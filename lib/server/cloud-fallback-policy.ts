// [hx-decompose-v5-7r-s2]
import type { AiProvider } from '../types'

const RETIRED_GEMINI_MODEL_RE = /^(?:models\/)?gemini-(?:1\.|2\.[05]|3\.5)/i

// [hx-custom-cloud-models-v5-9a]
export function normalizeCloudModelForProvider(
  provider: AiProvider,
  rawModel?: string,
  options?: { allowExplicitCustom?: boolean }
): string {
  const cleaned = (rawModel ?? '').trim().replace(/^models\//i, '')
  if (options?.allowExplicitCustom && cleaned) {
    return cleaned
  }
  if (provider === 'gemini') {
    if (!cleaned || RETIRED_GEMINI_MODEL_RE.test(cleaned)) {
      return 'gemini-4-hydrogen'
    }
    return cleaned
  }
  if (provider === 'anthropic') {
    return cleaned || 'claude-sonnet-4-6'
  }
  if (provider === 'openai') {
    return cleaned || 'gpt-5-mini'
  }
  return cleaned || 'qwen3.5'
}

export function getCloudModelFallbackChain(
  provider: AiProvider,
  primaryModel: string,
  options?: { allowExplicitCustom?: boolean }
): string[] {
  const normPrimary = normalizeCloudModelForProvider(provider, primaryModel, options)
  const defaults: Record<AiProvider, string[]> = {
    gemini: ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-3-flash-preview'],
    openai: ['gpt-5-mini', 'gpt-4.1-mini', 'gpt-4.1'],
    anthropic: ['claude-sonnet-4-6', 'claude-haiku-4-5'],
    local: [],
  }
  const seen = new Set<string>()
  const out: string[] = []
  if (options?.allowExplicitCustom && normPrimary) {
    seen.add(normPrimary)
    out.push(normPrimary)
  }
  for (const cand of [normPrimary, ...defaults[provider]]) {
    const m = normalizeCloudModelForProvider(provider, cand)
    if (m && !seen.has(m)) {
      seen.add(m)
      out.push(m)
    }
  }
  return out
}

export interface CloudErrorClassification {
  shouldRetrySameModel: boolean
  shouldFallbackModel: boolean
  shouldFallbackProvider: boolean
  statusCode?: number
  reason: string
}

export function classifyCloudFallbackError(err: unknown): CloudErrorClassification {
  const errObj = (err && typeof err === 'object' ? err : {}) as Record<string, unknown>
  const msg = err instanceof Error ? err.message : String(err ?? '')
  let statusCode: number | undefined =
    typeof errObj.status === 'number'
      ? errObj.status
      : typeof errObj.statusCode === 'number'
        ? errObj.statusCode
        : undefined
  if (statusCode === undefined) {
    const codeMatch =
      /"code"\s*:\s*(4\d\d|5\d\d)\b/.exec(msg) ??
      /\bAPI error \((4\d\d|5\d\d)\)/i.exec(msg) ??
      /\bstatus(?:Code)?[:=\s]+(4\d\d|5\d\d)\b/i.exec(msg)
    if (codeMatch) statusCode = Number(codeMatch[1])
  }

  const isRateOrQuotaText =
    /resource_exhausted|rate[\s_-]*limit|too many requests|quota|overloaded|high demand|capacity|busy|temporarily unavailable|overloaded_error/i.test(
      msg
    )
  const isAuthError =
    statusCode === 401 ||
    (statusCode === 403 && !isRateOrQuotaText) ||
    /api_key_invalid|invalid[\s_-]*(?:x-)?api[\s_-]*key|incorrect api key|authentication_error|api key not valid|unauthorized/i.test(
      msg
    )
  if (isAuthError) {
    return {
      shouldRetrySameModel: false,
      shouldFallbackModel: false,
      shouldFallbackProvider: true,
      statusCode,
      reason: 'auth_error',
    }
  }

  const isModelUnavailable =
    statusCode === 404 ||
    /not_found|no longer available|model_not_found|does not exist|unsupported model|is not found for api version/i.test(
      msg
    )
  if (isModelUnavailable) {
    return {
      shouldRetrySameModel: false,
      shouldFallbackModel: true,
      shouldFallbackProvider: true,
      statusCode: statusCode ?? 404,
      reason: 'model_unavailable',
    }
  }

  const isHardQuota =
    /exceeded your current quota|insufficient_quota|billing_hard_limit|generaterequestsperday|perday|daily limit/i.test(
      msg
    )
  if (isHardQuota) {
    return {
      shouldRetrySameModel: false,
      shouldFallbackModel: true,
      shouldFallbackProvider: true,
      statusCode: statusCode ?? 429,
      reason: 'quota_exhausted',
    }
  }

  const isBusyOrTransient =
    (statusCode !== undefined && [408, 429, 500, 502, 503, 504, 529].includes(statusCode)) ||
    isRateOrQuotaText ||
    /unavailable|internal error|bad gateway|gateway timeout|fetch failed|etimedout|econnreset/i.test(
      msg
    )
  if (isBusyOrTransient) {
    return {
      shouldRetrySameModel: true,
      shouldFallbackModel: true,
      shouldFallbackProvider: true,
      statusCode,
      reason: 'provider_busy',
    }
  }

  return {
    shouldRetrySameModel: false,
    shouldFallbackModel: false,
    shouldFallbackProvider: false,
    statusCode,
    reason: 'non_retriable',
  }
}
