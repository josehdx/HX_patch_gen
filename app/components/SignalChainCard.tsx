// [hx-responsive-grid-v5-6c]
// [hx-gp-osc-v5-5c]
'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { DecodedBlockSummary, DecodedFlowSummary, HspPresetResult } from '@/lib/types'
import {
  downloadBase64ZipFile,
  downloadHspFile,
  exportGigPerformerRackspace,
  pingGigPerformerWidget,
  pushPresetToGigPerformer,
  comparePresetWithGigPerformer,
} from '@/lib/api'
import { analyzePresetTopology } from '@/lib/preset-topology'
// [hx-gp-osc-card-v5]
// [hx-gp-osc-card-v5-1]
import { getGpOscSettings, getLastGpPushedValues, saveGpOscSettings, saveLastGpPushedValues,
  getLockedGpTopologyBaseline,
  saveLockedGpTopologyBaseline,
} from '@/lib/storage'
// [hx-gp-osc-v5-2]
import { buildSuggestedGpBindingsFromSummary, extractGpBindingsFromHspString, type GpOscPushMode, type GpOscSettings,
  DEFAULT_GP_OSC_REPLY_PORT,
  auditGpBindingsAgainstPresetSummary,
  compareGpTopologyFingerprints,
  computeGpTopologyFingerprintFromSummary,
  type GpPresetTopologyFingerprint,
} from '@/lib/gp-osc-types'
import GpOscDrawer, { type GpOscStatus } from './GpOscDrawer'
import { buildPairedPresetMarkdownDoc } from '@/lib/preset-markdown'


type RackspaceExportMode = 'keep' | 'autofill' | 'override'

const RACKSPACE_EXPORT_MODES: Array<{
  value: RackspaceExportMode
  title: string
  desc: string
}> = [
  {
    value: 'keep',
    title: 'Keep .hsp Map (No Autofill)',
    desc: 'Keep existing .hsp assignments untouched (0 widgets if none exist).',
  },
  {
    value: 'autofill',
    title: 'Autofill Free Slots (<=160)',
    desc: 'Preserve existing map and auto-assign unassigned params up to 160.',
  },
  {
    value: 'override',
    title: 'Override & Rebuild (<=160)',
    desc: 'Clear existing .hsp controllers and rebuild a clean priority map up to 160.',
  },
]

interface SignalChainCardProps {
  preset: HspPresetResult
  onSaveToLibrary?: (preset: HspPresetResult) => void
  saved?: boolean
  lockStructure?: boolean
  previousHspString?: string
}

const TYPE_STYLES: Record<string, string> = {
  amp: 'border-red-500/65 bg-[#241316] text-red-200',
  cab: 'border-fuchsia-500/65 bg-[#231223] text-fuchsia-200',
  fx: 'border-sky-500/55 bg-[#111b26] text-sky-200',
  split: 'border-purple-400/70 bg-[#1e1529] text-purple-200',
  join: 'border-purple-400/70 bg-[#1e1529] text-purple-200',
  input: 'border-emerald-400/65 bg-[#10201a] text-emerald-200',
  output: 'border-amber-400/65 bg-[#221b10] text-amber-200',
}

const FX_CATEGORY_STYLES: Record<string, string> = {
  distortion: 'border-orange-500/65 bg-[#24180f] text-orange-200',
  wah: 'border-violet-500/65 bg-[#1c1428] text-violet-200',
  pitch: 'border-purple-500/65 bg-[#1c1428] text-purple-200',
  eq: 'border-yellow-500/60 bg-[#221f10] text-yellow-200',
  dynamics: 'border-amber-400/60 bg-[#221c10] text-amber-200',
  modulation: 'border-blue-500/65 bg-[#101a2a] text-blue-200',
  delay: 'border-emerald-500/65 bg-[#0f2219] text-emerald-200',
  reverb: 'border-orange-400/65 bg-[#261510] text-orange-200',
}

function getNodeStyle(block: DecodedBlockSummary): string {
  if (block.type === 'fx') {
    const cat = block.slots[0]?.category ?? ''
    if (cat && FX_CATEGORY_STYLES[cat]) return FX_CATEGORY_STYLES[cat]
  }
  return TYPE_STYLES[block.type] ?? 'border-white/20 bg-[#161922] text-fg-2'
}

// [hx-tier2-stage2-signal-card]
function formatParamValue(val: number | boolean | string, paramKey?: string): string {
  if (typeof val === 'boolean') return val ? 'On' : 'Off'
  if (typeof val === 'number') {
    const keyLow = (paramKey ?? '').toLowerCase()
    if (keyLow === 'delay' && val < 0) return 'Auto'
    if (
      (keyLow === 'delay' || keyLow === 'predelay' || keyLow === 'attack') &&
      val > 0 &&
      val < 0.1
    ) {
      const ms = val * 1000
      return Number.isInteger(ms) ? `${ms} ms` : `${Number(ms.toFixed(1))} ms`
    }
    if (Number.isInteger(val)) return String(val)
    return Number(val.toFixed(3)).toString()
  }
  return String(val)
}

function shortModelLabel(block: DecodedBlockSummary): string {
  const modelId = block.slots[0]?.modelId ?? block.blockKey
  if (block.type === 'input') {
    return modelId === 'C63_InputHost' ? 'Host In' : 'Bridge In'
  }
  if (block.type === 'output') {
    if (modelId === 'P35_OutputPath2A') return 'Path 2A'
    if (modelId === 'P35_OutputPath2B') return 'Path 2B'
    if (modelId === 'P35_OutputPath2A_B') return 'Path 2A+B'
    if (modelId === 'P35_OutputNone' || modelId === 'C63_OutputNone') return 'Muted'
    return 'Host Out'
  }
  if (block.type === 'split') {
    if (modelId.endsWith('SplitY')) return 'Split Y'
    if (modelId.endsWith('SplitAB')) return 'Split A/B'
    if (modelId.endsWith('SplitXOver')) return 'Split XOver'
    if (modelId.endsWith('SplitDyn')) return 'Split Dyn'
    return 'Split'
  }
  if (block.type === 'join') return 'Merge'
  const stripped = modelId.replace(/^(?:Agoura|HD2|HX2|VIC|L6SPB|P35|C63)_/, '')
  const cleaned = stripped
    .replace(/^(?:Amp|CabMicIr|Dist|Delay|Reverb|Mod|Tremolo|Rotary|Pitch|Wah|EQ|Dyn)_?/, '')
    .replace(/(?:Mono|Stereo|WithPan)$/, '')
  return cleaned.length > 14 ? `${cleaned.slice(0, 13)}…` : cleaned || stripped
}

function BlockNode({ block }: { block: DecodedBlockSummary }) {
  const [expanded, setExpanded] = useState(false)
  const style = TYPE_STYLES[block.type] ?? 'border-white/15 bg-white/5 text-fg-2'
  const primarySlot = block.slots[0]
  const dualSlot = block.slots[1]

  return (
    <div
      className={`rounded-xl border px-3 py-2 text-xs transition-colors ${style} ${
        block.enabled ? '' : 'opacity-50'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="uppercase tracking-wider text-[10px] font-semibold opacity-80">
              {block.type}
            </span>
            <span className="text-[10px] opacity-60">pos {block.position}</span>
            {!block.enabled && (
              <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] text-fg-3">
                Bypassed
              </span>
            )}
            {typeof block.trails === 'boolean' && (
              <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] text-fg-3">
                Trails: {block.trails ? 'On' : 'Off'}
              </span>
            )}
          </div>
          <div className="font-mono text-xs font-medium text-fg truncate mt-0.5">
            {primarySlot?.modelId ?? block.blockKey}
          </div>
          {dualSlot && (
            <div className="font-mono text-[11px] text-fg-2 truncate mt-0.5">
              + Dual Cab: {dualSlot.modelId}
            </div>
          )}
        </div>
        {block.slots.some((s) => Object.keys(s.params).length > 0) && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="shrink-0 rounded-lg border border-white/10 bg-black/20 px-2 py-1 text-[11px] text-fg-2 hover:bg-black/40 transition-colors"
          >
            {expanded ? 'Hide' : 'Params'}
          </button>
        )}
      </div>

      {expanded && (
        <div className="mt-2 space-y-2 border-t border-white/10 pt-2">
          {block.slots.map((slot, idx) => (
            <div key={idx}>
              {block.slots.length > 1 && (
                <div className="text-[10px] font-semibold text-fg-3 mb-1">
                  Slot {idx + 1}: {slot.modelId}
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-1 text-[11px]">
                {Object.entries(slot.params).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-1 truncate">
                    <span className="text-fg-3 truncate">{k}</span>
                    <span className="font-mono text-fg">{formatParamValue(v, k)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

interface PluginPathLaneProps {
  flow: DecodedFlowSummary
  selectedUid: string | null
  onSelectBlock: (uid: string, flowIndex: number, block: DecodedBlockSummary) => void
}

function PluginPathLane({ flow, selectedUid, onSelectBlock }: PluginPathLaneProps) {
  const pathAByPos = new Map<number, DecodedBlockSummary>()
  const pathBByPos = new Map<number, DecodedBlockSummary>()
  for (const b of flow.blocks) {
    if (b.path === 0) pathAByPos.set(b.position, b)
    else pathBByPos.set(b.position, b)
  }

  const hasSplitOrJoin = flow.blocks.some((b) => b.type === 'split' || b.type === 'join')
  const hasPathB = pathBByPos.size > 0 || hasSplitOrJoin
  const pathBInput = pathBByPos.get(0)
  const pathBOutput = pathBByPos.get(13)

  const routingSorted = flow.blocks
    .filter((b) => b.type === 'split' || b.type === 'join')
    .sort((a, b) => {
      if (a.position !== b.position) return a.position - b.position
      if (a.type !== b.type) return a.type === 'split' ? -1 : 1
      return a.blockKey.localeCompare(b.blockKey)
    })

  let activeB = Boolean(pathBInput)
  const pathBActiveAtCol = new Map<number, boolean>()
  for (let col = 0; col <= 13; col++) {
    const rAtCol = routingSorted.filter((r) => r.position === col)
    for (const r of rAtCol) {
      if (r.type === 'split') activeB = true
    }
    pathBActiveAtCol.set(col, activeB || pathBByPos.has(col))
    for (const r of rAtCol) {
      if (r.type === 'join') activeB = false
    }
  }

  const cols = Array.from({ length: 14 }, (_, i) => i)

  const splitCols = new Set(routingSorted.filter((r) => r.type === 'split').map((r) => r.position))
  const joinCols = new Set(routingSorted.filter((r) => r.type === 'join').map((r) => r.position))

  const renderTile = (block: DecodedBlockSummary | undefined, col: number, pathIdx: 0 | 1) => {
    const isSplitBelow = pathIdx === 1 && splitCols.has(col)
    const isJoinBelow = pathIdx === 1 && joinCols.has(col)

    if (!block) {
      const bActive = Boolean(pathBActiveAtCol.get(col))
      const wireLeft =
        pathIdx === 0
          ? col > 0
          : (bActive && col > 0 && !isSplitBelow) || (col === 13 && Boolean(pathBOutput))
      const wireRight =
        pathIdx === 0
          ? col < 13
          : (bActive && col < 13 && !isJoinBelow) || isSplitBelow
      return (
        <div key={col} className="relative flex items-center justify-center h-14 xl:h-16 px-0.5 xl:px-1">
          {wireLeft && (
            <div className="absolute left-0 right-1/2 top-1/2 h-[2px] -translate-y-1/2 bg-white/25 pointer-events-none" />
          )}
          {wireRight && (
            <div className="absolute left-1/2 right-0 top-1/2 h-[2px] -translate-y-1/2 bg-white/25 pointer-events-none" />
          )}
          {(isSplitBelow || isJoinBelow) && (
            <div className="absolute left-1/2 top-[-8px] bottom-1/2 w-[2px] -translate-x-1/2 bg-purple-400/60 pointer-events-none" />
          )}
        </div>
      )
    }

    const uid = `${flow.flowIndex}:${block.blockKey}`
    const isSelected = selectedUid === uid
    const isIO = block.type === 'input' || block.type === 'output'
    const isRouting = block.type === 'split' || block.type === 'join'
    const isDualCab = block.type === 'cab' && block.slots.length > 1
    const modelId = block.slots[0]?.modelId ?? ''
    const isBridgeIn =
      block.type === 'input' && (modelId === 'C63_InputNone' || modelId === 'P35_InputNone')
    const isBridgeOut = block.type === 'output' && modelId.startsWith('P35_OutputPath2')
    const style = getNodeStyle(block)
    const wireLeft = col > 0 && !(pathIdx === 1 && isSplitBelow)
    const wireRight = col < 13 && !(pathIdx === 1 && isJoinBelow)

    return (
      <div key={col} className="relative flex items-center justify-center h-14 xl:h-16 px-0.5 xl:px-1">
        {wireLeft && (
          <div className="absolute left-0 right-1/2 top-1/2 h-[2px] -translate-y-1/2 bg-white/25 pointer-events-none" />
        )}
        {wireRight && (
          <div className="absolute left-1/2 right-0 top-1/2 h-[2px] -translate-y-1/2 bg-white/25 pointer-events-none" />
        )}

        {(block.type === 'split' || block.type === 'join') && (
          <div className="absolute left-1/2 top-1/2 bottom-[-10px] w-[2px] -translate-x-1/2 bg-purple-400/60 pointer-events-none" />
        )}
        {(isSplitBelow || isJoinBelow) && (
          <div className="absolute left-1/2 top-[-8px] bottom-1/2 w-[2px] -translate-x-1/2 bg-purple-400/60 pointer-events-none" />
        )}

        <button
          type="button"
          onClick={() => onSelectBlock(uid, flow.flowIndex, block)}
          title={`${uid} · ${modelId}${isDualCab ? ` + ${block.slots[1]?.modelId}` : ''}`}
          className={`relative z-10 flex flex-col items-center justify-center transition-all cursor-pointer ${
            isIO || isRouting
              ? 'w-10 h-10 xl:w-11 xl:h-11 2xl:w-12 2xl:h-12 rounded-full border-2'
              : 'w-full h-[48px] xl:h-[52px] rounded-xl border px-1 xl:px-1.5'
          } ${style} ${block.enabled ? 'shadow-md' : 'opacity-45 grayscale-[30%]'} ${
            isSelected ? 'ring-2 ring-white ring-offset-1 ring-offset-[#0d0f14] scale-[1.03]' : 'hover:brightness-125'
          }`}
        >
          {isIO ? (
            <>
              <span className="text-xs font-bold leading-none">
                {isBridgeIn ? '↴' : isBridgeOut ? '↓' : '→'}
              </span>
              <span className="text-[9px] font-mono leading-tight mt-0.5 truncate max-w-[42px]">
                {shortModelLabel(block)}
              </span>
            </>
          ) : isRouting ? (
            <>
              <span className="text-[11px] font-bold leading-none">
                {block.type === 'split' ? '⑂' : '⑃'}
              </span>
              <span className="text-[8px] font-mono leading-tight mt-0.5">
                {shortModelLabel(block)}
              </span>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1 text-[8px] uppercase tracking-wider opacity-85">
                <span>{isDualCab ? '2xCAB' : block.type}</span>
                {!block.enabled && <span className="text-[8px] opacity-75">OFF</span>}
              </div>
              <div className="font-mono text-[10px] font-semibold text-fg leading-tight truncate w-full text-center mt-0.5">
                {shortModelLabel(block)}
              </div>
            </>
          )}
        </button>
      </div>
    )
  }

  const laneGridColsClass =
    'flex-1 grid grid-cols-[46px_repeat(12,minmax(58px,1fr))_48px] xl:grid-cols-[52px_repeat(12,minmax(68px,1fr))_54px] 2xl:grid-cols-[56px_repeat(12,minmax(76px,1fr))_58px] items-center'

  return (
    <div className="rounded-xl border border-white/10 bg-[#0d0f14] p-3 xl:p-3.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="font-semibold uppercase tracking-wider text-fg-2">
            Path {flow.flowIndex + 1} (flow[{flow.flowIndex}])
          </span>
          <span className="text-[10px] font-mono text-fg-4">
            {hasPathB ? `Path ${flow.flowIndex + 1}A + ${flow.flowIndex + 1}B` : `Path ${flow.flowIndex + 1}A`}
          </span>
        </div>
        <span className="text-[10px] text-fg-4">Click any node to inspect parameters · Scroll horizontally on narrow screens</span>
      </div>

      <div className="overflow-x-auto pb-1.5">
        <div className="min-w-[880px] xl:min-w-[1020px] 2xl:min-w-0 w-full space-y-1">
          {/* Slot Position Ruler (IN, 1..12, OUT) */}
          <div className="flex items-center gap-1.5 xl:gap-2">
            <div className="w-12 xl:w-14 shrink-0" />
            <div className={`${laneGridColsClass} text-[9px] font-mono text-fg-4/70`}>
              {cols.map((col) => (
                <div key={col} className="text-center">
                  {col === 0 ? 'IN' : col === 13 ? 'OUT' : col}
                </div>
              ))}
            </div>
          </div>

          {/* Upper Lane: Path A (path: 0) */}
          <div className="flex items-center gap-1.5 xl:gap-2">
            <div className="w-12 xl:w-14 shrink-0 text-[10px] font-mono font-semibold text-fg-3">
              Path {flow.flowIndex + 1}A
            </div>
            <div className={laneGridColsClass}>
              {cols.map((col) => renderTile(pathAByPos.get(col), col, 0))}
            </div>
          </div>

          {/* Lower Parallel Lane: Path B (path: 1) */}
          {hasPathB && (
            <div className="flex items-center gap-1.5 xl:gap-2 pt-1">
              <div className="w-12 xl:w-14 shrink-0 text-[10px] font-mono font-semibold text-fg-4">
                Path {flow.flowIndex + 1}B
              </div>
              <div className={laneGridColsClass}>
                {cols.map((col) => renderTile(pathBByPos.get(col), col, 1))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function SignalChainCard({
  preset,
  onSaveToLibrary,
  saved = false,
  lockStructure = false,
  previousHspString,
}: SignalChainCardProps) {
// [hx-sonic-linter-ui-golden-v5-7e-s2]
  const { summary, filename, hspString, sonicLint } = preset
  const topology = summary.topology ?? analyzePresetTopology(summary.flows)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedUid, setSelectedUid] = useState<string | null>(null)
  const [lintOpen, setLintOpen] = useState(false)
  const [gpPanelOpen, setGpPanelOpen] = useState(false)
  const [gpSettings, setGpSettings] = useState<GpOscSettings>(() => getGpOscSettings())
  const [gpStatus, setGpStatus] = useState<GpOscStatus>({ state: 'idle' })
  // [hx-gp-osc-lock-parity-v5-8c-s2]
  const [lockedTopologyBaseline, setLockedTopologyBaseline] = useState<GpPresetTopologyFingerprint | null>(() =>
    getLockedGpTopologyBaseline(getGpOscSettings().host, getGpOscSettings().port)
  )
  const currentTopology = computeGpTopologyFingerprintFromSummary(summary)
  const liveTopologyComparison =
    lockStructure && lockedTopologyBaseline
      ? compareGpTopologyFingerprints(lockedTopologyBaseline, currentTopology)
      : null
  const [activeHspString, setActiveHspString] = useState<string>(hspString)
  const [prevPropHsp, setPrevPropHsp] = useState<string>(hspString)
  const [exportPopoverOpen, setExportPopoverOpen] = useState(false)
  const [exportMode, setExportMode] = useState<RackspaceExportMode>(() => (lockStructure ? 'keep' : 'autofill'))
  const [exportingRackspace, setExportingRackspace] = useState(false)
  const exportPopoverRef = useRef<HTMLDivElement | null>(null)
  const radioGroupName = useId()

  if (hspString !== prevPropHsp) {
    setPrevPropHsp(hspString)
    setActiveHspString(hspString)
  }

  useEffect(() => {
    setExportMode(lockStructure ? 'keep' : 'autofill')
    if (lockStructure) {
      const existing = getLockedGpTopologyBaseline(gpSettings.host, gpSettings.port)
      if (!existing) {
        saveLockedGpTopologyBaseline(gpSettings.host, gpSettings.port, currentTopology)
        setLockedTopologyBaseline(currentTopology)
      } else {
        setLockedTopologyBaseline(existing)
      }
      const audit = auditGpBindingsAgainstPresetSummary(summary, gpSettings.bindings)
      if (gpSettings.bindings.length === 0 || audit.mismatchedCount > 0) {
        const extracted = extractGpBindingsFromHspString(activeHspString)
        if (extracted.ok && extracted.bindings.length > 0) {
          const next = { ...gpSettings, bindings: extracted.bindings }
          setGpSettings(next)
          saveGpOscSettings(next)
        }
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lockStructure, activeHspString])

  useEffect(() => {
    if (!exportPopoverOpen) return
    const onDocMouseDown = (ev: MouseEvent) => {
      if (exportPopoverRef.current && !exportPopoverRef.current.contains(ev.target as Node)) {
        setExportPopoverOpen(false)
      }
    }
    const onDocKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setExportPopoverOpen(false)
    }
    document.addEventListener('mousedown', onDocMouseDown)
    document.addEventListener('keydown', onDocKeyDown)
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown)
      document.removeEventListener('keydown', onDocKeyDown)
    }
  }, [exportPopoverOpen])

  const updateGpSettings = (next: GpOscSettings) => {
    setGpSettings(next)
    saveGpOscSettings(next)
  }

  const handleAutoMapGp = () => {
    const suggested = buildSuggestedGpBindingsFromSummary(summary)
    updateGpSettings({ ...gpSettings, bindings: suggested })
    setGpStatus({ state: 'ok', message: `Auto-mapped ${suggested.length} bindings from "${summary.name}".` })
  }

  const handleSyncLockedBaseline = () => {
    saveLockedGpTopologyBaseline(gpSettings.host, gpSettings.port, currentTopology)
    setLockedTopologyBaseline(currentTopology)
    setGpStatus({
      state: 'ok',
      message: `Locked topology baseline updated to "${summary.name}" (#${currentTopology.hash.slice(0, 6)}, ${currentTopology.blockCount} blocks).`,
    })
  }

  const handleExtractFromHsp = () => {
    const extracted = extractGpBindingsFromHspString(activeHspString)
    if (!extracted.ok) {
      setGpStatus({ state: 'error', message: extracted.error ?? 'Failed to extract .hsp controller map.' })
      return
    }
    if (extracted.bindings.length === 0) {
      setGpStatus({
        state: 'error',
        message: 'No MIDI CC or Stadium Native Host Automation assignments found inside this .hsp. Use Auto-Map or Import JSON instead.',
      })
      return
    }
    updateGpSettings({ ...gpSettings, bindings: extracted.bindings })
    if (lockStructure) {
      saveLockedGpTopologyBaseline(gpSettings.host, gpSettings.port, currentTopology)
      setLockedTopologyBaseline(currentTopology)
    }
    const st = extracted.stats
    const sharedNote = st.sharedHandles.length > 0 ? ` · ${st.sharedHandles.length} shared CCs auto-resolved by active block` : ''
    setGpStatus({
      state: 'ok',
      message: `Extracted ${extracted.bindings.length} real .hsp bindings (${st.knobs} Knobs, ${st.switches} Switches, ${st.midiCcs} MIDI CCs / ${st.uniqueMidiCcs} unique)${sharedNote}.`,
    })
  }

  const handleExportRackspace = async () => {
    const autofill = exportMode === 'autofill' || exportMode === 'override'
    const overrideExisting = exportMode === 'override'
    setExportingRackspace(true)
    setGpStatus({
      state: 'sending',
      message: `Building VST3 Rackspace "${summary.name}.rackspace" (mode=${exportMode})...`,
    })
    try {
      const res = await exportGigPerformerRackspace({
        hspString: activeHspString,
        presetName: summary.name,
        autofill,
        overrideExisting,
      })
      downloadBase64ZipFile(res.zipFilename, res.zipBase64)
      setActiveHspString(res.updatedHspString)
      updateGpSettings({ ...gpSettings, bindings: res.bindings })
      saveLockedGpTopologyBaseline(gpSettings.host, gpSettings.port, currentTopology)
      setLockedTopologyBaseline(currentTopology)
      setExportPopoverOpen(false)
      const st = res.stats
      const modeDetails = [
        `${st.widgetCount} widgets`,
        `${st.knobsUsed}/16 Knobs`,
        `${st.switchesUsed}/16 Switches`,
        `${st.midiCcsUsed}/128 CCs`,
        ...(st.autofilledCount > 0 ? [`+${st.autofilledCount} autofilled`] : ['no autofill']),
        ...(st.clearedCount > 0 ? [`${st.clearedCount} overridden`] : []),
        ...(st.cappedSkippedCount > 0 ? [`${st.cappedSkippedCount} capped at 160`] : []),
      ].join(' · ')
      setGpStatus({
        state: 'ok',
        message: `Exported "${res.zipFilename}" (${modeDetails}). Active .hsp & OSC bindings synced.`,
      })
    } catch (err) {
      setGpStatus({
        state: 'error',
        message: err instanceof Error ? err.message : 'Failed to export Gig Performer rackspace.',
      })
    } finally {
      setExportingRackspace(false)
    }
  }

  // [hx-gp-osc-verify-v5-8a-s2]
  const handlePingGp = async (oscHandle: string) => {
    const replyPort = gpSettings.replyPort ?? DEFAULT_GP_OSC_REPLY_PORT
    const verifyDelivery = gpSettings.verifyDelivery !== false
    setGpStatus({ state: 'sending', message: `Pinging /${oscHandle}/SetValue...` })
    try {
      const res = await pingGigPerformerWidget(gpSettings.host, gpSettings.port, oscHandle, 0.75, {
        replyPort,
        verifyDelivery,
      })
      const ver = res.verification
      const pingWarn = Boolean(ver && (ver.state !== 'all_verified' || ver.verifiedCount === 0))
      setGpStatus({
        state: pingWarn ? 'warn' : 'ok',
        message: ver
          ? `Ping ${res.packets[0]?.address ?? oscHandle} = 0.75 → ${ver.summaryMessage}`
          : `Pinged ${res.packets[0]?.address ?? oscHandle} = 0.75 → ${res.host}:${res.port}`,
        result: res,
      })
    } catch (err) {
      setGpStatus({ state: 'error', message: err instanceof Error ? err.message : 'GP ping failed' })
    }
  }

  const hasDiffBaseline = Boolean(previousHspString || Object.keys(getLastGpPushedValues(gpSettings.host, gpSettings.port)).length > 0)

  const ensureBindingsForActivePreset = (current: GpOscSettings): { settings: GpOscSettings; autoInitializedMsg?: string } => {
    if (current.bindings.length > 0) return { settings: current }
    const extracted = extractGpBindingsFromHspString(activeHspString)
    if (extracted.ok && extracted.bindings.length > 0) {
      const next = { ...current, bindings: extracted.bindings }
      updateGpSettings(next)
      return {
        settings: next,
        autoInitializedMsg: `Extracted ${extracted.bindings.length} embedded .hsp controller bindings.`,
      }
    }
    const suggested = buildSuggestedGpBindingsFromSummary(summary)
    const next = { ...current, bindings: suggested }
    updateGpSettings(next)
    return {
      settings: next,
      autoInitializedMsg: `Generated ${suggested.length} starter bindings from "${summary.name}".`,
    }
  }

  const handleCompareWithGp = async () => {
    let active = gpPanelOpen ? gpSettings : getGpOscSettings()
    const ensured = ensureBindingsForActivePreset(active)
    active = ensured.settings
    setGpSettings(active)
    // [hx-gp-osc-bpm-clean-v5-8b]
    const replyPort = active.replyPort ?? DEFAULT_GP_OSC_REPLY_PORT
    setGpStatus({
      state: 'sending',
      message: `Reading live widget values & BPM from Gig Performer (${active.host}:${active.port}, reply :${replyPort})...`,
    })
    try {
      const activeBaseline = lockStructure
        ? (lockedTopologyBaseline ?? getLockedGpTopologyBaseline(active.host, active.port))
        : null
      const res = await comparePresetWithGigPerformer({
        hspString: activeHspString,
        host: active.host,
        port: active.port,
        replyPort,
        lockStructure,
        ...(activeBaseline ? { lockedTopologyBaseline: activeBaseline } : {}),
        bindings: active.bindings,
        sendTempo: active.sendTempo,
        variationIndex: active.variationIndex,
      })
      const ver = res.verification
      const isExact = Boolean(ver?.parityExactMatch)
      if (!isExact) {
        setGpPanelOpen(true)
      }
      setGpStatus({
        state: isExact ? 'ok' : 'warn',
        message: ver
          ? ver.summaryMessage
          : `Compared ${active.bindings.length} bindings against ${res.host}:${res.port}.`,
        result: res,
      })
    } catch (err) {
      setGpPanelOpen(true)
      setGpStatus({
        state: 'error',
        message: err instanceof Error ? err.message : 'Failed to verify parity with Gig Performer',
      })
    }
  }

  const handlePushToGp = async (dryRun = false, modeOverride?: GpOscPushMode) => {
    let active = gpPanelOpen ? gpSettings : getGpOscSettings()
    if (!gpPanelOpen) setGpSettings(active)
    if (active.bindings.length === 0) {
      const ensured = ensureBindingsForActivePreset(active)
      active = ensured.settings
      setGpPanelOpen(true)
      setGpStatus({
        state: 'ok',
        message: `${ensured.autoInitializedMsg ?? 'Initialized bindings.'} Confirm GP host/port & handles, then click Push Diff, Push All, or Check GP Parity.`,
      })
      return
    }
    const effectiveMode: GpOscPushMode = modeOverride ?? active.pushMode ?? 'diff'
    const replyPort = active.replyPort ?? DEFAULT_GP_OSC_REPLY_PORT
    const verifyDelivery = active.verifyDelivery !== false
    const lastVals = getLastGpPushedValues(active.host, active.port)
    setGpStatus({
      state: 'sending',
      message: dryRun
        ? `Previewing (${effectiveMode}) OSC packets...`
        : `Sending (${effectiveMode}) OSC to ${active.host}:${active.port}${verifyDelivery ? ` + 2-way verify (:${replyPort})` : ''}...`,
    })
    try {
      const res = await pushPresetToGigPerformer({
        hspString: activeHspString,
        ...(effectiveMode === 'diff' && previousHspString ? { previousHspString } : {}),
        ...(effectiveMode === 'diff' && Object.keys(lastVals).length > 0 ? { previousValues: lastVals } : {}),
        host: active.host,
        port: active.port,
        replyPort,
        verifyDelivery,
        lockStructure,
        ...(lockStructure && lockedTopologyBaseline ? { lockedTopologyBaseline } : {}),
        bindings: active.bindings,
        mode: effectiveMode,
        batchSize: active.batchSize,
        batchDelayMs: active.batchDelayMs,
        sendTempo: active.sendTempo,
        variationIndex: active.variationIndex,
        dryRun,
      })
      if (!dryRun && res.ok && res.packets.length > 0) {
        const pushedMap: Record<string, number> = {}
        for (const pkt of res.packets) if (pkt.argType === 'f') pushedMap[pkt.address] = pkt.value
        saveLastGpPushedValues(res.host, res.port, pushedMap)
      }
      const unchNote = res.unchangedCount ? ` · ${res.unchangedCount} unchanged` : ''
      const skipNote = res.skippedCount > 0 ? ` · ${res.skippedCount} skipped (.hsp mismatch)` : ''
      const durNote = typeof res.durationMs === 'number' ? ` (${res.durationMs}ms)` : ''
      const ver = res.verification
      const hasDeliveryAlert = Boolean(
        !dryRun &&
          ((ver && (ver.state !== 'all_verified' || ver.presetSkippedCount > 0)) ||
            res.skippedCount > 0)
      )
      if (hasDeliveryAlert && ver && ver.state !== 'all_verified') {
        setGpPanelOpen(true)
      }
      const baseMsg = dryRun
        ? `Dry-run (${effectiveMode}): ${res.sentCount} OSC packets ready${unchNote}${skipNote}`
        : res.sentCount === 0 && effectiveMode === 'diff'
          ? `No parameter changes since last push (${res.unchangedCount ?? 0} unchanged)${ver ? ` · ${ver.summaryMessage}` : '. Click Check GP Parity or Push All to verify GP.'}`
          : `Pushed ${res.sentCount} (${effectiveMode}) OSC values to ${res.host}:${res.port}${unchNote}${skipNote}${durNote}${ver ? ` · ${ver.summaryMessage}` : ''}`
      setGpStatus({
        state: hasDeliveryAlert ? 'warn' : 'ok',
        message: baseMsg,
        result: res,
      })
    } catch (err) {
      setGpPanelOpen(true)
      setGpStatus({ state: 'error', message: err instanceof Error ? err.message : 'Failed to push to Gig Performer' })
    }
  }

  const processingBlocksCount = summary.flows.reduce(
    (acc, f) =>
      acc + f.blocks.filter((b) => b.type !== 'input' && b.type !== 'output').length,
    0
  )

  let selectedBlockInfo: { flowIndex: number; block: DecodedBlockSummary } | null = null
  if (selectedUid) {
    for (const f of summary.flows) {
      for (const b of f.blocks) {
        if (`${f.flowIndex}:${b.blockKey}` === selectedUid) {
          selectedBlockInfo = { flowIndex: f.flowIndex, block: b }
          break
        }
      }
    }
  }

  const handleSelectBlock = (uid: string) => {
    setSelectedUid((prev) => (prev === uid ? null : uid))
  }

    // [hx-hardening-v5-7r-s4]
  const handleDownloadSetupMarkdown = () => {
    if (typeof window === 'undefined') return
    const md = buildPairedPresetMarkdownDoc(preset)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const baseName = (preset.filename || preset.summary.name || 'preset').replace(/\.hsp$/i, '')
    a.href = url
    a.download = `${baseName}.md`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

return (
    <div className="rounded-2xl border border-white/10 bg-surface-2 p-4 space-y-4">
      {/* [hx-hardening-v5-7r-s4] Native DAW Insert, Tuning, Guitar & Paired .md Setup Sheet Bar */}
      {preset.presetInfo && (
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1.5 rounded-lg border border-white/10 bg-black/25 px-2.5 py-1.5 text-[11px] text-fg-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded border border-emerald-400/35 bg-emerald-950/40 px-1.5 py-0.5 font-medium text-emerald-200">
              DAW: {preset.presetInfo.dawInsert}
            </span>
            <span className="rounded border border-sky-400/30 bg-sky-950/35 px-1.5 py-0.5 text-sky-200">
              Tuning: {preset.presetInfo.tuning}
            </span>
            <span className="rounded border border-amber-400/30 bg-amber-950/30 px-1.5 py-0.5 text-amber-200">
              {preset.presetInfo.recommendedGuitar}
            </span>
            {preset.presetInfo.focusBlock && (
              <span className="rounded border border-purple-400/30 bg-purple-950/30 px-1.5 py-0.5 text-purple-200">
                Focus: {preset.presetInfo.focusBlock.flow}:{preset.presetInfo.focusBlock.blockKey}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleDownloadSetupMarkdown}
            title="Download paired Markdown (.md) setup & signal-chain sheet"
            className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-fg-1 transition hover:border-white/30 hover:bg-white/10"
          >
            Export .md Guide
          </button>
        </div>
      )}
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-fg truncate" title={summary.name}>{summary.name}</h3>
          <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-fg-3">
            <span>{summary.tempo} BPM</span>
            <span>•</span>
            <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-fg-2">
              {processingBlocksCount} / 48 blocks (No DSP limit)
            </span>
            {topology && (
              <>
                <span>•</span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                    topology.isTrueKillDryWdw
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : topology.isWdwFamily
                        ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                        : 'border-purple-500/35 bg-purple-500/10 text-purple-300'
                  }`}
                >
                  {topology.shortBadge}
                </span>
              </>
            )}
            {sonicLint && (
              <>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => setLintOpen((v) => !v)}
                  title="Click to inspect deterministic Sonic Linter breakdown"
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    sonicLint.score >= 90
                      ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                      : sonicLint.score >= 75
                        ? 'border-amber-500/45 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                        : 'border-red-500/45 bg-red-500/15 text-red-300 hover:bg-red-500/25'
                  }`}
                >
                  Tone {sonicLint.score}/100 ({sonicLint.grade})
                  {sonicLint.findings.length > 0 ? ` · ${sonicLint.findings.length}` : ''}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-white/10 bg-black/25 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                viewMode === 'grid' ? 'bg-white/15 text-fg' : 'text-fg-3 hover:text-fg'
              }`}
            >
              Plugin Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                viewMode === 'list' ? 'bg-white/15 text-fg' : 'text-fg-3 hover:text-fg'
              }`}
            >
              List
            </button>
          </div>
          {onSaveToLibrary && (
            <button
              type="button"
              onClick={() => onSaveToLibrary(preset)}
              disabled={saved}
              className="rounded-xl border border-white/10 bg-surface-1 px-3 py-1.5 text-xs font-medium text-fg-2 hover:text-fg hover:border-white/20 disabled:opacity-50 transition-colors"
            >
              {saved ? 'Saved' : 'Save to Library'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setGpPanelOpen((prev) => !prev)}
            className={`rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              gpPanelOpen
                ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                : 'border-white/10 bg-surface-1 text-fg-2 hover:text-fg hover:border-white/20'
            }`}
          >
            GP OSC
          </button>
          <button
            type="button"
            onClick={() => void handleCompareWithGp()}
            disabled={gpStatus.state === 'sending'}
            title="Verify whether mapped parameters & BPM in Gig Performer match this .hsp preset (read-only, 0 changes sent)"
            className="rounded-xl border border-indigo-400/45 bg-indigo-500/15 px-2.5 py-1.5 text-xs font-medium text-indigo-200 hover:bg-indigo-500/25 disabled:opacity-50 transition-colors"
          >
            Check GP Parity
          </button>
          <button
            type="button"
            onClick={() => void handlePushToGp(false)}
            disabled={gpStatus.state === 'sending'}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
              lockStructure
                ? 'border-emerald-400/50 bg-emerald-600/85 text-white hover:bg-emerald-500'
                : 'border-emerald-500/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
            }`}
          >
            {gpStatus.state === 'sending' ? 'Pushing…' : 'Push to GP'}
          </button>
          <div ref={exportPopoverRef} className="relative">
            <button
              type="button"
              onClick={() => setExportPopoverOpen((prev) => !prev)}
              disabled={exportingRackspace}
              title="Export Gig Performer 5.0 VST3 .rackspace + matching .hsp bundle (.zip)"
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                exportPopoverOpen
                  ? 'border-purple-400/70 bg-purple-600/90 text-white'
                  : 'border-purple-400/45 bg-purple-500/15 text-purple-200 hover:bg-purple-500/25'
              }`}
            >
              {exportingRackspace ? 'Exporting…' : 'Export Rackspace'}
            </button>
            {exportPopoverOpen && (
              <div className="absolute right-0 top-full z-30 mt-2 w-80 rounded-xl border border-purple-400/35 bg-[#12141c] p-3 shadow-2xl space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-purple-200">
                    Export GP5 Rackspace (.zip)
                  </span>
                  <button
                    type="button"
                    onClick={() => setExportPopoverOpen(false)}
                    className="rounded px-1.5 py-0.5 text-[11px] text-fg-4 hover:text-fg"
                  >
                    ✕
                  </button>
                </div>
                <p className="text-[11px] text-fg-3 leading-snug">
                  Bundles <span className="font-mono text-fg-2">{summary.name}.rackspace</span> (VST3) + matching <span className="font-mono text-fg-2">.hsp</span> (hard cap: 160 slots).
                </p>
                <div className="space-y-1.5" role="radiogroup" aria-label="Controller assignment mode">
                  {RACKSPACE_EXPORT_MODES.map((opt) => {
                    const active = exportMode === opt.value
                    return (
                      <label
                        key={opt.value}
                        className={`flex items-start gap-2 rounded-lg border p-2 cursor-pointer transition-colors ${
                          active
                            ? 'border-purple-400/60 bg-purple-500/15'
                            : 'border-white/10 bg-white/5 hover:border-white/20'
                        }`}
                      >
                        <input
                          type="radio"
                          name={radioGroupName}
                          value={opt.value}
                          checked={active}
                          onChange={() => setExportMode(opt.value)}
                          className="mt-0.5 accent-purple-500"
                        />
                        <div className="min-w-0">
                          <div className="font-medium text-fg text-[11px]">{opt.title}</div>
                          <div className="text-[10px] text-fg-3 leading-snug mt-0.5">{opt.desc}</div>
                        </div>
                      </label>
                    )
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => void handleExportRackspace()}
                  disabled={exportingRackspace}
                  className="w-full rounded-lg border border-purple-400/55 bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-purple-500 disabled:opacity-50 transition-colors"
                >
                  {exportingRackspace ? 'Building .zip…' : 'Download Rackspace (.zip)'}
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => downloadHspFile(filename, activeHspString)}
            className="rounded-xl bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity"
          >
            Download .hsp
          </button>
        </div>
      </div>

      {gpStatus.state !== 'idle' && !gpPanelOpen && gpStatus.message && (
        <div
          className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
            gpStatus.state === 'error'
              ? 'border-red-500/40 bg-red-500/10 text-red-200'
              : gpStatus.state === 'warn'
                ? 'border-amber-400/45 bg-amber-500/10 text-amber-100'
                : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
          }`}
        >
          <span>{gpStatus.message}</span>
          <button type="button" onClick={() => setGpPanelOpen(true)} className="text-[11px] underline shrink-0">
            Inspect Report
          </button>
        </div>
      )}

      {gpPanelOpen && (
        <GpOscDrawer
          summary={summary}
          lockStructure={lockStructure}
          hasDiffBaseline={hasDiffBaseline}
          lockedTopologyBaseline={lockedTopologyBaseline}
          liveTopologyComparison={liveTopologyComparison}
          settings={gpSettings}
          status={gpStatus}
          onUpdateSettings={updateGpSettings}
          onAutoMap={handleAutoMapGp}
          onExtractFromHsp={handleExtractFromHsp}
          onSyncLockedBaseline={handleSyncLockedBaseline}
          onImportNotice={setGpStatus}
          onPing={(h) => void handlePingGp(h)}
          onPush={(dry, mode) => void handlePushToGp(dry, mode)}
          onCompareParity={() => void handleCompareWithGp()}
        />
      )}

      {sonicLint && lintOpen && (
        <div className="rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-fg">
              Sonic Linter Scorecard — {sonicLint.score}/100 (Grade {sonicLint.grade})
            </span>
            <button
              type="button"
              onClick={() => setLintOpen(false)}
              className="text-[11px] text-fg-4 hover:text-fg"
            >
              Hide
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 flex items-center justify-between">
              <span className="text-fg-3">Amp &amp; Feel</span>
              <span className="font-mono font-semibold text-fg">{sonicLint.categoryScores.amp_feel}/25</span>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 flex items-center justify-between">
              <span className="text-fg-3">Cab &amp; Stereo</span>
              <span className="font-mono font-semibold text-fg">{sonicLint.categoryScores.cab_stereo}/25</span>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 flex items-center justify-between">
              <span className="text-fg-3">Gain &amp; Headroom</span>
              <span className="font-mono font-semibold text-fg">{sonicLint.categoryScores.gain_headroom}/25</span>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 flex items-center justify-between">
              <span className="text-fg-3">Playability</span>
              <span className="font-mono font-semibold text-fg">{sonicLint.categoryScores.playability}/25</span>
            </div>
          </div>
          {sonicLint.findings.length === 0 ? (
            <div className="text-[11px] text-emerald-300">
              All deterministic Native-plugin tone checks passed with zero findings.
            </div>
          ) : (
            <ul className="space-y-1 text-[11px]">
              {sonicLint.findings.map((f, idx) => (
                <li key={`${f.id}-${idx}`} className="flex items-start gap-2 text-fg-2">
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-mono uppercase ${
                      f.severity === 'error'
                        ? 'bg-red-500/20 text-red-300'
                        : f.severity === 'warn'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-sky-500/20 text-sky-300'
                    }`}
                  >
                    {f.severity}
                  </span>
                  <span>
                    {f.blockRef ? <code className="text-fg-3 mr-1">[{f.blockRef}]</code> : null}
                    {f.message}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Snapshots Bar */}
      <div className="flex flex-wrap items-center gap-1.5">
        {summary.snapshots.map((snap) => {
          const isActive = snap.index === summary.activeSnapshot
          return (
            <div
              key={snap.index}
              className={`rounded-lg px-2 py-1 text-[11px] border ${
                isActive
                  ? 'border-accent/60 bg-accent/15 text-fg font-medium'
                  : snap.valid
                    ? 'border-white/10 bg-black/20 text-fg-3'
                    : 'border-white/5 bg-black/10 text-fg-4 opacity-50'
              }`}
            >
              {snap.index + 1}: {snap.name}
            </div>
          )
        })}
      </div>

      {/* Topology & I/O Bus Map */}
      {topology && (topology.hostOutputBusCount > 1 || topology.hostInputCount > 1) && (
        <div className="rounded-xl border border-white/10 bg-black/25 px-3 py-2.5 space-y-1.5 text-xs">
          <div className="text-[11px] font-medium text-fg-2">{topology.description}</div>
          <div className="flex flex-wrap gap-1.5">
            {topology.buses.map((bus, bIdx) => (
              <span
                key={bIdx}
                className="rounded-lg border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-fg-3 font-mono"
              >
                {bus.label} (Path {bus.flowIndex + 1}{bus.path === 0 ? 'A' : 'B'} · {bus.flowIndex}:{bus.outputBlockKey})
              </span>
            ))}
          </div>
          {topology.wdwImprovementHints.length > 0 && (
            <div className="text-[11px] text-amber-300/90 pt-0.5">
              W/D/W Note: {topology.wdwImprovementHints.join(' ')}
            </div>
          )}
        </div>
      )}

      {/* Horizontal Plugin Signal Flow Grid View */}
      {viewMode === 'grid' ? (
        <div className="space-y-2">
          {summary.flows.map((flow, idx) => (
            <div key={flow.flowIndex} className="space-y-2">
              <PluginPathLane
                flow={flow}
                selectedUid={selectedUid}
                onSelectBlock={handleSelectBlock}
              />
              {idx === 0 && summary.flows.length > 1 && topology?.crossFlowBridge && (
                <div className="flex items-center justify-center gap-2 text-[10px] font-mono text-purple-300/90 py-0.5">
                  <span>↓ Cross-Path Bridge (Path 1 → Path 2) ↓</span>
                </div>
              )}
            </div>
          ))}

          {/* Plugin Bottom Edit Panel (Selected Block Parameters) */}
          {selectedBlockInfo && (
            <div className="rounded-xl border border-white/15 bg-black/35 p-3 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-fg-2">
                    Path {selectedBlockInfo.flowIndex + 1}{selectedBlockInfo.block.path === 0 ? 'A' : 'B'} · {selectedBlockInfo.flowIndex}:{selectedBlockInfo.block.blockKey} @ pos {selectedBlockInfo.block.position}
                  </span>
                  <span className="font-mono font-semibold text-fg">
                    {selectedBlockInfo.block.slots[0]?.modelId ?? selectedBlockInfo.block.blockKey}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                      selectedBlockInfo.block.enabled
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-white/10 text-fg-4'
                    }`}
                  >
                    {selectedBlockInfo.block.enabled ? 'ON' : 'BYPASSED'}
                  </span>
                  {typeof selectedBlockInfo.block.trails === 'boolean' && (
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-fg-3">
                      Trails: {selectedBlockInfo.block.trails ? 'On' : 'Off'}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedUid(null)}
                  className="rounded-lg border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-fg-3 hover:text-fg"
                >
                  Close
                </button>
              </div>

              {selectedBlockInfo.block.slots.map((slot, sIdx) => (
                <div key={sIdx} className="space-y-1">
                  {selectedBlockInfo.block.slots.length > 1 && (
                    <div className="text-[10px] font-semibold text-fg-3">
                      Slot {sIdx + 1}: {slot.modelId}
                    </div>
                  )}
                  {Object.keys(slot.params).length === 0 ? (
                    <div className="text-[11px] text-fg-4">No editable parameters on this node.</div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 2xl:grid-cols-8 gap-2 pt-1">
                      {Object.entries(slot.params).map(([k, v]) => (
                        <div
                          key={k}
                          className="rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 flex flex-col justify-between"
                        >
                          <span className="text-[10px] text-fg-3 truncate">{k}</span>
                          <span className="font-mono text-xs font-semibold text-fg mt-0.5">
                            {formatParamValue(v, k)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Detailed Stacked List View */
        <div className="space-y-3">
          {summary.flows.map((flow) => {
            const hasDualInputs = flow.blocks.filter((b) => b.type === 'input').length > 1
            const isNotableOutput = (b: DecodedBlockSummary) =>
              b.type === 'output' &&
              ((b.slots[0]?.modelId ?? '').startsWith('P35_OutputPath2') ||
                (topology?.hostOutputBusCount ?? 1) > 1)
            const pathA = flow.blocks.filter(
              (b) =>
                b.path === 0 &&
                (b.type !== 'input' || hasDualInputs) &&
                (b.type !== 'output' || isNotableOutput(b))
            )
            const pathB = flow.blocks.filter(
              (b) =>
                b.path === 1 &&
                (b.type !== 'input' || hasDualInputs) &&
                (b.type !== 'output' || isNotableOutput(b))
            )

            return (
              <div
                key={flow.flowIndex}
                className="rounded-xl border border-white/10 bg-black/20 p-3 space-y-2.5"
              >
                <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-3">
                  Path {flow.flowIndex + 1} (flow[{flow.flowIndex}])
                </div>

                {pathA.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-medium text-fg-4">Path {flow.flowIndex + 1}A (Main)</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {pathA.map((b) => (
                        <BlockNode key={b.blockKey} block={b} />
                      ))}
                    </div>
                  </div>
                )}

                {pathB.length > 0 && (
                  <div className="space-y-1.5 pt-1 border-t border-white/5">
                    <div className="text-[10px] font-medium text-fg-4">Path {flow.flowIndex + 1}B (Parallel)</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {pathB.map((b) => (
                        <BlockNode key={b.blockKey} block={b} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
