import {
  FunctionCallingConfigMode,
  GoogleGenAI,
  type Content,
  type FunctionDeclaration,
  type Part,
} from '@google/genai'
import type { AiProvider, WebSearchMode } from '../types'
import {
  getDefaultVersion,
  getModel,
  getSafeDefaultParamValue,
  type HelixCatalogModel,
  HelixModelCategory,
  isContinuousNumericParam,
  isKnownMonoCollapseFxModel,
  isModelAllowedForVersion,
  isStereoEffectModel,
  listModelsByCategory,
  resolveChannelSiblingModel,
  resolveNumericBounds,
  searchModels,
  validateAndClampParams,
} from './helix-catalog'
import {
  type HspBlock,
  HspDocument,
  type HspParamValue,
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
              slotIndex: {
                type: 'number',
                enum: [0, 1],
                description:
                  'Optional slot index (0 = primary, 1 = second cab slot on dual-cab blocks; default 0).',
              },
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
   - Use \`HD2_*\`, \`HX2_*\`, \`VIC_*\`, or \`L6SPB_*\` for dynamics, drives, EQs, modulations, delays, and reverbs. Copy exact model IDs verbatim from \`search_helix_models\`—never guess or swap prefixes (e.g. do not put \`VIC_\` on an \`HD2_\` model).
3. **Inspect Parameters**: Call \`get_helix_model_params\` for your chosen model IDs so you know the exact parameter names, types (\`float\`/\`integer\`/\`boolean\`), and \`min\`/\`max\` ranges. Never guess parameter names or scales.
4. **Generate Preset**: Call \`generate_helix_preset\` with the structured \`flows\` and parameters.

## Signal-Chain Best Practices
- **Pre-amp (strictly \`*Mono\`)**: Wah / Pitch / Compressor / Overdrive or Fuzz. All Helix amp heads are mono, so never waste \`*Stereo\` FX before an amp. For \`HD2_PitchPitchWhamMono\` or \`L6SPB_PolyWham\` octave-up pitch sweeps (e.g. Tom Morello solos), set \`Heel: 0\` (dry unison) and \`Toe: 12\` (+1 oct) or \`Toe: 24\` (+2 oct) with \`Pedal: 1\` (toe active) and \`Mix: 1.0\`.
- **Amp (always mono)**: \`Agoura_Amp*\` (preferred) or \`HD2_Amp*\`.
- **Cab & Haas Stereo Width**:
  - Single cab: \`HD2_CabMicIr_*WithPan\` with \`Pan: 0.5\` (center), sensible \`Mic\`, \`Distance\` (1.5–4.0"), \`LowCut\` (~80 Hz), and \`HighCut\` (~8000–10000 Hz).
  - Dual cab (\`dualCabSlot\` in \`generate_helix_preset\`, or \`slotIndex: 0 | 1\` in \`modify_helix_template\`): Pan \`slot[0]\` Left (\`Pan: 0.0\`–\`0.25\`) and \`slot[1]\` Right (\`Pan: 0.75\`–\`1.0\`). For psychoacoustic Haas stereo width, keep \`slot[0]\` \`Delay: 0\` and apply a subtle \`8–22 ms\` Haas delay on \`slot[1]\` (\`Delay: 0.008\`–\`0.022\` seconds).
- **Stereo FX Placement (Never Collapse Dual-Cab / Stereo Width)**:
  - Place \`*Stereo\` EQ, modulation, delay, and reverb **after** the Dual Cab (or between the mono Amp and a L/R-panned Dual Cab; with a Single Cab, place \`*Stereo\` FX **after** the cab).
  - **Never** place a \`*Mono\` block after a Dual Cab or \`*Stereo\` block—doing so collapses the stereo field to mono and causes comb-filtering phase cancellation when Haas cab delay is active.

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
    const { minBound, maxBound } = resolveNumericBounds(pName, pDef, model)
    const rawMin = minBound ?? pDef.observedMin
    if (typeof rawMin === 'number' && Number.isFinite(rawMin)) {
      entry.min = formatCompactValue(rawMin)
    }
    const rawMax = maxBound ?? pDef.observedMax
    if (typeof rawMax === 'number' && Number.isFinite(rawMax)) {
      entry.max = formatCompactValue(rawMax)
    }
    const safeDefault = getSafeDefaultParamValue(model, pName, pDef)
    if (safeDefault !== undefined) {
      entry.default = formatCompactValue(safeDefault)
    }
    const isCab = model.type === 'cab' || model.category === 'cab'
    const isPitch = model.category === 'pitch'
    const lowerParam = pName.toLowerCase()
    if (isCab && lowerParam === 'delay') {
      entry.hint = 'seconds (0..0.05s = 0..50ms Haas stereo offset; ms auto-converted)'
    } else if (isCab && lowerParam === 'pan') {
      entry.hint = '0=Left, 0.5=Center, 1=Right'
    } else if (isPitch && (pName === 'Heel' || pName === 'HeelShift')) {
      entry.hint = 'semitones at heel (use 0 for dry/unison start of pitch sweep)'
    } else if (isPitch && (pName === 'Toe' || pName === 'ToeShift')) {
      entry.hint = 'semitones at toe (+12=+1oct, +24=+2oct)'
    } else if (isPitch && (pName === 'Pedal' || pName === 'Position')) {
      entry.hint = '0=Heel pitch active, 1=Toe pitch active'
    }
    compactParams[pName] = entry
  }
  return compactParams
}

/**
 * Formats a compact Turn-0 preset topology summary for local LLMs (~300 tokens vs ~2,400 tokens),
 * preserving flowIndex, blockKey, type, path, position, ON/OFF state, and slot modelIds while
 * omitting raw untouched float maps (local models inspect target schemas via get_helix_model_params).
 */
function formatBlockSlotsForLocal(
  block: DecodedPresetSummary['flows'][number]['blocks'][number],
  includeDualCabStereoMeta = false
): string {
  if (block.slots.length <= 1) {
    return block.slots.map((s) => s.modelId).join(' + ')
  }
  return block.slots
    .map((s, idx) => {
      if (!includeDualCabStereoMeta || block.type !== 'cab') {
        return `slot${idx}=${s.modelId}`
      }
      const pan = typeof s.params?.Pan === 'number' ? Number(s.params.Pan.toFixed(2)) : undefined
      const delaySec = typeof s.params?.Delay === 'number' ? s.params.Delay : 0
      const delayMs = Number((delaySec * 1000).toFixed(1))
      const metaParts: string[] = []
      if (pan !== undefined) metaParts.push(`Pan:${pan}`)
      if (delayMs > 0) metaParts.push(`Haas:${delayMs}ms`)
      else metaParts.push('Delay:0ms')
      return `slot${idx}=${s.modelId}(${metaParts.join(',')})`
    })
    .join(' + ')
}

export function formatCompactPresetContextForLocal(
  summary: DecodedPresetSummary
): Record<string, unknown> {
  return {
    name: summary.name,
    tempo: summary.tempo,
    activeSnapshot: summary.activeSnapshot,
    blocks: summary.flows.flatMap((f) =>
      f.blocks.map((b) => {
        const typeLabel = b.type === 'cab' && b.slots.length > 1 ? 'cab,dual' : b.type
        return `${f.flowIndex}:${b.blockKey}(${typeLabel},p${b.path}@${b.position}):${formatBlockSlotsForLocal(
          b,
          b.type === 'cab' && b.slots.length > 1
        )} [${b.enabled ? 'ON' : 'OFF'}]`
      })
    ),
  }
}

const VENDOR_PREFIX_RE = /^(?:Agoura|HD2|HX2|VIC|L6SPB|P35|C63)_/i

/**
 * Resolves an unfound/guessed model ID (e.g. prefix swap `VIC_TremoloOpticalTremMono`
 * instead of `HD2_TremoloOpticalTremMono`) against the verified catalog for `targetVersion`.
 */
export function resolveVerifiedModelMatches(
  rawId: string,
  targetVersion?: string
): {
  exactStemModel?: HelixCatalogModel
  suggestions: string[]
} {
  const trimmed = rawId.trim()
  if (!trimmed) return { suggestions: [] }

  const rawStem = trimmed.replace(VENDOR_PREFIX_RE, '')
  const stemLower = rawStem.toLowerCase()
  const verifiedPool = searchModels('', undefined, true, targetVersion)

  const exactStemHits = verifiedPool.filter(
    (m) => m.model.replace(VENDOR_PREFIX_RE, '').toLowerCase() === stemLower
  )
  if (exactStemHits.length === 1) {
    return {
      exactStemModel: exactStemHits[0],
      suggestions: [exactStemHits[0].model],
    }
  }

  const camelTokens = (
    rawStem.match(/[A-Z]+(?=[A-Z][a-z]|$)|[A-Z]?[a-z]+|[0-9]+/g) ?? []
  )
    .map((t) => t.toLowerCase())
    .filter((t) => t.length >= 3)

  const scored: Array<{ hits: number; model: HelixCatalogModel }> = []
  for (const m of verifiedPool) {
    const ml = m.model.toLowerCase()
    if (exactStemHits.includes(m)) {
      scored.push({ hits: camelTokens.length + 2, model: m })
      continue
    }
    const hits = camelTokens.reduce((acc, tok) => (ml.includes(tok) ? acc + 1 : acc), 0)
    if (hits > 0) {
      scored.push({ hits, model: m })
    }
  }

  scored.sort((a, b) => b.hits - a.hits)
  return {
    suggestions: scored.slice(0, 6).map((s) => s.model.model),
  }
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
 * Strips appended `[Active Helix Stadium Native Preset Context]` metadata from a user message
 * so intent analysis inspects only what the user actually typed.
 */
export function stripPresetContext(text: string): string {
  return text.split('[Active Helix Stadium Native Preset Context]')[0].trim()
}

function getLatestUserMessage(messages: Array<{ role: string; content: string }>): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === 'user') {
      return stripPresetContext(messages[i].content)
    }
  }
  return ''
}

const DISABLE_CLAUSE_RE =
  /\b(disable|disabled|bypass|bypassed|turn\s+off|turned\s+off|switch\s+off|shut\s+off|mute|muted|keep\s+off|kept\s+off|leave\s+off|stay\s+off|deactivate|deactivated|remove)\b/i

const ENABLE_CLAUSE_RE =
  /\b(enable|enabled|activate|activated|turn\s+on|turned\s+on|switch\s+on|engage|engaged|use|using|dial\s+in)\b/i

/**
 * Determines whether the user's message (or multi-turn conversation) targets a specific sibling
 * in a duplicate category group, separates explicit disable targets from active targets,
 * resolves ordinal replies ("the second one") after clarification questions, or flags ambiguity.
 */
export function analyzeDuplicateTargetIntent(
  userOrMessages: string | Array<{ role: 'user' | 'assistant'; content: string }>,
  group: DuplicateCategoryGroup
): {
  status: 'none' | 'explicit' | 'all' | 'ambiguous'
  matchedBlockKeys: string[]
  explicitDisableKeys: string[]
} {
  const isMsgArray = Array.isArray(userOrMessages)
  const userText = isMsgArray
    ? getLatestUserMessage(userOrMessages)
    : stripPresetContext(userOrMessages)
  const lower = userText.toLowerCase()

  const keywords = DUPLICATE_CATEGORY_KEYWORDS[group.category] ?? []
  const mentionsCategory = keywords.some((kw) => lower.includes(kw))

  if (
    /\b(both|all|each)\b/.test(lower) &&
    !/\b(except|but\s+not)\b/.test(lower) &&
    mentionsCategory
  ) {
    return {
      status: 'all',
      matchedBlockKeys: group.blocks.map((b) => `${b.flowIndex}:${b.blockKey}`),
      explicitDisableKeys: [],
    }
  }

  // Build distinguishing token metadata for each sibling in the duplicate group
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

  const suffixCandidates = ['mono', 'poly', 'polyphonic', 'stereo', 'dual']

  const findBlockMatchPosition = (
    clauseLower: string,
    clauseCompact: string,
    clauseTokens: string[],
    bt: (typeof blockTokens)[number]
  ): number => {
    const keyMatch = new RegExp(`\\b${bt.blockKeyLower}\\b`).exec(clauseLower)
    if (keyMatch) return keyMatch.index

    const modelIdx = clauseLower.indexOf(bt.modelLower)
    if (modelIdx >= 0) return modelIdx
    if (clauseCompact.includes(bt.modelCompact)) return 0

    const siblingParts = new Set(
      blockTokens.filter((other) => other.key !== bt.key).flatMap((other) => other.parts)
    )
    const uniqueParts = bt.parts.filter((p) => !siblingParts.has(p))
    for (const p of uniqueParts) {
      if (clauseTokens.includes(p)) {
        const idx = clauseLower.indexOf(p)
        return idx >= 0 ? idx : 0
      }
      if (p.length >= 4 && clauseCompact.includes(p)) {
        const idx = clauseLower.indexOf(p)
        return idx >= 0 ? idx : 0
      }
    }

    for (const suf of suffixCandidates) {
      if (
        bt.modelLower.includes(suf) &&
        !blockTokens.some((other) => other.key !== bt.key && other.modelLower.includes(suf)) &&
        (clauseTokens.includes(suf) || clauseCompact.includes(suf))
      ) {
        const idx = clauseLower.indexOf(suf)
        return idx >= 0 ? idx : 0
      }
    }

    return -1
  }

  const matched = new Set<string>()
  const explicitDisabled = new Set<string>()

  const clauses = userText
    .split(/[,;.\n]+|\b(?:and|but|while|then|instead)\b/i)
    .map((c) => c.trim())
    .filter(Boolean)

  for (const clause of clauses) {
    const clauseLower = clause.toLowerCase()
    const clauseCompact = clauseLower.replace(/[^a-z0-9]/g, '')
    const clauseTokens = clauseLower.split(/[^a-z0-9]+/).filter(Boolean)

    const clauseMatches: Array<{ key: string; pos: number }> = []
    for (const bt of blockTokens) {
      const pos = findBlockMatchPosition(clauseLower, clauseCompact, clauseTokens, bt)
      if (pos >= 0) {
        clauseMatches.push({ key: bt.key, pos })
      }
    }
    if (clauseMatches.length === 0) continue

    const hasDisable =
      DISABLE_CLAUSE_RE.test(clauseLower) ||
      /\b(?:keep|leave|stay|set)\s+[a-z0-9_\s]{1,28}\s+off\b/i.test(clauseLower)
    const hasEnable = ENABLE_CLAUSE_RE.test(clauseLower)

    if (hasDisable && !hasEnable) {
      for (const m of clauseMatches) explicitDisabled.add(m.key)
    } else if (hasDisable && hasEnable && clauseMatches.length >= 2) {
      // Disambiguate per block using local prefix/suffix window inside a single combined clause
      for (const m of clauseMatches) {
        const prefix = clauseLower.slice(Math.max(0, m.pos - 30), m.pos)
        const afterSlice = clauseLower.slice(m.pos, m.pos + 36)
        const disMatches = [...prefix.matchAll(new RegExp(DISABLE_CLAUSE_RE.source, 'gi'))]
        const enMatches = [...prefix.matchAll(new RegExp(ENABLE_CLAUSE_RE.source, 'gi'))]
        const lastDis = disMatches.length > 0 ? (disMatches[disMatches.length - 1].index ?? -1) : -1
        const lastEn = enMatches.length > 0 ? (enMatches[enMatches.length - 1].index ?? -1) : -1
        const trailingOff = /^\S+\s+(?:is\s+|stays?\s+|kept\s+)?(?:off|disabled|bypassed)\b/i.test(
          afterSlice
        )
        if (trailingOff || (lastDis >= 0 && lastDis > lastEn)) {
          explicitDisabled.add(m.key)
        } else {
          matched.add(m.key)
        }
      }
    } else {
      for (const m of clauseMatches) matched.add(m.key)
    }
  }

  for (const k of matched) {
    explicitDisabled.delete(k)
  }

  if (matched.size > 0 && matched.size < group.blocks.length) {
    return {
      status: 'explicit',
      matchedBlockKeys: [...matched],
      explicitDisableKeys: [...explicitDisabled],
    }
  }
  if (matched.size === group.blocks.length) {
    return {
      status: 'all',
      matchedBlockKeys: [...matched],
      explicitDisableKeys: [],
    }
  }
  if (matched.size === 0 && explicitDisabled.size > 0) {
    return {
      status: 'explicit',
      matchedBlockKeys: [],
      explicitDisableKeys: [...explicitDisabled],
    }
  }

  // Multi-turn follow-up resolution (e.g. "the second one", "option 1", "2")
  if (isMsgArray && userOrMessages.length >= 2) {
    let lastUserIdx = -1
    for (let i = userOrMessages.length - 1; i >= 0; i--) {
      if (userOrMessages[i].role === 'user') {
        lastUserIdx = i
        break
      }
    }
    let prevAssistantText = ''
    for (let i = lastUserIdx - 1; i >= 0; i--) {
      if (userOrMessages[i].role === 'assistant') {
        prevAssistantText = userOrMessages[i].content.toLowerCase()
        break
      }
    }

    if (prevAssistantText) {
      const mentionedInAssistant: Array<{ key: string; pos: number }> = []
      for (const bt of blockTokens) {
        let earliest = -1
        const modelPos = prevAssistantText.indexOf(bt.modelLower)
        if (modelPos >= 0) earliest = modelPos
        const keyExec = new RegExp(`\\b${bt.blockKeyLower}\\b`).exec(prevAssistantText)
        if (keyExec && (earliest === -1 || keyExec.index < earliest)) {
          earliest = keyExec.index
        }
        if (earliest === -1) {
          const siblingParts = new Set(
            blockTokens.filter((other) => other.key !== bt.key).flatMap((other) => other.parts)
          )
          for (const p of bt.parts) {
            if (p.length >= 5 && !siblingParts.has(p)) {
              const pIdx = prevAssistantText.indexOf(p)
              if (pIdx >= 0) {
                earliest = pIdx
                break
              }
            }
          }
        }
        if (earliest >= 0) {
          mentionedInAssistant.push({ key: bt.key, pos: earliest })
        }
      }

      mentionedInAssistant.sort((a, b) => a.pos - b.pos)

      if (mentionedInAssistant.length >= 2) {
        if (/\b(both|all)\b/.test(lower)) {
          return {
            status: 'all',
            matchedBlockKeys: mentionedInAssistant.map((c) => c.key),
            explicitDisableKeys: [],
          }
        }

        const ordinalChecks: Array<{ idx: number; match: boolean }> = [
          {
            idx: 0,
            match:
              /\b(first|1st|former|option\s*1|choice\s*1|number\s*1|item\s*1)\b/.test(lower) ||
              /^\s*#?1(?:\s*[.):-]|\s*$)/.test(lower),
          },
          {
            idx: 1,
            match:
              /\b(second|2nd|latter|option\s*2|choice\s*2|number\s*2|item\s*2)\b/.test(lower) ||
              /^\s*#?2(?:\s*[.):-]|\s*$)/.test(lower),
          },
          {
            idx: 2,
            match:
              /\b(third|3rd|option\s*3|choice\s*3|number\s*3|item\s*3)\b/.test(lower) ||
              /^\s*#?3(?:\s*[.):-]|\s*$)/.test(lower),
          },
        ]

        const matchedOrdinals = ordinalChecks.filter(
          (o) => o.match && o.idx < mentionedInAssistant.length
        )
        if (matchedOrdinals.length === 1) {
          return {
            status: 'explicit',
            matchedBlockKeys: [mentionedInAssistant[matchedOrdinals[0].idx].key],
            explicitDisableKeys: [],
          }
        }
      }
    }
  }

  if (mentionsCategory) {
    return { status: 'ambiguous', matchedBlockKeys: [], explicitDisableKeys: [] }
  }

  return { status: 'none', matchedBlockKeys: [], explicitDisableKeys: [] }
}

export type ModifyHelixTemplateOptions = Pick<
  RunChatOptions,
  'currentPresetDocument' | 'lockStructure' | 'targetVersion' | 'provider'
> & {
  latestUserMessage?: string
  messages?: Array<{ role: 'user' | 'assistant'; content: string }>
}

export function applyModifyHelixTemplate(
  input: Record<string, unknown>,
  opts: ModifyHelixTemplateOptions,
  onHspGenerated?: (hsp: HspResult) => void
): Record<string, unknown> {
  if (!opts.currentPresetDocument) {
    return {
      ok: false,
      error: 'No active preset document is loaded to modify.',
    }
  }

  const isLocal = opts.provider === 'local'
  const targetVersion = opts.targetVersion || getDefaultVersion()
  const doc = structuredClone(opts.currentPresetDocument)
  const lockStructure = Boolean(opts.lockStructure)
  const skippedStructuralEdits: string[] = []
  const skippedUnrequestedSiblings: string[] = []
  const droppedParams: string[] = []
  const warnings: string[] = []

  const rawUpdates = Array.isArray(input.updates) ? input.updates : []
  const blockedUpdateIndices = new Set<number>()
  const stripParamsUpdateIndices = new Set<number>()
  const allExplicitDisableKeys = new Set<string>()

  const strippedLatestUserMsg =
    opts.messages && opts.messages.length > 0
      ? getLatestUserMessage(opts.messages)
      : stripPresetContext(opts.latestUserMessage ?? '')

  const intentInput: string | Array<{ role: 'user' | 'assistant'; content: string }> =
    opts.messages && opts.messages.length > 0 ? opts.messages : strippedLatestUserMsg

  // Duplicate-FX targeting & clarification guardrails (Scenario 4)
  const currentDecoded = decodeHspString(serializeHspDocument(doc))
  if (currentDecoded.ok && currentDecoded.summary) {
    const duplicateGroups = findDuplicateCategoryGroups(currentDecoded.summary)

    for (const group of duplicateGroups) {
      const groupKeyMap = new Map(
        group.blocks.map((b) => [`${b.flowIndex}:${b.blockKey}`, b])
      )
      const referencedEntries: Array<{
        idx: number
        u: { flowIndex?: number; blockKey?: string; enabled?: boolean; params?: unknown }
        key: string
      }> = []

      rawUpdates.forEach((upd, idx) => {
        if (!upd || typeof upd !== 'object') return
        const u = upd as {
          flowIndex?: number
          blockKey?: string
          enabled?: boolean
          params?: unknown
        }
        const key = `${typeof u.flowIndex === 'number' ? u.flowIndex : 0}:${String(u.blockKey ?? '')}`
        if (
          groupKeyMap.has(key) &&
          (typeof u.enabled === 'boolean' || (u.params && typeof u.params === 'object'))
        ) {
          referencedEntries.push({ idx, u, key })
        }
      })

      if (referencedEntries.length === 0) continue

      const intent = analyzeDuplicateTargetIntent(intentInput, group)

      if (intent.status === 'ambiguous') {
        const disabledCount = group.blocks.filter((b) => !b.enabled).length
        const triesToEnable = referencedEntries.some(({ u }) => u.enabled === true)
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
        const disableSet = new Set(intent.explicitDisableKeys)
        for (const dk of intent.explicitDisableKeys) {
          allExplicitDisableKeys.add(dk)
        }
        const targetLabels =
          intent.matchedBlockKeys.length > 0
            ? intent.matchedBlockKeys
                .map((k) => {
                  const b = groupKeyMap.get(k)
                  return b ? `${k} (${b.modelId})` : k
                })
                .join(', ')
            : `disabling ${intent.explicitDisableKeys
                .map((k) => {
                  const b = groupKeyMap.get(k)
                  return b ? `${k} (${b.modelId})` : k
                })
                .join(', ')}`

        for (const { idx, u, key } of referencedEntries) {
          if (matchedSet.has(key)) continue
          const origBlock = groupKeyMap.get(key)
          if (!origBlock) continue

          if (u.enabled === true) {
            blockedUpdateIndices.add(idx)
            skippedUnrequestedSiblings.push(
              `Skipped ${key} (${origBlock.modelId}): user specifically targeted ${targetLabels}`
            )
          } else if (u.enabled === false) {
            // Allow explicit disable (enabled === false), but avoid mutating params on an unrequested sibling
            if (u.params && typeof u.params === 'object') {
              stripParamsUpdateIndices.add(idx)
            }
          } else if (!origBlock.enabled || disableSet.has(key)) {
            blockedUpdateIndices.add(idx)
            skippedUnrequestedSiblings.push(
              `Skipped ${key} (${origBlock.modelId}): user specifically targeted ${targetLabels}`
            )
          }
        }
      } else if (intent.status === 'none') {
        const enablingDisabledKeys = new Set<string>()
        for (const { u, key } of referencedEntries) {
          if (u.enabled !== true) continue
          const origBlock = groupKeyMap.get(key)
          if (origBlock && !origBlock.enabled) {
            enablingDisabledKeys.add(key)
          }
        }
        if (enablingDisabledKeys.size >= 2) {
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

  const activeSnap =
    typeof doc.preset?.params?.activesnapshot === 'number' &&
    Number.isInteger(doc.preset.params.activesnapshot)
      ? doc.preset.params.activesnapshot
      : 0

  const userExplicitlyMentionsCabPan = /\b(pan|panned|panning|center|mono\s+cab)\b/i.test(
    strippedLatestUserMsg
  )
  const touchedDualCabBlocks = new Map<
    string,
    { flowIdx: number; blockKey: string; explicitPositiveDelaySlots: Set<number> }
  >()

  for (let updIdx = 0; updIdx < rawUpdates.length; updIdx++) {
    if (blockedUpdateIndices.has(updIdx)) continue
    const upd = rawUpdates[updIdx]
    if (!upd || typeof upd !== 'object') continue
    const u = upd as {
      flowIndex?: number
      blockKey?: string
      slotIndex?: number
      enabled?: boolean
      model?: string
      params?: Record<string, unknown>
    }
    const flowIdx = typeof u.flowIndex === 'number' ? u.flowIndex : 0
    const blockKey = String(u.blockKey ?? '')
    const flow = doc.preset.flow[flowIdx]
    const block = flow?.[blockKey]

    if (!block) {
      skippedStructuralEdits.push(`Block ${flowIdx}:${blockKey} not found`)
      continue
    }

    const isRoutingBlock =
      block.type === 'input' ||
      block.type === 'output' ||
      block.type === 'split' ||
      block.type === 'join'

    if (lockStructure && isRoutingBlock) {
      skippedStructuralEdits.push(
        `Skipped routing block ${flowIdx}:${blockKey} (${block.type}) while lockStructure=true`
      )
      continue
    }

    // Scenario 6: Protect routing blocks from accidental bypass even when lockStructure=false
    if (!lockStructure && isRoutingBlock && u.enabled === false) {
      const mentionsRoutingKeyword =
        /\b(split|join|output|input|routing|path\s*2|flow\s*2|path\s*b)\b/i.test(
          strippedLatestUserMsg
        )
      const escapedKey = blockKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const mentionsExactBlockKey =
        escapedKey.length > 0 && new RegExp(`\\b${escapedKey}\\b`, 'i').test(strippedLatestUserMsg)

      if (!mentionsRoutingKeyword && !mentionsExactBlockKey) {
        skippedStructuralEdits.push(
          `Skipped disabling routing block ${flowIdx}:${blockKey} (${block.type}): user did not request routing/bypass changes`
        )
        continue
      }
    }

    // Scenario 3a: Update @enabled.value and sync @enabled.snapshots[activeSnap] when present
    if (typeof u.enabled === 'boolean') {
      const prevEnabled = block['@enabled'] ?? { value: u.enabled }
      const nextEnabled: HspBlock['@enabled'] = {
        ...prevEnabled,
        value: u.enabled,
      }
      if (
        Array.isArray(prevEnabled.snapshots) &&
        activeSnap >= 0 &&
        activeSnap < prevEnabled.snapshots.length
      ) {
        const nextSnaps = [...prevEnabled.snapshots]
        nextSnaps[activeSnap] = u.enabled
        nextEnabled.snapshots = nextSnaps
      }
      block['@enabled'] = nextEnabled
    }

    if (stripParamsUpdateIndices.has(updIdx)) {
      continue
    }

    // Scenario 2: Dual-cab slotIndex support (0 = primary, 1 = second cab slot)
    const slotIdx = typeof u.slotIndex === 'number' ? u.slotIndex : 0
    const slotCount = Array.isArray(block.slot) ? block.slot.length : 0
    if (!Number.isInteger(slotIdx) || slotIdx < 0 || slotIdx >= slotCount) {
      if (u.slotIndex !== undefined) {
        skippedStructuralEdits.push(
          `Invalid slotIndex ${String(u.slotIndex)} on ${flowIdx}:${blockKey} (block has ${slotCount} slot${slotCount === 1 ? '' : 's'})`
        )
      }
      continue
    }
    const targetSlot = block.slot[slotIdx]
    if (!targetSlot) continue

    // Scenario 1: Clean parameter reset on unlocked model swap (+ Dual-Cab Pan/Haas preservation & Stereo routing)
    const isDualCabBlock = block.type === 'cab' && slotCount >= 2
    const preservedDualCabPan =
      isDualCabBlock && typeof targetSlot.params?.Pan?.value === 'number'
        ? targetSlot.params.Pan.value
        : undefined
    const preservedDualCabDelay =
      isDualCabBlock && typeof targetSlot.params?.Delay?.value === 'number'
        ? targetSlot.params.Delay.value
        : undefined

    let modelChanged = false
    if (typeof u.model === 'string' && u.model.trim() && u.model.trim() !== targetSlot.model) {
      const nextModelId = u.model.trim()
      if (lockStructure) {
        skippedStructuralEdits.push(
          `Skipped model change on ${flowIdx}:${blockKey} (${targetSlot.model} -> ${nextModelId}) while lockStructure=true`
        )
      } else {
        let resolvedNextModelId = nextModelId
        let newModelEntry = getModel(resolvedNextModelId)
        if (!newModelEntry || !newModelEntry.verifiedParams) {
          const resolved = resolveVerifiedModelMatches(resolvedNextModelId, targetVersion)
          if (resolved.exactStemModel) {
            warnings.push(
              `Auto-resolved model "${resolvedNextModelId}" to verified "${resolved.exactStemModel.model}" on ${flowIdx}:${blockKey}.`
            )
            resolvedNextModelId = resolved.exactStemModel.model
            newModelEntry = resolved.exactStemModel
          } else {
            const hint =
              resolved.suggestions.length > 0
                ? ` Closest verified models: ${resolved.suggestions.join(', ')}`
                : ''
            skippedStructuralEdits.push(
              `Rejected unverified model "${resolvedNextModelId}" on ${flowIdx}:${blockKey}.${hint}`
            )
            continue
          }
        }
        if (newModelEntry && !isModelAllowedForVersion(newModelEntry, targetVersion)) {
          skippedStructuralEdits.push(
            `Rejected model "${resolvedNextModelId}" on ${flowIdx}:${blockKey}: requires v${newModelEntry.minVersion} (targetVersion is v${targetVersion})`
          )
          continue
        }

        if (block.type === 'fx') {
          const hasDownstreamAmp = Object.values(flow).some(
            (b) => b.path === block.path && b.position > block.position && b.type === 'amp'
          )
          let upstreamStereoActive = false
          const upstreamOnPath = Object.values(flow)
            .filter((b) => b.path === block.path && b.position < block.position)
            .sort((a, b) => a.position - b.position)
          for (const ub of upstreamOnPath) {
            if (ub.type === 'amp') {
              upstreamStereoActive = false
            } else if (ub.type === 'join') {
              upstreamStereoActive = true
            } else if (ub.type === 'cab') {
              upstreamStereoActive = Array.isArray(ub.slot) && ub.slot.length >= 2
            } else if (ub.type === 'fx') {
              if ((ub.slot ?? []).some((s) => isStereoEffectModel(s.model))) {
                upstreamStereoActive = true
              } else if (
                upstreamStereoActive &&
                (ub.slot ?? []).some((s) => isKnownMonoCollapseFxModel(s.model))
              ) {
                upstreamStereoActive = false
              }
            }
          }

          if (hasDownstreamAmp && isStereoEffectModel(resolvedNextModelId)) {
            const monoSib = resolveChannelSiblingModel(resolvedNextModelId, 'mono', targetVersion)
            if (monoSib) {
              warnings.push(
                `Auto-normalized "${resolvedNextModelId}" to "${monoSib.model}" on ${flowIdx}:${blockKey} (placed before mono amp).`
              )
              resolvedNextModelId = monoSib.model
              newModelEntry = monoSib
            }
          } else if (upstreamStereoActive && !isStereoEffectModel(resolvedNextModelId)) {
            const stereoSib = resolveChannelSiblingModel(
              resolvedNextModelId,
              'stereo',
              targetVersion
            )
            if (stereoSib) {
              warnings.push(
                `Auto-upgraded "${resolvedNextModelId}" to "${stereoSib.model}" on ${flowIdx}:${blockKey} to preserve upstream dual-cab/stereo width.`
              )
              resolvedNextModelId = stereoSib.model
              newModelEntry = stereoSib
            } else if (isKnownMonoCollapseFxModel(resolvedNextModelId)) {
              warnings.push(
                `Warning: mono-only model "${resolvedNextModelId}" at ${flowIdx}:${blockKey} will collapse upstream dual-cab/stereo width (and any Haas cab delay) to mono.`
              )
            }
          }
        }

        if (resolvedNextModelId !== targetSlot.model) {
          targetSlot.model = resolvedNextModelId
          targetSlot.params = {}
          modelChanged = true
        }
      }
    }

    const hasInputParams = Boolean(
      u.params && typeof u.params === 'object' && !Array.isArray(u.params)
    )
    if (hasInputParams || modelChanged) {
      const rawParamEntries = hasInputParams
        ? Object.entries(u.params as Record<string, unknown>)
        : []
      if (isDualCabBlock) {
        const dcKey = `${flowIdx}:${blockKey}`
        if (!touchedDualCabBlocks.has(dcKey)) {
          touchedDualCabBlocks.set(dcKey, {
            flowIdx,
            blockKey,
            explicitPositiveDelaySlots: new Set<number>(),
          })
        }
      }

      const filteredParams: Record<string, unknown> = {}
      for (const [pKey, pVal] of rawParamEntries) {
        const lowerKey = pKey.toLowerCase()
        if (
          lockStructure &&
          (lowerKey === 'pan' || lowerKey.endsWith('pan')) &&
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

        // Prevent accidental Dual-Cab stereo collapse to center (Pan: 0.5 / 50%) when unlocked
        if (
          !lockStructure &&
          isDualCabBlock &&
          lowerKey === 'pan' &&
          !userExplicitlyMentionsCabPan
        ) {
          const rawPanNum = typeof pVal === 'number' ? pVal : Number(pVal)
          const normalizedPanCandidate =
            Number.isFinite(rawPanNum) && rawPanNum > 10 && rawPanNum <= 100
              ? rawPanNum / 100
              : Number.isFinite(rawPanNum) && rawPanNum > 1 && rawPanNum <= 10
                ? rawPanNum / 10
                : rawPanNum
          const existingOffCenter =
            preservedDualCabPan !== undefined && Math.abs(preservedDualCabPan - 0.5) >= 0.15
          if (
            Number.isFinite(normalizedPanCandidate) &&
            Math.abs(normalizedPanCandidate - 0.5) < 0.05 &&
            (existingOffCenter || preservedDualCabPan === undefined)
          ) {
            const keptPan = preservedDualCabPan ?? (slotIdx === 0 ? 0.0 : 1.0)
            warnings.push(
              `Preserved dual-cab stereo Pan (${keptPan}) on ${flowIdx}:${blockKey} slot ${slotIdx} instead of collapsing to center (0.5).`
            )
            continue
          }
        }

        if (isDualCabBlock && lowerKey === 'delay') {
          const rawDelayNum = typeof pVal === 'number' ? pVal : Number(pVal)
          if (Number.isFinite(rawDelayNum) && rawDelayNum > 0) {
            touchedDualCabBlocks.get(`${flowIdx}:${blockKey}`)?.explicitPositiveDelaySlots.add(slotIdx)
          }
        }

        filteredParams[pKey] = pVal
      }

      const existingFlat: Record<string, unknown> = {}
      if (!modelChanged) {
        for (const [k, v] of Object.entries(targetSlot.params ?? {})) {
          if (v && typeof v === 'object' && 'value' in v) {
            existingFlat[k] = v.value
          }
        }
      } else if (isDualCabBlock) {
        if (filteredParams.Pan === undefined) {
          existingFlat.Pan = preservedDualCabPan ?? (slotIdx === 0 ? 0.0 : 1.0)
        }
        if (filteredParams.Delay === undefined && preservedDualCabDelay !== undefined) {
          existingFlat.Delay = preservedDualCabDelay
        }
      }

      const modelEntry = getModel(targetSlot.model)
      if (modelEntry && modelEntry.verifiedParams) {
        for (const pKey of Object.keys(filteredParams)) {
          if (!(pKey in modelEntry.params)) {
            droppedParams.push(
              `${flowIdx}:${blockKey} (${targetSlot.model}) ignored unknown param '${pKey}'`
            )
          }
        }
      }

      const merged = { ...existingFlat, ...filteredParams }
      const clamped = validateAndClampParams(targetSlot.model, merged)
      if (!targetSlot.params) targetSlot.params = {}
      // Scenario 3b: Update param.value and sync param.snapshots[activeSnap] when present
      for (const [k, v] of Object.entries(clamped)) {
        const prevParam = targetSlot.params[k]
        const nextParam: HspParamValue = {
          ...(prevParam ?? {}),
          value: v,
        }
        if (
          prevParam &&
          Array.isArray(prevParam.snapshots) &&
          activeSnap >= 0 &&
          activeSnap < prevParam.snapshots.length
        ) {
          const nextSnaps = [...prevParam.snapshots]
          nextSnaps[activeSnap] = v
          nextParam.snapshots = nextSnaps
        }
        targetSlot.params[k] = nextParam
      }

      // One-line backend cure: auto-enable bypassed processing blocks when actively swapping models
      // or tuning parameters without an explicit `enabled: false` on this or any later batch entry.
      const blockCompositeKey = `${flowIdx}:${blockKey}`
      const hasLaterExplicitDisable = rawUpdates.slice(updIdx + 1).some((laterUpd, offset) => {
        const laterIdx = updIdx + 1 + offset
        if (blockedUpdateIndices.has(laterIdx) || !laterUpd || typeof laterUpd !== 'object') {
          return false
        }
        const lu = laterUpd as { flowIndex?: number; blockKey?: string; enabled?: boolean }
        const lFlow = typeof lu.flowIndex === 'number' ? lu.flowIndex : 0
        return `${lFlow}:${String(lu.blockKey ?? '')}` === blockCompositeKey && lu.enabled === false
      })
      const appliedMeaningfulEdit = modelChanged || Object.keys(filteredParams).length > 0
      if (
        !isRoutingBlock &&
        appliedMeaningfulEdit &&
        typeof u.enabled !== 'boolean' &&
        !hasLaterExplicitDisable &&
        !allExplicitDisableKeys.has(blockCompositeKey) &&
        block['@enabled']?.value === false
      ) {
        const prevEnabled = block['@enabled'] ?? { value: true }
        const nextEnabled: HspBlock['@enabled'] = { ...prevEnabled, value: true }
        if (
          Array.isArray(prevEnabled.snapshots) &&
          activeSnap >= 0 &&
          activeSnap < prevEnabled.snapshots.length
        ) {
          const nextSnaps = [...prevEnabled.snapshots]
          nextSnaps[activeSnap] = true
          nextEnabled.snapshots = nextSnaps
        }
        block['@enabled'] = nextEnabled
      }
    }
  }

  // Reconcile touched Dual-Cab blocks: maintain L/R stereo separation and a single 0ms Haas anchor slot
  for (const { flowIdx, blockKey, explicitPositiveDelaySlots } of touchedDualCabBlocks.values()) {
    const cabBlock = doc.preset.flow[flowIdx]?.[blockKey]
    if (!cabBlock || cabBlock.type !== 'cab' || !Array.isArray(cabBlock.slot) || cabBlock.slot.length < 2) {
      continue
    }
    const s0 = cabBlock.slot[0]
    const s1 = cabBlock.slot[1]
    if (!s0?.params || !s1?.params) continue

    const setSlotNumericParam = (slot: typeof s0, key: string, val: number) => {
      const prev = slot.params[key]
      const next: HspParamValue = { ...(prev ?? {}), value: val }
      if (prev && Array.isArray(prev.snapshots) && activeSnap >= 0 && activeSnap < prev.snapshots.length) {
        const snaps = [...prev.snapshots]
        snaps[activeSnap] = val
        next.snapshots = snaps
      }
      slot.params[key] = next
    }

    if (!lockStructure && !userExplicitlyMentionsCabPan) {
      const p0 = typeof s0.params.Pan?.value === 'number' ? s0.params.Pan.value : 0.0
      const p1 = typeof s1.params.Pan?.value === 'number' ? s1.params.Pan.value : 1.0
      if (Math.abs(p0 - p1) < 0.1) {
        setSlotNumericParam(s0, 'Pan', 0.0)
        setSlotNumericParam(s1, 'Pan', 1.0)
        warnings.push(
          `Restored Left (0.0) / Right (1.0) stereo Pan across dual-cab slots on ${flowIdx}:${blockKey}.`
        )
      }
    }

    const d0 = typeof s0.params.Delay?.value === 'number' ? s0.params.Delay.value : 0
    const d1 = typeof s1.params.Delay?.value === 'number' ? s1.params.Delay.value : 0
    if (d0 > 0 && d1 > 0) {
      if (explicitPositiveDelaySlots.size === 1) {
        // AI set a new Haas offset on one slot while the opposite slot had a leftover Haas delay:
        // zero the untouched opposite slot so the new Haas offset is exact and pick attack stays at 0ms.
        const activeHaasSlot = [...explicitPositiveDelaySlots][0]
        const anchorSlot = activeHaasSlot === 0 ? s1 : s0
        const anchorIdx = activeHaasSlot === 0 ? 1 : 0
        setSlotNumericParam(anchorSlot, 'Delay', 0)
        warnings.push(
          `Anchored ${flowIdx}:${blockKey} slot ${anchorIdx} Delay to 0ms so slot ${activeHaasSlot} provides the exact Haas stereo offset without dual-cab latency.`
        )
      } else if (Math.abs(d0 - d1) < 1e-6) {
        setSlotNumericParam(s0, 'Delay', 0)
        warnings.push(
          `Anchored ${flowIdx}:${blockKey} slot 0 Delay to 0ms so slot 1 provides the Haas stereo offset.`
        )
      } else {
        const minD = Math.min(d0, d1)
        setSlotNumericParam(s0, 'Delay', Number((d0 - minD).toFixed(6)))
        setSlotNumericParam(s1, 'Delay', Number((d1 - minD).toFixed(6)))
        warnings.push(
          `Normalized dual-cab Haas delays on ${flowIdx}:${blockKey} so the leading cab anchors at 0ms.`
        )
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
  onHspGenerated?.({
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
      slots: b.slots.map((s) => s.modelId),
      enabled: b.enabled,
    }))
  )

  if (isLocal) {
    const blockCount = decoded.summary.flows.reduce((sum, f) => sum + f.blocks.length, 0)
    const compactFinalBlocks = decoded.summary.flows.flatMap((f) =>
      f.blocks
        .filter(
          (b) =>
            b.type !== 'input' &&
            b.type !== 'output' &&
            b.type !== 'split' &&
            b.type !== 'join'
        )
        .map(
          (b) =>
            `${f.flowIndex}:${b.blockKey} (${b.type}): ${formatBlockSlotsForLocal(
              b,
              b.type === 'cab' && b.slots.length > 1
            )} [${b.enabled ? 'ON' : 'OFF'}]`
        )
    )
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
      finalBlocks: compactFinalBlocks,
      note: 'Preset saved. STOP calling tools and write your concise preset summary now using ONLY finalBlocks.',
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
    finalBlocks,
  }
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
  > & {
    latestUserMessage?: string
    messages?: Array<{ role: 'user' | 'assistant'; content: string }>
  },
  collectedSources: { title: string; url: string }[],
  onHspGenerated: (hsp: HspResult) => void
): Promise<Record<string, unknown>> {
  const isLocal = opts.provider === 'local'
  const targetVersion = opts.targetVersion || getDefaultVersion()
  if (name === 'search_rig_tone') {
    if (
      opts.lockStructure &&
      opts.currentPresetDocument &&
      !/\b(from\s+scratch|brand[-\s]?new|new\s+preset|new\s+rig|unrelated)\b/i.test(
        opts.latestUserMessage ?? ''
      )
    ) {
      return {
        text: 'lockStructure=true: Active preset models and routing are locked. Skip web search—call get_helix_model_params ONLY for existing preset models you will tune, then call modify_helix_template.',
        sources: [],
      }
    }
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
    const rawModelIds = Array.isArray(input.modelIds) ? input.modelIds.map(String) : []
    const modelIds = Array.from(
      new Set(
        rawModelIds.flatMap((raw) =>
          raw
            .split('+')
            .map((part) =>
              part
                .trim()
                .replace(/^slot\d+\s*=\s*/i, '')
                .replace(/\([^)]*\)\s*$/, '')
                .trim()
            )
            .filter(Boolean)
        )
      )
    )
    const result: Record<string, unknown> = {}
    for (const id of modelIds) {
      const m = getModel(id)
      if (!m || !m.verifiedParams) {
        const resolved = resolveVerifiedModelMatches(id, targetVersion)
        if (resolved.exactStemModel) {
          const em = resolved.exactStemModel
          result[id] = isLocal
            ? {
                resolvedModelId: em.model,
                note: `Model "${id}" does not exist; use exact verified modelId "${em.model}".`,
                displayName: em.displayName ?? em.model,
                category: em.category,
                params: buildCompactLocalParams(em),
              }
            : {
                resolvedModelId: em.model,
                note: `Model "${id}" does not exist; use exact verified modelId "${em.model}".`,
                displayName: em.displayName ?? em.model,
                category: em.category,
                type: em.type,
                minVersion: em.minVersion,
                params: em.params,
              }
        } else {
          result[id] = {
            error: `Model "${id}" not found in verified catalog. Pick from closestVerifiedModels instead of guessing prefixes.`,
            ...(resolved.suggestions.length > 0
              ? { closestVerifiedModels: resolved.suggestions }
              : {}),
          }
        }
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
        ...(encoded.warnings && encoded.warnings.length > 0 ? { warnings: encoded.warnings } : {}),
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
      const compactFinalBlocks = decoded.summary.flows.flatMap((f) =>
        f.blocks
          .filter(
            (b) =>
              b.type !== 'input' &&
              b.type !== 'output' &&
              b.type !== 'split' &&
              b.type !== 'join'
          )
          .map(
            (b) =>
              `${f.flowIndex}:${b.blockKey} (${b.type}): ${formatBlockSlotsForLocal(
                b,
                b.type === 'cab' && b.slots.length > 1
              )} [${b.enabled ? 'ON' : 'OFF'}]`
          )
      )
      return {
        ok: true,
        filename: encoded.filename,
        name: decoded.summary.name,
        tempo: decoded.summary.tempo,
        blockCount,
        ...(encoded.warnings && encoded.warnings.length > 0 ? { warnings: encoded.warnings } : {}),
        finalBlocks: compactFinalBlocks,
        note: 'Preset generated and saved. STOP calling tools and write your concise preset summary now using ONLY finalBlocks.',
      }
    }

    return {
      ok: true,
      filename: encoded.filename,
      summary: decoded.summary,
      validation: { valid: true, errors: [] },
      ...(encoded.warnings && encoded.warnings.length > 0 ? { warnings: encoded.warnings } : {}),
    }
  }

  if (name === 'modify_helix_template') {
    return applyModifyHelixTemplate(input, opts, onHspGenerated)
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
  let clarificationRequested = false
  let finalText = ''

  for (let turn = 0; turn < 8; turn++) {
    const response = await ai.models.generateContent({
      model: opts.model,
      contents,
      config: {
        systemInstruction: opts.systemInstruction,
        tools: [{ functionDeclarations: HELIX_FUNCTION_DECLARATIONS }],
        ...(clarificationRequested
          ? {
              toolConfig: {
                functionCallingConfig: { mode: FunctionCallingConfigMode.NONE },
              },
            }
          : {}),
      },
    })

    if (response.text) finalText = response.text
    if (clarificationRequested) break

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
        {
          ...opts,
          currentPresetDocument: activePresetDoc,
          latestUserMessage,
          messages: opts.messages,
        },
        collectedSources,
        (hsp) => {
          generatedHsp = hsp
          if (hsp.document) activePresetDoc = hsp.document
        }
      )
      if (output && output.needsClarification === true) {
        clarificationRequested = true
      }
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
  let clarificationRequested = false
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
        ...(clarificationRequested ? { tool_choice: { type: 'none' } } : {}),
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
    if (clarificationRequested) break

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
        {
          ...opts,
          currentPresetDocument: activePresetDoc,
          latestUserMessage,
          messages: opts.messages,
        },
        collectedSources,
        (hsp) => {
          generatedHsp = hsp
          if (hsp.document) activePresetDoc = hsp.document
        }
      )
      if (output && output.needsClarification === true) {
        clarificationRequested = true
      }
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

  const lockStructureRules = opts.currentPresetDocument
    ? opts.lockStructure
      ? `\n\nLOCKED STRUCTURE MODE (lockStructure=true):\n1. Do NOT call \`search_rig_tone\`, \`search_helix_models\`, or \`list_helix_models\` to look for replacement amps, cabs, or pedals, and do NOT pass \`model\` in \`modify_helix_template\` (Exception: if the user explicitly asks to build a brand-new unrelated preset from scratch rather than editing the active preset, call \`generate_helix_preset\` instead).\n2. Inspect the active preset's existing \`blockKey\`, \`modelId\`, and \`enabled\` states from \`[Active Helix Stadium Native Preset Context]\`. Call \`get_helix_model_params\` ONLY for existing \`modelId\`s in the active preset that you need to tune.\n3. ALWAYS set \`"enabled": true\` on any currently bypassed (\`enabled: false\`) block required for the requested tone (for example, turning ON an existing Pitch/Whammy, Drive, Delay, or Reverb block), because omitting \`enabled\` leaves it OFF.\n4. In your final explanation, report ONLY the actual saved state from \`modify_helix_template\`'s returned \`finalBlocks\`, \`skippedStructuralEdits\`, \`skippedUnrequestedSiblings\`, and \`droppedParams\`. Never claim a model was swapped or a block is enabled unless \`finalBlocks\` confirms it.\n5. When modifying an existing preset, call \`get_helix_model_params\` FIRST for ONLY the blocks you plan to tune, then call \`modify_helix_template\` ONCE combining both \`enabled\` changes and \`params\` tweaks in a single call. Report EVERY enabled block and setting honestly from \`finalBlocks\`.\n6. In \`modify_helix_template\`, include ONLY the 1–6 blocks you are actually changing. NEVER list unchanged blocks or routing blocks (\`b00\`, \`input\`, \`output\`, \`split\`, \`join\`), and NEVER invent \`blockKey\` values not present in the active preset.`
      : `\n\nUNLOCKED PRESET EDIT MODE (lockStructure=false):\n1. Do NOT call \`modify_helix_template\` prematurely on Turn 1 just to toggle bypass states before researching or picking replacement models.\n2. Follow this exact 4-step edit sequence: (a) optionally call \`search_rig_tone\` in 1 turn if matching a real artist/song rig, (b) batch ALL \`search_helix_models\` calls for any replacement amps/cabs/FX into ONE single turn, (c) call \`get_helix_model_params\` ONCE for all exact verified \`modelId\`s you plan to swap in or tune (never guess \`VIC_\` prefixes—use exact IDs from search results or \`resolvedModelId\` / \`closestVerifiedModels\`), and (d) call \`modify_helix_template\` ONCE combining \`enabled\`, \`model\` swaps (e.g. replacing \`b08\` amp or \`b09\` cab \`model\`), and \`params\` for ONLY the 1–6 blocks you are changing.\n3. Keep pre-amp FX \`*Mono\` and post-dual-cab/post-stereo FX \`*Stereo\` so dual-cab Haas/stereo width never collapses to mono. Report ONLY the actual saved blocks and models confirmed in \`modify_helix_template\`'s returned \`finalBlocks\`—never claim a model was swapped unless \`finalBlocks\` shows it.`
    : ''

  const systemContent =
    opts.provider === 'local'
      ? `${opts.systemInstruction}\n\nIMPORTANT FOR LOCAL EXECUTION:\n1. Call \`search_rig_tone\` in at most 1 turn (batch 1–2 queries if needed), then STOP web searching and move to model selection.\n2. Batch ALL \`search_helix_models\` calls into ONE single turn, and always include a \`cab\` (\`HD2_CabMicIr_*WithPan\`) whenever using an \`amp\`. When searching for cabs, pass \`category: 'cab'\` (e.g. \`search_helix_models({ query: '2x12', category: 'cab' })\`) and pick a cab in 1 turn. On fresh generation, prefer top-ranked \`Agoura_Amp*\` / factory-verified models and set audible \`ChVol\` (~0.65–0.85) on \`HD2_Amp*\` models. All \`0..1\` amp/FX knobs use normalized \`0.0–1.0\` decimals (e.g. \`0.65\`, NEVER \`0–10\` dial numbers like \`6.5\`). Use \`Pan: 0.5\` ONLY on single cabs; on dual cabs keep \`slotIndex: 0\` panned Left (\`0.0\`, \`Delay: 0\`) and \`slotIndex: 1\` panned Right (\`1.0\`, optional \`0.008–0.022\` s Haas \`Delay\`).\n3. Call \`get_helix_model_params\` ONCE with all chosen \`modelIds\`.\n4. Unless a rig exceeds 12 blocks, place the entire serial chain (\`wah -> drive -> amp -> cab -> eq -> delay -> reverb\`) in ONE single flow (\`flows: [{ blocks: [...] }]\`) on \`path: 0\` (\`positions 1..N\`). In \`generate_helix_preset\`, valid block \`type\` values are ONLY \`"amp"\`, \`"cab"\`, \`"fx"\`, \`"split"\`, \`"join"\` (use \`"fx"\` for wah, distortion, eq, modulation, delay, reverb).\n5. In \`modify_helix_template\`, include ONLY the 1–6 blocks you are actually changing—NEVER list unchanged blocks or invent \`blockKey\` values. Keep intermediate tool-calling turns concise or empty—do NOT write draft summaries before preset generation succeeds.${lockStructureRules}`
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
  let localDiscoveryTurns = 0
  let localModifySaves = 0
  let lastLocalSaveSignature = ''
  let stopLocalToolLoop = false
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
        ...(clarificationRequested
          ? opts.provider === 'local'
            ? { tools, stop: ['<tool_call>'] }
            : { tools, tool_choice: 'none' }
          : { tools }),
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

    const turnHasDiscovery =
      opts.provider === 'local' &&
      toolCalls.some(
        (tc) => tc.function.name === 'search_helix_models' || tc.function.name === 'list_helix_models'
      )
    if (turnHasDiscovery) {
      localDiscoveryTurns++
    }

    for (const tc of toolCalls) {
      let args: Record<string, unknown> = {}
      try {
        args = JSON.parse(tc.function.arguments || '{}')
      } catch {
        args = {}
      }
      console.log(`[tool] ${tc.function.name}`)
      let output: Record<string, unknown>
      const isDiscoveryCall =
        tc.function.name === 'search_helix_models' || tc.function.name === 'list_helix_models'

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
            { ...opts, currentPresetDocument: activePresetDoc, latestUserMessage, messages: opts.messages },
            collectedSources,
            (hsp) => {
              generatedHsp = hsp
              if (hsp.document) activePresetDoc = hsp.document
            }
          )
        }
      } else if (opts.provider === 'local' && isDiscoveryCall && localDiscoveryTurns > 4) {
        output = {
          note: 'Model search turn limit reached (4 discovery turns). STOP calling search_helix_models—call get_helix_model_params (if needed) and execute modify_helix_template or generate_helix_preset immediately using the verified models already found.',
          models: [],
        }
      } else {
        const isSaveTool =
          tc.function.name === 'modify_helix_template' ||
          tc.function.name === 'generate_helix_preset'
        const saveSignature =
          opts.provider === 'local' && isSaveTool
            ? `${tc.function.name}:${JSON.stringify(args)}`
            : ''

        if (opts.provider === 'local' && isSaveTool && saveSignature === lastLocalSaveSignature) {
          output = {
            ok: true,
            alreadySaved: true,
            note: 'Identical preset edit already saved. STOP calling tools and write your final summary now.',
          }
          stopLocalToolLoop = true
        } else {
          output = await executeHelixTool(
            tc.function.name,
            args,
            {
              ...opts,
              currentPresetDocument: activePresetDoc,
              latestUserMessage,
              messages: opts.messages,
            },
            collectedSources,
            (hsp) => {
              generatedHsp = hsp
              if (hsp.document) activePresetDoc = hsp.document
            }
          )
          if (opts.provider === 'local' && isSaveTool && output && output.ok === true) {
            lastLocalSaveSignature = saveSignature
            if (tc.function.name === 'generate_helix_preset') {
              stopLocalToolLoop = true
            } else {
              localModifySaves++
              if (localModifySaves >= 2) {
                stopLocalToolLoop = true
              }
            }
          }
          if (opts.provider === 'local' && isDiscoveryCall && localDiscoveryTurns >= 3) {
            output = {
              ...output,
              budgetNotice:
                'Discovery budget nearly full—stop searching and proceed immediately to get_helix_model_params and modify_helix_template / generate_helix_preset.',
            }
          }
        }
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

    if (stopLocalToolLoop) {
      break
    }
  }

  if (!finalText.trim()) {
    const savedBlocksGroundTruth = generatedHsp
      ? generatedHsp.summary.flows
          .flatMap((f) =>
            f.blocks
              .filter(
                (b) =>
                  b.type !== 'input' &&
                  b.type !== 'output' &&
                  b.type !== 'split' &&
                  b.type !== 'join'
              )
              .map(
                (b) =>
                  `Flow ${f.flowIndex} ${b.blockKey} (${b.type}): ${formatBlockSlotsForLocal(
                    b,
                    b.type === 'cab' && b.slots.length > 1
                  )} [${b.enabled ? 'ENABLED' : 'BYPASSED'}]`
              )
          )
          .join('\n')
      : ''

    const summaryPrompt = generatedHsp
      ? `Provide a concise summary of the actual saved preset "${generatedHsp.summary.name}" (${generatedHsp.summary.tempo} BPM). CRITICAL: Describe ONLY the exact models and ENABLED/BYPASSED states listed below—do NOT claim any model was added or swapped unless it appears in this list:\n${savedBlocksGroundTruth}`
      : 'Summarize what you found so far and note clearly that preset generation did not complete within the turn limit.'

    // For local Qwen/LM Studio: keep `tools` in the request body and wrap the prompt in
    // `<tool_response>...</tool_response>` so Qwen's Jinja template preserves `ns.last_query_index`
    // and keeps 100% of the multi-turn KV prefix cache warm (~3s prefill instead of ~80s), while
    // `stop: ['<tool_call>']` prevents emitting another tool call.
    const summaryUserContent =
      opts.provider === 'local'
        ? `<tool_response>\n[FINAL SUMMARY TASK — DO NOT CALL TOOLS]: ${summaryPrompt}\n</tool_response>`
        : summaryPrompt

    try {
      const summaryRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${opts.apiKey}`,
        },
        body: JSON.stringify({
          model: opts.model,
          ...(opts.provider === 'local'
            ? { tools, stop: ['<tool_call>'], max_tokens: 700 }
            : { tools, tool_choice: 'none' }),
          messages: [
            ...conversation,
            {
              role: 'user',
              content: summaryUserContent,
            },
          ],
        }),
        signal: opts.provider === 'local' ? AbortSignal.timeout(120_000) : undefined,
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

    if (!finalText.trim() && generatedHsp && savedBlocksGroundTruth) {
      finalText = `Updated preset **${generatedHsp.summary.name}** (${generatedHsp.summary.tempo} BPM):\n\n${savedBlocksGroundTruth
        .split('\n')
        .map((line) => `- ${line}`)
        .join('\n')}`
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
