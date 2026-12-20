// [hx-custom-cloud-models-v5-9a]
import { NextResponse } from 'next/server'
import type { AiProvider } from '@/lib/types'

export const runtime = 'nodejs'

export interface CloudModelOption {
  id: string
  label?: string
}

function resolveCloudApiKey(provider: Exclude<AiProvider, 'local'>, clientKey?: string): string {
  const trimmed = (clientKey ?? '').trim()
  if (trimmed) return trimmed
  if (provider === 'gemini') {
    return (
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_AI_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      ''
    ).trim()
  }
  if (provider === 'anthropic') {
    return (process.env.ANTHROPIC_API_KEY || '').trim()
  }
  return (process.env.OPENAI_API_KEY || '').trim()
}

async function fetchJsonWithTimeout(
  url: string,
  headers: Record<string, string>,
  timeoutMs = 10_000
): Promise<{ ok: boolean; status: number; data: any; errorText?: string }> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers,
      signal: controller.signal,
      cache: 'no-store',
    })
    const text = await res.text()
    let data: any = null
    try {
      data = text ? JSON.parse(text) : null
    } catch {
      data = null
    }
    if (!res.ok) {
      const apiMsg =
        data?.error?.message ??
        (typeof data?.error === 'string' ? data.error : undefined) ??
        text.slice(0, 180)
      return {
        ok: false,
        status: res.status,
        data,
        errorText: apiMsg || `HTTP ${res.status}`,
      }
    }
    return { ok: true, status: res.status, data }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error'
    return { ok: false, status: 0, data: null, errorText: msg }
  } finally {
    clearTimeout(timer)
  }
}

export async function POST(request: Request) {
  let body: { provider?: string; apiKey?: string }
  try {
    body = (await request.json()) as { provider?: string; apiKey?: string }
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 })
  }

  const rawProvider = String(body?.provider ?? '').trim().toLowerCase()
  if (rawProvider !== 'gemini' && rawProvider !== 'openai' && rawProvider !== 'anthropic') {
    return NextResponse.json(
      { ok: false, error: 'Provider must be gemini, openai, or anthropic.' },
      { status: 400 }
    )
  }

  const provider: Exclude<AiProvider, 'local'> = rawProvider
  const apiKey = resolveCloudApiKey(provider, body.apiKey)
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        error: `No API key configured for ${provider}. Paste your key above or set it in .env.local.`,
      },
      { status: 200 }
    )
  }

  if (provider === 'gemini') {
    const res = await fetchJsonWithTimeout(
      'https://generativelanguage.googleapis.com/v1beta/models?pageSize=200',
      { 'x-goog-api-key': apiKey }
    )
    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: `Gemini API error (${res.status || 'network'}): ${res.errorText}` },
        { status: 200 }
      )
    }
    const rawList: Array<Record<string, any>> = Array.isArray(res.data?.models) ? res.data.models : []
    const seen = new Set<string>()
    const models: CloudModelOption[] = []
    for (const item of rawList) {
      const slug = String(item?.name ?? '').trim().replace(/^models\//i, '')
      if (!slug || seen.has(slug)) continue
      const methods: string[] = Array.isArray(item?.supportedGenerationMethods)
        ? item.supportedGenerationMethods.map((m: unknown) => String(m))
        : []
      if (methods.length > 0 && !methods.includes('generateContent')) continue
      if (!/^gemini-/i.test(slug)) continue
      if (/^gemini-(?:1\.|2\.0)/i.test(slug)) continue
      if (/(?:embedding|imagen|veo|tts|aqa|native-audio|vision-only|bisheng)/i.test(slug)) continue
      seen.add(slug)
      const displayName = typeof item?.displayName === 'string' ? item.displayName.trim() : ''
      models.push({
        id: slug,
        ...(displayName && displayName.toLowerCase() !== slug.toLowerCase() ? { label: displayName } : {}),
      })
    }
    models.sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true }))
    return NextResponse.json({ ok: true, provider, models })
  }

  if (provider === 'openai') {
    const res = await fetchJsonWithTimeout('https://api.openai.com/v1/models', {
      Authorization: `Bearer ${apiKey}`,
    })
    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: `OpenAI API error (${res.status || 'network'}): ${res.errorText}` },
        { status: 200 }
      )
    }
    const rawList: Array<Record<string, any>> = Array.isArray(res.data?.data) ? res.data.data : []
    const seen = new Set<string>()
    const models: CloudModelOption[] = []
    for (const item of rawList) {
      const slug = String(item?.id ?? '').trim()
      if (!slug || seen.has(slug)) continue
      if (!/^(?:gpt-|o[134](?:-|$)|chatgpt-)/i.test(slug)) continue
      if (/(?:audio|realtime|transcribe|tts|whisper|image|dall-e|embedding|moderation|instruct)/i.test(slug)) continue
      seen.add(slug)
      models.push({ id: slug })
    }
    models.sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true }))
    return NextResponse.json({ ok: true, provider, models })
  }

  // Anthropic
  const res = await fetchJsonWithTimeout('https://api.anthropic.com/v1/models?limit=100', {
    'x-api-key': apiKey,
    'anthropic-version': '2023-06-01',
  })
  if (!res.ok) {
    return NextResponse.json(
      { ok: false, error: `Anthropic API error (${res.status || 'network'}): ${res.errorText}` },
      { status: 200 }
    )
  }
  const rawList: Array<Record<string, any>> = Array.isArray(res.data?.data) ? res.data.data : []
  const seen = new Set<string>()
  const models: CloudModelOption[] = []
  for (const item of rawList) {
    const slug = String(item?.id ?? '').trim()
    if (!slug || seen.has(slug)) continue
    seen.add(slug)
    const displayName = typeof item?.display_name === 'string' ? item.display_name.trim() : ''
    models.push({
      id: slug,
      ...(displayName && displayName.toLowerCase() !== slug.toLowerCase() ? { label: displayName } : {}),
    })
  }
  return NextResponse.json({ ok: true, provider, models })
}
