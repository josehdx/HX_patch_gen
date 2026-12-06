'use client'

import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { v4 as uuidv4 } from 'uuid'
import { sendChat } from '@/lib/api'
import {
  autoTitle,
  clearAllConversations,
  clearLibrary,
  DEFAULT_AI_SETTINGS,
  deleteConversation,
  deleteLibraryItem,
  getAiSettings,
  getTheme,
  loadConversations,
  loadLibrary,
  relativeTime,
  saveToLibrary,
  setTheme,
  upsertConversation,
  type AppTheme,
} from '@/lib/storage'
import type {
  AiSettings,
  ChatMessage,
  Conversation,
  HspPresetResult,
  LibraryPresetItem,
} from '@/lib/types'
import SignalChainCard from './components/SignalChainCard'
import HspImportControl from './components/HspImportControl'
import SettingsModal from './components/SettingsModal'

const STARTER_PROMPTS = [
  {
    title: 'Agoura Brit 2203MV Rock',
    prompt:
      'Build a punchy 80s hard rock preset using Agoura_AmpBrit2203MV, an overdrive boost, dual Greenback cabs, and a touch of stereo delay and plate reverb.',
  },
  {
    title: 'Stereo Ambient Clean',
    prompt:
      'Create a lush stereo ambient clean preset with a compressor, boutique clean amp, dual-cab IRs panned left/right, modulated stereo delay, and hall reverb.',
  },
  {
    title: 'Tight Modern Metal Rhythm',
    prompt:
      'Design a tight modern high-gain metal rhythm preset with a noise gate, TS-style boost, Agoura high-gain amp, dual V30 cabs with 80Hz low cut, and zero mud.',
  },
]

const THEMES: { id: AppTheme; label: string }[] = [
  { id: 'dark', label: 'Dark' },
  { id: 'oled', label: 'OLED' },
  { id: 'oxblood', label: 'Oxblood' },
  { id: 'tweed', label: 'Tweed' },
]

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConvId, setActiveConvId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [activePreset, setActivePreset] = useState<HspPresetResult | null>(null)
  const [library, setLibrary] = useState<LibraryPresetItem[]>([])
  const [savedFilenames, setSavedFilenames] = useState<Set<string>>(new Set())

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [theme, setThemeState] = useState<AppTheme>('dark')
  const [aiSettings, setAiSettings] = useState<AiSettings>(DEFAULT_AI_SETTINGS)
  const [showSettings, setShowSettings] = useState(false)
  const [lockStructure, setLockStructure] = useState(false)

  const abortRef = useRef<AbortController | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const convs = loadConversations()
    setConversations(convs)
    const lib = loadLibrary()
    setLibrary(lib)
    setSavedFilenames(new Set(lib.map((i) => i.filename)))
    const t = getTheme()
    setThemeState(t)
    document.documentElement.setAttribute('data-theme', t)
    setAiSettings(getAiSettings())
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const persistConversation = (
    nextMsgs: ChatMessage[],
    nextPreset: HspPresetResult | null,
    convId: string | null
  ): string => {
    const id = convId ?? uuidv4()
    const existing = conversations.find((c) => c.id === id)
    const conv: Conversation = {
      id,
      title: existing?.title ?? autoTitle(nextMsgs),
      messages: nextMsgs,
      lastHsp: nextPreset,
      createdAt: existing?.createdAt ?? Date.now(),
      updatedAt: Date.now(),
    }
    upsertConversation(conv)
    setConversations(loadConversations())
    setActiveConvId(id)
    return id
  }

  const startNewChat = () => {
    abortRef.current?.abort()
    setActiveConvId(null)
    setMessages([])
    setActivePreset(null)
    setError(null)
    setSidebarOpen(false)
  }

  const selectConversation = (conv: Conversation) => {
    abortRef.current?.abort()
    setActiveConvId(conv.id)
    setMessages(conv.messages)
    setActivePreset(conv.lastHsp)
    setError(null)
    setSidebarOpen(false)
  }

  const handleSaveToLibrary = (preset: HspPresetResult) => {
    saveToLibrary(preset)
    const lib = loadLibrary()
    setLibrary(lib)
    setSavedFilenames(new Set(lib.map((i) => i.filename)))
  }

  const handleImportedPreset = (preset: HspPresetResult) => {
    const importMsg: ChatMessage = {
      id: uuidv4(),
      role: 'assistant',
      content: `Imported **${preset.summary.name}** (\`${preset.filename}\`). Ask me to tweak any amp, cab, effect, or routing in this preset.`,
      hsp: preset,
    }
    const nextMsgs = [...messages, importMsg]
    setMessages(nextMsgs)
    setActivePreset(preset)
    persistConversation(nextMsgs, preset, activeConvId)
  }

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim()
    if (!text || loading) return

    setError(null)
    if (!overrideText) setInput('')

    const userMsg: ChatMessage = { id: uuidv4(), role: 'user', content: text }
    const nextMsgs = [...messages, userMsg]
    setMessages(nextMsgs)
    const convId = persistConversation(nextMsgs, activePreset, activeConvId)

    const controller = new AbortController()
    abortRef.current = controller
    setLoading(true)

    try {
      const apiMessages = nextMsgs.map(({ role, content }) => ({ role, content }))
      const res = await sendChat(
        apiMessages,
        controller.signal,
        activePreset?.summary ?? null,
        activePreset?.document ?? null,
        lockStructure
      )

      const nextPreset = res.hsp ?? activePreset
      const assistantMsg: ChatMessage = {
        id: uuidv4(),
        role: 'assistant',
        content: res.message,
        ...(res.hsp ? { hsp: res.hsp } : {}),
        ...(res.sources ? { sources: res.sources } : {}),
      }

      const finalMsgs = [...nextMsgs, assistantMsg]
      setMessages(finalMsgs)
      if (res.hsp) setActivePreset(res.hsp)
      persistConversation(finalMsgs, nextPreset, convId)
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setError(err instanceof Error ? err.message : 'Request failed')
      }
    } finally {
      setLoading(false)
      abortRef.current = null
    }
  }

  return (
    <div className="flex h-full bg-surface-0 text-fg">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-white/10 bg-surface-1 flex flex-col transition-transform md:static md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10">
          <div>
            <div className="text-sm font-semibold text-fg">Helix Stadium AI</div>
            <div className="text-[11px] text-fg-3">.hsp Preset Generator</div>
          </div>
          <button
            type="button"
            onClick={startNewChat}
            className="rounded-xl bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity"
          >
            + New
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-5">
          {/* Saved Presets Library */}
          <div>
            <div className="flex items-center justify-between px-1 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-fg-3">
                Preset Library ({library.length})
              </span>
              {library.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearLibrary()
                    setLibrary([])
                    setSavedFilenames(new Set())
                  }}
                  className="text-[11px] text-fg-4 hover:text-red-400"
                >
                  Clear
                </button>
              )}
            </div>
            {library.length === 0 ? (
              <div className="px-1 text-xs text-fg-4">No saved presets yet.</div>
            ) : (
              <div className="space-y-1">
                {library.map((item) => (
                  <div
                    key={item.id}
                    className="group flex items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-white/5 cursor-pointer"
                    onClick={() => handleImportedPreset(item.hsp)}
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-fg truncate">{item.presetName}</div>
                      <div className="text-[10px] text-fg-4">{relativeTime(item.timestamp)}</div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteLibraryItem(item.id)
                        const lib = loadLibrary()
                        setLibrary(lib)
                        setSavedFilenames(new Set(lib.map((i) => i.filename)))
                      }}
                      className="opacity-0 group-hover:opacity-100 text-fg-4 hover:text-red-400 px-1"
                      title="Delete preset"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Conversations */}
          <div>
            <div className="flex items-center justify-between px-1 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-fg-3">
                Chats ({conversations.length})
              </span>
              {conversations.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearAllConversations()
                    setConversations([])
                    startNewChat()
                  }}
                  className="text-[11px] text-fg-4 hover:text-red-400"
                >
                  Clear
                </button>
              )}
            </div>
            {conversations.length === 0 ? (
              <div className="px-1 text-xs text-fg-4">No conversations yet.</div>
            ) : (
              <div className="space-y-1">
                {conversations.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={() => selectConversation(conv)}
                    className={`group flex items-center justify-between rounded-xl px-2.5 py-2 text-xs cursor-pointer ${
                      conv.id === activeConvId ? 'bg-white/10 text-fg' : 'text-fg-2 hover:bg-white/5'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium">{conv.title}</div>
                      <div className="text-[10px] text-fg-4">{relativeTime(conv.updatedAt)}</div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteConversation(conv.id)
                        setConversations(loadConversations())
                        if (conv.id === activeConvId) startNewChat()
                      }}
                      className="opacity-0 group-hover:opacity-100 text-fg-4 hover:text-red-400 px-1"
                      title="Delete chat"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Theme Switcher */}
        <div className="border-t border-white/10 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-3 mb-2">
            Theme
          </div>
          <div className="grid grid-cols-4 gap-1">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTheme(t.id)
                  setThemeState(t.id)
                }}
                className={`rounded-lg py-1 text-[11px] font-medium border transition-colors ${
                  theme === t.id
                    ? 'border-accent bg-accent/15 text-fg'
                    : 'border-white/10 text-fg-3 hover:text-fg'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="flex items-center justify-between border-b border-white/10 px-4 py-3 bg-surface-1/60 backdrop-blur">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="md:hidden rounded-lg border border-white/10 px-2.5 py-1 text-xs text-fg-2"
            >
              Menu
            </button>
            <h1 className="text-sm font-semibold text-fg">
              Helix Stadium Native Patch AI
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {activePreset && (
              <span className="hidden lg:inline-block rounded-lg border border-white/10 bg-surface-2 px-2.5 py-1 text-[11px] text-fg-2">
                Active: {activePreset.summary.name}
              </span>
            )}
            <HspImportControl onImported={handleImportedPreset} compact />
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              title="AI Provider & API Key Settings"
              className="hidden sm:flex items-center gap-1.5 rounded-xl border border-white/10 bg-surface-2 px-2.5 py-1.5 text-[11px] text-fg-2 hover:text-fg hover:border-white/20 transition-colors"
            >
              <span className="capitalize font-medium">
                {aiSettings.provider === 'local' ? 'Local' : aiSettings.provider}
              </span>
              <span className="text-fg-4">•</span>
              <span className="font-mono text-fg-3 max-w-[140px] truncate">{aiSettings.model}</span>
              <span className="text-fg-4">•</span>
              <span className="font-mono text-fg-3">v{aiSettings.targetVersion ?? '1.3.3.1'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              title="Settings"
              className="flex items-center justify-center h-8 w-8 rounded-xl border border-white/10 bg-surface-2 text-fg-3 hover:text-fg hover:border-white/20 transition-colors"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="mx-auto max-w-3xl space-y-6">
            {messages.length === 0 ? (
              <div className="space-y-6 pt-6">
                <div className="text-center space-y-2">
                  <h2 className="text-xl font-semibold text-fg">
                    Helix Stadium Native Preset Designer
                  </h2>
                  <p className="text-sm text-fg-3 max-w-lg mx-auto">
                    Describe any guitar tone, artist rig, or signal chain—or import an existing{' '}
                    <code className="text-fg-2">.hsp</code> file to inspect and remix it.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {STARTER_PROMPTS.map((sp) => (
                    <button
                      key={sp.title}
                      type="button"
                      onClick={() => handleSend(sp.prompt)}
                      className="rounded-2xl border border-white/10 bg-surface-2 p-4 text-left hover:border-white/25 transition-colors"
                    >
                      <div className="text-xs font-semibold text-fg mb-1">{sp.title}</div>
                      <div className="text-[11px] text-fg-3 line-clamp-3">{sp.prompt}</div>
                    </button>
                  ))}
                </div>

                <HspImportControl onImported={handleImportedPreset} />
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="space-y-3">
                  <div
                    className={`flex ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                        msg.role === 'user'
                          ? 'bg-accent text-white'
                          : 'border border-white/10 bg-surface-2 text-fg'
                      }`}
                    >
                      {msg.role === 'user' ? (
                        <div className="whitespace-pre-wrap">{msg.content}</div>
                      ) : (
                        <div className="prose prose-invert prose-sm max-w-none">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      )}
                    </div>
                  </div>

                  {msg.hsp && (
                    <SignalChainCard
                      preset={msg.hsp}
                      onSaveToLibrary={handleSaveToLibrary}
                      saved={savedFilenames.has(msg.hsp.filename)}
                    />
                  )}

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {msg.sources.map((s, idx) => (
                        <a
                          key={idx}
                          href={s.url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-white/10 bg-surface-2 px-2.5 py-1 text-fg-3 hover:text-fg truncate max-w-xs"
                        >
                          {s.title}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-white/10 bg-surface-2 px-4 py-3 text-xs text-fg-3">
                  Designing Helix Stadium Native preset…
                </div>
              </div>
            )}

            {error && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => setShowSettings(true)}
                  className="rounded-lg border border-red-400/40 bg-red-500/20 px-2.5 py-1 text-[11px] font-medium text-red-200 hover:bg-red-500/30"
                >
                  Open Settings
                </button>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Input Bar */}
        <div className="border-t border-white/10 bg-surface-1/80 p-4 space-y-2">
          {activePreset && (
            <div className="mx-auto max-w-3xl flex items-center justify-between text-[11px] text-fg-3">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={lockStructure}
                  onChange={(e) => setLockStructure(e.target.checked)}
                  className="rounded border-white/20 bg-surface-2 text-accent focus:ring-0"
                />
                <span>
                  Lock Structure{' '}
                  <span className="text-fg-4">
                    (keep routing, models &amp; stereo pan intact; only tune params/bypass)
                  </span>
                </span>
              </label>
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="mx-auto max-w-3xl flex items-end gap-2"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              placeholder={
                activePreset
                  ? `Ask to tweak "${activePreset.summary.name}" or create a new preset…`
                  : 'Describe a Helix Stadium Native tone or rig…'
              }
              rows={2}
              className="flex-1 resize-none rounded-2xl border border-white/10 bg-surface-2 px-4 py-3 text-sm text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
            />
            {loading ? (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                className="rounded-2xl border border-white/15 bg-surface-2 px-4 py-3 text-xs font-semibold text-fg-2 hover:text-fg"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="rounded-2xl bg-accent px-5 py-3 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-40 transition-opacity"
              >
                Send
              </button>
            )}
          </form>
        </div>
      </main>

      {showSettings && (
        <SettingsModal
          initialSettings={aiSettings}
          onClose={() => setShowSettings(false)}
          onSaved={(next) => setAiSettings(next)}
        />
      )}
    </div>
  )
}
