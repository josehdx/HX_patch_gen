// [hx-decompose-v5-7r-s2]
import fs from 'fs'
import path from 'path'
import { stripPresetContext } from './rig-search-compress'

interface ParsedPlaybookSection {
  heading: string
  triggers: string[]
  templateOnly: boolean
  body: string
}

let cachedPlaybookMtimeMs = -1
let cachedPlaybookSections: ParsedPlaybookSection[] = []

type PlaybookSectionKind = 'block' | 'recipe'

interface CompiledPlaybookTrigger {
  raw: string
  regex: RegExp
  score: number
  isGeneric: boolean
}

interface CompiledPlaybookMeta {
  kind: PlaybookSectionKind
  priority: number
  order: number
  compiledTriggers: CompiledPlaybookTrigger[]
}

const GENERIC_PLAYBOOK_TRIGGERS = new Set([
  'reverb',
  'delay',
  'chorus',
  'flanger',
  'phaser',
  'tremolo',
  'wah',
  'eq',
  'fuzz',
  'drive',
  'distortion',
  'compressor',
  'gate',
  'pitch',
  'synth',
  'filter',
  'split',
  'merge',
  'bass',
  'acoustic',
])

let cachedPlaybookMetaByHeading = new Map<string, CompiledPlaybookMeta>()

function escapePlaybookRegexLiteral(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function expandPlaybookTriggerToken(rawTok: string, isLast: boolean, totalAlphaLen: number): string {
  const low = rawTok.toLowerCase()
  if (low === 'comp') return 'comp(?:s|ressor|ressors|ression)?'
  if (low === 'trem') return 'trem(?:s|olo|olos)?'
  if (low === 'sim') return 'sim(?:s|ulator|ulators|ulation)?'
  if (low === 'dist') return 'dist(?:ortion|ortions)?'
  if (low === 'pattrn') return 'patt?e?rns?'
  if (low === 'fluttr') return 'flutt?er'
  if (!isLast) return escapePlaybookRegexLiteral(rawTok)
  if (totalAlphaLen <= 4) {
    return (
      escapePlaybookRegexLiteral(rawTok) +
      (low === 'wah' || low === 'cab' || low === 'amp' ? 's?' : '')
    )
  }
  if (low.length >= 4 && low.endsWith('e') && /[a-z]/.test(low[low.length - 2] ?? '')) {
    return `${escapePlaybookRegexLiteral(rawTok.slice(0, -1))}(?:e|es|ed|er|ing)`
  }
  if (low.length >= 4 && low.endsWith('g')) {
    return `${escapePlaybookRegexLiteral(rawTok)}(?:s|ed|ing|ged|ging)?`
  }
  return `${escapePlaybookRegexLiteral(rawTok)}(?:s|es|ed|ing)?`
}

function compilePlaybookTrigger(trig: string): CompiledPlaybookTrigger {
  const t = trig.trim().toLowerCase()
  const rawParts = t.split(/[\s-]+/).filter(Boolean)
  if (rawParts.length === 0) {
    return { raw: t, regex: /(?!x)x/i, score: 0, isGeneric: true }
  }
  const totalAlphaLen = rawParts.reduce((acc, p) => acc + p.replace(/[^a-z0-9]/g, '').length, 0)
  const built = rawParts.map((part, idx) =>
    expandPlaybookTriggerToken(part, idx === rawParts.length - 1, totalAlphaLen)
  )
  const core = built.join('[\\s-]*')
  const regex = new RegExp(`(?<![a-z0-9])${core}(?![a-z0-9])`, 'i')
  const isGeneric = GENERIC_PLAYBOOK_TRIGGERS.has(t)
  const words = t.split(/[\s\-_/]+/).filter(Boolean)
  const isModelId = /^(?:hd2|hx2|vic|l6spb|agoura|p35|c63)_/.test(t)
  const score = isGeneric
    ? 4
    : Math.min(24, totalAlphaLen) + Math.max(0, words.length - 1) * 8 + (isModelId ? 20 : 0)
  return { raw: t, regex, score, isGeneric }
}

function parsePlaybookMarkdown(raw: string): {
  sections: ParsedPlaybookSection[]
  metaByHeading: Map<string, CompiledPlaybookMeta>
} {
  const chunks = raw.split(/\n(?=##\s+)/)
  const parsed: ParsedPlaybookSection[] = []
  const metaByHeading = new Map<string, CompiledPlaybookMeta>()
  let order = 0
  for (const chunk of chunks) {
    if (!chunk.startsWith('## ')) continue
    const lines = chunk.split(/\r?\n/)
    const heading = lines[0].replace(/^##\s+/, '').trim()
    let triggers: string[] = []
    let templateOnly = false
    let kind: PlaybookSectionKind = 'block'
    let priority = 0
    const bodyLines: string[] = []
    for (const ln of lines.slice(1)) {
      const trigMatch = /<!--\s*triggers:\s*([\s\S]*?)-->/i.exec(ln)
      if (trigMatch) {
        triggers = trigMatch[1]
          .split(',')
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean)
        continue
      }
      const scopeMatch = /<!--\s*scope:\s*(all|template)\s*-->/i.exec(ln)
      if (scopeMatch) {
        templateOnly = scopeMatch[1].toLowerCase() === 'template'
        continue
      }
      const kindMatch = /<!--\s*kind:\s*(block|recipe)\s*-->/i.exec(ln)
      if (kindMatch) {
        kind = kindMatch[1].toLowerCase() === 'recipe' ? 'recipe' : 'block'
        continue
      }
      const prioMatch = /<!--\s*priority:\s*(-?\d+)\s*-->/i.exec(ln)
      if (prioMatch) {
        priority = Number(prioMatch[1]) || 0
        continue
      }
      bodyLines.push(ln)
    }
    const body = bodyLines.join('\n').trim()
    if (triggers.length > 0 && body) {
      parsed.push({ heading, triggers, templateOnly, body })
      metaByHeading.set(heading, {
        kind,
        priority,
        order: order++,
        compiledTriggers: triggers.map(compilePlaybookTrigger),
      })
    }
  }
  return { sections: parsed, metaByHeading }
}

function loadEffectPlaybookSections(): ParsedPlaybookSection[] {
  try {
    const mdPath = path.join(process.cwd(), 'docs', 'preset_effect_couplings_and_recipes.md')
    if (!fs.existsSync(mdPath)) return []
    const stat = fs.statSync(mdPath)
    if (stat.mtimeMs === cachedPlaybookMtimeMs) {
      return cachedPlaybookSections
    }
    const raw = fs.readFileSync(mdPath, 'utf8')
    const { sections, metaByHeading } = parsePlaybookMarkdown(raw)
    cachedPlaybookMtimeMs = stat.mtimeMs
    cachedPlaybookSections = sections
    cachedPlaybookMetaByHeading = metaByHeading
    return sections
  } catch {
    return []
  }
}

// [hx-local-diet-critic-v6-0a-s2]
export interface PlaybookSelectionOptions {
  maxBlockSections?: number
  maxRecipeSections?: number
  playbookMarkdownOverride?: string
  lockStructure?: boolean
  maxTotalChars?: number
  lockedModelIds?: string[]
}

function redactForeignModelsForLockedPlaybook(body: string, lockedModelIds?: string[]): string {
  if (!lockedModelIds || lockedModelIds.length === 0) return body
  const allowed = new Set(lockedModelIds.map((m) => m.trim().toLowerCase()).filter(Boolean))
  return body.replace(
    /`?(?:Agoura|HD2|HX2)_(?:Amp|Preamp|CabMicIr_|ImpulseResponse)[A-Za-z0-9_]+`?/g,
    (match) => {
      const bare = match.replace(/`/g, '')
      if (allowed.has(bare.toLowerCase())) return match
      return '[locked preset model]'
    }
  )
}

/**
 * Selectively loads and specificity-ranks matching `##` sections from
 * `docs/preset_effect_couplings_and_recipes.md` using word-bounded triggers and independent
 * `block` (default 3) + `recipe` (default 2) budgets so deep effect/recipe guides are never
 * starved by broad keywords while keeping token overhead at zero on unrelated prompts.
 */
export function selectRelevantPlaybookGuidance(
  userText: string,
  hasActiveTemplate = false,
  opts?: PlaybookSelectionOptions
): string {
  if (!userText || !userText.trim()) return ''
  const clean = stripPresetContext(userText).toLowerCase()
  if (!clean) return ''

  let sections: ParsedPlaybookSection[]
  let metaByHeading: Map<string, CompiledPlaybookMeta>
  if (typeof opts?.playbookMarkdownOverride === 'string') {
    const parsedOverride = parsePlaybookMarkdown(opts.playbookMarkdownOverride)
    sections = parsedOverride.sections
    metaByHeading = parsedOverride.metaByHeading
  } else {
    sections = loadEffectPlaybookSections()
    metaByHeading = cachedPlaybookMetaByHeading
  }
  if (sections.length === 0) return ''

  const maxBlockSections = Math.max(0, opts?.maxBlockSections ?? 3)
  const maxRecipeSections = Math.max(0, opts?.maxRecipeSections ?? 2)

  const scoredMatches: Array<{
    section: ParsedPlaybookSection
    kind: PlaybookSectionKind
    score: number
    order: number
  }> = []

  for (let idx = 0; idx < sections.length; idx++) {
    const sec = sections[idx]
    if (sec.templateOnly && !hasActiveTemplate) continue
    const meta = metaByHeading.get(sec.heading)
    const compiled = meta?.compiledTriggers ?? sec.triggers.map(compilePlaybookTrigger)
    const hits = compiled.filter((ct) => ct.regex.test(clean))
    if (hits.length === 0) continue

    const bestHitScore = Math.max(...hits.map((h) => h.score))
    const extraNonGenericHits = Math.max(0, hits.filter((h) => !h.isGeneric).length - 1)
    const templateBonus = sec.templateOnly && hasActiveTemplate ? 10 : 0
    const totalScore =
      bestHitScore +
      Math.min(18, extraNonGenericHits * 6) +
      templateBonus +
      (meta?.priority ?? 0)

    scoredMatches.push({
      section: sec,
      kind: meta?.kind ?? 'block',
      score: totalScore,
      order: meta?.order ?? idx,
    })
  }

  if (scoredMatches.length === 0) return ''

  scoredMatches.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.order - b.order))

  const chosenBlocks = scoredMatches.filter((m) => m.kind === 'block').slice(0, maxBlockSections)
  const chosenRecipes = scoredMatches.filter((m) => m.kind === 'recipe').slice(0, maxRecipeSections)
  const combined = [...chosenBlocks, ...chosenRecipes].sort((a, b) =>
    b.score !== a.score ? b.score - a.score : a.order - b.order
  )
  if (combined.length === 0) return ''

  const lockModeBanner = opts?.lockStructure
    ? '[LOCKED MODE PLAYBOOK FILTER: Structure and models are LOCKED. Use ONLY EQ, gain, reverb, and delay voicing principles below—do NOT swap models or copy unlisted amp/cab IDs.]\n'
    : ''
  const renderedSections = combined.map((m) => {
    const bodyText = opts?.lockStructure
      ? redactForeignModelsForLockedPlaybook(m.section.body, opts.lockedModelIds)
      : m.section.body
    return `### ${m.section.heading}\n${bodyText}`
  })
  let assembled = `\n\n## Relevant Effect Playbook & Template Coupling Rules\n${lockModeBanner}${renderedSections.join('\n\n')}`
  if (
    typeof opts?.maxTotalChars === 'number' &&
    opts.maxTotalChars > 200 &&
    assembled.length > opts.maxTotalChars
  ) {
    const cut = assembled.slice(0, opts.maxTotalChars)
    const lastNl = cut.lastIndexOf('\n')
    assembled = `${(lastNl > opts.maxTotalChars * 0.65 ? cut.slice(0, lastNl) : cut).trimEnd()}\n... (truncated for local context budget)`
  }
  return assembled
}
