export type AiProvider = 'gemini' | 'anthropic' | 'openai'

export interface AiSettings {
  provider: AiProvider
  model: string
  apiKey: string
  tavilyApiKey?: string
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
}

export interface HspPresetResult {
  filename: string
  hspString: string
  summary: DecodedPresetSummary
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
