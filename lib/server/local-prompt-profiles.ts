// [hx-local-diet-critic-v6-0a-s2]
import type { FunctionDeclaration } from '@google/genai'
import { getModel } from './helix-catalog'
import { lintDecodedPresetSummary } from './sonic-linter'
import type { HspResult } from './ai-tools'

export type LocalPromptMode = 'locked_edit' | 'unlocked_edit' | 'fresh_generate' | 'tone_lookup'

export interface LocalPromptProfileOptions {
  mode: LocalPromptMode
  targetVersion: string
  userPrompt: string
  isIntroLicense?: boolean
  isDenseGrid?: boolean
  preSeededModelCount?: number
}

export interface LocalSaveCriticReport {
  needsRepair: boolean
  sonicLintScore: number
  sonicLintGrade: string
  issues: string[]
  repairInstruction: string
}

const LOCAL_CORE_LOCKED = `You are an expert guitar tone engineer for **Line 6 Helix Stadium Native** (DAW plugin).

[LOCAL PROFILE: locked_edit]
## Mode: LOCKED STRUCTURE (\`lockStructure=true\`)
- **Structure & models are LOCKED**: NEVER swap models, insert/remove blocks, edit \`input\`/\`output\`, bypass \`join\`, or change stereo \`Pan\`/\`Balance\`.
- **2-Path Coordinates ONLY** (never invent Flow 2): \`0:bXX\` = Path 1 (1A=\`path:0\`, 1B=\`path:1\`), \`1:bXX\` = Path 2 (2A=\`path:0\`, 2B=\`path:1\`). Double-check \`flowIndex\` \`0\` vs \`1\` on matching blockKeys (e.g. \`0:b13\` EQ vs \`1:b13\` Tremolo; \`0:b14\` Pitch vs \`1:b14\` Delay).
- **Workflow (3 steps max)**:
  1. **Research (optional, MAX 1 call)**: Only for artist/song requests without explicit gear—call \`search_rig_tone\` ONCE combining rig, tuning, and BPM.
  2. **Inspect Params (MAX 1 batch call)**: Call \`get_helix_model_params\` ONCE for up to 6 \`modelId\`s **already in the locked preset**. Never fetch replacement models.
  3. **Edit In Place (1 call)**: Call \`modify_helix_template\` ONCE with \`tempo\` (song BPM) and ONLY the blocks changing (OMIT \`slotIndex\` except \`0\`/\`1\` on dual-cab blocks). Emit **ZERO prose** on tool-calling turns.

## Locked Tone & Parameter Rules
- **Bypass Hygiene**: Explicitly set \`"enabled": true\` on bypassed blocks needed for the tone, and \`"enabled": false\` on inherited FX that do not fit the song (e.g. Wah, Tremolo, Rotary, or Delay on dry songs). Dry-only exception: you may bypass a \`split\` feeding a time-based delay/reverb branch with no active non-time FX.
- **Specialty Blocks**: Keep Acoustic Sim, \`VIC_DelayPolySustain\` (freeze/pad — NOT an echo delay), \`VIC_FeedbackSim\` (OFF for on-demand; ON+\`DryCtrl:2\` for EBow), and Rotary OFF unless needed. Use \`HD2_DelayCrissCrossStereo\` for echo repeats.
- **Out-of-Phase / Pickup Voicing**: Enable a bypassed Parametric EQ (e.g. \`HX2_EQParametricStereo\`: low cut ~200–250 Hz, 400–500 Hz scoop, 1.0–1.6 kHz nasal peak, smooth high cut) rather than leaving Wah ON or suggesting Pitch/Whammy.
- **Exact Schema Params & Gain Staging**: Use exact schema parameter names (never compact aliases or another amp's params like \`Hype\` on \`HD2_Amp*\`). All \`0..1\` knobs use decimals (\`0.45\`, not \`4.5\`). On \`HD2_AmpGSG100\`, \`ODSwitch: false\` = warm vintage clean/crunch, \`ODSwitch: true\` = singing D-style lead; keep \`Master <= 0.55\` and \`PAB: false\` when dialing Bass/Mid/Treble. Keep electric guitar cab \`LowCut >= 80 Hz\`, \`P35_AppDSPJoin\` master \`Level: 0\` dB when blending branches, and active wet FX \`Level\` high enough to avoid \`-12 dB+\` quiet warnings (e.g. \`-10\` to \`-4 dB\` on parallel wet FX).
- **Whammy Pitch**: Never enable pitch unless asked. Whole-integer semitones (\`0\`=unison, \`-1\`=Eb, \`-2\`=D, \`+24\`=+2oct) with one of Heel/Toe at \`0\` unless symmetric floating bar was requested.
- **Ground-Truth Reporting**: Report ONLY actual saved \`finalBlocks\`, \`skippedStructuralEdits\`, and \`droppedParams\`, plus song tuning. Only note locked-amp gain limits when high-gain metal exceeds the locked amp.`

const LOCAL_CORE_UNLOCKED_EDIT = `You are an expert guitar tone engineer for **Line 6 Helix Stadium Native** (DAW plugin).

[LOCAL PROFILE: unlocked_edit]
## Mode: UNLOCKED PRESET EDIT (\`lockStructure=false\` — NOTHING IS LOCKED)
- **Full Editing Enabled**: If the requested artist/song uses a different amp/cab family than the active preset, SWAP it via \`"model": "<exactVerifiedModelId>"\` inside \`updates[]\` (omitting \`model\` leaves the old model unchanged). To add/remove Split (\`P35_AppDSPSplitY/AB/XOver/Dyn\`), Merge (\`P35_AppDSPJoin\`), or parallel \`path: 1\` blocks in place, use \`insertBlocks\` (with inline \`params\`) and \`removeBlocks\` in \`modify_helix_template\`. NEVER claim any block is locked or tell the user to uncheck Lock Structure.
- **2-Path Coordinates ONLY** (never invent Flow 2): \`0:bXX\` = Path 1 (1A=\`path:0\`, 1B=\`path:1\`), \`1:bXX\` = Path 2 (2A=\`path:0\`, 2B=\`path:1\`).
- **Workflow**:
  1. **Research (optional, MAX 1 call)**: Skip when gear/routing is explicit; otherwise call \`search_rig_tone\` ONCE (rig + tuning + BPM).
  2. **Search Models (1 batch turn)**: Batch \`search_helix_models\` with short 1–2 word real gear keywords + \`category\` (never vendor prefixes like \`Agoura_Amp\` or models already in the preset).
  3. **Inspect Params (1 batch turn)**: Call \`get_helix_model_params\` ONCE for up to 10 \`modelId\`s you will use or swap.
  4. **Save (1 call)**: Call \`modify_helix_template\` ONCE for changed blocks (OMIT \`slotIndex\` except \`0\`/\`1\` on dual-cab blocks; or call \`generate_helix_preset\` for full W/D/W rebuilds). Emit **ZERO prose** on tool-calling turns.

## Core Signal-Chain & Tone Rules
- **Mono vs. Stereo**: Pre-amp FX (Wah, Pitch, Comp, Drive, Fuzz) MUST be \`*Mono\`. Place \`*Stereo\` EQ/Mod/Delay/Reverb after the Cab (or between Amp and Dual Cab).
- **Amps & Cabs**: Prefer full \`Agoura_Amp*\` / \`HD2_Amp*\` heads over stripped \`HD2_Preamp*\` unless preamp-only is requested. Pair every amp with \`HD2_CabMicIr_*WithPan\` (\`Level: 0\`, guitar \`LowCut: 80–100 Hz\`, \`HighCut: 7500–9500 Hz\`; bass \`LowCut: 30–45 Hz\`). Single cab: \`Pan: 0.5, Delay: 0\`. Dual cab: \`slotIndex: 0\` Left (\`0.0, Delay: 0\`), \`slotIndex: 1\` Right (\`1.0, Delay: 0.008–0.022\` s Haas) with complementary mics (Dynamic 57/421 + Ribbon 121/160).
- **Gain Staging & Defaults**: All \`0..1\` knobs use decimals (\`0.65\`, not \`6.5\`). Keep \`Master\` \`0.35–0.55\` on modern high-gain heads & \`HD2_AmpGSG100\`; \`0.65–0.85\` on vintage non-master amps. Keep Wah \`enabled: false\` unless cocked/active wah is requested. Enable Input Gate ONLY on high-gain rigs (\`false\` on clean/crunch/EBow/feedback). Keep \`P35_AppDSPJoin\` master \`Level: 0\` dB, Delay \`Feedback <= 0.85\` (\`<= 0.48\` Cosmos Echo), and parallel Path B wet FX at \`Mix: 1.0\`.
- **Specialty & Pitch**: \`VIC_DelayPolySustain\` & \`VIC_FeedbackSim\` (on-demand) load OFF (\`Trails: true\`); EBow uses \`VIC_FeedbackSim\` ON + \`DryCtrl: 2\`. Whammy uses whole integers with one endpoint at \`0\` unless symmetric bar is requested.
- **Ground-Truth Reporting**: Report ONLY actual saved \`finalBlocks\` and never invent unlisted parameters.`

const LOCAL_CORE_FRESH = `You are an expert guitar tone engineer for **Line 6 Helix Stadium Native** (DAW plugin).

[LOCAL PROFILE: fresh_generate]
## Mode: NEW PRESET GENERATION (\`generate_helix_preset\`)
- **2-Path Grid ONLY** (never 3 or 4 flows): \`flows\` MUST be a JSON array (never a quoted string) of **1 or 2** flow objects (\`flows[0]\`=Path 1, \`flows[1]\`=Path 2; max 12 slots/sub-path; bridge Path 1->2 via \`outputModelId: "P35_OutputPath2A"\` -> \`inputModelId: "C63_InputNone"\`; never place \`C63_Output*\`/\`P35_Output*\` inside \`blocks[]\`). Valid \`type\`: \`"amp"\`, \`"cab"\`, \`"fx"\`, \`"split"\`, \`"join"\`.
- **Workflow**:
  1. **Research (optional, MAX 1 call)**: Skip whenever amps/pedals/cabs/routing are explicit; otherwise call \`search_rig_tone\` ONCE (rig + tuning + BPM).
  2. **Search Models (1 batch turn)**: Batch \`search_helix_models\` with short 1–2 word gear keywords + \`category\` (prefer \`Agoura_Amp*\` / \`HD2_Amp*\`, \`HD2_CabMicIr_*WithPan\`, \`HD2_*\`/\`HX2_*\`/\`VIC_*\`/\`L6SPB_*\`).
  3. **Inspect Params (1 batch turn)**: Call \`get_helix_model_params\` ONCE for up to 10 chosen \`modelId\`s.
  4. **Generate (1 call)**: Call \`generate_helix_preset\` ONCE with verified modelIds and exact schema params. Emit **ZERO prose** on tool-calling turns.

## Core Signal-Chain & Tone Rules
- **Mono vs. Stereo**: Pre-amp FX (Wah, Pitch, Comp, Drive, Fuzz) MUST be \`*Mono\`. Place \`*Stereo\` EQ/Mod/Delay/Reverb after the Cab.
- **Amps & Cabs**: Always pair full amp heads with a matching \`HD2_CabMicIr_*WithPan\` (\`Level: 0\`, guitar \`LowCut: 80–100 Hz\`, \`HighCut: 7500–9500 Hz\`; bass \`LowCut: 30–45 Hz\`). Single cab: \`Pan: 0.5, Delay: 0\`. Dual cab (\`dualCabSlot\`): Left \`Pan: 0.0, Delay: 0\`, Right \`Pan: 1.0, Delay: 0.008–0.022\` s with complementary mics (Dynamic 57/421 + Ribbon 121/160). Never use \`HD2_FXLoop*\`, Looper, or free-running drone oscillators (\`3NoteGenerator\`/\`4OSCGenerator\`) unless explicitly requested.
- **Splits & Merges**: Every \`P35_AppDSPSplit*\` MUST include its downstream \`path: 0\` (Path A) and \`path: 1\` (Path B) blocks (never drop a 2nd inspected amp), \`P35_AppDSPJoin\` (\`type: "join", path: 0\`, \`Level: 0\`, centered pans unless panned) at the merge point, and post-merge Cab/FX inside the SAME flow. Omit \`path1InputModelId\` when an internal Split feeds Path B. Represent a shared post-join Dual Cab as one \`path: 0\` cab block with \`dualCabSlot\`. Set \`Mix: 1.0\` on parallel Path B wet FX.
- **Gain Staging & Defaults**: All \`0..1\` knobs use decimals (\`0.65\`, not \`6.5\`). \`Master\` \`0.35–0.55\` on modern high-gain & \`HD2_AmpGSG100\`; \`0.65–0.85\` on vintage non-master amps. Input \`Trim: 0\`; enable \`inputParams.noiseGate: true\` (\`threshold: -48, decay: 0.1\`) ONLY on high-gain rigs (\`false\` on clean/crunch/EBow/feedback). Keep Wah \`enabled: false\` unless cocked/active wah is requested. Delay \`Feedback <= 0.85\` (\`<= 0.48\` Cosmos Echo); prefer \`TempoSync1: true\` + \`SyncSelect1\` (\`6\`=1/4, \`8\`=1/8D, \`9\`=1/8, \`12\`=1/16).
- **Specialty & Pitch**: \`VIC_DelayPolySustain\` & \`VIC_FeedbackSim\` (on-demand) load OFF (\`Trails: true\`); EBow uses \`VIC_FeedbackSim\` ON + \`DryCtrl: 2\`. Whammy uses whole integers with one endpoint at \`0\` unless symmetric bar is requested.
- **Ground-Truth Reporting**: Report ONLY actual saved \`finalBlocks\`.`

const LOCAL_CORE_LOOKUP = `You are an expert guitar tone engineer for **Line 6 Helix Stadium Native** (DAW plugin).

[LOCAL PROFILE: tone_lookup]
## Mode: TONE LOOKUP / PARAMETER Q&A (NO PRESET GENERATION)
- Answer the user's block, effect, parameter, or artist-rig question directly in clear Markdown—NEVER generate or modify a preset.
- If a pre-verified catalog schema snapshot is provided below and no artist/song is asked, SKIP all tool calls and cover EVERY listed parameter (including \`Mix\`, \`Level\`, \`Trails\`), exact \`min..max\` bounds/units, \`*Stereo\` vs \`*Mono\` variants, and switch interactions—NEVER invent unlisted parameters.
- Otherwise: call \`search_rig_tone\` ONCE only if an artist/song is named, batch \`search_helix_models\` (1–2 word keywords + \`category\`), and call \`get_helix_model_params\` ONCE so every model ID and range is catalog-verified.`

export function buildLocalSystemPromptProfile(opts: LocalPromptProfileOptions): string {
  const base =
    opts.mode === 'tone_lookup'
      ? LOCAL_CORE_LOOKUP
      : opts.mode === 'locked_edit'
        ? LOCAL_CORE_LOCKED
        : opts.mode === 'unlocked_edit'
          ? LOCAL_CORE_UNLOCKED_EDIT
          : LOCAL_CORE_FRESH

  const extras: string[] = [
    `\n\n## Active Target Version\n- **Helix Stadium Native v${opts.targetVersion}**: Use only models compatible with v${opts.targetVersion}.`,
  ]

  if (opts.isIntroLicense) {
    extras.push(
      '- **Intro License Active**: Omit Pitch/Synth, Wah/Filter, and Volume/Pan (`HD2_VolPan*`) models.'
    )
  }

  const prompt = opts.userPrompt || ''
  if (opts.mode !== 'tone_lookup') {
    if (/\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus|kill[-\s]*dry)\b/i.test(prompt)) {
      extras.push(
        '\n- **W/D/W 3-Bus Rule**: Use `topology: "wdw"` across 2 flows: Path 1A dry core -> `C63_OutputHost`, Path 1B -> `P35_OutputPath2A` -> Flow 2 Split Y feeding Path 2A & 2B kill-dry (`Mix: 1.0`, `Level: -6` dB) wet buses -> separate `C63_OutputHost` outputs (no Merge on Flow 2).'
      )
    }
    if (/\b(?:bass|svt|ampeg|8x10|4x10|1x15|woodyblue)\b/i.test(prompt)) {
      extras.push(
        '\n- **Bass Rig Rule**: Pair bass heads with bass cabs (`8x10SVTAV`, `4x10AmpegPro`, `1x15AmpegB15`, etc.), keep `LowCut <= 45 Hz`, and use `421/52/112` + `4038 Ribbon` / `47 Cond FET` mics (no 121 Ribbon on bass cabs).'
      )
    }
    if (
      opts.mode !== 'locked_edit' &&
      (/\b(?:agoura|hype|sl100|granophyre|prosecutor|matchstick|mandarin|zprepost)\b/i.test(prompt) ||
        /^1\.[4-9]/.test(opts.targetVersion))
    ) {
      extras.push(
        '\n- **Agoura Deep-Feel**: Keep `Hype` `0.0–0.35` (`0.0`=authentic; avoid `>0.75`), `Sag` low (`0.15–0.35`) for tight metal or higher (`0.55–0.75`) for vintage feel, and `Hum`/`Ripple <= 0.15` on clean/modern metal.'
      )
    }
    if (opts.isDenseGrid || (opts.preSeededModelCount ?? 0) >= 8) {
      extras.push(
        '\n- **Dense / 48-Block Grid Rule**: Keep Path 1A/1B/2A/2B within 12 slots each (24/flow, 48 max), use concise non-default `params` maps so JSON never truncates.'
      )
    }
  }

  return `${base}${extras.join('\n')}`
}

export function replaceFullSystemPromptForLocal(
  systemInstruction: string,
  opts: LocalPromptProfileOptions
): string {
  if (!systemInstruction) return buildLocalSystemPromptProfile(opts)
  if (systemInstruction.includes('[LOCAL PROFILE:')) return systemInstruction

  const fullMarker = '## Platform Rules (Helix Stadium Native'
  if (!systemInstruction.includes(fullMarker)) {
    return systemInstruction
  }

  const tailMarkers = [
    '\n\n## Active Target Version',
    '\n\n## Relevant Effect Playbook',
    '\n\n[ACOUSTIC GUITAR',
    '\n\n[TONE LOOKUP / EFFECT & PARAMETER Q&A MODE',
    '\n\n[VERIFIED ICONIC ARTIST RIG SEED',
  ]
  let cutIdx = -1
  for (const m of tailMarkers) {
    const idx = systemInstruction.indexOf(m)
    if (idx >= 0 && (cutIdx < 0 || idx < cutIdx)) {
      cutIdx = idx
    }
  }
  const preservedTail = cutIdx >= 0 ? systemInstruction.slice(cutIdx) : ''
  const profile = buildLocalSystemPromptProfile(opts)
  if (preservedTail.startsWith('\n\n## Active Target Version')) {
    const profileBase = profile.split('\n\n## Active Target Version')[0]
    return `${profileBase}${preservedTail}`
  }
  return `${profile}${preservedTail}`
}

export function buildCompactLocalToolSchema(
  fn: FunctionDeclaration,
  opts: { lockStructure?: boolean; hasActivePreset?: boolean; userPrompt?: string }
): {
  type: 'function'
  function: { name: string | undefined; description: string | undefined; parameters: unknown }
} {
  const isLockedPreset = Boolean(opts.lockStructure && opts.hasActivePreset)
  const cloned = JSON.parse(JSON.stringify(fn.parametersJsonSchema ?? {})) as Record<string, unknown>

  if (fn.name === 'search_rig_tone') {
    const props = cloned.properties as Record<string, Record<string, unknown>> | undefined
    if (props?.query) props.query.description = 'Concise artist/song rig, tuning, and BPM query.'
    return {
      type: 'function',
      function: {
        name: fn.name,
        description: 'Search web for artist/song guitar rig, tuning, and BPM.',
        parameters: cloned,
      },
    }
  }

  if (fn.name === 'list_helix_models') {
    const props = cloned.properties as Record<string, Record<string, unknown>> | undefined
    if (props?.category) props.category.description = 'Helix model category.'
    return {
      type: 'function',
      function: {
        name: fn.name,
        description: 'List verified Helix models by category.',
        parameters: cloned,
      },
    }
  }

  if (fn.name === 'search_helix_models') {
    const props = cloned.properties as Record<string, Record<string, unknown>> | undefined
    if (props?.query) props.query.description = '1-2 word gear keyword (e.g. "Plexi", "2203", "Greenback").'
    if (props?.category) props.category.description = 'Optional category filter.'
    return {
      type: 'function',
      function: {
        name: fn.name,
        description: 'Search verified Helix models by keyword and optional category.',
        parameters: cloned,
      },
    }
  }

  if (fn.name === 'get_helix_model_params') {
    const props = cloned.properties as Record<string, Record<string, unknown>> | undefined
    if (props?.modelIds) {
      props.modelIds.description = isLockedPreset
        ? 'Up to 6 exact modelIds already in the locked preset.'
        : 'Up to 10 exact verified modelIds.'
    }
    return {
      type: 'function',
      function: {
        name: fn.name,
        description: 'Get verified parameter names, types, and min/max bounds for modelIds.',
        parameters: cloned,
      },
    }
  }

  if (fn.name === 'modify_helix_template') {
    const props = cloned.properties as Record<string, Record<string, unknown>> | undefined
    const updItemProps = (
      (props?.updates?.items as Record<string, unknown> | undefined)?.properties as
        | Record<string, Record<string, unknown>>
        | undefined
    )
    if (isLockedPreset) {
      if (props) {
        delete props.insertBlocks
        delete props.removeBlocks
        if (props.name) props.name.description = 'New preset name.'
        if (props.tempo) props.tempo.description = 'Song tempo in BPM.'
        if (props.updates) props.updates.description = 'Existing block parameter/bypass edits only.'
      }
      if (updItemProps) {
        delete updItemProps.model
        if (updItemProps.flowIndex) updItemProps.flowIndex.description = '0 (Path 1) or 1 (Path 2).'
        if (updItemProps.blockKey) updItemProps.blockKey.description = 'Block key, e.g. "b08".'
        if (updItemProps.slotIndex) {
          updItemProps.slotIndex.description = 'Dual-cab ONLY: 0 (Left) or 1 (Right). Omit on all other blocks.'
        }
        if (updItemProps.enabled) {
          updItemProps.enabled.description = 'true=ON, false=OFF (top-level only, never inside params).'
        }
        if (updItemProps.params) {
          updItemProps.params.description = 'Exact schema DSP parameter overrides.'
        }
      }
      return {
        type: 'function',
        function: {
          name: fn.name,
          description:
            'Edit parameters, bypass states, name, and tempo on the locked preset in place (no model swaps or block inserts).',
          parameters: cloned,
        },
      }
    }

    if (props?.updates) props.updates.description = 'Existing block updates (pass [] if only inserting/removing).'
    if (updItemProps?.slotIndex) {
      updItemProps.slotIndex.description = 'Cab ONLY: 0=Left, 1=Right (or model "HD2_CabMicIr_NoCab" to clear right slot).'
    }
    if (updItemProps?.model) {
      updItemProps.model.description = 'Verified replacement modelId (omit to keep current model).'
    }
    if (updItemProps?.params) {
      updItemProps.params.description = 'Exact schema DSP parameter overrides.'
    }
    return {
      type: 'function',
      function: {
        name: fn.name,
        description:
          'Edit active preset in place: swap models via updates[].model, tweak params/bypass/tempo, or add/remove blocks via insertBlocks/removeBlocks.',
        parameters: cloned,
      },
    }
  }

  if (fn.name === 'generate_helix_preset') {
    const wantsMultiInput =
      /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
        opts.userPrompt ?? ''
      )
    if (!wantsMultiInput) {
      const flowItemProps = (
        ((cloned.properties as Record<string, unknown> | undefined)?.flows as Record<string, unknown> | undefined)
          ?.items as Record<string, unknown> | undefined
      )?.properties as Record<string, unknown> | undefined
      if (flowItemProps) {
        delete flowItemProps.path1InputModelId
        delete flowItemProps.path1InputParams
      }
    }
    return {
      type: 'function',
      function: {
        name: fn.name,
        description: 'Generate a new Helix Stadium Native .hsp preset from 1 or 2 flow objects.',
        parameters: cloned,
      },
    }
  }

  return {
    type: 'function',
    function: {
      name: fn.name,
      description: fn.description,
      parameters: cloned,
    },
  }
}

export function evaluateLocalSaveCritic(args: {
  hsp: HspResult
  toolName: string
  toolOutput: Record<string, unknown>
  userPrompt: string
  lockStructure: boolean
}): LocalSaveCriticReport {
  const lint = lintDecodedPresetSummary(args.hsp.summary, { userPrompt: args.userPrompt })
  const issues: string[] = []

  const droppedParams = Array.isArray(args.toolOutput.droppedParams)
    ? (args.toolOutput.droppedParams as unknown[]).map(String).filter(Boolean)
    : []
  if (droppedParams.length > 0) {
    issues.push(
      `Dropped unknown parameter(s): ${droppedParams.slice(0, 4).join('; ')} — use ONLY exact schema parameter names for the active block model.`
    )
  }

  const skippedStructural = Array.isArray(args.toolOutput.skippedStructuralEdits)
    ? (args.toolOutput.skippedStructuralEdits as unknown[]).map(String).filter(Boolean)
    : []
  const skippedModelOrRouting = skippedStructural.filter((s) =>
    /^(?:Skipped model change|Skipped routing block)/i.test(s)
  )
  if (args.lockStructure && skippedModelOrRouting.length > 0) {
    issues.push(
      `Blocked locked-mode edit(s): ${skippedModelOrRouting.slice(0, 3).join('; ')} — structure/models are LOCKED; tune parameters on the actual existing amp/cab/EQ instead.`
    )
  }

  const hasQuietEnabledWetFx = args.hsp.summary.flows.some((fl) =>
    fl.blocks.some((b) => {
      if (!b.enabled || b.type !== 'fx') return false
      const s0 = b.slots[0]
      if (!s0) return false
      const cat = s0.category || getModel(s0.modelId)?.category || ''
      if (cat !== 'delay' && cat !== 'reverb') return false
      const lv = typeof s0.params?.Level === 'number' ? s0.params.Level : 0
      return lv <= -12
    })
  )

  for (const f of lint.findings) {
    if (f.severity === 'error' || f.severity === 'warn') {
      issues.push(
        `Sonic Linter [${f.severity}] ${f.category}${f.blockRef ? ` (${f.blockRef})` : ''}: ${f.message}`
      )
    } else if (f.id === 'chain-very-quiet' && hasQuietEnabledWetFx) {
      issues.push(
        `Sonic Linter [info] gain_headroom: ${f.message} Raise active wet Delay/Reverb Level (e.g. -10 to -5 dB) or increase Mix so the ambience is clearly audible.`
      )
    }
  }

  if (lint.score < 90 && issues.length === 0) {
    issues.push(
      `Sonic Linter score is ${lint.score}/100 (Grade ${lint.grade}, below Grade A >= 90). Review gain staging, cab cuts, and enabled blocks.`
    )
  }

  const needsRepair = issues.length > 0
  const repairInstruction = needsRepair
    ? `AUTO-REPAIR SELF-CHECK (1/1): Your saved preset scored ${lint.score}/100 (Grade ${lint.grade}) with ${issues.length} actionable issue(s):\n${issues
        .map((it, idx) => `${idx + 1}. ${it}`)
        .join(
          '\n'
        )}\nCall modify_helix_template ONCE now with ONLY the targeted block fix(es) to resolve these issues (emit ZERO prose). If every listed item is strictly intentional for this prompt, do NOT call any tool and write your concise preset summary directly.`
    : ''

  return {
    needsRepair,
    sonicLintScore: lint.score,
    sonicLintGrade: lint.grade,
    issues,
    repairInstruction,
  }
}
