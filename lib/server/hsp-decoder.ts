import { HspDocument, parseHspString } from './helix-schema'
import { getModel, HelixModelCategory, isLegacyPre350CabModelId } from './helix-catalog'
import {
  analyzePresetTopology,
  type PresetBusSummary,
  type PresetTopologyKind,
  type PresetTopologySummary,
} from '../preset-topology'

export {
  analyzePresetTopology,
  type PresetBusSummary,
  type PresetTopologyKind,
  type PresetTopologySummary,
}

export interface DecodedBlockSummary {
  blockKey: string
  type: string
  path: 0 | 1
  position: number
  enabled: boolean
  trails?: boolean
  endpoint?: string
  branch?: string
  slots: Array<{
    modelId: string
    category: HelixModelCategory | 'unknown'
    enabled?: boolean
    params: Record<string, number | boolean | string>
  }>
}

export interface DecodedFlowSummary {
  flowIndex: number
  blocks: DecodedBlockSummary[]
}

export interface DecodedPresetSummary {
  name: string
  deviceId: number
  tempo: number
  activeSnapshot: number
  snapshots: Array<{ index: number; name: string; valid: boolean }>
  outputLevel?: number
  flows: DecodedFlowSummary[]
  topology?: PresetTopologySummary
}

export interface DecodeHspResult {
  ok: boolean
  summary?: DecodedPresetSummary
  document?: HspDocument
  error?: string
}

export function decodeHspString(rawInput: string | Buffer): DecodeHspResult {
  const raw = Buffer.isBuffer(rawInput) ? rawInput.toString('utf8') : rawInput
  const parsed = parseHspString(raw)

  if (!parsed.ok) {
    return { ok: false, error: parsed.error }
  }

  const doc = parsed.data
  const flows: DecodedFlowSummary[] = doc.preset.flow.map((flowObj, flowIndex) => {
    const blocks: DecodedBlockSummary[] = Object.entries(flowObj)
      .map(([blockKey, block]) => {
        const slots = (block.slot ?? []).map((s) => {
          const catalogEntry = getModel(s.model)
          const flatParams: Record<string, number | boolean | string> = {}
          for (const [pName, pVal] of Object.entries(s.params ?? {})) {
            if (pVal && typeof pVal === 'object' && 'value' in pVal) {
              flatParams[pName] = pVal.value
            }
          }
          // [hx-tier1-stage1-decoder]
          const resolvedCat =
            catalogEntry?.category ??
            (block.type === 'cab' || block.type === 'ir' || isLegacyPre350CabModelId(s.model)
              ? 'cab'
              : block.type === 'amp'
                ? 'amp'
                : block.type === 'split' || block.type === 'join' || block.type === 'input' || block.type === 'output'
                  ? 'routing'
                  : 'unknown')
          const rawSlotEnabled = (s as unknown as { '@enabled'?: unknown })['@enabled']
          const slotEnabled =
            typeof rawSlotEnabled === 'boolean'
              ? rawSlotEnabled
              : rawSlotEnabled && typeof rawSlotEnabled === 'object' && typeof (rawSlotEnabled as { value?: unknown }).value === 'boolean'
                ? Boolean((rawSlotEnabled as { value: boolean }).value)
                : undefined
          return {
            modelId: s.model,
            category: resolvedCat as HelixModelCategory | 'unknown',
            ...(slotEnabled !== undefined ? { enabled: slotEnabled } : {}),
            params: flatParams,
          }
        })

        const rawTrails = (
          block.harness as { params?: { Trails?: { value?: unknown } } } | undefined
        )?.params?.Trails?.value

        return {
          blockKey,
          type: block.type,
          path: block.path,
          position: block.position,
          enabled: block['@enabled']?.value ?? true,
          ...(typeof rawTrails === 'boolean' ? { trails: rawTrails } : {}),
          ...(block.endpoint ? { endpoint: block.endpoint } : {}),
          ...(block.branch ? { branch: block.branch } : {}),
          slots,
        }
      })
      .sort((a, b) => (a.path !== b.path ? a.path - b.path : a.position - b.position))

    return { flowIndex, blocks }
  })

  const topology = analyzePresetTopology(flows)

  const summary: DecodedPresetSummary = {
    name: doc.meta.name,
    deviceId: doc.meta.device_id,
    tempo: doc.preset.params.tempo,
    activeSnapshot: doc.preset.params.activesnapshot,
    outputLevel: typeof doc.preset?.params?.outputlevel === 'number' ? doc.preset.params.outputlevel : 0,
    snapshots: doc.preset.snapshots.map((s, index) => ({
      index,
      name: s.name,
      valid: s.valid,
    })),
    flows,
    topology,
  }

  return {
    ok: true,
    summary,
    document: doc,
  }
}
