// [hx-locked-dry-split-v5-9g-s2]
import { getModel, normalizeRoutingModelAlias } from './helix-catalog'
import type { HspBlock, HspDocument, HspParamValue } from './helix-schema'

export interface LockedDryOnlySplitOptions {
  lockStructure: boolean
  userText?: string
  initialDocument?: HspDocument
  rawUpdates?: unknown[]
  existingWarnings?: string[]
}

export interface LockedDryOnlySplitResult {
  applied: boolean
  warnings: string[]
  skippedStructuralEdits: string[]
  touchedSplitJoinKeys: string[]
  disabledSplitKeys: string[]
  keptSplitKeys: string[]
  disabledTimeFxKeys: string[]
  keptNonTimeFxKeys: string[]
}

const DRY_ONLY_POSITIVE_RE =
  /(?:\bdry[-\s]+only\b|\bonly\s+(?:the\s+)?dry(?:\s+(?:signal|path|tone|bus|amp|chain))?\b|\b100%\s*dry\b|\b(?:completely|purely|strictly|bone|totally|all)\s+dry\b|\b(?:turn\s+off|shut\s+off|mute|kill|disable|bypass|remove|no|without)\s+(?:all\s+|any\s+|the\s+|both\s+)*(?:wet\s+(?:signals?|paths?|bus(?:es)?|effects?|fx|ambience|splits?|branches?)|time[-\s]*based\s+(?:effects?|fx|blocks?|splits?|paths?)|ambience(?:\s+bus|\s+path)?)\b|\b(?:turn\s+off|shut\s+off|mute|disable|bypass)\s+(?:the\s+|all\s+|both\s+)*(?:splits?(?:\s+blocks?|\s+paths?)?|parallel\s+(?:wet\s+)?(?:paths?|splits?|branches?)|path\s*2(?:\s+wet)?)\b|\b(?:no|without(?:\s+any)?|turn\s+off|bypass|disable)\s+(?:all\s+|both\s+|the\s+|any\s+)*(?:delay\s+(?:or|and|\/)\s+reverb|reverb\s+(?:or|and|\/)\s+delay)\b)/i

const WDW_TOPOLOGY_EXCLUSION_RE =
  /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry(?:\s*\/\s*wet)?|kill[-\s]*dry)\b/i

// [hx-locked-dry-split-e2e-v5-9g-s3]
const NEGATED_KEEP_VERB_RE =
  /(?:\b(?:no|not|never|don'?t|do\s+not|without)\s+(?:keep(?:ing)?|with|add(?:ing)?|us(?:e|ing)|enabl(?:e|ing)|engag(?:e|ing)|dial(?:ing)?|leav(?:e|ing))\b|\b(?:with|keep|use|add|leave)\s+(?:no|zero|none|neither)\b)/gi

const KEEP_ACTIVE_TIME_FX_RE =
  /\b(?:keep|with|add|use|enable|engage|dial(?:\s+in)?|leave(?:\s+on)?)\s+(?:just\s+|only\s+)?(?:a\s+|an\s+|the\s+|some\s+)?(?:(?!(?:no|not|zero|none|neither|without|off|bypass(?:ed)?|disabl(?:ed)?|mut(?:ed)?|kill(?:ed)?|remov(?:ed)?)\b)[\w'-]+\s+){0,4}(?:reverb|delay|echo|hall|plate|spring|room|chamber|slapback)\b(?!\s+(?:(?:(?:and|or)\s+(?:the\s+)?(?:reverb|delay|echo)\s+)?(?:turned\s+off|shut\s+off|off|bypassed|disabled|muted|inactive|out)\b))/i

const EXPLICIT_ENABLED_TIME_SPEC_RE =
  /\b(?:reverb|delay)\b[^\n]{0,60}\benabled(?:\s*[:=]\s*true|\s*\))/i

function stripLookupAndPresetContext(raw?: string): string {
  return String(raw ?? '')
    .split('[Active Helix Stadium Native Preset Context]')[0]
    .replace(/\[lockStructure=(?:true|false)[\s\S]*$/i, '')
    .trim()
}

/**
 * Detects explicit dry-only / wet-split-shutdown prompts while excluding W/D/W requests
 * and prompts that ask to keep an active reverb or delay (such as "dry, intimate tone ... keep a quiet room reverb").
 */
export function detectDryOnlyLockedSplitIntent(rawUserText?: string): boolean {
  const clean = stripLookupAndPresetContext(rawUserText)
  if (!clean) return false
  if (WDW_TOPOLOGY_EXCLUSION_RE.test(clean)) return false
  if (EXPLICIT_ENABLED_TIME_SPEC_RE.test(clean)) return false
  const scrubbed = clean.replace(NEGATED_KEEP_VERB_RE, ' ')
  if (KEEP_ACTIVE_TIME_FX_RE.test(scrubbed)) return false
  return DRY_ONLY_POSITIVE_RE.test(clean)
}

/**
 * Returns true for time-based ambience blocks (`delay` and `reverb`, excluding `VIC_DelayPolySustain`
 * freeze/pad and `VIC_FeedbackSim` acoustic feedback generator).
 */
export function isTimeBasedSplitBranchModel(modelId: string, blockType = 'fx'): boolean {
  const trimmed = String(modelId ?? '').trim()
  if (!trimmed) return false
  if (trimmed === 'VIC_DelayPolySustain' || trimmed === 'VIC_FeedbackSim') return false
  if (blockType === 'amp' || blockType === 'cab' || blockType === 'ir') return false
  const cat = String(getModel(trimmed)?.category ?? '').toLowerCase()
  if (cat === 'delay' || cat === 'reverb') return true
  if (cat && cat !== 'unknown') return false
  return /^(?:HD2|HX2|VIC|L6SPB)_(?:Delay|Reverb|DL4|DynPlate)/i.test(trimmed)
}

function inferNonTimeCategory(modelId: string, blockType: string): string {
  if (blockType === 'amp' || blockType === 'cab' || blockType === 'ir') return blockType
  const cat = String(getModel(modelId)?.category ?? '').toLowerCase()
  if (cat) return cat
  if (/^(?:Agoura|HD2)_Amp/i.test(modelId)) return 'amp'
  if (/CabMicIr|ImpulseResponse/i.test(modelId)) return 'cab'
  if (/(?:Tremolo|Rotary|Chorus|Flanger|Phaser|Vibrato|Vibe)/i.test(modelId)) return 'modulation'
  if (/Dist/i.test(modelId)) return 'distortion'
  if (/Comp|Gate/i.test(modelId)) return 'dynamics'
  if (/EQ/i.test(modelId)) return 'eq'
  if (/Wah|Filter/i.test(modelId)) return 'wah'
  if (/Pitch|Wham|Synth/i.test(modelId)) return 'pitch'
  return 'other'
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function userExplicitlyBypassedNonTimeBlock(
  cleanUser: string,
  flowIdx: number,
  bKey: string,
  modelId: string,
  blockType: string,
  existingWarnings: string[]
): boolean {
  const coord = `${flowIdx}:${bKey}`
  if (existingWarnings.some((w) => w.includes('Auto-bypassed inherited') && w.includes(coord))) {
    return true
  }
  if (!cleanUser) return false

  const escKey = escapeRegExp(bKey)
  if (
    escKey &&
    new RegExp(
      `(?:\\b(?:bypass(?:ed|ing)?|disabl(?:e|ed|ing)|turn\\s+off|mute|off)\\b[^.!?\\n]{0,80}\\b(?:${flowIdx}:)?${escKey}\\b|\\b(?:${flowIdx}:)?${escKey}\\b[^.!?\\n]{0,60}\\benabled\\s*[:=]\\s*false\\b)`,
      'i'
    ).test(cleanUser)
  ) {
    return true
  }

  const OFF_PREFIX =
    '(?:\\b(?:no|without|bypass(?:ed|ing)?|disabl(?:e|ed|ing)|turn\\s+off|shut\\s+off|mute|kill|remove)\\b(?:(?!(?:\\b(?:keep|enabl(?:e|ing)|engag(?:e|ing)|activat(?:e|ing)|turn(?:ing)?\\s+on|leav(?:e|ing)\\s+on|maintain(?:ing)?)\\b|[.!?;]))[^\\n]){0,140})'
  const cat = inferNonTimeCategory(modelId, blockType)

  if (modelId === 'VIC_DelayPolySustain') {
    return new RegExp(`${OFF_PREFIX}\\b(?:poly\\s*sustain|freeze)\\b`, 'i').test(cleanUser)
  }
  if (modelId === 'VIC_FeedbackSim') {
    return new RegExp(`${OFF_PREFIX}\\b(?:feedback(?:er|sim)?)\\b`, 'i').test(cleanUser)
  }
  if (cat === 'modulation') {
    return new RegExp(
      `${OFF_PREFIX}\\b(?:mod(?:ulation)?s?|trem(?:olo)?|rotary|leslie|chorus|flanger|phaser|vibrato|uni-?vibe)\\b`,
      'i'
    ).test(cleanUser)
  }
  if (cat === 'distortion') {
    return new RegExp(
      `${OFF_PREFIX}\\b(?:overdrive|distortion|fuzz|boost|scream(?:er)?|808|minotaur|drive\\s+pedals?)\\b`,
      'i'
    ).test(cleanUser)
  }
  if (cat === 'dynamics') {
    return new RegExp(`${OFF_PREFIX}\\b(?:comp(?:ressor|ression)?|autoswell|swell|gate)\\b`, 'i').test(
      cleanUser
    )
  }
  if (cat === 'eq') {
    return new RegExp(`${OFF_PREFIX}\\b(?:eq|parametric|graphic\\s+eq)\\b`, 'i').test(cleanUser)
  }
  if (cat === 'wah' || cat === 'filter') {
    return new RegExp(`${OFF_PREFIX}\\b(?:wah|fassel|cry\\s*baby|filter|autowah)\\b`, 'i').test(
      cleanUser
    )
  }
  if (cat === 'pitch' || cat === 'synth') {
    return new RegExp(`${OFF_PREFIX}\\b(?:pitch|whammy|octave|harmon(?:y|izer)|synth)\\b`, 'i').test(
      cleanUser
    )
  }

  const disp = getModel(modelId)?.displayName
  if (typeof disp === 'string' && disp.trim().length >= 4) {
    const cleanDisp = disp.replace(/[™®]/g, '').trim()
    if (new RegExp(`${OFF_PREFIX}\\b${escapeRegExp(cleanDisp)}\\b`, 'i').test(cleanUser)) {
      return true
    }
  }

  return false
}

function syncBlockEnabled(blk: HspBlock, enabled: boolean, activeSnap: number): boolean {
  const prev = blk['@enabled'] ?? { value: enabled }
  const changed = prev.value !== enabled
  const next: HspBlock['@enabled'] = { ...prev, value: enabled }
  if (Array.isArray(prev.snapshots) && activeSnap >= 0 && activeSnap < prev.snapshots.length) {
    const snaps = [...prev.snapshots]
    snaps[activeSnap] = enabled
    next.snapshots = snaps
  }
  blk['@enabled'] = next
  return changed
}

function syncParamValue(
  params: Record<string, HspParamValue>,
  key: string,
  val: number | boolean | string,
  activeSnap: number
): boolean {
  const prev = params[key]
  const changed = !prev || prev.value !== val
  const next: HspParamValue = { ...(prev ?? {}), value: val }
  if (prev && Array.isArray(prev.snapshots) && activeSnap >= 0 && activeSnap < prev.snapshots.length) {
    const snaps = [...prev.snapshots]
    snaps[activeSnap] = val
    next.snapshots = snaps
  }
  params[key] = next
  return changed
}

function syncSplitBlockState(splitBlk: HspBlock, enabled: boolean, activeSnap: number): boolean {
  let changed = syncBlockEnabled(splitBlk, enabled, activeSnap)
  const slot0 = splitBlk.slot?.[0]
  if (slot0) {
    const slotRec = slot0 as unknown as Record<string, unknown>
    if (typeof slotRec['@enabled'] === 'boolean' && slotRec['@enabled'] !== enabled) {
      slotRec['@enabled'] = enabled
      changed = true
    }
    if (slot0.params && 'enable' in slot0.params) {
      if (syncParamValue(slot0.params, 'enable', enabled, activeSnap)) {
        changed = true
      }
    }
    const normSplitModel = normalizeRoutingModelAlias(slot0.model ?? '')
    if (!enabled && normSplitModel === 'P35_AppDSPSplitAB' && slot0.params) {
      if (syncParamValue(slot0.params, 'RouteTo', 0, activeSnap)) {
        changed = true
      }
    }
  }
  const harnessRec = splitBlk.harness as
    | { params?: Record<string, HspParamValue>; [key: string]: unknown }
    | undefined
  if (harnessRec?.params && 'bypass' in harnessRec.params) {
    if (syncParamValue(harnessRec.params, 'bypass', !enabled, activeSnap)) {
      changed = true
    }
  }
  return changed
}

interface IndexedBlockRef {
  flowIdx: number
  blockKey: string
  block: HspBlock
  modelId: string
}

function isProcessingBlock(blk: HspBlock | undefined): blk is HspBlock {
  return Boolean(
    blk &&
      blk.type !== 'input' &&
      blk.type !== 'output' &&
      blk.type !== 'split' &&
      blk.type !== 'join'
  )
}

/**
 * Enforces the Locked-Structure Dry-Only Split Exception on an `HspDocument`:
 * - Inspects each `Split` block bottom-up (in-flow `Split -> Join` loops, unmerged `1-into-2` splits,
 *   and cross-flow `P35_OutputPath2*` wet bridges).
 * - If the split path contains time-based effects (`delay`/`reverb`) and zero active non-time-based effects,
 *   turns OFF those time-based effects, turns OFF the `Split` block, and silences parallel dry bleed on the branch.
 * - If the split path contains any active non-time-based effects (not explicitly bypassed by the user),
 *   keeps those non-time-based effects and the `Split` block ON.
 */
export function enforceLockedDryOnlySplitException(
  doc: HspDocument,
  opts: LockedDryOnlySplitOptions
): LockedDryOnlySplitResult {
  const emptyResult: LockedDryOnlySplitResult = {
    applied: false,
    warnings: [],
    skippedStructuralEdits: [],
    touchedSplitJoinKeys: [],
    disabledSplitKeys: [],
    keptSplitKeys: [],
    disabledTimeFxKeys: [],
    keptNonTimeFxKeys: [],
  }

  if (!opts.lockStructure || !detectDryOnlyLockedSplitIntent(opts.userText)) {
    return emptyResult
  }
  const flows = doc?.preset?.flow
  if (!Array.isArray(flows) || flows.length === 0) {
    return emptyResult
  }

  const cleanUser = stripLookupAndPresetContext(opts.userText)
  const existingWarnings = opts.existingWarnings ?? []
  const initialFlows = opts.initialDocument?.preset?.flow ?? []
  const activeSnap =
    typeof doc.preset?.params?.activesnapshot === 'number' &&
    Number.isInteger(doc.preset.params.activesnapshot)
      ? doc.preset.params.activesnapshot
      : 0

  const requestedSplitDisableCoords = new Set<string>()
  for (const rawUpd of opts.rawUpdates ?? []) {
    if (!rawUpd || typeof rawUpd !== 'object' || Array.isArray(rawUpd)) continue
    const u = rawUpd as Record<string, unknown>
    const fIdx = typeof u.flowIndex === 'number' ? u.flowIndex : 0
    const bKey = String(u.blockKey ?? '')
    if (!bKey) continue
    const pObj =
      u.params && typeof u.params === 'object' && !Array.isArray(u.params)
        ? (u.params as Record<string, unknown>)
        : undefined
    const wantsOff =
      u.enabled === false ||
      pObj?.enabled === false ||
      pObj?.Enabled === false ||
      pObj?.['@enabled'] === false ||
      pObj?.enable === false
    if (wantsOff) {
      requestedSplitDisableCoords.add(`${fIdx}:${bKey}`)
    }
  }

  let applied = false
  const warnings: string[] = []
  const skippedStructuralEdits: string[] = []
  const touchedSet = new Set<string>()
  const disabledSplits: string[] = []
  const keptSplits: string[] = []
  const disabledTimeFx = new Set<string>()
  const keptNonTimeFx = new Set<string>()

  const partitionAndProtectBranch = (
    refs: IndexedBlockRef[]
  ): { timeRefs: IndexedBlockRef[]; activeNonTimeRefs: IndexedBlockRef[] } => {
    const timeRefs: IndexedBlockRef[] = []
    const activeNonTimeRefs: IndexedBlockRef[] = []

    for (const ref of refs) {
      if (isTimeBasedSplitBranchModel(ref.modelId, ref.block.type)) {
        timeRefs.push(ref)
        continue
      }
      const initBlk = initialFlows[ref.flowIdx]?.[ref.blockKey]
      const wasInitiallyOn = initBlk ? initBlk['@enabled']?.value !== false : false
      const isNowOn = ref.block['@enabled']?.value !== false
      const explicitlyBypassed = userExplicitlyBypassedNonTimeBlock(
        cleanUser,
        ref.flowIdx,
        ref.blockKey,
        ref.modelId,
        ref.block.type,
        existingWarnings
      )

      if (isNowOn) {
        activeNonTimeRefs.push(ref)
        keptNonTimeFx.add(`${ref.flowIdx}:${ref.blockKey}`)
      } else if (wasInitiallyOn && !explicitlyBypassed) {
        if (syncBlockEnabled(ref.block, true, activeSnap)) {
          applied = true
        }
        activeNonTimeRefs.push(ref)
        keptNonTimeFx.add(`${ref.flowIdx}:${ref.blockKey}`)
      }
    }

    return { timeRefs, activeNonTimeRefs }
  }

  const disableTimeRefs = (timeRefs: IndexedBlockRef[]) => {
    for (const tr of timeRefs) {
      if (syncBlockEnabled(tr.block, false, activeSnap)) {
        applied = true
      }
      disabledTimeFx.add(`${tr.flowIdx}:${tr.blockKey}`)
    }
  }

  // Evaluate flows bottom-up (Flow 1 inner splits before Flow 0 cross-flow bridge splits)
  for (let fIdx = flows.length - 1; fIdx >= 0; fIdx--) {
    const fl = flows[fIdx]
    if (!fl || typeof fl !== 'object') continue
    const entries = Object.entries(fl)

    const splitsAsc = entries
      .filter(([, b]) => b && b.type === 'split')
      .sort(([kA, a], [kB, b]) => a.position - b.position || kA.localeCompare(kB))
    const joinsAsc = entries
      .filter(([, b]) => b && b.type === 'join')
      .sort(([kA, a], [kB, b]) => a.position - b.position || kA.localeCompare(kB))

    const splitSpecs = splitsAsc.map(([sKey, sBlk], idx) => {
      const nextSplitPos = idx + 1 < splitsAsc.length ? splitsAsc[idx + 1][1].position : 99
      const closingJoinEntry = joinsAsc.find(
        ([, jBlk]) => jBlk.position > sBlk.position && jBlk.position < nextSplitPos
      )
      return {
        sKey,
        sBlk,
        closingJoinKey: closingJoinEntry?.[0],
        closingJoinBlk: closingJoinEntry?.[1],
      }
    })

    for (let sIdx = splitSpecs.length - 1; sIdx >= 0; sIdx--) {
      const { sKey, sBlk, closingJoinKey, closingJoinBlk } = splitSpecs[sIdx]
      const splitCoord = `${fIdx}:${sKey}`
      const splitModel = sBlk.slot?.[0]?.model ?? 'P35_AppDSPSplitY'

      // ── Case I: Closed In-Flow Split -> Join Loop ──
      if (closingJoinBlk && closingJoinKey) {
        const joinCoord = `${fIdx}:${closingJoinKey}`
        const branchBRefs: IndexedBlockRef[] = entries
          .filter(
            ([, b]) =>
              isProcessingBlock(b) &&
              b.path === 1 &&
              b.position >= sBlk.position &&
              b.position <= closingJoinBlk.position
          )
          .map(([blockKey, block]) => ({
            flowIdx: fIdx,
            blockKey,
            block,
            modelId: block.slot?.[0]?.model ?? '',
          }))

        const branchARefs: IndexedBlockRef[] = entries
          .filter(
            ([, b]) =>
              isProcessingBlock(b) &&
              b.path === 0 &&
              b.position > sBlk.position &&
              b.position < closingJoinBlk.position
          )
          .map(([blockKey, block]) => ({
            flowIdx: fIdx,
            blockKey,
            block,
            modelId: block.slot?.[0]?.model ?? '',
          }))

        const partB = partitionAndProtectBranch(branchBRefs)
        const partA =
          branchBRefs.length === 0
            ? partitionAndProtectBranch(branchARefs)
            : {
                timeRefs: branchARefs.filter((r) => isTimeBasedSplitBranchModel(r.modelId, r.block.type)),
                activeNonTimeRefs: branchARefs.filter(
                  (r) => !isTimeBasedSplitBranchModel(r.modelId, r.block.type) && r.block['@enabled']?.value !== false
                ),
              }

        disableTimeRefs(partB.timeRefs)
        if (partA.activeNonTimeRefs.length === 0 && partA.timeRefs.length > 0) {
          disableTimeRefs(partA.timeRefs)
        }

        const hasActiveNonTimeOnSplitBranch =
          partB.activeNonTimeRefs.length > 0 ||
          (branchBRefs.length === 0 && partA.activeNonTimeRefs.length > 0)
        const hasTimeBasedOnSplitBranch =
          partB.timeRefs.length > 0 || (partA.activeNonTimeRefs.length === 0 && partA.timeRefs.length > 0)

        if (hasActiveNonTimeOnSplitBranch) {
          const initSplit = initialFlows[fIdx]?.[sKey]
          const shouldForceSplitOn =
            requestedSplitDisableCoords.has(splitCoord) ||
            (initSplit ? initSplit['@enabled']?.value !== false : true)
          if (shouldForceSplitOn && syncSplitBlockState(sBlk, true, activeSnap)) {
            applied = true
          }
          keptSplits.push(splitCoord)
          touchedSet.add(splitCoord)
          const keptLabels = [...partB.activeNonTimeRefs, ...(branchBRefs.length === 0 ? partA.activeNonTimeRefs : [])]
            .map((r) => `${r.flowIdx}:${r.blockKey} (${r.modelId})`)
            .join(', ')
          if (requestedSplitDisableCoords.has(splitCoord)) {
            skippedStructuralEdits.push(
              `Kept Split ${splitCoord} (${splitModel}) ON because non-time-based block(s) remain active on the split path: ${keptLabels}`
            )
          }
          warnings.push(
            `Kept Split ${splitCoord} (${splitModel}) and non-time-based split-path block(s) [${keptLabels}] ON during locked dry-only edit.`
          )
        } else if (hasTimeBasedOnSplitBranch) {
          if (syncSplitBlockState(sBlk, false, activeSnap)) {
            applied = true
          }
          if (closingJoinBlk.slot?.[0]?.params) {
            const jp = closingJoinBlk.slot[0].params
            if (syncParamValue(jp, 'B Level', -60, activeSnap)) {
              applied = true
            }
            const curMasterLvl = typeof jp.Level?.value === 'number' ? jp.Level.value : 0
            if (curMasterLvl > 0 && syncParamValue(jp, 'Level', 0, activeSnap)) {
              applied = true
            }
            const curALvl = typeof jp['A Level']?.value === 'number' ? jp['A Level'].value : 0
            if (curALvl <= -50 && syncParamValue(jp, 'A Level', 0, activeSnap)) {
              applied = true
            }
          }
          applied = true
          disabledSplits.push(splitCoord)
          touchedSet.add(splitCoord)
          touchedSet.add(joinCoord)
          const offLabels = [...partB.timeRefs, ...(partA.activeNonTimeRefs.length === 0 ? partA.timeRefs : [])]
            .map((r) => `${r.flowIdx}:${r.blockKey} (${r.modelId})`)
            .join(', ')
          warnings.push(
            `Dry-only locked split exception: turned off Split ${splitCoord} (${splitModel}), silenced Merge Branch B on ${joinCoord}, and bypassed time-based FX [${offLabels}].`
          )
        }
        continue
      }

      // ── Case II: Unjoined Split (Cross-Flow Bridge or Single-Flow 1-into-2 Dual Output) ──
      const outP0Entry = entries.find(([, b]) => b && b.type === 'output' && b.path === 0)
      const outP1Entry = entries.find(([, b]) => b && b.type === 'output' && b.path === 1)
      const outP0Model = normalizeRoutingModelAlias(outP0Entry?.[1]?.slot?.[0]?.model ?? '')
      const outP1Model = normalizeRoutingModelAlias(outP1Entry?.[1]?.slot?.[0]?.model ?? '')

      const f1 = flows[1]
      const f1Inputs = f1 ? Object.values(f1).filter((b) => b && b.type === 'input') : []
      const f1ReadsBridge =
        fIdx === 0 &&
        Boolean(f1) &&
        (f1Inputs.length === 0 ||
          f1Inputs.some((inp) => {
            const m = normalizeRoutingModelAlias(inp.slot?.[0]?.model ?? '')
            return m === 'C63_InputNone' || m === 'P35_InputNone'
          }))

      const p1BridgesToFlow1 = f1ReadsBridge && outP1Model.startsWith('P35_OutputPath2')
      const p0HasDryHostOut = outP0Model === 'C63_OutputHost'

      if (p1BridgesToFlow1 && p0HasDryHostOut && f1) {
        const localP1Refs: IndexedBlockRef[] = entries
          .filter(([, b]) => isProcessingBlock(b) && b.path === 1 && b.position >= sBlk.position)
          .map(([blockKey, block]) => ({
            flowIdx: 0,
            blockKey,
            block,
            modelId: block.slot?.[0]?.model ?? '',
          }))
        const flow1Refs: IndexedBlockRef[] = Object.entries(f1)
          .filter(([, b]) => isProcessingBlock(b))
          .map(([blockKey, block]) => ({
            flowIdx: 1,
            blockKey,
            block,
            modelId: block.slot?.[0]?.model ?? '',
          }))

        const combinedBridgeRefs = [...localP1Refs, ...flow1Refs]
        const partBridge = partitionAndProtectBranch(combinedBridgeRefs)
        disableTimeRefs(partBridge.timeRefs)

        if (partBridge.activeNonTimeRefs.length > 0) {
          const initSplit = initialFlows[0]?.[sKey]
          const shouldForceSplitOn =
            requestedSplitDisableCoords.has(splitCoord) ||
            (initSplit ? initSplit['@enabled']?.value !== false : true)
          if (shouldForceSplitOn && syncSplitBlockState(sBlk, true, activeSnap)) {
            applied = true
          }
          keptSplits.push(splitCoord)
          touchedSet.add(splitCoord)
          const keptLabels = partBridge.activeNonTimeRefs
            .map((r) => `${r.flowIdx}:${r.blockKey} (${r.modelId})`)
            .join(', ')
          if (requestedSplitDisableCoords.has(splitCoord)) {
            skippedStructuralEdits.push(
              `Kept Split ${splitCoord} (${splitModel}) ON because non-time-based block(s) remain active on bridged Path 2: ${keptLabels}`
            )
          }
          warnings.push(
            `Kept Split ${splitCoord} (${splitModel}) and active non-time-based Path 2 block(s) [${keptLabels}] ON during locked dry-only edit.`
          )
        } else if (partBridge.timeRefs.length > 0) {
          if (syncSplitBlockState(sBlk, false, activeSnap)) {
            applied = true
          }
          if (outP1Entry?.[1]?.slot?.[0]?.params) {
            if (syncParamValue(outP1Entry[1].slot[0].params, 'gain', -60, activeSnap)) {
              applied = true
            }
          }
          applied = true
          disabledSplits.push(splitCoord)
          touchedSet.add(splitCoord)
          const offLabels = partBridge.timeRefs
            .map((r) => `${r.flowIdx}:${r.blockKey} (${r.modelId})`)
            .join(', ')
          warnings.push(
            `Dry-only locked split exception: turned off cross-flow Split ${splitCoord} (${splitModel}), muted bridge send 0:${outP1Entry?.[0]} (${outP1Model}) to -60 dB, and bypassed time-based FX [${offLabels}].`
          )
        }
        continue
      }

      // Single-flow unmerged 1-into-2 split (Path A Host Output + Path B Host Output, no Join)
      if (outP1Entry && outP1Model === 'C63_OutputHost' && p0HasDryHostOut) {
        const branchBRefs: IndexedBlockRef[] = entries
          .filter(([, b]) => isProcessingBlock(b) && b.path === 1 && b.position >= sBlk.position)
          .map(([blockKey, block]) => ({
            flowIdx: fIdx,
            blockKey,
            block,
            modelId: block.slot?.[0]?.model ?? '',
          }))
        const branchARefs: IndexedBlockRef[] = entries
          .filter(([, b]) => isProcessingBlock(b) && b.path === 0 && b.position > sBlk.position)
          .map(([blockKey, block]) => ({
            flowIdx: fIdx,
            blockKey,
            block,
            modelId: block.slot?.[0]?.model ?? '',
          }))

        const partB = partitionAndProtectBranch(branchBRefs)
        const partA =
          fIdx === 1
            ? partitionAndProtectBranch(branchARefs)
            : {
                timeRefs: [] as IndexedBlockRef[],
                activeNonTimeRefs: branchARefs.filter(
                  (r) => !isTimeBasedSplitBranchModel(r.modelId, r.block.type) && r.block['@enabled']?.value !== false
                ),
              }

        disableTimeRefs(partB.timeRefs)
        if (fIdx === 1 && partA.activeNonTimeRefs.length === 0 && partA.timeRefs.length > 0) {
          disableTimeRefs(partA.timeRefs)
        }

        const hasActiveNonTime =
          partB.activeNonTimeRefs.length > 0 || (fIdx === 1 && partA.activeNonTimeRefs.length > 0)
        const hasTimeBased =
          partB.timeRefs.length > 0 || (fIdx === 1 && partA.activeNonTimeRefs.length === 0 && partA.timeRefs.length > 0)

        if (hasActiveNonTime) {
          const initSplit = initialFlows[fIdx]?.[sKey]
          const shouldForceSplitOn =
            requestedSplitDisableCoords.has(splitCoord) ||
            (initSplit ? initSplit['@enabled']?.value !== false : true)
          if (shouldForceSplitOn && syncSplitBlockState(sBlk, true, activeSnap)) {
            applied = true
          }
          keptSplits.push(splitCoord)
          touchedSet.add(splitCoord)
          const keptLabels = [...partB.activeNonTimeRefs, ...(fIdx === 1 ? partA.activeNonTimeRefs : [])]
            .map((r) => `${r.flowIdx}:${r.blockKey} (${r.modelId})`)
            .join(', ')
          if (requestedSplitDisableCoords.has(splitCoord)) {
            skippedStructuralEdits.push(
              `Kept Split ${splitCoord} (${splitModel}) ON because non-time-based block(s) remain active on the split branch: ${keptLabels}`
            )
          }
          warnings.push(
            `Kept Split ${splitCoord} (${splitModel}) and non-time-based split-branch block(s) [${keptLabels}] ON during locked dry-only edit.`
          )
        } else if (hasTimeBased) {
          if (syncSplitBlockState(sBlk, false, activeSnap)) {
            applied = true
          }
          if (outP1Entry[1].slot?.[0]?.params) {
            if (syncParamValue(outP1Entry[1].slot[0].params, 'gain', -60, activeSnap)) {
              applied = true
            }
          }
          applied = true
          disabledSplits.push(splitCoord)
          touchedSet.add(splitCoord)
          const offLabels = [...partB.timeRefs, ...(fIdx === 1 ? partA.timeRefs : [])]
            .map((r) => `${r.flowIdx}:${r.blockKey} (${r.modelId})`)
            .join(', ')
          warnings.push(
            `Dry-only locked split exception: turned off unmerged Split ${splitCoord} (${splitModel}), muted Path B output ${fIdx}:${outP1Entry[0]} to -60 dB, and bypassed time-based FX [${offLabels}].`
          )
        }
      }
    }
  }

  return {
    applied,
    warnings,
    skippedStructuralEdits,
    touchedSplitJoinKeys: Array.from(touchedSet),
    disabledSplitKeys: disabledSplits,
    keptSplitKeys: keptSplits,
    disabledTimeFxKeys: Array.from(disabledTimeFx),
    keptNonTimeFxKeys: Array.from(keptNonTimeFx),
  }
}
