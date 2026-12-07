import {
  HspBlock,
  HspBlockType,
  HspDocument,
  HspFlow,
  HspParamValue,
  HspSlot,
  HspSnapshot,
  serializeHspDocument,
  validateHspDocument,
} from './helix-schema'
import { getModel, isModelAllowedForVersion, validateAndClampParams } from './helix-catalog'

export interface HighLevelSlotSpec {
  modelId: string
  params?: Record<string, number | boolean | string>
}

export interface HighLevelBlockSpec {
  modelId: string
  type?: HspBlockType
  enabled?: boolean
  path?: 0 | 1
  position?: number
  params?: Record<string, number | boolean | string>
  /** Optional second slot for dual-cab blocks */
  dualCabSlot?: HighLevelSlotSpec
}

export interface HighLevelFlowSpec {
  blocks: HighLevelBlockSpec[]
  inputModelId?: string
  outputModelId?: string
}

export interface HighLevelPresetSpec {
  name: string
  tempo?: number
  activeSnapshot?: number
  inputLevel?: number
  outputLevel?: number
  inst1Z?: string
  inst2Z?: string
  snapshots?: Array<{
    name?: string
    color?: number
    tempo?: number
    valid?: boolean
  }>
  flows: HighLevelFlowSpec[]
}

export interface EncodeHspResult {
  ok: boolean
  hspString?: string
  document?: HspDocument
  filename?: string
  errors: string[]
}

function toParamMap(
  modelId: string,
  rawParams?: Record<string, number | boolean | string>
): Record<string, HspParamValue> {
  const clamped = validateAndClampParams(modelId, rawParams ?? {})
  const out: Record<string, HspParamValue> = {}
  for (const [k, v] of Object.entries(clamped)) {
    out[k] = { value: v }
  }
  return out
}

const VALID_EXPLICIT_BLOCK_TYPES = new Set<HspBlockType>([
  'amp',
  'cab',
  'fx',
  'split',
  'join',
  'send',
  'return',
  'looper',
  'ir',
])

function inferBlockType(modelId: string, explicit?: HspBlockType): HspBlockType {
  if (explicit && VALID_EXPLICIT_BLOCK_TYPES.has(explicit)) return explicit
  const entry = getModel(modelId)
  if (entry) {
    if (entry.type === 'amp' || entry.category === 'amp') return 'amp'
    if (entry.type === 'cab' || entry.category === 'cab') return 'cab'
    if (entry.type === 'split') return 'split'
    if (entry.type === 'join') return 'join'
  }
  const lower = modelId.toLowerCase()
  if (lower.includes('amp') || lower.includes('preamp')) return 'amp'
  if (lower.includes('cabmicir') || lower.includes('cab')) return 'cab'
  if (lower.includes('split')) return 'split'
  if (lower.includes('join')) return 'join'
  return 'fx'
}

export function sanitizeHspFilename(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
    .replace(/\s+/g, ' ')
    .slice(0, 80)
  return `${cleaned || 'Helix_Stadium_Preset'}.hsp`
}

export function encodeHspPreset(
  spec: HighLevelPresetSpec,
  targetVersion?: string
): EncodeHspResult {
  const tempo = typeof spec.tempo === 'number' && Number.isFinite(spec.tempo) ? spec.tempo : 120
  const flowsSpec = Array.isArray(spec.flows) ? spec.flows.slice(0, 2) : []

  if (flowsSpec.length === 0) {
    return { ok: false, errors: ['At least 1 flow is required'] }
  }

  if (targetVersion) {
    const versionErrors: string[] = []
    for (const f of flowsSpec) {
      for (const blk of f.blocks ?? []) {
        const m = getModel(blk.modelId)
        if (m && !isModelAllowedForVersion(m, targetVersion)) {
          versionErrors.push(
            `Model "${blk.modelId}" requires Helix Stadium Native v${m.minVersion} (targetVersion is v${targetVersion})`
          )
        }
        if (blk.dualCabSlot) {
          const dm = getModel(blk.dualCabSlot.modelId)
          if (dm && !isModelAllowedForVersion(dm, targetVersion)) {
            versionErrors.push(
              `Dual-cab model "${blk.dualCabSlot.modelId}" requires Helix Stadium Native v${dm.minVersion} (targetVersion is v${targetVersion})`
            )
          }
        }
      }
    }
    if (versionErrors.length > 0) {
      return { ok: false, errors: versionErrors }
    }
  }

  const builtFlows: HspFlow[] = flowsSpec.map((flowSpec, flowIdx) => {
    const flow: HspFlow = {}
    let blockCounter = 0
    const nextKey = () => `b${String(blockCounter++).padStart(2, '0')}`

    const inputKey = nextKey() // b00
    const outputKey = nextKey() // b01

    const inputModel = flowSpec.inputModelId ?? (flowIdx === 0 ? 'C63_InputHost' : 'C63_InputNone')
    const outputModel = flowSpec.outputModelId ?? 'C63_OutputHost'

    flow[inputKey] = {
      '@enabled': { value: true },
      endpoint: outputKey,
      harness: { '@enabled': { value: true } },
      path: 0,
      position: 0,
      slot: [{ model: inputModel, params: {} }],
      type: 'input',
    }

    flow[outputKey] = {
      '@enabled': { value: true },
      endpoint: inputKey,
      harness: { '@enabled': { value: true } },
      path: 0,
      position: 13,
      slot: [{ model: outputModel, params: {} }],
      type: 'output',
    }

    const flowHasSplit = (flowSpec.blocks ?? []).some(
      (b) => inferBlockType(b.modelId, b.type) === 'split'
    )
    const usedPositions0 = new Set<number>()
    const usedPositions1 = new Set<number>()

    for (const blk of flowSpec.blocks ?? []) {
      const path: 0 | 1 = flowHasSplit && blk.path === 1 ? 1 : 0
      const usedPositions = path === 0 ? usedPositions0 : usedPositions1

      let position: number
      if (
        typeof blk.position === 'number' &&
        Number.isInteger(blk.position) &&
        blk.position >= 1 &&
        blk.position <= 12 &&
        !usedPositions.has(blk.position)
      ) {
        position = blk.position
      } else {
        position = 1
        while (usedPositions.has(position) && position < 12) {
          position++
        }
      }
      usedPositions.add(position)

      const type = inferBlockType(blk.modelId, blk.type)
      const slots: HspSlot[] = [
        {
          model: blk.modelId,
          params: toParamMap(blk.modelId, blk.params),
        },
      ]

      const harness: HspBlock['harness'] = {
        '@enabled': { value: true },
      }

      if (type === 'cab' && blk.dualCabSlot) {
        slots.push({
          model: blk.dualCabSlot.modelId,
          params: toParamMap(blk.dualCabSlot.modelId, blk.dualCabSlot.params),
        })
        harness.dual = true
      }

      const key = nextKey()
      flow[key] = {
        '@enabled': { value: blk.enabled ?? true },
        harness,
        path,
        position,
        slot: slots,
        type,
      }
    }

    return flow
  })

  const snapshots: HspSnapshot[] = Array.from({ length: 8 }, (_, idx) => {
    const custom = spec.snapshots?.[idx]
    return {
      name: custom?.name ?? `Snapshot ${idx + 1}`,
      color: custom?.color ?? 0,
      source: idx,
      tempo: custom?.tempo ?? tempo,
      valid: custom?.valid ?? true,
    }
  })

  const doc: HspDocument = {
    meta: {
      device_id: 2490624,
      device_version: 0,
      date: Math.floor(Date.now() / 1000),
      name: spec.name.trim() || 'Untitled Preset',
    },
    preset: {
      cursor: { flow: 0, path: 0, position: 1 },
      flow: builtFlows,
      params: {
        activesnapshot: spec.activeSnapshot ?? 0,
        inputlevel: spec.inputLevel ?? 0,
        outputlevel: spec.outputLevel ?? 0,
        inst1Z: spec.inst1Z ?? 'FirstBlock',
        inst2Z: spec.inst2Z ?? 'FirstBlock',
        tempo,
      },
      snapshots,
    },
  }

  const validation = validateHspDocument(doc)
  if (!validation.valid) {
    return {
      ok: false,
      document: doc,
      errors: validation.errors,
    }
  }

  return {
    ok: true,
    hspString: serializeHspDocument(doc),
    document: doc,
    filename: sanitizeHspFilename(doc.meta.name),
    errors: [],
  }
}
