import type { AiProvider, DecodedPresetSummary, HspPresetResult, Message } from './types'
import type { SonicLintReport } from './sonic-lint-types'
import type { HspDocument } from './server/helix-schema'
import { getAiSettings } from './storage'
// [hx-gp-osc-api-v5]
import type {
  GpOscSyncRequest,
  GpOscSyncResponse,
  GpRackspaceExportMeta,
  GpRackspaceExportRequest,
} from './gp-osc-types'
import { type HspPresetInfoMetadata } from './types'


// [hx-tier2-stage1-api]
export interface ChatFallbackEvent {
  fromProvider: string
  fromModel: string
  toProvider: string
  toModel: string
  reason: string
  statusCode?: number
}

export interface ChatResponse {
  message: string
  hsp?: HspPresetResult
  sources?: { title: string; url: string }[]
  activeProvider?: AiProvider
  activeModel?: string
  fallbackUsed?: boolean
  fallbackEvents?: ChatFallbackEvent[]
}

const BASE = '/api'

export async function sendChat(
  messages: Message[],
  signal?: AbortSignal,
  currentPresetSummary?: DecodedPresetSummary | null,
  currentPresetDocument?: HspDocument | null,
  lockStructure?: boolean
): Promise<ChatResponse> {
  const aiSettings = getAiSettings()
  const res = await fetch(`${BASE}/chat`, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messages,
      ...(currentPresetSummary ? { currentPresetSummary } : {}),
      ...(currentPresetDocument ? { currentPresetDocument } : {}),
      ...(typeof lockStructure === 'boolean' ? { lockStructure } : {}),
      targetVersion: aiSettings.targetVersion ?? '1.4.0',
      aiConfig: {
        provider: aiSettings.provider,
        model: aiSettings.model,
        apiKey: aiSettings.apiKey,
        tavilyApiKey: aiSettings.tavilyApiKey ?? '',
        localBaseUrl: aiSettings.localBaseUrl ?? 'http://127.0.0.1:1234/v1',
        webSearchMode: aiSettings.webSearchMode ?? 'auto',
        searxngUrl: aiSettings.searxngUrl ?? 'http://127.0.0.1:8080',
        // [hx-audit-hardening-v6-0b]
        ...(aiSettings.customModelsByProvider
          ? { customModelsByProvider: aiSettings.customModelsByProvider }
          : {}),
      },
    }),
  })

  if (!res.ok) {
    let message = `Server error ${res.status}`
    try {
      const body = await res.json()
      if (body?.error && typeof body.error === 'string') message = body.error
    } catch {
      /* ignore parse errors */
    }
    throw new Error(message)
  }

  const data = await res.json()
  return {
    message: data.message ?? '',
    hsp: data.hsp,
    sources: data.sources,
    ...(data.activeProvider ? { activeProvider: data.activeProvider } : {}),
    ...(typeof data.activeModel === 'string' ? { activeModel: data.activeModel } : {}),
    ...(data.fallbackUsed === true ? { fallbackUsed: true } : {}),
    ...(Array.isArray(data.fallbackEvents) ? { fallbackEvents: data.fallbackEvents } : {}),
  }
}

export async function decodeHspFile(
  file: File
): Promise<{
  summary: DecodedPresetSummary
  document: HspDocument
  hspString: string
  filename: string
  sonicLint?: SonicLintReport
  // [hx-bugfix-audit-v5-7s]
  presetInfo?: HspPresetInfoMetadata
}> {
  const formData = new FormData()
  formData.append('file', file)
  const res = await fetch(`${BASE}/decode`, {
    method: 'POST',
    body: formData,
  })
  let data: Record<string, any> | null = null
  try {
    data = await res.json()
  } catch {
    data = null
  }
  if (!res.ok || !data) {
    throw new Error(
      (typeof data?.error === 'string' && data.error) ||
        `Failed to decode .hsp file (HTTP ${res.status})`
    )
  }
  const hspString = await file.text()
  return {
    summary: data.summary,
    document: data.document,
    hspString,
    filename: file.name.endsWith('.hsp') ? file.name : `${file.name}.hsp`,
    ...(data.sonicLint ? { sonicLint: data.sonicLint as SonicLintReport } : {}),
    ...(data.presetInfo ? { presetInfo: data.presetInfo as HspPresetInfoMetadata } : {}),
  }
}

export function downloadHspFile(filename: string, hspString: string): void {
  const baseCleaned = filename
    .trim()
    .replace(/\.hsp$/i, '')
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
    .replace(/\s+/g, ' ')
    .slice(0, 80)
  const safeName = `${baseCleaned || 'Helix_Stadium_Preset'}.hsp`
  const blob = new Blob([hspString], { type: 'application/octet-stream' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = safeName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export async function pushPresetToGigPerformer(payload: GpOscSyncRequest): Promise<GpOscSyncResponse> {
  const res = await fetch(`${BASE}/gp-sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  let data: GpOscSyncResponse | null = null
  try { data = (await res.json()) as GpOscSyncResponse } catch { data = null }
  if (!res.ok || !data) {
    throw new Error((data && typeof data.error === 'string' && data.error) || `Gig Performer OSC sync failed (HTTP ${res.status})`)
  }
  return data
}

// [hx-gp-osc-verify-v5-8a-s2]
export async function pingGigPerformerWidget(
  host: string,
  port: number,
  oscHandle: string,
  testValue = 0.75,
  opts?: { replyPort?: number; verifyDelivery?: boolean }
): Promise<GpOscSyncResponse> {
  return pushPresetToGigPerformer({
    host,
    port,
    ...(typeof opts?.replyPort === 'number' ? { replyPort: opts.replyPort } : {}),
    verifyDelivery: opts?.verifyDelivery !== false,
    bindings: [],
    testHandle: oscHandle,
    testValue,
  })
}

export async function comparePresetWithGigPerformer(
  payload: Omit<GpOscSyncRequest, 'compareOnly' | 'dryRun' | 'mode'>
): Promise<GpOscSyncResponse> {
  return pushPresetToGigPerformer({
    ...payload,
    mode: 'full',
    compareOnly: true,
    verifyDelivery: true,
    dryRun: false,
  })
}

// [hx-gp-osc-v5-5b]
export interface GpRackspaceExportResponse extends GpRackspaceExportMeta {
  zipBase64: string
}

export async function exportGigPerformerRackspace(
  payload: GpRackspaceExportRequest
): Promise<GpRackspaceExportResponse> {
  const res = await fetch(`${BASE}/gp-export-rackspace`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  let data: (GpRackspaceExportResponse & { error?: string }) | null = null
  try {
    data = (await res.json()) as GpRackspaceExportResponse & { error?: string }
  } catch {
    data = null
  }
  if (!res.ok || !data || !data.ok) {
    throw new Error(
      (data && typeof data.error === 'string' && data.error) ||
        `Failed to export Gig Performer rackspace (HTTP ${res.status})`
    )
  }
  return data
}

export function downloadBase64ZipFile(filename: string, zipBase64: string): void {
  const binary = atob(zipBase64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  const blob = new Blob([bytes], { type: 'application/zip' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
