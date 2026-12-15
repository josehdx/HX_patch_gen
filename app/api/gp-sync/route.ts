// [hx-gp-osc-v5-1]
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import { decodeHspString } from '@/lib/server/hsp-decoder'
import type { HspDocument } from '@/lib/server/helix-schema'
import { writeGpSyncDebugLog } from '@/lib/server/debug-logger'
import { compileGpOscPackets, encodeOscMessage, isAllowedGpOscHost, normalizeGpOscHost, sanitizeOscHandle, sendOscBuffersUdp } from '@/lib/server/gp-osc'
// [hx-gp-osc-v5-3-port54344]
import { clampGpBatchDelayMs, clampGpBatchSize, DEFAULT_GP_OSC_PORT, GP_OSC_MAX_BINDINGS, sanitizeGpOscBinding, type GpOscBinding, type GpOscPushMode, type GpOscSyncResponse } from '@/lib/gp-osc-types'

export const runtime = 'nodejs'
const MAX_BINDINGS = GP_OSC_MAX_BINDINGS
const toRelLog = (p: string | null) => (p ? path.relative(process.cwd(), p) : null)

export async function POST(request: NextRequest) {
  const startMs = Date.now()
  try {
    let body: Record<string, unknown>
    try {
      const parsed = await request.json()
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return NextResponse.json({ ok: false, error: 'Request body must be a JSON object' }, { status: 400 })
      }
      body = parsed as Record<string, unknown>
    } catch {
      return NextResponse.json({ ok: false, error: 'Invalid JSON request body' }, { status: 400 })
    }

    const rawHost = typeof body.host === 'string' && body.host.trim() ? body.host.trim() : '127.0.0.1'
    const rawPort = typeof body.port === 'number' ? body.port : Number(body.port ?? DEFAULT_GP_OSC_PORT)
    const port = Number.isInteger(rawPort) ? rawPort : Math.round(rawPort)
    if (!isAllowedGpOscHost(rawHost)) {
      return NextResponse.json({ ok: false, error: `Blocked OSC host "${rawHost}". Use 127.0.0.1, localhost, or a private LAN IPv4 address.` }, { status: 400 })
    }
    if (!Number.isInteger(port) || port < 1024 || port > 65535) {
      return NextResponse.json({ ok: false, error: 'OSC UDP port must be 1024..65535.' }, { status: 400 })
    }

    const host = normalizeGpOscHost(rawHost)
    const dryRun = body.dryRun === true
    const mode: GpOscPushMode = body.mode === 'diff' ? 'diff' : 'full'
    const batchSize = clampGpBatchSize(body.batchSize)
    const batchDelayMs = clampGpBatchDelayMs(body.batchDelayMs)

    if (typeof body.testHandle === 'string' && body.testHandle.trim()) {
      const cleanHandle = sanitizeOscHandle(body.testHandle)
      if (!cleanHandle) return NextResponse.json({ ok: false, error: 'Invalid test OSC handle.' }, { status: 400 })
      const rawTestVal = typeof body.testValue === 'number' ? body.testValue : 0.75
      const clampedVal = Math.min(1, Math.max(0, Number.isFinite(rawTestVal) ? rawTestVal : 0.75))
      const addr = cleanHandle.includes('/') ? `/${cleanHandle}` : `/${cleanHandle}/SetValue`
      if (!dryRun) await sendOscBuffersUdp(host, port, [encodeOscMessage(addr, [{ type: 'f', value: clampedVal }])])
      const packets = [{ address: addr, argType: 'f' as const, value: clampedVal, rawValue: clampedVal, source: 'Widget Ping Test' }]
      const durationMs = Date.now() - startMs
      const logged = writeGpSyncDebugLog({ host, port, dryRun, mode: 'ping', presetName: null, batchSize: 1, batchDelayMs: 0, totalBindings: 1, sentCount: 1, unchangedCount: 0, skippedCount: 0, durationMs, ok: true, packets })
      return NextResponse.json({ ok: true, dryRun, mode: 'full', host, port, sentCount: 1, unchangedCount: 0, skippedCount: 0, durationMs, logFile: toRelLog(logged?.runFile ?? null), packets } as GpOscSyncResponse)
    }

    let doc: HspDocument | undefined
    if (body.document && typeof body.document === 'object' && !Array.isArray(body.document)) doc = body.document as HspDocument
    else if (typeof body.hspString === 'string' && body.hspString.trim()) {
      const dec = decodeHspString(body.hspString)
      if (!dec.ok || !dec.document) return NextResponse.json({ ok: false, error: dec.error ?? 'Failed to decode .hsp preset.' }, { status: 400 })
      doc = dec.document
    }
    if (!doc) return NextResponse.json({ ok: false, error: 'Missing preset document or hspString.' }, { status: 400 })

    let previousDoc: HspDocument | undefined
    if (body.previousDocument && typeof body.previousDocument === 'object' && !Array.isArray(body.previousDocument)) previousDoc = body.previousDocument as HspDocument
    else if (typeof body.previousHspString === 'string' && body.previousHspString.trim()) {
      const prevDec = decodeHspString(body.previousHspString)
      if (prevDec.ok && prevDec.document) previousDoc = prevDec.document
    }
    const previousValues = body.previousValues && typeof body.previousValues === 'object' && !Array.isArray(body.previousValues) ? (body.previousValues as Record<string, number>) : undefined

    const rawBindings = Array.isArray(body.bindings) ? body.bindings : []
    if (rawBindings.length > MAX_BINDINGS) {
      return NextResponse.json({ ok: false, error: `Too many OSC bindings (${rawBindings.length}; max ${MAX_BINDINGS}).` }, { status: 400 })
    }
    const bindings: GpOscBinding[] = []
    rawBindings.forEach((raw, idx) => { const c = sanitizeGpOscBinding(raw, idx); if (c) bindings.push(c) })

    const compiled = compileGpOscPackets(doc, {
      bindings,
      mode,
      previousDoc,
      previousValues,
      sendTempo: body.sendTempo === true,
      variationIndex: typeof body.variationIndex === 'number' && Number.isInteger(body.variationIndex) && body.variationIndex >= 0 ? body.variationIndex : null,
    })

    if (compiled.buffers.length === 0) {
      const durationMs = Date.now() - startMs
      if (mode === 'diff' && compiled.unchangedCount > 0) {
        const logged = writeGpSyncDebugLog({ host, port, dryRun, mode, presetName: doc.meta?.name ?? null, batchSize, batchDelayMs, totalBindings: bindings.length, sentCount: 0, unchangedCount: compiled.unchangedCount, skippedCount: compiled.skippedCount, durationMs, ok: true, warnings: compiled.warnings, packets: [] })
        return NextResponse.json({ ok: true, dryRun, mode, host, port, sentCount: 0, unchangedCount: compiled.unchangedCount, skippedCount: compiled.skippedCount, durationMs, logFile: toRelLog(logged?.runFile ?? null), packets: [], ...(compiled.warnings.length > 0 ? { warnings: compiled.warnings } : {}) } as GpOscSyncResponse)
      }
      const errMsg = bindings.length === 0 ? 'No GP widget bindings configured. Click "Auto-Map", import JSON, or add a binding.' : 'No bindings matched blocks/parameters in this preset.'
      writeGpSyncDebugLog({ host, port, dryRun, mode, presetName: doc.meta?.name ?? null, batchSize, batchDelayMs, totalBindings: bindings.length, sentCount: 0, unchangedCount: compiled.unchangedCount, skippedCount: compiled.skippedCount, durationMs, ok: false, warnings: compiled.warnings, error: errMsg, packets: [] })
      return NextResponse.json({ ok: false, mode, host, port, sentCount: 0, unchangedCount: compiled.unchangedCount, skippedCount: compiled.skippedCount, packets: [], warnings: compiled.warnings, error: errMsg }, { status: 400 })
    }

    if (!dryRun) await sendOscBuffersUdp(host, port, compiled.buffers, { batchSize, batchDelayMs })
    const durationMs = Date.now() - startMs
    const logged = writeGpSyncDebugLog({ host, port, dryRun, mode, presetName: doc.meta?.name ?? null, batchSize, batchDelayMs, totalBindings: bindings.length, sentCount: compiled.packets.length, unchangedCount: compiled.unchangedCount, skippedCount: compiled.skippedCount, durationMs, ok: true, warnings: compiled.warnings, packets: compiled.packets })
    return NextResponse.json({ ok: true, dryRun, mode, host, port, sentCount: compiled.packets.length, unchangedCount: compiled.unchangedCount, skippedCount: compiled.skippedCount, durationMs, logFile: toRelLog(logged?.runFile ?? null), packets: compiled.packets, ...(compiled.warnings.length > 0 ? { warnings: compiled.warnings } : {}) } as GpOscSyncResponse)
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'Failed to push OSC parameters to Gig Performer' }, { status: 500 })
  }
}
