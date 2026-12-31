// [hx-decompose-v5-9j-s3]
import {
  FunctionCallingConfigMode,
  GoogleGenAI,
  type Content,
  type FunctionDeclaration,
  type Part,
} from '@google/genai'
import {
  isUnsupportedHardwareLoopOrLooperModel,
  isBassCabModel,
  isFreeRunningOscillatorModel,
  isInternalNonSelectableModel,
  isStrippedAmpPreampModel,
  resolveFullAmpHeadForPreamp,
  userExplicitlyRequestsPreampBlock,
  DELAY_TIME_PARAM_NAMES,
  getDefaultVersion,
  getModel,
  getSafeDefaultParamValue,
  getWhammyPitchSpec,
  HELIX_NOTE_SYNC_HINT,
  type HelixCatalogModel,
  HelixModelCategory,
  isContinuousNumericParam,
  isHzFrequencyParam,
  isMsStoredAsSecondsParam,
  isModelAllowedForVersion,
  listModelsByCategory,
  resolveCatalogModelId,
  resolveNumericBounds,
  searchModels,
} from './helix-catalog'
import {
  buildArtistRigSeedPromptDirective,
  matchArtistRigSeed,
} from './artist-rig-seeds'
import { HspDocument } from './helix-schema'
import { searchRigTone as rawSearchRigTone } from './tavily'
import { appendAcousticResearchContext } from './acoustic-sim-guard'
import {
  TONE_LOOKUP_EXCLUDED_TOOL_NAMES,
  isToneLookupOnlyRequest,
  buildToneLookupSystemDirective,
} from './tone-lookup'
import {
  anchorRigSearchQueryToUserPrompt,
  extractRigEraSongFocus,
  refineRigSearchQueryForEraAndSong,
  buildEraSongDisambiguationHeader,
  compressRigSearchForLocalModel,
} from './rig-search-compress'
import {
  stripLocalReasoningTags,
  extractFallbackLocalToolCalls,
  filterLocalStageToolCalls,
  shouldSkipLocalRigWebSearch,
  extractPromptVerifiedCatalogIds,
  isLocalDenseGridRequest,
  hasLocalRepetitionLoop,
} from './local-llm-helpers'
import type { ExtractedLocalToolCall } from './local-llm-helpers'
import {
  buildPerformanceUsageNotes,
  formatBlockSlotsForLocal,
  resolveVerifiedModelMatches,
  parseLenientJsonArray,
  extractBalancedJsonArray,
  compileDeterministicAdvancedSplits,
  validateAdvancedSplitSaveInvariants,
  applyGenerateHelixPreset,
} from './split-wdw-compilers'
import {
  getLatestUserMessage,
  applyModifyHelixTemplate,
} from './template-modifier'
// [hx-local-diet-critic-v6-0a-s2]
// [hx-local-fresh-params-v6-0c]
import {
  buildCompactLocalToolSchema,
  evaluateLocalSaveCritic,
  replaceFullSystemPromptForLocal,
  sanitizeLocalGeneratePresetArgs,
  type LocalPromptMode,
} from './local-prompt-profiles'
import type { HspResult, RunChatOptions, RunChatResult } from './ai-tools'

async function searchRigTone(
  ...args: Parameters<typeof rawSearchRigTone>
): ReturnType<typeof rawSearchRigTone> {
  const res = await rawSearchRigTone(...args)
  try {
    appendAcousticResearchContext(JSON.stringify(res))
  } catch {
    /* ignore serialization errors */
  }
  return res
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
        topology: {
          type: 'string',
          enum: ['standard', 'parallel_join', 'wet_dry', 'wdw'],
          description:
            'Signal-path routing architecture. Set topology: "wdw" whenever the user asks for a Wet/Dry/Wet (W/D/W) preset so a 3-bus Kill-Dry (Flow 0 Dry Host + Path 1B->Flow 1 Dual Mix=1.0 Wet Buses) rig is wired automatically.',
        },
        flow0SplitModelId: {
          type: 'string',
          description:
            'Optional Flow 0 split model for W/D/W builds (P35_AppDSPSplitY, P35_AppDSPSplitAB, P35_AppDSPSplitXOver, or P35_AppDSPSplitDyn).',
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
              inputModelId: {
                type: 'string',
                description:
                  'Optional Path A input model (C63_InputHost for independent Host input, or C63_InputNone when fed by Path 1 bridge).',
              },
              inputParams: {
                type: 'object',
                description:
                  'Optional Path A Input Gate & Trim controls ({ noiseGate?: boolean, threshold?: number [-96..0 dB, e.g. -48], decay?: number [0.01..1.0 s, e.g. 0.1], Trim?: number [-24..24 dB] }).',
              },
              path1InputModelId: {
                type: 'string',
                description:
                  'Optional Path B input model (C63_InputHost for independent Path 1B/2B Host input—supporting up to 4 independent Host inputs across Path 1A, 1B, 2A, 2B—or C63_InputNone for bridged Path 2B/2A+B).',
              },
              path1InputParams: {
                type: 'object',
                description:
                  'Optional Path B Input Gate & Trim controls ({ noiseGate?: boolean, threshold?: number, decay?: number, Trim?: number }).',
              },
              outputModelId: {
                type: 'string',
                description:
                  'Optional Path A output model (C63_OutputHost, P35_OutputPath2A, P35_OutputPath2B, P35_OutputPath2A_B, or P35_OutputNone).',
              },
              outputParams: {
                type: 'object',
                description:
                  'Optional Path A output { gain, pan } (pan: 0=Left, 0.5=Center, 1=Right).',
              },
              path1OutputModelId: {
                type: 'string',
                description:
                  'Optional Path B output model for unjoined splits (P35_OutputPath2A, P35_OutputPath2B, P35_OutputPath2A_B, C63_OutputHost, or P35_OutputNone).',
              },
              path1OutputParams: {
                type: 'object',
                description:
                  'Optional Path B output { gain, pan } (pan: 0=Left, 0.5=Center, 1=Right).',
              },
              blocks: {
                type: 'array',
                description:
                  'Ordered processing, split, and join blocks. For multi-Split/Merge parallel chains on one flow, list blocks left-to-right in signal order (Split N on path 0 -> Path A/B blocks for Loop N -> P35_AppDSPJoin on path 0 -> next serial block -> Split N+1 ...); omitted path: 1 positions auto-align inside each loop span and closed Split <-> Merge endpoints link automatically.',
                items: {
                  type: 'object',
                  required: ['modelId'],
                  properties: {
                    modelId: { type: 'string' },
                    type: {
                      type: 'string',
                      enum: ['amp', 'cab', 'fx', 'split', 'join'],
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
      'Modify an already-loaded/imported Helix Stadium Native .hsp preset in place. Use this when the user wants to tweak parameters, bypass states, name, or tempo of the active preset (and ALWAYS use this when lockStructure=true), or to insert/remove split, join (Merge), and path: 1 (Path B) blocks in place when lockStructure=false.',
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
        insertBlocks: {
          type: 'array',
          description:
            'Optional list of new blocks (split, join/Merge, or path 0/1 amp/cab/FX) to insert in place when lockStructure=false (ignored when lockStructure=true). Always pass initial parameters (e.g. Mix: 1.0, Level: -4.5, "B Level": -3) directly inside each insertBlocks[].params entry rather than guessing post-insert blockKeys in updates[].',
          items: {
            type: 'object',
            required: ['flowIndex', 'model'],
            properties: {
              flowIndex: { type: 'number', description: '0 (Path 1) or 1 (Path 2)' },
              path: {
                type: 'number',
                enum: [0, 1],
                description: '0 = Path A (default; required for split/join), 1 = parallel Path B.',
              },
              position: {
                type: 'number',
                description: 'Optional 1..12 grid column (existing blocks at >= position shift right automatically).',
              },
              afterBlockKey: {
                type: 'string',
                description: 'Optional existing blockKey (e.g. "b04") to insert immediately after.',
              },
              beforeBlockKey: {
                type: 'string',
                description: 'Optional existing blockKey (e.g. "b05") to insert immediately before.',
              },
              model: {
                type: 'string',
                description:
                  'Exact verified model ID (e.g. P35_AppDSPSplitY, P35_AppDSPSplitAB, P35_AppDSPSplitXOver, P35_AppDSPSplitDyn, P35_AppDSPJoin, or a catalog FX/amp/cab ID).',
              },
              enabled: {
                type: 'boolean',
                description: 'Initial bypass state (defaults to true).',
              },
              params: {
                type: 'object',
                description:
                  'Initial DSP parameter map for the newly inserted block (e.g. {"Mix":1.0,"Level":-4.5} on a parallel path: 1 delay or {"B Level":-3} on P35_AppDSPJoin).',
              },
              dualCabSlot: {
                type: 'object',
                description:
                  'Optional second cab/IR slot when inserting a Dual Cab block (any Guitar Cab, Bass Cab, or HX2_ImpulseResponseWithPan).',
                properties: {
                  modelId: { type: 'string' },
                  model: { type: 'string' },
                  params: { type: 'object' },
                },
              },
            },
          },
        },
        removeBlocks: {
          type: 'array',
          description:
            'Optional list of existing blocks (split, join, or path 0/1 FX/amp/cab) to remove in place when lockStructure=false.',
          items: {
            type: 'object',
            required: ['flowIndex', 'blockKey'],
            properties: {
              flowIndex: { type: 'number', description: '0 or 1' },
              blockKey: { type: 'string', description: 'Existing blockKey to remove, e.g. "b04"' },
            },
          },
        },
        updates: {
          type: 'array',
          description: 'List of existing block updates to apply (pass [] if only inserting/removing blocks).',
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
                  'ONLY for cab blocks (0 = left cab/IR slot, 1 = right cab/IR slot; pass slotIndex: 1 on a Single Cab to add a 2nd cab/IR slot, or model: "HD2_CabMicIr_NoCab" on slotIndex: 1 to clear the right slot back to Single Cab). OMIT slotIndex on all single-slot amp/FX/split/join blocks.',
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
                description:
                  'Key-value map of DSP parameter overrides to merge and clamp (place block bypass "enabled" at the update top level, NOT inside params).',
              },
            },
          },
        },
      },
    },
  },
]

const LOCKED_EXCLUDED_TOOL_NAMES = new Set([
  'search_helix_models',
  'list_helix_models',
  'generate_helix_preset',
])

/**
 * Returns the active tool declarations exposed to the LLM.
 * When `lockStructure=true` and an active preset is loaded, physically strips model-discovery
 * tools (`search_helix_models`, `list_helix_models`) AND full-preset replacement
 * (`generate_helix_preset`) so locked presets can only be edited in place via `modify_helix_template`.
 */
export function getActiveToolDeclarations(
  opts: Pick<RunChatOptions, 'lockStructure' | 'currentPresetDocument'> & {
    messages?: RunChatOptions['messages']
    toneLookupOnly?: boolean
  }
): FunctionDeclaration[] {
  const latestUserContent = [...(opts.messages ?? [])]
    .reverse()
    .find((m) => m.role === 'user')?.content
  const isLookup =
    opts.toneLookupOnly === true ||
    (opts.toneLookupOnly !== false &&
      typeof latestUserContent === 'string' &&
      isToneLookupOnlyRequest(latestUserContent))
  if (isLookup) {
    return HELIX_FUNCTION_DECLARATIONS.filter(
      (fn) => !fn.name || !TONE_LOOKUP_EXCLUDED_TOOL_NAMES.has(fn.name)
    )
  }
  if (opts.lockStructure && opts.currentPresetDocument) {
    return HELIX_FUNCTION_DECLARATIONS.filter(
      (fn) => !fn.name || !LOCKED_EXCLUDED_TOOL_NAMES.has(fn.name)
    )
  }
  return HELIX_FUNCTION_DECLARATIONS
}

/**
 * Normalizes raw `modelIds` arguments passed to `get_helix_model_params`, splitting `+`-joined
 * dual-cab strings and stripping `slot0=` prefixes or trailing `(Pan:0,...)` metadata.
 */
export function normalizeRequestedParamModelIds(rawInput: unknown): string[] {
  const rawModelIds = Array.isArray(rawInput) ? rawInput.map(String) : []
  return Array.from(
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
}

/**
 * Strips contradictory locked-mode disclaimers (e.g. "requires unchecking Lock Structure" or
 * "Amp is locked to...") if a small local LLM reflexively emits them while `lockStructure=false`.
 */
export function sanitizeUnlockedSummaryText(text: string, lockStructure?: boolean): string {
  if (lockStructure || !text || !text.trim()) return text
  const falseLockLineRe =
    /\b(?:requires?\s+unchecking\s+[*_"']*lock\s+structure|uncheck(?:ing)?\s+[*_"']*lock\s+structure|(?:amp|preset|structure|model)\s+is\s+locked\b)/i
  if (!falseLockLineRe.test(text)) return text

  const rawLines = text.split('\n')
  const keptLines = rawLines.filter((line) => !falseLockLineRe.test(line))

  // Remove orphaned "Limitations:" / "Locked Structure Notes:" section headers if all their bullets were removed
  const cleaned: string[] = []
  const headerRe = /^\s*(?:#{1,4}\s*)?(?:\*\*)?(?:locked[\s-]*structure\s+notes?|limitations?):?(?:\*\*)?\s*:?\s*$/i
  for (let i = 0; i < keptLines.length; i++) {
    if (headerRe.test(keptLines[i])) {
      let j = i + 1
      while (j < keptLines.length && !keptLines[j].trim()) j++
      const nextLine = j < keptLines.length ? keptLines[j] : ''
      if (!nextLine || /^\s*(?:#{1,4}\s|\*\*[A-Z])/.test(nextLine)) {
        continue
      }
    }
    cleaned.push(keptLines[i])
  }

  return cleaned.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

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

  const normLabel = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  const whammySpec = getWhammyPitchSpec(model.model)

  const compactParams: Record<string, Record<string, unknown>> = {}
  for (const [pName, pDef] of Object.entries(model.params)) {
    const type = isContinuousNumericParam(pName, pDef) ? 'float' : pDef.valueType
    const lowerParam = pName.toLowerCase()
    const distinctLabel =
      pDef.label && normLabel(pDef.label) !== normLabel(pName) ? pDef.label : undefined

    if (type === 'boolean') {
      const safeBoolDefault = getSafeDefaultParamValue(model, pName, pDef)
      const boolEntry: Record<string, unknown> = {
        type: 'boolean',
        ...(distinctLabel ? { label: distinctLabel } : {}),
        ...(safeBoolDefault !== undefined
          ? { default: Boolean(safeBoolDefault) }
          : pDef.sampleValue !== undefined
            ? { default: Boolean(pDef.sampleValue) }
            : {}),
      }
      const isAmpBool = model.type === 'amp' || model.category === 'amp'
      const isDistBool = model.category === 'distortion'
      const isModBool = model.category === 'modulation'
      if (isAmpBool && lowerParam === 'pab') {
        boolEntry.hint = 'Preamp Boost: bypasses Bass/Mid/Treble for raw stage 1->2 level (keep false when sculpting EQ)'
      } else if (isAmpBool && lowerParam === 'fetboost') {
        boolEntry.hint = 'solid-state +7..+9 dB front-end input boost'
      } else if (isAmpBool && lowerParam === 'jazzrock') {
        boolEntry.hint = 'false=Jazz (quieter/lower mids), true=Rock (louder/traditional mids); rewires tone stack'
      } else if (isAmpBool && lowerParam === 'jack') {
        boolEntry.hint = 'input jack sensitivity (Low vs High)'
      } else if (isAmpBool && lowerParam === 'voice') {
        boolEntry.hint = 'switches Mid focus between lower-mid and higher-mid voicing'
      } else if (isAmpBool && lowerParam === 'nfb') {
        boolEntry.hint = 'power-amp Negative Feedback: Open=smoother/darker, Closed=more aggression/attack'
      } else if ((isAmpBool || isDistBool) && (lowerParam === 'bright1' || lowerParam === 'bright2')) {
        boolEntry.hint = 'post-tube-stage high boost (subtle at higher Drive)'
      } else if (isModBool && lowerParam === 'version') {
        boolEntry.hint = 'C=1985 pedal voicing vs D=1979 SDD-320 rack voicing'
      } else if (
        Array.isArray(pDef.options) &&
        pDef.options.length === 2 &&
        !(pDef.options[0].toLowerCase() === 'off' && pDef.options[1].toLowerCase() === 'on')
      ) {
        boolEntry.hint = `false=${pDef.options[0]}, true=${pDef.options[1]}`
      } else if (lowerParam.startsWith('temposync')) {
        boolEntry.hint = 'true=SyncSelect BPM; false=raw Time s'
      } else if (lowerParam.replace(/[^a-z0-9]/g, '') === 'bpolarity') {
        boolEntry.hint = 'keep false (Normal) unless phase invert requested'
      }
      compactParams[pName] = boolEntry
      continue
    }

    const entry: Record<string, unknown> = {
      type,
      ...(distinctLabel ? { label: distinctLabel } : {}),
    }
    const { minBound, maxBound } = resolveNumericBounds(pName, pDef, model)
    const rawMin = minBound ?? pDef.observedMin
    if (typeof rawMin === 'number' && Number.isFinite(rawMin)) {
      entry.min = formatCompactValue(rawMin)
    }
    const rawMax = maxBound ?? pDef.observedMax
    if (typeof rawMax === 'number' && Number.isFinite(rawMax)) {
      entry.max = formatCompactValue(rawMax)
    }

    const isCab = model.type === 'cab' || model.category === 'cab'
    const isBuiltInCab = isCab && model.model.startsWith('HD2_CabMicIr_')

    // Prefer neutral 0 default for Whammy Heel endpoints and unity/80Hz defaults for built-in guitar cabs
    let safeDefault =
      whammySpec && pName === whammySpec.heelKey
        ? 0
        : getSafeDefaultParamValue(model, pName, pDef)
    if (isBuiltInCab) {
      if (lowerParam === 'level' && typeof safeDefault === 'number' && safeDefault > 0) {
        safeDefault = 0
      } else if (lowerParam === 'delay' && typeof safeDefault === 'number' && safeDefault > 0) {
        safeDefault = 0
      } else if (lowerParam === 'pan') {
        safeDefault = 0.5
      } else if (
        lowerParam === 'lowcut' &&
        !isBassCabModel(model.model) &&
        (typeof safeDefault !== 'number' || safeDefault < 60)
      ) {
        safeDefault = 80
      } else if (
        lowerParam === 'highcut' &&
        !isBassCabModel(model.model) &&
        (typeof safeDefault !== 'number' || safeDefault >= 15000)
      ) {
        safeDefault = 8500
      }
    }
    if (safeDefault !== undefined) {
      entry.default = formatCompactValue(safeDefault)
    }
    const isAmp = model.type === 'amp' || model.category === 'amp'
    const isDelay = model.type === 'delay' || model.category === 'delay'
    const isReverb = model.type === 'reverb' || model.category === 'reverb'
    const isPitch = model.category === 'pitch'

    if (Array.isArray(pDef.options) && pDef.options.length >= 2) {
      if (lowerParam === 'controlsource') {
        entry.options = '0=Off (sidechain input index)'
      } else {
        const base = typeof minBound === 'number' && Number.isFinite(minBound) ? Math.round(minBound) : 0
        const maxShown = isCab && lowerParam === 'mic' ? 12 : 10
        const mapped = pDef.options
          .slice(0, maxShown)
          .map((opt, idx) => `${base + idx}=${opt}`)
          .join(', ')
        entry.options =
          pDef.options.length > maxShown
            ? `${mapped}, … (${pDef.options.length} total)`
            : mapped
      }
    }

    if (isCab && lowerParam === 'delay') {
      entry.unit = 's'
      entry.hint =
        model.model === 'HX2_ImpulseResponseWithPan'
          ? '0..0.05s phase/Haas offset (ms auto-converted)'
          : '0s on Single Cab & Dual slot 0; 0.008..0.022s Haas ONLY on Dual slot 1 (or "Auto")'
    } else if (isCab && lowerParam === 'distance') {
      entry.unit = 'in'
      entry.hint = '1.0..12.0 in (0.25" increments)'
    } else if (isCab && lowerParam === 'angle') {
      entry.hint = '0=0° on-axis, 45=45° off-axis'
    } else if (isCab && lowerParam === 'polarity') {
      entry.hint = 'false/0=Normal, true/1=Inverted (fixes Cab+IR phase thinness)'
    } else if (isCab && lowerParam === 'pan') {
      entry.hint = '0.5 ONLY on Single Cab; Dual Cab: slot 0=0.0 (L), slot 1=1.0 (R)'
    } else if (isCab && lowerParam === 'lowcut') {
      entry.unit = 'Hz'
      entry.hint = isBassCabModel(model.model)
        ? '30..45Hz bass sub-rumble filter'
        : '80..100Hz electric guitar rumble filter'
    } else if (isCab && lowerParam === 'highcut') {
      entry.unit = 'Hz'
      entry.hint = isBassCabModel(model.model)
        ? '5000..12000Hz bass horn/fizz control'
        : '7500..8500Hz high-gain / 8500..10500Hz clean (removes harshness)'
    } else if (isAmp && lowerParam === 'hype') {
      entry.hint = '0=authentic vintage; 0.15..0.35=tighter/smoother studio polish (avoid >0.75 unless asked)'
    } else if (isAmp && lowerParam === 'sag') {
      entry.hint = 'low=tight modern attack; high=spongy vintage compression/sustain'
    } else if (isAmp && lowerParam === 'biasx') {
      entry.hint = 'Bias Excursion: low=tighter feel, high=more power-tube compression (reactive w/ Drive+Master)'
    } else if (isAmp && lowerParam === 'bias') {
      entry.hint = 'power-tube bias voicing & distortion character'
    } else if (isAmp && lowerParam === 'zprepost') {
      entry.hint = 'speaker impedance NFB: low=Pre (input), high=Post (output)'
    } else if (isAmp && (lowerParam === 'hum' || lowerParam === 'ripple')) {
      entry.hint =
        lowerParam === 'hum'
          ? '60Hz heater hum realism (keep <=0.15 on clean/tight metal)'
          : '120Hz power-supply ripple realism (keep <=0.15 on clean/tight metal)'
    } else if (isAmp && lowerParam === 'channel') {
      entry.hint = 'baked-in Agoura amp channel selector'
    } else if (isAmp && (lowerParam === 'master' || lowerParam === 'mastervol' || lowerParam === 'leadmaster')) {
      entry.hint = 'interactive power-tube saturation/feel (use Level/ChVol for clean loudness)'
    } else if (isAmp && (lowerParam === 'chvol' || lowerParam === 'ch vol' || lowerParam === 'level')) {
      entry.hint = 'clean overall output volume without altering tone'
    } else if (isAmp && lowerParam === 'era') {
      entry.hint = 'Superlead model year (1967/1968/1970/1971 — later eras add gain & upper-mid crunch)'
    } else if (isAmp && lowerParam === 'brightcap') {
      entry.hint = 'treble-bleed cap (pF) on Brt Drive at low gain (no effect on Normal channel)'
    } else if (isAmp && lowerParam === 'bright') {
      entry.hint = 'bright cap switch (most audible at low Drive; fades out near Drive=1.0)'
    } else if (isAmp && (lowerParam === 'nrmdrive' || lowerParam === 'normdrv' || lowerParam === 'brtdrive' || lowerParam === 'brightdrv')) {
      entry.hint = 'channel gain (inactive Normal/Bright channel can subtly bleed into active channel)'
    } else if (isAmp && lowerParam === 'volume' && /OmegaGrano/i.test(model.model)) {
      entry.hint = 'preamp-to-PI drive: low Vol + high Master = chunky lows; high Vol + low Master = darker mid grit'
    } else if (isAmp && lowerParam === 'voice') {
      entry.hint = 'switches Mid focus between lower-mid and higher-mid voicing'
    } else if (isAmp && lowerParam === 'nfb') {
      entry.hint = 'power-amp Negative Feedback: Open=smoother/darker, Closed=more aggression/attack'
    } else if (isAmp && lowerParam === 'depth') {
      entry.hint = 'power-amp low-frequency depth/resonance'
    } else if (isAmp && lowerParam === 'jack') {
      entry.hint = 'input jack sensitivity (Low vs High)'
    } else if (isAmp && lowerParam === 'ch2tone') {
      entry.hint = '6-position Ch 2 tone envelope width (lower=thinner, higher=thicker)'
    } else if (isAmp && lowerParam === 'odmaster') {
      entry.hint = 'Overdrive channel Master Volume (power-amp saturation & sag)'
    } else if (isAmp && lowerParam === 'attenuator') {
      entry.hint = 'attenuates signal between phase inverter and power tubes'
    } else if (isAmp && lowerParam === 'highcut') {
      entry.hint = 'increasing attenuates amp high frequencies'
    } else if (isAmp && lowerParam === 'pab') {
      entry.hint = 'Preamp Boost: bypasses Bass/Mid/Treble for raw stage 1->2 level (keep false when sculpting EQ)'
    } else if (isAmp && lowerParam === 'fetboost') {
      entry.hint = 'solid-state +7..+9 dB front-end input boost'
    } else if (isAmp && lowerParam === 'jazzrock') {
      entry.hint = 'false=Jazz (quieter/lower mids), true=Rock (louder/traditional mids); rewires tone stack'
    } else if (model.category === 'distortion' && (lowerParam === 'drive2' || lowerParam === 'drive 2')) {
      entry.hint = '2nd-to-3rd tube stage gain (balance ratio against Drive for voicing)'
    } else if (model.category === 'distortion' && (lowerParam === 'gain1' || lowerParam === 'gain 1')) {
      entry.hint = '4-track preamp input trim level'
    } else if (model.category === 'distortion' && (lowerParam === 'gain2' || lowerParam === 'gain 2')) {
      entry.hint = '2nd gain stage / 4-track channel fader'
    } else if (model.category === 'modulation' && lowerParam === 'trem') {
      entry.hint = 'tremolo volume-fluctuation depth (pairs with vibrato Depth)'
    } else if (model.category === 'modulation' && lowerParam === 'stages') {
      entry.hint = '1 or 2 RC phase-shift stages'
    } else if (model.category === 'modulation' && lowerParam === 'version') {
      entry.hint = 'C=1985 pedal voicing vs D=1979 SDD-320 rack voicing'
    } else if (lowerParam.startsWith('syncselect')) {
      entry.hint = HELIX_NOTE_SYNC_HINT
    } else if (isDelay && DELAY_TIME_PARAM_NAMES.has(lowerParam)) {
      entry.unit = 's'
      entry.hint = 'seconds (ms auto-converted; sets TempoSync=false)'
    } else if (isReverb && lowerParam === 'predelay') {
      entry.unit = 's'
      entry.hint = '0..0.2s (ms auto-converted)'
    } else if (isReverb && lowerParam === 'roomsize') {
      entry.hint = 'static selector (do not automate)'
    } else if (whammySpec && pName === whammySpec.heelKey) {
      entry.hint = 'int semitones (0=dry; keep Heel or Toe at 0 unless symmetric bar requested)'
    } else if (whammySpec && pName === whammySpec.toeKey) {
      entry.hint = 'int semitones (-1=Eb, -2=D, +12=+1oct, +24=+2oct)'
    } else if (whammySpec && pName === whammySpec.posKey) {
      entry.hint = '0=Heel, 0.5=Center(sym bar only), 1=Toe'
    } else if (isPitch && (pName === 'Heel' || pName === 'HeelShift')) {
      entry.hint = 'int semitones at heel (0=dry)'
    } else if (isPitch && (pName === 'Toe' || pName === 'ToeShift')) {
      entry.hint = 'int semitones at toe (-1=Eb, +12=+1oct, +24=+2oct)'
    } else if (isMsStoredAsSecondsParam(pName, pDef, model)) {
      entry.unit = 's'
      entry.hint = 's (ms auto-converted)'
    } else if (isHzFrequencyParam(pName, pDef, model)) {
      entry.unit = 'Hz'
    } else if (model.model === 'C63_InputHost' && lowerParam === 'trim') {
      entry.unit = 'dB'
      entry.hint = '0 dB default; non-zero boosts/attenuates into 1st block and alters amp/pedal modeling response'
    } else if (model.model === 'P35_AppDSPJoin' && lowerParam === 'level') {
      entry.unit = 'dB'
      entry.hint = 'overall Merge output dB; parallel paths raise summed level slightly (trim if hot)'
    } else if (
      pDef.unit &&
      ['db', 's', 'degrees', 'oct', 'pan'].includes(pDef.unit.toLowerCase())
    ) {
      entry.unit = pDef.unit
    } else if (model.category === 'routing' && pDef.note && pDef.note.length <= 120) {
      entry.hint = pDef.note
    }

    compactParams[pName] = entry
  }
  if (model.harnessParams?.includes('Trails') && !('Trails' in compactParams)) {
    compactParams.Trails = {
      type: 'boolean',
      default: true,
      hint: 'ring out decay on bypass',
    }
  }
  // [hx-gsg100-parity-polish-v5-7h]
  // [hx-param-knowledge-v5-7j-s1]
  for (const [pName, pDef] of Object.entries(model.params ?? {})) {
    const target = compactParams[pName]
    if (target && pDef?.note && !target.hint && pDef.note.length <= 180) {
      target.hint = pDef.note
    }
  }
  return compactParams
}

export type ExecuteHelixToolOpts = Pick<
  RunChatOptions,
  | 'tavilyApiKey'
  | 'webSearchMode'
  | 'searxngUrl'
  | 'currentPresetDocument'
  | 'lockStructure'
  | 'targetVersion'
  | 'provider'
  | 'onToolExecuted'
> & {
  latestUserMessage?: string
  inspectedModelIds?: string[]
  messages?: Array<{ role: 'user' | 'assistant'; content: string }>
}



async function executeHelixTool(
  name: string,
  input: Record<string, unknown>,
  opts: ExecuteHelixToolOpts,
  collectedSources: { title: string; url: string }[],
  onHspGenerated: (hsp: HspResult) => void
): Promise<Record<string, unknown>> {
  const t0 = Date.now()
  let rawInputSnapshot: Record<string, unknown> = input
  if (opts.onToolExecuted) {
    try {
      rawInputSnapshot = structuredClone(input)
    } catch {
      rawInputSnapshot = { ...input }
    }
  }
  const output = await executeHelixToolCore(name, input, opts, collectedSources, onHspGenerated)
  opts.onToolExecuted?.({
    name,
    input: rawInputSnapshot,
    output,
    durationMs: Date.now() - t0,
  })
  return output
}


// [hx-patch-stage2-search-grounding]
function stripHtmlTagsBasic(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// [hx-bugfix-audit-v5-7v]
export function parseDuckDuckGoLiteHtml(html: string): {
  sources: { title: string; url: string }[]
  snippets: string[]
} {
  const sources: { title: string; url: string }[] = []
  const snippets: string[] = []
  const seenUrls = new Set<string>()
  const anchorRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi
  const snipRe = /<td[^>]+class=['"][^'"]*result-snippet[^'"]*['"][^>]*>([\s\S]*?)<\/td>/i
  const matches: Array<{ url: string; title: string; start: number; end: number }> = []
  let m: RegExpExecArray | null
  while ((m = anchorRe.exec(html)) !== null && matches.length < 5) {
    const attrs = m[1]
    if (!/\bclass\s*=\s*['"][^'"]*\bresult-link\b[^'"]*['"]/i.test(attrs)) continue
    const hrefMatch = /\bhref\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(attrs)
    let u = hrefMatch?.[1] ?? hrefMatch?.[2] ?? ''
    if (!u) continue
    const uddg = u.match(/[?&]uddg=([^&]+)/)
    if (uddg?.[1]) {
      try {
        u = decodeURIComponent(uddg[1])
      } catch {
        // keep raw url
      }
    }
    const title = stripHtmlTagsBasic(m[2])
    if (/^https?:\/\//i.test(u) && title) {
      matches.push({ url: u, title, start: m.index, end: m.index + m[0].length })
    }
  }
  for (let i = 0; i < matches.length; i++) {
    const cur = matches[i]
    if (seenUrls.has(cur.url)) continue
    const nextStart = i + 1 < matches.length ? matches[i + 1].start : Math.min(html.length, cur.end + 2500)
    const slice = html.slice(cur.end, nextStart)
    const sm = snipRe.exec(slice)
    const sn = sm ? stripHtmlTagsBasic(sm[1]) : ''
    seenUrls.add(cur.url)
    sources.push({ url: cur.url, title: cur.title })
    snippets.push(sn ? `- ${cur.title}: ${sn}` : `- ${cur.title}`)
  }
  return { sources, snippets }
}

export function raceWithCloudTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let settled = false
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      reject(new Error(`${label} API request timed out (ETIMEDOUT after ${timeoutMs}ms)`))
    }, timeoutMs)
    promise.then(
      (val) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        resolve(val)
      },
      (err) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        reject(err)
      }
    )
  })
}

async function fetchZeroKeyRigFallback(
  query: string,
  userSubject: string
): Promise<{ text: string; sources: { title: string; url: string }[] }> {
  const sources: { title: string; url: string }[] = []
  const snippets: string[] = []
  const seenUrls = new Set<string>()
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    Accept: 'text/html,application/json;q=0.9,*/*;q=0.8',
  }

  // Fallback 1: DuckDuckGo Lite endpoint
  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 5000)
    const ddgRes = await fetch('https://lite.duckduckgo.com/lite/', {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ q: query }).toString(),
      signal: ctrl.signal,
    }).finally(() => clearTimeout(timer))
    if (ddgRes.ok) {
      const html = await ddgRes.text()
      const parsedLite = parseDuckDuckGoLiteHtml(html)
      for (let i = 0; i < parsedLite.sources.length; i++) {
        const src = parsedLite.sources[i]
        if (seenUrls.has(src.url)) continue
        seenUrls.add(src.url)
        sources.push(src)
        if (parsedLite.snippets[i]) snippets.push(parsedLite.snippets[i])
      }
    }
  } catch {
    // non-fatal; continue to Wikipedia API fallback
  }

  // Fallback 2: Wikipedia Search API (reliable JSON, zero API key)
  if (sources.length < 2) {
    const wikiQueries = Array.from(
      new Set(
        [
          userSubject ? `${userSubject} guitar` : '',
          userSubject,
          query.replace(/\b(?:guitar|rig|amp|pedals|settings|tone|signal|chain)\b/gi, ' ').replace(/\s+/g, ' ').trim(),
        ].filter((q) => q.length >= 3)
      )
    )
    for (const wq of wikiQueries) {
      if (sources.length >= 3) break
      try {
        const ctrl = new AbortController()
        const timer = setTimeout(() => ctrl.abort(), 4500)
        const apiUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(wq)}&srlimit=3&utf8=1&format=json`
        const wRes = await fetch(apiUrl, { headers, signal: ctrl.signal }).finally(() => clearTimeout(timer))
        if (!wRes.ok) continue
        const wJson = (await wRes.json()) as {
          query?: { search?: Array<{ pageid: number; title: string; snippet?: string }> }
        }
        const hits = wJson.query?.search ?? []
        for (const hit of hits) {
          if (sources.length >= 4) break
          const pageUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(hit.title.replace(/ /g, '_'))}`
          if (seenUrls.has(pageUrl)) continue
          seenUrls.add(pageUrl)
          sources.push({ title: `${hit.title} (Wikipedia)`, url: pageUrl })
          const cleanSnip = stripHtmlTagsBasic(hit.snippet ?? '')
          snippets.push(`- ${hit.title} (Wikipedia): ${cleanSnip}`)
        }
      } catch {
        // non-fatal
      }
    }
  }

  if (sources.length === 0) {
    return { text: '', sources: [] }
  }
  console.log(`[search_rig_tone] engine=fallback(ddg-lite+wiki) query=${JSON.stringify(query)} sources=${sources.length}`)
  return {
    text: snippets.join('\n'),
    sources,
  }
}


// [hx-local-rig-search-compress-v5-7k]
// [hx-lock-quality-v5-8d]
export function extractLockedPresetProcessingModels(doc: HspDocument | undefined): string[] {
  if (!doc || !Array.isArray(doc.preset?.flow)) return []
  const priorityByCat: Record<string, number> = {
    amp: 1,
    distortion: 2,
    reverb: 3,
    delay: 4,
    modulation: 5,
    eq: 6,
    cab: 7,
    dynamics: 8,
    wah: 9,
    pitch: 10,
  }
  const candidates: Array<{ model: string; prio: number }> = []
  const seen = new Set<string>()
  for (const fl of doc.preset.flow) {
    if (!fl || typeof fl !== 'object') continue
    for (const blk of Object.values(fl)) {
      if (!blk || typeof blk !== 'object') continue
      if (blk.type === 'input' || blk.type === 'output' || blk.type === 'split' || blk.type === 'join') continue
      for (const sl of blk.slot ?? []) {
        const mid = String(sl?.model ?? '').trim()
        if (!mid || seen.has(mid)) continue
        seen.add(mid)
        const cat = String(getModel(mid)?.category ?? blk.type ?? 'fx')
        candidates.push({ model: mid, prio: priorityByCat[cat] ?? 12 })
      }
    }
  }
  candidates.sort((a, b) => a.prio - b.prio)
  return candidates.map((c) => c.model)
}

async function executeHelixToolCore(
  name: string,
  input: Record<string, unknown>,
  opts: ExecuteHelixToolOpts,
  collectedSources: { title: string; url: string }[],
  onHspGenerated: (hsp: HspResult) => void
): Promise<Record<string, unknown>> {
  const isLocal = opts.provider === 'local'
  const targetVersion = opts.targetVersion || getDefaultVersion()
  if (name === 'search_rig_tone') {
    const rawQuery = String(input.query ?? '')
    const anchored = anchorRigSearchQueryToUserPrompt(rawQuery, opts.latestUserMessage)
    // [hx-era-song-disambig-v5-7l-s2]
    const eraSongFocus = extractRigEraSongFocus(opts.latestUserMessage, anchored.query)
    const effectiveQuery = refineRigSearchQueryForEraAndSong(anchored.query, eraSongFocus)
    if (anchored.corrected) {
      console.log(
        `[search_rig_tone] anchored query from ${JSON.stringify(rawQuery)} -> ${JSON.stringify(effectiveQuery)}`
      )
    }
    // [hx-partb-stage1-bugs-perf]
    let res = await searchRigTone(effectiveQuery, {
      mode: opts.webSearchMode,
      tavilyApiKey: opts.tavilyApiKey,
      searxngUrl: opts.searxngUrl,
    }).catch((err: unknown) => {
      const msg = err instanceof Error ? err.message : String(err ?? 'unknown error')
      console.warn(`[search_rig_tone] primary search failed (${msg}); falling back to zero-key search`)
      return { text: '', sources: [] as { title: string; url: string }[] }
    })
    if (res.sources.length === 0 && opts.webSearchMode !== 'off') {
      const fb = await fetchZeroKeyRigFallback(effectiveQuery, anchored.userSubject)
      if (fb.sources.length > 0) {
        try {
          appendAcousticResearchContext(JSON.stringify(fb))
        } catch {
          /* ignore serialization errors */
        }
        res = {
          text: fb.text,
          sources: fb.sources,
        }
      }
    }
    if (anchored.corrected) {
      const guardNote = `NOTE: Query was anchored to the user's exact request "${anchored.userSubject}" (missing: ${anchored.missingAnchorTokens.join(', ')}). Match that exact artist/song—do NOT substitute a different artist.`
      res = {
        ...res,
        text: res.text ? `${guardNote}\n${res.text}` : guardNote,
      }
    } else if (res.sources.length === 0 && anchored.userSubject) {
      res = {
        ...res,
        text: `${res.text || 'No web results found.'}\nStay strictly faithful to the user's requested artist/subject: "${anchored.userSubject}" (do NOT substitute a different artist).`,
      }
    }
    // [hx-local-rig-search-compress-v5-7k]
    if (isLocal) {
      const compressed = compressRigSearchForLocalModel(res, {
        query: effectiveQuery,
        userSubject: anchored.userSubject,
        rawUserPrompt: opts.latestUserMessage,
      })
      if (compressed.sources.length > 0) {
        collectedSources.push(...compressed.sources)
      }
      return compressed as unknown as Record<string, unknown>
    }
    if (res.sources.length > 0) {
      collectedSources.push(...res.sources)
    }
    if (res.text && (eraSongFocus.songFocus || eraSongFocus.targetDecades.length > 0 || eraSongFocus.mode === 'live_tour')) {
      const cloudEraNote = buildEraSongDisambiguationHeader(eraSongFocus)
      res = { ...res, text: `${cloudEraNote}\n${res.text}` }
    }
    return res as unknown as Record<string, unknown>
  }

  if (name === 'list_helix_models') {
    if (opts.lockStructure && opts.currentPresetDocument) {
      return {
        error:
          'Model discovery (list_helix_models) is disabled while lockStructure=true. Call get_helix_model_params for existing preset models or modify_helix_template immediately.',
        models: [],
      }
    }
    const category = String(input.category ?? 'other') as HelixModelCategory
    const models = listModelsByCategory(category, true, targetVersion).filter(
      (m) => !isInternalNonSelectableModel(m.model)
    )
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
        models: prioritized
          .slice(0, 60)
          .map((m) =>
            m.basedOn && m.basedOn !== m.displayName && m.basedOn !== 'Line 6 Original'
              ? `${m.model} (${m.displayName ?? m.model} — ${m.basedOn})`
              : `${m.model} (${m.displayName ?? m.model})`
          ),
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
        ...(m.basedOn ? { basedOn: m.basedOn } : {}),
        type: m.type,
        paramCount: Object.keys(m.params).length,
      })),
    }
  }

  if (name === 'search_helix_models') {
    if (opts.lockStructure && opts.currentPresetDocument) {
      return {
        error:
          'Model discovery (search_helix_models) is disabled while lockStructure=true. Call get_helix_model_params for existing preset models or modify_helix_template immediately.',
        models: [],
      }
    }
    const query = String(input.query ?? '')
    const category = input.category ? (String(input.category) as HelixModelCategory) : undefined
    let models = searchModels(query, category, true, targetVersion).filter(
      (m) => !isInternalNonSelectableModel(m.model)
    )
    let searchNote: string | undefined
    let fallbackModels: string[] | undefined
    if (models.length === 0 && category) {
      const crossCategory = searchModels(query, undefined, true, targetVersion).filter(
        (m) => !isInternalNonSelectableModel(m.model)
      )
      if (crossCategory.length > 0) {
        models = crossCategory
        searchNote = `No verified matches in category "${category}"; returning cross-category matches.`
      } else {
        const catModels = listModelsByCategory(category, true, targetVersion).filter(
          (m) => !isInternalNonSelectableModel(m.model)
        )
        const prioritized = [...catModels].sort((a, b) => {
          const aScore = a.model.startsWith('Agoura_') || a.model.endsWith('WithPan') ? 0 : 1
          const bScore = b.model.startsWith('Agoura_') || b.model.endsWith('WithPan') ? 0 : 1
          return aScore - bScore
        })
        fallbackModels = prioritized
          .slice(0, 20)
          .map((m) => `${m.model} (${m.displayName ?? m.model}) [${m.category}]`)
      }
    }
    if (/\bacoustic\b/i.test(query) && !/\b(?:bass|360|woody)\b/i.test(query)) {
      const acousSimIds = ['L6SPB_AcousGtrSimStereo', 'L6SPB_AcousGtrSimMono']
      const missingSims = acousSimIds
        .map((id) => getModel(id))
        .filter(
          (m): m is HelixCatalogModel =>
            Boolean(m && m.verifiedParams && isModelAllowedForVersion(m, targetVersion)) &&
            !models.some((existing) => existing.model === m!.model)
        )
      if (missingSims.length > 0) {
        models = [...missingSims, ...models]
      }
      if (models.some((m) => /WoodyBlue/i.test(m.model))) {
        searchNote =
          'Note: L6SPB_AcousGtrSimStereo / L6SPB_AcousGtrSimMono are direct Acoustic Guitar Sim FX blocks (no amp/cab needed); HD2_AmpWoodyBlue is an Acoustic 360 bass amp.'
      }
    }
    if (
      !/\bpreamp\b/i.test(query) &&
      !userExplicitlyRequestsPreampBlock(opts.latestUserMessage ?? '')
    ) {
      const fullAmpIdsInResults = new Set(
        models.filter((m) => !isStrippedAmpPreampModel(m.model)).map((m) => m.model)
      )
      models = models.filter((m) => {
        if (!isStrippedAmpPreampModel(m.model)) return true
        const fullHead = resolveFullAmpHeadForPreamp(m.model, targetVersion)
        return !(fullHead && fullAmpIdsInResults.has(fullHead))
      })
    }
    if (/\b(?:clone|flexnet|nam|neural\s+capture)\b/i.test(query)) {
      searchNote =
        'Note: Amp/Distortion Clone blocks require importing a local .clone file inside Helix Stadium Native. Select a verified built-in Agoura_Amp*, HD2_Amp*, or HD2_Dist* model instead.'
    }
    if (/\b(?:4cm|4[-\s]*cable|fx\s*loop|fxloop|send\s*\/?\s*return|looper)\b/i.test(query)) {
      searchNote =
        'Note: Helix Stadium Native is a DAW plugin and does not use hardware FX Loop (Send/Return) or verified Looper blocks in .hsp generation. Omit Send/Return/Looper blocks and route external hardware inserts or looping on your DAW track.'
    }
    const formatModelTag = (m: HelixCatalogModel): string => {
      const base =
        m.basedOn && m.basedOn !== m.displayName && m.basedOn !== 'Line 6 Original'
          ? `${m.model} (${m.displayName ?? m.model} — ${m.basedOn}) [${m.category}]`
          : `${m.model} (${m.displayName ?? m.model}) [${m.category}]`
      if (isFreeRunningOscillatorModel(m.model)) {
        return `${base} [FREE-RUNNING DRONE — NOT guitar-tracked]`
      }
      if (m.model === 'HX2_ImpulseResponseWithPan') {
        return `${base} [REQUIRES EXTERNAL .WAV IR FILE — prefer HD2_CabMicIr_*WithPan]`
      }
      return base
    }
    if (isLocal) {
      return {
        query,
        targetVersion,
        count: models.length,
        models: models.slice(0, 15).map(formatModelTag),
        ...(searchNote ? { note: searchNote } : {}),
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
        ...(m.basedOn ? { basedOn: m.basedOn } : {}),
        category: m.category,
        type: m.type,
        paramCount: Object.keys(m.params).length,
      })),
      ...(searchNote ? { note: searchNote } : {}),
      ...(fallbackModels ? { fallbackModels } : {}),
    }
  }

  if (name === 'get_helix_model_params') {
    // [hx-lock-quality-v5-8d]
    const modelIds = normalizeRequestedParamModelIds(input.modelIds)
    const result: Record<string, unknown> = {}
    if (opts.lockStructure && opts.currentPresetDocument) {
      const lockedSet = new Set(extractLockedPresetProcessingModels(opts.currentPresetDocument))
      const offTemplateReq = modelIds.filter((id) => !lockedSet.has(id))
      if (offTemplateReq.length > 0 && lockedSet.size > 0) {
        const backfillLocked = [...lockedSet].filter((id) => !modelIds.includes(id)).slice(0, 4)
        if (backfillLocked.length > 0) {
          modelIds.push(...backfillLocked)
          result.note = `lockStructure=true: models [${offTemplateReq.join(', ')}] are not in the locked preset and cannot be swapped in. Included exact schemas for your locked preset models [${backfillLocked.join(', ')}] below—use ONLY exact schema parameter names when calling modify_helix_template.`
        }
      }
    }
    for (const id of modelIds) {
      if (isInternalNonSelectableModel(id)) {
        result[id] = {
          error: `"${id}" is an internal Helix engine harness or empty-cab placeholder and cannot be placed in a preset. Omit it and search for a verified audio model instead.`,
        }
        continue
      }
      if (isUnsupportedHardwareLoopOrLooperModel(id)) {
        result[id] = {
          error: `"${id}" is a hardware FX Loop or Looper block not supported in Helix Stadium Native .hsp generation. Omit it and route external hardware loops or loopers on your DAW track.`,
        }
        continue
      }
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
                ...(em.basedOn ? { basedOn: em.basedOn } : {}),
                category: em.category,
                params: buildCompactLocalParams(em),
              }
            : {
                resolvedModelId: em.model,
                note: `Model "${id}" does not exist; use exact verified modelId "${em.model}".`,
                displayName: em.displayName ?? em.model,
                ...(em.basedOn ? { basedOn: em.basedOn } : {}),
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
          ...(m.basedOn ? { basedOn: m.basedOn } : {}),
          category: m.category,
          params: buildCompactLocalParams(m),
        }
      } else {
        result[id] = {
          displayName: m.displayName ?? m.model,
          ...(m.basedOn ? { basedOn: m.basedOn } : {}),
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
    return applyGenerateHelixPreset(input, opts, onHspGenerated)
  }

  if (name === 'modify_helix_template') {
    return applyModifyHelixTemplate(input, opts, onHspGenerated)
  }

  return { error: `Unknown tool: ${name}` }
}

function formatDeterministicClarificationMessage(
  clarification: Record<string, unknown>
): string {
  if (
    typeof clarification.deterministicMessage === 'string' &&
    clarification.deterministicMessage.trim()
  ) {
    return clarification.deterministicMessage.trim()
  }
  const category = String(clarification.category ?? 'effect')
  const candidates = Array.isArray(clarification.candidates)
    ? (clarification.candidates as Array<{
        flowIndex?: number
        blockKey?: string
        modelId?: string
        currentlyEnabled?: boolean
      }>)
    : []
  const lines = candidates.map((c, idx) => {
    const state = c.currentlyEnabled ? 'ON' : 'OFF'
    const modelId = String(c.modelId ?? '')
    const roleHint =
      category === 'pitch'
        ? /poly/i.test(modelId)
          ? ' — Polyphonic (best for full-chord / whole-guitar detuning)'
          : ' — Monophonic (best for single-note solos / whammy sweeps)'
        : ''
    return `${idx + 1}. **\`${modelId}\`** (Flow ${c.flowIndex ?? 0}, block \`${c.blockKey ?? ''}\`, currently **${state}**)${roleHint}`
  })
  const header =
    category === 'pitch'
      ? 'This preset contains multiple **pitch** blocks. Which specific pitch block would you like me to enable and tune?'
      : `This preset contains multiple **${category}** blocks. Which specific block would you like me to modify?`
  return `${header}\n\n${lines.join('\n')}\n\nReply with the model name, block key, or option (e.g., **Option 1** / **Option A** or **Option 2** / **Option B**) so I can apply your changes.`
}

export function recordInspectedModelIds(
  target: Set<string>,
  toolName: string,
  args: Record<string, unknown>,
  output: Record<string, unknown>
): void {
  if (toolName !== 'get_helix_model_params') return
  const reqIds = normalizeRequestedParamModelIds(args.modelIds)
  for (const id of reqIds) {
    target.add(id.toLowerCase())
    const entry = output[id]
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      const resolvedId = (entry as { resolvedModelId?: unknown }).resolvedModelId
      if (typeof resolvedId === 'string' && resolvedId.trim()) {
        target.add(resolvedId.trim().toLowerCase())
      }
    }
  }
}

async function runGeminiChat(opts: RunChatOptions): Promise<RunChatResult> {
  const ai = new GoogleGenAI({ apiKey: opts.apiKey })
  const contents: Content[] = opts.messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))

  const collectedSources: { title: string; url: string }[] = []
  const seenCloudParamModelIds = new Set<string>(
    (opts.inspectedModelIds ?? []).map((id) => String(id).trim().toLowerCase()).filter(Boolean)
  )
  let cloudSplitInvariantRetried = false
  let generatedHsp: HspResult | undefined
  let activePresetDoc: HspDocument | undefined = opts.currentPresetDocument
  const latestUserMessage = getLatestUserMessage(opts.messages)
  let clarificationRequested = false
  let pendingClarification: Record<string, unknown> | undefined
  let finalText = ''

  for (let turn = 0; turn < 8; turn++) {
    // [hx-bugfix-audit-v5-7v]
    const response = await raceWithCloudTimeout(
      ai.models.generateContent({
        model: opts.model,
        contents,
        config: {
          systemInstruction: opts.systemInstruction,
          tools: [{ functionDeclarations: getActiveToolDeclarations(opts) }],
          ...(clarificationRequested
            ? {
                toolConfig: {
                  functionCallingConfig: { mode: FunctionCallingConfigMode.NONE },
                },
              }
            : {}),
        },
      }),
      90_000,
      'Gemini'
    )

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
      let output: Record<string, unknown>
      const inspectedList = Array.from(seenCloudParamModelIds)
      if (name === 'generate_helix_preset' && args && typeof args === 'object') {
        compileDeterministicAdvancedSplits(args, latestUserMessage, {
          targetVersion: opts.targetVersion,
          inspectedModelIds: inspectedList,
        })
      }
      const advSplitErr =
        name === 'generate_helix_preset' && !cloudSplitInvariantRetried
          ? validateAdvancedSplitSaveInvariants(args, latestUserMessage)
          : undefined
      if (advSplitErr) {
        cloudSplitInvariantRetried = true
        output = { ok: false, error: advSplitErr }
      } else {
        output = await executeHelixTool(
          name,
          args,
          {
            ...opts,
            currentPresetDocument: activePresetDoc,
            latestUserMessage,
            messages: opts.messages,
            inspectedModelIds: inspectedList,
          },
          collectedSources,
          (hsp) => {
            generatedHsp = hsp
            if (hsp.document) activePresetDoc = hsp.document
          }
        )
        recordInspectedModelIds(seenCloudParamModelIds, name, args, output)
      }
      if (output && output.needsClarification === true) {
        clarificationRequested = true
        pendingClarification = output
      }
      responseParts.push({
        functionResponse: { name, response: output },
      })
    }

    contents.push({ role: 'user', parts: responseParts })
  }

  if (!finalText.trim() && pendingClarification) {
    finalText = formatDeterministicClarificationMessage(pendingClarification)
  }

  return {
    message: sanitizeUnlockedSummaryText(finalText, opts.lockStructure),
    ...(generatedHsp ? { hsp: generatedHsp } : {}),
    ...(collectedSources.length > 0 ? { sources: collectedSources } : {}),
  }
}

async function runAnthropicChat(opts: RunChatOptions): Promise<RunChatResult> {
  const tools = getActiveToolDeclarations(opts).map((fn) => ({
    name: fn.name,
    description: fn.description,
    input_schema: fn.parametersJsonSchema,
  }))

  const conversation: Array<{ role: 'user' | 'assistant'; content: unknown }> =
    opts.messages.map((m) => ({ role: m.role, content: m.content }))

  const collectedSources: { title: string; url: string }[] = []
  const seenCloudParamModelIds = new Set<string>(
    (opts.inspectedModelIds ?? []).map((id) => String(id).trim().toLowerCase()).filter(Boolean)
  )
  let cloudSplitInvariantRetried = false
  let generatedHsp: HspResult | undefined
  let activePresetDoc: HspDocument | undefined = opts.currentPresetDocument
  const latestUserMessage = getLatestUserMessage(opts.messages)
  let clarificationRequested = false
  let pendingClarification: Record<string, unknown> | undefined
  let finalText = ''

  for (let turn = 0; turn < 8; turn++) {
    // [hx-final-polish-s1-cloud-timeout]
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
      signal: AbortSignal.timeout(90_000),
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
      const name = tu.name ?? ''
      const args = (tu.input ?? {}) as Record<string, unknown>
      let output: Record<string, unknown>
      const inspectedList = Array.from(seenCloudParamModelIds)
      if (name === 'generate_helix_preset' && args && typeof args === 'object') {
        compileDeterministicAdvancedSplits(args, latestUserMessage, {
          targetVersion: opts.targetVersion,
          inspectedModelIds: inspectedList,
        })
      }
      const advSplitErr =
        name === 'generate_helix_preset' && !cloudSplitInvariantRetried
          ? validateAdvancedSplitSaveInvariants(args, latestUserMessage)
          : undefined
      if (advSplitErr) {
        cloudSplitInvariantRetried = true
        output = { ok: false, error: advSplitErr }
      } else {
        output = await executeHelixTool(
          name,
          args,
          {
            ...opts,
            currentPresetDocument: activePresetDoc,
            latestUserMessage,
            messages: opts.messages,
            inspectedModelIds: inspectedList,
          },
          collectedSources,
          (hsp) => {
            generatedHsp = hsp
            if (hsp.document) activePresetDoc = hsp.document
          }
        )
        recordInspectedModelIds(seenCloudParamModelIds, name, args, output)
      }
      if (output && output.needsClarification === true) {
        clarificationRequested = true
        pendingClarification = output
      }
      toolResults.push({
        type: 'tool_result',
        tool_use_id: tu.id ?? '',
        content: JSON.stringify(output),
      })
    }

    conversation.push({ role: 'user', content: toolResults })
  }

  if (!finalText.trim() && pendingClarification) {
    finalText = formatDeterministicClarificationMessage(pendingClarification)
  }

  return {
    message: sanitizeUnlockedSummaryText(finalText, opts.lockStructure),
    ...(generatedHsp ? { hsp: generatedHsp } : {}),
    ...(collectedSources.length > 0 ? { sources: collectedSources } : {}),
  }
}

// [hx-bugfix-audit-v5-7w]
export interface NativeOpenAiToolCallEntry {
  id: string
  type: 'function'
  function: { name: string; arguments: string }
}

export function filterStageAndDedupNativeToolCalls<T extends NativeOpenAiToolCallEntry>(
  rawToolCalls: T[]
): {
  toolCalls: T[]
  kept: ExtractedLocalToolCall[]
  skipped: ExtractedLocalToolCall[]
} {
  const parsedNative: ExtractedLocalToolCall[] = rawToolCalls.map((tc) => {
    let args: Record<string, unknown> = {}
    try {
      const parsed = JSON.parse(tc.function.arguments || '{}')
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        args = parsed as Record<string, unknown>
      }
    } catch {
      args = {}
    }
    return { name: tc.function.name, arguments: args }
  })
  const { kept, skipped } = filterLocalStageToolCalls(parsedNative)
  if (skipped.length === 0) {
    return { toolCalls: rawToolCalls, kept, skipped }
  }
  const keptRefs = new Set(kept)
  const filtered = rawToolCalls.filter((_, idx) => keptRefs.has(parsedNative[idx]))
  return { toolCalls: filtered, kept, skipped }
}

async function runOpenAIChat(opts: RunChatOptions): Promise<RunChatResult> {
  const latestUserMessageForTools = getLatestUserMessage(opts.messages)
  // [hx-local-diet-critic-v6-0a-s2]
  const tools = getActiveToolDeclarations(opts).map((fn) =>
    opts.provider === 'local'
      ? buildCompactLocalToolSchema(fn, {
          lockStructure: Boolean(opts.lockStructure),
          hasActivePreset: Boolean(opts.currentPresetDocument),
          userPrompt: latestUserMessageForTools,
        })
      : {
          type: 'function' as const,
          function: {
            name: fn.name,
            description: fn.description,
            parameters: fn.parametersJsonSchema,
          },
        }
  )

  const lockStructureRules = opts.currentPresetDocument
    ? opts.lockStructure
      ? `\n\nLOCKED STRUCTURE MODE (lockStructure=true):\n1. Do NOT pass \`model\` in \`modify_helix_template\`. You MAY call \`search_rig_tone\` AT MOST ONCE—combine rig, tuning, and tempo BPM into that single query.\n2. Inspect existing \`flowIndex:blockKey\`, \`modelId\`, and \`enabled\` states from \`[Active Helix Stadium Native Preset Context]\` (double-check \`flowIndex\` \`0\` vs \`1\` and each exact \`blockKey\`—e.g. \`0:b14\` is Pitch Whammy while \`1:b14\` is CrissCross Delay; \`0:b13\` is Parametric EQ while \`1:b13\` is Optical Tremolo!). Call \`get_helix_model_params\` ONCE in a SINGLE batch for AT MOST 6 \`modelId\`s you actually plan to tune—NEVER split \`get_helix_model_params\` across two turns.\n3. ALWAYS set \`"enabled": true\` on any bypassed block required for the requested tone, AND explicitly set \`"enabled": false\` on inherited template FX that do not fit the target song (e.g., parked Wah, choppy Optical Tremolo, Rotary, or heavy echo Delay on dry blues/rock songs). Keep specialty blocks (Acoustic Sim, \`VIC_DelayPolySustain\` freeze/pad, FeedbackSim, Rotary) OFF unless specifically needed—never mistake \`VIC_DelayPolySustain\` for a standard echo delay (use \`HD2_DelayCrissCrossStereo\` on \`1:b14\` for echo repeats). For out-of-phase or pickup-voicing tones in locked mode, enable a bypassed EQ block (e.g. \`HX2_EQParametricStereo\`) rather than leaving an inherited Wah active. \`HD2_AmpGSG100\` (Grammatico GSG100) is a Dumble-inspired boutique clean/overdrive tube amp (NOT a modern high-gain metal head): use \`ODSwitch: false\` for warm vintage clean/edge-of-breakup blues/rock or \`ODSwitch: true\` for singing D-style lead sustain, keeping \`Master <= 0.55\`, and keep electric guitar cab \`LowCut >= 80 Hz\`. Use exact schema parameter names (e.g. \`Presence\`, \`ODSwitch\`, \`ODLevel\`, \`MidSwitch\`, \`Predelay\`, \`SyncSelect1\`, \`FeedbackA\`, \`BalanceA\`).\n4. Pitch/Whammy Rules: Never silently enable a pitch block unless asked, and NEVER suggest a Pitch/Whammy block (\`-24\`/\`+24\` semitones) to emulate out-of-phase pickups. When enabled, use whole-integer relative semitones (\`0\`=original pitch, \`-1\`=Eb, \`-2\`=D, \`+24\`=+2oct) with ONE of Heel/Toe anchored at \`0\` (only use symmetric \`-N\`/\`+N\` with \`0.5\` center if the user explicitly asks for a floating whammy bar). If \`[Clarification Resolved: ...]\` is present, call \`modify_helix_template\` IMMEDIATELY with both the chosen block AND all Turn-1 song/tempo/amp tweaks.\n5. Report ONLY the actual saved state from \`finalBlocks\`, \`skippedStructuralEdits\`, \`skippedUnrequestedSiblings\`, and \`droppedParams\`. Only mention locked-amp gain limitations when the user requested modern high-gain metal/djent exceeding a vintage/boutique amp's gain ceiling.\n6. Call \`modify_helix_template\` ONCE with ONLY the blocks changing (OMIT \`slotIndex\` except \`0\` or \`1\` on dual-cab blocks; pass \`tempo\` BPM when adapting to a song; you MAY tune split/join mix params like \`RouteTo\`, \`Frequency\`, \`Threshold\`, \`A Level\`/\`B Level\`, \`Level\`; NEVER edit \`input\`/\`output\` or bypass \`join\`, and ONLY set \`enabled: false\` on a \`split\` block when the user asks for a dry-only signal / turning off a time-based delay/reverb split path with no active non-time-based effects on that split branch).`
      : `\n\nUNLOCKED PRESET EDIT MODE (lockStructure=false — NOTHING IS LOCKED):\n1. Lock Structure is ALREADY UNCHECKED (\`lockStructure=false\`). Even when the user says "tweak" or "adapt", if the target artist/song uses a different amp family than the active preset's amp (e.g. Marshall JCM800 / Plexi / Mesa Rectifier vs. \`HD2_AmpGSG100\`), you MUST swap the amp block (e.g. \`b08\`) to the matching verified amp model.\n2. Follow this 4-step sequence: (a) optionally call \`search_rig_tone\` ONCE (combining rig, tuning, and BPM), (b) batch ALL \`search_helix_models\` calls into ONE turn using real-world gear keywords + \`category\` (e.g. \`{"query":"JCM800","category":"amp"}\`—NEVER search vendor prefixes like \`"Agoura_Amp"\`/\`"HD2_Amp"\` or models already in the preset), (c) call \`get_helix_model_params\` ONCE for up to 10 exact verified \`modelId\`s (including your new replacement amp), and (d) call \`modify_helix_template\` ONCE for ONLY the 1–6 changed blocks (OMIT \`slotIndex\` except \`0\` or \`1\` on dual-cab blocks; NEVER bypass existing EQ/reverb/anchor blocks unless explicitly asked, and keep \`P35_AppDSPJoin\` master \`Level: 0\` when setting \`A Level\`/\`B Level\`).\n3. CRITICAL FOR MODEL SWAPS: Include \`"model": "<exactVerifiedModelId>"\` inside that block's \`updates[]\` entry (e.g. \`{"flowIndex":0,"blockKey":"b08","model":"Agoura_AmpBrit2203MV","params":{...}}\`). Omitting \`"model"\` leaves the old model unchanged!\n4. IN-PLACE SPLIT / MERGE / PATH B EDITS: To add or remove a Split (\`P35_AppDSPSplitY\`, \`P35_AppDSPSplitAB\`, \`P35_AppDSPSplitXOver\`, \`P35_AppDSPSplitDyn\`), Merge (\`P35_AppDSPJoin\`), or parallel \`path: 1\` (Path B) FX block on the active preset without regenerating from scratch, pass \`insertBlocks\` WITH inline \`params\` on each new block (\`[{"flowIndex":0,"afterBlockKey":"b04","model":"P35_AppDSPSplitY"},{"flowIndex":0,"path":1,"position":5,"model":"HD2_DelayCrissCrossStereo","params":{"Mix":1.0,"Level":-4.5}},{"flowIndex":0,"beforeBlockKey":"b07","model":"P35_AppDSPJoin","params":{"B Level":-3}}]\`) and/or \`removeBlocks\` (\`[{"flowIndex":0,"blockKey":"b09"}]\`) inside \`modify_helix_template\`—NEVER leave \`insertBlocks[].params\` empty and put Path B \`Mix: 1.0\` onto an existing Path A serial block in \`updates[]\`.\n5. Keep pre-amp FX \`*Mono\` and post-dual-cab/post-stereo FX \`*Stereo\`. For Whammy pitch blocks, anchor one of Heel/Toe at \`0\` unless the user explicitly requested a symmetric floating whammy bar (\`-N\`/\`+N\` at \`0.5\` center). FORBIDDEN: NEVER claim any block is locked or tell the user to uncheck Lock Structure.`
    : ''

  const latestUserMessageForSetup = getLatestUserMessage(opts.messages)
  const preSeededPromptModelIds =
    opts.provider === 'local' && !opts.currentPresetDocument
      ? extractPromptVerifiedCatalogIds(latestUserMessageForSetup, opts.targetVersion)
      : []
  const hasPreSeededFastPath = preSeededPromptModelIds.length >= 8
  const isDenseLocalGrid =
    opts.provider === 'local' &&
    isLocalDenseGridRequest(latestUserMessageForSetup, preSeededPromptModelIds.length)
  const localPreSeededFastPathNote = hasPreSeededFastPath
    ? `\n\nFAST-PATH OVERRIDE (${preSeededPromptModelIds.length} VERIFIED CATALOG MODEL IDs ALREADY PROVIDED IN USER PROMPT): Every modelId named in the user prompt is ALREADY catalog-verified for Helix Stadium Native v${opts.targetVersion || getDefaultVersion()}. SKIP \`search_rig_tone\`, \`search_helix_models\`, \`list_helix_models\`, and \`get_helix_model_params\` completely—call \`generate_helix_preset\` IMMEDIATELY on Turn 1 using those exact modelIds and concise non-default \`params\` maps so the full JSON fits cleanly without truncation.`
    : ''
  // [hx-tone-lookup-qa-v5-7m]
  const isToneLookupOnly = isToneLookupOnlyRequest(latestUserMessageForSetup)
  const lookupDirectiveForOpenAi =
    isToneLookupOnly && !opts.systemInstruction.includes('[TONE LOOKUP / EFFECT & PARAMETER Q&A MODE')
      ? buildToneLookupSystemDirective(latestUserMessageForSetup, opts.targetVersion)
      : ''
  // [hx-artist-rig-seeds-v5-7l-s1]
  const matchedArtistSeed = !hasPreSeededFastPath
    ? matchArtistRigSeed(latestUserMessageForSetup, opts.targetVersion)
    : null
  const artistRigSeedNote =
    matchedArtistSeed && !opts.systemInstruction.includes('[VERIFIED ICONIC ARTIST RIG SEED')
      ? buildArtistRigSeedPromptDirective(matchedArtistSeed, {
          isLocal: opts.provider === 'local' && !isToneLookupOnly,
          lockStructure: !isToneLookupOnly && Boolean(opts.lockStructure && opts.currentPresetDocument),
          lockedPresetModels:
            !isToneLookupOnly && opts.lockStructure && opts.currentPresetDocument
              ? extractLockedPresetProcessingModels(opts.currentPresetDocument)
              : undefined,
        })
      : ''

  // [hx-tone-lookup-explainer-v5-9c]
  const localToneLookupExecutionRules =
    '\n\nIMPORTANT FOR LOCAL TONE-LOOKUP EXECUTION:\n' +
    '1. Do NOT attempt to generate or modify a preset—answer the user\'s block/effect/parameter question directly.\n' +
    // [hx-tone-lookup-snapshot-marker-v5-9c]
    '2. If a pre-verified catalog schema snapshot section is present above and no artist/song is asked, SKIP all tool calls and write a complete, accurate Markdown explanation covering EVERY listed parameter (including `Mix`, `Level`, and `Trails`), exact `min..max` bounds and units (`Hz`, `dB`, `s`, `0.0–1.0`), both `*Stereo` and `*Mono` variants when listed, and parameter/switch interactions—NEVER invent unlisted parameters.\n' +
    '3. Otherwise: ONLY call `search_rig_tone` ONCE when an artist, song, or album is named (SKIP `search_rig_tone` on pure Helix block questions), batch `search_helix_models` into ONE turn using short 1–2 word keywords + `category`, and call `get_helix_model_params` ONCE so every parameter name and `min`/`max` range is catalog-verified.\n' +
    '4. For artist/gear lookups, clearly list: (a) real-world hardware + control layout/settings, (b) exact Helix `modelId` or `"Nearest effect in Helix:"` if not modeled, and (c) approximate verified Helix parameter values.'

  // [hx-local-diet-critic-v6-0a-s2]
  const resolvedLocalMode: LocalPromptMode = isToneLookupOnly
    ? 'tone_lookup'
    : opts.currentPresetDocument
      ? opts.lockStructure
        ? 'locked_edit'
        : 'unlocked_edit'
      : 'fresh_generate'
  const effectiveLocalSystemInstruction =
    opts.provider === 'local'
      ? replaceFullSystemPromptForLocal(opts.systemInstruction, {
          mode: resolvedLocalMode,
          targetVersion: opts.targetVersion || getDefaultVersion(),
          userPrompt: latestUserMessageForSetup,
          isDenseGrid: isDenseLocalGrid,
          preSeededModelCount: preSeededPromptModelIds.length,
        })
      : opts.systemInstruction
  const usesLeanLocalProfile =
    opts.provider === 'local' && effectiveLocalSystemInstruction.includes('[LOCAL PROFILE:')

  const systemContent = isToneLookupOnly
    ? opts.provider === 'local'
      ? usesLeanLocalProfile
        ? `${effectiveLocalSystemInstruction}${lookupDirectiveForOpenAi}${artistRigSeedNote}`
        : `${effectiveLocalSystemInstruction}${lookupDirectiveForOpenAi}${localToneLookupExecutionRules}${artistRigSeedNote}`
      : `${opts.systemInstruction}${lookupDirectiveForOpenAi}${artistRigSeedNote}`
    : opts.provider === 'local'
      ? usesLeanLocalProfile
        ? `${effectiveLocalSystemInstruction}${localPreSeededFastPathNote}${artistRigSeedNote}`
        : `${effectiveLocalSystemInstruction}\n\nIMPORTANT FOR LOCAL EXECUTION:\n1. SKIP \`search_rig_tone\` completely whenever amps, pedals, cabs, or Path 1/2 Split/Merge routing are already specified—ONLY call \`search_rig_tone\` (at most 1 query combining rig + tuning + BPM) for artist, song, or album tone requests.\n2. Batch ALL \`search_helix_models\` calls into ONE turn using short 1–2 word core gear keywords + \`category\` (e.g. \`"Kinky"\`, \`"Minotaur"\`, \`"2203"\`, \`"Matchstick"\`, \`"Brit V30"\`, \`"Match G25"\`, \`"Trinity"\`, \`"CrissCross"\`, \`"DynPlate"\`). Include a \`cab\` (\`HD2_CabMicIr_*WithPan\`) whenever using an \`amp\`. All \`0..1\` knobs use decimals (\`0.65\`, not \`6.5\`). Keep Wah \`enabled: false\` unless active/cocked wah is requested, and set \`noiseGate: true\` ONLY on high-gain rigs (\`false\` on cleans/EBow/feedback). On single cabs ALWAYS keep \`Pan: 0.5\`, \`Delay: 0\`, \`Level: 0\`, \`LowCut: 80\` (guitar) — Haas \`Delay\` is ONLY for Dual Cab \`slotIndex: 1\`; on dual cabs keep \`slotIndex: 0\` Left (\`0.0\`, \`Delay: 0\`) and \`slotIndex: 1\` Right (\`1.0\`, \`Delay: 0.008–0.022\` s).\n3. Call \`get_helix_model_params\` ONCE for up to 10 \`modelIds\` you will actually use, swap, or tune. Every \`Split\` (\`P35_AppDSPSplit*\`) MUST include its downstream Path A (\`path: 0\`) and Path B (\`path: 1\`) blocks (e.g. both parallel amps — NEVER drop the second amp fetched in \`get_helix_model_params\`), \`P35_AppDSPJoin\` (\`type: "join"\`, \`path: 0\`) at the merge point, and post-merge Cab/FX inside the SAME flow—NEVER stop \`flows[0].blocks\` at a Split without its amps/cabs, and omit \`path1InputModelId\` whenever an internal \`Split\` feeds Path B. When a shared stereo Dual Cab is requested after \`P35_AppDSPJoin\`, represent it as a post-join cab block on \`path: 0\` using \`dualCabSlot\` (rather than stranding one single cab on \`path: 0\` and another alone on \`path: 1\`).\n4. In \`generate_helix_preset\`, \`flows\` MUST be a JSON array (NEVER a quoted string) of **1 or 2** flow objects (\`flows[0]\` = Path 1, \`flows[1]\` = Path 2; NEVER 3 or 4 flows). Keep all Path 1 pre-split FX, \`Split\`, \`path: 0\` (Path A) blocks, \`path: 1\` (Path B) blocks, \`P35_AppDSPJoin\` (\`Merge\`), and post-merge Cab/FX together inside \`flows[0].blocks\`; set \`outputModelId: "P35_OutputPath2A"\` on \`flows[0]\` and \`inputModelId: "C63_InputNone"\` on \`flows[1]\` when bridging Path 1 into Path 2, and NEVER place \`P35_Output*\` or \`C63_Output*\` inside \`blocks[]\`. Valid block \`type\` values are \`"amp"\`, \`"cab"\`, \`"fx"\`, \`"split"\`, \`"join"\`.\n5. CRITICAL: Emit EMPTY content (ZERO planning prose or bullet plans) on every tool-calling turn—only write your concise summary AFTER preset generation succeeds.${lockStructureRules}${localPreSeededFastPathNote}${artistRigSeedNote}`
      : `${opts.systemInstruction}${lockStructureRules}${artistRigSeedNote}`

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
  let localBlockedDiscoveryTurns = 0
  let localDiscoveryCalls = hasPreSeededFastPath ? 7 : 0
  const seenLocalDiscoveryKeys = new Set<string>()
  let localParamTurns = preSeededPromptModelIds.length >= 16 ? 2 : 0
  const seenLocalParamModelIds = new Set<string>(
    preSeededPromptModelIds.map((id) => id.toLowerCase())
  )
  let localModifySaves = 0
  let lastLocalSaveSignature = ''
  let stopLocalToolLoop = false
  // [hx-local-diet-critic-v6-0a-s2]
  let localCriticRepairAttempted = false
  let localLockedToolsSnapshot: typeof tools | null = null
  let clarificationRequested = false
  let pendingClarification: Record<string, unknown> | undefined
  let endedOnEmptyAssistantTurn = false
  // [hx-local-toolchoice-rescue]
  // [hx-local-save-tool-lock-v5-6d]
  let localTruncationRetried = false
  let localIncompletePresetRetried = false
  let localObjectToolChoiceSupported = true
  let localPenaltiesSupported = true
  let localForceSaveAfterLoop = false
  let lastLocalSentTools = tools
  const localLoopStartMs = Date.now()
  const localMaxWallMs = Math.max(60_000, Number(process.env.HX_LOCAL_MAX_WALL_MS || 480_000))

  for (let turn = 0; turn < maxTurns; turn++) {
    if (opts.provider === 'local' && turn > 0 && Date.now() - localLoopStartMs > localMaxWallMs) {
      console.warn(`[chat] local wall-clock budget exceeded (${Math.round((Date.now() - localLoopStartMs) / 1000)}s > ${Math.round(localMaxWallMs / 1000)}s); stopping loop`)
      break
    }
    const wasClarificationTurn = clarificationRequested
    const targetLocalSaveToolName = activePresetDoc
      ? 'modify_helix_template'
      : 'generate_helix_preset'
    const localLookupAnswerReady =
      opts.provider === 'local' &&
      isToneLookupOnly &&
      (localParamTurns >= 2 || localDiscoveryCalls >= 7 || turn >= 5)
    const localSaveBudgetReached =
      opts.provider === 'local' &&
      !isToneLookupOnly &&
      !clarificationRequested &&
      !generatedHsp &&
      tools.some((t) => t.function.name === targetLocalSaveToolName) &&
      ((localDiscoveryCalls >= 7 && (localParamTurns >= 2 || localBlockedDiscoveryTurns >= 1)) ||
        localParamTurns >= 2 ||
        localForceSaveAfterLoop ||
        (hasPreSeededFastPath && turn >= 1) ||
        turn >= maxTurns - 2)
    const forceLocalSaveToolChoice = localSaveBudgetReached && localObjectToolChoiceSupported
    const saveOnlyTools = tools.filter((t) => t.function.name === targetLocalSaveToolName)
    if (forceLocalSaveToolChoice) {
      console.log(
        `[local-budget-guard] turn=${turn} forcing tool_choice=${targetLocalSaveToolName} (discoveryCalls=${localDiscoveryCalls}, blockedDiscoveryTurns=${localBlockedDiscoveryTurns}, paramTurns=${localParamTurns}, preSeeded=${preSeededPromptModelIds.length})`
      )
    } else if (localSaveBudgetReached && !localObjectToolChoiceSupported && saveOnlyTools.length === 1) {
      console.log(
        `[local-budget-guard] turn=${turn} restricting tools[] to [${targetLocalSaveToolName}] (discoveryCalls=${localDiscoveryCalls}, blockedDiscoveryTurns=${localBlockedDiscoveryTurns}, paramTurns=${localParamTurns}, preSeeded=${preSeededPromptModelIds.length})`
      )
    }
    const localMaxTokens = isDenseLocalGrid
      ? 6144
      : isToneLookupOnly
        ? 4096
        : /qwen[\s_-]*3|qwq|deepseek-r1/i.test(opts.model)
          ? 2560
          : opts.lockStructure && activePresetDoc
            ? 1024
            : 2048
    const buildLocalOrOpenAiPayload = (allowObjectChoice: boolean): Record<string, unknown> => {
      const restrictToSaveTool =
        localSaveBudgetReached && !allowObjectChoice && saveOnlyTools.length === 1
      if (restrictToSaveTool && !localLockedToolsSnapshot) {
        localLockedToolsSnapshot = saveOnlyTools
      }
      const effectiveTools = localLockedToolsSnapshot ?? (restrictToSaveTool ? saveOnlyTools : tools)
      if (opts.provider === 'local') {
        lastLocalSentTools = effectiveTools
      }
      return {
        model: opts.model,
        ...(clarificationRequested || localLookupAnswerReady
          ? opts.provider === 'local'
            ? { tools: effectiveTools, stop: ['<tool_call>'] }
            : { tools: effectiveTools, tool_choice: 'none' }
          : forceLocalSaveToolChoice && allowObjectChoice
            ? {
                tools: effectiveTools,
                tool_choice: {
                  type: 'function',
                  function: { name: targetLocalSaveToolName },
                },
              }
            : { tools: effectiveTools }),
        ...(opts.provider === 'local'
          ? {
              temperature: 0.3,
              max_tokens: localMaxTokens,
              ...(localPenaltiesSupported
                ? {
                    presence_penalty: 0.4,
                    frequency_penalty: isDenseLocalGrid ? 0.05 : 0.15,
                  }
                : {}),
            }
          : {}),
        messages: conversation,
      }
    }

    let res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${opts.apiKey}`,
      },
      body: JSON.stringify(buildLocalOrOpenAiPayload(localObjectToolChoiceSupported)),
      signal: AbortSignal.timeout(opts.provider === 'local' ? 180_000 : 90_000),
    })

    if (
      !res.ok &&
      opts.provider === 'local' &&
      res.status === 400 &&
      (forceLocalSaveToolChoice || localPenaltiesSupported)
    ) {
      const firstErrBody = await res.text()
      const rejectedToolChoice =
        forceLocalSaveToolChoice &&
        /tool_choice|unsupported|invalid|does not support|string|expected/i.test(firstErrBody)
      const rejectedPenalties =
        localPenaltiesSupported &&
        /presence_penalty|frequency_penalty|repeat_penalty/i.test(firstErrBody)
      if (rejectedToolChoice || rejectedPenalties) {
        if (rejectedToolChoice) {
          console.warn(
            `[local-budget-guard] LM Studio rejected named tool_choice (${res.status}); disabling named tool_choice, restricting tools[] to [${targetLocalSaveToolName}], and retrying turn=${turn} cleanly.`
          )
          localObjectToolChoiceSupported = false
        }
        if (rejectedPenalties) {
          console.warn(
            `[local-budget-guard] LM Studio rejected sampling penalties (${res.status}); disabling presence/frequency penalties and retrying turn=${turn} cleanly.`
          )
          localPenaltiesSupported = false
        }
        res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${opts.apiKey}`,
          },
          body: JSON.stringify(
            buildLocalOrOpenAiPayload(rejectedToolChoice ? false : localObjectToolChoiceSupported)
          ),
          signal: AbortSignal.timeout(180_000),
        })
      } else {
        if (
          firstErrBody.toLowerCase().includes('does not support tools') ||
          firstErrBody.toLowerCase().includes('tool')
        ) {
          throw new Error(
            `Local model "${opts.model}" does not support tool calling (${res.status}). Select a tool-calling model such as Qwen 2.5/3 or Llama 3.1+ and ensure context length is at least 16k.`
          )
        }
        throw new Error(`Local LLM API error (${res.status}): ${firstErrBody}`)
      }
    }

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
      let { calls, cleanedProse } = extractFallbackLocalToolCalls(msg.content)
      if (calls.length === 0 && !generatedHsp) {
        const cleanedNoThinkForJson = stripLocalReasoningTags(msg.content).trim()
        const fenceMatch = cleanedNoThinkForJson.match(/```(?:json)?\s*([\s\S]*?)```/i)
        const jsonCandidate = (fenceMatch ? fenceMatch[1] : cleanedNoThinkForJson).trim()
        if (jsonCandidate.startsWith('{') && jsonCandidate.endsWith('}')) {
          try {
            const parsedObj = JSON.parse(jsonCandidate) as Record<string, unknown>
            if (Array.isArray(parsedObj.flows)) {
              calls = [{ name: 'generate_helix_preset', arguments: parsedObj }]
              cleanedProse = ''
            } else if (
              Array.isArray(parsedObj.updates) ||
              Array.isArray(parsedObj.insertBlocks) ||
              Array.isArray(parsedObj.removeBlocks)
            ) {
              calls = [{ name: 'modify_helix_template', arguments: parsedObj }]
              cleanedProse = ''
            }
          } catch {
            // Fall through to prose handling
          }
        }
      }
      if (calls.length > 0) {
        const { kept, skipped } = filterLocalStageToolCalls(calls)
        console.log(`[local-tool-fallback] turn=${turn} tools=${kept.map((c) => c.name).join(',')}`)
        if (skipped.length > 0) {
          console.log(
            `[local-tool-stage] kept=${kept.map((c) => c.name).join(',')} skipped=${skipped.map((c) => c.name).join(',')}`
          )
        }
        // [hx-bugfix-audit-v5-7w]
        finalText = ''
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
      } else {
        const cleanedNoThink = stripLocalReasoningTags(msg.content)
        finalText = cleanedNoThink
      }
    } else {
      // [hx-bugfix-audit-v5-7w]
      const rawNativeContent = typeof msg.content === 'string' ? msg.content : ''
      const cleanedNativeContent =
        opts.provider === 'local'
          ? stripLocalReasoningTags(rawNativeContent)
          : rawNativeContent.trim()
      if (opts.provider === 'local' && toolCalls.length > 0) {
        const stageFiltered = filterStageAndDedupNativeToolCalls(toolCalls)
        if (stageFiltered.skipped.length > 0) {
          console.log(
            `[local-tool-stage] kept=${stageFiltered.kept.map((c) => c.name).join(',')} skipped=${stageFiltered.skipped.map((c) => c.name).join(',')}`
          )
          toolCalls = stageFiltered.toolCalls
        }
        assistantMsgForHistory = {
          ...(msg as unknown as Record<string, unknown>),
          content: cleanedNativeContent || null,
          tool_calls: toolCalls,
        }
        finalText = ''
      } else if (toolCalls.length === 0 && cleanedNativeContent) {
        finalText = cleanedNativeContent
      }
    }

    if (wasClarificationTurn) {
      if (!msg.content || !msg.content.trim()) {
        endedOnEmptyAssistantTurn = true
      }
      break
    }

    if (toolCalls.length === 0) {
      const rawAssistantText = typeof msg.content === 'string' ? msg.content : ''
      const isLengthTruncated = data.choices?.[0]?.finish_reason === 'length'
      const isRepetitionLoop =
        opts.provider === 'local' && hasLocalRepetitionLoop(rawAssistantText)
      const isStalledPlanningProse =
        opts.provider === 'local' &&
        !clarificationRequested &&
        (localParamTurns > 0 || localDiscoveryCalls > 0) &&
        /\b(?:signal chain plan|let me generate|now i will generate|let's try:\s*path|path 1a\s*=|path 2a\s*=)\b/i.test(
          rawAssistantText
        )
      if (
        opts.provider === 'local' &&
        !generatedHsp &&
        !isToneLookupOnly &&
        !localTruncationRetried &&
        (isLengthTruncated || isRepetitionLoop || isStalledPlanningProse)
      ) {
        localTruncationRetried = true
        localForceSaveAfterLoop = true
        finalText = ''
        console.warn(
          `[local-anti-loop] turn=${turn} detected ${isRepetitionLoop ? 'repetition loop' : isLengthTruncated ? 'length truncation' : 'stalled planning prose'} without tool call; locking save tool and retrying cleanly.`
        )
        conversation.push({
          role: 'user',
          content: activePresetDoc
            ? 'STOP writing planning prose or repeating options. Call modify_helix_template IMMEDIATELY with ONLY the 1-6 blocks you are changing (OMIT slotIndex except 0 or 1 on dual-cab blocks, and emit ZERO preceding prose).'
            : 'STOP writing planning prose or debating serial vs parallel routing. Pick ONE clean single-path serial chain on Path 1A (unless parallel or W/D/W was explicitly requested) and call generate_helix_preset IMMEDIATELY with flows as a real JSON array of 1 or 2 flow objects and ZERO preceding text.',
        })
        continue
      }
      if (
        opts.provider === 'local' &&
        isToneLookupOnly &&
        !localTruncationRetried &&
        localParamTurns === 0 &&
        localDiscoveryCalls === 0 &&
        !systemContent.includes('[PRE-VERIFIED HELIX CATALOG SCHEMA SNAPSHOT —') &&
        tools.some((t) => t.function.name === 'get_helix_model_params')
      ) {
        localTruncationRetried = true
        finalText = ''
        console.log(
          `[local-lookup-grounding] turn=${turn} local model skipped catalog lookup without pre-verified schema; requesting read-only catalog inspection.`
        )
        conversation.push({
          role: 'user',
          content:
            'Before writing your answer, call search_helix_models and get_helix_model_params (and search_rig_tone ONLY if an artist or song is named) so every Helix modelId, parameter name, and min/max range is catalog-verified. Emit ZERO prose on this tool-calling turn.',
        })
        continue
      }
      if (!msg.content || !msg.content.trim()) {
        endedOnEmptyAssistantTurn = true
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
      if (localDiscoveryCalls >= 7) {
        localBlockedDiscoveryTurns++
      }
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
        const maxLocalWebSearches =
          !isToneLookupOnly && opts.lockStructure && opts.currentPresetDocument ? 1 : 2
        // [hx-artist-rig-seeds-v5-7l-s1]
        if (
          !isToneLookupOnly &&
          matchedArtistSeed &&
          !matchedArtistSeed.hasExtraSongOrEraDetail &&
          String(opts.webSearchMode ?? 'auto') === 'auto'
        ) {
          output = {
            text: `Verified offline rig seed already loaded for ${matchedArtistSeed.artist.name}: Amp=${matchedArtistSeed.resolvedAmp}, Cab=${matchedArtistSeed.resolvedCab}, PreFX=[${matchedArtistSeed.resolvedPreFx.map((f) => f.model).join(', ')}], PostFX=[${matchedArtistSeed.resolvedPostFx.map((f) => f.model).join(', ')}]. Proceed immediately to get_helix_model_params and preset generation.`,
            sources: [],
          }
        } else if (
          !isToneLookupOnly &&
          !opts.currentPresetDocument &&
          shouldSkipLocalRigWebSearch(latestUserMessage)
        ) {
          output = {
            text: 'Explicit gear models and multi-path Split/Merge routing are already specified in the user prompt—skip web search and call search_helix_models directly with short 1-2 word gear keywords + category.',
            sources: [],
          }
        } else if (localWebSearchCalls >= maxLocalWebSearches) {
          output = {
            text: isToneLookupOnly
              ? 'Web search limit reached (2 queries). Proceed immediately to search_helix_models / get_helix_model_params and answer the user directly without generating a preset.'
              : opts.lockStructure && opts.currentPresetDocument
                ? 'Web search limit reached for locked mode (1 query). Proceed immediately to get_helix_model_params for existing preset blocks and modify_helix_template.'
                : 'Web search limit reached (2 queries). Proceed immediately to search_helix_models and preset generation using the rig findings already gathered.',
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
          // [hx-locked-solo2-e2e-v5-9h-s3]
          if (
            opts.lockStructure &&
            activePresetDoc &&
            !isToneLookupOnly &&
            output &&
            typeof output === 'object' &&
            !Array.isArray(output)
          ) {
            const outRec = output as Record<string, unknown>
            const lockedSearchFooter =
              '[LOCKED WEB SEARCH COMPLETE (1/1 query used — DO NOT call search_rig_tone again): Infer standard song tuning if not stated above, batch get_helix_model_params ONCE for up to 6 existing preset models, then call modify_helix_template.]'
            if (typeof outRec.text === 'string') {
              outRec.text = `${outRec.text.trimEnd()}\n${lockedSearchFooter}`
            } else if (typeof outRec.note === 'string') {
              outRec.note = `${outRec.note.trimEnd()}\n${lockedSearchFooter}`
              outRec.text = outRec.note
            } else {
              outRec.text = lockedSearchFooter
            }
          }
        }
      } else if (
        opts.provider === 'local' &&
        isDiscoveryCall &&
        (localDiscoveryCalls >= 7 ||
          seenLocalDiscoveryKeys.has(`${tc.function.name}:${JSON.stringify(args).toLowerCase()}`))
      ) {
        const dupKey = `${tc.function.name}:${JSON.stringify(args).toLowerCase()}`
        const isDuplicateSearch = seenLocalDiscoveryKeys.has(dupKey)
        output = {
          note: isDuplicateSearch
            ? 'Duplicate model search already executed above—reuse those results and proceed immediately to get_helix_model_params and modify_helix_template / generate_helix_preset.'
            : 'Model search budget reached (7 searches). STOP calling search_helix_models/list_helix_models—call get_helix_model_params (if needed) and execute modify_helix_template or generate_helix_preset immediately using the verified models already found.',
          models: [],
        }
      } else if (opts.provider === 'local' && tc.function.name === 'get_helix_model_params') {
        const requestedIds = normalizeRequestedParamModelIds(args.modelIds)
        const unseenIds = requestedIds.filter(
          (id) => !seenLocalParamModelIds.has(id.toLowerCase())
        )
        const alreadySeenIds = requestedIds.filter((id) =>
          seenLocalParamModelIds.has(id.toLowerCase())
        )
        if (unseenIds.length === 0 || localParamTurns >= 2) {
          output = {
            ...(alreadySeenIds.length > 0 ? { alreadyFetchedModelIds: alreadySeenIds } : {}),
            note:
              unseenIds.length === 0
                ? 'All requested model parameter schemas were already returned earlier in this chat. STOP calling get_helix_model_params and execute modify_helix_template or generate_helix_preset immediately.'
                : 'Parameter inspection turn limit reached (2 turns). STOP calling get_helix_model_params and execute modify_helix_template or generate_helix_preset immediately using the schemas already returned.',
          }
        } else {
          localParamTurns++
          const batchIds = unseenIds.slice(0, 10)
          output = await executeHelixTool(
            tc.function.name,
            { modelIds: batchIds },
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
          for (const id of batchIds) {
            seenLocalParamModelIds.add(id.toLowerCase())
            const entry = output[id]
            if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
              const resolvedId = (entry as { resolvedModelId?: unknown }).resolvedModelId
              if (typeof resolvedId === 'string' && resolvedId.trim()) {
                seenLocalParamModelIds.add(resolvedId.trim().toLowerCase())
              }
            }
          }
          if (alreadySeenIds.length > 0) {
            output = {
              ...output,
              skippedAlreadyFetched: alreadySeenIds,
            }
          }
          if (localParamTurns >= 2) {
            output = {
              ...output,
              budgetNotice:
                'Parameter schema budget reached (2 turns)—STOP calling get_helix_model_params and execute modify_helix_template or generate_helix_preset immediately.',
            }
          }
        }
      } else {
        if (opts.provider === 'local' && isDiscoveryCall) {
          localDiscoveryCalls++
          seenLocalDiscoveryKeys.add(`${tc.function.name}:${JSON.stringify(args).toLowerCase()}`)
        }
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
          finalText = ''
          stopLocalToolLoop = true
        } else {
          let blockedIncompleteSaveError: string | undefined
          if (
            opts.provider === 'local' &&
            tc.function.name === 'generate_helix_preset' &&
            !localIncompletePresetRetried
          ) {
            const candFlows = Array.isArray(args.flows)
              ? args.flows
              : (parseLenientJsonArray(args.flows) ?? extractBalancedJsonArray(args.flows))
            if (Array.isArray(candFlows) && candFlows.length > 0) {
              const allCandBlocks = candFlows.flatMap((fl) =>
                fl && typeof fl === 'object' && Array.isArray((fl as { blocks?: unknown }).blocks)
                  ? ((fl as { blocks: Array<Record<string, unknown>> }).blocks ?? [])
                  : []
              )
              const hasAnyAmp = allCandBlocks.some((b) => {
                const mid = String(b?.modelId ?? '')
                return (
                  b?.type === 'amp' ||
                  getModel(mid)?.category === 'amp' ||
                  /(?:^|_)(?:amp|preamp)/i.test(mid)
                )
              })
              const hasAcousticSim = allCandBlocks.some((b) =>
                /AcousGtrSim/i.test(String(b?.modelId ?? ''))
              )
              const explicitNoAmpOrDirectAcoustic =
                hasAcousticSim ||
                /\b(?:no\s+amp(?:s|lifier)?|without\s+(?:an?\s+)?amp|amp[-\s]*less|acoustic\s+sim)\b/i.test(
                  latestUserMessage
                )
              const inspectedAmps = [...seenLocalParamModelIds]
                .map((id) => resolveCatalogModelId(id) ?? id)
                .filter((id) => getModel(id)?.category === 'amp')
              const promptWantsAmp =
                !explicitNoAmpOrDirectAcoustic &&
                /\b(?:amp(?:s|lifier)?|jcm\s*800|2203|matchless|dc[-\s]*30|plexi|rectifier|fender|vox|ac30|5150)\b/i.test(
                  latestUserMessage
                )
              const f0Blocks =
                candFlows[0] &&
                typeof candFlows[0] === 'object' &&
                Array.isArray((candFlows[0] as { blocks?: unknown }).blocks)
                  ? ((candFlows[0] as { blocks: Array<Record<string, unknown>> }).blocks ?? [])
                  : []
              const lastF0Blk = f0Blocks[f0Blocks.length - 1]
              const f0EndsAtDanglingSplit =
                args.topology !== 'wdw' &&
                Boolean(lastF0Blk) &&
                (lastF0Blk?.type === 'split' ||
                  /split/i.test(String(lastF0Blk?.modelId ?? ''))) &&
                !f0Blocks.some(
                  (b) => b?.path === 1 || b?.type === 'join' || /join/i.test(String(b?.modelId ?? ''))
                )
              if (
                (!hasAnyAmp && !explicitNoAmpOrDirectAcoustic && (inspectedAmps.length > 0 || promptWantsAmp)) ||
                (f0EndsAtDanglingSplit && /\b(?:merge|join)\b/i.test(latestUserMessage))
              ) {
                localIncompletePresetRetried = true
                blockedIncompleteSaveError = `Incomplete preset rejected: flows[0] stopped before placing the requested parallel/amp stage${inspectedAmps.length > 0 ? ` (inspected amps missing: ${inspectedAmps.join(', ')})` : ''}. Re-call generate_helix_preset immediately with ALL Path 1 blocks (pre-split FX, Split, Path A Amp [path: 0], Path B Amp [path: 1], P35_AppDSPJoin, and Dual Cab) inside flows[0].blocks PLUS flows[1].blocks, and omit path1InputModelId when using a Split.`
              }
            }
          }
          if (
            opts.provider === 'local' &&
            tc.function.name === 'generate_helix_preset' &&
            args &&
            typeof args === 'object'
          ) {
            const argsRec = args as Record<string, unknown>
            if (!Array.isArray(argsRec.flows)) {
              const recoveredFlows =
                parseLenientJsonArray(argsRec.flows) ?? extractBalancedJsonArray(argsRec.flows)
              if (Array.isArray(recoveredFlows)) {
                argsRec.flows = recoveredFlows
              }
            }
            // [hx-local-fresh-params-v6-0c] Hoist misplaced C63_Input*/Output* out of blocks[] & normalize FX types before Stage 3
            sanitizeLocalGeneratePresetArgs(argsRec)
            compileDeterministicAdvancedSplits(argsRec, latestUserMessage, {
              targetVersion: opts.targetVersion,
              inspectedModelIds: Array.from(seenLocalParamModelIds),
            })
          }
          if (
            !blockedIncompleteSaveError &&
            opts.provider === 'local' &&
            tc.function.name === 'generate_helix_preset' &&
            !localIncompletePresetRetried &&
            args &&
            typeof args === 'object'
          ) {
            const advSplitInvariantError = validateAdvancedSplitSaveInvariants(
              args as Record<string, unknown>,
              latestUserMessage
            )
            if (advSplitInvariantError) {
              localIncompletePresetRetried = true
              blockedIncompleteSaveError = advSplitInvariantError
            }
          }
          if (blockedIncompleteSaveError) {
            output = { ok: false, error: blockedIncompleteSaveError }
          } else {
            output = await executeHelixTool(
              tc.function.name,
              args,
              {
                ...opts,
                currentPresetDocument: activePresetDoc,
                latestUserMessage,
                messages: opts.messages,
                inspectedModelIds: Array.from(seenLocalParamModelIds),
              },
              collectedSources,
              (hsp) => {
                generatedHsp = hsp
                if (hsp.document) activePresetDoc = hsp.document
              }
            )
            recordInspectedModelIds(seenLocalParamModelIds, tc.function.name, args, output)
          }
          if (opts.provider === 'local' && isSaveTool && output && output.ok === true) {
            lastLocalSaveSignature = saveSignature
            localModifySaves++
            finalText = ''
            // [hx-local-diet-critic-v6-0a-s2] 1-turn warm-KV-cache Critic / Auto-Repair pass
            const criticReport =
              !localCriticRepairAttempted &&
              !localLockedToolsSnapshot &&
              !isToneLookupOnly &&
              !clarificationRequested &&
              opts.enableLocalCriticRepair !== false &&
              generatedHsp &&
              turn < maxTurns - 2
                ? evaluateLocalSaveCritic({
                    hsp: generatedHsp,
                    toolName: tc.function.name,
                    toolOutput: output,
                    userPrompt: latestUserMessage,
                    lockStructure: Boolean(opts.lockStructure && opts.currentPresetDocument),
                    toolInput: args,
                    isDenseGrid: isDenseLocalGrid || hasPreSeededFastPath,
                  })
                : null
            if (criticReport?.needsRepair) {
              localCriticRepairAttempted = true
              console.log(
                `[local-critic-repair] turn=${turn} score=${criticReport.sonicLintScore}/100 (${criticReport.sonicLintGrade}) issues=${criticReport.issues.length} -> requesting 1-turn auto-repair`
              )
              output = {
                ...output,
                autoRepairCritic: {
                  required: true,
                  sonicLintScore: criticReport.sonicLintScore,
                  sonicLintGrade: criticReport.sonicLintGrade,
                  issues: criticReport.issues,
                  instruction: criticReport.repairInstruction,
                },
              }
              stopLocalToolLoop = false
            } else {
              stopLocalToolLoop = true
            }
          }
          if (opts.provider === 'local' && isDiscoveryCall && localDiscoveryCalls >= 6) {
            output = {
              ...output,
              budgetNotice:
                'Discovery budget nearly full (6/7 searches used)—batch any remaining model lookups into get_helix_model_params and call modify_helix_template / generate_helix_preset next.',
            }
          }
        }
      }
      if (output && output.needsClarification === true) {
        clarificationRequested = true
        pendingClarification = output
      }
      const toolPayloadForModel =
        opts.provider === 'local' && output && output.needsClarification === true
          ? output.lockedTopologyBlocked === true
            ? {
                status: 'BLOCKED_BY_LOCKED_STRUCTURE',
                needsClarification: true,
                lockedTopologyBlocked: true,
                currentTopology: output.currentTopology,
                instruction: `${String(output.instruction ?? '')} CRITICAL: Do NOT emit <tool_call>. Reply directly in plain text explaining that converting ${String(output.currentTopology ?? 'this preset')} to a 2-flow, 3-bus Wet/Dry/Wet topology requires unchecking Lock Structure.`,
              }
            : {
                status: 'PAUSED_FOR_USER_CLARIFICATION',
                needsClarification: true,
                category: output.category,
                candidates: output.candidates,
                instruction: `${String(output.instruction ?? '')} CRITICAL: Do NOT emit <tool_call>. Reply directly in plain text asking the user to choose one of the listed candidates (include each candidate's exact blockKey and modelId), and briefly note song tuning or locked-amp limits if relevant.`,
              }
          : output
      conversation.push({
        role: 'tool',
        tool_call_id: tc.id,
        content: JSON.stringify(toolPayloadForModel),
      })
    }

    if (stopLocalToolLoop) {
      break
    }
  }

  if (!finalText.trim() && pendingClarification) {
    finalText = formatDeterministicClarificationMessage(pendingClarification)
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
                  ((b.type !== 'split' && b.type !== 'join') ||
                    Boolean(generatedHsp?.summary.topology?.isWdwFamily) ||
                    generatedHsp?.summary.topology?.kind === 'parallel_split_join' ||
                    generatedHsp?.summary.topology?.kind === 'parallel_dual_output')
              )
              .map(
                (b) =>
                  `Path ${f.flowIndex + 1}${b.path === 0 ? 'A' : 'B'} (${f.flowIndex}:${b.blockKey}, ${b.type}): ${formatBlockSlotsForLocal(
                    b,
                    true
                  )} [${b.enabled ? 'ENABLED' : 'BYPASSED'}]`
              )
          )
          .join('\n')
      : ''

    const savedTopoLine = generatedHsp?.summary.topology
      ? `Topology: ${generatedHsp.summary.topology.shortBadge} (${generatedHsp.summary.topology.description})\n`
      : ''
    const savedUsageNotes = generatedHsp
      ? buildPerformanceUsageNotes(generatedHsp.summary, latestUserMessage, {
          isFreshGenerate: !opts.currentPresetDocument,
        })
      : []
    const savedUsageSection =
      savedUsageNotes.length > 0
        ? `\nPerformance/Triggering Notes (MUST include clearly in your summary):\n${savedUsageNotes.map((n) => `- ${n}`).join('\n')}`
        : ''
    const summaryPrompt = generatedHsp
      ? `Provide a concise summary (under 240 words) of the actual saved preset "${generatedHsp.summary.name}" (${generatedHsp.summary.tempo} BPM). CRITICAL: Describe ONLY the exact topology, models, parameter tags, and ENABLED/BYPASSED states listed below—do NOT claim any parameter was skipped if it appears in the tags below, and do NOT claim any model was swapped unless it appears in this list:\n${savedTopoLine}${savedBlocksGroundTruth}${savedUsageSection}`
      : 'Summarize what you found so far and note clearly that preset generation did not complete within the turn limit.'

    // For local Qwen/LM Studio: keep `tools` in the request body and wrap the prompt in
    // `<tool_response>...</tool_response>` so Qwen's Jinja template preserves `ns.last_query_index`
    // and keeps 100% of the multi-turn KV prefix cache warm (~3s prefill instead of ~80s), while
    // `stop: ['<tool_call>']` prevents emitting another tool call.
    const summaryUserContent =
      opts.provider === 'local'
        ? `<tool_response>\n[FINAL SUMMARY TASK — DO NOT CALL TOOLS]: ${summaryPrompt}\n</tool_response>`
        : summaryPrompt

    const summaryMessages: Array<Record<string, unknown>> = conversation.map((m) => ({ ...m }))
    const lastConversationMsg = summaryMessages[summaryMessages.length - 1]
    if (
      opts.provider === 'local' &&
      lastConversationMsg &&
      lastConversationMsg.role === 'tool' &&
      !endedOnEmptyAssistantTurn
    ) {
      // Append directive inside the un-prefilled `role: 'tool'` turn so MLX never sees two
      // consecutive `<|im_start|>user` turns and preserves 100% warm KV-cache prefill (~1-2s).
      lastConversationMsg.content = `${String(lastConversationMsg.content ?? '')}\n\n[FINAL SUMMARY TASK — DO NOT CALL TOOLS]: ${summaryPrompt}`
    } else {
      if (
        opts.provider === 'local' &&
        lastConversationMsg &&
        lastConversationMsg.role === 'tool' &&
        endedOnEmptyAssistantTurn
      ) {
        // Maintain strict user(tool) -> assistant -> user(<tool_response>) alternation
        summaryMessages.push({ role: 'assistant', content: '' })
      }
      summaryMessages.push({
        role: 'user',
        content: summaryUserContent,
      })
    }

    const skipLocalLlmSummary =
      opts.provider === 'local' &&
      /^(?:1|true|yes|on)$/i.test(String(process.env.HX_LOCAL_FAST_SUMMARY ?? ''))
    if (!skipLocalLlmSummary) try {
      const summaryRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${opts.apiKey}`,
        },
        body: JSON.stringify({
          model: opts.model,
          ...(opts.provider === 'local'
            ? {
                tools: lastLocalSentTools,
                stop: ['<tool_call>'],
                max_tokens: /qwen[\s_-]*3|qwq|deepseek-r1/i.test(opts.model) ? 1800 : 900,
                ...(localPenaltiesSupported
                  ? {
                      presence_penalty: 0.35,
                      frequency_penalty: 0.15,
                    }
                  : {}),
              }
            : { tools, tool_choice: 'none' }),
          messages: summaryMessages,
        }),
        signal: AbortSignal.timeout(opts.provider === 'local' ? 120_000 : 60_000),
      })
      if (summaryRes.ok) {
        const summaryData = (await summaryRes.json()) as {
          choices?: Array<{
            finish_reason?: string | null
            message?: { content?: string | null }
          }>
        }
        const rawSummaryContent = summaryData.choices?.[0]?.message?.content?.trim() ?? ''
        let summaryContent =
          opts.provider === 'local'
            ? stripLocalReasoningTags(rawSummaryContent)
            : rawSummaryContent
        if (
          summaryContent &&
          summaryData.choices?.[0]?.finish_reason === 'length' &&
          !/[.!?)`\]]$/.test(summaryContent)
        ) {
          const lastBoundary = Math.max(
            summaryContent.lastIndexOf('.\n'),
            summaryContent.lastIndexOf('. '),
            summaryContent.lastIndexOf('\n')
          )
          if (lastBoundary > summaryContent.length * 0.5) {
            summaryContent = summaryContent
              .slice(0, lastBoundary + (summaryContent[lastBoundary] === '.' ? 1 : 0))
              .trim()
          }
        }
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
    message: sanitizeUnlockedSummaryText(finalText, opts.lockStructure),
    ...(generatedHsp ? { hsp: generatedHsp } : {}),
    ...(collectedSources.length > 0 ? { sources: collectedSources } : {}),
  }
}

export async function dispatchSingleProviderChat(opts: RunChatOptions): Promise<RunChatResult> {
  if (opts.provider === 'anthropic') return runAnthropicChat(opts)
  if (opts.provider === 'openai' || opts.provider === 'local') return runOpenAIChat(opts)
  return runGeminiChat(opts)
}
