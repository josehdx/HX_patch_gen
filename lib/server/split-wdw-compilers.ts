// [hx-decompose-v5-9i-s3]
import {
  isUnsupportedHardwareLoopOrLooperModel,
  isBassAmpModel,
  isBassCabModel,
  isInternalNonSelectableModel,
  getDefaultVersion,
  getModel,
  getWhammyPitchSpec,
  type HelixCatalogModel,
  HelixModelCategory,
  isModelAllowedForVersion,
  normalizeRoutingModelAlias,
  reconcileTimeEffectParams,
  reconcileWhammyPitchParams,
  resolveCatalogModelId,
  searchModels,
  userRequestsSymmetricWhammyBar,
  userRequestsWdwTopology,
  userRequestsWhammyDryStart,
} from './helix-catalog'
import { serializeHspDocument } from './helix-schema'
import {
  encodeHspPreset as rawEncodeHspPreset,
  HighLevelPresetSpec,
  detectStereoRoutingIntent,
} from './hsp-encoder'
import {
  DecodedPresetSummary,
  decodeHspString,
} from './hsp-decoder'
import {
  enforceAcousticSimOnSpec,
  getActiveAcousticAuditContext,
} from './acoustic-sim-guard'
import { stripPresetContext } from './rig-search-compress'
import {
  parseRequestedWdwSplitPreference,
  enforceStage3BlockReadinessOnFlows,
  ensureMatchingCabForGeneratedFlows,
  enforceStage4ToneSafetyOnFlows,
} from './flow-readiness-guards'
import type { HspResult, ModifyHelixTemplateOptions, RunChatOptions } from './ai-tools'

export function encodeHspPreset(spec: HighLevelPresetSpec, targetVersion?: string) {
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

export function userMentionsPolySustainOrFreeze(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  return /\b(?:poly\s*sustain|polysustain|freeze|hold\s+(?:a\s+)?(?:note|chord)|sustain\s+pad)\b/i.test(
    userText
  )
}

export function userMentionsFeedbackerOrEbow(userText: string): boolean {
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

/**
 * Formats a compact Turn-0 preset topology summary for local LLMs (~300 tokens vs ~2,400 tokens),
 * preserving flowIndex, blockKey, type, path, position, ON/OFF state, and slot modelIds while
 * omitting raw untouched float maps (local models inspect target schemas via get_helix_model_params).
 */
export const HELIX_SYNC_INDEX_LABELS: Record<number, string> = {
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

export function formatSingleSlotStateMeta(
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

export function formatBlockSlotsForLocal(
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

export const VENDOR_PREFIX_RE = /^(?:Agoura|HD2|HX2|VIC|L6SPB|P35|C63)_/i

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

export function normalizeUnrequestedJoinMasterLevel(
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

export function sanitizeUnrequestedJoinHardPan(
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
