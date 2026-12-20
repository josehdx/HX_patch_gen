// [hx-gp-osc-lock-parity-v5-8c-s2]
// [hx-gp-osc-bpm-clean-v5-8b]
// [hx-gp-osc-verify-v5-8a-s2]
// [hx-gp-osc-v5-5c]
// [hx-gp-osc-v5-1]
// [hx-gp-osc-v5-4]
// [hx-gp-osc-v5-3]
// [hx-gp-osc-v5-3-port54344]
// [hx-gp-osc-v5-2]
'use client'

import { type ChangeEvent, useEffect, useMemo, useRef, useState } from 'react'
import GpConnectionLed, {
  GP_OSC_LED_TARGET_STORAGE_KEY,
  GP_OSC_SETTINGS_UPDATED_EVENT,
} from './GpConnectionLed'
import type { DecodedPresetSummary } from '@/lib/types'
import {
  auditGpBindingsAgainstPresetSummary,
  buildGpOscBindingProfileJson,
  clampGpBatchDelayMs,
  clampGpBatchSize,
  DEFAULT_GP_OSC_PORT,
  DEFAULT_GP_OSC_REPLY_PORT,
  GP_OSC_MAX_BINDINGS,
  parseGpOscBindingProfileJson,
  type GpOscBinding,
  type GpOscCurve,
  type GpOscPushMode,
  type GpOscSettings,
  type GpOscSkippedBindingDetail,
  type GpOscSyncResponse,
  type GpOscVerifyItem,
  type GpPresetTopologyFingerprint,
  type GpTopologyComparisonResult,
} from '@/lib/gp-osc-types'

export interface GpOscStatus {
  state: 'idle' | 'sending' | 'ok' | 'warn' | 'error'
  message?: string
  result?: GpOscSyncResponse
}

type ReportFilterTab =
  | 'all'
  | 'issues'
  | 'verified'
  | 'value_mismatch'
  | 'caption_mismatch'
  | 'rejected_missing_widget'
  | 'unacknowledged'
  | 'skipped_hsp'

interface GpOscDrawerProps {
  summary: DecodedPresetSummary
  lockStructure: boolean
  hasDiffBaseline: boolean
  lockedTopologyBaseline?: GpPresetTopologyFingerprint | null
  liveTopologyComparison?: GpTopologyComparisonResult | null
  settings: GpOscSettings
  status: GpOscStatus
  onUpdateSettings: (next: GpOscSettings) => void
  onAutoMap: () => void
  onExtractFromHsp: () => void
  onSyncLockedBaseline?: () => void
  onImportNotice: (status: GpOscStatus) => void
  onPing: (oscHandle: string) => void
  onPush: (dryRun: boolean, modeOverride?: GpOscPushMode) => void
  onCompareParity?: () => void
}

export default function GpOscDrawer({
  summary,
  lockStructure,
  hasDiffBaseline,
  lockedTopologyBaseline,
  liveTopologyComparison,
  settings,
  status,
  onUpdateSettings,
  onAutoMap,
  onExtractFromHsp,
  onSyncLockedBaseline,
  onImportNotice,
  onPing,
  onPush,
  onCompareParity,
}: GpOscDrawerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [filterText, setFilterText] = useState('')
  const [portDraft, setPortDraft] = useState<string>(() => String(settings.port))
  const effectiveReplyPort = settings.replyPort ?? DEFAULT_GP_OSC_REPLY_PORT
  const verifyEnabled = settings.verifyDelivery !== false
  const [replyPortDraft, setReplyPortDraft] = useState<string>(() => String(effectiveReplyPort))
  const [reportTab, setReportTab] = useState<ReportFilterTab>('all')
  const [showSentPackets, setShowSentPackets] = useState(false)

  useEffect(() => {
    setPortDraft(String(settings.port))
  }, [settings.port])

  useEffect(() => {
    setReplyPortDraft(String(settings.replyPort ?? DEFAULT_GP_OSC_REPLY_PORT))
  }, [settings.replyPort])

  useEffect(() => {
    const ver = status.result?.verification
    const skippedLen = status.result?.skippedBindings?.length ?? status.result?.skippedCount ?? 0
    if (ver) {
      const hasParamOrPosIssue =
        ver.mismatchCount > 0 ||
        (ver.captionMismatchCount ?? 0) > 0 ||
        ver.rejectedMissingWidgetCount > 0 ||
        ver.unacknowledgedCount > 0 ||
        ver.presetSkippedCount > 0 ||
        !ver.gpReachable
      setReportTab(hasParamOrPosIssue ? 'issues' : 'all')
    } else if (skippedLen > 0) {
      setReportTab('skipped_hsp')
    }
  }, [status.result])

  useEffect(() => {
    try {
      window.localStorage.setItem(
        GP_OSC_LED_TARGET_STORAGE_KEY,
        JSON.stringify({
          host: settings.host,
          port: settings.port,
          replyPort: settings.replyPort ?? DEFAULT_GP_OSC_REPLY_PORT,
        }),
      )
      window.dispatchEvent(
        new CustomEvent(GP_OSC_SETTINGS_UPDATED_EVENT, {
          detail: {
            host: settings.host,
            port: settings.port,
            replyPort: settings.replyPort ?? DEFAULT_GP_OSC_REPLY_PORT,
          },
        }),
      )
    } catch {
      // ignore localStorage errors
    }
  }, [settings.host, settings.port, settings.replyPort])

  const commitPortDraft = (rawDraft: string) => {
    const parsed = Math.round(Number(rawDraft))
    const validPort =
      Number.isFinite(parsed) && parsed >= 1024 && parsed <= 65535
        ? parsed
        : parsed > 65535
          ? 65535
          : parsed > 0 && parsed < 1024
            ? 1024
            : settings.port || DEFAULT_GP_OSC_PORT
    setPortDraft(String(validPort))
    if (validPort !== settings.port) {
      onUpdateSettings({ ...settings, port: validPort })
    }
  }

  const commitReplyPortDraft = (rawDraft: string) => {
    const parsed = Math.round(Number(rawDraft))
    const validReply =
      Number.isFinite(parsed) && parsed >= 1024 && parsed <= 65535
        ? parsed
        : parsed > 65535
          ? 65535
          : parsed > 0 && parsed < 1024
            ? 1024
            : settings.replyPort || DEFAULT_GP_OSC_REPLY_PORT
    setReplyPortDraft(String(validReply))
    if (validReply !== (settings.replyPort ?? DEFAULT_GP_OSC_REPLY_PORT)) {
      onUpdateSettings({ ...settings, replyPort: validReply })
    }
  }

  const mapAudit = useMemo(
    () => auditGpBindingsAgainstPresetSummary(summary, settings.bindings),
    [summary, settings.bindings]
  )

  const blockOptions = summary.flows.flatMap((f) =>
    f.blocks.map((b) => ({
      key: `${f.flowIndex}:${b.blockKey}`,
      flowIndex: f.flowIndex,
      blockKey: b.blockKey,
      label: `P${f.flowIndex + 1}${b.path === 0 ? 'A' : 'B'} ${f.flowIndex}:${b.blockKey} ${(b.slots[0]?.modelId ?? b.blockKey).replace(/^(?:Agoura|HD2|HX2|VIC|L6SPB|P35)_/, '')}`,
      slots: b.slots.map((s) => ({ modelId: s.modelId, params: Object.keys(s.params ?? {}) })),
    }))
  )

  const addBinding = () => {
    if (settings.bindings.length >= GP_OSC_MAX_BINDINGS) {
      onImportNotice({ state: 'error', message: `Maximum of ${GP_OSC_MAX_BINDINGS} bindings reached.` })
      return
    }
    const first = blockOptions[0]
    const n = settings.bindings.length + 1
    onUpdateSettings({
      ...settings,
      bindings: [
        ...settings.bindings,
        {
          id: `custom_${Date.now()}_${n}`,
          oscHandle: `HX_K${String(n).padStart(2, '0')}`,
          flowIndex: first?.flowIndex ?? 0,
          blockKey: first?.blockKey ?? 'b02',
          slotIndex: 0,
          kind: 'param',
          paramName: first?.slots[0]?.params[0] ?? 'Drive',
          curve: 'linear',
        },
      ],
    })
  }
  const patchBinding = (idx: number, patch: Partial<GpOscBinding>) =>
    onUpdateSettings({ ...settings, bindings: settings.bindings.map((b, i) => (i === idx ? { ...b, ...patch } : b)) })
  const removeBinding = (idx: number) =>
    onUpdateSettings({ ...settings, bindings: settings.bindings.filter((_, i) => i !== idx) })

  const handleExportJson = () => {
    const json = buildGpOscBindingProfileJson(settings, summary.name)
    const slug = (summary.name || 'gp_osc_bindings').replace(/[^A-Za-z0-9_-]+/g, '_').slice(0, 48)
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `gp-osc-map_${slug}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    onImportNotice({ state: 'ok', message: `Exported ${settings.bindings.length} bindings to JSON.` })
  }

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const parsed = parseGpOscBindingProfileJson(await file.text())
      if (!parsed.ok || !parsed.profile) {
        onImportNotice({ state: 'error', message: parsed.error ?? 'Failed to import JSON bindings.' })
        return
      }
      const p = parsed.profile
      onUpdateSettings({
        ...settings,
        ...(p.host ? { host: p.host } : {}),
        ...(typeof p.port === 'number' ? { port: p.port } : {}),
        ...(typeof p.replyPort === 'number' ? { replyPort: p.replyPort } : {}),
        ...(typeof p.verifyDelivery === 'boolean' ? { verifyDelivery: p.verifyDelivery } : {}),
        ...(typeof p.sendTempo === 'boolean' ? { sendTempo: p.sendTempo } : {}),
        ...(p.pushMode ? { pushMode: p.pushMode } : {}),
        ...(typeof p.batchSize === 'number' ? { batchSize: p.batchSize } : {}),
        ...(typeof p.batchDelayMs === 'number' ? { batchDelayMs: p.batchDelayMs } : {}),
        bindings: p.bindings,
      })
      onImportNotice({
        state: 'ok',
        message: `Imported ${p.bindings.length} bindings from "${file.name}"${parsed.droppedCount ? ` (${parsed.droppedCount} invalid skipped)` : ''}.`,
      })
    } catch {
      onImportNotice({ state: 'error', message: 'Failed to read JSON file.' })
    }
  }

  const q = filterText.trim().toLowerCase()
  const visibleRows = settings.bindings
    .map((b, idx) => ({ b, idx }))
    .filter(
      ({ b }) =>
        !q ||
        b.oscHandle.toLowerCase().includes(q) ||
        `${b.flowIndex}:${b.blockKey}`.toLowerCase().includes(q) ||
        (b.paramName ?? '').toLowerCase().includes(q)
    )

  const verReport = status.result?.verification
  const skippedList: GpOscSkippedBindingDetail[] =
    verReport?.skippedBindings ?? status.result?.skippedBindings ?? []
  const effectiveTopologyCmp =
    verReport?.topologyComparison ?? status.result?.topologyComparison ?? liveTopologyComparison ?? null

  type UnifiedReportRow =
    | { kind: 'verify'; item: GpOscVerifyItem }
    | { kind: 'skipped'; skip: GpOscSkippedBindingDetail }

  const unifiedRows: UnifiedReportRow[] = useMemo(() => {
    const rows: UnifiedReportRow[] = []
    const items = verReport?.items ?? []
    for (const item of items) {
      if (reportTab === 'all') rows.push({ kind: 'verify', item })
      else if (reportTab === 'issues' && item.status !== 'verified') rows.push({ kind: 'verify', item })
      else if (reportTab === item.status) rows.push({ kind: 'verify', item })
    }
    if (reportTab === 'all' || reportTab === 'issues' || reportTab === 'skipped_hsp') {
      for (const skip of skippedList) {
        rows.push({ kind: 'skipped', skip })
      }
    }
    return rows
  }, [verReport, skippedList, reportTab])

  const statusBoxClass =
    status.state === 'error'
      ? 'border-red-500/45 bg-red-500/10 text-red-200'
      : status.state === 'warn'
        ? 'border-amber-400/45 bg-amber-500/10 text-amber-100'
        : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'

  const renderStatusBadge = (st: GpOscVerifyItem['status'] | 'skipped_hsp') => {
    if (st === 'verified') {
      return <span className="rounded bg-emerald-500/25 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-200">VERIFIED</span>
    }
    if (st === 'value_mismatch') {
      return <span className="rounded bg-amber-500/25 px-1.5 py-0.5 text-[9px] font-semibold text-amber-200">MISMATCH</span>
    }
    if (st === 'caption_mismatch') {
      return <span className="rounded bg-rose-500/25 px-1.5 py-0.5 text-[9px] font-semibold text-rose-200">POS MISMATCH</span>
    }
    if (st === 'rejected_missing_widget') {
      return <span className="rounded bg-red-500/25 px-1.5 py-0.5 text-[9px] font-semibold text-red-200">MISSING IN GP</span>
    }
    if (st === 'unacknowledged') {
      return <span className="rounded bg-orange-500/25 px-1.5 py-0.5 text-[9px] font-semibold text-orange-200">NO REPLY</span>
    }
    return <span className="rounded bg-purple-500/25 px-1.5 py-0.5 text-[9px] font-semibold text-purple-200">SKIPPED (.HSP)</span>
  }

  const captionMismatchCount = verReport?.captionMismatchCount ?? 0
  const issueCount =
    (verReport
      ? verReport.mismatchCount +
        captionMismatchCount +
        verReport.rejectedMissingWidgetCount +
        verReport.unacknowledgedCount
      : 0) + skippedList.length

  const bpmMismatchEnforced = Boolean(verReport?.bpmEnforced && verReport?.bpmMatches === false)

  return (
    <div className="rounded-xl border border-emerald-500/30 bg-black/35 p-3.5 space-y-3 text-xs">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={(e) => void handleImportFile(e)}
        className="hidden"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-emerald-200">Gig Performer OSC Bridge</span>
          <GpConnectionLed host={settings.host} port={settings.port} />
          <span className="rounded-md border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-fg-2">
            {settings.bindings.length} / {GP_OSC_MAX_BINDINGS}
          </span>
          <span
            className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${
              lockStructure
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-400/40 bg-amber-500/10 text-amber-200'
            }`}
          >
            {lockStructure ? 'Lock Structure ON · Variation Sync Ready' : 'Tip: Enable Lock Structure to keep blocks aligned with GP'}
          </span>
          {lockStructure && lockedTopologyBaseline && (
            <span
              title={`Locked topology hash #${lockedTopologyBaseline.hash} (${lockedTopologyBaseline.blockCount} blocks from "${lockedTopologyBaseline.presetName}")`}
              className={`rounded-md border px-2 py-0.5 font-mono text-[10px] ${
                effectiveTopologyCmp && !effectiveTopologyCmp.matches
                  ? 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                  : 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
              }`}
            >
              {effectiveTopologyCmp && !effectiveTopologyCmp.matches
                ? `Topology DRIFT (${effectiveTopologyCmp.drifts.length})`
                : `Topology LOCKED #${lockedTopologyBaseline.hash.slice(0, 6)}`}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onExtractFromHsp}
            title="Read real MIDI CC (0..127) and Host Automation (Knob/Switch 1..16) assignments embedded in this .hsp"
            className="rounded-lg border border-sky-400/45 bg-sky-500/15 px-2 py-1 text-[11px] font-medium text-sky-200 hover:bg-sky-500/25"
          >
            Extract .hsp Map
          </button>
          <button
            type="button"
            onClick={onAutoMap}
            className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] text-fg-2 hover:text-fg"
          >
            Auto-Map
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] text-fg-2 hover:text-fg"
          >
            Import JSON
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            disabled={settings.bindings.length === 0}
            className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] text-fg-2 hover:text-fg disabled:opacity-40"
          >
            Export JSON
          </button>
          <button
            type="button"
            onClick={addBinding}
            className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] text-fg-2 hover:text-fg"
          >
            + Binding
          </button>
          {onCompareParity && (
            <button
              type="button"
              onClick={onCompareParity}
              disabled={status.state === 'sending'}
              title="Read live FX/amp/cab widget values from Gig Performer without changing anything, and verify mapped parameters & block positions match this .hsp preset"
              className="rounded-lg border border-indigo-400/50 bg-indigo-500/20 px-2.5 py-1 text-[11px] font-semibold text-indigo-100 hover:bg-indigo-500/30 disabled:opacity-50"
            >
              Check GP Parity
            </button>
          )}
          <button
            type="button"
            onClick={() => onPush(true)}
            disabled={status.state === 'sending'}
            className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] text-fg-2 hover:text-fg"
          >
            Dry Run
          </button>
          <button
            type="button"
            onClick={() => onPush(false, 'diff')}
            disabled={status.state === 'sending'}
            title={
              hasDiffBaseline
                ? 'Push only parameters changed since previous preset / last push'
                : 'No baseline yet — pushes full set and saves baseline'
            }
            className="rounded-lg border border-emerald-400/45 bg-emerald-600/80 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            Push Diff
          </button>
          <button
            type="button"
            onClick={() => onPush(false, 'full')}
            disabled={status.state === 'sending'}
            className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-600 disabled:opacity-50"
          >
            Push All
          </button>
        </div>
      </div>

      {/* Locked Topology Drift Banner */}
      {lockStructure && effectiveTopologyCmp && !effectiveTopologyCmp.matches && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-400/50 bg-rose-500/10 px-2.5 py-2 text-[11px] text-rose-100">
          <div className="space-y-0.5">
            <div className="font-semibold text-rose-200">
              Locked Block-Position Drift: {effectiveTopologyCmp.drifts.length} structural change(s) vs baseline #{effectiveTopologyCmp.baselineHash.slice(0, 6)}
            </div>
            <div className="text-[10px] text-rose-200/85">
              {effectiveTopologyCmp.drifts.slice(0, 3).map((d) => d.detail).join(' · ')}
            </div>
          </div>
          {onSyncLockedBaseline && (
            <button
              type="button"
              onClick={onSyncLockedBaseline}
              className="rounded border border-rose-300/50 bg-rose-500/20 px-2 py-1 text-[10px] font-semibold text-rose-100 hover:bg-rose-500/30 shrink-0"
            >
              Re-Lock to Current .hsp
            </button>
          )}
        </div>
      )}

      {/* Live Stale-Map Detector Banner */}
      {settings.bindings.length > 0 && mapAudit.mismatchedCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-400/45 bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-100">
          <div className="space-y-0.5">
            <div className="font-semibold text-amber-200">
              Binding Map Mismatch: {mapAudit.mismatchedCount} of {mapAudit.totalCount} OSC bindings do not exist in &ldquo;{summary.name}&rdquo;
            </div>
            <div className="text-[10px] text-amber-200/85">
              {mapAudit.matchedCount} matched · {mapAudit.mismatchedCount} missing block/param (e.g. {mapAudit.mismatchedHandles.slice(0, 5).join(', ')}
              {mapAudit.mismatchedHandles.length > 5 ? '…' : ''}). Re-extract from this .hsp if you switched presets.
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onExtractFromHsp}
              className="rounded border border-sky-400/50 bg-sky-500/20 px-2 py-1 text-[10px] font-semibold text-sky-100 hover:bg-sky-500/30"
            >
              Extract .hsp Map
            </button>
            <button
              type="button"
              onClick={onAutoMap}
              className="rounded border border-amber-300/45 bg-amber-500/20 px-2 py-1 text-[10px] font-semibold text-amber-100 hover:bg-amber-500/30"
            >
              Auto-Map Preset
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        <label className="space-y-1">
          <span className="text-[10px] text-fg-3">GP Host</span>
          <input
            type="text"
            value={settings.host}
            onChange={(e) => onUpdateSettings({ ...settings, host: e.target.value })}
            placeholder="127.0.0.1"
            className="w-full rounded-lg border border-white/10 bg-surface-2 px-2 py-1 font-mono text-xs text-fg focus:border-emerald-400 focus:outline-none"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[10px] text-fg-3">GP OSC Port</span>
          <input
            type="text"
            inputMode="numeric"
            maxLength={5}
            value={portDraft}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '').slice(0, 5)
              setPortDraft(digits)
              const n = Number(digits)
              if (Number.isInteger(n) && n >= 1024 && n <= 65535) {
                onUpdateSettings({ ...settings, port: n })
              }
            }}
            onBlur={() => commitPortDraft(portDraft)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                commitPortDraft(portDraft)
              }
            }}
            placeholder={String(DEFAULT_GP_OSC_PORT)}
            className="w-full rounded-lg border border-white/10 bg-surface-2 px-2 py-1 font-mono text-xs text-fg focus:border-emerald-400 focus:outline-none"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[10px] text-fg-3" title="Gig Performer Options -> OSC -> Remote client port (used for 2-way delivery & parity readback)">
            Reply Port
          </span>
          <input
            type="text"
            inputMode="numeric"
            maxLength={5}
            value={replyPortDraft}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '').slice(0, 5)
              setReplyPortDraft(digits)
              const n = Number(digits)
              if (Number.isInteger(n) && n >= 1024 && n <= 65535) {
                onUpdateSettings({ ...settings, replyPort: n })
              }
            }}
            onBlur={() => commitReplyPortDraft(replyPortDraft)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                commitReplyPortDraft(replyPortDraft)
              }
            }}
            placeholder={String(DEFAULT_GP_OSC_REPLY_PORT)}
            className="w-full rounded-lg border border-white/10 bg-surface-2 px-2 py-1 font-mono text-xs text-fg focus:border-emerald-400 focus:outline-none"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[10px] text-fg-3">Default Push Mode</span>
          <select
            value={settings.pushMode}
            onChange={(e) => onUpdateSettings({ ...settings, pushMode: e.target.value === 'full' ? 'full' : 'diff' })}
            className="w-full rounded-lg border border-white/10 bg-surface-2 px-2 py-1 text-xs text-fg focus:border-emerald-400 focus:outline-none"
          >
            <option value="diff">Diff Only (changed)</option>
            <option value="full">Full (all bindings)</option>
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-[10px] text-fg-3">Batch / Delay (ms)</span>
          <div className="grid grid-cols-2 gap-1">
            <input
              type="number"
              min={1}
              max={128}
              value={settings.batchSize}
              onChange={(e) => onUpdateSettings({ ...settings, batchSize: clampGpBatchSize(e.target.value) })}
              title="Packets per UDP burst"
              className="w-full rounded-lg border border-white/10 bg-surface-2 px-1.5 py-1 font-mono text-xs text-fg focus:border-emerald-400 focus:outline-none"
            />
            <input
              type="number"
              min={0}
              max={50}
              value={settings.batchDelayMs}
              onChange={(e) => onUpdateSettings({ ...settings, batchDelayMs: clampGpBatchDelayMs(e.target.value) })}
              title="Pause (ms) between bursts"
              className="w-full rounded-lg border border-white/10 bg-surface-2 px-1.5 py-1 font-mono text-xs text-fg focus:border-emerald-400 focus:outline-none"
            />
          </div>
        </label>
        <label className="space-y-1">
          <span className="text-[10px] text-fg-3">Variation (blank=cur)</span>
          <input
            type="number"
            min={0}
            max={127}
            value={settings.variationIndex ?? ''}
            onChange={(e) => {
              const v = e.target.value.trim()
              onUpdateSettings({ ...settings, variationIndex: v === '' ? null : Math.max(0, Math.round(Number(v) || 0)) })
            }}
            placeholder="Active"
            className="w-full rounded-lg border border-white/10 bg-surface-2 px-2 py-1 font-mono text-xs text-fg placeholder:text-fg-4 focus:border-emerald-400 focus:outline-none"
          />
        </label>
        <label
          className="flex items-end pb-1.5 gap-1.5 cursor-pointer select-none"
          title="When checked, pushes /SetBPM and enforces BPM matching during Check GP Parity. When unchecked, BPM is informational-only (still logged in gp_sync_latest.json)."
        >
          <input
            type="checkbox"
            checked={settings.sendTempo}
            onChange={(e) => onUpdateSettings({ ...settings, sendTempo: e.target.checked })}
            className="rounded border-white/20"
          />
          <span className="text-[11px] text-fg-2 truncate">/SetBPM ({summary.tempo})</span>
        </label>
        <label
          className="flex items-end pb-1.5 gap-1.5 cursor-pointer select-none"
          title={`Query /<handle>/GetValue and /<handle>/GetCaption on UDP :${effectiveReplyPort} after every push to detect rejected, mismatched, or shifted-slot widgets`}
        >
          <input
            type="checkbox"
            checked={verifyEnabled}
            onChange={(e) => onUpdateSettings({ ...settings, verifyDelivery: e.target.checked })}
            className="rounded border-white/20 accent-emerald-500"
          />
          <span className="text-[11px] text-emerald-200 truncate">2-Way Verify (:{effectiveReplyPort})</span>
        </label>
      </div>

      {settings.bindings.length > 12 && (
        <input
          type="text"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder={`Filter ${settings.bindings.length} bindings by OSC handle, block (0:b09), or param…`}
          className="w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-1 text-[11px] text-fg placeholder:text-fg-4 focus:border-emerald-400 focus:outline-none"
        />
      )}

      {settings.bindings.length === 0 ? (
        <div className="rounded-lg border border-dashed border-white/15 bg-black/20 p-3 text-[11px] text-fg-3">
          No GP widget bindings yet. Click <strong className="text-fg">Extract .hsp Map</strong> (for presets with embedded Host Automation / MIDI CCs), <strong className="text-fg">Import JSON</strong>, or <strong className="text-fg">Auto-Map</strong>.
        </div>
      ) : (
        <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
          {visibleRows.map(({ b, idx }) => {
            const blkOpt = blockOptions.find((o) => o.flowIndex === b.flowIndex && o.blockKey === b.blockKey)
            const slotCount = blkOpt?.slots.length ?? 1
            const activeSlotIdx = typeof b.slotIndex === 'number' && b.slotIndex >= 0 && b.slotIndex < slotCount ? b.slotIndex : 0
            return (
              <div
                key={b.id}
                className="grid grid-cols-12 items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px]"
              >
                <input
                  type="text"
                  value={b.oscHandle}
                  onChange={(e) => patchBinding(idx, { oscHandle: e.target.value })}
                  title="GP Widget OSC/GPScript Name"
                  className="col-span-2 rounded border border-white/10 bg-black/35 px-1.5 py-1 font-mono text-emerald-300 focus:border-emerald-400 focus:outline-none"
                />
                <select
                  value={`${b.flowIndex}:${b.blockKey}`}
                  onChange={(e) => {
                    const [fStr, bk] = e.target.value.split(':')
                    const fIdx = Number(fStr) || 0
                    const nextOpt = blockOptions.find((o) => o.flowIndex === fIdx && o.blockKey === bk)
                    const nextParams = nextOpt?.slots[0]?.params ?? []
                    patchBinding(idx, {
                      flowIndex: fIdx,
                      blockKey: bk,
                      slotIndex: 0,
                      ...(b.kind === 'param' && nextParams.length > 0 && !nextParams.includes(b.paramName ?? '')
                        ? { paramName: nextParams[0] }
                        : {}),
                    })
                  }}
                  className="col-span-3 rounded border border-white/10 bg-black/35 px-1 py-1 text-fg focus:outline-none"
                >
                  {!blkOpt && (
                    <option value={`${b.flowIndex}:${b.blockKey}`}>
                      {b.flowIndex}:{b.blockKey} (missing)
                    </option>
                  )}
                  {blockOptions.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <select
                  value={activeSlotIdx}
                  disabled={slotCount <= 1 || b.kind === 'bypass'}
                  onChange={(e) => patchBinding(idx, { slotIndex: Number(e.target.value) || 0 })}
                  title="Dual-Cab Slot Index (S1=slot 0, S2=slot 1)"
                  className="col-span-1 rounded border border-white/10 bg-black/35 px-1 py-1 font-mono text-fg-2 disabled:opacity-35 focus:outline-none"
                >
                  <option value={0}>S1</option>
                  {slotCount > 1 && <option value={1}>S2</option>}
                </select>
                <select
                  value={b.kind}
                  onChange={(e) =>
                    patchBinding(idx, {
                      kind: e.target.value === 'bypass' ? 'bypass' : 'param',
                      curve: e.target.value === 'bypass' ? 'toggle' : 'linear',
                    })
                  }
                  className="col-span-1 rounded border border-white/10 bg-black/35 px-1 py-1 text-fg focus:outline-none"
                >
                  <option value="param">Prm</option>
                  <option value="bypass">Byp</option>
                </select>
                {b.kind === 'param' ? (
                  <input
                    type="text"
                    value={b.paramName ?? ''}
                    onChange={(e) => patchBinding(idx, { paramName: e.target.value })}
                    placeholder="Drive"
                    className="col-span-2 rounded border border-white/10 bg-black/35 px-1.5 py-1 font-mono text-fg focus:outline-none"
                  />
                ) : (
                  <span className="col-span-2 text-center font-mono text-[10px] text-fg-3">@enabled</span>
                )}
                <select
                  value={b.curve ?? (b.kind === 'bypass' ? 'toggle' : 'linear')}
                  onChange={(e) => patchBinding(idx, { curve: e.target.value as GpOscCurve })}
                  title="Scaling curve"
                  className="col-span-1 rounded border border-white/10 bg-black/35 px-1 py-1 text-[10px] text-fg-2 focus:outline-none"
                >
                  <option value="linear">Lin</option>
                  <option value="log">Log</option>
                  <option value="toggle">Tog</option>
                </select>
                <div className="col-span-2 flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => patchBinding(idx, { invert: !b.invert })}
                    title="Invert 0..1 output"
                    className={`rounded border px-1 py-0.5 text-[10px] ${
                      b.invert
                        ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                        : 'border-white/10 text-fg-4 hover:text-fg'
                    }`}
                  >
                    Inv
                  </button>
                  <button
                    type="button"
                    onClick={() => onPing(b.oscHandle)}
                    className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] text-emerald-300 hover:bg-emerald-500/20"
                  >
                    Ping
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBinding(idx)}
                    className="rounded border border-white/10 px-1 py-0.5 text-[10px] text-fg-4 hover:text-red-300"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Status & Full Two-Way Delivery / Rejection / Parity Report */}
      {status.message && (
        <div className={`rounded-lg border px-3 py-2.5 text-[11px] space-y-2.5 ${statusBoxClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium">{status.message}</span>
            {status.result?.logFile && (
              <span className="font-mono text-[10px] text-fg-3">Log: {status.result.logFile}</span>
            )}
          </div>

          {verReport && (
            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
              <span
                className={`rounded border px-2 py-0.5 font-semibold ${
                  verReport.parityExactMatch
                    ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                    : verReport.gpReachable
                      ? 'border-amber-400/50 bg-amber-500/20 text-amber-100'
                      : 'border-red-400/50 bg-red-500/20 text-red-200'
                }`}
              >
                {verReport.compareOnly
                  ? verReport.parityExactMatch
                    ? 'FX & PARAM PARITY MATCH'
                    : 'PARITY DRIFT / MISMATCH DETECTED'
                  : verReport.state === 'all_verified' && verReport.presetSkippedCount === 0
                    ? 'ALL PUSHED WIDGETS VERIFIED'
                    : 'DELIVERY / REJECTION ISSUES DETECTED'}
              </span>
              {verReport.rackspaceName && (
                <span className="rounded border border-white/15 bg-black/30 px-2 py-0.5 font-mono text-fg-2">
                  GP Rackspace: {verReport.rackspaceName}
                  {verReport.variationName ? ` / ${verReport.variationName}` : ''}
                </span>
              )}
              {verReport.gpBpm !== null && (
                <span
                  title={
                    verReport.bpmMatches === false && !verReport.bpmEnforced
                      ? `GP is at ${verReport.gpBpm} BPM (.hsp is ${verReport.presetBpm} BPM). Tempo is informational-only while /SetBPM is unchecked, and is still recorded in gp_sync_latest.json.`
                      : undefined
                  }
                  className={`rounded border px-2 py-0.5 font-mono ${
                    bpmMismatchEnforced
                      ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                      : 'border-white/15 bg-black/30 text-fg-3'
                  }`}
                >
                  {bpmMismatchEnforced
                    ? `GP ${verReport.gpBpm} BPM ≠ .hsp ${verReport.presetBpm} BPM`
                    : verReport.bpmMatches === false
                      ? `GP ${verReport.gpBpm} BPM (info)`
                      : `GP ${verReport.gpBpm} BPM`}
                </span>
              )}
              {verReport.activeRackspaceWidgetCount !== null && (
                <span className="rounded border border-white/15 bg-black/30 px-2 py-0.5 font-mono text-fg-3">
                  GP Active OSC Widgets: {verReport.activeRackspaceWidgetCount}
                </span>
              )}
              {verReport.topologyFingerprint && (
                <span className="rounded border border-white/15 bg-black/30 px-2 py-0.5 font-mono text-fg-3">
                  Grid #{verReport.topologyFingerprint.hash.slice(0, 6)} ({verReport.topologyFingerprint.blockCount} blk)
                </span>
              )}
            </div>
          )}

          {(verReport || skippedList.length > 0) && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1 text-[10px]">
                {(
                  [
                    {
                      id: 'all' as const,
                      label: `All (${(verReport?.items.length ?? 0) + skippedList.length})`,
                    },
                    { id: 'issues' as const, label: `Issues (${issueCount})` },
                    ...(verReport
                      ? [
                          { id: 'verified' as const, label: `Verified (${verReport.verifiedCount})` },
                          { id: 'value_mismatch' as const, label: `Value Mismatch (${verReport.mismatchCount})` },
                          { id: 'caption_mismatch' as const, label: `Pos/Caption (${captionMismatchCount})` },
                          {
                            id: 'rejected_missing_widget' as const,
                            label: `Missing in GP (${verReport.rejectedMissingWidgetCount})`,
                          },
                          { id: 'unacknowledged' as const, label: `No Reply (${verReport.unacknowledgedCount})` },
                        ]
                      : []),
                    { id: 'skipped_hsp' as const, label: `Skipped in .hsp (${skippedList.length})` },
                  ] as Array<{ id: ReportFilterTab; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setReportTab(tab.id)}
                    className={`rounded-md border px-2 py-0.5 font-medium transition-colors ${
                      reportTab === tab.id
                        ? 'border-white/40 bg-white/15 text-white'
                        : 'border-white/10 bg-black/25 text-fg-3 hover:text-fg'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {unifiedRows.length === 0 ? (
                <div className="rounded border border-white/10 bg-black/25 px-2.5 py-2 text-[10px] text-emerald-200">
                  No items in this filter — 0 rejected, mismatched, shifted-slot, or skipped FX parameters.
                </div>
              ) : (
                <div className="max-h-56 overflow-y-auto rounded-lg border border-white/10 bg-black/40">
                  <table className="w-full text-left font-mono text-[10px]">
                    <thead className="sticky top-0 bg-[#12151e] text-fg-3 border-b border-white/10">
                      <tr>
                        <th className="px-2 py-1.5">Status</th>
                        <th className="px-2 py-1.5">Handle</th>
                        <th className="px-2 py-1.5">Slot / GP Display</th>
                        <th className="px-2 py-1.5">.hsp Block / Param</th>
                        <th className="px-2 py-1.5 text-right">.hsp</th>
                        <th className="px-2 py-1.5 text-right">GP</th>
                        <th className="px-2 py-1.5">Diagnostic</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {unifiedRows.map((row, rIdx) => {
                        if (row.kind === 'verify') {
                          const it = row.item
                          return (
                            <tr key={`v_${it.oscHandle}_${rIdx}`} className="hover:bg-white/5">
                              <td className="px-2 py-1 whitespace-nowrap">{renderStatusBadge(it.status)}</td>
                              <td className="px-2 py-1 text-emerald-300 whitespace-nowrap">{it.oscHandle}</td>
                              <td className="px-2 py-1 text-fg-2 whitespace-nowrap">
                                {it.expectedCoord ? <span className="text-sky-300">{it.expectedCoord}</span> : '—'}
                                {it.actualGpCaption ? (
                                  <span className="text-fg-4"> · {it.actualGpCaption}</span>
                                ) : null}
                              </td>
                              <td className="px-2 py-1 text-fg-2">
                                {it.source}{' '}
                                <span className="text-fg-4">(raw={String(it.rawValue)})</span>
                              </td>
                              <td className="px-2 py-1 text-right text-fg">{it.expectedValue.toFixed(3)}</td>
                              <td className="px-2 py-1 text-right text-fg">
                                {it.actualGpValue !== null ? it.actualGpValue.toFixed(3) : '—'}
                              </td>
                              <td className="px-2 py-1 text-fg-3 font-sans">{it.detail}</td>
                            </tr>
                          )
                        }
                        const sk = row.skip
                        return (
                          <tr key={`s_${sk.bindingId}_${rIdx}`} className="hover:bg-white/5">
                            <td className="px-2 py-1 whitespace-nowrap">{renderStatusBadge('skipped_hsp')}</td>
                            <td className="px-2 py-1 text-purple-200 whitespace-nowrap">{sk.oscHandle || '(empty)'}</td>
                            <td className="px-2 py-1 text-fg-4 whitespace-nowrap">—</td>
                            <td className="px-2 py-1 text-fg-3">
                              {sk.flowIndex}:{sk.blockKey}
                              {sk.slotIndex > 0 ? `[slot${sk.slotIndex}]` : ''}
                              {sk.kind === 'param' ? `.${sk.paramName ?? '?'}` : ' @enabled'}
                            </td>
                            <td className="px-2 py-1 text-right text-fg-4">—</td>
                            <td className="px-2 py-1 text-right text-fg-4">—</td>
                            <td className="px-2 py-1 text-amber-200/90 font-sans">{sk.detail}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {verReport && verReport.unmappedGpHandles.length > 0 && (
                <div className="rounded border border-white/10 bg-black/25 px-2.5 py-1.5 text-[10px] text-fg-3">
                  <strong className="text-fg-2">
                    Extra unmapped widgets in GP Rackspace ({verReport.unmappedGpHandles.length}):
                  </strong>{' '}
                  <span className="font-mono">
                    {verReport.unmappedGpHandles.slice(0, 24).join(', ')}
                    {verReport.unmappedGpHandles.length > 24 ? '…' : ''}
                  </span>
                </div>
              )}
            </div>
          )}

          {status.result && status.result.packets.length > 0 && (
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setShowSentPackets((v) => !v)}
                className="text-[10px] underline text-fg-3 hover:text-fg"
              >
                {showSentPackets
                  ? `Hide sent UDP OSC packets (${status.result.packets.length})`
                  : `Show sent UDP OSC packets (${status.result.packets.length})`}
              </button>
              {showSentPackets && (
                <div className="max-h-28 overflow-y-auto font-mono text-[10px] text-fg-2 bg-black/30 rounded p-1.5 space-y-0.5">
                  {status.result.packets.map((pkt, pIdx) => (
                    <div key={pIdx}>
                      {pkt.address} {pkt.value}{' '}
                      <span className="text-fg-4">
                        ← {pkt.source} ({String(pkt.rawValue)})
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!verReport && skippedList.length === 0 && status.result?.warnings && status.result.warnings.length > 0 && (
            <div className="max-h-24 overflow-y-auto text-[10px] text-amber-300/90 space-y-0.5">
              {status.result.warnings.map((w, wIdx) => (
                <div key={wIdx}>• {w}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
