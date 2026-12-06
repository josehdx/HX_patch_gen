import { NextRequest, NextResponse } from 'next/server'
import { encodeHspPreset, HighLevelPresetSpec, sanitizeHspFilename } from '@/lib/server/hsp-encoder'
import { HspDocument, serializeHspDocument, validateHspDocument } from '@/lib/server/helix-schema'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Support direct HspDocument serialization/validation
    if (body && typeof body === 'object' && 'meta' in body && 'preset' in body) {
      const doc = body as HspDocument
      const validation = validateHspDocument(doc)
      if (!validation.valid) {
        return NextResponse.json(
          { ok: false, errors: validation.errors, error: validation.errors.join('; ') },
          { status: 400 }
        )
      }
      return NextResponse.json({
        ok: true,
        hspString: serializeHspDocument(doc),
        filename: sanitizeHspFilename(doc.meta.name),
        validation,
      })
    }

    // Otherwise treat as HighLevelPresetSpec
    const spec = (body?.spec ?? body) as HighLevelPresetSpec
    if (!spec || typeof spec !== 'object' || !Array.isArray(spec.flows)) {
      return NextResponse.json(
        { error: 'Invalid request body: expected HighLevelPresetSpec or HspDocument' },
        { status: 400 }
      )
    }

    const encoded = encodeHspPreset(spec)
    if (!encoded.ok) {
      return NextResponse.json(
        { ok: false, errors: encoded.errors, error: encoded.errors.join('; ') },
        { status: 400 }
      )
    }

    return NextResponse.json({
      ok: true,
      hspString: encoded.hspString,
      filename: encoded.filename,
      validation: { valid: true, errors: [] },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to encode .hsp preset'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
