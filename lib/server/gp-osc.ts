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

  let minVal =
    typeof binding.min === 'number' && Number.isFinite(binding.min)
      ? binding.min
      : typeof resolved.minBound === 'number'
        ? resolved.minBound
        : typeof schema?.observedMin === 'number'
          ? schema.observedMin
          : 0
  let maxVal =
    typeof binding.max === 'number' && Number.isFinite(binding.max)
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

export interface CompiledGpOscBatch {
  mode: GpOscPushMode
  packets: GpOscPacketPreview[]
  buffers: Buffer[]
  warnings: string[]
  skippedCount: number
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

  const resolvedEntries: Array<{ addr: string; unitValue: number; rawValue: number | boolean | string; source: string }> = []
  const packetIndexByAddr = new Map<string, number>()
  const packetEnabledByAddr = new Map<string, boolean>()

  for (const binding of opts.bindings) {
    const handle = sanitizeOscHandle(binding.oscHandle)
    if (!handle) {
      skippedCount++
      warnings.push(`Skipped binding "${binding.id}" with empty/invalid OSC handle.`)
      continue
    }
    const cleanKey = String(binding.blockKey ?? '').trim().replace(/^\d+:/, '')
    const block = doc.preset?.flow?.[binding.flowIndex]?.[cleanKey]
    if (!block) {
      skippedCount++
      warnings.push(`Skipped ${handle}: block ${binding.flowIndex}:${cleanKey} not found in preset.`)
      continue
    }
    const norm = normalizeParamValueToUnit(block, { ...binding, blockKey: cleanKey })
    if (!norm) {
      skippedCount++
      warnings.push(`Skipped ${handle}: ${binding.kind === 'param' ? `param "${binding.paramName ?? ''}"` : 'bypass'} missing on ${binding.flowIndex}:${cleanKey}.`)
      continue
    }
    if (norm.warning) warnings.push(norm.warning)
    const addr = handle.includes('/') ? `/${handle}` : `/${handle}/SetValue`
    const blockEnabled = block['@enabled']?.value !== false
    const existingIdx = packetIndexByAddr.get(addr)
    if (existingIdx !== undefined) {
      const prevWasEnabled = packetEnabledByAddr.get(addr) === true
      if (!prevWasEnabled && blockEnabled) {
        // Active block overrides bypassed sibling sharing the same MIDI CC / OSC handle
        resolvedEntries[existingIdx] = { addr, unitValue: norm.unitValue, rawValue: norm.rawValue, source: norm.source }
        packetEnabledByAddr.set(addr, true)
      }
      continue
    }
    packetIndexByAddr.set(addr, resolvedEntries.length)
    packetEnabledByAddr.set(addr, blockEnabled)
    resolvedEntries.push({ addr, unitValue: norm.unitValue, rawValue: norm.rawValue, source: norm.source })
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

  return { mode, packets, buffers, warnings, skippedCount, unchangedCount }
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
