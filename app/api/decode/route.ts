import { NextRequest, NextResponse } from 'next/server'
import { decodeHspString } from '@/lib/server/hsp-decoder'
import { lintDecodedPresetSummary } from '@/lib/server/sonic-linter'
import { buildPresetInfoMetadata } from '@/lib/server/hsp-encoder'


// [hx-tier2-stage1-decode]
const MAX_HSP_BYTES = 2 * 1024 * 1024 // 2 MB safety cap

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') ?? ''
    let rawHsp = ''

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData()
      const entry = formData.get('file')
      if (!(entry instanceof File)) {
        return NextResponse.json({ error: 'Missing .hsp file upload' }, { status: 400 })
      }
      if (entry.size > MAX_HSP_BYTES) {
        return NextResponse.json(
          { error: `Preset file too large (${Math.round(entry.size / 1024)} KB; max 2048 KB)` },
          { status: 413 }
        )
      }
      rawHsp = await entry.text()
    } else {
      let body: Record<string, unknown>
      try {
        const parsed = await request.json()
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return NextResponse.json({ error: 'Request body must be a JSON object' }, { status: 400 })
        }
        body = parsed as Record<string, unknown>
      } catch {
        return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
      }
      if (typeof body.hspString === 'string') {
        rawHsp = body.hspString
      } else if (typeof body.content === 'string') {
        rawHsp = body.content
      }
      if (Buffer.byteLength(rawHsp, 'utf8') > MAX_HSP_BYTES) {
        return NextResponse.json({ error: 'Preset content exceeds 2048 KB limit' }, { status: 413 })
      }
    }

    if (!rawHsp.trim()) {
      return NextResponse.json({ error: 'Missing .hsp content' }, { status: 400 })
    }

    const decoded = decodeHspString(rawHsp)
    if (!decoded.ok) {
      return NextResponse.json({ error: decoded.error ?? 'Invalid .hsp file' }, { status: 400 })
    }

    const sonicLint = decoded.summary ? lintDecodedPresetSummary(decoded.summary) : undefined
    // [hx-bugfix-audit-v5-7s]
    const presetInfo = decoded.document ? buildPresetInfoMetadata(decoded.document) : undefined

    return NextResponse.json({
      summary: decoded.summary,
      document: decoded.document,
      ...(sonicLint ? { sonicLint } : {}),
      ...(presetInfo ? { presetInfo } : {}),
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to decode .hsp file'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
