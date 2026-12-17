// [hx-oem-amp-guards-v5-7j-s2]
import { getModel } from './helix-catalog'

export interface OemAmpGuardResult {
  mutated: boolean
  warnings: string[]
}

export interface OemAmpLintFinding {
  id: string
  severity: 'error' | 'warn' | 'info'
  category: 'amp_feel'
  penalty: number
  message: string
  blockRef?: string
}

type ParamSchemaDef = {
  valueType?: string
  min?: unknown
  max?: unknown
  options?: unknown[]
  rawDefault?: unknown
}

// Explicit registry of the 12 flagship real-world OEM amp platforms (54 models)
export const OEM_GUARDED_AMP_MODELS = new Set<string>([
  // 1. Mesa/Boogie Mark IIC+ & Mark IV (post-preamp 5-band GEQ + pre-distortion Bass sensitivity)
  'Agoura_AmpCali2CPlus', 'HD2_AmpCaliIVLead', 'HD2_AmpCaliIVR1', 'HD2_AmpCaliIVR2',
  // 2. Friedman BE-100 (HBE / C45 / Fat / Saturation / SSwitch)
  'HD2_AmpPlacaterDirty', 'HD2_AmpPlacaterClean',
  // 3. Bogner Ecstasy 101B (Excursion_Depth / Structure / Class_AB_A / Old_New / Boost)
  'Agoura_AmpGermanXtraBlue', 'Agoura_AmpGermanXtraRed', 'HD2_AmpGermanXtraBlue', 'HD2_AmpGermanXtraRed',
  // 4. Revv Generator 120 (Aggression / Contour / Bright / Fat / Resonance)
  'Agoura_AmpRevvCh3Purple', 'Agoura_AmpRevvCh4Red', 'HD2_AmpRevvGenPurple', 'HD2_AmpRevvGenRed',
  // 5. Ampeg SVT-4 PRO & Heritage SVT (9-band GEQ EQ switch / UltraLo / UltraHi / MidFreq)
  'HD2_AmpSVT4Pro', 'Agoura_AmpAmpegSVT', 'HD2_AmpSVBeastBrt', 'HD2_AmpSVBeastNrm',
  // 6. Marshall JCM800 2203 & Silver Jubilee (InputType / Chan / TonestackSel)
  'HD2_AmpBrit2203', 'Agoura_AmpBrit2203MV', 'Agoura_AmpBritJujube',
  // 7. Orange OR80 (6-way FAC input coupling cap)
  'HD2_AmpMandarin80',
  // 8. Diezel VH4, ENGL Fireball & Peavey 5150 / Invective (Deep / MidBoost / Resonance / PreGain / PostGain)
  'HD2_AmpDasBenzinLead', 'HD2_AmpDasBenzinMega', 'HD2_AmpANGLMeteor', 'HD2_AmpPVPanama',
  'HD2_AmpPVVitriolClean', 'HD2_AmpPVVitriolCrunch', 'HD2_AmpPVVitriolLead',
  // 9. Fender AB763 Twin/Deluxe/Super & Bassman Silverface/Tweed (Bright / VibBright / BasDeep / Boost)
  'Agoura_AmpUSDoubleBlack', 'Agoura_AmpUSLuxeBlack', 'Agoura_AmpUSDripBass',
  'Agoura_AmpUSTweedman', 'HD2_AmpUSSuperVib', 'Agoura_AmpUS5WTweed', 'HD2_AmpUSDripmanNorm',
  // 10. Mesa Lone Star & Soldano SLO-100 (TS Shape / NrmBright / Drive 1 & 2)
  'HD2_AmpCaliTexasCh2', 'Agoura_AmpSolid100',
  // 11. Bass Flagships: Aguilar DB751/DB51/ToneHammer, GK 800RB, Acoustic 360, Sunn Coliseum 300, Pearce BC-1
  'Agoura_AmpAgua751', 'HD2_AmpAgua51', 'HD2_AmpAguaSledge', 'HD2_AmpGCougar800',
  'HD2_AmpWoodyBlue', 'HD2_AmpDelSol300', 'HD2_AmpBusyOneCh1', 'HD2_AmpBusyOneCh2', 'HD2_AmpBusyOneJump',
  // 12. Boutique & Classic Multi-Channel: Matchless DC30, Vox AC30CC, Hiwatt DR103, PRS Archon, Cartographer, Tweed/LaGrange/Divided
  'Agoura_AmpMatchstick30', 'HD2_AmpMatchstickCh1', 'HD2_AmpMatchstickCh2', 'HD2_AmpMatchstickJump',
  'Agoura_AmpEssexTB30CC', 'Agoura_AmpWhoWatt103', 'HD2_AmpArchetypeClean', 'HD2_AmpCartographer',
  'HD2_AmpFullertonBrt', 'HD2_AmpFullertonJump', 'HD2_AmpFullertonNrm',
  'HD2_AmpGrammaticoBrt', 'HD2_AmpGrammaticoJump', 'HD2_AmpGrammaticoNrm',
  'HD2_AmpDividedDuo', 'HD2_AmpVoltageQueen',
])

const SVT4_GEQ_BANDS = ['33Hz', '80Hz', '150Hz', '300Hz', '600Hz', '900Hz', '2kHz', '5kHz', '8kHz']

function toNorm01(v: unknown): number | undefined {
  if (typeof v !== 'number' || !Number.isFinite(v)) return undefined
  if (v > 1 && v <= 10) return v / 10
  return v
}

function resolveOptionIndex(pDef: ParamSchemaDef | undefined, labelRe: RegExp): number | undefined {
  if (!pDef || !Array.isArray(pDef.options)) return undefined
  const idx = pDef.options.findIndex((o) => labelRe.test(String(o)))
  if (idx < 0) return undefined
  const minVal = typeof pDef.min === 'number' ? pDef.min : 0
  return minVal + idx
}

function isSwitchActive(val: unknown): boolean {
  if (typeof val === 'boolean') return val
  if (typeof val === 'number') return val > 0
  return false
}

function setToggleSwitch(
  params: Record<string, any>,
  pName: string,
  pDef: ParamSchemaDef | undefined,
  desiredOn: boolean
): boolean {
  if (!pDef) return false
  if (pDef.valueType === 'boolean') {
    if (params[pName] === desiredOn) return false
    params[pName] = desiredOn
    return true
  }
  if (pDef.valueType === 'integer') {
    const offVal = resolveOptionIndex(pDef, /^(?:off|normal|none|0)$/i) ?? (typeof pDef.min === 'number' ? pDef.min : 0)
    const onVal =
      resolveOptionIndex(pDef, /^(?:on|1|boost|high|yes)$/i) ??
      (typeof pDef.min === 'number' ? Math.min(pDef.min + 1, typeof pDef.max === 'number' ? pDef.max : pDef.min + 1) : 1)
    const target = desiredOn ? onVal : offVal
    if (params[pName] === target) return false
    params[pName] = target
    return true
  }
  return false
}

interface ToggleSwitchRule {
  id: string
  paramKeys: string[]
  onRe: RegExp
  offRe: RegExp
  label: string
}

const OEM_TOGGLE_RULES: ToggleSwitchRule[] = [
  {
    id: 'hbe',
    paramKeys: ['HBE'],
    onRe: /\bhbe\s*(?:switch|mode|stage|channel)?\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|engage|turn\s+on|with|using)\s+(?:the\s+)?hbe\b/i,
    offRe: /\bhbe\s*(?:switch|mode|stage|channel)?\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass)\s+(?:the\s+)?hbe\b/i,
    label: 'HBE high-gain stage',
  },
  {
    id: 'c45',
    paramKeys: ['C45'],
    onRe: /\bc45\s*(?:switch|voicing|mode)?\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|engage|turn\s+on|with)\s+(?:the\s+)?c45\b/i,
    offRe: /\bc45\s*(?:switch|voicing|mode)?\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass)\s+(?:the\s+)?c45\b/i,
    label: 'C45 custom high-mid voicing',
  },
  {
    id: 'fat',
    paramKeys: ['Fat'],
    onRe: /\bfat\s+switch\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|engage|turn\s+on|with)\s+(?:the\s+)?fat\s+switch\b/i,
    offRe: /\bfat\s+switch\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass)\s+(?:the\s+)?fat\s+switch\b/i,
    label: 'Fat low-mid switch',
  },
  {
    id: 'saturation',
    paramKeys: ['Saturation'],
    onRe: /\b(?:sat|saturation)\s+switch\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|engage|turn\s+on|with)\s+(?:the\s+)?(?:sat|saturation)\s+switch\b/i,
    offRe: /\b(?:sat|saturation)\s+switch\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass)\s+(?:the\s+)?(?:sat|saturation)\s+switch\b/i,
    label: 'Saturation diode clipping switch',
  },
  {
    id: 'contour',
    paramKeys: ['Contour'],
    onRe: /\bcontour\s*(?:switch)?\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|engage|turn\s+on|with)\s+(?:the\s+)?contour\s+switch\b/i,
    offRe: /\bcontour\s*(?:switch)?\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass)\s+(?:the\s+)?contour\s+switch\b/i,
    label: 'Contour voicing switch',
  },
  {
    id: 'deep',
    paramKeys: ['Deep', 'BasDeep'],
    onRe: /\b(?:pull\s+)?deep\s*(?:switch)?\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|engage|turn\s+on|with)\s+(?:the\s+)?(?:pull\s+)?deep\s+switch\b/i,
    offRe: /\b(?:pull\s+)?deep\s*(?:switch)?\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass)\s+(?:the\s+)?(?:pull\s+)?deep\s+switch\b/i,
    label: 'Deep low-end switch',
  },
  {
    id: 'midboost',
    paramKeys: ['MidBoost'],
    onRe: /\bmid\s*boost\s*(?:switch)?\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|engage|turn\s+on|with)\s+(?:the\s+)?mid\s*boost\b/i,
    offRe: /\bmid\s*boost\s*(?:switch)?\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass)\s+(?:the\s+)?mid\s*boost\b/i,
    label: 'MidBoost switch',
  },
  {
    id: 'ultralo',
    paramKeys: ['UltraLo', '1UltraLo', '2UltraLo'],
    onRe: /\bultra[-\s]*lo\s*(?:switch)?\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|engage|turn\s+on|with)\s+(?:the\s+)?ultra[-\s]*lo\b/i,
    offRe: /\bultra[-\s]*lo\s*(?:switch)?\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass)\s+(?:the\s+)?ultra[-\s]*lo\b/i,
    label: 'Ultra Lo switch',
  },
  {
    id: 'ultrahi',
    paramKeys: ['UltraHi', '1UltraHi', '2UltraHi'],
    onRe: /\bultra[-\s]*hi\s*(?:switch)?\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|engage|turn\s+on|with)\s+(?:the\s+)?ultra[-\s]*hi\b/i,
    offRe: /\bultra[-\s]*hi\s*(?:switch)?\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass)\s+(?:the\s+)?ultra[-\s]*hi\b/i,
    label: 'Ultra Hi switch',
  },
  {
    id: 'bright',
    paramKeys: ['Bright', 'BrightSW', 'NrmBright', 'VibBright', 'LeadBright'],
    onRe: /\bbright\s+switch\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|engage|turn\s+on|with)\s+(?:the\s+)?bright\s+switch\b/i,
    offRe: /\bbright\s+switch\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass)\s+(?:the\s+)?bright\s+switch\b/i,
    label: 'Bright switch',
  },
  {
    id: 'boost',
    paramKeys: ['Boost'],
    onRe: /\bamp\s+boost\s*(?:switch)?\s*(?:on|enabled|active|true|engaged)\b|\bboost\s+switch\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|engage|turn\s+on)\s+(?:the\s+)?(?:amp\s+)?boost\s+switch\b/i,
    offRe: /\b(?:amp\s+)?boost\s+switch\s*(?:off|disabled|bypassed|false)\b|\b(?:disable|turn\s+off|bypass)\s+(?:the\s+)?(?:amp\s+)?boost\s+switch\b/i,
    label: 'Boost switch',
  },
  {
    id: 'limiter',
    paramKeys: ['Limiter'],
    onRe: /\b(?:amp\s+)?limiter\s*(?:switch)?\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|engage|turn\s+on|with)\s+(?:the\s+)?(?:amp\s+)?limiter\b/i,
    offRe: /\b(?:amp\s+)?limiter\s*(?:switch)?\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass)\s+(?:the\s+)?(?:amp\s+)?limiter\b/i,
    label: 'built-in Limiter',
  },
  {
    id: 'inputpad',
    paramKeys: ['Input Pad'],
    onRe: /\binput\s+pad\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|engage|turn\s+on|with)\s+(?:the\s+)?input\s+pad\b/i,
    offRe: /\binput\s+pad\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass)\s+(?:the\s+)?input\s+pad\b/i,
    label: 'Input Pad (-15 dB)',
  },
  {
    id: 'tuningfork',
    paramKeys: ['TuningFork'],
    onRe: /\btuning\s*fork\s*(?:fuzz\s*)?(?:on|enabled|active|true|engaged)\b|\b(?:enable|engage|turn\s+on|with)\s+(?:the\s+)?tuning\s*fork\b/i,
    offRe: /\btuning\s*fork\s*(?:fuzz\s*)?(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass)\s+(?:the\s+)?tuning\s*fork\b/i,
    label: 'Tuning Fork fuzz circuit',
  },
]

export function applyOemAmpSwitchGuards(
  modelId: string,
  params: Record<string, any>,
  schemaParams: Record<string, ParamSchemaDef>,
  userIntentText: string,
  existingFlat?: Record<string, unknown>
): OemAmpGuardResult {
  const warnings: string[] = []
  let mutated = false
  if (!modelId || modelId === 'HD2_AmpGSG100') return { mutated, warnings }

  const text = userIntentText || ''
  const effectiveVal = (k: string): unknown => (params[k] !== undefined ? params[k] : existingFlat?.[k])

  // 1. Declarative toggle switch parity (schema-type-safe for both boolean & integer switches)
  for (const rule of OEM_TOGGLE_RULES) {
    const wantsOff = rule.offRe.test(text)
    const wantsOn = !wantsOff && rule.onRe.test(text)
    if (!wantsOn && !wantsOff) continue

    const targetKey = rule.paramKeys.find((k) => k in schemaParams)
    if (!targetKey) continue
    const pDef = schemaParams[targetKey]
    if (pDef.valueType !== 'boolean' && pDef.valueType !== 'integer') continue

    const cur = effectiveVal(targetKey)
    if (wantsOn && !isSwitchActive(cur)) {
      if (setToggleSwitch(params, targetKey, pDef, true)) {
        mutated = true
        warnings.push(`Enabled ${targetKey} (${rule.label}) on "${modelId}" to match explicit request.`)
      }
    } else if (wantsOff && isSwitchActive(cur)) {
      if (setToggleSwitch(params, targetKey, pDef, false)) {
        mutated = true
        warnings.push(`Disabled ${targetKey} (${rule.label}) on "${modelId}" to match explicit request.`)
      }
    }
  }

  // 2. Multi-position OEM switches (Revv Aggression, Bogner Excursion/Structure/ClassA, JCM800 InputType, Orange FAC)
  if ('Aggression' in schemaParams) {
    const aggDef = schemaParams.Aggression
    const aggM = /\baggression\s*(?:mode|switch|level)?\s*(?:at|to|set\s+to|=|:)?\s*(off|0|1|2|blue|red)\b/i.exec(text)
    if (aggM && aggDef.valueType === 'integer') {
      const tok = aggM[1].toLowerCase()
      const minV = typeof aggDef.min === 'number' ? aggDef.min : 0
      const maxV = typeof aggDef.max === 'number' ? aggDef.max : 2
      let desired: number | undefined
      if (tok === 'off' || tok === '0') desired = resolveOptionIndex(aggDef, /^(?:off|0)$/i) ?? minV
      else if (tok === 'blue' || tok === '1') desired = resolveOptionIndex(aggDef, /(?:blue|^1$)/i) ?? Math.min(minV + 1, maxV)
      else if (tok === 'red' || tok === '2') desired = resolveOptionIndex(aggDef, /(?:red|^2$)/i) ?? maxV
      if (desired !== undefined && effectiveVal('Aggression') !== desired) {
        params.Aggression = desired
        mutated = true
        warnings.push(`Set Aggression=${desired} on "${modelId}" to match explicit Revv Aggression request.`)
      }
    }
  }

  if ('Excursion_Depth' in schemaParams) {
    const excDef = schemaParams.Excursion_Depth
    const excM = /\bexcursion\s*(?:depth|switch|mode)?\s*(?:at|to|set\s+to|=|:)?\s*(loose|med(?:ium)?|tight)\b/i.exec(text)
    if (excM && excDef.valueType === 'integer') {
      const tok = excM[1].toLowerCase()
      const reOpt = tok.startsWith('loose') ? /loose/i : tok.startsWith('tight') ? /tight/i : /med/i
      const desired =
        resolveOptionIndex(excDef, reOpt) ??
        (tok.startsWith('loose') ? 0 : tok.startsWith('tight') ? (typeof excDef.max === 'number' ? excDef.max : 2) : 1)
      if (effectiveVal('Excursion_Depth') !== desired) {
        params.Excursion_Depth = desired
        mutated = true
        warnings.push(`Set Excursion_Depth=${desired} (${excM[1]}) on "${modelId}" to match Bogner speaker damping request.`)
      }
    }
  }

  if ('Structure' in schemaParams) {
    const stDef = schemaParams.Structure
    const wantsHigh = /\bstructure\s*(?:switch|mode)?\s*(?:to|on|set\s+to|=|:)?\s*(?:h|high|modern)\b/i.test(text)
    const wantsLow = /\bstructure\s*(?:switch|mode)?\s*(?:to|on|set\s+to|=|:)?\s*(?:l|low|vintage)\b/i.test(text)
    if (wantsHigh !== wantsLow) {
      if (stDef.valueType === 'boolean') {
        const optHigh = resolveOptionIndex(stDef, /^(?:h|high|modern|1|on)$/i)
        const targetBool = optHigh !== undefined ? optHigh > 0 : wantsHigh
        if (effectiveVal('Structure') !== targetBool) {
          params.Structure = targetBool
          mutated = true
          warnings.push(`Set Structure=${targetBool} on "${modelId}" to match Bogner gain structure request.`)
        }
      } else if (stDef.valueType === 'integer') {
        const desired = wantsHigh
          ? resolveOptionIndex(stDef, /^(?:h|high|modern)$/i) ?? (typeof stDef.max === 'number' ? stDef.max : 1)
          : resolveOptionIndex(stDef, /^(?:l|low|vintage)$/i) ?? (typeof stDef.min === 'number' ? stDef.min : 0)
        if (effectiveVal('Structure') !== desired) {
          params.Structure = desired
          mutated = true
          warnings.push(`Set Structure=${desired} on "${modelId}" to match Bogner gain structure request.`)
        }
      }
    }
  }

  for (const clsKey of ['Class_AB_A', 'Class']) {
    if (!(clsKey in schemaParams)) continue
    const cDef = schemaParams[clsKey]
    const wantsClassA = /\bclass\s*a\b(?!\s*\/?\s*b)/i.test(text)
    const wantsClassAB = /\b(?:class\s*a\s*\/?\s*b|simul[-\s]*class)\b/i.test(text)
    if (wantsClassA !== wantsClassAB) {
      if (cDef.valueType === 'boolean') {
        const aIdx = resolveOptionIndex(cDef, /^class\s*a$|^a$/i)
        const desiredBool = aIdx !== undefined ? (wantsClassA ? aIdx > 0 : aIdx === 0) : wantsClassA
        if (effectiveVal(clsKey) !== desiredBool) {
          params[clsKey] = desiredBool
          mutated = true
          warnings.push(`Set ${clsKey}=${desiredBool} on "${modelId}" to match ${wantsClassA ? 'Class A' : 'Class AB/Simul-Class'} request.`)
        }
      } else if (cDef.valueType === 'integer') {
        const desired = wantsClassA
          ? resolveOptionIndex(cDef, /class\s*a|^a$/i)
          : resolveOptionIndex(cDef, /a\/?b|simul/i)
        if (desired !== undefined && effectiveVal(clsKey) !== desired) {
          params[clsKey] = desired
          mutated = true
          warnings.push(`Set ${clsKey}=${desired} on "${modelId}" to match ${wantsClassA ? 'Class A' : 'Class AB/Simul-Class'} request.`)
        }
      }
    }
  }

  if ('InputType' in schemaParams) {
    const inDef = schemaParams.InputType
    const wantsHighIn = /\bhigh\s+(?:sensitivity\s+)?input\b/i.test(text)
    const wantsLowIn = /\blow\s+(?:sensitivity\s+)?input\b/i.test(text)
    if (wantsHighIn !== wantsLowIn) {
      if (inDef.valueType === 'boolean') {
        const highIdx = resolveOptionIndex(inDef, /high/i)
        const desiredBool = highIdx !== undefined ? (wantsHighIn ? highIdx > 0 : highIdx === 0) : wantsHighIn
        if (effectiveVal('InputType') !== desiredBool) {
          params.InputType = desiredBool
          mutated = true
          warnings.push(`Set InputType=${desiredBool} on "${modelId}" for ${wantsHighIn ? 'High' : 'Low'} input jack.`)
        }
      } else if (inDef.valueType === 'integer') {
        const desired = wantsHighIn ? resolveOptionIndex(inDef, /high/i) : resolveOptionIndex(inDef, /low/i)
        if (desired !== undefined && effectiveVal('InputType') !== desired) {
          params.InputType = desired
          mutated = true
          warnings.push(`Set InputType=${desired} on "${modelId}" for ${wantsHighIn ? 'High' : 'Low'} input jack.`)
        }
      }
    }
  }

  if ('FAC' in schemaParams) {
    const facDef = schemaParams.FAC
    const facM = /\bfac\s*(?:switch|position|pos)?\s*(?:at|to|set\s+to|=|:)?\s*([1-6])\b/i.exec(text)
    if (facM && facDef.valueType === 'integer') {
      const pos1 = Number(facM[1])
      const minV = typeof facDef.min === 'number' ? facDef.min : 0
      const maxV = typeof facDef.max === 'number' ? facDef.max : 5
      const desired = minV === 1 ? Math.min(pos1, maxV) : Math.min(Math.max(pos1 - 1, minV), maxV)
      if (effectiveVal('FAC') !== desired) {
        params.FAC = desired
        mutated = true
        warnings.push(`Set FAC=${desired} (Pos ${pos1}) on "${modelId}" to match Orange OR80 FAC request.`)
      }
    }
  }

  // 3. Real OEM Circuit Interaction Guards
  // 3a. Ampeg SVT-4 PRO: tweaking 9-band GEQ sliders auto-enables EQ=true unless user requested EQ off
  if (modelId === 'HD2_AmpSVT4Pro' && 'EQ' in schemaParams) {
    const userWantsEqOff =
      /\b(?:graphic\s+)?eq\s*(?:switch)?\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass)\s+(?:the\s+)?(?:graphic\s+)?eq\b/i.test(
        text
      )
    const geqTouched = SVT4_GEQ_BANDS.some((b) => {
      const v = params[b]
      return typeof v === 'number' && Math.abs(v) >= 0.05
    })
    if (geqTouched && !userWantsEqOff && !isSwitchActive(effectiveVal('EQ'))) {
      if (setToggleSwitch(params, 'EQ', schemaParams.EQ, true)) {
        mutated = true
        warnings.push('Auto-enabled EQ=true on "HD2_AmpSVT4Pro" because 9-band Graphic EQ sliders were adjusted.')
      }
    }
  }

  // 3b. Mesa/Boogie Mark IIC+ & Mark IV Lead: keep pre-distortion Bass controlled (<=0.25) to prevent flub; sculpt lows on 5-band GEQ
  if (modelId === 'Agoura_AmpCali2CPlus' || modelId === 'HD2_AmpCaliIVLead') {
    const userExplicitHighBass =
      /\b(?:high\s+bass|crank(?:ed)?\s+bass|heavy\s+pre[-\s]*bass|bass\s*(?:at|to|:|=)\s*(?:0\.[5-9]\d*|1(?:\.0)?\b|[5-9](?:\.\d)?\b|10\b))\b/i.test(
        text
      )
    const bassN = toNorm01(effectiveVal('Bass'))
    const drvN = toNorm01(effectiveVal('LeadDrive') ?? effectiveVal('Drive') ?? effectiveVal('Volume1'))
    if (!userExplicitHighBass && bassN !== undefined && bassN > 0.45 && (drvN === undefined || drvN >= 0.5)) {
      params.Bass = 0.22
      mutated = true
      warnings.push(
        `Tightened "${modelId}" pre-distortion Bass (${Number(bassN.toFixed(2))} -> 0.22) to prevent Mesa Mark low-end flub; add low-end punch post-distortion on the 80 Hz Graphic EQ slider.`
      )
    }
  }

  // 3c. Friedman BE-100 SAT switch level-drop advisory (per Friedman BE-100 manual)
  if (modelId === 'HD2_AmpPlacaterDirty' && isSwitchActive(effectiveVal('Saturation'))) {
    warnings.push(
      'Note: Friedman BE-100 ("HD2_AmpPlacaterDirty") Saturation switch adds diode compression with a slight volume drop—adjust ChVol to maintain unity loudness.'
    )
  }

  return { mutated, warnings }
}

export function lintOemAmpSwitches(
  modelId: string,
  params: Record<string, unknown>,
  userText: string,
  blockRef?: string
): OemAmpLintFinding[] {
  const findings: OemAmpLintFinding[] = []
  if (!modelId || modelId === 'HD2_AmpGSG100') return findings
  const m = getModel(modelId)
  const schemaParams = (m?.params ?? {}) as Record<string, ParamSchemaDef>

  // 1. SVT-4 PRO 9-band GEQ sliders active while EQ switch is OFF
  if (modelId === 'HD2_AmpSVT4Pro' && 'EQ' in schemaParams) {
    const geqMoved = SVT4_GEQ_BANDS.some((b) => typeof params[b] === 'number' && Math.abs(params[b] as number) >= 0.1)
    if (geqMoved && !isSwitchActive(params.EQ)) {
      findings.push({
        id: 'amp-svt4-geq-disabled',
        severity: 'warn',
        category: 'amp_feel',
        penalty: 5,
        message: `"${modelId}" adjusts 9-band Graphic EQ sliders while the EQ switch is OFF.`,
        blockRef,
      })
    }
  }

  // 2. Mesa/Boogie Mark IIC+ / Mark IV Lead high pre-distortion Bass flub check
  if (modelId === 'Agoura_AmpCali2CPlus' || modelId === 'HD2_AmpCaliIVLead') {
    const allowHighBass =
      /\b(?:high\s+bass|crank(?:ed)?\s+bass|bass\s*(?:at|to|:|=)\s*(?:0\.[5-9]\d*|1(?:\.0)?\b|[5-9](?:\.\d)?\b|10\b))\b/i.test(
        userText
      )
    const bassN = toNorm01(params.Bass)
    const drvN = toNorm01(params.LeadDrive ?? params.Drive ?? params.Volume1)
    if (!allowHighBass && bassN !== undefined && bassN > 0.5 && (drvN === undefined || drvN >= 0.5)) {
      findings.push({
        id: 'amp-mesa-mark-prebass-high',
        severity: 'warn',
        category: 'amp_feel',
        penalty: 5,
        message: `"${modelId}" has high pre-distortion Bass (${Number(bassN.toFixed(2))}) on a Mark Lead circuit; keep Bass <= 0.30 and boost 80Hz on the post-distortion 5-band GEQ.`,
        blockRef,
      })
    }
  }

  // 3. Prompt-to-preset parity check for explicit OEM switch requests
  if (userText) {
    for (const rule of OEM_TOGGLE_RULES) {
      const wantsOff = rule.offRe.test(userText)
      const wantsOn = !wantsOff && rule.onRe.test(userText)
      if (!wantsOn && !wantsOff) continue
      const targetKey = rule.paramKeys.find((k) => k in schemaParams)
      if (!targetKey) continue
      const curOn = isSwitchActive(params[targetKey])
      if (wantsOn && !curOn) {
        findings.push({
          id: `prompt-oem-${rule.id}-mismatch`,
          severity: 'warn',
          category: 'amp_feel',
          penalty: 4,
          message: `Prompt requested ${targetKey} ON (${rule.label}) on "${modelId}", but it is OFF.`,
          blockRef,
        })
      } else if (wantsOff && curOn) {
        findings.push({
          id: `prompt-oem-${rule.id}-mismatch`,
          severity: 'warn',
          category: 'amp_feel',
          penalty: 4,
          message: `Prompt requested ${targetKey} OFF (${rule.label}) on "${modelId}", but it is ON.`,
          blockRef,
        })
      }
    }
  }

  return findings
}
