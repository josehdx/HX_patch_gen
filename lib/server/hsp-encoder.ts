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
import {
  getModel,
  isKnownMonoCollapseFxModel,
  isModelAllowedForVersion,
  isStereoEffectModel,
  resolveChannelSiblingModel,
  validateAndClampParams,
} from './helix-catalog'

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
  warnings?: string[]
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

function buildHspSlot(
  model: string,
  params: Record<string, HspParamValue>,
  includeSlotEnabled: boolean
): HspSlot {
  if (includeSlotEnabled) {
    return { '@enabled': true, model, params } as HspSlot
  }
  return { model, params }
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
  const warnings: string[] = []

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

    // Pass 1: Resolve path, non-overlapping position, and block type
    const stagedBlocks = (flowSpec.blocks ?? []).map((blk) => {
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

      return {
        blk,
        path,
        position,
        type: inferBlockType(blk.modelId, blk.type),
        effectiveModelId: blk.modelId,
      }
    })

    // Pass 2: Enforce Line 6 Mono/Stereo signal-chain routing per path (in signal order)
    for (const activePath of [0, 1] as const) {
      const pathBlocks = stagedBlocks
        .filter((sb) => sb.path === activePath)
        .sort((a, b) => a.position - b.position)

      const lastAmpPos = pathBlocks.reduce(
        (maxPos, sb) => (sb.type === 'amp' ? Math.max(maxPos, sb.position) : maxPos),
        -1
      )

      let stereoActive = false
      for (const sb of pathBlocks) {
        if (sb.type === 'amp') {
          // All Helix amp/preamp heads are mono
          stereoActive = false
          continue
        }

        if (sb.type === 'join') {
          stereoActive = true
          continue
        }

        if (sb.type === 'cab') {
          if (sb.blk.dualCabSlot) {
            stereoActive = true
          } else {
            if (stereoActive) {
              warnings.push(
                `Flow ${flowIdx} pos ${sb.position}: Single cab "${sb.effectiveModelId}" sums upstream stereo FX to mono; use a dual cab or place stereo FX after the cab.`
              )
            }
            stereoActive = false
          }
          continue
        }

        if (sb.type === 'fx') {
          // 1) Pre-amp zone: normalize *Stereo FX to *Mono before a mono amp head
          if (lastAmpPos > 0 && sb.position < lastAmpPos) {
            if (isStereoEffectModel(sb.effectiveModelId)) {
              const monoSibling = resolveChannelSiblingModel(
                sb.effectiveModelId,
                'mono',
                targetVersion
              )
              if (monoSibling) {
                warnings.push(
                  `Auto-normalized pre-amp "${sb.effectiveModelId}" to "${monoSibling.model}" before mono amp.`
                )
                sb.effectiveModelId = monoSibling.model
              }
            }
            stereoActive = false
            continue
          }

          // 2) Post-dual-cab / post-stereo zone: upgrade *Mono FX to *Stereo to prevent mono/Haas collapse
          if (stereoActive) {
            if (!isStereoEffectModel(sb.effectiveModelId)) {
              const stereoSibling = resolveChannelSiblingModel(
                sb.effectiveModelId,
                'stereo',
                targetVersion
              )
              if (stereoSibling) {
                warnings.push(
                  `Auto-upgraded "${sb.effectiveModelId}" to "${stereoSibling.model}" after dual-cab/stereo block to preserve stereo width.`
                )
                sb.effectiveModelId = stereoSibling.model
              } else if (isKnownMonoCollapseFxModel(sb.effectiveModelId)) {
                warnings.push(
                  `Warning: mono-only model "${sb.effectiveModelId}" at flow ${flowIdx} pos ${sb.position} will collapse upstream dual-cab/stereo image to mono.`
                )
                stereoActive = false
              }
            }
          } else if (isStereoEffectModel(sb.effectiveModelId)) {
            stereoActive = true
          }
        }
      }
    }

    // Pass 3: Serialize blocks into HspFlow with native dual-cab harness and L/R default pans
    for (const sb of stagedBlocks) {
      const { blk, path, position, type, effectiveModelId } = sb
      const isDualCab = Boolean(type === 'cab' && blk.dualCabSlot)

      const primaryRawParams = isDualCab
        ? { Pan: 0.0, ...(blk.params ?? {}) }
        : blk.params

      const slots: HspSlot[] = [
        buildHspSlot(effectiveModelId, toParamMap(effectiveModelId, primaryRawParams), isDualCab),
      ]

      const harness: HspBlock['harness'] = isDualCab
        ? {
            '@enabled': { value: true },
            params: {
              CpuMonitor: { value: false },
              EvtIdx: { value: -1 },
              bypass: { value: false },
              dual: { value: true },
              upper: { value: true },
            },
          }
        : {
            '@enabled': { value: true },
          }

      if (isDualCab && blk.dualCabSlot) {
        const secondaryRawParams = {
          Pan: 1.0,
          ...(blk.dualCabSlot.params ?? {}),
        }
        slots.push(
          buildHspSlot(
            blk.dualCabSlot.modelId,
            toParamMap(blk.dualCabSlot.modelId, secondaryRawParams),
            true
          )
        )

        // Ensure fresh Dual-Cab blocks maintain L/R stereo separation and a 0ms Haas anchor cab
        const slot0Params = slots[0].params
        const slot1Params = slots[1].params
        const pan0 = typeof slot0Params.Pan?.value === 'number' ? slot0Params.Pan.value : 0.0
        const pan1 = typeof slot1Params.Pan?.value === 'number' ? slot1Params.Pan.value : 1.0
        if (Math.abs(pan0 - pan1) < 0.1) {
          slot0Params.Pan = { ...(slot0Params.Pan ?? {}), value: 0.0 }
          slot1Params.Pan = { ...(slot1Params.Pan ?? {}), value: 1.0 }
          warnings.push(
            `Auto-panned dual cab at flow ${flowIdx} pos ${position} to Left (0.0) / Right (1.0) to preserve stereo width.`
          )
        }

        const d0 = typeof slot0Params.Delay?.value === 'number' ? slot0Params.Delay.value : 0
        const d1 = typeof slot1Params.Delay?.value === 'number' ? slot1Params.Delay.value : 0
        if (d0 > 0 && d1 > 0) {
          if (Math.abs(d0 - d1) < 1e-6) {
            slot0Params.Delay = { ...(slot0Params.Delay ?? {}), value: 0 }
          } else {
            const minD = Math.min(d0, d1)
            slot0Params.Delay = {
              ...(slot0Params.Delay ?? {}),
              value: Number((d0 - minD).toFixed(6)),
            }
            slot1Params.Delay = {
              ...(slot1Params.Delay ?? {}),
              value: Number((d1 - minD).toFixed(6)),
            }
          }
          warnings.push(
            `Anchored one dual-cab slot to 0ms at flow ${flowIdx} pos ${position} so Haas stereo offset has zero pick-attack latency.`
          )
        }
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
      ...(warnings.length > 0 ? { warnings } : {}),
    }
  }

  return {
    ok: true,
    hspString: serializeHspDocument(doc),
    document: doc,
    filename: sanitizeHspFilename(doc.meta.name),
    errors: [],
    ...(warnings.length > 0 ? { warnings } : {}),
  }
}
