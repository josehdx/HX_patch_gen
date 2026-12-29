// [hx-decompose-v5-7q-s2]
import { matchArtistRigSeed } from './artist-rig-seeds'

export function stripPresetContext(text: string): string {
  return text.split('[Active Helix Stadium Native Preset Context]')[0].trim()
}

const RIG_QUERY_STOPWORDS = new Set([
  'create', 'make', 'build', 'tone', 'sound', 'preset', 'patch', 'guitar', 'similar',
  'like', 'style', 'from', 'with', 'that', 'this', 'used', 'using', 'solo', 'song',
  'track', 'album', 'live', 'version', 'intro', 'outro', 'riff', 'lead', 'rhythm',
  'clean', 'crunch', 'high', 'gain', 'heavy', 'metal', 'rock', 'blues', 'jazz',
  'first', 'second', 'third', 'effect', 'emulate', 'emulates', 'simulate', 'simulates',
  'natural', 'feedback', 'rig', 'amp', 'amps', 'pedal', 'pedals', 'settings', 'chain',
])

// [hx-locked-adapt-fixes-v5-9f-s2]
export function extractUserToneSubject(userPrompt?: string): string {
  if (!userPrompt) return ''
  let s = userPrompt.split(/\r?\n/)[0].trim()
  s = s.replace(/\(\s*\d+:\d+\s*(?:to|-|–)\s*\d+:\d+\s*\)/gi, ' ')
  s = s.replace(
    /,?\s*(?:and\s+)?(?:named|name\s+it|called|call\s+it|save\s+(?:it\s+)?as)\s+(?:"[^"]*"|“[^”]*”|'[^']*'|‘[^’]*’)[\s\S]*$/i,
    ''
  )
  s = s.replace(/\.\s*(?:research|keep\s+lock\s+structure|then\s+modify|exact\s+block)[\s\S]*$/i, '')
  const mSim = s.match(
    /\b(?:similar\s+to|to\s+match|based\s+on|inspired\s+by|emulat(?:e|es|ing)|simulat(?:e|es|ing))\s+(?:the\s+)?(.+)/i
  )
  if (mSim?.[1]) {
    s = mSim[1]
  } else {
    const mAdapt = s.match(
      /^(?:please\s+)?(?:adapt|modify|tweak|update|convert)\s+(?:this|my|the)?\s*(?:active\s+|loaded\s+|current\s+|locked\s+)*(?:"[^"]*"\s+|“[^”]*”\s+)?(?:preset|template|patch)?\s*(?:into|for|to)\s+(.+)/i
    )
    if (mAdapt?.[1]) {
      s = mAdapt[1]
    } else if (/\blike\b/i.test(s) && !/"000_like\s+a\s+stone"/i.test(s)) {
      const mLike = s.match(/\blike\s+(?:the\s+)?(.+)/i)
      if (mLike?.[1]) s = mLike[1]
    } else {
      s = s.replace(
        /^(?:please\s+)?(?:create|make|build|generate|give\s+me)\s+(?:a\s+|an\s+|the\s+)?(?:guitar\s+)?(?:tone|sound|preset|patch)\s+(?:for|of|in\s+the\s+style\s+of)?\s*/i,
        ''
      )
    }
  }
  s = s.replace(/[.?!]+$/, '').replace(/\s+/g, ' ').trim()
  return s.slice(0, 120)
}

export function anchorRigSearchQueryToUserPrompt(
  rawQuery: string,
  userPrompt?: string
): { query: string; corrected: boolean; userSubject: string; missingAnchorTokens: string[] } {
  const cleanedRaw = rawQuery.replace(/\s+/g, ' ').trim()
  const userSubject = extractUserToneSubject(userPrompt)
  if (!userSubject) {
    return { query: cleanedRaw, corrected: false, userSubject: '', missingAnchorTokens: [] }
  }

  const byMatch = userSubject.match(/\bby\s+([^,(.\n]{2,60})/i)
  const artistFragment = byMatch?.[1]?.trim() ?? ''
  const anchorSource = artistFragment || userSubject
  const anchorTokens = anchorSource
    .split(/[^A-Za-z0-9À-ÖØ-öø-ÿ']+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 4 && !RIG_QUERY_STOPWORDS.has(t.toLowerCase()))

  const normRaw = cleanedRaw.toLowerCase()
  const missingAnchorTokens = anchorTokens.filter((tok) => !normRaw.includes(tok.toLowerCase()))

  // Rewrite query if the model dropped the user's explicit artist ("by Malmsteen") or most subject keywords
  const droppedExplicitArtist = Boolean(artistFragment) && missingAnchorTokens.length > 0
  const droppedMajoritySubject =
    anchorTokens.length >= 2 && missingAnchorTokens.length >= Math.ceil(anchorTokens.length * 0.6)

  if (droppedExplicitArtist || droppedMajoritySubject) {
    const cleanSubject = userSubject.replace(/\b(?:1st|2nd|3rd)\s+solo\b/gi, 'solo').replace(/\s+/g, ' ').trim()
    return {
      query: `${cleanSubject} guitar rig amp pedals tone`,
      corrected: true,
      userSubject,
      missingAnchorTokens,
    }
  }
  return { query: cleanedRaw, corrected: false, userSubject, missingAnchorTokens: [] }
}

const RIG_HIGH_TRUST_DOMAIN_RE =
  /(?:line6\.com|helixhelp\.com|fluidsolo\.com|premierguitar\.com|equipboard\.com|rigrundown|guitarworld\.com|guitarplayer\.com|soundonsound\.com|sweetwater\.com|reverb\.com|gilmourish\.com|woodytone\.com)/i
const RIG_LOW_SIGNAL_DOMAIN_RE =
  /(?:pinterest\.|tiktok\.com|instagram\.com|facebook\.com|amazon\.|ebay\.|walmart\.|lyrics|genius\.com|songmeanings|azlyrics)/i
const RIG_BOILERPLATE_RE =
  /\b(?:accept\s+(?:all\s+)?cookies|privacy\s+policy|terms\s+of\s+(?:use|service)|sign\s+in|log\s+in|create\s+an?\s+account|subscribe\s+to\s+our\s+newsletter|skip\s+to\s+(?:main\s+)?content|all\s+rights\s+reserved|affiliate\s+commission|add\s+to\s+cart|free\s+shipping|cookie\s+preferences)\b/i
const RIG_GEAR_KEYWORD_RE =
  /\b(?:amp(?:lifier)?s?|preamps?|cabs?|cabinets?|speakers?|celestion|v30|greenback|creamback|jcm\s*800|2203|2204|plexi|super\s*lead|silver\s*jubilee|mark\s*(?:iic\+|ii\s*c\+|iv|v)|rectifier|dual\s*rec|lone\s*star|twin\s*reverb|deluxe\s*reverb|bassman|super\s*reverb|vibro|ac30|hiwatt|dr103|friedman|be-?100|bogner|ecstasy|uberschall|soldano|slo|diezel|vh4|5150|6505|evh|orange|dumble|grammatico|matchless|ampeg|svt|aguilar|pedals?|pedalboard|overdrive|distortion|fuzz|tube\s*screamer|ts-?808|ts-?9|klon|centaur|big\s*muff|ram'?s\s*head|rat|wah|cry\s*baby|whammy|pitch|octave|phaser|phase\s*90|flanger|electric\s*mistress|uni-?vibe|chorus|ce-?[12]|dimension|rotary|leslie|tremolo|delay|echoplex|space\s*echo|memory\s*man|dd-?\d+|sdd-?3000|2290|reverb|plate|spring|hall|shimmer|compressor|dyna\s*comp|la-?2a|1176|eq|graphic\s*eq|parametric|noise\s*gate|signal\s*chain|wet\/dry(?:\/wet)?|w\/d\/w|bi-?amp|gain|drive|treble|mid(?:s|range)?|bass|presence|master|tempo|bpm|hz|khz|ms|tuning|drop\s*[a-g]|eb\s*standard|d\s*standard|humbucker|single-?coil|strat(?:ocaster)?|tele(?:caster)?|les\s*paul)\b/i

function scoreRigSourceDomain(url: string, title = ''): number {
  if (!url && !title) return 0
  let score = 0
  if (RIG_HIGH_TRUST_DOMAIN_RE.test(url)) score += 6
  if (/rig\s*rundown|equipboard|signal\s*chain|gear|pedalboard|tone|helix|settings/i.test(`${title} ${url}`)) score += 3
  if (RIG_LOW_SIGNAL_DOMAIN_RE.test(url)) score -= 6
  return score
}

function scoreRigGearSentence(sentence: string, subjectTokens: string[]): number {
  const clean = sentence.trim()
  if (clean.length < 18) return -5
  if (RIG_BOILERPLATE_RE.test(clean)) return -10
  if ((clean.match(/[|»›]/g)?.length ?? 0) >= 3) return -6

  const gearMatches = clean.match(new RegExp(RIG_GEAR_KEYWORD_RE.source, 'gi')) ?? []
  let score = gearMatches.length * 3
  if (/\b\d+(?:\.\d+)?\s*(?:bpm|hz|khz|ms|db)\b/i.test(clean)) score += 2
  const lower = clean.toLowerCase()
  for (const tok of subjectTokens) {
    if (tok.length >= 3 && lower.includes(tok)) score += 1
  }
  return score
}


// [hx-era-song-disambig-v5-7l-s2]
export interface RigEraSongFocus {
  mode: 'studio_default' | 'live_tour'
  targetYears: number[]
  targetDecades: number[]
  songFocus?: string
  artistSeedId?: string
  knownCatalogSongs: string[]
}

const LIVE_TOUR_INTENT_RE =
  /\b(?:live\s+(?:tone|rig|version|at|in|from|\d{4})|tour(?:ing)?\s+(?:rig|pedalboard|board|tone|setup)|\d{4}\s+tour|rig\s+rundown\s+live|on\s+stage|pulse\s+tour|pompeii|live\s+aid|woodstock|wembley)\b/i

const LIVE_TOUR_SNIPPET_CUE_RE =
  /\b(?:20\d{2}\s+(?:tour|live|rig\s+rundown)|current\s+tour(?:ing)?\s+(?:rig|board|pedalboard)|for\s+(?:the\s+)?live\s+shows|on\s+the\s+road|recent\s+tour|fly\s+rig|backup\s+tour\s+rig|live\s+pedalboard)\b/i

const STUDIO_RECORDING_SNIPPET_CUE_RE =
  /\b(?:studio\s+(?:recording|album|track|session|rig|tone|solo)|recorded\s+(?:with|using|on|through)|on\s+the\s+(?:record|album|original\s+recording|track)|in\s+the\s+studio|tracking\s+the\s+album)\b/i

export function extractRigEraSongFocus(rawUserPrompt?: string, fallbackQuery?: string): RigEraSongFocus {
  const prompt = String(rawUserPrompt || fallbackQuery || '').trim()
  const lower = prompt.toLowerCase()
  const mode: 'studio_default' | 'live_tour' = LIVE_TOUR_INTENT_RE.test(prompt) ? 'live_tour' : 'studio_default'

  const targetYears = [...prompt.matchAll(/\b(19[6-9]\d|20[0-2]\d)\b/g)].map((m) => Number(m[1]))
  const targetDecades = [...prompt.matchAll(/\b(?:19)?([6-9]0)s\b|\b(20[0-2]0)s\b/gi)].map((m) => {
    const raw = m[1] || m[2]
    const n = Number(raw)
    return n < 100 ? 1900 + n : n
  })
  for (const yr of targetYears) {
    const dec = Math.floor(yr / 10) * 10
    if (!targetDecades.includes(dec)) targetDecades.push(dec)
  }

  let songFocus: string | undefined
  // Strip quoted output preset names (`named "000_..."`, `name it "..."`) and quoted template filenames
  // (`"000_Like a Stone" template`) before matching quoted song titles, and never treat possessive
  // apostrophes (`Green's ... Mac's`) as single-quote delimiters.
  const promptForSongQuotes = prompt
    .replace(
      /\b(?:named|name\s+it|called|call\s+it|titled|save\s+(?:it\s+)?as)\s+(?:"[^"]*"|“[^”]*”|'[^']*'|‘[^’]*’)/gi,
      ' '
    )
    .replace(/(?:"[^"]*"|“[^”]*”)\s+(?:template|preset|patch|file)\b/gi, ' ')
    .replace(/\b(?:template|preset|patch)\s+(?:"000_[^"]*"|“000_[^”]*”)/gi, ' ')

  const isPresetIdentifierQuote = (cand: string): boolean =>
    cand.length < 3 ||
    /^000[_\s-]/i.test(cand) ||
    /\.hsp$/i.test(cand) ||
    /^(?:lock\s+structure|option\s+[ab12])$/i.test(cand)

  for (const dblMatch of promptForSongQuotes.matchAll(/(?:"([^"\n]{3,52})"|“([^”\n]{3,52})”)/g)) {
    const cand = (dblMatch[1] || dblMatch[2] || '').trim()
    if (cand && !isPresetIdentifierQuote(cand)) {
      songFocus = cand.toLowerCase()
      break
    }
  }

  if (!songFocus) {
    for (const sglMatch of promptForSongQuotes.matchAll(
      /(?<![A-Za-z0-9])(?:'([^'\n]{3,52})'|‘([^’\n]{3,52})’)(?![A-Za-z0-9])/g
    )) {
      const cand = (sglMatch[1] || sglMatch[2] || '').trim()
      if (cand && !isPresetIdentifierQuote(cand)) {
        songFocus = cand.toLowerCase()
        break
      }
    }
  }

  const matchedSeed = matchArtistRigSeed(prompt)
  const knownCatalogSongs = (matchedSeed?.artist.signatureSongs ?? []).map((s) => s.toLowerCase())
  if (!songFocus && matchedSeed?.matchedSignatureSong) {
    songFocus = matchedSeed.matchedSignatureSong.toLowerCase()
  }

  if (targetDecades.length === 0 && songFocus) {
    if (songFocus.includes('black magic woman')) {
      targetDecades.push(/\b(?:peter\s+green|fleetwood\s+mac)\b/i.test(prompt) ? 1960 : 1970)
    } else if (/(?:comfortably numb|shine on|time solo|eruption|ain't talkin|running with the devil)/.test(songFocus)) {
      targetDecades.push(1970)
    } else if (/(?:master of puppets|battery|sweet child|welcome to the jungle|pride and joy|texas flood|unchained|panama)/.test(songFocus)) {
      targetDecades.push(1980)
    } else if (/(?:enter sandman|pull me under|metropolis|november rain|killing in the name|bulls on parade)/.test(songFocus)) {
      targetDecades.push(1990)
    } else if (/(?:like a stone|cochise)/.test(songFocus)) {
      targetDecades.push(2000)
    }
  }
  if (lower && !songFocus) {
    const songPrep = /\b(?:for|on|from|song|track)\s+([A-Z][A-Za-z0-9'’]+(?:\s+[A-Z0-9a-z][A-Za-z0-9'’]+){1,4})\b/.exec(prompt)
    if (songPrep) {
      const cand = songPrep[1].trim()
      if (!/\b(?:Helix|Stadium|Native|Preset|Guitar|Amp|Pedal|Tone|Rig|Solo|Rhythm|Clean|Lead)\b/i.test(cand)) {
        songFocus = cand.toLowerCase()
      }
    }
  }

  return {
    mode,
    targetYears,
    targetDecades,
    songFocus,
    artistSeedId: matchedSeed?.artist.id,
    knownCatalogSongs,
  }
}

export function refineRigSearchQueryForEraAndSong(effectiveQuery: string, focus: RigEraSongFocus): string {
  const q = String(effectiveQuery || '').trim()
  if (!q) return q
  if (focus.mode === 'studio_default' && focus.songFocus && !/\b(?:studio|live|tour|recording)\b/i.test(q)) {
    return `${q} original studio recording rig`
  }
  return q
}

export function scoreSentenceEraAndSongAlignment(sentence: string, focus: RigEraSongFocus): number {
  const s = sentence.trim()
  const lower = s.toLowerCase()
  let delta = 0

  if (focus.songFocus && focus.songFocus.length >= 3) {
    if (lower.includes(focus.songFocus)) {
      delta += 8
    } else {
      const mentionsOtherKnown = focus.knownCatalogSongs.some(
        (other) => other !== focus.songFocus && other.length >= 4 && lower.includes(other)
      )
      const otherQuoted = [...s.matchAll(/["“]([^"”]{3,44})["”]/g)]
        .map((m) => m[1].trim().toLowerCase())
        .some((qTitle) => qTitle !== focus.songFocus && !focus.songFocus!.includes(qTitle))
      if (mentionsOtherKnown || otherQuoted) {
        delta -= 12
      }
    }
  }

  if (focus.mode === 'studio_default') {
    if (STUDIO_RECORDING_SNIPPET_CUE_RE.test(s)) delta += 5
    if (LIVE_TOUR_SNIPPET_CUE_RE.test(s) && (!focus.songFocus || !lower.includes(focus.songFocus))) {
      delta -= 7
    }
  } else {
    if (LIVE_TOUR_SNIPPET_CUE_RE.test(s) || /\b(?:live|tour|stage|pedalboard)\b/i.test(s)) delta += 6
  }

  if (focus.targetDecades.length > 0) {
    const mentionedYears = [...s.matchAll(/\b(19[6-9]\d|20[0-2]\d)\b/g)].map((m) => Number(m[1]))
    if (mentionedYears.length > 0) {
      const matchesTargetEra = mentionedYears.some((yr) =>
        focus.targetDecades.some((dec) => Math.abs(yr - (dec + 5)) <= 10)
      )
      const farAnachronism = mentionedYears.every((yr) =>
        focus.targetDecades.every((dec) => Math.abs(yr - (dec + 5)) >= 18)
      )
      if (matchesTargetEra) delta += 5
      else if (farAnachronism) delta -= 8
    }
  }

  return delta
}

export function buildEraSongDisambiguationHeader(focus: RigEraSongFocus): string {
  const parts: string[] = []
  if (focus.songFocus) {
    parts.push(`Target song="${focus.songFocus}"`)
  }
  if (focus.targetYears.length > 0) {
    parts.push(`Era=${focus.targetYears.join('/')}`)
  } else if (focus.targetDecades.length > 0) {
    parts.push(`Era=${focus.targetDecades.map((d) => `${d}s`).join('/')}`)
  }
  parts.push(
    focus.mode === 'live_tour'
      ? 'Mode=LIVE/TOUR rig requested (prefer stage/touring signal chain over studio-only overdubs).'
      : 'Mode=STUDIO/ERA-AUTHENTIC rig (prefer original recording era amp/cab/pedals; ignore later-decade touring substitutes or unrelated songs).'
  )
  return `ERA/SONG LOCK: ${parts.join(' | ')}`
}

export interface CompressLocalRigSearchOptions {
  query?: string
  userSubject?: string
  rawUserPrompt?: string
  maxSnippets?: number
  maxChars?: number
}

/**
 * Compresses verbose search_rig_tone output specifically for Local 9B models:
 * - Preserves NOTE:/anchor guard prefixes verbatim
 * - Deduplicates & ranks sources toward trusted rig/Helix domains (max 4 sources)
 * - Strips navigation/cookie/storefront boilerplate
 * - Extracts only gear-dense sentences (amps, cabs, pedals, settings, chain, BPM, tuning)
 * - Caps output cleanly on sentence boundaries within maxChars (default 1250)
 */
export function compressRigSearchForLocalModel(
  res: { text: string; sources: { title: string; url: string }[] },
  options: CompressLocalRigSearchOptions = {}
): { text: string; sources: { title: string; url: string }[] } {
  const maxSnippets = Math.max(1, options.maxSnippets ?? 4)
  const maxChars = Math.max(400, options.maxChars ?? 1250)
  const rawText = String(res?.text ?? '').trim()
  const rawSources = Array.isArray(res?.sources) ? res.sources : []

  const seenUrls = new Set<string>()
  const rankedSources = rawSources
    .filter((s) => {
      const key = String(s?.url || s?.title || '').trim().toLowerCase()
      if (!key || seenUrls.has(key)) return false
      seenUrls.add(key)
      return true
    })
    .map((s, idx) => ({ s, idx, score: scoreRigSourceDomain(s.url || '', s.title || '') }))
    .sort((a, b) => b.score - a.score || a.idx - b.idx)
    .slice(0, maxSnippets)
    .map((x) => x.s)

  if (!rawText) {
    return { text: '', sources: rankedSources }
  }

  const eraFocus = extractRigEraSongFocus(options.rawUserPrompt || options.userSubject, options.query)
  const eraHeader =
    eraFocus.songFocus || eraFocus.targetDecades.length > 0 || eraFocus.mode === 'live_tour'
      ? buildEraSongDisambiguationHeader(eraFocus)
      : ''
  const subjectTokens = `${options.userSubject ?? ''} ${options.query ?? ''}`
    .toLowerCase()
    .split(/[^a-z0-9+]+/)
    .filter((t) => t.length >= 3 && !/^(?:the|and|for|with|from|guitar|rig|tone|preset|build|make)$/.test(t))

  const lines = rawText.split(/\r?\n/)
  const preservedNotes: string[] = []
  const bodyLines: string[] = []
  for (const ln of lines) {
    const t = ln.trim()
    if (!t) continue
    if (/^(?:NOTE:|Stay strictly faithful to the user's requested artist)/i.test(t)) {
      preservedNotes.push(t)
    } else {
      bodyLines.push(
        t
          .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1')
          .replace(/https?:\/\/\S+/g, '')
          .replace(/\s+/g, ' ')
          .trim()
      )
    }
  }

  const candidates: { text: string; score: number; order: number }[] = []
  const seenSent = new Set<string>()
  let order = 0
  for (const blk of bodyLines) {
    if (!blk || RIG_BOILERPLATE_RE.test(blk)) continue
    const parts = blk
      .split(/(?<=[.!?])\s+|\s+[•·]\s+|\s+\|\s+/)
      .map((p) => p.trim())
      .filter(Boolean)
    for (const part of parts) {
      const norm = part.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
      if (norm.length < 15 || seenSent.has(norm)) continue
      const baseSc = scoreRigGearSentence(part, subjectTokens)
      if (baseSc < 0) continue
      const eraDelta = scoreSentenceEraAndSongAlignment(part, eraFocus)
      const sc = baseSc + eraDelta
      if (sc < 0) continue
      seenSent.add(norm)
      const clipped = part.length > 260 ? `${part.slice(0, 257).trimEnd()}...` : part
      candidates.push({ text: clipped, score: sc, order: order++ })
    }
  }

  const gearPositive = candidates.filter((c) => c.score > 0)
  const pool = (gearPositive.length > 0 ? gearPositive : candidates).sort(
    (a, b) => b.score - a.score || a.order - b.order
  )

  const prefix = [...preservedNotes, eraHeader].filter(Boolean).join('\n')
  const budgetForBody = Math.max(220, maxChars - (prefix ? prefix.length + 1 : 0))

  const picked: { text: string; order: number }[] = []
  let used = 0
  for (const c of pool) {
    if (picked.length >= maxSnippets * 3) break
    const lineCost = c.text.length + (picked.length > 0 ? 3 : 2)
    if (used + lineCost > budgetForBody) {
      if (picked.length === 0) {
        picked.push({ text: `${c.text.slice(0, Math.max(80, budgetForBody - 6)).trimEnd()}...`, order: c.order })
      }
      break
    }
    picked.push({ text: c.text, order: c.order })
    used += lineCost
  }

  picked.sort((a, b) => a.order - b.order)
  const bulletBody =
    picked.length > 0
      ? picked.map((p) => (p.text.startsWith('-') ? p.text : `- ${p.text}`)).join('\n')
      : bodyLines.join(' ').slice(0, budgetForBody).trim()

  const combined = [prefix, bulletBody].filter(Boolean).join('\n').slice(0, maxChars).trim()
  return {
    text: combined,
    sources: rankedSources,
  }
}
