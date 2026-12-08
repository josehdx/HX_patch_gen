import { NextRequest, NextResponse } from 'next/server'
import {
  findDuplicateCategoryGroups,
  formatCompactPresetContextForLocal,
  runChat,
  SYSTEM_PROMPT_FULL,
} from '@/lib/server/ai-tools'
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

  const provider = resolveProvider(aiConfig?.provider)

  if (currentPresetSummary && cleanMessages.length > 0) {
    const lastIdx = cleanMessages.length - 1
    if (cleanMessages[lastIdx].role === 'user') {
      const lockNote = lockStructure
        ? '\n[lockStructure=true: Use modify_helix_template ONLY. You may optionally call search_rig_tone ONCE to verify a song\'s tuning, tempo (BPM), gain character, and effects, but do NOT call search_helix_models or list_helix_models, and do NOT pass model in modify_helix_template. Keep the existing signal chain structure, block order, block models, input/output routing, split/join bypass states, and stereo pan/balance settings intact; only change @enabled states on processing blocks (explicitly set enabled: true on any bypassed block you want active), tune parameters (including non-structural split/join mix parameters like RouteTo, Frequency, Threshold, A Level, or B Level when needed), and update name/tempo (always pass song BPM in tempo and sync delay/reverb timing to the song). Check parked Turn-0 state hints (e.g., Pitch Heel/Toe/Pedal, Wah Mix/Level/FcHigh, FeedbackSim Enable, Split RouteTo) before assuming factory defaults. Always report the song\'s recorded tuning (and note when Drop/Open tunings require physical re-tuning vs. uniform pitch shifting), never silently enable a pitch block unless asked, and honestly note if the locked amp hits its gain/voicing limit (suggesting unchecking Lock Structure to swap amps). Report only the actual saved state from finalBlocks. Exception: if the user explicitly asks to build a brand-new unrelated preset from scratch (not tweaking the active preset), call generate_helix_preset instead.]'
        : '\n[lockStructure=false (Unlocked Preset Edit): You may swap amp/cab/FX models, tune dual-cab slots via slotIndex (0 or 1), tune split/join mix parameters (RouteTo, Frequency, Threshold, A Level/B Level — keep B Polarity Normal unless asked), change @enabled states, update name/tempo (pass song BPM in tempo and sync delay/reverb timing), and tune parameters in place via modify_helix_template (or rebuild from scratch via generate_helix_preset). Keep pre-amp FX *Mono and post-dual-cab/post-stereo FX *Stereo so stereo/Haas width never collapses to mono. Do NOT call modify_helix_template prematurely before researching/selecting replacement models. Workflow: (1) optionally call search_rig_tone once if matching a real artist/song rig, (2) batch all search_helix_models lookups for replacement models into ONE turn, (3) call get_helix_model_params once for the exact verified modelIds you will swap in or tune, and (4) call modify_helix_template ONCE combining enabled, model swaps, and params for ONLY the 1-6 changed blocks. Report ONLY the actual saved blocks from finalBlocks.]'
      const duplicateGroups = findDuplicateCategoryGroups(currentPresetSummary)
      const duplicateNote =
        duplicateGroups.length > 0
          ? `\n[Duplicate FX Families in Active Preset]: ${duplicateGroups
              .map(
                (g) =>
                  `${g.category}: ${g.blocks
                    .map((b) => `${b.flowIndex}:${b.blockKey} ${b.modelId} (${b.enabled ? 'ON' : 'OFF'})`)
                    .join(', ')}`
              )
              .join(' | ')}\n[Duplicate FX Rules]: Follow the user's exact FX selection strictly: if they name a specific variant (e.g., WhamMono) or reply to a clarification prompt (e.g., "Option A", "Option B", "Option 1", "Option 2"), enable/tweak ONLY that chosen sibling (set Mix: 1.0 for uniform guitar detuning), leave sibling variations untouched, AND apply all remaining song/tone/amp/tempo/name adjustments from the user's previous request in the same modify_helix_template call. If the user asks to enable/disable/tweak an effect family listed under [Duplicate FX Families in Active Preset] WITHOUT specifying which variation (and without saying "both"/"all"), do NOT call modify_helix_template; immediately ask the user which specific block from the preset they mean.`
          : ''
      const serializedPresetContext =
        provider === 'local'
          ? JSON.stringify(formatCompactPresetContextForLocal(currentPresetSummary))
          : JSON.stringify(currentPresetSummary)
      cleanMessages[lastIdx] = {
        ...cleanMessages[lastIdx],
        content: `${cleanMessages[lastIdx].content}\n\n[Active Helix Stadium Native Preset Context]:\n${serializedPresetContext}${lockNote}${duplicateNote}`,
      }
    }
  }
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
    `[chat] provider=${provider} model=${model} targetVersion=${targetVersion} lockStructure=${Boolean(lockStructure)} activePreset=${Boolean(currentPresetDocument)} msgs=${cleanMessages.length}`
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
