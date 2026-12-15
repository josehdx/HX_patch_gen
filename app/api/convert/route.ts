import { NextRequest, NextResponse } from 'next/server'
import { encodeHspPreset, HighLevelPresetSpec, sanitizeHspFilename } from '@/lib/server/hsp-encoder'
import { HspDocument, serializeHspDocument, validateHspDocument } from '@/lib/server/helix-schema'

export async function POST(request: NextRequest) {
  try {
    // [hx-tier2-stage1-convert]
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

    // Support direct HspDocument serialization/validation
    if ('meta' in body && 'preset' in body) {
      const doc = body as unknown as HspDocument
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
    const spec = (body?.spec ?? body) as unknown as HighLevelPresetSpec
    const targetVersion =
      typeof body?.targetVersion === 'string' && body.targetVersion.trim()
        ? body.targetVersion.trim()
        : undefined
    if (!spec || typeof spec !== 'object' || !Array.isArray(spec.flows)) {
      return NextResponse.json(
        { error: 'Invalid request body: expected HighLevelPresetSpec or HspDocument' },
        { status: 400 }
      )
    }

    const encoded = encodeHspPreset(spec, targetVersion)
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
      ...(encoded.warnings && encoded.warnings.length > 0 ? { warnings: encoded.warnings } : {}),
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to encode .hsp preset'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
