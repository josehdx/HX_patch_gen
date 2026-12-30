// [hx-decompose-v5-9i-s2]
import {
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
  userExplicitlyRequestsDelayOscillation,
  getSafeDelayFeedbackCeiling,
  isBassAmpModel,
  isBassCabModel,
  isFreeRunningOscillatorModel,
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
  getModel,
  normalizeRoutingModelAlias,
} from './helix-catalog'
import { applyOemAmpSwitchGuards } from './oem-amp-guards'
import { HighLevelPresetSpec } from './hsp-encoder'
import { stripPresetContext } from './rig-search-compress'

export function userRequestsEbowFeedback(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  return /\b(?:e[-\s]*bow|bowed|violin[-\s]*swell|always[-\s]*on\s+dry\s*kill)\b/i.test(userText)
}

export function userExplicitlyRequestsPolySustainOn(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  return /\b(?:start\s+with|leave|keep|turn\s+on|enable|activate|engage)\b[^.\n]{0,40}\b(?:poly\s*sustain|polysustain|freeze\s+(?:block|pedal)|b02)\b|\b(?:poly\s*sustain|polysustain)\b[^.\n]{0,30}\b(?:enabled|turned\s+on|active|always\s+on)\b/i.test(
    userText
  )
}

export function userExplicitlyRequestsFeedbackerOn(userText: string): boolean {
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
