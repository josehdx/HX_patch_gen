// [hx-responsive-ui-v5-6b]
'use client'

import { useEffect, useRef, useState } from 'react'
// [hx-gp-osc-v5-4]
import GpConnectionLed from './components/GpConnectionLed'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { v4 as uuidv4 } from 'uuid'
import { sendChat } from '@/lib/api'
import {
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
// [hx-gp-osc-page-v5]
// [hx-gp-osc-page-v5-1]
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

function isPlaceholderTitle(title?: string | null): boolean {
  if (!title || !title.trim()) return true
  const trimmed = title.trim()
  return trimmed.toLowerCase() === 'new preset' || /^Import:\s/i.test(trimmed)
}

function summarizePromptForTitle(rawPrompt: string, modeTag = ''): string {
  let text = rawPrompt.split('[Active Helix Stadium Native Preset Context]')[0].trim()
  text = text.replace(/\s+/g, ' ')
  if (!text) return 'Untitled Preset'

  text = text
    .replace(
      /^(?:please\s+|hey\s+|hi\s+|can\s+you\s+|could\s+you\s+|would\s+you\s+|i\s+want(?:\s+you)?\s+to\s+|help\s+me\s+)+/i,
      ''
    )
    .trim()

  const transitions: Array<[RegExp, string]> = [
    [
      /,?\s*(?:and\s+)?(?:tweak|modify|adjust|update|tune|dial(?:\s+in)?)\s+(?:the|this|my)\s+preset\s+(?:so\s+that\s+it\s+|so\s+it\s+|to\s+)?(?:sounds?\s+like(?:\s+in)?|match(?:es)?|emulates?|replicates?|for)\s+(?:the\s+)?/gi,
      ' — ',
    ],
    [
      /^(?:tweak|modify|adjust|update|tune|dial(?:\s+in)?)\s+(?:the|this|my)\s+preset\s+(?:so\s+that\s+it\s+|so\s+it\s+|to\s+)?(?:sounds?\s+like(?:\s+in)?|match(?:es)?|emulates?|replicates?|for)\s+(?:the\s+)?/i,
      '',
    ],
    [
      /^(?:provide|build|create|design|generate|make|give\s+me)\s+(?:a|an|the)\s+(?:preset|patch|rig|tone)\s+(?:that\s+sounds?\s+like|for|inspired\s+by|based\s+on)\s+(?:the\s+)?/i,
      '',
    ],
    [/^(?:provide|build|create|design|generate|make|give\s+me)\s+(?:a|an|the)\s+/i, ''],
  ]

  for (const [pattern, replacement] of transitions) {
    text = text.replace(pattern, replacement)
  }

  text = text
    .replace(/\b(?:for|on|in|from)\s+the\s+song\s+/gi, ' — ')
    .replace(/\bthe\s+song\s+/gi, '')
    .replace(/(["'])\s+song\b/gi, '$1')
    .replace(/\s*—\s*—\s*/g, ' — ')
    .replace(/\s+/g, ' ')
    // [hx-tier2-stage2-page]
    .replace(/^[\s,;—-]+|[\s,;—-]+$/g, '')

  if (!text) return 'Untitled Preset'
  text = text[0].toUpperCase() + text.slice(1)

  const maxBase = modeTag ? 44 : 52
  if (text.length > maxBase) {
    const quoteMatch = /["']([^"']{2,28})["']/.exec(text)
    if (quoteMatch && quoteMatch.index + quoteMatch[0].length > maxBase) {
      const quoted = quoteMatch[1].trim()
      let prefixPart = text.slice(0, quoteMatch.index).replace(/^[\s,;—-]+|[\s,;—-]+$/g, '')
      const prefixBudget = Math.max(12, maxBase - quoted.length - 5)
      if (prefixPart.length > prefixBudget) {
        let cutPrefix = prefixPart.slice(0, prefixBudget)
        const lastSpace = cutPrefix.lastIndexOf(' ')
        if (lastSpace >= 8) cutPrefix = cutPrefix.slice(0, lastSpace)
        prefixPart = `${cutPrefix.replace(/[\s,;—-]+$/g, '')}…`
      }
      text = prefixPart ? `${prefixPart} — "${quoted}"` : `"${quoted}"`
    } else {
      let cut = text.slice(0, maxBase)
      const lastSpace = cut.lastIndexOf(' ')
      if (lastSpace >= 16) cut = cut.slice(0, lastSpace)
      text = `${cut.replace(/[\s,;—-]+$/g, '')}…`
    }
  }

  return modeTag ? `${text} ${modeTag}`.trim() : text
}

function ensureUniqueTitle(
  candidate: string,
  convId: string,
  allConvs: Conversation[]
): string {
  const taken = new Set(
    allConvs
      .filter((c) => c.id !== convId && c.title)
      .map((c) => c.title.trim().toLowerCase())
  )
  if (!taken.has(candidate.trim().toLowerCase())) {
    return candidate
  }
  let suffix = 2
  while (taken.has(`${candidate} #${suffix}`.trim().toLowerCase())) {
    suffix++
  }
  return `${candidate} #${suffix}`
}

function deriveConversationTitle(opts: {
  existingTitle?: string
  messages: ChatMessage[]
  preset: HspPresetResult | null
  convId: string
  allConvs: Conversation[]
  modeTag?: string
}): string {
  if (opts.existingTitle && !isPlaceholderTitle(opts.existingTitle)) {
    return opts.existingTitle
  }

  const firstUserMsg = opts.messages.find((m) => m.role === 'user')
  if (firstUserMsg) {
    const base = summarizePromptForTitle(firstUserMsg.content, opts.modeTag ?? '')
    return ensureUniqueTitle(base, opts.convId, opts.allConvs)
  }

  if (opts.preset) {
    const presetLabel =
      opts.preset.summary.name?.trim() || opts.preset.filename.replace(/\.hsp$/i, '')
    return ensureUniqueTitle(`Import: ${presetLabel}`, opts.convId, opts.allConvs)
  }

  return 'New preset'
}

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConvId, setActiveConvId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [activePreset, setActivePreset] = useState<HspPresetResult | null>(null)
  const [library, setLibrary] = useState<LibraryPresetItem[]>([])
  const [savedFilenames, setSavedFilenames] = useState<Set<string>>(new Set())

  const [input, setInput] = useState('')
  const [inFlightIds, setInFlightIds] = useState<Set<string>>(new Set())
  const [error, setError] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState(false)
  const [viewportTick, setViewportTick] = useState(0)
  const [theme, setThemeState] = useState<AppTheme>('dark')
  const [aiSettings, setAiSettings] = useState<AiSettings>(DEFAULT_AI_SETTINGS)
  const [showSettings, setShowSettings] = useState(false)
  const [lockStructure, setLockStructure] = useState(false)
  const [appVersion, setAppVersion] = useState<string>(
    process.env.NEXT_PUBLIC_APP_VERSION || '1.9.6'
  )
  const [manualInputHeight, setManualInputHeight] = useState<number | null>(null)

  const activeConvIdRef = useRef<string | null>(null)
  const inFlightControllersRef = useRef<Map<string, AbortController>>(new Map())
  const deletedConvIdsRef = useRef<Set<string>>(new Set())
  const chatEndRef = useRef<HTMLDivElement>(null)
  const promptTextareaRef = useRef<HTMLTextAreaElement>(null)
  const lastAutoHeightRef = useRef<number>(72)
  const resizeCleanupRef = useRef<(() => void) | null>(null)

  const isCurrentChatLoading = Boolean(activeConvId && inFlightIds.has(activeConvId))

  const updateActiveConvId = (id: string | null) => {
    activeConvIdRef.current = id
    setActiveConvId(id)
  }

  useEffect(() => {
    let convs = loadConversations()
    // Retroactively upgrade any existing placeholder "New preset" chats in localStorage
    const working: Conversation[] = []
    let migrated = false
    for (const conv of [...convs].reverse()) {
      if (isPlaceholderTitle(conv.title) && (conv.messages.length > 0 || conv.lastHsp)) {
        const nextTitle = deriveConversationTitle({
          existingTitle: undefined,
          messages: conv.messages,
          preset: conv.lastHsp,
          convId: conv.id,
          allConvs: working,
        })
        if (nextTitle !== conv.title) {
          const updatedConv = { ...conv, title: nextTitle }
          upsertConversation(updatedConv)
          working.push(updatedConv)
          migrated = true
          continue
        }
      }
      working.push(conv)
    }
    if (migrated) {
      convs = loadConversations()
    }
    setConversations(convs)

    const lib = loadLibrary()
    setLibrary(lib)
    setSavedFilenames(new Set(lib.map((i) => i.filename)))
    try {
      if (window.localStorage.getItem('hx_stadium_sidebar_collapsed') === '1') {
        setDesktopSidebarCollapsed(true)
      }
    } catch {
      /* ignore storage errors */
    }
    const t = getTheme()
    setThemeState(t)
    document.documentElement.setAttribute('data-theme', t)
    setAiSettings(getAiSettings())

    fetch('/api/catalog-meta')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (typeof d?.appVersion === 'string' && d.appVersion.trim()) {
          setAppVersion(d.appVersion.trim())
        }
      })
      .catch(() => {
        /* keep build-time NEXT_PUBLIC_APP_VERSION fallback */
      })
  }, [])

  useEffect(() => {
    const el = promptTextareaRef.current
    if (!el) return
    const minH = 72
    const maxViewportH =
      typeof window !== 'undefined' ? Math.max(220, Math.floor(window.innerHeight * 0.68)) : 480

    if (manualInputHeight !== null) {
      const clampedManual = Math.min(maxViewportH, Math.max(minH, manualInputHeight))
      el.style.height = `${clampedManual}px`
      return
    }

    const autoMaxH =
      typeof window !== 'undefined' ? Math.min(420, Math.max(200, Math.floor(window.innerHeight * 0.52))) : 360
    el.style.height = 'auto'
    const nextH = Math.min(autoMaxH, Math.max(minH, el.scrollHeight))
    el.style.height = `${nextH}px`
    lastAutoHeightRef.current = nextH
  }, [input, manualInputHeight, viewportTick])

  const handlePromptTopResizeStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    const el = promptTextareaRef.current
    if (!el) return
    const startY = e.clientY
    const startH = el.getBoundingClientRect().height
    const minH = 68
    const maxH =
      typeof window !== 'undefined' ? Math.max(240, Math.floor(window.innerHeight * 0.72)) : 520

    const onMove = (ev: PointerEvent) => {
      // Dragging the top edge upward (ev.clientY < startY) increases textarea height
      const delta = startY - ev.clientY
      const nextH = Math.round(Math.min(maxH, Math.max(minH, startH + delta)))
      setManualInputHeight(nextH)
    }

    resizeCleanupRef.current?.()
    const cleanup = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', cleanup)
      window.removeEventListener('pointercancel', cleanup)
      if (resizeCleanupRef.current === cleanup) {
        resizeCleanupRef.current = null
      }
    }
    resizeCleanupRef.current = cleanup

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', cleanup)
    window.addEventListener('pointercancel', cleanup)
  }

  useEffect(() => {
    let rafId = 0
    const onViewportResize = () => {
      if (rafId) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => {
        setViewportTick((t) => (t + 1) & 0xffff)
      })
    }
    window.addEventListener('resize', onViewportResize)
    window.visualViewport?.addEventListener('resize', onViewportResize)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onViewportResize)
      window.visualViewport?.removeEventListener('resize', onViewportResize)
      resizeCleanupRef.current?.()
    }
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isCurrentChatLoading])

  const persistConversation = (
    nextMsgs: ChatMessage[],
    nextPreset: HspPresetResult | null,
    convId: string | null,
    opts?: { modeTag?: string; activate?: boolean }
  ): string => {
    const id = convId ?? uuidv4()
    const allStored = loadConversations()
    const existing = allStored.find((c) => c.id === id)
    const title = deriveConversationTitle({
      existingTitle: existing?.title,
      messages: nextMsgs,
      preset: nextPreset,
      convId: id,
      allConvs: allStored,
      modeTag: opts?.modeTag,
    })
    const conv: Conversation = {
      id,
      title,
      messages: nextMsgs,
      lastHsp: nextPreset,
      createdAt: existing?.createdAt ?? Date.now(),
      updatedAt: Date.now(),
    }
    upsertConversation(conv)
    setConversations(loadConversations())
    if (opts?.activate !== false) {
      updateActiveConvId(id)
    }
    return id
  }

  const startNewChat = () => {
    // Do NOT abort background generations in other chats when opening a fresh chat
    updateActiveConvId(null)
    setMessages([])
    setActivePreset(null)
    setError(null)
    setSidebarOpen(false)
  }

  const selectConversation = (conv: Conversation) => {
    // Clicking the already-active conversation is a safe no-op (never aborts in-flight work)
    if (conv.id === activeConvIdRef.current) {
      setSidebarOpen(false)
      return
    }
    const fresh = loadConversations().find((c) => c.id === conv.id) ?? conv
    updateActiveConvId(fresh.id)
    setMessages(fresh.messages)
    setActivePreset(fresh.lastHsp)
    setError(null)
    setSidebarOpen(false)
  }

  const handleStopCurrentChat = () => {
    const id = activeConvIdRef.current
    if (!id) return
    inFlightControllersRef.current.get(id)?.abort()
  }

  const handleSaveToLibrary = (preset: HspPresetResult) => {
    saveToLibrary(preset)
    const lib = loadLibrary()
    setLibrary(lib)
    setSavedFilenames(new Set(lib.map((i) => i.filename)))
  }

  const handleImportedPreset = (preset: HspPresetResult) => {
    if (isCurrentChatLoading) return
    const importMsg: ChatMessage = {
      id: uuidv4(),
      role: 'assistant',
      content: `Imported **${preset.summary.name}** (\`${preset.filename}\`)${preset.summary.topology ? ` — detected signal path: **${preset.summary.topology.shortBadge}**` : ''}. Ask me to tweak any amp, cab, effect, or routing in this preset.`,
      hsp: preset,
    }
    const nextMsgs = [...messages, importMsg]
    setMessages(nextMsgs)
    setActivePreset(preset)
    persistConversation(nextMsgs, preset, activeConvIdRef.current)
  }

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim()
    if (!text || isCurrentChatLoading) return

    setError(null)
    if (!overrideText) setInput('')

    const requestPreset = activePreset
    const requestLockStructure = lockStructure
    const modeTag = requestPreset ? (requestLockStructure ? '(Locked)' : '(Unlocked)') : ''

    const prevConvId = activeConvIdRef.current
    const prevMsgs = messages
    const userMsg: ChatMessage = { id: uuidv4(), role: 'user', content: text }
    const nextMsgs = [...prevMsgs, userMsg]
    setMessages(nextMsgs)
    const convId = persistConversation(nextMsgs, requestPreset, prevConvId, {
      modeTag,
      activate: true,
    })
    deletedConvIdsRef.current.delete(convId)

    const controller = new AbortController()
    inFlightControllersRef.current.set(convId, controller)
    setInFlightIds((prev) => {
      const next = new Set(prev)
      next.add(convId)
      return next
    })

    try {
      const apiMessages = nextMsgs.map(({ role, content }) => ({ role, content }))
      const res = await sendChat(
        apiMessages,
        controller.signal,
        requestPreset?.summary ?? null,
        requestPreset?.document ?? null,
        requestLockStructure
      )

      if (deletedConvIdsRef.current.has(convId)) return

      const nextPreset = res.hsp ?? requestPreset
      const assistantMsg: ChatMessage = {
        id: uuidv4(),
        role: 'assistant',
        content: res.message,
        ...(res.hsp ? { hsp: res.hsp } : {}),
        ...(res.sources ? { sources: res.sources } : {}),
      }

      const latestStored = loadConversations().find((c) => c.id === convId)
      const baseMsgs = latestStored?.messages ?? nextMsgs
      const finalMsgs = [...baseMsgs, assistantMsg]

      persistConversation(finalMsgs, nextPreset, convId, {
        modeTag,
        activate: false,
      })

      if (activeConvIdRef.current === convId) {
        setMessages(finalMsgs)
        if (res.hsp) setActivePreset(res.hsp)
      }
    } catch (err) {
      if (deletedConvIdsRef.current.has(convId)) return
      // Roll back the orphaned user turn so retries never strand consecutive user messages
      if (prevMsgs.length === 0 && !prevConvId) {
        deleteConversation(convId)
        setConversations(loadConversations())
        if (activeConvIdRef.current === convId) {
          updateActiveConvId(null)
          setMessages([])
        }
      } else {
        persistConversation(prevMsgs, requestPreset, convId, { modeTag, activate: false })
        if (activeConvIdRef.current === convId) {
          setMessages(prevMsgs)
        }
      }
      if (activeConvIdRef.current === convId || (!prevConvId && activeConvIdRef.current === null)) {
        if (!overrideText) {
          setInput((cur) => (cur.trim() ? cur : text))
        }
        if ((err as Error)?.name === 'AbortError') {
          setError('Generation stopped.')
        } else {
          setError(err instanceof Error ? err.message : 'Request failed')
        }
      }
    } finally {
      inFlightControllersRef.current.delete(convId)
      setInFlightIds((prev) => {
        const next = new Set(prev)
        next.delete(convId)
        return next
      })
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
        aria-hidden={desktopSidebarCollapsed ? undefined : false}
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-white/10 bg-surface-1 flex flex-col shrink-0 transition-all duration-200 md:static md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${
          desktopSidebarCollapsed
            ? 'md:w-0 md:overflow-hidden md:border-r-0 md:opacity-0 md:pointer-events-none'
            : 'md:w-64 lg:w-72 2xl:w-80'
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
                      <div className="font-medium text-fg truncate" title={item.presetName}>
                        {item.presetName}
                      </div>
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
                    for (const [id, ctrl] of inFlightControllersRef.current.entries()) {
                      deletedConvIdsRef.current.add(id)
                      ctrl.abort()
                    }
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
                {conversations.map((conv) => {
                  const isConvGenerating = inFlightIds.has(conv.id)
                  return (
                    <div
                      key={conv.id}
                      onClick={() => selectConversation(conv)}
                      className={`group flex items-center justify-between rounded-xl px-2.5 py-2 text-xs cursor-pointer ${
                        conv.id === activeConvId
                          ? 'bg-white/10 text-fg'
                          : 'text-fg-2 hover:bg-white/5'
                      }`}
                    >
                      <div className="min-w-0 pr-1">
                        <div className="truncate font-medium" title={conv.title}>
                          {conv.title}
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-fg-4">
                          <span>{relativeTime(conv.updatedAt)}</span>
                          {isConvGenerating && (
                            <span className="inline-flex items-center gap-1 text-accent font-medium">
                              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                              Generating…
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          deletedConvIdsRef.current.add(conv.id)
                          inFlightControllersRef.current.get(conv.id)?.abort()
                          deleteConversation(conv.id)
                          setConversations(loadConversations())
                          if (conv.id === activeConvIdRef.current) startNewChat()
                        }}
                        className="opacity-0 group-hover:opacity-100 text-fg-4 hover:text-red-400 px-1 shrink-0"
                        title="Delete chat"
                      >
                        ×
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Theme Switcher */}
        <div className="border-t border-white/10 p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-fg-3">
              Theme
            </span>
            <span
              className="font-mono text-[10px] text-fg-4 select-none"
              title={`HX Patch Gen release v${appVersion}`}
            >
              v{appVersion}
            </span>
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
        <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-white/10 px-3 sm:px-4 py-2.5 bg-surface-1/60 backdrop-blur shrink-0">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="md:hidden rounded-lg border border-white/10 px-2.5 py-1 text-xs text-fg-2"
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => {
                setDesktopSidebarCollapsed((prev) => {
                  const next = !prev
                  try {
                    window.localStorage.setItem('hx_stadium_sidebar_collapsed', next ? '1' : '0')
                  } catch {
                    /* ignore storage errors */
                  }
                  return next
                })
              }}
              title={desktopSidebarCollapsed ? 'Show sidebar' : 'Collapse sidebar for wider workspace'}
              aria-label={desktopSidebarCollapsed ? 'Show sidebar' : 'Collapse sidebar'}
              className="hidden md:inline-flex items-center justify-center h-7 w-7 rounded-lg border border-white/10 bg-surface-2 text-fg-3 hover:text-fg hover:border-white/20 transition-colors shrink-0"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M9 3v18" />
              </svg>
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="text-xs sm:text-sm font-semibold text-fg truncate">
                Helix Stadium Native Patch AI
              </h1>
              <GpConnectionLed compact />
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 justify-end">
            {activePreset && (
              <span
                title={`Active: ${activePreset.summary.name}`}
                className="hidden lg:inline-block rounded-lg border border-white/10 bg-surface-2 px-2.5 py-1 text-[11px] text-fg-2 min-w-0 max-w-[190px] xl:max-w-[300px] 2xl:max-w-[440px] truncate"
              >
                Active: {activePreset.summary.name}
              </span>
            )}
            <div className="shrink-0">
              <HspImportControl onImported={handleImportedPreset} compact />
            </div>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              title="AI Provider & API Key Settings"
              className="hidden sm:flex items-center gap-1.5 shrink-0 rounded-xl border border-white/10 bg-surface-2 px-2.5 py-1.5 text-[11px] text-fg-2 hover:text-fg hover:border-white/20 transition-colors"
            >
              <span className="capitalize font-medium">
                {aiSettings.provider === 'local' ? 'Local' : aiSettings.provider}
              </span>
              <span className="text-fg-4">•</span>
              <span className="font-mono text-fg-3 max-w-[115px] xl:max-w-[170px] truncate">{aiSettings.model}</span>
              <span className="text-fg-4">•</span>
              <span className="font-mono text-fg-3" title="Target Helix Stadium Native plugin catalog version">
                Native v{aiSettings.targetVersion ?? '1.3.3.1'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              title="Settings"
              className="flex items-center justify-center h-8 w-8 shrink-0 rounded-xl border border-white/10 bg-surface-2 text-fg-3 hover:text-fg hover:border-white/20 transition-colors"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 sm:py-6">
          <div className="mx-auto w-full max-w-[1680px] 2xl:max-w-[2048px] space-y-5 sm:space-y-6">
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
              messages.map((msg, msgIdx) => {
                const prevHspString = msg.hsp
                  ? [...messages.slice(0, msgIdx)].reverse().find((m) => m.hsp?.hspString)?.hsp?.hspString
                  : undefined
                return (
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
                      lockStructure={lockStructure}
                      previousHspString={prevHspString}
                    />
                  )}

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {msg.sources
                        .filter((s) => /^https?:\/\//i.test(String(s?.url ?? '').trim()))
                        .map((s, idx) => (
                          <a
                            key={idx}
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-white/10 bg-surface-2 px-2.5 py-1 text-fg-3 hover:text-fg truncate max-w-xs"
                          >
                            {s.title}
                          </a>
                        ))}
                    </div>
                  )}
                </div>
                )
              })
            )}

            {isCurrentChatLoading && (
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
        <div className="border-t border-white/10 bg-surface-1/80 px-3 sm:px-5 pt-2.5 pb-2 space-y-2 shrink-0">
          {activePreset && (
            <div className="mx-auto w-full max-w-[1680px] 2xl:max-w-[2048px] flex flex-wrap items-center justify-between gap-2 text-[11px] text-fg-3">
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
            className="mx-auto w-full max-w-[1680px] 2xl:max-w-[2048px] flex items-end gap-2"
          >
            <div className="flex-1 min-w-0 flex flex-col">
              {/* Top drag-resize handle (drag upward/downward to resize; double-click to auto-fit) */}
              <div
                onPointerDown={handlePromptTopResizeStart}
                onDoubleClick={() => setManualInputHeight(null)}
                title="Drag up or down to resize prompt box (double-click to auto-fit)"
                className="group flex items-center justify-center h-3 -mb-1 cursor-ns-resize select-none touch-none"
              >
                <span className="h-1 w-9 rounded-full bg-white/15 group-hover:bg-white/35 transition-colors" />
              </div>
              <textarea
                ref={promptTextareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onMouseUp={(e) => {
                  const h = e.currentTarget.offsetHeight
                  if (manualInputHeight === null && Math.abs(h - lastAutoHeightRef.current) > 6) {
                    setManualInputHeight(h)
                  } else if (manualInputHeight !== null && Math.abs(h - manualInputHeight) > 4) {
                    setManualInputHeight(h)
                  }
                }}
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
                className="w-full min-h-[72px] max-h-[68vh] resize-y overflow-y-auto whitespace-pre-wrap break-words rounded-2xl border border-white/10 bg-surface-2 px-4 py-3 text-sm leading-relaxed text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
              />
            </div>
            {isCurrentChatLoading ? (
              <button
                type="button"
                onClick={handleStopCurrentChat}
                className="rounded-2xl border border-white/15 bg-surface-2 px-4 py-3 text-xs font-semibold text-fg-2 hover:text-fg shrink-0"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="rounded-2xl bg-accent px-5 py-3 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-40 transition-opacity shrink-0"
              >
                Send
              </button>
            )}
          </form>

          {/* Non-invasive bottom footer strip with optional resize reset & corner release badge */}
          <div className="mx-auto w-full max-w-[1680px] 2xl:max-w-[2048px] flex items-center justify-between text-[10px] text-fg-4 px-1 pt-0.5">
            <div className="flex items-center gap-2 truncate">
              <span className="hidden sm:inline select-none">
                Enter to send · Shift+Enter for newline · Drag top bar or corner to resize
              </span>
              {manualInputHeight !== null && (
                <button
                  type="button"
                  onClick={() => setManualInputHeight(null)}
                  className="rounded border border-white/10 bg-surface-2 px-1.5 py-0.5 text-[10px] text-fg-3 hover:text-fg transition-colors"
                  title="Reset prompt box height to automatic fit"
                >
                  Auto-fit size
                </button>
              )}
            </div>
            <span
              data-testid="app-release-version"
              title={`HX Patch Gen release v${appVersion}`}
              className="ml-auto font-mono text-[10px] text-fg-4/90 select-none shrink-0"
            >
              HX Patch Gen v{appVersion}
            </span>
          </div>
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
