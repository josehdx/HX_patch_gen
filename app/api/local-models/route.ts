import { NextRequest, NextResponse } from 'next/server'

const ALLOWED_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])

function normalizeLoopbackOpenAIBaseUrl(raw: string): string {
  const parsed = new URL(raw.trim())
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// or https:// protocols are allowed')
  }
  if (!ALLOWED_LOOPBACK_HOSTS.has(parsed.hostname)) {
    throw new Error('Only local loopback hosts (localhost, 127.0.0.1, [::1]) are allowed')
  }
  let base = parsed.toString().replace(/\/+$/, '')
  if (!base.endsWith('/v1')) {
    base = `${base}/v1`
  }
  return base
}

export async function POST(request: NextRequest) {
  try {
    let body: Record<string, unknown>
    try {
      const parsedBody = await request.json()
      if (!parsedBody || typeof parsedBody !== 'object' || Array.isArray(parsedBody)) {
        return NextResponse.json({ ok: false, error: 'Request body must be a JSON object' }, { status: 400 })
      }
      body = parsedBody as Record<string, unknown>
    } catch {
      return NextResponse.json({ ok: false, error: 'Invalid JSON request body' }, { status: 400 })
    }
    const rawBaseUrl = typeof body?.baseUrl === 'string' ? body.baseUrl : ''
    if (!rawBaseUrl.trim()) {
      return NextResponse.json({ ok: false, error: 'Missing baseUrl' }, { status: 400 })
    }

    let baseUrl: string
    try {
      baseUrl = normalizeLoopbackOpenAIBaseUrl(rawBaseUrl)
    } catch (err) {
      return NextResponse.json(
        { ok: false, error: err instanceof Error ? err.message : 'Invalid local URL' },
        { status: 400 }
      )
    }

    const res = await fetch(`${baseUrl}/models`, {
      method: 'GET',
      signal: AbortSignal.timeout(4000),
    })

    if (!res.ok) {
      return NextResponse.json({
        ok: false,
        error: `Local server returned HTTP ${res.status}`,
      })
    }

    // [hx-tier2-stage1-local-models]
    const data = (await res.json()) as { data?: Array<{ id?: string; type?: string }> }
    const models = Array.isArray(data?.data)
      ? data.data
          .filter((m) => {
            const id = typeof m?.id === 'string' ? m.id.trim() : ''
            const typ = String(m?.type ?? '').toLowerCase()
            return Boolean(id) && typ !== 'embedding' && !/(?:embed|nomic)/i.test(id)
          })
          .map((m) => String(m.id).trim())
      : []

    return NextResponse.json({ ok: true, models })
  } catch (err) {
    const msg =
      err instanceof Error && err.name === 'TimeoutError'
        ? 'Connection timed out (4s) — is your local LLM server running?'
        : err instanceof Error
          ? err.message
          : 'Failed to connect to local LLM server'
    return NextResponse.json({ ok: false, error: msg })
  }
}
