import { NextRequest, NextResponse } from 'next/server'
import { decodeHspString } from '@/lib/server/hsp-decoder'

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') ?? ''
    let rawHsp = ''

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData()
      const file = formData.get('file') as File | null
      if (!file) {
        return NextResponse.json({ error: 'Missing .hsp file' }, { status: 400 })
      }
      rawHsp = await file.text()
    } else {
      const body = await request.json()
      if (typeof body?.hspString === 'string') {
        rawHsp = body.hspString
      } else if (typeof body?.content === 'string') {
        rawHsp = body.content
      }
    }

    if (!rawHsp.trim()) {
      return NextResponse.json({ error: 'Missing .hsp content' }, { status: 400 })
    }

    const decoded = decodeHspString(rawHsp)
    if (!decoded.ok) {
      return NextResponse.json({ error: decoded.error ?? 'Invalid .hsp file' }, { status: 400 })
    }

    return NextResponse.json({
      summary: decoded.summary,
      document: decoded.document,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to decode .hsp file'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
