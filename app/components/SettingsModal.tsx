'use client'

import { useState } from 'react'
import type { AiProvider, AiSettings } from '@/lib/types'
import { saveAiSettings } from '@/lib/storage'

interface SettingsModalProps {
  initialSettings: AiSettings
  onClose: () => void
  onSaved: (settings: AiSettings) => void
}

export const PROVIDER_MODELS: Record<AiProvider, { label: string; models: string[] }> = {
  gemini: {
    label: 'Google Gemini',
    models: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-3.1-flash-lite'],
  },
  anthropic: {
    label: 'Anthropic Claude',
    models: ['claude-sonnet-4-6', 'claude-haiku-4-5'],
  },
  openai: {
    label: 'OpenAI',
    models: ['gpt-5-mini', 'gpt-4.1'],
  },
}

export default function SettingsModal({
  initialSettings,
  onClose,
  onSaved,
}: SettingsModalProps) {
  const [provider, setProvider] = useState<AiProvider>(initialSettings.provider)
  const [model, setModel] = useState<string>(initialSettings.model)
  const [customModel, setCustomModel] = useState<string>(() => {
    const presets = PROVIDER_MODELS[initialSettings.provider].models
    return presets.includes(initialSettings.model) ? '' : initialSettings.model
  })
  const [apiKey, setApiKey] = useState<string>(initialSettings.apiKey)
  const [tavilyApiKey, setTavilyApiKey] = useState<string>(
    initialSettings.tavilyApiKey ?? ''
  )
  const [showKey, setShowKey] = useState(false)
  const [showTavily, setShowTavily] = useState(false)

  const handleProviderChange = (next: AiProvider) => {
    setProvider(next)
    setModel(PROVIDER_MODELS[next].models[0])
    setCustomModel('')
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const resolvedModel = customModel.trim() || model
    const next: AiSettings = {
      provider,
      model: resolvedModel,
      apiKey: apiKey.trim(),
      tavilyApiKey: tavilyApiKey.trim(),
    }
    saveAiSettings(next)
    onSaved(next)
    onClose()
  }

  const presetModels = PROVIDER_MODELS[provider].models

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-white/15 bg-surface-1 p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-fg">AI Provider &amp; API Key</h2>
            <p className="text-[11px] text-fg-3 mt-0.5">
              Bring your own key (stored locally in this browser).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-xs text-fg-3 hover:text-fg"
          >
            ✕
          </button>
        </div>

        {/* Provider */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-fg-2">Cloud AI Provider</label>
          <div className="grid grid-cols-3 gap-1.5">
            {(Object.keys(PROVIDER_MODELS) as AiProvider[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleProviderChange(p)}
                className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors ${
                  provider === p
                    ? 'border-accent bg-accent/15 text-fg'
                    : 'border-white/10 bg-surface-2 text-fg-3 hover:text-fg'
                }`}
              >
                {PROVIDER_MODELS[p].label.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Preset Model */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-fg-2">Model</label>
          <select
            value={presetModels.includes(model) ? model : presetModels[0]}
            onChange={(e) => {
              setModel(e.target.value)
              setCustomModel('')
            }}
            className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
          >
            {presetModels.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        {/* Custom Model ID */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-fg-2">
            Custom Model ID <span className="text-fg-4">(optional override)</span>
          </label>
          <input
            type="text"
            value={customModel}
            onChange={(e) => setCustomModel(e.target.value)}
            placeholder="e.g. gemini-2.5-pro or claude-opus-4-6"
            className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
          />
        </div>

        {/* Personal API Key */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-medium text-fg-2">Personal API Key</label>
            {apiKey && (
              <button
                type="button"
                onClick={() => setApiKey('')}
                className="text-[11px] text-fg-4 hover:text-red-400"
              >
                Clear
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Leave blank to use .env.local fallback"
              className="flex-1 rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-[11px] text-fg-3 hover:text-fg"
            >
              {showKey ? 'Hide' : 'Show'}
            </button>
          </div>
          <p className="text-[10px] text-fg-4">
            Stored only in this browser&apos;s localStorage. Leaves .env.local as fallback when blank.
          </p>
        </div>

        {/* Optional Tavily Key */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-medium text-fg-2">
              Tavily API Key <span className="text-fg-4">(optional web rig search)</span>
            </label>
            {tavilyApiKey && (
              <button
                type="button"
                onClick={() => setTavilyApiKey('')}
                className="text-[11px] text-fg-4 hover:text-red-400"
              >
                Clear
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type={showTavily ? 'text' : 'password'}
              value={tavilyApiKey}
              onChange={(e) => setTavilyApiKey(e.target.value)}
              placeholder="tvly-... (optional)"
              className="flex-1 rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowTavily((v) => !v)}
              className="rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-[11px] text-fg-3 hover:text-fg"
            >
              {showTavily ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 px-3.5 py-2 text-xs text-fg-2 hover:text-fg"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  )
}
