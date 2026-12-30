import { v4 as uuidv4 } from 'uuid'
import type { AiProvider, AiSettings, ChatMessage, Conversation, HspPresetResult, LibraryPresetItem } from './types'
// [hx-gp-osc-storage-v5]
// [hx-gp-osc-storage-v5-1]
import { clampGpBatchDelayMs, clampGpBatchSize, DEFAULT_GP_OSC_SETTINGS, type GpOscBinding, type GpOscSettings,
  DEFAULT_GP_OSC_REPLY_PORT,
  sanitizeGpTopologyFingerprint,
  type GpPresetTopologyFingerprint,
} from './gp-osc-types'
import { type HspDocument } from './server/helix-schema'


const LIBRARY_KEY = 'hx_stadium_library'
const CONV_KEY = 'hx_stadium_conversations'
const THEME_KEY = 'hx_stadium_theme'
const AI_SETTINGS_KEY = 'hx_stadium_ai_settings'
const GP_OSC_SETTINGS_KEY = 'hx_stadium_gp_osc_settings'
const GP_OSC_LAST_PUSH_KEY = 'hx_stadium_gp_osc_last_push'
// [hx-gp-osc-lock-parity-v5-8c-s2]
const GP_OSC_LOCKED_TOPOLOGY_KEY = 'hx_stadium_gp_osc_locked_topology'
const MAX_CONVERSATIONS = 50
const MAX_LIBRARY = 30

// [hx-tier2-stage1-storage]
export const DEFAULT_MODEL_BY_PROVIDER: Record<AiProvider, string> = {
  gemini: 'gemini-4-hydrogen',
  anthropic: 'claude-sonnet-4-6',
  openai: 'gpt-5-mini',
  local: 'qwen3.5',
}

export function getDefaultModelForProvider(provider: string): string {
  if (provider === 'anthropic' || provider === 'openai' || provider === 'local' || provider === 'gemini') {
    return DEFAULT_MODEL_BY_PROVIDER[provider]
  }
  return DEFAULT_MODEL_BY_PROVIDER.gemini
}

// [hx-custom-cloud-models-v5-9a]
export function migrateDeprecatedModelId(
  provider: string,
  model?: string,
  options?: { allowExplicitCustom?: boolean }
): string {
  const cleaned = (model ?? '').trim().replace(/^models\//i, '')
  if (options?.allowExplicitCustom && cleaned) {
    return cleaned
  }
  if (provider === 'gemini') {
    if (!cleaned || /^gemini-(?:1\.|2\.[05]|3\.5)/i.test(cleaned)) {
      return DEFAULT_MODEL_BY_PROVIDER.gemini
    }
  }
  return cleaned || getDefaultModelForProvider(provider)
}

export function sanitizeCustomModelsByProvider(raw: unknown): Partial<Record<AiProvider, string[]>> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const out: Partial<Record<AiProvider, string[]>> = {}
  const allowed: AiProvider[] = ['gemini', 'anthropic', 'openai', 'local']
  for (const prov of allowed) {
    const arr = (raw as Record<string, unknown>)[prov]
    if (!Array.isArray(arr)) continue
    const seen = new Set<string>()
    const cleanList: string[] = []
    for (const item of arr) {
      if (typeof item !== 'string') continue
      const slug = item.trim().replace(/^models\//i, '')
      if (!slug) continue
      const low = slug.toLowerCase()
      if (seen.has(low)) continue
      seen.add(low)
      cleanList.push(slug)
      if (cleanList.length >= 25) break
    }
    if (cleanList.length > 0) out[prov] = cleanList
  }
  return out
}

function safeLocalStorageSet(key: string, value: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

function safeLocalStorageRemove(key: string): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(key)
  } catch {
    /* ignore storage access errors */
  }
}

function stripDocumentFromHsp(hsp: HspPresetResult): HspPresetResult {
  if (!hsp.document) return hsp
  const { document: _omitted, ...rest } = hsp
  return rest
}

// [hx-bugfix-audit-v5-7s]
export function rehydrateHspDocument(hsp: HspPresetResult): HspPresetResult {
  if (!hsp || hsp.document || typeof hsp.hspString !== 'string') return hsp
  const braceIdx = hsp.hspString.indexOf('{')
  if (braceIdx < 0) return hsp
  try {
    const parsedDoc = JSON.parse(hsp.hspString.slice(braceIdx)) as HspDocument
    if (parsedDoc && typeof parsedDoc === 'object' && Array.isArray(parsedDoc.preset?.flow)) {
      return { ...hsp, document: parsedDoc }
    }
  } catch {
    /* ignore malformed hspString */
  }
  return hsp
}

export const DEFAULT_AI_SETTINGS: AiSettings = {
  provider: 'gemini',
  model: 'gemini-4-hydrogen',
  apiKey: '',
  tavilyApiKey: '',
  localBaseUrl: 'http://127.0.0.1:1234/v1',
  webSearchMode: 'auto',
  searxngUrl: 'http://127.0.0.1:8080',
  // [hx-bugfix-audit-v5-7s]
  targetVersion: '1.4.0',
}

export function getAiSettings(): AiSettings {
  if (typeof window === 'undefined') return DEFAULT_AI_SETTINGS
  try {
    const raw = localStorage.getItem(AI_SETTINGS_KEY)
    if (!raw) return DEFAULT_AI_SETTINGS
    const parsed = JSON.parse(raw)
    const provider: AiProvider =
      parsed?.provider === 'gemini' ||
      parsed?.provider === 'anthropic' ||
      parsed?.provider === 'openai' ||
      parsed?.provider === 'local'
        ? parsed.provider
        : 'gemini'
    const webSearchMode =
      parsed?.webSearchMode === 'auto' ||
      parsed?.webSearchMode === 'tavily' ||
      parsed?.webSearchMode === 'duckduckgo' ||
      parsed?.webSearchMode === 'searxng' ||
      parsed?.webSearchMode === 'off'
        ? parsed.webSearchMode
        : 'auto'
    const customModelsByProvider = sanitizeCustomModelsByProvider(parsed?.customModelsByProvider)
    const savedProvModels: string[] = customModelsByProvider[provider] ?? []
    const rawSavedSlug =
      typeof parsed?.model === 'string' ? parsed.model.trim().replace(/^models\//i, '') : ''
    const isExplicitSavedCustom = Boolean(
      rawSavedSlug &&
        savedProvModels.some((m: string) => m.toLowerCase() === rawSavedSlug.toLowerCase())
    )
    return {
      provider,
      model: rawSavedSlug
        ? migrateDeprecatedModelId(provider, rawSavedSlug, {
            allowExplicitCustom: isExplicitSavedCustom,
          })
        : getDefaultModelForProvider(provider),
      apiKey: typeof parsed?.apiKey === 'string' ? parsed.apiKey : '',
      tavilyApiKey: typeof parsed?.tavilyApiKey === 'string' ? parsed.tavilyApiKey : '',
      localBaseUrl:
        typeof parsed?.localBaseUrl === 'string' && parsed.localBaseUrl.trim()
          ? parsed.localBaseUrl.trim()
          : DEFAULT_AI_SETTINGS.localBaseUrl,
      webSearchMode,
      searxngUrl:
        typeof parsed?.searxngUrl === 'string' && parsed.searxngUrl.trim()
          ? parsed.searxngUrl.trim()
          : DEFAULT_AI_SETTINGS.searxngUrl,
      targetVersion:
        typeof parsed?.targetVersion === 'string' && parsed.targetVersion.trim()
          ? parsed.targetVersion.trim()
          : DEFAULT_AI_SETTINGS.targetVersion,
      customModelsByProvider,
    }
  } catch {
    return DEFAULT_AI_SETTINGS
  }
}

export function saveAiSettings(settings: AiSettings): void {
  safeLocalStorageSet(AI_SETTINGS_KEY, JSON.stringify(settings))
}

export function getGpOscSettings(): GpOscSettings {
  if (typeof window === 'undefined') return DEFAULT_GP_OSC_SETTINGS
  try {
    const raw = localStorage.getItem(GP_OSC_SETTINGS_KEY)
    if (!raw) return DEFAULT_GP_OSC_SETTINGS
    const parsed = JSON.parse(raw)
    // [hx-gp-osc-verify-v5-8a-s2]
    const rawPort = Number(parsed?.port)
    const rawReplyPort = Number(parsed?.replyPort)
    return {
      host: typeof parsed?.host === 'string' && parsed.host.trim() ? parsed.host.trim() : DEFAULT_GP_OSC_SETTINGS.host,
      port: Number.isInteger(rawPort) && rawPort >= 1024 && rawPort <= 65535 ? rawPort : DEFAULT_GP_OSC_SETTINGS.port,
      replyPort:
        Number.isInteger(rawReplyPort) && rawReplyPort >= 1024 && rawReplyPort <= 65535
          ? rawReplyPort
          : (DEFAULT_GP_OSC_SETTINGS.replyPort ?? DEFAULT_GP_OSC_REPLY_PORT),
      verifyDelivery: parsed?.verifyDelivery !== false,
      sendTempo: parsed?.sendTempo === true,
      variationIndex:
        typeof parsed?.variationIndex === 'number' && Number.isInteger(parsed.variationIndex) && parsed.variationIndex >= 0
          ? parsed.variationIndex
          : null,
      pushMode: parsed?.pushMode === 'full' ? 'full' : 'diff',
      batchSize: clampGpBatchSize(parsed?.batchSize),
      batchDelayMs: clampGpBatchDelayMs(parsed?.batchDelayMs),
      bindings: Array.isArray(parsed?.bindings)
        ? (parsed.bindings.filter(
            (b: unknown): b is GpOscBinding =>
              Boolean(b) && typeof b === 'object' && typeof (b as GpOscBinding).oscHandle === 'string' && typeof (b as GpOscBinding).blockKey === 'string'
          ) as GpOscBinding[])
        : [],
    }
  } catch {
    return DEFAULT_GP_OSC_SETTINGS
  }
}

export function saveGpOscSettings(settings: GpOscSettings): void {
  safeLocalStorageSet(GP_OSC_SETTINGS_KEY, JSON.stringify(settings))
}

export function getLastGpPushedValues(host: string, port: number): Record<string, number> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(GP_OSC_LAST_PUSH_KEY)
    const entry = raw ? (JSON.parse(raw) as Record<string, Record<string, number>>)?.[`${host}:${port}`] : undefined
    return entry && typeof entry === 'object' ? entry : {}
  } catch { return {} }
}

export function saveLastGpPushedValues(host: string, port: number, values: Record<string, number>): void {
  if (typeof window === 'undefined') return
  try {
    const raw = localStorage.getItem(GP_OSC_LAST_PUSH_KEY)
    const all = raw ? (JSON.parse(raw) as Record<string, Record<string, number>>) : {}
    all[`${host}:${port}`] = { ...(all[`${host}:${port}`] ?? {}), ...values }
    safeLocalStorageSet(GP_OSC_LAST_PUSH_KEY, JSON.stringify(all))
  } catch { /* ignore */ }
}

export function getLockedGpTopologyBaseline(host: string, port: number): GpPresetTopologyFingerprint | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(GP_OSC_LOCKED_TOPOLOGY_KEY)
    const entry = raw ? (JSON.parse(raw) as Record<string, unknown>)?.[`${host}:${port}`] : undefined
    return sanitizeGpTopologyFingerprint(entry)
  } catch {
    return null
  }
}

export function saveLockedGpTopologyBaseline(
  host: string,
  port: number,
  baseline: GpPresetTopologyFingerprint | null
): void {
  if (typeof window === 'undefined') return
  try {
    const raw = localStorage.getItem(GP_OSC_LOCKED_TOPOLOGY_KEY)
    const all = raw ? (JSON.parse(raw) as Record<string, unknown>) : {}
    if (baseline) all[`${host}:${port}`] = baseline
    else delete all[`${host}:${port}`]
    safeLocalStorageSet(GP_OSC_LOCKED_TOPOLOGY_KEY, JSON.stringify(all))
  } catch { /* ignore */ }
}

export type AppTheme = 'dark' | 'oled' | 'oxblood' | 'tweed'

// [hx-audit-hardening-v6-0b]
export function getTheme(): AppTheme {
  if (typeof window === 'undefined') return 'dark'
  try {
    const val = localStorage.getItem(THEME_KEY)
    if (val === 'oled' || val === 'oxblood' || val === 'tweed' || val === 'dark') return val
  } catch {
    /* ignore storage access errors */
  }
  return 'dark'
}

export function setTheme(theme: AppTheme): void {
  if (typeof window === 'undefined') return
  safeLocalStorageSet(THEME_KEY, theme)
  document.documentElement.setAttribute('data-theme', theme)
}

export function loadLibrary(): LibraryPresetItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(LIBRARY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return (parsed as LibraryPresetItem[]).map((item) =>
      item?.hsp ? { ...item, hsp: rehydrateHspDocument(item.hsp) } : item
    )
  } catch {
    return []
  }
}

export function saveToLibrary(hsp: HspPresetResult): LibraryPresetItem {
  const item: LibraryPresetItem = {
    id: uuidv4(),
    presetName: hsp.summary.name || hsp.filename.replace(/\.hsp$/i, ''),
    filename: hsp.filename,
    timestamp: Date.now(),
    hsp,
  }
  let next = [item, ...loadLibrary()].slice(0, MAX_LIBRARY)
  if (!safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))) {
    // Strip redundant HspDocument copies from older entries first, then trim oldest items
    next = next.map((entry, idx) =>
      idx === 0 ? entry : { ...entry, hsp: stripDocumentFromHsp(entry.hsp) }
    )
    while (next.length > 1 && !safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))) {
      next = next.slice(0, -1)
    }
    if (next.length === 1) {
      safeLocalStorageSet(
        LIBRARY_KEY,
        JSON.stringify([{ ...next[0], hsp: stripDocumentFromHsp(next[0].hsp) }])
      )
    }
  }
  return item
}

export function deleteLibraryItem(id: string): void {
  const next = loadLibrary().filter((i) => i.id !== id)
  safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))
}

export function clearLibrary(): void {
  safeLocalStorageRemove(LIBRARY_KEY)
}

export function loadConversations(): Conversation[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(CONV_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return (parsed as Conversation[]).map((conv) =>
      conv?.lastHsp ? { ...conv, lastHsp: rehydrateHspDocument(conv.lastHsp) } : conv
    )
  } catch {
    return []
  }
}

function compactConversationForStorage(conv: Conversation, keepLastDocument: boolean): Conversation {
  return {
    ...conv,
    lastHsp: conv.lastHsp
      ? keepLastDocument
        ? conv.lastHsp
        : stripDocumentFromHsp(conv.lastHsp)
      : null,
    messages: conv.messages.map((m) =>
      m.hsp ? { ...m, hsp: stripDocumentFromHsp(m.hsp) } : m
    ),
  }
}

function saveConversations(convs: Conversation[]): void {
  let trimmed = convs.slice(0, MAX_CONVERSATIONS)
  if (safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) return

  // Pass 1: Deduplicate redundant HspDocument blobs inside message history (keep lastHsp.document on active/recent chats)
  trimmed = trimmed.map((c, idx) => compactConversationForStorage(c, idx < 5))
  if (safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) return

  // Pass 2: Progressively prune oldest conversations until storage fits
  while (trimmed.length > 1 && !safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) {
    trimmed = trimmed.slice(0, -1)
  }
  if (trimmed.length === 1) {
    safeLocalStorageSet(CONV_KEY, JSON.stringify([compactConversationForStorage(trimmed[0], false)]))
  }
}

export function upsertConversation(conv: Conversation): void {
  const all = loadConversations()
  const idx = all.findIndex((c) => c.id === conv.id)
  if (idx >= 0) all[idx] = conv
  else all.unshift(conv)
  all.sort((a, b) => b.updatedAt - a.updatedAt)
  saveConversations(all)
}

export function deleteConversation(id: string): void {
  saveConversations(loadConversations().filter((c) => c.id !== id))
}

export function clearAllConversations(): void {
  safeLocalStorageRemove(CONV_KEY)
}

export function autoTitle(messages: ChatMessage[]): string {
  const first = messages.find((m) => m.role === 'user')?.content ?? 'New preset'
  return first.length > 42 ? first.slice(0, 42).trimEnd() + '…' : first
}

export function relativeTime(ts: number): string {
  const diff = Date.now() - ts
  if (diff < 60_000) return 'just now'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`
  if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)}d ago`
  return new Date(ts).toLocaleDateString()
}
