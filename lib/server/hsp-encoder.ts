import {
  HspBlock,
  HspBlockType,
  HspDocument,
  HspFlow,
  HspParamValue,
  HspSlot,
  HspSnapshot,
  serializeHspDocument,
  validateHspDocument,
} from './helix-schema'
import {
  isUnsupportedHardwareLoopOrLooperModel,
  isInternalNonSelectableModel,
  isBassCabModel,
  isLegacyPre350CabModelId,
  isRightSlotNoCabSpecifier,
  resolveLegacyPre350CabModel,
  getModel,
  isKnownMonoCollapseFxModel,
  isModelAllowedForVersion,
  isStereoEffectModel,
  normalizeRoutingModelAlias,
  resolveChannelSiblingModel,
  validateAndClampParams,
} from './helix-catalog'

export interface HighLevelSlotSpec {
  modelId: string
  params?: Record<string, number | boolean | string>
}

export interface HighLevelBlockSpec {
  modelId: string
  type?: HspBlockType
  enabled?: boolean
  path?: 0 | 1
  position?: number
  params?: Record<string, number | boolean | string>
  /** Optional second slot for dual-cab blocks */
  dualCabSlot?: HighLevelSlotSpec
}

// [hx-io-merge-gain-staging-v5-7c-3]
export interface HighLevelInputParams {
  Trim?: number
  trim?: number
  noiseGate?: boolean
  Gate?: boolean
  gate?: boolean
  threshold?: number
  Threshold?: number
  decay?: number
  Decay?: number
}

export interface HighLevelOutputParams {
  gain?: number
  Level?: number
  level?: number
  pan?: number
  Pan?: number
}

function normalizeHighLevelInputParams(
  raw?: HighLevelInputParams
): Record<string, number | boolean | string> {
  const src = (raw ?? {}) as Record<string, unknown>
  const out: Record<string, number | boolean | string> = {}
  const rawGate = src.noiseGate ?? src.Gate ?? src.gate
  out.noiseGate = typeof rawGate === 'boolean' ? rawGate : false
  const rawThresh = src.threshold ?? src.Threshold
  if (typeof rawThresh === 'number' && Number.isFinite(rawThresh)) out.threshold = rawThresh
  const rawDecay = src.decay ?? src.Decay
  if (typeof rawDecay === 'number' && Number.isFinite(rawDecay)) out.decay = rawDecay
  const rawTrim = src.Trim ?? src.trim
  if (typeof rawTrim === 'number' && Number.isFinite(rawTrim)) out.Trim = rawTrim
  for (const [k, v] of Object.entries(src)) {
    if (
      ['noisegate', 'gate', 'threshold', 'decay', 'trim'].includes(k.toLowerCase()) ||
      (typeof v !== 'number' && typeof v !== 'boolean' && typeof v !== 'string')
    ) {
      continue
    }
    out[k] = v
  }
  return out
}

function normalizeHighLevelOutputParams(
  raw?: HighLevelOutputParams
): { gain: number; pan: number } {
  const src = (raw ?? {}) as Record<string, unknown>
  const rawGain = src.gain ?? src.Level ?? src.level
  const rawPan = src.pan ?? src.Pan
  return {
    gain: typeof rawGain === 'number' && Number.isFinite(rawGain) ? rawGain : 0,
    pan: typeof rawPan === 'number' && Number.isFinite(rawPan) ? rawPan : 0.5,
  }
}

export interface HighLevelFlowSpec {
  blocks: HighLevelBlockSpec[]
  inputModelId?: string
  inputParams?: HighLevelInputParams
  path1InputModelId?: string
  path1InputParams?: HighLevelInputParams
  outputModelId?: string
  outputParams?: HighLevelOutputParams
  path1OutputModelId?: string
  path1OutputParams?: HighLevelOutputParams
}


// [hx-true-stereo-guard-v5-7n]
export type StereoRoutingIntent = 'stereo' | 'mono' | 'auto'

const EXPLICIT_MONO_TARGET_RE =
  /\b(?:mono\s+(?:pa|foh|rig|output|cab|monitor|live|only|mix|preset|chain|signal)|single\s+speaker|sum(?:med)?\s+to\s+mono|collapse\s+to\s+mono|keep\s+it\s+mono)\b/i

const EXPLICIT_STEREO_TARGET_RE =
  /\b(?:true\s+stereo|in\s+stereo|stereo\s+(?:preset|rig|path|chain|tone|fx|effects?|delay|reverb|chorus|mod(?:ulation)?|output|spread|width|wide|image|imaging|dual\s+cab|dual\s+amp|split|merge|setup|patch)|wide\s+stereo|ping[-\s]?pong|wet\/dry\/wet|w\/d\/w)\b/i

/**
 * Infers explicit stereo vs. mono playback intent from user prompt text.
 * Returns 'auto' when neither stereo nor mono target is explicitly specified.
 */
export function detectStereoRoutingIntent(rawUserText?: string): StereoRoutingIntent {
  const text = String(rawUserText || '').trim()
  if (!text) return 'auto'
  const wantsMono = EXPLICIT_MONO_TARGET_RE.test(text)
  const wantsStereo = EXPLICIT_STEREO_TARGET_RE.test(text)
  if (wantsMono && !wantsStereo) return 'mono'
  if (wantsStereo) return 'stereo'
  return 'auto'
}


// [hx-signature-order-stereo-meta-v5-7p]
export interface HspPresetFocusBlock {
  flow: number
  path: 0 | 1
  position: number
  blockKey: string
  modelId: string
}

export interface HspPresetInfoMetadata {
  presetName: string
  tempo: number
  tuning: string
  recommendedGuitar: string
  stereoMode: 'True Stereo' | 'Wet/Dry/Wet (3-Bus Stereo)' | 'Mono'
  dawInsert: 'Mono -> Stereo (recommended)' | 'Mono -> Mono'
  focusBlock: HspPresetFocusBlock | null
  performanceControls: string[]
}

const PRE_AMP_SAFE_MONO_CATS_V57P = new Set(['wah', 'pitch', 'distortion', 'dynamics'])

function isPreAmpSafeMonoCollapseCandidate(modelId: string, targetVersion?: string): boolean {
  if (!modelId || isStereoEffectModel(modelId)) return false
  if (!isKnownMonoCollapseFxModel(modelId)) return false
  if (resolveChannelSiblingModel(modelId, 'stereo', targetVersion)) return false
  const cat = getModel(modelId)?.category ?? ''
  return PRE_AMP_SAFE_MONO_CATS_V57P.has(cat) || modelId === 'VIC_FeedbackSim'
}

function isNoiseGateFxModel(modelId: string): boolean {
  const cat = getModel(modelId)?.category ?? ''
  return cat === 'dynamics' && /gate/i.test(modelId)
}

function isWhammyOrOctavePitchModel(modelId: string): boolean {
  return (
    /(?:PitchWham|PolyWham|PolyCapo|PolyPitch|Octave|Boctaver)/i.test(modelId) &&
    !/Delay/i.test(modelId)
  )
}

function isVintageImpedanceFuzzModel(modelId: string): boolean {
  return /(?:ArbitratorFuzz|FuzzFace|Tycoctavia|PocketFuzz)/i.test(modelId)
}

function isEvhPreAmpModModel(modelId: string): boolean {
  return /(?:Phas|Flang)/i.test(modelId)
}

function isTimeBasedDelayOrReverbModel(modelId: string, delayOnly = false): boolean {
  if (modelId === 'VIC_DelayPolySustain') return false
  const cat = getModel(modelId)?.category ?? ''
  return delayOnly ? cat === 'delay' : cat === 'delay' || cat === 'reverb'
}

// [hx-bugfix-audit-v5-7u-s1]
function insertBlockIntoFlowSpecPath0(
  flowSpec: HighLevelFlowSpec,
  blk: HighLevelBlockSpec,
  preferredPos: number
): boolean {
  const blocks = flowSpec.blocks ?? []
  const p0Indices: number[] = []
  for (let i = 0; i < blocks.length; i++) {
    if ((blocks[i].path === 1 ? 1 : 0) === 0) p0Indices.push(i)
  }
  if (p0Indices.length >= 12) return false

  const targetPos = Math.max(1, Math.min(12, Math.round(preferredPos)))
  const allP0Explicit =
    p0Indices.length > 0 &&
    p0Indices.every((idx) => typeof blocks[idx].position === 'number' && Number.isFinite(blocks[idx].position))

  if (!allP0Explicit) {
    const targetOrder = Math.max(0, Math.min(p0Indices.length, targetPos - 1))
    const insertAt = targetOrder < p0Indices.length ? p0Indices[targetOrder] : blocks.length
    blk.path = 0
    delete blk.position
    blocks.splice(insertAt, 0, blk)
    flowSpec.blocks = blocks
    return true
  }

  const occupiedP0 = new Set<number>()
  let maxPosP0 = 0
  let maxShiftedExplicitP1 = 0
  for (const idx of p0Indices) {
    const pos = Math.round(blocks[idx].position!)
    occupiedP0.add(pos)
    if (pos > maxPosP0) maxPosP0 = pos
  }
  for (const b of blocks) {
    if ((b.path === 1 ? 1 : 0) === 1 && typeof b.position === 'number' && Number.isFinite(b.position)) {
      const p1Pos = Math.round(b.position)
      if (p1Pos >= targetPos && p1Pos > maxShiftedExplicitP1) maxShiftedExplicitP1 = p1Pos
    }
  }

  if (!occupiedP0.has(targetPos)) {
    blk.path = 0
    blk.position = targetPos
    blocks.push(blk)
    flowSpec.blocks = blocks
    return true
  }

  if (maxPosP0 >= 12) return false
  const canShiftExplicitP1 = maxShiftedExplicitP1 < 12
  for (const b of blocks) {
    const bPath = b.path === 1 ? 1 : 0
    if (bPath === 0 && typeof b.position === 'number' && Math.round(b.position) >= targetPos) {
      b.position = Math.round(b.position) + 1
    } else if (
      bPath === 1 &&
      canShiftExplicitP1 &&
      typeof b.position === 'number' &&
      Math.round(b.position) >= targetPos
    ) {
      b.position = Math.round(b.position) + 1
    }
  }
  blk.path = 0
  blk.position = targetPos
  blocks.push(blk)
  flowSpec.blocks = blocks
  return true
}

export function computePresetFocusCursor(builtFlows: HspFlow[]): {
  cursor: { flow: number; path: number; position: number }
  focusBlock: HspPresetFocusBlock | null
} {
  const candidates: Array<HspPresetFocusBlock & { priority: number }> = []
  builtFlows.forEach((fl, fIdx) => {
    for (const [bKey, blk] of Object.entries(fl)) {
      if (!blk || blk.type === 'input' || blk.type === 'output' || blk.type === 'split' || blk.type === 'join') {
        continue
      }
      if (blk['@enabled']?.value === false) continue
      const modelId = blk.slot?.[0]?.model ?? ''
      if (!modelId) continue
      const priority =
        blk.type === 'amp'
          ? 0
          : /AcousGtrSim/i.test(modelId)
            ? 1
            : blk.type === 'cab'
              ? 2
              : 3
      candidates.push({
        flow: fIdx,
        path: blk.path === 1 ? 1 : 0,
        position: Math.max(1, Math.min(12, blk.position)),
        blockKey: bKey,
        modelId,
        priority,
      })
    }
  })
  candidates.sort(
    (a, b) =>
      a.priority - b.priority ||
      a.flow - b.flow ||
      a.path - b.path ||
      a.position - b.position
  )
  const best = candidates[0]
  if (!best) {
    return { cursor: { flow: 0, path: 0, position: 1 }, focusBlock: null }
  }
  const focusBlock: HspPresetFocusBlock = {
    flow: best.flow,
    path: best.path,
    position: best.position,
    blockKey: best.blockKey,
    modelId: best.modelId,
  }
  return {
    cursor: { flow: best.flow, path: best.path, position: best.position },
    focusBlock,
  }
}

export function buildPresetInfoMetadata(
  doc: HspDocument,
  opts?: { userPrompt?: string; topology?: HighLevelPresetSpec['topology'] }
): HspPresetInfoMetadata {
  const prompt = String(opts?.userPrompt ?? '')
  const flows = doc.preset.flow ?? []
  const { focusBlock } = computePresetFocusCursor(flows)

  let hasDualCab = false
  let hasStereoFx = false
  let hasSpreadJoin = false
  let hasBassGear = false
  let hasAcousticSim = false
  let hasHighGainAmp = false
  const performanceControls: string[] = []

  flows.forEach((fl, fIdx) => {
    for (const [bKey, blk] of Object.entries(fl)) {
      if (!blk || blk.type === 'input' || blk.type === 'output') continue
      const m0 = blk.slot?.[0]?.model ?? ''
      const enabled = blk['@enabled']?.value !== false
      if (blk.type === 'cab' && enabled) {
        if ((blk.slot?.length ?? 0) >= 2 && !isRightSlotNoCabSpecifier(blk.slot?.[1]?.model ?? '')) {
          hasDualCab = true
        }
        if (isBassCabModel(m0)) hasBassGear = true
      } else if (blk.type === 'join' && enabled) {
        const aP = typeof blk.slot?.[0]?.params?.['A Pan']?.value === 'number' ? blk.slot[0].params['A Pan'].value : 0.5
        const bP = typeof blk.slot?.[0]?.params?.['B Pan']?.value === 'number' ? blk.slot[0].params['B Pan'].value : 0.5
        if (Math.abs(aP - bP) >= 0.05) hasSpreadJoin = true
      } else if (blk.type === 'amp' && enabled) {
        if (/bass|svt|ampeg|gk|woody|flip/i.test(m0)) hasBassGear = true
        if (/rect|515|2203|2cplus|revv|badonk|ubersonic|engl|diesel|archon|placater|solo|granophyre|prosecutor/i.test(m0)) {
          hasHighGainAmp = true
        }
      } else if (blk.type === 'fx') {
        if (enabled && isStereoEffectModel(m0)) hasStereoFx = true
        if (/AcousGtrSim/i.test(m0)) hasAcousticSim = true
        const cat = getModel(m0)?.category ?? ''
        if (cat === 'wah') {
          performanceControls.push(
            `${fIdx}:${bKey} ${m0} (${enabled ? 'active/cocked wah' : 'bypassed — assign EXP pedal'})`
          )
        } else if (/(?:PitchWham|PolyWham)/i.test(m0)) {
          performanceControls.push(
            `${fIdx}:${bKey} ${m0} (${enabled ? 'active pitch sweep — assign EXP pedal' : 'bypassed pitch sweep'})`
          )
        } else if (m0 === 'VIC_DelayPolySustain') {
          performanceControls.push(`${fIdx}:${bKey} VIC_DelayPolySustain (momentary freeze pad — starts OFF)`)
        } else if (m0 === 'VIC_FeedbackSim') {
          performanceControls.push(`${fIdx}:${bKey} VIC_FeedbackSim (on-demand feedbacker)`)
        }
      }
    }
  })

  const tuningMatch = prompt.match(
    /\b(drop\s+[a-g][#b]?|eb\s+standard|e\s*flat|d\s+standard|c#\s+standard|c\s+standard|b\s+standard|open\s+[a-g]|dadgad)\b/i
  )
  const tuning = tuningMatch
    ? tuningMatch[1].replace(/\s+/g, ' ').trim()
    : hasBassGear
      ? 'E Standard (Bass)'
      : 'E Standard'

  const recommendedGuitar = hasBassGear
    ? 'Electric bass'
    : hasAcousticSim
      ? 'Electric guitar (neck pickup -> Acoustic Sim)'
      : /\b(?:strat|tele|single[-\s]*coil|gilmour|srv|hendrix|mayer|edge)\b/i.test(prompt)
        ? 'Single-coil guitar (Strat / Tele)'
        : hasHighGainAmp || /\b(?:les\s+paul|humbucker|metal|hetfield|petrucci|slash|evh|van\s+halen)\b/i.test(prompt)
          ? 'Humbucker guitar (bridge pickup)'
          : 'Electric guitar (any pickups)'

  const isStereo =
    opts?.topology === 'wdw' || hasDualCab || hasStereoFx || hasSpreadJoin
  const stereoMode: HspPresetInfoMetadata['stereoMode'] =
    opts?.topology === 'wdw'
      ? 'Wet/Dry/Wet (3-Bus Stereo)'
      : isStereo
        ? 'True Stereo'
        : 'Mono'

  return {
    presetName: doc.meta.name,
    tempo: doc.preset.params.tempo,
    tuning,
    recommendedGuitar,
    stereoMode,
    dawInsert: isStereo ? 'Mono -> Stereo (recommended)' : 'Mono -> Mono',
    focusBlock,
    performanceControls,
  }
}

export interface HighLevelPresetSpec {
  /** Optional raw user prompt text for override-aware ordering & preset info metadata */
  userPrompt?: string
  /** Optional stereo routing intent ('stereo' | 'mono' | 'auto') */
  stereoIntent?: StereoRoutingIntent
  name: string
  topology?: 'standard' | 'parallel_join' | 'wet_dry' | 'wdw'
  flow0SplitModelId?: string
  flow0SplitParams?: Record<string, number | boolean | string>
  flow1SplitModelId?: string
  flow1SplitParams?: Record<string, number | boolean | string>
  tempo?: number
  activeSnapshot?: number
  inputLevel?: number
  outputLevel?: number
  inst1Z?: string
  inst2Z?: string
  snapshots?: Array<{
    name?: string
    color?: number
    tempo?: number
    valid?: boolean
  }>
  flows: HighLevelFlowSpec[]
}

export interface EncodeHspResult {
  presetInfo?: HspPresetInfoMetadata
  ok: boolean
  hspString?: string
  document?: HspDocument
  filename?: string
  errors: string[]
  warnings?: string[]
}

function toParamMap(
  modelId: string,
  rawParams?: Record<string, number | boolean | string>
): Record<string, HspParamValue> {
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
  const cleanedRaw: Record<string, number | boolean | string> = {}
  for (const [k, v] of Object.entries(rawParams ?? {})) {
    if ((v as unknown) === null || v === undefined) continue
    cleanedRaw[k] = v
  }
  if (
    modelId === 'P35_AppDSPSplitAB' &&
    cleanedRaw.RouteTo === undefined &&
    typeof cleanedRaw.BalanceA === 'number' &&
    typeof cleanedRaw.BalanceB === 'number'
  ) {
    const sum = cleanedRaw.BalanceA + cleanedRaw.BalanceB
    cleanedRaw.RouteTo = sum > 0 ? Number((cleanedRaw.BalanceB / sum).toFixed(4)) : 0.5
    delete cleanedRaw.BalanceA
    delete cleanedRaw.BalanceB
  }
  // [hx-tier1-stage2-encoder]
  const builtInCabDefaults: Record<string, number | boolean | string> =
    modelId.startsWith('HD2_CabMicIr_')
      ? {
          Level: 0,
          Delay: 0,
          ...(!isBassCabModel(modelId) ? { LowCut: 80 } : {}),
        }
      : {}
  const safeInput: Record<string, number | boolean | string> = {
    ...routingDefaults,
    ...builtInCabDefaults,
    ...cleanedRaw,
  }
  const mEntry = getModel(modelId)
  if (mEntry) {
    const canonByLower = new Map(
      Object.keys(mEntry.params).map((pk) => [pk.toLowerCase(), pk] as const)
    )
    for (const k of Object.keys(safeInput)) {
      if (k in mEntry.params) continue
      const kl = k.toLowerCase()
      if (kl === 'feedback' && 'FeedbackA' in mEntry.params && 'FeedbackB' in mEntry.params) {
        if (safeInput.FeedbackA === undefined) safeInput.FeedbackA = safeInput[k]
        if (safeInput.FeedbackB === undefined) safeInput.FeedbackB = safeInput[k]
        delete safeInput[k]
        continue
      }
      if (kl === 'gate' && 'noiseGate' in mEntry.params && safeInput.noiseGate === undefined) {
        safeInput.noiseGate = safeInput[k]
        delete safeInput[k]
        continue
      }
      if (kl === 'level' && 'gain' in mEntry.params && !('Level' in mEntry.params) && safeInput.gain === undefined) {
        safeInput.gain = safeInput[k]
        delete safeInput[k]
        continue
      }
      const canonKey = canonByLower.get(kl)
      if (canonKey && !(canonKey in safeInput)) {
        safeInput[canonKey] = safeInput[k]
        delete safeInput[k]
      }
    }
  }
  if (modelId === 'HD2_AmpMatchstickJump' || modelId === 'HD2_AmpMatchstickCh1') {
    if (safeInput.Ch1Drive === 0 && (safeInput.Ch2Drive === undefined || safeInput.Ch2Drive === 0)) {
      safeInput.Ch1Drive = 0.55
    }
  }
  if (modelId.includes('Delay') && typeof safeInput.Headroom === 'number' && safeInput.Headroom < 0) {
    safeInput.Headroom = 0
  }
  const clamped = validateAndClampParams(modelId, safeInput)
  if (modelId.includes('Delay') && typeof clamped.Headroom === 'number' && clamped.Headroom < 0) {
    clamped.Headroom = 0
  }
  const out: Record<string, HspParamValue> = {}
  for (const [k, v] of Object.entries(clamped)) {
    out[k] = { value: v }
  }
  return out
}

function buildHspSlot(
  model: string,
  params: Record<string, HspParamValue>,
  includeSlotEnabled: boolean
): HspSlot {
  if (includeSlotEnabled) {
    return { '@enabled': true, model, params } as HspSlot
  }
  return { model, params }
}

const VALID_EXPLICIT_BLOCK_TYPES = new Set<HspBlockType>([
  'amp',
  'cab',
  'fx',
  'split',
  'join',
  'send',
  'return',
  'looper',
  'ir',
])

function inferBlockType(modelId: string, explicit?: HspBlockType): HspBlockType {
  const entry = getModel(modelId)
  if (entry) {
    if (entry.type === 'split') return 'split'
    if (entry.type === 'join') return 'join'
    if (entry.type === 'cab' || entry.category === 'cab') return 'cab'
    if (entry.type === 'amp' || entry.category === 'amp') return 'amp'
  }
  const lower = modelId.toLowerCase()
  if (lower.includes('split')) return 'split'
  if (lower.includes('join')) return 'join'
  if (lower.includes('cabmicir') || lower.includes('impulseresponse') || /^(?:hd2|hx2?)_cab/i.test(modelId) || explicit === 'ir') return 'cab'
  if (/(?:^|_)(?:amp|preamp)/i.test(modelId)) return 'amp'
  if (explicit && VALID_EXPLICIT_BLOCK_TYPES.has(explicit)) return explicit
  return 'fx'
}

export function sanitizeHspFilename(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
    .replace(/\s+/g, ' ')
    .slice(0, 80)
  return `${cleaned || 'Helix_Stadium_Preset'}.hsp`
}

const VERIFIED_SPLIT_MODELS = new Set([
  'P35_AppDSPSplitY',
  'P35_AppDSPSplitAB',
  'P35_AppDSPSplitXOver',
  'P35_AppDSPSplitDyn',
])

function buildResolvedSplitBlockSpec(
  requestedModelId: string | undefined,
  requestedParams: Record<string, number | boolean | string> | undefined,
  position: number,
  defaultModel: 'P35_AppDSPSplitAB' | 'P35_AppDSPSplitY'
): HighLevelBlockSpec {
  const norm = requestedModelId ? normalizeRoutingModelAlias(requestedModelId) : defaultModel
  const modelId = VERIFIED_SPLIT_MODELS.has(norm) ? norm : defaultModel
  const defaultParams: Record<string, number | boolean | string> =
    modelId === 'P35_AppDSPSplitY'
      ? { BalanceA: 0.5, BalanceB: 0.5, enable: true }
      : modelId === 'P35_AppDSPSplitXOver'
        ? { Frequency: 650, Reverse: false, enable: true }
        : modelId === 'P35_AppDSPSplitDyn'
          ? { Threshold: -30, Attack: 0.01, Decay: 0.2, Reverse: false, enable: true }
          : { RouteTo: 0.5, enable: true }
  return {
    modelId,
    type: 'split',
    path: 0,
    position,
    enabled: true,
    params: {
      ...defaultParams,
      ...(requestedParams ?? {}),
      enable: true,
    },
  }
}

const RECOGNIZED_INPUT_ENDPOINT_MODELS = new Set(['C63_InputHost', 'C63_InputNone'])
const RECOGNIZED_OUTPUT_ENDPOINT_MODELS = new Set([
  'C63_OutputHost',
  'P35_OutputPath2A',
  'P35_OutputPath2B',
  'P35_OutputPath2A_B',
  'P35_OutputNone',
])

function canonicalizeEndpointModelId(
  rawId: string | undefined
): { kind: 'input' | 'output'; modelId: string } | null {
  if (typeof rawId !== 'string' || !rawId.trim()) return null
  const norm = normalizeRoutingModelAlias(rawId.trim())
  if (/^(?:p35|c63)_(?:appdsp)?outputhost$/i.test(norm)) {
    return { kind: 'output', modelId: 'C63_OutputHost' }
  }
  if (/^(?:p35|c63)_(?:appdsp)?outputnone$/i.test(norm)) {
    return { kind: 'output', modelId: 'P35_OutputNone' }
  }
  if (/^(?:p35|c63)_(?:appdsp)?inputhost$/i.test(norm)) {
    return { kind: 'input', modelId: 'C63_InputHost' }
  }
  if (/^(?:p35|c63)_(?:appdsp)?inputnone$/i.test(norm)) {
    return { kind: 'input', modelId: 'C63_InputNone' }
  }
  if (RECOGNIZED_INPUT_ENDPOINT_MODELS.has(norm)) {
    return { kind: 'input', modelId: norm }
  }
  if (RECOGNIZED_OUTPUT_ENDPOINT_MODELS.has(norm)) {
    return { kind: 'output', modelId: norm }
  }
  return null
}

function tryParseJsonArray(raw: unknown): unknown[] | null {
  if (Array.isArray(raw)) return raw
  if (typeof raw === 'string') {
    const trimmed = raw.trim()
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed)) return parsed
      } catch {
        return null
      }
    }
  }
  return null
}

function rebalanceClosedDualAmpSpans(blocks: HighLevelBlockSpec[], warnings: string[]): void {
  let splitIdx = -1
  for (let i = 0; i < blocks.length; i++) {
    const bt = inferBlockType(normalizeRoutingModelAlias(blocks[i].modelId), blocks[i].type)
    if (bt === 'split') {
      splitIdx = i
    } else if (bt === 'join') {
      blocks[i].path = 0
      if (splitIdx >= 0) {
        const spanP0: number[] = []
        const spanP1: number[] = []
        for (let k = splitIdx + 1; k < i; k++) {
          if (blocks[k].path === 1) spanP1.push(k)
          else spanP0.push(k)
        }
        if (spanP0.length === 0 && spanP1.length >= 2) {
          const p1AmpOffsets: number[] = []
          for (let pos = 0; pos < spanP1.length; pos++) {
            if (inferBlockType(blocks[spanP1[pos]].modelId, blocks[spanP1[pos]].type) === 'amp') {
              p1AmpOffsets.push(pos)
            }
          }
          if (p1AmpOffsets.length >= 2) {
            const splitBeforeOffset = p1AmpOffsets[1]
            const movedModels: string[] = []
            for (let pos = 0; pos < splitBeforeOffset; pos++) {
              const blkIdx = spanP1[pos]
              blocks[blkIdx].path = 0
              movedModels.push(blocks[blkIdx].modelId)
            }
            const secondAmpModel = blocks[spanP1[splitBeforeOffset]].modelId
            warnings.push(
              `Moved parallel branch (${movedModels.join(' -> ')}) to Path A (path: 0) opposite "${secondAmpModel}" on Path B (path: 1).`
            )
          }
        }
      }
      splitIdx = -1
    }
  }
}

function normalizeIncomingFlowsSpec(
  rawFlowsInput: unknown,
  warnings: string[]
): HighLevelFlowSpec[] {
  const parsedArr = tryParseJsonArray(rawFlowsInput)
  if (!parsedArr || parsedArr.length === 0) return []

  // [hx-48block-encoder-bareblocks-v4]
  const normalizedArr: unknown[] = []
  let strayBlocks: HighLevelBlockSpec[] = []
  const flushStrayBlocks = () => {
    if (strayBlocks.length === 0) return
    normalizedArr.push({
      inputModelId: 'C63_InputNone',
      outputModelId: 'C63_OutputHost',
      blocks: strayBlocks,
    })
    strayBlocks = []
  }
  for (const item of parsedArr) {
    if (
      item &&
      typeof item === 'object' &&
      !Array.isArray(item) &&
      !('blocks' in (item as Record<string, unknown>)) &&
      typeof (item as Record<string, unknown>).modelId === 'string'
    ) {
      strayBlocks.push(structuredClone(item as HighLevelBlockSpec))
    } else {
      flushStrayBlocks()
      normalizedArr.push(item)
    }
  }
  flushStrayBlocks()

  let flows: HighLevelFlowSpec[] = []
  for (const rawItem of normalizedArr) {
    let obj: unknown = rawItem
    if (typeof obj === 'string') {
      try {
        obj = JSON.parse(obj)
      } catch {
        continue
      }
    }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) continue
    const cloned = structuredClone(obj as HighLevelFlowSpec)
    const parsedBlocks = tryParseJsonArray((cloned as unknown as { blocks?: unknown }).blocks)
    cloned.blocks = parsedBlocks
      ? (parsedBlocks.filter((b) => Boolean(b && typeof b === 'object')) as HighLevelBlockSpec[])
      : []

    const in0Ep = canonicalizeEndpointModelId(cloned.inputModelId)
    if (in0Ep) {
      cloned.inputModelId = in0Ep.kind === 'input' ? in0Ep.modelId : 'C63_InputNone'
    } else if (typeof cloned.inputModelId === 'string' && cloned.inputModelId.trim()) {
      warnings.push(`Ignored invalid inputModelId "${cloned.inputModelId}"; falling back to default input endpoint.`)
      delete cloned.inputModelId
    }
    const in1Ep = canonicalizeEndpointModelId(cloned.path1InputModelId)
    if (in1Ep) {
      cloned.path1InputModelId = in1Ep.kind === 'input' ? in1Ep.modelId : undefined
    } else if (typeof cloned.path1InputModelId === 'string' && cloned.path1InputModelId.trim()) {
      warnings.push(`Removed invalid path1InputModelId "${cloned.path1InputModelId}".`)
      delete cloned.path1InputModelId
    }
    const out0Ep = canonicalizeEndpointModelId(cloned.outputModelId)
    if (out0Ep && out0Ep.kind === 'output') {
      cloned.outputModelId = out0Ep.modelId
    } else if (typeof cloned.outputModelId === 'string' && cloned.outputModelId.trim()) {
      warnings.push(`Replaced invalid outputModelId "${cloned.outputModelId}" with "C63_OutputHost".`)
      cloned.outputModelId = 'C63_OutputHost'
    }
    const out1Ep = canonicalizeEndpointModelId(cloned.path1OutputModelId)
    if (out1Ep && out1Ep.kind === 'output') {
      cloned.path1OutputModelId = out1Ep.modelId
    } else if (typeof cloned.path1OutputModelId === 'string' && cloned.path1OutputModelId.trim()) {
      warnings.push(`Removed invalid path1OutputModelId "${cloned.path1OutputModelId}".`)
      delete cloned.path1OutputModelId
    }

    const keptBlocks: HighLevelBlockSpec[] = []
    for (const blk of cloned.blocks) {
      if (!blk || typeof blk.modelId !== 'string') continue
      const ep = canonicalizeEndpointModelId(blk.modelId)
      if (ep) {
        if (ep.kind === 'output') {
          if (blk.path === 1) {
            if (!cloned.path1OutputModelId) cloned.path1OutputModelId = ep.modelId
          } else if (!cloned.outputModelId) {
            cloned.outputModelId = ep.modelId
          }
        } else {
          if (blk.path === 1) {
            if (!cloned.path1InputModelId) cloned.path1InputModelId = ep.modelId
          } else if (!cloned.inputModelId) {
            cloned.inputModelId = ep.modelId
          }
        }
        warnings.push(
          `Hoisted endpoint model "${blk.modelId}" out of processing blocks[] onto flow ${ep.kind} config.`
        )
        continue
      }
      if (isInternalNonSelectableModel(blk.modelId)) {
        warnings.push(
          `Omitted internal harness/placeholder block "${blk.modelId}" from signal chain.`
        )
        continue
      }
      if (isUnsupportedHardwareLoopOrLooperModel(blk.modelId, blk.type)) {
        warnings.push(
          `Omitted hardware FX Loop / Looper block "${blk.modelId}" — Helix Stadium Native is a DAW plugin; route external hardware loops or loopers on your DAW track.`
        )
        continue
      }
      if (isLegacyPre350CabModelId(blk.modelId)) {
        const migrated = resolveLegacyPre350CabModel(blk.modelId)
        if (migrated) {
          warnings.push(
            `Converted legacy pre-3.50 Helix/Hybrid cab "${blk.modelId}" to "${migrated.model}" (tone may differ slightly from pre-3.50 Hybrid Cabs).`
          )
          blk.modelId = migrated.model
          blk.type = 'cab'
        }
      }
      if (blk.dualCabSlot && isLegacyPre350CabModelId(blk.dualCabSlot.modelId)) {
        const migratedDual = resolveLegacyPre350CabModel(blk.dualCabSlot.modelId)
        if (migratedDual) {
          warnings.push(
            `Converted legacy pre-3.50 Helix/Hybrid right-slot cab "${blk.dualCabSlot.modelId}" to "${migratedDual.model}".`
          )
          blk.dualCabSlot.modelId = migratedDual.model
        }
      }
      if (
        blk.dualCabSlot &&
        (isInternalNonSelectableModel(blk.dualCabSlot.modelId) ||
          isRightSlotNoCabSpecifier(blk.dualCabSlot.modelId))
      ) {
        delete blk.dualCabSlot
        warnings.push(
          'Cleared NO CAB placeholder from right cab slot (dualCabSlot) to encode a clean Single Cab.'
        )
      }
      keptBlocks.push(blk)
    }
    cloned.blocks = keptBlocks
    const firstRoutingBlk = keptBlocks.find((b) => {
      const bt = inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type)
      return bt === 'split' || bt === 'join'
    })
    if (
      firstRoutingBlk &&
      inferBlockType(normalizeRoutingModelAlias(firstRoutingBlk.modelId), firstRoutingBlk.type) ===
        'split' &&
      cloned.path1InputModelId === 'C63_InputHost'
    ) {
      delete cloned.path1InputModelId
      warnings.push(
        'Cleared redundant path1InputModelId="C63_InputHost" because Path B is fed by an internal Split block.'
      )
    }
    flows.push(cloned)
  }

  // [hx-48block-encoder-coalesce-v3]
  if (
    flows.length === 4 &&
    (flows[0].blocks ?? []).length > 0 &&
    (flows[1].blocks ?? []).length > 0 &&
    (flows[2].blocks ?? []).length > 0 &&
    (flows[3].blocks ?? []).length > 0 &&
    (flows[0].blocks ?? []).every((b) => (b.path ?? 0) === 0) &&
    (flows[1].blocks ?? []).every((b) => b.path === 1) &&
    (flows[2].blocks ?? []).every((b) => (b.path ?? 0) === 0) &&
    (flows[3].blocks ?? []).every((b) => b.path === 1)
  ) {
    const combineSpanPair = (fl0: HighLevelFlowSpec, fl1: HighLevelFlowSpec): HighLevelFlowSpec => {
      const b0 = fl0.blocks ?? []
      const b1 = fl1.blocks ?? []
      let jIdx = -1
      for (let i = b0.length - 1; i >= 0; i--) {
        if (inferBlockType(normalizeRoutingModelAlias(b0[i].modelId), b0[i].type) === 'join') {
          jIdx = i
          break
        }
      }
      return {
        ...fl0,
        blocks: jIdx >= 0 ? [...b0.slice(0, jIdx), ...b1, ...b0.slice(jIdx)] : [...b0, ...b1],
      }
    }
    flows.splice(0, 4, combineSpanPair(flows[0], flows[1]), combineSpanPair(flows[2], flows[3]))
    warnings.push(
      "Coalesced 4 parallel Path A/B sub-flows (1A+1B, 2A+2B) into Helix Stadium Native's 2-flow grid."
    )
  }

  if (flows.length > 2) {
    const origCount = flows.length
    const countType = (fl: HighLevelFlowSpec, t: 'split' | 'join'): number =>
      (fl.blocks ?? []).filter(
        (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === t
      ).length

    while (flows.length > 2) {
      let mergeIdx = -1
      for (let i = 0; i < flows.length - 1; i++) {
        const leftUnclosed = countType(flows[i], 'split') > countType(flows[i], 'join')
        const rightCloses = countType(flows[i + 1], 'join') > countType(flows[i + 1], 'split')
        if (leftUnclosed && rightCloses) {
          mergeIdx = i
          break
        }
      }
      if (mergeIdx === -1) {
        for (let i = 0; i < flows.length - 1; i++) {
          if (countType(flows[i], 'split') > countType(flows[i], 'join')) {
            mergeIdx = i
            break
          }
        }
      }
      if (mergeIdx === -1) {
        mergeIdx = flows.length - 2
      }
      const left = flows[mergeIdx]
      const right = flows[mergeIdx + 1]
      const mergedBlocks: HighLevelBlockSpec[] = [
        ...(left.blocks ?? []),
        ...(right.blocks ?? []),
      ].map((b) => ({ ...b, position: undefined }))
      let seenClosedJoin = false
      let openSplits = 0
      for (const mb of mergedBlocks) {
        const mbt = inferBlockType(normalizeRoutingModelAlias(mb.modelId), mb.type)
        if (mbt === 'split') {
          openSplits++
          seenClosedJoin = false
        } else if (mbt === 'join') {
          openSplits = Math.max(0, openSplits - 1)
          mb.path = 0
          seenClosedJoin = openSplits === 0
        } else if (seenClosedJoin && openSplits === 0) {
          mb.path = 0
        }
      }
      const combined: HighLevelFlowSpec = {
        blocks: mergedBlocks,
        ...(left.inputModelId ? { inputModelId: left.inputModelId } : {}),
        ...(left.inputParams ? { inputParams: left.inputParams } : {}),
        ...(left.path1InputModelId ? { path1InputModelId: left.path1InputModelId } : {}),
        ...(left.path1InputParams ? { path1InputParams: left.path1InputParams } : {}),
        ...(right.outputModelId
          ? { outputModelId: right.outputModelId }
          : left.outputModelId
            ? { outputModelId: left.outputModelId }
            : {}),
        ...(right.outputParams
          ? { outputParams: right.outputParams }
          : left.outputParams
            ? { outputParams: left.outputParams }
            : {}),
        ...(right.path1OutputModelId
          ? { path1OutputModelId: right.path1OutputModelId }
          : left.path1OutputModelId
            ? { path1OutputModelId: left.path1OutputModelId }
            : {}),
        ...(right.path1OutputParams
          ? { path1OutputParams: right.path1OutputParams }
          : left.path1OutputParams
            ? { path1OutputParams: left.path1OutputParams }
            : {}),
      }
      flows.splice(mergeIdx, 2, combined)
    }
    warnings.push(
      `Coalesced ${origCount} sub-branch flow entries into Helix Stadium Native's 2-flow (Path 1 / Path 2) grid.`
    )
  }

  for (const fl of flows) {
    rebalanceClosedDualAmpSpans(fl.blocks ?? [], warnings)
  }

  return flows.slice(0, 2)
}

export function encodeHspPreset(
  spec: HighLevelPresetSpec,
  targetVersion?: string
): EncodeHspResult {
  const tempo = typeof spec.tempo === 'number' && Number.isFinite(spec.tempo) ? spec.tempo : 120
  const warnings: string[] = []
  let flowsSpec: HighLevelFlowSpec[] = normalizeIncomingFlowsSpec(
    (spec as unknown as { flows?: unknown }).flows,
    warnings
  )

  // Auto-promote flat 1-flow specs into a true 2-Flow 3-Bus Kill-Dry W/D/W rig when topology === 'wdw'
  if (spec.topology === 'wdw' && flowsSpec.length === 1) {
    const srcBlocks = flowsSpec[0].blocks ?? []
    const cabIdx = srcBlocks.findIndex((b) => inferBlockType(b.modelId, b.type) === 'cab')
    const ampIdx = srcBlocks.findIndex((b) => inferBlockType(b.modelId, b.type) === 'amp')
    const pivotIdx = cabIdx >= 0 ? cabIdx : ampIdx
    const coreBlocks: HighLevelBlockSpec[] = []
    const wetCandidates: HighLevelBlockSpec[] = []
    const explicitSplits: HighLevelBlockSpec[] = []

    srcBlocks.forEach((blk, idx) => {
      const normBlkId = normalizeRoutingModelAlias(blk.modelId)
      const m = getModel(normBlkId)
      const bType = inferBlockType(normBlkId, blk.type)
      if (bType === 'split') {
        explicitSplits.push({ ...blk, modelId: normBlkId, type: 'split' })
        return
      }
      const isPostCoreWet =
        pivotIdx >= 0 &&
        idx > pivotIdx &&
        bType === 'fx' &&
        normBlkId !== 'VIC_DelayPolySustain' &&
        (m?.category === 'delay' || m?.category === 'reverb' || m?.category === 'modulation')
      if (isPostCoreWet) {
        wetCandidates.push({ ...blk, modelId: normBlkId })
      } else {
        coreBlocks.push({ ...blk, modelId: normBlkId, path: 0, position: undefined })
      }
    })

    if (wetCandidates.length === 0) {
      wetCandidates.push(
        {
          modelId: 'HD2_DelayCrissCrossStereo',
          type: 'fx',
          enabled: true,
          params: {
            Mix: 1.0,
            Level: -6,
            TempoSync1: true,
            TempoSync2: true,
            SyncSelect1: 6,
            SyncSelect2: 8,
            PanA: 0,
            PanB: 1,
            Headroom: 0,
          },
        },
        {
          modelId: 'VIC_ReverbRotatingStereo',
          type: 'fx',
          enabled: true,
          params: {
            Mix: 1.0,
            Level: -6,
            Decay: 3.6,
            Predelay: 0.032,
            LowCut: 180,
            HighCut: 8500,
          },
        }
      )
    } else if (wetCandidates.length === 1) {
      const onlyCat = getModel(wetCandidates[0].modelId)?.category
      wetCandidates.push(
        onlyCat === 'reverb'
          ? {
              modelId: 'HD2_DelayCrissCrossStereo',
              type: 'fx',
              enabled: true,
              params: {
                Mix: 1.0,
                Level: -6,
                TempoSync1: true,
                TempoSync2: true,
                SyncSelect1: 6,
                SyncSelect2: 8,
                PanA: 0,
                PanB: 1,
                Headroom: 0,
              },
            }
          : {
              modelId: 'VIC_ReverbRotatingStereo',
              type: 'fx',
              enabled: true,
              params: {
                Mix: 1.0,
                Level: -6,
                Decay: 3.6,
                Predelay: 0.032,
                LowCut: 180,
                HighCut: 8500,
              },
            }
      )
    }

    const resolvedFlow0Split = buildResolvedSplitBlockSpec(
      spec.flow0SplitModelId ?? explicitSplits[0]?.modelId,
      spec.flow0SplitParams ?? explicitSplits[0]?.params,
      12,
      'P35_AppDSPSplitAB'
    )
    coreBlocks.push(resolvedFlow0Split)

    const resolvedBridgeOut = flowsSpec[0].path1OutputModelId
      ? normalizeRoutingModelAlias(flowsSpec[0].path1OutputModelId)
      : 'P35_OutputPath2A'
    const usesDual2ABBridge = resolvedBridgeOut === 'P35_OutputPath2A_B'

    const flow1Blocks: HighLevelBlockSpec[] = usesDual2ABBridge
      ? []
      : [
          buildResolvedSplitBlockSpec(
            spec.flow1SplitModelId ?? explicitSplits[1]?.modelId,
            spec.flow1SplitParams ?? explicitSplits[1]?.params,
            2,
            'P35_AppDSPSplitY'
          ),
        ]

    wetCandidates.forEach((wb, wIdx) => {
      const targetPath: 0 | 1 = wIdx % 2 === 0 ? 0 : 1
      const stereoSib = !isStereoEffectModel(wb.modelId)
        ? resolveChannelSiblingModel(wb.modelId, 'stereo', targetVersion)
        : undefined
      const effId = stereoSib ? stereoSib.model : wb.modelId
      const effModel = getModel(effId)
      const nextParams: Record<string, number | boolean | string> = { ...(wb.params ?? {}) }
      if (effModel && 'Mix' in effModel.params) {
        nextParams.Mix = 1.0
      }
      if (effModel && 'Level' in effModel.params && nextParams.Level === undefined) {
        nextParams.Level = -6
      }
      flow1Blocks.push({
        ...wb,
        modelId: effId,
        type: 'fx',
        enabled: true,
        path: targetPath,
        position: 3 + Math.floor(wIdx / 2),
        params: nextParams,
      })
    })

    flowsSpec = [
      {
        inputModelId: flowsSpec[0].inputModelId
          ? normalizeRoutingModelAlias(flowsSpec[0].inputModelId)
          : 'C63_InputHost',
        inputParams: flowsSpec[0].inputParams,
        outputModelId: 'C63_OutputHost',
        outputParams: flowsSpec[0].outputParams ?? { gain: 0, pan: 0.5 },
        path1OutputModelId: resolvedBridgeOut.startsWith('P35_OutputPath2')
          ? resolvedBridgeOut
          : 'P35_OutputPath2A',
        path1OutputParams: flowsSpec[0].path1OutputParams ?? { gain: 0, pan: 0.5 },
        blocks: coreBlocks,
      },
      {
        inputModelId: 'C63_InputNone',
        ...(usesDual2ABBridge ? { path1InputModelId: 'C63_InputNone' } : {}),
        outputModelId: 'C63_OutputHost',
        outputParams: { gain: 0, pan: 0.5 },
        path1OutputModelId: 'C63_OutputHost',
        path1OutputParams: { gain: 0, pan: 0.5 },
        blocks: flow1Blocks,
      },
    ]
    warnings.push(
      'Restructured preset into a 2-Flow 3-Bus Kill-Dry Wet/Dry/Wet rig (Flow 1 Dry Host + Path 1B->Flow 2 Dual Mix=1.0 Wet Buses).'
    )
  } else if (spec.topology === 'wdw' && flowsSpec.length === 2) {
    const f0Blocks = flowsSpec[0].blocks ?? []
    const f0SplitIdx = f0Blocks.findIndex(
      (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
    )
    if (f0SplitIdx >= 0 && spec.flow0SplitModelId) {
      const existingSplit = f0Blocks[f0SplitIdx]
      f0Blocks[f0SplitIdx] = buildResolvedSplitBlockSpec(
        spec.flow0SplitModelId,
        { ...(existingSplit.params ?? {}), ...(spec.flow0SplitParams ?? {}) },
        existingSplit.position ?? 12,
        'P35_AppDSPSplitAB'
      )
    } else if (
      f0SplitIdx < 0 &&
      !(flowsSpec[0].outputModelId && normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2'))
    ) {
      f0Blocks.push(
        buildResolvedSplitBlockSpec(
          spec.flow0SplitModelId,
          spec.flow0SplitParams,
          12,
          'P35_AppDSPSplitAB'
        )
      )
      flowsSpec[0].blocks = f0Blocks
    }
    const f1Blocks = flowsSpec[1].blocks ?? []
    const f1SplitIdx = f1Blocks.findIndex(
      (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
    )
    if (f1SplitIdx >= 0 && spec.flow1SplitModelId) {
      const existingF1Split = f1Blocks[f1SplitIdx]
      f1Blocks[f1SplitIdx] = buildResolvedSplitBlockSpec(
        spec.flow1SplitModelId,
        { ...(existingF1Split.params ?? {}), ...(spec.flow1SplitParams ?? {}) },
        existingF1Split.position ?? 2,
        'P35_AppDSPSplitY'
      )
    }
    if (!flowsSpec[0].path1OutputModelId) {
      flowsSpec[0].path1OutputModelId =
        flowsSpec[0].outputModelId &&
        normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2')
          ? normalizeRoutingModelAlias(flowsSpec[0].outputModelId)
          : 'P35_OutputPath2A'
    } else {
      flowsSpec[0].path1OutputModelId = normalizeRoutingModelAlias(flowsSpec[0].path1OutputModelId)
    }
    if (
      !flowsSpec[0].outputModelId ||
      normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2') ||
      normalizeRoutingModelAlias(flowsSpec[0].outputModelId) === 'P35_OutputNone'
    ) {
      flowsSpec[0].outputModelId = 'C63_OutputHost'
    }
    const f1HasSplitNoJoin =
      (flowsSpec[1].blocks ?? []).some(
        (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
      ) &&
      !(flowsSpec[1].blocks ?? []).some(
        (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'join'
      )
    if (f1HasSplitNoJoin) {
      flowsSpec[1].outputModelId = 'C63_OutputHost'
      if (!flowsSpec[1].path1OutputModelId || normalizeRoutingModelAlias(flowsSpec[1].path1OutputModelId) === 'P35_OutputNone') {
        flowsSpec[1].path1OutputModelId = 'C63_OutputHost'
      }
    }
    if (flowsSpec[0].path1OutputModelId === 'P35_OutputPath2A_B') {
      flowsSpec[1].path1InputModelId = flowsSpec[1].path1InputModelId ?? 'C63_InputNone'
      const hasF1Join = (flowsSpec[1].blocks ?? []).some(
        (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'join'
      )
      if (!hasF1Join && Array.isArray(flowsSpec[1].blocks)) {
        flowsSpec[1].blocks = flowsSpec[1].blocks.filter(
          (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) !== 'split'
        )
      }
    }
    if (!flowsSpec[1].inputModelId) {
      flowsSpec[1].inputModelId = 'C63_InputNone'
    }
    for (const wb of flowsSpec[1].blocks ?? []) {
      const wm = getModel(wb.modelId)
      if (wm && (wm.category === 'delay' || wm.category === 'reverb') && 'Mix' in wm.params) {
        wb.enabled = wb.enabled ?? true
        wb.params = { ...(wb.params ?? {}), Mix: 1.0 }
      }
    }
  }

  if (flowsSpec.length === 0) {
    return { ok: false, errors: ['At least 1 flow is required'] }
  }
  // [hx-hardening-v5-7r-s3]
  // [hx-bugfix-audit-v5-7u-s1]
  // Parallel Path B Kill-Dry Hygiene: normalize wet delay/reverb/modulation/pitch blocks on Path B to Mix=1.0
  // ONLY when Path B is a parallel wet auxiliary branch alongside an audible dry Path A (never on 24/48-block
  // serial extensions, independent Path B Host inputs, SplitXOver frequency bands, or parallel amp/cab/drive rigs).
  {
    const promptStr = String(spec.userPrompt ?? '')
    const allowParallelDryBlend =
      /\b(?:dry\s+blend|parallel\s+dry|blend\s+dry|mix\s*(?:at|to|:|=)?\s*(?:0?\.[1-8]|[1-8]\d%)|dry\s+signal\s+on\s+path\s*b)\b/i.test(
        promptStr
      )
    if (!allowParallelDryBlend && spec.topology !== 'wdw') {
      for (const flSpec of flowsSpec) {
        const flBlks = flSpec.blocks ?? []
        const hasIndependentPath1In =
          typeof flSpec.path1InputModelId === 'string' &&
          normalizeRoutingModelAlias(flSpec.path1InputModelId) === 'C63_InputHost'
        const normOut0 = flSpec.outputModelId ? normalizeRoutingModelAlias(flSpec.outputModelId) : ''
        const rawOutGain0 =
          flSpec.outputParams?.gain ?? flSpec.outputParams?.Level ?? flSpec.outputParams?.level
        const path0Muted =
          normOut0 === 'P35_OutputNone' ||
          (typeof rawOutGain0 === 'number' && Number.isFinite(rawOutGain0) && rawOutGain0 <= -59)
        const activeSplits = flBlks.filter(
          (b) => b.enabled !== false && inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
        )
        const hasEligibleParallelSplit =
          activeSplits.length > 0 &&
          activeSplits.every((sp) => {
            const normSp = normalizeRoutingModelAlias(sp.modelId)
            if (normSp === 'P35_AppDSPSplitXOver') return false
            const routeTo = typeof sp.params?.RouteTo === 'number' ? sp.params.RouteTo : undefined
            if (normSp === 'P35_AppDSPSplitAB' && routeTo !== undefined && routeTo >= 0.99) return false
            return true
          })
        const pathBHasOwnCore = flBlks.some((b) => {
          if ((b.path === 1 ? 1 : 0) !== 1 || b.enabled === false) return false
          const bt = inferBlockType(b.modelId, b.type)
          if (bt === 'amp' || bt === 'cab' || bt === 'ir') return true
          const cat = getModel(b.modelId)?.category ?? ''
          return cat === 'amp' || cat === 'cab' || cat === 'distortion' || /AcousGtrSim/i.test(b.modelId)
        })
        if (hasIndependentPath1In || path0Muted || !hasEligibleParallelSplit || pathBHasOwnCore) {
          continue
        }
        for (const blk of flBlks) {
          if ((blk.path === 1 ? 1 : 0) !== 1 || blk.enabled === false) continue
          if (blk.modelId === 'VIC_DelayPolySustain') continue
          const mEntry = getModel(blk.modelId)
          if (!mEntry || !('Mix' in mEntry.params)) continue
          if (
            mEntry.category === 'delay' ||
            mEntry.category === 'reverb' ||
            mEntry.category === 'modulation' ||
            mEntry.category === 'pitch'
          ) {
            const curMix = typeof blk.params?.Mix === 'number' ? blk.params.Mix : undefined
            if (curMix === undefined || curMix < 0.99) {
              blk.params = { ...(blk.params ?? {}), Mix: 1.0 }
            }
          }
        }
      }
    }
  }


  if (spec.topology !== 'wdw' && flowsSpec.length === 2) {
    const [f0, f1] = flowsSpec
    const hasCustomIo = Boolean(
      f0.outputModelId || f0.path1OutputModelId ||
      f1.inputModelId || f1.path1InputModelId || f1.outputModelId || f1.path1OutputModelId
    )
    if ((f1.blocks ?? []).length === 0 && !hasCustomIo) {
      flowsSpec = [f0]
    }
  }

  for (let fIdx = 0; fIdx < flowsSpec.length; fIdx++) {
    const cleaned: HighLevelBlockSpec[] = []
    for (const blk of flowsSpec[fIdx].blocks ?? []) {
      if (!blk || typeof blk.modelId !== 'string') continue
      const bType = inferBlockType(blk.modelId, blk.type)
      if (blk.params && typeof blk.params === 'object' && 'dualCabSlot' in blk.params) {
        const rawNested = (blk.params as Record<string, unknown>).dualCabSlot
        const nextP = { ...blk.params }
        delete (nextP as Record<string, unknown>).dualCabSlot
        blk.params = nextP
        if (
          bType === 'cab' && !blk.dualCabSlot && rawNested && typeof rawNested === 'object' &&
          typeof (rawNested as { modelId?: unknown }).modelId === 'string' &&
          (rawNested as { modelId: string }).modelId !== blk.modelId
        ) {
          blk.dualCabSlot = rawNested as HighLevelSlotSpec
        }
      }
      if (bType === 'cab' && !blk.dualCabSlot && cleaned.length > 0) {
        const blkPath = blk.path === 1 ? 1 : 0
        const rawSlotIdx = (blk as unknown as { slotIndex?: unknown }).slotIndex
        if (rawSlotIdx === 1 || rawSlotIdx === '1') {
          const prevWithDual = [...cleaned]
            .reverse()
            .find((prev) => inferBlockType(prev.modelId, prev.type) === 'cab' && Boolean(prev.dualCabSlot))
          if (
            prevWithDual &&
            (prevWithDual.dualCabSlot?.modelId === blk.modelId || prevWithDual.modelId === blk.modelId)
          ) {
            warnings.push(
              `Dropped duplicate slotIndex:1 cab "${blk.modelId}" already attached as dualCabSlot on "${prevWithDual.modelId}".`
            )
            continue
          }
        }
        let mateIdx = -1
        for (let k = cleaned.length - 1; k >= 0; k--) {
          const prev = cleaned[k]
          const prevType = inferBlockType(prev.modelId, prev.type)
          if (prevType === 'split' || prevType === 'join') break
          if ((prev.path === 1 ? 1 : 0) !== blkPath) continue
          if (prevType === 'amp') break
          if (prevType === 'cab' && !prev.dualCabSlot) {
            const samePos = typeof prev.position === 'number' && prev.position === blk.position
            if (rawSlotIdx === 1 || rawSlotIdx === '1' || samePos || k === cleaned.length - 1) {
              mateIdx = k
            }
            break
          }
        }
        if (mateIdx >= 0) {
          const primary = cleaned[mateIdx]
          const p0 = { ...(primary.params ?? {}) }
          const p1 = { ...(blk.params ?? {}) }
          if (p0.Pan === undefined || p0.Pan === 0.5) p0.Pan = 0.0
          if (p1.Pan === undefined || p1.Pan === 0.5 || p1.Pan === p0.Pan) p1.Pan = p0.Pan === 1.0 ? 0.0 : 1.0
          primary.params = p0
          primary.dualCabSlot = { modelId: blk.modelId, params: p1 }
          continue
        }
      }
      cleaned.push(blk)
    }
    flowsSpec[fIdx].blocks = cleaned
  }

  // Stage 4C: Auto-bridge >12-column single-flow chains across Path 1A -> Path 2A (`P35_OutputPath2A` -> `C63_InputNone`)
  // so kitchen-sink prompts never collide at position 12 or fail validateHspDocument.
  if (spec.topology !== 'wdw' && flowsSpec.length === 1) {
    const f0 = flowsSpec[0]
    const f0Blocks = f0.blocks ?? []
    const normOut0 = f0.outputModelId ? normalizeRoutingModelAlias(f0.outputModelId) : ''
    const canAutoBridgeToPath2 =
      !normOut0.startsWith('P35_OutputPath2') &&
      !f0.path1InputModelId &&
      !f0.path1OutputModelId

    if (canAutoBridgeToPath2 && f0Blocks.length > 0) {
      let splitCount0 = 0
      let joinCount0 = 0
      let lastJoinIdx = -1
      let lastSplitIdx = -1
      f0Blocks.forEach((b, idx) => {
        const bt = inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type)
        if (bt === 'split') {
          splitCount0++
          lastSplitIdx = idx
        } else if (bt === 'join') {
          joinCount0++
          lastJoinIdx = idx
        }
      })

      let bridgeSplitAt = -1
      if (splitCount0 === 0 && joinCount0 === 0 && f0Blocks.length > 12) {
        let lastCabIdx = -1
        let lastAmpIdx = -1
        f0Blocks.forEach((b, idx) => {
          const bt = inferBlockType(b.modelId, b.type)
          if (bt === 'cab') lastCabIdx = idx
          else if (bt === 'amp') lastAmpIdx = idx
        })
        const preferredPivot =
          lastCabIdx >= 0 ? lastCabIdx + 1 : lastAmpIdx >= 0 ? lastAmpIdx + 1 : 12
        bridgeSplitAt =
          preferredPivot >= 1 &&
          preferredPivot <= 12 &&
          f0Blocks.length - preferredPivot >= 1 &&
          f0Blocks.length - preferredPivot <= 12
            ? preferredPivot
            : 12
      } else if (
        splitCount0 > 0 &&
        splitCount0 === joinCount0 &&
        lastJoinIdx > lastSplitIdx
      ) {
        let prefixCols = 0
        let inSpan = false
        let spanP0 = 0
        let spanP1 = 0
        for (let i = 0; i <= lastJoinIdx; i++) {
          const bt = inferBlockType(
            normalizeRoutingModelAlias(f0Blocks[i].modelId),
            f0Blocks[i].type
          )
          if (bt === 'split') {
            inSpan = true
            spanP0 = 0
            spanP1 = 0
            prefixCols += 1
          } else if (bt === 'join') {
            if (inSpan) {
              prefixCols += Math.max(spanP0, spanP1)
              inSpan = false
            }
            prefixCols += 1
          } else if (inSpan) {
            if (f0Blocks[i].path === 1) spanP1++
            else spanP0++
          } else {
            prefixCols += 1
          }
        }
        const trailingCount = f0Blocks.length - (lastJoinIdx + 1)
        if (prefixCols <= 12 && trailingCount > 0 && prefixCols + trailingCount > 12) {
          const nextAfterJoin = f0Blocks[lastJoinIdx + 1]
          const nextIsCab =
            Boolean(nextAfterJoin) &&
            inferBlockType(nextAfterJoin.modelId, nextAfterJoin.type) === 'cab'
          if (nextIsCab && prefixCols + 1 <= 12 && trailingCount - 1 <= 12) {
            bridgeSplitAt = lastJoinIdx + 2
          } else {
            const maxKeep = Math.max(0, 12 - prefixCols)
            const keepOnPath1 = Math.min(maxKeep, trailingCount)
            bridgeSplitAt = lastJoinIdx + 1 + keepOnPath1
          }
        }
      }

      if (bridgeSplitAt >= 1 && bridgeSplitAt < f0Blocks.length) {
        const path1Blocks = f0Blocks.slice(0, bridgeSplitAt)
        const rawOverflow = f0Blocks.slice(bridgeSplitAt)
        if (rawOverflow.length > 12) {
          warnings.push(
            `Trimmed ${rawOverflow.length - 12} excess serial block(s) beyond the 24-block Path 1A -> Path 2A serial ceiling.`
          )
        }
        const path2Blocks = rawOverflow.slice(0, 12).map((b) => ({
          ...b,
          path: 0 as const,
          position: undefined,
        }))
        const prevOutModel = f0.outputModelId ?? 'C63_OutputHost'
        const prevOutParams = f0.outputParams
        f0.blocks = path1Blocks
        f0.outputModelId = 'P35_OutputPath2A'
        f0.outputParams = { gain: 0, pan: 0.5 }
        flowsSpec.push({
          inputModelId: 'C63_InputNone',
          outputModelId: prevOutModel,
          ...(prevOutParams ? { outputParams: prevOutParams } : {}),
          blocks: path2Blocks,
        })
        warnings.push(
          `Auto-bridged ${path2Blocks.length} overflow block(s) onto Path 2A (P35_OutputPath2A -> C63_InputNone) to stay within the 12-slot per-path grid limit and balance DSP.`
        )
      }
    }
  }

  if (targetVersion) {
    const versionErrors: string[] = []
    for (const f of flowsSpec) {
      for (const blk of f.blocks ?? []) {
        const m = getModel(blk.modelId)
        if (m && !isModelAllowedForVersion(m, targetVersion)) {
          versionErrors.push(
            `Model "${blk.modelId}" requires Helix Stadium Native v${m.minVersion} (targetVersion is v${targetVersion})`
          )
        }
        if (blk.dualCabSlot) {
          const dm = getModel(blk.dualCabSlot.modelId)
          if (dm && !isModelAllowedForVersion(dm, targetVersion)) {
            versionErrors.push(
              `Dual-cab model "${blk.dualCabSlot.modelId}" requires Helix Stadium Native v${dm.minVersion} (targetVersion is v${targetVersion})`
            )
          }
        }
      }
    }
    if (versionErrors.length > 0) {
      return { ok: false, errors: versionErrors }
    }
  }

  // Pre-normalize routing model aliases across all flows before building cross-flow bridges
  for (const fs of flowsSpec) {
    if (fs.inputModelId) fs.inputModelId = normalizeRoutingModelAlias(fs.inputModelId)
    if (fs.path1InputModelId) fs.path1InputModelId = normalizeRoutingModelAlias(fs.path1InputModelId)
    if (fs.outputModelId) fs.outputModelId = normalizeRoutingModelAlias(fs.outputModelId)
    if (fs.path1OutputModelId) fs.path1OutputModelId = normalizeRoutingModelAlias(fs.path1OutputModelId)
    for (const blk of fs.blocks ?? []) {
      if (blk && typeof blk.modelId === 'string') {
        const normBlk = normalizeRoutingModelAlias(blk.modelId)
        const bType = inferBlockType(normBlk, blk.type)
        if (bType === 'split' || bType === 'join') {
          blk.modelId = normBlk
        }
      }
    }
  }

// [hx-signature-order-stereo-meta-v5-7p]
  // Cross-Boundary Stereo Collapse Guard (V5.7p):
  //   (A) Move active pre-amp-safe mono-only collapse FX placed AFTER a stereo Join ahead of the Split/Amp
  //   (B) Move active pre-amp-safe mono-only collapse FX stranded on Flow 1 (Path 2A) after a stereo Flow 0 bridge
  {
    const isFlowStereoCapable = (fl: HighLevelFlowSpec): boolean => {
      const blks = fl.blocks ?? []
      const hasCab = blks.some((b) => inferBlockType(b.modelId, b.type) === 'cab' && b.enabled !== false)
      if (spec.stereoIntent === 'stereo' && hasCab) return true
      if (blks.some((b) => b.enabled !== false && Boolean(b.dualCabSlot))) return true
      if (
        blks.some(
          (b) =>
            b.enabled !== false &&
            inferBlockType(b.modelId, b.type) === 'fx' &&
            isStereoEffectModel(b.modelId)
        )
      ) {
        return true
      }
      return blks.some((b) => {
        if (b.enabled === false || inferBlockType(b.modelId, b.type) !== 'join') return false
        const aP = typeof b.params?.['A Pan'] === 'number' ? b.params['A Pan'] : 0.5
        const bP = typeof b.params?.['B Pan'] === 'number' ? b.params['B Pan'] : 0.5
        return Math.abs(aP - bP) >= 0.05
      })
    }

    for (let fIdx = 0; fIdx < flowsSpec.length; fIdx++) {
      const fl = flowsSpec[fIdx]
      const blks = fl.blocks ?? []
      const splits = blks
        .filter((b) => inferBlockType(b.modelId, b.type) === 'split')
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
      const joins = blks
        .filter((b) => inferBlockType(b.modelId, b.type) === 'join')
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
      if (splits.length === 0 || joins.length === 0) continue

      const firstSplitPos = splits[0].position ?? 1
      const lastJoinPos = joins[joins.length - 1].position ?? 0
      if (!isFlowStereoCapable(fl)) continue

      const postJoinCandidates = blks.filter(
        (b) =>
          (b.path === 1 ? 1 : 0) === 0 &&
          (b.position ?? 0) > lastJoinPos &&
          b.enabled !== false &&
          inferBlockType(b.modelId, b.type) === 'fx' &&
          isPreAmpSafeMonoCollapseCandidate(b.modelId, targetVersion)
      )
      for (const cand of postJoinCandidates) {
        const hasAmpAfterCand = blks.some(
          (b) =>
            (b.path === 1 ? 1 : 0) === 0 &&
            inferBlockType(b.modelId, b.type) === 'amp' &&
            (b.position ?? 0) > (cand.position ?? 0)
        )
        if (hasAmpAfterCand) continue
        const idxInFlow = fl.blocks.indexOf(cand)
        if (idxInFlow < 0) continue
        const firstPreSplitAmp = blks
          .filter(
            (b) =>
              (b.path === 1 ? 1 : 0) === 0 &&
              inferBlockType(b.modelId, b.type) === 'amp' &&
              (b.position ?? 0) < firstSplitPos
          )
          .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))[0]
        const targetPos = firstPreSplitAmp?.position ?? firstSplitPos
        fl.blocks.splice(idxInFlow, 1)
        if (insertBlockIntoFlowSpecPath0(fl, cand, targetPos)) {
          warnings.push(
            `Relocated post-Join mono-only "${cand.modelId}" ahead of Split/Amp at flow ${fIdx} to prevent stereo-to-mono collapse.`
          )
        } else {
          fl.blocks.splice(idxInFlow, 0, cand)
        }
      }
    }

    if (flowsSpec.length === 2 && spec.topology !== 'wdw') {
      const f0 = flowsSpec[0]
      const f1 = flowsSpec[1]
      const normOut0 = f0.outputModelId ? normalizeRoutingModelAlias(f0.outputModelId) : ''
      const normIn1 = f1.inputModelId ? normalizeRoutingModelAlias(f1.inputModelId) : ''
      const bridgesToPath2A =
        normOut0 === 'P35_OutputPath2A' ||
        normOut0 === 'P35_OutputPath2A_B' ||
        normIn1 === 'C63_InputNone'
      if (bridgesToPath2A && isFlowStereoCapable(f0)) {
        const f1HasPath0Amp = (f1.blocks ?? []).some(
          (b) => (b.path === 1 ? 1 : 0) === 0 && inferBlockType(b.modelId, b.type) === 'amp'
        )
        if (!f1HasPath0Amp) {
          const f1MonoCands = (f1.blocks ?? []).filter(
            (b) =>
              (b.path === 1 ? 1 : 0) === 0 &&
              b.enabled !== false &&
              inferBlockType(b.modelId, b.type) === 'fx' &&
              isPreAmpSafeMonoCollapseCandidate(b.modelId, targetVersion)
          )
          for (const cand of f1MonoCands) {
            const f0Path0 = (f0.blocks ?? [])
              .filter((b) => (b.path === 1 ? 1 : 0) === 0)
              .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
            const firstAnchor = f0Path0.find((b) => {
              const t = inferBlockType(b.modelId, b.type)
              return t === 'amp' || t === 'split' || t === 'cab' || isStereoEffectModel(b.modelId)
            })
            const targetPos = firstAnchor?.position ?? 1
            const idxInF1 = f1.blocks.indexOf(cand)
            if (idxInF1 < 0) continue
            f1.blocks.splice(idxInF1, 1)
            if (insertBlockIntoFlowSpecPath0(f0, cand, targetPos)) {
              warnings.push(
                `Relocated Flow 1 mono-only "${cand.modelId}" upstream to Flow 0 pre-amp/pre-stereo path to prevent cross-flow stereo-to-mono collapse.`
              )
            } else {
              f1.blocks.splice(idxInF1, 0, cand)
            }
          }
        }
      }
    }
  }


  // [hx-hardening-v5-7r-s3]
  // Cross-Flow (Flow 0 -> Flow 1) Signature FX Ordering Hygiene (V5.7r-s3)
  if (flowsSpec.length === 2) {
    const f0 = flowsSpec[0]
    const f1 = flowsSpec[1]
    const promptStr = String(spec.userPrompt ?? '')
    const allowGateAfterTimeFx =
      /\b(?:gated\s+reverb|gate\s+after\s+(?:reverb|delay)|(?:reverb|delay)\s+(?:before|into)\s+(?:noise\s+)?gate)\b/i.test(
        promptStr
      )
    const allowDelayBeforeWhammy =
      /\b(?:delay\s+(?:before|into)\s+(?:whammy|pitch)|(?:whammy|pitch)\s+after\s+delay)\b/i.test(
        promptStr
      )
    const f0HasTimeFx = (f0.blocks ?? []).some((b) => {
      if (b.enabled === false || b.modelId === 'VIC_DelayPolySustain') return false
      const cat = getModel(b.modelId)?.category ?? ''
      return cat === 'delay' || cat === 'reverb'
    })
    const f0HasDelay = (f0.blocks ?? []).some((b) => {
      if (b.enabled === false || b.modelId === 'VIC_DelayPolySustain') return false
      return (getModel(b.modelId)?.category ?? '') === 'delay'
    })
    const f1Blocks = f1.blocks ?? []
    const movedKeys: string[] = []
    for (let i = f1Blocks.length - 1; i >= 0; i--) {
      const b = f1Blocks[i]
      if (b.enabled === false) continue
      const cat = getModel(b.modelId)?.category ?? ''
      const isGate = !allowGateAfterTimeFx && f0HasTimeFx && cat === 'dynamics' && /gate/i.test(b.modelId)
      const isWhammy =
        !allowDelayBeforeWhammy &&
        f0HasDelay &&
        /(?:PitchWham|PolyWham|PolyCapo|PolyPitch|Octave|Boctaver)/i.test(b.modelId) &&
        !/Delay/i.test(b.modelId)
      if (isGate || isWhammy) {
        const [moved] = f1Blocks.splice(i, 1)
        const f0Path0 = (f0.blocks ?? []).filter((x) => (x.path === 1 ? 1 : 0) === 0)
        const firstAmpOrSplit = f0Path0.find((x) => {
          const t = inferBlockType(x.modelId, x.type)
          return t === 'amp' || t === 'split'
        })
        const targetPos = firstAmpOrSplit?.position ?? 1
        moved.path = 0
        if (insertBlockIntoFlowSpecPath0(f0, moved, targetPos)) {
          movedKeys.push(moved.modelId)
        } else {
          f1Blocks.splice(i, 0, moved)
        }
      }
    }
    if (movedKeys.length > 0) {
      warnings.push(
        `Relocated Flow 1 ordering-sensitive block(s) [${movedKeys.join(', ')}] upstream to Flow 0 ahead of Delay/Reverb.`
      )
    }
  }

  // [hx-hardening-v5-7t]
  // Live 9B Routing Guards (V5.7t):
  //   (1) Serial Cab-Before-Amp Relocation (Case 5: Steve Vai)
  //   (2) Closed Split..Join Mis-Split Amp/Cab Consolidation + Requested Path B Wet Loop Folding (Case 1)
  //   (3) SplitXOver Path B Missing Overdrive Auto-Injection (Case 16)
  //   (4) Unrequested Noisy Catalog-Default Hum/Ripple Trim on Clean/EBow/Tight Modern Chains (Case 9)
  {
    const promptStr = String(spec.userPrompt ?? '')
    const allowCabBeforeAmp = /\b(?:cab(?:inet)?\s+before\s+amp|pre[-\s]*amp\s+cab)\b/i.test(promptStr)
    const wantsPathBWetLoop =
      /\b(?:parallel\s+(?:ambient\s+|stereo\s+)?(?:delay|reverb|wet)|(?:delay|reverb|wet)[^.\n]{0,40}\bon\s+path\s*(?:1?b|b))\b/i.test(
        promptStr
      )
    const wantsXOverPathBDrive =
      /(?:P35_AppDSPSplitXOver|\b(?:crossover|x-?over|split\s*x-?over)\b)/i.test(promptStr) &&
      /\b(?:overdrive|distortion|drive|fuzz|grit|dirt)\b[^.\n]{0,45}\b(?:path\s*(?:1?b|b)|highs?)\b|\b(?:highs?|path\s*(?:1?b|b))\b[^.\n]{0,45}\b(?:overdrive|distortion|drive|fuzz|grit|dirt)\b/i.test(
        promptStr
      )
    const wantsQuietHumRipple =
      /\b(?:e-?bow|clean|ambient|swell|modern\s+metal|tight\s+modern|djent|palm[-\s]*mute)\b/i.test(promptStr) &&
      !/\b(?:hum|ripple|60\s*hz|120\s*hz|vintage\s+noise|tube\s+hum)\b/i.test(promptStr)

    const isCabLike = (b: HighLevelBlockSpec) => {
      const t = inferBlockType(b.modelId, b.type)
      return t === 'cab' || t === 'ir'
    }
    const isAmpLike = (b: HighLevelBlockSpec) => inferBlockType(b.modelId, b.type) === 'amp'
    const isSplitLike = (b: HighLevelBlockSpec) => inferBlockType(b.modelId, b.type) === 'split'
    const isJoinLike = (b: HighLevelBlockSpec) => inferBlockType(b.modelId, b.type) === 'join'
    const isWetTimeFx = (b: HighLevelBlockSpec) => {
      if (b.enabled === false || b.modelId === 'VIC_DelayPolySustain') return false
      const cat = getModel(b.modelId)?.category ?? ''
      return cat === 'delay' || cat === 'reverb'
    }
    const isDistFx = (b: HighLevelBlockSpec) =>
      b.enabled !== false && (getModel(b.modelId)?.category ?? '') === 'distortion'

    const f1HasAnyCab =
      flowsSpec.length === 2 &&
      (flowsSpec[1].blocks ?? []).some((b) => b.enabled !== false && isCabLike(b))

    for (let flIdx = 0; flIdx < flowsSpec.length; flIdx++) {
      const fl = flowsSpec[flIdx]
      const blks = fl.blocks ?? []
      if (blks.length === 0) continue

      // (4) Quiet default Hum/Ripple on clean/EBow/tight-modern presets ONLY when omitted from caller params
      if (wantsQuietHumRipple) {
        for (const b of blks) {
          if (b.enabled === false || !isAmpLike(b)) continue
          const m = getModel(b.modelId)
          if (!m) continue
          const nextParams: Record<string, number | boolean | string> = { ...(b.params ?? {}) }
          let touched = false
          if (nextParams.Hum === undefined && m.params?.Hum) {
            nextParams.Hum = typeof m.params.Hum.min === 'number' ? Math.max(0, m.params.Hum.min) : 0
            touched = true
          }
          if (nextParams.Ripple === undefined && m.params?.Ripple) {
            nextParams.Ripple = typeof m.params.Ripple.min === 'number' ? Math.max(0, m.params.Ripple.min) : 0
            touched = true
          }
          if (touched) b.params = nextParams
        }
      }

      const splitIndices = blks
        .map((b, i) => (isSplitLike(b) ? i : -1))
        .filter((i) => i >= 0)
      const joinIndices = blks
        .map((b, i) => (isJoinLike(b) ? i : -1))
        .filter((i) => i >= 0)

      // (1) Serial Cab-Before-Amp Relocation (when no Split/Join on the flow)
      if (!allowCabBeforeAmp && splitIndices.length === 0 && joinIndices.length === 0) {
        for (const pNum of [0, 1] as const) {
          const laneEntries = blks
            .map((b, origIdx) => ({ b, origIdx }))
            .filter(({ b }) => (b.path === 1 ? 1 : 0) === pNum)
            .sort((a, b) => (a.b.position ?? a.origIdx + 1) - (b.b.position ?? b.origIdx + 1))

          const lastAmpIdx = laneEntries.reduce(
            (acc, item, i) => (item.b.enabled !== false && isAmpLike(item.b) ? i : acc),
            -1
          )
          if (lastAmpIdx < 0) continue

          const hasCabAfterAmp =
            laneEntries.slice(lastAmpIdx + 1).some(({ b }) => b.enabled !== false && isCabLike(b)) ||
            (flIdx === 0 && pNum === 0 && f1HasAnyCab)
          if (hasCabAfterAmp) continue

          const preAmpCabIdx = laneEntries
            .slice(0, lastAmpIdx)
            .findIndex(({ b }) => b.enabled !== false && isCabLike(b))
          if (preAmpCabIdx < 0) continue

          const origSlots = laneEntries.map(({ b }) => b.position)
          const allHavePos = origSlots.every((p) => typeof p === 'number')
          const working = [...laneEntries]
          const [movedCab] = working.splice(preAmpCabIdx, 1)
          working.splice(lastAmpIdx, 0, movedCab)

          if (allHavePos) {
            for (let k = 0; k < working.length; k++) {
              working[k].b.position = origSlots[k]
            }
          }
          const targetOrigPositions = laneEntries.map((e) => e.origIdx).sort((a, b) => a - b)
          for (let k = 0; k < working.length; k++) {
            blks[targetOrigPositions[k]] = working[k].b
          }
          warnings.push(
            `Relocated pre-amp cab "${movedCab.b.modelId}" immediately after amp on flow ${flIdx} path ${pNum} so the amp exits through a speaker cabinet.`
          )
        }
      }

      // [hx-bugfix-audit-v5-7u-s1]
      // (2) Closed Split..Join Mis-Split Amp/Cab Consolidation + Requested Path B Wet Loop Folding (positioned & unpositioned safe)
      if (splitIndices.length === 1 && joinIndices.length === 1 && spec.topology !== 'wdw') {
        const sIdx0 = splitIndices[0]
        const jIdx0 = joinIndices[0]
        const sBlk = blks[sIdx0]
        const jBlk = blks[jIdx0]
        const allP0Explicit = blks
          .filter((b) => (b.path === 1 ? 1 : 0) === 0)
          .every((b) => typeof b.position === 'number' && Number.isFinite(b.position))
        const p0PosOf = (b: HighLevelBlockSpec) =>
          allP0Explicit ? (b.position as number) : blks.indexOf(b) + 1
        const sPos = p0PosOf(sBlk)
        const jPos = p0PosOf(jBlk)
        if (sPos < jPos) {
          const spanA = blks.filter(
            (b) =>
              b !== sBlk &&
              b !== jBlk &&
              (b.path === 1 ? 1 : 0) === 0 &&
              p0PosOf(b) > sPos &&
              p0PosOf(b) < jPos
          )
          const spanB = blks.filter((b) => {
            if (b === sBlk || b === jBlk || (b.path === 1 ? 1 : 0) !== 1) return false
            if (allP0Explicit && typeof b.position === 'number' && Number.isFinite(b.position)) {
              return b.position >= sPos && b.position <= jPos
            }
            return true
          })
          const postJoinP0 = blks.filter(
            (b) =>
              b !== sBlk &&
              b !== jBlk &&
              (b.path === 1 ? 1 : 0) === 0 &&
              p0PosOf(b) > jPos
          )
          const hasPostJoinCab =
            postJoinP0.some((b) => b.enabled !== false && isCabLike(b)) || (flIdx === 0 && f1HasAnyCab)

          const aHasAmp = spanA.some((b) => b.enabled !== false && isAmpLike(b))
          const aHasCab = spanA.some((b) => b.enabled !== false && isCabLike(b))
          const bHasAmp = spanB.some((b) => b.enabled !== false && isAmpLike(b))
          const bHasCab = spanB.some((b) => b.enabled !== false && isCabLike(b))

          if (
            !hasPostJoinCab &&
            ((bHasAmp && !bHasCab && !aHasAmp && aHasCab) || (aHasAmp && !aHasCab && !bHasAmp && bHasCab))
          ) {
            const ampBranch = bHasAmp ? spanB : spanA
            const cabBranch = bHasAmp ? spanA : spanB
            const cabOnlyOnOther = cabBranch.every((b) => isCabLike(b))
            const postJoinWet = postJoinP0.filter(isWetTimeFx)

            if (cabOnlyOnOther) {
              const preSplitP0 = blks.filter(
                (b) =>
                  b !== sBlk &&
                  b !== jBlk &&
                  (b.path === 1 ? 1 : 0) === 0 &&
                  p0PosOf(b) < sPos
              )
              const mergedDryBranch: HighLevelBlockSpec[] = [
                ...ampBranch.map((b) => ({ ...b, path: 0 as const })),
                ...cabBranch.map((b) => ({ ...b, path: 0 as const })),
              ]
              let nextPathB: HighLevelBlockSpec[] = []
              let remainingPostJoin = postJoinP0
              if (postJoinWet.length > 0 && (wantsPathBWetLoop || postJoinWet.length === postJoinP0.length)) {
                nextPathB = postJoinWet.map((b) => {
                  const m = getModel(b.modelId)
                  const wetParams =
                    m && 'Mix' in m.params ? { ...(b.params ?? {}), Mix: 1.0 } : { ...(b.params ?? {}) }
                  return { ...b, path: 1 as const, params: wetParams }
                })
                remainingPostJoin = postJoinP0.filter((b) => !postJoinWet.includes(b))
              }

              const rebuilt: HighLevelBlockSpec[] = []
              let col = 1
              for (const b of preSplitP0) {
                rebuilt.push({ ...b, path: 0, position: col++ })
              }
              const newSplitPos = col++
              rebuilt.push({ ...sBlk, path: 0, position: newSplitPos })
              const branchStart = col
              for (let i = 0; i < mergedDryBranch.length; i++) {
                rebuilt.push({ ...mergedDryBranch[i], path: 0, position: branchStart + i })
              }
              for (let i = 0; i < nextPathB.length; i++) {
                rebuilt.push({ ...nextPathB[i], path: 1, position: branchStart + i })
              }
              const spanLen = Math.max(mergedDryBranch.length, nextPathB.length, 1)
              const newJoinPos = branchStart + spanLen
              if (newJoinPos + remainingPostJoin.length <= 12) {
                rebuilt.push({ ...jBlk, path: 0, position: newJoinPos })
                let pCol = newJoinPos + 1
                for (const b of remainingPostJoin) {
                  rebuilt.push({ ...b, path: 0, position: pCol++ })
                }
                fl.blocks = rebuilt
                warnings.push(
                  `Consolidated mis-split Amp & Cab onto Path A inside Split..Join on flow ${flIdx}${nextPathB.length > 0 ? ' and folded parallel wet FX onto Path B (Mix=1.0)' : ''}.`
                )
              }
            }
          }

          // (3) SplitXOver Path B Missing Overdrive Auto-Injection (Case 16 — positioned & unpositioned safe)
          if (
            wantsXOverPathBDrive &&
            normalizeRoutingModelAlias(sBlk.modelId) === 'P35_AppDSPSplitXOver'
          ) {
            const curBlks = fl.blocks ?? []
            const curS = curBlks.find(isSplitLike)
            const curJ = curBlks.find(isJoinLike)
            if (curS && curJ) {
              const curP1 = curBlks.filter((b) => (b.path === 1 ? 1 : 0) === 1)
              const hasPathBDist = curP1.some(isDistFx)
              if (!hasPathBDist && curP1.length < 10) {
                const isBassRig =
                  /\bbass\b/i.test(promptStr) ||
                  curBlks.some(
                    (b) => isBassCabModel(b.modelId) || /SVT|Ampeg|Agua|CaliBass|WoodyBlue/i.test(b.modelId)
                  )
                const odModelId =
                  isBassRig && getModel('HD2_DistObsidian7000Mono')
                    ? 'HD2_DistObsidian7000Mono'
                    : getModel('HD2_DistScream808Mono')
                      ? 'HD2_DistScream808Mono'
                      : ''
                if (odModelId) {
                  const odParams: Record<string, number | boolean | string> =
                    odModelId === 'HD2_DistObsidian7000Mono'
                      ? { Drive: 0.45, Level: 0.65, Blend: 1.0 }
                      : { Gain: 0.35, Level: 0.72, Tone: 0.6 }
                  const allExplicitXOver =
                    typeof curS.position === 'number' &&
                    typeof curJ.position === 'number' &&
                    curP1.every((b) => typeof b.position === 'number')
                  if (!allExplicitXOver) {
                    const injectedOd: HighLevelBlockSpec = {
                      modelId: odModelId,
                      type: 'fx',
                      enabled: true,
                      path: 1,
                      params: odParams,
                    }
                    const firstP1Blk = curP1[0]
                    const insertAt = firstP1Blk ? curBlks.indexOf(firstP1Blk) : curBlks.indexOf(curJ)
                    if (insertAt >= 0) curBlks.splice(insertAt, 0, injectedOd)
                    else curBlks.push(injectedOd)
                  } else {
                    const spPos = curS.position as number
                    const jnPos = curJ.position as number
                    const p1Sorted = [...curP1].sort((a, b) => (a.position as number) - (b.position as number))
                    const firstP1Pos = p1Sorted[0]?.position ?? spPos + 1
                    const odPos = Math.max(spPos, firstP1Pos)
                    for (const b of p1Sorted) {
                      if (typeof b.position === 'number' && b.position >= odPos && b.position < 12) {
                        b.position += 1
                      }
                    }
                    const maxP1After = p1Sorted.reduce((mx, b) => Math.max(mx, b.position ?? odPos), odPos)
                    if (maxP1After >= jnPos) {
                      const maxP0Pos = curBlks
                        .filter((b) => (b.path === 1 ? 1 : 0) === 0)
                        .reduce((mx, b) => Math.max(mx, b.position ?? 0), 0)
                      if (maxP0Pos < 12) {
                        for (const b of curBlks) {
                          if ((b.path === 1 ? 1 : 0) === 0 && typeof b.position === 'number' && b.position >= jnPos) {
                            b.position += 1
                          }
                        }
                      }
                    }
                    const injectedOd: HighLevelBlockSpec = {
                      modelId: odModelId,
                      type: 'fx',
                      enabled: true,
                      path: 1,
                      position: odPos,
                      params: odParams,
                    }
                    const insertAt = curBlks.indexOf(curJ)
                    if (insertAt >= 0) curBlks.splice(insertAt, 0, injectedOd)
                    else curBlks.push(injectedOd)
                  }
                  warnings.push(
                    `Injected crossover Path B overdrive "${odModelId}" on flow ${flIdx} to satisfy prompt's high-band drive request.`
                  )
                }
              }
            }
          }
        }
      }
    }
  }

  let resolvedFlow0OutModel = ''
  let resolvedFlow0Path1OutModel = ''
  let flow0EndStereoPath0 = false
  let flow0EndStereoPath1 = false
  let flow0PassedCabPath0 = false
  let flow0PassedCabPath1 = false

  const builtFlows: HspFlow[] = flowsSpec.map((flowSpec, flowIdx) => {
    const flow: HspFlow = {}
    let blockCounter = 0
    const nextKey = () => `b${String(blockCounter++).padStart(2, '0')}`

    const inputKey = nextKey() // b00
    const outputKey = nextKey() // b01

    const flowSplitCount = (flowSpec.blocks ?? []).filter(
      (b) => inferBlockType(b.modelId, b.type) === 'split'
    ).length
    const flowJoinCount = (flowSpec.blocks ?? []).filter(
      (b) => inferBlockType(b.modelId, b.type) === 'join'
    ).length
    const flowHasSplit = flowSplitCount > 0
    const flowHasJoin = flowJoinCount > 0
    const hasUnjoinedSplit = flowSplitCount > flowJoinCount
    const bridgesSerialToFlow2 =
      flowIdx === 0 &&
      flowsSpec.length === 2 &&
      !hasUnjoinedSplit &&
      !flowSpec.outputModelId &&
      !flowSpec.path1OutputModelId &&
      flowsSpec[1].path1InputModelId !== 'C63_InputHost' &&
      (!flowsSpec[1].inputModelId || flowsSpec[1].inputModelId === 'C63_InputNone')

    const prevBridgesTo2A =
      flowIdx === 1 &&
      (resolvedFlow0OutModel === 'P35_OutputPath2A' ||
        resolvedFlow0OutModel === 'P35_OutputPath2A_B' ||
        resolvedFlow0Path1OutModel === 'P35_OutputPath2A' ||
        resolvedFlow0Path1OutModel === 'P35_OutputPath2A_B')
    const prevBridgesTo2B =
      flowIdx === 1 &&
      (resolvedFlow0OutModel === 'P35_OutputPath2B' ||
        resolvedFlow0OutModel === 'P35_OutputPath2A_B' ||
        resolvedFlow0Path1OutModel === 'P35_OutputPath2B' ||
        resolvedFlow0Path1OutModel === 'P35_OutputPath2A_B')

    const defaultFlow1Path0Input =
      !prevBridgesTo2A &&
      (flowSpec.path1InputModelId === 'C63_InputHost' || (prevBridgesTo2B && flowHasJoin))
        ? 'C63_InputHost'
        : 'C63_InputNone'
    const inputModel =
      flowSpec.inputModelId ?? (flowIdx === 0 ? 'C63_InputHost' : defaultFlow1Path0Input)
    let outputModel =
      flowSpec.outputModelId ?? (bridgesSerialToFlow2 ? 'P35_OutputPath2A' : 'C63_OutputHost')
    if (/^P35_OutputPath2(?:A|B|A_B)$/.test(outputModel) && (flowsSpec.length < 2 || flowIdx !== 0)) {
      warnings.push(
        `Replaced orphan cross-flow output "${outputModel}" on flow[${flowIdx}] with "C63_OutputHost" (no target flow[1]).`
      )
      outputModel = 'C63_OutputHost'
    }

    if (flowIdx === 0) {
      resolvedFlow0OutModel = outputModel
    }

    flow[inputKey] = {
      '@enabled': { value: true },
      endpoint: outputKey,
      harness: { '@enabled': { value: true } },
      path: 0,
      position: 0,
      slot: [
        {
          model: inputModel,
          params: toParamMap(inputModel, normalizeHighLevelInputParams(flowSpec.inputParams)),
        },
      ],
      type: 'input',
    }

    flow[outputKey] = {
      '@enabled': { value: true },
      endpoint: inputKey,
      harness: { '@enabled': { value: true } },
      path: 0,
      position: 13,
      slot: [
        {
          model: outputModel,
          params: toParamMap(outputModel, normalizeHighLevelOutputParams(flowSpec.outputParams)),
        },
      ],
      type: 'output',
    }

    const flowHasParallelPathB =
      flowHasSplit ||
      flowHasJoin ||
      Boolean(flowSpec.path1InputModelId) ||
      Boolean(flowSpec.path1OutputModelId) ||
      prevBridgesTo2B
    const usedPositions0 = new Set<number>()
    const usedPositions1 = new Set<number>()
    const findNextFreePosition = (used: Set<number>, startPos: number): number => {
      let p = Math.max(1, Math.min(12, Math.floor(startPos)))
      while (used.has(p) && p < 12) {
        p++
      }
      if (!used.has(p)) return p
      for (let fallback = 12; fallback >= 1; fallback--) {
        if (!used.has(fallback)) return fallback
      }
      warnings.push(`Flow ${flowIdx}: all 12 column slots are occupied; position ${p} will overlap.`)
      return p
    }

    const countFreePositions = (used: Set<number>, lo: number, hi: number): number => {
      if (lo > hi) return 0
      let free = 0
      for (let pos = lo; pos <= hi; pos++) {
        if (!used.has(pos)) free++
      }
      return free
    }
    const findMaxSafeJoinPosition = (minPos: number, afterUnpos0: number): number => {
      const floorPos = findNextFreePosition(usedPositions0, minPos)
      for (let cand = 12; cand >= floorPos; cand--) {
        if (usedPositions0.has(cand)) continue
        if (countFreePositions(usedPositions0, cand + 1, 12) >= afterUnpos0) {
          return cand
        }
      }
      return floorPos
    }

    // Pass 1: Two-phase span-aware coordinate planner (supports BOTH interleaved signal-order
    //         arrays AND path-grouped arrays where all `path: 0` blocks precede all `path: 1` blocks).
    interface PreStagedItem {
      idx: number
      blk: HighLevelBlockSpec
      path: 0 | 1
      type: HspBlockType
      position: number | null
      explicit: boolean
    }
    interface ParallelLoopSpan {
      id: number
      splitIdx: number | null
      joinIdx: number | null
      splitPos?: number
      p1Indices: number[]
      placed?: boolean
    }

    const preItems: PreStagedItem[] = (flowSpec.blocks ?? []).map((blk, idx) => {
      const bType = inferBlockType(blk.modelId, blk.type)
      const path: 0 | 1 =
        bType === 'split' || bType === 'join'
          ? 0
          : flowHasParallelPathB && blk.path === 1
            ? 1
            : 0
      const targetUsed = path === 0 ? usedPositions0 : usedPositions1
      const hasValidExplicit =
        typeof blk.position === 'number' &&
        Number.isInteger(blk.position) &&
        blk.position >= 1 &&
        blk.position <= 12 &&
        !targetUsed.has(blk.position)
      if (hasValidExplicit) {
        targetUsed.add(blk.position as number)
      }
      return {
        idx,
        blk,
        path,
        type: bType,
        position: hasValidExplicit ? (blk.position as number) : null,
        explicit: hasValidExplicit,
      }
    })

    const parallelSpans: ParallelLoopSpan[] = []
    let openSpan: ParallelLoopSpan | null = null
    let orphanPostJoinP1: number[] = []

    for (const item of preItems) {
      if (item.type === 'split') {
        openSpan = {
          id: parallelSpans.length,
          splitIdx: item.idx,
          joinIdx: null,
          p1Indices: [],
        }
        parallelSpans.push(openSpan)
      } else if (item.type === 'join') {
        if (openSpan === null) {
          const standaloneSpan: ParallelLoopSpan = {
            id: parallelSpans.length,
            splitIdx: null,
            joinIdx: item.idx,
            p1Indices: [...orphanPostJoinP1],
          }
          orphanPostJoinP1 = []
          parallelSpans.push(standaloneSpan)
        } else {
          openSpan.joinIdx = item.idx
        }
        openSpan = null
      } else if (item.path === 1 && !item.explicit) {
        if (openSpan !== null) {
          openSpan.p1Indices.push(item.idx)
        } else {
          orphanPostJoinP1.push(item.idx)
        }
      }
    }

    const p0Indices = preItems.filter((it) => it.path === 0).map((it) => it.idx)
    const unposP1Indices = preItems.filter((it) => it.path === 1 && !it.explicit).map((it) => it.idx)
    const isStrictlyPathGrouped =
      p0Indices.length > 0 &&
      unposP1Indices.length > 0 &&
      Math.max(...p0Indices) < Math.min(...unposP1Indices)

    if (
      isStrictlyPathGrouped &&
      parallelSpans.length >= 2 &&
      orphanPostJoinP1.length === 0 &&
      parallelSpans.slice(0, -1).some((sp) => sp.joinIdx !== null && sp.p1Indices.length === 0) &&
      unposP1Indices.length >= parallelSpans.length
    ) {
      for (const sp of parallelSpans) sp.p1Indices = []
      let rem = [...unposP1Indices]
      parallelSpans.forEach((sp, sIdx) => {
        const spansLeft = parallelSpans.length - sIdx
        const take = Math.ceil(rem.length / spansLeft)
        sp.p1Indices.push(...rem.slice(0, take))
        rem = rem.slice(take)
      })
    }

    if (orphanPostJoinP1.length > 0 && parallelSpans.length > 0) {
      const emptySpans = parallelSpans.filter((sp) => sp.p1Indices.length === 0)
      const targetSpans = emptySpans.length > 0 ? emptySpans : [parallelSpans[parallelSpans.length - 1]]
      let rem = [...orphanPostJoinP1]
      targetSpans.forEach((sp, tIdx) => {
        const left = targetSpans.length - tIdx
        const take = Math.ceil(rem.length / left)
        sp.p1Indices.push(...rem.slice(0, take))
        rem = rem.slice(take)
      })
      orphanPostJoinP1 = []
    }

    const spanBySplitIdx = new Map<number, ParallelLoopSpan>()
    const spanByJoinIdx = new Map<number, ParallelLoopSpan>()
    for (const sp of parallelSpans) {
      if (sp.splitIdx !== null) spanBySplitIdx.set(sp.splitIdx, sp)
      if (sp.joinIdx !== null) spanByJoinIdx.set(sp.joinIdx, sp)
    }

    // [hx-48block-pathb-nowrap-v4-4]
    const resolveSpanStart1 = (sp: ParallelLoopSpan, cur1: number): number => {
      const defaultStart = sp.splitIdx !== null ? Math.min(12, (sp.splitPos ?? 0) + 1) : 1
      const baseStart = Math.max(cur1, defaultStart)
      if (
        sp.p1Indices.length > 0 &&
        countFreePositions(usedPositions1, baseStart, 12) < sp.p1Indices.length
      ) {
        const minAllowed = sp.splitIdx !== null ? Math.max(1, sp.splitPos ?? 1) : 1
        for (let cand = baseStart - 1; cand >= minAllowed; cand--) {
          if (countFreePositions(usedPositions1, cand, 12) >= sp.p1Indices.length) {
            return cand
          }
        }
        return minAllowed
      }
      return baseStart
    }

    let remainingUnpos0 = preItems.filter((it) => it.path === 0 && !it.explicit).length
    let cursor0 = 1
    let cursor1 = 1

    for (const item of preItems) {
      if (item.path !== 0) continue

      if (item.explicit && item.position !== null) {
        const pos = item.position
        if (item.type === 'split') {
          cursor0 = Math.max(cursor0, pos + 1)
          cursor1 = Math.max(cursor1, Math.min(12, pos + 1))
          const sp = spanBySplitIdx.get(item.idx)
          if (sp) sp.splitPos = pos
        } else if (item.type === 'join') {
          const sp = spanByJoinIdx.get(item.idx)
          if (sp) {
            let c1 = resolveSpanStart1(sp, cursor1)
            for (const p1Idx of sp.p1Indices) {
              const p1Pos = findNextFreePosition(usedPositions1, c1)
              usedPositions1.add(p1Pos)
              preItems[p1Idx].position = p1Pos
              c1 = Math.max(c1, p1Pos + 1)
            }
            sp.placed = true
          }
          cursor0 = Math.max(cursor0, pos + 1)
          cursor1 = Math.max(cursor1, pos + 1)
        } else {
          cursor0 = Math.max(cursor0, pos + 1)
        }
        continue
      }

      remainingUnpos0--
      if (item.type === 'split') {
        const pos = findNextFreePosition(usedPositions0, cursor0)
        usedPositions0.add(pos)
        item.position = pos
        cursor0 = Math.max(cursor0, pos + 1)
        cursor1 = Math.max(cursor1, Math.min(12, pos + 1))
        const sp = spanBySplitIdx.get(item.idx)
        if (sp) sp.splitPos = pos
      } else if (item.type === 'join') {
        const sp = spanByJoinIdx.get(item.idx)
        let maxSpanPos1 = 0
        if (sp) {
          let c1 = resolveSpanStart1(sp, cursor1)
          for (const p1Idx of sp.p1Indices) {
            const p1Pos = findNextFreePosition(usedPositions1, c1)
            usedPositions1.add(p1Pos)
            preItems[p1Idx].position = p1Pos
            c1 = Math.max(c1, p1Pos + 1)
            maxSpanPos1 = Math.max(maxSpanPos1, p1Pos)
          }
          const loChk = sp.splitPos ?? 0
          for (const cand1 of preItems) {
            if (cand1.path === 1 && cand1.explicit && cand1.position !== null && cand1.position > loChk) {
              if (sp.id === parallelSpans.length - 1 || cand1.idx < item.idx) {
                maxSpanPos1 = Math.max(maxSpanPos1, cand1.position)
              }
            }
          }
          sp.placed = true
        }
        const desiredJoin = Math.max(cursor0, maxSpanPos1 > 0 ? maxSpanPos1 + 1 : 1)
        const safeCap = findMaxSafeJoinPosition(cursor0, remainingUnpos0)
        const pos = findNextFreePosition(usedPositions0, Math.min(desiredJoin, safeCap))
        usedPositions0.add(pos)
        item.position = pos
        cursor0 = Math.max(cursor0, pos + 1)
        cursor1 = Math.max(cursor1, pos + 1)
      } else {
        const pos = findNextFreePosition(usedPositions0, cursor0)
        usedPositions0.add(pos)
        item.position = pos
        cursor0 = Math.max(cursor0, pos + 1)
      }
    }

    for (const sp of parallelSpans) {
      if (sp.placed) continue
      let c1 = resolveSpanStart1(sp, cursor1)
      for (const p1Idx of sp.p1Indices) {
        const p1Pos = findNextFreePosition(usedPositions1, c1)
        usedPositions1.add(p1Pos)
        preItems[p1Idx].position = p1Pos
        c1 = Math.max(c1, p1Pos + 1)
      }
      cursor1 = c1
    }

    for (const p1Idx of orphanPostJoinP1) {
      const p1Pos = findNextFreePosition(usedPositions1, cursor1)
      usedPositions1.add(p1Pos)
      preItems[p1Idx].position = p1Pos
      cursor1 = Math.max(cursor1, p1Pos + 1)
    }

    const stagedBlocks = preItems.map((it) => ({
      blk: it.blk,
      path: it.path,
      position: it.position ?? findNextFreePosition(it.path === 0 ? usedPositions0 : usedPositions1, 1),
      type: it.type,
      effectiveModelId: it.blk.modelId,
    }))

    // [hx-true-stereo-guard-v5-7n]
    // Pass 1.5: Prevent serial stereo-to-mono collapse within contiguous non-split/join spans:
    //   - Gap 3a: Relocate Single Cab ahead of upstream post-amp *Stereo FX
    //   - Gap 2:  Relocate active mono-only collapse FX (no *Stereo sibling) ahead of Dual Cab / stereo stage
    const wantsTrueStereo = spec.stereoIntent === 'stereo'
    const PRE_AMP_SAFE_MONO_CATEGORIES = new Set(['wah', 'pitch', 'distortion', 'dynamics'])
    for (const activePath of [0, 1] as const) {
      const pathBlocks = stagedBlocks
        .filter((sb) => sb.path === activePath)
        .sort((a, b) => a.position - b.position)
      if (pathBlocks.length < 2) continue

      const spans: Array<typeof pathBlocks> = []
      let curSpan: typeof pathBlocks = []
      for (const sb of pathBlocks) {
        if (sb.type === 'split' || sb.type === 'join') {
          if (curSpan.length >= 2) spans.push(curSpan)
          curSpan = []
        } else {
          curSpan.push(sb)
        }
      }
      if (curSpan.length >= 2) spans.push(curSpan)

      for (const span of spans) {
        const slotPositions = span.map((b) => b.position)
        const working = [...span]
        let changed = false

        // [hx-signature-order-stereo-meta-v5-7p]
        // Deterministic Signature FX Ordering Guards (V5.7p — honors explicit user overrides):
        const orderPrompt = String(spec.userPrompt ?? '')
        const allowGateAfterTimeFx =
          /\b(?:gated\s+reverb|gate\s+after\s+(?:reverb|delay)|(?:reverb|delay)\s+(?:before|into)\s+(?:noise\s+)?gate)\b/i.test(
            orderPrompt
          )
        const allowDelayBeforeWhammy =
          /\b(?:delay\s+(?:before|into)\s+(?:whammy|pitch)|(?:whammy|pitch)\s+after\s+delay)\b/i.test(
            orderPrompt
          )
        const allowFuzzAfterBuffers =
          /\b(?:(?:wah|comp(?:ressor)?|drive|overdrive|od|eq|buffer|phaser|flanger)\s+(?:before|into)\s+fuzz|fuzz\s+after\s+(?:wah|comp(?:ressor)?|drive|overdrive|reverb|delay))\b/i.test(
            orderPrompt
          )
        const wantsEvhPreAmpMod =
          /\b(?:evh|van\s+halen|eddie\s+van\s+halen|brown\s+sound|eruption|unchained|ain'?t\s+talkin)\b/i.test(
            orderPrompt
          ) &&
          !/\b(?:post[-\s]*amp|after\s+(?:the\s+)?(?:amp|cab)|in\s+the\s+(?:fx\s+)?loop)\s+(?:phaser|flanger|mod)/i.test(
            orderPrompt
          )

        // S1: Active Noise Gate after Delay/Reverb -> move directly ahead of earliest Delay/Reverb
        if (!allowGateAfterTimeFx) {
          let firstTimeIdx = working.findIndex(
            (b) =>
              b.type === 'fx' &&
              b.blk.enabled !== false &&
              isTimeBasedDelayOrReverbModel(b.effectiveModelId, false)
          )
          if (firstTimeIdx >= 0) {
            let idx = firstTimeIdx + 1
            while (idx < working.length) {
              const cand = working[idx]
              if (cand.type === 'fx' && cand.blk.enabled !== false && isNoiseGateFxModel(cand.effectiveModelId)) {
                const [gateItem] = working.splice(idx, 1)
                working.splice(firstTimeIdx, 0, gateItem)
                firstTimeIdx += 1
                changed = true
                warnings.push(
                  `Relocated Noise Gate "${gateItem.effectiveModelId}" ahead of Delay/Reverb at flow ${flowIdx} path ${activePath} so trails are not chopped.`
                )
              }
              idx += 1
            }
          }
        }

        // S2: Active Whammy/Octave Pitch after Delay -> move ahead of Amp (or earliest Delay) for clean pitch tracking
        if (!allowDelayBeforeWhammy) {
          let firstDelayIdx = working.findIndex(
            (b) =>
              b.type === 'fx' &&
              b.blk.enabled !== false &&
              isTimeBasedDelayOrReverbModel(b.effectiveModelId, true)
          )
          if (firstDelayIdx >= 0) {
            let idx = firstDelayIdx + 1
            while (idx < working.length) {
              const cand = working[idx]
              if (
                cand.type === 'fx' &&
                cand.blk.enabled !== false &&
                isWhammyOrOctavePitchModel(cand.effectiveModelId)
              ) {
                const ampBeforeDelay = working
                  .slice(0, firstDelayIdx)
                  .reduce((acc, b, j) => (b.type === 'amp' ? j : acc), -1)
                const targetIdx = ampBeforeDelay >= 0 ? ampBeforeDelay : firstDelayIdx
                const [pitchItem] = working.splice(idx, 1)
                working.splice(targetIdx, 0, pitchItem)
                firstDelayIdx += 1
                changed = true
                warnings.push(
                  `Relocated Whammy/Pitch "${pitchItem.effectiveModelId}" ahead of Delay at flow ${flowIdx} path ${activePath} for clean pitch tracking.`
                )
              }
              idx += 1
            }
          }
        }

        // S3: Vintage impedance-sensitive Fuzz behind pre-amp buffers/OD/Comp/EQ -> move to front of pre-amp chain
        if (!allowFuzzAfterBuffers) {
          const firstAmpIdx = working.findIndex((b) => b.type === 'amp')
          const preLimit = firstAmpIdx >= 0 ? firstAmpIdx : working.length
          for (let idx = 1; idx < preLimit; idx++) {
            const cand = working[idx]
            if (
              cand.type === 'fx' &&
              cand.blk.enabled !== false &&
              isVintageImpedanceFuzzModel(cand.effectiveModelId)
            ) {
              const hasEarlierPreFx = working
                .slice(0, idx)
                .some((b) => b.type === 'fx' && b.blk.enabled !== false && !isVintageImpedanceFuzzModel(b.effectiveModelId))
              if (hasEarlierPreFx) {
                const [fuzzItem] = working.splice(idx, 1)
                working.splice(0, 0, fuzzItem)
                changed = true
                warnings.push(
                  `Relocated vintage fuzz "${fuzzItem.effectiveModelId}" to front of pre-amp chain at flow ${flowIdx} path ${activePath} for authentic guitar-impedance response.`
                )
              }
            }
          }
        }

        // S4: EVH / Van Halen Phaser & Flanger placed post-amp -> move directly pre-amp
        if (wantsEvhPreAmpMod) {
          let firstAmpIdx = working.findIndex((b) => b.type === 'amp')
          if (firstAmpIdx >= 0) {
            let idx = firstAmpIdx + 1
            while (idx < working.length) {
              const cand = working[idx]
              if (cand.type === 'fx' && cand.blk.enabled !== false && isEvhPreAmpModModel(cand.effectiveModelId)) {
                const [modItem] = working.splice(idx, 1)
                working.splice(firstAmpIdx, 0, modItem)
                firstAmpIdx += 1
                changed = true
                warnings.push(
                  `Relocated EVH modulation "${modItem.effectiveModelId}" pre-amp at flow ${flowIdx} path ${activePath} for authentic Brown Sound sweep.`
                )
              }
              idx += 1
            }
          }
        }

        // Gap 3a: Single Cab placed downstream of post-amp *Stereo FX -> move Single Cab ahead of those stereo FX
        for (let idx = 0; idx < working.length; idx++) {
          const cand = working[idx]
          if (cand.type !== 'cab' || cand.blk.dualCabSlot) continue
          const lastAmpBefore = working
            .slice(0, idx)
            .reduce((acc, b, i) => (b.type === 'amp' ? i : acc), -1)
          const firstStereoAfterAmp = working.findIndex(
            (b, i) =>
              i > lastAmpBefore &&
              i < idx &&
              b.type === 'fx' &&
              b.blk.enabled !== false &&
              isStereoEffectModel(b.effectiveModelId)
          )
          if (firstStereoAfterAmp >= 0) {
            const [cabItem] = working.splice(idx, 1)
            working.splice(firstStereoAfterAmp, 0, cabItem)
            changed = true
            warnings.push(
              `Relocated Single Cab "${cabItem.effectiveModelId}" ahead of upstream stereo FX at flow ${flowIdx} path ${activePath} to prevent mono collapse.`
            )
          }
        }

        // Gap 2: Active mono-only collapse FX (without a *Stereo sibling) downstream of Dual Cab or stereo FX
        const isStereoStageBlock = (b: (typeof working)[number], idxInSpan: number): boolean => {
          if (b.type === 'cab' && Boolean(b.blk.dualCabSlot)) return true
          if (b.type !== 'fx' || b.blk.enabled === false) return false
          if (isStereoEffectModel(b.effectiveModelId)) return true
          if (!wantsTrueStereo) return false
          const hasAmpAfter = working.slice(idxInSpan + 1).some((x) => x.type === 'amp')
          if (hasAmpAfter) return false
          const hasCabBefore = working.slice(0, idxInSpan).some((x) => x.type === 'cab')
          const spanHasAmpOrCab = working.some((x) => x.type === 'amp' || x.type === 'cab')
          return (
            (hasCabBefore || !spanHasAmpOrCab) &&
            Boolean(resolveChannelSiblingModel(b.effectiveModelId, 'stereo', targetVersion))
          )
        }

        let stereoStartIdx = working.findIndex((b, idxInSpan) => isStereoStageBlock(b, idxInSpan))
        if (stereoStartIdx >= 0) {
          let i = stereoStartIdx + 1
          while (i < working.length) {
            const cand = working[i]
            if (cand.type === 'amp') {
              const nextStereo = working.findIndex(
                (b, j) => j > i && isStereoStageBlock(b, j)
              )
              if (nextStereo < 0) break
              stereoStartIdx = nextStereo
              i = nextStereo + 1
              continue
            }
            if (
              cand.type === 'fx' &&
              cand.blk.enabled !== false &&
              !isStereoEffectModel(cand.effectiveModelId) &&
              isKnownMonoCollapseFxModel(cand.effectiveModelId) &&
              !resolveChannelSiblingModel(cand.effectiveModelId, 'stereo', targetVersion)
            ) {
              const cat = getModel(cand.effectiveModelId)?.category ?? ''
              const isPreAmpSafe =
                PRE_AMP_SAFE_MONO_CATEGORIES.has(cat) || cand.effectiveModelId === 'VIC_FeedbackSim'
              const ampBeforeStereo = working
                .slice(0, stereoStartIdx)
                .reduce((acc, b, j) => (b.type === 'amp' ? j : acc), -1)
              const targetIdx =
                isPreAmpSafe && ampBeforeStereo >= 0 ? ampBeforeStereo : stereoStartIdx
              const [monoItem] = working.splice(i, 1)
              working.splice(targetIdx, 0, monoItem)
              stereoStartIdx += 1
              changed = true
              warnings.push(
                `Relocated mono-only "${monoItem.effectiveModelId}" ahead of stereo stage at flow ${flowIdx} path ${activePath} to prevent stereo-to-mono collapse.`
              )
              i += 1
              continue
            }
            i += 1
          }
        }

        if (changed) {
          for (let k = 0; k < working.length; k++) {
            working[k].position = slotPositions[k]
          }
        }
      }
    }

    // Pass 2: Enforce Line 6 Mono/Stereo signal-chain routing per path (in signal order),
    //         propagating upstream Path A stereo & post-cab state across each Split into Path B spans.
    const splitStereoStates: Array<{
      position: number
      stereo: boolean
      passedCab: boolean
      splitModelId: string
    }> = []
    const joinPositions = stagedBlocks
      .filter((sb) => sb.type === 'join')
      .map((sb) => sb.position)
      .sort((a, b) => a - b)

    for (const activePath of [0, 1] as const) {
      const pathBlocks = stagedBlocks
        .filter((sb) => sb.path === activePath)
        .sort((a, b) => a.position - b.position)

      const hasDownstreamAmpInSameSpan = (pos: number): boolean => {
        const nextJoinPos = joinPositions.find((jp) => jp > pos) ?? 14
        return pathBlocks.some(
          (cand) => cand.type === 'amp' && cand.position > pos && cand.position < nextJoinPos
        )
      }
      const pathHasAnyAmpOrCab = pathBlocks.some((b) => b.type === 'amp' || b.type === 'cab')

      let stereoActive =
        flowIdx === 1 &&
        (activePath === 0
          ? ((resolvedFlow0OutModel === 'P35_OutputPath2A' ||
              resolvedFlow0OutModel === 'P35_OutputPath2A_B') &&
              flow0EndStereoPath0) ||
            ((resolvedFlow0Path1OutModel === 'P35_OutputPath2A' ||
              resolvedFlow0Path1OutModel === 'P35_OutputPath2A_B') &&
              flow0EndStereoPath1)
          : ((resolvedFlow0OutModel === 'P35_OutputPath2B' ||
              resolvedFlow0OutModel === 'P35_OutputPath2A_B') &&
              flow0EndStereoPath0) ||
            ((resolvedFlow0Path1OutModel === 'P35_OutputPath2B' ||
              resolvedFlow0Path1OutModel === 'P35_OutputPath2A_B') &&
              flow0EndStereoPath1))
      let passedCabOnPath =
        flowIdx === 1 &&
        (activePath === 0
          ? ((resolvedFlow0OutModel === 'P35_OutputPath2A' ||
              resolvedFlow0OutModel === 'P35_OutputPath2A_B') &&
              flow0PassedCabPath0) ||
            ((resolvedFlow0Path1OutModel === 'P35_OutputPath2A' ||
              resolvedFlow0Path1OutModel === 'P35_OutputPath2A_B') &&
              flow0PassedCabPath1)
          : ((resolvedFlow0OutModel === 'P35_OutputPath2B' ||
              resolvedFlow0OutModel === 'P35_OutputPath2A_B') &&
              flow0PassedCabPath0) ||
            ((resolvedFlow0Path1OutModel === 'P35_OutputPath2B' ||
              resolvedFlow0Path1OutModel === 'P35_OutputPath2A_B') &&
              flow0PassedCabPath1))
      let lastInheritedSplitIdx = -1
      for (const sb of pathBlocks) {
        if (activePath === 1 && splitStereoStates.length > 0) {
          let matchedSplitIdx = -1
          for (let sIdx = 0; sIdx < splitStereoStates.length; sIdx++) {
            if (splitStereoStates[sIdx].position <= sb.position) {
              matchedSplitIdx = sIdx
            }
          }
          if (matchedSplitIdx > lastInheritedSplitIdx) {
            stereoActive = splitStereoStates[matchedSplitIdx].stereo
            passedCabOnPath = splitStereoStates[matchedSplitIdx].passedCab
            lastInheritedSplitIdx = matchedSplitIdx
          }
        }

        if (sb.type === 'split') {
          if (activePath === 0) {
            splitStereoStates.push({
              position: sb.position,
              stereo: stereoActive,
              passedCab: passedCabOnPath,
              splitModelId: sb.effectiveModelId,
            })
          }
          continue
        }

        if (sb.type === 'amp') {
          // All Helix amp/preamp heads are mono
          stereoActive = false
          passedCabOnPath = false
          continue
        }

        if (sb.type === 'join') {
          const jp = (sb.blk.params ?? {}) as Record<string, unknown>
          let aPan = typeof jp['A Pan'] === 'number' ? jp['A Pan'] : 0.5
          let bPan = typeof jp['B Pan'] === 'number' ? jp['B Pan'] : 0.5
          const prevSplitState =
            splitStereoStates.length > 0
              ? splitStereoStates[splitStereoStates.length - 1]
              : undefined
          const prevSplitPos = prevSplitState ? prevSplitState.position : 0
          const prevSplitIsXOver = prevSplitState?.splitModelId === 'P35_AppDSPSplitXOver'
          const prevSplitPassedCab = Boolean(prevSplitState?.passedCab)

          const path0SpanBlocks = stagedBlocks.filter(
            (cand) => cand.path === 0 && cand.position > prevSplitPos && cand.position < sb.position
          )
          const path1SpanBlocks = stagedBlocks.filter(
            (cand) => cand.path === 1 && cand.position >= prevSplitPos && cand.position <= sb.position
          )
          const branchHasCab = path1SpanBlocks.some((cand) => cand.type === 'cab')
          const branchHasStereo = path1SpanBlocks.some(
            (cand) =>
              Boolean(cand.blk.dualCabSlot) ||
              isStereoEffectModel(cand.effectiveModelId) ||
              (wantsTrueStereo &&
                (prevSplitPassedCab || branchHasCab) &&
                cand.type === 'fx' &&
                Boolean(resolveChannelSiblingModel(cand.effectiveModelId, 'stereo', targetVersion)))
          )
          const path0HasAmpOrCab = path0SpanBlocks.some(
            (cand) => cand.type === 'amp' || cand.type === 'cab'
          )
          const path1HasAmpOrCab = path1SpanBlocks.some(
            (cand) => cand.type === 'amp' || cand.type === 'cab'
          )

          // Gap 4: Spread default centered Join panning on stereo parallel dual-amp/cab merges (excluding XOver & W/D/W)
          if (
            wantsTrueStereo &&
            spec.topology !== 'wdw' &&
            !prevSplitIsXOver &&
            path0HasAmpOrCab &&
            path1HasAmpOrCab &&
            !stereoActive &&
            !branchHasStereo &&
            Math.abs(aPan - bPan) < 0.05
          ) {
            aPan = 0.0
            bPan = 1.0
            sb.blk.params = {
              ...(sb.blk.params ?? {}),
              'A Pan': 0.0,
              'B Pan': 1.0,
            }
            warnings.push(
              `Auto-spread parallel Join at flow ${flowIdx} pos ${sb.position} to A Pan=0.0 / B Pan=1.0 to preserve requested stereo width.`
            )
          }

          passedCabOnPath = passedCabOnPath || branchHasCab
          stereoActive = stereoActive || branchHasStereo || Math.abs(aPan - bPan) >= 0.05
          continue
        }

        if (sb.type === 'cab') {
          if (sb.blk.dualCabSlot) {
            stereoActive = true
          } else if (
            stereoActive &&
            wantsTrueStereo &&
            sb.effectiveModelId.startsWith('HD2_CabMicIr_')
          ) {
            // Gap 3b: Single Cab downstream of a stereo bus/Join on explicit stereo preset -> upgrade to stereo Dual Cab
            const p0 = { ...(sb.blk.params ?? {}) }
            const d0 =
              typeof p0.Distance === 'number' && Number.isFinite(p0.Distance) ? p0.Distance : 2.0
            const a0 = typeof p0.Angle === 'number' && Number.isFinite(p0.Angle) ? p0.Angle : 0
            const pos0 =
              typeof p0.Position === 'number' && Number.isFinite(p0.Position) ? p0.Position : 0.25
            p0.Pan = 0.0
            p0.Delay = 0
            sb.blk.params = p0
            sb.blk.dualCabSlot = {
              modelId: sb.effectiveModelId,
              params: {
                ...p0,
                Pan: 1.0,
                Delay: 0,
                Angle: a0 === 45 ? 0 : 45,
                Distance: Number((d0 >= 3.5 ? Math.max(1.0, d0 - 1.5) : d0 + 1.5).toFixed(2)),
                Position: Number(
                  (pos0 >= 0.45 ? Math.max(0.1, pos0 - 0.2) : Math.min(0.85, pos0 + 0.2)).toFixed(2)
                ),
              },
            }
            stereoActive = true
            warnings.push(
              `Upgraded Single Cab "${sb.effectiveModelId}" after stereo bus to stereo Dual Cab at flow ${flowIdx} pos ${sb.position} to prevent mono collapse.`
            )
          } else {
            if (stereoActive) {
              warnings.push(
                `Flow ${flowIdx} pos ${sb.position}: Single cab "${sb.effectiveModelId}" sums upstream stereo FX to mono; use a dual cab or place stereo FX after the cab.`
              )
            }
            const rawSingleCabPan = sb.blk.params?.Pan
            const singleCabPan =
              typeof rawSingleCabPan === 'number' && Number.isFinite(rawSingleCabPan)
                ? rawSingleCabPan > 10 && rawSingleCabPan <= 100
                  ? rawSingleCabPan / 100
                  : rawSingleCabPan > 1 && rawSingleCabPan <= 10
                    ? rawSingleCabPan / 10
                    : rawSingleCabPan
                : 0.5
            stereoActive = Math.abs(singleCabPan - 0.5) >= 0.05
          }
          passedCabOnPath = true
          continue
        }

        if (sb.type === 'fx') {
          // 1) Pre-amp zone: normalize *Stereo FX to *Mono before a mono amp head in the same span
          if (hasDownstreamAmpInSameSpan(sb.position)) {
            if (isStereoEffectModel(sb.effectiveModelId)) {
              const monoSibling = resolveChannelSiblingModel(
                sb.effectiveModelId,
                'mono',
                targetVersion
              )
              if (monoSibling) {
                warnings.push(
                  `Auto-normalized pre-amp "${sb.effectiveModelId}" to "${monoSibling.model}" before mono amp.`
                )
                sb.effectiveModelId = monoSibling.model
              }
            }
            stereoActive = false
            continue
          }

          // 2) Post-dual-cab / post-stereo / Gap-1 stereo-intent post-cab zone: upgrade *Mono FX to *Stereo
          const shouldPromoteForStereoIntent =
            wantsTrueStereo && (passedCabOnPath || !pathHasAnyAmpOrCab)

          if (stereoActive || shouldPromoteForStereoIntent) {
            if (!isStereoEffectModel(sb.effectiveModelId)) {
              const stereoSibling = resolveChannelSiblingModel(
                sb.effectiveModelId,
                'stereo',
                targetVersion
              )
              if (stereoSibling) {
                warnings.push(
                  stereoActive
                    ? `Auto-upgraded "${sb.effectiveModelId}" to "${stereoSibling.model}" after dual-cab/stereo block to preserve stereo width.`
                    : `Auto-upgraded post-cab "${sb.effectiveModelId}" to "${stereoSibling.model}" to satisfy requested stereo signal path.`
                )
                sb.effectiveModelId = stereoSibling.model
                stereoActive = true
              } else if (stereoActive && isKnownMonoCollapseFxModel(sb.effectiveModelId)) {
                warnings.push(
                  `Warning: mono-only model "${sb.effectiveModelId}" at flow ${flowIdx} pos ${sb.position} will collapse upstream dual-cab/stereo image to mono.`
                )
                stereoActive = false
              }
            } else {
              stereoActive = true
            }
          } else if (isStereoEffectModel(sb.effectiveModelId)) {
            stereoActive = true
          }
        }
      }
      if (flowIdx === 0) {
        if (activePath === 0) {
          flow0EndStereoPath0 = stereoActive
          flow0PassedCabPath0 = passedCabOnPath
        } else {
          flow0EndStereoPath1 = stereoActive
          flow0PassedCabPath1 = passedCabOnPath
        }
      }
    }

    // Pass 3: Serialize blocks into HspFlow with native dual-cab harness and L/R default pans
    for (const sb of stagedBlocks) {
      const { blk, path, position, type, effectiveModelId } = sb
      const isDualCab = Boolean(type === 'cab' && blk.dualCabSlot)

      const primaryRawParams = isDualCab
        ? { Pan: 0.0, ...(blk.params ?? {}) }
        : blk.params

      const slots: HspSlot[] = [
        buildHspSlot(effectiveModelId, toParamMap(effectiveModelId, primaryRawParams), isDualCab),
      ]

      const effModelEntry = getModel(effectiveModelId)
      const rawTrailsKey =
        !isDualCab && primaryRawParams && typeof primaryRawParams === 'object'
          ? Object.keys(primaryRawParams).find((k) => k.toLowerCase() === 'trails')
          : undefined
      const wantsHarnessTrails =
        Boolean(rawTrailsKey) &&
        !(effModelEntry && rawTrailsKey! in effModelEntry.params) &&
        Boolean(
          effModelEntry?.harnessParams?.includes('Trails') ||
            effModelEntry?.category === 'delay' ||
            effModelEntry?.category === 'reverb' ||
            effectiveModelId === 'VIC_DelayPolySustain'
        )
      const harness: HspBlock['harness'] = isDualCab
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
        : wantsHarnessTrails
          ? {
              '@enabled': { value: true },
              params: {
                Trails: { value: Boolean((primaryRawParams as Record<string, unknown>)[rawTrailsKey!]) },
              },
            }
          : {
              '@enabled': { value: true },
            }

      if (isDualCab && blk.dualCabSlot) {
        const secondaryRawParams = {
          Pan: 1.0,
          ...(blk.dualCabSlot.params ?? {}),
        }
        slots.push(
          buildHspSlot(
            blk.dualCabSlot.modelId,
            toParamMap(blk.dualCabSlot.modelId, secondaryRawParams),
            true
          )
        )

        // Ensure fresh Dual-Cab blocks maintain L/R stereo separation and a 0ms Haas anchor cab
        const slot0Params = slots[0].params
        const slot1Params = slots[1].params
        const pan0 = typeof slot0Params.Pan?.value === 'number' ? slot0Params.Pan.value : 0.0
        const pan1 = typeof slot1Params.Pan?.value === 'number' ? slot1Params.Pan.value : 1.0
        if (Math.abs(pan0 - pan1) < 0.1) {
          slot0Params.Pan = { ...(slot0Params.Pan ?? {}), value: 0.0 }
          slot1Params.Pan = { ...(slot1Params.Pan ?? {}), value: 1.0 }
          warnings.push(
            `Auto-panned dual cab at flow ${flowIdx} pos ${position} to Left (0.0) / Right (1.0) to preserve stereo width.`
          )
        }

        const d0 = typeof slot0Params.Delay?.value === 'number' ? slot0Params.Delay.value : 0
        const d1 = typeof slot1Params.Delay?.value === 'number' ? slot1Params.Delay.value : 0
        if (d0 > 0 && d1 > 0) {
          if (Math.abs(d0 - d1) < 1e-6) {
            slot0Params.Delay = { ...(slot0Params.Delay ?? {}), value: 0 }
          } else {
            const minD = Math.min(d0, d1)
            slot0Params.Delay = {
              ...(slot0Params.Delay ?? {}),
              value: Number((d0 - minD).toFixed(6)),
            }
            slot1Params.Delay = {
              ...(slot1Params.Delay ?? {}),
              value: Number((d1 - minD).toFixed(6)),
            }
          }
          warnings.push(
            `Anchored one dual-cab slot to 0ms at flow ${flowIdx} pos ${position} so Haas stereo offset has zero pick-attack latency.`
          )
        }
      }

      const key = nextKey()
      ;(sb as { assignedKey?: string }).assignedKey = key
      flow[key] = {
        '@enabled': { value: blk.enabled ?? true },
        harness,
        path,
        position,
        slot: slots,
        type,
      }
    }

    // Pass 4: Auto-create Path 1 Input (position 0) for standalone Merge / Path 2B / Path 2A+B,
    //         and Path 1 Output (position 13) for unmerged parallel Path B branches
    type AssignedStagedBlock = (typeof stagedBlocks)[number] & { assignedKey?: string }
    const stagedRoutingSorted = (stagedBlocks as AssignedStagedBlock[])
      .filter((sb) => sb.type === 'split' || sb.type === 'join')
      .sort((a, b) => {
        if (a.position !== b.position) return a.position - b.position
        if (a.type !== b.type) return a.type === 'split' ? -1 : 1
        return (a.assignedKey ?? '').localeCompare(b.assignedKey ?? '')
      })

    let simOpen = false
    let firstUnsplitJoin: AssignedStagedBlock | undefined
    for (const rb of stagedRoutingSorted) {
      if (rb.type === 'split') {
        simOpen = true
      } else {
        if (!simOpen && !firstUnsplitJoin) {
          firstUnsplitJoin = rb
        }
        simOpen = false
      }
    }

    const path1HasBlocks = stagedBlocks.some((sb) => sb.path === 1)
    const canHaveLeadingPath1Input = !flowHasSplit || Boolean(firstUnsplitJoin)
    const needsPath1InputForDualParallel =
      !flowHasSplit && (Boolean(flowSpec.path1OutputModelId) || path1HasBlocks)
    const shouldCreatePath1Input =
      canHaveLeadingPath1Input &&
      (Boolean(flowSpec.path1InputModelId) ||
        Boolean(firstUnsplitJoin) ||
        prevBridgesTo2B ||
        needsPath1InputForDualParallel)

    let path1InKey: string | undefined
    if (shouldCreatePath1Input) {
      const resolvedPath1InModel =
        flowSpec.path1InputModelId ??
        (flowIdx === 1 && prevBridgesTo2B ? 'C63_InputNone' : 'C63_InputHost')
      path1InKey = nextKey()
      flow[path1InKey] = {
        '@enabled': { value: true },
        ...(firstUnsplitJoin?.assignedKey ? { endpoint: firstUnsplitJoin.assignedKey } : {}),
        harness: { '@enabled': { value: true } },
        path: 1,
        position: 0,
        slot: [
          {
            model: resolvedPath1InModel,
            params: toParamMap(
              resolvedPath1InModel,
              normalizeHighLevelInputParams(flowSpec.path1InputParams)
            ),
          },
        ],
        type: 'input',
      }
    }

    // Wire bidirectional `endpoint` and `branch` pointers across every sequential parallel loop:
    //   - Closed `Split <-> Merge`: `split.endpoint = joinKey`, `join.endpoint = splitKey`,
    //     `split.branch = firstPath1BlockInSpan`
    //   - Standalone `Path 1 Input <-> Merge`: `path1In.endpoint = joinKey`, `join.endpoint = path1InKey`
    //   - Unmerged trailing `Split` / `Path 1 Input`: wired to Path 1 Output at position 13
    type OpenParallelOrigin = { kind: 'split' | 'input'; key: string; pos: number }
    let openOrigin: OpenParallelOrigin | undefined =
      shouldCreatePath1Input && path1InKey
        ? { kind: 'input', key: path1InKey, pos: 0 }
        : undefined

    for (const rb of stagedRoutingSorted) {
      if (rb.type === 'split' && rb.assignedKey) {
        openOrigin = { kind: 'split', key: rb.assignedKey, pos: rb.position }
      } else if (rb.type === 'join' && rb.assignedKey) {
        const joinKey = rb.assignedKey
        if (openOrigin && flow[openOrigin.key] && flow[joinKey]) {
          flow[openOrigin.key].endpoint = joinKey
          flow[joinKey].endpoint = openOrigin.key
          if (openOrigin.kind === 'split') {
            const firstSpanPath1Blk = (stagedBlocks as AssignedStagedBlock[])
              .filter(
                (sb) =>
                  sb.path === 1 &&
                  sb.position >= openOrigin!.pos &&
                  sb.position <= rb.position
              )
              .sort((a, b) => a.position - b.position)[0]
            if (firstSpanPath1Blk?.assignedKey) {
              flow[openOrigin.key].branch = firstSpanPath1Blk.assignedKey
            }
          }
        }
        openOrigin = undefined
      }
    }
    const hasUnmergedPathB = Boolean(openOrigin)

    if (hasUnmergedPathB) {
      const nextFlowUsesBridgeInput =
        flowIdx === 0 &&
        flowsSpec.length === 2 &&
        (!flowsSpec[1].inputModelId ||
          flowsSpec[1].inputModelId === 'C63_InputNone' ||
          flowsSpec[1].path1InputModelId === 'C63_InputNone')
      let resolvedPath1OutModel =
        flowSpec.path1OutputModelId ??
        (nextFlowUsesBridgeInput && !path1HasBlocks ? 'P35_OutputPath2A' : 'C63_OutputHost')
      if (
        /^P35_OutputPath2(?:A|B|A_B)$/.test(resolvedPath1OutModel) &&
        (flowsSpec.length < 2 || flowIdx !== 0)
      ) {
        warnings.push(
          `Replaced orphan cross-flow path1 output "${resolvedPath1OutModel}" on flow[${flowIdx}] with "C63_OutputHost" (no target flow[1]).`
        )
        resolvedPath1OutModel = 'C63_OutputHost'
      }

      if (flowIdx === 0) {
        resolvedFlow0Path1OutModel = resolvedPath1OutModel
      }

      const path1OutKey = nextKey()
      const endpointKey = openOrigin?.key ?? path1InKey

      flow[path1OutKey] = {
        '@enabled': { value: true },
        ...(endpointKey ? { endpoint: endpointKey } : {}),
        harness: { '@enabled': { value: true } },
        path: 1,
        position: 13,
        slot: [
          {
            model: resolvedPath1OutModel,
            params: toParamMap(
              resolvedPath1OutModel,
              normalizeHighLevelOutputParams(flowSpec.path1OutputParams)
            ),
          },
        ],
        type: 'output',
      }

      if (openOrigin && flow[openOrigin.key]) {
        flow[openOrigin.key].endpoint = path1OutKey
        if (openOrigin.kind === 'split') {
          const firstPath1Blk = (stagedBlocks as AssignedStagedBlock[])
            .filter((sb) => sb.path === 1 && sb.position >= openOrigin!.pos)
            .sort((a, b) => a.position - b.position)[0]
          if (firstPath1Blk?.assignedKey) {
            flow[openOrigin.key].branch = firstPath1Blk.assignedKey
          }
        }
      } else if (path1InKey && flow[path1InKey] && !flow[path1InKey].endpoint) {
        flow[path1InKey].endpoint = path1OutKey
      }
    }

    return flow
  })

  const snapshots: HspSnapshot[] = Array.from({ length: 8 }, (_, idx) => {
    const custom = spec.snapshots?.[idx]
    return {
      name: custom?.name ?? `Snapshot ${idx + 1}`,
      color: custom?.color ?? 0,
      source: idx,
      tempo: custom?.tempo ?? tempo,
      valid: custom?.valid ?? true,
    }
  })

  // [hx-signature-order-stereo-meta-v5-7p]
  const { cursor: focusCursor } = computePresetFocusCursor(builtFlows)
  const doc: HspDocument = {
    meta: {
      app_name: 'Helix Native',
      app_version: 58851328,
      device_id: 2490624,
      device_version: 0,
      date: Math.floor(Date.now() / 1000),
      // [hx-48block-nullsafe-name-v4-5]
      name: String(spec.name ?? '').trim() || 'Untitled Preset',
    },
    preset: {
      cursor: focusCursor,
      flow: builtFlows,
      params: {
        activesnapshot: spec.activeSnapshot ?? 0,
        inputlevel: spec.inputLevel ?? 0,
        outputlevel: spec.outputLevel ?? 0,
        inst1Z: spec.inst1Z ?? 'FirstBlock',
        inst2Z: spec.inst2Z ?? 'FirstBlock',
        tempo,
      },
      snapshots,
    },
  }

  const validation = validateHspDocument(doc)
  if (!validation.valid) {
    return {
      ok: false,
      document: doc,
      errors: validation.errors,
      ...(warnings.length > 0 ? { warnings } : {}),
    }
  }

  const presetInfo = buildPresetInfoMetadata(doc, {
    userPrompt: spec.userPrompt,
    topology: spec.topology,
  })
  return {
    ok: true,
    hspString: serializeHspDocument(doc),
    document: doc,
    filename: sanitizeHspFilename(doc.meta.name),
    presetInfo,
    errors: [],
    ...(warnings.length > 0 ? { warnings } : {}),
  }
}
