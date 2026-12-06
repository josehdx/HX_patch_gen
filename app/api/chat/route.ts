import { NextRequest, NextResponse } from 'next/server'
import { runChat, SYSTEM_PROMPT_FULL } from '@/lib/server/ai-tools'
import { getAvailableVersions, getDefaultVersion } from '@/lib/server/helix-catalog'
import type { AiProvider, WebSearchMode } from '@/lib/types'

export const maxDuration = 300

const ALLOWED_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])

function resolveProvider(raw?: string): AiProvider {
  if (raw === 'anthropic' || raw === 'openai' || raw === 'gemini' || raw === 'local') {
    return raw
  }
  return 'gemini'
}

function normalizeLocalBaseUrl(raw?: string): string {
  const candidate = (raw || 'http://127.0.0.1:11434/v1').trim()
  const parsed = new URL(candidate)
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Local LLM URL must use http:// or https://')
  }
  if (!ALLOWED_LOOPBACK_HOSTS.has(parsed.hostname)) {
    throw new Error('Local LLM URL must point to localhost, 127.0.0.1, or [::1]')
  }
  let base = parsed.toString().replace(/\/+$/, '')
  if (!base.endsWith('/v1')) base = `${base}/v1`
  return base
}

function resolveApiKey(provider: AiProvider, clientKey?: string): string {
  const trimmed = (clientKey ?? '').trim()
  if (provider === 'local') return trimmed || 'local-llm'
  if (trimmed) return trimmed
  if (provider === 'gemini') {
    return (
      process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
      process.env.GEMINI_API_KEY ||
      ''
    ).trim()
  }
  if (provider === 'anthropic') {
    return (process.env.ANTHROPIC_API_KEY || '').trim()
  }
  return (process.env.OPENAI_API_KEY || '').trim()
}

function resolveModel(provider: AiProvider, clientModel?: string): string {
  const trimmed = (clientModel ?? '').trim()
  if (trimmed) return trimmed
  if (provider === 'gemini') return process.env.GEMINI_MODEL || 'gemini-2.5-flash'
  if (provider === 'anthropic') return process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6'
  if (provider === 'local') return 'qwen2.5:14b'
  return process.env.OPENAI_MODEL || 'gpt-5-mini'
}

export async function POST(request: NextRequest) {
  console.log('[chat] request received')

  const body = await request.json()
  const {
    messages,
    currentPresetSummary,
    currentPresetDocument,
    lockStructure,
    targetVersion: rawTargetVersion,
    aiConfig,
  } = body

  const availableVersions = getAvailableVersions()
  const defaultVersion = getDefaultVersion()
  const targetVersion =
    typeof rawTargetVersion === 'string' && availableVersions.includes(rawTargetVersion)
      ? rawTargetVersion
      : defaultVersion

  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: 'Invalid messages' }, { status: 400 })
  }

  const cleanMessages: { role: 'user' | 'assistant'; content: string }[] = messages.map(
    (m: { role: 'user' | 'assistant'; content: string }) => ({
      role: m.role,
      content: m.content,
    })
  )

  if (currentPresetSummary && cleanMessages.length > 0) {
    const lastIdx = cleanMessages.length - 1
    if (cleanMessages[lastIdx].role === 'user') {
      const lockNote = lockStructure
        ? '\n[lockStructure=true: Use modify_helix_template. Keep the existing signal chain structure, block order, block models, split/merge/output routing, and stereo pan settings intact; only change @enabled states, tune parameters, and update name/tempo.]'
        : '\n[lockStructure=false: You may modify the existing preset via modify_helix_template or generate a new one via generate_helix_preset.]'
      cleanMessages[lastIdx] = {
        ...cleanMessages[lastIdx],
        content: `${cleanMessages[lastIdx].content}\n\n[Active Helix Stadium Native Preset Context]:\n${JSON.stringify(currentPresetSummary)}${lockNote}`,
      }
    }
  }

  const provider = resolveProvider(aiConfig?.provider)
  const apiKey = resolveApiKey(provider, aiConfig?.apiKey)
  const model = resolveModel(provider, aiConfig?.model)
  const tavilyApiKey = (
    (aiConfig?.tavilyApiKey ?? '').trim() ||
    (process.env.TAVILY_API_KEY ?? '').trim()
  )
  const webSearchMode: WebSearchMode = aiConfig?.webSearchMode ?? 'auto'
  const searxngUrl = (aiConfig?.searxngUrl ?? 'http://127.0.0.1:8080').trim()

  let localBaseUrl: string | undefined
  if (provider === 'local') {
    try {
      localBaseUrl = normalizeLocalBaseUrl(aiConfig?.localBaseUrl)
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Invalid local LLM URL' },
        { status: 400 }
      )
    }
  }

  if (!apiKey && provider !== 'local') {
    return NextResponse.json(
      {
        error: `No API key configured for ${provider}. Open Settings to add your personal API key or set it in .env.local.`,
      },
      { status: 500 }
    )
  }

  console.log(
    `[chat] provider=${provider} model=${model} targetVersion=${targetVersion} msgs=${cleanMessages.length}`
  )

  try {
    const result = await runChat({
      messages: cleanMessages,
      provider,
      model,
      apiKey,
      tavilyApiKey,
      localBaseUrl,
      webSearchMode,
      searxngUrl,
      systemInstruction: `${SYSTEM_PROMPT_FULL}\n\n## Active Target Version\n- **Helix Stadium Native v${targetVersion}**: Only select and generate models compatible with v${targetVersion}.`,
      currentPresetDocument: currentPresetDocument ?? undefined,
      lockStructure: Boolean(lockStructure),
      targetVersion,
    })

    console.log('[chat] done')
    return NextResponse.json(result)
  } catch (err) {
    console.error('[chat] error:', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
