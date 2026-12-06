import type { DecodedPresetSummary, HspPresetResult, Message } from './types'
import type { HspDocument } from './server/helix-schema'
import { getAiSettings } from './storage'

export interface ChatResponse {
  message: string
  hsp?: HspPresetResult
  sources?: { title: string; url: string }[]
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
      targetVersion: aiSettings.targetVersion ?? '1.3.3.1',
      aiConfig: {
        provider: aiSettings.provider,
        model: aiSettings.model,
        apiKey: aiSettings.apiKey,
        tavilyApiKey: aiSettings.tavilyApiKey ?? '',
        localBaseUrl: aiSettings.localBaseUrl ?? 'http://127.0.0.1:11434/v1',
        webSearchMode: aiSettings.webSearchMode ?? 'auto',
        searxngUrl: aiSettings.searxngUrl ?? 'http://127.0.0.1:8080',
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
  }
}

export async function decodeHspFile(
  file: File
): Promise<{
  summary: DecodedPresetSummary
  document: HspDocument
  hspString: string
  filename: string
}> {
  const formData = new FormData()
  formData.append('file', file)
  const res = await fetch(`${BASE}/decode`, {
    method: 'POST',
    body: formData,
  })
  const data = await res.json()
  if (!res.ok) {
    throw new Error(data?.error ?? `Failed to decode .hsp file (${res.status})`)
  }
  const hspString = await file.text()
  return {
    summary: data.summary,
    document: data.document,
    hspString,
    filename: file.name.endsWith('.hsp') ? file.name : `${file.name}.hsp`,
  }
}

export function downloadHspFile(filename: string, hspString: string): void {
  const safeName = filename.endsWith('.hsp') ? filename : `${filename}.hsp`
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
