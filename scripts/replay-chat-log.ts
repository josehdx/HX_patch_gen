import fs from 'fs'
import path from 'path'
// [hx-tier3-stage1-replay]
import {
  applyGenerateHelixPreset,
  applyModifyHelixTemplate,
  compileDeterministicAdvancedSplits,
  type HspResult,
} from '../lib/server/ai-tools'
import { decodeHspString } from '../lib/server/hsp-decoder'
import { validateHspDocument, type HspDocument } from '../lib/server/helix-schema'
import { writeReplayDebugLog, type RecordedToolCall } from '../lib/server/debug-logger'

interface StoredChatDebugLog {
  version?: string
  runId?: string
  timestamp?: string
  provider?: string
  model?: string
  targetVersion?: string
  lockStructure?: boolean
  userPrompt?: string
  inputPresetDocument?: HspDocument | null
  toolCalls?: RecordedToolCall[]
}

function buildSyntheticSelfTestLog(): StoredChatDebugLog {
  const templatePath = path.join(process.cwd(), 'docs', '000_Like a Stone.hsp')
  const raw = fs.readFileSync(templatePath, 'utf8')
  const dec = decodeHspString(raw)
  // [hx-path2-join-template-v5-9b]
  if (dec.document?.preset?.flow?.[1]?.b01) {
    const f0 = dec.document.preset.flow[0] as Record<string, any>
    const f1 = dec.document.preset.flow[1] as Record<string, any>
    if (f0?.b11?.['@enabled']) f0.b11['@enabled'].value = true
    if (f1?.b04?.['@enabled']) f1.b04['@enabled'].value = true
    delete f1.b01
    if (f1.b04) { f1.b04.position = 11; f1.b04.endpoint = 'b05' }
    if (f1.b07) f1.b07.position = 12
    if (f1.b14) f1.b14.position = 12
    f1.b05 = {
      '@enabled': { value: true },
      endpoint: 'b04',
      harness: { '@enabled': { value: true }, params: {} },
      path: 1,
      position: 13,
      slot: [{ '@enabled': true, model: 'C63_OutputHost', params: { gain: { value: 0 }, pan: { value: 0.5 } } }],
      type: 'output',
    }
    const reDec = decodeHspString('rpshnosj' + JSON.stringify(dec.document))
    if (reDec.ok && reDec.document && reDec.summary) {
      dec.document = reDec.document
      dec.summary = reDec.summary
    }
  }
  if (!dec.ok || !dec.document) {
    throw new Error(`Failed to decode canonical template for self-test: ${dec.error}`)
  }

  return {
    version: fs.readFileSync(path.join(process.cwd(), 'VERSION.txt'), 'utf8').trim(),
    runId: 'selftest_offline_replay',
    timestamp: new Date().toISOString(),
    provider: 'local',
    model: 'qwen2.5-coder-14b-instruct-mlx',
    targetVersion: '1.3.3.1',
    lockStructure: true,
    userPrompt:
      'Convert 000_Like a Stone to a true 100% Kill-Dry Wet/Dry/Wet rig at 108 BPM with dotted-eighth / quarter stereo delay.',
    inputPresetDocument: dec.document,
    toolCalls: [
      {
        seq: 1,
        name: 'modify_helix_template',
        durationMs: 0,
        ok: true,
        outputSummary: {},
        input: {
          name: 'Like a Stone True WDW',
          tempo: 108,
          updates: [
            { flowIndex: 1, blockKey: 'b13', enabled: false },
            {
              flowIndex: 1,
              blockKey: 'b07',
              enabled: true,
              params: { Mix: 1.0, Level: -6, Decay: 3.2, Predelay: 0.035, Trails: true },
            },
            {
              flowIndex: 1,
              blockKey: 'b14',
              enabled: true,
              params: {
                Mix: 1.0,
                Level: -6,
                TempoSync1: true,
                TempoSync2: true,
                SyncSelect1: 6,
                SyncSelect2: 8,
                PanA: 0.0,
                PanB: 1.0,
                Headroom: 0,
                Trails: true,
              },
            },
          ],
        },
      },
    ],
  }
}

function main() {
  const args = process.argv.slice(2)
  const isSelfTest = args.includes('--self-test')
  const noLog = args.includes('--no-log')
  let writeHspOut = ''
  let explicitLogPath = ''

  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === '--self-test' || a === '--no-log') continue
    if (a === '--write-hsp') {
      const nextArg = args[i + 1]
      if (!nextArg || nextArg.startsWith('-')) {
        console.error('[ERROR] --write-hsp requires an output file path.')
        process.exit(1)
      }
      writeHspOut = nextArg
      i++
      continue
    }
    if (a === '-h' || a === '--help') {
      console.log(
        'Usage: npx tsx scripts/replay-chat-log.ts [logs/chat/chat_latest.json] [--self-test] [--write-hsp out.hsp] [--no-log]'
      )
      process.exit(0)
    }
    if (!a.startsWith('-')) {
      explicitLogPath = a
    }
  }

  const t0 = Date.now()
  let logDoc: StoredChatDebugLog
  let sourceLabel: string

  if (isSelfTest) {
    logDoc = buildSyntheticSelfTestLog()
    sourceLabel = 'built-in --self-test fixture (000_Like a Stone -> True W/D/W)'
  } else {
    const targetPath = explicitLogPath
      ? path.resolve(process.cwd(), explicitLogPath)
      : path.join(process.cwd(), 'logs', 'chat', 'chat_latest.json')
    if (!fs.existsSync(targetPath)) {
      if (explicitLogPath) {
        console.error(`[ERROR] Chat debug log not found: ${targetPath}`)
        process.exit(1)
      }
      console.log(
        `[INFO] No recorded chat debug log found at ${targetPath}; running --self-test offline replay check instead.`
      )
      logDoc = buildSyntheticSelfTestLog()
      sourceLabel = 'built-in --self-test fallback (no live chat_latest.json yet)'
    } else {
      try {
        logDoc = JSON.parse(fs.readFileSync(targetPath, 'utf8')) as StoredChatDebugLog
      } catch (err) {
        console.error(
          `[ERROR] Failed to parse chat debug log ${targetPath}: ${err instanceof Error ? err.message : String(err)}`
        )
        process.exit(1)
      }
      sourceLabel = targetPath
    }
  }

  const targetVersion = logDoc.targetVersion || '1.3.3.1'
  const lockStructure = Boolean(logDoc.lockStructure)
  const provider =
    logDoc.provider === 'local' ||
    logDoc.provider === 'anthropic' ||
    logDoc.provider === 'openai' ||
    logDoc.provider === 'gemini'
      ? logDoc.provider
      : 'local'
  let workingDoc: HspDocument | undefined = logDoc.inputPresetDocument
    ? structuredClone(logDoc.inputPresetDocument)
    : undefined
  let latestHsp: HspResult | undefined

  const inspectedModelSet = new Set<string>()
  for (const tc of logDoc.toolCalls ?? []) {
    if (tc.name !== 'get_helix_model_params') continue
    const rawIds = tc.input?.modelIds
    if (Array.isArray(rawIds)) {
      for (const id of rawIds) {
        if (typeof id === 'string' && id.trim()) inspectedModelSet.add(id.trim().toLowerCase())
      }
    }
    const outModels = tc.outputSummary?.models
    if (Array.isArray(outModels)) {
      for (const id of outModels) {
        if (typeof id === 'string' && id.trim()) inspectedModelSet.add(id.trim().toLowerCase())
      }
    }
  }
  const inspectedModelIds = Array.from(inspectedModelSet)

  const mutationCalls = (logDoc.toolCalls ?? []).filter(
    (tc) => tc.name === 'generate_helix_preset' || tc.name === 'modify_helix_template'
  )

  const stepResults: Array<Record<string, unknown>> = []

  for (const tc of mutationCalls) {
    if (tc.name === 'generate_helix_preset') {
      let capturedGen: HspResult | undefined
      const genInput = structuredClone(tc.input) as Record<string, unknown>
      compileDeterministicAdvancedSplits(genInput, logDoc.userPrompt ?? '', {
        targetVersion,
        inspectedModelIds,
      })
      const genRes = applyGenerateHelixPreset(
        genInput,
        {
          currentPresetDocument: workingDoc,
          lockStructure,
          targetVersion,
          provider,
          latestUserMessage: logDoc.userPrompt ?? '',
          inspectedModelIds,
        },
        (hsp) => {
          capturedGen = hsp
        }
      )
      if (genRes.ok !== true || !capturedGen || !capturedGen.document) {
        stepResults.push({
          seq: tc.seq,
          tool: tc.name,
          ok: false,
          errors: Array.isArray(genRes.errors) ? genRes.errors : [String(genRes.error ?? 'Generate failed')],
          ...(Array.isArray(genRes.warnings) && genRes.warnings.length > 0 ? { warnings: genRes.warnings } : {}),
        })
        continue
      }
      const val = validateHspDocument(capturedGen.document)
      if (!val.valid) {
        stepResults.push({
          seq: tc.seq,
          tool: tc.name,
          ok: false,
          errors: val.errors,
        })
        continue
      }
      workingDoc = capturedGen.document
      latestHsp = capturedGen
      stepResults.push({
        seq: tc.seq,
        tool: tc.name,
        ok: true,
        presetName: capturedGen.summary.name,
        topology: capturedGen.summary.topology?.shortBadge ?? 'unknown',
        warnings: Array.isArray(genRes.warnings) ? genRes.warnings : [],
      })
    } else if (tc.name === 'modify_helix_template') {
      if (!workingDoc) {
        stepResults.push({
          seq: tc.seq,
          tool: tc.name,
          ok: false,
          errors: ['Missing inputPresetDocument in recorded log for modify_helix_template'],
        })
        continue
      }
      let captured: HspResult | undefined
      const modRes = applyModifyHelixTemplate(
        structuredClone(tc.input),
        {
          currentPresetDocument: workingDoc,
          lockStructure,
          targetVersion,
          provider,
          latestUserMessage: logDoc.userPrompt ?? '',
          inspectedModelIds,
        },
        (hsp) => {
          captured = hsp
        }
      )
      if (!captured || !captured.document) {
        const isExpectedGuard =
          modRes?.needsClarification === true ||
          modRes?.clarificationRequired === true ||
          modRes?.lockedTopologyBlocked === true
        stepResults.push({
          seq: tc.seq,
          tool: tc.name,
          ok: isExpectedGuard,
          ...(isExpectedGuard ? { clarificationOrLockGuard: true } : {}),
          result: modRes,
        })
        continue
      }
      const val = validateHspDocument(captured.document)
      workingDoc = captured.document
      latestHsp = captured
      stepResults.push({
        seq: tc.seq,
        tool: tc.name,
        ok: val.valid,
        presetName: captured.summary.name,
        tempo: captured.summary.tempo,
        topology: captured.summary.topology?.shortBadge ?? 'unknown',
        ...(val.errors.length ? { schemaErrors: val.errors } : {}),
      })
    }
  }

  let wroteHspPath: string | null = null
  let wroteHspBytes: number | null = null
  if (writeHspOut && latestHsp) {
    const outAbs = path.resolve(process.cwd(), writeHspOut)
    fs.mkdirSync(path.dirname(outAbs), { recursive: true })
    fs.writeFileSync(outAbs, latestHsp.hspString, 'utf8')
    wroteHspPath = outAbs
    wroteHspBytes = Buffer.byteLength(latestHsp.hspString, 'utf8')
  }

  const finalTopology = latestHsp?.summary.topology?.shortBadge ?? null
  const stepsOk =
    mutationCalls.length === 0 || stepResults.every((r) => Boolean(r.ok))
  const selfTestTopologyOk =
    !isSelfTest || finalTopology === 'True Wet/Dry/Wet (3-Bus Kill-Dry)'
  const allPassed = stepsOk && selfTestTopologyOk
  const replayTimeMs = Date.now() - t0

  const savedLog = noLog
    ? null
    : writeReplayDebugLog({
        source: sourceLabel,
        runId: logDoc.runId ?? 'unknown',
        selfTest: isSelfTest,
        provider: logDoc.provider ?? 'unknown',
        model: logDoc.model ?? 'unknown',
        lockStructure,
        targetVersion,
        userPrompt: logDoc.userPrompt ?? null,
        presetName: latestHsp?.summary.name ?? null,
        wroteHspPath,
        wroteHspBytes,
        mutationCallsReplayed: mutationCalls.length,
        allPassed,
        finalTopology,
        replayTimeMs,
        steps: stepResults,
      })

  const report = {
    source: sourceLabel,
    runId: logDoc.runId ?? 'unknown',
    provider: logDoc.provider ?? 'unknown',
    model: logDoc.model ?? 'unknown',
    lockStructure,
    targetVersion,
    ...(wroteHspPath ? { wroteHspPath, wroteHspBytes } : {}),
    ...(savedLog
      ? {
          replayLogPath: path.relative(process.cwd(), savedLog.runFile),
          replayLatestPath: path.relative(process.cwd(), savedLog.latestFile),
        }
      : {}),
    mutationCallsReplayed: mutationCalls.length,
    allPassed,
    finalTopology,
    replayTimeMs,
    steps: stepResults,
  }

  console.log(JSON.stringify(report, null, 2))
  if (!stepsOk) {
    process.exit(1)
  }
  if (!selfTestTopologyOk) {
    console.error(
      `[FAIL] Expected --self-test replay to produce True Wet/Dry/Wet (3-Bus Kill-Dry), got ${report.finalTopology}`
    )
    process.exit(1)
  }
}

main()
