// [hx-gp-osc-v5-4]
import { execFile } from 'node:child_process'
import dgram from 'node:dgram'
import fs from 'node:fs'
import os from 'node:os'
import { promisify } from 'node:util'
import { NextResponse } from 'next/server'
import {
  DEFAULT_GP_OSC_PORT,
  DEFAULT_GP_OSC_REPLY_PORT,
  type GpOscStatusResponse,
} from '@/lib/gp-osc-types'
import { isAllowedGpOscHost, normalizeGpOscHost } from '@/lib/server/gp-osc'


export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const execFileAsync = promisify(execFile)
const GET_CURRENT_BPM_PACKET = Buffer.from('/GetCurrentBPM\0\0,\0\0\0', 'ascii')
const PROBE_TIMEOUT_MS = 350
const CACHE_TTL_MS = 1500
// [hx-bugfix-audit-v5-7u-s2]
const MAX_CACHED_PROBES = 64
const LSOF_BIN = fs.existsSync('/usr/sbin/lsof') ? '/usr/sbin/lsof' : 'lsof'

const inFlightProbes = new Map<string, Promise<GpOscStatusResponse>>()
const cachedProbes = new Map<string, { expiresAt: number; payload: GpOscStatusResponse }>()

function setBoundedCachedProbe(key: string, entry: { expiresAt: number; payload: GpOscStatusResponse }): void {
  const now = Date.now()
  for (const [k, v] of cachedProbes.entries()) {
    if (v.expiresAt <= now) cachedProbes.delete(k)
  }
  if (cachedProbes.has(key)) {
    cachedProbes.delete(key)
  } else if (cachedProbes.size >= MAX_CACHED_PROBES) {
    const oldest = cachedProbes.keys().next().value
    if (oldest !== undefined) cachedProbes.delete(oldest)
  }
  cachedProbes.set(key, entry)
}

function clampPort(raw: string | null, fallback: number): number {
  if (!raw) return fallback
  const n = Math.round(Number(raw))
  if (!Number.isFinite(n) || n < 1024 || n > 65535) return fallback
  return n
}

function sanitizeHost(raw: string | null): string {
  const trimmed = (raw ?? '').trim()
  if (!trimmed || !/^[A-Za-z0-9._:-]{1,128}$/.test(trimmed)) return '127.0.0.1'
  return trimmed
}

function isLocalHostTarget(host: string): boolean {
  const lower = host.toLowerCase()
  if (lower === '127.0.0.1' || lower === 'localhost' || lower === '::1' || lower === '0.0.0.0') {
    return true
  }
  const nets = os.networkInterfaces()
  for (const entries of Object.values(nets)) {
    if (!entries) continue
    for (const entry of entries) {
      if (entry.address === host) return true
    }
  }
  return false
}

function readOscString(buf: Buffer, start: number): { value: string; nextOffset: number } | null {
  if (start >= buf.length) return null
  const nul = buf.indexOf(0, start)
  if (nul === -1) return null
  const value = buf.toString('utf8', start, nul)
  const padded = Math.ceil((nul - start + 1) / 4) * 4
  return { value, nextOffset: start + padded }
}

function parseOscReply(rawBuf: Buffer): { address: string | null; bpm: number | null } {
  let msg = rawBuf
  // Unwrap single-message OSC #bundle if Gig Performer wraps the reply
  if (msg.length >= 20 && msg.subarray(0, 8).toString('ascii') === '#bundle\0') {
    const elemSize = msg.readInt32BE(16)
    if (elemSize > 0 && 20 + elemSize <= msg.length) {
      msg = msg.subarray(20, 20 + elemSize)
    }
  }

  const addrPart = readOscString(msg, 0)
  if (!addrPart) return { address: null, bpm: null }

  const tagsPart = readOscString(msg, addrPart.nextOffset)
  if (!tagsPart || !tagsPart.value.startsWith(',')) {
    return { address: addrPart.value, bpm: null }
  }

  let offset = tagsPart.nextOffset
  let rawBpm: number | null = null
  for (let i = 1; i < tagsPart.value.length; i += 1) {
    const tag = tagsPart.value[i]
    if (tag === 'f' && offset + 4 <= msg.length) {
      rawBpm = msg.readFloatBE(offset)
      break
    }
    if (tag === 'd' && offset + 8 <= msg.length) {
      rawBpm = msg.readDoubleBE(offset)
      break
    }
    if (tag === 'i' && offset + 4 <= msg.length) {
      rawBpm = msg.readInt32BE(offset)
      break
    }
    if (tag === 's') {
      const strPart = readOscString(msg, offset)
      if (!strPart) break
      const parsed = Number.parseFloat(strPart.value)
      if (Number.isFinite(parsed)) {
        rawBpm = parsed
        break
      }
      offset = strPart.nextOffset
      continue
    }
    break
  }

  const bpm =
    rawBpm !== null && Number.isFinite(rawBpm) && rawBpm >= 20 && rawBpm <= 300
      ? Math.round(rawBpm * 10) / 10
      : null

  return { address: addrPart.value, bpm }
}

interface TwoWayProbeResult {
  ok: boolean
  bpm: number | null
  latencyMs: number | null
  replyAddress: string | null
  replyPortBusy: boolean
}

function probeOscTwoWay(host: string, port: number, replyPort: number): Promise<TwoWayProbeResult> {
  return new Promise((resolve) => {
    const sock = dgram.createSocket({ type: 'udp4', reuseAddr: true })
    const sendHost = host.toLowerCase() === 'localhost' ? '127.0.0.1' : host
    let settled = false
    let startedAt = Date.now()
    let timer: ReturnType<typeof setTimeout> | null = null

    const finish = (result: TwoWayProbeResult) => {
      if (settled) return
      settled = true
      if (timer) clearTimeout(timer)
      try {
        sock.close()
      } catch {
        // ignore close errors
      }
      resolve(result)
    }

    sock.once('error', (err: NodeJS.ErrnoException) => {
      finish({
        ok: false,
        bpm: null,
        latencyMs: null,
        replyAddress: null,
        replyPortBusy: err.code === 'EADDRINUSE',
      })
    })

    sock.on('message', (msg) => {
      const latencyMs = Math.max(1, Date.now() - startedAt)
      const parsed = parseOscReply(msg)
      finish({
        ok: true,
        bpm: parsed.bpm,
        latencyMs,
        replyAddress: parsed.address,
        replyPortBusy: false,
      })
    })

    sock.bind(replyPort, '0.0.0.0', () => {
      startedAt = Date.now()
      timer = setTimeout(() => {
        finish({
          ok: false,
          bpm: null,
          latencyMs: null,
          replyAddress: null,
          replyPortBusy: false,
        })
      }, PROBE_TIMEOUT_MS)

      sock.send(GET_CURRENT_BPM_PACKET, port, sendHost, (sendErr) => {
        if (sendErr) {
          finish({
            ok: false,
            bpm: null,
            latencyMs: null,
            replyAddress: null,
            replyPortBusy: false,
          })
        }
      })
    })
  })
}

async function checkLocalGpUdpListener(port: number): Promise<boolean> {
  try {
    const { stdout } = await execFileAsync(LSOF_BIN, ['-nP', `-iUDP:${port}`], {
      timeout: 1000,
    })
    const lines = stdout
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
    if (lines.length <= 1) return false
    const dataLines = lines.slice(1)
    if (dataLines.some((line) => /gigperfor/i.test(line))) return true
    return dataLines.some((line) => line.includes(`:${port}`))
  } catch {
    return false
  }
}

async function runGpStatusProbe(
  host: string,
  port: number,
  replyPort: number,
): Promise<GpOscStatusResponse> {
  const checkedAt = new Date().toISOString()
  const twoWay = await probeOscTwoWay(host, port, replyPort)

  if (twoWay.ok) {
    const bpmText = twoWay.bpm !== null ? `${twoWay.bpm} BPM, ` : ''
    return {
      state: 'connected',
      host,
      port,
      replyPort,
      bpm: twoWay.bpm,
      latencyMs: twoWay.latencyMs,
      replyAddress: twoWay.replyAddress,
      detail: `2-way OSC reply (${bpmText}${twoWay.latencyMs ?? 1} ms)`,
      checkedAt,
    }
  }

  if (isLocalHostTarget(host)) {
    const listening = await checkLocalGpUdpListener(port)
    if (listening) {
      return {
        state: 'listening',
        host,
        port,
        replyPort,
        bpm: null,
        latencyMs: null,
        replyAddress: null,
        detail: twoWay.replyPortBusy
          ? `GP listening on UDP :${port} (reply port :${replyPort} busy)`
          : `GP listening on UDP :${port} (no 2-way reply on :${replyPort})`,
        checkedAt,
      }
    }
  }

  return {
    state: 'offline',
    host,
    port,
    replyPort,
    bpm: null,
    latencyMs: null,
    replyAddress: null,
    detail: twoWay.replyPortBusy
      ? `Reply port :${replyPort} busy and no local GP listener on UDP :${port}`
      : `No OSC reply on :${replyPort} and no GP listener on UDP :${port}`,
    checkedAt,
  }
}

export async function GET(request: Request): Promise<NextResponse<GpOscStatusResponse>> {
  const url = new URL(request.url)
  const rawHostParam = (url.searchParams.get('host') ?? '').trim()
  const port = clampPort(url.searchParams.get('port'), DEFAULT_GP_OSC_PORT)
  const replyPort = clampPort(url.searchParams.get('replyPort'), DEFAULT_GP_OSC_REPLY_PORT)
  // [hx-bugfix-audit-v5-7u-s2]
  if (rawHostParam && !isAllowedGpOscHost(rawHostParam)) {
    return NextResponse.json(
      {
        state: 'offline',
        host: rawHostParam.slice(0, 128),
        port,
        replyPort,
        bpm: null,
        latencyMs: null,
        replyAddress: null,
        detail: 'Blocked OSC host (only localhost/127.0.0.1 or private RFC1918 LAN IPv4 allowed)',
        checkedAt: new Date().toISOString(),
      },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    )
  }
  const host = rawHostParam ? normalizeGpOscHost(rawHostParam) : sanitizeHost(rawHostParam)
  const force = url.searchParams.get('force') === '1'
  const key = `${host}:${port}:${replyPort}`

  const now = Date.now()
  if (!force) {
    const cached = cachedProbes.get(key)
    if (cached && cached.expiresAt > now) {
      return NextResponse.json(cached.payload, {
        headers: { 'Cache-Control': 'no-store' },
      })
    }
  }

  let pending = inFlightProbes.get(key)
  if (!pending) {
    pending = runGpStatusProbe(host, port, replyPort).finally(() => {
      inFlightProbes.delete(key)
    })
    inFlightProbes.set(key, pending)
  }

  const payload = await pending
  setBoundedCachedProbe(key, { expiresAt: Date.now() + CACHE_TTL_MS, payload })

  return NextResponse.json(payload, {
    headers: { 'Cache-Control': 'no-store' },
  })
}
