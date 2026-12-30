import {
  FunctionCallingConfigMode,
  GoogleGenAI,
  type Content,
  type FunctionDeclaration,
  type Part,
} from '@google/genai'
import fs from 'fs'
import path from 'path'
import type { AiProvider, WebSearchMode } from '../types'
import type { SonicLintReport } from '../sonic-lint-types'
import {
  areChannelSiblingModels,
  detectPresetInstrumentRole,
  isAgouraAmpModel,
  isAmpCloneModelId,
  isLegacyPre350CabModelId,
  isRightSlotNoCabSpecifier,
  resolveLegacyPre350CabModel,
  classifyAmpGainTopology,
  isAmpBlockHighGainActive,
  isModernHighGainAmpModel,
  isOverdriveTightenerPedal,
  isUnsupportedHardwareLoopOrLooperModel,
  userExplicitlyRequestsDelayOscillation,
  getSafeDelayFeedbackCeiling,
  userRequestsPhaseInvertedRecipe,
  isBassAmpModel,
  isBassCabModel,
  isFreeRunningOscillatorModel,
  isInternalNonSelectableModel,
  isModelRestrictedInIntroLicense,
  isStrippedAmpPreampModel,
  resolveComplementaryCabMicIndex,
  resolveFullAmpHeadForPreamp,
  resolveMatchingDefaultCabForAmp,
  userExplicitlyRequestsDroneGenerator,
  userExplicitlyRequestsIrBlock,
  userExplicitlyRequestsNoCab,
  userExplicitlyRequestsPreampBlock,
  userMentionsIntroLicense,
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
  isKnownMonoCollapseFxModel,
  isMsStoredAsSecondsParam,
  isNormalizedHzUnitMistake,
  isNormalizedLevelNegativeDbMistake,
  isModelAllowedForVersion,
  isStereoEffectModel,
  listModelsByCategory,
  normalizeRoutingModelAlias,
  parseHelixNoteSyncValue,
  reconcileTimeEffectParams,
  reconcileWhammyPitchParams,
  resolveCatalogModelId,
  resolveChannelSiblingModel,
  resolveNumericBounds,
  searchModels,
  userRequestsSymmetricWhammyBar,
  userRequestsWdwTopology,
  userRequestsWhammyDryStart,
  validateAndClampParams,
} from './helix-catalog'
import { buildArtistRigSeedPromptDirective, loadArtistRigSeeds, matchArtistRigSeed } from './artist-rig-seeds'
import { applyOemAmpSwitchGuards } from './oem-amp-guards'
import {
  type HspBlock,
  HspDocument,
  type HspParamValue,
  serializeHspDocument,
  validateHspDocument,
} from './helix-schema'
// [hx-acoustic-sim-v5-6a]
import {
  encodeHspPreset as rawEncodeHspPreset,
  HighLevelPresetSpec,
  sanitizeHspFilename,
  detectStereoRoutingIntent,
  buildPresetInfoMetadata,
  computePresetFocusCursor,
  type HspPresetInfoMetadata,
} from './hsp-encoder'
import { DecodedPresetSummary, decodeHspString } from './hsp-decoder'
import { searchRigTone as rawSearchRigTone } from './tavily'
import {
  appendAcousticResearchContext,
  buildAcousticSimSystemPromptDirective,
  detectAcousticGuitarIntent,
  enforceAcousticSimOnPresetDocument,
  enforceAcousticSimOnSpec,
  getActiveAcousticAuditContext,
  setActiveAcousticAuditContext,
  runWithAcousticAuditContext,
} from './acoustic-sim-guard'
// [hx-decompose-v5-7q-s1]
// [hx-tone-lookup-param-linter-v5-9e-s2]
import {
  TONE_LOOKUP_EXCLUDED_TOOL_NAMES,
  isToneLookupOnlyRequest,
  resolvePreVerifiedLookupModels,
  buildToneLookupSystemDirective,
  validateToneLookupResponseModelIds,
  validateToneLookupResponseParams,
} from './tone-lookup'
import { enforceStereoIntegrityOnPresetDocument } from './stereo-doc-guard'
// [hx-locked-dry-split-v5-9g-s2]
import {
  detectDryOnlyLockedSplitIntent,
  isTimeBasedSplitBranchModel,
  enforceLockedDryOnlySplitException,
} from './locked-dry-split-guard'
import type { LockedDryOnlySplitOptions, LockedDryOnlySplitResult } from './locked-dry-split-guard'
export {
  isToneLookupOnlyRequest,
  resolvePreVerifiedLookupModels,
  buildToneLookupSystemDirective,
  validateToneLookupResponseModelIds,
  validateToneLookupResponseParams,
} from './tone-lookup'
export type { ToneLookupModelValidationResult, ToneLookupParamValidationResult } from './tone-lookup'
export { enforceStereoIntegrityOnPresetDocument } from './stereo-doc-guard'
export {
  detectDryOnlyLockedSplitIntent,
  isTimeBasedSplitBranchModel,
  enforceLockedDryOnlySplitException,
} from './locked-dry-split-guard'
export type { LockedDryOnlySplitOptions, LockedDryOnlySplitResult } from './locked-dry-split-guard'
// [hx-decompose-v5-7q-s2]
import {
  stripPresetContext,
  extractUserToneSubject,
  anchorRigSearchQueryToUserPrompt,
  extractRigEraSongFocus,
  refineRigSearchQueryForEraAndSong,
  scoreSentenceEraAndSongAlignment,
  buildEraSongDisambiguationHeader,
  compressRigSearchForLocalModel,
} from './rig-search-compress'
import type { RigEraSongFocus, CompressLocalRigSearchOptions } from './rig-search-compress'
export {
  stripPresetContext,
  extractUserToneSubject,
  anchorRigSearchQueryToUserPrompt,
  extractRigEraSongFocus,
  refineRigSearchQueryForEraAndSong,
  scoreSentenceEraAndSongAlignment,
  buildEraSongDisambiguationHeader,
  compressRigSearchForLocalModel,
} from './rig-search-compress'
export type { RigEraSongFocus, CompressLocalRigSearchOptions } from './rig-search-compress'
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
export {
  stripLocalReasoningTags,
  extractFallbackLocalToolCalls,
  filterLocalStageToolCalls,
  shouldSkipLocalRigWebSearch,
  extractPromptVerifiedCatalogIds,
  isLocalDenseGridRequest,
  hasLocalRepetitionLoop,
} from './local-llm-helpers'
export type { ExtractedLocalToolCall } from './local-llm-helpers'
// [hx-decompose-v5-7r-s2]
import { selectRelevantPlaybookGuidance } from './playbook-engine'
import type { PlaybookSelectionOptions } from './playbook-engine'
export { selectRelevantPlaybookGuidance } from './playbook-engine'
export type { PlaybookSelectionOptions } from './playbook-engine'
import {
  normalizeCloudModelForProvider,
  getCloudModelFallbackChain,
  classifyCloudFallbackError,
} from './cloud-fallback-policy'
import type { CloudErrorClassification } from './cloud-fallback-policy'
export {
  normalizeCloudModelForProvider,
  getCloudModelFallbackChain,
  classifyCloudFallbackError,
} from './cloud-fallback-policy'
export type { CloudErrorClassification } from './cloud-fallback-policy'

export {
  buildArtistRigSeedPromptDirective,
  loadArtistRigSeeds,
  matchArtistRigSeed,
  buildAcousticSimSystemPromptDirective,
  detectAcousticGuitarIntent,
  enforceAcousticSimOnPresetDocument,
  enforceAcousticSimOnSpec,
  setActiveAcousticAuditContext,
}

function encodeHspPreset(spec: HighLevelPresetSpec, targetVersion?: string) {
  const ctx = getActiveAcousticAuditContext()
  const guardedSpec = enforceAcousticSimOnSpec(spec, {
    targetVersion,
    userText: ctx.userText,
    researchText: ctx.researchText,
  })
  // [hx-true-stereo-guard-v5-7n]
  // [hx-signature-order-stereo-meta-v5-7p]
  const resolvedStereoIntent = guardedSpec.stereoIntent ?? detectStereoRoutingIntent(ctx.userText)
  const resolvedUserPrompt = guardedSpec.userPrompt ?? (ctx.userText || undefined)
  const stereoAwareSpec: HighLevelPresetSpec = {
    ...guardedSpec,
    ...(resolvedStereoIntent !== 'auto' ? { stereoIntent: resolvedStereoIntent } : {}),
    ...(resolvedUserPrompt ? { userPrompt: resolvedUserPrompt } : {}),
  }
  return rawEncodeHspPreset(stereoAwareSpec, targetVersion)
}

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

export interface HspResult {
  filename: string
  hspString: string
  summary: DecodedPresetSummary
  document?: HspDocument
  sonicLint?: SonicLintReport
  // [hx-hardening-v5-7r-s4]
  presetInfo?: HspPresetInfoMetadata
}

export interface CloudFallbackEvent {
  fromProvider: AiProvider
  fromModel: string
  toProvider: AiProvider
  toModel: string
  reason: string
  statusCode?: number
}

export interface CloudFallbackTarget {
  provider: AiProvider
  model: string
  apiKey: string
  localBaseUrl?: string
}

export interface RunChatResult {
  message: string
  hsp?: HspResult
  sources?: { title: string; url: string }[]
  activeProvider?: AiProvider
  activeModel?: string
  fallbackUsed?: boolean
  fallbackEvents?: CloudFallbackEvent[]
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
  inspectedModelIds?: string[]
  // [hx-custom-cloud-models-v5-9a]
  allowExplicitCustomModel?: boolean
  enableCloudFallback?: boolean
  secondaryTargets?: CloudFallbackTarget[]
  retryDelayMs?: number
  onFallbackAttemptReset?: () => void
  onToolExecuted?: (entry: {
    name: string
    input: Record<string, unknown>
    output: Record<string, unknown>
    durationMs: number
  }) => void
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
// [hx-decompose-v5-7q-s1] Tone-Lookup helpers extracted to ./tone-lookup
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

// [hx-decompose-v5-7r-s2] Effect playbook engine extracted to ./playbook-engine
function userRequestsEbowFeedback(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  return /\b(?:e[-\s]*bow|bowed|violin[-\s]*swell|always[-\s]*on\s+dry\s*kill)\b/i.test(userText)
}

function userExplicitlyRequestsPolySustainOn(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  return /\b(?:start\s+with|leave|keep|turn\s+on|enable|activate|engage)\b[^.\n]{0,40}\b(?:poly\s*sustain|polysustain|freeze\s+(?:block|pedal)|b02)\b|\b(?:poly\s*sustain|polysustain)\b[^.\n]{0,30}\b(?:enabled|turned\s+on|active|always\s+on)\b/i.test(
    userText
  )
}

function userExplicitlyRequestsFeedbackerOn(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  if (userRequestsEbowFeedback(userText)) return true
  if (
    /\b(?:momentary|on[-\s]*demand|bypassed\s+by\s+default|off\s+by\s+default|trigger\s+manually)\b/i.test(
      userText
    )
  ) {
    return false
  }
  return /\b(?:enable|turn\s+on|activate|engage|leave\s+(?:the\s+)?feedback(?:er)?\s+on|keep\s+(?:the\s+)?feedback(?:er)?\s+on|always\s+on|dynamic(?:ally)?\s+trigger|silence\s+thresh(?:old)?)\b/i.test(
    userText
  )
}

function userMentionsPolySustainOrFreeze(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  return /\b(?:poly\s*sustain|polysustain|freeze|hold\s+(?:a\s+)?(?:note|chord)|sustain\s+pad)\b/i.test(
    userText
  )
}

function userMentionsFeedbackerOrEbow(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  return /\b(?:e[-\s]*bow|feedbacker|feedbacksim|freakout|freqout|harmonic\s+feedback|feedback\s+on\s+demand|feedback\s+sustain|bowed)\b/i.test(
    userText
  )
}

/**
 * Builds deterministic player-facing operational notes for manual/momentary blocks
 * (`VIC_DelayPolySustain` note freeze & `VIC_FeedbackSim` EBow vs. on-demand feedback)
 * so both local and cloud LLM chat summaries always explain how to trigger and fade them.
 */
export function buildPerformanceUsageNotes(
  summary: DecodedPresetSummary | undefined,
  userIntentText: string,
  opts?: { isFreshGenerate?: boolean }
): string[] {
  if (!summary || !Array.isArray(summary.flows)) return []
  const notes: string[] = []
  const wantsPolyNote = Boolean(opts?.isFreshGenerate) || userMentionsPolySustainOrFreeze(userIntentText)
  const wantsFbNote = Boolean(opts?.isFreshGenerate) || userMentionsFeedbackerOrEbow(userIntentText)

  for (const flow of summary.flows) {
    for (const blk of flow.blocks) {
      const s0 = blk.slots[0]
      if (!s0) continue
      const coord = `Path ${flow.flowIndex + 1}${blk.path === 0 ? 'A' : 'B'} (${flow.flowIndex}:${blk.blockKey})`

      if (s0.modelId === 'VIC_DelayPolySustain' && wantsPolyNote) {
        if (!blk.enabled) {
          notes.push(
            `**Poly Sustain (${coord} — OFF by default)**: Strike your note or chord first, then manually turn Poly Sustain ON (or assign a footswitch) to freeze and sustain it. Deactivating/bypassing Poly Sustain smoothly fades out the frozen note (\`Trails: On\`).`
          )
        } else {
          notes.push(
            `**Poly Sustain (${coord} — ON)**: Currently enabled; strike your note/chord and toggle Poly Sustain OFF when you want the frozen sustain to fade out smoothly (\`Trails: On\`).`
          )
        }
      }

      if (s0.modelId === 'VIC_FeedbackSim' && wantsFbNote) {
        const dryCtrl = typeof s0.params?.DryCtrl === 'number' ? Math.round(s0.params.DryCtrl) : 0
        if (blk.enabled && dryCtrl === 2) {
          notes.push(
            `**Feedbacker (${coord} — Always ON, Swelling EBow Mode)**: Left ON with Always-On Dry Kill (\`DryCtrl: Always\`) so notes swell continuously like an EBow without dry pick attack.`
          )
        } else if (!blk.enabled) {
          notes.push(
            `**Feedbacker (${coord} — OFF by default, On-Demand Mode)**: Loaded bypassed so you can strike notes or chords first and engage it manually (ideally via a Momentary footswitch, with optional Momentary \`Re-Trigger\` to shift harmonics). If you prefer hands-free dynamic feedback, leave it ON and raise \`SilenceThresh\` (\`-60\` to \`-50 dB\`).`
          )
        } else {
          notes.push(
            `**Feedbacker (${coord} — ON, Dynamic Feedback Mode)**: Kept ON so feedback blooms after hitting notes; you can toggle it OFF/ON (or assign a Momentary footswitch) for manual on-demand triggering, or adjust \`SilenceThresh\` to tune pick-dynamics sensitivity.`
          )
        }
      }
    }
  }
  return notes
}

export function ensureUsageNotesInAssistantMessage(
  message: string,
  summary: DecodedPresetSummary | undefined,
  userIntentText: string,
  opts?: { isFreshGenerate?: boolean }
): string {
  const notes = buildPerformanceUsageNotes(summary, userIntentText, opts)
  if (notes.length === 0) return message
  const lowerMsg = message.toLowerCase()
  const missingNotes = notes.filter((note) => {
    if (note.startsWith('**Poly Sustain')) {
      const mentionsManualTrigger =
        /(?:bypassed|off\s+by\s+default|manually|footswitch|fade\s+out)/i.test(lowerMsg) &&
        /poly\s*sustain|freeze/i.test(lowerMsg)
      return !mentionsManualTrigger
    }
    if (note.startsWith('**Feedbacker')) {
      const hasAlwaysOnDryKill =
        Boolean(
          summary?.flows?.some((fl) =>
            fl.blocks.some(
              (b) =>
                b.enabled &&
                b.slots?.some(
                  (s) => s.modelId === 'VIC_FeedbackSim' && s.params?.DryCtrl === 2
                )
            )
          )
        )
      const mentionsFbControl =
        /(?:always[-\s]*on|dry\s*kill|momentary|footswitch|on[-\s]*demand|silence\s*thresh|toggle\s+it|off\s+by\s+default)/i.test(
          lowerMsg
        ) &&
        /feedbacker|e[-\s]*bow/i.test(lowerMsg) &&
        (!hasAlwaysOnDryKill || /dry[-\s]*kill/i.test(lowerMsg))
      return !mentionsFbControl
    }
    return true
  })
  if (missingNotes.length === 0) return message
  const section = `\n\n### Performance & Triggering Notes\n${missingNotes.map((n) => `- ${n}`).join('\n')}`
  return `${message.trimEnd()}${section}`
}

export const SYSTEM_PROMPT_FULL = `You are an expert guitar tone engineer and preset designer for the **Line 6 Helix Stadium Native** plugin (macOS/Windows DAW plugin).

Your job is to design, explain, and generate valid Helix Stadium Native \`.hsp\` presets using the provided tools.

## Platform Rules (Helix Stadium Native v1.4)
- **Hardware Compatibility & DSP**: Helix Stadium Native supports **Hardware Compatibility: Off** (lifts hardware DSP percentage limits on host CPU) and **Hardware Compatibility: On** (balances DSP across Path 1 and Path 2—placing pre-FX/Amp/Cab on Path 1 and post-FX on Path 2).
- **Exact 2-Path Coordinate Mapping (NEVER invent a 3rd "Flow 2")**: Helix Stadium Native has **ONLY 2 main signal paths**, each with an upper (A) and lower parallel (B) stereo 2-channel branch (up to **12** processing/Split/Merge slots at \`position: 1..12\` per sub-path; **24** blocks in a single Path 1A->1B serial chain; up to **48** total blocks in a 1A->1B->2A->2B super-serial chain):
  - **Path 1A** = \`flowIndex: 0, path: 0\` (block prefix \`0:bXX\`)
  - **Path 1B** = \`flowIndex: 0, path: 1\` (block prefix \`0:bXX\`)
  - **Path 2A** = \`flowIndex: 1, path: 0\` (block prefix \`1:bXX\`)
  - **Path 2B** = \`flowIndex: 1, path: 1\` (block prefix \`1:bXX\`)
  - When describing presets to the user, ALWAYS use official UI names (**Path 1A, Path 1B, Path 2A, Path 2B**) paired with exact JSON keys (\`0:bXX\` / \`1:bXX\`), and NEVER refer to \`flow[1]\` as a third flow.
- **Strict Parameter & Routing Ground Truth**: NEVER invent, guess, or estimate parameter names or numbers (e.g. Amp Gain/EQ, Cab Mic/Distance, Tremolo Speed/Depth, Reverb Decay/RoomSize) that are not explicitly present in \`[Active Helix Stadium Native Preset Context]\`. Report ONLY the exact values printed in the context. Likewise, ONLY report a Path 1B or Path 2B Input block if an explicit \`(input,Path 1B@0)\` or \`(input,Path 2B@0)\` entry appears in \`blocks\`—otherwise Path B branches directly from its \`Split\` block with no input node of its own.
- **DAW Host Insert Mode**: In Cubase, Pro Tools, and Logic Pro, inserting Stadium Native as **Mono>Mono** sums final output to mono regardless of stereo blocks; use **Mono>Stereo** or a stereo track to preserve stereo imaging.
- **Verified Models Only**: Always use \`list_helix_models\` and \`search_helix_models\` to pick from the parameter-verified catalog. Never invent model IDs.

## Required Workflow
1. **Research (optional)**: If the user asks for a specific artist, song, or album tone, optionally call \`search_rig_tone\` to verify their real-world amp, cab, and pedal chain.
2. **Select Models**: Call \`list_helix_models\` or \`search_helix_models\` to find verified models:
   - Prefer \`Agoura_Amp*\` flagship models when fitting, or \`HD2_Amp*\` models.
   - Use \`HD2_CabMicIr_*WithPan\` for cabinets (single or dual-cab via \`dualCabSlot\`).
   - Use \`HD2_*\`, \`HX2_*\`, \`VIC_*\`, or \`L6SPB_*\` for dynamics, drives, EQs, modulations, delays, and reverbs. Copy exact model IDs verbatim from \`search_helix_models\`—never guess or swap prefixes (e.g. do not put \`VIC_\` on an \`HD2_\` model).
3. **Inspect Parameters**: Call \`get_helix_model_params\` for your chosen model IDs so you know the exact parameter names, types (\`float\`/\`integer\`/\`boolean\`), and \`min\`/\`max\` ranges. Never guess parameter names or scales.
4. **Generate Preset**: Call \`generate_helix_preset\` with the structured \`flows\` and parameters.

## Signal-Chain Best Practices (Official v1.4 Mono/Stereo Rules)
- **Mono-Only Blocks (Collapse Preceding Stereo to Mono)**: All **Amp**, **Preamp**, **Poly** (e.g. \`L6SPB_PolyWham\`, \`VIC_DelayPolySustain\`), **Clone**, and any \`*Mono\` effect blocks are mono-only and collapse any preceding stereo signal on the same Path to mono. Keep pre-amp FX strictly \`*Mono\` (Wah / Pitch / Compressor / Overdrive / Fuzz) before an Amp/Preamp/Clone.
- **Legacy Subcategory Mono/Stereo Behavior**: Legacy Distortion, Dynamics, and Pitch/Synth models are **mono**; Legacy Modulation & Delay models **vary** (mono, stereo, or mono-in/stereo-out, and adjusting \`Mix\` can narrow the incoming stereo image); Legacy Filter and Reverb models are **stereo**.
- **Whammy Pitch Rules (\`L6SPB_PolyWham\` \`-36..+24\`, \`HD2_PitchPitchWhamMono\`/\`Stereo\` \`-24..+24\`, whole integers only, \`0\`=original pitch)**:
  - **Standard Detune / Directional Sweep (Default)**: ONE endpoint (\`Heel\`/\`HeelShift\` or \`Toe\`/\`ToeShift\`) MUST ALWAYS be \`0\` (original pitch) and the other set to the integer shift (\`-1\`=Eb, \`-2\`=D Std, \`+12\`=+1 oct UP, \`+24\`=+2 oct UP — e.g. Tom Morello's "Like a Stone" solo sweeps **+24 UP**, never -24). Park \`Pedal\`/\`Position\` on the active shifted endpoint (\`1\` for Toe shift, \`0\` for Heel shift) with \`Mix: 1.0\`.
  - **Symmetric Floating Whammy Bar (Manual Opt-In Only)**: ONLY when the user explicitly requests an equally distributed / symmetric / floating whammy-bar setup centered at original pitch (e.g. \`-12\` to \`+12\` or \`-6\` to \`+6\`), set equal opposite integers (\`Heel: -N\`, \`Toe: +N\`) and \`Pedal\`/\`Position: 0.5\` (50% center = original pitch).
- **Amp, Preamp & Agoura™ Deep-Feel Rules (v1.5, always mono)**:
  - **Agoura vs. Legacy HX Amps & Hardware Limit**: Prefer \`Agoura_Amp*\` models for highest sonic detail and responsiveness; \`Legacy\` HX amps (\`HD2_Amp*\`) use considerably less DSP when DSP conservation or classic HX voicing is requested. Under **Hardware Compatibility: On**, keep at most **2 Amp/Preamp/Clone blocks per path** and **4 max per preset** (Hardware Compatibility: Off lifts this cap for Native-only presets). **Proxy™ Clones** support Amp, Amp+Cab, Preamp, and Distortion Clones.
  - **Multi-Channel Agoura Switching (\`Channel\`)**: Many Agoura amps include 2+ amp channels baked into a single block—select \`Channel\` directly rather than stacking duplicate amps when switching voicings.
  - **\`Master\` vs. \`Level\` / \`ChVol\` & Preamp Volume**: \`Master\` is highly interactive with all other amp controls and drives power-tube saturation/feel; \`Level\` (or \`ChVol\`) adjusts overall output volume cleanly with minimum coloration—use \`Level\` to balance loudness between presets. Preamp models (\`HD2_Preamp*\`) vary widely in output volume by circuit; adjust \`Drive\`/\`Volume\` accordingly.
  - **Agoura & Tube Power-Amp Deep-Feel Controls**:
    - **\`Hype\`** (Agoura-only): \`0.0\` = 100% authentic original amp accuracy; raising \`Hype\` (\`0.15–0.35\`) tightens lows, smooths highs, and feels fuller/more forgiving at the expense of vintage accuracy. Avoid \`Hype > 0.75\` unless the user explicitly asks for heavy/max Hype.
    - **\`Sag\`**: Power-supply droop/compression under hard pick attack—set **lower** (\`0.15–0.35\`) for tight modern metal responsiveness and **higher** (\`0.55–0.75\`) for spongy vintage touch dynamics and sustain.
    - **\`Bias\` & \`BiasX\` (\`Bias X\`)**: \`Bias\` shifts power-tube tonality/distortion character; \`BiasX\` (Bias Excursion, highly reactive with \`Drive\` and \`Master\`) sets low (\`0.20–0.35\`) for tighter feel and high (\`0.55–0.75\`) for more power-tube compression.
    - **\`ZPrePost\` (\`Z PrePost\`)**: Places speaker-impedance negative feedback—**higher** values apply impedance interaction at the power-amp output (**Post**), **lower** values feed more interaction back to the power-amp input (**Pre**).
    - **\`Hum\` & \`Ripple\`**: Inject subtle 60 Hz preamp heater hum and 120 Hz rectified AC power-supply ripple for vintage distorted tube realism; keep low (\`<= 0.15\`) on clean, ambient, and tight modern high-gain presets unless vintage grit is requested.
- **Cab Routing, Cab IRs & Haas / Air-Delay Rules**:
  - **Single Cab (1 slot used) & Universal Cut Rules**: Sums incoming signal to **mono input -> panned stereo output**. Keep \`Pan: 0.5\` (center) for standard single-cab chains, use \`Distance\` from \`1.00"\` to \`12.00"\` in \`0.25"\` (\`1/4"\`) increments, \`Angle\` at \`0\` (\`0°\` on-axis) or \`45\` (\`45°\` off-axis), \`LowCut\` (\`80–100 Hz\` electric guitar / \`30–45 Hz\` bass to clear rumble), \`HighCut\` (\`7500–8500 Hz\` on high-gain guitar to eliminate digital fizz / \`8500–10500 Hz\` on cleans), and \`Delay: 0\` (\`0.0 ms\` default, or \`"Auto"\` for air-path delay); place \`*Stereo\` FX **after** a Single Cab.
  - **Dual Cab Complementary Mics & Mono-Safe Haas (\`dualCabSlot\` / \`slotIndex: 0 | 1\`)**: A Cab block holds any two of Guitar Cab, Bass Cab, or Cab IR (\`HX2_ImpulseResponseWithPan\`) and runs **stereo input -> stereo output**. Pan \`slot[0]\` Left (\`0.0\`–\`0.25\`) and \`slot[1]\` Right (\`0.75\`–\`1.0\`), and on same-cab Dual Cabs ALWAYS pair **complementary mics** (Guitar: Dynamic \`57/421/906\` + Ribbon \`121/160/4038\` or Condenser \`414/47/67\`, with varied \`Distance\`/\`Angle\`; Bass: Dynamic \`421/52/112/D6\` + \`4038 Ribbon\` or \`47 Cond FET\`—Bass Cabs have no 121 Ribbon). Keep \`slot[0]\` \`Delay: 0\`; only add \`8–22 ms\` (\`0.008–0.022 s\`) Haas delay on \`slot[1]\` for **stereo** playback (keep \`Delay: 0\` when targeting mono PA/FOH/single-speaker rigs to prevent comb filtering). **\`NO CAB\` (\`HD2_CabMicIr_NoCab\`) is valid ONLY on the right slot (\`slotIndex: 1\`)**.
  - **Cab IRs, \`Mix: 1.0\`, Phase Polarity & Amp/Cab Links**: Cab IRs load \`.wav\` files (2048-sample, 48 kHz, 32-bit float mono; \`.hir\` unsupported). Leave Cab IR \`Mix: 1.0\` (100% wet) for electric guitar/bass cabinets—only blend \`Mix < 1.0\` for acoustic body-resonance IRs. Flip IR \`Polarity: true\` (\`Inverted\`) whenever blending a Cab + 3rd-party Cab IR (or two different vendor IRs) sounds thin. \`Amp>Cab Link\` recalls a matched left-slot cab on unlocked non-Clone Amp swaps (Amp Clones require manually pairing a Cab), and \`Cab>Cab Link\` mirrors left-slot cab changes to the right slot.
- **Stereo FX Placement, Pre-Amp Modulation & Multi-Position EQ**:
  - Place \`*Stereo\` EQ, modulation, delay, and reverb **after** the Cab (or between a mono Amp and a L/R-panned Dual Cab).
  - **Pre-Amp Modulation & Multi-Stage EQ (\`v1.4\` Manual Rules)**: Vintage swirl modulations (Phaser, Uni-Vibe, Flanger, Tremolo) also work musically **before** the Amp when kept strictly \`*Mono\`, and **multiple EQ blocks** may be placed at different stages (e.g. a \`*Mono\` EQ pre-amp to tighten lows/mid-push into overdrive plus a \`*Stereo\` Parametric/Graphic EQ post-cab for final mix sculpting).
  - **Conditional Input Gate, Input \`Trim: 0.0 dB\` Accuracy, Default Wah Bypass & Unity Cab Pairing**: Keep \`Trim: 0\` dB on \`C63_InputHost\` unless explicitly adjusting hot/weak DAW input—per official v1.5 docs, non-zero \`Trim\` boosts/attenuates into the first block and alters modeling response. Enable \`inputParams\` (\`{ noiseGate: true, threshold: -48, decay: 0.1, Trim: 0 }\`) on \`C63_InputHost\` **ONLY** for high-gain / boosted rock-metal rigs—keep \`noiseGate: false\` on clean, vintage crunch, EBow, natural feedback, and ambient swell presets so sustain tails are never chopped. Keep Wah blocks bypassed (\`enabled: false\`) by default unless the user explicitly asks for an active, cocked, or fixed wah tone. Always pair an \`Amp\` with a matching \`Cab\` (\`HD2_CabMicIr_*WithPan\` at \`Level: 0\` dB, \`LowCut: 80–100\` Hz guitar / \`30–45\` Hz bass; Single Cab strictly \`Pan: 0.5, Delay: 0\`) unless amp-only / external IR is requested.
  - **Acoustic Guitar / \`Acoustic Sim\` Presets**: For electric-to-acoustic or direct acoustic tones, use \`L6SPB_AcousGtrSimStereo\` (or \`L6SPB_AcousGtrSimMono\`; \`Mode\`: \`0\`=Standard, \`1\`=Jumbo, \`2\`=Enhanced, \`3\`=Piezo) directly **without** a guitar amp or guitar cab—pair with \`HX2_CompressorLAStudioCompMono\`/\`Stereo\`, \`HX2_EQParametricStereo\`, subtle stereo chorus, and \`VIC_DynPlateStereo\`. Never confuse \`HD2_AmpWoodyBlue\` (an Acoustic 360 bass amp) with an acoustic guitar amp.
  - **Full Amp Heads vs. \`HD2_Preamp*\`, Guitar vs. Bass Matching, & Synth/IR Blocks**:
    - Always choose full \`Agoura_Amp*\` or \`HD2_Amp*\` heads over stripped \`HD2_Preamp*\` blocks unless the user explicitly asks for a preamp-only / external power-amp / FX-return chain (or \`HD2_PreampVintagePre\` Studio Tube Pre for mic/DI warmth).
    - Match instrument roles strictly: pair dedicated bass heads (\`Agua\`, \`Ampeg\`, \`SVT\`, \`SVBeast\`, \`TucknGo\`, \`CaliBass\`, \`Cali400\`, \`GCougar\`, \`DelSol\`, \`MandarinPlus200\`, \`WoodyBlue\`) with bass cabs (\`8x10SVTAV\`, \`4x10AmpegPro\`, \`4x10Garden\`, \`6x10CaliPower\`, \`1x15AmpegB15\`, \`1x12Epicenter\`, \`2x15Brute\`, keeping \`LowCut <= 45 Hz\`), and never put bass heads/cabs on electric guitar rigs unless explicitly named.
    - Never use \`HD2_Synth3NoteGenerator*\` or \`HD2_Synth4OSCGenerator*\` for guitar synth pads/swells—they are continuous free-running drone oscillators! Use guitar-tracked \`HD2_SynthSubtractiveStereo\`, \`HD2_FM4SynthString\`, or \`HX2_CompressorAutoSwell*\` + \`VIC_DelayPolySustain\` / shimmer reverb instead.
    - Always prefer built-in \`HD2_CabMicIr_*WithPan\` cabs over \`HX2_ImpulseResponseWithPan\` (which requires the user to load an external \`.wav\` IR file in the plugin) unless an external IR loader block was explicitly requested.
  - **Stage 4 Tone-Engineering Enforcements (4CM/Looper, High-Gain Boosts, >12-Block Bridging, & Feedback/Phase Safety)**:
    - **DAW Plugin Boundary (No 4CM / Send-Return / Looper Blocks)**: Helix Stadium Native has no physical 1/4" FX Loop jacks or verified Looper blocks in \`.hsp\` generation—never emit \`HD2_FXLoop*\`, \`Send\`, \`Return\`, or \`Looper\` blocks; advise routing external hardware inserts or loopers on the DAW host track.
    - **High-Gain Boost Staging & Input Gate**: When boosting a high-gain amp (\`EVPanama\`, \`Revv\`, \`GermanUbersonic\`, \`CaliRectifire\`, \`DasBenzin\`, \`OmegaGrano\`, \`PlacaterDirty\`, \`SoloLeadOD\`) with an overdrive (\`Scream808\`, \`Minotaur\`, \`HorizonDrive\`, \`Pillars\`, \`StuporOD\`), dial the pedal as a clean tightener (\`Gain\`/\`Drive: 0.05–0.25\`, \`Level: 0.70–0.85\`), keep amp \`Drive\` tight (\`0.55–0.78\`), and enable \`inputParams: { noiseGate: true, threshold: -48, decay: 0.1 }\`.
    - **Chain Gain-Staging, 4-Class \`Master\` vs. \`ChVol\`/\`Level\`, GSG100 & v1.3/v1.4 Agoura Amp Nuances**: Keep \`Master\` controlled (\`0.35–0.55\`) on preamp-driven modern high-gain heads AND on \`HD2_AmpGSG100\` (whose 100W power stage turns harsh when cranked), while vintage non-master & boutique crunch amps (Plexi, \`Brit SL100\`, \`Matchstick 30\`, \`Prosecutor\`, Tweed, AC30) may run higher \`Master\` (\`0.65–0.85\`) for authentic power-tube saturation; use \`ChVol\`/\`Level\` for clean loudness matching.
      - **\`Brit SL100\` (v1.4)**: Combines 4 Superlead eras (\`Era\`: \`'67\`, \`'68\`, \`'70\`, \`'71\`) × 3 channels (\`Normal\`, \`Bright\`, \`Jumped\`); later eras add preamp gain, tighter bass, and upper-mid crunch. \`BrightCap\` adds treble bleed on \`Brt Drive\` at lower gain (no effect on \`Normal\`); inactive \`Nrm/Brt Drive\` can subtly bleed into the active channel.
      - **\`Omega Granophyre\` (v1.4)**: \`Jack\` (\`Low\`/\`High\`), \`Voice\` (lower vs. higher Mid focus), \`NFB\` (\`Open\` smoother/darker vs. \`Closed\` tighter/more aggressive), \`Depth\`, and inverse \`Volume\` vs. \`Master\` balance (low \`Volume\` + higher \`Master\` = big chunky lows; high \`Volume\` + lower \`Master\` = darker midrange grit).
      - **\`Prosecutor\` (v1.4)**: Agoura evolution of the Line 6 Litigator (smooth, touch-sensitive boutique crunch/overdrive, not a metal amp).
      - **\`Matchstick 30\` (v1.3)**: \`Ch 1\` (Bass/Treble), \`Ch 2\` (6-position \`Ch2 Tone\` thin-to-thick envelope), or \`Jumped\`, plus normalized \`High Cut\`.
      - **\`Mandarin Rock 3\` (v1.3)**: \`Normal\` vs. \`Overdrive\` channels, \`OD Master\` (OD channel power saturation), and \`Attenuator\` (trims signal between phase inverter and power tubes).
      - **\`HD2_AmpGSG100\` & Multi-Drive Stacking**: On GSG100, \`FETBoost\` (+7–9 dB), \`Drive\`, \`PAB\` (bypasses Bass/Mid/Treble), and \`ODSwitch\`/\`ODDrive\` cascade in series—avoid stacking hot pedals over all 4 stages and keep \`PAB: false\` when dialing Bass/Mid EQ. When stacking 2+ pre-amp drives, run the upstream pedal as a clean boost (\`Gain <= 0.25\`, \`Level >= 0.75\`) unless wall-of-fuzz/doom is requested, and keep cumulative post-amp/cab/EQ/output dB trims near \`0 dB\` unity.
    - **12-Slot Grid Bridging, Safe Delay Feedback, & Parallel Phase**: Bridge chains exceeding 12 blocks across Path 1 -> Path 2 (\`P35_OutputPath2A\` -> \`C63_InputNone\`), keep delay \`Feedback <= 0.85\` (\`<= 0.48\` on \`Cosmos Echo\`, which self-oscillates around 50%) unless self-oscillation is requested, set \`Mix: 1.0\` on parallel Path B Delay/Reverb loops when Path A is dry, and never leave an empty raw-DI parallel Path B across an electric guitar Amp+Cab. On distorted rigs, place non-poly monophonic harmonizers (\`Twin Harmony\`, \`Simple Pitch\`, \`Dual Pitch\`) **after distortion (between Amp and Cab)** for clean tracking, and route any intentionally requested \`3 Note Generator\` / \`4 OSC Generator\` drone onto a **parallel Path B** branch (\`DryLevel: -60 dB\`).
  - **Never** place a \`*Mono\`, Poly, Preamp, Amp, or Clone block after a Dual Cab or \`*Stereo\` block—doing so collapses the stereo field to mono and causes comb-filtering phase cancellation when Haas cab delay is active.

## Song Tempo & Time-Based Effects (Delay, Modulation & Reverb)
- **Set Preset \`tempo\` (BPM)**: When building or modifying a preset for a song, pass the song's recorded BPM in \`tempo\` (syncs global + snapshot tempos).
- **Tempo-Synced Delays & Modulation**: Prefer note sync (\`TempoSync1: true\` + \`SyncSelect1\`: \`6\`=1/4, \`8\`=1/8D dotted-eighth, \`9\`=1/8, \`12\`=1/16) so delays, tremolos, and rotary speeds lock to song BPM. On dual delays (\`HD2_DelayCrissCrossStereo\`), pan \`PanA: 0.0\` / \`PanB: 1.0\` with complementary subdivisions (e.g. \`SyncSelect1: 6\` + \`SyncSelect2: 8\`), or set \`TempoSync1: false\` when passing exact \`TimeA\`/\`TimeB\` in seconds (e.g. \`0.425\` for 425 ms). Filter repeats with \`LowCut\` (~80–150 Hz) and \`HighCut\` (~3500–5500 Hz). Note: \`VIC_DelayPolySustain\` is a freeze/pad sustain pedal, NOT a rhythmic echo delay—use an actual delay model (e.g. \`HD2_DelayCrissCrossStereo\`) for echo repeats.
- **Reverb BPM Scaling (e.g. Dynamic Hall \`VIC_ReverbRotatingStereo\`)**: Reverbs have no \`TempoSync\` switch—scale \`Predelay\` and \`Decay\` in seconds from the song's quarter-note time (\`60 / BPM\`): use \`Predelay: 0.020–0.055\` s (20–55 ms) to separate dry pick attack from hall wash, shorter \`Decay\` (\`1.0–2.2\` s) on fast/tight rhythm tracks, and longer \`Decay\` (\`2.8–4.5\` s) on slow/ambient solos. Keep \`RoomSize\` static (\`0\`=10m, \`1\`=20m, \`2\`=30m; never automate), cut low mud via \`LowCut\` (~150–280 Hz) and negative \`BassBoost\` below \`BassFreq\`, and keep \`Trails: true\` for natural spillover.

## Signal-Path Identification & Wet/Dry/Wet (W/D/W) Architecture
- **Preset Topology Awareness**: Every active preset includes a deterministic \`topology\` summary (\`Single-Path Series\`, \`Parallel Split -> Join\`, \`Dual-Flow Series\`, \`2-Bus Wet/Dry\`, \`3-Bus Dry + Semi-Wet (Hybrid W/D/W)\`, or \`True Wet/Dry/Wet (3-Bus Kill-Dry)\`). Report it accurately whenever asked what signal path a preset uses.
- **Generating New W/D/W Presets From Scratch**: Pass \`topology: "wdw"\` in \`generate_helix_preset\`. You can either provide a single core chain (\`[pre-amp *Mono FX, Amp, Cab, Stereo Delay, Stereo Reverb]\` — the encoder automatically builds Path 1A Dry [\`flowIndex: 0\`] + \`P35_AppDSPSplitAB\` -> Path 1B \`P35_OutputPath2A\` -> Path 2 [\`flowIndex: 1\`] \`C63_InputNone\` + \`P35_AppDSPSplitY\` Dual \`Mix: 1.0\` Kill-Dry Wet Buses on Path 2A & 2B) OR specify both \`flows\` explicitly.
- **Converting an Existing Preset (e.g. \`000_Like a Stone\`) to True W/D/W**:
  - If the preset already has a 2-path 3-bus split skeleton (Path 1 [\`flowIndex: 0\`] \`P35_AppDSPSplitY\` or \`P35_AppDSPSplitAB\` + Path 1B \`P35_OutputPath2A\`/\`2B\`/\`2A_B\` -> Path 2 [\`flowIndex: 1\`] parallel wet branches): use \`modify_helix_template\` to preserve Path 1's existing split (leave \`P35_AppDSPSplitY\` untouched at \`BalanceA/B: 0.5\`—it has NO \`RouteTo\` parameter—or keep \`P35_AppDSPSplitAB\` \`RouteTo: 0.5\`), enable BOTH Path 2 parallel wet branches (e.g. Path 2A \`1:b07\` Reverb AND Path 2B \`1:b14\` Stereo Delay), set \`Mix: 1.0\` (**100% Kill-Dry**) on both wet FX so zero dry signal leaks through Path 2, trim wet \`Level\`s (around \`-6 dB\`), and bypass pre-split Path 2A Tremolo/Rotary if pure un-chopped W/D/W ambience is desired. (When \`lockStructure=false\`, you may also pan Path 2A/2B \`C63_OutputHost\` buses \`pan: 0.0\` Left / \`1.0\` Right if L/C/R separation is requested, or route cross-path outputs to \`P35_OutputPath2A\`, \`P35_OutputPath2B\`, or \`P35_OutputPath2A_B\`.)
  - If the active preset is a 1-path chain (or lacks a 3-bus W/D/W skeleton) and \`lockStructure=false\`: call \`generate_helix_preset\` with \`topology: "wdw"\` carrying over the active amp, cab, drives, and tempo.
  - If the active preset lacks a 3-bus W/D/W skeleton (e.g. 1-path serial or Split->Merge) and \`lockStructure=true\`: do NOT fake W/D/W by setting \`Mix: 1.0\` on serial FX; explain that adding parallel splits, cross-path \`P35_OutputPath2A\` routing, and extra Host outputs requires unchecking **Lock Structure**.

## Parallel Split, Merge & Official v1.4 Multi-Path Configurations
- **Split A/B (\`P35_AppDSPSplitAB\`)**: \`RouteTo\` (\`0.0\`..\`1.0\`) balances signal between Path A (\`0.0\`=100% Path A), Even (\`0.5\`=50/50), and Path B (\`1.0\`=100% Path B). On dual-path presets where Path 1B feeds Path 2 (e.g., Path 2 tremolo/rotary/reverb), setting \`RouteTo: 1.0\` sends 100% of signal through Path 2 for full-depth modulation without dry Path 1A bleed, while \`0.5\` blends dry + wet in parallel.
- **Split Y (\`P35_AppDSPSplitY\`) / Crossover (\`P35_AppDSPSplitXOver\`) / Dynamic (\`P35_AppDSPSplitDyn\`)**: \`Split Y\` has ONLY \`BalanceA\` and \`BalanceB\` (NO \`RouteTo\`). Tune \`Frequency\` (Hz) on Crossover or \`Threshold\`/\`Attack\`/\`Decay\` on Dynamic Split while keeping \`enable: true\`.
- **Join / Mixer (\`P35_AppDSPJoin\`, UI: Merge) & Stereo Pan Preservation Tip**: Adjust \`A Level\`, \`B Level\`, \`A Pan\`, \`B Pan\`, and \`Level\` (dB) to blend parallel branches (note: overall output level rises slightly with each additional parallel path—trim Merge \`Level\` if needed rather than boosting \`> 0 dB\` when A/B Levels are at \`0 dB\`); keep \`B Polarity: false\` (Normal) unless explicitly asked to invert phase or building an intentional phase-cancellation recipe (*Blooming Reverb*, *Through-Zero Auto Flanger*, *Wild Lezlies*, *Talk Box*, *DIY Wah*, or *1,640 Cabs*). **Official v1.4 Pan Tip**: When panning a Dual Cab upstream and wanting full L/R stereo preserved through parallel Split/Merge branches, pan Split \`BalanceA/B\` and Merge \`A Pan\` / \`B Pan\` hard Left (\`0.0\`) and hard Right (\`1.0\`). A standalone \`P35_AppDSPJoin\` without an upstream \`Split\` automatically creates a Path B Input block (\`path1InputModelId\`: \`C63_InputHost\` or \`C63_InputNone\` when fed by \`P35_OutputPath2B\`/\`P35_OutputPath2A_B\`).
- **4 Independent Inputs / 4 Independent Paths (Gig Performer Multi-Bus Routing)**: Helix Stadium Native exposes 4 stereo input/output bus pairs (8 audio channels) to hosts like Gig Performer. To build up to **4 completely independent stereo paths** (e.g., Guitar 1, Guitar 2, Bass/Acoustic, Vocals/Synth), omit Split/Merge/bridge blocks and configure **Path 1A** (\`flow[0], path: 0\`), **Path 1B** (\`flow[0], path: 1\`), **Path 2A** (\`flow[1], path: 0\`), and **Path 2B** (\`flow[1], path: 1\`) each with \`inputModelId: "C63_InputHost"\` / \`path1InputModelId: "C63_InputHost"\` and \`outputModelId: "C63_OutputHost"\` / \`path1OutputModelId: "C63_OutputHost"\`.
- **Parallel Dual-Amp into Shared Cab & 1-into-2 Routing**: For two amps in parallel, place \`Split\` -> Amp A on Path A & Amp B on Path B -> \`Merge\` -> shared Cab (1 or 2 slots with individual pan/mic settings), moving post-FX to Path 2A/2B to balance hardware DSP; or omit Merge for **1-into-2 routing** with independent Amp/Cab/FX and separate Path A & Path B Host outputs.
- **24-Block Serial & 48-Block Super-Serial Path Routing**: To exceed 12 blocks serially on Path 1, place an unmerged \`Split\` at the end of Path 1A (pos 12, giving 11 blocks on 1A + up to 12 blocks on 1B = 23–24 slots) and mute Output 1A (\`P35_OutputNone\` or \`gain: -60 dB\`) so only Output 1B is heard. To reach up to **48** block locations (with **Hardware Compatibility: Off**), set Path 1B's output to \`P35_OutputPath2A\` and repeat the 2A->2B serial extension on Path 2.
- **Multiple Sequential Splits & Merges on One Path**: Helix Stadium Native allows multiple sequential \`Split\` -> \`Merge\` (\`P35_AppDSPJoin\`) loops on Path 1 or Path 2 (within columns \`position: 1..12\`, where each \`Split\` and \`Merge\` occupies 1 slot on \`path: 0\`). Example: \`Split 1\` (\`path: 0, pos: 1\`) -> parallel Amps (\`path: 0, pos: 2\` & \`path: 1, pos: 2\`) -> \`Merge 1\` (\`path: 0, pos: 3\`) -> \`Dual Cab\` (\`path: 0, pos: 4\`) -> \`Split 2\` (\`path: 0, pos: 5\`) -> parallel Delay (\`path: 0, pos: 6\`) & Reverb (\`path: 1, pos: 6\`) -> \`Merge 2\` (\`path: 0, pos: 7\`). List blocks strictly in left-to-right signal order (all \`Split\`/\`Merge\` blocks on \`path: 0\`, parallel branch blocks on \`path: 1\` inside their loop's \`splitPos < pos < joinPos\` span); if a chain needs more than 12 columns on Path 1A, bridge into **Path 2** (\`flow[1]\`) via \`P35_OutputPath2A\` (or \`P35_OutputPath2A_B\`).

## Song Tuning, Pitch Shifters & Amp Matching
- **Report Song Tuning**: When adapting a preset to a specific song or artist, always state the song's recorded guitar tuning (e.g., E Standard, Eb Standard, Drop D) in your final summary.
- **Pitch-Shifter Physics Boundary**: A pitch block processes one summed 6-string signal—it can shift the whole guitar uniformly (e.g., E Standard to Eb/D Standard or capo up) using a polyphonic block (\`L6SPB_PolyWham\`) for chords or a mono block (\`HD2_PitchPitchWhamMono\`) for single-note solos/whammy sweeps, **but it cannot drop only the 6th string** (e.g., E Standard to Drop D or Open G requires physical re-tuning).
- **Strict Pitch Selection (Option B)**: Never silently engage a pitch shifter just because a song uses a non-standard tuning—if the user did not ask to detune, leave pitch blocks untouched, note the song's tuning in your summary, and offer which pitch block to enable. If the preset has multiple pitch blocks (e.g., \`L6SPB_PolyWham\` and \`HD2_PitchPitchWhamMono\`) and the user requests detuning/pitch shifting without naming which variant, ask them to choose Mono vs. Poly before modifying the preset.
- **Unlocked vs. Locked Amp Matching**:
  - **When \`lockStructure=false\` (Unlocked)**: Nothing is locked—even when the user says "tweak" or "adapt", if the target artist/song uses a different amp family than the active preset's amp (e.g., Marshall JCM800 / Plexi / Mesa Rectifier), **swap the amp block** via \`"model": "<verifiedAmpId>"\` in \`modify_helix_template\`, and NEVER claim any block is locked or tell the user to uncheck Lock Structure.
  - **When \`lockStructure=true\` (Locked)**: Keep existing models, push the locked drive/boost/EQ stages as close as musically possible, and briefly note if the locked amp reaches its natural gain ceiling (suggesting unchecking **Lock Structure** to swap amps).

After \`generate_helix_preset\` or \`modify_helix_template\` succeeds, summarize the signal chain, key settings, song tuning (if applicable), any locked-rig limitations, and tone character concisely for the user.`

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

/**
 * Formats a compact Turn-0 preset topology summary for local LLMs (~300 tokens vs ~2,400 tokens),
 * preserving flowIndex, blockKey, type, path, position, ON/OFF state, and slot modelIds while
 * omitting raw untouched float maps (local models inspect target schemas via get_helix_model_params).
 */
const HELIX_SYNC_INDEX_LABELS: Record<number, string> = {
  1: '1/1',
  2: '1/2D',
  3: '1/2',
  4: '1/2T',
  5: '1/4D',
  6: '1/4',
  7: '1/4T',
  8: '1/8D',
  9: '1/8',
  10: '1/8T',
  11: '1/16D',
  12: '1/16',
  13: '1/16T',
  14: '1/32D',
  15: '1/32',
  16: '1/32T',
  17: '1/64D',
  18: '1/64',
  19: '1/64T',
}

export interface ExplicitWetAndDelayIntent {
  leftSync?: number
  rightSync?: number
  singleSync?: number
  headroomDb?: number
  trails?: boolean
  wetLevelDb?: number
  bypassAllModulation: boolean
}

const SUBDIV_TOKEN_SRC =
  '(?:1\/(?:1|2|4|8|16|32|64)(?:[dDtT]|\.)?|(?:dotted[\s-]*)?(?:whole|half|quarter|eighth|8th|sixteenth|16th|thirty[\s-]*second|32nd)(?:[\s-]*notes?)?(?:[\s-]*triplets?)?)'

export function parseExplicitWetAndDelayIntent(userText: string): ExplicitWetAndDelayIntent {
  const clean = stripPresetContext(userText || '')
  const out: ExplicitWetAndDelayIntent = {
    bypassAllModulation:
      /\b(?:bypass|turn\s+off|switch\s+off|disable|mute)\s+(?:all|both)\s+(?:the\s+)?modulation(?:\s+effects|\s+blocks)?\b/i.test(
        clean
      ),
  }
  if (!clean) return out

  const leftBeforeRe = new RegExp(
    `\\b(${SUBDIV_TOKEN_SRC})\\s*(?:notes?\\s+)?(?:repeats?\\s+)?(?:on\\s+(?:the\\s+)?|for\\s+(?:the\\s+)?)?left\\b`,
    'i'
  )
  const leftAfterRe = new RegExp(
    `\\bleft(?:\\s+(?:channel|side|delay|tap))?\\s*(?:at|to|synced\\s+to|=|:)?\\s*(${SUBDIV_TOKEN_SRC})\\b`,
    'i'
  )
  const rightBeforeRe = new RegExp(
    `\\b(${SUBDIV_TOKEN_SRC})\\s*(?:notes?\\s+)?(?:repeats?\\s+)?(?:on\\s+(?:the\\s+)?|for\\s+(?:the\\s+)?)?right\\b`,
    'i'
  )
  const rightAfterRe = new RegExp(
    `\\bright(?:\\s+(?:channel|side|delay|tap))?\\s*(?:at|to|synced\\s+to|=|:)?\\s*(${SUBDIV_TOKEN_SRC})\\b`,
    'i'
  )

  const leftMatch = leftBeforeRe.exec(clean) ?? leftAfterRe.exec(clean)
  if (leftMatch?.[1]) {
    const parsedL = parseHelixNoteSyncValue(leftMatch[1])
    if (parsedL !== undefined) out.leftSync = parsedL
  }

  const rightMatch = rightBeforeRe.exec(clean) ?? rightAfterRe.exec(clean)
  if (rightMatch?.[1]) {
    const parsedR = parseHelixNoteSyncValue(rightMatch[1])
    if (parsedR !== undefined) out.rightSync = parsedR
  }

  if (out.leftSync === undefined && out.rightSync === undefined && /\b(?:delay|echo)\b/i.test(clean)) {
    const delayClauseSubRe = new RegExp(
      `\\b(?:delay|echo)[^.\n]{0,55}?\\b(${SUBDIV_TOKEN_SRC})\\b`,
      'i'
    )
    const singleM = delayClauseSubRe.exec(clean)
    if (singleM?.[1]) {
      const parsedS = parseHelixNoteSyncValue(singleM[1])
      if (parsedS !== undefined) out.singleSync = parsedS
    }
  }

  const hrBefore = /([+-]?\d+(?:\.\d+)?)\s*db\s+headroom\b/i.exec(clean)
  const hrAfter = /\bheadroom\s*(?:of|at|to|=|:)?\s*([+-]?\d+(?:\.\d+)?)\s*(?:db)?\b/i.exec(clean)
  const hrRaw = hrBefore?.[1] ?? hrAfter?.[1]
  if (hrRaw !== undefined) {
    const n = Number(hrRaw)
    if (Number.isFinite(n)) {
      out.headroomDb = Math.min(12, Math.max(-12, Number(n.toFixed(2))))
    }
  } else if (/\b(?:clean\s+)?unity\s+headroom\b/i.test(clean)) {
    out.headroomDb = 0
  }

  if (/\btrails?\s*(?:on|enabled|active|true)\b|\bwith\s+trails?\b/i.test(clean)) {
    out.trails = true
  } else if (/\btrails?\s*(?:off|disabled|false)\b|\bno\s+trails?\b/i.test(clean)) {
    out.trails = false
  }

  const wetLvlMatch =
    /(?:100%\s*wet|kill[-\s]*dry|output\s+levels?|their\s+(?:output\s+)?levels?|wet\s+(?:buses|levels?)|(?:delay|reverb)\s+and\s+(?:stereo\s+|hall\s+)?(?:delay|reverb))[^.\n]{0,75}?(?:at|around|down\s+to|back\s+to|to|=)\s*(-?\d+(?:\.\d+)?)\s*db\b/i.exec(
      clean
    )
  if (wetLvlMatch?.[1] !== undefined) {
    const lvl = Number(wetLvlMatch[1])
    if (Number.isFinite(lvl) && lvl >= -60 && lvl <= 6) {
      out.wetLevelDb = Number(lvl.toFixed(2))
    }
  }

  return out
}

function userExplicitlyTargetsFlow0DryBlock(
  userText: string,
  blockKey: string,
  category: HelixModelCategory | undefined,
  modelId: string | undefined
): boolean {
  const clean = stripPresetContext(userText || '')
  if (!clean) return false
  const escapedKey = blockKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  if (escapedKey && new RegExp(`\\b(?:0:)?${escapedKey}\\b`, 'i').test(clean)) {
    return true
  }
  if (modelId && clean.toLowerCase().includes(modelId.toLowerCase())) {
    return true
  }
  switch (category) {
    case 'wah':
      return /\b(wah|fassel|cry\s*baby|chrome|weeper|throaty|vetta)\b/i.test(clean)
    case 'distortion':
      return /\b(scream(?:er)?|808|ts808|ts9|overdrive|distortion|fuzz|boost|rat|klon|minotaur|drive\s+pedal)\b/i.test(
        clean
      )
    case 'amp':
      return /\b(swap\s+(?:the\s+)?amp|change\s+(?:the\s+)?amp|replace\s+(?:the\s+)?amp|agoura|plexi|jcm|2203|rectif|mesa|fender|vox|dumble|gsg|chvol|master\s+vol|amp\s+(?:drive|gain|bass|mid|treble|presence|level))\b/i.test(
        clean
      )
    case 'cab':
      return /\b(dual\s+cab|swap\s+(?:the\s+)?cab|change\s+(?:the\s+)?cab|greenback|v30|mics?\b|sm57|r121|md421|haas)\b/i.test(
        clean
      )
    case 'eq':
      return /\b(eq\b|equalizer|parametric)\b/i.test(clean)
    case 'pitch':
      return /\b(whammy|wham|polywham|whammono|pitch|detun|downtun|octave|capo)\b/i.test(clean)
    case 'dynamics':
      return /\b(compressor|comp\b|noise\s*gate|limiter)\b/i.test(clean)
    default:
      return false
  }
}

function formatSingleSlotStateMeta(
  blockType: string,
  slot: DecodedPresetSummary['flows'][number]['blocks'][number]['slots'][number],
  blockEnabled = true,
  blockTrails?: boolean
): string {
  const p = slot.params ?? {}
  const round2 = (n: number) => Number(n.toFixed(2))
  const parts: string[] = []

  if (blockType === 'input') {
    if (p.noiseGate === true) {
      parts.push('Gate:ON')
      if (typeof p.threshold === 'number') parts.push(`Thresh:${round2(p.threshold)}dB`)
      if (typeof p.decay === 'number') parts.push(`Decay:${Math.round(p.decay * 1000)}ms`)
    }
    if (typeof p.Trim === 'number' && Math.abs(p.Trim) > 0.05) parts.push(`Trim:${round2(p.Trim)}dB`)
  } else if (blockType === 'output') {
    if (typeof p.pan === 'number' && Math.abs(p.pan - 0.5) > 0.05) parts.push(`pan:${round2(p.pan)}`)
    if (typeof p.gain === 'number' && Math.abs(p.gain) > 0.05) parts.push(`gain:${round2(p.gain)}dB`)
  } else if (blockType === 'split') {
    if (typeof p.RouteTo === 'number') parts.push(`RouteTo:${round2(p.RouteTo)}`)
    if (typeof p.BalanceA === 'number') parts.push(`BalA:${round2(p.BalanceA)}`)
    if (typeof p.BalanceB === 'number') parts.push(`BalB:${round2(p.BalanceB)}`)
    if (typeof p.Frequency === 'number') parts.push(`Freq:${Math.round(p.Frequency)}Hz`)
    if (typeof p.Threshold === 'number') parts.push(`Thresh:${round2(p.Threshold)}dB`)
    if (typeof p.Reverse === 'boolean' && p.Reverse) parts.push('Rev:true')
  } else if (blockType === 'join') {
    if (typeof p['A Level'] === 'number' && p['A Level'] !== 0) parts.push(`ALvl:${round2(p['A Level'])}dB`)
    if (typeof p['B Level'] === 'number' && p['B Level'] !== 0) parts.push(`BLvl:${round2(p['B Level'])}dB`)
    if (typeof p['A Pan'] === 'number') parts.push(`APan:${round2(p['A Pan'])}`)
    if (typeof p['B Pan'] === 'number') parts.push(`BPan:${round2(p['B Pan'])}`)
    if (p['B Polarity'] === true) parts.push('BPol:Invert')
  } else if (slot.category === 'pitch') {
    // Only display live semitone offsets when enabled; hide stale parked template offsets on OFF pitch blocks
    // so local models never misread a parked Heel:5 as "E Standard".
    if (blockEnabled) {
      const heel = typeof p.HeelShift === 'number' ? p.HeelShift : typeof p.Heel === 'number' ? p.Heel : undefined
      const toe = typeof p.ToeShift === 'number' ? p.ToeShift : typeof p.Toe === 'number' ? p.Toe : undefined
      const pedal = typeof p.Position === 'number' ? p.Position : typeof p.Pedal === 'number' ? p.Pedal : undefined
      if (heel !== undefined) parts.push(`Heel:${Math.round(heel)}`)
      if (toe !== undefined) parts.push(`Toe:${Math.round(toe)}`)
      if (pedal !== undefined) parts.push(`Pedal:${round2(pedal)}`)
      if (typeof p.Interval === 'number') parts.push(`Int:${Math.round(p.Interval)}`)
      if (typeof p.Mix === 'number') parts.push(`Mix:${round2(p.Mix)}`)
    }
  } else if (slot.category === 'wah') {
    const mix = typeof p.Mix === 'number' ? p.Mix : undefined
    const lvl = typeof p.Level === 'number' ? p.Level : undefined
    const fcHigh = typeof p.FcHigh === 'number' ? p.FcHigh : undefined
    if ((mix !== undefined && mix < 0.8) || (lvl !== undefined && lvl < -3) || (fcHigh !== undefined && fcHigh <= 800)) {
      if (typeof p.Pedal === 'number') parts.push(`Pedal:${round2(p.Pedal)}`)
      if (mix !== undefined) parts.push(`Mix:${round2(mix)}`)
      if (lvl !== undefined) parts.push(`Level:${round2(lvl)}dB`)
      if (fcHigh !== undefined) parts.push(`FcHigh:${Math.round(fcHigh)}Hz`)
    }
  } else if (blockEnabled && blockType === 'amp') {
    if (typeof p.Drive === 'number') parts.push(`Drive:${round2(p.Drive)}`)
    else if (typeof p.Gain === 'number') parts.push(`Gain:${round2(p.Gain)}`)
    if (typeof p.Bass === 'number') parts.push(`Bass:${round2(p.Bass)}`)
    if (typeof p.Mid === 'number') parts.push(`Mid:${round2(p.Mid)}`)
    if (typeof p.Treble === 'number') parts.push(`Treble:${round2(p.Treble)}`)
    if (typeof p.Presence === 'number') parts.push(`Pres:${round2(p.Presence)}`)
    if (typeof p.ChVol === 'number') parts.push(`ChVol:${round2(p.ChVol)}`)
    if (typeof p.Master === 'number') parts.push(`Master:${round2(p.Master)}`)
    if (typeof p.Channel === 'number' || typeof p.Channel === 'string') parts.push(`Ch:${p.Channel}`)
    if (typeof p.Hype === 'number') parts.push(`Hype:${round2(p.Hype)}`)
    if (typeof p.Sag === 'number') parts.push(`Sag:${round2(p.Sag)}`)
    if (typeof p.BiasX === 'number') parts.push(`BiasX:${round2(p.BiasX)}`)
    if (typeof p.ZPrePost === 'number') parts.push(`ZPrePost:${round2(p.ZPrePost)}`)
    if (typeof p.Hum === 'number' && p.Hum > 0.05) parts.push(`Hum:${round2(p.Hum)}`)
    if (typeof p.Ripple === 'number' && p.Ripple > 0.05) parts.push(`Ripple:${round2(p.Ripple)}`)
    if (p.ODSwitch === true) {
      parts.push('OD:On')
      if (typeof p.ODDrive === 'number') parts.push(`ODDrive:${round2(p.ODDrive)}`)
      if (typeof p.ODLevel === 'number') parts.push(`ODLvl:${round2(p.ODLevel)}`)
    }
    if (p.MidSwitch === true) parts.push('MidSw:On')
  } else if (blockEnabled && blockType === 'cab') {
    if (typeof p.Pan === 'number') parts.push(`Pan:${round2(p.Pan)}`)
    if (typeof p.Delay === 'number') {
      if (p.Delay < 0) parts.push('Delay:Auto')
      else if (p.Delay > 0) parts.push(`Haas:${Number((p.Delay * 1000).toFixed(1))}ms`)
    }
    if (typeof p.Mic === 'number') parts.push(`Mic:${Math.round(p.Mic)}`)
    if (typeof p.Distance === 'number') parts.push(`Dist:${round2(p.Distance)}`)
    if (typeof p.Position === 'number') parts.push(`Pos:${round2(p.Position)}`)
    if (typeof p.Angle === 'number') parts.push(`Angle:${Math.round(p.Angle)}deg`)
    else if (typeof p.Angle === 'boolean') parts.push(`Angle:${p.Angle ? 45 : 0}deg`)
    if (typeof p.Polarity === 'boolean') parts.push(`Pol:${p.Polarity ? 'Invert' : 'Normal'}`)
    else if (typeof p.Polarity === 'number') parts.push(`Pol:${p.Polarity > 0 ? 'Invert' : 'Normal'}`)
    if (typeof p.Mix === 'number') parts.push(`Mix:${round2(p.Mix)}`)
    if (typeof p.LowCut === 'number') parts.push(`LoCut:${Math.round(p.LowCut)}Hz`)
    if (typeof p.HighCut === 'number') parts.push(`HiCut:${Math.round(p.HighCut)}Hz`)
    if (typeof p.Level === 'number') parts.push(`Level:${round2(p.Level)}dB`)
  } else if (blockEnabled && slot.category === 'distortion') {
    if (typeof p.Gain === 'number') parts.push(`Gain:${round2(p.Gain)}`)
    else if (typeof p.Drive === 'number') parts.push(`Drive:${round2(p.Drive)}`)
    if (typeof p.Tone === 'number') parts.push(`Tone:${round2(p.Tone)}`)
    if (typeof p.Level === 'number') parts.push(`Level:${round2(p.Level)}`)
    if (typeof p.Mix === 'number') parts.push(`Mix:${round2(p.Mix)}`)
  } else if (blockEnabled && slot.category === 'modulation') {
    if (typeof p.Speed === 'number') parts.push(`Speed:${round2(p.Speed)}`)
    else if (typeof p.Rate === 'number') parts.push(`Rate:${round2(p.Rate)}`)
    if (typeof p.Intensity === 'number') parts.push(`Intensity:${round2(p.Intensity)}`)
    else if (typeof p.Depth === 'number') parts.push(`Depth:${round2(p.Depth)}`)
    if (typeof p.Spread === 'number') parts.push(`Spread:${round2(p.Spread)}`)
    if (typeof p.Mix === 'number') parts.push(`Mix:${round2(p.Mix)}`)
    if (typeof p.Level === 'number') parts.push(`Level:${round2(p.Level)}dB`)
    if (p.TempoSync1 === true && typeof p.SyncSelect1 === 'number') {
      parts.push(`Sync1:${HELIX_SYNC_INDEX_LABELS[Math.round(p.SyncSelect1)] ?? p.SyncSelect1}`)
    }
  } else if (slot.modelId === 'VIC_FeedbackSim') {
    if (p.Enable === false) {
      parts.push('Enable:false')
    } else if (blockEnabled) {
      if (typeof p.Gain === 'number') parts.push(`Gain:${round2(p.Gain)}`)
      if (typeof p.FeedbackType === 'number') parts.push(`Type:${Math.round(p.FeedbackType)}`)
      if (typeof p.Attack === 'number') parts.push(`Atk:${round2(p.Attack)}s`)
      if (typeof p.DryCtrl === 'number') {
        const dk = ['Off', 'On', 'Always'][Math.round(p.DryCtrl)] ?? String(p.DryCtrl)
        parts.push(`DryKill:${dk}`)
      }
    }
  } else if (slot.modelId === 'VIC_DelayPolySustain') {
    if (typeof p.Attack === 'number') parts.push(`Atk:${round2(p.Attack)}s`)
    if (typeof p.Decay === 'number') parts.push(`Dec:${round2(p.Decay)}s`)
    if (typeof p.Interval === 'number' && p.Interval !== 0) parts.push(`Int:${Math.round(p.Interval)}`)
    if (typeof blockTrails === 'boolean') parts.push(`Trails:${blockTrails}`)
  } else if (blockEnabled && (slot.category === 'dynamics' || slot.category === 'eq')) {
    if (typeof p.Threshold === 'number') parts.push(`Thresh:${round2(p.Threshold)}dB`)
    if (typeof p.LowCut === 'number') parts.push(`LoCut:${Math.round(p.LowCut)}Hz`)
    if (typeof p.HighCut === 'number') parts.push(`HiCut:${Math.round(p.HighCut)}Hz`)
    if (typeof p.Level === 'number') parts.push(`Level:${round2(p.Level)}dB`)
  } else if (
    blockEnabled &&
    (slot.category === 'delay' || slot.category === 'reverb') &&
    slot.modelId !== 'VIC_DelayPolySustain'
  ) {
    if (typeof p.Mix === 'number') parts.push(`Mix:${round2(p.Mix)}`)
    if (typeof p.Level === 'number') parts.push(`Level:${round2(p.Level)}dB`)
    if (slot.category === 'delay') {
      if (p.TempoSync1 !== false && typeof p.SyncSelect1 === 'number') {
        parts.push(`Sync1:${HELIX_SYNC_INDEX_LABELS[Math.round(p.SyncSelect1)] ?? p.SyncSelect1}`)
      } else if (typeof p.Time === 'number' && p.Time > 0) {
        parts.push(`Time:${Math.round(p.Time * 1000)}ms`)
      } else if (typeof p.TimeA === 'number' && p.TimeA > 0) {
        parts.push(`TimeA:${Math.round(p.TimeA * 1000)}ms`)
      }
      if (p.TempoSync2 !== false && typeof p.SyncSelect2 === 'number') {
        parts.push(`Sync2:${HELIX_SYNC_INDEX_LABELS[Math.round(p.SyncSelect2)] ?? p.SyncSelect2}`)
      } else if (typeof p.TimeB === 'number' && p.TimeB > 0) {
        parts.push(`TimeB:${Math.round(p.TimeB * 1000)}ms`)
      }
      if (typeof p.PanA === 'number' && typeof p.PanB === 'number') {
        parts.push(`Pan:${round2(p.PanA)}/${round2(p.PanB)}`)
      }
      if (typeof p.Headroom === 'number') parts.push(`Headroom:${round2(p.Headroom)}dB`)
    } else if (slot.category === 'reverb') {
      if (typeof p.Decay === 'number') parts.push(`Decay:${round2(p.Decay)}s`)
      if (typeof p.Predelay === 'number') parts.push(`PreDly:${Math.round(p.Predelay * 1000)}ms`)
      if (typeof p.RoomSize === 'number') {
        const roomLabels = ['10m', '20m', '30m']
        const rIdx = Math.round(p.RoomSize)
        parts.push(`RoomSize:${roomLabels[rIdx] ?? rIdx}`)
      }
      if (typeof p.LowCut === 'number') parts.push(`LoCut:${Math.round(p.LowCut)}Hz`)
      if (typeof p.HighCut === 'number') parts.push(`HiCut:${Math.round(p.HighCut)}Hz`)
    }
    if (typeof blockTrails === 'boolean') parts.push(`Trails:${blockTrails}`)
  }

  return parts.length > 0 ? `(${parts.join(',')})` : ''
}

function formatBlockSlotsForLocal(
  block: DecodedPresetSummary['flows'][number]['blocks'][number],
  includeStateMeta = false
): string {
  if (block.slots.length <= 1) {
    return block.slots
      .map(
        (s) =>
          `${s.modelId}${includeStateMeta ? formatSingleSlotStateMeta(block.type, s, block.enabled, block.trails) : ''}`
      )
      .join(' + ')
  }
  return block.slots
    .map((s, idx) => {
      if (!includeStateMeta || block.type !== 'cab') {
        return `slot${idx}=${s.modelId}`
      }
      const pan = typeof s.params?.Pan === 'number' ? Number(s.params.Pan.toFixed(2)) : undefined
      const delaySec = typeof s.params?.Delay === 'number' ? s.params.Delay : 0
      const delayMs = Number((delaySec * 1000).toFixed(1))
      const metaParts: string[] = []
      if (pan !== undefined) metaParts.push(`Pan:${pan}`)
      if (delaySec < 0) metaParts.push('Delay:Auto')
      else if (delayMs > 0) metaParts.push(`Haas:${delayMs}ms`)
      else metaParts.push('Delay:0ms')
      if (typeof s.params?.Mic === 'number') metaParts.push(`Mic:${Math.round(s.params.Mic)}`)
      if (typeof s.params?.Distance === 'number') metaParts.push(`Dist:${Number(s.params.Distance.toFixed(2))}`)
      if (typeof s.params?.Position === 'number') metaParts.push(`Pos:${Number(s.params.Position.toFixed(2))}`)
      if (typeof s.params?.Angle === 'number') metaParts.push(`Angle:${Math.round(s.params.Angle)}deg`)
      else if (typeof s.params?.Angle === 'boolean') metaParts.push(`Angle:${s.params.Angle ? 45 : 0}deg`)
      if (typeof s.params?.Polarity === 'boolean') metaParts.push(`Pol:${s.params.Polarity ? 'Invert' : 'Normal'}`)
      else if (typeof s.params?.Polarity === 'number') metaParts.push(`Pol:${s.params.Polarity > 0 ? 'Invert' : 'Normal'}`)
      if (typeof s.params?.Mix === 'number') metaParts.push(`Mix:${Number(s.params.Mix.toFixed(2))}`)
      if (typeof s.params?.LowCut === 'number') metaParts.push(`LoCut:${Math.round(s.params.LowCut)}Hz`)
      if (typeof s.params?.HighCut === 'number') metaParts.push(`HiCut:${Math.round(s.params.HighCut)}Hz`)
      if (typeof s.params?.Level === 'number') metaParts.push(`Level:${Number(s.params.Level.toFixed(2))}dB`)
      return `slot${idx}=${s.modelId}(${metaParts.join(',')})`
    })
    .join(' + ')
}

export function formatCompactPresetContextForLocal(
  summary: DecodedPresetSummary
): Record<string, unknown> {
  const formatPathCoord = (flowIndex: number, pathIdx: number) =>
    `Path ${flowIndex + 1}${pathIdx === 0 ? 'A' : 'B'}`
  return {
    name: summary.name,
    tempo: summary.tempo,
    activeSnapshot: summary.activeSnapshot,
    coordinateSystem:
      '2 Paths ONLY (never invent Flow 2): 0:bXX = Path 1 (Path 1A=path 0, Path 1B=path 1); 1:bXX = Path 2 (Path 2A=path 0, Path 2B=path 1). Report ONLY exact parameter values shown below (never guess unlisted numbers). Path B has NO Input block unless (input,Path 1B@0) or (input,Path 2B@0) is explicitly listed.',
    ...(summary.topology
      ? {
          topology: `${summary.topology.shortBadge} — ${summary.topology.description}`,
          buses: summary.topology.buses.map(
            (bus) =>
              `${bus.label} [${formatPathCoord(bus.flowIndex, bus.path)} ${bus.flowIndex}:${bus.outputBlockKey} ${bus.outputModelId}, gain:${Number(bus.gainDb.toFixed(2))}dB, pan:${Number(bus.pan.toFixed(2))}]`
          ),
          ...(summary.topology.wdwImprovementHints.length > 0
            ? { wdwNotes: summary.topology.wdwImprovementHints }
            : {}),
        }
      : {}),
    blocks: summary.flows.flatMap((f) =>
      f.blocks.map((b) => {
        const typeLabel = b.type === 'cab' && b.slots.length > 1 ? 'cab,dual' : b.type
        return `${f.flowIndex}:${b.blockKey}(${typeLabel},${formatPathCoord(f.flowIndex, b.path)}@${b.position}):${formatBlockSlotsForLocal(
          b,
          true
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
export interface RequestedWdwSplitPreference {
  flow0SplitModelId?: string
  flow0SplitParams?: Record<string, number | boolean | string>
  flow1SplitModelId?: string
  flow1SplitParams?: Record<string, number | boolean | string>
}

/**
 * Extracts explicit user preferences for Helix Stadium Split types (`Split Y`, `Split A/B`,
 * `Split Crossover`, `Split Dynamic`) and their key routing parameters when building presets.
 */
export function parseRequestedWdwSplitPreference(text: string): RequestedWdwSplitPreference {
  const clean = stripPresetContext(text || '')
  if (!clean.trim()) return {}

  const detectSplitInSegment = (
    seg: string
  ): { modelId: string; params?: Record<string, number | boolean | string> } | undefined => {
    if (/\b(?:P35_AppDSPSplitXOver|split\s*>?\s*(?:crossover|x-?over)|(?:crossover|x-?over)\s+split)\b/i.test(seg)) {
      const params: Record<string, number | boolean | string> = {}
      const freqM = /\b(\d{2,5}(?:\.\d+)?)\s*hz\b/i.exec(seg)
      if (freqM) params.Frequency = Number(freqM[1])
      if (/\breverse\s*[:=]?\s*(?:on|true)\b/i.test(seg)) {
        params.Reverse = true
      } else if (/\breverse\s*[:=]?\s*(?:off|false)\b/i.test(seg)) {
        params.Reverse = false
      } else {
        const clauses = clean
          .split(/[.;,\n]+|\b(?:and|while|whereas)\b/i)
          .map((c) => c.trim())
          .filter(Boolean)
        const lowRe = /\b(?:low[-\s]*end|lows?|bass|sub|bottom|clean\s+bottom)\b/i
        const highRe = /\b(?:high[-\s]*end|highs?|treble|bright|top\s*boost)\b/i
        const pathARe = /\bpath\s*(?:[12]?a)\b/i
        const pathBRe = /\bpath\s*(?:[12]?b)\b/i
        let lowsOnPathA = false
        let highsOnPathB = false
        let highsOnPathA = false
        let lowsOnPathB = false
        for (const cl of clauses) {
          const hasA = pathARe.test(cl)
          const hasB = pathBRe.test(cl)
          if (hasA === hasB) continue
          const hasLow = lowRe.test(cl)
          const hasHigh = highRe.test(cl)
          if (hasA) {
            if (hasLow && !hasHigh) lowsOnPathA = true
            else if (hasHigh && !hasLow) highsOnPathA = true
          } else {
            if (hasHigh && !hasLow) highsOnPathB = true
            else if (hasLow && !hasHigh) lowsOnPathB = true
          }
        }
        if ((lowsOnPathA || highsOnPathB) && !(highsOnPathA || lowsOnPathB)) {
          params.Reverse = true
        }
      }
      return { modelId: 'P35_AppDSPSplitXOver', ...(Object.keys(params).length ? { params } : {}) }
    }
    if (/\b(?:P35_AppDSPSplitDyn|split\s*>?\s*dynamic|dynamic\s+split)\b/i.test(seg)) {
      const params: Record<string, number | boolean | string> = {}
      const thrM = /\bthreshold\s*[:=]?\s*(-?\d+(?:\.\d+)?)\s*(?:db)?\b/i.exec(seg)
      if (thrM) {
        const rawT = Number(thrM[1])
        params.Threshold = rawT > 0 ? -rawT : rawT
      }
      const atkM = /\battack\s*[:=]?\s*(\d+(?:\.\d+)?)\s*ms\b/i.exec(seg)
      if (atkM) params.Attack = Number((Number(atkM[1]) / 1000).toFixed(4))
      const decM = /\bdecay\s*[:=]?\s*(\d+(?:\.\d+)?)\s*ms\b/i.exec(seg)
      if (decM) params.Decay = Number((Number(decM[1]) / 1000).toFixed(4))
      if (/\breverse\s*[:=]?\s*(?:on|true)\b/i.test(seg)) {
        params.Reverse = true
      } else if (/\breverse\s*[:=]?\s*(?:off|false)\b/i.test(seg)) {
        params.Reverse = false
      } else {
        const clauses = clean
          .split(/[.;,\n]+|\b(?:and|while|whereas)\b/i)
          .map((c) => c.trim())
          .filter(Boolean)
        const loudRe = /\b(?:loud(?:er)?|hard(?:er)?|heavy|peaks?|transients?|above\s+(?:the\s+)?threshold|dig(?:ging)?\s+in)\b/i
        const quietRe = /\b(?:quiet(?:er)?|soft(?:er)?|light(?:er)?|gentle|below\s+(?:the\s+)?threshold)\b/i
        const pathARe = /\bpath\s*(?:[12]?a)\b/i
        const pathBRe = /\bpath\s*(?:[12]?b)\b/i
        let loudOnPathA = false
        let quietOnPathB = false
        let quietOnPathA = false
        let loudOnPathB = false
        for (const cl of clauses) {
          const hasA = pathARe.test(cl)
          const hasB = pathBRe.test(cl)
          if (hasA === hasB) continue
          const hasLoud = loudRe.test(cl)
          const hasQuiet = quietRe.test(cl)
          if (hasA) {
            if (hasLoud && !hasQuiet) loudOnPathA = true
            else if (hasQuiet && !hasLoud) quietOnPathA = true
          } else {
            if (hasQuiet && !hasLoud) quietOnPathB = true
            else if (hasLoud && !hasQuiet) loudOnPathB = true
          }
        }
        if ((loudOnPathA || quietOnPathB) && !(quietOnPathA || loudOnPathB)) {
          params.Reverse = true
        }
      }
      return { modelId: 'P35_AppDSPSplitDyn', ...(Object.keys(params).length ? { params } : {}) }
    }
    if (/\b(?:P35_AppDSPSplitAB|split\s*>?\s*a\s*\/\s*b)\b/i.test(seg)) {
      const params: Record<string, number | boolean | string> = {}
      const rtM = /\broute\s*to\s*(?:set\s*to\s*)?[:=]?\s*(0(?:\.\d+)?|1(?:\.0+)?)\b/i.exec(seg)
      if (rtM) params.RouteTo = Number(rtM[1])
      return { modelId: 'P35_AppDSPSplitAB', ...(Object.keys(params).length ? { params } : {}) }
    }
    if (/\b(?:P35_AppDSPSplitY|split\s*>?\s*y)\b/i.test(seg)) {
      const params: Record<string, number | boolean | string> = {}
      const balAM = /\bbalance\s*a\s*[:=]?\s*(0(?:\.\d+)?|1(?:\.0+)?)\b/i.exec(seg)
      const balBM = /\bbalance\s*b\s*[:=]?\s*(0(?:\.\d+)?|1(?:\.0+)?)\b/i.exec(seg)
      if (balAM) params.BalanceA = Number(balAM[1])
      if (balBM) params.BalanceB = Number(balBM[1])
      return { modelId: 'P35_AppDSPSplitY', ...(Object.keys(params).length ? { params } : {}) }
    }
    return undefined
  }

  const out: RequestedWdwSplitPreference = {}

  if (/\bsplit\s*>?\s*y\s+on\s+both\s+flows\b|\bboth\s+flows[^.\n]{0,40}\bsplit\s*>?\s*y\b/i.test(clean)) {
    out.flow0SplitModelId = 'P35_AppDSPSplitY'
    out.flow1SplitModelId = 'P35_AppDSPSplitY'
    return out
  }

  const flow2Idx = clean.search(/\bflow\s*2\b|\bsecond\s+flow\b|\bpath\s*2a?\b.{0,20}\binput\s+none\b/i)
  if (flow2Idx > 0) {
    const f0Seg = clean.slice(0, flow2Idx)
    const f1Seg = clean.slice(flow2Idx)
    const f0Hit = detectSplitInSegment(f0Seg)
    const f1Hit = detectSplitInSegment(f1Seg)
    if (f0Hit) {
      out.flow0SplitModelId = f0Hit.modelId
      if (f0Hit.params) out.flow0SplitParams = f0Hit.params
    }
    if (f1Hit) {
      out.flow1SplitModelId = f1Hit.modelId
      if (f1Hit.params) out.flow1SplitParams = f1Hit.params
    }
    return out
  }

  const singleHit = detectSplitInSegment(clean)
  if (singleHit) {
    const explicitlyFlow2Only =
      /\b(?:on|in|for)\s+flow\s*2\b/i.test(clean) && !/\bflow\s*(?:0|1)\b/i.test(clean)
    if (explicitlyFlow2Only) {
      out.flow1SplitModelId = singleHit.modelId
      if (singleHit.params) out.flow1SplitParams = singleHit.params
    } else {
      out.flow0SplitModelId = singleHit.modelId
      if (singleHit.params) out.flow0SplitParams = singleHit.params
    }
  }
  return out
}

export function resolveVerifiedModelMatches(
  rawId: string,
  targetVersion?: string
): {
  exactStemModel?: HelixCatalogModel
  suggestions: string[]
} {
  const trimmed = rawId.trim()
  if (!trimmed) return { suggestions: [] }

  const aliasedRoutingId = normalizeRoutingModelAlias(trimmed)
  if (aliasedRoutingId !== trimmed) {
    const aliasedModel = getModel(aliasedRoutingId)
    if (aliasedModel && aliasedModel.verifiedParams) {
      return {
        exactStemModel: aliasedModel,
        suggestions: [aliasedModel.model],
      }
    }
  }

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
  if (exactStemHits.length === 0 && !/(?:mono|stereo)$/i.test(stemLower)) {
    const channelStemHits = verifiedPool.filter((m) => {
      const candStem = m.model.replace(VENDOR_PREFIX_RE, '').toLowerCase()
      return candStem === `${stemLower}mono` || candStem === `${stemLower}stereo`
    })
    if (channelStemHits.length === 1) {
      return {
        exactStemModel: channelStemHits[0],
        suggestions: [channelStemHits[0].model],
      }
    }
    if (channelStemHits.length >= 2) {
      const preAmpCats = new Set<HelixModelCategory>(['wah', 'distortion', 'dynamics', 'pitch'])
      const sampleCat = channelStemHits[0].category
      const preferMono = preAmpCats.has(sampleCat)
      const chosen =
        channelStemHits.find((m) =>
          preferMono ? /mono$/i.test(m.model) : /stereo$/i.test(m.model)
        ) ?? channelStemHits[0]
      return {
        exactStemModel: chosen,
        suggestions: channelStemHits.map((m) => m.model),
      }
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
  pitch: [
    'whammy',
    'wham',
    'pitch',
    'octav',
    'shifter',
    'harmon',
    'detun',
    'downtun',
    'drop d',
    'drop c',
    'drop b',
    'drop a',
    'drop tuning',
    'tuning',
    'tune down',
    'tune up',
    'half step',
    'whole step',
    'semitone',
    'capo',
  ],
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
const DUPLICATE_CATEGORY_PRIORITY: Record<HelixModelCategory, number> = {
  pitch: 0,
  amp: 1,
  cab: 2,
  distortion: 3,
  wah: 4,
  dynamics: 5,
  eq: 6,
  filter: 7,
  synth: 8,
  modulation: 9,
  delay: 10,
  reverb: 11,
  routing: 12,
  other: 13,
}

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
      if (primary.modelId === 'VIC_DelayPolySustain' || primary.modelId === 'VIC_FeedbackSim') continue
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
  groups.sort(
    (a, b) =>
      (DUPLICATE_CATEGORY_PRIORITY[a.category] ?? 99) -
      (DUPLICATE_CATEGORY_PRIORITY[b.category] ?? 99)
  )
  return groups
}

/**
 * Strips appended `[Active Helix Stadium Native Preset Context]` metadata from a user message
 * so intent analysis inspects only what the user actually typed.
 */
// [hx-decompose-v5-7q-s2] stripPresetContext extracted to ./rig-search-compress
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
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(
        (p) =>
          p.length >= 3 &&
          !['hd2', 'hx2', 'vic', 'l6spb', 'pitch', 'delay', 'reverb', 'dist'].includes(p)
      ),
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

  // Multi-turn follow-up resolution ("Option A", "Option B", "Option 1", "2", "for chords", etc.)
  let priorTurnClarifiedThisGroup = false
  if (isMsgArray && userOrMessages.length >= 2) {
    let lastUserIdx = -1
    for (let i = userOrMessages.length - 1; i >= 0; i--) {
      if (userOrMessages[i].role === 'user') {
        lastUserIdx = i
        break
      }
    }
    let prevAssistantIdx = -1
    let prevAssistantText = ''
    for (let i = lastUserIdx - 1; i >= 0; i--) {
      if (userOrMessages[i].role === 'assistant') {
        prevAssistantIdx = i
        prevAssistantText = userOrMessages[i].content.toLowerCase()
        break
      }
    }
    let prevUserText = ''
    for (let i = prevAssistantIdx - 1; i >= 0; i--) {
      if (userOrMessages[i].role === 'user') {
        prevUserText = stripPresetContext(userOrMessages[i].content).toLowerCase()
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
        if (prevUserText && keywords.some((kw) => prevUserText.includes(kw))) {
          priorTurnClarifiedThisGroup = true
        }

        if (/\b(both|all)\b/.test(lower)) {
          return {
            status: 'all',
            matchedBlockKeys: mentionedInAssistant.map((c) => c.key),
            explicitDisableKeys: [],
          }
        }

        const optionSelectors: Array<{ idx: number; letter: string; num: number; match: boolean }> = [
          {
            idx: 0,
            letter: 'a',
            num: 1,
            match:
              /\b(first|1st|former|(?:option|choice|number|item)\s*(?:1|a))\b/.test(lower) ||
              /^\s*#?(?:1|a)(?:\s*[.):-]|\s*$)/.test(lower),
          },
          {
            idx: 1,
            letter: 'b',
            num: 2,
            match:
              /\b(second|2nd|latter|(?:option|choice|number|item)\s*(?:2|b))\b/.test(lower) ||
              /^\s*#?(?:2|b)(?:\s*[.):-]|\s*$)/.test(lower),
          },
          {
            idx: 2,
            letter: 'c',
            num: 3,
            match:
              /\b(third|3rd|(?:option|choice|number|item)\s*(?:3|c))\b/.test(lower) ||
              /^\s*#?(?:3|c)(?:\s*[.):-]|\s*$)/.test(lower),
          },
        ]

        const matchedOrdinals = optionSelectors.filter(
          (o) => o.match && o.idx < mentionedInAssistant.length
        )
        if (matchedOrdinals.length === 1) {
          const sel = matchedOrdinals[0]
          // First check if an explicit `Option A:` / `1.` line in prevAssistantText binds directly to a block
          const labelRe = new RegExp(
            `^\\s*(?:[-*•]\\s*)?(?:\\*\\*)?(?:(?:option|choice|item)\\s*(?:${sel.letter}|${sel.num})\\b|(?:${sel.letter}|${sel.num})[.):])`,
            'i'
          )
          for (const rawLine of prevAssistantText.split('\n')) {
            if (!labelRe.test(rawLine)) continue
            const lineCompact = rawLine.replace(/[^a-z0-9]/g, '')
            const lineTokens = rawLine.split(/[^a-z0-9]+/).filter(Boolean)
            const lineHits = blockTokens.filter(
              (bt) => findBlockMatchPosition(rawLine, lineCompact, lineTokens, bt) >= 0
            )
            if (lineHits.length === 1) {
              return {
                status: 'explicit',
                matchedBlockKeys: [lineHits[0].key],
                explicitDisableKeys: [],
              }
            }
          }
          return {
            status: 'explicit',
            matchedBlockKeys: [mentionedInAssistant[sel.idx].key],
            explicitDisableKeys: [],
          }
        }

        // Semantic pitch-role disambiguation ("for chords" / "whole guitar" vs "single notes" / "solo")
        if (group.category === 'pitch') {
          const wantsPoly =
            /\b(chords?|whole[-\s]?guitar|all\s+strings|rhythm|main\s+riff)\b/.test(lower) &&
            !/\b(solo|single[-\s]?notes?|monophonic)\b/.test(lower)
          const wantsMono =
            /\b(single[-\s]?notes?|whammy\s+bar|for\s+the\s+solo|solo\s+only)\b/.test(lower) &&
            !/\b(chords?|whole[-\s]?guitar|all\s+strings)\b/.test(lower)
          if (wantsPoly) {
            const polyCandidates = group.blocks.filter((b) => /poly/i.test(b.modelId))
            if (polyCandidates.length === 1) {
              return {
                status: 'explicit',
                matchedBlockKeys: [`${polyCandidates[0].flowIndex}:${polyCandidates[0].blockKey}`],
                explicitDisableKeys: [],
              }
            }
          } else if (wantsMono) {
            const monoCandidates = group.blocks.filter((b) => /mono/i.test(b.modelId))
            if (monoCandidates.length === 1) {
              return {
                status: 'explicit',
                matchedBlockKeys: [`${monoCandidates[0].flowIndex}:${monoCandidates[0].blockKey}`],
                explicitDisableKeys: [],
              }
            }
          }
        }
      }
    }
  }

  if (mentionsCategory || priorTurnClarifiedThisGroup) {
    return { status: 'ambiguous', matchedBlockKeys: [], explicitDisableKeys: [] }
  }

  return { status: 'none', matchedBlockKeys: [], explicitDisableKeys: [] }
}

export interface ResolvedClarificationFollowUp {
  category: HelixModelCategory
  selectedBlocks: Array<{
    flowIndex: number
    blockKey: string
    modelId: string
  }>
  priorUserRequest: string
}

/**
 * Detects when the latest user turn resolves a prior assistant duplicate-FX clarification prompt
 * (e.g., user replied "Option A", "Option B", "Option 1", "PolyWham", "for chords", or "both").
 * Used by `/api/chat` to inject a concise resolution cue so local models call `modify_helix_template`
 * immediately with both the chosen block and Turn-1 song/tone/tempo tweaks instead of echoing Turn 1.
 */
export function resolveClarificationFollowUp(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  summary: DecodedPresetSummary
): ResolvedClarificationFollowUp | null {
  if (!Array.isArray(messages) || messages.length < 3) return null
  const lastIdx = messages.length - 1
  if (messages[lastIdx].role !== 'user') return null

  let prevAssistantIdx = -1
  for (let i = lastIdx - 1; i >= 0; i--) {
    if (messages[i].role === 'assistant') {
      prevAssistantIdx = i
      break
    }
  }
  if (prevAssistantIdx < 1) return null

  let prevUserText = ''
  for (let i = prevAssistantIdx - 1; i >= 0; i--) {
    if (messages[i].role === 'user') {
      prevUserText = stripPresetContext(messages[i].content)
      break
    }
  }
  const prevAssistantLower = messages[prevAssistantIdx].content.toLowerCase()
  const duplicateGroups = findDuplicateCategoryGroups(summary)

  for (const group of duplicateGroups) {
    const mentionedCount = group.blocks.filter(
      (b) =>
        prevAssistantLower.includes(b.modelId.toLowerCase()) ||
        new RegExp(`\\b${b.blockKey.toLowerCase()}\\b`).test(prevAssistantLower)
    ).length
    if (mentionedCount < 2) continue

    const intent = analyzeDuplicateTargetIntent(messages, group)
    if (
      (intent.status === 'explicit' || intent.status === 'all') &&
      intent.matchedBlockKeys.length > 0
    ) {
      const keySet = new Set(intent.matchedBlockKeys)
      const selectedBlocks = group.blocks
        .filter((b) => keySet.has(`${b.flowIndex}:${b.blockKey}`))
        .map((b) => ({
          flowIndex: b.flowIndex,
          blockKey: b.blockKey,
          modelId: b.modelId,
        }))
      if (selectedBlocks.length > 0) {
        return {
          category: group.category,
          selectedBlocks,
          priorUserRequest: prevUserText.slice(0, 240),
        }
      }
    }
  }

  return null
}

export type ModifyHelixTemplateOptions = Pick<
  RunChatOptions,
  'currentPresetDocument' | 'lockStructure' | 'targetVersion' | 'provider'
> & {
  latestUserMessage?: string
  inspectedModelIds?: string[]
  messages?: Array<{ role: 'user' | 'assistant'; content: string }>
}

export function buildLockedTopologyRefusal(
  summary: DecodedPresetSummary | undefined,
  fallbackName: string
): Record<string, unknown> {
  const presetName = summary?.name || fallbackName || 'Active Preset'
  const badge = summary?.topology?.shortBadge || '1-Flow Serial'
  const deterministicMessage = `Cannot convert **${presetName}** (\`${badge}\`) into a 2-flow, 3-bus Wet/Dry/Wet topology while **Lock Structure** is enabled, because adding parallel splits, cross-flow routing (\`P35_OutputPath2A\`), and extra Host output buses changes the preset's signal-path structure.\n\nUncheck **Lock Structure** and send your request again to rebuild this preset as a 3-bus Wet/Dry/Wet rig.`
  return {
    ok: false,
    needsClarification: true,
    lockedTopologyBlocked: true,
    currentTopology: badge,
    deterministicMessage,
    instruction:
      'STOP calling tools. Tell the user clearly that converting this preset into a 2-flow, 3-bus Wet/Dry/Wet topology requires adding parallel splits, cross-flow P35_OutputPath2A routing, and extra Host output buses, which is blocked while Lock Structure is enabled—ask them to uncheck Lock Structure and send the request again.',
  }
}

export function guardLockedGenerateHelixPreset(
  opts: Pick<RunChatOptions, 'lockStructure' | 'currentPresetDocument'>
): Record<string, unknown> | null {
  if (!opts.lockStructure || !opts.currentPresetDocument) {
    return null
  }
  const curDec = decodeHspString(serializeHspDocument(opts.currentPresetDocument))
  if (curDec.ok && curDec.summary?.topology?.isWdwFamily) {
    return {
      ok: false,
      error:
        'Generating a new preset structure (generate_helix_preset) is disabled while lockStructure=true. Because this preset already has a 3-bus W/D/W routing skeleton, call modify_helix_template immediately to tune existing block parameters and bypass states in place.',
    }
  }
  return buildLockedTopologyRefusal(curDec.summary, opts.currentPresetDocument.meta.name)
}

/**
 * Parses a JSON array (or recovers a balanced `[...]` prefix when a local LLM appends
 * stray trailing braces such as `...}]}]}`).
 */
export function parseLenientJsonArray(raw: unknown): unknown[] | null {
  if (Array.isArray(raw)) return raw
  if (typeof raw !== 'string') return null
  let s = raw.trim()
  const fenceMatch = s.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?\s*```$/i)
  if (fenceMatch) s = fenceMatch[1].trim()
  if (!s) return null
  try {
    const direct = JSON.parse(s)
    if (Array.isArray(direct)) return direct
  } catch {
    // fall through to balanced-bracket recovery
  }
  const start = s.indexOf('[')
  if (start === -1) return null
  let inStr = false
  let esc = false
  let depth = 0
  for (let i = start; i < s.length; i++) {
    const ch = s[i]
    if (inStr) {
      if (esc) {
        esc = false
      } else if (ch === '\\') {
        esc = true
      } else if (ch === '"') {
        inStr = false
      }
    } else {
      if (ch === '"') {
        inStr = true
      } else if (ch === '[' || ch === '{') {
        depth++
      } else if (ch === ']' || ch === '}') {
        // [hx-48block-guardrails-v4-3]
        if ((ch === ']' || ch === '}') && depth === 1) {
          const restTrim = s.slice(i + 1).replace(/^[\s\]\}]+/, '')
          if (restTrim.startsWith(',') && restTrim.slice(1).trimStart().charCodeAt(0) === 123) {
            const healed = extractBalancedJsonArray(s)
            if (Array.isArray(healed)) return healed
          }
        }
        depth--
        if (depth === 0) {
          const candidate = s.slice(start, i + 1)
          try {
            const parsed = JSON.parse(candidate)
            if (Array.isArray(parsed)) return parsed
          } catch {
            // continue
          }
          break
        }
      }
    }
  }
  return null
}

/**
 * Returns true only when the user explicitly requests panning Path A / Path B / Dry / Wet
 * at a Merge/Join block (avoiding false positives from dual-cab L/R panning prompts).
 */
export function userRequestsExplicitJoinPan(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  if (/\b(?:a\s*pan|b\s*pan)\b/i.test(userText)) return true
  if (
    /\b(?:merge|join)\b(?![^.\n]{0,40}\bcabs?\b)[^.\n]{0,80}\b(?:hard\s+left|hard\s+right|left\s+and\s+right|l\s*\/\s*r)\b/i.test(
      userText
    )
  ) {
    return true
  }
  if (
    /\bpan(?:ned|ning)?\b/i.test(userText) &&
    /\b(?:path\s*[12]?[ab]|branch\s*[ab]|merge|join|wet\s*\/\s*dry|dry\s*\/\s*wet)\b/i.test(userText) &&
    /\b(?:left|right|l\s*\/\s*r|hard\s+l|hard\s+r)\b/i.test(userText)
  ) {
    return true
  }
  return false
}

export function userRequestsExplicitJoinMasterLevel(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  return /\b(?:(?:merge|join)\s+(?:master\s+|output\s+|overall\s+)?level|master\s+(?:merge|join)\s+level)\b/i.test(
    userText
  )
}

function normalizeUnrequestedJoinMasterLevel(
  rawParams: Record<string, unknown>,
  allowExplicitJoinMasterLevel: boolean,
  warnings?: string[],
  contextLabel = 'P35_AppDSPJoin'
): Record<string, unknown> {
  if (allowExplicitJoinMasterLevel) return rawParams
  const clone: Record<string, unknown> = { ...rawParams }
  let hasBranchLevel = false
  let masterLevelKey: string | undefined
  for (const k of Object.keys(clone)) {
    const norm = k.toLowerCase().replace(/[^a-z0-9]/g, '')
    if (norm === 'alevel' || norm === 'blevel') hasBranchLevel = true
    if (norm === 'level') masterLevelKey = k
  }
  if (hasBranchLevel && masterLevelKey !== undefined) {
    const rawLv = clone[masterLevelKey]
    const lv = typeof rawLv === 'number' ? rawLv : Number(rawLv)
    if (Number.isFinite(lv) && lv < 0) {
      clone[masterLevelKey] = 0
      warnings?.push(
        `Normalized unrequested master Level cut (${lv} dB -> 0 dB) on ${contextLabel} because A/B branch Levels already set the blend.`
      )
    }
  }
  return clone
}

function sanitizeUnrequestedJoinHardPan(
  rawParams: Record<string, unknown>,
  allowExplicitJoinPan: boolean,
  warnings?: string[],
  contextLabel = 'P35_AppDSPJoin'
): Record<string, unknown> {
  if (allowExplicitJoinPan) return rawParams
  const clone: Record<string, unknown> = { ...rawParams }
  let aKey: string | undefined
  let bKey: string | undefined
  for (const k of Object.keys(clone)) {
    const norm = k.toLowerCase().replace(/[^a-z0-9]/g, '')
    if (norm === 'apan') aKey = k
    if (norm === 'bpan') bKey = k
  }
  const toNormPan = (v: unknown): number | undefined => {
    const n = typeof v === 'number' ? v : Number(v)
    if (!Number.isFinite(n)) return undefined
    if (n > 10 && n <= 100) return n / 100
    if (n > 1 && n <= 10) return n / 10
    return n
  }
  const aVal = aKey !== undefined ? toNormPan(clone[aKey]) : undefined
  const bVal = bKey !== undefined ? toNormPan(clone[bKey]) : undefined
  const isOppositeHardPan =
    aVal !== undefined && bVal !== undefined && Math.abs(aVal - bVal) >= 0.85
  if (isOppositeHardPan) {
    if (aKey !== undefined) clone[aKey] = 0.5
    if (bKey !== undefined) clone[bKey] = 0.5
    warnings?.push(
      `Normalized unrequested hard L/R pan on ${contextLabel} to centered stereo (A Pan=0.5, B Pan=0.5).`
    )
  }
  return clone
}


// [hx-decompose-v5-7q-s1] enforceStereoIntegrityOnPresetDocument extracted to ./stereo-doc-guard
export function applyModifyHelixTemplate(
  input: Record<string, unknown>,
  opts: ModifyHelixTemplateOptions,
  onHspGenerated?: (hsp: HspResult) => void
): Record<string, unknown> {
  const ctx = getActiveAcousticAuditContext()
  const effectiveUserText =
    (opts.messages && opts.messages.length > 0
      ? opts.messages
          .filter((m) => m.role === 'user')
          .slice(-2)
          .map((m) => stripPresetContext(m.content))
          .join('\n')
      : stripPresetContext(opts.latestUserMessage ?? '')) || ctx.userText

  let capturedHsp: HspResult | undefined
  const res = applyModifyHelixTemplateCore(input, opts, (hsp) => {
    capturedHsp = hsp
  })

  if (res && res.ok === true && capturedHsp) {
    // [hx-bugfix-audit-v5-7v]
    const modBraceIdx = capturedHsp.hspString.indexOf('{')
    const doc: HspDocument | undefined =
      modBraceIdx >= 0
        ? (() => {
            try {
              return JSON.parse(capturedHsp.hspString.slice(modBraceIdx)) as HspDocument
            } catch {
              return capturedHsp.document ? structuredClone(capturedHsp.document) : undefined
            }
          })()
        : capturedHsp.document
          ? structuredClone(capturedHsp.document)
          : undefined
    if (!doc) {
      onHspGenerated?.(capturedHsp)
      return res
    }
    const enforced = enforceAcousticSimOnPresetDocument(doc, {
      lockStructure: Boolean(opts.lockStructure),
      targetVersion: opts.targetVersion,
      userText: effectiveUserText,
      researchText: ctx.researchText,
    })
    // [hx-parity-polish-v5-7o]
    const touchedBlockKeys = new Set<string>()
    const prevFlows = opts.currentPresetDocument?.preset?.flow ?? []
    for (let fIdx = 0; fIdx < (doc.preset.flow ?? []).length; fIdx++) {
      const afterFl = doc.preset.flow[fIdx] ?? {}
      const beforeFl = prevFlows[fIdx] ?? {}
      for (const [bKey, blk] of Object.entries(afterFl)) {
        const prevBlk = beforeFl[bKey]
        // [hx-bugfix-audit-v5-7w]
        const wasEnabled = prevBlk?.['@enabled']?.value !== false
        const nowEnabled = blk?.['@enabled']?.value !== false
        if (
          !prevBlk ||
          prevBlk.slot?.[0]?.model !== blk.slot?.[0]?.model ||
          (!wasEnabled && nowEnabled)
        ) {
          touchedBlockKeys.add(`${fIdx}:${bKey}`)
        }
      }
    }
    const stereoEnforced = enforceStereoIntegrityOnPresetDocument(doc, {
      lockStructure: Boolean(opts.lockStructure),
      targetVersion: opts.targetVersion,
      userText: effectiveUserText,
      touchedBlockKeys,
    })
    // [hx-locked-dry-split-v5-9g-s2]
    const prevWarningsBeforeDrySplit = Array.isArray(res.warnings) ? (res.warnings as string[]) : []
    const drySplitEnforced = enforceLockedDryOnlySplitException(doc, {
      lockStructure: Boolean(opts.lockStructure),
      userText: effectiveUserText,
      initialDocument: opts.currentPresetDocument,
      rawUpdates: Array.isArray((input as Record<string, unknown>)?.updates)
        ? ((input as Record<string, unknown>).updates as unknown[])
        : undefined,
      existingWarnings: [
        ...prevWarningsBeforeDrySplit,
        ...enforced.warnings,
        ...stereoEnforced.warnings,
      ],
    })
    if (drySplitEnforced.skippedStructuralEdits.length > 0) {
      const prevSkipped = Array.isArray(res.skippedStructuralEdits)
        ? (res.skippedStructuralEdits as string[])
        : []
      res.skippedStructuralEdits = [...prevSkipped, ...drySplitEnforced.skippedStructuralEdits]
    }
    const combinedExtraWarnings = [
      ...enforced.warnings,
      ...stereoEnforced.warnings,
      ...drySplitEnforced.warnings,
    ]
    if (enforced.applied || stereoEnforced.applied || drySplitEnforced.applied) {
      const nextHspString = serializeHspDocument(doc)
      const redecoded = decodeHspString(nextHspString)
      if (redecoded.ok && redecoded.summary && redecoded.document) {
        capturedHsp = {
          ...capturedHsp,
          hspString: nextHspString,
          summary: redecoded.summary,
          document: redecoded.document,
        }
        const prevWarnings = Array.isArray(res.warnings) ? (res.warnings as string[]) : []
        res.warnings = [...prevWarnings, ...combinedExtraWarnings]
        if ('summary' in res && res.summary) {
          res.summary = redecoded.summary
        }
        if ('topology' in res && redecoded.summary.topology) {
          res.topology = redecoded.summary.topology.shortBadge
        }
        const drySplitTouchedSet = new Set(drySplitEnforced.touchedSplitJoinKeys)
        const wasCompactStringBlocks =
          opts.provider === 'local' &&
          Array.isArray(res.finalBlocks) &&
          (res.finalBlocks.length === 0 || typeof res.finalBlocks[0] === 'string')
        res.finalBlocks = wasCompactStringBlocks
          ? redecoded.summary.flows.flatMap((f) =>
              f.blocks
                .filter(
                  (b) =>
                    (b.type !== 'input' &&
                      b.type !== 'output' &&
                      b.type !== 'split' &&
                      b.type !== 'join') ||
                    drySplitTouchedSet.has(`${f.flowIndex}:${b.blockKey}`)
                )
                .map(
                  (b) =>
                    `${f.flowIndex}:${b.blockKey} (${b.type}): ${b.slots
                      .map((s) => s.modelId)
                      .join(' + ')} [${b.enabled ? 'ON' : 'OFF'}]`
                )
            )
          : redecoded.summary.flows.flatMap((f) =>
              f.blocks.map((b) => ({
                flowIndex: f.flowIndex,
                blockKey: b.blockKey,
                type: b.type,
                path: b.path,
                position: b.position,
                enabled: b.enabled,
                models: b.slots.map((s) => s.modelId),
              }))
            )
      }
    } else if (combinedExtraWarnings.length > 0) {
      const prevWarnings = Array.isArray(res.warnings) ? (res.warnings as string[]) : []
      res.warnings = [...prevWarnings, ...combinedExtraWarnings]
    }
    // [hx-hardening-v5-7r-s4]
    // [hx-bugfix-audit-v5-7s]
    const finalDocForInfo =
      capturedHsp.document ??
      (() => {
        try {
          const braceIdx = capturedHsp.hspString.indexOf('{')
          return braceIdx >= 0 ? (JSON.parse(capturedHsp.hspString.slice(braceIdx)) as HspDocument) : undefined
        } catch {
          return undefined
        }
      })()
    if (finalDocForInfo?.preset?.flow) {
      const { cursor: refreshedCursor } = computePresetFocusCursor(finalDocForInfo.preset.flow)
      finalDocForInfo.preset.cursor = refreshedCursor
      capturedHsp = {
        ...capturedHsp,
        document: finalDocForInfo,
        hspString: serializeHspDocument(finalDocForInfo),
        presetInfo: buildPresetInfoMetadata(finalDocForInfo, {
          userPrompt: effectiveUserText,
        }),
      }
    }
    onHspGenerated?.(capturedHsp)
  }
  return res
}

function applyModifyHelixTemplateCore(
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
  const preInsertedSplitJoinKeys = new Set<string>()
  const preInsertedFxBlockKeys = new Set<string>()

  const ALLOC_SPLIT_MODELS = new Set([
    'P35_AppDSPSplitY',
    'P35_AppDSPSplitAB',
    'P35_AppDSPSplitXOver',
    'P35_AppDSPSplitDyn',
  ])
  const allocateNextBlockKey = (fl: Record<string, HspBlock>): string => {
    for (let n = 0; n < 100; n++) {
      const cand = `b${String(n).padStart(2, '0')}`
      if (!(cand in fl)) return cand
    }
    return `b${Object.keys(fl).length}`
  }
  const joinUserIntentText =
    opts.messages && opts.messages.length > 0
      ? opts.messages
          .filter((m) => m.role === 'user')
          .slice(-2)
          .map((m) => stripPresetContext(m.content))
          .join('\n')
      : stripPresetContext(opts.latestUserMessage ?? '')
  const allowExplicitJoinPan = userRequestsExplicitJoinPan(joinUserIntentText)
  const allowExplicitJoinMasterLevel = userRequestsExplicitJoinMasterLevel(joinUserIntentText)

  const buildHydratedParamMap = (
    modelId: string,
    rawParams?: Record<string, unknown>
  ): Record<string, HspParamValue> => {
    const routingDefaults: Record<string, number | boolean | string> =
      modelId === 'P35_AppDSPSplitY'
        ? { BalanceA: 0.5, BalanceB: 0.5, enable: true }
        : modelId === 'P35_AppDSPSplitAB'
          ? { RouteTo: 0.5, enable: true }
          : modelId === 'P35_AppDSPSplitXOver'
            ? { Frequency: 650, Reverse: false, enable: true }
            : modelId === 'P35_AppDSPSplitDyn'
              ? { Threshold: -30, Attack: 0.01, Decay: 0.2, Reverse: false, enable: true }
              : modelId === 'P35_AppDSPJoin'
                ? {
                    'A Level': 0,
                    'B Level': 0,
                    'A Pan': 0.5,
                    'B Pan': 0.5,
                    'B Polarity': false,
                    Level: 0,
                    enable: true,
                  }
                : {}
    let sanitizedParams = rawParams
    if (modelId === 'P35_AppDSPJoin' && sanitizedParams) {
      sanitizedParams = sanitizeUnrequestedJoinHardPan(
        sanitizedParams,
        allowExplicitJoinPan,
        warnings,
        'insertBlocks P35_AppDSPJoin'
      )
      sanitizedParams = normalizeUnrequestedJoinMasterLevel(
        sanitizedParams,
        allowExplicitJoinMasterLevel,
        warnings,
        'insertBlocks P35_AppDSPJoin'
      )
    }
    const cleanedParams: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(sanitizedParams ?? {})) {
      if (v === null || v === undefined) continue
      cleanedParams[k] = v
    }
    const mEntry = getModel(modelId)
    if (mEntry) {
      const canonByLower = new Map(
        Object.keys(mEntry.params).map((pk) => [pk.toLowerCase(), pk] as const)
      )
      for (const k of Object.keys(cleanedParams)) {
        if (k in mEntry.params) continue
        const kl = k.toLowerCase()
        if (kl === 'feedback' && 'FeedbackA' in mEntry.params && 'FeedbackB' in mEntry.params) {
          if (cleanedParams.FeedbackA === undefined) cleanedParams.FeedbackA = cleanedParams[k]
          if (cleanedParams.FeedbackB === undefined) cleanedParams.FeedbackB = cleanedParams[k]
          delete cleanedParams[k]
          continue
        }
        const canonKey = canonByLower.get(kl)
        if (canonKey && !(canonKey in cleanedParams)) {
          cleanedParams[canonKey] = cleanedParams[k]
          delete cleanedParams[k]
        }
      }
    }
    const mergedRaw: Record<string, unknown> = {
      ...routingDefaults,
      ...cleanedParams,
    }
    if (modelId.includes('Delay') && typeof mergedRaw.Headroom === 'number' && mergedRaw.Headroom < 0) {
      mergedRaw.Headroom = 0
    }
    const clamped = validateAndClampParams(modelId, mergedRaw)
    if (modelId.includes('Delay') && typeof clamped.Headroom === 'number' && clamped.Headroom < 0) {
      clamped.Headroom = 0
    }
    if (
      mEntry?.category === 'delay' &&
      !userExplicitlyRequestsDelayOscillation(joinUserIntentText)
    ) {
      const fbCeiling = getSafeDelayFeedbackCeiling(modelId)
      for (const fbKey of ['Feedback', 'FeedbackA', 'FeedbackB', 'LFeedback', 'RFeedback'] as const) {
        if (typeof clamped[fbKey] === 'number' && (clamped[fbKey] as number) > fbCeiling) {
          clamped[fbKey] = fbCeiling
          warnings.push(
            `Capped ${fbKey} to ${fbCeiling} on inserted ${modelId} to prevent runaway delay self-oscillation.`
          )
        }
      }
    }
    const out: Record<string, HspParamValue> = {}
    for (const [k, v] of Object.entries(clamped)) {
      out[k] = { value: v }
    }
    return out
  }
  const parseMaybeJsonArray = (raw: unknown): unknown[] => {
    return parseLenientJsonArray(raw) ?? []
  }
  const removeBlocksInput = parseMaybeJsonArray(input.removeBlocks)
  const insertBlocksInput = parseMaybeJsonArray(input.insertBlocks)
  const updatesInput = parseMaybeJsonArray(input.updates)
  const insertedParallelPath1Fx: Array<{
    flowIndex: number
    blockKey: string
    modelId: string
    category: string
    hadExplicitParams: boolean
  }> = []
  const structuralFlowsModified = new Set<number>()
  const insertAnchorBlockKeys = new Set<string>()
  const insertedFxCategoriesByFlow = new Map<number, Set<string>>()

  // Structural Pre-Pass 1: Remove requested blocks when unlocked
  if (removeBlocksInput.length > 0) {
    for (const rawRem of removeBlocksInput) {
      if (!rawRem || typeof rawRem !== 'object' || Array.isArray(rawRem)) continue
      const rem = rawRem as { flowIndex?: number; blockKey?: string }
      const fIdx = typeof rem.flowIndex === 'number' ? rem.flowIndex : 0
      const bKey = String(rem.blockKey ?? '')
        .trim()
        .replace(/^\d+:/, '')
      if (lockStructure) {
        skippedStructuralEdits.push(
          `Skipped removing block ${fIdx}:${bKey} while lockStructure=true`
        )
        continue
      }
      const fl = doc.preset.flow[fIdx]
      const targetBlk = fl?.[bKey]
      if (!fl || !targetBlk) {
        skippedStructuralEdits.push(`Block ${fIdx}:${bKey} not found for removal`)
        continue
      }
      if ((targetBlk.type === 'input' || targetBlk.type === 'output') && targetBlk.path === 0) {
        skippedStructuralEdits.push(
          `Skipped removing primary Path A ${targetBlk.type} ${fIdx}:${bKey}`
        )
        continue
      }
      delete fl[bKey]
      structuralFlowsModified.add(fIdx)
    }
  }

  // Structural Pre-Pass 2: Insert requested split, join, or path 0/1 blocks when unlocked
  if (insertBlocksInput.length > 0) {
    for (const rawIns of insertBlocksInput) {
      if (!rawIns || typeof rawIns !== 'object' || Array.isArray(rawIns)) continue
      const ins = rawIns as {
        flowIndex?: number
        path?: number
        position?: number
        afterBlockKey?: string
        beforeBlockKey?: string
        model?: string
        enabled?: boolean
        params?: Record<string, unknown>
        dualCabSlot?: {
          modelId?: string
          model?: string
          params?: Record<string, unknown>
        }
      }
      const fIdx = typeof ins.flowIndex === 'number' ? ins.flowIndex : 0
      const rawModel = String(ins.model ?? '').trim()
      if (lockStructure) {
        skippedStructuralEdits.push(
          `Skipped inserting ${rawModel || 'block'} on flow ${fIdx} while lockStructure=true`
        )
        continue
      }
      const fl = doc.preset.flow[fIdx]
      if (!fl || !rawModel) {
        skippedStructuralEdits.push(
          `Invalid insertBlocks target flow=${fIdx} model="${rawModel}"`
        )
        continue
      }
      let normModelId = normalizeRoutingModelAlias(rawModel)
      let bType: HspBlock['type'] = 'fx'
      let targetPath: 0 | 1 = ins.path === 1 ? 1 : 0
      if (ALLOC_SPLIT_MODELS.has(normModelId)) {
        bType = 'split'
        targetPath = 0
      } else if (normModelId === 'P35_AppDSPJoin') {
        bType = 'join'
        targetPath = 0
      } else {
        if (isLegacyPre350CabModelId(normModelId)) {
          const migratedInsCab = resolveLegacyPre350CabModel(normModelId, targetVersion)
          if (migratedInsCab) {
            warnings.push(
              `Converted legacy pre-3.50 Helix/Hybrid cab "${normModelId}" to "${migratedInsCab.model}" in insertBlocks.`
            )
            normModelId = migratedInsCab.model
          }
        }
        if (isInternalNonSelectableModel(normModelId)) {
          skippedStructuralEdits.push(
            `Skipped internal harness/placeholder "${normModelId}" in insertBlocks`
          )
          warnings.push(
            `Omitted internal harness/placeholder "${normModelId}" from insertBlocks.`
          )
          continue
        }
        if (isUnsupportedHardwareLoopOrLooperModel(normModelId)) {
          skippedStructuralEdits.push(
            `Skipped unsupported hardware FX Loop / Looper "${normModelId}" in insertBlocks`
          )
          warnings.push(
            `Omitted "${normModelId}" — Helix Stadium Native is a DAW plugin; handle external hardware FX loops or loopers on your DAW track.`
          )
          continue
        }
        if (
          isStrippedAmpPreampModel(normModelId) &&
          !userExplicitlyRequestsPreampBlock(joinUserIntentText)
        ) {
          const promotedAmp = resolveFullAmpHeadForPreamp(normModelId, targetVersion)
          if (promotedAmp) {
            warnings.push(
              `Promoted stripped preamp "${normModelId}" to full amp head "${promotedAmp}" in insertBlocks.`
            )
            normModelId = promotedAmp
          }
        }
        if (
          isFreeRunningOscillatorModel(normModelId) &&
          !userExplicitlyRequestsDroneGenerator(joinUserIntentText)
        ) {
          const replacementSynth = 'HD2_SynthSubtractiveStereo'
          if (getModel(replacementSynth)) {
            warnings.push(
              `Replaced free-running drone oscillator "${normModelId}" with guitar-tracked "${replacementSynth}" in insertBlocks.`
            )
            normModelId = replacementSynth
          }
        }
        if (
          normModelId === 'HX2_ImpulseResponseWithPan' &&
          !userExplicitlyRequestsIrBlock(joinUserIntentText)
        ) {
          warnings.push(
            'Replaced unrequested external IR loader "HX2_ImpulseResponseWithPan" with built-in "HD2_CabMicIr_4x12BritV30WithPan" in insertBlocks.'
          )
          normModelId = 'HD2_CabMicIr_4x12BritV30WithPan'
        }
        const mEntry = getModel(normModelId)
        if (!mEntry || !isModelAllowedForVersion(mEntry, targetVersion)) {
          skippedStructuralEdits.push(
            `Skipped unverified/disallowed model "${rawModel}" in insertBlocks (targetVersion=${targetVersion})`
          )
          continue
        }
        if (
          userMentionsIntroLicense(joinUserIntentText) &&
          isModelRestrictedInIntroLicense(normModelId)
        ) {
          skippedStructuralEdits.push(
            `Skipped Intro-restricted model "${normModelId}" in insertBlocks (Pitch/Synth, Wah/Filter, and Volume/Pan are unavailable in Helix Stadium Native Intro)`
          )
          warnings.push(
            `Skipped Intro-restricted model "${normModelId}" because Helix Stadium Native Intro omits Pitch/Synth, Wah/Filter, and Volume/Pan.`
          )
          continue
        }
        bType =
          mEntry.type === 'amp' || mEntry.category === 'amp'
            ? 'amp'
            : mEntry.type === 'cab' || mEntry.category === 'cab'
              ? 'cab'
              : 'fx'
      }

      const pathBlocks = Object.values(fl)
        .filter((b) => b.path === targetPath && b.position >= 1 && b.position <= 12)
        .sort((a, b) => a.position - b.position)
      const normAfterKey =
        typeof ins.afterBlockKey === 'string' ? ins.afterBlockKey.trim().replace(/^\d+:/, '') : ''
      const normBeforeKey =
        typeof ins.beforeBlockKey === 'string' ? ins.beforeBlockKey.trim().replace(/^\d+:/, '') : ''
      let insertPos: number
      if (normAfterKey && fl[normAfterKey]) {
        insertAnchorBlockKeys.add(`${fIdx}:${normAfterKey}`)
        insertPos = Math.max(1, Math.min(12, fl[normAfterKey].position + 1))
      } else if (normBeforeKey && fl[normBeforeKey]) {
        insertAnchorBlockKeys.add(`${fIdx}:${normBeforeKey}`)
        insertPos = Math.max(1, Math.min(12, fl[normBeforeKey].position))
      } else if (typeof ins.position === 'number' && Number.isFinite(ins.position)) {
        insertPos = Math.max(1, Math.min(12, Math.round(ins.position)))
      } else {
        const maxPos = pathBlocks.reduce((mx, b) => Math.max(mx, b.position), 0)
        insertPos = Math.max(1, Math.min(12, maxPos + 1))
      }

      const occupied = new Set(pathBlocks.map((b) => b.position))
      if (occupied.has(insertPos)) {
        let freeSlot = -1
        for (let p = insertPos + 1; p <= 12; p++) {
          if (!occupied.has(p)) {
            freeSlot = p
            break
          }
        }
        if (freeSlot === -1) {
          skippedStructuralEdits.push(
            `Cannot insert ${normModelId} at ${fIdx}:${targetPath}:${insertPos} (no free slot <= 12)`
          )
          continue
        }
        for (const pb of pathBlocks) {
          if (pb.position >= insertPos && pb.position < freeSlot) {
            pb.position += 1
          }
        }
      }

      const newKey = allocateNextBlockKey(fl)
      const rawParamsObj =
        ins.params && typeof ins.params === 'object' && !Array.isArray(ins.params)
          ? (ins.params as Record<string, unknown>)
          : undefined
      let resolvedDualSlotModelId = ''
      let rawDualSlotParams: Record<string, unknown> | undefined
      if (bType === 'cab' && ins.dualCabSlot && typeof ins.dualCabSlot === 'object') {
        const candDualRaw = String(ins.dualCabSlot.modelId ?? ins.dualCabSlot.model ?? '').trim()
        if (candDualRaw && !isRightSlotNoCabSpecifier(candDualRaw) && !isInternalNonSelectableModel(candDualRaw)) {
          let candDual = candDualRaw
          if (isLegacyPre350CabModelId(candDual)) {
            const migDual = resolveLegacyPre350CabModel(candDual, targetVersion)
            if (migDual) {
              warnings.push(
                `Converted legacy pre-3.50 right-slot cab "${candDual}" to "${migDual.model}" in insertBlocks.`
              )
              candDual = migDual.model
            }
          }
          if (candDual === 'HX2_ImpulseResponseWithPan' && !userExplicitlyRequestsIrBlock(joinUserIntentText)) {
            candDual = normModelId.startsWith('HD2_CabMicIr_') ? normModelId : 'HD2_CabMicIr_4x12BritV30WithPan'
            warnings.push(
              `Replaced unrequested right-slot external IR loader with built-in cab "${candDual}" in insertBlocks.`
            )
          }
          const dualEntry = getModel(candDual)
          if (dualEntry && isModelAllowedForVersion(dualEntry, targetVersion)) {
            resolvedDualSlotModelId = candDual
            rawDualSlotParams =
              ins.dualCabSlot.params &&
              typeof ins.dualCabSlot.params === 'object' &&
              !Array.isArray(ins.dualCabSlot.params)
                ? (ins.dualCabSlot.params as Record<string, unknown>)
                : undefined
          }
        }
      }
      const isInsertedDualCab = Boolean(bType === 'cab' && resolvedDualSlotModelId)
      const slot0InitParams = isInsertedDualCab
        ? { Pan: 0.0, ...(rawParamsObj ?? {}) }
        : rawParamsObj
      const builtSlots: HspBlock['slot'] = [
        {
          ...(isInsertedDualCab ? ({ '@enabled': true } as Record<string, unknown>) : {}),
          model: normModelId,
          params: buildHydratedParamMap(normModelId, slot0InitParams),
        } as HspBlock['slot'][number],
      ]
      if (isInsertedDualCab) {
        builtSlots.push({
          ...({ '@enabled': true } as Record<string, unknown>),
          model: resolvedDualSlotModelId,
          params: buildHydratedParamMap(resolvedDualSlotModelId, {
            Pan: 1.0,
            ...(rawDualSlotParams ?? {}),
          }),
        } as HspBlock['slot'][number])
        // [hx-bugfix-audit-v5-7w]
        const s0Params = builtSlots[0].params
        const s1Params = builtSlots[1].params
        const pan0 = typeof s0Params.Pan?.value === 'number' ? s0Params.Pan.value : 0.0
        const pan1 = typeof s1Params.Pan?.value === 'number' ? s1Params.Pan.value : 1.0
        if (Math.abs(pan0 - pan1) < 0.1) {
          s0Params.Pan = { ...(s0Params.Pan ?? {}), value: 0.0 }
          s1Params.Pan = { ...(s1Params.Pan ?? {}), value: 1.0 }
          warnings.push(
            `Auto-panned inserted Dual Cab ${fIdx}:${newKey} to Left (0.0) / Right (1.0) to preserve stereo width.`
          )
        }
        const d0 = typeof s0Params.Delay?.value === 'number' ? s0Params.Delay.value : 0
        const d1 = typeof s1Params.Delay?.value === 'number' ? s1Params.Delay.value : 0
        if (d0 > 0 && d1 > 0) {
          if (Math.abs(d0 - d1) < 1e-6) {
            s0Params.Delay = { ...(s0Params.Delay ?? {}), value: 0 }
          } else {
            const minD = Math.min(d0, d1)
            s0Params.Delay = { ...(s0Params.Delay ?? {}), value: Number((d0 - minD).toFixed(6)) }
            s1Params.Delay = { ...(s1Params.Delay ?? {}), value: Number((d1 - minD).toFixed(6)) }
          }
          warnings.push(
            `Anchored one Dual-Cab slot to 0 ms on inserted ${fIdx}:${newKey} for zero pick-attack Haas latency.`
          )
        }
        const allowSameMicsIns =
          /\b(?:same\s+mic\s+on\s+both|identical\s+mics?|both\s+(?:slots?|cabs?)\s+(?:with|using)\s+(?:the\s+)?same\s+mic)\b/i.test(
            joinUserIntentText
          )
        if (
          !allowSameMicsIns &&
          normModelId === resolvedDualSlotModelId &&
          normModelId.startsWith('HD2_CabMicIr_')
        ) {
          const m0Val = s0Params.Mic?.value
          const m1Val = s1Params.Mic?.value
          const sameMic = m0Val !== undefined && m1Val !== undefined && String(m0Val) === String(m1Val)
          const a0 = typeof s0Params.Angle?.value === 'number' ? s0Params.Angle.value : 0
          const a1 = typeof s1Params.Angle?.value === 'number' ? s1Params.Angle.value : 0
          const dist0 = typeof s0Params.Distance?.value === 'number' ? s0Params.Distance.value : 2.0
          const dist1 = typeof s1Params.Distance?.value === 'number' ? s1Params.Distance.value : 2.0
          const pos0 = typeof s0Params.Position?.value === 'number' ? s0Params.Position.value : 0.25
          const pos1 = typeof s1Params.Position?.value === 'number' ? s1Params.Position.value : 0.25
          if (sameMic && a0 === a1 && Math.abs(dist0 - dist1) < 0.5 && Math.abs(pos0 - pos1) < 0.15) {
            const comp = resolveComplementaryCabMicIndex(resolvedDualSlotModelId, m0Val)
            if (comp) {
              s1Params.Mic = { ...(s1Params.Mic ?? {}), value: comp.index }
              const nextDist = Math.min(12, Math.max(1, Math.round((dist0 + 1.0) * 4) / 4))
              if (rawDualSlotParams?.Distance === undefined || Math.abs(dist0 - dist1) < 0.25) {
                s1Params.Distance = { ...(s1Params.Distance ?? {}), value: nextDist }
              }
              warnings.push(
                `Paired complementary right-slot mic "${comp.label}" on inserted Dual Cab ${fIdx}:${newKey}.`
              )
            }
          }
        }
      }
      // [hx-bugfix-audit-v5-7v]
      const insModelEntry = getModel(normModelId)
      const rawInsTrailsKey =
        !isInsertedDualCab && rawParamsObj
          ? Object.keys(rawParamsObj).find((k) => k.toLowerCase() === 'trails')
          : undefined
      const wantsInsertedHarnessTrails =
        Boolean(rawInsTrailsKey) &&
        !(insModelEntry && rawInsTrailsKey! in insModelEntry.params) &&
        Boolean(
          insModelEntry?.harnessParams?.includes('Trails') ||
            insModelEntry?.category === 'delay' ||
            insModelEntry?.category === 'reverb' ||
            normModelId === 'VIC_DelayPolySustain'
        )
      fl[newKey] = {
        '@enabled': { value: ins.enabled !== false },
        harness: isInsertedDualCab
          ? {
              '@enabled': { value: true },
              params: {
                CpuMonitor: { value: false },
                EvtIdx: { value: -1 },
                bypass: { value: false },
                dual: { value: true },
                upper: { value: true },
              },
            }
          : wantsInsertedHarnessTrails
            ? {
                '@enabled': { value: true },
                params: {
                  Trails: { value: Boolean(rawParamsObj![rawInsTrailsKey!]) },
                },
              }
            : { '@enabled': { value: true } },
        path: targetPath,
        position: insertPos,
        slot: builtSlots,
        type: bType,
      }
      const compKey = `${fIdx}:${newKey}`
      if (bType === 'split' || bType === 'join') {
        preInsertedSplitJoinKeys.add(compKey)
      } else {
        preInsertedFxBlockKeys.add(compKey)
        const insCat = getModel(normModelId)?.category ?? bType
        if (!insertedFxCategoriesByFlow.has(fIdx)) {
          insertedFxCategoriesByFlow.set(fIdx, new Set<string>())
        }
        insertedFxCategoriesByFlow.get(fIdx)!.add(insCat)
        if (targetPath === 1 && bType === 'fx') {
          insertedParallelPath1Fx.push({
            flowIndex: fIdx,
            blockKey: newKey,
            modelId: normModelId,
            category: insCat,
            hadExplicitParams: Boolean(rawParamsObj && Object.keys(rawParamsObj).length > 0),
          })
        }
      }
      structuralFlowsModified.add(fIdx)
    }
  }

  // Structural Pre-Pass 3: Re-wire bidirectional split/join/path:1 endpoints & branches
  for (const fIdx of structuralFlowsModified) {
    const fl = doc.preset.flow[fIdx]
    if (!fl) continue
    const entries = Object.entries(fl)
    const path1Proc = entries
      .filter(([, b]) => b.path === 1 && b.position >= 1 && b.position <= 12)
      .sort((a, b) => a[1].position - b[1].position)
    const routingSorted = entries
      .filter(([, b]) => b.type === 'split' || b.type === 'join')
      .sort((a, b) =>
        a[1].position !== b[1].position
          ? a[1].position - b[1].position
          : a[1].type === 'split'
            ? -1
            : 1
      )
    let path1InEntry = entries.find(([, b]) => b.type === 'input' && b.path === 1)
    let path1OutEntry = entries.find(([, b]) => b.type === 'output' && b.path === 1)

    let simOpen = false
    let hasLeadingJoinWithoutSplit = false
    for (const [, rb] of routingSorted) {
      if (rb.type === 'split') {
        simOpen = true
      } else {
        if (!simOpen) hasLeadingJoinWithoutSplit = true
        simOpen = false
      }
    }

    if (hasLeadingJoinWithoutSplit && !path1InEntry) {
      const inKey = allocateNextBlockKey(fl)
      fl[inKey] = {
        '@enabled': { value: true },
        harness: { '@enabled': { value: true } },
        path: 1,
        position: 0,
        slot: [{ model: 'C63_InputNone', params: buildHydratedParamMap('C63_InputNone') }],
        type: 'input',
      }
      path1InEntry = [inKey, fl[inKey]]
    } else if (
      !hasLeadingJoinWithoutSplit &&
      path1InEntry &&
      path1InEntry[1].slot?.[0]?.model === 'C63_InputNone' &&
      routingSorted.some(([, b]) => b.type === 'split')
    ) {
      delete fl[path1InEntry[0]]
      path1InEntry = undefined
    }

    for (const [, b] of Object.entries(fl)) {
      if (
        b.type === 'split' ||
        b.type === 'join' ||
        (b.type === 'input' && b.path === 1) ||
        (b.type === 'output' && b.path === 1)
      ) {
        delete b.endpoint
        delete b.branch
      }
    }

    // Clamp out-of-span Path B (path: 1) blocks into their Split -> Join span when no standalone Path B input exists
    if (!hasLeadingJoinWithoutSplit && !path1InEntry && path1Proc.length > 0) {
      const splitSpans: Array<{ splitPos: number; endPos: number; hasJoin: boolean }> = []
      let pendingSplitPos: number | undefined
      for (const [, rb] of routingSorted) {
        if (rb.type === 'split') {
          pendingSplitPos = rb.position
        } else if (rb.type === 'join' && pendingSplitPos !== undefined) {
          splitSpans.push({ splitPos: pendingSplitPos, endPos: rb.position, hasJoin: true })
          pendingSplitPos = undefined
        }
      }
      if (pendingSplitPos !== undefined) {
        splitSpans.push({ splitPos: pendingSplitPos, endPos: 12, hasJoin: false })
      }
      if (splitSpans.length > 0) {
        const usedPath1Pos = new Set(path1Proc.map(([, b]) => b.position))
        let clampedAnyPath1 = false
        for (const [pKey, pb] of path1Proc) {
          const inAnySpan = splitSpans.some((s) => pb.position >= s.splitPos && pb.position <= s.endPos)
          if (inAnySpan) continue
          let targetSpan = splitSpans[0]
          if (pb.position > splitSpans[splitSpans.length - 1].endPos) {
            targetSpan = splitSpans[splitSpans.length - 1]
          } else {
            let bestDist = Infinity
            for (const s of splitSpans) {
              const dist = Math.min(Math.abs(pb.position - s.splitPos), Math.abs(pb.position - s.endPos))
              if (dist < bestDist) {
                bestDist = dist
                targetSpan = s
              }
            }
          }
          const innerMin = Math.min(targetSpan.splitPos + 1, targetSpan.endPos)
          const innerMax =
            targetSpan.hasJoin && targetSpan.endPos > targetSpan.splitPos + 1
              ? targetSpan.endPos - 1
              : targetSpan.endPos
          const candidates: number[] = []
          for (let pos = innerMin; pos <= innerMax; pos++) candidates.push(pos)
          for (let pos = targetSpan.splitPos; pos <= targetSpan.endPos; pos++) {
            if (!candidates.includes(pos)) candidates.push(pos)
          }
          for (let pos = targetSpan.splitPos; pos <= 12; pos++) {
            if (!candidates.includes(pos)) candidates.push(pos)
          }
          usedPath1Pos.delete(pb.position)
          const chosenPos = candidates.find((pos) => !usedPath1Pos.has(pos))
          if (chosenPos !== undefined) {
            const prevPos = pb.position
            pb.position = chosenPos
            usedPath1Pos.add(chosenPos)
            clampedAnyPath1 = true
            warnings.push(
              `Clamped Path B block ${fIdx}:${pKey} from position ${prevPos} to ${chosenPos} inside Split(${targetSpan.splitPos})..Join(${targetSpan.endPos}) span.`
            )
          } else {
            usedPath1Pos.add(pb.position)
          }
        }
        if (clampedAnyPath1) {
          path1Proc.sort((a, b) => a[1].position - b[1].position)
        }
      }
    }

    type OpenParallelNode = { kind: 'split' | 'input'; key: string; pos: number }
    let openNode: OpenParallelNode | undefined = path1InEntry
      ? { kind: 'input', key: path1InEntry[0], pos: 0 }
      : undefined

    for (const [rKey, rBlk] of routingSorted) {
      if (rBlk.type === 'split') {
        openNode = { kind: 'split', key: rKey, pos: rBlk.position }
      } else if (rBlk.type === 'join') {
        if (openNode && fl[openNode.key]) {
          fl[openNode.key].endpoint = rKey
          rBlk.endpoint = openNode.key
          if (openNode.kind === 'split') {
            const firstSpanB = path1Proc.find(
              ([, pb]) => pb.position >= openNode!.pos && pb.position <= rBlk.position
            )
            if (firstSpanB) {
              fl[openNode.key].branch = firstSpanB[0]
            }
          }
        }
        openNode = undefined
      }
    }

    const needsPath1Output =
      Boolean(openNode) || (routingSorted.length === 0 && path1Proc.length > 0)
    if (needsPath1Output) {
      if (!path1OutEntry) {
        const outKey = allocateNextBlockKey(fl)
        fl[outKey] = {
          '@enabled': { value: true },
          harness: { '@enabled': { value: true } },
          path: 1,
          position: 13,
          slot: [
            {
              model: 'C63_OutputHost',
              params: buildHydratedParamMap('C63_OutputHost', { gain: 0, pan: 0.5 }),
            },
          ],
          type: 'output',
        }
        path1OutEntry = [outKey, fl[outKey]]
      }
      if (openNode && fl[openNode.key] && path1OutEntry) {
        fl[openNode.key].endpoint = path1OutEntry[0]
        path1OutEntry[1].endpoint = openNode.key
        if (openNode.kind === 'split') {
          const firstPostSplitB = path1Proc.find(([, pb]) => pb.position >= openNode!.pos)
          if (firstPostSplitB) {
            fl[openNode.key].branch = firstPostSplitB[0]
          }
        }
      } else if (path1InEntry && path1OutEntry) {
        if (!fl[path1InEntry[0]].endpoint) {
          fl[path1InEntry[0]].endpoint = path1OutEntry[0]
        }
        path1OutEntry[1].endpoint = path1InEntry[0]
      }
    } else if (
      path1OutEntry &&
      path1OutEntry[1].slot?.[0]?.model === 'C63_OutputHost'
    ) {
      delete fl[path1OutEntry[0]]
    }
  }

  const rawUpdates: Array<Record<string, unknown> | unknown> = []
  if (updatesInput.length > 0) {
    for (const upd of updatesInput) {
      if (!upd || typeof upd !== 'object' || Array.isArray(upd)) {
        rawUpdates.push(upd)
        continue
      }
      const clone = { ...(upd as Record<string, unknown>) }
      const flowIdx = typeof clone.flowIndex === 'number' ? clone.flowIndex : 0
      const blockKey = String(clone.blockKey ?? '')
        .trim()
        .replace(/^\d+:/, '')
      clone.blockKey = blockKey
      const targetBlock = doc.preset.flow[flowIdx]?.[blockKey]
      const canExpandCabSlots =
        targetBlock?.type === 'cab' &&
        Array.isArray(targetBlock.slot) &&
        (targetBlock.slot.length >= 2 || !lockStructure)
      const pObj =
        clone.params && typeof clone.params === 'object' && !Array.isArray(clone.params)
          ? (clone.params as Record<string, unknown>)
          : undefined
      if (
        canExpandCabSlots &&
        clone.slotIndex === undefined &&
        pObj &&
        ((pObj.slot0 && typeof pObj.slot0 === 'object' && !Array.isArray(pObj.slot0)) ||
          (pObj.slot1 && typeof pObj.slot1 === 'object' && !Array.isArray(pObj.slot1)))
      ) {
        const sharedParams: Record<string, unknown> = {}
        for (const [k, v] of Object.entries(pObj)) {
          if (k !== 'slot0' && k !== 'slot1') sharedParams[k] = v
        }
        for (const [slotKey, sIdx] of [
          ['slot0', 0],
          ['slot1', 1],
        ] as const) {
          const rawSlot = pObj[slotKey]
          if (!rawSlot || typeof rawSlot !== 'object' || Array.isArray(rawSlot)) continue
          const slotRec = rawSlot as Record<string, unknown>
          const slotModel =
            typeof slotRec.model === 'string'
              ? slotRec.model
              : typeof slotRec.modelId === 'string'
                ? slotRec.modelId
                : typeof clone.model === 'string'
                  ? clone.model
                  : undefined
          const nestedParams =
            slotRec.params && typeof slotRec.params === 'object' && !Array.isArray(slotRec.params)
              ? (slotRec.params as Record<string, unknown>)
              : Object.fromEntries(
                  Object.entries(slotRec).filter(([k]) => k !== 'model' && k !== 'modelId')
                )
          rawUpdates.push({
            ...clone,
            slotIndex: sIdx,
            ...(slotModel !== undefined ? { model: slotModel } : {}),
            params: { ...sharedParams, ...nestedParams },
          })
        }
        continue
      }
      rawUpdates.push(clone)
    }
  }
  const blockedUpdateIndices = new Set<number>()
  const stripParamsUpdateIndices = new Set<number>()
  const allExplicitDisableKeys = new Set<string>()

  const strippedLatestUserMsg =
    opts.messages && opts.messages.length > 0
      ? getLatestUserMessage(opts.messages)
      : stripPresetContext(opts.latestUserMessage ?? '')

  const intentInput: string | Array<{ role: 'user' | 'assistant'; content: string }> =
    opts.messages && opts.messages.length > 0 ? opts.messages : strippedLatestUserMsg

  // [hx-locked-solo2-fixes-v5-9h-s2]
  const SCORE_FX_PARAM_ALIASES: Record<string, string[]> = {
    feedback: ['Feedback', 'FeedbackA', 'FeedbackB'],
    fbk: ['Feedback', 'FeedbackA'],
    time: ['Time', 'TimeA'],
    delaytime: ['Time', 'TimeA'],
    sync: ['SyncSelect1'],
    sync1: ['SyncSelect1'],
    sync2: ['SyncSelect2'],
    tsync: ['TempoSync1'],
    tsync1: ['TempoSync1'],
    temposync: ['TempoSync1'],
    tsync2: ['TempoSync2'],
    predly: ['Predelay', 'PreDelay'],
    predelay: ['Predelay', 'PreDelay'],
    locut: ['LowCut'],
    lowcutfreq: ['LowCut'],
    hicut: ['HighCut'],
    highcutfreq: ['HighCut'],
    modrate: ['ModRate', 'Rate'],
    moddepth: ['ModDepth', 'Depth'],
  }

  const scoreFxParamMatch = (
    modelId: string | undefined,
    rawParamObj: Record<string, unknown>
  ): { total: number; matched: number; specificTotal: number; specificMatched: number } => {
    const dspEntries = Object.entries(rawParamObj).filter(([k]) => {
      const kl = k.toLowerCase()
      return kl !== '@enabled' && kl !== 'enabled'
    })
    const specCountRaw = dspEntries.filter(([k]) => {
      const kl = k.toLowerCase()
      return kl !== 'mix' && kl !== 'level'
    }).length
    if (!modelId || dspEntries.length === 0) {
      return { total: dspEntries.length, matched: 0, specificTotal: specCountRaw, specificMatched: 0 }
    }
    const mEntry = getModel(modelId)
    if (!mEntry || !mEntry.verifiedParams) {
      return { total: dspEntries.length, matched: 0, specificTotal: specCountRaw, specificMatched: 0 }
    }
    const filteredRaw = Object.fromEntries(dspEntries)
    const rawLowerSet = new Set(dspEntries.map(([k]) => k.toLowerCase()))
    const reconciled = reconcileTimeEffectParams(mEntry, filteredRaw)
    const recKeys = Object.keys(reconciled).filter((rk) => {
      const rl = rk.toLowerCase()
      if ((rl === 'temposync1' || rl === 'temposync2') && !rawLowerSet.has(rl)) {
        return false
      }
      return true
    })
    let matched = 0
    let specificTotal = 0
    let specificMatched = 0
    for (const rk of recKeys) {
      const rl = rk.toLowerCase()
      const normAlias = rl.replace(/[\s_-]+/g, '')
      const isGeneric = rl === 'mix' || rl === 'level'
      if (!isGeneric) specificTotal++
      const aliasTargets = SCORE_FX_PARAM_ALIASES[normAlias]
      const isMatched =
        rk in mEntry.params ||
        Boolean(aliasTargets && aliasTargets.some((tk) => tk in mEntry.params)) ||
        (rl === 'trails' &&
          (Boolean(mEntry.harnessParams?.includes('Trails')) ||
            mEntry.category === 'delay' ||
            mEntry.category === 'reverb'))
      if (isMatched) {
        matched++
        if (!isGeneric) specificMatched++
      }
    }
    return { total: recKeys.length, matched, specificTotal, specificMatched }
  }

  // Pre-pass A (Quirk 2): Cross-flow same-blockKey typo redirect (e.g. Qwen sending Pitch params
  // `{Heel: -1, Toe: 0, Pedal: 1, Mix: 1}` to `1:b04` Split Y instead of `0:b04` PolyWham, or Delay
  // params to `0:b14` WhamMono instead of `1:b14` DelayCrissCross). Runs before duplicate-FX checks
  // so redirected pitch updates properly trigger Turn-1 pitch clarification or sibling routing.
  if (Array.isArray(doc.preset.flow) && doc.preset.flow.length === 2) {
    for (let uIdx = 0; uIdx < rawUpdates.length; uIdx++) {
      const rawUpd = rawUpdates[uIdx]
      if (!rawUpd || typeof rawUpd !== 'object' || Array.isArray(rawUpd)) continue
      const uRec = rawUpd as {
        flowIndex?: number
        blockKey?: string
        slotIndex?: number
        enabled?: boolean
        model?: string
        params?: Record<string, unknown>
      }
      if (typeof uRec.model === 'string' && uRec.model.trim()) continue
      if (typeof uRec.slotIndex === 'number' && uRec.slotIndex > 0) continue
      if (!uRec.params || typeof uRec.params !== 'object' || Array.isArray(uRec.params)) continue

      const fIdx = typeof uRec.flowIndex === 'number' ? uRec.flowIndex : 0
      if (fIdx !== 0 && fIdx !== 1) continue
      const otherFlowIdx = 1 - fIdx
      const bKey = String(uRec.blockKey ?? '')
      if (!bKey) continue

      const srcBlock = doc.preset.flow[fIdx]?.[bKey]
      const otherBlock = doc.preset.flow[otherFlowIdx]?.[bKey]
      if (!otherBlock) continue
      if (
        otherBlock.type === 'input' ||
        otherBlock.type === 'output' ||
        otherBlock.type === 'split' ||
        otherBlock.type === 'join'
      ) {
        continue
      }

      const otherModelId = otherBlock.slot?.[0]?.model
      if (!otherModelId) continue
      const otherScore = scoreFxParamMatch(otherModelId, uRec.params)
      if (otherScore.total === 0) continue

      const srcModelId = srcBlock?.slot?.[0]?.model
      const srcScore = srcBlock
        ? scoreFxParamMatch(srcModelId, uRec.params)
        : {
            total: otherScore.total,
            matched: 0,
            specificTotal: otherScore.specificTotal,
            specificMatched: 0,
          }

      const srcIsRouting =
        Boolean(srcBlock) &&
        (srcBlock!.type === 'input' ||
          srcBlock!.type === 'output' ||
          srcBlock!.type === 'split' ||
          srcBlock!.type === 'join')

      let shouldRedirectCrossFlow = false
      if (!srcBlock) {
        shouldRedirectCrossFlow =
          otherScore.matched >= 1 && otherScore.matched / otherScore.total >= 0.5
      } else if (srcIsRouting) {
        shouldRedirectCrossFlow =
          srcScore.matched === 0 &&
          otherScore.matched >= 2 &&
          otherScore.matched / otherScore.total >= 0.5
      } else if (srcBlock.type === 'fx' && otherBlock.type === 'fx') {
        const hasExactSameFlowFxMatch = Object.entries(doc.preset.flow[fIdx] ?? {}).some(
          ([candKey, candBlk]) => {
            if (candKey === bKey || candBlk.type !== 'fx') return false
            const cScore = scoreFxParamMatch(candBlk.slot?.[0]?.model, uRec.params!)
            return cScore.total >= 3 && cScore.matched === cScore.total
          }
        )
        shouldRedirectCrossFlow =
          !hasExactSameFlowFxMatch &&
          otherScore.total >= 3 &&
          otherScore.matched === otherScore.total &&
          ((srcScore.matched / srcScore.total <= 0.25 &&
            otherScore.matched >= srcScore.matched + 3) ||
            (otherScore.specificTotal >= 2 &&
              otherScore.specificMatched === otherScore.specificTotal &&
              srcScore.specificMatched === 0))
      }

      if (!shouldRedirectCrossFlow) continue

      const otherAlreadyHasValidUpdate = rawUpdates.some((other, otherIdx) => {
        if (otherIdx === uIdx || !other || typeof other !== 'object' || Array.isArray(other)) {
          return false
        }
        const oRec = other as {
          flowIndex?: number
          blockKey?: string
          enabled?: boolean
          model?: string
          params?: Record<string, unknown>
        }
        const oFlow = typeof oRec.flowIndex === 'number' ? oRec.flowIndex : 0
        if (oFlow !== otherFlowIdx || String(oRec.blockKey ?? '') !== bKey) return false
        if (typeof oRec.model === 'string' && oRec.model.trim()) return true
        if (oRec.enabled === false) return true
        if (oRec.params && typeof oRec.params === 'object' && !Array.isArray(oRec.params)) {
          const oScore = scoreFxParamMatch(otherModelId, oRec.params)
          return oScore.total === 0 || oScore.matched / oScore.total >= 0.5
        }
        return oRec.enabled === true
      })

      if (!otherAlreadyHasValidUpdate) {
        ;(rawUpd as Record<string, unknown>).flowIndex = otherFlowIdx
        warnings.push(
          `Redirected cross-flow update from ${fIdx}:${bKey} (${srcModelId ?? 'missing'}) to ${otherFlowIdx}:${bKey} (${otherModelId}) based on parameter signature match.`
        )
      }
    }

    // Pre-pass A2: Disambiguate duplicate same-coordinate `{ flowIndex: f, blockKey: k, enabled: false }` +
    // `{ flowIndex: f, blockKey: k, params: {...} }` pairs when `(1-f):k` is an active untouched FX block
    // (e.g. `0:b13` Parametric EQ tuned while `0:b13` bare disable was meant for `1:b13` Optical Tremolo).
    for (let uIdx = 0; uIdx < rawUpdates.length; uIdx++) {
      const rawUpd = rawUpdates[uIdx]
      if (!rawUpd || typeof rawUpd !== 'object' || Array.isArray(rawUpd)) continue
      const uRec = rawUpd as Record<string, unknown>
      if (uRec.enabled !== false) continue
      if (typeof uRec.model === 'string' && uRec.model.trim()) continue
      const uParams =
        uRec.params && typeof uRec.params === 'object' && !Array.isArray(uRec.params)
          ? (uRec.params as Record<string, unknown>)
          : undefined
      const hasDspKeys = Boolean(
        uParams &&
          Object.keys(uParams).some((k) => {
            const kl = k.toLowerCase()
            return kl !== '@enabled' && kl !== 'enabled' && kl !== 'enable'
          })
      )
      if (hasDspKeys) continue

      const fIdx = typeof uRec.flowIndex === 'number' ? uRec.flowIndex : 0
      if (fIdx !== 0 && fIdx !== 1) continue
      const otherFlowIdx = 1 - fIdx
      const bKey = String(uRec.blockKey ?? '')
      if (!bKey) continue

      const srcBlock = doc.preset.flow[fIdx]?.[bKey]
      const otherBlock = doc.preset.flow[otherFlowIdx]?.[bKey]
      if (!srcBlock || !otherBlock || otherBlock.type !== 'fx') continue
      if ((otherBlock['@enabled']?.value ?? true) !== true) continue

      const otherHasAnyUpdate = rawUpdates.some((cand, cIdx) => {
        if (cIdx === uIdx || !cand || typeof cand !== 'object' || Array.isArray(cand)) return false
        const cRec = cand as Record<string, unknown>
        const cFlow = typeof cRec.flowIndex === 'number' ? cRec.flowIndex : 0
        return cFlow === otherFlowIdx && String(cRec.blockKey ?? '') === bKey
      })
      if (otherHasAnyUpdate) continue

      const srcModelId = srcBlock.slot?.[0]?.model
      const matchingTuneEntries = rawUpdates.filter((cand, cIdx) => {
        if (cIdx === uIdx || !cand || typeof cand !== 'object' || Array.isArray(cand)) return false
        const cRec = cand as Record<string, unknown>
        const cFlow = typeof cRec.flowIndex === 'number' ? cRec.flowIndex : 0
        if (cFlow !== fIdx || String(cRec.blockKey ?? '') !== bKey) return false
        if (cRec.enabled === false) return false
        if (!cRec.params || typeof cRec.params !== 'object' || Array.isArray(cRec.params)) return false
        const sc = scoreFxParamMatch(srcModelId, cRec.params as Record<string, unknown>)
        return sc.total >= 1 && sc.matched / sc.total >= 0.5
      }) as Array<Record<string, unknown>>

      if (matchingTuneEntries.length >= 1) {
        uRec.flowIndex = otherFlowIdx
        for (const tEntry of matchingTuneEntries) {
          if (srcBlock['@enabled']?.value === false && typeof tEntry.enabled !== 'boolean') {
            tEntry.enabled = true
          }
        }
        warnings.push(
          `Redirected duplicate cross-flow disable from ${fIdx}:${bKey} (${srcModelId ?? 'fx'}) to active ${otherFlowIdx}:${bKey} (${otherBlock.slot?.[0]?.model ?? 'fx'}) while keeping ${fIdx}:${bKey} enabled.`
        )
      }
    }
  }

  // Pre-pass B (Quirk 1): Hoist nested `params.Enabled` / `params.enabled` / `params['@enabled']`
  // (and non-schema `params.Enable` / `params.enable`) onto top-level `u.enabled` before duplicate-FX
  // checks and DSP parameter validation run, preserving real DSP `enable`/`Enable` keys on Split/Join
  // and `VIC_FeedbackSim`.
  const parseNestedEnabledBool = (rawVal: unknown): boolean | undefined => {
    if (typeof rawVal === 'boolean') return rawVal
    if (rawVal === 1 || rawVal === 0) return rawVal === 1
    if (typeof rawVal === 'string') {
      const l = rawVal.trim().toLowerCase()
      if (l === 'true' || l === 'on' || l === '1') return true
      if (l === 'false' || l === 'off' || l === '0') return false
    }
    return undefined
  }

  // [hx-locked-adapt-e2e-v5-9f-s3]
  const rawOmittedEnabledCoords = new Set<string>()
  for (const rawUpd of rawUpdates) {
    if (!rawUpd || typeof rawUpd !== 'object' || Array.isArray(rawUpd)) continue
    const uRec = rawUpd as Record<string, unknown>
    if (typeof uRec.enabled === 'boolean') continue
    const pRec =
      uRec.params && typeof uRec.params === 'object' && !Array.isArray(uRec.params)
        ? (uRec.params as Record<string, unknown>)
        : undefined
    const hasNestedEnableKey = Boolean(
      pRec &&
        Object.keys(pRec).some((k) => {
          const kl = k.toLowerCase()
          return kl === '@enabled' || kl === 'enabled' || kl === 'enable'
        })
    )
    if (!hasNestedEnableKey) {
      const fIdx0 = typeof uRec.flowIndex === 'number' ? uRec.flowIndex : 0
      const bKey0 = String(uRec.blockKey ?? '')
      if (bKey0) rawOmittedEnabledCoords.add(`${fIdx0}:${bKey0}`)
    }
  }

  for (const rawUpd of rawUpdates) {
    if (!rawUpd || typeof rawUpd !== 'object' || Array.isArray(rawUpd)) continue
    const uRec = rawUpd as Record<string, unknown>
    if (!uRec.params || typeof uRec.params !== 'object' || Array.isArray(uRec.params)) continue
    const pObj = uRec.params as Record<string, unknown>

    const fIdx = typeof uRec.flowIndex === 'number' ? uRec.flowIndex : 0
    const bKey = String(uRec.blockKey ?? '')
    const sIdx = typeof uRec.slotIndex === 'number' ? uRec.slotIndex : 0
    const blk = doc.preset.flow[fIdx]?.[bKey]
    const effectiveModelId =
      !lockStructure && typeof uRec.model === 'string' && uRec.model.trim()
        ? uRec.model.trim()
        : blk?.slot?.[sIdx]?.model
    const mEntry = effectiveModelId ? getModel(effectiveModelId) : undefined

    for (const k of Object.keys(pObj)) {
      const kl = k.toLowerCase()
      if (kl !== '@enabled' && kl !== 'enabled' && kl !== 'enable') continue
      if (kl === 'enable') {
        if (blk?.type === 'split' || blk?.type === 'join') continue
        if (mEntry && Object.keys(mEntry.params).some((pk) => pk.toLowerCase() === 'enable')) {
          continue
        }
      } else if (mEntry && k in mEntry.params) {
        continue
      }

      const parsedBool = parseNestedEnabledBool(pObj[k])
      if (parsedBool !== undefined) {
        if (typeof uRec.enabled !== 'boolean') {
          uRec.enabled = parsedBool
        }
        delete pObj[k]
      }
    }

    // Expand nested `params.slot0` / `params.slot1` objects on Dual-Cab updates into proper `slotIndex: 0 | 1` entries
    if (blk?.type === 'cab' && uRec.slotIndex === undefined) {
      const s0Obj =
        pObj.slot0 && typeof pObj.slot0 === 'object' && !Array.isArray(pObj.slot0)
          ? (pObj.slot0 as Record<string, unknown>)
          : undefined
      const s1Obj =
        pObj.slot1 && typeof pObj.slot1 === 'object' && !Array.isArray(pObj.slot1)
          ? (pObj.slot1 as Record<string, unknown>)
          : undefined
      if (s0Obj || s1Obj) {
        delete pObj.slot0
        delete pObj.slot1
        if (s0Obj && s1Obj) {
          uRec.slotIndex = 0
          uRec.params = { ...pObj, ...s0Obj }
          rawUpdates.push({
            flowIndex: fIdx,
            blockKey: bKey,
            slotIndex: 1,
            params: { ...s1Obj },
          })
          continue
        } else if (s0Obj) {
          uRec.slotIndex = 0
          uRec.params = { ...pObj, ...s0Obj }
          continue
        } else if (s1Obj) {
          uRec.slotIndex = 1
          uRec.params = { ...pObj, ...s1Obj }
          continue
        }
      }
    }

    if (Object.keys(pObj).length === 0) {
      delete uRec.params
    }
  }

  // Duplicate-FX targeting, wrong-blockKey sibling redirect & pitch-first clarification (Scenario 4)
  const currentDecoded = decodeHspString(serializeHspDocument(doc))
  const earlyRecentUserText =
    opts.messages && opts.messages.length > 0
      ? opts.messages
          .filter((m) => m.role === 'user')
          .slice(-2)
          .map((m) => stripPresetContext(m.content))
          .join('\n')
      : strippedLatestUserMsg
  if (
    lockStructure &&
    userRequestsWdwTopology(earlyRecentUserText) &&
    currentDecoded.ok &&
    !currentDecoded.summary?.topology?.isWdwFamily
  ) {
    return buildLockedTopologyRefusal(currentDecoded.summary, doc.meta.name)
  }
  if (insertedParallelPath1Fx.length > 0) {
    for (let uIdx = 0; uIdx < rawUpdates.length; uIdx++) {
      const rawUpd = rawUpdates[uIdx]
      if (!rawUpd || typeof rawUpd !== 'object' || Array.isArray(rawUpd)) continue
      const uRec = rawUpd as Record<string, unknown>
      if (uRec.enabled === false) continue
      const pObj =
        uRec.params && typeof uRec.params === 'object' && !Array.isArray(uRec.params)
          ? (uRec.params as Record<string, unknown>)
          : undefined
      if (!pObj) continue
      const mixVal =
        typeof pObj.Mix === 'number'
          ? pObj.Mix
          : typeof pObj.mix === 'number'
            ? pObj.mix
            : undefined
      if (mixVal === undefined || mixVal < 0.99) continue
      const fIdx = typeof uRec.flowIndex === 'number' ? uRec.flowIndex : 0
      const bKey = String(uRec.blockKey ?? '')
      const compKey = `${fIdx}:${bKey}`
      if (preInsertedFxBlockKeys.has(compKey) || preInsertedSplitJoinKeys.has(compKey)) continue
      const srcBlk = doc.preset.flow[fIdx]?.[bKey]
      if (!srcBlk || srcBlk.path !== 0 || srcBlk.type !== 'fx') continue
      const srcModel = srcBlk.slot?.[0]?.model ? getModel(srcBlk.slot[0].model) : undefined
      if (srcModel && !('Mix' in srcModel.params)) {
        blockedUpdateIndices.add(uIdx)
        warnings.push(
          `Skipped invalid kill-dry Mix update on Path A non-Mix block ${compKey} (${srcModel.model}).`
        )
        continue
      }
      const matchingInsertedB = insertedParallelPath1Fx.find(
        (it) => it.flowIndex === fIdx && !it.hadExplicitParams && it.category === srcModel?.category
      )
      if (matchingInsertedB) {
        uRec.blockKey = matchingInsertedB.blockKey
        matchingInsertedB.hadExplicitParams = true
        warnings.push(
          `Redirected kill-dry Mix=1.0 update from Path A ${compKey} (${srcModel?.model ?? 'fx'}) onto newly inserted Path B ${fIdx}:${matchingInsertedB.blockKey} (${matchingInsertedB.modelId}) to preserve dry Path A signal.`
        )
        continue
      }
      if (
        srcModel?.category === 'reverb' &&
        !insertedParallelPath1Fx.some((it) => it.flowIndex === fIdx && it.category === 'reverb') &&
        !/\b(?:100%\s*wet|kill[-\s]*dry)\s+reverb\b/i.test(earlyRecentUserText)
      ) {
        const insertedJoin = Object.entries(doc.preset.flow[fIdx] ?? {}).find(
          ([jk, jb]) => jb.type === 'join' && preInsertedSplitJoinKeys.has(`${fIdx}:${jk}`)
        )
        if (insertedJoin && typeof pObj.Level === 'number') {
          const joinParams = insertedJoin[1].slot?.[0]?.params
          if (joinParams && joinParams['B Level']?.value === 0) {
            joinParams['B Level'] = { value: Math.max(-60, Math.min(12, pObj.Level)) }
          }
        }
        blockedUpdateIndices.add(uIdx)
        warnings.push(
          `Preserved dry mix on serial Path A reverb ${compKey} (${srcModel.model}) during parallel Path B insertion.`
        )
      }
    }
  }
  if (insertBlocksInput.length > 0 && (insertedFxCategoriesByFlow.size > 0 || insertAnchorBlockKeys.size > 0)) {
    const cleanedBypassIntentText = earlyRecentUserText.replace(/\bkill[-\s]*dry\b/gi, '')
    const userExplicitlyDisablesBlock = (
      bKey: string,
      cat: string,
      modelId?: string
    ): boolean => {
      if (!cleanedBypassIntentText.trim()) return false
      const escKey = bKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const disableVerbRe = /\b(?:bypass(?:ed)?|disable(?:d)?|turn\s+off|shut\s+off|mute(?:d)?|deactivate(?:d)?|remove|delete|drop|without)\b/i
      if (escKey && new RegExp(`\\b${escKey}\\b`, 'i').test(cleanedBypassIntentText) && disableVerbRe.test(cleanedBypassIntentText)) {
        return true
      }
      if (modelId) {
        const escMod = modelId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        if (new RegExp(`\\b${escMod}\\b`, 'i').test(cleanedBypassIntentText) && disableVerbRe.test(cleanedBypassIntentText)) {
          return true
        }
      }
      const catPatterns: Record<string, RegExp> = {
        eq: /\b(?:eq|equalizer|parametric)\b/i,
        reverb: /\b(?:reverb|plate|hall|room|spring|chamber|shimmer)\b/i,
        delay: /\b(?:delay|echo)\b/i,
        modulation: /\b(?:chorus|flanger|phaser|tremolo|vibrato|rotary|modulation)\b/i,
        dynamics: /\b(?:comp(?:ressor)?|gate|limiter)\b/i,
        distortion: /\b(?:drive|overdrive|distortion|fuzz|boost|minotaur)\b/i,
        amp: /\b(?:amp(?:lifier)?|preamp)\b/i,
        cab: /\b(?:cab(?:inet)?|ir)\b/i,
      }
      const catRe = catPatterns[cat]
      if (!catRe) return false
      const clauses = cleanedBypassIntentText.split(/[.!?;\n]+/)
      return clauses.some(
        (cl) =>
          catRe.test(cl) &&
          (disableVerbRe.test(cl) || /\bno\s+(?:eq|reverb|delay|echo|chorus|modulation|comp(?:ressor)?|drive|distortion)\b/i.test(cl))
      )
    }

    for (let uIdx = 0; uIdx < rawUpdates.length; uIdx++) {
      if (blockedUpdateIndices.has(uIdx)) continue
      const rawUpd = rawUpdates[uIdx]
      if (!rawUpd || typeof rawUpd !== 'object' || Array.isArray(rawUpd)) continue
      const uRec = rawUpd as Record<string, unknown>
      if (uRec.enabled !== false) continue
      if (typeof uRec.model === 'string' && uRec.model.trim()) continue
      const fIdx = typeof uRec.flowIndex === 'number' ? uRec.flowIndex : 0
      const bKey = String(uRec.blockKey ?? '')
      const compKey = `${fIdx}:${bKey}`
      if (preInsertedFxBlockKeys.has(compKey) || preInsertedSplitJoinKeys.has(compKey)) continue
      if (!insertedFxCategoriesByFlow.has(fIdx) && !insertAnchorBlockKeys.has(compKey)) continue
      const srcBlk = doc.preset.flow[fIdx]?.[bKey]
      if (!srcBlk || (srcBlk['@enabled']?.value ?? true) === false) continue
      if (
        srcBlk.type === 'input' ||
        srcBlk.type === 'output' ||
        srcBlk.type === 'split' ||
        srcBlk.type === 'join'
      ) {
        continue
      }
      const srcModelId = srcBlk.slot?.[0]?.model
      const srcCat = (srcModelId ? getModel(srcModelId)?.category : undefined) ?? srcBlk.type
      const isAnchor = insertAnchorBlockKeys.has(compKey)
      const isReplacedSameCategory =
        !isAnchor && Boolean(insertedFxCategoriesByFlow.get(fIdx)?.has(srcCat))
      if (isReplacedSameCategory) continue
      if (userExplicitlyDisablesBlock(bKey, srcCat, srcModelId)) continue

      const hasOtherParams = Boolean(
        uRec.params &&
          typeof uRec.params === 'object' &&
          !Array.isArray(uRec.params) &&
          Object.keys(uRec.params as Record<string, unknown>).length > 0
      )
      if (hasOtherParams) {
        delete uRec.enabled
      } else {
        blockedUpdateIndices.add(uIdx)
      }
      warnings.push(
        `Preserved active block ${compKey} (${srcModelId ?? srcBlk.type}) during parallel insertion because bypassing it was not requested.`
      )
    }
  }
  if (currentDecoded.ok && currentDecoded.summary) {
    const duplicateGroups = findDuplicateCategoryGroups(currentDecoded.summary)
      .map((g) => ({
        ...g,
        blocks: g.blocks.filter((b) => !preInsertedFxBlockKeys.has(`${b.flowIndex}:${b.blockKey}`)),
      }))
      .filter((g) => g.blocks.length >= 2)

    type ReferencedDuplicateEntry = {
      idx: number
      u: {
        flowIndex?: number
        blockKey?: string
        enabled?: boolean
        model?: string
        params?: unknown
      }
      key: string
    }

    const evaluatedGroups = duplicateGroups
      .map((group) => {
        const groupKeyMap = new Map(
          group.blocks.map((b) => [`${b.flowIndex}:${b.blockKey}`, b])
        )
        const referencedEntries: ReferencedDuplicateEntry[] = []

        rawUpdates.forEach((upd, idx) => {
          if (!upd || typeof upd !== 'object') return
          const u = upd as ReferencedDuplicateEntry['u']
          const key = `${typeof u.flowIndex === 'number' ? u.flowIndex : 0}:${String(u.blockKey ?? '')}`
          if (
            groupKeyMap.has(key) &&
            (typeof u.enabled === 'boolean' ||
              typeof u.model === 'string' ||
              (u.params && typeof u.params === 'object'))
          ) {
            referencedEntries.push({ idx, u, key })
          }
        })

        if (referencedEntries.length === 0) return null
        const intent = analyzeDuplicateTargetIntent(intentInput, group)
        return { group, groupKeyMap, referencedEntries, intent }
      })
      .filter((g): g is NonNullable<typeof g> => g !== null)

    const buildClarificationResponse = (group: DuplicateCategoryGroup) => ({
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
        group.category === 'pitch'
          ? 'STOP calling tools. Ask the user which specific pitch block from the active preset they want to use (e.g., Poly for full-chord/whole-guitar detuning vs. Mono for single-note solos/whammy sweeps), listing each candidate modelId, blockKey, and current ON/OFF state.'
          : 'STOP calling tools. Ask the user which specific block from the active preset they want to enable/disable/tweak, listing each candidate modelId, blockKey, and current ON/OFF state.',
    })

    // Pass 1: Explicitly ambiguous user requests first (with `pitch` prioritized ahead of `delay`, etc.)
    for (const { group, referencedEntries, intent } of evaluatedGroups) {
      if (intent.status !== 'ambiguous') continue
      const disabledCount = group.blocks.filter((b) => !b.enabled).length
      const triesToEnable = referencedEntries.some(({ u }) => u.enabled === true)
      if (
        group.blocks.length >= 2 &&
        (group.category === 'pitch' || !triesToEnable || disabledCount >= 2)
      ) {
        return buildClarificationResponse(group)
      }
    }

    // Pass 2: Handle `explicit` targets (including wrong-blockKey sibling redirect) and `none` groups
    for (const { group, groupKeyMap, referencedEntries, intent } of evaluatedGroups) {
      if (intent.status === 'explicit') {
        const matchedSet = new Set(intent.matchedBlockKeys)
        const disableSet = new Set(intent.explicitDisableKeys)
        for (const dk of intent.explicitDisableKeys) {
          allExplicitDisableKeys.add(dk)
        }

        // Wrong-blockKey sibling redirect:
        // When the user unambiguously named 1 target block (e.g. `0:b14` WhamMono), no active update
        // targets `0:b14`, and 1 active update mistakenly targeted an unrequested sibling (`0:b04`),
        // redirect that update onto the requested target block instead of leaving both blocks OFF.
        if (intent.matchedBlockKeys.length === 1) {
          const targetCompKey = intent.matchedBlockKeys[0]
          const targetOrigBlock = groupKeyMap.get(targetCompKey)
          const hasActiveTargetEntry = referencedEntries.some(
            (e) =>
              e.key === targetCompKey &&
              (e.u.enabled === true ||
                (e.u.enabled !== false &&
                  (Boolean(e.u.params && typeof e.u.params === 'object') ||
                    typeof e.u.model === 'string')))
          )
          const misaddressedCandidates = referencedEntries.filter((e) => {
            if (matchedSet.has(e.key)) return false
            const origSibling = groupKeyMap.get(e.key)
            if (!origSibling) return false
            return e.u.enabled === true || (!origSibling.enabled && e.u.enabled !== false)
          })

          if (targetOrigBlock && !hasActiveTargetEntry && misaddressedCandidates.length === 1) {
            const misEntry = misaddressedCandidates[0]
            const misOrigBlock = groupKeyMap.get(misEntry.key)
            const targetUpdateObj = rawUpdates[misEntry.idx]
            if (targetUpdateObj && typeof targetUpdateObj === 'object') {
              ;(targetUpdateObj as Record<string, unknown>).flowIndex = targetOrigBlock.flowIndex
              ;(targetUpdateObj as Record<string, unknown>).blockKey = targetOrigBlock.blockKey
              // If the LLM also sent a swapped `enabled: false` on the requested target block, move that
              // explicit disable onto the unrequested sibling so the requested block stays ON.
              if (!disableSet.has(targetCompKey) && misOrigBlock) {
                for (const other of referencedEntries) {
                  if (other.idx !== misEntry.idx && other.key === targetCompKey && other.u.enabled === false) {
                    const otherObj = rawUpdates[other.idx]
                    if (otherObj && typeof otherObj === 'object') {
                      ;(otherObj as Record<string, unknown>).flowIndex = misOrigBlock.flowIndex
                      ;(otherObj as Record<string, unknown>).blockKey = misOrigBlock.blockKey
                      other.key = `${misOrigBlock.flowIndex}:${misOrigBlock.blockKey}`
                    }
                  }
                }
              }
              const fromLabel = misOrigBlock
                ? `${misOrigBlock.flowIndex}:${misOrigBlock.blockKey} (${misOrigBlock.modelId})`
                : misEntry.key
              misEntry.key = targetCompKey
              warnings.push(
                `Redirected ${group.category} update from unrequested sibling ${fromLabel} to requested ${targetCompKey} (${targetOrigBlock.modelId}).`
              )
            }
          }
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
        if (group.category === 'pitch') {
          // Option B non-destructive pitch guard: when the user did NOT ask for pitch/detuning,
          // keep bypassed pitch blocks OFF without aborting the rest of the preset save.
          for (const { idx, u, key } of referencedEntries) {
            const origBlock = groupKeyMap.get(key)
            if (!origBlock) continue
            if (u.enabled === true || (!origBlock.enabled && u.enabled !== false)) {
              blockedUpdateIndices.add(idx)
              skippedUnrequestedSiblings.push(
                `Kept pitch block ${key} (${origBlock.modelId}) OFF: user did not request pitch shifting/detuning`
              )
              warnings.push(
                `Kept pitch block ${key} (${origBlock.modelId}) OFF because the user did not ask to detune; report the song's tuning and offer PolyWham/WhamMono in your summary.`
              )
            }
          }
          continue
        }

        const enablingDisabledKeys = new Set<string>()
        for (const { u, key } of referencedEntries) {
          if (u.enabled !== true) continue
          const origBlock = groupKeyMap.get(key)
          if (origBlock && !origBlock.enabled) {
            enablingDisabledKeys.add(key)
          }
        }
        if (enablingDisabledKeys.size >= 2) {
          return buildClarificationResponse(group)
        }
      }
    }

    // Same-flow signature-based FX misaddressing redirect (fixes Flow-1 cross-block mix-ups such as
    // sending Tremolo `Intensity`/`Spread` params to `1:b06` Rotary or Reverb `Predelay`/`Decay`/`RoomSize`
    // params to `1:b13` Tremolo). Only forbid redirecting INTO unrequested explicit-duplicate siblings or
    // bypassed pitch blocks when the user did not request pitch/detuning.
    const forbiddenRedirectTargetKeys = new Set<string>()
    for (const group of duplicateGroups) {
      const grpIntent = analyzeDuplicateTargetIntent(intentInput, group)
      if (grpIntent.status === 'explicit') {
        const allowedSet = new Set(grpIntent.matchedBlockKeys)
        for (const b of group.blocks) {
          const k = `${b.flowIndex}:${b.blockKey}`
          if (!allowedSet.has(k)) {
            forbiddenRedirectTargetKeys.add(k)
          }
        }
      } else if (grpIntent.status === 'none' && group.category === 'pitch') {
        for (const b of group.blocks) {
          if (!b.enabled) {
            forbiddenRedirectTargetKeys.add(`${b.flowIndex}:${b.blockKey}`)
          }
        }
      }
    }

    for (let uIdx = 0; uIdx < rawUpdates.length; uIdx++) {
      if (blockedUpdateIndices.has(uIdx) || stripParamsUpdateIndices.has(uIdx)) continue
      const rawUpd = rawUpdates[uIdx]
      if (!rawUpd || typeof rawUpd !== 'object' || Array.isArray(rawUpd)) continue
      const uRec = rawUpd as {
        flowIndex?: number
        blockKey?: string
        slotIndex?: number
        enabled?: boolean
        model?: string
        params?: Record<string, unknown>
      }
      if (typeof uRec.model === 'string' && uRec.model.trim()) continue
      if (typeof uRec.slotIndex === 'number' && uRec.slotIndex > 0) continue
      if (!uRec.params || typeof uRec.params !== 'object' || Array.isArray(uRec.params)) continue

      const fIdx = typeof uRec.flowIndex === 'number' ? uRec.flowIndex : 0
      const bKey = String(uRec.blockKey ?? '')

      const flowObj = doc.preset.flow[fIdx]
      const srcBlock = flowObj?.[bKey]
      if (!srcBlock || srcBlock.type !== 'fx') continue
      const srcModelId = srcBlock.slot?.[0]?.model
      const srcScore = scoreFxParamMatch(srcModelId, uRec.params)
      if (
        srcScore.total < 3 ||
        srcScore.matched / srcScore.total >= 0.6 ||
        srcScore.total - srcScore.matched < 2
      ) {
        continue
      }

      const exactCandidates: Array<{ candKey: string; candModelId: string }> = []
      for (const [candKey, candBlock] of Object.entries(flowObj)) {
        if (candKey === bKey || candBlock.type !== 'fx') continue
        if (forbiddenRedirectTargetKeys.has(`${fIdx}:${candKey}`)) continue
        const candModelId = candBlock.slot?.[0]?.model
        if (!candModelId) continue
        const candScore = scoreFxParamMatch(candModelId, uRec.params)
        if (
          candScore.total >= 3 &&
          candScore.matched === candScore.total &&
          candScore.matched >= srcScore.matched + 2
        ) {
          exactCandidates.push({ candKey, candModelId })
        }
      }

      if (exactCandidates.length !== 1) continue
      const { candKey, candModelId } = exactCandidates[0]

      // Ensure no other active update in this batch already supplies valid params (or model/disable) for candKey
      const candAlreadyHasValidUpdate = rawUpdates.some((other, otherIdx) => {
        if (otherIdx === uIdx || blockedUpdateIndices.has(otherIdx)) return false
        if (!other || typeof other !== 'object' || Array.isArray(other)) return false
        const oRec = other as {
          flowIndex?: number
          blockKey?: string
          enabled?: boolean
          model?: string
          params?: Record<string, unknown>
        }
        const oFlow = typeof oRec.flowIndex === 'number' ? oRec.flowIndex : 0
        if (oFlow !== fIdx || String(oRec.blockKey ?? '') !== candKey) return false
        if (typeof oRec.model === 'string' && oRec.model.trim()) return true
        if (oRec.enabled === false) return true
        if (oRec.params && typeof oRec.params === 'object' && !Array.isArray(oRec.params)) {
          const oScore = scoreFxParamMatch(candModelId, oRec.params)
          return oScore.total === 0 || oScore.matched / oScore.total >= 0.5
        }
        return oRec.enabled === true
      })

      if (!candAlreadyHasValidUpdate) {
        ;(rawUpd as Record<string, unknown>).blockKey = candKey
        warnings.push(
          `Redirected misaddressed FX update from ${fIdx}:${bKey} (${srcModelId ?? 'unknown'}) to ${fIdx}:${candKey} (${candModelId}) based on exact parameter signature match.`
        )
      }
    }
  }

  if (typeof input.name === 'string' && input.name.trim()) {
    doc.meta.name = input.name.trim()
  }
  if (typeof input.tempo === 'number' && Number.isFinite(input.tempo)) {
    const clampedTempo = Number(Math.min(300, Math.max(20, input.tempo)).toFixed(2))
    doc.preset.params.tempo = clampedTempo
    if (Array.isArray(doc.preset.snapshots)) {
      for (const snap of doc.preset.snapshots) {
        if (snap && typeof snap === 'object') {
          snap.tempo = clampedTempo
        }
      }
    }
  }

  const activeSnap =
    typeof doc.preset?.params?.activesnapshot === 'number' &&
    Number.isInteger(doc.preset.params.activesnapshot)
      ? doc.preset.params.activesnapshot
      : 0

  const recentUserIntentText =
    opts.messages && opts.messages.length > 0
      ? opts.messages
          .filter((m) => m.role === 'user')
          .slice(-2)
          .map((m) => stripPresetContext(m.content))
          .join('\n')
      : strippedLatestUserMsg

  const userExplicitlyMentionsCabPan = /\b(pan|panned|panning|center|mono\s+cab)\b/i.test(
    strippedLatestUserMsg
  )
  const userExplicitlyMentionsPolarity =
    /\b(polarity|phase|invert|inverted|out\s+of\s+phase)\b/i.test(recentUserIntentText) ||
    userRequestsPhaseInvertedRecipe(recentUserIntentText)
  const userExplicitlyWantsSymmetricWhammy = userRequestsSymmetricWhammyBar(recentUserIntentText)
  const userExplicitlyWantsWhammyDryStart = userRequestsWhammyDryStart(recentUserIntentText)
  const userExplicitlyWantsWdw = userRequestsWdwTopology(recentUserIntentText)
  const wetDelayIntent = parseExplicitWetAndDelayIntent(strippedLatestUserMsg || recentUserIntentText)
  const userMentionsWah = userExplicitlyTargetsFlow0DryBlock(
    strippedLatestUserMsg,
    '',
    'wah',
    undefined
  )
  const touchedDualCabBlocks = new Map<
    string,
    { flowIdx: number; blockKey: string; explicitPositiveDelaySlots: Set<number> }
  >()
  const touchedSplitJoinKeys = new Set<string>(preInsertedSplitJoinKeys)
  const touchedFxBlockKeys = new Set<string>(preInsertedFxBlockKeys)
  const explicitlySetParamKeysByBlock = new Map<string, Set<string>>()

  const setSyncedHarnessTrails = (blk: HspBlock, trailsVal: boolean) => {
    const prevHarness = (blk.harness ?? {}) as {
      params?: Record<string, HspParamValue>
      [key: string]: unknown
    }
    const prevHarnessParams = prevHarness.params ?? {}
    const prevTrails = prevHarnessParams.Trails
    const nextTrails: HspParamValue = { ...(prevTrails ?? {}), value: trailsVal }
    if (
      prevTrails &&
      Array.isArray(prevTrails.snapshots) &&
      activeSnap >= 0 &&
      activeSnap < prevTrails.snapshots.length
    ) {
      const snaps = [...prevTrails.snapshots]
      snaps[activeSnap] = trailsVal
      nextTrails.snapshots = snaps
    }
    ;(blk as unknown as { harness: Record<string, unknown> }).harness = {
      ...prevHarness,
      params: {
        ...prevHarnessParams,
        Trails: nextTrails,
      },
    }
  }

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

    const isInputOrOutputBlock = block.type === 'input' || block.type === 'output'
    const isSplitOrJoinBlock = block.type === 'split' || block.type === 'join'
    const isRoutingBlock = isInputOrOutputBlock || isSplitOrJoinBlock

    // Protect Flow 0 Dry-Core blocks (Wah, Drive, Amp, Dual Cab, EQ, Pitch) from unrequested collateral edits during 2-flow W/D/W conversions
    if (userExplicitlyWantsWdw && doc.preset.flow.length === 2 && flowIdx === 0 && !isRoutingBlock) {
      const curBlkModel = block.slot?.[0]?.model
      const curBlkEntry = curBlkModel ? getModel(curBlkModel) : undefined
      const curEnabled = block['@enabled']?.value ?? true
      const hasParamsOrModel =
        (typeof u.model === 'string' && u.model.trim().length > 0) ||
        Boolean(u.params && typeof u.params === 'object' && Object.keys(u.params).length > 0)
      const changesBypass = typeof u.enabled === 'boolean' && u.enabled !== curEnabled
      if (!hasParamsOrModel && !changesBypass) {
        continue
      }
      if (
        !userExplicitlyTargetsFlow0DryBlock(
          strippedLatestUserMsg,
          blockKey,
          curBlkEntry?.category,
          curBlkModel
        )
      ) {
        warnings.push(
          `Preserved Flow 0 dry-core block 0:${blockKey} (${curBlkModel ?? block.type}) untouched during W/D/W conversion.`
        )
        continue
      }
    }

    let skipEnabledChangeOnLockedSplitJoin = false
    if (lockStructure && isInputOrOutputBlock) {
      const rawIoParams =
        u.params && typeof u.params === 'object' && !Array.isArray(u.params)
          ? (u.params as Record<string, unknown>)
          : undefined
      const hasNonStructuralIoParams = Boolean(
        rawIoParams &&
          Object.keys(rawIoParams).some((k) => {
            const kl = k.toLowerCase()
            return kl !== 'pan' && !kl.endsWith('pan') && kl !== '@enabled' && kl !== 'enabled'
          })
      )
      if (!hasNonStructuralIoParams) {
        skippedStructuralEdits.push(
          `Skipped routing block ${flowIdx}:${blockKey} (${block.type}) while lockStructure=true`
        )
        continue
      }
      skipEnabledChangeOnLockedSplitJoin = true
      if (typeof u.enabled === 'boolean' && u.enabled !== (block['@enabled']?.value ?? true)) {
        skippedStructuralEdits.push(
          `Skipped bypass change on ${flowIdx}:${blockKey} (${block.type}) while lockStructure=true`
        )
      }
    }

    // When lockStructure=true on split/join blocks, allow safe non-structural parameter tuning
    // (RouteTo, Frequency, Threshold, Attack, Decay, Reverse, A Level, B Level, Level), while
    // strictly blocking bypass toggles, model swaps, and stereo Pan/Balance changes — EXCEPT
    // on Split blocks during a dry-only request (evaluated whole-graph by enforceLockedDryOnlySplitException).
    if (lockStructure && isSplitOrJoinBlock && typeof u.enabled === 'boolean') {
      const curEnabledVal = block['@enabled']?.value ?? true
      const dryOnlyDeferSplitToggle =
        block.type === 'split' &&
        detectDryOnlyLockedSplitIntent(
          [recentUserIntentText, strippedLatestUserMsg, getActiveAcousticAuditContext().userText]
            .filter((s) => typeof s === 'string' && s.trim().length > 0)
            .join('\n')
        )
      if (dryOnlyDeferSplitToggle) {
        touchedSplitJoinKeys.add(`${flowIdx}:${blockKey}`)
        skipEnabledChangeOnLockedSplitJoin = true
      } else if (u.enabled !== curEnabledVal) {
        skippedStructuralEdits.push(
          `Skipped bypass change on ${flowIdx}:${blockKey} (${block.type}) while lockStructure=true`
        )
        touchedSplitJoinKeys.add(`${flowIdx}:${blockKey}`)
        skipEnabledChangeOnLockedSplitJoin = true
      }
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
        if (isSplitOrJoinBlock) {
          touchedSplitJoinKeys.add(`${flowIdx}:${blockKey}`)
        }
        continue
      }
    }

    // Scenario 3a: Update @enabled.value and sync @enabled.snapshots[activeSnap] when present
    // [hx-locked-adapt-fixes-v5-9f-s2]
    const primarySlotForEnable = Array.isArray(block.slot) ? block.slot[0] : undefined
    let effectiveEnabledUpdate = u.enabled
    const combinedLockedAdaptIntent = [
      recentUserIntentText,
      strippedLatestUserMsg,
      getActiveAcousticAuditContext().userText,
    ]
      .filter((s) => typeof s === 'string' && s.trim().length > 0)
      .join('\n')
      .trim()
    const omittedExplicitEnableOnCoord =
      effectiveEnabledUpdate === undefined ||
      (effectiveEnabledUpdate === true && rawOmittedEnabledCoords.has(`${flowIdx}:${blockKey}`))
    if (
      lockStructure &&
      omittedExplicitEnableOnCoord &&
      (block['@enabled']?.value ?? true) === true &&
      typeof primarySlotForEnable?.model === 'string' &&
      Boolean(combinedLockedAdaptIntent)
    ) {
      const slotMod = primarySlotForEnable.model
      const isWahSlot = /^HD2_Wah/i.test(slotMod) || getModel(slotMod)?.category === 'wah'
      const isTremSlot = /^HD2_Tremolo/i.test(slotMod)
      if (isWahSlot || isTremSlot) {
        const isSongAdaptIntent =
          /\b(?:adapt|into|match|style\s+of|solo|tone\s+(?:of|on|in|from))\b/i.test(combinedLockedAdaptIntent) &&
          !/\b(?:like\s+a\s+stone|morello|audioslave|cochise|killing\s+in\s+the\s+name|bulls\s+on\s+parade)\b/i.test(
            combinedLockedAdaptIntent
          )
        const escapedBKey = blockKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        const namesExactBlockKey =
          escapedBKey.length > 0 && new RegExp(`\\b${escapedBKey}\\b`, 'i').test(combinedLockedAdaptIntent)
        const activeResearchBlob = getActiveAcousticAuditContext().researchText || ''

        if (isSongAdaptIntent && !namesExactBlockKey) {
          if (
            isWahSlot &&
            !/\b(?:wah|fassel|cry\s*baby|vox\s+wah|cocked|filter\s+sweep|(?:wah|expression)\s+pedals?)\b/i.test(
              combinedLockedAdaptIntent
            ) &&
            !/\b(?:wah|cry\s*baby)\b/i.test(activeResearchBlob)
          ) {
            u.enabled = false
            effectiveEnabledUpdate = false
            warnings.push(
              `Auto-bypassed inherited Wah ${flowIdx}:${blockKey} (${slotMod}) because neither prompt nor rig research requested an active/cocked wah.`
            )
          } else if (
            isTremSlot &&
            !/\b(?:trem(?:olo)?|puls(?:e|ing)|chop(?:py)?|helicopter|stutter)\b/i.test(combinedLockedAdaptIntent) &&
            !/\btremolo\b/i.test(activeResearchBlob) &&
            (Boolean(activeResearchBlob.trim()) ||
              /\b(?:peter\s+green|black\s+magic\s+woman|santana|clapton|woman\s+tone|slash|welcome\s+to\s+the\s+jungle|gilmour|comfortably\s+numb|hetfield|master\s+of\s+puppets|van\s+halen|malmsteen)\b/i.test(
                combinedLockedAdaptIntent
              ))
          ) {
            u.enabled = false
            effectiveEnabledUpdate = false
            warnings.push(
              `Auto-bypassed inherited Tremolo ${flowIdx}:${blockKey} (${slotMod}) because neither prompt nor rig research requested tremolo on this song.`
            )
          }
        }
      }
    }
    if (
      effectiveEnabledUpdate === true &&
      primarySlotForEnable?.model === 'VIC_DelayPolySustain' &&
      !userExplicitlyRequestsPolySustainOn(recentUserIntentText)
    ) {
      effectiveEnabledUpdate = false
      warnings.push(
        `Kept VIC_DelayPolySustain (${flowIdx}:${blockKey}) bypassed (OFF) by default so you can strike a note/chord first and trigger freeze manually (deactivating fades out via Trails=true).`
      )
    } else if (
      effectiveEnabledUpdate === true &&
      primarySlotForEnable?.model === 'VIC_FeedbackSim' &&
      !userExplicitlyRequestsFeedbackerOn(recentUserIntentText)
    ) {
      effectiveEnabledUpdate = false
      warnings.push(
        `Kept VIC_FeedbackSim (${flowIdx}:${blockKey}) bypassed (OFF) by default for on-demand/momentary feedback after hitting notes (specify EBow or "turn Feedbacker on" to start active).`
      )
    }
    if (typeof effectiveEnabledUpdate === 'boolean' && !skipEnabledChangeOnLockedSplitJoin) {
      const prevEnabled = block['@enabled'] ?? { value: effectiveEnabledUpdate }
      const nextEnabled: HspBlock['@enabled'] = {
        ...prevEnabled,
        value: effectiveEnabledUpdate,
      }
      if (
        Array.isArray(prevEnabled.snapshots) &&
        activeSnap >= 0 &&
        activeSnap < prevEnabled.snapshots.length
      ) {
        const nextSnaps = [...prevEnabled.snapshots]
        nextSnaps[activeSnap] = effectiveEnabledUpdate
        nextEnabled.snapshots = nextSnaps
      }
      block['@enabled'] = nextEnabled

      // Double-switch safeguard for VIC_FeedbackSim: sync internal `Enable` with effective block enabled state
      const explicitInternalEnableFalse =
        u.params &&
        typeof u.params === 'object' &&
        !Array.isArray(u.params) &&
        (u.params as Record<string, unknown>).Enable === false
      if (
        primarySlotForEnable?.model === 'VIC_FeedbackSim' &&
        primarySlotForEnable.params?.Enable
      ) {
        if (
          effectiveEnabledUpdate === true &&
          primarySlotForEnable.params.Enable.value === false &&
          !explicitInternalEnableFalse
        ) {
          const prevInternal = primarySlotForEnable.params.Enable
          const nextInternal: HspParamValue = { ...prevInternal, value: true }
          if (
            Array.isArray(prevInternal.snapshots) &&
            activeSnap >= 0 &&
            activeSnap < prevInternal.snapshots.length
          ) {
            const snaps = [...prevInternal.snapshots]
            snaps[activeSnap] = true
            nextInternal.snapshots = snaps
          }
          primarySlotForEnable.params.Enable = nextInternal
        } else if (effectiveEnabledUpdate === false && primarySlotForEnable.params.Enable.value === true) {
          primarySlotForEnable.params.Enable = { ...primarySlotForEnable.params.Enable, value: false }
        }
      }
      if (!isRoutingBlock && (effectiveEnabledUpdate === true || u.enabled === true)) {
        touchedFxBlockKeys.add(`${flowIdx}:${blockKey}`)
      }
    }

    if (stripParamsUpdateIndices.has(updIdx)) {
      continue
    }

    // Scenario 2: Cab 2-slot architecture — right-slot NO CAB clear & Single -> Dual Cab promotion
    const slotIdx = typeof u.slotIndex === 'number' ? u.slotIndex : 0
    let slotCount = Array.isArray(block.slot) ? block.slot.length : 0

    if (block.type === 'cab' && typeof u.model === 'string' && isRightSlotNoCabSpecifier(u.model)) {
      if (slotIdx === 0) {
        skippedStructuralEdits.push(
          `Rejected NO CAB on left cab slot (${flowIdx}:${blockKey} slotIndex 0) — NO CAB is allowed only on the right Cab slot (slotIndex 1)`
        )
        warnings.push(
          `Kept "${block.slot?.[0]?.model ?? 'cab'}" on ${flowIdx}:${blockKey} slot 0 because NO CAB can only be selected for the right Cab slot (slotIndex: 1).`
        )
        continue
      }
      if (slotIdx === 1) {
        if (lockStructure) {
          skippedStructuralEdits.push(
            `Skipped clearing right cab slot (NO CAB) on ${flowIdx}:${blockKey} while lockStructure=true`
          )
          continue
        }
        if (slotCount >= 2) {
          block.slot.splice(1)
          delete (block.slot[0] as unknown as Record<string, unknown>)['@enabled']
          block.harness = { '@enabled': { value: true } }
          touchedDualCabBlocks.delete(`${flowIdx}:${blockKey}`)
          const curPan0 = block.slot[0]?.params?.Pan?.value
          if (
            !userExplicitlyMentionsCabPan &&
            typeof curPan0 === 'number' &&
            Math.abs(curPan0 - 0.5) >= 0.25 &&
            block.slot[0]?.params
          ) {
            const prevPan = block.slot[0].params.Pan
            const nextPan: HspParamValue = { ...(prevPan ?? {}), value: 0.5 }
            if (prevPan && Array.isArray(prevPan.snapshots) && activeSnap >= 0 && activeSnap < prevPan.snapshots.length) {
              const snaps = [...prevPan.snapshots]
              snaps[activeSnap] = 0.5
              nextPan.snapshots = snaps
            }
            block.slot[0].params.Pan = nextPan
          }
          warnings.push(
            `Cleared right cab slot (NO CAB) on ${flowIdx}:${blockKey}, converting Dual Cab back to centered Single Cab.`
          )
        }
        continue
      }
    }

    let wasPromotedFromSingleCab = false
    if (block.type === 'cab' && slotIdx === 1 && slotCount === 1) {
      if (lockStructure) {
        skippedStructuralEdits.push(
          `Skipped adding second cab slot (slotIndex 1) on ${flowIdx}:${blockKey} while lockStructure=true`
        )
        continue
      }
      const seedRightModel = block.slot[0]?.model || 'HD2_CabMicIr_4x12BritV30WithPan'
      ;(block.slot[0] as unknown as Record<string, unknown>)['@enabled'] = true
      const curPan0 = block.slot[0]?.params?.Pan?.value
      if (
        !userExplicitlyMentionsCabPan &&
        typeof curPan0 === 'number' &&
        Math.abs(curPan0 - 0.5) < 0.05 &&
        block.slot[0]?.params
      ) {
        const prevPan = block.slot[0].params.Pan
        const nextPan: HspParamValue = { ...(prevPan ?? {}), value: 0.0 }
        if (prevPan && Array.isArray(prevPan.snapshots) && activeSnap >= 0 && activeSnap < prevPan.snapshots.length) {
          const snaps = [...prevPan.snapshots]
          snaps[activeSnap] = 0.0
          nextPan.snapshots = snaps
        }
        block.slot[0].params.Pan = nextPan
      }
      block.harness = {
        '@enabled': { value: true },
        params: {
          CpuMonitor: { value: false },
          EvtIdx: { value: -1 },
          bypass: { value: false },
          dual: { value: true },
          upper: { value: true },
        },
      }
      block.slot.push({
        ...({ '@enabled': true } as Record<string, unknown>),
        model: seedRightModel,
        params: buildHydratedParamMap(seedRightModel, { Pan: 1.0 }),
      } as HspBlock['slot'][number])
      slotCount = block.slot.length
      wasPromotedFromSingleCab = true
      const dcKey = `${flowIdx}:${blockKey}`
      if (!touchedDualCabBlocks.has(dcKey)) {
        touchedDualCabBlocks.set(dcKey, {
          flowIdx,
          blockKey,
          explicitPositiveDelaySlots: new Set<number>(),
        })
      }
      warnings.push(
        `Promoted Single Cab ${flowIdx}:${blockKey} to Dual Cab in place (added right slot 1).`
      )
    }

    const rollbackSingleCabPromotionIfNeeded = () => {
      if (wasPromotedFromSingleCab && block.slot.length >= 2) {
        block.slot.splice(1)
        delete (block.slot[0] as unknown as Record<string, unknown>)['@enabled']
        block.harness = { '@enabled': { value: true } }
        touchedDualCabBlocks.delete(`${flowIdx}:${blockKey}`)
      }
    }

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

    const previousSlotModelBeforeSwap = targetSlot.model
    let modelChanged = false
    let channelSiblingModelSwap = false
    if (
      typeof u.model === 'string' &&
      u.model.trim() &&
      (u.model.trim() !== targetSlot.model || wasPromotedFromSingleCab)
    ) {
      const nextModelId = u.model.trim()
      if (lockStructure) {
        skippedStructuralEdits.push(
          `Skipped model change on ${flowIdx}:${blockKey} (${targetSlot.model} -> ${nextModelId}) while lockStructure=true`
        )
      } else {
        let resolvedNextModelId = isRoutingBlock
          ? normalizeRoutingModelAlias(nextModelId)
          : nextModelId
        if (isLegacyPre350CabModelId(resolvedNextModelId)) {
          const migratedModCab = resolveLegacyPre350CabModel(resolvedNextModelId, targetVersion)
          if (migratedModCab) {
            warnings.push(
              `Converted legacy pre-3.50 Helix/Hybrid cab "${resolvedNextModelId}" to "${migratedModCab.model}" on ${flowIdx}:${blockKey}.`
            )
            resolvedNextModelId = migratedModCab.model
          }
        }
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
            rollbackSingleCabPromotionIfNeeded()
            skippedStructuralEdits.push(
              `Rejected unverified model "${resolvedNextModelId}" on ${flowIdx}:${blockKey}.${hint}`
            )
            continue
          }
        }
        if (isInternalNonSelectableModel(resolvedNextModelId)) {
          rollbackSingleCabPromotionIfNeeded()
          skippedStructuralEdits.push(
            `Rejected internal harness/placeholder "${resolvedNextModelId}" on ${flowIdx}:${blockKey}`
          )
          warnings.push(
            `Kept "${targetSlot.model}" on ${flowIdx}:${blockKey} because "${resolvedNextModelId}" is an internal harness/placeholder.`
          )
          continue
        }
        if (isUnsupportedHardwareLoopOrLooperModel(resolvedNextModelId)) {
          rollbackSingleCabPromotionIfNeeded()
          skippedStructuralEdits.push(
            `Rejected unsupported hardware FX Loop / Looper "${resolvedNextModelId}" on ${flowIdx}:${blockKey}`
          )
          warnings.push(
            `Kept "${targetSlot.model}" on ${flowIdx}:${blockKey} because "${resolvedNextModelId}" is a hardware FX Loop / Looper not supported in Stadium Native .hsp generation.`
          )
          continue
        }
        if (newModelEntry && !isModelAllowedForVersion(newModelEntry, targetVersion)) {
          rollbackSingleCabPromotionIfNeeded()
          skippedStructuralEdits.push(
            `Rejected model "${resolvedNextModelId}" on ${flowIdx}:${blockKey}: requires v${newModelEntry.minVersion} (targetVersion is v${targetVersion})`
          )
          continue
        }
        if (
          isStrippedAmpPreampModel(resolvedNextModelId) &&
          !userExplicitlyRequestsPreampBlock(recentUserIntentText)
        ) {
          const promotedAmp = resolveFullAmpHeadForPreamp(resolvedNextModelId, targetVersion)
          if (promotedAmp) {
            warnings.push(
              `Promoted stripped preamp "${resolvedNextModelId}" to full amp head "${promotedAmp}" on ${flowIdx}:${blockKey}.`
            )
            resolvedNextModelId = promotedAmp
            newModelEntry = getModel(resolvedNextModelId)
          }
        }
        if (
          isFreeRunningOscillatorModel(resolvedNextModelId) &&
          !userExplicitlyRequestsDroneGenerator(recentUserIntentText)
        ) {
          const replacementSynth = 'HD2_SynthSubtractiveStereo'
          const synthEntry = getModel(replacementSynth)
          if (synthEntry && isModelAllowedForVersion(synthEntry, targetVersion)) {
            warnings.push(
              `Replaced free-running drone oscillator "${resolvedNextModelId}" with guitar-tracked "${replacementSynth}" on ${flowIdx}:${blockKey}.`
            )
            resolvedNextModelId = replacementSynth
            newModelEntry = synthEntry
          }
        }
        if (
          resolvedNextModelId === 'HX2_ImpulseResponseWithPan' &&
          !userExplicitlyRequestsIrBlock(recentUserIntentText)
        ) {
          const flowAmpModel = Object.values(doc.preset.flow[flowIdx] ?? {}).find(
            (b) => b.type === 'amp'
          )?.slot?.[0]?.model
          const fallbackCab = flowAmpModel
            ? resolveMatchingDefaultCabForAmp(flowAmpModel, targetVersion)
            : 'HD2_CabMicIr_4x12BritV30WithPan'
          warnings.push(
            `Replaced unrequested external IR loader "HX2_ImpulseResponseWithPan" with built-in cab "${fallbackCab}" on ${flowIdx}:${blockKey}.`
          )
          resolvedNextModelId = fallbackCab
          newModelEntry = getModel(resolvedNextModelId)
        }
        if (
          userMentionsIntroLicense(recentUserIntentText) &&
          isModelRestrictedInIntroLicense(resolvedNextModelId)
        ) {
          skippedStructuralEdits.push(
            `Rejected Intro-restricted model "${resolvedNextModelId}" on ${flowIdx}:${blockKey} (Pitch/Synth, Wah/Filter, and Volume/Pan are unavailable in Helix Stadium Native Intro)`
          )
          warnings.push(
            `Kept "${targetSlot.model}" on ${flowIdx}:${blockKey} because "${resolvedNextModelId}" is unavailable in Helix Stadium Native Intro.`
          )
          continue
        }

        if (
          block.type === 'output' &&
          /^P35_OutputPath2(?:A|B|A_B)$/.test(resolvedNextModelId) &&
          (doc.preset.flow.length < 2 || flowIdx !== 0)
        ) {
          skippedStructuralEdits.push(
            `Rejected cross-flow output "${resolvedNextModelId}" on ${flowIdx}:${blockKey} (preset has ${doc.preset.flow.length} flow${doc.preset.flow.length === 1 ? '' : 's'}; kept "${targetSlot.model}")`
          )
          continue
        }

        if (block.type === 'fx') {
          const hasDownstreamAmp = Object.values(flow).some(
            (b) => b.path === block.path && b.position > block.position && b.type === 'amp'
          )
          let upstreamStereoActive = false
          const splitOnPath0 =
            block.path === 1
              ? Object.values(flow)
                  .filter((b) => b.path === 0 && b.type === 'split' && b.position <= block.position)
                  .sort((a, b) => b.position - a.position)[0]
              : undefined
          const preSplitPath0Blocks = splitOnPath0
            ? Object.values(flow)
                .filter((b) => b.path === 0 && b.position < splitOnPath0.position)
                .sort((a, b) => a.position - b.position)
            : []
          const upstreamOnPath = [
            ...preSplitPath0Blocks,
            ...Object.values(flow)
              .filter((b) => b.path === block.path && b.position < block.position)
              .sort((a, b) => a.position - b.position),
          ]
          for (const ub of upstreamOnPath) {
            if (ub.type === 'amp') {
              upstreamStereoActive = false
            } else if (ub.type === 'join') {
              upstreamStereoActive = true
            } else if (ub.type === 'cab') {
              const ubPan = ub.slot?.[0]?.params?.Pan?.value
              upstreamStereoActive =
                (Array.isArray(ub.slot) && ub.slot.length >= 2) ||
                (typeof ubPan === 'number' && Math.abs(ubPan - 0.5) >= 0.05)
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
          const isChannelSibling =
            block.type === 'fx' && areChannelSiblingModels(targetSlot.model, resolvedNextModelId)
          if (isChannelSibling && newModelEntry) {
            const retainedParams: Record<string, HspParamValue> = {}
            for (const [pk, pv] of Object.entries(targetSlot.params ?? {})) {
              if (pk in newModelEntry.params && pv && typeof pv === 'object' && 'value' in pv) {
                retainedParams[pk] = structuredClone(pv)
              }
            }
            targetSlot.model = resolvedNextModelId
            targetSlot.params = retainedParams
            channelSiblingModelSwap = true
            if (Object.keys(retainedParams).length > 0) {
              warnings.push(
                `Retained ${Object.keys(retainedParams).length} applicable parameter/snapshot setting(s) when switching Mono/Stereo sibling to "${resolvedNextModelId}" on ${flowIdx}:${blockKey}.`
              )
            }
          } else {
            targetSlot.model = resolvedNextModelId
            targetSlot.params = {}
          }
          modelChanged = true
        } else if (wasPromotedFromSingleCab) {
          targetSlot.model = resolvedNextModelId
          targetSlot.params = {}
          modelChanged = true
        }

        // Cab>Cab Link: changing left cab (slot 0) mirrors the model to right cab (slot 1)
        // when Cab>Cab Link is active on harness or requested (changing right cab never alters left cab).
        if (
          modelChanged &&
          block.type === 'cab' &&
          slotIdx === 0 &&
          Array.isArray(block.slot) &&
          block.slot.length >= 2
        ) {
          const harnessCabLink =
            (block.harness as { params?: { cabLink?: { value?: unknown } } } | undefined)?.params
              ?.cabLink?.value === true
          const userWantsCabLink =
            !(/\bcab\s*>?\s*cab\s*link\s*(?:off|false|disabled)\b/i.test(recentUserIntentText)) &&
            (harnessCabLink ||
              /\bcab\s*>\s*cab\s*link\b|\bcab[-\s]+to[-\s]+cab\s+link\b|\blink\s+both\s+(?:sides|slots|cabs)\b/i.test(
                recentUserIntentText
              ))
          const hasExplicitRightSlotModelSwap = rawUpdates.some((other, otherIdx) => {
            if (otherIdx === updIdx || blockedUpdateIndices.has(otherIdx)) return false
            if (!other || typeof other !== 'object' || Array.isArray(other)) return false
            const o = other as { flowIndex?: number; blockKey?: string; slotIndex?: number; model?: string }
            return (
              (typeof o.flowIndex === 'number' ? o.flowIndex : 0) === flowIdx &&
              String(o.blockKey ?? '') === blockKey &&
              o.slotIndex === 1 &&
              typeof o.model === 'string' &&
              o.model.trim().length > 0
            )
          })
          if (userWantsCabLink && !hasExplicitRightSlotModelSwap) {
            const rightSlot = block.slot[1]
            const rightPan =
              typeof rightSlot.params?.Pan?.value === 'number' ? rightSlot.params.Pan.value : 1.0
            const rightDelay =
              typeof rightSlot.params?.Delay?.value === 'number' ? rightSlot.params.Delay.value : 0
            rightSlot.model = targetSlot.model
            rightSlot.params = buildHydratedParamMap(targetSlot.model, {
              Pan: rightPan,
              Delay: rightDelay,
            })
            warnings.push(
              `Cab>Cab Link mirrored left cab "${targetSlot.model}" onto right slot (${flowIdx}:${blockKey} slot 1).`
            )
          }
        }

        // Amp>Cab Link: changing a non-Clone Amp recalls its matched Cab in the left slot
        // of its linked downstream Cab block (and right slot if Cab>Cab Link is also enabled).
        if (
          modelChanged &&
          block.type === 'amp' &&
          !isAmpCloneModelId(targetSlot.model) &&
          !isAmpCloneModelId(previousSlotModelBeforeSwap)
        ) {
          const downstreamCabEntry = Object.entries(flow)
            .filter(([, cb]) => cb.type === 'cab' && cb.path === block.path && cb.position > block.position)
            .sort((a, b) => a[1].position - b[1].position)[0]
          if (downstreamCabEntry) {
            const [linkedCabKey, linkedCabBlk] = downstreamCabEntry
            const harnessAmpLink =
              (linkedCabBlk.harness as { params?: { ampLink?: { value?: unknown } } } | undefined)
                ?.params?.ampLink?.value === true
            const harnessCabLink =
              (linkedCabBlk.harness as { params?: { cabLink?: { value?: unknown } } } | undefined)
                ?.params?.cabLink?.value === true
            const roleCrossed =
              isBassAmpModel(previousSlotModelBeforeSwap) !== isBassAmpModel(targetSlot.model)
            const ampLinkDisabledByPrompt =
              /\bamp\s*>?\s*cab\s*link\s*(?:off|false|disabled)\b|\bkeep\s+(?:the\s+)?(?:existing|current|same)\s+cabs?\b/i.test(
                recentUserIntentText
              )
            const userWantsAmpLink =
              !ampLinkDisabledByPrompt &&
              (harnessAmpLink ||
                roleCrossed ||
                /\bamp\s*>\s*cab\s*link\b|\bamp[-\s]+to[-\s]+cab\s+link\b|\blinked\s+cab\b|\brecall\s+(?:a\s+)?matched\s+cab\b/i.test(
                  recentUserIntentText
                ))
            const hasExplicitCabModelSwap = rawUpdates.some((other, otherIdx) => {
              if (otherIdx === updIdx || blockedUpdateIndices.has(otherIdx)) return false
              if (!other || typeof other !== 'object' || Array.isArray(other)) return false
              const o = other as { flowIndex?: number; blockKey?: string; model?: string }
              return (
                (typeof o.flowIndex === 'number' ? o.flowIndex : 0) === flowIdx &&
                String(o.blockKey ?? '') === linkedCabKey &&
                typeof o.model === 'string' &&
                o.model.trim().length > 0
              )
            })
            if (userWantsAmpLink && !hasExplicitCabModelSwap && linkedCabBlk.slot?.[0]) {
              const matchedLinkedCab = resolveMatchingDefaultCabForAmp(
                targetSlot.model,
                targetVersion
              )
              const isLinkedDual = linkedCabBlk.slot.length >= 2
              const leftPan =
                typeof linkedCabBlk.slot[0].params?.Pan?.value === 'number'
                  ? linkedCabBlk.slot[0].params.Pan.value
                  : isLinkedDual
                    ? 0.0
                    : 0.5
              const leftDelay =
                typeof linkedCabBlk.slot[0].params?.Delay?.value === 'number'
                  ? linkedCabBlk.slot[0].params.Delay.value
                  : 0
              linkedCabBlk.slot[0].model = matchedLinkedCab
              linkedCabBlk.slot[0].params = buildHydratedParamMap(matchedLinkedCab, {
                Pan: leftPan,
                Delay: leftDelay,
              })
              const alsoCabLink =
                harnessCabLink ||
                /\bcab\s*>\s*cab\s*link\b|\bcab[-\s]+to[-\s]+cab\s+link\b/i.test(
                  recentUserIntentText
                )
              if (isLinkedDual && alsoCabLink && linkedCabBlk.slot[1]) {
                const rightPan =
                  typeof linkedCabBlk.slot[1].params?.Pan?.value === 'number'
                    ? linkedCabBlk.slot[1].params.Pan.value
                    : 1.0
                const rightDelay =
                  typeof linkedCabBlk.slot[1].params?.Delay?.value === 'number'
                    ? linkedCabBlk.slot[1].params.Delay.value
                    : 0
                linkedCabBlk.slot[1].model = matchedLinkedCab
                linkedCabBlk.slot[1].params = buildHydratedParamMap(matchedLinkedCab, {
                  Pan: rightPan,
                  Delay: rightDelay,
                })
              }
              warnings.push(
                `Amp>Cab Link recalled matched cab "${matchedLinkedCab}" on ${flowIdx}:${linkedCabKey} slot 0${isLinkedDual && alsoCabLink ? ' & slot 1 (Cab>Cab Link)' : ''} for "${targetSlot.model}".`
              )
            }
          }
        }
      }
    }

    const hasInputParams = Boolean(
      u.params && typeof u.params === 'object' && !Array.isArray(u.params)
    )
    const enablingCoupledWithoutParams =
      !hasInputParams &&
      !modelChanged &&
      u.enabled === true &&
      (Boolean(getWhammyPitchSpec(targetSlot.model)) ||
        targetSlot.model === 'VIC_FeedbackSim' ||
        targetSlot.model === 'VIC_DelayPolySustain' ||
        targetSlot.model === 'HD2_DelayCrissCrossStereo' ||
        (userMentionsWah && targetSlot.model.startsWith('HD2_Wah')))
    if (hasInputParams || modelChanged || enablingCoupledWithoutParams) {
      const effectiveInputParams =
        hasInputParams && block.type === 'join'
          ? sanitizeUnrequestedJoinHardPan(
              u.params as Record<string, unknown>,
              allowExplicitJoinPan,
              warnings,
              `${flowIdx}:${blockKey} P35_AppDSPJoin`
            )
          : (u.params as Record<string, unknown> | undefined)
      const rawParamEntries =
        hasInputParams && effectiveInputParams ? Object.entries(effectiveInputParams) : []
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
          (lowerKey === 'pan' ||
            lowerKey.endsWith('pan') ||
            lowerKey === 'balancea' ||
            lowerKey === 'balanceb') &&
          (block.type === 'cab' ||
            block.type === 'split' ||
            block.type === 'join' ||
            block.type === 'output')
        ) {
          skippedStructuralEdits.push(
            `Skipped Pan/Balance edit (${pKey}) on ${flowIdx}:${blockKey} while lockStructure=true`
          )
          continue
        }

        if (isSplitOrJoinBlock && lowerKey === 'enable' && (pVal === false || pVal === 0 || String(pVal).toLowerCase() === 'false')) {
          skippedStructuralEdits.push(
            `Skipped internal enable=false on ${flowIdx}:${blockKey} (${block.type}) to preserve parallel routing`
          )
          continue
        }

        if (
          block.type === 'join' &&
          lowerKey.replace(/[^a-z0-9]/g, '') === 'bpolarity' &&
          !userExplicitlyMentionsPolarity &&
          (pVal === true || pVal === 1 || String(pVal).trim().toLowerCase() === 'invert' || String(pVal).trim().toLowerCase() === 'inverted')
        ) {
          warnings.push(
            `Kept B Polarity Normal (false) on ${flowIdx}:${blockKey} to prevent parallel phase cancellation.`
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

      // Guard subtly-parked Wah blocks (e.g. 0:b05 Mix:0.17) against accidental Mix:1.0 overwrites when the user never mentioned Wah
      const preSlotEntry = getModel(targetSlot.model)
      if (preSlotEntry?.category === 'wah' && !userMentionsWah && filteredParams.Mix !== undefined) {
        const curWahMix =
          typeof targetSlot.params?.Mix?.value === 'number' ? targetSlot.params.Mix.value : undefined
        const nextWahMix = Number(filteredParams.Mix)
        if (curWahMix !== undefined && curWahMix < 0.5 && Number.isFinite(nextWahMix) && nextWahMix >= 0.9) {
          delete filteredParams.Mix
          warnings.push(
            `Preserved existing Wah Mix (${Number(curWahMix.toFixed(2))}) on ${flowIdx}:${blockKey} because Wah was not mentioned.`
          )
        }
      }

      const existingFlat: Record<string, unknown> = {}
      if (!modelChanged || channelSiblingModelSwap) {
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

      let harnessParamChanged = false
      const modelEntry = getModel(targetSlot.model)
      if (modelEntry && modelEntry.verifiedParams) {
        if (isInputOrOutputBlock) {
          const ioCanon = new Map(
            Object.keys(modelEntry.params).map((pk) => [pk.toLowerCase(), pk] as const)
          )
          for (const fk of Object.keys(filteredParams)) {
            if (fk in modelEntry.params) continue
            const fkl = fk.toLowerCase()
            if (fkl === 'gate' && 'noiseGate' in modelEntry.params) {
              if (filteredParams.noiseGate === undefined) filteredParams.noiseGate = filteredParams[fk]
              delete filteredParams[fk]
              continue
            }
            if (fkl === 'level' && 'gain' in modelEntry.params && !('Level' in modelEntry.params)) {
              if (filteredParams.gain === undefined) filteredParams.gain = filteredParams[fk]
              delete filteredParams[fk]
              continue
            }
            const canonIo = ioCanon.get(fkl)
            if (canonIo && filteredParams[canonIo] === undefined) {
              filteredParams[canonIo] = filteredParams[fk]
              delete filteredParams[fk]
            }
          }
        }
        // Rotary 122 / 145 / Vibe float `Speed` guard: `Speed` is boolean (false=Slow, true=Fast),
        // while continuous rotor rates live on `SlowSpeed` and `FastSpeed`.
        if (
          /^HD2_Rotary(?:122Rotary|145Rotary|VibeRotary)/i.test(targetSlot.model) &&
          typeof filteredParams.Speed === 'number' &&
          Number.isFinite(filteredParams.Speed)
        ) {
          const rawSpd = filteredParams.Speed
          if (rawSpd === 0 || rawSpd === 1) {
            filteredParams.Speed = rawSpd === 1
          } else {
            const normSpd =
              rawSpd > 10 && rawSpd <= 100
                ? Number((rawSpd / 100).toFixed(4))
                : rawSpd > 1 && rawSpd <= 10
                  ? Number((rawSpd / 10).toFixed(4))
                  : Math.max(0, Math.min(1, rawSpd))
            const isFast = normSpd >= 0.5
            if (isFast && filteredParams.FastSpeed === undefined) {
              filteredParams.FastSpeed = normSpd
            } else if (!isFast && filteredParams.SlowSpeed === undefined) {
              filteredParams.SlowSpeed = normSpd
            }
            filteredParams.Speed = isFast
            if (filteredParams.TempoSync1 === undefined && filteredParams.SyncSelect1 === undefined) {
              filteredParams.TempoSync1 = false
              if ('TempoSync2' in modelEntry.params && filteredParams.TempoSync2 === undefined) {
                filteredParams.TempoSync2 = false
              }
            }
          }
        }

        // [hx-lock-quality-v5-8d]
        // Resolve compact-context abbreviations (emitted by formatBlockStateCompact) BEFORE reconcileTimeEffectParams
        const compactParamAliases: Array<[string, string[]]> = [
          ['pres', ['Presence']],
          ['od', ['ODSwitch']],
          ['odlvl', ['ODLevel']],
          ['midsw', ['MidSwitch']],
          ['predly', ['Predelay', 'PreDelay']],
          ['predelay', ['Predelay', 'PreDelay']],
          ['locut', ['LowCut']],
          ['hicut', ['HighCut']],
          ['dist', ['Distance']],
          ['pos', ['Position']],
          ['lvl', ['Level']],
          ['int', ['Interval']],
          ['alvl', ['A Level']],
          ['blvl', ['B Level']],
          ['apan', ['A Pan']],
          ['bpan', ['B Pan']],
          ['bpol', ['B Polarity']],
          ['pol', ['Polarity']],
          ['thresh', ['Threshold']],
          ['atk', ['Attack']],
          ['dec', ['Decay']],
          ['ch', ['Channel']],
          ['drykill', ['DryCtrl']],
        ] // [hx-lock-quality-polish-v5-8e]
        for (const rawKey of Object.keys(filteredParams)) {
          if (rawKey in modelEntry.params) continue
          const lowKey = rawKey.toLowerCase().replace(/[^a-z0-9]/g, '')
          const matchAlias = compactParamAliases.find(([alias]) => alias === lowKey)
          if (!matchAlias) continue
          const targetKey = matchAlias[1].find((cand) => cand in modelEntry.params)
          if (targetKey) {
            if (!(targetKey in filteredParams)) {
              let aliasedVal = filteredParams[rawKey]
              if (targetKey === 'ODSwitch' && typeof aliasedVal === 'string') {
                const sv = aliasedVal.trim().toLowerCase()
                if (sv === 'on' || sv === 'true' || sv === '1') aliasedVal = true
                else if (sv === 'off' || sv === 'false' || sv === '0') aliasedVal = false
              }
              filteredParams[targetKey] = aliasedVal
            }
            delete filteredParams[rawKey]
          }
        }

        const reconciled = reconcileTimeEffectParams(modelEntry, filteredParams)
        for (const k of Object.keys(filteredParams)) delete filteredParams[k]
        Object.assign(filteredParams, reconciled)

        // Route block-harness `Trails` (used by delays/reverbs) onto `block.harness.params.Trails`
        for (const tKey of Object.keys(filteredParams)) {
          if (tKey.toLowerCase() !== 'trails' || tKey in modelEntry.params) continue
          const supportsHarnessTrails =
            Boolean(modelEntry.harnessParams?.includes('Trails')) ||
            modelEntry.category === 'delay' ||
            modelEntry.category === 'reverb' ||
            Boolean(
              (block.harness as { params?: Record<string, unknown> } | undefined)?.params &&
                'Trails' in
                  ((block.harness as { params?: Record<string, unknown> }).params ?? {})
            )
          if (supportsHarnessTrails) {
            const prevHarness = (block.harness ?? {}) as {
              params?: Record<string, HspParamValue>
              [key: string]: unknown
            }
            const prevHarnessParams = prevHarness.params ?? {}
            const prevTrails = prevHarnessParams.Trails
            const nextTrailsVal = Boolean(filteredParams[tKey])
            const nextTrailsParam: HspParamValue = {
              ...(prevTrails ?? {}),
              value: nextTrailsVal,
            }
            if (
              prevTrails &&
              Array.isArray(prevTrails.snapshots) &&
              activeSnap >= 0 &&
              activeSnap < prevTrails.snapshots.length
            ) {
              const nextSnaps = [...prevTrails.snapshots]
              nextSnaps[activeSnap] = nextTrailsVal
              nextTrailsParam.snapshots = nextSnaps
            }
            ;(block as unknown as { harness: Record<string, unknown> }).harness = {
              ...prevHarness,
              params: {
                ...prevHarnessParams,
                Trails: nextTrailsParam,
              },
            }
            delete filteredParams[tKey]
            harnessParamChanged = true
          }
        }

        if (modelEntry.category === 'pitch') {
          const pitchAliases: Array<[string, string]> = [
            ['HeelShift', 'Heel'],
            ['ToeShift', 'Toe'],
            ['Position', 'Pedal'],
            ['Heel', 'HeelShift'],
            ['Toe', 'ToeShift'],
            ['Pedal', 'Position'],
          ]
          for (const [fromKey, toKey] of pitchAliases) {
            if (
              fromKey in filteredParams &&
              !(fromKey in modelEntry.params) &&
              toKey in modelEntry.params &&
              !(toKey in filteredParams)
            ) {
              filteredParams[toKey] = filteredParams[fromKey]
              delete filteredParams[fromKey]
            }
          }
        }

        // [hx-locked-adapt-fixes-v5-9f-s2]
        const COMPACT_CONTEXT_PARAM_ALIASES: Record<string, string[]> = {
          sync1: ['SyncSelect1'],
          sync2: ['SyncSelect2'],
          sync: ['SyncSelect1'],
          tsync1: ['TempoSync1'],
          tsync2: ['TempoSync2'],
          tsync: ['TempoSync1'],
          temposync: ['TempoSync1'],
          bala: ['BalanceA'],
          balb: ['BalanceB'],
          alvl: ['A Level'],
          alevel: ['A Level'],
          blvl: ['B Level'],
          blevel: ['B Level'],
          apan: ['A Pan'],
          bpan: ['B Pan'],
          bpol: ['B Polarity'],
          bpolarity: ['B Polarity'],
          predly: ['Predelay', 'PreDelay'],
          predelay: ['Predelay', 'PreDelay'],
          locut: ['LowCut'],
          lowcutfreq: ['LowCut'],
          hicut: ['HighCut'],
          highcutfreq: ['HighCut'],
          pres: ['Presence'],
          odlvl: ['ODLevel'],
          odsw: ['ODSwitch'],
          midsw: ['MidSwitch'],
          fet: ['FETBoost'],
          jr: ['JazzRock'],
          pos: ['Position'],
          ang: ['Angle'],
          micangle: ['Angle'],
          dist: ['Distance'],
        }
        const LOCKED_PAN_BAL_TARGETS = new Set(['Pan', 'BalanceA', 'BalanceB', 'A Pan', 'B Pan'])
        for (const rawKey of Object.keys(filteredParams)) {
          if (rawKey in modelEntry.params) continue
          const targets = COMPACT_CONTEXT_PARAM_ALIASES[rawKey.toLowerCase().replace(/[\s_-]+/g, '')]
          if (!targets) continue
          const resolvedKey = targets.find((tk) => tk in modelEntry.params)
          if (!resolvedKey) continue
          const incomingVal = filteredParams[rawKey]
          delete filteredParams[rawKey]
          if (lockStructure && LOCKED_PAN_BAL_TARGETS.has(resolvedKey)) {
            const curVal =
              typeof existingFlat[resolvedKey] === 'number' ? (existingFlat[resolvedKey] as number) : 0.5
            const sameNumeric =
              Number.isFinite(Number(incomingVal)) && Math.abs(Number(incomingVal) - curVal) < 1e-4
            if (!sameNumeric) {
              skippedStructuralEdits.push(
                `Skipped Pan/Balance edit (${resolvedKey}) on ${flowIdx}:${blockKey} while lockStructure=true`
              )
            }
            continue
          }
          if (!(resolvedKey in filteredParams)) {
            filteredParams[resolvedKey] = incomingVal
          }
        }

        // [hx-locked-solo2-fixes-v5-9h-s2]
        // Expand Dual-Delay `Feedback` / `Time` & Dual-Cab `Haas` aliases before unknown-param filtering
        for (const rawAliasKey of Object.keys(filteredParams)) {
          if (rawAliasKey in modelEntry.params) continue
          const normK = rawAliasKey.toLowerCase().replace(/[\s_-]+/g, '')
          const val = filteredParams[rawAliasKey]
          if ((normK === 'haas' || normK === 'haasdelay') && 'Delay' in modelEntry.params) {
            delete filteredParams[rawAliasKey]
            if (!('Delay' in filteredParams)) filteredParams.Delay = val
          } else if (normK === 'feedback' && 'FeedbackA' in modelEntry.params) {
            delete filteredParams[rawAliasKey]
            if (!('FeedbackA' in filteredParams)) filteredParams.FeedbackA = val
            if ('FeedbackB' in modelEntry.params && !('FeedbackB' in filteredParams)) {
              filteredParams.FeedbackB = val
            }
          } else if ((normK === 'time' || normK === 'delaytime') && 'TimeA' in modelEntry.params) {
            delete filteredParams[rawAliasKey]
            if (!('TimeA' in filteredParams)) filteredParams.TimeA = val
          }
        }

        // Delay `SyncSelect1` + `TempoSync1: false` zero-time healing, `TimeB` mirror, & newly-enabled negative Headroom reset
        if (modelEntry.category === 'delay' && targetSlot.model !== 'VIC_DelayPolySustain') {
          const hasExplicitPositiveTimeA =
            typeof filteredParams.TimeA === 'number' && Number(filteredParams.TimeA) > 0.005
          const hasExplicitPositiveTime =
            typeof filteredParams.Time === 'number' && Number(filteredParams.Time) > 0.005
          if ('SyncSelect1' in filteredParams && !hasExplicitPositiveTimeA && !hasExplicitPositiveTime) {
            const curTimeSec = Number(existingFlat.TimeA ?? existingFlat.Time ?? 0)
            if (
              (!Number.isFinite(curTimeSec) || curTimeSec <= 0.005) &&
              (filteredParams.TempoSync1 === false ||
                (filteredParams.TempoSync1 === undefined && existingFlat.TempoSync1 === false))
            ) {
              filteredParams.TempoSync1 = true
            }
            if (
              filteredParams.TempoSync1 !== false &&
              'SyncSelect2' in modelEntry.params &&
              filteredParams.SyncSelect2 === undefined &&
              filteredParams.TimeB === undefined
            ) {
              const curTimeBSec = Number(existingFlat.TimeB ?? 0)
              if (!Number.isFinite(curTimeBSec) || curTimeBSec <= 0.005) {
                filteredParams.SyncSelect2 = filteredParams.SyncSelect1
                if ('TempoSync2' in modelEntry.params && filteredParams.TempoSync2 === undefined) {
                  filteredParams.TempoSync2 = true
                }
              }
            }
          } else if (
            hasExplicitPositiveTimeA &&
            'TimeB' in modelEntry.params &&
            filteredParams.TimeB === undefined &&
            filteredParams.SyncSelect2 === undefined &&
            existingFlat.TempoSync2 === false
          ) {
            const curTimeBSec = Number(existingFlat.TimeB ?? 0)
            if (!Number.isFinite(curTimeBSec) || curTimeBSec <= 0.005) {
              filteredParams.TimeB = filteredParams.TimeA
            }
          }
          if (
            'Headroom' in modelEntry.params &&
            filteredParams.Headroom === undefined &&
            typeof existingFlat.Headroom === 'number' &&
            Number(existingFlat.Headroom) < -3 &&
            (u.enabled === true || block['@enabled']?.value === false)
          ) {
            filteredParams.Headroom = 0
          }
        }

        // Electric guitar built-in Cab sub-60 Hz `LowCut` rumble guard in `modify_helix_template`
        if (
          (block.type === 'cab' || modelEntry.category === 'cab') &&
          targetSlot.model.startsWith('HD2_CabMicIr_') &&
          !isBassCabModel(targetSlot.model) &&
          typeof filteredParams.LowCut === 'number' &&
          Number(filteredParams.LowCut) < 60
        ) {
          const flowHasBassAmp = Object.values(flow ?? {}).some(
            (b) => b?.type === 'amp' && typeof b.slot?.[0]?.model === 'string' && isBassAmpModel(b.slot[0].model)
          )
          const combinedCabIntent = [
            recentUserIntentText,
            strippedLatestUserMsg,
            getActiveAcousticAuditContext().userText,
          ]
            .filter((s) => typeof s === 'string' && s.trim().length > 0)
            .join('\n')
          const allowSub60CabLowCut =
            /\b(?:bass|baritone|8[-\s]*string|7[-\s]*string|octaver|(?:cab\s+)?(?:low\s*cut|lo\s*cut|hpf|high[-\s]*pass)\s*(?:at|to|:|=)?\s*[1-5]?\d\s*(?:hz)?|no\s+low\s*cut|full[-\s]*range)\b/i.test(
              combinedCabIntent
            )
          if (!flowHasBassAmp && !allowSub60CabLowCut) {
            const safeCabLowCut =
              typeof existingFlat.LowCut === 'number' && Number(existingFlat.LowCut) >= 60
                ? Number(existingFlat.LowCut)
                : 80
            filteredParams.LowCut = safeCabLowCut
            warnings.push(
              `Preserved electric guitar cab LowCut=${safeCabLowCut} Hz on ${flowIdx}:${blockKey} (${targetSlot.model}) to prevent sub-60 Hz low-end rumble.`
            )
          }
        }

        // Out-of-phase Parametric EQ (`HX2_EQParametric*`) scoop/peak inversion healing (`MidGain < 0` at `1.1 kHz`)
        if (targetSlot.model.startsWith('HX2_EQParametric')) {
          if (
            typeof filteredParams.LowCut === 'number' &&
            Number(filteredParams.LowCut) > 25 &&
            filteredParams.LowCutEnable === undefined &&
            'LowCutEnable' in modelEntry.params
          ) {
            filteredParams.LowCutEnable = true
          }
          if (
            typeof filteredParams.HighCut === 'number' &&
            Number(filteredParams.HighCut) < 19000 &&
            filteredParams.HighCutEnable === undefined &&
            'HighCutEnable' in modelEntry.params
          ) {
            filteredParams.HighCutEnable = true
          }
          const midFreqNum = Number(filteredParams.MidFreq)
          const midGainNum = Number(filteredParams.MidGain)
          if (
            Number.isFinite(midFreqNum) &&
            midFreqNum >= 900 &&
            midFreqNum <= 1600 &&
            Number.isFinite(midGainNum) &&
            midGainNum < 0 &&
            filteredParams.LowGain === undefined
          ) {
            const combinedEqIntent = [
              recentUserIntentText,
              strippedLatestUserMsg,
              getActiveAcousticAuditContext().userText,
            ]
              .filter((s) => typeof s === 'string' && s.trim().length > 0)
              .join('\n')
            const wantsOutPhasePeakAndScoop =
              /\b(?:out[-\s]*of[-\s]*phase|peter\s+green|nasal\s+(?:peak|bark)|scoop\s+at\s+[3-6]\d\d\s*hz)\b/i.test(
                combinedEqIntent
              ) &&
              !/\b(?:cut|scoop|dip|-[1-9](?:\.\d+)?\s*db)\s+(?:at\s+)?(?:1\.1\s*khz|1100\s*hz|1\.2\s*khz|1200\s*hz)\b/i.test(
                combinedEqIntent
              )
            if (wantsOutPhasePeakAndScoop) {
              const boostMatch = /\+([1-9](?:\.\d+)?)\s*db[^.\n]{0,36}(?:nasal|peak|1\.1\s*khz|1100\s*hz)/i.exec(
                combinedEqIntent
              )
              const recoveredBoost = boostMatch ? Number(boostMatch[1]) : 4.0
              filteredParams.LowEnable = true
              if (typeof filteredParams.LowFreq !== 'number') filteredParams.LowFreq = 500
              filteredParams.LowGain = midGainNum
              filteredParams.LowShelfEnable = false
              filteredParams.MidEnable = true
              filteredParams.MidGain = recoveredBoost
            }
          }
        }

        for (const pKey of Object.keys(filteredParams)) {
          const pSchema = modelEntry.params[pKey]
          if (!pSchema) {
            const rawVal = filteredParams[pKey]
            delete filteredParams[pKey]
            if (
              targetSlot.model === 'P35_AppDSPSplitY' &&
              pKey.toLowerCase() === 'routeto' &&
              Number(rawVal) === 0.5
            ) {
              // Harmless no-op: Split Y already routes an even 50/50 unity stereo split at BalanceA/B=0.5
              continue
            }
            droppedParams.push(
              `${flowIdx}:${blockKey} (${targetSlot.model}) ignored unknown param '${pKey}'`
            )
            continue
          }
          const rawNum =
            typeof filteredParams[pKey] === 'number'
              ? (filteredParams[pKey] as number)
              : Number(filteredParams[pKey])
          if (
            isHzFrequencyParam(pKey, pSchema, modelEntry) &&
            isNormalizedHzUnitMistake(pKey, rawNum)
          ) {
            delete filteredParams[pKey]
            const keptNote =
              existingFlat[pKey] !== undefined
                ? `kept existing ${String(existingFlat[pKey])} Hz`
                : 'used safe Hz default'
            droppedParams.push(
              `${flowIdx}:${blockKey} (${targetSlot.model}) ignored normalized 0..1 value (${String(rawNum)}) for Hz param '${pKey}' (${keptNote})`
            )
            warnings.push(
              `Ignored normalized 0..1 value (${String(rawNum)}) for Hz parameter '${pKey}' on ${flowIdx}:${blockKey} (${targetSlot.model}); ${keptNote}.`
            )
          } else if (
            isNormalizedLevelNegativeDbMistake(pKey, pSchema, rawNum, modelEntry) ||
            (/(?:level|vol)$/i.test(pKey) &&
              (pSchema.min ?? pSchema.observedMin) === 0 &&
              (pSchema.max ?? pSchema.observedMax) === 1 &&
              Number.isFinite(rawNum) &&
              rawNum < 0)
          ) {
            delete filteredParams[pKey]
            const keptNote =
              existingFlat[pKey] !== undefined
                ? `kept existing ${String(existingFlat[pKey])}`
                : 'used safe non-zero default'
            droppedParams.push(
              `${flowIdx}:${blockKey} (${targetSlot.model}) ignored negative dB value (${String(rawNum)}) for 0..1 knob '${pKey}' (${keptNote})`
            )
            warnings.push(
              `Ignored negative dB value (${String(rawNum)}) for normalized 0..1 parameter '${pKey}' on ${flowIdx}:${blockKey} (${targetSlot.model}) to avoid muting; ${keptNote}.`
            )
          }
        }

        // Delay feedback ceiling guard (Cosmos Echo self-oscillates around 0.50; standard delays <= 0.85)
        if (
          modelEntry.category === 'delay' &&
          !userExplicitlyRequestsDelayOscillation(recentUserIntentText)
        ) {
          const fbCeiling = getSafeDelayFeedbackCeiling(targetSlot.model)
          for (const fbKey of ['Feedback', 'FeedbackA', 'FeedbackB', 'LFeedback', 'RFeedback'] as const) {
            if (!(fbKey in filteredParams)) continue
            const rawFb =
              typeof filteredParams[fbKey] === 'number'
                ? (filteredParams[fbKey] as number)
                : Number(filteredParams[fbKey])
            if (!Number.isFinite(rawFb)) continue
            const normFb =
              rawFb > 10 && rawFb <= 100
                ? rawFb / 100
                : rawFb > 1 && rawFb <= 10
                  ? rawFb / 10
                  : rawFb
            if (normFb > fbCeiling) {
              filteredParams[fbKey] = fbCeiling
              warnings.push(
                `Capped ${fbKey} (${Number(normFb.toFixed(2))} -> ${fbCeiling}) on ${flowIdx}:${blockKey} (${targetSlot.model}) to prevent runaway self-oscillation.`
              )
            }
          }
        }

        // Parametric EQ band enable coupling & parked -24dB shelf-cut safeguard (e.g. HX2_EQParametricStereo)
        if (modelEntry.category === 'eq') {
          const bandEnablePairs: Array<[string[], string, string?]> = [
            [['LowFreq', 'LowGain', 'LowQ'], 'LowEnable'],
            [['MidFreq', 'MidGain', 'MidQ'], 'MidEnable'],
            [['HighFreq', 'HighGain', 'HighQ'], 'HighEnable'],
            [['LowShelfFreq', 'LowShelfGain'], 'LowShelfEnable', 'LowShelfGain'],
            [['HighShelfFreq', 'HighShelfGain'], 'HighShelfEnable', 'HighShelfGain'],
            [['LowCut'], 'LowCutEnable'],
            [['HighCut'], 'HighCutEnable'],
          ]
          for (const [paramKeys, enableKey, shelfGainKey] of bandEnablePairs) {
            if (!(enableKey in modelEntry.params)) continue
            const touchedValidBandParam = paramKeys.some((k) => k in filteredParams)
            if (touchedValidBandParam && filteredParams[enableKey] === undefined) {
              filteredParams[enableKey] = true
            }
            if (
              shelfGainKey &&
              shelfGainKey in modelEntry.params &&
              filteredParams[enableKey] === true &&
              existingFlat[enableKey] === false &&
              filteredParams[shelfGainKey] === undefined &&
              typeof existingFlat[shelfGainKey] === 'number' &&
              (existingFlat[shelfGainKey] as number) <= -23.5
            ) {
              filteredParams[shelfGainKey] = 0
            }
          }
        }

        // Coupling 1: VIC_FeedbackSim (`0:b03`) — Swelling EBow Always-ON vs. On-Demand/Dynamic un-parking
        if (targetSlot.model === 'VIC_FeedbackSim') {
          const wantsEbow = userRequestsEbowFeedback(recentUserIntentText)
          const wantsFbOn = userExplicitlyRequestsFeedbackerOn(recentUserIntentText)
          const wantsMaxFbGain =
            /\b(?:max(?:imum)?\s+feedback|(?:feedback\s+)?gain\s*(?:at|to|:|=)\s*(?:1\.0\b|10\b|100%)|out\s+of\s+control)\b/i.test(
              recentUserIntentText
            )
          const isEffectiveOn =
            typeof effectiveEnabledUpdate === 'boolean'
              ? effectiveEnabledUpdate
              : (block['@enabled']?.value ?? false) === true || wantsFbOn

          if ('Enable' in modelEntry.params && filteredParams.Enable === undefined) {
            if (isEffectiveOn && existingFlat.Enable === false) {
              filteredParams.Enable = true
            } else if (!isEffectiveOn && existingFlat.Enable === true) {
              filteredParams.Enable = false
            }
          }

          if (wantsEbow) {
            if (filteredParams.DryCtrl === undefined) filteredParams.DryCtrl = 2
            if (filteredParams.FeedbackType === undefined) {
              if (
                /\boctave\b/i.test(recentUserIntentText) &&
                !/\b(?:-octave|below|sub)\b/i.test(recentUserIntentText)
              ) {
                filteredParams.FeedbackType = 2
              } else if (existingFlat.FeedbackType === undefined || existingFlat.FeedbackType === 11) {
                filteredParams.FeedbackType = 1
              }
            }
            if (
              filteredParams.Attack === undefined &&
              (typeof existingFlat.Attack !== 'number' || (existingFlat.Attack as number) >= 3.5)
            ) {
              filteredParams.Attack = 0.55
            }
            if (
              filteredParams.ReleaseTime === undefined &&
              (typeof existingFlat.ReleaseTime !== 'number' ||
                (existingFlat.ReleaseTime as number) <= 0.25)
            ) {
              filteredParams.ReleaseTime = 1.5
            }
            if (
              filteredParams.Gain === undefined &&
              !wantsMaxFbGain &&
              typeof existingFlat.Gain === 'number' &&
              (existingFlat.Gain as number) >= 0.95
            ) {
              filteredParams.Gain = 0.72
            }
            if (filteredParams.Trails === undefined) filteredParams.Trails = true
          } else if (u.enabled !== false || Object.keys(filteredParams).length > 0) {
            if (
              filteredParams.Attack === undefined &&
              typeof existingFlat.Attack === 'number' &&
              (existingFlat.Attack as number) >= 5.5 &&
              !/\b6(?:\.0)?\s*s(?:ec)?\b|\bslow\s+6/i.test(recentUserIntentText)
            ) {
              filteredParams.Attack = 0.55
            }
            if (
              filteredParams.Gain === undefined &&
              !wantsMaxFbGain &&
              typeof existingFlat.Gain === 'number' &&
              (existingFlat.Gain as number) >= 0.98
            ) {
              filteredParams.Gain = 0.68
            }
            if (filteredParams.Trails === undefined) filteredParams.Trails = true
          }
        }

        // Coupling 2: VIC_DelayPolySustain (`0:b02`) — Always initialize harness Trails=true so bypass fades out smoothly
        if (targetSlot.model === 'VIC_DelayPolySustain') {
          const curTrailsVal = (
            block.harness as { params?: { Trails?: { value?: unknown } } } | undefined
          )?.params?.Trails?.value
          if (typeof curTrailsVal !== 'boolean') {
            setSyncedHarnessTrails(block, true)
            harnessParamChanged = true
          }
          if (
            effectiveEnabledUpdate === true &&
            'FreezeSwitch' in modelEntry.params &&
            filteredParams.FreezeSwitch === undefined &&
            existingFlat.FreezeSwitch === false
          ) {
            filteredParams.FreezeSwitch = true
          }
        }

        // Coupling 3: Un-park subtle tone-filter Wah (`0:b05` FcHigh=500, Mix=0.17, Level=-12.7dB) when Wah is explicitly requested
        if (modelEntry.category === 'wah' && userMentionsWah && u.enabled !== false) {
          const isParkedSubtleFilter =
            typeof existingFlat.FcHigh === 'number' &&
            (existingFlat.FcHigh as number) <= 600 &&
            typeof existingFlat.Mix === 'number' &&
            (existingFlat.Mix as number) < 0.35 &&
            typeof existingFlat.Level === 'number' &&
            (existingFlat.Level as number) < -8
          if (isParkedSubtleFilter) {
            if (filteredParams.FcHigh === undefined) filteredParams.FcHigh = 2100
            if (filteredParams.Mix === undefined) filteredParams.Mix = 1.0
            if (filteredParams.Level === undefined) filteredParams.Level = 0
          }
        }

// [hx-gsg100-complete-v5-7g]
        // Coupling 4: Grammatico GSG (`HD2_AmpGSG100`) full switch couplings (ODSwitch, PAB, JazzRock, MidSwitch, FETBoost, Bright)
        if ('ODSwitch' in modelEntry.params) {
          const combinedGsgOdIntent = [
            recentUserIntentText,
            strippedLatestUserMsg,
            getActiveAcousticAuditContext().userText,
          ]
            .filter((s) => typeof s === 'string' && s.trim().length > 0)
            .join('\n')
          const editWantsOdOff =
            /\b(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\s*(?:[:=]\s*)?(?:disabled|off|bypassed|false)\b|\b(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\b(?:\s*(?:,\s*(?:and\s+)?|\s+(?:and|&|\/)\s+)(?:the\s+)?(?:pab|preamp\s+boost|fet\s*boost|bright(?:\s+switch)?|mid\s*switch)){1,4}\s+(?:all\s+)?(?:disabled|off|bypassed|false)\b|\b(?:disable|turn\s+off|bypass|no|without|avoid|don'?t\s+(?:use|enable|turn\s+on)|keep\s+(?:the\s+)?(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\s+off)\b[^.\n]{0,24}\b(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\b/i.test(
              combinedGsgOdIntent
            ) ||
            /\b(?:disable|turn\s+off|bypass|no|without)\s+(?:the\s+)?(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\b/i.test(
              combinedGsgOdIntent
            )
          const editWantsOdOn =
            !editWantsOdOff &&
            /\b(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\s*(?:enabled|on|active|true|engaged)\b|\b(?:enable|turn\s+on|engage|with)\s+(?:the\s+)?(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\b/i.test(
              recentUserIntentText
            )
          if (
            ('ODDrive' in filteredParams || 'ODLevel' in filteredParams) &&
            filteredParams.ODSwitch === undefined &&
            existingFlat.ODSwitch === false &&
            !editWantsOdOff
          ) {
            filteredParams.ODSwitch = true
          } else if (editWantsOdOn && filteredParams.ODSwitch === undefined && existingFlat.ODSwitch === false) {
            filteredParams.ODSwitch = true
          } else if (editWantsOdOff && filteredParams.ODSwitch === undefined && existingFlat.ODSwitch === true) {
            filteredParams.ODSwitch = false
          }
        }
// [hx-gsg100-parity-polish-v5-7h]
        if ('PAB' in modelEntry.params) {
          const editWantsPabOff =
            /\b(?:keep\s+)?(?:the\s+)?(?:pab|preamp\s+boost)\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass|avoid|don'?t\s+(?:use|enable))\s+(?:the\s+)?(?:pab|preamp\s+boost)\b/i.test(
              recentUserIntentText
            )
          const editWantsPabOn = !editWantsPabOff && /\b(?:pab|preamp\s+boost)\b/i.test(recentUserIntentText)
          if (editWantsPabOff && filteredParams.PAB === undefined && existingFlat.PAB === true) {
            filteredParams.PAB = false
          } else if (editWantsPabOn && filteredParams.PAB === undefined && existingFlat.PAB === false) {
            filteredParams.PAB = true
          } else if (
            // Only Bass/Mid are fully bypassed under PAB; Treble still works slightly and MidSwitch still shapes lows/mids
            ('Bass' in filteredParams || 'Mid' in filteredParams) &&
            filteredParams.PAB === undefined &&
            existingFlat.PAB === true &&
            !editWantsPabOn
          ) {
            filteredParams.PAB = false
          }
        }
        if ('JazzRock' in modelEntry.params) {
          if (filteredParams.JazzRock === undefined) {
            const editWantsRock =
              /\brock\s+(?:voicing|mode|switch|channel|tonestack|tone\s*stack)\b|\bjazz\s*\/?\s*rock\s*(?:switch\s*)?(?:to|on|set\s+to|=|:)?\s*(?:rock|true)\b/i.test(
                recentUserIntentText
              )
            const editWantsJazz =
              /\bjazz\s+(?:voicing|mode|switch|channel|tonestack|tone\s*stack)\b|\bjazz\s*\/?\s*rock\s*(?:switch\s*)?(?:to|on|set\s+to|=|:)?\s*(?:jazz|false)\b/i.test(
                recentUserIntentText
              )
            if (editWantsRock && !editWantsJazz && existingFlat.JazzRock !== true) {
              filteredParams.JazzRock = true
            } else if (editWantsJazz && !editWantsRock && existingFlat.JazzRock !== false) {
              filteredParams.JazzRock = false
            }
          }
          if (
            typeof filteredParams.JazzRock === 'boolean' &&
            typeof existingFlat.JazzRock === 'boolean' &&
            filteredParams.JazzRock !== existingFlat.JazzRock
          ) {
            warnings.push(
              filteredParams.JazzRock
                ? 'Switched HD2_AmpGSG100 JazzRock -> Rock (louder, traditional mid center); tone-stack knobs rarely translate between Jazz and Rock—re-dial Bass/Mid/Treble and check ChVol.'
                : 'Switched HD2_AmpGSG100 JazzRock -> Jazz (quieter, lower mid center); tone-stack knobs rarely translate between Jazz and Rock—re-dial Bass/Mid/Treble and check ChVol.'
            )
          }
        }
        if ('MidSwitch' in modelEntry.params && filteredParams.MidSwitch === undefined) {
          const editWantsMidOff =
            /\bmid\s*(?:switch|boost)\s*(?:off|disabled|bypassed|false)\b|\b(?:disable|turn\s+off|bypass|no|without|avoid|don'?t\s+use)\s+(?:the\s+)?mid\s*(?:switch|boost)\b/i.test(
              recentUserIntentText
            )
          const editWantsMidOn =
            !editWantsMidOff &&
            /\bmid\s*(?:switch|boost)\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|turn\s+on|engage|with)\s+(?:the\s+)?mid\s*(?:switch|boost)\b/i.test(
              recentUserIntentText
            )
          if (editWantsMidOn && existingFlat.MidSwitch !== true) {
            filteredParams.MidSwitch = true
          } else if (editWantsMidOff && existingFlat.MidSwitch !== false) {
            filteredParams.MidSwitch = false
          }
        }
        if ('FETBoost' in modelEntry.params && filteredParams.FETBoost === undefined) {
          const editWantsFetOff =
            /\b(?:no|without|disable|turn\s+off|bypass|avoid|don'?t\s+(?:use|enable|turn\s+on))\s+(?:the\s+)?fet\s*boost\b|\b(?:keep\s+)?(?:the\s+)?fet\s*boost\s*(?:off|disabled|false)\b/i.test(
              recentUserIntentText
            )
          const editWantsFetOn = !editWantsFetOff && /\bfet\s*boost\b/i.test(recentUserIntentText)
          if (editWantsFetOn && existingFlat.FETBoost !== true) {
            filteredParams.FETBoost = true
          } else if (editWantsFetOff && existingFlat.FETBoost !== false) {
            filteredParams.FETBoost = false
          }
        }
        if ('Bright' in modelEntry.params && typeof filteredParams.Bright === 'boolean') {
          filteredParams.Bright = filteredParams.Bright ? 1 : 0
        }

        // [hx-lock-quality-v5-8d]
        // Amp Master Volume Ceiling Parity Guard in modify_helix_template (cascaded_boutique GSG100 & modern_high_gain)
        if (modelEntry.category === 'amp') {
          const userExplicitHighMasterEdit =
            /\b(?:crank(?:ed|ing)?\s+(?:the\s+)?master|high\s+master|max(?:ed)?\s+master|power[-\s]*tube\s+(?:saturation|clipping|distort)|chunky\s+low\s*end|master\s*(?:vol(?:ume)?)?\s*(?:at|to|:|=)\s*(?:0\.[6-9]\d*|1(?:\.0)?\b|[6-9](?:\.\d)?\b|10\b|[6-9]\d%|100%))\b/i.test(
              recentUserIntentText
            )
          const editMasterKey =
            'Master' in modelEntry.params
              ? 'Master'
              : 'MasterVol' in modelEntry.params
                ? 'MasterVol'
                : 'ODMaster' in modelEntry.params
                  ? 'ODMaster'
                  : undefined
          if (editMasterKey && editMasterKey in filteredParams && !userExplicitHighMasterEdit) {
            const rawM = Number(filteredParams[editMasterKey])
            const normM =
              Number.isFinite(rawM) && rawM > 10 && rawM <= 100
                ? rawM / 100
                : Number.isFinite(rawM) && rawM > 1 && rawM <= 10
                  ? rawM / 10
                  : rawM
            const mergedAmpPreview = { ...existingFlat, ...filteredParams }
            const ampClassEdit = classifyAmpGainTopology(modelEntry.model, mergedAmpPreview)
            const isOmegaChunkyLowEdit =
              /OmegaGrano/i.test(modelEntry.model) &&
              typeof mergedAmpPreview.Volume === 'number' &&
              (mergedAmpPreview.Volume as number) <= 0.45
            if (!isOmegaChunkyLowEdit && Number.isFinite(normM)) {
              if (ampClassEdit === 'cascaded_boutique' && normM > 0.58) {
                filteredParams[editMasterKey] = 0.5
                warnings.push(
                  `Controlled "${modelEntry.model}" ${editMasterKey} (${Number(normM.toFixed(2))} -> 0.50) to avoid harsh 100W power-amp clipping; use ChVol for clean output loudness.`
                )
              } else if (ampClassEdit === 'modern_high_gain' && normM > 0.65) {
                filteredParams[editMasterKey] = 0.5
                warnings.push(
                  `Controlled preamp-driven high-gain "${modelEntry.model}" ${editMasterKey} (${Number(normM.toFixed(2))} -> 0.50) to prevent flubby power-tube sag; use ChVol/Level for loudness.`
                )
              }
            }
          }
        }

        // [hx-oem-amp-guards-v5-7j-s2]
        if (modelEntry.category === 'amp' && modelEntry.model !== 'HD2_AmpGSG100') {
          const oemEditRes = applyOemAmpSwitchGuards(
            modelEntry.model,
            filteredParams,
            modelEntry.params,
            recentUserIntentText,
            existingFlat
          )
          if (oemEditRes.warnings.length > 0) warnings.push(...oemEditRes.warnings)
        }

        // Coupling 5: Modulation manual float Speed/Rate flips TempoSync1 -> false when SyncSelect1 was not passed
        if (
          modelEntry.category === 'modulation' &&
          'TempoSync1' in modelEntry.params &&
          (('Speed' in filteredParams && typeof filteredParams.Speed === 'number') ||
            ('Rate' in filteredParams && typeof filteredParams.Rate === 'number')) &&
          filteredParams.TempoSync1 === undefined &&
          filteredParams.SyncSelect1 === undefined &&
          existingFlat.TempoSync1 === true
        ) {
          filteredParams.TempoSync1 = false
        }

        // Coupling 6: Always un-park stored negative Headroom (-11.62 dB), sub-25Hz LowCut, & Trails=false on CrissCross Delay (`1:b14`)
        if (targetSlot.model === 'HD2_DelayCrissCrossStereo' && u.enabled !== false) {
          if (
            filteredParams.Headroom === undefined &&
            typeof existingFlat.Headroom === 'number' &&
            (existingFlat.Headroom as number) < 0
          ) {
            filteredParams.Headroom = 0
          }
          if (
            filteredParams.LowCut === undefined &&
            typeof existingFlat.LowCut === 'number' &&
            (existingFlat.LowCut as number) < 25
          ) {
            filteredParams.LowCut = 100
          }
          const curDlyTrails = (
            block.harness as { params?: { Trails?: { value?: unknown } } } | undefined
          )?.params?.Trails?.value
          if (curDlyTrails === false && filteredParams.Trails === undefined) {
            setSyncedHarnessTrails(block, true)
            harnessParamChanged = true
          }
          const nextSyncOff =
            filteredParams.TempoSync1 === false ||
            (filteredParams.TempoSync1 === undefined && existingFlat.TempoSync1 === false)
          if (nextSyncOff && filteredParams.TimeA === undefined && existingFlat.TimeA === 0) {
            filteredParams.TimeA = 0.375
            if (filteredParams.TimeB === undefined && existingFlat.TimeB === 0) {
              filteredParams.TimeB = 0.5
            }
          }
        }

        // Coupling 7: Dynamic Hall (`1:b07`) 29.5s extreme Decay & -14.3 dB Level trim on rhythm/W/D/W edits
        if (targetSlot.model === 'VIC_ReverbRotatingStereo' && u.enabled !== false) {
          const wantsTightOrWdw =
            userExplicitlyWantsWdw ||
            /\b(?:rhythm|tight(?:er)?|short|room|subtle|clean\s+up|less\s+wash)\b/i.test(
              recentUserIntentText
            )
          if (
            wantsTightOrWdw &&
            filteredParams.Decay === undefined &&
            typeof existingFlat.Decay === 'number' &&
            (existingFlat.Decay as number) >= 20
          ) {
            filteredParams.Decay = 3.2
          }
          if (
            wantsTightOrWdw &&
            filteredParams.Level === undefined &&
            typeof existingFlat.Level === 'number' &&
            (existingFlat.Level as number) <= -12
          ) {
            filteredParams.Level = -6
          }
        }
      }

      let merged: Record<string, unknown> = { ...existingFlat, ...filteredParams }
      if (getWhammyPitchSpec(targetSlot.model)) {
        merged = reconcileWhammyPitchParams(targetSlot.model, merged, {
          allowSymmetricCenter: userExplicitlyWantsSymmetricWhammy,
          allowParkedDry: userExplicitlyWantsWhammyDryStart,
          explicitKeys: new Set(Object.keys(filteredParams)),
          warnings,
        })
      }
      const clamped = validateAndClampParams(targetSlot.model, merged)
      if (
        modelEntry?.category === 'delay' &&
        !userExplicitlyRequestsDelayOscillation(recentUserIntentText)
      ) {
        const fbCeiling = getSafeDelayFeedbackCeiling(targetSlot.model)
        const triggerLimit = fbCeiling < 0.85 ? fbCeiling : 0.88
        for (const fbKey of ['Feedback', 'FeedbackA', 'FeedbackB', 'LFeedback', 'RFeedback']) {
          if (!(fbKey in filteredParams)) continue
          const fbVal = clamped[fbKey]
          if (typeof fbVal === 'number' && fbVal > triggerLimit && fbVal <= 1) {
            clamped[fbKey] = fbCeiling
            warnings.push(
              `Capped delay ${fbKey} to ${fbCeiling} on ${flowIdx}:${blockKey} (${targetSlot.model}) to prevent runaway self-oscillation (specify "self-oscillating / 100% feedback" to override).`
            )
          }
        }
      }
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
      if (!isRoutingBlock) {
        touchedFxBlockKeys.add(blockCompositeKey)
        const recSet = explicitlySetParamKeysByBlock.get(blockCompositeKey) ?? new Set<string>()
        for (const fk of Object.keys(filteredParams)) {
          recSet.add(fk)
        }
        if (harnessParamChanged) {
          recSet.add('Trails')
        }
        explicitlySetParamKeysByBlock.set(blockCompositeKey, recSet)
      }
      const appliedMeaningfulEdit =
        modelChanged || harnessParamChanged || Object.keys(filteredParams).length > 0
      if (isSplitOrJoinBlock && appliedMeaningfulEdit) {
        touchedSplitJoinKeys.add(blockCompositeKey)
      }
      const keepBypassedByDefault =
        (targetSlot.model === 'VIC_DelayPolySustain' &&
          !userExplicitlyRequestsPolySustainOn(recentUserIntentText)) ||
        (targetSlot.model === 'VIC_FeedbackSim' &&
          !userExplicitlyRequestsFeedbackerOn(recentUserIntentText))
      if (
        !isRoutingBlock &&
        !keepBypassedByDefault &&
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

  // [hx-locked-solo2-fixes-v5-9h-s2]
  // Clamp inherited positive `P35_AppDSPJoin` master `Level` (e.g. `000_Like a Stone.hsp` `+3 dB` -> `0 dB`)
  // on non-WDW template adaptations when parallel `A Level` & `B Level` remain near `0 dB`
  if (
    !userExplicitlyWantsWdw &&
    (touchedFxBlockKeys.size > 0 || touchedSplitJoinKeys.size > 0 || rawUpdates.length > 0)
  ) {
    const combinedJoinIntent = [
      recentUserIntentText,
      strippedLatestUserMsg,
      getActiveAcousticAuditContext().userText,
    ]
      .filter((s) => typeof s === 'string' && s.trim().length > 0)
      .join('\n')
    const userExplicitPositiveJoinLevel =
      /\b(?:merge|join)\b[^.\n]{0,45}\blevel\s*(?:at|to|:|=)?\s*\+?[1-9]/i.test(combinedJoinIntent)
    if (!userExplicitPositiveJoinLevel) {
      for (let jFlowIdx = 0; jFlowIdx < doc.preset.flow.length; jFlowIdx++) {
        const jFlow = doc.preset.flow[jFlowIdx]
        if (!jFlow || typeof jFlow !== 'object') continue
        for (const [jKey, jBlk] of Object.entries(jFlow)) {
          if (!jBlk || jBlk.type !== 'join' || jBlk['@enabled']?.value === false) continue
          const jCompKey = `${jFlowIdx}:${jKey}`
          if (explicitlySetParamKeysByBlock.get(jCompKey)?.has('Level')) continue
          const jParams = jBlk.slot?.[0]?.params
          if (!jParams) continue
          const curMasterLvl = typeof jParams.Level?.value === 'number' ? jParams.Level.value : 0
          const curALvl = typeof jParams['A Level']?.value === 'number' ? jParams['A Level'].value : 0
          const curBLvl = typeof jParams['B Level']?.value === 'number' ? jParams['B Level'].value : 0
          if (curMasterLvl > 0.05 && curALvl >= -1 && curBLvl >= -1) {
            const prevLvl = jParams.Level
            const nextLvl: HspParamValue = { ...(prevLvl ?? {}), value: 0 }
            if (
              prevLvl &&
              Array.isArray(prevLvl.snapshots) &&
              activeSnap >= 0 &&
              activeSnap < prevLvl.snapshots.length
            ) {
              const snaps = [...prevLvl.snapshots]
              snaps[activeSnap] = 0
              nextLvl.snapshots = snaps
            }
            jParams.Level = nextLvl
            touchedSplitJoinKeys.add(jCompKey)
            warnings.push(
              `Normalized Merge ${jCompKey} (P35_AppDSPJoin) master Level (+${curMasterLvl} dB -> 0 dB) to prevent parallel-summing overshoot.`
            )
          }
        }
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

    // [hx-lock-quality-polish-v5-8e]
    // Dual-Cab Complementary Mic Parity Guard in modify_helix_template (prevents cab-dual-identical-mics on same-cab dual cabs)
    const userExplicitIdenticalMicsEdit =
      /\b(?:same\s+mic\s+on\s+both|identical\s+mics?|both\s+(?:slots?|cabs?)\s+(?:with|using)\s+(?:the\s+)?same\s+mic)\b/i.test(
        recentUserIntentText
      )
    if (
      !userExplicitIdenticalMicsEdit &&
      s0.model === s1.model &&
      s0.model.startsWith('HD2_CabMicIr_')
    ) {
      const m0Val = s0.params.Mic?.value
      const m1Val = s1.params.Mic?.value
      const sameMic =
        (m0Val === undefined && m1Val === undefined) ||
        (m0Val !== undefined && m1Val !== undefined && String(m0Val).toLowerCase() === String(m1Val).toLowerCase())
      const a0 =
        typeof s0.params.Angle?.value === 'number'
          ? s0.params.Angle.value
          : s0.params.Angle?.value === true
            ? 45
            : 0
      const a1 =
        typeof s1.params.Angle?.value === 'number'
          ? s1.params.Angle.value
          : s1.params.Angle?.value === true
            ? 45
            : 0
      const dist0 = typeof s0.params.Distance?.value === 'number' ? s0.params.Distance.value : 2.0
      const dist1 = typeof s1.params.Distance?.value === 'number' ? s1.params.Distance.value : 2.0
      const pos0 = typeof s0.params.Position?.value === 'number' ? s0.params.Position.value : 0.25
      const pos1 = typeof s1.params.Position?.value === 'number' ? s1.params.Position.value : 0.25
      if (sameMic && a0 === a1 && Math.abs(dist0 - dist1) < 0.5 && Math.abs(pos0 - pos1) < 0.15) {
        const comp = resolveComplementaryCabMicIndex(s1.model, m0Val)
        if (comp) {
          setSlotNumericParam(s1, 'Mic', comp.index)
          const nextDist = Math.min(12, Math.max(1, Math.round((dist0 + 1.0) * 4) / 4))
          if (Math.abs(dist0 - dist1) < 0.25) {
            setSlotNumericParam(s1, 'Distance', nextDist)
          }
          warnings.push(
            `Paired complementary right-slot mic "${comp.label}" (Distance=${s1.params.Distance?.value ?? nextDist}") on Dual Cab ${flowIdx}:${blockKey} (${s1.model}) so both slots add tonal depth instead of duplicating identical mics.`
          )
        }
      }
    }
  }

  const setSyncedSlotParam = (
    slot: { params: Record<string, HspParamValue> },
    key: string,
    val: number | boolean | string
  ) => {
    const prev = slot.params[key]
    const next: HspParamValue = { ...(prev ?? {}), value: val }
    if (prev && Array.isArray(prev.snapshots) && activeSnap >= 0 && activeSnap < prev.snapshots.length) {
      const snaps = [...prev.snapshots]
      snaps[activeSnap] = val
      next.snapshots = snaps
    }
    slot.params[key] = next
  }

  if (wetDelayIntent.bypassAllModulation) {
    doc.preset.flow.forEach((flObj, fIdx) => {
      for (const [bKey, blk] of Object.entries(flObj ?? {})) {
        if (blk.type !== 'fx') continue
        const s0 = blk.slot?.[0]
        const m0 = s0 ? getModel(s0.model) : undefined
        if (m0?.category === 'modulation' && (blk['@enabled']?.value ?? true)) {
          const prevEn = blk['@enabled'] ?? { value: false }
          const nextEn: HspBlock['@enabled'] = { ...prevEn, value: false }
          if (Array.isArray(prevEn.snapshots) && activeSnap >= 0 && activeSnap < prevEn.snapshots.length) {
            const snaps = [...prevEn.snapshots]
            snaps[activeSnap] = false
            nextEn.snapshots = snaps
          }
          blk['@enabled'] = nextEn
          warnings.push(`Bypassed modulation block ${fIdx}:${bKey} (${s0!.model}) per request.`)
        }
      }
    })
  }

  if (userExplicitlyWantsWdw && doc.preset.flow.length === 2) {
    const flow1 = doc.preset.flow[1]
    const f1Splits = Object.values(flow1 ?? {}).filter((b) => b.type === 'split')
    const f1SplitPos = f1Splits.length > 0 ? Math.max(...f1Splits.map((b) => b.position)) : -1
    if (f1SplitPos >= 0) {
      for (const [bKey, blk] of Object.entries(flow1)) {
        if (blk.type !== 'fx') continue
        const s0 = blk.slot?.[0]
        const m0 = s0 ? getModel(s0.model) : undefined
        if (!s0 || !m0 || (m0.category !== 'delay' && m0.category !== 'reverb')) continue

        const compKey = `1:${bKey}`
        if (
          blk.position > f1SplitPos &&
          blk['@enabled']?.value === false &&
          !allExplicitDisableKeys.has(compKey)
        ) {
          const prevEn = blk['@enabled'] ?? { value: true }
          const nextEn: HspBlock['@enabled'] = { ...prevEn, value: true }
          if (Array.isArray(prevEn.snapshots) && activeSnap >= 0 && activeSnap < prevEn.snapshots.length) {
            const snaps = [...prevEn.snapshots]
            snaps[activeSnap] = true
            nextEn.snapshots = snaps
          }
          blk['@enabled'] = nextEn
          touchedFxBlockKeys.add(compKey)
          warnings.push(
            `Auto-enabled parallel Flow 1 wet branch ${compKey} (${s0.model}) so W/D/W Path B outputs wet signal instead of bypassed dry bleed.`
          )
        }

        if (!(blk['@enabled']?.value ?? true)) continue

        if ('Mix' in m0.params) {
          const curMix = typeof s0.params?.Mix?.value === 'number' ? (s0.params.Mix.value as number) : 0
          if (curMix < 0.99) {
            setSyncedSlotParam(s0, 'Mix', 1.0)
            warnings.push(
              `Enforced Mix=1.0 (100% kill-dry) on Flow 1 wet block ${compKey} (${s0.model}) for true W/D/W routing.`
            )
          }
        }

        const expSet = explicitlySetParamKeysByBlock.get(compKey) ?? new Set<string>()
        if (wetDelayIntent.wetLevelDb !== undefined && 'Level' in m0.params) {
          const curLvl =
            typeof s0.params?.Level?.value === 'number' ? (s0.params.Level.value as number) : undefined
          const isNormalizedPositiveMistake =
            wetDelayIntent.wetLevelDb < 0 &&
            curLvl !== undefined &&
            curLvl > 0 &&
            curLvl <= 1
          if (!expSet.has('Level') || isNormalizedPositiveMistake) {
            setSyncedSlotParam(s0, 'Level', wetDelayIntent.wetLevelDb)
          }
        }

        if (wetDelayIntent.trails !== undefined && !expSet.has('Trails')) {
          setSyncedHarnessTrails(blk, wetDelayIntent.trails)
        }
      }
    }
  }

  // Backfill explicit user-requested stereo delay subdivisions, Headroom (dB), and Trails on active touched delay blocks
  doc.preset.flow.forEach((flObj, fIdx) => {
    for (const [bKey, blk] of Object.entries(flObj ?? {})) {
      if (blk.type !== 'fx' || !(blk['@enabled']?.value ?? true)) continue
      const compKey = `${fIdx}:${bKey}`
      if (!touchedFxBlockKeys.has(compKey)) continue
      const s0 = blk.slot?.[0]
      const m0 = s0 ? getModel(s0.model) : undefined
      if (!s0 || !m0 || m0.category !== 'delay' || s0.model === 'VIC_DelayPolySustain') continue
      if (!s0.params) s0.params = {}
      const expSet = explicitlySetParamKeysByBlock.get(compKey) ?? new Set<string>()

      if (
        wetDelayIntent.leftSync !== undefined &&
        'SyncSelect1' in m0.params &&
        !expSet.has('SyncSelect1') &&
        !expSet.has('TimeA') &&
        !expSet.has('Time')
      ) {
        if ('TempoSync1' in m0.params) setSyncedSlotParam(s0, 'TempoSync1', true)
        setSyncedSlotParam(s0, 'SyncSelect1', wetDelayIntent.leftSync)
        if ('PanA' in m0.params && !expSet.has('PanA')) {
          setSyncedSlotParam(s0, 'PanA', 0)
        }
      } else if (
        wetDelayIntent.singleSync !== undefined &&
        'SyncSelect1' in m0.params &&
        !expSet.has('SyncSelect1') &&
        !expSet.has('TimeA') &&
        !expSet.has('Time')
      ) {
        if ('TempoSync1' in m0.params) setSyncedSlotParam(s0, 'TempoSync1', true)
        setSyncedSlotParam(s0, 'SyncSelect1', wetDelayIntent.singleSync)
      }

      if (
        wetDelayIntent.rightSync !== undefined &&
        'SyncSelect2' in m0.params &&
        !expSet.has('SyncSelect2') &&
        !expSet.has('TimeB')
      ) {
        if ('TempoSync2' in m0.params) setSyncedSlotParam(s0, 'TempoSync2', true)
        setSyncedSlotParam(s0, 'SyncSelect2', wetDelayIntent.rightSync)
        if ('PanB' in m0.params && !expSet.has('PanB')) {
          setSyncedSlotParam(s0, 'PanB', 1)
        }
      }

      if (
        wetDelayIntent.headroomDb !== undefined &&
        'Headroom' in m0.params &&
        !expSet.has('Headroom')
      ) {
        setSyncedSlotParam(s0, 'Headroom', wetDelayIntent.headroomDb)
      }

      if (wetDelayIntent.trails !== undefined && !expSet.has('Trails')) {
        setSyncedHarnessTrails(blk, wetDelayIntent.trails)
      }
    }
  })

  // Coupling 8: Acoustic Sim (`0:b01` L6SPB_AcousGtrSim*) <-> Electric Core Mutual Exclusion
  const wantsLayeredElectricAcoustic =
    /\b(?:blend|layer|parallel|both|mix)\b[\s\S]{0,40}\b(?:electric|amp|overdrive)\b/i.test(
      recentUserIntentText
    )
  if (!wantsLayeredElectricAcoustic) {
    const explicitEnableKeys = new Set<string>()
    rawUpdates.forEach((ru, idx) => {
      if (blockedUpdateIndices.has(idx) || !ru || typeof ru !== 'object') return
      const uObj = ru as { flowIndex?: number; blockKey?: string; enabled?: boolean }
      if (uObj.enabled === true && uObj.blockKey) {
        const fI = typeof uObj.flowIndex === 'number' ? uObj.flowIndex : 0
        explicitEnableKeys.add(`${fI}:${String(uObj.blockKey).replace(/^\d+:/, '')}`)
      }
    })
    doc.preset.flow.forEach((flObj, fIdx) => {
      const acousEntry = Object.entries(flObj ?? {}).find(
        ([bKey, blk]) =>
          blk.type === 'fx' &&
          (blk['@enabled']?.value ?? false) === true &&
          /^L6SPB_AcousGtrSim/i.test(blk.slot?.[0]?.model ?? '') &&
          touchedFxBlockKeys.has(`${fIdx}:${bKey}`)
      )
      if (!acousEntry) return
      const [, acousBlk] = acousEntry
      // [hx-acous-pos-fix] Bypass electric core blocks anywhere on the same path (before or after Acoustic Sim)
      for (const [bKey, blk] of Object.entries(flObj ?? {})) {
        if (blk === acousBlk || blk.path !== acousBlk.path) {
          continue
        }
        const compKey = `${fIdx}:${bKey}`
        if (explicitEnableKeys.has(compKey)) continue
        const sModel = blk.slot?.[0]?.model ?? ''
        const mCat = getModel(sModel)?.category
        const isElectricCore =
          blk.type === 'amp' ||
          blk.type === 'cab' ||
          mCat === 'wah' ||
          mCat === 'distortion'
        if (isElectricCore && (blk['@enabled']?.value ?? true) === true) {
          const prevEn = blk['@enabled'] ?? { value: false }
          const nextEn: HspBlock['@enabled'] = { ...prevEn, value: false }
          if (
            Array.isArray(prevEn.snapshots) &&
            activeSnap >= 0 &&
            activeSnap < prevEn.snapshots.length
          ) {
            const snaps = [...prevEn.snapshots]
            snaps[activeSnap] = false
            nextEn.snapshots = snaps
          }
          blk['@enabled'] = nextEn
          warnings.push(
            `Auto-bypassed electric block ${compKey} (${sModel}) because Acoustic Sim is active on Path ${fIdx + 1}${acousBlk.path === 0 ? 'A' : 'B'}.`
          )
        }
      }
    })
  }

  // [hx-lock-quality-v5-8d]
  // Coupling 9: When adapting a loaded template to a different artist/song (e.g. "sound like SRV / Slash"),
  // auto-bypass untouched inherited Wah blocks (when cocked/active wah was not requested) and untouched extreme Tremolo blocks (Intensity >= 0.75)
  const isArtistOrSongAdaptation =
    (/\b(?:sound\s+like|tone\s+(?:like|of|for)|preset\s+(?:like|for)|dial\s+(?:this|in)\s+(?:for|like)|make\s+this\b[^.\n]{0,24}\b(?:sound|like))\b/i.test(
      recentUserIntentText
    ) ||
      Boolean(matchArtistRigSeed(recentUserIntentText, targetVersion))) &&
    !/\b(?:like\s+a\s+stone|audioslave|morello)\b/i.test(recentUserIntentText)
  if (isArtistOrSongAdaptation) {
    const explicitEnabledInBatch = new Set<string>()
    rawUpdates.forEach((ru, idx) => {
      if (blockedUpdateIndices.has(idx) || !ru || typeof ru !== 'object') return
      const uObj = ru as { flowIndex?: number; blockKey?: string; enabled?: boolean }
      if (uObj.enabled === true && uObj.blockKey) {
        const fI = typeof uObj.flowIndex === 'number' ? uObj.flowIndex : 0
        explicitEnabledInBatch.add(`${fI}:${String(uObj.blockKey).replace(/^\d+:/, '')}`)
      }
    })
    const wantsActiveWahAdaptation =
      /\b(?:cocked[-\s]*wah|fixed[-\s]*wah|parked[-\s]*wah|half[-\s]*cocked|wah\s+(?:on|engaged|enabled|active|pedal\s+at)|engage\s+(?:the\s+)?wah|with\s+(?:an?\s+)?(?:active\s+)?wah|auto[-\s]*wah|touch[-\s]*wah|voodoo\s+child|white\s+room|bulls\s+on\s+parade)\b/i.test(
        recentUserIntentText
      )
    const wantsTremoloAdaptation =
      /\b(?:tremolo|trem\b|chop(?:py)?|stutter|puls(?:e|ing)|vibrato|surf|swamp|boulevard\s+of\s+broken|how\s+soon\s+is\s+now|bang\s+bang|born\s+on\s+the\s+bayou)\b/i.test(
        recentUserIntentText
      )
    // [hx-lock-quality-polish-v5-8e]
    doc.preset.flow.forEach((flObj, fIdx) => {
      for (const [bKey, blk] of Object.entries(flObj ?? {})) {
        if (blk.type !== 'fx' || (blk['@enabled']?.value ?? false) !== true) continue
        const compKey = `${fIdx}:${bKey}`
        if (explicitEnabledInBatch.has(compKey)) continue
        const s0 = blk.slot?.[0]
        const m0 = s0 ? getModel(s0.model) : undefined
        if (!s0 || !m0) continue

        if (m0.category === 'wah' && !wantsActiveWahAdaptation && !touchedFxBlockKeys.has(compKey)) {
          const prevEn = blk['@enabled'] ?? { value: false }
          const nextEn: HspBlock['@enabled'] = { ...prevEn, value: false }
          if (Array.isArray(prevEn.snapshots) && activeSnap >= 0 && activeSnap < prevEn.snapshots.length) {
            const snaps = [...prevEn.snapshots]
            snaps[activeSnap] = false
            nextEn.snapshots = snaps
          }
          blk['@enabled'] = nextEn
          warnings.push(
            `Auto-bypassed inherited Wah block ${compKey} (${s0.model}) because no active/cocked wah was requested.`
          )
          continue
        }

        if (/^HD2_Tremolo/i.test(s0.model) && !wantsTremoloAdaptation) {
          const rawInt = s0.params?.Intensity?.value
          const intNum = typeof rawInt === 'number' ? rawInt : Number(rawInt)
          if (Number.isFinite(intNum) && intNum >= 0.75) {
            const prevEn = blk['@enabled'] ?? { value: false }
            const nextEn: HspBlock['@enabled'] = { ...prevEn, value: false }
            if (Array.isArray(prevEn.snapshots) && activeSnap >= 0 && activeSnap < prevEn.snapshots.length) {
              const snaps = [...prevEn.snapshots]
              snaps[activeSnap] = false
              nextEn.snapshots = snaps
            }
            blk['@enabled'] = nextEn
            warnings.push(
              `Auto-bypassed inherited heavy Tremolo block ${compKey} (${s0.model}, Intensity=${Number(intNum.toFixed(2))}) because this artist/song adaptation does not call for choppy tremolo.`
            )
          }
        }
      }
    })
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
  const usageNotes = buildPerformanceUsageNotes(decoded.summary, recentUserIntentText, {
    isFreshGenerate: false,
  })

  if (isLocal) {
    const blockCount = decoded.summary.flows.reduce((sum, f) => sum + f.blocks.length, 0)
    const compactFinalBlocks = decoded.summary.flows.flatMap((f) =>
      f.blocks
        .filter(
          (b) =>
            (b.type !== 'input' &&
              b.type !== 'output' &&
              b.type !== 'split' &&
              b.type !== 'join') ||
            touchedSplitJoinKeys.has(`${f.flowIndex}:${b.blockKey}`)
        )
        .map(
          (b) =>
            `${f.flowIndex}:${b.blockKey} (${b.type}): ${formatBlockSlotsForLocal(
              b,
              true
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
      ...(usageNotes.length > 0 ? { usageNotes } : {}),
      ...(decoded.summary.topology ? { topology: decoded.summary.topology.shortBadge } : {}),
      finalBlocks: compactFinalBlocks,
      note: lockStructure
        ? `Preset saved (lockStructure=true). STOP calling tools and write your concise preset summary now using ONLY finalBlocks${usageNotes.length > 0 ? ' and clearly relay usageNotes to the user' : ''}.`
        : `Preset saved (lockStructure=false, unlocked). STOP calling tools and write your concise preset summary now using ONLY finalBlocks${usageNotes.length > 0 ? ' and clearly relay usageNotes to the user' : ''} (nothing is locked—never tell the user to uncheck Lock Structure).`,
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
    ...(usageNotes.length > 0 ? { usageNotes } : {}),
    finalBlocks,
  }
}

type ExecuteHelixToolOpts = Pick<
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

/**
 * Official v1.4 manual rule: Adding an Amp pairs a matching Cab block by default unless the user
 * explicitly disables cab pairing ("no cab", "amp only", "external IR") or already placed a cab/IR.
 * Also filters Intro-restricted categories when the user states they run Helix Stadium Native Intro.
 */
/**
 * Stage 3A-3D Pre-Encode Enforcement:
 * - 3A: Promotes stripped `HD2_Preamp*` blocks to full `HD2_Amp*` heads unless preamp-only was requested.
 * - 3B: Enforces Guitar vs. Bass amp/cab role matching and preserves low-end bass cab LowCut (<= 45 Hz).
 * - 3C: Replaces unrequested free-running `3 Note Generator` / `4 OSC Generator` drone synths with guitar-tracked synths.
 * - 3D: Replaces unrequested empty `HX2_ImpulseResponseWithPan` IR blocks with built-in `HD2_CabMicIr_*WithPan` cabs
 *       (or emits a `.wav` IR reminder warning when an external IR loader was explicitly requested).
 */
export function enforceStage3BlockReadinessOnFlows(
  spec: HighLevelPresetSpec,
  userIntentText: string,
  targetVersion: string,
  warnings: string[]
): void {
  if (!Array.isArray(spec.flows) || spec.flows.length === 0) return

  const allowPreampOnly = userExplicitlyRequestsPreampBlock(userIntentText)
  const allowDroneOsc = userExplicitlyRequestsDroneGenerator(userIntentText)
  const allowIrBlock = userExplicitlyRequestsIrBlock(userIntentText)
  const instrumentRole = detectPresetInstrumentRole(userIntentText)
  const userExplicitlySetHzCut = /\b(?:low\s*cut|high[-\s]*pass|hpf)\s*(?:at|to|:|=)?\s*\d+\s*hz\b/i.test(
    userIntentText
  )
  const userNamedGuitarCabOnBass = /\b(?:4x12|2x12|1x12\s*(?:us|blue|cali|open|fullerton|grammatico)|greenback|brit\s*v30|uber\s*v30)\b/i.test(
    userIntentText
  )
  const userNamedBassCabOnGuitar = /\b(?:8x10|1x15|6x10|4x10\s*(?:ampeg|garden)|svt|epifani|epicenter|calipower|2x15\s*brute)\b/i.test(
    userIntentText
  )

  for (const fl of spec.flows) {
    if (!fl || !Array.isArray(fl.blocks)) continue

    // Pass 1: 3A (Preamp -> Full Amp), 3C (Free-running Drone -> Guitar-tracked Synth), & Guitar WoodyBlue fix
    for (let i = 0; i < fl.blocks.length; i++) {
      const blk = fl.blocks[i]
      if (!blk || typeof blk.modelId !== 'string') continue

      if (!allowPreampOnly && isStrippedAmpPreampModel(blk.modelId)) {
        const fullAmpId = resolveFullAmpHeadForPreamp(blk.modelId, targetVersion)
        if (fullAmpId) {
          warnings.push(
            `Promoted stripped preamp "${blk.modelId}" to full amp head "${fullAmpId}" (specify "preamp block only" to omit power-amp modeling).`
          )
          blk.modelId = fullAmpId
          blk.type = 'amp'
        }
      }

      if (
        instrumentRole === 'guitar' &&
        /^HD2_(?:Amp|Preamp)WoodyBlue$/i.test(blk.modelId) &&
        !/\b(?:woody|acoustic\s*360)\b/i.test(userIntentText)
      ) {
        if (/\bacoustic\b/i.test(userIntentText)) {
          warnings.push(
            `Replaced Acoustic 360 bass amp "${blk.modelId}" with direct "L6SPB_AcousGtrSimStereo" for acoustic guitar.`
          )
          blk.modelId = 'L6SPB_AcousGtrSimStereo'
          blk.type = 'fx'
          blk.params = { Mode: 1, Body: 0.55, Top: 0.65, Shimmer: 0.35 }
        } else {
          warnings.push(
            `Replaced Acoustic 360 bass amp "${blk.modelId}" with clean guitar amp "Agoura_AmpUSDoubleBlack".`
          )
          blk.modelId = 'Agoura_AmpUSDoubleBlack'
          blk.type = 'amp'
          blk.params = {}
        }
      }

      if (!allowDroneOsc && isFreeRunningOscillatorModel(blk.modelId)) {
        const hasDownstreamAmp = fl.blocks
          .slice(i + 1)
          .some((later) => later && (later.type === 'amp' || getModel(later.modelId)?.category === 'amp'))
        const replacementSynth = hasDownstreamAmp
          ? 'HD2_FM4SynthString'
          : 'HD2_SynthSubtractiveStereo'
        if (getModel(replacementSynth)) {
          warnings.push(
            `Replaced free-running drone oscillator "${blk.modelId}" with guitar-tracked "${replacementSynth}" (specify "3 Note Generator" or "4 OSC Generator" if a continuous drone is desired).`
          )
          blk.modelId = replacementSynth
          blk.type = 'fx'
          blk.params = { Mix: 0.45 }
        }
      }
    }

    // Collect post-promotion amps on this flow
    const flowAmps = fl.blocks.filter((b) => {
      if (!b || typeof b.modelId !== 'string') return false
      const m = getModel(b.modelId)
      return b.type === 'amp' || m?.category === 'amp'
    })
    const primaryFlowAmpId = flowAmps[0]?.modelId
    const flowIsDedicatedBass =
      flowAmps.length > 0 && flowAmps.every((a) => isBassAmpModel(a.modelId))
    const flowIsDedicatedGuitar =
      instrumentRole === 'guitar' &&
      flowAmps.length > 0 &&
      flowAmps.every((a) => !isBassAmpModel(a.modelId))

    // Pass 2: 3D (IR loader handling) & 3B (Cab instrument-role + Bass LowCut protection)
    for (const blk of fl.blocks) {
      if (!blk || typeof blk.modelId !== 'string') continue

      if (isLegacyPre350CabModelId(blk.modelId)) {
        const migStage3Cab = resolveLegacyPre350CabModel(blk.modelId, targetVersion)
        if (migStage3Cab) {
          warnings.push(
            `Converted legacy pre-3.50 Helix/Hybrid cab "${blk.modelId}" to "${migStage3Cab.model}".`
          )
          blk.modelId = migStage3Cab.model
          blk.type = 'cab'
        }
      }
      if (blk.dualCabSlot && isLegacyPre350CabModelId(blk.dualCabSlot.modelId)) {
        const migStage3Dual = resolveLegacyPre350CabModel(blk.dualCabSlot.modelId, targetVersion)
        if (migStage3Dual) {
          warnings.push(
            `Converted legacy pre-3.50 right-slot cab "${blk.dualCabSlot.modelId}" to "${migStage3Dual.model}".`
          )
          blk.dualCabSlot.modelId = migStage3Dual.model
        }
      }
      if (blk.dualCabSlot?.modelId === 'HX2_ImpulseResponseWithPan') {
        if (allowIrBlock) {
          warnings.push(
            'Right-slot HX2_ImpulseResponseWithPan requires selecting a .wav IR file (.hir files unsupported; flip IR Polarity to Inverted if blending Cab + IR sounds thin).'
          )
        } else {
          const secondAmpId = flowAmps[1]?.modelId ?? primaryFlowAmpId
          const replacementDualCab = secondAmpId
            ? resolveMatchingDefaultCabForAmp(secondAmpId, targetVersion)
            : blk.modelId.startsWith('HD2_CabMicIr_')
              ? blk.modelId
              : 'HD2_CabMicIr_4x12BritV30WithPan'
          const prevDualP = (blk.dualCabSlot.params ?? {}) as Record<string, unknown>
          blk.dualCabSlot = {
            modelId: replacementDualCab,
            params: {
              Pan: typeof prevDualP.Pan === 'number' ? prevDualP.Pan : 1.0,
              LowCut: flowIsDedicatedBass ? 40 : 80,
              HighCut: flowIsDedicatedBass ? 7500 : 8500,
              ...(typeof prevDualP.Delay === 'number' && prevDualP.Delay >= 0
                ? { Delay: prevDualP.Delay }
                : {}),
            },
          }
          warnings.push(
            `Replaced unrequested right-slot external IR loader "HX2_ImpulseResponseWithPan" with built-in cab "${replacementDualCab}" (specify "external IR" to keep mixed Cab + IR).`
          )
        }
      }

      if (blk.modelId === 'HX2_ImpulseResponseWithPan') {
        if (allowIrBlock) {
          blk.type = 'cab'
          warnings.push(
            'HX2_ImpulseResponseWithPan requires importing and selecting your external .wav IR file (.hir files unsupported; flip Polarity to Inverted if dual Cab/IR sounds thin).'
          )
          continue
        }
        const replacementCab = primaryFlowAmpId
          ? resolveMatchingDefaultCabForAmp(primaryFlowAmpId, targetVersion)
          : 'HD2_CabMicIr_4x12BritV30WithPan'
        const prevParams = (blk.params ?? {}) as Record<string, unknown>
        const nextCabParams: Record<string, number | boolean | string> = {
          Pan: typeof prevParams.Pan === 'number' ? prevParams.Pan : 0.5,
          LowCut:
            typeof prevParams.LowCut === 'number' && prevParams.LowCut >= 20
              ? prevParams.LowCut
              : flowIsDedicatedBass
                ? 40
                : 80,
          HighCut:
            typeof prevParams.HighCut === 'number' && prevParams.HighCut >= 1000
              ? Math.min(12000, prevParams.HighCut)
              : flowIsDedicatedBass
                ? 7500
                : 8500,
        }
        if (typeof prevParams.Delay === 'number' && prevParams.Delay >= 0) {
          nextCabParams.Delay = prevParams.Delay
        }
        warnings.push(
          `Replaced unrequested external IR loader "HX2_ImpulseResponseWithPan" with built-in cab "${replacementCab}" (specify "external IR block" to keep HX2_ImpulseResponseWithPan).`
        )
        blk.modelId = replacementCab
        blk.type = 'cab'
        blk.params = nextCabParams
      }

      const isCabBlk =
        blk.type === 'cab' ||
        getModel(blk.modelId)?.category === 'cab' ||
        blk.modelId.startsWith('HD2_CabMicIr_')
      if (!isCabBlk) continue

      if (flowIsDedicatedBass && !userNamedGuitarCabOnBass) {
        if (!isBassCabModel(blk.modelId)) {
          const matchedBassCab = resolveMatchingDefaultCabForAmp(primaryFlowAmpId!, targetVersion)
          warnings.push(
            `Replaced guitar cab "${blk.modelId}" with matching bass cab "${matchedBassCab}" for bass amp "${primaryFlowAmpId}".`
          )
          blk.modelId = matchedBassCab
        }
        if (
          blk.dualCabSlot &&
          !(allowIrBlock && blk.dualCabSlot.modelId === 'HX2_ImpulseResponseWithPan') &&
          !isBassCabModel(blk.dualCabSlot.modelId)
        ) {
          const secondBassAmpId = flowAmps[1]?.modelId ?? primaryFlowAmpId!
          const matchedBassCab2 = resolveMatchingDefaultCabForAmp(secondBassAmpId, targetVersion)
          blk.dualCabSlot.modelId = matchedBassCab2
        }
        if (!userExplicitlySetHzCut && blk.params && typeof blk.params === 'object') {
          const cp = blk.params as Record<string, unknown>
          if (typeof cp.LowCut === 'number' && cp.LowCut > 50) {
            cp.LowCut = 40
          }
        }
        if (
          !userExplicitlySetHzCut &&
          blk.dualCabSlot?.params &&
          typeof blk.dualCabSlot.params === 'object'
        ) {
          const dcp = blk.dualCabSlot.params as Record<string, unknown>
          if (typeof dcp.LowCut === 'number' && dcp.LowCut > 50) {
            dcp.LowCut = 40
          }
        }
      } else if (flowIsDedicatedGuitar && !userNamedBassCabOnGuitar) {
        if (isBassCabModel(blk.modelId)) {
          const matchedGtrCab = resolveMatchingDefaultCabForAmp(primaryFlowAmpId!, targetVersion)
          warnings.push(
            `Replaced bass cab "${blk.modelId}" with matching guitar cab "${matchedGtrCab}" for guitar amp "${primaryFlowAmpId}".`
          )
          blk.modelId = matchedGtrCab
        }
        if (blk.dualCabSlot && isBassCabModel(blk.dualCabSlot.modelId)) {
          const secondGtrAmpId = flowAmps[1]?.modelId ?? primaryFlowAmpId!
          blk.dualCabSlot.modelId = resolveMatchingDefaultCabForAmp(secondGtrAmpId, targetVersion)
        }
      }
    }
  }
}

export function ensureMatchingCabForGeneratedFlows(
  spec: HighLevelPresetSpec,
  userIntentText: string,
  targetVersion: string,
  warnings: string[]
): void {
  if (!Array.isArray(spec.flows) || spec.flows.length === 0) return

  if (userMentionsIntroLicense(userIntentText)) {
    for (const fl of spec.flows) {
      if (!fl || !Array.isArray(fl.blocks)) continue
      const kept: typeof fl.blocks = []
      for (const blk of fl.blocks) {
        if (blk && typeof blk.modelId === 'string' && isModelRestrictedInIntroLicense(blk.modelId)) {
          warnings.push(
            `Omitted Intro-restricted model "${blk.modelId}" (Pitch/Synth, Wah/Filter, and Volume/Pan are unavailable in Helix Stadium Native Intro).`
          )
          continue
        }
        kept.push(blk)
      }
      fl.blocks = kept
    }
  }

  if (userExplicitlyRequestsNoCab(userIntentText)) return

  const isCabOrIrBlock = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
    if (!b || typeof b.modelId !== 'string') return false
    if (b.type === 'cab' || b.type === 'ir') return true
    const m = getModel(b.modelId)
    if (m && (m.type === 'cab' || m.category === 'cab')) return true
    return /cabmicir|impulseresponse/i.test(b.modelId)
  }

  const isFullAmpHead = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
    if (!b || typeof b.modelId !== 'string') return false
    if (/preamp/i.test(b.modelId)) return false
    if (b.type === 'amp') return true
    const m = getModel(b.modelId)
    if (m && (m.type === 'amp' || m.category === 'amp')) return true
    return /^(?:Agoura|HD2)_Amp/i.test(b.modelId)
  }

  const presetAlreadyHasCab = spec.flows.some(
    (fl) => fl && Array.isArray(fl.blocks) && fl.blocks.some(isCabOrIrBlock)
  )
  if (presetAlreadyHasCab) return

  for (const fl of spec.flows) {
    if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length >= 12) continue
    const ampIndices: number[] = []
    fl.blocks.forEach((b, idx) => {
      if (isFullAmpHead(b)) ampIndices.push(idx)
    })
    if (ampIndices.length === 0) continue

    const joinIdx = fl.blocks.findIndex(
      (b) =>
        b &&
        (b.type === 'join' ||
          normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
    )
    if (ampIndices.length >= 2 && joinIdx > ampIndices[0]) {
      const ampA = fl.blocks[ampIndices[0]]
      const ampB = fl.blocks[ampIndices[1]]
      const cabA = resolveMatchingDefaultCabForAmp(ampA.modelId, targetVersion)
      const cabB = resolveMatchingDefaultCabForAmp(ampB.modelId, targetVersion)
      const insertAt = joinIdx + 1
      const joinPos = fl.blocks[joinIdx].position
      const sharedCab: HighLevelPresetSpec['flows'][number]['blocks'][number] =
        cabA !== cabB
          ? {
              modelId: cabA,
              type: 'cab',
              enabled: true,
              path: 0,
              params: { Pan: 0.0, Delay: 0, LowCut: 80, HighCut: 8500 },
              dualCabSlot: {
                modelId: cabB,
                params: { Pan: 1.0, Delay: 0.014, LowCut: 80, HighCut: 8500 },
              },
            }
          : {
              modelId: cabA,
              type: 'cab',
              enabled: true,
              path: 0,
              params: { Pan: 0.5, LowCut: 80, HighCut: 8500 },
            }
      if (typeof joinPos === 'number') {
        for (let k = insertAt; k < fl.blocks.length; k++) {
          const kb = fl.blocks[k]
          if ((kb.path ?? 0) === 0 && typeof kb.position === 'number' && kb.position >= joinPos + 1) {
            if (kb.position < 12) kb.position += 1
            else kb.position = undefined
          }
        }
        if (joinPos < 12) sharedCab.position = joinPos + 1
      }
      fl.blocks.splice(insertAt, 0, sharedCab)
      warnings.push(
        `Auto-added matching cab "${cabA}"${cabA !== cabB ? ` + "${cabB}"` : ''} after parallel amp merge (v1.4 default).`
      )
      continue
    }

    const primaryAmpIdx = ampIndices[0]
    const ampBlk = fl.blocks[primaryAmpIdx]
    const matchedCab = resolveMatchingDefaultCabForAmp(ampBlk.modelId, targetVersion)
    const isBassHead = isBassAmpModel(ampBlk.modelId)
    const targetPath: 0 | 1 = ampBlk.path === 1 ? 1 : 0
    const ampPos = ampBlk.position
    const cabSpec: HighLevelPresetSpec['flows'][number]['blocks'][number] = {
      modelId: matchedCab,
      type: 'cab',
      enabled: true,
      path: targetPath,
      params: { Pan: 0.5, LowCut: isBassHead ? 40 : 80, HighCut: isBassHead ? 7500 : 8500 },
    }
    if (typeof ampPos === 'number') {
      for (let k = primaryAmpIdx + 1; k < fl.blocks.length; k++) {
        const kb = fl.blocks[k]
        const kbPath = kb.path === 1 ? 1 : 0
        if (kbPath === targetPath && typeof kb.position === 'number' && kb.position >= ampPos + 1) {
          if (kb.position < 12) kb.position += 1
          else kb.position = undefined
        }
      }
      if (ampPos < 12) cabSpec.position = ampPos + 1
    }
    fl.blocks.splice(primaryAmpIdx + 1, 0, cabSpec)
    warnings.push(
      `Auto-added matching cab "${matchedCab}" after amp "${ampBlk.modelId}" (v1.4 default; specify "no cab" or "amp only" to omit).`
    )
  }
}

/**
 * Shared `generate_helix_preset` execution pipeline used by both live chat and offline replay
 * (`scripts/replay-chat-log.ts`) so replay runs the exact same Join Level/Pan, Delay SyncSelect2,
 * Whammy, Auto-Cab, and Intro-license guards as live generation.
 */
/**
 * Stage 4B & 4D Tone-Safety Pre-Encode Enforcement:
 * - 4B: Auto-engages `C63_InputHost` `noiseGate: true` (`threshold: -48 dB`) on modern high-gain rigs and
 *       stages pre-amp overdrive tighteners (`Gain: 0.15`, `Level >= 0.75`, amp `Drive <= 0.75`) when maxed out.
 * - 4D: Caps runaway delay `Feedback` (`> 0.88` -> `0.85`) unless self-oscillation is requested, removes or
 *       populates empty raw-DI parallel branches across electric guitar Amps, and enforces `Mix: 1.0` kill-dry
 *       on parallel Path B wet loops when Path A is a dry pass-through wire.
 */
export function enforceStage4ToneSafetyOnFlows(
  spec: HighLevelPresetSpec,
  userIntentText: string,
  targetVersion: string,
  warnings: string[]
): void {
  if (!Array.isArray(spec.flows) || spec.flows.length === 0) return

  const toNormKnob = (raw: unknown): number | undefined => {
    const n = typeof raw === 'number' ? raw : Number(raw)
    if (!Number.isFinite(n) || n < 0) return undefined
    if (n > 10 && n <= 100) return n / 100
    if (n > 1 && n <= 10) return n / 10
    return n
  }

  const allowDelayOsc = userExplicitlyRequestsDelayOscillation(userIntentText)
  const userDisabledGate =
    /\b(?:no\s+(?:noise\s+)?gate|without\s+(?:a\s+)?(?:noise\s+)?gate|(?:noise\s+)?gate\s+(?:off|disabled|false))\b/i.test(
      userIntentText
    )
  const userExplicitPedalGain =
    /\b(?:scream(?:er)?|808|overdrive|ts[-\s]*[89]|boost|minotaur|horizon|pillars|plumes|sd[-\s]*1)\b[^.\n]{0,45}\b(?:gain|drive)\s*(?:at|to|:|=)\s*(?:0\.[4-9]|1(?:\.0)?\b|[4-9](?:\.\d)?\b|10\b|[4-9]\d%|100%)/i.test(
      userIntentText
    )
  const userExplicitMaxAmpDrive =
    /\b(?:amp|5150|panama|revv|rectif|diezel|benzin|ubersonic|omega|granophyre|vitriol|placater|slo|lead)\b[^.\n]{0,45}\b(?:gain|drive|pregain)\s*(?:at|to|:|=)\s*(?:0\.9\d*|1(?:\.0)?\b|9(?:\.\d)?\b|10\b|9\d%|100%)/i.test(
      userIntentText
    )
  const instrumentRole = detectPresetInstrumentRole(userIntentText)
  const wantsRawDi = /\b(?:dry\s+di|raw\s+di|direct\s+di|clean\s+di|unprocessed\s+dry)\b/i.test(
    userIntentText
  )
  const wantsParallelClean =
    /\b(?:parallel\s+clean|clean\s+(?:and|&|\+|with|in\s+parallel)\s+(?:dirty|high[-\s]*gain|distort|crunch|overdrive)|blend\s+(?:a\s+)?clean)\b/i.test(
      userIntentText
    )
  const wantsPartialParallelMix =
    /\b(?:path\s*b|parallel)\b[^.\n]{0,40}\bmix\s*(?:at|to|:|=)?\s*(?:[1-8]?\d%|0\.[1-8])/i.test(
      userIntentText
    )

  const wantsEbowGen = userRequestsEbowFeedback(userIntentText)
  const wantsFbOnGen = userExplicitlyRequestsFeedbackerOn(userIntentText)
  const wantsPolyOnGen = userExplicitlyRequestsPolySustainOn(userIntentText)
  const wantsMaxFbGainGen =
    /\b(?:max(?:imum)?\s+feedback|(?:feedback\s+)?gain\s*(?:at|to|:|=)\s*(?:1\.0\b|10\b|100%)|out\s+of\s+control)\b/i.test(
      userIntentText
    )

  spec.flows.forEach((fl, flowIdx) => {
    if (!fl || !Array.isArray(fl.blocks)) return

    // Stage B Playbook Couplings on fresh generation:
    // - VIC_DelayPolySustain: bypassed (OFF) by default with Trails=true unless explicitly requested ON
    // - VIC_FeedbackSim: Always ON + DryCtrl=2 for EBow; OFF by default for on-demand feedback unless explicitly requested ON
    // - HD2_AmpGSG100: ODDrive/ODLevel auto-enables ODSwitch=true
    for (const blk of fl.blocks) {
      if (!blk || typeof blk.modelId !== 'string') continue
      if (blk.modelId === 'VIC_DelayPolySustain') {
        const pp: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
        if (!wantsPolyOnGen) {
          if (blk.enabled !== false) {
            warnings.push(
              'Loaded VIC_DelayPolySustain bypassed (OFF) by default so you can strike a note/chord first and manually engage freeze (deactivating fades out via Trails=true).'
            )
          }
          blk.enabled = false
        } else {
          blk.enabled = true
          if (pp.FreezeSwitch === undefined) pp.FreezeSwitch = true
        }
        if (pp.Operation === undefined) pp.Operation = 2
        if (pp.Attack === undefined) pp.Attack = 0.35
        if (pp.Decay === undefined) pp.Decay = 1.8
        if (pp.Trails === undefined) pp.Trails = true
        blk.params = pp
      } else if (blk.modelId === 'VIC_FeedbackSim') {
        const fp: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
        if (wantsEbowGen) {
          blk.enabled = true
          fp.Enable = true
          if (fp.DryCtrl === undefined) fp.DryCtrl = 2
          if (fp.FeedbackType === undefined || fp.FeedbackType === 11) {
            fp.FeedbackType =
              /\boctave\b/i.test(userIntentText) && !/\b(?:-octave|below|sub)\b/i.test(userIntentText)
                ? 2
                : 1
          }
          if (fp.Attack === undefined || Number(fp.Attack) >= 3.5) fp.Attack = 0.55
          if (fp.ReleaseTime === undefined) fp.ReleaseTime = 1.5
          if (fp.Gain === undefined || (!wantsMaxFbGainGen && Number(fp.Gain) >= 0.95)) {
            fp.Gain = 0.72
          }
          if (fp.Trails === undefined) fp.Trails = true
        } else if (wantsFbOnGen) {
          blk.enabled = true
          if (fp.Enable === undefined) fp.Enable = true
          if (fp.Attack === undefined) fp.Attack = 0.55
          if (fp.ReleaseTime === undefined) fp.ReleaseTime = 1.2
          if (!wantsMaxFbGainGen && typeof fp.Gain === 'number' && fp.Gain >= 0.98) {
            fp.Gain = 0.68
          }
          if (fp.Trails === undefined) fp.Trails = true
        } else {
          if (blk.enabled !== false) {
            warnings.push(
              'Loaded VIC_FeedbackSim bypassed (OFF) by default for on-demand/momentary feedback after hitting notes (specify EBow or "turn Feedbacker on" to start active).'
            )
          }
          blk.enabled = false
          fp.Enable = false
          if (fp.DryCtrl === undefined) fp.DryCtrl = 0
          if (fp.Attack === undefined) fp.Attack = 0.55
          if (fp.ReleaseTime === undefined) fp.ReleaseTime = 1.2
          if (fp.Gain === undefined || (!wantsMaxFbGainGen && Number(fp.Gain) >= 0.98)) {
            fp.Gain = 0.68
          }
          if (fp.Trails === undefined) fp.Trails = true
        }
        blk.params = fp
      } else if (blk.modelId === 'HD2_AmpGSG100' && blk.params) {
        const gp: Record<string, number | boolean | string> = { ...blk.params }
        if (('ODDrive' in gp || 'ODLevel' in gp) && gp.ODSwitch === undefined) {
          gp.ODSwitch = true
        }
        blk.params = gp
      }
    }

    // [hx-sonic-audit-stage2-guards]
    // 4B-1..4B-3: Boosted-British high-gain recognition & conditional gate release on swells/cleans
    const isWomanToneIntent =
      /\bwoman\s+tone\b/i.test(userIntentText) || /\bclapton\b[\s\S]{0,60}\bcream\b/i.test(userIntentText)
    const isPeterGreenIntent =
      /\bpeter\s+green\b/i.test(userIntentText) ||
      (/\bblack\s+magic\s+woman\b/i.test(userIntentText) && /\bfleetwood\s+mac\b/i.test(userIntentText)) ||
      (/\bout[-\s]*of[-\s]*phase\b/i.test(userIntentText) && /\b(?:les\s+paul|blues|pickup|magnet)\b/i.test(userIntentText))
    const isVaiLeadIntent = /\b(?:for\s+the\s+love\s+of\s+god|steve\s+vai)\b/i.test(userIntentText)

    const flowHasActiveDrive = fl.blocks.some(
      (b) => b && b.enabled !== false && getModel(b.modelId)?.category === 'distortion'
    )
    const isBoostedBritishHighGainAmp = (
      b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined
    ): boolean => {
      if (!b || b.enabled === false || typeof b.modelId !== 'string') return false
      if (!/(?:Brit2203|BritPlexi|BritSL100|SoloLead|Placater)/i.test(b.modelId)) return false
      if (isWomanToneIntent || isPeterGreenIntent) return false
      const ap = (b.params ?? {}) as Record<string, unknown>
      const drvVals = [ap.Drive, ap.BrtDrive, ap.BrightDrv, ap.NormDrv, ap.NrmDrive, ap.LeadDrive]
        .map((v) => (v !== undefined ? toNormKnob(v) : undefined))
        .filter((v): v is number => typeof v === 'number')
      const maxDrv = drvVals.length > 0 ? Math.max(...drvVals) : 0.5
      return flowHasActiveDrive ? maxDrv >= 0.5 : maxDrv >= 0.68
    }

    const modernHighGainAmps = fl.blocks.filter(
      (b) => b && b.enabled !== false && isAmpBlockHighGainActive(b.modelId, b.params)
    )
    const highGainAmps = fl.blocks.filter(
      (b) =>
        b &&
        b.enabled !== false &&
        (isAmpBlockHighGainActive(b.modelId, b.params) || isBoostedBritishHighGainAmp(b))
    )
    const isSustainOrSwellFlow =
      wantsEbowGen ||
      /\b(?:e[-\s]*bow|natural\s+(?:guitar\s+)?feedback|simulat(?:e|es|ed|ing)\s+(?:natural\s+)?feedback|feedback\s+simulat(?:ion|or)|autoswell|auto[-\s]*swell|violin[-\s]*swell)\b/i.test(
        userIntentText
      ) ||
      fl.blocks.some(
        (b) =>
          b &&
          typeof b.modelId === 'string' &&
          (b.modelId === 'VIC_FeedbackSim' || b.modelId === 'VIC_DelayPolySustain' || /AutoSwell/i.test(b.modelId))
      )
    const userExplicitlyRequestedGateOn =
      /\b(?:enable|turn\s+on|with\s+an?|use\s+an?|add\s+an?)\s+(?:input\s+)?(?:noise\s+)?gate\b|\bnoise\s*gate\s*[:=]?\s*(?:on|true|enabled)\b/i.test(
        userIntentText
      )
    const hasDedicatedGateFx = fl.blocks.some(
      (b) => b && b.enabled !== false && /(?:gate|horizondrive)/i.test(b.modelId)
    )
    const usesHostInput =
      !fl.inputModelId || normalizeRoutingModelAlias(fl.inputModelId) === 'C63_InputHost'

    if (
      highGainAmps.length > 0 &&
      !isSustainOrSwellFlow &&
      usesHostInput &&
      (flowIdx === 0 || fl.inputModelId === 'C63_InputHost') &&
      !userDisabledGate &&
      !hasDedicatedGateFx &&
      fl.inputParams?.noiseGate === undefined
    ) {
      fl.inputParams = { noiseGate: true, threshold: -48, decay: 0.1, ...(fl.inputParams ?? {}) }
      warnings.push(
        `Auto-enabled C63_InputHost noiseGate (-48 dB, 100 ms decay) on Path ${flowIdx + 1}A for high-gain amp "${highGainAmps[0].modelId}".`
      )
    } else if (
      highGainAmps.length > 0 &&
      isSustainOrSwellFlow &&
      usesHostInput &&
      (flowIdx === 0 || fl.inputModelId === 'C63_InputHost') &&
      !userDisabledGate &&
      !hasDedicatedGateFx &&
      !userExplicitlyRequestedGateOn &&
      fl.inputParams?.noiseGate !== false
    ) {
      fl.inputParams = { ...(fl.inputParams ?? {}), noiseGate: true, threshold: -62, decay: 0.5 }
      warnings.push(
        `Relaxed C63_InputHost noiseGate to -62 dB / 500 ms decay on high-gain sustain/feedback Path ${flowIdx + 1}A so tails bloom without idle hiss.`
      )
    } else if (
      usesHostInput &&
      fl.inputParams?.noiseGate === true &&
      !userExplicitlyRequestedGateOn &&
      (userDisabledGate || isSustainOrSwellFlow || (highGainAmps.length === 0 && !flowHasActiveDrive))
    ) {
      fl.inputParams = { ...fl.inputParams, noiseGate: false }
      warnings.push(
        isSustainOrSwellFlow
          ? `Disabled unrequested C63_InputHost noiseGate on Path ${flowIdx + 1}A so EBow/feedback/swell tails are not chopped.`
          : `Disabled unrequested C63_InputHost noiseGate on clean/low-gain Path ${flowIdx + 1}A to preserve natural note decay.`
      )
    }

    if (highGainAmps.length > 0) {
      const firstHgIdx = fl.blocks.findIndex(
        (b) =>
          b &&
          b.enabled !== false &&
          (isAmpBlockHighGainActive(b.modelId, b.params) || isBoostedBritishHighGainAmp(b))
      )
      for (const ampBlk of modernHighGainAmps) {
        const ampEntry = getModel(ampBlk.modelId)
        if (!ampEntry || !ampBlk.params || typeof ampBlk.params !== 'object') continue
        const ap = ampBlk.params as Record<string, number | boolean | string>
        for (const dKey of ['Drive', 'Gain', 'LeadDrive', 'PreGain']) {
          if (!(dKey in ampEntry.params) || !(dKey in ap)) continue
          const normAmpDrv = toNormKnob(ap[dKey])
          if (normAmpDrv !== undefined && normAmpDrv > 0.85 && !userExplicitMaxAmpDrive) {
            ap[dKey] = 0.75
            warnings.push(
              `Trimmed high-gain amp "${ampBlk.modelId}" ${dKey} to 0.75 to prevent blocking fizz and low-end mud.`
            )
          }
        }
      }
      if (firstHgIdx > 0) {
        const targetIsModernHg = isModernHighGainAmpModel(fl.blocks[firstHgIdx].modelId)
        const odGainLimit = targetIsModernHg ? 0.3 : 0.38
        const odStagedGain = targetIsModernHg ? 0.15 : 0.2
        for (let i = 0; i < firstHgIdx; i++) {
          const odBlk = fl.blocks[i]
          if (!odBlk || odBlk.enabled === false || !isOverdriveTightenerPedal(odBlk.modelId)) continue
          const odEntry = getModel(odBlk.modelId)
          if (!odEntry) continue
          const op: Record<string, number | boolean | string> = { ...(odBlk.params ?? {}) }
          let restaged = false
          for (const gKey of ['Gain', 'Drive']) {
            if (!(gKey in odEntry.params) || !(gKey in op)) continue
            const normOdGain = toNormKnob(op[gKey])
            if (normOdGain !== undefined && normOdGain > odGainLimit && !userExplicitPedalGain) {
              op[gKey] = odStagedGain
              restaged = true
            }
          }
          if (restaged) {
            for (const lKey of ['Level', 'Output']) {
              if (!(lKey in odEntry.params)) continue
              const normLvl = op[lKey] !== undefined ? toNormKnob(op[lKey]) : undefined
              if (normLvl === undefined || normLvl < 0.65) op[lKey] = 0.75
            }
            odBlk.params = op
            warnings.push(
              `Staged overdrive "${odBlk.modelId}" as a clean tightener boost (Gain=${odStagedGain}, Level>=0.75) into high-gain amp "${fl.blocks[firstHgIdx].modelId}".`
            )
          }
        }
      }
    }

    // 4B-4: Wah default bypass, Amp Level/Fizz ceiling, Single/Dual Cab sanity, and Artist Voicings
    const userWantsActiveWah =
      /\b(?:cocked[-\s]*wah|fixed[-\s]*wah|parked[-\s]*wah|half[-\s]*cocked|wah\s+(?:on|engaged|enabled|active|pedal\s+at)|engage\s+(?:the\s+)?wah|with\s+(?:an?\s+)?active\s+wah|auto[-\s]*wah|touch[-\s]*wah|envelope\s+filter)\b/i.test(
        userIntentText
      )
    const userExplicitBrightFizz =
      /\b(?:treble|presence)\s*(?:at|to|:|=)\s*(?:0\.[89]\d*|1(?:\.0)?\b|[89](?:\.\d)?\b|10\b|[89]\d%|100%)/i.test(
        userIntentText
      )
    const userExplicitPositiveGain =
      /\b(?:amp|cab|output|master)\s+level\s*(?:at|to|:|=)\s*\+?\d/i.test(userIntentText)
    const userExplicitLowCutSub60 =
      /\blow\s*cut\s*(?:at|to|:|=)?\s*(?:off|19(?:\.9)?|2\d|3\d|4\d|5\d)\b/i.test(userIntentText)
    const userExplicitHighCutHigh =
      /\bhigh\s*cut\s*(?:at|to|:|=)?\s*(?:off|20\.?1?k|20\d{3}|1[2-9]\d{3}|1[2-9]k)\b|\b(?:unfiltered|no\s+high\s*cut|full[-\s]*range\s+cab)\b/i.test(
        userIntentText
      )
    const userExplicitIdenticalMics =
      /\b(?:same\s+mic\s+on\s+both|identical\s+mics?|both\s+(?:slots?|cabs?)\s+(?:with|using)\s+(?:the\s+)?same\s+mic)\b/i.test(
        userIntentText
      )
    const userTargetsMonoPlayback =
      /\b(?:mono\s+(?:pa|foh|front\s+of\s+house|live|sum|output|rig|monitor|speaker)|sum(?:med|ming)?\s+to\s+mono|mono[-\s]*safe|single\s+speaker)\b/i.test(
        userIntentText
      )
    const userExplicitLongHaas =
      /\b(?:delay|haas)\s*(?:at|to|:|=|of)?\s*(?:2[6-9]|[3-5]\d)\s*ms\b/i.test(userIntentText)
    const userRequestsAcousticBodyIr =
      /\b(?:acoustic\s+(?:body|guitar)\s+ir|body\s+resonance\s+ir|acoustic\s+ir)\b/i.test(userIntentText)
    const userExplicitSingleCabPan =
      /\bpan(?:ned)?\b[^.\n]{0,35}\bcab\b|\bcab\b[^.\n]{0,35}\bpan(?:ned)?\b/i.test(userIntentText)
    const flowHasBassGear = fl.blocks.some(
      (b) => b && typeof b.modelId === 'string' && (isBassAmpModel(b.modelId) || isBassCabModel(b.modelId))
    )
    const flowCabCount = fl.blocks.filter(
      (b) => b && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')
    ).length

// [hx-io-merge-gain-staging-v5-7c-3]
    // 4B-4a: Official v1.5 Input Host Trim=0.0 dB accuracy guard (Path A & Path B)
    const userExplicitInputTrim =
      /\b(?:input\s+trim|trim\s*(?:at|to|:|=|of)?\s*[+-]?\d|input\s+pad|pad\s+(?:the\s+)?input|(?:hot|weak|low[-\s]*output|active)\s+pickups?|(?:boost|cut|attenuate)\s+(?:the\s+)?input(?:\s+level)?)\b/i.test(
        userIntentText
      )
    if (!userExplicitInputTrim) {
      const inA = fl.inputParams as Record<string, unknown> | undefined
      const trimA = typeof inA?.Trim === 'number' ? inA.Trim : typeof inA?.trim === 'number' ? inA.trim : undefined
      if (trimA !== undefined && Math.abs(trimA) > 0.05) {
        fl.inputParams = { ...(fl.inputParams ?? {}), Trim: 0 }
        delete (fl.inputParams as Record<string, unknown>).trim
        warnings.push(
          `Reset unrequested Path ${flowIdx + 1}A Input Host Trim (${trimA} dB -> 0.0 dB) so first-block amp/pedal modeling response stays accurate.`
        )
      }
      const inB = fl.path1InputParams as Record<string, unknown> | undefined
      const trimB = typeof inB?.Trim === 'number' ? inB.Trim : typeof inB?.trim === 'number' ? inB.trim : undefined
      if (trimB !== undefined && Math.abs(trimB) > 0.05) {
        fl.path1InputParams = { ...(fl.path1InputParams ?? {}), Trim: 0 }
        delete (fl.path1InputParams as Record<string, unknown>).trim
        warnings.push(
          `Reset unrequested Path ${flowIdx + 1}B Input Host Trim (${trimB} dB -> 0.0 dB) so first-block modeling response stays accurate.`
        )
      }
    }

    // 4B-4b: Normalize Output Block UI keys (Level -> gain, Pan -> pan) & clamp unrequested positive gain on Path A & Path B outputs
    const readOutGain = (op: Record<string, unknown> | undefined): number | undefined => {
      if (!op) return undefined
      const v = op.gain ?? op.Level ?? op.level
      return typeof v === 'number' && Number.isFinite(v) ? v : undefined
    }
    const outGainA = readOutGain(fl.outputParams as Record<string, unknown> | undefined)
    if (!userExplicitPositiveGain && outGainA !== undefined && outGainA > 0) {
      const nextOutA: Record<string, unknown> = { ...(fl.outputParams ?? {}), gain: 0 }
      delete nextOutA.Level
      delete nextOutA.level
      fl.outputParams = nextOutA as HighLevelPresetSpec['flows'][number]['outputParams']
      warnings.push(`Clamped unrequested positive master output gain on Path ${flowIdx + 1}A back to 0.0 dB unity.`)
    }
    const outGainB = readOutGain(fl.path1OutputParams as Record<string, unknown> | undefined)
    if (!userExplicitPositiveGain && outGainB !== undefined && outGainB > 0) {
      const nextOutB: Record<string, unknown> = { ...(fl.path1OutputParams ?? {}), gain: 0 }
      delete nextOutB.Level
      delete nextOutB.level
      fl.path1OutputParams = nextOutB as HighLevelPresetSpec['flows'][number]['path1OutputParams']
      warnings.push(`Clamped unrequested positive output gain on Path ${flowIdx + 1}B back to 0.0 dB unity.`)
    }

    // v1.5 Hardware Compatibility Mode advisory: max 2 Amp/Preamp/Clone blocks per path, 4 max per preset
    const isAmpPreampOrCloneBlock = (
      b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined
    ): boolean => {
      if (!b || typeof b.modelId !== 'string') return false
      const entry = getModel(b.modelId)
      return (
        b.type === 'amp' ||
        entry?.category === 'amp' ||
        isStrippedAmpPreampModel(b.modelId) ||
        isAmpCloneModelId(b.modelId)
      )
    }
    const flowAmpPreampCount = fl.blocks.filter(isAmpPreampOrCloneBlock).length
    if (flowAmpPreampCount > 2) {
      warnings.push(
        `Path ${flowIdx + 1} has ${flowAmpPreampCount} Amp/Preamp/Clone blocks (>2 hardware limit per path): requires Hardware Compatibility Mode = Off in Helix Stadium Native (not compatible with Helix Stadium hardware).`
      )
    }
    if (flowIdx === 0 && Array.isArray(spec.flows)) {
      const totalAmpPreampCount = spec.flows.reduce(
        (sum, fItem) => sum + (Array.isArray(fItem?.blocks) ? fItem.blocks.filter(isAmpPreampOrCloneBlock).length : 0),
        0
      )
      if (totalAmpPreampCount > 4) {
        warnings.push(
          `Preset has ${totalAmpPreampCount} Amp/Preamp/Clone blocks (>4 hardware limit per preset): requires Hardware Compatibility Mode = Off in Helix Stadium Native.`
        )
      }
    }

    for (const blk of fl.blocks) {
      if (!blk || typeof blk.modelId !== 'string') continue
      const mEntry = getModel(blk.modelId)
      const cat = String(mEntry?.category ?? blk.type ?? '').toLowerCase()

      const isPedalWah =
        (cat === 'wah' || /^(?:HD2|HX2)_Wah/i.test(blk.modelId)) &&
        !/auto|env|touch|murf|filter/i.test(blk.modelId)
      if (isPedalWah && !userWantsActiveWah && blk.enabled !== false) {
        blk.enabled = false
        warnings.push(
          `Loaded Wah "${blk.modelId}" bypassed (OFF) by default so a static pedal position does not comb-filter the base tone.`
        )
      }

      if (blk.type === 'amp' || cat === 'amp') {
        const ap: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
        let mutatedAmp = false
        const lvlDef = mEntry?.params?.Level
        const lvlMin = lvlDef?.min ?? lvlDef?.observedMin
        if (
          !userExplicitPositiveGain &&
          typeof ap.Level === 'number' &&
          typeof lvlMin === 'number' &&
          lvlMin < 0 &&
          ap.Level > 2
        ) {
          ap.Level = 0
          mutatedAmp = true
          warnings.push(`Normalized "${blk.modelId}" dB Level to 0 dB unity.`)
        }
        const normTreb = ap.Treble !== undefined ? toNormKnob(ap.Treble) : undefined
        const normPres = ap.Presence !== undefined ? toNormKnob(ap.Presence) : undefined
        if (
          !userExplicitBrightFizz &&
          normTreb !== undefined &&
          normPres !== undefined &&
          normTreb > 0.8 &&
          normPres > 0.8
        ) {
          ap.Treble = 0.72
          ap.Presence = 0.68
          const normBass = ap.Bass !== undefined ? toNormKnob(ap.Bass) : undefined
          if (normBass !== undefined && normBass < 0.32 && /Brit(?:2203|Plexi)/i.test(blk.modelId)) {
            ap.Bass = 0.45
          }
          mutatedAmp = true
          warnings.push(`Tamed simultaneous extreme Treble+Presence (>0.80) on "${blk.modelId}" to 0.72/0.68.`)
        }
        if (isWomanToneIntent) {
          if (normTreb !== undefined && normTreb > 0.5) {
            ap.Treble = 0.38
            mutatedAmp = true
          }
          if (normPres !== undefined && normPres > 0.45) {
            ap.Presence = 0.3
            mutatedAmp = true
          }
        }

        // [hx-agoura-deep-feel-v5-7a]
        // 4B-5: Agoura™ & Tube Power-Amp Deep-Feel Guards (Hype, Sag, BiasX, Hum, Ripple)
        const userExplicitHype =
          /\bhype\s*(?:at|to|:|=|up|high|max|heavy|full|100%|0\.[89]|1\.0|[89]\b|10\b)/i.test(userIntentText) ||
          /\b(?:high|heavy|max(?:imum)?|cranked)\s+hype\b/i.test(userIntentText)
        const userExplicitSpongyFeel =
          /\b(?:spongy|loose|high\s+sag|max\s+sag|heavy\s+sag|sag\s*(?:at|to|:|=)\s*(?:0\.[6-9]|1\.0|[6-9]\b|10\b)|high\s+bias\s*x|bias\s*x\s*(?:at|to|:|=)\s*(?:0\.[7-9]|1\.0|[7-9]\b|10\b))\b/i.test(
            userIntentText
          )
        const userExplicitHumRipple =
          /\b(?:60\s*hz\s*hum|120\s*hz\s*ripple|power\s+supply\s+(?:hum|ripple)|vintage\s+(?:hum|ripple)|\b(?:hum|ripple)\s*(?:at|to|:|=)\s*(?:0\.[3-9]|1\.0|[3-9]\b|10\b))\b/i.test(
            userIntentText
          )
        const isTightModernAmp =
          isModernHighGainAmpModel(blk.modelId) ||
          /\b(?:tight\s+(?:modern|metal|rhythm|high[-\s]*gain)|djent|chug|palm[-\s]*mut(?:e|ed|ing))\b/i.test(
            userIntentText
          )
        const isCleanOrLowGainAmp = highGainAmps.length === 0 && !flowHasActiveDrive

        if (mEntry && 'Hype' in mEntry.params && ap.Hype !== undefined && !userExplicitHype) {
          const normHype = toNormKnob(ap.Hype)
          if (normHype !== undefined && normHype > 0.75) {
            ap.Hype = 0.45
            mutatedAmp = true
            warnings.push(
              `Clamped unrequested extreme Hype (${Number(normHype.toFixed(2))}) on "${blk.modelId}" to 0.45 to preserve natural amp response.`
            )
          }
        }
        if (isTightModernAmp && !userExplicitSpongyFeel) {
          if (mEntry && 'Sag' in mEntry.params && ap.Sag !== undefined) {
            const normSag = toNormKnob(ap.Sag)
            if (normSag !== undefined && normSag > 0.55) {
              ap.Sag = 0.3
              mutatedAmp = true
              warnings.push(
                `Tightened Sag (${Number(normSag.toFixed(2))} -> 0.30) on tight modern high-gain amp "${blk.modelId}" for crisp pick attack.`
              )
            }
          }
          if (mEntry && 'BiasX' in mEntry.params && ap.BiasX !== undefined) {
            const normBiasX = toNormKnob(ap.BiasX)
            if (normBiasX !== undefined && normBiasX > 0.6) {
              ap.BiasX = 0.35
              mutatedAmp = true
              warnings.push(
                `Tightened BiasX (${Number(normBiasX.toFixed(2))} -> 0.35) on tight modern high-gain amp "${blk.modelId}" to reduce flubby power-tube compression.`
              )
            }
          }
        }
        if ((isTightModernAmp || isCleanOrLowGainAmp) && !userExplicitHumRipple) {
          const maxHumRipple = isTightModernAmp ? 0.25 : 0.35
          const targetHumRipple = isTightModernAmp ? 0.1 : 0.15
          for (const noiseKey of ['Hum', 'Ripple'] as const) {
            if (mEntry && noiseKey in mEntry.params && ap[noiseKey] !== undefined) {
              const normNoise = toNormKnob(ap[noiseKey])
              if (normNoise !== undefined && normNoise > maxHumRipple) {
                ap[noiseKey] = targetHumRipple
                mutatedAmp = true
                warnings.push(
                  `Trimmed ${noiseKey} (${Number(normNoise.toFixed(2))} -> ${targetHumRipple}) on "${blk.modelId}" to prevent unmusical 60/120Hz artifacts.`
                )
              }
            }
          }
        }
        if (isAgouraAmpModel(blk.modelId) && mEntry && 'Channel' in mEntry.params && ap.Channel === undefined) {
          // Leave default Channel intact; explicit channel switching is handled per-model schema
        }

        // [hx-gain-staging-v5-7c-s1]
        // 4B-7a: 4-Class Amp Master Volume Guard (preamp-driven modern heads + GSG100 vs. vintage power-tube amps)
        const userExplicitHighMaster =
          /\b(?:crank(?:ed|ing)?\s+(?:the\s+)?master|high\s+master|max(?:ed)?\s+master|power[-\s]*tube\s+(?:saturation|clipping|distort)|chunky\s+low\s*end|master\s*(?:vol(?:ume)?)?\s*(?:at|to|:|=)\s*(?:0\.[6-9]\d*|1(?:\.0)?\b|[6-9](?:\.\d)?\b|10\b|[6-9]\d%|100%))\b/i.test(
            userIntentText
          )
        const ampGainClass = classifyAmpGainTopology(blk.modelId, ap)
        const masterKey =
          mEntry && 'Master' in mEntry.params
            ? 'Master'
            : mEntry && 'MasterVol' in mEntry.params
              ? 'MasterVol'
              : mEntry && 'ODMaster' in mEntry.params
                ? 'ODMaster'
                : undefined
        // Omega Granophyre intentional trick: low Volume (<=0.45) + higher Master yields big chunky low end
        const omegaVolVal = /OmegaGrano/i.test(blk.modelId) && ap.Volume !== undefined ? toNormKnob(ap.Volume) : undefined
        const isOmegaChunkyLowBalance = omegaVolVal !== undefined && omegaVolVal <= 0.45

        if (masterKey && ap[masterKey] !== undefined && !userExplicitHighMaster && !isOmegaChunkyLowBalance) {
          const normMaster = toNormKnob(ap[masterKey])
          if (ampGainClass === 'cascaded_boutique' && normMaster !== undefined && normMaster > 0.58) {
            ap[masterKey] = 0.45
            mutatedAmp = true
            warnings.push(
              `Controlled "${blk.modelId}" ${masterKey} (${Number(normMaster.toFixed(2))} -> 0.45) to avoid harsh 100W power-amp clipping; use ChVol for clean output loudness.`
            )
          } else if (ampGainClass === 'modern_high_gain' && normMaster !== undefined && normMaster > 0.65) {
            ap[masterKey] = 0.48
            mutatedAmp = true
            warnings.push(
              `Controlled preamp-driven high-gain "${blk.modelId}" ${masterKey} (${Number(normMaster.toFixed(2))} -> 0.48) to prevent flubby power-tube sag; use ChVol/Level for loudness.`
            )
          }
        }

// [hx-gsg100-complete-v5-7g]
        // 4B-7b: Grammatico GSG100 Complete Circuit-Aware Guards (PAB, ODSwitch, JazzRock, MidSwitch, FETBoost, Bright, & Drive+ODDrive)
        if (ampGainClass === 'cascaded_boutique') {
          const userWantsPabOff =
            /\b(?:keep\s+)?(?:the\s+)?(?:pab|preamp\s+boost)\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass|avoid|don'?t\s+(?:use|enable))\s+(?:the\s+)?(?:pab|preamp\s+boost)\b/i.test(
              userIntentText
            )
          const userWantsPabOn = !userWantsPabOff && /\b(?:pab|preamp\s+boost)\b/i.test(userIntentText)
// [hx-gsg100-parity-polish-v5-7h]
          // Under PAB, Bass and Mid are removed from the circuit, while Treble still works slightly and MidSwitch still shapes lows/mids
          const hasExplicitBassMidTonestack = ap.Bass !== undefined || ap.Mid !== undefined
          if (userWantsPabOff && (ap.PAB === true || ap.PAB === 1)) {
            ap.PAB = false
            mutatedAmp = true
            warnings.push(`Disabled PAB on "${blk.modelId}" to match explicit PAB-off request.`)
          } else if (userWantsPabOn && ap.PAB !== true && ap.PAB !== 1) {
            ap.PAB = true
            mutatedAmp = true
            warnings.push(
              `Enabled PAB on "${blk.modelId}" to match explicit request (note: PAB bypasses Bass/Mid for extra preamp boost; Treble still works slightly and MidSwitch still shapes lows/mids).`
            )
          } else if ((ap.PAB === true || ap.PAB === 1) && !userWantsPabOn && hasExplicitBassMidTonestack) {
            ap.PAB = false
            mutatedAmp = true
            warnings.push(
              `Disabled unrequested PAB on "${blk.modelId}" because PAB bypasses Bass/Mid tone-stack controls (specify "PAB" or "Preamp Boost" to engage it intentionally).`
            )
          } else if ((ap.PAB === true || ap.PAB === 1) && userWantsPabOn && hasExplicitBassMidTonestack) {
            warnings.push(
              `Note: PAB is ON on "${blk.modelId}", so Bass/Mid are bypassed and output level rises (Treble still works slightly and MidSwitch still shapes lows/mids).`
            )
          }

          // ODSwitch explicit ON / OFF parity
          const userWantsOdOff =
            /\b(?:keep\s+)?(?:the\s+)?(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\s*(?:disabled|off|bypassed|false)\b|\b(?:disable|turn\s+off|bypass|no|without|avoid|don'?t\s+(?:use|enable))\s+(?:the\s+)?(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\b/i.test(
              userIntentText
            )
          const userWantsOdOn =
            !userWantsOdOff &&
            /\b(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\s*(?:enabled|on|active|true|engaged)\b|\b(?:enable|turn\s+on|engage|with)\s+(?:the\s+)?(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\b/i.test(
              userIntentText
            )
          if (userWantsOdOn && ap.ODSwitch !== true && ap.ODSwitch !== 1) {
            ap.ODSwitch = true
            if (ap.ODDrive === undefined || Number(ap.ODDrive) === 0) ap.ODDrive = 0.45
            if (ap.ODLevel === undefined || Number(ap.ODLevel) === 0) ap.ODLevel = 0.55
            mutatedAmp = true
            warnings.push(
              `Enabled ODSwitch on "${blk.modelId}" (ODDrive=${ap.ODDrive}, ODLevel=${ap.ODLevel}) to match explicit overdrive request.`
            )
          } else if (userWantsOdOff && (ap.ODSwitch === true || ap.ODSwitch === 1)) {
            ap.ODSwitch = false
            mutatedAmp = true
            warnings.push(`Disabled ODSwitch on "${blk.modelId}" to match explicit ODSwitch-off request.`)
          }

          // JazzRock explicit voicing parity (false = Jazz, true = Rock)
          const userWantsRockVoice =
            /\brock\s+(?:voicing|mode|switch|channel|tonestack|tone\s*stack)\b|\bjazz\s*\/?\s*rock\s*(?:switch\s*)?(?:to|on|set\s+to|=|:)?\s*(?:rock|true)\b/i.test(
              userIntentText
            )
          const userWantsJazzVoice =
            /\bjazz\s+(?:voicing|mode|switch|channel|tonestack|tone\s*stack)\b|\bjazz\s*\/?\s*rock\s*(?:switch\s*)?(?:to|on|set\s+to|=|:)?\s*(?:jazz|false)\b/i.test(
              userIntentText
            )
          if (userWantsRockVoice && !userWantsJazzVoice && ap.JazzRock !== true) {
            ap.JazzRock = true
            mutatedAmp = true
            warnings.push(
              `Set JazzRock=true ("Rock" voicing) on "${blk.modelId}" to match explicit Rock voicing request (note: Rock is louder with a higher mid center than Jazz).`
            )
          } else if (userWantsJazzVoice && !userWantsRockVoice && ap.JazzRock !== false) {
            ap.JazzRock = false
            mutatedAmp = true
            warnings.push(
              `Set JazzRock=false ("Jazz" voicing) on "${blk.modelId}" to match explicit Jazz voicing request (note: Jazz is quieter with a lower mid center than Rock).`
            )
          }

          // MidSwitch explicit ON / OFF parity (false = Off/scooped, true = On/upper-mid boost)
          const userWantsMidOff =
            /\b(?:keep\s+)?(?:the\s+)?mid\s*(?:switch|boost)\s*(?:off|disabled|bypassed|false)\b|\b(?:disable|turn\s+off|bypass|no|without|avoid|don'?t\s+use)\s+(?:the\s+)?mid\s*(?:switch|boost)\b/i.test(
              userIntentText
            )
          const userWantsMidOn =
            !userWantsMidOff &&
            /\bmid\s*(?:switch|boost)\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|turn\s+on|engage|with)\s+(?:the\s+)?mid\s*(?:switch|boost)\b/i.test(
              userIntentText
            )
          if (userWantsMidOn && ap.MidSwitch !== true && ap.MidSwitch !== 1) {
            ap.MidSwitch = true
            mutatedAmp = true
            warnings.push(`Enabled MidSwitch on "${blk.modelId}" for upper-mid boost.`)
          } else if (userWantsMidOff && (ap.MidSwitch === true || ap.MidSwitch === 1)) {
            ap.MidSwitch = false
            mutatedAmp = true
            warnings.push(`Disabled MidSwitch on "${blk.modelId}" for scooped mid response.`)
          }

          // FETBoost explicit ON / OFF parity (+7..9 dB input boost)
          const userWantsFetOff =
            /\b(?:no|without|disable|turn\s+off|bypass|avoid|don'?t\s+(?:use|enable|turn\s+on))\s+(?:the\s+)?fet\s*boost\b|\b(?:keep\s+)?(?:the\s+)?fet\s*boost\s*(?:off|disabled|false)\b/i.test(
              userIntentText
            )
          const userWantsFetOn = !userWantsFetOff && /\bfet\s*boost\b/i.test(userIntentText)
          if (userWantsFetOn && ap.FETBoost !== true && ap.FETBoost !== 1) {
            ap.FETBoost = true
            mutatedAmp = true
            warnings.push(`Enabled FETBoost (+7–9 dB front-end boost) on "${blk.modelId}" to match explicit request.`)
          } else if (userWantsFetOff && (ap.FETBoost === true || ap.FETBoost === 1)) {
            ap.FETBoost = false
            mutatedAmp = true
            warnings.push(`Disabled FETBoost on "${blk.modelId}" to match explicit FET-off request.`)
          }

          // Bright integer normalization (0="Off", 1="1", 2="2") & explicit position parity
          if (typeof ap.Bright === 'boolean') {
            ap.Bright = ap.Bright ? 1 : 0
            mutatedAmp = true
          }
          const brightMatch =
            /\bbright\s+(?:switch\s+)?(?:(?:at|to|set\s+to|=|:|position|pos)\s*)?(off|0|1|2)(?!\s*(?:x\d|-?(?:ch|amp|cab|mic|band|watt|ohm|string)|%|\.\d|k\b|khz|hz|db|ms))\b/i.exec(
              userIntentText
            )
          if (brightMatch) {
            const wantBright = brightMatch[1].toLowerCase() === 'off' ? 0 : Number(brightMatch[1])
            if (Number.isInteger(wantBright) && wantBright >= 0 && wantBright <= 2 && ap.Bright !== wantBright) {
              ap.Bright = wantBright
              mutatedAmp = true
              warnings.push(
                `Set Bright=${wantBright} (${wantBright === 0 ? 'Off' : `Pos ${wantBright}`}) on "${blk.modelId}" to match explicit request.`
              )
            }
          }

          // High Drive + high ODDrive two-stage mud/compression guard (even without FETBoost or external OD)
          const gsgDrive = ap.Drive !== undefined ? toNormKnob(ap.Drive) : undefined
          const gsgOdDrive = ap.ODDrive !== undefined ? toNormKnob(ap.ODDrive) : undefined
          const gsgOdActive = ap.ODSwitch === true || ap.ODSwitch === 1
          const userExplicitHotOdDrive =
            /\bod\s*drive\s*(?:at|to|:|=)\s*(?:0\.[7-9]\d*|1(?:\.0)?\b|[7-9](?:\.\d)?\b|10\b|[7-9]\d%|100%)/i.test(
              userIntentText
            )
          if (
            gsgOdActive &&
            !userExplicitHotOdDrive &&
            gsgDrive !== undefined &&
            gsgDrive >= 0.78 &&
            gsgOdDrive !== undefined &&
            gsgOdDrive >= 0.72
          ) {
            ap.ODDrive = 0.55
            mutatedAmp = true
            warnings.push(
              `Balanced "${blk.modelId}" two-stage gain stack (Drive=${Number(gsgDrive.toFixed(2))} + ODDrive=${Number(gsgOdDrive.toFixed(2))} -> 0.55) to avoid woolly compression.`
            )
          }

          // Bright@Max-Drive advisory (bright cap removed from circuit at Drive = 10)
          const brightOn = typeof ap.Bright === 'number' && ap.Bright > 0
          if (brightOn && gsgDrive !== undefined && gsgDrive >= 0.95) {
            warnings.push(
              `Note: "${blk.modelId}" Bright switch has minimal audible effect when Drive is near maximum (${Number(gsgDrive.toFixed(2))}).`
            )
          }
        }

        // [hx-oem-amp-guards-v5-7j-s2]
        if (mEntry && blk.modelId !== 'HD2_AmpGSG100') {
          const oemGenRes = applyOemAmpSwitchGuards(blk.modelId, ap, mEntry.params, userIntentText)
          if (oemGenRes.mutated) mutatedAmp = true
          if (oemGenRes.warnings.length > 0) warnings.push(...oemGenRes.warnings)
        }

        if (mutatedAmp) blk.params = ap
      }

      if (isWomanToneIntent && cat === 'distortion' && blk.enabled !== false) {
        const op: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
        if (mEntry && 'Tone' in mEntry.params) {
          const normTone = op.Tone !== undefined ? toNormKnob(op.Tone) : undefined
          if (normTone === undefined || normTone > 0.45) {
            op.Tone = 0.3
            blk.params = op
            warnings.push(`Rolled off "${blk.modelId}" Tone to 0.30 for Woman Tone midrange.`)
          }
        }
      }

      const isBuiltInCab = (blk.type === 'cab' || cat === 'cab') && blk.modelId.startsWith('HD2_CabMicIr_')
      if (isBuiltInCab) {
        const cp: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
        let mutatedCab = false
        if (!userExplicitPositiveGain && typeof cp.Level === 'number' && cp.Level > 2) {
          cp.Level = 0
          mutatedCab = true
        }
        if (
          !flowHasBassGear &&
          !isBassCabModel(blk.modelId) &&
          !userExplicitLowCutSub60 &&
          (typeof cp.LowCut !== 'number' || cp.LowCut < 60)
        ) {
          cp.LowCut = 80
          mutatedCab = true
        }
        const highCutCeiling = highGainAmps.length > 0 ? 9500 : 11500
        const highCutTarget = highGainAmps.length > 0 ? 8000 : 9500
        if (isWomanToneIntent && (typeof cp.HighCut !== 'number' || cp.HighCut > 5000)) {
          cp.HighCut = 4500
          mutatedCab = true
          warnings.push(`Set "${blk.modelId}" HighCut to 4500 Hz for Woman Tone rolloff.`)
        } else if (
          !isWomanToneIntent &&
          !flowHasBassGear &&
          !isBassCabModel(blk.modelId) &&
          !userExplicitHighCutHigh &&
          (typeof cp.HighCut !== 'number' || cp.HighCut > highCutCeiling)
        ) {
          cp.HighCut = highCutTarget
          mutatedCab = true
          warnings.push(
            `Applied universal electric guitar HighCut (${highCutTarget} Hz) on "${blk.modelId}" to remove upper-end fizz.`
          )
        }
        if (!blk.dualCabSlot) {
          if (typeof cp.Delay === 'number' && cp.Delay > 0) {
            cp.Delay = 0
            mutatedCab = true
            warnings.push(`Zeroed positive Haas Delay on single-slot cab "${blk.modelId}".`)
          }
          if (
            !userExplicitSingleCabPan &&
            spec.topology !== 'wdw' &&
            flowCabCount === 1 &&
            typeof cp.Pan === 'number' &&
            Math.abs(cp.Pan - 0.5) > 0.01
          ) {
            cp.Pan = 0.5
            mutatedCab = true
            warnings.push(`Centered single-slot cab "${blk.modelId}" Pan to 0.5.`)
          }
        } else {
          const dcp: Record<string, number | boolean | string> = { ...(blk.dualCabSlot.params ?? {}) }
          let mutatedDual = false
          if (!userExplicitPositiveGain && typeof dcp.Level === 'number' && dcp.Level > 2) {
            dcp.Level = 0
            mutatedDual = true
          }
          if (
            !flowHasBassGear &&
            !isBassCabModel(blk.dualCabSlot.modelId) &&
            !userExplicitLowCutSub60 &&
            (typeof dcp.LowCut !== 'number' || dcp.LowCut < 60)
          ) {
            dcp.LowCut = 80
            mutatedDual = true
          }
          if (isWomanToneIntent && (typeof dcp.HighCut !== 'number' || dcp.HighCut > 5000)) {
            dcp.HighCut = 4500
            mutatedDual = true
          } else if (
            !isWomanToneIntent &&
            !flowHasBassGear &&
            !isBassCabModel(blk.dualCabSlot.modelId) &&
            !isRightSlotNoCabSpecifier(blk.dualCabSlot.modelId) &&
            blk.dualCabSlot.modelId.startsWith('HD2_CabMicIr_') &&
            !userExplicitHighCutHigh &&
            (typeof dcp.HighCut !== 'number' || dcp.HighCut > highCutCeiling)
          ) {
            dcp.HighCut = highCutTarget
            mutatedDual = true
          }
          const p0 = typeof cp.Pan === 'number' ? cp.Pan : undefined
          const p1 = typeof dcp.Pan === 'number' ? dcp.Pan : undefined
          const alreadySymmetricLr =
            p0 !== undefined &&
            p1 !== undefined &&
            ((p0 <= 0.35 && p1 >= 0.65) || (p1 <= 0.35 && p0 >= 0.65))
          if (!alreadySymmetricLr && !isRightSlotNoCabSpecifier(blk.dualCabSlot.modelId)) {
            cp.Pan = 0.0
            dcp.Pan = 1.0
            mutatedCab = true
            mutatedDual = true
            warnings.push(`Balanced Dual Cab "${blk.modelId}" stereo pans to 0.0 (Left) / 1.0 (Right).`)
          }

          // [hx-cab-cut-complementary-mic-v5-7b]
          // 4B-6a: Dual-Cab Complementary Mic Guard (prevent identical duplicate mic/placement on same-cab Dual Cabs)
          if (
            !userExplicitIdenticalMics &&
            !isRightSlotNoCabSpecifier(blk.dualCabSlot.modelId) &&
            blk.modelId === blk.dualCabSlot.modelId &&
            blk.dualCabSlot.modelId.startsWith('HD2_CabMicIr_')
          ) {
            const m0Val = cp.Mic
            const m1Val = dcp.Mic
            const sameMic =
              (m0Val === undefined && m1Val === undefined) ||
              (m0Val !== undefined && m1Val !== undefined && String(m0Val).toLowerCase() === String(m1Val).toLowerCase())
            const a0 = typeof cp.Angle === 'number' ? cp.Angle : cp.Angle === true ? 45 : 0
            const a1 = typeof dcp.Angle === 'number' ? dcp.Angle : dcp.Angle === true ? 45 : 0
            const dist0 = typeof cp.Distance === 'number' ? cp.Distance : 2.0
            const dist1 = typeof dcp.Distance === 'number' ? dcp.Distance : 2.0
            const pos0 = typeof cp.Position === 'number' ? cp.Position : 0.25
            const pos1 = typeof dcp.Position === 'number' ? dcp.Position : 0.25
            if (sameMic && a0 === a1 && Math.abs(dist0 - dist1) < 0.5 && Math.abs(pos0 - pos1) < 0.15) {
              const comp = resolveComplementaryCabMicIndex(blk.dualCabSlot.modelId, m0Val)
              if (comp) {
                dcp.Mic = comp.index
                const nextDist = Math.min(12, Math.max(1, Math.round((dist0 + 1.0) * 4) / 4))
                if (dcp.Distance === undefined || Math.abs(dist0 - dist1) < 0.25) {
                  dcp.Distance = nextDist
                }
                mutatedDual = true
                warnings.push(
                  `Paired complementary right-slot mic "${comp.label}" (Distance=${dcp.Distance}") on Dual Cab "${blk.modelId}" so both slots add tonal depth instead of duplicating the same mic.`
                )
              }
            }
          }

          // 4B-6b: Mono-Safe Haas Guard & Extreme Haas (>25ms) Cap on Dual Cabs
          const toSecDelay = (raw: unknown): number | undefined => {
            if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) return undefined
            return raw > 1 ? raw / 1000 : raw
          }
          const d0Sec = toSecDelay(cp.Delay)
          const d1Sec = toSecDelay(dcp.Delay)
          if (userTargetsMonoPlayback) {
            if (d0Sec !== undefined && d0Sec > 0.005) {
              cp.Delay = 0
              mutatedCab = true
              warnings.push(`Zeroed Dual Cab slot 0 Haas delay (${Math.round(d0Sec * 1000)} ms -> 0 ms) for mono PA/FOH phase safety.`)
            }
            if (d1Sec !== undefined && d1Sec > 0.005) {
              dcp.Delay = 0
              mutatedDual = true
              warnings.push(`Zeroed Dual Cab slot 1 Haas delay (${Math.round(d1Sec * 1000)} ms -> 0 ms) for mono PA/FOH phase safety.`)
            }
          } else if (!userExplicitLongHaas) {
            if (d0Sec !== undefined && d0Sec > 0.025) {
              cp.Delay = 0.015
              mutatedCab = true
              warnings.push(`Capped excessive Dual Cab slot 0 Haas delay (${Math.round(d0Sec * 1000)} ms -> 15 ms) to avoid slapback separation.`)
            }
            if (d1Sec !== undefined && d1Sec > 0.025) {
              dcp.Delay = 0.015
              mutatedDual = true
              warnings.push(`Capped excessive Dual Cab slot 1 Haas delay (${Math.round(d1Sec * 1000)} ms -> 15 ms) to avoid slapback separation.`)
            }
          }

          // 4B-6c: Right-slot Electric Cab IR Mix=1.0 Guard
          if (
            blk.dualCabSlot.modelId === 'HX2_ImpulseResponseWithPan' &&
            !userRequestsAcousticBodyIr &&
            !fl.blocks.some((b) => /AcousGtrSim/i.test(String(b?.modelId ?? '')))
          ) {
            const irMix = dcp.Mix !== undefined ? toNormKnob(dcp.Mix) : undefined
            if (irMix !== undefined && irMix < 0.99) {
              dcp.Mix = 1.0
              mutatedDual = true
              warnings.push(`Enforced Mix=1.0 on right-slot Cab IR "HX2_ImpulseResponseWithPan" so raw un-cabbed amp buzz does not leak through.`)
            }
          }

          if (mutatedDual) blk.dualCabSlot.params = dcp
        }
        if (mutatedCab) blk.params = cp
      } else if (
        blk.modelId === 'HX2_ImpulseResponseWithPan' &&
        !userRequestsAcousticBodyIr &&
        !fl.blocks.some((b) => /AcousGtrSim/i.test(String(b?.modelId ?? '')))
      ) {
        const irp: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
        const irMix = irp.Mix !== undefined ? toNormKnob(irp.Mix) : undefined
        if (irMix !== undefined && irMix < 0.99) {
          irp.Mix = 1.0
          blk.params = irp
          warnings.push(`Enforced Mix=1.0 on Cab IR "HX2_ImpulseResponseWithPan" (use Mix < 1.0 only for acoustic body-resonance IRs).`)
        }
      }

      if (isVaiLeadIntent && cat === 'eq' && /Parametric/i.test(blk.modelId) && blk.params) {
        const ep: Record<string, number | boolean | string> = { ...blk.params }
        if (typeof ep.MidGain === 'number' && ep.MidGain < -1.5) {
          ep.MidFreq = 850
          ep.MidGain = 1.5
          if (typeof ep.HighGain === 'number' && ep.HighGain > 3) ep.HighGain = 1.0
          if (typeof ep.HighShelfGain === 'number' && ep.HighShelfGain > 3) ep.HighShelfGain = 1.0
          blk.params = ep
          warnings.push(`Restored vocal midrange body on "${blk.modelId}" (+1.5 dB @ 850 Hz).`)
        }
      }
      if (
        cat === 'delay' &&
        blk.modelId !== 'VIC_DelayPolySustain' &&
        mEntry &&
        'TempoSync1' in mEntry.params &&
        'SyncSelect1' in mEntry.params &&
        typeof spec.tempo === 'number' &&
        spec.tempo > 0 &&
        !/\b(?:\d{2,4}\s*ms|slap(?:back)?|unsync(?:ed)?|free[-\s]*time)\b/i.test(userIntentText)
      ) {
        const dp: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
        let lockedAnySync = false
        const rawTime =
          typeof dp.Time === 'number'
            ? dp.Time
            : typeof dp.TimeA === 'number'
              ? dp.TimeA
              : typeof dp['Left Time'] === 'number'
                ? dp['Left Time']
                : undefined
        if (dp.TempoSync1 === false && (rawTime === undefined || rawTime >= 0.22)) {
          dp.TempoSync1 = true
          if (dp.SyncSelect1 === undefined) dp.SyncSelect1 = 6
          delete dp.Time
          delete dp.TimeA
          delete dp['Left Time']
          lockedAnySync = true
        }
        if ('TempoSync2' in mEntry.params && 'SyncSelect2' in mEntry.params) {
          const rawTimeB =
            typeof dp.TimeB === 'number'
              ? dp.TimeB
              : typeof dp['Right Time'] === 'number'
                ? dp['Right Time']
                : undefined
          if (dp.TempoSync2 === false && (rawTimeB === undefined || rawTimeB >= 0.22)) {
            dp.TempoSync2 = true
            if (dp.SyncSelect2 === undefined) {
              dp.SyncSelect2 = dp.SyncSelect1 === 8 ? 6 : 8
            }
            delete dp.TimeB
            delete dp['Right Time']
            lockedAnySync = true
          }
        }
        if (lockedAnySync) {
          blk.params = dp
          warnings.push(`Locked "${blk.modelId}" TempoSync to preset tempo (${spec.tempo} BPM).`)
        }
      }
    }

    if (flowIdx === 0 && isPeterGreenIntent) {
      const firstAmpIdx = fl.blocks.findIndex(
        (b) => b && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
      )
      if (firstAmpIdx >= 0) {
        const preEq = fl.blocks
          .slice(0, firstAmpIdx)
          .find((b) => b && b.enabled !== false && /EQParametric/i.test(b.modelId))
        const pgEqParams = { LowCut: 240, MidFreq: 1650, MidGain: 4.0, MidQ: 1.8, HighCut: 5200, Level: 0 }
        if (preEq) {
          const ep = (preEq.params ?? {}) as Record<string, unknown>
          if (!(typeof ep.MidGain === 'number' && ep.MidGain >= 1.5)) {
            preEq.modelId = 'HX2_EQParametricMono'
            preEq.type = 'fx'
            preEq.params = pgEqParams
            warnings.push('Tuned pre-amp HX2_EQParametricMono to Peter Green out-of-phase voicing.')
          }
        } else if (fl.blocks.length < 12 && getModel('HX2_EQParametricMono')) {
          const ampPath = (fl.blocks[firstAmpIdx].path ?? 0) as 0 | 1
          fl.blocks.splice(firstAmpIdx, 0, {
            modelId: 'HX2_EQParametricMono',
            type: 'fx',
            enabled: true,
            path: ampPath,
            params: pgEqParams,
          })
          for (const b of fl.blocks) {
            if (b) delete b.position
          }
          warnings.push('Inserted pre-amp HX2_EQParametricMono for Peter Green out-of-phase voicing.')
        }
      }
    }

// [hx-gain-staging-v5-7c-s1]
    // 4B-7c: Multi-Drive Stacking Guard & GSG100 Internal+External Gain Cascade Guard
    const userExplicitStackedDrives =
      /\b(?:stack(?:ed|ing)?\s+(?:drives?|overdrives?|fuzz(?:es)?|distortions?)|wall\s+of\s+(?:fuzz|gain|sound)|doom|sludge|stoner|shoegaze\s+fuzz|double\s+fuzz|both\s+(?:drives?|pedals?)\s+(?:cranked|high|max))\b/i.test(
        userIntentText
      )
    const firstAmpIdxForStack = fl.blocks.findIndex(
      (b) => b && b.enabled !== false && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
    )
    const preAmpSliceEnd = firstAmpIdxForStack >= 0 ? firstAmpIdxForStack : fl.blocks.length
    const activePreAmpDrives = fl.blocks
      .slice(0, preAmpSliceEnd)
      .filter((b) => b && b.enabled !== false && getModel(b.modelId)?.category === 'distortion')

    if (!userExplicitStackedDrives && !userExplicitPedalGain && activePreAmpDrives.length >= 2) {
      const highGainPreDrives = activePreAmpDrives.filter((dBlk) => {
        const dEntry = getModel(dBlk.modelId)
        if (!dEntry || !dBlk.params) return false
        const dp = dBlk.params as Record<string, unknown>
        for (const gKey of ['Gain', 'Drive', 'Distortion', 'Sustain', 'Fuzz']) {
          if (gKey in dEntry.params && dp[gKey] !== undefined) {
            const n = toNormKnob(dp[gKey])
            if (n !== undefined && n > 0.45) return true
          }
        }
        return false
      })
      if (highGainPreDrives.length >= 2) {
        const upstreamDrive = highGainPreDrives[0]
        const uEntry = getModel(upstreamDrive.modelId)
        if (uEntry) {
          const up: Record<string, number | boolean | string> = { ...(upstreamDrive.params ?? {}) }
          let stagedUpstream = false
          for (const gKey of ['Gain', 'Drive', 'Distortion', 'Sustain']) {
            if (gKey in uEntry.params && up[gKey] !== undefined) {
              const n = toNormKnob(up[gKey])
              if (n !== undefined && n > 0.3) {
                up[gKey] = 0.2
                stagedUpstream = true
              }
            }
          }
          if (stagedUpstream) {
            for (const lKey of ['Level', 'Output']) {
              if (!(lKey in uEntry.params)) continue
              const normLvl = up[lKey] !== undefined ? toNormKnob(up[lKey]) : undefined
              if (normLvl === undefined || normLvl < 0.65) up[lKey] = 0.75
            }
            upstreamDrive.params = up
            warnings.push(
              `Staged upstream stacked drive "${upstreamDrive.modelId}" as a clean boost (Gain=0.20, Level>=0.75) ahead of "${highGainPreDrives[1].modelId}" to prevent square-wave gain mush.`
            )
          }
        }
      }
    }

    // GSG100 internal+external cascade guard: FETBoost (+7-9 dB) + ODSwitch + external OD all hot simultaneously
    if (!userExplicitStackedDrives && firstAmpIdxForStack >= 0 && activePreAmpDrives.length >= 1) {
      const targetAmp = fl.blocks[firstAmpIdxForStack]
      if (targetAmp && classifyAmpGainTopology(targetAmp.modelId, targetAmp.params) === 'cascaded_boutique') {
        const gp: Record<string, number | boolean | string> = { ...(targetAmp.params ?? {}) }
        const fetOn = gp.FETBoost === true || gp.FETBoost === 1
        const odOn = gp.ODSwitch === true || gp.ODSwitch === 1
        if (fetOn && odOn) {
          let trimmedCascade = false
          for (const dBlk of activePreAmpDrives) {
            const dEntry = getModel(dBlk.modelId)
            if (!dEntry) continue
            const dp: Record<string, number | boolean | string> = { ...(dBlk.params ?? {}) }
            for (const gKey of ['Gain', 'Drive']) {
              if (gKey in dEntry.params && dp[gKey] !== undefined && !userExplicitPedalGain) {
                const n = toNormKnob(dp[gKey])
                if (n !== undefined && n > 0.3) {
                  dp[gKey] = 0.2
                  trimmedCascade = true
                }
              }
            }
            dBlk.params = dp
          }
          const odDrv = gp.ODDrive !== undefined ? toNormKnob(gp.ODDrive) : undefined
          if (odDrv !== undefined && odDrv > 0.6) {
            gp.ODDrive = 0.55
            targetAmp.params = gp
            trimmedCascade = true
          }
          if (trimmedCascade) {
            warnings.push(
              `Balanced "${targetAmp.modelId}" multi-stage cascade (FETBoost + ODSwitch + external overdrive) by clean-staging the pre-amp pedal and capping ODDrive<=0.55.`
            )
          }
        }
      }
    }

// [hx-io-merge-gain-staging-v5-7c-3]
    // 4B-7d: Official v1.5 Merge Parallel-Summing & Full-Chain Signed-dB Headroom Guard
    if (!userExplicitPositiveGain && spec.topology !== 'wdw') {
      const dbLevelHolders: Array<{ label: string; params: Record<string, number | boolean | string>; key: string; db: number }> = []
      let netChainDb = 0
      const outGainFinal = readOutGain(fl.outputParams as Record<string, unknown> | undefined) ?? 0
      netChainDb += outGainFinal

      const headroomCats = new Set(['amp', 'cab', 'eq', 'dynamics', 'modulation', 'delay', 'reverb', 'join', 'routing'])
      for (const blk of fl.blocks) {
        if (!blk || blk.enabled === false || typeof blk.modelId !== 'string' || !blk.params) continue
        if (blk.path === 1) continue
        const normId = normalizeRoutingModelAlias(blk.modelId)
        const bp = blk.params as Record<string, number | boolean | string>

        // Merge (P35_AppDSPJoin) parallel-path summing guard
        if (blk.type === 'join' || normId === 'P35_AppDSPJoin') {
          const aLvl = typeof bp['A Level'] === 'number' ? bp['A Level'] : 0
          const bLvl = typeof bp['B Level'] === 'number' ? bp['B Level'] : 0
          const mLvl = typeof bp.Level === 'number' && Number.isFinite(bp.Level) ? bp.Level : 0
          if (mLvl > 0 && aLvl >= -1 && bLvl >= -1) {
            bp.Level = 0
            warnings.push(
              `Clamped P35_AppDSPJoin master Level (+${mLvl} dB -> 0 dB) because parallel summing already increases output level when A/B Levels are near 0 dB.`
            )
          } else {
            netChainDb += mLvl
            if (mLvl > 0.5) {
              dbLevelHolders.push({ label: 'P35_AppDSPJoin', params: bp, key: 'Level', db: mLvl })
            } else if (mLvl === 0 && aLvl >= 0 && bLvl >= 0 && fl.blocks.some((b) => b && b.path === 1 && b.enabled !== false)) {
              warnings.push(
                `Note: Path ${flowIdx + 1} merges two active parallel paths at 0/0 dB — overall summed level rises slightly; trim Merge Level (-1.5 to -3 dB) if hot.`
              )
            }
          }
          continue
        }

        const mEntry = getModel(blk.modelId)
        const cat = String(mEntry?.category ?? blk.type ?? '').toLowerCase()
        if (!headroomCats.has(cat)) continue
        const lvlDef = mEntry?.params?.Level
        const lvlMin = lvlDef?.min ?? lvlDef?.observedMin
        if (typeof bp.Level === 'number' && Number.isFinite(bp.Level) && typeof lvlMin === 'number' && lvlMin < 0) {
          netChainDb += bp.Level
          if (bp.Level > 0.5 && cat !== 'amp') {
            dbLevelHolders.push({ label: blk.modelId, params: bp, key: 'Level', db: bp.Level })
          }
        }
      }

      if (netChainDb > 4.0 && dbLevelHolders.length > 0) {
        let excess = netChainDb - 2.0
        for (const h of dbLevelHolders) {
          if (excess <= 0) break
          const cut = Math.min(h.db, excess)
          h.params[h.key] = Number((h.db - cut).toFixed(2))
          excess -= cut
        }
        warnings.push(
          `Trimmed cumulative signed-dB chain boosts (was +${Number(netChainDb.toFixed(1))} dB) to prevent DAW output clipping.`
        )
      } else if (netChainDb < -12.0) {
        warnings.push(
          `Notice: Cumulative Path ${flowIdx + 1}A signed-dB trims total ${Number(netChainDb.toFixed(1))} dB (very quiet); consider raising Amp ChVol/Level or Output gain toward 0 dB unity.`
        )
      }
    }

// [hx-v14-fx-and-e2e-v5-7c-s2]
// [hx-golden-audit-fixes-v5-7f]
    // 4C-XOver: Auto-merge unmerged P35_AppDSPSplitXOver when Path B has no cab (prevents un-cabbed Path B amp buzz)
    const allowUnmergedSplitGen =
      /\b(?:1[-\s]*into[-\s]*2|separate\s+(?:stereo\s+)?outputs?|dual\s+outputs?|unmerged|24[-\s]*block|48[-\s]*block)\b/i.test(
        userIntentText
      )
    const xoverSplitIdx = fl.blocks.findIndex(
      (b) => b && b.enabled !== false && normalizeRoutingModelAlias(b.modelId) === 'P35_AppDSPSplitXOver'
    )
    const flowHasAnyJoinGen = fl.blocks.some(
      (b) => b && (b.type === 'join' || normalizeRoutingModelAlias(b.modelId) === 'P35_AppDSPJoin')
    )
    const path1BridgesOut =
      typeof fl.path1OutputModelId === 'string' &&
      /^P35_OutputPath2/i.test(normalizeRoutingModelAlias(fl.path1OutputModelId))

    if (
      xoverSplitIdx >= 0 &&
      !flowHasAnyJoinGen &&
      spec.topology !== 'wdw' &&
      !allowUnmergedSplitGen &&
      !path1BridgesOut
    ) {
      const p1HasCab = fl.blocks.some(
        (b) => b && b.path === 1 && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')
      )
      const p0CabIdxAfterSplit = fl.blocks.findIndex(
        (b, idx) =>
          idx > xoverSplitIdx &&
          b &&
          (b.path ?? 0) === 0 &&
          (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')
      )
      if (!p1HasCab && p0CabIdxAfterSplit > xoverSplitIdx && fl.blocks.length < 12) {
        const beforeSplit = fl.blocks.slice(0, xoverSplitIdx)
        const splitBlk = fl.blocks[xoverSplitIdx]
        const p0PreJoin: HighLevelPresetSpec['flows'][number]['blocks'] = []
        const p1Span: HighLevelPresetSpec['flows'][number]['blocks'] = []
        const p0AfterCab: HighLevelPresetSpec['flows'][number]['blocks'] = []
        for (let i = xoverSplitIdx + 1; i < fl.blocks.length; i++) {
          const b = fl.blocks[i]
          if (!b) continue
          if (b.path === 1) {
            p1Span.push(b)
          } else if (i < p0CabIdxAfterSplit) {
            p0PreJoin.push(b)
          } else {
            p0AfterCab.push(b)
          }
        }

        const wantsPathBDriveGen =
          /\b(?:path\s*(?:1)?b|highs?|high[-\s]*freq(?:uenc(?:y|ies))?|top\s*end)\b[^.\n]{0,45}\b(?:overdrive|drive|distortion|fuzz|grit|dirty)\b|\b(?:overdrive|drive|distortion|fuzz)\b[^.\n]{0,35}\bon\s+path\s*(?:1)?b\b/i.test(
            userIntentText
          )
        const p1HasDrive = p1Span.some(
          (b) => b && b.enabled !== false && getModel(b.modelId)?.category === 'distortion'
        )
        if (wantsPathBDriveGen && !p1HasDrive && fl.blocks.length < 11) {
          const candidateDrives = flowHasBassGear
            ? ['HD2_DistObsidian7000Mono', 'HD2_DistObsidian7000', 'HD2_DistZeroAmpBassDIMono', 'HD2_DistScream808Mono']
            : ['HD2_DistScream808Mono', 'HD2_DistMinotaurMono']
          const odId = candidateDrives.find((id) => Boolean(getModel(id)))
          if (odId) {
            const odSchema = getModel(odId)?.params ?? {}
            const odParams: Record<string, number | boolean | string> = {}
            if ('Blend' in odSchema) {
              odParams.Blend = 0.75
              if ('Drive' in odSchema) odParams.Drive = 0.55
              if ('Distortion' in odSchema) odParams.Distortion = true
            } else {
              if ('Gain' in odSchema) odParams.Gain = 0.55
              if ('Drive' in odSchema) odParams.Drive = 0.55
              if ('Tone' in odSchema) odParams.Tone = 0.55
            }
            if ('Level' in odSchema) odParams.Level = 0.68
            p1Span.unshift({
              modelId: odId,
              type: 'fx',
              enabled: true,
              path: 1,
              params: odParams,
            })
            warnings.push(`Added "${odId}" to crossover Path ${flowIdx + 1}B to fulfill requested high-band overdrive.`)
          }
        }

        const joinBlk: HighLevelPresetSpec['flows'][number]['blocks'][number] = {
          modelId: 'P35_AppDSPJoin',
          type: 'join',
          enabled: true,
          path: 0,
          params: { 'A Level': 0, 'B Level': 0, 'A Pan': 0.5, 'B Pan': 0.5, 'B Polarity': false, Level: 0 },
        }
        fl.blocks = [...beforeSplit, splitBlk, ...p0PreJoin, ...p1Span, joinBlk, ...p0AfterCab]
        for (const b of fl.blocks) {
          if (b) delete b.position
        }
        if (fl.path1OutputModelId === 'C63_OutputHost') {
          delete fl.path1OutputModelId
          delete fl.path1OutputParams
        }
        warnings.push(
          `Inserted P35_AppDSPJoin (Merge) after unmerged P35_AppDSPSplitXOver so Path ${flowIdx + 1}B rejoins Path ${flowIdx + 1}A ahead of the shared speaker Cab.`
        )
      }
    }

    // 4C-ReverbFidelity: Honor explicit "Dynamic Hall" or missing "plate reverb" requests
    const negatesReverbGen =
      /\b(?:no|without|zero|skip|omit|remove)\s+(?:a\s+|any\s+|plate\s+|hall\s+|spring\s+|dynamic\s+hall\s+)?reverb\b|\bdry\s+only\b/i.test(
        userIntentText
      )
    if (!negatesReverbGen && flowIdx === spec.flows.length - 1) {
      const wantsDynHallGen = /\bdynamic\s+hall\b/i.test(userIntentText) && !/\bganymede\b/i.test(userIntentText)
      const dynHallModel = getModel('VIC_ReverbRotatingStereo')
      if (wantsDynHallGen && dynHallModel) {
        const hasDynHall = fl.blocks.some((b) => b && /VIC_ReverbRotating/i.test(b.modelId))
        if (!hasDynHall) {
          const wrongHall = fl.blocks.find(
            (b) => b && b.enabled !== false && /Reverb(?:Ganymede|Hall)/i.test(b.modelId)
          )
          if (wrongHall) {
            const prevRev = wrongHall.modelId
            wrongHall.modelId = 'VIC_ReverbRotatingStereo'
            wrongHall.type = 'fx'
            const dp: Record<string, number | boolean | string> = {}
            if ('Decay' in dynHallModel.params) dp.Decay = 2.6
            if ('Predelay' in dynHallModel.params) dp.Predelay = 0.03
            if ('LowCut' in dynHallModel.params) dp.LowCut = 160
            if ('Mix' in dynHallModel.params) dp.Mix = 0.28
            if ('Level' in dynHallModel.params) dp.Level = 0
            wrongHall.params = dp
            warnings.push(`Swapped "${prevRev}" -> "VIC_ReverbRotatingStereo" (Dynamic Hall) to match explicit request.`)
          }
        }
      }

      const presetHasAnyReverb = spec.flows.some((f) =>
        f.blocks.some((b) => b && b.enabled !== false && getModel(b.modelId)?.category === 'reverb')
      )
      const plateModel = getModel('VIC_DynPlateStereo')
      if (
        /\bplate\s+reverb\b/i.test(userIntentText) &&
        !presetHasAnyReverb &&
        plateModel &&
        fl.blocks.length < 12 &&
        !fl.blocks.some((b) => b && (b.type === 'split' || b.path === 1))
      ) {
        const isSubtlePlate = /\b(?:subtle|light|touch\s+of|hint\s+of)\s+plate\b/i.test(userIntentText)
        const pp: Record<string, number | boolean | string> = {}
        if ('Decay' in plateModel.params) pp.Decay = isSubtlePlate ? 1.5 : 1.9
        if ('Predelay' in plateModel.params) pp.Predelay = 0.02
        if ('LowCut' in plateModel.params) pp.LowCut = 160
        if ('Mix' in plateModel.params) pp.Mix = isSubtlePlate ? 0.18 : 0.25
        if ('Level' in plateModel.params) pp.Level = 0
        let lastCabIdx = -1
        fl.blocks.forEach((b, idx) => {
          if (b && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')) lastCabIdx = idx
        })
        const insertAt = lastCabIdx >= 0 ? lastCabIdx + 1 : fl.blocks.length
        fl.blocks.splice(insertAt, 0, {
          modelId: 'VIC_DynPlateStereo',
          type: 'fx',
          enabled: true,
          path: 0,
          params: pp,
        })
        for (const b of fl.blocks) {
          if (b) delete b.position
        }
        warnings.push(
          `Added post-cab "VIC_DynPlateStereo" (${isSubtlePlate ? 'subtle ' : ''}Mix=${pp.Mix}, Decay=${pp.Decay}s) to fulfill requested plate reverb.`
        )
      }
    }

    // 4D-0: Legacy Reverse Delay Time=0 safety guard (0.0 ms can mute audio on pre-1.3.1 builds)
    for (const blk of fl.blocks) {
      if (!blk || blk.enabled === false || typeof blk.modelId !== 'string' || !blk.params) continue
      if (/DL4Reverse|Legacy.*Reverse/i.test(blk.modelId)) {
        const dp = blk.params as Record<string, number | boolean | string>
        if (typeof dp.Time === 'number' && dp.Time <= 0) {
          dp.Time = 0.35
          warnings.push(`Raised "${blk.modelId}" Time from 0.0 ms to 350 ms to avoid silent reverse-buffer mute.`)
        }
      }
    }

    // 4D-1: Cap runaway delay self-oscillation using per-model safe ceiling (CosmosEcho <= 0.48, others <= 0.85)
    if (!allowDelayOsc) {
      for (const blk of fl.blocks) {
        if (!blk || typeof blk.modelId !== 'string' || !blk.params) continue
        const dlyEntry = getModel(blk.modelId)
        if (!dlyEntry || dlyEntry.category !== 'delay') continue
        const fbCeiling = getSafeDelayFeedbackCeiling(blk.modelId)
        const triggerLimit = fbCeiling < 0.85 ? fbCeiling : 0.88
        const dp = blk.params as Record<string, number | boolean | string>
        for (const fbKey of ['Feedback', 'FeedbackA', 'FeedbackB', 'LFeedback', 'RFeedback']) {
          if (!(fbKey in dlyEntry.params) || !(fbKey in dp)) continue
          const normFb = toNormKnob(dp[fbKey])
          if (normFb !== undefined && normFb > triggerLimit) {
            dp[fbKey] = fbCeiling
            warnings.push(
              `Capped "${blk.modelId}" ${fbKey} to ${fbCeiling} to prevent runaway self-oscillation (specify "self-oscillating / 100% feedback" to override).`
            )
          }
        }
      }
    }

    // 4D-2: Parallel Split..Join dry-DI guitar comb-filter & parallel wet-loop kill-dry hygiene
    if (spec.topology !== 'wdw') {
      const isSplitBlk = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]) =>
        Boolean(b) &&
        (b.type === 'split' ||
          normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
      const isJoinBlk = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]) =>
        Boolean(b) &&
        (b.type === 'join' ||
          normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')

      let idx = 0
      while (idx < fl.blocks.length) {
        if (!isSplitBlk(fl.blocks[idx])) {
          idx++
          continue
        }
        const sIdx = idx
        let jIdx = -1
        for (let k = sIdx + 1; k < fl.blocks.length; k++) {
          if (isSplitBlk(fl.blocks[k])) break
          if (isJoinBlk(fl.blocks[k])) {
            jIdx = k
            break
          }
        }
        if (jIdx < 0) break

        const spanBlocks = fl.blocks.slice(sIdx + 1, jIdx)
        const spanP0 = spanBlocks.filter((b) => (b.path ?? 0) === 0)
        const spanP1 = spanBlocks.filter((b) => b.path === 1)
        const spanP0HasAmp = spanP0.some(
          (b) => b.type === 'amp' || getModel(b.modelId)?.category === 'amp'
        )
        const spanP0HasCab = spanP0.some(
          (b) => b.type === 'cab' || getModel(b.modelId)?.category === 'cab'
        )
        const flowHasBassAmp = fl.blocks.some((b) => isBassAmpModel(b.modelId))

        const isXOverSplit =
          normalizeRoutingModelAlias(String(fl.blocks[sIdx]?.modelId ?? '')) ===
            'P35_AppDSPSplitXOver' ||
          /\b(?:crossover\s*split|P35_AppDSPSplitXOver)\b/i.test(userIntentText)
        const isFullGuitarAmpInSpan = (
          b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined
        ) =>
          Boolean(b) &&
          !/^HD2_Preamp/i.test(String(b?.modelId ?? '')) &&
          (b!.type === 'amp' || getModel(b!.modelId)?.category === 'amp')
        const isCabInBiAmpSpan = (
          b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined
        ) => Boolean(b) && (b!.type === 'cab' || getModel(b!.modelId)?.category === 'cab')
        const wantsDualParallelAmps =
          /\b(?:second|two|dual|both|parallel)\s+(?:[\w-]+\s+){0,3}amps?\b|\bpath\s*1a\b[\s\S]{0,160}\bamp\b[\s\S]{0,160}\bpath\s*1b\b[\s\S]{0,160}\bamp\b/i.test(
            userIntentText
          )
        if (
          (isXOverSplit || (wantsDualParallelAmps && (!wantsParallelClean || spanP1.length > 0))) &&
          instrumentRole === 'guitar' &&
          !flowHasBassAmp &&
          !wantsRawDi &&
          fl.blocks.length <= 11
        ) {
          let curSIdx = sIdx
          let p0FullAmp = spanP0.find(isFullGuitarAmpInSpan)
          let p1FullAmp = spanP1.find(isFullGuitarAmpInSpan)
          if (!p0FullAmp && !p1FullAmp) {
            const preAmpGlobalIdx = fl.blocks.slice(0, curSIdx).findIndex(isFullGuitarAmpInSpan)
            if (preAmpGlobalIdx >= 0) {
              const [movedPreAmp] = fl.blocks.splice(preAmpGlobalIdx, 1)
              curSIdx -= 1
              jIdx -= 1
              const insertedP0 = { ...movedPreAmp, type: 'amp' as const, path: 0 as const }
              delete insertedP0.position
              fl.blocks.splice(curSIdx + 1, 0, insertedP0)
              jIdx += 1
              p0FullAmp = insertedP0
            }
          }
          if (Boolean(p0FullAmp) !== Boolean(p1FullAmp)) {
            let firstSpanCab: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined
            for (let k = jIdx - 1; k > curSIdx; k--) {
              if (isCabInBiAmpSpan(fl.blocks[k])) {
                if (!firstSpanCab) firstSpanCab = fl.blocks[k]
                fl.blocks.splice(k, 1)
                jIdx -= 1
              }
            }
            if (firstSpanCab) {
              const hasPostJoinCab = fl.blocks.slice(jIdx + 1).some(isCabInBiAmpSpan)
              if (!hasPostJoinCab) {
                const movedCab = { ...firstSpanCab, type: 'cab' as const, path: 0 as const }
                delete movedCab.position
                fl.blocks.splice(jIdx + 1, 0, movedCab)
              }
            }
            const missingPath: 0 | 1 = p0FullAmp ? 1 : 0
            for (let k = jIdx - 1; k > curSIdx; k--) {
              const kb = fl.blocks[k]
              if (
                kb &&
                (kb.path ?? 0) === missingPath &&
                /^HD2_Preamp/i.test(String(kb.modelId ?? ''))
              ) {
                fl.blocks.splice(k, 1)
                jIdx -= 1
              }
            }
            const sourceAmp = (p0FullAmp ?? p1FullAmp)!
            let addedModelId = sourceAmp.modelId
            let addedParams: Record<string, number | boolean | string> | undefined = sourceAmp.params
              ? { ...sourceAmp.params }
              : undefined
            if (
              missingPath === 1 &&
              /\bfawn\s+bright\b/i.test(userIntentText) &&
              sourceAmp.modelId !== 'HD2_AmpA30FawnBrt' &&
              getModel('HD2_AmpA30FawnBrt')
            ) {
              addedModelId = 'HD2_AmpA30FawnBrt'
              addedParams = { Drive: 0.65, Cut: 0.55, Treble: 0.65, Presence: 0.65 }
            } else if (addedModelId === 'Agoura_AmpEssexTB30CC') {
              const p = { ...(addedParams ?? {}) }
              if (missingPath === 1 && (/\btop\s*boost\b/i.test(userIntentText) || p.Channel === 0)) {
                p.Channel = 1
                p.BrtDrv = 0.45
                p.NrmDrv = 0
              } else if (missingPath === 0 && isXOverSplit) {
                p.Channel = 0
                p.NrmDrv = 0.45
                p.BrtDrv = 0.1
              }
              addedParams = p
            }
            const addedAmp: HighLevelPresetSpec['flows'][number]['blocks'][number] = {
              ...sourceAmp,
              modelId: addedModelId,
              type: 'amp',
              enabled: true,
              path: missingPath,
              params: addedParams && Object.keys(addedParams).length > 0 ? addedParams : undefined,
            }
            delete addedAmp.position
            fl.blocks.splice(jIdx, 0, addedAmp)
            for (const b of fl.blocks) {
              if (b) delete b.position
            }
            if (isXOverSplit) {
              const splitBlk = fl.blocks[curSIdx]
              const xoverPref = parseRequestedWdwSplitPreference(userIntentText)
              if (splitBlk) {
                const sp = { ...(splitBlk.params ?? {}) }
                if (typeof xoverPref.flow0SplitParams?.Frequency === 'number' && sp.Frequency === undefined) {
                  sp.Frequency = xoverPref.flow0SplitParams.Frequency
                }
                if (
                  xoverPref.flow0SplitParams?.Reverse === true &&
                  !/\breverse\s*[:=]?\s*(?:off|false)\b/i.test(userIntentText) &&
                  sp.Reverse !== true
                ) {
                  sp.Reverse = true
                  warnings.push(
                    'Set Reverse: true on P35_AppDSPSplitXOver so lows route to Path 1A and highs route to Path 1B.'
                  )
                }
                if (Object.keys(sp).length > 0) splitBlk.params = sp
              }
            }
            warnings.push(
              isXOverSplit
                ? `Preserved P35_AppDSPSplitXOver bi-amp span by cloning "${addedModelId}" onto Path 1${missingPath === 0 ? 'A' : 'B'} with shared post-join cab.`
                : `Completed parallel dual-amp Split..Join span by adding "${addedModelId}" onto Path 1${missingPath === 0 ? 'A' : 'B'}.`
            )
            idx = jIdx + 2
            continue
          }
        }
        if (
          spanP1.length === 0 &&
          spanP0HasAmp &&
          instrumentRole === 'guitar' &&
          !flowHasBassAmp &&
          !wantsRawDi
        ) {
          if (isXOverSplit && fl.blocks.length <= 10) {
            const p0Amp = spanP0.find(
              (b) => b.type === 'amp' || getModel(b.modelId)?.category === 'amp'
            )
            if (p0Amp) {
              const p0CabIdxInSpan = spanP0.findIndex(
                (b) => b.type === 'cab' || getModel(b.modelId)?.category === 'cab'
              )
              if (p0CabIdxInSpan >= 0) {
                const cabToMove = spanP0[p0CabIdxInSpan]
                const globalCabIdx = fl.blocks.indexOf(cabToMove)
                if (globalCabIdx >= 0 && globalCabIdx < jIdx) {
                  fl.blocks.splice(globalCabIdx, 1)
                  jIdx -= 1
                  const hasPostJoinCab = fl.blocks
                    .slice(jIdx + 1)
                    .some((b) => b.type === 'cab' || getModel(b.modelId)?.category === 'cab')
                  if (!hasPostJoinCab) {
                    const movedCab = { ...cabToMove, path: 0 as const }
                    delete movedCab.position
                    fl.blocks.splice(jIdx + 1, 0, movedCab)
                  }
                }
              }
              const clonedParams: Record<string, number | boolean | string> = p0Amp.params
                ? { ...p0Amp.params }
                : {}
              if (
                p0Amp.modelId === 'Agoura_AmpEssexTB30CC' &&
                (/\btop\s*boost\b/i.test(userIntentText) || clonedParams.Channel === 0)
              ) {
                clonedParams.Channel = 1
                clonedParams.BrtDrv = 0.45
                clonedParams.NrmDrv = 0
              }
              const clonedAmp: HighLevelPresetSpec['flows'][number]['blocks'][number] = {
                ...p0Amp,
                path: 1,
                params: Object.keys(clonedParams).length > 0 ? clonedParams : undefined,
              }
              delete clonedAmp.position
              fl.blocks.splice(jIdx, 0, clonedAmp)
              for (const b of fl.blocks) {
                if (b) delete b.position
              }
              warnings.push(
                `Preserved P35_AppDSPSplitXOver bi-amp span by cloning "${p0Amp.modelId}" onto Path 1B with shared post-join cab.`
              )
              idx = jIdx + 2
              continue
            }
          }
          if (wantsParallelClean && fl.blocks.length <= 10) {
            const cleanAdditions: HighLevelPresetSpec['flows'][number]['blocks'] = [
              { modelId: 'Agoura_AmpUSDoubleBlack', type: 'amp', path: 1, enabled: true },
              ...(spanP0HasCab && fl.blocks.length <= 10
                ? [
                    {
                      modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan',
                      type: 'cab' as const,
                      path: 1 as const,
                      enabled: true,
                    },
                  ]
                : []),
            ]
            fl.blocks.splice(jIdx, 0, ...cleanAdditions)
            warnings.push(
              'Populated empty parallel Path B with clean guitar amp "Agoura_AmpUSDoubleBlack" to prevent raw un-cabbed DI comb filtering against Path A.'
            )
            idx = jIdx + cleanAdditions.length + 1
            continue
          } else {
            fl.blocks.splice(jIdx, 1)
            fl.blocks.splice(sIdx, 1)
            warnings.push(
              'Removed degenerate Split/Merge wrapper with an empty parallel Path B around the guitar amp to prevent raw-DI phase comb cancellation.'
            )
            idx = sIdx
            continue
          }
        }

        const totalSplitsOnFlow = fl.blocks.filter(isSplitBlk).length
        const isPureWetPathB =
          spanP1.length > 0 &&
          spanP1.every((b) => {
            const cat = getModel(b.modelId)?.category
            return cat === 'delay' || cat === 'reverb' || cat === 'modulation'
          })
        const splitModelNorm = normalizeRoutingModelAlias(String(fl.blocks[sIdx]?.modelId ?? ''))
        const applyWetBranchKillDry = (
          wetBlocks: HighLevelPresetSpec['flows'][number]['blocks'],
          joinBlk: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined
        ) => {
          const joinParams = (joinBlk?.params ?? {}) as Record<string, unknown>
          const hasAttenuatedJoinB = typeof joinParams['B Level'] === 'number' && joinParams['B Level'] < 0
          for (const wb of wetBlocks) {
            const wm = getModel(wb.modelId)
            if (!wm) continue
            const wp: Record<string, number | boolean | string> = { ...(wb.params ?? {}) }
            let changedWet = false
            if ('Mix' in wm.params) {
              const curMix = wp.Mix !== undefined ? toNormKnob(wp.Mix) : undefined
              if (curMix === undefined || curMix < 0.99) {
                wp.Mix = 1.0
                changedWet = true
              }
            }
            if ('DryThru' in wm.params && wp.DryThru !== false) {
              wp.DryThru = false
              changedWet = true
            }
            if (changedWet) {
              if ('Level' in wm.params && wp.Level === undefined && !hasAttenuatedJoinB) wp.Level = -3
              wb.params = wp
              warnings.push(
                `Enforced Mix=1.0 (100% kill-dry) on parallel Path B "${wb.modelId}" so dry signal does not double against Path A.`
              )
            }
          }
        }

        if (
          totalSplitsOnFlow === 1 &&
          !isXOverSplit &&
          splitModelNorm !== 'P35_AppDSPSplitDyn' &&
          !wantsDualParallelAmps &&
          !wantsParallelClean &&
          !wantsRawDi &&
          spanP0HasAmp &&
          spanP0HasCab &&
          isPureWetPathB
        ) {
          let lastCoreIdxInP0 = -1
          for (let i = 0; i < spanP0.length; i++) {
            const c = String(getModel(spanP0[i].modelId)?.category ?? spanP0[i].type ?? '').toLowerCase()
            if (c !== 'delay' && c !== 'reverb' && c !== 'modulation') lastCoreIdxInP0 = i
          }
          if (lastCoreIdxInP0 >= 0) {
            const coreToHoist = spanP0.slice(0, lastCoreIdxInP0 + 1).map((b) => {
              const nb = { ...b, path: 0 as const }
              delete nb.position
              return nb
            })
            const remainingP0 = spanP0.slice(lastCoreIdxInP0 + 1).map((b) => {
              const nb = { ...b, path: 0 as const }
              delete nb.position
              return nb
            })
            const upgradedP1 = spanP1.map((b) => {
              let mid = b.modelId
              if (mid.endsWith('Mono') && getModel(mid.slice(0, -4) + 'Stereo')) {
                mid = mid.slice(0, -4) + 'Stereo'
              }
              const nb = { ...b, modelId: mid, path: 1 as const }
              delete nb.position
              return nb
            })
            const splitNode = { ...fl.blocks[sIdx], path: 0 as const }
            delete splitNode.position
            const joinNode = { ...fl.blocks[jIdx], path: 0 as const }
            delete joinNode.position
            fl.blocks = [
              ...fl.blocks.slice(0, sIdx),
              ...coreToHoist,
              splitNode,
              ...remainingP0,
              ...upgradedP1,
              joinNode,
              ...fl.blocks.slice(jIdx + 1),
            ]
            for (const b of fl.blocks) {
              if (b) delete b.position
            }
            warnings.push(
              'Relocated parallel Split after Amp+Cab so Path B stereo modulation/delay/reverb processes amped/cabbed tone instead of raw DI.'
            )
            if (remainingP0.length === 0 && !wantsPartialParallelMix) {
              applyWetBranchKillDry(upgradedP1, joinNode)
            }
            const newJIdx = fl.blocks.indexOf(joinNode)
            idx = (newJIdx >= 0 ? newJIdx : jIdx) + 1
            continue
          }
        }

        if (spanP0.length === 0 && isPureWetPathB && !wantsPartialParallelMix) {
          applyWetBranchKillDry(spanP1, fl.blocks[jIdx])
        }

        idx = jIdx + 1
      }
    }
  })

  // 4D-3: Center unrequested hard-panned single-bus master C63_OutputHost (e.g. flow[1] outputParams.pan=1 on serial Path 1 -> Path 2)
  const userExplicitlyRequestsOutputPan =
    /\b(?:hard[-\s]*(?:left|right)|pan(?:ned)?\s+(?:output|host|path|bus|left|right)|l\/r\s+output|dual\s+output)\b/i.test(
      userIntentText
    )
  if (spec.topology !== 'wdw' && !userExplicitlyRequestsOutputPan) {
    const isSerialTwoFlow =
      spec.flows.length === 2 &&
      !spec.flows[0].path1OutputModelId &&
      !spec.flows[1].path1OutputModelId &&
      normalizeRoutingModelAlias(spec.flows[0].outputModelId ?? '') === 'P35_OutputPath2A'
    const singleHostFlow =
      spec.flows.length === 1 && !spec.flows[0].path1OutputModelId
        ? spec.flows[0]
        : isSerialTwoFlow
          ? spec.flows[1]
          : undefined
    if (
      singleHostFlow?.outputParams &&
      typeof singleHostFlow.outputParams.pan === 'number' &&
      Math.abs(singleHostFlow.outputParams.pan - 0.5) >= 0.45
    ) {
      singleHostFlow.outputParams = { ...singleHostFlow.outputParams, pan: 0.5 }
      warnings.push(
        'Centered master C63_OutputHost pan to 0.5 (was hard-panned on a single stereo output bus without an explicit output-pan request).'
      )
    }
  }

  // 4D-4: Deduplicate identical back-to-back Delay blocks across a serial Path 1 -> Path 2 bridge when Reverb is missing
  if (spec.topology !== 'wdw' && spec.flows.length === 2) {
    const [f0, f1] = spec.flows
    const f0Blocks = f0.blocks ?? []
    const f1Blocks = f1.blocks ?? []
    const f0BridgesSerial =
      !f0.path1OutputModelId &&
      (normalizeRoutingModelAlias(f0.outputModelId ?? '') === 'P35_OutputPath2A' ||
        (!f0.outputModelId &&
          (!f1.inputModelId || normalizeRoutingModelAlias(f1.inputModelId) === 'C63_InputNone')))
    const presetHasReverb = [...f0Blocks, ...f1Blocks].some(
      (b) => b && getModel(b.modelId)?.category === 'reverb'
    )
    const lastF0 = f0Blocks[f0Blocks.length - 1]
    const firstF1 = f1Blocks[0]
    if (
      f0BridgesSerial &&
      !presetHasReverb &&
      lastF0 &&
      firstF1 &&
      f1Blocks.length === 1 &&
      lastF0.modelId === firstF1.modelId &&
      getModel(lastF0.modelId)?.category === 'delay'
    ) {
      const prevModel = firstF1.modelId
      firstF1.modelId = 'VIC_DynPlateStereo'
      firstF1.type = 'fx'
      firstF1.path = 0
      firstF1.params = { Mix: 0.28, Decay: 1.8, LowCut: 120, HighCut: 6500, Trails: true }
      warnings.push(
        `Replaced duplicate cascaded "${prevModel}" on Path 2A with "VIC_DynPlateStereo" (deduplicated serial cross-flow delay into Delay -> Plate Reverb).`
      )
    }

    // 4D-4b: Remove disabled post-cab drives and duplicate cross-flow Reverbs across Path 1 -> Path 2 (Case 3)
    const f0HasAmpOrCab = f0Blocks.some((b) => {
      const c = String(getModel(b?.modelId ?? '')?.category ?? b?.type ?? '').toLowerCase()
      return c === 'amp' || c === 'cab'
    })
    const f1HasAmp = f1Blocks.some((b) => {
      const c = String(getModel(b?.modelId ?? '')?.category ?? b?.type ?? '').toLowerCase()
      return c === 'amp'
    })
    const f0HasActiveReverb = f0Blocks.some(
      (b) => b && b.enabled !== false && getModel(b.modelId)?.category === 'reverb'
    )
    const userWantsDualReverbs =
      /\b(?:two|dual|second|double|stacked)\s+(?:[\w-]+\s+)?reverbs?\b/i.test(userIntentText)
    if (
      f0BridgesSerial &&
      f0HasAmpOrCab &&
      !f1HasAmp &&
      f1Blocks.length > 0 &&
      f0Blocks.length + f1Blocks.length < 40
    ) {
      f1.blocks = f1Blocks.filter((b) => {
        if (!b || typeof b.modelId !== 'string') return false
        const cat = String(getModel(b.modelId)?.category ?? b.type ?? '').toLowerCase()
        if (b.enabled === false && cat === 'distortion') {
          warnings.push(`Removed bypassed post-cab drive "${b.modelId}" from Flow 1.`)
          return false
        }
        if (
          f0HasActiveReverb &&
          !userWantsDualReverbs &&
          cat === 'reverb' &&
          f0Blocks.some((x) => x && x.enabled !== false && x.modelId === b.modelId)
        ) {
          warnings.push(`Removed duplicate serial cross-flow Reverb "${b.modelId}" on Flow 1.`)
          return false
        }
        return true
      })
    }
  }

  // [hx-patch-stage1-routing-safety]
  // 4D-5a: Sanitize invalid flow input/output endpoint model IDs (e.g. Case 2 Cab placed in outputModelId)
  for (let fi = 0; fi < spec.flows.length; fi++) {
    const fl = spec.flows[fi]
    if (!fl) continue
    if (fl.outputModelId) {
      const normOut = normalizeRoutingModelAlias(String(fl.outputModelId))
      if (!/^(?:C63|P35)_Output/i.test(normOut)) {
        warnings.push(
          `Replaced invalid outputModelId "${fl.outputModelId}" on flows[${fi}] with "C63_OutputHost" (only C63_Output*/P35_Output* models are valid output endpoints).`
        )
        fl.outputModelId = 'C63_OutputHost'
      }
    }
    if (fl.path1OutputModelId) {
      const normP1Out = normalizeRoutingModelAlias(String(fl.path1OutputModelId))
      if (!/^(?:C63|P35)_Output/i.test(normP1Out)) {
        warnings.push(
          `Removed invalid path1OutputModelId "${fl.path1OutputModelId}" on flows[${fi}].`
        )
        delete fl.path1OutputModelId
      }
    }
    if (fl.inputModelId) {
      const normIn = normalizeRoutingModelAlias(String(fl.inputModelId))
      if (!/^(?:C63|P35)_Input/i.test(normIn)) {
        const fallbackIn = fi === 0 ? 'C63_InputHost' : 'C63_InputNone'
        warnings.push(
          `Replaced invalid inputModelId "${fl.inputModelId}" on flows[${fi}] with "${fallbackIn}".`
        )
        fl.inputModelId = fallbackIn
      }
    }
    if (fl.path1InputModelId) {
      const normP1In = normalizeRoutingModelAlias(String(fl.path1InputModelId))
      if (!/^(?:C63|P35)_Input/i.test(normP1In)) {
        warnings.push(
          `Removed invalid path1InputModelId "${fl.path1InputModelId}" on flows[${fi}].`
        )
        delete fl.path1InputModelId
      }
    }
  }

  // 4D-5b: Heal stranded or duplicate Flow-1 Cabs placed after stereo FX in serial Path 1 -> Path 2 rigs (Cases 5 & 6)
  if (spec.topology !== 'wdw' && spec.flows.length === 2) {
    const [f0, f1] = spec.flows
    const f0Blocks = f0?.blocks ?? []
    const f1Blocks = f1?.blocks ?? []
    const f0BridgesSerial =
      !f0?.path1OutputModelId &&
      (normalizeRoutingModelAlias(f0?.outputModelId ?? '') === 'P35_OutputPath2A' ||
        (!f0?.outputModelId &&
          (!f1?.inputModelId || normalizeRoutingModelAlias(f1.inputModelId) === 'C63_InputNone')))
    const isAmpBlk = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
      Boolean(b && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp'))
    const isCabBlk = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
      Boolean(b && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab'))
    const f0HasAmp = f0Blocks.some(isAmpBlk)
    const f0HasCab = f0Blocks.some(isCabBlk)
    const f1HasAmp = f1Blocks.some(isAmpBlk)
    const f1CabIdxs: number[] = []
    f1Blocks.forEach((b, idx) => {
      if (isCabBlk(b)) f1CabIdxs.push(idx)
    })

    if (f0BridgesSerial && !f1HasAmp && f1CabIdxs.length > 0) {
      const wantsSecondCabOnPath2 =
        /\b(?:second\s+cab|2nd\s+cab|cab\s+on\s+path\s*2)\b/i.test(userIntentText)
      if (f0HasCab && !wantsSecondCabOnPath2) {
        f1.blocks = f1Blocks.filter((_, idx) => !f1CabIdxs.includes(idx))
        warnings.push(
          'Removed duplicate trailing Cab on Flow 1 (Flow 0 already has an active Cab; prevents double-cabbing and mono collapse of post-cab stereo FX).'
        )
      } else if (f0HasAmp && !f0HasCab && f1CabIdxs.length === 1) {
        const [movedCab] = f1Blocks.splice(f1CabIdxs[0], 1)
        if (movedCab) {
          let lastAmpIdx = -1
          for (let i = 0; i < f0Blocks.length; i++) {
            if (isAmpBlk(f0Blocks[i])) lastAmpIdx = i
          }
          const cleanCab = { ...movedCab, path: 0 as const }
          delete cleanCab.position
          f0Blocks.splice(lastAmpIdx + 1, 0, cleanCab)
          for (const b of f0Blocks) {
            if (b) delete b.position
          }
          warnings.push(
            `Relocated stranded Flow-1 Cab "${movedCab.modelId}" onto Flow 0 immediately after the Amp (before stereo modulation/reverb).`
          )
        }
      }
    }
  }

  // 4D-5c: Strip empty unrequested Flow 1 (C63_InputNone + 0 blocks) to keep presets clean Single-Path (Cases 6 & 10)
  if (spec.topology !== 'wdw' && spec.flows.length === 2) {
    const [f0, f1] = spec.flows
    const f1Empty = !f1 || !Array.isArray(f1.blocks) || f1.blocks.length === 0
    const f1InputNone =
      !f1?.inputModelId || normalizeRoutingModelAlias(String(f1.inputModelId)) === 'C63_InputNone'
    const wantsEmptyPath2 = /\b(?:empty\s+path\s*2|blank\s+path\s*2)\b/i.test(userIntentText)
    if (f0 && f1Empty && f1InputNone && !wantsEmptyPath2) {
      spec.flows = [f0]
      if (normalizeRoutingModelAlias(String(f0.outputModelId ?? '')) === 'P35_OutputPath2A') {
        f0.outputModelId = 'C63_OutputHost'
      }
      warnings.push('Removed empty unused Flow 1 (C63_InputNone with 0 blocks).')
    }
  }

  // 4D-5d: Auto-inject VIC_FeedbackSim (Feedbacker) for natural feedback simulation requests when omitted (Case 10)
  const wantsNaturalFeedbackSim =
    !wantsEbowGen &&
    !allowDelayOsc &&
    /\b(?:natural\s+(?:guitar\s+)?feedback|simulat(?:e|es|ed|ing)\s+(?:natural\s+)?feedback|feedback\s+simulat(?:ion|or)|feedbacker)\b/i.test(
      userIntentText
    )
  if (wantsNaturalFeedbackSim && spec.flows.length > 0 && Array.isArray(spec.flows[0].blocks)) {
    const alreadyHasFeedbacker = spec.flows.some(
      (fl) => Array.isArray(fl?.blocks) && fl.blocks.some((b) => b?.modelId === 'VIC_FeedbackSim')
    )
    if (!alreadyHasFeedbacker && getModel('VIC_FeedbackSim')) {
      const f0 = spec.flows[0]
      const fbEnabled = wantsFbOnGen
      f0.blocks.unshift({
        modelId: 'VIC_FeedbackSim',
        type: 'fx',
        enabled: fbEnabled,
        path: 0,
        params: {
          Enable: fbEnabled,
          DryCtrl: 0,
          FeedbackType: 1,
          Attack: 0.55,
          ReleaseTime: 1.2,
          Gain: 0.68,
          Trails: true,
        },
      })
      for (const b of f0.blocks) {
        if (b) delete b.position
      }
      warnings.push(
        fbEnabled
          ? 'Auto-inserted VIC_FeedbackSim (Feedbacker, ON) at start of Flow 0 for natural feedback simulation.'
          : 'Auto-inserted VIC_FeedbackSim (Feedbacker, bypassed/OFF by default for on-demand harmonic bloom after hitting notes) at start of Flow 0 for natural feedback simulation.'
      )
    }
    const f0 = spec.flows[0]
    const f0AlreadyRelaxedGate =
      typeof f0.inputParams?.threshold === 'number' &&
      f0.inputParams.threshold <= -60 &&
      typeof f0.inputParams?.decay === 'number' &&
      f0.inputParams.decay >= 0.45
    const f0HasModernHighGain = f0.blocks.some(
      (b) => b && b.enabled !== false && isModernHighGainAmpModel(b.modelId)
    )
    if (
      f0.inputParams?.noiseGate === true &&
      !/\b(?:enable|turn\s+on|with\s+an?)\s+(?:input\s+)?(?:noise\s+)?gate\b/i.test(userIntentText)
    ) {
      if ((f0HasModernHighGain || f0AlreadyRelaxedGate) && !userDisabledGate) {
        f0.inputParams = { ...f0.inputParams, noiseGate: true, threshold: -62, decay: 0.5 }
      } else {
        f0.inputParams = { ...f0.inputParams, noiseGate: false }
      }
    }
    if (!/\b(?:delay|echo|reverb|hall|ambient|wash)\b/i.test(userIntentText)) {
      for (const fl of spec.flows) {
        for (const blk of fl?.blocks ?? []) {
          if (!blk || !blk.params) continue
          const m = getModel(blk.modelId)
          if (!m) continue
          const p = { ...blk.params }
          let tamed = false
          if (m.category === 'delay') {
            for (const fk of ['Feedback', 'FeedbackA', 'FeedbackB']) {
              const nv = p[fk] !== undefined ? toNormKnob(p[fk]) : undefined
              if (nv !== undefined && nv > 0.38) {
                p[fk] = 0.32
                tamed = true
              }
            }
            const nm = p.Mix !== undefined ? toNormKnob(p.Mix) : undefined
            if (nm !== undefined && nm > 0.28) {
              p.Mix = 0.22
              tamed = true
            }
          } else if (m.category === 'reverb') {
            if (typeof p.Decay === 'number' && p.Decay > 2.2) {
              p.Decay = 1.8
              tamed = true
            }
            const nm = p.Mix !== undefined ? toNormKnob(p.Mix) : undefined
            if (nm !== undefined && nm > 0.26) {
              p.Mix = 0.2
              tamed = true
            }
          }
          if (tamed) {
            blk.params = p
            warnings.push(`Tamed unrequested "${blk.modelId}" wash on natural feedback preset.`)
          }
        }
      }
    }
  }
}

/**
 * Pre-save structural invariant check for 1-into-2 unmerged splits and multi-loop sequential
 * Split -> Merge chains on local models. Returns a targeted retry error string when violated,
 * or undefined when valid / not applicable (leaving single-loop Split -> Merge to Fix 3-canonical
 * and W/D/W to the W/D/W compiler).
 */
/**
 * Extracts the first top-level balanced `[...]` JSON array from a stringified LLM tool field,
 * stripping trailing hallucinated key-value tokens after the array's closing `]` (Case 3 live trace).
 */
export function extractBalancedJsonArray(raw: unknown): unknown[] | undefined {
  if (Array.isArray(raw)) return raw
  if (typeof raw !== 'string') return undefined
  let s = raw.trim()
  const fence = s.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?\s*```$/i)
  if (fence) s = fence[1].trim()
  const start = s.indexOf('[')
  if (start < 0) return undefined

  const out: string[] = []
  const stack: Array<'[' | '{'> = []
  let inStr = false
  let esc = false

  for (let i = start; i < s.length; i++) {
    const ch = s[i]
    if (inStr) {
      out.push(ch)
      if (esc) {
        esc = false
      } else if (ch === '\\') {
        esc = true
      } else if (ch === '"') {
        inStr = false
      }
      continue
    }
    if (ch === '"') {
      inStr = true
      out.push(ch)
      continue
    }
    if (ch === '[' || ch === '{') {
      stack.push(ch)
      out.push(ch)
      continue
    }
    if (ch === ']' || ch === '}') {
      if (stack.length === 0) continue
      const top = stack[stack.length - 1]
      const expected = top === '[' ? ']' : '}'
      if (ch === expected) {
        // Heal premature top-level `], {` or `}}]}, {` mid-array so trailing bare blocks / sub-flows are never truncated
        if (ch === ']' && stack.length === 1) {
          const rest = s.slice(i + 1).replace(/^[\s\}]+/, '')
          if (rest.startsWith(',') && rest.slice(1).trimStart().charCodeAt(0) === 123) {
            continue
          }
        }
        stack.pop()
        out.push(ch)
        if (stack.length === 0) {
          try {
            const parsed = JSON.parse(out.join(''))
            if (Array.isArray(parsed)) return parsed
          } catch {
            return undefined
          }
          return undefined
        }
      } else {
        // Stray extra `}` inside an array (e.g. `}}}, {"modelId":...}`) or stray `]` inside an object -> drop it
        continue
      }
      continue
    }
    out.push(ch)
  }

  while (stack.length > 0) {
    const top = stack.pop()
    out.push(top === '[' ? ']' : '}')
  }
  try {
    const parsed = JSON.parse(out.join(''))
    if (Array.isArray(parsed)) return parsed
  } catch {
    return undefined
  }
  return undefined
}

/**
 * Deterministically compiles 1-into-2 unmerged parallel splits and 2-loop sequential
 * `Split 1 -> Merge 1 -> Shared Core -> Split 2 -> Merge 2` graphs by block DSP role so
 * miswired 9B coordinates heal on Turn 1 without burning a retry turn.
 */
/**
 * Coalesces 3- or 4-entry LLM flow arrays where Path 1A (`path: 0`) and Path 1B (`path: 1`)
 * (and/or Path 2A + Path 2B) were emitted as separate flow objects instead of sibling branches
 * inside `flows[0].blocks` and `flows[1].blocks`, inserting `path: 1` blocks BEFORE `P35_AppDSPJoin`
 * so all downstream `slice(sIdx + 1, jIdx)` span checks see the parallel branch intact.
 */
export function coalesceParallelSubflows(rawFlows: unknown[]): unknown[] {
  if (!Array.isArray(rawFlows) || rawFlows.length < 2) return rawFlows
  const items = rawFlows.filter((f): f is Record<string, unknown> => Boolean(f) && typeof f === 'object')
  if (items.length !== rawFlows.length) return rawFlows

  const isEndpointMid = (mid: string): boolean => /^(?:C63|P35)_(?:Input|Output)/i.test(mid)
  const isSplitObj = (b: Record<string, unknown> | undefined): boolean => {
    const mid = normalizeRoutingModelAlias(String(b?.modelId ?? ''))
    return b?.type === 'split' || mid.startsWith('P35_AppDSPSplit')
  }
  const isJoinObj = (b: Record<string, unknown> | undefined): boolean => {
    const mid = normalizeRoutingModelAlias(String(b?.modelId ?? ''))
    return b?.type === 'join' || mid === 'P35_AppDSPJoin'
  }
  const isBareBlock = (obj: Record<string, unknown>): boolean =>
    !Array.isArray(obj.blocks) && typeof obj.modelId === 'string' && obj.modelId.trim().length > 0

  const flows: Array<Record<string, unknown>> = []
  let pendingBare: Array<Record<string, unknown>> = []
  const flushPendingBareAsSubflows = () => {
    if (pendingBare.length === 0) return
    const joinPosIdx = pendingBare.findIndex(isJoinObj)
    if (
      joinPosIdx >= 0 &&
      joinPosIdx < pendingBare.length - 1 &&
      pendingBare.slice(0, joinPosIdx + 1).some(isSplitObj)
    ) {
      const branchA = pendingBare.slice(0, joinPosIdx + 1).map((b) => ({ ...b, path: 0 }))
      const branchB = pendingBare.slice(joinPosIdx + 1).map((b) => ({ ...b, path: 1 }))
      flows.push({ inputModelId: 'C63_InputNone', outputModelId: 'C63_OutputHost', blocks: branchA })
      flows.push({ inputModelId: 'C63_InputNone', outputModelId: 'C63_OutputHost', blocks: branchB })
    } else {
      flows.push({ inputModelId: 'C63_InputNone', outputModelId: 'C63_OutputHost', blocks: pendingBare.map((b) => ({ ...b })) })
    }
    pendingBare = []
  }

  for (const it of items) {
    if (isBareBlock(it)) {
      pendingBare.push(it)
    } else {
      flushPendingBareAsSubflows()
      flows.push(it)
    }
  }
  flushPendingBareAsSubflows()

  const getBlks = (fl: Record<string, unknown>): Array<Record<string, unknown>> =>
    Array.isArray(fl.blocks) ? (fl.blocks as Array<Record<string, unknown>>) : []
  const isPurePath = (fl: Record<string, unknown>, targetPath: 0 | 1): boolean => {
    const blks = getBlks(fl)
    return blks.length > 0 && blks.every((b) => b && typeof b === 'object' && ((b.path === 1 ? 1 : 0) === targetPath))
  }
  const hasSplitOrJoin = (fl: Record<string, unknown>): boolean => getBlks(fl).some((b) => isSplitObj(b) || isJoinObj(b))
  const isCompanionBranchFor = (flA: Record<string, unknown>, flB: Record<string, unknown>): boolean => {
    if (!isPurePath(flA, 0)) return false
    if (isPurePath(flB, 1)) return true
    const blksB = getBlks(flB)
    const realBlksB = blksB.filter((b) => !isEndpointMid(normalizeRoutingModelAlias(String(b?.modelId ?? ''))))
    return isPurePath(flB, 0) && hasSplitOrJoin(flA) && !hasSplitOrJoin(flB) && realBlksB.length >= 2 && realBlksB.length === blksB.length
  }

  const mergePair = (flA: Record<string, unknown>, flB: Record<string, unknown>): Record<string, unknown> => {
    const blksA = getBlks(flA).map((b) => ({ ...b, path: 0 }))
    const blksB = getBlks(flB).map((b) => ({ ...b, path: 1 }))
    let lastJoinIdx = -1
    for (let i = blksA.length - 1; i >= 0; i--) {
      if (isJoinObj(blksA[i])) { lastJoinIdx = i; break }
    }
    const mergedBlocks = lastJoinIdx >= 0 ? [...blksA.slice(0, lastJoinIdx), ...blksB, ...blksA.slice(lastJoinIdx)] : [...blksA, ...blksB]
    return { ...flA, blocks: mergedBlocks, ...(lastJoinIdx < 0 && !flA.path1OutputModelId && flB.outputModelId ? { path1OutputModelId: flB.outputModelId } : {}) }
  }

  if (flows.length === 4 && isCompanionBranchFor(flows[0], flows[1]) && isCompanionBranchFor(flows[2], flows[3])) {
    const m0 = mergePair(flows[0], flows[1])
    const m1 = mergePair(flows[2], flows[3])
    if (!m0.outputModelId || String(m0.outputModelId) === 'C63_OutputHost') m0.outputModelId = 'P35_OutputPath2A'
    return [m0, m1]
  }
  if (flows.length === 3) {
    if (isCompanionBranchFor(flows[0], flows[1])) {
      const m0 = mergePair(flows[0], flows[1])
      const f2 = { ...flows[2] }
      if (isCompanionBranchFor(flows[1], flows[2]) || (isPurePath(flows[1], 0) && isPurePath(flows[2], 1))) return [flows[0], mergePair(flows[1], flows[2])]
      if (!m0.outputModelId || String(m0.outputModelId) === 'C63_OutputHost') m0.outputModelId = 'P35_OutputPath2A'
      return [m0, f2]
    }
    if (isCompanionBranchFor(flows[1], flows[2]) || (isPurePath(flows[1], 0) && isPurePath(flows[2], 1))) return [flows[0], mergePair(flows[1], flows[2])]
  }
  if (
    flows.length === 2 &&
    hasSplitOrJoin(flows[0]) &&
    isCompanionBranchFor(flows[0], flows[1]) &&
    getBlks(flows[1]).some((b) => {
      const mid = normalizeRoutingModelAlias(String(b?.modelId ?? ''))
      return !isEndpointMid(mid) && (b?.type === 'amp' || getModel(mid)?.category === 'amp')
    })
  ) {
    const merged0 = mergePair(flows[0], flows[1])
    if (/^P35_OutputPath2/i.test(String(merged0.outputModelId ?? ''))) merged0.outputModelId = 'C63_OutputHost'
    return [merged0]
  }
  return flows
}

export function compileDeterministicAdvancedSplits(
  rawSpec: Record<string, unknown>,
  userText: string,
  opts?: { targetVersion?: string; inspectedModelIds?: string[] }
): string[] {
  const warnings: string[] = []
  if (!rawSpec || typeof rawSpec !== 'object') return warnings
  if (!Array.isArray(rawSpec.flows)) {
    const recovered = extractBalancedJsonArray(rawSpec.flows)
    if (Array.isArray(recovered)) {
      rawSpec.flows = recovered
    }
  }
  if (Array.isArray(rawSpec.flows)) {
    rawSpec.flows = coalesceParallelSubflows(rawSpec.flows)
  }
  const flows = rawSpec.flows
  if (!Array.isArray(flows) || flows.length === 0) return warnings
  const clean = stripPresetContext(userText || '').trim()
  if (!clean) return warnings

  const targetVer = opts?.targetVersion ?? getDefaultVersion()
  // [hx-audit-d3-1-to-5-v4-6]
  const inspectedList = (Array.isArray(opts?.inspectedModelIds) ? opts!.inspectedModelIds! : []).map(
    (id) => resolveCatalogModelId(id) ?? id
  )

  const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
  const isWdw =
    topo === 'wdw' ||
    /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
  if (isWdw) return warnings

  const wantsMultiInputs =
    /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
      clean
    )
  if (wantsMultiInputs) return warnings

  const wantsSuperSerial =
    /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
  if (wantsSuperSerial) return warnings

  const isEndpointModel = (b: Record<string, unknown> | undefined): boolean => {
    if (!b || typeof b !== 'object') return false
    const mid = normalizeRoutingModelAlias(String(b.modelId ?? ''))
    return /^(?:P35|C63)_(?:Output|Input)/i.test(mid)
  }
  const isSplitBlk = (b: Record<string, unknown> | undefined): boolean => {
    if (!b || typeof b !== 'object') return false
    if (String(b.type ?? '').toLowerCase() === 'split') return true
    return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
  }
  const isJoinBlk = (b: Record<string, unknown> | undefined): boolean => {
    if (!b || typeof b !== 'object') return false
    if (String(b.type ?? '').toLowerCase() === 'join') return true
    return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
  }
  const getBlkCat = (b: Record<string, unknown> | undefined): string => {
    if (!b || typeof b !== 'object') return ''
    return String(getModel(String(b.modelId ?? ''))?.category ?? b.type ?? '').toLowerCase()
  }
  const isAmpBlk = (b: Record<string, unknown> | undefined): boolean =>
    Boolean(b && (String(b.type ?? '').toLowerCase() === 'amp' || getBlkCat(b) === 'amp'))
  const isCabBlk = (b: Record<string, unknown> | undefined): boolean =>
    Boolean(b && (String(b.type ?? '').toLowerCase() === 'cab' || getBlkCat(b) === 'cab'))

  const wantsMultiLoop =
    /\b(?:(?:multiple|two|2|dual)\s+sequential\s+splits?|(?:multiple|two|2|dual)\s+split\s*(?:\/|and|->|to)\s*(?:merge|join)s?(?:\s+loops?|\s+paths?|\s+stages?)?|create\s+multiple\s+splits|more\s+than\s+one\s+split|additional\s+split(?:\/merge)?|split\s*1\b[\s\S]{0,260}\bsplit\s*2|(?:merge|join)\s*1\b[\s\S]{0,260}(?:merge|join)\s*2|first\s+split\b[\s\S]{0,260}(?:second|another|next)\s+split)\b/i.test(
      clean
    )
  const wantsMultiLoopOnFlow0 =
    wantsMultiLoop &&
    (!/\b(?:path|flow)\s*2[ab]?\b/i.test(clean) ||
      /\b(?:on\s+(?:path\s*1|one\s+path|a\s+single\s+path|the\s+same\s+path)|single[-\s]*path)\b/i.test(
        clean
      ))

  const wantsOneIntoTwo =
    /\b(?:1[-\s]*into[-\s]*2|one[-\s]*into[-\s]*two|unmerged\s+(?:parallel\s+)?split|unjoined\s+(?:parallel\s+)?split)\b/i.test(
      clean
    ) ||
    (/\b(?:omit|without|no)\s+(?:a\s+|any\s+|the\s+)?(?:merge|join|mixer|P35_AppDSPJoin)\b/i.test(clean) &&
      /\b(?:split|parallel|path\s*1?b)\b/i.test(clean)) ||
    /\bseparate\s+path\s*(?:1?a)\s+(?:and|&)\s+(?:path\s*)?(?:1?b)\s+(?:host\s+)?outputs?\b/i.test(
      clean
    )

  const f0 = flows[0] as Record<string, unknown> | undefined
  if (!f0 || typeof f0 !== 'object' || !Array.isArray(f0.blocks)) return warnings

  const splitPref = parseRequestedWdwSplitPreference(clean)
  const preferredSplitId =
    splitPref.flow0SplitModelId ??
    (/\b(?:crossover|x-?over)\b/i.test(clean)
      ? 'P35_AppDSPSplitXOver'
      : /\bsplit\s*a\/b\b/i.test(clean)
        ? 'P35_AppDSPSplitAB'
        : /\bdynamic\s+split|split\s+dynamic\b/i.test(clean)
          ? 'P35_AppDSPSplitDyn'
          : 'P35_AppDSPSplitY')

  // ── A. Deterministic 1-into-2 Unmerged Parallel Split Compiler ──
  if (wantsOneIntoTwo && !wantsMultiLoop) {
    if (validateAdvancedSplitSaveInvariants(rawSpec, clean) === undefined) {
      return warnings
    }
    if (
      flows.length === 2 &&
      !/\b(?:path|flow)\s*2[ab]?\b/i.test(clean) &&
      flows[1] &&
      typeof flows[1] === 'object' &&
      Array.isArray((flows[1] as Record<string, unknown>).blocks)
    ) {
      const f1Blocks = ((flows[1] as Record<string, unknown>).blocks as Array<Record<string, unknown>>)
        .filter((b) => b && typeof b === 'object' && !isEndpointModel(b) && !isSplitBlk(b) && !isJoinBlk(b))
        .map((b) => {
          const nb: Record<string, unknown> = { ...b, path: 1 }
          delete nb.position
          return nb
        })
      ;(f0.blocks as Array<Record<string, unknown>>).push(...f1Blocks)
      rawSpec.flows = [f0]
    }

    delete f0.path1InputModelId
    delete f0.path1InputParams

    const cleanedBlocks = (f0.blocks as Array<Record<string, unknown>>).filter(
      (b) => b && typeof b === 'object' && !isEndpointModel(b) && !isJoinBlk(b)
    )
    const firstSplitIdx = cleanedBlocks.findIndex(isSplitBlk)
    const existingSplit = firstSplitIdx >= 0 ? cleanedBlocks[firstSplitIdx] : undefined
    const splitBlock: Record<string, unknown> = existingSplit
      ? { ...existingSplit, type: 'split', enabled: true, path: 0 }
      : {
          modelId: preferredSplitId,
          type: 'split',
          enabled: true,
          path: 0,
          ...(splitPref.flow0SplitParams ? { params: splitPref.flow0SplitParams } : {}),
        }
    delete splitBlock.position

    let preSplit: Array<Record<string, unknown>> = []
    let postPool: Array<Record<string, unknown>> = []
    if (firstSplitIdx >= 0) {
      preSplit = cleanedBlocks
        .slice(0, firstSplitIdx)
        .filter((b) => !isSplitBlk(b))
        .map((b) => ({ ...b, path: 0 }))
      postPool = cleanedBlocks
        .slice(firstSplitIdx + 1)
        .filter((b) => !isSplitBlk(b))
        .map((b) => ({ ...b }))
    } else {
      const firstAmp = cleanedBlocks.findIndex(isAmpBlk)
      let branchStart = 0
      if (firstAmp > 0) {
        const prevCat = getBlkCat(cleanedBlocks[firstAmp - 1])
        branchStart = prevCat === 'distortion' ? firstAmp - 1 : firstAmp
      }
      preSplit = cleanedBlocks.slice(0, branchStart).map((b) => ({ ...b, path: 0 }))
      postPool = cleanedBlocks.slice(branchStart).map((b) => ({ ...b }))
    }

    let p0Branch = postPool.filter((b) => Number(b.path ?? 0) === 0)
    let p1Branch = postPool.filter((b) => Number(b.path ?? 0) === 1)

    if (p1Branch.length === 0 && p0Branch.length >= 2) {
      const ampIdxs: number[] = []
      p0Branch.forEach((b, i) => {
        if (isAmpBlk(b)) ampIdxs.push(i)
      })
      if (ampIdxs.length >= 2) {
        let cut = ampIdxs[1]
        if (cut - 1 > ampIdxs[0]) {
          const prevCat = getBlkCat(p0Branch[cut - 1])
          if (prevCat === 'distortion' || prevCat === 'dynamics' || prevCat === 'eq') {
            cut = cut - 1
          }
        }
        p1Branch = p0Branch.slice(cut)
        p0Branch = p0Branch.slice(0, cut)
      } else if (ampIdxs.length === 0) {
        const midCut = Math.floor(p0Branch.length / 2)
        p1Branch = p0Branch.slice(midCut)
        p0Branch = p0Branch.slice(0, midCut)
      }
    }

    const usedIds = new Set<string>()
    for (const b of [...preSplit, ...p0Branch, ...p1Branch]) {
      if (typeof b.modelId === 'string') usedIds.add(b.modelId)
    }

    const wantsDualBranchAmps =
      /\b(?:(?:two|2|dual|separate|independent)\s+[\w\s-]{0,20}?amps?|amp\s+on\s+each|amp[,\s]+cab[,\s]+and\s+[\w\s-]{0,15}?on\s+paths?\s*a\s+and\s+b|path\s*1?a\b[\s\S]{0,140}\bpath\s*1?b\b)\b/i.test(
        clean
      )
    const p0HasAmp = p0Branch.some(isAmpBlk)
    const p1HasAmp = p1Branch.some(isAmpBlk)

    if ((wantsDualBranchAmps || p0HasAmp || p1HasAmp) && (p0HasAmp !== p1HasAmp)) {
      const targetBranch = p1HasAmp ? p0Branch : p1Branch
      const sourceBranch = p1HasAmp ? p1Branch : p0Branch
      const targetPath = p1HasAmp ? 0 : 1
      const unusedInspectedDist = inspectedList.find((mid) => {
        if (usedIds.has(mid)) return false
        const m = getModel(mid)
        return Boolean(m && m.category === 'distortion' && isModelAllowedForVersion(m, targetVer))
      })
      const unusedInspectedAmp = inspectedList.find((mid) => {
        if (usedIds.has(mid)) return false
        const m = getModel(mid)
        return Boolean(m && m.category === 'amp' && isModelAllowedForVersion(m, targetVer))
      })
      const unusedInspectedCab = inspectedList.find((mid) => {
        if (usedIds.has(mid)) return false
        const m = getModel(mid)
        return Boolean(m && m.category === 'cab' && isModelAllowedForVersion(m, targetVer))
      })
      const srcAmp = sourceBranch.find(isAmpBlk)
      const srcCab = sourceBranch.find(isCabBlk)
      const insertChain: Array<Record<string, unknown>> = []
      if (unusedInspectedDist) {
        const monoDist = unusedInspectedDist.endsWith('Stereo')
          ? `${unusedInspectedDist.slice(0, -6)}Mono`
          : unusedInspectedDist
        const distM = getModel(monoDist)
        const finalDistId =
          distM && isModelAllowedForVersion(distM, targetVer) ? monoDist : unusedInspectedDist
        insertChain.push({ modelId: finalDistId, type: 'fx', enabled: true, path: targetPath })
        usedIds.add(finalDistId)
      }
      const chosenAmpId = unusedInspectedAmp ?? (typeof srcAmp?.modelId === 'string' ? srcAmp.modelId : '')
      if (chosenAmpId) {
        insertChain.push({ modelId: chosenAmpId, type: 'amp', enabled: true, path: targetPath })
        usedIds.add(chosenAmpId)
      }
      if (!targetBranch.some(isCabBlk)) {
        const chosenCabId = unusedInspectedCab ?? (typeof srcCab?.modelId === 'string' ? srcCab.modelId : '')
        if (chosenCabId) {
          insertChain.push({ modelId: chosenCabId, type: 'cab', enabled: true, path: targetPath })
          usedIds.add(chosenCabId)
        }
      }
      targetBranch.unshift(...insertChain)
    }

    if (p1Branch.length === 0 && p0Branch.length === 1) {
      p1Branch = [{ ...p0Branch[0], path: 1 }]
    }

    for (const b of preSplit) {
      b.path = 0
      delete b.position
    }
    for (const b of p0Branch) {
      b.path = 0
      delete b.position
    }
    for (const b of p1Branch) {
      b.path = 1
      delete b.position
    }

    if (p0Branch.length > 0 && p1Branch.length > 0) {
      f0.blocks = [...preSplit, splitBlock, ...p0Branch, ...p1Branch]
      f0.outputModelId = 'C63_OutputHost'
      const curOutB = String(f0.path1OutputModelId ?? '')
      const activeFlowsLen = Array.isArray(rawSpec.flows) ? rawSpec.flows.length : 1
      if (
        !curOutB ||
        curOutB === 'P35_OutputNone' ||
        (activeFlowsLen === 1 && /^P35_OutputPath2/i.test(curOutB))
      ) {
        f0.path1OutputModelId = 'C63_OutputHost'
      }
      if (rawSpec.topology === 'parallel_join' || rawSpec.topology === 'parallel_split_join') {
        rawSpec.topology = 'standard'
      }
      warnings.push(
        'Compiled deterministic 1-into-2 unmerged parallel Split topology on flows[0] with dual active outputs.'
      )
    }
    return warnings
  }

  // ── B. Deterministic 2-Loop Sequential Split 1 -> Merge 1 -> Core -> Split 2 -> Merge 2 Compiler ──
  const initF0Blocks = (f0.blocks as Array<Record<string, unknown>>).filter(
    (b) => b && typeof b === 'object' && !isEndpointModel(b)
  )
  const initSplitCnt = initF0Blocks.filter(isSplitBlk).length
  const initJoinCnt = initF0Blocks.filter(isJoinBlk).length
  const isTrailingBridgeSplit =
    initSplitCnt === 2 &&
    initJoinCnt === 1 &&
    isSplitBlk(initF0Blocks[initF0Blocks.length - 1]) &&
    (flows.length >= 2 || /^P35_OutputPath2/i.test(String(f0.path1OutputModelId ?? '')))

  if (!(wantsMultiLoopOnFlow0 || ((initSplitCnt >= 2 || initJoinCnt >= 2) && !isTrailingBridgeSplit))) {
    return warnings
  }

  if (validateAdvancedSplitSaveInvariants(rawSpec, clean) === undefined && initSplitCnt >= 2 && initJoinCnt >= 2) {
    f0.blocks = initF0Blocks
    return warnings
  }

  const procPool: Array<Record<string, unknown>> = initF0Blocks
    .filter((b) => !isSplitBlk(b) && !isJoinBlk(b))
    .map((b) => ({ ...b }))

  if (
    flows.length === 2 &&
    wantsMultiLoopOnFlow0 &&
    !/\b(?:path|flow)\s*2[ab]?\b/i.test(clean) &&
    flows[1] &&
    typeof flows[1] === 'object' &&
    Array.isArray((flows[1] as Record<string, unknown>).blocks)
  ) {
    for (const b1 of (flows[1] as Record<string, unknown>).blocks as Array<Record<string, unknown>>) {
      if (b1 && typeof b1 === 'object' && !isEndpointModel(b1) && !isSplitBlk(b1) && !isJoinBlk(b1)) {
        procPool.push({ ...b1 })
      }
    }
    rawSpec.flows = [f0]
  }

  const existingSplits = initF0Blocks.filter(isSplitBlk)
  const existingJoins = initF0Blocks.filter(isJoinBlk)
  const buildLoopSplit = (idx: number): Record<string, unknown> => {
    if (idx < existingSplits.length && existingSplits[idx]) {
      const sb: Record<string, unknown> = { ...existingSplits[idx], type: 'split', enabled: true, path: 0 }
      delete sb.position
      return sb
    }
    return {
      modelId: idx === 0 ? preferredSplitId : 'P35_AppDSPSplitY',
      type: 'split',
      enabled: true,
      path: 0,
      ...(idx === 0 && splitPref.flow0SplitParams ? { params: splitPref.flow0SplitParams } : {}),
    }
  }
  const buildLoopJoin = (idx: number): Record<string, unknown> => {
    if (idx < existingJoins.length && existingJoins[idx]) {
      const jb: Record<string, unknown> = { ...existingJoins[idx], type: 'join', enabled: true, path: 0 }
      delete jb.position
      return jb
    }
    return { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0 }
  }

  const usedPoolIds = new Set<string>()
  for (const b of procPool) {
    if (typeof b.modelId === 'string') usedPoolIds.add(b.modelId)
  }
  for (const mid of inspectedList) {
    if (usedPoolIds.has(mid)) continue
    const m = getModel(mid)
    if (!m || !isModelAllowedForVersion(m, targetVer)) continue
    if (
      m.category === 'amp' ||
      m.category === 'distortion' ||
      m.category === 'modulation' ||
      m.category === 'delay' ||
      m.category === 'reverb'
    ) {
      procPool.push({
        modelId: mid,
        type: m.category === 'amp' ? 'amp' : 'fx',
        enabled: true,
        path: 0,
      })
      usedPoolIds.add(mid)
    }
  }

  const preShared = procPool.filter((b) => {
    const c = getBlkCat(b)
    return c === 'wah' || c === 'pitch' || c === 'volume'
  })
  const amps = procPool.filter(isAmpBlk)
  const cabs = procPool.filter(isCabBlk)
  const drivesDyn = procPool.filter((b) => {
    const c = getBlkCat(b)
    return c === 'distortion' || c === 'dynamics' || c === 'filter'
  })
  const eqs = procPool.filter((b) => getBlkCat(b) === 'eq')
  const wets = procPool.filter((b) => {
    const c = getBlkCat(b)
    return c === 'modulation' || c === 'delay' || c === 'reverb'
  })

  const loop1A: Array<Record<string, unknown>> = []
  const loop1B: Array<Record<string, unknown>> = []
  const coreShared: Array<Record<string, unknown>> = []

  if (amps.length >= 2) {
    if (drivesDyn.length >= 2) {
      const mono0 = String(drivesDyn[0].modelId ?? '').replace(/Stereo$/, 'Mono')
      const mono1 = String(drivesDyn[1].modelId ?? '').replace(/Stereo$/, 'Mono')
      if (getModel(mono0)) drivesDyn[0].modelId = mono0
      if (getModel(mono1)) drivesDyn[1].modelId = mono1
      loop1A.push(drivesDyn[0])
      loop1B.push(drivesDyn[1])
      for (const extra of drivesDyn.slice(2)) preShared.push(extra)
    } else if (drivesDyn.length === 1) {
      loop1A.push(drivesDyn[0])
    }
    loop1A.push(amps[0])
    loop1B.push(amps[1])
    if (cabs.length >= 1) {
      const sharedCab = { ...cabs[0] }
      if (!sharedCab.dualCabSlot && cabs.length >= 2 && cabs[1]) {
        sharedCab.dualCabSlot = {
          modelId: cabs[1].modelId,
          ...(cabs[1].params ? { params: cabs[1].params } : {}),
        }
      }
      coreShared.push(sharedCab)
    }
    coreShared.push(...eqs)
  } else {
    if (drivesDyn.length >= 2) {
      for (const d of drivesDyn) {
        const monoD = String(d.modelId ?? '').replace(/Stereo$/, 'Mono')
        if (amps.length > 0 && getModel(monoD)) d.modelId = monoD
      }
      const cutD = Math.ceil(drivesDyn.length / 2)
      loop1A.push(...drivesDyn.slice(0, cutD))
      loop1B.push(...drivesDyn.slice(cutD))
    } else if (drivesDyn.length === 1 && eqs.length >= 1) {
      loop1A.push(drivesDyn[0])
      loop1B.push(eqs.shift()!)
    }
    coreShared.push(...amps)
    if (cabs.length >= 1) coreShared.push(cabs[0])
    coreShared.push(...eqs)
  }

  const loop2A: Array<Record<string, unknown>> = []
  const loop2B: Array<Record<string, unknown>> = []
  if (wets.length >= 2) {
    const delays = wets.filter((w) => getBlkCat(w) === 'delay')
    const reverbs = wets.filter((w) => getBlkCat(w) === 'reverb')
    const mods = wets.filter((w) => getBlkCat(w) === 'modulation')
    if (delays.length > 0 && reverbs.length > 0) {
      loop2A.push(...delays)
      loop2B.push(...mods, ...reverbs)
    } else {
      const cutW = Math.ceil(wets.length / 2)
      loop2A.push(...wets.slice(0, cutW))
      loop2B.push(...wets.slice(cutW))
    }
  }

  const totalCols =
    preShared.length +
    1 +
    Math.max(loop1A.length, loop1B.length) +
    1 +
    coreShared.length +
    1 +
    Math.max(loop2A.length, loop2B.length) +
    1

  if (loop1A.length > 0 && loop1B.length > 0 && loop2A.length > 0 && loop2B.length > 0 && totalCols <= 12) {
    const hasPostStereoCab = coreShared.some((b) => isCabBlk(b))
    const assignPath = (arr: Array<Record<string, unknown>>, pVal: 0 | 1) => {
      for (const b of arr) {
        b.path = pVal
        delete b.position
      }
    }
    assignPath(preShared, 0)
    assignPath(loop1A, 0)
    assignPath(loop1B, 1)
    assignPath(coreShared, 0)
    assignPath(loop2A, 0)
    assignPath(loop2B, 1)

    if (hasPostStereoCab) {
      for (const wb of [...loop2A, ...loop2B]) {
        const wid = String(wb.modelId ?? '')
        if (wid.endsWith('Mono')) {
          const stId = `${wid.slice(0, -4)}Stereo`
          const stM = getModel(stId)
          if (stM && isModelAllowedForVersion(stM, targetVer)) {
            wb.modelId = stId
          }
        }
      }
    }

    delete f0.path1InputModelId
    delete f0.path1InputParams
    const activeFlowsLen = Array.isArray(rawSpec.flows) ? rawSpec.flows.length : 1
    if (activeFlowsLen === 1) {
      delete f0.path1OutputModelId
      delete f0.path1OutputParams
      f0.outputModelId = 'C63_OutputHost'
      rawSpec.topology = 'parallel_join'
    }
    f0.blocks = [
      ...preShared,
      buildLoopSplit(0),
      ...loop1A,
      ...loop1B,
      buildLoopJoin(0),
      ...coreShared,
      buildLoopSplit(1),
      ...loop2A,
      ...loop2B,
      buildLoopJoin(1),
    ]
    warnings.push(
      'Compiled deterministic 2-loop sequential Split -> Merge -> Core -> Split -> Merge topology on flows[0].'
    )
  }

  return warnings
}

export function validateAdvancedSplitSaveInvariants(
  rawSpec: Record<string, unknown>,
  userText: string
): string | undefined {
  if (!rawSpec || typeof rawSpec !== 'object') return undefined
  const flows = rawSpec.flows
  if (!Array.isArray(flows) || flows.length === 0) return undefined
  const clean = stripPresetContext(userText || '').trim()
  if (!clean) return undefined

  const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
  const isWdw =
    topo === 'wdw' ||
    /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
  if (isWdw) return undefined

  const wantsMultiInputs =
    /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
      clean
    )
  if (wantsMultiInputs) return undefined

  const wantsSuperSerial =
    /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
  if (wantsSuperSerial) return undefined

  const isSplitBlock = (b: Record<string, unknown> | undefined): boolean => {
    if (!b || typeof b !== 'object') return false
    if (String(b.type ?? '').toLowerCase() === 'split') return true
    return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
  }
  const isJoinBlock = (b: Record<string, unknown> | undefined): boolean => {
    if (!b || typeof b !== 'object') return false
    if (String(b.type ?? '').toLowerCase() === 'join') return true
    return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
  }
  const isAmpBlock = (b: Record<string, unknown> | undefined): boolean => {
    if (!b || typeof b !== 'object') return false
    if (String(b.type ?? '').toLowerCase() === 'amp') return true
    return getModel(String(b.modelId ?? ''))?.category === 'amp'
  }

  const wantsMultiLoop =
    /\b(?:(?:multiple|two|2|dual)\s+sequential\s+splits?|(?:multiple|two|2|dual)\s+split\s*(?:\/|and|->|to)\s*(?:merge|join)s?(?:\s+loops?|\s+paths?|\s+stages?)?|create\s+multiple\s+splits|more\s+than\s+one\s+split|additional\s+split(?:\/merge)?|split\s*1\b[\s\S]{0,260}\bsplit\s*2|(?:merge|join)\s*1\b[\s\S]{0,260}(?:merge|join)\s*2|first\s+split\b[\s\S]{0,260}(?:second|another|next)\s+split)\b/i.test(
      clean
    )
  const wantsMultiLoopOnFlow0 =
    wantsMultiLoop &&
    (!/\b(?:path|flow)\s*2[ab]?\b/i.test(clean) ||
      /\b(?:on\s+(?:path\s*1|one\s+path|a\s+single\s+path|the\s+same\s+path)|single[-\s]*path)\b/i.test(
        clean
      ))

  const wantsOneIntoTwo =
    /\b(?:1[-\s]*into[-\s]*2|one[-\s]*into[-\s]*two|unmerged\s+(?:parallel\s+)?split|unjoined\s+(?:parallel\s+)?split)\b/i.test(
      clean
    ) ||
    (/\b(?:omit|without|no)\s+(?:a\s+|any\s+|the\s+)?(?:merge|join|mixer|P35_AppDSPJoin)\b/i.test(clean) &&
      /\b(?:split|parallel|path\s*1?b)\b/i.test(clean)) ||
    /\bseparate\s+path\s*(?:1?a)\s+(?:and|&)\s+(?:path\s*)?(?:1?b)\s+(?:host\s+)?outputs?\b/i.test(
      clean
    )

  // ── A. 1-into-2 Unmerged Parallel Split Invariants ──
  if (wantsOneIntoTwo && !wantsMultiLoop) {
    const f0 = (flows[0] && typeof flows[0] === 'object' ? flows[0] : {}) as Record<string, unknown>
    const f0Blocks = Array.isArray(f0.blocks)
      ? (f0.blocks.filter((b) => b && typeof b === 'object') as Array<Record<string, unknown>>)
      : []

    if (f0Blocks.some(isJoinBlock)) {
      return '1-into-2 split invariant failed: flows[0] includes P35_AppDSPJoin (Merge), which collapses Path A and Path B back into a single bus. Re-call generate_helix_preset omitting P35_AppDSPJoin so Path A (path: 0) and Path B (path: 1) remain independent 1-into-2 chains with separate outputs (outputModelId: "C63_OutputHost" and path1OutputModelId: "C63_OutputHost").'
    }
    if (String(f0.path1InputModelId ?? '') === 'C63_InputHost' || !f0Blocks.some(isSplitBlock)) {
      return '1-into-2 split invariant failed: flows[0] is missing a Split block (e.g. P35_AppDSPSplitY) or set path1InputModelId instead of splitting a single input. Re-call generate_helix_preset placing a P35_AppDSPSplit* block on path: 0, omitting path1InputModelId, populating both Path A (path: 0) and Path B (path: 1) after the Split, and omitting P35_AppDSPJoin.'
    }
    const sIdx = f0Blocks.findIndex(isSplitBlock)
    const postP0 = f0Blocks
      .slice(sIdx + 1)
      .filter((b) => Number(b.path ?? 0) === 0 && !isSplitBlock(b) && !isJoinBlock(b))
    const postP1 = f0Blocks
      .slice(sIdx + 1)
      .filter((b) => Number(b.path ?? 0) === 1 && !isSplitBlock(b) && !isJoinBlock(b))
    if (postP0.length === 0 || postP1.length === 0) {
      return `1-into-2 split invariant failed: after the Split block on flows[0], both Path A (path: 0) and Path B (path: 1) must contain downstream processing blocks (found path:0=${postP0.length}, path:1=${postP1.length}). Re-call generate_helix_preset populating both path: 0 and path: 1 branches downstream of the Split without P35_AppDSPJoin.`
    }
    const wantsDualBranchAmps =
      /\b(?:(?:two|2|dual|separate|independent)\s+[\w\s-]{0,20}?amps?|amp\s+on\s+each|amp[,\s]+cab[,\s]+and\s+[\w\s-]{0,15}?on\s+paths?\s*a\s+and\s+b)\b/i.test(
        clean
      )
    if (wantsDualBranchAmps && (!postP0.some(isAmpBlock) || !postP1.some(isAmpBlock))) {
      return '1-into-2 dual-amp invariant failed: expected an amp block on Path A (path: 0) and a second amp block on Path B (path: 1) downstream of the Split on flows[0]. Re-call generate_helix_preset placing both branch amps (and their cabs/FX) on path: 0 and path: 1 without P35_AppDSPJoin.'
    }
    const outA = String(f0.outputModelId ?? 'C63_OutputHost')
    const outB = String(f0.path1OutputModelId ?? '')
    if (outA === 'P35_OutputNone' || outB === 'P35_OutputNone') {
      return '1-into-2 split invariant failed: one of the parallel outputs was muted with P35_OutputNone. Re-call generate_helix_preset with outputModelId: "C63_OutputHost" and path1OutputModelId: "C63_OutputHost" so both 1-into-2 outputs remain active.'
    }
    if (flows.length === 1 && /^P35_OutputPath2/i.test(outB)) {
      return `1-into-2 split invariant failed: path1OutputModelId routes to "${outB}" without a flows[1] target. Re-call generate_helix_preset with path1OutputModelId: "C63_OutputHost" for independent 1-into-2 Host outputs.`
    }
  }

  // ── B. Multi-Loop Sequential Split -> Merge Invariants ──
  if (wantsMultiLoopOnFlow0) {
    const f0 = (flows[0] && typeof flows[0] === 'object' ? flows[0] : {}) as Record<string, unknown>
    const f0Blocks = Array.isArray(f0.blocks)
      ? (f0.blocks.filter((b) => b && typeof b === 'object') as Array<Record<string, unknown>>)
      : []
    const f0Splits = f0Blocks.filter(isSplitBlock).length
    const f0Joins = f0Blocks.filter(isJoinBlock).length
    const minJoins = wantsOneIntoTwo ? 1 : 2
    if (f0Splits < 2 || f0Joins < minJoins) {
      return `Multi-loop Split/Merge invariant failed: the prompt requested multiple sequential Split -> Merge loops on Path 1, but flows[0] has ${f0Splits} Split(s) and ${f0Joins} P35_AppDSPJoin block(s). Re-call generate_helix_preset ordering each loop sequentially on flows[0].blocks: Split 1 (path: 0) -> Loop 1 path: 0 & path: 1 blocks -> P35_AppDSPJoin 1 (path: 0) -> [shared blocks] -> Split 2 (path: 0) -> Loop 2 path: 0 & path: 1 blocks -> P35_AppDSPJoin 2 (path: 0).`
    }
  }

  for (let fi = 0; fi < flows.length; fi++) {
    const fl = flows[fi]
    if (!fl || typeof fl !== 'object') continue
    const flowRec = fl as Record<string, unknown>
    const blocks = Array.isArray(flowRec.blocks)
      ? (flowRec.blocks.filter((b) => b && typeof b === 'object') as Array<Record<string, unknown>>)
      : []
    const splitCount = blocks.filter(isSplitBlock).length
    const joinCount = blocks.filter(isJoinBlock).length
    if (splitCount < 2 && joinCount < 2) continue

    const f0Rec =
      flows[0] && typeof flows[0] === 'object' ? (flows[0] as Record<string, unknown>) : undefined
    const f0BridgesTo2B =
      fi === 1 &&
      Boolean(
        f0Rec &&
          (/^P35_OutputPath2(?:B|A_?B)$/i.test(String(f0Rec.outputModelId ?? '')) ||
            /^P35_OutputPath2(?:B|A_?B)$/i.test(String(f0Rec.path1OutputModelId ?? '')))
      )
    const allowedExtraJoin = f0BridgesTo2B ? 1 : 0
    if (joinCount > splitCount + allowedExtraJoin) {
      return `Multi-loop Split/Merge invariant failed on flows[${fi}]: found ${joinCount} P35_AppDSPJoin blocks but only ${splitCount} Split block(s). Re-call generate_helix_preset pairing every P35_AppDSPJoin with its own upstream P35_AppDSPSplit* block.`
    }

    let openSplitIdx: number | null = null
    const closedSpans: Array<[number, number]> = []
    let usedLeadingCrossJoin = false
    const outsidePath1Indices: number[] = []

    for (let idx = 0; idx < blocks.length; idx++) {
      const blk = blocks[idx]
      if (isSplitBlock(blk)) {
        if (openSplitIdx !== null) {
          return `Multi-loop Split/Merge invariant failed on flows[${fi}]: nested Split at block index ${idx} opened before the previous Split (index ${openSplitIdx}) was closed by P35_AppDSPJoin. Helix paths have only two lanes (path: 0 and path: 1)—re-call generate_helix_preset closing Loop 1 with P35_AppDSPJoin on path: 0 BEFORE opening Split 2.`
        }
        openSplitIdx = idx
      } else if (isJoinBlock(blk)) {
        if (openSplitIdx === null) {
          if (f0BridgesTo2B && !usedLeadingCrossJoin && closedSpans.length === 0) {
            usedLeadingCrossJoin = true
            continue
          }
          return `Multi-loop Split/Merge invariant failed on flows[${fi}]: P35_AppDSPJoin at block index ${idx} has no preceding open Split block. Re-call generate_helix_preset ordering each loop strictly left-to-right as Split -> parallel path: 0 / path: 1 blocks -> P35_AppDSPJoin.`
        }
        closedSpans.push([openSplitIdx, idx])
        openSplitIdx = null
      } else if (
        Number(blk.path ?? 0) === 1 &&
        openSplitIdx === null &&
        !(f0BridgesTo2B && !usedLeadingCrossJoin && closedSpans.length === 0)
      ) {
        outsidePath1Indices.push(idx)
      }
    }

    if (openSplitIdx !== null) {
      const allowsTrailingUnclosedSplit =
        wantsOneIntoTwo ||
        (fi === 0 && flows.length >= 2) ||
        /^P35_OutputPath2/i.test(String(flowRec.outputModelId ?? '')) ||
        /^P35_OutputPath2/i.test(String(flowRec.path1OutputModelId ?? ''))
      if (!allowsTrailingUnclosedSplit) {
        return `Multi-loop Split/Merge invariant failed on flows[${fi}]: Split at block index ${openSplitIdx} was left unclosed without a matching P35_AppDSPJoin. Re-call generate_helix_preset adding P35_AppDSPJoin (type: "join", path: 0) after that loop's parallel path: 0 / path: 1 blocks.`
      }
    }

    if (outsidePath1Indices.length > 0) {
      return `Multi-loop Split/Merge invariant failed on flows[${fi}]: Path B (path: 1) block(s) at index ${outsidePath1Indices[0]} sit outside their Split..P35_AppDSPJoin span. Re-call generate_helix_preset placing every path: 1 block strictly between its loop's Split and P35_AppDSPJoin.`
    }

    for (let loopIdx = 0; loopIdx < closedSpans.length; loopIdx++) {
      const [sIdx, jIdx] = closedSpans[loopIdx]
      const span = blocks.slice(sIdx + 1, jIdx)
      const p1InSpan = span.filter((b) => Number(b.path ?? 0) === 1)
      if (span.length === 0 || p1InSpan.length === 0) {
        return `Multi-loop Split/Merge invariant failed on flows[${fi}] Loop ${loopIdx + 1}: no Path B (path: 1) blocks were placed between Split (index ${sIdx}) and P35_AppDSPJoin (index ${jIdx}). Re-call generate_helix_preset placing parallel Branch B blocks (with path: 1) inside every Split -> P35_AppDSPJoin loop.`
      }
    }
  }

  return undefined
}

export function applyGenerateHelixPreset(
  input: Record<string, unknown>,
  opts: ModifyHelixTemplateOptions,
  onHspGenerated?: (hsp: HspResult) => void
): Record<string, unknown> {
  const lockedGenBlock = guardLockedGenerateHelixPreset(opts)
  if (lockedGenBlock) {
    return lockedGenBlock
  }
  const isLocal = opts.provider === 'local'
  const targetVersion = opts.targetVersion || getDefaultVersion()
  const rawSpec = input as unknown as HighLevelPresetSpec
  const spec = structuredClone(rawSpec)
  if (typeof (spec as unknown as { flows?: unknown }).flows === 'string') {
    const rawFlowsVal = (spec as unknown as { flows?: unknown }).flows
    const parsedFlows =
      extractBalancedJsonArray(rawFlowsVal) ?? parseLenientJsonArray(rawFlowsVal)
    if (Array.isArray(parsedFlows)) {
      spec.flows = parsedFlows as HighLevelPresetSpec['flows']
    }
  }
  if (Array.isArray(spec.flows)) {
    spec.flows = coalesceParallelSubflows(spec.flows) as HighLevelPresetSpec['flows']
    // [hx-48block-pathgrouped-inspan-v4-5]
    for (const fl of spec.flows) {
      if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length < 3) continue
      const isSp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
        Boolean(b && (b.type === 'split' || normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')))
      const isJn = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
        Boolean(b && (b.type === 'join' || normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'))
      const sIdx = fl.blocks.findIndex(isSp)
      const jIdx = sIdx >= 0 ? fl.blocks.findIndex((b, idx) => idx > sIdx && isJn(b)) : -1
      if (sIdx >= 0 && jIdx > sIdx) {
        const hasP1InSpan = fl.blocks.slice(sIdx + 1, jIdx).some((b) => b && b.path === 1)
        const hasLaterSplit = fl.blocks.slice(jIdx + 1).some(isSp)
        const trailingP1 = fl.blocks.slice(jIdx + 1).filter((b) => b && b.path === 1)
        if (!hasP1InSpan && !hasLaterSplit && trailingP1.length > 0) {
          const trailingNonP1 = fl.blocks.slice(jIdx + 1).filter((b) => !b || b.path !== 1)
          fl.blocks = [
            ...fl.blocks.slice(0, jIdx),
            ...trailingP1,
            fl.blocks[jIdx],
            ...trailingNonP1,
          ]
        }
      }
    }
  }
  if (Array.isArray(spec.flows)) {
    for (const fl of spec.flows) {
      if (!fl || typeof fl !== 'object') continue
      const flRec = fl as unknown as Record<string, unknown>
      if (typeof flRec.inputModelId === 'string' && /^(?:C63|P35)_Output/i.test(flRec.inputModelId)) {
        if (typeof flRec.outputModelId !== 'string' || !flRec.outputModelId.trim()) {
          flRec.outputModelId = flRec.inputModelId
        }
        flRec.inputModelId = 'C63_InputNone'
      }
    }
  }
  const genUserIntentText =
    opts.messages && opts.messages.length > 0
      ? opts.messages
          .filter((m) => m.role === 'user')
          .slice(-2)
          .map((m) => stripPresetContext(m.content))
          .join('\n')
      : stripPresetContext(opts.latestUserMessage ?? '')
  const userWantsWdw = userRequestsWdwTopology(genUserIntentText)
  if (spec.topology === 'wdw' && !userWantsWdw) {
    spec.topology = 'standard'
  }
  if (!spec.topology && userWantsWdw) {
    spec.topology = 'wdw'
  }
  const wantsPath1IntoPath2 =
    !userWantsWdw &&
    (/\b(?:path\s*1|flow\s*1)\b[\s\S]{0,60}\b(?:into|to|feeds?)\b[\s\S]{0,40}\b(?:path\s*2|flow\s*2)\b/i.test(
      genUserIntentText
    ) ||
      /\bbridged?\s+(?:onto|into|to)\s+(?:path|flow)\s*2[ab]?\b/i.test(genUserIntentText))
  if (wantsPath1IntoPath2 && Array.isArray(spec.flows) && spec.flows.length >= 2) {
    const f0Rec = spec.flows[0] as unknown as Record<string, unknown>
    const f1Rec = spec.flows[1] as unknown as Record<string, unknown>
    if (!f0Rec.outputModelId || String(f0Rec.outputModelId) === 'C63_OutputHost') {
      f0Rec.outputModelId = 'P35_OutputPath2A'
    }
    if (String(f1Rec.inputModelId ?? '') === 'C63_InputHost') {
      f1Rec.inputModelId = 'C63_InputNone'
    }
  }
  if (spec.topology === 'wdw') {
    const splitPref = parseRequestedWdwSplitPreference(genUserIntentText)
    if (!spec.flow0SplitModelId && splitPref.flow0SplitModelId) {
      spec.flow0SplitModelId = splitPref.flow0SplitModelId
      if (!spec.flow0SplitParams && splitPref.flow0SplitParams) {
        spec.flow0SplitParams = splitPref.flow0SplitParams
      }
    }
    if (!spec.flow1SplitModelId && splitPref.flow1SplitModelId) {
      spec.flow1SplitModelId = splitPref.flow1SplitModelId
      if (!spec.flow1SplitParams && splitPref.flow1SplitParams) {
        spec.flow1SplitParams = splitPref.flow1SplitParams
      }
    }
  }
  const allowSymWhammy = userRequestsSymmetricWhammyBar(genUserIntentText)
  const allowDryStart = userRequestsWhammyDryStart(genUserIntentText)
  const allowExplicitJoinPan = userRequestsExplicitJoinPan(genUserIntentText)
  const allowExplicitJoinMasterLevel = userRequestsExplicitJoinMasterLevel(genUserIntentText)
  const wantsQuarterTap = /\b(?:1\/4|quarter[-\s]*note)\b/i.test(genUserIntentText)
  const wantsDottedEighthTap = /\b(?:dotted[-\s]*(?:eighth|8th)|1\/8\s*d|\.8)\b/i.test(
    genUserIntentText
  )
  const whammyPreWarnings: string[] = []
  const wantsDualInputs =
    /\b(?:dual[-\s]*(?:input|guitar|mic|vocal)|two[-\s]*(?:input|guitar|mic)|2[-\s]*input)\b/i.test(
      genUserIntentText
    )
  const wantsExplicitSplit =
    /\b(?:split\s*y|y[-\s]*split|parallel\s+split|crossover\s+split|split\s*a\/b|split\s*xover)\b/i.test(
      genUserIntentText
    )
  if (Array.isArray(spec.flows)) {
    for (const fl of spec.flows) {
      if (!fl || !Array.isArray(fl.blocks)) continue
      const hasSplit = fl.blocks.some(
        (b) =>
          b &&
          (b.type === 'split' ||
            normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
      )
      const joinIdx = fl.blocks.findIndex(
        (b) =>
          b &&
          (b.type === 'join' ||
            normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
      )
      const hasPath1BeforeJoin =
        joinIdx >= 0 && fl.blocks.some((b, idx) => idx < joinIdx && b && b.path === 1)
      if (!hasSplit && joinIdx >= 0 && hasPath1BeforeJoin && (!wantsDualInputs || wantsExplicitSplit)) {
        const splitModelId = /\b(?:crossover|xover)\b/i.test(genUserIntentText)
          ? 'P35_AppDSPSplitXOver'
          : 'P35_AppDSPSplitY'
        const firstP1Idx = fl.blocks.findIndex((b, idx) => idx < joinIdx && b && b.path === 1)
        const firstP1Pos = fl.blocks[firstP1Idx]?.position
        let insertIdx = firstP1Idx
        if (typeof firstP1Pos === 'number') {
          const samePosIdx = fl.blocks.findIndex(
            (b, idx) => idx <= firstP1Idx && b && b.position === firstP1Pos
          )
          if (samePosIdx >= 0) insertIdx = samePosIdx
          for (let k = insertIdx; k < fl.blocks.length; k++) {
            const kb = fl.blocks[k]
            if (kb && typeof kb.position === 'number' && kb.position >= firstP1Pos) {
              kb.position += 1
            }
          }
        }
        fl.blocks.splice(insertIdx, 0, {
          modelId: splitModelId,
          type: 'split',
          enabled: true,
          path: 0,
          ...(typeof firstP1Pos === 'number' ? { position: firstP1Pos } : {}),
        })
        delete fl.path1InputModelId
        if (!spec.topology || spec.topology === 'standard') {
          spec.topology = 'parallel_join'
        }
        whammyPreWarnings.push(
          `Auto-inserted ${splitModelId} before parallel branch blocks so P35_AppDSPJoin wires as parallel_split_join.`
        )
      }
    }
  }

  const userExplicitlyWantsDualInputs =
    /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
      genUserIntentText
    )
  if (
    !userExplicitlyWantsDualInputs &&
    !userWantsWdw &&
    Array.isArray(spec.flows) &&
    spec.flows[0] &&
    (wantsExplicitSplit || /^parallel_split_join$/i.test(String(spec.topology ?? '')))
  ) {
    if (spec.flows[0].path1InputModelId) {
      delete spec.flows[0].path1InputModelId
      delete spec.flows[0].path1InputParams
      whammyPreWarnings.push(
        'Stripped unrequested Path 1B Host input on single-input Split preset.'
      )
    }
  }

  const advCompiledWarnings = compileDeterministicAdvancedSplits(
    spec as unknown as Record<string, unknown>,
    genUserIntentText,
    {
      targetVersion: opts.targetVersion,
      inspectedModelIds: opts.inspectedModelIds,
    }
  )
  if (advCompiledWarnings.length > 0) {
    whammyPreWarnings.push(...advCompiledWarnings)
  }
  const isOneIntoTwoPrompt =
    /\b(?:1[-\s]*into[-\s]*2|one[-\s]*into[-\s]*two|unmerged\s+(?:parallel\s+)?split|unjoined\s+(?:parallel\s+)?split)\b/i.test(
      genUserIntentText
    ) ||
    (/\b(?:omit|without|no)\s+(?:a\s+|any\s+|the\s+)?(?:merge|join|mixer|P35_AppDSPJoin)\b/i.test(
      genUserIntentText
    ) &&
      /\b(?:split|parallel|path\s*1?b)\b/i.test(genUserIntentText)) ||
    /\bseparate\s+path\s*(?:1?a)\s+(?:and|&)\s+(?:path\s*)?(?:1?b)\s+(?:host\s+)?outputs?\b/i.test(
      genUserIntentText
    )
  const flow0HasMultiSplitLoops =
    Array.isArray(spec.flows) &&
    Boolean(spec.flows[0]) &&
    Array.isArray(spec.flows[0].blocks) &&
    (spec.flows[0].blocks.filter(
      (b) =>
        b &&
        (b.type === 'split' ||
          normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
    ).length >= 2 ||
      spec.flows[0].blocks.filter(
        (b) =>
          b &&
          (b.type === 'join' ||
            normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
      ).length >= 2)

  // Fix 3: Fold misplaced or phantom 2-flow Split Y branches back into flows[0] (Case 2)
  // Never fold when combined block count exceeds a single flow's 24-slot (12+12) capacity!
  if (
    Array.isArray(spec.flows) &&
    spec.flows.length === 2 &&
    (spec.flows[0]?.blocks?.length ?? 0) + (spec.flows[1]?.blocks?.length ?? 0) <= 24 &&
    !(wantsDualInputs && userExplicitlyWantsDualInputs) &&
    !userWantsWdw &&
    !isOneIntoTwoPrompt &&
    !flow0HasMultiSplitLoops &&
    (wantsExplicitSplit ||
      /^(?:parallel_join|parallel_split_join)$/i.test(String(spec.topology ?? ''))) &&
    !/\b(?:path|flow)\s*2[ab]?\b/i.test(genUserIntentText)
  ) {
    const f0 = spec.flows[0]
    const f1 = spec.flows[1]
    if (f0 && f1 && Array.isArray(f0.blocks) && Array.isArray(f1.blocks)) {
      f1.blocks = f1.blocks.filter((b) => {
        const m = normalizeRoutingModelAlias(String(b?.modelId ?? ''))
        if (/^(?:P35|C63)_(?:Output|Input)/.test(m)) return false
        if (b?.type === 'split' || b?.type === 'join' || /^P35_AppDSP(?:Split|Join)/.test(m)) {
          return false
        }
        return true
      })
      const f0JoinIdx = f0.blocks.findIndex(
        (b) =>
          b &&
          (b.type === 'join' ||
            normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
      )
      if (f0JoinIdx >= 0) {
        const sharedCats = new Set(['cab', 'modulation', 'delay', 'reverb'])
        const f1HasAnyAmp = f1.blocks.some(
          (b) => b && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
        )
        const f0PreJoinIds = new Set(
          f0.blocks
            .slice(0, f0JoinIdx)
            .filter((b) => sharedCats.has(String(b.type ?? '').toLowerCase()) || sharedCats.has(String(getModel(b.modelId)?.category ?? '').toLowerCase()))
            .map((b) => b.modelId)
        )
        const f0HasPath1Blocks = f0.blocks.some((b) => b && b.path === 1)
        const postJoinShared: HighLevelPresetSpec['flows'][number]['blocks'] = []
        const f1BranchBlocks: HighLevelPresetSpec['flows'][number]['blocks'] = []
        for (const b1 of f1.blocks) {
          if (!b1 || typeof b1.modelId !== 'string') continue
          const cat = String(getModel(b1.modelId)?.category ?? b1.type ?? '').toLowerCase()
          const isPostJoinSharedEffect =
            sharedCats.has(cat) &&
            (f0PreJoinIds.has(b1.modelId) || (f0HasPath1Blocks && !f1HasAnyAmp && cat !== 'cab'))
          if (isPostJoinSharedEffect) {
            if (!postJoinShared.some((s) => s.modelId === b1.modelId)) {
              postJoinShared.push({ ...b1, path: 0 })
            }
          } else {
            f1BranchBlocks.push({ ...b1, path: 1 })
          }
        }
        // Remove duplicated shared blocks from f0 pre-join if they were moved post-join
        const movedIds = new Set(postJoinShared.map((s) => s.modelId))
        f0.blocks = f0.blocks.filter((b, idx) => !(idx < f0JoinIdx && movedIds.has(b.modelId)))
        const newJoinIdx = f0.blocks.findIndex(
          (b) =>
            b &&
            (b.type === 'join' ||
              normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
        )
        if (newJoinIdx >= 0) {
          f0.blocks.splice(newJoinIdx, 0, ...f1BranchBlocks)
          f0.blocks.splice(newJoinIdx + f1BranchBlocks.length + 1, 0, ...postJoinShared)
        }
        for (const b of f0.blocks) {
          delete b.position
        }
        const hasSplitNow = f0.blocks.some(
          (b) =>
            b &&
            (b.type === 'split' ||
              normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
        )
        if (!hasSplitNow) {
          const splitId = /\b(?:crossover|xover)\b/i.test(genUserIntentText)
            ? 'P35_AppDSPSplitXOver'
            : 'P35_AppDSPSplitY'
          const firstP1 = f0.blocks.findIndex((b) => b && b.path === 1)
          const insertAt = firstP1 >= 0 ? firstP1 : 0
          f0.blocks.splice(insertAt, 0, {
            modelId: splitId,
            type: 'split',
            enabled: true,
            path: 0,
          })
        }
        delete f0.path1InputModelId
        f0.outputModelId = 'C63_OutputHost'
        spec.flows = [f0]
        spec.topology = 'parallel_join'
        whammyPreWarnings.push(
          'Folded misplaced 2-flow Split Y branches back into flows[0] as parallel_split_join.'
        )
      } else if (f1.blocks.length === 0) {
        delete f0.path1InputModelId
        f0.outputModelId = 'C63_OutputHost'
        spec.flows = [f0]
        spec.topology = 'parallel_join'
        whammyPreWarnings.push(
          'Dropped empty unrequested flows[1] on single-path parallel Split rig.'
        )
      } else {
        const f1HasAmp = f1.blocks.some(
          (b) => b && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
        )
        if (f1HasAmp) {
          let lastBranchOnF1 = -1
          for (let k = 0; k < f1.blocks.length; k++) {
            const b1 = f1.blocks[k]
            const cat = String(getModel(b1?.modelId ?? '')?.category ?? b1?.type ?? '').toLowerCase()
            if (cat === 'amp' || cat === 'cab' || cat === 'distortion' || cat === 'dynamics') {
              lastBranchOnF1 = k
            }
          }
          for (let k = 0; k < f1.blocks.length; k++) {
            const nb = { ...f1.blocks[k], path: (k <= lastBranchOnF1 ? 1 : 0) as 0 | 1 }
            delete nb.position
            f0.blocks.push(nb)
          }
          for (const b of f0.blocks) {
            if (b) delete b.position
          }
          delete f0.path1InputModelId
          f0.outputModelId = 'C63_OutputHost'
          spec.flows = [f0]
          spec.topology = 'parallel_join'
          whammyPreWarnings.push(
            'Folded unjoined 2-flow parallel amp branch back into flows[0].'
          )
        } else if (
          (wantsExplicitSplit ||
            /^parallel_split_join$/i.test(String(spec.topology ?? ''))) &&
          f0.blocks.length + f1.blocks.length <= 9
        ) {
          const splitId = /\b(?:crossover|xover)\b/i.test(genUserIntentText)
            ? 'P35_AppDSPSplitXOver'
            : 'P35_AppDSPSplitY'
          const hasSplit = f0.blocks.some(
            (b) =>
              b &&
              (b.type === 'split' ||
                normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
          )
          if (!hasSplit) {
            f0.blocks.unshift({
              modelId: splitId,
              type: 'split',
              enabled: true,
              path: 0,
            })
          }
          for (const b1 of f1.blocks) {
            if (!b1) continue
            const nb = { ...b1, path: 1 as const }
            delete nb.position
            f0.blocks.push(nb)
          }
          f0.blocks.push({
            modelId: 'P35_AppDSPJoin',
            type: 'join',
            enabled: true,
            path: 0,
          })
          for (const b of f0.blocks) {
            if (b) delete b.position
          }
          delete f0.path1InputModelId
          f0.outputModelId = 'C63_OutputHost'
          spec.flows = [f0]
          spec.topology = 'parallel_join'
          whammyPreWarnings.push(
            `Folded 2-flow parallel Path B blocks into flows[0] between ${splitId} and P35_AppDSPJoin.`
          )
        } else if (f0.blocks.length + f1.blocks.length <= 11) {
          for (const b1 of f1.blocks) {
            if (!b1) continue
            const nb = { ...b1, path: 0 as const }
            delete nb.position
            f0.blocks.push(nb)
          }
          for (const b of f0.blocks) {
            if (b) delete b.position
          }
          delete f0.path1InputModelId
          f0.outputModelId = 'C63_OutputHost'
          spec.flows = [f0]
          spec.topology = 'parallel_join'
          whammyPreWarnings.push(
            'Folded unrequested flows[1] post-FX back onto single-path flows[0].'
          )
        }
      }
    }
  }

  // Fix 3a: Auto-complete missing Split / Join & consolidate shared post-join Cab on flows[0] (Cases 2 & 4)
  const wantsExplicitJoin =
    !/\b(?:omit|without|no)\s+(?:merge|join)\b|\b1-into-2\b/i.test(genUserIntentText) &&
    (/\b(?:merg(?:e|ed|ing)\b|join(?:ed|ing)?\b|P35_AppDSPJoin)\b/i.test(genUserIntentText) ||
      /^(?:parallel_join|parallel_split_join)$/i.test(String(spec.topology ?? '')))
  const wantsSharedPostJoinCab =
    /\b(?:merg(?:e|ed|ing)|join(?:ed|ing)?|P35_AppDSPJoin)\b[^.\n]{0,90}\b(?:into\s+(?:a\s+|an\s+|the\s+)?(?:shared\s+|stereo\s+|dual\s+)*(?:\d+x\d+\s+)?[\w\s-]{0,25}?cabs?\b)|\bshared\s+(?:post[-\s]*(?:join|merge)\s+)?(?:dual\s+)?cabs?\b/i.test(
      genUserIntentText
    )

  // Fix 3-canonical: Deterministic Role-Based Single-Instrument Parallel Split -> Branch A/B -> Join -> Shared Cab -> Post-FX Compiler
  if (
    Array.isArray(spec.flows) &&
    spec.flows.length >= 1 &&
    !userWantsWdw &&
    !userExplicitlyWantsDualInputs &&
    (wantsExplicitSplit || /^parallel_split_join$/i.test(String(spec.topology ?? ''))) &&
    wantsExplicitJoin
  ) {
    const cf0 = spec.flows[0]
    if (cf0 && Array.isArray(cf0.blocks)) {
      const isCSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
        Boolean(
          b &&
            (b.type === 'split' ||
              normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
        )
      const isCJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
        Boolean(
          b &&
            (b.type === 'join' ||
              normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
        )
      const getCCat = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
        String(getModel(b?.modelId ?? '')?.category ?? b?.type ?? '').toLowerCase()
      const isCAmp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
        Boolean(b && (b.type === 'amp' || getCCat(b) === 'amp'))
      const isCCab = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
        Boolean(b && (b.type === 'cab' || getCCat(b) === 'cab'))

      const splitCount = cf0.blocks.filter(isCSplit).length
      const joinCount = cf0.blocks.filter(isCJoin).length
      if (splitCount <= 1 && joinCount <= 1) {
        let mutatedCanonical = false
        if (cf0.path1InputModelId) {
          delete cf0.path1InputModelId
          delete cf0.path1InputParams
          mutatedCanonical = true
        }
        if (spec.flows.length === 1) {
          if (cf0.path1OutputModelId) {
            delete cf0.path1OutputModelId
            delete cf0.path1OutputParams
            mutatedCanonical = true
          }
          cf0.outputModelId = 'C63_OutputHost'
          if (spec.topology !== 'parallel_join') {
            spec.topology = 'parallel_join'
            mutatedCanonical = true
          }
        }

        // 1. Guarantee Split block exists before parallel branches (even when path:1 has 0 blocks & only 1 amp was emitted)
        let csIdx = cf0.blocks.findIndex(isCSplit)
        if (csIdx < 0) {
          const splitPref = parseRequestedWdwSplitPreference(genUserIntentText)
          const splitModelId =
            splitPref.flow0SplitModelId ??
            (/\b(?:crossover|x-?over)\b/i.test(genUserIntentText)
              ? 'P35_AppDSPSplitXOver'
              : /\bsplit\s*a\/b\b/i.test(genUserIntentText)
                ? 'P35_AppDSPSplitAB'
                : /\bdynamic\s+split|split\s+dynamic\b/i.test(genUserIntentText)
                  ? 'P35_AppDSPSplitDyn'
                  : 'P35_AppDSPSplitY')
          const firstP1 = cf0.blocks.findIndex((b) => b && b.path === 1)
          const firstAmp = cf0.blocks.findIndex(isCAmp)
          let insAt = 0
          if (firstAmp >= 0) {
            const prevCat = firstAmp > 0 ? getCCat(cf0.blocks[firstAmp - 1]) : ''
            const ampBranchStart =
              firstAmp > 0 && (prevCat === 'distortion' || prevCat === 'dynamics' || prevCat === 'eq')
                ? firstAmp - 1
                : firstAmp
            insAt = firstP1 >= 0 ? Math.min(firstP1, ampBranchStart) : ampBranchStart
          } else if (firstP1 >= 0) {
            insAt = firstP1
          }
          cf0.blocks.splice(insAt, 0, {
            modelId: splitModelId,
            type: 'split',
            enabled: true,
            path: 0,
            ...(splitPref.flow0SplitParams ? { params: splitPref.flow0SplitParams } : {}),
          })
          csIdx = insAt
          mutatedCanonical = true
          whammyPreWarnings.push(
            `Auto-inserted missing ${splitModelId} on flows[0] for parallel Split -> Merge routing.`
          )
        }

        // 2. If 2+ amps were placed serially on path:0 with 0 amps on path:1, partition the 2nd amp (+ its drive) onto path:1
        let cjIdx = cf0.blocks.findIndex((b, idx) => idx > csIdx && isCJoin(b))
        const initSpanEnd = cjIdx > csIdx ? cjIdx : cf0.blocks.length
        const p0AmpIdxs: number[] = []
        const p1AmpIdxs: number[] = []
        for (let k = csIdx + 1; k < initSpanEnd; k++) {
          const kb = cf0.blocks[k]
          if (!isCAmp(kb)) continue
          if (kb.path === 1) p1AmpIdxs.push(k)
          else p0AmpIdxs.push(k)
        }
        if (p0AmpIdxs.length >= 2 && p1AmpIdxs.length === 0) {
          const secondAmpIdx = p0AmpIdxs[1]
          cf0.blocks[secondAmpIdx] = { ...cf0.blocks[secondAmpIdx], path: 1 }
          const prevIdx = secondAmpIdx - 1
          if (prevIdx > p0AmpIdxs[0]) {
            const prevCat = getCCat(cf0.blocks[prevIdx])
            if (prevCat === 'distortion' || prevCat === 'dynamics' || prevCat === 'eq') {
              cf0.blocks[prevIdx] = { ...cf0.blocks[prevIdx], path: 1 }
            }
          }
          mutatedCanonical = true
        }

        // 3. Guarantee P35_AppDSPJoin exists after parallel branch blocks
        cjIdx = cf0.blocks.findIndex((b, idx) => idx > csIdx && isCJoin(b))
        if (cjIdx < 0) {
          let lastBranchIdx = csIdx
          for (let k = csIdx + 1; k < cf0.blocks.length; k++) {
            const kb = cf0.blocks[k]
            if (!kb) continue
            const kCat = getCCat(kb)
            if (
              kb.path === 1 ||
              isCAmp(kb) ||
              (!wantsSharedPostJoinCab && isCCab(kb)) ||
              (kCat === 'distortion' && lastBranchIdx === csIdx)
            ) {
              lastBranchIdx = k
            }
          }
          const insJoinAt = lastBranchIdx > csIdx ? lastBranchIdx + 1 : cf0.blocks.length
          cf0.blocks.splice(insJoinAt, 0, {
            modelId: 'P35_AppDSPJoin',
            type: 'join',
            enabled: true,
            path: 0,
          })
          cjIdx = insJoinAt
          mutatedCanonical = true
          whammyPreWarnings.push(
            'Auto-inserted missing P35_AppDSPJoin on flows[0] to merge parallel Split branches.'
          )
        }

        // 4. Consolidate Cabs & hoist post-cab modulation/delay/reverb trapped inside Split..Join
        csIdx = cf0.blocks.findIndex(isCSplit)
        cjIdx = csIdx >= 0 ? cf0.blocks.findIndex((b, idx) => idx > csIdx && isCJoin(b)) : -1
        if (wantsSharedPostJoinCab && csIdx >= 0 && cjIdx > csIdx) {
          const spanCabs = cf0.blocks.slice(csIdx + 1, cjIdx).filter(isCCab)
          if (spanCabs.length > 0) {
            const hasPostJoinCab = cf0.blocks.slice(cjIdx + 1).some(isCCab)
            cf0.blocks = cf0.blocks.filter((b, idx) => !(idx > csIdx && idx < cjIdx && isCCab(b)))
            cjIdx = cf0.blocks.findIndex((b, idx) => idx > csIdx && isCJoin(b))
            if (!hasPostJoinCab && cjIdx >= 0) {
              const sharedCab = { ...spanCabs[0], path: 0 as const }
              delete sharedCab.position
              if (!sharedCab.dualCabSlot && spanCabs.length >= 2 && spanCabs[1]) {
                sharedCab.dualCabSlot = {
                  modelId: spanCabs[1].modelId,
                  ...(spanCabs[1].params ? { params: spanCabs[1].params } : {}),
                }
              }
              cf0.blocks.splice(cjIdx + 1, 0, sharedCab)
            }
            mutatedCanonical = true
            whammyPreWarnings.push(
              'Consolidated per-branch cabs inside Split..Join into a shared post-join cab on flows[0].'
            )
          }
          csIdx = cf0.blocks.findIndex(isCSplit)
          cjIdx = csIdx >= 0 ? cf0.blocks.findIndex((b, idx) => idx > csIdx && isCJoin(b)) : -1
          if (csIdx >= 0 && cjIdx > csIdx) {
            const postFxCats = new Set(['modulation', 'delay', 'reverb'])
            const trappedPostFx: HighLevelPresetSpec['flows'][number]['blocks'] = []
            cf0.blocks = cf0.blocks.filter((b, idx) => {
              if (idx <= csIdx || idx >= cjIdx || !b) return true
              if (postFxCats.has(getCCat(b))) {
                const hoisted = { ...b, path: 0 as const }
                delete hoisted.position
                trappedPostFx.push(hoisted)
                return false
              }
              return true
            })
            if (trappedPostFx.length > 0) {
              cjIdx = cf0.blocks.findIndex((b, idx) => idx > csIdx && isCJoin(b))
              let insAfter = cjIdx
              for (let k = cjIdx + 1; k < cf0.blocks.length; k++) {
                if (isCCab(cf0.blocks[k])) insAfter = k
              }
              if (insAfter >= 0) {
                cf0.blocks.splice(insAfter + 1, 0, ...trappedPostFx)
                mutatedCanonical = true
              }
            }
          }
        }

        // 5. Recover inspected-but-dropped 2nd branch amp (+ branch boost) from get_helix_model_params
        csIdx = cf0.blocks.findIndex(isCSplit)
        cjIdx = csIdx >= 0 ? cf0.blocks.findIndex((b, idx) => idx > csIdx && isCJoin(b)) : -1
        const wantsParallelDualAmps =
          wantsSharedPostJoinCab ||
          /\b(?:bi-?amp|second\s+[\w\s-]{0,25}?amp|dual[-\s]*amps?|parallel\s+[\w\s-]{0,25}?amps?|path\s*1a\b[\s\S]{0,180}\bpath\s*1b\b)\b/i.test(
            genUserIntentText
          )
        if (wantsParallelDualAmps && csIdx >= 0 && cjIdx > csIdx) {
          const spanP0Amps = cf0.blocks
            .slice(csIdx + 1, cjIdx)
            .filter((b) => b && (b.path ?? 0) === 0 && isCAmp(b))
          const spanP1Amps = cf0.blocks
            .slice(csIdx + 1, cjIdx)
            .filter((b) => b && b.path === 1 && isCAmp(b))
          if ((spanP0Amps.length === 0) !== (spanP1Amps.length === 0)) {
            const missingPath: 0 | 1 = spanP1Amps.length === 0 ? 1 : 0
            const usedIds = new Set<string>()
            for (const fl of spec.flows) {
              for (const b of fl?.blocks ?? []) {
                if (b?.modelId) usedIds.add(b.modelId)
              }
            }
            const inspectedList = (
              Array.isArray(opts.inspectedModelIds) ? opts.inspectedModelIds : []
            ).map((id) => resolveCatalogModelId(id) ?? id)
            const unusedInspectedAmp = inspectedList.find((mid) => {
              if (usedIds.has(mid)) return false
              const m = getModel(mid)
              return Boolean(m && m.category === 'amp' && isModelAllowedForVersion(m, opts.targetVersion ?? getDefaultVersion()))
            })
            let unusedInspectedDist = inspectedList.find((mid) => {
              if (usedIds.has(mid)) return false
              const m = getModel(mid)
              return Boolean(
                m && m.category === 'distortion' && isModelAllowedForVersion(m, opts.targetVersion ?? getDefaultVersion())
              )
            })
            if (unusedInspectedDist && unusedInspectedDist.endsWith('Stereo')) {
              const monoDist = `${unusedInspectedDist.slice(0, -6)}Mono`
              const mm = getModel(monoDist)
              if (mm && isModelAllowedForVersion(mm, opts.targetVersion ?? getDefaultVersion())) {
                unusedInspectedDist = monoDist
              }
            }

            const toInsertBranch: HighLevelPresetSpec['flows'][number]['blocks'] = []
            if (unusedInspectedDist) {
              toInsertBranch.push({
                modelId: unusedInspectedDist,
                type: 'fx',
                enabled: true,
                path: missingPath,
              })
            } else if (
              missingPath === 1 &&
              /\bpath\s*1a\b[^.;\n]{0,70}\btreble\s+boost/i.test(genUserIntentText) &&
              /\bpath\s*1b\b[^.;\n]{0,70}\bclean\s+boost/i.test(genUserIntentText) &&
              usedIds.has('HD2_DistKinkyBoostMono') &&
              !usedIds.has('HD2_DistDerangedMasterMono') &&
              getModel('HD2_DistDerangedMasterMono')
            ) {
              for (let k = csIdx + 1; k < cjIdx; k++) {
                if (cf0.blocks[k]?.modelId === 'HD2_DistKinkyBoostMono') {
                  cf0.blocks[k] = {
                    modelId: 'HD2_DistDerangedMasterMono',
                    type: 'fx',
                    enabled: true,
                    path: 0,
                  }
                  break
                }
              }
              toInsertBranch.push({
                modelId: 'HD2_DistKinkyBoostMono',
                type: 'fx',
                enabled: true,
                path: 1,
                params: { Boost: true, Bright: true, Drive: 0.25 },
              })
            }

            if (unusedInspectedAmp) {
              toInsertBranch.push({
                modelId: unusedInspectedAmp,
                type: 'amp',
                enabled: true,
                path: missingPath,
              })
              cf0.blocks.splice(cjIdx, 0, ...toInsertBranch)
              mutatedCanonical = true
              whammyPreWarnings.push(
                `Recovered inspected parallel branch amp "${unusedInspectedAmp}" onto Path 1${missingPath === 0 ? 'A' : 'B'}.`
              )
            } else if (toInsertBranch.length > 0) {
              cf0.blocks.splice(cjIdx, 0, ...toInsertBranch)
              mutatedCanonical = true
            }
          }
        }

        // 6. Promote post-join / post-dual-cab *Mono modulation/delay/reverb to *Stereo & reset stale positions
        csIdx = cf0.blocks.findIndex(isCSplit)
        cjIdx = csIdx >= 0 ? cf0.blocks.findIndex((b, idx) => idx > csIdx && isCJoin(b)) : -1
        if (cjIdx >= 0) {
          const hasPostDualCab =
            cf0.blocks
              .slice(cjIdx + 1)
              .some(
                (b) =>
                  isCCab(b) &&
                  (Boolean(b?.dualCabSlot) ||
                    (typeof b?.params?.Pan === 'number' && Math.abs(Number(b.params.Pan) - 0.5) >= 0.05))
              ) ||
            /\bstereo\s+(?:dual\s+)?(?:\d+x\d+\s+)?[\w\s-]{0,20}?(?:cab|chorus|delay|reverb)\b/i.test(
              genUserIntentText
            )
          if (hasPostDualCab) {
            for (let k = cjIdx + 1; k < cf0.blocks.length; k++) {
              const kb = cf0.blocks[k]
              if (!kb || typeof kb.modelId !== 'string' || !kb.modelId.endsWith('Mono')) continue
              const kCat = getCCat(kb)
              if (kCat !== 'modulation' && kCat !== 'delay' && kCat !== 'reverb') continue
              const stId = `${kb.modelId.slice(0, -4)}Stereo`
              const stModel = getModel(stId)
              if (stModel && isModelAllowedForVersion(stModel, opts.targetVersion ?? getDefaultVersion())) {
                kb.modelId = stId
                mutatedCanonical = true
              }
            }
          }
        }

        if (mutatedCanonical) {
          for (const b of cf0.blocks) {
            if (b) delete b.position
          }
        }
      }
    }
  }

  if (
    Array.isArray(spec.flows) &&
    spec.flows.length >= 1 &&
    !userWantsWdw &&
    !isOneIntoTwoPrompt &&
    !flow0HasMultiSplitLoops &&
    !(wantsDualInputs && userExplicitlyWantsDualInputs) &&
    wantsExplicitSplit &&
    wantsExplicitJoin
  ) {
    const f0 = spec.flows[0]
    if (f0 && Array.isArray(f0.blocks)) {
      const isSplitBlk = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]) =>
        Boolean(b) &&
        (b.type === 'split' ||
          normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
      const isJoinBlk = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]) =>
        Boolean(b) &&
        (b.type === 'join' ||
          normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
      const isAmpBlk = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]) =>
        Boolean(b) && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
      const isCabBlk = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]) =>
        Boolean(b) && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')

      // Deduplicate nested Split blocks or stray duplicate Joins on flows[0] to prevent encoder retry loops
      let openF0Split = false
      let closedF0Spans = 0
      let droppedDupRouting = false
      f0.blocks = f0.blocks.filter((b, idx) => {
        if (!b) return false
        if (isSplitBlk(b)) {
          if (openF0Split) {
            droppedDupRouting = true
            return false
          }
          openF0Split = true
          return true
        }
        if (isJoinBlk(b)) {
          if (!openF0Split && closedF0Spans > 0 && !f0.blocks.slice(idx + 1).some((x) => x?.path === 1)) {
            droppedDupRouting = true
            return false
          }
          openF0Split = false
          closedF0Spans += 1
          return true
        }
        return true
      })
      if (droppedDupRouting) {
        for (const b of f0.blocks) {
          if (b) delete b.position
        }
        whammyPreWarnings.push('Removed duplicate nested Split/Join routing block on flows[0].')
      }

      // If 2 amps were emitted serially on path: 0 with zero path: 1 blocks, move Amp 2 branch to path: 1
      if (!f0.blocks.some((b) => b && b.path === 1)) {
        const ampIdxs: number[] = []
        f0.blocks.forEach((b, idx) => {
          if (isAmpBlk(b)) ampIdxs.push(idx)
        })
        if (ampIdxs.length === 2) {
          const [a1, a2] = ampIdxs
          const prevCat = String(getModel(f0.blocks[a2 - 1]?.modelId ?? '')?.category ?? '').toLowerCase()
          const bStart = a2 - 1 > a1 && (prevCat === 'distortion' || prevCat === 'dynamics') ? a2 - 1 : a2
          const bEnd = a2 + 1 < f0.blocks.length && isCabBlk(f0.blocks[a2 + 1]) ? a2 + 1 : a2
          for (let k = bStart; k <= bEnd; k++) {
            if (f0.blocks[k]) f0.blocks[k].path = 1
          }
          for (const b of f0.blocks) {
            if (b) delete b.position
          }
        }
      }

      // Insert missing Split before parallel branches
      if (f0.blocks.some((b) => b && b.path === 1) && !f0.blocks.some(isSplitBlk)) {
        const splitPref = parseRequestedWdwSplitPreference(genUserIntentText)
        const splitModelId =
          splitPref.flow0SplitModelId ??
          (/\b(?:crossover|x-?over|P35_AppDSPSplitXOver)\b/i.test(genUserIntentText)
            ? 'P35_AppDSPSplitXOver'
            : 'P35_AppDSPSplitY')
        const firstP1Idx = f0.blocks.findIndex((b) => b && b.path === 1)
        const firstP1Pos = f0.blocks[firstP1Idx]?.position
        let insertAt = firstP1Idx
        if (typeof firstP1Pos === 'number') {
          const samePosIdx = f0.blocks.findIndex(
            (b, idx) => idx <= firstP1Idx && b && (b.path ?? 0) === 0 && b.position === firstP1Pos
          )
          if (samePosIdx >= 0) insertAt = samePosIdx
        } else {
          const firstAmpIdx = f0.blocks.findIndex((b, idx) => idx < firstP1Idx && isAmpBlk(b))
          if (firstAmpIdx >= 0) {
            const preAmpCat = String(
              getModel(f0.blocks[firstAmpIdx - 1]?.modelId ?? '')?.category ?? ''
            ).toLowerCase()
            insertAt =
              firstAmpIdx > 0 && (preAmpCat === 'distortion' || preAmpCat === 'dynamics')
                ? firstAmpIdx - 1
                : firstAmpIdx
          }
        }
        f0.blocks.splice(insertAt, 0, {
          modelId: splitModelId,
          type: 'split',
          enabled: true,
          path: 0,
          ...(splitPref.flow0SplitParams ? { params: splitPref.flow0SplitParams } : {}),
        })
        delete f0.path1InputModelId
        whammyPreWarnings.push(
          `Auto-inserted missing ${splitModelId} on flows[0] before parallel dual-amp branches.`
        )
      }

      // Insert missing P35_AppDSPJoin after parallel branches
      let sIdx = f0.blocks.findIndex(isSplitBlk)
      let jIdx = sIdx >= 0 ? f0.blocks.findIndex((b, idx) => idx > sIdx && isJoinBlk(b)) : -1
      if (sIdx >= 0 && jIdx < 0 && f0.blocks.slice(sIdx + 1).some((b) => b && b.path === 1)) {
        const p1Idxs: number[] = []
        let maxP1Pos: number | undefined
        for (let k = sIdx + 1; k < f0.blocks.length; k++) {
          const kb = f0.blocks[k]
          if (kb && kb.path === 1) {
            p1Idxs.push(k)
            if (typeof kb.position === 'number') {
              maxP1Pos = maxP1Pos === undefined ? kb.position : Math.max(maxP1Pos, kb.position)
            }
          }
        }
        const lastP1Idx = p1Idxs[p1Idxs.length - 1]
        let lastBranchIdx = lastP1Idx
        for (let k = sIdx + 1; k < f0.blocks.length; k++) {
          const kb = f0.blocks[k]
          if (!kb) continue
          if (
            kb.path === 1 ||
            isAmpBlk(kb) ||
            (maxP1Pos !== undefined && typeof kb.position === 'number' && kb.position <= maxP1Pos) ||
            k < lastP1Idx
          ) {
            if (k > lastBranchIdx) lastBranchIdx = k
          }
        }
        f0.blocks.splice(lastBranchIdx + 1, 0, {
          modelId: 'P35_AppDSPJoin',
          type: 'join',
          enabled: true,
          path: 0,
        })
        for (const b of f0.blocks) {
          if (b) delete b.position
        }
        delete f0.path1InputModelId
        if (spec.flows.length === 1) {
          spec.topology = 'parallel_join'
        }
        whammyPreWarnings.push(
          'Auto-inserted missing P35_AppDSPJoin on flows[0] to merge parallel Split branches.'
        )
      }

      // Consolidate per-branch Cabs inside Split..Join into one shared post-join Cab
      sIdx = f0.blocks.findIndex(isSplitBlk)
      jIdx = sIdx >= 0 ? f0.blocks.findIndex((b, idx) => idx > sIdx && isJoinBlk(b)) : -1
      if (wantsSharedPostJoinCab && sIdx >= 0 && jIdx > sIdx) {
        const spanCabs = f0.blocks.slice(sIdx + 1, jIdx).filter(isCabBlk)
        if (spanCabs.length > 0) {
          const hasPostJoinCab = f0.blocks.slice(jIdx + 1).some(isCabBlk)
          f0.blocks = f0.blocks.filter((b, idx) => !(idx > sIdx && idx < jIdx && isCabBlk(b)))
          const newJIdx = f0.blocks.findIndex((b, idx) => idx > sIdx && isJoinBlk(b))
          if (!hasPostJoinCab && newJIdx >= 0) {
            const sharedCab = { ...spanCabs[0], path: 0 as const }
            delete sharedCab.position
            f0.blocks.splice(newJIdx + 1, 0, sharedCab)
          }
          // Also hoist any post-cab modulation/delay/reverb trapped inside Split..Join when merging into shared cab + post-FX
          const curS = f0.blocks.findIndex(isSplitBlk)
          const curJ = curS >= 0 ? f0.blocks.findIndex((b, idx) => idx > curS && isJoinBlk(b)) : -1
          if (curS >= 0 && curJ > curS) {
            const postJoinFxCats = new Set(['modulation', 'delay', 'reverb'])
            const trappedFx: HighLevelPresetSpec['flows'][number]['blocks'] = []
            f0.blocks = f0.blocks.filter((b, idx) => {
              if (idx <= curS || idx >= curJ || !b) return true
              const cat = String(getModel(b.modelId)?.category ?? b.type ?? '').toLowerCase()
              if (postJoinFxCats.has(cat)) {
                const hoisted = { ...b, path: 0 as const }
                delete hoisted.position
                trappedFx.push(hoisted)
                return false
              }
              return true
            })
            if (trappedFx.length > 0) {
              const latestJ = f0.blocks.findIndex((b, idx) => idx > curS && isJoinBlk(b))
              let insertAfter = latestJ
              for (let k = latestJ + 1; k < f0.blocks.length; k++) {
                if (isCabBlk(f0.blocks[k])) insertAfter = k
              }
              if (insertAfter >= 0) {
                f0.blocks.splice(insertAfter + 1, 0, ...trappedFx)
              }
            }
          }
          for (const b of f0.blocks) {
            if (b) delete b.position
          }
          whammyPreWarnings.push(
            'Consolidated per-branch cabs inside Split..Join into a shared post-join cab on flows[0].'
          )
        }
      }
    }
  }

  // Fix 3a-xover: Apply inferred Crossover Reverse polarity & Frequency on any P35_AppDSPSplitXOver block
  if (Array.isArray(spec.flows) && spec.flows.length >= 1) {
    const xoverPref = parseRequestedWdwSplitPreference(genUserIntentText)
    const explicitReverseOff = /\breverse\s*[:=]?\s*(?:off|false)\b/i.test(genUserIntentText)
    for (let fi = 0; fi < spec.flows.length; fi++) {
      const fl = spec.flows[fi]
      if (!fl || !Array.isArray(fl.blocks)) continue
      const prefParams = fi === 0 ? xoverPref.flow0SplitParams : xoverPref.flow1SplitParams
      const wantRev =
        prefParams?.Reverse === true ||
        (fi === 0 && xoverPref.flow0SplitParams?.Reverse === true)
      const wantFreq =
        typeof prefParams?.Frequency === 'number'
          ? prefParams.Frequency
          : fi === 0 && typeof xoverPref.flow0SplitParams?.Frequency === 'number'
            ? xoverPref.flow0SplitParams.Frequency
            : undefined
      for (const blk of fl.blocks) {
        if (!blk) continue
        if (normalizeRoutingModelAlias(String(blk.modelId ?? '')) !== 'P35_AppDSPSplitXOver') {
          continue
        }
        const sp = { ...(blk.params ?? {}) }
        if (wantFreq !== undefined && sp.Frequency === undefined) {
          sp.Frequency = wantFreq
        }
        if (wantRev && !explicitReverseOff && sp.Reverse !== true) {
          sp.Reverse = true
          whammyPreWarnings.push(
            `Set Reverse: true on flow[${fi}] P35_AppDSPSplitXOver so lows route to Path ${fi + 1}A and highs route to Path ${fi + 1}B.`
          )
        }
        if (Object.keys(sp).length > 0) blk.params = sp
      }
    }
  }

  // Fix 3b: Single-Flow Parallel Dual-Amp Span Normalization (prevent series re-amping & triple cab/FX duplication)
  if (
    Array.isArray(spec.flows) &&
    spec.flows.length === 1 &&
    !userWantsWdw &&
    !isOneIntoTwoPrompt &&
    !flow0HasMultiSplitLoops
  ) {
    const f0 = spec.flows[0]
    if (f0 && Array.isArray(f0.blocks)) {
      const isSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]) =>
        Boolean(b) &&
        (b.type === 'split' ||
          normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
      const isJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]) =>
        Boolean(b) &&
        (b.type === 'join' ||
          normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
      const isAmp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]) =>
        Boolean(b) && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
      const isCab = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]) =>
        Boolean(b) && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')

      let sIdx = f0.blocks.findIndex(isSplit)
      const jIdx = sIdx >= 0 ? f0.blocks.findIndex((b, idx) => idx > sIdx && isJoin(b)) : -1
      if (sIdx >= 0 && jIdx > sIdx) {
        let changedParallelSpan = false
        const preBlocks = f0.blocks.slice(0, sIdx)
        const initSpan = f0.blocks.slice(sIdx + 1, jIdx)
        const preAmpIdx = preBlocks.findIndex(isAmp)
        const spanP0HasAmp = initSpan.some((b) => (b.path ?? 0) === 0 && isAmp(b))
        const spanP1HasAmp = initSpan.some((b) => b.path === 1 && isAmp(b))

        if (preAmpIdx >= 0 && !spanP0HasAmp && spanP1HasAmp) {
          let moveStart = preAmpIdx
          if (
            preAmpIdx > 0 &&
            getModel(preBlocks[preAmpIdx - 1]?.modelId ?? '')?.category === 'distortion' &&
            initSpan.some((b) => b.path === 1 && getModel(b.modelId)?.category === 'distortion')
          ) {
            moveStart = preAmpIdx - 1
          }
          const [splitBlk] = f0.blocks.splice(sIdx, 1)
          f0.blocks.splice(moveStart, 0, { ...splitBlk, path: 0 })
          sIdx = moveStart
          changedParallelSpan = true
        }

        const spanSlice = f0.blocks.slice(sIdx + 1, jIdx)
        const postJoinSlice = f0.blocks.slice(jIdx + 1)
        const bothBranchesHaveAmp =
          spanSlice.some((b) => (b.path ?? 0) === 0 && isAmp(b)) &&
          spanSlice.some((b) => b.path === 1 && isAmp(b))
        const postJoinHasCab = postJoinSlice.some(isCab)
        const postJoinTimeModCats = new Set<string>(
          postJoinSlice
            .map((b) => String(getModel(b?.modelId ?? '')?.category ?? '').toLowerCase())
            .filter((c) => c === 'modulation' || c === 'delay' || c === 'reverb')
        )

        if (bothBranchesHaveAmp && (postJoinHasCab || postJoinTimeModCats.size > 0)) {
          const p0List = spanSlice.filter((b) => (b.path ?? 0) === 0)
          const p1List = spanSlice.filter((b) => b.path === 1)
          const p0AmpIdx = p0List.findIndex(isAmp)
          const p1AmpIdx = p1List.findIndex(isAmp)
          const p0PreDist =
            p0AmpIdx > 0
              ? p0List.slice(0, p0AmpIdx).find((b) => getModel(b.modelId)?.category === 'distortion')
              : undefined
          const p1PreDist =
            p1AmpIdx > 0
              ? p1List.slice(0, p1AmpIdx).find((b) => getModel(b.modelId)?.category === 'distortion')
              : undefined
          const p1PostDist =
            p1AmpIdx >= 0
              ? p1List
                  .slice(p1AmpIdx + 1)
                  .find(
                    (b) =>
                      getModel(b.modelId)?.category === 'distortion' &&
                      b.modelId !== p0PreDist?.modelId
                  )
              : undefined
          if (p0PreDist && p1PreDist && p1PostDist && p1PreDist.modelId === p0PreDist.modelId) {
            p1PreDist.modelId = p1PostDist.modelId
            p1PreDist.params = p1PostDist.params ? { ...p1PostDist.params } : undefined
          }

          let seenAmp0 = false
          let seenAmp1 = false
          const hasPreDist0 = Boolean(p0PreDist)
          const hasPreDist1 = Boolean(p1PreDist)
          const cleanedSpan = spanSlice.filter((b) => {
            if (!b) return false
            const p = b.path === 1 ? 1 : 0
            if (isAmp(b)) {
              if (p === 0) seenAmp0 = true
              else seenAmp1 = true
              return true
            }
            if (postJoinHasCab && isCab(b)) {
              changedParallelSpan = true
              return false
            }
            const cat = String(getModel(b.modelId)?.category ?? '').toLowerCase()
            if (postJoinTimeModCats.has(cat)) {
              changedParallelSpan = true
              return false
            }
            if (
              postJoinHasCab &&
              cat === 'distortion' &&
              ((p === 0 && seenAmp0 && hasPreDist0) || (p === 1 && seenAmp1 && hasPreDist1))
            ) {
              changedParallelSpan = true
              return false
            }
            return true
          })

          if (changedParallelSpan) {
            f0.blocks.splice(sIdx + 1, jIdx - sIdx - 1, ...cleanedSpan)
          }
        }

        if (changedParallelSpan) {
          for (const b of f0.blocks) {
            if (b) delete b.position
          }
          whammyPreWarnings.push(
            'Normalized parallel Split..Join dual-amp span (moved Path 1A amp inside Split and deduplicated shared post-join Cab/FX).'
          )
        }
      }
    }
  }

  // Fix 2: Canonical 2-Flow True 3-Bus Kill-Dry W/D/W Compiler (Case 3 live trace)
  if (spec.topology === 'wdw' && userWantsWdw && Array.isArray(spec.flows) && spec.flows.length === 2) {
    const f0 = spec.flows[0]
    const f1 = spec.flows[1]
    if (f0 && f1 && Array.isArray(f0.blocks) && Array.isArray(f1.blocks)) {
      const isWdwEndpoint = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
        Boolean(b && /^(?:P35|C63)_(?:Output|Input)/i.test(normalizeRoutingModelAlias(String(b.modelId ?? ''))))
      const isWdwSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
        Boolean(
          b &&
            (b.type === 'split' ||
              normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
        )
      const isWdwJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
        Boolean(
          b &&
            (b.type === 'join' ||
              normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
        )

      f0.blocks = f0.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
      f1.blocks = f1.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))

      const rawF0Out = normalizeRoutingModelAlias(String(f0.outputModelId ?? ''))
      const rawF0P1Out = normalizeRoutingModelAlias(String(f0.path1OutputModelId ?? ''))
      const resolvedWdwBridge = rawF0P1Out.startsWith('P35_OutputPath2')
        ? rawF0P1Out
        : rawF0Out.startsWith('P35_OutputPath2')
          ? rawF0Out
          : 'P35_OutputPath2A'
      delete f0.path1InputModelId
      delete f0.path1InputParams
      f0.outputModelId = 'C63_OutputHost'
      f0.path1OutputModelId = resolvedWdwBridge

      const f0CabIdx = f0.blocks.findIndex(
        (b) => b && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')
      )
      const f0AmpIdx = f0.blocks.findIndex(
        (b) => b && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
      )
      const f0Pivot = f0CabIdx >= 0 ? f0CabIdx : f0AmpIdx
      if (f0Pivot >= 0) {
        const hoistedDryWet: HighLevelPresetSpec['flows'][number]['blocks'] = []
        f0.blocks = f0.blocks.filter((b, idx) => {
          if (idx <= f0Pivot || !b) return true
          const cat = String(getModel(b.modelId)?.category ?? '').toLowerCase()
          if ((cat === 'delay' || cat === 'reverb') && b.modelId !== 'VIC_DelayPolySustain') {
            hoistedDryWet.push({ ...b })
            return false
          }
          return true
        })
        if (hoistedDryWet.length > 0) {
          f1.blocks.push(...hoistedDryWet)
        }
      }

      let hasUnclosedF0Split = false
      for (const b of f0.blocks) {
        if (isWdwSplit(b)) hasUnclosedF0Split = true
        else if (isWdwJoin(b)) hasUnclosedF0Split = false
      }
      if (!hasUnclosedF0Split) {
        f0.blocks.push({
          modelId: spec.flow0SplitModelId ?? 'P35_AppDSPSplitY',
          type: 'split',
          enabled: true,
          path: 0,
          ...(spec.flow0SplitParams ? { params: spec.flow0SplitParams } : {}),
        })
      }
      for (const b of f0.blocks) {
        if (b) delete b.position
      }

      f1.inputModelId = 'C63_InputNone'
      if (resolvedWdwBridge === 'P35_OutputPath2A_B') {
        f1.path1InputModelId = 'C63_InputNone'
      } else {
        delete f1.path1InputModelId
        delete f1.path1InputParams
      }

      const wantsJoinOnPath2 = /\b(?:merge|join)\s+(?:path\s*2|2a\s+and\s+2b)\b/i.test(genUserIntentText)
      if (!wantsJoinOnPath2) {
        f1.outputModelId = 'C63_OutputHost'
        f1.path1OutputModelId = 'C63_OutputHost'

        const existingF1Split = f1.blocks.find(isWdwSplit)
        const rawWetFx = f1.blocks.filter((b) => Boolean(b) && !isWdwSplit(b) && !isWdwJoin(b))
        const targetVer = opts.targetVersion ?? getDefaultVersion()
        const promoteWetStereo = (
          blk: HighLevelPresetSpec['flows'][number]['blocks'][number]
        ): HighLevelPresetSpec['flows'][number]['blocks'][number] => {
          const nb = { ...blk }
          delete nb.position
          if (typeof nb.modelId === 'string' && nb.modelId.endsWith('Mono')) {
            const stId = `${nb.modelId.slice(0, -4)}Stereo`
            const stM = getModel(stId)
            if (stM && isModelAllowedForVersion(stM, targetVer)) {
              nb.modelId = stId
            }
          }
          return nb
        }

        let delayWet = rawWetFx
          .filter((b) => getModel(b.modelId)?.category === 'delay')
          .map(promoteWetStereo)
        let reverbWet = rawWetFx
          .filter((b) => getModel(b.modelId)?.category === 'reverb')
          .map(promoteWetStereo)
        const otherWet = rawWetFx
          .filter((b) => {
            const c = getModel(b.modelId)?.category
            return c !== 'delay' && c !== 'reverb'
          })
          .map(promoteWetStereo)

        if (delayWet.length > 1 && reverbWet.length > 0) {
          const seenD = new Set<string>()
          delayWet = delayWet.filter((d) => {
            if (seenD.has(d.modelId)) return false
            seenD.add(d.modelId)
            return true
          })
        }
        if (reverbWet.length > 1 && delayWet.length > 0) {
          const seenR = new Set<string>()
          reverbWet = reverbWet.filter((r) => {
            if (seenR.has(r.modelId)) return false
            seenR.add(r.modelId)
            return true
          })
        }

        const inspectedList = (
          Array.isArray(opts.inspectedModelIds) ? opts.inspectedModelIds : []
        ).map((id) => resolveCatalogModelId(id) ?? id)
        if (delayWet.length === 0) {
          const inspDelay = inspectedList.find((mid) => {
            const m = getModel(mid)
            return Boolean(m && m.category === 'delay' && isModelAllowedForVersion(m, targetVer))
          })
          delayWet.push(
            promoteWetStereo({
              modelId: inspDelay ?? 'HD2_DelayCrissCrossStereo',
              type: 'fx',
              enabled: true,
              path: 0,
              params: { Mix: 1.0, Level: -4.5, Trails: true },
            })
          )
        }
        if (reverbWet.length === 0) {
          const inspRev = inspectedList.find((mid) => {
            const m = getModel(mid)
            return Boolean(m && m.category === 'reverb' && isModelAllowedForVersion(m, targetVer))
          })
          reverbWet.push(
            promoteWetStereo({
              modelId: inspRev ?? 'VIC_ReverbRotatingStereo',
              type: 'fx',
              enabled: true,
              path: 1,
              params: { Mix: 1.0, Level: -4.5, Trails: true },
            })
          )
        }

        const f1SplitBlock: HighLevelPresetSpec['flows'][number]['blocks'][number] = {
          modelId: spec.flow1SplitModelId ?? existingF1Split?.modelId ?? 'P35_AppDSPSplitY',
          type: 'split',
          enabled: true,
          path: 0,
          ...((spec.flow1SplitParams ?? existingF1Split?.params)
            ? { params: { ...(existingF1Split?.params ?? {}), ...(spec.flow1SplitParams ?? {}) } }
            : {}),
        }
        const bus2A = [
          ...otherWet.map((b) => ({ ...b, path: 0 as const })),
          ...delayWet.map((d) => ({
            ...d,
            path: 0 as const,
            params: { ...(d.params ?? {}), Mix: 1.0 },
          })),
        ]
        const bus2B = reverbWet.map((r) => ({
          ...r,
          path: 1 as const,
          params: { ...(r.params ?? {}), Mix: 1.0 },
        }))
        f1.blocks = [f1SplitBlock, ...bus2A, ...bus2B]
        f1.blocks = f1.blocks.filter(
          (b) =>
            !(
              b &&
              (b.type === 'join' ||
                normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
            )
        )
        let keptF1Split = false
        let removedDuplicateF1Split = false
        f1.blocks = f1.blocks.filter((b) => {
          const isF1Split =
            Boolean(b) &&
            (b.type === 'split' ||
              normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
          if (!isF1Split) return true
          if (!keptF1Split) {
            keptF1Split = true
            return true
          }
          removedDuplicateF1Split = true
          return false
        })
        if (removedDuplicateF1Split) {
          for (const b of f1.blocks) {
            if (b) delete b.position
          }
          whammyPreWarnings.push(
            'Removed duplicate nested Split block on W/D/W Path 2 (kept a single Split feeding Path 2A and Path 2B).'
          )
        }
      }
      const f1HasSplit = f1.blocks.some(
        (b) =>
          b &&
          (b.type === 'split' ||
            normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
      )
      const f1HasP1 = f1.blocks.some((b) => b && b.path === 1)
      if (!f1HasSplit && f1HasP1 && String(f0.path1OutputModelId ?? '') === 'P35_OutputPath2A') {
        f1.blocks.unshift({
          modelId: 'P35_AppDSPSplitY',
          type: 'split',
          enabled: true,
          path: 0,
        })
      }
      f1.outputModelId = 'C63_OutputHost'
      f1.path1OutputModelId = 'C63_OutputHost'
      const wantsExplicitWdwBusPan =
        /\b(?:hard[-\s]*(?:left|right)|pan(?:ned)?\s+(?:output|host|wet\s+bus|dry\s+bus)|wet\s+left|wet\s+right)\b/i.test(
          genUserIntentText
        )
      if (!wantsExplicitWdwBusPan) {
        f0.outputParams = { gain: f0.outputParams?.gain ?? 0, pan: 0.5 }
        f1.outputParams = { gain: f1.outputParams?.gain ?? 0, pan: 0.5 }
        f1.path1OutputParams = { gain: f1.path1OutputParams?.gain ?? 0, pan: 0.5 }
        for (const b0 of f0.blocks) {
          if (!b0 || !b0.dualCabSlot) continue
          const p0 = typeof b0.params?.Pan === 'number' ? b0.params.Pan : 0
          const p1 = typeof b0.dualCabSlot.params?.Pan === 'number' ? b0.dualCabSlot.params.Pan : 1
          if (p0 > 0 && p0 < 0.5 && p1 === 1) {
            b0.params = { ...(b0.params ?? {}), Pan: 0.0 }
            b0.dualCabSlot.params = { ...(b0.dualCabSlot.params ?? {}), Pan: 1.0 }
          }
        }
      }
      for (const b1 of f1.blocks) {
        if (!b1 || typeof b1.modelId !== 'string') continue
        const cat = String(getModel(b1.modelId)?.category ?? b1.type ?? '').toLowerCase()
        if (cat === 'delay' || cat === 'reverb' || /Delay|Reverb/i.test(b1.modelId)) {
          b1.params = { ...(b1.params ?? {}), Mix: 1.0 }
        }
      }
    }
  }

  // Fix 1 & Fix 4: Heal Cross-Flow Bridge, Empty Bridged flows[1], & Anti-Mute Output Rule
  if (Array.isArray(spec.flows) && spec.flows.length >= 2) {
    const f0 = spec.flows[0]
    const f1 = spec.flows[1]
    if (f0 && f1 && Array.isArray(f0.blocks) && Array.isArray(f1.blocks)) {
      const f0Bridges =
        String(f0.outputModelId ?? '').startsWith('P35_OutputPath2') ||
        String(f0.path1OutputModelId ?? '').startsWith('P35_OutputPath2')
      if (f0Bridges && !wantsDualInputs) {
        f1.inputModelId = 'C63_InputNone'
      }
      if (String(f0.outputModelId ?? '') === 'P35_OutputPath2A') {
        const f1HasSplitOrJoin = f1.blocks.some(
          (b) =>
            b &&
            (b.type === 'split' ||
              b.type === 'join' ||
              normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSP'))
        )
        if (!f1HasSplitOrJoin && f1.blocks.length > 0 && f1.blocks.every((b) => b.path === 1)) {
          for (const b of f1.blocks) b.path = 0
        }
      }
      // Strip any invalid I/O pseudo-blocks from f1.blocks before checking emptiness
      f1.blocks = f1.blocks.filter((b) => {
        const m = String(b?.modelId ?? '')
        if (!/^(?:P35|C63)_(?:Output|Input)/.test(m)) return true
        if (/^P35_Output/.test(m) && !/^P35_OutputPath2/.test(m) && !f1.outputModelId) {
          f1.outputModelId = m
        }
        return false
      })
      // Relocate post-cab stereo FX across an empty Path-2 bridge
      if ((wantsPath1IntoPath2 || String(f0.outputModelId ?? '') === 'P35_OutputPath2A') && f1.blocks.length === 0) {
        const trailingFx: HighLevelPresetSpec['flows'][number]['blocks'] = []
        while (f0.blocks.length > 0) {
          const last = f0.blocks[f0.blocks.length - 1]
          const cat = String(getModel(last.modelId)?.category ?? last.type ?? '').toLowerCase()
          if (cat === 'modulation' || cat === 'delay' || cat === 'reverb') {
            trailingFx.unshift({ ...f0.blocks.pop()!, path: 0 })
          } else {
            break
          }
        }
        if (trailingFx.length > 0) {
          f1.blocks.push(...trailingFx)
          f0.outputModelId = 'P35_OutputPath2A'
          f1.inputModelId = 'C63_InputNone'
          f1.outputModelId = 'C63_OutputHost'
        }
      }
      // Anti-Mute Output Rule
      const f0ExitsExclusivelyToPath2 =
        String(f0.outputModelId ?? '').startsWith('P35_OutputPath2') &&
        !String(f0.path1OutputModelId ?? '').startsWith('C63_OutputHost')
      if (
        f0ExitsExclusivelyToPath2 &&
        (!f1.outputModelId || String(f1.outputModelId) === 'P35_OutputNone')
      ) {
        f1.outputModelId = 'C63_OutputHost'
      }
    }
  }

  // Fix 3c: Create/backfill missing Path 2 bridge & explicitly requested Path 2 stereo FX (Case 4)
  if (
    wantsPath1IntoPath2 &&
    !userWantsWdw &&
    !wantsDualInputs &&
    Array.isArray(spec.flows) &&
    spec.flows.length >= 1
  ) {
    const f0 = spec.flows[0]
    if (f0 && Array.isArray(f0.blocks)) {
      if (spec.flows.length === 1) {
        const trailingFx: HighLevelPresetSpec['flows'][number]['blocks'] = []
        while (f0.blocks.length > 0) {
          const last = f0.blocks[f0.blocks.length - 1]
          const cat = String(getModel(last?.modelId ?? '')?.category ?? last?.type ?? '').toLowerCase()
          if (cat === 'modulation' || cat === 'delay' || cat === 'reverb') {
            const popped = { ...f0.blocks.pop()!, path: 0 as const }
            delete popped.position
            trailingFx.unshift(popped)
          } else {
            break
          }
        }
        if (trailingFx.length > 0) {
          spec.flows.push({
            inputModelId: 'C63_InputNone',
            outputModelId: 'C63_OutputHost',
            blocks: trailingFx,
          })
          f0.outputModelId = 'P35_OutputPath2A'
        }
      }

      const path2ClauseMatch =
        /\b(?:bridg(?:e|ed|ing)\s+(?:onto|into|to)\s+path\s*2[ab]?|on\s+path\s*2[ab]?)\b([\s\S]*)$/i.exec(
          genUserIntentText
        )
      if (path2ClauseMatch) {
        const p2Clause = path2ClauseMatch[1]
        const f1: HighLevelPresetSpec['flows'][number] =
          spec.flows.length >= 2
            ? spec.flows[1]
            : {
                inputModelId: 'C63_InputNone',
                outputModelId: 'C63_OutputHost',
                blocks: [],
              }
        const f1HasCat = (targetCat: string) =>
          f1.blocks.some(
            (b) =>
              String(getModel(b?.modelId ?? '')?.category ?? b?.type ?? '').toLowerCase() ===
              targetCat
          )
        let addedP2 = false
        if (!f1HasCat('modulation') && /\b(?:optical\s+trem|tremolo)\b/i.test(p2Clause)) {
          f1.blocks.push({
            modelId: 'HD2_TremoloOpticalTremStereo',
            type: 'fx',
            enabled: true,
            path: 0,
          })
          addedP2 = true
        }
        if (!f1HasCat('delay')) {
          if (/\bcriss[-\s]*cross\b/i.test(p2Clause)) {
            f1.blocks.push({
              modelId: 'HD2_DelayCrissCrossStereo',
              type: 'fx',
              enabled: true,
              path: 0,
              params: {
                TempoSync1: true,
                SyncSelect1: 8,
                TempoSync2: true,
                SyncSelect2: 6,
                PanA: 0,
                PanB: 1,
                Mix: 0.38,
                FeedbackA: 0.35,
                FeedbackB: 0.35,
                Headroom: 0,
                LowCut: 100,
                HighCut: 5000,
                Trails: true,
              },
            })
            addedP2 = true
          } else if (/\b(?:tape\s+delay|cosmos|space\s+echo)\b/i.test(p2Clause)) {
            f1.blocks.push({
              modelId: 'HD2_DelayCosmosEchoStereo',
              type: 'fx',
              enabled: true,
              path: 0,
            })
            addedP2 = true
          }
        }
        if (!f1HasCat('reverb')) {
          if (/\b(?:dynamic\s+plate|dyn\s*plate)\b/i.test(p2Clause)) {
            f1.blocks.push({
              modelId: 'VIC_DynPlateStereo',
              type: 'fx',
              enabled: true,
              path: 0,
              params: {
                Mix: 0.28,
                Decay: 2.4,
                Predelay: 0.02,
                LowCut: 120,
                HighCut: 6500,
                Trails: true,
              },
            })
            addedP2 = true
          } else if (/\bdynamic\s+hall\b/i.test(p2Clause)) {
            f1.blocks.push({
              modelId: 'VIC_ReverbRotatingStereo',
              type: 'fx',
              enabled: true,
              path: 0,
              params: {
                Mix: 0.32,
                Decay: 3.2,
                Predelay: 0.03,
                LowCut: 140,
                HighCut: 6500,
                Trails: true,
              },
            })
            addedP2 = true
          }
        }
        if (f1.blocks.length > 0 && spec.flows.length === 1) {
          spec.flows.push(f1)
        }
        if (addedP2 && spec.flows.length >= 2) {
          f0.outputModelId = 'P35_OutputPath2A'
          spec.flows[1].inputModelId = 'C63_InputNone'
          spec.flows[1].outputModelId = 'C63_OutputHost'
          whammyPreWarnings.push(
            'Backfilled omitted Path 2A stereo FX chain across P35_OutputPath2A bridge.'
          )
        }
      }

      if (
        spec.flows.length >= 2 &&
        /\b(?:1\/8\s*d|dotted[-\s]*eighth)\b/i.test(genUserIntentText) &&
        /\b(?:1\/4|quarter[-\s]*note)\b/i.test(genUserIntentText)
      ) {
        for (const b1 of spec.flows[1].blocks) {
          if (b1?.modelId === 'HD2_DelayCrissCrossStereo') {
            const p = { ...(b1.params ?? {}) }
            const s1 = p.SyncSelect1
            const s2 = p.SyncSelect2
            const validPair = (s1 === 6 && s2 === 8) || (s1 === 8 && s2 === 6)
            p.TempoSync1 = true
            p.TempoSync2 = true
            if (!validPair) {
              p.SyncSelect1 = 8
              p.SyncSelect2 = 6
            }
            b1.params = p
          }
        }
      }

      if (
        spec.flows.length >= 2 &&
        !/\b(?:pre[-\s]*amp|before\s+(?:the\s+)?amp)\s+(?:delay|reverb)\b/i.test(genUserIntentText)
      ) {
        const baseModelKey = (id: string) => id.replace(/(?:Mono|Stereo)$/i, '')
        const f1WetBases = new Set(
          spec.flows[1].blocks
            .filter((b) => {
              if (!b || typeof b.modelId !== 'string') return false
              const cat = String(getModel(b.modelId)?.category ?? b.type ?? '').toLowerCase()
              return cat === 'delay' || cat === 'reverb'
            })
            .map((b) => baseModelKey(b.modelId))
        )
        if (f1WetBases.size > 0 && f0.blocks.length + spec.flows[1].blocks.length < 40) {
          const beforeLen = f0.blocks.length
          f0.blocks = f0.blocks.filter((b) => {
            if (!b || typeof b.modelId !== 'string') return true
            const cat = String(getModel(b.modelId)?.category ?? b.type ?? '').toLowerCase()
            if (cat !== 'delay' && cat !== 'reverb') return true
            return !f1WetBases.has(baseModelKey(b.modelId))
          })
          if (f0.blocks.length < beforeLen) {
            for (const b of f0.blocks) {
              if (b) delete b.position
            }
            whammyPreWarnings.push(
              'Removed duplicate delay/reverb block(s) from Path 1 because Path 2 already hosts them.'
            )
          }
        }
      }
    }
  }

  // Sanitize non-cab FX blocks hallucinated as type: "cab" (Case 5 16:52 trace) & hoist unsplit path:1 post-cab FX onto bridged Path 2
  if (Array.isArray(spec.flows)) {
    for (const fl of spec.flows) {
      if (!fl || !Array.isArray(fl.blocks)) continue
      fl.blocks = fl.blocks.filter((blk) => {
        if (!blk || typeof blk.modelId !== 'string') return false
        const m = getModel(blk.modelId)
        if (blk.type === 'cab' && m && m.category !== 'cab') {
          delete blk.dualCabSlot
          blk.type = 'fx'
          if (blk.enabled === false && fl.blocks.some((other) => other !== blk && other?.modelId === blk.modelId && other?.enabled !== false)) {
            return false
          }
        }
        return true
      })
    }
    if (wantsPath1IntoPath2 && !userWantsWdw && spec.flows[0] && Array.isArray(spec.flows[0].blocks)) {
      const f0 = spec.flows[0]
      const f0HasSplit = f0.blocks.some(
        (b) =>
          b &&
          (b.type === 'split' ||
            normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
      )
      if (!f0HasSplit && f0.blocks.some((b) => b?.path === 1)) {
        const movedToPath2: typeof f0.blocks = []
        f0.blocks = f0.blocks.filter((b) => {
          if (!b) return false
          if (b.path === 1) {
            const cat = String(getModel(b.modelId)?.category ?? '').toLowerCase()
            if (cat === 'modulation' || cat === 'delay' || cat === 'reverb') {
              const cleanB = { ...b, path: 0 as const }
              delete cleanB.position
              movedToPath2.push(cleanB)
              return false
            }
            b.path = 0
          }
          return true
        })
        if (movedToPath2.length > 0) {
          if (spec.flows.length < 2) {
            spec.flows.push({
              inputModelId: 'C63_InputNone',
              outputModelId: 'C63_OutputHost',
              blocks: movedToPath2,
            })
          } else {
            spec.flows[1].blocks = [
              ...(spec.flows[1].blocks ?? []).filter(
                (b) => !/^(?:C63|P35)_(?:Input|Output)/i.test(normalizeRoutingModelAlias(String(b?.modelId ?? '')))
              ),
              ...movedToPath2,
            ]
            spec.flows[1].inputModelId = 'C63_InputNone'
            spec.flows[1].outputModelId = 'C63_OutputHost'
          }
          f0.outputModelId = 'P35_OutputPath2A'
        }
      }
    }
  }

  // Fix 4: Deterministic Dual-Cab & Haas Offset Intent
  const wantsDualCabIntent =
    /\bdual\s+(?:\d+x\d+\s+)?[\w\s-]{0,25}?cabs?\b|\bl\/r\s+dual\b/i.test(genUserIntentText)
  const wantsLrCabPan =
    /\bpanned\s+l\/r\b|\bl\/r\s+dual\b|\bhaas\b/i.test(genUserIntentText)
  const haasMatch = genUserIntentText.match(/\b(\d+(?:\.\d+)?)\s*ms\s+haas\b/i)
  const explicitHaasSec = haasMatch
    ? Math.min(0.05, Math.max(0, Number(haasMatch[1]) / 1000))
    : null
  // [hx-48block-fix4-dualcab-scope-v4-4]
  let presetAlreadyHasDualCab =
    Array.isArray(spec.flows) &&
    spec.flows.some(
      (fl) => Array.isArray(fl?.blocks) && fl.blocks.some((b) => Boolean(b?.dualCabSlot))
    )
  if (Array.isArray(spec.flows)) {
    for (const fl of spec.flows) {
      if (!fl || !Array.isArray(fl.blocks)) continue
      for (const blk of fl.blocks) {
        if (!blk || typeof blk.modelId !== 'string') continue
        const isCab = blk.type === 'cab' || getModel(blk.modelId)?.category === 'cab'
        if (!isCab) continue
        if (wantsDualCabIntent && !blk.dualCabSlot && !presetAlreadyHasDualCab) {
          blk.dualCabSlot = {
            modelId: blk.modelId,
            params: { ...(blk.params ?? {}) },
          }
          presetAlreadyHasDualCab = true
        }
        if (blk.dualCabSlot) {
          if (wantsLrCabPan) {
            blk.params = { ...(blk.params ?? {}), Pan: 0.0 }
            blk.dualCabSlot.params = { ...(blk.dualCabSlot.params ?? {}), Pan: 1.0 }
          }
          if (explicitHaasSec !== null) {
            blk.params = { ...(blk.params ?? {}), Delay: 0 }
            blk.dualCabSlot.params = { ...(blk.dualCabSlot.params ?? {}), Delay: explicitHaasSec }
          }
        }
      }
    }
  }
  if (Array.isArray(spec.flows)) {
    for (const fl of spec.flows) {
      if (!fl || !Array.isArray(fl.blocks)) continue
      for (const blk of fl.blocks) {
        if (!blk || typeof blk.modelId !== 'string') continue
        if (
          normalizeRoutingModelAlias(blk.modelId) === 'P35_AppDSPJoin' &&
          blk.params &&
          typeof blk.params === 'object' &&
          !Array.isArray(blk.params)
        ) {
          let joinParams = sanitizeUnrequestedJoinHardPan(
            blk.params as Record<string, unknown>,
            allowExplicitJoinPan,
            whammyPreWarnings,
            'generate_helix_preset P35_AppDSPJoin'
          )
          joinParams = normalizeUnrequestedJoinMasterLevel(
            joinParams,
            allowExplicitJoinMasterLevel,
            whammyPreWarnings,
            'generate_helix_preset P35_AppDSPJoin'
          )
          blk.params = joinParams as Record<string, number | boolean | string>
        }
        if (blk.dualCabSlot?.params && typeof blk.dualCabSlot.params === 'object') {
          const dcp = blk.dualCabSlot.params as Record<string, unknown>
          for (const dk of Object.keys(dcp)) {
            if (dcp[dk] === null || dcp[dk] === undefined) delete dcp[dk]
          }
        }
        let mEntry = getModel(blk.modelId)
        if (
          (!mEntry || !mEntry.verifiedParams) &&
          blk.type !== 'split' &&
          blk.type !== 'join' &&
          !isInternalNonSelectableModel(blk.modelId) &&
          !isUnsupportedHardwareLoopOrLooperModel(blk.modelId, blk.type)
        ) {
          const resolvedBlk = resolveVerifiedModelMatches(blk.modelId, targetVersion)
          if (resolvedBlk.exactStemModel) {
            whammyPreWarnings.push(
              `Auto-resolved model "${blk.modelId}" to verified "${resolvedBlk.exactStemModel.model}".`
            )
            blk.modelId = resolvedBlk.exactStemModel.model
            mEntry = resolvedBlk.exactStemModel
          }
        }
        if (blk.params && typeof blk.params === 'object' && !Array.isArray(blk.params)) {
          const bp = blk.params as Record<string, unknown>
          for (const k of Object.keys(bp)) {
            if (bp[k] === null || bp[k] === undefined) {
              delete bp[k]
              continue
            }
            const kl = k.toLowerCase()
            if (kl !== '@enabled' && kl !== 'enabled') continue
            if (mEntry && k in mEntry.params) continue
            if (typeof bp[k] === 'boolean' && typeof blk.enabled !== 'boolean') {
              blk.enabled = bp[k] as boolean
            }
            delete bp[k]
          }
        }
        if (
          mEntry &&
          !getWhammyPitchSpec(blk.modelId) &&
          (mEntry.category === 'delay' || mEntry.category === 'reverb') &&
          blk.params &&
          typeof blk.params === 'object'
        ) {
          const reconciled = reconcileTimeEffectParams(
            mEntry,
            blk.params as Record<string, unknown>
          )
          if (
            'Feedback' in reconciled &&
            !('Feedback' in mEntry.params) &&
            'FeedbackA' in mEntry.params &&
            'FeedbackB' in mEntry.params
          ) {
            if (reconciled.FeedbackA === undefined) reconciled.FeedbackA = reconciled.Feedback
            if (reconciled.FeedbackB === undefined) reconciled.FeedbackB = reconciled.Feedback
            delete reconciled.Feedback
          }
          if (
            mEntry.category === 'delay' &&
            'SyncSelect1' in mEntry.params &&
            'SyncSelect2' in mEntry.params &&
            reconciled.TempoSync1 === true &&
            reconciled.SyncSelect2 === undefined
          ) {
            reconciled.TempoSync2 = true
            if (wantsQuarterTap && wantsDottedEighthTap && reconciled.SyncSelect1 === 6) {
              reconciled.SyncSelect2 = 8
            } else if (wantsQuarterTap && wantsDottedEighthTap && reconciled.SyncSelect1 === 8) {
              reconciled.SyncSelect2 = 6
            } else if (typeof reconciled.SyncSelect1 === 'number') {
              reconciled.SyncSelect2 = reconciled.SyncSelect1
            }
          }
          blk.params = reconciled as Record<string, number | boolean | string>
        }
        if (mEntry && getWhammyPitchSpec(blk.modelId) && blk.params && typeof blk.params === 'object') {
          const normalized = reconcileTimeEffectParams(mEntry, blk.params)
          blk.params = reconcileWhammyPitchParams(blk.modelId, normalized, {
            allowSymmetricCenter: allowSymWhammy,
            allowParkedDry: allowDryStart,
            explicitKeys: new Set(Object.keys(normalized)),
            warnings: whammyPreWarnings,
          }) as Record<string, number | boolean | string>
        }
      }
    }
  }
  enforceStage3BlockReadinessOnFlows(spec, genUserIntentText, targetVersion, whammyPreWarnings)
  ensureMatchingCabForGeneratedFlows(spec, genUserIntentText, targetVersion, whammyPreWarnings)
  // [hx-sonic-audit-stage1-defaults-prompts]
  if (Array.isArray(spec.flows)) {
    for (const fl of spec.flows) {
      if (!fl || !Array.isArray(fl.blocks)) continue
      const flowHasBass = fl.blocks.some(
        (b) =>
          b &&
          typeof b.modelId === 'string' &&
          (isBassAmpModel(b.modelId) || isBassCabModel(b.modelId))
      )
      for (const blk of fl.blocks) {
        if (!blk || typeof blk.modelId !== 'string') continue
        const isBuiltInCabBlk =
          (blk.type === 'cab' || getModel(blk.modelId)?.category === 'cab') &&
          blk.modelId.startsWith('HD2_CabMicIr_')
        if (!isBuiltInCabBlk) continue
        const cp: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
        if (cp.Level === undefined) cp.Level = 0
        if (cp.Delay === undefined) cp.Delay = 0
        if (cp.LowCut === undefined && !flowHasBass && !isBassCabModel(blk.modelId)) {
          cp.LowCut = 80
        }
        blk.params = cp
        if (blk.dualCabSlot && blk.dualCabSlot.modelId.startsWith('HD2_CabMicIr_')) {
          const dcp: Record<string, number | boolean | string> = { ...(blk.dualCabSlot.params ?? {}) }
          if (dcp.Level === undefined) dcp.Level = 0
          if (dcp.LowCut === undefined && !flowHasBass && !isBassCabModel(blk.dualCabSlot.modelId)) {
            dcp.LowCut = 80
          }
          blk.dualCabSlot.params = dcp
        }
      }
    }
  }
  enforceStage4ToneSafetyOnFlows(spec, genUserIntentText, targetVersion, whammyPreWarnings)
  const encoded = encodeHspPreset(spec, targetVersion)
  if (whammyPreWarnings.length > 0) {
    encoded.warnings = [...whammyPreWarnings, ...(encoded.warnings ?? [])]
  }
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

  onHspGenerated?.({
    filename: encoded.filename,
    hspString: encoded.hspString,
    summary: decoded.summary,
    document: encoded.document,
  })

  const genUsageNotes = buildPerformanceUsageNotes(decoded.summary, genUserIntentText, {
    isFreshGenerate: true,
  })

  if (isLocal) {
    const blockCount = decoded.summary.flows.reduce((sum, f) => sum + f.blocks.length, 0)
    const includeParallelRouting = Boolean(
      decoded.summary.topology?.isWdwFamily ||
        decoded.summary.topology?.kind === 'parallel_split_join' ||
        decoded.summary.topology?.kind === 'parallel_dual_output'
    )
    const compactFinalBlocks = decoded.summary.flows.flatMap((f) =>
      f.blocks
        .filter(
          (b) =>
            b.type !== 'input' &&
            b.type !== 'output' &&
            ((b.type !== 'split' && b.type !== 'join') || includeParallelRouting)
        )
        .map(
          (b) =>
            `${f.flowIndex}:${b.blockKey} (${b.type}, p${b.path}@${b.position}): ${formatBlockSlotsForLocal(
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
      ...(genUsageNotes.length > 0 ? { usageNotes: genUsageNotes } : {}),
      ...(decoded.summary.topology ? { topology: decoded.summary.topology.shortBadge } : {}),
      finalBlocks: compactFinalBlocks,
      note: `Preset generated and saved. STOP calling tools and write your concise preset summary now using ONLY finalBlocks${genUsageNotes.length > 0 ? ' and clearly relay usageNotes to the user' : ''}.`,
    }
  }

  return {
    ok: true,
    filename: encoded.filename,
    summary: decoded.summary,
    validation: { valid: true, errors: [] },
    ...(encoded.warnings && encoded.warnings.length > 0 ? { warnings: encoded.warnings } : {}),
    ...(genUsageNotes.length > 0 ? { usageNotes: genUsageNotes } : {}),
  }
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
// [hx-decompose-v5-7q-s2] RIG_QUERY_STOPWORDS / extractUserToneSubject / anchorRigSearchQueryToUserPrompt extracted to ./rig-search-compress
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
// [hx-decompose-v5-7q-s2] Rig-search compression & era/song disambiguation extracted to ./rig-search-compress
// [hx-lock-quality-v5-8d]
function extractLockedPresetProcessingModels(doc: HspDocument | undefined): string[] {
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

// [hx-decompose-v5-7q-s2] Local 9B tool-call & loop helpers extracted to ./local-llm-helpers
async function runOpenAIChat(opts: RunChatOptions): Promise<RunChatResult> {
  const tools = getActiveToolDeclarations(opts).map((fn) => ({
    type: 'function' as const,
    function: {
      name: fn.name,
      description: fn.description,
      parameters: (() => {
        if (
          opts.provider === 'local' &&
          fn.name === 'generate_helix_preset' &&
          !/\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
            getLatestUserMessage(opts.messages)
          )
        ) {
          const cloned = JSON.parse(JSON.stringify(fn.parametersJsonSchema)) as Record<string, unknown>
          const flowItemProps = (
            ((cloned.properties as Record<string, unknown> | undefined)?.flows as Record<string, unknown> | undefined)
              ?.items as Record<string, unknown> | undefined
          )?.properties as Record<string, unknown> | undefined
          if (flowItemProps) {
            delete flowItemProps.path1InputModelId
            delete flowItemProps.path1InputParams
          }
          return cloned
        }
        return fn.parametersJsonSchema
      })(),
    },
  }))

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

  const systemContent = isToneLookupOnly
    ? opts.provider === 'local'
      ? `${opts.systemInstruction}${lookupDirectiveForOpenAi}${localToneLookupExecutionRules}${artistRigSeedNote}`
      : `${opts.systemInstruction}${lookupDirectiveForOpenAi}${artistRigSeedNote}`
    : opts.provider === 'local'
      ? `${opts.systemInstruction}\n\nIMPORTANT FOR LOCAL EXECUTION:\n1. SKIP \`search_rig_tone\` completely whenever amps, pedals, cabs, or Path 1/2 Split/Merge routing are already specified—ONLY call \`search_rig_tone\` (at most 1 query combining rig + tuning + BPM) for artist, song, or album tone requests.\n2. Batch ALL \`search_helix_models\` calls into ONE turn using short 1–2 word core gear keywords + \`category\` (e.g. \`"Kinky"\`, \`"Minotaur"\`, \`"2203"\`, \`"Matchstick"\`, \`"Brit V30"\`, \`"Match G25"\`, \`"Trinity"\`, \`"CrissCross"\`, \`"DynPlate"\`). Include a \`cab\` (\`HD2_CabMicIr_*WithPan\`) whenever using an \`amp\`. All \`0..1\` knobs use decimals (\`0.65\`, not \`6.5\`). Keep Wah \`enabled: false\` unless active/cocked wah is requested, and set \`noiseGate: true\` ONLY on high-gain rigs (\`false\` on cleans/EBow/feedback). On single cabs ALWAYS keep \`Pan: 0.5\`, \`Delay: 0\`, \`Level: 0\`, \`LowCut: 80\` (guitar) — Haas \`Delay\` is ONLY for Dual Cab \`slotIndex: 1\`; on dual cabs keep \`slotIndex: 0\` Left (\`0.0\`, \`Delay: 0\`) and \`slotIndex: 1\` Right (\`1.0\`, \`Delay: 0.008–0.022\` s).\n3. Call \`get_helix_model_params\` ONCE for up to 10 \`modelIds\` you will actually use, swap, or tune. Every \`Split\` (\`P35_AppDSPSplit*\`) MUST include its downstream Path A (\`path: 0\`) and Path B (\`path: 1\`) blocks (e.g. both parallel amps — NEVER drop the second amp fetched in \`get_helix_model_params\`), \`P35_AppDSPJoin\` (\`type: "join"\`, \`path: 0\`) at the merge point, and post-merge Cab/FX inside the SAME flow—NEVER stop \`flows[0].blocks\` at a Split without its amps/cabs, and omit \`path1InputModelId\` whenever an internal \`Split\` feeds Path B. When a shared stereo Dual Cab is requested after \`P35_AppDSPJoin\`, represent it as a post-join cab block on \`path: 0\` using \`dualCabSlot\` (rather than stranding one single cab on \`path: 0\` and another alone on \`path: 1\`).\n4. In \`generate_helix_preset\`, \`flows\` MUST be a JSON array (NEVER a quoted string) of **1 or 2** flow objects (\`flows[0]\` = Path 1, \`flows[1]\` = Path 2; NEVER 3 or 4 flows). Keep all Path 1 pre-split FX, \`Split\`, \`path: 0\` (Path A) blocks, \`path: 1\` (Path B) blocks, \`P35_AppDSPJoin\` (\`Merge\`), and post-merge Cab/FX together inside \`flows[0].blocks\`; set \`outputModelId: "P35_OutputPath2A"\` on \`flows[0]\` and \`inputModelId: "C63_InputNone"\` on \`flows[1]\` when bridging Path 1 into Path 2, and NEVER place \`P35_Output*\` or \`C63_Output*\` inside \`blocks[]\`. Valid block \`type\` values are \`"amp"\`, \`"cab"\`, \`"fx"\`, \`"split"\`, \`"join"\`.\n5. CRITICAL: Emit EMPTY content (ZERO planning prose or bullet plans) on every tool-calling turn—only write your concise summary AFTER preset generation succeeds.${lockStructureRules}${localPreSeededFastPathNote}${artistRigSeedNote}`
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
      const effectiveTools = restrictToSaveTool ? saveOnlyTools : tools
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
            stopLocalToolLoop = true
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

// [hx-decompose-v5-7r-s2] Cloud fallback policy extracted to ./cloud-fallback-policy
async function dispatchSingleProviderChat(opts: RunChatOptions): Promise<RunChatResult> {
  if (opts.provider === 'anthropic') return runAnthropicChat(opts)
  if (opts.provider === 'openai' || opts.provider === 'local') return runOpenAIChat(opts)
  return runGeminiChat(opts)
}

export async function executeCloudChatWithFallback(
  opts: RunChatOptions,
  runnerOverride?: (attemptOpts: RunChatOptions) => Promise<RunChatResult>
): Promise<RunChatResult> {
  const runner = runnerOverride ?? dispatchSingleProviderChat
  const primaryNormOpts = opts.allowExplicitCustomModel ? { allowExplicitCustom: true } : undefined
  const primaryModel = normalizeCloudModelForProvider(opts.provider, opts.model, primaryNormOpts)
  const normalizedBaseOpts: RunChatOptions = { ...opts, model: primaryModel }

  if (opts.provider === 'local' || opts.enableCloudFallback === false) {
    const directRes = await runner(normalizedBaseOpts)
    return {
      ...directRes,
      activeProvider: opts.provider,
      activeModel: primaryModel,
      fallbackUsed: false,
    }
  }

  const candidates: CloudFallbackTarget[] = []
  const seenKey = new Set<string>()
  const pushCandidate = (t: CloudFallbackTarget, allowCustom = false) => {
    if (t.provider !== 'local' && !t.apiKey?.trim()) return
    const normM =
      t.provider === 'local'
        ? t.model.trim() || 'qwen3.5'
        : normalizeCloudModelForProvider(
            t.provider,
            t.model,
            allowCustom ? { allowExplicitCustom: true } : undefined
          )
    const key = `${t.provider}::${normM}`
    if (!seenKey.has(key)) {
      seenKey.add(key)
      candidates.push({ ...t, model: normM })
    }
  }

  for (const m of getCloudModelFallbackChain(opts.provider, primaryModel, primaryNormOpts)) {
    pushCandidate(
      { provider: opts.provider, model: m, apiKey: opts.apiKey },
      Boolean(opts.allowExplicitCustomModel && m === primaryModel)
    )
  }
  for (const sec of opts.secondaryTargets ?? []) {
    if (sec.provider === 'local') {
      pushCandidate({
        provider: 'local',
        model: sec.model,
        apiKey: sec.apiKey || 'local-llm',
        localBaseUrl: sec.localBaseUrl,
      })
    } else {
      for (const m of getCloudModelFallbackChain(sec.provider, sec.model)) {
        pushCandidate({ provider: sec.provider, model: m, apiKey: sec.apiKey })
      }
    }
  }

  const fallbackEvents: CloudFallbackEvent[] = []
  const retryDelay = typeof opts.retryDelayMs === 'number' ? Math.max(0, opts.retryDelayMs) : 1200
  let idx = 0
  let lastError: unknown

  while (idx < candidates.length) {
    const cand = candidates[idx]
    const attemptOpts: RunChatOptions = {
      ...normalizedBaseOpts,
      provider: cand.provider,
      model: cand.model,
      apiKey: cand.apiKey,
      ...(cand.provider === 'local' && cand.localBaseUrl ? { localBaseUrl: cand.localBaseUrl } : {}),
    }

    let retriedSame = false
    while (true) {
      try {
        const res = await runner(attemptOpts)
        return {
          ...res,
          activeProvider: cand.provider,
          activeModel: cand.model,
          fallbackUsed: fallbackEvents.length > 0,
          ...(fallbackEvents.length > 0 ? { fallbackEvents } : {}),
        }
      } catch (err) {
        lastError = err
        const cls = classifyCloudFallbackError(err)
        if (cls.shouldRetrySameModel && !retriedSame) {
          retriedSame = true
          console.log(
            `[chat-fallback] ${cand.provider}/${cand.model} busy (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> retrying in ${retryDelay}ms`
          )
          if (retryDelay > 0) {
            await new Promise((r) => setTimeout(r, retryDelay))
          }
          opts.onFallbackAttemptReset?.()
          continue
        }

        let nextIdx = -1
        if (cls.shouldFallbackModel) {
          if (idx + 1 < candidates.length) nextIdx = idx + 1
        } else if (cls.shouldFallbackProvider) {
          for (let j = idx + 1; j < candidates.length; j++) {
            if (candidates[j].provider !== cand.provider) {
              nextIdx = j
              break
            }
          }
        }

        if (nextIdx < 0) {
          throw err
        }

        const nextCand = candidates[nextIdx]
        const ev: CloudFallbackEvent = {
          fromProvider: cand.provider,
          fromModel: cand.model,
          toProvider: nextCand.provider,
          toModel: nextCand.model,
          reason: cls.reason,
          ...(cls.statusCode !== undefined ? { statusCode: cls.statusCode } : {}),
        }
        fallbackEvents.push(ev)
        console.log(
          `[chat-fallback] ${cand.provider}/${cand.model} unavailable (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> switching to ${nextCand.provider}/${nextCand.model}`
        )
        opts.onFallbackAttemptReset?.()
        idx = nextIdx
        break
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error('All configured AI models failed')
}

// [hx-parity-polish-v5-7o]
export function buildRunChatEffectiveSystemInstruction(
  opts: Pick<
    RunChatOptions,
    'messages' | 'provider' | 'targetVersion' | 'lockStructure' | 'currentPresetDocument' | 'systemInstruction'
  >
): {
  isToneLookup: boolean
  systemInstruction: string
  matchedArtistSeedId?: string
} {
  const latestUserTextForMode = getLatestUserMessage(opts.messages)
  const isToneLookup = isToneLookupOnlyRequest(latestUserTextForMode)
  let systemInstruction = opts.systemInstruction

  if (isToneLookup && !systemInstruction.includes('[TONE LOOKUP / EFFECT & PARAMETER Q&A MODE')) {
    systemInstruction = `${systemInstruction}${buildToneLookupSystemDirective(
      latestUserTextForMode,
      opts.targetVersion
    )}`
  }

  const preSeededCount =
    opts.provider === 'local' && !opts.currentPresetDocument
      ? extractPromptVerifiedCatalogIds(latestUserTextForMode, opts.targetVersion).length
      : 0
  const matchedArtistSeed =
    preSeededCount < 8
      ? matchArtistRigSeed(latestUserTextForMode, opts.targetVersion)
      : null

  if (matchedArtistSeed && !systemInstruction.includes('[VERIFIED ICONIC ARTIST RIG SEED')) {
    const seedDirective = buildArtistRigSeedPromptDirective(matchedArtistSeed, {
      isLocal: opts.provider === 'local' && !isToneLookup,
      lockStructure: !isToneLookup && Boolean(opts.lockStructure && opts.currentPresetDocument),
      lockedPresetModels:
        !isToneLookup && opts.lockStructure && opts.currentPresetDocument
          ? extractLockedPresetProcessingModels(opts.currentPresetDocument)
          : undefined,
    })
    systemInstruction = `${systemInstruction}${seedDirective}`
  }

  return {
    isToneLookup,
    systemInstruction,
    matchedArtistSeedId: matchedArtistSeed?.artist.id,
  }
}

export async function runChat(opts: RunChatOptions): Promise<RunChatResult> {
  // [hx-bugfix-audit-v5-7u-s2]
  const reqUserText = stripPresetContext(
    [...opts.messages].reverse().find((m) => m.role === 'user')?.content ?? ''
  )
  return runWithAcousticAuditContext({ userText: reqUserText, researchText: '' }, async () => {
  // [hx-tone-lookup-qa-v5-7m]
  const resolved = buildRunChatEffectiveSystemInstruction(opts)
  const effectiveOpts: RunChatOptions = {
    ...opts,
    lockStructure: resolved.isToneLookup ? false : opts.lockStructure,
    systemInstruction: resolved.systemInstruction,
  }
  const res = await executeCloudChatWithFallback(effectiveOpts)

  // [hx-hardening-v5-7r-s1]
  if (resolved.isToneLookup && !res.hsp && typeof res.message === 'string' && res.message.trim()) {
    const validatedLookup = validateToneLookupResponseModelIds(res.message, opts.targetVersion)
    if (validatedLookup.modified) {
      res.message = validatedLookup.text
    }
    const validatedParams = validateToneLookupResponseParams(res.message, reqUserText, opts.targetVersion)
    if (validatedParams.modified) {
      res.message = validatedParams.text
    }
  }

  if (res.hsp?.summary) {
    const latestUserText = stripPresetContext(
      [...opts.messages].reverse().find((m) => m.role === 'user')?.content ?? ''
    )
    // [hx-hardening-v5-7r-s4]
    if (!res.hsp.presetInfo) {
      const docForInfo =
        res.hsp.document ??
        (() => {
          if (typeof res.hsp?.hspString !== 'string') return undefined
          const braceIdx = res.hsp.hspString.indexOf('{')
          if (braceIdx < 0) return undefined
          try {
            return JSON.parse(res.hsp.hspString.slice(braceIdx)) as HspDocument
          } catch {
            return undefined
          }
        })()
      if (docForInfo) {
        res.hsp.presetInfo = buildPresetInfoMetadata(docForInfo, {
          userPrompt: latestUserText,
        })
      }
    }
    res.message = ensureUsageNotesInAssistantMessage(res.message, res.hsp.summary, latestUserText, {
      isFreshGenerate: !opts.currentPresetDocument,
    })
  }
  return res
  })
}
