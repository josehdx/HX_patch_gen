// [hx-decompose-v5-7q-s1]
import type { HspDocument, HspParamValue } from './helix-schema'
import {
  getDefaultVersion,
  getModel,
  isKnownMonoCollapseFxModel,
  isRightSlotNoCabSpecifier,
  isStereoEffectModel,
  normalizeRoutingModelAlias,
  resolveChannelSiblingModel,
  validateAndClampParams,
} from './helix-catalog'
import { detectStereoRoutingIntent } from './hsp-encoder'

// [hx-parity-polish-v5-7o]
export function enforceStereoIntegrityOnPresetDocument(
  doc: HspDocument,
  opts: {
    lockStructure: boolean
    targetVersion?: string
    userText?: string
    touchedBlockKeys?: Set<string>
  }
): { applied: boolean; warnings: string[] } {
  const warnings: string[] = []
  let applied = false
  const targetVersion = opts.targetVersion || getDefaultVersion()
  const wantsTrueStereo = detectStereoRoutingIntent(opts.userText) === 'stereo'
  const touched = opts.touchedBlockKeys

  const flows = doc?.preset?.flow
  if (!Array.isArray(flows) || flows.length === 0) return { applied, warnings }

  // [hx-signature-order-stereo-meta-v5-7p]
  // Unlocked Pass 0: Relocate Single Cab placed after post-amp *Stereo FX, & active mono-only collapse FX placed after stereo stage
  if (!opts.lockStructure) {
    const PRE_AMP_SAFE_CATS = new Set(['wah', 'pitch', 'distortion', 'dynamics'])
    for (let fIdx = 0; fIdx < flows.length; fIdx++) {
      const fl = flows[fIdx]
      if (!fl || typeof fl !== 'object') continue
      const procEntries = Object.entries(fl).filter(
        ([, b]) => b && b.type !== 'input' && b.type !== 'output' && b.position >= 1 && b.position <= 12
      )

      for (const activePath of [0, 1] as const) {
        const lane = procEntries
          .filter(([, b]) => b.path === activePath)
          .sort(([, a], [, b]) => a.position - b.position)
        const spans: Array<typeof lane> = []
        let cur: typeof lane = []
        for (const entry of lane) {
          if (entry[1].type === 'split' || entry[1].type === 'join') {
            if (cur.length >= 2) spans.push(cur)
            cur = []
          } else {
            cur.push(entry)
          }
        }
        if (cur.length >= 2) spans.push(cur)

        for (const span of spans) {
          const slotPositions = span.map(([, b]) => b.position)
          const working = [...span]
          let spanChanged = false

          // [hx-hardening-v5-7r-s1]
          // Unlocked Signature FX Ordering Parity (V5.7r-s1): mirrors hsp-encoder S1-S4 rules
          const orderPrompt = String(opts.userText ?? '')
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

          const isDocTimeFx = (mId: string, delayOnly = false): boolean => {
            if (!mId || mId === 'VIC_DelayPolySustain') return false
            const cat = getModel(mId)?.category ?? ''
            return delayOnly ? cat === 'delay' : cat === 'delay' || cat === 'reverb'
          }
          const isDocGateFx = (mId: string): boolean =>
            (getModel(mId)?.category ?? '') === 'dynamics' && /gate/i.test(mId)
          const isDocWhammyFx = (mId: string): boolean =>
            /(?:PitchWham|PolyWham|PolyCapo|PolyPitch|Octave|Boctaver)/i.test(mId) && !/Delay/i.test(mId)
          const isDocVintageFuzz = (mId: string): boolean =>
            /(?:ArbitratorFuzz|FuzzFace|Tycoctavia|PocketFuzz)/i.test(mId)
          const isDocEvhMod = (mId: string): boolean => /(?:Phas|Flang)/i.test(mId)

          // S1: Active Noise Gate after Delay/Reverb -> move directly ahead of earliest Delay/Reverb
          if (!allowGateAfterTimeFx) {
            let firstTimeIdx = working.findIndex(
              ([, b]) =>
                b.type === 'fx' &&
                b['@enabled']?.value !== false &&
                isDocTimeFx(b.slot?.[0]?.model ?? '', false)
            )
            if (firstTimeIdx >= 0) {
              let idx = firstTimeIdx + 1
              while (idx < working.length) {
                const [, cand] = working[idx]
                const mId = cand.slot?.[0]?.model ?? ''
                if (cand.type === 'fx' && cand['@enabled']?.value !== false && isDocGateFx(mId)) {
                  const [moved] = working.splice(idx, 1)
                  working.splice(firstTimeIdx, 0, moved)
                  firstTimeIdx += 1
                  spanChanged = true
                  applied = true
                  warnings.push(
                    `Relocated Noise Gate "${mId}" ahead of Delay/Reverb on flow ${fIdx} path ${activePath} so trails are not chopped.`
                  )
                }
                idx += 1
              }
            }
          }

          // S2: Active Whammy/Octave Pitch after Delay -> move ahead of Amp (or earliest Delay)
          if (!allowDelayBeforeWhammy) {
            let firstDelayIdx = working.findIndex(
              ([, b]) =>
                b.type === 'fx' &&
                b['@enabled']?.value !== false &&
                isDocTimeFx(b.slot?.[0]?.model ?? '', true)
            )
            if (firstDelayIdx >= 0) {
              let idx = firstDelayIdx + 1
              while (idx < working.length) {
                const [, cand] = working[idx]
                const mId = cand.slot?.[0]?.model ?? ''
                if (cand.type === 'fx' && cand['@enabled']?.value !== false && isDocWhammyFx(mId)) {
                  const ampBeforeDelay = working
                    .slice(0, firstDelayIdx)
                    .reduce((acc, [, b], j) => (b.type === 'amp' ? j : acc), -1)
                  const targetIdx = ampBeforeDelay >= 0 ? ampBeforeDelay : firstDelayIdx
                  const [moved] = working.splice(idx, 1)
                  working.splice(targetIdx, 0, moved)
                  firstDelayIdx += 1
                  spanChanged = true
                  applied = true
                  warnings.push(
                    `Relocated Whammy/Pitch "${mId}" ahead of Delay on flow ${fIdx} path ${activePath} for clean pitch tracking.`
                  )
                }
                idx += 1
              }
            }
          }

          // S3: Vintage Fuzz behind pre-amp buffers/OD/Comp/EQ -> move to front of pre-amp chain
          if (!allowFuzzAfterBuffers) {
            const firstAmpIdx = working.findIndex(([, b]) => b.type === 'amp')
            const preLimit = firstAmpIdx >= 0 ? firstAmpIdx : working.length
            for (let idx = 1; idx < preLimit; idx++) {
              const [, cand] = working[idx]
              const mId = cand.slot?.[0]?.model ?? ''
              if (cand.type === 'fx' && cand['@enabled']?.value !== false && isDocVintageFuzz(mId)) {
                const hasEarlierPreFx = working
                  .slice(0, idx)
                  .some(
                    ([, b]) =>
                      b.type === 'fx' &&
                      b['@enabled']?.value !== false &&
                      !isDocVintageFuzz(b.slot?.[0]?.model ?? '')
                  )
                if (hasEarlierPreFx) {
                  const [moved] = working.splice(idx, 1)
                  working.splice(0, 0, moved)
                  spanChanged = true
                  applied = true
                  warnings.push(
                    `Relocated vintage fuzz "${mId}" to front of pre-amp chain on flow ${fIdx} path ${activePath}.`
                  )
                }
              }
            }
          }

          // S4: EVH / Van Halen Phaser & Flanger post-amp -> move pre-amp (& normalize *Stereo -> *Mono)
          if (wantsEvhPreAmpMod) {
            let firstAmpIdx = working.findIndex(([, b]) => b.type === 'amp')
            if (firstAmpIdx >= 0) {
              let idx = firstAmpIdx + 1
              while (idx < working.length) {
                const [, cand] = working[idx]
                const slot0 = cand.slot?.[0]
                const mId = slot0?.model ?? ''
                if (cand.type === 'fx' && cand['@enabled']?.value !== false && slot0 && isDocEvhMod(mId)) {
                  const [moved] = working.splice(idx, 1)
                  working.splice(firstAmpIdx, 0, moved)
                  firstAmpIdx += 1
                  if (isStereoEffectModel(mId)) {
                    const monoSib = resolveChannelSiblingModel(mId, 'mono', targetVersion)
                    if (monoSib) {
                      const rawParams: Record<string, unknown> = {}
                      for (const [pk, pv] of Object.entries(slot0.params ?? {})) {
                        if (pv && pv.value !== undefined) rawParams[pk] = pv.value
                      }
                      const clamped = validateAndClampParams(monoSib.model, rawParams)
                      const nextParams: Record<string, HspParamValue> = {}
                      for (const [pk, pv] of Object.entries(clamped)) {
                        nextParams[pk] = { ...(slot0.params?.[pk] ?? {}), value: pv }
                      }
                      slot0.model = monoSib.model
                      slot0.params = nextParams
                    }
                  }
                  spanChanged = true
                  applied = true
                  warnings.push(
                    `Relocated EVH modulation "${mId}" pre-amp on flow ${fIdx} path ${activePath} for authentic Brown Sound sweep.`
                  )
                }
                idx += 1
              }
            }
          }


          // [hx-bugfix-audit-v5-7u-s1]
          // S5: Active Cab placed ahead of active Amp with no downstream Cab -> relocate Cab immediately after Amp
          const allowCabBeforeAmp = /\b(?:cab(?:inet)?\s+before\s+amp|pre[-\s]*amp\s+cab)\b/i.test(orderPrompt)
          const flowHasSplitOrJoin = procEntries.some(([, b]) => b.type === 'split' || b.type === 'join')
          const nextFlowHasCab =
            fIdx === 0 &&
            flows.length > 1 &&
            Object.values(flows[1] ?? {}).some(
              (nb) => nb && (nb.type === 'cab' || nb.type === 'ir') && nb['@enabled']?.value !== false
            )
          if (!allowCabBeforeAmp && !flowHasSplitOrJoin) {
            const lastAmpInSpan = working.reduce(
              (acc, [, b], j) => (b.type === 'amp' && b['@enabled']?.value !== false ? j : acc),
              -1
            )
            if (lastAmpInSpan >= 0) {
              const hasCabAfter =
                working
                  .slice(lastAmpInSpan + 1)
                  .some(([, b]) => (b.type === 'cab' || b.type === 'ir') && b['@enabled']?.value !== false) ||
                (activePath === 0 && nextFlowHasCab)
              if (!hasCabAfter) {
                const preCabIdx = working
                  .slice(0, lastAmpInSpan)
                  .findIndex(([, b]) => (b.type === 'cab' || b.type === 'ir') && b['@enabled']?.value !== false)
                if (preCabIdx >= 0) {
                  const [movedCab] = working.splice(preCabIdx, 1)
                  working.splice(lastAmpInSpan, 0, movedCab)
                  spanChanged = true
                  applied = true
                  warnings.push(
                    `Relocated pre-amp cab "${movedCab[1].slot?.[0]?.model ?? ''}" immediately after amp on flow ${fIdx} path ${activePath}.`
                  )
                }
              }
            }
          }

          for (let idx = 0; idx < working.length; idx++) {
            const [, cabBlk] = working[idx]
            const isSingleCab =
              cabBlk.type === 'cab' &&
              cabBlk['@enabled']?.value !== false &&
              !((cabBlk.slot?.length ?? 0) >= 2 && !isRightSlotNoCabSpecifier(cabBlk.slot?.[1]?.model ?? ''))
            if (!isSingleCab) continue
            const lastAmpBefore = working
              .slice(0, idx)
              .reduce((acc, [, b], i) => (b.type === 'amp' ? i : acc), -1)
            const firstStereoAfterAmp = working.findIndex(
              ([, b], i) =>
                i > lastAmpBefore &&
                i < idx &&
                b.type === 'fx' &&
                b['@enabled']?.value !== false &&
                isStereoEffectModel(b.slot?.[0]?.model ?? '')
            )
            if (firstStereoAfterAmp >= 0) {
              const [moved] = working.splice(idx, 1)
              working.splice(firstStereoAfterAmp, 0, moved)
              spanChanged = true
              applied = true
              warnings.push(
                `Relocated Single Cab "${moved[1].slot?.[0]?.model ?? ''}" ahead of upstream stereo FX on flow ${fIdx} path ${activePath} to prevent mono collapse.`
              )
            }
          }

          let stereoStartIdx = working.findIndex(([, b]) => {
            if (b['@enabled']?.value === false) return false
            if (b.type === 'cab') {
              return (b.slot?.length ?? 0) >= 2 && !isRightSlotNoCabSpecifier(b.slot?.[1]?.model ?? '')
            }
            return b.type === 'fx' && isStereoEffectModel(b.slot?.[0]?.model ?? '')
          })
          if (stereoStartIdx >= 0) {
            let idx = stereoStartIdx + 1
            while (idx < working.length) {
              const [bKey, cand] = working[idx]
              const mId = cand.slot?.[0]?.model ?? ''
              if (cand.type === 'amp') break
              const refKey = `${fIdx}:${bKey}`
              const isTouched = !touched || touched.has(refKey)
              if (
                cand.type === 'fx' &&
                cand['@enabled']?.value !== false &&
                (wantsTrueStereo || isTouched) &&
                !isStereoEffectModel(mId) &&
                isKnownMonoCollapseFxModel(mId) &&
                !resolveChannelSiblingModel(mId, 'stereo', targetVersion) &&
                !(allowGateAfterTimeFx && isDocGateFx(mId)) &&
                !(allowDelayBeforeWhammy && isDocWhammyFx(mId))
              ) {
                const cat = getModel(mId)?.category ?? ''
                const preAmpSafe = PRE_AMP_SAFE_CATS.has(cat) || mId === 'VIC_FeedbackSim'
                const ampBefore = working
                  .slice(0, stereoStartIdx)
                  .reduce((acc, [, b], j) => (b.type === 'amp' ? j : acc), -1)
                const targetIdx = preAmpSafe && ampBefore >= 0 ? ampBefore : stereoStartIdx
                const [moved] = working.splice(idx, 1)
                working.splice(targetIdx, 0, moved)
                stereoStartIdx += 1
                spanChanged = true
                applied = true
                warnings.push(
                  `Relocated mono-only "${mId}" ahead of stereo stage on flow ${fIdx} path ${activePath} to prevent stereo-to-mono collapse.`
                )
              }
              idx += 1
            }
          }

          if (spanChanged) {
            for (let k = 0; k < working.length; k++) {
              working[k][1].position = slotPositions[k]
            }
          }
        }
      }
      // [hx-bugfix-audit-v5-7u-s1]
      // Refresh split.branch pointers after any Pass 0 Path B block reordering
      const flowSplits = procEntries
        .filter(([, b]) => b.type === 'split')
        .sort(([, a], [, b]) => a.position - b.position)
      const flowJoins = procEntries
        .filter(([, b]) => b.type === 'join')
        .sort(([, a], [, b]) => a.position - b.position)
      for (const [, sBlk] of flowSplits) {
        const closingJoinPos = flowJoins.find(([, jb]) => jb.position > sBlk.position)?.[1].position ?? 13
        const firstP1 = procEntries
          .filter(
            ([, b]) =>
              b.path === 1 &&
              b.type !== 'split' &&
              b.type !== 'join' &&
              b.position >= sBlk.position &&
              b.position <= closingJoinPos
          )
          .sort(([kA, a], [kB, b]) => a.position - b.position || kA.localeCompare(kB))[0]
        if (firstP1 && sBlk.branch !== firstP1[0]) {
          sBlk.branch = firstP1[0]
          applied = true
        }
      }
    }
  }

  let flow0EndStereoP0: boolean = false
  let flow0EndStereoP1: boolean = false
  let flow0PassedCabP0: boolean = false
  let flow0PassedCabP1: boolean = false
  let flow0OutP0 = ''
  let flow0OutP1 = ''

  for (let fIdx = 0; fIdx < flows.length; fIdx++) {
    const fl = flows[fIdx]
    if (!fl || typeof fl !== 'object') continue
    const entries = Object.entries(fl)

    if (fIdx === 0) {
      const out0 = entries.find(([, b]) => b.type === 'output' && b.path === 0)?.[1]
      const out1 = entries.find(([, b]) => b.type === 'output' && b.path === 1)?.[1]
      flow0OutP0 = normalizeRoutingModelAlias(out0?.slot?.[0]?.model ?? '')
      flow0OutP1 = normalizeRoutingModelAlias(out1?.slot?.[0]?.model ?? '')
    }

    const procEntries = entries.filter(
      ([, b]) => b && b.type !== 'input' && b.type !== 'output' && b.position >= 1 && b.position <= 12
    )
    const joinPositions = procEntries
      .filter(([, b]) => b.type === 'join' && b['@enabled']?.value !== false)
      .map(([, b]) => b.position)
      .sort((a, b) => a - b)
    const splitStates: Array<{ position: number; stereo: boolean; passedCab: boolean }> = []

    for (const activePath of [0, 1] as const) {
      let stereoActive: boolean =
        fIdx === 1 &&
        (activePath === 0
          ? ((flow0OutP0 === 'P35_OutputPath2A' || flow0OutP0 === 'P35_OutputPath2A_B') && flow0EndStereoP0) ||
            ((flow0OutP1 === 'P35_OutputPath2A' || flow0OutP1 === 'P35_OutputPath2A_B') && flow0EndStereoP1)
          : ((flow0OutP0 === 'P35_OutputPath2B' || flow0OutP0 === 'P35_OutputPath2A_B') && flow0EndStereoP0) ||
            ((flow0OutP1 === 'P35_OutputPath2B' || flow0OutP1 === 'P35_OutputPath2A_B') && flow0EndStereoP1))
      let passedCab: boolean =
        fIdx === 1 &&
        (activePath === 0
          ? ((flow0OutP0 === 'P35_OutputPath2A' || flow0OutP0 === 'P35_OutputPath2A_B') && flow0PassedCabP0) ||
            ((flow0OutP1 === 'P35_OutputPath2A' || flow0OutP1 === 'P35_OutputPath2A_B') && flow0PassedCabP1)
          : ((flow0OutP0 === 'P35_OutputPath2B' || flow0OutP0 === 'P35_OutputPath2A_B') && flow0PassedCabP0) ||
            ((flow0OutP1 === 'P35_OutputPath2B' || flow0OutP1 === 'P35_OutputPath2A_B') && flow0PassedCabP1))

      const laneEntries = procEntries
        .filter(([, b]) => b.path === activePath)
        .sort(([, a], [, b]) => a.position - b.position)
      const laneHasAmpOrCab = laneEntries.some(
        ([, b]) => b['@enabled']?.value !== false && (b.type === 'amp' || b.type === 'cab')
      )
      let lastSplitIdx = -1

      for (const [bKey, blk] of laneEntries) {
        if (blk['@enabled']?.value === false) continue

        if (activePath === 1 && splitStates.length > 0) {
          let mIdx = -1
          for (let si = 0; si < splitStates.length; si++) {
            if (splitStates[si].position <= blk.position) mIdx = si
          }
          if (mIdx > lastSplitIdx) {
            stereoActive = splitStates[mIdx].stereo
            passedCab = splitStates[mIdx].passedCab
            lastSplitIdx = mIdx
          }
        }

        if (blk.type === 'split') {
          if (activePath === 0) {
            splitStates.push({ position: blk.position, stereo: stereoActive, passedCab })
          }
          continue
        }

        if (blk.type === 'join') {
          const jp = blk.slot?.[0]?.params ?? {}
          const aPan = typeof jp['A Pan']?.value === 'number' ? jp['A Pan'].value : 0.5
          const bPan = typeof jp['B Pan']?.value === 'number' ? jp['B Pan'].value : 0.5
          const prevSplitPos = splitStates.length > 0 ? splitStates[splitStates.length - 1].position : 0
          const p1Span = procEntries.filter(
            ([, c]) =>
              c.path === 1 &&
              c['@enabled']?.value !== false &&
              c.position >= prevSplitPos &&
              c.position <= blk.position
          )
          const branchHasStereo = p1Span.some(
            ([, c]) =>
              (c.type === 'cab' &&
                (c.slot?.length ?? 0) >= 2 &&
                !isRightSlotNoCabSpecifier(c.slot?.[1]?.model ?? '')) ||
              isStereoEffectModel(c.slot?.[0]?.model ?? '')
          )
          passedCab = passedCab || p1Span.some(([, c]) => c.type === 'cab')
          stereoActive = stereoActive || branchHasStereo || Math.abs(aPan - bPan) >= 0.05
          continue
        }

        const slot0 = blk.slot?.[0]
        if (!slot0 || typeof slot0.model !== 'string') continue
        const modelId = slot0.model

        if (blk.type === 'amp') {
          stereoActive = false
          passedCab = false
          continue
        }

        if (blk.type === 'cab') {
          const isDualCab =
            (blk.slot?.length ?? 0) >= 2 && !isRightSlotNoCabSpecifier(blk.slot?.[1]?.model ?? '')
          if (isDualCab) {
            stereoActive = true
          } else {
            if (stereoActive) {
              warnings.push(
                `Warning: Single cab "${modelId}" at flow ${fIdx} block ${bKey} sums upstream stereo imaging to mono.`
              )
            }
            const rawPan = slot0.params?.Pan?.value
            const pVal = typeof rawPan === 'number' && Number.isFinite(rawPan) ? rawPan : 0.5
            stereoActive = Math.abs(pVal - 0.5) >= 0.05
          }
          passedCab = true
          continue
        }

        if (blk.type === 'fx') {
          const nextJoinPos = joinPositions.find((jp) => jp > blk.position) ?? 14
          const hasAmpAfter = laneEntries.some(
            ([, c]) =>
              c['@enabled']?.value !== false &&
              c.type === 'amp' &&
              c.position > blk.position &&
              c.position < nextJoinPos
          )
          if (hasAmpAfter) {
            stereoActive = false
            continue
          }

          const refKey = `${fIdx}:${bKey}`
          const isTouched = !touched || touched.has(refKey)
          const shouldPromoteForStereoIntent =
            wantsTrueStereo && (passedCab || !laneHasAmpOrCab)

          if (stereoActive || shouldPromoteForStereoIntent) {
            if (!isStereoEffectModel(modelId)) {
              const stereoSibling = resolveChannelSiblingModel(modelId, 'stereo', targetVersion)
              if (stereoSibling && !opts.lockStructure && (wantsTrueStereo || isTouched)) {
                const rawParams: Record<string, unknown> = {}
                for (const [pk, pv] of Object.entries(slot0.params ?? {})) {
                  if (pv && pv.value !== undefined) rawParams[pk] = pv.value
                }
                const clamped = validateAndClampParams(stereoSibling.model, rawParams)
                const nextParams: Record<string, HspParamValue> = {}
                for (const [pk, pv] of Object.entries(clamped)) {
                  nextParams[pk] = { ...(slot0.params?.[pk] ?? {}), value: pv }
                }
                slot0.model = stereoSibling.model
                slot0.params = nextParams
                applied = true
                stereoActive = true
                warnings.push(
                  `Auto-upgraded "${modelId}" to "${stereoSibling.model}" on flow ${fIdx} block ${bKey} to preserve stereo width.`
                )
              } else if (stereoActive && isKnownMonoCollapseFxModel(modelId)) {
                warnings.push(
                  `Warning: mono block "${modelId}" at flow ${fIdx} block ${bKey} collapses upstream stereo imaging to mono${opts.lockStructure ? ' (lockStructure=true prevented auto-upgrade)' : ''}.`
                )
                stereoActive = false
              }
            } else {
              stereoActive = true
            }
          } else if (isStereoEffectModel(modelId)) {
            stereoActive = true
          }
        }
      }

      if (fIdx === 0) {
        if (activePath === 0) {
          flow0EndStereoP0 = stereoActive
          flow0PassedCabP0 = passedCab
        } else {
          flow0EndStereoP1 = stereoActive
          flow0PassedCabP1 = passedCab
        }
      }
    }
  }

  return { applied, warnings }
}
