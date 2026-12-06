import { NextRequest, NextResponse } from 'next/server'
import { runChat, SYSTEM_PROMPT_FULL } from '@/lib/server/ai-tools'
import type { AiProvider } from '@/lib/types'

export const maxDuration = 300

function resolveProvider(raw?: string): AiProvider {
  if (raw === 'anthropic' || raw === 'openai' || raw === 'gemini') return raw
  return 'gemini'
}

function resolveApiKey(provider: AiProvider, clientKey?: string): string {
  const trimmed = (clientKey ?? '').trim()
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
  return process.env.OPENAI_MODEL || 'gpt-5-mini'
}

export async function POST(request: NextRequest) {
  console.log('[chat] request received')

  const body = await request.json()
  const { messages, currentPresetSummary, aiConfig } = body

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
      cleanMessages[lastIdx] = {
        ...cleanMessages[lastIdx],
        content: `${cleanMessages[lastIdx].content}\n\n[Active Helix Stadium Native Preset Context]:\n${JSON.stringify(currentPresetSummary)}`,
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

  if (!apiKey) {
    return NextResponse.json(
      {
        error: `No API key configured for ${provider}. Open Settings to add your personal API key or set it in .env.local.`,
      },
      { status: 500 }
    )
  }

  console.log(`[chat] provider=${provider} model=${model} msgs=${cleanMessages.length}`)

  try {
    const result = await runChat({
      messages: cleanMessages,
      provider,
      model,
      apiKey,
      tavilyApiKey,
      systemInstruction: SYSTEM_PROMPT_FULL,
    })

    console.log('[chat] done')
    return NextResponse.json(result)
  } catch (err) {
    console.error('[chat] error:', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
