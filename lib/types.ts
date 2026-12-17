import type { HspDocument } from './server/helix-schema'
import type { PresetTopologySummary } from './preset-topology'
import type { SonicLintReport } from './sonic-lint-types'

export type AiProvider = 'gemini' | 'anthropic' | 'openai' | 'local'

export type WebSearchMode = 'auto' | 'tavily' | 'duckduckgo' | 'searxng' | 'off'

export interface AiSettings {
  provider: AiProvider
  model: string
  apiKey: string
  tavilyApiKey?: string
  localBaseUrl?: string
  webSearchMode?: WebSearchMode
  searxngUrl?: string
  targetVersion?: string
}

export interface Message {
  role: 'user' | 'assistant'
  content: string
}

export interface DecodedBlockSummary {
  blockKey: string
  type: string
  path: 0 | 1
  position: number
  enabled: boolean
  trails?: boolean
  endpoint?: string
  branch?: string
  slots: Array<{
    modelId: string
    category: string
    params: Record<string, number | boolean | string>
  }>
}

export interface DecodedFlowSummary {
  flowIndex: number
  blocks: DecodedBlockSummary[]
}

export interface DecodedPresetSummary {
  name: string
  deviceId: number
  tempo: number
  activeSnapshot: number
  snapshots: Array<{ index: number; name: string; valid: boolean }>
  flows: DecodedFlowSummary[]
  topology?: PresetTopologySummary
}

export interface HspPresetResult {
  filename: string
  hspString: string
  summary: DecodedPresetSummary
  document?: HspDocument
  sonicLint?: SonicLintReport
}

export interface ChatMessage extends Message {
  id: string
  hsp?: HspPresetResult
  sources?: { title: string; url: string }[]
}

export interface LibraryPresetItem {
  id: string
  presetName: string
  filename: string
  timestamp: number
  hsp: HspPresetResult
}

export interface Conversation {
  id: string
  title: string
  messages: ChatMessage[]
  lastHsp: HspPresetResult | null
  createdAt: number
  updatedAt: number
}
