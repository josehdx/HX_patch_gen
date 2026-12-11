'use client'

import { useState } from 'react'
import type { DecodedBlockSummary, HspPresetResult } from '@/lib/types'
import { downloadHspFile } from '@/lib/api'
import { analyzePresetTopology } from '@/lib/preset-topology'

interface SignalChainCardProps {
  preset: HspPresetResult
  onSaveToLibrary?: (preset: HspPresetResult) => void
  saved?: boolean
}

const TYPE_STYLES: Record<string, string> = {
  amp: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  cab: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  fx: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
  split: 'border-purple-500/40 bg-purple-500/10 text-purple-300',
  join: 'border-purple-500/40 bg-purple-500/10 text-purple-300',
}

function formatParamValue(val: number | boolean | string): string {
  if (typeof val === 'boolean') return val ? 'On' : 'Off'
  if (typeof val === 'number') {
    if (Number.isInteger(val)) return String(val)
    return val.toFixed(2)
  }
  return String(val)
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
        {primarySlot && Object.keys(primarySlot.params).length > 0 && (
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
                    <span className="font-mono text-fg">{formatParamValue(v)}</span>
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

export default function SignalChainCard({
  preset,
  onSaveToLibrary,
  saved = false,
}: SignalChainCardProps) {
  const { summary, filename, hspString } = preset
  const topology = summary.topology ?? analyzePresetTopology(summary.flows)

  const processingBlocksCount = summary.flows.reduce(
    (acc, f) =>
      acc + f.blocks.filter((b) => b.type !== 'input' && b.type !== 'output').length,
    0
  )

  return (
    <div className="rounded-2xl border border-white/10 bg-surface-2 p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-fg">{summary.name}</h3>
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
          </div>
        </div>

        <div className="flex items-center gap-2">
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
            onClick={() => downloadHspFile(filename, hspString)}
            className="rounded-xl bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity"
          >
            Download .hsp
          </button>
        </div>
      </div>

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

      {/* Topology & Output Bus Map */}
      {topology && topology.hostOutputBusCount > 1 && (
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

      {/* Flows & Paths */}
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
    </div>
  )
}
