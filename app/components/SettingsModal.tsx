// [hx-custom-cloud-models-v5-9a]
'use client'

import { useEffect, useMemo, useState } from 'react'
import type { AiProvider, AiSettings, WebSearchMode } from '@/lib/types'
import { sanitizeCustomModelsByProvider, saveAiSettings } from '@/lib/storage'

interface SettingsModalProps {
  initialSettings: AiSettings
  onClose: () => void
  onSaved: (settings: AiSettings) => void
}

interface LiveCloudModelOption {
  id: string
  label?: string
}

export const PROVIDER_MODELS: Record<AiProvider, { label: string; models: string[] }> = {
  // [hx-gemini-models-v2]
  gemini: {
    label: 'Google Gemini',
    models: ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-3-flash-preview'],
  },
  anthropic: {
    label: 'Anthropic Claude',
    models: ['claude-sonnet-4-6', 'claude-haiku-4-5'],
  },
  openai: {
    label: 'OpenAI',
    models: ['gpt-5-mini', 'gpt-4.1'],
  },
  local: {
    label: 'Local LLM (Ollama / LM Studio)',
    models: ['qwen3.5', 'qwen2.5-coder-14b-instruct-mlx', 'qwen2.5:14b', 'llama3.1:8b'],
  },
}

const WEB_SEARCH_MODES: { id: WebSearchMode; label: string }[] = [
  { id: 'auto', label: 'Auto (Tavily if key set, else DuckDuckGo)' },
  { id: 'tavily', label: 'Tavily API' },
  { id: 'duckduckgo', label: 'DuckDuckGo (Free, no key)' },
  { id: 'searxng', label: 'Local SearXNG' },
  { id: 'off', label: 'Off' },
]

function cleanModelSlug(raw: string): string {
  return raw.trim().replace(/^models\//i, '')
}

export default function SettingsModal({
  initialSettings,
  onClose,
  onSaved,
}: SettingsModalProps) {
  const [provider, setProvider] = useState<AiProvider>(initialSettings.provider)
  const [customModelsByProvider, setCustomModelsByProvider] = useState<Partial<Record<AiProvider, string[]>>>(() => {
    const base = sanitizeCustomModelsByProvider(initialSettings.customModelsByProvider)
    const initSlug = cleanModelSlug(initialSettings.model || '')
    const presets = PROVIDER_MODELS[initialSettings.provider].models
    if (initSlug && !presets.includes(initSlug)) {
      const existing = base[initialSettings.provider] ?? []
      if (!existing.some((m: string) => m.toLowerCase() === initSlug.toLowerCase())) {
        return { ...base, [initialSettings.provider]: [initSlug, ...existing] }
      }
    }
    return base
  })
  const [model, setModel] = useState<string>(
    cleanModelSlug(initialSettings.model) || PROVIDER_MODELS[initialSettings.provider].models[0]
  )
  const [customModelDraft, setCustomModelDraft] = useState<string>('')
  const [apiKey, setApiKey] = useState<string>(initialSettings.apiKey)
  const [localBaseUrl, setLocalBaseUrl] = useState<string>(
    initialSettings.localBaseUrl || 'http://127.0.0.1:1234/v1'
  )
  const [detectedModels, setDetectedModels] = useState<string[]>([])
  const [detectStatus, setDetectStatus] = useState<{
    state: 'idle' | 'loading' | 'ok' | 'error'
    message?: string
  }>({ state: 'idle' })

  const [cloudModelsByProvider, setCloudModelsByProvider] = useState<
    Partial<Record<Exclude<AiProvider, 'local'>, LiveCloudModelOption[]>>
  >({})
  const [cloudFetchStatus, setCloudFetchStatus] = useState<{
    state: 'idle' | 'loading' | 'ok' | 'error'
    message?: string
  }>({ state: 'idle' })

  const [webSearchMode, setWebSearchMode] = useState<WebSearchMode>(
    initialSettings.webSearchMode ?? 'auto'
  )
  const [tavilyApiKey, setTavilyApiKey] = useState<string>(
    initialSettings.tavilyApiKey ?? ''
  )
  const [searxngUrl, setSearxngUrl] = useState<string>(
    initialSettings.searxngUrl || 'http://127.0.0.1:8080'
  )

  const [showKey, setShowKey] = useState(false)
  const [showTavily, setShowTavily] = useState(false)
  const [targetVersion, setTargetVersion] = useState<string>(
    initialSettings.targetVersion || '1.4.0'
  )
  const [catalogMeta, setCatalogMeta] = useState<{
    availableVersions: string[]
    countsByVersion: Record<string, number>
  }>({
    availableVersions: ['1.3.3.1', '1.4.0'],
    countsByVersion: {},
  })

  // [hx-tier2-stage2-settings]
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  useEffect(() => {
    fetch('/api/catalog-meta')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.availableVersions) && d.availableVersions.length > 0) {
          setCatalogMeta({
            availableVersions: d.availableVersions,
            countsByVersion: d.countsByVersion ?? {},
          })
        }
      })
      .catch(() => {})
  }, [])

  const savedCustomForProvider = useMemo(
    () => customModelsByProvider[provider] ?? [],
    [customModelsByProvider, provider]
  )

  const liveCloudForProvider = useMemo(
    () => (provider === 'local' ? [] : cloudModelsByProvider[provider] ?? []),
    [cloudModelsByProvider, provider]
  )

  const dropdownOptions = useMemo(() => {
    const out: Array<{ id: string; text: string }> = []
    const seen = new Set<string>()
    const addOpt = (id: string, suffix?: string) => {
      const slug = cleanModelSlug(id)
      if (!slug) return
      const low = slug.toLowerCase()
      if (seen.has(low)) return
      seen.add(low)
      out.push({ id: slug, text: suffix ? `${slug} — ${suffix}` : slug })
    }

    for (const cm of savedCustomForProvider) {
      const liveMeta = liveCloudForProvider.find((lm) => lm.id.toLowerCase() === cm.toLowerCase())
      addOpt(cm, liveMeta?.label ? `${liveMeta.label} (saved)` : 'saved')
    }

    if (provider === 'local' && detectedModels.length > 0) {
      for (const dm of detectedModels) addOpt(dm)
    } else if (provider !== 'local' && liveCloudForProvider.length > 0) {
      for (const lm of liveCloudForProvider) addOpt(lm.id, lm.label)
    }

    for (const pm of PROVIDER_MODELS[provider].models) {
      addOpt(pm)
    }

    if (model && !seen.has(model.toLowerCase())) {
      addOpt(model, 'active')
    }
    return out
  }, [provider, savedCustomForProvider, liveCloudForProvider, detectedModels, model])

  const handleProviderChange = (next: AiProvider) => {
    setProvider(next)
    const savedNext = customModelsByProvider[next] ?? []
    const liveNext = next === 'local' ? detectedModels : (cloudModelsByProvider[next] ?? []).map((m) => m.id)
    setModel(savedNext[0] || liveNext[0] || PROVIDER_MODELS[next].models[0])
    setCustomModelDraft('')
    setDetectStatus({ state: 'idle' })
    setCloudFetchStatus({ state: 'idle' })
  }

  const addCustomModelBookmark = (rawSlug: string, selectIt = true): Partial<Record<AiProvider, string[]>> => {
    const slug = cleanModelSlug(rawSlug)
    if (!slug) return customModelsByProvider
    const cur = customModelsByProvider[provider] ?? []
    const nextList = [slug, ...cur.filter((m: string) => m.toLowerCase() !== slug.toLowerCase())].slice(0, 25)
    const nextMap: Partial<Record<AiProvider, string[]>> = {
      ...customModelsByProvider,
      [provider]: nextList,
    }
    setCustomModelsByProvider(nextMap)
    if (selectIt) {
      setModel(slug)
      setCustomModelDraft('')
    }
    return nextMap
  }

  const removeCustomModelBookmark = (slugToRemove: string) => {
    const cur = customModelsByProvider[provider] ?? []
    const nextList = cur.filter((m: string) => m.toLowerCase() !== slugToRemove.toLowerCase())
    const nextMap: Partial<Record<AiProvider, string[]>> = {
      ...customModelsByProvider,
      [provider]: nextList,
    }
    setCustomModelsByProvider(nextMap)
    if (model.toLowerCase() === slugToRemove.toLowerCase()) {
      setModel(nextList[0] || PROVIDER_MODELS[provider].models[0])
    }
  }

  const handleDetectModels = async () => {
    setDetectStatus({ state: 'loading', message: 'Connecting…' })
    try {
      const res = await fetch('/api/local-models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ baseUrl: localBaseUrl }),
      })
      const data = (await res.json()) as { ok: boolean; models?: string[]; error?: string }
      if (!data.ok || !data.models) {
        setDetectStatus({
          state: 'error',
          message: data.error ?? 'Could not reach local server',
        })
        return
      }
      setDetectedModels(data.models)
      if (data.models.length > 0) {
        setModel(data.models[0])
        setCustomModelDraft('')
      }
      setDetectStatus({
        state: 'ok',
        message: `Connected (${data.models.length} model${data.models.length === 1 ? '' : 's'})`,
      })
    } catch {
      setDetectStatus({ state: 'error', message: 'Failed to detect local models' })
    }
  }

  const handleFetchCloudModels = async () => {
    if (provider === 'local') return
    setCloudFetchStatus({ state: 'loading', message: `Fetching ${PROVIDER_MODELS[provider].label} models…` })
    try {
      const res = await fetch('/api/cloud-models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, apiKey: apiKey.trim() }),
      })
      const data = (await res.json()) as {
        ok: boolean
        models?: LiveCloudModelOption[]
        error?: string
      }
      if (!data.ok || !Array.isArray(data.models)) {
        setCloudFetchStatus({
          state: 'error',
          message: data.error ?? 'Could not fetch live models',
        })
        return
      }
      setCloudModelsByProvider((prev) => ({ ...prev, [provider]: data.models ?? [] }))
      setCloudFetchStatus({
        state: 'ok',
        message:
          data.models.length > 0
            ? `Loaded ${data.models.length} live model${data.models.length === 1 ? '' : 's'} into dropdown`
            : 'Connected, but no text/tool models were returned',
      })
    } catch {
      setCloudFetchStatus({ state: 'error', message: 'Failed to fetch live models' })
    }
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const draftSlug = cleanModelSlug(customModelDraft)
    const resolvedModel = draftSlug || cleanModelSlug(model) || PROVIDER_MODELS[provider].models[0]
    let nextCustomMap = customModelsByProvider
    const isBuiltIn = PROVIDER_MODELS[provider].models.some(
      (m) => m.toLowerCase() === resolvedModel.toLowerCase()
    )
    if (draftSlug || !isBuiltIn) {
      nextCustomMap = addCustomModelBookmark(resolvedModel, false)
    }
    const next: AiSettings = {
      provider,
      model: resolvedModel,
      apiKey: apiKey.trim(),
      tavilyApiKey: tavilyApiKey.trim(),
      localBaseUrl: localBaseUrl.trim() || 'http://127.0.0.1:1234/v1',
      webSearchMode,
      searxngUrl: searxngUrl.trim() || 'http://127.0.0.1:8080',
      targetVersion,
      customModelsByProvider: sanitizeCustomModelsByProvider(nextCustomMap),
    }
    saveAiSettings(next)
    onSaved(next)
    onClose()
  }

  const draftTrimmed = cleanModelSlug(customModelDraft)
  const selectValue = draftTrimmed
    ? '__custom_draft__'
    : dropdownOptions.some((o) => o.id === model)
      ? model
      : dropdownOptions[0]?.id ?? ''

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-surface-1 p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-fg">AI Provider &amp; Settings</h2>
            <p className="text-[11px] text-fg-3 mt-0.5">
              Cloud BYOK or Local LLM (stored in this browser).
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
          <label className="block text-xs font-medium text-fg-2">AI Provider</label>
          <div className="grid grid-cols-4 gap-1.5">
            {(Object.keys(PROVIDER_MODELS) as AiProvider[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleProviderChange(p)}
                className={`rounded-xl border px-2 py-2 text-xs font-medium transition-colors ${
                  provider === p
                    ? 'border-accent bg-accent/15 text-fg'
                    : 'border-white/10 bg-surface-2 text-fg-3 hover:text-fg'
                }`}
              >
                {p === 'local' ? 'Local' : PROVIDER_MODELS[p].label.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Local Server URL + Detect */}
        {provider === 'local' && (
          <div className="space-y-2 rounded-xl border border-white/10 bg-surface-2/60 p-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-fg-2">Local Server URL</label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLocalBaseUrl('http://127.0.0.1:11434/v1')}
                  className="rounded-lg border border-white/10 bg-surface-1 px-2 py-0.5 text-[10px] text-fg-2 hover:text-fg"
                >
                  Ollama
                </button>
                <button
                  type="button"
                  onClick={() => setLocalBaseUrl('http://127.0.0.1:1234/v1')}
                  className="rounded-lg border border-white/10 bg-surface-1 px-2 py-0.5 text-[10px] text-fg-2 hover:text-fg"
                >
                  LM Studio
                </button>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={localBaseUrl}
                onChange={(e) => setLocalBaseUrl(e.target.value)}
                placeholder="http://127.0.0.1:11434/v1"
                className="flex-1 rounded-xl border border-white/10 bg-surface-1 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
              />
              <button
                type="button"
                onClick={handleDetectModels}
                disabled={detectStatus.state === 'loading'}
                className="rounded-xl bg-accent px-3 py-2 text-[11px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                {detectStatus.state === 'loading' ? '…' : 'Detect'}
              </button>
            </div>
            {detectStatus.state !== 'idle' && (
              <div
                className={`text-[11px] ${
                  detectStatus.state === 'ok'
                    ? 'text-emerald-400'
                    : detectStatus.state === 'error'
                      ? 'text-red-400'
                      : 'text-fg-3'
                }`}
              >
                {detectStatus.message}
              </div>
            )}
          </div>
        )}

        {/* Model Dropdown + Live Fetch for Cloud */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label className="block text-xs font-medium text-fg-2">Model</label>
            {provider !== 'local' && (
              <button
                type="button"
                onClick={() => void handleFetchCloudModels()}
                disabled={cloudFetchStatus.state === 'loading'}
                title="Query the provider's API using your key (or .env.local fallback) to load exact available model IDs"
                className="rounded-lg border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-50"
              >
                {cloudFetchStatus.state === 'loading' ? 'Fetching…' : 'Fetch Live Models'}
              </button>
            )}
          </div>
          <select
            value={selectValue}
            onChange={(e) => {
              if (e.target.value === '__custom_draft__') return
              setModel(e.target.value)
              setCustomModelDraft('')
            }}
            className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
          >
            {draftTrimmed && (
              <option value="__custom_draft__">Custom: {draftTrimmed}</option>
            )}
            {dropdownOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.text}
              </option>
            ))}
          </select>
          {provider !== 'local' && cloudFetchStatus.state !== 'idle' && (
            <div
              className={`text-[11px] ${
                cloudFetchStatus.state === 'ok'
                  ? 'text-emerald-400'
                  : cloudFetchStatus.state === 'error'
                    ? 'text-red-400'
                    : 'text-fg-3'
              }`}
            >
              {cloudFetchStatus.message}
            </div>
          )}
        </div>

        {/* Manual Custom Model Entry + Saved Bookmarks */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-fg-2">
            Add / Enter Custom Model ID <span className="text-fg-4">(no code update needed)</span>
          </label>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={customModelDraft}
              onChange={(e) => setCustomModelDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && draftTrimmed) {
                  e.preventDefault()
                  addCustomModelBookmark(draftTrimmed, true)
                }
              }}
              placeholder={
                provider === 'local'
                  ? 'e.g. qwen3.5, qwen2.5-coder-14b-instruct-mlx'
                  : provider === 'gemini'
                    ? 'e.g. gemini-helium or gemini-3.6-flash'
                    : provider === 'anthropic'
                      ? 'e.g. claude-opus-4-6'
                      : 'e.g. gpt-5.2 or o4-mini'
              }
              className="flex-1 rounded-xl border border-white/10 bg-surface-2 px-3 py-2 font-mono text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
            />
            <button
              type="button"
              onClick={() => addCustomModelBookmark(customModelDraft, true)}
              disabled={!draftTrimmed}
              title="Add this model ID to your saved dropdown list for this provider"
              className="rounded-xl border border-white/15 bg-surface-2 px-3 py-2 text-[11px] font-semibold text-fg hover:border-accent disabled:opacity-40"
            >
              + Add
            </button>
          </div>
          {savedCustomForProvider.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {savedCustomForProvider.map((cm: string) => {
                const isActive = !draftTrimmed && model.toLowerCase() === cm.toLowerCase()
                return (
                  <span
                    key={cm}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-mono text-[10px] ${
                      isActive
                        ? 'border-accent bg-accent/15 text-fg'
                        : 'border-white/15 bg-surface-2 text-fg-3'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setModel(cm)
                        setCustomModelDraft('')
                      }}
                      className="hover:text-fg"
                    >
                      {cm}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCustomModelBookmark(cm)}
                      title={`Remove ${cm}`}
                      className="text-fg-4 hover:text-red-400"
                    >
                      ✕
                    </button>
                  </span>
                )
              })}
            </div>
          )}
          <p className="text-[10px] text-fg-4">
            {provider === 'local'
              ? 'Type any local Ollama / LM Studio model name or click Detect.'
              : 'Paste any exact API slug (optional "models/" prefix stripped) and click + Add or Save, or click Fetch Live Models to discover exact slugs from your API key.'}
          </p>
        </div>

        {/* Personal API Key */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-medium text-fg-2">
              {provider === 'local' ? 'API Key (optional for local)' : 'Personal API Key'}
            </label>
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
              placeholder={
                provider === 'local'
                  ? 'Optional (leave blank for Ollama / LM Studio)'
                  : 'Leave blank to use .env.local fallback'
              }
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
        </div>

        {/* Web Search (for Rig Research) */}
        <div className="space-y-2 pt-2 border-t border-white/10">
          <label className="block text-xs font-medium text-fg-2">
            Web Search <span className="text-fg-4">(for Rig Research)</span>
          </label>
          <select
            value={webSearchMode}
            onChange={(e) => setWebSearchMode(e.target.value as WebSearchMode)}
            className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
          >
            {WEB_SEARCH_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>

          {(webSearchMode === 'auto' || webSearchMode === 'tavily') && (
            <div className="flex items-center gap-1.5">
              <input
                type={showTavily ? 'text' : 'password'}
                value={tavilyApiKey}
                onChange={(e) => setTavilyApiKey(e.target.value)}
                placeholder="Tavily API Key (tvly-... optional)"
                className="flex-1 rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowTavily((v) => !v)}
                className="rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-[11px] text-fg-3 hover:text-fg"
              >
                {showTavily ? 'Hide' : 'Show'}
              </button>
              {tavilyApiKey && (
                <button
                  type="button"
                  onClick={() => setTavilyApiKey('')}
                  className="rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-[11px] text-fg-4 hover:text-red-400"
                >
                  Clear
                </button>
              )}
            </div>
          )}

          {webSearchMode === 'searxng' && (
            <input
              type="text"
              value={searxngUrl}
              onChange={(e) => setSearxngUrl(e.target.value)}
              placeholder="http://127.0.0.1:8080"
              className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
            />
          )}
        </div>

        {/* Helix Stadium Native Version */}
        <div className="space-y-1.5 pt-2 border-t border-white/10">
          <label className="block text-xs font-medium text-fg-2">
            Helix Stadium Native Version
          </label>
          <select
            value={targetVersion}
            onChange={(e) => setTargetVersion(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
          >
            {catalogMeta.availableVersions.map((ver) => {
              const count = catalogMeta.countsByVersion[ver]
              return (
                <option key={ver} value={ver}>
                  v{ver}
                  {typeof count === 'number' ? ` (${count} models)` : ''}
                </option>
              )
            })}
          </select>
          <p className="text-[10px] text-fg-4">
            Selecting 1.3.3.1 restricts amps and FX to models compatible with v1.3.3.1; selecting 1.4.0 unlocks newer v1.4 models.
          </p>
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
