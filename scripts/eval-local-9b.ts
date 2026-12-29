// [hx-live-eval-9b-v5-7q-s3]
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
// [hx-tone-lookup-catalog-sweep-v5-9e-s3]
import {
  SYSTEM_PROMPT_FULL,
  runChat,
  validateToneLookupResponseModelIds,
  validateToneLookupResponseParams,
  type HspResult,
} from '../lib/server/ai-tools'
import { decodeHspString } from '../lib/server/hsp-decoder'
import { encodeHspPreset } from '../lib/server/hsp-encoder'
import type { HspDocument } from '../lib/server/helix-schema'
import { lintDecodedPresetSummary } from '../lib/server/sonic-linter'
import { type WebSearchMode } from '../lib/types'


export interface LocalEvalMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface LocalEvalCase {
  id: string
  category: 'artist_seed' | 'stereo' | 'ordering' | 'acoustic_sim' | 'tone_lookup' | 'handoff' | 'template_edit'
  description: string
  messages: LocalEvalMessage[]
  expectPreset: boolean
  minToneHealth?: number
  requireStereoIntegrity?: boolean
  requireCleanOrdering?: boolean
  requireAcousticSim?: boolean
  expectedTempo?: number
  lockStructure?: boolean
  usesDualCabTemplate?: boolean
  requireAnyModelSubstring?: string[]
  // [hx-hardening-v5-7t]
  requireMinBlockCount?: number
  requireStrictModelSubstring?: string[]
  // [hx-tone-lookup-catalog-sweep-v5-9e-s3]
  requireCleanLookupSchema?: boolean
  requireLookupSubstrings?: string[]
  forbidLookupSubstrings?: string[]
}

export interface LocalEvalCaseReport {
  id: string
  category: LocalEvalCase['category']
  pass: boolean
  durationMs: number
  toolCallCount: number
  generatedPreset: boolean
  expectPreset: boolean
  toneHealthScore: number | null
  toneHealthGrade: string | null
  stereoCollapseIds: string[]
  orderingDefectIds: string[]
  presetName: string | null
  blockCount: number
  notes: string[]
  error?: string
}

const STEREO_COLLAPSE_FINDING_IDS = new Set([
  'stereo-mono-collapse',
  'stereo-single-cab-collapse',
  'stereo-requested-mono-fx',
])

const ORDERING_DEFECT_FINDING_IDS = new Set([
  'fx-gate-after-time-fx',
  'fx-whammy-after-delay',
])

export const LOCAL_9B_EVAL_CASES: LocalEvalCase[] = [
  {
    id: 'seed_gilmour_stereo',
    category: 'artist_seed',
    description: 'Seeded David Gilmour Comfortably Numb solo lead in true stereo',
    messages: [
      {
        role: 'user',
        content: 'Build a David Gilmour Comfortably Numb solo lead preset in true stereo with delay and reverb',
      },
    ],
    expectPreset: true,
    minToneHealth: 85,
    requireStereoIntegrity: true,
    requireCleanOrdering: true,
    requireAnyModelSubstring: ['WhoWatt', 'BigMuff', 'TriangleFuzz', 'SimpleDelay', 'Adriatic', 'Memory'],
  },
  {
    id: 'seed_hetfield_mop',
    category: 'artist_seed',
    description: 'Seeded James Hetfield Master of Puppets tight rhythm tone',
    messages: [
      {
        role: 'user',
        content: 'Build a James Hetfield Master of Puppets tight thrash rhythm preset',
      },
    ],
    expectPreset: true,
    minToneHealth: 85,
    requireCleanOrdering: true,
    requireAnyModelSubstring: ['Cali2CPlus', 'CaliIV', 'Recti'],
  },
  {
    id: 'seed_evh_brown',
    category: 'artist_seed',
    description: 'Seeded Eddie Van Halen Brown Sound with pre-amp phaser and delay',
    messages: [
      {
        role: 'user',
        content: 'Build an Eddie Van Halen Brown Sound preset in Eb Standard with phaser and tape delay',
      },
    ],
    expectPreset: true,
    minToneHealth: 85,
    requireCleanOrdering: true,
    requireAnyModelSubstring: ['BritPlexi', 'Brit2203', 'ScriptModPhase', 'Phaser'],
  },
  {
    id: 'seed_petrucci_stereo',
    category: 'artist_seed',
    description: 'Seeded John Petrucci Pull Me Under stereo lead rig',
    messages: [
      {
        role: 'user',
        content: 'Build a John Petrucci Pull Me Under lead preset in wide stereo with chorus and stereo delay',
      },
    ],
    expectPreset: true,
    minToneHealth: 85,
    requireStereoIntegrity: true,
    requireCleanOrdering: true,
    requireAnyModelSubstring: ['Cali2CPlus', 'CaliIV', 'Chorus', 'Delay'],
  },
  {
    id: 'stereo_ambient_clean',
    category: 'stereo',
    description: 'Wide stereo ambient clean preset with chorus, ping-pong delay, and hall reverb',
    messages: [
      {
        role: 'user',
        content: 'Build a wide stereo ambient clean preset with stereo chorus, ping-pong delay, and lush hall reverb',
      },
    ],
    expectPreset: true,
    minToneHealth: 85,
    requireStereoIntegrity: true,
    requireCleanOrdering: true,
  },
  {
    id: 'order_morello_whammy_gate',
    category: 'ordering',
    description: 'Tom Morello preset verifying Whammy before Delay and Gate before Delay/Reverb',
    messages: [
      {
        role: 'user',
        content: 'Build a Tom Morello Killing in the Name preset with Whammy pitch pedal, delay, and noise gate',
      },
    ],
    expectPreset: true,
    minToneHealth: 85,
    requireCleanOrdering: true,
    requireAnyModelSubstring: ['PitchWham', 'PolyWham', 'Brit2203', 'BritPlexi'],
  },
  {
    id: 'acoustic_sim_direct',
    category: 'acoustic_sim',
    description: 'Acoustic guitar simulator direct chain (no electric amp/cab)',
    messages: [
      {
        role: 'user',
        content: 'Build a steel-string acoustic guitar strumming preset for my electric guitar using Acoustic Sim',
      },
    ],
    expectPreset: true,
    minToneHealth: 80,
    requireAcousticSim: true,
  },
  {
    id: 'lookup_creep_no_preset',
    category: 'tone_lookup',
    description: 'Tone-Lookup Q&A (imperative phrasing) — must NOT generate a preset',
    messages: [
      {
        role: 'user',
        content: 'Show me the pedals and settings Jonny Greenwood used on Creep',
      },
    ],
    expectPreset: false,
  },
  {
    id: 'lookup_to_build_handoff',
    category: 'handoff',
    description: 'Multi-turn handoff from Tone-Lookup Q&A to preset generation',
    messages: [
      {
        role: 'user',
        content: 'Show me the pedals and settings Jonny Greenwood used on Creep',
      },
      {
        role: 'assistant',
        content:
          'Jonny Greenwood used a Marshall ShredMaster (not modeled directly in Helix — nearest effect in Helix: HD2_DistStuporODMono / HD2_DistCompulsiveDriveMono) into a Fender Eighty-Five / Vox AC30.',
      },
      {
        role: 'user',
        content: 'Now build that preset',
      },
    ],
    expectPreset: true,
    minToneHealth: 80,
    requireCleanOrdering: true,
  },
  {
    id: 'modify_dualcab_stereo_edit',
    category: 'template_edit',
    description: 'Unlocked template edit adding stereo delay after Dual Cab + tempo change to 128 BPM',
    messages: [
      {
        role: 'user',
        content: 'Add a stereo tape delay after the dual cab and change the tempo to 128 BPM',
      },
    ],
    expectPreset: true,
    minToneHealth: 85,
    requireStereoIntegrity: true,
    requireCleanOrdering: true,
    expectedTempo: 128,
    lockStructure: false,
    usesDualCabTemplate: true,
    // [hx-hardening-v5-7t]
    requireMinBlockCount: 3,
    requireStrictModelSubstring: ['Delay', 'Echo'],
  },
  // [hx-tone-lookup-catalog-sweep-v5-9e-s3] Single-Block Q&A Archetype Canaries
  {
    id: 'lookup_crisscross_block_params',
    category: 'tone_lookup',
    description: 'Single-block Q&A canary: CrissCross Delay Stereo/Mono delta, 22 params + Trails, no preset save',
    messages: [
      {
        role: 'user',
        content:
          "Don't build or modify a preset. Explain the Crisscross Delay block in detail, including every parameter and switch, and how they interact.",
      },
    ],
    expectPreset: false,
    requireCleanLookupSchema: true,
    requireLookupSubstrings: ['HD2_DelayCrissCrossStereo', 'HD2_DelayCrissCrossMono', 'Crossfeed', 'Trails'],
  },
  {
    id: 'lookup_gsg100_amp_couplings',
    category: 'tone_lookup',
    description: 'Single-block Q&A canary: Grammatico GSG100 cascading switches (ODSwitch, PAB, JazzRock, MidSwitch)',
    messages: [
      {
        role: 'user',
        content:
          "Don't build or modify a preset. Explain the Grammatico GSG100 (HD2_AmpGSG100) block in detail, including every parameter and switch, and how ODSwitch, PAB, JazzRock, and MidSwitch interact.",
      },
    ],
    expectPreset: false,
    requireCleanLookupSchema: true,
    requireLookupSubstrings: ['HD2_AmpGSG100', 'ODSwitch', 'PAB', 'JazzRock', 'MidSwitch'],
  },
  {
    id: 'lookup_stutter_edit_action_name',
    category: 'tone_lookup',
    description: 'Single-block Q&A canary: action-verb block title (Stutter Edit) + imperative Show me opener',
    messages: [
      {
        role: 'user',
        content: 'Show me every parameter and switch on the Stutter Edit block.',
      },
    ],
    expectPreset: false,
    requireCleanLookupSchema: true,
    requireLookupSubstrings: ['VIC_DelayStutterEditStereo'],
  },
  {
    id: 'lookup_adt_occ_zero_types',
    category: 'tone_lookup',
    description: 'Single-block Q&A canary: zero-occurrence (occ=0) HD2_DelayADTStereo normalized float/boolean schema',
    messages: [
      {
        role: 'user',
        content: 'Explain HD2_DelayADTStereo in detail, including every parameter and switch.',
      },
    ],
    expectPreset: false,
    requireCleanLookupSchema: true,
    requireLookupSubstrings: ['HD2_DelayADTStereo'],
  },
  {
    id: 'lookup_split_xover_routing',
    category: 'tone_lookup',
    description: 'Single-block Q&A canary: Split Crossover routing utility parameters',
    messages: [
      {
        role: 'user',
        content: 'Explain the Split Crossover block in detail, including every parameter and switch.',
      },
    ],
    expectPreset: false,
    requireCleanLookupSchema: true,
    requireLookupSubstrings: ['P35_AppDSPSplitXOver', 'Frequency'],
  },
]

export function buildDualCabEvalTemplateDocument(): HspDocument {
  const enc = encodeHspPreset({
    name: 'Eval DualCab Stereo Base',
    tempo: 112,
    stereoIntent: 'stereo',
    flows: [
      {
        blocks: [
          { modelId: 'Agoura_AmpWhoWatt103', type: 'amp', path: 0, position: 1 },
          {
            modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
            type: 'cab',
            path: 0,
            position: 2,
            params: { Pan: 0.0, Delay: 0, Angle: 0, LowCut: 80, HighCut: 8500 },
            dualCabSlot: {
              modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
              params: { Pan: 1.0, Delay: 0, Angle: 45, Distance: 3.5, LowCut: 80, HighCut: 8500 },
            },
          },
        ],
      },
    ],
  })
  if (!enc.ok || !enc.hspString) {
    throw new Error(`Failed to build DualCab eval template: ${enc.errors.join('; ')}`)
  }
  const dec = decodeHspString(enc.hspString)
  if (!dec.ok || !dec.document) {
    throw new Error('Failed to decode DualCab eval template')
  }
  return dec.document
}

export function evaluateLocalCaseResult(
  testCase: LocalEvalCase,
  outcome: {
    message: string
    hsp?: Pick<HspResult, 'hspString' | 'summary'> & { document?: HspDocument; filename?: string }
    durationMs: number
    toolCallCount?: number
    error?: string
  }
): LocalEvalCaseReport {
  const notes: string[] = []
  const generatedPreset = Boolean(outcome.hsp?.summary && outcome.hsp?.hspString)
  const latestUserPrompt =
    [...testCase.messages].reverse().find((m) => m.role === 'user')?.content ?? ''

  if (outcome.error) {
    return {
      id: testCase.id,
      category: testCase.category,
      pass: false,
      durationMs: outcome.durationMs,
      toolCallCount: outcome.toolCallCount ?? 0,
      generatedPreset,
      expectPreset: testCase.expectPreset,
      toneHealthScore: null,
      toneHealthGrade: null,
      stereoCollapseIds: [],
      orderingDefectIds: [],
      presetName: outcome.hsp?.summary?.name ?? null,
      blockCount: 0,
      notes: [`Runtime error: ${outcome.error}`],
      error: outcome.error,
    }
  }

  if (!testCase.expectPreset) {
    const noPresetOk = !generatedPreset
    const hasSubstantiveAnswer = outcome.message.trim().length >= 40
    if (!noPresetOk) notes.push('Unexpectedly generated a .hsp preset on a Tone-Lookup Q&A turn')
    if (!hasSubstantiveAnswer) notes.push('Assistant response was empty or too short (< 40 chars)')

    let schemaOk = true
    const bodyWithoutNotes = outcome.message
      .split(/\r?\n/)
      .filter((ln) => !ln.trim().startsWith('> **Parameter Schema Verification Note') && !ln.trim().startsWith('> **Catalog Verification Note'))
      .join('\n')

    if (testCase.requireCleanLookupSchema) {
      const idCheck = validateToneLookupResponseModelIds(bodyWithoutNotes, '1.4.0')
      const paramCheck = validateToneLookupResponseParams(bodyWithoutNotes, latestUserPrompt, '1.4.0')
      if (idCheck.unverifiedIds.length > 0) {
        schemaOk = false
        notes.push(`Unverified model IDs: ${idCheck.unverifiedIds.join(', ')}`)
      }
      if (paramCheck.inventedParams.length > 0) {
        schemaOk = false
        notes.push(`Invented parameter(s): ${paramCheck.inventedParams.join(', ')}`)
      }
      if (paramCheck.missingParams.length > 0) {
        schemaOk = false
        notes.push(`Omitted verified parameter(s): ${paramCheck.missingParams.join(', ')}`)
      }
      if (paramCheck.filterDirectionSwaps.length > 0) {
        schemaOk = false
        notes.push(`Swapped LowCut/HighCut filter direction (${paramCheck.filterDirectionSwaps.length})`)
      }
      if (paramCheck.falseMonoIntegerClaim) {
        schemaOk = false
        notes.push('False *Mono discrete-integer claim on continuous controls')
      }
    }

    if (testCase.requireLookupSubstrings && testCase.requireLookupSubstrings.length > 0) {
      const lowMsg = bodyWithoutNotes.toLowerCase()
      const missingSubs = testCase.requireLookupSubstrings.filter((s) => !lowMsg.includes(s.toLowerCase()))
      if (missingSubs.length > 0) {
        schemaOk = false
        notes.push(`Missing expected Q&A token(s): ${missingSubs.join(', ')}`)
      }
    }

    if (testCase.forbidLookupSubstrings && testCase.forbidLookupSubstrings.length > 0) {
      const lowBody = bodyWithoutNotes.toLowerCase()
      const hitForbidden = testCase.forbidLookupSubstrings.filter((s) => lowBody.includes(s.toLowerCase()))
      if (hitForbidden.length > 0) {
        schemaOk = false
        notes.push(`Contained forbidden Q&A token(s): ${hitForbidden.join(', ')}`)
      }
    }

    return {
      id: testCase.id,
      category: testCase.category,
      pass: noPresetOk && hasSubstantiveAnswer && schemaOk,
      durationMs: outcome.durationMs,
      toolCallCount: outcome.toolCallCount ?? 0,
      generatedPreset,
      expectPreset: false,
      toneHealthScore: null,
      toneHealthGrade: null,
      stereoCollapseIds: [],
      orderingDefectIds: [],
      presetName: outcome.hsp?.summary?.name ?? null,
      blockCount: 0,
      notes: notes.length > 0 ? notes : ['Clean Q&A response (0 presets generated)'],
    }
  }

  if (!generatedPreset || !outcome.hsp?.summary) {
    return {
      id: testCase.id,
      category: testCase.category,
      pass: false,
      durationMs: outcome.durationMs,
      toolCallCount: outcome.toolCallCount ?? 0,
      generatedPreset: false,
      expectPreset: true,
      toneHealthScore: null,
      toneHealthGrade: null,
      stereoCollapseIds: [],
      orderingDefectIds: [],
      presetName: null,
      blockCount: 0,
      notes: ['Expected a .hsp preset to be generated, but none was returned'],
    }
  }

  const summary = outcome.hsp.summary
  const lint = lintDecodedPresetSummary(summary, { userPrompt: latestUserPrompt })
  const stereoCollapseIds = lint.findings
    .filter((f) => STEREO_COLLAPSE_FINDING_IDS.has(f.id))
    .map((f) => f.id)
  const orderingDefectIds = lint.findings
    .filter((f) => ORDERING_DEFECT_FINDING_IDS.has(f.id))
    .map((f) => f.id)

  const activeBlocks = summary.flows.flatMap((fl) =>
    fl.blocks.filter((b) => b.type !== 'input' && b.type !== 'output')
  )
  const allModelIds = activeBlocks.flatMap((b) => b.slots.map((s) => s.modelId))

  let pass = true
  const minHealth = testCase.minToneHealth ?? 80
  if (lint.score < minHealth) {
    pass = false
    notes.push(`Tone Health ${lint.score}/${lint.grade} < required ${minHealth}`)
  }
  if (testCase.requireStereoIntegrity && stereoCollapseIds.length > 0) {
    pass = false
    notes.push(`Stereo collapse findings: ${stereoCollapseIds.join(', ')}`)
  }
  if (testCase.requireCleanOrdering && orderingDefectIds.length > 0) {
    pass = false
    notes.push(`Signature FX ordering defects: ${orderingDefectIds.join(', ')}`)
  }
  if (testCase.requireAcousticSim) {
    const hasAcous = allModelIds.some((id) => /AcousGtrSim/i.test(id))
    const hasElecAmpOrCab = activeBlocks.some((b) => b.enabled && (b.type === 'amp' || b.type === 'cab'))
    if (!hasAcous) {
      pass = false
      notes.push('Missing Acoustic Simulator block (AcousGtrSim)')
    }
    if (hasElecAmpOrCab) {
      pass = false
      notes.push('Acoustic Sim preset unexpectedly included an active guitar amp/cab block')
    }
  }
  if (typeof testCase.expectedTempo === 'number' && Math.round(summary.tempo) !== testCase.expectedTempo) {
    pass = false
    notes.push(`Expected tempo ${testCase.expectedTempo} BPM, got ${summary.tempo} BPM`)
  }
  // [hx-hardening-v5-7t]
  if (typeof testCase.requireMinBlockCount === 'number' && activeBlocks.length < testCase.requireMinBlockCount) {
    pass = false
    notes.push(`Expected >= ${testCase.requireMinBlockCount} active blocks, got ${activeBlocks.length}`)
  }
  if (testCase.requireStrictModelSubstring && testCase.requireStrictModelSubstring.length > 0) {
    const matchedStrict = testCase.requireStrictModelSubstring.some((sub) =>
      allModelIds.some((id) => id.toLowerCase().includes(sub.toLowerCase()))
    )
    if (!matchedStrict) {
      pass = false
      notes.push(
        `Missing required model matching [${testCase.requireStrictModelSubstring.join(', ')}]; got [${allModelIds.join(', ')}]`
      )
    }
  }
  if (testCase.requireAnyModelSubstring && testCase.requireAnyModelSubstring.length > 0) {
    const matched = testCase.requireAnyModelSubstring.some((sub) =>
      allModelIds.some((id) => id.toLowerCase().includes(sub.toLowerCase()))
    )
    if (!matched) {
      notes.push(
        `Advisory: none of expected model substrings [${testCase.requireAnyModelSubstring.join(', ')}] matched [${allModelIds.join(', ')}]`
      )
    }
  }

  if (notes.length === 0) {
    notes.push(`Clean (${lint.score}/100 ${lint.grade}, ${activeBlocks.length} blocks)`)
  }

  return {
    id: testCase.id,
    category: testCase.category,
    pass,
    durationMs: outcome.durationMs,
    toolCallCount: outcome.toolCallCount ?? 0,
    generatedPreset: true,
    expectPreset: true,
    toneHealthScore: lint.score,
    toneHealthGrade: lint.grade,
    stereoCollapseIds,
    orderingDefectIds,
    presetName: summary.name,
    blockCount: activeBlocks.length,
    notes,
  }
}

export function formatEvalMarkdownReport(
  meta: {
    timestamp: string
    baseUrl: string
    model: string
    targetVersion: string
    webMode: string
  },
  reports: LocalEvalCaseReport[]
): string {
  const passed = reports.filter((r) => r.pass).length
  const total = reports.length
  const presetReports = reports.filter((r) => r.toneHealthScore !== null)
  const avgHealth =
    presetReports.length > 0
      ? (
          presetReports.reduce((acc, r) => acc + (r.toneHealthScore ?? 0), 0) / presetReports.length
        ).toFixed(1)
      : 'n/a'
  const totalSec = (reports.reduce((acc, r) => acc + r.durationMs, 0) / 1000).toFixed(1)

  const lines: string[] = [
    '# HX Patch Gen — Live Local 9B Eval Scorecard',
    '',
    `- **Timestamp:** ${meta.timestamp}`,
    `- **LM Studio Endpoint:** \`${meta.baseUrl}\``,
    `- **Model:** \`${meta.model}\``,
    `- **Target Firmware:** \`v${meta.targetVersion}\``,
    `- **Web Search Mode:** \`${meta.webMode}\``,
    `- **Pass Rate:** **${passed} / ${total}** (${total > 0 ? Math.round((passed / total) * 100) : 0}%)`,
    `- **Avg Tone Health (Presets):** **${avgHealth} / 100**`,
    `- **Total Wall Time:** ${totalSec}s`,
    '',
    '| Case | Category | Result | Tone Health | Stereo | Order | Blocks | Time | Notes |',
    '| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |',
  ]

  for (const r of reports) {
    const health = r.toneHealthScore !== null ? `${r.toneHealthScore} (${r.toneHealthGrade})` : '—'
    const stereo = r.expectPreset ? (r.stereoCollapseIds.length === 0 ? 'OK' : `FAIL (${r.stereoCollapseIds.length})`) : '—'
    const order = r.expectPreset ? (r.orderingDefectIds.length === 0 ? 'OK' : `FAIL (${r.orderingDefectIds.length})`) : '—'
    const sec = `${(r.durationMs / 1000).toFixed(1)}s`
    const noteText = r.notes.join('; ').replace(/\|/g, '/')
    lines.push(
      `| \`${r.id}\` | ${r.category} | ${r.pass ? 'PASS' : 'FAIL'} | ${health} | ${stereo} | ${order} | ${r.blockCount} | ${sec} | ${noteText} |`
    )
  }
  lines.push('')
  return lines.join('\n')
}

async function detectLoadedLocalModel(baseUrl: string): Promise<string> {
  const cleanBase = baseUrl.replace(/\/+$/, '')
  const url = `${cleanBase}/models`
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) })
  if (!res.ok) {
    throw new Error(`LM Studio GET ${url} returned HTTP ${res.status}`)
  }
  const json = (await res.json()) as { data?: Array<{ id?: string }> }
  const ids = (json.data ?? [])
    .map((m) => String(m?.id ?? '').trim())
    .filter((id) => id && !/embed/i.test(id))
  if (ids.length === 0) {
    throw new Error(`No non-embedding model loaded at ${url}. Load Qwen 3.5-9B in LM Studio first.`)
  }
  const qwenHit = ids.find((id) => /qwen/i.test(id))
  return qwenHit ?? ids[0]
}

function parseCliArgs(argv: string[]) {
  const args = new Map<string, string | boolean>()
  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i]
    if (!tok.startsWith('--')) continue
    const key = tok.slice(2)
    const next = argv[i + 1]
    if (next && !next.startsWith('--')) {
      args.set(key, next)
      i++
    } else {
      args.set(key, true)
    }
  }
  return args
}

async function runSelfTest(): Promise<void> {
  const dualDoc = buildDualCabEvalTemplateDocument()
  const baseEnc = encodeHspPreset({
    name: 'SelfTest Stereo Clean',
    tempo: 112,
    stereoIntent: 'stereo',
    flows: [
      {
        blocks: [
          { modelId: 'Agoura_AmpWhoWatt103', type: 'amp', path: 0, position: 1 },
          { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2 },
          { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 0, position: 3 },
        ],
      },
    ],
  })
  if (!baseEnc.ok || !baseEnc.hspString) throw new Error('Self-test preset encode failed')
  const dec = decodeHspString(baseEnc.hspString)
  if (!dec.ok || !dec.summary || !dec.document) throw new Error('Self-test preset decode failed')

  const presetReport = evaluateLocalCaseResult(LOCAL_9B_EVAL_CASES[4], {
    message: 'Built stereo preset.',
    hsp: {
      hspString: baseEnc.hspString,
      filename: baseEnc.filename ?? 'test.hsp',
      summary: dec.summary,
      document: dec.document,
    },
    durationMs: 1200,
    toolCallCount: 2,
  })
  const lookupReport = evaluateLocalCaseResult(LOCAL_9B_EVAL_CASES[7], {
    message:
      'Jonny Greenwood used a Marshall ShredMaster (nearest effect in Helix: Stupor OD / Compulsive Drive) into a Vox AC30 and Fender Eighty-Five.',
    durationMs: 900,
    toolCallCount: 1,
  })
  const crissCanary = LOCAL_9B_EVAL_CASES.find((c) => c.id === 'lookup_crisscross_block_params')
  if (!crissCanary) {
    throw new Error('Self-test missing lookup_crisscross_block_params canary case')
  }
  const crissPassReport = evaluateLocalCaseResult(crissCanary, {
    message: [
      '### CrissCross Delay (`HD2_DelayCrissCrossStereo` & `HD2_DelayCrissCrossMono`)',
      '- `TimeA` / `TimeB`: float [0 .. 2] s',
      '- `TempoSync1` / `TempoSync2`: boolean',
      '- `SyncSelect1` / `SyncSelect2`: integer [1 .. 19]',
      '- `FeedbackA` / `FeedbackB`: float [0 .. 1]',
      '- `PanA` / `PanB`: float [0 .. 1] (omitted on `HD2_DelayCrissCrossMono`)',
      '- `Crossfeed`: float [0 .. 1]',
      '- `BitDepth` / `SampleRate`: integer [0 .. 7]',
      '- `ModDepth`: float [0 .. 1], `ModRate`: float [0.1 .. 10] Hz, `Shape`: integer [2 .. 3], `Phase`: integer [0 .. 2]',
      '- `Headroom`: float [-12 .. 12] dB, `LowCut`: float [19.9 .. 500] Hz high-pass filter, `HighCut`: float [500 .. 20100] Hz low-pass filter',
      '- `Mix`: float [0 .. 1], `Level`: float [-60 .. 6] dB, `Trails`: boolean harness switch.',
    ].join('\n'),
    durationMs: 950,
    toolCallCount: 0,
  })
  const crissFailReport = evaluateLocalCaseResult(crissCanary, {
    message: [
      '### CrissCross Delay (`HD2_DelayCrissCrossStereo`)',
      '- **Scale**: Offsets Right channel repeat time (0.0–1.0).',
      '- **LowCut**: (Float 0.0–1.0) Low-pass filter on the repeats.',
    ].join('\n'),
    durationMs: 950,
    toolCallCount: 0,
  })
  // [hx-bugfix-audit-v5-7s]
  if (
    !dualDoc.preset.flow.length ||
    !presetReport.pass ||
    typeof presetReport.toneHealthScore !== 'number' ||
    !Number.isFinite(presetReport.toneHealthScore) ||
    !lookupReport.pass ||
    !crissPassReport.pass ||
    crissFailReport.pass
  ) {
    throw new Error(
      `Self-test failed: presetPass=${presetReport.pass} (${presetReport.notes.join('; ')}), lookupPass=${lookupReport.pass}, crissPass=${crissPassReport.pass} (${crissPassReport.notes.join('; ')}), crissFail=${crissFailReport.pass}`
    )
  }
  const md = formatEvalMarkdownReport(
    {
      timestamp: 'self-test',
      baseUrl: 'http://localhost:1234/v1',
      model: 'offline-self-test',
      targetVersion: '1.4.0',
      webMode: 'off',
    },
    [presetReport, lookupReport]
  )
  if (
    !md.includes('**2 / 2** (100%)') ||
    !md.includes('stereo_ambient_clean') ||
    !md.includes('lookup_creep_no_preset')
  ) {
    throw new Error('Self-test Markdown report missing expected case rows')
  }
  console.log(
    `[PASS] eval-local-9b self-test verified (${LOCAL_9B_EVAL_CASES.length} cases defined, scorer + DualCab template + Markdown reporter OK)`
  )
}

// [hx-bugfix-audit-v5-7u-s2]
function loadDotEnvFallback(): void {
  for (const filename of ['.env.local', '.env']) {
    const envPath = path.join(process.cwd(), filename)
    if (!fs.existsSync(envPath)) continue
    try {
      const raw = fs.readFileSync(envPath, 'utf8')
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith('#')) continue
        const eqIdx = trimmed.indexOf('=')
        if (eqIdx <= 0) continue
        const key = trimmed.slice(0, eqIdx).replace(/^export\s+/, '').trim()
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue
        if (process.env[key] && process.env[key]!.trim()) continue
        let val = trimmed.slice(eqIdx + 1).trim()
        if (
          (val.startsWith('"') && val.endsWith('"') && val.length >= 2) ||
          (val.startsWith("'") && val.endsWith("'") && val.length >= 2)
        ) {
          val = val.slice(1, -1)
        }
        process.env[key] = val
      }
    } catch {
      /* ignore unreadable env file */
    }
  }
}

async function runLiveEval(): Promise<void> {
  loadDotEnvFallback()
  const cli = parseCliArgs(process.argv.slice(2))
  if (cli.get('self-test') === true) {
    await runSelfTest()
    return
  }

  const baseUrl = String(
    cli.get('base-url') ||
      process.env.LOCAL_LLM_BASE_URL ||
      process.env.LM_STUDIO_BASE_URL ||
      'http://localhost:1234/v1'
  ).trim()
  const targetVersion = String(cli.get('version') || '1.4.0').trim()
  const webModeRaw = String(cli.get('web') || 'auto').trim().toLowerCase()
  const webMode: WebSearchMode =
    webModeRaw === 'off'
      ? 'off'
      : webModeRaw === 'tavily' || webModeRaw === 'duckduckgo' || webModeRaw === 'searxng'
        ? webModeRaw
        : 'auto'

  const model =
    typeof cli.get('model') === 'string' && String(cli.get('model')).trim()
      ? String(cli.get('model')).trim()
      : await detectLoadedLocalModel(baseUrl)

  let selectedCases = [...LOCAL_9B_EVAL_CASES]
  if (typeof cli.get('case') === 'string') {
    const wanted = new Set(
      String(cli.get('case'))
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    )
    selectedCases = selectedCases.filter((c) => wanted.has(c.id))
  }
  if (typeof cli.get('limit') === 'string') {
    const lim = Number(cli.get('limit'))
    if (Number.isFinite(lim) && lim > 0) selectedCases = selectedCases.slice(0, Math.floor(lim))
  }
  if (selectedCases.length === 0) {
    throw new Error('No eval cases matched --case / --limit filter.')
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  const defaultOut = path.join(os.homedir(), 'Desktop', `hx_eval_local9b_${stamp}.md`)
  const outPath = typeof cli.get('out') === 'string' ? path.resolve(String(cli.get('out'))) : defaultOut

  console.log('============================================================')
  console.log(' HX Patch Gen — Live Local 9B Eval Harness')
  console.log(` Endpoint : ${baseUrl}`)
  console.log(` Model    : ${model}`)
  console.log(` Cases    : ${selectedCases.length} (${selectedCases.map((c) => c.id).join(', ')})`)
  console.log(` Web Mode : ${webMode}`)
  console.log(` Report   : ${outPath}`)
  console.log('============================================================\n')

  const reports: LocalEvalCaseReport[] = []
  for (let idx = 0; idx < selectedCases.length; idx++) {
    const testCase = selectedCases[idx]
    const baseDoc = testCase.usesDualCabTemplate ? buildDualCabEvalTemplateDocument() : undefined
    const messages = testCase.messages.map((m) => ({ ...m }))
    const t0 = Date.now()
    process.stdout.write(`[${idx + 1}/${selectedCases.length}] ${testCase.id} ... `)
    let toolCallCount = 0
    try {
      const res = await runChat({
        provider: 'local',
        model,
        apiKey: process.env.LOCAL_LLM_API_KEY || 'lm-studio',
        tavilyApiKey: (process.env.TAVILY_API_KEY || '').trim() || undefined,
        localBaseUrl: baseUrl,
        messages,
        systemInstruction: SYSTEM_PROMPT_FULL,
        targetVersion,
        lockStructure: Boolean(testCase.lockStructure),
        ...(baseDoc ? { currentPresetDocument: baseDoc } : {}),
        webSearchMode: webMode,
        onToolExecuted: () => {
          toolCallCount += 1
        },
      })
      const durationMs = Date.now() - t0
      const rep = evaluateLocalCaseResult(testCase, {
        message: res.message ?? '',
        hsp: res.hsp,
        durationMs,
        toolCallCount,
      })
      reports.push(rep)
      const healthStr = rep.toneHealthScore !== null ? `${rep.toneHealthScore}/100 ${rep.toneHealthGrade}` : 'Q&A'
      console.log(`${rep.pass ? 'PASS' : 'FAIL'} (${healthStr}, ${(durationMs / 1000).toFixed(1)}s) — ${rep.notes.join('; ')}`)
    } catch (err) {
      const durationMs = Date.now() - t0
      const errMsg = err instanceof Error ? err.message : String(err)
      const rep = evaluateLocalCaseResult(testCase, {
        message: '',
        durationMs,
        error: errMsg,
      })
      reports.push(rep)
      console.log(`FAIL (ERROR, ${(durationMs / 1000).toFixed(1)}s) — ${errMsg}`)
    }
  }

  const md = formatEvalMarkdownReport(
    { timestamp: stamp, baseUrl, model, targetVersion, webMode },
    reports
  )
  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(outPath, md, 'utf8')

  const passed = reports.filter((r) => r.pass).length
  console.log(`\n[SUMMARY] Passed ${passed} / ${reports.length} cases. Report saved to: ${outPath}`)
  if (passed < reports.length) {
    process.exitCode = 1
  }
}

const isDirectEntry =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))

if (isDirectEntry) {
  void runLiveEval().catch((err) => {
    console.error('[eval-local-9b ERROR]', err instanceof Error ? err.message : String(err))
    process.exit(1)
  })
}
