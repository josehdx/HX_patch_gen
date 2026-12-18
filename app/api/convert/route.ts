import { NextRequest, NextResponse } from 'next/server'
import { buildPresetInfoMetadata, encodeHspPreset, HighLevelPresetSpec, sanitizeHspFilename } from '@/lib/server/hsp-encoder'
import { HspDocument, serializeHspDocument, validateHspDocument } from '@/lib/server/helix-schema'
import { normalizeStadiumVersion } from '@/lib/server/helix-catalog'
import { lintHspString } from '@/lib/server/sonic-linter'

// [hx-bugfix-audit-v5-7w]
const MAX_CONVERT_BYTES = 2 * 1024 * 1024 // 2 MB safety cap

export async function POST(request: NextRequest) {
  try {
    // [hx-tier2-stage1-convert]
    const rawBodyText = await request.text()
    if (Buffer.byteLength(rawBodyText, 'utf8') > MAX_CONVERT_BYTES) {
      return NextResponse.json({ error: 'Request payload exceeds 2048 KB limit' }, { status: 413 })
    }
    if (!rawBodyText.trim()) {
      return NextResponse.json({ error: 'Request body must be a JSON object' }, { status: 400 })
    }

    let body: Record<string, unknown>
    try {
      const parsed = JSON.parse(rawBodyText)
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
      const hspString = serializeHspDocument(doc)
      const presetInfo = buildPresetInfoMetadata(doc)
      const sonicLint = lintHspString(hspString)
      return NextResponse.json({
        ok: true,
        hspString,
        filename: sanitizeHspFilename(doc.meta.name),
        presetInfo,
        ...(sonicLint ? { sonicLint } : {}),
        validation,
      })
    }

    // Otherwise treat as HighLevelPresetSpec
    const spec = (body?.spec ?? body) as unknown as HighLevelPresetSpec
    const targetVersion =
      typeof body?.targetVersion === 'string' && normalizeStadiumVersion(body.targetVersion)
        ? normalizeStadiumVersion(body.targetVersion)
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

    const sonicLint = encoded.hspString
      ? lintHspString(encoded.hspString, { userPrompt: spec.userPrompt })
      : null

    return NextResponse.json({
      ok: true,
      hspString: encoded.hspString,
      filename: encoded.filename,
      ...(encoded.presetInfo ? { presetInfo: encoded.presetInfo } : {}),
      ...(sonicLint ? { sonicLint } : {}),
      validation: { valid: true, errors: [] },
      ...(encoded.warnings && encoded.warnings.length > 0 ? { warnings: encoded.warnings } : {}),
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to encode .hsp preset'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
