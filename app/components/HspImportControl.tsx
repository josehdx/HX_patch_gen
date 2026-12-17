'use client'
// [hx-tier2-stage2-import]

import { useRef, useState } from 'react'
import { decodeHspFile } from '@/lib/api'
import type { HspPresetResult } from '@/lib/types'

interface HspImportControlProps {
  onImported: (preset: HspPresetResult) => void
  compact?: boolean
}

export default function HspImportControl({
  onImported,
  compact = false,
}: HspImportControlProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFile = async (file: File) => {
    setError(null)
    setLoading(true)
    try {
      const result = await decodeHspFile(file)
      onImported({
        filename: result.filename,
        hspString: result.hspString,
        summary: result.summary,
        document: result.document,
        ...(result.sonicLint ? { sonicLint: result.sonicLint } : {}),
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import .hsp file')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-1.5">
      <input
        ref={inputRef}
        type="file"
        accept=".hsp,application/octet-stream"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
          e.target.value = ''
        }}
      />

      {compact ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          title="Import .hsp preset"
          className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs font-medium text-fg-2 hover:text-fg hover:border-white/20 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Importing…' : 'Import .hsp'}
        </button>
      ) : (
        <div
          role="button"
          tabIndex={0}
          aria-disabled={loading}
          onDragOver={(e) => {
            e.preventDefault()
            if (!loading) setDragging(true)
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setDragging(false)
            }
          }}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            if (loading) return
            const file = e.dataTransfer.files?.[0]
            if (file) handleFile(file)
          }}
          onClick={() => {
            if (!loading) inputRef.current?.click()
          }}
          onKeyDown={(e) => {
            if (!loading && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault()
              inputRef.current?.click()
            }
          }}
          className={`cursor-pointer rounded-2xl border border-dashed p-4 text-center transition-colors ${
            dragging
              ? 'border-accent bg-accent/10 text-fg'
              : 'border-white/15 bg-surface-2/60 text-fg-3 hover:border-white/30 hover:text-fg-2'
          }`}
        >
          <div className="text-xs font-medium">
            {loading ? 'Decoding .hsp preset…' : 'Drop a .hsp file here or click to import'}
          </div>
          <div className="text-[11px] opacity-70 mt-0.5">
            Inspect signal chain and remix with Helix Stadium Native AI
          </div>
        </div>
      )}

      {error && <div className="text-xs text-red-400">{error}</div>}
    </div>
  )
}
