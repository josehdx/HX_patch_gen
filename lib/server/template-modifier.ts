// [hx-decompose-v5-9j-s2]
import {
  areChannelSiblingModels,
  isAmpCloneModelId,
  isLegacyPre350CabModelId,
  isRightSlotNoCabSpecifier,
  resolveLegacyPre350CabModel,
  classifyAmpGainTopology,
  isUnsupportedHardwareLoopOrLooperModel,
  userExplicitlyRequestsDelayOscillation,
  getSafeDelayFeedbackCeiling,
  userRequestsPhaseInvertedRecipe,
  isBassAmpModel,
  isBassCabModel,
  isFreeRunningOscillatorModel,
  isInternalNonSelectableModel,
  isModelRestrictedInIntroLicense,
  isStrippedAmpPreampModel,
  resolveComplementaryCabMicIndex,
  resolveFullAmpHeadForPreamp,
  resolveMatchingDefaultCabForAmp,
  userExplicitlyRequestsDroneGenerator,
  userExplicitlyRequestsIrBlock,
  userExplicitlyRequestsPreampBlock,
  userMentionsIntroLicense,
  getDefaultVersion,
  getModel,
  getWhammyPitchSpec,
  HelixModelCategory,
  isHzFrequencyParam,
  isKnownMonoCollapseFxModel,
  isNormalizedHzUnitMistake,
  isNormalizedLevelNegativeDbMistake,
  isModelAllowedForVersion,
  isStereoEffectModel,
  normalizeRoutingModelAlias,
  parseHelixNoteSyncValue,
  reconcileTimeEffectParams,
  reconcileWhammyPitchParams,
  resolveChannelSiblingModel,
  userRequestsSymmetricWhammyBar,
  userRequestsWdwTopology,
  userRequestsWhammyDryStart,
  validateAndClampParams,
} from './helix-catalog'
import { matchArtistRigSeed } from './artist-rig-seeds'
import { applyOemAmpSwitchGuards } from './oem-amp-guards'
import {
  type HspBlock,
  HspDocument,
  type HspParamValue,
  serializeHspDocument,
  validateHspDocument,
} from './helix-schema'
import {
  sanitizeHspFilename,
  buildPresetInfoMetadata,
  computePresetFocusCursor,
} from './hsp-encoder'
import {
  DecodedPresetSummary,
  decodeHspString,
} from './hsp-decoder'
import {
  enforceAcousticSimOnPresetDocument,
  getActiveAcousticAuditContext,
} from './acoustic-sim-guard'
import { enforceStereoIntegrityOnPresetDocument } from './stereo-doc-guard'
import {
  detectDryOnlyLockedSplitIntent,
  enforceLockedDryOnlySplitException,
} from './locked-dry-split-guard'
import { stripPresetContext } from './rig-search-compress'
import {
  userRequestsEbowFeedback,
  userExplicitlyRequestsPolySustainOn,
  userExplicitlyRequestsFeedbackerOn,
} from './flow-readiness-guards'
import {
  buildPerformanceUsageNotes,
  formatBlockSlotsForLocal,
  resolveVerifiedModelMatches,
  buildLockedTopologyRefusal,
  parseLenientJsonArray,
  userRequestsExplicitJoinPan,
  userRequestsExplicitJoinMasterLevel,
  normalizeUnrequestedJoinMasterLevel,
  sanitizeUnrequestedJoinHardPan,
} from './split-wdw-compilers'
import type { HspResult, ModifyHelixTemplateOptions } from './ai-tools'

export interface ExplicitWetAndDelayIntent {
  leftSync?: number
  rightSync?: number
  singleSync?: number
  headroomDb?: number
  trails?: boolean
  wetLevelDb?: number
  bypassAllModulation: boolean
}

const SUBDIV_TOKEN_SRC =
  '(?:1\/(?:1|2|4|8|16|32|64)(?:[dDtT]|\.)?|(?:dotted[\s-]*)?(?:whole|half|quarter|eighth|8th|sixteenth|16th|thirty[\s-]*second|32nd)(?:[\s-]*notes?)?(?:[\s-]*triplets?)?)'

export function parseExplicitWetAndDelayIntent(userText: string): ExplicitWetAndDelayIntent {
  const clean = stripPresetContext(userText || '')
  const out: ExplicitWetAndDelayIntent = {
    bypassAllModulation:
      /\b(?:bypass|turn\s+off|switch\s+off|disable|mute)\s+(?:all|both)\s+(?:the\s+)?modulation(?:\s+effects|\s+blocks)?\b/i.test(
        clean
      ),
  }
  if (!clean) return out

  const leftBeforeRe = new RegExp(
    `\\b(${SUBDIV_TOKEN_SRC})\\s*(?:notes?\\s+)?(?:repeats?\\s+)?(?:on\\s+(?:the\\s+)?|for\\s+(?:the\\s+)?)?left\\b`,
    'i'
  )
  const leftAfterRe = new RegExp(
    `\\bleft(?:\\s+(?:channel|side|delay|tap))?\\s*(?:at|to|synced\\s+to|=|:)?\\s*(${SUBDIV_TOKEN_SRC})\\b`,
    'i'
  )
  const rightBeforeRe = new RegExp(
    `\\b(${SUBDIV_TOKEN_SRC})\\s*(?:notes?\\s+)?(?:repeats?\\s+)?(?:on\\s+(?:the\\s+)?|for\\s+(?:the\\s+)?)?right\\b`,
    'i'
  )
  const rightAfterRe = new RegExp(
    `\\bright(?:\\s+(?:channel|side|delay|tap))?\\s*(?:at|to|synced\\s+to|=|:)?\\s*(${SUBDIV_TOKEN_SRC})\\b`,
    'i'
  )

  const leftMatch = leftBeforeRe.exec(clean) ?? leftAfterRe.exec(clean)
  if (leftMatch?.[1]) {
    const parsedL = parseHelixNoteSyncValue(leftMatch[1])
    if (parsedL !== undefined) out.leftSync = parsedL
  }

  const rightMatch = rightBeforeRe.exec(clean) ?? rightAfterRe.exec(clean)
  if (rightMatch?.[1]) {
    const parsedR = parseHelixNoteSyncValue(rightMatch[1])
    if (parsedR !== undefined) out.rightSync = parsedR
  }

  if (out.leftSync === undefined && out.rightSync === undefined && /\b(?:delay|echo)\b/i.test(clean)) {
    const delayClauseSubRe = new RegExp(
      `\\b(?:delay|echo)[^.\n]{0,55}?\\b(${SUBDIV_TOKEN_SRC})\\b`,
      'i'
    )
    const singleM = delayClauseSubRe.exec(clean)
    if (singleM?.[1]) {
      const parsedS = parseHelixNoteSyncValue(singleM[1])
      if (parsedS !== undefined) out.singleSync = parsedS
    }
  }

  const hrBefore = /([+-]?\d+(?:\.\d+)?)\s*db\s+headroom\b/i.exec(clean)
  const hrAfter = /\bheadroom\s*(?:of|at|to|=|:)?\s*([+-]?\d+(?:\.\d+)?)\s*(?:db)?\b/i.exec(clean)
  const hrRaw = hrBefore?.[1] ?? hrAfter?.[1]
  if (hrRaw !== undefined) {
    const n = Number(hrRaw)
    if (Number.isFinite(n)) {
      out.headroomDb = Math.min(12, Math.max(-12, Number(n.toFixed(2))))
    }
  } else if (/\b(?:clean\s+)?unity\s+headroom\b/i.test(clean)) {
    out.headroomDb = 0
  }

  if (/\btrails?\s*(?:on|enabled|active|true)\b|\bwith\s+trails?\b/i.test(clean)) {
    out.trails = true
  } else if (/\btrails?\s*(?:off|disabled|false)\b|\bno\s+trails?\b/i.test(clean)) {
    out.trails = false
  }

  const wetLvlMatch =
    /(?:100%\s*wet|kill[-\s]*dry|output\s+levels?|their\s+(?:output\s+)?levels?|wet\s+(?:buses|levels?)|(?:delay|reverb)\s+and\s+(?:stereo\s+|hall\s+)?(?:delay|reverb))[^.\n]{0,75}?(?:at|around|down\s+to|back\s+to|to|=)\s*(-?\d+(?:\.\d+)?)\s*db\b/i.exec(
      clean
    )
  if (wetLvlMatch?.[1] !== undefined) {
    const lvl = Number(wetLvlMatch[1])
    if (Number.isFinite(lvl) && lvl >= -60 && lvl <= 6) {
      out.wetLevelDb = Number(lvl.toFixed(2))
    }
  }

  return out
}

export function userExplicitlyTargetsFlow0DryBlock(
  userText: string,
  blockKey: string,
  category: HelixModelCategory | undefined,
  modelId: string | undefined
): boolean {
  const clean = stripPresetContext(userText || '')
  if (!clean) return false
  const escapedKey = blockKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  if (escapedKey && new RegExp(`\\b(?:0:)?${escapedKey}\\b`, 'i').test(clean)) {
    return true
  }
  if (modelId && clean.toLowerCase().includes(modelId.toLowerCase())) {
    return true
  }
  switch (category) {
    case 'wah':
      return /\b(wah|fassel|cry\s*baby|chrome|weeper|throaty|vetta)\b/i.test(clean)
    case 'distortion':
      return /\b(scream(?:er)?|808|ts808|ts9|overdrive|distortion|fuzz|boost|rat|klon|minotaur|drive\s+pedal)\b/i.test(
        clean
      )
    case 'amp':
      return /\b(swap\s+(?:the\s+)?amp|change\s+(?:the\s+)?amp|replace\s+(?:the\s+)?amp|agoura|plexi|jcm|2203|rectif|mesa|fender|vox|dumble|gsg|chvol|master\s+vol|amp\s+(?:drive|gain|bass|mid|treble|presence|level))\b/i.test(
        clean
      )
    case 'cab':
      return /\b(dual\s+cab|swap\s+(?:the\s+)?cab|change\s+(?:the\s+)?cab|greenback|v30|mics?\b|sm57|r121|md421|haas)\b/i.test(
        clean
      )
    case 'eq':
      return /\b(eq\b|equalizer|parametric)\b/i.test(clean)
    case 'pitch':
      return /\b(whammy|wham|polywham|whammono|pitch|detun|downtun|octave|capo)\b/i.test(clean)
    case 'dynamics':
      return /\b(compressor|comp\b|noise\s*gate|limiter)\b/i.test(clean)
    default:
      return false
  }
}

export interface DuplicateCategoryGroup {
  category: HelixModelCategory
  blocks: Array<{
    flowIndex: number
    blockKey: string
    modelId: string
    enabled: boolean
  }>
}

const DUPLICATE_CATEGORY_KEYWORDS: Partial<Record<HelixModelCategory, string[]>> = {
  pitch: [
    'whammy',
    'wham',
    'pitch',
    'octav',
    'shifter',
    'harmon',
    'detun',
    'downtun',
    'drop d',
    'drop c',
    'drop b',
    'drop a',
    'drop tuning',
    'tuning',
    'tune down',
    'tune up',
    'half step',
    'whole step',
    'semitone',
    'capo',
  ],
  delay: ['delay', 'echo', 'slapback'],
  reverb: ['reverb', 'verb', 'spring', 'hall', 'plate'],
  distortion: ['distortion', 'overdrive', 'drive', 'fuzz', 'boost', 'screamer', 'od'],
  modulation: ['chorus', 'tremolo', 'rotary', 'phaser', 'flanger', 'vibe', 'modulation'],
  wah: ['wah'],
  eq: ['eq', 'equalizer'],
  dynamics: ['compressor', 'comp', 'gate', 'limiter'],
  amp: ['amp', 'amplifier'],
  cab: ['cab', 'cabinet', 'speaker'],
}

/**
 * Scans processing blocks across all flows and returns FX/amp/cab categories
 * that appear 2 or more times in the active preset.
 */
const DUPLICATE_CATEGORY_PRIORITY: Record<HelixModelCategory, number> = {
  pitch: 0,
  amp: 1,
  cab: 2,
  distortion: 3,
  wah: 4,
  dynamics: 5,
  eq: 6,
  filter: 7,
  synth: 8,
  modulation: 9,
  delay: 10,
  reverb: 11,
  routing: 12,
  other: 13,
}

export function findDuplicateCategoryGroups(
  summary: DecodedPresetSummary
): DuplicateCategoryGroup[] {
  const byCategory = new Map<
    HelixModelCategory,
    DuplicateCategoryGroup['blocks']
  >()

  for (const flow of summary.flows) {
    for (const b of flow.blocks) {
      if (b.type === 'input' || b.type === 'output' || b.type === 'split' || b.type === 'join') {
        continue
      }
      const primary = b.slots[0]
      if (!primary) continue
      if (primary.modelId === 'VIC_DelayPolySustain' || primary.modelId === 'VIC_FeedbackSim') continue
      const cat = primary.category as HelixModelCategory
      if (!cat || cat === 'other' || (cat as string) === 'routing') continue
      const list = byCategory.get(cat) ?? []
      list.push({
        flowIndex: flow.flowIndex,
        blockKey: b.blockKey,
        modelId: primary.modelId,
        enabled: b.enabled,
      })
      byCategory.set(cat, list)
    }
  }

  const groups: DuplicateCategoryGroup[] = []
  for (const [category, blocks] of byCategory.entries()) {
    if (blocks.length >= 2) {
      groups.push({ category, blocks })
    }
  }
  groups.sort(
    (a, b) =>
      (DUPLICATE_CATEGORY_PRIORITY[a.category] ?? 99) -
      (DUPLICATE_CATEGORY_PRIORITY[b.category] ?? 99)
  )
  return groups
}

/**
 * Strips appended `[Active Helix Stadium Native Preset Context]` metadata from a user message
 * so intent analysis inspects only what the user actually typed.
 */
export function getLatestUserMessage(messages: Array<{ role: string; content: string }>): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === 'user') {
      return stripPresetContext(messages[i].content)
    }
  }
  return ''
}

const DISABLE_CLAUSE_RE =
  /\b(disable|disabled|bypass|bypassed|turn\s+off|turned\s+off|switch\s+off|shut\s+off|mute|muted|keep\s+off|kept\s+off|leave\s+off|stay\s+off|deactivate|deactivated|remove)\b/i

const ENABLE_CLAUSE_RE =
  /\b(enable|enabled|activate|activated|turn\s+on|turned\s+on|switch\s+on|engage|engaged|use|using|dial\s+in)\b/i

/**
 * Determines whether the user's message (or multi-turn conversation) targets a specific sibling
 * in a duplicate category group, separates explicit disable targets from active targets,
 * resolves ordinal replies ("the second one") after clarification questions, or flags ambiguity.
 */
export function analyzeDuplicateTargetIntent(
  userOrMessages: string | Array<{ role: 'user' | 'assistant'; content: string }>,
  group: DuplicateCategoryGroup
): {
  status: 'none' | 'explicit' | 'all' | 'ambiguous'
  matchedBlockKeys: string[]
  explicitDisableKeys: string[]
} {
  const isMsgArray = Array.isArray(userOrMessages)
  const userText = isMsgArray
    ? getLatestUserMessage(userOrMessages)
    : stripPresetContext(userOrMessages)
  const lower = userText.toLowerCase()

  const keywords = DUPLICATE_CATEGORY_KEYWORDS[group.category] ?? []
  const mentionsCategory = keywords.some((kw) => lower.includes(kw))

  if (
    /\b(both|all|each)\b/.test(lower) &&
    !/\b(except|but\s+not)\b/.test(lower) &&
    mentionsCategory
  ) {
    return {
      status: 'all',
      matchedBlockKeys: group.blocks.map((b) => `${b.flowIndex}:${b.blockKey}`),
      explicitDisableKeys: [],
    }
  }

  // Build distinguishing token metadata for each sibling in the duplicate group
  const blockTokens = group.blocks.map((b) => ({
    key: `${b.flowIndex}:${b.blockKey}`,
    blockKeyLower: b.blockKey.toLowerCase(),
    modelLower: b.modelId.toLowerCase(),
    modelCompact: b.modelId.toLowerCase().replace(/[^a-z0-9]/g, ''),
    parts: b.modelId
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(
        (p) =>
          p.length >= 3 &&
          !['hd2', 'hx2', 'vic', 'l6spb', 'pitch', 'delay', 'reverb', 'dist'].includes(p)
      ),
  }))

  const suffixCandidates = ['mono', 'poly', 'polyphonic', 'stereo', 'dual']

  const findBlockMatchPosition = (
    clauseLower: string,
    clauseCompact: string,
    clauseTokens: string[],
    bt: (typeof blockTokens)[number]
  ): number => {
    const keyMatch = new RegExp(`\\b${bt.blockKeyLower}\\b`).exec(clauseLower)
    if (keyMatch) return keyMatch.index

    const modelIdx = clauseLower.indexOf(bt.modelLower)
    if (modelIdx >= 0) return modelIdx
    if (clauseCompact.includes(bt.modelCompact)) return 0

    const siblingParts = new Set(
      blockTokens.filter((other) => other.key !== bt.key).flatMap((other) => other.parts)
    )
    const uniqueParts = bt.parts.filter((p) => !siblingParts.has(p))
    for (const p of uniqueParts) {
      if (clauseTokens.includes(p)) {
        const idx = clauseLower.indexOf(p)
        return idx >= 0 ? idx : 0
      }
      if (p.length >= 4 && clauseCompact.includes(p)) {
        const idx = clauseLower.indexOf(p)
        return idx >= 0 ? idx : 0
      }
    }

    for (const suf of suffixCandidates) {
      if (
        bt.modelLower.includes(suf) &&
        !blockTokens.some((other) => other.key !== bt.key && other.modelLower.includes(suf)) &&
        (clauseTokens.includes(suf) || clauseCompact.includes(suf))
      ) {
        const idx = clauseLower.indexOf(suf)
        return idx >= 0 ? idx : 0
      }
    }

    return -1
  }

  const matched = new Set<string>()
  const explicitDisabled = new Set<string>()

  const clauses = userText
    .split(/[,;.\n]+|\b(?:and|but|while|then|instead)\b/i)
    .map((c) => c.trim())
    .filter(Boolean)

  for (const clause of clauses) {
    const clauseLower = clause.toLowerCase()
    const clauseCompact = clauseLower.replace(/[^a-z0-9]/g, '')
    const clauseTokens = clauseLower.split(/[^a-z0-9]+/).filter(Boolean)

    const clauseMatches: Array<{ key: string; pos: number }> = []
    for (const bt of blockTokens) {
      const pos = findBlockMatchPosition(clauseLower, clauseCompact, clauseTokens, bt)
      if (pos >= 0) {
        clauseMatches.push({ key: bt.key, pos })
      }
    }
    if (clauseMatches.length === 0) continue

    const hasDisable =
      DISABLE_CLAUSE_RE.test(clauseLower) ||
      /\b(?:keep|leave|stay|set)\s+[a-z0-9_\s]{1,28}\s+off\b/i.test(clauseLower)
    const hasEnable = ENABLE_CLAUSE_RE.test(clauseLower)

    if (hasDisable && !hasEnable) {
      for (const m of clauseMatches) explicitDisabled.add(m.key)
    } else if (hasDisable && hasEnable && clauseMatches.length >= 2) {
      // Disambiguate per block using local prefix/suffix window inside a single combined clause
      for (const m of clauseMatches) {
        const prefix = clauseLower.slice(Math.max(0, m.pos - 30), m.pos)
        const afterSlice = clauseLower.slice(m.pos, m.pos + 36)
        const disMatches = [...prefix.matchAll(new RegExp(DISABLE_CLAUSE_RE.source, 'gi'))]
        const enMatches = [...prefix.matchAll(new RegExp(ENABLE_CLAUSE_RE.source, 'gi'))]
        const lastDis = disMatches.length > 0 ? (disMatches[disMatches.length - 1].index ?? -1) : -1
        const lastEn = enMatches.length > 0 ? (enMatches[enMatches.length - 1].index ?? -1) : -1
        const trailingOff = /^\S+\s+(?:is\s+|stays?\s+|kept\s+)?(?:off|disabled|bypassed)\b/i.test(
          afterSlice
        )
        if (trailingOff || (lastDis >= 0 && lastDis > lastEn)) {
          explicitDisabled.add(m.key)
        } else {
          matched.add(m.key)
        }
      }
    } else {
      for (const m of clauseMatches) matched.add(m.key)
    }
  }

  for (const k of matched) {
    explicitDisabled.delete(k)
  }

  if (matched.size > 0 && matched.size < group.blocks.length) {
    return {
      status: 'explicit',
      matchedBlockKeys: [...matched],
      explicitDisableKeys: [...explicitDisabled],
    }
  }
  if (matched.size === group.blocks.length) {
    return {
      status: 'all',
      matchedBlockKeys: [...matched],
      explicitDisableKeys: [],
    }
  }
  if (matched.size === 0 && explicitDisabled.size > 0) {
    return {
      status: 'explicit',
      matchedBlockKeys: [],
      explicitDisableKeys: [...explicitDisabled],
    }
  }

  // Multi-turn follow-up resolution ("Option A", "Option B", "Option 1", "2", "for chords", etc.)
  let priorTurnClarifiedThisGroup = false
  if (isMsgArray && userOrMessages.length >= 2) {
    let lastUserIdx = -1
    for (let i = userOrMessages.length - 1; i >= 0; i--) {
      if (userOrMessages[i].role === 'user') {
        lastUserIdx = i
        break
      }
    }
    let prevAssistantIdx = -1
    let prevAssistantText = ''
    for (let i = lastUserIdx - 1; i >= 0; i--) {
      if (userOrMessages[i].role === 'assistant') {
        prevAssistantIdx = i
        prevAssistantText = userOrMessages[i].content.toLowerCase()
        break
      }
    }
    let prevUserText = ''
    for (let i = prevAssistantIdx - 1; i >= 0; i--) {
      if (userOrMessages[i].role === 'user') {
        prevUserText = stripPresetContext(userOrMessages[i].content).toLowerCase()
        break
      }
    }

    if (prevAssistantText) {
      const mentionedInAssistant: Array<{ key: string; pos: number }> = []
      for (const bt of blockTokens) {
        let earliest = -1
        const modelPos = prevAssistantText.indexOf(bt.modelLower)
        if (modelPos >= 0) earliest = modelPos
        const keyExec = new RegExp(`\\b${bt.blockKeyLower}\\b`).exec(prevAssistantText)
        if (keyExec && (earliest === -1 || keyExec.index < earliest)) {
          earliest = keyExec.index
        }
        if (earliest === -1) {
          const siblingParts = new Set(
            blockTokens.filter((other) => other.key !== bt.key).flatMap((other) => other.parts)
          )
          for (const p of bt.parts) {
            if (p.length >= 5 && !siblingParts.has(p)) {
              const pIdx = prevAssistantText.indexOf(p)
              if (pIdx >= 0) {
                earliest = pIdx
                break
              }
            }
          }
        }
        if (earliest >= 0) {
          mentionedInAssistant.push({ key: bt.key, pos: earliest })
        }
      }

      mentionedInAssistant.sort((a, b) => a.pos - b.pos)

      if (mentionedInAssistant.length >= 2) {
        if (prevUserText && keywords.some((kw) => prevUserText.includes(kw))) {
          priorTurnClarifiedThisGroup = true
        }

        if (/\b(both|all)\b/.test(lower)) {
          return {
            status: 'all',
            matchedBlockKeys: mentionedInAssistant.map((c) => c.key),
            explicitDisableKeys: [],
          }
        }

        const optionSelectors: Array<{ idx: number; letter: string; num: number; match: boolean }> = [
          {
            idx: 0,
            letter: 'a',
            num: 1,
            match:
              /\b(first|1st|former|(?:option|choice|number|item)\s*(?:1|a))\b/.test(lower) ||
              /^\s*#?(?:1|a)(?:\s*[.):-]|\s*$)/.test(lower),
          },
          {
            idx: 1,
            letter: 'b',
            num: 2,
            match:
              /\b(second|2nd|latter|(?:option|choice|number|item)\s*(?:2|b))\b/.test(lower) ||
              /^\s*#?(?:2|b)(?:\s*[.):-]|\s*$)/.test(lower),
          },
          {
            idx: 2,
            letter: 'c',
            num: 3,
            match:
              /\b(third|3rd|(?:option|choice|number|item)\s*(?:3|c))\b/.test(lower) ||
              /^\s*#?(?:3|c)(?:\s*[.):-]|\s*$)/.test(lower),
          },
        ]

        const matchedOrdinals = optionSelectors.filter(
          (o) => o.match && o.idx < mentionedInAssistant.length
        )
        if (matchedOrdinals.length === 1) {
          const sel = matchedOrdinals[0]
          // First check if an explicit `Option A:` / `1.` line in prevAssistantText binds directly to a block
          const labelRe = new RegExp(
            `^\\s*(?:[-*•]\\s*)?(?:\\*\\*)?(?:(?:option|choice|item)\\s*(?:${sel.letter}|${sel.num})\\b|(?:${sel.letter}|${sel.num})[.):])`,
            'i'
          )
          for (const rawLine of prevAssistantText.split('\n')) {
            if (!labelRe.test(rawLine)) continue
            const lineCompact = rawLine.replace(/[^a-z0-9]/g, '')
            const lineTokens = rawLine.split(/[^a-z0-9]+/).filter(Boolean)
            const lineHits = blockTokens.filter(
              (bt) => findBlockMatchPosition(rawLine, lineCompact, lineTokens, bt) >= 0
            )
            if (lineHits.length === 1) {
              return {
                status: 'explicit',
                matchedBlockKeys: [lineHits[0].key],
                explicitDisableKeys: [],
              }
            }
          }
          return {
            status: 'explicit',
            matchedBlockKeys: [mentionedInAssistant[sel.idx].key],
            explicitDisableKeys: [],
          }
        }

        // Semantic pitch-role disambiguation ("for chords" / "whole guitar" vs "single notes" / "solo")
        if (group.category === 'pitch') {
          const wantsPoly =
            /\b(chords?|whole[-\s]?guitar|all\s+strings|rhythm|main\s+riff)\b/.test(lower) &&
            !/\b(solo|single[-\s]?notes?|monophonic)\b/.test(lower)
          const wantsMono =
            /\b(single[-\s]?notes?|whammy\s+bar|for\s+the\s+solo|solo\s+only)\b/.test(lower) &&
            !/\b(chords?|whole[-\s]?guitar|all\s+strings)\b/.test(lower)
          if (wantsPoly) {
            const polyCandidates = group.blocks.filter((b) => /poly/i.test(b.modelId))
            if (polyCandidates.length === 1) {
              return {
                status: 'explicit',
                matchedBlockKeys: [`${polyCandidates[0].flowIndex}:${polyCandidates[0].blockKey}`],
                explicitDisableKeys: [],
              }
            }
          } else if (wantsMono) {
            const monoCandidates = group.blocks.filter((b) => /mono/i.test(b.modelId))
            if (monoCandidates.length === 1) {
              return {
                status: 'explicit',
                matchedBlockKeys: [`${monoCandidates[0].flowIndex}:${monoCandidates[0].blockKey}`],
                explicitDisableKeys: [],
              }
            }
          }
        }
      }
    }
  }

  if (mentionsCategory || priorTurnClarifiedThisGroup) {
    return { status: 'ambiguous', matchedBlockKeys: [], explicitDisableKeys: [] }
  }

  return { status: 'none', matchedBlockKeys: [], explicitDisableKeys: [] }
}

export interface ResolvedClarificationFollowUp {
  category: HelixModelCategory
  selectedBlocks: Array<{
    flowIndex: number
    blockKey: string
    modelId: string
  }>
  priorUserRequest: string
}

/**
 * Detects when the latest user turn resolves a prior assistant duplicate-FX clarification prompt
 * (e.g., user replied "Option A", "Option B", "Option 1", "PolyWham", "for chords", or "both").
 * Used by `/api/chat` to inject a concise resolution cue so local models call `modify_helix_template`
 * immediately with both the chosen block and Turn-1 song/tone/tempo tweaks instead of echoing Turn 1.
 */
export function resolveClarificationFollowUp(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  summary: DecodedPresetSummary
): ResolvedClarificationFollowUp | null {
  if (!Array.isArray(messages) || messages.length < 3) return null
  const lastIdx = messages.length - 1
  if (messages[lastIdx].role !== 'user') return null

  let prevAssistantIdx = -1
  for (let i = lastIdx - 1; i >= 0; i--) {
    if (messages[i].role === 'assistant') {
      prevAssistantIdx = i
      break
    }
  }
  if (prevAssistantIdx < 1) return null

  let prevUserText = ''
  for (let i = prevAssistantIdx - 1; i >= 0; i--) {
    if (messages[i].role === 'user') {
      prevUserText = stripPresetContext(messages[i].content)
      break
    }
  }
  const prevAssistantLower = messages[prevAssistantIdx].content.toLowerCase()
  const duplicateGroups = findDuplicateCategoryGroups(summary)

  for (const group of duplicateGroups) {
    const mentionedCount = group.blocks.filter(
      (b) =>
        prevAssistantLower.includes(b.modelId.toLowerCase()) ||
        new RegExp(`\\b${b.blockKey.toLowerCase()}\\b`).test(prevAssistantLower)
    ).length
    if (mentionedCount < 2) continue

    const intent = analyzeDuplicateTargetIntent(messages, group)
    if (
      (intent.status === 'explicit' || intent.status === 'all') &&
      intent.matchedBlockKeys.length > 0
    ) {
      const keySet = new Set(intent.matchedBlockKeys)
      const selectedBlocks = group.blocks
        .filter((b) => keySet.has(`${b.flowIndex}:${b.blockKey}`))
        .map((b) => ({
          flowIndex: b.flowIndex,
          blockKey: b.blockKey,
          modelId: b.modelId,
        }))
      if (selectedBlocks.length > 0) {
        return {
          category: group.category,
          selectedBlocks,
          priorUserRequest: prevUserText.slice(0, 240),
        }
      }
    }
  }

  return null
}

export function applyModifyHelixTemplate(
  input: Record<string, unknown>,
  opts: ModifyHelixTemplateOptions,
  onHspGenerated?: (hsp: HspResult) => void
): Record<string, unknown> {
  const ctx = getActiveAcousticAuditContext()
  const effectiveUserText =
    (opts.messages && opts.messages.length > 0
      ? opts.messages
          .filter((m) => m.role === 'user')
          .slice(-2)
          .map((m) => stripPresetContext(m.content))
          .join('\n')
      : stripPresetContext(opts.latestUserMessage ?? '')) || ctx.userText

  let capturedHsp: HspResult | undefined
  const res = applyModifyHelixTemplateCore(input, opts, (hsp) => {
    capturedHsp = hsp
  })

  if (res && res.ok === true && capturedHsp) {
    // [hx-bugfix-audit-v5-7v]
    const modBraceIdx = capturedHsp.hspString.indexOf('{')
    const doc: HspDocument | undefined =
      modBraceIdx >= 0
        ? (() => {
            try {
              return JSON.parse(capturedHsp.hspString.slice(modBraceIdx)) as HspDocument
            } catch {
              return capturedHsp.document ? structuredClone(capturedHsp.document) : undefined
            }
          })()
        : capturedHsp.document
          ? structuredClone(capturedHsp.document)
          : undefined
    if (!doc) {
      onHspGenerated?.(capturedHsp)
      return res
    }
    const enforced = enforceAcousticSimOnPresetDocument(doc, {
      lockStructure: Boolean(opts.lockStructure),
      targetVersion: opts.targetVersion,
      userText: effectiveUserText,
      researchText: ctx.researchText,
    })
    // [hx-parity-polish-v5-7o]
    const touchedBlockKeys = new Set<string>()
    const prevFlows = opts.currentPresetDocument?.preset?.flow ?? []
    for (let fIdx = 0; fIdx < (doc.preset.flow ?? []).length; fIdx++) {
      const afterFl = doc.preset.flow[fIdx] ?? {}
      const beforeFl = prevFlows[fIdx] ?? {}
      for (const [bKey, blk] of Object.entries(afterFl)) {
        const prevBlk = beforeFl[bKey]
        // [hx-bugfix-audit-v5-7w]
        const wasEnabled = prevBlk?.['@enabled']?.value !== false
        const nowEnabled = blk?.['@enabled']?.value !== false
        if (
          !prevBlk ||
          prevBlk.slot?.[0]?.model !== blk.slot?.[0]?.model ||
          (!wasEnabled && nowEnabled)
        ) {
          touchedBlockKeys.add(`${fIdx}:${bKey}`)
        }
      }
    }
    const stereoEnforced = enforceStereoIntegrityOnPresetDocument(doc, {
      lockStructure: Boolean(opts.lockStructure),
      targetVersion: opts.targetVersion,
      userText: effectiveUserText,
      touchedBlockKeys,
    })
    // [hx-locked-dry-split-v5-9g-s2]
    const prevWarningsBeforeDrySplit = Array.isArray(res.warnings) ? (res.warnings as string[]) : []
    const drySplitEnforced = enforceLockedDryOnlySplitException(doc, {
      lockStructure: Boolean(opts.lockStructure),
      userText: effectiveUserText,
      initialDocument: opts.currentPresetDocument,
      rawUpdates: Array.isArray((input as Record<string, unknown>)?.updates)
        ? ((input as Record<string, unknown>).updates as unknown[])
        : undefined,
      existingWarnings: [
        ...prevWarningsBeforeDrySplit,
        ...enforced.warnings,
        ...stereoEnforced.warnings,
      ],
    })
    if (drySplitEnforced.skippedStructuralEdits.length > 0) {
      const prevSkipped = Array.isArray(res.skippedStructuralEdits)
        ? (res.skippedStructuralEdits as string[])
        : []
      res.skippedStructuralEdits = [...prevSkipped, ...drySplitEnforced.skippedStructuralEdits]
    }
    const combinedExtraWarnings = [
      ...enforced.warnings,
      ...stereoEnforced.warnings,
      ...drySplitEnforced.warnings,
    ]
    if (enforced.applied || stereoEnforced.applied || drySplitEnforced.applied) {
      const nextHspString = serializeHspDocument(doc)
      const redecoded = decodeHspString(nextHspString)
      if (redecoded.ok && redecoded.summary && redecoded.document) {
        capturedHsp = {
          ...capturedHsp,
          hspString: nextHspString,
          summary: redecoded.summary,
          document: redecoded.document,
        }
        const prevWarnings = Array.isArray(res.warnings) ? (res.warnings as string[]) : []
        res.warnings = [...prevWarnings, ...combinedExtraWarnings]
        if ('summary' in res && res.summary) {
          res.summary = redecoded.summary
        }
        if ('topology' in res && redecoded.summary.topology) {
          res.topology = redecoded.summary.topology.shortBadge
        }
        const drySplitTouchedSet = new Set(drySplitEnforced.touchedSplitJoinKeys)
        const wasCompactStringBlocks =
          opts.provider === 'local' &&
          Array.isArray(res.finalBlocks) &&
          (res.finalBlocks.length === 0 || typeof res.finalBlocks[0] === 'string')
        res.finalBlocks = wasCompactStringBlocks
          ? redecoded.summary.flows.flatMap((f) =>
              f.blocks
                .filter(
                  (b) =>
                    (b.type !== 'input' &&
                      b.type !== 'output' &&
                      b.type !== 'split' &&
                      b.type !== 'join') ||
                    drySplitTouchedSet.has(`${f.flowIndex}:${b.blockKey}`)
                )
                .map(
                  (b) =>
                    `${f.flowIndex}:${b.blockKey} (${b.type}): ${b.slots
                      .map((s) => s.modelId)
                      .join(' + ')} [${b.enabled ? 'ON' : 'OFF'}]`
                )
            )
          : redecoded.summary.flows.flatMap((f) =>
              f.blocks.map((b) => ({
                flowIndex: f.flowIndex,
                blockKey: b.blockKey,
                type: b.type,
                path: b.path,
                position: b.position,
                enabled: b.enabled,
                models: b.slots.map((s) => s.modelId),
              }))
            )
      }
    } else if (combinedExtraWarnings.length > 0) {
      const prevWarnings = Array.isArray(res.warnings) ? (res.warnings as string[]) : []
      res.warnings = [...prevWarnings, ...combinedExtraWarnings]
    }
    // [hx-hardening-v5-7r-s4]
    // [hx-bugfix-audit-v5-7s]
    const finalDocForInfo =
      capturedHsp.document ??
      (() => {
        try {
          const braceIdx = capturedHsp.hspString.indexOf('{')
          return braceIdx >= 0 ? (JSON.parse(capturedHsp.hspString.slice(braceIdx)) as HspDocument) : undefined
        } catch {
          return undefined
        }
      })()
    if (finalDocForInfo?.preset?.flow) {
      const { cursor: refreshedCursor } = computePresetFocusCursor(finalDocForInfo.preset.flow)
      finalDocForInfo.preset.cursor = refreshedCursor
      capturedHsp = {
        ...capturedHsp,
        document: finalDocForInfo,
        hspString: serializeHspDocument(finalDocForInfo),
        presetInfo: buildPresetInfoMetadata(finalDocForInfo, {
          userPrompt: effectiveUserText,
        }),
      }
    }
    onHspGenerated?.(capturedHsp)
  }
  return res
}

function applyModifyHelixTemplateCore(
  input: Record<string, unknown>,
  opts: ModifyHelixTemplateOptions,
  onHspGenerated?: (hsp: HspResult) => void
): Record<string, unknown> {
  if (!opts.currentPresetDocument) {
    return {
      ok: false,
      error: 'No active preset document is loaded to modify.',
    }
  }

  const isLocal = opts.provider === 'local'
  const targetVersion = opts.targetVersion || getDefaultVersion()
  const doc = structuredClone(opts.currentPresetDocument)
  const lockStructure = Boolean(opts.lockStructure)
  const skippedStructuralEdits: string[] = []
  const skippedUnrequestedSiblings: string[] = []
  const droppedParams: string[] = []
  const warnings: string[] = []
  const preInsertedSplitJoinKeys = new Set<string>()
  const preInsertedFxBlockKeys = new Set<string>()

  const ALLOC_SPLIT_MODELS = new Set([
    'P35_AppDSPSplitY',
    'P35_AppDSPSplitAB',
    'P35_AppDSPSplitXOver',
    'P35_AppDSPSplitDyn',
  ])
  const allocateNextBlockKey = (fl: Record<string, HspBlock>): string => {
    for (let n = 0; n < 100; n++) {
      const cand = `b${String(n).padStart(2, '0')}`
      if (!(cand in fl)) return cand
    }
    return `b${Object.keys(fl).length}`
  }
  const joinUserIntentText =
    opts.messages && opts.messages.length > 0
      ? opts.messages
          .filter((m) => m.role === 'user')
          .slice(-2)
          .map((m) => stripPresetContext(m.content))
          .join('\n')
      : stripPresetContext(opts.latestUserMessage ?? '')
  const allowExplicitJoinPan = userRequestsExplicitJoinPan(joinUserIntentText)
  const allowExplicitJoinMasterLevel = userRequestsExplicitJoinMasterLevel(joinUserIntentText)

  const buildHydratedParamMap = (
    modelId: string,
    rawParams?: Record<string, unknown>
  ): Record<string, HspParamValue> => {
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
    let sanitizedParams = rawParams
    if (modelId === 'P35_AppDSPJoin' && sanitizedParams) {
      sanitizedParams = sanitizeUnrequestedJoinHardPan(
        sanitizedParams,
        allowExplicitJoinPan,
        warnings,
        'insertBlocks P35_AppDSPJoin'
      )
      sanitizedParams = normalizeUnrequestedJoinMasterLevel(
        sanitizedParams,
        allowExplicitJoinMasterLevel,
        warnings,
        'insertBlocks P35_AppDSPJoin'
      )
    }
    const cleanedParams: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(sanitizedParams ?? {})) {
      if (v === null || v === undefined) continue
      cleanedParams[k] = v
    }
    const mEntry = getModel(modelId)
    if (mEntry) {
      const canonByLower = new Map(
        Object.keys(mEntry.params).map((pk) => [pk.toLowerCase(), pk] as const)
      )
      for (const k of Object.keys(cleanedParams)) {
        if (k in mEntry.params) continue
        const kl = k.toLowerCase()
        if (kl === 'feedback' && 'FeedbackA' in mEntry.params && 'FeedbackB' in mEntry.params) {
          if (cleanedParams.FeedbackA === undefined) cleanedParams.FeedbackA = cleanedParams[k]
          if (cleanedParams.FeedbackB === undefined) cleanedParams.FeedbackB = cleanedParams[k]
          delete cleanedParams[k]
          continue
        }
        const canonKey = canonByLower.get(kl)
        if (canonKey && !(canonKey in cleanedParams)) {
          cleanedParams[canonKey] = cleanedParams[k]
          delete cleanedParams[k]
        }
      }
    }
    const mergedRaw: Record<string, unknown> = {
      ...routingDefaults,
      ...cleanedParams,
    }
    if (modelId.includes('Delay') && typeof mergedRaw.Headroom === 'number' && mergedRaw.Headroom < 0) {
      mergedRaw.Headroom = 0
    }
    const clamped = validateAndClampParams(modelId, mergedRaw)
    if (modelId.includes('Delay') && typeof clamped.Headroom === 'number' && clamped.Headroom < 0) {
      clamped.Headroom = 0
    }
    if (
      mEntry?.category === 'delay' &&
      !userExplicitlyRequestsDelayOscillation(joinUserIntentText)
    ) {
      const fbCeiling = getSafeDelayFeedbackCeiling(modelId)
      for (const fbKey of ['Feedback', 'FeedbackA', 'FeedbackB', 'LFeedback', 'RFeedback'] as const) {
        if (typeof clamped[fbKey] === 'number' && (clamped[fbKey] as number) > fbCeiling) {
          clamped[fbKey] = fbCeiling
          warnings.push(
            `Capped ${fbKey} to ${fbCeiling} on inserted ${modelId} to prevent runaway delay self-oscillation.`
          )
        }
      }
    }
    const out: Record<string, HspParamValue> = {}
    for (const [k, v] of Object.entries(clamped)) {
      out[k] = { value: v }
    }
    return out
  }
  const parseMaybeJsonArray = (raw: unknown): unknown[] => {
    return parseLenientJsonArray(raw) ?? []
  }
  const removeBlocksInput = parseMaybeJsonArray(input.removeBlocks)
  const insertBlocksInput = parseMaybeJsonArray(input.insertBlocks)
  const updatesInput = parseMaybeJsonArray(input.updates)
  const insertedParallelPath1Fx: Array<{
    flowIndex: number
    blockKey: string
    modelId: string
    category: string
    hadExplicitParams: boolean
  }> = []
  const structuralFlowsModified = new Set<number>()
  const insertAnchorBlockKeys = new Set<string>()
  const insertedFxCategoriesByFlow = new Map<number, Set<string>>()

  // Structural Pre-Pass 1: Remove requested blocks when unlocked
  if (removeBlocksInput.length > 0) {
    for (const rawRem of removeBlocksInput) {
      if (!rawRem || typeof rawRem !== 'object' || Array.isArray(rawRem)) continue
      const rem = rawRem as { flowIndex?: number; blockKey?: string }
      const fIdx = typeof rem.flowIndex === 'number' ? rem.flowIndex : 0
      const bKey = String(rem.blockKey ?? '')
        .trim()
        .replace(/^\d+:/, '')
      if (lockStructure) {
        skippedStructuralEdits.push(
          `Skipped removing block ${fIdx}:${bKey} while lockStructure=true`
        )
        continue
      }
      const fl = doc.preset.flow[fIdx]
      const targetBlk = fl?.[bKey]
      if (!fl || !targetBlk) {
        skippedStructuralEdits.push(`Block ${fIdx}:${bKey} not found for removal`)
        continue
      }
      if ((targetBlk.type === 'input' || targetBlk.type === 'output') && targetBlk.path === 0) {
        skippedStructuralEdits.push(
          `Skipped removing primary Path A ${targetBlk.type} ${fIdx}:${bKey}`
        )
        continue
      }
      delete fl[bKey]
      structuralFlowsModified.add(fIdx)
    }
  }

  // Structural Pre-Pass 2: Insert requested split, join, or path 0/1 blocks when unlocked
  if (insertBlocksInput.length > 0) {
    for (const rawIns of insertBlocksInput) {
      if (!rawIns || typeof rawIns !== 'object' || Array.isArray(rawIns)) continue
      const ins = rawIns as {
        flowIndex?: number
        path?: number
        position?: number
        afterBlockKey?: string
        beforeBlockKey?: string
        model?: string
        enabled?: boolean
        params?: Record<string, unknown>
        dualCabSlot?: {
          modelId?: string
          model?: string
          params?: Record<string, unknown>
        }
      }
      const fIdx = typeof ins.flowIndex === 'number' ? ins.flowIndex : 0
      const rawModel = String(ins.model ?? '').trim()
      if (lockStructure) {
        skippedStructuralEdits.push(
          `Skipped inserting ${rawModel || 'block'} on flow ${fIdx} while lockStructure=true`
        )
        continue
      }
      const fl = doc.preset.flow[fIdx]
      if (!fl || !rawModel) {
        skippedStructuralEdits.push(
          `Invalid insertBlocks target flow=${fIdx} model="${rawModel}"`
        )
        continue
      }
      let normModelId = normalizeRoutingModelAlias(rawModel)
      let bType: HspBlock['type'] = 'fx'
      let targetPath: 0 | 1 = ins.path === 1 ? 1 : 0
      if (ALLOC_SPLIT_MODELS.has(normModelId)) {
        bType = 'split'
        targetPath = 0
      } else if (normModelId === 'P35_AppDSPJoin') {
        bType = 'join'
        targetPath = 0
      } else {
        if (isLegacyPre350CabModelId(normModelId)) {
          const migratedInsCab = resolveLegacyPre350CabModel(normModelId, targetVersion)
          if (migratedInsCab) {
            warnings.push(
              `Converted legacy pre-3.50 Helix/Hybrid cab "${normModelId}" to "${migratedInsCab.model}" in insertBlocks.`
            )
            normModelId = migratedInsCab.model
          }
        }
        if (isInternalNonSelectableModel(normModelId)) {
          skippedStructuralEdits.push(
            `Skipped internal harness/placeholder "${normModelId}" in insertBlocks`
          )
          warnings.push(
            `Omitted internal harness/placeholder "${normModelId}" from insertBlocks.`
          )
          continue
        }
        if (isUnsupportedHardwareLoopOrLooperModel(normModelId)) {
          skippedStructuralEdits.push(
            `Skipped unsupported hardware FX Loop / Looper "${normModelId}" in insertBlocks`
          )
          warnings.push(
            `Omitted "${normModelId}" — Helix Stadium Native is a DAW plugin; handle external hardware FX loops or loopers on your DAW track.`
          )
          continue
        }
        if (
          isStrippedAmpPreampModel(normModelId) &&
          !userExplicitlyRequestsPreampBlock(joinUserIntentText)
        ) {
          const promotedAmp = resolveFullAmpHeadForPreamp(normModelId, targetVersion)
          if (promotedAmp) {
            warnings.push(
              `Promoted stripped preamp "${normModelId}" to full amp head "${promotedAmp}" in insertBlocks.`
            )
            normModelId = promotedAmp
          }
        }
        if (
          isFreeRunningOscillatorModel(normModelId) &&
          !userExplicitlyRequestsDroneGenerator(joinUserIntentText)
        ) {
          const replacementSynth = 'HD2_SynthSubtractiveStereo'
          if (getModel(replacementSynth)) {
            warnings.push(
              `Replaced free-running drone oscillator "${normModelId}" with guitar-tracked "${replacementSynth}" in insertBlocks.`
            )
            normModelId = replacementSynth
          }
        }
        if (
          normModelId === 'HX2_ImpulseResponseWithPan' &&
          !userExplicitlyRequestsIrBlock(joinUserIntentText)
        ) {
          warnings.push(
            'Replaced unrequested external IR loader "HX2_ImpulseResponseWithPan" with built-in "HD2_CabMicIr_4x12BritV30WithPan" in insertBlocks.'
          )
          normModelId = 'HD2_CabMicIr_4x12BritV30WithPan'
        }
        const mEntry = getModel(normModelId)
        if (!mEntry || !isModelAllowedForVersion(mEntry, targetVersion)) {
          skippedStructuralEdits.push(
            `Skipped unverified/disallowed model "${rawModel}" in insertBlocks (targetVersion=${targetVersion})`
          )
          continue
        }
        if (
          userMentionsIntroLicense(joinUserIntentText) &&
          isModelRestrictedInIntroLicense(normModelId)
        ) {
          skippedStructuralEdits.push(
            `Skipped Intro-restricted model "${normModelId}" in insertBlocks (Pitch/Synth, Wah/Filter, and Volume/Pan are unavailable in Helix Stadium Native Intro)`
          )
          warnings.push(
            `Skipped Intro-restricted model "${normModelId}" because Helix Stadium Native Intro omits Pitch/Synth, Wah/Filter, and Volume/Pan.`
          )
          continue
        }
        bType =
          mEntry.type === 'amp' || mEntry.category === 'amp'
            ? 'amp'
            : mEntry.type === 'cab' || mEntry.category === 'cab'
              ? 'cab'
              : 'fx'
      }

      const pathBlocks = Object.values(fl)
        .filter((b) => b.path === targetPath && b.position >= 1 && b.position <= 12)
        .sort((a, b) => a.position - b.position)
      const normAfterKey =
        typeof ins.afterBlockKey === 'string' ? ins.afterBlockKey.trim().replace(/^\d+:/, '') : ''
      const normBeforeKey =
        typeof ins.beforeBlockKey === 'string' ? ins.beforeBlockKey.trim().replace(/^\d+:/, '') : ''
      let insertPos: number
      if (normAfterKey && fl[normAfterKey]) {
        insertAnchorBlockKeys.add(`${fIdx}:${normAfterKey}`)
        insertPos = Math.max(1, Math.min(12, fl[normAfterKey].position + 1))
      } else if (normBeforeKey && fl[normBeforeKey]) {
        insertAnchorBlockKeys.add(`${fIdx}:${normBeforeKey}`)
        insertPos = Math.max(1, Math.min(12, fl[normBeforeKey].position))
      } else if (typeof ins.position === 'number' && Number.isFinite(ins.position)) {
        insertPos = Math.max(1, Math.min(12, Math.round(ins.position)))
      } else {
        const maxPos = pathBlocks.reduce((mx, b) => Math.max(mx, b.position), 0)
        insertPos = Math.max(1, Math.min(12, maxPos + 1))
      }

      const occupied = new Set(pathBlocks.map((b) => b.position))
      if (occupied.has(insertPos)) {
        let freeSlot = -1
        for (let p = insertPos + 1; p <= 12; p++) {
          if (!occupied.has(p)) {
            freeSlot = p
            break
          }
        }
        if (freeSlot === -1) {
          skippedStructuralEdits.push(
            `Cannot insert ${normModelId} at ${fIdx}:${targetPath}:${insertPos} (no free slot <= 12)`
          )
          continue
        }
        for (const pb of pathBlocks) {
          if (pb.position >= insertPos && pb.position < freeSlot) {
            pb.position += 1
          }
        }
      }

      const newKey = allocateNextBlockKey(fl)
      const rawParamsObj =
        ins.params && typeof ins.params === 'object' && !Array.isArray(ins.params)
          ? (ins.params as Record<string, unknown>)
          : undefined
      let resolvedDualSlotModelId = ''
      let rawDualSlotParams: Record<string, unknown> | undefined
      if (bType === 'cab' && ins.dualCabSlot && typeof ins.dualCabSlot === 'object') {
        const candDualRaw = String(ins.dualCabSlot.modelId ?? ins.dualCabSlot.model ?? '').trim()
        if (candDualRaw && !isRightSlotNoCabSpecifier(candDualRaw) && !isInternalNonSelectableModel(candDualRaw)) {
          let candDual = candDualRaw
          if (isLegacyPre350CabModelId(candDual)) {
            const migDual = resolveLegacyPre350CabModel(candDual, targetVersion)
            if (migDual) {
              warnings.push(
                `Converted legacy pre-3.50 right-slot cab "${candDual}" to "${migDual.model}" in insertBlocks.`
              )
              candDual = migDual.model
            }
          }
          if (candDual === 'HX2_ImpulseResponseWithPan' && !userExplicitlyRequestsIrBlock(joinUserIntentText)) {
            candDual = normModelId.startsWith('HD2_CabMicIr_') ? normModelId : 'HD2_CabMicIr_4x12BritV30WithPan'
            warnings.push(
              `Replaced unrequested right-slot external IR loader with built-in cab "${candDual}" in insertBlocks.`
            )
          }
          const dualEntry = getModel(candDual)
          if (dualEntry && isModelAllowedForVersion(dualEntry, targetVersion)) {
            resolvedDualSlotModelId = candDual
            rawDualSlotParams =
              ins.dualCabSlot.params &&
              typeof ins.dualCabSlot.params === 'object' &&
              !Array.isArray(ins.dualCabSlot.params)
                ? (ins.dualCabSlot.params as Record<string, unknown>)
                : undefined
          }
        }
      }
      const isInsertedDualCab = Boolean(bType === 'cab' && resolvedDualSlotModelId)
      const slot0InitParams = isInsertedDualCab
        ? { Pan: 0.0, ...(rawParamsObj ?? {}) }
        : rawParamsObj
      const builtSlots: HspBlock['slot'] = [
        {
          ...(isInsertedDualCab ? ({ '@enabled': true } as Record<string, unknown>) : {}),
          model: normModelId,
          params: buildHydratedParamMap(normModelId, slot0InitParams),
        } as HspBlock['slot'][number],
      ]
      if (isInsertedDualCab) {
        builtSlots.push({
          ...({ '@enabled': true } as Record<string, unknown>),
          model: resolvedDualSlotModelId,
          params: buildHydratedParamMap(resolvedDualSlotModelId, {
            Pan: 1.0,
            ...(rawDualSlotParams ?? {}),
          }),
        } as HspBlock['slot'][number])
        // [hx-bugfix-audit-v5-7w]
        const s0Params = builtSlots[0].params
        const s1Params = builtSlots[1].params
        const pan0 = typeof s0Params.Pan?.value === 'number' ? s0Params.Pan.value : 0.0
        const pan1 = typeof s1Params.Pan?.value === 'number' ? s1Params.Pan.value : 1.0
        if (Math.abs(pan0 - pan1) < 0.1) {
          s0Params.Pan = { ...(s0Params.Pan ?? {}), value: 0.0 }
          s1Params.Pan = { ...(s1Params.Pan ?? {}), value: 1.0 }
          warnings.push(
            `Auto-panned inserted Dual Cab ${fIdx}:${newKey} to Left (0.0) / Right (1.0) to preserve stereo width.`
          )
        }
        const d0 = typeof s0Params.Delay?.value === 'number' ? s0Params.Delay.value : 0
        const d1 = typeof s1Params.Delay?.value === 'number' ? s1Params.Delay.value : 0
        if (d0 > 0 && d1 > 0) {
          if (Math.abs(d0 - d1) < 1e-6) {
            s0Params.Delay = { ...(s0Params.Delay ?? {}), value: 0 }
          } else {
            const minD = Math.min(d0, d1)
            s0Params.Delay = { ...(s0Params.Delay ?? {}), value: Number((d0 - minD).toFixed(6)) }
            s1Params.Delay = { ...(s1Params.Delay ?? {}), value: Number((d1 - minD).toFixed(6)) }
          }
          warnings.push(
            `Anchored one Dual-Cab slot to 0 ms on inserted ${fIdx}:${newKey} for zero pick-attack Haas latency.`
          )
        }
        const allowSameMicsIns =
          /\b(?:same\s+mic\s+on\s+both|identical\s+mics?|both\s+(?:slots?|cabs?)\s+(?:with|using)\s+(?:the\s+)?same\s+mic)\b/i.test(
            joinUserIntentText
          )
        if (
          !allowSameMicsIns &&
          normModelId === resolvedDualSlotModelId &&
          normModelId.startsWith('HD2_CabMicIr_')
        ) {
          const m0Val = s0Params.Mic?.value
          const m1Val = s1Params.Mic?.value
          const sameMic = m0Val !== undefined && m1Val !== undefined && String(m0Val) === String(m1Val)
          const a0 = typeof s0Params.Angle?.value === 'number' ? s0Params.Angle.value : 0
          const a1 = typeof s1Params.Angle?.value === 'number' ? s1Params.Angle.value : 0
          const dist0 = typeof s0Params.Distance?.value === 'number' ? s0Params.Distance.value : 2.0
          const dist1 = typeof s1Params.Distance?.value === 'number' ? s1Params.Distance.value : 2.0
          const pos0 = typeof s0Params.Position?.value === 'number' ? s0Params.Position.value : 0.25
          const pos1 = typeof s1Params.Position?.value === 'number' ? s1Params.Position.value : 0.25
          if (sameMic && a0 === a1 && Math.abs(dist0 - dist1) < 0.5 && Math.abs(pos0 - pos1) < 0.15) {
            const comp = resolveComplementaryCabMicIndex(resolvedDualSlotModelId, m0Val)
            if (comp) {
              s1Params.Mic = { ...(s1Params.Mic ?? {}), value: comp.index }
              const nextDist = Math.min(12, Math.max(1, Math.round((dist0 + 1.0) * 4) / 4))
              if (rawDualSlotParams?.Distance === undefined || Math.abs(dist0 - dist1) < 0.25) {
                s1Params.Distance = { ...(s1Params.Distance ?? {}), value: nextDist }
              }
              warnings.push(
                `Paired complementary right-slot mic "${comp.label}" on inserted Dual Cab ${fIdx}:${newKey}.`
              )
            }
          }
        }
      }
      // [hx-bugfix-audit-v5-7v]
      const insModelEntry = getModel(normModelId)
      const rawInsTrailsKey =
        !isInsertedDualCab && rawParamsObj
          ? Object.keys(rawParamsObj).find((k) => k.toLowerCase() === 'trails')
          : undefined
      const wantsInsertedHarnessTrails =
        Boolean(rawInsTrailsKey) &&
        !(insModelEntry && rawInsTrailsKey! in insModelEntry.params) &&
        Boolean(
          insModelEntry?.harnessParams?.includes('Trails') ||
            insModelEntry?.category === 'delay' ||
            insModelEntry?.category === 'reverb' ||
            normModelId === 'VIC_DelayPolySustain'
        )
      fl[newKey] = {
        '@enabled': { value: ins.enabled !== false },
        harness: isInsertedDualCab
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
          : wantsInsertedHarnessTrails
            ? {
                '@enabled': { value: true },
                params: {
                  Trails: { value: Boolean(rawParamsObj![rawInsTrailsKey!]) },
                },
              }
            : { '@enabled': { value: true } },
        path: targetPath,
        position: insertPos,
        slot: builtSlots,
        type: bType,
      }
      const compKey = `${fIdx}:${newKey}`
      if (bType === 'split' || bType === 'join') {
        preInsertedSplitJoinKeys.add(compKey)
      } else {
        preInsertedFxBlockKeys.add(compKey)
        const insCat = getModel(normModelId)?.category ?? bType
        if (!insertedFxCategoriesByFlow.has(fIdx)) {
          insertedFxCategoriesByFlow.set(fIdx, new Set<string>())
        }
        insertedFxCategoriesByFlow.get(fIdx)!.add(insCat)
        if (targetPath === 1 && bType === 'fx') {
          insertedParallelPath1Fx.push({
            flowIndex: fIdx,
            blockKey: newKey,
            modelId: normModelId,
            category: insCat,
            hadExplicitParams: Boolean(rawParamsObj && Object.keys(rawParamsObj).length > 0),
          })
        }
      }
      structuralFlowsModified.add(fIdx)
    }
  }

  // Structural Pre-Pass 3: Re-wire bidirectional split/join/path:1 endpoints & branches
  for (const fIdx of structuralFlowsModified) {
    const fl = doc.preset.flow[fIdx]
    if (!fl) continue
    const entries = Object.entries(fl)
    const path1Proc = entries
      .filter(([, b]) => b.path === 1 && b.position >= 1 && b.position <= 12)
      .sort((a, b) => a[1].position - b[1].position)
    const routingSorted = entries
      .filter(([, b]) => b.type === 'split' || b.type === 'join')
      .sort((a, b) =>
        a[1].position !== b[1].position
          ? a[1].position - b[1].position
          : a[1].type === 'split'
            ? -1
            : 1
      )
    let path1InEntry = entries.find(([, b]) => b.type === 'input' && b.path === 1)
    let path1OutEntry = entries.find(([, b]) => b.type === 'output' && b.path === 1)

    let simOpen = false
    let hasLeadingJoinWithoutSplit = false
    for (const [, rb] of routingSorted) {
      if (rb.type === 'split') {
        simOpen = true
      } else {
        if (!simOpen) hasLeadingJoinWithoutSplit = true
        simOpen = false
      }
    }

    if (hasLeadingJoinWithoutSplit && !path1InEntry) {
      const inKey = allocateNextBlockKey(fl)
      fl[inKey] = {
        '@enabled': { value: true },
        harness: { '@enabled': { value: true } },
        path: 1,
        position: 0,
        slot: [{ model: 'C63_InputNone', params: buildHydratedParamMap('C63_InputNone') }],
        type: 'input',
      }
      path1InEntry = [inKey, fl[inKey]]
    } else if (
      !hasLeadingJoinWithoutSplit &&
      path1InEntry &&
      path1InEntry[1].slot?.[0]?.model === 'C63_InputNone' &&
      routingSorted.some(([, b]) => b.type === 'split')
    ) {
      delete fl[path1InEntry[0]]
      path1InEntry = undefined
    }

    for (const [, b] of Object.entries(fl)) {
      if (
        b.type === 'split' ||
        b.type === 'join' ||
        (b.type === 'input' && b.path === 1) ||
        (b.type === 'output' && b.path === 1)
      ) {
        delete b.endpoint
        delete b.branch
      }
    }

    // Clamp out-of-span Path B (path: 1) blocks into their Split -> Join span when no standalone Path B input exists
    if (!hasLeadingJoinWithoutSplit && !path1InEntry && path1Proc.length > 0) {
      const splitSpans: Array<{ splitPos: number; endPos: number; hasJoin: boolean }> = []
      let pendingSplitPos: number | undefined
      for (const [, rb] of routingSorted) {
        if (rb.type === 'split') {
          pendingSplitPos = rb.position
        } else if (rb.type === 'join' && pendingSplitPos !== undefined) {
          splitSpans.push({ splitPos: pendingSplitPos, endPos: rb.position, hasJoin: true })
          pendingSplitPos = undefined
        }
      }
      if (pendingSplitPos !== undefined) {
        splitSpans.push({ splitPos: pendingSplitPos, endPos: 12, hasJoin: false })
      }
      if (splitSpans.length > 0) {
        const usedPath1Pos = new Set(path1Proc.map(([, b]) => b.position))
        let clampedAnyPath1 = false
        for (const [pKey, pb] of path1Proc) {
          const inAnySpan = splitSpans.some((s) => pb.position >= s.splitPos && pb.position <= s.endPos)
          if (inAnySpan) continue
          let targetSpan = splitSpans[0]
          if (pb.position > splitSpans[splitSpans.length - 1].endPos) {
            targetSpan = splitSpans[splitSpans.length - 1]
          } else {
            let bestDist = Infinity
            for (const s of splitSpans) {
              const dist = Math.min(Math.abs(pb.position - s.splitPos), Math.abs(pb.position - s.endPos))
              if (dist < bestDist) {
                bestDist = dist
                targetSpan = s
              }
            }
          }
          const innerMin = Math.min(targetSpan.splitPos + 1, targetSpan.endPos)
          const innerMax =
            targetSpan.hasJoin && targetSpan.endPos > targetSpan.splitPos + 1
              ? targetSpan.endPos - 1
              : targetSpan.endPos
          const candidates: number[] = []
          for (let pos = innerMin; pos <= innerMax; pos++) candidates.push(pos)
          for (let pos = targetSpan.splitPos; pos <= targetSpan.endPos; pos++) {
            if (!candidates.includes(pos)) candidates.push(pos)
          }
          for (let pos = targetSpan.splitPos; pos <= 12; pos++) {
            if (!candidates.includes(pos)) candidates.push(pos)
          }
          usedPath1Pos.delete(pb.position)
          const chosenPos = candidates.find((pos) => !usedPath1Pos.has(pos))
          if (chosenPos !== undefined) {
            const prevPos = pb.position
            pb.position = chosenPos
            usedPath1Pos.add(chosenPos)
            clampedAnyPath1 = true
            warnings.push(
              `Clamped Path B block ${fIdx}:${pKey} from position ${prevPos} to ${chosenPos} inside Split(${targetSpan.splitPos})..Join(${targetSpan.endPos}) span.`
            )
          } else {
            usedPath1Pos.add(pb.position)
          }
        }
        if (clampedAnyPath1) {
          path1Proc.sort((a, b) => a[1].position - b[1].position)
        }
      }
    }

    type OpenParallelNode = { kind: 'split' | 'input'; key: string; pos: number }
    let openNode: OpenParallelNode | undefined = path1InEntry
      ? { kind: 'input', key: path1InEntry[0], pos: 0 }
      : undefined

    for (const [rKey, rBlk] of routingSorted) {
      if (rBlk.type === 'split') {
        openNode = { kind: 'split', key: rKey, pos: rBlk.position }
      } else if (rBlk.type === 'join') {
        if (openNode && fl[openNode.key]) {
          fl[openNode.key].endpoint = rKey
          rBlk.endpoint = openNode.key
          if (openNode.kind === 'split') {
            const firstSpanB = path1Proc.find(
              ([, pb]) => pb.position >= openNode!.pos && pb.position <= rBlk.position
            )
            if (firstSpanB) {
              fl[openNode.key].branch = firstSpanB[0]
            }
          }
        }
        openNode = undefined
      }
    }

    const needsPath1Output =
      Boolean(openNode) || (routingSorted.length === 0 && path1Proc.length > 0)
    if (needsPath1Output) {
      if (!path1OutEntry) {
        const outKey = allocateNextBlockKey(fl)
        fl[outKey] = {
          '@enabled': { value: true },
          harness: { '@enabled': { value: true } },
          path: 1,
          position: 13,
          slot: [
            {
              model: 'C63_OutputHost',
              params: buildHydratedParamMap('C63_OutputHost', { gain: 0, pan: 0.5 }),
            },
          ],
          type: 'output',
        }
        path1OutEntry = [outKey, fl[outKey]]
      }
      if (openNode && fl[openNode.key] && path1OutEntry) {
        fl[openNode.key].endpoint = path1OutEntry[0]
        path1OutEntry[1].endpoint = openNode.key
        if (openNode.kind === 'split') {
          const firstPostSplitB = path1Proc.find(([, pb]) => pb.position >= openNode!.pos)
          if (firstPostSplitB) {
            fl[openNode.key].branch = firstPostSplitB[0]
          }
        }
      } else if (path1InEntry && path1OutEntry) {
        if (!fl[path1InEntry[0]].endpoint) {
          fl[path1InEntry[0]].endpoint = path1OutEntry[0]
        }
        path1OutEntry[1].endpoint = path1InEntry[0]
      }
    } else if (
      path1OutEntry &&
      path1OutEntry[1].slot?.[0]?.model === 'C63_OutputHost'
    ) {
      delete fl[path1OutEntry[0]]
    }
  }

  const rawUpdates: Array<Record<string, unknown> | unknown> = []
  if (updatesInput.length > 0) {
    for (const upd of updatesInput) {
      if (!upd || typeof upd !== 'object' || Array.isArray(upd)) {
        rawUpdates.push(upd)
        continue
      }
      const clone = { ...(upd as Record<string, unknown>) }
      const flowIdx = typeof clone.flowIndex === 'number' ? clone.flowIndex : 0
      const blockKey = String(clone.blockKey ?? '')
        .trim()
        .replace(/^\d+:/, '')
      clone.blockKey = blockKey
      const targetBlock = doc.preset.flow[flowIdx]?.[blockKey]
      const canExpandCabSlots =
        targetBlock?.type === 'cab' &&
        Array.isArray(targetBlock.slot) &&
        (targetBlock.slot.length >= 2 || !lockStructure)
      const pObj =
        clone.params && typeof clone.params === 'object' && !Array.isArray(clone.params)
          ? (clone.params as Record<string, unknown>)
          : undefined
      if (
        canExpandCabSlots &&
        clone.slotIndex === undefined &&
        pObj &&
        ((pObj.slot0 && typeof pObj.slot0 === 'object' && !Array.isArray(pObj.slot0)) ||
          (pObj.slot1 && typeof pObj.slot1 === 'object' && !Array.isArray(pObj.slot1)))
      ) {
        const sharedParams: Record<string, unknown> = {}
        for (const [k, v] of Object.entries(pObj)) {
          if (k !== 'slot0' && k !== 'slot1') sharedParams[k] = v
        }
        for (const [slotKey, sIdx] of [
          ['slot0', 0],
          ['slot1', 1],
        ] as const) {
          const rawSlot = pObj[slotKey]
          if (!rawSlot || typeof rawSlot !== 'object' || Array.isArray(rawSlot)) continue
          const slotRec = rawSlot as Record<string, unknown>
          const slotModel =
            typeof slotRec.model === 'string'
              ? slotRec.model
              : typeof slotRec.modelId === 'string'
                ? slotRec.modelId
                : typeof clone.model === 'string'
                  ? clone.model
                  : undefined
          const nestedParams =
            slotRec.params && typeof slotRec.params === 'object' && !Array.isArray(slotRec.params)
              ? (slotRec.params as Record<string, unknown>)
              : Object.fromEntries(
                  Object.entries(slotRec).filter(([k]) => k !== 'model' && k !== 'modelId')
                )
          rawUpdates.push({
            ...clone,
            slotIndex: sIdx,
            ...(slotModel !== undefined ? { model: slotModel } : {}),
            params: { ...sharedParams, ...nestedParams },
          })
        }
        continue
      }
      rawUpdates.push(clone)
    }
  }
  const blockedUpdateIndices = new Set<number>()
  const stripParamsUpdateIndices = new Set<number>()
  const allExplicitDisableKeys = new Set<string>()
  // [hx-locked-nocab-cut-mirror-v5-9k]
  const explicitSlot1CabCutKeys = new Map<string, Set<'LowCut' | 'HighCut'>>()

  const strippedLatestUserMsg =
    opts.messages && opts.messages.length > 0
      ? getLatestUserMessage(opts.messages)
      : stripPresetContext(opts.latestUserMessage ?? '')

  const intentInput: string | Array<{ role: 'user' | 'assistant'; content: string }> =
    opts.messages && opts.messages.length > 0 ? opts.messages : strippedLatestUserMsg

  // [hx-locked-solo2-fixes-v5-9h-s2]
  const SCORE_FX_PARAM_ALIASES: Record<string, string[]> = {
    feedback: ['Feedback', 'FeedbackA', 'FeedbackB'],
    fbk: ['Feedback', 'FeedbackA'],
    time: ['Time', 'TimeA'],
    delaytime: ['Time', 'TimeA'],
    sync: ['SyncSelect1'],
    sync1: ['SyncSelect1'],
    sync2: ['SyncSelect2'],
    tsync: ['TempoSync1'],
    tsync1: ['TempoSync1'],
    temposync: ['TempoSync1'],
    tsync2: ['TempoSync2'],
    predly: ['Predelay', 'PreDelay'],
    predelay: ['Predelay', 'PreDelay'],
    locut: ['LowCut'],
    lowcutfreq: ['LowCut'],
    hicut: ['HighCut'],
    highcutfreq: ['HighCut'],
    modrate: ['ModRate', 'Rate'],
    moddepth: ['ModDepth', 'Depth'],
  }

  const scoreFxParamMatch = (
    modelId: string | undefined,
    rawParamObj: Record<string, unknown>
  ): { total: number; matched: number; specificTotal: number; specificMatched: number } => {
    const dspEntries = Object.entries(rawParamObj).filter(([k]) => {
      const kl = k.toLowerCase()
      return kl !== '@enabled' && kl !== 'enabled'
    })
    const specCountRaw = dspEntries.filter(([k]) => {
      const kl = k.toLowerCase()
      return kl !== 'mix' && kl !== 'level'
    }).length
    if (!modelId || dspEntries.length === 0) {
      return { total: dspEntries.length, matched: 0, specificTotal: specCountRaw, specificMatched: 0 }
    }
    const mEntry = getModel(modelId)
    if (!mEntry || !mEntry.verifiedParams) {
      return { total: dspEntries.length, matched: 0, specificTotal: specCountRaw, specificMatched: 0 }
    }
    const filteredRaw = Object.fromEntries(dspEntries)
    const rawLowerSet = new Set(dspEntries.map(([k]) => k.toLowerCase()))
    const reconciled = reconcileTimeEffectParams(mEntry, filteredRaw)
    const recKeys = Object.keys(reconciled).filter((rk) => {
      const rl = rk.toLowerCase()
      if ((rl === 'temposync1' || rl === 'temposync2') && !rawLowerSet.has(rl)) {
        return false
      }
      return true
    })
    let matched = 0
    let specificTotal = 0
    let specificMatched = 0
    for (const rk of recKeys) {
      const rl = rk.toLowerCase()
      const normAlias = rl.replace(/[\s_-]+/g, '')
      const isGeneric = rl === 'mix' || rl === 'level'
      if (!isGeneric) specificTotal++
      const aliasTargets = SCORE_FX_PARAM_ALIASES[normAlias]
      const isMatched =
        rk in mEntry.params ||
        Boolean(aliasTargets && aliasTargets.some((tk) => tk in mEntry.params)) ||
        (rl === 'trails' &&
          (Boolean(mEntry.harnessParams?.includes('Trails')) ||
            mEntry.category === 'delay' ||
            mEntry.category === 'reverb'))
      if (isMatched) {
        matched++
        if (!isGeneric) specificMatched++
      }
    }
    return { total: recKeys.length, matched, specificTotal, specificMatched }
  }

  // Pre-pass A (Quirk 2): Cross-flow same-blockKey typo redirect (e.g. Qwen sending Pitch params
  // `{Heel: -1, Toe: 0, Pedal: 1, Mix: 1}` to `1:b04` Split Y instead of `0:b04` PolyWham, or Delay
  // params to `0:b14` WhamMono instead of `1:b14` DelayCrissCross). Runs before duplicate-FX checks
  // so redirected pitch updates properly trigger Turn-1 pitch clarification or sibling routing.
  if (Array.isArray(doc.preset.flow) && doc.preset.flow.length === 2) {
    for (let uIdx = 0; uIdx < rawUpdates.length; uIdx++) {
      const rawUpd = rawUpdates[uIdx]
      if (!rawUpd || typeof rawUpd !== 'object' || Array.isArray(rawUpd)) continue
      const uRec = rawUpd as {
        flowIndex?: number
        blockKey?: string
        slotIndex?: number
        enabled?: boolean
        model?: string
        params?: Record<string, unknown>
      }
      if (typeof uRec.model === 'string' && uRec.model.trim()) continue
      if (typeof uRec.slotIndex === 'number' && uRec.slotIndex > 0) continue
      if (!uRec.params || typeof uRec.params !== 'object' || Array.isArray(uRec.params)) continue

      const fIdx = typeof uRec.flowIndex === 'number' ? uRec.flowIndex : 0
      if (fIdx !== 0 && fIdx !== 1) continue
      const otherFlowIdx = 1 - fIdx
      const bKey = String(uRec.blockKey ?? '')
      if (!bKey) continue

      const srcBlock = doc.preset.flow[fIdx]?.[bKey]
      const otherBlock = doc.preset.flow[otherFlowIdx]?.[bKey]
      if (!otherBlock) continue
      if (
        otherBlock.type === 'input' ||
        otherBlock.type === 'output' ||
        otherBlock.type === 'split' ||
        otherBlock.type === 'join'
      ) {
        continue
      }

      const otherModelId = otherBlock.slot?.[0]?.model
      if (!otherModelId) continue
      const otherScore = scoreFxParamMatch(otherModelId, uRec.params)
      if (otherScore.total === 0) continue

      const srcModelId = srcBlock?.slot?.[0]?.model
      const srcScore = srcBlock
        ? scoreFxParamMatch(srcModelId, uRec.params)
        : {
            total: otherScore.total,
            matched: 0,
            specificTotal: otherScore.specificTotal,
            specificMatched: 0,
          }

      const srcIsRouting =
        Boolean(srcBlock) &&
        (srcBlock!.type === 'input' ||
          srcBlock!.type === 'output' ||
          srcBlock!.type === 'split' ||
          srcBlock!.type === 'join')

      let shouldRedirectCrossFlow = false
      if (!srcBlock) {
        shouldRedirectCrossFlow =
          otherScore.matched >= 1 && otherScore.matched / otherScore.total >= 0.5
      } else if (srcIsRouting) {
        shouldRedirectCrossFlow =
          srcScore.matched === 0 &&
          otherScore.matched >= 2 &&
          otherScore.matched / otherScore.total >= 0.5
      } else if (srcBlock.type === 'fx' && otherBlock.type === 'fx') {
        const hasExactSameFlowFxMatch = Object.entries(doc.preset.flow[fIdx] ?? {}).some(
          ([candKey, candBlk]) => {
            if (candKey === bKey || candBlk.type !== 'fx') return false
            const cScore = scoreFxParamMatch(candBlk.slot?.[0]?.model, uRec.params!)
            return cScore.total >= 3 && cScore.matched === cScore.total
          }
        )
        shouldRedirectCrossFlow =
          !hasExactSameFlowFxMatch &&
          otherScore.total >= 3 &&
          otherScore.matched === otherScore.total &&
          ((srcScore.matched / srcScore.total <= 0.25 &&
            otherScore.matched >= srcScore.matched + 3) ||
            (otherScore.specificTotal >= 2 &&
              otherScore.specificMatched === otherScore.specificTotal &&
              srcScore.specificMatched === 0))
      }

      if (!shouldRedirectCrossFlow) continue

      const otherAlreadyHasValidUpdate = rawUpdates.some((other, otherIdx) => {
        if (otherIdx === uIdx || !other || typeof other !== 'object' || Array.isArray(other)) {
          return false
        }
        const oRec = other as {
          flowIndex?: number
          blockKey?: string
          enabled?: boolean
          model?: string
          params?: Record<string, unknown>
        }
        const oFlow = typeof oRec.flowIndex === 'number' ? oRec.flowIndex : 0
        if (oFlow !== otherFlowIdx || String(oRec.blockKey ?? '') !== bKey) return false
        if (typeof oRec.model === 'string' && oRec.model.trim()) return true
        if (oRec.enabled === false) return true
        if (oRec.params && typeof oRec.params === 'object' && !Array.isArray(oRec.params)) {
          const oScore = scoreFxParamMatch(otherModelId, oRec.params)
          return oScore.total === 0 || oScore.matched / oScore.total >= 0.5
        }
        return oRec.enabled === true
      })

      if (!otherAlreadyHasValidUpdate) {
        ;(rawUpd as Record<string, unknown>).flowIndex = otherFlowIdx
        warnings.push(
          `Redirected cross-flow update from ${fIdx}:${bKey} (${srcModelId ?? 'missing'}) to ${otherFlowIdx}:${bKey} (${otherModelId}) based on parameter signature match.`
        )
      }
    }

    // Pre-pass A2: Disambiguate duplicate same-coordinate `{ flowIndex: f, blockKey: k, enabled: false }` +
    // `{ flowIndex: f, blockKey: k, params: {...} }` pairs when `(1-f):k` is an active untouched FX block
    // (e.g. `0:b13` Parametric EQ tuned while `0:b13` bare disable was meant for `1:b13` Optical Tremolo).
    for (let uIdx = 0; uIdx < rawUpdates.length; uIdx++) {
      const rawUpd = rawUpdates[uIdx]
      if (!rawUpd || typeof rawUpd !== 'object' || Array.isArray(rawUpd)) continue
      const uRec = rawUpd as Record<string, unknown>
      if (uRec.enabled !== false) continue
      if (typeof uRec.model === 'string' && uRec.model.trim()) continue
      const uParams =
        uRec.params && typeof uRec.params === 'object' && !Array.isArray(uRec.params)
          ? (uRec.params as Record<string, unknown>)
          : undefined
      const hasDspKeys = Boolean(
        uParams &&
          Object.keys(uParams).some((k) => {
            const kl = k.toLowerCase()
            return kl !== '@enabled' && kl !== 'enabled' && kl !== 'enable'
          })
      )
      if (hasDspKeys) continue

      const fIdx = typeof uRec.flowIndex === 'number' ? uRec.flowIndex : 0
      if (fIdx !== 0 && fIdx !== 1) continue
      const otherFlowIdx = 1 - fIdx
      const bKey = String(uRec.blockKey ?? '')
      if (!bKey) continue

      const srcBlock = doc.preset.flow[fIdx]?.[bKey]
      const otherBlock = doc.preset.flow[otherFlowIdx]?.[bKey]
      if (!srcBlock || !otherBlock || otherBlock.type !== 'fx') continue
      if ((otherBlock['@enabled']?.value ?? true) !== true) continue

      const otherHasAnyUpdate = rawUpdates.some((cand, cIdx) => {
        if (cIdx === uIdx || !cand || typeof cand !== 'object' || Array.isArray(cand)) return false
        const cRec = cand as Record<string, unknown>
        const cFlow = typeof cRec.flowIndex === 'number' ? cRec.flowIndex : 0
        return cFlow === otherFlowIdx && String(cRec.blockKey ?? '') === bKey
      })
      if (otherHasAnyUpdate) continue

      const srcModelId = srcBlock.slot?.[0]?.model
      const matchingTuneEntries = rawUpdates.filter((cand, cIdx) => {
        if (cIdx === uIdx || !cand || typeof cand !== 'object' || Array.isArray(cand)) return false
        const cRec = cand as Record<string, unknown>
        const cFlow = typeof cRec.flowIndex === 'number' ? cRec.flowIndex : 0
        if (cFlow !== fIdx || String(cRec.blockKey ?? '') !== bKey) return false
        if (cRec.enabled === false) return false
        if (!cRec.params || typeof cRec.params !== 'object' || Array.isArray(cRec.params)) return false
        const sc = scoreFxParamMatch(srcModelId, cRec.params as Record<string, unknown>)
        return sc.total >= 1 && sc.matched / sc.total >= 0.5
      }) as Array<Record<string, unknown>>

      if (matchingTuneEntries.length >= 1) {
        uRec.flowIndex = otherFlowIdx
        for (const tEntry of matchingTuneEntries) {
          if (srcBlock['@enabled']?.value === false && typeof tEntry.enabled !== 'boolean') {
            tEntry.enabled = true
          }
        }
        warnings.push(
          `Redirected duplicate cross-flow disable from ${fIdx}:${bKey} (${srcModelId ?? 'fx'}) to active ${otherFlowIdx}:${bKey} (${otherBlock.slot?.[0]?.model ?? 'fx'}) while keeping ${fIdx}:${bKey} enabled.`
        )
      }
    }
  }

  // Pre-pass B (Quirk 1): Hoist nested `params.Enabled` / `params.enabled` / `params['@enabled']`
  // (and non-schema `params.Enable` / `params.enable`) onto top-level `u.enabled` before duplicate-FX
  // checks and DSP parameter validation run, preserving real DSP `enable`/`Enable` keys on Split/Join
  // and `VIC_FeedbackSim`.
  const parseNestedEnabledBool = (rawVal: unknown): boolean | undefined => {
    if (typeof rawVal === 'boolean') return rawVal
    if (rawVal === 1 || rawVal === 0) return rawVal === 1
    if (typeof rawVal === 'string') {
      const l = rawVal.trim().toLowerCase()
      if (l === 'true' || l === 'on' || l === '1') return true
      if (l === 'false' || l === 'off' || l === '0') return false
    }
    return undefined
  }

  // [hx-locked-adapt-e2e-v5-9f-s3]
  const rawOmittedEnabledCoords = new Set<string>()
  for (const rawUpd of rawUpdates) {
    if (!rawUpd || typeof rawUpd !== 'object' || Array.isArray(rawUpd)) continue
    const uRec = rawUpd as Record<string, unknown>
    if (typeof uRec.enabled === 'boolean') continue
    const pRec =
      uRec.params && typeof uRec.params === 'object' && !Array.isArray(uRec.params)
        ? (uRec.params as Record<string, unknown>)
        : undefined
    const hasNestedEnableKey = Boolean(
      pRec &&
        Object.keys(pRec).some((k) => {
          const kl = k.toLowerCase()
          return kl === '@enabled' || kl === 'enabled' || kl === 'enable'
        })
    )
    if (!hasNestedEnableKey) {
      const fIdx0 = typeof uRec.flowIndex === 'number' ? uRec.flowIndex : 0
      const bKey0 = String(uRec.blockKey ?? '')
      if (bKey0) rawOmittedEnabledCoords.add(`${fIdx0}:${bKey0}`)
    }
  }

  for (const rawUpd of rawUpdates) {
    if (!rawUpd || typeof rawUpd !== 'object' || Array.isArray(rawUpd)) continue
    const uRec = rawUpd as Record<string, unknown>
    if (!uRec.params || typeof uRec.params !== 'object' || Array.isArray(uRec.params)) continue
    const pObj = uRec.params as Record<string, unknown>

    const fIdx = typeof uRec.flowIndex === 'number' ? uRec.flowIndex : 0
    const bKey = String(uRec.blockKey ?? '')
    const sIdx = typeof uRec.slotIndex === 'number' ? uRec.slotIndex : 0
    const blk = doc.preset.flow[fIdx]?.[bKey]
    const effectiveModelId =
      !lockStructure && typeof uRec.model === 'string' && uRec.model.trim()
        ? uRec.model.trim()
        : blk?.slot?.[sIdx]?.model
    const mEntry = effectiveModelId ? getModel(effectiveModelId) : undefined

    for (const k of Object.keys(pObj)) {
      const kl = k.toLowerCase()
      if (kl !== '@enabled' && kl !== 'enabled' && kl !== 'enable') continue
      if (kl === 'enable') {
        if (blk?.type === 'split' || blk?.type === 'join') continue
        if (mEntry && Object.keys(mEntry.params).some((pk) => pk.toLowerCase() === 'enable')) {
          continue
        }
      } else if (mEntry && k in mEntry.params) {
        continue
      }

      const parsedBool = parseNestedEnabledBool(pObj[k])
      if (parsedBool !== undefined) {
        if (typeof uRec.enabled !== 'boolean') {
          uRec.enabled = parsedBool
        }
        delete pObj[k]
      }
    }

    // Expand nested `params.slot0` / `params.slot1` objects on Dual-Cab updates into proper `slotIndex: 0 | 1` entries
    if (blk?.type === 'cab' && uRec.slotIndex === undefined) {
      const s0Obj =
        pObj.slot0 && typeof pObj.slot0 === 'object' && !Array.isArray(pObj.slot0)
          ? (pObj.slot0 as Record<string, unknown>)
          : undefined
      const s1Obj =
        pObj.slot1 && typeof pObj.slot1 === 'object' && !Array.isArray(pObj.slot1)
          ? (pObj.slot1 as Record<string, unknown>)
          : undefined
      if (s0Obj || s1Obj) {
        delete pObj.slot0
        delete pObj.slot1
        if (s0Obj && s1Obj) {
          uRec.slotIndex = 0
          uRec.params = { ...pObj, ...s0Obj }
          rawUpdates.push({
            flowIndex: fIdx,
            blockKey: bKey,
            slotIndex: 1,
            params: { ...s1Obj },
          })
          continue
        } else if (s0Obj) {
          uRec.slotIndex = 0
          uRec.params = { ...pObj, ...s0Obj }
          continue
        } else if (s1Obj) {
          uRec.slotIndex = 1
          uRec.params = { ...pObj, ...s1Obj }
          continue
        }
      }
    }

    if (Object.keys(pObj).length === 0) {
      delete uRec.params
    }
  }

  // Duplicate-FX targeting, wrong-blockKey sibling redirect & pitch-first clarification (Scenario 4)
  const currentDecoded = decodeHspString(serializeHspDocument(doc))
  const earlyRecentUserText =
    opts.messages && opts.messages.length > 0
      ? opts.messages
          .filter((m) => m.role === 'user')
          .slice(-2)
          .map((m) => stripPresetContext(m.content))
          .join('\n')
      : strippedLatestUserMsg
  if (
    lockStructure &&
    userRequestsWdwTopology(earlyRecentUserText) &&
    currentDecoded.ok &&
    !currentDecoded.summary?.topology?.isWdwFamily
  ) {
    return buildLockedTopologyRefusal(currentDecoded.summary, doc.meta.name)
  }
  if (insertedParallelPath1Fx.length > 0) {
    for (let uIdx = 0; uIdx < rawUpdates.length; uIdx++) {
      const rawUpd = rawUpdates[uIdx]
      if (!rawUpd || typeof rawUpd !== 'object' || Array.isArray(rawUpd)) continue
      const uRec = rawUpd as Record<string, unknown>
      if (uRec.enabled === false) continue
      const pObj =
        uRec.params && typeof uRec.params === 'object' && !Array.isArray(uRec.params)
          ? (uRec.params as Record<string, unknown>)
          : undefined
      if (!pObj) continue
      const mixVal =
        typeof pObj.Mix === 'number'
          ? pObj.Mix
          : typeof pObj.mix === 'number'
            ? pObj.mix
            : undefined
      if (mixVal === undefined || mixVal < 0.99) continue
      const fIdx = typeof uRec.flowIndex === 'number' ? uRec.flowIndex : 0
      const bKey = String(uRec.blockKey ?? '')
      const compKey = `${fIdx}:${bKey}`
      if (preInsertedFxBlockKeys.has(compKey) || preInsertedSplitJoinKeys.has(compKey)) continue
      const srcBlk = doc.preset.flow[fIdx]?.[bKey]
      if (!srcBlk || srcBlk.path !== 0 || srcBlk.type !== 'fx') continue
      const srcModel = srcBlk.slot?.[0]?.model ? getModel(srcBlk.slot[0].model) : undefined
      if (srcModel && !('Mix' in srcModel.params)) {
        blockedUpdateIndices.add(uIdx)
        warnings.push(
          `Skipped invalid kill-dry Mix update on Path A non-Mix block ${compKey} (${srcModel.model}).`
        )
        continue
      }
      const matchingInsertedB = insertedParallelPath1Fx.find(
        (it) => it.flowIndex === fIdx && !it.hadExplicitParams && it.category === srcModel?.category
      )
      if (matchingInsertedB) {
        uRec.blockKey = matchingInsertedB.blockKey
        matchingInsertedB.hadExplicitParams = true
        warnings.push(
          `Redirected kill-dry Mix=1.0 update from Path A ${compKey} (${srcModel?.model ?? 'fx'}) onto newly inserted Path B ${fIdx}:${matchingInsertedB.blockKey} (${matchingInsertedB.modelId}) to preserve dry Path A signal.`
        )
        continue
      }
      if (
        srcModel?.category === 'reverb' &&
        !insertedParallelPath1Fx.some((it) => it.flowIndex === fIdx && it.category === 'reverb') &&
        !/\b(?:100%\s*wet|kill[-\s]*dry)\s+reverb\b/i.test(earlyRecentUserText)
      ) {
        const insertedJoin = Object.entries(doc.preset.flow[fIdx] ?? {}).find(
          ([jk, jb]) => jb.type === 'join' && preInsertedSplitJoinKeys.has(`${fIdx}:${jk}`)
        )
        if (insertedJoin && typeof pObj.Level === 'number') {
          const joinParams = insertedJoin[1].slot?.[0]?.params
          if (joinParams && joinParams['B Level']?.value === 0) {
            joinParams['B Level'] = { value: Math.max(-60, Math.min(12, pObj.Level)) }
          }
        }
        blockedUpdateIndices.add(uIdx)
        warnings.push(
          `Preserved dry mix on serial Path A reverb ${compKey} (${srcModel.model}) during parallel Path B insertion.`
        )
      }
    }
  }
  if (insertBlocksInput.length > 0 && (insertedFxCategoriesByFlow.size > 0 || insertAnchorBlockKeys.size > 0)) {
    const cleanedBypassIntentText = earlyRecentUserText.replace(/\bkill[-\s]*dry\b/gi, '')
    const userExplicitlyDisablesBlock = (
      bKey: string,
      cat: string,
      modelId?: string
    ): boolean => {
      if (!cleanedBypassIntentText.trim()) return false
      const escKey = bKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const disableVerbRe = /\b(?:bypass(?:ed)?|disable(?:d)?|turn\s+off|shut\s+off|mute(?:d)?|deactivate(?:d)?|remove|delete|drop|without)\b/i
      if (escKey && new RegExp(`\\b${escKey}\\b`, 'i').test(cleanedBypassIntentText) && disableVerbRe.test(cleanedBypassIntentText)) {
        return true
      }
      if (modelId) {
        const escMod = modelId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        if (new RegExp(`\\b${escMod}\\b`, 'i').test(cleanedBypassIntentText) && disableVerbRe.test(cleanedBypassIntentText)) {
          return true
        }
      }
      const catPatterns: Record<string, RegExp> = {
        eq: /\b(?:eq|equalizer|parametric)\b/i,
        reverb: /\b(?:reverb|plate|hall|room|spring|chamber|shimmer)\b/i,
        delay: /\b(?:delay|echo)\b/i,
        modulation: /\b(?:chorus|flanger|phaser|tremolo|vibrato|rotary|modulation)\b/i,
        dynamics: /\b(?:comp(?:ressor)?|gate|limiter)\b/i,
        distortion: /\b(?:drive|overdrive|distortion|fuzz|boost|minotaur)\b/i,
        amp: /\b(?:amp(?:lifier)?|preamp)\b/i,
        cab: /\b(?:cab(?:inet)?|ir)\b/i,
      }
      const catRe = catPatterns[cat]
      if (!catRe) return false
      const clauses = cleanedBypassIntentText.split(/[.!?;\n]+/)
      return clauses.some(
        (cl) =>
          catRe.test(cl) &&
          (disableVerbRe.test(cl) || /\bno\s+(?:eq|reverb|delay|echo|chorus|modulation|comp(?:ressor)?|drive|distortion)\b/i.test(cl))
      )
    }

    for (let uIdx = 0; uIdx < rawUpdates.length; uIdx++) {
      if (blockedUpdateIndices.has(uIdx)) continue
      const rawUpd = rawUpdates[uIdx]
      if (!rawUpd || typeof rawUpd !== 'object' || Array.isArray(rawUpd)) continue
      const uRec = rawUpd as Record<string, unknown>
      if (uRec.enabled !== false) continue
      if (typeof uRec.model === 'string' && uRec.model.trim()) continue
      const fIdx = typeof uRec.flowIndex === 'number' ? uRec.flowIndex : 0
      const bKey = String(uRec.blockKey ?? '')
      const compKey = `${fIdx}:${bKey}`
      if (preInsertedFxBlockKeys.has(compKey) || preInsertedSplitJoinKeys.has(compKey)) continue
      if (!insertedFxCategoriesByFlow.has(fIdx) && !insertAnchorBlockKeys.has(compKey)) continue
      const srcBlk = doc.preset.flow[fIdx]?.[bKey]
      if (!srcBlk || (srcBlk['@enabled']?.value ?? true) === false) continue
      if (
        srcBlk.type === 'input' ||
        srcBlk.type === 'output' ||
        srcBlk.type === 'split' ||
        srcBlk.type === 'join'
      ) {
        continue
      }
      const srcModelId = srcBlk.slot?.[0]?.model
      const srcCat = (srcModelId ? getModel(srcModelId)?.category : undefined) ?? srcBlk.type
      const isAnchor = insertAnchorBlockKeys.has(compKey)
      const isReplacedSameCategory =
        !isAnchor && Boolean(insertedFxCategoriesByFlow.get(fIdx)?.has(srcCat))
      if (isReplacedSameCategory) continue
      if (userExplicitlyDisablesBlock(bKey, srcCat, srcModelId)) continue

      const hasOtherParams = Boolean(
        uRec.params &&
          typeof uRec.params === 'object' &&
          !Array.isArray(uRec.params) &&
          Object.keys(uRec.params as Record<string, unknown>).length > 0
      )
      if (hasOtherParams) {
        delete uRec.enabled
      } else {
        blockedUpdateIndices.add(uIdx)
      }
      warnings.push(
        `Preserved active block ${compKey} (${srcModelId ?? srcBlk.type}) during parallel insertion because bypassing it was not requested.`
      )
    }
  }
  if (currentDecoded.ok && currentDecoded.summary) {
    const duplicateGroups = findDuplicateCategoryGroups(currentDecoded.summary)
      .map((g) => ({
        ...g,
        blocks: g.blocks.filter((b) => !preInsertedFxBlockKeys.has(`${b.flowIndex}:${b.blockKey}`)),
      }))
      .filter((g) => g.blocks.length >= 2)

    type ReferencedDuplicateEntry = {
      idx: number
      u: {
        flowIndex?: number
        blockKey?: string
        enabled?: boolean
        model?: string
        params?: unknown
      }
      key: string
    }

    const evaluatedGroups = duplicateGroups
      .map((group) => {
        const groupKeyMap = new Map(
          group.blocks.map((b) => [`${b.flowIndex}:${b.blockKey}`, b])
        )
        const referencedEntries: ReferencedDuplicateEntry[] = []

        rawUpdates.forEach((upd, idx) => {
          if (!upd || typeof upd !== 'object') return
          const u = upd as ReferencedDuplicateEntry['u']
          const key = `${typeof u.flowIndex === 'number' ? u.flowIndex : 0}:${String(u.blockKey ?? '')}`
          if (
            groupKeyMap.has(key) &&
            (typeof u.enabled === 'boolean' ||
              typeof u.model === 'string' ||
              (u.params && typeof u.params === 'object'))
          ) {
            referencedEntries.push({ idx, u, key })
          }
        })

        if (referencedEntries.length === 0) return null
        const intent = analyzeDuplicateTargetIntent(intentInput, group)
        return { group, groupKeyMap, referencedEntries, intent }
      })
      .filter((g): g is NonNullable<typeof g> => g !== null)

    const buildClarificationResponse = (group: DuplicateCategoryGroup) => ({
      ok: false,
      needsClarification: true,
      category: group.category,
      candidates: group.blocks.map((b) => ({
        flowIndex: b.flowIndex,
        blockKey: b.blockKey,
        modelId: b.modelId,
        currentlyEnabled: b.enabled,
      })),
      instruction:
        group.category === 'pitch'
          ? 'STOP calling tools. Ask the user which specific pitch block from the active preset they want to use (e.g., Poly for full-chord/whole-guitar detuning vs. Mono for single-note solos/whammy sweeps), listing each candidate modelId, blockKey, and current ON/OFF state.'
          : 'STOP calling tools. Ask the user which specific block from the active preset they want to enable/disable/tweak, listing each candidate modelId, blockKey, and current ON/OFF state.',
    })

    // Pass 1: Explicitly ambiguous user requests first (with `pitch` prioritized ahead of `delay`, etc.)
    for (const { group, referencedEntries, intent } of evaluatedGroups) {
      if (intent.status !== 'ambiguous') continue
      const disabledCount = group.blocks.filter((b) => !b.enabled).length
      const triesToEnable = referencedEntries.some(({ u }) => u.enabled === true)
      if (
        group.blocks.length >= 2 &&
        (group.category === 'pitch' || !triesToEnable || disabledCount >= 2)
      ) {
        return buildClarificationResponse(group)
      }
    }

    // Pass 2: Handle `explicit` targets (including wrong-blockKey sibling redirect) and `none` groups
    for (const { group, groupKeyMap, referencedEntries, intent } of evaluatedGroups) {
      if (intent.status === 'explicit') {
        const matchedSet = new Set(intent.matchedBlockKeys)
        const disableSet = new Set(intent.explicitDisableKeys)
        for (const dk of intent.explicitDisableKeys) {
          allExplicitDisableKeys.add(dk)
        }

        // Wrong-blockKey sibling redirect:
        // When the user unambiguously named 1 target block (e.g. `0:b14` WhamMono), no active update
        // targets `0:b14`, and 1 active update mistakenly targeted an unrequested sibling (`0:b04`),
        // redirect that update onto the requested target block instead of leaving both blocks OFF.
        if (intent.matchedBlockKeys.length === 1) {
          const targetCompKey = intent.matchedBlockKeys[0]
          const targetOrigBlock = groupKeyMap.get(targetCompKey)
          const hasActiveTargetEntry = referencedEntries.some(
            (e) =>
              e.key === targetCompKey &&
              (e.u.enabled === true ||
                (e.u.enabled !== false &&
                  (Boolean(e.u.params && typeof e.u.params === 'object') ||
                    typeof e.u.model === 'string')))
          )
          const misaddressedCandidates = referencedEntries.filter((e) => {
            if (matchedSet.has(e.key)) return false
            const origSibling = groupKeyMap.get(e.key)
            if (!origSibling) return false
            return e.u.enabled === true || (!origSibling.enabled && e.u.enabled !== false)
          })

          if (targetOrigBlock && !hasActiveTargetEntry && misaddressedCandidates.length === 1) {
            const misEntry = misaddressedCandidates[0]
            const misOrigBlock = groupKeyMap.get(misEntry.key)
            const targetUpdateObj = rawUpdates[misEntry.idx]
            if (targetUpdateObj && typeof targetUpdateObj === 'object') {
              ;(targetUpdateObj as Record<string, unknown>).flowIndex = targetOrigBlock.flowIndex
              ;(targetUpdateObj as Record<string, unknown>).blockKey = targetOrigBlock.blockKey
              // If the LLM also sent a swapped `enabled: false` on the requested target block, move that
              // explicit disable onto the unrequested sibling so the requested block stays ON.
              if (!disableSet.has(targetCompKey) && misOrigBlock) {
                for (const other of referencedEntries) {
                  if (other.idx !== misEntry.idx && other.key === targetCompKey && other.u.enabled === false) {
                    const otherObj = rawUpdates[other.idx]
                    if (otherObj && typeof otherObj === 'object') {
                      ;(otherObj as Record<string, unknown>).flowIndex = misOrigBlock.flowIndex
                      ;(otherObj as Record<string, unknown>).blockKey = misOrigBlock.blockKey
                      other.key = `${misOrigBlock.flowIndex}:${misOrigBlock.blockKey}`
                    }
                  }
                }
              }
              const fromLabel = misOrigBlock
                ? `${misOrigBlock.flowIndex}:${misOrigBlock.blockKey} (${misOrigBlock.modelId})`
                : misEntry.key
              misEntry.key = targetCompKey
              warnings.push(
                `Redirected ${group.category} update from unrequested sibling ${fromLabel} to requested ${targetCompKey} (${targetOrigBlock.modelId}).`
              )
            }
          }
        }

        const targetLabels =
          intent.matchedBlockKeys.length > 0
            ? intent.matchedBlockKeys
                .map((k) => {
                  const b = groupKeyMap.get(k)
                  return b ? `${k} (${b.modelId})` : k
                })
                .join(', ')
            : `disabling ${intent.explicitDisableKeys
                .map((k) => {
                  const b = groupKeyMap.get(k)
                  return b ? `${k} (${b.modelId})` : k
                })
                .join(', ')}`

        for (const { idx, u, key } of referencedEntries) {
          if (matchedSet.has(key)) continue
          const origBlock = groupKeyMap.get(key)
          if (!origBlock) continue

          if (u.enabled === true) {
            blockedUpdateIndices.add(idx)
            skippedUnrequestedSiblings.push(
              `Skipped ${key} (${origBlock.modelId}): user specifically targeted ${targetLabels}`
            )
          } else if (u.enabled === false) {
            // Allow explicit disable (enabled === false), but avoid mutating params on an unrequested sibling
            if (u.params && typeof u.params === 'object') {
              stripParamsUpdateIndices.add(idx)
            }
          } else if (!origBlock.enabled || disableSet.has(key)) {
            blockedUpdateIndices.add(idx)
            skippedUnrequestedSiblings.push(
              `Skipped ${key} (${origBlock.modelId}): user specifically targeted ${targetLabels}`
            )
          }
        }
      } else if (intent.status === 'none') {
        if (group.category === 'pitch') {
          // Option B non-destructive pitch guard: when the user did NOT ask for pitch/detuning,
          // keep bypassed pitch blocks OFF without aborting the rest of the preset save.
          for (const { idx, u, key } of referencedEntries) {
            const origBlock = groupKeyMap.get(key)
            if (!origBlock) continue
            if (u.enabled === true || (!origBlock.enabled && u.enabled !== false)) {
              blockedUpdateIndices.add(idx)
              skippedUnrequestedSiblings.push(
                `Kept pitch block ${key} (${origBlock.modelId}) OFF: user did not request pitch shifting/detuning`
              )
              warnings.push(
                `Kept pitch block ${key} (${origBlock.modelId}) OFF because the user did not ask to detune; report the song's tuning and offer PolyWham/WhamMono in your summary.`
              )
            }
          }
          continue
        }

        const enablingDisabledKeys = new Set<string>()
        for (const { u, key } of referencedEntries) {
          if (u.enabled !== true) continue
          const origBlock = groupKeyMap.get(key)
          if (origBlock && !origBlock.enabled) {
            enablingDisabledKeys.add(key)
          }
        }
        if (enablingDisabledKeys.size >= 2) {
          return buildClarificationResponse(group)
        }
      }
    }

    // Same-flow signature-based FX misaddressing redirect (fixes Flow-1 cross-block mix-ups such as
    // sending Tremolo `Intensity`/`Spread` params to `1:b06` Rotary or Reverb `Predelay`/`Decay`/`RoomSize`
    // params to `1:b13` Tremolo). Only forbid redirecting INTO unrequested explicit-duplicate siblings or
    // bypassed pitch blocks when the user did not request pitch/detuning.
    const forbiddenRedirectTargetKeys = new Set<string>()
    for (const group of duplicateGroups) {
      const grpIntent = analyzeDuplicateTargetIntent(intentInput, group)
      if (grpIntent.status === 'explicit') {
        const allowedSet = new Set(grpIntent.matchedBlockKeys)
        for (const b of group.blocks) {
          const k = `${b.flowIndex}:${b.blockKey}`
          if (!allowedSet.has(k)) {
            forbiddenRedirectTargetKeys.add(k)
          }
        }
      } else if (grpIntent.status === 'none' && group.category === 'pitch') {
        for (const b of group.blocks) {
          if (!b.enabled) {
            forbiddenRedirectTargetKeys.add(`${b.flowIndex}:${b.blockKey}`)
          }
        }
      }
    }

    for (let uIdx = 0; uIdx < rawUpdates.length; uIdx++) {
      if (blockedUpdateIndices.has(uIdx) || stripParamsUpdateIndices.has(uIdx)) continue
      const rawUpd = rawUpdates[uIdx]
      if (!rawUpd || typeof rawUpd !== 'object' || Array.isArray(rawUpd)) continue
      const uRec = rawUpd as {
        flowIndex?: number
        blockKey?: string
        slotIndex?: number
        enabled?: boolean
        model?: string
        params?: Record<string, unknown>
      }
      if (typeof uRec.model === 'string' && uRec.model.trim()) continue
      if (typeof uRec.slotIndex === 'number' && uRec.slotIndex > 0) continue
      if (!uRec.params || typeof uRec.params !== 'object' || Array.isArray(uRec.params)) continue

      const fIdx = typeof uRec.flowIndex === 'number' ? uRec.flowIndex : 0
      const bKey = String(uRec.blockKey ?? '')

      const flowObj = doc.preset.flow[fIdx]
      const srcBlock = flowObj?.[bKey]
      if (!srcBlock || srcBlock.type !== 'fx') continue
      const srcModelId = srcBlock.slot?.[0]?.model
      const srcScore = scoreFxParamMatch(srcModelId, uRec.params)
      if (
        srcScore.total < 3 ||
        srcScore.matched / srcScore.total >= 0.6 ||
        srcScore.total - srcScore.matched < 2
      ) {
        continue
      }

      const exactCandidates: Array<{ candKey: string; candModelId: string }> = []
      for (const [candKey, candBlock] of Object.entries(flowObj)) {
        if (candKey === bKey || candBlock.type !== 'fx') continue
        if (forbiddenRedirectTargetKeys.has(`${fIdx}:${candKey}`)) continue
        const candModelId = candBlock.slot?.[0]?.model
        if (!candModelId) continue
        const candScore = scoreFxParamMatch(candModelId, uRec.params)
        if (
          candScore.total >= 3 &&
          candScore.matched === candScore.total &&
          candScore.matched >= srcScore.matched + 2
        ) {
          exactCandidates.push({ candKey, candModelId })
        }
      }

      if (exactCandidates.length !== 1) continue
      const { candKey, candModelId } = exactCandidates[0]

      // Ensure no other active update in this batch already supplies valid params (or model/disable) for candKey
      const candAlreadyHasValidUpdate = rawUpdates.some((other, otherIdx) => {
        if (otherIdx === uIdx || blockedUpdateIndices.has(otherIdx)) return false
        if (!other || typeof other !== 'object' || Array.isArray(other)) return false
        const oRec = other as {
          flowIndex?: number
          blockKey?: string
          enabled?: boolean
          model?: string
          params?: Record<string, unknown>
        }
        const oFlow = typeof oRec.flowIndex === 'number' ? oRec.flowIndex : 0
        if (oFlow !== fIdx || String(oRec.blockKey ?? '') !== candKey) return false
        if (typeof oRec.model === 'string' && oRec.model.trim()) return true
        if (oRec.enabled === false) return true
        if (oRec.params && typeof oRec.params === 'object' && !Array.isArray(oRec.params)) {
          const oScore = scoreFxParamMatch(candModelId, oRec.params)
          return oScore.total === 0 || oScore.matched / oScore.total >= 0.5
        }
        return oRec.enabled === true
      })

      if (!candAlreadyHasValidUpdate) {
        ;(rawUpd as Record<string, unknown>).blockKey = candKey
        warnings.push(
          `Redirected misaddressed FX update from ${fIdx}:${bKey} (${srcModelId ?? 'unknown'}) to ${fIdx}:${candKey} (${candModelId}) based on exact parameter signature match.`
        )
      }
    }
  }

  if (typeof input.name === 'string' && input.name.trim()) {
    doc.meta.name = input.name.trim()
  }
  if (typeof input.tempo === 'number' && Number.isFinite(input.tempo)) {
    const clampedTempo = Number(Math.min(300, Math.max(20, input.tempo)).toFixed(2))
    doc.preset.params.tempo = clampedTempo
    if (Array.isArray(doc.preset.snapshots)) {
      for (const snap of doc.preset.snapshots) {
        if (snap && typeof snap === 'object') {
          snap.tempo = clampedTempo
        }
      }
    }
  }

  const activeSnap =
    typeof doc.preset?.params?.activesnapshot === 'number' &&
    Number.isInteger(doc.preset.params.activesnapshot)
      ? doc.preset.params.activesnapshot
      : 0

  const recentUserIntentText =
    opts.messages && opts.messages.length > 0
      ? opts.messages
          .filter((m) => m.role === 'user')
          .slice(-2)
          .map((m) => stripPresetContext(m.content))
          .join('\n')
      : strippedLatestUserMsg

  const userExplicitlyMentionsCabPan = /\b(pan|panned|panning|center|mono\s+cab)\b/i.test(
    strippedLatestUserMsg
  )
  const userExplicitlyMentionsPolarity =
    /\b(polarity|phase|invert|inverted|out\s+of\s+phase)\b/i.test(recentUserIntentText) ||
    userRequestsPhaseInvertedRecipe(recentUserIntentText)
  const userExplicitlyWantsSymmetricWhammy = userRequestsSymmetricWhammyBar(recentUserIntentText)
  const userExplicitlyWantsWhammyDryStart = userRequestsWhammyDryStart(recentUserIntentText)
  const userExplicitlyWantsWdw = userRequestsWdwTopology(recentUserIntentText)
  const wetDelayIntent = parseExplicitWetAndDelayIntent(strippedLatestUserMsg || recentUserIntentText)
  const userMentionsWah = userExplicitlyTargetsFlow0DryBlock(
    strippedLatestUserMsg,
    '',
    'wah',
    undefined
  )
  const touchedDualCabBlocks = new Map<
    string,
    { flowIdx: number; blockKey: string; explicitPositiveDelaySlots: Set<number> }
  >()
  const touchedSplitJoinKeys = new Set<string>(preInsertedSplitJoinKeys)
  const touchedFxBlockKeys = new Set<string>(preInsertedFxBlockKeys)
  const explicitlySetParamKeysByBlock = new Map<string, Set<string>>()

  const setSyncedHarnessTrails = (blk: HspBlock, trailsVal: boolean) => {
    const prevHarness = (blk.harness ?? {}) as {
      params?: Record<string, HspParamValue>
      [key: string]: unknown
    }
    const prevHarnessParams = prevHarness.params ?? {}
    const prevTrails = prevHarnessParams.Trails
    const nextTrails: HspParamValue = { ...(prevTrails ?? {}), value: trailsVal }
    if (
      prevTrails &&
      Array.isArray(prevTrails.snapshots) &&
      activeSnap >= 0 &&
      activeSnap < prevTrails.snapshots.length
    ) {
      const snaps = [...prevTrails.snapshots]
      snaps[activeSnap] = trailsVal
      nextTrails.snapshots = snaps
    }
    ;(blk as unknown as { harness: Record<string, unknown> }).harness = {
      ...prevHarness,
      params: {
        ...prevHarnessParams,
        Trails: nextTrails,
      },
    }
  }

  for (let updIdx = 0; updIdx < rawUpdates.length; updIdx++) {
    if (blockedUpdateIndices.has(updIdx)) continue
    const upd = rawUpdates[updIdx]
    if (!upd || typeof upd !== 'object') continue
    const u = upd as {
      flowIndex?: number
      blockKey?: string
      slotIndex?: number
      enabled?: boolean
      model?: string
      params?: Record<string, unknown>
    }
    const flowIdx = typeof u.flowIndex === 'number' ? u.flowIndex : 0
    const blockKey = String(u.blockKey ?? '')
    const flow = doc.preset.flow[flowIdx]
    const block = flow?.[blockKey]

    if (!block) {
      skippedStructuralEdits.push(`Block ${flowIdx}:${blockKey} not found`)
      continue
    }

    const isInputOrOutputBlock = block.type === 'input' || block.type === 'output'
    const isSplitOrJoinBlock = block.type === 'split' || block.type === 'join'
    const isRoutingBlock = isInputOrOutputBlock || isSplitOrJoinBlock

    // Protect Flow 0 Dry-Core blocks (Wah, Drive, Amp, Dual Cab, EQ, Pitch) from unrequested collateral edits during 2-flow W/D/W conversions
    if (userExplicitlyWantsWdw && doc.preset.flow.length === 2 && flowIdx === 0 && !isRoutingBlock) {
      const curBlkModel = block.slot?.[0]?.model
      const curBlkEntry = curBlkModel ? getModel(curBlkModel) : undefined
      const curEnabled = block['@enabled']?.value ?? true
      const hasParamsOrModel =
        (typeof u.model === 'string' && u.model.trim().length > 0) ||
        Boolean(u.params && typeof u.params === 'object' && Object.keys(u.params).length > 0)
      const changesBypass = typeof u.enabled === 'boolean' && u.enabled !== curEnabled
      if (!hasParamsOrModel && !changesBypass) {
        continue
      }
      if (
        !userExplicitlyTargetsFlow0DryBlock(
          strippedLatestUserMsg,
          blockKey,
          curBlkEntry?.category,
          curBlkModel
        )
      ) {
        warnings.push(
          `Preserved Flow 0 dry-core block 0:${blockKey} (${curBlkModel ?? block.type}) untouched during W/D/W conversion.`
        )
        continue
      }
    }

    let skipEnabledChangeOnLockedSplitJoin = false
    if (lockStructure && isInputOrOutputBlock) {
      const rawIoParams =
        u.params && typeof u.params === 'object' && !Array.isArray(u.params)
          ? (u.params as Record<string, unknown>)
          : undefined
      const hasNonStructuralIoParams = Boolean(
        rawIoParams &&
          Object.keys(rawIoParams).some((k) => {
            const kl = k.toLowerCase()
            return kl !== 'pan' && !kl.endsWith('pan') && kl !== '@enabled' && kl !== 'enabled'
          })
      )
      if (!hasNonStructuralIoParams) {
        skippedStructuralEdits.push(
          `Skipped routing block ${flowIdx}:${blockKey} (${block.type}) while lockStructure=true`
        )
        continue
      }
      skipEnabledChangeOnLockedSplitJoin = true
      if (typeof u.enabled === 'boolean' && u.enabled !== (block['@enabled']?.value ?? true)) {
        skippedStructuralEdits.push(
          `Skipped bypass change on ${flowIdx}:${blockKey} (${block.type}) while lockStructure=true`
        )
      }
    }

    // When lockStructure=true on split/join blocks, allow safe non-structural parameter tuning
    // (RouteTo, Frequency, Threshold, Attack, Decay, Reverse, A Level, B Level, Level), while
    // strictly blocking bypass toggles, model swaps, and stereo Pan/Balance changes — EXCEPT
    // on Split blocks during a dry-only request (evaluated whole-graph by enforceLockedDryOnlySplitException).
    if (lockStructure && isSplitOrJoinBlock && typeof u.enabled === 'boolean') {
      const curEnabledVal = block['@enabled']?.value ?? true
      const dryOnlyDeferSplitToggle =
        block.type === 'split' &&
        detectDryOnlyLockedSplitIntent(
          [recentUserIntentText, strippedLatestUserMsg, getActiveAcousticAuditContext().userText]
            .filter((s) => typeof s === 'string' && s.trim().length > 0)
            .join('\n')
        )
      if (dryOnlyDeferSplitToggle) {
        touchedSplitJoinKeys.add(`${flowIdx}:${blockKey}`)
        skipEnabledChangeOnLockedSplitJoin = true
      } else if (u.enabled !== curEnabledVal) {
        skippedStructuralEdits.push(
          `Skipped bypass change on ${flowIdx}:${blockKey} (${block.type}) while lockStructure=true`
        )
        touchedSplitJoinKeys.add(`${flowIdx}:${blockKey}`)
        skipEnabledChangeOnLockedSplitJoin = true
      }
    }

    // Scenario 6: Protect routing blocks from accidental bypass even when lockStructure=false
    if (!lockStructure && isRoutingBlock && u.enabled === false) {
      const mentionsRoutingKeyword =
        /\b(split|join|output|input|routing|path\s*2|flow\s*2|path\s*b)\b/i.test(
          strippedLatestUserMsg
        )
      const escapedKey = blockKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const mentionsExactBlockKey =
        escapedKey.length > 0 && new RegExp(`\\b${escapedKey}\\b`, 'i').test(strippedLatestUserMsg)

      if (!mentionsRoutingKeyword && !mentionsExactBlockKey) {
        skippedStructuralEdits.push(
          `Skipped disabling routing block ${flowIdx}:${blockKey} (${block.type}): user did not request routing/bypass changes`
        )
        if (isSplitOrJoinBlock) {
          touchedSplitJoinKeys.add(`${flowIdx}:${blockKey}`)
        }
        continue
      }
    }

    // Scenario 3a: Update @enabled.value and sync @enabled.snapshots[activeSnap] when present
    // [hx-locked-adapt-fixes-v5-9f-s2]
    const primarySlotForEnable = Array.isArray(block.slot) ? block.slot[0] : undefined
    let effectiveEnabledUpdate = u.enabled
    const combinedLockedAdaptIntent = [
      recentUserIntentText,
      strippedLatestUserMsg,
      getActiveAcousticAuditContext().userText,
    ]
      .filter((s) => typeof s === 'string' && s.trim().length > 0)
      .join('\n')
      .trim()
    const omittedExplicitEnableOnCoord =
      effectiveEnabledUpdate === undefined ||
      (effectiveEnabledUpdate === true && rawOmittedEnabledCoords.has(`${flowIdx}:${blockKey}`))
    if (
      lockStructure &&
      omittedExplicitEnableOnCoord &&
      (block['@enabled']?.value ?? true) === true &&
      typeof primarySlotForEnable?.model === 'string' &&
      Boolean(combinedLockedAdaptIntent)
    ) {
      const slotMod = primarySlotForEnable.model
      const isWahSlot = /^HD2_Wah/i.test(slotMod) || getModel(slotMod)?.category === 'wah'
      const isTremSlot = /^HD2_Tremolo/i.test(slotMod)
      if (isWahSlot || isTremSlot) {
        const isSongAdaptIntent =
          /\b(?:adapt|into|match|style\s+of|solo|tone\s+(?:of|on|in|from))\b/i.test(combinedLockedAdaptIntent) &&
          !/\b(?:like\s+a\s+stone|morello|audioslave|cochise|killing\s+in\s+the\s+name|bulls\s+on\s+parade)\b/i.test(
            combinedLockedAdaptIntent
          )
        const escapedBKey = blockKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        const namesExactBlockKey =
          escapedBKey.length > 0 && new RegExp(`\\b${escapedBKey}\\b`, 'i').test(combinedLockedAdaptIntent)
        const activeResearchBlob = getActiveAcousticAuditContext().researchText || ''

        if (isSongAdaptIntent && !namesExactBlockKey) {
          if (
            isWahSlot &&
            !/\b(?:wah|fassel|cry\s*baby|vox\s+wah|cocked|filter\s+sweep|(?:wah|expression)\s+pedals?)\b/i.test(
              combinedLockedAdaptIntent
            ) &&
            !/\b(?:wah|cry\s*baby)\b/i.test(activeResearchBlob)
          ) {
            u.enabled = false
            effectiveEnabledUpdate = false
            warnings.push(
              `Auto-bypassed inherited Wah ${flowIdx}:${blockKey} (${slotMod}) because neither prompt nor rig research requested an active/cocked wah.`
            )
          } else if (
            isTremSlot &&
            !/\b(?:trem(?:olo)?|puls(?:e|ing)|chop(?:py)?|helicopter|stutter)\b/i.test(combinedLockedAdaptIntent) &&
            !/\btremolo\b/i.test(activeResearchBlob) &&
            (Boolean(activeResearchBlob.trim()) ||
              /\b(?:peter\s+green|black\s+magic\s+woman|santana|clapton|woman\s+tone|slash|welcome\s+to\s+the\s+jungle|gilmour|comfortably\s+numb|hetfield|master\s+of\s+puppets|van\s+halen|malmsteen)\b/i.test(
                combinedLockedAdaptIntent
              ))
          ) {
            u.enabled = false
            effectiveEnabledUpdate = false
            warnings.push(
              `Auto-bypassed inherited Tremolo ${flowIdx}:${blockKey} (${slotMod}) because neither prompt nor rig research requested tremolo on this song.`
            )
          }
        }
      }
    }
    if (
      effectiveEnabledUpdate === true &&
      primarySlotForEnable?.model === 'VIC_DelayPolySustain' &&
      !userExplicitlyRequestsPolySustainOn(recentUserIntentText)
    ) {
      effectiveEnabledUpdate = false
      warnings.push(
        `Kept VIC_DelayPolySustain (${flowIdx}:${blockKey}) bypassed (OFF) by default so you can strike a note/chord first and trigger freeze manually (deactivating fades out via Trails=true).`
      )
    } else if (
      effectiveEnabledUpdate === true &&
      primarySlotForEnable?.model === 'VIC_FeedbackSim' &&
      !userExplicitlyRequestsFeedbackerOn(recentUserIntentText)
    ) {
      effectiveEnabledUpdate = false
      warnings.push(
        `Kept VIC_FeedbackSim (${flowIdx}:${blockKey}) bypassed (OFF) by default for on-demand/momentary feedback after hitting notes (specify EBow or "turn Feedbacker on" to start active).`
      )
    }
    if (typeof effectiveEnabledUpdate === 'boolean' && !skipEnabledChangeOnLockedSplitJoin) {
      const prevEnabled = block['@enabled'] ?? { value: effectiveEnabledUpdate }
      const nextEnabled: HspBlock['@enabled'] = {
        ...prevEnabled,
        value: effectiveEnabledUpdate,
      }
      if (
        Array.isArray(prevEnabled.snapshots) &&
        activeSnap >= 0 &&
        activeSnap < prevEnabled.snapshots.length
      ) {
        const nextSnaps = [...prevEnabled.snapshots]
        nextSnaps[activeSnap] = effectiveEnabledUpdate
        nextEnabled.snapshots = nextSnaps
      }
      block['@enabled'] = nextEnabled

      // Double-switch safeguard for VIC_FeedbackSim: sync internal `Enable` with effective block enabled state
      const explicitInternalEnableFalse =
        u.params &&
        typeof u.params === 'object' &&
        !Array.isArray(u.params) &&
        (u.params as Record<string, unknown>).Enable === false
      if (
        primarySlotForEnable?.model === 'VIC_FeedbackSim' &&
        primarySlotForEnable.params?.Enable
      ) {
        if (
          effectiveEnabledUpdate === true &&
          primarySlotForEnable.params.Enable.value === false &&
          !explicitInternalEnableFalse
        ) {
          const prevInternal = primarySlotForEnable.params.Enable
          const nextInternal: HspParamValue = { ...prevInternal, value: true }
          if (
            Array.isArray(prevInternal.snapshots) &&
            activeSnap >= 0 &&
            activeSnap < prevInternal.snapshots.length
          ) {
            const snaps = [...prevInternal.snapshots]
            snaps[activeSnap] = true
            nextInternal.snapshots = snaps
          }
          primarySlotForEnable.params.Enable = nextInternal
        } else if (effectiveEnabledUpdate === false && primarySlotForEnable.params.Enable.value === true) {
          primarySlotForEnable.params.Enable = { ...primarySlotForEnable.params.Enable, value: false }
        }
      }
      if (!isRoutingBlock && (effectiveEnabledUpdate === true || u.enabled === true)) {
        touchedFxBlockKeys.add(`${flowIdx}:${blockKey}`)
      }
    }

    if (stripParamsUpdateIndices.has(updIdx)) {
      continue
    }

    // Scenario 2: Cab 2-slot architecture — right-slot NO CAB clear & Single -> Dual Cab promotion
    const slotIdx = typeof u.slotIndex === 'number' ? u.slotIndex : 0
    let slotCount = Array.isArray(block.slot) ? block.slot.length : 0

    if (block.type === 'cab' && typeof u.model === 'string' && isRightSlotNoCabSpecifier(u.model)) {
      if (slotIdx === 0) {
        skippedStructuralEdits.push(
          `Rejected NO CAB on left cab slot (${flowIdx}:${blockKey} slotIndex 0) — NO CAB is allowed only on the right Cab slot (slotIndex 1)`
        )
        warnings.push(
          `Kept "${block.slot?.[0]?.model ?? 'cab'}" on ${flowIdx}:${blockKey} slot 0 because NO CAB can only be selected for the right Cab slot (slotIndex: 1).`
        )
        continue
      }
      if (slotIdx === 1) {
        if (lockStructure) {
          skippedStructuralEdits.push(
            `Skipped clearing right cab slot (NO CAB) on ${flowIdx}:${blockKey} while lockStructure=true`
          )
          continue
        }
        if (slotCount >= 2) {
          block.slot.splice(1)
          delete (block.slot[0] as unknown as Record<string, unknown>)['@enabled']
          block.harness = { '@enabled': { value: true } }
          touchedDualCabBlocks.delete(`${flowIdx}:${blockKey}`)
          const curPan0 = block.slot[0]?.params?.Pan?.value
          if (
            !userExplicitlyMentionsCabPan &&
            typeof curPan0 === 'number' &&
            Math.abs(curPan0 - 0.5) >= 0.25 &&
            block.slot[0]?.params
          ) {
            const prevPan = block.slot[0].params.Pan
            const nextPan: HspParamValue = { ...(prevPan ?? {}), value: 0.5 }
            if (prevPan && Array.isArray(prevPan.snapshots) && activeSnap >= 0 && activeSnap < prevPan.snapshots.length) {
              const snaps = [...prevPan.snapshots]
              snaps[activeSnap] = 0.5
              nextPan.snapshots = snaps
            }
            block.slot[0].params.Pan = nextPan
          }
          warnings.push(
            `Cleared right cab slot (NO CAB) on ${flowIdx}:${blockKey}, converting Dual Cab back to centered Single Cab.`
          )
        }
        continue
      }
    }

    let wasPromotedFromSingleCab = false
    if (block.type === 'cab' && slotIdx === 1 && slotCount === 1) {
      if (lockStructure) {
        skippedStructuralEdits.push(
          `Skipped adding second cab slot (slotIndex 1) on ${flowIdx}:${blockKey} while lockStructure=true`
        )
        continue
      }
      const seedRightModel = block.slot[0]?.model || 'HD2_CabMicIr_4x12BritV30WithPan'
      ;(block.slot[0] as unknown as Record<string, unknown>)['@enabled'] = true
      const curPan0 = block.slot[0]?.params?.Pan?.value
      if (
        !userExplicitlyMentionsCabPan &&
        typeof curPan0 === 'number' &&
        Math.abs(curPan0 - 0.5) < 0.05 &&
        block.slot[0]?.params
      ) {
        const prevPan = block.slot[0].params.Pan
        const nextPan: HspParamValue = { ...(prevPan ?? {}), value: 0.0 }
        if (prevPan && Array.isArray(prevPan.snapshots) && activeSnap >= 0 && activeSnap < prevPan.snapshots.length) {
          const snaps = [...prevPan.snapshots]
          snaps[activeSnap] = 0.0
          nextPan.snapshots = snaps
        }
        block.slot[0].params.Pan = nextPan
      }
      block.harness = {
        '@enabled': { value: true },
        params: {
          CpuMonitor: { value: false },
          EvtIdx: { value: -1 },
          bypass: { value: false },
          dual: { value: true },
          upper: { value: true },
        },
      }
      block.slot.push({
        ...({ '@enabled': true } as Record<string, unknown>),
        model: seedRightModel,
        params: buildHydratedParamMap(seedRightModel, { Pan: 1.0 }),
      } as HspBlock['slot'][number])
      slotCount = block.slot.length
      wasPromotedFromSingleCab = true
      const dcKey = `${flowIdx}:${blockKey}`
      if (!touchedDualCabBlocks.has(dcKey)) {
        touchedDualCabBlocks.set(dcKey, {
          flowIdx,
          blockKey,
          explicitPositiveDelaySlots: new Set<number>(),
        })
      }
      warnings.push(
        `Promoted Single Cab ${flowIdx}:${blockKey} to Dual Cab in place (added right slot 1).`
      )
    }

    const rollbackSingleCabPromotionIfNeeded = () => {
      if (wasPromotedFromSingleCab && block.slot.length >= 2) {
        block.slot.splice(1)
        delete (block.slot[0] as unknown as Record<string, unknown>)['@enabled']
        block.harness = { '@enabled': { value: true } }
        touchedDualCabBlocks.delete(`${flowIdx}:${blockKey}`)
      }
    }

    if (!Number.isInteger(slotIdx) || slotIdx < 0 || slotIdx >= slotCount) {
      if (u.slotIndex !== undefined) {
        skippedStructuralEdits.push(
          `Invalid slotIndex ${String(u.slotIndex)} on ${flowIdx}:${blockKey} (block has ${slotCount} slot${slotCount === 1 ? '' : 's'})`
        )
      }
      continue
    }
    const targetSlot = block.slot[slotIdx]
    if (!targetSlot) continue

    // Scenario 1: Clean parameter reset on unlocked model swap (+ Dual-Cab Pan/Haas preservation & Stereo routing)
    const isDualCabBlock = block.type === 'cab' && slotCount >= 2
    const preservedDualCabPan =
      isDualCabBlock && typeof targetSlot.params?.Pan?.value === 'number'
        ? targetSlot.params.Pan.value
        : undefined
    const preservedDualCabDelay =
      isDualCabBlock && typeof targetSlot.params?.Delay?.value === 'number'
        ? targetSlot.params.Delay.value
        : undefined

    const previousSlotModelBeforeSwap = targetSlot.model
    let modelChanged = false
    let channelSiblingModelSwap = false
    if (
      typeof u.model === 'string' &&
      u.model.trim() &&
      (u.model.trim() !== targetSlot.model || wasPromotedFromSingleCab)
    ) {
      const nextModelId = u.model.trim()
      if (lockStructure) {
        skippedStructuralEdits.push(
          `Skipped model change on ${flowIdx}:${blockKey} (${targetSlot.model} -> ${nextModelId}) while lockStructure=true`
        )
      } else {
        let resolvedNextModelId = isRoutingBlock
          ? normalizeRoutingModelAlias(nextModelId)
          : nextModelId
        if (isLegacyPre350CabModelId(resolvedNextModelId)) {
          const migratedModCab = resolveLegacyPre350CabModel(resolvedNextModelId, targetVersion)
          if (migratedModCab) {
            warnings.push(
              `Converted legacy pre-3.50 Helix/Hybrid cab "${resolvedNextModelId}" to "${migratedModCab.model}" on ${flowIdx}:${blockKey}.`
            )
            resolvedNextModelId = migratedModCab.model
          }
        }
        let newModelEntry = getModel(resolvedNextModelId)
        if (!newModelEntry || !newModelEntry.verifiedParams) {
          const resolved = resolveVerifiedModelMatches(resolvedNextModelId, targetVersion)
          if (resolved.exactStemModel) {
            warnings.push(
              `Auto-resolved model "${resolvedNextModelId}" to verified "${resolved.exactStemModel.model}" on ${flowIdx}:${blockKey}.`
            )
            resolvedNextModelId = resolved.exactStemModel.model
            newModelEntry = resolved.exactStemModel
          } else {
            const hint =
              resolved.suggestions.length > 0
                ? ` Closest verified models: ${resolved.suggestions.join(', ')}`
                : ''
            rollbackSingleCabPromotionIfNeeded()
            skippedStructuralEdits.push(
              `Rejected unverified model "${resolvedNextModelId}" on ${flowIdx}:${blockKey}.${hint}`
            )
            continue
          }
        }
        if (isInternalNonSelectableModel(resolvedNextModelId)) {
          rollbackSingleCabPromotionIfNeeded()
          skippedStructuralEdits.push(
            `Rejected internal harness/placeholder "${resolvedNextModelId}" on ${flowIdx}:${blockKey}`
          )
          warnings.push(
            `Kept "${targetSlot.model}" on ${flowIdx}:${blockKey} because "${resolvedNextModelId}" is an internal harness/placeholder.`
          )
          continue
        }
        if (isUnsupportedHardwareLoopOrLooperModel(resolvedNextModelId)) {
          rollbackSingleCabPromotionIfNeeded()
          skippedStructuralEdits.push(
            `Rejected unsupported hardware FX Loop / Looper "${resolvedNextModelId}" on ${flowIdx}:${blockKey}`
          )
          warnings.push(
            `Kept "${targetSlot.model}" on ${flowIdx}:${blockKey} because "${resolvedNextModelId}" is a hardware FX Loop / Looper not supported in Stadium Native .hsp generation.`
          )
          continue
        }
        if (newModelEntry && !isModelAllowedForVersion(newModelEntry, targetVersion)) {
          rollbackSingleCabPromotionIfNeeded()
          skippedStructuralEdits.push(
            `Rejected model "${resolvedNextModelId}" on ${flowIdx}:${blockKey}: requires v${newModelEntry.minVersion} (targetVersion is v${targetVersion})`
          )
          continue
        }
        if (
          isStrippedAmpPreampModel(resolvedNextModelId) &&
          !userExplicitlyRequestsPreampBlock(recentUserIntentText)
        ) {
          const promotedAmp = resolveFullAmpHeadForPreamp(resolvedNextModelId, targetVersion)
          if (promotedAmp) {
            warnings.push(
              `Promoted stripped preamp "${resolvedNextModelId}" to full amp head "${promotedAmp}" on ${flowIdx}:${blockKey}.`
            )
            resolvedNextModelId = promotedAmp
            newModelEntry = getModel(resolvedNextModelId)
          }
        }
        if (
          isFreeRunningOscillatorModel(resolvedNextModelId) &&
          !userExplicitlyRequestsDroneGenerator(recentUserIntentText)
        ) {
          const replacementSynth = 'HD2_SynthSubtractiveStereo'
          const synthEntry = getModel(replacementSynth)
          if (synthEntry && isModelAllowedForVersion(synthEntry, targetVersion)) {
            warnings.push(
              `Replaced free-running drone oscillator "${resolvedNextModelId}" with guitar-tracked "${replacementSynth}" on ${flowIdx}:${blockKey}.`
            )
            resolvedNextModelId = replacementSynth
            newModelEntry = synthEntry
          }
        }
        if (
          resolvedNextModelId === 'HX2_ImpulseResponseWithPan' &&
          !userExplicitlyRequestsIrBlock(recentUserIntentText)
        ) {
          const flowAmpModel = Object.values(doc.preset.flow[flowIdx] ?? {}).find(
            (b) => b.type === 'amp'
          )?.slot?.[0]?.model
          const fallbackCab = flowAmpModel
            ? resolveMatchingDefaultCabForAmp(flowAmpModel, targetVersion)
            : 'HD2_CabMicIr_4x12BritV30WithPan'
          warnings.push(
            `Replaced unrequested external IR loader "HX2_ImpulseResponseWithPan" with built-in cab "${fallbackCab}" on ${flowIdx}:${blockKey}.`
          )
          resolvedNextModelId = fallbackCab
          newModelEntry = getModel(resolvedNextModelId)
        }
        if (
          userMentionsIntroLicense(recentUserIntentText) &&
          isModelRestrictedInIntroLicense(resolvedNextModelId)
        ) {
          skippedStructuralEdits.push(
            `Rejected Intro-restricted model "${resolvedNextModelId}" on ${flowIdx}:${blockKey} (Pitch/Synth, Wah/Filter, and Volume/Pan are unavailable in Helix Stadium Native Intro)`
          )
          warnings.push(
            `Kept "${targetSlot.model}" on ${flowIdx}:${blockKey} because "${resolvedNextModelId}" is unavailable in Helix Stadium Native Intro.`
          )
          continue
        }

        if (
          block.type === 'output' &&
          /^P35_OutputPath2(?:A|B|A_B)$/.test(resolvedNextModelId) &&
          (doc.preset.flow.length < 2 || flowIdx !== 0)
        ) {
          skippedStructuralEdits.push(
            `Rejected cross-flow output "${resolvedNextModelId}" on ${flowIdx}:${blockKey} (preset has ${doc.preset.flow.length} flow${doc.preset.flow.length === 1 ? '' : 's'}; kept "${targetSlot.model}")`
          )
          continue
        }

        if (block.type === 'fx') {
          const hasDownstreamAmp = Object.values(flow).some(
            (b) => b.path === block.path && b.position > block.position && b.type === 'amp'
          )
          let upstreamStereoActive = false
          const splitOnPath0 =
            block.path === 1
              ? Object.values(flow)
                  .filter((b) => b.path === 0 && b.type === 'split' && b.position <= block.position)
                  .sort((a, b) => b.position - a.position)[0]
              : undefined
          const preSplitPath0Blocks = splitOnPath0
            ? Object.values(flow)
                .filter((b) => b.path === 0 && b.position < splitOnPath0.position)
                .sort((a, b) => a.position - b.position)
            : []
          const upstreamOnPath = [
            ...preSplitPath0Blocks,
            ...Object.values(flow)
              .filter((b) => b.path === block.path && b.position < block.position)
              .sort((a, b) => a.position - b.position),
          ]
          for (const ub of upstreamOnPath) {
            if (ub.type === 'amp') {
              upstreamStereoActive = false
            } else if (ub.type === 'join') {
              upstreamStereoActive = true
            } else if (ub.type === 'cab') {
              const ubPan = ub.slot?.[0]?.params?.Pan?.value
              upstreamStereoActive =
                (Array.isArray(ub.slot) && ub.slot.length >= 2) ||
                (typeof ubPan === 'number' && Math.abs(ubPan - 0.5) >= 0.05)
            } else if (ub.type === 'fx') {
              if ((ub.slot ?? []).some((s) => isStereoEffectModel(s.model))) {
                upstreamStereoActive = true
              } else if (
                upstreamStereoActive &&
                (ub.slot ?? []).some((s) => isKnownMonoCollapseFxModel(s.model))
              ) {
                upstreamStereoActive = false
              }
            }
          }

          if (hasDownstreamAmp && isStereoEffectModel(resolvedNextModelId)) {
            const monoSib = resolveChannelSiblingModel(resolvedNextModelId, 'mono', targetVersion)
            if (monoSib) {
              warnings.push(
                `Auto-normalized "${resolvedNextModelId}" to "${monoSib.model}" on ${flowIdx}:${blockKey} (placed before mono amp).`
              )
              resolvedNextModelId = monoSib.model
              newModelEntry = monoSib
            }
          } else if (upstreamStereoActive && !isStereoEffectModel(resolvedNextModelId)) {
            const stereoSib = resolveChannelSiblingModel(
              resolvedNextModelId,
              'stereo',
              targetVersion
            )
            if (stereoSib) {
              warnings.push(
                `Auto-upgraded "${resolvedNextModelId}" to "${stereoSib.model}" on ${flowIdx}:${blockKey} to preserve upstream dual-cab/stereo width.`
              )
              resolvedNextModelId = stereoSib.model
              newModelEntry = stereoSib
            } else if (isKnownMonoCollapseFxModel(resolvedNextModelId)) {
              warnings.push(
                `Warning: mono-only model "${resolvedNextModelId}" at ${flowIdx}:${blockKey} will collapse upstream dual-cab/stereo width (and any Haas cab delay) to mono.`
              )
            }
          }
        }

        if (resolvedNextModelId !== targetSlot.model) {
          const isChannelSibling =
            block.type === 'fx' && areChannelSiblingModels(targetSlot.model, resolvedNextModelId)
          if (isChannelSibling && newModelEntry) {
            const retainedParams: Record<string, HspParamValue> = {}
            for (const [pk, pv] of Object.entries(targetSlot.params ?? {})) {
              if (pk in newModelEntry.params && pv && typeof pv === 'object' && 'value' in pv) {
                retainedParams[pk] = structuredClone(pv)
              }
            }
            targetSlot.model = resolvedNextModelId
            targetSlot.params = retainedParams
            channelSiblingModelSwap = true
            if (Object.keys(retainedParams).length > 0) {
              warnings.push(
                `Retained ${Object.keys(retainedParams).length} applicable parameter/snapshot setting(s) when switching Mono/Stereo sibling to "${resolvedNextModelId}" on ${flowIdx}:${blockKey}.`
              )
            }
          } else {
            targetSlot.model = resolvedNextModelId
            targetSlot.params = {}
          }
          modelChanged = true
        } else if (wasPromotedFromSingleCab) {
          targetSlot.model = resolvedNextModelId
          targetSlot.params = {}
          modelChanged = true
        }

        // Cab>Cab Link: changing left cab (slot 0) mirrors the model to right cab (slot 1)
        // when Cab>Cab Link is active on harness or requested (changing right cab never alters left cab).
        if (
          modelChanged &&
          block.type === 'cab' &&
          slotIdx === 0 &&
          Array.isArray(block.slot) &&
          block.slot.length >= 2
        ) {
          const harnessCabLink =
            (block.harness as { params?: { cabLink?: { value?: unknown } } } | undefined)?.params
              ?.cabLink?.value === true
          const userWantsCabLink =
            !(/\bcab\s*>?\s*cab\s*link\s*(?:off|false|disabled)\b/i.test(recentUserIntentText)) &&
            (harnessCabLink ||
              /\bcab\s*>\s*cab\s*link\b|\bcab[-\s]+to[-\s]+cab\s+link\b|\blink\s+both\s+(?:sides|slots|cabs)\b/i.test(
                recentUserIntentText
              ))
          const hasExplicitRightSlotModelSwap = rawUpdates.some((other, otherIdx) => {
            if (otherIdx === updIdx || blockedUpdateIndices.has(otherIdx)) return false
            if (!other || typeof other !== 'object' || Array.isArray(other)) return false
            const o = other as { flowIndex?: number; blockKey?: string; slotIndex?: number; model?: string }
            return (
              (typeof o.flowIndex === 'number' ? o.flowIndex : 0) === flowIdx &&
              String(o.blockKey ?? '') === blockKey &&
              o.slotIndex === 1 &&
              typeof o.model === 'string' &&
              o.model.trim().length > 0
            )
          })
          if (userWantsCabLink && !hasExplicitRightSlotModelSwap) {
            const rightSlot = block.slot[1]
            const rightPan =
              typeof rightSlot.params?.Pan?.value === 'number' ? rightSlot.params.Pan.value : 1.0
            const rightDelay =
              typeof rightSlot.params?.Delay?.value === 'number' ? rightSlot.params.Delay.value : 0
            rightSlot.model = targetSlot.model
            rightSlot.params = buildHydratedParamMap(targetSlot.model, {
              Pan: rightPan,
              Delay: rightDelay,
            })
            warnings.push(
              `Cab>Cab Link mirrored left cab "${targetSlot.model}" onto right slot (${flowIdx}:${blockKey} slot 1).`
            )
          }
        }

        // Amp>Cab Link: changing a non-Clone Amp recalls its matched Cab in the left slot
        // of its linked downstream Cab block (and right slot if Cab>Cab Link is also enabled).
        if (
          modelChanged &&
          block.type === 'amp' &&
          !isAmpCloneModelId(targetSlot.model) &&
          !isAmpCloneModelId(previousSlotModelBeforeSwap)
        ) {
          const downstreamCabEntry = Object.entries(flow)
            .filter(([, cb]) => cb.type === 'cab' && cb.path === block.path && cb.position > block.position)
            .sort((a, b) => a[1].position - b[1].position)[0]
          if (downstreamCabEntry) {
            const [linkedCabKey, linkedCabBlk] = downstreamCabEntry
            const harnessAmpLink =
              (linkedCabBlk.harness as { params?: { ampLink?: { value?: unknown } } } | undefined)
                ?.params?.ampLink?.value === true
            const harnessCabLink =
              (linkedCabBlk.harness as { params?: { cabLink?: { value?: unknown } } } | undefined)
                ?.params?.cabLink?.value === true
            const roleCrossed =
              isBassAmpModel(previousSlotModelBeforeSwap) !== isBassAmpModel(targetSlot.model)
            const ampLinkDisabledByPrompt =
              /\bamp\s*>?\s*cab\s*link\s*(?:off|false|disabled)\b|\bkeep\s+(?:the\s+)?(?:existing|current|same)\s+cabs?\b/i.test(
                recentUserIntentText
              )
            const userWantsAmpLink =
              !ampLinkDisabledByPrompt &&
              (harnessAmpLink ||
                roleCrossed ||
                /\bamp\s*>\s*cab\s*link\b|\bamp[-\s]+to[-\s]+cab\s+link\b|\blinked\s+cab\b|\brecall\s+(?:a\s+)?matched\s+cab\b/i.test(
                  recentUserIntentText
                ))
            const hasExplicitCabModelSwap = rawUpdates.some((other, otherIdx) => {
              if (otherIdx === updIdx || blockedUpdateIndices.has(otherIdx)) return false
              if (!other || typeof other !== 'object' || Array.isArray(other)) return false
              const o = other as { flowIndex?: number; blockKey?: string; model?: string }
              return (
                (typeof o.flowIndex === 'number' ? o.flowIndex : 0) === flowIdx &&
                String(o.blockKey ?? '') === linkedCabKey &&
                typeof o.model === 'string' &&
                o.model.trim().length > 0
              )
            })
            if (userWantsAmpLink && !hasExplicitCabModelSwap && linkedCabBlk.slot?.[0]) {
              const matchedLinkedCab = resolveMatchingDefaultCabForAmp(
                targetSlot.model,
                targetVersion
              )
              const isLinkedDual = linkedCabBlk.slot.length >= 2
              const leftPan =
                typeof linkedCabBlk.slot[0].params?.Pan?.value === 'number'
                  ? linkedCabBlk.slot[0].params.Pan.value
                  : isLinkedDual
                    ? 0.0
                    : 0.5
              const leftDelay =
                typeof linkedCabBlk.slot[0].params?.Delay?.value === 'number'
                  ? linkedCabBlk.slot[0].params.Delay.value
                  : 0
              linkedCabBlk.slot[0].model = matchedLinkedCab
              linkedCabBlk.slot[0].params = buildHydratedParamMap(matchedLinkedCab, {
                Pan: leftPan,
                Delay: leftDelay,
              })
              const alsoCabLink =
                harnessCabLink ||
                /\bcab\s*>\s*cab\s*link\b|\bcab[-\s]+to[-\s]+cab\s+link\b/i.test(
                  recentUserIntentText
                )
              if (isLinkedDual && alsoCabLink && linkedCabBlk.slot[1]) {
                const rightPan =
                  typeof linkedCabBlk.slot[1].params?.Pan?.value === 'number'
                    ? linkedCabBlk.slot[1].params.Pan.value
                    : 1.0
                const rightDelay =
                  typeof linkedCabBlk.slot[1].params?.Delay?.value === 'number'
                    ? linkedCabBlk.slot[1].params.Delay.value
                    : 0
                linkedCabBlk.slot[1].model = matchedLinkedCab
                linkedCabBlk.slot[1].params = buildHydratedParamMap(matchedLinkedCab, {
                  Pan: rightPan,
                  Delay: rightDelay,
                })
              }
              warnings.push(
                `Amp>Cab Link recalled matched cab "${matchedLinkedCab}" on ${flowIdx}:${linkedCabKey} slot 0${isLinkedDual && alsoCabLink ? ' & slot 1 (Cab>Cab Link)' : ''} for "${targetSlot.model}".`
              )
            }
          }
        }
      }
    }

    const hasInputParams = Boolean(
      u.params && typeof u.params === 'object' && !Array.isArray(u.params)
    )
    const enablingCoupledWithoutParams =
      !hasInputParams &&
      !modelChanged &&
      u.enabled === true &&
      (Boolean(getWhammyPitchSpec(targetSlot.model)) ||
        targetSlot.model === 'VIC_FeedbackSim' ||
        targetSlot.model === 'VIC_DelayPolySustain' ||
        targetSlot.model === 'HD2_DelayCrissCrossStereo' ||
        (userMentionsWah && targetSlot.model.startsWith('HD2_Wah')))
    if (hasInputParams || modelChanged || enablingCoupledWithoutParams) {
      const effectiveInputParams =
        hasInputParams && block.type === 'join'
          ? sanitizeUnrequestedJoinHardPan(
              u.params as Record<string, unknown>,
              allowExplicitJoinPan,
              warnings,
              `${flowIdx}:${blockKey} P35_AppDSPJoin`
            )
          : (u.params as Record<string, unknown> | undefined)
      const rawParamEntries =
        hasInputParams && effectiveInputParams ? Object.entries(effectiveInputParams) : []
      if (isDualCabBlock) {
        const dcKey = `${flowIdx}:${blockKey}`
        if (!touchedDualCabBlocks.has(dcKey)) {
          touchedDualCabBlocks.set(dcKey, {
            flowIdx,
            blockKey,
            explicitPositiveDelaySlots: new Set<number>(),
          })
        }
      }

      const filteredParams: Record<string, unknown> = {}
      for (const [pKey, pVal] of rawParamEntries) {
        const lowerKey = pKey.toLowerCase()
        if (
          lockStructure &&
          (lowerKey === 'pan' ||
            lowerKey.endsWith('pan') ||
            lowerKey === 'balancea' ||
            lowerKey === 'balanceb') &&
          (block.type === 'cab' ||
            block.type === 'split' ||
            block.type === 'join' ||
            block.type === 'output')
        ) {
          skippedStructuralEdits.push(
            `Skipped Pan/Balance edit (${pKey}) on ${flowIdx}:${blockKey} while lockStructure=true`
          )
          continue
        }

        if (isSplitOrJoinBlock && lowerKey === 'enable' && (pVal === false || pVal === 0 || String(pVal).toLowerCase() === 'false')) {
          skippedStructuralEdits.push(
            `Skipped internal enable=false on ${flowIdx}:${blockKey} (${block.type}) to preserve parallel routing`
          )
          continue
        }

        if (
          block.type === 'join' &&
          lowerKey.replace(/[^a-z0-9]/g, '') === 'bpolarity' &&
          !userExplicitlyMentionsPolarity &&
          (pVal === true || pVal === 1 || String(pVal).trim().toLowerCase() === 'invert' || String(pVal).trim().toLowerCase() === 'inverted')
        ) {
          warnings.push(
            `Kept B Polarity Normal (false) on ${flowIdx}:${blockKey} to prevent parallel phase cancellation.`
          )
          continue
        }

        // Prevent accidental Dual-Cab stereo collapse to center (Pan: 0.5 / 50%) when unlocked
        if (
          !lockStructure &&
          isDualCabBlock &&
          lowerKey === 'pan' &&
          !userExplicitlyMentionsCabPan
        ) {
          const rawPanNum = typeof pVal === 'number' ? pVal : Number(pVal)
          const normalizedPanCandidate =
            Number.isFinite(rawPanNum) && rawPanNum > 10 && rawPanNum <= 100
              ? rawPanNum / 100
              : Number.isFinite(rawPanNum) && rawPanNum > 1 && rawPanNum <= 10
                ? rawPanNum / 10
                : rawPanNum
          const existingOffCenter =
            preservedDualCabPan !== undefined && Math.abs(preservedDualCabPan - 0.5) >= 0.15
          if (
            Number.isFinite(normalizedPanCandidate) &&
            Math.abs(normalizedPanCandidate - 0.5) < 0.05 &&
            (existingOffCenter || preservedDualCabPan === undefined)
          ) {
            const keptPan = preservedDualCabPan ?? (slotIdx === 0 ? 0.0 : 1.0)
            warnings.push(
              `Preserved dual-cab stereo Pan (${keptPan}) on ${flowIdx}:${blockKey} slot ${slotIdx} instead of collapsing to center (0.5).`
            )
            continue
          }
        }

        if (isDualCabBlock && lowerKey === 'delay') {
          const rawDelayNum = typeof pVal === 'number' ? pVal : Number(pVal)
          if (Number.isFinite(rawDelayNum) && rawDelayNum > 0) {
            touchedDualCabBlocks.get(`${flowIdx}:${blockKey}`)?.explicitPositiveDelaySlots.add(slotIdx)
          }
        }

        filteredParams[pKey] = pVal
      }

      // Guard subtly-parked Wah blocks (e.g. 0:b05 Mix:0.17) against accidental Mix:1.0 overwrites when the user never mentioned Wah
      const preSlotEntry = getModel(targetSlot.model)
      if (preSlotEntry?.category === 'wah' && !userMentionsWah && filteredParams.Mix !== undefined) {
        const curWahMix =
          typeof targetSlot.params?.Mix?.value === 'number' ? targetSlot.params.Mix.value : undefined
        const nextWahMix = Number(filteredParams.Mix)
        if (curWahMix !== undefined && curWahMix < 0.5 && Number.isFinite(nextWahMix) && nextWahMix >= 0.9) {
          delete filteredParams.Mix
          warnings.push(
            `Preserved existing Wah Mix (${Number(curWahMix.toFixed(2))}) on ${flowIdx}:${blockKey} because Wah was not mentioned.`
          )
        }
      }

      const existingFlat: Record<string, unknown> = {}
      if (!modelChanged || channelSiblingModelSwap) {
        for (const [k, v] of Object.entries(targetSlot.params ?? {})) {
          if (v && typeof v === 'object' && 'value' in v) {
            existingFlat[k] = v.value
          }
        }
      } else if (isDualCabBlock) {
        if (filteredParams.Pan === undefined) {
          existingFlat.Pan = preservedDualCabPan ?? (slotIdx === 0 ? 0.0 : 1.0)
        }
        if (filteredParams.Delay === undefined && preservedDualCabDelay !== undefined) {
          existingFlat.Delay = preservedDualCabDelay
        }
      }

      let harnessParamChanged = false
      const modelEntry = getModel(targetSlot.model)
      if (modelEntry && modelEntry.verifiedParams) {
        if (isInputOrOutputBlock) {
          const ioCanon = new Map(
            Object.keys(modelEntry.params).map((pk) => [pk.toLowerCase(), pk] as const)
          )
          for (const fk of Object.keys(filteredParams)) {
            if (fk in modelEntry.params) continue
            const fkl = fk.toLowerCase()
            if (fkl === 'gate' && 'noiseGate' in modelEntry.params) {
              if (filteredParams.noiseGate === undefined) filteredParams.noiseGate = filteredParams[fk]
              delete filteredParams[fk]
              continue
            }
            if (fkl === 'level' && 'gain' in modelEntry.params && !('Level' in modelEntry.params)) {
              if (filteredParams.gain === undefined) filteredParams.gain = filteredParams[fk]
              delete filteredParams[fk]
              continue
            }
            const canonIo = ioCanon.get(fkl)
            if (canonIo && filteredParams[canonIo] === undefined) {
              filteredParams[canonIo] = filteredParams[fk]
              delete filteredParams[fk]
            }
          }
        }
        // Rotary 122 / 145 / Vibe float `Speed` guard: `Speed` is boolean (false=Slow, true=Fast),
        // while continuous rotor rates live on `SlowSpeed` and `FastSpeed`.
        if (
          /^HD2_Rotary(?:122Rotary|145Rotary|VibeRotary)/i.test(targetSlot.model) &&
          typeof filteredParams.Speed === 'number' &&
          Number.isFinite(filteredParams.Speed)
        ) {
          const rawSpd = filteredParams.Speed
          if (rawSpd === 0 || rawSpd === 1) {
            filteredParams.Speed = rawSpd === 1
          } else {
            const normSpd =
              rawSpd > 10 && rawSpd <= 100
                ? Number((rawSpd / 100).toFixed(4))
                : rawSpd > 1 && rawSpd <= 10
                  ? Number((rawSpd / 10).toFixed(4))
                  : Math.max(0, Math.min(1, rawSpd))
            const isFast = normSpd >= 0.5
            if (isFast && filteredParams.FastSpeed === undefined) {
              filteredParams.FastSpeed = normSpd
            } else if (!isFast && filteredParams.SlowSpeed === undefined) {
              filteredParams.SlowSpeed = normSpd
            }
            filteredParams.Speed = isFast
            if (filteredParams.TempoSync1 === undefined && filteredParams.SyncSelect1 === undefined) {
              filteredParams.TempoSync1 = false
              if ('TempoSync2' in modelEntry.params && filteredParams.TempoSync2 === undefined) {
                filteredParams.TempoSync2 = false
              }
            }
          }
        }

        // [hx-lock-quality-v5-8d]
        // Resolve compact-context abbreviations (emitted by formatBlockStateCompact) BEFORE reconcileTimeEffectParams
        const compactParamAliases: Array<[string, string[]]> = [
          ['pres', ['Presence']],
          ['od', ['ODSwitch']],
          ['odlvl', ['ODLevel']],
          ['midsw', ['MidSwitch']],
          ['predly', ['Predelay', 'PreDelay']],
          ['predelay', ['Predelay', 'PreDelay']],
          ['locut', ['LowCut']],
          ['hicut', ['HighCut']],
          ['dist', ['Distance']],
          ['pos', ['Position']],
          ['lvl', ['Level']],
          ['int', ['Interval']],
          ['alvl', ['A Level']],
          ['blvl', ['B Level']],
          ['apan', ['A Pan']],
          ['bpan', ['B Pan']],
          ['bpol', ['B Polarity']],
          ['pol', ['Polarity']],
          ['thresh', ['Threshold']],
          ['atk', ['Attack']],
          ['dec', ['Decay']],
          ['ch', ['Channel']],
          ['drykill', ['DryCtrl']],
        ] // [hx-lock-quality-polish-v5-8e]
        for (const rawKey of Object.keys(filteredParams)) {
          if (rawKey in modelEntry.params) continue
          const lowKey = rawKey.toLowerCase().replace(/[^a-z0-9]/g, '')
          const matchAlias = compactParamAliases.find(([alias]) => alias === lowKey)
          if (!matchAlias) continue
          const targetKey = matchAlias[1].find((cand) => cand in modelEntry.params)
          if (targetKey) {
            if (!(targetKey in filteredParams)) {
              let aliasedVal = filteredParams[rawKey]
              if (targetKey === 'ODSwitch' && typeof aliasedVal === 'string') {
                const sv = aliasedVal.trim().toLowerCase()
                if (sv === 'on' || sv === 'true' || sv === '1') aliasedVal = true
                else if (sv === 'off' || sv === 'false' || sv === '0') aliasedVal = false
              }
              filteredParams[targetKey] = aliasedVal
            }
            delete filteredParams[rawKey]
          }
        }

        const reconciled = reconcileTimeEffectParams(modelEntry, filteredParams)
        for (const k of Object.keys(filteredParams)) delete filteredParams[k]
        Object.assign(filteredParams, reconciled)

        // Route block-harness `Trails` (used by delays/reverbs) onto `block.harness.params.Trails`
        for (const tKey of Object.keys(filteredParams)) {
          if (tKey.toLowerCase() !== 'trails' || tKey in modelEntry.params) continue
          const supportsHarnessTrails =
            Boolean(modelEntry.harnessParams?.includes('Trails')) ||
            modelEntry.category === 'delay' ||
            modelEntry.category === 'reverb' ||
            Boolean(
              (block.harness as { params?: Record<string, unknown> } | undefined)?.params &&
                'Trails' in
                  ((block.harness as { params?: Record<string, unknown> }).params ?? {})
            )
          if (supportsHarnessTrails) {
            const prevHarness = (block.harness ?? {}) as {
              params?: Record<string, HspParamValue>
              [key: string]: unknown
            }
            const prevHarnessParams = prevHarness.params ?? {}
            const prevTrails = prevHarnessParams.Trails
            const nextTrailsVal = Boolean(filteredParams[tKey])
            const nextTrailsParam: HspParamValue = {
              ...(prevTrails ?? {}),
              value: nextTrailsVal,
            }
            if (
              prevTrails &&
              Array.isArray(prevTrails.snapshots) &&
              activeSnap >= 0 &&
              activeSnap < prevTrails.snapshots.length
            ) {
              const nextSnaps = [...prevTrails.snapshots]
              nextSnaps[activeSnap] = nextTrailsVal
              nextTrailsParam.snapshots = nextSnaps
            }
            ;(block as unknown as { harness: Record<string, unknown> }).harness = {
              ...prevHarness,
              params: {
                ...prevHarnessParams,
                Trails: nextTrailsParam,
              },
            }
            delete filteredParams[tKey]
            harnessParamChanged = true
          }
        }

        if (modelEntry.category === 'pitch') {
          const pitchAliases: Array<[string, string]> = [
            ['HeelShift', 'Heel'],
            ['ToeShift', 'Toe'],
            ['Position', 'Pedal'],
            ['Heel', 'HeelShift'],
            ['Toe', 'ToeShift'],
            ['Pedal', 'Position'],
          ]
          for (const [fromKey, toKey] of pitchAliases) {
            if (
              fromKey in filteredParams &&
              !(fromKey in modelEntry.params) &&
              toKey in modelEntry.params &&
              !(toKey in filteredParams)
            ) {
              filteredParams[toKey] = filteredParams[fromKey]
              delete filteredParams[fromKey]
            }
          }
        }

        // [hx-locked-adapt-fixes-v5-9f-s2]
        const COMPACT_CONTEXT_PARAM_ALIASES: Record<string, string[]> = {
          sync1: ['SyncSelect1'],
          sync2: ['SyncSelect2'],
          sync: ['SyncSelect1'],
          tsync1: ['TempoSync1'],
          tsync2: ['TempoSync2'],
          tsync: ['TempoSync1'],
          temposync: ['TempoSync1'],
          bala: ['BalanceA'],
          balb: ['BalanceB'],
          alvl: ['A Level'],
          alevel: ['A Level'],
          blvl: ['B Level'],
          blevel: ['B Level'],
          apan: ['A Pan'],
          bpan: ['B Pan'],
          bpol: ['B Polarity'],
          bpolarity: ['B Polarity'],
          predly: ['Predelay', 'PreDelay'],
          predelay: ['Predelay', 'PreDelay'],
          locut: ['LowCut'],
          lowcutfreq: ['LowCut'],
          hicut: ['HighCut'],
          highcutfreq: ['HighCut'],
          pres: ['Presence'],
          odlvl: ['ODLevel'],
          odsw: ['ODSwitch'],
          midsw: ['MidSwitch'],
          fet: ['FETBoost'],
          jr: ['JazzRock'],
          pos: ['Position'],
          ang: ['Angle'],
          micangle: ['Angle'],
          dist: ['Distance'],
        }
        const LOCKED_PAN_BAL_TARGETS = new Set(['Pan', 'BalanceA', 'BalanceB', 'A Pan', 'B Pan'])
        for (const rawKey of Object.keys(filteredParams)) {
          if (rawKey in modelEntry.params) continue
          const targets = COMPACT_CONTEXT_PARAM_ALIASES[rawKey.toLowerCase().replace(/[\s_-]+/g, '')]
          if (!targets) continue
          const resolvedKey = targets.find((tk) => tk in modelEntry.params)
          if (!resolvedKey) continue
          const incomingVal = filteredParams[rawKey]
          delete filteredParams[rawKey]
          if (lockStructure && LOCKED_PAN_BAL_TARGETS.has(resolvedKey)) {
            const curVal =
              typeof existingFlat[resolvedKey] === 'number' ? (existingFlat[resolvedKey] as number) : 0.5
            const sameNumeric =
              Number.isFinite(Number(incomingVal)) && Math.abs(Number(incomingVal) - curVal) < 1e-4
            if (!sameNumeric) {
              skippedStructuralEdits.push(
                `Skipped Pan/Balance edit (${resolvedKey}) on ${flowIdx}:${blockKey} while lockStructure=true`
              )
            }
            continue
          }
          if (!(resolvedKey in filteredParams)) {
            filteredParams[resolvedKey] = incomingVal
          }
        }

        // [hx-locked-solo2-fixes-v5-9h-s2]
        // Expand Dual-Delay `Feedback` / `Time` & Dual-Cab `Haas` aliases before unknown-param filtering
        for (const rawAliasKey of Object.keys(filteredParams)) {
          if (rawAliasKey in modelEntry.params) continue
          const normK = rawAliasKey.toLowerCase().replace(/[\s_-]+/g, '')
          const val = filteredParams[rawAliasKey]
          if ((normK === 'haas' || normK === 'haasdelay') && 'Delay' in modelEntry.params) {
            delete filteredParams[rawAliasKey]
            if (!('Delay' in filteredParams)) filteredParams.Delay = val
          } else if (normK === 'feedback' && 'FeedbackA' in modelEntry.params) {
            delete filteredParams[rawAliasKey]
            if (!('FeedbackA' in filteredParams)) filteredParams.FeedbackA = val
            if ('FeedbackB' in modelEntry.params && !('FeedbackB' in filteredParams)) {
              filteredParams.FeedbackB = val
            }
          } else if ((normK === 'time' || normK === 'delaytime') && 'TimeA' in modelEntry.params) {
            delete filteredParams[rawAliasKey]
            if (!('TimeA' in filteredParams)) filteredParams.TimeA = val
          }
        }

        // Delay `SyncSelect1` + `TempoSync1: false` zero-time healing, `TimeB` mirror, & newly-enabled negative Headroom reset
        if (modelEntry.category === 'delay' && targetSlot.model !== 'VIC_DelayPolySustain') {
          const hasExplicitPositiveTimeA =
            typeof filteredParams.TimeA === 'number' && Number(filteredParams.TimeA) > 0.005
          const hasExplicitPositiveTime =
            typeof filteredParams.Time === 'number' && Number(filteredParams.Time) > 0.005
          if ('SyncSelect1' in filteredParams && !hasExplicitPositiveTimeA && !hasExplicitPositiveTime) {
            const curTimeSec = Number(existingFlat.TimeA ?? existingFlat.Time ?? 0)
            if (
              (!Number.isFinite(curTimeSec) || curTimeSec <= 0.005) &&
              (filteredParams.TempoSync1 === false ||
                (filteredParams.TempoSync1 === undefined && existingFlat.TempoSync1 === false))
            ) {
              filteredParams.TempoSync1 = true
            }
            if (
              filteredParams.TempoSync1 !== false &&
              'SyncSelect2' in modelEntry.params &&
              filteredParams.SyncSelect2 === undefined &&
              filteredParams.TimeB === undefined
            ) {
              const curTimeBSec = Number(existingFlat.TimeB ?? 0)
              if (!Number.isFinite(curTimeBSec) || curTimeBSec <= 0.005) {
                filteredParams.SyncSelect2 = filteredParams.SyncSelect1
                if ('TempoSync2' in modelEntry.params && filteredParams.TempoSync2 === undefined) {
                  filteredParams.TempoSync2 = true
                }
              }
            }
          } else if (
            hasExplicitPositiveTimeA &&
            'TimeB' in modelEntry.params &&
            filteredParams.TimeB === undefined &&
            filteredParams.SyncSelect2 === undefined &&
            existingFlat.TempoSync2 === false
          ) {
            const curTimeBSec = Number(existingFlat.TimeB ?? 0)
            if (!Number.isFinite(curTimeBSec) || curTimeBSec <= 0.005) {
              filteredParams.TimeB = filteredParams.TimeA
            }
          }
          if (
            'Headroom' in modelEntry.params &&
            filteredParams.Headroom === undefined &&
            typeof existingFlat.Headroom === 'number' &&
            Number(existingFlat.Headroom) < -3 &&
            (u.enabled === true || block['@enabled']?.value === false)
          ) {
            filteredParams.Headroom = 0
          }
        }

        // Electric guitar built-in Cab sub-60 Hz `LowCut` rumble guard in `modify_helix_template`
        if (
          (block.type === 'cab' || modelEntry.category === 'cab') &&
          targetSlot.model.startsWith('HD2_CabMicIr_') &&
          !isBassCabModel(targetSlot.model) &&
          typeof filteredParams.LowCut === 'number' &&
          Number(filteredParams.LowCut) < 60
        ) {
          const flowHasBassAmp = Object.values(flow ?? {}).some(
            (b) => b?.type === 'amp' && typeof b.slot?.[0]?.model === 'string' && isBassAmpModel(b.slot[0].model)
          )
          const combinedCabIntent = [
            recentUserIntentText,
            strippedLatestUserMsg,
            getActiveAcousticAuditContext().userText,
          ]
            .filter((s) => typeof s === 'string' && s.trim().length > 0)
            .join('\n')
          const allowSub60CabLowCut =
            /\b(?:bass|baritone|8[-\s]*string|7[-\s]*string|octaver|(?:cab\s+)?(?:low\s*cut|lo\s*cut|hpf|high[-\s]*pass)\s*(?:at|to|:|=)?\s*[1-5]?\d\s*(?:hz)?|no\s+low\s*cut|full[-\s]*range)\b/i.test(
              combinedCabIntent
            )
          if (!flowHasBassAmp && !allowSub60CabLowCut) {
            const safeCabLowCut =
              typeof existingFlat.LowCut === 'number' && Number(existingFlat.LowCut) >= 60
                ? Number(existingFlat.LowCut)
                : 80
            filteredParams.LowCut = safeCabLowCut
            warnings.push(
              `Preserved electric guitar cab LowCut=${safeCabLowCut} Hz on ${flowIdx}:${blockKey} (${targetSlot.model}) to prevent sub-60 Hz low-end rumble.`
            )
          }
        }

        // Out-of-phase Parametric EQ (`HX2_EQParametric*`) scoop/peak inversion healing (`MidGain < 0` at `1.1 kHz`)
        if (targetSlot.model.startsWith('HX2_EQParametric')) {
          if (
            typeof filteredParams.LowCut === 'number' &&
            Number(filteredParams.LowCut) > 25 &&
            filteredParams.LowCutEnable === undefined &&
            'LowCutEnable' in modelEntry.params
          ) {
            filteredParams.LowCutEnable = true
          }
          if (
            typeof filteredParams.HighCut === 'number' &&
            Number(filteredParams.HighCut) < 19000 &&
            filteredParams.HighCutEnable === undefined &&
            'HighCutEnable' in modelEntry.params
          ) {
            filteredParams.HighCutEnable = true
          }
          const midFreqNum = Number(filteredParams.MidFreq)
          const midGainNum = Number(filteredParams.MidGain)
          if (
            Number.isFinite(midFreqNum) &&
            midFreqNum >= 900 &&
            midFreqNum <= 1600 &&
            Number.isFinite(midGainNum) &&
            midGainNum < 0 &&
            filteredParams.LowGain === undefined
          ) {
            const combinedEqIntent = [
              recentUserIntentText,
              strippedLatestUserMsg,
              getActiveAcousticAuditContext().userText,
            ]
              .filter((s) => typeof s === 'string' && s.trim().length > 0)
              .join('\n')
            const wantsOutPhasePeakAndScoop =
              /\b(?:out[-\s]*of[-\s]*phase|peter\s+green|nasal\s+(?:peak|bark)|scoop\s+at\s+[3-6]\d\d\s*hz)\b/i.test(
                combinedEqIntent
              ) &&
              !/\b(?:cut|scoop|dip|-[1-9](?:\.\d+)?\s*db)\s+(?:at\s+)?(?:1\.1\s*khz|1100\s*hz|1\.2\s*khz|1200\s*hz)\b/i.test(
                combinedEqIntent
              )
            if (wantsOutPhasePeakAndScoop) {
              const boostMatch = /\+([1-9](?:\.\d+)?)\s*db[^.\n]{0,36}(?:nasal|peak|1\.1\s*khz|1100\s*hz)/i.exec(
                combinedEqIntent
              )
              const recoveredBoost = boostMatch ? Number(boostMatch[1]) : 4.0
              filteredParams.LowEnable = true
              if (typeof filteredParams.LowFreq !== 'number') filteredParams.LowFreq = 500
              filteredParams.LowGain = midGainNum
              filteredParams.LowShelfEnable = false
              filteredParams.MidEnable = true
              filteredParams.MidGain = recoveredBoost
            }
          }
        }

        for (const pKey of Object.keys(filteredParams)) {
          const pSchema = modelEntry.params[pKey]
          if (!pSchema) {
            const rawVal = filteredParams[pKey]
            delete filteredParams[pKey]
            if (
              targetSlot.model === 'P35_AppDSPSplitY' &&
              pKey.toLowerCase() === 'routeto' &&
              Number(rawVal) === 0.5
            ) {
              // Harmless no-op: Split Y already routes an even 50/50 unity stereo split at BalanceA/B=0.5
              continue
            }
            droppedParams.push(
              `${flowIdx}:${blockKey} (${targetSlot.model}) ignored unknown param '${pKey}'`
            )
            continue
          }
          const rawNum =
            typeof filteredParams[pKey] === 'number'
              ? (filteredParams[pKey] as number)
              : Number(filteredParams[pKey])
          if (
            isHzFrequencyParam(pKey, pSchema, modelEntry) &&
            isNormalizedHzUnitMistake(pKey, rawNum)
          ) {
            delete filteredParams[pKey]
            const keptNote =
              existingFlat[pKey] !== undefined
                ? `kept existing ${String(existingFlat[pKey])} Hz`
                : 'used safe Hz default'
            droppedParams.push(
              `${flowIdx}:${blockKey} (${targetSlot.model}) ignored normalized 0..1 value (${String(rawNum)}) for Hz param '${pKey}' (${keptNote})`
            )
            warnings.push(
              `Ignored normalized 0..1 value (${String(rawNum)}) for Hz parameter '${pKey}' on ${flowIdx}:${blockKey} (${targetSlot.model}); ${keptNote}.`
            )
          } else if (
            isNormalizedLevelNegativeDbMistake(pKey, pSchema, rawNum, modelEntry) ||
            (/(?:level|vol)$/i.test(pKey) &&
              (pSchema.min ?? pSchema.observedMin) === 0 &&
              (pSchema.max ?? pSchema.observedMax) === 1 &&
              Number.isFinite(rawNum) &&
              rawNum < 0)
          ) {
            delete filteredParams[pKey]
            const keptNote =
              existingFlat[pKey] !== undefined
                ? `kept existing ${String(existingFlat[pKey])}`
                : 'used safe non-zero default'
            droppedParams.push(
              `${flowIdx}:${blockKey} (${targetSlot.model}) ignored negative dB value (${String(rawNum)}) for 0..1 knob '${pKey}' (${keptNote})`
            )
            warnings.push(
              `Ignored negative dB value (${String(rawNum)}) for normalized 0..1 parameter '${pKey}' on ${flowIdx}:${blockKey} (${targetSlot.model}) to avoid muting; ${keptNote}.`
            )
          }
        }

        // Delay feedback ceiling guard (Cosmos Echo self-oscillates around 0.50; standard delays <= 0.85)
        if (
          modelEntry.category === 'delay' &&
          !userExplicitlyRequestsDelayOscillation(recentUserIntentText)
        ) {
          const fbCeiling = getSafeDelayFeedbackCeiling(targetSlot.model)
          for (const fbKey of ['Feedback', 'FeedbackA', 'FeedbackB', 'LFeedback', 'RFeedback'] as const) {
            if (!(fbKey in filteredParams)) continue
            const rawFb =
              typeof filteredParams[fbKey] === 'number'
                ? (filteredParams[fbKey] as number)
                : Number(filteredParams[fbKey])
            if (!Number.isFinite(rawFb)) continue
            const normFb =
              rawFb > 10 && rawFb <= 100
                ? rawFb / 100
                : rawFb > 1 && rawFb <= 10
                  ? rawFb / 10
                  : rawFb
            if (normFb > fbCeiling) {
              filteredParams[fbKey] = fbCeiling
              warnings.push(
                `Capped ${fbKey} (${Number(normFb.toFixed(2))} -> ${fbCeiling}) on ${flowIdx}:${blockKey} (${targetSlot.model}) to prevent runaway self-oscillation.`
              )
            }
          }
        }

        // Parametric EQ band enable coupling & parked -24dB shelf-cut safeguard (e.g. HX2_EQParametricStereo)
        if (modelEntry.category === 'eq') {
          const bandEnablePairs: Array<[string[], string, string?]> = [
            [['LowFreq', 'LowGain', 'LowQ'], 'LowEnable'],
            [['MidFreq', 'MidGain', 'MidQ'], 'MidEnable'],
            [['HighFreq', 'HighGain', 'HighQ'], 'HighEnable'],
            [['LowShelfFreq', 'LowShelfGain'], 'LowShelfEnable', 'LowShelfGain'],
            [['HighShelfFreq', 'HighShelfGain'], 'HighShelfEnable', 'HighShelfGain'],
            [['LowCut'], 'LowCutEnable'],
            [['HighCut'], 'HighCutEnable'],
          ]
          for (const [paramKeys, enableKey, shelfGainKey] of bandEnablePairs) {
            if (!(enableKey in modelEntry.params)) continue
            const touchedValidBandParam = paramKeys.some((k) => k in filteredParams)
            if (touchedValidBandParam && filteredParams[enableKey] === undefined) {
              filteredParams[enableKey] = true
            }
            if (
              shelfGainKey &&
              shelfGainKey in modelEntry.params &&
              filteredParams[enableKey] === true &&
              existingFlat[enableKey] === false &&
              filteredParams[shelfGainKey] === undefined &&
              typeof existingFlat[shelfGainKey] === 'number' &&
              (existingFlat[shelfGainKey] as number) <= -23.5
            ) {
              filteredParams[shelfGainKey] = 0
            }
          }
        }

        // Coupling 1: VIC_FeedbackSim (`0:b03`) — Swelling EBow Always-ON vs. On-Demand/Dynamic un-parking
        if (targetSlot.model === 'VIC_FeedbackSim') {
          const wantsEbow = userRequestsEbowFeedback(recentUserIntentText)
          const wantsFbOn = userExplicitlyRequestsFeedbackerOn(recentUserIntentText)
          const wantsMaxFbGain =
            /\b(?:max(?:imum)?\s+feedback|(?:feedback\s+)?gain\s*(?:at|to|:|=)\s*(?:1\.0\b|10\b|100%)|out\s+of\s+control)\b/i.test(
              recentUserIntentText
            )
          const isEffectiveOn =
            typeof effectiveEnabledUpdate === 'boolean'
              ? effectiveEnabledUpdate
              : (block['@enabled']?.value ?? false) === true || wantsFbOn

          if ('Enable' in modelEntry.params && filteredParams.Enable === undefined) {
            if (isEffectiveOn && existingFlat.Enable === false) {
              filteredParams.Enable = true
            } else if (!isEffectiveOn && existingFlat.Enable === true) {
              filteredParams.Enable = false
            }
          }

          if (wantsEbow) {
            if (filteredParams.DryCtrl === undefined) filteredParams.DryCtrl = 2
            if (filteredParams.FeedbackType === undefined) {
              if (
                /\boctave\b/i.test(recentUserIntentText) &&
                !/\b(?:-octave|below|sub)\b/i.test(recentUserIntentText)
              ) {
                filteredParams.FeedbackType = 2
              } else if (existingFlat.FeedbackType === undefined || existingFlat.FeedbackType === 11) {
                filteredParams.FeedbackType = 1
              }
            }
            if (
              filteredParams.Attack === undefined &&
              (typeof existingFlat.Attack !== 'number' || (existingFlat.Attack as number) >= 3.5)
            ) {
              filteredParams.Attack = 0.55
            }
            if (
              filteredParams.ReleaseTime === undefined &&
              (typeof existingFlat.ReleaseTime !== 'number' ||
                (existingFlat.ReleaseTime as number) <= 0.25)
            ) {
              filteredParams.ReleaseTime = 1.5
            }
            if (
              filteredParams.Gain === undefined &&
              !wantsMaxFbGain &&
              typeof existingFlat.Gain === 'number' &&
              (existingFlat.Gain as number) >= 0.95
            ) {
              filteredParams.Gain = 0.72
            }
            if (filteredParams.Trails === undefined) filteredParams.Trails = true
          } else if (u.enabled !== false || Object.keys(filteredParams).length > 0) {
            if (
              filteredParams.Attack === undefined &&
              typeof existingFlat.Attack === 'number' &&
              (existingFlat.Attack as number) >= 5.5 &&
              !/\b6(?:\.0)?\s*s(?:ec)?\b|\bslow\s+6/i.test(recentUserIntentText)
            ) {
              filteredParams.Attack = 0.55
            }
            if (
              filteredParams.Gain === undefined &&
              !wantsMaxFbGain &&
              typeof existingFlat.Gain === 'number' &&
              (existingFlat.Gain as number) >= 0.98
            ) {
              filteredParams.Gain = 0.68
            }
            if (filteredParams.Trails === undefined) filteredParams.Trails = true
          }
        }

        // Coupling 2: VIC_DelayPolySustain (`0:b02`) — Always initialize harness Trails=true so bypass fades out smoothly
        if (targetSlot.model === 'VIC_DelayPolySustain') {
          const curTrailsVal = (
            block.harness as { params?: { Trails?: { value?: unknown } } } | undefined
          )?.params?.Trails?.value
          if (typeof curTrailsVal !== 'boolean') {
            setSyncedHarnessTrails(block, true)
            harnessParamChanged = true
          }
          if (
            effectiveEnabledUpdate === true &&
            'FreezeSwitch' in modelEntry.params &&
            filteredParams.FreezeSwitch === undefined &&
            existingFlat.FreezeSwitch === false
          ) {
            filteredParams.FreezeSwitch = true
          }
        }

        // Coupling 3: Un-park subtle tone-filter Wah (`0:b05` FcHigh=500, Mix=0.17, Level=-12.7dB) when Wah is explicitly requested
        if (modelEntry.category === 'wah' && userMentionsWah && u.enabled !== false) {
          const isParkedSubtleFilter =
            typeof existingFlat.FcHigh === 'number' &&
            (existingFlat.FcHigh as number) <= 600 &&
            typeof existingFlat.Mix === 'number' &&
            (existingFlat.Mix as number) < 0.35 &&
            typeof existingFlat.Level === 'number' &&
            (existingFlat.Level as number) < -8
          if (isParkedSubtleFilter) {
            if (filteredParams.FcHigh === undefined) filteredParams.FcHigh = 2100
            if (filteredParams.Mix === undefined) filteredParams.Mix = 1.0
            if (filteredParams.Level === undefined) filteredParams.Level = 0
          }
        }

// [hx-gsg100-complete-v5-7g]
        // Coupling 4: Grammatico GSG (`HD2_AmpGSG100`) full switch couplings (ODSwitch, PAB, JazzRock, MidSwitch, FETBoost, Bright)
        if ('ODSwitch' in modelEntry.params) {
          const combinedGsgOdIntent = [
            recentUserIntentText,
            strippedLatestUserMsg,
            getActiveAcousticAuditContext().userText,
          ]
            .filter((s) => typeof s === 'string' && s.trim().length > 0)
            .join('\n')
          const editWantsOdOff =
            /\b(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\s*(?:[:=]\s*)?(?:disabled|off|bypassed|false)\b|\b(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\b(?:\s*(?:,\s*(?:and\s+)?|\s+(?:and|&|\/)\s+)(?:the\s+)?(?:pab|preamp\s+boost|fet\s*boost|bright(?:\s+switch)?|mid\s*switch)){1,4}\s+(?:all\s+)?(?:disabled|off|bypassed|false)\b|\b(?:disable|turn\s+off|bypass|no|without|avoid|don'?t\s+(?:use|enable|turn\s+on)|keep\s+(?:the\s+)?(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\s+off)\b[^.\n]{0,24}\b(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\b/i.test(
              combinedGsgOdIntent
            ) ||
            /\b(?:disable|turn\s+off|bypass|no|without)\s+(?:the\s+)?(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\b/i.test(
              combinedGsgOdIntent
            )
          const editWantsOdOn =
            !editWantsOdOff &&
            /\b(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\s*(?:enabled|on|active|true|engaged)\b|\b(?:enable|turn\s+on|engage|with)\s+(?:the\s+)?(?:od\s*switch|overdrive\s+(?:switch|circuit|channel))\b/i.test(
              recentUserIntentText
            )
          if (
            ('ODDrive' in filteredParams || 'ODLevel' in filteredParams) &&
            filteredParams.ODSwitch === undefined &&
            existingFlat.ODSwitch === false &&
            !editWantsOdOff
          ) {
            filteredParams.ODSwitch = true
          } else if (editWantsOdOn && filteredParams.ODSwitch === undefined && existingFlat.ODSwitch === false) {
            filteredParams.ODSwitch = true
          } else if (editWantsOdOff && filteredParams.ODSwitch === undefined && existingFlat.ODSwitch === true) {
            filteredParams.ODSwitch = false
          }
        }
// [hx-gsg100-parity-polish-v5-7h]
        if ('PAB' in modelEntry.params) {
          const editWantsPabOff =
            /\b(?:keep\s+)?(?:the\s+)?(?:pab|preamp\s+boost)\s*(?:off|disabled|bypassed|false)\b|\b(?:no|without|disable|turn\s+off|bypass|avoid|don'?t\s+(?:use|enable))\s+(?:the\s+)?(?:pab|preamp\s+boost)\b/i.test(
              recentUserIntentText
            )
          const editWantsPabOn = !editWantsPabOff && /\b(?:pab|preamp\s+boost)\b/i.test(recentUserIntentText)
          if (editWantsPabOff && filteredParams.PAB === undefined && existingFlat.PAB === true) {
            filteredParams.PAB = false
          } else if (editWantsPabOn && filteredParams.PAB === undefined && existingFlat.PAB === false) {
            filteredParams.PAB = true
          } else if (
            // Only Bass/Mid are fully bypassed under PAB; Treble still works slightly and MidSwitch still shapes lows/mids
            ('Bass' in filteredParams || 'Mid' in filteredParams) &&
            filteredParams.PAB === undefined &&
            existingFlat.PAB === true &&
            !editWantsPabOn
          ) {
            filteredParams.PAB = false
          }
        }
        if ('JazzRock' in modelEntry.params) {
          if (filteredParams.JazzRock === undefined) {
            const editWantsRock =
              /\brock\s+(?:voicing|mode|switch|channel|tonestack|tone\s*stack)\b|\bjazz\s*\/?\s*rock\s*(?:switch\s*)?(?:to|on|set\s+to|=|:)?\s*(?:rock|true)\b/i.test(
                recentUserIntentText
              )
            const editWantsJazz =
              /\bjazz\s+(?:voicing|mode|switch|channel|tonestack|tone\s*stack)\b|\bjazz\s*\/?\s*rock\s*(?:switch\s*)?(?:to|on|set\s+to|=|:)?\s*(?:jazz|false)\b/i.test(
                recentUserIntentText
              )
            if (editWantsRock && !editWantsJazz && existingFlat.JazzRock !== true) {
              filteredParams.JazzRock = true
            } else if (editWantsJazz && !editWantsRock && existingFlat.JazzRock !== false) {
              filteredParams.JazzRock = false
            }
          }
          if (
            typeof filteredParams.JazzRock === 'boolean' &&
            typeof existingFlat.JazzRock === 'boolean' &&
            filteredParams.JazzRock !== existingFlat.JazzRock
          ) {
            warnings.push(
              filteredParams.JazzRock
                ? 'Switched HD2_AmpGSG100 JazzRock -> Rock (louder, traditional mid center); tone-stack knobs rarely translate between Jazz and Rock—re-dial Bass/Mid/Treble and check ChVol.'
                : 'Switched HD2_AmpGSG100 JazzRock -> Jazz (quieter, lower mid center); tone-stack knobs rarely translate between Jazz and Rock—re-dial Bass/Mid/Treble and check ChVol.'
            )
          }
        }
        if ('MidSwitch' in modelEntry.params && filteredParams.MidSwitch === undefined) {
          const editWantsMidOff =
            /\bmid\s*(?:switch|boost)\s*(?:off|disabled|bypassed|false)\b|\b(?:disable|turn\s+off|bypass|no|without|avoid|don'?t\s+use)\s+(?:the\s+)?mid\s*(?:switch|boost)\b/i.test(
              recentUserIntentText
            )
          const editWantsMidOn =
            !editWantsMidOff &&
            /\bmid\s*(?:switch|boost)\s*(?:on|enabled|active|true|engaged)\b|\b(?:enable|turn\s+on|engage|with)\s+(?:the\s+)?mid\s*(?:switch|boost)\b/i.test(
              recentUserIntentText
            )
          if (editWantsMidOn && existingFlat.MidSwitch !== true) {
            filteredParams.MidSwitch = true
          } else if (editWantsMidOff && existingFlat.MidSwitch !== false) {
            filteredParams.MidSwitch = false
          }
        }
        if ('FETBoost' in modelEntry.params && filteredParams.FETBoost === undefined) {
          const editWantsFetOff =
            /\b(?:no|without|disable|turn\s+off|bypass|avoid|don'?t\s+(?:use|enable|turn\s+on))\s+(?:the\s+)?fet\s*boost\b|\b(?:keep\s+)?(?:the\s+)?fet\s*boost\s*(?:off|disabled|false)\b/i.test(
              recentUserIntentText
            )
          const editWantsFetOn = !editWantsFetOff && /\bfet\s*boost\b/i.test(recentUserIntentText)
          if (editWantsFetOn && existingFlat.FETBoost !== true) {
            filteredParams.FETBoost = true
          } else if (editWantsFetOff && existingFlat.FETBoost !== false) {
            filteredParams.FETBoost = false
          }
        }
        if ('Bright' in modelEntry.params && typeof filteredParams.Bright === 'boolean') {
          filteredParams.Bright = filteredParams.Bright ? 1 : 0
        }

        // [hx-lock-quality-v5-8d]
        // Amp Master Volume Ceiling Parity Guard in modify_helix_template (cascaded_boutique GSG100 & modern_high_gain)
        if (modelEntry.category === 'amp') {
          const userExplicitHighMasterEdit =
            /\b(?:crank(?:ed|ing)?\s+(?:the\s+)?master|high\s+master|max(?:ed)?\s+master|power[-\s]*tube\s+(?:saturation|clipping|distort)|chunky\s+low\s*end|master\s*(?:vol(?:ume)?)?\s*(?:at|to|:|=)\s*(?:0\.[6-9]\d*|1(?:\.0)?\b|[6-9](?:\.\d)?\b|10\b|[6-9]\d%|100%))\b/i.test(
              recentUserIntentText
            )
          const editMasterKey =
            'Master' in modelEntry.params
              ? 'Master'
              : 'MasterVol' in modelEntry.params
                ? 'MasterVol'
                : 'ODMaster' in modelEntry.params
                  ? 'ODMaster'
                  : undefined
          if (editMasterKey && editMasterKey in filteredParams && !userExplicitHighMasterEdit) {
            const rawM = Number(filteredParams[editMasterKey])
            const normM =
              Number.isFinite(rawM) && rawM > 10 && rawM <= 100
                ? rawM / 100
                : Number.isFinite(rawM) && rawM > 1 && rawM <= 10
                  ? rawM / 10
                  : rawM
            const mergedAmpPreview = { ...existingFlat, ...filteredParams }
            const ampClassEdit = classifyAmpGainTopology(modelEntry.model, mergedAmpPreview)
            const isOmegaChunkyLowEdit =
              /OmegaGrano/i.test(modelEntry.model) &&
              typeof mergedAmpPreview.Volume === 'number' &&
              (mergedAmpPreview.Volume as number) <= 0.45
            if (!isOmegaChunkyLowEdit && Number.isFinite(normM)) {
              if (ampClassEdit === 'cascaded_boutique' && normM > 0.58) {
                filteredParams[editMasterKey] = 0.5
                warnings.push(
                  `Controlled "${modelEntry.model}" ${editMasterKey} (${Number(normM.toFixed(2))} -> 0.50) to avoid harsh 100W power-amp clipping; use ChVol for clean output loudness.`
                )
              } else if (ampClassEdit === 'modern_high_gain' && normM > 0.65) {
                filteredParams[editMasterKey] = 0.5
                warnings.push(
                  `Controlled preamp-driven high-gain "${modelEntry.model}" ${editMasterKey} (${Number(normM.toFixed(2))} -> 0.50) to prevent flubby power-tube sag; use ChVol/Level for loudness.`
                )
              }
            }
          }
        }

        // [hx-oem-amp-guards-v5-7j-s2]
        if (modelEntry.category === 'amp' && modelEntry.model !== 'HD2_AmpGSG100') {
          const oemEditRes = applyOemAmpSwitchGuards(
            modelEntry.model,
            filteredParams,
            modelEntry.params,
            recentUserIntentText,
            existingFlat
          )
          if (oemEditRes.warnings.length > 0) warnings.push(...oemEditRes.warnings)
        }

        // Coupling 5: Modulation manual float Speed/Rate flips TempoSync1 -> false when SyncSelect1 was not passed
        if (
          modelEntry.category === 'modulation' &&
          'TempoSync1' in modelEntry.params &&
          (('Speed' in filteredParams && typeof filteredParams.Speed === 'number') ||
            ('Rate' in filteredParams && typeof filteredParams.Rate === 'number')) &&
          filteredParams.TempoSync1 === undefined &&
          filteredParams.SyncSelect1 === undefined &&
          existingFlat.TempoSync1 === true
        ) {
          filteredParams.TempoSync1 = false
        }

        // Coupling 6: Always un-park stored negative Headroom (-11.62 dB), sub-25Hz LowCut, & Trails=false on CrissCross Delay (`1:b14`)
        if (targetSlot.model === 'HD2_DelayCrissCrossStereo' && u.enabled !== false) {
          if (
            filteredParams.Headroom === undefined &&
            typeof existingFlat.Headroom === 'number' &&
            (existingFlat.Headroom as number) < 0
          ) {
            filteredParams.Headroom = 0
          }
          if (
            filteredParams.LowCut === undefined &&
            typeof existingFlat.LowCut === 'number' &&
            (existingFlat.LowCut as number) < 25
          ) {
            filteredParams.LowCut = 100
          }
          const curDlyTrails = (
            block.harness as { params?: { Trails?: { value?: unknown } } } | undefined
          )?.params?.Trails?.value
          if (curDlyTrails === false && filteredParams.Trails === undefined) {
            setSyncedHarnessTrails(block, true)
            harnessParamChanged = true
          }
          const nextSyncOff =
            filteredParams.TempoSync1 === false ||
            (filteredParams.TempoSync1 === undefined && existingFlat.TempoSync1 === false)
          if (nextSyncOff && filteredParams.TimeA === undefined && existingFlat.TimeA === 0) {
            filteredParams.TimeA = 0.375
            if (filteredParams.TimeB === undefined && existingFlat.TimeB === 0) {
              filteredParams.TimeB = 0.5
            }
          }
        }

        // Coupling 7: Dynamic Hall (`1:b07`) 29.5s extreme Decay & -14.3 dB Level trim on rhythm/W/D/W edits
        if (targetSlot.model === 'VIC_ReverbRotatingStereo' && u.enabled !== false) {
          const wantsTightOrWdw =
            userExplicitlyWantsWdw ||
            /\b(?:rhythm|tight(?:er)?|short|room|subtle|clean\s+up|less\s+wash)\b/i.test(
              recentUserIntentText
            )
          if (
            wantsTightOrWdw &&
            filteredParams.Decay === undefined &&
            typeof existingFlat.Decay === 'number' &&
            (existingFlat.Decay as number) >= 20
          ) {
            filteredParams.Decay = 3.2
          }
          if (
            wantsTightOrWdw &&
            filteredParams.Level === undefined &&
            typeof existingFlat.Level === 'number' &&
            (existingFlat.Level as number) <= -12
          ) {
            filteredParams.Level = -6
          }
        }
      }

      let merged: Record<string, unknown> = { ...existingFlat, ...filteredParams }
      if (getWhammyPitchSpec(targetSlot.model)) {
        merged = reconcileWhammyPitchParams(targetSlot.model, merged, {
          allowSymmetricCenter: userExplicitlyWantsSymmetricWhammy,
          allowParkedDry: userExplicitlyWantsWhammyDryStart,
          explicitKeys: new Set(Object.keys(filteredParams)),
          warnings,
        })
      }
      const clamped = validateAndClampParams(targetSlot.model, merged)
      if (
        modelEntry?.category === 'delay' &&
        !userExplicitlyRequestsDelayOscillation(recentUserIntentText)
      ) {
        const fbCeiling = getSafeDelayFeedbackCeiling(targetSlot.model)
        const triggerLimit = fbCeiling < 0.85 ? fbCeiling : 0.88
        for (const fbKey of ['Feedback', 'FeedbackA', 'FeedbackB', 'LFeedback', 'RFeedback']) {
          if (!(fbKey in filteredParams)) continue
          const fbVal = clamped[fbKey]
          if (typeof fbVal === 'number' && fbVal > triggerLimit && fbVal <= 1) {
            clamped[fbKey] = fbCeiling
            warnings.push(
              `Capped delay ${fbKey} to ${fbCeiling} on ${flowIdx}:${blockKey} (${targetSlot.model}) to prevent runaway self-oscillation (specify "self-oscillating / 100% feedback" to override).`
            )
          }
        }
      }
      if (!targetSlot.params) targetSlot.params = {}
      // Scenario 3b: Update param.value and sync param.snapshots[activeSnap] when present
      for (const [k, v] of Object.entries(clamped)) {
        const prevParam = targetSlot.params[k]
        const nextParam: HspParamValue = {
          ...(prevParam ?? {}),
          value: v,
        }
        if (
          prevParam &&
          Array.isArray(prevParam.snapshots) &&
          activeSnap >= 0 &&
          activeSnap < prevParam.snapshots.length
        ) {
          const nextSnaps = [...prevParam.snapshots]
          nextSnaps[activeSnap] = v
          nextParam.snapshots = nextSnaps
        }
        targetSlot.params[k] = nextParam
      }

      // One-line backend cure: auto-enable bypassed processing blocks when actively swapping models
      // or tuning parameters without an explicit `enabled: false` on this or any later batch entry.
      const blockCompositeKey = `${flowIdx}:${blockKey}`
      const hasLaterExplicitDisable = rawUpdates.slice(updIdx + 1).some((laterUpd, offset) => {
        const laterIdx = updIdx + 1 + offset
        if (blockedUpdateIndices.has(laterIdx) || !laterUpd || typeof laterUpd !== 'object') {
          return false
        }
        const lu = laterUpd as { flowIndex?: number; blockKey?: string; enabled?: boolean }
        const lFlow = typeof lu.flowIndex === 'number' ? lu.flowIndex : 0
        return `${lFlow}:${String(lu.blockKey ?? '')}` === blockCompositeKey && lu.enabled === false
      })
      if (!isRoutingBlock) {
        touchedFxBlockKeys.add(blockCompositeKey)
        const recSet = explicitlySetParamKeysByBlock.get(blockCompositeKey) ?? new Set<string>()
        for (const fk of Object.keys(filteredParams)) {
          recSet.add(fk)
        }
        if (harnessParamChanged) {
          recSet.add('Trails')
        }
        explicitlySetParamKeysByBlock.set(blockCompositeKey, recSet)
        if (block.type === 'cab' && slotIdx === 1) {
          const s1CutSet =
            explicitSlot1CabCutKeys.get(blockCompositeKey) ?? new Set<'LowCut' | 'HighCut'>()
          if ('LowCut' in filteredParams) s1CutSet.add('LowCut')
          if ('HighCut' in filteredParams) s1CutSet.add('HighCut')
          if (s1CutSet.size > 0) explicitSlot1CabCutKeys.set(blockCompositeKey, s1CutSet)
        }
      }
      const appliedMeaningfulEdit =
        modelChanged || harnessParamChanged || Object.keys(filteredParams).length > 0
      if (isSplitOrJoinBlock && appliedMeaningfulEdit) {
        touchedSplitJoinKeys.add(blockCompositeKey)
      }
      const keepBypassedByDefault =
        (targetSlot.model === 'VIC_DelayPolySustain' &&
          !userExplicitlyRequestsPolySustainOn(recentUserIntentText)) ||
        (targetSlot.model === 'VIC_FeedbackSim' &&
          !userExplicitlyRequestsFeedbackerOn(recentUserIntentText))
      if (
        !isRoutingBlock &&
        !keepBypassedByDefault &&
        appliedMeaningfulEdit &&
        typeof u.enabled !== 'boolean' &&
        !hasLaterExplicitDisable &&
        !allExplicitDisableKeys.has(blockCompositeKey) &&
        block['@enabled']?.value === false
      ) {
        const prevEnabled = block['@enabled'] ?? { value: true }
        const nextEnabled: HspBlock['@enabled'] = { ...prevEnabled, value: true }
        if (
          Array.isArray(prevEnabled.snapshots) &&
          activeSnap >= 0 &&
          activeSnap < prevEnabled.snapshots.length
        ) {
          const nextSnaps = [...prevEnabled.snapshots]
          nextSnaps[activeSnap] = true
          nextEnabled.snapshots = nextSnaps
        }
        block['@enabled'] = nextEnabled
      }
    }
  }

  // [hx-locked-solo2-fixes-v5-9h-s2]
  // Clamp inherited positive `P35_AppDSPJoin` master `Level` (e.g. `000_Like a Stone.hsp` `+3 dB` -> `0 dB`)
  // on non-WDW template adaptations when parallel `A Level` & `B Level` remain near `0 dB`
  if (
    !userExplicitlyWantsWdw &&
    (touchedFxBlockKeys.size > 0 || touchedSplitJoinKeys.size > 0 || rawUpdates.length > 0)
  ) {
    const combinedJoinIntent = [
      recentUserIntentText,
      strippedLatestUserMsg,
      getActiveAcousticAuditContext().userText,
    ]
      .filter((s) => typeof s === 'string' && s.trim().length > 0)
      .join('\n')
    const userExplicitPositiveJoinLevel =
      /\b(?:merge|join)\b[^.\n]{0,45}\blevel\s*(?:at|to|:|=)?\s*\+?[1-9]/i.test(combinedJoinIntent)
    if (!userExplicitPositiveJoinLevel) {
      for (let jFlowIdx = 0; jFlowIdx < doc.preset.flow.length; jFlowIdx++) {
        const jFlow = doc.preset.flow[jFlowIdx]
        if (!jFlow || typeof jFlow !== 'object') continue
        for (const [jKey, jBlk] of Object.entries(jFlow)) {
          if (!jBlk || jBlk.type !== 'join' || jBlk['@enabled']?.value === false) continue
          const jCompKey = `${jFlowIdx}:${jKey}`
          if (explicitlySetParamKeysByBlock.get(jCompKey)?.has('Level')) continue
          const jParams = jBlk.slot?.[0]?.params
          if (!jParams) continue
          const curMasterLvl = typeof jParams.Level?.value === 'number' ? jParams.Level.value : 0
          const curALvl = typeof jParams['A Level']?.value === 'number' ? jParams['A Level'].value : 0
          const curBLvl = typeof jParams['B Level']?.value === 'number' ? jParams['B Level'].value : 0
          if (curMasterLvl > 0.05 && curALvl >= -1 && curBLvl >= -1) {
            const prevLvl = jParams.Level
            const nextLvl: HspParamValue = { ...(prevLvl ?? {}), value: 0 }
            if (
              prevLvl &&
              Array.isArray(prevLvl.snapshots) &&
              activeSnap >= 0 &&
              activeSnap < prevLvl.snapshots.length
            ) {
              const snaps = [...prevLvl.snapshots]
              snaps[activeSnap] = 0
              nextLvl.snapshots = snaps
            }
            jParams.Level = nextLvl
            touchedSplitJoinKeys.add(jCompKey)
            warnings.push(
              `Normalized Merge ${jCompKey} (P35_AppDSPJoin) master Level (+${curMasterLvl} dB -> 0 dB) to prevent parallel-summing overshoot.`
            )
          }
        }
      }
    }
  }

  // [hx-locked-nocab-cut-mirror-v5-9k]
  // When `lockStructure=true` skips a `NoCab` clear on Dual-Cab `slot[1]`, mirror `slot[0]`'s
  // `LowCut` / `HighCut` onto `slot[1]` (unless `slot[1]` explicitly set its own cut) to avoid L/R brightness tilt.
  if (lockStructure && skippedStructuralEdits.length > 0) {
    const seenSkippedNoCabCoords = new Set<string>()
    for (const skippedMsg of skippedStructuralEdits) {
      const noCabMatch = /^Skipped clearing right cab slot \(NO CAB\) on (\d+):([A-Za-z0-9_]+)\b/i.exec(
        skippedMsg
      )
      if (!noCabMatch) continue
      const ncFlowIdx = Number(noCabMatch[1])
      const ncBlockKey = noCabMatch[2]
      const ncCompKey = `${ncFlowIdx}:${ncBlockKey}`
      if (seenSkippedNoCabCoords.has(ncCompKey)) continue
      seenSkippedNoCabCoords.add(ncCompKey)

      const cabBlock = doc.preset.flow[ncFlowIdx]?.[ncBlockKey]
      if (
        !cabBlock ||
        cabBlock.type !== 'cab' ||
        !Array.isArray(cabBlock.slot) ||
        cabBlock.slot.length < 2
      ) {
        continue
      }
      const s0 = cabBlock.slot[0]
      const s1 = cabBlock.slot[1]
      if (!s0?.params || !s1?.params || isRightSlotNoCabSpecifier(s1.model)) continue
      if (isBassCabModel(s0.model) !== isBassCabModel(s1.model)) continue

      const s1ExplicitCuts = explicitSlot1CabCutKeys.get(ncCompKey)
      const s1ModelEntry = getModel(s1.model)
      const mirroredCuts: string[] = []

      for (const cutKey of ['LowCut', 'HighCut'] as const) {
        if (s1ExplicitCuts?.has(cutKey)) continue
        const rawS0Val = s0.params[cutKey]?.value
        if (typeof rawS0Val !== 'number' || !Number.isFinite(rawS0Val)) continue
        const s1SupportsCut = Boolean(
          (s1ModelEntry && cutKey in s1ModelEntry.params) || cutKey in s1.params
        )
        if (!s1SupportsCut) continue

        const clampedCutMap = s1ModelEntry
          ? validateAndClampParams(s1.model, { [cutKey]: rawS0Val })
          : { [cutKey]: rawS0Val }
        const nextCutVal =
          typeof clampedCutMap[cutKey] === 'number' &&
          Number.isFinite(clampedCutMap[cutKey] as number)
            ? (clampedCutMap[cutKey] as number)
            : rawS0Val
        const curS1Val =
          typeof s1.params[cutKey]?.value === 'number'
            ? (s1.params[cutKey].value as number)
            : undefined
        if (curS1Val !== undefined && Math.abs(curS1Val - nextCutVal) <= 1e-4) continue

        const prevCut = s1.params[cutKey]
        const nextParam: HspParamValue = { ...(prevCut ?? {}), value: nextCutVal }
        if (
          prevCut &&
          Array.isArray(prevCut.snapshots) &&
          activeSnap >= 0 &&
          activeSnap < prevCut.snapshots.length
        ) {
          const snaps = [...prevCut.snapshots]
          snaps[activeSnap] = nextCutVal
          nextParam.snapshots = snaps
        }
        s1.params[cutKey] = nextParam
        mirroredCuts.push(`${cutKey}=${Math.round(nextCutVal)} Hz`)
      }

      if (mirroredCuts.length > 0) {
        warnings.push(
          `Mirrored locked Dual Cab ${ncCompKey} slot 0 ${mirroredCuts.join(', ')} onto slot 1 (${s1.model}) after skipping NO CAB clear.`
        )
      }
    }
  }

  // Reconcile touched Dual-Cab blocks: maintain L/R stereo separation and a single 0ms Haas anchor slot
  for (const { flowIdx, blockKey, explicitPositiveDelaySlots } of touchedDualCabBlocks.values()) {
    const cabBlock = doc.preset.flow[flowIdx]?.[blockKey]
    if (!cabBlock || cabBlock.type !== 'cab' || !Array.isArray(cabBlock.slot) || cabBlock.slot.length < 2) {
      continue
    }
    const s0 = cabBlock.slot[0]
    const s1 = cabBlock.slot[1]
    if (!s0?.params || !s1?.params) continue

    const setSlotNumericParam = (slot: typeof s0, key: string, val: number) => {
      const prev = slot.params[key]
      const next: HspParamValue = { ...(prev ?? {}), value: val }
      if (prev && Array.isArray(prev.snapshots) && activeSnap >= 0 && activeSnap < prev.snapshots.length) {
        const snaps = [...prev.snapshots]
        snaps[activeSnap] = val
        next.snapshots = snaps
      }
      slot.params[key] = next
    }

    if (!lockStructure && !userExplicitlyMentionsCabPan) {
      const p0 = typeof s0.params.Pan?.value === 'number' ? s0.params.Pan.value : 0.0
      const p1 = typeof s1.params.Pan?.value === 'number' ? s1.params.Pan.value : 1.0
      if (Math.abs(p0 - p1) < 0.1) {
        setSlotNumericParam(s0, 'Pan', 0.0)
        setSlotNumericParam(s1, 'Pan', 1.0)
        warnings.push(
          `Restored Left (0.0) / Right (1.0) stereo Pan across dual-cab slots on ${flowIdx}:${blockKey}.`
        )
      }
    }

    const d0 = typeof s0.params.Delay?.value === 'number' ? s0.params.Delay.value : 0
    const d1 = typeof s1.params.Delay?.value === 'number' ? s1.params.Delay.value : 0
    if (d0 > 0 && d1 > 0) {
      if (explicitPositiveDelaySlots.size === 1) {
        // AI set a new Haas offset on one slot while the opposite slot had a leftover Haas delay:
        // zero the untouched opposite slot so the new Haas offset is exact and pick attack stays at 0ms.
        const activeHaasSlot = [...explicitPositiveDelaySlots][0]
        const anchorSlot = activeHaasSlot === 0 ? s1 : s0
        const anchorIdx = activeHaasSlot === 0 ? 1 : 0
        setSlotNumericParam(anchorSlot, 'Delay', 0)
        warnings.push(
          `Anchored ${flowIdx}:${blockKey} slot ${anchorIdx} Delay to 0ms so slot ${activeHaasSlot} provides the exact Haas stereo offset without dual-cab latency.`
        )
      } else if (Math.abs(d0 - d1) < 1e-6) {
        setSlotNumericParam(s0, 'Delay', 0)
        warnings.push(
          `Anchored ${flowIdx}:${blockKey} slot 0 Delay to 0ms so slot 1 provides the Haas stereo offset.`
        )
      } else {
        const minD = Math.min(d0, d1)
        setSlotNumericParam(s0, 'Delay', Number((d0 - minD).toFixed(6)))
        setSlotNumericParam(s1, 'Delay', Number((d1 - minD).toFixed(6)))
        warnings.push(
          `Normalized dual-cab Haas delays on ${flowIdx}:${blockKey} so the leading cab anchors at 0ms.`
        )
      }
    }

    // [hx-lock-quality-polish-v5-8e]
    // Dual-Cab Complementary Mic Parity Guard in modify_helix_template (prevents cab-dual-identical-mics on same-cab dual cabs)
    const userExplicitIdenticalMicsEdit =
      /\b(?:same\s+mic\s+on\s+both|identical\s+mics?|both\s+(?:slots?|cabs?)\s+(?:with|using)\s+(?:the\s+)?same\s+mic)\b/i.test(
        recentUserIntentText
      )
    if (
      !userExplicitIdenticalMicsEdit &&
      s0.model === s1.model &&
      s0.model.startsWith('HD2_CabMicIr_')
    ) {
      const m0Val = s0.params.Mic?.value
      const m1Val = s1.params.Mic?.value
      const sameMic =
        (m0Val === undefined && m1Val === undefined) ||
        (m0Val !== undefined && m1Val !== undefined && String(m0Val).toLowerCase() === String(m1Val).toLowerCase())
      const a0 =
        typeof s0.params.Angle?.value === 'number'
          ? s0.params.Angle.value
          : s0.params.Angle?.value === true
            ? 45
            : 0
      const a1 =
        typeof s1.params.Angle?.value === 'number'
          ? s1.params.Angle.value
          : s1.params.Angle?.value === true
            ? 45
            : 0
      const dist0 = typeof s0.params.Distance?.value === 'number' ? s0.params.Distance.value : 2.0
      const dist1 = typeof s1.params.Distance?.value === 'number' ? s1.params.Distance.value : 2.0
      const pos0 = typeof s0.params.Position?.value === 'number' ? s0.params.Position.value : 0.25
      const pos1 = typeof s1.params.Position?.value === 'number' ? s1.params.Position.value : 0.25
      if (sameMic && a0 === a1 && Math.abs(dist0 - dist1) < 0.5 && Math.abs(pos0 - pos1) < 0.15) {
        const comp = resolveComplementaryCabMicIndex(s1.model, m0Val)
        if (comp) {
          setSlotNumericParam(s1, 'Mic', comp.index)
          const nextDist = Math.min(12, Math.max(1, Math.round((dist0 + 1.0) * 4) / 4))
          if (Math.abs(dist0 - dist1) < 0.25) {
            setSlotNumericParam(s1, 'Distance', nextDist)
          }
          warnings.push(
            `Paired complementary right-slot mic "${comp.label}" (Distance=${s1.params.Distance?.value ?? nextDist}") on Dual Cab ${flowIdx}:${blockKey} (${s1.model}) so both slots add tonal depth instead of duplicating identical mics.`
          )
        }
      }
    }
  }

  const setSyncedSlotParam = (
    slot: { params: Record<string, HspParamValue> },
    key: string,
    val: number | boolean | string
  ) => {
    const prev = slot.params[key]
    const next: HspParamValue = { ...(prev ?? {}), value: val }
    if (prev && Array.isArray(prev.snapshots) && activeSnap >= 0 && activeSnap < prev.snapshots.length) {
      const snaps = [...prev.snapshots]
      snaps[activeSnap] = val
      next.snapshots = snaps
    }
    slot.params[key] = next
  }

  if (wetDelayIntent.bypassAllModulation) {
    doc.preset.flow.forEach((flObj, fIdx) => {
      for (const [bKey, blk] of Object.entries(flObj ?? {})) {
        if (blk.type !== 'fx') continue
        const s0 = blk.slot?.[0]
        const m0 = s0 ? getModel(s0.model) : undefined
        if (m0?.category === 'modulation' && (blk['@enabled']?.value ?? true)) {
          const prevEn = blk['@enabled'] ?? { value: false }
          const nextEn: HspBlock['@enabled'] = { ...prevEn, value: false }
          if (Array.isArray(prevEn.snapshots) && activeSnap >= 0 && activeSnap < prevEn.snapshots.length) {
            const snaps = [...prevEn.snapshots]
            snaps[activeSnap] = false
            nextEn.snapshots = snaps
          }
          blk['@enabled'] = nextEn
          warnings.push(`Bypassed modulation block ${fIdx}:${bKey} (${s0!.model}) per request.`)
        }
      }
    })
  }

  if (userExplicitlyWantsWdw && doc.preset.flow.length === 2) {
    const flow1 = doc.preset.flow[1]
    const f1Splits = Object.values(flow1 ?? {}).filter((b) => b.type === 'split')
    const f1SplitPos = f1Splits.length > 0 ? Math.max(...f1Splits.map((b) => b.position)) : -1
    if (f1SplitPos >= 0) {
      for (const [bKey, blk] of Object.entries(flow1)) {
        if (blk.type !== 'fx') continue
        const s0 = blk.slot?.[0]
        const m0 = s0 ? getModel(s0.model) : undefined
        if (!s0 || !m0 || (m0.category !== 'delay' && m0.category !== 'reverb')) continue

        const compKey = `1:${bKey}`
        if (
          blk.position > f1SplitPos &&
          blk['@enabled']?.value === false &&
          !allExplicitDisableKeys.has(compKey)
        ) {
          const prevEn = blk['@enabled'] ?? { value: true }
          const nextEn: HspBlock['@enabled'] = { ...prevEn, value: true }
          if (Array.isArray(prevEn.snapshots) && activeSnap >= 0 && activeSnap < prevEn.snapshots.length) {
            const snaps = [...prevEn.snapshots]
            snaps[activeSnap] = true
            nextEn.snapshots = snaps
          }
          blk['@enabled'] = nextEn
          touchedFxBlockKeys.add(compKey)
          warnings.push(
            `Auto-enabled parallel Flow 1 wet branch ${compKey} (${s0.model}) so W/D/W Path B outputs wet signal instead of bypassed dry bleed.`
          )
        }

        if (!(blk['@enabled']?.value ?? true)) continue

        if ('Mix' in m0.params) {
          const curMix = typeof s0.params?.Mix?.value === 'number' ? (s0.params.Mix.value as number) : 0
          if (curMix < 0.99) {
            setSyncedSlotParam(s0, 'Mix', 1.0)
            warnings.push(
              `Enforced Mix=1.0 (100% kill-dry) on Flow 1 wet block ${compKey} (${s0.model}) for true W/D/W routing.`
            )
          }
        }

        const expSet = explicitlySetParamKeysByBlock.get(compKey) ?? new Set<string>()
        if (wetDelayIntent.wetLevelDb !== undefined && 'Level' in m0.params) {
          const curLvl =
            typeof s0.params?.Level?.value === 'number' ? (s0.params.Level.value as number) : undefined
          const isNormalizedPositiveMistake =
            wetDelayIntent.wetLevelDb < 0 &&
            curLvl !== undefined &&
            curLvl > 0 &&
            curLvl <= 1
          if (!expSet.has('Level') || isNormalizedPositiveMistake) {
            setSyncedSlotParam(s0, 'Level', wetDelayIntent.wetLevelDb)
          }
        }

        if (wetDelayIntent.trails !== undefined && !expSet.has('Trails')) {
          setSyncedHarnessTrails(blk, wetDelayIntent.trails)
        }
      }
    }
  }

  // Backfill explicit user-requested stereo delay subdivisions, Headroom (dB), and Trails on active touched delay blocks
  doc.preset.flow.forEach((flObj, fIdx) => {
    for (const [bKey, blk] of Object.entries(flObj ?? {})) {
      if (blk.type !== 'fx' || !(blk['@enabled']?.value ?? true)) continue
      const compKey = `${fIdx}:${bKey}`
      if (!touchedFxBlockKeys.has(compKey)) continue
      const s0 = blk.slot?.[0]
      const m0 = s0 ? getModel(s0.model) : undefined
      if (!s0 || !m0 || m0.category !== 'delay' || s0.model === 'VIC_DelayPolySustain') continue
      if (!s0.params) s0.params = {}
      const expSet = explicitlySetParamKeysByBlock.get(compKey) ?? new Set<string>()

      if (
        wetDelayIntent.leftSync !== undefined &&
        'SyncSelect1' in m0.params &&
        !expSet.has('SyncSelect1') &&
        !expSet.has('TimeA') &&
        !expSet.has('Time')
      ) {
        if ('TempoSync1' in m0.params) setSyncedSlotParam(s0, 'TempoSync1', true)
        setSyncedSlotParam(s0, 'SyncSelect1', wetDelayIntent.leftSync)
        if ('PanA' in m0.params && !expSet.has('PanA')) {
          setSyncedSlotParam(s0, 'PanA', 0)
        }
      } else if (
        wetDelayIntent.singleSync !== undefined &&
        'SyncSelect1' in m0.params &&
        !expSet.has('SyncSelect1') &&
        !expSet.has('TimeA') &&
        !expSet.has('Time')
      ) {
        if ('TempoSync1' in m0.params) setSyncedSlotParam(s0, 'TempoSync1', true)
        setSyncedSlotParam(s0, 'SyncSelect1', wetDelayIntent.singleSync)
      }

      if (
        wetDelayIntent.rightSync !== undefined &&
        'SyncSelect2' in m0.params &&
        !expSet.has('SyncSelect2') &&
        !expSet.has('TimeB')
      ) {
        if ('TempoSync2' in m0.params) setSyncedSlotParam(s0, 'TempoSync2', true)
        setSyncedSlotParam(s0, 'SyncSelect2', wetDelayIntent.rightSync)
        if ('PanB' in m0.params && !expSet.has('PanB')) {
          setSyncedSlotParam(s0, 'PanB', 1)
        }
      }

      if (
        wetDelayIntent.headroomDb !== undefined &&
        'Headroom' in m0.params &&
        !expSet.has('Headroom')
      ) {
        setSyncedSlotParam(s0, 'Headroom', wetDelayIntent.headroomDb)
      }

      if (wetDelayIntent.trails !== undefined && !expSet.has('Trails')) {
        setSyncedHarnessTrails(blk, wetDelayIntent.trails)
      }
    }
  })

  // Coupling 8: Acoustic Sim (`0:b01` L6SPB_AcousGtrSim*) <-> Electric Core Mutual Exclusion
  const wantsLayeredElectricAcoustic =
    /\b(?:blend|layer|parallel|both|mix)\b[\s\S]{0,40}\b(?:electric|amp|overdrive)\b/i.test(
      recentUserIntentText
    )
  if (!wantsLayeredElectricAcoustic) {
    const explicitEnableKeys = new Set<string>()
    rawUpdates.forEach((ru, idx) => {
      if (blockedUpdateIndices.has(idx) || !ru || typeof ru !== 'object') return
      const uObj = ru as { flowIndex?: number; blockKey?: string; enabled?: boolean }
      if (uObj.enabled === true && uObj.blockKey) {
        const fI = typeof uObj.flowIndex === 'number' ? uObj.flowIndex : 0
        explicitEnableKeys.add(`${fI}:${String(uObj.blockKey).replace(/^\d+:/, '')}`)
      }
    })
    doc.preset.flow.forEach((flObj, fIdx) => {
      const acousEntry = Object.entries(flObj ?? {}).find(
        ([bKey, blk]) =>
          blk.type === 'fx' &&
          (blk['@enabled']?.value ?? false) === true &&
          /^L6SPB_AcousGtrSim/i.test(blk.slot?.[0]?.model ?? '') &&
          touchedFxBlockKeys.has(`${fIdx}:${bKey}`)
      )
      if (!acousEntry) return
      const [, acousBlk] = acousEntry
      // [hx-acous-pos-fix] Bypass electric core blocks anywhere on the same path (before or after Acoustic Sim)
      for (const [bKey, blk] of Object.entries(flObj ?? {})) {
        if (blk === acousBlk || blk.path !== acousBlk.path) {
          continue
        }
        const compKey = `${fIdx}:${bKey}`
        if (explicitEnableKeys.has(compKey)) continue
        const sModel = blk.slot?.[0]?.model ?? ''
        const mCat = getModel(sModel)?.category
        const isElectricCore =
          blk.type === 'amp' ||
          blk.type === 'cab' ||
          mCat === 'wah' ||
          mCat === 'distortion'
        if (isElectricCore && (blk['@enabled']?.value ?? true) === true) {
          const prevEn = blk['@enabled'] ?? { value: false }
          const nextEn: HspBlock['@enabled'] = { ...prevEn, value: false }
          if (
            Array.isArray(prevEn.snapshots) &&
            activeSnap >= 0 &&
            activeSnap < prevEn.snapshots.length
          ) {
            const snaps = [...prevEn.snapshots]
            snaps[activeSnap] = false
            nextEn.snapshots = snaps
          }
          blk['@enabled'] = nextEn
          warnings.push(
            `Auto-bypassed electric block ${compKey} (${sModel}) because Acoustic Sim is active on Path ${fIdx + 1}${acousBlk.path === 0 ? 'A' : 'B'}.`
          )
        }
      }
    })
  }

  // [hx-lock-quality-v5-8d]
  // Coupling 9: When adapting a loaded template to a different artist/song (e.g. "sound like SRV / Slash"),
  // auto-bypass untouched inherited Wah blocks (when cocked/active wah was not requested) and untouched extreme Tremolo blocks (Intensity >= 0.75)
  const isArtistOrSongAdaptation =
    (/\b(?:sound\s+like|tone\s+(?:like|of|for)|preset\s+(?:like|for)|dial\s+(?:this|in)\s+(?:for|like)|make\s+this\b[^.\n]{0,24}\b(?:sound|like))\b/i.test(
      recentUserIntentText
    ) ||
      Boolean(matchArtistRigSeed(recentUserIntentText, targetVersion))) &&
    !/\b(?:like\s+a\s+stone|audioslave|morello)\b/i.test(recentUserIntentText)
  if (isArtistOrSongAdaptation) {
    const explicitEnabledInBatch = new Set<string>()
    rawUpdates.forEach((ru, idx) => {
      if (blockedUpdateIndices.has(idx) || !ru || typeof ru !== 'object') return
      const uObj = ru as { flowIndex?: number; blockKey?: string; enabled?: boolean }
      if (uObj.enabled === true && uObj.blockKey) {
        const fI = typeof uObj.flowIndex === 'number' ? uObj.flowIndex : 0
        explicitEnabledInBatch.add(`${fI}:${String(uObj.blockKey).replace(/^\d+:/, '')}`)
      }
    })
    const wantsActiveWahAdaptation =
      /\b(?:cocked[-\s]*wah|fixed[-\s]*wah|parked[-\s]*wah|half[-\s]*cocked|wah\s+(?:on|engaged|enabled|active|pedal\s+at)|engage\s+(?:the\s+)?wah|with\s+(?:an?\s+)?(?:active\s+)?wah|auto[-\s]*wah|touch[-\s]*wah|voodoo\s+child|white\s+room|bulls\s+on\s+parade)\b/i.test(
        recentUserIntentText
      )
    const wantsTremoloAdaptation =
      /\b(?:tremolo|trem\b|chop(?:py)?|stutter|puls(?:e|ing)|vibrato|surf|swamp|boulevard\s+of\s+broken|how\s+soon\s+is\s+now|bang\s+bang|born\s+on\s+the\s+bayou)\b/i.test(
        recentUserIntentText
      )
    // [hx-lock-quality-polish-v5-8e]
    doc.preset.flow.forEach((flObj, fIdx) => {
      for (const [bKey, blk] of Object.entries(flObj ?? {})) {
        if (blk.type !== 'fx' || (blk['@enabled']?.value ?? false) !== true) continue
        const compKey = `${fIdx}:${bKey}`
        if (explicitEnabledInBatch.has(compKey)) continue
        const s0 = blk.slot?.[0]
        const m0 = s0 ? getModel(s0.model) : undefined
        if (!s0 || !m0) continue

        if (m0.category === 'wah' && !wantsActiveWahAdaptation && !touchedFxBlockKeys.has(compKey)) {
          const prevEn = blk['@enabled'] ?? { value: false }
          const nextEn: HspBlock['@enabled'] = { ...prevEn, value: false }
          if (Array.isArray(prevEn.snapshots) && activeSnap >= 0 && activeSnap < prevEn.snapshots.length) {
            const snaps = [...prevEn.snapshots]
            snaps[activeSnap] = false
            nextEn.snapshots = snaps
          }
          blk['@enabled'] = nextEn
          warnings.push(
            `Auto-bypassed inherited Wah block ${compKey} (${s0.model}) because no active/cocked wah was requested.`
          )
          continue
        }

        if (/^HD2_Tremolo/i.test(s0.model) && !wantsTremoloAdaptation) {
          const rawInt = s0.params?.Intensity?.value
          const intNum = typeof rawInt === 'number' ? rawInt : Number(rawInt)
          if (Number.isFinite(intNum) && intNum >= 0.75) {
            const prevEn = blk['@enabled'] ?? { value: false }
            const nextEn: HspBlock['@enabled'] = { ...prevEn, value: false }
            if (Array.isArray(prevEn.snapshots) && activeSnap >= 0 && activeSnap < prevEn.snapshots.length) {
              const snaps = [...prevEn.snapshots]
              snaps[activeSnap] = false
              nextEn.snapshots = snaps
            }
            blk['@enabled'] = nextEn
            warnings.push(
              `Auto-bypassed inherited heavy Tremolo block ${compKey} (${s0.model}, Intensity=${Number(intNum.toFixed(2))}) because this artist/song adaptation does not call for choppy tremolo.`
            )
          }
        }
      }
    })
  }

  const validation = validateHspDocument(doc)
  if (!validation.valid) {
    return {
      ok: false,
      errors: validation.errors,
      lockedStructure: lockStructure,
      skippedStructuralEdits,
    }
  }

  const hspString = serializeHspDocument(doc)
  const decoded = decodeHspString(hspString)
  if (!decoded.ok || !decoded.summary) {
    return {
      ok: false,
      errors: [decoded.error ?? 'Failed to decode modified preset'],
    }
  }

  const filename = sanitizeHspFilename(doc.meta.name)
  onHspGenerated?.({
    filename,
    hspString,
    summary: decoded.summary,
    document: doc,
  })

  const finalBlocks = decoded.summary.flows.flatMap((f) =>
    f.blocks.map((b) => ({
      flowIndex: f.flowIndex,
      blockKey: b.blockKey,
      type: b.type,
      model: b.slots[0]?.modelId,
      slots: b.slots.map((s) => s.modelId),
      enabled: b.enabled,
    }))
  )
  const usageNotes = buildPerformanceUsageNotes(decoded.summary, recentUserIntentText, {
    isFreshGenerate: false,
  })

  if (isLocal) {
    const blockCount = decoded.summary.flows.reduce((sum, f) => sum + f.blocks.length, 0)
    const compactFinalBlocks = decoded.summary.flows.flatMap((f) =>
      f.blocks
        .filter(
          (b) =>
            (b.type !== 'input' &&
              b.type !== 'output' &&
              b.type !== 'split' &&
              b.type !== 'join') ||
            touchedSplitJoinKeys.has(`${f.flowIndex}:${b.blockKey}`)
        )
        .map(
          (b) =>
            `${f.flowIndex}:${b.blockKey} (${b.type}): ${formatBlockSlotsForLocal(
              b,
              true
            )} [${b.enabled ? 'ON' : 'OFF'}]`
        )
    )
    return {
      ok: true,
      filename,
      name: decoded.summary.name,
      tempo: decoded.summary.tempo,
      blockCount,
      lockedStructure: lockStructure,
      ...(skippedStructuralEdits.length > 0 ? { skippedStructuralEdits } : {}),
      ...(skippedUnrequestedSiblings.length > 0 ? { skippedUnrequestedSiblings } : {}),
      ...(droppedParams.length > 0 ? { droppedParams } : {}),
      ...(warnings.length > 0 ? { warnings } : {}),
      ...(usageNotes.length > 0 ? { usageNotes } : {}),
      ...(decoded.summary.topology ? { topology: decoded.summary.topology.shortBadge } : {}),
      finalBlocks: compactFinalBlocks,
      note: lockStructure
        ? `Preset saved (lockStructure=true). STOP calling tools and write your concise preset summary now using ONLY finalBlocks${usageNotes.length > 0 ? ' and clearly relay usageNotes to the user' : ''}.`
        : `Preset saved (lockStructure=false, unlocked). STOP calling tools and write your concise preset summary now using ONLY finalBlocks${usageNotes.length > 0 ? ' and clearly relay usageNotes to the user' : ''} (nothing is locked—never tell the user to uncheck Lock Structure).`,
    }
  }

  return {
    ok: true,
    filename,
    summary: decoded.summary,
    validation,
    lockedStructure: lockStructure,
    skippedStructuralEdits,
    ...(skippedUnrequestedSiblings.length > 0 ? { skippedUnrequestedSiblings } : {}),
    ...(droppedParams.length > 0 ? { droppedParams } : {}),
    ...(warnings.length > 0 ? { warnings } : {}),
    ...(usageNotes.length > 0 ? { usageNotes } : {}),
    finalBlocks,
  }
}
