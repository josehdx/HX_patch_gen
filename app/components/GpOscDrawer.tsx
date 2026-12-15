// [hx-gp-osc-v5-5c]
// [hx-gp-osc-v5-1]
// [hx-gp-osc-v5-4]
// [hx-gp-osc-v5-3]
// [hx-gp-osc-v5-3-port54344]
// [hx-gp-osc-v5-2]
'use client'

import { type ChangeEvent, useEffect, useRef, useState } from 'react'
import GpConnectionLed, {
  GP_OSC_LED_TARGET_STORAGE_KEY,
  GP_OSC_SETTINGS_UPDATED_EVENT,
} from './GpConnectionLed'
import type { DecodedPresetSummary } from '@/lib/types'
import {
  buildGpOscBindingProfileJson,
  clampGpBatchDelayMs,
  clampGpBatchSize,
  DEFAULT_GP_OSC_PORT,
  GP_OSC_MAX_BINDINGS,
  parseGpOscBindingProfileJson,
  type GpOscBinding,
  type GpOscCurve,
  type GpOscPushMode,
  type GpOscSettings,
  type GpOscSyncResponse,
} from '@/lib/gp-osc-types'

export interface GpOscStatus {
  state: 'idle' | 'sending' | 'ok' | 'error'
  message?: string
  result?: GpOscSyncResponse
}

interface GpOscDrawerProps {
  summary: DecodedPresetSummary
  lockStructure: boolean
  hasDiffBaseline: boolean
  settings: GpOscSettings
  status: GpOscStatus
  onUpdateSettings: (next: GpOscSettings) => void
  onAutoMap: () => void
  onExtractFromHsp: () => void
  onImportNotice: (status: GpOscStatus) => void
  onPing: (oscHandle: string) => void
  onPush: (dryRun: boolean, modeOverride?: GpOscPushMode) => void
}

export default function GpOscDrawer({
  summary, lockStructure, hasDiffBaseline, settings, status,
  onUpdateSettings, onAutoMap, onExtractFromHsp, onImportNotice, onPing, onPush,
}: GpOscDrawerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [filterText, setFilterText] = useState('')
  const [portDraft, setPortDraft] = useState<string>(() => String(settings.port))

  useEffect(() => {
    setPortDraft(String(settings.port))
  }, [settings.port])

  useEffect(() => {
    try {
      window.localStorage.setItem(
        GP_OSC_LED_TARGET_STORAGE_KEY,
        JSON.stringify({ host: settings.host, port: settings.port }),
      )
      window.dispatchEvent(
        new CustomEvent(GP_OSC_SETTINGS_UPDATED_EVENT, {
          detail: { host: settings.host, port: settings.port },
        }),
      )
    } catch {
      // ignore localStorage errors
    }
  }, [settings.host, settings.port])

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

  const blockOptions = summary.flows.flatMap((f) =>
    f.blocks
      .map((b) => ({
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
      bindings: [...settings.bindings, { id: `custom_${Date.now()}_${n}`, oscHandle: `HX_K${String(n).padStart(2, '0')}`, flowIndex: first?.flowIndex ?? 0, blockKey: first?.blockKey ?? 'b02', slotIndex: 0, kind: 'param', paramName: first?.slots[0]?.params[0] ?? 'Drive', curve: 'linear' }],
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
        ...(typeof p.sendTempo === 'boolean' ? { sendTempo: p.sendTempo } : {}),
        ...(p.pushMode ? { pushMode: p.pushMode } : {}),
        ...(typeof p.batchSize === 'number' ? { batchSize: p.batchSize } : {}),
        ...(typeof p.batchDelayMs === 'number' ? { batchDelayMs: p.batchDelayMs } : {}),
        bindings: p.bindings,
      })
      onImportNotice({ state: 'ok', message: `Imported ${p.bindings.length} bindings from "${file.name}"${parsed.droppedCount ? ` (${parsed.droppedCount} invalid skipped)` : ''}.` })
    } catch {
      onImportNotice({ state: 'error', message: 'Failed to read JSON file.' })
    }
  }

  const q = filterText.trim().toLowerCase()
  const visibleRows = settings.bindings
    .map((b, idx) => ({ b, idx }))
    .filter(({ b }) => !q || b.oscHandle.toLowerCase().includes(q) || `${b.flowIndex}:${b.blockKey}`.toLowerCase().includes(q) || (b.paramName ?? '').toLowerCase().includes(q))

  return (
    <div className="rounded-xl border border-emerald-500/30 bg-black/35 p-3.5 space-y-3 text-xs">
      <input ref={fileInputRef} type="file" accept=".json,application/json" onChange={(e) => void handleImportFile(e)} className="hidden" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-emerald-200">Gig Performer OSC Bridge</span>
          <GpConnectionLed host={settings.host} port={settings.port} />
          <span className="rounded-md border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-fg-2">
            {settings.bindings.length} / {GP_OSC_MAX_BINDINGS}
          </span>
          <span className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${lockStructure ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300' : 'border-amber-400/40 bg-amber-500/10 text-amber-200'}`}>
            {lockStructure ? 'Lock Structure ON · Variation Sync Ready' : 'Tip: Enable Lock Structure to keep blocks aligned with GP'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={onExtractFromHsp} title="Read real MIDI CC (0..127) and Host Automation (Knob/Switch 1..16) assignments embedded in this .hsp" className="rounded-lg border border-sky-400/45 bg-sky-500/15 px-2 py-1 text-[11px] font-medium text-sky-200 hover:bg-sky-500/25">Extract .hsp Map</button>
          <button type="button" onClick={onAutoMap} className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] text-fg-2 hover:text-fg">Auto-Map</button>
          <button type="button" onClick={() => fileInputRef.current?.click()} className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] text-fg-2 hover:text-fg">Import JSON</button>
          <button type="button" onClick={handleExportJson} disabled={settings.bindings.length === 0} className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] text-fg-2 hover:text-fg disabled:opacity-40">Export JSON</button>
          <button type="button" onClick={addBinding} className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] text-fg-2 hover:text-fg">+ Binding</button>
          <button type="button" onClick={() => onPush(true)} disabled={status.state === 'sending'} className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] text-fg-2 hover:text-fg">Dry Run</button>
          <button type="button" onClick={() => onPush(false, 'diff')} disabled={status.state === 'sending'} title={hasDiffBaseline ? 'Push only parameters changed since previous preset / last push' : 'No baseline yet — pushes full set and saves baseline'} className="rounded-lg border border-emerald-400/45 bg-emerald-600/80 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500 disabled:opacity-50">Push Diff</button>
          <button type="button" onClick={() => onPush(false, 'full')} disabled={status.state === 'sending'} className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-600 disabled:opacity-50">Push All</button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
        <label className="space-y-1">
          <span className="text-[10px] text-fg-3">GP Host</span>
          <input type="text" value={settings.host} onChange={(e) => onUpdateSettings({ ...settings, host: e.target.value })} placeholder="127.0.0.1" className="w-full rounded-lg border border-white/10 bg-surface-2 px-2 py-1 font-mono text-xs text-fg focus:border-emerald-400 focus:outline-none" />
        </label>
        <label className="space-y-1">
          <span className="text-[10px] text-fg-3">OSC Port</span>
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
          <span className="text-[10px] text-fg-3">Default Push Mode</span>
          <select value={settings.pushMode} onChange={(e) => onUpdateSettings({ ...settings, pushMode: e.target.value === 'full' ? 'full' : 'diff' })} className="w-full rounded-lg border border-white/10 bg-surface-2 px-2 py-1 text-xs text-fg focus:border-emerald-400 focus:outline-none">
            <option value="diff">Diff Only (changed)</option>
            <option value="full">Full (all bindings)</option>
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-[10px] text-fg-3">Batch / Delay (ms)</span>
          <div className="grid grid-cols-2 gap-1">
            <input type="number" min={1} max={128} value={settings.batchSize} onChange={(e) => onUpdateSettings({ ...settings, batchSize: clampGpBatchSize(e.target.value) })} title="Packets per UDP burst" className="w-full rounded-lg border border-white/10 bg-surface-2 px-1.5 py-1 font-mono text-xs text-fg focus:border-emerald-400 focus:outline-none" />
            <input type="number" min={0} max={50} value={settings.batchDelayMs} onChange={(e) => onUpdateSettings({ ...settings, batchDelayMs: clampGpBatchDelayMs(e.target.value) })} title="Pause (ms) between bursts" className="w-full rounded-lg border border-white/10 bg-surface-2 px-1.5 py-1 font-mono text-xs text-fg focus:border-emerald-400 focus:outline-none" />
          </div>
        </label>
        <label className="space-y-1">
          <span className="text-[10px] text-fg-3">Variation (blank=cur)</span>
          <input type="number" min={0} max={127} value={settings.variationIndex ?? ''} onChange={(e) => { const v = e.target.value.trim(); onUpdateSettings({ ...settings, variationIndex: v === '' ? null : Math.max(0, Math.round(Number(v) || 0)) }) }} placeholder="Active" className="w-full rounded-lg border border-white/10 bg-surface-2 px-2 py-1 font-mono text-xs text-fg placeholder:text-fg-4 focus:border-emerald-400 focus:outline-none" />
        </label>
        <label className="flex items-end pb-1.5 gap-1.5 cursor-pointer select-none">
          <input type="checkbox" checked={settings.sendTempo} onChange={(e) => onUpdateSettings({ ...settings, sendTempo: e.target.checked })} className="rounded border-white/20" />
          <span className="text-[11px] text-fg-2 truncate">/SetBPM ({summary.tempo})</span>
        </label>
      </div>

      {settings.bindings.length > 12 && (
        <input type="text" value={filterText} onChange={(e) => setFilterText(e.target.value)} placeholder={`Filter ${settings.bindings.length} bindings by OSC handle, block (0:b09), or param…`} className="w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-1 text-[11px] text-fg placeholder:text-fg-4 focus:border-emerald-400 focus:outline-none" />
      )}

      {settings.bindings.length === 0 ? (
        <div className="rounded-lg border border-dashed border-white/15 bg-black/20 p-3 text-[11px] text-fg-3">
          No GP widget bindings yet. Click <strong className="text-fg">Import JSON</strong> to load your custom mapping file (up to 512 bindings) or <strong className="text-fg">Auto-Map</strong> for starter rows.
        </div>
      ) : (
        <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
          {visibleRows.map(({ b, idx }) => {
            const blkOpt = blockOptions.find((o) => o.flowIndex === b.flowIndex && o.blockKey === b.blockKey)
            const slotCount = blkOpt?.slots.length ?? 1
            const activeSlotIdx = typeof b.slotIndex === 'number' && b.slotIndex >= 0 && b.slotIndex < slotCount ? b.slotIndex : 0
            return (
              <div key={b.id} className="grid grid-cols-12 items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px]">
                <input type="text" value={b.oscHandle} onChange={(e) => patchBinding(idx, { oscHandle: e.target.value })} title="GP Widget OSC/GPScript Name" className="col-span-2 rounded border border-white/10 bg-black/35 px-1.5 py-1 font-mono text-emerald-300 focus:border-emerald-400 focus:outline-none" />
                <select
                  value={`${b.flowIndex}:${b.blockKey}`}
                  onChange={(e) => {
                    const [fStr, bk] = e.target.value.split(':')
                    const fIdx = Number(fStr) || 0
                    const nextOpt = blockOptions.find((o) => o.flowIndex === fIdx && o.blockKey === bk)
                    const nextParams = nextOpt?.slots[0]?.params ?? []
                    patchBinding(idx, { flowIndex: fIdx, blockKey: bk, slotIndex: 0, ...(b.kind === 'param' && nextParams.length > 0 && !nextParams.includes(b.paramName ?? '') ? { paramName: nextParams[0] } : {}) })
                  }}
                  className="col-span-3 rounded border border-white/10 bg-black/35 px-1 py-1 text-fg focus:outline-none"
                >
                  {!blkOpt && <option value={`${b.flowIndex}:${b.blockKey}`}>{b.flowIndex}:{b.blockKey} (missing)</option>}
                  {blockOptions.map((opt) => (<option key={opt.key} value={opt.key}>{opt.label}</option>))}
                </select>
                <select value={activeSlotIdx} disabled={slotCount <= 1 || b.kind === 'bypass'} onChange={(e) => patchBinding(idx, { slotIndex: Number(e.target.value) || 0 })} title="Dual-Cab Slot Index (S1=slot 0, S2=slot 1)" className="col-span-1 rounded border border-white/10 bg-black/35 px-1 py-1 font-mono text-fg-2 disabled:opacity-35 focus:outline-none">
                  <option value={0}>S1</option>
                  {slotCount > 1 && <option value={1}>S2</option>}
                </select>
                <select value={b.kind} onChange={(e) => patchBinding(idx, { kind: e.target.value === 'bypass' ? 'bypass' : 'param', curve: e.target.value === 'bypass' ? 'toggle' : 'linear' })} className="col-span-1 rounded border border-white/10 bg-black/35 px-1 py-1 text-fg focus:outline-none">
                  <option value="param">Prm</option>
                  <option value="bypass">Byp</option>
                </select>
                {b.kind === 'param' ? (
                  <input type="text" value={b.paramName ?? ''} onChange={(e) => patchBinding(idx, { paramName: e.target.value })} placeholder="Drive" className="col-span-2 rounded border border-white/10 bg-black/35 px-1.5 py-1 font-mono text-fg focus:outline-none" />
                ) : (
                  <span className="col-span-2 text-center font-mono text-[10px] text-fg-3">@enabled</span>
                )}
                <select value={b.curve ?? (b.kind === 'bypass' ? 'toggle' : 'linear')} onChange={(e) => patchBinding(idx, { curve: e.target.value as GpOscCurve })} title="Scaling curve" className="col-span-1 rounded border border-white/10 bg-black/35 px-1 py-1 text-[10px] text-fg-2 focus:outline-none">
                  <option value="linear">Lin</option>
                  <option value="log">Log</option>
                  <option value="toggle">Tog</option>
                </select>
                <div className="col-span-2 flex items-center justify-end gap-1">
                  <button type="button" onClick={() => patchBinding(idx, { invert: !b.invert })} title="Invert 0..1 output" className={`rounded border px-1 py-0.5 text-[10px] ${b.invert ? 'border-amber-400/50 bg-amber-500/20 text-amber-200' : 'border-white/10 text-fg-4 hover:text-fg'}`}>Inv</button>
                  <button type="button" onClick={() => onPing(b.oscHandle)} className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] text-emerald-300 hover:bg-emerald-500/20">Ping</button>
                  <button type="button" onClick={() => removeBinding(idx)} className="rounded border border-white/10 px-1 py-0.5 text-[10px] text-fg-4 hover:text-red-300">✕</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {status.message && (
        <div className={`rounded-lg border px-2.5 py-2 text-[11px] space-y-1 ${status.state === 'error' ? 'border-red-500/40 bg-red-500/10 text-red-200' : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{status.message}</span>
            {status.result?.logFile && <span className="font-mono text-[10px] text-fg-3">Log: {status.result.logFile}</span>}
          </div>
          {status.result && status.result.packets.length > 0 && (
            <div className="max-h-28 overflow-y-auto font-mono text-[10px] text-fg-2 bg-black/30 rounded p-1.5 space-y-0.5">
              {status.result.packets.map((pkt, pIdx) => (
                <div key={pIdx}>{pkt.address} {pkt.value} <span className="text-fg-4">← {pkt.source} ({String(pkt.rawValue)})</span></div>
              ))}
            </div>
          )}
          {status.result?.warnings && status.result.warnings.length > 0 && (
            <div className="text-[10px] text-amber-300/90">{status.result.warnings.slice(0, 3).join(' · ')}</div>
          )}
        </div>
      )}
    </div>
  )
}
