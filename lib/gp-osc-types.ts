import type { DecodedPresetSummary } from './types'

// [hx-gp-osc-v5-1]
export const GP_OSC_MAX_BINDINGS = 512
export type GpOscCurve = 'linear' | 'log' | 'toggle'
export type GpOscPushMode = 'diff' | 'full'

export interface GpOscBinding {
  id: string
  oscHandle: string
  flowIndex: number
  blockKey: string
  slotIndex?: number
  kind: 'param' | 'bypass'
  paramName?: string
  curve?: GpOscCurve
  min?: number
  max?: number
  invert?: boolean
  sourceTag?: string
}

export interface GpOscSettings {
  host: string
  port: number
  // [hx-gp-osc-verify-v5-8a-s1]
  replyPort?: number
  verifyDelivery?: boolean
  sendTempo: boolean
  variationIndex: number | null
  pushMode: GpOscPushMode
  batchSize: number
  batchDelayMs: number
  bindings: GpOscBinding[]
}

export interface GpOscPacketPreview {
  address: string
  argType: 'f' | 'i'
  value: number
  rawValue: number | boolean | string
  source: string
}

// [hx-gp-osc-verify-v5-8a-s1]
export type GpOscSkippedReason =
  | 'invalid_handle'
  | 'missing_block'
  | 'missing_param'

export interface GpOscSkippedBindingDetail {
  bindingId: string
  oscHandle: string
  flowIndex: number
  blockKey: string
  slotIndex: number
  kind: 'param' | 'bypass'
  paramName?: string
  reason: GpOscSkippedReason
  detail: string
}

// [hx-gp-osc-lock-parity-v5-8c-s1]
export type GpOscVerifyItemStatus =
  | 'verified'
  | 'value_mismatch'
  | 'caption_mismatch'
  | 'rejected_missing_widget'
  | 'unacknowledged'

export interface GpOscVerifyItem {
  oscHandle: string
  source: string
  expectedValue: number
  rawValue: number | boolean | string
  actualGpValue: number | null
  delta: number | null
  inActiveRackspace: boolean | null
  expectedCoord?: string
  expectedCaption?: string
  actualGpCaption?: string | null
  captionStatus?: GpOscCaptionStatus
  status: GpOscVerifyItemStatus
  detail: string
}

export type GpOscVerificationState =
  | 'all_verified'
  | 'partial_mismatch'
  | 'gp_unreachable_or_one_way'
  | 'reply_port_busy'
  | 'skipped'

export interface GpOscVerificationReport {
  enabled: boolean
  compareOnly: boolean
  state: GpOscVerificationState
  replyPort: number
  tolerance: number
  gpReachable: boolean
  rackspaceName: string | null
  variationName: string | null
  gpBpm: number | null
  presetBpm: number | null
  bpmMatches: boolean | null
  // [hx-gp-osc-bpm-clean-v5-8b]
  bpmEnforced?: boolean
  activeRackspaceWidgetCount: number | null
  unmappedGpHandles: string[]
  checkedCount: number
  verifiedCount: number
  mismatchCount: number
  rejectedMissingWidgetCount: number
  unacknowledgedCount: number
  presetSkippedCount: number
  parityExactMatch: boolean
  summaryMessage: string
  captionCheckedCount?: number
  captionMatchedCount?: number
  captionMismatchCount?: number
  topologyFingerprint?: GpPresetTopologyFingerprint | null
  topologyComparison?: GpTopologyComparisonResult | null
  items: GpOscVerifyItem[]
  skippedBindings: GpOscSkippedBindingDetail[]
}

export interface GpOscSyncRequest {
  hspString?: string
  previousHspString?: string
  previousValues?: Record<string, number>
  host: string
  port: number
  replyPort?: number
  verifyDelivery?: boolean
  compareOnly?: boolean
  lockStructure?: boolean
  lockedTopologyBaseline?: GpPresetTopologyFingerprint | null
  bindings: GpOscBinding[]
  mode?: GpOscPushMode
  batchSize?: number
  batchDelayMs?: number
  sendTempo?: boolean
  variationIndex?: number | null
  dryRun?: boolean
  testHandle?: string
  testValue?: number
}

export interface GpOscSyncResponse {
  ok: boolean
  dryRun?: boolean
  compareOnly?: boolean
  mode?: GpOscPushMode
  host: string
  port: number
  sentCount: number
  unchangedCount?: number
  skippedCount: number
  skippedBindings?: GpOscSkippedBindingDetail[]
  verification?: GpOscVerificationReport
  topologyFingerprint?: GpPresetTopologyFingerprint | null
  topologyComparison?: GpTopologyComparisonResult | null
  durationMs?: number
  logFile?: string | null
  packets: GpOscPacketPreview[]
  warnings?: string[]
  error?: string
}

export interface GpOscBindingProfile {
  version: 1
  exportedAt?: string
  presetName?: string
  host?: string
  port?: number
  // [hx-gp-osc-verify-v5-8a-s2]
  replyPort?: number
  verifyDelivery?: boolean
  sendTempo?: boolean
  pushMode?: GpOscPushMode
  batchSize?: number
  batchDelayMs?: number
  bindings: GpOscBinding[]
}

// [hx-gp-osc-v5-3-port54344]
export const DEFAULT_GP_OSC_PORT = 54344

export const DEFAULT_GP_OSC_SETTINGS: GpOscSettings = {
  host: '127.0.0.1',
  port: DEFAULT_GP_OSC_PORT,
  replyPort: 54341,
  verifyDelivery: true,
  sendTempo: false,
  variationIndex: null,
  pushMode: 'diff',
  batchSize: 24,
  batchDelayMs: 4,
  bindings: [],
}

export function clampGpBatchSize(raw: unknown): number {
  const n = Math.round(Number(raw))
  return Number.isFinite(n) ? Math.max(1, Math.min(128, n)) : DEFAULT_GP_OSC_SETTINGS.batchSize
}

export function clampGpBatchDelayMs(raw: unknown): number {
  const n = Math.round(Number(raw))
  return Number.isFinite(n) ? Math.max(0, Math.min(50, n)) : DEFAULT_GP_OSC_SETTINGS.batchDelayMs
}

export function sanitizeGpOscBinding(raw: unknown, idx: number): GpOscBinding | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const b = raw as Record<string, unknown>
  const oscHandle = String(b.oscHandle ?? '').trim()
  const blockKey = String(b.blockKey ?? '').trim().replace(/^\d+:/, '')
  if (!oscHandle || !blockKey) return null
  const flowIndex = typeof b.flowIndex === 'number' && Number.isInteger(b.flowIndex) && b.flowIndex >= 0 ? b.flowIndex : 0
  const slotIndex = typeof b.slotIndex === 'number' && Number.isInteger(b.slotIndex) && b.slotIndex >= 0 ? b.slotIndex : 0
  const kind: 'param' | 'bypass' = b.kind === 'bypass' ? 'bypass' : 'param'
  const curve: GpOscCurve =
    b.curve === 'log' || b.curve === 'toggle' || b.curve === 'linear' ? b.curve : kind === 'bypass' ? 'toggle' : 'linear'
  return {
    id: typeof b.id === 'string' && b.id.trim() ? b.id.trim() : `imp_${idx}_${oscHandle}`,
    oscHandle,
    flowIndex,
    blockKey,
    slotIndex,
    kind,
    ...(kind === 'param' && typeof b.paramName === 'string' && b.paramName.trim() ? { paramName: b.paramName.trim() } : {}),
    curve,
    ...(typeof b.min === 'number' && Number.isFinite(b.min) ? { min: b.min } : {}),
    ...(typeof b.max === 'number' && Number.isFinite(b.max) ? { max: b.max } : {}),
    ...(b.invert === true ? { invert: true } : {}),
    ...(typeof b.sourceTag === 'string' && b.sourceTag.trim() ? { sourceTag: b.sourceTag.trim() } : {}),
  }
}

export function parseGpOscBindingProfileJson(rawJson: string): {
  ok: boolean
  profile?: GpOscBindingProfile
  droppedCount?: number
  error?: string
} {
  let parsed: unknown
  try { parsed = JSON.parse(rawJson) } catch { return { ok: false, error: 'Invalid JSON file.' } }
  let rawBindings: unknown[] = []
  let meta: Record<string, unknown> = {}
  if (Array.isArray(parsed)) {
    rawBindings = parsed
  } else if (parsed && typeof parsed === 'object') {
    meta = parsed as Record<string, unknown>
    if (!Array.isArray(meta.bindings)) return { ok: false, error: 'JSON must contain a "bindings" array (or be a bindings array).' }
    rawBindings = meta.bindings
  } else {
    return { ok: false, error: 'JSON root must be an object or array.' }
  }
  if (rawBindings.length > GP_OSC_MAX_BINDINGS) {
    return { ok: false, error: `Imported profile has ${rawBindings.length} bindings (max ${GP_OSC_MAX_BINDINGS}).` }
  }
  const bindings: GpOscBinding[] = []
  let droppedCount = 0
  rawBindings.forEach((entry, idx) => {
    const clean = sanitizeGpOscBinding(entry, idx)
    if (clean) bindings.push(clean)
    else droppedCount++
  })
  if (bindings.length === 0) return { ok: false, error: 'No valid bindings found in JSON file.' }
  const rawPort = Number(meta.port)
  const rawReplyPort = Number(meta.replyPort)
  return {
    ok: true,
    droppedCount,
    profile: {
      version: 1,
      ...(typeof meta.presetName === 'string' && meta.presetName.trim() ? { presetName: meta.presetName.trim() } : {}),
      ...(typeof meta.host === 'string' && meta.host.trim() ? { host: meta.host.trim() } : {}),
      ...(Number.isInteger(rawPort) && rawPort >= 1024 && rawPort <= 65535 ? { port: rawPort } : {}),
      ...(Number.isInteger(rawReplyPort) && rawReplyPort >= 1024 && rawReplyPort <= 65535 ? { replyPort: rawReplyPort } : {}),
      ...(typeof meta.verifyDelivery === 'boolean' ? { verifyDelivery: meta.verifyDelivery } : {}),
      ...(typeof meta.sendTempo === 'boolean' ? { sendTempo: meta.sendTempo } : {}),
      ...(meta.pushMode === 'diff' || meta.pushMode === 'full' ? { pushMode: meta.pushMode } : {}),
      ...(meta.batchSize !== undefined ? { batchSize: clampGpBatchSize(meta.batchSize) } : {}),
      ...(meta.batchDelayMs !== undefined ? { batchDelayMs: clampGpBatchDelayMs(meta.batchDelayMs) } : {}),
      bindings,
    },
  }
}

export function buildGpOscBindingProfileJson(settings: GpOscSettings, presetName?: string): string {
  const profile: GpOscBindingProfile = {
    version: 1,
    exportedAt: new Date().toISOString(),
    ...(presetName ? { presetName } : {}),
    host: settings.host,
    port: settings.port,
    ...(typeof settings.replyPort === 'number' ? { replyPort: settings.replyPort } : {}),
    ...(typeof settings.verifyDelivery === 'boolean' ? { verifyDelivery: settings.verifyDelivery } : {}),
    sendTempo: settings.sendTempo,
    pushMode: settings.pushMode,
    batchSize: settings.batchSize,
    batchDelayMs: settings.batchDelayMs,
    bindings: settings.bindings,
  }
  return JSON.stringify(profile, null, 2) + '\n'
}

const PRIORITY_PARAMS: Record<string, string[]> = {
  amp: ['Drive', 'Gain', 'Bass', 'Mid', 'Treble', 'Presence', 'ChVol', 'Master'],
  distortion: ['Gain', 'Drive', 'Tone', 'Level'],
  delay: ['Mix', 'Feedback', 'FeedbackA', 'Level'],
  reverb: ['Mix', 'Decay', 'Level'],
  modulation: ['Mix', 'Rate', 'Speed', 'Depth', 'Intensity'],
  dynamics: ['Threshold', 'PeakReduction', 'Mix', 'Level'],
  eq: ['MidGain', 'LowGain', 'HighGain', 'Level'],
  wah: ['Pedal', 'Mix'],
  pitch: ['Position', 'Pedal', 'Mix'],
  cab: ['LowCut', 'HighCut', 'Level'],
}

export function buildSuggestedGpBindingsFromSummary(summary: DecodedPresetSummary): GpOscBinding[] {
  const knobs: GpOscBinding[] = []
  const switches: GpOscBinding[] = []
  const cats = ['amp', 'distortion', 'delay', 'reverb', 'modulation', 'dynamics', 'eq', 'wah', 'pitch']

  for (const targetCat of cats) {
    for (const flow of summary.flows) {
      for (const blk of flow.blocks) {
        if (blk.type === 'input' || blk.type === 'output' || blk.type === 'split' || blk.type === 'join') continue
        const s0 = blk.slots[0]
        if (!s0) continue
        const cat = blk.type === 'amp' ? 'amp' : blk.type === 'cab' ? 'cab' : String(s0.category)
        if (cat !== targetCat) continue
        const maxPerBlk = targetCat === 'amp' ? 6 : 2
        let added = 0
        for (const pKey of PRIORITY_PARAMS[targetCat] ?? []) {
          if (added >= maxPerBlk || knobs.length >= 16) break
          if (typeof s0.params?.[pKey] === 'number') {
            const idx = knobs.length + 1
            knobs.push({
              id: `k_${flow.flowIndex}_${blk.blockKey}_0_${pKey}`,
              oscHandle: `HX_K${String(idx).padStart(2, '0')}`,
              flowIndex: flow.flowIndex,
              blockKey: blk.blockKey,
              slotIndex: 0,
              kind: 'param',
              paramName: pKey,
              curve: /(?:lowcut|highcut|freq|time)/i.test(pKey) ? 'log' : 'linear',
            })
            added++
          }
        }
      }
    }
  }

  for (const flow of summary.flows) {
    for (const blk of flow.blocks) {
      if (blk.type !== 'fx' || switches.length >= 16) continue
      const idx = switches.length + 1
      switches.push({
        id: `s_${flow.flowIndex}_${blk.blockKey}`,
        oscHandle: `HX_S${String(idx).padStart(2, '0')}`,
        flowIndex: flow.flowIndex,
        blockKey: blk.blockKey,
        kind: 'bypass',
        curve: 'toggle',
      })
    }
  }
  return [...knobs, ...switches]
}

// [hx-gp-osc-v5-2]
export const HELIX_AUTO_SWITCH_BASE = 0x07010000 // Switch 1..16 (117506048..117506063)
export const HELIX_AUTO_KNOB_BASE = 0x07020000 // Knob 1..16 (117571584..117571599)
export const HELIX_MIDI_CC_BASE = 0x05030000 // MIDI CC 0..127 (84082688..84082815)

export interface ExtractHspControllerResult {
  ok: boolean
  bindings: GpOscBinding[]
  stats: {
    knobs: number
    switches: number
    midiCcs: number
    uniqueMidiCcs: number
    sharedHandles: string[]
    skippedEmpty: number
  }
  error?: string
}

export interface ExtractHspHandlePrefixes {
  knobPrefix?: string
  switchPrefix?: string
  midiCcPrefix?: string
}

/**
 * Extracts real Helix Stadium Native Host Automation (Knob 1..16, Switch 1..16) and
 * MIDI CC (0..127) controller assignments directly from an exported `.hsp` string.
 * Preserves exact `controller.min` / `controller.max` bounds and linear scaling.
 */
export function extractGpBindingsFromHspString(
  hspString: string,
  prefixes?: ExtractHspHandlePrefixes
): ExtractHspControllerResult {
  const emptyStats = { knobs: 0, switches: 0, midiCcs: 0, uniqueMidiCcs: 0, sharedHandles: [] as string[], skippedEmpty: 0 }
  // [hx-bugfix-audit-v5-7v]
  const raw = String(hspString ?? '').replace(/^\uFEFF/, '').trim()
  if (!raw.startsWith('rpshnosj')) {
    return { ok: false, bindings: [], stats: emptyStats, error: 'Preset string missing rpshnosj header.' }
  }
  const braceIdx = raw.indexOf('{')
  if (braceIdx < 0) {
    return { ok: false, bindings: [], stats: emptyStats, error: 'Failed to parse .hsp JSON payload.' }
  }
  let doc: Record<string, unknown>
  try {
    doc = JSON.parse(raw.slice(braceIdx)) as Record<string, unknown>
  } catch {
    return { ok: false, bindings: [], stats: emptyStats, error: 'Failed to parse .hsp JSON payload.' }
  }

  const flows = ((doc.preset as Record<string, unknown> | undefined)?.flow ?? []) as Array<Record<string, unknown>>
  if (!Array.isArray(flows) || flows.length === 0) {
    return { ok: false, bindings: [], stats: emptyStats, error: 'Preset contains no signal flows.' }
  }

  const knobPrefix = (prefixes?.knobPrefix ?? 'HX_K').trim() || 'HX_K'
  const switchPrefix = (prefixes?.switchPrefix ?? 'HX_S').trim() || 'HX_S'
  const ccPrefix = (prefixes?.midiCcPrefix ?? 'HX_CC').trim() || 'HX_CC'

  const knobItems: Array<{ order: number; binding: GpOscBinding }> = []
  const switchItems: Array<{ order: number; binding: GpOscBinding }> = []
  const ccItems: Array<{ order: number; binding: GpOscBinding }> = []
  const uniqueCcNums = new Set<number>()
  let skippedEmpty = 0

  const ingestController = (
    flowIndex: number,
    blockKey: string,
    slotIndex: number,
    kind: 'param' | 'bypass',
    paramName: string | undefined,
    valueSample: unknown,
    ctrlRaw: unknown
  ) => {
    if (!ctrlRaw || typeof ctrlRaw !== 'object' || Array.isArray(ctrlRaw)) return
    const ctrl = ctrlRaw as Record<string, unknown>
    const autoCode = typeof ctrl.automation === 'number' && Number.isFinite(ctrl.automation) ? Math.trunc(ctrl.automation) : 0
    const midiCode = typeof ctrl.midisource === 'number' && Number.isFinite(ctrl.midisource) ? Math.trunc(ctrl.midisource) : 0
    if (autoCode === 0 && midiCode === 0) {
      skippedEmpty++
      return
    }

    const isBoolLike =
      kind === 'bypass' ||
      typeof valueSample === 'boolean' ||
      typeof ctrl.min === 'boolean' ||
      typeof ctrl.max === 'boolean'
    const numMin = !isBoolLike && typeof ctrl.min === 'number' && Number.isFinite(ctrl.min) ? ctrl.min : undefined
    const numMax = !isBoolLike && typeof ctrl.max === 'number' && Number.isFinite(ctrl.max) ? ctrl.max : undefined
    const curve: GpOscCurve = isBoolLike ? 'toggle' : 'linear'
    const baseFields = {
      flowIndex,
      blockKey,
      slotIndex,
      kind,
      ...(kind === 'param' && paramName ? { paramName } : {}),
      curve,
      ...(numMin !== undefined ? { min: numMin } : {}),
      ...(numMax !== undefined ? { max: numMax } : {}),
    }

    if (autoCode >= HELIX_AUTO_KNOB_BASE && autoCode <= HELIX_AUTO_KNOB_BASE + 15) {
      const num = autoCode - HELIX_AUTO_KNOB_BASE + 1
      const oscHandle = `${knobPrefix}${String(num).padStart(2, '0')}`
      knobItems.push({
        order: num,
        binding: {
          id: `hsp_k${num}_${flowIndex}_${blockKey}_${slotIndex}_${paramName ?? 'bypass'}`,
          oscHandle,
          sourceTag: `Knob ${num}`,
          ...baseFields,
        },
      })
    } else if (autoCode >= HELIX_AUTO_SWITCH_BASE && autoCode <= HELIX_AUTO_SWITCH_BASE + 15) {
      const num = autoCode - HELIX_AUTO_SWITCH_BASE + 1
      const oscHandle = `${switchPrefix}${String(num).padStart(2, '0')}`
      switchItems.push({
        order: num,
        binding: {
          id: `hsp_s${num}_${flowIndex}_${blockKey}_${slotIndex}_${paramName ?? 'bypass'}`,
          oscHandle,
          sourceTag: `Switch ${num}`,
          ...baseFields,
        },
      })
    }

    if (midiCode >= HELIX_MIDI_CC_BASE && midiCode <= HELIX_MIDI_CC_BASE + 127) {
      const cc = midiCode - HELIX_MIDI_CC_BASE
      uniqueCcNums.add(cc)
      const oscHandle = `${ccPrefix}${String(cc).padStart(3, '0')}`
      ccItems.push({
        order: cc,
        binding: {
          id: `hsp_cc${cc}_${flowIndex}_${blockKey}_${slotIndex}_${paramName ?? 'bypass'}`,
          oscHandle,
          sourceTag: `CC ${cc}`,
          ...baseFields,
        },
      })
    }
  }

  flows.forEach((flowObj, flowIndex) => {
    if (!flowObj || typeof flowObj !== 'object') return
    for (const blockKey of Object.keys(flowObj).sort()) {
      const blk = flowObj[blockKey] as Record<string, unknown> | undefined
      if (!blk || typeof blk !== 'object') continue

      const enObj = blk['@enabled'] as Record<string, unknown> | undefined
      if (enObj && typeof enObj === 'object' && 'controller' in enObj) {
        ingestController(flowIndex, blockKey, 0, 'bypass', undefined, enObj.value, enObj.controller)
      }

      const harnessParams = ((blk.harness as Record<string, unknown> | undefined)?.params ?? undefined) as
        | Record<string, unknown>
        | undefined
      if (harnessParams && typeof harnessParams === 'object') {
        for (const [pKey, pVal] of Object.entries(harnessParams)) {
          if (pVal && typeof pVal === 'object' && 'controller' in (pVal as Record<string, unknown>)) {
            const pv = pVal as Record<string, unknown>
            ingestController(flowIndex, blockKey, 0, 'param', pKey, pv.value, pv.controller)
          }
        }
      }

      const slots = Array.isArray(blk.slot) ? (blk.slot as Array<Record<string, unknown>>) : []
      slots.forEach((slotObj, slotIdx) => {
        const params = (slotObj?.params ?? undefined) as Record<string, unknown> | undefined
        if (!params || typeof params !== 'object') return
        for (const [pKey, pVal] of Object.entries(params)) {
          if (pVal && typeof pVal === 'object' && 'controller' in (pVal as Record<string, unknown>)) {
            const pv = pVal as Record<string, unknown>
            ingestController(flowIndex, blockKey, slotIdx, 'param', pKey, pv.value, pv.controller)
          }
        }
      })
    }
  })

  knobItems.sort((a, b) => a.order - b.order)
  switchItems.sort((a, b) => a.order - b.order)
  ccItems.sort((a, b) => a.order - b.order)

  const bindings = [
    ...knobItems.map((x) => x.binding),
    ...switchItems.map((x) => x.binding),
    ...ccItems.map((x) => x.binding),
  ].slice(0, GP_OSC_MAX_BINDINGS)

  const handleCounts = new Map<string, number>()
  for (const b of bindings) {
    handleCounts.set(b.oscHandle, (handleCounts.get(b.oscHandle) ?? 0) + 1)
  }
  const sharedHandles = [...handleCounts.entries()].filter(([, cnt]) => cnt > 1).map(([h]) => h)

  return {
    ok: true,
    bindings,
    stats: {
      knobs: knobItems.length,
      switches: switchItems.length,
      midiCcs: ccItems.length,
      uniqueMidiCcs: uniqueCcNums.size,
      sharedHandles,
      skippedEmpty,
    },
  }
}

// [hx-gp-osc-v5-4]
export const DEFAULT_GP_OSC_REPLY_PORT = 54341

export type GpOscConnectionState = 'connected' | 'listening' | 'offline'

export interface GpOscStatusResponse {
  state: GpOscConnectionState
  host: string
  port: number
  replyPort: number
  bpm: number | null
  latencyMs: number | null
  replyAddress: string | null
  detail: string
  checkedAt: string
}

// [hx-gp-osc-v5-5]
export const GP_NATIVE_CONTROLLER_CAP = 160

export interface GpRackspaceExportRequest {
  hspString: string
  presetName?: string
  autofill: boolean
  overrideExisting: boolean
}

export interface GpRackspaceExportStats {
  totalAllocatedSlots: number
  knobsUsed: number
  switchesUsed: number
  midiCcsUsed: number
  preservedCount: number
  autofilledCount: number
  clearedCount: number
  cappedSkippedCount: number
  widgetCount: number
}

export interface GpRackspaceExportMeta {
  ok: boolean
  rackspaceName: string
  hspFilename: string
  rackspaceFilename: string
  zipFilename: string
  updatedHspString: string
  bindings: GpOscBinding[]
  stats: GpRackspaceExportStats
}

// [hx-gp-osc-verify-v5-8a-s2]
export interface GpPresetBindingAuditSummary {
  totalCount: number
  matchedCount: number
  mismatchedCount: number
  mismatchedHandles: string[]
}

/**
 * Audits configured GP OSC bindings against the currently loaded `.hsp` DecodedPresetSummary
 * so the UI can warn immediately when a saved binding profile belongs to a different preset.
 */
export function auditGpBindingsAgainstPresetSummary(
  summary: DecodedPresetSummary,
  bindings: GpOscBinding[]
): GpPresetBindingAuditSummary {
  let matchedCount = 0
  let mismatchedCount = 0
  const mismatchedHandles: string[] = []

  for (const binding of bindings) {
    const handle = String(binding.oscHandle ?? '').trim()
    const cleanKey = String(binding.blockKey ?? '').trim().replace(/^\d+:/, '')
    if (!handle || !cleanKey) {
      mismatchedCount++
      if (handle) mismatchedHandles.push(handle)
      continue
    }
    const flow = summary.flows?.find((f) => f.flowIndex === binding.flowIndex)
    const blk = flow?.blocks?.find((b) => b.blockKey === cleanKey)
    if (!blk) {
      mismatchedCount++
      mismatchedHandles.push(handle)
      continue
    }
    if (binding.kind === 'bypass') {
      matchedCount++
      continue
    }
    const slotIdx = typeof binding.slotIndex === 'number' && binding.slotIndex >= 0 ? binding.slotIndex : 0
    const slot = blk.slots?.[slotIdx]
    const pName = String(binding.paramName ?? '').trim()
    const hasParam =
      Boolean(slot && pName) &&
      (Object.prototype.hasOwnProperty.call(slot.params ?? {}, pName) ||
        (pName.toLowerCase() === 'trails' && typeof blk.trails === 'boolean'))
    if (hasParam) {
      matchedCount++
    } else {
      mismatchedCount++
      mismatchedHandles.push(handle)
    }
  }

  return {
    totalCount: bindings.length,
    matchedCount,
    mismatchedCount,
    mismatchedHandles,
  }
}

// [hx-gp-osc-lock-parity-v5-8c-s1]
// [hx-gp-osc-lock-parity-v5-8c-s2]
export type GpOscCaptionStatus =
  | 'matched'
  | 'custom_label'
  | 'coord_mismatch'
  | 'label_mismatch'
  | 'unavailable'

export interface GpTopologyBlockSlot {
  flowIndex: number
  path: 0 | 1
  position: number
  blockKey: string
  type: string
  models: string[]
}

export interface GpPresetTopologyFingerprint {
  hash: string
  presetName: string
  blockCount: number
  slots: GpTopologyBlockSlot[]
}

export interface GpTopologyDriftItem {
  kind: 'missing_in_current' | 'added_in_current' | 'position_changed' | 'model_changed'
  coord: string
  detail: string
}

export interface GpTopologyComparisonResult {
  matches: boolean
  baselineHash: string
  currentHash: string
  drifts: GpTopologyDriftItem[]
}

export function formatGpBlockCoord(flowIndex: number, path: number, position: number): string {
  const fNum = Math.max(1, (Number.isFinite(flowIndex) ? Math.trunc(flowIndex) : 0) + 1)
  const lane = Number(path) === 1 ? 'B' : 'A'
  const pos = Number.isFinite(position) ? Math.trunc(position) : 0
  return `${fNum}${lane}@${pos}`
}

export function formatShortGpModelLabel(modelId: string, fallback = 'Blk'): string {
  const cleaned = String(modelId ?? '')
    .trim()
    .replace(/^(?:Agoura|HD2|HX2|VIC|L6SPB|P35|C63)_/, '')
    .replace(/^(?:Amp|CabMicIr|Dist|Delay|Reverb|Mod|Tremolo|Rotary|Pitch|Wah|EQ|Dyn)_?/, '')
    .replace(/(?:Mono|Stereo|WithPan)$/, '')
    .slice(0, 12)
  return cleaned || String(fallback ?? 'Blk').slice(0, 12)
}

export function buildGpWidgetCaptionForBlock(opts: {
  flowIndex: number
  path: number
  position: number
  blockKey: string
  modelId: string
  slotIndex?: number
  slotCount?: number
  kind: 'param' | 'bypass'
  paramName?: string
  includeCoord?: boolean
}): string {
  const shortModel = formatShortGpModelLabel(opts.modelId, opts.blockKey)
  const slotIdx = typeof opts.slotIndex === 'number' && opts.slotIndex >= 0 ? opts.slotIndex : 0
  const slotTag = (opts.slotCount ?? 1) > 1 ? ` S${slotIdx + 1}` : ''
  const label =
    opts.kind === 'bypass'
      ? `${shortModel} ON`
      : `${shortModel}${slotTag} ${String(opts.paramName ?? 'Prm').trim() || 'Prm'}`
  if (opts.includeCoord === false) return label.trim()
  const coord = formatGpBlockCoord(opts.flowIndex, opts.path, opts.position)
  return `${coord} ${label}`.trim()
}

export function parseGpWidgetCaptionCoord(caption: string): {
  coord: string
  flowIndex: number
  path: 0 | 1
  position: number
  rest: string
} | null {
  const trimmed = String(caption ?? '').trim()
  const m = /^(?:P)?([12])([AB])@(\d{1,2})\b\s*(.*)$/i.exec(trimmed)
  if (!m) return null
  const flowIndex = Number(m[1]) - 1
  const path: 0 | 1 = m[2].toUpperCase() === 'B' ? 1 : 0
  const position = Number(m[3])
  return {
    coord: formatGpBlockCoord(flowIndex, path, position),
    flowIndex,
    path,
    position,
    rest: (m[4] ?? '').trim(),
  }
}

function fnv1aHex32(input: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

export function buildGpTopologyFingerprintFromSlots(
  presetName: string,
  rawSlots: GpTopologyBlockSlot[]
): GpPresetTopologyFingerprint {
  const slots = [...rawSlots].sort((a, b) => {
    if (a.flowIndex !== b.flowIndex) return a.flowIndex - b.flowIndex
    if (a.path !== b.path) return a.path - b.path
    if (a.position !== b.position) return a.position - b.position
    return a.blockKey.localeCompare(b.blockKey)
  })
  const canonical = slots
    .map((s) => `${formatGpBlockCoord(s.flowIndex, s.path, s.position)}:${s.blockKey}:${s.type}:${s.models.join('+')}`)
    .join('|')
  return {
    hash: fnv1aHex32(canonical),
    presetName: String(presetName || 'Preset'),
    blockCount: slots.length,
    slots,
  }
}

export function computeGpTopologyFingerprintFromSummary(
  summary: DecodedPresetSummary
): GpPresetTopologyFingerprint {
  const slots: GpTopologyBlockSlot[] = []
  for (const flow of summary.flows ?? []) {
    for (const blk of flow.blocks ?? []) {
      if (blk.type === 'input' || blk.type === 'output') continue
      slots.push({
        flowIndex: flow.flowIndex,
        path: blk.path === 1 ? 1 : 0,
        position: Number(blk.position ?? 0),
        blockKey: String(blk.blockKey ?? ''),
        type: String(blk.type ?? 'fx'),
        models: (blk.slots ?? []).map((s) => String(s?.modelId ?? '')).filter(Boolean),
      })
    }
  }
  return buildGpTopologyFingerprintFromSlots(summary.name || 'Preset', slots)
}

export function computeGpTopologyFingerprintFromHspString(
  hspString: string
): GpPresetTopologyFingerprint | null {
  const raw = String(hspString ?? '').replace(/^\uFEFF/, '').trim()
  const braceIdx = raw.indexOf('{')
  if (braceIdx < 0) return null
  try {
    const doc = JSON.parse(raw.slice(braceIdx)) as Record<string, any>
    const flows = doc?.preset?.flow
    if (!Array.isArray(flows)) return null
    const slots: GpTopologyBlockSlot[] = []
    flows.forEach((flowObj: Record<string, any>, flowIndex: number) => {
      if (!flowObj || typeof flowObj !== 'object') return
      for (const [blockKey, blk] of Object.entries(flowObj)) {
        if (!blk || typeof blk !== 'object') continue
        const bType = String(blk.type ?? 'fx')
        if (bType === 'input' || bType === 'output') continue
        const rawSlotArr = Array.isArray(blk.slot) ? (blk.slot as Array<Record<string, unknown>>) : []
        slots.push({
          flowIndex,
          path: Number(blk.path ?? 0) === 1 ? 1 : 0,
          position: Number(blk.position ?? 0),
          blockKey,
          type: bType,
          models: rawSlotArr.map((s) => String(s?.model ?? '')).filter(Boolean),
        })
      }
    })
    return buildGpTopologyFingerprintFromSlots(String(doc?.meta?.name ?? 'Preset'), slots)
  } catch {
    return null
  }
}

export function compareGpTopologyFingerprints(
  baseline: GpPresetTopologyFingerprint,
  current: GpPresetTopologyFingerprint
): GpTopologyComparisonResult {
  const drifts: GpTopologyDriftItem[] = []
  const baseByKey = new Map<string, GpTopologyBlockSlot>()
  const curByKey = new Map<string, GpTopologyBlockSlot>()
  for (const s of baseline.slots ?? []) baseByKey.set(`${s.flowIndex}:${s.blockKey}`, s)
  for (const s of current.slots ?? []) curByKey.set(`${s.flowIndex}:${s.blockKey}`, s)

  for (const [k, bs] of baseByKey.entries()) {
    const bCoord = formatGpBlockCoord(bs.flowIndex, bs.path, bs.position)
    const cs = curByKey.get(k)
    if (!cs) {
      drifts.push({
        kind: 'missing_in_current',
        coord: bCoord,
        detail: `Locked block ${k} (${bs.models.join(' + ') || bs.type}) at ${bCoord} is missing in the current preset.`,
      })
      continue
    }
    const cCoord = formatGpBlockCoord(cs.flowIndex, cs.path, cs.position)
    if (bs.path !== cs.path || bs.position !== cs.position) {
      drifts.push({
        kind: 'position_changed',
        coord: cCoord,
        detail: `Block ${k} (${cs.models.join(' + ') || cs.type}) moved from ${bCoord} to ${cCoord}.`,
      })
    }
    const bModels = bs.models.join(' + ')
    const cModels = cs.models.join(' + ')
    if (bModels !== cModels) {
      drifts.push({
        kind: 'model_changed',
        coord: cCoord,
        detail: `Block ${k} at ${cCoord} changed model from "${bModels}" to "${cModels}".`,
      })
    }
  }

  for (const [k, cs] of curByKey.entries()) {
    if (!baseByKey.has(k)) {
      const cCoord = formatGpBlockCoord(cs.flowIndex, cs.path, cs.position)
      drifts.push({
        kind: 'added_in_current',
        coord: cCoord,
        detail: `Unmatched extra block ${k} (${cs.models.join(' + ') || cs.type}) added at ${cCoord}.`,
      })
    }
  }

  return {
    matches: drifts.length === 0 && baseline.hash === current.hash,
    baselineHash: baseline.hash,
    currentHash: current.hash,
    drifts,
  }
}

export function sanitizeGpTopologyFingerprint(raw: unknown): GpPresetTopologyFingerprint | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  if (typeof r.hash !== 'string' || !r.hash.trim() || !Array.isArray(r.slots)) return null
  const slots: GpTopologyBlockSlot[] = []
  for (const item of r.slots) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const s = item as Record<string, unknown>
    if (typeof s.blockKey !== 'string' || !s.blockKey.trim()) continue
    slots.push({
      flowIndex: Number.isInteger(Number(s.flowIndex)) ? Number(s.flowIndex) : 0,
      path: Number(s.path) === 1 ? 1 : 0,
      position: Number.isFinite(Number(s.position)) ? Math.trunc(Number(s.position)) : 0,
      blockKey: s.blockKey.trim(),
      type: typeof s.type === 'string' ? s.type : 'fx',
      models: Array.isArray(s.models) ? s.models.map((m) => String(m ?? '')).filter(Boolean) : [],
    })
  }
  return buildGpTopologyFingerprintFromSlots(String(r.presetName ?? 'Preset'), slots)
}
