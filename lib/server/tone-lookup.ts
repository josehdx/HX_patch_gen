// [hx-decompose-v5-7q-s1]
// [hx-tone-lookup-explainer-v5-9c]
// [hx-tone-lookup-catalog-sweep-v5-9e-s3]
import {
  getDefaultVersion,
  getModel,
  isInternalNonSelectableModel,
  isModelAllowedForVersion,
  isUnsupportedHardwareLoopOrLooperModel,
  normalizeRoutingModelAlias,
  resolveChannelSiblingModel,
  searchModels,
} from './helix-catalog'
import { selectRelevantPlaybookGuidance } from './playbook-engine'

// [hx-tone-lookup-qa-v5-7m]
export const TONE_LOOKUP_EXCLUDED_TOOL_NAMES = new Set([
  'generate_helix_preset',
  'modify_helix_template',
])

const TONE_LOOKUP_NEGATED_VERB_PART =
  '(?:build|create|generate|make|export|save|write|modify|edit|update|tweak|adjust|adapt|change|alter|touch|overwrite)(?:ing)?'

const TONE_LOOKUP_EXPLICIT_NO_PRESET_SOURCE =
  `\\b(?:don'?t|do\\s+not|without|instead\\s+of|never|no)\\s+` +
  `(?:${TONE_LOOKUP_NEGATED_VERB_PART}(?:\\s*(?:,|\\/|\\bor\\b|\\band\\b)\\s*${TONE_LOOKUP_NEGATED_VERB_PART})*\\s+)?` +
  `(?:(?:me|us)\\s+)?(?:a|an|any|the|this|my|current|active)?\\s*(?:presets?|patch(?:es)?|templates?|\\.hsp(?:\\s+files?)?)\\b`

const TONE_LOOKUP_EXPLICIT_NO_PRESET_RE = new RegExp(TONE_LOOKUP_EXPLICIT_NO_PRESET_SOURCE, 'i')
const TONE_LOOKUP_EXPLICIT_NO_PRESET_GLOBAL_RE = new RegExp(TONE_LOOKUP_EXPLICIT_NO_PRESET_SOURCE, 'gi')

// Unambiguous preset build/mutation commands that block Q&A mode whenever present outside a negated "Don't build/modify..." clause
const TONE_LOOKUP_HARD_PRESET_ACTION_RE =
  /\b(?:build|create|generate|make|craft|design|write|export|save|download|modify|edit|update|tweak|adjust|adapt|convert|turn\s+(?:this|it)\s+into|swap|replace|insert|add|remove|delete|re-?wire|rewire|patch\s+file|\.hsp|option\s+[ab12]|apply\s+(?:this|those|these)|give\s+me\s+(?:a|an|the)?\s*(?:[\w'-]+\s+){0,5}(?:preset|patch|rig\s+file|tone(?:\s+preset)?))\b/i

// Dual-role words that can appear either as nouns/concepts in a block explanation ("every parameter and switch", "Split Y and Merge")
// or as imperative preset-editing commands ("Switch the delay to stereo", "Enable the wah", "Bypass all modulation")
const TONE_LOOKUP_DUAL_ROLE_ACTION_RE =
  /\b(?:switch|change|bypass|enable|disable|route|split|merge)\b/i

const TONE_LOOKUP_IMPERATIVE_TOGGLE_RE =
  /(?:^(?:please\s+|now\s+)?(?:switch|change|bypass|enable|disable|route|split|merge)\b|\b(?:and|then|also|please)\s+(?:switch|change|bypass|enable|disable|route|split|merge)\s+(?:the|this|my|all|both|it|path|flow|b\d\d)\b)/i

// [hx-tone-lookup-edge-cases-v5-9e-s1]
const TONE_LOOKUP_PURE_EXPLAINER_LEAD_RE =
  /^(?:please\s+|can\s+you\s+|could\s+you\s+)?(?:explain|describe|walk\s+me\s+through|break\s+down|show\s+me|list(?:\s+out)?|identify|what(?:'s|\s+is|\s+are|\s+does|\s+do|\s+parameters?|\s+params?|\s+controls?|\s+switch(?:es)?)|which\s+|how\s+(?:does|do|is|are|can|to\s+use)|tell\s+me\b|does\s+(?:helix|stadium)|give\s+me\s+(?:a|an|the)?\s*(?:[\w'-]+\s+){0,3}(?:breakdown|rundown|overview|explanation|list))\b/i

const TONE_LOOKUP_PRESET_NOUN_RE = /\b(?:preset|patch|\.hsp\s+file|rackspace)\b/i

const TONE_LOOKUP_QUESTION_RE =
  /(?:\b(?:what(?:'s)?|which|how|show\s+me|walk\s+me\s+through|tell\s+me|list(?:\s+out)?|explain|describe|identify|break\s+down|breakdown|rundown|recommend|suggest|did\s+[a-z]|does\s+(?:helix|stadium|[a-z]+\s+use)|can\s+you\s+(?:tell|show|explain|describe|walk|break|list|identify|recommend)|give\s+me\s+(?:a|an|the)?\s*(?:[\w'-]+\s+){0,4}(?:breakdown|rundown|overview|explanation|list|pedal|effect|amp|cab|block|model|parameters?|settings?|controls?|switch(?:es)?))\b|\?)/i

const TONE_LOOKUP_GEAR_SUBJECT_RE =
  /\b(?:effects?|fx|pedals?|pedalboard|stompbox(?:es)?|amps?|amplifiers?|preamps?|cabs?|cabinets?|blocks?|models?|parameters?|params?|settings?|knobs?|switch(?:es)?|controls?|values?|dial(?:ed|ing)?|distortion|overdrive|fuzz|delay|reverb|chorus|flanger|phaser|vibrato|wah|whammy|pitch|tremolo|rotary|compressor|gate|filter|eq|synth|split|merge|join|signal\s+chain|gear|rig|tone|sound|guitarist|guitar\s+player|artist|song|solo|track|album|intro|riff|(?:agoura|hd2|hx2|vic|l6spb|p35|c63)_[a-z0-9_]+|catalog_masked_block)\b/i

const TONE_LOOKUP_ACTIVE_PRESET_ONLY_RE =
  /\b(?:in\s+(?:this|my|the\s+current|the\s+active)\s+(?:preset|patch|chain)|on\s+b\d\d|flow\s*[01])\b/i

const TONE_LOOKUP_MODEL_TOKEN_RE = /\b((?:Agoura|HD2|HX2|VIC|L6SPB|P35|C63)_[A-Za-z0-9_]+)\b/g
const ROUTING_EXACT_IDS = new Set([
  'C63_InputHost',
  'C63_InputNone',
  'C63_OutputHost',
  'P35_OutputPath2A',
  'P35_OutputPath2B',
  'P35_OutputPath2A_B',
  'P35_AppDSPSplitY',
  'P35_AppDSPSplitAB',
  'P35_AppDSPSplitXOver',
  'P35_AppDSPSplitDyn',
  'P35_AppDSPJoin',
])

type LookupCatalogEntry = NonNullable<ReturnType<typeof getModel>>

const LOOKUP_GENERIC_STOP_TOKENS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'that', 'this', 'what', 'which', 'how',
  'does', 'have', 'has', 'block', 'blocks', 'model', 'models', 'helix', 'stadium', 'native',
  'line', 'effect', 'effects', 'pedal', 'pedals', 'amp', 'amps', 'preamp', 'cab', 'cabs',
  'delay', 'reverb', 'chorus', 'flanger', 'phaser', 'tremolo', 'rotary', 'vibrato',
  'compressor', 'comp', 'gate', 'filter', 'wah', 'pitch', 'synth', 'eq', 'distortion',
  'overdrive', 'fuzz', 'mono', 'stereo', 'parameter', 'parameters', 'param', 'params',
  'switch', 'switches', 'control', 'controls', 'knob', 'knobs', 'setting', 'settings',
  'detail', 'details', 'interact', 'work', 'works', 'every', 'all', 'each',
])

const LOOKUP_BRAND_ONLY_TOKENS = new Set([
  'marshall', 'fender', 'vox', 'mesa', 'boogie', 'boss', 'electro', 'harmonix', 'ehx',
  'mxr', 'ibanez', 'digitech', 'dunlop', 'ampeg', 'orange', 'friedman', 'revv', 'bogner',
  'soldano', 'peavey', 'hiwatt', 'supro', 'roland', 'korg', 'moog', 'electronic',
  'eventide', 'strymon', 'keeley', 'jhs', 'wampler', 'earthquaker', 'walrus', 'chase',
  'bliss', 'fulltone', 'zvex', 'way', 'huge', 'darkglass', 'aguilar', 'gallien',
  'krueger', 'sansamp', 'line6', 'agoura',
])

const CATALOG_TITLE_ACTION_WORDS = new Set([
  'build', 'create', 'generate', 'make', 'craft', 'design', 'write', 'export', 'save',
  'download', 'modify', 'edit', 'update', 'tweak', 'adjust', 'adapt', 'convert', 'swap',
  'replace', 'insert', 'add', 'remove', 'delete', 'rewire', 'switch', 'change', 'bypass',
  'enable', 'disable', 'route', 'split', 'merge',
])

const STATIC_ACTION_BLOCK_TITLE_MASK_RE =
  /\b(?:stutter\s+edit|(?:dr\.?\s*z\s+)?route\s*66|split\s*(?:y|a\s*\/?\s*b|crossover|x-?over|dynamic)|(?:crossover|dynamic)\s+split|dsp\s*join|(?:split|merge|join|bypass|route|switch)\s+blocks?)\b/gi

let cachedCatalogActionTitleRegexes: RegExp[] | null = null

function getCatalogActionTitleMaskRegexes(): RegExp[] {
  if (cachedCatalogActionTitleRegexes) return cachedCatalogActionTitleRegexes
  const dynamicList: RegExp[] = []
  const seenPatterns = new Set<string>()
  const allVerified = searchModels('', undefined, true, '1.4.0')
  for (const entry of allVerified) {
    for (const rawTitle of [entry.displayName, entry.basedOn]) {
      if (typeof rawTitle !== 'string') continue
      const trimmed = rawTitle.replace(/[™®’‘"]/g, '').trim()
      if (trimmed.length < 3 || /^line\s*6\s+original$/i.test(trimmed)) continue
      if (/\b(?:presets?|patch(?:es)?|rackspaces?)\b/i.test(trimmed)) continue
      const tokens = trimmed.toLowerCase().match(/[a-z0-9]+/g) ?? []
      if (tokens.length === 1 && CATALOG_TITLE_ACTION_WORDS.has(tokens[0])) {
        const escTok = escapeRegexForLookup(tokens[0])
        const singlePat = `(?:\\bthe\\s+${escTok}\\s+(?:blocks?|models?)\\b|\\b(?:does|do)\\s+${escTok}\\s+(?:have|has|work)\\b)`
        if (!seenPatterns.has(singlePat)) {
          seenPatterns.add(singlePat)
          dynamicList.push(new RegExp(singlePat, 'gi'))
        }
        continue
      }
      if (tokens.length < 2 || tokens.length > 8) continue
      if (!tokens.some((t) => CATALOG_TITLE_ACTION_WORDS.has(t))) continue
      const pattern = tokens.map((t) => escapeRegexForLookup(t)).join('[\\s/.,&+()\'!-]+')
      if (seenPatterns.has(pattern)) continue
      seenPatterns.add(pattern)
      dynamicList.push(new RegExp(`\\b${pattern}\\b`, 'gi'))
    }
  }
  cachedCatalogActionTitleRegexes = dynamicList
  return dynamicList
}

function maskCatalogActionBlockTitles(rawEvalText: string): string {
  let masked = rawEvalText
    .replace(/[™®]/g, '')
    .replace(/[’‘]/g, "'")
    .replace(STATIC_ACTION_BLOCK_TITLE_MASK_RE, 'catalog_masked_block')
  for (const rx of getCatalogActionTitleMaskRegexes()) {
    masked = masked.replace(rx, 'catalog_masked_block')
  }
  return masked
}

function normalizeSubjectSourceForLookup(raw: string): string {
  return raw
    .replace(/[™®"]/g, '')
    .replace(/[’‘]/g, "'")
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b(?:[A-Za-z]\.){2,}/g, (m) => m.replace(/\./g, ''))
    .replace(/\b([A-Za-z]{1,4})\.\s+/g, '$1 ')
    .replace(/\s+/g, ' ')
    .trim()
}

const cachedDisplayNameIndexByVer = new Map<string, Map<string, LookupCatalogEntry>>()

function getVerifiedDisplayNameIndex(effVer: string): Map<string, LookupCatalogEntry> {
  const existing = cachedDisplayNameIndexByVer.get(effVer)
  if (existing) return existing
  const idx = new Map<string, LookupCatalogEntry>()
  const allVerified = searchModels('', undefined, true, effVer)
  const scoreCandidate = (e: LookupCatalogEntry): number => {
    let s = 0
    if (!/^HD2_Preamp/i.test(e.model)) s += 4
    if (/Stereo$/i.test(e.model)) s += 2
    if (/^Agoura_/i.test(e.model)) s += 1
    return s
  }
  for (const entry of allVerified) {
    if (isInternalNonSelectableModel(entry.model) || isUnsupportedHardwareLoopOrLooperModel(entry.model)) continue
    if (Object.keys(entry.params ?? {}).length === 0) continue
    const rawDisp = typeof entry.displayName === 'string' ? entry.displayName.trim() : ''
    if (!rawDisp) continue
    const keysToRegister = new Set<string>()
    const fullCompact = rawDisp.replace(/[™®"’‘]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '')
    const normCompact = normalizeSubjectSourceForLookup(rawDisp).toLowerCase().replace(/[^a-z0-9]+/g, '')
    if (fullCompact.length >= 2) keysToRegister.add(fullCompact)
    if (normCompact.length >= 2) keysToRegister.add(normCompact)
    for (const k of keysToRegister) {
      const prev = idx.get(k)
      if (!prev || scoreCandidate(entry) > scoreCandidate(prev)) {
        idx.set(k, entry)
      }
    }
  }
  cachedDisplayNameIndexByVer.set(effVer, idx)
  return idx
}

const LOOKUP_CTRL_NOUN_SRC = '(?:parameters?|params?|controls?|switch(?:es)?|knobs?|settings?)'
const LOOKUP_SUBJ_BOUNDED_SRC = `[^?!;\\n]`
const LOOKUP_SUBJ_CHAR_SRC = `(?:[A-Za-z0-9À-ÿ_'!/\\s&+,-]|\\.(?=[A-Za-z0-9]))`

const BLOCK_EXPLAINER_SUBJECT_PATTERNS: RegExp[] = [
  new RegExp(
    `(?:\\b(?:explain|describe|walk\\s+me\\s+through|break\\s+down|tell\\s+me\\s+about)|\\bgive\\s+me\\s+(?:a\\s+|an\\s+)?(?:detailed\\s+|technical\\s+|complete\\s+|full\\s+)?(?:breakdown|overview|rundown|explanation)\\s+of)\\s+(?:the\\s+)?(${LOOKUP_SUBJ_BOUNDED_SRC}{2,76}?)\\s+(?:blocks?|models?)\\b`,
    'i'
  ),
  new RegExp(
    `\\b(?:show\\s+me|list(?:\\s+out)?|tell\\s+me|identify|walk\\s+me\\s+through)\\s+(?:(?:every|all|each|the)\\s+)?(?:of\\s+the\\s+)?${LOOKUP_CTRL_NOUN_SRC}(?:\\s+(?:and|&|,)\\s+(?:(?:every|all)\\s+)?${LOOKUP_CTRL_NOUN_SRC})*\\s+(?:on|in|for|of)\\s+(?:the\\s+)?(${LOOKUP_SUBJ_BOUNDED_SRC}{2,76}?)\\s+(?:blocks?|models?)\\b`,
    'i'
  ),
  new RegExp(
    `(?:\\b(?:explain|describe|walk\\s+me\\s+through|break\\s+down|tell\\s+me\\s+about)|\\bgive\\s+me\\s+(?:a\\s+|an\\s+)?(?:detailed\\s+|technical\\s+|complete\\s+|full\\s+)?(?:breakdown|overview|rundown|explanation)\\s+of)\\s+(?:the\\s+)?(${LOOKUP_SUBJ_CHAR_SRC}{2,72}?)(?=\\s+(?:blocks?|models?|in\\s+detail|in\\s+helix|including|and\\s+(?:its|all|every|how)|${LOOKUP_CTRL_NOUN_SRC})\\b|\\s*(?:[,?!]|\\.(?:\\s|$))|$)`,
    'i'
  ),
  new RegExp(
    `\\bwhat\\s+${LOOKUP_CTRL_NOUN_SRC}(?:\\s+(?:and|&|,)\\s+${LOOKUP_CTRL_NOUN_SRC})*\\s+(?:does|do|are\\s+(?:on|in))\\s+(?:the\\s+)?(${LOOKUP_SUBJ_CHAR_SRC}{2,72}?)(?=\\s+(?:blocks?|models?|have|has|in\\s+helix|and\\s+how)\\b|\\s*(?:[,?!]|\\.(?:\\s|$))|$)`,
    'i'
  ),
  new RegExp(
    `\\b(?:show\\s+me|list(?:\\s+out)?|tell\\s+me|identify|walk\\s+me\\s+through)\\s+(?:(?:every|all|each|the)\\s+)?(?:of\\s+the\\s+)?${LOOKUP_CTRL_NOUN_SRC}(?:\\s+(?:and|&|,)\\s+(?:(?:every|all)\\s+)?${LOOKUP_CTRL_NOUN_SRC})*\\s+(?:on|in|for|of)\\s+(?:the\\s+)?(${LOOKUP_SUBJ_CHAR_SRC}{2,72}?)(?=\\s+(?:blocks?|models?|in\\s+detail|in\\s+helix|and\\s+how)\\b|\\s*(?:[,?!]|\\.(?:\\s|$))|$)`,
    'i'
  ),
  new RegExp(
    `\\b(?:how\\s+(?:does|do)\\s+(?:the\\s+)?(${LOOKUP_SUBJ_CHAR_SRC}{2,72}?)(?:\\s+(?:blocks?|models?))?\\s+(?:work|behave|function|interact)|what\\s+(?:is|does)\\s+(?:the\\s+)?(${LOOKUP_SUBJ_BOUNDED_SRC}{2,76}?)\\s+(?:blocks?|models?))\\b`,
    'i'
  ),
]

function stripInlinePresetContextForLookup(rawText: string): string {
  return String(rawText || '')
    .replace(/\[Active Helix Stadium Native Preset Context\][\s\S]*$/i, '')
    .replace(/\[lockStructure=(?:true|false)[\s\S]*$/i, '')
    .trim()
}

function escapeRegexForLookup(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function tryResolveClosestCatalogId(rawId: string, effVer: string): string | null {
  const normRouting = normalizeRoutingModelAlias(rawId)
  if (normRouting !== rawId) {
    if (ROUTING_EXACT_IDS.has(normRouting)) return normRouting
    const mNorm = getModel(normRouting)
    if (mNorm && isModelAllowedForVersion(mNorm, effVer)) return normRouting
  }

  const candidates: string[] = []
  if (!/(?:Mono|Stereo)$/i.test(rawId)) {
    candidates.push(`${rawId}Mono`, `${rawId}Stereo`)
  } else {
    const stripped = rawId.replace(/(?:Mono|Stereo)$/i, '')
    candidates.push(stripped)
    if (/Mono$/i.test(rawId)) candidates.push(`${stripped}Stereo`)
    if (/Stereo$/i.test(rawId)) candidates.push(`${stripped}Mono`)
  }

  for (const cand of candidates) {
    const m = getModel(cand)
    if (m && isModelAllowedForVersion(m, effVer)) return cand
  }

  const sibStereo = resolveChannelSiblingModel(rawId, 'stereo', effVer)
  if (sibStereo) return sibStereo.model
  const sibMono = resolveChannelSiblingModel(rawId, 'mono', effVer)
  if (sibMono) return sibMono.model

  return null
}

/**
 * Detects informational effect/amp/parameter lookup questions (e.g. "what pedal and parameters
 * did Guitarist X use on Song Y?" or "Explain the Crisscross Delay block in detail") where the
 * user wants an answer + Helix mapping rather than generating or editing an .hsp preset.
 */
export function isToneLookupOnlyRequest(rawText: string): boolean {
  const text = stripInlinePresetContextForLookup(rawText)
  if (!text) return false

  const explicitNoPreset = TONE_LOOKUP_EXPLICIT_NO_PRESET_RE.test(text)
  const remainder = explicitNoPreset
    ? text.replace(TONE_LOOKUP_EXPLICIT_NO_PRESET_GLOBAL_RE, ' ').replace(/^[\s,.;:—–-]+/, '').trim()
    : text
  const evalText = remainder || text
  const maskedEvalText = maskCatalogActionBlockTitles(evalText)

  if (TONE_LOOKUP_HARD_PRESET_ACTION_RE.test(maskedEvalText)) {
    return false
  }

  if (!explicitNoPreset) {
    if (TONE_LOOKUP_DUAL_ROLE_ACTION_RE.test(maskedEvalText)) {
      if (
        TONE_LOOKUP_IMPERATIVE_TOGGLE_RE.test(maskedEvalText) ||
        !TONE_LOOKUP_PURE_EXPLAINER_LEAD_RE.test(maskedEvalText)
      ) {
        return false
      }
    }
    if (
      TONE_LOOKUP_PRESET_NOUN_RE.test(maskedEvalText) &&
      !/\b(?:what|which|how|explain|tell\s+me|describe|(?:show\s+me|list(?:\s+out)?)\s+(?:every|all|each|the)\s+(?:parameters?|params?|controls?|switch(?:es)?))\b/i.test(
        maskedEvalText
      )
    ) {
      return false
    }
  }

  if (
    TONE_LOOKUP_ACTIVE_PRESET_ONLY_RE.test(maskedEvalText) &&
    !/\b(?:used\s+by|did\s+\w+|artist|guitarist|guitar\s+player|song|track|album|solo|nearest|closest)\b/i.test(
      maskedEvalText
    )
  ) {
    return false
  }

  return TONE_LOOKUP_QUESTION_RE.test(maskedEvalText) && TONE_LOOKUP_GEAR_SUBJECT_RE.test(maskedEvalText)
}

export function resolvePreVerifiedLookupModels(
  rawUserText: string,
  targetVersion?: string
): LookupCatalogEntry[] {
  const effVer = targetVersion || getDefaultVersion()
  const text = stripInlinePresetContextForLookup(rawUserText)
  if (!text) return []

  // [hx-tone-lookup-sibling-polish-v5-9d]
  const found = new Map<string, LookupCatalogEntry>()
  const addEntryWithSiblings = (
    entry: LookupCatalogEntry | undefined,
    opts?: { preserveRequestedOrder?: boolean }
  ) => {
    if (!entry || !isModelAllowedForVersion(entry, effVer)) return
    const sibStereo = resolveChannelSiblingModel(entry.model, 'stereo', effVer)
    const sibMono = resolveChannelSiblingModel(entry.model, 'mono', effVer)
    const ordered = opts?.preserveRequestedOrder
      ? [entry, sibStereo, sibMono]
      : [sibStereo ?? entry, entry, sibMono]
    for (const cand of ordered) {
      if (cand && isModelAllowedForVersion(cand, effVer) && found.size < 4 && !found.has(cand.model)) {
        found.set(cand.model, cand)
      }
    }
  }

  // 1. Explicit catalog model IDs in user text (preserve exact *Mono/*Stereo order requested by user)
  let tokMatch: RegExpExecArray | null
  TONE_LOOKUP_MODEL_TOKEN_RE.lastIndex = 0
  while ((tokMatch = TONE_LOOKUP_MODEL_TOKEN_RE.exec(text)) !== null) {
    const tok = tokMatch[1]
    const direct = getModel(tok)
    if (direct) {
      addEntryWithSiblings(direct, { preserveRequestedOrder: true })
    } else {
      const closest = tryResolveClosestCatalogId(tok, effVer)
      if (closest) addEntryWithSiblings(getModel(closest), { preserveRequestedOrder: true })
    }
  }

  // Explicit routing utility mentions in block-explainer questions
  if (/\bsplit\s*y\b/i.test(text)) addEntryWithSiblings(getModel('P35_AppDSPSplitY'))
  if (/\bsplit\s*a\s*\/?\s*b\b/i.test(text)) addEntryWithSiblings(getModel('P35_AppDSPSplitAB'))
  if (/\b(?:split\s*crossover|crossover\s*split)\b/i.test(text)) addEntryWithSiblings(getModel('P35_AppDSPSplitXOver'))
  if (/\b(?:split\s*dynamic|dynamic\s*split)\b/i.test(text)) addEntryWithSiblings(getModel('P35_AppDSPSplitDyn'))
  if (/\b(?:merge|join)\s+blocks?\b|\bdsp\s*join\b/i.test(text)) addEntryWithSiblings(getModel('P35_AppDSPJoin'))

  if (found.size > 0) {
    return Array.from(found.values())
  }

  // 2. Named Helix block subject extraction on single-block explainers (skip artist/song rig lookups)
  const looksLikeArtistSongQuery =
    /\b(?:used\s+by|did\s+[a-z]+\s+(?:[a-z]+\s+)?use|use\s+on|used\s+on|played\s+on|tone\s+(?:on|in|from)|solo\s+(?:on|in))\b/i.test(
      text
    )
  if (looksLikeArtistSongQuery) {
    return []
  }

  const textNoParens = normalizeSubjectSourceForLookup(text)
  let extractedSubject = ''
  for (const rx of BLOCK_EXPLAINER_SUBJECT_PATTERNS) {
    const m = rx.exec(textNoParens)
    const captured = m ? (m.slice(1).find((g) => typeof g === 'string' && g.trim().length > 0) ?? '') : ''
    if (captured) {
      extractedSubject = captured
        .trim()
        .replace(/^[-'".,?!]+|[-'".,?!]+$/g, '')
        .replace(/\s+(?:blocks?|models?|pedals?|stompbox(?:es)?)$/i, '')
        .trim()
      if (extractedSubject) break
    }
  }
  if (!extractedSubject) return []

  const exactSubjCompact = extractedSubject.toLowerCase().replace(/[^a-z0-9]+/g, '')
  if (exactSubjCompact.length >= 2) {
    const exactDisplayEntry = getVerifiedDisplayNameIndex(effVer).get(exactSubjCompact)
    if (exactDisplayEntry) {
      addEntryWithSiblings(exactDisplayEntry)
      return Array.from(found.values())
    }
  }

  const hyphenJoinedCodes = (extractedSubject.match(/\b[A-Za-z]{1,4}-\d{1,4}[A-Za-z]?\b/g) ?? []).map((c) =>
    c.toLowerCase().replace(/-/g, '')
  )
  const wordTokens = (extractedSubject.match(/[A-Za-z0-9]+/g) ?? []).map((t) => t.toLowerCase())
  const distinctiveTokens = Array.from(new Set([...hyphenJoinedCodes, ...wordTokens])).filter(
    (t) =>
      !LOOKUP_GENERIC_STOP_TOKENS.has(t) &&
      (t.length >= 3 || (t.length >= 2 && /\d/.test(t)))
  )

  if (distinctiveTokens.length === 0) {
    if (!/\b(?:blocks?|models?)\b/i.test(textNoParens)) return []
    const subjCompact = extractedSubject.toLowerCase().replace(/[^a-z0-9]+/g, '')
    if (!subjCompact) return []
    const exactHits = searchModels(extractedSubject, undefined, true, effVer)
    const exactMatch = exactHits.find((cand) => {
      const dispCompact = String(cand.displayName ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '')
      if (dispCompact && dispCompact === subjCompact) return true
      const rawStem = cand.model
        .replace(/^(?:Agoura|HD2|HX2|VIC|L6SPB|P35|C63)_/i, '')
        .replace(/(?:Mono|Stereo|WithPan)$/i, '')
      const stemCompact = rawStem.toLowerCase().replace(/[^a-z0-9]+/g, '')
      if (stemCompact === subjCompact) return true
      const catPrefixMatch =
        /^(Delay|Reverb|Chorus|Flanger|Phaser|Tremolo|Rotary|Vibrato|Compressor|Gate|Filter|Wah|Pitch|Synth|EQ|Dist|Amp|Preamp)([A-Za-z0-9]+)$/i.exec(
          rawStem
        )
      if (catPrefixMatch) {
        const cat = catPrefixMatch[1].toLowerCase()
        const tail = catPrefixMatch[2].toLowerCase()
        if (tail === subjCompact || `${tail}${cat}` === subjCompact || `${cat}${tail}` === subjCompact) {
          return true
        }
      }
      return false
    })
    if (exactMatch) {
      addEntryWithSiblings(exactMatch)
    }
    return Array.from(found.values())
  }

  const hits = searchModels(extractedSubject, undefined, true, effVer)
  if (hits.length === 0) return []

  const specificTokens = distinctiveTokens.filter((t) => !LOOKUP_BRAND_ONLY_TOKENS.has(t))
  const requiredTokens = specificTokens.length > 0 ? specificTokens : distinctiveTokens

  const matchedHit =
    hits.slice(0, 8).find((cand) => {
      const hayCompact = `${cand.model} ${cand.displayName ?? ''} ${cand.basedOn ?? ''}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '')
      return requiredTokens.every((rt) => hayCompact.includes(rt.replace(/[^a-z0-9]+/g, '')))
    }) ??
    hits.slice(0, 5).find((cand) => {
      if (specificTokens.length === 0) return false
      const hayCompact = `${cand.model} ${cand.displayName ?? ''} ${cand.basedOn ?? ''}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '')
      return specificTokens.some((st) => st.length >= 4 && hayCompact.includes(st.replace(/[^a-z0-9]+/g, '')))
    })

  if (matchedHit) {
    addEntryWithSiblings(matchedHit)
  }

  return Array.from(found.values())
}

const LOOKUP_BOOLEAN_PARAM_NAME_RE =
  /^(?:TempoSync\d*|FreezeSwitch|ODSwitch|MidSwitch|PAB|FETBoost|JazzRock|Trails|Polarity|B Polarity|Reverse|enable|Enable|Manual|LowCutEnable|HighCutEnable|LowEnable|MidEnable|HighEnable|LowShelfEnable|HighShelfEnable|noiseGate|Boost|BrightSwitch|Fat|C45|HBE|Saturation|UltraLo|UltraHi)$/i

const LOOKUP_DISCRETE_INTEGER_NAME_RE =
  /(?:SyncSelect\d*|BitDepth|SampleRate|Shape|ModShape|Phase|Mic|IrData|Mode|Operation|FeedbackType|DryCtrl|Reference|Retrigger|Tracking|Bright|Channel|RoomSize|RampTime|Slope|LowCutSlope|HighCutSlope|Interval\d*|Heel(?:Shift)?|Toe(?:Shift)?|Voice\d*Interval|Key|Scale|Pattern|Steps|Order|Poles|Stages|Type|Select|Preset|Cents\d*|Angle)$/i

const LOOKUP_CONTINUOUS_FLOAT_NAME_RE =
  /^(?:Drive|Gain|ODDrive|ODLevel|Bass|Mid|Treble|Presence|ChVol|Ch Vol|Master|Level|Mix|Blend|Pan|PanA|PanB|A Pan|B Pan|A Level|B Level|BalanceA|BalanceB|RouteTo|Crossfeed|Feedback|FeedbackA|FeedbackB|Time|TimeA|TimeB|Delay|Predelay|PreDelay|Decay|Attack|Release|ReleaseTime|Sustain|Threshold|OpenThreshold|CloseThreshold|SilenceThresh|OffsetThresh|OnsetThresh|PeakReduction|Ratio|Knee|LowCut|HighCut|Freq|Frequency|LowFreq|MidFreq|HighFreq|LowShelfFreq|HighShelfFreq|LowGain|MidGain|HighGain|LowShelfGain|HighShelfGain|LowQ|MidQ|HighQ|Q|FcLow|FcHigh|Pedal|Position|Depth|ModDepth|Speed|FastSpeed|SlowSpeed|Rate|ModRate|Spread|Intensity|Motion|Diffusion|Damping|BassBoost|BassFreq|Headroom|Sag|Hum|Ripple|Bias|BiasX|Hype|ZPrePost|Shimmer|Body|Top|Tone|Cut|Contour|Resonance|Focus|Grit|Feel|Distance|Trim|FX Level|DryLevel|AutoEQ|RandDepth|RandSpeed|WowFlutter)$/i

function cleanLookupBoundNumber(n: number): number {
  if (!Number.isFinite(n) || Number.isInteger(n)) return n
  if (Math.abs(n) < 0.001) return Number(n.toFixed(6))
  return Number(n.toFixed(4))
}

function inferNormalizedLookupParamType(
  pName: string,
  meta: Record<string, unknown>,
  siblingMeta?: Record<string, unknown>
): 'boolean' | 'float' | 'integer' {
  const rawType = typeof meta.valueType === 'string' ? meta.valueType : ''
  const sibType = typeof siblingMeta?.valueType === 'string' ? siblingMeta.valueType : ''

  if (rawType === 'boolean' || sibType === 'boolean' || typeof meta.default === 'boolean' || typeof siblingMeta?.default === 'boolean') {
    return 'boolean'
  }

  const opts = Array.isArray(meta.options) && meta.options.length >= 2
    ? meta.options
    : Array.isArray(siblingMeta?.options) && (siblingMeta.options as unknown[]).length >= 2
      ? (siblingMeta.options as unknown[])
      : null
  if (opts) {
    if (opts.length === 2) {
      const pair = new Set(opts.map((o) => String(o).trim().toLowerCase()))
      if ((pair.has('off') && pair.has('on')) || (pair.has('false') && pair.has('true'))) {
        return 'boolean'
      }
    }
    return 'integer'
  }

  if (rawType === 'float' || sibType === 'float') {
    return 'float'
  }

  const pMin = typeof meta.min === 'number' ? meta.min : typeof siblingMeta?.min === 'number' ? (siblingMeta.min as number) : undefined
  const pMax = typeof meta.max === 'number' ? meta.max : typeof siblingMeta?.max === 'number' ? (siblingMeta.max as number) : undefined
  const pDef = typeof meta.default === 'number' ? meta.default : typeof siblingMeta?.default === 'number' ? (siblingMeta.default as number) : undefined
  const unit = typeof meta.unit === 'string' && meta.unit ? meta.unit : typeof siblingMeta?.unit === 'string' ? (siblingMeta.unit as string) : ''

  if (pMin !== undefined && pMax !== undefined) {
    if (!Number.isInteger(pMin) || !Number.isInteger(pMax)) return 'float'
    if (pDef !== undefined && !Number.isInteger(pDef)) return 'float'
    if (pMin === 0 && pMax === 1 && LOOKUP_BOOLEAN_PARAM_NAME_RE.test(pName)) return 'boolean'
    if (LOOKUP_DISCRETE_INTEGER_NAME_RE.test(pName)) return 'integer'
    if (unit === 'Hz' || unit === 'dB' || unit === 's' || unit === 'ms' || unit === '%') return 'float'
    if (LOOKUP_CONTINUOUS_FLOAT_NAME_RE.test(pName)) return 'float'
    if (pMin === 0 && pMax === 1) return 'float'
    if ((pMax - pMin >= 50 || pMin <= -10) && !/(?:Shift|Interval|Cents|Semitone)/i.test(pName)) {
      return 'float'
    }
  }

  return rawType === 'integer' ? 'integer' : 'float'
}

function formatSingleLookupParamLine(
  pName: string,
  meta: Record<string, unknown>,
  siblingMeta?: Record<string, unknown>
): string {
  const normType = inferNormalizedLookupParamType(pName, meta, siblingMeta)
  const cleanMin = typeof meta.min === 'number' ? cleanLookupBoundNumber(meta.min) : undefined
  const cleanMax = typeof meta.max === 'number' ? cleanLookupBoundNumber(meta.max) : undefined
  const rangePart =
    normType === 'boolean'
      ? 'boolean (false=Off / true=On)'
      : cleanMin !== undefined && cleanMax !== undefined
        ? `${normType} [${cleanMin} .. ${cleanMax}]`
        : normType

  const rawUnit =
    typeof meta.unit === 'string' && meta.unit
      ? meta.unit
      : typeof siblingMeta?.unit === 'string' && siblingMeta.unit
        ? (siblingMeta.unit as string)
        : ''
  const unitPart = rawUnit ? ` unit=${rawUnit}` : ''

  const rawDef = meta.default !== undefined ? meta.default : siblingMeta?.default
  const normDef =
    normType === 'boolean' && (rawDef === 0 || rawDef === 1)
      ? Boolean(rawDef)
      : typeof rawDef === 'number'
        ? cleanLookupBoundNumber(rawDef)
        : rawDef
  const defPart = normDef !== undefined ? ` default=${JSON.stringify(normDef)}` : ''

  const opts =
    Array.isArray(meta.options) && meta.options.length > 0
      ? meta.options
      : Array.isArray(siblingMeta?.options) && (siblingMeta.options as unknown[]).length > 0
        ? (siblingMeta.options as unknown[])
        : null
  const optPart = opts ? ` options=${JSON.stringify(opts.slice(0, 20))}` : ''

  let notePart = ''
  if (pName === 'LowCut' && cleanMax !== undefined && cleanMax >= 200) {
    notePart = ' — Hz high-pass filter (cuts low-end mud below cutoff frequency)'
  } else if (pName === 'HighCut' && cleanMax !== undefined && cleanMax >= 500) {
    notePart = ' — Hz low-pass filter (cuts high-end fizz above cutoff frequency)'
  } else if (pName === 'SyncSelect1' || pName === 'SyncSelect2') {
    notePart = ' — Note sync subdivision (6=1/4, 7=1/4T, 8=1/8D dotted-eighth, 9=1/8, 10=1/8T, 11=1/16D, 12=1/16)'
  } else if (pName === 'Headroom' && cleanMin !== undefined && cleanMin < 0) {
    notePart = ' — dB internal repeat headroom threshold (negative = earlier saturation/grit, positive = cleaner headroom)'
  } else if (/^(?:Time|TimeA|TimeB)$/i.test(pName) && normType === 'float' && cleanMax !== undefined && cleanMax <= 20) {
    notePart = ' — continuous delay time in seconds in .hsp JSON (e.g. 0.5 = 500 ms; Helix UI displays ms)'
  } else if (/^(?:Pan|PanA|PanB|A Pan|B Pan)$/i.test(pName) && normType === 'float' && cleanMin === 0 && cleanMax === 1) {
    notePart = ' — continuous stereo pan (0.0=Hard Left, 0.5=Center, 1.0=Hard Right)'
  }

  const catalogNote =
    typeof meta.note === 'string' && meta.note.trim()
      ? meta.note.trim()
      : typeof siblingMeta?.note === 'string' && String(siblingMeta.note).trim()
        ? String(siblingMeta.note).trim()
        : ''
  if (catalogNote && !notePart) {
    notePart = ` — ${catalogNote}`
  }

  return `  - \`${pName}\`: ${rangePart}${unitPart}${defPart}${optPart}${notePart}`
}

function findSiblingInEntries(
  target: LookupCatalogEntry,
  pool: LookupCatalogEntry[],
  effVer: string
): LookupCatalogEntry | undefined {
  const monoId = resolveChannelSiblingModel(target.model, 'mono', effVer)?.model
  const stereoId = resolveChannelSiblingModel(target.model, 'stereo', effVer)?.model
  return pool.find((c) => c.model !== target.model && (c.model === monoId || c.model === stereoId))
}

function formatPreVerifiedLookupSnapshot(
  entries: LookupCatalogEntry[],
  rawUserText: string,
  effVer: string
): string {
  if (entries.length === 0) return ''

  const lines: string[] = [
    `\n\n[PRE-VERIFIED HELIX CATALOG SCHEMA SNAPSHOT — Helix Stadium Native v${effVer}]:`,
    `The target block(s) named by the user have ALREADY been verified in the Helix catalog below. Use these exact modelIds, parameter names, data types, min..max ranges, units, and discrete switch/enum options as your authoritative source (no redundant \`get_helix_model_params\` call is needed unless you need another block not listed here):`,
  ]

  const renderedPrimaryModels = new Map<string, LookupCatalogEntry>()

  for (const entry of entries) {
    const pairedSibling = findSiblingInEntries(entry, entries, effVer)
    const alreadyRenderedPrimary =
      pairedSibling && renderedPrimaryModels.has(pairedSibling.model) ? pairedSibling : undefined

    if (alreadyRenderedPrimary) {
      const primaryKeys = new Set(Object.keys(alreadyRenderedPrimary.params ?? {}))
      const entryParamMap = entry.params ?? {}
      const entryKeys = Object.keys(entryParamMap)
      const entryKeySet = new Set(entryKeys)
      const omittedFromSibling = Array.from(primaryKeys).filter((k) => !entryKeySet.has(k))
      const uniqueOnSibling = entryKeys.filter((k) => !primaryKeys.has(k))
      const channelLabel = /Mono$/i.test(entry.model)
        ? 'Mono Channel Sibling'
        : /Stereo$/i.test(entry.model)
          ? 'Stereo Channel Sibling'
          : 'Channel Sibling'

      const diffParts: string[] = []
      if (omittedFromSibling.length > 0) {
        diffParts.push(`omits ${omittedFromSibling.map((k) => `\`${k}\``).join(', ')}`)
      }
      if (uniqueOnSibling.length > 0) {
        diffParts.push(`adds ${uniqueOnSibling.map((k) => `\`${k}\``).join(', ')}`)
      }
      const diffSummary =
        diffParts.length > 0
          ? diffParts.join(' and ')
          : 'exposes the exact same slot parameter set'

      lines.push(
        `\n- **\`${entry.model}\`** (${channelLabel} — Display Name: "${entry.displayName || entry.model}", Verified Slot Parameters: ${entryKeys.length}): Shares the exact same continuous float, boolean, and discrete integer parameter types, ranges, and behavior as \`${alreadyRenderedPrimary.model}\`, except it ${diffSummary} (both variants use identical continuous float resolution on shared controls—do NOT claim \`*Mono\` uses discrete integer steps).`
      )
      for (const uKey of uniqueOnSibling) {
        const uMeta = ((entryParamMap as Record<string, unknown>)[uKey] ?? {}) as Record<string, unknown>
        lines.push(formatSingleLookupParamLine(uKey, uMeta))
      }
      continue
    }

    renderedPrimaryModels.set(entry.model, entry)
    const paramEntries = Object.entries(entry.params ?? {})
    const sibParams = (pairedSibling?.params ?? {}) as Record<string, unknown>

    lines.push(
      `\n- **\`${entry.model}\`** (Display Name: "${entry.displayName || entry.model}", Category: \`${entry.category}\`, Based On: "${entry.basedOn || 'Line 6 Original'}", Verified Slot Parameters: ${paramEntries.length}):`
    )
    for (const [pName, pSchema] of paramEntries) {
      const meta = (pSchema ?? {}) as unknown as Record<string, unknown>
      const sibMeta = (sibParams[pName] ?? undefined) as Record<string, unknown> | undefined
      lines.push(formatSingleLookupParamLine(pName, meta, sibMeta))
    }
    if (
      entry.category === 'delay' ||
      entry.category === 'reverb' ||
      entry.model === 'VIC_DelayPolySustain'
    ) {
      lines.push(
        `  - \`Trails\` (block harness parameter): boolean (false=Off / true=On) — lets repeats/reverb tail decay naturally when the block is bypassed.`
      )
    }
  }

  lines.push(
    `\nSTRICT BLOCK-EXPLAINER ACCURACY RULES:`,
    `- Document EVERY parameter shown above for the primary block (including \`Mix\` and \`Level\` when present) and NEVER invent parameters absent from the schema (such as \`Scale\` on dual-timer delays).`,
    `- Mention both \`*Stereo\` and \`*Mono\` catalog variants if both appear above, explain which stereo-only parameters (e.g. \`PanA\`/\`PanB\`) are omitted on \`*Mono\`, never claim \`*Mono\` uses discrete integer steps on continuous controls, and report exact \`[min .. max]\` bounds and units (noting \`.hsp\` seconds vs. Helix UI ms on delay Time controls).`
  )

  // [hx-tone-lookup-snapshot-marker-v5-9c]
  const playbookQuery = [
    rawUserText,
    ...entries.map((e) => `${e.model} ${e.displayName ?? ''} ${e.basedOn ?? ''}`),
  ].join(' ')
  const pb =
    selectRelevantPlaybookGuidance(playbookQuery, false) ||
    selectRelevantPlaybookGuidance(playbookQuery, true)
  if (pb) {
    lines.push(`\n[VERIFIED PLAYBOOK COUPLINGS FOR THIS TOPIC]:\n${pb}`)
  }

  return lines.join('\n')
}

export function buildToneLookupSystemDirective(
  rawUserText: string,
  targetVersion?: string
): string {
  const ver = targetVersion || getDefaultVersion()
  const preVerifiedEntries = resolvePreVerifiedLookupModels(rawUserText, ver)
  const preVerifiedSnapshot = formatPreVerifiedLookupSnapshot(preVerifiedEntries, rawUserText, ver)

  return (
    `\n\n[TONE LOOKUP / EFFECT & PARAMETER Q&A MODE — NO PRESET GENERATION]:\n` +
    `The user is asking for gear, effect, amp, and parameter information rather than requesting a .hsp preset file. Preset-saving tools (\`generate_helix_preset\`, \`modify_helix_template\`) are disabled for this turn.\n` +
    `Follow this exact workflow:\n` +
    `1. **Research the Real Gear (Artist/Song Queries Only)**: If an artist, song, or album is named, call \`search_rig_tone\` to verify the real-world effect(s), amp(s), cab(s), signal-chain placement, and documented knob/parameter settings used on that specific track/era. If the user is asking directly about a Helix block/model with no artist or song, SKIP \`search_rig_tone\`.\n` +
    `2. **Verify Helix Stadium Native v${ver} Availability**: Unless the target block is already pre-verified in the catalog schema snapshot section below, call \`search_helix_models\` (using short real-gear keywords + \`category\`) to check whether the exact model (and its \`*Mono\`/\`*Stereo\` sibling) exists in the verified Helix catalog.\n` +
    `3. **Inspect Verified Parameters**: Unless already pre-verified below, call \`get_helix_model_params\` for the exact Helix match—or the **nearest verified Helix model** by circuit family if the exact unit is NOT modeled—so every Helix parameter name, type, and \`min\`/\`max\` range you report is 100% catalog-verified.\n` +
    `4. **Structure Your Answer Clearly**:\n` +
    `   - **For Single-Block / Helix Model Explainers**: State the verified Helix \`modelId\`(s) (both \`*Stereo\` and \`*Mono\` variants if available) and real-world \`basedOn\` inspiration (or Line 6 Original architecture), explain every verified parameter and switch with its exact \`min\`/\`max\` range and unit, and explain how key switches and coupled controls interact.\n` +
    `   - **Real-World Hardware & Controls (Artist/Gear Lookups)**: State the actual pedal/amp model(s) used by the guitarist, their real-world control layout / parameter scale (e.g., 3-knob Gain/Tone/Level 0–10, delay ms/subdivision, EQ bands), and any documented song settings.\n` +
    `   - **Helix Stadium Native Match vs. Nearest Equivalent**:\n` +
    `     - If **available in Helix**: Provide the exact verified Helix \`modelId\` (and display name), map its verified parameters, and give approximate starting values within the verified \`min\`/\`max\` bounds.\n` +
    `     - If **NOT available in Helix**: Explicitly state that the exact real-world model is **not modeled** in Helix Stadium Native v${ver}, explain the real hardware's control/parameter range, clearly state **"Nearest effect in Helix:"** followed by the closest verified Helix \`modelId\` (and why its circuit/voicing matches), and give **approximate parameter values** (labeled clearly as approximations within that nearest model's verified bounds) to get close to the artist's sound on the song.\n` +
    `5. **Never claim you generated, saved, or modified a preset.** At the end, briefly offer to build a full \`.hsp\` preset with these settings if they want one.` +
    preVerifiedSnapshot
  )
}

// [hx-hardening-v5-7r-s1]
export interface ToneLookupModelValidationResult {
  text: string
  modified: boolean
  correctedIds: Array<{ raw: string; resolved: string }>
  unverifiedIds: string[]
  versionGatedIds: string[]
}

/**
 * Post-validates Helix model IDs cited in Tone-Lookup Q&A prose.
 * Auto-corrects minor channel/suffix/alias drift (e.g., L6SPB_PolyWhamMono -> L6SPB_PolyWham)
 * and appends a concise catalog/firmware verification note for truly unverified or version-gated IDs.
 */
export function validateToneLookupResponseModelIds(
  rawText: string,
  targetVersion?: string
): ToneLookupModelValidationResult {
  const effVer = targetVersion || getDefaultVersion()
  const original = String(rawText ?? '')
  if (!original.trim()) {
    return { text: original, modified: false, correctedIds: [], unverifiedIds: [], versionGatedIds: [] }
  }

  const seenTokens = new Set<string>()
  let match: RegExpExecArray | null
  TONE_LOOKUP_MODEL_TOKEN_RE.lastIndex = 0
  while ((match = TONE_LOOKUP_MODEL_TOKEN_RE.exec(original)) !== null) {
    seenTokens.add(match[1])
  }

  if (seenTokens.size === 0) {
    return { text: original, modified: false, correctedIds: [], unverifiedIds: [], versionGatedIds: [] }
  }

  let updated = original
  const correctedIds: Array<{ raw: string; resolved: string }> = []
  const unverifiedIds: string[] = []
  const versionGatedIds: string[] = []

  for (const tok of seenTokens) {
    if (ROUTING_EXACT_IDS.has(tok)) continue
    const direct = getModel(tok)
    if (direct) {
      if (!isModelAllowedForVersion(direct, effVer)) {
        versionGatedIds.push(tok)
      }
      continue
    }

    const closest = tryResolveClosestCatalogId(tok, effVer)
    if (closest && closest !== tok) {
      updated = updated.replace(new RegExp(`\\b${escapeRegexForLookup(tok)}\\b`, 'g'), closest)
      correctedIds.push({ raw: tok, resolved: closest })
    } else {
      unverifiedIds.push(tok)
    }
  }

  const notes: string[] = []
  if (unverifiedIds.length > 0 && !updated.includes('Catalog Verification Note:')) {
    const idList = unverifiedIds.map((id) => `\`${id}\``).join(', ')
    notes.push(
      `> **Catalog Verification Note:** ${idList} could not be matched to an exact verified Helix Stadium Native v${effVer} catalog ID.`
    )
  }
  if (versionGatedIds.length > 0 && !updated.includes('Firmware Compatibility Note:')) {
    const idList = versionGatedIds.map((id) => `\`${id}\``).join(', ')
    notes.push(
      `> **Firmware Compatibility Note:** ${idList} requires a newer firmware version than your selected v${effVer} target.`
    )
  }
  if (notes.length > 0) {
    updated = `${updated.trimEnd()}\n\n${notes.join('\n')}`
  }

  return {
    text: updated,
    modified: updated !== original,
    correctedIds,
    unverifiedIds,
    versionGatedIds,
  }
}

// [hx-tone-lookup-param-linter-v5-9e-s2]
export interface ToneLookupParamValidationResult {
  text: string
  modified: boolean
  primaryModelId: string | null
  inventedParams: string[]
  missingParams: string[]
  filterDirectionSwaps: string[]
  falseMonoIntegerClaim: boolean
}

const LOOKUP_NON_PARAM_HEADING_KEYS = new Set([
  'type', 'category', 'model', 'modelid', 'basedon', 'function', 'description',
  'interaction', 'interactions', 'example', 'examples', 'note', 'notes', 'warning',
  'result', 'input', 'output', 'summary', 'stereobehavior', 'practicalrule',
  'inphase', 'outofphase', 'widestereo', 'linea', 'lineb', 'patha', 'pathb',
  'slot0', 'slot1', 'standardpingpong', 'weavingstereo', 'polyrhythmic', 'polyrhythms',
  'truecrisscross', 'infinitefeedback', 'lofirepeats', 'lofitapeecho',
])

const PARAM_DEF_TYPE_OR_RANGE_CUE_RE =
  /(?:\b(?:float|integer|boolean|bool|int|hz|khz|db|ms|sec|seconds?|subdivision|waveform|lfo|pan(?:ning)?|feedback|repeats?|cutoff)\b|\d+\.\d+\s*(?:\.\.|–|—|-|to)\s*\d+|\b0\s*(?:\.\.|–|—|-|to)\s*[1-9])/i

const CAMEL_CASE_CONTROL_TOKEN_RE = /^[A-Z][a-z0-9]+(?:[A-Z][A-Za-z0-9]*|\d+)$/

let cachedGlobalCatalogParamKeys: Set<string> | null = null

function normalizeLookupParamKey(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9]+/g, '')
}

function getGlobalKnownCatalogParamKeys(): Set<string> {
  if (cachedGlobalCatalogParamKeys) return cachedGlobalCatalogParamKeys
  const out = new Set<string>([
    'scale', 'modshape', 'modspeed', 'wowflutter', 'ducking', 'swell', 'trails',
    'subdivision', 'tap', 'width', 'spread', 'crossfeed', 'headroom',
  ])
  for (const m of searchModels('', undefined, true, '1.4.0')) {
    for (const pName of Object.keys(m.params ?? {})) {
      const nk = normalizeLookupParamKey(pName)
      if (nk) out.add(nk)
    }
  }
  cachedGlobalCatalogParamKeys = out
  return out
}

function isVerifiedParamMentionedInText(text: string, pName: string): boolean {
  const esc = escapeRegexForLookup(pName)
  if (pName[0] && pName[0] === pName[0].toLowerCase()) {
    return new RegExp(`\\b${esc}\\b`, 'i').test(text)
  }
  if (new RegExp(`\\b${esc}\\b`).test(text)) {
    return true
  }
  const spaced = pName
    .replace(/([a-z])([A-Z0-9])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
  const escSpaced = escapeRegexForLookup(spaced)
  if (spaced !== pName && new RegExp(`\\b${escSpaced}\\b`).test(text)) {
    return true
  }
  if (new RegExp(`(?:\`[^\`\\n]*\\b${esc}\\b[^\`\\n]*\`|\\*\\*[^*\\n]*\\b${esc}\\b[^*\\n]*\\*\\*)`, 'i').test(text)) {
    return true
  }
  if (
    spaced !== pName &&
    new RegExp(`(?:\`[^\`\\n]*\\b${escSpaced}\\b[^\`\\n]*\`|\\*\\*[^*\\n]*\\b${escSpaced}\\b[^*\\n]*\\*\\*)`, 'i').test(text)
  ) {
    return true
  }
  return false
}

/**
 * Deterministically audits single-block Tone-Lookup Q&A answers against the verified Helix catalog schema:
 * - Flags invented controls defined as block parameters (e.g. `Scale` or `ModShape` on `HD2_DelayCrissCrossStereo`)
 * - Flags verified slot parameters omitted when the user requested an exhaustive ("every parameter") breakdown
 * - Flags inverted `LowCut` (low-pass) / `HighCut` (high-pass) descriptions and false `*Mono` discrete-integer claims
 */
export function validateToneLookupResponseParams(
  rawResponseText: string,
  rawUserText: string,
  targetVersion?: string
): ToneLookupParamValidationResult {
  const effVer = targetVersion || getDefaultVersion()
  const original = String(rawResponseText ?? '')
  if (!original.trim()) {
    return {
      text: original,
      modified: false,
      primaryModelId: null,
      inventedParams: [],
      missingParams: [],
      filterDirectionSwaps: [],
      falseMonoIntegerClaim: false,
    }
  }

  const entries = resolvePreVerifiedLookupModels(rawUserText, effVer)
  if (entries.length === 0) {
    return {
      text: original,
      modified: false,
      primaryModelId: null,
      inventedParams: [],
      missingParams: [],
      filterDirectionSwaps: [],
      falseMonoIntegerClaim: false,
    }
  }

  const primary = entries[0]
  const isSingleBlockFamily =
    entries.length === 1 ||
    (entries.length === 2 && findSiblingInEntries(entries[0], entries, effVer)?.model === entries[1].model)

  const allowedNormMap = new Map<string, string>()
  for (const entry of entries) {
    for (const pName of Object.keys(entry.params ?? {})) {
      allowedNormMap.set(normalizeLookupParamKey(pName), pName)
    }
    if (
      entry.category === 'delay' ||
      entry.category === 'reverb' ||
      entry.model === 'VIC_DelayPolySustain'
    ) {
      allowedNormMap.set('trails', 'Trails')
    }
  }
  if (allowedNormMap.has('chvol') && !allowedNormMap.has('level')) {
    allowedNormMap.set('level', 'ChVol')
    allowedNormMap.set('channelvolume', 'ChVol')
  }

  const cleanUser = stripInlinePresetContextForLookup(rawUserText)
  const asksExhaustiveParams =
    /\b(?:every|all|each|complete|full)\b[\s\S]{0,40}\b(?:parameters?|params?|controls?|knobs?|switch(?:es)?)\b/i.test(
      cleanUser
    ) ||
    /^\s*what\s+(?:parameters?|params?|controls?)(?:\s+and\s+(?:parameters?|params?|controls?|switch(?:es)?))?\s+(?:does|do|are\s+(?:on|in))\b/i.test(
      cleanUser
    )

  const missingParams: string[] = []
  if (isSingleBlockFamily && asksExhaustiveParams) {
    for (const pName of Object.keys(primary.params ?? {})) {
      if (!isVerifiedParamMentionedInText(original, pName)) {
        missingParams.push(pName)
      }
    }
  }

  const globalCatalogParams = getGlobalKnownCatalogParamKeys()
  const inventedParams: string[] = []
  const seenInventedNorm = new Set<string>()

  if (isSingleBlockFamily) {
    for (const rawLine of original.split(/\r?\n/)) {
      const s = rawLine.trim()
      if (!s || s.startsWith('#') || s.startsWith('>')) continue
      if (s.startsWith('### ') || s.startsWith('## ')) continue

      const backtickedOnLine = Array.from(s.matchAll(/`([A-Za-z][A-Za-z0-9_ ]{1,28})`/g)).map((m) =>
        normalizeLookupParamKey(m[1])
      )
      const lineHasValidBacktickedParam = backtickedOnLine.some((nk) => allowedNormMap.has(nk))
      const candidates: string[] = []

      if (s.startsWith('|') && !/^\|\s*[: -]+\|/.test(s)) {
        const cells = s
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim())
        if (cells.length >= 2) {
          const c0Plain = cells[0].replace(/[*`_]/g, '').trim().toLowerCase()
          if (
            !['parameter', 'raw parameter', 'ui label', 'control', 'name', 'switch', 'block', 'feature'].includes(
              c0Plain
            )
          ) {
            const bt0 = Array.from(cells[0].matchAll(/`([A-Za-z][A-Za-z0-9_ ]{1,26})`/g)).map((m) => m[1])
            const bt1 =
              cells.length > 2
                ? Array.from(cells[1].matchAll(/`([A-Za-z][A-Za-z0-9_ ]{1,26})`/g)).map((m) => m[1])
                : []
            if (bt0.length > 0) {
              candidates.push(...bt0)
            } else if (
              bt1.length > 0 &&
              bt1.some((x) => {
                const nk = normalizeLookupParamKey(x)
                return allowedNormMap.has(nk) || globalCatalogParams.has(nk)
              })
            ) {
              candidates.push(...bt1)
            } else if (!lineHasValidBacktickedParam && PARAM_DEF_TYPE_OR_RANGE_CUE_RE.test(s)) {
              const boldCell = /^\*{1,2}([A-Za-z][A-Za-z0-9_ /]{1,28}?)\*{1,2}(?:\s*\([^)]*\))?$/.exec(cells[0])
              if (boldCell?.[1]) {
                for (const part of boldCell[1].split('/')) {
                  candidates.push(part.trim())
                }
              }
            }
          }
        }
      } else {
        const bulMatch =
          /^(?:(?:[-*•]|\d+\.|#{4,5}\s*\d*\.?)\s+)(?:\*{1,2})?`?([A-Za-z][A-Za-z0-9_ /]{1,30}?)`?(?:\*{1,2})?(?:\s*\([^)\n]{0,48}\))?\s*(?::|—|-|\()\s*(.+)$/.exec(
            s
          )
        if (bulMatch) {
          const lhs = bulMatch[1].trim()
          const parts = lhs
            .split(/\s*(?:\/|\band\b)\s*/i)
            .map((p) => p.replace(/^[\s`*]+|[\s`*]+$/g, ''))
            .filter(Boolean)
          if (parts.length <= 2 && parts.every((p) => p.split(/\s+/).length <= 2)) {
            for (const part of parts) {
              const nk = normalizeLookupParamKey(part)
              if (!nk || LOOKUP_NON_PARAM_HEADING_KEYS.has(nk) || allowedNormMap.has(nk)) continue
              const looksLikeCatalogControl =
                globalCatalogParams.has(nk) || CAMEL_CASE_CONTROL_TOKEN_RE.test(part)
              if (looksLikeCatalogControl && PARAM_DEF_TYPE_OR_RANGE_CUE_RE.test(s)) {
                candidates.push(part)
              }
            }
          }
        }
      }

      for (const rawCand of candidates) {
        const cleaned = rawCand.replace(/^harness\.params\./i, '').replace(/^[\s`*]+|[\s`*]+$/g, '')
        const nk = normalizeLookupParamKey(cleaned)
        if (!nk || LOOKUP_NON_PARAM_HEADING_KEYS.has(nk) || allowedNormMap.has(nk)) continue
        if (/^(?:agoura|hd2|hx2|vic|l6spb|p35|c63)_/i.test(cleaned)) continue
        if (!globalCatalogParams.has(nk) && !CAMEL_CASE_CONTROL_TOKEN_RE.test(cleaned)) continue
        if (!seenInventedNorm.has(nk)) {
          seenInventedNorm.add(nk)
          inventedParams.push(cleaned)
        }
      }
    }
  }

  const filterDirectionSwaps: string[] = []
  const lowCutSwapRe =
    /\blow\s*cut\b(?:(?!\bhigh\s*cut\b|\bhigh[-\s]*pass\b|;)[^\n]){0,90}?\blow[-\s]*pass\s+filter\b/i
  const highCutSwapRe =
    /\bhigh\s*cut\b(?:(?!\blow\s*cut\b|\blow[-\s]*pass\b|;)[^\n]){0,90}?\bhigh[-\s]*pass\s+filter\b/i
  for (const line of original.split(/\r?\n/)) {
    if (lowCutSwapRe.test(line)) {
      filterDirectionSwaps.push('`LowCut` is a high-pass filter in Hz (cuts low frequencies below the cutoff), not a low-pass filter')
      break
    }
  }
  for (const line of original.split(/\r?\n/)) {
    if (highCutSwapRe.test(line)) {
      filterDirectionSwaps.push('`HighCut` is a low-pass filter in Hz (cuts high frequencies above the cutoff), not a high-pass filter')
      break
    }
  }

  const falseMonoIntegerClaim =
    /Mono`?\*{0,2}\s*:\s*[^\n]{0,110}\b(?:are|uses?)\s+\*{0,2}Integer\*{0,2}\s*\(discrete\s+steps\)/i.test(
      original
    )

  const correctionBullets: string[] = []
  if (inventedParams.length > 0) {
    const invList = inventedParams.map((p) => `\`${p}\``).join(', ')
    correctionBullets.push(
      `${invList} ${inventedParams.length === 1 ? 'is' : 'are'} not present in the verified \`${primary.model}\` schema.`
    )
  }
  if (missingParams.length > 0) {
    const sibParams = (
      (isSingleBlockFamily && entries[1] ? entries[1].params : undefined) ?? {}
    ) as Record<string, unknown>
    const formattedMissing = missingParams
      .slice(0, 8)
      .map((p) => formatSingleLookupParamLine(p, ((primary.params ?? {}) as Record<string, unknown>)[p] as Record<string, unknown> ?? {}, sibParams[p] as Record<string, unknown> | undefined).trim().replace(/^-\s*/, ''))
      .join('; ')
    const moreSuffix = missingParams.length > 8 ? ` (+${missingParams.length - 8} more)` : ''
    correctionBullets.push(`Additional verified \`${primary.model}\` parameter(s): ${formattedMissing}${moreSuffix}.`)
  }
  for (const swapMsg of filterDirectionSwaps) {
    correctionBullets.push(`${swapMsg}.`)
  }
  if (falseMonoIntegerClaim) {
    correctionBullets.push(
      `Both \`*Stereo\` and \`*Mono\` variants use identical continuous float resolution on shared controls (rather than discrete integer steps).`
    )
  }

  let updated = original
  if (correctionBullets.length > 0 && !updated.includes('Parameter Schema Verification Note:')) {
    updated = `${updated.trimEnd()}\n\n> **Parameter Schema Verification Note (\`${primary.model}\`):** ${correctionBullets.join(' ')}`
  }

  return {
    text: updated,
    modified: updated !== original,
    primaryModelId: primary.model,
    inventedParams,
    missingParams,
    filterDirectionSwaps,
    falseMonoIntegerClaim,
  }
}
