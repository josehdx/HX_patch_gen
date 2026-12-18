// [hx-decompose-v5-7q-s2]
import { getDefaultVersion, getModel, isModelAllowedForVersion, normalizeRoutingModelAlias } from './helix-catalog'
import { stripPresetContext } from './rig-search-compress'

export const REGISTERED_TOOL_NAMES = new Set<string>(['search_rig_tone', 'list_helix_models', 'search_helix_models', 'get_helix_model_params', 'generate_helix_preset', 'modify_helix_template'])

export interface ExtractedLocalToolCall {
  name: string
  arguments: Record<string, unknown>
}

function normalizeLocalToolCallEntry(raw: unknown): ExtractedLocalToolCall | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const obj = raw as Record<string, unknown>

  let name: unknown
  let rawArgs: unknown

  if (obj.function && typeof obj.function === 'object' && !Array.isArray(obj.function)) {
    const fn = obj.function as Record<string, unknown>
    name = fn.name
    rawArgs = fn.arguments
  } else if (typeof obj.name === 'string') {
    name = obj.name
    rawArgs = obj.arguments ?? obj.parameters
  } else if (typeof obj.tool === 'string') {
    name = obj.tool
    rawArgs = obj.parameters ?? obj.arguments
  }

  if (typeof name !== 'string' || !REGISTERED_TOOL_NAMES.has(name)) {
    return null
  }

  let args: Record<string, unknown> = {}
  if (typeof rawArgs === 'string') {
    try {
      const parsed = JSON.parse(rawArgs)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        args = parsed as Record<string, unknown>
      }
    } catch {
      args = {}
    }
  } else if (rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)) {
    args = rawArgs as Record<string, unknown>
  }

  return { name, arguments: args }
}

function parseLocalToolCallJson(jsonText: string): ExtractedLocalToolCall[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(jsonText.trim())
  } catch {
    return []
  }
  const items = Array.isArray(parsed) ? parsed : [parsed]
  const calls: ExtractedLocalToolCall[] = []
  for (const item of items) {
    const normalized = normalizeLocalToolCallEntry(item)
    if (normalized) calls.push(normalized)
  }
  return calls
}

/**
 * Extracts tool calls from local-LLM text output when the model emits JSON
 * inside `<tool_call>` tags, Markdown code fences, or as a standalone JSON payload.
 */
export function stripLocalReasoningTags(content: string): string {
  if (!content) return ''
  return content
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<think>[\s\S]*$/i, '')
    .trim()
}

export function extractFallbackLocalToolCalls(content: string): {
  calls: ExtractedLocalToolCall[]
  cleanedProse: string
} {
  if (!content) return { calls: [], cleanedProse: '' }

  const calls: ExtractedLocalToolCall[] = []
  let prose = stripLocalReasoningTags(content)

  // a) <tool_call>...</tool_call> blocks
  prose = prose.replace(/<tool_call>\s*([\s\S]*?)\s*<\/tool_call>/gi, (match, inner: string) => {
    const extracted = parseLocalToolCallJson(inner)
    if (extracted.length > 0) {
      calls.push(...extracted)
      return ''
    }
    return match
  })

  // b) ```json ... ``` or ``` ... ``` fenced blocks
  prose = prose.replace(/```(?:json)?\s*\n?([\s\S]*?)\n?\s*```/gi, (match, inner: string) => {
    const extracted = parseLocalToolCallJson(inner)
    if (extracted.length > 0) {
      calls.push(...extracted)
      return ''
    }
    return match
  })

  // c) Standalone JSON object/array when the entire trimmed message is JSON
  const trimmed = prose.trim()
  if (
    calls.length === 0 &&
    ((trimmed.startsWith('{') && trimmed.endsWith('}')) ||
      (trimmed.startsWith('[') && trimmed.endsWith(']')))
  ) {
    const extracted = parseLocalToolCallJson(trimmed)
    if (extracted.length > 0) {
      calls.push(...extracted)
      prose = ''
    }
  }

  return {
    calls,
    cleanedProse: prose.trim(),
  }
}

/**
 * Stage-gates local-LLM tool calls so speculative multi-stage dumps in a single
 * turn are executed one stage at a time:
 * 1) search_rig_tone
 * 2) list_helix_models / search_helix_models (deduplicated, max 4)
 * 3) get_helix_model_params
 * 4) generate_helix_preset / modify_helix_template
 */
export function filterLocalStageToolCalls(calls: ExtractedLocalToolCall[]): {
  kept: ExtractedLocalToolCall[]
  skipped: ExtractedLocalToolCall[]
} {
  if (calls.length <= 1) return { kept: calls, skipped: [] }

  const hasResearch = calls.some((c) => c.name === 'search_rig_tone')
  if (hasResearch) {
    return {
      kept: calls.filter((c) => c.name === 'search_rig_tone'),
      skipped: calls.filter((c) => c.name !== 'search_rig_tone'),
    }
  }

  const isDiscovery = (c: ExtractedLocalToolCall) =>
    c.name === 'list_helix_models' || c.name === 'search_helix_models'
  if (calls.some(isDiscovery)) {
    const kept: ExtractedLocalToolCall[] = []
    const skipped: ExtractedLocalToolCall[] = []
    const seen = new Set<string>()
    for (const c of calls) {
      if (!isDiscovery(c)) {
        skipped.push(c)
        continue
      }
      const key = `${c.name}:${JSON.stringify(c.arguments)}`
      if (seen.has(key) || kept.length >= 12) {
        skipped.push(c)
        continue
      }
      seen.add(key)
      kept.push(c)
    }
    return { kept, skipped }
  }

  const hasParams = calls.some((c) => c.name === 'get_helix_model_params')
  if (hasParams) {
    return {
      kept: calls.filter((c) => c.name === 'get_helix_model_params'),
      skipped: calls.filter((c) => c.name !== 'get_helix_model_params'),
    }
  }

  return { kept: calls, skipped: [] }
}

export function shouldSkipLocalRigWebSearch(rawText: string): boolean {
  const text = stripPresetContext(rawText).trim()
  if (!text) return false
  if (
    /\b(?:song|album|artist|band|guitarist|tone\s+of|sound\s+like|style\s+of|inspired\s+by|cover\s+of|live\s+tone|studio\s+tone)\b/i.test(
      text
    )
  ) {
    return false
  }
  if (
    /\b(?:Agoura_Amp|HD2_(?:Amp|CabMicIr|Delay|Dist|Chorus|Reverb|Pitch)|HX2_|VIC_|P35_AppDSP)\w+/i.test(
      text
    )
  ) {
    return true
  }
  return (
    /\bpath\s*(?:1|2|1a|1b|2a|2b|a|b)\b/i.test(text) &&
    /\b(?:split|merge|join)\b/i.test(text) &&
    /\b\d{2,3}\s*bpm\b/i.test(text)
  )
}

// [hx-local-48-fastpath]
const PROMPT_CATALOG_ID_RE = /\b(?:Agoura|HD2|HX2|VIC|L6SPB|P35|C63)_[A-Za-z0-9_]+\b/g

export function extractPromptVerifiedCatalogIds(rawText: string, targetVersion?: string): string[] {
  const matches = String(rawText ?? '').match(PROMPT_CATALOG_ID_RE) ?? []
  const ver = targetVersion || getDefaultVersion()
  const seen = new Set<string>()
  const verified: string[] = []
  for (const rawId of matches) {
    const resolvedId = normalizeRoutingModelAlias(rawId)
    if (/^(?:C63|P35)_(?:Input|Output)/i.test(resolvedId)) continue
    const entry = getModel(resolvedId)
    if (!entry) continue
    const isRoutingUtility = /^P35_AppDSP(?:Split|Join)/i.test(entry.model)
    if (!entry.verifiedParams && !isRoutingUtility) continue
    if (!isModelAllowedForVersion(entry, ver)) continue
    const key = entry.model.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    verified.push(entry.model)
  }
  return verified
}

export function isLocalDenseGridRequest(rawText: string, verifiedCount: number): boolean {
  if (verifiedCount >= 12) return true
  const text = String(rawText ?? '')
  return (
    /\b(?:2[4-9]|[34]\d)\s*(?:\/\s*48\s*)?(?:processing\s+|routing\s+)?blocks?\b/i.test(text) ||
    /\b48\s*\/\s*48\b/i.test(text) ||
    /\bfull[-\s]*grid\b/i.test(text) ||
    /\bsuper[-\s]*serial\b/i.test(text)
  )
}

// [hx-local-anti-loop-v5-6e]
export function hasLocalRepetitionLoop(text: string): boolean {
  if (!text || text.length < 320) return false
  const lineCounts = new Map<string, number>()
  for (const raw of text.split(/\r?\n/)) {
    const norm = raw.trim().toLowerCase().replace(/\s+/g, ' ')
    if (norm.length < 24) continue
    const next = (lineCounts.get(norm) ?? 0) + 1
    if (next >= 4) return true
    lineCounts.set(norm, next)
  }
  const compact = text.toLowerCase().replace(/\s+/g, ' ')
  if (compact.length >= 480) {
    const tail = compact.slice(-1600)
    const chunkCounts = new Map<string, number>()
    for (let i = 0; i <= tail.length - 80; i += 20) {
      const chunk = tail.slice(i, i + 80)
      const next = (chunkCounts.get(chunk) ?? 0) + 1
      if (next >= 4) return true
      chunkCounts.set(chunk, next)
    }
  }
  return false
}
