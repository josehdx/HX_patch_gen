// [hx-gp-osc-verify-v5-8a-s1]
// [hx-gp-osc-v5-1]
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import { decodeHspString } from '@/lib/server/hsp-decoder'
import type { HspDocument } from '@/lib/server/helix-schema'
import { writeGpSyncDebugLog } from '@/lib/server/debug-logger'
import {
  compileGpOscPackets,
  encodeOscMessage,
  isAllowedGpOscHost,
  normalizeGpOscHost,
  sanitizeOscHandle,
  sendOscBuffersUdp,
  verifyGpOscTargetsTwoWay,
  type CompiledGpOscTarget,
  computeGpTopologyFingerprintFromDocument,
} from '@/lib/server/gp-osc'
// [hx-gp-osc-v5-3-port54344]
import {
  clampGpBatchDelayMs,
  clampGpBatchSize,
  DEFAULT_GP_OSC_PORT,
  DEFAULT_GP_OSC_REPLY_PORT,
  GP_OSC_MAX_BINDINGS,
  sanitizeGpOscBinding,
  type GpOscBinding,
  type GpOscPushMode,
  type GpOscSyncResponse,
  type GpOscVerificationReport,
  compareGpTopologyFingerprints,
  sanitizeGpTopologyFingerprint,
} from '@/lib/gp-osc-types'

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
    const rawReplyPort =
      typeof body.replyPort === 'number' ? body.replyPort : Number(body.replyPort ?? DEFAULT_GP_OSC_REPLY_PORT)
    const replyPort =
      Number.isInteger(rawReplyPort) && rawReplyPort >= 1024 && rawReplyPort <= 65535
        ? rawReplyPort
        : DEFAULT_GP_OSC_REPLY_PORT

    if (!isAllowedGpOscHost(rawHost)) {
      return NextResponse.json(
        { ok: false, error: `Blocked OSC host "${rawHost}". Use 127.0.0.1, localhost, or a private LAN IPv4 address.` },
        { status: 400 }
      )
    }
    if (!Number.isInteger(port) || port < 1024 || port > 65535) {
      return NextResponse.json({ ok: false, error: 'OSC UDP port must be 1024..65535.' }, { status: 400 })
    }

    const host = normalizeGpOscHost(rawHost)
    const dryRun = body.dryRun === true
    const compareOnly = body.compareOnly === true
    const verifyDelivery = compareOnly || body.verifyDelivery === true
    const mode: GpOscPushMode = compareOnly ? 'full' : body.mode === 'diff' ? 'diff' : 'full'
    const batchSize = clampGpBatchSize(body.batchSize)
    const batchDelayMs = clampGpBatchDelayMs(body.batchDelayMs)

    if (typeof body.testHandle === 'string' && body.testHandle.trim()) {
      const cleanHandle = sanitizeOscHandle(body.testHandle)
      if (!cleanHandle) return NextResponse.json({ ok: false, error: 'Invalid test OSC handle.' }, { status: 400 })
      const rawTestVal = typeof body.testValue === 'number' ? body.testValue : 0.75
      const clampedVal = Math.min(1, Math.max(0, Number.isFinite(rawTestVal) ? rawTestVal : 0.75))
      const addr = cleanHandle.includes('/') ? `/${cleanHandle}` : `/${cleanHandle}/SetValue`
      if (!dryRun && !compareOnly) {
        await sendOscBuffersUdp(host, port, [encodeOscMessage(addr, [{ type: 'f', value: clampedVal }])])
      }
      let verification: GpOscVerificationReport | undefined
      if (!dryRun && verifyDelivery) {
        verification = await verifyGpOscTargetsTwoWay({
          host,
          port,
          replyPort,
          compareOnly,
          targets: [
            {
              oscHandle: cleanHandle,
              addr,
              unitValue: clampedVal,
              rawValue: clampedVal,
              source: 'Widget Ping Test',
            },
          ],
          skippedBindings: [],
        })
      }
      const packets = [{ address: addr, argType: 'f' as const, value: clampedVal, rawValue: clampedVal, source: 'Widget Ping Test' }]
      const durationMs = Date.now() - startMs
      const logged = writeGpSyncDebugLog({
        host,
        port,
        replyPort,
        dryRun,
        compareOnly,
        verifyDelivery,
        mode: 'ping',
        presetName: null,
        batchSize: 1,
        batchDelayMs: 0,
        totalBindings: 1,
        sentCount: compareOnly ? 0 : 1,
        unchangedCount: 0,
        skippedCount: 0,
        verification: (verification as unknown as Record<string, unknown>) ?? null,
        durationMs,
        ok: true,
        packets,
      })
      return NextResponse.json({
        ok: true,
        dryRun,
        compareOnly,
        mode: 'full',
        host,
        port,
        sentCount: compareOnly ? 0 : 1,
        unchangedCount: 0,
        skippedCount: 0,
        ...(verification ? { verification } : {}),
        durationMs,
        logFile: toRelLog(logged?.runFile ?? null),
        packets,
      } as GpOscSyncResponse)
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

    // [hx-gp-osc-lock-parity-v5-8c-s1]
    const presetTempoNum = Number(doc.preset?.params?.tempo)
    const presetBpm = Number.isFinite(presetTempoNum) && presetTempoNum >= 20 && presetTempoNum <= 300 ? presetTempoNum : null
    const lockStructure = body.lockStructure === true
    const currentTopology = computeGpTopologyFingerprintFromDocument(doc)
    const lockedTopologyBaseline = sanitizeGpTopologyFingerprint(body.lockedTopologyBaseline)
    const topologyComparison = lockedTopologyBaseline
      ? compareGpTopologyFingerprints(lockedTopologyBaseline, currentTopology)
      : null

    if (compiled.buffers.length === 0 && !compareOnly) {
      if (mode === 'diff' && compiled.unchangedCount > 0) {
        let verification: GpOscVerificationReport | undefined
        if (!dryRun && verifyDelivery && compiled.resolvedTargets.length > 0) {
          verification = await verifyGpOscTargetsTwoWay({
            host,
            port,
            replyPort,
            compareOnly: true,
            presetBpm,
            // [hx-gp-osc-bpm-clean-v5-8b]
            enforceBpmParity: body.sendTempo === true,
            currentTopology,
            lockedTopologyBaseline,
            targets: compiled.resolvedTargets,
            skippedBindings: compiled.skippedBindings,
          })
        }
        const durationMs = Date.now() - startMs
        const logged = writeGpSyncDebugLog({
          host,
          port,
          replyPort,
          dryRun,
          compareOnly: false,
          verifyDelivery,
          mode,
          presetName: doc.meta?.name ?? null,
          batchSize,
          batchDelayMs,
          totalBindings: bindings.length,
          sentCount: 0,
          unchangedCount: compiled.unchangedCount,
          skippedCount: compiled.skippedCount,
          skippedBindings: compiled.skippedBindings as unknown as Array<Record<string, unknown>>,
          lockStructure,
          topologyFingerprint: currentTopology as unknown as Record<string, unknown>,
          topologyComparison: (topologyComparison as unknown as Record<string, unknown>) ?? null,
          verification: (verification as unknown as Record<string, unknown>) ?? null,
          durationMs,
          ok: true,
          warnings: compiled.warnings,
          packets: [],
        })
        return NextResponse.json({
          ok: true,
          dryRun,
          mode,
          host,
          port,
          sentCount: 0,
          unchangedCount: compiled.unchangedCount,
          skippedCount: compiled.skippedCount,
          skippedBindings: compiled.skippedBindings,
          ...(verification ? { verification } : {}),
          topologyFingerprint: currentTopology,
          ...(topologyComparison ? { topologyComparison } : {}),
          durationMs,
          logFile: toRelLog(logged?.runFile ?? null),
          packets: [],
          ...(compiled.warnings.length > 0 ? { warnings: compiled.warnings } : {}),
        } as GpOscSyncResponse)
      }
      const durationMs = Date.now() - startMs
      const errMsg = bindings.length === 0 ? 'No GP widget bindings configured. Click "Auto-Map", "Extract .hsp Map", or import JSON.' : 'No bindings matched blocks/parameters in this preset.'
      writeGpSyncDebugLog({
        host,
        port,
        replyPort,
        dryRun,
        compareOnly: false,
        verifyDelivery,
        mode,
        presetName: doc.meta?.name ?? null,
        batchSize,
        batchDelayMs,
        totalBindings: bindings.length,
        sentCount: 0,
        unchangedCount: compiled.unchangedCount,
        skippedCount: compiled.skippedCount,
        skippedBindings: compiled.skippedBindings as unknown as Array<Record<string, unknown>>,
        durationMs,
        ok: false,
        warnings: compiled.warnings,
        error: errMsg,
        packets: [],
      })
      return NextResponse.json({
        ok: false,
        mode,
        host,
        port,
        sentCount: 0,
        unchangedCount: compiled.unchangedCount,
        skippedCount: compiled.skippedCount,
        skippedBindings: compiled.skippedBindings,
        packets: [],
        warnings: compiled.warnings,
        error: errMsg,
      }, { status: 400 })
    }

    if (compareOnly && compiled.resolvedTargets.length === 0 && bindings.length === 0) {
      return NextResponse.json(
        { ok: false, error: 'No GP widget bindings configured to compare. Click "Extract .hsp Map" or "Auto-Map" first.' },
        { status: 400 }
      )
    }

    if (!dryRun && !compareOnly) {
      await sendOscBuffersUdp(host, port, compiled.buffers, { batchSize, batchDelayMs })
    }

    let verification: GpOscVerificationReport | undefined
    if (!dryRun && verifyDelivery) {
      const sentAddrSet = new Set(compiled.packets.map((p) => p.address))
      const targetsToVerify: CompiledGpOscTarget[] =
        compareOnly || mode === 'full'
          ? compiled.resolvedTargets
          : compiled.resolvedTargets.filter((t) => sentAddrSet.has(t.addr))

      verification = await verifyGpOscTargetsTwoWay({
        host,
        port,
        replyPort,
        compareOnly,
        presetBpm,
            // [hx-gp-osc-bpm-clean-v5-8b]
            enforceBpmParity: body.sendTempo === true,
        currentTopology,
        lockedTopologyBaseline,
        targets: targetsToVerify,
        skippedBindings: compiled.skippedBindings,
      })
    }

    const sentCount = compareOnly ? 0 : compiled.packets.length
    const combinedWarnings = [...compiled.warnings]
    if (
      verification &&
      (compareOnly ? !verification.parityExactMatch : verification.state !== 'all_verified')
    ) {
      combinedWarnings.unshift(verification.summaryMessage)
    }

    const durationMs = Date.now() - startMs
    const logged = writeGpSyncDebugLog({
      host,
      port,
      replyPort,
      dryRun,
      compareOnly,
      verifyDelivery,
      mode: compareOnly ? 'compare' : mode,
      presetName: doc.meta?.name ?? null,
      batchSize,
      batchDelayMs,
      totalBindings: bindings.length,
      sentCount,
      unchangedCount: compiled.unchangedCount,
      skippedCount: compiled.skippedCount,
      skippedBindings: compiled.skippedBindings as unknown as Array<Record<string, unknown>>,
      lockStructure,
      topologyFingerprint: currentTopology as unknown as Record<string, unknown>,
      topologyComparison: (topologyComparison as unknown as Record<string, unknown>) ?? null,
      verification: (verification as unknown as Record<string, unknown>) ?? null,
      durationMs,
      ok: true,
      warnings: combinedWarnings,
      packets: compareOnly ? [] : compiled.packets,
    })

    return NextResponse.json({
      ok: true,
      dryRun,
      compareOnly,
      mode,
      host,
      port,
      sentCount,
      unchangedCount: compiled.unchangedCount,
      skippedCount: compiled.skippedCount,
      skippedBindings: compiled.skippedBindings,
      ...(verification ? { verification } : {}),
      topologyFingerprint: currentTopology,
      ...(topologyComparison ? { topologyComparison } : {}),
      durationMs,
      logFile: toRelLog(logged?.runFile ?? null),
      packets: compareOnly ? [] : compiled.packets,
      ...(combinedWarnings.length > 0 ? { warnings: combinedWarnings } : {}),
    } as GpOscSyncResponse)
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to push OSC parameters to Gig Performer' },
      { status: 500 }
    )
  }
}
