import type { WebSearchMode } from '../types'

const TAVILY_API_URL = 'https://api.tavily.com/search'
const ALLOWED_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])

export interface SearchResult {
  text: string
  sources: { title: string; url: string }[]
}

export interface SearchRigToneOptions {
  mode?: WebSearchMode
  tavilyApiKey?: string
  searxngUrl?: string
}

// [hx-partb-stage2-tavily]
const SEARCH_CACHE_MAX_ENTRIES = 200
const searchCache = new Map<string, SearchResult>()

function setBoundedSearchCache(key: string, value: SearchResult): void {
  if (value.sources.length === 0) return
  if (searchCache.has(key)) {
    searchCache.delete(key)
  } else if (searchCache.size >= SEARCH_CACHE_MAX_ENTRIES) {
    const oldestKey = searchCache.keys().next().value
    if (oldestKey !== undefined) searchCache.delete(oldestKey)
  }
  searchCache.set(key, value)
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

async function searchDuckDuckGo(query: string): Promise<SearchResult> {
  const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`
  const res = await fetch(url, {
    method: 'GET',
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
    },
    signal: AbortSignal.timeout(8000),
  })

  if (!res.ok) {
    return { text: `DuckDuckGo search failed: ${res.status}`, sources: [] }
  }

  const html = await res.text()
  const sources: { title: string; url: string }[] = []
  const chunks: string[] = []

  const linkRegex = /<a[^>]*class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi
  const snippetRegex = /<(?:a|div|span)[^>]*class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/(?:a|div|span)>/i

  const links = [...html.matchAll(linkRegex)].slice(0, 5)

  for (let i = 0; i < links.length; i++) {
    const match = links[i]
    const rawHref = match[1]
    const title = stripHtml(match[2])
    const linkEnd = (match.index ?? 0) + match[0].length
    const nextStart =
      i + 1 < links.length && typeof links[i + 1].index === 'number'
        ? links[i + 1].index!
        : Math.min(html.length, linkEnd + 2500)
    const snippetMatch = snippetRegex.exec(html.slice(linkEnd, nextStart))
    const snippet = snippetMatch ? stripHtml(snippetMatch[1]) : ''
    let cleanUrl = rawHref
    try {
      const u = new URL(rawHref, 'https://duckduckgo.com')
      const uddg = u.searchParams.get('uddg')
      if (uddg) cleanUrl = uddg
    } catch {
      // keep rawHref
    }
    sources.push({ title, url: cleanUrl })
    chunks.push(`${title}\n${snippet}`.trim())
  }

  return {
    text: chunks.join('\n\n---\n\n').slice(0, 4000) || 'No results found.',
    sources,
  }
}

async function searchSearXNG(query: string, searxngUrl: string): Promise<SearchResult> {
  const parsed = new URL(searxngUrl.trim())
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { text: 'Invalid SearXNG URL protocol.', sources: [] }
  }
  if (!ALLOWED_LOOPBACK_HOSTS.has(parsed.hostname)) {
    return { text: 'SearXNG URL must be a local loopback host.', sources: [] }
  }

  const base = parsed.toString().replace(/\/+$/, '')
  const res = await fetch(
    `${base}/search?q=${encodeURIComponent(query)}&format=json`,
    { signal: AbortSignal.timeout(8000) }
  )
  if (!res.ok) {
    return { text: `SearXNG search failed: ${res.status}`, sources: [] }
  }

  const data = (await res.json()) as {
    results?: Array<{ title?: string; url?: string; content?: string }>
  }
  const top = (data.results ?? []).slice(0, 5)
  const sources = top.map((r) => ({ title: r.title ?? '', url: r.url ?? '' }))
  const text = top
    .map((r) => `${r.title ?? ''}\n${r.content ?? ''}`.trim())
    .join('\n\n---\n\n')
    .slice(0, 4000)

  return { text: text || 'No results found.', sources }
}

async function searchTavily(query: string, apiKey: string): Promise<SearchResult> {
  const res = await fetch(TAVILY_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: 'advanced',
      max_results: 5,
    }),
    signal: AbortSignal.timeout(15000),
  })

  if (!res.ok) {
    return { text: `Web search failed: ${res.status} ${res.statusText}`, sources: [] }
  }

  const data = (await res.json()) as {
    results?: Array<{ title?: string; url?: string; content?: string }>
  }
  const results = Array.isArray(data?.results) ? data.results : []

  const sources = results.map((r) => ({ title: r?.title ?? '', url: r?.url ?? '' })).filter((r) => r.url)
  const text = results
    .map((r) => `${r?.title ?? ''}\n${r?.content ?? ''}`.trim())
    .filter(Boolean)
    .join('\n\n---\n\n')
    .slice(0, 4000)

  return { text: text || 'No results found.', sources }
}

export async function searchRigTone(
  query: string,
  options?: SearchRigToneOptions
): Promise<SearchResult> {
  const mode = options?.mode ?? 'auto'
  if (mode === 'off') {
    return { text: 'Web search is disabled in Settings.', sources: [] }
  }

  const tavilyKey = (options?.tavilyApiKey || process.env.TAVILY_API_KEY || '').trim()
  const effectiveEngine =
    mode === 'auto' ? (tavilyKey ? 'tavily' : 'duckduckgo') : mode

  const cacheKey = `${effectiveEngine}:${query}`
  const cached = searchCache.get(cacheKey)
  if (cached) return cached

  let result: SearchResult

  if (mode === 'tavily') {
    if (!tavilyKey) {
      return { text: 'Tavily web search selected, but no TAVILY_API_KEY is configured.', sources: [] }
    }
    result = await searchTavily(query, tavilyKey)
  } else if (mode === 'searxng') {
    const searxUrl = (options?.searxngUrl || 'http://127.0.0.1:8080').trim()
    result = await searchSearXNG(query, searxUrl)
  } else if (mode === 'duckduckgo') {
    result = await searchDuckDuckGo(query)
  } else {
    // auto: Tavily if key set, else DuckDuckGo
    result = tavilyKey ? await searchTavily(query, tavilyKey) : await searchDuckDuckGo(query)
  }

  console.log(`[search_rig_tone] engine=${effectiveEngine} query="${query}" sources=${result.sources.length}`)
  setBoundedSearchCache(cacheKey, result)
  return result
}

export async function webSearch(
  query: string,
  apiKeyOverride?: string
): Promise<SearchResult> {
  return searchRigTone(query, { mode: 'auto', tavilyApiKey: apiKeyOverride })
}
