import fs from 'fs'
import path from 'path'
import { decodeHspString } from '../lib/server/hsp-decoder'
import { encodeHspPreset } from '../lib/server/hsp-encoder'
import { validateHspDocument } from '../lib/server/helix-schema'
import {
  getCatalogStats,
  getCountsByVersion,
  searchModels,
} from '../lib/server/helix-catalog'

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

  console.log('\nAll Stage 6 E2E checks passed!')
}

main()
