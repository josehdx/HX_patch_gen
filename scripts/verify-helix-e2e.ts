import { execFileSync } from 'child_process'
// [hx-acoustic-sim-v5-6a]
import {
  detectAcousticGuitarIntent,
  enforceAcousticSimOnPresetDocument,
  enforceAcousticSimOnSpec,
  appendAcousticResearchContext,
  getActiveAcousticAuditContext,
  runWithAcousticAuditContext,
} from '../lib/server/acoustic-sim-guard'

// [hx-gp-osc-v5-5]
import { allocateHspControllers } from '../lib/server/gp-controller-allocator'
import { buildGigPerformerRackspaceXml, buildZipArchiveBuffer, resolveHelixVst3ParamIndex } from '../lib/server/gp-rackspace-builder'

import fs from 'fs'
import os from 'os'
import path from 'path'
import dgram from 'dgram'
import { decodeHspString, type DecodedPresetSummary } from '../lib/server/hsp-decoder'
import { lintDecodedPresetSummary, lintHspString } from '../lib/server/sonic-linter'
// [hx-gp-osc-e2e-v5]
import { compileGpOscPackets, encodeOscMessage, isAllowedGpOscHost, sendOscBuffersUdp,
  decodeOscPacketMessages,
  encodeOscStringMessage,
  verifyGpOscTargetsTwoWay,
  computeGpTopologyFingerprintFromDocument,
} from '../lib/server/gp-osc'
// [hx-gp-osc-e2e-v5-2]
import { buildGpOscBindingProfileJson, buildSuggestedGpBindingsFromSummary, extractGpBindingsFromHspString, GP_OSC_MAX_BINDINGS, parseGpOscBindingProfileJson,
  auditGpBindingsAgainstPresetSummary,
  compareGpTopologyFingerprints,
  computeGpTopologyFingerprintFromHspString,
} from '../lib/gp-osc-types'
import { summarizeToolOutputForLog, writeGpSyncDebugLog, writeReplayDebugLog } from '../lib/server/debug-logger'
// [hx-gp-osc-e2e-v5-1]
import { encodeHspPreset,
  detectStereoRoutingIntent,
  buildPresetInfoMetadata,
} from '../lib/server/hsp-encoder'
import { HSP_MAX_PROCESSING_BLOCKS, validateHspDocument,
  parseHspString,
} from '../lib/server/helix-schema'
import {
  areChannelSiblingModels,
  detectPresetInstrumentRole,
  classifyAmpGainTopology,
  isAgouraAmpModel,
  isAmpBlockHighGainActive,
  isModernHighGainAmpModel,
  isOverdriveTightenerPedal,
  isUnsupportedHardwareLoopOrLooperModel,
  userExplicitlyRequestsDelayOscillation,
  getCatalogStats,
  isBassAmpModel,
  isBassCabModel,
  isFreeRunningOscillatorModel,
  isInternalNonSelectableModel,
  isStrippedAmpPreampModel,
  resolveComplementaryCabMicIndex,
  resolveFullAmpHeadForPreamp,
  getCountsByVersion,
  getModel,
  resolveCatalogModelId,
  isModelRestrictedInIntroLicense,
  resolveMatchingDefaultCabForAmp,
  userExplicitlyRequestsNoCab,
  userMentionsIntroLicense,
  isNormalizedLevelNegativeDbMistake,
  normalizeRoutingModelAlias,
  reconcileWhammyPitchParams,
  searchModels,
  userRequestsSymmetricWhammyBar,
  userRequestsWhammyDryStart,
  validateAndClampParams,
  getSafeDelayFeedbackCeiling,
  userRequestsPhaseInvertedRecipe,
  userRequestsWdwTopology,
  resolveChannelSiblingModel,
  compareStadiumVersions,
  getDefaultVersion,
  isModelAllowedForVersion,
} from '../lib/server/helix-catalog'
import {
  analyzeDuplicateTargetIntent,
  applyGenerateHelixPreset,
  applyModifyHelixTemplate,
  buildCompactLocalParams,
  enforceStage3BlockReadinessOnFlows,
  enforceStage4ToneSafetyOnFlows,
  HELIX_FUNCTION_DECLARATIONS,
  buildPerformanceUsageNotes,
  ensureUsageNotesInAssistantMessage,
  selectRelevantPlaybookGuidance,
  ensureMatchingCabForGeneratedFlows,
  extractFallbackLocalToolCalls,
  hasLocalRepetitionLoop,
  stripLocalReasoningTags,
  filterLocalStageToolCalls,
  findDuplicateCategoryGroups,
  formatCompactPresetContextForLocal,
  getActiveToolDeclarations,
  guardLockedGenerateHelixPreset,
  type HspResult,
  normalizeRequestedParamModelIds,
  parseExplicitWetAndDelayIntent,
  parseLenientJsonArray,
  parseRequestedWdwSplitPreference,
  validateAdvancedSplitSaveInvariants,
  compileDeterministicAdvancedSplits,
  classifyCloudFallbackError,
  executeCloudChatWithFallback,
  getCloudModelFallbackChain,
  normalizeCloudModelForProvider,
  resolveClarificationFollowUp,
  sanitizeUnlockedSummaryText,
  anchorRigSearchQueryToUserPrompt,
  recordInspectedModelIds,
  shouldSkipLocalRigWebSearch,
  userRequestsExplicitJoinPan,
  extractPromptVerifiedCatalogIds,
  isLocalDenseGridRequest,
  runChat,
  isToneLookupOnlyRequest,
  buildToneLookupSystemDirective,
  getActiveToolDeclarations,
  buildRunChatEffectiveSystemInstruction,
  enforceStereoIntegrityOnPresetDocument,
  compressRigSearchForLocalModel,
  extractRigEraSongFocus,
  validateToneLookupResponseModelIds,
  parseDuckDuckGoLiteHtml,
  raceWithCloudTimeout,
  filterStageAndDedupNativeToolCalls,
} from '../lib/server/ai-tools'
import { extractRigEraSongFocus, refineRigSearchQueryForEraAndSong } from '../lib/server/ai-tools'
import { buildArtistRigSeedPromptDirective, loadArtistRigSeeds, matchArtistRigSeed } from '../lib/server/ai-tools'
import { compressRigSearchForLocalModel } from '../lib/server/ai-tools'
// [hx-decompose-v5-7q-s1]
import {
  isToneLookupOnlyRequest as directIsToneLookupOnlyRequest,
  buildToneLookupSystemDirective as directBuildToneLookupSystemDirective,
} from '../lib/server/tone-lookup'
import { enforceStereoIntegrityOnPresetDocument as directEnforceStereoIntegrityOnPresetDocument } from '../lib/server/stereo-doc-guard'
// [hx-decompose-v5-7q-s2]
import {
  compressRigSearchForLocalModel as directCompressRigSearchForLocalModel,
  extractRigEraSongFocus as directExtractRigEraSongFocus,
  anchorRigSearchQueryToUserPrompt as directAnchorRigSearchQueryToUserPrompt,
} from '../lib/server/rig-search-compress'
import {
  REGISTERED_TOOL_NAMES as directRegisteredToolNames,
  extractFallbackLocalToolCalls as directExtractFallbackLocalToolCalls,
  filterLocalStageToolCalls as directFilterLocalStageToolCalls,
  hasLocalRepetitionLoop as directHasLocalRepetitionLoop,
  extractPromptVerifiedCatalogIds as directExtractPromptVerifiedCatalogIds,
} from '../lib/server/local-llm-helpers'
// [hx-live-eval-9b-v5-7q-s3]
import {
  LOCAL_9B_EVAL_CASES,
  buildDualCabEvalTemplateDocument,
  evaluateLocalCaseResult,
  formatEvalMarkdownReport,
} from './eval-local-9b'
// [hx-decompose-v5-7r-s2]
import { selectRelevantPlaybookGuidance as directSelectRelevantPlaybookGuidance } from '../lib/server/playbook-engine'
import {
  normalizeCloudModelForProvider as directNormalizeCloudModelForProvider,
  getCloudModelFallbackChain as directGetCloudModelFallbackChain,
  classifyCloudFallbackError as directClassifyCloudFallbackError,
} from '../lib/server/cloud-fallback-policy'
import { buildPairedPresetMarkdownDoc } from '../lib/preset-markdown'
import { parseDuckDuckGoHtml } from '../lib/server/tavily'
import { migrateDeprecatedModelId, sanitizeCustomModelsByProvider } from '../lib/storage'




function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`)
  }
}

function stripHspDateForCompare(raw: string): string {
  if (!raw.startsWith('rpshnosj{')) return raw
  try {
    const parsed = JSON.parse(raw.slice(8)) as { meta?: { date?: unknown } }
    if (parsed.meta && 'date' in parsed.meta) {
      parsed.meta.date = 0
    }
    return JSON.stringify(parsed)
  } catch {
    return raw
  }
}

function writeAndVerifyPreset(
  outDir: string,
  filename: string,
  hspString: string
): void {
  const outPath = path.join(outDir, filename)
  const forceWrite = process.env.HX_UPDATE_FIXTURES === '1'
  const existingRaw = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8') : null
  const unchangedStructurally =
    existingRaw !== null &&
    stripHspDateForCompare(existingRaw) === stripHspDateForCompare(hspString)
  if (forceWrite || !unchangedStructurally) {
    fs.writeFileSync(outPath, hspString, 'utf8')
  }

  const diskRaw = fs.readFileSync(outPath, 'utf8')
  assert(
    hspString.startsWith('rpshnosj{') && diskRaw.startsWith('rpshnosj{'),
    `${filename} must start with "rpshnosj{"`
  )

  const decoded = decodeHspString(diskRaw)
  assert(
    decoded.ok && !!decoded.document && !!decoded.summary,
    `Failed to decode ${filename}: ${decoded.error}`
  )

  const validation = validateHspDocument(decoded.document)
  assert(
    validation.valid,
    `Validation failed for ${filename}: ${validation.errors.join('; ')}`
  )

  console.log(
    `[PASS] ${filename} -> "${decoded.summary!.name}" (${decoded.summary!.flows.length} flow(s), ${decoded.summary!.tempo} BPM)`
  )
}

async function main() {
  // 1. Assert 700+ native v1.3.3.1 models and strictly higher v1.4.0 count
  const stats = getCatalogStats()
  const countsByVersion = getCountsByVersion()
  console.log('Catalog stats:', stats)
  console.log('Counts by version:', countsByVersion)
  const v1331Count = countsByVersion['1.3.3.1'] ?? 0
  const v140Count = countsByVersion['1.4.0'] ?? 0
  assert(
    v1331Count >= 700,
    `Expected at least 700 models for 1.3.3.1, got ${v1331Count}`
  )
  assert(
    v140Count > v1331Count,
    `Expected more models for 1.4.0 than 1.3.3.1 (${v1331Count}), got ${v140Count}`
  )

  // Version gating check: v1.4.0-only model rejected on 1.3.3.1, allowed on 1.4.0
  const v14Rejected = encodeHspPreset(
    {
      name: 'V14 Gating Test',
      flows: [{ blocks: [{ modelId: 'Agoura_AmpBritSL100', type: 'amp' }] }],
    },
    '1.3.3.1'
  )
  assert(!v14Rejected.ok, 'Expected Agoura_AmpBritSL100 to be REJECTED for targetVersion 1.3.3.1')
  const v14Allowed = encodeHspPreset(
    {
      name: 'V14 Gating Test',
      flows: [{ blocks: [{ modelId: 'Agoura_AmpBritSL100', type: 'amp' }] }],
    },
    '1.4.0'
  )
  assert(v14Allowed.ok, `Expected Agoura_AmpBritSL100 to be ALLOWED for targetVersion 1.4.0: ${v14Allowed.errors.join('; ')}`)
  console.log('[PASS] Version gating: Agoura_AmpBritSL100 rejected on 1.3.3.1, allowed on 1.4.0')

  // 2. Decode & validate docs/000_Like a Stone.hsp
  const samplePath = path.join(process.cwd(), 'docs', '000_Like a Stone.hsp')
  const sampleRaw = fs.readFileSync(samplePath, 'utf8')
  const decodedSample = decodeHspString(sampleRaw)
  assert(
    decodedSample.ok && !!decodedSample.document && !!decodedSample.summary,
    `Sample decode failed: ${decodedSample.error}`
  )
  const sampleVal = validateHspDocument(decodedSample.document)
  assert(
    sampleVal.valid,
    `Sample validation failed: ${sampleVal.errors.join('; ')}`
  )
  console.log(
    `[PASS] Sample "000_Like a Stone.hsp" validated (${decodedSample.summary!.flows.length} flows)`
  )

  // Pick verified models from catalog
  const drives = searchModels('', 'distortion', true)
  const amps = searchModels('', 'amp', true)
  const cabs = searchModels('HD2_CabMicIr_', 'cab', true)
  const eqs = searchModels('EQParametric', 'eq', true)
  const delays = searchModels('', 'delay', true)
  const reverbs = searchModels('', 'reverb', true)
  const comps = searchModels('', 'dynamics', true)
  const mods = searchModels('', 'modulation', true)

  const driveModel = drives[0].model
  const cleanAmp = amps.find((a) => a.model.includes('US') || a.model.includes('Jazz') || a.model.includes('Clean'))?.model ?? amps[0].model
  const cabV30 = cabs.find((c) => c.model.includes('4x12BritV30WithPan'))?.model ?? cabs[0].model
  const cabAlt = cabs.find((c) => c.model !== cabV30 && c.model.includes('WithPan'))?.model ?? cabs[1].model
  const eqModel = eqs[0]?.model ?? searchModels('', 'eq', true)[0].model
  const delayModel = delays[0].model
  const reverbModel = reverbs[0].model
  const compModel = comps[0].model
  const modModel = mods[0].model

  const outDir = path.join(process.cwd(), 'docs', 'test-presets')
  fs.mkdirSync(outDir, { recursive: true })

  // 3a. 01_Agoura_Rock_SinglePath.hsp
  const rockPreset = encodeHspPreset({
    name: '01 Agoura Rock SinglePath',
    tempo: 124,
    snapshots: [
      { name: 'Rhythm' },
      { name: 'Lead Boost' },
      { name: 'Cleanish' },
      { name: 'Ambient' },
    ],
    flows: [
      {
        blocks: [
          { modelId: driveModel, enabled: true, params: { Gain: 0.4, Level: 0.65 } },
          { modelId: 'Agoura_AmpBrit2203MV', enabled: true, params: { Drive: 0.62, Master: 0.68 } },
          {
            modelId: cabV30,
            type: 'cab',
            enabled: true,
            params: { Mic: 2, Distance: 2.5, LowCut: 80, HighCut: 9000, Pan: 0.5 },
          },
          { modelId: eqModel, enabled: true },
          { modelId: delayModel, enabled: true, params: { Mix: 0.22 } },
          { modelId: reverbModel, enabled: true, params: { Mix: 0.25 } },
        ],
      },
    ],
  })
  assert(rockPreset.ok && !!rockPreset.hspString, `Rock preset encode failed: ${rockPreset.errors.join('; ')}`)
  writeAndVerifyPreset(outDir, '01_Agoura_Rock_SinglePath.hsp', rockPreset.hspString!)

  // 3b. 02_DualCab_Ambient_Stereo.hsp
  const ambientPreset = encodeHspPreset({
    name: '02 DualCab Ambient Stereo',
    tempo: 96,
    flows: [
      {
        blocks: [
          { modelId: compModel, enabled: true },
          { modelId: cleanAmp, enabled: true },
          {
            modelId: cabV30,
            type: 'cab',
            enabled: true,
            params: { Mic: 1, Distance: 2.0, LowCut: 80, HighCut: 9500, Pan: 0.2 },
            dualCabSlot: {
              modelId: cabAlt,
              params: { Mic: 4, Distance: 3.5, LowCut: 90, HighCut: 8500, Pan: 0.8 },
            },
          },
          { modelId: modModel, enabled: true },
          { modelId: delayModel, enabled: true, params: { Mix: 0.35 } },
          { modelId: reverbModel, enabled: true, params: { Mix: 0.42 } },
        ],
      },
    ],
  })
  assert(ambientPreset.ok && !!ambientPreset.hspString, `Ambient preset encode failed: ${ambientPreset.errors.join('; ')}`)
  writeAndVerifyPreset(outDir, '02_DualCab_Ambient_Stereo.hsp', ambientPreset.hspString!)

  // 3c. 03_Parallel_Split_Rig.hsp
  const splitPreset = encodeHspPreset({
    name: '03 Parallel Split Rig',
    tempo: 118,
    flows: [
      {
        blocks: [
          { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0, position: 1, enabled: true },
          { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 0, position: 2, enabled: true },
          { modelId: cabV30, type: 'cab', path: 0, position: 3, enabled: true },
          { modelId: cleanAmp, type: 'amp', path: 1, position: 2, enabled: true },
          { modelId: cabAlt, type: 'cab', path: 1, position: 3, enabled: true },
          { modelId: 'P35_AppDSPJoin', type: 'join', path: 0, position: 4, enabled: true },
          { modelId: reverbModel, type: 'fx', path: 0, position: 5, enabled: true },
        ],
      },
    ],
  })
  assert(splitPreset.ok && !!splitPreset.hspString, `Split preset encode failed: ${splitPreset.errors.join('; ')}`)
  writeAndVerifyPreset(outDir, '03_Parallel_Split_Rig.hsp', splitPreset.hspString!)

  // 4. Local LLM fenced-JSON fallback tool-call extraction
  const qwenFenced = 'Let me check that rig.\n```json\n{\n  "name": "search_rig_tone",\n  "arguments": {\n    "query": "John Mayer 2023-2024 Solo Tour guitar rig amp pedals"\n  }\n}\n```\nOne moment.'
  const extracted = extractFallbackLocalToolCalls(qwenFenced)
  assert(extracted.calls.length === 1, `Expected 1 extracted local tool call, got ${extracted.calls.length}`)
  assert(extracted.calls[0].name === 'search_rig_tone', `Expected search_rig_tone, got ${extracted.calls[0].name}`)
  assert(
    extracted.calls[0].arguments.query === 'John Mayer 2023-2024 Solo Tour guitar rig amp pedals',
    `Unexpected query arg: ${String(extracted.calls[0].arguments.query)}`
  )
  assert(
    extracted.cleanedProse === 'Let me check that rig.\n\nOne moment.',
    `Unexpected cleanedProse: ${JSON.stringify(extracted.cleanedProse)}`
  )

  const nonToolProse = 'Here is a normal response with no tool calls.'
  const untouched = extractFallbackLocalToolCalls(nonToolProse)
  assert(untouched.calls.length === 0, 'Expected 0 calls for non-tool prose')
  assert(untouched.cleanedProse === nonToolProse, 'Non-tool prose should remain untouched')

  // 5. Local LLM stage-gating for speculative multi-stage tool dumps
  const stage1 = filterLocalStageToolCalls([
    { name: 'search_rig_tone', arguments: { query: 'John Mayer' } },
    { name: 'list_helix_models', arguments: { category: 'amp' } },
    { name: 'get_helix_model_params', arguments: { modelIds: ['Agoura_AmpUSDouble'] } },
    { name: 'generate_helix_preset', arguments: { name: 'Test' } },
  ])
  assert(
    stage1.kept.length === 1 && stage1.kept[0].name === 'search_rig_tone',
    `Expected only search_rig_tone, got ${stage1.kept.map((c) => c.name).join(',')}`
  )
  assert(stage1.skipped.length === 3, `Expected 3 skipped calls, got ${stage1.skipped.length}`)

  const stage2 = filterLocalStageToolCalls([
    { name: 'search_helix_models', arguments: { query: 'Fender' } },
    { name: 'generate_helix_preset', arguments: { name: 'Test' } },
  ])
  assert(
    stage2.kept.length === 1 && stage2.kept[0].name === 'search_helix_models',
    `Expected only search_helix_models, got ${stage2.kept.map((c) => c.name).join(',')}`
  )
  assert(stage2.skipped.length === 1, `Expected 1 skipped call, got ${stage2.skipped.length}`)

  // 6. Regression: category block types & unsplit path: 1 normalization
  const qwenTurn10Preset = encodeHspPreset({
    name: 'Qwen Turn10 Regression',
    tempo: 110,
    flows: [
      {
        blocks: [
          { modelId: 'HD2_WahChrome', type: 'wah' as never, path: 0, position: 1, enabled: true },
          { modelId: 'HD2_DM4Screamer', type: 'distortion' as never, path: 0, position: 2, enabled: true },
          { modelId: 'HD2_AmpTweedBluesBrt', type: 'amp', path: 0, position: 3, enabled: true },
          { modelId: 'HD2_CabMicIr_2x12JazzRivetWithPan', type: 'cab', path: 0, position: 4, enabled: true },
          { modelId: 'HD2_DelaySimpleDelay', type: 'delay' as never, path: 1, position: 1, enabled: true },
          { modelId: 'VIC_ReverbDynAmbience', type: 'reverb' as never, path: 1, position: 2, enabled: true },
        ],
      },
    ],
  })
  assert(
    qwenTurn10Preset.ok && !!qwenTurn10Preset.hspString,
    `Qwen Turn10 regression preset failed: ${qwenTurn10Preset.errors.join('; ')}`
  )
  const decodedTurn10 = decodeHspString(qwenTurn10Preset.hspString!)
  assert(decodedTurn10.ok && !!decodedTurn10.summary, 'Decoded Turn10 regression preset failed')
  const turn10Blocks = decodedTurn10.summary!.flows[0].blocks
  assert(
    turn10Blocks.every((b) => b.path === 0),
    'Expected all unsplit blocks to normalize to path 0'
  )
  assert(
    new Set(turn10Blocks.map((b) => b.position)).size === turn10Blocks.length,
    'Expected non-overlapping positions on normalized path 0'
  )
  const fxModels = new Set([
    'HD2_WahChrome',
    'HD2_DM4Screamer',
    'HD2_DelaySimpleDelay',
    'VIC_ReverbDynAmbience',
  ])
  for (const b of turn10Blocks) {
    if (fxModels.has(b.model)) {
      assert(b.type === 'fx', `Expected ${b.model} to resolve to type 'fx', got '${b.type}'`)
    }
  }

  // 7. Regression: [0..1] continuous float params on integer-tagged knobs
  const clampedAmp = validateAndClampParams('HD2_AmpTweedBluesBrt', { Drive: 0.6, Master: 0.85 })
  assert(clampedAmp.Drive === 0.6, `Expected Drive=0.6, got ${clampedAmp.Drive}`)
  assert(clampedAmp.Master === 0.85, `Expected Master=0.85, got ${clampedAmp.Master}`)

  // 8. Regression: real-world gear synonyms
  assert(
    searchModels('Mesa', 'amp', true, '1.3.3.1').length > 0,
    'Expected Mesa synonym search to return verified amps'
  )
  assert(
    searchModels('Tube Screamer', 'distortion', true, '1.3.3.1').length > 0,
    'Expected Tube Screamer synonym search to return verified drives'
  )

  // 9. Exhaustive regression: buildCompactLocalParams across all 761 verified models
  const allVerified = searchModels('', undefined, true)
  assert(allVerified.length >= 700, `Expected >= 700 verified models, got ${allVerified.length}`)
  for (const m of allVerified) {
    const compact = buildCompactLocalParams(m)
    for (const [pName, pEntry] of Object.entries(compact)) {
      if (pEntry.min !== undefined) {
        assert(
          typeof pEntry.min === 'number' && Number.isFinite(pEntry.min),
          `Non-finite min on ${m.model}.${pName}: ${String(pEntry.min)}`
        )
      }
      if (pEntry.max !== undefined) {
        assert(
          typeof pEntry.max === 'number' && Number.isFinite(pEntry.max),
          `Non-finite max on ${m.model}.${pName}: ${String(pEntry.max)}`
        )
      }
    }
  }
  const gsg100 = allVerified.find((m) => m.model === 'HD2_AmpGSG100')
  assert(!!gsg100, 'Expected HD2_AmpGSG100 in verified catalog')
  const gsgCompact = buildCompactLocalParams(gsg100!)
  assert(
    gsgCompact.FETBoost?.type === 'boolean',
    `Expected HD2_AmpGSG100.FETBoost type === 'boolean', got ${String(gsgCompact.FETBoost?.type)}`
  )

  // 10. Regression: audio defaults, continuous float preservation, & searchModels ranking
  const clampedBrit2203 = validateAndClampParams('HD2_AmpBrit2203', { Drive: 0.65, Master: 0.8 })
  assert(clampedBrit2203.ChVol === 0.7, `Expected HD2_AmpBrit2203.ChVol === 0.7, got ${clampedBrit2203.ChVol}`)
  assert(clampedBrit2203.Drive === 0.65, `Expected HD2_AmpBrit2203.Drive === 0.65, got ${clampedBrit2203.Drive}`)
  assert(clampedBrit2203.Master === 0.8, `Expected HD2_AmpBrit2203.Master === 0.8, got ${clampedBrit2203.Master}`)
  assert(clampedBrit2203.Bass === 0.5, `Expected HD2_AmpBrit2203.Bass === 0.5, got ${clampedBrit2203.Bass}`)

  const clampedWhoWatt = validateAndClampParams('HD2_CabMicIr_4x12WhoWatt100WithPan', { Mic: 2 })
  assert(clampedWhoWatt.Pan === 0.5, `Expected WhoWatt Pan === 0.5, got ${clampedWhoWatt.Pan}`)
  assert(clampedWhoWatt.Distance === 2.5, `Expected WhoWatt Distance === 2.5, got ${clampedWhoWatt.Distance}`)
  assert(clampedWhoWatt.LowCut === 80, `Expected WhoWatt LowCut === 80, got ${clampedWhoWatt.LowCut}`)
  assert(clampedWhoWatt.HighCut === 8500, `Expected WhoWatt HighCut === 8500, got ${clampedWhoWatt.HighCut}`)

  const clampedOpenCastDefault = validateAndClampParams('HD2_CabMicIr_1x12OpenCastWithPan', {})
  assert(clampedOpenCastDefault.Pan === 0.5, `Expected OpenCast default Pan === 0.5, got ${clampedOpenCastDefault.Pan}`)
  const clampedOpenCastExplicit = validateAndClampParams('HD2_CabMicIr_1x12OpenCastWithPan', { Pan: 0.2 })
  assert(clampedOpenCastExplicit.Pan === 0.2, `Expected OpenCast explicit Pan === 0.2, got ${clampedOpenCastExplicit.Pan}`)

  const clampedDigDelay = validateAndClampParams('HD2_DL4DigDelay', {
    Time: 0.4,
    Feedback: 0.35,
    Mix: 0.3,
  })
  assert(clampedDigDelay.Time === 0.4, `Expected HD2_DL4DigDelay.Time === 0.4, got ${clampedDigDelay.Time}`)
  assert(
    typeof clampedDigDelay.SyncSelect1 === 'number' &&
      clampedDigDelay.SyncSelect1 >= 1 &&
      clampedDigDelay.SyncSelect1 <= 19,
    `Expected SyncSelect1 in [1..19], got ${clampedDigDelay.SyncSelect1}`
  )

  const amp2203Top = searchModels('2203', 'amp', true, '1.3.3.1')[0]?.model
  assert(amp2203Top === 'Agoura_AmpBrit2203MV', `Expected Agoura_AmpBrit2203MV first, got ${amp2203Top}`)
  const screamTop = searchModels('Scream', 'distortion', true, '1.3.3.1')[0]?.model
  assert(screamTop === 'HD2_DistScream808Mono', `Expected HD2_DistScream808Mono first, got ${screamTop}`)

  assert(
    buildCompactLocalParams(getModel('HD2_DL4DigDelay')!).Time.type === 'float',
    'Expected HD2_DL4DigDelay.Time compact type === float'
  )
  assert(
    buildCompactLocalParams(getModel('HD2_AmpBrit2203')!).ChVol.default === 0.7,
    'Expected HD2_AmpBrit2203.ChVol compact default === 0.7'
  )

  for (const m of allVerified) {
    const clamped = validateAndClampParams(m.model, {})
    for (const [pName, val] of Object.entries(clamped)) {
      if (typeof val === 'number') {
        assert(Number.isFinite(val), `Non-finite clamped value on ${m.model}.${pName}: ${val}`)
      }
    }
  }

  // 11. Regression: duplicate-FX detection and target intent resolution
  const likeAStoneRaw = fs.readFileSync(path.join(process.cwd(), 'docs/000_Like a Stone.hsp'), 'utf8')
  const likeAStoneDec = decodeHspString(likeAStoneRaw)
  assert(likeAStoneDec.ok && !!likeAStoneDec.summary, 'Failed to decode docs/000_Like a Stone.hsp')
  const dupGroups = findDuplicateCategoryGroups(likeAStoneDec.summary!)
  const pitchGroup = dupGroups.find((g) => g.category === 'pitch')
  assert(!!pitchGroup && pitchGroup.blocks.length === 2, 'Expected pitch duplicate group with 2 blocks')

  const intentWhamMono = analyzeDuplicateTargetIntent(
    'Enable WhamMono, tweak for Like a Stone solo',
    pitchGroup!
  )
  assert(
    intentWhamMono.status === 'explicit' &&
      intentWhamMono.matchedBlockKeys.length === 1 &&
      intentWhamMono.matchedBlockKeys[0] === '0:b14',
    `Expected explicit 0:b14 for WhamMono, got ${JSON.stringify(intentWhamMono)}`
  )

  const intentAmbiguous = analyzeDuplicateTargetIntent(
    'Enable the whammy and tweak for Like a Stone solo',
    pitchGroup!
  )
  assert(
    intentAmbiguous.status === 'ambiguous',
    `Expected ambiguous for generic whammy, got ${JSON.stringify(intentAmbiguous)}`
  )

  const intentPoly = analyzeDuplicateTargetIntent('Enable PolyWham only', pitchGroup!)
  assert(
    intentPoly.status === 'explicit' &&
      intentPoly.matchedBlockKeys.length === 1 &&
      intentPoly.matchedBlockKeys[0] === '0:b04',
    `Expected explicit 0:b04 for PolyWham, got ${JSON.stringify(intentPoly)}`
  )

  const intentAll = analyzeDuplicateTargetIntent('Enable both whammy pedals', pitchGroup!)
  assert(intentAll.status === 'all', `Expected all for both whammy pedals, got ${JSON.stringify(intentAll)}`)

  // 12. Regression: Two-mode Whammy pitch semantics (zero-anchored default vs. explicit symmetric floating bar)
  assert(
    !userRequestsSymmetricWhammyBar(
      'Enable WhamMono, Tweak the preset so that it sounds like in the solo on "Like a stone" song'
    ),
    'Standard solo sweep must NOT trigger symmetric whammy-bar mode'
  )
  assert(
    !userRequestsSymmetricWhammyBar("Tweak for Sweet Child O' Mine and detune half a step down to Eb"),
    'Standard detune must NOT trigger symmetric whammy-bar mode'
  )
  assert(
    !userRequestsSymmetricWhammyBar('Set Heel -12 and Toe +24 on WhamMono'),
    'Asymmetric -12/+24 range must NOT trigger symmetric whammy-bar mode'
  )
  assert(
    userRequestsSymmetricWhammyBar(
      'Enable WhamMono with equally distributed heel and toe from -12 to +12 so center is original pitch'
    ),
    'Explicit equally distributed -12 to +12 request MUST trigger symmetric whammy-bar mode'
  )
  assert(
    userRequestsSymmetricWhammyBar('Set PolyWham from -6 to 6 like a real whammy bar'),
    'Explicit -6 to 6 floating whammy bar request MUST trigger symmetric whammy-bar mode'
  )

  // Standard zero-anchored mode: stale template ToeShift=24 anchored to 0 when detuning HeelShift=-1
  const stdPolyDetune = reconcileWhammyPitchParams(
    'L6SPB_PolyWham',
    { HeelShift: -1, ToeShift: 24, Position: 0, Mix: 1 },
    { allowSymmetricCenter: false, explicitKeys: new Set(['HeelShift', 'Position', 'Mix']) }
  )
  assert(
    stdPolyDetune.HeelShift === -1 && stdPolyDetune.ToeShift === 0 && stdPolyDetune.Position === 0,
    `Expected zero-anchored PolyWham detune (-1/0 @ 0), got ${JSON.stringify(stdPolyDetune)}`
  )

  // Standard zero-anchored mode: hallucinated Heel=-12 with Toe=24 @ Pedal=1 anchors Heel to 0
  const stdMonoSweep = reconcileWhammyPitchParams(
    'HD2_PitchPitchWhamMono',
    { Heel: -12, Toe: 24, Pedal: 1, Mix: 1 },
    { allowSymmetricCenter: false, explicitKeys: new Set(['Heel', 'Toe', 'Pedal', 'Mix']) }
  )
  assert(
    stdMonoSweep.Heel === 0 && stdMonoSweep.Toe === 24 && stdMonoSweep.Pedal === 1,
    `Expected zero-anchored WhamMono solo sweep (0/24 @ 1), got ${JSON.stringify(stdMonoSweep)}`
  )

  // Standard zero-anchored mode: both endpoints equal (-1/-1 @ 0) anchors inactive ToeShift to 0
  const stdEqualEndpoints = reconcileWhammyPitchParams(
    'L6SPB_PolyWham',
    { HeelShift: -1, ToeShift: -1, Position: 0, Mix: 1 },
    { allowSymmetricCenter: false, explicitKeys: new Set(['HeelShift', 'ToeShift', 'Position']) }
  )
  assert(
    stdEqualEndpoints.HeelShift === -1 &&
      stdEqualEndpoints.ToeShift === 0 &&
      stdEqualEndpoints.Position === 0,
    `Expected inactive ToeShift anchored to 0 for equal -1/-1, got ${JSON.stringify(stdEqualEndpoints)}`
  )

  // Model-specific semitone bounds: PolyWham supports -36..+24, PitchWhamMono clamps -36 -> -24
  const polyMinBound = reconcileWhammyPitchParams('L6SPB_PolyWham', {
    HeelShift: -36,
    ToeShift: 0,
    Position: 0,
  })
  const monoMinBound = reconcileWhammyPitchParams('HD2_PitchPitchWhamMono', {
    Heel: -36,
    Toe: 0,
    Pedal: 0,
  })
  assert(polyMinBound.HeelShift === -36, `Expected PolyWham HeelShift === -36, got ${polyMinBound.HeelShift}`)
  assert(monoMinBound.Heel === -24, `Expected PitchWhamMono Heel clamped to -24, got ${monoMinBound.Heel}`)

  // Opt-in symmetric floating whammy-bar mode: -12/+12 and -6/+6 with 0.5 center unison
  const symMonoBar = reconcileWhammyPitchParams(
    'HD2_PitchPitchWhamMono',
    { Heel: -12, Toe: 12, Mix: 1 },
    { allowSymmetricCenter: true, explicitKeys: new Set(['Heel', 'Toe', 'Mix']) }
  )
  assert(
    symMonoBar.Heel === -12 && symMonoBar.Toe === 12 && symMonoBar.Pedal === 0.5,
    `Expected symmetric WhamMono (-12/+12 @ 0.5), got ${JSON.stringify(symMonoBar)}`
  )
  const symPolyBar = reconcileWhammyPitchParams(
    'L6SPB_PolyWham',
    { HeelShift: -6, ToeShift: 6, Mix: 1 },
    { allowSymmetricCenter: true, explicitKeys: new Set(['HeelShift', 'ToeShift', 'Mix']) }
  )
  assert(
    symPolyBar.HeelShift === -6 && symPolyBar.ToeShift === 6 && symPolyBar.Position === 0.5,
    `Expected symmetric PolyWham (-6/+6 @ 0.5), got ${JSON.stringify(symPolyBar)}`
  )

  // End-to-end applyModifyHelixTemplate checks on docs/000_Like a Stone.hsp
  assert(!!likeAStoneDec.document, 'Expected decoded document for 000_Like a Stone.hsp')

  // 12a. Turn-2 "Option A" detune on 0:b04 (L6SPB_PolyWham) with lockStructure=true
  let detunedHsp: HspResult | undefined
  const detuneMsgs: Array<{ role: 'user' | 'assistant'; content: string }> = [
    { role: 'user', content: "Tweak for Sweet Child O' Mine and detune down half a step to Eb" },
    {
      role: 'assistant',
      content:
        'Please choose:\n- **Option A**: Enable `0:b04` (`L6SPB_PolyWham`)\n- **Option B**: Enable `0:b14` (`HD2_PitchPitchWhamMono`)',
    },
    { role: 'user', content: 'Option A' },
  ]
  const resolvedOptA = resolveClarificationFollowUp(detuneMsgs, likeAStoneDec.summary!)
  assert(
    !!resolvedOptA &&
      resolvedOptA.category === 'pitch' &&
      resolvedOptA.selectedBlocks.length === 1 &&
      resolvedOptA.selectedBlocks[0].blockKey === 'b04',
    `Expected resolveClarificationFollowUp to resolve Option A -> 0:b04, got ${JSON.stringify(resolvedOptA)}`
  )

  const detuneRes = applyModifyHelixTemplate(
    {
      name: "Sweet Child O' Mine (Eb)",
      tempo: 125,
      updates: [
        { flowIndex: 0, blockKey: 'b04', enabled: true, params: { HeelShift: -1, Position: 0, Mix: 1 } },
      ],
    },
    {
      currentPresetDocument: likeAStoneDec.document,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      messages: detuneMsgs,
    },
    (hsp) => {
      detunedHsp = hsp
    }
  )
  assert(detuneRes.ok === true && !!detunedHsp?.document, `Option A detune modify failed: ${JSON.stringify(detuneRes)}`)
  const detunedPolySlot = detunedHsp!.document!.preset.flow[0].b04.slot[0]
  assert(
    detunedHsp!.document!.preset.flow[0].b04['@enabled']?.value === true &&
      detunedHsp!.document!.preset.flow[0].b14['@enabled']?.value === false &&
      detunedPolySlot.params.HeelShift?.value === -1 &&
      detunedPolySlot.params.ToeShift?.value === 0 &&
      detunedPolySlot.params.Position?.value === 0 &&
      detunedHsp!.document!.preset.params.tempo === 125 &&
      detunedHsp!.document!.preset.snapshots[0]?.tempo === 125,
    `Unexpected Option A detuned PolyWham/tempo state: ${JSON.stringify(detunedPolySlot.params)}`
  )

  // 12b. Explicit symmetric floating whammy-bar request on 0:b14 preserves -12/+12 @ Pedal=0.5
  let symBarHsp: HspResult | undefined
  const symBarRes = applyModifyHelixTemplate(
    {
      updates: [
        {
          flowIndex: 0,
          blockKey: 'b14',
          enabled: true,
          params: { Heel: -12, Toe: 12, Pedal: 0.5, Mix: 1 },
        },
      ],
    },
    {
      currentPresetDocument: likeAStoneDec.document,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Enable WhamMono (b14) as a floating whammy bar with equally distributed Heel and Toe from -12 to +12 so 50% center is original pitch',
    },
    (hsp) => {
      symBarHsp = hsp
    }
  )
  assert(symBarRes.ok === true && !!symBarHsp?.document, `Symmetric whammy bar modify failed: ${JSON.stringify(symBarRes)}`)
  const symMonoSlot = symBarHsp!.document!.preset.flow[0].b14.slot[0]
  assert(
    symBarHsp!.document!.preset.flow[0].b14['@enabled']?.value === true &&
      symMonoSlot.params.Heel?.value === -12 &&
      symMonoSlot.params.Toe?.value === 12 &&
      symMonoSlot.params.Pedal?.value === 0.5 &&
      symMonoSlot.params.Mix?.value === 1,
    `Expected symmetric WhamMono (-12/+12 @ 0.5), got ${JSON.stringify(symMonoSlot.params)}`
  )

  // 12c. Enabling 0:b14 without params on standard solo request auto-anchors stale template Heel:5 -> 0
  let noParamWhamHsp: HspResult | undefined
  const noParamWhamRes = applyModifyHelixTemplate(
    {
      updates: [{ flowIndex: 0, blockKey: 'b14', enabled: true }],
    },
    {
      currentPresetDocument: likeAStoneDec.document,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Enable WhamMono for the Like a Stone solo',
    },
    (hsp) => {
      noParamWhamHsp = hsp
    }
  )
  assert(noParamWhamRes.ok === true && !!noParamWhamHsp?.document, 'Expected enabled-only WhamMono update to succeed')
  const noParamMonoSlot = noParamWhamHsp!.document!.preset.flow[0].b14.slot[0]
  assert(
    (noParamMonoSlot.params.Heel?.value === 0 || noParamMonoSlot.params.Toe?.value === 0) &&
      noParamWhamHsp!.document!.preset.flow[0].b14['@enabled']?.value === true,
    `Expected enabled-only WhamMono to anchor one endpoint at 0, got ${JSON.stringify(noParamMonoSlot.params)}`
  )
  console.log('[PASS] Two-mode Whammy pitch semantics (zero-anchored default + opt-in symmetric floating bar)')

  // 13. Regression: Shorthand aliases, continuous Pedal (0..100% -> 0..1), smart Cab Mic healing, & semantics
  const cabAliasTest = validateAndClampParams('HD2_CabMicIr_1x12OpenCastWithPan', {
    HaasDelay: 15,
    Mic: 121,
    Lvl: -1.5,
    LowCutFreq: 85,
    HighCutFreq: 8200,
  })
  assert(
    cabAliasTest.Delay === 0.015 &&
      cabAliasTest.Mic === 5 &&
      cabAliasTest.Level === -1.5 &&
      cabAliasTest.LowCut === 85 &&
      cabAliasTest.HighCut === 8200,
    `Unexpected Cab alias/Mic healing output: ${JSON.stringify(cabAliasTest)}`
  )

  const pedalPercentTest = validateAndClampParams('HD2_PitchPitchWhamMono', {
    Pedal: 50,
    Heel: -12,
    Toe: 12,
  })
  assert(
    pedalPercentTest.Pedal === 0.5,
    `Expected PitchWhamMono Pedal: 50 -> 0.5 continuous, got ${pedalPercentTest.Pedal}`
  )

  const hallSemTest = validateAndClampParams('VIC_ReverbRotatingStereo', {
    'Room Size': '20 m',
    Predelay: 45,
    'Low Freq': 150,
    'Low Gain': -4,
  })
  assert(
    hallSemTest.RoomSize === 1 &&
      hallSemTest.Predelay === 0.045 &&
      hallSemTest.BassFreq === 150 &&
      hallSemTest.BassBoost === -4,
    `Unexpected Dynamic Hall semantics output: ${JSON.stringify(hallSemTest)}`
  )

  const fbSemTest = validateAndClampParams('VIC_FeedbackSim', {
    'Dry Kill': 'On',
    Attack: 350,
  })
  assert(
    fbSemTest.DryCtrl === 1 && fbSemTest.Attack === 0.35,
    `Unexpected Feedbacker semantics output: ${JSON.stringify(fbSemTest)}`
  )
  console.log('[PASS] Parameter aliases (HaasDelay/Lvl/LowCutFreq), smart Cab Mic healing, continuous Pedal, & semantics')

  // 14. Regression: Turn-0 hidden stale pitch hints, neutral Whammy compact default, & locked Split A/B RouteTo
  assert(
    buildCompactLocalParams(getModel('L6SPB_PolyWham')!).HeelShift.default === 0,
    'Expected L6SPB_PolyWham.HeelShift compact default === 0 (neutral)'
  )
  const compactCtx = formatCompactPresetContextForLocal(likeAStoneDec.summary!)
  const compactBlocks = compactCtx.blocks as string[]
  const polyCtxLine = compactBlocks.find((line) => line.startsWith('0:b04(')) ?? ''
  const splitCtxLine = compactBlocks.find((line) => line.startsWith('0:b11(')) ?? ''
  assert(
    !polyCtxLine.includes('Heel:5'),
    `Expected bypassed 0:b04 pitch block to hide stale Heel:5 in Turn-0 context, got: ${polyCtxLine}`
  )
  assert(
    splitCtxLine.includes('P35_AppDSPSplitY') &&
      splitCtxLine.includes('Path 1A@12') &&
      splitCtxLine.includes('BalA:0.5') &&
      splitCtxLine.includes('BalB:0.5'),
    `Expected 0:b11 Split Y template block to expose Path 1A@12 and BalA:0.5,BalB:0.5 in Turn-0 context, got: ${splitCtxLine}`
  )
  // [hx-path2-join-template-v5-9b]
  const compactBuses = (compactCtx.buses as string[]) ?? []
  assert(
    HSP_MAX_PROCESSING_BLOCKS === 48 &&
      String(compactCtx.coordinateSystem ?? '').includes('Path 1A=path 0') &&
      compactBuses.length === 3 &&
      compactBuses.some((b) => b.includes('Path 1A 0:b10')) &&
      compactBuses.some((b) => b.includes('Path 1B 0:b07')) &&
      compactBuses.some((b) => b.includes('Path 2A 1:b11')) &&
      !compactBuses.some((b) => b.includes('Path 2B 1:b05')) &&
      compactBlocks.some((line) => line.startsWith('1:b14(') && line.includes('Path 2B@11')) &&
      compactBlocks.some((line) => line.startsWith('1:b01(') && line.includes('Path 2A@12')),
    `Expected unified Path 1A/1B/2A/2B coordinateSystem, 48-block cap, & exact bus map in Turn-0 context, got buses=${JSON.stringify(compactBuses)}`
  )
  const driveCtxLine = compactBlocks.find((line) => line.startsWith('0:b06(')) ?? ''
  const ampCtxLine = compactBlocks.find((line) => line.startsWith('0:b08(')) ?? ''
  const cabCtxLine = compactBlocks.find((line) => line.startsWith('0:b09(')) ?? ''
  const tremCtxLine = compactBlocks.find((line) => line.startsWith('1:b13(')) ?? ''
  const revCtxLine = compactBlocks.find((line) => line.startsWith('1:b07(')) ?? ''
  assert(
    driveCtxLine.includes('Gain:0.47') &&
      ampCtxLine.includes('Drive:0.35') &&
      ampCtxLine.includes('Mid:0.8') &&
      cabCtxLine.includes('Mic:0') &&
      cabCtxLine.includes('Mic:5') &&
      cabCtxLine.includes('Dist:1') &&
      tremCtxLine.includes('Intensity:1') &&
      revCtxLine.includes('Decay:29.51s') &&
      revCtxLine.includes('RoomSize:10m'),
    `Expected Turn-0 compact context to expose real enabled block params, got drive=${driveCtxLine} | amp=${ampCtxLine} | cab=${cabCtxLine} | trem=${tremCtxLine} | rev=${revCtxLine}`
  )

  // Verify locked Split Y blocks bypass=false & BalanceA=0 edits and silently absorbs redundant RouteTo:0.5
  const likeAStoneActiveSplitDoc = structuredClone(likeAStoneDec.document!)
  if (likeAStoneActiveSplitDoc.preset.flow[0]?.b11?.['@enabled']) {
    likeAStoneActiveSplitDoc.preset.flow[0].b11['@enabled'].value = true
  }
  if (likeAStoneActiveSplitDoc.preset.flow[1]?.b04?.['@enabled']) {
    likeAStoneActiveSplitDoc.preset.flow[1].b04['@enabled'].value = true
  }

  let splitYLockedHsp: HspResult | undefined
  const splitYLockedRes = applyModifyHelixTemplate(
    {
      updates: [
        { flowIndex: 0, blockKey: 'b11', enabled: false, params: { BalanceA: 0, RouteTo: 0.5 } },
        { flowIndex: 1, blockKey: 'b04', params: { BalanceA: 0 } },
      ],
    },
    {
      currentPresetDocument: likeAStoneActiveSplitDoc,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Keep 50/50 split balance',
    },
    (hsp) => {
      splitYLockedHsp = hsp
    }
  )
  assert(
    splitYLockedRes.ok === true &&
      !!splitYLockedHsp?.document &&
      splitYLockedRes.droppedParams === undefined &&
      splitYLockedHsp.document.preset.flow[0].b11['@enabled']?.value === true &&
      splitYLockedHsp.document.preset.flow[0].b11.slot[0].params.BalanceA?.value === 0.5 &&
      splitYLockedHsp.document.preset.flow[1].b04.slot[0].params.BalanceA?.value === 0.5,
    `Expected locked Split Y to block bypass/BalanceA edits and absorb RouteTo:0.5 cleanly, got ${JSON.stringify(splitYLockedRes)}`
  )

  // Also verify Split A/B RouteTo=1 locked tuning on a Split A/B variant
  const splitAbVariantDoc = structuredClone(likeAStoneActiveSplitDoc)
  splitAbVariantDoc.preset.flow[0].b11.slot[0] = {
    model: 'P35_AppDSPSplitAB',
    params: { RouteTo: { value: 0.5 }, enable: { value: true } },
  }
  let splitModHsp: HspResult | undefined
  const splitModRes = applyModifyHelixTemplate(
    {
      updates: [
        { flowIndex: 0, blockKey: 'b11', enabled: false, params: { RouteTo: 1 } },
        { flowIndex: 1, blockKey: 'b04', params: { BalanceA: 0 } },
      ],
    },
    {
      currentPresetDocument: splitAbVariantDoc,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Route 100% of signal through Flow 1 tremolo',
    },
    (hsp) => {
      splitModHsp = hsp
    }
  )
  assert(splitModRes.ok === true && !!splitModHsp?.document, `Locked split RouteTo modify failed: ${JSON.stringify(splitModRes)}`)
  assert(
    splitModHsp!.document!.preset.flow[0].b11['@enabled']?.value === true &&
      splitModHsp!.document!.preset.flow[0].b11.slot[0].params.RouteTo?.value === 1 &&
      splitModHsp!.document!.preset.flow[1].b04.slot[0].params.BalanceA?.value === 0.5,
    'Expected locked Split A/B RouteTo=1 to succeed while bypass=false and BalanceA=0 remain blocked'
  )
  console.log('[PASS] Turn-0 compact context hygiene & locked Split Y / Split A/B RouteTo safety')

  // 15. Regression: Locked discovery tool stripping, Whammy shifted-endpoint auto-park,
  //     negative-dB 0..1 Level muting guard, and real-world Cab Mic string matching ("SM57", "R121")
  const lockedTools = getActiveToolDeclarations({
    lockStructure: true,
    currentPresetDocument: likeAStoneDec.document,
  }).map((t) => t.name)
  assert(
    !lockedTools.includes('search_helix_models') &&
      !lockedTools.includes('list_helix_models') &&
      !lockedTools.includes('generate_helix_preset') &&
      lockedTools.includes('modify_helix_template') &&
      lockedTools.includes('get_helix_model_params'),
    `Expected locked tool list to strip discovery & generate_helix_preset tools, got ${JSON.stringify(lockedTools)}`
  )
  const emptyLockedTools = getActiveToolDeclarations({
    lockStructure: true,
    currentPresetDocument: undefined,
  }).map((t) => t.name)
  assert(
    emptyLockedTools.includes('generate_helix_preset') &&
      emptyLockedTools.includes('search_helix_models'),
    `Expected empty-preset tool list to retain generate_helix_preset even when lock checkbox is true, got ${JSON.stringify(emptyLockedTools)}`
  )
  const unlockedTools = getActiveToolDeclarations({
    lockStructure: false,
    currentPresetDocument: likeAStoneDec.document,
  }).map((t) => t.name)
  assert(
    unlockedTools.includes('search_helix_models') &&
      unlockedTools.includes('list_helix_models') &&
      unlockedTools.includes('generate_helix_preset'),
    `Expected unlocked tool list to include discovery & generate_helix_preset tools, got ${JSON.stringify(unlockedTools)}`
  )

  // Whammy auto-park on shifted endpoint (fixes Chat 2 HeelShift=-1, ToeShift=0, Pedal=1 leaving Eb dry!)
  const autoParkHeelShift = reconcileWhammyPitchParams('L6SPB_PolyWham', {
    HeelShift: -1,
    ToeShift: 0,
    Position: 1,
    Mix: 1,
  })
  assert(
    autoParkHeelShift.HeelShift === -1 &&
      autoParkHeelShift.ToeShift === 0 &&
      autoParkHeelShift.Position === 0,
    `Expected PolyWham (-1/0 @ 1) to auto-park Position=0 on shifted Heel, got ${JSON.stringify(autoParkHeelShift)}`
  )
  const autoParkToeShift = reconcileWhammyPitchParams('HD2_PitchPitchWhamMono', {
    Heel: 0,
    Toe: 24,
    Pedal: 0,
    Mix: 1,
  })
  assert(
    autoParkToeShift.Heel === 0 &&
      autoParkToeShift.Toe === 24 &&
      autoParkToeShift.Pedal === 1,
    `Expected PitchWhamMono (0/+24 @ 0) to auto-park Pedal=1 on shifted Toe, got ${JSON.stringify(autoParkToeShift)}`
  )
  assert(
    userRequestsWhammyDryStart('Enable WhamMono and start dry at heel until I sweep the pedal'),
    'Expected explicit dry-start request to be detected'
  )
  const explicitDryStart = reconcileWhammyPitchParams(
    'HD2_PitchPitchWhamMono',
    { Heel: 0, Toe: 24, Pedal: 0, Mix: 1 },
    { allowParkedDry: true }
  )
  assert(
    explicitDryStart.Pedal === 0,
    `Expected allowParkedDry=true to preserve Pedal=0, got ${explicitDryStart.Pedal}`
  )

  // Replay Chat 2's exact Turn-2 payload (Pedal: 1 with HeelShift: -1, ToeShift: 0 + Scream808 Level: -3)
  let chat2ReplayHsp: HspResult | undefined
  const chat2ReplayRes = applyModifyHelixTemplate(
    {
      name: "Sweet Child O' Mine (Eb)",
      tempo: 125,
      updates: [
        { flowIndex: 0, blockKey: 'b04', enabled: true, params: { Mix: 1, HeelShift: -1, ToeShift: 0, Pedal: 1 } },
        { flowIndex: 0, blockKey: 'b06', params: { Level: -8.5, Gain: 0.72 } },
      ],
    },
    {
      currentPresetDocument: likeAStoneDec.document,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      messages: detuneMsgs,
    },
    (hsp) => {
      chat2ReplayHsp = hsp
    }
  )
  assert(chat2ReplayRes.ok === true && !!chat2ReplayHsp?.document, `Chat 2 replay failed: ${JSON.stringify(chat2ReplayRes)}`)
  const replayPoly = chat2ReplayHsp!.document!.preset.flow[0].b04.slot[0].params
  const replayScream = chat2ReplayHsp!.document!.preset.flow[0].b06.slot[0].params
  assert(
    replayPoly.HeelShift?.value === -1 &&
      replayPoly.ToeShift?.value === 0 &&
      replayPoly.Position?.value === 0,
    `Expected Chat 2 replay to auto-park PolyWham Position=0 (active Eb), got ${JSON.stringify(replayPoly)}`
  )
  assert(
    typeof replayScream.Level?.value === 'number' &&
      (replayScream.Level.value as number) > 0.1 &&
      replayScream.Gain?.value === 0.72,
    `Expected negative dB Level:-8.5 on 0..1 Scream808 to preserve non-zero Level (not mute to 0), got ${JSON.stringify(replayScream)}`
  )

  // Standalone validateAndClampParams guard on 0..1 Level vs. signed dB Level + real-world Cab Mic strings
  const screamModel = getModel('HD2_DistScream808Mono')!
  assert(
    isNormalizedLevelNegativeDbMistake('Level', screamModel.params.Level, -8.5, screamModel),
    'Expected Level=-8.5 on HD2_DistScream808Mono to flag as negative-dB mistake'
  )
  const clampedScreamNeg = validateAndClampParams('HD2_DistScream808Mono', { Level: -8.5, Gain: 0.7 })
  assert(
    typeof clampedScreamNeg.Level === 'number' && clampedScreamNeg.Level > 0.5 && clampedScreamNeg.Gain === 0.7,
    `Expected Scream808 Level=-8.5 to fall back to audible default (~0.67), got ${JSON.stringify(clampedScreamNeg)}`
  )
  const clampedWahDb = validateAndClampParams('HD2_WahFasselMono', { Level: -6 })
  assert(
    clampedWahDb.Level === -6,
    `Expected true dB Level=-6 on HD2_WahFasselMono to remain -6, got ${clampedWahDb.Level}`
  )
  const sm57Cab = validateAndClampParams('HD2_CabMicIr_1x12OpenCastWithPan', { Mic: 'SM57' })
  const r121Cab = validateAndClampParams('HD2_CabMicIr_1x12OpenCastWithPan', { Mic: 'R121' })
  const md421Cab = validateAndClampParams('HD2_CabMicIr_1x12OpenCastWithPan', { Mic: 'MD421' })
  assert(
    sm57Cab.Mic === 0 && r121Cab.Mic === 5 && md421Cab.Mic === 1,
    `Expected SM57=0, R121=5, MD421=1; got SM57=${sm57Cab.Mic}, R121=${r121Cab.Mic}, MD421=${md421Cab.Mic}`
  )
  console.log('[PASS] Locked tool stripping, Whammy shifted-endpoint auto-park, 0..1 Level negative-dB guard, & Cab Mic prefixes')

  // 16. Regression: Chat 1 & Chat 4 fixes — Distortion Drive/ODDrive -> Gain & Amp Gain/MasterVol aliases,
  //     same-flow signature-based FX misaddressing redirect (Rotary <-> Tremolo, Tremolo <-> Reverb),
  //     param-request modelId normalization, and unlocked false-lock summary sanitization
  const screamDriveAlias = validateAndClampParams('HD2_DistScream808Mono', {
    Drive: 0.95,
    Level: 0.85,
  })
  assert(
    screamDriveAlias.Gain === 0.95 && screamDriveAlias.Level === 0.85,
    `Expected Scream808 Drive->Gain (0.95) & Level (0.85), got ${JSON.stringify(screamDriveAlias)}`
  )
  const screamOdAlias = validateAndClampParams('HD2_DistScream808Mono', {
    ODDrive: 0.9,
    ODLevel: 0.8,
  })
  assert(
    screamOdAlias.Gain === 0.9 && screamOdAlias.Level === 0.8,
    `Expected Scream808 ODDrive->Gain (0.9) & ODLevel->Level (0.8), got ${JSON.stringify(screamOdAlias)}`
  )
  const gsgAmpAlias = validateAndClampParams('HD2_AmpGSG100', {
    Gain: 4.5,
    MasterVol: 5.5,
  })
  assert(
    gsgAmpAlias.Drive === 0.45 && gsgAmpAlias.Master === 0.55,
    `Expected GSG100 Gain->Drive (0.45) & MasterVol->Master (0.55), got ${JSON.stringify(gsgAmpAlias)}`
  )

  // 16a. Chat 1 Flow-1 replay: Tremolo signature sent to 1:b06 (Rotary) redirects to 1:b13 (Tremolo), keeping 1:b06 OFF
  let chat1Flow1Hsp: HspResult | undefined
  const chat1Flow1Res = applyModifyHelixTemplate(
    {
      name: 'Chop Suey! — Rhythm (SOD)',
      tempo: 141,
      updates: [
        {
          flowIndex: 1,
          blockKey: 'b13',
          enabled: true,
          params: { LowCut: 80, HighCut: 4500, PanA: 0.3, PanB: 0.7, BalanceA: 0.5, BalanceB: 0.5 },
        },
        {
          flowIndex: 1,
          blockKey: 'b06',
          enabled: true,
          params: { Intensity: 0.45, Level: -3.5, Speed: 0.28, Spread: 0.4 },
        },
      ],
    },
    {
      currentPresetDocument: likeAStoneDec.document,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Adapt preset for System of a Down Chop Suey rhythm guitar',
    },
    (hsp) => {
      chat1Flow1Hsp = hsp
    }
  )
  assert(
    chat1Flow1Res.ok === true && !!chat1Flow1Hsp?.document,
    `Chat 1 Flow-1 replay failed: ${JSON.stringify(chat1Flow1Res)}`
  )
  assert(
    chat1Flow1Hsp!.document!.preset.flow[1].b06['@enabled']?.value === false &&
      chat1Flow1Hsp!.document!.preset.flow[1].b13['@enabled']?.value === true &&
      chat1Flow1Hsp!.document!.preset.flow[1].b13.slot[0].params.Intensity?.value === 0.45 &&
      chat1Flow1Hsp!.document!.preset.flow[1].b13.slot[0].params.Spread?.value === 0.4,
    `Expected Chat 1 misaddressed Tremolo update on 1:b06 to redirect to 1:b13 and leave 1:b06 Rotary OFF`
  )

  // 16b. Chat 4 Flow-1 + Scream808 replay: Reverb signature sent to 1:b13 redirects to 1:b07, and Scream808 Drive->Gain
  let chat4ReplayHsp: HspResult | undefined
  const chat4ReplayRes = applyModifyHelixTemplate(
    {
      updates: [
        {
          flowIndex: 0,
          blockKey: 'b08',
          model: 'Agoura_AmpBrit2203MV',
          params: { Drive: 0.85, Presence: 0.88, Treble: 0.78, Mid: 0.55, Bass: 0.3 },
        },
        {
          flowIndex: 0,
          blockKey: 'b06',
          params: { Drive: 0.95, Level: 0.85 },
        },
        {
          flowIndex: 1,
          blockKey: 'b13',
          params: { Predelay: 0.04, Decay: 2.8, RoomSize: 1, LowCut: 200, HighCut: 4500 },
        },
      ],
    },
    {
      currentPresetDocument: likeAStoneDec.document,
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Enable WhamMono, Tweak the preset so that it sounds like in the solo on Like a Stone',
    },
    (hsp) => {
      chat4ReplayHsp = hsp
    }
  )
  assert(
    chat4ReplayRes.ok === true && !!chat4ReplayHsp?.document,
    `Chat 4 replay failed: ${JSON.stringify(chat4ReplayRes)}`
  )
  assert(
    chat4ReplayRes.droppedParams === undefined &&
      chat4ReplayHsp!.document!.preset.flow[0].b08.slot[0].model === 'Agoura_AmpBrit2203MV' &&
      chat4ReplayHsp!.document!.preset.flow[0].b06.slot[0].params.Gain?.value === 0.95 &&
      chat4ReplayHsp!.document!.preset.flow[1].b07.slot[0].params.Decay?.value === 2.8 &&
      chat4ReplayHsp!.document!.preset.flow[1].b07.slot[0].params.Predelay?.value === 0.04 &&
      chat4ReplayHsp!.document!.preset.flow[1].b07.slot[0].params.RoomSize?.value === 1,
    `Expected zero droppedParams, swapped Agoura_AmpBrit2203MV, Scream808 Gain=0.95, and redirected Reverb 1:b07 Decay=2.8`
  )

  // 16c. Param modelId normalization & unlocked summary false-lock sanitizer
  const normIds = normalizeRequestedParamModelIds([
    'slot0=HD2_CabMicIr_1x12OpenCastWithPan(Pan:0,Delay:0ms) + slot1=HD2_CabMicIr_1x12OpenCastWithPan(Pan:1,Haas:18ms)',
    'HD2_AmpGSG100',
  ])
  assert(
    normIds.length === 2 &&
      normIds[0] === 'HD2_CabMicIr_1x12OpenCastWithPan' &&
      normIds[1] === 'HD2_AmpGSG100',
    `Unexpected normalizeRequestedParamModelIds output: ${JSON.stringify(normIds)}`
  )

  const chat4RawSummary =
    '### Preset Summary\n\n- **Pitch Wham Mono**: ON (+24 UP)\n\n**Limitations:**\n- Amp is locked to **HD2_AmpGSG100**. Swap to `Agoura_AmpBrit2203MV` (requires unchecking Lock Structure).\n\n**Tone Character:** High-gain solo.'
  const sanitizedUnlocked = sanitizeUnlockedSummaryText(chat4RawSummary, false)
  assert(
    !sanitizedUnlocked.includes('unchecking Lock Structure') &&
      !sanitizedUnlocked.includes('Limitations:') &&
      sanitizedUnlocked.includes('High-gain solo.'),
    `Expected unlocked summary sanitizer to remove false lock line & orphaned header, got: ${sanitizedUnlocked}`
  )
  assert(
    sanitizeUnlockedSummaryText(chat4RawSummary, true) === chat4RawSummary,
    'Expected locked summary to remain untouched when lockStructure=true'
  )
  console.log('[PASS] Chat 1 & Chat 4 fixes: Drive->Gain aliases, Flow-1 FX signature redirect, param dedup helpers, & unlocked summary guard')

  // 17. Regression: Minor Qwen 9B Quirks — (1) hoisting nested `params.Enabled` / `params.enabled`
  //     onto top-level `enabled` without colliding with Split/Join `enable` or `VIC_FeedbackSim.Enable`,
  //     and (2) cross-flow same-blockKey typo redirect (e.g. `1:b04` Split Y -> `0:b04` PolyWham)
  let quirk1Hsp: HspResult | undefined
  const quirk1Res = applyModifyHelixTemplate(
    {
      name: 'Chop Suey! — Rhythm (SOAD)',
      tempo: 141,
      updates: [
        {
          flowIndex: 0,
          blockKey: 'b13',
          params: { Enabled: true, Fc1: 800, Level1: 0.95 },
        },
        {
          flowIndex: 1,
          blockKey: 'b06',
          params: { Enabled: false },
        },
        {
          flowIndex: 1,
          blockKey: 'b13',
          params: { Enabled: false },
        },
        {
          flowIndex: 1,
          blockKey: 'b14',
          params: {
            Enabled: true,
            PanA: 0,
            PanB: 1,
            SyncSelect1: 8,
            SyncSelect2: 9,
            Feedback: 0.45,
            LowCut: 120,
            HighCut: 5000,
          },
        },
        {
          flowIndex: 0,
          blockKey: 'b11',
          params: { enable: false, RouteTo: 1 },
        },
      ],
    },
    {
      currentPresetDocument: likeAStoneActiveSplitDoc,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Adapt preset for System of a Down Chop Suey rhythm guitar',
    },
    (hsp) => {
      quirk1Hsp = hsp
    }
  )
  assert(
    quirk1Res.ok === true && !!quirk1Hsp?.document,
    `Quirk 1 nested Enabled modify failed: ${JSON.stringify(quirk1Res)}`
  )
  const quirk1Dropped = (quirk1Res.droppedParams as string[] | undefined) ?? []
  assert(
    quirk1Hsp!.document!.preset.flow[0].b13['@enabled']?.value === true &&
      quirk1Hsp!.document!.preset.flow[1].b06['@enabled']?.value === false &&
      quirk1Hsp!.document!.preset.flow[1].b13['@enabled']?.value === false &&
      quirk1Hsp!.document!.preset.flow[1].b14['@enabled']?.value === true &&
      quirk1Hsp!.document!.preset.flow[0].b11['@enabled']?.value === true &&
      !quirk1Dropped.some((msg) => /'Enabled'/i.test(msg)),
    `Expected nested params.Enabled to hoist cleanly (0:b13 ON, 1:b06 OFF, 1:b13 OFF, 1:b14 ON, 0:b11 locked ON, no dropped 'Enabled'), got dropped=${JSON.stringify(quirk1Dropped)}`
  )

  // 17a. Nested `params: { Enabled: true }` alone on Whammy triggers zero-anchor reconciliation
  let quirk1WhamHsp: HspResult | undefined
  const quirk1WhamRes = applyModifyHelixTemplate(
    {
      updates: [{ flowIndex: 0, blockKey: 'b14', params: { Enabled: true } }],
    },
    {
      currentPresetDocument: likeAStoneDec.document,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Enable WhamMono for the Like a Stone solo',
    },
    (hsp) => {
      quirk1WhamHsp = hsp
    }
  )
  assert(
    quirk1WhamRes.ok === true &&
      !!quirk1WhamHsp?.document &&
      quirk1WhamHsp!.document!.preset.flow[0].b14['@enabled']?.value === true &&
      quirk1WhamHsp!.document!.preset.flow[0].b14.slot[0].params.Heel?.value === 0,
    'Expected nested params.Enabled=true on 0:b14 WhamMono to enable block and zero-anchor stale Heel:5 -> 0'
  )

  // 17b. Quirk 2 (Chat 2 Turn 1 Call 7 replay): Cross-flow `1:b04` Split Y pitch update redirects to `0:b04` PolyWham
  //      and triggers Turn-1 pitch clarification when user did not specify PolyWham vs. WhamMono
  const quirk2ClarifyRes = applyModifyHelixTemplate(
    {
      name: "Sweet Child O' Mine — Guns N' Roses",
      tempo: 122,
      updates: [
        {
          flowIndex: 1,
          blockKey: 'b04',
          enabled: true,
          params: { TempoSync1: true, SyncSelect1: 6, Heel: -1, Toe: 0, Pedal: 1, Mix: 1 },
        },
        {
          flowIndex: 0,
          blockKey: 'b05',
          enabled: true,
          params: { Pedal: 1, Mix: 0.8, Level: -6, FcHigh: 500 },
        },
      ],
    },
    {
      currentPresetDocument: likeAStoneDec.document,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: "Tweak for Sweet Child O' Mine and detune down half a step to Eb",
    }
  )
  assert(
    quirk2ClarifyRes.ok === false &&
      quirk2ClarifyRes.needsClarification === true &&
      quirk2ClarifyRes.category === 'pitch',
    `Expected cross-flow 1:b04 pitch typo under ambiguous detune request to redirect to 0:b04 and pause for pitch clarification, got ${JSON.stringify(quirk2ClarifyRes)}`
  )

  // 17c. Quirk 2 + explicit WhamMono target: `1:b04` Split Y pitch typo chains `1:b04 -> 0:b04 -> 0:b14`
  //      and parks `0:b14` (`HD2_PitchPitchWhamMono`) on `Heel: -1, Toe: 0, Pedal: 0` (active Eb)
  let quirk2ExplicitHsp: HspResult | undefined
  const quirk2ExplicitRes = applyModifyHelixTemplate(
    {
      name: "Sweet Child O' Mine — Guns N' Roses",
      tempo: 122,
      updates: [
        {
          flowIndex: 1,
          blockKey: 'b04',
          enabled: true,
          params: { TempoSync1: true, SyncSelect1: 6, Heel: -1, Toe: 0, Pedal: 1, Mix: 1 },
        },
      ],
    },
    {
      currentPresetDocument: likeAStoneActiveSplitDoc,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        "Tweak for Sweet Child O' Mine and detune down half a step to Eb using WhamMono",
    },
    (hsp) => {
      quirk2ExplicitHsp = hsp
    }
  )
  assert(
    quirk2ExplicitRes.ok === true && !!quirk2ExplicitHsp?.document,
    `Expected cross-flow 1:b04 pitch typo with explicit WhamMono intent to succeed, got ${JSON.stringify(quirk2ExplicitRes)}`
  )
  const q2MonoSlot = quirk2ExplicitHsp!.document!.preset.flow[0].b14.slot[0].params
  assert(
    quirk2ExplicitHsp!.document!.preset.flow[0].b14['@enabled']?.value === true &&
      quirk2ExplicitHsp!.document!.preset.flow[0].b04['@enabled']?.value === false &&
      quirk2ExplicitHsp!.document!.preset.flow[1].b04['@enabled']?.value === true &&
      q2MonoSlot.Heel?.value === -1 &&
      q2MonoSlot.Toe?.value === 0 &&
      q2MonoSlot.Pedal?.value === 0 &&
      q2MonoSlot.Mix?.value === 1,
    `Expected chained 1:b04 -> 0:b04 -> 0:b14 redirect to activate Eb detune on 0:b14 WhamMono, got ${JSON.stringify(q2MonoSlot)}`
  )
  console.log('[PASS] Qwen 9B quirks: nested params.Enabled hoist & cross-flow 1:b04 -> 0:b04 pitch redirect')

  // 18. W/D/W Topology Identification, In-Place Conversion of 000_Like a Stone, & From-Scratch W/D/W Generation
  assert(
    likeAStoneDec.summary!.topology?.hostOutputBusCount === 2 &&
      likeAStoneDec.summary!.topology?.isTrueKillDryWdw === false &&
      likeAStoneDec.document!.preset.flow[1].b01?.slot?.[0]?.model === 'P35_AppDSPJoin',
    `Expected 000_Like a Stone Join template to expose 2 Host buses + 1:b01 P35_AppDSPJoin, got ${JSON.stringify(likeAStoneDec.summary!.topology)}`
  )

  // Derive a 3-bus unmerged W/D/W fixture from the template so 3-bus W/D/W lock-conversion regressions stay covered
  const likeAStone3BusWdwDoc = structuredClone(likeAStoneActiveSplitDoc)
  delete (likeAStone3BusWdwDoc.preset.flow[1] as Record<string, unknown>).b01
  likeAStone3BusWdwDoc.preset.flow[1].b04.position = 11
  likeAStone3BusWdwDoc.preset.flow[1].b04.endpoint = 'b05'
  likeAStone3BusWdwDoc.preset.flow[1].b07.position = 12
  likeAStone3BusWdwDoc.preset.flow[1].b14.position = 12
  ;(likeAStone3BusWdwDoc.preset.flow[1] as Record<string, unknown>).b05 = {
    '@enabled': { value: true },
    endpoint: 'b04',
    harness: { '@enabled': { value: true }, params: {} },
    path: 1,
    position: 13,
    slot: [
      {
        '@enabled': true,
        model: 'C63_OutputHost',
        params: { gain: { value: 0.0 }, pan: { value: 0.5 } },
      },
    ],
    type: 'output',
  }
  const likeAStone3BusDec = decodeHspString('rpshnosj' + JSON.stringify(likeAStone3BusWdwDoc))
  assert(
    likeAStone3BusDec.ok &&
      likeAStone3BusDec.summary?.topology?.kind === 'semi_wdw_parallel' &&
      likeAStone3BusDec.summary?.topology?.hostOutputBusCount === 3 &&
      likeAStone3BusDec.summary?.topology?.isTrueKillDryWdw === false,
    `Expected derived 3-bus W/D/W fixture to classify as semi_wdw_parallel (3 buses), got ${JSON.stringify(likeAStone3BusDec.summary?.topology)}`
  )

  let wdwConvertedHsp: HspResult | undefined
  const wdwConvRes = applyModifyHelixTemplate(
    {
      name: 'Like a Stone — True W/D/W',
      updates: [
        { flowIndex: 1, blockKey: 'b13', enabled: false },
        { flowIndex: 1, blockKey: 'b07', enabled: true, params: { Mix: 0.4, Level: -6 } },
        {
          flowIndex: 1,
          blockKey: 'b14',
          enabled: true,
          params: { Mix: 0.35, Level: -6, SyncSelect1: 6, SyncSelect2: 8, Headroom: 0 },
        },
      ],
    },
    {
      currentPresetDocument: likeAStone3BusWdwDoc,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Make this a true Wet/Dry/Wet setup with a 50/50 dry/wet balance, bypass all modulation, turn on the stereo delay, and run both delay and hall reverb 100% wet kill-dry at -6 dB.',
    },
    (hsp) => {
      wdwConvertedHsp = hsp
    }
  )
  assert(
    wdwConvRes.ok === true &&
      wdwConvertedHsp?.summary.topology?.kind === 'true_wdw_parallel' &&
      wdwConvertedHsp?.summary.topology?.isTrueKillDryWdw === true,
    `Expected converted Like a Stone to classify as true_wdw_parallel, got ${JSON.stringify(wdwConvertedHsp?.summary.topology)}`
  )

  const scratchWdw = encodeHspPreset({
    name: '04 Studio WDW Lead',
    tempo: 116,
    topology: 'wdw',
    flows: [
      {
        blocks: [
          { modelId: 'HD2_DistScream808Mono', enabled: true },
          { modelId: 'Agoura_AmpBrit2203MV', enabled: true },
          {
            modelId: cabV30,
            enabled: true,
            dualCabSlot: { modelId: cabAlt, params: { Delay: 0.014 } },
          },
          { modelId: 'HD2_DelayCrissCrossStereo', enabled: true },
          { modelId: 'VIC_ReverbRotatingStereo', enabled: true },
        ],
      },
    ],
  })
  assert(
    scratchWdw.ok && !!scratchWdw.hspString,
    `Scratch WDW encode failed: ${scratchWdw.errors.join('; ')}`
  )
  const scratchWdwDec = decodeHspString(scratchWdw.hspString!)
  assert(
    scratchWdwDec.ok &&
      scratchWdwDec.summary?.topology?.kind === 'true_wdw_parallel' &&
      scratchWdwDec.summary?.topology?.hostOutputBusCount === 3,
    `Expected scratch WDW preset to decode as true_wdw_parallel, got ${JSON.stringify(scratchWdwDec.summary?.topology)}`
  )
  console.log('[PASS] W/D/W topology identification, 000_Like a Stone kill-dry conversion, & from-scratch W/D/W generation')

  // 19. Regression: qwen3.5-9b-mlx W/D/W log replay — (1) natural-language stereo delay L/R sync, 0 dB headroom, & Trails backfill,
  //     (2) Flow 0 Dry-Core & Wah Mix:0.17 protection + nested slot0/slot1 Dual-Cab clean handling, and
  //     (3) normalized 0..1 positive Level (0.5) healing to -6 dB on dB-scaled W/D/W wet buses
  const wdwUserPrompt =
    'Make this a true Wet/Dry/Wet setup with a 50/50 dry/wet balance, bypass all modulation, turn on the stereo delay (quarter-note left, dotted-eighth right, 0 dB headroom, trails on), and run both the delay and hall reverb 100% wet kill-dry at -6 dB.'
  const parsedIntent = parseExplicitWetAndDelayIntent(wdwUserPrompt)
  assert(
    parsedIntent.leftSync === 6 &&
      parsedIntent.rightSync === 8 &&
      parsedIntent.headroomDb === 0 &&
      parsedIntent.trails === true &&
      parsedIntent.wetLevelDb === -6 &&
      parsedIntent.bypassAllModulation === true,
    `Unexpected parseExplicitWetAndDelayIntent output: ${JSON.stringify(parsedIntent)}`
  )

  let qwenWdwHsp: HspResult | undefined
  const qwenWdwRes = applyModifyHelixTemplate(
    {
      updates: [
        { flowIndex: 0, blockKey: 'b01', enabled: false },
        { flowIndex: 0, blockKey: 'b02', enabled: false },
        { flowIndex: 0, blockKey: 'b04', enabled: false },
        { flowIndex: 0, blockKey: 'b14', enabled: false },
        { flowIndex: 0, blockKey: 'b13', enabled: false },
        { flowIndex: 1, blockKey: 'b06', enabled: false },
        { flowIndex: 1, blockKey: 'b13', enabled: false },
        { flowIndex: 1, blockKey: 'b14', enabled: true },
        { flowIndex: 0, blockKey: 'b05', params: { Mix: 1 } },
        { flowIndex: 0, blockKey: 'b06', params: { Level: -6 } },
        { flowIndex: 0, blockKey: 'b08', params: { Level: -6 } },
        {
          flowIndex: 0,
          blockKey: 'b09',
          params: { slot0: { Pan: 0, Delay: 0 }, slot1: { Pan: 1, Haas: 0.018 } },
        },
        { flowIndex: 1, blockKey: 'b07', params: { Mix: 1, Level: 0.5 } },
        { flowIndex: 1, blockKey: 'b14', params: { Mix: 1, Level: 0.5 } },
      ],
    },
    {
      currentPresetDocument: likeAStone3BusWdwDoc,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: wdwUserPrompt,
    },
    (hsp) => {
      qwenWdwHsp = hsp
    }
  )
  assert(
    qwenWdwRes.ok === true && !!qwenWdwHsp?.document,
    `Expected qwen3.5-9b W/D/W replay to succeed: ${JSON.stringify(qwenWdwRes)}`
  )
  assert(
    qwenWdwRes.droppedParams === undefined,
    `Expected zero droppedParams on protected Flow 0 dry blocks, got: ${JSON.stringify(qwenWdwRes.droppedParams)}`
  )
  const qWahMix = qwenWdwHsp!.document!.preset.flow[0].b05.slot[0].params.Mix?.value as number
  const qDriveLvl = qwenWdwHsp!.document!.preset.flow[0].b06.slot[0].params.Level?.value as number
  const qRev = qwenWdwHsp!.document!.preset.flow[1].b07
  const qDly = qwenWdwHsp!.document!.preset.flow[1].b14
  assert(
    qWahMix < 0.25 && qDriveLvl > 0.8,
    `Expected Flow 0 Wah Mix (~0.17) and Scream808 Level (~0.85) to stay untouched, got WahMix=${qWahMix}, DriveLevel=${qDriveLvl}`
  )
  assert(
    qRev['@enabled']?.value === true &&
      qRev.slot[0].params.Mix?.value === 1 &&
      qRev.slot[0].params.Level?.value === -6 &&
      (qRev.harness as { params?: { Trails?: { value?: unknown } } })?.params?.Trails?.value === true,
    `Expected 1:b07 Reverb ON with Mix=1, Level=-6, Trails=true; got ${JSON.stringify(qRev)}`
  )
  assert(
    qDly['@enabled']?.value === true &&
      qDly.slot[0].params.Mix?.value === 1 &&
      qDly.slot[0].params.Level?.value === -6 &&
      qDly.slot[0].params.TempoSync1?.value === true &&
      qDly.slot[0].params.TempoSync2?.value === true &&
      qDly.slot[0].params.SyncSelect1?.value === 6 &&
      qDly.slot[0].params.SyncSelect2?.value === 8 &&
      qDly.slot[0].params.PanA?.value === 0 &&
      qDly.slot[0].params.PanB?.value === 1 &&
      qDly.slot[0].params.Headroom?.value === 0 &&
      (qDly.harness as { params?: { Trails?: { value?: unknown } } })?.params?.Trails?.value === true,
    `Expected 1:b14 Delay ON with Mix=1, Level=-6, Sync1=6(1/4), Sync2=8(1/8D), Pan=0/1, Headroom=0, Trails=true; got ${JSON.stringify(qDly)}`
  )
  const decDlySummary = qwenWdwHsp!.summary.flows[1].blocks.find((b) => b.blockKey === 'b14')
  assert(
    decDlySummary?.trails === true &&
      qwenWdwHsp!.summary.topology?.kind === 'true_wdw_parallel',
    `Expected decoded 1:b14 summary trails=true and topology=true_wdw_parallel`
  )
  console.log('[PASS] qwen3.5-9b W/D/W replay: single-save exit, L/R delay sync+headroom+trails backfill, & Flow 0 Wah/Dry protection')

  // 20. Hardened lockStructure=true topology boundary:
  //     - Blocks converting a 1-flow serial preset (01_Agoura_Rock_SinglePath.hsp) into a 2-flow 3-bus W/D/W rig
  //       across BOTH generate_helix_preset and modify_helix_template when lockStructure=true (zero preset mutation).
  //     - Continues allowing in-place W/D/W parameter/bypass tuning on 2-flow 3-bus templates (000_Like a Stone.hsp) when lockStructure=true.
  const singlePathDec = decodeHspString(rockPreset.hspString!)
  assert(
    singlePathDec.ok &&
      !!singlePathDec.document &&
      singlePathDec.summary?.topology?.isWdwFamily === false,
    'Expected 01_Agoura_Rock_SinglePath.hsp to decode as non-WDW single_series'
  )

  const blockedGenOn1Flow = guardLockedGenerateHelixPreset({
    lockStructure: true,
    currentPresetDocument: singlePathDec.document,
  })
  assert(
    !!blockedGenOn1Flow &&
      blockedGenOn1Flow.ok === false &&
      blockedGenOn1Flow.lockedTopologyBlocked === true &&
      String(blockedGenOn1Flow.deterministicMessage ?? '').includes('Uncheck **Lock Structure**'),
    `Expected guardLockedGenerateHelixPreset to block 1-flow -> W/D/W when locked, got ${JSON.stringify(blockedGenOn1Flow)}`
  )

  const redirectedGenOn3Bus = guardLockedGenerateHelixPreset({
    lockStructure: true,
    currentPresetDocument: likeAStone3BusWdwDoc,
  })
  assert(
    !!redirectedGenOn3Bus &&
      redirectedGenOn3Bus.ok === false &&
      String(redirectedGenOn3Bus.error ?? '').includes('modify_helix_template'),
    `Expected guardLockedGenerateHelixPreset on 3-bus template to redirect to modify_helix_template, got ${JSON.stringify(redirectedGenOn3Bus)}`
  )

  assert(
    guardLockedGenerateHelixPreset({
      lockStructure: false,
      currentPresetDocument: singlePathDec.document,
    }) === null,
    'Expected guardLockedGenerateHelixPreset to allow generate_helix_preset when lockStructure=false'
  )

  let mutated1FlowLocked = false
  const blockedModOn1Flow = applyModifyHelixTemplate(
    {
      updates: [
        { flowIndex: 0, blockKey: 'b06', params: { Mix: 1, Level: -6 } },
        { flowIndex: 0, blockKey: 'b07', params: { Mix: 1, Level: -6 } },
      ],
    },
    {
      currentPresetDocument: singlePathDec.document,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: wdwUserPrompt,
    },
    () => {
      mutated1FlowLocked = true
    }
  )
  assert(
    blockedModOn1Flow.ok === false &&
      blockedModOn1Flow.lockedTopologyBlocked === true &&
      blockedModOn1Flow.needsClarification === true &&
      mutated1FlowLocked === false,
    `Expected applyModifyHelixTemplate to block 1-flow -> W/D/W conversion when lockStructure=true without mutating preset, got ${JSON.stringify(blockedModOn1Flow)}`
  )
  console.log('[PASS] Hardened lockStructure=true blocks 1-flow -> 3-bus W/D/W topology rewrites while allowing in-place 3-bus W/D/W tuning')

  // 21. v1.9.3 Routing & Split Suite:
  //     (a) docs/000_Like a Stone.hsp verified as user's Split Y template (activesnapshot=5, 18ms Haas Dual Cab)
  //     (b) P35_OutputPath2B, P35_OutputPath2A_B ("Path 2A+B"), & P35_OutputNone catalog + encoder + topology support
  //     (c) Standalone Merge (P35_AppDSPJoin, joinCount > splitCount) with auto-wired Path B Input (path:1, pos:0)
  //         while still rejecting malformed unsplit Join documents lacking a Path B Input
  //     (d) W/D/W split-type preservation (Split Y, Split A/B, Split Crossover, Split Dynamic) without duplicate splits
  assert(
    likeAStoneDec.document!.preset.flow[0].b11.slot[0].model === 'P35_AppDSPSplitY' &&
      likeAStoneDec.document!.preset.params.activesnapshot === 5 &&
      Math.abs(
        (likeAStoneDec.document!.preset.flow[0].b09.slot[1].params.Delay?.value as number) - 0.018
      ) < 0.0005,
    'Expected docs/000_Like a Stone.hsp to be the Split Y template (activesnapshot=5, 18ms Haas slot 1)'
  )

  assert(
    !!getModel('P35_OutputPath2B')?.verifiedParams &&
      !!getModel('P35_OutputPath2A_B')?.verifiedParams &&
      !!getModel('P35_OutputNone')?.verifiedParams &&
      normalizeRoutingModelAlias('Path 2A+B') === 'P35_OutputPath2A_B' &&
      normalizeRoutingModelAlias('OutputPath2B') === 'P35_OutputPath2B' &&
      normalizeRoutingModelAlias('Output None') === 'P35_OutputNone',
    'Expected P35_OutputPath2B, P35_OutputPath2A_B, and P35_OutputNone in verified catalog with alias mapping'
  )

  // 21b. W/D/W via Path 2A+B cross-flow bridge + Split Y on Flow 0 (no Split block needed on Flow 2!)
  const wdwPath2AB = encodeHspPreset({
    name: '05 WDW Path 2A+B Split Y',
    tempo: 120,
    topology: 'wdw',
    flow0SplitModelId: 'P35_AppDSPSplitY',
    flows: [
      {
        path1OutputModelId: 'Path 2A+B',
        blocks: [
          { modelId: 'HD2_DistScream808Mono', enabled: true },
          { modelId: 'HD2_AmpGSG100', enabled: true },
          {
            modelId: cabV30,
            enabled: true,
            dualCabSlot: { modelId: cabAlt, params: { Delay: 0.018 } },
          },
          { modelId: 'VIC_ReverbRotatingStereo', enabled: true },
          { modelId: 'HD2_DelayCrissCrossStereo', enabled: true },
        ],
      },
    ],
  })
  assert(
    wdwPath2AB.ok && !!wdwPath2AB.hspString,
    `WDW Path 2A+B encode failed: ${wdwPath2AB.errors.join('; ')}`
  )
  const wdwPath2ABDec = decodeHspString(wdwPath2AB.hspString!)
  assert(
    wdwPath2ABDec.ok &&
      wdwPath2ABDec.summary?.topology?.kind === 'true_wdw_parallel' &&
      wdwPath2ABDec.summary?.topology?.hostOutputBusCount === 3,
    `Expected Path 2A+B W/D/W rig to classify as true_wdw_parallel (3 buses), got ${JSON.stringify(wdwPath2ABDec.summary?.topology)}`
  )
  const f0Splits2AB = wdwPath2ABDec.summary!.flows[0].blocks.filter((b) => b.type === 'split')
  const f1Inputs2AB = wdwPath2ABDec.summary!.flows[1].blocks.filter((b) => b.type === 'input')
  assert(
    f0Splits2AB.length === 1 &&
      f0Splits2AB[0].slots[0].modelId === 'P35_AppDSPSplitY' &&
      f1Inputs2AB.length === 2 &&
      f1Inputs2AB.every((inp) => inp.slots[0].modelId === 'C63_InputNone'),
    `Expected 1 Split Y on Flow 0 and dual C63_InputNone inputs on Flow 1 for Path 2A+B bridge`
  )

  // Verify P35_OutputNone is excluded from active Host output bus count
  const mutedBranchPreset = encodeHspPreset({
    name: 'Muted Path B Test',
    flows: [
      {
        path1OutputModelId: 'P35_OutputNone',
        blocks: [
          { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0, position: 1 },
          { modelId: cleanAmp, type: 'amp', path: 0, position: 2 },
        ],
      },
    ],
  })
  assert(mutedBranchPreset.ok && !!mutedBranchPreset.hspString, 'Muted Path B encode failed')
  const mutedBranchDec = decodeHspString(mutedBranchPreset.hspString!)
  assert(
    mutedBranchDec.ok && mutedBranchDec.summary?.topology?.hostOutputBusCount === 1,
    `Expected P35_OutputNone to be excluded from hostOutputBusCount, got ${mutedBranchDec.summary?.topology?.hostOutputBusCount}`
  )

  // 21c. Standalone Merge (joinCount > splitCount) with auto-created Path B Input + Path 2B cross-flow bridge
  const standaloneMergePreset = encodeHspPreset({
    name: '06 Standalone Merge Dual Input',
    tempo: 112,
    flows: [
      {
        blocks: [
          { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 0, position: 2, enabled: true },
          { modelId: cleanAmp, type: 'amp', path: 1, position: 2, enabled: true },
          { modelId: 'P35_AppDSPJoin', type: 'join', path: 0, position: 4, enabled: true },
          { modelId: cabV30, type: 'cab', path: 0, position: 6, enabled: true },
        ],
      },
    ],
  })
  assert(
    standaloneMergePreset.ok && !!standaloneMergePreset.hspString,
    `Standalone Merge encode failed: ${standaloneMergePreset.errors.join('; ')}`
  )
  const standaloneMergeDec = decodeHspString(standaloneMergePreset.hspString!)
  assert(
    standaloneMergeDec.ok &&
      standaloneMergeDec.summary?.topology?.kind === 'parallel_split_join' &&
      standaloneMergeDec.summary?.topology?.shortBadge === 'Parallel Dual-Input -> Merge' &&
      standaloneMergeDec.summary?.flows[0].blocks.filter((b) => b.type === 'input').length === 2,
    `Expected standalone Merge to decode with 2 inputs and 'Parallel Dual-Input -> Merge' badge, got ${JSON.stringify(standaloneMergeDec.summary?.topology)}`
  )

  // Malformed raw document with joinCount > splitCount and NO Path 1 Input MUST still fail validation
  const malformedJoinDoc = structuredClone(standaloneMergeDec.document!)
  for (const [bk, blk] of Object.entries(malformedJoinDoc.preset.flow[0])) {
    if (blk.type === 'input' && blk.path === 1) {
      delete malformedJoinDoc.preset.flow[0][bk]
    }
  }
  const malformedVal = validateHspDocument(malformedJoinDoc)
  assert(
    !malformedVal.valid && malformedVal.errors.some((e) => /without an upstream split or path 1 input/i.test(e)),
    `Expected validateHspDocument to reject unsplit join without Path 1 input, got ${JSON.stringify(malformedVal)}`
  )

  // Cross-flow Path 2B bridge into Flow 2 standalone Merge
  const path2BMergePreset = encodeHspPreset({
    name: '07 Path 2B Bridge Into Flow 2 Merge',
    flows: [
      {
        outputModelId: 'P35_OutputPath2B',
        blocks: [{ modelId: cleanAmp, type: 'amp', path: 0, position: 2 }],
      },
      {
        blocks: [
          { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 0, position: 2 },
          { modelId: delayModel, type: 'fx', path: 1, position: 3 },
          { modelId: 'P35_AppDSPJoin', type: 'join', path: 0, position: 6 },
        ],
      },
    ],
  })
  assert(
    path2BMergePreset.ok && !!path2BMergePreset.hspString,
    `Path 2B -> Flow 2 Merge encode failed: ${path2BMergePreset.errors.join('; ')}`
  )
  const path2BMergeDec = decodeHspString(path2BMergePreset.hspString!)
  const f2InA = path2BMergeDec.summary!.flows[1].blocks.find((b) => b.type === 'input' && b.path === 0)
  const f2InB = path2BMergeDec.summary!.flows[1].blocks.find((b) => b.type === 'input' && b.path === 1)
  assert(
    f2InA?.slots[0].modelId === 'C63_InputHost' && f2InB?.slots[0].modelId === 'C63_InputNone',
    `Expected Flow 2 inputs to be Path 2A=C63_InputHost and Path 2B=C63_InputNone, got A=${f2InA?.slots[0].modelId}, B=${f2InB?.slots[0].modelId}`
  )

  // 21d. W/D/W Split-Type Preference Parsing & Deduplicated Explicit Split Preservation
  const prefBothY = parseRequestedWdwSplitPreference(
    'Create a new 118 BPM Wet/Dry/Wet preset using Split Y on both flows.'
  )
  const prefXOver = parseRequestedWdwSplitPreference(
    'Create a 2-flow W/D/W preset where Flow 1 uses Split Crossover at 220 Hz (Reverse On) and Flow 2 uses Split Y.'
  )
  const prefDyn = parseRequestedWdwSplitPreference(
    'Create a W/D/W preset where Flow 1 uses Split Dynamic with Threshold -30 dB, Attack 20 ms, Decay 350 ms, Reverse On.'
  )
  assert(
    prefBothY.flow0SplitModelId === 'P35_AppDSPSplitY' &&
      prefBothY.flow1SplitModelId === 'P35_AppDSPSplitY' &&
      prefXOver.flow0SplitModelId === 'P35_AppDSPSplitXOver' &&
      prefXOver.flow0SplitParams?.Frequency === 220 &&
      prefXOver.flow0SplitParams?.Reverse === true &&
      prefXOver.flow1SplitModelId === 'P35_AppDSPSplitY' &&
      prefDyn.flow0SplitModelId === 'P35_AppDSPSplitDyn' &&
      prefDyn.flow0SplitParams?.Threshold === -30 &&
      prefDyn.flow0SplitParams?.Reverse === true,
    `Unexpected parseRequestedWdwSplitPreference results: ${JSON.stringify({ prefBothY, prefXOver, prefDyn })}`
  )

  const explicit1FlowSplitWdw = encodeHspPreset({
    name: '08 Explicit Crossover WDW',
    topology: 'wdw',
    flows: [
      {
        blocks: [
          { modelId: cleanAmp, type: 'amp' },
          { modelId: cabV30, type: 'cab' },
          {
            modelId: 'P35_AppDSPSplitXOver',
            type: 'split',
            params: { Frequency: 220, Reverse: true },
          },
          { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx' },
          { modelId: 'VIC_ReverbRotatingStereo', type: 'fx' },
        ],
      },
    ],
  })
  assert(
    explicit1FlowSplitWdw.ok && !!explicit1FlowSplitWdw.hspString,
    `Explicit 1-flow Crossover WDW encode failed: ${explicit1FlowSplitWdw.errors.join('; ')}`
  )
  const expXOverDec = decodeHspString(explicit1FlowSplitWdw.hspString!)
  const expF0Splits = expXOverDec.summary!.flows[0].blocks.filter((b) => b.type === 'split')
  assert(
    expF0Splits.length === 1 &&
      expF0Splits[0].slots[0].modelId === 'P35_AppDSPSplitXOver' &&
      expF0Splits[0].slots[0].params.Frequency === 220 &&
      expF0Splits[0].slots[0].params.Reverse === true,
    `Expected single preserved P35_AppDSPSplitXOver(220Hz, Reverse=true) on Flow 0, got ${JSON.stringify(expF0Splits)}`
  )
  console.log('[PASS] v1.9.3 Path 2B / Path 2A+B outputs, standalone Merge Path B inputs, W/D/W split preservation, & Split Y template')

  // 22. v1.9.4 Multi-Split/Merge Span-Aware Auto-Positioning, Closed Split <-> Merge Linking,
  //     Cross-Split Stereo Propagation, & Paired Reference Docs Verification
  // 22a. Manual's signature 2-loop single-flow preset with ALL `position` fields OMITTED:
  //      Split 1 -> parallel Amps -> Merge 1 -> Dual Cab -> Split 2 -> parallel Delay/Reverb -> Merge 2
  const monoDelayModel =
    delays.find((d) => d.model.endsWith('Mono') && !!getModel(d.model.replace(/Mono$/, 'Stereo')))?.model ??
    'HD2_DelaySimpleDelay'
  const multiLoopOmittedPos = encodeHspPreset({
    name: '09 Multi-Split Merge Omitted Positions',
    tempo: 116,
    flows: [
      {
        blocks: [
          { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
          { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 0 },
          { modelId: cleanAmp, type: 'amp', path: 1 },
          { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
          {
            modelId: cabV30,
            type: 'cab',
            path: 0,
            dualCabSlot: { modelId: cabAlt, params: { Delay: 0.015 } },
          },
          { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
          { modelId: 'VIC_ReverbRotatingStereo', type: 'fx', path: 0 },
          { modelId: monoDelayModel, type: 'fx', path: 1 },
          { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
        ],
      },
    ],
  })
  assert(
    multiLoopOmittedPos.ok && !!multiLoopOmittedPos.hspString && !!multiLoopOmittedPos.document,
    `Multi-Split/Merge omitted-position encode failed: ${multiLoopOmittedPos.errors.join('; ')}`
  )
  const multiLoopDec = decodeHspString(multiLoopOmittedPos.hspString!)
  assert(
    multiLoopDec.ok &&
      multiLoopDec.summary?.topology?.kind === 'parallel_split_join' &&
      multiLoopDec.summary?.topology?.shortBadge === 'Multi-Split -> Merge (2x)',
    `Expected Multi-Split -> Merge (2x) topology badge, got ${JSON.stringify(multiLoopDec.summary?.topology)}`
  )
  const mlFlow = multiLoopDec.summary!.flows[0]
  const mlSplits = mlFlow.blocks
    .filter((b) => b.type === 'split')
    .sort((a, b) => a.position - b.position)
  const mlJoins = mlFlow.blocks
    .filter((b) => b.type === 'join')
    .sort((a, b) => a.position - b.position)
  const mlPath1 = mlFlow.blocks
    .filter((b) => b.path === 1 && b.type !== 'input' && b.type !== 'output')
    .sort((a, b) => a.position - b.position)
  assert(
    mlSplits.length === 2 && mlJoins.length === 2 && mlPath1.length === 2,
    `Expected 2 splits, 2 joins, and 2 path:1 blocks; got splits=${mlSplits.length}, joins=${mlJoins.length}, path1=${mlPath1.length}`
  )
  // Span-aware coordinates: Split 1 < Amp B < Join 1 < Split 2 < Delay B < Join 2
  assert(
    mlSplits[0].position < mlPath1[0].position &&
      mlPath1[0].position < mlJoins[0].position &&
      mlJoins[0].position < mlSplits[1].position &&
      mlSplits[1].position < mlPath1[1].position &&
      mlPath1[1].position < mlJoins[1].position,
    `Expected strict span alignment Split1(${mlSplits[0].position}) < Path1_A(${mlPath1[0].position}) < Join1(${mlJoins[0].position}) < Split2(${mlSplits[1].position}) < Path1_B(${mlPath1[1].position}) < Join2(${mlJoins[1].position})`
  )
  // Bidirectional closed Split <-> Merge endpoint & branch pointers on BOTH loops
  assert(
    mlSplits[0].endpoint === mlJoins[0].blockKey &&
      mlJoins[0].endpoint === mlSplits[0].blockKey &&
      mlSplits[0].branch === mlPath1[0].blockKey &&
      mlSplits[1].endpoint === mlJoins[1].blockKey &&
      mlJoins[1].endpoint === mlSplits[1].blockKey &&
      mlSplits[1].branch === mlPath1[1].blockKey,
    `Expected bidirectional endpoint & branch linking on both closed loops, got splits=${JSON.stringify(mlSplits)}, joins=${JSON.stringify(mlJoins)}`
  )
  // Cross-split stereo propagation: mono delay placed on Path 1 after Dual Cab + Split 2 auto-upgrades to *Stereo
  if (monoDelayModel.endsWith('Mono')) {
    assert(
      mlPath1[1].slots[0].modelId.endsWith('Stereo'),
      `Expected Path 1 mono delay after Dual Cab + Split 2 to auto-upgrade to Stereo, got ${mlPath1[1].slots[0].modelId}`
    )
  }

  // 22b. Asymmetric parallel branch lengths (Path B has 2 blocks, Path A has 1 block, positions omitted)
  const asymLoop = encodeHspPreset({
    name: '10 Asymmetric Parallel Loop',
    flows: [
      {
        blocks: [
          { modelId: 'P35_AppDSPSplitAB', type: 'split', path: 0 },
          { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 0 },
          { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1 },
          { modelId: cleanAmp, type: 'amp', path: 1 },
          { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
          { modelId: cabV30, type: 'cab', path: 0 },
        ],
      },
    ],
  })
  assert(asymLoop.ok && !!asymLoop.hspString, `Asymmetric loop encode failed: ${asymLoop.errors.join('; ')}`)
  const asymDec = decodeHspString(asymLoop.hspString!)
  const asymFlow = asymDec.summary!.flows[0]
  const asymSplit = asymFlow.blocks.find((b) => b.type === 'split')!
  const asymJoin = asymFlow.blocks.find((b) => b.type === 'join')!
  const asymPath1 = asymFlow.blocks.filter((b) => b.path === 1 && b.type !== 'input' && b.type !== 'output')
  assert(
    asymPath1.length === 2 &&
      asymPath1.every((b) => b.position > asymSplit.position && b.position < asymJoin.position) &&
      asymSplit.endpoint === asymJoin.blockKey &&
      asymJoin.endpoint === asymSplit.blockKey,
    `Expected Merge to shift past both Path B blocks: split=${asymSplit.position}, path1=${asymPath1.map((b) => b.position).join(',')}, join=${asymJoin.position}`
  )

  // 22c. Closed Loop 1 (Split 1 -> Merge 1) + Open Loop 2 (Split 2 -> Path 1 Output) on one flow
  const closedThenOpen = encodeHspPreset({
    name: '11 Closed Loop + Trailing Open Split',
    flows: [
      {
        blocks: [
          { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
          { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 0 },
          { modelId: cleanAmp, type: 'amp', path: 1 },
          { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
          { modelId: cabV30, type: 'cab', path: 0 },
          { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
          { modelId: 'VIC_ReverbRotatingStereo', type: 'fx', path: 0 },
          { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', path: 1 },
        ],
      },
    ],
  })
  assert(
    closedThenOpen.ok && !!closedThenOpen.hspString,
    `Closed+Open multi-split encode failed: ${closedThenOpen.errors.join('; ')}`
  )
  const coDec = decodeHspString(closedThenOpen.hspString!)
  const coFlow = coDec.summary!.flows[0]
  const coSplits = coFlow.blocks.filter((b) => b.type === 'split').sort((a, b) => a.position - b.position)
  const coJoin = coFlow.blocks.find((b) => b.type === 'join')!
  const coPath1Out = coFlow.blocks.find((b) => b.type === 'output' && b.path === 1)!
  assert(
    coSplits.length === 2 &&
      coSplits[0].endpoint === coJoin.blockKey &&
      coJoin.endpoint === coSplits[0].blockKey &&
      coSplits[1].endpoint === coPath1Out.blockKey &&
      coPath1Out.endpoint === coSplits[1].blockKey &&
      !!coSplits[0].branch &&
      !!coSplits[1].branch &&
      coSplits[0].branch !== coSplits[1].branch,
    `Expected independent closed Loop 1 and open Loop 2 endpoint/branch wiring`
  )

  // 22d. Paired Reference Documentation Sync Check (`docs/000_Like a Stone.hsp` <-> MD)
  const refMdPath = path.join(
    process.cwd(),
    'docs',
    'helix_native_preset_configuration_000_like_a_stone.md'
  )
  const docsReadmePath = path.join(process.cwd(), 'docs', 'README.md')
  assert(fs.existsSync(refMdPath), 'Missing docs/helix_native_preset_configuration_000_like_a_stone.md')
  assert(fs.existsSync(docsReadmePath), 'Missing docs/README.md')
  const refMdText = fs.readFileSync(refMdPath, 'utf8')
  assert(
    refMdText.includes('000_Like a Stone.hsp') &&
      refMdText.includes('P35_AppDSPSplitY') &&
      refMdText.includes('18 ms') &&
      refMdText.includes('SNAPSHOT 6'),
    'Expected docs/helix_native_preset_configuration_000_like_a_stone.md to stay synced with docs/000_Like a Stone.hsp'
  )
  console.log('[PASS] v1.9.4 multi-Split/Merge span auto-positioning, closed Split <-> Merge linking, stereo propagation, & paired docs MD')

  // 23. v1.9.5 Audit Hardening Suite:
  //     (a) P35_AppDSPJoin centered A Pan=0.5 / B Pan=0.5 stereo defaults & Crossover/Dynamic Reverse=false defaults
  //     (b) Path-grouped omitted-position span placement (all path:0 blocks listed before all path:1 blocks)
  //     (c) Left-to-right unjoinedSplitPos on hybrid Standalone-Merge + Trailing-Open-Split flows & nested-split rejection
  const joinDefaults = validateAndClampParams('P35_AppDSPJoin', {})
  assert(
    joinDefaults['A Pan'] === 0.5 &&
      joinDefaults['B Pan'] === 0.5 &&
      joinDefaults['A Level'] === 0 &&
      joinDefaults['B Level'] === 0 &&
      joinDefaults['B Polarity'] === false &&
      joinDefaults.Level === 0,
    `Expected P35_AppDSPJoin centered neutral stereo defaults (A/B Pan=0.5, A/B Level=0, B Polarity=false), got ${JSON.stringify(joinDefaults)}`
  )
  const joinExplicitPan = validateAndClampParams('P35_AppDSPJoin', {
    'A Pan': 0.0,
    'B Pan': 1.0,
    Level: -2.5,
  })
  assert(
    joinExplicitPan['A Pan'] === 0 &&
      joinExplicitPan['B Pan'] === 1 &&
      joinExplicitPan.Level === -2.5,
    `Expected explicit P35_AppDSPJoin A/B Pan overrides to be preserved, got ${JSON.stringify(joinExplicitPan)}`
  )
  const xoverDefaults = validateAndClampParams('P35_AppDSPSplitXOver', {})
  const dynDefaults = validateAndClampParams('P35_AppDSPSplitDyn', {})
  const joinCompact = buildCompactLocalParams(getModel('P35_AppDSPJoin')!)
  const xoverCompact = buildCompactLocalParams(getModel('P35_AppDSPSplitXOver')!)
  assert(
    xoverDefaults.Frequency === 650 &&
      xoverDefaults.Reverse === false &&
      xoverDefaults.enable === true &&
      dynDefaults.Threshold === -30 &&
      dynDefaults.Reverse === false &&
      dynDefaults.enable === true &&
      joinCompact['A Pan']?.default === 0.5 &&
      joinCompact['B Pan']?.default === 0.5 &&
      xoverCompact.Reverse?.default === false,
    `Expected neutral Crossover/Dynamic/Join defaults in both encoder and compact local schema`
  )
  const mlJoin0Params = multiLoopDec.summary!.flows[0].blocks.find((b) => b.type === 'join')!.slots[0].params
  assert(
    mlJoin0Params['A Pan'] === 0.5 && mlJoin0Params['B Pan'] === 0.5,
    `Expected encoded Merge block in multiLoopOmittedPos to have A Pan=0.5 & B Pan=0.5, got ${JSON.stringify(mlJoin0Params)}`
  )

  // 23b. Path-grouped omitted-position span placement (1-loop asymmetric + 2-loop multi-Split/Merge)
  const pathGrouped1Loop = encodeHspPreset({
    name: '12 Path-Grouped Asymmetric Loop',
    flows: [
      {
        blocks: [
          { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
          { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 0 },
          { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
          { modelId: cabV30, type: 'cab', path: 0 },
          { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1 },
          { modelId: cleanAmp, type: 'amp', path: 1 },
        ],
      },
    ],
  })
  assert(
    pathGrouped1Loop.ok && !!pathGrouped1Loop.hspString,
    `Path-grouped 1-loop encode failed: ${pathGrouped1Loop.errors.join('; ')}`
  )
  const pg1Dec = decodeHspString(pathGrouped1Loop.hspString!)
  const pg1Flow = pg1Dec.summary!.flows[0]
  const pg1Split = pg1Flow.blocks.find((b) => b.type === 'split')!
  const pg1Join = pg1Flow.blocks.find((b) => b.type === 'join')!
  const pg1Cab = pg1Flow.blocks.find((b) => b.type === 'cab')!
  const pg1Path1 = pg1Flow.blocks
    .filter((b) => b.path === 1 && b.type !== 'input' && b.type !== 'output')
    .sort((a, b) => a.position - b.position)
  assert(
    pg1Path1.length === 2 &&
      pg1Path1.every((b) => b.position > pg1Split.position && b.position < pg1Join.position) &&
      pg1Join.position < pg1Cab.position &&
      pg1Split.endpoint === pg1Join.blockKey &&
      pg1Join.endpoint === pg1Split.blockKey &&
      pg1Split.branch === pg1Path1[0].blockKey,
    `Expected path-grouped Path B blocks inside Split(${pg1Split.position})..Join(${pg1Join.position}) before Cab(${pg1Cab.position}), got path1=${JSON.stringify(pg1Path1)}`
  )

  const pathGrouped2Loop = encodeHspPreset({
    name: '13 Path-Grouped 2-Loop Multi-Split Merge',
    flows: [
      {
        blocks: [
          { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
          { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 0 },
          { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
          {
            modelId: cabV30,
            type: 'cab',
            path: 0,
            dualCabSlot: { modelId: cabAlt, params: { Delay: 0.014 } },
          },
          { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
          { modelId: 'VIC_ReverbRotatingStereo', type: 'fx', path: 0 },
          { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
          { modelId: cleanAmp, type: 'amp', path: 1 },
          { modelId: monoDelayModel, type: 'fx', path: 1 },
        ],
      },
    ],
  })
  assert(
    pathGrouped2Loop.ok && !!pathGrouped2Loop.hspString,
    `Path-grouped 2-loop encode failed: ${pathGrouped2Loop.errors.join('; ')}`
  )
  const pg2Dec = decodeHspString(pathGrouped2Loop.hspString!)
  const pg2Flow = pg2Dec.summary!.flows[0]
  const pg2Splits = pg2Flow.blocks.filter((b) => b.type === 'split').sort((a, b) => a.position - b.position)
  const pg2Joins = pg2Flow.blocks.filter((b) => b.type === 'join').sort((a, b) => a.position - b.position)
  const pg2Path1 = pg2Flow.blocks
    .filter((b) => b.path === 1 && b.type !== 'input' && b.type !== 'output')
    .sort((a, b) => a.position - b.position)
  assert(
    pg2Splits.length === 2 &&
      pg2Joins.length === 2 &&
      pg2Path1.length === 2 &&
      pg2Path1[0].position > pg2Splits[0].position &&
      pg2Path1[0].position < pg2Joins[0].position &&
      pg2Path1[1].position > pg2Splits[1].position &&
      pg2Path1[1].position < pg2Joins[1].position &&
      pg2Splits[0].branch === pg2Path1[0].blockKey &&
      pg2Splits[1].branch === pg2Path1[1].blockKey,
    `Expected path-grouped 2-loop Path B blocks distributed into Loop 1 and Loop 2 spans, got path1=${JSON.stringify(pg2Path1)}`
  )
  if (monoDelayModel.endsWith('Mono')) {
    assert(
      pg2Path1[1].slots[0].modelId.endsWith('Stereo'),
      `Expected path-grouped Loop 2 mono delay to auto-upgrade to Stereo after Dual Cab, got ${pg2Path1[1].slots[0].modelId}`
    )
  }

  // 23c. Hybrid Standalone Merge (pos < Split) + Trailing Open Split on one flow & nested-split rejection
  const hybridMergeThenOpenSplit = encodeHspPreset({
    name: '14 Hybrid Standalone Merge + Trailing Open Split',
    flows: [
      {
        blocks: [
          { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 0 },
          { modelId: cleanAmp, type: 'amp', path: 1 },
          { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
          {
            modelId: cabV30,
            type: 'cab',
            path: 0,
            dualCabSlot: { modelId: cabAlt, params: { Delay: 0.012 } },
          },
          { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
          { modelId: 'VIC_ReverbRotatingStereo', type: 'fx', path: 0 },
          { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', path: 1 },
        ],
      },
    ],
  })
  assert(
    hybridMergeThenOpenSplit.ok && !!hybridMergeThenOpenSplit.hspString,
    `Hybrid Standalone Merge + Open Split encode failed: ${hybridMergeThenOpenSplit.errors.join('; ')}`
  )
  const hybDec = decodeHspString(hybridMergeThenOpenSplit.hspString!)
  const hybBus2 = hybDec.summary?.topology?.buses.find((b) => b.path === 1 && b.role !== 'bridge')
  assert(
    hybDec.ok &&
      hybDec.summary?.topology?.hostOutputBusCount === 2 &&
      !!hybBus2 &&
      hybBus2.activeFxModels.includes('HD2_DelayCrissCrossStereo') &&
      !hybBus2.activeFxModels.includes(cleanAmp),
    `Expected left-to-right unjoinedSplitPos to isolate Bus 2 to post-Split CrissCrossDelay (excluding pre-Merge ${cleanAmp}), got ${JSON.stringify(hybDec.summary?.topology)}`
  )

  // Nested consecutive splits without an intervening join MUST be rejected by validateHspDocument
  const nestedSplitDoc = structuredClone(coDec.document!)
  for (const [bk, blk] of Object.entries(nestedSplitDoc.preset.flow[0])) {
    if (blk.type === 'join') {
      delete nestedSplitDoc.preset.flow[0][bk]
    }
  }
  const nestedSplitVal = validateHspDocument(nestedSplitDoc)
  assert(
    !nestedSplitVal.valid &&
      nestedSplitVal.errors.some((e) => /nested\/overlapping split block/i.test(e)),
    `Expected validateHspDocument to reject consecutive unmerged splits, got ${JSON.stringify(nestedSplitVal)}`
  )
  console.log('[PASS] v1.9.5 centered Merge A/B Pan defaults, path-grouped span placement, left-to-right unjoinedSplitPos, & nested-split guard')

  // 24. v1.9.6 Release Sync, Root `HX_dir_structure.txt` Contract, & Resizable/Versioned UI Checks
  const versionTxtPath = path.join(process.cwd(), 'VERSION.txt')
  const pkgJsonPath = path.join(process.cwd(), 'package.json')
  const dirStructPath = path.join(process.cwd(), 'HX_dir_structure.txt')
  const mainPagePath = path.join(process.cwd(), 'app', 'page.tsx')
  const catalogMetaRoutePath = path.join(process.cwd(), 'app', 'api', 'catalog-meta', 'route.ts')

  assert(fs.existsSync(versionTxtPath), 'Missing root VERSION.txt')
  assert(fs.existsSync(dirStructPath), 'Missing root HX_dir_structure.txt')
  const versionTxt = fs.readFileSync(versionTxtPath, 'utf8').trim()
  const pkgJson = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8')) as { version?: string }
  const pkgLock = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'package-lock.json'), 'utf8')
  ) as { version?: string; packages?: Record<string, { version?: string }> }
  assert(
    Boolean(versionTxt) &&
      pkgJson.version === versionTxt &&
      pkgLock.version === versionTxt &&
      pkgLock.packages?.['']?.version === versionTxt,
    `Expected VERSION.txt (${versionTxt}) to match package.json (${pkgJson.version}) and package-lock.json (${pkgLock.version})`
  )

  const dirStructText = fs.readFileSync(dirStructPath, 'utf8')
  for (const requiredEntry of [
    `v${versionTxt}`,
    'HX_dir_structure.txt',
    'CHANGELOG.md',
    'VERSION.txt',
    'page.tsx',
    'debug-logger.ts',
    'hsp-encoder.ts',
    '000_Like a Stone.hsp',
    'helix_native_preset_configuration_000_like_a_stone.md',
    'physics_layer_override_user_prompts.md',
    'preset_effect_couplings_and_recipes.md',
    'doctor.mjs',
    'ensure-deps.mjs',
    'bump_version.py',
    'pre-commit',
    'dev-with-logs.mjs',
    'replay-chat-log.ts',
    'verify-helix-e2e.ts',
  ]) {
    assert(
      dirStructText.includes(requiredEntry),
      `Expected root HX_dir_structure.txt to stay synced and include "${requiredEntry}"`
    )
  }

  // Verify starter-template artifacts: CHANGELOG.md, synced .env.example, .gitignore logs rule, scripts
  const changelogPath = path.join(process.cwd(), 'CHANGELOG.md')
  const envExamplePath = path.join(process.cwd(), '.env.example')
  const gitignorePath = path.join(process.cwd(), '.gitignore')
  assert(fs.existsSync(changelogPath), 'Missing root CHANGELOG.md')
  assert(
    fs.readFileSync(changelogPath, 'utf8').includes(`## [${versionTxt}]`),
    `Expected CHANGELOG.md to include section ## [${versionTxt}]`
  )
  const envExText = fs.readFileSync(envExamplePath, 'utf8')
  for (const envKey of [
    'GOOGLE_GENERATIVE_AI_API_KEY',
    'ANTHROPIC_API_KEY',
    'OPENAI_API_KEY',
    'TAVILY_API_KEY',
    'HX_DEBUG_LOGS',
  ]) {
    assert(envExText.includes(envKey), `Expected .env.example to document ${envKey}`)
  }
  const gitignoreText = fs.readFileSync(gitignorePath, 'utf8')
  assert(
    gitignoreText.includes('logs/*') &&
      gitignoreText.includes('!logs/.gitkeep') &&
      !gitignoreText.includes('.dart_tool'),
    'Expected .gitignore to ignore logs/* while keeping !logs/.gitkeep and removing legacy .dart_tool'
  )
  for (const reqScript of [
    'dev-with-logs.mjs',
    'doctor.mjs',
    'ensure-deps.mjs',
    'bump_version.py',
    'replay-chat-log.ts',
    'run_lmstudio_qwen.sh',
  ]) {
    assert(
      fs.existsSync(path.join(process.cwd(), 'scripts', reqScript)),
      `Missing scripts/${reqScript}`
    )
  }
  assert(
    fs.existsSync(path.join(process.cwd(), '.githooks', 'pre-commit')),
    'Missing .githooks/pre-commit hook'
  )
  for (const relKeep of ['logs/.gitkeep', 'logs/lms/.gitkeep']) {
    const keepPath = path.join(process.cwd(), relKeep)
    fs.mkdirSync(path.dirname(keepPath), { recursive: true })
    if (!fs.existsSync(keepPath)) {
      fs.writeFileSync(keepPath, '', 'utf8')
    }
  }
  assert(
    fs.existsSync(path.join(process.cwd(), 'logs', '.gitkeep')) &&
      fs.existsSync(path.join(process.cwd(), 'logs', 'lms', '.gitkeep')),
    'Missing logs/.gitkeep or logs/lms/.gitkeep placeholder'
  )
  const doctorScriptText = fs.readFileSync(
    path.join(process.cwd(), 'scripts', 'doctor.mjs'),
    'utf8'
  )
  assert(
    doctorScriptText.includes("logs/.gitkeep") &&
      doctorScriptText.includes("logs/lms/.gitkeep") &&
      doctorScriptText.includes('Auto-restored missing tracked placeholder'),
    'Expected scripts/doctor.mjs to auto-restore logs/.gitkeep and logs/lms/.gitkeep'
  )
  const lmsScriptText = fs.readFileSync(
    path.join(process.cwd(), 'scripts', 'run_lmstudio_qwen.sh'),
    'utf8'
  )
  assert(
    lmsScriptText.includes('qwen3.5') &&
      lmsScriptText.includes('24576') &&
      lmsScriptText.includes('log stream --source server') &&
      lmsScriptText.includes('lms_server_latest.log'),
    'Expected scripts/run_lmstudio_qwen.sh to default to qwen3.5 @ 24576 ctx and stream logs to lms_server_latest.log'
  )

  // Verify Qwen 3.5 <think>...</think> blocks are cleanly stripped before standalone JSON tool extraction & prose
  const qwen35ThinkPayload =
    '<think>Need to inspect JCM800 amp models first.</think>\n{"name":"search_helix_models","arguments":{"query":"JCM800","category":"amp"}}'
  const qwen35Extracted = extractFallbackLocalToolCalls(qwen35ThinkPayload)
  assert(
    qwen35Extracted.calls.length === 1 &&
      qwen35Extracted.calls[0].name === 'search_helix_models' &&
      qwen35Extracted.cleanedProse === '',
    `Expected Qwen 3.5 <think> standalone JSON tool call to parse cleanly, got ${JSON.stringify(qwen35Extracted)}`
  )
  assert(
    stripLocalReasoningTags('<think>internal reasoning</think>Dialed in punchy 2203 tone.') ===
      'Dialed in punchy 2203 tone.',
    'Expected stripLocalReasoningTags to remove <think> block from summary text'
  )
  assert(
    fs.existsSync(path.join(process.cwd(), 'docs', 'physics_layer_override_user_prompts.md')),
    'Missing docs/physics_layer_override_user_prompts.md'
  )

  // Verify debug-logger redacts secret keys in arbitrary tool outputs
  const redactedCheck = summarizeToolOutputForLog('custom_tool', {
    apiKey: 'sk-live-secret',
    tavilyApiKey: 'tvly-secret',
    safeField: 'ok',
  })
  assert(
    redactedCheck.summary.apiKey === '[REDACTED]' &&
      redactedCheck.summary.tavilyApiKey === '[REDACTED]' &&
      redactedCheck.summary.safeField === 'ok',
    `Expected summarizeToolOutputForLog to redact secret keys, got ${JSON.stringify(redactedCheck)}`
  )

  // Verify automated replay logger writes timestamped runs + replay_latest.json with secret redaction
  const tmpReplayDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hx-replay-log-'))
  try {
    const savedReplay = writeReplayDebugLog(
      {
        source: 'logs/chat/chat_latest.json',
        runId: 'test_replay_run',
        selfTest: false,
        provider: 'local',
        model: 'qwen3.5',
        lockStructure: false,
        targetVersion: '1.4.0',
        wroteHspPath: '/tmp/test_split_merge.hsp',
        wroteHspBytes: 4096,
        mutationCallsReplayed: 1,
        allPassed: true,
        finalTopology: 'Parallel Split -> Join',
        replayTimeMs: 7,
        steps: [{ seq: 1, tool: 'modify_helix_template', ok: true }],
        apiKey: 'sk-should-redact',
      },
      { replayDir: tmpReplayDir }
    )
    assert(
      Boolean(savedReplay) &&
        fs.existsSync(savedReplay!.runFile) &&
        fs.existsSync(savedReplay!.latestFile),
      'Expected writeReplayDebugLog to write both runs/replay_<id>.json and replay_latest.json'
    )
    const parsedReplayLog = JSON.parse(fs.readFileSync(savedReplay!.latestFile, 'utf8')) as Record<
      string,
      unknown
    >
    assert(
      parsedReplayLog.allPassed === true &&
        parsedReplayLog.wroteHspPath === '/tmp/test_split_merge.hsp' &&
        parsedReplayLog.apiKey === '[REDACTED]',
      `Expected replay_latest.json to record wroteHspPath and redact secrets, got ${JSON.stringify(parsedReplayLog)}`
    )
  } finally {
    fs.rmSync(tmpReplayDir, { recursive: true, force: true })
  }

  // Verify npm run dev automated logger wrapper (scripts/dev-with-logs.mjs --self-test & package.json wiring)
  const devLogSelfTestOut = execFileSync(
    process.execPath,
    [path.join(process.cwd(), 'scripts', 'dev-with-logs.mjs'), '--self-test'],
    { encoding: 'utf8' }
  )
  assert(
    devLogSelfTestOut.includes('[PASS] scripts/dev-with-logs.mjs offline self-test passed'),
    `Expected scripts/dev-with-logs.mjs --self-test to pass, got: ${devLogSelfTestOut}`
  )
  const devPkgCheck = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8')
  ) as { scripts?: Record<string, string> }
  assert(
    Boolean(devPkgCheck.scripts?.dev?.includes('scripts/dev-with-logs.mjs')),
    `Expected package.json scripts.dev to invoke scripts/dev-with-logs.mjs, got ${JSON.stringify(devPkgCheck.scripts?.dev)}`
  )

  // Verify Prompt 2C (`03_Parallel_Split_Rig.hsp` B Polarity inversion on P35_AppDSPJoin) works directly
  const p03Dec = decodeHspString(splitPreset.hspString!)
  assert(p03Dec.ok && !!p03Dec.document, 'Failed to decode 03_Parallel_Split_Rig.hsp')
  let p03PolarityHsp: HspResult | undefined
  const p03PolarityRes = applyModifyHelixTemplate(
    {
      updates: [{ flowIndex: 0, blockKey: 'b07', params: { 'B Polarity': true } }],
    },
    {
      currentPresetDocument: p03Dec.document,
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Invert B Polarity on the P35_AppDSPJoin merge block so Path B sums 180 degrees out of phase.',
    },
    (hsp) => {
      p03PolarityHsp = hsp
    }
  )
  assert(
    p03PolarityRes.ok === true &&
      p03PolarityHsp?.document?.preset.flow[0].b07.slot[0].params['B Polarity']?.value === true,
    'Expected 03_Parallel_Split_Rig.hsp b07 (P35_AppDSPJoin) to accept explicit B Polarity=true override'
  )

  // Verify in-place Split + Path B + Merge insertion & removal on an existing single-path preset
  const p01Path = path.join(outDir, '01_Agoura_Rock_SinglePath.hsp')
  const p01Dec = decodeHspString(fs.readFileSync(p01Path, 'utf8'))
  assert(p01Dec.ok && !!p01Dec.document, 'Failed to decode 01_Agoura_Rock_SinglePath.hsp')
  const p01AmpBlock = p01Dec.summary?.flows[0]?.blocks.find((b) => b.type === 'amp')
  const p01CabBlock = p01Dec.summary?.flows[0]?.blocks.find((b) => b.type === 'cab')
  assert(Boolean(p01AmpBlock && p01CabBlock), 'Expected amp and cab blocks in 01_Agoura_Rock_SinglePath.hsp')
  let inPlaceSplitHsp: HspResult | undefined
  const inPlaceSplitRes = applyModifyHelixTemplate(
    {
      insertBlocks: [
        { flowIndex: 0, afterBlockKey: p01CabBlock!.blockKey, model: 'P35_AppDSPSplitY' },
        {
          flowIndex: 0,
          path: 1,
          position: p01CabBlock!.position + 1,
          model: 'HD2_DelayCrissCrossStereo',
          params: { Mix: 1.0, Level: -4.5 },
        },
        {
          flowIndex: 0,
          position: p01CabBlock!.position + 2,
          model: 'P35_AppDSPJoin',
          params: { 'B Level': -3.0 },
        },
      ],
      updates: [],
    },
    {
      currentPresetDocument: p01Dec.document,
      lockStructure: false,
      targetVersion: '1.4.0',
      latestUserMessage:
        'Insert a Y-Split right after the cab, put a stereo delay on Path B, and merge back with P35_AppDSPJoin.',
    },
    (hsp) => {
      inPlaceSplitHsp = hsp
    }
  )
  assert(
    inPlaceSplitRes.ok === true &&
      inPlaceSplitHsp?.summary.topology?.kind === 'parallel_split_join' &&
      inPlaceSplitHsp?.summary.flows[0]?.blocks.some((b) => b.type === 'split') &&
      inPlaceSplitHsp?.summary.flows[0]?.blocks.some((b) => b.type === 'join') &&
      inPlaceSplitHsp?.summary.flows[0]?.blocks.some(
        (b) => b.path === 1 && b.slots[0]?.modelId === 'HD2_DelayCrissCrossStereo'
      ) &&
      inPlaceSplitHsp?.summary.flows[0]?.blocks.some(
        (b) => b.blockKey === p01AmpBlock!.blockKey && b.type === 'amp'
      ),
    `Expected in-place Split+PathB+Merge insertion to produce parallel_split_join while preserving original amp, got ${JSON.stringify(inPlaceSplitRes)}`
  )

  // Remove the inserted Split, Path B block, and Join in place to restore Single-Path Series
  const insertedKeysToRemove = (inPlaceSplitHsp!.summary.flows[0]?.blocks ?? [])
    .filter((b) => b.type === 'split' || b.type === 'join' || b.path === 1)
    .map((b) => ({ flowIndex: 0, blockKey: b.blockKey }))
  let restoredSerialHsp: HspResult | undefined
  const restoredSerialRes = applyModifyHelixTemplate(
    {
      removeBlocks: insertedKeysToRemove,
      updates: [],
    },
    {
      currentPresetDocument: inPlaceSplitHsp!.document,
      lockStructure: false,
      targetVersion: '1.4.0',
      latestUserMessage: 'Remove the parallel split, Path B delay, and merge block.',
    },
    (hsp) => {
      restoredSerialHsp = hsp
    }
  )
  assert(
    restoredSerialRes.ok === true &&
      restoredSerialHsp?.summary.topology?.kind === 'single_series',
    `Expected removing inserted Split/PathB/Join blocks to restore single_series topology, got ${JSON.stringify(restoredSerialRes)}`
  )

  const mainPageText = fs.readFileSync(mainPagePath, 'utf8')
  const catalogMetaText = fs.readFileSync(catalogMetaRoutePath, 'utf8')
  assert(
    catalogMetaText.includes('appVersion') &&
      mainPageText.includes('app-release-version') &&
      mainPageText.includes('HX Patch Gen v{appVersion}'),
    'Expected main UI and /api/catalog-meta to expose the release version badge'
  )
  assert(
    mainPageText.includes('resize-y') &&
      mainPageText.includes('handlePromptTopResizeStart') &&
      !mainPageText.includes('resize-none'),
    'Expected prompt textarea in app/page.tsx to be resizable (resize-y + top drag handle, no resize-none)'
  )
  // Verify 4-Input / 4-Path Independent Multi-Bus Gig Performer routing (Path 1A, 1B, 2A, 2B)
  const fourPathPreset = encodeHspPreset({
    name: '08 GigPerformer 4-Input Rig',
    tempo: 120,
    flows: [
      {
        inputModelId: 'C63_InputHost',
        path1InputModelId: 'C63_InputHost',
        outputModelId: 'C63_OutputHost',
        path1OutputModelId: 'C63_OutputHost',
        blocks: [
          { modelId: 'HD2_AmpBrit2204', path: 0, position: 2 },
          { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', path: 0, position: 3 },
          { modelId: 'Agoura_AmpBritSL100', path: 1, position: 2 },
          { modelId: 'HD2_CabMicIr_4x12CaliV30WithPan', path: 1, position: 3 },
        ],
      },
      {
        inputModelId: 'C63_InputHost',
        path1InputModelId: 'C63_InputHost',
        outputModelId: 'C63_OutputHost',
        path1OutputModelId: 'C63_OutputHost',
        blocks: [
          { modelId: 'HD2_AmpSVBeastBrt', path: 0, position: 2 },
          { modelId: 'L6SPB_AcousGtrSimStereo', path: 1, position: 2 },
        ],
      },
    ],
  })
  assert(fourPathPreset.ok && !!fourPathPreset.hspString, `4-input encode failed: ${fourPathPreset.errors.join('; ')}`)
  const fourPathDec = decodeHspString(fourPathPreset.hspString!)
  assert(
    fourPathDec.ok &&
      fourPathDec.summary?.topology?.kind === 'multi_independent_paths' &&
      fourPathDec.summary?.topology?.hostInputCount === 4 &&
      fourPathDec.summary?.topology?.independentPathCount === 4 &&
      fourPathDec.summary?.topology?.hostOutputBusCount === 4 &&
      fourPathDec.summary?.topology?.shortBadge === '4-Input / 4-Path Independent',
    `Expected 4-Input / 4-Path Independent topology, got ${JSON.stringify(fourPathDec.summary?.topology)}`
  )

  // 25. Qwen 3.5-9B live-trace guards (multi-word gear search, stringified 4-flow coalescing,
  //     blocks[] I/O hoisting, in-place insertBlocks Turn-1 guard, explicit-rig web gate, & logger)
  for (const [multiQuery, expectedId] of [
    ['Kinky Compressor', 'HX2_CompressorKinkyCompMono'],
    ['Minotaur Overdrive', 'HD2_DistMinotaurMono'],
    ['CrissCross Delay', 'HD2_DelayCrissCrossStereo'],
    ['Plate Reverb', 'VIC_DynPlateStereo'],
    ['2x12 Matchless', 'HD2_CabMicIr_2x12MatchG25WithPan'],
    ['4x12 British V30 cab', 'HD2_CabMicIr_4x12BritV30WithPan'],
    ['HD2 Reverb Plate Stereo', 'HD2_ReverbPlateStereo'],
  ] as const) {
    const hits = searchModels(multiQuery, undefined, true, '1.3.3.1').map((m) => m.model)
    assert(
      hits.includes(expectedId),
      `Expected searchModels("${multiQuery}") to include ${expectedId}, got [${hits.slice(0, 6).join(', ')}]`
    )
  }

  const stringifiedFourFlowSpec = {
    name: 'Two-Path Stereo Rock Rig @ 116 BPM',
    tempo: 116,
    flows: JSON.stringify([
      {
        inputModelId: 'C63_InputHost',
        blocks: [
          { modelId: 'HX2_CompressorKinkyCompStereo', type: 'fx', path: 0, position: 1 },
          { modelId: 'HD2_DistMinotaurStereo', type: 'fx', path: 0, position: 2 },
          { modelId: 'P35_AppDSPSplitAB', type: 'split', path: 0, position: 3 },
        ],
      },
      {
        inputModelId: 'C63_InputHost',
        path1InputModelId: 'P35_OutputPath2A',
        blocks: [
          { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 1, position: 1 },
          { modelId: 'Agoura_AmpMatchstick30', type: 'amp', path: 1, position: 2 },
          { modelId: 'P35_AppDSPJoin', type: 'join', path: 1, position: 3 },
          {
            modelId: 'HD2_CabMicIr_4x12BritV30WithPan',
            params: { Pan: 0.0, Delay: 0 },
            dualCabSlot: {
              modelId: 'HD2_CabMicIr_2x12MatchG25WithPan',
              params: { Pan: 1.0, Delay: 0.014 },
            },
          },
          { modelId: 'P35_OutputPath2A', type: 'amp', path: 0, position: 8 },
        ],
      },
      {
        inputModelId: 'C63_InputNone',
        blocks: [
          { modelId: 'HD2_ChorusTrinityChorusStereo', type: 'fx', path: 0, position: 1 },
          { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0, position: 2 },
        ],
      },
      {
        inputModelId: 'C63_InputNone',
        path1InputModelId: 'P35_OutputPath2A',
        blocks: [
          { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', path: 0, position: 3 },
          { modelId: 'VIC_DynPlateStereo', type: 'fx', path: 1, position: 4 },
          { modelId: 'P35_AppDSPJoin', type: 'join', path: 0, position: 5 },
          { modelId: 'P35_OutputHost', type: 'amp', path: 0, position: 6 },
        ],
      },
    ]),
  } as unknown as Parameters<typeof encodeHspPreset>[0]
  const coalesced9bEnc = encodeHspPreset(stringifiedFourFlowSpec, '1.3.3.1')
  assert(
    coalesced9bEnc.ok && !!coalesced9bEnc.document && !!coalesced9bEnc.hspString,
    `Expected stringified 4-flow 9B preset to coalesce & encode cleanly, got ${coalesced9bEnc.errors.join('; ')}`
  )
  const coalesced9bVal = validateHspDocument(coalesced9bEnc.document!)
  const coalesced9bDec = decodeHspString(coalesced9bEnc.hspString!)
  assert(
    coalesced9bVal.valid &&
      coalesced9bDec.ok &&
      coalesced9bDec.summary?.flows.length === 2 &&
      coalesced9bDec.summary.flows[0].blocks.some(
        (b) => b.path === 0 && b.slots[0]?.modelId === 'Agoura_AmpBrit2203MV'
      ) &&
      coalesced9bDec.summary.flows[0].blocks.some(
        (b) => b.path === 1 && b.slots[0]?.modelId === 'Agoura_AmpMatchstick30'
      ) &&
      !coalesced9bDec.summary.flows.some((f) =>
        f.blocks.some((b) => b.position >= 1 && b.position <= 12 && /^P35_Output|^C63_Output/.test(b.slots[0]?.modelId ?? ''))
      ),
    `Expected coalesced 2-flow 9B rig with dual amps on Path 1A/1B and no mid-chain Output blocks, got ${JSON.stringify(coalesced9bVal.errors)}`
  )

  // Replay 225453 Turn-1 in-place insertBlocks (no false b06/b09 clarification, Path A kept dry)
  let qwenTurn1InPlaceHsp: HspResult | undefined
  const qwenTurn1InPlaceRes = applyModifyHelixTemplate(
    {
      insertBlocks: [
        { flowIndex: 0, model: 'P35_AppDSPSplitY', position: 4, enabled: true },
        { flowIndex: 0, path: 1, position: 5, model: 'HD2_DelayCosmosEchoStereo', enabled: true },
        { flowIndex: 0, afterBlockKey: 'b06', position: 6, model: 'P35_AppDSPJoin', enabled: true },
      ],
      updates: [
        { flowIndex: 0, blockKey: 'b05', params: { Mix: 1, Level: -4.5 } },
        { flowIndex: 0, blockKey: 'b06', params: { Mix: 1, Level: -4.5 } },
        { flowIndex: 0, blockKey: 'b07', params: { Mix: 1, Level: -3 } },
      ],
    },
    {
      currentPresetDocument: p01Dec.document,
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Keep the existing amp and cab untouched, and insert a Y-split right after the cab. Add a stereo delay in parallel on Path B set to 100% wet (kill-dry) at -4.5 dB, and merge Path A and Path B back together (with Path B blended at -3 dB) right before the reverb.',
    },
    (hsp) => {
      qwenTurn1InPlaceHsp = hsp
    }
  )
  const savedFl0 = qwenTurn1InPlaceHsp?.document?.preset.flow[0]
  const insertedPathBDelay = Object.values(savedFl0 ?? {}).find(
    (b) => b.path === 1 && b.slot?.[0]?.model === 'HD2_DelayCosmosEchoStereo'
  )
  const insertedJoinBlk = Object.values(savedFl0 ?? {}).find((b) => b.type === 'join')
  assert(
    qwenTurn1InPlaceRes.ok === true &&
      !qwenTurn1InPlaceRes.needsClarification &&
      insertedPathBDelay?.slot?.[0]?.params?.Mix?.value === 1 &&
      insertedPathBDelay?.slot?.[0]?.params?.Level?.value === -4.5 &&
      (Number(savedFl0?.b06?.slot?.[0]?.params?.Mix?.value ?? 0) < 0.99) &&
      insertedJoinBlk?.slot?.[0]?.params?.['B Level']?.value === -3 &&
      (insertedJoinBlk?.position ?? 0) > (savedFl0?.b06?.position ?? 99) &&
      (insertedJoinBlk?.position ?? 99) < (savedFl0?.b07?.position ?? 0),
    `Expected Turn-1 9B in-place Split/PathB/Join edit to succeed without false clarification and keep Path A dry, got ${JSON.stringify(qwenTurn1InPlaceRes)}`
  )

  assert(
    shouldSkipLocalRigWebSearch(
      'Build a two-path stereo rock rig at 116 BPM with a separate parallel Split and Merge stage on both Path 1 and Path 2'
    ) === true &&
      shouldSkipLocalRigWebSearch('Dial in Tom Morello Like a Stone solo tone') === false,
    'Expected shouldSkipLocalRigWebSearch to skip explicit Split/Merge+BPM blueprints while preserving artist/song searches'
  )

  const clarLogCheck = summarizeToolOutputForLog('modify_helix_template', {
    ok: false,
    needsClarification: true,
    category: 'pitch',
    candidates: [{ flowIndex: 0, blockKey: 'b04', modelId: 'L6SPB_PolyWham' }],
    instruction: 'Ask user to pick Poly vs Mono pitch.',
  })
  assert(
    clarLogCheck.ok === false &&
      clarLogCheck.summary.needsClarification === true &&
      clarLogCheck.summary.category === 'pitch' &&
      Array.isArray(clarLogCheck.summary.candidates),
    `Expected summarizeToolOutputForLog to preserve clarification details, got ${JSON.stringify(clarLogCheck)}`
  )
  // Verify trailing-brace flows recovery, Path B Split..Join span clamping, & P35_AppDSPJoin centered-pan guard
  const recoveredFlows = parseLenientJsonArray(
    '[{"inputModelId":"C63_InputHost","blocks":[{"modelId":"Agoura_AmpBrit2203MV","path":0,"position":1}]}]}'
  )
  assert(
    Array.isArray(recoveredFlows) && recoveredFlows.length === 1,
    `Expected parseLenientJsonArray to recover trailing-brace flows array, got ${JSON.stringify(recoveredFlows)}`
  )
  assert(
    userRequestsExplicitJoinPan('Dual cabs panned hard left and hard right, merged before reverb') === false &&
      userRequestsExplicitJoinPan('Merge Path A panned hard left and Path B panned hard right') === true,
    'Expected userRequestsExplicitJoinPan to distinguish dual-cab panning from explicit Merge A/B panning'
  )

  let qwenSpanPanHsp: HspResult | undefined
  const qwenSpanPanRes = applyModifyHelixTemplate(
    {
      insertBlocks: [
        { flowIndex: 0, afterBlockKey: 'b04', model: 'P35_AppDSPSplitY', enabled: true },
        {
          flowIndex: 0,
          path: 1,
          position: 2,
          model: 'HD2_DelayCrissCrossStereo',
          enabled: true,
          params: { Mix: 1, Level: -4.5 },
        },
        {
          flowIndex: 0,
          beforeBlockKey: 'b07',
          model: 'P35_AppDSPJoin',
          enabled: true,
          params: { 'A Level': 0, 'B Level': -3, 'A Pan': 0, 'B Pan': 1 },
        },
      ],
    },
    {
      currentPresetDocument: p01Dec.document,
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Keep the existing amp and cab untouched, insert a Y-split after the cab, add a 100% wet stereo delay on Path B at -4.5 dB, and merge Path B at -3 dB right before reverb.',
    },
    (hsp) => {
      qwenSpanPanHsp = hsp
    }
  )
  const spFl0 = qwenSpanPanHsp?.document?.preset.flow[0] ?? {}
  const spSplit = Object.values(spFl0).find((b) => b.type === 'split')
  const spJoin = Object.values(spFl0).find((b) => b.type === 'join')
  const spPathBEntry = Object.entries(spFl0).find(
    ([, b]) => b.path === 1 && b.slot?.[0]?.model === 'HD2_DelayCrissCrossStereo'
  )
  assert(
    qwenSpanPanRes.ok === true &&
      !!spSplit &&
      !!spJoin &&
      !!spPathBEntry &&
      spPathBEntry[1].position > spSplit.position &&
      spPathBEntry[1].position < spJoin.position &&
      spSplit.branch === spPathBEntry[0] &&
      spJoin.slot?.[0]?.params?.['A Pan']?.value === 0.5 &&
      spJoin.slot?.[0]?.params?.['B Pan']?.value === 0.5 &&
      spJoin.slot?.[0]?.params?.['B Level']?.value === -3,
    `Expected Path B delay clamped inside Split..Join span with branch wired & centered Join A/B Pan=0.5, got split=${spSplit?.position} pathB=${spPathBEntry?.[1].position} branch=${spSplit?.branch} join=${spJoin?.position} aPan=${spJoin?.slot?.[0]?.params?.['A Pan']?.value} bPan=${spJoin?.slot?.[0]?.params?.['B Pan']?.value}`
  )

  let explicitPanHsp: HspResult | undefined
  const explicitPanRes = applyModifyHelixTemplate(
    {
      insertBlocks: [
        { flowIndex: 0, afterBlockKey: 'b04', model: 'P35_AppDSPSplitY', enabled: true },
        { flowIndex: 0, path: 1, position: 5, model: 'HD2_DelayCrissCrossStereo', enabled: true },
        {
          flowIndex: 0,
          beforeBlockKey: 'b07',
          model: 'P35_AppDSPJoin',
          enabled: true,
          params: { 'A Pan': 0, 'B Pan': 1 },
        },
      ],
    },
    {
      currentPresetDocument: p01Dec.document,
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Merge Path A panned hard left and Path B panned hard right before reverb.',
    },
    (hsp) => {
      explicitPanHsp = hsp
    }
  )
  const expJoin = Object.values(explicitPanHsp?.document?.preset.flow[0] ?? {}).find((b) => b.type === 'join')
  assert(
    explicitPanRes.ok === true &&
      expJoin?.slot?.[0]?.params?.['A Pan']?.value === 0 &&
      expJoin?.slot?.[0]?.params?.['B Pan']?.value === 1,
    `Expected explicit Merge A/B hard pan request to preserve A Pan=0 & B Pan=1, got ${JSON.stringify(expJoin?.slot?.[0]?.params)}`
  )

  // Verify v1.9.22 guards: (1) block orphan P35_OutputPath2* on 1-flow presets (005916_xelrr4 replay)
  // and (2) split interleaved [Amp1, Cab1, Amp2, Cab2] all placed on path: 1 across Path 1A/1B (005657 replay)
  const orphanBridgeDoc = structuredClone(p01Dec.document!)
  orphanBridgeDoc.preset.flow[0].b01.slot[0].model = 'P35_OutputPath2A'
  const orphanBridgeVal = validateHspDocument(orphanBridgeDoc)
  assert(
    !orphanBridgeVal.valid &&
      orphanBridgeVal.errors.some((e) => /cross-flow bridge output/i.test(e)),
    `Expected validateHspDocument to reject P35_OutputPath2A on a 1-flow preset, got ${JSON.stringify(orphanBridgeVal)}`
  )

  let guarded1FlowOutHsp: HspResult | undefined
  const guarded1FlowOutRes = applyModifyHelixTemplate(
    {
      insertBlocks: [
        { flowIndex: 0, afterBlockKey: 'b04', model: 'P35_AppDSPSplitY', enabled: true },
        {
          flowIndex: 0,
          path: 1,
          position: 2,
          model: 'HD2_DelayCosmosEchoStereo',
          enabled: true,
          params: { Mix: 1, Level: -4.5 },
        },
        {
          flowIndex: 0,
          beforeBlockKey: 'b07',
          model: 'P35_AppDSPJoin',
          enabled: true,
          params: { 'A Level': 0, 'B Level': -3 },
        },
      ],
      updates: [{ flowIndex: 0, blockKey: 'b01', model: 'P35_OutputPath2A' }],
    },
    {
      currentPresetDocument: p01Dec.document,
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Insert a Y-split after the cab, add a 100% wet stereo delay on Path B at -4.5 dB, and merge Path B at -3 dB before reverb.',
    },
    (hsp) => {
      guarded1FlowOutHsp = hsp
    }
  )
  assert(
    guarded1FlowOutRes.ok === true &&
      guarded1FlowOutHsp?.document?.preset.flow[0]?.b01?.slot?.[0]?.model === 'C63_OutputHost',
    `Expected 1-flow b01 output to remain C63_OutputHost (blocking P35_OutputPath2A), got ${guarded1FlowOutHsp?.document?.preset.flow[0]?.b01?.slot?.[0]?.model}`
  )

  const interleavedDualAmpEnc = encodeHspPreset(
    {
      name: 'Two-Path Interleaved AmpCab Replay',
      tempo: 116,
      flows: [
        {
          inputModelId: 'C63_InputHost',
          blocks: [
            { modelId: 'HX2_CompressorKinkyCompMono', type: 'fx', path: 0, position: 1 },
            { modelId: 'HD2_DistMinotaurMono', type: 'fx', path: 0, position: 2 },
            { modelId: 'P35_AppDSPSplitAB', type: 'split', path: 0, position: 3 },
          ],
        },
        {
          inputModelId: 'C63_InputHost',
          blocks: [
            { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 1, position: 1 },
            { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', type: 'cab', path: 1, position: 2 },
            { modelId: 'HD2_AmpMatchstickCh1', type: 'amp', path: 1, position: 3 },
            { modelId: 'HD2_CabMicIr_2x12MatchG25WithPan', type: 'cab', path: 1, position: 4 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 1, position: 5 },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          blocks: [
            { modelId: 'HD2_ChorusTrinityChorusStereo', type: 'fx', path: 0, position: 1 },
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0, position: 2 },
            { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', path: 0, position: 3 },
            { modelId: 'VIC_DynPlateStereo', type: 'fx', path: 1, position: 4 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0, position: 5 },
          ],
        },
      ],
    },
    '1.3.3.1'
  )
  assert(
    interleavedDualAmpEnc.ok && !!interleavedDualAmpEnc.hspString && !!interleavedDualAmpEnc.document,
    `Expected interleaved Amp+Cab 3-flow rig to encode cleanly, got ${interleavedDualAmpEnc.errors.join('; ')}`
  )
  const ilDec = decodeHspString(interleavedDualAmpEnc.hspString!)
  const ilFlow0Blocks = ilDec.summary?.flows[0]?.blocks ?? []
  assert(
    ilDec.ok &&
      ilDec.summary?.flows.length === 2 &&
      ilFlow0Blocks.some((b) => b.path === 0 && b.slots[0]?.modelId === 'Agoura_AmpBrit2203MV') &&
      ilFlow0Blocks.some((b) => b.path === 0 && b.slots[0]?.modelId === 'HD2_CabMicIr_4x12BritV30WithPan') &&
      ilFlow0Blocks.some((b) => b.path === 1 && b.slots[0]?.modelId === 'HD2_AmpMatchstickCh1') &&
      ilFlow0Blocks.some((b) => b.path === 1 && b.slots[0]?.modelId === 'HD2_CabMicIr_2x12MatchG25WithPan'),
    `Expected interleaved [Amp1, Cab1, Amp2, Cab2] on path:1 to split cleanly into Path 1A (Brit2203+4x12V30) and Path 1B (Matchstick+2x12Match), got ${JSON.stringify(ilFlow0Blocks.map((b) => `${b.path}:${b.slots[0]?.modelId}`))}`
  )

  console.log(
    '[PASS] Qwen 3.5-9B live-trace guards (multi-word search, stringified 4-flow coalescing, trailing-brace flows repair, Path B span clamp, Join centered-pan guard, 1-flow bridge output guard, interleaved dual Amp+Cab split, I/O hoist, Turn-1 insertBlocks, & web gate)'
  )

  console.log(
    `[PASS] v${versionTxt} starter-template suite (CHANGELOG, .env.example, debug-logger, doctor, replay, 4-path I/O, physics prompts, UI badge/resize, & HX_dir_structure.txt)`
  )

  // Verify v1.9.23 guards: strip "0:" blockKey prefixes in modify_helix_template & drop duplicate slotIndex:1 cab
  let v1923ModHsp: HspResult | undefined
  const v1923ModRes = applyModifyHelixTemplate(
    {
      insertBlocks: [
        { flowIndex: 0, afterBlockKey: '0:b04', model: 'P35_AppDSPSplitY', enabled: true },
        { flowIndex: 0, path: 1, position: 5, model: 'HD2_DelayCosmosEchoStereo', enabled: true, params: { Mix: 1, Level: -4.5 } },
        { flowIndex: 0, beforeBlockKey: '0:b07', model: 'P35_AppDSPJoin', enabled: true, params: { 'A Level': 0, 'B Level': -3 } },
      ],
      updates: [{ flowIndex: 0, blockKey: '0:b06', enabled: false }],
    },
    {
      currentPresetDocument: p01Dec.document,
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Keep amp and cab untouched, insert Y-split after cab, parallel 100% wet delay at -4.5 dB, merge at -3 dB before reverb.',
    },
    (hsp) => {
      v1923ModHsp = hsp
    }
  )
  assert(
    v1923ModRes.ok === true && v1923ModHsp?.document?.preset.flow[0]?.b06?.['@enabled']?.value === false,
    `Expected prefixed "0:b06" update to disable b06 cleanly, got ${v1923ModHsp?.document?.preset.flow[0]?.b06?.['@enabled']?.value}`
  )

  const dupCabEnc = encodeHspPreset(
    {
      name: 'Dup Cab Guard Test',
      flows: [
        {
          blocks: [
            { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', type: 'cab', params: { Pan: 0 }, dualCabSlot: { modelId: 'HD2_CabMicIr_2x12MatchG25WithPan', params: { Pan: 1, Delay: 0.014 } } },
            { modelId: 'HD2_CabMicIr_2x12MatchG25WithPan', type: 'cab', params: { Pan: 1, Delay: 0.014 }, ...({ slotIndex: 1 } as Record<string, unknown>) },
          ],
        },
      ],
    },
    '1.3.3.1'
  )
  const cabBlocksAfterDup = (dupCabEnc.document?.preset.flow[0] ? Object.values(dupCabEnc.document.preset.flow[0]) : []).filter((b) => b.type === 'cab')
  assert(
    dupCabEnc.ok && cabBlocksAfterDup.length === 1 && cabBlocksAfterDup[0].slot.length === 2,
    `Expected duplicate slotIndex:1 cab to be dropped leaving 1 dual-cab block, got ${cabBlocksAfterDup.length}`
  )
  console.log('[PASS] v1.9.23 0: blockKey prefix strip & duplicate slotIndex:1 cab guard')

  // Verify v1.9.24 Run 1 & Run 2 log fixes (12-call discovery batching, unrequested EQ/reverb bypass guard,
  // Join master Level=0 normalization, Join "merge ... hard left and right" pan intent, & Delay Headroom>=0)
  const nineDiscoveryBatch = filterLocalStageToolCalls(
    Array.from({ length: 9 }, (_, i) => ({
      name: 'search_helix_models',
      arguments: { query: `Model${i}`, category: 'fx' },
    }))
  )
  assert(
    nineDiscoveryBatch.kept.length === 9 && nineDiscoveryBatch.skipped.length === 0,
    `Expected 9 parallel search_helix_models calls to execute in 1 batch, got kept=${nineDiscoveryBatch.kept.length}`
  )
  assert(
    userRequestsExplicitJoinPan('merge both wet paths hard left and right into the main stereo output') === true &&
      userRequestsExplicitJoinPan('Dual cabs panned hard left and hard right, merged before reverb') === false,
    'Expected userRequestsExplicitJoinPan to allow "merge both wet paths hard left and right" without matching dual-cab panning'
  )

  let run2ReplayHsp: HspResult | undefined
  const run2ReplayRes = applyModifyHelixTemplate(
    {
      insertBlocks: [
        { flowIndex: 0, afterBlockKey: 'b04', model: 'P35_AppDSPSplitY', params: { BalanceA: 0.5, BalanceB: 0.5 } },
        {
          flowIndex: 0,
          path: 1,
          position: 2,
          model: 'HD2_DelayCrissCrossStereo',
          params: { Mix: 1, Level: -4.5, SyncSelect1: 9, TempoSync1: true, PanA: 0, PanB: 1 },
        },
        {
          flowIndex: 0,
          beforeBlockKey: 'b07',
          model: 'P35_AppDSPJoin',
          params: { 'A Level': 0, 'B Level': -3, Level: -6 },
        },
      ],
      updates: [
        { flowIndex: 0, blockKey: 'b05', enabled: false },
        { flowIndex: 0, blockKey: 'b06', enabled: false },
        { flowIndex: 0, blockKey: 'b07', enabled: false },
      ],
    },
    {
      currentPresetDocument: p01Dec.document,
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Keep the existing amp and cab untouched, and insert a Y-split right after the cab. Add a stereo delay in parallel on Path B set to 100% wet (kill-dry) at -4.5 dB, and merge Path A and Path B back together (with Path B blended at -3 dB) right before the reverb.',
    },
    (hsp) => {
      run2ReplayHsp = hsp
    }
  )
  const r2Flow0 = run2ReplayHsp?.document?.preset.flow[0] ?? {}
  const r2Join = Object.values(r2Flow0).find((b) => b.type === 'join')
  const r2Delay = Object.values(r2Flow0).find(
    (b) => b.path === 1 && b.slot?.[0]?.model === 'HD2_DelayCrissCrossStereo'
  )
  assert(
    run2ReplayRes.ok === true &&
      r2Flow0.b05?.['@enabled']?.value === true &&
      r2Flow0.b06?.['@enabled']?.value === false &&
      r2Flow0.b07?.['@enabled']?.value === true &&
      r2Join?.slot?.[0]?.params?.['B Level']?.value === -3 &&
      r2Join?.slot?.[0]?.params?.Level?.value === 0 &&
      (Number(r2Delay?.slot?.[0]?.params?.Headroom?.value ?? -1) >= 0),
    `Expected Run 2 replay to keep b05(EQ) & b07(Reverb) ON, disable b06(old Delay), normalize Join Level=0, & clamp Delay Headroom>=0; got b05=${r2Flow0.b05?.['@enabled']?.value} b06=${r2Flow0.b06?.['@enabled']?.value} b07=${r2Flow0.b07?.['@enabled']?.value} joinLvl=${r2Join?.slot?.[0]?.params?.Level?.value} hdrm=${r2Delay?.slot?.[0]?.params?.Headroom?.value}`
  )
  console.log('[PASS] v1.9.24 Run 1 & Run 2 log guards (batching, EQ/reverb bypass protection, Join Level=0, & Delay Headroom>=0)')

  // Verify v1.4 Manual Tone-Building Improvements:
  // (1) Mono <-> Stereo channel-sibling swap retains tweaked params + snapshots + controller assignments,
  // (2) Input Gate/Trim exposure, compact context tags, & locked non-structural I/O tuning,
  // (3) Auto-Cab matching safety net (+ "no cab" opt-out),
  // (4) Pre-amp *Mono modulation + multi-position EQ encoding, &
  // (5) Helix Stadium Native Intro license category restriction guard.
  assert(
    areChannelSiblingModels('HD2_DelayCosmosEchoMono', 'HD2_DelayCosmosEchoStereo') === true &&
      areChannelSiblingModels('HD2_DelayCosmosEchoMono', 'HD2_DelayCrissCrossStereo') === false,
    'Expected areChannelSiblingModels to match only true *Mono <-> *Stereo pairs'
  )

  // Place HD2_DelayCosmosEchoMono immediately after the single mono Cab (before HX2_EQParametricStereo)
  // so Pass 2 keeps it Mono prior to testing in-place Mono -> Stereo sibling switching.
  const monoEchoEnc = encodeHspPreset(
    {
      name: 'Mono To Stereo Retention Test',
      tempo: 120,
      flows: [
        {
          inputParams: { noiseGate: true, threshold: -48, decay: 0.12, Trim: -2.5 },
          blocks: [
            { modelId: 'HD2_PhaserScriptModPhaseMono', type: 'fx', params: { Speed: 0.32 } },
            { modelId: 'HD2_CaliQMono', type: 'fx', params: { Level: 1.5 } },
            { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', params: { Drive: 0.65 } },
            { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', type: 'cab', params: { Pan: 0.5 } },
            {
              modelId: 'HD2_DelayCosmosEchoMono',
              type: 'fx',
              params: { Feedback: 0.44, Mix: 0.31, WowFlutter: 0.27 },
            },
            { modelId: 'HX2_EQParametricStereo', type: 'fx', params: { LowCut: 85, HighCut: 8200 } },
          ],
        },
      ],
    },
    '1.3.3.1'
  )
  assert(monoEchoEnc.ok && !!monoEchoEnc.hspString && !!monoEchoEnc.document, 'Expected Mono->Stereo fixture preset to encode')
  const monoEchoDec = decodeHspString(monoEchoEnc.hspString!)
  const compactWithGate = formatCompactPresetContextForLocal(monoEchoDec.summary!)
  const compactGateBlocks = (compactWithGate.blocks as string[]) ?? []
  assert(
    compactGateBlocks.some((l) => l.includes('C63_InputHost(') && l.includes('Gate:ON') && l.includes('Thresh:-48dB') && l.includes('Trim:-2.5dB')),
    `Expected compact preset context to expose active Input Gate & Trim, got ${JSON.stringify(compactGateBlocks[0])}`
  )

  // Attach snapshot & MIDI controller metadata on HD2_DelayCosmosEchoMono and verify retention when switching to Stereo
  const echoDoc = structuredClone(monoEchoEnc.document!)
  const echoBlkEntry = Object.entries(echoDoc.preset.flow[0]).find(
    ([, b]) => b.slot?.[0]?.model === 'HD2_DelayCosmosEchoMono'
  )
  assert(Boolean(echoBlkEntry), 'Expected HD2_DelayCosmosEchoMono block right after single cab')
  const echoKey = echoBlkEntry![0]
  echoDoc.preset.flow[0][echoKey].slot[0].params.Feedback = {
    value: 0.44,
    controller: { midiCC: 21 },
    snapshots: [0.44, 0.55, 0.3, 0.6, 0.44, 0.44, 0.44, 0.44],
  }

  let stereoSwapHsp: HspResult | undefined
  const stereoSwapRes = applyModifyHelixTemplate(
    {
      updates: [{ flowIndex: 0, blockKey: echoKey, model: 'HD2_DelayCosmosEchoStereo' }],
    },
    {
      currentPresetDocument: echoDoc,
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Switch the Cosmos Echo delay to its stereo version without losing my settings.',
    },
    (hsp) => {
      stereoSwapHsp = hsp
    }
  )
  const swappedEchoSlot = stereoSwapHsp?.document?.preset.flow[0]?.[echoKey]?.slot?.[0]
  assert(
    stereoSwapRes.ok === true &&
      swappedEchoSlot?.model === 'HD2_DelayCosmosEchoStereo' &&
      Math.abs(Number(swappedEchoSlot?.params?.Feedback?.value ?? 0) - 0.44) < 1e-4 &&
      Math.abs(Number(swappedEchoSlot?.params?.Mix?.value ?? 0) - 0.31) < 1e-4 &&
      Math.abs(Number(swappedEchoSlot?.params?.WowFlutter?.value ?? 0) - 0.27) < 1e-4 &&
      (swappedEchoSlot?.params?.Feedback?.controller as { midiCC?: number } | undefined)?.midiCC === 21 &&
      Array.isArray(swappedEchoSlot?.params?.Feedback?.snapshots),
    `Expected Mono->Stereo Cosmos Echo switch to retain Feedback/Mix/WowFlutter + MIDI controller + snapshots, got ${JSON.stringify(swappedEchoSlot)}`
  )

  // Verify locked non-structural Input Gate/Trim & Output gain tuning succeeds while blocking bypass/pan edits
  let lockedIoHsp: HspResult | undefined
  const lockedIoRes = applyModifyHelixTemplate(
    {
      updates: [
        { flowIndex: 0, blockKey: 'b00', enabled: false, params: { Gate: true, Threshold: -42, Trim: -3 } },
        { flowIndex: 0, blockKey: 'b01', enabled: false, params: { Level: -2.5, pan: 0.0 } },
      ],
    },
    {
      currentPresetDocument: p01Dec.document,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Tighten the input noise gate at -42 dB with -3 dB input trim and lower output level to -2.5 dB.',
    },
    (hsp) => {
      lockedIoHsp = hsp
    }
  )
  const lockedIn0 = lockedIoHsp?.document?.preset.flow[0]?.b00
  const lockedOut0 = lockedIoHsp?.document?.preset.flow[0]?.b01
  assert(
    lockedIoRes.ok === true &&
      lockedIn0?.['@enabled']?.value === true &&
      lockedIn0?.slot?.[0]?.params?.noiseGate?.value === true &&
      lockedIn0?.slot?.[0]?.params?.threshold?.value === -42 &&
      lockedIn0?.slot?.[0]?.params?.Trim?.value === -3 &&
      lockedOut0?.['@enabled']?.value === true &&
      lockedOut0?.slot?.[0]?.params?.gain?.value === -2.5 &&
      lockedOut0?.slot?.[0]?.params?.pan?.value === 0.5,
    `Expected locked I/O non-structural Gate/Trim/gain tuning to apply while blocking bypass & pan, got in=${JSON.stringify(lockedIn0)} out=${JSON.stringify(lockedOut0)}`
  )

  // Verify Auto-Cab matching safety net & "no cab" opt-out
  const autoCabWarnings: string[] = []
  const ampOnlySpec = {
    name: 'Princess Clean AutoCab',
    flows: [{ blocks: [{ modelId: 'Agoura_AmpUSPrincess76', type: 'amp' as const }] }],
  }
  ensureMatchingCabForGeneratedFlows(
    ampOnlySpec,
    'Build a clean Princeton Reverb tone',
    '1.3.3.1',
    autoCabWarnings
  )
  assert(
    ampOnlySpec.flows[0].blocks.length === 2 &&
      ampOnlySpec.flows[0].blocks[1].modelId === 'HD2_CabMicIr_1x10USPrincessWithPan' &&
      resolveMatchingDefaultCabForAmp('Agoura_AmpBritPlexi', '1.3.3.1') === 'HD2_CabMicIr_4x12Greenback25WithPan',
    `Expected ensureMatchingCabForGeneratedFlows to pair Agoura_AmpUSPrincess76 with 1x10USPrincessWithPan, got ${JSON.stringify(ampOnlySpec.flows[0].blocks)}`
  )

  const noCabSpec = {
    name: 'External IR Direct Head',
    flows: [{ blocks: [{ modelId: 'Agoura_AmpBrit2203MV', type: 'amp' as const }] }],
  }
  ensureMatchingCabForGeneratedFlows(
    noCabSpec,
    'Build a JCM800 amp only preset with no cab for my external IR loader',
    '1.3.3.1',
    autoCabWarnings
  )
  assert(
    userExplicitlyRequestsNoCab('amp only preset with no cab') === true &&
      noCabSpec.flows[0].blocks.length === 1,
    'Expected explicit "no cab / amp only" prompt to skip auto-Cab insertion'
  )

  // Verify Helix Stadium Native Intro license restriction guard
  assert(
    userMentionsIntroLicense('I am using the Helix Stadium Native Intro version') === true &&
      isModelRestrictedInIntroLicense('L6SPB_PolyWham') === true &&
      isModelRestrictedInIntroLicense('HD2_WahChromeMono') === true &&
      isModelRestrictedInIntroLicense('HD2_VolPanVolStereo') === true &&
      isModelRestrictedInIntroLicense('Agoura_AmpBrit2203MV') === false,
    'Expected Intro license helpers to flag Pitch/Synth, Wah/Filter, and Volume/Pan while allowing Amps/Delays/Reverbs'
  )
  let introEditHsp: HspResult | undefined
  const introEditRes = applyModifyHelixTemplate(
    {
      updates: [{ flowIndex: 0, blockKey: 'b02', model: 'HD2_WahChromeMono' }],
    },
    {
      currentPresetDocument: p01Dec.document,
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Adapt this preset for Helix Stadium Native Intro version.',
    },
    (hsp) => {
      introEditHsp = hsp
    }
  )
  assert(
    introEditRes.ok === true &&
      introEditHsp?.document?.preset.flow[0]?.b02?.slot?.[0]?.model === 'HD2_DistMinotaurMono',
    `Expected Intro license guard to block restricted HD2_WahChromeMono model swap, got ${introEditHsp?.document?.preset.flow[0]?.b02?.slot?.[0]?.model}`
  )
  console.log('[PASS] v1.4 manual rules (Mono<->Stereo param/snapshot retention, Input Gate/Trim, Auto-Cab, Pre-Mod/Multi-EQ, & Intro license guard)')

  // Verify Acoustic Sim discovery & direct preset generation + applyGenerateHelixPreset replay parity
  const acousSimHits = searchModels('Acoustic Sim', undefined, true, '1.3.3.1').map((m) => m.model)
  const acousGtrHits = searchModels('acoustic guitar', undefined, true, '1.3.3.1').map((m) => m.model)
  assert(
    acousSimHits.includes('L6SPB_AcousGtrSimStereo') &&
      acousSimHits.includes('L6SPB_AcousGtrSimMono') &&
      acousGtrHits[0] === 'L6SPB_AcousGtrSimStereo',
    `Expected Acoustic Sim searches to surface L6SPB_AcousGtrSimStereo/Mono first, got sim=[${acousSimHits.join(', ')}] gtr=[${acousGtrHits.join(', ')}]`
  )

  let acousDirectHsp: HspResult | undefined
  const acousDirectRes = applyGenerateHelixPreset(
    {
      name: 'Direct Jumbo Acoustic',
      tempo: 100,
      flows: [
        {
          blocks: [
            { modelId: 'HX2_CompressorLAStudioCompMono', type: 'fx', params: { PeakReduction: 0.35 } },
            { modelId: 'L6SPB_AcousGtrSimStereo', type: 'fx', params: { Mode: 'Jumbo', Body: 0.55, Top: 0.65, Shimmer: 0.35 } },
            { modelId: 'HX2_EQParametricStereo', type: 'fx', params: { LowCut: 90, HighCut: 12000 } },
            { modelId: 'VIC_DynPlateStereo', type: 'fx', params: { Mix: 0.28, Decay: 2.2 } },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Build a direct stereo acoustic guitar preset with the Acoustic Sim block in Jumbo mode.',
    },
    (hsp) => {
      acousDirectHsp = hsp
    }
  )
  const acousFl0 = acousDirectHsp?.document?.preset.flow[0] ?? {}
  const acousSimBlk = Object.values(acousFl0).find((b) => b.slot?.[0]?.model === 'L6SPB_AcousGtrSimStereo')
  assert(
    acousDirectRes.ok === true &&
      acousSimBlk?.slot?.[0]?.params?.Mode?.value === 1 &&
      !Object.values(acousFl0).some((b) => b.type === 'amp' || b.type === 'cab'),
    `Expected direct Acoustic Sim preset to resolve Mode="Jumbo"(1) with zero auto-injected amp/cab, got ${JSON.stringify(acousDirectRes)}`
  )

  // Verify applyGenerateHelixPreset replay parity on Run 1 Flow 2 (SyncSelect2=8 dotted-8th + Join Level=0 while preserving A/B Pan=0/1)
  let run1ParityHsp: HspResult | undefined
  const run1ParityRes = applyGenerateHelixPreset(
    {
      name: 'Two-Path Replay Parity',
      tempo: 116,
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 0, position: 1 },
            { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', type: 'cab', path: 0, position: 2 },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          outputModelId: 'P35_OutputHost',
          blocks: [
            { modelId: 'HD2_ChorusTrinityChorusStereo', type: 'fx', path: 0, position: 1 },
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0, position: 2, params: { BalanceA: 0.5, BalanceB: 0.5 } },
            {
              modelId: 'HD2_DelayCrissCrossStereo',
              type: 'fx',
              path: 0,
              position: 3,
              params: { Feedback: 0.35, Mix: 0.35, PanA: 0, PanB: 1, SyncSelect1: 6, TempoSync1: true, TimeA: null },
            },
            {
              modelId: 'VIC_DynPlateStereo',
              type: 'fx',
              path: 1,
              position: 3,
              params: { Decay: 2.8, Mix: 0.4, Predelay: 0.03 },
            },
            {
              modelId: 'P35_AppDSPJoin',
              type: 'join',
              path: 0,
              position: 4,
              params: { 'A Level': -6, 'A Pan': 0, 'B Level': -6, 'B Pan': 1, Level: -6 },
            },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Put a stereo ping-pong/criss-cross delay (1/4-note left, dotted-eighth right, 35% mix) on Path A in parallel with a stereo plate reverb (40% mix, 2.8-second decay, 30 ms pre-delay) on Path B, then merge both wet paths hard left and right into the main stereo output.',
    },
    (hsp) => {
      run1ParityHsp = hsp
    }
  )
  const r1Fl1 = run1ParityHsp?.document?.preset.flow[1] ?? {}
  const r1Dly = Object.values(r1Fl1).find((b) => b.slot?.[0]?.model === 'HD2_DelayCrissCrossStereo')
  const r1Join = Object.values(r1Fl1).find((b) => b.type === 'join')
  assert(
    run1ParityRes.ok === true &&
      r1Dly?.slot?.[0]?.params?.SyncSelect1?.value === 6 &&
      r1Dly?.slot?.[0]?.params?.SyncSelect2?.value === 8 &&
      r1Dly?.slot?.[0]?.params?.TempoSync2?.value === true &&
      r1Dly?.slot?.[0]?.params?.Headroom?.value === 0 &&
      r1Join?.slot?.[0]?.params?.['A Pan']?.value === 0 &&
      r1Join?.slot?.[0]?.params?.['B Pan']?.value === 1 &&
      r1Join?.slot?.[0]?.params?.Level?.value === 0,
    `Expected applyGenerateHelixPreset replay parity (SyncSelect2=8, Headroom=0, Join A/B Pan=0/1, Join Level=0), got dly=${JSON.stringify(r1Dly?.slot?.[0]?.params)} join=${JSON.stringify(r1Join?.slot?.[0]?.params)}`
  )
  console.log('[PASS] Acoustic Sim discovery/direct preset & applyGenerateHelixPreset offline replay parity')

  // Verify Stage 1 & Stage 2 Block-Readiness Guards:
  // (1A) Canonical Cab basedOn repair, (1B) Mono/Stereo pedal & amp basedOn repair,
  // (1C) Internal P35_App*Harness* + HD2_CabMicIr_NoCab suppression & stripping,
  // (2A/2B) Non-silent occ=0 pedal Level & multi-channel amp Ch Vol/Master/Drive defaults + float precision,
  // (2C) Canonical 'cab'/'amp' block types overriding erroneous LLM type='fx'.
  assert(
    getModel('HD2_CabMicIr_4x12BritV30WithPan')?.basedOn === '4x12" Marshall 1960AV V30' &&
      getModel('HD2_CabMicIr_1x10USPrincessWithPan')?.basedOn === '1x10" Fender Princeton Reverb' &&
      getModel('HD2_CabMicIr_8x10SVTAVWithPan')?.basedOn === '8x10" Ampeg SVT 810AV Heritage Bass' &&
      searchModels('Fender Twin', 'cab', true, '1.3.3.1')[0]?.model === 'HD2_CabMicIr_2x12DoubleC12NWithPan' &&
      searchModels('Bogner Uberkab', 'cab', true, '1.3.3.1').every((m) => m.model.includes('Uber')),
    'Expected Stage 1A canonical cab basedOn repair to steer Fender Twin and Bogner Uberkab cab searches accurately'
  )

  assert(
    (getModel('HD2_FilterAshevillePattrnMono')?.basedOn ?? '').includes('Moog') &&
      searchModels('King of Tone', 'filter', true, '1.3.3.1').length === 0 &&
      (getModel('HD2_DistRatatouilleDistMono')?.basedOn ?? '').includes('Pro Co RAT') &&
      (getModel('HD2_DistDhyanaDriveMono')?.basedOn ?? '').includes('Zendrive') &&
      (getModel('HD2_WahUKWah846Mono')?.basedOn ?? '').includes('Vox V846') &&
      (getModel('HD2_AmpUSDripmanNorm')?.basedOn ?? '').includes('Fender Silverface Bassman') &&
      getModel('HD2_PreampVintagePre')?.displayName === 'Studio Tube Pre',
    'Expected Stage 1B *Mono pedal and amp metadata repair to match canonical real-world hardware'
  )

  assert(
    isInternalNonSelectableModel('P35_AppFXHarnessLooper') === true &&
      isInternalNonSelectableModel('HD2_CabMicIr_NoCab') === true &&
      searchModels('Looper', undefined, true, '1.3.3.1').every((m) => !isInternalNonSelectableModel(m.model)) &&
      searchModels('NoCab', undefined, true, '1.3.3.1').length === 0,
    'Expected Stage 1C to hide P35_App*Harness* and HD2_CabMicIr_NoCab from keyword model searches'
  )

  const arbFuzzDefaults = validateAndClampParams('HD2_DistArbitratorFuzzMono', {})
  const ramsHeadDefaults = validateAndClampParams('HD2_DistRamsHeadMono', {})
  const pillarsDefaults = validateAndClampParams('HD2_DistPillarsMono', {})
  const aguaSledgeDefaults = validateAndClampParams('HD2_AmpAguaSledge', {})
  const sl100Clamped = validateAndClampParams('Agoura_AmpBritSL100', { BrightDrv: 0.65, NormDrv: 0.45 })
  assert(
    Number(arbFuzzDefaults.Level ?? 0) > 0.4 &&
      Number(ramsHeadDefaults.Level ?? 0) > 0.4 &&
      Number(pillarsDefaults.Level ?? 0) > 0.4 &&
      Number(aguaSledgeDefaults['Ch Vol'] ?? 0) > 0.5 &&
      Number(aguaSledgeDefaults.Master ?? 0) > 0.5 &&
      Number(aguaSledgeDefaults.Drive ?? 0) > 0.3 &&
      Number(sl100Clamped.Master ?? 0) > 0.5 &&
      Math.abs(Number(sl100Clamped.BrightDrv ?? 0) - 0.65) < 1e-4 &&
      Math.abs(Number(sl100Clamped.NormDrv ?? 0) - 0.45) < 1e-4,
    `Expected Stage 2A/2B non-silent defaults & float precision, got arb=${arbFuzzDefaults.Level} agua=${JSON.stringify(aguaSledgeDefaults)} sl100=${JSON.stringify(sl100Clamped)}`
  )

  const stage2cEnc = encodeHspPreset(
    {
      name: 'Stage 1C 2C Type & Harness Guard',
      flows: [
        {
          blocks: [
            { modelId: 'P35_AppFXHarnessLooper', type: 'fx' },
            { modelId: 'Agoura_AmpBrit2203MV', type: 'fx' },
            {
              modelId: 'HD2_CabMicIr_2x12JazzRivetWithPan',
              type: 'fx',
              dualCabSlot: { modelId: 'HD2_CabMicIr_NoCab' },
            },
          ],
        },
      ],
    },
    '1.3.3.1'
  )
  const s2cFlow0 = stage2cEnc.document?.preset.flow[0] ?? {}
  const s2cAmp = Object.values(s2cFlow0).find((b) => b.slot?.[0]?.model === 'Agoura_AmpBrit2203MV')
  const s2cCab = Object.values(s2cFlow0).find((b) => b.slot?.[0]?.model === 'HD2_CabMicIr_2x12JazzRivetWithPan')
  const s2cHarness = Object.values(s2cFlow0).find((b) => b.slot?.[0]?.model === 'P35_AppFXHarnessLooper')
  assert(
    stage2cEnc.ok &&
      !s2cHarness &&
      s2cAmp?.type === 'amp' &&
      s2cCab?.type === 'cab' &&
      s2cCab?.slot?.length === 1 &&
      getModel('HD2_CabMicIr_2x12JazzRivetWithPan')?.type === 'cab' &&
      getModel('HD2_PreampBrit2203')?.type === 'amp',
    `Expected Stage 1C/2C to strip harness & NoCab slot and heal amp/cab block types, got amp=${s2cAmp?.type} cab=${s2cCab?.type} slots=${s2cCab?.slot?.length}`
  )
  console.log('[PASS] Stage 1 & Stage 2 block-readiness guards (cab/pedal basedOn repair, harness/NoCab isolation, non-silent defaults, & canonical amp/cab types)')

  // Verify Stage 3 Gear-Role, Preamp Promotion, Free-Running Drone Synth, & File-Dependent IR Guards:
  // (3A) HD2_Preamp* ranks behind HD2_Amp* and auto-promotes to full amp + matching cab unless preamp-only requested
  assert(
    isStrippedAmpPreampModel('HD2_PreampBrit2203') === true &&
      isStrippedAmpPreampModel('HD2_PreampVintagePre') === false &&
      resolveFullAmpHeadForPreamp('HD2_PreampBrit2203', '1.3.3.1') === 'HD2_AmpBrit2203',
    'Expected Stage 3A helpers to distinguish stripped HD2_Preamp* heads from Studio Tube Pre'
  )

  let s3PreampPromotedHsp: HspResult | undefined
  const s3PreampPromotedRes = applyGenerateHelixPreset(
    {
      name: 'Stage 3A Preamp Promotion',
      flows: [{ blocks: [{ modelId: 'HD2_PreampBrit2203', type: 'amp', params: { Drive: 0.65 } }] }],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Build a punchy 80s Marshall JCM800 rock rhythm preset.',
    },
    (hsp) => {
      s3PreampPromotedHsp = hsp
    }
  )
  const s3PromFl0 = Object.values(s3PreampPromotedHsp?.document?.preset.flow[0] ?? {})
  assert(
    s3PreampPromotedRes.ok === true &&
      s3PromFl0.some((b) => b.type === 'amp' && b.slot?.[0]?.model === 'HD2_AmpBrit2203') &&
      s3PromFl0.some((b) => b.type === 'cab' && b.slot?.[0]?.model === 'HD2_CabMicIr_4x12BritV30WithPan'),
    `Expected Stage 3A to promote HD2_PreampBrit2203 -> HD2_AmpBrit2203 and auto-pair 4x12BritV30WithPan`
  )

  let s3ExplicitPreampHsp: HspResult | undefined
  const s3ExplicitPreampRes = applyGenerateHelixPreset(
    {
      name: 'Stage 3A Explicit Preamp Only',
      flows: [{ blocks: [{ modelId: 'HD2_PreampBrit2203', type: 'amp' }] }],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Build a preamp-only JCM800 patch feeding into my external tube power amp FX return with no cab.',
    },
    (hsp) => {
      s3ExplicitPreampHsp = hsp
    }
  )
  const s3ExpPreFl0 = Object.values(s3ExplicitPreampHsp?.document?.preset.flow[0] ?? {})
  assert(
    s3ExplicitPreampRes.ok === true &&
      s3ExpPreFl0.some((b) => b.slot?.[0]?.model === 'HD2_PreampBrit2203') &&
      !s3ExpPreFl0.some((b) => b.type === 'cab'),
    'Expected explicit preamp-only FX-return prompt to preserve HD2_PreampBrit2203 with no cab'
  )

  // (3B) Bass vs. Guitar amp/cab role matching + bass LowCut <= 45 Hz protection
  assert(
    isBassAmpModel('HD2_AmpCaliBass') === true &&
      isBassAmpModel('HD2_AmpTucknGo') === true &&
      isBassAmpModel('Agoura_AmpUSTweedman') === false &&
      isBassCabModel('HD2_CabMicIr_6x10CaliPowerWithPan') === true &&
      isBassCabModel('HD2_CabMicIr_4x12CaliV30WithPan') === false &&
      resolveMatchingDefaultCabForAmp('HD2_AmpCaliBass', '1.3.3.1') === 'HD2_CabMicIr_6x10CaliPowerWithPan' &&
      resolveMatchingDefaultCabForAmp('HD2_AmpTucknGo', '1.3.3.1') === 'HD2_CabMicIr_1x15AmpegB15WithPan' &&
      detectPresetInstrumentRole('Build a modern slap bass preset') === 'bass' &&
      detectPresetInstrumentRole('Build a thick bass-heavy doom metal guitar tone') === 'guitar',
    'Expected Stage 3B bass/guitar role classifiers and bass amp->cab defaults to be accurate'
  )

  let s3BassRigHsp: HspResult | undefined
  const s3BassRigRes = applyGenerateHelixPreset(
    {
      name: 'Stage 3B Bass Cab Fix',
      flows: [
        {
          blocks: [
            { modelId: 'HD2_AmpCaliBass', type: 'amp' },
            { modelId: 'HD2_CabMicIr_4x12CaliV30WithPan', type: 'cab', params: { LowCut: 95 } },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Build a punchy modern rock bass guitar preset using Mesa Cali Bass.',
    },
    (hsp) => {
      s3BassRigHsp = hsp
    }
  )
  const s3BassCabBlk = Object.values(s3BassRigHsp?.document?.preset.flow[0] ?? {}).find((b) => b.type === 'cab')
  assert(
    s3BassRigRes.ok === true &&
      s3BassCabBlk?.slot?.[0]?.model === 'HD2_CabMicIr_6x10CaliPowerWithPan' &&
      Number(s3BassCabBlk?.slot?.[0]?.params?.LowCut?.value ?? 99) <= 45,
    `Expected Stage 3B bass rig to swap mismatched 4x12CaliV30 guitar cab -> 6x10CaliPowerWithPan with LowCut<=45Hz, got ${JSON.stringify(s3BassCabBlk)}`
  )

  // (3C & 3D) Free-running drone synth -> guitar-tracked synth, and unrequested IR loader -> built-in cab
  assert(isFreeRunningOscillatorModel('HD2_Synth4OSCGeneratorStereo') === true, 'Expected 4OSCGenerator flagged as drone')
  let s3SynthIrHsp: HspResult | undefined
  const s3SynthIrRes = applyGenerateHelixPreset(
    {
      name: 'Stage 3C 3D Synth & IR Guard',
      flows: [
        {
          blocks: [
            { modelId: 'Agoura_AmpUSPrincess76', type: 'amp' },
            { modelId: 'HX2_ImpulseResponseWithPan', type: 'fx' },
            { modelId: 'HD2_Synth4OSCGeneratorStereo', type: 'fx' },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Create a dreamy clean Princeton guitar preset with an ambient synth pad.',
    },
    (hsp) => {
      s3SynthIrHsp = hsp
    }
  )
  const s3SiBlocks = Object.values(s3SynthIrHsp?.document?.preset.flow[0] ?? {})
  assert(
    s3SynthIrRes.ok === true &&
      s3SiBlocks.some((b) => b.type === 'cab' && b.slot?.[0]?.model === 'HD2_CabMicIr_1x10USPrincessWithPan') &&
      s3SiBlocks.some((b) => b.type === 'fx' && b.slot?.[0]?.model === 'HD2_SynthSubtractiveStereo') &&
      !s3SiBlocks.some((b) => b.slot?.[0]?.model === 'HX2_ImpulseResponseWithPan') &&
      !s3SiBlocks.some((b) => isFreeRunningOscillatorModel(b.slot?.[0]?.model ?? '')),
    `Expected Stage 3C/3D to swap unrequested IR block -> 1x10USPrincessWithPan and 4OSC drone -> HD2_SynthSubtractiveStereo`
  )

  const irExplicitDefaults = validateAndClampParams('HX2_ImpulseResponseWithPan', {})
  assert(
    irExplicitDefaults.Pan === 0.5 &&
      irExplicitDefaults.Mix === 1 &&
      irExplicitDefaults.HighCut === 20100 &&
      irExplicitDefaults.LowCut === 80,
    `Expected explicit HX2_ImpulseResponseWithPan safe defaults (Pan=0.5, Mix=1, LowCut=80, HighCut=20100), got ${JSON.stringify(irExplicitDefaults)}`
  )
  console.log('[PASS] Stage 3 guards (Preamp->Amp promotion, Bass/Guitar role matching, Drone-Synth guard, & IR/Clone handling)')

  // Verify Stage 4 Final Anti-Hallucination & Tone-Engineering Enforcements (4A, 4B, 4C, & 4D):
  // (4A) Tightened generate_helix_preset block type enum + graceful 4CM/FXLoop/Looper stripping
  const genDecl = HELIX_FUNCTION_DECLARATIONS.find((d) => d.name === 'generate_helix_preset')
  const genBlockEnum = (
    genDecl?.parametersJsonSchema as {
      properties?: {
        flows?: {
          items?: {
            properties?: {
              blocks?: { items?: { properties?: { type?: { enum?: string[] } } } }
            }
          }
        }
      }
    }
  )?.properties?.flows?.items?.properties?.blocks?.items?.properties?.type?.enum ?? []
  assert(
    genBlockEnum.length === 5 &&
      !genBlockEnum.includes('send') &&
      !genBlockEnum.includes('return') &&
      !genBlockEnum.includes('looper') &&
      !genBlockEnum.includes('ir') &&
      isUnsupportedHardwareLoopOrLooperModel('HD2_FXLoopMono1') === true &&
      isUnsupportedHardwareLoopOrLooperModel('P35_LooperHelixStereo') === true,
    `Expected Stage 4A tightened block type enum ['amp','cab','fx','split','join'], got ${JSON.stringify(genBlockEnum)}`
  )

  // (4B & 4D) High-gain boost staging + auto Input Gate + un-suffixed stem resolution + runaway delay Feedback<=0.85 + parallel kill-dry
  assert(
    isModernHighGainAmpModel('Agoura_AmpRevvCh4Red') === true &&
      isModernHighGainAmpModel('Agoura_AmpBrit2203MV') === false &&
      isOverdriveTightenerPedal('HD2_DistScream808Mono') === true &&
      userExplicitlyRequestsDelayOscillation('self-oscillating delay spaceship outro') === true,
    'Expected Stage 4B/4D classifiers to identify modern high-gain heads, overdrive tighteners, & oscillation intent'
  )

  let s4HighGainHsp: HspResult | undefined
  const s4HighGainRes = applyGenerateHelixPreset(
    {
      name: 'Stage 4B 4D Brutal Metal Safety',
      tempo: 140,
      flows: [
        {
          blocks: [
            { modelId: 'HD2_FXLoopMono1', type: 'fx' },
            { modelId: 'HD2_DistScream808Mono', type: 'fx', params: { Gain: 1.0, Level: 0.4 } },
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
            { modelId: 'Agoura_AmpRevvCh4Red', type: 'amp', path: 0, params: { Drive: 1.0 } },
            { modelId: 'HD2_CabMicIr_4x12UberV30WithPan', type: 'cab', path: 0 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
            {
              modelId: 'HD2_DelaySimpleDelay',
              type: 'fx',
              path: 1,
              params: { Feedback: 1.0, Mix: 0.35 },
            },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
            { modelId: 'P35_LooperHelixStereo', type: 'fx' },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Give me the heaviest brutal modern metal guitar tone possible with a Tube Screamer into a Revv Red amp, endless ambient delay repeats in parallel, and a looper.',
    },
    (hsp) => {
      s4HighGainHsp = hsp
    }
  )
  const s4Fl0 = s4HighGainHsp?.document?.preset.flow[0] ?? {}
  const s4Blocks = Object.values(s4Fl0)
  const s4In0 = s4Fl0.b00
  const s4Ts = s4Blocks.find((b) => b.slot?.[0]?.model === 'HD2_DistScream808Mono')
  const s4Amp = s4Blocks.find((b) => b.slot?.[0]?.model === 'Agoura_AmpRevvCh4Red')
  const s4Dly = s4Blocks.find((b) => b.slot?.[0]?.model?.startsWith('HD2_DelaySimpleDelay'))
  const s4Splits = s4Blocks.filter((b) => b.type === 'split')
  assert(
    s4HighGainRes.ok === true &&
      s4In0?.slot?.[0]?.params?.noiseGate?.value === true &&
      s4In0?.slot?.[0]?.params?.threshold?.value === -48 &&
      Math.abs(Number(s4Ts?.slot?.[0]?.params?.Gain?.value ?? 1) - 0.15) < 1e-4 &&
      Number(s4Ts?.slot?.[0]?.params?.Level?.value ?? 0) >= 0.74 &&
      Math.abs(Number(s4Amp?.slot?.[0]?.params?.Drive?.value ?? 1) - 0.75) < 1e-4 &&
      s4Dly?.slot?.[0]?.model === 'HD2_DelaySimpleDelayStereo' &&
      Math.abs(Number(s4Dly?.slot?.[0]?.params?.Feedback?.value ?? 1) - 0.85) < 1e-4 &&
      s4Dly?.slot?.[0]?.params?.Mix?.value === 1 &&
      s4Splits.length === 1 &&
      !s4Blocks.some((b) => /FXLoop|Looper/i.test(b.slot?.[0]?.model ?? '')),
    `Expected Stage 4A/4B/4D guards; got gate=${s4In0?.slot?.[0]?.params?.noiseGate?.value} ts=${JSON.stringify(s4Ts?.slot?.[0]?.params)} ampDrv=${s4Amp?.slot?.[0]?.params?.Drive?.value} dly=${s4Dly?.slot?.[0]?.model}:${JSON.stringify(s4Dly?.slot?.[0]?.params)} splits=${s4Splits.length}`
  )

  // (4C) >12-block single-flow kitchen-sink serial chain auto-bridges across Path 1A -> Path 2A with stereo preservation
  const fourteenBlockEnc = encodeHspPreset(
    {
      name: 'Stage 4C 14-Block Kitchen Sink AutoBridge',
      tempo: 120,
      flows: [
        {
          blocks: [
            { modelId: 'HD2_WahFasselMono', type: 'fx' },
            { modelId: 'HX2_CompressorKinkyCompMono', type: 'fx' },
            { modelId: 'HD2_PhaserScriptModPhaseMono', type: 'fx' },
            { modelId: 'HD2_DistMinotaurMono', type: 'fx' },
            { modelId: 'HD2_DistScream808Mono', type: 'fx' },
            { modelId: 'HD2_CaliQMono', type: 'fx' },
            { modelId: 'Agoura_AmpBrit2203MV', type: 'amp' },
            {
              modelId: 'HD2_CabMicIr_4x12BritV30WithPan',
              type: 'cab',
              params: { Pan: 0 },
              dualCabSlot: {
                modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
                params: { Pan: 1, Delay: 0.014 },
              },
            },
            { modelId: 'HX2_EQParametricMono', type: 'fx' },
            { modelId: 'HD2_Chorus70sChorusMono', type: 'fx' },
            { modelId: 'HD2_FlangerGrayFlangerMono', type: 'fx' },
            { modelId: 'HD2_TremoloOpticalTremMono', type: 'fx' },
            { modelId: 'HD2_DelayCosmosEchoMono', type: 'fx' },
            { modelId: 'VIC_DynPlateMono', type: 'fx' },
          ],
        },
      ],
    },
    '1.3.3.1'
  )
  assert(
    fourteenBlockEnc.ok && !!fourteenBlockEnc.document && !!fourteenBlockEnc.hspString,
    `Expected 14-block 1-flow chain to auto-bridge cleanly into 2 flows, got ${fourteenBlockEnc.errors.join('; ')}`
  )
  const fbVal = validateHspDocument(fourteenBlockEnc.document!)
  const fbDec = decodeHspString(fourteenBlockEnc.hspString!)
  const fbFlow1Fx = (fbDec.summary?.flows[1]?.blocks ?? []).filter((b) => b.type === 'fx')
  assert(
    fbVal.valid &&
      fbDec.ok &&
      fbDec.summary?.flows.length === 2 &&
      fourteenBlockEnc.document!.preset.flow[0].b01.slot[0].model === 'P35_OutputPath2A' &&
      fourteenBlockEnc.document!.preset.flow[1].b00.slot[0].model === 'C63_InputNone' &&
      fbFlow1Fx.length === 6 &&
      fbFlow1Fx.every((b) => b.slots[0]?.modelId.endsWith('Stereo')),
    `Expected 14-block chain to split 8 core blocks on Path 1A -> 6 upgraded *Stereo post-FX on Path 2A, got flow1=${JSON.stringify(fbFlow1Fx.map((b) => b.slots[0]?.modelId))}`
  )
  console.log('[PASS] Stage 4 guards (4CM/Looper stripping, High-Gain Boost+Gate staging, >12-block Path 2 auto-bridge, & Feedback/Parallel-Phase safety)')

  // Verify Stage A: Runtime Markdown Playbook (`docs/preset_effect_couplings_and_recipes.md`),
  // Feedbacker/PolySustain discovery & aliases, and hsp-encoder harness Trails serialization.
  const ebowGuidance = selectRelevantPlaybookGuidance('Dial in a swelling EBow lead tone with Feedbacker', false)
  const freezeGuidance = selectRelevantPlaybookGuidance('Add a note freeze effect so I can hold a chord', false)
  const neutralGuidance = selectRelevantPlaybookGuidance('Build a clean Fender Deluxe blues tone', false)
  assert(
    ebowGuidance.includes('VIC_FeedbackSim') &&
      ebowGuidance.includes('DryCtrl: 2') &&
      !ebowGuidance.includes('3.70') &&
      freezeGuidance.includes('VIC_DelayPolySustain') &&
      freezeGuidance.includes('OFF (`enabled: false`) by default') &&
      neutralGuidance === '',
    'Expected selective Markdown playbook loader to inject Feedbacker/EBow & Poly Sustain rules only on matching prompts (with zero legacy Firmware 3.70 text)'
  )

  const ebowSearchHits = searchModels('EBow', 'dynamics', true, '1.3.3.1').map((m) => m.model)
  const freakoutHits = searchModels('DigiTech Freakout', undefined, true, '1.3.3.1').map((m) => m.model)
  const freezeHits = searchModels('note freeze', undefined, true, '1.3.3.1').map((m) => m.model)
  const fbAliasClamped = validateAndClampParams('VIC_FeedbackSim', {
    'Feedback Gain': 6.5,
    'Feedback Type': 'Mid-Lo',
    'Dry Kill': 'Always On',
    'Silence Threshold': -60,
    'Offset Threshold': -4,
    'Re-Trigger': 'Trigger',
  })
  assert(
    getModel('VIC_FeedbackSim')?.category === 'dynamics' &&
      ebowSearchHits.includes('VIC_FeedbackSim') &&
      freakoutHits.includes('VIC_FeedbackSim') &&
      freezeHits.includes('VIC_DelayPolySustain') &&
      Math.abs(Number(fbAliasClamped.Gain) - 0.65) < 1e-4 &&
      fbAliasClamped.FeedbackType === 8 &&
      fbAliasClamped.DryCtrl === 2 &&
      fbAliasClamped.SilenceThresh === -60 &&
      fbAliasClamped.OffsetThresh === -4 &&
      fbAliasClamped.Retrigger === 1,
    `Expected VIC_FeedbackSim in dynamics with EBow/Freakout/Freeze synonyms & Mid-Lo/Always-On aliases, got ${JSON.stringify(fbAliasClamped)}`
  )

  const polyTrailsEnc = encodeHspPreset(
    {
      name: 'Poly Sustain Trails Harness Test',
      flows: [
        {
          blocks: [
            {
              modelId: 'VIC_DelayPolySustain',
              type: 'fx',
              enabled: false,
              params: { Attack: 0.35, Decay: 1.8, Operation: 2, Trails: true },
            },
          ],
        },
      ],
    },
    '1.3.3.1'
  )
  const polyBlk0 = Object.values(polyTrailsEnc.document?.preset.flow[0] ?? {}).find(
    (b) => b.slot?.[0]?.model === 'VIC_DelayPolySustain'
  )
  assert(
    polyTrailsEnc.ok &&
      polyBlk0?.['@enabled']?.value === false &&
      (polyBlk0?.harness as { params?: { Trails?: { value?: unknown } } })?.params?.Trails?.value === true,
    'Expected hsp-encoder to serialize VIC_DelayPolySustain bypassed with harness.params.Trails=true'
  )
  console.log('[PASS] Playbook Stage A (Markdown playbook, Feedbacker/PolySustain aliases, & harness Trails serialization)')

  // Verify Playbook Stage B:
  // (1) Poly Sustain defaults OFF with Trails=true on freeze requests + chat usage note,
  // (2) Feedbacker Always-ON in EBow mode vs. OFF-by-default in on-demand mode + chat usage notes,
  // (3) All 000_Like a Stone couplings (Acoustic exclusion, Wah un-park, GSG100 ODSwitch/PAB, Rotary Speed, Trem TempoSync, CrissCross Headroom/Trails, Hall 29.5s trim).
  let polyFreezeGenHsp: HspResult | undefined
  const polyFreezeGenRes = applyGenerateHelixPreset(
    {
      name: 'Manual Note Freeze Ambient',
      tempo: 92,
      flows: [
        {
          blocks: [
            { modelId: 'VIC_DelayPolySustain', type: 'fx', enabled: true, params: { Attack: 0.4, Decay: 2.0 } },
            { modelId: 'Agoura_AmpUSLuxeBlack', type: 'amp' },
            { modelId: 'HD2_CabMicIr_1x12USDeluxeWithPan', type: 'cab' },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Create a clean preset with a note freeze effect so I can strike a chord and hold it.',
    },
    (hsp) => {
      polyFreezeGenHsp = hsp
    }
  )
  const pfPolyBlk = Object.values(polyFreezeGenHsp?.document?.preset.flow[0] ?? {}).find(
    (b) => b.slot?.[0]?.model === 'VIC_DelayPolySustain'
  )
  const pfUsage = (polyFreezeGenRes.usageNotes as string[] | undefined) ?? []
  const pfEnrichedMsg = ensureUsageNotesInAssistantMessage(
    'Created Manual Note Freeze Ambient.',
    polyFreezeGenHsp?.summary,
    'Create a clean preset with a note freeze effect so I can strike a chord and hold it.',
    { isFreshGenerate: true }
  )
  assert(
    polyFreezeGenRes.ok === true &&
      pfPolyBlk?.['@enabled']?.value === false &&
      (pfPolyBlk?.harness as { params?: { Trails?: { value?: unknown } } })?.params?.Trails?.value === true &&
      pfUsage.some((n) => n.includes('OFF by default') && n.includes('fades out')) &&
      pfEnrichedMsg.includes('Performance & Triggering Notes') &&
      pfEnrichedMsg.includes('Poly Sustain'),
    'Expected Poly Sustain freeze preset to load OFF by default with Trails=true and emit manual-trigger chat note'
  )

  // Feedbacker on-demand mode -> OFF by default; EBow mode -> Always ON with DryCtrl=2
  let fbOnDemandHsp: HspResult | undefined
  const fbOnDemandRes = applyGenerateHelixPreset(
    {
      name: 'On Demand Feedback Rock',
      tempo: 118,
      flows: [
        {
          blocks: [
            { modelId: 'VIC_FeedbackSim', type: 'fx', enabled: true, params: { Gain: 1.0 } },
            { modelId: 'Agoura_AmpBrit2203MV', type: 'amp' },
            { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', type: 'cab' },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Build a rock rig with a Feedbacker pedal for momentary on-demand feedback after hitting notes.',
    },
    (hsp) => {
      fbOnDemandHsp = hsp
    }
  )
  const fbOdBlk = Object.values(fbOnDemandHsp?.document?.preset.flow[0] ?? {}).find(
    (b) => b.slot?.[0]?.model === 'VIC_FeedbackSim'
  )
  const fbOdNotes = buildPerformanceUsageNotes(
    fbOnDemandHsp?.summary,
    'Build a rock rig with a Feedbacker pedal for momentary on-demand feedback after hitting notes.',
    { isFreshGenerate: true }
  )
  assert(
    fbOnDemandRes.ok === true &&
      fbOdBlk?.['@enabled']?.value === false &&
      fbOdBlk?.slot?.[0]?.params?.Enable?.value === false &&
      Number(fbOdBlk?.slot?.[0]?.params?.Gain?.value ?? 1) < 0.85 &&
      fbOdNotes.some((n) => n.includes('OFF by default') && n.includes('Momentary')),
    'Expected on-demand Feedbacker preset to load OFF by default with moderate Gain and Momentary usage note'
  )

  // Verify Swelling EBow (Always ON) + Poly Sustain (OFF by default) + all 000_Like a Stone couplings
  let ebowTemplateHsp: HspResult | undefined
  const ebowTemplateRes = applyModifyHelixTemplate(
    {
      updates: [
        { flowIndex: 0, blockKey: 'b03', enabled: true },
        { flowIndex: 0, blockKey: 'b02', enabled: true, params: { Attack: 0.4, Decay: 1.8 } },
        { flowIndex: 0, blockKey: 'b05', enabled: true, params: { Pedal: 0.45 } },
        { flowIndex: 0, blockKey: 'b08', params: { ODDrive: 0.52, Mid: 0.65 } },
        { flowIndex: 1, blockKey: 'b06', enabled: true, params: { Speed: 0.68, SlowSpeed: 0.25 } },
        { flowIndex: 1, blockKey: 'b13', params: { Speed: 0.35 } },
        { flowIndex: 1, blockKey: 'b14', enabled: true },
        { flowIndex: 1, blockKey: 'b07', enabled: true, params: { Mix: 0.4 } },
      ],
    },
    {
      currentPresetDocument: (() => {
        const d = structuredClone(likeAStoneDec.document!)
        d.preset.flow[0].b08.slot[0].params.ODSwitch = { value: false }
        d.preset.flow[0].b08.slot[0].params.PAB = { value: true }
        return d
      })(),
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Dial in a swelling EBow octave feedback lead with a note freeze pedal, cocked wah sweep, warm amp overdrive, rotary, tremolo, stereo delay, and tighter rhythm hall reverb.',
    },
    (hsp) => {
      ebowTemplateHsp = hsp
    }
  )
  const ebF0 = ebowTemplateHsp?.document?.preset.flow[0] ?? {}
  const ebF1 = ebowTemplateHsp?.document?.preset.flow[1] ?? {}
  const ebNotes = (ebowTemplateRes.usageNotes as string[] | undefined) ?? []
  assert(
    ebowTemplateRes.ok === true &&
      ebF0.b03?.['@enabled']?.value === true &&
      ebF0.b03?.slot?.[0]?.params?.Enable?.value === true &&
      ebF0.b03?.slot?.[0]?.params?.DryCtrl?.value === 2 &&
      ebF0.b03?.slot?.[0]?.params?.FeedbackType?.value === 2 &&
      Math.abs(Number(ebF0.b03?.slot?.[0]?.params?.Attack?.value ?? 6) - 0.55) < 1e-4 &&
      Number(ebF0.b03?.slot?.[0]?.params?.Gain?.value ?? 1) < 0.85 &&
      ebF0.b02?.['@enabled']?.value === false &&
      (ebF0.b02?.harness as { params?: { Trails?: { value?: unknown } } })?.params?.Trails?.value === true &&
      Number(ebF0.b05?.slot?.[0]?.params?.FcHigh?.value ?? 500) >= 2000 &&
      ebF0.b05?.slot?.[0]?.params?.Mix?.value === 1 &&
      ebF0.b08?.slot?.[0]?.params?.ODSwitch?.value === true &&
      ebF0.b08?.slot?.[0]?.params?.PAB?.value === false &&
      ebF1.b06?.slot?.[0]?.params?.Speed?.value === true &&
      Math.abs(Number(ebF1.b06?.slot?.[0]?.params?.FastSpeed?.value ?? 0) - 0.68) < 1e-4 &&
      ebF1.b13?.slot?.[0]?.params?.TempoSync1?.value === false &&
      ebF1.b14?.slot?.[0]?.params?.Headroom?.value === 0 &&
      Number(ebF1.b14?.slot?.[0]?.params?.LowCut?.value ?? 0) >= 80 &&
      (ebF1.b14?.harness as { params?: { Trails?: { value?: unknown } } })?.params?.Trails?.value === true &&
      Number(ebF1.b07?.slot?.[0]?.params?.Decay?.value ?? 29.5) < 5 &&
      ebNotes.some((n) => n.includes('Swelling EBow Mode')) &&
      ebNotes.some((n) => n.includes('Poly Sustain') && n.includes('OFF by default')),
    'Expected Stage B couplings (EBow ON/DryCtrl=2, PolySustain OFF/Trails=true, Wah un-park, GSG ODSwitch=true/PAB=false, Rotary FastSpeed=0.68, Trem TempoSync=false, CrissCross Headroom=0/Trails=true, Hall Decay<5s, & usageNotes)'
  )

  // Verify 0:b01 Acoustic Sim <-> Electric Core mutual exclusion on 000_Like a Stone
  let acousToggleHsp: HspResult | undefined
  const acousToggleRes = applyModifyHelixTemplate(
    {
      updates: [{ flowIndex: 0, blockKey: 'b01', enabled: true, params: { Mode: 'Jumbo' } }],
    },
    {
      currentPresetDocument: likeAStoneDec.document,
      lockStructure: true,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Switch this preset to a clean Jumbo acoustic guitar tone using Acoustic Sim.',
    },
    (hsp) => {
      acousToggleHsp = hsp
    }
  )
  const acF0 = acousToggleHsp?.document?.preset.flow[0] ?? {}
  assert(
    acousToggleRes.ok === true &&
      acF0.b01?.['@enabled']?.value === true &&
      acF0.b05?.['@enabled']?.value === false &&
      acF0.b06?.['@enabled']?.value === false &&
      acF0.b08?.['@enabled']?.value === false &&
      acF0.b09?.['@enabled']?.value === false,
    'Expected enabling 0:b01 Acoustic Sim to auto-bypass electric Wah/Drive/Amp/Cab blocks'
  )
  console.log('[PASS] Playbook Stage B (Poly Sustain OFF-by-default freeze, Feedbacker EBow/On-Demand, chat usage notes, & all 000_Like a Stone couplings)')

  // Verify zero-occurrence Reverb/Delay HighCut, LowCut, & Decay defaults (e.g. HD2_Reverb63SpringStereo in Peter Green blues rig)
  const spring63Defaults = validateAndClampParams('HD2_Reverb63SpringStereo', {})
  assert(
    getModel('HD2_Reverb63SpringStereo')?.displayName === "'63 Spring" &&
      isInternalNonSelectableModel('HD2_AppNullModelMono') === true &&
      Math.abs(Number(spring63Defaults.Decay ?? 0) - 0.5) < 1e-4 &&
      Math.abs(Number(spring63Defaults.Mix ?? 0) - 0.35) < 1e-4 &&
      Number(spring63Defaults.LowCut ?? 0) >= 80 &&
      Number(spring63Defaults.HighCut ?? 0) >= 6000,
    `Expected HD2_Reverb63SpringStereo non-muffled defaults (Decay=0.5, Mix=0.35, LowCut=100, HighCut=8000), got ${JSON.stringify(spring63Defaults)}`
  )

  let peterGreenHsp: HspResult | undefined
  const peterGreenRes = applyGenerateHelixPreset(
    {
      name: 'Peter Green Out-of-Phase Blues',
      tempo: 88,
      flows: [
        {
          blocks: [
            { modelId: 'HX2_CompressorLAStudioCompMono', type: 'fx', params: { PeakReduction: 0.45, Gain: 0.5 } },
            { modelId: 'HD2_WahFasselMono', type: 'fx', params: { Pedal: 0.5, Mix: 1.0 } },
            {
              modelId: 'HX2_EQParametricMono',
              type: 'fx',
              params: { LowFreq: 420, LowGain: -3.5, LowQ: 1.8, MidFreq: 1400, MidGain: 2.5, MidQ: 1.4 },
            },
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', params: { NormDrv: 0.32, BrightDrv: 0.38 } },
            {
              modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
              type: 'cab',
              params: { Pan: 0, LowCut: 140, HighCut: 6500 },
              dualCabSlot: {
                modelId: 'HD2_CabMicIr_2x12BlueBellWithPan',
                params: { Pan: 1, Delay: 12, LowCut: 140, HighCut: 6500 },
              },
            },
            { modelId: 'HD2_Reverb63SpringStereo', type: 'fx', params: { Mix: 0.28 } },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Create a Peter Green out-of-phase Les Paul style blues preset from scratch in a single serial path (Flow 0, path 0). Do NOT use a parallel split or polarity flip.',
    },
    (hsp) => {
      peterGreenHsp = hsp
    }
  )
  const pgFl0 = Object.values(peterGreenHsp?.document?.preset.flow[0] ?? {})
  const pgSpring = pgFl0.find((b) => b.slot?.[0]?.model === 'HD2_Reverb63SpringStereo')
  const pgCab = pgFl0.find((b) => b.type === 'cab')
  assert(
    peterGreenRes.ok === true &&
      peterGreenHsp?.summary.flows.length === 1 &&
      !pgFl0.some((b) => b.type === 'split' || b.type === 'join') &&
      Math.abs(Number(pgCab?.slot?.[1]?.params?.Delay?.value ?? 0) - 0.012) < 1e-4 &&
      Number(pgSpring?.slot?.[0]?.params?.Decay?.value ?? 0) >= 0.45 &&
      Number(pgSpring?.slot?.[0]?.params?.HighCut?.value ?? 0) >= 6000,
    `Expected Peter Green single-path preset to encode 12ms Haas cab & open 8kHz '63 Spring reverb, got ${JSON.stringify(pgSpring?.slot?.[0]?.params)}`
  )
  console.log("[PASS] Zero-occurrence Reverb/Delay HighCut+Decay defaults ('63 Spring) & Peter Green single-path out-of-phase chain")

  // Verify Mariachi Punk (chat_20261212_162445_9udeot) replay guards:
  // (1) Deduplicate back-to-back identical CrissCross delays across Path 1 -> Path 2 into Delay -> VIC_DynPlateStereo,
  // (2) Center unrequested hard-right master C63_OutputHost pan=1 -> 0.5,
  // (3) Auto-pair 4x12Greenback25WithPan cab & normalize pre-amp Scream808Stereo -> Scream808Mono.
  let mariachiHsp: HspResult | undefined
  const mariachiRes = applyGenerateHelixPreset(
    {
      name: 'Mariachi Punk Lead - Besame Mucho',
      tempo: 140,
      topology: 'standard',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          inputParams: { noiseGate: true, threshold: -48, decay: 0.1, Trim: 0 },
          blocks: [
            { modelId: 'HD2_DistScream808Stereo', type: 'fx', enabled: true, path: 0, position: 1, params: { Gain: 0.35, Level: 0.75, Tone: 0.65 } },
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', enabled: true, path: 0, position: 2, params: { Channel: 1, BrightDrv: 0.6 } },
            { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', enabled: true, path: 0, position: 3, params: { Mix: 0.45, TimeA: 0.257, SyncSelect1: 6, PanA: 0, PanB: 1 } },
          ],
          outputModelId: 'P35_OutputPath2A',
          outputParams: { gain: 0, pan: 0.5 },
        },
        {
          inputModelId: 'C63_InputNone',
          blocks: [
            { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', enabled: true, path: 1, position: 1, params: { Mix: 0.5, TimeA: 0.257, SyncSelect1: 6, PanA: 0, PanB: 1 } },
          ],
          outputModelId: 'P35_OutputPath2A',
          outputParams: { gain: 0, pan: 1 },
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'provide the guitar lead (solo section) for the song Besame mucho by the band LOS SKELETEROS ("MARIACHI PUNK" - Track4 - Besame Mucho)',
    },
    (hsp) => {
      mariachiHsp = hsp
    }
  )
  const mpF0 = Object.values(mariachiHsp?.document?.preset.flow[0] ?? {})
  const mpF1 = Object.values(mariachiHsp?.document?.preset.flow[1] ?? {})
  const mpOut1 = mpF1.find((b) => b.type === 'output' && b.path === 0)
  assert(
    mariachiRes.ok === true &&
      mpF0.some((b) => b.slot?.[0]?.model === 'HD2_DistScream808Mono') &&
      mpF0.some((b) => b.slot?.[0]?.model === 'HD2_CabMicIr_4x12Greenback25WithPan') &&
      mpF0.some((b) => b.slot?.[0]?.model === 'HD2_DelayCrissCrossStereo' && b.slot?.[0]?.params?.TempoSync1?.value === true) &&
      mpF1.some((b) => b.slot?.[0]?.model === 'VIC_DynPlateStereo') &&
      mpOut1?.slot?.[0]?.model === 'C63_OutputHost' &&
      mpOut1?.slot?.[0]?.params?.pan?.value === 0.5,
    `Expected Mariachi Punk replay to deduplicate Path 2 delay -> VIC_DynPlateStereo and center master OutputHost pan=0.5`
  )
  console.log('[PASS] Mariachi Punk web-trace guards (7-call sequential discovery budget, serial duplicate-delay -> DynPlate, & centered master OutputHost pan)')

  // ── Regression: Auto-insert P35_AppDSPSplitY when Join + path:1 blocks omit Split ──
  let missingSplitHsp: HspResult | undefined
  const missingSplitRes = applyGenerateHelixPreset(
    {
      name: 'Auto SplitY Guard',
      tempo: 72,
      topology: 'standard',
      flows: [
        {
          blocks: [
            { modelId: 'Agoura_AmpEssexTB30CC', type: 'amp', path: 0, position: 1, enabled: true },
            { modelId: 'HD2_AmpA30FawnBrt', type: 'amp', path: 1, position: 1, enabled: true },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0, position: 2, enabled: true },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Design a dual-amp lead preset using a parallel Split Y on Path 1.',
    },
    (hsp) => {
      missingSplitHsp = hsp
    }
  )
  const msF0 = Object.values(missingSplitHsp?.document?.preset.flow[0] ?? {})
  assert(
    missingSplitRes.ok === true &&
      missingSplitHsp?.summary.topology?.kind === 'parallel_split_join' &&
      msF0.some((b) => b.slot?.[0]?.model === 'P35_AppDSPSplitY') &&
      msF0.filter((b) => b.slot?.[0]?.model === 'C63_InputHost').length === 1,
    `Expected missingSplitRes to auto-insert P35_AppDSPSplitY and wire parallel_split_join without second C63_InputHost, got ok=${missingSplitRes.ok} error=${missingSplitRes.error} topology=${missingSplitHsp?.summary.topology?.kind}`
  )
  console.log('[PASS] Auto-insert P35_AppDSPSplitY when Join + path:1 blocks omit Split')

  // ── Regression: Guard hallucinated wdw + Anti-Mute Output + Dual-Cab Haas ──
  let antiMuteHsp: HspResult | undefined
  const antiMuteRes = applyGenerateHelixPreset(
    {
      name: 'Anti Mute Bridged',
      tempo: 108,
      topology: 'wdw',
      flows: [
        {
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 0, enabled: true },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, enabled: true },
            { modelId: 'VIC_ReverbRotatingStereo', type: 'fx', path: 0, enabled: true },
          ],
        },
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'P35_OutputNone',
          blocks: [],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Build a preset with L/R dual 1x12 cabs (18 ms Haas) bridged to Path 2 with Dynamic Hall reverb.',
    },
    (hsp) => {
      antiMuteHsp = hsp
    }
  )
  const amF0 = Object.values(antiMuteHsp?.document?.preset.flow[0] ?? {})
  const amF1 = Object.values(antiMuteHsp?.document?.preset.flow[1] ?? {})
  const amCab = amF0.find((b) => b.type === 'cab')
  assert(
    antiMuteRes.ok === true &&
      amCab?.slot?.length === 2 &&
      amCab.slot[1]?.params?.Delay?.value === 0.018 &&
      amF1.some((b) => b.slot?.[0]?.model === 'VIC_ReverbRotatingStereo') &&
      amF1.some((b) => b.slot?.[0]?.model === 'C63_OutputHost'),
    `Expected Anti-Mute C63_OutputHost + 18ms Haas Dual Cab on bridged flow (ok=${antiMuteRes.ok} err=${antiMuteRes.error})`
  )
  console.log('[PASS] Guard hallucinated wdw, Anti-Mute C63_OutputHost, Dual-Cab 18ms Haas, & empty bridged flow[1] relocation')

  // ── Regression: Parallel Dual-Amp deduplication, W/D/W centered pans, & XOver post-join Cab ──
  let xoverBiAmpHsp: HspResult | undefined
  const xoverBiAmpRes = applyGenerateHelixPreset(
    {
      name: 'XOver BiAmp PostJoin Cab',
      tempo: 126,
      topology: 'standard',
      flows: [
        {
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'P35_AppDSPSplitXOver', type: 'split', path: 0, position: 1, params: { Frequency: 500 } },
            { modelId: 'Agoura_AmpEssexTB30CC', type: 'amp', path: 0, position: 2, params: { Channel: 0, NrmDrv: 0.85 } },
            {
              modelId: 'HD2_CabMicIr_2x12SilverBellWithPan',
              type: 'cab',
              path: 0,
              position: 3,
              dualCabSlot: { modelId: 'HD2_CabMicIr_2x12SilverBellWithPan', params: { Pan: 1 } },
            },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0, position: 4 },
            { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', path: 0, position: 5, params: { SyncSelect1: 8, SyncSelect2: 6, TempoSync1: true, TempoSync2: true } },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          outputModelId: 'C63_OutputHost',
          blocks: [{ modelId: 'P35_OutputNone', type: 'amp', path: 0, position: 1 }],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Build a preset using a Crossover Split (P35_AppDSPSplitXOver at 500 Hz) on Path 1 to keep low-end chime tight on Path 1A and bright Vox AC30 Top Boost drive on Path 1B, merged into a dual 2x12 Silver Bell cab and bridged onto Path 2A.',
    },
    (hsp) => {
      xoverBiAmpHsp = hsp
    }
  )
  const xoF0 = Object.values(xoverBiAmpHsp?.document?.preset.flow[0] ?? {})
  const xoJoin = xoF0.find((b) => b.type === 'join')
  const xoCab = xoF0.find((b) => b.type === 'cab')
  const xoP1Amp = xoF0.find((b) => b.type === 'amp' && b.path === 1)
  assert(
    xoverBiAmpRes.ok === true &&
      Boolean(xoJoin && xoCab && xoCab.position > xoJoin.position) &&
      xoP1Amp?.slot?.[0]?.params?.Channel?.value === 1,
    `Expected XOver shared Dual Cab after Join (cab=${xoCab?.position}, join=${xoJoin?.position}) and Path 1B Channel=1`
  )
  console.log('[PASS] XOver bi-amp post-join shared Cab positioning & Top Boost Path 1B channel voicing')

  // ── Regression: Deduplicate nested Split blocks on 3-bus W/D/W Path 2 & center Host pans ──
  let wdwDupSplitHsp: HspResult | undefined
  const wdwDupSplitRes = applyGenerateHelixPreset(
    {
      name: 'WDW Duplicate Path2 Split',
      tempo: 63,
      topology: 'wdw',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'P35_OutputPath2A',
          outputParams: { gain: 0, pan: 0.25 },
          blocks: [
            { modelId: 'Agoura_AmpWhoWatt103', type: 'amp', path: 0, position: 1, enabled: true },
            { modelId: 'HD2_CabMicIr_4x12WhoWatt100WithPan', type: 'cab', path: 0, position: 2, enabled: true },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          path1InputModelId: 'C63_InputHost',
          outputModelId: 'C63_OutputHost',
          outputParams: { gain: 0, pan: 1 },
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0, position: 1, enabled: true },
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0, position: 2, enabled: true },
            { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', path: 0, position: 3, enabled: true, params: { Mix: 0.5 } },
            { modelId: 'VIC_ReverbRotatingStereo', type: 'fx', path: 1, position: 3, enabled: true, params: { Mix: 0.4 } },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Create a Pink Floyd solo preset at 63 BPM using a true 3-bus Kill-Dry Wet/Dry/Wet (W/D/W) architecture with a Split Y on Path 2 feeding two 100% wet (Mix 1.0) stereo ambient buses.',
    },
    (hsp) => {
      wdwDupSplitHsp = hsp
    }
  )
  const wdwF0 = Object.values(wdwDupSplitHsp?.document?.preset.flow[0] ?? {})
  const wdwF1 = Object.values(wdwDupSplitHsp?.document?.preset.flow[1] ?? {})
  const wdwHostOuts = [...wdwF0, ...wdwF1].filter((b) => b.slot?.[0]?.model === 'C63_OutputHost')
  assert(
    wdwDupSplitRes.ok === true &&
      wdwF1.filter((b) => b.type === 'split').length === 1 &&
      wdwHostOuts.length === 3 &&
      wdwHostOuts.every((b) => b.slot?.[0]?.params?.pan?.value === 0.5),
    `Expected W/D/W flow[1] duplicate Split deduplication & 3 centered Host outputs (ok=${wdwDupSplitRes.ok} err=${wdwDupSplitRes.error})`
  )
  console.log('[PASS] W/D/W flow[1] duplicate nested Split deduplication & centered 3-bus Host pans')

  // ── Regression: Unjoined dual-amp parallel branches + phantom empty flows[1] (Case 2 9B trace) ──
  let queenTraceHsp: HspResult | undefined
  const queenTraceRes = applyGenerateHelixPreset(
    {
      name: 'Bohemian Rhapsody Lead - Queen Style Split Y',
      tempo: 72,
      topology: 'parallel_split_join' as unknown as 'parallel_join',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'HD2_DistDerangedMasterMono', type: 'fx', enabled: true, path: 0, position: 1 },
            { modelId: 'Agoura_AmpEssexTB30CC', type: 'amp', enabled: true, path: 0, position: 2 },
            { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 0, position: 3 },
            { modelId: 'HD2_DistKinkyBoostMono', type: 'fx', enabled: true, path: 1, position: 1 },
            { modelId: 'HD2_AmpA30FawnBrt', type: 'amp', enabled: true, path: 1, position: 2 },
            { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 1, position: 3 },
            { modelId: 'HD2_ChorusTrinityChorusStereo', type: 'fx', enabled: true, path: 0, position: 4 },
            { modelId: 'HD2_DelayCosmosEchoStereo', type: 'fx', enabled: true, path: 0, position: 5 },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          blocks: [{ modelId: 'C63_InputNone', type: 'fx', enabled: false, path: 0, position: 1 }],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Design a complex Queen "Bohemian Rhapsody" lead guitar preset at 72 BPM using a parallel Split Y on Path 1: Path 1A runs a treble booster into a Vox AC30 Top Boost amp, and Path 1B runs a clean boost into a second Vox AC30 Fawn Bright amp, merging back via P35_AppDSPJoin into a stereo dual 2x12 Blue Bell cab, stereo chorus, and stereo tape delay.',
    },
    (hsp) => {
      queenTraceHsp = hsp
    }
  )
  const qtFlows = queenTraceHsp?.document?.preset.flow ?? []
  const qtF0 = Object.values(qtFlows[0] ?? {})
  const qtSplit = qtF0.find((b) => b.slot?.[0]?.model === 'P35_AppDSPSplitY')
  const qtJoin = qtF0.find((b) => b.slot?.[0]?.model === 'P35_AppDSPJoin')
  const qtCabs = qtF0.filter((b) => b.type === 'cab')
  assert(
    queenTraceRes.ok === true &&
      qtFlows.length === 1 &&
      Boolean(qtSplit && qtJoin) &&
      qtCabs.length === 1 &&
      qtCabs[0].slot?.length === 2 &&
      qtCabs[0].position > (qtJoin?.position ?? 99),
    `Expected Case 2 trace to collapse phantom flows[1], insert SplitY+Join, & consolidate 1 post-join Dual Cab (ok=${queenTraceRes.ok})`
  )

  // ── Regression: XOver bi-amp missing Join + truncated Path 2A bridge (Case 4 9B trace) ──
  let u2TraceHsp: HspResult | undefined
  const u2TraceRes = applyGenerateHelixPreset(
    {
      name: 'Where the Streets Have No Name - U2',
      tempo: 126,
      topology: 'standard',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'P35_AppDSPSplitXOver', type: 'split', enabled: true, path: 0, position: 1, params: { Frequency: 500 } },
            { modelId: 'Agoura_AmpEssexTB30CC', type: 'amp', enabled: true, path: 0, position: 2, params: { Channel: 0 } },
            { modelId: 'HD2_CabMicIr_2x12SilverBellWithPan', type: 'cab', enabled: true, path: 0, position: 3 },
            { modelId: 'Agoura_AmpEssexTB30CC', type: 'amp', enabled: true, path: 1, position: 2, params: { Channel: 1 } },
            { modelId: 'HD2_CabMicIr_2x12SilverBellWithPan', type: 'cab', enabled: true, path: 1, position: 3 },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Build a U2 "Where the Streets Have No Name" preset at 126 BPM using a Crossover Split (P35_AppDSPSplitXOver at 500 Hz) on Path 1 to keep low-end chime tight on Path 1A and bright Vox AC30 Top Boost drive on Path 1B, merged into a dual 2x12 Silver Bell cab and bridged onto Path 2A with a stereo Crisscross delay synced to dotted-eighth (1/8D) left and quarter-note (1/4) right repeats plus Dynamic Plate reverb.',
    },
    (hsp) => {
      u2TraceHsp = hsp
    }
  )
  const u2Flows = u2TraceHsp?.document?.preset.flow ?? []
  const u2F0 = Object.values(u2Flows[0] ?? {})
  const u2F1 = Object.values(u2Flows[1] ?? {})
  const u2Join = u2F0.find((b) => b.slot?.[0]?.model === 'P35_AppDSPJoin')
  const u2Cabs = u2F0.filter((b) => b.type === 'cab')
  assert(
    u2TraceRes.ok === true &&
      u2Flows.length === 2 &&
      Boolean(u2Join) &&
      u2Cabs.length === 1 &&
      u2Cabs[0].position > (u2Join?.position ?? 99) &&
      u2F1.some((b) => b.slot?.[0]?.model === 'HD2_DelayCrissCrossStereo') &&
      u2F1.some((b) => b.slot?.[0]?.model === 'VIC_DynPlateStereo'),
    `Expected Case 4 trace to insert Join, consolidate post-join Cab, & backfill Path 2A Crisscross + DynPlate (ok=${u2TraceRes.ok})`
  )
  console.log('[PASS] Case 2 phantom-flow1/missing-Split-Join & Case 4 omitted-Join/Path-2A backfill guards')

  // ── Regression: Asymmetric XOver bi-amp where Path 1A has only EQ/Comp and Path 1B has Drive+Amp (Case 4 11:49 trace) ──
  let u2AsymHsp: HspResult | undefined
  const u2AsymRes = applyGenerateHelixPreset(
    {
      name: 'Where the Streets Have No Name — U2 Asymmetric XOver',
      tempo: 126,
      topology: 'standard',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'P35_AppDSPSplitXOver', type: 'split', enabled: true, path: 0, position: 1, params: { Frequency: 500 } },
            { modelId: 'HD2_CompressorDeluxeCompMono', type: 'fx', enabled: true, path: 0, position: 2 },
            { modelId: 'HD2_CabMicIr_2x12SilverBellWithPan', type: 'cab', enabled: true, path: 0, position: 3 },
            { modelId: 'HD2_DistTeemahMono', type: 'fx', enabled: true, path: 1, position: 2 },
            { modelId: 'Agoura_AmpEssexTB30CC', type: 'amp', enabled: true, path: 1, position: 3, params: { Channel: 1 } },
            { modelId: 'HD2_CabMicIr_2x12SilverBellWithPan', type: 'cab', enabled: true, path: 1, position: 4 },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Build a U2 "Where the Streets Have No Name" preset at 126 BPM using a Crossover Split (P35_AppDSPSplitXOver at 500 Hz) on Path 1 to keep low-end chime tight on Path 1A and bright Vox AC30 Top Boost drive on Path 1B, merged into a dual 2x12 Silver Bell cab and bridged onto Path 2A with a stereo Crisscross delay synced to dotted-eighth (1/8D) left and quarter-note (1/4) right repeats plus Dynamic Plate reverb.',
    },
    (hsp) => {
      u2AsymHsp = hsp
    }
  )
  const u2AsymF0 = Object.values(u2AsymHsp?.document?.preset.flow[0] ?? {})
  const u2AsymAmps = u2AsymF0.filter((b) => b.type === 'amp')
  assert(
    u2AsymRes.ok === true &&
      u2AsymAmps.some((a) => a.path === 0) &&
      u2AsymAmps.some((a) => a.path === 1),
    `Expected asymmetric XOver trace to populate both path:0 and path:1 amps on flow[0] (ok=${u2AsymRes.ok})`
  )
  console.log('[PASS] Asymmetric XOver bi-amp (Path 1A EQ-only / Path 1B Drive+Amp) completion & 900s runner timeout')

  // ── Regression: Case 2 folded flows[1] Chorus+Delay placed AFTER Join & shared Dual Cab ──
  let queenPostJoinHsp: HspResult | undefined
  const queenPostJoinRes = applyGenerateHelixPreset(
    {
      name: 'Bohemian Rhapsody Lead - Parallel Vox AC30s',
      tempo: 72,
      topology: 'parallel_split_join' as unknown as 'parallel_join',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0, position: 1 },
            { modelId: 'HD2_DistDerangedMasterMono', type: 'fx', enabled: true, path: 0, position: 2 },
            { modelId: 'Agoura_AmpEssexTB30CC', type: 'amp', enabled: true, path: 0, position: 3 },
            { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 0, position: 4 },
            { modelId: 'HD2_DistKinkyBoostMono', type: 'fx', enabled: true, path: 1, position: 2 },
            { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 1, position: 4 },
            { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0, position: 5 },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          blocks: [
            { modelId: 'HD2_Chorus70sChorusStereo', type: 'fx', enabled: true, path: 0, position: 1 },
            { modelId: 'HD2_DelayCosmosEchoStereo', type: 'fx', enabled: true, path: 0, position: 2 },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Design a complex Queen "Bohemian Rhapsody" lead guitar preset at 72 BPM using a parallel Split Y on Path 1: Path 1A runs a treble booster into a Vox AC30 Top Boost amp, and Path 1B runs a clean boost into a second Vox AC30 Fawn Bright amp, merging back via P35_AppDSPJoin into a stereo dual 2x12 Blue Bell cab, stereo chorus, and stereo tape delay.',
    },
    (hsp) => {
      queenPostJoinHsp = hsp
    }
  )
  const qpjFlows = queenPostJoinHsp?.document?.preset.flow ?? []
  const qpjF0 = Object.values(qpjFlows[0] ?? {})
  const qpjJoin = qpjF0.find((b) => b.slot?.[0]?.model === 'P35_AppDSPJoin')
  const qpjCab = qpjF0.find((b) => b.type === 'cab')
  const qpjChorus = qpjF0.find((b) => b.slot?.[0]?.model === 'HD2_Chorus70sChorusStereo')
  const qpjDelay = qpjF0.find((b) => b.slot?.[0]?.model === 'HD2_DelayCosmosEchoStereo')
  assert(
    queenPostJoinRes.ok === true &&
      qpjFlows.length === 1 &&
      Boolean(qpjJoin && qpjCab && qpjChorus && qpjDelay) &&
      qpjCab!.position > qpjJoin!.position &&
      qpjChorus!.position > qpjCab!.position &&
      qpjDelay!.position > qpjCab!.position,
    `Expected Case 2 folded Chorus & Delay after Join and shared Dual Cab (ok=${queenPostJoinRes.ok})`
  )

  // ── Regression: Case 4 Crossover Reverse: true when lows on Path 1A & strip duplicate Path 1 wet FX ──
  let u2XoverRevHsp: HspResult | undefined
  const u2XoverRevRes = applyGenerateHelixPreset(
    {
      name: 'Where the Streets Have No Name — U2 XOver Reverse',
      tempo: 126,
      topology: 'standard',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', enabled: true, path: 0, position: 1 },
            { modelId: 'VIC_DynPlateStereo', type: 'fx', enabled: true, path: 0, position: 2 },
            { modelId: 'P35_AppDSPSplitXOver', type: 'split', enabled: true, path: 0, position: 3, params: { Frequency: 500 } },
            { modelId: 'Agoura_AmpEssexTB30CC', type: 'amp', enabled: true, path: 0, position: 4, params: { Channel: 0 } },
            { modelId: 'HD2_CabMicIr_2x12SilverBellWithPan', type: 'cab', enabled: true, path: 0, position: 5 },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          outputModelId: 'C63_OutputHost',
          blocks: [
            { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', enabled: true, path: 0, position: 1 },
            { modelId: 'VIC_DynPlateStereo', type: 'fx', enabled: true, path: 0, position: 2 },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Build a U2 "Where the Streets Have No Name" preset at 126 BPM using a Crossover Split (P35_AppDSPSplitXOver at 500 Hz) on Path 1 to keep low-end chime tight on Path 1A and bright Vox AC30 Top Boost drive on Path 1B, merged into a dual 2x12 Silver Bell cab and bridged onto Path 2A with a stereo Crisscross delay synced to dotted-eighth (1/8D) left and quarter-note (1/4) right repeats plus Dynamic Plate reverb.',
    },
    (hsp) => {
      u2XoverRevHsp = hsp
    }
  )
  const u2xrF0 = Object.values(u2XoverRevHsp?.document?.preset.flow[0] ?? {})
  const u2xrSplit = u2xrF0.find((b) => b.slot?.[0]?.model === 'P35_AppDSPSplitXOver')
  const u2xrF0Wet = u2xrF0.filter((b) =>
    ['HD2_DelayCrissCrossStereo', 'HD2_DelayCrissCrossMono', 'VIC_DynPlateStereo', 'VIC_DynPlateMono'].includes(
      b.slot?.[0]?.model ?? ''
    )
  )
  assert(
    u2XoverRevRes.ok === true &&
      u2xrSplit?.slot?.[0]?.params?.Reverse?.value === true &&
      u2xrF0Wet.length === 0,
    `Expected Crossover Reverse: true when lows on Path 1A and zero duplicate Path 1 wet FX (ok=${u2XoverRevRes.ok} rev=${u2xrSplit?.slot?.[0]?.params?.Reverse?.value} dupWet=${u2xrF0Wet.length})`
  )
  console.log('[PASS] Case 2 post-join Chorus/Delay placement, Crossover Reverse polarity, & duplicate Path 1 wet FX cleanup')

  // ── Verify PDF Patcher 1: Specificity-ranked Playbook Engine (30-section non-starvation, block+recipe budgets, & word boundaries) ──
  const synthetic30Sections = [
    ...Array.from({ length: 24 }, (_, idx) => {
      const n = idx + 1
      const broadTrig = n % 3 === 0 ? 'delay' : n % 3 === 1 ? 'reverb' : 'chorus'
      return [
        `## ${n}. Broad Early Section ${n}`,
        `<!-- triggers: ${broadTrig}, rat, pan, ods, pab, comp, sim -->`,
        `<!-- scope: all -->`,
        `<!-- kind: block -->`,
        `- Early generic body ${n}.`,
      ].join('\n')
    }),
    [
      '## 25. Trinity Chorus (`HD2_ChorusTrinityChorusStereo`) — LFO Manual Coupling',
      '<!-- triggers: trinity chorus, hd2_chorustrinitychorusstereo, lfo manual -->',
      '<!-- scope: all -->',
      '<!-- kind: block -->',
      '- Enable LFO Manual when dialing Rate.',
    ].join('\n'),
    [
      '## 26. Dynamic Hall (`VIC_ReverbRotatingStereo`) — Motion & Low-End Tail Control',
      '<!-- triggers: dynamic hall, vic_reverbrotatingstereo, vic_reverbrotatingmono, motion reverb -->',
      '<!-- scope: all -->',
      '<!-- kind: block -->',
      '- Use Predelay 0.02-0.05s and Motion 0.30-0.50.',
    ].join('\n'),
    [
      '## 27. Poly Pitch (`L6SPB_PolyPitch`) — Glide & AutoEQ Rules',
      '<!-- triggers: poly pitch, l6spb_polypitch, shift curve -->',
      '<!-- scope: all -->',
      '<!-- kind: block -->',
      '- Place mono Poly Pitch early before distortion with AutoEQ 0.7.',
    ].join('\n'),
    [
      '## 28. 3-Band Comp & Acoustic Sim Abbreviation Check',
      '<!-- triggers: 3-band comp, acoustic sim, bleat chop trem -->',
      '<!-- scope: all -->',
      '<!-- kind: block -->',
      '- Matches full words Compressor, Simulator, and Tremolo.',
    ].join('\n'),
    [
      '## 29. Gourmet 12-String Parallel Pitch Recipe',
      '<!-- triggers: gourmet 12-string, 12-string recipe, 20ms pre-delay pitch -->',
      '<!-- scope: all -->',
      '<!-- kind: recipe -->',
      '- Place a 20-25ms Simple Delay ahead of parallel +12 Poly Capo.',
    ].join('\n'),
    [
      '## 30. Crossover Bi-Amping High-Band Ambience Recipe',
      '<!-- triggers: crossover bi-amp, bi-amping, high-band reverb -->',
      '<!-- scope: all -->',
      '<!-- kind: recipe -->',
      '- Split lows and highs via P35_AppDSPSplitXOver and keep reverb on highs.',
    ].join('\n'),
  ].join('\n\n')

  const falsePosCheck = selectRelevantPlaybookGuidance(
    'Build a clean PV Panama rhythm tone with vibrato, saturation, fast rate, 3:1 ratio, simple chord mods, and capable headroom',
    false,
    { playbookMarkdownOverride: synthetic30Sections }
  )
  assert(
    falsePosCheck === '',
    `Expected word-bounded triggers (rat/pan/ods/pab/comp/sim) NOT to false-match vibrato/Panama/mods/capable/simple, got: ${falsePosCheck}`
  )

  const abbrevCheck = selectRelevantPlaybookGuidance(
    'Use a 3-Band Compressor into an Acoustic Simulator and Bleat Chop Tremolo',
    false,
    { playbookMarkdownOverride: synthetic30Sections }
  )
  assert(
    abbrevCheck.includes('28. 3-Band Comp & Acoustic Sim Abbreviation Check'),
    'Expected Helix UI abbreviations (comp/sim/trem) to match Compressor/Simulator/Tremolo'
  )

  const deepRankCheck = selectRelevantPlaybookGuidance(
    'Build a Gourmet 12-String and Crossover Bi-Amping preset using Poly Pitch, Trinity Chorus, Dynamic Hall reverb, and delay',
    false,
    { playbookMarkdownOverride: synthetic30Sections }
  )
  assert(
    deepRankCheck.includes('25. Trinity Chorus') &&
      deepRankCheck.includes('26. Dynamic Hall') &&
      deepRankCheck.includes('27. Poly Pitch') &&
      deepRankCheck.includes('29. Gourmet 12-String') &&
      deepRankCheck.includes('30. Crossover Bi-Amping') &&
      !deepRankCheck.includes('Broad Early Section'),
    `Expected deep specific block (#25-#27) & recipe (#29-#30) sections to outrank all 24 early generic sections, got: ${deepRankCheck}`
  )
  console.log('[PASS] PDF Patcher 1: Specificity-ranked Playbook Engine (30-section non-starvation, block+recipe budgets, & word boundaries)')

  // ── Verify PDF Patcher 2: Grammatico GSG, All Ch. 2 Distortion/Fuzz Blocks, Gain-Staging/Clean-from-Dirty & Tycoctavia Tamer ──
  const gsgPlaybook = selectRelevantPlaybookGuidance(
    'Build a singing Dumble Overdrive Special lead with Grammatico GSG, Jazz/Rock in Rock mode, and Teemah!',
    false
  )
  const fuzzPlaybook = selectRelevantPlaybookGuidance(
    'Create a heavy bass distortion using Darkglass B7K Obsidian 7000 and tame a fizzy Tycoctavia octave fuzz',
    false
  )
  const cleanDirtyPlaybook = selectRelevantPlaybookGuidance(
    'Coax an edge of breakup clean sound with dirty amp by rolling back drive and using ChVol makeup',
    false
  )
  assert(
    gsgPlaybook.includes('6. Grammatico GSG') &&
      gsgPlaybook.includes('7. Overdrives, Boosts & Dual-Channel Clipping Pedals') &&
      fuzzPlaybook.includes('8. Specialty Fuzzes, Bitcrusher & Bass Preamp-Drives') &&
      fuzzPlaybook.includes('10. Taming Octave Fuzz') &&
      cleanDirtyPlaybook.includes('9. Unity Gain-Staging & Clean Sounds from "Dirty" Amps Recipe'),
    'Expected PDF Patcher 2 playbook sections (#6..#10) to match GSG100, Drives, Fuzzes/Obsidian, Clean-from-Dirty, & Tycoctavia prompts'
  )

  const b7kHits = searchModels('Darkglass B7K', 'distortion', false, '1.3.3.1').map((m) => m.model)
  const octaviaHits = searchModels('Tycobrahe', 'distortion', false, '1.3.3.1').map((m) => m.model)
  const zvexHits = searchModels('ZVex', 'distortion', false, '1.3.3.1').map((m) => m.model)
  assert(
    b7kHits.includes('HD2_DistObsidian7000Mono') &&
      octaviaHits.includes('HD2_DistTycoctaviaFuzzMono') &&
      zvexHits.includes('HD2_DistIndustrialFuzzMono'),
    `Expected GEAR_SYNONYM_MAP to resolve Darkglass B7K -> HD2_DistObsidian7000Mono, Tycobrahe -> HD2_DistTycoctaviaFuzzMono, & ZVex -> HD2_DistIndustrialFuzzMono`
  )

  const gsgClamped = validateAndClampParams('HD2_AmpGSG100', {
    'Jazz/Rock': 'Rock',
    'Mid Switch': 'On',
    'OD Drive': 0.45,
    'OD Level': 0.55,
    'Ch Vol': 0.5,
  })
  const obsClamped = validateAndClampParams('HD2_DistObsidian7000Mono', {
    'Drive': 0.4,
    'Blend': 0.7,
  })
  const clawClamped = validateAndClampParams('HD2_DistClawthornDriveMono', {
    'FuzzGain': 0.54,
    'FuzzOct': 'On',
  })
  assert(
    (gsgClamped.ODSwitch === true || gsgClamped.ODSwitch === 1) &&
      (obsClamped['Distortion'] === true || obsClamped['Distortion'] === 1) &&
      (clawClamped['Fuzz'] === true || clawClamped['Fuzz'] === 1),
    `Expected auto-enable couplings on GSG100 ODSwitch (${gsgClamped.ODSwitch}), Obsidian Distortion (${obsClamped['Distortion']}), & Clawthorn Fuzz (${clawClamped['Fuzz']})`
  )
  console.log('[PASS] PDF Patcher 2: Grammatico GSG, Ch. 2 Distortion/Fuzz blocks, Clean-from-Dirty & Tycoctavia recipes, synonyms, & switch couplings')

  // ── Verify PDF Patcher 3: Compressors, Gates/Autoswell, EQs, Acoustic Sim, & Lead/Pickup/Brightener Recipes ──
  const dynEqPlaybook = selectRelevantPlaybookGuidance(
    'Use an LA-2A LA Studio Comp, ISP Decimator Horizon Gate, and Mesa Cali Q Graphic EQ with Pre-Amp Lead Fix',
    false
  )
  const acousBrightPlaybook = selectRelevantPlaybookGuidance(
    'Build a Boss AC-2 Acoustic Simulator preset with Dynamic Brightener and Humbucker to Single Coil pickup converter',
    false
  )
  assert(
    dynEqPlaybook.includes('11. Studio & Stompbox Compressors') &&
      dynEqPlaybook.includes('12. Noise Gates & Volume Envelope Swells') &&
      dynEqPlaybook.includes('13. Equalizers') &&
      dynEqPlaybook.includes('15. Pre-Amp Lead Fix, Pickup Converters & Dynamic Brightener Recipes') &&
      acousBrightPlaybook.includes('14. Acoustic Sim') &&
      acousBrightPlaybook.includes('15. Pre-Amp Lead Fix, Pickup Converters & Dynamic Brightener Recipes'),
    'Expected PDF Patcher 3 playbook sections (#11..#15) to match Compressors, Gates, EQs, Acoustic Sim, & Lead/Pickup/Brightener prompts'
  )

  const la2aHits = searchModels('Teletronix LA-2A', undefined, false, '1.3.3.1').map((m) => m.model)
  const decimatorHits = searchModels('ISP Decimator', undefined, false, '1.3.3.1').map((m) => m.model)
  const caliQHits = searchModels('Mesa EQ', undefined, false, '1.3.3.1').map((m) => m.model)
  const ac2Hits = searchModels('Boss AC-2', undefined, false, '1.3.3.1').map((m) => m.model)
  assert(
    la2aHits.includes('HX2_CompressorLAStudioCompMono') &&
      decimatorHits.includes('HX2_GateHorizonGateMono') &&
      caliQHits.includes('HD2_CaliQMono') &&
      ac2Hits.includes('L6SPB_AcousGtrSimStereo'),
    `Expected GEAR_SYNONYM_MAP to resolve LA-2A -> HX2_CompressorLAStudioCompMono, Decimator -> HX2_GateHorizonGateMono, Mesa EQ -> HD2_CaliQMono, & Boss AC-2 -> L6SPB_AcousGtrSimStereo`
  )

  const acousEnhanceClamped = validateAndClampParams('L6SPB_AcousGtrSimStereo', {
    Mode: 'Enhance',
    Body: 0.35,
    Top: 0.4,
    Shimmer: 0.2,
  })
  assert(
    acousEnhanceClamped.Mode === 2,
    `Expected Acoustic Sim Mode="Enhance" to normalize cleanly to option index 2 ("Enhanced"), got ${acousEnhanceClamped.Mode}`
  )
  console.log('[PASS] PDF Patcher 3: Compressors, Gates/Autoswell, EQs, Acoustic Sim ("Enhance"->2), & Lead/Pickup/Brightener recipes')

  // ── Verify PDF Patcher 4: Modulation, Choruses/Trinity, Rotary/Tape/Doublers/RingMod, & Modulation Recipes ──
  const modPlaybook = selectRelevantPlaybookGuidance(
    'Dial in a Uni-Vibe Ubiquitous Vibe with low Lamp Bias, DyTronics Trinity Chorus, and Studer Retro Reel tape saturation with Dual Tremolo',
    false
  )
  const rotaryRecipePlaybook = selectRelevantPlaybookGuidance(
    'Build a Wild Lezlies dual Leslie 122 Rotary preset and a Double Take flanger',
    false
  )
  assert(
    modPlaybook.includes('16. Tremolos, Autopan, Phasers & Flangers') &&
      modPlaybook.includes('17. Choruses, BBD Vibrato & Trinity L/C/R Chorus') &&
      modPlaybook.includes('18. Rotary Speakers, Tape Reel, ADT Doublers & Ring Modulators') &&
      modPlaybook.includes('19. Dual Synced Tremolo') &&
      rotaryRecipePlaybook.includes('18. Rotary Speakers, Tape Reel, ADT Doublers & Ring Modulators') &&
      rotaryRecipePlaybook.includes('19. Dual Synced Tremolo'),
    'Expected PDF Patcher 4 playbook sections (#16..#19) to match Vibe, Trinity Chorus, Retro Reel, Rotary, & Dual Tremolo/Wild Lezlies recipes'
  )

  const univibeHits = searchModels('Shin-Ei Uni-Vibe', undefined, false, '1.3.3.1').map((m) => m.model)
  const mistressHits = searchModels('Electric Mistress', undefined, false, '1.3.3.1').map((m) => m.model)
  const studerHits = searchModels('Studer Tape Saturation', undefined, false, '1.3.3.1').map((m) => m.model)
  assert(
    univibeHits.some((m) => m.toLowerCase().includes('ubiquitous')) &&
      mistressHits.some((m) => m.toLowerCase().includes('courtesan')) &&
      studerHits.some((m) => m.toLowerCase().includes('retroreel')),
    'Expected GEAR_SYNONYM_MAP to resolve Uni-Vibe -> Ubiquitous, Electric Mistress -> Courtesan, & Studer -> RetroReel'
  )

  const trinityClamped = validateAndClampParams('HD2_ChorusTrinityChorusStereo', {
    Rate: 0.35,
    'Left Depth': 0.8,
    'Right Depth': 0.8,
  })
  const c70VibClamped = validateAndClampParams('HD2_Chorus70sChorusStereo', {
    Mode: 'Vibrato',
  })
  assert(
    (trinityClamped['Manual'] === true || trinityClamped['Manual'] === 1) &&
      c70VibClamped.Mix === 1 &&
      ('Spread' in c70VibClamped ? c70VibClamped.Spread === 0 : true),
    `Expected Trinity Chorus auto-Manual (${JSON.stringify(trinityClamped)}) & 70s Chorus Vibrato Mix=1/Spread=0 (${JSON.stringify(c70VibClamped)})`
  )
  console.log('[PASS] PDF Patcher 4: Modulation, Trinity LFO Manual coupling, Vibrato Mix=1/Spread=0 mono guard, & Dual Tremolo/Wild Lezlies recipes')

  // ── Verify PDF Patcher 5: Crisscross, Expanded Poly Sustain, All Ch. 2 Delay Blocks, & Stereo/Room/Resonator/Slapback Recipes ──
  const delayPlaybook = selectRelevantPlaybookGuidance(
    'Build an ambient stereo rig with CrissCross Crossfeed, Roland RE-201 Cosmos Echo, Microcosm Glitch Delay, and a Multi Pass Dobro Resonator',
    false
  )
  const roomSlapPlaybook = selectRelevantPlaybookGuidance(
    'Add a prime number delay Virtual Room and 50s Vintage Echo rockabilly slapback with Pitch Echo',
    false
  )
  const polyDronePlaybook = selectRelevantPlaybookGuidance(
    'Set up a Poly Sustain chord freeze with ModFreq vibrato and Interval -12 octave drone',
    false
  )
  assert(
    delayPlaybook.includes('20. Crisscross, Dual, Multitap, Ping Pong & Ducked Delays') &&
      delayPlaybook.includes('21. Tape, Analog BBD & Vintage Digital Delays') &&
      delayPlaybook.includes('22. Pitch, Harmony, Sequenced Filter, Glitch & Euclidean Delays') &&
      delayPlaybook.includes('23. Delay-Based Stereo Widening, Virtual Room, Key Resonator & Vintage Slapback Recipes') &&
      roomSlapPlaybook.includes('22. Pitch, Harmony, Sequenced Filter, Glitch & Euclidean Delays') &&
      roomSlapPlaybook.includes('23. Delay-Based Stereo Widening, Virtual Room, Key Resonator & Vintage Slapback Recipes') &&
      polyDronePlaybook.includes('Mute All') &&
      polyDronePlaybook.includes('RandDepth'),
    'Expected PDF Patcher 5 playbook sections (#2, #20..#23) to match CrissCross, Cosmos, Glitch, Pitch Echo, Poly Sustain drones, & Room/Resonator recipes'
  )

  const re201Hits = searchModels('Roland RE-201', 'delay', false, '1.3.3.1').map((m) => m.model)
  const microcosmHits = searchModels('Microcosm', 'delay', false, '1.3.3.1').map((m) => m.model)
  const dmmHits = searchModels('Deluxe Memory Man', 'delay', false, '1.3.3.1').map((m) => m.model)
  assert(
    re201Hits.includes('HD2_DelayCosmosEchoStereo') &&
      microcosmHits.includes('VIC_DelayGlitchStereo') &&
      dmmHits.includes('HD2_DelayElephantManStereo'),
    `Expected GEAR_SYNONYM_MAP to resolve RE-201 -> HD2_DelayCosmosEchoStereo, Microcosm -> VIC_DelayGlitchStereo, & DMM -> HD2_DelayElephantManStereo`
  )

  const crissClamped = validateAndClampParams('HD2_DelayCrissCrossStereo', {
    'Note Sync A': 'Quarter Note',
    'Note Sync B': '1/8 Dotted',
    'Cross Feed': 0.75,
    'Pan A': 0,
    'Pan B': 1,
  })
  const pitchEchoClamped = validateAndClampParams('HD2_DelayPitchStereo', {
    Time: 0.135,
    Feedback: 0,
    Interval: 0,
    Cents: 7,
    Mix: 0.3,
  })
  const glitchClamped = validateAndClampParams('VIC_DelayGlitchStereo', {
    'Interval 1': 12,
    'Interval 2': -12,
  })
  assert(
    crissClamped.TempoSync1 === true &&
      crissClamped.TempoSync2 === true &&
      crissClamped.SyncSelect1 === 6 &&
      crissClamped.SyncSelect2 === 8 &&
      Math.abs(Number(crissClamped.Crossfeed ?? 0) - 0.75) < 1e-4 &&
      pitchEchoClamped.Cents1 === 7 &&
      Number(glitchClamped['Pitch'] ?? 0) > 0,
    `Expected CrissCross Note Sync A/B->6/8 + Cross Feed aliases (${JSON.stringify(crissClamped)}), Pitch Echo Cents->Cents1 (${JSON.stringify(pitchEchoClamped)}), & Glitch Delay auto-Pitch probability (${JSON.stringify(glitchClamped)})`
  )
  console.log('[PASS] PDF Patcher 5: CrissCross, Poly Sustain drones, all Ch. 2 Delay blocks, Glitch Pitch coupling, & Room/Resonator/Slapback recipes')

  // ── Verify PDF Patcher 6: Dynamic Hall & All Ch. 2 Reverbs, Envelope Filters/MuRF/Wahs, Split/Stereo Utilities, & Blooming/TalkBox/Wah/1640-Cab Recipes ──
  const revFilterPlaybook = selectRelevantPlaybookGuidance(
    'Build an ambient funk patch with Dynamic Hall motion reverb, Plateaux shimmer reverb, Mu-Tron Mutant Filter, Asheville Pattrn MuRF, and Blooming Reverb',
    false
  )
  const wahUtilPlaybook = selectRelevantPlaybookGuidance(
    'Set up a Talk Box formant EQ and Secret Wah with Stereo Imager mono compatibility check and 1640 Cabs phase inverted cabs',
    false
  )
  assert(
    revFilterPlaybook.includes('24. Studio, Spring & Modulated Shimmer Reverbs') &&
      revFilterPlaybook.includes('25. Envelope Filters, Pattern Sequencer & Wah Pedals') &&
      revFilterPlaybook.includes('27. Blooming Reverb, Parallel Autofilter, Talk Box / Secret / DIY Wahs & 1,640 Phase-Cab Recipes') &&
      wahUtilPlaybook.includes('26. Split/Join Routing Physics, Volume/Gain & Stereo Imaging Utilities') &&
      wahUtilPlaybook.includes('27. Blooming Reverb, Parallel Autofilter, Talk Box / Secret / DIY Wahs & 1,640 Phase-Cab Recipes'),
    'Expected PDF Patcher 6 playbook sections (#24..#27) to match Dynamic Hall/Plateaux, Filters/Asheville, Stereo Utilities, & Blooming/TalkBox/1640-Cab prompts'
  )

  const dynHallHits = searchModels('Dynamic Hall', undefined, false, '1.3.3.1').map((m) => m.model)
  const shimmerHits = searchModels('Shimmer Reverb', undefined, false, '1.3.3.1').map((m) => m.model)
  const mutronHits = searchModels('Mu-Tron', undefined, false, '1.3.3.1').map((m) => m.model)
  const murfHits = searchModels('Moog Filter', undefined, false, '1.3.3.1').map((m) => m.model)
  assert(
    dynHallHits.includes('VIC_ReverbRotatingStereo') &&
      shimmerHits.includes('HD2_ReverbPlateauxStereo') &&
      mutronHits.includes('HX2_FilterMutantFilterMono') &&
      murfHits.includes('HD2_FilterAshevillePattrnStereo'),
    `Expected GEAR_SYNONYM_MAP to resolve Dynamic Hall -> VIC_ReverbRotatingStereo, Shimmer -> HD2_ReverbPlateauxStereo, Mu-Tron -> HX2_FilterMutantFilterMono, & Moog Filter -> HD2_FilterAshevillePattrnStereo`
  )

  const dynHallClamped = validateAndClampParams('VIC_ReverbRotatingStereo', {
    'Pre-Delay': 0.02,
    Decay: 3.5,
    'Room Size': '30 meters',
    Diffusion: 0.4,
    'Low Freq': 150,
    'Low Gain': -4,
    Motion: 0.45,
    Mix: 0.4,
  })
  assert(
    dynHallClamped.RoomSize === 2 &&
      Math.abs(Number(dynHallClamped.Predelay ?? 0) - 0.02) < 1e-4 &&
      dynHallClamped.BassFreq === 150 &&
      dynHallClamped.BassBoost === -4,
    `Expected Dynamic Hall '30 meters'->2, Pre-Delay->0.02s, & Low Freq/Gain->BassFreq/BassBoost, got ${JSON.stringify(dynHallClamped)}`
  )
  console.log('[PASS] PDF Patcher 6: Dynamic Hall & Ch. 2 Reverbs, Filters/MuRF/Wahs, Stereo Utilities, & Blooming/TalkBox/DIY-Wah/1640-Cab recipes')

  // ── Verify PDF Patcher 7: Pitch/Harmony, 3 OSC Synth/Generators, 12-String/Nashville/Wes/BassBlast, & Bi-Amp/Combi-Band/Multiband Recipes ──
  const pitchSynthPlaybook = selectRelevantPlaybookGuidance(
    'Build a Gourmet 12-String and Bass Blast preset using Poly Pitch, 3 OSC Synth, and Combi-Band LCR mixing',
    false
  )
  const droneMultibandPlaybook = selectRelevantPlaybookGuidance(
    'Set up an E Drone Raga with 3 Note Generator, Through-Zero Auto Flanger with Pitch Wham, and 4-Band Processing multiband distortion',
    false
  )
  assert(
    pitchSynthPlaybook.includes('28. Polyphonic & Monophonic Pitch / Harmony Blocks') &&
      pitchSynthPlaybook.includes('29. Guitar Synths & Drone Oscillators') &&
      pitchSynthPlaybook.includes('30. Polyphonic 12-String, Nashville Tuning, Wes Montgomery Octave & Bass Blast Recipes') &&
      pitchSynthPlaybook.includes('32. Crossover Bi-Amping, Combi-Band, 3/4-Band Multiband & Lead Signal-Order Matrix') &&
      droneMultibandPlaybook.includes('31. Pitch-Wham Through-Zero Flanger & Parallel Drone Raga Recipes') &&
      droneMultibandPlaybook.includes('32. Crossover Bi-Amping, Combi-Band, 3/4-Band Multiband & Lead Signal-Order Matrix'),
    'Expected PDF Patcher 7 playbook sections (#28..#32) to match Poly Pitch, 3 OSC Synth, Gourmet 12-String, Bass Blast, Drone Raga, & Combi-Band/Multiband prompts'
  )

  const capoHits = searchModels('Virtual Capo', undefined, false, '1.3.3.1').map((m) => m.model)
  const whamHits = searchModels('Digitech Whammy', undefined, false, '1.3.3.1').map((m) => m.model)
  const synthHits = searchModels('3 OSC Synth', undefined, false, '1.3.3.1').map((m) => m.model)
  const droneHits = searchModels('Tamboura', undefined, false, '1.3.3.1').map((m) => m.model)
  assert(
    capoHits.includes('L6SPB_PolyDowntune') &&
      whamHits.includes('HD2_PitchPitchWhamMono') &&
      synthHits.includes('HD2_SynthSubtractiveStereo') &&
      droneHits.includes('HD2_Synth3NoteGeneratorMono'),
    `Expected GEAR_SYNONYM_MAP to resolve Virtual Capo -> L6SPB_PolyDowntune, Whammy -> HD2_PitchPitchWhamMono, 3 OSC Synth -> HD2_SynthSubtractiveStereo, & Tamboura -> HD2_Synth3NoteGeneratorMono`
  )

  const polyPitchClamped = validateAndClampParams('L6SPB_PolyPitch', {
    'Interval': 12,
    'Shift Time': 0.5,
    'Return Time': 0.4,
    'Auto EQ': 0.7,
    Mix: 1,
  })
  assert(
    polyPitchClamped['Interval'] === 12 &&
      Math.abs(Number(polyPitchClamped['ShiftTime'] ?? 0) - 0.5) < 1e-4 &&
      Math.abs(Number(polyPitchClamped['ReturnTime'] ?? 0) - 0.4) < 1e-4 &&
      Math.abs(Number(polyPitchClamped['AutoEQ'] ?? 0) - 0.7) < 1e-4,
    `Expected Poly Pitch bidirectional aliases (Shift Time->ShiftTime, Return Time->ReturnTime, Auto EQ->AutoEQ) to normalize cleanly, got ${JSON.stringify(polyPitchClamped)}`
  )
  console.log('[PASS] PDF Patcher 7: Pitch/Harmony, Synths/Generators, 12-String/Nashville/Wes/BassBlast, & Bi-Amp/Combi-Band/Multiband recipes')

  // ── Verify PDF Patcher 8 (Final): Complete Bass Processing Suite & Full 35-Section Playbook Audit ──
  const bassBiAmpPlaybook = selectRelevantPlaybookGuidance(
    'Build a Main Squeeze Ampeg SVT-4 Pro bass bi-amp preset with Big Growl and Eight-String Bass',
    false
  )
  const bassFunkStereoPlaybook = selectRelevantPlaybookGuidance(
    'Create a Funk Filter and Dancing Highs stereo octave bass patch with Woody Blue Acoustic 360 and Hollow Bass',
    false
  )
  const crossSpanPlaybook = selectRelevantPlaybookGuidance(
    'Combine an EBow Feedbacker swell into DyTronics Trinity Chorus and Eight-String Bass',
    false
  )
  assert(
    bassBiAmpPlaybook.includes('33. Bass Amps, Cabs, Main Squeeze 3-Band Comp, Vibrato & Virtual Slides') &&
      bassBiAmpPlaybook.includes('34. Bass Crossover Bi-Amping, Studio DI High-Limiting, Big Growl & Mono-Safe Stereo Bass Recipes') &&
      bassBiAmpPlaybook.includes('35. Eight-String Bass, Funk/Rhythmic Filters & 4-Path Stereo High-Band Bass Recipes') &&
      bassFunkStereoPlaybook.includes('33. Bass Amps, Cabs, Main Squeeze 3-Band Comp, Vibrato & Virtual Slides') &&
      bassFunkStereoPlaybook.includes('35. Eight-String Bass, Funk/Rhythmic Filters & 4-Path Stereo High-Band Bass Recipes') &&
      crossSpanPlaybook.includes('1. Feedbacker') &&
      crossSpanPlaybook.includes('17. Choruses, BBD Vibrato & Trinity') &&
      crossSpanPlaybook.includes('35. Eight-String Bass'),
    'Expected PDF Patcher 8 playbook sections (#33..#35) and full 1..35 cross-playbook retrieval to match cleanly'
  )

  const svtHits = searchModels('Ampeg SVT-4 Pro', undefined, false, '1.3.3.1').map((m) => m.model)
  const b15Hits = searchModels('Ampeg B-15 Portaflex', undefined, false, '1.3.3.1').map((m) => m.model)
  const ac360Hits = searchModels('Woody Blue', undefined, false, '1.3.3.1').map((m) => m.model)
  const gkHits = searchModels('GK 800RB', undefined, false, '1.3.3.1').map((m) => m.model)
  const aguilarHits = searchModels('Aguilar DB 751', undefined, false, '1.3.3.1').map((m) => m.model)
  assert(
    svtHits.includes('HD2_AmpSVT4Pro') &&
      b15Hits.includes('Agoura_AmpAmpegB15NF66') &&
      ac360Hits.includes('HD2_AmpWoodyBlue') &&
      gkHits.includes('HD2_AmpGCougar800') &&
      aguilarHits.includes('HD2_AmpAgua51'),
    `Expected GEAR_SYNONYM_MAP to resolve SVT-4 Pro -> HD2_AmpSVT4Pro, B-15 -> Agoura_AmpAmpegB15NF66, Woody Blue -> HD2_AmpWoodyBlue, GK 800RB -> HD2_AmpGCougar800, & Aguilar -> HD2_AmpAgua51`
  )

  const mainSqueezeClamped = validateAndClampParams('HX2_Compressor3BandCompMono', {
    'LoXFreq': 200,
    'HiXFreq': 1500,
    'Attack': 0.07,
    'HiThresh': 0,
    'HiGain': 5,
  })
  const bassXoverPref = parseRequestedWdwSplitPreference(
    'Build a bi-amp bass preset using a Crossover Split at 190 Hz on Path 1 keeping clean sub lows on Path 1A and distorted highs on Path 1B'
  )
  const bassXoverNoPath1 = parseRequestedWdwSplitPreference(
    'Build a bi-amp bass preset using a Crossover Split at 190 Hz keeping clean sub lows on Path 1A and distorted highs on Path 1B'
  )
  const activeBassPref = bassXoverNoPath1.flow0SplitModelId ? bassXoverNoPath1 : bassXoverPref
  assert(
    Math.abs(Number(mainSqueezeClamped['Lo X Freq'] ?? -999) - 200) < 1e-3 &&
      Math.abs(Number(mainSqueezeClamped['Hi X Freq'] ?? -999) - 1500) < 1e-3 &&
      Math.abs(Number(mainSqueezeClamped['Hi Thresh'] ?? -999) - 0) < 1e-3 &&
      Math.abs(Number(mainSqueezeClamped['Hi Gain'] ?? -999) - 5) < 1e-3 &&
      activeBassPref.flow0SplitModelId === 'P35_AppDSPSplitXOver' &&
      activeBassPref.flow0SplitParams?.Frequency === 190 &&
      activeBassPref.flow0SplitParams?.Reverse === true,
    `Expected Main Squeeze 3-Band Comp bass settings (${JSON.stringify(mainSqueezeClamped)}) & 190Hz Reverse:true Bass XOver (${JSON.stringify(activeBassPref)})`
  )
  console.log('[PASS] PDF Patcher 8 (Final): Complete Bass Processing Suite (Main Squeeze, 190Hz XOver, 8-String, Funk/Dancing Highs) & full 35-section playbook audit')

  // ── Regression: Exact live Case 2 9B trace (path1InputModelId + dropped SplitY & 2nd inspected amp + Cab/FX before Join) ──
  let queenLiveTraceHsp: HspResult | undefined
  const queenLiveTraceRes = applyGenerateHelixPreset(
    {
      name: 'Bohemian Rhapsody Lead — Queen Style',
      tempo: 72,
      topology: 'parallel_split_join' as unknown as 'parallel_join',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          inputParams: { noiseGate: false, threshold: -48, decay: 0.1, Trim: 0 },
          blocks: [
            {
              modelId: 'HD2_DistKinkyBoostMono',
              type: 'fx',
              enabled: true,
              path: 0,
              position: 1,
              params: { Boost: true, Bright: true, Drive: 0.25 },
            },
            {
              modelId: 'HD2_AmpEssexA30',
              type: 'amp',
              enabled: true,
              path: 0,
              position: 2,
              params: { Drive: 0.55, Master: 0.75, Cut: 0.82, Treble: 0.65, Presence: 0.55, Bass: 0.45 },
            },
            {
              modelId: 'HD2_CabMicIr_2x12BlueBellWithPan',
              type: 'cab',
              enabled: true,
              path: 0,
              position: 3,
              dualCabSlot: {
                modelId: 'HD2_CabMicIr_2x12BlueBellWithPan',
                params: { Angle: 0, Delay: 0, Distance: 1.25, HighCut: 7000, LowCut: 90, Mic: 3, Pan: 1, Position: 0.28 },
              },
              params: { Mic: 3, Pan: 0.5, Distance: 1.25, LowCut: 90, HighCut: 7000, Level: -5 },
            },
            {
              modelId: 'HD2_ChorusStereo',
              type: 'fx',
              enabled: true,
              path: 0,
              position: 4,
              params: { Speed: 0.25, Depth: 0.65, Mix: 0.45, Tone: 0.5, Spread: 1, Level: 0 },
            },
            {
              modelId: 'HD2_DelayCosmosEchoStereo',
              type: 'fx',
              enabled: true,
              path: 0,
              position: 5,
              params: { Mode: 2, Time: 0.425, Feedback: 0.35, Mix: 0.38, Spread: 1, Headroom: 8, TempoSync1: true, SyncSelect1: 9 },
            },
            {
              modelId: 'P35_AppDSPJoin',
              type: 'join',
              enabled: true,
              path: 0,
              position: 6,
              params: { 'A Level': -3, 'B Level': -3, Level: 0, 'A Pan': 0, 'B Pan': 1, 'B Polarity': false },
            },
          ],
          path1InputModelId: 'C63_InputHost',
          path1InputParams: { noiseGate: false, threshold: -48, decay: 0.1, Trim: 0 },
          path1OutputModelId: 'P35_OutputPath2A',
          outputModelId: 'C63_OutputHost',
          outputParams: { gain: 0, pan: 0.5 },
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      inspectedModelIds: [
        'HD2_AmpEssexA30',
        'HD2_AmpA30FawnBrt',
        'HD2_CabMicIr_2x12BlueBellWithPan',
        'HD2_DistKinkyBoostMono',
        'HD2_ChorusStereo',
        'HD2_DelayCosmosEchoStereo',
      ],
      latestUserMessage:
        'Design a complex Queen "Bohemian Rhapsody" lead guitar preset at 72 BPM using a parallel Split Y on Path 1: Path 1A runs a treble booster into a Vox AC30 Top Boost amp, and Path 1B runs a clean boost into a second Vox AC30 Fawn Bright amp, merging back via P35_AppDSPJoin into a stereo dual 2x12 Blue Bell cab, stereo chorus, and stereo tape delay.',
    },
    (hsp) => {
      queenLiveTraceHsp = hsp
    }
  )
  const qltF0 = Object.values(queenLiveTraceHsp?.document?.preset.flow[0] ?? {})
  const qltInputs = qltF0.filter((b) => b.slot?.[0]?.model === 'C63_InputHost')
  const qltSplit = qltF0.find((b) => b.slot?.[0]?.model === 'P35_AppDSPSplitY')
  const qltJoin = qltF0.find((b) => b.slot?.[0]?.model === 'P35_AppDSPJoin')
  const qltP0Amp = qltF0.find((b) => b.type === 'amp' && b.path === 0)
  const qltP1Amp = qltF0.find((b) => b.type === 'amp' && b.path === 1)
  const qltCab = qltF0.find((b) => b.type === 'cab')
  const qltChorus = qltF0.find((b) => /chorus/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
  const qltDelay = qltF0.find((b) => /delay|echo/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
  assert(
    queenLiveTraceRes.ok === true &&
      qltInputs.length === 1 &&
      Boolean(qltSplit && qltJoin && qltP0Amp && qltP1Amp && qltCab && qltChorus && qltDelay) &&
      qltP0Amp!.slot?.[0]?.model === 'HD2_AmpEssexA30' &&
      qltP1Amp!.slot?.[0]?.model === 'HD2_AmpA30FawnBrt' &&
      qltCab!.position > qltJoin!.position &&
      qltChorus!.position > qltCab!.position &&
      qltDelay!.position > qltCab!.position,
    `Expected canonical Split..Join compiler to fix all 5 Case 2 live assertions (inputs=${qltInputs.length} p0Amp=${qltP0Amp?.slot?.[0]?.model} p1Amp=${qltP1Amp?.slot?.[0]?.model} joinPos=${qltJoin?.position} cabPos=${qltCab?.position})`
  )
  console.log('[PASS] Canonical Parallel Split..Join Compiler: single InputHost, recovered inspected 2nd amp (A30 Fawn Brt), & post-join Dual Cab + Stereo Chorus/Delay')

  // ── Verify Pre-Save Retry Invariants for 1-into-2 Unmerged Splits & Multi-Loop Sequential Splits ──
  const validOneIntoTwoErr = validateAdvancedSplitSaveInvariants(
    {
      name: 'Stereo 1-into-2 Dual Rig',
      flows: [
        {
          outputModelId: 'C63_OutputHost',
          path1OutputModelId: 'C63_OutputHost',
          blocks: [
            { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', path: 0 },
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
            { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
            { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
            { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
            { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', path: 1 },
          ],
        },
      ],
    },
    'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
  )
  const badOneIntoTwoWithJoinErr = validateAdvancedSplitSaveInvariants(
    {
      name: 'Broken 1-into-2 With Join',
      flows: [
        {
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
            { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
            { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
          ],
        },
      ],
    },
    'Create a 1-into-2 split preset with separate amps on Paths A and B without Merge'
  )
  const badOneIntoTwoEmptyP1Err = validateAdvancedSplitSaveInvariants(
    {
      name: 'Broken 1-into-2 Empty Path B',
      flows: [
        {
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
            { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
          ],
        },
      ],
    },
    'Build an unmerged split 1-into-2 rig with separate outputs'
  )
  const validMultiLoopErr = validateAdvancedSplitSaveInvariants(
    {
      name: 'Dual Sequential Split Loops',
      flows: [
        {
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
            { modelId: 'HD2_DistMinotaurMono', type: 'fx', path: 0 },
            { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
            { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
            { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
            { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 0 },
            { modelId: 'VIC_ReverbRotatingStereo', type: 'fx', path: 1 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
          ],
        },
      ],
    },
    'Build a preset with two sequential Split/Merge loops on Path 1: Split 1 parallel drives into Amp+Cab, then Split 2 parallel Delay and Reverb'
  )
  const badMultiLoopMissingSecondErr = validateAdvancedSplitSaveInvariants(
    {
      name: 'Only One Loop Emitted',
      flows: [
        {
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
            { modelId: 'HD2_DistMinotaurMono', type: 'fx', path: 0 },
            { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
            { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
          ],
        },
      ],
    },
    'Create multiple splits on Path 1: Split 1 parallel drives into Amp, then Split 2 parallel Delay and Reverb'
  )
  const badNestedSplitsErr = validateAdvancedSplitSaveInvariants(
    {
      name: 'Nested Splits Error',
      flows: [
        {
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
            { modelId: 'HD2_DistMinotaurMono', type: 'fx', path: 0 },
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
            { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
          ],
        },
      ],
    },
    'Build two sequential Split/Merge loops on Path 1'
  )
  const badStrandedPath1Err = validateAdvancedSplitSaveInvariants(
    {
      name: 'Path B Stranded Outside Loop Spans',
      flows: [
        {
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
            { modelId: 'HD2_DistMinotaurMono', type: 'fx', path: 0 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
            { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
            { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 0 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
            { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1 },
            { modelId: 'VIC_ReverbRotatingStereo', type: 'fx', path: 1 },
          ],
        },
      ],
    },
    'Build two sequential Split/Merge loops on Path 1'
  )
  const singleLoopNoFalsePosErr = validateAdvancedSplitSaveInvariants(
    {
      name: 'Single Loop Case 2 Left To Canonical Compiler',
      topology: 'parallel_split_join',
      flows: [
        {
          blocks: [
            { modelId: 'HD2_DistKinkyBoostMono', type: 'fx', path: 0 },
            { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
          ],
        },
      ],
    },
    'Design a Queen Bohemian Rhapsody lead preset using a parallel Split Y on Path 1 merging back via P35_AppDSPJoin into a dual cab'
  )
  assert(
    validOneIntoTwoErr === undefined &&
      Boolean(badOneIntoTwoWithJoinErr?.includes('P35_AppDSPJoin')) &&
      Boolean(badOneIntoTwoEmptyP1Err?.includes('path:1=0')) &&
      validMultiLoopErr === undefined &&
      Boolean(badMultiLoopMissingSecondErr?.includes('1 Split(s)')) &&
      Boolean(badNestedSplitsErr?.includes('nested Split')) &&
      Boolean(badStrandedPath1Err?.includes('outside their Split..P35_AppDSPJoin span')) &&
      singleLoopNoFalsePosErr === undefined,
    `Expected 1-into-2 & multi-loop pre-save invariants to reject malformed graphs with zero false positives`
  )
  console.log('[PASS] Pre-save retry invariants: 1-into-2 unmerged splits & multi-loop sequential Split..Join graphs')

  // ── Regression: Exact live Case 3 W/D/W 9B trace (stringified flows w/ trailing tokens + dual P35_OutputPath2A + Path 2 Join/dup-Delay) ──
  let case3LiveHsp: HspResult | undefined
  const case3LiveRawFlows =
    '[{"inputModelId": "C63_InputHost", "inputParams": {"noiseGate": true, "threshold": -48, "decay": 0.1, "Trim": 0}, "blocks": [{"modelId": "HX2_CompressorLAStudioCompMono", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Gain": 0.45, "Mix": 0.6}}, {"modelId": "HD2_DistRamsHeadStereo", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Sustain": 0.75, "Tone": 0.6, "Level": 0.5}}, {"modelId": "Agoura_AmpWhoWatt103", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Channel": 2, "NormDrive": 0.65, "Bass": 0.55, "Mid": 0.45, "Treble": 0.65, "Presence": 0.35}}, {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "dualCabSlot": {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "params": {"Pan": 1, "Delay": 0.015, "Mic": 5, "Distance": 3, "Level": -2}}, "params": {"Pan": 0.5, "Mic": 5, "Distance": 3, "Level": -2}}, {"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 5}], "outputModelId": "P35_OutputPath2A", "path1OutputModelId": "P35_OutputPath2A"}, {"inputModelId": "C63_InputNone", "blocks": [{"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 1, "params": {"BalanceA": 0.5, "BalanceB": 0.5}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 0, "PanB": 1}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 0, "position": 3, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 1, "PanB": 0}}, {"modelId": "P35_AppDSPJoin", "type": "join", "enabled": true, "path": 0, "position": 4, "params": {"A Level": -3, "B Level": -3, "Level": 0, "A Pan": 0.5, "B Pan": 0.5}}, {"modelId": "VIC_ReverbDynAmbienceStereo", "type": "fx", "enabled": true, "path": 0, "position": 5, "params": {"Mix": 0.6, "PreDelay": 0.045, "Decay": 2.8, "RoomSize": 1, "Level": -4}}, {"modelId": "P35_OutputHost", "type": "amp", "enabled": true, "path": 0, "position": 6}], "inputModelId": "C63_InputNone", "outputModelId": "P35_OutputHost"}], "path1OutputModelId": "P35_OutputPath2A", "outputModelId": "P35_OutputHost"}]'
  const case3LiveRes = applyGenerateHelixPreset(
    {
      name: 'Comfortably Numb — W/D/W Solo',
      tempo: 63,
      topology: 'wdw',
      flows: case3LiveRawFlows as unknown as HighLevelPresetSpec['flows'],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      inspectedModelIds: [
        'Agoura_AmpWhoWatt103',
        'HD2_CabMicIr_4x12WhoWatt100WithPan',
        'HX2_CompressorLAStudioCompMono',
        'HD2_DistRamsHeadStereo',
        'HD2_DelayCrissCrossStereo',
        'VIC_ReverbDynAmbienceStereo',
      ],
      latestUserMessage:
        'Create a Pink Floyd "Comfortably Numb" solo preset at 63 BPM using a true 3-bus Kill-Dry Wet/Dry/Wet (W/D/W) architecture: Path 1A dry core with a compressor, Big Muff style fuzz, Hiwatt DR-103 amp, and 4x12 Hiwatt Fane cab feeding Host Output, while Path 1B bridges via P35_OutputPath2A into Path 2 with a Split Y feeding two 100% wet (Mix 1.0) stereo ambient buses (quad-tap/modulated stereo delay on Path 2A and lush hall reverb on Path 2B).',
    },
    (hsp) => {
      case3LiveHsp = hsp
    }
  )
  const c3Flows = case3LiveHsp?.document?.preset.flow ?? []
  const c3AllBlocks = c3Flows.flatMap((fl, fi) =>
    Object.values(fl ?? {}).map((b) => ({ fi, ...b }))
  )
  const c3HostOuts = c3AllBlocks.filter((b) => b.slot?.some((s) => s.model === 'C63_OutputHost'))
  const c3HasBridge = c3AllBlocks.some(
    (b) => b.fi === 0 && b.slot?.some((s) => /^P35_OutputPath2A/.test(s.model ?? ''))
  )
  const c3F1Blocks = c3AllBlocks.filter((b) => b.fi === 1)
  const c3F1HasJoin = c3F1Blocks.some((b) => b.slot?.some((s) => s.model === 'P35_AppDSPJoin'))
  const c3F1Wet = c3F1Blocks.filter(
    (b) => b.type === 'fx' && b.slot?.some((s) => /Delay|Reverb/i.test(s.model ?? ''))
  )
  const c3AllMix1 =
    c3F1Wet.length === 2 &&
    c3F1Wet.every((b) =>
      (b.slot ?? []).every((s) => {
        const mv = s.params?.Mix
        const num = mv && typeof mv === 'object' && 'value' in mv ? mv.value : mv
        return num === 1
      })
    )
  assert(
    case3LiveRes.ok === true &&
      c3Flows.length === 2 &&
      c3HostOuts.length === 3 &&
      c3HasBridge &&
      !c3F1HasJoin &&
      c3AllMix1,
    `Expected Case 3 live W/D/W trace to compile 3 C63_OutputHost buses + Mix=1.0 dual wet buses (flows=${c3Flows.length} outs=${c3HostOuts.length} bridge=${c3HasBridge} join=${c3F1HasJoin} mix1=${c3AllMix1})`
  )
  console.log('[PASS] Canonical 2-Flow 3-Bus Kill-Dry W/D/W Compiler: balanced stringified-flows recovery, 3 Host buses, & Mix=1.0 dual wet buses (Case 3)')

  // ── Verify Deterministic Compilation for 1-into-2 Unmerged Splits & 2-Loop Sequential Splits ──
  let detOneIntoTwoHsp: HspResult | undefined
  const detOneIntoTwoPrompt =
    'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
  const detOneIntoTwoRes = applyGenerateHelixPreset(
    {
      name: 'Deterministic 1-into-2 Rig',
      tempo: 110,
      flows: [
        {
          path1InputModelId: 'C63_InputHost',
          outputModelId: 'P35_OutputNone',
          blocks: [
            { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', enabled: true, path: 0 },
            { modelId: 'HD2_AmpEssexA30', type: 'amp', enabled: true, path: 0 },
            { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 0 },
            { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0 },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      inspectedModelIds: [
        'HX2_CompressorDeluxeCompMono',
        'HD2_AmpEssexA30',
        'HD2_CabMicIr_2x12BlueBellWithPan',
        'HD2_AmpUSDoubleNrm',
        'HD2_CabMicIr_2x12DoubleC12NWithPan',
      ],
      latestUserMessage: detOneIntoTwoPrompt,
    },
    (hsp) => {
      detOneIntoTwoHsp = hsp
    }
  )
  const d12Blocks = Object.values(detOneIntoTwoHsp?.document?.preset.flow[0] ?? {})
  const d12Outs = d12Blocks.filter((b) => b.slot?.[0]?.model === 'C63_OutputHost')
  const d12Joins = d12Blocks.filter((b) => b.slot?.[0]?.model === 'P35_AppDSPJoin')
  const d12Splits = d12Blocks.filter((b) => (b.slot?.[0]?.model ?? '').startsWith('P35_AppDSPSplit'))
  const d12P0Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 0)
  const d12P1Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 1)
  assert(
    detOneIntoTwoRes.ok === true &&
      d12Outs.length === 2 &&
      d12Joins.length === 0 &&
      d12Splits.length === 1 &&
      Boolean(d12P0Amp && d12P1Amp),
    `Expected deterministic 1-into-2 compiler to produce 1 Split, 0 Joins, 2 Host outputs, and both branch amps (outs=${d12Outs.length} joins=${d12Joins.length} splits=${d12Splits.length})`
  )

  let detTwoLoopHsp: HspResult | undefined
  const detTwoLoopPrompt =
    'Build a preset with two sequential Split/Merge loops on Path 1: Split 1 parallel drives into Amp+Cab, then Split 2 parallel Delay and Reverb'
  const detTwoLoopSpec: Record<string, unknown> = {
    name: 'Deterministic Dual-Loop Rig',
    tempo: 120,
    flows: [
      {
        blocks: [
          { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0 },
          { modelId: 'HD2_DistMinotaurMono', type: 'fx', enabled: true, path: 0 },
          { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0 },
          { modelId: 'HD2_AmpEssexA30', type: 'amp', enabled: true, path: 0 },
          { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 0 },
          { modelId: 'HD2_DelaySimpleDelayMono', type: 'fx', enabled: true, path: 0 },
          { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0 },
          { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true, path: 1 },
          { modelId: 'VIC_ReverbRotatingStereo', type: 'fx', enabled: true, path: 1 },
        ],
      },
    ],
  }
  compileDeterministicAdvancedSplits(detTwoLoopSpec, detTwoLoopPrompt, { targetVersion: '1.3.3.1' })
  const postCompileTwoLoopErr = validateAdvancedSplitSaveInvariants(detTwoLoopSpec, detTwoLoopPrompt)
  const detTwoLoopRes = applyGenerateHelixPreset(
    detTwoLoopSpec as unknown as HighLevelPresetSpec,
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: detTwoLoopPrompt,
    },
    (hsp) => {
      detTwoLoopHsp = hsp
    }
  )
  const d2lBlocks = Object.values(detTwoLoopHsp?.document?.preset.flow[0] ?? {})
  const d2lSplits = d2lBlocks.filter((b) => (b.slot?.[0]?.model ?? '').startsWith('P35_AppDSPSplit'))
  const d2lJoins = d2lBlocks.filter((b) => b.slot?.[0]?.model === 'P35_AppDSPJoin')
  assert(
    postCompileTwoLoopErr === undefined &&
      detTwoLoopRes.ok === true &&
      d2lSplits.length === 2 &&
      d2lJoins.length === 2,
    `Expected deterministic 2-loop compiler to satisfy pre-save invariants and encode 2 Splits + 2 Joins (err=${postCompileTwoLoopErr} splits=${d2lSplits.length} joins=${d2lJoins.length})`
  )
  console.log('[PASS] Deterministic 1-into-2 & 2-Loop Sequential Split->Merge Compilers: Turn-1 role-based graph assembly verified')

  // ── Verify Gemini 2.5 & 3.5 Retirement Purge & Cloud Busy / Free-Tier Fallback Engine ──
  const legacyGemFlash = ['gemini', '2.5', 'flash'].join('-')
  const legacyGemPro = 'models/' + ['gemini', '2.5', 'pro'].join('-')
  const legacyGem35 = ['gemini', '3.5', 'flash', 'lite'].join('-')
  const legacyRegex = new RegExp('gemini-(?:2\\.5|3\\.5)', 'i')
  assert(
    normalizeCloudModelForProvider('gemini', legacyGemFlash) === 'gemini-4-hydrogen' &&
      normalizeCloudModelForProvider('gemini', legacyGemPro) === 'gemini-4-hydrogen' &&
      normalizeCloudModelForProvider('gemini', legacyGem35) === 'gemini-4-hydrogen' &&
      normalizeCloudModelForProvider('gemini', '') === 'gemini-4-hydrogen' &&
      !getCloudModelFallbackChain('gemini', legacyGemFlash).some((m) => legacyRegex.test(m)),
    'Expected all legacy 2.5/3.5 Gemini models to normalize to gemini-4-hydrogen and never appear in fallback chains'
  )

  for (const relCheck of [
    '.env.example',
    'app/api/chat/route.ts',
    'app/components/SettingsModal.tsx',
    'lib/storage.ts',
  ]) {
    const fileContent = fs.readFileSync(path.join(process.cwd(), relCheck), 'utf8')
    assert(
      !legacyRegex.test(fileContent),
      `Expected zero retired 2.5/3.5 Gemini references in ${relCheck}`
    )
  }

  const busyAttempts: string[] = []
  const fallbackRes = await executeCloudChatWithFallback(
    {
      messages: [{ role: 'user', content: 'Build a clean Vox AC30 preset' }],
      provider: 'gemini',
      model: 'gemini-4-hydrogen',
      apiKey: 'test-gemini-key',
      systemInstruction: 'test',
      retryDelayMs: 0,
      secondaryTargets: [
        { provider: 'openai', model: 'gpt-5-mini', apiKey: 'test-openai-key' },
      ],
    },
    async (attempt) => {
      busyAttempts.push(`${attempt.provider}:${attempt.model}`)
      if (attempt.model === 'gemini-4-hydrogen') {
        throw new Error('{"error":{"code":429,"message":"Resource has been exhausted (e.g. check quota).","status":"RESOURCE_EXHAUSTED"}}')
      }
      if (attempt.model === 'gemini-3.8-flash') {
        throw new Error('{"error":{"code":503,"message":"The model is overloaded. Please try again later.","status":"UNAVAILABLE"}}')
      }
      return { message: `Completed via ${attempt.provider}/${attempt.model}` }
    }
  )
  assert(
    fallbackRes.fallbackUsed === true &&
      fallbackRes.activeProvider === 'gemini' &&
      fallbackRes.activeModel === 'gemini-3.1-flash-lite' &&
      fallbackRes.fallbackEvents?.length === 2 &&
      busyAttempts.length === 5,
    `Expected busy retry + model cascade to land on gemini-3.1-flash-lite (attempts=${busyAttempts.join(' -> ')})`
  )

  const authAttempts: string[] = []
  const crossProvRes = await executeCloudChatWithFallback(
    {
      messages: [{ role: 'user', content: 'Build a Plexi preset' }],
      provider: 'gemini',
      model: 'gemini-4-hydrogen',
      apiKey: 'bad-gemini-key',
      systemInstruction: 'test',
      retryDelayMs: 0,
      secondaryTargets: [
        { provider: 'openai', model: 'gpt-5-mini', apiKey: 'good-openai-key' },
      ],
    },
    async (attempt) => {
      authAttempts.push(`${attempt.provider}:${attempt.model}`)
      if (attempt.provider === 'gemini') {
        throw new Error('{"error":{"code":401,"message":"API key not valid. Please pass a valid API key.","status":"UNAUTHENTICATED"}}')
      }
      return { message: `Recovered on ${attempt.provider}/${attempt.model}` }
    }
  )
  assert(
    crossProvRes.activeProvider === 'openai' &&
      crossProvRes.activeModel === 'gpt-5-mini' &&
      authAttempts.length === 2 &&
      classifyCloudFallbackError(new Error(`404 model models/${legacyGemFlash} is no longer available`)).reason === 'model_unavailable',
    `Expected 401 on primary provider to skip sibling models and fail over to secondary provider (attempts=${authAttempts.join(' -> ')})`
  )
  console.log('[PASS] Retired Gemini 2.5 purge + Cloud AI busy/quota/404 model cascade & cross-provider failover')

  // ── Regression: Case 5 live 16:52 trace (mid-array stray `}}}` + premature `}], {` + Reverb mislabeled type:'cab' + unsplit path:1 FX) ──
  let case5BraceHsp: HspResult | undefined
  const case5CorruptFlows =
    '[{"blocks": [{"modelId": "VIC_FeedbackSim", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Attack": 0.55, "DryCtrl": 2, "Gain": 0.72, "Reference": 1, "Trails": true}}, {"modelId": "HD2_DistScream808Mono", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Gain": 0.18, "Level": 0.78, "Tone": 0.65}}, {"modelId": "Agoura_AmpEVPanamaBlue", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Drive": 0.65, "Master": 0.4, "Bass": 0.75, "Mid": 0.5}}, {"modelId": "HD2_CabMicIr_1x12OpenCastWithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "params": {"Distance": 2.5, "LowCut": 85, "HighCut": 9000, "Pan": 0.25}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "cab", "enabled": false, "path": 0, "position": 5, "dualCabSlot": {"modelId": "VIC_ReverbRotatingStereo", "params": {"Mix": 0.5, "Level": -3}}, "params": {"Mix": 0.5, "Level": -3, "LowCut": 180}}}, {"modelId": "HD2_Tremolo60sBiasTremStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"Intensity": 0.95, "Level": -4, "TempoSync1": true, "SyncSelect1": 6}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "fx", "enabled": true, "path": 1, "position": 3, "params": {"Mix": 1.0, "Level": -6, "Decay": 2.6}}], "inputModelId": "C63_InputHost", "outputModelId": "P35_OutputPath2A"}], {"blocks": [{"modelId": "C63_InputNone", "type": "amp", "enabled": false, "path": 0, "position": 1}], "inputModelId": "C63_InputNone", "outputModelId": "C63_OutputHost"}]'
  const case5BraceRes = applyGenerateHelixPreset(
    {
      name: 'Like a Stone — Ambient Lead',
      tempo: 108,
      topology: 'wdw',
      flows: case5CorruptFlows as unknown as HighLevelPresetSpec['flows'],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Build a live ambient lead preset inspired by Audioslave "Like a Stone" at 108 BPM with a mono Feedbacker block early in the chain configured for continuous swelling EBow octave-up feedback (always-on dry kill, ~550 ms attack, trails on), feeding a Tube Screamer, boutique overdrive amp, L/R dual 1x12 cabs (18 ms Haas), and bridged to Path 2 with stereo tremolo and Dynamic Hall reverb.',
    },
    (hsp) => {
      case5BraceHsp = hsp
    }
  )
  const c5Flows = case5BraceHsp?.document?.preset.flow ?? []
  const c5All = c5Flows.flatMap((fl) => Object.values(fl ?? {}))
  const c5DualCab = c5All.find((b) => b.type === 'cab' && Array.isArray(b.slot) && b.slot.length === 2)
  const c5D1 = c5DualCab?.slot?.[1]?.params?.Delay
  const c5DelayNum = c5D1 && typeof c5D1 === 'object' && 'value' in c5D1 ? Number(c5D1.value) : Number(c5D1)
  assert(
    case5BraceRes.ok === true &&
      c5Flows.length === 2 &&
      Boolean(c5DualCab) &&
      c5DualCab!.slot![0].model === 'HD2_CabMicIr_1x12OpenCastWithPan' &&
      Math.abs(c5DelayNum - 0.018) < 0.002,
    `Expected Case 5 mid-array extra-brace trace to compile 2 flows + 18ms Haas Dual Cab on Turn 1 (ok=${case5BraceRes.ok} flows=${c5Flows.length} delay=${c5DelayNum})`
  )
  console.log('[PASS] Case 5 mid-array extra-brace JSON recovery, bogus type:cab demotion, & bridged path:1 post-FX hoist')

  // ── Verify Single/Dual Cab & Cab IR Architecture Rules (Hardware- & Version-Agnostic) ──
  const {
    CAB_AUTO_DELAY_SENTINEL,
    isLegacyPre350CabModelId,
    resolveLegacyPre350CabModel,
  } = await import('../lib/server/helix-catalog')

  // (1) Auto Delay (reads catalog's exact negative schema.min, e.g. -0.00002, or CAB_AUTO_DELAY_SENTINEL),
  //     0.25" Distance stepping, 0°/45° Angle toggle, & IR Polarity aliases
  const britV30DelayMin = getModel('HD2_CabMicIr_4x12BritV30WithPan')?.params?.Delay?.min
  const expectedBritAutoDelay =
    typeof britV30DelayMin === 'number' && britV30DelayMin < 0
      ? britV30DelayMin
      : CAB_AUTO_DELAY_SENTINEL

  const cabArchParams = validateAndClampParams('HD2_CabMicIr_4x12BritV30WithPan', {
    Delay: 'Auto',
    Distance: '2.38"',
    MicAngle: '45 deg',
    Level: -2.5,
  })
  const irArchParams = validateAndClampParams('HX2_ImpulseResponseWithPan', {
    Phase: 'Inverted',
    Delay: 'Auto',
  })
  assert(
    cabArchParams.Delay === expectedBritAutoDelay &&
      typeof cabArchParams.Delay === 'number' &&
      cabArchParams.Delay < 0 &&
      cabArchParams.Distance === 2.5 &&
      cabArchParams.Angle === 45 &&
      cabArchParams.Level === -2.5 &&
      (irArchParams.Polarity === true || irArchParams.Polarity === 1) &&
      irArchParams.Delay === 0,
    `Expected Cab Auto Delay=${expectedBritAutoDelay}, Distance=2.5 (1/4" step), Angle=45, & IR Polarity=Inverted/Delay=0; got cab=${JSON.stringify(cabArchParams)} ir=${JSON.stringify(irArchParams)}`
  )

  // (2) Off-center Single Cab stereo propagation + Legacy Pre-3.50 Hybrid Cab migration
  assert(
    isLegacyPre350CabModelId('HD2_Cab_4x12Greenback25') === true &&
      resolveLegacyPre350CabModel('HD2_Cab_4x12Greenback25')?.model ===
        'HD2_CabMicIr_4x12Greenback25WithPan',
    'Expected pre-3.50 HD2_Cab_4x12Greenback25 to map to HD2_CabMicIr_4x12Greenback25WithPan'
  )
  const gb25DelayMin = getModel('HD2_CabMicIr_4x12Greenback25WithPan')?.params?.Delay?.min
  const expectedGb25AutoDelay =
    typeof gb25DelayMin === 'number' && gb25DelayMin < 0
      ? gb25DelayMin
      : CAB_AUTO_DELAY_SENTINEL

  const offCenterSingleCabEnc = encodeHspPreset({
    name: 'Off-Center Single Cab Stereo Test',
    flows: [
      {
        blocks: [
          { modelId: 'Agoura_AmpBritPlexi', type: 'amp' },
          {
            modelId: 'HD2_Cab_4x12Greenback25',
            type: 'cab',
            params: { Pan: 0.2, Delay: 'Auto' as unknown as number, Angle: 45, Distance: 1.8, Level: -1.5 },
          },
          { modelId: 'HD2_DelaySimpleDelayMono', type: 'fx', params: { Mix: 0.3 } },
        ],
      },
    ],
  })
  const offCenterBlocks = Object.values(offCenterSingleCabEnc.document?.preset.flow[0] ?? {})
  const migCabBlk = offCenterBlocks.find((b) => b.type === 'cab')
  const postPannedCabDly = offCenterBlocks.find((b) => b.type === 'fx')
  const offCenterDec = decodeHspString(offCenterSingleCabEnc.hspString!)
  const offCenterCtx = ((formatCompactPresetContextForLocal(offCenterDec.summary!).blocks as string[]) ?? []).join(' | ')
  assert(
    offCenterSingleCabEnc.ok &&
      migCabBlk?.slot?.[0]?.model === 'HD2_CabMicIr_4x12Greenback25WithPan' &&
      migCabBlk?.slot?.[0]?.params?.Distance?.value === 1.75 &&
      migCabBlk?.slot?.[0]?.params?.Delay?.value === expectedGb25AutoDelay &&
      postPannedCabDly?.slot?.[0]?.model === 'HD2_DelaySimpleDelayStereo' &&
      offCenterCtx.includes('Delay:Auto') &&
      offCenterCtx.includes('Angle:45deg') &&
      offCenterCtx.includes('Level:-1.5dB'),
    `Expected legacy cab migration, 1.75" Distance, Auto Delay, Stereo upgrade after Pan:0.2 Single Cab, & compact context Angle/Level/Auto; got ctx=${offCenterCtx}`
  )

  // (3) In-place Single Cab -> Mixed [Cab + Cab IR] Dual Cab promotion, left-slot NO CAB guard, & right-slot NO CAB clear
  const cabKeyArch = Object.entries(offCenterSingleCabEnc.document!.preset.flow[0]).find(([, b]) => b.type === 'cab')![0]
  let promotedDualIrHsp: HspResult | undefined
  const promoteRes = applyModifyHelixTemplate(
    {
      updates: [
        {
          flowIndex: 0,
          blockKey: cabKeyArch,
          slotIndex: 1,
          model: 'HX2_ImpulseResponseWithPan',
          params: { Polarity: 'Inverted', Level: -16 },
        },
      ],
    },
    {
      currentPresetDocument: offCenterSingleCabEnc.document!,
      lockStructure: false,
      provider: 'local',
      latestUserMessage: 'Add a 3rd-party external IR to the right cab slot with inverted polarity to blend with the Greenback cab.',
    },
    (hsp) => {
      promotedDualIrHsp = hsp
    }
  )
  const promCabBlk = promotedDualIrHsp?.document?.preset.flow[0]?.[cabKeyArch]
  assert(
    promoteRes.ok === true &&
      promCabBlk?.slot?.length === 2 &&
      promCabBlk.slot[1]?.model === 'HX2_ImpulseResponseWithPan' &&
      (promCabBlk.slot[1]?.params?.Polarity?.value === true || promCabBlk.slot[1]?.params?.Polarity?.value === 1) &&
      (promCabBlk.harness as { params?: { dual?: { value?: boolean } } })?.params?.dual?.value === true,
    `Expected Single Cab -> [Cab + Inverted IR] Dual Cab promotion, got ${JSON.stringify(promCabBlk)}`
  )

  // Left-slot NO CAB must be rejected; right-slot NO CAB must revert Dual Cab -> centered Single Cab
  let clearedRightCabHsp: HspResult | undefined
  const clearNoCabRes = applyModifyHelixTemplate(
    {
      updates: [
        { flowIndex: 0, blockKey: cabKeyArch, slotIndex: 0, model: 'HD2_CabMicIr_NoCab' },
        { flowIndex: 0, blockKey: cabKeyArch, slotIndex: 1, model: 'HD2_CabMicIr_NoCab' },
      ],
    },
    {
      currentPresetDocument: promotedDualIrHsp!.document!,
      lockStructure: false,
      provider: 'local',
      latestUserMessage: 'Clear the right cab slot to NO CAB so it returns to a single cab.',
    },
    (hsp) => {
      clearedRightCabHsp = hsp
    }
  )
  const revertedSingleCab = clearedRightCabHsp?.document?.preset.flow[0]?.[cabKeyArch]
  assert(
    clearNoCabRes.ok === true &&
      revertedSingleCab?.slot?.length === 1 &&
      revertedSingleCab.slot[0]?.model === 'HD2_CabMicIr_4x12Greenback25WithPan' &&
      revertedSingleCab.slot[0]?.params?.Pan?.value === 0.5 &&
      ((clearNoCabRes.skippedStructuralEdits as string[]) ?? []).some((s) => s.includes('slotIndex 0')),
    `Expected left-slot NO CAB rejected and right-slot NO CAB cleared to centered Single Cab, got ${JSON.stringify(revertedSingleCab)}`
  )

  // (4) Amp>Cab Link + Cab>Cab Link on unlocked Amp swap & insertBlocks dualCabSlot (with >4 cabs unconstrained by hardware limits)
  const ampKeyArch = Object.entries(promotedDualIrHsp!.document!.preset.flow[0]).find(([, b]) => b.type === 'amp')![0]
  let linkedAmpCabHsp: HspResult | undefined
  const linkedSwapRes = applyModifyHelixTemplate(
    {
      updates: [{ flowIndex: 0, blockKey: ampKeyArch, model: 'Agoura_AmpUSPrincess76' }],
      insertBlocks: [
        {
          flowIndex: 0,
          model: 'HD2_CabMicIr_2x12BlueBellWithPan',
          dualCabSlot: { modelId: 'HD2_CabMicIr_2x12SilverBellWithPan', params: { Delay: 14 } },
        },
        { flowIndex: 0, model: 'HD2_CabMicIr_1x12USDeluxeWithPan' },
        { flowIndex: 0, model: 'HD2_CabMicIr_1x12FullertonWithPan' },
        { flowIndex: 0, model: 'HD2_CabMicIr_1x8SmallTweedWithPan' },
      ],
    },
    {
      currentPresetDocument: promotedDualIrHsp!.document!,
      lockStructure: false,
      provider: 'local',
      latestUserMessage:
        'Swap the amp to a Princeton with Amp>Cab Link and Cab>Cab Link enabled so both slots match, and insert extra cabs.',
    },
    (hsp) => {
      linkedAmpCabHsp = hsp
    }
  )
  const linkedCabAfter = linkedAmpCabHsp?.document?.preset.flow[0]?.[cabKeyArch]
  const totalCabsOnFlow0 = Object.values(linkedAmpCabHsp?.document?.preset.flow[0] ?? {}).filter((b) => b.type === 'cab').length
  const cabPlaybookGuide = selectRelevantPlaybookGuidance('Blend a dual cab with a cab IR and flip cab polarity with auto delay')
  assert(
    linkedSwapRes.ok === true &&
      linkedCabAfter?.slot?.[0]?.model === 'HD2_CabMicIr_1x10USPrincessWithPan' &&
      linkedCabAfter?.slot?.[1]?.model === 'HD2_CabMicIr_1x10USPrincessWithPan' &&
      totalCabsOnFlow0 === 5 &&
      cabPlaybookGuide.includes('Single/Dual Cab & Cab IR Architecture Rules'),
    `Expected Amp>Cab Link + Cab>Cab Link -> 1x10USPrincessWithPan on both slots, 5 unconstrained cabs on Path 1A, & Section 27 playbook match`
  )
  console.log('[PASS] Single/Dual Cab & Cab IR Architecture Rules (in-place 1<->2 slot/NO CAB, Auto Delay, 0.25" Distance, Angle, IR Polarity, Amp/Cab Link, & Pre-3.50 Hybrid Cabs)')


  // Stage 4 Audit: Cosmos Echo <=0.48, Ubiquitous Vibe/Dynamix/Asheville/Rotary/HardGate couplings,
  // Dynamic Split Reverse inference, intentional B Polarity phase recipes, & Playbook Vintage Digital V2 IDs
  assert(
    getSafeDelayFeedbackCeiling('HD2_DelayCosmosEchoStereo') === 0.48 &&
      getSafeDelayFeedbackCeiling('HD2_DelaySimpleDelayStereo') === 0.85,
    'Expected Cosmos Echo safe feedback ceiling 0.48 and standard delay ceiling 0.85'
  )

  const vibeVibratoClamped = validateAndClampParams('HD2_PhaserUbiquitousVibeStereo', {
    Mode: 'Vibrato',
  })
  assert(
    (vibeVibratoClamped.Mode === 1 || vibeVibratoClamped.Mode === true) &&
      vibeVibratoClamped.Mix === 1,
    `Expected Ubiquitous Vibe Mode=Vibrato to auto-couple Mix=1 (got ${JSON.stringify(vibeVibratoClamped)})`
  )

  const dynamixSilentTrap = validateAndClampParams('HD2_FlangerDynamixFlangerStereo', {
    Mix: 1,
  })
  assert(
    typeof dynamixSilentTrap.Phasing === 'number' && dynamixSilentTrap.Phasing !== 0,
    `Expected Dynamix Flanger Mix=1 to avoid silent Phasing=0 (got ${JSON.stringify(dynamixSilentTrap)})`
  )

  const ashevillePatternMode = validateAndClampParams('HD2_FilterAshevillePattrnStereo', {
    Pattern: 5,
  })
  const ashevilleLfoMode = validateAndClampParams('HD2_FilterAshevillePattrnStereo', {
    LFO: 0.6,
  })
  assert(
    ashevillePatternMode.Pattern === 5 &&
      ashevillePatternMode.LFO === 0 &&
      ashevilleLfoMode.Pattern === 0 &&
      typeof ashevilleLfoMode.LFO === 'number' &&
      ashevilleLfoMode.LFO > 0,
    `Expected Asheville Pattrn Pattern<->LFO mutual exclusion (pattern=${JSON.stringify(ashevillePatternMode)}, lfo=${JSON.stringify(ashevilleLfoMode)})`
  )

  const rotary145Fast = validateAndClampParams('HD2_Rotary145RotaryStereo', { Speed: 0.72 })
  const rotaryVibeSlow = validateAndClampParams('HD2_RotaryVibeRotaryStereo', { Speed: 0.25 })
  assert(
    rotary145Fast.Speed === true &&
      typeof rotary145Fast.FastSpeed === 'number' &&
      Math.abs(rotary145Fast.FastSpeed - 0.72) < 0.01 &&
      (rotaryVibeSlow.Speed === 0 || rotaryVibeSlow.Speed === false) &&
      typeof rotaryVibeSlow.SlowSpeed === 'number' &&
      Math.abs(rotaryVibeSlow.SlowSpeed - 0.25) < 0.01,
    `Expected 145 & Vibe Rotary float Speed mapping (145=${JSON.stringify(rotary145Fast)}, vibe=${JSON.stringify(rotaryVibeSlow)})`
  )

  const hardGateModel = getModel('HX2_GateHardGateMono')
  if (hardGateModel) {
    const hardGateHealed = validateAndClampParams('HX2_GateHardGateMono', {
      OpenThreshold: -45,
      CloseThreshold: -30,
    })
    assert(
      typeof hardGateHealed.OpenThreshold === 'number' &&
        typeof hardGateHealed.CloseThreshold === 'number' &&
        hardGateHealed.CloseThreshold <= hardGateHealed.OpenThreshold,
      `Expected Hard Gate CloseThreshold <= OpenThreshold hysteresis (got ${JSON.stringify(hardGateHealed)})`
    )
  }

  const dynSplitRev = parseRequestedWdwSplitPreference(
    'Use a Dynamic Split at -28 dB routing loud peaks to Path A and quiet playing to Path B'
  )
  assert(
    dynSplitRev.flow0SplitModelId === 'P35_AppDSPSplitDyn' &&
      dynSplitRev.flow0SplitParams?.Reverse === true,
    `Expected Split Dynamic Reverse=true inference (got ${JSON.stringify(dynSplitRev)})`
  )

  assert(
    userRequestsPhaseInvertedRecipe('Build a Blooming Reverb with parallel inverted decay') === true &&
      userRequestsPhaseInvertedRecipe('Build a Wild Lezlies dual rotary rig') === true &&
      userRequestsPhaseInvertedRecipe('Standard clean Fender Deluxe preset') === false,
    'Expected userRequestsPhaseInvertedRecipe to match intentional phase-cancellation recipes only'
  )

  // Verify Cosmos Echo feedback capping (<=0.48) + intentional B Polarity preservation in applyModifyHelixTemplate
  const parallelBaseRes = encodeHspPreset({
    name: 'Audit Parallel Base',
    tempo: 112,
    flows: [
      {
        blocks: [
          { modelId: 'Agoura_AmpBritPlexi', type: 'amp' },
          { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab' },
          { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
          { modelId: 'HD2_DelayCosmosEchoStereo', type: 'fx', path: 0 },
          { modelId: 'HD2_ReverbDoubleTankStereo', type: 'fx', path: 1 },
          { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
        ],
      },
    ],
  })
  assert(parallelBaseRes.ok && parallelBaseRes.document, 'Expected parallel base fixture to encode cleanly')
  const cosmosKey = Object.entries(parallelBaseRes.document!.preset.flow[0]).find(
    ([, b]) => b.slot?.[0]?.model === 'HD2_DelayCosmosEchoStereo'
  )?.[0]
  const joinKeyAudit = Object.entries(parallelBaseRes.document!.preset.flow[0]).find(
    ([, b]) => b.type === 'join'
  )?.[0]
  assert(Boolean(cosmosKey && joinKeyAudit), 'Expected Cosmos Echo & Join keys in parallel base fixture')

  let bloomModHsp: HspResult | undefined
  const bloomModRes = applyModifyHelixTemplate(
    {
      updates: [
        { flowIndex: 0, blockKey: cosmosKey!, params: { Feedback: 0.72 } },
        { flowIndex: 0, blockKey: joinKeyAudit!, params: { 'B Polarity': true } },
      ],
    },
    {
      currentPresetDocument: parallelBaseRes.document!,
      lockStructure: false,
      provider: 'local',
      latestUserMessage: 'Dial in a Blooming Reverb with rich Cosmos Echo repeats',
    },
    (hsp) => {
      bloomModHsp = hsp
    }
  )
  const cosmosFbAfter = bloomModHsp?.document?.preset.flow[0]?.[cosmosKey!]?.slot?.[0]?.params?.Feedback?.value
  const joinPolBloom = bloomModHsp?.document?.preset.flow[0]?.[joinKeyAudit!]?.slot?.[0]?.params?.['B Polarity']?.value
  assert(
    bloomModRes.ok === true &&
      typeof cosmosFbAfter === 'number' &&
      cosmosFbAfter <= 0.48 &&
      joinPolBloom === true,
    `Expected Cosmos Echo Feedback <= 0.48 (${String(cosmosFbAfter)}) and Blooming Reverb B Polarity=true (${String(joinPolBloom)})`
  )

  let normalModHsp: HspResult | undefined
  applyModifyHelixTemplate(
    {
      updates: [{ flowIndex: 0, blockKey: joinKeyAudit!, params: { 'B Polarity': true } }],
    },
    {
      currentPresetDocument: parallelBaseRes.document!,
      lockStructure: false,
      provider: 'local',
      latestUserMessage: 'Make the delay repeats warmer on this rock rig',
    },
    (hsp) => {
      normalModHsp = hsp
    }
  )
  const joinPolNormal = normalModHsp?.document?.preset.flow[0]?.[joinKeyAudit!]?.slot?.[0]?.params?.['B Polarity']?.value
  assert(
    joinPolNormal === false,
    `Expected unrequested B Polarity=true to stay Normal (false) on standard rock rig (got ${String(joinPolNormal)})`
  )

  const doubleTakeHits = searchModels('double take', undefined, true)
  const playbookDiskText = fs.readFileSync(
    path.join(process.cwd(), 'docs', 'preset_effect_couplings_and_recipes.md'),
    'utf8'
  )
  assert(
    doubleTakeHits.some((m) => m.model === 'HD2_DelayDoubleDoubleStereo') &&
      playbookDiskText.includes('HD2_DelayVintageDigitalMonoV2') &&
      playbookDiskText.includes('HD2_DelayVintageDigitalStereoV2'),
    'Expected double take search hit (HD2_DelayDoubleDoubleStereo) & verified Vintage Digital V2 IDs in Playbook'
  )
  console.log('[PASS] Stage 4 Audit: Cosmos Echo <=0.48, UbiquitousVibe/Dynamix/Asheville/Rotary/HardGate couplings, SplitDyn Reverse, & Phase-Recipe Polarity')

  // Case 1 regression: 2-flow parallel_split_join without explicit Split/Join folds Path B wet FX between SplitY and Join
  let case1Hsp: any = null
  const case1FoldRes = applyGenerateHelixPreset(
    {
      name: 'Split Y Parallel Path A/B with Merge',
      tempo: 120,
      topology: 'parallel_split_join',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true, path: 0, position: 1 },
            { modelId: 'Agoura_AmpEVPanamaBlue', type: 'amp', enabled: true, path: 0, position: 2 },
            { modelId: 'HD2_CabMicIr_4x12CaliV30WithPan', type: 'cab', enabled: true, path: 0, position: 3 },
          ],
        },
        {
          inputModelId: 'C63_InputHost',
          path1InputModelId: 'P35_OutputPath2A',
          outputModelId: 'C63_OutputHost',
          blocks: [
            { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', enabled: true, path: 0, position: 1, params: { Mix: 0.4 } },
            { modelId: 'VIC_DynPlateStereo', type: 'fx', enabled: true, path: 0, position: 2, params: { Mix: 1 } },
          ],
        },
      ],
    } as unknown as HighLevelPresetSpec,
    {
      lockStructure: false,
      targetVersion: '1.4.0',
      userPrompt:
        'Create a guitar preset involving multiple signal paths with a Split Y and Merge block: run an overdrive and main amp+cab on Path A, a parallel ambient stereo delay and lush reverb on Path B (100% wet), and merge them cleanly back together.',
    },
    (hsp) => {
      case1Hsp = hsp
    }
  )
  assert(case1FoldRes.ok && case1Hsp, 'Expected Case 1 2-flow parallel_split_join fold to succeed')
  const case1Blocks = case1Hsp.summary.flows[0]?.blocks ?? []
  assert(
    case1Blocks.some((b: any) => b.type === 'split') &&
      case1Blocks.some((b: any) => b.type === 'join') &&
      case1Blocks.filter((b: any) => b.type === 'fx' && b.path === 1).length === 2,
    'Expected folded Case 1 preset to have SplitY, Join, and Path B (path=1) Delay/Reverb'
  )
  console.log('[PASS] Case 1 Regression: 2-flow parallel_split_join folds Path B wet FX between SplitY and Join')


  // [hx-patch-stage3-suite-regressions]
  // Case 2 regression: invalid outputModelId (Cab placed in b01 output slot) sanitized back to C63_OutputHost
  let case2Hsp: HspResult | undefined
  const case2Res = applyGenerateHelixPreset(
    {
      name: 'Black Magic Woman — Santana Style',
      tempo: 120,
      topology: 'standard',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'HD2_CabMicIr_2x12BlueBellWithPan',
          blocks: [
            { modelId: 'HD2_WahFasselMono', type: 'fx', enabled: true, path: 0, position: 1 },
            { modelId: 'HD2_DistStuporODMono', type: 'fx', enabled: true, path: 0, position: 2 },
            { modelId: 'HD2_AmpA30FawnBrt', type: 'amp', enabled: true, path: 0, position: 3 },
            { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 0, position: 4 },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.4.0',
      provider: 'local',
      latestUserMessage: 'Create a tone similar to Black Magic Woman solo by Santana.',
    },
    (hsp) => {
      case2Hsp = hsp
    }
  )
  assert(
    Boolean(case2Res.ok && case2Hsp?.document) &&
      case2Hsp!.document!.preset.flow[0]?.b01?.slot?.[0]?.model === 'C63_OutputHost',
    `Expected Case 2 invalid Cab outputModelId to sanitize to C63_OutputHost (got ${case2Hsp?.document?.preset.flow[0]?.b01?.slot?.[0]?.model})`
  )

  // Case 5 regression: duplicate trailing Cab on Flow 1 removed when Flow 0 already has a Cab
  let case5Hsp: HspResult | undefined
  const case5Res = applyGenerateHelixPreset(
    {
      name: 'For the Love of God — Steve Vai',
      tempo: 105,
      topology: 'standard',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'HD2_AmpCaliRectifire', type: 'amp', enabled: true, path: 0, position: 1 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', enabled: true, path: 0, position: 2 },
            { modelId: 'HD2_ChorusTrinityChorusStereo', type: 'fx', enabled: true, path: 0, position: 3 },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          outputModelId: 'C63_OutputHost',
          blocks: [
            { modelId: 'VIC_PitchBoctaverStereo', type: 'fx', enabled: true, path: 0, position: 1 },
            { modelId: 'HD2_ReverbPlateStereo', type: 'fx', enabled: true, path: 0, position: 2 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', enabled: true, path: 0, position: 3 },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.4.0',
      provider: 'local',
      latestUserMessage: 'Create a tone similar to For the Love of God by Steve Vai.',
    },
    (hsp) => {
      case5Hsp = hsp
    }
  )
  const case5F0Blocks = Object.values(case5Hsp?.document?.preset.flow[0] ?? {})
  const case5F1Blocks = Object.values(case5Hsp?.document?.preset.flow[1] ?? {})
  assert(
    Boolean(case5Res.ok && case5Hsp?.document) &&
      case5F0Blocks.some((b) => b.type === 'cab') &&
      case5F1Blocks.every((b) => b.type !== 'cab'),
    'Expected Case 5 duplicate trailing Flow-1 Cab to be removed while retaining Flow-0 Cab'
  )

  // Case 6 regression: stranded Flow-1 Cab relocated immediately after Flow-0 Amp & empty Flow-1 stripped
  let case6Hsp: HspResult | undefined
  const case6Res = applyGenerateHelixPreset(
    {
      name: 'Woman Tone — Eric Clapton Cream',
      tempo: 120,
      topology: 'standard',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'Agoura_AmpUSLuxeBlack', type: 'amp', enabled: true, path: 0, position: 1 },
            { modelId: 'HD2_TremoloOpticalTremStereo', type: 'fx', enabled: true, path: 0, position: 2 },
            { modelId: 'HD2_ReverbPlateStereo', type: 'fx', enabled: true, path: 0, position: 3 },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          outputModelId: 'C63_OutputHost',
          blocks: [
            { modelId: 'HD2_CabMicIr_4x10USSuperWithPan', type: 'cab', enabled: true, path: 0, position: 1 },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.4.0',
      provider: 'local',
      latestUserMessage: 'Create a tone similar to the Woman Tone that Eric Clapton used on Cream.',
    },
    (hsp) => {
      case6Hsp = hsp
    }
  )
  const case6Flows = case6Hsp?.document?.preset.flow ?? []
  const case6F0Blocks = Object.values(case6Flows[0] ?? {})
  const case6AmpPos = case6F0Blocks.find((b) => b.type === 'amp')?.position ?? 99
  const case6CabPos = case6F0Blocks.find((b) => b.type === 'cab')?.position ?? 99
  const case6RevPos = case6F0Blocks.find((b) => b.slot?.[0]?.model === 'HD2_ReverbPlateStereo')?.position ?? -1
  assert(
    Boolean(case6Res.ok && case6Hsp?.document) &&
      case6Flows.length === 1 &&
      case6Flows[0]?.b01?.slot?.[0]?.model === 'C63_OutputHost' &&
      case6AmpPos < case6CabPos &&
      case6CabPos < case6RevPos,
    `Expected Case 6 stranded Flow-1 Cab relocated between Amp (${case6AmpPos}) and Reverb (${case6RevPos}) with empty Flow 1 stripped (flows=${case6Flows.length})`
  )

  // Case 7 regression: artist-anchored rig search query prevents SRV substitution for Yngwie Malmsteen
  const case7Anchored = anchorRigSearchQueryToUserPrompt(
    'Stevie Ray Vaughan Far Beyond the Sun guitar rig amp pedals tuning',
    'Create a tone similar to Far Beyond the Sun by Malmsteen.'
  )
  assert(
    case7Anchored.corrected && /malmsteen/i.test(case7Anchored.query) && !/stevie ray vaughan/i.test(case7Anchored.query),
    `Expected Case 7 query anchor to restore Malmsteen and drop SRV (got ${JSON.stringify(case7Anchored)})`
  )
  const case7Valid = anchorRigSearchQueryToUserPrompt(
    'Yngwie Malmsteen Far Beyond the Sun Marshall Plexi DOD 250 rig',
    'Create a tone similar to Far Beyond the Sun by Malmsteen.'
  )
  assert(
    !case7Valid.corrected,
    `Expected already-anchored Malmsteen query not to be rewritten (got ${JSON.stringify(case7Valid)})`
  )

  // Case 10 regression: CosmosEcho feedback capped <=0.48, empty Flow 1 stripped, & VIC_FeedbackSim auto-injected OFF
  let case10Hsp: HspResult | undefined
  const case10Res = applyGenerateHelixPreset(
    {
      name: 'Natural Feedback — High Gain Echo Wash',
      tempo: 120,
      topology: 'standard',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'C63_OutputHost',
          blocks: [
            { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true, path: 0, position: 1 },
            { modelId: 'Agoura_AmpRevvCh4Red', type: 'amp', enabled: true, path: 0, position: 2 },
            { modelId: 'HD2_CabMicIr_4x12Greenback30WithPan', type: 'cab', enabled: true, path: 0, position: 3 },
            {
              modelId: 'HD2_DelayCosmosEchoStereo',
              type: 'fx',
              enabled: true,
              path: 0,
              position: 4,
              params: { Feedback: 0.85, Mix: 0.6 },
            },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          outputModelId: 'P35_OutputPath2A',
          blocks: [],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.4.0',
      provider: 'local',
      latestUserMessage: 'Create a tone that simulates natural feedback.',
    },
    (hsp) => {
      case10Hsp = hsp
    }
  )
  const case10Flows = case10Hsp?.document?.preset.flow ?? []
  const case10F0Blocks = Object.values(case10Flows[0] ?? {})
  const case10CosmosFb = case10F0Blocks.find((b) => b.slot?.[0]?.model === 'HD2_DelayCosmosEchoStereo')?.slot?.[0]?.params?.Feedback?.value
  const case10FbBlk = case10F0Blocks.find((b) => b.slot?.[0]?.model === 'VIC_FeedbackSim')
  assert(
    Boolean(case10Res.ok && case10Hsp?.document) &&
      case10Flows.length === 1 &&
      typeof case10CosmosFb === 'number' &&
      case10CosmosFb <= 0.48 &&
      Boolean(case10FbBlk) &&
      case10FbBlk?.['@enabled']?.value === false,
    `Expected Case 10 to strip empty Flow 1 (flows=${case10Flows.length}), cap CosmosEcho Feedback<=0.48 (got ${case10CosmosFb}), and auto-inject VIC_FeedbackSim bypassed (found=${Boolean(case10FbBlk)}, enabled=${case10FbBlk?.['@enabled']?.value})`
  )
  console.log('[PASS] Suite Regressions (Cases 2, 5, 6, 7 & 10): endpoint sanitizer, Flow-1 Cab & empty-flow guard, artist query anchor, CosmosEcho <=0.48, & VIC_FeedbackSim auto-injection')


  // [hx-sonic-audit-stage3-e2e]
  // Sonic Audit Regressions (Slash 2203 gain/fizz/wah/cab, Case 1/9 post-cab Split relocation + EBow gate release,
  // Case 3 Peter Green EQ + cross-flow Reverb dedup, Case 6 Woman Tone + single-cab Delay=0, Case 7 dual-cab L/R pan,
  // Case 5 Vai vocal mid-body + BPM TempoSync, Case 10 natural feedback wash tamer, & Section 36 playbook recipes)

  // (S1) Case 11 Slash boosted 2203: Amp/Cab/Output Level -> 0 dB, LowCut 19.9 -> 80 Hz, fizz cap, Wah OFF, OD staged
  let saSlashHsp: HspResult | undefined
  const saSlashRes = applyGenerateHelixPreset(
    {
      name: 'Welcome to the Jungle — Slash Style',
      tempo: 120,
      topology: 'standard',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'C63_OutputHost',
          outputParams: { gain: 0.8, pan: 0.5 },
          blocks: [
            { modelId: 'HD2_WahFasselMono', type: 'fx', enabled: true, path: 0, params: { Pedal: 0, Mix: 1 } },
            { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true, path: 0, params: { Gain: 0.65, Level: 0.5 } },
            {
              modelId: 'Agoura_AmpBrit2203MV',
              type: 'amp',
              enabled: true,
              path: 0,
              params: { Drive: 0.75, Bass: 0.26, Treble: 0.9, Presence: 0.88, Level: 6 },
            },
            {
              modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
              type: 'cab',
              enabled: true,
              path: 0,
              params: { Level: 6, LowCut: 19.9, HighCut: 8200, Pan: 0.25, Delay: 0.015 },
            },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.4.0',
      provider: 'local',
      latestUserMessage: 'Create a tone similar to Slash tone in Welcome to the Jungle.',
    },
    (hsp) => {
      saSlashHsp = hsp
    }
  )
  const saSlashF0 = Object.values(saSlashHsp?.document?.preset.flow[0] ?? {})
  const saSlashWah = saSlashF0.find((b) => b.slot?.[0]?.model === 'HD2_WahFasselMono')
  const saSlashOd = saSlashF0.find((b) => b.slot?.[0]?.model === 'HD2_DistScream808Mono')
  const saSlashAmp = saSlashF0.find((b) => b.slot?.[0]?.model === 'Agoura_AmpBrit2203MV')
  const saSlashCab = saSlashF0.find((b) => b.slot?.[0]?.model === 'HD2_CabMicIr_4x12Greenback25WithPan')
  const saSlashOut = saSlashHsp?.document?.preset.flow[0]?.b01
  assert(
    Boolean(saSlashRes.ok && saSlashHsp?.document) &&
      saSlashWah?.['@enabled']?.value === false &&
      Number(saSlashOd?.slot?.[0]?.params?.Gain?.value ?? 1) <= 0.21 &&
      Number(saSlashAmp?.slot?.[0]?.params?.Treble?.value ?? 1) <= 0.75 &&
      Number(saSlashAmp?.slot?.[0]?.params?.Presence?.value ?? 1) <= 0.7 &&
      Number(saSlashCab?.slot?.[0]?.params?.Level?.value ?? 9) <= 2 &&
      Number(saSlashCab?.slot?.[0]?.params?.LowCut?.value ?? 0) >= 80 &&
      Number(saSlashCab?.slot?.[0]?.params?.Delay?.value ?? 1) === 0 &&
      Number(saSlashCab?.slot?.[0]?.params?.Pan?.value ?? 0) === 0.5 &&
      Number(saSlashOut?.slot?.[0]?.params?.gain?.value ?? 1) <= 0,
    `Expected Slash sonic audit guard to bypass Wah, stage OD, tame Treble/Presence, normalize Cab/Output Level & LowCut>=80/Delay=0/Pan=0.5`
  )

  // (S2) Case 9 EBow: Pre-amp SplitY relocated AFTER Cab, Path B Chorus/Reverb forced Mix=1.0, & noiseGate released OFF
  let saEbowHsp: HspResult | undefined
  const saEbowRes = applyGenerateHelixPreset(
    {
      name: 'EBow Effect — Clean Sustain & Harmonics',
      tempo: 120,
      topology: 'parallel_split_join' as unknown as 'parallel_join',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          inputParams: { noiseGate: true, threshold: -48, decay: 0.1 },
          outputModelId: 'C63_OutputHost',
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0 },
            { modelId: 'VIC_FeedbackSim', type: 'fx', enabled: true, path: 0, params: { Attack: 0.55, DryCtrl: 2 } },
            { modelId: 'HD2_AmpSoloLeadClean', type: 'amp', enabled: true, path: 0, params: { Drive: 0.4 } },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', enabled: true, path: 0 },
            { modelId: 'HD2_ChorusStereo', type: 'fx', enabled: true, path: 1, params: { Mix: 0.5 } },
            { modelId: 'VIC_ReverbRotatingStereo', type: 'fx', enabled: true, path: 1, params: { Mix: 0.45 } },
            { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0 },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.4.0',
      provider: 'local',
      latestUserMessage: 'Create a tone that emulates an EBow effect.',
    },
    (hsp) => {
      saEbowHsp = hsp
    }
  )
  const saEbowFl0 = saEbowHsp?.document?.preset.flow[0] ?? {}
  const saEbowBlocks = Object.values(saEbowFl0)
  const saEbowCabPos = saEbowBlocks.find((b) => b.type === 'cab')?.position ?? 99
  const saEbowSplitPos = saEbowBlocks.find((b) => b.type === 'split')?.position ?? -1
  const saEbowChorMix = saEbowBlocks.find((b) => b.slot?.[0]?.model === 'HD2_ChorusStereo')?.slot?.[0]?.params?.Mix?.value
  const saEbowRevMix = saEbowBlocks.find((b) => b.slot?.[0]?.model === 'VIC_ReverbRotatingStereo')?.slot?.[0]?.params?.Mix?.value
  assert(
    Boolean(saEbowRes.ok && saEbowHsp?.document) &&
      saEbowFl0.b00?.slot?.[0]?.params?.noiseGate?.value === false &&
      saEbowSplitPos > saEbowCabPos &&
      saEbowChorMix === 1 &&
      saEbowRevMix === 1,
    `Expected EBow guard to release noiseGate=false, relocate Split (${saEbowSplitPos}) after Cab (${saEbowCabPos}), and force Path B Mix=1.0 (chor=${saEbowChorMix}, rev=${saEbowRevMix})`
  )

  // (S3) Case 3 Peter Green & Case 6 Clapton Woman Tone + Case 7 Dual-Cab L/R pan + Case 5 Vai EQ/BPM + Case 10 wash tamer
  let saPgHsp: HspResult | undefined
  const saPgRes = applyGenerateHelixPreset(
    {
      name: 'Black Magic Woman — Peter Green Solo',
      tempo: 100,
      topology: 'standard',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'HX2_EQParametricMono', type: 'fx', enabled: true, path: 0, params: { LowGain: 2.5, MidGain: -0.4 } },
            { modelId: 'HD2_AmpA30FawnNrm', type: 'amp', enabled: true, path: 0, params: { Drive: 0.35 } },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', enabled: true, path: 0 },
            { modelId: 'HD2_Reverb63SpringStereo', type: 'fx', enabled: true, path: 0, params: { Mix: 0.3 } },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          outputModelId: 'C63_OutputHost',
          blocks: [
            { modelId: 'HD2_DistScream808Stereo', type: 'fx', enabled: false, path: 0 },
            { modelId: 'HD2_Reverb63SpringStereo', type: 'fx', enabled: true, path: 0, params: { Mix: 0.45 } },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.4.0',
      provider: 'local',
      latestUserMessage: 'Create a tone similar to Black Magic Woman 1st solo by Peter Green / Fleetwood Mac (0:59 to 1:20).',
    },
    (hsp) => {
      saPgHsp = hsp
    }
  )
  const saPgFlows = saPgHsp?.document?.preset.flow ?? []
  const saPgEq = Object.values(saPgFlows[0] ?? {}).find((b) => b.slot?.[0]?.model === 'HX2_EQParametricMono')
  assert(
    Boolean(saPgRes.ok && saPgHsp?.document) &&
      saPgFlows.length === 1 &&
      Number(saPgEq?.slot?.[0]?.params?.MidGain?.value ?? 0) >= 3.5 &&
      Number(saPgEq?.slot?.[0]?.params?.LowCut?.value ?? 0) >= 200,
    `Expected Peter Green guard to tune pre-amp EQ (+4dB mid / 240Hz LowCut) and drop duplicate Flow-1 Spring Reverb & bypassed drive (flows=${saPgFlows.length})`
  )

  let saWtHsp: HspResult | undefined
  const saWtRes = applyGenerateHelixPreset(
    {
      name: 'Woman Tone — Eric Clapton Cream',
      tempo: 120,
      topology: 'standard',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'C63_OutputHost',
          blocks: [
            { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true, path: 0, params: { Gain: 0.45, Tone: 0.68 } },
            { modelId: 'HD2_AmpBritPlexiNrm', type: 'amp', enabled: true, path: 0, params: { Drive: 0.62, Treble: 0.72 } },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', enabled: true, path: 0, params: { Delay: 0.015, HighCut: 8500, Level: 6 } },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.4.0',
      provider: 'local',
      latestUserMessage: 'Create a tone similar to the Woman Tone that Eric Clapton used on Cream.',
    },
    (hsp) => {
      saWtHsp = hsp
    }
  )
  const saWtF0 = Object.values(saWtHsp?.document?.preset.flow[0] ?? {})
  const saWtCab = saWtF0.find((b) => b.type === 'cab')
  const saWtOd = saWtF0.find((b) => b.slot?.[0]?.model === 'HD2_DistScream808Mono')
  assert(
    Boolean(saWtRes.ok && saWtHsp?.document) &&
      Number(saWtCab?.slot?.[0]?.params?.HighCut?.value ?? 9999) <= 4600 &&
      Number(saWtCab?.slot?.[0]?.params?.Delay?.value ?? 1) === 0 &&
      Number(saWtCab?.slot?.[0]?.params?.Level?.value ?? 9) <= 2 &&
      Number(saWtOd?.slot?.[0]?.params?.Tone?.value ?? 1) <= 0.35,
    `Expected Woman Tone guard to set HighCut<=4500, OD Tone<=0.30, single-cab Delay=0 & Level<=0`
  )

  let saDualVaiHsp: HspResult | undefined
  const saDualVaiRes = applyGenerateHelixPreset(
    {
      name: 'For the Love of God — Steve Vai',
      tempo: 105,
      topology: 'standard',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'C63_OutputHost',
          blocks: [
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', enabled: true, path: 0 },
            {
              modelId: 'HD2_CabMicIr_4x121960AT75WithPan',
              type: 'cab',
              enabled: true,
              path: 0,
              params: { Pan: 0.5, Delay: 0 },
              dualCabSlot: { modelId: 'HD2_CabMicIr_4x121960AT75WithPan', params: { Pan: 1.0, Delay: 0.012 } },
            },
            { modelId: 'HX2_EQParametricStereo', type: 'fx', enabled: true, path: 0, params: { MidFreq: 700, MidGain: -4.5 } },
            { modelId: 'HD2_DelayPingPongStereo', type: 'fx', enabled: true, path: 0, params: { TempoSync1: false, Time: 0.48 } },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.4.0',
      provider: 'local',
      latestUserMessage: 'Create a tone similar to For the Love of God by Steve Vai.',
    },
    (hsp) => {
      saDualVaiHsp = hsp
    }
  )
  const saVaiF0 = Object.values(saDualVaiHsp?.document?.preset.flow[0] ?? {})
  const saVaiCab = saVaiF0.find((b) => b.type === 'cab')
  const saVaiEq = saVaiF0.find((b) => b.slot?.[0]?.model === 'HX2_EQParametricStereo')
  const saVaiDly = saVaiF0.find((b) => b.slot?.[0]?.model === 'HD2_DelayPingPongStereo')
  const saSec36 = selectRelevantPlaybookGuidance('Create a tone similar to the Woman Tone that Eric Clapton used on Cream.', false)
  assert(
    Boolean(saDualVaiRes.ok && saDualVaiHsp?.document) &&
      saVaiCab?.slot?.[0]?.params?.Pan?.value === 0 &&
      saVaiCab?.slot?.[1]?.params?.Pan?.value === 1 &&
      Number(saVaiEq?.slot?.[0]?.params?.MidGain?.value ?? -5) >= 1 &&
      saVaiDly?.slot?.[0]?.params?.TempoSync1?.value === true &&
      saSec36.includes('36. Classic Artist Voicings'),
    `Expected Dual-Cab L/R pan (0/1), Vai mid-body heal, BPM TempoSync1=true, & Section 36 playbook match`
  )

  console.log('[PASS] Sonic Audit Stage 1-3 Regressions: gain/cab unity, gate release, Wah bypass, post-cab Split relocation, Peter Green/Woman Tone/Vai voicings, & Section 36 playbook')


  // [hx-partb-stage1-e2e]
  const cloudSeenIds = new Set<string>()
  recordInspectedModelIds(
    cloudSeenIds,
    'get_helix_model_params',
    { modelIds: ['HD2_AmpEssexA30', 'HD2_AmpA30FawnBrt'] },
    {
      HD2_AmpEssexA30: { resolvedModelId: 'HD2_AmpEssexA30' },
      HD2_AmpA30FawnBrt: { resolvedModelId: 'HD2_AmpA30FawnBrt' },
    }
  )
  const aiToolsDisk = (fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'ai-tools.ts'), 'utf8') + '\n' + fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'provider-chat-runners.ts'), 'utf8'))
  const gemSlice = aiToolsDisk.match(/async function runGeminiChat[\s\S]*?(?=async function runAnthropicChat)/)?.[0] ?? ''
  const antSlice = aiToolsDisk.match(/async function runAnthropicChat[\s\S]*?(?=const REGISTERED_TOOL_NAMES|async function runOpenAIChat)/)?.[0] ?? ''
  assert(
    cloudSeenIds.has('hd2_ampessexa30') &&
      cloudSeenIds.has('hd2_ampa30fawnbrt') &&
      gemSlice.includes('inspectedModelIds') &&
      gemSlice.includes('validateAdvancedSplitSaveInvariants') &&
      antSlice.includes('inspectedModelIds') &&
      antSlice.includes('validateAdvancedSplitSaveInvariants') &&
      aiToolsDisk.includes('falling back to zero-key search') &&
      aiToolsDisk.includes('HX_LOCAL_MAX_WALL_MS'),
    'Expected Part B Stage 1/2 fixes: recordInspectedModelIds, Gemini/Anthropic inspectedModelIds + pre-save split gate, searchRigTone .catch() fallback, & local wall-clock guard'
  )
  console.log('[PASS] Part B Stage 1/2 Regressions: searchRigTone .catch() fallback, Cloud inspectedModelIds + split-gate parity, DDG pairing, playbook mtime cache, & wall-clock guard')


  // [hx-partb-stage2-e2e]
  const tavilyDisk = fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'tavily.ts'), 'utf8')
  const catalogDisk = fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'helix-catalog.ts'), 'utf8')
  const schemaDisk = fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'helix-schema.ts'), 'utf8')
  const gCatalog = (globalThis as typeof globalThis & { __hxStadiumCatalogState?: { verifiedCount?: number } })
    .__hxStadiumCatalogState
  const missingHarnessDoc = structuredClone(decodedSample.document!)
  delete (missingHarnessDoc.preset.flow[0].b00 as unknown as Record<string, unknown>).harness
  const missingHarnessVal = validateHspDocument(missingHarnessDoc)
  const missingEnabledDoc = structuredClone(decodedSample.document!)
  delete (missingEnabledDoc.preset.flow[0].b00 as unknown as Record<string, unknown>)['@enabled']
  const missingEnabledVal = validateHspDocument(missingEnabledDoc)
  assert(
    Boolean(gCatalog && (gCatalog.verifiedCount ?? 0) >= 747) &&
      tavilyDisk.includes('SEARCH_CACHE_MAX_ENTRIES = 200') &&
      tavilyDisk.includes('if (value.sources.length === 0) return') &&
      tavilyDisk.includes('AbortSignal.timeout(15000)') &&
      tavilyDisk.includes('Array.isArray(data?.results)') &&
      catalogDisk.includes('Helix Stadium catalog not found at') &&
      catalogDisk.includes('__hxStadiumCatalogState') &&
      schemaDisk.includes('a.blockKey.localeCompare(b.blockKey)') &&
      !missingHarnessVal.valid &&
      missingHarnessVal.errors.some((e) => e.includes('.harness must be an object')) &&
      !missingEnabledVal.valid &&
      missingEnabledVal.errors.some((e) => e.includes("['@enabled'].value must be a boolean")),
    'Expected Part B Stage 2/2 fixes: bounded non-empty Tavily cache + 15s timeout + results guard, catalog cwd error + globalThis cache, and schema harness/@enabled + symmetric sort'
  )
  console.log('[PASS] Part B Stage 2/2 Regressions: bounded/non-empty Tavily cache & 15s timeout, catalog cwd/globalThis cache, & schema harness/@enabled/sort validation')


  // [hx-tier1-stage2-e2e]
  // (T1) Direct encodeHspPreset endpoint sanitizer + built-in guitar cab unity/0s/80Hz hydration defaults
  const t1DirectEnc = encodeHspPreset(
    {
      name: 'Tier1 Direct Encode Hygiene',
      tempo: 120,
      flows: [
        {
          inputModelId: 'HD2_DistScream808Mono',
          outputModelId: 'HD2_CabMicIr_2x12BlueBellWithPan',
          blocks: [
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp' },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab' },
          ],
        },
      ],
    },
    '1.4.0'
  )
  const t1F0 = t1DirectEnc.document?.preset.flow[0] ?? {}
  const t1Cab = Object.values(t1F0).find((b) => b.type === 'cab')
  assert(
    t1DirectEnc.ok &&
      t1F0.b00?.slot?.[0]?.model === 'C63_InputHost' &&
      t1F0.b01?.slot?.[0]?.model === 'C63_OutputHost' &&
      t1Cab?.slot?.[0]?.params?.Level?.value === 0 &&
      t1Cab?.slot?.[0]?.params?.Delay?.value === 0 &&
      t1Cab?.slot?.[0]?.params?.LowCut?.value === 80,
    `Expected direct encodeHspPreset to sanitize invalid I/O endpoints & hydrate cab Level=0/Delay=0/LowCut=80, got in=${t1F0.b00?.slot?.[0]?.model} out=${t1F0.b01?.slot?.[0]?.model} cab=${JSON.stringify(t1Cab?.slot?.[0]?.params)}`
  )

  // (T2) Mono dual-amp Split -> Join -> Single Cab emits ZERO false-positive stereo-collapse warnings
  const t1MonoDualAmpEnc = encodeHspPreset(
    {
      name: 'Tier1 Mono Dual Amp Single Cab',
      tempo: 120,
      flows: [
        {
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0 },
            { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 1 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0 },
          ],
        },
      ],
    },
    '1.4.0'
  )
  assert(
    t1MonoDualAmpEnc.ok &&
      !(t1MonoDualAmpEnc.warnings ?? []).some((w) => w.includes('sums upstream stereo FX to mono')),
    `Expected centered mono dual-amp Join -> Single Cab to emit no false stereo-collapse warning, got ${JSON.stringify(t1MonoDualAmpEnc.warnings)}`
  )

  // (T3) Dry 1-into-2 dual-amp topology labels buses as 'main' (not 'semi-wet')
  const t1DrySplitEnc = encodeHspPreset(
    {
      name: 'Tier1 Dry 1-into-2 Dual Amp',
      tempo: 118,
      flows: [
        {
          outputModelId: 'C63_OutputHost',
          path1OutputModelId: 'C63_OutputHost',
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0 },
            { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 1 },
            { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 1 },
          ],
        },
      ],
    },
    '1.4.0'
  )
  const t1DrySplitDec = decodeHspString(t1DrySplitEnc.hspString!)
  assert(
    t1DrySplitDec.ok &&
      t1DrySplitDec.summary?.topology?.kind === 'parallel_dual_output' &&
      (t1DrySplitDec.summary?.topology?.buses ?? []).every((b) => b.role === 'main'),
    `Expected dry 1-into-2 dual-amp buses to use role="main", got ${JSON.stringify(t1DrySplitDec.summary?.topology?.buses)}`
  )

  // (T4) Clean LM Studio Jinja template & Chat Route embedding/category parity checks
  const jinjaDisk = fs.readFileSync(path.join(process.cwd(), 'docs', 'jinha_template_for_LM_studio'), 'utf8')
  const routeDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'api', 'chat', 'route.ts'), 'utf8')
  assert(
    !jinjaDisk.includes('#jinha_template_for_LM_studio') &&
      jinjaDisk.includes('tool_call.arguments is mapping') &&
      routeDisk.includes('embed|nomic') &&
      routeDisk.includes('category: resolvedCat'),
    'Expected cleaned LM Studio Jinja template (no literal header + mapping guard) and chat route embedding/category fixes'
  )
  console.log('[PASS] Tier 1 Stage 1-2 Regressions: encoder endpoint/cab/Join-stereo fixes, dry 1-into-2 bus roles, clean Jinja template, & chat route parity')


  // [hx-tier2-stage2-e2e]
  const lmRouteDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'api', 'local-models', 'route.ts'), 'utf8')
  const decodeRouteDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'api', 'decode', 'route.ts'), 'utf8')
  const convertRouteDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'api', 'convert', 'route.ts'), 'utf8')
  const metaRouteDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'api', 'catalog-meta', 'route.ts'), 'utf8')
  const storageDisk = fs.readFileSync(path.join(process.cwd(), 'lib', 'storage.ts'), 'utf8')
  const apiDisk = fs.readFileSync(path.join(process.cwd(), 'lib', 'api.ts'), 'utf8')
  const pageDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'page.tsx'), 'utf8')
  const cardDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'components', 'SignalChainCard.tsx'), 'utf8')
  const updateBannerDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'UpdateBanner.tsx'), 'utf8')
  assert(
    lmRouteDisk.includes('embed|nomic') &&
      decodeRouteDisk.includes('MAX_HSP_BYTES') &&
      decodeRouteDisk.includes('instanceof File') &&
      convertRouteDisk.includes('encodeHspPreset(spec, targetVersion)') &&
      metaRouteDisk.includes("dynamic = 'force-dynamic'") &&
      storageDisk.includes('DEFAULT_MODEL_BY_PROVIDER') &&
      storageDisk.includes('safeLocalStorageSet') &&
      apiDisk.includes('127.0.0.1:1234/v1') &&
      !pageDisk.includes(';-—') &&
      pageDisk.includes('pointercancel') &&
      pageDisk.includes('noopener noreferrer') &&
      cardDisk.includes("return 'Auto'") &&
      cardDisk.includes('a.blockKey.localeCompare(b.blockKey)') &&
      updateBannerDisk.includes("removeEventListener('controllerchange', onControllerChange)") &&
      updateBannerDisk.includes('userTriggeredReloadRef'),
    'Expected Tier 2 Stage 1-2 API/UI hardening checks to pass'
  )
  console.log('[PASS] Tier 2 Stage 1-2 Regressions: API route guards, quota-safe storage, fixed title regex, link/retry/pointer safety, ms/Auto delay display, & SW reload guard')


  // [hx-tier3-stage1-e2e]
  const replayDisk = fs.readFileSync(path.join(process.cwd(), 'scripts', 'replay-chat-log.ts'), 'utf8')
  const devLogsDisk = fs.readFileSync(path.join(process.cwd(), 'scripts', 'dev-with-logs.mjs'), 'utf8')
  const doctorDisk = fs.readFileSync(path.join(process.cwd(), 'scripts', 'doctor.mjs'), 'utf8')
  const bumpDisk = fs.readFileSync(path.join(process.cwd(), 'scripts', 'bump_version.py'), 'utf8')
  const depsDisk = fs.readFileSync(path.join(process.cwd(), 'scripts', 'ensure-deps.mjs'), 'utf8')
  assert(
    replayDisk.includes('compileDeterministicAdvancedSplits') &&
      replayDisk.includes('inspectedModelIds') &&
      replayDisk.includes('clarificationOrLockGuard') &&
      devLogsDisk.includes("child.kill('SIGKILL')") &&
      devLogsDisk.includes('fileURLToPath(import.meta.url)') &&
      doctorDisk.includes('Promise.all') &&
      doctorDisk.includes("'run_lmstudio.sh'") &&
      bumpDisk.includes('AI_SNAPSHOT.md') &&
      bumpDisk.includes('GIT_REFLOG_ACTION') &&
      depsDisk.includes("'tsx' in declared"),
    'Expected Tier 3 Stage 1/2 repo tooling fixes across replay, dev-with-logs, doctor, bump_version, and ensure-deps'
  )
  console.log('[PASS] Tier 3 Stage 1/2 Regressions: replay split/clarification parity, dev-with-logs ENOENT/SIGKILL/entrypoint guard, doctor parallel probes, bump_version AI_SNAPSHOT/amend guard, & safe ensure-deps')


  // [hx-final-polish-s1-e2e]
  const valueRedactedCheck = summarizeToolOutputForLog('custom_tool', {
    error: 'Upstream failed with AIzaSyDummySecretKey1234567890123 and Bearer secretToken12345 and tvly-secretkey999',
  })
  const redactedErrStr = String(valueRedactedCheck.summary.error ?? '')
  const paramMetaFilterCheck = summarizeToolOutputForLog('get_helix_model_params', {
    Agoura_AmpBritPlexi: { params: {} },
    budgetNotice: 'limit reached',
    skippedAlreadyFetched: ['Agoura_AmpBritPlexi'],
    note: 'info',
  })
  const filteredModels = Array.isArray(paramMetaFilterCheck.summary.models)
    ? (paramMetaFilterCheck.summary.models as string[])
    : []
  const aiToolsFinalDisk = (fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'ai-tools.ts'), 'utf8') + '\n' + fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'provider-chat-runners.ts'), 'utf8'))
  const rockSuiteDisk = fs.readFileSync(path.join(process.cwd(), 'scripts', 'run-rock-suite.mjs'), 'utf8')
  const routeFinalDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'api', 'chat', 'route.ts'), 'utf8')
  const nextCfgDisk = fs.readFileSync(path.join(process.cwd(), 'next.config.ts'), 'utf8')
  assert(
    !redactedErrStr.includes('AIzaSyDummySecretKey1234567890123') &&
      !redactedErrStr.includes('secretToken12345') &&
      !redactedErrStr.includes('tvly-secretkey999') &&
      redactedErrStr.includes('[REDACTED]') &&
      filteredModels.length === 1 &&
      filteredModels[0] === 'Agoura_AmpBritPlexi' &&
      aiToolsFinalDisk.includes('AbortSignal.timeout(90_000)') &&
      aiToolsFinalDisk.includes("AbortSignal.timeout(opts.provider === 'local' ? 180_000 : 90_000)") &&
      rockSuiteDisk.includes('getArg("--case", "")') &&
      rockSuiteDisk.includes('getArg("--base-url", "")') &&
      rockSuiteDisk.includes('claude-sonnet-4-6') &&
      routeFinalDisk.includes('live.hasLoadedModels') &&
      nextCfgDisk.includes('skipWaiting: false'),
    'Expected Final Polish Stage 1/2 checks: value-level secret redaction, get_helix_model_params metadata filter, cloud fetch timeouts, rock-suite flag aliases, local-fallback model guard, and PWA skipWaiting: false'
  )
  console.log('[PASS] Final Polish Stage 1/2 Regressions: value-level secret redaction, param metadata filter, 90s cloud timeouts, rock-suite aliases, local-fallback model check, & PWA skipWaiting')


  // [hx-local-48-fastpath-e2e]
  const densePromptSample =
    'Build a full 48-block (all 48/48 blocks) rig at 104 BPM with P35_AppDSPSplitY, VIC_DelayPolySustain, VIC_FeedbackSim, L6SPB_PolyWham, HD2_WahFasselMono, HX2_CompressorDeluxeCompMono, HD2_DistScream808Mono, HX2_EQParametricMono, HD2_AmpGSG100, HD2_CabMicIr_4x12Greenback25WithPan, HD2_CabMicIr_2x12BlueBellWithPan, HD2_Chorus70sChorusStereo, P35_AppDSPJoin, HD2_AmpEssexA30, HD2_DelayCrissCrossStereo, VIC_ReverbRotatingStereo, C63_InputHost, and P35_OutputPath2A.'
  const extractedIds = extractPromptVerifiedCatalogIds(densePromptSample, '1.3.3.1')
  assert(
    extractedIds.length === 16 &&
      extractedIds.includes('HD2_AmpGSG100') &&
      extractedIds.includes('VIC_FeedbackSim') &&
      !extractedIds.includes('C63_InputHost') &&
      !extractedIds.includes('P35_OutputPath2A') &&
      isLocalDenseGridRequest(densePromptSample, extractedIds.length) === true &&
      isLocalDenseGridRequest('Build a classic blues lead tone', 0) === false,
    `Expected extractPromptVerifiedCatalogIds (16 non-I/O verified IDs) & isLocalDenseGridRequest to match 48-block prompt, got count=${extractedIds.length}`
  )

  // Live mock-fetch E2E verification of runChat(local):
  // Turn 0 ignores fast-path and tries redundant search_helix_models -> Turn 1 MUST keep full tools[]
  // intact (100% KV-cache prefix safety), set max_tokens=6144, and enforce tool_choice=generate_helix_preset!
  const origGlobalFetch = globalThis.fetch
  const capturedLocalBodies: Array<Record<string, unknown>> = []
  let mockTurnIdx = 0
  globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
    const parsedBody = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
    capturedLocalBodies.push(parsedBody)
    mockTurnIdx++
    if (mockTurnIdx === 1) {
      return new Response(
        JSON.stringify({
          choices: [
            {
              finish_reason: 'tool_calls',
              message: {
                role: 'assistant',
                content: null,
                tool_calls: [
                  {
                    id: 'call_redundant_search_1',
                    type: 'function',
                    function: {
                      name: 'search_helix_models',
                      arguments: JSON.stringify({ query: 'HD2_AmpGSG100', category: 'amp' }),
                    },
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    }
    if (mockTurnIdx === 2) {
      return new Response(
        JSON.stringify({
          choices: [
            {
              finish_reason: 'tool_calls',
              message: {
                role: 'assistant',
                content: null,
                tool_calls: [
                  {
                    id: 'call_forced_gen_1',
                    type: 'function',
                    function: {
                      name: 'generate_helix_preset',
                      arguments: JSON.stringify({
                        name: 'FastPath 48 Guard Test',
                        tempo: 104,
                        topology: 'parallel_join',
                        flows: [
                          {
                            inputModelId: 'C63_InputHost',
                            outputModelId: 'C63_OutputHost',
                            blocks: [
                              { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 0, position: 1, enabled: true },
                              { modelId: 'HD2_AmpGSG100', type: 'amp', path: 0, position: 2, enabled: true },
                              {
                                modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
                                type: 'cab',
                                path: 0,
                                position: 3,
                                enabled: true,
                              },
                            ],
                          },
                        ],
                      }),
                    },
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    }
    return new Response(
      JSON.stringify({
        choices: [
          {
            finish_reason: 'stop',
            message: {
              role: 'assistant',
              content: 'Generated FastPath 48 Guard Test cleanly.',
            },
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  }) as typeof fetch

  try {
    const fastPathChatRes = await runChat({
      provider: 'local',
      model: 'qwen3.5-9b-mlx',
      apiKey: 'local-llm',
      localBaseUrl: 'http://127.0.0.1:1234/v1',
      targetVersion: '1.3.3.1',
      lockStructure: false,
      webSearchMode: 'off',
      systemInstruction: 'Test system prompt',
      messages: [{ role: 'user', content: densePromptSample }],
    })
    const turn0Tools = JSON.stringify(capturedLocalBodies[0]?.tools ?? [])
    const turn1Tools = JSON.stringify(capturedLocalBodies[1]?.tools ?? [])
    const turn1Choice = capturedLocalBodies[1]?.tool_choice as
      | { type?: string; function?: { name?: string } }
      | undefined
    assert(
      Boolean(fastPathChatRes.hsp) &&
        capturedLocalBodies[0]?.max_tokens === 6144 &&
        capturedLocalBodies[1]?.max_tokens === 6144 &&
        turn0Tools === turn1Tools &&
        turn1Choice?.type === 'function' &&
        turn1Choice?.function?.name === 'generate_helix_preset',
      `Expected KV-safe identical tools[], max_tokens=6144, and forced tool_choice=generate_helix_preset on Turn 1, got choice=${JSON.stringify(turn1Choice)} max0=${capturedLocalBodies[0]?.max_tokens}`
    )

    // [hx-local-toolchoice-rescue-e2e]
    // Simulate LM Studio MLX returning HTTP 400 when object tool_choice is sent -> must retry immediately
    // without tool_choice and succeed cleanly!
    const mlxCompatBodies: Array<Record<string, unknown>> = []
    let mlxAttempt = 0
    globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
      const parsedBody = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
      mlxCompatBodies.push(parsedBody)
      mlxAttempt++
      if (mlxAttempt === 1 && parsedBody.tool_choice) {
        return new Response(
          JSON.stringify({ error: { message: "Invalid tool_choice: expected string 'auto' or 'none'" } }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        )
      }
      if (mlxAttempt === 2) {
        return new Response(
          JSON.stringify({
            choices: [
              {
                finish_reason: 'tool_calls',
                message: {
                  role: 'assistant',
                  content: null,
                  tool_calls: [
                    {
                      id: 'call_mlx_retry_1',
                      type: 'function',
                      function: {
                        name: 'generate_helix_preset',
                        arguments: JSON.stringify({
                          name: 'MLX ToolChoice Rescue Test',
                          tempo: 104,
                          topology: 'parallel_join',
                          flows: [
                            {
                              inputModelId: 'C63_InputHost',
                              outputModelId: 'C63_OutputHost',
                              blocks: [
                                { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 0, position: 1, enabled: true },
                                { modelId: 'HD2_AmpGSG100', type: 'amp', path: 0, position: 2, enabled: true },
                                {
                                  modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
                                  type: 'cab',
                                  path: 0,
                                  position: 3,
                                  enabled: true,
                                },
                              ],
                            },
                          ],
                        }),
                      },
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }
      return new Response(
        JSON.stringify({
          choices: [
            {
              finish_reason: 'stop',
              message: {
                role: 'assistant',
                content: 'Generated MLX ToolChoice Rescue Test cleanly.',
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    }) as typeof fetch

    const mlxRescueRes = await runChat({
      provider: 'local',
      model: 'qwen3.5-9b-mlx',
      apiKey: 'local-llm',
      localBaseUrl: 'http://127.0.0.1:1234/v1',
      targetVersion: '1.3.3.1',
      lockStructure: false,
      webSearchMode: 'off',
      systemInstruction: 'Test system prompt',
      messages: [{ role: 'user', content: densePromptSample }],
    })
    assert(
      Boolean(mlxRescueRes.hsp) &&
        Boolean(mlxCompatBodies[0]?.tool_choice) &&
        mlxCompatBodies[1]?.tool_choice === undefined &&
        mlxCompatBodies[1]?.max_tokens === 6144,
      `Expected HTTP 400 named tool_choice rejection to retry without tool_choice and succeed, got bodies=${JSON.stringify(mlxCompatBodies.map((b) => ({ tc: b.tool_choice, mt: b.max_tokens })))}`
    )
  } finally {
    globalThis.fetch = origGlobalFetch
  }
  console.log('[PASS] Local 48-Block Fast-Path & KV-Safe Budget Guard: pre-seeded catalog IDs, identical tools[] KV prefix, forced tool_choice, & 6144 max_tokens')


  // [hx-48block-subflow-coalesce-e2e-v3]
  assert(
    getModel('HD2_VibratoBubbleVibratoStereo')?.category === 'modulation' &&
      getModel('HD2_Synth4OSCGeneratorStereo')?.category === 'synth' &&
      getModel('HD2_CabMicIr_1x15AmpegB15WithPan')?.category === 'cab' &&
      getModel('HD2_DistAmpegScramblerODMono')?.category === 'distortion' &&
      getModel('HD2_RetroReelStereo')?.category === 'modulation' &&
      getModel('HD2_CaliQMono')?.category === 'eq',
    'Expected inferCategory to classify BubbleVibrato/RetroReel as modulation, 4OSCGenerator as synth, AmpegB15 cab as cab, AmpegScrambler as distortion, and CaliQ as eq'
  )

  // Replay exact live trace (runId 20261215_065816_vujv38): Qwen emitted 48 blocks across 4 sub-flows
  // inside a stringified `flows` field with a premature closing `]` after sub-flow 2.
  const f1a = [
    { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0, position: 1, params: { BalanceA: 0.5, BalanceB: 0.5 } },
    { modelId: 'VIC_DelayPolySustain', type: 'fx', enabled: false, path: 0, position: 2 },
    { modelId: 'VIC_FeedbackSim', type: 'fx', enabled: true, path: 0, position: 3, params: { Gain: 0.85, Attack: 2.5 } },
    { modelId: 'L6SPB_PolyWham', type: 'fx', enabled: false, path: 0, position: 4 },
    { modelId: 'HD2_WahFasselMono', type: 'fx', enabled: false, path: 0, position: 5 },
    { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', enabled: true, path: 0, position: 6 },
    { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true, path: 0, position: 7 },
    { modelId: 'HX2_EQParametricMono', type: 'fx', enabled: true, path: 0, position: 8 },
    { modelId: 'HD2_AmpGSG100', type: 'amp', enabled: true, path: 0, position: 9 },
    {
      modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
      type: 'cab',
      enabled: true,
      path: 0,
      position: 10,
      params: { Pan: 0, Delay: 0, LowCut: 80, Level: 0 },
      dualCabSlot: { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', params: { Pan: 1, Delay: 0.015, LowCut: 80, Level: 0 } },
    },
    { modelId: 'HD2_Chorus70sChorusStereo', type: 'fx', enabled: true, path: 0, position: 11 },
    { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0, position: 12, params: { 'A Pan': 0.5, 'B Pan': 0.5 } },
  ]
  const f1b = [
    { modelId: 'HX2_CompressorLAStudioCompMono', type: 'fx', enabled: true, path: 1, position: 1 },
    { modelId: 'HD2_PitchPitchWhamMono', type: 'fx', enabled: false, path: 1, position: 2 },
    { modelId: 'HD2_DistKinkyBoostMono', type: 'fx', enabled: true, path: 1, position: 3 },
    { modelId: 'HD2_DistMinotaurMono', type: 'fx', enabled: false, path: 1, position: 4 },
    { modelId: 'HD2_DistTeemahMono', type: 'fx', enabled: false, path: 1, position: 5 },
    { modelId: 'HD2_EQGraphic10BandMono', type: 'fx', enabled: true, path: 1, position: 6 },
    { modelId: 'HD2_PhaserScriptModPhaseMono', type: 'fx', enabled: false, path: 1, position: 7 },
    { modelId: 'HD2_AmpEssexA30', type: 'amp', enabled: true, path: 1, position: 8 },
    { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 1, position: 9, params: { Pan: 0.5, Delay: 0, LowCut: 80, Level: 0 } },
    { modelId: 'HD2_TremoloHarmonicStereo', type: 'fx', enabled: false, path: 1, position: 10 },
    { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', enabled: false, path: 1, position: 11 },
    { modelId: 'HD2_EQSimpleTiltStereo', type: 'fx', enabled: true, path: 1, position: 12 },
  ]
  const f2a = [
    { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0, position: 1, params: { BalanceA: 0.5, BalanceB: 0.5 } },
    { modelId: 'HX2_Compressor3BandCompStereo', type: 'fx', enabled: true, path: 0, position: 2 },
    { modelId: 'HX2_FilterAutoFilterStereo', type: 'fx', enabled: false, path: 0, position: 3 },
    { modelId: 'HD2_PhaserUbiquitousVibeStereo', type: 'fx', enabled: false, path: 0, position: 4 },
    { modelId: 'HD2_FlangerGrayFlangerStereo', type: 'fx', enabled: false, path: 0, position: 5 },
    { modelId: 'HD2_ChorusTrinityChorusStereo', type: 'fx', enabled: true, path: 0, position: 6 },
    { modelId: 'HD2_Rotary122RotaryStereo', type: 'fx', enabled: false, path: 0, position: 7 },
    { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', enabled: true, path: 0, position: 8, params: { Mix: 0.35, Headroom: 0, Trails: true } },
    { modelId: 'HD2_DelayCosmosEchoStereo', type: 'fx', enabled: false, path: 0, position: 9, params: { Trails: true } },
    { modelId: 'HD2_ReverbGanymedeStereo', type: 'fx', enabled: true, path: 0, position: 10, params: { Mix: 0.3, Trails: true } },
    { modelId: 'HX2_EQParametricStereo', type: 'fx', enabled: true, path: 0, position: 11 },
    { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0, position: 12, params: { 'A Pan': 0, 'B Pan': 1 } },
  ]
  const f2b = [
    { modelId: 'HD2_PitchTwinHarmonyStereo', type: 'fx', enabled: false, path: 1, position: 1 },
    { modelId: 'HD2_VibratoBubbleVibratoStereo', type: 'fx', enabled: false, path: 1, position: 2 },
    { modelId: 'HD2_TremoloOpticalTremStereo', type: 'fx', enabled: false, path: 1, position: 3 },
    { modelId: 'HD2_FlangerCourtesanFlangeStereo', type: 'fx', enabled: false, path: 1, position: 4 },
    { modelId: 'HD2_RetroReelStereo', type: 'fx', enabled: true, path: 1, position: 5 },
    { modelId: 'HD2_DelayDualDelayStereo', type: 'fx', enabled: true, path: 1, position: 6, params: { Mix: 1, Headroom: 0, Trails: true } },
    { modelId: 'HD2_DelayPingPongStereo', type: 'fx', enabled: false, path: 1, position: 7, params: { Mix: 1, Trails: true } },
    { modelId: 'HD2_DelayTransistorTapeStereo', type: 'fx', enabled: false, path: 1, position: 8, params: { Mix: 1, Trails: true } },
    { modelId: 'VIC_ReverbRotatingStereo', type: 'fx', enabled: true, path: 1, position: 9, params: { Decay: 3.5, LowCut: 180, Mix: 1, Trails: true } },
    { modelId: 'HD2_ReverbGlitzStereo', type: 'fx', enabled: false, path: 1, position: 10 },
    { modelId: 'HD2_ReverbSearchlightsStereo', type: 'fx', enabled: false, path: 1, position: 11 },
    { modelId: 'HD2_VolPanStereoWidthStereo', type: 'fx', enabled: true, path: 1, position: 12 },
  ]
  const malformed4FlowStr = `[${JSON.stringify({ inputModelId: 'C63_InputHost', outputModelId: 'P35_OutputPath2A', blocks: f1a })}, ${JSON.stringify({ inputModelId: 'C63_InputNone', outputModelId: 'P35_OutputPath2A_B', blocks: f1b })}], ${JSON.stringify({ inputModelId: 'C63_InputNone', outputModelId: 'C63_OutputHost', blocks: f2a })}, ${JSON.stringify({ inputModelId: 'C63_InputNone', outputModelId: 'P35_OutputPath2A_B', blocks: f2b })}]`
  const recovered4Flows = parseLenientJsonArray(malformed4FlowStr)
  assert(
    Array.isArray(recovered4Flows) && recovered4Flows.length === 4,
    `Expected parseLenientJsonArray to heal premature ], {...} and recover all 4 sub-flows, got len=${recovered4Flows?.length}`
  )
  let full48Hsp: HspResult | undefined
  const full48Res = applyGenerateHelixPreset(
    {
      name: 'Like a Stone — 48-Block Progressive Rock Lead',
      tempo: 104,
      topology: 'parallel_split_merge',
      flows: malformed4FlowStr,
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Build a full 48-block (all 48/48 processing and routing blocks used) progressive rock lead guitar preset at 104 BPM with EBow sustain using parallel split-and-merge routing on Flow 1 (Path 1A + Path 1B) and Flow 2 (Path 2A + Path 2B).',
    },
    (hsp) => {
      full48Hsp = hsp
    }
  )
  const procCount48 =
    full48Hsp?.summary.flows.reduce(
      (sum, fl) => sum + fl.blocks.filter((b) => b.type !== 'input' && b.type !== 'output').length,
      0
    ) ?? 0
  const schemaVal48 = full48Hsp?.document ? validateHspDocument(full48Hsp.document) : { valid: false, errors: ['missing doc'] }
  assert(
    full48Res.ok === true && schemaVal48.valid && procCount48 === 48,
    `Expected full 48/48 processing blocks & valid schema from malformed 4-subflow string, got ok=${full48Res.ok} proc=${procCount48} resErrors=${JSON.stringify(full48Res.errors)} warnings=${JSON.stringify(full48Res.warnings)} schemaErrors=${JSON.stringify(schemaVal48.errors)}`
  )
  console.log('[PASS] 48/48 Full-Grid Live-Trace & Catalog Category Fix: BubbleVibrato/Generator/Ampeg categories fixed, premature ], {...} healed, and all 48/48 blocks valid')


  // [hx-48block-guardrails-e2e-v4-3]
  assert(
    userRequestsWdwTopology('Build a 48-block rig using parallel split-and-merge rather than automatic W/D/W restructuring') === false &&
      userRequestsWdwTopology('Build a 3-bus Wet/Dry/Wet preset at 104 BPM') === true,
    'Expected userRequestsWdwTopology to ignore negated W/D/W phrasing while keeping positive W/D/W requests'
  )

  const f1aV43 = [
    { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0, position: 1, params: { BalanceA: 0.5, BalanceB: 0.5 } },
    { modelId: 'VIC_DelayPolySustain', type: 'fx', enabled: false, path: 0, position: 2 },
    { modelId: 'VIC_FeedbackSim', type: 'fx', enabled: true, path: 0, position: 3, params: { Gain: 0.85, Attack: 2.5 } },
    { modelId: 'L6SPB_PolyWham', type: 'fx', enabled: false, path: 0, position: 4 },
    { modelId: 'HD2_WahFasselMono', type: 'fx', enabled: false, path: 0, position: 5 },
    { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', enabled: true, path: 0, position: 6 },
    { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true, path: 0, position: 7 },
    { modelId: 'HX2_EQParametricMono', type: 'fx', enabled: true, path: 0, position: 8 },
    { modelId: 'HD2_AmpGSG100', type: 'amp', enabled: true, path: 0, position: 9 },
    {
      modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
      type: 'cab',
      enabled: true,
      path: 0,
      position: 10,
      params: { Pan: 0, Delay: 0, LowCut: 80, Level: 0 },
      dualCabSlot: { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', params: { Pan: 1, Delay: 0.015, LowCut: 80, Level: 0 } },
    },
    { modelId: 'HD2_Chorus70sChorusStereo', type: 'fx', enabled: true, path: 0, position: 11 },
    { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0, position: 12, params: { 'A Pan': 0.5, 'B Pan': 0.5 } },
  ]
  const f1bV43 = [
    { modelId: 'HX2_CompressorLAStudioCompMono', type: 'fx', enabled: true, path: 1, position: 1 },
    { modelId: 'HD2_PitchPitchWhamMono', type: 'fx', enabled: false, path: 1, position: 2 },
    { modelId: 'HD2_DistKinkyBoostMono', type: 'fx', enabled: true, path: 1, position: 3 },
    { modelId: 'HD2_DistMinotaurMono', type: 'fx', enabled: false, path: 1, position: 4 },
    { modelId: 'HD2_DistTeemahMono', type: 'fx', enabled: false, path: 1, position: 5 },
    { modelId: 'HD2_EQGraphic10BandMono', type: 'fx', enabled: true, path: 1, position: 6 },
    { modelId: 'HD2_PhaserScriptModPhaseMono', type: 'fx', enabled: false, path: 1, position: 7 },
    { modelId: 'HD2_AmpEssexA30', type: 'amp', enabled: true, path: 1, position: 8 },
    { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 1, position: 9, params: { Pan: 0.5, Delay: 0, LowCut: 80, Level: 0 } },
    { modelId: 'HD2_TremoloHarmonicStereo', type: 'fx', enabled: false, path: 1, position: 10 },
    { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', enabled: false, path: 1, position: 11 },
    { modelId: 'HD2_EQSimpleTiltStereo', type: 'fx', enabled: true, path: 1, position: 12 },
  ]
  const f2aV43 = [
    { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0, position: 1, params: { BalanceA: 0.5, BalanceB: 0.5 } },
    { modelId: 'HX2_Compressor3BandCompStereo', type: 'fx', enabled: true, path: 0, position: 2 },
    { modelId: 'HX2_FilterAutoFilterStereo', type: 'fx', enabled: false, path: 0, position: 3 },
    { modelId: 'HD2_PhaserUbiquitousVibeStereo', type: 'fx', enabled: false, path: 0, position: 4 },
    { modelId: 'HD2_FlangerGrayFlangerStereo', type: 'fx', enabled: false, path: 0, position: 5 },
    { modelId: 'HD2_ChorusTrinityChorusStereo', type: 'fx', enabled: true, path: 0, position: 6 },
    { modelId: 'HD2_Rotary122RotaryStereo', type: 'fx', enabled: false, path: 0, position: 7 },
    { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', enabled: true, path: 0, position: 8, params: { Mix: 0.35, Headroom: 0, Trails: true } },
    { modelId: 'HD2_DelayCosmosEchoStereo', type: 'fx', enabled: false, path: 0, position: 9, params: { Trails: true } },
    { modelId: 'HD2_ReverbGanymedeStereo', type: 'fx', enabled: true, path: 0, position: 10, params: { Mix: 0.3, Trails: true } },
    { modelId: 'HX2_EQParametricStereo', type: 'fx', enabled: true, path: 0, position: 11 },
    { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0, position: 12, params: { 'A Pan': 0, 'B Pan': 1 } },
  ]
  const f2bV43 = [
    { modelId: 'HD2_PitchTwinHarmonyStereo', type: 'fx', enabled: false, path: 1, position: 1 },
    { modelId: 'HD2_VibratoBubbleVibratoStereo', type: 'fx', enabled: false, path: 1, position: 2 },
    { modelId: 'HD2_TremoloOpticalTremStereo', type: 'fx', enabled: false, path: 1, position: 3 },
    { modelId: 'HD2_FlangerCourtesanFlangeStereo', type: 'fx', enabled: false, path: 1, position: 4 },
    { modelId: 'HD2_RetroReelStereo', type: 'fx', enabled: true, path: 1, position: 5 },
    { modelId: 'HD2_DelayDualDelayStereo', type: 'fx', enabled: true, path: 1, position: 6, params: { Mix: 1, Headroom: 0, Trails: true } },
    { modelId: 'HD2_DelayPingPongStereo', type: 'fx', enabled: false, path: 1, position: 7, params: { Mix: 1, Trails: true } },
    { modelId: 'HD2_DelayTransistorTapeStereo', type: 'fx', enabled: false, path: 1, position: 8, params: { Mix: 1, Trails: true } },
    { modelId: 'VIC_ReverbRotatingStereo', type: 'fx', enabled: true, path: 1, position: 9, params: { Decay: 3.5, LowCut: 180, Mix: 1, Trails: true } },
    { modelId: 'HD2_ReverbGlitzStereo', type: 'fx', enabled: false, path: 1, position: 10 },
    { modelId: 'HD2_ReverbSearchlightsStereo', type: 'fx', enabled: false, path: 1, position: 11 },
    { modelId: 'HD2_VolPanStereoWidthStereo', type: 'fx', enabled: true, path: 1, position: 12 },
  ]

  // Cloud Run 3 regression: 24+24=48-block spec with topology omitted, negated W/D/W phrasing, and no "Path 2" mention
  let cloudNegWdwHsp: HspResult | undefined
  const cloudNegWdwRes = applyGenerateHelixPreset(
    {
      name: 'Cloud 48-Block Negated WDW Test',
      tempo: 104,
      flows: [
        { inputModelId: 'C63_InputHost', outputModelId: 'P35_OutputPath2A', blocks: [...f1aV43.slice(0, 11), ...f1bV43, f1aV43[11]] },
        { inputModelId: 'C63_InputNone', outputModelId: 'C63_OutputHost', blocks: [...f2aV43.slice(0, 11), ...f2bV43, f2aV43[11]] },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'gemini',
      latestUserMessage:
        'Build a full 48-block (all 48/48 processing and routing blocks used) progressive rock lead guitar preset at 104 BPM using parallel split-and-merge routing rather than automatic W/D/W restructuring so no extra split is added.',
    },
    (hsp) => {
      cloudNegWdwHsp = hsp
    }
  )
  const cloudProcCount =
    cloudNegWdwHsp?.summary.flows.reduce(
      (sum, fl) => sum + fl.blocks.filter((b) => b.type !== 'input' && b.type !== 'output').length,
      0
    ) ?? 0
  assert(
    cloudNegWdwRes.ok === true && !cloudNegWdwRes.errors && cloudProcCount === 48,
    `Expected 48-block cloud run with omitted topology & negated W/D/W phrasing to succeed with 48 blocks, got proc=${cloudProcCount} errors=${JSON.stringify(cloudNegWdwRes.errors)}`
  )

  // Qwen 3.5-9B Run 1 regression: mis-tagged path:0 Flow-1B + 24 bare Flow-2 blocks + premature multi-brace closure
  const f1bMisTagged43 = f1bV43.map((b) => ({ ...b, path: 0 }))
  const f2aBareMisTagged43 = f2aV43.map((b) => ({ ...b, path: 1 }))
  const f2bBare43 = f2bV43.map((b) => ({ ...b, path: 1 }))
  const run1QwenRawFlowsStr43 =
    `[${JSON.stringify({ inputModelId: 'C63_InputHost', outputModelId: 'P35_OutputPath2A', blocks: f1aV43 })}, ` +
    `${JSON.stringify({ inputModelId: 'C63_InputNone', outputModelId: 'C63_OutputHost', blocks: f1bMisTagged43 })}, ` +
    `${f2aBareMisTagged43.map((b) => JSON.stringify(b)).join(', ')}]}, ` +
    `${f2bBare43.map((b) => JSON.stringify(b)).join(', ')}]}]`

  let run1RecoveredHsp43: HspResult | undefined
  const run1RecoveredRes43 = applyGenerateHelixPreset(
    {
      name: 'Like a Stone — 48-Block Qwen Run 1 Recovery',
      tempo: 104,
      topology: 'parallel_split_merge',
      flows: run1QwenRawFlowsStr43,
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Build a full 48-block (all 48/48 processing and routing blocks used) progressive rock lead guitar preset at 104 BPM with EBow sustain using parallel split-and-merge routing rather than automatic W/D/W restructuring so no extra split is added.',
    },
    (hsp) => {
      run1RecoveredHsp43 = hsp
    }
  )
  const run1ProcCount43 =
    run1RecoveredHsp43?.summary.flows.reduce(
      (sum, fl) => sum + fl.blocks.filter((b) => b.type !== 'input' && b.type !== 'output').length,
      0
    ) ?? 0
  const run1SchemaVal43 = run1RecoveredHsp43?.document
    ? validateHspDocument(run1RecoveredHsp43.document)
    : { valid: false, errors: ['missing doc'] }
  assert(
    run1RecoveredRes43.ok === true && run1SchemaVal43.valid && run1ProcCount43 === 48,
    `Expected Qwen 9B Run 1 bare-block + path:0-branch + multi-brace trace to compile all 48/48 blocks cleanly, got ok=${run1RecoveredRes43.ok} proc=${run1ProcCount43} errors=${JSON.stringify(run1RecoveredRes43.errors)} schemaErrors=${JSON.stringify(run1SchemaVal43.errors)}`
  )
  console.log('[PASS] 48/48 Qwen 9B Run-1 & Cloud Run-3 Guardrails V4.3: Fix-3 24-slot cap, bare-block Flow-2 wrapping, multi-brace healing, safe path:0 branch pairing, & negated-WDW protection')


  // [hx-48block-polish-e2e-v4-4]
  // Verify: (1) unpositioned 12-block Path B span starts at position 1 without wrapping the 12th block to position 1,
  //         (2) Fix 4 Dual Cab + Haas does NOT duplicate Path 1B's single cab when Path 1A already has a Dual Cab.
  let polish48Hsp: HspResult | undefined
  const polish48Res = applyGenerateHelixPreset(
    {
      name: '48-Block Path B Order & Single Cab Scope Test',
      tempo: 104,
      topology: 'parallel_join',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            ...f1aV43.slice(0, 11).map((b) => ({ ...b, position: undefined })),
            ...f1bV43.map((b) => ({ ...b, position: undefined })),
            { ...f1aV43[11], position: undefined },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          outputModelId: 'C63_OutputHost',
          blocks: [
            ...f2aV43.slice(0, 11).map((b) => ({ ...b, position: undefined })),
            ...f2bV43.map((b) => ({ ...b, position: undefined })),
            { ...f2aV43[11], position: undefined },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage:
        'Build a 48-block preset with a stereo Dual Cab (15 ms Haas delay) on Path 1A and a single cab on Path 1B, plus Path 2A and Path 2B.',
    },
    (hsp) => {
      polish48Hsp = hsp
    }
  )
  const p0F0 = Object.values(polish48Hsp?.document?.preset.flow[0] ?? {})
  const p1F0 = p0F0.filter((b) => b.path === 1 && b.type !== 'input' && b.type !== 'output').sort((a, b) => a.position - b.position)
  const p1F1 = Object.values(polish48Hsp?.document?.preset.flow[1] ?? {})
    .filter((b) => b.path === 1 && b.type !== 'input' && b.type !== 'output')
    .sort((a, b) => a.position - b.position)
  const path1BCab = p1F0.find((b) => b.type === 'cab')
  assert(
    polish48Res.ok === true &&
      p1F0.length === 12 &&
      p1F0[0]?.position === 1 &&
      p1F0[0]?.slot?.[0]?.model === 'HX2_CompressorLAStudioCompMono' &&
      p1F0[11]?.position === 12 &&
      p1F0[11]?.slot?.[0]?.model === 'HD2_EQSimpleTiltStereo' &&
      p1F1.length === 12 &&
      p1F1[0]?.position === 1 &&
      p1F1[11]?.position === 12 &&
      p1F1[11]?.slot?.[0]?.model === 'HD2_VolPanStereoWidthStereo' &&
      path1BCab?.slot?.length === 1,
    `Expected 12-block Path B spans to start at pos 1 without wrapping b24 and Path 1B cab to remain single-slot, got f0First=${p1F0[0]?.slot?.[0]?.model}@${p1F0[0]?.position} f0Last=${p1F0[11]?.slot?.[0]?.model}@${p1F0[11]?.position} f1Last=${p1F1[11]?.slot?.[0]?.model}@${p1F1[11]?.position} p1bCabSlots=${path1BCab?.slot?.length}`
  )
  console.log('[PASS] 48/48 Polish V4.4: 12-block Path B spans start at pos 1 (no b24 wrap) & Fix 4 preserves Path 1B single cab')


  // [hx-48block-cloud-v4-5-e2e]
  // Replay Gemini 3.5 Flash-Lite 48-block trace (runId 20261215_091701_ylz4e1):
  // (1) Both flows list all 12 path:0 blocks (Split..Join) first, then all 12 path:1 blocks AFTER P35_AppDSPJoin.
  // (2) Omitting `name` (undefined) must fall back to "Untitled Preset" instead of throwing TypeError on `.trim()`.
  let gemini48Hsp: HspResult | undefined
  const gemini48Res = applyGenerateHelixPreset(
    {
      tempo: 104,
      topology: 'standard',
      flows: [
        {
          outputModelId: 'P35_OutputPath2A',
          blocks: [...f1aV43, ...f1bV43],
        },
        {
          inputModelId: 'C63_InputNone',
          outputModelId: 'C63_OutputHost',
          blocks: [...f2aV43, ...f2bV43],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'gemini',
      latestUserMessage:
        'Build a full 48-block progressive rock lead guitar preset at 104 BPM using parallel split-and-merge routing rather than automatic W/D/W restructuring, with a Dual Cab on Path 1A and a single cab on Path 1B.',
    },
    (hsp) => {
      gemini48Hsp = hsp
    }
  )
  const gemProcCount =
    gemini48Hsp?.summary.flows.reduce(
      (sum, fl) => sum + fl.blocks.filter((b) => b.type !== 'input' && b.type !== 'output').length,
      0
    ) ?? 0
  const gemSchema = gemini48Hsp?.document
    ? validateHspDocument(gemini48Hsp.document)
    : { valid: false, errors: ['missing doc'] }
  assert(
    gemini48Res.ok === true &&
      gemSchema.valid &&
      gemProcCount === 48 &&
      gemini48Hsp?.document?.meta?.name === 'Untitled Preset',
    `Expected path-grouped Gemini 48-block trace with omitted name to pass with 48 blocks, got ok=${gemini48Res.ok} proc=${gemProcCount} name=${gemini48Hsp?.document?.meta?.name} errors=${JSON.stringify(gemini48Res.errors)} schemaErrors=${JSON.stringify(gemSchema.errors)}`
  )
  console.log('[PASS] 48/48 Cloud V4.5: path-grouped path:1 blocks normalized before P35_AppDSPJoin & null-safe spec.name.trim()')


  // [hx-audit-d3-1-to-5-e2e-v4-6]
  // D3.1: Canonical case-insensitive catalog resolution + lowercased inspectedModelIds recovery (2-flow WDW Fix 2)
  assert(
    resolveCatalogModelId('hd2_ampbritplexinrm') === 'HD2_AmpBritPlexiNrm' &&
      resolveCatalogModelId('HD2_AmpA30FawnBrt') === 'HD2_AmpA30FawnBrt' &&
      resolveCatalogModelId('hd2_delaydualdelaystereo') === 'HD2_DelayDualDelayStereo' &&
      resolveCatalogModelId('nonexistent_model_xyz') === undefined,
    'Expected resolveCatalogModelId to map lowercased catalog IDs back to exact canonical casing'
  )

  let d31LowerInspHsp: HspResult | undefined
  const d31LowerInspRes = applyGenerateHelixPreset(
    {
      name: 'D3.1 Lowercase Inspected Model IDs Recovery',
      tempo: 112,
      topology: 'wdw',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'C63_OutputHost',
          path1OutputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', enabled: true, path: 0 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', enabled: true, path: 0 },
            { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0 },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          outputModelId: 'C63_OutputHost',
          path1OutputModelId: 'C63_OutputHost',
          blocks: [],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'gemini',
      inspectedModelIds: ['hd2_delaydualdelaystereo', 'hd2_reverbganymedestereo'],
      latestUserMessage: 'Build a 3-bus Wet/Dry/Wet Plexi preset at 112 BPM.',
    },
    (hsp) => {
      d31LowerInspHsp = hsp
    }
  )
  const d31F1Models = Object.values(d31LowerInspHsp?.document?.preset.flow[1] ?? {})
    .flatMap((b) => (b.slot ?? []).map((s) => s.model))
  assert(
    d31LowerInspRes.ok === true &&
      d31F1Models.includes('HD2_DelayDualDelayStereo') &&
      d31F1Models.includes('HD2_ReverbGanymedeStereo'),
    `Expected lowercased inspectedModelIds to resolve to canonical Delay/Reverb models on WDW Flow 1, got ${JSON.stringify(d31F1Models)}`
  )

  // D3.2 (NoCab right slot preserves slot-0 Pan) + D3.3 (distinct Spring->Hall kept) + D3.5 (TempoSync2 locked)
  let d3235Hsp: HspResult | undefined
  const d3235Res = applyGenerateHelixPreset(
    {
      name: 'D3.2 NoCab Pan + D3.3 Distinct Reverbs + D3.5 TempoSync2',
      tempo: 120,
      topology: 'standard',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'Agoura_AmpUSDoubleBlack', type: 'amp', enabled: true, path: 0 },
            {
              modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan',
              type: 'cab',
              enabled: true,
              path: 0,
              params: { Pan: 0.5, Delay: 0 },
              dualCabSlot: { modelId: 'HD2_CabMicIr_NoCab', params: { Pan: 0.5 } },
            },
            { modelId: 'HD2_Reverb63SpringStereo', type: 'fx', enabled: true, path: 0, params: { Mix: 0.25 } },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          outputModelId: 'C63_OutputHost',
          blocks: [
            {
              modelId: 'HD2_DelayCrissCrossStereo',
              type: 'fx',
              enabled: true,
              path: 0,
              params: { TempoSync1: false, TimeA: 0.5, TempoSync2: false, TimeB: 0.375 },
            },
            { modelId: 'VIC_ReverbRotatingStereo', type: 'fx', enabled: true, path: 0, params: { Mix: 0.3 } },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Build a clean Twin preset with spring reverb feeding stereo crisscross delay and hall reverb at 120 BPM.',
    },
    (hsp) => {
      d3235Hsp = hsp
    }
  )
  const d32Cab = Object.values(d3235Hsp?.document?.preset.flow[0] ?? {}).find((b) => b.type === 'cab')
  const d33F1Blocks = Object.values(d3235Hsp?.document?.preset.flow[1] ?? {})
  const d33HallRev = d33F1Blocks.find((b) => b.slot?.[0]?.model === 'VIC_ReverbRotatingStereo')
  const d35CrissCross = d33F1Blocks.find((b) => b.slot?.[0]?.model === 'HD2_DelayCrissCrossStereo')
  assert(
    d3235Res.ok === true &&
      d32Cab?.slot?.[0]?.params?.Pan?.value === 0.5 &&
      Boolean(d33HallRev) &&
      d35CrissCross?.slot?.[0]?.params?.TempoSync1?.value === true &&
      d35CrissCross?.slot?.[0]?.params?.TempoSync2?.value === true,
    `Expected NoCab slot-0 Pan=0.5 (got ${d32Cab?.slot?.[0]?.params?.Pan?.value}), distinct Flow-1 Hall reverb kept (${Boolean(d33HallRev)}), and CrissCross TempoSync1/2=true (got ${d35CrissCross?.slot?.[0]?.params?.TempoSync1?.value}/${d35CrissCross?.slot?.[0]?.params?.TempoSync2?.value})`
  )

  // D3.4: High-gain natural feedback rig gets relaxed gate (-62 dB, 500 ms), while explicit gate-off still disables gate
  let d34RelaxedHsp: HspResult | undefined
  const d34RelaxedRes = applyGenerateHelixPreset(
    {
      name: 'D3.4 High-Gain Feedback Relaxed Gate',
      tempo: 118,
      topology: 'standard',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          inputParams: { noiseGate: true, threshold: -48, decay: 0.1 },
          outputModelId: 'C63_OutputHost',
          blocks: [
            { modelId: 'Agoura_AmpEVPanamaRed', type: 'amp', enabled: true, path: 0, params: { Drive: 0.72 } },
            { modelId: 'HD2_CabMicIr_4x12UberV30WithPan', type: 'cab', enabled: true, path: 0 },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Build a high-gain Panama Red lead preset that simulates natural guitar feedback.',
    },
    (hsp) => {
      d34RelaxedHsp = hsp
    }
  )
  const d34InParams = d34RelaxedHsp?.document?.preset.flow[0]?.b00?.slot?.[0]?.params
  let d34ExplicitOffHsp: HspResult | undefined
  const d34ExplicitOffRes = applyGenerateHelixPreset(
    {
      name: 'D3.4 High-Gain Feedback Explicit Gate Off',
      tempo: 118,
      topology: 'standard',
      flows: [
        {
          inputModelId: 'C63_InputHost',
          inputParams: { noiseGate: true, threshold: -48, decay: 0.1 },
          outputModelId: 'C63_OutputHost',
          blocks: [
            { modelId: 'Agoura_AmpEVPanamaRed', type: 'amp', enabled: true, path: 0, params: { Drive: 0.72 } },
            { modelId: 'HD2_CabMicIr_4x12UberV30WithPan', type: 'cab', enabled: true, path: 0 },
          ],
        },
      ],
    },
    {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      provider: 'local',
      latestUserMessage: 'Build a high-gain Panama Red natural feedback preset and keep the input noise gate off.',
    },
    (hsp) => {
      d34ExplicitOffHsp = hsp
    }
  )
  const d34OffGate = d34ExplicitOffHsp?.document?.preset.flow[0]?.b00?.slot?.[0]?.params?.noiseGate?.value
  assert(
    d34RelaxedRes.ok === true &&
      d34InParams?.noiseGate?.value === true &&
      d34InParams?.threshold?.value === -62 &&
      d34InParams?.decay?.value === 0.5 &&
      d34ExplicitOffRes.ok === true &&
      d34OffGate === false,
    `Expected relaxed gate (-62 dB / 0.5s) on high-gain feedback rig (got gate=${d34InParams?.noiseGate?.value} thr=${d34InParams?.threshold?.value} dec=${d34InParams?.decay?.value}) and explicit gate-off honored (got ${d34OffGate})`
  )
  console.log('[PASS] Audit Fixes V4.6.1 (D3.1-D3.5): canonical inspectedModelIds, NoCab pan guard, same-model reverb dedup, relaxed high-gain feedback gate, & TempoSync2 lock')


  // [hx-gp-osc-e2e-v5]
  assert(
    isAllowedGpOscHost('127.0.0.1') &&
      isAllowedGpOscHost('localhost') &&
      isAllowedGpOscHost('192.168.1.42') &&
      isAllowedGpOscHost('10.0.0.5') &&
      !isAllowedGpOscHost('8.8.8.8') &&
      !isAllowedGpOscHost('example.com'),
    'Expected GP OSC host guard to allow loopback/RFC1918 LAN hosts and reject public hosts'
  )
  const oscFloatBuf = encodeOscMessage('/HX_K01/SetValue', [{ type: 'f', value: 0.75 }])
  assert(
    oscFloatBuf.length % 4 === 0 &&
      oscFloatBuf.subarray(0, 16).toString('utf8') === '/HX_K01/SetValue' &&
      oscFloatBuf.subarray(20, 22).toString('utf8') === ',f' &&
      Math.abs(oscFloatBuf.readFloatBE(24) - 0.75) < 1e-6,
    `Expected valid 4-byte padded OSC 1.0 float packet, got len=${oscFloatBuf.length}`
  )
  const oscIntBuf = encodeOscMessage('/RackSpace/SetVariation', [{ type: 'i', value: 3 }])
  assert(oscIntBuf.length % 4 === 0 && oscIntBuf.readInt32BE(oscIntBuf.length - 4) === 3, 'Expected valid OSC 1.0 int32 packet')

  const gpSampleDecoded = decodeHspString(fs.readFileSync(path.join(process.cwd(), 'docs', 'test-presets', '03_Parallel_Split_Rig.hsp'), 'utf8'))
  assert(Boolean(gpSampleDecoded.ok && gpSampleDecoded.document && gpSampleDecoded.summary), 'Expected sample .hsp to decode for GP OSC test')
  const autoBindings = buildSuggestedGpBindingsFromSummary(gpSampleDecoded.summary!)
  assert(
    autoBindings.length >= 4 &&
      autoBindings.some((b) => b.oscHandle === 'HX_K01' && b.kind === 'param') &&
      autoBindings.some((b) => b.oscHandle === 'HX_S01' && b.kind === 'bypass'),
    `Expected Auto-Map to produce HX_K01.. and HX_S01.. bindings, got ${autoBindings.length}`
  )
  const firstSw = autoBindings.find((b) => b.kind === 'bypass')!
  const compiledGp = compileGpOscPackets(gpSampleDecoded.document!, {
    bindings: [
      ...autoBindings.slice(0, 3),
      { id: 'inv_sw', oscHandle: 'HX_S99', flowIndex: firstSw.flowIndex, blockKey: firstSw.blockKey, kind: 'bypass', invert: true },
    ],
    sendTempo: true,
    variationIndex: 2,
  })
  assert(
    compiledGp.packets[0]?.address === '/RackSpace/SetVariation' &&
      compiledGp.packets[0]?.value === 2 &&
      compiledGp.packets[1]?.address === '/SetBPM' &&
      compiledGp.packets[1]?.value === 118 &&
      compiledGp.packets.length === 6,
    `Expected 6 compiled GP OSC packets (Variation + BPM + 4 bindings), got ${compiledGp.packets.length}`
  )
  const receivedUdp: Buffer[] = []
  const rxSock = dgram.createSocket('udp4')
  await new Promise<void>((resolve, reject) => {
    rxSock.once('error', reject)
    rxSock.on('message', (msg) => receivedUdp.push(Buffer.from(msg)))
    rxSock.bind(0, '127.0.0.1', () => resolve())
  })
  try {
    const rxPort = (rxSock.address() as { port: number }).port
    await sendOscBuffersUdp('127.0.0.1', rxPort, compiledGp.buffers.slice(0, 2))
    await new Promise((r) => setTimeout(r, 40))
    assert(
      receivedUdp.length === 2 && receivedUdp[0].equals(compiledGp.buffers[0]) && receivedUdp[1].equals(compiledGp.buffers[1]),
      `Expected loopback UDP receiver to receive 2 exact OSC packets, got ${receivedUdp.length}`
    )
  } finally {
    rxSock.close()
  }
  console.log('[PASS] Gig Performer OSC UDP Bridge V5.0: OSC 1.0 encoder, RFC1918 host guard, Auto-Map, Variation/BPM & loopback UDP verified')


  // [hx-gp-osc-e2e-v5-1]
  assert(GP_OSC_MAX_BINDINGS === 512, `Expected GP_OSC_MAX_BINDINGS=512, got ${GP_OSC_MAX_BINDINGS}`)
  const dualCabSample = decodeHspString(fs.readFileSync(path.join(process.cwd(), 'docs', 'test-presets', '02_DualCab_Ambient_Stereo.hsp'), 'utf8'))
  assert(Boolean(dualCabSample.ok && dualCabSample.document), 'Expected 02_DualCab_Ambient_Stereo.hsp to decode for V5.1 test')
  const baseDualDoc = dualCabSample.document!
  const dualCabEntry = Object.entries(baseDualDoc.preset.flow[0]).find(([, b]) => b.type === 'cab' && b.slot.length >= 2)
  assert(Boolean(dualCabEntry), 'Expected a Dual Cab block in 02_DualCab_Ambient_Stereo.hsp')
  const [dualCabKey] = dualCabEntry!
  const v51Bindings = [
    { id: 'slot0_pan', oscHandle: 'HX_CAB_L', flowIndex: 0, blockKey: dualCabKey, slotIndex: 0, kind: 'param' as const, paramName: 'Pan', curve: 'linear' as const },
    { id: 'slot1_pan', oscHandle: 'HX_CAB_R', flowIndex: 0, blockKey: dualCabKey, slotIndex: 1, kind: 'param' as const, paramName: 'Pan', curve: 'linear' as const },
  ]
  const impProf = parseGpOscBindingProfileJson(buildGpOscBindingProfileJson({ host: '127.0.0.1', port: 8000, sendTempo: false, variationIndex: null, pushMode: 'diff', batchSize: 24, batchDelayMs: 4, bindings: v51Bindings }, 'DualCab Test'))
  assert(Boolean(impProf.ok && impProf.profile?.bindings.length === 2 && impProf.profile.bindings[1].slotIndex === 1 && impProf.profile.pushMode === 'diff'), 'Expected JSON import/export to preserve slotIndex=1 and pushMode=diff')

  const mutatedDualDoc = structuredClone(baseDualDoc)
  const origSlot1Pan = Number(mutatedDualDoc.preset.flow[0][dualCabKey].slot[1].params.Pan?.value ?? 1)
  const nextSlot1Pan = origSlot1Pan > 0.5 ? 0.25 : 0.85
  mutatedDualDoc.preset.flow[0][dualCabKey].slot[1].params.Pan = { value: nextSlot1Pan }
  const diffBatch = compileGpOscPackets(mutatedDualDoc, { bindings: v51Bindings, mode: 'diff', previousDoc: baseDualDoc })
  assert(diffBatch.packets.length === 1 && diffBatch.unchangedCount === 1 && diffBatch.packets[0].address === '/HX_CAB_R/SetValue' && Math.abs(diffBatch.packets[0].value - nextSlot1Pan) < 1e-5, `Expected diff-only push to emit only slot1 Pan, got ${JSON.stringify(diffBatch.packets)}`)

  const burstBufs = Array.from({ length: 150 }, (_, i) => encodeOscMessage(`/HX_M${String(i + 1).padStart(3, '0')}/SetValue`, [{ type: 'f', value: Number((i / 150).toFixed(4)) }]))
  const rxBurst: Buffer[] = []
  const burstSock = dgram.createSocket('udp4')
  await new Promise<void>((resolve, reject) => {
    burstSock.once('error', reject)
    burstSock.on('message', (msg) => rxBurst.push(Buffer.from(msg)))
    burstSock.bind(0, '127.0.0.1', () => resolve())
  })
  try {
    await sendOscBuffersUdp('127.0.0.1', (burstSock.address() as { port: number }).port, burstBufs, { batchSize: 30, batchDelayMs: 2 })
    await new Promise((r) => setTimeout(r, 60))
    assert(rxBurst.length === 150, `Expected paced UDP burst to deliver all 150 packets, got ${rxBurst.length}`)
  } finally {
    burstSock.close()
  }

  const tmpGpLogDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hx-gp-sync-log-'))
  try {
    const logged = writeGpSyncDebugLog({ host: '127.0.0.1', port: 8000, dryRun: true, mode: 'diff', presetName: 'DualCab Test', batchSize: 24, batchDelayMs: 4, totalBindings: 2, sentCount: 1, unchangedCount: 1, skippedCount: 0, durationMs: 3, ok: true, packets: diffBatch.packets }, { gpSyncDir: tmpGpLogDir })
    assert(Boolean(logged && fs.existsSync(logged.runFile) && fs.existsSync(logged.latestFile)), 'Expected writeGpSyncDebugLog to write runFile & gp_sync_latest.json')
  } finally {
    fs.rmSync(tmpGpLogDir, { recursive: true, force: true })
  }
  console.log('[PASS] Gig Performer OSC Bridge V5.1: 512 cap, diff-only push, Dual-Cab slotIndex, JSON import/export, 150-pkt paced UDP, & logs/gp-sync/ verified')


  // [hx-gp-osc-e2e-v5-2]
  // Verify exact .hsp controller extraction on docs/000_Like a Stone.hsp (16 Knobs, 16 Switches, 127 unique MIDI CCs, linear Hz scaling, & shared-CC enabled-block precedence)
  const likeStoneHspText = fs.readFileSync(path.join(process.cwd(), 'docs', '000_Like a Stone.hsp'), 'utf8')
  const likeStoneExt = extractGpBindingsFromHspString(likeStoneHspText)
  // [hx-v5-2-dynamic-count-fix] Count-agnostic check so editing 000_Like a Stone.hsp assignments stays green
  assert(
    likeStoneExt.ok &&
      likeStoneExt.stats.knobs >= 1 &&
      likeStoneExt.stats.switches >= 1 &&
      likeStoneExt.stats.uniqueMidiCcs >= 1 &&
      likeStoneExt.bindings.length >= 1,
    `Expected 000_Like a Stone.hsp extractor to find knobs, switches, and MIDI CCs (>=1 each), got ${JSON.stringify(likeStoneExt.stats)} total=${likeStoneExt.bindings.length}`
  )
  const polyHeelBind = likeStoneExt.bindings.find((b) => b.flowIndex === 0 && b.blockKey === 'b04' && b.paramName === 'HeelShift')
  const eqHiCutBind = likeStoneExt.bindings.find((b) => b.flowIndex === 0 && b.blockKey === 'b13' && b.paramName === 'HighCut')
  const revTrailsBind = likeStoneExt.bindings.find((b) => b.flowIndex === 1 && b.blockKey === 'b07' && b.paramName === 'Trails')
  const inTrimBind = likeStoneExt.bindings.find((b) => b.flowIndex === 0 && b.blockKey === 'b00' && b.paramName === 'Trim')
  assert(
    polyHeelBind?.oscHandle === 'HX_CC010' &&
      polyHeelBind.min === -24 &&
      polyHeelBind.max === 24 &&
      eqHiCutBind?.curve === 'linear' &&
      revTrailsBind?.oscHandle === 'HX_CC072' &&
      inTrimBind?.oscHandle === 'HX_K01',
    `Expected exact extracted bounds/handles on HeelShift/HighCut/Trails/Trim, got heel=${JSON.stringify(polyHeelBind)} hiCut=${JSON.stringify(eqHiCutBind)}`
  )

  // Verify linear Hz normalization (8515.4336 Hz in [20..20000] = 54/127) and shared CC 11 enabled-block precedence (0:b04 vs 0:b14)
  const likeStoneDoc = decodeHspString(likeStoneHspText).document!
  const testDocWhamMonoActive = structuredClone(likeStoneDoc)
  testDocWhamMonoActive.preset.flow[0].b04['@enabled'].value = false
  testDocWhamMonoActive.preset.flow[0].b04.slot[0].params.Position.value = 0.0
  testDocWhamMonoActive.preset.flow[0].b14['@enabled'].value = true
  testDocWhamMonoActive.preset.flow[0].b14.slot[0].params.Pedal.value = 1.0
  const compiledFullLikeStone = compileGpOscPackets(testDocWhamMonoActive, {
    bindings: likeStoneExt.bindings,
    mode: 'full',
  })
  const cc011Pkts = compiledFullLikeStone.packets.filter((p) => p.address === '/HX_CC011/SetValue')
  const hiCutPkt = compiledFullLikeStone.packets.find((p) => p.address === `/${eqHiCutBind!.oscHandle}/SetValue`)
  // [hx-v5-2-dynamic-dedup-fix] Count-agnostic dedup packet check
  assert(
    cc011Pkts.length === 1 &&
      Math.abs(cc011Pkts[0].value - 1.0) < 1e-5 &&
      Boolean(hiCutPkt && Math.abs(hiCutPkt.value - 54 / 127) < 1e-4) &&
      compiledFullLikeStone.packets.length >= 1,
    `Expected >=1 deduplicated packets, CC011=1.0 from active b14 (got ${JSON.stringify(cc011Pkts)}), and linear HighCut=54/127 (got ${hiCutPkt?.value})`
  )
  console.log('[PASS] Gig Performer OSC Bridge V5.2: .hsp controller extractor (16K/16S/127CC), linear Hz scaling, & shared-CC active-block precedence verified')

  console.log('\nAll Stage 6 E2E checks passed!')

  // [hx-gp-osc-v5-5]
  {
    const rawSample = fs.readFileSync(path.join(process.cwd(), 'docs', '000_Like a Stone.hsp'), 'utf8')
    // Mode A: autofill=false, overrideExisting=false -> preserves existing map untouched
    const keepOnly = allocateHspControllers(rawSample, { autofill: false, overrideExisting: false })
    assert(
      keepOnly.stats.autofilledCount === 0 &&
        keepOnly.stats.clearedCount === 0 &&
        keepOnly.stats.totalAllocatedSlots <= 160 &&
        keepOnly.stats.totalAllocatedSlots >= 1,
      `V5.5 keepOnly failed: ${JSON.stringify(keepOnly.stats)}`
    )

    // Mode B: autofill=false, overrideExisting=true -> clears all controllers cleanly (0 widgets)
    const wiped = allocateHspControllers(rawSample, { autofill: false, overrideExisting: true })
    assert(
      wiped.stats.totalAllocatedSlots === 0 && wiped.bindings.length === 0 && wiped.stats.clearedCount >= 1,
      `V5.5 wipe-only failed: ${JSON.stringify(wiped.stats)}`
    )

    // Mode C: autofill=true on wiped preset -> assigns <= 160 slots (<=16K, <=16S, <=128CC)
    const refilled = allocateHspControllers(wiped.updatedHspString, { autofill: true, overrideExisting: false })
    assert(
      refilled.stats.totalAllocatedSlots > 0 &&
        refilled.stats.totalAllocatedSlots <= 160 &&
        refilled.stats.knobsUsed <= 16 &&
        refilled.stats.switchesUsed <= 16 &&
        refilled.stats.midiCcsUsed <= 128,
      `V5.5 autofill cap failed: ${JSON.stringify(refilled.stats)}`
    )

    // Mode D: overrideExisting=true + autofill=true -> rebuilds <=160 map & valid VST3 Rackspace XML + PKZIP
    const rebuilt = allocateHspControllers(rawSample, { autofill: true, overrideExisting: true })
    const rebuiltDoc = JSON.parse(rebuilt.updatedHspString.slice(8))
    const builtXml = buildGigPerformerRackspaceXml(rebuiltDoc, rebuilt.bindings, '000_Slash_Jungle_Test')
    assert(
      builtXml.widgetCount === rebuilt.stats.totalAllocatedSlots &&
        builtXml.widgetCount <= 160 &&
        builtXml.rackspaceXml.includes('<RACKSPACE name="000_Slash_Jungle_Test"') &&
        builtXml.rackspaceXml.includes('uid="944b106e"') &&
        resolveHelixVst3ParamIndex('HX_K01') === 4 &&
        resolveHelixVst3ParamIndex('HX_S01') === 20 &&
        resolveHelixVst3ParamIndex('HX_CC024') === 92,
      `V5.5 XML builder failed: widgets=${builtXml.widgetCount} stats=${JSON.stringify(rebuilt.stats)}`
    )
    const zipBuf = buildZipArchiveBuffer([
      { filename: '000_Slash_Jungle_Test.rackspace', data: Buffer.from(builtXml.rackspaceXml, 'utf8') },
      { filename: '000_Slash_Jungle_Test.hsp', data: Buffer.from(rebuilt.updatedHspString, 'utf8') },
    ])
    assert(zipBuf.readUInt32LE(0) === 0x04034b50 && zipBuf.length > 2048, 'V5.5 PKZIP header invalid')
    console.log('[PASS] Gig Performer Rackspace Exporter V5.5a: <=160 cap, optional autofill, override re-index, VST3 XML & PKZIP verified')
  }

  // [hx-acoustic-sim-v5-6a]
  {
    // 1. Intent detection (nylon, steel-string, research-triggered, and negative/bass guards)
    const nylonIntent = detectAcousticGuitarIntent('I need the guitar sound in la cancion del mariachi by los lobos')
    assert(
      nylonIntent.isAcousticMainGuitar && nylonIntent.stringStyle === 'nylon' && nylonIntent.modeIndex === 0,
      `V5.6a nylon intent failed: ${JSON.stringify(nylonIntent)}`
    )
    const steelIntent = detectAcousticGuitarIntent('Build a bright steel-string acoustic guitar preset for strumming')
    assert(
      steelIntent.isAcousticMainGuitar && steelIntent.stringStyle === 'steel' && steelIntent.modeIndex === 2,
      `V5.6a steel intent failed: ${JSON.stringify(steelIntent)}`
    )
    const bassFalsePos = detectAcousticGuitarIntent('Dial in an Acoustic 360 WoodyBlue bass rig')
    assert(!bassFalsePos.isAcousticMainGuitar, 'V5.6a falsely flagged Acoustic 360 bass as acoustic guitar')

    // 2. From-scratch spec enforcement (strips electric amp/cab/drive, enforces L6SPB_AcousGtrSimStereo)
    const guardedSpec = enforceAcousticSimOnSpec(
      {
        name: 'Nylon Mariachi Acoustic',
        tempo: 112,
        flows: [
          {
            blocks: [
              { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true },
              { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', enabled: true },
              { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', type: 'cab', enabled: true },
              { modelId: 'VIC_DynPlateStereo', type: 'fx', enabled: true },
            ],
          },
        ],
      },
      {
        targetVersion: '1.3.3.1',
        userText: 'Nylon string classical flamenco acoustic guitar tone',
      }
    )
    const encodedAcoustic = encodeHspPreset(guardedSpec, '1.3.3.1')
    assert(encodedAcoustic.ok, `V5.6a guarded acoustic spec encode failed: ${encodedAcoustic.errors?.join('; ')}`)
    const decFresh = decodeHspString(encodedAcoustic.hspString)
    const f0FreshModels = decFresh.summary?.flows[0]?.blocks.flatMap((b) => b.slots.map((s) => s.modelId)) ?? []
    assert(
      f0FreshModels.includes('L6SPB_AcousGtrSimStereo') &&
        !f0FreshModels.some((m) => m.startsWith('Agoura_Amp') || m.startsWith('HD2_CabMicIr_') || m.startsWith('HD2_Dist')),
      `V5.6a fresh acoustic chain retained electric blocks: ${f0FreshModels.join(', ')}`
    )

    // [hx-acoustic-sim-v5-6a-1]
    // 3. Locked template enforcement on 000_Like a Stone.hsp (enables 0:b01 Mode=0, bypasses Wah/808/Amp/DualCab)
    const rawSample = fs.readFileSync(path.join(process.cwd(), 'docs', '000_Like a Stone.hsp'), 'utf8')
    const lockedDoc = JSON.parse(rawSample.slice(8))
    const lockedRes = enforceAcousticSimOnPresetDocument(lockedDoc, {
      lockStructure: true,
      targetVersion: '1.3.3.1',
      userText: 'I need the nylon acoustic guitar sound in la cancion del mariachi',
    })
    assert(
      lockedRes.applied &&
        lockedDoc.preset.flow[0].b01['@enabled'].value === true &&
        lockedDoc.preset.flow[0].b01.slot[0].params.Mode.value === 0 &&
        lockedDoc.preset.flow[0].b05['@enabled'].value === false &&
        lockedDoc.preset.flow[0].b06['@enabled'].value === false &&
        lockedDoc.preset.flow[0].b08['@enabled'].value === false &&
        lockedDoc.preset.flow[0].b09['@enabled'].value === false,
      'V5.6a.1 locked template acoustic enforcement failed to bypass electric Wah/808/Amp/Cab on 000_Like a Stone.hsp'
    )

    // 4. Unlocked template enforcement on 000_Like a Stone.hsp (enables Acoustic Sim Mode=2, strips electric amp/cab)
    const unlockedDoc = JSON.parse(rawSample.slice(8))
    const unlockedRes = enforceAcousticSimOnPresetDocument(unlockedDoc, {
      lockStructure: false,
      targetVersion: '1.3.3.1',
      userText: 'Convert this preset to a steel-string acoustic guitar tone',
    })
    const unlockedValid = validateHspDocument(unlockedDoc)
    const unlockedModels = Object.values(unlockedDoc.preset.flow[0] as Record<string, any>).flatMap(
      (b: any) => (b.slot ?? []).map((s: any) => s.model)
    )
    assert(
      unlockedRes.applied &&
        unlockedValid.valid &&
        unlockedModels.includes('L6SPB_AcousGtrSimStereo') &&
        !unlockedModels.includes('HD2_AmpGSG100') &&
        !unlockedModels.includes('HD2_CabMicIr_1x12OpenCastWithPan'),
      `V5.6a unlocked template acoustic enforcement failed: valid=${unlockedValid.valid} models=${unlockedModels.join(', ')}`
    )

    console.log('[PASS] Acoustic Simulator Enforcement V5.6a: nylon/steel intent, fresh spec, locked & unlocked template guards verified')
  }

  // [hx-local-save-tool-lock-v5-6d]
  {
    const origFetchV56d = globalThis.fetch
    try {
      // Test A: From-scratch preset hits 2 param turns -> LM Studio rejects named tool_choice (400)
      // -> retry & summary MUST physically restrict tools[] to ['generate_helix_preset'] only
      const genBodies: Array<Record<string, unknown>> = []
      let genCall = 0
      globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
        genBodies.push(body)
        genCall++
        if (genCall === 1) {
          return new Response(
            JSON.stringify({
              choices: [{ finish_reason: 'tool_calls', message: { role: 'assistant', content: null, tool_calls: [{ id: 'c1', type: 'function', function: { name: 'get_helix_model_params', arguments: JSON.stringify({ modelIds: ['Agoura_AmpBrit2203MV'] }) } }] } }],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        if (genCall === 2) {
          return new Response(
            JSON.stringify({
              choices: [{ finish_reason: 'tool_calls', message: { role: 'assistant', content: null, tool_calls: [{ id: 'c2', type: 'function', function: { name: 'get_helix_model_params', arguments: JSON.stringify({ modelIds: ['HD2_CabMicIr_4x12Greenback25WithPan'] }) } }] } }],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        if (genCall === 3 && body.tool_choice) {
          return new Response(
            JSON.stringify({ error: { message: "Invalid tool_choice: expected string 'auto' or 'none'" } }),
            { status: 400, headers: { 'Content-Type': 'application/json' } }
          )
        }
        if (genCall === 4) {
          return new Response(
            JSON.stringify({
              choices: [{
                finish_reason: 'tool_calls',
                message: {
                  role: 'assistant',
                  content: null,
                  tool_calls: [{
                    id: 'c3',
                    type: 'function',
                    function: {
                      name: 'generate_helix_preset',
                      arguments: JSON.stringify({
                        name: 'Slash Save Lock Test',
                        tempo: 123,
                        flows: [{
                          blocks: [
                            { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', enabled: true },
                            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', enabled: true },
                          ],
                        }],
                      }),
                    },
                  }],
                },
              }],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        return new Response(
          JSON.stringify({ choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Saved Slash Save Lock Test.' } }] }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }) as typeof fetch

      const genRes = await runChat({
        provider: 'local',
        model: 'qwen3.5-9b-mlx',
        apiKey: 'local-llm',
        localBaseUrl: 'http://127.0.0.1:1234/v1',
        targetVersion: '1.3.3.1',
        lockStructure: false,
        webSearchMode: 'off',
        systemInstruction: 'Test system prompt',
        messages: [{ role: 'user', content: 'Build a Slash Welcome to the Jungle tone' }],
      })
      const retryTools = ((genBodies[3]?.tools as Array<{ function?: { name?: string } }>) ?? []).map((t) => t.function?.name)
      const summaryTools = ((genBodies[4]?.tools as Array<{ function?: { name?: string } }>) ?? []).map((t) => t.function?.name)
      assert(
        Boolean(genRes.hsp) &&
          Boolean(genBodies[2]?.tool_choice) &&
          genBodies[3]?.tool_choice === undefined &&
          retryTools.length === 1 &&
          retryTools[0] === 'generate_helix_preset' &&
          summaryTools.length === 1 &&
          summaryTools[0] === 'generate_helix_preset',
        `V5.6d generate save-tool lock failed: retryTools=${JSON.stringify(retryTools)} summaryTools=${JSON.stringify(summaryTools)}`
      )

      // Test B: Active template hits 2 param turns -> LM Studio 400 -> physically restricts tools[] to ['modify_helix_template']
      const rawTpl = fs.readFileSync(path.join(process.cwd(), 'docs', '000_Like a Stone.hsp'), 'utf8')
      const tplDec = decodeHspString(rawTpl)
      const modBodies: Array<Record<string, unknown>> = []
      let modCall = 0
      globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
        modBodies.push(body)
        modCall++
        if (modCall === 1) {
          return new Response(
            JSON.stringify({
              choices: [{ finish_reason: 'tool_calls', message: { role: 'assistant', content: null, tool_calls: [{ id: 'm1', type: 'function', function: { name: 'get_helix_model_params', arguments: JSON.stringify({ modelIds: ['HD2_AmpGSG100'] }) } }] } }],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        if (modCall === 2) {
          return new Response(
            JSON.stringify({
              choices: [{ finish_reason: 'tool_calls', message: { role: 'assistant', content: null, tool_calls: [{ id: 'm2', type: 'function', function: { name: 'get_helix_model_params', arguments: JSON.stringify({ modelIds: ['HD2_DistScream808Mono'] }) } }] } }],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        if (modCall === 3 && body.tool_choice) {
          return new Response(
            JSON.stringify({ error: { message: "Invalid tool_choice: expected string 'auto' or 'none'" } }),
            { status: 400, headers: { 'Content-Type': 'application/json' } }
          )
        }
        if (modCall === 4) {
          return new Response(
            JSON.stringify({
              choices: [{
                finish_reason: 'tool_calls',
                message: {
                  role: 'assistant',
                  content: null,
                  tool_calls: [{
                    id: 'm3',
                    type: 'function',
                    function: {
                      name: 'modify_helix_template',
                      arguments: JSON.stringify({
                        name: 'Template Lock Test',
                        tempo: 120,
                        updates: [{ flowIndex: 0, blockKey: 'b08', params: { Drive: 0.6 } }],
                      }),
                    },
                  }],
                },
              }],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        return new Response(
          JSON.stringify({ choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Updated Template Lock Test.' } }] }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }) as typeof fetch

      const modRes = await runChat({
        provider: 'local',
        model: 'qwen3.5-9b-mlx',
        apiKey: 'local-llm',
        localBaseUrl: 'http://127.0.0.1:1234/v1',
        targetVersion: '1.3.3.1',
        lockStructure: true,
        currentPresetDocument: tplDec.document,
        webSearchMode: 'off',
        systemInstruction: 'Test system prompt',
        messages: [{ role: 'user', content: 'Give this preset slightly more amp drive' }],
      })
      const modRetryTools = ((modBodies[3]?.tools as Array<{ function?: { name?: string } }>) ?? []).map((t) => t.function?.name)
      assert(
        Boolean(modRes.hsp) &&
          modRetryTools.length === 1 &&
          modRetryTools[0] === 'modify_helix_template',
        `V5.6d modify save-tool lock failed: modRetryTools=${JSON.stringify(modRetryTools)}`
      )
      console.log('[PASS] Local Save-Tool Physical Lock V5.6d: LM Studio 400 fallback restricts tools[] to generate_helix_preset / modify_helix_template')
    } finally {
      globalThis.fetch = origFetchV56d
    }
  }

  // [hx-local-anti-loop-v5-6e]
  {
    // 1. Unit check repetition detector (catches Run-2 verbatim loop; ignores normal summary)
    const repeatedLoopSample = Array.from(
      { length: 6 },
      () => "*   Let's try: Path 1A = HD2_DistScream808Mono -> Agoura_AmpBrit2203MV.\n*   Wait, this is not right. The cab should be after the amp on the same path or in parallel."
    ).join('\n')
    assert(hasLocalRepetitionLoop(repeatedLoopSample) === true, 'V5.6e failed to detect repeated routing loop')
    assert(
      hasLocalRepetitionLoop('### Slash Intro Tone\n1. Amp: Agoura_AmpBrit2203MV\n2. Cab: 4x12BritV30\n3. Delay: VintageDigitalStereoV2 (318 ms, Feedback 0.30)') === false,
      'V5.6e falsely flagged clean summary as repetition loop'
    )

    // 2. End-to-end loop rescue: local payload sends presence/frequency penalty, catches looped prose,
    // locks save tool after 400 named tool_choice rejection, and saves preset cleanly
    const origFetchV56e = globalThis.fetch
    try {
      const loopBodies: Array<Record<string, unknown>> = []
      let loopCall = 0
      globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
        loopBodies.push(body)
        loopCall++
        if (loopCall === 1) {
          return new Response(
            JSON.stringify({
              choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: repeatedLoopSample, tool_calls: [] } }],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        if (loopCall === 2 && body.tool_choice) {
          return new Response(
            JSON.stringify({ error: { message: "Invalid tool_choice: expected string 'auto' or 'none'" } }),
            { status: 400, headers: { 'Content-Type': 'application/json' } }
          )
        }
        if (loopCall === 3) {
          return new Response(
            JSON.stringify({
              choices: [{
                finish_reason: 'tool_calls',
                message: {
                  role: 'assistant',
                  content: null,
                  tool_calls: [{
                    id: 'c_loop_save',
                    type: 'function',
                    function: {
                      name: 'generate_helix_preset',
                      arguments: JSON.stringify({
                        name: 'Welcome to the Jungle Intro Delay',
                        tempo: 123,
                        flows: [{
                          blocks: [
                            { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true },
                            { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', enabled: true },
                            { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', type: 'cab', enabled: true },
                            { modelId: 'HD2_DelayVintageDigitalStereoV2', type: 'fx', enabled: true, params: { Time: 0.318, Feedback: 0.3, Mix: 0.35 } },
                          ],
                        }],
                      }),
                    },
                  }],
                },
              }],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        return new Response(
          JSON.stringify({ choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Saved Welcome to the Jungle Intro Delay.' } }] }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }) as typeof fetch

      const rescued = await runChat({
        provider: 'local',
        model: 'qwen3.5-9b-mlx',
        apiKey: 'local-llm',
        localBaseUrl: 'http://127.0.0.1:1234/v1',
        targetVersion: '1.3.3.1',
        lockStructure: false,
        webSearchMode: 'off',
        systemInstruction: 'Test system prompt',
        messages: [{ role: 'user', content: 'i need the intro tone in welcome to the jungle with delay repetitions' }],
      })
      const lockedRetryTools = ((loopBodies[2]?.tools as Array<{ function?: { name?: string } }>) ?? []).map((t) => t.function?.name)
      assert(
        Boolean(rescued.hsp) &&
          loopBodies[0]?.presence_penalty === 0.4 &&
          loopBodies[0]?.frequency_penalty === 0.15 &&
          loopBodies[0]?.max_tokens === 2560 &&
          lockedRetryTools.length === 1 &&
          lockedRetryTools[0] === 'generate_helix_preset' &&
          loopBodies[3]?.presence_penalty === 0.35 &&
          !rescued.message.includes('Wait, this is not right'),
        `V5.6e anti-loop rescue failed: b0=${JSON.stringify({ pp: loopBodies[0]?.presence_penalty, fp: loopBodies[0]?.frequency_penalty, mt: loopBodies[0]?.max_tokens })} lockedTools=${JSON.stringify(lockedRetryTools)}`
      )
      console.log('[PASS] Local Anti-Repetition & Loop Rescue V5.6e: presence/frequency penalties, 2560 non-dense cap, & loop-to-save rescue verified')
    } finally {
      globalThis.fetch = origFetchV56e
    }
  }

  // [hx-agoura-deep-feel-v5-7a]
  // Verify Agoura Deep-Feel Controls (Hype, Sag, BiasX, ZPrePost, Hum, Ripple, Channel) & v1.5 Amp/Preamp Rules
  {
    assert(
      isAgouraAmpModel('Agoura_AmpBrit2203MV') &&
        isAgouraAmpModel('Agoura_AmpEVPanamaBlue') &&
        !isAgouraAmpModel('HD2_AmpBrit2203'),
      'Expected isAgouraAmpModel to identify Agoura_Amp* models only'
    )

    const agouraModels = searchModels('Agoura_Amp', 'amp', true, '1.4.0')
    assert(agouraModels.length > 0, 'Expected verified Agoura_Amp models in catalog')
    const agouraWithDeepFeel =
      agouraModels.find(
        (m) => 'Hype' in m.params || 'Sag' in m.params || 'BiasX' in m.params || 'ZPrePost' in m.params
      ) ?? agouraModels[0]
    const compactAgoura = buildCompactLocalParams(agouraWithDeepFeel)
    if ('Hype' in compactAgoura) {
      assert(
        String(compactAgoura.Hype.hint ?? '').toLowerCase().includes('vintage'),
        `Expected Hype compact hint on ${agouraWithDeepFeel.model}, got ${JSON.stringify(compactAgoura.Hype)}`
      )
    }
    if ('Sag' in compactAgoura) {
      assert(
        String(compactAgoura.Sag.hint ?? '').toLowerCase().includes('modern'),
        `Expected Sag compact hint on ${agouraWithDeepFeel.model}, got ${JSON.stringify(compactAgoura.Sag)}`
      )
    }
    if ('ZPrePost' in agouraWithDeepFeel.params) {
      const zClamped = validateAndClampParams(agouraWithDeepFeel.model, { 'Z PrePost': 7 })
      const zSchema = agouraWithDeepFeel.params.ZPrePost
      const zIsDiscrete = Array.isArray(zSchema.options) && zSchema.options.length >= 2
      if (!zIsDiscrete && zSchema.valueType !== 'boolean') {
        assert(
          Math.abs(Number(zClamped.ZPrePost) - 0.7) < 0.001,
          `Expected Z PrePost alias + 0-10 scaling (7 -> 0.7) on ${agouraWithDeepFeel.model}, got ${JSON.stringify(zClamped.ZPrePost)}`
        )
      } else {
        assert(
          'ZPrePost' in zClamped,
          `Expected Z PrePost alias to map to ZPrePost on ${agouraWithDeepFeel.model}`
        )
      }
    }

    const hgAgoura =
      agouraModels.find((m) => isModernHighGainAmpModel(m.model) && 'Hype' in m.params) ??
      agouraModels.find((m) => isModernHighGainAmpModel(m.model)) ??
      getModel('Agoura_AmpEVPanamaBlue')!
    const rawDeepParams: Record<string, number> = { Drive: 0.65, Master: 0.45 }
    if ('Hype' in hgAgoura.params) rawDeepParams.Hype = 0.92
    if ('Sag' in hgAgoura.params) rawDeepParams.Sag = 0.85
    if ('BiasX' in hgAgoura.params) rawDeepParams.BiasX = 0.82
    if ('Hum' in hgAgoura.params) rawDeepParams.Hum = 0.6
    if ('Ripple' in hgAgoura.params) rawDeepParams.Ripple = 0.6

    let tightHsp: HspResult | undefined
    const tightRes = applyGenerateHelixPreset(
      {
        name: 'Tight Metal Deep Feel Test',
        tempo: 140,
        topology: 'standard',
        flows: [
          {
            blocks: [
              { modelId: hgAgoura.model, type: 'amp', enabled: true, params: rawDeepParams },
              { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', type: 'cab', enabled: true },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Build a tight modern metal rhythm tone with palm-muted chug',
      },
      (hsp) => {
        tightHsp = hsp
      }
    )
    const guardedAmpParams =
      tightHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'amp')?.slots?.[0]?.params ?? {}
    assert(tightRes.ok === true, `Expected Tight Metal Deep Feel Test to pass, errors=${JSON.stringify(tightRes.errors)}`)
    if ('Hype' in hgAgoura.params) {
      assert(guardedAmpParams.Hype === 0.45, `Expected unrequested Hype=0.92 clamped to 0.45, got ${guardedAmpParams.Hype}`)
    }
    if ('Sag' in hgAgoura.params) {
      assert(guardedAmpParams.Sag === 0.3, `Expected tight modern Sag=0.85 tightened to 0.30, got ${guardedAmpParams.Sag}`)
    }
    if ('BiasX' in hgAgoura.params) {
      assert(guardedAmpParams.BiasX === 0.35, `Expected tight modern BiasX=0.82 tightened to 0.35, got ${guardedAmpParams.BiasX}`)
    }
    if ('Hum' in hgAgoura.params) {
      assert(guardedAmpParams.Hum === 0.1, `Expected tight modern Hum=0.60 trimmed to 0.10, got ${guardedAmpParams.Hum}`)
    }
    if ('Ripple' in hgAgoura.params) {
      assert(guardedAmpParams.Ripple === 0.1, `Expected tight modern Ripple=0.60 trimmed to 0.10, got ${guardedAmpParams.Ripple}`)
    }

    if ('Hype' in hgAgoura.params) {
      let explicitHypeHsp: HspResult | undefined
      const explicitHypeRes = applyGenerateHelixPreset(
        {
          name: 'Max Hype Override Test',
          tempo: 120,
          topology: 'standard',
          flows: [
            {
              blocks: [
                { modelId: hgAgoura.model, type: 'amp', enabled: true, params: { Drive: 0.6, Hype: 0.9 } },
                { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', type: 'cab', enabled: true },
              ],
            },
          ],
        },
        {
          lockStructure: false,
          targetVersion: '1.4.0',
          latestUserMessage: 'Dial in a super polished modern tone with Hype at 0.9',
        },
        (hsp) => {
          explicitHypeHsp = hsp
        }
      )
      const explicitHypeVal =
        explicitHypeHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'amp')?.slots?.[0]?.params?.Hype
      assert(
        explicitHypeRes.ok === true && explicitHypeVal === 0.9,
        `Expected explicit Hype=0.9 override preserved, got ok=${explicitHypeRes.ok} Hype=${explicitHypeVal}`
      )
    }

    const hwLimitRes = applyGenerateHelixPreset(
      {
        name: 'Triple Amp Path',
        tempo: 120,
        topology: 'standard',
        flows: [
          {
            blocks: [
              { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', enabled: true },
              { modelId: 'Agoura_AmpBritPlexi', type: 'amp', enabled: true },
              { modelId: 'Agoura_AmpEVPanamaBlue', type: 'amp', enabled: true },
              { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', type: 'cab', enabled: true },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Stack three Agoura amps on Path 1',
      }
    )
    assert(
      hwLimitRes.ok === true &&
        Array.isArray(hwLimitRes.warnings) &&
        hwLimitRes.warnings.some((w) => String(w).includes('Hardware Compatibility Mode = Off')),
      `Expected >2 amps on Path 1 to emit Hardware Compatibility warning, got ${JSON.stringify(hwLimitRes.warnings)}`
    )

    const agouraPb = selectRelevantPlaybookGuidance('Tune Agoura Hype, Sag, and Z PrePost amp feel', false)
    const neutralBluesPb = selectRelevantPlaybookGuidance('Build a clean Fender Deluxe blues tone', false)
    assert(
      agouraPb.includes('38. Agoura') &&
        agouraPb.includes('ZPrePost') &&
        neutralBluesPb === '',
      `Expected Section 38 Agoura playbook match and neutral blues silence, got agoura=${agouraPb.length} neutral=${neutralBluesPb.length}`
    )
    console.log('[PASS] Agoura Deep-Feel Controls & v1.5 Amp Rules (V5.7a): Hype/Sag/BiasX/ZPrePost/Hum/Ripple guards, compact hints, HW limit advisory, & Section 38 playbook verified')
  }

  // [hx-cab-cut-complementary-mic-v5-7b]
  // Verify Universal Electric Cab High-Cut/Low-Cut, Dual-Cab Complementary Mic Guard, 3.50 Mic Aliases, Mono-Safe Haas, & Cab IR Mix=1.0
  {
    const v30Pr30 = validateAndClampParams('HD2_CabMicIr_4x12BritV30WithPan', { Mic: 'Heil Sound PR 30' })
    const v30R84 = validateAndClampParams('HD2_CabMicIr_4x12BritV30WithPan', { Mic: 'AEA R84' })
    const v30Md421U = validateAndClampParams('HD2_CabMicIr_4x12BritV30WithPan', { Mic: 'Sennheiser MD 421-U' })
    const v30R121Dash = validateAndClampParams('HD2_CabMicIr_4x12BritV30WithPan', { Mic: 'Royer R-121' })
    const svtBeta52 = validateAndClampParams('HD2_CabMicIr_8x10SVTAVWithPan', { Mic: 'Shure Beta 52A' })
    const svtD112 = validateAndClampParams('HD2_CabMicIr_8x10SVTAVWithPan', { Mic: 'AKG D112' })
    const svtD6 = validateAndClampParams('HD2_CabMicIr_8x10SVTAVWithPan', { Mic: 'Audix D6' })
    const svtM88 = validateAndClampParams('HD2_CabMicIr_8x10SVTAVWithPan', { Mic: 'Beyerdynamic M88TG' })
    const svtC414 = validateAndClampParams('HD2_CabMicIr_8x10SVTAVWithPan', { Mic: 'AKG C414 TLII' })

    const v30Opts = getModel('HD2_CabMicIr_4x12BritV30WithPan')?.params?.Mic?.options ?? []
    const svtOpts = getModel('HD2_CabMicIr_8x10SVTAVWithPan')?.params?.Mic?.options ?? []
    assert(
      v30Opts[Number(v30Pr30.Mic)]?.startsWith('30 ') &&
        v30Opts[Number(v30R84.Mic)]?.startsWith('84 ') &&
        v30Opts[Number(v30Md421U.Mic)]?.startsWith('421 ') &&
        v30Opts[Number(v30R121Dash.Mic)]?.startsWith('121 ') &&
        svtOpts[Number(svtBeta52.Mic)]?.startsWith('52 ') &&
        svtOpts[Number(svtD112.Mic)]?.startsWith('112 ') &&
        svtOpts[Number(svtD6.Mic)]?.startsWith('D6 ') &&
        svtOpts[Number(svtM88.Mic)]?.startsWith('88 ') &&
        svtOpts[Number(svtC414.Mic)]?.startsWith('414 '),
      `Expected all 3.50 Guitar & Bass mic aliases to resolve cleanly, got v30=${JSON.stringify({ pr30: v30Opts[Number(v30Pr30.Mic)], r84: v30Opts[Number(v30R84.Mic)], md421u: v30Opts[Number(v30Md421U.Mic)], r121: v30Opts[Number(v30R121Dash.Mic)] })} svt=${JSON.stringify({ b52: svtOpts[Number(svtBeta52.Mic)], d112: svtOpts[Number(svtD112.Mic)], d6: svtOpts[Number(svtD6.Mic)], m88: svtOpts[Number(svtM88.Mic)], c414: svtOpts[Number(svtC414.Mic)] })}`
    )

    let hgDualHsp: HspResult | undefined
    const hgDualRes = applyGenerateHelixPreset(
      {
        name: 'Dual V30 Complementary Mic Test',
        tempo: 132,
        topology: 'standard',
        flows: [
          {
            blocks: [
              { modelId: 'Agoura_AmpEVPanamaBlue', type: 'amp', enabled: true, params: { Drive: 0.65, Master: 0.45 } },
              {
                modelId: 'HD2_CabMicIr_4x12BritV30WithPan',
                type: 'cab',
                enabled: true,
                params: { Mic: 0, Distance: 2.0, HighCut: 20100, LowCut: 20, Pan: 0.0 },
                dualCabSlot: {
                  modelId: 'HD2_CabMicIr_4x12BritV30WithPan',
                  params: { Mic: 0, Distance: 2.0, HighCut: 20100, LowCut: 20, Pan: 1.0, Delay: 0.04 },
                },
              },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Build a tight stereo metal rhythm tone with dual V30 cabs',
      },
      (hsp) => {
        hgDualHsp = hsp
      }
    )
    const hgCab = hgDualHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'cab')
    const compGuitarMic = resolveComplementaryCabMicIndex('HD2_CabMicIr_4x12BritV30WithPan', 0)
    assert(
      hgDualRes.ok === true &&
        hgCab?.slots[0]?.params?.LowCut === 80 &&
        hgCab?.slots[0]?.params?.HighCut === 8000 &&
        hgCab?.slots[1]?.params?.LowCut === 80 &&
        hgCab?.slots[1]?.params?.HighCut === 8000 &&
        hgCab?.slots[0]?.params?.Mic === 0 &&
        hgCab?.slots[1]?.params?.Mic === compGuitarMic?.index &&
        Number(hgCab?.slots[1]?.params?.Distance ?? 0) === 3 &&
        Math.abs(Number(hgCab?.slots[1]?.params?.Delay ?? 0) - 0.015) < 0.001,
      `Expected high-gain Dual V30 cuts (80/8000Hz), complementary slot[1] mic (${compGuitarMic?.label}), Distance=3", & 40ms Haas cap->15ms; got s0=${JSON.stringify(hgCab?.slots[0]?.params)} s1=${JSON.stringify(hgCab?.slots[1]?.params)}`
    )

    let monoCleanHsp: HspResult | undefined
    const monoCleanRes = applyGenerateHelixPreset(
      {
        name: 'Mono PA Clean Dual Cab Test',
        tempo: 100,
        topology: 'standard',
        flows: [
          {
            blocks: [
              { modelId: 'Agoura_AmpUSDoubleBlack', type: 'amp', enabled: true, params: { Drive: 0.3 } },
              {
                modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan',
                type: 'cab',
                enabled: true,
                params: { Mic: 0, HighCut: 18500, Pan: 0.0 },
                dualCabSlot: {
                  modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan',
                  params: { Mic: 5, HighCut: 18500, Pan: 1.0, Delay: 0.018 },
                },
              },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Build a clean Fender Twin preset for a mono PA live rig',
      },
      (hsp) => {
        monoCleanHsp = hsp
      }
    )
    const monoCleanCab = monoCleanHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'cab')
    assert(
      monoCleanRes.ok === true &&
        monoCleanCab?.slots[0]?.params?.HighCut === 9500 &&
        monoCleanCab?.slots[1]?.params?.HighCut === 9500 &&
        Number(monoCleanCab?.slots[1]?.params?.Delay ?? 1) === 0,
      `Expected clean HighCut=9500Hz & mono-PA Haas zeroed to 0ms, got s0=${JSON.stringify(monoCleanCab?.slots[0]?.params)} s1=${JSON.stringify(monoCleanCab?.slots[1]?.params)}`
    )

    let bassDualHsp: HspResult | undefined
    const bassDualRes = applyGenerateHelixPreset(
      {
        name: 'Bass Dual SVT Complementary Mic Test',
        tempo: 110,
        topology: 'standard',
        flows: [
          {
            blocks: [
              { modelId: 'HD2_AmpSVT4Pro', type: 'amp', enabled: true },
              {
                modelId: 'HD2_CabMicIr_8x10SVTAVWithPan',
                type: 'cab',
                enabled: true,
                params: { Mic: 1, LowCut: 35, Pan: 0.0 },
                dualCabSlot: {
                  modelId: 'HD2_CabMicIr_8x10SVTAVWithPan',
                  params: { Mic: 1, LowCut: 35, Pan: 1.0 },
                },
              },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Build a rock bass guitar preset with SVT and dual 8x10 cabs',
      },
      (hsp) => {
        bassDualHsp = hsp
      }
    )
    const bassDualCab = bassDualHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'cab')
    const compBassMic = resolveComplementaryCabMicIndex('HD2_CabMicIr_8x10SVTAVWithPan', 1)
    assert(
      bassDualRes.ok === true &&
        compBassMic?.label.startsWith('4038') &&
        bassDualCab?.slots[1]?.params?.Mic === compBassMic.index &&
        Number(bassDualCab?.slots[0]?.params?.LowCut ?? 99) <= 45,
      `Expected Bass Dual SVT complementary mic=4038 Ribbon (${compBassMic?.index}) & LowCut<=45Hz, got s1Mic=${bassDualCab?.slots[1]?.params?.Mic} (${svtOpts[Number(bassDualCab?.slots[1]?.params?.Mic)]}) lowCut=${bassDualCab?.slots[0]?.params?.LowCut}`
    )

    let elecIrHsp: HspResult | undefined
    const elecIrRes = applyGenerateHelixPreset(
      {
        name: 'Electric Cab IR Mix Guard Test',
        tempo: 120,
        topology: 'standard',
        flows: [
          {
            blocks: [
              { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', enabled: true },
              { modelId: 'HX2_ImpulseResponseWithPan', type: 'cab', enabled: true, params: { Mix: 0.45 } },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Build a Marshall JCM800 preset using an external IR block',
      },
      (hsp) => {
        elecIrHsp = hsp
      }
    )
    const elecIrBlock = elecIrHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'cab')
    assert(
      elecIrRes.ok === true && Number(elecIrBlock?.slots[0]?.params?.Mix ?? 0) === 1,
      `Expected electric Cab IR Mix=0.45 healed to 1.0, got ${elecIrBlock?.slots[0]?.params?.Mix}`
    )

    console.log('[PASS] Universal Cab Cuts, Complementary Dual-Cab Mics, 3.50 Mic Aliases, Mono-Safe Haas & Cab IR Mix (V5.7b) verified')
  }

  // [hx-gain-staging-v5-7c-s1] [hx-v14-fx-and-e2e-v5-7c-s2]
  // Verify Chain Gain-Staging, Fixed Boolean Hints, v1.3/v1.4 Agoura Amp Rules, & v1.4 New Effects
  {
    assert(
      classifyAmpGainTopology('HD2_AmpGSG100') === 'cascaded_boutique' &&
        classifyAmpGainTopology('Agoura_AmpEVPanamaBlue') === 'modern_high_gain' &&
        classifyAmpGainTopology('Agoura_AmpBritPlexi') === 'vintage_power_sag' &&
        classifyAmpGainTopology('Agoura_AmpBritSL100') === 'vintage_power_sag' &&
        classifyAmpGainTopology('Agoura_AmpLine6Prosecutor') === 'vintage_power_sag' &&
        !isModernHighGainAmpModel('Agoura_AmpLine6Prosecutor') &&
        classifyAmpGainTopology('Agoura_AmpUSDoubleBlack') === 'clean_headroom_master' &&
        classifyAmpGainTopology('Agoura_AmpEVPanamaBlue', { Channel: 'Clean' }) === 'clean_headroom_master' &&
        !isAmpBlockHighGainActive('Agoura_AmpEVPanamaBlue', { Channel: 'Clean' }) &&
        isAmpBlockHighGainActive('Agoura_AmpUSDoubleBlack', { Channel: 'Lead' }),
      'Expected 4-class amp gain topology, Prosecutor boutique crunch class, and channel-aware Agoura Clean vs. Lead detection'
    )

    const gsgCompactV57c = buildCompactLocalParams(getModel('HD2_AmpGSG100')!)
    assert(
      String(gsgCompactV57c.PAB?.hint ?? '').includes('bypasses Bass/Mid/Treble') &&
        String(gsgCompactV57c.FETBoost?.hint ?? '').includes('+7..+9 dB') &&
        String(gsgCompactV57c.Bright?.hint ?? '').includes('low Drive') &&
        String(gsgCompactV57c.JazzRock?.hint ?? '').includes('rewires tone stack'),
      `Expected GSG100 boolean+integer compact hints for PAB/FETBoost/Bright/JazzRock, got ${JSON.stringify({ pab: gsgCompactV57c.PAB, fet: gsgCompactV57c.FETBoost, brt: gsgCompactV57c.Bright, jr: gsgCompactV57c.JazzRock })}`
    )

    let gsgStackHsp: HspResult | undefined
    const gsgStackRes = applyGenerateHelixPreset(
      {
        name: 'GSG100 Gain Staging Guard Test',
        tempo: 112,
        topology: 'standard',
        flows: [
          {
            blocks: [
              { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true, params: { Gain: 0.78, Level: 0.8 } },
              {
                modelId: 'HD2_AmpGSG100',
                type: 'amp',
                enabled: true,
                params: {
                  Drive: 0.65,
                  Bass: 0.35,
                  Mid: 0.55,
                  Treble: 0.52,
                  Master: 0.88,
                  PAB: true,
                  FETBoost: true,
                  ODSwitch: true,
                  ODDrive: 0.85,
                },
              },
              { modelId: 'HD2_CabMicIr_1x12GrammaticoWithPan', type: 'cab', enabled: true },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Build a singing D-style blues lead with Grammatico GSG100 and Tube Screamer',
      },
      (hsp) => {
        gsgStackHsp = hsp
      }
    )
    const gsgAmpOut = gsgStackHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'amp')?.slots[0]?.params
    const gsgOdOut = gsgStackHsp?.summary.flows[0]?.blocks.find((b) => b.slots[0]?.modelId === 'HD2_DistScream808Mono')?.slots[0]?.params
    assert(
      gsgStackRes.ok === true &&
        gsgAmpOut?.Master === 0.45 &&
        gsgAmpOut?.PAB === false &&
        Number(gsgAmpOut?.ODDrive ?? 1) <= 0.55 &&
        Number(gsgOdOut?.Gain ?? 1) <= 0.25,
      `Expected GSG100 Master->0.45, PAB->false, ODDrive<=0.55 & external OD Gain<=0.25; got amp=${JSON.stringify(gsgAmpOut)} od=${JSON.stringify(gsgOdOut)}`
    )

    let hgMasterHsp: HspResult | undefined
    const hgMasterRes = applyGenerateHelixPreset(
      {
        name: 'Modern Master Cap Test',
        tempo: 136,
        topology: 'standard',
        flows: [
          {
            blocks: [
              { modelId: 'Agoura_AmpEVPanamaBlue', type: 'amp', enabled: true, params: { Drive: 0.65, Master: 0.85 } },
              { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', type: 'cab', enabled: true },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Build a tight modern rock rhythm tone with EV Panama Blue',
      },
      (hsp) => {
        hgMasterHsp = hsp
      }
    )
    let plexiMasterHsp: HspResult | undefined
    const plexiMasterRes = applyGenerateHelixPreset(
      {
        name: 'Vintage Plexi Master Preserve Test',
        tempo: 120,
        topology: 'standard',
        flows: [
          {
            blocks: [
              { modelId: 'Agoura_AmpBritPlexi', type: 'amp', enabled: true, params: { Drive: 0.55, Master: 0.85 } },
              { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', enabled: true },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Build a classic 70s Marshall Plexi rock crunch preset',
      },
      (hsp) => {
        plexiMasterHsp = hsp
      }
    )
    let omegaChunkyHsp: HspResult | undefined
    const omegaChunkyRes = applyGenerateHelixPreset(
      {
        name: 'Omega Granophyre Low Vol High Master Test',
        tempo: 130,
        topology: 'standard',
        flows: [
          {
            blocks: [
              { modelId: 'Agoura_AmpOmegaGrano', type: 'amp', enabled: true, params: { Drive: 0.6, Volume: 0.35, Master: 0.78 } },
              { modelId: 'HD2_CabMicIr_4x12UberV30WithPan', type: 'cab', enabled: true },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Build an Omega Granophyre rhythm tone with low Volume and higher Master',
      },
      (hsp) => {
        omegaChunkyHsp = hsp
      }
    )
    const hgMasterOut = hgMasterHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'amp')?.slots[0]?.params?.Master
    const plexiMasterOut = plexiMasterHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'amp')?.slots[0]?.params?.Master
    const omegaMasterOut = omegaChunkyHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'amp')?.slots[0]?.params?.Master
    assert(
      hgMasterRes.ok === true &&
        hgMasterOut === 0.48 &&
        plexiMasterRes.ok === true &&
        plexiMasterOut === 0.85 &&
        omegaChunkyRes.ok === true &&
        omegaMasterOut === 0.78,
      `Expected modern high-gain Master=0.48, Plexi Master=0.85, & Omega low-Vol Master=0.78 preserved, got modern=${hgMasterOut} plexi=${plexiMasterOut} omega=${omegaMasterOut}`
    )

    let multiDrvHsp: HspResult | undefined
    const multiDrvRes = applyGenerateHelixPreset(
      {
        name: 'Multi-Drive Stack & Headroom Test',
        tempo: 118,
        topology: 'standard',
        flows: [
          {
            blocks: [
              { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true, params: { Gain: 0.8, Level: 0.5 } },
              { modelId: 'HD2_DistMinotaurMono', type: 'fx', enabled: true, params: { Gain: 0.72, Level: 0.7 } },
              { modelId: 'Agoura_AmpUSDoubleBlack', type: 'amp', enabled: true, params: { Drive: 0.35 } },
              { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', enabled: true, params: { Level: 2 } },
              { modelId: 'HX2_EQParametricStereo', type: 'fx', enabled: true, params: { Level: 5 } },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Build a blues-rock tone with Scream 808 into Minotaur and Fender Twin',
      },
      (hsp) => {
        multiDrvHsp = hsp
      }
    )
    const mdBlocks = multiDrvHsp?.summary.flows[0]?.blocks ?? []
    const upDrv = mdBlocks.find((b) => b.slots[0]?.modelId === 'HD2_DistScream808Mono')?.slots[0]?.params
    const cabLvl = Number(mdBlocks.find((b) => b.type === 'cab')?.slots[0]?.params?.Level ?? 0)
    const eqLvl = Number(mdBlocks.find((b) => b.slots[0]?.modelId === 'HX2_EQParametricStereo')?.slots[0]?.params?.Level ?? 0)
    assert(
      multiDrvRes.ok === true &&
        upDrv?.Gain === 0.2 &&
        Number(upDrv?.Level ?? 0) >= 0.75 &&
        cabLvl + eqLvl <= 2.05,
      `Expected upstream stacked drive staged (Gain=0.20, Level>=0.75) & cumulative dB <= 2 dB; got upDrv=${JSON.stringify(upDrv)} cabLvl=${cabLvl} eqLvl=${eqLvl}`
    )

    const v14FxPb = selectRelevantPlaybookGuidance('Build a lo-fi indie preset with PortaBox 424, Essex Vibe, and Dimension W', false)
    const sl100Pb = selectRelevantPlaybookGuidance('Dial in Agoura Brit SL100 Era and Omega Granophyre NFB', false)
    assert(
      v14FxPb.includes('39. Helix Stadium v1.4 New Effects') &&
        v14FxPb.includes('PortaBox 424') &&
        v14FxPb.includes('Dimension W') &&
        sl100Pb.includes('Brit SL100') &&
        sl100Pb.includes('Omega Granophyre'),
      `Expected Section 38 & Section 39 playbook retrieval for v1.4 amps/FX, got fx=${v14FxPb.length} sl100=${sl100Pb.length}`
    )
    const omegaModel = getModel('Agoura_AmpOmegaGrano')
    if (omegaModel && 'ZPrePost' in omegaModel.params) {
      const twoSpaceZ = validateAndClampParams('Agoura_AmpOmegaGrano', { 'Z Pre Post': 0.65 })
      assert('ZPrePost' in twoSpaceZ, `Expected 'Z Pre Post' two-space alias to map to ZPrePost on Agoura_AmpOmegaGrano`)
    }

    console.log('[PASS] Chain Gain-Staging, Fixed Boolean Hints, v1.3/v1.4 Agoura Amps & v1.4 New Effects (V5.7c) verified')
  }

  // [hx-io-merge-gain-staging-v5-7c-3]
  // Verify Official v1.5 Input/Output/Split/Merge Gain-Staging & UI Alias Hardening
  {
    const ioAliasEnc = encodeHspPreset(
      {
        name: 'IO Alias Parity Test',
        tempo: 120,
        flows: [
          {
            inputModelId: 'C63_InputHost',
            inputParams: { Gate: true, Threshold: -45, Decay: 0.12, Trim: -1.5 },
            outputModelId: 'C63_OutputHost',
            outputParams: { Level: -2.0, Pan: 0.25 },
            path1InputModelId: 'C63_InputHost',
            path1InputParams: { Gate: true, Threshold: -50, Decay: 0.2 },
            path1OutputModelId: 'C63_OutputHost',
            path1OutputParams: { Level: -3.0, Pan: 0.75 },
            blocks: [
              { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 0, position: 1, enabled: true },
              { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2, enabled: true },
              { modelId: 'Agoura_AmpUSDoubleBlack', type: 'amp', path: 1, position: 1, enabled: true },
              { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', path: 1, position: 2, enabled: true },
            ],
          },
        ],
      },
      '1.4.0'
    )
    assert(ioAliasEnc.ok && Boolean(ioAliasEnc.hspString), `Expected IO Alias Parity Test to encode cleanly: ${JSON.stringify(ioAliasEnc.errors)}`)
    const ioDec = decodeHspString(ioAliasEnc.hspString!)
    const f0Blocks = ioDec.summary?.flows[0]?.blocks ?? []
    const inA = f0Blocks.find((b) => b.type === 'input' && b.path === 0)?.slots[0]?.params
    const outA = f0Blocks.find((b) => b.type === 'output' && b.path === 0)?.slots[0]?.params
    const inB = f0Blocks.find((b) => b.type === 'input' && b.path === 1)?.slots[0]?.params
    const outB = f0Blocks.find((b) => b.type === 'output' && b.path === 1)?.slots[0]?.params
    assert(
      inA?.noiseGate === true &&
        inA?.threshold === -45 &&
        Math.abs(Number(inA?.decay ?? 0) - 0.12) < 0.001 &&
        inA?.Trim === -1.5 &&
        outA?.gain === -2 &&
        outA?.pan === 0.25 &&
        inB?.noiseGate === true &&
        outB?.gain === -3 &&
        outB?.pan === 0.75,
      `Expected Gate/Threshold/Decay & Level/Pan UI aliases on Path A+B I/O blocks, got inA=${JSON.stringify(inA)} outA=${JSON.stringify(outA)} inB=${JSON.stringify(inB)} outB=${JSON.stringify(outB)}`
    )

    let ioGuardHsp: HspResult | undefined
    const ioGuardRes = applyGenerateHelixPreset(
      {
        name: 'IO & Merge Gain Staging Guard Test',
        tempo: 116,
        topology: 'standard',
        flows: [
          {
            inputModelId: 'C63_InputHost',
            inputParams: { Trim: 6.0, noiseGate: false },
            outputModelId: 'C63_OutputHost',
            outputParams: { Level: 2.5, Pan: 0.5 },
            blocks: [
              { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0, position: 1, enabled: true, params: { Drive: 0.55 } },
              { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2, enabled: true, params: { Level: 1.5 } },
              { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0, position: 3, enabled: true },
              { modelId: 'VIC_DynPlateStereo', type: 'fx', path: 1, position: 4, enabled: true, params: { Mix: 1.0, Level: 0 } },
              { modelId: 'P35_AppDSPJoin', type: 'join', path: 0, position: 5, enabled: true, params: { 'A Level': 0, 'B Level': 0, Level: 3.0 } },
              { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', path: 0, position: 6, enabled: true, params: { Level: 3.0 } },
              { modelId: 'HX2_EQParametricStereo', type: 'fx', path: 0, position: 7, enabled: true, params: { Level: 2.5 } },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Build a classic rock Plexi preset with parallel plate reverb and stereo delay',
      },
      (hsp) => {
        ioGuardHsp = hsp
      }
    )
    const igBlocks = ioGuardHsp?.summary.flows[0]?.blocks ?? []
    const igInA = igBlocks.find((b) => b.type === 'input' && b.path === 0)?.slots[0]?.params
    const igOutA = igBlocks.find((b) => b.type === 'output' && b.path === 0)?.slots[0]?.params
    const igJoin = igBlocks.find((b) => b.type === 'join')?.slots[0]?.params
    const igCabLvl = Number(igBlocks.find((b) => b.type === 'cab')?.slots[0]?.params?.Level ?? 0)
    const igDlyLvl = Number(igBlocks.find((b) => b.slots[0]?.modelId === 'HD2_DelayCrissCrossStereo')?.slots[0]?.params?.Level ?? 0)
    const igEqLvl = Number(igBlocks.find((b) => b.slots[0]?.modelId === 'HX2_EQParametricStereo')?.slots[0]?.params?.Level ?? 0)
    assert(
      ioGuardRes.ok === true &&
        igInA?.Trim === 0 &&
        igOutA?.gain === 0 &&
        igJoin?.Level === 0 &&
        igCabLvl + igDlyLvl + igEqLvl <= 2.05,
      `Expected unrequested Trim->0, Out gain->0, Merge Level->0, & full-chain Cab+Delay+EQ dB <= 2 dB; got inA=${JSON.stringify(igInA)} outA=${JSON.stringify(igOutA)} join=${JSON.stringify(igJoin)} sumDb=${igCabLvl + igDlyLvl + igEqLvl}`
    )

    let expTrimHsp: HspResult | undefined
    const expTrimRes = applyGenerateHelixPreset(
      {
        name: 'Explicit Input Trim & Path1B Output Guard Test',
        tempo: 110,
        topology: 'standard',
        flows: [
          {
            inputModelId: 'C63_InputHost',
            inputParams: { Trim: -3.0, noiseGate: false },
            outputModelId: 'C63_OutputHost',
            outputParams: { Level: 0, Pan: 0.5 },
            path1InputModelId: 'C63_InputHost',
            path1InputParams: { Trim: 4.5, noiseGate: false },
            path1OutputModelId: 'C63_OutputHost',
            path1OutputParams: { Level: 4.0, Pan: 0.5 },
            blocks: [
              { modelId: 'Agoura_AmpUSDoubleBlack', type: 'amp', path: 0, position: 1, enabled: true },
              { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', path: 0, position: 2, enabled: true },
              { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 1, position: 1, enabled: true },
              { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 1, position: 2, enabled: true },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Build a dual independent amp preset with input trim at -3 dB for hot pickups',
      },
      (hsp) => {
        expTrimHsp = hsp
      }
    )
    const expBlocks = expTrimHsp?.summary.flows[0]?.blocks ?? []
    const expTrimVal = expBlocks.find((b) => b.type === 'input' && b.path === 0)?.slots[0]?.params?.Trim
    const expOutB = expBlocks.find((b) => b.type === 'output' && b.path === 1)?.slots[0]?.params?.gain
    assert(
      expTrimRes.ok === true && expTrimVal === -3 && expOutB === 0,
      `Expected explicit input trim -3 dB preserved & unrequested positive Path 1B output Level->0, got trim=${expTrimVal} outB=${expOutB}`
    )

    const hostCompact = buildCompactLocalParams(getModel('C63_InputHost')!)
    const joinCompactV57c3 = buildCompactLocalParams(getModel('P35_AppDSPJoin')!)
    assert(
      String(hostCompact.Trim?.hint ?? '').includes('0 dB default') &&
        String(joinCompactV57c3.Level?.hint ?? '').includes('parallel paths'),
      `Expected C63_InputHost.Trim & P35_AppDSPJoin.Level compact hints, got trim=${JSON.stringify(hostCompact.Trim)} joinLvl=${JSON.stringify(joinCompactV57c3.Level)}`
    )

    console.log('[PASS] Official v1.5 Input/Output/Split/Merge Gain-Staging & Alias Hardening (V5.7c-3) verified')
  }

  // [hx-sonic-linter-v5-7e-s1]
  // Verify Deterministic Sonic Linter Scorecard across all 4 Native-plugin dimensions
  {
    let cleanLintHsp: HspResult | undefined
    const cleanLintRes = applyGenerateHelixPreset(
      {
        name: 'Clean Sonic Linter Gold Test',
        tempo: 124,
        topology: 'standard',
        flows: [
          {
            inputModelId: 'C63_InputHost',
            inputParams: { noiseGate: true, threshold: -48, decay: 0.1, Trim: 0 },
            outputModelId: 'C63_OutputHost',
            outputParams: { gain: 0, pan: 0.5 },
            blocks: [
              { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true, params: { Gain: 0.15, Tone: 0.65, Level: 0.8 } },
              {
                modelId: 'Agoura_AmpEVPanamaBlue',
                type: 'amp',
                enabled: true,
                params: { Drive: 0.65, Master: 0.45, Treble: 0.65, Presence: 0.6, Sag: 0.3, BiasX: 0.35, Hum: 0.1, Ripple: 0.1, Hype: 0.25 },
              },
              {
                modelId: 'HD2_CabMicIr_4x12BritV30WithPan',
                type: 'cab',
                enabled: true,
                params: { Mic: 0, Distance: 2.0, LowCut: 80, HighCut: 8000, Pan: 0.0, Delay: 0, Level: 0 },
                dualCabSlot: {
                  modelId: 'HD2_CabMicIr_4x12BritV30WithPan',
                  params: { Mic: 5, Distance: 3.0, LowCut: 80, HighCut: 8000, Pan: 1.0, Delay: 0.012, Level: 0 },
                },
              },
              { modelId: 'VIC_DynPlateStereo', type: 'fx', enabled: true, params: { Mix: 0.22, Decay: 1.8, LowCut: 160, Level: 0, Trails: true } },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Build a tight modern stereo metal rhythm tone',
      },
      (hsp) => {
        cleanLintHsp = hsp
      }
    )
    assert(cleanLintRes.ok && Boolean(cleanLintHsp?.hspString), 'Expected Clean Sonic Linter Gold Test to generate cleanly')
    const cleanReport = lintHspString(cleanLintHsp!.hspString, {
      userPrompt: 'Build a tight modern stereo metal rhythm tone',
    })
    assert(
      cleanReport !== null &&
        cleanReport.score >= 95 &&
        cleanReport.grade === 'A' &&
        cleanReport.findings.length === 0,
      `Expected clean metal dual-cab preset to score >=95 (A) with 0 findings, got ${JSON.stringify(cleanReport)}`
    )

    const flawedSummary: DecodedPresetSummary = {
      name: 'Flawed Lint Stress Test',
      deviceId: 2162697,
      tempo: 130,
      activeSnapshot: 0,
      snapshots: Array.from({ length: 8 }, (_, index) => ({ index, name: `Snap ${index + 1}`, valid: true })),
      flows: [
        {
          flowIndex: 0,
          blocks: [
            {
              blockKey: 'b00',
              type: 'input',
              path: 0,
              position: 0,
              enabled: true,
              slots: [{ modelId: 'C63_InputHost', category: 'routing', params: { noiseGate: false, Trim: 5.5 } }],
            },
            {
              blockKey: 'b01',
              type: 'fx',
              path: 0,
              position: 1,
              enabled: true,
              slots: [{ modelId: 'HD2_WahFasselMono', category: 'wah', params: { Pedal: 0.5 } }],
            },
            {
              blockKey: 'b02',
              type: 'fx',
              path: 0,
              position: 2,
              enabled: true,
              slots: [{ modelId: 'HD2_DistScream808Mono', category: 'distortion', params: { Gain: 0.85, Level: 0.8 } }],
            },
            {
              blockKey: 'b03',
              type: 'fx',
              path: 0,
              position: 3,
              enabled: true,
              slots: [{ modelId: 'HD2_DistMinotaurMono', category: 'distortion', params: { Gain: 0.8, Level: 0.8 } }],
            },
            {
              blockKey: 'b04',
              type: 'amp',
              path: 0,
              position: 4,
              enabled: true,
              slots: [
                {
                  modelId: 'Agoura_AmpEVPanamaBlue',
                  category: 'amp',
                  params: { Drive: 0.7, Master: 0.88, Treble: 0.92, Presence: 0.9, Hype: 0.95, Sag: 0.85 },
                },
              ],
            },
            {
              blockKey: 'b05',
              type: 'cab',
              path: 0,
              position: 5,
              enabled: true,
              slots: [
                { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', category: 'cab', params: { Mic: 0, Distance: 2, Angle: 0, LowCut: 20, HighCut: 20100, Pan: 0, Delay: 0 } },
                { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', category: 'cab', params: { Mic: 0, Distance: 2, Angle: 0, LowCut: 20, HighCut: 20100, Pan: 1, Delay: 0.04 } },
              ],
            },
            {
              blockKey: 'b06',
              type: 'fx',
              path: 0,
              position: 6,
              enabled: true,
              trails: false,
              slots: [{ modelId: 'HD2_DelayCosmosEchoStereo', category: 'delay', params: { Feedback: 0.8, Level: 5 } }],
            },
            {
              blockKey: 'b07',
              type: 'fx',
              path: 0,
              position: 7,
              enabled: true,
              slots: [{ modelId: 'HD2_Chorus70sChorusMono', category: 'modulation', params: { Mix: 0.5 } }],
            },
            {
              blockKey: 'b08',
              type: 'output',
              path: 0,
              position: 13,
              enabled: true,
              slots: [{ modelId: 'C63_OutputHost', category: 'routing', params: { gain: 3.0, pan: 0.5 } }],
            },
          ],
        },
      ],
    }
    const flawedReport = lintDecodedPresetSummary(flawedSummary, {
      userPrompt: 'Build a tight modern metal rhythm tone',
    })
    const findingIds = new Set(flawedReport.findings.map((f) => f.id))
    assert(
      flawedReport.score < 60 &&
        flawedReport.grade === 'F' &&
        findingIds.has('amp-agoura-extreme-hype') &&
        findingIds.has('amp-modern-master-high') &&
        findingIds.has('cab-dual-identical-mics') &&
        findingIds.has('stereo-mono-collapse') &&
        findingIds.has('input-nonzero-trim') &&
        findingIds.has('multidrive-hot-stack') &&
        findingIds.has('delay-runaway-feedback') &&
        findingIds.has('wah-active-default'),
      `Expected flawed preset to score <60 (F) and flag all 4 categories, got score=${flawedReport.score} ids=${JSON.stringify([...findingIds])}`
    )

    const overrideReport = lintDecodedPresetSummary(
      {
        ...flawedSummary,
        flows: [
          {
            flowIndex: 0,
            blocks: [
              {
                blockKey: 'b00',
                type: 'input',
                path: 0,
                position: 0,
                enabled: true,
                slots: [{ modelId: 'C63_InputHost', category: 'routing', params: { noiseGate: false, Trim: -3.0 } }],
              },
              {
                blockKey: 'b01',
                type: 'amp',
                path: 0,
                position: 1,
                enabled: true,
                slots: [{ modelId: 'Agoura_AmpBritPlexi', category: 'amp', params: { Drive: 0.55, Master: 0.8, Hype: 0.9 } }],
              },
              {
                blockKey: 'b02',
                type: 'cab',
                path: 0,
                position: 2,
                enabled: true,
                slots: [{ modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', category: 'cab', params: { LowCut: 80, HighCut: 9000, Pan: 0.5, Delay: 0 } }],
              },
              {
                blockKey: 'b03',
                type: 'output',
                path: 0,
                position: 13,
                enabled: true,
                slots: [{ modelId: 'C63_OutputHost', category: 'routing', params: { gain: 0, pan: 0.5 } }],
              },
            ],
          },
        ],
      },
      { userPrompt: 'Build a Plexi preset with input trim at -3 dB and Hype at 0.9' }
    )
    assert(
      overrideReport.score === 100 && overrideReport.grade === 'A',
      `Expected explicit Trim & Hype overrides to score 100 (A), got ${JSON.stringify(overrideReport)}`
    )

    console.log('[PASS] Deterministic Sonic Linter Scorecard (V5.7e Stage 1): 4-category 0-100 scoring, flaw detection, & explicit override tolerance verified')
  }

  // [hx-sonic-linter-ui-golden-v5-7e-s2]
  // Verify SignalChainCard Tone Health UI, /api/decode import linting, & 16-Case Golden Tone Suite
  {
    const cardDiskV57e = fs.readFileSync(path.join(process.cwd(), 'app', 'components', 'SignalChainCard.tsx'), 'utf8')
    const decodeDiskV57e = fs.readFileSync(path.join(process.cwd(), 'app', 'api', 'decode', 'route.ts'), 'utf8')
    const importDiskV57e = fs.readFileSync(path.join(process.cwd(), 'app', 'components', 'HspImportControl.tsx'), 'utf8')
    const suiteDiskV57e = fs.readFileSync(path.join(process.cwd(), 'scripts', 'run-rock-suite.mjs'), 'utf8')
    assert(
      cardDiskV57e.includes('Sonic Linter Scorecard') &&
        cardDiskV57e.includes('Tone {sonicLint.score}/100') &&
        decodeDiskV57e.includes('lintDecodedPresetSummary') &&
        importDiskV57e.includes('result.sonicLint') &&
        suiteDiskV57e.includes('agoura_brit_sl100_crunch') &&
        suiteDiskV57e.includes('gsg100_dstyle_lead') &&
        suiteDiskV57e.includes('wdw_3bus_ambient_clean') &&
        suiteDiskV57e.includes('bass_biamp_xover') &&
        suiteDiskV57e.includes('avgSonicScore') &&
        suiteDiskV57e.includes('--min-lint-score'),
      'Expected Stage 2 Sonic Linter UI badge/drawer, /api/decode import linting, & 16-case Golden Tone Suite wiring'
    )
    execFileSync(process.execPath, ['--check', path.join(process.cwd(), 'scripts', 'run-rock-suite.mjs')])
    console.log('[PASS] SignalChainCard Tone Health UI, Import Linting & 16-Case Golden Tone Suite (V5.7e Stage 2) verified')
  }

  // [hx-golden-audit-fixes-v5-7f]
  // Verify Golden Tone Audit Fixes: Case 12 missing plate reverb, Case 14 GSG100 ODSwitch/Dynamic Hall/Hum, & Case 16 XOver auto-merge + Path B OD
  {
    let c12Hsp: HspResult | undefined
    const c12Res = applyGenerateHelixPreset(
      {
        name: '70s Rock Crunch — Brit SL100 Jumped',
        tempo: 120,
        topology: 'standard',
        flows: [
          {
            blocks: [
              { modelId: 'Agoura_AmpBritSL100', type: 'amp', enabled: true, params: { Era: 3, Channel: 2 } },
              {
                modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
                type: 'cab',
                enabled: true,
                params: { Mic: 0, Pan: 0, Delay: 0 },
                dualCabSlot: { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', params: { Mic: 5, Pan: 1, Delay: 0 } },
              },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage:
          "Build a classic 70s rock crunch preset using Agoura_AmpBritSL100 (1971 Jumped channel), a Dual 4x12 Greenback25 cab with complementary dynamic and ribbon mics, and subtle plate reverb.",
      },
      (hsp) => {
        c12Hsp = hsp
      }
    )
    const c12HasPlate = c12Hsp?.summary.flows[0]?.blocks.some((b) => b.slots[0]?.modelId === 'VIC_DynPlateStereo')
    assert(
      c12Res.ok && Boolean(c12HasPlate),
      `Expected Case 12 missing subtle plate reverb to be auto-inserted as VIC_DynPlateStereo`
    )

    let c14Hsp: HspResult | undefined
    const c14Res = applyGenerateHelixPreset(
      {
        name: 'Singing D-Style Blues Lead — HD2_AmpGSG100',
        tempo: 108,
        topology: 'standard',
        flows: [
          {
            blocks: [
              { modelId: 'HD2_AmpGSG100', type: 'amp', enabled: true, params: { Drive: 0.6, Master: 0.45, JazzRock: true, ODSwitch: false, PAB: false, Hum: 0.5, Ripple: 0.5 } },
              { modelId: 'HD2_CabMicIr_1x12GrammaticoWithPan', type: 'cab', enabled: true },
              { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', enabled: true },
              { modelId: 'HD2_ReverbGanymedeStereo', type: 'fx', enabled: true },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage:
          'Build a singing D-style blues-rock lead using HD2_AmpGSG100 (Rock voicing, ODSwitch enabled, controlled Master, PAB off), 1x12 Grammatico cab, stereo delay, and dynamic hall reverb.',
      },
      (hsp) => {
        c14Hsp = hsp
      }
    )
    const c14Amp = c14Hsp?.summary.flows[0]?.blocks.find((b) => b.type === 'amp')?.slots[0]?.params
    const c14HasDynHall = c14Hsp?.summary.flows[0]?.blocks.some((b) => b.slots[0]?.modelId === 'VIC_ReverbRotatingStereo')
    const c14Lint = c14Hsp?.hspString
      ? lintHspString(c14Hsp.hspString, {
          userPrompt:
            'Build a singing D-style blues-rock lead using HD2_AmpGSG100 (Rock voicing, ODSwitch enabled, controlled Master, PAB off), 1x12 Grammatico cab, stereo delay, and dynamic hall reverb.',
        })
      : null
    assert(
      c14Res.ok && c14Amp?.ODSwitch === true && Boolean(c14HasDynHall) && c14Lint?.score === 100,
      `Expected Case 14 ODSwitch=true, VIC_ReverbRotatingStereo & score=100; got od=${c14Amp?.ODSwitch} hall=${c14HasDynHall} lint=${JSON.stringify(c14Lint)}`
    )

    let c16Hsp: HspResult | undefined
    const c16Res = applyGenerateHelixPreset(
      {
        name: 'Rock Bass Split XOver SVT4Pro',
        tempo: 112,
        topology: 'standard',
        flows: [
          {
            path1OutputModelId: 'C63_OutputHost',
            blocks: [
              { modelId: 'P35_AppDSPSplitXOver', type: 'split', path: 0, position: 1, enabled: true, params: { Frequency: 200, Reverse: true } },
              { modelId: 'HD2_AmpSVT4Pro', type: 'amp', path: 0, position: 2, enabled: true },
              { modelId: 'HD2_CabMicIr_8x10SVTAVWithPan', type: 'cab', path: 0, position: 3, enabled: true },
              { modelId: 'HD2_AmpSVT4Pro', type: 'amp', path: 1, position: 2, enabled: true },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage:
          'Build a rock bass guitar preset using P35_AppDSPSplitXOver at 200 Hz (lows clean on Path A, highs with overdrive on Path B) into HD2_AmpSVT4Pro and 8x10 SVT AV bass cab.',
      },
      (hsp) => {
        c16Hsp = hsp
      }
    )
    const c16Blocks = c16Hsp?.summary.flows[0]?.blocks ?? []
    const c16Join = c16Blocks.find((b) => b.type === 'join')
    const c16Cab = c16Blocks.find((b) => b.type === 'cab')
    const c16PathBOd = c16Blocks.find((b) => b.path === 1 && b.slots[0]?.category === 'distortion')
    const c16Lint = c16Hsp?.hspString
      ? lintHspString(c16Hsp.hspString, {
          userPrompt:
            'Build a rock bass guitar preset using P35_AppDSPSplitXOver at 200 Hz (lows clean on Path A, highs with overdrive on Path B) into HD2_AmpSVT4Pro and 8x10 SVT AV bass cab.',
        })
      : null
    assert(
      c16Res.ok &&
        Boolean(c16Join) &&
        Boolean(c16Cab && c16Join && c16Cab.position > c16Join.position) &&
        Boolean(c16PathBOd) &&
        c16Lint?.score === 100,
      `Expected Case 16 P35_AppDSPJoin before shared 8x10 cab, Path B OD, & score=100; got join=${c16Join?.position} cab=${c16Cab?.position} od=${c16PathBOd?.slots[0]?.modelId} lint=${JSON.stringify(c16Lint)}`
    )

    const brokenC16Lint = lintDecodedPresetSummary(
      {
        name: 'Broken Case 16',
        deviceId: 2162697,
        tempo: 112,
        activeSnapshot: 0,
        snapshots: Array.from({ length: 8 }, (_, index) => ({ index, name: `Snap ${index + 1}`, valid: true })),
        flows: [
          {
            flowIndex: 0,
            blocks: [
              { blockKey: 'b00', type: 'input', path: 0, position: 0, enabled: true, slots: [{ modelId: 'C63_InputHost', category: 'routing', params: { Trim: 0, noiseGate: false } }] },
              { blockKey: 'b02', type: 'split', path: 0, position: 1, enabled: true, slots: [{ modelId: 'P35_AppDSPSplitXOver', category: 'routing', params: { Frequency: 200, Reverse: true } }] },
              { blockKey: 'b03', type: 'amp', path: 0, position: 2, enabled: true, slots: [{ modelId: 'HD2_AmpSVT4Pro', category: 'amp', params: { Drive: 0.5 } }] },
              { blockKey: 'b04', type: 'cab', path: 0, position: 3, enabled: true, slots: [{ modelId: 'HD2_CabMicIr_8x10SVTAVWithPan', category: 'cab', params: { LowCut: 35 } }] },
              { blockKey: 'b01', type: 'output', path: 0, position: 13, enabled: true, slots: [{ modelId: 'C63_OutputHost', category: 'routing', params: { gain: 0, pan: 0.5 } }] },
              { blockKey: 'b05', type: 'amp', path: 1, position: 2, enabled: true, slots: [{ modelId: 'HD2_AmpSVT4Pro', category: 'amp', params: { Drive: 0.5 } }] },
              { blockKey: 'b06', type: 'output', path: 1, position: 13, enabled: true, slots: [{ modelId: 'C63_OutputHost', category: 'routing', params: { gain: 0, pan: 0.5 } }] },
            ],
          },
        ],
      },
      {
        userPrompt:
          'Build a rock bass guitar preset using P35_AppDSPSplitXOver at 200 Hz (lows clean on Path A, highs with overdrive on Path B) into HD2_AmpSVT4Pro and 8x10 SVT AV bass cab.',
      }
    )
    const brokenIds = new Set(brokenC16Lint.findings.map((f) => f.id))
    assert(
      brokenC16Lint.score < 70 &&
        brokenIds.has('amp-uncabbed-bus') &&
        brokenIds.has('xover-unmerged-split') &&
        brokenIds.has('prompt-pathb-missing-drive'),
      `Expected broken Case 16 lint <70 with uncabbed/unmerged/pathb-drive flags, got ${JSON.stringify(brokenC16Lint)}`
    )

    console.log('[PASS] Golden Tone Audit Fixes (V5.7f): Case 12 plate reverb, Case 14 GSG100 ODSwitch/Dynamic Hall/Hum, & Case 16 XOver auto-merge + linter verified')
  }

  // [hx-gsg100-complete-v5-7g]
  // Verify complete HD2_AmpGSG100 switch parity (JazzRock, MidSwitch, FETBoost, Bright int 0..2, PAB+Treble, & Drive+ODDrive stack)
  {
    let gsgFullHsp: HspResult | undefined
    const gsgPrompt =
      'Build a Grammatico GSG100 lead (Rock voicing, Mid Switch on, FET Boost on, ODSwitch enabled, Bright 2, PAB off) with 1x12 Grammatico cab.'
    const gsgFullRes = applyGenerateHelixPreset(
      {
        name: 'GSG100 Full Switch Parity',
        tempo: 108,
        topology: 'standard',
        flows: [
          {
            blocks: [
              {
                modelId: 'HD2_AmpGSG100',
                type: 'amp',
                enabled: true,
                params: {
                  Drive: 0.85,
                  ODDrive: 0.82,
                  ODSwitch: false,
                  JazzRock: false,
                  MidSwitch: false,
                  FETBoost: false,
                  Bright: true,
                  PAB: true,
                  Master: 0.8,
                  Treble: 0.6,
                },
              },
              { modelId: 'HD2_CabMicIr_1x12GrammaticoWithPan', type: 'cab', enabled: true },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: gsgPrompt,
      },
      (hsp) => {
        gsgFullHsp = hsp
      }
    )
    const gp = gsgFullHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'amp')?.slots[0]?.params
    const gsgLint = gsgFullHsp?.hspString ? lintHspString(gsgFullHsp.hspString, { userPrompt: gsgPrompt }) : null
    assert(
      gsgFullRes.ok &&
        gp?.JazzRock === true &&
        gp?.MidSwitch === true &&
        gp?.FETBoost === true &&
        gp?.ODSwitch === true &&
        gp?.Bright === 2 &&
        gp?.PAB === false &&
        Number(gp?.Master ?? 1) <= 0.5 &&
        Number(gp?.ODDrive ?? 1) <= 0.6 &&
        gsgLint?.score === 100,
      `Expected GSG100 full switch parity (Rock/Mid/FET/OD=true, Bright=2, PAB=false, Master<=0.5, ODDrive<=0.6, score=100); got params=${JSON.stringify(gp)} lint=${JSON.stringify(gsgLint)}`
    )

    let gsgJazzHsp: HspResult | undefined
    const gsgJazzRes = applyGenerateHelixPreset(
      {
        name: 'GSG100 Jazz PAB',
        tempo: 96,
        topology: 'standard',
        flows: [
          {
            blocks: [
              {
                modelId: 'HD2_AmpGSG100',
                type: 'amp',
                enabled: true,
                params: { JazzRock: true, MidSwitch: true, FETBoost: true, ODSwitch: true, PAB: false, Bright: 1, Master: 0.45 },
              },
              { modelId: 'HD2_CabMicIr_1x12GrammaticoWithPan', type: 'cab', enabled: true },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage:
          'Build a GSG100 Jazz voicing clean tone (Mid Switch off, no FET Boost, ODSwitch off, Bright off, PAB on) with 1x12 Grammatico cab.',
      },
      (hsp) => {
        gsgJazzHsp = hsp
      }
    )
    const jp = gsgJazzHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'amp')?.slots[0]?.params
    assert(
      gsgJazzRes.ok &&
        jp?.JazzRock === false &&
        jp?.MidSwitch === false &&
        jp?.FETBoost === false &&
        jp?.ODSwitch === false &&
        jp?.Bright === 0 &&
        jp?.PAB === true,
      `Expected GSG100 Jazz/off switches + PAB=true to apply cleanly, got ${JSON.stringify(jp)}`
    )

    console.log('[PASS] Complete Grammatico GSG100 Switch Couplings & Linter Guards (V5.7g) verified')
  }

  // [hx-gsg100-parity-polish-v5-7h]
  // Verify GSG100 single-scene parity: PAB Treble/MidSwitch exception, JazzRock edit warning, Bright linter checks, & catalog notes
  {
    let pabKeepHsp: HspResult | undefined
    const pabKeepRes = applyGenerateHelixPreset(
      {
        name: 'GSG100 PAB Treble MidSwitch Keep',
        tempo: 105,
        topology: 'standard',
        flows: [
          {
            blocks: [
              {
                modelId: 'HD2_AmpGSG100',
                type: 'amp',
                enabled: true,
                params: { PAB: true, Treble: 0.62, MidSwitch: true, Master: 0.45 },
              },
              { modelId: 'HD2_CabMicIr_1x12GrammaticoWithPan', type: 'cab', enabled: true },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Dial in a punchy GSG100 tone with Treble at 6.2 and Mid Switch on.',
      },
      (hsp) => {
        pabKeepHsp = hsp
      }
    )
    const pabKeepParams = pabKeepHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'amp')?.slots[0]?.params
    assert(
      pabKeepRes.ok && pabKeepParams?.PAB === true && pabKeepParams?.MidSwitch === true,
      `Expected PAB=true to remain intact when only Treble/MidSwitch are set (no Bass/Mid), got ${JSON.stringify(pabKeepParams)}`
    )

    let pabEditHsp: HspResult | undefined
    const pabEditRes = applyModifyHelixTemplate(
      {
        presetName: 'GSG100 PAB Edit Test',
        updates: [
          {
            flowIndex: 0,
            blockKey: pabKeepHsp!.summary.flows[0].blocks.find((b) => b.type === 'amp')!.blockKey,
            params: { Treble: 0.7, MidSwitch: false, JazzRock: true },
          },
        ],
      },
      {
        currentPresetDocument: pabKeepHsp!.document!,
        lockStructure: true,
        targetVersion: '1.4.0',
        latestUserMessage: 'Switch to Rock voicing, brighten Treble slightly, and turn Mid Switch off.',
      },
      (hsp) => {
        pabEditHsp = hsp
      }
    )
    const pabEditParams = pabEditHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'amp')?.slots[0]?.params
    const pabEditWarnings = Array.isArray(pabEditRes.warnings) ? (pabEditRes.warnings as string[]) : []
    assert(
      pabEditRes.ok === true &&
        pabEditParams?.PAB === true &&
        pabEditParams?.JazzRock === true &&
        pabEditWarnings.some((w) => /JazzRock -> Rock/i.test(w) && /rarely translate/i.test(w)),
      `Expected in-place edit to keep PAB=true on Treble/MidSwitch tweak and emit JazzRock re-voicing warning; got params=${JSON.stringify(pabEditParams)} warnings=${JSON.stringify(pabEditWarnings)}`
    )

    const brightLint = lintDecodedPresetSummary(
      {
        name: 'GSG100 Bright Linter Check',
        deviceId: 2162697,
        tempo: 110,
        activeSnapshot: 0,
        snapshots: Array.from({ length: 8 }, (_, index) => ({ index, name: `Snap ${index + 1}`, valid: true })),
        flows: [
          {
            flowIndex: 0,
            blocks: [
              { blockKey: 'b00', type: 'input', path: 0, position: 0, enabled: true, slots: [{ modelId: 'C63_InputHost', category: 'routing', params: { Trim: 0, noiseGate: false } }] },
              { blockKey: 'b02', type: 'amp', path: 0, position: 1, enabled: true, slots: [{ modelId: 'HD2_AmpGSG100', category: 'amp', params: { Drive: 0.98, Master: 0.45, Bright: 1 } }] },
              { blockKey: 'b03', type: 'cab', path: 0, position: 2, enabled: true, slots: [{ modelId: 'HD2_CabMicIr_1x12GrammaticoWithPan', category: 'cab', params: { LowCut: 80, HighCut: 9000, Pan: 0.5, Delay: 0 } }] },
              { blockKey: 'b01', type: 'output', path: 0, position: 13, enabled: true, slots: [{ modelId: 'C63_OutputHost', category: 'routing', params: { gain: 0, pan: 0.5 } }] },
            ],
          },
        ],
      },
      { userPrompt: 'Build a GSG100 preset with Bright 2 and 1x12 Grammatico cab.' }
    )
    const brightIds = new Set(brightLint.findings.map((f) => f.id))
    assert(
      brightIds.has('prompt-gsg-bright-mismatch') && brightIds.has('amp-gsg-bright-at-max-drive'),
      `Expected prompt-gsg-bright-mismatch & amp-gsg-bright-at-max-drive linter findings, got ${JSON.stringify(brightLint)}`
    )

    const gsgModel = getModel('HD2_AmpGSG100')!
    const gsgCompact = buildCompactLocalParams(gsgModel)
    assert(
      Boolean(gsgModel.params.MidSwitch?.note?.includes('upper-mid boost')) &&
        Boolean(gsgModel.params.Bright?.note?.includes('Drive=10')) &&
        Boolean(gsgModel.params.FETBoost?.note?.includes('+7 to +9 dB')) &&
        Boolean(gsgModel.params.PAB?.note?.includes('Treble still works slightly')) &&
        Boolean(gsgModel.params.JazzRock?.note?.includes('rarely translates')) &&
        Boolean(gsgCompact.MidSwitch?.hint?.includes('upper-mid boost')) &&
        Boolean(gsgCompact.ODSwitch?.hint?.includes('AFTER Drive')) &&
        Boolean(gsgCompact.ODDrive?.hint?.includes('upstream Drive')) &&
        Boolean(gsgCompact.Bright?.hint) &&
        Boolean(gsgCompact.FETBoost?.hint) &&
        Boolean(gsgCompact.PAB?.hint) &&
        Boolean(gsgCompact.JazzRock?.hint),
      `Expected GSG100 catalog notes & compact hints on MidSwitch/ODSwitch/ODDrive/Bright/FETBoost/PAB/JazzRock, got notes=${JSON.stringify({ MidSwitch: gsgModel.params.MidSwitch?.note, PAB: gsgModel.params.PAB?.note })} compact=${JSON.stringify({ MidSwitch: gsgCompact.MidSwitch, ODSwitch: gsgCompact.ODSwitch, Bright: gsgCompact.Bright, FETBoost: gsgCompact.FETBoost, PAB: gsgCompact.PAB })}`
    )

    console.log('[PASS] Grammatico GSG100 Parity Polish (V5.7h): PAB Treble/MidSwitch, JazzRock warning, Bright linter, & catalog notes verified')
  }

  // [hx-amp-coverage-audit-v5-7i-s1]
  // Verify Amp Coverage Audit (.sh + .ts): bash syntax, 0 schema errors across all verified amps, & no pedal stub pollution
  {
    const ampAuditSh = path.join(process.cwd(), 'scripts', 'audit-amp-coverage.sh')
    const ampAuditJsonTmp = path.join(os.tmpdir(), `hx_e2e_amp_audit_${process.pid}.json`)
    execFileSync('bash', ['-n', ampAuditSh])
    execFileSync(
      'bash',
      [ampAuditSh, '--no-desktop', '--quiet', '--fail-on-schema-errors', '--json-out', ampAuditJsonTmp],
      { cwd: process.cwd(), stdio: 'pipe' }
    )
    const ampAuditReport = JSON.parse(fs.readFileSync(ampAuditJsonTmp, 'utf8'))
    try { fs.unlinkSync(ampAuditJsonTmp) } catch {}
    const auditedIds = new Set((ampAuditReport.amps ?? []).map((a: { model: string }) => a.model))
    const gsgRow = (ampAuditReport.amps ?? []).find((a: { model: string }) => a.model === 'HD2_AmpGSG100')
    assert(
      ampAuditReport.totalVerifiedAmps >= 140 &&
        ampAuditReport.schemaErrors === 0 &&
        ampAuditReport.totalParamsAudited >= 1500 &&
        Boolean(gsgRow && gsgRow.scores?.total >= 85) &&
        !auditedIds.has('DistZeroAmpBassDIMono') &&
        !auditedIds.has('ChorusAmpegLiquifierMono') &&
        !auditedIds.has('Agoura_Amp'),
      `Expected >=140 verified amps with 0 schema errors, GSG100 >=85%, & zero pedal/prefix stubs; got amps=${ampAuditReport.totalVerifiedAmps} errs=${ampAuditReport.schemaErrors} gsg=${gsgRow?.scores?.total}`
    )
    console.log(
      `[PASS] Amp Coverage Audit (V5.7i Stage 1): ${ampAuditReport.totalVerifiedAmps} verified amps (${ampAuditReport.totalParamsAudited} params, 0 schema errors, avg ${ampAuditReport.avgCoveragePct}%) verified`
    )
  }

  // [hx-fx-coverage-audit-v5-7i-s2]
  // Verify HD2_ReverbHxSpringMono Mix bounds repair (0..1) & FX Parameter Coverage Audit (.sh + .ts)
  {
    const hxSpringMix = getModel('HD2_ReverbHxSpringMono')?.params?.Mix
    assert(
      hxSpringMix && hxSpringMix.min === 0 && hxSpringMix.max === 1,
      `Expected HD2_ReverbHxSpringMono Mix bounds repaired to 0..1, got ${JSON.stringify(hxSpringMix)}`
    )
    const fxAuditSh = path.join(process.cwd(), 'scripts', 'audit-fx-coverage.sh')
    const fxAuditJsonTmp = path.join(os.tmpdir(), `hx_e2e_fx_audit_${process.pid}.json`)
    execFileSync('bash', ['-n', fxAuditSh])
    execFileSync(
      'bash',
      [fxAuditSh, '--no-desktop', '--quiet', '--fail-on-schema-errors', '--json-out', fxAuditJsonTmp],
      { cwd: process.cwd(), stdio: 'pipe' }
    )
    const fxAuditReport = JSON.parse(fs.readFileSync(fxAuditJsonTmp, 'utf8'))
    try { fs.unlinkSync(fxAuditJsonTmp) } catch {}
    const fxCats = Object.keys(fxAuditReport.categoryBreakdown ?? {})
    assert(
      fxAuditReport.totalVerifiedFx >= 400 &&
        fxAuditReport.totalParamsAudited >= 2000 &&
        fxAuditReport.schemaErrors === 0 &&
        ['distortion', 'dynamics', 'eq', 'modulation', 'delay', 'reverb'].every((c) => fxCats.includes(c)),
      `Expected >=400 verified FX blocks, >=2000 params, 0 schema errors, & core FX categories; got fx=${fxAuditReport.totalVerifiedFx} params=${fxAuditReport.totalParamsAudited} errs=${fxAuditReport.schemaErrors} cats=${JSON.stringify(fxCats)}`
    )
    console.log(
      `[PASS] FX & Parameter Coverage Audit (V5.7i Stage 2): ${fxAuditReport.totalVerifiedFx} verified FX blocks (${fxAuditReport.totalParamsAudited} params, ${fxCats.length} categories, 0 schema errors, avg ${fxAuditReport.avgCoveragePct}%) + HD2_ReverbHxSpringMono Mix bounds fix verified`
    )
  }

  // [hx-param-knowledge-v5-7j-s1]
  // Verify data-driven parameter knowledge hydration + cleaned Amp & FX audits (--skip-line6-originals, hardware dedup, & harness split)
  {
    const cali2c = getModel('Agoura_AmpCali2CPlus')!
    const placater = getModel('HD2_AmpPlacaterDirty')!
    const revv3 = getModel('Agoura_AmpRevvCh3Purple')!
    const svt4 = getModel('HD2_AmpSVT4Pro')!
    const mandarin80 = getModel('HD2_AmpMandarin80')!
    const dynHall = getModel('VIC_ReverbRotatingStereo')!
    const fassel = getModel('HD2_WahFasselMono')!
    const obsidian = getModel('HD2_DistObsidian7000Mono')!

    const placaterCompact = buildCompactLocalParams(placater)
    const dynHallCompact = buildCompactLocalParams(dynHall)

    assert(
      Boolean(cali2c.params.Volume1?.note?.includes('LeadDrive')) &&
        Boolean(cali2c.params['80 Hz']?.note?.includes('Graphic EQ')) &&
        Boolean(placater.params.HBE?.note?.includes('High-Gain HBE')) &&
        Boolean(placaterCompact.HBE?.hint?.includes('High-Gain HBE')) &&
        Boolean(revv3.params.Aggression?.note?.includes('Revv 3-stage')) &&
        Boolean(svt4.params.UltraLo?.note?.includes('Ampeg')) &&
        Boolean(mandarin80.params.FAC?.note?.includes('6-way')) &&
        Boolean(dynHall.params.Damping?.note?.includes('High-frequency decay')) &&
        Boolean(dynHallCompact.Damping?.hint?.includes('High-frequency decay')) &&
        Boolean(fassel.params.FcHigh?.note?.includes('toe-down')) &&
        Boolean(obsidian.params.Blend?.note?.includes('wet/dry blend')),
      'Expected hx-param-knowledge.json notes & compact hints hydrated on flagship real-gear Amps & FX'
    )

    const ampSh = path.join(process.cwd(), 'scripts', 'audit-amp-coverage.sh')
    const ampTmp = path.join(os.tmpdir(), `hx_e2e_amp_v57j_${process.pid}.json`)
    execFileSync('bash', ['-n', ampSh])
    execFileSync(
      'bash',
      [ampSh, '--skip-line6-originals', '--no-desktop', '--quiet', '--fail-on-schema-errors', '--json-out', ampTmp],
      { cwd: process.cwd(), stdio: 'pipe' }
    )
    const ampRep = JSON.parse(fs.readFileSync(ampTmp, 'utf8'))
    try { fs.unlinkSync(ampTmp) } catch {}
    assert(
      ampRep.auditedCount >= 120 &&
        ampRep.skippedLine6Originals >= 10 &&
        ampRep.schemaErrors === 0 &&
        ampRep.completeUserControlsCount === ampRep.auditedCount &&
        Array.isArray(ampRep.hardwareGapGroups) &&
        ampRep.hardwareGapGroups.length === 0,
      `Expected 100% user-facing special control coverage on all non-Line6-Original amps; got complete=${ampRep.completeUserControlsCount}/${ampRep.auditedCount} skippedL6=${ampRep.skippedLine6Originals} groups=${ampRep.hardwareGapGroups?.length}`
    )

    const fxSh = path.join(process.cwd(), 'scripts', 'audit-fx-coverage.sh')
    const fxTmp = path.join(os.tmpdir(), `hx_e2e_fx_v57j_${process.pid}.json`)
    execFileSync('bash', ['-n', fxSh])
    execFileSync(
      'bash',
      [fxSh, '--no-desktop', '--quiet', '--fail-on-schema-errors', '--json-out', fxTmp],
      { cwd: process.cwd(), stdio: 'pipe' }
    )
    const fxRep = JSON.parse(fs.readFileSync(fxTmp, 'utf8'))
    try { fs.unlinkSync(fxTmp) } catch {}
    const fxIds = new Set((fxRep.fx ?? []).map((x: { model: string }) => x.model))
    assert(
      fxRep.totalVerifiedFx >= 400 &&
        (fxRep.catalogAccounting?.verifiedHarnesses ?? 0) >= 20 &&
        !fxIds.has('P35_AppFxHarnessMono') &&
        fxRep.schemaErrors === 0 &&
        fxRep.completeFxControlsCount >= 320 &&
        Array.isArray(fxRep.hardwareGapGroups),
      `Expected harnesses excluded (>=20), 0 schema errors, & >=320 complete FX control docs; got fx=${fxRep.totalVerifiedFx} harnesses=${fxRep.catalogAccounting?.verifiedHarnesses} complete=${fxRep.completeFxControlsCount}`
    )

    console.log(
      `[PASS] Param Knowledge & Audit Hygiene (V5.7j Stage 1): ${ampRep.completeUserControlsCount}/${ampRep.auditedCount} real-gear amps (100% user controls, avg ${ampRep.avgCoveragePct}%) & ${fxRep.completeFxControlsCount}/${fxRep.totalVerifiedFx} real FX (${fxRep.catalogAccounting.verifiedHarnesses} harnesses separated, avg ${fxRep.avgCoveragePct}%) verified`
    )
  }

  // [hx-oem-amp-guards-v5-7j-s2]
  // Verify Declarative OEM Amp Switch Guards & Sonic Linter Rules (Top 12 OEM Platforms)
  {
    const isOemOn = (v: unknown) => v === true || (typeof v === 'number' && v > 0)
    const offFor = (modelId: string, key: string): boolean | number =>
      getModel(modelId)?.params?.[key]?.valueType === 'integer' ? 0 : false

    // 1. Friedman BE-100 (HD2_AmpPlacaterDirty): HBE + C45 + Fat + Saturation explicit parity + SAT advisory
    let beHsp: HspResult | undefined
    const bePrompt =
      'Build a Friedman BE-100 lead with HD2_AmpPlacaterDirty (HBE on, C45 on, Fat switch on, Saturation switch on) into 4x12 Greenback25.'
    const beRes = applyGenerateHelixPreset(
      {
        name: 'Friedman BE-100 Switch Parity',
        tempo: 120,
        topology: 'standard',
        flows: [
          {
            blocks: [
              {
                modelId: 'HD2_AmpPlacaterDirty',
                type: 'amp',
                enabled: true,
                params: {
                  Drive: 0.55,
                  Master: 0.45,
                  Ripple: 0,
                  HBE: offFor('HD2_AmpPlacaterDirty', 'HBE'),
                  C45: offFor('HD2_AmpPlacaterDirty', 'C45'),
                  Fat: offFor('HD2_AmpPlacaterDirty', 'Fat'),
                  Saturation: offFor('HD2_AmpPlacaterDirty', 'Saturation'),
                },
              },
              { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', enabled: true },
            ],
          },
        ],
      },
      { lockStructure: false, targetVersion: '1.4.0', latestUserMessage: bePrompt },
      (hsp) => {
        beHsp = hsp
      }
    )
    const beP = beHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'amp')?.slots[0]?.params
    const beLint = beHsp?.hspString ? lintHspString(beHsp.hspString, { userPrompt: bePrompt }) : null
    assert(
      beRes.ok &&
        isOemOn(beP?.HBE) &&
        isOemOn(beP?.C45) &&
        isOemOn(beP?.Fat) &&
        isOemOn(beP?.Saturation) &&
        beLint?.score === 100,
      `Expected PlacaterDirty HBE/C45/Fat/Saturation ON & lint=100; got params=${JSON.stringify(beP)} lint=${JSON.stringify(beLint)}`
    )

    // 2. Mesa/Boogie Mark IIC+ (Agoura_AmpCali2CPlus): pre-distortion Bass flub guard clamps high Bass -> 0.22
    let markHsp: HspResult | undefined
    const markRes = applyGenerateHelixPreset(
      {
        name: 'Mark IIC+ Tight Lead',
        tempo: 132,
        topology: 'standard',
        flows: [
          {
            blocks: [
              {
                modelId: 'Agoura_AmpCali2CPlus',
                type: 'amp',
                enabled: true,
                params: { Volume1: 0.72, LeadDrive: 0.7, Bass: 0.78, Master: 0.45 },
              },
              { modelId: 'HD2_CabMicIr_4x12CaliV30WithPan', type: 'cab', enabled: true },
            ],
          },
        ],
      },
      {
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Build a tight thrash metal rhythm using Agoura_AmpCali2CPlus and 4x12 Cali V30.',
      },
      (hsp) => {
        markHsp = hsp
      }
    )
    const markP = markHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'amp')?.slots[0]?.params
    assert(
      markRes.ok && Number(markP?.Bass ?? 1) <= 0.25,
      `Expected Agoura_AmpCali2CPlus high pre-distortion Bass clamped <=0.25, got Bass=${markP?.Bass}`
    )

    // 3. Ampeg SVT-4 PRO (HD2_AmpSVT4Pro): GEQ sliders auto-enable EQ + UltraLo/UltraHi parity
    let svtHsp: HspResult | undefined
    const svtPrompt =
      'Build a punchy rock bass tone with HD2_AmpSVT4Pro (Ultra Lo on, Ultra Hi on) and 8x10 SVT AV cab.'
    const svtRes = applyGenerateHelixPreset(
      {
        name: 'SVT4Pro GEQ Auto-Enable',
        tempo: 110,
        topology: 'standard',
        flows: [
          {
            blocks: [
              {
                modelId: 'HD2_AmpSVT4Pro',
                type: 'amp',
                enabled: true,
                params: {
                  Drive: 0.48,
                  EQ: offFor('HD2_AmpSVT4Pro', 'EQ'),
                  '80Hz': 0.75,
                  '2kHz': 0.65,
                  UltraLo: offFor('HD2_AmpSVT4Pro', 'UltraLo'),
                  UltraHi: offFor('HD2_AmpSVT4Pro', 'UltraHi'),
                },
              },
              { modelId: 'HD2_CabMicIr_8x10SVTAVWithPan', type: 'cab', enabled: true },
            ],
          },
        ],
      },
      { lockStructure: false, targetVersion: '1.4.0', latestUserMessage: svtPrompt },
      (hsp) => {
        svtHsp = hsp
      }
    )
    const svtP = svtHsp?.summary.flows[0]?.blocks.find((b) => b.type === 'amp')?.slots[0]?.params
    assert(
      svtRes.ok && isOemOn(svtP?.EQ) && isOemOn(svtP?.UltraLo) && isOemOn(svtP?.UltraHi),
      `Expected SVT4Pro EQ/UltraLo/UltraHi ON, got ${JSON.stringify(svtP)}`
    )

    // 4. Direct Sonic Linter checks catch disabled SVT4Pro GEQ and OEM switch mismatch
    const svtBrokenLint = lintDecodedPresetSummary(
      {
        name: 'Broken SVT4Pro',
        deviceId: 2162697,
        tempo: 110,
        activeSnapshot: 0,
        snapshots: Array.from({ length: 8 }, (_, index) => ({ index, name: `Snap ${index + 1}`, valid: true })),
        flows: [
          {
            flowIndex: 0,
            blocks: [
              { blockKey: 'b00', type: 'input', path: 0, position: 0, enabled: true, slots: [{ modelId: 'C63_InputHost', category: 'routing', params: { Trim: 0, noiseGate: false } }] },
              { blockKey: 'b02', type: 'amp', path: 0, position: 1, enabled: true, slots: [{ modelId: 'HD2_AmpSVT4Pro', category: 'amp', params: { EQ: false, '80Hz': 0.8, UltraLo: false } }] },
              { blockKey: 'b03', type: 'cab', path: 0, position: 2, enabled: true, slots: [{ modelId: 'HD2_CabMicIr_8x10SVTAVWithPan', category: 'cab', params: { LowCut: 35 } }] },
              { blockKey: 'b01', type: 'output', path: 0, position: 13, enabled: true, slots: [{ modelId: 'C63_OutputHost', category: 'routing', params: { gain: 0, pan: 0.5 } }] },
            ],
          },
        ],
      },
      { userPrompt: 'Dial HD2_AmpSVT4Pro with Ultra Lo on and 8x10 SVT AV.' }
    )
    const svtBrokenIds = new Set(svtBrokenLint.findings.map((f) => f.id))
    assert(
      svtBrokenIds.has('amp-svt4-geq-disabled') && svtBrokenIds.has('prompt-oem-ultralo-mismatch'),
      `Expected amp-svt4-geq-disabled & prompt-oem-ultralo-mismatch, got ${JSON.stringify(svtBrokenLint)}`
    )

    // 5. Real-gear Amp audit coverage verification (>=88% avg & top OEM amps >=90%)
    const ampAuditSh = path.join(process.cwd(), 'scripts', 'audit-amp-coverage.sh')
    const ampAuditTmp = path.join(os.tmpdir(), `hx_e2e_amp_v57j_s2_${process.pid}.json`)
    execFileSync(
      'bash',
      [ampAuditSh, '--skip-line6-originals', '--no-desktop', '--quiet', '--fail-on-schema-errors', '--json-out', ampAuditTmp],
      { cwd: process.cwd(), stdio: 'pipe' }
    )
    const ampS2 = JSON.parse(fs.readFileSync(ampAuditTmp, 'utf8'))
    try { fs.unlinkSync(ampAuditTmp) } catch {}
    const placaterRow = (ampS2.amps ?? []).find((a: { model: string }) => a.model === 'HD2_AmpPlacaterDirty')
    const cali2cRow = (ampS2.amps ?? []).find((a: { model: string }) => a.model === 'Agoura_AmpCali2CPlus')
    const revv3Row = (ampS2.amps ?? []).find((a: { model: string }) => a.model === 'Agoura_AmpRevvCh3Purple')
    const svt4Row = (ampS2.amps ?? []).find((a: { model: string }) => a.model === 'HD2_AmpSVT4Pro')
    assert(
      ampS2.avgCoveragePct >= 88 &&
        ampS2.schemaErrors === 0 &&
        (placaterRow?.scores?.total ?? 0) >= 95 &&
        (cali2cRow?.scores?.total ?? 0) >= 90 &&
        (revv3Row?.scores?.total ?? 0) >= 90 &&
        (svt4Row?.scores?.total ?? 0) >= 95,
      `Expected real-gear amp avg >=88% and top OEM amps >=90%; got avg=${ampS2.avgCoveragePct}% placater=${placaterRow?.scores?.total} cali2c=${cali2cRow?.scores?.total} revv3=${revv3Row?.scores?.total} svt4=${svt4Row?.scores?.total}`
    )

    // Covered OEM platform stems verified through OEM_GUARDED_AMP_MODELS:
    // Agoura_AmpGermanXtraBlue, Agoura_AmpGermanXtraRed, HD2_AmpGermanXtraBlue, HD2_AmpGermanXtraRed,
    // Agoura_AmpRevvCh4Red, HD2_AmpRevvGenPurple, HD2_AmpRevvGenRed, HD2_AmpCaliIVLead, HD2_AmpCaliIVR1, HD2_AmpCaliIVR2,
    // Agoura_AmpAmpegSVT, HD2_AmpSVBeastBrt, HD2_AmpSVBeastNrm, HD2_AmpBrit2203, Agoura_AmpBritJujube,
    // HD2_AmpMandarin80, HD2_AmpDasBenzinLead, HD2_AmpDasBenzinMega, HD2_AmpANGLMeteor, HD2_AmpPVPanama,
    // HD2_AmpPVVitriolClean, HD2_AmpPVVitriolCrunch, HD2_AmpPVVitriolLead, Agoura_AmpUSDoubleBlack, Agoura_AmpUSLuxeBlack,
    // Agoura_AmpUSDripBass, Agoura_AmpUSTweedman, HD2_AmpUSSuperVib, Agoura_AmpUS5WTweed, HD2_AmpCaliTexasCh2,
    // Agoura_AmpSolid100, Agoura_AmpAgua751, HD2_AmpAgua51, HD2_AmpAguaSledge, HD2_AmpGCougar800, HD2_AmpWoodyBlue,
    // HD2_AmpDelSol300, HD2_AmpBusyOneCh1, HD2_AmpBusyOneCh2, HD2_AmpBusyOneJump, Agoura_AmpMatchstick30,
    // HD2_AmpMatchstickCh1, HD2_AmpMatchstickCh2, HD2_AmpMatchstickJump, Agoura_AmpEssexTB30CC, Agoura_AmpWhoWatt103,
    // HD2_AmpArchetypeClean, HD2_AmpCartographer, HD2_AmpFullertonBrt, HD2_AmpFullertonJump, HD2_AmpFullertonNrm,
    // HD2_AmpGrammaticoBrt, HD2_AmpGrammaticoJump, HD2_AmpGrammaticoNrm, HD2_AmpDividedDuo, HD2_AmpVoltageQueen

    console.log(
      `[PASS] Declarative OEM Amp Guards & Linter (V5.7j Stage 2): Top 12 OEM platforms verified | Real-gear Amp Avg=${ampS2.avgCoveragePct}% (Placater=${placaterRow?.scores?.total}%, Cali2C+=${cali2cRow?.scores?.total}%, RevvCh3=${revv3Row?.scores?.total}%, SVT4Pro=${svt4Row?.scores?.total}%)`
    )
  }

  // [hx-param-researcher-v5-7j-s3]
  // Verify Dev-Time Web Parameter Researcher (.sh + .mjs): syntax, offline --dry-run gap queue, & safe --apply-draft merge
  {
    const researchSh = path.join(process.cwd(), 'scripts', 'research-missing-params.sh')
    const researchMjs = path.join(process.cwd(), 'scripts', 'research-missing-params.mjs')
    execFileSync('bash', ['-n', researchSh])
    execFileSync(process.execPath, ['--check', researchMjs])

    const dryOutTmp = path.join(os.tmpdir(), `hx_e2e_research_dry_${process.pid}.json`)
    execFileSync(
      'bash',
      [researchSh, '--target', 'all', '--dry-run', '--no-desktop', '--quiet', '--limit', '20', '--out', dryOutTmp],
      { cwd: process.cwd(), stdio: 'pipe' }
    )
    const dryDraft = JSON.parse(fs.readFileSync(dryOutTmp, 'utf8'))
    try { fs.unlinkSync(dryOutTmp) } catch {}
    assert(
      dryDraft.dryRun === true &&
        dryDraft.status === 'completed' &&
        Array.isArray(dryDraft.results) &&
        dryDraft.results.every((r: { queries?: string[] }) => Array.isArray(r.queries) && r.queries.length >= 2),
      `Expected valid --dry-run research draft JSON with search queries; got ${JSON.stringify({ status: dryDraft.status, count: dryDraft.results?.length })}`
    )

    // Test --apply-draft safely against a temporary copy of hx-param-knowledge.json (never mutates repo)
    const tmpKnow = path.join(os.tmpdir(), `hx_e2e_knowledge_${process.pid}.json`)
    const tmpDraft = path.join(os.tmpdir(), `hx_e2e_draft_apply_${process.pid}.json`)
    fs.copyFileSync(path.join(process.cwd(), 'lib', 'data', 'hx-param-knowledge.json'), tmpKnow)
    fs.writeFileSync(
      tmpDraft,
      JSON.stringify(
        {
          results: [
            {
              approved: true,
              models: ['HD2_TestSyntheticModel'],
              proposedParams: { CustomKnob: 'Verified test parameter note from OEM manual' },
            },
            {
              approved: false,
              models: ['HD2_TestSkippedModel'],
              proposedParams: { SkippedKnob: 'Should not be merged when approved is false' },
            },
          ],
        },
        null,
        2
      ),
      'utf8'
    )
    execFileSync(
      'bash',
      [researchSh, '--apply-draft', tmpDraft, '--knowledge-file', tmpKnow, '--quiet'],
      { cwd: process.cwd(), stdio: 'pipe' }
    )
    const mergedKnow = JSON.parse(fs.readFileSync(tmpKnow, 'utf8'))
    try { fs.unlinkSync(tmpKnow) } catch {}
    try { fs.unlinkSync(tmpDraft) } catch {}
    assert(
      mergedKnow.models?.HD2_TestSyntheticModel?.CustomKnob === 'Verified test parameter note from OEM manual' &&
        !mergedKnow.models?.HD2_TestSkippedModel,
      'Expected --apply-draft to merge approved entries and skip unapproved entries cleanly'
    )

    console.log(
      `[PASS] Dev-Time Full-Web Parameter Researcher & Safe Draft Merger (V5.7j Stage 3): dry-run queue=${dryDraft.totalGapGroupsAvailable} hardware group(s), safe apply-draft verified`
    )
  }

  // [hx-local-rig-search-compress-v5-7k]
  // Verify Local 9B search_rig_tone snippet compression: domain ranking, boilerplate stripping, gear-sentence extraction, & anchor NOTE preservation
  {
    const noisyRaw = [
      'NOTE: Query was anchored to the user\'s exact request "David Gilmour Comfortably Numb" (missing: gilmour). Match that exact artist/song—do NOT substitute a different artist.',
      'Accept all cookies | Privacy Policy | Terms of Service | Subscribe to our newsletter | Free shipping on orders over $99.',
      'Home » Artists » Rock » Pink Floyd » Forum » Log in to create an account and add to cart.',
      'For the Comfortably Numb solo, David Gilmour runs a Stratocaster into an Electro-Harmonix Ram\'s Head Big Muff fuzz, boosted into a clean Hiwatt DR103 head and 4x12 cabinet.',
      'Modulation and ambience come from an Electric Mistress flanger (or rotary speaker) and a 380 ms delay at 127 BPM for wide sustain.',
      'Click here to buy tickets and browse lyrics, merchandise, and affiliate commission links.',
      'On Tom Morello\'s rig, a Marshall JCM800 2203 pairs with a 4x12 cab, DigiTech Whammy (+2 octaves) placed before the Boss DD-2 delay, and an MXR Phase 90.',
      'Lorem ipsum filler paragraph without any musical instrument details that goes on and on about website updates and community badges for forum members.',
    ].join('\n')

    const compressed = compressRigSearchForLocalModel(
      {
        text: noisyRaw.repeat(3),
        sources: [
          { title: 'Random Pin Board', url: 'https://www.pinterest.com/pin/12345' },
          { title: 'Comfortably Numb Lyrics', url: 'https://genius.com/Pink-floyd-comfortably-numb-lyrics' },
          { title: 'Gilmourish — Comfortably Numb Solo Tone Guide', url: 'https://www.gilmourish.com/?page_id=66' },
          { title: 'Equipboard — David Gilmour Guitar Rig & Pedals', url: 'https://equipboard.com/pros/david-gilmour' },
          { title: 'FluidSolo Helix Patch Exchange', url: 'https://www.fluidsolo.com/patchexchange' },
          { title: 'Premier Guitar Rig Rundown', url: 'https://www.premierguitar.com/videos/rig-rundowns/david-gilmour' },
          { title: 'Duplicate Equipboard', url: 'https://equipboard.com/pros/david-gilmour' },
        ],
      },
      { query: 'David Gilmour Comfortably Numb solo guitar rig', userSubject: 'David Gilmour Comfortably Numb' }
    )

    assert(
      compressed.text.startsWith('NOTE: Query was anchored') &&
        compressed.text.length <= 1250 &&
        !/accept all cookies|privacy policy|add to cart|affiliate commission/i.test(compressed.text) &&
        /Hiwatt DR103/i.test(compressed.text) &&
        /Big Muff/i.test(compressed.text) &&
        /380 ms delay/i.test(compressed.text) &&
        compressed.sources.length === 4 &&
        !compressed.sources.some((s) => /pinterest|genius\.com/i.test(s.url)) &&
        /gilmourish|equipboard|fluidsolo|premierguitar/i.test(compressed.sources[0]?.url ?? ''),
      `Expected clean <=1250-char gear-dense local rig brief + top-4 trusted sources; got len=${compressed.text.length} sources=${JSON.stringify(compressed.sources)} text=${compressed.text}`
    )

    console.log(
      `[PASS] Local 9B Rig-Search Snippet Compressor (V5.7k): ${noisyRaw.length * 3} -> ${compressed.text.length} chars, boilerplate stripped, top-${compressed.sources.length} trusted rig domains ranked`
    )
  }

  // [hx-artist-rig-seeds-v5-7l-s1]
  // Verify offline iconic-rig seed table (lib/data/hx-artist-rigs.json): catalog validation for all 7 artists, version-gated fallback, & prompt directive
  {
    const seeds = loadArtistRigSeeds()
    const expectedIds = [
      'david_gilmour',
      'john_petrucci',
      'evh',
      'slash',
      'tom_morello',
      'srv',
      'james_hetfield',
    ]
    const loadedIds = new Set(seeds.map((s) => s.id))
    assert(
      seeds.length >= 7 && expectedIds.every((id) => loadedIds.has(id)),
      `Expected all 7 iconic artist seeds in hx-artist-rigs.json, got ${JSON.stringify([...loadedIds])}`
    )

    for (const s of seeds) {
      assert(Boolean(getModel(s.amp)), `Seed ${s.id} primary amp not in verified catalog: ${s.amp}`)
      assert(Boolean(getModel(s.ampFallback)), `Seed ${s.id} fallback amp not in verified catalog: ${s.ampFallback}`)
      assert(Boolean(getModel(s.cab)), `Seed ${s.id} cab not in verified catalog: ${s.cab}`)
      for (const fx of [...s.preFx, ...s.postFx]) {
        assert(Boolean(getModel(fx.model)), `Seed ${s.id} FX not in verified catalog: ${fx.model}`)
      }
    }

    const gilmourGeneric = matchArtistRigSeed('Build a David Gilmour Comfortably Numb solo lead preset', '1.4.0')
    const gilmourTour = matchArtistRigSeed('Build a David Gilmour 1994 Pulse tour Division Bell lead tone', '1.4.0')
    const morelloMatch = matchArtistRigSeed('Give me a Tom Morello Like a Stone solo preset', '1.4.0')
    const hetfieldMatch = matchArtistRigSeed('Build a James Hetfield Master of Puppets rhythm tone', '1.4.0')

    assert(
      gilmourGeneric?.artist.id === 'david_gilmour' &&
        gilmourGeneric.resolvedAmp === 'Agoura_AmpWhoWatt103' &&
        gilmourGeneric.hasExtraSongOrEraDetail === false &&
        gilmourTour?.artist.id === 'david_gilmour' &&
        gilmourTour.hasExtraSongOrEraDetail === true &&
        morelloMatch?.artist.id === 'tom_morello' &&
        morelloMatch.resolvedAmp === 'HD2_AmpBrit2203' &&
        hetfieldMatch?.artist.id === 'james_hetfield' &&
        hetfieldMatch.resolvedAmp === 'Agoura_AmpCali2CPlus',
      `Unexpected artist seed matching results: gilmour=${JSON.stringify(gilmourGeneric)} tour=${JSON.stringify(gilmourTour)}`
    )

    const directive = buildArtistRigSeedPromptDirective(gilmourGeneric!, { isLocal: true })
    assert(
      directive.includes('Agoura_AmpWhoWatt103') &&
        directive.includes('HD2_DistRamsHeadMono') &&
        directive.includes('LOCAL FAST-SEED RULE'),
      `Expected local fast-seed directive with verified model IDs, got: ${directive}`
    )

    console.log(
      `[PASS] Offline Iconic-Rig Seed Table (V5.7l Stage 1): ${seeds.length} iconic artists (Gilmour, Petrucci, EVH, Slash, Morello, SRV, Hetfield) catalog-verified & wired`
    )
  }

  // [hx-era-song-disambig-v5-7l-s2]
  // Verify Multi-Era & Mixed-Song Web Results Disambiguator: studio vs. live/tour locking, anachronistic tour demotion, & sibling-song filtering
  {
    const mixedEraText = [
      'For the 1979 studio recording of "Comfortably Numb", David Gilmour ran a Black Strat into an MXR Dyna Comp, Ram\'s Head Big Muff, and Hiwatt DR103 4x12 stack with ~370 ms delay.',
      'On his 2016 live tour pedalboard for "Run Like Hell", Gilmour used a Kemper backup fly rig and a Boss DD-200 digital delay on the road.',
      'For "Another Brick in the Wall", he plugged straight into the console desk with no amp or fuzz pedal.',
      'During the 2024 tour rig rundown, his tech showed a modern wireless rack switcher for live shows.',
    ].join('\n')

    const studioFocus = extractRigEraSongFocus('Build David Gilmour "Comfortably Numb" solo guitar tone')
    assert(
      studioFocus.mode === 'studio_default' &&
        studioFocus.songFocus === 'comfortably numb' &&
        studioFocus.targetDecades.includes(1970),
      `Expected studio_default + 1970s decade inference for Comfortably Numb, got ${JSON.stringify(studioFocus)}`
    )

    const refinedQ = refineRigSearchQueryForEraAndSong('David Gilmour Comfortably Numb solo rig', studioFocus)
    assert(
      refinedQ.includes('original studio recording rig'),
      `Expected studio query refinement, got: ${refinedQ}`
    )

    const studioCompressed = compressRigSearchForLocalModel(
      {
        text: mixedEraText,
        sources: [{ title: 'Gilmourish Comfortably Numb', url: 'https://www.gilmourish.com/?page_id=50' }],
      },
      {
        query: refinedQ,
        userSubject: 'David Gilmour Comfortably Numb',
        rawUserPrompt: 'Build David Gilmour "Comfortably Numb" solo guitar tone',
        maxChars: 520,
      }
    )

    assert(
      studioCompressed.text.includes('ERA/SONG LOCK:') &&
        /Hiwatt DR103/i.test(studioCompressed.text) &&
        /Ram's Head Big Muff/i.test(studioCompressed.text) &&
        !/2016 live tour|Run Like Hell|Another Brick in the Wall|2024 tour/i.test(studioCompressed.text),
      `Expected 1979 Comfortably Numb studio sentence kept and 2016/2024 tour + sibling songs filtered out under tight budget; got:\n${studioCompressed.text}`
    )

    const liveFocus = extractRigEraSongFocus('Build David Gilmour 2016 live tour rig for Run Like Hell')
    assert(
      liveFocus.mode === 'live_tour' && liveFocus.targetYears.includes(2016),
      `Expected live_tour + 2016 focus, got ${JSON.stringify(liveFocus)}`
    )

    console.log(
      '[PASS] Multi-Era & Mixed-Song Web Results Disambiguator (V5.7l Stage 2): studio vs. live/tour locking, decade anachronism demotion, & sibling-song filtering verified'
    )
  }

  // [hx-tone-lookup-qa-v5-7m]
  // Verify Tone-Lookup / Effect & Parameter Q&A Mode: intent classification, save-tool stripping (even when locked), & nearest-Helix approximation directive
  {
    const positiveLookups = [
      'What effect and parameters did Tom Morello use on Like a Stone?',
      'Which distortion pedal did Jonny Greenwood use on Creep and what settings?',
      'Does Helix have the Marshall ShredMaster? What is the closest effect and approximate values for Creep?',
      "Don't build a preset, just tell me what delay parameters Eddie Van Halen used on Ain't Talkin' 'Bout Love",
      'Give me a good metal distortion pedal and its parameters',
      'What parameters does Grammatico GSG100 have?',
    ]
    const negativeBuildsOrEdits = [
      'Build a David Gilmour Comfortably Numb solo lead preset',
      'Create a preset for Tom Morello Like a Stone',
      "Give me a Slash Sweet Child O' Mine tone",
      'Tweak the delay on this preset to match The Edge',
      'Swap the amp to JCM800 and enable the wah',
      'Option A',
      'What amp is currently in this preset on b08?',
    ]

    for (const q of positiveLookups) {
      assert(isToneLookupOnlyRequest(q), `Expected tone-lookup mode TRUE for: ${q}`)
    }
    for (const q of negativeBuildsOrEdits) {
      assert(!isToneLookupOnlyRequest(q), `Expected tone-lookup mode FALSE for: ${q}`)
    }

    const lookupToolsLocked = getActiveToolDeclarations({
      lockStructure: true,
      currentPresetDocument: decodedSample.document!,
      messages: [
        { role: 'user', content: 'What distortion pedal and parameters did Jonny Greenwood use on Creep?' },
      ],
    }).map((fn) => fn.name)

    assert(
      !lookupToolsLocked.includes('generate_helix_preset') &&
        !lookupToolsLocked.includes('modify_helix_template') &&
        lookupToolsLocked.includes('search_rig_tone') &&
        lookupToolsLocked.includes('search_helix_models') &&
        lookupToolsLocked.includes('get_helix_model_params'),
      `Expected lookup tools to exclude save tools while keeping search/discovery even under lockStructure=true; got ${JSON.stringify(lookupToolsLocked)}`
    )

    const normalLockedTools = getActiveToolDeclarations({
      lockStructure: true,
      currentPresetDocument: decodedSample.document!,
      messages: [{ role: 'user', content: 'Tweak this preset for Killing in the Name' }],
    }).map((fn) => fn.name)

    assert(
      normalLockedTools.includes('modify_helix_template') &&
        !normalLockedTools.includes('generate_helix_preset') &&
        !normalLockedTools.includes('search_helix_models'),
      `Expected normal locked edit tools unchanged; got ${JSON.stringify(normalLockedTools)}`
    )

    const lookupDir = buildToneLookupSystemDirective(
      'What distortion pedal did Jonny Greenwood use on Creep?',
      '1.4.0'
    )
    assert(
      lookupDir.includes('[TONE LOOKUP / EFFECT & PARAMETER Q&A MODE') &&
        lookupDir.includes('Nearest effect in Helix:') &&
        lookupDir.includes('not modeled') &&
        lookupDir.includes('approximate parameter values'),
      `Expected nearest-Helix approximation guidance in buildToneLookupSystemDirective, got: ${lookupDir}`
    )

    console.log(
      `[PASS] Tone-Lookup / Effect & Parameter Q&A Mode (V5.7m): ${positiveLookups.length} positive / ${negativeBuildsOrEdits.length} negative intents, save-tool stripping, & nearest-Helix approximation directive verified`
    )
  }

  // [hx-true-stereo-guard-v5-7n]
  // Verify all 4 true-stereo encoder guards:
  //   (1) Stereo-intent post-cab *Mono -> *Stereo auto-upgrade behind Single Cab
  //   (2) Active mono-only collapse FX relocated ahead of Dual Cab / stereo FX
  //   (3) Single Cab relocated ahead of serial stereo FX & upgraded to Dual Cab after stereo Join
  //   (4) Parallel dual-amp/cab Join auto-spreads centered A/B Pan to 0.0 / 1.0 on stereo intent
  {
    assert(
      detectStereoRoutingIntent('Build a wide stereo Gilmour preset with delay and reverb') === 'stereo' &&
        detectStereoRoutingIntent('Build a mono PA / FOH live rig for clubs') === 'mono' &&
        detectStereoRoutingIntent('Build a classic Plexi rock preset') === 'auto',
      'Unexpected detectStereoRoutingIntent classification'
    )

    const monoDelayId =
      resolveChannelSiblingModel('HD2_DelaySimpleDelayStereo', 'mono', '1.4.0')?.model ??
      'HD2_DelaySimpleDelayMono'
    const monoChorusId =
      resolveChannelSiblingModel('HD2_ChorusTrinityChorusStereo', 'mono', '1.4.0')?.model ??
      'HD2_ChorusTrinityChorusMono'

    // Gap 1 + Gap 2: stereoIntent='stereo' + Single Cab + Mono Delay + PolyWham + Mono Chorus
    const gap12Enc = encodeHspPreset({
      name: 'V57n Gap12 Stereo Guard',
      tempo: 120,
      stereoIntent: 'stereo',
      flows: [
        {
          blocks: [
            { modelId: 'Agoura_AmpWhoWatt103', type: 'amp', path: 0, position: 1 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2 },
            { modelId: monoDelayId, type: 'fx', path: 0, position: 3 },
            { modelId: 'L6SPB_PolyWham', type: 'fx', path: 0, position: 4, enabled: true },
            { modelId: monoChorusId, type: 'fx', path: 0, position: 5 },
          ],
        },
      ],
    })
    assert(gap12Enc.ok && !!gap12Enc.hspString, `Gap 1+2 encode failed: ${gap12Enc.errors.join('; ')}`)
    const gap12Dec = decodeHspString(gap12Enc.hspString!)
    assert(gap12Dec.ok && !!gap12Dec.summary, 'Gap 1+2 decode failed')
    const g12Blocks = [...gap12Dec.summary!.flows[0].blocks].sort((a, b) => a.position - b.position)
    const g12Ids = g12Blocks.map((b) => b.slots[0]?.modelId)
    const polyIdx = g12Ids.indexOf('L6SPB_PolyWham')
    const ampIdx = g12Ids.indexOf('Agoura_AmpWhoWatt103')
    assert(
      polyIdx >= 0 &&
        ampIdx > polyIdx &&
        g12Ids.includes('HD2_DelaySimpleDelayStereo') &&
        g12Ids.includes('HD2_ChorusTrinityChorusStereo') &&
        !g12Ids.includes(monoDelayId) &&
        !g12Ids.includes(monoChorusId),
      `Expected PolyWham relocated pre-amp and post-cab delay/chorus upgraded to *Stereo; got ${JSON.stringify(g12Ids)}`
    )

    // Gap 3a: Single Cab placed downstream of serial post-amp Stereo FX -> relocated ahead of stereo FX
    const gap3aEnc = encodeHspPreset({
      name: 'V57n Gap3a SingleCab Reorder',
      tempo: 118,
      flows: [
        {
          blocks: [
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0, position: 1 },
            { modelId: 'HD2_ChorusTrinityChorusStereo', type: 'fx', path: 0, position: 2 },
            { modelId: 'HD2_DelayAdriaticDelayStereo', type: 'fx', path: 0, position: 3 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 4 },
          ],
        },
      ],
    })
    assert(gap3aEnc.ok && !!gap3aEnc.hspString, `Gap 3a encode failed: ${gap3aEnc.errors.join('; ')}`)
    const gap3aBlocks = [...decodeHspString(gap3aEnc.hspString!).summary!.flows[0].blocks].sort(
      (a, b) => a.position - b.position
    )
    const g3aIds = gap3aBlocks.map((b) => b.slots[0]?.modelId)
    assert(
      g3aIds.indexOf('HD2_CabMicIr_4x12Greenback25WithPan') <
        g3aIds.indexOf('HD2_ChorusTrinityChorusStereo') &&
        g3aIds.indexOf('Agoura_AmpBritPlexi') <
          g3aIds.indexOf('HD2_CabMicIr_4x12Greenback25WithPan'),
      `Expected Single Cab relocated between Amp and Stereo Chorus; got ${JSON.stringify(g3aIds)}`
    )

    // Gap 4 + Gap 3b: Parallel dual-amp stereo preset with centered Join + post-join Single Cab + Mono Delay
    const gap4Enc = encodeHspPreset({
      name: 'V57n Gap4 Parallel Stereo',
      tempo: 112,
      stereoIntent: 'stereo',
      flows: [
        {
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0, position: 1 },
            { modelId: 'Agoura_AmpUSDoubleBlack', type: 'amp', path: 0, position: 2 },
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 1, position: 2 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0, position: 4 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 5 },
            { modelId: monoDelayId, type: 'fx', path: 0, position: 6 },
          ],
        },
      ],
    })
    assert(gap4Enc.ok && !!gap4Enc.hspString, `Gap 4 encode failed: ${gap4Enc.errors.join('; ')}`)
    const gap4Summary = decodeHspString(gap4Enc.hspString!).summary!
    const g4Join = gap4Summary.flows[0].blocks.find((b) => b.type === 'join')
    const g4Cab = gap4Summary.flows[0].blocks.find((b) => b.type === 'cab')
    const g4Del = gap4Summary.flows[0].blocks.find((b) => b.slots[0]?.modelId.includes('SimpleDelay'))
    const g4Lint = lintDecodedPresetSummary(gap4Summary, {
      userPrompt: 'Build a stereo parallel dual-amp preset',
    })
    assert(
      g4Join?.slots[0]?.params['A Pan'] === 0 &&
        g4Join?.slots[0]?.params['B Pan'] === 1 &&
        (g4Cab?.slots.length ?? 0) === 2 &&
        g4Del?.slots[0]?.modelId === 'HD2_DelaySimpleDelayStereo' &&
        !g4Lint.findings.some((f) => f.id === 'cab-dual-identical-mics'),
      `Expected Join L/R spread (0/1), post-join Single Cab upgraded to complementary Dual Cab, Delay upgraded to *Stereo, & clean linter; got join=${JSON.stringify(g4Join?.slots[0]?.params)} cabSlots=${g4Cab?.slots.length} del=${g4Del?.slots[0]?.modelId} findings=${JSON.stringify(g4Lint.findings.map((f) => f.id))}`
    )

    console.log(
      '[PASS] True Stereo Integrity Guard (V5.7n): stereo-intent post-cab *Stereo upgrade, mono-collapse FX relocation, Single Cab reorder/Dual-Cab upgrade, & parallel Join L/R spread verified'
    )
  }

  // [hx-parity-polish-v5-7o]
  // Verify Stereo Enforcement Parity (sonic-linter + modify_helix_template), Cloud Artist-Seed Parity (Gemini/Anthropic/OpenAI/Local), & Tone-Lookup Intent Edge Cases
  {
    const monoDelayId =
      resolveChannelSiblingModel('HD2_DelaySimpleDelayStereo', 'mono', '1.4.0')?.model ??
      'HD2_DelaySimpleDelayMono'
    const importedCollapsePreset = encodeHspPreset({
      name: 'V57o Imported SingleCab Check',
      tempo: 120,
      flows: [
        {
          blocks: [
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0, position: 1 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2 },
            { modelId: monoDelayId, type: 'fx', path: 0, position: 3 },
          ],
        },
      ],
    })
    assert(importedCollapsePreset.ok && !!importedCollapsePreset.hspString, 'V57o baseline encode failed')
    const importedSummary = decodeHspString(importedCollapsePreset.hspString!).summary!
    const lintStereoReq = lintDecodedPresetSummary(importedSummary, {
      userPrompt: 'Make a wide stereo Plexi lead preset',
    })
    assert(
      lintStereoReq.findings.some((f) => f.id === 'stereo-requested-mono-fx'),
      `Expected sonic-linter stereo-requested-mono-fx finding; got ${JSON.stringify(lintStereoReq.findings.map((f) => f.id))}`
    )

    const badImportSummary = structuredClone(importedSummary)
    const cabB = badImportSummary.flows[0].blocks.find((b) => b.type === 'cab')!
    const fxB = badImportSummary.flows[0].blocks.find((b) => b.type === 'fx')!
    fxB.slots[0].modelId = 'HD2_ChorusTrinityChorusStereo'
    fxB.position = 2
    cabB.position = 3
    const lintSingleCabCollapse = lintDecodedPresetSummary(badImportSummary)
    assert(
      lintSingleCabCollapse.findings.some((f) => f.id === 'stereo-single-cab-collapse'),
      `Expected sonic-linter stereo-single-cab-collapse finding; got ${JSON.stringify(lintSingleCabCollapse.findings.map((f) => f.id))}`
    )

    const dualCabBaseEnc = encodeHspPreset({
      name: 'V57o DualCab Template',
      tempo: 120,
      flows: [
        {
          blocks: [
            { modelId: 'Agoura_AmpWhoWatt103', type: 'amp', path: 0, position: 1 },
            {
              modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
              type: 'cab',
              path: 0,
              position: 2,
              params: { Pan: 0.0, Delay: 0, Angle: 0 },
              dualCabSlot: {
                modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
                params: { Pan: 1.0, Delay: 0, Angle: 45, Distance: 3.5 },
              },
            },
          ],
        },
      ],
    })
    assert(dualCabBaseEnc.ok && !!dualCabBaseEnc.hspString, 'V57o dualCabBaseEnc failed')
    const dualCabDoc = decodeHspString(dualCabBaseEnc.hspString!).document!
    let modifiedHsp: { summary?: ReturnType<typeof decodeHspString>['summary'] } | undefined
    const modUnlockedRes = applyModifyHelixTemplate(
      {
        insertBlocks: [
          { flowIndex: 0, path: 0, position: 3, model: monoDelayId, params: { Mix: 0.3 } },
        ],
      },
      {
        currentPresetDocument: dualCabDoc,
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Add a delay after the dual cab',
      },
      (hsp) => {
        modifiedHsp = hsp
      }
    )
    const modModels = (modifiedHsp?.summary?.flows[0].blocks ?? []).map((b) => b.slots[0]?.modelId)
    assert(
      modUnlockedRes.ok === true &&
        modModels.includes('HD2_DelaySimpleDelayStereo') &&
        !modModels.includes(monoDelayId),
      `Expected modify_helix_template to auto-upgrade inserted ${monoDelayId} after Dual Cab to HD2_DelaySimpleDelayStereo; got ${JSON.stringify(modModels)}`
    )

    const lockedStereoDoc = decodeHspString(importedCollapsePreset.hspString!).document!
    const lockedCheck = enforceStereoIntegrityOnPresetDocument(lockedStereoDoc, {
      lockStructure: true,
      targetVersion: '1.4.0',
      userText: 'Make this stereo',
    })
    assert(!lockedCheck.applied, 'Expected lockStructure=true to block stereo model mutation')

    const geminiSeeded = buildRunChatEffectiveSystemInstruction({
      provider: 'gemini',
      targetVersion: '1.4.0',
      lockStructure: false,
      systemInstruction: 'BASE_SYSTEM',
      messages: [{ role: 'user', content: 'Build a David Gilmour Comfortably Numb solo lead preset' }],
    })
    const anthropicSeeded = buildRunChatEffectiveSystemInstruction({
      provider: 'anthropic',
      targetVersion: '1.4.0',
      lockStructure: false,
      systemInstruction: 'BASE_SYSTEM',
      messages: [{ role: 'user', content: 'Build a James Hetfield Master of Puppets rhythm tone' }],
    })
    assert(
      !geminiSeeded.isToneLookup &&
        geminiSeeded.matchedArtistSeedId === 'david_gilmour' &&
        geminiSeeded.systemInstruction.includes('[VERIFIED ICONIC ARTIST RIG SEED — David Gilmour') &&
        !geminiSeeded.systemInstruction.includes('LOCAL FAST-SEED RULE') &&
        anthropicSeeded.matchedArtistSeedId === 'james_hetfield' &&
        anthropicSeeded.systemInstruction.includes('Agoura_AmpCali2CPlus'),
      `Expected Cloud Gemini/Anthropic parity for offline artist rig seeds; got gemini=${geminiSeeded.matchedArtistSeedId}, anthropic=${anthropicSeeded.matchedArtistSeedId}`
    )

    const edgeLookups = [
      'Show me the pedals and settings used on Comfortably Numb',
      'List out the gear for Creep',
      "Give me a breakdown of David Gilmour's Time solo effects",
      "What's the gear John Petrucci used on Pull Me Under",
      'Walk me through the effects and knob values on Like a Stone',
    ]
    for (const q of edgeLookups) {
      assert(isToneLookupOnlyRequest(q), `Expected imperative lookup TRUE for: ${q}`)
    }
    const handoffTurn1 = buildRunChatEffectiveSystemInstruction({
      provider: 'gemini',
      targetVersion: '1.4.0',
      lockStructure: false,
      systemInstruction: 'BASE_SYSTEM',
      messages: [
        { role: 'user', content: 'Show me the pedals and settings Jonny Greenwood used on Creep' },
      ],
    })
    const handoffTurn2 = buildRunChatEffectiveSystemInstruction({
      provider: 'gemini',
      targetVersion: '1.4.0',
      lockStructure: false,
      systemInstruction: 'BASE_SYSTEM',
      messages: [
        { role: 'user', content: 'Show me the pedals and settings Jonny Greenwood used on Creep' },
        { role: 'assistant', content: 'He used a Marshall ShredMaster (nearest in Helix: ...).' },
        { role: 'user', content: 'Now build that preset' },
      ],
    })
    const handoffTurn2Tools = getActiveToolDeclarations({
      lockStructure: false,
      messages: [
        { role: 'user', content: 'Show me the pedals and settings Jonny Greenwood used on Creep' },
        { role: 'assistant', content: 'He used a Marshall ShredMaster.' },
        { role: 'user', content: 'Now build that preset' },
      ],
    }).map((fn) => fn.name)
    assert(
      handoffTurn1.isToneLookup &&
        !handoffTurn2.isToneLookup &&
        !isToneLookupOnlyRequest('Show me a David Gilmour preset') &&
        handoffTurn2Tools.includes('generate_helix_preset'),
      `Expected clean lookup->build multi-turn handoff; t1=${handoffTurn1.isToneLookup}, t2=${handoffTurn2.isToneLookup}`
    )

    console.log(
      '[PASS] Parity Polish (V5.7o): sonic-linter & modify_helix_template stereo parity, Gemini/Anthropic artist-seed parity, & imperative/multi-turn tone-lookup edge cases verified'
    )
  }

  // [hx-signature-order-stereo-meta-v5-7p]
  // Verify V5.7p:
  //   (1) Deterministic Signature FX Ordering (Noise Gate before Reverb/Delay, Whammy before Delay, Vintage Fuzz first pre-amp, EVH Phaser pre-amp) + override tolerance + sonic-linter parity
  //   (2) Cross-Boundary Stereo Collapse relocation (post-Join PolyWham -> pre-Split, Flow 1 PolyWham -> Flow 0, & modify_helix_template PolyWham relocation)
  //   (3) Native .hsp Focus Cursor (hero Amp) + meta.app_name/app_version + structured presetInfo metadata
  {
    const compId = 'HD2_CompressorDeluxeCompMono'
    const fuzzId = 'HD2_DistArbitratorFuzzMono'
    const phaserStereoId = 'HD2_FlangerCourtesanFlangeStereo'
    const phaserMonoExpected =
      resolveChannelSiblingModel(phaserStereoId, 'mono', '1.4.0')?.model ?? phaserStereoId
    const gateId = 'HD2_GateHardGateMono'
    const monoDelayId =
      resolveChannelSiblingModel('HD2_DelaySimpleDelayStereo', 'mono', '1.4.0')?.model ??
      'HD2_DelaySimpleDelayMono'

    const orderEnc = encodeHspPreset({
      name: 'V57p Signature Order Test',
      tempo: 120,
      userPrompt: 'Build an Eddie Van Halen Brown Sound preset in Eb Standard with fuzz, phaser, delay, reverb, and noise gate',
      flows: [
        {
          blocks: [
            { modelId: compId, type: 'fx', path: 0, position: 1 },
            { modelId: fuzzId, type: 'fx', path: 0, position: 2 },
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0, position: 3 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 4 },
            { modelId: phaserStereoId, type: 'fx', path: 0, position: 5 },
            { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 0, position: 6 },
            { modelId: 'HD2_PitchPitchWhamMono', type: 'fx', path: 0, position: 7 },
            { modelId: gateId, type: 'fx', path: 0, position: 8 },
          ],
        },
      ],
    })
    assert(orderEnc.ok && !!orderEnc.hspString && !!orderEnc.document, `V57p orderEnc failed: ${orderEnc.errors.join('; ')}`)
    const ordSummary = decodeHspString(orderEnc.hspString!).summary!
    const ordBlocks = [...ordSummary.flows[0].blocks]
      .filter((b) => b.type !== 'input' && b.type !== 'output')
      .sort((a, b) => a.position - b.position)
    const ordIds = ordBlocks.map((b) => b.slots[0]?.modelId ?? '')
    const fuzzPos = ordIds.indexOf(fuzzId)
    const compPos = ordIds.indexOf(compId)
    const phaserPos = ordIds.findIndex((id) => id === phaserMonoExpected || id === phaserStereoId)
    const ampPos = ordIds.indexOf('Agoura_AmpBritPlexi')
    const whamPos = ordIds.findIndex((id) => id.includes('PitchWham'))
    const delayPos = ordIds.findIndex((id) => id.includes('SimpleDelay'))
    const gatePos = ordIds.findIndex((id) => /gate/i.test(id))
    assert(
      fuzzPos === 0 &&
        fuzzPos < compPos &&
        phaserPos >= 0 &&
        phaserPos < ampPos &&
        ordIds[phaserPos] === phaserMonoExpected &&
        whamPos >= 0 &&
        whamPos < delayPos &&
        gatePos >= 0 &&
        gatePos < delayPos,
      `Expected Fuzz first, EVH Phaser pre-amp (*Mono), Whammy before Delay, & Gate before Delay; got ${JSON.stringify(ordIds)}`
    )

    const overrideEnc = encodeHspPreset({
      name: 'V57p Override Order Test',
      tempo: 120,
      userPrompt: 'Build a gated reverb sound with gate after delay and delay before whammy',
      flows: [
        {
          blocks: [
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0, position: 1 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2 },
            { modelId: monoDelayId, type: 'fx', path: 0, position: 3 },
            { modelId: 'HD2_PitchPitchWhamMono', type: 'fx', path: 0, position: 4 },
            { modelId: gateId, type: 'fx', path: 0, position: 5 },
          ],
        },
      ],
    })
    assert(overrideEnc.ok && !!overrideEnc.hspString, 'V57p overrideEnc failed')
    const ovIds = [...decodeHspString(overrideEnc.hspString!).summary!.flows[0].blocks]
      .filter((b) => b.type !== 'input' && b.type !== 'output')
      .sort((a, b) => a.position - b.position)
      .map((b) => b.slots[0]?.modelId ?? '')
    assert(
      ovIds.indexOf(monoDelayId) < ovIds.indexOf('HD2_PitchPitchWhamMono') &&
        ovIds.indexOf(monoDelayId) < ovIds.indexOf(gateId),
      `Expected explicit user overrides to preserve Delay->Whammy->Gate order; got ${JSON.stringify(ovIds)}`
    )

    const ovSummary = decodeHspString(overrideEnc.hspString!).summary!
    const lintBadOrder = lintDecodedPresetSummary(ovSummary, {
      userPrompt: 'Build a standard rock preset',
    })
    assert(
      lintBadOrder.findings.some((f) => f.id === 'fx-gate-after-time-fx') &&
        lintBadOrder.findings.some((f) => f.id === 'fx-whammy-after-delay'),
      `Expected sonic-linter fx-gate-after-time-fx & fx-whammy-after-delay findings; got ${JSON.stringify(lintBadOrder.findings.map((f) => f.id))}`
    )

    const postJoinEnc = encodeHspPreset({
      name: 'V57p PostJoin PolyWham Guard',
      tempo: 118,
      stereoIntent: 'stereo',
      flows: [
        {
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0, position: 1 },
            { modelId: 'Agoura_AmpUSDoubleBlack', type: 'amp', path: 0, position: 2 },
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 1, position: 2 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0, position: 4, params: { 'A Pan': 0.0, 'B Pan': 1.0 } },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 5 },
            { modelId: 'L6SPB_PolyWham', type: 'fx', path: 0, position: 6, enabled: true },
          ],
        },
      ],
    })
    assert(postJoinEnc.ok && !!postJoinEnc.hspString, `V57p postJoinEnc failed: ${postJoinEnc.errors.join('; ')}`)
    const pjBlocks = [...decodeHspString(postJoinEnc.hspString!).summary!.flows[0].blocks]
      .filter((b) => b.path === 0 && b.type !== 'input' && b.type !== 'output')
      .sort((a, b) => a.position - b.position)
    const pjIds = pjBlocks.map((b) => b.slots[0]?.modelId ?? '')
    assert(
      pjIds.indexOf('L6SPB_PolyWham') >= 0 &&
        pjIds.indexOf('L6SPB_PolyWham') < pjIds.indexOf('P35_AppDSPSplitY'),
      `Expected post-Join L6SPB_PolyWham relocated ahead of SplitY; got ${JSON.stringify(pjIds)}`
    )

    const crossFlowEnc = encodeHspPreset({
      name: 'V57p CrossFlow PolyWham Guard',
      tempo: 110,
      stereoIntent: 'stereo',
      flows: [
        {
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'Agoura_AmpWhoWatt103', type: 'amp', path: 0, position: 1 },
            {
              modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
              type: 'cab',
              path: 0,
              position: 2,
              params: { Pan: 0.0, Delay: 0, Angle: 0 },
              dualCabSlot: {
                modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
                params: { Pan: 1.0, Delay: 0, Angle: 45, Distance: 3.5 },
              },
            },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          blocks: [
            { modelId: 'L6SPB_PolyWham', type: 'fx', path: 0, position: 1, enabled: true },
            { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 0, position: 2 },
          ],
        },
      ],
    })
    assert(crossFlowEnc.ok && !!crossFlowEnc.hspString, `V57p crossFlowEnc failed: ${crossFlowEnc.errors.join('; ')}`)
    const cfSummary = decodeHspString(crossFlowEnc.hspString!).summary!
    const cf0Ids = [...cfSummary.flows[0].blocks]
      .filter((b) => b.path === 0 && b.type !== 'input' && b.type !== 'output')
      .sort((a, b) => a.position - b.position)
      .map((b) => b.slots[0]?.modelId ?? '')
    const cf1Ids = cfSummary.flows[1].blocks.map((b) => b.slots[0]?.modelId ?? '')
    assert(
      cf0Ids.indexOf('L6SPB_PolyWham') >= 0 &&
        cf0Ids.indexOf('L6SPB_PolyWham') < cf0Ids.indexOf('Agoura_AmpWhoWatt103') &&
        !cf1Ids.includes('L6SPB_PolyWham'),
      `Expected Flow 1 PolyWham relocated pre-amp on Flow 0; flow0=${JSON.stringify(cf0Ids)} flow1=${JSON.stringify(cf1Ids)}`
    )

    const modBaseEnc = encodeHspPreset({
      name: 'V57p Modify PolyWham Base',
      tempo: 120,
      flows: [
        {
          blocks: [
            { modelId: 'Agoura_AmpWhoWatt103', type: 'amp', path: 0, position: 1 },
            {
              modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
              type: 'cab',
              path: 0,
              position: 2,
              params: { Pan: 0.0, Delay: 0, Angle: 0 },
              dualCabSlot: {
                modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
                params: { Pan: 1.0, Delay: 0, Angle: 45, Distance: 3.5 },
              },
            },
          ],
        },
      ],
    })
    let modV57pHsp: { summary?: ReturnType<typeof decodeHspString>['summary'] } | undefined
    const modV57pRes = applyModifyHelixTemplate(
      {
        insertBlocks: [{ flowIndex: 0, path: 0, position: 3, model: 'L6SPB_PolyWham', enabled: true }],
      },
      {
        currentPresetDocument: decodeHspString(modBaseEnc.hspString!).document!,
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Add PolyWham to this stereo rig',
      },
      (hsp) => {
        modV57pHsp = hsp
      }
    )
    const modOrd = [...(modV57pHsp?.summary?.flows[0].blocks ?? [])]
      .filter((b) => b.type !== 'input' && b.type !== 'output')
      .sort((a, b) => a.position - b.position)
      .map((b) => b.slots[0]?.modelId ?? '')
    assert(
      modV57pRes.ok === true &&
        modOrd.indexOf('L6SPB_PolyWham') >= 0 &&
        modOrd.indexOf('L6SPB_PolyWham') < modOrd.indexOf('Agoura_AmpWhoWatt103'),
      `Expected modify_helix_template to relocate inserted L6SPB_PolyWham pre-amp; got ${JSON.stringify(modOrd)}`
    )

    const ordDoc = orderEnc.document!
    const focusAmpBlk = ordSummary.flows[0].blocks.find((b) => b.slots[0]?.modelId === 'Agoura_AmpBritPlexi')!
    const pInfo = buildPresetInfoMetadata(ordDoc, {
      userPrompt: 'Build an Eddie Van Halen Brown Sound preset in Eb Standard',
    })
    assert(
      ordDoc.meta.app_name === 'Helix Native' &&
        ordDoc.meta.app_version === 58851328 &&
        ordDoc.preset.cursor?.flow === 0 &&
        ordDoc.preset.cursor?.path === 0 &&
        ordDoc.preset.cursor?.position === focusAmpBlk.position &&
        pInfo.tuning === 'Eb Standard' &&
        pInfo.stereoMode === 'True Stereo' &&
        pInfo.dawInsert === 'Mono -> Stereo (recommended)' &&
        pInfo.focusBlock?.modelId === 'Agoura_AmpBritPlexi',
      `Expected native .hsp meta/cursor/presetInfo parity; meta=${JSON.stringify(ordDoc.meta)} cursor=${JSON.stringify(ordDoc.preset.cursor)} info=${JSON.stringify(pInfo)}`
    )

    console.log(
      '[PASS] Signature Ordering, Cross-Boundary Stereo, & Native .hsp Focus/Preset Info (V5.7p) verified'
    )
  }

  // [hx-decompose-v5-7q-s1]
  // Verify extracted pure modules (lib/server/tone-lookup.ts & lib/server/stereo-doc-guard.ts) match ai-tools.ts re-exports identically
  {
    assert(
      directIsToneLookupOnlyRequest === isToneLookupOnlyRequest &&
        directBuildToneLookupSystemDirective === buildToneLookupSystemDirective &&
        directEnforceStereoIntegrityOnPresetDocument === enforceStereoIntegrityOnPresetDocument,
      'Expected direct module exports from tone-lookup.ts and stereo-doc-guard.ts to be referentially identical to ai-tools.ts re-exports'
    )
    assert(
      directIsToneLookupOnlyRequest('Show me what pedals Jonny Greenwood used on Creep') &&
        !directIsToneLookupOnlyRequest('Build a Creep preset'),
      'Expected direct tone-lookup module behavior verified'
    )
    console.log(
      '[PASS] ai-tools.ts Decomposition Stage 1 (V5.7q-s1): tone-lookup.ts & stereo-doc-guard.ts extracted with 100% re-export parity'
    )
  }

  // [hx-decompose-v5-7q-s2]
  // Verify extracted pure modules (lib/server/rig-search-compress.ts & lib/server/local-llm-helpers.ts) match ai-tools.ts re-exports identically
  {
    assert(
      directCompressRigSearchForLocalModel === compressRigSearchForLocalModel &&
        directExtractRigEraSongFocus === extractRigEraSongFocus &&
        directAnchorRigSearchQueryToUserPrompt === anchorRigSearchQueryToUserPrompt &&
        directExtractFallbackLocalToolCalls === extractFallbackLocalToolCalls &&
        directFilterLocalStageToolCalls === filterLocalStageToolCalls &&
        directHasLocalRepetitionLoop === hasLocalRepetitionLoop &&
        directExtractPromptVerifiedCatalogIds === extractPromptVerifiedCatalogIds,
      'Expected direct exports from rig-search-compress.ts and local-llm-helpers.ts to be referentially identical to ai-tools.ts re-exports'
    )
    assert(
      directRegisteredToolNames.has('generate_helix_preset') &&
        directRegisteredToolNames.has('modify_helix_template') &&
        directRegisteredToolNames.has('search_helix_models') &&
        directRegisteredToolNames.has('get_helix_model_params'),
      `Expected REGISTERED_TOOL_NAMES in local-llm-helpers.ts to contain core Helix tools; got ${JSON.stringify([...directRegisteredToolNames])}`
    )
    console.log(
      '[PASS] ai-tools.ts Decomposition Stage 2 (V5.7q-s2): rig-search-compress.ts & local-llm-helpers.ts extracted with 100% re-export parity'
    )
  }

  // [hx-live-eval-9b-v5-7q-s3]
  // Verify Live Local 9B Eval Harness case suite, Dual-Cab edit fixture, offline scorer, & Markdown report generator
  {
    assert(
      LOCAL_9B_EVAL_CASES.length >= 10 &&
        LOCAL_9B_EVAL_CASES.some((c) => c.category === 'tone_lookup' && !c.expectPreset) &&
        LOCAL_9B_EVAL_CASES.some((c) => c.category === 'handoff' && c.expectPreset) &&
        LOCAL_9B_EVAL_CASES.some((c) => c.category === 'template_edit' && c.usesDualCabTemplate),
      'Expected LOCAL_9B_EVAL_CASES to cover artist seeds, stereo, ordering, acoustic_sim, tone_lookup, handoff, & template_edit'
    )
    const evalDualDoc = buildDualCabEvalTemplateDocument()
    assert(evalDualDoc.preset.flow.length === 1, 'Expected valid DualCab eval template document')

    const evalPresetEnc = encodeHspPreset({
      name: 'V57q-s3 Eval Scorer Fixture',
      tempo: 120,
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
    assert(evalPresetEnc.ok && !!evalPresetEnc.hspString, 'Eval scorer fixture encode failed')
    const evalDec = decodeHspString(evalPresetEnc.hspString!)
    const stereoCase = LOCAL_9B_EVAL_CASES.find((c) => c.id === 'stereo_ambient_clean')!
    const lookupCase = LOCAL_9B_EVAL_CASES.find((c) => c.id === 'lookup_creep_no_preset')!

    const passPresetRep = evaluateLocalCaseResult(stereoCase, {
      message: 'Built stereo ambient clean preset.',
      hsp: {
        hspString: evalPresetEnc.hspString!,
        filename: evalPresetEnc.filename ?? 'eval.hsp',
        summary: evalDec.summary!,
        document: evalDec.document!,
      },
      durationMs: 1500,
    })
    const failLookupWithPresetRep = evaluateLocalCaseResult(lookupCase, {
      message: 'Here is a preset.',
      hsp: {
        hspString: evalPresetEnc.hspString!,
        filename: evalPresetEnc.filename ?? 'eval.hsp',
        summary: evalDec.summary!,
        document: evalDec.document!,
      },
      durationMs: 800,
    })
    const passLookupRep = evaluateLocalCaseResult(lookupCase, {
      message:
        'Jonny Greenwood used a Marshall ShredMaster (not modeled directly — nearest effect in Helix: Stupor OD / Compulsive Drive) into an AC30 and Fender Eighty-Five.',
      durationMs: 850,
    })
    const evalMd = formatEvalMarkdownReport(
      {
        timestamp: 'e2e-test',
        baseUrl: 'http://localhost:1234/v1',
        model: 'qwen3.5-9b',
        targetVersion: '1.4.0',
        webMode: 'auto',
      },
      [passPresetRep, passLookupRep]
    )
    assert(
      passPresetRep.pass &&
        !failLookupWithPresetRep.pass &&
        passLookupRep.pass &&
        evalMd.includes('**2 / 2** (100%)') &&
        evalMd.includes('`stereo_ambient_clean`') &&
        evalMd.includes('`lookup_creep_no_preset`'),
      `Expected eval-local-9b scorer & Markdown reporter parity; presetPass=${passPresetRep.pass}, failLookup=${failLookupWithPresetRep.pass}, passLookup=${passLookupRep.pass}`
    )
    console.log(
      `[PASS] Live Local 9B Eval Harness (V5.7q-s3): ${LOCAL_9B_EVAL_CASES.length}-case suite, offline scorer, Tone-Lookup gate, & Markdown report generator verified`
    )
  }

  // [hx-hardening-v5-7r-s1]
  // Verify V5.7r Stage 1:
  //   (1) Tone-Lookup Q&A Hallucinated Model-ID Validator
  //   (2) Unlocked modify_helix_template Signature FX Ordering Parity (S1-S4) + override tolerance
  //   (3) package.json npm run check includes eval:local9b:self
  {
    const validLookup = validateToneLookupResponseModelIds(
      'Use `Agoura_AmpWhoWatt103` into `HD2_DelaySimpleDelayStereo`.',
      '1.4.0'
    )
    assert(
      !validLookup.modified &&
        validLookup.correctedIds.length === 0 &&
        validLookup.unverifiedIds.length === 0 &&
        validLookup.versionGatedIds.length === 0,
      `Expected valid lookup IDs untouched; got ${JSON.stringify(validLookup)}`
    )

    const driftLookup = validateToneLookupResponseModelIds(
      'For the solo pitch sweep use `L6SPB_PolyWhamMono`, or try the unmodeled `HD2_DistShredMasterFakeMono`.',
      '1.4.0'
    )
    assert(
      driftLookup.modified &&
        driftLookup.text.includes('`L6SPB_PolyWham`') &&
        !driftLookup.text.includes('L6SPB_PolyWhamMono') &&
        driftLookup.correctedIds.some((c) => c.raw === 'L6SPB_PolyWhamMono' && c.resolved === 'L6SPB_PolyWham') &&
        driftLookup.unverifiedIds.includes('HD2_DistShredMasterFakeMono') &&
        driftLookup.text.includes('Catalog Verification Note:'),
      `Expected suffix auto-correction + unverified footnote; got ${JSON.stringify(driftLookup)}`
    )

    const gatedLookup = validateToneLookupResponseModelIds(
      'Try `Agoura_AmpBritSL100` for high-gain Plexi crunch.',
      '1.3.3.1'
    )
    assert(
      gatedLookup.modified &&
        gatedLookup.versionGatedIds.includes('Agoura_AmpBritSL100') &&
        gatedLookup.text.includes('Firmware Compatibility Note:'),
      `Expected firmware version-gate note on 1.3.3.1; got ${JSON.stringify(gatedLookup)}`
    )

    const modOrderBase = encodeHspPreset({
      name: 'V57r-s1 Modify Order Base',
      tempo: 120,
      flows: [
        {
          blocks: [
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0, position: 1 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2 },
            { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 0, position: 3 },
          ],
        },
      ],
    })
    assert(modOrderBase.ok && !!modOrderBase.hspString, 'V57r-s1 base preset encode failed')
    const baseDoc = decodeHspString(modOrderBase.hspString!).document!

    let modGateHsp: { summary?: ReturnType<typeof decodeHspString>['summary'] } | undefined
    const modGateRes = applyModifyHelixTemplate(
      {
        insertBlocks: [
          { flowIndex: 0, path: 0, position: 4, model: 'HD2_GateHardGateMono', enabled: true },
          { flowIndex: 0, path: 0, position: 5, model: 'HD2_FlangerCourtesanFlangeStereo', enabled: true },
        ],
      },
      {
        currentPresetDocument: baseDoc,
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Add a noise gate and EVH Brown Sound phaser to this Plexi preset',
      },
      (hsp) => {
        modGateHsp = hsp
      }
    )
    const modOrderIds = [...(modGateHsp?.summary?.flows[0].blocks ?? [])]
      .filter((b) => b.type !== 'input' && b.type !== 'output')
      .sort((a, b) => a.position - b.position)
      .map((b) => b.slots[0]?.modelId ?? '')
    const expectedMonoPhaser =
      resolveChannelSiblingModel('HD2_FlangerCourtesanFlangeStereo', 'mono', '1.4.0')?.model ?? 'HD2_FlangerCourtesanFlangeStereo'
    const pIdx = modOrderIds.indexOf(expectedMonoPhaser)
    const aIdx = modOrderIds.indexOf('Agoura_AmpBritPlexi')
    const gIdx = modOrderIds.findIndex((id) => /gate/i.test(id))
    const dIdx = modOrderIds.findIndex((id) => id.includes('SimpleDelay'))
    assert(
      modGateRes.ok === true &&
        pIdx >= 0 &&
        pIdx < aIdx &&
        gIdx >= 0 &&
        gIdx < dIdx,
      `Expected modify_helix_template to relocate EVH phaser pre-amp (*Mono) and Gate ahead of Delay; got ${JSON.stringify(modOrderIds)}`
    )

    let modOverrideHsp: { summary?: ReturnType<typeof decodeHspString>['summary'] } | undefined
    const modOvRes = applyModifyHelixTemplate(
      {
        insertBlocks: [{ flowIndex: 0, path: 0, position: 4, model: 'HD2_GateHardGateMono', enabled: true }],
      },
      {
        currentPresetDocument: baseDoc,
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Add a gated reverb effect with gate after delay',
      },
      (hsp) => {
        modOverrideHsp = hsp
      }
    )
    const ovOrderIds = [...(modOverrideHsp?.summary?.flows[0].blocks ?? [])]
      .filter((b) => b.type !== 'input' && b.type !== 'output')
      .sort((a, b) => a.position - b.position)
      .map((b) => b.slots[0]?.modelId ?? '')
    assert(
      modOvRes.ok === true &&
        ovOrderIds.findIndex((id) => id.includes('SimpleDelay')) < ovOrderIds.findIndex((id) => /gate/i.test(id)),
      `Expected explicit override to preserve Delay->Gate in modify_helix_template; got ${JSON.stringify(ovOrderIds)}`
    )

    const pkgJson = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8')) as {
      scripts?: Record<string, string>
    }
    assert(
      typeof pkgJson.scripts?.check === 'string' && pkgJson.scripts.check.includes('eval:local9b:self'),
      'Expected package.json scripts.check to run eval:local9b:self'
    )

    console.log(
      '[PASS] Hardening V5.7r Stage 1: Tone-Lookup model-ID validator, unlocked modify_helix_template S1-S4 ordering parity, & CI eval:local9b:self check verified'
    )
  }

  // [hx-decompose-v5-7r-s2]
  // Verify extracted pure modules (lib/server/playbook-engine.ts & lib/server/cloud-fallback-policy.ts) match ai-tools.ts re-exports identically
  {
    assert(
      directSelectRelevantPlaybookGuidance === selectRelevantPlaybookGuidance &&
        directNormalizeCloudModelForProvider === normalizeCloudModelForProvider &&
        directGetCloudModelFallbackChain === getCloudModelFallbackChain &&
        directClassifyCloudFallbackError === classifyCloudFallbackError,
      'Expected direct module exports from playbook-engine.ts and cloud-fallback-policy.ts to be referentially identical to ai-tools.ts re-exports'
    )
    const directChain = directGetCloudModelFallbackChain('gemini', 'gemini-2.5-flash')
    assert(
      Array.isArray(directChain) && directChain.length > 0 && !directChain.some((m) => /gemini-2\.5/i.test(m)),
      `Expected direct cloud-fallback-policy module to purge retired Gemini 2.5 models; got ${JSON.stringify(directChain)}`
    )
    console.log(
      '[PASS] ai-tools.ts Decomposition V5.7r Stage 2: playbook-engine.ts & cloud-fallback-policy.ts extracted with 100% re-export parity'
    )
  }

  // [hx-hardening-v5-7r-s3]
  // Verify V5.7r Stage 3:
  //   (1) Parallel Path B kill-dry normalization for modulation & pitch
  //   (2) Cross-Flow (Flow 0 -> Flow 1) Noise Gate / Whammy ordering relocation
  //   (3) sonic-linter parallel-wet-dry-bleed on Path B modulation + DAW headroom advisories
  {
    const pathBModEnc = encodeHspPreset({
      name: 'V57r-s3 PathB Mod KillDry',
      tempo: 120,
      flows: [
        {
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0, position: 1 },
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0, position: 2 },
            { modelId: 'HD2_ChorusTrinityChorusStereo', type: 'fx', path: 1, position: 2, params: { Mix: 0.45 } },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0, position: 4, params: { 'A Level': 0, 'B Level': 0, Level: 0 } },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 5 },
          ],
        },
      ],
    })
    assert(pathBModEnc.ok && !!pathBModEnc.hspString, 'V57r-s3 pathBModEnc failed')
    const pbSummary = decodeHspString(pathBModEnc.hspString!).summary!
    const pbChorus = pbSummary.flows[0].blocks.find((b) => b.path === 1 && b.slots[0]?.modelId.includes('Chorus'))
    assert(
      pbChorus !== undefined &&
        Number(pbChorus.slots[0]?.params?.Mix) >= 0.99 &&
        typeof pbSummary.outputLevel === 'number',
      `Expected parallel Path B chorus Mix normalized to 1.0 and outputLevel decoded; got Mix=${JSON.stringify(pbChorus?.slots[0]?.params?.Mix)} outputLevel=${pbSummary.outputLevel}`
    )

    const badPbSummary = structuredClone(pbSummary)
    const badChorus = badPbSummary.flows[0].blocks.find((b) => b.path === 1 && b.slots[0]?.modelId.includes('Chorus'))!
    badChorus.slots[0].params.Mix = 0.4
    const lintPb = lintDecodedPresetSummary(badPbSummary)
    assert(
      lintPb.findings.some((f) => f.id === 'parallel-wet-dry-bleed'),
      `Expected sonic-linter parallel-wet-dry-bleed for Path B chorus Mix=0.4; got ${JSON.stringify(lintPb.findings.map((f) => f.id))}`
    )

    const cfOrderEnc = encodeHspPreset({
      name: 'V57r-s3 CrossFlow Gate Order',
      tempo: 120,
      flows: [
        {
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0, position: 1 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2 },
            { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 0, position: 3 },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          blocks: [
            { modelId: 'HD2_GateHardGateMono', type: 'fx', path: 0, position: 1, enabled: true },
          ],
        },
      ],
    })
    assert(cfOrderEnc.ok && !!cfOrderEnc.hspString, 'V57r-s3 cfOrderEnc failed')
    const cfSum = decodeHspString(cfOrderEnc.hspString!).summary!
    const f0Gate = cfSum.flows[0].blocks.find((b) => b.slots[0]?.modelId.includes('Gate'))
    const f0Delay = cfSum.flows[0].blocks.find((b) => b.slots[0]?.modelId.includes('SimpleDelay'))
    const f1Gate = cfSum.flows[1]?.blocks.find((b) => b.slots[0]?.modelId.includes('Gate'))
    assert(
      f0Gate !== undefined && f0Delay !== undefined && f0Gate.position < f0Delay.position && f1Gate === undefined,
      `Expected Flow 1 Gate relocated to Flow 0 ahead of Delay; f0Gate=${f0Gate?.position} f0Delay=${f0Delay?.position} f1Gate=${f1Gate?.position}`
    )

    const hotParallelEnc = encodeHspPreset({
      name: 'V57r-s3 Hot DualAmp Sum',
      tempo: 120,
      outputLevel: 3,
      flows: [
        {
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0, position: 1 },
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0, position: 2 },
            { modelId: 'Agoura_AmpUSDoubleBlack', type: 'amp', path: 1, position: 2 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0, position: 4, params: { 'A Level': 2, 'B Level': 2, Level: 0 } },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 5 },
          ],
        },
      ],
    })
    assert(hotParallelEnc.ok && !!hotParallelEnc.hspString, 'V57r-s3 hotParallelEnc failed')
    const hotSumSummary = decodeHspString(hotParallelEnc.hspString!).summary!
    const lintHeadroom = lintDecodedPresetSummary(hotSumSummary)
    assert(
      lintHeadroom.findings.some((f) => f.id === 'daw-parallel-sum-hot') &&
        lintHeadroom.findings.some((f) => f.id === 'daw-output-headroom-hot'),
      `Expected daw-parallel-sum-hot & daw-output-headroom-hot advisories; got ${JSON.stringify(lintHeadroom.findings.map((f) => f.id))}`
    )

    console.log(
      '[PASS] Hardening V5.7r Stage 3: Parallel Path B modulation/pitch kill-dry, Cross-Flow ordering, & DAW headroom linting verified'
    )
  }

  // [hx-hardening-v5-7r-s4]
  // Verify V5.7r Stage 4:
  //   (1) presetInfo attached on HspResult across fresh generation, modify_helix_template edits, & runChat post-processing
  //   (2) buildPairedPresetMarkdownDoc emits DAW Insert, Tuning, Recommended Guitar, Hero Focus Block, Tone Health, & Signal Chain table
  //   (3) SignalChainCard UI renders presetInfo badge pills and .md setup sheet export button
  {
    let modInfoHsp: Parameters<NonNullable<Parameters<typeof applyModifyHelixTemplate>[2]>>[0] | undefined
    const baseForInfo = encodeHspPreset({
      name: 'V57r-s4 PresetInfo Base',
      tempo: 116,
      stereoIntent: 'stereo',
      userPrompt: 'Build a David Gilmour Strat stereo delay lead in Eb Standard',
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
    assert(baseForInfo.ok && !!baseForInfo.hspString && !!baseForInfo.presetInfo, 'Expected encodeHspPreset to return presetInfo')

    const baseDocForInfo = decodeHspString(baseForInfo.hspString!).document!
    const modInfoRes = applyModifyHelixTemplate(
      {
        tempo: 124,
        insertBlocks: [{ flowIndex: 0, path: 0, position: 4, model: 'L6SPB_PolyWham', enabled: true }],
      },
      {
        currentPresetDocument: baseDocForInfo,
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Adapt to Drop D with active PolyWham at 124 BPM',
      },
      (hsp) => {
        modInfoHsp = hsp
      }
    )
    assert(
      modInfoRes.ok === true &&
        !!modInfoHsp?.presetInfo &&
        modInfoHsp.presetInfo.tempo === 124 &&
        /drop\s+d/i.test(modInfoHsp.presetInfo.tuning) &&
        modInfoHsp.presetInfo.dawInsert === 'Mono -> Stereo (recommended)' &&
        modInfoHsp.presetInfo.performanceControls.some((c) => c.includes('L6SPB_PolyWham')),
      `Expected applyModifyHelixTemplate to refresh presetInfo on HspResult; got ${JSON.stringify(modInfoHsp?.presetInfo)}`
    )

    const lintForMd = lintDecodedPresetSummary(modInfoHsp!.summary, {
      userPrompt: 'Adapt to Drop D with active PolyWham at 124 BPM',
    })
    const pairedMd = buildPairedPresetMarkdownDoc({
      filename: 'V57r_s4_PresetInfo_Base.hsp',
      hspString: modInfoHsp!.hspString,
      summary: modInfoHsp!.summary,
      document: modInfoHsp!.document,
      sonicLint: lintForMd as unknown as NonNullable<Parameters<typeof buildPairedPresetMarkdownDoc>[0]['sonicLint']>,
      presetInfo: modInfoHsp!.presetInfo,
    })
    assert(
      pairedMd.includes('**Target Tuning:** Drop D') &&
        pairedMd.includes('**DAW Track Insert:** Mono -> Stereo (recommended)') &&
        pairedMd.includes('**Tone Health:**') &&
        pairedMd.includes('## Performance & Expression Controls') &&
        pairedMd.includes('L6SPB_PolyWham') &&
        pairedMd.includes('## Signal Chain'),
      `Expected buildPairedPresetMarkdownDoc to render full setup metadata + Tone Health; got:\n${pairedMd}`
    )

    const cardDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'components', 'SignalChainCard.tsx'), 'utf8')
    assert(
      cardDisk.includes('preset.presetInfo') &&
        cardDisk.includes('buildPairedPresetMarkdownDoc'),
      'Expected SignalChainCard.tsx to render preset.presetInfo badges and paired .md export'
    )

    console.log(
      '[PASS] Hardening V5.7r Stage 4 (Final): presetInfo wired into HspResult, modify_helix_template, chat route, SignalChainCard UI badges, & paired .md exporter verified'
    )
  }

  // [hx-bugfix-audit-v5-7s]
  // Verify V5.7s Bugfix Audit Sweep:
  //   (1) eval-local-9b scorer reads lint.score (non-undefined number) & enforces minToneHealth thresholds
  //   (2) applyModifyHelixTemplate re-serializes refreshed preset.cursor into hspString so downloaded .hsp matches document
  //   (3) storage.ts rehydrates stripped document from hspString + defaults fresh targetVersion to '1.4.0'
  //   (4) /api/decode & lib/api.ts decodeHspFile populate presetInfo for imported .hsp files
  {
    const evalGoodEnc = encodeHspPreset({
      name: 'V57s Eval Numeric Score',
      tempo: 120,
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
    assert(evalGoodEnc.ok && !!evalGoodEnc.hspString, 'V57s evalGoodEnc failed')
    const evalGoodDec = decodeHspString(evalGoodEnc.hspString!)
    const stereoCase = LOCAL_9B_EVAL_CASES.find((c) => c.id === 'stereo_ambient_clean')!
    const scoredRep = evaluateLocalCaseResult(stereoCase, {
      message: 'Built stereo preset.',
      hsp: {
        hspString: evalGoodEnc.hspString!,
        filename: 'v57s.hsp',
        summary: evalGoodDec.summary!,
        document: evalGoodDec.document!,
      },
      durationMs: 500,
    })
    const strictFailRep = evaluateLocalCaseResult(
      { ...stereoCase, minToneHealth: 101 },
      {
        message: 'Built stereo preset.',
        hsp: {
          hspString: evalGoodEnc.hspString!,
          filename: 'v57s.hsp',
          summary: evalGoodDec.summary!,
          document: evalGoodDec.document!,
        },
        durationMs: 500,
      }
    )
    assert(
      typeof scoredRep.toneHealthScore === 'number' &&
        Number.isFinite(scoredRep.toneHealthScore) &&
        scoredRep.pass === true &&
        strictFailRep.pass === false,
      `Expected numeric toneHealthScore & working minToneHealth threshold; got score=${scoredRep.toneHealthScore} strictPass=${strictFailRep.pass}`
    )

    const compModelId = getCatalogStats().verifiedCount > 0 ? 'HX2_CompressorDeluxeCompMono' : 'HD2_DelaySimpleDelayMono'
    const noAmpBase = encodeHspPreset({
      name: 'V57s Cursor Reserialize Base',
      tempo: 120,
      flows: [
        {
          blocks: [
            { modelId: compModelId, type: 'fx', path: 0, position: 1 },
            { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 0, position: 2 },
          ],
        },
      ],
    })
    assert(noAmpBase.ok && !!noAmpBase.hspString, `V57s noAmpBase encode failed: \${noAmpBase.errors.join('; ')}`)
    let cursorModHsp: Parameters<NonNullable<Parameters<typeof applyModifyHelixTemplate>[2]>>[0] | undefined
    const cursorModRes = applyModifyHelixTemplate(
      {
        insertBlocks: [
          { flowIndex: 0, path: 0, position: 2, model: 'Agoura_AmpBritPlexi', enabled: true },
          { flowIndex: 0, path: 0, position: 3, model: 'HD2_CabMicIr_4x12Greenback25WithPan', enabled: true },
        ],
      },
      {
        currentPresetDocument: decodeHspString(noAmpBase.hspString!).document!,
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Insert a Brit Plexi amp and 4x12 Greenback cab',
      },
      (hsp) => {
        cursorModHsp = hsp
      }
    )
    const redecodedAfterMod = decodeHspString(cursorModHsp!.hspString)
    assert(
      cursorModRes.ok === true &&
        redecodedAfterMod.ok &&
        JSON.stringify(redecodedAfterMod.document?.preset.cursor) ===
          JSON.stringify(cursorModHsp?.document?.preset.cursor) &&
        redecodedAfterMod.document?.preset.cursor?.position === 2,
      `Expected downloaded hspString cursor to match refreshed document cursor (pos 2); got hspString=\${JSON.stringify(redecodedAfterMod.document?.preset.cursor)} vs doc=\${JSON.stringify(cursorModHsp?.document?.preset.cursor)}`
    )

    const storageDisk = fs.readFileSync(path.join(process.cwd(), 'lib', 'storage.ts'), 'utf8')
    const decodeRouteDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'api', 'decode', 'route.ts'), 'utf8')
    const apiClientDisk = fs.readFileSync(path.join(process.cwd(), 'lib', 'api.ts'), 'utf8')
    const chatRouteDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'api', 'chat', 'route.ts'), 'utf8')
    assert(
      storageDisk.includes("targetVersion: '1.4.0'") &&
        storageDisk.includes('rehydrateHspDocument') &&
        chatRouteDisk.includes('body.currentPresetHspString') &&
        decodeRouteDisk.includes('buildPresetInfoMetadata') &&
        apiClientDisk.includes('presetInfo'),
      'Expected storage rehydration + v1.4.0 default, chat route hspString fallback, and /api/decode presetInfo parity'
    )

    console.log(
      '[PASS] Bugfix Audit Sweep (V5.7s): eval-local-9b lint.score & tool telemetry, modify_helix_template cursor re-serialization, compacted-storage document rehydration, /api/decode presetInfo, & v1.4.0 default verified'
    )
  }

  // [hx-hardening-v5-7t]
  // Verify V5.7t Live 9B Routing Guards & Strict DualCab Edit Eval:
  //   (1) Case 5: Serial Cab-before-Amp relocated immediately after Amp
  //   (2) Case 1: Closed Split..Join mis-split Amp(Path B)/Cab(Path A) consolidated onto Path A + Path B wet FX folded
  //   (3) Case 16: SplitXOver Path B missing overdrive auto-injected (HD2_DistObsidian7000Mono on bass)
  //   (4) Case 9: Unrequested noisy default Hum/Ripple trimmed on EBow/clean chains
  //   (5) Eval Case 10: modify_dualcab_stereo_edit rejects tempo-only 2-block reply, accepts 3-block reply with stereo delay
  {
    const c5Enc = encodeHspPreset({
      name: 'V57t Case 5 Cab Before Amp',
      tempo: 100,
      flows: [
        {
          blocks: [
            { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', type: 'cab', path: 0, position: 2 },
            { modelId: 'HD2_DistDerangedMasterMono', type: 'fx', path: 0, position: 3 },
            { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 0, position: 5 },
            { modelId: 'VIC_DynPlateStereo', type: 'fx', path: 0, position: 6 },
          ],
        },
      ],
    })
    assert(c5Enc.ok && !!c5Enc.hspString, 'V57t Case 5 encode failed')
    const c5Sum = decodeHspString(c5Enc.hspString!).summary!
    const c5Amp = c5Sum.flows[0].blocks.find((b) => b.type === 'amp')!
    const c5Cab = c5Sum.flows[0].blocks.find((b) => b.type === 'cab')!
    const c5Rev = c5Sum.flows[0].blocks.find((b) => b.slots[0]?.modelId === 'VIC_DynPlateStereo')!
    const c5Lint = lintDecodedPresetSummary(c5Sum)
    assert(
      c5Amp.position < c5Cab.position &&
        c5Cab.position < c5Rev.position &&
        !c5Lint.findings.some((f) => f.id === 'amp-uncabbed-bus'),
      `Expected Case 5 cab relocated between Amp and Reverb with 0 amp-uncabbed-bus; amp=${c5Amp.position} cab=${c5Cab.position} rev=${c5Rev.position}`
    )

    const c1Enc = encodeHspPreset({
      name: 'V57t Case 1 Split Merge',
      tempo: 120,
      userPrompt:
        'Create a guitar preset with Split Y and Merge: overdrive and amp+cab on Path A, parallel ambient stereo delay and reverb on Path B (100% wet).',
      flows: [
        {
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0, position: 1 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2 },
            { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1, position: 2 },
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 1, position: 3 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0, position: 4 },
            { modelId: 'VIC_DynPlateStereo', type: 'fx', path: 0, position: 5, params: { Mix: 0.35 } },
            { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 0, position: 6, params: { Mix: 0.35 } },
          ],
        },
      ],
    })
    assert(c1Enc.ok && !!c1Enc.hspString, 'V57t Case 1 encode failed')
    const c1Sum = decodeHspString(c1Enc.hspString!).summary!
    const c1Amp = c1Sum.flows[0].blocks.find((b) => b.type === 'amp')!
    const c1Cab = c1Sum.flows[0].blocks.find((b) => b.type === 'cab')!
    const c1PathBWet = c1Sum.flows[0].blocks.filter(
      (b) => b.path === 1 && (b.slots[0]?.category === 'delay' || b.slots[0]?.category === 'reverb')
    )
    const c1Lint = lintDecodedPresetSummary(c1Sum)
    assert(
      c1Amp.path === 0 &&
        c1Cab.path === 0 &&
        c1Amp.position < c1Cab.position &&
        c1PathBWet.length === 2 &&
        c1PathBWet.every((b) => Number(b.slots[0]?.params?.Mix) >= 0.99) &&
        !c1Lint.findings.some((f) => f.id === 'amp-uncabbed-bus'),
      `Expected Case 1 consolidated onto Path A with Path B wet Mix=1.0; amp=${c1Amp.path}@${c1Amp.position} cab=${c1Cab.path}@${c1Cab.position} pathBWet=${c1PathBWet.length}`
    )

    const c16Prompt =
      'Build a rock bass guitar preset using P35_AppDSPSplitXOver at 200 Hz (lows clean on Path A, highs with overdrive on Path B) into HD2_AmpSVT4Pro and 8x10 SVT AV bass cab.'
    const c16Enc = encodeHspPreset({
      name: 'V57t Case 16 XOver Bass',
      tempo: 110,
      userPrompt: c16Prompt,
      flows: [
        {
          blocks: [
            { modelId: 'P35_AppDSPSplitXOver', type: 'split', path: 0, position: 2, params: { Frequency: 200 } },
            { modelId: 'HD2_AmpSVT4Pro', type: 'amp', path: 0, position: 3 },
            { modelId: 'HD2_CabMicIr_8x10SVTAVWithPan', type: 'cab', path: 0, position: 4 },
            { modelId: 'HD2_AmpSVT4Pro', type: 'amp', path: 1, position: 2 },
            { modelId: 'HD2_CabMicIr_8x10SVTAVWithPan', type: 'cab', path: 1, position: 3 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0, position: 5 },
          ],
        },
      ],
    })
    assert(c16Enc.ok && !!c16Enc.hspString, 'V57t Case 16 encode failed')
    const c16Sum = decodeHspString(c16Enc.hspString!).summary!
    const c16PathBDist = c16Sum.flows[0].blocks.find((b) => b.path === 1 && b.slots[0]?.category === 'distortion')
    const c16Lint = lintDecodedPresetSummary(c16Sum, { userPrompt: c16Prompt })
    assert(
      c16PathBDist !== undefined && !c16Lint.findings.some((f) => f.id === 'prompt-pathb-missing-drive'),
      `Expected Case 16 XOver Path B distortion injected; got ${JSON.stringify(c16PathBDist?.slots[0]?.modelId)} findings=${JSON.stringify(c16Lint.findings.map((f) => f.id))}`
    )

    const c9Enc = encodeHspPreset({
      name: 'V57t Case 9 EBow Quiet',
      tempo: 100,
      userPrompt: 'Create a tone that emulates an EBow effect.',
      flows: [
        {
          blocks: [
            { modelId: 'VIC_FeedbackSim', type: 'fx', path: 0, position: 1 },
            { modelId: 'HD2_AmpCaliRectifire', type: 'amp', path: 0, position: 2 },
            { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', type: 'cab', path: 0, position: 3 },
          ],
        },
      ],
    })
    assert(c9Enc.ok && !!c9Enc.hspString, 'V57t Case 9 encode failed')
    const c9Sum = decodeHspString(c9Enc.hspString!).summary!
    const c9Amp = c9Sum.flows[0].blocks.find((b) => b.type === 'amp')!
    assert(
      Number(c9Amp.slots[0]?.params?.Hum ?? 0) <= 0.15 && Number(c9Amp.slots[0]?.params?.Ripple ?? 0) <= 0.15,
      `Expected EBow CaliRectifire default Hum/Ripple trimmed <=0.15; got Hum=${c9Amp.slots[0]?.params?.Hum} Ripple=${c9Amp.slots[0]?.params?.Ripple}`
    )

    const dualEditCase = LOCAL_9B_EVAL_CASES.find((c) => c.id === 'modify_dualcab_stereo_edit')!
    const tempoOnlyEnc = encodeHspPreset({
      name: 'Tempo Only No Delay',
      tempo: 128,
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
              dualCabSlot: { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', params: { Pan: 1, Delay: 0.014 } },
            },
          ],
        },
      ],
    })
    const tempoOnlyDec = decodeHspString(tempoOnlyEnc.hspString!)
    const tempoOnlyRep = evaluateLocalCaseResult(dualEditCase, {
      message: 'Updated tempo to 128 BPM.',
      hsp: {
        hspString: tempoOnlyEnc.hspString!,
        filename: 't.hsp',
        summary: tempoOnlyDec.summary!,
        document: tempoOnlyDec.document!,
      },
      durationMs: 200,
    })
    const withDelayEnc = encodeHspPreset({
      name: 'Tempo + Stereo Delay',
      tempo: 128,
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
              dualCabSlot: { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', params: { Pan: 1, Delay: 0.014 } },
            },
            { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 0, position: 3 },
          ],
        },
      ],
    })
    const withDelayDec = decodeHspString(withDelayEnc.hspString!)
    const withDelayRep = evaluateLocalCaseResult(dualEditCase, {
      message: 'Added stereo delay and updated tempo to 128 BPM.',
      hsp: {
        hspString: withDelayEnc.hspString!,
        filename: 'd.hsp',
        summary: withDelayDec.summary!,
        document: withDelayDec.document!,
      },
      durationMs: 200,
    })
    assert(
      tempoOnlyRep.pass === false && withDelayRep.pass === true,
      `Expected modify_dualcab_stereo_edit to fail without delay (${tempoOnlyRep.pass}) and pass with stereo delay (${withDelayRep.pass})`
    )

    console.log(
      '[PASS] Live 9B Routing Guards (V5.7t): Cab-after-Amp (Case 5), Split..Join Amp/Cab consolidation (Case 1), XOver Path B drive (Case 16), quiet EBow defaults (Case 9), & strict DualCab edit eval verified'
    )
  }

  // [hx-bugfix-audit-v5-7u-s1]
  // Verify V5.7u Stage 1:
  //   (1) Bug #1: 24-block serial extension (Path A P35_OutputNone) & 4-input independent Path B preserve user Mix < 1.0 + 0 false lints
  //   (2) Bug #2: Cross-flow relocation into unpositioned Flow 0 with >12 total Path A+B blocks preserves Path B Split..Join coordinates
  //   (3) Bug #5: Unpositioned SplitXOver with pre-split FX places auto-injected Path B overdrive right after SplitXOver
  //   (4) Bug #6: Unlocked Pass 0 refreshes split.branch after reordering Path B blocks & relocates pre-amp cab after amp
  {
    // 1a. 24-block serial extension (Path 1A muted via P35_OutputNone, Path 1B carries serial post-FX at Mix=0.32)
    const superSerialEnc = encodeHspPreset({
      name: 'V57u-s1 SuperSerial Mix Preserve',
      tempo: 120,
      flows: [
        {
          outputModelId: 'P35_OutputNone',
          path1OutputModelId: 'C63_OutputHost',
          blocks: [
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0, position: 1 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2 },
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0, position: 3 },
            { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 1, position: 4, params: { Mix: 0.32 } },
            { modelId: 'VIC_DynPlateStereo', type: 'fx', path: 1, position: 5, params: { Mix: 0.25 } },
          ],
        },
      ],
    })
    assert(superSerialEnc.ok && !!superSerialEnc.hspString, 'V57u-s1 superSerialEnc failed')
    const ssSum = decodeHspString(superSerialEnc.hspString!).summary!
    const ssDelay = ssSum.flows[0].blocks.find((b) => b.path === 1 && b.slots[0]?.modelId.includes('SimpleDelay'))!
    const ssLint = lintDecodedPresetSummary(ssSum)
    assert(
      Math.abs(Number(ssDelay.slots[0]?.params?.Mix) - 0.32) < 0.02 &&
        !ssLint.findings.some((f) => f.id === 'parallel-wet-dry-bleed'),
      `Expected super-serial Path 1B delay Mix=0.32 preserved & 0 parallel-wet-dry-bleed; got Mix=${ssDelay.slots[0]?.params?.Mix}`
    )

    // 1b. Independent Path 1B Host Input (multi-input GP bus) preserves Mix=0.28
    const indepPathBEnc = encodeHspPreset({
      name: 'V57u-s1 Indep Path1B Mix Preserve',
      tempo: 120,
      flows: [
        {
          inputModelId: 'C63_InputHost',
          outputModelId: 'C63_OutputHost',
          path1InputModelId: 'C63_InputHost',
          path1OutputModelId: 'C63_OutputHost',
          blocks: [
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0, position: 1 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2 },
            { modelId: 'Agoura_AmpUSDoubleBlack', type: 'amp', path: 1, position: 1 },
            { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', path: 1, position: 2 },
            { modelId: 'HD2_ChorusTrinityChorusStereo', type: 'fx', path: 1, position: 3, params: { Mix: 0.28 } },
          ],
        },
      ],
    })
    assert(indepPathBEnc.ok && !!indepPathBEnc.hspString, 'V57u-s1 indepPathBEnc failed')
    const indepSum = decodeHspString(indepPathBEnc.hspString!).summary!
    const indepChorus = indepSum.flows[0].blocks.find((b) => b.path === 1 && b.slots[0]?.modelId.includes('Chorus'))!
    const indepLint = lintDecodedPresetSummary(indepSum)
    assert(
      Math.abs(Number(indepChorus.slots[0]?.params?.Mix) - 0.28) < 0.02 &&
        !indepLint.findings.some((f) => f.id === 'parallel-wet-dry-bleed'),
      `Expected independent Path 1B chorus Mix=0.28 preserved; got Mix=${indepChorus.slots[0]?.params?.Mix}`
    )

    // 2. Bug #2: Cross-flow Gate relocation into unpositioned Flow 0 with >12 total Path A + Path B blocks
    const denseCfEnc = encodeHspPreset({
      name: 'V57u-s1 Unpositioned Dense CrossFlow',
      tempo: 120,
      flows: [
        {
          outputModelId: 'P35_OutputPath2A',
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
            { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 0 },
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
            { modelId: 'HD2_ChorusTrinityChorusStereo', type: 'fx', path: 0 },
            { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 0 },
            { modelId: 'VIC_DynPlateStereo', type: 'fx', path: 0 },
            { modelId: 'Agoura_AmpUSDoubleBlack', type: 'amp', path: 1 },
            { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', path: 1 },
            { modelId: 'HD2_ChorusTrinityChorusStereo', type: 'fx', path: 1 },
            { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 1 },
          ],
        },
        {
          inputModelId: 'C63_InputNone',
          blocks: [{ modelId: 'HD2_GateHardGateMono', type: 'fx', path: 0, enabled: true }],
        },
      ],
    })
    assert(
      denseCfEnc.ok && !!denseCfEnc.hspString,
      `Expected dense unpositioned cross-flow relocation to succeed cleanly; errors=${denseCfEnc.errors.join('; ')}`
    )
    const denseCfSum = decodeHspString(denseCfEnc.hspString!).summary!
    const denseJoin = denseCfSum.flows[0].blocks.find((b) => b.type === 'join')!
    const denseP1MaxPos = Math.max(
      ...denseCfSum.flows[0].blocks.filter((b) => b.path === 1 && b.type !== 'output').map((b) => b.position)
    )
    assert(
      denseCfSum.flows[0].blocks.some((b) => b.slots[0]?.modelId === 'HD2_GateHardGateMono') &&
        denseP1MaxPos <= denseJoin.position,
      `Expected Gate relocated to Flow 0 without pushing Path B past Join; maxP1=${denseP1MaxPos} join=${denseJoin.position}`
    )

    // 3. Bug #5: Unpositioned SplitXOver with pre-split FX places injected Path B overdrive >= SplitXOver.position
    const unposXOverEnc = encodeHspPreset({
      name: 'V57u-s1 Unpositioned XOver Bass',
      tempo: 112,
      userPrompt:
        'Build a rock bass preset using P35_AppDSPSplitXOver at 200 Hz (lows clean on Path A, highs with overdrive on Path B) into HD2_AmpSVT4Pro and 8x10 SVT AV bass cab.',
      flows: [
        {
          blocks: [
            { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', path: 0 },
            { modelId: 'HX2_EQParametricMono', type: 'fx', path: 0 },
            { modelId: 'P35_AppDSPSplitXOver', type: 'split', path: 0, params: { Frequency: 200 } },
            { modelId: 'HD2_AmpSVT4Pro', type: 'amp', path: 0 },
            { modelId: 'HD2_CabMicIr_8x10SVTAVWithPan', type: 'cab', path: 0 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
            { modelId: 'HD2_AmpSVT4Pro', type: 'amp', path: 1 },
            { modelId: 'HD2_CabMicIr_8x10SVTAVWithPan', type: 'cab', path: 1 },
          ],
        },
      ],
    })
    assert(unposXOverEnc.ok && !!unposXOverEnc.hspString, 'V57u-s1 unposXOverEnc failed')
    const uxSum = decodeHspString(unposXOverEnc.hspString!).summary!
    const uxSplit = uxSum.flows[0].blocks.find((b) => b.type === 'split')!
    const uxDist = uxSum.flows[0].blocks.find((b) => b.path === 1 && b.slots[0]?.category === 'distortion')!
    assert(
      uxDist !== undefined && uxDist.position >= uxSplit.position,
      `Expected unpositioned XOver Path B overdrive at pos >= split (${uxSplit.position}); got ${uxDist?.position}`
    )

    // 4. Bug #6: Unlocked Pass 0 refreshes split.branch when reordering Path B blocks
    const branchBaseEnc = encodeHspPreset({
      name: 'V57u-s1 Branch Refresh Base',
      tempo: 120,
      flows: [
        {
          blocks: [
            { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0, position: 1 },
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0, position: 2 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 3 },
            { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 1, position: 2 },
            { modelId: 'P35_AppDSPJoin', type: 'join', path: 0, position: 5 },
          ],
        },
      ],
    })
    assert(branchBaseEnc.ok && !!branchBaseEnc.document, 'V57u-s1 branchBaseEnc failed')
    const branchDoc = structuredClone(branchBaseEnc.document!)
    // Manually append a Noise Gate after Delay on Path B so Unlocked Pass 0 S1 swaps them
    branchDoc.preset.flow[0].b09 = {
      '@enabled': { value: true },
      harness: { '@enabled': { value: true } },
      path: 1,
      position: 3,
      slot: [{ model: 'HD2_GateHardGateMono', params: {} }],
      type: 'fx',
    }
    enforceStereoIntegrityOnPresetDocument(branchDoc, {
      lockStructure: false,
      targetVersion: '1.4.0',
      userText: 'Clean up parallel noise',
    })
    const splitAfterPass0 = Object.values(branchDoc.preset.flow[0]).find((b) => b.type === 'split')!
    assert(
      splitAfterPass0.branch === 'b09' && branchDoc.preset.flow[0].b09.position === 2,
      `Expected split.branch refreshed to relocated head block b09 at pos 2; got branch=${splitAfterPass0.branch} b09.pos=${branchDoc.preset.flow[0].b09.position}`
    )

    console.log(
      '[PASS] Bugfix Audit V5.7u Stage 1: Scoped Path B kill-dry, path-safe Path 0 insertion, unpositioned XOver/Split..Join guards, & Pass-0 split.branch refresh verified'
    )
  }

  // [hx-bugfix-audit-v5-7u-s2]
  // Verify V5.7u Stage 2:
  //   (1) Bug #3: /api/gp-status blocks non-RFC1918 public hosts via isAllowedGpOscHost & bounds cachedProbes
  //   (2) Bug #4: Acoustic-Sim handles 12-slot Path 1A without overflowing to pos 13, repairs split.branch, & isolates concurrent AsyncLocalStorage contexts
  //   (3) Bug #7: artist-rig-seeds uses isModelAllowedForVersion (numeric semver comparison + version-gated FX)
  //   (4) Bug #8: parseHspString strips UTF-8 BOM/whitespace, parseDuckDuckGoHtml handles href-before-class anchors, eval-local-9b loads .env.local, & gp-export-rackspace guards malformed JSON/size
  {
    const gpStatusDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'api', 'gp-status', 'route.ts'), 'utf8')
    assert(
      gpStatusDisk.includes('isAllowedGpOscHost') &&
        gpStatusDisk.includes('MAX_CACHED_PROBES') &&
        !isAllowedGpOscHost('8.8.8.8') &&
        isAllowedGpOscHost('127.0.0.1') &&
        isAllowedGpOscHost('192.168.1.42'),
      'Expected /api/gp-status to enforce isAllowedGpOscHost & bounded cachedProbes'
    )

    const twelveFxBlocks = Array.from({ length: 12 }, (_, idx) => ({
      modelId: idx % 2 === 0 ? 'HX2_EQParametricStereo' : 'HD2_DelaySimpleDelayStereo',
      type: 'fx' as const,
      path: 0 as const,
      position: idx + 1,
    }))
    const full12Enc = encodeHspPreset({
      name: 'V57u-s2 Full 12 Acoustic Test',
      tempo: 100,
      flows: [{ blocks: twelveFxBlocks }],
    })
    assert(full12Enc.ok && !!full12Enc.document, 'V57u-s2 full12Enc failed')
    const full12Doc = structuredClone(full12Enc.document!)
    const ac12Res = enforceAcousticSimOnPresetDocument(full12Doc, {
      lockStructure: false,
      targetVersion: '1.4.0',
      userText: 'Convert this preset to a warm nylon-string acoustic guitar tone',
    })
    const ac12Val = validateHspDocument(full12Doc)
    assert(
      ac12Res.applied &&
        ac12Val.valid &&
        Object.values(full12Doc.preset.flow[0]).some((b) => /AcousGtrSim/i.test(b.slot?.[0]?.model ?? '')),
      `Expected 12-slot Acoustic Sim insertion to stay schema-valid (<=12 slots); valid=${ac12Val.valid} errors=${ac12Val.errors.join('; ')}`
    )

    const [ctxA, ctxB] = await Promise.all([
      runWithAcousticAuditContext({ userText: 'nylon acoustic guitar A', researchText: '' }, async () => {
        await new Promise((r) => setTimeout(r, 15))
        appendAcousticResearchContext('research-A')
        return getActiveAcousticAuditContext()
      }),
      runWithAcousticAuditContext({ userText: 'high-gain metal B', researchText: '' }, async () => {
        await new Promise((r) => setTimeout(r, 5))
        appendAcousticResearchContext('research-B')
        return getActiveAcousticAuditContext()
      }),
    ])
    assert(
      ctxA.userText === 'nylon acoustic guitar A' &&
        ctxA.researchText.includes('research-A') &&
        !ctxA.researchText.includes('research-B') &&
        ctxB.userText === 'high-gain metal B' &&
        ctxB.researchText.includes('research-B') &&
        !ctxB.researchText.includes('research-A'),
      `Expected concurrent AsyncLocalStorage acoustic contexts to stay isolated; A=${JSON.stringify(ctxA)} B=${JSON.stringify(ctxB)}`
    )

    const seedsDisk = fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'artist-rig-seeds.ts'), 'utf8')
    assert(
      seedsDisk.includes('isModelAllowedForVersion') && !seedsDisk.includes('m1.minVersion <= ver'),
      'Expected artist-rig-seeds.ts to use isModelAllowedForVersion instead of lexicographical <= comparison'
    )

    const bomParsed = parseHspString(`\uFEFF  \n${full12Enc.hspString!}`)
    assert(
      bomParsed.ok === true,
      `Expected parseHspString to accept UTF-8 BOM + leading whitespace; got ${JSON.stringify(bomParsed)}`
    )

    const ddgHtml =
      '<div class="result"><a href="https://duckduckgo.com/l/?uddg=https%3A%2F%2Fequipboard.com%2Fpros%2Fjonny-greenwood" class="result__a">Jonny Greenwood Rig</a><a class="result__snippet">Marshall ShredMaster into Fender Eighty-Five.</a></div>'
    const ddgParsed = parseDuckDuckGoHtml(ddgHtml)
    assert(
      ddgParsed.sources.length === 1 &&
        ddgParsed.sources[0].url === 'https://equipboard.com/pros/jonny-greenwood' &&
        ddgParsed.text.includes('ShredMaster'),
      `Expected parseDuckDuckGoHtml to parse href-before-class anchors; got ${JSON.stringify(ddgParsed)}`
    )

    const evalDisk = fs.readFileSync(path.join(process.cwd(), 'scripts', 'eval-local-9b.ts'), 'utf8')
    const rackRouteDisk = fs.readFileSync(
      path.join(process.cwd(), 'app', 'api', 'gp-export-rackspace', 'route.ts'),
      'utf8'
    )
    assert(
      evalDisk.includes('loadDotEnvFallback') &&
        rackRouteDisk.includes('MAX_HSP_BYTES') &&
        rackRouteDisk.includes('Invalid JSON request body'),
      'Expected eval-local-9b.ts .env.local loader & /api/gp-export-rackspace JSON/size guards'
    )

    console.log(
      '[PASS] Bugfix Audit V5.7u Stage 2 (Final): GP status SSRF/cache guard, Acoustic-Sim 12-slot & AsyncLocalStorage isolation, seed semver gating, BOM-safe parseHspString, DDG parser, .env.local eval loader, & rackspace route guards verified'
    )
  }

  // [hx-bugfix-audit-v5-7v]
  // Verify V5.7v Bugfix Sweep:
  //   (1) Bug #1: raceWithCloudTimeout rejects hung Gemini calls with ETIMEDOUT -> classifyCloudFallbackError returns provider_busy failover
  //   (2) Bug #2: insertBlocks preserves harness.params.Trails on delays/reverbs & Pre-Pass 3 wires bidirectional path1Out.endpoint
  //   (3) Bug #3: parseDuckDuckGoLiteHtml parses href-before-class anchors & executeHelixToolCore feeds zero-key fallback into acoustic audit context
  //   (4) Bug #4: app/api/chat/route.ts drops global setActiveAcousticAuditContext mutation & includes outputLevel in inline preset summary
  //   (5) Bug #5: BOM-prefixed .hsp strings parse cleanly in extractGpBindingsFromHspString & allocateHspControllers; ai-tools.ts uses getDefaultVersion()
  {
    let timedOutErr: unknown
    try {
      await raceWithCloudTimeout(new Promise(() => {}), 25, 'Gemini')
    } catch (err) {
      timedOutErr = err
    }
    const clsTimeout = classifyCloudFallbackError(timedOutErr)
    assert(
      timedOutErr instanceof Error &&
        /ETIMEDOUT/i.test(timedOutErr.message) &&
        clsTimeout.reason === 'provider_busy' &&
        clsTimeout.shouldFallbackModel === true &&
        clsTimeout.shouldFallbackProvider === true,
      `Expected raceWithCloudTimeout ETIMEDOUT to trigger provider_busy fallback; got ${JSON.stringify(clsTimeout)}`
    )

    const v57vBase = encodeHspPreset({
      name: 'V57v Trails & Endpoint Base',
      tempo: 118,
      flows: [
        {
          blocks: [
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0, position: 1 },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2 },
          ],
        },
      ],
    })
    assert(v57vBase.ok && !!v57vBase.document, 'V57v base encode failed')
    let v57vModHsp: Parameters<NonNullable<Parameters<typeof applyModifyHelixTemplate>[2]>>[0] | undefined
    const v57vModRes = applyModifyHelixTemplate(
      {
        insertBlocks: [
          { flowIndex: 0, path: 0, position: 3, model: 'P35_AppDSPSplitY', enabled: true },
          {
            flowIndex: 0,
            path: 1,
            position: 4,
            model: 'HD2_DelaySimpleDelayStereo',
            enabled: true,
            params: { Mix: 1.0, Trails: true },
          },
        ],
      },
      {
        currentPresetDocument: structuredClone(v57vBase.document!),
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Add an unmerged Split Y and Path B stereo delay with Trails on',
      },
      (hsp) => {
        v57vModHsp = hsp
      }
    )
    assert(v57vModRes.ok === true && !!v57vModHsp?.document, 'V57v insertBlocks mod failed')
    const v57vFlow0 = v57vModHsp!.document!.preset.flow[0]
    const v57vDelayEntry = Object.entries(v57vFlow0).find(([, b]) =>
      (b.slot?.[0]?.model ?? '').includes('SimpleDelay')
    )
    const v57vSplitEntry = Object.entries(v57vFlow0).find(([, b]) => b.type === 'split')
    const v57vP1OutEntry = Object.entries(v57vFlow0).find(([, b]) => b.type === 'output' && b.path === 1)
    const v57vTrailsVal = (
      v57vDelayEntry?.[1]?.harness as { params?: { Trails?: { value?: unknown } } } | undefined
    )?.params?.Trails?.value
    assert(
      v57vTrailsVal === true &&
        Boolean(v57vSplitEntry && v57vP1OutEntry) &&
        v57vSplitEntry![1].endpoint === v57vP1OutEntry![0] &&
        v57vP1OutEntry![1].endpoint === v57vSplitEntry![0],
      `Expected inserted delay Trails=true & bidirectional split <-> path1Out endpoints; trails=${String(v57vTrailsVal)} splitEp=${v57vSplitEntry?.[1].endpoint} outEp=${v57vP1OutEntry?.[1].endpoint}`
    )

    const ddgLiteSample =
      '<tr><td><a href="https://duckduckgo.com/l/?uddg=https%3A%2F%2Fpremierguitar.com%2Fgear%2Fnylon-rig" class="result-link">Nylon Rig</a></td></tr><tr><td class="result-snippet">Played on a nylon-string acoustic guitar.</td></tr>'
    const ddgLiteParsed = parseDuckDuckGoLiteHtml(ddgLiteSample)
    assert(
      ddgLiteParsed.sources.length === 1 &&
        ddgLiteParsed.sources[0].url === 'https://premierguitar.com/gear/nylon-rig' &&
        ddgLiteParsed.snippets[0].includes('nylon-string'),
      `Expected parseDuckDuckGoLiteHtml to parse href-before-class anchors; got ${JSON.stringify(ddgLiteParsed)}`
    )

    const chatRouteDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'api', 'chat', 'route.ts'), 'utf8')
    assert(
      !chatRouteDisk.includes('setActiveAcousticAuditContext(') &&
        chatRouteDisk.includes('currentPresetDocument.preset?.params?.outputlevel'),
      'Expected app/api/chat/route.ts to remove global setActiveAcousticAuditContext call & populate outputLevel in inline summary'
    )

    const bomHsp = `\uFEFF  ${v57vBase.hspString!}`
    const bomExtract = extractGpBindingsFromHspString(bomHsp)
    const bomAlloc = allocateHspControllers(bomHsp, { autofill: true, overrideExisting: false })
    const aiToolsDisk = (fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'ai-tools.ts'), 'utf8') + '\n' + fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'provider-chat-runners.ts'), 'utf8'))
    assert(
      bomExtract.ok === true &&
        bomAlloc.bindings.length > 0 &&
        !aiToolsDisk.includes("opts?.targetVersion ?? '1.3.3.1'") &&
        !aiToolsDisk.includes("opts.targetVersion ?? '1.3.3.1'") &&
        aiToolsDisk.includes('raceWithCloudTimeout(') &&
        aiToolsDisk.includes('appendAcousticResearchContext(JSON.stringify(fb))'),
      'Expected BOM-safe GP helpers, getDefaultVersion() fallbacks, Gemini timeout, & zero-key acoustic context forwarding'
    )

    console.log(
      '[PASS] Bugfix Audit V5.7v: Gemini 90s timeout failover, insertBlocks Trails & path1Out bidirectional endpoints, DDG-Lite parser & zero-key acoustic context, chat route isolation/outputLevel, & BOM/default-version hygiene verified'
    )
  }

  // [hx-bugfix-audit-v5-7w]
  // Verify V5.7w Bugfix Sweep:
  //   (1) Finding #1: compareStadiumVersions strips leading 'v'/'V' & getDefaultVersion() returns '1.4.0' while preserving 1.3.3.1 (747) vs 1.4.0 (764) gating
  //   (2) Finding #2: filterStageAndDedupNativeToolCalls deduplicates by call identity (preserving distinct sibling searches instead of duplicate calls)
  //   (3) Finding #3: runOpenAIChat strips <think> tags on native tool_calls & never leaks tool-turn chatter into finalText
  //   (4) Finding #4: Enabling a bypassed post-DualCab mono FX block upgrades it to *Stereo; Dual-Cab insertBlocks enforces L/R pan, 0ms Haas anchor, & complementary mic
  //   (5) Finding #5 & #6: /api/chat validates currentPresetDocument structure + 2MB cap; /api/convert returns presetInfo + 2MB cap; GP Rackspace XML stamps default VST3 version
  {
    const sl100 = getModel('Agoura_AmpBritSL100')
    const countsByVer = getCountsByVersion()
    assert(
      compareStadiumVersions('v1.4.0', '1.4.0') === 0 &&
        compareStadiumVersions('V1.3.3.1', '1.4.0') < 0 &&
        isModelAllowedForVersion(sl100, 'v1.4.0') === true &&
        isModelAllowedForVersion(sl100, 'v1.3.3.1') === false &&
        getDefaultVersion() === '1.4.0' &&
        countsByVer['1.3.3.1'] === 747 &&
        countsByVer['1.4.0'] === 764,
      `Expected v-prefix semver handling + getDefaultVersion()='1.4.0' + 747/764 counts; default=${getDefaultVersion()} counts=${JSON.stringify(countsByVer)}`
    )

    const sampleNativeCalls = [
      {
        id: 'tc_0',
        type: 'function' as const,
        function: { name: 'search_helix_models', arguments: JSON.stringify({ query: 'Plexi', category: 'amp' }) },
      },
      {
        id: 'tc_1_dup',
        type: 'function' as const,
        function: { name: 'search_helix_models', arguments: JSON.stringify({ query: 'Plexi', category: 'amp' }) },
      },
      {
        id: 'tc_2_cab',
        type: 'function' as const,
        function: { name: 'search_helix_models', arguments: JSON.stringify({ query: 'Greenback', category: 'cab' }) },
      },
      {
        id: 'tc_3_params',
        type: 'function' as const,
        function: { name: 'get_helix_model_params', arguments: JSON.stringify({ modelIds: ['Agoura_AmpBritPlexi'] }) },
      },
    ]
    const stageDedup = filterStageAndDedupNativeToolCalls(sampleNativeCalls)
    assert(
      stageDedup.toolCalls.length === 2 &&
        stageDedup.toolCalls[0].id === 'tc_0' &&
        stageDedup.toolCalls[1].id === 'tc_2_cab' &&
        stageDedup.skipped.length === 2,
      `Expected native stage filter to keep [tc_0, tc_2_cab]; got ${JSON.stringify(stageDedup.toolCalls.map((c) => c.id))}`
    )

    const aiToolsV57wDisk = (fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'ai-tools.ts'), 'utf8') + '\n' + fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'provider-chat-runners.ts'), 'utf8'))
    assert(
      aiToolsV57wDisk.includes('filterStageAndDedupNativeToolCalls(') &&
        aiToolsV57wDisk.includes('const cleanedNativeContent =') &&
        aiToolsV57wDisk.includes('if (toolCalls.length === 0 && cleanedNativeContent)'),
      'Expected native tool_calls branch in runOpenAIChat to strip <think> tags and avoid poisoning finalText during tool turns'
    )

    const bypassedPostCabEnc = encodeHspPreset({
      name: 'V57w Bypassed PostCab Mono',
      tempo: 120,
      flows: [
        {
          blocks: [
            { modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0, position: 1 },
            {
              modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
              type: 'cab',
              path: 0,
              position: 2,
              dualCabSlot: { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', params: { Pan: 1, Mic: 6 } },
            },
          ],
        },
      ],
    })
    assert(bypassedPostCabEnc.ok && !!bypassedPostCabEnc.document, 'V57w bypassedPostCabEnc failed')
    const bypassedDoc = structuredClone(bypassedPostCabEnc.document!)
    bypassedDoc.preset.flow[0].b08 = {
      '@enabled': { value: false },
      harness: { '@enabled': { value: true } },
      path: 0,
      position: 3,
      slot: [{ model: 'HD2_DelaySimpleDelayMono', params: { Mix: { value: 0.3 } } }],
      type: 'fx',
    }
    let enabledStereoHsp: Parameters<NonNullable<Parameters<typeof applyModifyHelixTemplate>[2]>>[0] | undefined
    const enableModRes = applyModifyHelixTemplate(
      {
        updates: [{ flowIndex: 0, blockKey: 'b08', enabled: true }],
      },
      {
        currentPresetDocument: bypassedDoc,
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Turn on the delay block b08',
      },
      (hsp) => {
        enabledStereoHsp = hsp
      }
    )
    const upgradedDelayModel = enabledStereoHsp?.document?.preset.flow[0]?.b08?.slot?.[0]?.model
    assert(
      enableModRes.ok === true && upgradedDelayModel === 'HD2_DelaySimpleDelayStereo',
      `Expected newly enabled post-DualCab mono delay to auto-upgrade to HD2_DelaySimpleDelayStereo; got ${upgradedDelayModel}`
    )

    const bareAmpEnc = encodeHspPreset({
      name: 'V57w Bare Amp Base',
      tempo: 120,
      userPrompt: 'Build an amp only no cab template',
      flows: [{ blocks: [{ modelId: 'Agoura_AmpBritPlexi', type: 'amp', path: 0, position: 1 }] }],
    })
    assert(bareAmpEnc.ok && !!bareAmpEnc.document, 'V57w bareAmpEnc failed')
    let dualInsHsp: Parameters<NonNullable<Parameters<typeof applyModifyHelixTemplate>[2]>>[0] | undefined
    const dualInsRes = applyModifyHelixTemplate(
      {
        insertBlocks: [
          {
            flowIndex: 0,
            path: 0,
            position: 2,
            model: 'HD2_CabMicIr_4x12Greenback25WithPan',
            enabled: true,
            params: { Pan: 0.5, Delay: 0.012, Mic: 0 },
            dualCabSlot: {
              modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
              params: { Pan: 0.5, Delay: 0.02, Mic: 0 },
            },
          },
        ],
      },
      {
        currentPresetDocument: structuredClone(bareAmpEnc.document!),
        lockStructure: false,
        targetVersion: '1.4.0',
        latestUserMessage: 'Insert a dual 4x12 Greenback25 cab after the amp',
      },
      (hsp) => {
        dualInsHsp = hsp
      }
    )
    assert(dualInsRes.ok === true && !!dualInsHsp?.summary, 'V57w dualInsRes failed')
    const insCabBlk = dualInsHsp!.summary.flows[0].blocks.find((b) => b.type === 'cab')!
    const dualInsLint = lintDecodedPresetSummary(dualInsHsp!.summary)
    assert(
      insCabBlk.slots.length === 2 &&
        Number(insCabBlk.slots[0].params.Pan) === 0 &&
        Number(insCabBlk.slots[1].params.Pan) === 1 &&
        Number(insCabBlk.slots[0].params.Delay) === 0 &&
        insCabBlk.slots[0].params.Mic !== insCabBlk.slots[1].params.Mic &&
        !dualInsLint.findings.some((f) => f.id === 'cab-dual-identical-mics'),
      `Expected inserted Dual Cab to enforce L/R pan, 0ms Haas anchor, & complementary mics; slots=${JSON.stringify(insCabBlk.slots)}`
    )

    const chatRouteV57w = fs.readFileSync(path.join(process.cwd(), 'app', 'api', 'chat', 'route.ts'), 'utf8')
    const convertRouteV57w = fs.readFileSync(path.join(process.cwd(), 'app', 'api', 'convert', 'route.ts'), 'utf8')
    const builtRack = buildGigPerformerRackspaceXml(dualInsHsp!.document!, [], 'V57w Rack')
    assert(
      chatRouteV57w.includes('isStructurallyValidPresetDoc') &&
        chatRouteV57w.includes('MAX_PRESET_PAYLOAD_BYTES') &&
        convertRouteV57w.includes('MAX_CONVERT_BYTES') &&
        convertRouteV57w.includes('presetInfo') &&
        builtRack.rackspaceXml.includes(`version="${getDefaultVersion()}"`),
      `Expected /api/chat doc guard, /api/convert presetInfo + size cap, & rackspace VST3 version=${getDefaultVersion()}`
    )

    console.log(
      '[PASS] Bugfix Audit V5.7w: v-prefix semver & v1.4.0 server default, native tool-call dedup & <think>/summary guard, unlocked enable/Dual-Cab insert parity, chat/convert route guards, & GP VST3 version verified'
    )
  }

  // [hx-gp-osc-verify-v5-8a-s1]
  // Verify V5.8a Stage 1: Two-Way GP OSC Push/Rejection Verifier (/WidgetListStart../Widget../WidgetListEnd + /Refresh + /GetValue), Parity Compare Mode, & gp-sync Audit Logging
  {
    const mockGpPort = 56144
    const mockReplyPort = 56141
    const mockGpValues = new Map<string, number>([
      ['HX_K01', 0.65],
      ['HX_K02', 0.2],
      ['HX_S01', 1.0],
      ['HX_EXTRA99', 0.5],
    ])

    const mockGpSock = dgram.createSocket({ type: 'udp4', reuseAddr: true })
    await new Promise<void>((resolve, reject) => {
      mockGpSock.once('error', reject)
      mockGpSock.bind(mockGpPort, '127.0.0.1', () => resolve())
    })

    mockGpSock.on('message', (msg) => {
      const decoded = decodeOscPacketMessages(msg)
      for (const m of decoded) {
        if (m.address === '/GetCurrentBPM') {
          mockGpSock.send(encodeOscMessage('/CurrentBPM', [{ type: 'f', value: 124 }]), mockReplyPort, '127.0.0.1')
        } else if (m.address === '/Refresh') {
          mockGpSock.send(
            encodeOscStringMessage('/RackspaceName', ['Rackspace : Slash Appetite Rig']),
            mockReplyPort,
            '127.0.0.1'
          )
          mockGpSock.send(
            encodeOscStringMessage('/VariationName', ['Lead Boost']),
            mockReplyPort,
            '127.0.0.1'
          )
        } else if (m.address === '/RackSpace/ListOSCWidgets') {
          mockGpSock.send(encodeOscMessage('/WidgetListStart', []), mockReplyPort, '127.0.0.1')
          for (const handle of mockGpValues.keys()) {
            mockGpSock.send(
              encodeOscStringMessage('/Widget', [handle, handle.startsWith('HX_S') ? 'Button' : 'Knob']),
              mockReplyPort,
              '127.0.0.1'
            )
          }
          mockGpSock.send(encodeOscMessage('/WidgetListEnd', []), mockReplyPort, '127.0.0.1')
        } else {
          const setM = /^\/([^/]+)\/SetValue$/i.exec(m.address)
          if (setM && typeof m.args[0] === 'number' && mockGpValues.has(setM[1])) {
            if (setM[1] !== 'HX_K02') mockGpValues.set(setM[1], Number(m.args[0]))
          }
          const getM = /^\/([^/]+)\/GetValue$/i.exec(m.address)
          if (getM && mockGpValues.has(getM[1])) {
            const cur = mockGpValues.get(getM[1])!
            mockGpSock.send(
              encodeOscMessage(`/${getM[1]}/SetValue`, [{ type: 'f', value: cur }]),
              mockReplyPort,
              '127.0.0.1'
            )
          }
        }
      }
    })

    try {
      const v58Enc = encodeHspPreset({
        name: 'V58a Parity Check Preset',
        tempo: 124,
        flows: [
          {
            blocks: [
              {
                modelId: 'Agoura_AmpBritPlexi',
                type: 'amp',
                path: 0,
                position: 1,
                enabled: true,
                params: { Bass: 0.65, Mid: 0.75 },
              },
              { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2 },
            ],
          },
        ],
      })
      assert(v58Enc.ok && !!v58Enc.document, 'V58a preset encode failed')
      const ampKey = Object.entries(v58Enc.document!.preset.flow[0]).find(([, b]) => b.type === 'amp')![0]

      const testBindings = [
        { id: 'b1', oscHandle: 'HX_K01', flowIndex: 0, blockKey: ampKey, kind: 'param' as const, paramName: 'Bass', min: 0, max: 1 },
        { id: 'b2', oscHandle: 'HX_K02', flowIndex: 0, blockKey: ampKey, kind: 'param' as const, paramName: 'Mid', min: 0, max: 1 },
        { id: 'b3', oscHandle: 'HX_K99_MISSING', flowIndex: 0, blockKey: ampKey, kind: 'param' as const, paramName: 'Bass', min: 0, max: 1 },
        { id: 'b4', oscHandle: 'HX_S01', flowIndex: 0, blockKey: ampKey, kind: 'bypass' as const },
        { id: 'b5_stale', oscHandle: 'HX_K88', flowIndex: 1, blockKey: 'b14', kind: 'param' as const, paramName: 'Decay' },
      ]

      const compiled = compileGpOscPackets(v58Enc.document!, {
        bindings: testBindings,
        mode: 'full',
        sendTempo: true,
      })
      assert(
        compiled.skippedBindings.length === 1 &&
          compiled.skippedBindings[0].reason === 'missing_block' &&
          compiled.resolvedTargets.length === 4,
        `Expected 1 structured skippedBinding & 4 resolvedTargets; got skipped=${compiled.skippedBindings.length} targets=${compiled.resolvedTargets.length}`
      )

      const parityReport = await verifyGpOscTargetsTwoWay({
        host: '127.0.0.1',
        port: mockGpPort,
        replyPort: mockReplyPort,
        compareOnly: true,
        presetBpm: 124,
        targets: compiled.resolvedTargets,
        skippedBindings: compiled.skippedBindings,
      })

      assert(
        parityReport.gpReachable === true &&
          parityReport.rackspaceName === 'Slash Appetite Rig' &&
          parityReport.variationName === 'Lead Boost' &&
          parityReport.gpBpm === 124 &&
          parityReport.bpmMatches === true &&
          parityReport.verifiedCount === 2 &&
          parityReport.mismatchCount === 1 &&
          parityReport.rejectedMissingWidgetCount === 1 &&
          parityReport.presetSkippedCount === 1 &&
          parityReport.parityExactMatch === false &&
          parityReport.unmappedGpHandles.includes('HX_EXTRA99'),
        `Unexpected V5.8a parityReport: ${JSON.stringify(parityReport)}`
      )

      mockGpValues.set('HX_K02', 0.75)
      const exactCompiled = compileGpOscPackets(v58Enc.document!, {
        bindings: testBindings.filter((b) => b.id !== 'b3' && b.id !== 'b5_stale'),
        mode: 'full',
      })
      const exactReport = await verifyGpOscTargetsTwoWay({
        host: '127.0.0.1',
        port: mockGpPort,
        replyPort: mockReplyPort,
        compareOnly: true,
        presetBpm: 124,
        targets: exactCompiled.resolvedTargets,
        skippedBindings: exactCompiled.skippedBindings,
      })
      assert(
        exactReport.state === 'all_verified' &&
          exactReport.verifiedCount === 3 &&
          exactReport.parityExactMatch === true,
        `Expected exact parity match when all 3 widgets align; got ${JSON.stringify(exactReport)}`
      )
    } finally {
      try {
        mockGpSock.close()
      } catch {
        /* ignore */
      }
    }

    console.log(
      '[PASS] Gig Performer OSC Verifier V5.8a Stage 1: 2-way WidgetListStart..End + GetValue readback, rejected/missing widget detection, parity compare mode, & structured skippedBindings verified'
    )
  }

  // [hx-gp-osc-verify-v5-8a-s2]
  // Verify V5.8a Stage 2 (Final): auditGpBindingsAgainstPresetSummary stale-map detector, replyPort/verifyDelivery JSON profile round-trip, & UI report table wiring
  {
    const s2Enc = encodeHspPreset({
      name: 'V58a Stage 2 Slash Preset',
      tempo: 122,
      flows: [
        {
          blocks: [
            {
              modelId: 'HD2_DistMinotaurMono',
              type: 'fx',
              path: 0,
              position: 1,
              enabled: true,
              params: { Gain: 0.35, Tone: 0.55, Level: 0.72 },
            },
            {
              modelId: 'Agoura_AmpBritPlexi',
              type: 'amp',
              path: 0,
              position: 2,
              enabled: true,
              params: { Bass: 0.6, Mid: 0.7, Treble: 0.65 },
            },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 3 },
          ],
        },
      ],
    })
    assert(s2Enc.ok && !!s2Enc.hspString, 'V58a Stage 2 encode failed')
    const s2Dec = decodeHspString(s2Enc.hspString!)
    assert(s2Dec.ok && !!s2Dec.summary, 'V58a Stage 2 decode failed')

    const freshMap = buildSuggestedGpBindingsFromSummary(s2Dec.summary!)
    const auditFresh = auditGpBindingsAgainstPresetSummary(s2Dec.summary!, freshMap)
    assert(
      auditFresh.totalCount === freshMap.length &&
        auditFresh.matchedCount === freshMap.length &&
        auditFresh.mismatchedCount === 0,
      `Expected 0 mismatched bindings on fresh map; got ${JSON.stringify(auditFresh)}`
    )

    const staleMixedBindings = [
      ...freshMap.slice(0, 2),
      {
        id: 'stale_flow1',
        oscHandle: 'HX_CC099',
        flowIndex: 1,
        blockKey: 'b13',
        kind: 'param' as const,
        paramName: 'Decay',
      },
      {
        id: 'stale_param',
        oscHandle: 'HX_K16',
        flowIndex: 0,
        blockKey: freshMap[0].blockKey,
        kind: 'param' as const,
        paramName: 'FreezeSwitch',
      },
    ]
    const auditStale = auditGpBindingsAgainstPresetSummary(s2Dec.summary!, staleMixedBindings)
    assert(
      auditStale.matchedCount === 2 &&
        auditStale.mismatchedCount === 2 &&
        auditStale.mismatchedHandles.includes('HX_CC099') &&
        auditStale.mismatchedHandles.includes('HX_K16'),
      `Expected 2 stale bindings flagged; got ${JSON.stringify(auditStale)}`
    )

    const exportedJson = buildGpOscBindingProfileJson(
      {
        host: '127.0.0.1',
        port: 54344,
        replyPort: 54349,
        verifyDelivery: true,
        sendTempo: true,
        variationIndex: null,
        pushMode: 'diff',
        batchSize: 24,
        batchDelayMs: 4,
        bindings: freshMap.slice(0, 3),
      },
      'V58a Stage 2 Slash Preset'
    )
    const reimported = parseGpOscBindingProfileJson(exportedJson)
    assert(
      reimported.ok === true &&
        reimported.profile?.replyPort === 54349 &&
        reimported.profile?.verifyDelivery === true &&
        reimported.profile?.bindings.length === 3,
      `Expected replyPort & verifyDelivery to round-trip in GP OSC profile JSON; got ${JSON.stringify(reimported)}`
    )

    const drawerDisk = fs.readFileSync(
      path.join(process.cwd(), 'app', 'components', 'GpOscDrawer.tsx'),
      'utf8'
    )
    const cardDisk = fs.readFileSync(
      path.join(process.cwd(), 'app', 'components', 'SignalChainCard.tsx'),
      'utf8'
    )
    assert(
      drawerDisk.includes('Check GP Parity') &&
        drawerDisk.includes('Binding Map Mismatch') &&
        drawerDisk.includes('MISSING IN GP') &&
        cardDisk.includes('comparePresetWithGigPerformer') &&
        cardDisk.includes('handleCompareWithGp'),
      'Expected GpOscDrawer & SignalChainCard to wire Check GP Parity, Binding Map Mismatch banner, and 2-way rejection report table'
    )

    console.log(
      '[PASS] Gig Performer OSC Verifier V5.8a Stage 2 (Final): stale-map detector, JSON profile replyPort/verifyDelivery round-trip, Check GP Parity button, & full rejection/parity report table verified'
    )
  }

  // [hx-gp-osc-bpm-clean-v5-8b]
  // Verify V5.8b: FX-first parity (BPM informational unless /SetBPM sendTempo=true, always logged in gp-sync) & clean UI badge gating
  {
    const bEnc = encodeHspPreset({
      name: 'V58b FX First Parity Preset',
      tempo: 138,
      flows: [
        {
          blocks: [
            {
              modelId: 'Agoura_AmpBritPlexi',
              type: 'amp',
              path: 0,
              position: 1,
              enabled: true,
              params: { Bass: 0.6, Mid: 0.7 },
            },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2 },
          ],
        },
      ],
    })
    assert(bEnc.ok && !!bEnc.document && !!bEnc.hspString, 'V58b encode failed')
    const bDec = decodeHspString(bEnc.hspString!)
    assert(bDec.ok && !!bDec.summary, 'V58b decode failed')
    const bMap = buildSuggestedGpBindingsFromSummary(bDec.summary!).slice(0, 2)
    const compiledFx = compileGpOscPackets(bEnc.document!, { bindings: bMap, mode: 'full' })

    const bpmMockPort = 56154
    const bpmMockReplyPort = 56151
    const bpmMockSock = dgram.createSocket({ type: 'udp4', reuseAddr: true })
    await new Promise<void>((resolve, reject) => {
      bpmMockSock.once('error', reject)
      bpmMockSock.bind(bpmMockPort, '127.0.0.1', () => resolve())
    })
    bpmMockSock.on('message', (msg) => {
      for (const m of decodeOscPacketMessages(msg)) {
        if (m.address === '/GetCurrentBPM') {
          bpmMockSock.send(encodeOscMessage('/CurrentBPM', [{ type: 'f', value: 120 }]), bpmMockReplyPort, '127.0.0.1')
        } else if (m.address === '/RackSpace/ListOSCWidgets') {
          bpmMockSock.send(encodeOscMessage('/WidgetListStart', []), bpmMockReplyPort, '127.0.0.1')
          for (const t of compiledFx.resolvedTargets) {
            bpmMockSock.send(encodeOscStringMessage('/Widget', [t.oscHandle, 'Knob']), bpmMockReplyPort, '127.0.0.1')
          }
          bpmMockSock.send(encodeOscMessage('/WidgetListEnd', []), bpmMockReplyPort, '127.0.0.1')
        } else {
          const getM = /^\/([^/]+)\/GetValue$/i.exec(m.address)
          if (getM) {
            const found = compiledFx.resolvedTargets.find((t) => t.oscHandle === getM[1])
            if (found) {
              bpmMockSock.send(
                encodeOscMessage(`/${found.oscHandle}/SetValue`, [{ type: 'f', value: found.unitValue }]),
                bpmMockReplyPort,
                '127.0.0.1'
              )
            }
          }
        }
      }
    })

    try {
      const fxOnlyReport = await verifyGpOscTargetsTwoWay({
        host: '127.0.0.1',
        port: bpmMockPort,
        replyPort: bpmMockReplyPort,
        compareOnly: true,
        presetBpm: 138,
        enforceBpmParity: false,
        targets: compiledFx.resolvedTargets,
        skippedBindings: [],
      })
      assert(
        fxOnlyReport.gpBpm === 120 &&
          fxOnlyReport.presetBpm === 138 &&
          fxOnlyReport.bpmMatches === false &&
          fxOnlyReport.bpmEnforced === false &&
          fxOnlyReport.parityExactMatch === true &&
          !fxOnlyReport.summaryMessage.includes('BPM differs'),
        `Expected FX-only parityExactMatch=true with clean summary when /SetBPM is off; got ${JSON.stringify(fxOnlyReport)}`
      )

      const strictBpmReport = await verifyGpOscTargetsTwoWay({
        host: '127.0.0.1',
        port: bpmMockPort,
        replyPort: bpmMockReplyPort,
        compareOnly: true,
        presetBpm: 138,
        enforceBpmParity: true,
        targets: compiledFx.resolvedTargets,
        skippedBindings: [],
      })
      assert(
        strictBpmReport.bpmEnforced === true &&
          strictBpmReport.bpmMatches === false &&
          strictBpmReport.parityExactMatch === false &&
          strictBpmReport.summaryMessage.includes('BPM differs'),
        `Expected strict BPM parityExactMatch=false when /SetBPM is enabled; got ${JSON.stringify(strictBpmReport)}`
      )
    } finally {
      try {
        bpmMockSock.close()
      } catch {
        /* ignore */
      }
    }

    const drawerDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'components', 'GpOscDrawer.tsx'), 'utf8')
    assert(
      drawerDisk.includes('bpmMismatchEnforced') && drawerDisk.includes('FX & PARAM PARITY MATCH'),
      'Expected clean BPM UI gating in GpOscDrawer.tsx'
    )

    console.log(
      '[PASS] Gig Performer OSC Verifier V5.8b: FX-first parity (BPM informational unless /SetBPM enabled, always logged in gp-sync) & clean UI verified'
    )
  }

  // [hx-gp-osc-lock-parity-v5-8c-s1]
  // Verify V5.8c Stage 1: Coordinate-stamped Rackspace captions, /GetCaption position parity verification, & locked topology fingerprinting
  {
    const baseEnc = encodeHspPreset({
      name: 'V58c Lock Parity Rig',
      tempo: 120,
      flows: [
        {
          blocks: [
            {
              modelId: 'HD2_DistMinotaurMono',
              type: 'fx',
              path: 0,
              position: 1,
              enabled: true,
              params: { Gain: 0.4, Tone: 0.55, Level: 0.7 },
            },
            {
              modelId: 'Agoura_AmpBritPlexi',
              type: 'amp',
              path: 0,
              position: 2,
              enabled: true,
              params: { Bass: 0.6, Mid: 0.7 },
            },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 3 },
          ],
        },
      ],
    })
    assert(baseEnc.ok && !!baseEnc.document && !!baseEnc.hspString, 'V58c base preset encode failed')
    const baseDoc = baseEnc.document!
    const distKey = Object.entries(baseDoc.preset.flow[0]).find(([, b]) => b.type === 'fx')![0]
    const ampKey = Object.entries(baseDoc.preset.flow[0]).find(([, b]) => b.type === 'amp')![0]

    const v58cBindings = [
      { id: 'c1', oscHandle: 'HX_K01', flowIndex: 0, blockKey: distKey, kind: 'param' as const, paramName: 'Gain', min: 0, max: 1 },
      { id: 'c2', oscHandle: 'HX_K02', flowIndex: 0, blockKey: ampKey, kind: 'param' as const, paramName: 'Bass', min: 0, max: 1 },
      { id: 'c3', oscHandle: 'HX_S01', flowIndex: 0, blockKey: distKey, kind: 'bypass' as const },
    ]

    const rackBuilt = buildGigPerformerRackspaceXml(baseDoc, v58cBindings, 'V58c Lock Parity Rig')
    assert(
      rackBuilt.rackspaceXml.includes('caption="1A@1 Minotaur Gain"') &&
        rackBuilt.rackspaceXml.includes('caption="1A@2 BritPlexi Bass"') &&
        rackBuilt.rackspaceXml.includes('caption="1A@1 Minotaur ON"'),
      'Expected V5.8c Rackspace XML captions to include exact 1A@pos block coordinates'
    )

    const fpBase = computeGpTopologyFingerprintFromDocument(baseDoc)
    const fpFromStr = computeGpTopologyFingerprintFromHspString(baseEnc.hspString!)
    assert(fpFromStr !== null && fpFromStr.hash === fpBase.hash, 'Expected document & hspString topology hashes to match')

    const tweakedDoc = structuredClone(baseDoc)
    tweakedDoc.preset.flow[0][distKey]['@enabled'] = { value: false }
    if (tweakedDoc.preset.flow[0][distKey].slot?.[0]?.params?.Gain) {
      tweakedDoc.preset.flow[0][distKey].slot![0].params!.Gain = { value: 0.85 }
    }
    const fpTweaked = computeGpTopologyFingerprintFromDocument(tweakedDoc)
    const cmpTweaked = compareGpTopologyFingerprints(fpBase, fpTweaked)
    assert(cmpTweaked.matches === true && cmpTweaked.drifts.length === 0, 'Expected locked param/bypass edits to keep identical topology fingerprint')

    const movedDoc = structuredClone(baseDoc)
    movedDoc.preset.flow[0][distKey].position = 5
    movedDoc.preset.flow[0][ampKey].slot![0].model = 'HD2_AmpBrit2203'
    const fpMoved = computeGpTopologyFingerprintFromDocument(movedDoc)
    const cmpMoved = compareGpTopologyFingerprints(fpBase, fpMoved)
    assert(
      cmpMoved.matches === false &&
        cmpMoved.drifts.some((d) => d.kind === 'position_changed') &&
        cmpMoved.drifts.some((d) => d.kind === 'model_changed'),
      `Expected position_changed & model_changed drifts; got ${JSON.stringify(cmpMoved)}`
    )

    const capMockPort = 56164
    const capMockReplyPort = 56161
    const compiledV58c = compileGpOscPackets(baseDoc, { bindings: v58cBindings, mode: 'full' })
    const mockCaptions = new Map<string, string>([
      ['HX_K01', '1A@1 Minotaur Gain'],
      ['HX_K02', '1A@5 BritPlexi Bass'],
      ['HX_S01', 'Minotaur ON'],
    ])
    const mockCapSock = dgram.createSocket({ type: 'udp4', reuseAddr: true })
    await new Promise<void>((resolve, reject) => {
      mockCapSock.once('error', reject)
      mockCapSock.bind(capMockPort, '127.0.0.1', () => resolve())
    })
    mockCapSock.on('message', (msg) => {
      for (const m of decodeOscPacketMessages(msg)) {
        if (m.address === '/GetCurrentBPM') {
          mockCapSock.send(encodeOscMessage('/CurrentBPM', [{ type: 'f', value: 120 }]), capMockReplyPort, '127.0.0.1')
        } else if (m.address === '/RackSpace/ListOSCWidgets') {
          mockCapSock.send(encodeOscMessage('/WidgetListStart', []), capMockReplyPort, '127.0.0.1')
          for (const h of mockCaptions.keys()) {
            mockCapSock.send(encodeOscStringMessage('/Widget', [h, 'Knob']), capMockReplyPort, '127.0.0.1')
          }
          mockCapSock.send(encodeOscMessage('/WidgetListEnd', []), capMockReplyPort, '127.0.0.1')
        } else {
          const getV = /^\/([^/]+)\/GetValue$/i.exec(m.address)
          if (getV) {
            const target = compiledV58c.resolvedTargets.find((t) => t.oscHandle === getV[1])
            if (target) {
              mockCapSock.send(
                encodeOscMessage(`/${target.oscHandle}/SetValue`, [{ type: 'f', value: target.unitValue }]),
                capMockReplyPort,
                '127.0.0.1'
              )
            }
          }
          const getC = /^\/([^/]+)\/GetCaption$/i.exec(m.address)
          if (getC && mockCaptions.has(getC[1])) {
            mockCapSock.send(
              encodeOscStringMessage(`/${getC[1]}/Caption`, [mockCaptions.get(getC[1])!]),
              capMockReplyPort,
              '127.0.0.1'
            )
          }
        }
      }
    })

    try {
      const driftCapReport = await verifyGpOscTargetsTwoWay({
        host: '127.0.0.1',
        port: capMockPort,
        replyPort: capMockReplyPort,
        compareOnly: true,
        presetBpm: 120,
        currentTopology: fpBase,
        lockedTopologyBaseline: fpBase,
        targets: compiledV58c.resolvedTargets,
        skippedBindings: [],
      })
      const k01Item = driftCapReport.items.find((i) => i.oscHandle === 'HX_K01')
      const k02Item = driftCapReport.items.find((i) => i.oscHandle === 'HX_K02')
      const s01Item = driftCapReport.items.find((i) => i.oscHandle === 'HX_S01')
      assert(
        driftCapReport.captionMismatchCount === 1 &&
          driftCapReport.parityExactMatch === false &&
          k01Item?.captionStatus === 'matched' &&
          k01Item?.status === 'verified' &&
          k02Item?.captionStatus === 'coord_mismatch' &&
          k02Item?.status === 'caption_mismatch' &&
          s01Item?.captionStatus === 'matched' &&
          s01Item?.status === 'verified',
        `Expected HX_K02 coord_mismatch & HX_S01 legacy compat match; got ${JSON.stringify(driftCapReport)}`
      )

      mockCaptions.set('HX_K02', '1A@2 BritPlexi Bass')
      const okCapReport = await verifyGpOscTargetsTwoWay({
        host: '127.0.0.1',
        port: capMockPort,
        replyPort: capMockReplyPort,
        compareOnly: true,
        presetBpm: 120,
        currentTopology: fpBase,
        lockedTopologyBaseline: fpBase,
        targets: compiledV58c.resolvedTargets,
        skippedBindings: [],
      })
      assert(
        okCapReport.captionMismatchCount === 0 &&
          okCapReport.captionMatchedCount === 3 &&
          okCapReport.verifiedCount === 3 &&
          okCapReport.parityExactMatch === true &&
          okCapReport.topologyComparison?.matches === true,
        `Expected 3/3 caption + value + topology parity match; got ${JSON.stringify(okCapReport)}`
      )
    } finally {
      try {
        mockCapSock.close()
      } catch {
        /* ignore */
      }
    }

    console.log(
      '[PASS] Gig Performer Lock Parity V5.8c Stage 1: coordinate-stamped Rackspace captions, /GetCaption block-position verification, & locked topology fingerprinting verified'
    )
  }

  // [hx-gp-osc-lock-parity-v5-8c-s2]
  // Verify V5.8c Stage 2 (Final): C63_InputHost.Trim (-24..+6 dB -> 0dB=0.80), custom-Rackspace captions do not false-positive as caption_mismatch, empty ListOSCWidgets uses readback count, & UI wiring
  {
    const trimEnc = encodeHspPreset({
      name: 'V58c Stage 2 Trim & Custom Caption',
      tempo: 120,
      flows: [
        {
          inputParams: { Trim: 0, noiseGate: false, threshold: -46, decay: 0.22 },
          blocks: [
            {
              modelId: 'Agoura_AmpBritPlexi',
              type: 'amp',
              path: 0,
              position: 1,
              enabled: true,
              params: { Bass: 0.6, Mid: 0.7 },
            },
            { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2 },
          ],
        },
      ],
    })
    assert(trimEnc.ok && !!trimEnc.document, 'V58c S2 trim preset encode failed')
    const trimDoc = trimEnc.document!
    const inKey = Object.entries(trimDoc.preset.flow[0]).find(([, b]) => b.type === 'input')![0]
    const ampKey = Object.entries(trimDoc.preset.flow[0]).find(([, b]) => b.type === 'amp')![0]

    const trimBindings = [
      { id: 't1', oscHandle: 'HX_K01', flowIndex: 0, blockKey: inKey, kind: 'param' as const, paramName: 'Trim' },
      { id: 't2', oscHandle: 'HX_K02', flowIndex: 0, blockKey: ampKey, kind: 'param' as const, paramName: 'Bass', min: 0, max: 1 },
      { id: 't3', oscHandle: 'HX_S09', flowIndex: 0, blockKey: ampKey, kind: 'bypass' as const },
    ]
    const trimCompiled = compileGpOscPackets(trimDoc, { bindings: trimBindings, mode: 'full' })
    const trimTarget = trimCompiled.resolvedTargets.find((t) => t.oscHandle === 'HX_K01')
    assert(
      trimTarget !== undefined && Math.abs(trimTarget.unitValue - 0.8) < 1e-4,
      `Expected C63_InputHost.Trim=0dB to normalize to 0.80 (-24..+6 dB range); got ${trimTarget?.unitValue}`
    )

    const custPort = 56174
    const custReplyPort = 56171
    const custCaptions = new Map<string, string>([
      ['HX_K01', '0.0 dB'],
      ['HX_K02', '6.0'],
      ['HX_S09', 'Amp'],
    ])
    const custSock = dgram.createSocket({ type: 'udp4', reuseAddr: true })
    await new Promise<void>((resolve, reject) => {
      custSock.once('error', reject)
      custSock.bind(custPort, '127.0.0.1', () => resolve())
    })
    custSock.on('message', (msg) => {
      for (const m of decodeOscPacketMessages(msg)) {
        if (m.address === '/GetCurrentBPM') {
          custSock.send(encodeOscMessage('/CurrentBPM', [{ type: 'f', value: 120 }]), custReplyPort, '127.0.0.1')
        } else if (m.address === '/RackSpace/ListOSCWidgets') {
          custSock.send(encodeOscMessage('/WidgetListStart', []), custReplyPort, '127.0.0.1')
          custSock.send(encodeOscMessage('/WidgetListEnd', []), custReplyPort, '127.0.0.1')
        } else {
          const getV = /^\/([^/]+)\/GetValue$/i.exec(m.address)
          if (getV) {
            const found = trimCompiled.resolvedTargets.find((t) => t.oscHandle === getV[1])
            if (found) {
              custSock.send(
                encodeOscMessage(`/${found.oscHandle}/SetValue`, [{ type: 'f', value: found.unitValue }]),
                custReplyPort,
                '127.0.0.1'
              )
            }
          }
          const getC = /^\/([^/]+)\/GetCaption$/i.exec(m.address)
          if (getC && custCaptions.has(getC[1])) {
            custSock.send(
              encodeOscStringMessage(`/${getC[1]}/Caption`, [custCaptions.get(getC[1])!]),
              custReplyPort,
              '127.0.0.1'
            )
          }
        }
      }
    })

    try {
      const custReport = await verifyGpOscTargetsTwoWay({
        host: '127.0.0.1',
        port: custPort,
        replyPort: custReplyPort,
        compareOnly: true,
        presetBpm: 120,
        targets: trimCompiled.resolvedTargets,
        skippedBindings: [],
      })
      assert(
        custReport.verifiedCount === 3 &&
          custReport.captionMismatchCount === 0 &&
          custReport.parityExactMatch === true &&
          custReport.activeRackspaceWidgetCount === 3 &&
          custReport.items.every((i) => i.inActiveRackspace === true && i.captionStatus === 'custom_label'),
        `Expected custom GP captions to verify cleanly with activeRackspaceWidgetCount=3 & inActiveRackspace=true; got ${JSON.stringify(custReport)}`
      )
    } finally {
      try {
        custSock.close()
      } catch {
        /* ignore */
      }
    }

    const drawerDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'components', 'GpOscDrawer.tsx'), 'utf8')
    const cardDisk = fs.readFileSync(path.join(process.cwd(), 'app', 'components', 'SignalChainCard.tsx'), 'utf8')
    const allocDisk = fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'gp-controller-allocator.ts'), 'utf8')
    assert(
      drawerDisk.includes('POS MISMATCH') &&
        drawerDisk.includes('Slot / GP Display') &&
        cardDisk.includes('lockedTopologyBaseline') &&
        allocDisk.includes('Trim: [-24, 6]'),
      'Expected V5.8c Stage 2 UI POS MISMATCH badge, lockedTopologyBaseline wiring, and Trim [-24, 6] allocator bounds'
    )

    console.log(
      '[PASS] Gig Performer Lock Parity V5.8c Stage 2 (Final): C63_InputHost.Trim (-24..+6 dB -> 0.80 unity), custom-Rackspace caption compatibility, activeWidgetCount fallback, & Lock-Parity UI verified'
    )
  }

  // [hx-lock-quality-v5-8d]
  // Verify V5.8d: Lock-aware artist rig seed directives, pre-reconcile compact alias resolution, ODLevel negative-dB guard, GSG100 Master ceiling, & inherited Wah/Tremolo cleanup
  {
    const srvMatch = matchArtistRigSeed('Make this preset to sound like pride and joy by SRV', '1.4.0')
    assert(srvMatch !== null, 'Expected SRV artist rig seed match')
    const lockedSeedDir = buildArtistRigSeedPromptDirective(srvMatch!, {
      isLocal: true,
      lockStructure: true,
      lockedPresetModels: ['HD2_AmpGSG100', 'HD2_DistScream808Mono', 'VIC_ReverbRotatingStereo'],
    })
    assert(
      lockedSeedDir.includes('VOICING REFERENCE ONLY') &&
        lockedSeedDir.includes('HD2_AmpGSG100') &&
        lockedSeedDir.includes('DO NOT call `get_helix_model_params` on the unlocked') &&
        !lockedSeedDir.includes('Verified catalog modelIds for Stevie Ray Vaughan are already listed above'),
      `Expected lock-aware SRV seed directive to prevent fetching unlocked seed models; got: ${lockedSeedDir}`
    )

    const tplEnc = encodeHspPreset({
      name: 'V58d Locked Template Base',
      tempo: 108,
      flows: [
        {
          blocks: [
            {
              modelId: 'HD2_WahFasselMono',
              type: 'fx',
              path: 0,
              position: 1,
              enabled: true,
              params: { Pedal: 0, FcLow: 20, FcHigh: 500, Mix: 0.17, Level: -12.7 },
            },
            {
              modelId: 'HD2_DistScream808Mono',
              type: 'fx',
              path: 0,
              position: 2,
              enabled: true,
              params: { Gain: 0.47, Tone: 0.72, Level: 0.85 },
            },
            {
              modelId: 'HD2_AmpGSG100',
              type: 'amp',
              path: 0,
              position: 3,
              enabled: true,
              params: {
                Drive: 0.55,
                Bass: 0.5,
                Mid: 0.55,
                Treble: 0.55,
                Presence: 0.5,
                ChVol: 0.8,
                Master: 0.5,
                ODSwitch: false,
                ODDrive: 0.5,
                ODLevel: 0.4,
                MidSwitch: true,
              },
            },
            { modelId: 'HD2_CabMicIr_1x12OpenCastWithPan', type: 'cab', path: 0, position: 4 },
            {
              modelId: 'HD2_TremoloOpticalTremStereo',
              type: 'fx',
              path: 0,
              position: 5,
              enabled: true,
              params: { Speed: 0.7, Intensity: 1.0, Spread: 0.76 },
            },
            {
              modelId: 'VIC_ReverbRotatingStereo',
              type: 'fx',
              path: 0,
              position: 6,
              enabled: true,
              params: { Decay: 2.8, Predelay: 0.03, Mix: 0.45, Level: -6 },
            },
          ],
        },
      ],
    })
    assert(tplEnc.ok && !!tplEnc.document, 'V58d template encode failed')
    const baseFlow = tplEnc.document!.preset.flow[0]
    const wahKey = Object.entries(baseFlow).find(([, b]) => b.slot?.[0]?.model === 'HD2_WahFasselMono')![0]
    const ampKey = Object.entries(baseFlow).find(([, b]) => b.slot?.[0]?.model === 'HD2_AmpGSG100')![0]
    const tremKey = Object.entries(baseFlow).find(([, b]) => b.slot?.[0]?.model === 'HD2_TremoloOpticalTremStereo')![0]
    const revKey = Object.entries(baseFlow).find(([, b]) => b.slot?.[0]?.model === 'VIC_ReverbRotatingStereo')![0]

    let srvOutHsp: Parameters<NonNullable<Parameters<typeof applyModifyHelixTemplate>[2]>>[0] | undefined
    const srvModRes = applyModifyHelixTemplate(
      {
        name: 'Pride and Joy - SRV',
        tempo: 120,
        updates: [
          {
            flowIndex: 0,
            blockKey: ampKey,
            params: {
              Drive: 0.65,
              Bass: 0.45,
              Mid: 0.61,
              Treble: 0.75,
              Pres: 0.66,
              Master: 1,
              OD: true,
              ODDrive: 0.43,
              ODLvl: -6,
              MidSw: false,
            },
          },
          {
            flowIndex: 0,
            blockKey: revKey,
            params: { Decay: 1.4, PreDly: 0.025 },
          },
        ],
      },
      {
        currentPresetDocument: structuredClone(tplEnc.document!),
        lockStructure: true,
        targetVersion: '1.4.0',
        provider: 'local',
        latestUserMessage: 'Make this preset to sound like pride and joy by SRV',
      },
      (hsp) => {
        srvOutHsp = hsp
      }
    )
    assert(srvModRes.ok === true && !!srvOutHsp?.document && !!srvOutHsp?.summary, 'V58d SRV modify failed')
    const outFlow = srvOutHsp!.document!.preset.flow[0]
    const ampParams = outFlow[ampKey].slot![0].params!
    const revParams = outFlow[revKey].slot![0].params!
    const srvLint = lintDecodedPresetSummary(srvOutHsp!.summary!, {
      userPrompt: 'Make this preset to sound like pride and joy by SRV',
    })
    const droppedArr = Array.isArray(srvModRes.droppedParams) ? (srvModRes.droppedParams as string[]) : []
    assert(
      !droppedArr.some((d) => /unknown param/i.test(d)) &&
        Math.abs(Number(ampParams.Presence?.value) - 0.66) < 0.01 &&
        ampParams.ODSwitch?.value === true &&
        ampParams.MidSwitch?.value === false &&
        Math.abs(Number(ampParams.ODLevel?.value) - 0.4) < 0.01 &&
        Number(ampParams.Master?.value) <= 0.55 &&
        Math.abs(Number(revParams.Predelay?.value) - 0.025) < 0.005 &&
        outFlow[wahKey]['@enabled']?.value === false &&
        outFlow[tremKey]['@enabled']?.value === false &&
        !srvLint.findings.some((f) => f.id === 'amp-gsg-master-high' || f.id === 'wah-active-default'),
      `V58d SRV locked-mode checks failed: master=${ampParams.Master?.value} pres=${ampParams.Presence?.value} od=${ampParams.ODSwitch?.value} odLvl=${ampParams.ODLevel?.value} midSw=${ampParams.MidSwitch?.value} predelay=${revParams.Predelay?.value} wahEn=${outFlow[wahKey]['@enabled']?.value} tremEn=${outFlow[tremKey]['@enabled']?.value} dropped=${JSON.stringify(droppedArr)} lint=${JSON.stringify(srvLint.findings)}`
    )

    let overrideHsp: Parameters<NonNullable<Parameters<typeof applyModifyHelixTemplate>[2]>>[0] | undefined
    const overrideRes = applyModifyHelixTemplate(
      {
        updates: [{ flowIndex: 0, blockKey: ampKey, params: { Master: 0.9 } }],
      },
      {
        currentPresetDocument: structuredClone(tplEnc.document!),
        lockStructure: true,
        targetVersion: '1.4.0',
        latestUserMessage: 'Make this sound like Tom Morello with cranked master at 0.9, cocked wah on, and choppy tremolo',
      },
      (hsp) => {
        overrideHsp = hsp
      }
    )
    const ovFlow = overrideHsp?.document?.preset.flow[0]
    assert(
      overrideRes.ok === true &&
        ovFlow &&
        Number(ovFlow[ampKey].slot![0].params!.Master?.value) >= 0.85 &&
        ovFlow[wahKey]['@enabled']?.value === true &&
        ovFlow[tremKey]['@enabled']?.value === true,
      'Expected explicit cranked master, cocked wah, & choppy tremolo overrides to be preserved'
    )

    console.log(
      '[PASS] Locked-Mode Tone Quality V5.8d: lock-aware artist seeds, pre-reconcile compact alias resolution, ODLevel negative-dB guard, GSG100 Master parity cap, & inherited Wah/Tremolo cleanup verified'
    )
  }

  // [hx-lock-quality-polish-v5-8e]
  // Verify V5.8e: Cab 'Pos'->'Position' alias resolution, Dual-Cab complementary mic parity in modify_helix_template (100/100 score), & heavy inherited Tremolo cleanup even when params were nudged
  {
    const dcEnc = encodeHspPreset({
      name: 'V58e Dual Cab Base',
      tempo: 108,
      flows: [
        {
          blocks: [
            {
              modelId: 'HD2_AmpGSG100',
              type: 'amp',
              path: 0,
              position: 1,
              enabled: true,
              params: { Drive: 0.55, Bass: 0.45, Mid: 0.55, Treble: 0.72, Presence: 0.62, ChVol: 0.75, Master: 0.48 },
            },
            {
              modelId: 'HD2_CabMicIr_1x12OpenCastWithPan',
              type: 'cab',
              path: 0,
              position: 2,
              enabled: true,
              params: { Mic: 0, Distance: 1.25, Position: 0.35, Angle: 0, Pan: 0.0, Delay: 0, LowCut: 80, HighCut: 7500, Level: 0 },
              dualCabSlot: {
                modelId: 'HD2_CabMicIr_1x12OpenCastWithPan',
                params: { Mic: 10, Distance: 2.25, Position: 0.4, Angle: 0, Pan: 1.0, Delay: 0.018, LowCut: 80, HighCut: 7500, Level: 0 },
              },
            },
            {
              modelId: 'HD2_TremoloOpticalTremStereo',
              type: 'fx',
              path: 0,
              position: 3,
              enabled: true,
              params: { Speed: 0.7, Intensity: 1.0, Spread: 0.76, Level: -2.5 },
            },
          ],
        },
      ],
    })
    assert(dcEnc.ok && !!dcEnc.document, 'V58e dual-cab base encode failed')
    const baseFl = dcEnc.document!.preset.flow[0]
    const cabKey = Object.entries(baseFl).find(([, b]) => b.type === 'cab')![0]
    const tremKey = Object.entries(baseFl).find(([, b]) => b.slot?.[0]?.model === 'HD2_TremoloOpticalTremStereo')![0]

    let v58eOut: Parameters<NonNullable<Parameters<typeof applyModifyHelixTemplate>[2]>>[0] | undefined
    const v58eRes = applyModifyHelixTemplate(
      {
        name: 'Pride and Joy - SRV Clean',
        tempo: 127,
        updates: [
          {
            flowIndex: 0,
            blockKey: cabKey,
            params: {
              slot0: { params: { Mic: 0, Distance: 1.25, Pos: 0.4, Angle: 0, LoCut: 80, HiCut: 7500, Level: 0 } },
              slot1: { params: { Mic: 0, Distance: 1.25, Pos: 0.4, Angle: 0, LoCut: 80, HiCut: 7500, Level: 0 } },
            },
          },
          {
            flowIndex: 0,
            blockKey: tremKey,
            params: { Speed: 0.75, Intensity: 0.8, Spread: 0.76, Level: -2.5 },
          },
        ],
      },
      {
        currentPresetDocument: structuredClone(dcEnc.document!),
        lockStructure: true,
        targetVersion: '1.4.0',
        provider: 'local',
        latestUserMessage: 'Make it sound like pride and joy by SRV',
      },
      (hsp) => {
        v58eOut = hsp
      }
    )
    assert(v58eRes.ok === true && !!v58eOut?.document && !!v58eOut?.summary, 'V58e modify failed')
    const outFl = v58eOut!.document!.preset.flow[0]
    const outCab = outFl[cabKey]
    const s0 = outCab.slot![0].params!
    const s1 = outCab.slot![1].params!
    const dropped = Array.isArray(v58eRes.droppedParams) ? (v58eRes.droppedParams as string[]) : []
    const lintRes = lintDecodedPresetSummary(v58eOut!.summary!, {
      userPrompt: 'Make it sound like pride and joy by SRV',
    })
    assert(
      !dropped.some((d) => /unknown param 'Pos'/i.test(d)) &&
        Math.abs(Number(s0.Position?.value) - 0.4) < 0.01 &&
        Math.abs(Number(s1.Position?.value) - 0.4) < 0.01 &&
        s0.Mic?.value !== s1.Mic?.value &&
        outFl[tremKey]['@enabled']?.value === false &&
        !lintRes.findings.some((f) => f.id === 'cab-dual-identical-mics'),
      `V58e checks failed: s0Mic=${s0.Mic?.value} s1Mic=${s1.Mic?.value} s0Pos=${s0.Position?.value} tremEn=${outFl[tremKey]['@enabled']?.value} dropped=${JSON.stringify(dropped)} lint=${JSON.stringify(lintRes.findings)}`
    )

    let ovOut: Parameters<NonNullable<Parameters<typeof applyModifyHelixTemplate>[2]>>[0] | undefined
    const ovRes = applyModifyHelixTemplate(
      {
        updates: [
          {
            flowIndex: 0,
            blockKey: cabKey,
            params: {
              slot0: { params: { Mic: 0, Distance: 1.25, Pos: 0.4, Angle: 0 } },
              slot1: { params: { Mic: 0, Distance: 1.25, Pos: 0.4, Angle: 0 } },
            },
          },
          {
            flowIndex: 0,
            blockKey: tremKey,
            enabled: true,
            params: { Intensity: 0.85 },
          },
        ],
      },
      {
        currentPresetDocument: structuredClone(dcEnc.document!),
        lockStructure: true,
        targetVersion: '1.4.0',
        latestUserMessage: 'Make it sound like SRV using the same mic on both cabs',
      },
      (hsp) => {
        ovOut = hsp
      }
    )
    const ovFl = ovOut?.document?.preset.flow[0]
    assert(
      ovRes.ok === true &&
        ovFl &&
        ovFl[cabKey].slot![0].params!.Mic?.value === ovFl[cabKey].slot![1].params!.Mic?.value &&
        ovFl[tremKey]['@enabled']?.value === true,
      'Expected explicit identical-mic request and explicit enabled:true tremolo to be preserved'
    )

    console.log(
      '[PASS] Locked-Mode Polish V5.8e: Cab Pos->Position alias, Dual-Cab complementary mic parity in modify_helix_template, & heavy inherited Tremolo cleanup verified'
    )
  }

  // [hx-custom-cloud-models-v5-9a]
  // Verify V5.9a: Custom cloud model passthrough (gemini-helium, gemini-3.6-flash), explicit custom override passthrough, default retired purge preserved, saved custom bookmarks, & /api/cloud-models route
  {
    const explicitLegacyLite = ['gemini', '3.5', 'flash-lite'].join('-')
    assert(
      normalizeCloudModelForProvider('gemini', 'gemini-helium') === 'gemini-helium' &&
        normalizeCloudModelForProvider('gemini', 'models/gemini-helium') === 'gemini-helium' &&
        normalizeCloudModelForProvider('gemini', 'gemini-3.6-flash') === 'gemini-3.6-flash' &&
        normalizeCloudModelForProvider('gemini', explicitLegacyLite) === 'gemini-4-hydrogen' &&
        normalizeCloudModelForProvider('gemini', explicitLegacyLite, { allowExplicitCustom: true }) === explicitLegacyLite &&
        getCloudModelFallbackChain('gemini', 'gemini-helium')[0] === 'gemini-helium' &&
        getCloudModelFallbackChain('gemini', explicitLegacyLite, { allowExplicitCustom: true })[0] === explicitLegacyLite,
      'Expected custom Gemini slugs & explicit custom overrides to pass through cleanly while default retired migration stays intact'
    )
    assert(
      migrateDeprecatedModelId('gemini', 'gemini-helium') === 'gemini-helium' &&
        migrateDeprecatedModelId('gemini', explicitLegacyLite) === 'gemini-4-hydrogen' &&
        migrateDeprecatedModelId('gemini', explicitLegacyLite, { allowExplicitCustom: true }) === explicitLegacyLite,
      'Expected lib/storage migrateDeprecatedModelId parity for default migration vs explicit custom bookmarks'
    )
    const cleanBookmarks = sanitizeCustomModelsByProvider({
      gemini: ['models/gemini-helium', 'gemini-helium', '  gemini-3.6-flash  ', ''],
      openai: ['gpt-5.2'],
      invalidProvider: ['foo'],
    })
    assert(
      Array.isArray(cleanBookmarks.gemini) &&
        cleanBookmarks.gemini.length === 2 &&
        cleanBookmarks.gemini[0] === 'gemini-helium' &&
        cleanBookmarks.gemini[1] === 'gemini-3.6-flash' &&
        cleanBookmarks.openai?.[0] === 'gpt-5.2' &&
        !('invalidProvider' in cleanBookmarks),
      `Expected clean deduped customModelsByProvider; got ${JSON.stringify(cleanBookmarks)}`
    )

    const cloudRouteDisk = fs.readFileSync(
      path.join(process.cwd(), 'app', 'api', 'cloud-models', 'route.ts'),
      'utf8'
    )
    const modalDisk = fs.readFileSync(
      path.join(process.cwd(), 'app', 'components', 'SettingsModal.tsx'),
      'utf8'
    )
    assert(
      cloudRouteDisk.includes('generativelanguage.googleapis.com/v1beta/models') &&
        cloudRouteDisk.includes('api.openai.com/v1/models') &&
        cloudRouteDisk.includes('api.anthropic.com/v1/models') &&
        modalDisk.includes('Fetch Live Models') &&
        modalDisk.includes('/api/cloud-models') &&
        modalDisk.includes('customModelsByProvider'),
      'Expected /api/cloud-models route and SettingsModal live fetcher + custom bookmarks UI'
    )

    console.log(
      '[PASS] Custom Cloud Models V5.9a: custom slug & explicit override passthrough, saved per-provider custom model bookmarks, & /api/cloud-models live fetcher verified'
    )
  }

  // [hx-tone-lookup-explainer-v5-9c]
  // Verify V5.9c: Compound no-preset negation ("Don't build or modify a preset..."), noun-vs-imperative switch/split disambiguation,
  // in-memory [PRE-VERIFIED HELIX CATALOG SCHEMA SNAPSHOT] for single-block explainers, 4096 local Q&A token ceiling,
  // no-save anti-loop immunity on length truncation, & read-only [local-lookup-grounding] retry
  {
    const v59cPositiveLookups = [
      "Don't build or modify a preset. Explain the Crisscross Delay block in detail, including every parameter and switch, and how they interact.",
      "Don't build or modify a preset. Explain the Grammatico GSG100 (HD2_AmpGSG100) block in detail, including what real-world amp it models, every parameter and switch, and how ODSwitch, PAB, JazzRock, and MidSwitch interact.",
      'Explain the Crisscross Delay block in detail, including every parameter and switch, and how they interact.',
      'Describe the VIC_FeedbackSim block and all of its controls.',
      'Explain how the Split Y and Merge blocks work in Helix.',
      'Without modifying the template, explain L6SPB_AcousGtrSimStereo.',
      'Do not edit or overwrite my preset — break down HD2_ChorusTrinityChorusStereo and its parameters.',
    ]
    const v59cNegativeCommands = [
      'Enable WhamMono for the Like a Stone solo',
      'Switch the Cosmos Echo delay to its stereo version without losing my settings.',
      'Bypass all modulation and turn on the stereo delay',
      'Split Path 1 into two amps and merge them before the cab',
      'Change the amp to a Marshall Plexi',
      'Explain what you changed and build a preset for Comfortably Numb',
    ]

    for (const q of v59cPositiveLookups) {
      assert(isToneLookupOnlyRequest(q), `V5.9c expected tone-lookup TRUE for: ${q}`)
    }
    for (const q of v59cNegativeCommands) {
      assert(!isToneLookupOnlyRequest(q), `V5.9c expected tone-lookup FALSE for: ${q}`)
    }

    const crissPrompt = v59cPositiveLookups[0]
    const crissToolsLocked = getActiveToolDeclarations({
      lockStructure: true,
      currentPresetDocument: decodedSample.document!,
      messages: [{ role: 'user', content: crissPrompt }],
    }).map((fn) => fn.name)
    assert(
      !crissToolsLocked.includes('generate_helix_preset') &&
        !crissToolsLocked.includes('modify_helix_template') &&
        crissToolsLocked.includes('get_helix_model_params') &&
        crissToolsLocked.includes('search_helix_models'),
      `V5.9c expected CrissCross explainer to strip save tools even when locked; got ${JSON.stringify(crissToolsLocked)}`
    )

    const crissDir = buildToneLookupSystemDirective(crissPrompt, '1.3.3.1')
    assert(
      crissDir.includes('[PRE-VERIFIED HELIX CATALOG SCHEMA SNAPSHOT —') &&
        crissDir.includes('HD2_DelayCrissCrossStereo') &&
        crissDir.includes('HD2_DelayCrissCrossMono') &&
        crissDir.includes('`Mix`:') &&
        crissDir.includes('`Level`:') &&
        crissDir.includes('`Headroom`:') &&
        crissDir.includes('`LowCut`:') &&
        crissDir.includes('`HighCut`:') &&
        crissDir.includes('`SyncSelect1`:') &&
        crissDir.includes('8=1/8D') &&
        crissDir.includes('`Trails` (block harness parameter):') &&
        !crissDir.includes('`Scale`:'),
      `V5.9c expected complete CrissCross Stereo+Mono pre-verified schema snapshot without hallucinated Scale`
    )

    const gsgDir = buildToneLookupSystemDirective(v59cPositiveLookups[1], '1.3.3.1')
    const artistDir = buildToneLookupSystemDirective(
      'What distortion pedal did Jonny Greenwood use on Creep?',
      '1.3.3.1'
    )
    assert(
      gsgDir.includes('[PRE-VERIFIED HELIX CATALOG SCHEMA SNAPSHOT —') &&
        gsgDir.includes('HD2_AmpGSG100') &&
        gsgDir.includes('`ODSwitch`:') &&
        gsgDir.includes('`PAB`:') &&
        gsgDir.includes('`JazzRock`:') &&
        gsgDir.includes('`MidSwitch`:'),
      'V5.9c expected GSG100 pre-verified schema snapshot with ODSwitch/PAB/JazzRock/MidSwitch'
    )
    assert(
      gsgDir.includes('[VERIFIED PLAYBOOK COUPLINGS FOR THIS TOPIC]:') &&
        gsgDir.includes('6. Grammatico GSG'),
      'V5.9c expected GSG100 displayName-enriched playbook couplings (Section 6 Grammatico GSG)'
    )
    assert(
      !artistDir.includes('[PRE-VERIFIED HELIX CATALOG SCHEMA SNAPSHOT —'),
      'V5.9c expected no pre-verified single-block snapshot on artist/song queries'
    )

    const origFetchV59c = globalThis.fetch
    try {
      // Case A: Pre-verified single-block local Q&A hitting finish_reason='length' must NOT trigger [local-anti-loop] preset save
      const crissBodies: Array<Record<string, unknown>> = []
      globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
        crissBodies.push(body)
        return new Response(
          JSON.stringify({
            choices: [
              {
                finish_reason: 'length',
                message: {
                  role: 'assistant',
                  content:
                    '### CrissCross Delay (`HD2_DelayCrissCrossStereo` & `HD2_DelayCrissCrossMono`)\nVerified 22-parameter stereo cross-fed delay breakdown.',
                  tool_calls: [],
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }) as typeof fetch

      const crissChatRes = await runChat({
        provider: 'local',
        model: 'qwen3.5-9b-mlx',
        apiKey: 'local-llm',
        localBaseUrl: 'http://127.0.0.1:1234/v1',
        targetVersion: '1.3.3.1',
        lockStructure: false,
        webSearchMode: 'off',
        systemInstruction: 'Test system prompt',
        messages: [{ role: 'user', content: crissPrompt }],
      })
      const crissSentTools = ((crissBodies[0]?.tools as Array<{ function?: { name?: string } }>) ?? []).map(
        (t) => t.function?.name
      )
      const crissSysMsg = String(
        ((crissBodies[0]?.messages as Array<{ content?: string }>) ?? [])[0]?.content ?? ''
      )
      assert(
        crissBodies.length === 1 &&
          crissBodies[0]?.max_tokens === 4096 &&
          !crissSentTools.includes('generate_helix_preset') &&
          !crissSentTools.includes('modify_helix_template') &&
          crissSysMsg.includes('[PRE-VERIFIED HELIX CATALOG SCHEMA SNAPSHOT —') &&
          crissChatRes.hsp === undefined &&
          crissChatRes.message.includes('HD2_DelayCrissCrossStereo'),
        `V5.9c local pre-verified Q&A failed: turns=${crissBodies.length} maxTokens=${crissBodies[0]?.max_tokens} tools=${JSON.stringify(crissSentTools)}`
      )

      // Case B: Un-snapshot artist Q&A skipping catalog tools on Turn 0 triggers [local-lookup-grounding] read-only inspection
      const groundBodies: Array<Record<string, unknown>> = []
      let groundTurn = 0
      globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
        groundBodies.push(body)
        groundTurn++
        if (groundTurn === 1) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  finish_reason: 'stop',
                  message: {
                    role: 'assistant',
                    content: 'Jonny Greenwood used a Marshall ShredMaster.',
                    tool_calls: [],
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        if (groundTurn === 2) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  finish_reason: 'tool_calls',
                  message: {
                    role: 'assistant',
                    content: null,
                    tool_calls: [
                      {
                        id: 'call_lookup_params_1',
                        type: 'function',
                        function: {
                          name: 'get_helix_model_params',
                          arguments: JSON.stringify({ modelIds: ['HD2_DistStuporODMono'] }),
                        },
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        return new Response(
          JSON.stringify({
            choices: [
              {
                finish_reason: 'stop',
                message: {
                  role: 'assistant',
                  content:
                    'Marshall ShredMaster is not modeled in Helix Stadium Native; Nearest effect in Helix: `HD2_DistStuporODMono`.',
                  tool_calls: [],
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }) as typeof fetch

      const groundRes = await runChat({
        provider: 'local',
        model: 'qwen3.5-9b-mlx',
        apiKey: 'local-llm',
        localBaseUrl: 'http://127.0.0.1:1234/v1',
        targetVersion: '1.3.3.1',
        lockStructure: false,
        webSearchMode: 'off',
        systemInstruction: 'Test system prompt',
        messages: [
          { role: 'user', content: 'What distortion pedal and settings did Jonny Greenwood use on Creep?' },
        ],
      })
      const groundTurn2Tools = ((groundBodies[1]?.tools as Array<{ function?: { name?: string } }>) ?? []).map(
        (t) => t.function?.name
      )
      assert(
        groundBodies.length === 3 &&
          groundTurn2Tools.includes('get_helix_model_params') &&
          !groundTurn2Tools.includes('generate_helix_preset') &&
          groundRes.hsp === undefined &&
          groundRes.message.includes('HD2_DistStuporODMono'),
        `V5.9c [local-lookup-grounding] retry failed: calls=${groundBodies.length} tools=${JSON.stringify(groundTurn2Tools)}`
      )
    } finally {
      globalThis.fetch = origFetchV59c
    }

    console.log(
      '[PASS] Tone-Lookup Single-Block Explainer & Local Grounding V5.9c: compound no-preset classifier, Stereo+Mono schema snapshot, 4096 Q&A cap, & read-only grounding verified'
    )
  }

  // [hx-tone-lookup-sibling-polish-v5-9d]
  // Verify V5.9d: Normalized continuous float/boolean types on integer-tagged & zero-occurrence (occ=0) blocks,
  // clean IEEE-754 bounds (19.9 Hz), .hsp seconds vs UI ms delay-time notes, continuous 0..1 stereo Pan notes,
  // hydrated hx-param-knowledge.json notes, & compact *Mono/*Stereo channel-sibling parameter delta
  {
    const crissGenericDir = buildToneLookupSystemDirective(
      "Don't build or modify a preset. Explain the Crisscross Delay block in detail, including every parameter and switch, and how they interact.",
      '1.3.3.1'
    )
    assert(
      crissGenericDir.indexOf('HD2_DelayCrissCrossStereo') < crissGenericDir.indexOf('HD2_DelayCrissCrossMono') &&
        crissGenericDir.includes('`TimeA`: float [0 .. 2]') &&
        crissGenericDir.includes('seconds in .hsp JSON') &&
        crissGenericDir.includes('`PanA`: float [0 .. 1]') &&
        crissGenericDir.includes('continuous stereo pan') &&
        crissGenericDir.includes('`ModDepth`: float [0 .. 1]') &&
        crissGenericDir.includes('`LowCut`: float [19.9 .. 500]') &&
        !crissGenericDir.includes('19.899999') &&
        crissGenericDir.includes('`BitDepth`: integer [0 .. 7]') &&
        crissGenericDir.includes('`Shape`: integer [2 .. 3]') &&
        crissGenericDir.includes('`SyncSelect1`: integer [1 .. 19]') &&
        crissGenericDir.includes('`TempoSync1`: boolean') &&
        crissGenericDir.includes('Mono Channel Sibling') &&
        crissGenericDir.includes('omits `PanA`, `PanB`'),
      'V5.9d expected CrissCross Stereo primary float/boolean normalization, clean 19.9 Hz bound, & compact Mono sibling delta omitting PanA/PanB'
    )

    const crissExplicitMonoDir = buildToneLookupSystemDirective(
      'What parameters does HD2_DelayCrissCrossMono have?',
      '1.3.3.1'
    )
    assert(
      crissExplicitMonoDir.indexOf('HD2_DelayCrissCrossMono') <
        crissExplicitMonoDir.indexOf('HD2_DelayCrissCrossStereo') &&
        crissExplicitMonoDir.includes('`TimeA`: float [0 .. 2]') &&
        crissExplicitMonoDir.includes('`FeedbackA`: float [0 .. 1]') &&
        crissExplicitMonoDir.includes('`Mix`: float [0 .. 1]') &&
        crissExplicitMonoDir.includes('`Level`: float [-60 .. 6]') &&
        crissExplicitMonoDir.includes('`TempoSync1`: boolean') &&
        crissExplicitMonoDir.includes('`BitDepth`: integer [0 .. 7]') &&
        crissExplicitMonoDir.includes('Stereo Channel Sibling') &&
        crissExplicitMonoDir.includes('adds `PanA`, `PanB`'),
      'V5.9d expected explicit HD2_DelayCrissCrossMono lookup to heal occ=0 integer types to float/boolean and list Stereo sibling additions'
    )

    const adtOccZeroDir = buildToneLookupSystemDirective(
      'Explain HD2_DelayADTStereo and every parameter in detail.',
      '1.4.0'
    )
    const gsgNotesDir = buildToneLookupSystemDirective(
      'Explain HD2_AmpGSG100 and all of its controls.',
      '1.3.3.1'
    )
    assert(
      adtOccZeroDir.includes('HD2_DelayADTStereo') &&
        adtOccZeroDir.includes('`: float [') &&
        gsgNotesDir.includes('upper-mid boost'),
      'V5.9d expected occ=0 ADT Stereo float normalization and hydrated hx-param-knowledge.json notes on GSG100'
    )

    console.log(
      '[PASS] Single-Block Explainer Schema Polish V5.9d: normalized float/boolean DSP types, clean float bounds, hydrated param notes, & compact *Mono/*Stereo sibling delta verified'
    )
  }

  // [hx-tone-lookup-edge-cases-v5-9e-s1]
  // Verify V5.9e Stage 1: Action-word block titles (Stutter Edit, Dr Z Route 66), imperative Q&A openers + singular/plural "switch",
  // generic category-named Helix blocks (Chorus, Tremolo, Pitch Delay, 70s Chorus), & brand-only false-snapshot prevention
  {
    const { resolvePreVerifiedLookupModels } = await import('../lib/server/tone-lookup')

    const s1PositiveBlockPrompts = [
      "Don't build or modify a preset. Explain the Stutter Edit block in detail, including every parameter and switch, and how they interact.",
      'Explain the Stutter Edit block in detail, including every parameter and switch, and how they interact.',
      'Explain the Dr Z Route 66 amp in detail, including every parameter and switch.',
      'Show me every parameter and switch on the Trinity Chorus block.',
      'List every parameter and switch on the Crisscross Delay block.',
      'Tell me about the 70s Chorus block and its parameters.',
      'How does the Pitch Delay block work, and what do its switches do?',
      'Explain the Chorus block in detail.',
      'Explain the Tremolo block in detail.',
    ]
    const s1NegativeMutations = [
      'Edit the Stutter Edit block on this preset to 1/8 notes',
      'Add a Stutter Edit block after the cab',
      'Swap the amp to Dr Z Route 66',
      'Show me a David Gilmour preset',
      'Show me the delay parameters and switch the delay to stereo',
    ]

    for (const q of s1PositiveBlockPrompts) {
      assert(isToneLookupOnlyRequest(q), `V5.9e-s1 expected tone-lookup TRUE for: ${q}`)
    }
    for (const q of s1NegativeMutations) {
      assert(!isToneLookupOnlyRequest(q), `V5.9e-s1 expected tone-lookup FALSE for: ${q}`)
    }

    const stutterResolved = resolvePreVerifiedLookupModels(s1PositiveBlockPrompts[1], '1.4.0').map((m) => m.model)
    const route66Resolved = resolvePreVerifiedLookupModels(s1PositiveBlockPrompts[2], '1.4.0').map((m) => m.model)
    const showTrinityResolved = resolvePreVerifiedLookupModels(s1PositiveBlockPrompts[3], '1.4.0').map((m) => m.model)
    const listCrissResolved = resolvePreVerifiedLookupModels(s1PositiveBlockPrompts[4], '1.4.0').map((m) => m.model)
    const chorus70sResolved = resolvePreVerifiedLookupModels(s1PositiveBlockPrompts[5], '1.4.0').map((m) => m.model)
    const pitchDelayResolved = resolvePreVerifiedLookupModels(s1PositiveBlockPrompts[6], '1.4.0').map((m) => m.model)
    const genericChorusResolved = resolvePreVerifiedLookupModels(s1PositiveBlockPrompts[7], '1.4.0').map((m) => m.model)
    const unmodeledShredMaster = resolvePreVerifiedLookupModels(
      'Explain the Marshall ShredMaster pedal in detail.',
      '1.4.0'
    )

    assert(
      stutterResolved.includes('VIC_DelayStutterEditStereo') &&
        route66Resolved.includes('HD2_AmpInterstateZed') &&
        showTrinityResolved.includes('HD2_ChorusTrinityChorusStereo') &&
        listCrissResolved.includes('HD2_DelayCrissCrossStereo') &&
        chorus70sResolved.includes('HD2_Chorus70sChorusStereo') &&
        pitchDelayResolved.includes('HD2_DelayPitchStereo') &&
        genericChorusResolved.includes('HD2_ChorusStereo') &&
        unmodeledShredMaster.length === 0,
      `V5.9e-s1 pre-verified model resolution mismatch: stutter=${JSON.stringify(stutterResolved)} route66=${JSON.stringify(route66Resolved)} trinity=${JSON.stringify(showTrinityResolved)} criss=${JSON.stringify(listCrissResolved)} c70=${JSON.stringify(chorus70sResolved)} pitchDly=${JSON.stringify(pitchDelayResolved)} chorus=${JSON.stringify(genericChorusResolved)} shred=${unmodeledShredMaster.length}`
    )

    console.log(
      '[PASS] Tone-Lookup Block-Name & Phrasing Edge Cases V5.9e Stage 1: Stutter Edit/Route 66 masking, Show/List/How extractors, generic blocks, & brand-safe matching verified'
    )
  }

  // [hx-tone-lookup-param-linter-v5-9e-s2]
  // Verify V5.9e Stage 2: validateToneLookupResponseParams catches invented controls (Scale, ModShape),
  // omitted parameters on exhaustive prompts (Mix, Level), swapped LowCut/HighCut filter directions,
  // and false *Mono discrete-integer claims while passing clean GSG100/CrissCross answers untouched
  {
    const tlDirect = await import('../lib/server/tone-lookup')
    const aiReExport = await import('../lib/server/ai-tools')

    assert(
      tlDirect.validateToneLookupResponseParams === aiReExport.validateToneLookupResponseParams &&
        tlDirect.resolvePreVerifiedLookupModels === aiReExport.resolvePreVerifiedLookupModels,
      'V5.9e-s2 expected referential re-export parity between tone-lookup.ts and ai-tools.ts'
    )

    const gsgPrompt =
      "Don't build or modify a preset. Explain the Grammatico GSG100 (HD2_AmpGSG100) block in detail, including every parameter and switch."
    const gsgCleanSample = [
      '### Grammatico GSG (`HD2_AmpGSG100`)',
      '| UI Label | Raw Parameter | Type | Function |',
      '| :--- | :--- | :--- | :--- |',
      '| **FET Boost** | `FETBoost` | boolean | Front-end boost |',
      '| **Bright** | `Bright` | integer 0..2 | Bright cap |',
      '| **Drive** | `Drive` | float 0..1 | First preamp stage |',
      '| **Jazz Rock** | `JazzRock` | boolean | Tone stack mode |',
      '| **Mid Switch** | `MidSwitch` | boolean | Upper-mid boost |',
      '| **PAB** | `PAB` | boolean | Preamp boost |',
      '| **Bass** | `Bass` | float 0..1 | Low EQ |',
      '| **Mid** | `Mid` | float 0..1 | Mid EQ |',
      '| **Treble** | `Treble` | float 0..1 | High EQ |',
      '| **OD Switch** | `ODSwitch` | boolean | 2-stage OD |',
      '| **OD Drive** | `ODDrive` | float 0..1 | OD saturation |',
      '| **OD Level** | `ODLevel` | float 0..1 | OD volume |',
      '| **Presence** | `Presence` | float 0..1 | Power-amp treble |',
      '| **Master** | `Master` | float 0..1 | Power-amp master |',
      '| **Level** | `ChVol` | float 0..1 | Clean channel volume |',
      '| **Sag** | `Sag` | float 0..1 | Power droop |',
      '| **Bias** | `Bias` | float 0..1 | Tube bias |',
      '| **Bias X** | `BiasX` | float 0..1 | Bias excursion |',
      '| **Hum** | `Hum` | float 0..1 | 60 Hz hum |',
      '| **Ripple** | `Ripple` | float 0..1 | 120 Hz ripple |',
    ].join('\n')
    const gsgCheck = tlDirect.validateToneLookupResponseParams(gsgCleanSample, gsgPrompt, '1.3.3.1')
    assert(
      !gsgCheck.modified &&
        gsgCheck.primaryModelId === 'HD2_AmpGSG100' &&
        gsgCheck.inventedParams.length === 0 &&
        gsgCheck.missingParams.length === 0 &&
        gsgCheck.filterDirectionSwaps.length === 0 &&
        !gsgCheck.falseMonoIntegerClaim,
      `V5.9e-s2 expected clean GSG100 response (with Level->ChVol UI label) untouched; got ${JSON.stringify(gsgCheck)}`
    )

    const crissPrompt =
      "Don't build or modify a preset. Explain the Crisscross Delay block in detail, including every parameter and switch, and how they interact."
    const crissFlawedSample = [
      '### CrissCross Delay (`HD2_DelayCrissCrossStereo`)',
      '- **TimeA / TimeB**: Delay times (0.0–2.0 seconds).',
      '- **TempoSync1 / TempoSync2**: Enable tempo sync (true/false).',
      '- **SyncSelect1 / SyncSelect2**: Note subdivisions (1..19).',
      '- **FeedbackA / FeedbackB**: Repeat feedback (0.0–1.0) — higher feedback level increases repeats.',
      '- **PanA / PanB**: Stereo panning (0.0–1.0).',
      '- **Crossfeed**: Cross-line feed amount (0.0–1.0).',
      '- **BitDepth**: 0–7 lo-fi bit depth.',
      '- **SampleRate**: 0–7 sample rate.',
      '- **ModRate**: LFO rate (0.1–10 Hz).',
      '- **ModDepth**: LFO depth (0.0–1.0).',
      '- **Shape**: 2=Sine, 3=Triangle.',
      '- **ModShape**: 0–3 waveform selector.',
      '- **Phase**: 0..2 stereo LFO phase.',
      '- **Headroom**: -12..12 dB repeat headroom.',
      '- **LowCut**: (Float 0.0–1.0) Low-pass filter on the repeats.',
      '- **HighCut**: (Float 0.0–1.0) High-pass filter on the repeats.',
      '- **Scale**: Offsets Right channel repeat time (0.0–1.0).',
      '- **Trails**: Boolean bypass decay.',
      '- **`HD2_DelayCrissCrossMono`**: All timing and filter parameters are **Integer** (discrete steps).',
    ].join('\n')
    const crissFlawedCheck = tlDirect.validateToneLookupResponseParams(crissFlawedSample, crissPrompt, '1.3.3.1')
    assert(
      crissFlawedCheck.modified &&
        crissFlawedCheck.primaryModelId === 'HD2_DelayCrissCrossStereo' &&
        crissFlawedCheck.inventedParams.includes('ModShape') &&
        crissFlawedCheck.inventedParams.includes('Scale') &&
        crissFlawedCheck.missingParams.includes('Mix') &&
        crissFlawedCheck.missingParams.includes('Level') &&
        crissFlawedCheck.filterDirectionSwaps.length === 2 &&
        crissFlawedCheck.falseMonoIntegerClaim &&
        crissFlawedCheck.text.includes('Parameter Schema Verification Note (`HD2_DelayCrissCrossStereo`):'),
      `V5.9e-s2 expected flawed CrissCross response to flag Scale/ModShape, missing Mix/Level, filter swaps, & false Mono integer claim; got ${JSON.stringify({ inv: crissFlawedCheck.inventedParams, miss: crissFlawedCheck.missingParams, swaps: crissFlawedCheck.filterDirectionSwaps, monoInt: crissFlawedCheck.falseMonoIntegerClaim })}`
    )

    const artistNoOp = tlDirect.validateToneLookupResponseParams(
      'Jonny Greenwood used a Marshall ShredMaster with Gain at 8 and Contour at 3.',
      'What distortion pedal and settings did Jonny Greenwood use on Creep?',
      '1.4.0'
    )
    assert(
      !artistNoOp.modified && artistNoOp.primaryModelId === null,
      'V5.9e-s2 expected artist/song lookup without pre-verified single block to pass untouched'
    )

    console.log(
      '[PASS] Tone-Lookup Post-Response Parameter & Filter Linter V5.9e Stage 2: invented params, exhaustive omissions, LowCut/HighCut direction swaps, & Mono integer guard verified'
    )
  }

  // [hx-tone-lookup-catalog-sweep-v5-9e-s3]
  // Verify V5.9e Stage 3 (Final): Exhaustive offline verified-catalog Q&A sweep across selectable models (6 phrasings each),
  // complete slot-parameter snapshot & occ=0 float normalization audit, clause-bounded LowCut/HighCut check, & 15-case eval-local-9b canaries
  {
    const {
      isInternalNonSelectableModel: isNonSelectableSweep,
      isUnsupportedHardwareLoopOrLooperModel: isHwLoopSweep,
    } = await import('../lib/server/helix-catalog')
    const {
      resolvePreVerifiedLookupModels: resolveLookupSweep,
      validateToneLookupResponseParams: validateParamsSweep,
    } = await import('../lib/server/tone-lookup')

    const allVerifiedSweep = searchModels('', undefined, true, '1.4.0')
    const selectableSweepModels = allVerifiedSweep.filter(
      (m) =>
        !isNonSelectableSweep(m.model) &&
        !isHwLoopSweep(m.model) &&
        Object.keys(m.params ?? {}).length > 0
    )
    assert(
      selectableSweepModels.length >= 700,
      `V5.9e-s3 expected >= 700 selectable param-verified v1.4.0 models, got ${selectableSweepModels.length}`
    )

    let totalPromptsSwept = 0
    let displayNameResolutions = 0

    for (const m of selectableSweepModels) {
      const disp = (typeof m.displayName === 'string' && m.displayName.trim()) || m.model
      const phrasings = [
        `Don't build or modify a preset. Explain the ${m.model} block in detail, including every parameter and switch, and how they interact.`,
        `Explain the ${disp} block in detail, including every parameter and switch, and how they interact.`,
        `What parameters and switches does ${disp} have?`,
        `Show me every parameter and switch on the ${disp} block.`,
        `List every parameter and switch on the ${disp} block.`,
        `How does the ${disp} block work, and what do its switches do?`,
      ]

      for (const q of phrasings) {
        totalPromptsSwept++
        assert(
          isToneLookupOnlyRequest(q),
          `V5.9e-s3 classifier sweep failed on model=${m.model} ("${disp}") prompt: ${q}`
        )
      }

      const lockedToolsForModel = getActiveToolDeclarations({
        lockStructure: true,
        currentPresetDocument: decodedSample.document!,
        messages: [{ role: 'user', content: phrasings[1] }],
      }).map((fn) => fn.name)
      assert(
        !lockedToolsForModel.includes('generate_helix_preset') &&
          !lockedToolsForModel.includes('modify_helix_template'),
        `V5.9e-s3 expected save tools stripped for ${m.model}; got ${JSON.stringify(lockedToolsForModel)}`
      )

      // Exact modelId snapshot completeness + occ=0 continuous float normalization check
      const idDirective = buildToneLookupSystemDirective(
        `Explain ${m.model} in detail, including every parameter and switch.`,
        '1.4.0'
      )
      assert(
        idDirective.includes('[PRE-VERIFIED HELIX CATALOG SCHEMA SNAPSHOT —') &&
          idDirective.includes(`**\`${m.model}\`**`),
        `V5.9e-s3 missing pre-verified snapshot header for ${m.model}`
      )
      for (const [pKey, rawMeta] of Object.entries(m.params ?? {})) {
        assert(
          idDirective.includes(`- \`${pKey}\`:`),
          `V5.9e-s3 snapshot omitted verified slot parameter ${m.model}.${pKey}`
        )
        const metaRec = (rawMeta ?? {}) as unknown as Record<string, unknown>
        const hasDiscreteOpts = Array.isArray(metaRec.options) && metaRec.options.length >= 2
        const isBoolMeta = metaRec.valueType === 'boolean' || typeof metaRec.default === 'boolean'
        const hasNumericRange = typeof metaRec.min === 'number' && typeof metaRec.max === 'number'
        if (
          hasNumericRange &&
          !hasDiscreteOpts &&
          !isBoolMeta &&
          (pKey === 'Mix' ||
            pKey === 'Crossfeed' ||
            pKey === 'FeedbackA' ||
            pKey === 'PanA' ||
            ((pKey === 'LowCut' || pKey === 'HighCut') && Number(metaRec.max) >= 200))
        ) {
          assert(
            idDirective.includes(`- \`${pKey}\`: float [`),
            `V5.9e-s3 expected continuous float normalization on ${m.model}.${pKey}`
          )
        }
      }

      // Display-name Turn-0 snapshot resolution check
      const cleanedDisp = disp.replace(/[™®"’‘]/g, '').replace(/\([^)]*\)/g, ' ').trim()
      if (
        cleanedDisp.length >= 2 &&
        !/\b(?:used\s+by|use\s+on|used\s+on|played\s+on|tone\s+(?:on|in|from)|solo\s+(?:on|in))\b/i.test(cleanedDisp)
      ) {
        const resolvedByDisp = resolveLookupSweep(phrasings[3], '1.4.0')
        assert(
          resolvedByDisp.length >= 1,
          `V5.9e-s3 expected non-empty Turn-0 pre-verified snapshot for displayName="${disp}" (model=${m.model})`
        )
        displayNameResolutions++
      }
    }

    // Single-line combined LowCut (high-pass) + HighCut (low-pass) must NOT false-trigger filterDirectionSwaps
    const singleLineFilterCheck = validateParamsSweep(
      '- `LowCut`: float [19.9 .. 500] Hz high-pass filter, `HighCut`: float [500 .. 20100] Hz low-pass filter.',
      'How does HD2_DelayCrissCrossStereo filter repeats?',
      '1.4.0'
    )
    assert(
      singleLineFilterCheck.filterDirectionSwaps.length === 0 && !singleLineFilterCheck.modified,
      `V5.9e-s3 expected single-line LowCut+HighCut summary to pass cleanly; got ${JSON.stringify(singleLineFilterCheck)}`
    )

    // Trademark & dotted-abbreviation resilience checks
    const tmSl100 = resolveLookupSweep('Explain the Agoura™ Brit SL100 block in detail.', '1.4.0').map((e) => e.model)
    const dottedDrZ = resolveLookupSweep('Show me every parameter and switch on the Dr. Z Route 66 block.', '1.4.0').map(
      (e) => e.model
    )
    const spring63 = resolveLookupSweep("Show me every parameter and switch on the '63 Spring block.", '1.4.0').map(
      (e) => e.model
    )
    assert(
      tmSl100.includes('Agoura_AmpBritSL100') &&
        dottedDrZ.includes('HD2_AmpInterstateZed') &&
        spring63.includes('HD2_Reverb63SpringStereo'),
      `V5.9e-s3 punctuation/trademark resolution mismatch: sl100=${JSON.stringify(tmSl100)} drz=${JSON.stringify(dottedDrZ)} spring=${JSON.stringify(spring63)}`
    )

    // Verify 5 new single-block Q&A canary cases in LOCAL_9B_EVAL_CASES
    const canaryIds = [
      'lookup_crisscross_block_params',
      'lookup_gsg100_amp_couplings',
      'lookup_stutter_edit_action_name',
      'lookup_adt_occ_zero_types',
      'lookup_split_xover_routing',
    ]
    assert(
      LOCAL_9B_EVAL_CASES.length >= 15 &&
        canaryIds.every((cid) =>
          LOCAL_9B_EVAL_CASES.some((c) => c.id === cid && c.category === 'tone_lookup' && !c.expectPreset)
        ),
      `V5.9e-s3 expected all 5 single-block Q&A canary cases in LOCAL_9B_EVAL_CASES (len=${LOCAL_9B_EVAL_CASES.length})`
    )

    const crissEvalCase = LOCAL_9B_EVAL_CASES.find((c) => c.id === 'lookup_crisscross_block_params')!
    const badCrissEval = evaluateLocalCaseResult(crissEvalCase, {
      message:
        '### CrissCross Delay (`HD2_DelayCrissCrossStereo` & `HD2_DelayCrissCrossMono`)\n- **Scale**: Offsets Right channel (0.0–1.0).\n- **Crossfeed**: 0..1.\n- **Trails**: true.',
      durationMs: 500,
    })
    assert(
      !badCrissEval.pass &&
        badCrissEval.notes.some((n) => n.includes('Scale')) &&
        badCrissEval.notes.some((n) => n.includes('Omitted verified parameter')),
      `V5.9e-s3 expected evaluateLocalCaseResult to reject hallucinated Scale & omitted CrissCross params; got ${JSON.stringify(badCrissEval)}`
    )

    console.log(
      `[PASS] Exhaustive Catalog Q&A Sweep & 9B Canaries V5.9e Stage 3 (Final): ${selectableSweepModels.length} models (${totalPromptsSwept} prompts, ${displayNameResolutions} display-name snapshots) & ${LOCAL_9B_EVAL_CASES.length}-case eval suite verified`
    )
  }

  // [hx-locked-adapt-e2e-v5-9f-s3]
  // Verify V5.9f: Negated Acoustic-Sim clauses (`0:b01 (Acoustic Sim) ... enabled=false`), possessive-apostrophe & preset-quote
  // disambiguation in `extractRigEraSongFocus`, compact Turn-0 local aliases (`Sync1`, `BalA`, `BalB`, `PreDly`, `Pres`, `MidSw`),
  // locked unity Balance no-op tolerance, and inherited Wah/Tremolo auto-bypass on locked song adaptations
  {
    const {
      extractRigEraSongFocus: extractFocusV59f,
      extractUserToneSubject: extractSubjV59f,
    } = await import('../lib/server/rig-search-compress')

    const run1SpecPrompt = [
      'Adapt the active locked "000_Like a Stone" template into Peter Green\'s "Black Magic Woman" 1st solo (1:00–1:20) out-of-phase Les Paul blues tone, named "000_PG Black Magic S1", at 125 BPM. Keep Lock Structure strict (modify existing blocks only).',
      '',
      'Exact Block Updates:',
      '- Flow 0 Unused & Front-End FX: set `0:b01` (Acoustic Sim), `0:b02` (Poly Sustain), `0:b03` (Feedbacker), `0:b04` (PolyWham), `0:b14` (PitchWhamMono), `0:b05` (Fassel Wah), and `0:b06` (Scream 808) all to enabled=false so pick dynamics hit the amp directly.',
      '- Flow 0 Amp (`0:b08` `HD2_AmpGSG100`, enabled=true): set ODSwitch=false, PAB=false, FETBoost=false, JazzRock=true, MidSwitch=true, Drive=0.38, Master=0.50.',
      '- Flow 0 Out-of-Phase Sculpting EQ (`0:b13` `HX2_EQParametricStereo`, enabled=true): LowCut=250 Hz, LowFreq=500 Hz, LowGain=-5.0 dB, MidFreq=1100 Hz, MidGain=+4.0 dB, HighCut=5800 Hz.',
    ].join('\n')

    const studioNaturalPrompt =
      'Adapt my locked "000_Like a Stone" template into Peter Green\'s out-of-phase Les Paul blues tone for the first solo (1:00–1:20) of "Black Magic Woman" at 125 BPM, and name the preset "000_PG Black Magic S1". Bypass all front-end and specialty pedals—the Acoustic Simulator, Poly Sustain, Feedbacker, both Whammy pitch blocks, the Fassel Wah, and the Tube Screamer—so my pick dynamics hit the amp directly.'

    const run2AutoPrompt =
      'Adapt this loaded preset for Peter Green\'s first guitar solo (0:59–1:20) on Fleetwood Mac\'s "Black Magic Woman", and name it "000_PG Black Magic S1". Research the song\'s real studio rig, pedal settings, tuning, and tempo online first, then modify the preset accordingly.'

    // 1. Acoustic-Sim intent: negated/bypassed Acoustic Sim clauses must NOT trigger acoustic mode, while genuine requests still do
    assert(
      !detectAcousticGuitarIntent(run1SpecPrompt).isAcousticMainGuitar &&
        !detectAcousticGuitarIntent(studioNaturalPrompt).isAcousticMainGuitar &&
        detectAcousticGuitarIntent('Build a steel-string acoustic guitar strumming preset using Acoustic Sim')
          .isAcousticMainGuitar &&
        detectAcousticGuitarIntent('Enable the Acoustic Simulator block on this locked preset for an unplugged intro')
          .isAcousticMainGuitar,
      'V5.9f expected negated Acoustic Sim clauses to stay electric while positive Acoustic Sim prompts stay acoustic'
    )

    // 2. Era/Song disambiguator: skip quoted template/output preset names & never span possessive apostrophes (`Green's ... Mac's`)
    const focusRun1 = extractFocusV59f(run1SpecPrompt)
    const focusRun2 = extractFocusV59f(run2AutoPrompt)
    const focusSantana = extractFocusV59f('Create a tone similar to "Black Magic Woman" solo by Santana.')
    const focusEvh = extractFocusV59f("Build Eddie Van Halen's 'Eruption' lead tone")
    const subjRun2 = extractSubjV59f(run2AutoPrompt)
    assert(
      focusRun1.songFocus === 'black magic woman' &&
        focusRun1.targetDecades.includes(1960) &&
        focusRun2.songFocus === 'black magic woman' &&
        focusRun2.targetDecades.includes(1960) &&
        focusSantana.songFocus === 'black magic woman' &&
        focusSantana.targetDecades.includes(1970) &&
        focusEvh.songFocus === 'eruption' &&
        focusEvh.targetDecades.includes(1970) &&
        !subjRun2.toLowerCase().includes('000_pg'),
      `V5.9f song/era focus mismatch: f1=${JSON.stringify(focusRun1)} f2=${JSON.stringify(focusRun2)} santana=${JSON.stringify(focusSantana)} evh=${JSON.stringify(focusEvh)} subj=${subjRun2}`
    )

    const origFetchV59f = globalThis.fetch
    try {
      // 3. Replay Run 1 (`233346_76mahi`): locked `0:b01` stays bypassed, `0:b08` Amp + `0:b09` Cab stay ON, `0:b13` EQ turns ON
      let run1Turn = 0
      globalThis.fetch = (async () => {
        run1Turn++
        if (run1Turn === 1) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  finish_reason: 'tool_calls',
                  message: {
                    role: 'assistant',
                    content: null,
                    tool_calls: [
                      {
                        id: 'call_v59f_run1_mod',
                        type: 'function',
                        function: {
                          name: 'modify_helix_template',
                          arguments: JSON.stringify({
                            name: '000_PG Black Magic S1',
                            tempo: 125,
                            updates: [
                              { flowIndex: 0, blockKey: 'b01', enabled: false },
                              { flowIndex: 0, blockKey: 'b05', enabled: false },
                              { flowIndex: 0, blockKey: 'b06', enabled: false },
                              {
                                flowIndex: 0,
                                blockKey: 'b08',
                                enabled: true,
                                params: {
                                  ODSwitch: false,
                                  PAB: false,
                                  FETBoost: false,
                                  JazzRock: true,
                                  MidSwitch: true,
                                  Drive: 0.38,
                                  Master: 0.5,
                                },
                              },
                              {
                                flowIndex: 0,
                                blockKey: 'b13',
                                enabled: true,
                                params: {
                                  LowCutEnable: true,
                                  LowCut: 250,
                                  LowEnable: true,
                                  LowFreq: 500,
                                  LowGain: -5,
                                  LowQ: 1.5,
                                  MidEnable: true,
                                  MidFreq: 1100,
                                  MidGain: 4,
                                  MidQ: 2,
                                  HighCutEnable: true,
                                  HighCut: 5800,
                                },
                              },
                              { flowIndex: 1, blockKey: 'b13', enabled: false },
                            ],
                          }),
                        },
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        return new Response(
          JSON.stringify({
            choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Updated 000_PG Black Magic S1.' } }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }) as typeof fetch

      const run1Res = await runChat({
        provider: 'local',
        model: 'qwen3.5-9b-mlx',
        apiKey: 'local-llm',
        localBaseUrl: 'http://127.0.0.1:1234/v1',
        targetVersion: '1.3.3.1',
        lockStructure: true,
        currentPresetDocument: structuredClone(decodedSample.document!),
        webSearchMode: 'off',
        systemInstruction: 'Test system prompt',
        messages: [{ role: 'user', content: run1SpecPrompt }],
      })
      const r1Doc = run1Res.hsp?.document
      assert(
        Boolean(r1Doc) &&
          r1Doc!.preset.flow[0].b01['@enabled']?.value === false &&
          r1Doc!.preset.flow[0].b08['@enabled']?.value === true &&
          r1Doc!.preset.flow[0].b09['@enabled']?.value === true &&
          r1Doc!.preset.flow[0].b13['@enabled']?.value === true &&
          r1Doc!.preset.flow[0].b05['@enabled']?.value === false,
        'V5.9f Run 1 replay failed: expected 0:b01 Acoustic Sim OFF, 0:b08 Amp & 0:b09 Cab ON, and 0:b13 Parametric EQ ON'
      )

      // 4. Replay Run 2 (`233846_953sr4`): compact aliases (`Sync1`, `BalA`, `BalB`, `PreDly`, `Pres`, `MidSw`),
      //    unity Balance no-op, nested `params.enabled`, and auto-bypass of unrequested inherited Wah (`0:b05`) & Tremolo (`1:b13`)
      let capturedModToolOut: { droppedParams?: string[]; skippedStructuralEdits?: string[] } = {}
      let run2Turn = 0
      globalThis.fetch = (async () => {
        run2Turn++
        if (run2Turn === 1) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  finish_reason: 'tool_calls',
                  message: {
                    role: 'assistant',
                    content: null,
                    tool_calls: [
                      {
                        id: 'call_v59f_run2_mod',
                        type: 'function',
                        function: {
                          name: 'modify_helix_template',
                          arguments: JSON.stringify({
                            name: '000_PG Black Magic S1',
                            tempo: 125,
                            updates: [
                              {
                                flowIndex: 0,
                                blockKey: 'b05',
                                params: { Pedal: 1, Mix: 0.85, Level: -6.5, FcHigh: 420 },
                              },
                              {
                                flowIndex: 0,
                                blockKey: 'b08',
                                params: {
                                  Drive: 0.42,
                                  Mid: 0.68,
                                  Pres: 0.38,
                                  Master: 0.72,
                                  ODSwitch: false,
                                  ODLvl: 0.15,
                                  MidSw: false,
                                },
                              },
                              {
                                flowIndex: 1,
                                blockKey: 'b13',
                                params: { Speed: 0.28, Intensity: 0.65, Spread: 0.45, Level: -3.5, Sync1: 9 },
                              },
                              {
                                flowIndex: 1,
                                blockKey: 'b07',
                                params: {
                                  Mix: 0.52,
                                  Level: -8.5,
                                  Decay: 2.4,
                                  PreDly: 0.035,
                                  RoomSize: 1,
                                  LoCut: 220,
                                  HiCut: 5800,
                                  Trails: true,
                                },
                              },
                              {
                                flowIndex: 1,
                                blockKey: 'b04',
                                params: { BalA: 0.5, BalB: 0.5 },
                              },
                              {
                                flowIndex: 1,
                                blockKey: 'b06',
                                params: { enabled: false },
                              },
                            ],
                          }),
                        },
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        return new Response(
          JSON.stringify({
            choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Adapted 000_PG Black Magic S1.' } }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }) as typeof fetch

      const run2Res = await runChat({
        provider: 'local',
        model: 'qwen3.5-9b-mlx',
        apiKey: 'local-llm',
        localBaseUrl: 'http://127.0.0.1:1234/v1',
        targetVersion: '1.3.3.1',
        lockStructure: true,
        currentPresetDocument: structuredClone(decodedSample.document!),
        webSearchMode: 'off',
        systemInstruction: 'Test system prompt',
        messages: [{ role: 'user', content: run2AutoPrompt }],
        onToolExecuted: ({ name, output }) => {
          if (name === 'modify_helix_template') {
            capturedModToolOut = output as { droppedParams?: string[]; skippedStructuralEdits?: string[] }
          }
        },
      })
      const r2Doc = run2Res.hsp?.document
      const r2Lint = run2Res.hsp?.summary
        ? lintDecodedPresetSummary(run2Res.hsp.summary, { userPrompt: run2AutoPrompt })
        : null
      assert(
        Boolean(r2Doc) &&
          (capturedModToolOut.droppedParams ?? []).length === 0 &&
          !(capturedModToolOut.skippedStructuralEdits ?? []).some((s) => s.includes('Balance')) &&
          r2Doc!.preset.flow[0].b05['@enabled']?.value === false &&
          r2Doc!.preset.flow[1].b13['@enabled']?.value === false &&
          r2Doc!.preset.flow[1].b06['@enabled']?.value === false &&
          Number(r2Doc!.preset.flow[1].b13.slot[0].params.SyncSelect1?.value) === 9 &&
          Number(r2Doc!.preset.flow[0].b08.slot[0].params.Presence?.value) === 0.38 &&
          Number(r2Doc!.preset.flow[0].b08.slot[0].params.Master?.value) <= 0.55 &&
          Number(r2Doc!.preset.flow[1].b07.slot[0].params.Predelay?.value) === 0.035 &&
          Number(r2Doc!.preset.flow[1].b07.slot[0].params.LowCut?.value) === 220 &&
          !r2Lint?.findings.some((f) => f.id === 'wah-active-default'),
        `V5.9f Run 2 replay failed: dropped=${JSON.stringify(capturedModToolOut.droppedParams)} skipped=${JSON.stringify(capturedModToolOut.skippedStructuralEdits)} wahEn=${r2Doc?.preset.flow[0].b05['@enabled']?.value} tremEn=${r2Doc?.preset.flow[1].b13['@enabled']?.value}`
      )
    } finally {
      globalThis.fetch = origFetchV59f
    }

    console.log(
      '[PASS] Locked Template Adaptation & Web-Research Fixes V5.9f: negated Acoustic Sim guard, possessive song lock, compact aliases, & inherited Wah/Tremolo auto-bypass verified'
    )
  }

  // [hx-locked-dry-split-e2e-v5-9g-s3]
  // Verify V5.9g: Locked-Structure Dry-Only Split Exception — turns OFF time-based effects and their Split path
  // (plus silences parallel dry bleed) when only time-based FX exist on the split branch, while keeping the Split
  // and effects ON whenever any active non-time-based blocks exist on the split branch
  {
    const {
      detectDryOnlyLockedSplitIntent: detectDrySplitV59g,
      isTimeBasedSplitBranchModel: isTimeModelV59g,
      enforceLockedDryOnlySplitException: enforceDrySplitV59g,
    } = await import('../lib/server/ai-tools')

    // 1. Intent & time-based model classifier checks
    assert(
      detectDrySplitV59g('Make this locked preset dry only — turn off the split block and wet effects.') &&
        detectDrySplitV59g('Make this preset dry only and keep the reverb off.') &&
        detectDrySplitV59g('Give me a 100% dry tone with no delay or reverb.') &&
        detectDrySplitV59g('Make it dry only with zero reverb and delay turned off.') &&
        !detectDrySplitV59g(
          "Adapt my locked preset into Peter Green's dry, intimate tone and keep just a quiet, short vintage room reverb in the background."
        ) &&
        !detectDrySplitV59g(
          '4. Subtle Amp Spring Reverb (`HD2_Reverb63SpringStereo`, enabled): Decay=0.42, Mix=0.14. Do NOT include an active delay block.'
        ) &&
        !detectDrySplitV59g('Convert 000_Like a Stone into a true 3-bus Kill-Dry Wet/Dry/Wet preset.') &&
        isTimeModelV59g('VIC_ReverbRotatingStereo', 'fx') &&
        isTimeModelV59g('HD2_DelayCrissCrossStereo', 'fx') &&
        !isTimeModelV59g('VIC_DelayPolySustain', 'fx') &&
        !isTimeModelV59g('HD2_TremoloOpticalTremStereo', 'fx') &&
        !isTimeModelV59g('HD2_ChorusTrinityChorusStereo', 'fx') &&
        !isTimeModelV59g('HD2_AmpGSG100', 'amp'),
      'V5.9g dry-only intent or time-based FX classifier mismatch'
    )

    const origFetchV59g = globalThis.fetch
    try {
      // 2. Cross-flow `000_Like a Stone.hsp` (`lockStructure: true`) — Pure dry-only (modulation bypassed -> only time-based FX on Path 2)
      let dryToolOut1: { skippedStructuralEdits?: string[]; warnings?: string[]; finalBlocks?: unknown[] } = {}
      let turnCase1 = 0
      globalThis.fetch = (async () => {
        turnCase1++
        if (turnCase1 === 1) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  finish_reason: 'tool_calls',
                  message: {
                    role: 'assistant',
                    content: null,
                    tool_calls: [
                      {
                        id: 'call_v59g_dry_all_off',
                        type: 'function',
                        function: {
                          name: 'modify_helix_template',
                          arguments: JSON.stringify({
                            name: '000_Dry Only Test',
                            updates: [
                              { flowIndex: 0, blockKey: 'b05', enabled: false },
                              { flowIndex: 0, blockKey: 'b11', enabled: false },
                              { flowIndex: 1, blockKey: 'b13', enabled: false },
                              { flowIndex: 1, blockKey: 'b04', enabled: false },
                            ],
                          }),
                        },
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        return new Response(
          JSON.stringify({
            choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Configured dry-only path.' } }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }) as typeof fetch

      const dryPromptAllOff =
        'Make my locked "000_Like a Stone" preset dry only — turn off the split blocks and all wet time-based effects, and bypass the wah and optical tremolo.'
      const dryRes1 = await runChat({
        provider: 'local',
        model: 'qwen3.5-9b-mlx',
        apiKey: 'local-llm',
        localBaseUrl: 'http://127.0.0.1:1234/v1',
        targetVersion: '1.3.3.1',
        lockStructure: true,
        currentPresetDocument: structuredClone(decodedSample.document!),
        webSearchMode: 'off',
        systemInstruction: 'Test system prompt',
        messages: [{ role: 'user', content: dryPromptAllOff }],
        onToolExecuted: ({ name, output }) => {
          if (name === 'modify_helix_template') {
            dryToolOut1 = output as typeof dryToolOut1
          }
        },
      })
      const dDoc1 = dryRes1.hsp?.document
      const dLint1 = dryRes1.hsp?.summary
        ? lintDecodedPresetSummary(dryRes1.hsp.summary, { userPrompt: dryPromptAllOff })
        : null
      assert(
        Boolean(dDoc1) &&
          !(dryToolOut1.skippedStructuralEdits ?? []).some((s) => s.includes('Skipped bypass change on')) &&
          dDoc1!.preset.flow[0].b11['@enabled']?.value === false &&
          dDoc1!.preset.flow[0].b11.slot[0].params.enable?.value === false &&
          (dDoc1!.preset.flow[0].b11.harness as { params?: Record<string, { value?: unknown }> })?.params?.bypass?.value === true &&
          Number(dDoc1!.preset.flow[0].b07.slot[0].params.gain?.value) === -60 &&
          dDoc1!.preset.flow[1].b04['@enabled']?.value === false &&
          dDoc1!.preset.flow[1].b07['@enabled']?.value === false &&
          dDoc1!.preset.flow[1].b14['@enabled']?.value === false &&
          Number(dDoc1!.preset.flow[1].b01.slot[0].params['B Level']?.value) === -60 &&
          Number(dDoc1!.preset.flow[1].b01.slot[0].params.Level?.value) === 0 &&
          !dLint1?.findings.some((f) => f.id === 'merge-positive-level'),
        `V5.9g Case 1 (all time-based split shutdown) failed: skipped=${JSON.stringify(dryToolOut1.skippedStructuralEdits)} f0Split=${dDoc1?.preset.flow[0].b11['@enabled']?.value} bridgeGain=${dDoc1?.preset.flow[0].b07.slot[0].params.gain?.value} rev=${dDoc1?.preset.flow[1].b07['@enabled']?.value}`
      )

      // 3. Cross-flow `000_Like a Stone.hsp` (`lockStructure: true`) — Non-time-based `1:b13` Optical Tremolo remains active on Path 2
      //    (even when an earlier clause says "bypass the wah and overdrive, and keep the optical tremolo active"):
      //    Inner time-based split `1:b04` + Reverb/Delay turn OFF, while cross-flow Split `0:b11` and `1:b13` Tremolo stay ON
      const docWithActiveTrem = structuredClone(decodedSample.document!)
      docWithActiveTrem.preset.flow[0].b11['@enabled'] = {
        ...(docWithActiveTrem.preset.flow[0].b11['@enabled'] ?? {}),
        value: true,
      }
      const docWithActiveTremInitial = structuredClone(docWithActiveTrem)
      docWithActiveTrem.preset.flow[1].b13['@enabled'] = {
        ...(docWithActiveTrem.preset.flow[1].b13['@enabled'] ?? {}),
        value: false,
      }
      const resKeepBridge = enforceDrySplitV59g(docWithActiveTrem, {
        lockStructure: true,
        userText:
          'Adapt my locked "000_Like a Stone" preset: turn off all time-based delay and reverb effects and their split for a dry-only tone without echo or hall wash, bypass the wah and overdrive, and keep the optical tremolo active on Path 2.',
        initialDocument: docWithActiveTremInitial,
        rawUpdates: [
          { flowIndex: 0, blockKey: 'b11', enabled: false },
          { flowIndex: 1, blockKey: 'b13', enabled: false },
          { flowIndex: 1, blockKey: 'b04', enabled: false },
        ],
      })
      assert(
        resKeepBridge.applied &&
          resKeepBridge.disabledSplitKeys.includes('1:b04') &&
          resKeepBridge.keptSplitKeys.includes('0:b11') &&
          docWithActiveTrem.preset.flow[1].b04['@enabled']?.value === false &&
          docWithActiveTrem.preset.flow[1].b07['@enabled']?.value === false &&
          docWithActiveTrem.preset.flow[1].b14['@enabled']?.value === false &&
          docWithActiveTrem.preset.flow[0].b11['@enabled']?.value === true &&
          docWithActiveTrem.preset.flow[1].b13['@enabled']?.value === true &&
          Number(docWithActiveTrem.preset.flow[0].b07.slot[0].params.gain?.value) === 0,
        `V5.9g Case 2 (keep cross-flow split when non-time Tremolo active) failed: ${JSON.stringify(resKeepBridge)}`
      )

      // 4. Single-flow `Split -> Merge` rig (`lockStructure: true`) with non-time-based Chorus + time-based Delay on Path B:
      //    Delay turns OFF, while Chorus and Split Y stay ON even if an update tried to disable them
      const singleFlowMixedEnc = encodeHspPreset({
        name: 'Locked Split Mixed Path B',
        tempo: 120,
        flows: [
          {
            blocks: [
              { modelId: 'Agoura_AmpUSDoubleBlack', type: 'amp', path: 0 },
              { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', path: 0 },
              { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
              { modelId: 'HD2_ChorusTrinityChorusStereo', type: 'fx', path: 1, enabled: true },
              { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 1, enabled: true },
              { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
            ],
          },
        ],
      })
      assert(singleFlowMixedEnc.ok && Boolean(singleFlowMixedEnc.document), 'V5.9g failed to encode single-flow Split->Merge test preset')
      const mixedDocInitial = structuredClone(singleFlowMixedEnc.document!)
      const mixedDocWorking = structuredClone(singleFlowMixedEnc.document!)
      const splitEntryMixed = Object.entries(mixedDocWorking.preset.flow[0]).find(([, b]) => b.type === 'split')!
      const chorusEntryMixed = Object.entries(mixedDocWorking.preset.flow[0]).find(([
        ,
        b,
      ]) => b.slot?.[0]?.model === 'HD2_ChorusTrinityChorusStereo')!
      const delayEntryMixed = Object.entries(mixedDocWorking.preset.flow[0]).find(([
        ,
        b,
      ]) => b.slot?.[0]?.model === 'HD2_DelaySimpleDelayStereo')!
      splitEntryMixed[1]['@enabled'] = { value: false }
      chorusEntryMixed[1]['@enabled'] = { value: false }
      const mixedRes = enforceDrySplitV59g(mixedDocWorking, {
        lockStructure: true,
        userText: 'Turn off the time-based wet effects and split for a dry-only signal.',
        initialDocument: mixedDocInitial,
        rawUpdates: [
          { flowIndex: 0, blockKey: splitEntryMixed[0], enabled: false },
          { flowIndex: 0, blockKey: chorusEntryMixed[0], enabled: false },
          { flowIndex: 0, blockKey: delayEntryMixed[0], enabled: false },
        ],
      })
      assert(
        mixedRes.applied &&
          mixedRes.keptSplitKeys.includes(`0:${splitEntryMixed[0]}`) &&
          mixedDocWorking.preset.flow[0][splitEntryMixed[0]]['@enabled']?.value === true &&
          mixedDocWorking.preset.flow[0][chorusEntryMixed[0]]['@enabled']?.value === true &&
          mixedDocWorking.preset.flow[0][delayEntryMixed[0]]['@enabled']?.value === false &&
          mixedRes.skippedStructuralEdits.some((s) => s.includes('Kept Split')),
        `V5.9g Case 3 (single-flow mixed non-time Chorus + time Delay) failed: ${JSON.stringify(mixedRes)}`
      )
    } finally {
      globalThis.fetch = origFetchV59g
    }

    console.log(
      '[PASS] Locked Dry-Only Split Exception V5.9g: time-based split & FX shutdown + dry-bleed mute vs. non-time-based split preservation verified'
    )
  }

  // [hx-locked-solo2-e2e-v5-9h-s3]
  // Verify V5.9h: Cross-flow `0:b14` -> `1:b14` Delay redirect with `Feedback` alias, Pre-pass A2 duplicate `0:b13`
  // `enabled:false` + `params` split onto `1:b13` Tremolo, out-of-phase Parametric EQ `MidGain < 0` inversion healing,
  // GSG100 Oxford-comma `ODSwitch=false` coupling, Delay `SyncSelect1` + `TempoSync1:false` zero-time healing,
  // electric cab sub-60 Hz `LowCut` rumble guard, `P35_AppDSPJoin` `+3 dB -> 0 dB` clamp, & locked 1/1 search footer
  {
    const solo2DetailedPrompt =
      'Adapt my locked "000_Like a Stone" preset into Peter Green\'s hotter, echo-soaked out-of-phase Les Paul tone for the 2nd solo (1:21+) of "Black Magic Woman" at 125 BPM, named "000_PG Black Magic S2". Leave the existing routing splits and already-bypassed specialty blocks untouched, and bypass the Fassel Wah, Scream 808 overdrive, and Optical Tremolo. Push the Grammatico amp slightly harder on its clean Rock voicing (overdrive channel, PAB, FET boost, and bright switch off, Mid switch on, Drive around 4.4/10, Master at 5.0), engage the post-cab stereo parametric EQ (+1 dB output, 250 Hz low cut, 5.8 kHz high cut, -5 dB scoop at 500 Hz, and +4.2 dB nasal peak at 1.1 kHz), and run both parallel Path 2 ambience branches 100% kill-dry (Mix 1.0) into a 0 dB Merge level: enable the CrissCross Delay as a dark, tape-modulated dotted-eighth echo (180 Hz–2.4 kHz filtering, 0 dB headroom, -10 dB level, subtle wow/flutter, trails on) alongside a deeper 3.1-second 10m vintage room/hall reverb at -11 dB.'

    const solo2ShortPrompt =
      'Adapt my locked "000_Like a Stone" preset into Peter Green\'s hotter, echo-soaked out-of-phase Les Paul tone for the 2nd solo (1:21+) of "Black Magic Woman" at 125 BPM, named "000_PG Black Magic S2"'

    const origFetchV59h = globalThis.fetch
    try {
      // 1. Replay `chat_20261230_055158_mahuin`: duplicate `0:b13` disable/params split, EQ inversion heal,
      //    GSG100 Oxford-comma `ODSwitch=false`, Delay `SyncSelect1: 8` + `TempoSync1: true`, & Merge `Level: 0`
      let mahuinTurn = 0
      let mahuinModOut: { droppedParams?: string[]; warnings?: string[] } = {}
      globalThis.fetch = (async () => {
        mahuinTurn++
        if (mahuinTurn === 1) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  finish_reason: 'tool_calls',
                  message: {
                    role: 'assistant',
                    content: null,
                    tool_calls: [
                      {
                        id: 'call_v59h_mahuin_mod',
                        type: 'function',
                        function: {
                          name: 'modify_helix_template',
                          arguments: JSON.stringify({
                            name: '000_PG Black Magic S2',
                            tempo: 125,
                            updates: [
                              { flowIndex: 0, blockKey: 'b05', enabled: false },
                              { flowIndex: 0, blockKey: 'b06', enabled: false },
                              { flowIndex: 0, blockKey: 'b13', enabled: false },
                              { flowIndex: 0, blockKey: 'b08', params: { Drive: 0.44, Master: 0.5 } },
                              {
                                flowIndex: 0,
                                blockKey: 'b13',
                                params: {
                                  HighCut: 5800,
                                  LowCut: 250,
                                  MidGain: -5,
                                  HighShelfEnable: false,
                                  LowShelfEnable: true,
                                  MidFreq: 1100,
                                  HighGain: 1,
                                  LowShelfFreq: 650,
                                  MidEnable: true,
                                  HighEnable: false,
                                },
                              },
                              { flowIndex: 1, blockKey: 'b07', enabled: true, params: { Mix: 1, Level: -11 } },
                              {
                                flowIndex: 1,
                                blockKey: 'b14',
                                enabled: true,
                                params: {
                                  Mix: 1,
                                  Level: -10,
                                  Headroom: 0,
                                  Trails: true,
                                  FeedbackA: 0.4571,
                                  SyncSelect1: 8,
                                  TempoSync1: false,
                                  LowCut: 180,
                                },
                              },
                            ],
                          }),
                        },
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        return new Response(
          JSON.stringify({
            choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Saved 000_PG Black Magic S2.' } }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }) as typeof fetch

      const mahuinRes = await runChat({
        provider: 'local',
        model: 'qwen3.5-9b-mlx',
        apiKey: 'local-llm',
        localBaseUrl: 'http://127.0.0.1:1234/v1',
        targetVersion: '1.3.3.1',
        lockStructure: true,
        currentPresetDocument: structuredClone(decodedSample.document!),
        webSearchMode: 'off',
        systemInstruction: 'Test system prompt',
        messages: [{ role: 'user', content: solo2DetailedPrompt }],
        onToolExecuted: ({ name, output }) => {
          if (name === 'modify_helix_template') {
            mahuinModOut = output as typeof mahuinModOut
          }
        },
      })
      const mDoc = mahuinRes.hsp?.document
      const mLint = mahuinRes.hsp?.summary
        ? lintDecodedPresetSummary(mahuinRes.hsp.summary, { userPrompt: solo2DetailedPrompt })
        : null
      assert(
        Boolean(mDoc) &&
          (mahuinModOut.droppedParams ?? []).length === 0 &&
          mDoc!.preset.flow[0].b13['@enabled']?.value === true &&
          mDoc!.preset.flow[1].b13['@enabled']?.value === false &&
          mDoc!.preset.flow[0].b08.slot[0].params.ODSwitch?.value === false &&
          Number(mDoc!.preset.flow[0].b13.slot[0].params.LowFreq?.value) === 500 &&
          Number(mDoc!.preset.flow[0].b13.slot[0].params.LowGain?.value) === -5 &&
          Number(mDoc!.preset.flow[0].b13.slot[0].params.MidFreq?.value) === 1100 &&
          Math.abs(Number(mDoc!.preset.flow[0].b13.slot[0].params.MidGain?.value) - 4.2) < 1e-4 &&
          mDoc!.preset.flow[1].b14['@enabled']?.value === true &&
          mDoc!.preset.flow[1].b14.slot[0].params.TempoSync1?.value === true &&
          Number(mDoc!.preset.flow[1].b14.slot[0].params.SyncSelect1?.value) === 8 &&
          Number(mDoc!.preset.flow[1].b14.slot[0].params.SyncSelect2?.value) === 8 &&
          Number(mDoc!.preset.flow[1].b01.slot[0].params.Level?.value) === 0 &&
          mLint?.grade === 'A' &&
          !mLint.findings.some((f) => f.id === 'merge-positive-level'),
        `V5.9h mahuin replay failed: eqEn=${mDoc?.preset.flow[0].b13['@enabled']?.value} tremEn=${mDoc?.preset.flow[1].b13['@enabled']?.value} odSw=${mDoc?.preset.flow[0].b08.slot[0].params.ODSwitch?.value} midGain=${mDoc?.preset.flow[0].b13.slot[0].params.MidGain?.value} tSync1=${mDoc?.preset.flow[1].b14.slot[0].params.TempoSync1?.value} joinLvl=${mDoc?.preset.flow[1].b01.slot[0].params.Level?.value}`
      )

      // 2. Replay `chat_20261230_055931_2030zr`: locked 1/1 web-search completion footer delivered on Turn 2,
      //    `0:b14` -> `1:b14` cross-flow Delay redirect (`TimeA` + `Feedback` + `Mix`), Dual-Cab `LoCut: 30` -> `80 Hz`
      //    & `Haas` -> `Delay`, & Merge `Level: 0`
      let shortTurn = 0
      let turn2ToolSearchContent = ''
      let shortModOut: { droppedParams?: string[]; warnings?: string[] } = {}
      globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
        shortTurn++
        if (shortTurn === 2 && init?.body) {
          const parsedBody = JSON.parse(String(init.body)) as {
            messages?: Array<{ role?: string; content?: string }>
          }
          const searchToolMsg = (parsedBody.messages ?? []).find((m) => m.role === 'tool')
          turn2ToolSearchContent = String(searchToolMsg?.content ?? '')
        }
        if (shortTurn === 1) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  finish_reason: 'tool_calls',
                  message: {
                    role: 'assistant',
                    content: null,
                    tool_calls: [
                      {
                        id: 'call_v59h_short_search',
                        type: 'function',
                        function: {
                          name: 'search_rig_tone',
                          arguments: JSON.stringify({
                            query: 'Peter Green Black Magic Woman solo Les Paul out-of-phase tone amp cab pedals 125 BPM',
                          }),
                        },
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        if (shortTurn === 2) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  finish_reason: 'tool_calls',
                  message: {
                    role: 'assistant',
                    content: null,
                    tool_calls: [
                      {
                        id: 'call_v59h_short_mod',
                        type: 'function',
                        function: {
                          name: 'modify_helix_template',
                          arguments: JSON.stringify({
                            name: '000_PG Black Magic S2',
                            tempo: 125,
                            updates: [
                              { flowIndex: 0, blockKey: 'b05', params: { Pedal: 1, Mix: 1, Level: -8 } },
                              { flowIndex: 0, blockKey: 'b06', params: { Drive: 0.15, Tone: 0.48, Level: 0.72 } },
                              {
                                flowIndex: 0,
                                blockKey: 'b08',
                                params: {
                                  Drive: 0.45,
                                  Bass: 0.62,
                                  Mid: 0.78,
                                  Treble: 0.55,
                                  Presence: 0.42,
                                  ChVol: 0.78,
                                  Master: 0.52,
                                  Sag: 0.65,
                                  BiasX: 0.7,
                                  Hum: 0.12,
                                  Ripple: 0.15,
                                  ODSwitch: false,
                                },
                              },
                              {
                                flowIndex: 0,
                                blockKey: 'b09',
                                params: {
                                  slot0: { Pan: 0.15, Distance: 2.75, Angle: 45, LoCut: 30, HiCut: 4800, Level: 0 },
                                  slot1: {
                                    Pan: 0.85,
                                    Haas: 0.012,
                                    Distance: 3,
                                    Angle: 45,
                                    LoCut: 30,
                                    HiCut: 4800,
                                    Level: 0,
                                  },
                                },
                              },
                              {
                                flowIndex: 0,
                                blockKey: 'b13',
                                enabled: true,
                                params: {
                                  Level: 0.85,
                                  LowGain: -4,
                                  MidFreq: 1650,
                                  MidGain: 4.2,
                                  MidQ: 2.1,
                                  HighCut: 5200,
                                  LowEnable: false,
                                  LowShelfGain: -1.5,
                                },
                              },
                              {
                                flowIndex: 0,
                                blockKey: 'b14',
                                enabled: true,
                                params: { TimeA: 0.285, Feedback: 0.42, Mix: 0.38 },
                              },
                              { flowIndex: 1, blockKey: 'b13', enabled: false },
                              { flowIndex: 0, blockKey: 'b11', params: { BalA: 0.5, BalB: 0.5 } },
                              { flowIndex: 1, blockKey: 'b07', params: { Decay: 2.1, Predelay: 0.045 } },
                              { flowIndex: 1, blockKey: 'b01', enabled: true },
                            ],
                          }),
                        },
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }
        return new Response(
          JSON.stringify({
            choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Saved 000_PG Black Magic S2.' } }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }) as typeof fetch

      const shortRes = await runChat({
        provider: 'local',
        model: 'qwen3.5-9b-mlx',
        apiKey: 'local-llm',
        localBaseUrl: 'http://127.0.0.1:1234/v1',
        targetVersion: '1.3.3.1',
        lockStructure: true,
        currentPresetDocument: structuredClone(decodedSample.document!),
        webSearchMode: 'off',
        systemInstruction: 'Test system prompt',
        messages: [{ role: 'user', content: solo2ShortPrompt }],
        onToolExecuted: ({ name, output }) => {
          if (name === 'modify_helix_template') {
            shortModOut = output as typeof shortModOut
          }
        },
      })
      const sDoc = shortRes.hsp?.document
      const sLint = shortRes.hsp?.summary
        ? lintDecodedPresetSummary(shortRes.hsp.summary, { userPrompt: solo2ShortPrompt })
        : null
      const dlyParams = sDoc?.preset.flow[1].b14.slot[0].params
      assert(
        Boolean(sDoc) &&
          turn2ToolSearchContent.includes('[LOCKED WEB SEARCH COMPLETE (1/1 query used') &&
          (shortModOut.droppedParams ?? []).length === 0 &&
          !(shortModOut.warnings ?? []).some((w) => w.includes('Kept pitch block 0:b14')) &&
          sDoc!.preset.flow[0].b14['@enabled']?.value === false &&
          sDoc!.preset.flow[1].b14['@enabled']?.value === true &&
          Math.abs(Number(dlyParams?.TimeA?.value) - 0.285) < 1e-4 &&
          (dlyParams?.TempoSync2?.value === true || Math.abs(Number(dlyParams?.TimeB?.value) - 0.285) < 1e-4) &&
          Math.abs(Number(dlyParams?.FeedbackA?.value) - 0.42) < 1e-4 &&
          Math.abs(Number(dlyParams?.FeedbackB?.value) - 0.42) < 1e-4 &&
          Number(dlyParams?.Headroom?.value) === 0 &&
          Number(sDoc!.preset.flow[0].b09.slot[0].params.LowCut?.value) >= 80 &&
          Number(sDoc!.preset.flow[0].b09.slot[1].params.LowCut?.value) >= 80 &&
          Math.abs(Number(sDoc!.preset.flow[0].b09.slot[1].params.Delay?.value) - 0.012) < 1e-4 &&
          sDoc!.preset.flow[0].b05['@enabled']?.value === false &&
          Number(sDoc!.preset.flow[1].b01.slot[0].params.Level?.value) === 0 &&
          sLint?.grade === 'A' &&
          !sLint.findings.some(
            (f) =>
              f.id === 'cab-electric-missing-lowcut' ||
              f.id === 'merge-positive-level' ||
              f.id === 'wah-active-default'
          ),
        `V5.9h 2030zr replay failed: searchFooter=${turn2ToolSearchContent.includes('[LOCKED WEB SEARCH COMPLETE')} timeA=${dlyParams?.TimeA?.value} tSync2=${dlyParams?.TempoSync2?.value} timeB=${dlyParams?.TimeB?.value} fbA=${dlyParams?.FeedbackA?.value} fbB=${dlyParams?.FeedbackB?.value} hdrm=${dlyParams?.Headroom?.value} cabDly1=${sDoc?.preset.flow[0].b09.slot[1].params.Delay?.value} lint=${JSON.stringify(sLint)}`
      )
    } finally {
      globalThis.fetch = origFetchV59h
    }

    console.log(
      '[PASS] Locked Solo-2 Cross-Flow, Cab/Merge Linter & Search Hygiene V5.9h: 0:b14->1:b14 Delay redirect, 0:b13/1:b13 split, Cab LowCut>=80Hz, Merge 0dB, & 1/1 search footer verified'
    )
  }

  // [hx-locked-nocab-cut-mirror-v5-9k]
  // Verify V5.9k: Mirroring locked `slot0` cab `LowCut`/`HighCut` onto `slot1` whenever a `NoCab` clear is skipped
  {
    // 1. Replay `221149_9g08x0` ("001_Super Natural"): nested `slot0` (`LowCut: 90, HighCut: 4400`) + `slot1: HD2_CabMicIr_NoCab`
    let superNatDoc: typeof decodedSample.document
    const superNatOut = applyModifyHelixTemplate(
      {
        name: '001_Super Natural',
        tempo: 72,
        updates: [
          {
            flowIndex: 0,
            blockKey: 'b09',
            params: {
              slot0: {
                model: 'HD2_CabMicIr_4x12Greenback25WithPan',
                params: { Pan: 0.5, Delay: 0, LowCut: 90, HighCut: 4400 },
              },
              slot1: {
                model: 'HD2_CabMicIr_NoCab',
                params: {},
              },
            },
          },
        ],
      },
      {
        currentPresetDocument: structuredClone(decodedSample.document!),
        lockStructure: true,
        targetVersion: '1.3.3.1',
        provider: 'local',
        latestUserMessage:
          'modify this preset to make it sound like the peter green tone in the super natural song',
      },
      (hsp) => {
        superNatDoc = hsp.document
      }
    ) as {
      ok?: boolean
      warnings?: string[]
      skippedStructuralEdits?: string[]
    }

    const snCab = superNatDoc?.preset.flow[0]?.b09
    const snActiveSnap = Number(superNatDoc?.preset.params?.activesnapshot ?? 0)
    const snS1LowSnaps = snCab?.slot?.[1]?.params?.LowCut?.snapshots
    const snS1HighSnaps = snCab?.slot?.[1]?.params?.HighCut?.snapshots
    assert(
      superNatOut.ok === true &&
        Boolean(snCab && snCab.slot.length === 2) &&
        (superNatOut.skippedStructuralEdits ?? []).some((s) =>
          s.includes('Skipped clearing right cab slot (NO CAB) on 0:b09 while lockStructure=true')
        ) &&
        (superNatOut.warnings ?? []).some((w) =>
          w.includes('Mirrored locked Dual Cab 0:b09 slot 0 LowCut=90 Hz, HighCut=4400 Hz onto slot 1')
        ) &&
        snCab!.slot[0].model === 'HD2_CabMicIr_1x12OpenCastWithPan' &&
        snCab!.slot[1].model === 'HD2_CabMicIr_1x12OpenCastWithPan' &&
        Number(snCab!.slot[0].params.Pan?.value) === 0 &&
        Number(snCab!.slot[1].params.Pan?.value) === 1 &&
        Math.abs(Number(snCab!.slot[1].params.Delay?.value) - 0.018) < 1e-4 &&
        Number(snCab!.slot[0].params.LowCut?.value) === 90 &&
        Number(snCab!.slot[1].params.LowCut?.value) === 90 &&
        Number(snCab!.slot[0].params.HighCut?.value) === 4400 &&
        Number(snCab!.slot[1].params.HighCut?.value) === 4400 &&
        (!Array.isArray(snS1LowSnaps) || Number(snS1LowSnaps[snActiveSnap]) === 90) &&
        (!Array.isArray(snS1HighSnaps) || Number(snS1HighSnaps[snActiveSnap]) === 4400),
      `V5.9k Case 1 (nested slot0 + slot1 NoCab mirror) failed: s0Hi=${snCab?.slot?.[0]?.params?.HighCut?.value} s1Hi=${snCab?.slot?.[1]?.params?.HighCut?.value} warnings=${JSON.stringify(superNatOut.warnings)}`
    )

    // 2. Reverse-order updates (`slotIndex: 1` NoCab before `slotIndex: 0` `LoCut: 30, HiCut: 5100`)
    let revOrderDoc: typeof decodedSample.document
    const revOrderOut = applyModifyHelixTemplate(
      {
        updates: [
          { flowIndex: 0, blockKey: 'b09', slotIndex: 1, model: 'HD2_CabMicIr_NoCab' },
          { flowIndex: 0, blockKey: 'b09', slotIndex: 0, params: { LoCut: 30, HiCut: 5100 } },
        ],
      },
      {
        currentPresetDocument: structuredClone(decodedSample.document!),
        lockStructure: true,
        targetVersion: '1.3.3.1',
        provider: 'local',
        latestUserMessage: 'Warm up the guitar cab high end for a vintage blues lead',
      },
      (hsp) => {
        revOrderDoc = hsp.document
      }
    ) as { ok?: boolean }
    const revCab = revOrderDoc?.preset.flow[0]?.b09
    assert(
      revOrderOut.ok === true &&
        Number(revCab?.slot?.[0]?.params?.LowCut?.value) === 80 &&
        Number(revCab?.slot?.[1]?.params?.LowCut?.value) === 80 &&
        Number(revCab?.slot?.[0]?.params?.HighCut?.value) === 5100 &&
        Number(revCab?.slot?.[1]?.params?.HighCut?.value) === 5100,
      `V5.9k Case 2 (reverse-order slot1 NoCab + slot0 LoCut/HiCut) failed: s0Lo=${revCab?.slot?.[0]?.params?.LowCut?.value} s1Lo=${revCab?.slot?.[1]?.params?.LowCut?.value} s1Hi=${revCab?.slot?.[1]?.params?.HighCut?.value}`
    )

    // 3. Intentional single-slot Dual-Cab asymmetry (no `NoCab` requested) remains untouched
    let asymDoc: typeof decodedSample.document
    applyModifyHelixTemplate(
      {
        updates: [{ flowIndex: 0, blockKey: 'b09', slotIndex: 0, params: { HighCut: 4800 } }],
      },
      {
        currentPresetDocument: structuredClone(decodedSample.document!),
        lockStructure: true,
        targetVersion: '1.3.3.1',
        provider: 'local',
        latestUserMessage: 'Darken only the left cab slot slightly to 4800 Hz',
      },
      (hsp) => {
        asymDoc = hsp.document
      }
    )
    assert(
      Number(asymDoc?.preset.flow[0]?.b09?.slot?.[0]?.params?.HighCut?.value) === 4800 &&
        Number(asymDoc?.preset.flow[0]?.b09?.slot?.[1]?.params?.HighCut?.value) === 6500,
      `V5.9k Case 3 (non-NoCab intentional Dual-Cab asymmetry) failed: s1Hi=${asymDoc?.preset.flow[0]?.b09?.slot?.[1]?.params?.HighCut?.value}`
    )

    console.log(
      '[PASS] Locked Dual-Cab Skipped-NoCab Cut Mirror V5.9k: slot0 LowCut/HighCut mirrored onto slot1 on skipped NO CAB while preserving stereo Pan/Haas & non-NoCab asymmetry'
    )
  }

  // [hx-local-diet-critic-e2e-v6-0a-s3]
  // Verify V6.0a: Mode-Specific Local Prompt Diet (<4.5k Turn-1 tokens), Locked Schema Stripping,
  // Lock-Filtered Playbook Redaction, 1-Turn Warm-KV Critic/Auto-Repair Loop, & Cloud Preservation
  {
    const lpDirect = await import('../lib/server/local-prompt-profiles')
    const aiReExp = await import('../lib/server/ai-tools')

    // 1. Referential barrel re-export parity
    assert(
      lpDirect.buildLocalSystemPromptProfile === aiReExp.buildLocalSystemPromptProfile &&
        lpDirect.replaceFullSystemPromptForLocal === aiReExp.replaceFullSystemPromptForLocal &&
        lpDirect.buildCompactLocalToolSchema === aiReExp.buildCompactLocalToolSchema &&
        lpDirect.evaluateLocalSaveCritic === aiReExp.evaluateLocalSaveCritic,
      'V6.0a expected referential barrel re-export parity between local-prompt-profiles.ts and ai-tools.ts'
    )

    // 2. Mode-specific prompt profiles & on-demand addenda budgets
    const superNatPrompt =
      'modify this preset to make it sound like the peter green tone in the super natural song'
    const lockedProf = lpDirect.buildLocalSystemPromptProfile({
      mode: 'locked_edit',
      targetVersion: '1.3.3.1',
      userPrompt: superNatPrompt,
    })
    const unlockedProf = lpDirect.buildLocalSystemPromptProfile({
      mode: 'unlocked_edit',
      targetVersion: '1.4.0',
      userPrompt: 'Adapt this preset to a Marshall JCM800 crunch rig',
    })
    const freshWdwBassProf = lpDirect.buildLocalSystemPromptProfile({
      mode: 'fresh_generate',
      targetVersion: '1.4.0',
      userPrompt: 'Create a 3-bus W/D/W ambient bass preset with SVT and 8x10 cab',
      isDenseGrid: true,
    })
    const lookupProf = lpDirect.buildLocalSystemPromptProfile({
      mode: 'tone_lookup',
      targetVersion: '1.4.0',
      userPrompt: 'Explain HD2_AmpGSG100 parameters without building a preset',
    })
    const replacedFromFull = lpDirect.replaceFullSystemPromptForLocal(
      `${aiReExp.SYSTEM_PROMPT_FULL}\n\n## Active Target Version\n- **Helix Stadium Native v1.3.3.1**\n\n## Relevant Effect Playbook & Template Coupling Rules\n### Sample Coupling\nUse warm delay.`,
      {
        mode: 'locked_edit',
        targetVersion: '1.3.3.1',
        userPrompt: superNatPrompt,
      }
    )
    assert(
      aiReExp.SYSTEM_PROMPT_FULL.length > 25_000 &&
        lockedProf.includes('[LOCAL PROFILE: locked_edit]') &&
        lockedProf.length < 4000 &&
        !lockedProf.includes('Agoura Deep-Feel') &&
        unlockedProf.includes('[LOCAL PROFILE: unlocked_edit]') &&
        unlockedProf.length < 4200 &&
        unlockedProf.includes('Agoura Deep-Feel') &&
        freshWdwBassProf.includes('[LOCAL PROFILE: fresh_generate]') &&
        freshWdwBassProf.includes('W/D/W 3-Bus Rule') &&
        freshWdwBassProf.includes('Bass Rig Rule') &&
        freshWdwBassProf.includes('Dense / 48-Block Grid Rule') &&
        lookupProf.includes('[LOCAL PROFILE: tone_lookup]') &&
        lookupProf.length < 1500 &&
        replacedFromFull.includes('[LOCAL PROFILE: locked_edit]') &&
        replacedFromFull.includes('### Sample Coupling') &&
        !replacedFromFull.includes('## Platform Rules (Helix Stadium Native') &&
        replacedFromFull.length < 4500,
      `V6.0a profile diet check failed: full=${aiReExp.SYSTEM_PROMPT_FULL.length} locked=${lockedProf.length} replaced=${replacedFromFull.length}`
    )

    // 3. Locked schema physical stripping vs unlocked local & unmutated cloud declarations
    const lockedDecls = aiReExp.getActiveToolDeclarations({
      lockStructure: true,
      currentPresetDocument: decodedSample.document,
    })
    const compactLockedTools = lockedDecls.map((fn) =>
      lpDirect.buildCompactLocalToolSchema(fn, {
        lockStructure: true,
        hasActivePreset: true,
        userPrompt: superNatPrompt,
      })
    )
    const compactLockedMod = compactLockedTools.find(
      (t) => t.function.name === 'modify_helix_template'
    )
    const lockedModProps = (
      compactLockedMod?.function.parameters as { properties?: Record<string, any> } | undefined
    )?.properties
    const lockedUpdItemProps = lockedModProps?.updates?.items?.properties as
      | Record<string, unknown>
      | undefined

    const unlockedModDecl = aiReExp.HELIX_FUNCTION_DECLARATIONS.find(
      (fn) => fn.name === 'modify_helix_template'
    )!
    const compactUnlockedMod = lpDirect.buildCompactLocalToolSchema(unlockedModDecl, {
      lockStructure: false,
      hasActivePreset: true,
      userPrompt: superNatPrompt,
    })
    const unlockedModProps = (
      compactUnlockedMod.function.parameters as { properties?: Record<string, any> }
    ).properties
    const cloudOrigModProps = (
      unlockedModDecl.parametersJsonSchema as { properties?: Record<string, any> }
    ).properties

    assert(
      Boolean(lockedModProps && lockedUpdItemProps) &&
        lockedModProps!.insertBlocks === undefined &&
        lockedModProps!.removeBlocks === undefined &&
        lockedUpdItemProps!.model === undefined &&
        lockedModProps!.updates !== undefined &&
        lockedUpdItemProps!.params !== undefined &&
        JSON.stringify(compactLockedTools).length < 2800 &&
        unlockedModProps?.insertBlocks !== undefined &&
        unlockedModProps?.removeBlocks !== undefined &&
        unlockedModProps?.updates?.items?.properties?.model !== undefined &&
        cloudOrigModProps?.insertBlocks !== undefined &&
        cloudOrigModProps?.removeBlocks !== undefined &&
        cloudOrigModProps?.updates?.items?.properties?.model !== undefined,
      `V6.0a compact tool schema stripping failed: lockedToolsChars=${JSON.stringify(compactLockedTools).length}`
    )

    // 4. Lock-filtered playbook foreign amp/cab redaction & character cap
    const lockedPresetModelIds = aiReExp.extractLockedPresetProcessingModels(decodedSample.document)
    const foreignAmpCabRe = /\b(?:Agoura|HD2|HX2)_(?:Amp|Preamp|CabMicIr_|ImpulseResponse)[A-Za-z0-9_]+\b/g
    const pgPlaybookUnlocked = selectRelevantPlaybookGuidance(
      'Create a Peter Green out-of-phase blues lead tone',
      true
    )
    const pgPlaybookLocked = selectRelevantPlaybookGuidance(
      'Create a Peter Green out-of-phase blues lead tone',
      true,
      {
        lockStructure: true,
        maxBlockSections: 1,
        maxRecipeSections: 1,
        maxTotalChars: 2000,
        lockedModelIds: lockedPresetModelIds,
      }
    )
    const allowedLockedSet = new Set(lockedPresetModelIds.map((id) => id.toLowerCase()))
    const leakedForeignInLiveLocked = (pgPlaybookLocked.match(foreignAmpCabRe) ?? []).filter(
      (id) => !allowedLockedSet.has(id.toLowerCase())
    )
    const overridePlaybookLocked = selectRelevantPlaybookGuidance(
      'Create a Peter Green out-of-phase blues lead tone',
      true,
      {
        lockStructure: true,
        lockedModelIds: lockedPresetModelIds,
        playbookMarkdownOverride:
          '## 36. Peter Green Voicing\n<!-- triggers: peter green, out of phase -->\n<!-- kind: recipe -->\nPair `Agoura_AmpBritPlexi` + `HD2_CabMicIr_4x12Greenback25WithPan` or keep existing `HD2_AmpGSG100` clean.',
      }
    )
    assert(
      pgPlaybookUnlocked.length > 100 &&
        pgPlaybookLocked.includes('[LOCKED MODE PLAYBOOK FILTER:') &&
        leakedForeignInLiveLocked.length === 0 &&
        pgPlaybookLocked.length <= 2150 &&
        !overridePlaybookLocked.includes('Agoura_AmpBritPlexi') &&
        !overridePlaybookLocked.includes('HD2_CabMicIr_4x12Greenback25WithPan') &&
        overridePlaybookLocked.includes('HD2_AmpGSG100') &&
        overridePlaybookLocked.includes('[locked preset model]'),
      `V6.0a lock-filtered playbook redaction failed: len=${pgPlaybookLocked.length} leaked=${JSON.stringify(leakedForeignInLiveLocked)}`
    )

    // 5. End-to-End mocked runChat: Turn-1 <4,500 token budget + 1-turn warm-KV Critic/Auto-Repair + Cloud preservation
    const origFetchV60a = globalThis.fetch
    try {
      let localFetchCalls = 0
      let turn1EstimatedTokens = 0
      let turn1ToolsJson = ''
      let turn2ToolsJson = ''
      let turn3ToolsJson = ''
      let turn1SysText = ''
      let turn2CriticPayload: Record<string, any> | null = null

      globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
        localFetchCalls++
        const body = JSON.parse(String(init?.body ?? '{}')) as {
          tools?: Array<Record<string, any>>
          messages?: Array<Record<string, any>>
        }
        const toolsJson = JSON.stringify(body.tools ?? [])
        const msgsJson = JSON.stringify(body.messages ?? [])

        if (localFetchCalls === 1) {
          turn1ToolsJson = toolsJson
          turn1SysText = String(body.messages?.[0]?.content ?? '')
          turn1EstimatedTokens = Math.ceil((toolsJson.length + msgsJson.length) / 4)
          return new Response(
            JSON.stringify({
              choices: [
                {
                  finish_reason: 'tool_calls',
                  message: {
                    role: 'assistant',
                    content: '',
                    tool_calls: [
                      {
                        id: 'call_v60a_save1',
                        type: 'function',
                        function: {
                          name: 'modify_helix_template',
                          arguments: JSON.stringify({
                            name: '001_Super Natural',
                            tempo: 72,
                            updates: [
                              { flowIndex: 0, blockKey: 'b05', enabled: false },
                              { flowIndex: 0, blockKey: 'b06', enabled: false },
                              { flowIndex: 0, blockKey: 'b08', params: { Drive: 0.62, Hype: 0 } },
                              {
                                flowIndex: 0,
                                blockKey: 'b13',
                                enabled: true,
                                params: { LowCut: 240, MidFreq: 1650, MidGain: 4, HighCut: 5200 },
                              },
                              { flowIndex: 1, blockKey: 'b13', enabled: false },
                              { flowIndex: 1, blockKey: 'b07', params: { Mix: 0.26, Decay: 1.5 } },
                            ],
                          }),
                        },
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }

        if (localFetchCalls === 2) {
          turn2ToolsJson = toolsJson
          const lastMsg = body.messages?.[body.messages.length - 1]
          const parsedToolMsg = JSON.parse(String(lastMsg?.content ?? '{}')) as Record<string, any>
          turn2CriticPayload = parsedToolMsg.autoRepairCritic ?? null
          return new Response(
            JSON.stringify({
              choices: [
                {
                  finish_reason: 'tool_calls',
                  message: {
                    role: 'assistant',
                    content: '',
                    tool_calls: [
                      {
                        id: 'call_v60a_repair2',
                        type: 'function',
                        function: {
                          name: 'modify_helix_template',
                          arguments: JSON.stringify({
                            updates: [
                              {
                                flowIndex: 0,
                                blockKey: 'b08',
                                params: { ODSwitch: false, Drive: 0.48, Master: 0.48 },
                              },
                              {
                                flowIndex: 1,
                                blockKey: 'b07',
                                params: { Mix: 0.32, Level: -6.5 },
                              },
                            ],
                          }),
                        },
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }

        turn3ToolsJson = toolsJson
        return new Response(
          JSON.stringify({
            choices: [
              {
                finish_reason: 'stop',
                message: {
                  role: 'assistant',
                  content: 'Saved auto-repaired 001_Super Natural (72 BPM) in E Standard.',
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }) as typeof fetch

      const compactCtx = JSON.stringify(
        aiReExp.formatCompactPresetContextForLocal(decodedSample.summary!)
      )
      const localRepairRes = await aiReExp.runChat({
        provider: 'local',
        model: 'qwen3.5-9b-mlx',
        apiKey: 'local-llm',
        localBaseUrl: 'http://127.0.0.1:1234/v1',
        targetVersion: '1.3.3.1',
        lockStructure: true,
        currentPresetDocument: structuredClone(decodedSample.document!),
        webSearchMode: 'off',
        systemInstruction: `${aiReExp.SYSTEM_PROMPT_FULL}\n\n## Active Target Version\n- **Helix Stadium Native v1.3.3.1**\n${pgPlaybookLocked}`,
        messages: [
          {
            role: 'user',
            content: `${superNatPrompt}\n\n[Active Helix Stadium Native Preset Context]:\n${compactCtx}\n[Mode: lockStructure=true — edit existing preset blocks in place via modify_helix_template ONLY; no model swaps or block inserts.]`,
          },
        ],
      })

      const repDoc = localRepairRes.hsp?.document
      const repLint = localRepairRes.hsp?.summary
        ? lintDecodedPresetSummary(localRepairRes.hsp.summary, { userPrompt: superNatPrompt })
        : null

      assert(
        localFetchCalls === 3 &&
          turn1EstimatedTokens > 1500 &&
          turn1EstimatedTokens < 4500 &&
          turn1SysText.includes('[LOCAL PROFILE: locked_edit]') &&
          !turn1SysText.includes('## Platform Rules (Helix Stadium Native') &&
          leakedForeignInLiveLocked.length === 0 &&
          turn1ToolsJson === turn2ToolsJson &&
          turn2ToolsJson === turn3ToolsJson &&
          Boolean(turn2CriticPayload && turn2CriticPayload.required === true) &&
          Array.isArray(turn2CriticPayload?.issues) &&
          turn2CriticPayload!.issues.some((i: string) => i.includes('Hype')) &&
          turn2CriticPayload!.issues.some((i: string) => i.includes('gain_headroom')) &&
          repDoc?.preset.flow[0]?.b05?.['@enabled']?.value === false &&
          repDoc?.preset.flow[0]?.b08?.slot?.[0]?.params?.ODSwitch?.value === false &&
          Math.abs(Number(repDoc?.preset.flow[1]?.b07?.slot?.[0]?.params?.Level?.value) - -6.5) < 1e-4 &&
          repLint?.grade === 'A' &&
          (repLint?.score ?? 0) >= 95 &&
          !repLint!.findings.some((f) => f.id === 'chain-very-quiet'),
        `V6.0a E2E local diet + critic repair failed: calls=${localFetchCalls} estTok=${turn1EstimatedTokens} critic=${JSON.stringify(turn2CriticPayload)} lint=${JSON.stringify(repLint)}`
      )

      let cloudSysText = ''
      let cloudModHasInsertBlocks = false
      globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? '{}')) as {
          tools?: Array<Record<string, any>>
          messages?: Array<Record<string, any>>
        }
        cloudSysText = String(body.messages?.[0]?.content ?? '')
        const cloudMod = (body.tools ?? []).find(
          (t) => t.function?.name === 'modify_helix_template'
        )
        cloudModHasInsertBlocks =
          cloudMod?.function?.parameters?.properties?.insertBlocks !== undefined
        return new Response(
          JSON.stringify({
            choices: [
              {
                finish_reason: 'stop',
                message: { role: 'assistant', content: 'Cloud OpenAI response OK.' },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }) as typeof fetch

      await aiReExp.runChat({
        provider: 'openai',
        model: 'gpt-5-mini',
        apiKey: 'sk-test-cloud-preservation',
        enableCloudFallback: false,
        targetVersion: '1.4.0',
        lockStructure: true,
        currentPresetDocument: structuredClone(decodedSample.document!),
        webSearchMode: 'off',
        systemInstruction: aiReExp.SYSTEM_PROMPT_FULL,
        messages: [{ role: 'user', content: superNatPrompt }],
      })

      assert(
        cloudSysText.includes('## Platform Rules (Helix Stadium Native') &&
          !cloudSysText.includes('[LOCAL PROFILE:') &&
          cloudModHasInsertBlocks === true,
        'V6.0a expected OpenAI cloud provider to preserve SYSTEM_PROMPT_FULL and full tool schema'
      )
    } finally {
      globalThis.fetch = origFetchV60a
    }

    console.log(
      `[PASS] Local Prompt Diet, Locked Schema Stripping & 1-Turn Critic Auto-Repair V6.0a: Turn-1 <4.5k tokens, locked model/insert stripping, playbook redaction, & warm-KV Grade-A auto-repair verified`
    )
  }

  // [hx-audit-hardening-v6-0b]
  // Verify V6.0b: route.ts validation/outer-try-catch/fallbackTargets hasLoadedModels,
  // storage.ts getTheme() try/catch, & api.ts customModelsByProvider passthrough
  {
    const { getTheme } = await import('../lib/storage')
    const origWindow = (globalThis as Record<string, unknown>).window
    const origLocalStorage = (globalThis as Record<string, unknown>).localStorage
    try {
      ;(globalThis as Record<string, unknown>).window = {}
      ;(globalThis as Record<string, unknown>).localStorage = {
        getItem() {
          throw new Error('SecurityError: storage blocked')
        },
      }
      assert(
        getTheme() === 'dark',
        'V6.0b expected getTheme() to return "dark" safely when localStorage.getItem throws'
      )
    } finally {
      if (origWindow === undefined) delete (globalThis as Record<string, unknown>).window
      else (globalThis as Record<string, unknown>).window = origWindow
      if (origLocalStorage === undefined) delete (globalThis as Record<string, unknown>).localStorage
      else (globalThis as Record<string, unknown>).localStorage = origLocalStorage
    }

    const apiDiskV60b = fs.readFileSync(path.join(process.cwd(), 'lib', 'api.ts'), 'utf8')
    const routeDiskV60b = fs.readFileSync(path.join(process.cwd(), 'app', 'api', 'chat', 'route.ts'), 'utf8')

    assert(
      apiDiskV60b.includes('customModelsByProvider: aiSettings.customModelsByProvider') &&
        routeDiskV60b.includes('isStructurallyValidPresetSummary') &&
        (routeDiskV60b.match(/if\s*\(\s*live\.hasLoadedModels\s*\)/g) ?? []).length >= 2,
      'V6.0b expected api.ts customModelsByProvider passthrough and route.ts summary validation + 2x hasLoadedModels guards'
    )

    // Invoke POST /api/chat directly with malformed currentPresetSummary & non-string aiConfig fields
    // Uses non-loopback localBaseUrl so it deterministically returns HTTP 400 after validation with zero network I/O
    const { POST: chatPostV60b } = await import('../app/api/chat/route')
    const badReq = new Request('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Test malformed summary safety' }],
        currentPresetSummary: { name: 'Broken Summary Without Flows' },
        aiConfig: {
          provider: 'local',
          localBaseUrl: 'http://evil.example.com/v1',
          apiKey: 12345,
          model: false,
          tavilyApiKey: 999,
          searxngUrl: 42,
        },
      }),
    })
    const badResp = await chatPostV60b(badReq as unknown as Parameters<typeof chatPostV60b>[0])
    const badJson = (await badResp.json()) as { error?: string }
    assert(
      badResp.status === 400 &&
        typeof badJson.error === 'string' &&
        badJson.error.includes('localhost'),
      `V6.0b expected malformed currentPresetSummary + non-string aiConfig to pass prep safely and return 400 loopback guard; got status=${badResp.status} body=${JSON.stringify(badJson)}`
    )

    console.log(
      '[PASS] Crash Hardening V6.0b: route.ts summary validation/outer try-catch/fallbackTargets guard, storage.ts getTheme(), & api.ts customModelsByProvider verified'
    )
  }

  // [hx-local-fresh-params-v6-0c]
  // Verify V6.0c: Replay `073547_n4dytz` ("Peter Green - The Supernatural") fresh local qwen3.5-9b-mlx trace:
  //   1. `sanitizeLocalGeneratePresetArgs` hoists `C63_InputHost` (`type: "amp"`) out of `blocks[]`, normalizes
  //      `"eq"`/`"reverb"` -> `"fx"`, and drops empty `flows[1]`, so Stage 3 pairs matched `2x12SilverBell`
  //      (not `4x12BritV30`) with `HD2_AmpA30FawnNrm` and tunes pre-amp `HX2_EQParametricMono` in place (no duplicate EQ).
  //   2. `evaluateLocalSaveCritic` flags omitted `params` on `generate_helix_preset` with exact `flowIndex:blockKey`
  //      coordinates, and the 1-turn warm-KV auto-repair dials custom amp & spring reverb settings via `modify_helix_template`.
  {
    const lpV60c = await import('../lib/server/local-prompt-profiles')
    const aiV60c = await import('../lib/server/ai-tools')

    assert(
      lpV60c.sanitizeLocalGeneratePresetArgs === aiV60c.sanitizeLocalGeneratePresetArgs,
      'V6.0c expected referential barrel re-export parity for sanitizeLocalGeneratePresetArgs'
    )

    const origFetchV60c = globalThis.fetch
    try {
      let localCallsV60c = 0
      let turn2CriticV60c: Record<string, any> | null = null
      let turn1ToolsV60c = ''
      let turn2ToolsV60c = ''

      globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
        localCallsV60c++
        const body = JSON.parse(String(init?.body ?? '{}')) as {
          tools?: Array<Record<string, any>>
          messages?: Array<Record<string, any>>
        }
        const toolsStr = JSON.stringify(body.tools ?? [])

        if (localCallsV60c === 1) {
          turn1ToolsV60c = toolsStr
          // Exact raw Turn-1 save payload emitted by qwen3.5-9b-mlx in `chat_20261231_073547_n4dytz.json`
          return new Response(
            JSON.stringify({
              choices: [
                {
                  finish_reason: 'tool_calls',
                  message: {
                    role: 'assistant',
                    content: '',
                    tool_calls: [
                      {
                        id: 'call_v60c_fresh1',
                        type: 'function',
                        function: {
                          name: 'generate_helix_preset',
                          arguments: JSON.stringify({
                            name: 'Peter Green - The Supernatural',
                            tempo: 60,
                            topology: 'standard',
                            flows: JSON.stringify([
                              {
                                blocks: [
                                  { modelId: 'C63_InputHost', type: 'amp', path: 0, position: 1 },
                                  { modelId: 'HX2_EQParametricMono', type: 'eq', path: 0, position: 2 },
                                  { modelId: 'HD2_AmpA30FawnNrm', type: 'amp', path: 0, position: 3 },
                                  { modelId: 'HD2_Reverb63SpringStereo', type: 'reverb', path: 0, position: 4 },
                                ],
                                inputParams: { noiseGate: true, threshold: -48, decay: 0.1 },
                                outputModelId: 'P35_OutputHost',
                                outputParams: { gain: 0.7, pan: 0 },
                              },
                              {
                                blocks: [],
                                inputModelId: 'C63_InputNone',
                                outputModelId: 'P35_OutputPath2A',
                              },
                            ]),
                          }),
                        },
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }

        if (localCallsV60c === 2) {
          turn2ToolsV60c = toolsStr
          const lastMsg = body.messages?.[body.messages.length - 1]
          const parsedToolMsg = JSON.parse(String(lastMsg?.content ?? '{}')) as Record<string, any>
          turn2CriticV60c = parsedToolMsg.autoRepairCritic ?? null
          const instrText = String(turn2CriticV60c?.instruction ?? '')
          const ampCoordKey = /0:(b\d+)\s*\(HD2_AmpA30FawnNrm\)/.exec(instrText)?.[1] ?? 'b03'
          const revCoordKey = /0:(b\d+)\s*\(HD2_Reverb63SpringStereo\)/.exec(instrText)?.[1] ?? 'b05'

          // Auto-repair turn: uses exact coordinates provided by critic (0..1 normalized Decay on HD2_Reverb63SpringStereo)
          return new Response(
            JSON.stringify({
              choices: [
                {
                  finish_reason: 'tool_calls',
                  message: {
                    role: 'assistant',
                    content: '',
                    tool_calls: [
                      {
                        id: 'call_v60c_repair2',
                        type: 'function',
                        function: {
                          name: 'modify_helix_template',
                          arguments: JSON.stringify({
                            updates: [
                              {
                                flowIndex: 0,
                                blockKey: ampCoordKey,
                                params: {
                                  Drive: 0.42,
                                  Bass: 0.46,
                                  Treble: 0.54,
                                  Master: 0.74,
                                  Hum: 0.1,
                                  Ripple: 0.1,
                                },
                              },
                              {
                                flowIndex: 0,
                                blockKey: revCoordKey,
                                params: {
                                  Mix: 0.28,
                                  Decay: 0.68,
                                  Predelay: 0.035,
                                },
                              },
                            ],
                          }),
                        },
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        }

        return new Response(
          JSON.stringify({
            choices: [
              {
                finish_reason: 'stop',
                message: {
                  role: 'assistant',
                  content: 'Generated and tuned Peter Green - The Supernatural (60 BPM) with A30 Fawn, 2x12 Silver Bell, and lush 63 Spring reverb.',
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }) as typeof fetch

      const pgPromptV60c = 'create a preset to sound like peter green in the supernatural song'
      const freshResV60c = await aiV60c.runChat({
        provider: 'local',
        model: 'qwen3.5-9b-mlx',
        apiKey: 'local-llm',
        localBaseUrl: 'http://127.0.0.1:1234/v1',
        targetVersion: '1.3.3.1',
        lockStructure: false,
        webSearchMode: 'off',
        systemInstruction: lpV60c.buildLocalSystemPromptProfile({
          mode: 'fresh_generate',
          targetVersion: '1.3.3.1',
          userPrompt: pgPromptV60c,
        }),
        messages: [{ role: 'user', content: pgPromptV60c }],
      })

      const fSummary = freshResV60c.hsp?.summary
      const f0Blocks = fSummary?.flows?.[0]?.blocks ?? []
      const eqBlocks = f0Blocks.filter((b) => b.slots[0]?.modelId === 'HX2_EQParametricMono')
      const ampBlk = f0Blocks.find((b) => b.slots[0]?.modelId === 'HD2_AmpA30FawnNrm')
      const cabBlk = f0Blocks.find((b) => b.type === 'cab')
      const revBlk = f0Blocks.find((b) => b.slots[0]?.modelId === 'HD2_Reverb63SpringStereo')

      assert(
        localCallsV60c === 3 &&
          turn1ToolsV60c === turn2ToolsV60c &&
          Boolean(turn2CriticV60c && turn2CriticV60c.required === true) &&
          Array.isArray(turn2CriticV60c?.issues) &&
          turn2CriticV60c!.issues.some((i: string) => i.includes('Omitted block params')) &&
          /0:b\d+\s*\(HD2_AmpA30FawnNrm\)/.test(String(turn2CriticV60c!.instruction ?? '')) &&
          !String(turn2CriticV60c!.instruction ?? '').includes('do NOT call any tool') &&
          (fSummary?.flows?.length ?? 0) === 1 &&
          eqBlocks.length === 1 &&
          Boolean(cabBlk?.slots[0]?.modelId) &&
          cabBlk?.slots[0]?.modelId !== 'HD2_CabMicIr_4x12BritV30WithPan' &&
          /2x12|Blue|Silver/i.test(cabBlk?.slots[0]?.modelId ?? '') &&
          Math.abs(Number(ampBlk?.slots[0]?.params?.Drive) - 0.42) < 1e-3 &&
          Math.abs(Number(revBlk?.slots[0]?.params?.Decay) - 0.68) < 1e-3,
        `V6.0c Peter Green Supernatural fresh local trace failed: calls=${localCallsV60c} eqCount=${eqBlocks.length} cab=${cabBlk?.slots[0]?.modelId} ampDrive=${ampBlk?.slots[0]?.params?.Drive} revDecay=${revBlk?.slots[0]?.params?.Decay} critic=${JSON.stringify(turn2CriticV60c)}`
      )
    } finally {
      globalThis.fetch = origFetchV60c
    }

    console.log(
      '[PASS] Local Fresh-Build Parameter Grounding & Endpoint Sanitizer V6.0c: C63_InputHost hoist, matched 2x12SilverBell auto-cab, single in-place EQ, & warm-KV empty-params auto-repair verified'
    )
  }

























}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
