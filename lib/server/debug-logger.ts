import fs from 'fs'
import path from 'path'
import type { AiProvider, DecodedPresetSummary, WebSearchMode } from '../types'
import type { HspDocument } from './helix-schema'

export interface RecordedToolCall {
  seq: number
  name: string
  input: Record<string, unknown>
  durationMs: number
  ok: boolean
  outputSummary: Record<string, unknown>
}

export interface ChatDebugLogPayload {
  provider: AiProvider
  model: string
  requestedProvider?: AiProvider
  requestedModel?: string
  fallbackUsed?: boolean
  fallbackEvents?: Array<Record<string, unknown>>
  targetVersion: string
  lockStructure: boolean
  webSearchMode: WebSearchMode
  localBaseUrl?: string
  searxngUrl?: string
  userPrompt: string
  messageCount: number
  inputPresetSummary?: {
    name: string
    tempo: number
    topology?: string
  } | null
  inputPresetDocument?: HspDocument | null
  toolCalls: RecordedToolCall[]
  outputPreset?: {
    filename: string
    name: string
    tempo: number
    topology?: string
    blockCount: number
    sonicLint?: {
      score: number
      grade: string
      categoryScores: Record<string, number>
      findingsCount: number
      findings: Array<{ id: string; severity: string; category: string; blockRef?: string; message: string }>
    }
  } | null
  assistantMessage?: string
  sourcesCount?: number
  error?: string
  totalDurationMs: number
}

export function isDebugLoggingEnabled(): boolean {
  const raw = (process.env.HX_DEBUG_LOGS ?? '1').trim().toLowerCase()
  return raw !== '0' && raw !== 'false' && raw !== 'off' && raw !== 'no'
}

function readReleaseVersion(): string {
  try {
    const v = fs.readFileSync(path.join(process.cwd(), 'VERSION.txt'), 'utf8').trim()
    if (v) return v
  } catch {
    // ignore
  }
  return process.env.NEXT_PUBLIC_APP_VERSION || '1.9.6'
}

// [hx-final-polish-s1-debug-logger]
const GET_PARAM_META_KEYS = new Set([
  'note',
  'error',
  'budgetNotice',
  'skippedAlreadyFetched',
  'alreadyFetchedModelIds',
])

function redactSecretString(raw: string): string {
  return raw
    .replace(
      /\b((?:GOOGLE_GENERATIVE_AI_API_KEY|GEMINI_API_KEY|ANTHROPIC_API_KEY|OPENAI_API_KEY|TAVILY_API_KEY|API_KEY|SECRET|TOKEN|PASSWORD|AUTHORIZATION)\s*[:=]\s*)([^\s"'`]+)/gi,
      '$1[REDACTED]'
    )
    .replace(/\b(Bearer\s+)[A-Za-z0-9._~+/=-]{8,}\b/gi, '$1[REDACTED]')
    .replace(/\b(sk-(?:proj-|ant-)?[A-Za-z0-9_-]{10,})\b/g, '[REDACTED]')
    .replace(/\b(tvly-[A-Za-z0-9_-]{8,})\b/g, '[REDACTED]')
    .replace(/\b(AIza[0-9A-Za-z_-]{20,})\b/g, '[REDACTED]')
}

function redactSecrets(value: unknown): unknown {
  if (typeof value === 'string') {
    return redactSecretString(value)
  }
  if (Array.isArray(value)) {
    return value.map(redactSecrets)
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (/apikey|secret|token|authorization|password/i.test(k)) {
        out[k] = '[REDACTED]'
      } else {
        out[k] = redactSecrets(v)
      }
    }
    return out
  }
  return value
}

export function summarizeToolOutputForLog(
  toolName: string,
  output: Record<string, unknown>
): { ok: boolean; summary: Record<string, unknown> } {
  const hasError = typeof output.error === 'string' || output.ok === false
  const ok = !hasError

  if (toolName === 'generate_helix_preset' || toolName === 'modify_helix_template') {
    const summaryObj = output.summary as DecodedPresetSummary | undefined
    return {
      ok,
      summary: {
        ok: output.ok ?? ok,
        ...(typeof output.filename === 'string' ? { filename: output.filename } : {}),
        ...(typeof output.name === 'string'
          ? { name: output.name }
          : summaryObj?.name
            ? { name: summaryObj.name }
            : {}),
        ...(typeof output.topology === 'string'
          ? { topology: output.topology }
          : summaryObj?.topology?.shortBadge
            ? { topology: summaryObj.topology.shortBadge }
            : {}),
        ...(Array.isArray(output.warnings) ? { warnings: output.warnings } : {}),
        ...(Array.isArray(output.skippedStructuralEdits)
          ? { skippedStructuralEdits: output.skippedStructuralEdits }
          : {}),
        ...(Array.isArray(output.droppedParams) ? { droppedParams: output.droppedParams } : {}),
        ...(Array.isArray(output.errors) ? { errors: output.errors } : {}),
        ...(typeof output.error === 'string' ? { error: output.error } : {}),
        ...(output.clarificationRequired ? { clarificationRequired: true } : {}),
        ...(output.needsClarification ? { needsClarification: true } : {}),
        ...(output.lockedTopologyBlocked ? { lockedTopologyBlocked: true } : {}),
        ...(typeof output.category === 'string' ? { category: output.category } : {}),
        ...(Array.isArray(output.candidates) ? { candidates: output.candidates } : {}),
        ...(typeof output.instruction === 'string' ? { instruction: output.instruction } : {}),
        ...(typeof output.message === 'string' ? { message: output.message } : {}),
        ...(typeof output.reason === 'string' ? { reason: output.reason } : {}),
      },
    }
  }

  if (toolName === 'search_helix_models' || toolName === 'list_helix_models') {
    return {
      ok,
      summary: {
        ...(typeof output.query === 'string' ? { query: output.query } : {}),
        ...(typeof output.category === 'string' ? { category: output.category } : {}),
        ...(typeof output.count === 'number' ? { count: output.count } : {}),
        ...(typeof output.error === 'string' ? { error: output.error } : {}),
      },
    }
  }

  if (toolName === 'get_helix_model_params') {
    const modelKeys = Object.keys(output).filter((k) => !GET_PARAM_META_KEYS.has(k))
    return {
      ok,
      summary: {
        requestedCount: modelKeys.length,
        models: modelKeys.slice(0, 12),
      },
    }
  }

  if (toolName === 'search_rig_tone') {
    const sources = Array.isArray(output.sources) ? output.sources.length : 0
    const textLen = typeof output.text === 'string' ? output.text.length : 0
    return {
      ok,
      summary: { sourcesCount: sources, textChars: textLen },
    }
  }

  return {
    ok,
    summary: redactSecrets(output) as Record<string, unknown>,
  }
}

function formatCompactTimestamp(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_` +
    `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  )
}

export function writeChatDebugLog(payload: ChatDebugLogPayload): string | null {
  if (!isDebugLoggingEnabled()) return null
  try {
    const now = new Date()
    const ts = formatCompactTimestamp(now)
    const runId = `${ts}_${Math.random().toString(36).slice(2, 8)}`
    const chatDir = path.join(process.cwd(), 'logs', 'chat')
    const runsDir = path.join(chatDir, 'runs')
    fs.mkdirSync(runsDir, { recursive: true })

    const record = {
      version: readReleaseVersion(),
      runId,
      timestamp: now.toISOString(),
      ...(redactSecrets(payload) as Record<string, unknown>),
    }

    const serialized = JSON.stringify(record, null, 2) + '\n'
    const runFile = path.join(runsDir, `chat_${runId}.json`)
    const latestFile = path.join(chatDir, 'chat_latest.json')
    fs.writeFileSync(runFile, serialized, 'utf8')
    fs.writeFileSync(latestFile, serialized, 'utf8')
    return runFile
  } catch {
    return null
  }
}

export interface ReplayDebugLogPayload {
  source: string
  runId: string
  selfTest: boolean
  provider: string
  model: string
  lockStructure: boolean
  targetVersion: string
  userPrompt?: string | null
  presetName?: string | null
  wroteHspPath?: string | null
  wroteHspBytes?: number | null
  mutationCallsReplayed: number
  allPassed: boolean
  finalTopology: string | null
  replayTimeMs: number
  steps: Array<Record<string, unknown>>
  [key: string]: unknown
}

export function writeReplayDebugLog(
  payload: ReplayDebugLogPayload,
  opts?: { replayDir?: string }
): { replayId: string; runFile: string; latestFile: string } | null {
  if (!isDebugLoggingEnabled()) return null
  try {
    const now = new Date()
    const ts = formatCompactTimestamp(now)
    const replayId = `${ts}_${Math.random().toString(36).slice(2, 8)}`
    const replayDir = opts?.replayDir ?? path.join(process.cwd(), 'logs', 'replay')
    const runsDir = path.join(replayDir, 'runs')
    fs.mkdirSync(runsDir, { recursive: true })

    const record = {
      version: readReleaseVersion(),
      replayId,
      timestamp: now.toISOString(),
      ...(redactSecrets(payload) as Record<string, unknown>),
    }

    const serialized = JSON.stringify(record, null, 2) + '\n'
    const runFile = path.join(runsDir, `replay_${replayId}.json`)
    const latestFile = path.join(replayDir, 'replay_latest.json')
    fs.writeFileSync(runFile, serialized, 'utf8')
    fs.writeFileSync(latestFile, serialized, 'utf8')
    return { replayId, runFile, latestFile }
  } catch {
    return null
  }
}

// [hx-gp-sync-debug-logger-v5-1]
// [hx-gp-osc-verify-v5-8a-s1]
export interface GpSyncDebugLogPayload {
  host: string
  port: number
  replyPort?: number
  dryRun: boolean
  compareOnly?: boolean
  verifyDelivery?: boolean
  mode: 'diff' | 'full' | 'ping' | 'compare'
  presetName?: string | null
  batchSize: number
  batchDelayMs: number
  totalBindings: number
  sentCount: number
  unchangedCount: number
  skippedCount: number
  skippedBindings?: Array<Record<string, unknown>>
  // [hx-gp-osc-lock-parity-v5-8c-s1]
  lockStructure?: boolean
  topologyFingerprint?: Record<string, unknown> | null
  topologyComparison?: Record<string, unknown> | null
  verification?: Record<string, unknown> | null
  durationMs: number
  ok: boolean
  warnings?: string[]
  error?: string
  packets: Array<{ address: string; argType: 'f' | 'i'; value: number; rawValue: number | boolean | string; source: string }>
}

export function writeGpSyncDebugLog(
  payload: GpSyncDebugLogPayload,
  opts?: { gpSyncDir?: string }
): { syncId: string; runFile: string; latestFile: string } | null {
  if (!isDebugLoggingEnabled()) return null
  try {
    const now = new Date()
    const syncId = `${formatCompactTimestamp(now)}_${Math.random().toString(36).slice(2, 8)}`
    const gpSyncDir = opts?.gpSyncDir ?? path.join(process.cwd(), 'logs', 'gp-sync')
    const runsDir = path.join(gpSyncDir, 'runs')
    fs.mkdirSync(runsDir, { recursive: true })
    const serialized = JSON.stringify({ version: readReleaseVersion(), syncId, timestamp: now.toISOString(), ...(redactSecrets(payload) as Record<string, unknown>) }, null, 2) + '\n'
    const runFile = path.join(runsDir, `gp_sync_${syncId}.json`)
    const latestFile = path.join(gpSyncDir, 'gp_sync_latest.json')
    fs.writeFileSync(runFile, serialized, 'utf8')
    fs.writeFileSync(latestFile, serialized, 'utf8')
    return { syncId, runFile, latestFile }
  } catch {
    return null
  }
}
