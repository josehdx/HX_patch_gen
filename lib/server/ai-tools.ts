import { GoogleGenAI, type Content, type FunctionDeclaration, type Part } from '@google/genai'
import type { AiProvider, WebSearchMode } from '../types'
import {
  getDefaultVersion,
  getModel,
  getSafeDefaultParamValue,
  type HelixCatalogModel,
  HelixModelCategory,
  isContinuousNumericParam,
  isModelAllowedForVersion,
  listModelsByCategory,
  searchModels,
  validateAndClampParams,
} from './helix-catalog'
import {
  HspDocument,
  serializeHspDocument,
  validateHspDocument,
} from './helix-schema'
import { encodeHspPreset, HighLevelPresetSpec, sanitizeHspFilename } from './hsp-encoder'
import { DecodedPresetSummary, decodeHspString } from './hsp-decoder'
import { searchRigTone } from './tavily'

export interface HspResult {
  filename: string
  hspString: string
  summary: DecodedPresetSummary
  document?: HspDocument
}

export interface RunChatResult {
  message: string
  hsp?: HspResult
  sources?: { title: string; url: string }[]
}

export interface RunChatOptions {
  messages: { role: 'user' | 'assistant'; content: string }[]
  provider: AiProvider
  model: string
  apiKey: string
  tavilyApiKey?: string
  localBaseUrl?: string
  webSearchMode?: WebSearchMode
  searxngUrl?: string
  systemInstruction: string
  currentPresetDocument?: HspDocument
  lockStructure?: boolean
  targetVersion?: string
}

const VALID_CATEGORIES: HelixModelCategory[] = [
  'amp',
  'cab',
  'distortion',
  'delay',
  'reverb',
  'modulation',
  'dynamics',
  'eq',
  'filter',
  'pitch',
  'synth',
  'wah',
  'routing',
  'other',
]

export const HELIX_FUNCTION_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: 'search_rig_tone',
    description:
      'Search the web for an artist or song guitar rig, amp settings, pedals, and signal chain details. Gracefully returns a fallback note if web search is not configured.',
    parametersJsonSchema: {
      type: 'object',
      required: ['query'],
      properties: {
        query: {
          type: 'string',
          description: 'Search query, e.g. "Tom Morello Like a Stone guitar rig amp pedals"',
        },
      },
    },
  },
  {
    name: 'list_helix_models',
    description:
      'List parameter-verified Helix Stadium Native models in a given category. Only returns models with verified parameter schemas.',
    parametersJsonSchema: {
      type: 'object',
      required: ['category'],
      properties: {
        category: {
          type: 'string',
          enum: VALID_CATEGORIES,
          description: 'Model category to list.',
        },
      },
    },
  },
  {
    name: 'search_helix_models',
    description:
      'Search parameter-verified Helix Stadium Native models by keyword (e.g. "Agoura", "Plexi", "CabMicIr", "Scream", "Delay").',
    parametersJsonSchema: {
      type: 'object',
      required: ['query'],
      properties: {
        query: {
          type: 'string',
          description: 'Substring to match against model IDs.',
        },
        category: {
          type: 'string',
          enum: VALID_CATEGORIES,
          description: 'Optional category filter.',
        },
      },
    },
  },
  {
    name: 'get_helix_model_params',
    description:
      'Get exact parameter names, valueType (float/integer/boolean), min/max bounds, and sampleValue defaults for one or more verified Helix Stadium Native model IDs.',
    parametersJsonSchema: {
      type: 'object',
      required: ['modelIds'],
      properties: {
        modelIds: {
          type: 'array',
          items: { type: 'string' },
          description:
            'Array of verified model IDs (e.g. ["Agoura_AmpBritPlexi", "HD2_CabMicIr_4x12Greenback25WithPan"]).',
        },
      },
    },
  },
  {
    name: 'generate_helix_preset',
    description:
      'Generate, validate, and serialize a Line 6 Helix Stadium Native .hsp preset from a high-level preset specification.',
    parametersJsonSchema: {
      type: 'object',
      required: ['name', 'flows'],
      properties: {
        name: {
          type: 'string',
          description: 'Preset name (e.g. "Like a Stone — Audioslave").',
        },
        tempo: {
          type: 'number',
          description: 'Preset tempo in BPM (default 120).',
        },
        snapshots: {
          type: 'array',
          description: 'Optional up to 8 snapshot overrides ({ name, color, tempo, valid }).',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              color: { type: 'number' },
              tempo: { type: 'number' },
              valid: { type: 'boolean' },
            },
          },
        },
        flows: {
          type: 'array',
          description: '1 or 2 flows of ordered processing blocks.',
          items: {
            type: 'object',
            required: ['blocks'],
            properties: {
              blocks: {
                type: 'array',
                items: {
                  type: 'object',
                  required: ['modelId'],
                  properties: {
                    modelId: { type: 'string' },
                    type: {
                      type: 'string',
                      enum: ['amp', 'cab', 'fx', 'split', 'join', 'send', 'return', 'looper', 'ir'],
                    },
                    enabled: { type: 'boolean' },
                    path: { type: 'number', enum: [0, 1] },
                    position: { type: 'number' },
                    params: {
                      type: 'object',
                      description: 'Key-value map of parameter overrides.',
                    },
                    dualCabSlot: {
                      type: 'object',
                      description: 'Optional second cab slot for dual-cab blocks.',
                      required: ['modelId'],
                      properties: {
                        modelId: { type: 'string' },
                        params: { type: 'object' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  {
    name: 'modify_helix_template',
    description:
      'Modify an already-loaded/imported Helix Stadium Native .hsp preset in place. Use this when the user wants to tweak parameters, bypass states, name, or tempo of the active preset (and ALWAYS use this when lockStructure=true).',
    parametersJsonSchema: {
      type: 'object',
      required: ['updates'],
      properties: {
        name: {
          type: 'string',
          description: 'Optional new preset name.',
        },
        tempo: {
          type: 'number',
          description: 'Optional new tempo in BPM.',
        },
        updates: {
          type: 'array',
          description: 'List of block updates to apply.',
          items: {
            type: 'object',
            required: ['flowIndex', 'blockKey'],
            properties: {
              flowIndex: { type: 'number', description: '0 or 1' },
              blockKey: { type: 'string', description: 'e.g. "b02"' },
              enabled: {
                type: 'boolean',
                description:
                  "Explicitly set enabled: true to activate a currently disabled block, or false to bypass it. Omitting enabled keeps the block's existing bypass state.",
              },
              model: {
                type: 'string',
                description:
                  'Optional new model ID. Ignored when lockStructure=true—do NOT pass model when lockStructure=true.',
              },
              params: {
                type: 'object',
                description: 'Key-value map of parameter overrides to merge and clamp.',
              },
            },
          },
        },
      },
    },
  },
]

export const SYSTEM_PROMPT_FULL = `You are an expert guitar tone engineer and preset designer for the **Line 6 Helix Stadium Native** plugin (macOS/Windows DAW plugin).

Your job is to design, explain, and generate valid Helix Stadium Native \`.hsp\` presets using the provided tools.

## Platform Rules (Helix Stadium Native)
- **No DSP limits**: Helix Stadium Native runs on host CPU, so there are no DSP percentage limits.
- **Block & Topology limits**: Up to 2 flows (\`flow[0]\`, \`flow[1]\`), positions \`1..12\` per path (\`path: 0\` or \`path: 1\`), and a maximum of **32 processing blocks** total across all flows.
- **Verified Models Only**: Always use \`list_helix_models\` and \`search_helix_models\` to pick from the parameter-verified catalog. Never invent model IDs.

## Required Workflow
1. **Research (optional)**: If the user asks for a specific artist, song, or album tone, optionally call \`search_rig_tone\` to verify their real-world amp, cab, and pedal chain.
2. **Select Models**: Call \`list_helix_models\` or \`search_helix_models\` to find verified models:
   - Prefer \`Agoura_Amp*\` flagship models when fitting, or \`HD2_Amp*\` models.
   - Use \`HD2_CabMicIr_*WithPan\` for cabinets (single or dual-cab via \`dualCabSlot\`).
   - Use \`VIC_Dyn*\`, \`VIC_Reverb*\`, \`HD2_*\`, etc. for dynamics, drives, EQs, modulations, delays, and reverbs.
3. **Inspect Parameters**: Call \`get_helix_model_params\` for your chosen model IDs so you know the exact parameter names, types (\`float\`/\`integer\`/\`boolean\`), and \`min\`/\`max\` ranges. Never guess parameter names or scales.
4. **Generate Preset**: Call \`generate_helix_preset\` with the structured \`flows\` and parameters.

## Signal-Chain Best Practices
- **Pre-amp (mono)**: Wah / Pitch / Compressor / Overdrive or Fuzz
- **Amp**: \`Agoura_Amp*\` (preferred) or \`HD2_Amp*\`
- **Cab**: Single or Dual \`HD2_CabMicIr_*WithPan\` with sensible \`Mic\`, \`Distance\` (e.g. 1.5–4.0"), \`LowCut\` (~80 Hz), and \`HighCut\` (~8000–10000 Hz)
- **Post-amp**: EQ / Modulation / Delay / Reverb

After \`generate_helix_preset\` succeeds, summarize the signal chain, key settings, and tone character concisely for the user.`

/**
 * Builds a compact, type-safe parameter schema map for local LLMs.
 * Omits redundant boolean min/max and guards against non-numeric bounds.
 */
export function buildCompactLocalParams(
  model: HelixCatalogModel
): Record<string, Record<string, unknown>> {
  const formatCompactValue = (v: unknown): unknown =>
    typeof v === 'number' && Number.isFinite(v)
      ? Number.isInteger(v)
        ? v
        : Number(v.toFixed(4))
      : v

  const compactParams: Record<string, Record<string, unknown>> = {}
  for (const [pName, pDef] of Object.entries(model.params)) {
    const type = isContinuousNumericParam(pName, pDef) ? 'float' : pDef.valueType
    if (type === 'boolean') {
      compactParams[pName] = {
        type: 'boolean',
        ...(pDef.sampleValue !== undefined ? { default: Boolean(pDef.sampleValue) } : {}),
      }
      continue
    }

    const entry: Record<string, unknown> = { type }
    const rawMin = pDef.min ?? pDef.observedMin
    if (typeof rawMin === 'number' && Number.isFinite(rawMin)) {
      entry.min = formatCompactValue(rawMin)
    }
    const rawMax = pDef.max ?? pDef.observedMax
    if (typeof rawMax === 'number' && Number.isFinite(rawMax)) {
      entry.max = formatCompactValue(rawMax)
    }
    const safeDefault = getSafeDefaultParamValue(model, pName, pDef)
    if (safeDefault !== undefined) {
      entry.default = formatCompactValue(safeDefault)
    }
    compactParams[pName] = entry
  }
  return compactParams
}

export interface DuplicateCategoryGroup {
  category: HelixModelCategory
  blocks: Array<{
    flowIndex: number
    blockKey: string
    modelId: string
    enabled: boolean
  }>
}

const DUPLICATE_CATEGORY_KEYWORDS: Partial<Record<HelixModelCategory, string[]>> = {
  pitch: ['whammy', 'wham', 'pitch', 'octav', 'shifter', 'harmon'],
  delay: ['delay', 'echo', 'slapback'],
  reverb: ['reverb', 'verb', 'spring', 'hall', 'plate'],
  distortion: ['distortion', 'overdrive', 'drive', 'fuzz', 'boost', 'screamer', 'od'],
  modulation: ['chorus', 'tremolo', 'rotary', 'phaser', 'flanger', 'vibe', 'modulation'],
  wah: ['wah'],
  eq: ['eq', 'equalizer'],
  dynamics: ['compressor', 'comp', 'gate', 'limiter'],
  amp: ['amp', 'amplifier'],
  cab: ['cab', 'cabinet', 'speaker'],
}

/**
 * Scans processing blocks across all flows and returns FX/amp/cab categories
 * that appear 2 or more times in the active preset.
 */
export function findDuplicateCategoryGroups(
  summary: DecodedPresetSummary
): DuplicateCategoryGroup[] {
  const byCategory = new Map<
    HelixModelCategory,
    DuplicateCategoryGroup['blocks']
  >()

  for (const flow of summary.flows) {
    for (const b of flow.blocks) {
      if (b.type === 'input' || b.type === 'output' || b.type === 'split' || b.type === 'join') {
        continue
      }
      const primary = b.slots[0]
      if (!primary) continue
      const cat = primary.category as HelixModelCategory
      if (!cat || cat === 'other' || (cat as string) === 'routing') continue
      const list = byCategory.get(cat) ?? []
      list.push({
        flowIndex: flow.flowIndex,
        blockKey: b.blockKey,
        modelId: primary.modelId,
        enabled: b.enabled,
      })
      byCategory.set(cat, list)
    }
  }

  const groups: DuplicateCategoryGroup[] = []
  for (const [category, blocks] of byCategory.entries()) {
    if (blocks.length >= 2) {
      groups.push({ category, blocks })
    }
  }
  return groups
}

/**
 * Determines whether the user's message targets a specific sibling in a duplicate
 * category group, all siblings, an ambiguous generic reference, or none.
 */
export function analyzeDuplicateTargetIntent(
  userText: string,
  group: DuplicateCategoryGroup
): {
  status: 'none' | 'explicit' | 'all' | 'ambiguous'
  matchedBlockKeys: string[]
} {
  const lower = userText.toLowerCase()
  const compact = lower.replace(/[^a-z0-9]/g, '')
  const tokens = lower.split(/[^a-z0-9]+/).filter(Boolean)

  const keywords = DUPLICATE_CATEGORY_KEYWORDS[group.category] ?? []
  const mentionsCategory = keywords.some((kw) => lower.includes(kw))

  if (/\b(both|all|each)\b/.test(lower) && mentionsCategory) {
    return {
      status: 'all',
      matchedBlockKeys: group.blocks.map((b) => `${b.flowIndex}:${b.blockKey}`),
    }
  }

  // Split each modelId into alphanumeric tokens >= 3 chars to find distinguishing fragments
  const blockTokens = group.blocks.map((b) => ({
    key: `${b.flowIndex}:${b.blockKey}`,
    blockKeyLower: b.blockKey.toLowerCase(),
    modelLower: b.modelId.toLowerCase(),
    modelCompact: b.modelId.toLowerCase().replace(/[^a-z0-9]/g, ''),
    parts: b.modelId
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((p) => p.length >= 3),
  }))

  const matched = new Set<string>()
  for (const bt of blockTokens) {
    // 1. Exact blockKey word-boundary match
    if (new RegExp(`\\b${bt.blockKeyLower}\\b`).test(lower)) {
      matched.add(bt.key)
      continue
    }
    // 2. Exact modelId substring
    if (lower.includes(bt.modelLower) || compact.includes(bt.modelCompact)) {
      matched.add(bt.key)
      continue
    }
    // 3. Distinguishing fragment/suffix match (e.g. "whammono" / "mono" vs "polywham" / "poly")
    const siblingParts = new Set(
      blockTokens.filter((other) => other.key !== bt.key).flatMap((other) => other.parts)
    )
    const uniqueParts = bt.parts.filter((p) => !siblingParts.has(p))
    const hasUniqueTokenMatch = uniqueParts.some(
      (p) => tokens.includes(p) || (p.length >= 4 && compact.includes(p))
    )
    // Also check common suffixes like "mono" / "poly" / "stereo" if unique to this modelId
    const suffixCandidates = ['mono', 'poly', 'polyphonic', 'stereo', 'dual']
    const hasUniqueSuffix = suffixCandidates.some(
      (suf) =>
        bt.modelLower.includes(suf) &&
        !blockTokens.some((other) => other.key !== bt.key && other.modelLower.includes(suf)) &&
        (tokens.includes(suf) || compact.includes(suf))
    )

    if (hasUniqueTokenMatch || hasUniqueSuffix) {
      matched.add(bt.key)
    }
  }

  if (matched.size > 0 && matched.size < group.blocks.length) {
    return { status: 'explicit', matchedBlockKeys: [...matched] }
  }
  if (matched.size === group.blocks.length) {
    return { status: 'all', matchedBlockKeys: [...matched] }
  }

  if (mentionsCategory) {
    return { status: 'ambiguous', matchedBlockKeys: [] }
  }

  return { status: 'none', matchedBlockKeys: [] }
}

function getLatestUserMessage(messages: Array<{ role: string; content: string }>): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === 'user') {
      return messages[i].content.split('[Active Helix Stadium Native Preset Context]')[0].trim()
    }
  }
  return ''
}

async function executeHelixTool(
  name: string,
  input: Record<string, unknown>,
  opts: Pick<
    RunChatOptions,
    | 'tavilyApiKey'
    | 'webSearchMode'
    | 'searxngUrl'
    | 'currentPresetDocument'
    | 'lockStructure'
    | 'targetVersion'
    | 'provider'
  > & { latestUserMessage?: string },
  collectedSources: { title: string; url: string }[],
  onHspGenerated: (hsp: HspResult) => void
): Promise<Record<string, unknown>> {
  const isLocal = opts.provider === 'local'
  const targetVersion = opts.targetVersion || getDefaultVersion()
  if (name === 'search_rig_tone') {
    const query = String(input.query ?? '')
    const res = await searchRigTone(query, {
      mode: opts.webSearchMode,
      tavilyApiKey: opts.tavilyApiKey,
      searxngUrl: opts.searxngUrl,
    })
    if (res.sources.length > 0) {
      collectedSources.push(...res.sources)
    }
    if (isLocal && res.text.length > 1800) {
      return { ...res, text: res.text.slice(0, 1800) } as unknown as Record<string, unknown>
    }
    return res as unknown as Record<string, unknown>
  }

  if (name === 'list_helix_models') {
    const category = String(input.category ?? 'other') as HelixModelCategory
    const models = listModelsByCategory(category, true, targetVersion)
    if (isLocal) {
      const prioritized = [...models].sort((a, b) => {
        const aScore = a.model.startsWith('Agoura_') || a.model.endsWith('WithPan') ? 0 : 1
        const bScore = b.model.startsWith('Agoura_') || b.model.endsWith('WithPan') ? 0 : 1
        return aScore - bScore
      })
      return {
        category,
        targetVersion,
        count: models.length,
        models: prioritized.slice(0, 60).map((m) => `${m.model} (${m.displayName ?? m.model})`),
        note: 'Use search_helix_models with a keyword to narrow down the remaining models.',
      }
    }
    return {
      category,
      targetVersion,
      count: models.length,
      models: models.map((m) => ({
        modelId: m.model,
        displayName: m.displayName ?? m.model,
        type: m.type,
        paramCount: Object.keys(m.params).length,
      })),
    }
  }

  if (name === 'search_helix_models') {
    const query = String(input.query ?? '')
    const category = input.category ? (String(input.category) as HelixModelCategory) : undefined
    const models = searchModels(query, category, true, targetVersion)
    let fallbackModels: string[] | undefined
    if (models.length === 0 && category) {
      const catModels = listModelsByCategory(category, true, targetVersion)
      const prioritized = [...catModels].sort((a, b) => {
        const aScore = a.model.startsWith('Agoura_') || a.model.endsWith('WithPan') ? 0 : 1
        const bScore = b.model.startsWith('Agoura_') || b.model.endsWith('WithPan') ? 0 : 1
        return aScore - bScore
      })
      fallbackModels = prioritized
        .slice(0, 20)
        .map((m) => `${m.model} (${m.displayName ?? m.model}) [${m.category}]`)
    }
    if (isLocal) {
      return {
        query,
        targetVersion,
        count: models.length,
        models: models
          .slice(0, 15)
          .map((m) => `${m.model} (${m.displayName ?? m.model}) [${m.category}]`),
        ...(fallbackModels ? { fallbackModels } : {}),
      }
    }
    return {
      query,
      targetVersion,
      count: models.length,
      models: models.slice(0, 40).map((m) => ({
        modelId: m.model,
        displayName: m.displayName ?? m.model,
        category: m.category,
        type: m.type,
        paramCount: Object.keys(m.params).length,
      })),
      ...(fallbackModels ? { fallbackModels } : {}),
    }
  }

  if (name === 'get_helix_model_params') {
    const modelIds = Array.isArray(input.modelIds) ? input.modelIds.map(String) : []
    const result: Record<string, unknown> = {}
    for (const id of modelIds) {
      const m = getModel(id)
      if (!m || !m.verifiedParams) {
        result[id] = { error: 'Model not found in verified catalog' }
      } else if (!isModelAllowedForVersion(m, targetVersion)) {
        result[id] = {
          error: `Model "${id}" requires Helix Stadium Native v${m.minVersion} and is not available in targetVersion v${targetVersion}. Pick a model supported in v${targetVersion}.`,
        }
      } else if (isLocal) {
        result[id] = {
          displayName: m.displayName ?? m.model,
          category: m.category,
          params: buildCompactLocalParams(m),
        }
      } else {
        result[id] = {
          displayName: m.displayName ?? m.model,
          category: m.category,
          type: m.type,
          minVersion: m.minVersion,
          params: m.params,
        }
      }
    }
    return result
  }

  if (name === 'generate_helix_preset') {
    const spec = input as unknown as HighLevelPresetSpec
    const encoded = encodeHspPreset(spec, targetVersion)
    if (!encoded.ok || !encoded.hspString || !encoded.filename) {
      return {
        ok: false,
        errors: encoded.errors,
      }
    }
    const decoded = decodeHspString(encoded.hspString)
    if (!decoded.ok || !decoded.summary) {
      return {
        ok: false,
        errors: [decoded.error ?? 'Failed to decode generated preset'],
      }
    }

    onHspGenerated({
      filename: encoded.filename,
      hspString: encoded.hspString,
      summary: decoded.summary,
      document: encoded.document,
    })

    if (isLocal) {
      const blockCount = decoded.summary.flows.reduce((sum, f) => sum + f.blocks.length, 0)
      return {
        ok: true,
        filename: encoded.filename,
        name: decoded.summary.name,
        tempo: decoded.summary.tempo,
        blockCount,
      }
    }

    return {
      ok: true,
      filename: encoded.filename,
      summary: decoded.summary,
      validation: { valid: true, errors: [] },
    }
  }

  if (name === 'modify_helix_template') {
    if (!opts.currentPresetDocument) {
      return {
        ok: false,
        error: 'No active preset document is loaded to modify.',
      }
    }

    const doc = structuredClone(opts.currentPresetDocument)
    const lockStructure = Boolean(opts.lockStructure)
    const skippedStructuralEdits: string[] = []
    const skippedUnrequestedSiblings: string[] = []
    const droppedParams: string[] = []
    const warnings: string[] = []

    const rawUpdates = Array.isArray(input.updates) ? input.updates : []
    const blockedUpdateKeys = new Set<string>()

    // Duplicate-FX targeting & clarification guardrails
    const currentDecoded = decodeHspString(serializeHspDocument(doc))
    if (currentDecoded.ok && currentDecoded.summary) {
      const duplicateGroups = findDuplicateCategoryGroups(currentDecoded.summary)
      const latestUserMsg = opts.latestUserMessage ?? ''

      for (const group of duplicateGroups) {
        const groupKeyMap = new Map(
          group.blocks.map((b) => [`${b.flowIndex}:${b.blockKey}`, b])
        )
        const referencedUpdates = rawUpdates.filter((upd) => {
          if (!upd || typeof upd !== 'object') return false
          const u = upd as { flowIndex?: number; blockKey?: string; enabled?: boolean; params?: unknown }
          const key = `${typeof u.flowIndex === 'number' ? u.flowIndex : 0}:${String(u.blockKey ?? '')}`
          return groupKeyMap.has(key) && (typeof u.enabled === 'boolean' || (u.params && typeof u.params === 'object'))
        })
        if (referencedUpdates.length === 0) continue

        const intent = analyzeDuplicateTargetIntent(latestUserMsg, group)

        if (intent.status === 'ambiguous') {
          const disabledCount = group.blocks.filter((b) => !b.enabled).length
          const triesToEnable = referencedUpdates.some(
            (upd) => (upd as { enabled?: boolean }).enabled === true
          )
          if (group.blocks.length >= 2 && (!triesToEnable || disabledCount >= 2)) {
            return {
              ok: false,
              needsClarification: true,
              category: group.category,
              candidates: group.blocks.map((b) => ({
                flowIndex: b.flowIndex,
                blockKey: b.blockKey,
                modelId: b.modelId,
                currentlyEnabled: b.enabled,
              })),
              instruction:
                'STOP calling tools. Ask the user which specific block from the active preset they want to enable/disable/tweak, listing each candidate modelId, blockKey, and current ON/OFF state.',
            }
          }
        } else if (intent.status === 'explicit') {
          const matchedSet = new Set(intent.matchedBlockKeys)
          const matchedLabels = intent.matchedBlockKeys
            .map((k) => {
              const b = groupKeyMap.get(k)
              return b ? `${k} (${b.modelId})` : k
            })
            .join(', ')

          for (const upd of referencedUpdates) {
            const u = upd as { flowIndex?: number; blockKey?: string; enabled?: boolean; params?: unknown }
            const key = `${typeof u.flowIndex === 'number' ? u.flowIndex : 0}:${String(u.blockKey ?? '')}`
            if (matchedSet.has(key)) continue
            const origBlock = groupKeyMap.get(key)
            if (!origBlock) continue
            // Allow explicit disable (enabled === false), but block turning ON or tweaking disabled siblings
            if (u.enabled === true || (!origBlock.enabled && u.enabled !== false)) {
              blockedUpdateKeys.add(key)
              skippedUnrequestedSiblings.push(
                `Skipped ${key} (${origBlock.modelId}): user specifically targeted ${matchedLabels}`
              )
            }
          }
        } else if (intent.status === 'none') {
          const enablingDisabledSiblings = referencedUpdates.filter((upd) => {
            const u = upd as { flowIndex?: number; blockKey?: string; enabled?: boolean }
            if (u.enabled !== true) return false
            const key = `${typeof u.flowIndex === 'number' ? u.flowIndex : 0}:${String(u.blockKey ?? '')}`
            const origBlock = groupKeyMap.get(key)
            return Boolean(origBlock && !origBlock.enabled)
          })
          if (enablingDisabledSiblings.length >= 2) {
            return {
              ok: false,
              needsClarification: true,
              category: group.category,
              candidates: group.blocks.map((b) => ({
                flowIndex: b.flowIndex,
                blockKey: b.blockKey,
                modelId: b.modelId,
                currentlyEnabled: b.enabled,
              })),
              instruction:
                'STOP calling tools. Ask the user which specific block from the active preset they want to enable/disable/tweak, listing each candidate modelId, blockKey, and current ON/OFF state.',
            }
          }
        }
      }
    }

    if (typeof input.name === 'string' && input.name.trim()) {
      doc.meta.name = input.name.trim()
    }
    if (typeof input.tempo === 'number' && Number.isFinite(input.tempo)) {
      doc.preset.params.tempo = input.tempo
    }

    const updates = rawUpdates
    for (const upd of updates) {
      if (!upd || typeof upd !== 'object') continue
      const u = upd as {
        flowIndex?: number
        blockKey?: string
        enabled?: boolean
        model?: string
        params?: Record<string, unknown>
      }
      const flowIdx = typeof u.flowIndex === 'number' ? u.flowIndex : 0
      const blockKey = String(u.blockKey ?? '')
      if (blockedUpdateKeys.has(`${flowIdx}:${blockKey}`)) {
        continue
      }
      const flow = doc.preset.flow[flowIdx]
      const block = flow?.[blockKey]

      if (!block) {
        skippedStructuralEdits.push(`Block ${flowIdx}:${blockKey} not found`)
        continue
      }

      if (
        lockStructure &&
        (block.type === 'input' ||
          block.type === 'output' ||
          block.type === 'split' ||
          block.type === 'join')
      ) {
        skippedStructuralEdits.push(
          `Skipped routing block ${flowIdx}:${blockKey} (${block.type}) while lockStructure=true`
        )
        continue
      }

      if (typeof u.enabled === 'boolean') {
        block['@enabled'] = { ...(block['@enabled'] ?? {}), value: u.enabled }
      }

      const primarySlot = block.slot?.[0]
      if (!primarySlot) continue

      if (typeof u.model === 'string' && u.model.trim() && u.model !== primarySlot.model) {
        if (lockStructure) {
          skippedStructuralEdits.push(
            `Skipped model change on ${flowIdx}:${blockKey} (${primarySlot.model} -> ${u.model}) while lockStructure=true`
          )
        } else {
          const newModelEntry = getModel(u.model.trim())
          if (newModelEntry && !isModelAllowedForVersion(newModelEntry, targetVersion)) {
            skippedStructuralEdits.push(
              `Rejected model "${u.model.trim()}" on ${flowIdx}:${blockKey}: requires v${newModelEntry.minVersion} (targetVersion is v${targetVersion})`
            )
            continue
          }
          // Check if placing a mono block downstream of a stereo block
          const isMonoNew = !u.model.toLowerCase().includes('stereo')
          const hasUpstreamStereo = Object.values(flow).some(
            (b) =>
              b.path === block.path &&
              b.position < block.position &&
              b.slot?.[0]?.model?.toLowerCase().includes('stereo')
          )
          if (isMonoNew && hasUpstreamStereo) {
            warnings.push(
              `Warning: "${u.model}" at ${flowIdx}:${blockKey} may collapse an upstream stereo signal to mono.`
            )
          }
          primarySlot.model = u.model.trim()
        }
      }

      if (u.params && typeof u.params === 'object') {
        const filteredParams: Record<string, unknown> = {}
        for (const [pKey, pVal] of Object.entries(u.params)) {
          if (
            lockStructure &&
            (pKey.toLowerCase() === 'pan' || pKey.toLowerCase().endsWith('pan')) &&
            (block.type === 'cab' ||
              block.type === 'split' ||
              block.type === 'join' ||
              block.type === 'output')
          ) {
            skippedStructuralEdits.push(
              `Skipped Pan edit (${pKey}) on ${flowIdx}:${blockKey} while lockStructure=true`
            )
            continue
          }
          filteredParams[pKey] = pVal
        }

        const existingFlat: Record<string, unknown> = {}
        for (const [k, v] of Object.entries(primarySlot.params ?? {})) {
          if (v && typeof v === 'object' && 'value' in v) {
            existingFlat[k] = v.value
          }
        }
        const modelEntry = getModel(primarySlot.model)
        if (modelEntry && modelEntry.verifiedParams) {
          for (const pKey of Object.keys(filteredParams)) {
            if (!(pKey in modelEntry.params)) {
              droppedParams.push(
                `${flowIdx}:${blockKey} (${primarySlot.model}) ignored unknown param '${pKey}'`
              )
            }
          }
        }
        const merged = { ...existingFlat, ...filteredParams }
        const clamped = validateAndClampParams(primarySlot.model, merged)

        for (const [k, v] of Object.entries(clamped)) {
          primarySlot.params[k] = {
            ...(primarySlot.params[k] ?? {}),
            value: v,
          }
        }
      }
    }

    const validation = validateHspDocument(doc)
    if (!validation.valid) {
      return {
        ok: false,
        errors: validation.errors,
        lockedStructure: lockStructure,
        skippedStructuralEdits,
      }
    }

    const hspString = serializeHspDocument(doc)
    const decoded = decodeHspString(hspString)
    if (!decoded.ok || !decoded.summary) {
      return {
        ok: false,
        errors: [decoded.error ?? 'Failed to decode modified preset'],
      }
    }

    const filename = sanitizeHspFilename(doc.meta.name)
    onHspGenerated({
      filename,
      hspString,
      summary: decoded.summary,
      document: doc,
    })

    const finalBlocks = decoded.summary.flows.flatMap((f) =>
      f.blocks.map((b) => ({
        flowIndex: f.flowIndex,
        blockKey: b.blockKey,
        type: b.type,
        model: b.slots[0]?.modelId,
        enabled: b.enabled,
      }))
    )

    if (isLocal) {
      const blockCount = decoded.summary.flows.reduce((sum, f) => sum + f.blocks.length, 0)
      return {
        ok: true,
        filename,
        name: decoded.summary.name,
        tempo: decoded.summary.tempo,
        blockCount,
        lockedStructure: lockStructure,
        ...(skippedStructuralEdits.length > 0 ? { skippedStructuralEdits } : {}),
        ...(skippedUnrequestedSiblings.length > 0 ? { skippedUnrequestedSiblings } : {}),
        ...(droppedParams.length > 0 ? { droppedParams } : {}),
        ...(warnings.length > 0 ? { warnings } : {}),
        finalBlocks,
      }
    }

    return {
      ok: true,
      filename,
      summary: decoded.summary,
      validation,
      lockedStructure: lockStructure,
      skippedStructuralEdits,
      ...(skippedUnrequestedSiblings.length > 0 ? { skippedUnrequestedSiblings } : {}),
      ...(droppedParams.length > 0 ? { droppedParams } : {}),
      ...(warnings.length > 0 ? { warnings } : {}),
    }
  }

  return { error: `Unknown tool: ${name}` }
}

async function runGeminiChat(opts: RunChatOptions): Promise<RunChatResult> {
  const ai = new GoogleGenAI({ apiKey: opts.apiKey })
  const contents: Content[] = opts.messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))

  const collectedSources: { title: string; url: string }[] = []
  let generatedHsp: HspResult | undefined
  let activePresetDoc: HspDocument | undefined = opts.currentPresetDocument
  const latestUserMessage = getLatestUserMessage(opts.messages)
  let finalText = ''

  for (let turn = 0; turn < 8; turn++) {
    const response = await ai.models.generateContent({
      model: opts.model,
      contents,
      config: {
        systemInstruction: opts.systemInstruction,
        tools: [{ functionDeclarations: HELIX_FUNCTION_DECLARATIONS }],
      },
    })

    if (response.text) finalText = response.text

    const functionCalls = response.functionCalls
    if (!functionCalls || functionCalls.length === 0) break

    const modelContent = response.candidates?.[0]?.content
    if (modelContent) contents.push(modelContent)

    const responseParts: Part[] = []
    for (const fc of functionCalls) {
      const name = fc.name ?? ''
      const args = (fc.args ?? {}) as Record<string, unknown>
      const output = await executeHelixTool(
        name,
        args,
        { ...opts, currentPresetDocument: activePresetDoc, latestUserMessage },
        collectedSources,
        (hsp) => {
          generatedHsp = hsp
          if (hsp.document) activePresetDoc = hsp.document
        }
      )
      responseParts.push({
        functionResponse: { name, response: output },
      })
    }

    contents.push({ role: 'user', parts: responseParts })
  }

  return {
    message: finalText,
    ...(generatedHsp ? { hsp: generatedHsp } : {}),
    ...(collectedSources.length > 0 ? { sources: collectedSources } : {}),
  }
}

async function runAnthropicChat(opts: RunChatOptions): Promise<RunChatResult> {
  const tools = HELIX_FUNCTION_DECLARATIONS.map((fn) => ({
    name: fn.name,
    description: fn.description,
    input_schema: fn.parametersJsonSchema,
  }))

  const conversation: Array<{ role: 'user' | 'assistant'; content: unknown }> =
    opts.messages.map((m) => ({ role: m.role, content: m.content }))

  const collectedSources: { title: string; url: string }[] = []
  let generatedHsp: HspResult | undefined
  let activePresetDoc: HspDocument | undefined = opts.currentPresetDocument
  const latestUserMessage = getLatestUserMessage(opts.messages)
  let finalText = ''

  for (let turn = 0; turn < 8; turn++) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': opts.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: opts.model,
        max_tokens: 4096,
        system: opts.systemInstruction,
        tools,
        messages: conversation,
      }),
    })

    if (!res.ok) {
      const errBody = await res.text()
      throw new Error(`Anthropic API error (${res.status}): ${errBody}`)
    }

    const data = (await res.json()) as {
      stop_reason?: string
      content: Array<{
        type: string
        text?: string
        id?: string
        name?: string
        input?: Record<string, unknown>
      }>
    }

    const textParts = data.content
      .filter((b) => b.type === 'text' && b.text)
      .map((b) => b.text!)
    if (textParts.length > 0) finalText = textParts.join('\n\n')

    const toolUses = data.content.filter((b) => b.type === 'tool_use')
    if (toolUses.length === 0 || data.stop_reason !== 'tool_use') break

    conversation.push({ role: 'assistant', content: data.content })

    const toolResults: Array<{
      type: 'tool_result'
      tool_use_id: string
      content: string
    }> = []

    for (const tu of toolUses) {
      const output = await executeHelixTool(
        tu.name ?? '',
        tu.input ?? {},
        opts,
        collectedSources,
        (hsp) => {
          generatedHsp = hsp
        }
      )
      toolResults.push({
        type: 'tool_result',
        tool_use_id: tu.id ?? '',
        content: JSON.stringify(output),
      })
    }

    conversation.push({ role: 'user', content: toolResults })
  }

  return {
    message: finalText,
    ...(generatedHsp ? { hsp: generatedHsp } : {}),
    ...(collectedSources.length > 0 ? { sources: collectedSources } : {}),
  }
}

const REGISTERED_TOOL_NAMES = new Set(HELIX_FUNCTION_DECLARATIONS.map((fn) => fn.name))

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
export function extractFallbackLocalToolCalls(content: string): {
  calls: ExtractedLocalToolCall[]
  cleanedProse: string
} {
  if (!content) return { calls: [], cleanedProse: '' }

  const calls: ExtractedLocalToolCall[] = []
  let prose = content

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
      if (seen.has(key) || kept.length >= 7) {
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

async function runOpenAIChat(opts: RunChatOptions): Promise<RunChatResult> {
  const tools = HELIX_FUNCTION_DECLARATIONS.map((fn) => ({
    type: 'function' as const,
    function: {
      name: fn.name,
      description: fn.description,
      parameters: fn.parametersJsonSchema,
    },
  }))

  const lockStructureRules =
    opts.lockStructure && opts.currentPresetDocument
      ? `\n\nLOCKED STRUCTURE MODE (lockStructure=true):\n1. Do NOT call \`search_helix_models\` or \`list_helix_models\` to look for replacement amps, cabs, or pedals, and do NOT pass \`model\` in \`modify_helix_template\`.\n2. Inspect the active preset's existing \`blockKey\`, \`modelId\`, and \`enabled\` states from \`[Active Helix Stadium Native Preset Context]\`. Call \`get_helix_model_params\` ONLY for existing \`modelId\`s in the active preset that you need to tune.\n3. ALWAYS set \`"enabled": true\` on any currently bypassed (\`enabled: false\`) block required for the requested tone (for example, turning ON an existing Pitch/Whammy, Drive, Delay, or Reverb block), because omitting \`enabled\` leaves it OFF.\n4. In your final explanation, report ONLY the actual saved state from \`modify_helix_template\`'s returned \`finalBlocks\`, \`skippedStructuralEdits\`, and \`droppedParams\`. Never claim a model was swapped or a block is enabled unless \`finalBlocks\` confirms it.
5. When modifying an existing preset, call \`get_helix_model_params\` FIRST for ONLY the blocks you plan to tune, then call \`modify_helix_template\` ONCE combining both \`enabled\` changes and \`params\` tweaks in a single call. Report EVERY enabled block and setting honestly from \`finalBlocks\`.
6. In \`modify_helix_template\`, include ONLY the 1–6 blocks you are actually changing. NEVER list unchanged blocks or routing blocks (\`b00\`, \`input\`, \`output\`, \`split\`, \`join\`), and NEVER invent \`blockKey\` values not present in the active preset.`
      : ''

  const systemContent =
    opts.provider === 'local'
      ? `${opts.systemInstruction}\n\nIMPORTANT FOR LOCAL EXECUTION:\n1. Call \`search_rig_tone\` in at most 1 turn (batch 1–2 queries if needed), then STOP web searching and move to model selection.\n2. Batch ALL \`search_helix_models\` calls into ONE single turn, and always include a \`cab\` (\`HD2_CabMicIr_*WithPan\`) whenever using an \`amp\`. When searching for cabs, pass \`category: 'cab'\` (e.g. \`search_helix_models({ query: '2x12', category: 'cab' })\`) and pick a cab in 1 turn. On fresh generation, prefer top-ranked \`Agoura_Amp*\` / factory-verified models, set audible \`ChVol\` (~0.65–0.85) on \`HD2_Amp*\` models, and keep single-cab \`Pan\` at \`0.5\`.\n3. Call \`get_helix_model_params\` ONCE with all chosen \`modelIds\`.\n4. Unless a rig exceeds 12 blocks, place the entire serial chain (\`wah -> drive -> amp -> cab -> eq -> delay -> reverb\`) in ONE single flow (\`flows: [{ blocks: [...] }]\`) on \`path: 0\` (\`positions 1..N\`). In \`generate_helix_preset\`, valid block \`type\` values are ONLY \`"amp"\`, \`"cab"\`, \`"fx"\`, \`"split"\`, \`"join"\` (use \`"fx"\` for wah, distortion, eq, modulation, delay, reverb).\n5. Keep intermediate tool-calling turns concise or empty—do NOT write draft summaries before \`generate_helix_preset\` succeeds; write the rig summary and signal chain explanation only in your final response after preset generation.${lockStructureRules}`
      : `${opts.systemInstruction}${lockStructureRules}`

  const conversation: Array<Record<string, unknown>> = [
    { role: 'system', content: systemContent },
    ...opts.messages.map((m) => ({ role: m.role, content: m.content })),
  ]

  const collectedSources: { title: string; url: string }[] = []
  let generatedHsp: HspResult | undefined
  let activePresetDoc: HspDocument | undefined = opts.currentPresetDocument
  const latestUserMessage = getLatestUserMessage(opts.messages)
  let finalText = ''

  const endpoint =
    opts.provider === 'local' && opts.localBaseUrl
      ? `${opts.localBaseUrl.replace(/\/+$/, '')}/chat/completions`
      : 'https://api.openai.com/v1/chat/completions'

  const maxTurns = opts.provider === 'local' ? 16 : 12
  let localWebSearchCalls = 0
  let clarificationRequested = false
  let localTruncationRetried = false

  for (let turn = 0; turn < maxTurns; turn++) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${opts.apiKey}`,
      },
      body: JSON.stringify({
        model: opts.model,
        ...(clarificationRequested ? {} : { tools }),
        ...(opts.provider === 'local' ? { max_tokens: 2048 } : {}),
        messages: conversation,
      }),
      signal: opts.provider === 'local' ? AbortSignal.timeout(180_000) : undefined,
    })

    if (!res.ok) {
      const errBody = await res.text()
      if (
        opts.provider === 'local' &&
        (errBody.toLowerCase().includes('does not support tools') ||
          errBody.toLowerCase().includes('tool'))
      ) {
        throw new Error(
          `Local model "${opts.model}" does not support tool calling (${res.status}). Select a tool-calling model such as Qwen 2.5/3 or Llama 3.1+ and ensure context length is at least 16k.`
        )
      }
      throw new Error(
        `${opts.provider === 'local' ? 'Local LLM' : 'OpenAI'} API error (${res.status}): ${errBody}`
      )
    }

    const data = (await res.json()) as {
      choices: Array<{
        finish_reason?: string | null
        message: {
          role: string
          content: string | null
          tool_calls?: Array<{
            id: string
            type: 'function'
            function: { name: string; arguments: string }
          }>
        }
      }>
    }

    const msg = data.choices?.[0]?.message
    if (!msg) break

    let toolCalls = msg.tool_calls ?? []
    let assistantMsgForHistory: Record<string, unknown> = msg as unknown as Record<string, unknown>

    if (opts.provider === 'local' && toolCalls.length === 0 && msg.content) {
      const { calls, cleanedProse } = extractFallbackLocalToolCalls(msg.content)
      if (calls.length > 0) {
        const { kept, skipped } = filterLocalStageToolCalls(calls)
        console.log(`[local-tool-fallback] turn=${turn} tools=${kept.map((c) => c.name).join(',')}`)
        if (skipped.length > 0) {
          console.log(
            `[local-tool-stage] kept=${kept.map((c) => c.name).join(',')} skipped=${skipped.map((c) => c.name).join(',')}`
          )
        }
        if (cleanedProse.trim()) finalText = cleanedProse.trim()
        toolCalls = kept.map((c, idx) => ({
          id: `call_local_${turn}_${idx}`,
          type: 'function' as const,
          function: {
            name: c.name,
            arguments: JSON.stringify(c.arguments),
          },
        }))
        assistantMsgForHistory = {
          role: 'assistant',
          content: cleanedProse || null,
          tool_calls: toolCalls,
        }
      } else if (msg.content.trim()) {
        finalText = msg.content.trim()
      }
    } else {
      if (opts.provider === 'local' && toolCalls.length > 0) {
        const parsedNative: ExtractedLocalToolCall[] = toolCalls.map((tc) => {
          let args: Record<string, unknown> = {}
          try {
            args = JSON.parse(tc.function.arguments || '{}')
          } catch {
            args = {}
          }
          return { name: tc.function.name, arguments: args }
        })
        const { kept, skipped } = filterLocalStageToolCalls(parsedNative)
        if (skipped.length > 0) {
          console.log(
            `[local-tool-stage] kept=${kept.map((c) => c.name).join(',')} skipped=${skipped.map((c) => c.name).join(',')}`
          )
          const keptNames = new Set(kept.map((c) => c.name))
          const filteredToolCalls: typeof toolCalls = []
          for (const tc of toolCalls) {
            if (keptNames.has(tc.function.name) && filteredToolCalls.length < kept.length) {
              filteredToolCalls.push(tc)
            }
          }
          toolCalls = filteredToolCalls
          assistantMsgForHistory = {
            ...(msg as unknown as Record<string, unknown>),
            tool_calls: toolCalls,
          }
        }
      }
      if (msg.content && msg.content.trim().length > 0) {
        finalText = msg.content.trim()
      }
    }

    if (toolCalls.length === 0) {
      if (
        opts.provider === 'local' &&
        data.choices?.[0]?.finish_reason === 'length' &&
        !localTruncationRetried
      ) {
        localTruncationRetried = true
        conversation.push({
          role: 'user',
          content:
            'Your previous tool call was truncated due to length/repetition. Call modify_helix_template with ONLY the 1-6 blocks you are actually changing (no unchanged or invented blockKeys).',
        })
        continue
      }
      break
    }

    conversation.push(assistantMsgForHistory)

    for (const tc of toolCalls) {
      let args: Record<string, unknown> = {}
      try {
        args = JSON.parse(tc.function.arguments || '{}')
      } catch {
        args = {}
      }
      console.log(`[tool] ${tc.function.name}`)
      let output: Record<string, unknown>
      if (opts.provider === 'local' && tc.function.name === 'search_rig_tone') {
        if (localWebSearchCalls >= 2) {
          output = {
            text: 'Web search limit reached (2 queries). Proceed immediately to search_helix_models and preset generation using the rig findings already gathered.',
            sources: [],
          }
        } else {
          localWebSearchCalls++
          output = await executeHelixTool(
            tc.function.name,
            args,
            { ...opts, currentPresetDocument: activePresetDoc, latestUserMessage },
            collectedSources,
            (hsp) => {
              generatedHsp = hsp
              if (hsp.document) activePresetDoc = hsp.document
            }
          )
        }
      } else {
        output = await executeHelixTool(
          tc.function.name,
          args,
          { ...opts, currentPresetDocument: activePresetDoc, latestUserMessage },
          collectedSources,
          (hsp) => {
            generatedHsp = hsp
            if (hsp.document) activePresetDoc = hsp.document
          }
        )
      }
      if (output && output.needsClarification === true) {
        clarificationRequested = true
      }
      conversation.push({
        role: 'tool',
        tool_call_id: tc.id,
        content: JSON.stringify(output),
      })
    }
  }

  if (!finalText.trim()) {
    try {
      const summaryRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${opts.apiKey}`,
        },
        body: JSON.stringify({
          model: opts.model,
          messages: [
            ...conversation,
            {
              role: 'user',
              content:
                'Please provide a concise summary of the rig and preset based on our conversation so far.',
            },
          ],
        }),
        signal: opts.provider === 'local' ? AbortSignal.timeout(60_000) : undefined,
      })
      if (summaryRes.ok) {
        const summaryData = (await summaryRes.json()) as {
          choices?: Array<{ message?: { content?: string | null } }>
        }
        const summaryContent = summaryData.choices?.[0]?.message?.content?.trim()
        if (summaryContent) finalText = summaryContent
      }
    } catch {
      // Fall through to deterministic fallback below
    }
  }

  if (!finalText.trim()) {
    if (generatedHsp) {
      const blockCount = generatedHsp.summary.flows.reduce((sum, f) => sum + f.blocks.length, 0)
      finalText = `Generated preset **${generatedHsp.summary.name}** with ${blockCount} blocks.`
    } else {
      finalText =
        'Unable to complete preset generation within the turn limit. Try a more specific prompt or check the selected model.'
    }
  }

  return {
    message: finalText,
    ...(generatedHsp ? { hsp: generatedHsp } : {}),
    ...(collectedSources.length > 0 ? { sources: collectedSources } : {}),
  }
}

export async function runChat(opts: RunChatOptions): Promise<RunChatResult> {
  if (opts.provider === 'anthropic') {
    return runAnthropicChat(opts)
  }
  if (opts.provider === 'openai' || opts.provider === 'local') {
    return runOpenAIChat(opts)
  }
  return runGeminiChat(opts)
}
