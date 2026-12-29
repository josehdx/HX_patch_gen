// [hx-acoustic-sim-v5-6a-1]
// [hx-acoustic-sim-v5-6a]
import {
  detectPresetInstrumentRole,
  getDefaultVersion,
  getModel,
  isModelAllowedForVersion,
  validateAndClampParams,
} from './helix-catalog'
import type { HspBlock, HspDocument, HspParamValue } from './helix-schema'
import type { HighLevelPresetSpec } from './hsp-encoder'

export type AcousticStringStyle = 'nylon' | 'steel' | 'jumbo' | 'piezo'

export interface AcousticGuitarIntentResult {
  isAcousticMainGuitar: boolean
  stringStyle: AcousticStringStyle
  modeIndex: 0 | 1 | 2 | 3
  preferMono: boolean
  allowParallelElectric: boolean
  matchedReason: string
}

// [hx-bugfix-audit-v5-7u-s2]
import { AsyncLocalStorage } from 'node:async_hooks'

interface AcousticAuditStore {
  userText: string
  researchText: string
}

const acousticAuditStorage = new AsyncLocalStorage<AcousticAuditStore>()
let activeAuditUserText = ''
let activeAuditResearchText = ''

export function runWithAcousticAuditContext<T>(
  ctx: { userText?: string; researchText?: string },
  fn: () => T
): T {
  return acousticAuditStorage.run(
    {
      userText: String(ctx.userText ?? ''),
      researchText: String(ctx.researchText ?? ''),
    },
    fn
  )
}

export function setActiveAcousticAuditContext(ctx: {
  userText?: string
  researchText?: string
}): void {
  const store = acousticAuditStorage.getStore()
  if (store) {
    store.userText = String(ctx.userText ?? '')
    store.researchText = String(ctx.researchText ?? '')
    return
  }
  activeAuditUserText = String(ctx.userText ?? '')
  activeAuditResearchText = String(ctx.researchText ?? '')
}

export function appendAcousticResearchContext(snippet: string): void {
  const s = String(snippet ?? '').trim()
  if (!s) return
  const store = acousticAuditStorage.getStore()
  if (store) {
    store.researchText = `${store.researchText}\n${s}`.slice(-12000)
    return
  }
  activeAuditResearchText = `${activeAuditResearchText}\n${s}`.slice(-12000)
}

export function getActiveAcousticAuditContext(): {
  userText: string
  researchText: string
} {
  const store = acousticAuditStorage.getStore()
  if (store) {
    return {
      userText: store.userText,
      researchText: store.researchText,
    }
  }
  return {
    userText: activeAuditUserText,
    researchText: activeAuditResearchText,
  }
}

// [hx-locked-adapt-fixes-v5-9f-s2]
const NEGATIVE_ACOUSTIC_RE =
  /\b(?:no\s+acoustic|not\s+(?:an?\s+)?acoustic|without\s+(?:an?\s+|the\s+)?acoustic|(?:disable|bypass|turn\s+off|shut\s+off|leave\s+off|keep\s+off)\s+(?:the\s+)?acoustic(?:\s+sim(?:ulator)?)?|acoustic\s+sim(?:ulator)?\s*(?:=|:|\s+is|\s+set\s+to|\s+to)?\s*(?:off|false|bypassed|disabled)|electric\s+(?:guitar\s+)?only|acoustic\s+(?:360|bass))\b/i

const NYLON_CUE_RE =
  /\b(?:nylon[-\s]*strings?|classical(?:\s+guitar)?|flamenco(?:\s+guitar)?|spanish\s+guitar|gut[-\s]*strings?|requinto|bossa\s+nova|canc[ií][oó]n\s+del\s+mariachi|desperado\s+theme)\b/i

const JUMBO_CUE_RE =
  /\b(?:jumbo\s+acoustic|dreadnought|big\s+acoustic\s+strum(?:ming)?|12[-\s]*string\s+acoustic)\b/i

const PIEZO_CUE_RE =
  /\b(?:piezo(?:\s+(?:acoustic|pickup|guitar))?|under[-\s]*saddle\s+piezo|acoustic[-\s]*electric\s+piezo)\b/i

const EXPLICIT_ACOUSTIC_PROMPT_RE =
  /\b(?:acoustic\s+(?:guitar|tone|patch|preset|rig|sound|sim(?:ulator)?|strum(?:ming)?|fingerstyle|fingerpicking|picking|unplugged|ballad)|(?:nylon|steel)[-\s]*strings?(?:\s+guitar)?|classical\s+guitar|flamenco\s+guitar|spanish\s+guitar|requinto|dreadnought|jumbo\s+acoustic|parlor\s+guitar|piezo\s+(?:acoustic|guitar)|unplugged\s+(?:guitar|tone|session|version)|canc[ií][oó]n\s+del\s+mariachi)\b/i

const RESEARCH_ACOUSTIC_MAIN_RE =
  /\b(?:nylon[-\s]*string(?:ed)?\s+(?:acoustic\s+)?guitar|classical\s+guitar|flamenco\s+guitar|requinto|steel[-\s]*string\s+acoustic\s+guitar|acoustic\s+guitar\s+(?:is\s+used|throughout|lead|main|featured)|played\s+on\s+(?:an?\s+)?acoustic\s+guitar)\b/i

const EXPLICIT_ELECTRIC_RIG_RE =
  /\b(?:marshall|jcm\s*800|plexi|jtm\s*45|mesa|rectifier|5150|high[-\s]*gain|heavy\s+metal|djent|overdrive\s+amp|fuzz\s+lead|electric\s+lead|les\s+paul|strat(?:ocaster)?|tele(?:caster)?|out[-\s]*of[-\s]*phase|(?:hd2|agoura)_amp[a-z0-9_]+)\b/i

function stripNegatedAcousticSimClauses(rawText: string): string {
  if (!rawText) return ''
  const parts = rawText.split(/(\r?\n|(?<=[.!?])\s+|;)/)
  const kept: string[] = []
  for (const part of parts) {
    if (/\b(?:acoustic\s+sim(?:ulator)?|l6spb_acousgtrsim(?:stereo|mono)?)\b/i.test(part)) {
      const hasOffCue =
        /\b(?:bypass(?:ed|ing)?|disabl(?:e|ed|ing)|turn(?:ed|ing)?\s+off|leave\s+off|keep\s+off|unused|inactive)\b|\benabled\s*[:=]\s*false\b|\b(?:set|all)\s+to\s+(?:off|false|0|bypass(?:ed)?)\b/i.test(
          part
        )
      const hasExplicitEnableSim =
        /\b(?:enabl(?:e|ed)|turn\s+on|engage|activate)\s+(?:the\s+|`?0:b\d+`?\s*\()?\s*(?:acoustic\s+sim|l6spb_acousgtrsim)/i.test(
          part
        )
      const hasPrimaryAcousticGoal =
        /\b(?:acoustic\s+(?:guitar|tone|strum(?:ming)?|fingerstyle|fingerpicking|ballad|unplugged)|(?:nylon|steel)[-\s]*strings?|classical\s+guitar|flamenco\s+guitar|spanish\s+guitar|requinto|dreadnought|jumbo\s+acoustic|piezo)\b/i.test(
          part
        )
      if (hasOffCue && !hasExplicitEnableSim && !hasPrimaryAcousticGoal) {
        continue
      }
    }
    kept.push(part)
  }
  return kept.join('').trim()
}

export function detectAcousticGuitarIntent(
  userText: string,
  researchText = ''
): AcousticGuitarIntentResult {
  const cleanUser = String(userText ?? '')
    .split('[Active Helix Stadium Native Preset Context]')[0]
    .trim()
  const cleanResearch = String(researchText ?? '').trim()

  const neutral: AcousticGuitarIntentResult = {
    isAcousticMainGuitar: false,
    stringStyle: 'steel',
    modeIndex: 2,
    preferMono: false,
    allowParallelElectric: false,
    matchedReason: '',
  }

  if (!cleanUser && !cleanResearch) return neutral
  if (cleanUser && NEGATIVE_ACOUSTIC_RE.test(cleanUser)) return neutral
  if (cleanUser && detectPresetInstrumentRole(cleanUser) === 'bass') return neutral

  const positiveUser = stripNegatedAcousticSimClauses(cleanUser)
  const combined = `${positiveUser}\n${cleanResearch}`
  const hasExplicitPrompt = Boolean(positiveUser && EXPLICIT_ACOUSTIC_PROMPT_RE.test(positiveUser))
  const hasResearchMatch =
    Boolean(cleanResearch && RESEARCH_ACOUSTIC_MAIN_RE.test(cleanResearch)) &&
    !EXPLICIT_ELECTRIC_RIG_RE.test(cleanUser)

  if (!hasExplicitPrompt && !hasResearchMatch) {
    return neutral
  }

  let stringStyle: AcousticStringStyle = 'steel'
  let modeIndex: 0 | 1 | 2 | 3 = 2
  if (PIEZO_CUE_RE.test(combined)) {
    stringStyle = 'piezo'
    modeIndex = 3
  } else if (NYLON_CUE_RE.test(combined)) {
    stringStyle = 'nylon'
    modeIndex = 0
  } else if (JUMBO_CUE_RE.test(combined)) {
    stringStyle = 'jumbo'
    modeIndex = 1
  }

  const preferMono = /\b(?:mono\s+acoustic|acousgtrsimmono|\bmono\b)\b/i.test(cleanUser)
  const allowParallelElectric =
    /\b(?:split|parallel|blend|layer)\b/i.test(cleanUser) &&
    /\b(?:electric|amp|dirty|crunch)\b/i.test(cleanUser)

  return {
    isAcousticMainGuitar: true,
    stringStyle,
    modeIndex,
    preferMono,
    allowParallelElectric,
    matchedReason: hasExplicitPrompt
      ? `prompt (${stringStyle})`
      : `rig research (${stringStyle})`,
  }
}

function buildVoicedAcousticSimParams(intent: AcousticGuitarIntentResult): Record<string, number | boolean | string> {
  if (intent.stringStyle === 'nylon') {
    return {
      Mode: 0, // Standard warm body for nylon/classical/flamenco
      Body: 0.66,
      Top: 0.42,
      Shimmer: 0.0,
      Mix: 1.0,
      Level: 0.0,
    }
  }
  if (intent.stringStyle === 'jumbo') {
    return {
      Mode: 1, // Jumbo body resonance
      Body: 0.68,
      Top: 0.56,
      Shimmer: 0.08,
      Mix: 1.0,
      Level: 0.0,
    }
  }
  if (intent.stringStyle === 'piezo') {
    return {
      Mode: 3, // Piezo acoustic correction
      Body: 0.62,
      Top: 0.48,
      Shimmer: 0.05,
      Mix: 1.0,
      Level: 0.0,
    }
  }
  return {
    Mode: 2, // Enhanced crisp steel-string acoustic
    Body: 0.56,
    Top: 0.62,
    Shimmer: 0.1,
    Mix: 1.0,
    Level: 0.0,
  }
}

export function buildAcousticSimSystemPromptDirective(
  intent: AcousticGuitarIntentResult,
  hasActiveTemplate: boolean,
  lockStructure: boolean
): string {
  if (!intent.isAcousticMainGuitar) return ''
  const simModel = intent.preferMono ? 'L6SPB_AcousGtrSimMono' : 'L6SPB_AcousGtrSimStereo'
  const styleLabel =
    intent.stringStyle === 'nylon'
      ? 'Nylon-String / Classical / Flamenco Acoustic (Mode: 0 Standard warm body, Body ~0.66, Top ~0.42, Shimmer: 0.0, Mix: 1.0)'
      : intent.stringStyle === 'jumbo'
        ? 'Jumbo Acoustic Strumming (Mode: 1 Jumbo, Body ~0.68, Top ~0.56, Mix: 1.0)'
        : intent.stringStyle === 'piezo'
          ? 'Piezo Acoustic-Electric (Mode: 3 Piezo, Body ~0.62, Top ~0.48, Mix: 1.0)'
          : 'Steel-String Acoustic (Mode: 2 Enhanced, Body ~0.56, Top ~0.62, Shimmer ~0.10, Mix: 1.0)'

  if (hasActiveTemplate && lockStructure) {
    return `\n\n## MANDATORY ACOUSTIC GUITAR RULE (LOCKED TEMPLATE ACTIVE)\n- **Detected Main Guitar Role**: ${styleLabel}.\n- **Required Action**: Enable the template's Acoustic Simulator block (\`${simModel}\` / \`L6SPB_AcousGtrSimStereo\`, e.g. \`0:b01\`) with \`enabled: true\` and ${styleLabel}, keep input \`noiseGate: false\`, and bypass electric distortion/overdrive (\`HD2_Dist*\`), unrequested Wah (\`HD2_Wah*\`), electric Amp, and electric Cab blocks on the same path (unless blending electric + acoustic). If the locked template has no Acoustic Simulator block, keep the Amp/Cab active but clean (\`Drive <= 0.15\`, \`ODSwitch: false\`) and suggest unchecking Lock Structure.`
  }

  return `\n\n## MANDATORY ACOUSTIC GUITAR RULE (ACOUSTIC SIMULATOR ENFORCED)\n- **Detected Main Guitar Role**: ${styleLabel}.\n- **Required Signal Chain**: You MUST use \`${simModel}\` (\`Mix: 1.0\`) as the core tone generator directly **WITHOUT** any electric guitar amp (\`Agoura_Amp*\` / \`HD2_Amp*\`), electric guitar cab (\`HD2_CabMicIr_*\`), overdrive/distortion pedal, or unrequested Wah. Pair \`${simModel}\` with gentle studio compression (\`HX2_CompressorLAStudioCompMono\` before it), body-sculpting EQ (\`HX2_EQParametricStereo\`), and natural studio plate/room reverb (\`VIC_DynPlateStereo\`).`
}

function isAcousticSimModelId(modelId: string): boolean {
  return modelId === 'L6SPB_AcousGtrSimStereo' || modelId === 'L6SPB_AcousGtrSimMono'
}

function isElectricAmpOrCabModelId(modelId: string): boolean {
  return /^(?:Agoura_Amp|HD2_Amp|HD2_Preamp|HD2_CabMicIr_|HX2_ImpulseResponse)/i.test(modelId)
}

function isElectricDistortionModelId(modelId: string): boolean {
  const m = getModel(modelId)
  if (m?.category === 'distortion') return true
  return /^HD2_Dist/i.test(modelId)
}

function isWahModelId(modelId: string): boolean {
  const m = getModel(modelId)
  if (m?.category === 'wah') return true
  return /^HD2_Wah/i.test(modelId)
}

/**
 * Enforces Acoustic Simulator usage on fresh/unlocked `HighLevelPresetSpec` payloads
 * before `hsp-encoder` serializes them.
 */
export function enforceAcousticSimOnSpec(
  spec: HighLevelPresetSpec,
  opts?: {
    targetVersion?: string
    userText?: string
    researchText?: string
  }
): HighLevelPresetSpec {
  const userText = opts?.userText ?? activeAuditUserText
  const researchText = opts?.researchText ?? activeAuditResearchText
  const intent = detectAcousticGuitarIntent(userText, researchText)
  if (!intent.isAcousticMainGuitar || !Array.isArray(spec.flows) || spec.flows.length === 0) {
    return spec
  }

  const cloned = structuredClone(spec)
  const f0 = cloned.flows[0]
  if (!f0 || !Array.isArray(f0.blocks)) return spec

  const effectiveVersion = opts?.targetVersion || getDefaultVersion()
  const monoEntry = getModel('L6SPB_AcousGtrSimMono')
  const targetSimModel =
    intent.preferMono && monoEntry && isModelAllowedForVersion(monoEntry, effectiveVersion)
      ? 'L6SPB_AcousGtrSimMono'
      : 'L6SPB_AcousGtrSimStereo'
  const voicedParams = buildVoicedAcousticSimParams(intent)
  const userMentionsWah = /\bwah\b/i.test(userText)

  if (!intent.allowParallelElectric) {
    f0.blocks = f0.blocks.filter((blk) => {
      const mid = String(blk.modelId ?? '')
      if (blk.type === 'amp' || blk.type === 'cab' || isElectricAmpOrCabModelId(mid)) return false
      if (isElectricDistortionModelId(mid)) return false
      if (!userMentionsWah && isWahModelId(mid)) return false
      return true
    })
  }

  // Clear explicit positions on Path A so encoder packs blocks sequentially without gaps
  for (const blk of f0.blocks) {
    if ((blk.path ?? 0) === 0) {
      delete blk.position
    }
  }

  const existingSim = f0.blocks.find((b) => isAcousticSimModelId(String(b.modelId ?? '')))
  if (existingSim) {
    existingSim.enabled = true
    existingSim.type = 'fx'
    existingSim.params = {
      ...voicedParams,
      ...(existingSim.params ?? {}),
      Mix: 1.0,
    }
    if (existingSim.params.Mode === undefined || !/\bmode\b/i.test(userText)) {
      existingSim.params.Mode = intent.modeIndex
    }
  } else {
    const insertIdx = f0.blocks.findIndex((b) => {
      const cat = getModel(String(b.modelId ?? ''))?.category
      return cat !== 'dynamics'
    })
    const simBlock = {
      modelId: targetSimModel,
      type: 'fx' as const,
      enabled: true,
      path: 0 as const,
      params: voicedParams,
    }
    if (insertIdx < 0) f0.blocks.push(simBlock)
    else f0.blocks.splice(insertIdx, 0, simBlock)
  }

  // Ensure gentle studio compression + plate ambience if the stripped chain is bare
  const hasComp = f0.blocks.some((b) => getModel(String(b.modelId ?? ''))?.category === 'dynamics')
  if (!hasComp && f0.blocks.length <= 10 && getModel('HX2_CompressorLAStudioCompMono')) {
    f0.blocks.unshift({
      modelId: 'HX2_CompressorLAStudioCompMono',
      type: 'fx',
      enabled: true,
      path: 0,
      params: { PeakReduction: 0.35, Gain: 0.5, Mix: 1.0 },
    })
  }
  const hasReverb = f0.blocks.some((b) => getModel(String(b.modelId ?? ''))?.category === 'reverb')
  if (!hasReverb && f0.blocks.length <= 11 && getModel('VIC_DynPlateStereo')) {
    f0.blocks.push({
      modelId: 'VIC_DynPlateStereo',
      type: 'fx',
      enabled: true,
      path: 0,
      params: { Decay: 1.8, Predelay: 0.025, LowCut: 160, HighCut: 6500, Mix: 0.24 },
    })
  }

  return cloned
}

function makeHydratedHspParams(
  modelId: string,
  rawParams: Record<string, number | boolean | string>
): Record<string, HspParamValue> {
  const clamped = validateAndClampParams(modelId, rawParams)
  const out: Record<string, HspParamValue> = {}
  for (const [k, v] of Object.entries(clamped)) {
    out[k] = { value: v }
  }
  return out
}

function syncBlockEnabled(blk: HspBlock, enabled: boolean, activeSnap: number): void {
  const prev = blk['@enabled'] ?? { value: enabled }
  const next: HspBlock['@enabled'] = { ...prev, value: enabled }
  if (Array.isArray(prev.snapshots) && activeSnap >= 0 && activeSnap < prev.snapshots.length) {
    const snaps = [...prev.snapshots]
    snaps[activeSnap] = enabled
    next.snapshots = snaps
  }
  blk['@enabled'] = next
}

function syncParamValue(
  params: Record<string, HspParamValue>,
  key: string,
  val: number | boolean | string,
  activeSnap: number
): void {
  const prev = params[key] ?? { value: val }
  const next: HspParamValue = { ...prev, value: val }
  if (Array.isArray(prev.snapshots) && activeSnap >= 0 && activeSnap < prev.snapshots.length) {
    const snaps = [...prev.snapshots]
    snaps[activeSnap] = val
    next.snapshots = snaps
  }
  params[key] = next
}

/**
 * Deterministically enforces Acoustic Simulator rules on an `HspDocument` in place
 * (used by `modify_helix_template` in both Locked and Unlocked modes).
 */
export function enforceAcousticSimOnPresetDocument(
  doc: HspDocument,
  opts: {
    lockStructure: boolean
    targetVersion?: string
    userText?: string
    researchText?: string
  }
): {
  applied: boolean
  warnings: string[]
  skippedStructuralEdits: string[]
} {
  const userText = opts.userText ?? activeAuditUserText
  const researchText = opts.researchText ?? activeAuditResearchText
  const intent = detectAcousticGuitarIntent(userText, researchText)
  if (!intent.isAcousticMainGuitar || !Array.isArray(doc?.preset?.flow) || doc.preset.flow.length === 0) {
    return { applied: false, warnings: [], skippedStructuralEdits: [] }
  }

  const warnings: string[] = []
  const skippedStructuralEdits: string[] = []
  const activeSnap =
    typeof doc.preset?.params?.activesnapshot === 'number' &&
    Number.isInteger(doc.preset.params.activesnapshot)
      ? doc.preset.params.activesnapshot
      : 0

  const voicedParams = buildVoicedAcousticSimParams(intent)
  const explicitModeRequested = /\bmode\b/i.test(userText)
  const userMentionsWah = /\bwah\b/i.test(userText)

  // Locate any existing Acoustic Simulator block across flows
  let foundSim: { flowIndex: number; blockKey: string; block: HspBlock } | null = null
  for (let fIdx = 0; fIdx < doc.preset.flow.length && !foundSim; fIdx++) {
    const fl = doc.preset.flow[fIdx]
    if (!fl || typeof fl !== 'object') continue
    for (const [bKey, blk] of Object.entries(fl)) {
      const m0 = blk?.slot?.[0]?.model ?? ''
      if (isAcousticSimModelId(m0)) {
        foundSim = { flowIndex: fIdx, blockKey: bKey, block: blk }
        break
      }
    }
  }

  if (foundSim) {
    const simSlot = foundSim.block.slot[0]
    syncBlockEnabled(foundSim.block, true, activeSnap)
    const clampedVoiced = validateAndClampParams(simSlot.model, voicedParams)
    for (const [pk, pv] of Object.entries(clampedVoiced)) {
      if (pk === 'Mode' && explicitModeRequested && simSlot.params?.Mode !== undefined) continue
      syncParamValue(simSlot.params, pk, pv, activeSnap)
    }
    warnings.push(
      `Enforced Acoustic Simulator ${foundSim.flowIndex}:${foundSim.blockKey} (${simSlot.model}, Mode=${simSlot.params?.Mode?.value ?? intent.modeIndex}) for ${intent.matchedReason}.`
    )
  }

  const f0 = doc.preset.flow[0]
  if (!f0) return { applied: Boolean(foundSim), warnings, skippedStructuralEdits }

  // Disable input noise gate so acoustic fingerpicked/strummed decay tails ring naturally
  for (const blk of Object.values(f0)) {
    if (blk.type === 'input' && blk.slot?.[0]?.params?.noiseGate?.value === true) {
      syncParamValue(blk.slot[0].params, 'noiseGate', false, activeSnap)
    }
  }

  if (opts.lockStructure) {
    // Locked mode: cannot delete electric blocks, so bypass them in place when Acoustic Sim is active.
    // If no Acoustic Sim exists in the locked template (or user asked for parallel electric blend),
    // keep the Amp/Cab active at clean headroom rather than outputting raw DI.
    const simFlow = foundSim ? (doc.preset.flow[foundSim.flowIndex] ?? f0) : f0
    const simFlowIdx = foundSim ? foundSim.flowIndex : 0
    const simPath = foundSim ? foundSim.block.path : 0
    const shouldBypassElectricAmpCab = Boolean(foundSim) && !intent.allowParallelElectric

    for (const [bKey, blk] of Object.entries(simFlow)) {
      if (foundSim && (blk === foundSim.block || blk.path !== simPath)) continue
      const m0 = blk.slot?.[0]?.model ?? ''
      if (isElectricDistortionModelId(m0) && (blk['@enabled']?.value ?? true)) {
        syncBlockEnabled(blk, false, activeSnap)
        warnings.push(`Bypassed electric distortion ${simFlowIdx}:${bKey} (${m0}) so Acoustic Simulator stays clean.`)
      }
      if (!userMentionsWah && isWahModelId(m0) && (blk['@enabled']?.value ?? true)) {
        syncBlockEnabled(blk, false, activeSnap)
        warnings.push(`Bypassed unrequested wah ${simFlowIdx}:${bKey} (${m0}) for acoustic guitar tone.`)
      }
      const isAmpOrCab = blk.type === 'amp' || blk.type === 'cab' || isElectricAmpOrCabModelId(m0)
      if (isAmpOrCab) {
        if (shouldBypassElectricAmpCab) {
          if (blk['@enabled']?.value ?? true) {
            syncBlockEnabled(blk, false, activeSnap)
            warnings.push(
              `Bypassed electric ${blk.type} ${simFlowIdx}:${bKey} (${m0}) while Acoustic Simulator is active in locked mode.`
            )
          }
        } else if (blk.type === 'amp' && blk.slot?.[0]?.params) {
          const aParams = blk.slot[0].params
          for (const dKey of ['Drive', 'Gain']) {
            const cur = aParams[dKey]?.value
            if (typeof cur === 'number' && cur > 0.18) {
              syncParamValue(aParams, dKey, 0.15, activeSnap)
            }
          }
          if (aParams.ODSwitch?.value === true) {
            syncParamValue(aParams, 'ODSwitch', false, activeSnap)
          }
        }
      }
    }
    if (!foundSim) {
      warnings.push(
        'Locked template has no Acoustic Simulator block; kept Amp/Cab clean — uncheck Lock Structure to insert L6SPB_AcousGtrSimStereo.'
      )
    }
    return { applied: true, warnings, skippedStructuralEdits }
  }

  // Unlocked mode: strip electric guitar amp, cab, distortion, and unrequested wah blocks
  if (!intent.allowParallelElectric) {
    const removedModels: string[] = []
    for (const [bKey, blk] of Object.entries(f0)) {
      const m0 = blk.slot?.[0]?.model ?? ''
      const shouldRemove =
        blk.type === 'amp' ||
        blk.type === 'cab' ||
        isElectricAmpOrCabModelId(m0) ||
        isElectricDistortionModelId(m0) ||
        (!userMentionsWah && isWahModelId(m0))
      if (shouldRemove) {
        removedModels.push(`0:${bKey}(${m0})`)
        delete f0[bKey]
      }
    }
    if (removedModels.length > 0) {
      warnings.push(
        `Removed electric amp/cab/drive stages (${removedModels.join(', ')}) because Acoustic Simulator outputs direct acoustic tone.`
      )
    }
  }

  // [hx-bugfix-audit-v5-7u-s2]
  // If no Acoustic Simulator existed in the template, insert one at Path 1A pos 1 without overflowing 12 slots
  if (!foundSim) {
    const effectiveVersion = opts.targetVersion || getDefaultVersion()
    const monoEntry = getModel('L6SPB_AcousGtrSimMono')
    const targetSimModel =
      intent.preferMono && monoEntry && isModelAllowedForVersion(monoEntry, effectiveVersion)
        ? 'L6SPB_AcousGtrSimMono'
        : 'L6SPB_AcousGtrSimStereo'
    let newKey = 'b01'
    for (let n = 1; n < 100; n++) {
      const cand = `b${String(n).padStart(2, '0')}`
      if (!(cand in f0)) {
        newKey = cand
        break
      }
    }
    const existingP0 = Object.entries(f0)
      .filter(([, b]) => b.path === 0 && b.position >= 1 && b.position <= 12)
      .sort(([, a], [, b]) => a.position - b.position)
    if (existingP0.length >= 12) {
      let dropIdx = -1
      for (let i = existingP0.length - 1; i >= 0; i--) {
        const bt = existingP0[i][1].type
        if (bt !== 'split' && bt !== 'join') {
          dropIdx = i
          break
        }
      }
      if (dropIdx >= 0) {
        const [droppedKey, droppedBlk] = existingP0.splice(dropIdx, 1)[0]
        delete f0[droppedKey]
        warnings.push(
          `Removed overflow block 0:${droppedKey} (${droppedBlk.slot?.[0]?.model ?? droppedBlk.type}) to fit ${targetSimModel} within Path 1A's 12-slot grid.`
        )
      }
    }
    existingP0.forEach(([, blk], idx) => {
      blk.position = idx + 2
    })
    f0[newKey] = {
      '@enabled': { value: true },
      harness: { '@enabled': { value: true } },
      path: 0,
      position: 1,
      slot: [
        {
          model: targetSimModel,
          params: makeHydratedHspParams(targetSimModel, voicedParams),
        },
      ],
      type: 'fx',
    }
    warnings.push(
      `Inserted ${targetSimModel} at 0:${newKey} (Mode=${intent.modeIndex}) for ${intent.matchedReason}.`
    )
  }

  // Compact Path 1A positions sequentially (1..12) while preserving Split..Join spans & split.branch pointers
  const path0Proc = Object.entries(f0)
    .filter(([, b]) => b.path === 0 && b.position >= 1 && b.position <= 12)
    .sort(([, a], [, b]) => a.position - b.position)
  path0Proc.forEach(([, blk], idx) => {
    blk.position = Math.min(12, idx + 1)
  })

  const flowSplits = path0Proc.filter(([, b]) => b.type === 'split')
  const flowJoins = path0Proc.filter(([, b]) => b.type === 'join')
  const path1Entries = Object.entries(f0)
    .filter(([, b]) => b.path === 1 && b.position >= 1 && b.position <= 12)
    .sort(([kA, a], [kB, b]) => a.position - b.position || kA.localeCompare(kB))

  for (const [, sBlk] of flowSplits) {
    const closingJoin = flowJoins.find(([, jb]) => jb.position > sBlk.position)?.[1]
    const spanMaxPos = closingJoin ? closingJoin.position : 12
    const spanP1 = path1Entries.filter(
      ([, b]) => b.position >= sBlk.position && b.position <= spanMaxPos
    )
    if (spanP1.length > 0) {
      sBlk.branch = spanP1[0][0]
    } else if (sBlk.branch && !(sBlk.branch in f0)) {
      delete sBlk.branch
    }
  }
  if (flowSplits.length === 1 && flowJoins.length === 1 && path1Entries.length > 0) {
    const sPos = flowSplits[0][1].position
    const jBlk = flowJoins[0][1]
    const maxP1 = path1Entries.reduce((mx, [, b]) => Math.max(mx, b.position), 0)
    if (maxP1 > jBlk.position) {
      const compactStart = Math.min(12, sPos + 1)
      let c = compactStart
      for (const [, b] of path1Entries) {
        b.position = Math.min(12, c++)
      }
      const newMaxP1 = path1Entries.reduce((mx, [, b]) => Math.max(mx, b.position), 0)
      if (newMaxP1 > jBlk.position) {
        const delta = newMaxP1 - jBlk.position
        const maxP0After = path0Proc.reduce((mx, [, b]) => Math.max(mx, b.position), 0)
        if (maxP0After + delta <= 12) {
          for (const [, b] of path0Proc) {
            if (b.position >= jBlk.position) b.position += delta
          }
        }
      }
      flowSplits[0][1].branch = path1Entries[0][0]
    }
  }

  return { applied: true, warnings, skippedStructuralEdits }
}
