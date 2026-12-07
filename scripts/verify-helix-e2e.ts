import fs from 'fs'
import path from 'path'
import { decodeHspString } from '../lib/server/hsp-decoder'
import { encodeHspPreset } from '../lib/server/hsp-encoder'
import { validateHspDocument } from '../lib/server/helix-schema'
import {
  getCatalogStats,
  getCountsByVersion,
  searchModels,
  validateAndClampParams,
} from '../lib/server/helix-catalog'
import { extractFallbackLocalToolCalls, filterLocalStageToolCalls } from '../lib/server/ai-tools'

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`)
  }
}

function writeAndVerifyPreset(
  outDir: string,
  filename: string,
  hspString: string
): void {
  const outPath = path.join(outDir, filename)
  fs.writeFileSync(outPath, hspString, 'utf8')

  const diskRaw = fs.readFileSync(outPath, 'utf8')
  assert(
    diskRaw.startsWith('rpshnosj{'),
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

function main() {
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
          { modelId: 'C63_SplitY', type: 'split', path: 0, position: 1, enabled: true },
          { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', path: 0, position: 2, enabled: true },
          { modelId: cabV30, type: 'cab', path: 0, position: 3, enabled: true },
          { modelId: cleanAmp, type: 'amp', path: 1, position: 2, enabled: true },
          { modelId: cabAlt, type: 'cab', path: 1, position: 3, enabled: true },
          { modelId: 'C63_Join', type: 'join', path: 0, position: 4, enabled: true },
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

  console.log('\nAll Stage 6 E2E checks passed!')
}

main()
