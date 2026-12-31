import type { AiProvider, WebSearchMode } from '../types'
import type { SonicLintReport } from '../sonic-lint-types'
import { buildArtistRigSeedPromptDirective, loadArtistRigSeeds, matchArtistRigSeed } from './artist-rig-seeds'
import { HspDocument } from './helix-schema'
// [hx-acoustic-sim-v5-6a]
import {
  buildPresetInfoMetadata,
  type HspPresetInfoMetadata,
} from './hsp-encoder'
import { DecodedPresetSummary } from './hsp-decoder'
import {
  buildAcousticSimSystemPromptDirective,
  detectAcousticGuitarIntent,
  enforceAcousticSimOnPresetDocument,
  enforceAcousticSimOnSpec,
  setActiveAcousticAuditContext,
  runWithAcousticAuditContext,
} from './acoustic-sim-guard'
// [hx-decompose-v5-7q-s1]
// [hx-tone-lookup-param-linter-v5-9e-s2]
import {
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
// [hx-decompose-v5-9i-s2]
import {
  userRequestsEbowFeedback,
  userExplicitlyRequestsPolySustainOn,
  userExplicitlyRequestsFeedbackerOn,
  parseRequestedWdwSplitPreference,
  enforceStage3BlockReadinessOnFlows,
  ensureMatchingCabForGeneratedFlows,
  enforceStage4ToneSafetyOnFlows,
} from './flow-readiness-guards'
import type { RequestedWdwSplitPreference } from './flow-readiness-guards'
export {
  userRequestsEbowFeedback,
  userExplicitlyRequestsPolySustainOn,
  userExplicitlyRequestsFeedbackerOn,
  parseRequestedWdwSplitPreference,
  enforceStage3BlockReadinessOnFlows,
  ensureMatchingCabForGeneratedFlows,
  enforceStage4ToneSafetyOnFlows,
} from './flow-readiness-guards'
export type { RequestedWdwSplitPreference } from './flow-readiness-guards'
// [hx-decompose-v5-9i-s3]
import {
  encodeHspPreset,
  userMentionsPolySustainOrFreeze,
  userMentionsFeedbackerOrEbow,
  buildPerformanceUsageNotes,
  HELIX_SYNC_INDEX_LABELS,
  formatSingleSlotStateMeta,
  formatBlockSlotsForLocal,
  VENDOR_PREFIX_RE,
  resolveVerifiedModelMatches,
  buildLockedTopologyRefusal,
  guardLockedGenerateHelixPreset,
  parseLenientJsonArray,
  userRequestsExplicitJoinPan,
  userRequestsExplicitJoinMasterLevel,
  normalizeUnrequestedJoinMasterLevel,
  sanitizeUnrequestedJoinHardPan,
  extractBalancedJsonArray,
  coalesceParallelSubflows,
  compileDeterministicAdvancedSplits,
  validateAdvancedSplitSaveInvariants,
  applyGenerateHelixPreset,
} from './split-wdw-compilers'
export {
  encodeHspPreset,
  userMentionsPolySustainOrFreeze,
  userMentionsFeedbackerOrEbow,
  buildPerformanceUsageNotes,
  HELIX_SYNC_INDEX_LABELS,
  formatSingleSlotStateMeta,
  formatBlockSlotsForLocal,
  VENDOR_PREFIX_RE,
  resolveVerifiedModelMatches,
  buildLockedTopologyRefusal,
  guardLockedGenerateHelixPreset,
  parseLenientJsonArray,
  userRequestsExplicitJoinPan,
  userRequestsExplicitJoinMasterLevel,
  normalizeUnrequestedJoinMasterLevel,
  sanitizeUnrequestedJoinHardPan,
  extractBalancedJsonArray,
  coalesceParallelSubflows,
  compileDeterministicAdvancedSplits,
  validateAdvancedSplitSaveInvariants,
  applyGenerateHelixPreset,
} from './split-wdw-compilers'
// [hx-decompose-v5-9j-s2]
import {
  parseExplicitWetAndDelayIntent,
  userExplicitlyTargetsFlow0DryBlock,
  findDuplicateCategoryGroups,
  getLatestUserMessage,
  analyzeDuplicateTargetIntent,
  resolveClarificationFollowUp,
  applyModifyHelixTemplate,
} from './template-modifier'
import type {
  ExplicitWetAndDelayIntent,
  DuplicateCategoryGroup,
  ResolvedClarificationFollowUp,
} from './template-modifier'
export {
  parseExplicitWetAndDelayIntent,
  userExplicitlyTargetsFlow0DryBlock,
  findDuplicateCategoryGroups,
  getLatestUserMessage,
  analyzeDuplicateTargetIntent,
  resolveClarificationFollowUp,
  applyModifyHelixTemplate,
} from './template-modifier'
export type {
  ExplicitWetAndDelayIntent,
  DuplicateCategoryGroup,
  ResolvedClarificationFollowUp,
} from './template-modifier'
// [hx-decompose-v5-9j-s3]
import {
  HELIX_FUNCTION_DECLARATIONS,
  getActiveToolDeclarations,
  normalizeRequestedParamModelIds,
  sanitizeUnlockedSummaryText,
  buildCompactLocalParams,
  parseDuckDuckGoLiteHtml,
  raceWithCloudTimeout,
  extractLockedPresetProcessingModels,
  recordInspectedModelIds,
  filterStageAndDedupNativeToolCalls,
  dispatchSingleProviderChat,
} from './provider-chat-runners'
import type {
  ExecuteHelixToolOpts,
  NativeOpenAiToolCallEntry,
} from './provider-chat-runners'
export {
  HELIX_FUNCTION_DECLARATIONS,
  getActiveToolDeclarations,
  normalizeRequestedParamModelIds,
  sanitizeUnlockedSummaryText,
  buildCompactLocalParams,
  parseDuckDuckGoLiteHtml,
  raceWithCloudTimeout,
  extractLockedPresetProcessingModels,
  recordInspectedModelIds,
  filterStageAndDedupNativeToolCalls,
  dispatchSingleProviderChat,
} from './provider-chat-runners'
export type {
  ExecuteHelixToolOpts,
  NativeOpenAiToolCallEntry,
} from './provider-chat-runners'
// [hx-local-diet-critic-v6-0a-s2]
// [hx-local-fresh-params-v6-0c]
export {
  buildLocalSystemPromptProfile,
  replaceFullSystemPromptForLocal,
  buildCompactLocalToolSchema,
  sanitizeLocalGeneratePresetArgs,
  evaluateLocalSaveCritic,
} from './local-prompt-profiles'
export type {
  LocalPromptMode,
  LocalPromptProfileOptions,
  LocalSaveCriticReport,
} from './local-prompt-profiles'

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

// [hx-decompose-v5-9i-s3] encodeHspPreset extracted to ./split-wdw-compilers

// [hx-decompose-v5-9j-s3] searchRigTone extracted to ./provider-chat-runners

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
  // [hx-local-diet-critic-v6-0a-s2]
  enableLocalCriticRepair?: boolean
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

// [hx-decompose-v5-9j-s3] VALID_CATEGORIES..sanitizeUnlockedSummaryText extracted to ./provider-chat-runners

// [hx-decompose-v5-7r-s2] Effect playbook engine extracted to ./playbook-engine
// [hx-decompose-v5-9i-s2] userRequestsEbowFeedback, userExplicitlyRequestsPolySustainOn & userExplicitlyRequestsFeedbackerOn extracted to ./flow-readiness-guards

// [hx-decompose-v5-9i-s3] userMentionsPolySustainOrFreeze..buildPerformanceUsageNotes extracted to ./split-wdw-compilers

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

// [hx-decompose-v5-9j-s3] buildCompactLocalParams extracted to ./provider-chat-runners

// [hx-decompose-v5-9i-s3] HELIX_SYNC_INDEX_LABELS extracted to ./split-wdw-compilers

// [hx-decompose-v5-9j-s2] ExplicitWetAndDelayIntent..userExplicitlyTargetsFlow0DryBlock extracted to ./template-modifier

// [hx-decompose-v5-9i-s3] formatSingleSlotStateMeta & formatBlockSlotsForLocal extracted to ./split-wdw-compilers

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

// [hx-decompose-v5-9i-s3] VENDOR_PREFIX_RE & resolveVerifiedModelMatches extracted to ./split-wdw-compilers

// [hx-decompose-v5-9j-s2] DuplicateCategoryGroup..resolveClarificationFollowUp extracted to ./template-modifier

export type ModifyHelixTemplateOptions = Pick<
  RunChatOptions,
  'currentPresetDocument' | 'lockStructure' | 'targetVersion' | 'provider'
> & {
  latestUserMessage?: string
  inspectedModelIds?: string[]
  messages?: Array<{ role: 'user' | 'assistant'; content: string }>
}

// [hx-decompose-v5-9i-s3] buildLockedTopologyRefusal..sanitizeUnrequestedJoinHardPan extracted to ./split-wdw-compilers


// [hx-decompose-v5-7q-s1] enforceStereoIntegrityOnPresetDocument extracted to ./stereo-doc-guard
// [hx-decompose-v5-9j-s2] applyModifyHelixTemplate & applyModifyHelixTemplateCore extracted to ./template-modifier

// [hx-decompose-v5-9j-s3] ExecuteHelixToolOpts..dispatchSingleProviderChat extracted to ./provider-chat-runners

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
