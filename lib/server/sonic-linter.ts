// [hx-sonic-linter-v5-7e-s1]
import type {
  SonicLintCategory,
  SonicLintFinding,
  SonicLintGrade,
  SonicLintReport,
  SonicLintSeverity,
} from '../sonic-lint-types'
import {
  classifyAmpGainTopology,
  getModel,
  getSafeDelayFeedbackCeiling,
  isAgouraAmpModel,
  isAmpBlockHighGainActive,
  isBassAmpModel,
  isBassCabModel,
  isKnownMonoCollapseFxModel,
  isOverdriveTightenerPedal,
  isRightSlotNoCabSpecifier,
  isStereoEffectModel,
  normalizeRoutingModelAlias,
  userExplicitlyRequestsDelayOscillation,
  userExplicitlyRequestsNoCab,
} from './helix-catalog'
import { lintOemAmpSwitches } from './oem-amp-guards'
import { decodeHspString, type DecodedPresetSummary } from './hsp-decoder'
import { resolveChannelSiblingModel } from './helix-catalog'
import { detectStereoRoutingIntent } from './hsp-encoder'



export type {
  SonicLintCategory,
  SonicLintFinding,
  SonicLintGrade,
  SonicLintReport,
  SonicLintSeverity,
}

function toNum(v: unknown): number | undefined {
  return typeof v === 'number' && Number.isFinite(v) ? v : undefined
}

function toNormKnob(v: unknown): number | undefined {
  const n = toNum(v)
  if (n === undefined) return undefined
  if (n > 1 && n <= 10) return Number((n / 10).toFixed(4))
  if (n > 10 && n <= 100) return Number((n / 100).toFixed(4))
  return n
}

function scoreToGrade(score: number): SonicLintGrade {
  if (score >= 90) return 'A'
  if (score >= 80) return 'B'
  if (score >= 70) return 'C'
  if (score >= 60) return 'D'
  return 'F'
}

export function lintDecodedPresetSummary(
  summary: DecodedPresetSummary,
  opts?: { userPrompt?: string }
): SonicLintReport {
  const userText = (opts?.userPrompt ?? '').trim()
  const categoryScores: Record<SonicLintCategory, number> = {
    amp_feel: 25,
    cab_stereo: 25,
    gain_headroom: 25,
    playability: 25,
  }
  const findings: SonicLintFinding[] = []
  let checkedBlocks = 0

  const addFinding = (
    id: string,
    severity: SonicLintSeverity,
    category: SonicLintCategory,
    penalty: number,
    message: string,
    blockRef?: string
  ) => {
    findings.push({ id, severity, category, penalty, ...(blockRef ? { blockRef } : {}), message })
    categoryScores[category] = Math.max(0, categoryScores[category] - penalty)
  }

  const allowNoCab = userExplicitlyRequestsNoCab(userText)
  const allowHighHype =
    /\bhype\s*(?:at|to|:|=|up|high|max|heavy|full|100%|0\.[89]|1\.0|[89]\b|10\b)/i.test(userText) ||
    /\b(?:high|heavy|max(?:imum)?|cranked)\s+hype\b/i.test(userText)
  const allowSpongyFeel =
    /\b(?:spongy|loose|high\s+sag|max\s+sag|heavy\s+sag|sag\s*(?:at|to|:|=)\s*(?:0\.[6-9]|1\.0|[6-9]\b|10\b)|high\s+bias\s*x|bias\s*x\s*(?:at|to|:|=)\s*(?:0\.[7-9]|1\.0|[7-9]\b|10\b))\b/i.test(
      userText
    )
  const allowHumRipple =
    /\b(?:60\s*hz\s*hum|120\s*hz\s*ripple|power\s+supply\s+(?:hum|ripple)|vintage\s+(?:hum|ripple)|\b(?:hum|ripple)\s*(?:at|to|:|=)\s*(?:0\.[3-9]|1\.0|[3-9]\b|10\b))\b/i.test(
      userText
    )
  const allowHighMaster =
    /\b(?:crank(?:ed|ing)?\s+(?:the\s+)?master|high\s+master|max(?:ed)?\s+master|power[-\s]*tube\s+(?:saturation|clipping|distort)|chunky\s+low\s*end|master\s*(?:vol(?:ume)?)?\s*(?:at|to|:|=)\s*(?:0\.[6-9]\d*|1(?:\.0)?\b|[6-9](?:\.\d)?\b|10\b|[6-9]\d%|100%))\b/i.test(
      userText
    )
  const allowPab = /\b(?:pab|preamp\s+boost)\b/i.test(userText)
  const allowBrightFizz =
    /\b(?:treble|presence)\s*(?:at|to|:|=)\s*(?:0\.[89]\d*|1(?:\.0)?\b|[89](?:\.\d)?\b|10\b|[89]\d%|100%)/i.test(
      userText
    )
  const allowLowCutSub60 =
    /\blow\s*cut\s*(?:at|to|:|=)?\s*(?:off|19(?:\.9)?|2\d|3\d|4\d|5\d)\b/i.test(userText)
  const allowHighCutHigh =
    /\bhigh\s*cut\s*(?:at|to|:|=)?\s*(?:off|20\.?1?k|20\d{3}|1[2-9]\d{3}|1[2-9]k)\b|\b(?:unfiltered|no\s+high\s*cut|full[-\s]*range\s+cab)\b/i.test(
      userText
    )
  const allowIdenticalMics =
    /\b(?:same\s+mic\s+on\s+both|identical\s+mics?|both\s+(?:slots?|cabs?)\s+(?:with|using)\s+(?:the\s+)?same\s+mic)\b/i.test(
      userText
    )
  const targetsMonoPlayback =
    /\b(?:mono\s+(?:pa|foh|front\s+of\s+house|live|sum|output|rig|monitor|speaker)|sum(?:med|ming)?\s+to\s+mono|mono[-\s]*safe|single\s+speaker)\b/i.test(
      userText
    )
  const wantsExplicitStereo =
    detectStereoRoutingIntent(userText) === 'stereo' && !targetsMonoPlayback
  const allowLongHaas = /\b(?:delay|haas)\s*(?:at|to|:|=|of)?\s*(?:2[6-9]|[3-5]\d)\s*ms\b/i.test(userText)
  const allowSingleCabPan =
    /\bpan(?:ned)?\b[^.\n]{0,35}\bcab\b|\bcab\b[^.\n]{0,35}\bpan(?:ned)?\b/i.test(userText)
  const allowAcousticBodyIr =
    /\b(?:acoustic\s+(?:body|guitar)\s+ir|body\s+resonance\s+ir|acoustic\s+ir)\b/i.test(userText)
  const allowInputTrim =
    /\b(?:input\s+trim|trim\s*(?:at|to|:|=|of)?\s*[+-]?\d|input\s+pad|pad\s+(?:the\s+)?input|(?:hot|weak|low[-\s]*output|active)\s+pickups?|(?:boost|cut|attenuate)\s+(?:the\s+)?input(?:\s+level)?)\b/i.test(
      userText
    )
  const allowPositiveGain =
    /\b(?:amp|cab|output|master)\s+level\s*(?:at|to|:|=)\s*\+?\d/i.test(userText)
  const allowStackedDrives =
    /\b(?:stack(?:ed|ing)?\s+(?:drives?|overdrives?|fuzz(?:es)?|distortions?)|wall\s+of\s+(?:fuzz|gain|sound)|doom|sludge|stoner|shoegaze\s+fuzz|double\s+fuzz|both\s+(?:drives?|pedals?)\s+(?:cranked|high|max))\b/i.test(
      userText
    )
  const allowActiveWah =
    /\b(?:cocked[-\s]*wah|fixed[-\s]*wah|parked[-\s]*wah|half[-\s]*cocked|wah\s+(?:on|engaged|enabled|active|pedal\s+at)|engage\s+(?:the\s+)?wah|with\s+(?:an?\s+)?active\s+wah|auto[-\s]*wah|touch[-\s]*wah|envelope\s+filter)\b/i.test(
      userText
    )
  const allowDelayOsc = userExplicitlyRequestsDelayOscillation(userText)
  const allowGateOn =
    /\b(?:enable|turn\s+on|with\s+an?|use\s+an?|add\s+an?)\s+(?:input\s+)?(?:noise\s+)?gate\b|\bnoise\s*gate\s*[:=]?\s*(?:on|true|enabled)\b/i.test(
      userText
    )
  const allowGateOff = /\b(?:no\s+(?:noise\s+)?gate|disable\s+(?:the\s+)?(?:noise\s+)?gate|gate\s*off)\b/i.test(
    userText
  )
  const allowPolySustainOn =
    /\b(?:start\s+with|leave|keep|turn\s+on|enable|activate|engage)\b[^.\n]{0,40}\b(?:poly\s*sustain|polysustain|freeze\s+(?:block|pedal))\b/i.test(
      userText
    )

  const flows = Array.isArray(summary?.flows) ? summary.flows : []
  const isWdwFamily = Boolean(summary?.topology?.isWdwFamily)
  const presetHasAnyCab = flows.some((f) =>
    f.blocks.some((b) => b.enabled && (b.type === 'cab' || b.slots.some((s) => s.category === 'cab')))
  )
  const presetHasAcousticSim = flows.some((f) =>
    f.blocks.some((b) => b.enabled && b.slots.some((s) => /AcousGtrSim/i.test(s.modelId)))
  )

  for (const flow of flows) {
    const fIdx = flow.flowIndex
    const blocks = Array.isArray(flow.blocks) ? flow.blocks : []
    const procBlocks = blocks.filter((b) => b.type !== 'input' && b.type !== 'output')
    checkedBlocks += procBlocks.length

    const flowHasAcousticSim = blocks.some(
      (b) => b.enabled && b.slots.some((s) => /AcousGtrSim/i.test(s.modelId))
    )
    const flowHasBassGear = blocks.some(
      (b) => b.enabled && b.slots.some((s) => isBassAmpModel(s.modelId) || isBassCabModel(s.modelId))
    )
    const activeAmps = blocks.filter(
      (b) => b.enabled && (b.type === 'amp' || b.slots[0]?.category === 'amp')
    )
    const activeCabs = blocks.filter(
      (b) => b.enabled && (b.type === 'cab' || b.slots[0]?.category === 'cab')
    )
    const activeDrives = blocks.filter(
      (b) => b.enabled && b.slots[0]?.category === 'distortion'
    )
    const activeModernHgAmps = activeAmps.filter((b) =>
      isAmpBlockHighGainActive(b.slots[0]?.modelId ?? '', b.slots[0]?.params)
    )
    const isSustainOrSwellFlow =
      /\b(?:e[-\s]*bow|natural\s+(?:guitar\s+)?feedback|feedback\s+simulat(?:ion|or)|autoswell|auto[-\s]*swell|violin[-\s]*swell)\b/i.test(
        userText
      ) ||
      blocks.some((b) =>
        b.slots.some(
          (s) =>
            s.modelId === 'VIC_FeedbackSim' ||
            s.modelId === 'VIC_DelayPolySustain' ||
            /AutoSwell/i.test(s.modelId)
        )
      )
    const hasDedicatedGateFx = blocks.some(
      (b) => b.enabled && b.slots.some((s) => /(?:gate|horizondrive)/i.test(s.modelId))
    )

// [hx-golden-audit-fixes-v5-7f]
    // 1. Missing Cab per active Amp bus (catches un-cabbed Path B amps even when Path A has a Cab)
    const flowHasAnyJoin = procBlocks.some(
      (b) => b.enabled && (b.type === 'join' || normalizeRoutingModelAlias(b.slots[0]?.modelId ?? '') === 'P35_AppDSPJoin')
    )
    const flow0BridgesToNext =
      fIdx === 0 &&
      flows.length > 1 &&
      blocks.some(
        (b) =>
          b.type === 'output' &&
          /^P35_OutputPath2/i.test(normalizeRoutingModelAlias(b.slots[0]?.modelId ?? ''))
      )
    const nextFlowHasCab =
      flow0BridgesToNext &&
      flows[1].blocks.some((b) => b.enabled && (b.type === 'cab' || b.slots.some((s) => s.category === 'cab')))

    if (activeAmps.length > 0 && !presetHasAcousticSim && !allowNoCab) {
      if (!presetHasAnyCab) {
        addFinding(
          'amp-missing-cab',
          'error',
          'amp_feel',
          15,
          `Active amp "${activeAmps[0].slots[0]?.modelId}" has no speaker Cab or IR block in the preset.`,
          `${fIdx}:${activeAmps[0].blockKey}`
        )
      } else {
        for (const ampBlk of activeAmps) {
          const ampId = ampBlk.slots[0]?.modelId ?? ''
          const samePathCabDownstream = activeCabs.some(
            (cb) => cb.path === ampBlk.path && cb.position >= ampBlk.position
          )
          const postJoinCabDownstream =
            ampBlk.path === 1 &&
            procBlocks.some(
              (jb) =>
                jb.enabled &&
                jb.path === 0 &&
                jb.position > ampBlk.position &&
                (jb.type === 'join' || normalizeRoutingModelAlias(jb.slots[0]?.modelId ?? '') === 'P35_AppDSPJoin') &&
                activeCabs.some((cb) => cb.path === 0 && cb.position > jb.position)
            )
          const path1OutBridgedToCab =
            ampBlk.path === 1 &&
            fIdx === 0 &&
            flows.length > 1 &&
            blocks.some(
              (ob) =>
                ob.type === 'output' &&
                ob.path === 1 &&
                /^P35_OutputPath2/i.test(normalizeRoutingModelAlias(ob.slots[0]?.modelId ?? ''))
            ) &&
            nextFlowHasCab
          const path0OutBridgedToCab = ampBlk.path === 0 && nextFlowHasCab
          if (!samePathCabDownstream && !postJoinCabDownstream && !path1OutBridgedToCab && !path0OutBridgedToCab) {
            addFinding(
              'amp-uncabbed-bus',
              'error',
              'amp_feel',
              15,
              `Active amp "${ampId}" on Path ${fIdx + 1}${ampBlk.path === 0 ? 'A' : 'B'} exits without a speaker Cab or IR block.`,
              `${fIdx}:${ampBlk.blockKey}`
            )
          }
        }
      }
    }

    // 1b. Unmerged Crossover Split check (e.g., bass bi-amp missing Merge / P35_AppDSPJoin)
    const allowUnmergedSplit =
      /\b(?:1[-\s]*into[-\s]*2|separate\s+(?:stereo\s+)?outputs?|dual\s+outputs?|unmerged|24[-\s]*block|48[-\s]*block)\b/i.test(
        userText
      )
    const xoverSplitBlk = procBlocks.find(
      (b) => b.enabled && normalizeRoutingModelAlias(b.slots[0]?.modelId ?? '') === 'P35_AppDSPSplitXOver'
    )
    if (xoverSplitBlk && !flowHasAnyJoin && !isWdwFamily && !allowUnmergedSplit && !flow0BridgesToNext) {
      addFinding(
        'xover-unmerged-split',
        'error',
        'cab_stereo',
        12,
        `P35_AppDSPSplitXOver has no P35_AppDSPJoin (Merge) block to recombine the low and high crossover bands.`,
        `${fIdx}:${xoverSplitBlk.blockKey}`
      )
    }

    // 2. Input & Output Block Gain-Staging + Gate Playability
    for (const blk of blocks) {
      const s0 = blk.slots[0]
      if (!s0) continue
      const ref = `${fIdx}:${blk.blockKey}`
      const p = s0.params ?? {}

      if (blk.type === 'input' && normalizeRoutingModelAlias(s0.modelId) === 'C63_InputHost') {
        const trimVal = toNum(p.Trim)
        if (!allowInputTrim && trimVal !== undefined && Math.abs(trimVal) > 0.05) {
          addFinding(
            'input-nonzero-trim',
            'warn',
            'gain_headroom',
            5,
            `Input Host Trim is ${trimVal} dB (keep 0.0 dB unless compensating hot/weak DAW input to preserve amp/pedal modeling accuracy).`,
            ref
          )
        }
        const gateOn = p.noiseGate === true
        if (blk.path === 0) {
          if (
            activeModernHgAmps.length > 0 &&
            !isSustainOrSwellFlow &&
            !hasDedicatedGateFx &&
            !allowGateOff &&
            !gateOn
          ) {
            addFinding(
              'highgain-missing-gate',
              'warn',
              'playability',
              6,
              `High-gain amp "${activeModernHgAmps[0].slots[0]?.modelId}" has Input Host Gate OFF and no dedicated gate block.`,
              ref
            )
          } else if (
            gateOn &&
            !allowGateOn &&
            (isSustainOrSwellFlow || (activeModernHgAmps.length === 0 && activeDrives.length === 0))
          ) {
            const thr = toNum(p.threshold) ?? -48
            if (!(activeModernHgAmps.length > 0 && isSustainOrSwellFlow && thr <= -58)) {
              addFinding(
                'clean-unwanted-gate',
                'warn',
                'playability',
                6,
                `Input Host Gate is ON on a clean or swell/feedback chain and may chop natural note decay.`,
                ref
              )
            }
          }
        }
      }

      if (blk.type === 'output' && normalizeRoutingModelAlias(s0.modelId) === 'C63_OutputHost') {
        const outGain = toNum(p.gain) ?? 0
        if (!allowPositiveGain && outGain > 0.05) {
          addFinding(
            'output-positive-gain',
            'warn',
            'gain_headroom',
            5,
            `Output Host gain is +${outGain} dB (> 0.0 dB unity); balance loudness via Amp ChVol/Level instead.`,
            ref
          )
        }
      }
    }

    // 3. Amp & Deep-Feel Hygiene
    for (const blk of activeAmps) {
      const s0 = blk.slots[0]
      if (!s0) continue
      const ref = `${fIdx}:${blk.blockKey}`
      const p = s0.params ?? {}
      const ampClass = classifyAmpGainTopology(s0.modelId, p)
      const isTightModern =
        ampClass === 'modern_high_gain' ||
        /\b(?:tight\s+(?:modern|metal|rhythm|high[-\s]*gain)|djent|chug|palm[-\s]*mut(?:e|ed|ing))\b/i.test(
          userText
        )
// [hx-golden-audit-fixes-v5-7f]
      const hasInternalOdOn = p.ODSwitch === true || p.ODSwitch === 1
      const isCleanLowGain =
        activeModernHgAmps.length === 0 &&
        activeDrives.length === 0 &&
        !hasInternalOdOn &&
        ampClass === 'clean_headroom_master'

      if (isAgouraAmpModel(s0.modelId)) {
        const hype = toNormKnob(p.Hype)
        if (!allowHighHype && hype !== undefined && hype > 0.75) {
          addFinding(
            'amp-agoura-extreme-hype',
            'warn',
            'amp_feel',
            6,
            `Agoura "${s0.modelId}" Hype=${Number(hype.toFixed(2))} exceeds 0.75 without an explicit high-Hype request.`,
            ref
          )
        }
      }
      if (isTightModern && !allowSpongyFeel) {
        const sag = toNormKnob(p.Sag)
        const biasX = toNormKnob(p.BiasX)
        if (sag !== undefined && sag > 0.65) {
          addFinding(
            'amp-tight-spongy-sag',
            'warn',
            'amp_feel',
            5,
            `Tight modern high-gain "${s0.modelId}" has spongy Sag=${Number(sag.toFixed(2))} (> 0.65).`,
            ref
          )
        }
        if (biasX !== undefined && biasX > 0.65) {
          addFinding(
            'amp-tight-spongy-biasx',
            'warn',
            'amp_feel',
            4,
            `Tight modern high-gain "${s0.modelId}" has high BiasX=${Number(biasX.toFixed(2))} (> 0.65).`,
            ref
          )
        }
      }
      if ((isTightModern || isCleanLowGain) && !allowHumRipple) {
        const maxNoise = isTightModern ? 0.35 : 0.45
        const hum = toNormKnob(p.Hum)
        const ripple = toNormKnob(p.Ripple)
        if ((hum !== undefined && hum > maxNoise) || (ripple !== undefined && ripple > maxNoise)) {
          addFinding(
            'amp-noisy-hum-ripple',
            'info',
            'amp_feel',
            4,
            `"${s0.modelId}" has elevated Hum/Ripple (${hum ?? 0}/${ripple ?? 0}) on a clean or tight modern preset.`,
            ref
          )
        }
      }

      const masterVal = toNormKnob(p.Master ?? p.MasterVol ?? p.ODMaster)
      const omegaLowVol = /OmegaGrano/i.test(s0.modelId) && (toNormKnob(p.Volume) ?? 1) <= 0.45
      if (!allowHighMaster && !omegaLowVol && masterVal !== undefined) {
        if (ampClass === 'cascaded_boutique' && masterVal > 0.58) {
          addFinding(
            'amp-gsg-master-high',
            'warn',
            'amp_feel',
            6,
            `Grammatico GSG100 Master=${Number(masterVal.toFixed(2))} (> 0.58) risks harsh 100W power-amp clipping.`,
            ref
          )
        } else if (ampClass === 'modern_high_gain' && masterVal > 0.65) {
          addFinding(
            'amp-modern-master-high',
            'warn',
            'amp_feel',
            5,
            `Preamp-driven high-gain "${s0.modelId}" Master=${Number(masterVal.toFixed(2))} (> 0.65) can cause flubby power-tube sag.`,
            ref
          )
        }
      }

      if (
        ampClass === 'cascaded_boutique' &&
        !allowPab &&
        (p.PAB === true || p.PAB === 1) &&
        (p.Bass !== undefined || p.Mid !== undefined)
      ) {
        addFinding(
          'amp-gsg-pab-tonestack',
          'warn',
          'amp_feel',
          4,
          `GSG100 PAB is ON while Bass/Mid tone-stack knobs are configured (PAB bypasses Bass/Mid/Treble).`,
          ref
        )
      }
      const userWantsOdSwitchOn =
        /\b(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\s*(?:enabled|on|active|true|engaged)\b|\b(?:enable|turn\s+on|engage)\s+(?:the\s+)?(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\b/i.test(
          userText
        )
// [hx-gsg100-complete-v5-7g]
      if (ampClass === 'cascaded_boutique') {
        if (userWantsOdSwitchOn && !(p.ODSwitch === true || p.ODSwitch === 1)) {
          addFinding(
            'prompt-gsg-odswitch-off',
            'warn',
            'amp_feel',
            6,
            `Prompt requested ODSwitch enabled on "${s0.modelId}", but ODSwitch is OFF.`,
            ref
          )
        }
        const wantsRock =
          /\brock\s+(?:voicing|mode|switch|channel|tonestack|tone\s*stack)\b|\bjazz\s*\/?\s*rock\s*(?:switch\s*)?(?:to|on|set\s+to|=|:)?\s*(?:rock|true)\b/i.test(
            userText
          )
        const wantsJazz =
          /\bjazz\s+(?:voicing|mode|switch|channel|tonestack|tone\s*stack)\b|\bjazz\s*\/?\s*rock\s*(?:switch\s*)?(?:to|on|set\s+to|=|:)?\s*(?:jazz|false)\b/i.test(
            userText
          )
        if (wantsRock && !wantsJazz && p.JazzRock !== true) {
          addFinding(
            'prompt-gsg-jazzrock-mismatch',
            'warn',
            'amp_feel',
            5,
            `Prompt requested Rock voicing on "${s0.modelId}", but JazzRock is set to Jazz (false).`,
            ref
          )
        } else if (wantsJazz && !wantsRock && p.JazzRock === true) {
          addFinding(
            'prompt-gsg-jazzrock-mismatch',
            'warn',
            'amp_feel',
            5,
            `Prompt requested Jazz voicing on "${s0.modelId}", but JazzRock is set to Rock (true).`,
            ref
          )
        }
        const wantsMidOff =
          /\b(?:keep\s+)?(?:the\s+)?mid\s*(?:switch|boost)\s*(?:off|disabled|bypassed|false)\b|\b(?:disable|turn\s+off|bypass|no|without|avoid|don'?t\s+use)\s+(?:the\s+)?mid\s*(?:switch|boost)\b/i.test(
            userText
          )
        const wantsMidOn =
          !wantsMidOff &&
          /\bmid\s*(?:switch|boost)\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|turn\s+on|engage|with)\s+(?:the\s+)?mid\s*(?:switch|boost)\b/i.test(
            userText
          )
        if (wantsMidOn && p.MidSwitch !== true) {
          addFinding(
            'prompt-gsg-midswitch-mismatch',
            'warn',
            'amp_feel',
            4,
            `Prompt requested MidSwitch ON on "${s0.modelId}", but MidSwitch is OFF.`,
            ref
          )
        } else if (wantsMidOff && p.MidSwitch === true) {
          addFinding(
            'prompt-gsg-midswitch-mismatch',
            'warn',
            'amp_feel',
            4,
            `Prompt requested MidSwitch OFF on "${s0.modelId}", but MidSwitch is ON.`,
            ref
          )
        }
        const wantsFetOff =
          /\b(?:no|without|disable|turn\s+off|bypass|avoid|don'?t\s+(?:use|enable|turn\s+on))\s+(?:the\s+)?fet\s*boost\b|\b(?:keep\s+)?(?:the\s+)?fet\s*boost\s*(?:off|disabled|false)\b/i.test(
            userText
          )
        const wantsFetOn = !wantsFetOff && /\bfet\s*boost\b/i.test(userText)
        if (wantsFetOn && p.FETBoost !== true) {
          addFinding(
            'prompt-gsg-fetboost-mismatch',
            'warn',
            'amp_feel',
            4,
            `Prompt requested FETBoost ON on "${s0.modelId}", but FETBoost is OFF.`,
            ref
          )
        } else if (wantsFetOff && p.FETBoost === true) {
          addFinding(
            'prompt-gsg-fetboost-mismatch',
            'warn',
            'amp_feel',
            4,
            `Prompt requested FETBoost OFF on "${s0.modelId}", but FETBoost is ON.`,
            ref
          )
        }
        const gDrive = toNormKnob(p.Drive)
        const gOdDrive = toNormKnob(p.ODDrive)
        const gOdOn = p.ODSwitch === true || p.ODSwitch === 1
        if (gOdOn && gDrive !== undefined && gDrive >= 0.78 && gOdDrive !== undefined && gOdDrive >= 0.72) {
          addFinding(
            'amp-gsg-stacked-od-mud',
            'warn',
            'amp_feel',
            4,
            `"${s0.modelId}" stacks high Drive (${Number(gDrive.toFixed(2))}) into high ODDrive (${Number(gOdDrive.toFixed(2))}), risking woolly compression.`,
            ref
          )
        }
        // [hx-gsg100-parity-polish-v5-7h]
        const brightMatch =
          /\bbright\s+(?:switch\s+)?(?:(?:at|to|set\s+to|=|:|position|pos)\s*)?(off|0|1|2)(?!\s*(?:x\d|-?(?:ch|amp|cab|mic|band|watt|ohm|string)|%|\.\d|k\b|khz|hz|db|ms))\b/i.exec(
            userText
          )
        const actualBright = typeof p.Bright === 'boolean' ? (p.Bright ? 1 : 0) : toNum(p.Bright)
        if (brightMatch) {
          const wantBright = brightMatch[1].toLowerCase() === 'off' ? 0 : Number(brightMatch[1])
          if (Number.isInteger(wantBright) && actualBright !== wantBright) {
            addFinding(
              'prompt-gsg-bright-mismatch',
              'warn',
              'amp_feel',
              4,
              `Prompt requested Bright=${wantBright === 0 ? 'Off (0)' : wantBright} on "${s0.modelId}", but Bright is ${actualBright ?? 'unset'}.`,
              ref
            )
          }
        }
        if ((actualBright ?? 0) > 0 && gDrive !== undefined && gDrive >= 0.95) {
          addFinding(
            'amp-gsg-bright-at-max-drive',
            'info',
            'amp_feel',
            2,
            `"${s0.modelId}" Bright=${actualBright} has no audible effect at near-maximum Drive (${Number(gDrive.toFixed(2))}); lower Drive or set Bright=0.`,
            ref
          )
        }
      }
      // [hx-oem-amp-guards-v5-7j-s2]
      if (ampClass !== 'cascaded_boutique') {
        for (const f of lintOemAmpSwitches(s0.modelId, p, userText, ref)) {
          addFinding(f.id, f.severity, f.category, f.penalty, f.message, f.blockRef)
        }
      }

      const treb = toNormKnob(p.Treble)
      const pres = toNormKnob(p.Presence)
      if (!allowBrightFizz && treb !== undefined && pres !== undefined && treb > 0.8 && pres > 0.8) {
        addFinding(
          'amp-treble-presence-fizz',
          'warn',
          'amp_feel',
          5,
          `"${s0.modelId}" has simultaneous extreme Treble (${Number(treb.toFixed(2))}) and Presence (${Number(pres.toFixed(2))}).`,
          ref
        )
      }
    }

    // 4. Cab, Cab IR & Stereo/Phase Hygiene
    for (const blk of activeCabs) {
      const ref = `${fIdx}:${blk.blockKey}`
      const s0 = blk.slots[0]
      const s1 = blk.slots[1]
      if (!s0) continue
      const hasSecondRealSlot = Boolean(s1 && !isRightSlotNoCabSpecifier(s1.modelId))

      for (const [sIdx, slot] of blk.slots.entries()) {
        if (sIdx === 1 && isRightSlotNoCabSpecifier(slot.modelId)) continue
        const p = slot.params ?? {}
        if (slot.modelId.startsWith('HD2_CabMicIr_')) {
          const isBassCab = isBassCabModel(slot.modelId)
          const lc = toNum(p.LowCut)
          const hc = toNum(p.HighCut)
          if (isBassCab) {
            if (lc !== undefined && lc > 60) {
              addFinding(
                'cab-bass-excessive-lowcut',
                'warn',
                'cab_stereo',
                6,
                `Bass cab "${slot.modelId}" LowCut=${Math.round(lc)} Hz strips sub-bass fundamental (keep <= 45 Hz).`,
                ref
              )
            }
          } else if (!flowHasBassGear) {
            if (!allowLowCutSub60 && lc !== undefined && lc < 60) {
              addFinding(
                'cab-electric-missing-lowcut',
                'warn',
                'cab_stereo',
                5,
                `Electric guitar cab "${slot.modelId}" LowCut=${Math.round(lc)} Hz (< 60 Hz) leaves low-end rumble.`,
                ref
              )
            }
            if (!allowHighCutHigh && hc !== undefined && hc > 12000) {
              addFinding(
                'cab-electric-missing-highcut',
                'warn',
                'cab_stereo',
                5,
                `Electric guitar cab "${slot.modelId}" HighCut=${Math.round(hc)} Hz (> 12 kHz) leaves upper-end digital fizz.`,
                ref
              )
            }
          }
        } else if (
          slot.modelId === 'HX2_ImpulseResponseWithPan' &&
          !allowAcousticBodyIr &&
          !flowHasAcousticSim
        ) {
          const irMix = toNormKnob(p.Mix)
          if (irMix !== undefined && irMix < 0.99) {
            addFinding(
              'cab-ir-dry-bleed',
              'error',
              'cab_stereo',
              8,
              `Electric Cab IR "HX2_ImpulseResponseWithPan" Mix=${Number(irMix.toFixed(2))} (< 1.0) leaks raw un-cabbed amp buzz.`,
              ref
            )
          }
        }
      }

      if (!hasSecondRealSlot && s0.modelId.startsWith('HD2_CabMicIr_')) {
        const d0 = toNum(s0.params?.Delay) ?? 0
        if (d0 > 0) {
          addFinding(
            'cab-single-positive-haas',
            'warn',
            'cab_stereo',
            6,
            `Single-slot cab "${s0.modelId}" has positive Haas Delay (${Math.round(d0 * 1000)} ms).`,
            ref
          )
        }
        const pan0 = toNum(s0.params?.Pan)
        if (!allowSingleCabPan && !isWdwFamily && activeCabs.length === 1 && pan0 !== undefined && Math.abs(pan0 - 0.5) > 0.05) {
          addFinding(
            'cab-single-noncenter-pan',
            'warn',
            'cab_stereo',
            4,
            `Single-slot cab "${s0.modelId}" Pan=${Number(pan0.toFixed(2))} is off-center.`,
            ref
          )
        }
      } else if (hasSecondRealSlot && s1) {
        const d0 = toNum(s0.params?.Delay) ?? 0
        const d1 = toNum(s1.params?.Delay) ?? 0
        if (targetsMonoPlayback && (d0 > 0.005 || d1 > 0.005)) {
          addFinding(
            'cab-dual-mono-haas',
            'warn',
            'cab_stereo',
            6,
            `Dual Cab "${s0.modelId}" uses Haas delay (${Math.round(Math.max(d0, d1) * 1000)} ms) on a mono PA/FOH prompt (risks comb filtering).`,
            ref
          )
        } else if (!allowLongHaas && (d0 > 0.025 || d1 > 0.025)) {
          addFinding(
            'cab-dual-excessive-haas',
            'warn',
            'cab_stereo',
            5,
            `Dual Cab "${s0.modelId}" Haas delay (${Math.round(Math.max(d0, d1) * 1000)} ms) exceeds 25 ms slapback threshold.`,
            ref
          )
        }

        if (
          !allowIdenticalMics &&
          s0.modelId === s1.modelId &&
          s0.modelId.startsWith('HD2_CabMicIr_')
        ) {
          const m0 = s0.params?.Mic
          const m1 = s1.params?.Mic
          const sameMic = m0 !== undefined && m1 !== undefined && String(m0) === String(m1)
          const a0 = toNum(s0.params?.Angle) ?? 0
          const a1 = toNum(s1.params?.Angle) ?? 0
          const dist0 = toNum(s0.params?.Distance) ?? 2
          const dist1 = toNum(s1.params?.Distance) ?? 2
          const pos0 = toNum(s0.params?.Position) ?? 0.25
          const pos1 = toNum(s1.params?.Position) ?? 0.25
          if (sameMic && a0 === a1 && Math.abs(dist0 - dist1) < 0.5 && Math.abs(pos0 - pos1) < 0.15) {
            addFinding(
              'cab-dual-identical-mics',
              'warn',
              'cab_stereo',
              5,
              `Dual Cab "${s0.modelId}" duplicates identical Mic/Angle/Distance/Position on both slots.`,
              ref
            )
          }
        }
      }
    }

    // [hx-parity-polish-v5-7o]
    // 5. Stereo-to-Mono Collapse & Stereo-Intent Parity Check (Split/Join & Cross-Flow Aware)
    const splitStereoStates: Array<{ position: number; stereo: boolean; passedCab: boolean }> = []
    const flowJoinPositions = procBlocks
      .filter((b) => b.type === 'join' && b.enabled)
      .map((b) => b.position)
      .sort((a, b) => a - b)

    let flow0EndStereoP0: boolean = false
    let flow0EndStereoP1: boolean = false
    let flow0PassedCabP0: boolean = false
    let flow0PassedCabP1: boolean = false
    let flow0OutP0 = ''
    let flow0OutP1 = ''
    if (fIdx === 1 && summary.flows[0]) {
      const f0Blocks = summary.flows[0].blocks
      flow0OutP0 = normalizeRoutingModelAlias(
        f0Blocks.find((b) => b.type === 'output' && b.path === 0)?.slots[0]?.modelId ?? ''
      )
      flow0OutP1 = normalizeRoutingModelAlias(
        f0Blocks.find((b) => b.type === 'output' && b.path === 1)?.slots[0]?.modelId ?? ''
      )
      const f0Splits: Array<{ position: number; stereo: boolean; passedCab: boolean }> = []
      for (const p01 of [0, 1] as const) {
        let st: boolean = false
        let pc: boolean = false
        let lastSplit = -1
        const f0Lane = f0Blocks
          .filter((b) => b.path === p01 && b.enabled && b.type !== 'input' && b.type !== 'output')
          .sort((a, b) => a.position - b.position)
        for (const fb of f0Lane) {
          if (p01 === 1 && f0Splits.length > 0) {
            let mIdx = -1
            for (let si = 0; si < f0Splits.length; si++) {
              if (f0Splits[si].position <= fb.position) mIdx = si
            }
            if (mIdx > lastSplit) {
              st = f0Splits[mIdx].stereo
              pc = f0Splits[mIdx].passedCab
              lastSplit = mIdx
            }
          }
          if (fb.type === 'split') {
            if (p01 === 0) f0Splits.push({ position: fb.position, stereo: st, passedCab: pc })
            continue
          }
          if (fb.type === 'join') {
            const jp = fb.slots[0]?.params ?? {}
            const aP = toNum(jp['A Pan']) ?? 0.5
            const bP = toNum(jp['B Pan']) ?? 0.5
            const prevS = f0Splits.length > 0 ? f0Splits[f0Splits.length - 1].position : 0
            const p1Span = f0Blocks.filter(
              (c) => c.path === 1 && c.enabled && c.position >= prevS && c.position <= fb.position
            )
            const brSt = p1Span.some(
              (c) =>
                (c.type === 'cab' && c.slots.length >= 2 && !isRightSlotNoCabSpecifier(c.slots[1]?.modelId ?? '')) ||
                isStereoEffectModel(c.slots[0]?.modelId ?? '')
            )
            pc = pc || p1Span.some((c) => c.type === 'cab')
            st = st || brSt || Math.abs(aP - bP) >= 0.05
            continue
          }
          const fs0 = fb.slots[0]
          if (!fs0) continue
          const fDual =
            fb.type === 'cab' && fb.slots.length >= 2 && !isRightSlotNoCabSpecifier(fb.slots[1]?.modelId ?? '')
          if (fb.type === 'amp') {
            st = false
            pc = false
          } else if (fb.type === 'cab') {
            pc = true
            st = fDual ? true : Math.abs((toNum(fs0.params?.Pan) ?? 0.5) - 0.5) >= 0.05
          } else if (isStereoEffectModel(fs0.modelId)) {
            st = true
          } else if (st && isKnownMonoCollapseFxModel(fs0.modelId)) {
            st = false
          }
        }
        if (p01 === 0) {
          flow0EndStereoP0 = st
          flow0PassedCabP0 = pc
        } else {
          flow0EndStereoP1 = st
          flow0PassedCabP1 = pc
        }
      }
    }

    for (const pathNum of [0, 1] as const) {
      let pathIsStereo: boolean =
        fIdx === 1 &&
        (pathNum === 0
          ? ((flow0OutP0 === 'P35_OutputPath2A' || flow0OutP0 === 'P35_OutputPath2A_B') && flow0EndStereoP0) ||
            ((flow0OutP1 === 'P35_OutputPath2A' || flow0OutP1 === 'P35_OutputPath2A_B') && flow0EndStereoP1)
          : ((flow0OutP0 === 'P35_OutputPath2B' || flow0OutP0 === 'P35_OutputPath2A_B') && flow0EndStereoP0) ||
            ((flow0OutP1 === 'P35_OutputPath2B' || flow0OutP1 === 'P35_OutputPath2A_B') && flow0EndStereoP1))
      let passedCab: boolean =
        fIdx === 1 &&
        (pathNum === 0
          ? ((flow0OutP0 === 'P35_OutputPath2A' || flow0OutP0 === 'P35_OutputPath2A_B') && flow0PassedCabP0) ||
            ((flow0OutP1 === 'P35_OutputPath2A' || flow0OutP1 === 'P35_OutputPath2A_B') && flow0PassedCabP1)
          : ((flow0OutP0 === 'P35_OutputPath2B' || flow0OutP0 === 'P35_OutputPath2A_B') && flow0PassedCabP0) ||
            ((flow0OutP1 === 'P35_OutputPath2B' || flow0OutP1 === 'P35_OutputPath2A_B') && flow0PassedCabP1))

      const laneBlocks = procBlocks
        .filter((b) => b.path === pathNum && b.enabled)
        .sort((a, b) => a.position - b.position)
      const laneHasAmpOrCab = laneBlocks.some((b) => b.type === 'amp' || b.type === 'cab')
      let lastInheritedSplitIdx = -1

      for (const blk of laneBlocks) {
        if (pathNum === 1 && splitStereoStates.length > 0) {
          let matchedIdx = -1
          for (let si = 0; si < splitStereoStates.length; si++) {
            if (splitStereoStates[si].position <= blk.position) matchedIdx = si
          }
          if (matchedIdx > lastInheritedSplitIdx) {
            pathIsStereo = splitStereoStates[matchedIdx].stereo
            passedCab = splitStereoStates[matchedIdx].passedCab
            lastInheritedSplitIdx = matchedIdx
          }
        }

        if (blk.type === 'split') {
          if (pathNum === 0) {
            splitStereoStates.push({ position: blk.position, stereo: pathIsStereo, passedCab })
          }
          continue
        }

        if (blk.type === 'join') {
          const jp = blk.slots[0]?.params ?? {}
          const aPan = toNum(jp['A Pan']) ?? 0.5
          const bPan = toNum(jp['B Pan']) ?? 0.5
          const prevSplitPos =
            splitStereoStates.length > 0 ? splitStereoStates[splitStereoStates.length - 1].position : 0
          const p1Span = procBlocks.filter(
            (c) => c.path === 1 && c.enabled && c.position >= prevSplitPos && c.position <= blk.position
          )
          const branchHasStereo = p1Span.some(
            (c) =>
              (c.type === 'cab' && c.slots.length >= 2 && !isRightSlotNoCabSpecifier(c.slots[1]?.modelId ?? '')) ||
              isStereoEffectModel(c.slots[0]?.modelId ?? '')
          )
          passedCab = passedCab || p1Span.some((c) => c.type === 'cab')
          pathIsStereo = pathIsStereo || branchHasStereo || Math.abs(aPan - bPan) >= 0.05
          continue
        }

        const s0 = blk.slots[0]
        if (!s0) continue
        const isDualCab =
          blk.type === 'cab' &&
          blk.slots.length >= 2 &&
          !isRightSlotNoCabSpecifier(blk.slots[1]?.modelId ?? '')

        if (blk.type === 'cab') {
          if (isDualCab) {
            pathIsStereo = true
          } else {
            if (pathIsStereo) {
              addFinding(
                'stereo-single-cab-collapse',
                'error',
                'cab_stereo',
                8,
                `Single cab "${s0.modelId}" at Path ${fIdx + 1}${pathNum === 0 ? 'A' : 'B'} pos ${blk.position} collapses upstream stereo imaging to mono.`,
                `${fIdx}:${blk.blockKey}`
              )
            }
            const singlePan = toNum(s0.params?.Pan) ?? 0.5
            pathIsStereo = Math.abs(singlePan - 0.5) >= 0.05
          }
          passedCab = true
          continue
        }

        if (blk.type === 'amp') {
          if (pathIsStereo) {
            addFinding(
              'stereo-mono-collapse',
              'error',
              'cab_stereo',
              10,
              `Mono block "${s0.modelId}" at Path ${fIdx + 1}${pathNum === 0 ? 'A' : 'B'} pos ${blk.position} collapses upstream stereo imaging to mono.`,
              `${fIdx}:${blk.blockKey}`
            )
          }
          pathIsStereo = false
          passedCab = false
          continue
        }

        if (isDualCab || isStereoEffectModel(s0.modelId)) {
          pathIsStereo = true
        } else if (pathIsStereo && isKnownMonoCollapseFxModel(s0.modelId)) {
          addFinding(
            'stereo-mono-collapse',
            'error',
            'cab_stereo',
            10,
            `Mono block "${s0.modelId}" at Path ${fIdx + 1}${pathNum === 0 ? 'A' : 'B'} pos ${blk.position} collapses upstream stereo imaging to mono.`,
            `${fIdx}:${blk.blockKey}`
          )
          pathIsStereo = false
        } else if (wantsExplicitStereo && !isWdwFamily) {
          const nextJoinPos = flowJoinPositions.find((jp) => jp > blk.position) ?? 14
          const hasAmpAfter = laneBlocks.some(
            (c) => c.type === 'amp' && c.position > blk.position && c.position < nextJoinPos
          )
          if (
            !hasAmpAfter &&
            (passedCab || !laneHasAmpOrCab) &&
            resolveChannelSiblingModel(s0.modelId, 'stereo')
          ) {
            addFinding(
              'stereo-requested-mono-fx',
              'warn',
              'cab_stereo',
              6,
              `Post-cab mono block "${s0.modelId}" at Path ${fIdx + 1}${pathNum === 0 ? 'A' : 'B'} pos ${blk.position} has a *Stereo sibling; upgrade to preserve requested stereo width.`,
              `${fIdx}:${blk.blockKey}`
            )
          }
        }
      }
    }

    // [hx-hardening-v5-7r-s3]
    // [hx-bugfix-audit-v5-7u-s1]
    // 6. Parallel Path B Wet Mix=1.0 Check (Delay, Reverb, Modulation, & Pitch)
    const allowParallelDryBlend =
      /\b(?:dry\s+blend|parallel\s+dry|blend\s+dry|mix\s*(?:at|to|:|=)?\s*(?:0?\.[1-8]|[1-8]\d%)|dry\s+signal\s+on\s+path\s*b)\b/i.test(
        userText
      )
    const hasPathB = procBlocks.some((b) => b.path === 1 && b.enabled)
    const hasIndependentPath1In = blocks.some(
      (b) =>
        b.type === 'input' &&
        b.path === 1 &&
        normalizeRoutingModelAlias(b.slots[0]?.modelId ?? '') === 'C63_InputHost'
    )
    const out0Blk = blocks.find((b) => b.type === 'output' && b.path === 0)
    const out0Model = normalizeRoutingModelAlias(out0Blk?.slots[0]?.modelId ?? '')
    const out0Gain = toNum(out0Blk?.slots[0]?.params?.gain) ?? 0
    const path0Muted = out0Model === 'P35_OutputNone' || out0Gain <= -59
    const activeSplitsForWet = procBlocks.filter((b) => b.type === 'split' && b.enabled)
    const hasEligibleParallelSplit =
      activeSplitsForWet.length > 0 &&
      activeSplitsForWet.every((sp) => {
        const normSp = normalizeRoutingModelAlias(sp.slots[0]?.modelId ?? '')
        if (normSp === 'P35_AppDSPSplitXOver') return false
        const routeTo = toNum(sp.slots[0]?.params?.RouteTo)
        if (normSp === 'P35_AppDSPSplitAB' && routeTo !== undefined && routeTo >= 0.99) return false
        return true
      })
    const pathBHasOwnCore = procBlocks.some(
      (b) =>
        b.path === 1 &&
        b.enabled &&
        (b.type === 'amp' ||
          b.type === 'cab' ||
          b.type === 'ir' ||
          b.slots[0]?.category === 'amp' ||
          b.slots[0]?.category === 'cab' ||
          b.slots[0]?.category === 'distortion' ||
          /AcousGtrSim/i.test(b.slots[0]?.modelId ?? ''))
    )
    if (
      hasPathB &&
      !isWdwFamily &&
      !allowParallelDryBlend &&
      !hasIndependentPath1In &&
      !path0Muted &&
      hasEligibleParallelSplit &&
      !pathBHasOwnCore
    ) {
      const pathBWetFx = procBlocks.filter(
        (b) =>
          b.path === 1 &&
          b.enabled &&
          (b.slots[0]?.category === 'delay' ||
            b.slots[0]?.category === 'reverb' ||
            b.slots[0]?.category === 'modulation' ||
            b.slots[0]?.category === 'pitch') &&
          b.slots[0]?.modelId !== 'VIC_DelayPolySustain'
      )
      for (const wb of pathBWetFx) {
        const mixVal = toNormKnob(wb.slots[0]?.params?.Mix)
        if (mixVal !== undefined && mixVal < 0.99) {
          addFinding(
            'parallel-wet-dry-bleed',
            'warn',
            'cab_stereo',
            6,
            `Parallel Path B "${wb.slots[0]?.modelId}" Mix=${Number(mixVal.toFixed(2))} (< 1.0) doubles dry signal against Path A.`,
            `${fIdx}:${wb.blockKey}`
          )
        }
      }
    }

    // 6.2. DAW Headroom & Parallel-Sum Gain Staging Advisory
    {
      const activeJoins = procBlocks.filter((b) => b.type === 'join' && b.enabled)
      for (const jBlk of activeJoins) {
        const jp = jBlk.slots[0]?.params ?? {}
        const aLvl = toNum(jp['A Level']) ?? 0
        const bLvl = toNum(jp['B Level']) ?? 0
        const mLvl = toNum(jp.Level) ?? 0
        if (aLvl > 0.5 && bLvl > 0.5 && mLvl >= -0.5) {
          addFinding(
            'daw-parallel-sum-hot',
            'warn',
            'gain_headroom',
            4,
            `Parallel Join "${jBlk.blockKey}" sums A Level=${aLvl} dB and B Level=${bLvl} dB at unity master; consider -3 dB branch trim for DAW headroom.`,
            `${fIdx}:${jBlk.blockKey}`
          )
        }
      }
      const outLvl = toNum(summary.outputLevel)
      const hasHotParallelAmpSum =
        activeJoins.length > 0 &&
        procBlocks.some((b) => b.path === 1 && b.enabled && (b.type === 'amp' || b.type === 'cab')) &&
        activeJoins.some((j) => {
          const jp = j.slots[0]?.params ?? {}
          return (toNum(jp['A Level']) ?? 0) >= 0 && (toNum(jp['B Level']) ?? 0) >= 0 && (toNum(jp.Level) ?? 0) >= 0
        })
      if (!allowPositiveGain && outLvl !== undefined && outLvl > 0.5 && (hasHotParallelAmpSum || activeModernHgAmps.length > 0)) {
        addFinding(
          'daw-output-headroom-hot',
          'warn',
          'gain_headroom',
          3,
          `Preset outputlevel is +${outLvl.toFixed(1)} dB on a ${activeModernHgAmps.length > 0 ? 'high-gain' : 'dual-amp parallel-sum'} chain; unity or mild attenuation (0 to -6 dB) protects DAW bus headroom.`,
          `${fIdx}:output`
        )
      }
    }

    // [hx-signature-order-stereo-meta-v5-7p]
    // 6.5. Signature FX Ordering Hygiene (Noise Gate after Delay/Reverb & Whammy after Delay)
    {
      const allowGateAfterTimeFx =
        /\b(?:gated\s+reverb|gate\s+after\s+(?:reverb|delay)|(?:reverb|delay)\s+(?:before|into)\s+(?:noise\s+)?gate)\b/i.test(
          userText
        )
      const allowDelayBeforeWhammy =
        /\b(?:delay\s+(?:before|into)\s+(?:whammy|pitch)|(?:whammy|pitch)\s+after\s+delay)\b/i.test(
          userText
        )
      for (const pathNum of [0, 1] as const) {
        const lane = procBlocks
          .filter((b) => b.path === pathNum && b.enabled && b.type !== 'split' && b.type !== 'join')
          .sort((a, b) => a.position - b.position)
        let seenTimeFx = false
        let seenDelayFx = false
        for (const blk of lane) {
          const s0 = blk.slots[0]
          if (!s0) continue
          const mId = s0.modelId
          const cat = s0.category ?? getModel(mId)?.category ?? ''
          if (mId !== 'VIC_DelayPolySustain' && (cat === 'delay' || cat === 'reverb')) {
            seenTimeFx = true
            if (cat === 'delay') seenDelayFx = true
          }
          if (!allowGateAfterTimeFx && seenTimeFx && cat === 'dynamics' && /gate/i.test(mId)) {
            addFinding(
              'fx-gate-after-time-fx',
              'warn',
              'playability',
              6,
              `Noise Gate "${mId}" at Path ${fIdx + 1}${pathNum === 0 ? 'A' : 'B'} pos ${blk.position} sits after Delay/Reverb and will chop decaying trails.`,
              `${fIdx}:${blk.blockKey}`
            )
          }
          if (
            !allowDelayBeforeWhammy &&
            seenDelayFx &&
            /(?:PitchWham|PolyWham|PolyCapo|PolyPitch|Octave|Boctaver)/i.test(mId) &&
            !/Delay/i.test(mId)
          ) {
            addFinding(
              'fx-whammy-after-delay',
              'warn',
              'playability',
              5,
              `Pitch/Whammy "${mId}" at Path ${fIdx + 1}${pathNum === 0 ? 'A' : 'B'} pos ${blk.position} sits after Delay (risks glitchy pitch tracking on echoes).`,
              `${fIdx}:${blk.blockKey}`
            )
          }
        }
      }
    }

    // 7. Multi-Drive Stacking, High-Gain OD Tightener, Merge Level & Cumulative Signed-dB Headroom
    const firstAmpIdx = procBlocks.findIndex(
      (b) => b.enabled && (b.type === 'amp' || b.slots[0]?.category === 'amp')
    )
    const preAmpDrives = (firstAmpIdx >= 0 ? procBlocks.slice(0, firstAmpIdx) : procBlocks).filter(
      (b) => b.enabled && b.path === 0 && b.slots[0]?.category === 'distortion'
    )
    if (!allowStackedDrives && preAmpDrives.length >= 2) {
      const hotDrives = preAmpDrives.filter((d) => {
        const dp = d.slots[0]?.params ?? {}
        for (const k of ['Gain', 'Drive', 'Distortion', 'Sustain', 'Fuzz']) {
          const n = toNormKnob(dp[k])
          if (n !== undefined && n > 0.45) return true
        }
        return false
      })
      if (hotDrives.length >= 2) {
        addFinding(
          'multidrive-hot-stack',
          'warn',
          'gain_headroom',
          6,
          `Multiple pre-amp distortion pedals ("${hotDrives[0].slots[0]?.modelId}" + "${hotDrives[1].slots[0]?.modelId}") are both dialed > 0.45 gain.`,
          `${fIdx}:${hotDrives[0].blockKey}`
        )
      }
    }
    if (firstAmpIdx > 0 && activeModernHgAmps.length > 0 && !allowStackedDrives) {
      for (const od of preAmpDrives) {
        const mid = od.slots[0]?.modelId ?? ''
        if (!isOverdriveTightenerPedal(mid)) continue
        const odG = toNormKnob(od.slots[0]?.params?.Gain ?? od.slots[0]?.params?.Drive)
        if (odG !== undefined && odG > 0.38) {
          addFinding(
            'highgain-od-not-tightener',
            'warn',
            'gain_headroom',
            5,
            `Pre-amp overdrive "${mid}" Gain=${Number(odG.toFixed(2))} (> 0.38) before high-gain amp may add mud instead of tightening.`,
            `${fIdx}:${od.blockKey}`
          )
        }
      }
    }

    if (!allowPositiveGain && !isWdwFamily) {
      const outA = blocks.find((b) => b.type === 'output' && b.path === 0)
      let netDb = toNum(outA?.slots[0]?.params?.gain) ?? 0
      const signedCats = new Set(['amp', 'cab', 'eq', 'dynamics', 'modulation', 'delay', 'reverb', 'join', 'routing'])
      for (const blk of procBlocks) {
        if (!blk.enabled || blk.path === 1) continue
        const s0 = blk.slots[0]
        if (!s0) continue
        const normId = normalizeRoutingModelAlias(s0.modelId)
        if (blk.type === 'join' || normId === 'P35_AppDSPJoin') {
          const mLvl = toNum(s0.params?.Level) ?? 0
          const aLvl = toNum(s0.params?.['A Level']) ?? 0
          const bLvl = toNum(s0.params?.['B Level']) ?? 0
          if (mLvl > 0.05 && aLvl >= -1 && bLvl >= -1) {
            addFinding(
              'merge-positive-level',
              'warn',
              'gain_headroom',
              5,
              `Merge block Level is +${mLvl} dB while parallel A/B branches are near 0 dB (parallel summing already raises output).`,
              `${fIdx}:${blk.blockKey}`
            )
          }
          netDb += mLvl
          continue
        }
        if (!signedCats.has(s0.category)) continue
        const mEntry = getModel(s0.modelId)
        const lvlMin = mEntry?.params?.Level?.min ?? mEntry?.params?.Level?.observedMin
        const lv = toNum(s0.params?.Level)
        if (lv !== undefined && typeof lvlMin === 'number' && lvlMin < 0) {
          netDb += lv
        }
      }
      if (netDb > 4.0) {
        addFinding(
          'chain-excessive-db-boost',
          'warn',
          'gain_headroom',
          8,
          `Path ${fIdx + 1}A cumulative signed-dB boosts total +${Number(netDb.toFixed(1))} dB (risk of DAW output clipping).`
        )
      } else if (netDb < -12.0) {
        addFinding(
          'chain-very-quiet',
          'info',
          'gain_headroom',
          6,
          `Path ${fIdx + 1}A cumulative signed-dB trims total ${Number(netDb.toFixed(1))} dB (preset may sound unusually quiet).`
        )
      }
    }

    // 8. Playability & Safety Hygiene (Wah, PolySustain, Delay Feedback, Reverse Delay Time=0, Trails)
    for (const blk of procBlocks) {
      const s0 = blk.slots[0]
      if (!s0) continue
      const ref = `${fIdx}:${blk.blockKey}`
      const p = s0.params ?? {}

      const isPedalWah =
        (s0.category === 'wah' || /^(?:HD2|HX2)_Wah/i.test(s0.modelId)) &&
        !/auto|env|touch|murf|filter/i.test(s0.modelId)
      if (isPedalWah && blk.enabled && !allowActiveWah) {
        addFinding(
          'wah-active-default',
          'warn',
          'playability',
          5,
          `Wah "${s0.modelId}" is ON by default without a cocked/active wah request.`,
          ref
        )
      }

      if (s0.modelId === 'VIC_DelayPolySustain' && blk.enabled && !allowPolySustainOn) {
        addFinding(
          'polysustain-on-default',
          'info',
          'playability',
          4,
          `Poly Sustain is ON by default (typically loaded bypassed so you can strike a note/chord before engaging freeze).`,
          ref
        )
      }

      if (blk.enabled && s0.category === 'delay') {
        if (/DL4Reverse|Legacy.*Reverse/i.test(s0.modelId)) {
          const tVal = toNum(p.Time)
          if (tVal !== undefined && tVal <= 0) {
            addFinding(
              'delay-reverse-zero-time',
              'error',
              'playability',
              10,
              `Legacy Reverse Delay "${s0.modelId}" has Time=0.0 ms (can mute audio).`,
              ref
            )
          }
        }
        if (!allowDelayOsc) {
          const ceil = getSafeDelayFeedbackCeiling(s0.modelId)
          for (const fbKey of ['Feedback', 'FeedbackA', 'FeedbackB', 'LFeedback', 'RFeedback']) {
            const fb = toNormKnob(p[fbKey])
            if (fb !== undefined && fb > ceil + 0.02) {
              addFinding(
                'delay-runaway-feedback',
                'error',
                'playability',
                10,
                `Delay "${s0.modelId}" ${fbKey}=${Number(fb.toFixed(2))} exceeds safe non-oscillating ceiling (${ceil}).`,
                ref
              )
              break
            }
          }
        }
      }

      if (
        blk.enabled &&
        (s0.category === 'delay' || s0.category === 'reverb') &&
        blk.trails === false
      ) {
        addFinding(
          'time-fx-trails-off',
          'info',
          'playability',
          3,
          `Active time effect "${s0.modelId}" has Trails=Off (tails cut abruptly when bypassed).`,
          ref
        )
      }
    }
  }

// [hx-golden-audit-fixes-v5-7f]
  // 9. Prompt-to-Preset Fidelity Checks (explicitly requested Reverb models & Path B overdrive)
  if (userText) {
    const allActiveBlocks = flows.flatMap((f) => f.blocks.filter((b) => b.enabled))
    const allActiveReverbs = allActiveBlocks.filter((b) => b.slots.some((s) => s.category === 'reverb'))
    const negatesReverb =
      /\b(?:no|without|zero|skip|omit|remove)\s+(?:a\s+|any\s+|plate\s+|hall\s+|spring\s+|dynamic\s+hall\s+)?reverb\b|\bdry\s+only\b/i.test(
        userText
      )
    if (!negatesReverb) {
      if (/\bplate\s+reverb\b/i.test(userText) && allActiveReverbs.length === 0) {
        addFinding(
          'prompt-missing-reverb',
          'warn',
          'playability',
          8,
          'Prompt requested a plate reverb, but no active reverb block is present in the preset.'
        )
      } else if (
        /\bdynamic\s+hall\b/i.test(userText) &&
        !/\bganymede\b/i.test(userText) &&
        !allActiveReverbs.some((b) => b.slots.some((s) => /VIC_ReverbRotating/i.test(s.modelId)))
      ) {
        addFinding(
          'prompt-wrong-reverb-model',
          'warn',
          'playability',
          5,
          'Prompt requested Dynamic Hall reverb (VIC_ReverbRotatingStereo), which is missing from the preset.'
        )
      }
    }
    const wantsPathBDrive =
      /\b(?:path\s*(?:1)?b|highs?|high[-\s]*freq(?:uenc(?:y|ies))?|top\s*end)\b[^.\n]{0,45}\b(?:overdrive|drive|distortion|fuzz|grit|dirty)\b|\b(?:overdrive|drive|distortion|fuzz)\b[^.\n]{0,35}\bon\s+path\s*(?:1)?b\b/i.test(
        userText
      )
    if (
      wantsPathBDrive &&
      flows.some((f) =>
        f.blocks.some(
          (b) => b.enabled && normalizeRoutingModelAlias(b.slots[0]?.modelId ?? '') === 'P35_AppDSPSplitXOver'
        )
      ) &&
      !allActiveBlocks.some((b) => b.path === 1 && b.slots.some((s) => s.category === 'distortion'))
    ) {
      addFinding(
        'prompt-pathb-missing-drive',
        'warn',
        'gain_headroom',
        6,
        'Prompt requested overdrive/distortion on Path B in a crossover split, but Path B has no active distortion block.'
      )
    }
  }

  const totalScore =
    categoryScores.amp_feel +
    categoryScores.cab_stereo +
    categoryScores.gain_headroom +
    categoryScores.playability

  return {
    score: totalScore,
    grade: scoreToGrade(totalScore),
    categoryScores,
    findings,
    checkedBlocks,
  }
}

export function lintHspString(
  hspString: string,
  opts?: { userPrompt?: string }
): SonicLintReport | null {
  const decoded = decodeHspString(hspString)
  if (!decoded.ok || !decoded.summary) return null
  return lintDecodedPresetSummary(decoded.summary, opts)
}
