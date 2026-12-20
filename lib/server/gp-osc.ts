import dgram from 'dgram'
import type { HspBlock, HspDocument } from './helix-schema'
import { getModel, resolveNumericBounds } from './helix-catalog'
// [hx-gp-osc-v5-1]
import {
  clampGpBatchDelayMs,
  clampGpBatchSize,
  type GpOscBinding,
  type GpOscPacketPreview,
  type GpOscPushMode,
} from '../gp-osc-types'
import { DEFAULT_GP_OSC_REPLY_PORT, type GpOscSkippedBindingDetail, type GpOscVerificationReport, type GpOscVerificationState, type GpOscVerifyItem, buildGpTopologyFingerprintFromSlots, buildGpWidgetCaptionForBlock, compareGpTopologyFingerprints, formatGpBlockCoord, parseGpWidgetCaptionCoord, type GpOscCaptionStatus, type GpPresetTopologyFingerprint, type GpTopologyBlockSlot, type GpTopologyComparisonResult } from '../gp-osc-types'


export interface OscArg {
  type: 'f' | 'i'
  value: number
}

const RFC1918_IPV4_RE =
  /^(?:127\.(?:25[0-5]|2[0-4]\d|1?\d?\d)\.(?:25[0-5]|2[0-4]\d|1?\d?\d)\.(?:25[0-5]|2[0-4]\d|1?\d?\d)|10\.(?:25[0-5]|2[0-4]\d|1?\d?\d)\.(?:25[0-5]|2[0-4]\d|1?\d?\d)\.(?:25[0-5]|2[0-4]\d|1?\d?\d)|192\.168\.(?:25[0-5]|2[0-4]\d|1?\d?\d)\.(?:25[0-5]|2[0-4]\d|1?\d?\d)|172\.(?:1[6-9]|2\d|3[0-1])\.(?:25[0-5]|2[0-4]\d|1?\d?\d)\.(?:25[0-5]|2[0-4]\d|1?\d?\d))$/

export function isAllowedGpOscHost(rawHost: string): boolean {
  const host = String(rawHost ?? '').trim().toLowerCase()
  return Boolean(host) && (host === 'localhost' || RFC1918_IPV4_RE.test(host))
}

export function normalizeGpOscHost(rawHost: string): string {
  const host = String(rawHost ?? '').trim().toLowerCase()
  return host === 'localhost' ? '127.0.0.1' : host
}

export function sanitizeOscHandle(raw: string): string {
  return String(raw ?? '').trim().replace(/^\/+|\/+$/g, '').replace(/[^A-Za-z0-9_.\-/]/g, '')
}

function padOscString(value: string): Buffer {
  const raw = Buffer.from(value, 'utf8')
  const out = Buffer.alloc(Math.ceil((raw.length + 1) / 4) * 4, 0)
  raw.copy(out, 0)
  return out
}

export function encodeOscMessage(address: string, args: OscArg[]): Buffer {
  const addrBuf = padOscString(address.startsWith('/') ? address : `/${address}`)
  const tagBuf = padOscString(`,${args.map((a) => a.type).join('')}`)
  const argBuffers = args.map((arg) => {
    const b = Buffer.alloc(4)
    if (arg.type === 'i') b.writeInt32BE(Math.round(arg.value), 0)
    else b.writeFloatBE(Number.isFinite(arg.value) ? arg.value : 0, 0)
    return b
  })
  return Buffer.concat([addrBuf, tagBuf, ...argBuffers])
}

function normalizeParamValueToUnit(
  block: HspBlock,
  binding: GpOscBinding
): { unitValue: number; rawValue: number | boolean | string; source: string; warning?: string } | null {
  if (binding.kind === 'bypass') {
    const enabled = block['@enabled']?.value !== false
    const unit = enabled ? 1.0 : 0.0
    return {
      unitValue: binding.invert ? 1.0 - unit : unit,
      rawValue: enabled,
      source: `${binding.flowIndex}:${binding.blockKey} @enabled (${block.slot?.[0]?.model ?? block.type})`,
    }
  }

  const slotIdx = typeof binding.slotIndex === 'number' && binding.slotIndex >= 0 ? binding.slotIndex : 0
  const slot = block.slot?.[slotIdx]
  const paramName = String(binding.paramName ?? '').trim()
  if (!slot || !paramName) return null

  let rawVal: number | boolean | string | undefined = slot.params?.[paramName]?.value
  if (rawVal === undefined && paramName.toLowerCase() === 'trails') {
    rawVal = (block.harness as { params?: { Trails?: { value?: number | boolean | string } } } | undefined)
      ?.params?.Trails?.value
  }
  if (rawVal === undefined) return null

  const source = `${binding.flowIndex}:${binding.blockKey}${slotIdx > 0 ? `[slot${slotIdx}]` : ''}.${paramName} (${slot.model})`
  if (typeof rawVal === 'boolean') {
    const unit = rawVal ? 1.0 : 0.0
    return { unitValue: binding.invert ? 1.0 - unit : unit, rawValue: rawVal, source }
  }

  const numVal = typeof rawVal === 'number' ? rawVal : Number(rawVal)
  if (!Number.isFinite(numVal)) return null
  if (binding.curve === 'toggle') {
    const unit = numVal > 0 ? 1.0 : 0.0
    return { unitValue: binding.invert ? 1.0 - unit : unit, rawValue: rawVal, source }
  }

  const modelEntry = getModel(slot.model)
  const schema = modelEntry?.params?.[paramName]
  const resolved = schema ? resolveNumericBounds(paramName, schema, modelEntry) : { minBound: null, maxBound: null }

  // [hx-gp-osc-lock-parity-v5-8c-s2]
  const hasExplicitBindingBounds =
    typeof binding.min === 'number' && Number.isFinite(binding.min) &&
    typeof binding.max === 'number' && Number.isFinite(binding.max)
  const isHostInputTrim =
    !hasExplicitBindingBounds &&
    (slot.model === 'C63_InputHost' || slot.model === 'C63_InputNone') &&
    paramName === 'Trim'
  let minVal = isHostInputTrim
    ? -24
    : typeof binding.min === 'number' && Number.isFinite(binding.min)
      ? binding.min
      : typeof resolved.minBound === 'number'
        ? resolved.minBound
        : typeof schema?.observedMin === 'number'
          ? schema.observedMin
          : 0
  let maxVal = isHostInputTrim
    ? 6
    : typeof binding.max === 'number' && Number.isFinite(binding.max)
      ? binding.max
      : typeof resolved.maxBound === 'number'
        ? resolved.maxBound
        : typeof schema?.observedMax === 'number'
          ? schema.observedMax
          : 1
  if (minVal > maxVal) [minVal, maxVal] = [maxVal, minVal]

  let unit = 0
  let warning: string | undefined
  if (maxVal === minVal) {
    unit = numVal > minVal ? 1 : 0
    warning = `Parameter ${source} had identical min/max (${minVal}); sent ${unit}.`
  } else {
    const clamped = Math.min(maxVal, Math.max(minVal, numVal))
    unit =
      binding.curve === 'log' && minVal > 0 && maxVal > minVal
        ? Math.log(clamped / minVal) / Math.log(maxVal / minVal)
        : (clamped - minVal) / (maxVal - minVal)
  }

  unit = Math.min(1, Math.max(0, Number(unit.toFixed(6))))
  if (binding.invert) unit = Number((1 - unit).toFixed(6))
  return { unitValue: unit, rawValue: numVal, source, warning }
}

// [hx-gp-osc-verify-v5-8a-s1]
// [hx-gp-osc-lock-parity-v5-8c-s1]
export interface CompiledGpOscTarget {
  oscHandle: string
  addr: string
  unitValue: number
  rawValue: number | boolean | string
  source: string
  flowIndex?: number
  path?: 0 | 1
  position?: number
  blockKey?: string
  expectedCoord?: string
  expectedCaption?: string
  expectedShortCaption?: string
}

export function computeGpTopologyFingerprintFromDocument(doc: HspDocument): GpPresetTopologyFingerprint {
  const slots: GpTopologyBlockSlot[] = []
  const flows = Array.isArray(doc?.preset?.flow) ? doc.preset.flow : []
  flows.forEach((flowObj, flowIndex) => {
    if (!flowObj || typeof flowObj !== 'object') return
    for (const [blockKey, blk] of Object.entries(flowObj)) {
      if (!blk || typeof blk !== 'object') continue
      const bType = String(blk.type ?? 'fx')
      if (bType === 'input' || bType === 'output') continue
      slots.push({
        flowIndex,
        path: Number(blk.path ?? 0) === 1 ? 1 : 0,
        position: Number(blk.position ?? 0),
        blockKey,
        type: bType,
        models: Array.isArray(blk.slot) ? blk.slot.map((s) => String(s?.model ?? '')).filter(Boolean) : [],
      })
    }
  })
  return buildGpTopologyFingerprintFromSlots(String(doc?.meta?.name ?? 'Preset'), slots)
}

export interface CompiledGpOscBatch {
  mode: GpOscPushMode
  packets: GpOscPacketPreview[]
  buffers: Buffer[]
  warnings: string[]
  skippedCount: number
  skippedBindings: GpOscSkippedBindingDetail[]
  resolvedTargets: CompiledGpOscTarget[]
  unchangedCount: number
}

function buildBaselineValueMap(
  previousDoc: HspDocument | undefined,
  previousValues: Record<string, number> | undefined,
  bindings: GpOscBinding[],
  sendTempo: boolean
): Map<string, number> {
  const baseline = new Map<string, number>()
  if (previousValues && typeof previousValues === 'object') {
    for (const [k, v] of Object.entries(previousValues)) {
      if (typeof v === 'number' && Number.isFinite(v)) baseline.set(k.startsWith('/') ? k : `/${k}`, v)
    }
  }
  if (previousDoc) {
    if (sendTempo) {
      const prevTempo = Number(previousDoc.preset?.params?.tempo)
      if (Number.isFinite(prevTempo) && prevTempo >= 20 && prevTempo <= 300) baseline.set('/SetBPM', prevTempo)
    }
    for (const binding of bindings) {
      const handle = sanitizeOscHandle(binding.oscHandle)
      if (!handle) continue
      const cleanKey = String(binding.blockKey ?? '').trim().replace(/^\d+:/, '')
      const prevBlk = previousDoc.preset?.flow?.[binding.flowIndex]?.[cleanKey]
      if (!prevBlk) continue
      const prevNorm = normalizeParamValueToUnit(prevBlk, { ...binding, blockKey: cleanKey })
      if (!prevNorm) continue
      const bAddr = handle.includes('/') ? `/${handle}` : `/${handle}/SetValue`
      const prevEn = prevBlk['@enabled']?.value !== false
      if (!baseline.has(bAddr) || prevEn) {
        baseline.set(bAddr, prevNorm.unitValue)
      }
    }
  }
  return baseline
}

export function compileGpOscPackets(
  doc: HspDocument,
  opts: {
    bindings: GpOscBinding[]
    sendTempo?: boolean
    variationIndex?: number | null
    mode?: GpOscPushMode
    previousDoc?: HspDocument
    previousValues?: Record<string, number>
  }
): CompiledGpOscBatch {
  const mode: GpOscPushMode = opts.mode === 'diff' ? 'diff' : 'full'
  const packets: GpOscPacketPreview[] = []
  const buffers: Buffer[] = []
  const warnings: string[] = []
  let skippedCount = 0
  let unchangedCount = 0

  const baselineMap =
    mode === 'diff'
      ? buildBaselineValueMap(opts.previousDoc, opts.previousValues, opts.bindings, opts.sendTempo === true)
      : new Map<string, number>()
  const hasBaseline = mode === 'diff' && baselineMap.size > 0
  const isUnchanged = (addr: string, nextVal: number): boolean => {
    if (!hasBaseline) return false
    const prev = baselineMap.get(addr)
    return typeof prev === 'number' && Math.abs(prev - nextVal) < 1e-5
  }

  if (typeof opts.variationIndex === 'number' && Number.isInteger(opts.variationIndex) && opts.variationIndex >= 0) {
    packets.push({ address: '/RackSpace/SetVariation', argType: 'i', value: opts.variationIndex, rawValue: opts.variationIndex, source: `GP Variation #${opts.variationIndex}` })
    buffers.push(encodeOscMessage('/RackSpace/SetVariation', [{ type: 'i', value: opts.variationIndex }]))
  }

  if (opts.sendTempo) {
    const tempo = Number(doc.preset?.params?.tempo ?? 120)
    if (Number.isFinite(tempo) && tempo >= 20 && tempo <= 300) {
      if (isUnchanged('/SetBPM', tempo)) {
        unchangedCount++
      } else {
        packets.push({ address: '/SetBPM', argType: 'f', value: tempo, rawValue: tempo, source: `Preset Tempo (${tempo} BPM)` })
        buffers.push(encodeOscMessage('/SetBPM', [{ type: 'f', value: tempo }]))
      }
    }
  }

  const resolvedEntries: CompiledGpOscTarget[] = []
  const skippedBindings: GpOscSkippedBindingDetail[] = []
  const packetIndexByAddr = new Map<string, number>()
  const packetEnabledByAddr = new Map<string, boolean>()

  for (const binding of opts.bindings) {
    const handle = sanitizeOscHandle(binding.oscHandle)
    const cleanKey = String(binding.blockKey ?? '').trim().replace(/^\d+:/, '')
    const slotIdx = typeof binding.slotIndex === 'number' && binding.slotIndex >= 0 ? binding.slotIndex : 0
    if (!handle) {
      skippedCount++
      const detail = `Skipped binding "${binding.id}" with empty/invalid OSC handle.`
      warnings.push(detail)
      skippedBindings.push({
        bindingId: binding.id,
        oscHandle: String(binding.oscHandle ?? ''),
        flowIndex: binding.flowIndex,
        blockKey: cleanKey,
        slotIndex: slotIdx,
        kind: binding.kind,
        ...(binding.paramName ? { paramName: binding.paramName } : {}),
        reason: 'invalid_handle',
        detail,
      })
      continue
    }
    const block = doc.preset?.flow?.[binding.flowIndex]?.[cleanKey]
    if (!block) {
      skippedCount++
      const detail = `Skipped ${handle}: block ${binding.flowIndex}:${cleanKey} not found in preset.`
      warnings.push(detail)
      skippedBindings.push({
        bindingId: binding.id,
        oscHandle: handle,
        flowIndex: binding.flowIndex,
        blockKey: cleanKey,
        slotIndex: slotIdx,
        kind: binding.kind,
        ...(binding.paramName ? { paramName: binding.paramName } : {}),
        reason: 'missing_block',
        detail,
      })
      continue
    }
    const norm = normalizeParamValueToUnit(block, { ...binding, blockKey: cleanKey })
    if (!norm) {
      skippedCount++
      const actualModel = block.slot?.[slotIdx]?.model ?? block.slot?.[0]?.model ?? block.type
      const detail = `Skipped ${handle}: ${binding.kind === 'param' ? `param "${binding.paramName ?? ''}"` : 'bypass'} missing on ${binding.flowIndex}:${cleanKey} (${actualModel}).`
      warnings.push(detail)
      skippedBindings.push({
        bindingId: binding.id,
        oscHandle: handle,
        flowIndex: binding.flowIndex,
        blockKey: cleanKey,
        slotIndex: slotIdx,
        kind: binding.kind,
        ...(binding.paramName ? { paramName: binding.paramName } : {}),
        reason: 'missing_param',
        detail,
      })
      continue
    }
    if (norm.warning) warnings.push(norm.warning)
    const addr = handle.includes('/') ? `/${handle}` : `/${handle}/SetValue`
    const blockEnabled = block['@enabled']?.value !== false
    const blkPath: 0 | 1 = Number(block.path ?? 0) === 1 ? 1 : 0
    const blkPos = Number(block.position ?? 0)
    const modelForCap = String(block.slot?.[slotIdx]?.model ?? block.slot?.[0]?.model ?? cleanKey)
    const expectedCoord = formatGpBlockCoord(binding.flowIndex, blkPath, blkPos)
    const expectedCaption = buildGpWidgetCaptionForBlock({
      flowIndex: binding.flowIndex,
      path: blkPath,
      position: blkPos,
      blockKey: cleanKey,
      modelId: modelForCap,
      slotIndex: slotIdx,
      slotCount: block.slot?.length ?? 1,
      kind: binding.kind,
      paramName: binding.paramName,
      includeCoord: true,
    })
    const expectedShortCaption = buildGpWidgetCaptionForBlock({
      flowIndex: binding.flowIndex,
      path: blkPath,
      position: blkPos,
      blockKey: cleanKey,
      modelId: modelForCap,
      slotIndex: slotIdx,
      slotCount: block.slot?.length ?? 1,
      kind: binding.kind,
      paramName: binding.paramName,
      includeCoord: false,
    })
    const targetObj: CompiledGpOscTarget = {
      oscHandle: handle,
      addr,
      unitValue: norm.unitValue,
      rawValue: norm.rawValue,
      source: norm.source,
      flowIndex: binding.flowIndex,
      path: blkPath,
      position: blkPos,
      blockKey: cleanKey,
      expectedCoord,
      expectedCaption,
      expectedShortCaption,
    }
    const existingIdx = packetIndexByAddr.get(addr)
    if (existingIdx !== undefined) {
      const prevWasEnabled = packetEnabledByAddr.get(addr) === true
      if (!prevWasEnabled && blockEnabled) {
        resolvedEntries[existingIdx] = targetObj
        packetEnabledByAddr.set(addr, true)
      }
      continue
    }
    packetIndexByAddr.set(addr, resolvedEntries.length)
    packetEnabledByAddr.set(addr, blockEnabled)
    resolvedEntries.push(targetObj)
  }

  // [hx-gp-osc-v5-2]
  for (const entry of resolvedEntries) {
    if (isUnchanged(entry.addr, entry.unitValue)) {
      unchangedCount++
      continue
    }
    packets.push({ address: entry.addr, argType: 'f', value: entry.unitValue, rawValue: entry.rawValue, source: entry.source })
    buffers.push(encodeOscMessage(entry.addr, [{ type: 'f', value: entry.unitValue }]))
  }

  return { mode, packets, buffers, warnings, skippedCount, skippedBindings, resolvedTargets: resolvedEntries, unchangedCount }
}

export async function sendOscBuffersUdp(
  host: string,
  port: number,
  buffers: Buffer[],
  pacing?: { batchSize?: number; batchDelayMs?: number }
): Promise<void> {
  if (!isAllowedGpOscHost(host)) {
    throw new Error(`Blocked OSC target host "${host}": only localhost/127.0.0.1 and private LAN IPv4 addresses are allowed.`)
  }
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error(`Invalid OSC UDP port "${port}" (must be an integer between 1024 and 65535).`)
  }
  if (buffers.length === 0) return

  const batchSize = clampGpBatchSize(pacing?.batchSize)
  const batchDelayMs = clampGpBatchDelayMs(pacing?.batchDelayMs)
  const resolvedHost = normalizeGpOscHost(host)
  const socket = dgram.createSocket('udp4')
  try {
    for (let i = 0; i < buffers.length; i++) {
      await new Promise<void>((resolve, reject) => {
        socket.send(buffers[i], port, resolvedHost, (err) => (err ? reject(err) : resolve()))
      })
      if (batchDelayMs > 0 && (i + 1) % batchSize === 0 && i + 1 < buffers.length) {
        await new Promise((r) => setTimeout(r, batchDelayMs))
      }
    }
  } finally {
    try { socket.close() } catch { /* ignore */ }
  }
}

// [hx-gp-osc-verify-v5-8a-s1]
export interface DecodedOscPacket {
  address: string
  args: Array<number | string | boolean>
}

function readPaddedOscString(buf: Buffer, start: number): { value: string; nextOffset: number } | null {
  if (start < 0 || start >= buf.length) return null
  const nul = buf.indexOf(0, start)
  if (nul === -1) return null
  const value = buf.toString('utf8', start, nul)
  const padded = Math.ceil((nul - start + 1) / 4) * 4
  return { value, nextOffset: start + padded }
}

export function encodeOscStringMessage(address: string, strArgs: string[]): Buffer {
  const addrBuf = padOscString(address.startsWith('/') ? address : `/${address}`)
  const tagBuf = padOscString(`,${'s'.repeat(strArgs.length)}`)
  const argBufs = strArgs.map((s) => padOscString(s))
  return Buffer.concat([addrBuf, tagBuf, ...argBufs])
}

export function decodeOscPacketMessages(rawBuf: Buffer, depth = 0): DecodedOscPacket[] {
  if (!Buffer.isBuffer(rawBuf) || rawBuf.length < 4 || depth > 4) return []
  if (rawBuf.length >= 16 && rawBuf.subarray(0, 8).toString('ascii') === '#bundle\0') {
    const out: DecodedOscPacket[] = []
    let pos = 16
    while (pos + 4 <= rawBuf.length) {
      const elemSize = rawBuf.readInt32BE(pos)
      pos += 4
      if (elemSize <= 0 || pos + elemSize > rawBuf.length) break
      out.push(...decodeOscPacketMessages(rawBuf.subarray(pos, pos + elemSize), depth + 1))
      pos += elemSize
    }
    return out
  }

  const addrPart = readPaddedOscString(rawBuf, 0)
  if (!addrPart || !addrPart.value.startsWith('/')) return []
  const tagsPart = readPaddedOscString(rawBuf, addrPart.nextOffset)
  if (!tagsPart || !tagsPart.value.startsWith(',')) {
    return [{ address: addrPart.value, args: [] }]
  }

  const args: Array<number | string | boolean> = []
  let offset = tagsPart.nextOffset
  for (let i = 1; i < tagsPart.value.length; i++) {
    const tag = tagsPart.value[i]
    if (tag === 'f') {
      if (offset + 4 > rawBuf.length) break
      args.push(Number(rawBuf.readFloatBE(offset).toFixed(6)))
      offset += 4
    } else if (tag === 'd') {
      if (offset + 8 > rawBuf.length) break
      args.push(Number(rawBuf.readDoubleBE(offset).toFixed(6)))
      offset += 8
    } else if (tag === 'i') {
      if (offset + 4 > rawBuf.length) break
      args.push(rawBuf.readInt32BE(offset))
      offset += 4
    } else if (tag === 's') {
      const strPart = readPaddedOscString(rawBuf, offset)
      if (!strPart) break
      args.push(strPart.value)
      offset = strPart.nextOffset
    } else if (tag === 'T') {
      args.push(true)
    } else if (tag === 'F') {
      args.push(false)
    } else if (tag === 'N' || tag === 'I') {
      // Nil / Impulse carry 0 bytes
    } else {
      break
    }
  }
  return [{ address: addrPart.value, args }]
}

function firstNumericOscArg(args: Array<number | string | boolean>): number | null {
  for (const a of args) {
    if (typeof a === 'number' && Number.isFinite(a)) return a
    if (typeof a === 'boolean') return a ? 1 : 0
    if (typeof a === 'string' && a.trim()) {
      const n = Number(a.trim())
      if (Number.isFinite(n)) return n
    }
  }
  return null
}

function firstStringOscArg(args: Array<number | string | boolean>): string | null {
  for (const a of args) {
    if (typeof a === 'string' && a.trim()) return a.trim()
  }
  return null
}

export interface VerifyGpOscOptions {
  host: string
  port: number
  replyPort?: number
  compareOnly?: boolean
  tolerance?: number
  timeoutMs?: number
  settleDelayMs?: number
  presetBpm?: number | null
  // [hx-gp-osc-bpm-clean-v5-8b]
  enforceBpmParity?: boolean
  verifyCaptions?: boolean
  currentTopology?: GpPresetTopologyFingerprint | null
  lockedTopologyBaseline?: GpPresetTopologyFingerprint | null
  targets: CompiledGpOscTarget[]
  skippedBindings: GpOscSkippedBindingDetail[]
}

export async function verifyGpOscTargetsTwoWay(opts: VerifyGpOscOptions): Promise<GpOscVerificationReport> {
  const replyPort =
    typeof opts.replyPort === 'number' && Number.isInteger(opts.replyPort) && opts.replyPort >= 1024 && opts.replyPort <= 65535
      ? opts.replyPort
      : DEFAULT_GP_OSC_REPLY_PORT
  const compareOnly = opts.compareOnly === true
  const tolerance =
    typeof opts.tolerance === 'number' && Number.isFinite(opts.tolerance) && opts.tolerance > 0
      ? opts.tolerance
      : 0.015
  const timeoutMs =
    typeof opts.timeoutMs === 'number' && Number.isFinite(opts.timeoutMs)
      ? Math.max(80, Math.min(2500, Math.round(opts.timeoutMs)))
      : Math.min(900, Math.max(320, 220 + opts.targets.length * 4))
  const settleDelayMs =
    typeof opts.settleDelayMs === 'number' && Number.isFinite(opts.settleDelayMs)
      ? Math.max(0, Math.min(300, Math.round(opts.settleDelayMs)))
      : compareOnly
        ? 0
        : 35
  const presetBpm =
    typeof opts.presetBpm === 'number' && Number.isFinite(opts.presetBpm) ? opts.presetBpm : null
  const bpmEnforced = opts.enforceBpmParity === true

  if (!isAllowedGpOscHost(opts.host)) {
    throw new Error(`Blocked OSC target host "${opts.host}".`)
  }
  const sendHost = normalizeGpOscHost(opts.host)

  if (settleDelayMs > 0) {
    await new Promise((r) => setTimeout(r, settleDelayMs))
  }

  return new Promise<GpOscVerificationReport>((resolve) => {
    const sock = dgram.createSocket({ type: 'udp4', reuseAddr: true })
    let settled = false
    let anyPacketReceived = false
    let receivingWidgetStream = false
    let sawWidgetListReply = false
    let gpBpm: number | null = null
    let rackspaceName: string | null = null
    let variationName: string | null = null
    // [hx-gp-osc-lock-parity-v5-8c-s1]
    const verifyCaptions = opts.verifyCaptions !== false
    const listedHandlesLower = new Map<string, string>()
    const readbackByLower = new Map<string, number>()
    const captionByLower = new Map<string, string>()
    const expectedLowerSet = new Set(opts.targets.map((t) => t.oscHandle.toLowerCase()))
    const topologyComparison: GpTopologyComparisonResult | null =
      opts.lockedTopologyBaseline && opts.currentTopology
        ? compareGpTopologyFingerprints(opts.lockedTopologyBaseline, opts.currentTopology)
        : null

    const normalizeCapTokens = (s: string): string =>
      s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()

    const evaluateCaptionMatch = (
      target: CompiledGpOscTarget,
      actualCaption: string | null
    ): { status: GpOscCaptionStatus; note?: string } => {
      if (!actualCaption || !actualCaption.trim()) {
        return { status: 'unavailable' }
      }
      const parsedGp = parseGpWidgetCaptionCoord(actualCaption)
      const expShort = normalizeCapTokens(target.expectedShortCaption ?? '')
      if (parsedGp && target.expectedCoord) {
        if (parsedGp.coord.toUpperCase() !== target.expectedCoord.toUpperCase()) {
          return {
            status: 'coord_mismatch',
            note: `Block position mismatch: GP widget caption is "${actualCaption}" (${parsedGp.coord}) but .hsp expects ${target.expectedCoord} (${target.expectedCaption ?? target.source}).`,
          }
        }
        const gpRestNorm = normalizeCapTokens(parsedGp.rest)
        if (expShort && gpRestNorm && gpRestNorm !== expShort && !gpRestNorm.includes(expShort) && !expShort.includes(gpRestNorm)) {
          return {
            status: 'label_mismatch',
            note: `Block/param mismatch at ${parsedGp.coord}: GP caption is "${actualCaption}" vs expected "${target.expectedCaption}".`,
          }
        }
        return { status: 'matched' }
      }
      // [hx-gp-osc-lock-parity-v5-8c-s2]
      const gpNorm = normalizeCapTokens(actualCaption)
      if (expShort && gpNorm) {
        if (gpNorm === expShort || gpNorm.includes(expShort) || expShort.includes(gpNorm)) {
          return { status: 'matched' }
        }
        const expWords = expShort.split(' ').filter((w) => w.length >= 2)
        const gpWords = new Set(gpNorm.split(' ').filter((w) => w.length >= 2))
        const overlap = expWords.filter((w) => gpWords.has(w)).length
        if (expWords.length > 0 && overlap >= Math.min(2, expWords.length)) {
          return { status: 'matched' }
        }
      }
      return { status: 'custom_label' }
    }

    let maxTimer: ReturnType<typeof setTimeout> | null = null
    let earlyTimer: ReturnType<typeof setTimeout> | null = null

    const ingestListedWidgetToken = (rawTok: string) => {
      const stripped = rawTok
        .trim()
        .replace(/^\/+/, '')
        .replace(/^GlobalRackspace\//i, '')
        .replace(/\/(?:SetValue|GetValue|Value)$/i, '')
      const clean = sanitizeOscHandle(stripped)
      if (clean && !clean.includes('/')) {
        listedHandlesLower.set(clean.toLowerCase(), clean)
      }
    }

    const buildReport = (replyPortBusy: boolean): GpOscVerificationReport => {
      if (replyPortBusy) {
        return {
          enabled: true,
          compareOnly,
          state: 'reply_port_busy',
          replyPort,
          tolerance,
          gpReachable: false,
          rackspaceName: null,
          variationName: null,
          gpBpm: null,
          presetBpm,
          bpmMatches: null,
          bpmEnforced,
          activeRackspaceWidgetCount: null,
          unmappedGpHandles: [],
          checkedCount: opts.targets.length,
          verifiedCount: 0,
          mismatchCount: 0,
          rejectedMissingWidgetCount: 0,
          unacknowledgedCount: opts.targets.length,
          presetSkippedCount: opts.skippedBindings.length,
          parityExactMatch: false,
          summaryMessage: `OSC reply port UDP :${replyPort} is busy — could not read back widget values from Gig Performer.`,
          items: opts.targets.map((t) => ({
            oscHandle: t.oscHandle,
            source: t.source,
            expectedValue: t.unitValue,
            rawValue: t.rawValue,
            actualGpValue: null,
            delta: null,
            inActiveRackspace: null,
            status: 'unacknowledged',
            detail: `Reply port UDP :${replyPort} was in use by another process.`,
          })),
          topologyFingerprint: opts.currentTopology ?? null,
          topologyComparison,
          skippedBindings: opts.skippedBindings,
        }
      }

      if (!anyPacketReceived) {
        return {
          enabled: true,
          compareOnly,
          state: 'gp_unreachable_or_one_way',
          replyPort,
          tolerance,
          gpReachable: false,
          rackspaceName: null,
          variationName: null,
          gpBpm: null,
          presetBpm,
          bpmMatches: null,
          bpmEnforced,
          activeRackspaceWidgetCount: null,
          unmappedGpHandles: [],
          checkedCount: opts.targets.length,
          verifiedCount: 0,
          mismatchCount: 0,
          rejectedMissingWidgetCount: 0,
          unacknowledgedCount: opts.targets.length,
          presetSkippedCount: opts.skippedBindings.length,
          parityExactMatch: false,
          summaryMessage: `No 2-way OSC reply from Gig Performer on UDP :${replyPort} (check GP is open on :${opts.port} and Remote Client IP/Port is ${sendHost}:${replyPort} in GP Options -> OSC).`,
          items: opts.targets.map((t) => ({
            oscHandle: t.oscHandle,
            source: t.source,
            expectedValue: t.unitValue,
            rawValue: t.rawValue,
            actualGpValue: null,
            delta: null,
            inActiveRackspace: null,
            status: 'unacknowledged',
            detail: `No OSC reply received on UDP :${replyPort}.`,
          })),
          topologyFingerprint: opts.currentTopology ?? null,
          topologyComparison,
          skippedBindings: opts.skippedBindings,
        }
      }

      const hasAuthoritativeWidgetList = listedHandlesLower.size > 0
      let verifiedCount = 0
      let mismatchCount = 0
      let rejectedMissingWidgetCount = 0
      let unacknowledgedCount = 0
      let captionCheckedCount = 0
      let captionMatchedCount = 0
      let captionMismatchCount = 0

      const items: GpOscVerifyItem[] = opts.targets.map((t) => {
        const low = t.oscHandle.toLowerCase()
        const inRack = hasAuthoritativeWidgetList ? listedHandlesLower.has(low) : null
        const actual = readbackByLower.has(low) ? readbackByLower.get(low)! : null
        const actualGpCaption = captionByLower.has(low) ? captionByLower.get(low)! : null
        const capEval = verifyCaptions ? evaluateCaptionMatch(t, actualGpCaption) : { status: 'unavailable' as GpOscCaptionStatus }
        if (capEval.status !== 'unavailable') {
          captionCheckedCount++
          if (capEval.status === 'matched' || capEval.status === 'custom_label') captionMatchedCount++
          else captionMismatchCount++
        }
        const capFields = {
          ...(t.expectedCoord ? { expectedCoord: t.expectedCoord } : {}),
          ...(t.expectedCaption ? { expectedCaption: t.expectedCaption } : {}),
          actualGpCaption,
          captionStatus: capEval.status,
        }

        if (actual !== null) {
          const delta = Number(Math.abs(actual - t.unitValue).toFixed(6))
          const isCaptionBad = capEval.status === 'coord_mismatch' || capEval.status === 'label_mismatch'
          if (delta <= tolerance) {
            if (isCaptionBad) {
              return {
                oscHandle: t.oscHandle,
                source: t.source,
                expectedValue: t.unitValue,
                rawValue: t.rawValue,
                actualGpValue: actual,
                delta,
                inActiveRackspace: true,
                ...capFields,
                status: 'caption_mismatch',
                detail: capEval.note ?? `GP widget caption "${actualGpCaption}" does not match expected block position/label.`,
              }
            }
            verifiedCount++
            return {
              oscHandle: t.oscHandle,
              source: t.source,
              expectedValue: t.unitValue,
              rawValue: t.rawValue,
              actualGpValue: actual,
              delta,
              inActiveRackspace: true,
              ...capFields,
              status: 'verified',
              detail:
                capEval.status === 'matched' && t.expectedCoord
                  ? `Matched GP widget & slot ${t.expectedCoord} (${actual.toFixed(3)} vs ${t.unitValue.toFixed(3)}).`
                  : `Matched GP widget (${actual.toFixed(3)} vs expected ${t.unitValue.toFixed(3)}).`,
            }
          }
          mismatchCount++
          return {
            oscHandle: t.oscHandle,
            source: t.source,
            expectedValue: t.unitValue,
            rawValue: t.rawValue,
            actualGpValue: actual,
            delta,
            inActiveRackspace: true,
            ...capFields,
            status: 'value_mismatch',
            detail:
              `GP widget is ${actual.toFixed(3)} but .hsp expects ${t.unitValue.toFixed(3)} (delta ${delta.toFixed(3)}).` +
              (isCaptionBad && capEval.note ? ` ${capEval.note}` : ''),
          }
        }

        if (hasAuthoritativeWidgetList && !listedHandlesLower.has(low)) {
          rejectedMissingWidgetCount++
          return {
            oscHandle: t.oscHandle,
            source: t.source,
            expectedValue: t.unitValue,
            rawValue: t.rawValue,
            actualGpValue: null,
            delta: null,
            inActiveRackspace: false,
            ...capFields,
            status: 'rejected_missing_widget',
            detail: `Rejected/ignored by GP: active Rackspace${rackspaceName ? ` "${rackspaceName}"` : ''} has no OSC-enabled widget "${t.oscHandle}".`,
          }
        }

        unacknowledgedCount++
        return {
          oscHandle: t.oscHandle,
          source: t.source,
          expectedValue: t.unitValue,
          rawValue: t.rawValue,
          actualGpValue: null,
          delta: null,
          inActiveRackspace: inRack,
          ...capFields,
          status: 'unacknowledged',
          detail: `GP is online, but widget "${t.oscHandle}" did not answer /${t.oscHandle}/GetValue (widget missing or "Enable OSC" unchecked).`,
        }
      })

      const unmappedGpHandles: string[] = []
      if (hasAuthoritativeWidgetList) {
        for (const [low, orig] of listedHandlesLower.entries()) {
          if (!expectedLowerSet.has(low)) unmappedGpHandles.push(orig)
        }
        unmappedGpHandles.sort()
      }

      const bpmMatches =
        gpBpm !== null && presetBpm !== null ? Math.abs(gpBpm - presetBpm) <= 0.5 : null

      const topologyMatches = topologyComparison ? topologyComparison.matches : true
      const allTargetsVerified =
        opts.targets.length > 0 &&
        verifiedCount === opts.targets.length &&
        mismatchCount === 0 &&
        captionMismatchCount === 0 &&
        rejectedMissingWidgetCount === 0 &&
        unacknowledgedCount === 0 &&
        topologyMatches
      // [hx-gp-osc-bpm-clean-v5-8b]
      const parityExactMatch =
        allTargetsVerified &&
        opts.skippedBindings.length === 0 &&
        (!bpmEnforced || bpmMatches !== false)

      const state: GpOscVerificationState = allTargetsVerified ? 'all_verified' : 'partial_mismatch'
      const rackLabel = rackspaceName
        ? ` in Rackspace "${rackspaceName}"${variationName ? ` (${variationName})` : ''}`
        : ''
      const summaryParts = [`${verifiedCount}/${opts.targets.length} verified${rackLabel}`]
      if (rejectedMissingWidgetCount > 0) summaryParts.push(`${rejectedMissingWidgetCount} missing in GP`)
      if (mismatchCount > 0) summaryParts.push(`${mismatchCount} value mismatch`)
      if (captionMismatchCount > 0) summaryParts.push(`${captionMismatchCount} block-position/caption mismatch`)
      if (topologyComparison && !topologyComparison.matches) summaryParts.push(`${topologyComparison.drifts.length} locked topology drift(s)`)
      if (unacknowledgedCount > 0) summaryParts.push(`${unacknowledgedCount} unacknowledged`)
      if (opts.skippedBindings.length > 0) summaryParts.push(`${opts.skippedBindings.length} skipped (.hsp mismatch)`)
      if (bpmEnforced && bpmMatches === false && gpBpm !== null && presetBpm !== null) {
        summaryParts.push(`BPM differs (GP ${gpBpm} vs .hsp ${presetBpm})`)
      }

      const prefix = compareOnly
        ? parityExactMatch
          ? 'Preset Parity MATCH:'
          : 'Preset Parity DRIFT:'
        : allTargetsVerified && opts.skippedBindings.length === 0
          ? '2-Way Delivery VERIFIED:'
          : '2-Way Delivery ALERT:'

      return {
        enabled: true,
        compareOnly,
        state,
        replyPort,
        tolerance,
        gpReachable: true,
        rackspaceName,
        variationName,
        gpBpm,
        presetBpm,
        bpmMatches,
        bpmEnforced,
        activeRackspaceWidgetCount: hasAuthoritativeWidgetList ? listedHandlesLower.size : readbackByLower.size > 0 ? readbackByLower.size : null,
        unmappedGpHandles,
        checkedCount: opts.targets.length,
        verifiedCount,
        mismatchCount,
        rejectedMissingWidgetCount,
        unacknowledgedCount,
        presetSkippedCount: opts.skippedBindings.length,
        parityExactMatch,
        summaryMessage: `${prefix} ${summaryParts.join(' · ')}.`,
        captionCheckedCount,
        captionMatchedCount,
        captionMismatchCount,
        topologyFingerprint: opts.currentTopology ?? null,
        topologyComparison,
        items,
        skippedBindings: opts.skippedBindings,
      }
    }

    const finish = (replyPortBusy = false) => {
      if (settled) return
      settled = true
      if (maxTimer) clearTimeout(maxTimer)
      if (earlyTimer) clearTimeout(earlyTimer)
      try {
        sock.close()
      } catch {
        /* ignore */
      }
      resolve(buildReport(replyPortBusy))
    }

    const checkEarlyComplete = () => {
      if (settled || !anyPacketReceived) return
      if (receivingWidgetStream && !sawWidgetListReply) return
      const allResolved = opts.targets.every((t) => {
        const low = t.oscHandle.toLowerCase()
        return readbackByLower.has(low) || (sawWidgetListReply && !listedHandlesLower.has(low))
      })
      if (allResolved && (opts.targets.length > 0 || gpBpm !== null)) {
        const allCaptionsDone =
          !verifyCaptions ||
          opts.targets.every((t) => {
            const low = t.oscHandle.toLowerCase()
            return captionByLower.has(low) || (sawWidgetListReply && !listedHandlesLower.has(low))
          })
        if (allCaptionsDone) {
          if (earlyTimer) clearTimeout(earlyTimer)
          earlyTimer = setTimeout(() => finish(false), 20)
        } else if (!earlyTimer) {
          earlyTimer = setTimeout(() => finish(false), 70)
        }
      }
    }

    sock.once('error', (err: NodeJS.ErrnoException) => {
      finish(err.code === 'EADDRINUSE')
    })

    sock.on('message', (raw) => {
      const msgs = decodeOscPacketMessages(raw)
      if (msgs.length === 0) return
      anyPacketReceived = true

      for (const m of msgs) {
        const addr = m.address
        const addrLow = addr.toLowerCase()

        if (addrLow.includes('bpm') || addrLow === '/currentbpm') {
          const b = firstNumericOscArg(m.args)
          if (b !== null && b >= 20 && b <= 300) gpBpm = Math.round(b * 10) / 10
          continue
        }
        if (addrLow === '/rackspacename' || addrLow.includes('rackspacename')) {
          const s = firstStringOscArg(m.args)
          if (s) rackspaceName = s.replace(/^Rackspace\s*:\s*/i, '').trim() || s
          continue
        }
        if (addrLow === '/variationname' || addrLow.includes('variationname')) {
          const s = firstStringOscArg(m.args)
          if (s) variationName = s.replace(/^Variation\s*:\s*/i, '').trim() || s
          continue
        }
        if (addrLow === '/widgetliststart' || addrLow === '/rackspace/widgetliststart') {
          receivingWidgetStream = true
          continue
        }
        if (addrLow === '/widgetlistend' || addrLow === '/rackspace/widgetlistend') {
          receivingWidgetStream = false
          sawWidgetListReply = true
          continue
        }
        if (addrLow === '/widget' || addrLow === '/rackspace/widget' || addrLow === '/oscwidget') {
          const handleArg = firstStringOscArg(m.args)
          if (handleArg) ingestListedWidgetToken(handleArg)
          continue
        }
        if (
          addrLow.includes('oscwidgetlist') ||
          addrLow === '/rackspace/listoscwidgets'
        ) {
          sawWidgetListReply = true
          for (const a of m.args) {
            if (typeof a === 'string') {
              for (const tok of a.split(/[\r\n,]+/)) {
                ingestListedWidgetToken(tok)
              }
            }
          }
          continue
        }

        const capMatch = /^\/(?:GlobalRackspace\/)?([^/]+)\/(?:Caption|SetCaption|GetCaption)$/i.exec(addr)
        if (capMatch) {
          const h = sanitizeOscHandle(capMatch[1])
          const capStr = firstStringOscArg(m.args)
          if (h && capStr !== null) {
            captionByLower.set(h.toLowerCase(), capStr)
          }
          continue
        }

        const valMatch = /^\/(?:GlobalRackspace\/)?([^/]+)(?:\/(?:SetValue|Value|GetValue))?$/i.exec(addr)
        if (valMatch) {
          const h = sanitizeOscHandle(valMatch[1])
          const num = firstNumericOscArg(m.args)
          if (
            h &&
            num !== null &&
            !/^(?:RackSpace|GigPerformer|Actions|Refresh|ClearAll|Widget|WidgetListStart|WidgetListEnd)$/i.test(h)
          ) {
            readbackByLower.set(h.toLowerCase(), Number(num.toFixed(6)))
          }
        }
      }

      checkEarlyComplete()
    })

    sock.bind(replyPort, '0.0.0.0', () => {
      maxTimer = setTimeout(() => finish(false), timeoutMs)

      const sendAsync = async () => {
        const discoveryPackets = [
          encodeOscMessage('/GetCurrentBPM', []),
          encodeOscMessage('/Refresh', []),
          encodeOscMessage('/RackSpace/ListOSCWidgets', []),
        ]
        for (const pkt of discoveryPackets) {
          if (settled) return
          sock.send(pkt, opts.port, sendHost)
        }

        for (let i = 0; i < opts.targets.length; i++) {
          if (settled) return
          const h = opts.targets[i].oscHandle
          const getAddr = h.includes('/') ? `/${h}` : `/${h}/GetValue`
          sock.send(encodeOscMessage(getAddr, []), opts.port, sendHost)
          if (verifyCaptions && !h.includes('/')) {
            sock.send(encodeOscMessage(`/${h}/GetCaption`, []), opts.port, sendHost)
          }
          if ((i + 1) % 24 === 0 && i + 1 < opts.targets.length) {
            await new Promise((r) => setTimeout(r, 4))
          }
        }
      }

      void sendAsync()
    })
  })
}
