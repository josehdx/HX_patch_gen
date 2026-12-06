const TAVILY_API_URL = 'https://api.tavily.com/search'
const searchCache = new Map<string, SearchResult>()

export interface SearchResult {
  text: string
  sources: { title: string; url: string }[]
}

export async function webSearch(
  query: string,
  apiKeyOverride?: string
): Promise<SearchResult> {
  // Check in-memory cache first
  const cached = searchCache.get(query)
  if (cached) return cached

  const apiKey = (apiKeyOverride || process.env.TAVILY_API_KEY || '').trim()
  if (!apiKey) return { text: 'Web search unavailable — no TAVILY_API_KEY configured.', sources: [] }

  const res = await fetch(TAVILY_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ api_key: apiKey, query, search_depth: 'advanced', max_results: 5 }),
  })

  if (!res.ok) return { text: `Web search failed: ${res.status} ${res.statusText}`, sources: [] }

  const data = await res.json() as { results: { title: string; url: string; content: string }[] }

  const sources = data.results.map(r => ({ title: r.title, url: r.url }))
  const text = data.results
    .map(r => `${r.title}\n${r.content}`)
    .join('\n\n---\n\n')
    .slice(0, 4000)

  const result: SearchResult = { text: text || 'No results found.', sources }
  searchCache.set(query, result)

  return result
}
