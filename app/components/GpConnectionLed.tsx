// [hx-gp-osc-v5-4]
'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  DEFAULT_GP_OSC_PORT,
  DEFAULT_GP_OSC_REPLY_PORT,
  type GpOscStatusResponse,
} from '@/lib/gp-osc-types'

export const GP_OSC_LED_TARGET_STORAGE_KEY = 'hx_gp_osc_led_target'
export const GP_OSC_SETTINGS_UPDATED_EVENT = 'hx-gp-osc-settings-updated'

export interface GpConnectionLedProps {
  host?: string
  port?: number
  replyPort?: number
  pollIntervalMs?: number
  compact?: boolean
  className?: string
}

interface StoredTarget {
  host: string
  port: number
}

function readStoredGpTarget(): StoredTarget {
  if (typeof window === 'undefined') {
    return { host: '127.0.0.1', port: DEFAULT_GP_OSC_PORT }
  }
  try {
    const raw = window.localStorage.getItem(GP_OSC_LED_TARGET_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredTarget>
      const host =
        typeof parsed.host === 'string' && parsed.host.trim() ? parsed.host.trim() : '127.0.0.1'
      const port =
        typeof parsed.port === 'number' && parsed.port >= 1024 && parsed.port <= 65535
          ? Math.round(parsed.port)
          : DEFAULT_GP_OSC_PORT
      return { host, port }
    }
  } catch {
    // ignore storage read errors
  }
  return { host: '127.0.0.1', port: DEFAULT_GP_OSC_PORT }
}

export default function GpConnectionLed({
  host,
  port,
  replyPort = DEFAULT_GP_OSC_REPLY_PORT,
  pollIntervalMs = 4000,
  compact = false,
  className = '',
}: GpConnectionLedProps) {
  const [storedTarget, setStoredTarget] = useState<StoredTarget>({
    host: '127.0.0.1',
    port: DEFAULT_GP_OSC_PORT,
  })
  const [status, setStatus] = useState<GpOscStatusResponse | null>(null)
  const [checking, setChecking] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const effectiveHost = (host ?? storedTarget.host).trim() || '127.0.0.1'
  const effectivePort =
    typeof port === 'number' && port >= 1024 && port <= 65535
      ? Math.round(port)
      : storedTarget.port

  useEffect(() => {
    if (host !== undefined && port !== undefined) return
    setStoredTarget(readStoredGpTarget())

    const onCustomUpdate = (event: Event) => {
      const custom = event as CustomEvent<Partial<StoredTarget>>
      const nextHost =
        typeof custom.detail?.host === 'string' && custom.detail.host.trim()
          ? custom.detail.host.trim()
          : readStoredGpTarget().host
      const nextPort =
        typeof custom.detail?.port === 'number' &&
        custom.detail.port >= 1024 &&
        custom.detail.port <= 65535
          ? Math.round(custom.detail.port)
          : readStoredGpTarget().port
      setStoredTarget({ host: nextHost, port: nextPort })
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key === GP_OSC_LED_TARGET_STORAGE_KEY) {
        setStoredTarget(readStoredGpTarget())
      }
    }

    window.addEventListener(GP_OSC_SETTINGS_UPDATED_EVENT, onCustomUpdate)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(GP_OSC_SETTINGS_UPDATED_EVENT, onCustomUpdate)
      window.removeEventListener('storage', onStorage)
    }
  }, [host, port])

  const runProbe = useCallback(
    async (force = false) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      if (force) setChecking(true)
      try {
        const params = new URLSearchParams({
          host: effectiveHost,
          port: String(effectivePort),
          replyPort: String(replyPort),
        })
        if (force) params.set('force', '1')
        const res = await fetch(`/api/gp-status?${params.toString()}`, {
          cache: 'no-store',
          signal: controller.signal,
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = (await res.json()) as GpOscStatusResponse
        setStatus(data)
      } catch (err) {
        if ((err as Error).name === 'AbortError') return
        setStatus({
          state: 'offline',
          host: effectiveHost,
          port: effectivePort,
          replyPort,
          bpm: null,
          latencyMs: null,
          replyAddress: null,
          detail: 'Could not reach /api/gp-status',
          checkedAt: new Date().toISOString(),
        })
      } finally {
        setChecking(false)
      }
    },
    [effectiveHost, effectivePort, replyPort],
  )

  useEffect(() => {
    void runProbe(false)
    const intervalId = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return
      void runProbe(false)
    }, Math.max(2000, pollIntervalMs))

    const onVisible = () => {
      if (!document.hidden) void runProbe(false)
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', onVisible)
      abortRef.current?.abort()
    }
  }, [pollIntervalMs, runProbe])

  const state = status?.state ?? 'checking'
  const bpmLabel = status?.bpm !== null && status?.bpm !== undefined ? `${status.bpm} BPM` : null

  const dotClass =
    state === 'connected'
      ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
      : state === 'listening'
        ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]'
        : state === 'offline'
          ? 'bg-rose-500/85 shadow-[0_0_6px_rgba(244,63,94,0.55)]'
          : 'bg-slate-400 animate-pulse'

  const pillClass =
    state === 'connected'
      ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/15'
      : state === 'listening'
        ? 'border-amber-400/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/15'
        : state === 'offline'
          ? 'border-rose-400/25 bg-rose-500/10 text-rose-200/90 hover:bg-rose-500/15'
          : 'border-white/10 bg-surface-2 text-fg-3'

  const textLabel =
    state === 'connected'
      ? compact
        ? bpmLabel
          ? `GP · ${bpmLabel}`
          : 'GP Live'
        : bpmLabel
          ? `GP Connected · ${bpmLabel}`
          : 'GP Connected'
      : state === 'listening'
        ? compact
          ? 'GP 1-Way'
          : 'GP Listening (1-way)'
        : state === 'offline'
          ? 'GP Offline'
          : compact
            ? 'GP…'
            : 'Checking GP…'

  const tooltip = status
    ? `Gig Performer OSC (${status.host}:${status.port}, reply :${status.replyPort}) — ${status.detail}. Click to re-check.`
    : `Checking Gig Performer OSC (${effectiveHost}:${effectivePort}, reply :${replyPort})…`

  return (
    <button
      type="button"
      onClick={() => void runProbe(true)}
      title={tooltip}
      aria-label={tooltip}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] leading-tight transition-colors ${pillClass} ${className}`.trim()}
    >
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${dotClass} ${checking ? 'animate-ping' : ''}`.trim()}
      />
      <span className="whitespace-nowrap">{textLabel}</span>
    </button>
  )
}
