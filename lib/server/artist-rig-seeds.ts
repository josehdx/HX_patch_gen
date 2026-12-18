// [hx-artist-rig-seeds-v5-7l-s1]
import fs from 'node:fs'
import path from 'node:path'
import { getDefaultVersion, getModel, isModelAllowedForVersion } from './helix-catalog'

export interface ArtistRigFxSeed {
  role: string
  model: string
  enabled?: boolean
  params?: Record<string, number | boolean | string>
  note?: string
}

export interface ArtistRigSeed {
  id: string
  name: string
  aliases: string[]
  signatureSongs?: string[]
  defaultEra?: string
  amp: string
  ampFallback: string
  cab: string
  preFx: ArtistRigFxSeed[]
  postFx: ArtistRigFxSeed[]
  routing?: string
  gate: boolean
  ampHints?: Record<string, number | boolean | string>
  notes?: string
}

export interface ArtistRigMatch {
  artist: ArtistRigSeed
  matchedAlias: string
  matchedSignatureSong?: string
  hasExtraSongOrEraDetail: boolean
  resolvedAmp: string
  resolvedCab: string
  resolvedPreFx: ArtistRigFxSeed[]
  resolvedPostFx: ArtistRigFxSeed[]
}

let cachedSeeds: ArtistRigSeed[] | null = null

export function loadArtistRigSeeds(): ArtistRigSeed[] {
  if (cachedSeeds) return cachedSeeds
  try {
    const candidates = [path.join(process.cwd(), 'lib', 'data', 'hx-artist-rigs.json')]
    if (typeof __dirname === 'string') {
      candidates.push(path.resolve(__dirname, '..', 'data', 'hx-artist-rigs.json'))
    }
    const file = candidates.find((p) => fs.existsSync(p))
    if (!file) {
      cachedSeeds = []
      return cachedSeeds
    }
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8')) as { artists?: ArtistRigSeed[] }
    cachedSeeds = Array.isArray(parsed?.artists) ? parsed.artists : []
    return cachedSeeds
  } catch {
    cachedSeeds = []
    return cachedSeeds
  }
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function containsPhrase(haystackLower: string, phrase: string): boolean {
  const p = phrase.trim().toLowerCase()
  if (!p) return false
  const re = new RegExp(`(?<![a-z0-9])${escapeRegex(p).replace(/\\s+/g, '\\s+')}(?![a-z0-9])`, 'i')
  return re.test(haystackLower)
}

// [hx-bugfix-audit-v5-7u-s2]
function resolveVerifiedModelId(preferred: string, fallback: string | undefined, targetVersion?: string): string {
  const ver = targetVersion || getDefaultVersion()
  const m1 = getModel(preferred)
  if (m1 && isModelAllowedForVersion(m1, ver)) return m1.model
  if (fallback) {
    const m2 = getModel(fallback)
    if (m2 && isModelAllowedForVersion(m2, ver)) return m2.model
    if (m2) return m2.model
  }
  return m1?.model || fallback || preferred
}

const EXTRA_ERA_OR_TRACK_CUE_RE =
  /\b(?:19[6-9]\d|20[0-2]\d|[6-9]0s\s+era|live\s+(?:at|in|from|tour|\d{4})|tour\s+rig|unplugged|acoustic\s+version|album\s+track|b-side|deep\s+cut|early\s+era|late\s+era|modern\s+era|load\s+era|reload\s+era|st\.?\s*anger|5150\s+era|balance\s+era|division\s+bell|pulse\s+tour|pompeii|animals\s+era)\b|["“][^"”]{3,48}["”]/i

export function matchArtistRigSeed(rawUserText: string, targetVersion?: string): ArtistRigMatch | null {
  const text = String(rawUserText || '').trim()
  if (!text) return null
  const lower = text.toLowerCase()
  const seeds = loadArtistRigSeeds()
  if (seeds.length === 0) return null

  let best: { seed: ArtistRigSeed; alias: string; sigSong?: string; score: number } | null = null
  for (const seed of seeds) {
    let matchedAlias = ''
    let matchedSong: string | undefined

    for (const al of seed.aliases ?? []) {
      if (containsPhrase(lower, al) && al.length > matchedAlias.length) {
        matchedAlias = al
      }
    }
    for (const sg of seed.signatureSongs ?? []) {
      if (containsPhrase(lower, sg)) {
        if (!matchedSong || sg.length > matchedSong.length) matchedSong = sg
      }
    }

    if (!matchedAlias && !matchedSong) continue
    const score = (matchedAlias ? matchedAlias.length + 10 : 0) + (matchedSong ? matchedSong.length + 12 : 0)
    if (!best || score > best.score) {
      best = { seed, alias: matchedAlias || matchedSong || seed.name, sigSong: matchedSong, score }
    }
  }

  if (!best) return null
  const { seed, alias, sigSong } = best
  const ver = targetVersion || getDefaultVersion()
  const resolvedAmp = resolveVerifiedModelId(seed.amp, seed.ampFallback, ver)
  const resolvedCab = resolveVerifiedModelId(seed.cab, undefined, ver)
  const filterFx = (items: ArtistRigFxSeed[]) =>
    (items ?? []).filter((fx) => {
      const m = getModel(fx.model)
      return Boolean(m && isModelAllowedForVersion(m, ver))
    })

  const strippedKnown = sigSong
    ? lower.replace(new RegExp(escapeRegex(sigSong), 'gi'), ' ')
    : lower
  const hasExtraSongOrEraDetail = EXTRA_ERA_OR_TRACK_CUE_RE.test(strippedKnown)

  return {
    artist: seed,
    matchedAlias: alias,
    matchedSignatureSong: sigSong,
    hasExtraSongOrEraDetail,
    resolvedAmp,
    resolvedCab,
    resolvedPreFx: filterFx(seed.preFx),
    resolvedPostFx: filterFx(seed.postFx),
  }
}

export function buildArtistRigSeedPromptDirective(
  match: ArtistRigMatch,
  options: { isLocal?: boolean; lockStructure?: boolean } = {}
): string {
  const { artist, resolvedAmp, resolvedCab, resolvedPreFx, resolvedPostFx, hasExtraSongOrEraDetail } = match
  const preDesc =
    resolvedPreFx
      .map((f) => {
        const en = f.enabled === false ? ' [default enabled:false]' : ''
        const p = f.params ? ` params=${JSON.stringify(f.params)}` : ''
        return `${f.model} (${f.role}${en}${p})`
      })
      .join(' -> ') || 'none'
  const postDesc =
    resolvedPostFx.map((f) => `${f.model} (${f.role})`).join(' -> ') || 'none'
  const ampHintStr = artist.ampHints ? `\n- Amp Circuit Hints: ${JSON.stringify(artist.ampHints)}` : ''
  const skipWebHint =
    options.isLocal && !hasExtraSongOrEraDetail
      ? `\n- LOCAL FAST-SEED RULE: Verified catalog modelIds for ${artist.name} are already listed above—SKIP \`search_rig_tone\` and \`search_helix_models\` for these seeded blocks, call \`get_helix_model_params\` ONCE for the exact modelIds you will use, then generate/modify the preset.`
      : ''
  const lockHint = options.lockStructure
    ? '\n- Note: lockStructure=true is active; do NOT swap models—adapt existing preset blocks/parameters toward this voicing.'
    : ''

  return (
    `\n\n[VERIFIED ICONIC ARTIST RIG SEED — ${artist.name}${artist.defaultEra ? ` (${artist.defaultEra})` : ''}]:\n` +
    `- Verified Amp: \`${resolvedAmp}\` (fallback: \`${artist.ampFallback}\`) | Verified Cab: \`${resolvedCab}\`\n` +
    `- Pre-Amp Mono FX Order: ${preDesc}\n` +
    `- Post-Cab Stereo FX Order: ${postDesc}\n` +
    `- Input Noise Gate: \`noiseGate: ${artist.gate}\`${ampHintStr}` +
    (artist.notes ? `\n- Tone Notes: ${artist.notes}` : '') +
    skipWebHint +
    lockHint
  )
}
