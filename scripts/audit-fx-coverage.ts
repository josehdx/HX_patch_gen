// [hx-fx-coverage-audit-v5-7i-s2]
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import * as catalogMod from '../lib/server/helix-catalog'
import * as aiToolsMod from '../lib/server/ai-tools'

type ParamDef = {
  valueType?: string
  min?: unknown
  max?: unknown
  observedMin?: unknown
  observedMax?: unknown
  options?: unknown[]
  note?: string
  label?: string
  unit?: string
}

type CatalogModelEntry = {
  model: string
  category?: string
  type?: string
  basedOn?: string
  displayName?: string
  name?: string
  verified?: boolean
  params?: Record<string, ParamDef>
}

// Universal self-explanatory FX parameters that rarely require model-specific hints
const STANDARD_FX_PARAMS = new Set([
  'Mix', 'Level', 'Output', 'Gain', 'Drive', 'Tone', 'Bass', 'Mid', 'Treble',
  'Time', 'TimeA', 'TimeB', 'LTime', 'RTime', 'Feedback', 'FeedbackA', 'FeedbackB', 'LFeedback', 'RFeedback',
  'Decay', 'Predelay', 'PreDelay', 'LowCut', 'HighCut', 'Low Cut', 'High Cut',
  'Rate', 'Speed', 'Depth', 'Spread', 'Headroom', 'Scale', 'Trails', 'Bypass',
  'TempoSync1', 'SyncSelect1', 'TempoSync2', 'SyncSelect2', 'NoteSync',
  'Threshold', 'Ratio', 'Attack', 'Release', 'Knee', 'PeakReduction', 'Sensitivity',
  'Pedal', 'Position', 'Fc', 'Freq', 'Frequency', 'Q', 'Width', 'Balance', 'Pan',
  'ModMix', 'ModSpeed', 'ModDepth', 'DryThru', 'Volume', 'Min', 'Max', 'Filter',
])

const NON_FX_CATEGORIES = new Set(['amp', 'preamp', 'cab', 'routing'])

function isStandardFxParam(pName: string): boolean {
  if (STANDARD_FX_PARAMS.has(pName)) return true
  if (/^\d+(?:[p_.]\d+)?\s*(?:Hz|kHz)$/i.test(pName)) return true
  if (/^(?:Low|Lo|Mid|Hi|High)(?:Mid)?(?:Freq|Gain|Q|ShelfFreq|ShelfGain|Cut)$/i.test(pName)) return true
  return false
}

function getFlag(args: string[], flag: string): boolean {
  return args.includes(flag)
}

function getArgVal(args: string[], flag: string, fallback = ''): string {
  const idx = args.indexOf(flag)
  if (idx >= 0 && idx + 1 < args.length) return args[idx + 1]
  return fallback
}

function walkJsonFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name === '.next' || ent.name === '.git') continue
    const full = path.join(dir, ent.name)
    if (ent.isDirectory()) walkJsonFiles(full, out)
    else if (ent.name.endsWith('.json')) out.push(full)
  }
  return out
}

function discoverAllCatalogModels(repoRoot: string): Map<string, CatalogModelEntry> {
  const catAny = catalogMod as Record<string, any>
  const map = new Map<string, CatalogModelEntry>()

  const addEntry = (raw: CatalogModelEntry | null | undefined) => {
    if (!raw || typeof raw.model !== 'string' || !raw.model.trim()) return
    const live = (typeof catAny.getModel === 'function' ? catAny.getModel(raw.model) : null) ?? raw
    if (live && typeof live.model === 'string') {
      map.set(live.model, live as CatalogModelEntry)
    }
  }

  for (const fnName of ['getAllModels', 'getVerifiedModels', 'listAllModels']) {
    if (typeof catAny[fnName] === 'function') {
      try {
        const res = catAny[fnName]()
        if (Array.isArray(res)) res.forEach(addEntry)
      } catch {}
    }
  }

  const allCats = [
    'amp', 'preamp', 'cab', 'distortion', 'dynamics', 'eq', 'modulation',
    'delay', 'reverb', 'pitch', 'filter', 'wah', 'volume', 'synth',
    'send_return', 'looper', 'routing',
  ]
  for (const fnName of ['listModels', 'listHelixModels']) {
    if (typeof catAny[fnName] === 'function') {
      try {
        const resAll = catAny[fnName]()
        if (Array.isArray(resAll)) resAll.forEach(addEntry)
      } catch {}
      for (const c of allCats) {
        try {
          const res = catAny[fnName](c)
          if (Array.isArray(res)) res.forEach(addEntry)
        } catch {}
      }
    }
  }

  if (typeof catAny.getModel === 'function') {
    for (const dirRel of ['data', 'lib']) {
      for (const jf of walkJsonFiles(path.join(repoRoot, dirRel))) {
        try {
          const raw = fs.readFileSync(jf, 'utf8')
          const ids = raw.match(/\b(?:Agoura|HD2|HX2|L6SPB|VIC|C63|P35)_[A-Za-z0-9_]+\b/g) ?? []
          for (const id of ids) {
            if (!map.has(id)) {
              const m = catAny.getModel(id)
              if (m) addEntry(m)
            }
          }
        } catch {}
      }
    }
  }

  return map
}

function validateFxSchema(
  m: CatalogModelEntry,
  buildCompact?: (model: CatalogModelEntry) => Record<string, any>
): { errors: string[]; warnings: string[]; compact: Record<string, any>; paramStats: { float: number; integer: number; boolean: number; other: number } } {
  const errors: string[] = []
  const warnings: string[] = []
  const paramStats = { float: 0, integer: 0, boolean: 0, other: 0 }
  const params = m.params

  if (!params || typeof params !== 'object') {
    errors.push('missing params object')
    return { errors, warnings, compact: {}, paramStats }
  }

  const paramNames = Object.keys(params)
  if (paramNames.length === 0) {
    errors.push('zero parameters defined')
  }

  for (const pName of paramNames) {
    const d = params[pName]
    if (!d || typeof d !== 'object') {
      errors.push(`${pName}: param definition is not an object`)
      continue
    }
    if (!d.valueType || typeof d.valueType !== 'string') {
      errors.push(`${pName}: missing valueType`)
      continue
    }
    if (d.valueType === 'float') paramStats.float++
    else if (d.valueType === 'integer') paramStats.integer++
    else if (d.valueType === 'boolean') paramStats.boolean++
    else paramStats.other++

    if (d.valueType === 'float' || d.valueType === 'integer') {
      const lo = typeof d.min === 'number' ? d.min : typeof d.observedMin === 'number' ? d.observedMin : undefined
      const hi = typeof d.max === 'number' ? d.max : typeof d.observedMax === 'number' ? d.observedMax : undefined
      if (lo !== undefined && hi !== undefined && (!Number.isFinite(lo) || !Number.isFinite(hi) || lo > hi)) {
        errors.push(`${pName}: invalid numeric bounds (${lo}..${hi})`)
      } else if (lo === undefined && hi === undefined && !Array.isArray(d.options)) {
        warnings.push(`${pName}: missing numeric bounds`)
      }
    }
  }

  let compact: Record<string, any> = {}
  if (typeof buildCompact === 'function') {
    try {
      compact = buildCompact(m) ?? {}
    } catch (err) {
      errors.push(`buildCompactLocalParams threw: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  return { errors, warnings, compact, paramStats }
}

function main() {
  const args = process.argv.slice(2)
  const quiet = getFlag(args, '--quiet')
  const noDesktop = getFlag(args, '--no-desktop')
  const failOnSchemaErrors = getFlag(args, '--fail-on-schema-errors')
  const skipLine6Originals = getFlag(args, '--skip-line6-originals')
  const categoryFilter = getArgVal(args, '--category', '').trim().toLowerCase()
  const minAvgRaw = Number(getArgVal(args, '--fail-under', '0'))
  const minAvg = Number.isFinite(minAvgRaw) && minAvgRaw > 0 ? minAvgRaw : 0
  const jsonOut = getArgVal(args, '--json-out', '')
  const outDirOverride = getArgVal(args, '--out-dir', '')

  const repoRoot = process.cwd()
  const readText = (rel: string) => {
    const p = path.join(repoRoot, rel)
    return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''
  }

  // [hx-decompose-v5-9i-s2]
  // [hx-decompose-v5-9j-s3]
  const aiToolsText =
    readText('lib/server/ai-tools.ts') +
    '\n' +
    readText('lib/server/provider-chat-runners.ts') +
    '\n' +
    readText('lib/server/flow-readiness-guards.ts') +
    '\n' +
    readText('lib/server/split-wdw-compilers.ts') +
    '\n' +
    readText('lib/server/template-modifier.ts')
  const linterText = readText('lib/server/sonic-linter.ts')
  const playbookText = readText('docs/preset_effect_couplings_and_recipes.md')
  const e2eText = readText('scripts/verify-helix-e2e.ts')
  const suiteText = readText('scripts/run-rock-suite.mjs')
  const docsHspBlob = (() => {
    const docsDir = path.join(repoRoot, 'docs')
    if (!fs.existsSync(docsDir)) return ''
    return fs
      .readdirSync(docsDir)
      .filter((f) => f.endsWith('.hsp'))
      .map((f) => fs.readFileSync(path.join(docsDir, f), 'utf8'))
      .join('\n')
  })()

  const catAny = catalogMod as Record<string, any>
  const aiAny = aiToolsMod as Record<string, any>
  const buildCompact = aiAny.buildCompactLocalParams as ((m: CatalogModelEntry) => Record<string, any>) | undefined
  const isStereoFx = catAny.isStereoEffectModel as ((id: string) => boolean) | undefined

  const allModels = discoverAllCatalogModels(repoRoot)
  const verifiedModels = [...allModels.values()].filter(
    (m) => m.verified !== false && m.params && Object.keys(m.params).length > 0
  )

  const verifiedAmpsCount = verifiedModels.filter(
    (m) => (m.category === 'amp' || /^(?:Agoura|HD2|HX2)_Amp/i.test(m.model)) && !/Preamp/i.test(m.model)
  ).length
  const verifiedPreampsCount = verifiedModels.filter(
    (m) => m.category === 'preamp' || (/Preamp/i.test(m.model) && !/Cab/i.test(m.model))
  ).length
  const verifiedCabsCount = verifiedModels.filter((m) => m.category === 'cab').length
  const isInternalHarness = (m: CatalogModelEntry) => /^P35_App.*Harness/i.test(m.model)
  const verifiedHarnessesCount = verifiedModels.filter(isInternalHarness).length
  const verifiedRoutingCount = verifiedModels.filter((m) => m.category === 'routing' && !isInternalHarness(m)).length

  let verifiedFx = verifiedModels.filter((m) => {
    if (isInternalHarness(m)) return false
    const cat = String(m.category ?? 'unknown').toLowerCase()
    if (NON_FX_CATEGORIES.has(cat)) return false
    if (/^(?:Agoura|HD2|HX2)_(?:Amp|Preamp)/i.test(m.model)) return false
    return true
  })

  const isLine6OriginalFx = (m: CatalogModelEntry) => /line\s*6\s+original/i.test(m.basedOn ?? '')
  const skippedLine6Originals = skipLine6Originals ? verifiedFx.filter(isLine6OriginalFx).length : 0
  if (skipLine6Originals) {
    verifiedFx = verifiedFx.filter((m) => !isLine6OriginalFx(m))
  }

  if (categoryFilter) {
    verifiedFx = verifiedFx.filter((m) => String(m.category ?? '').toLowerCase() === categoryFilter)
  }

  let totalParamsAudited = 0
  let totalSchemaErrors = 0
  let totalSchemaWarnings = 0
  const unhintedParamCounts = new Map<string, number>()

  const rows = verifiedFx
    .sort((a, b) => a.model.localeCompare(b.model))
    .map((m) => {
      const cat = String(m.category ?? 'unknown').toLowerCase()
      const paramNames = Object.keys(m.params ?? {})
      totalParamsAudited += paramNames.length

      const { errors: schemaErrors, warnings: schemaWarnings, compact, paramStats } = validateFxSchema(m, buildCompact)
      totalSchemaErrors += schemaErrors.length
      totalSchemaWarnings += schemaWarnings.length

      const validParams = paramNames.filter((k) => {
        const d = m.params?.[k]
        return Boolean(
          d &&
            d.valueType &&
            (d.min !== undefined ||
              d.observedMin !== undefined ||
              d.valueType === 'boolean' ||
              Array.isArray(d.options))
        )
      })
      const schemaScore =
        (schemaErrors.length === 0 ? 10 : 0) +
        (paramNames.length > 0 ? Math.round((10 * validParams.length) / paramNames.length) : 0) +
        (m.basedOn || m.displayName || m.name ? 5 : 0)

      const stereoTag = Boolean(isStereoFx?.(m.model)) || /Stereo$/i.test(m.model)
      const monoTag = /Mono$/i.test(m.model)
      const hasValidSyncPairing =
        !('TempoSync1' in (m.params ?? {})) ||
        'SyncSelect1' in (m.params ?? {}) ||
        paramNames.some((p) => /SyncSelect|NoteSync/i.test(p))
      const channelMetaScore = (cat !== 'unknown' ? 10 : 0) + (stereoTag || monoTag ? 5 : 3) + (hasValidSyncPairing ? 5 : 2)

      const specialParams = paramNames.filter((p) => !isStandardFxParam(p))
      const documentedSpecial = specialParams.filter(
        (p) =>
          Boolean(m.params?.[p]?.note?.trim()) ||
          Boolean(compact[p]?.hint?.trim()) ||
          Array.isArray(m.params?.[p]?.options)
      )
      const missingSpecial = specialParams.filter((p) => !documentedSpecial.includes(p))
      for (const mp of missingSpecial) {
        unhintedParamCounts.set(mp, (unhintedParamCounts.get(mp) ?? 0) + 1)
      }
      const specialScore =
        specialParams.length === 0
          ? 25
          : Math.round((25 * documentedSpecial.length) / specialParams.length)

      const stem = m.model
        .replace(/^(?:Agoura|HD2|HX2|L6SPB|VIC)_(?:Dist|Delay|Reverb|Chorus|Flanger|Phaser|Tremolo|Vibrato|Rotary|Compressor|Gate|EQ|Filter|Wah|Pitch|Synth|VolPan|Dyn)?/i, '')
        .replace(/(?:Mono|Stereo)$/i, '')
      const stemEsc = stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const stemRe =
        stem.length >= 4
          ? new RegExp(`\\b(?:${m.model}|${stemEsc})\\b`, 'i')
          : new RegExp(`\\b${m.model}\\b`, 'i')
      const inAiTools = stemRe.test(aiToolsText)
      const inLinter = stemRe.test(linterText)
      const guardScore =
        specialParams.length === 0 ? 15 : 7 + (inAiTools ? 4 : 0) + (inLinter ? 4 : 0)

      const inPlaybook = stemRe.test(playbookText) || stemRe.test(aiToolsText.slice(0, 120_000))
      const inE2e = stemRe.test(e2eText)
      const inBenchOrRef = stemRe.test(suiteText) || stemRe.test(docsHspBlob)
      const docsTestScore = (inPlaybook ? 5 : 0) + (inE2e ? 5 : 0) + (inBenchOrRef ? 5 : 0)

      const total = schemaScore + channelMetaScore + specialScore + guardScore + docsTestScore
      const gaps: string[] = []
      if (schemaErrors.length > 0) gaps.push(`SCHEMA_ERR(${schemaErrors.length}): ${schemaErrors[0]}`)
      if (missingSpecial.length > 0) {
        gaps.push(
          `unhinted: ${missingSpecial.slice(0, 5).join(', ')}${missingSpecial.length > 5 ? ` (+${missingSpecial.length - 5})` : ''}`
        )
      }
      if (specialParams.length > 0 && !inAiTools) gaps.push('no Stage4 guard')
      if (!inPlaybook) gaps.push('no playbook')
      if (!inE2e) gaps.push('no E2E')

      return {
        model: m.model,
        category: cat,
        channel: stereoTag ? 'Stereo' : monoTag ? 'Mono' : 'Other',
        basedOn: m.basedOn || m.displayName || m.name || '',
        paramCount: paramNames.length,
        paramStats,
        specialCount: specialParams.length,
        specialDocumented: documentedSpecial.length,
        schemaErrors,
        schemaWarningsCount: schemaWarnings.length,
        scores: { total, schemaScore, channelMetaScore, specialScore, guardScore, docsTestScore },
        inAiTools,
        inLinter,
        inPlaybook,
        inE2e,
        inBenchOrRef,
        missingSpecial,
        gaps,
      }
    })

  const avg = rows.length ? Number((rows.reduce((s, r) => s + r.scores.total, 0) / rows.length).toFixed(1)) : 0
  const byScoreAsc = [...rows].sort((a, b) => a.scores.total - b.scores.total || b.missingSpecial.length - a.missingSpecial.length)
  const b90 = rows.filter((r) => r.scores.total >= 90).length
  const b75 = rows.filter((r) => r.scores.total >= 75 && r.scores.total < 90).length
  const b60 = rows.filter((r) => r.scores.total >= 60 && r.scores.total < 75).length
  const bLow = rows.filter((r) => r.scores.total < 60).length
  const completeFxControlsCount = rows.filter((r) => r.missingSpecial.length === 0).length

  const catNames = [...new Set(rows.map((r) => r.category))].sort()
  const categoryBreakdown: Record<
    string,
    { count: number; totalParams: number; avgPct: number; schemaErrors: number; completeControls: number }
  > = {}
  for (const c of catNames) {
    const sub = rows.filter((r) => r.category === c)
    categoryBreakdown[c] = {
      count: sub.length,
      totalParams: sub.reduce((s, r) => s + r.paramCount, 0),
      avgPct: sub.length ? Number((sub.reduce((s, r) => s + r.scores.total, 0) / sub.length).toFixed(1)) : 0,
      schemaErrors: sub.reduce((s, r) => s + r.schemaErrors.length, 0),
      completeControls: sub.filter((r) => r.missingSpecial.length === 0).length,
    }
  }

  const topUnhintedParams = [...unhintedParamCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 30)
    .map(([param, count]) => ({ param, count }))

  const hwFxMap = new Map<string, { hardware: string; category: string; models: string[]; missingParams: Set<string> }>()
  for (const r of byScoreAsc) {
    if (r.missingSpecial.length === 0) continue
    const hw = (r.basedOn || r.model.replace(/(?:Mono|Stereo)$/i, '')).trim()
    const key = `${r.category}::${hw}`
    const g = hwFxMap.get(key) ?? { hardware: hw, category: r.category, models: [], missingParams: new Set<string>() }
    g.models.push(r.model)
    r.missingSpecial.forEach((p) => g.missingParams.add(p))
    hwFxMap.set(key, g)
  }
  const hardwareGapGroups = [...hwFxMap.values()]
    .map((g) => ({
      hardware: g.hardware,
      category: g.category,
      modelCount: g.models.length,
      models: g.models,
      missingParams: [...g.missingParams].sort(),
    }))
    .sort((a, b) => b.missingParams.length - a.missingParams.length || b.modelCount - a.modelCount || a.hardware.localeCompare(b.hardware))

  const payload = {
    timestamp: new Date().toISOString(),
    categoryFilter: categoryFilter || 'all',
    skipLine6Originals,
    skippedLine6Originals,
    catalogAccounting: {
      totalCatalogVerifiedModels: verifiedModels.length,
      verifiedAmps: verifiedAmpsCount,
      verifiedPreamps: verifiedPreampsCount,
      verifiedCabs: verifiedCabsCount,
      verifiedRouting: verifiedRoutingCount,
      verifiedHarnesses: verifiedHarnessesCount,
      verifiedFx: rows.length,
    },
    totalVerifiedFx: rows.length,
    totalParamsAudited,
    schemaErrors: totalSchemaErrors,
    schemaWarnings: totalSchemaWarnings,
    completeFxControlsCount,
    avgCoveragePct: avg,
    buckets: { b90, b75, b60, bLow },
    categoryBreakdown,
    topUnhintedParams,
    hardwareGapGroups,
    fx: byScoreAsc,
  }

  const mdLines = [
    `# HX_patch_gen FX & Parameter Coverage Audit (${rows.length} Verified FX Blocks, ${totalParamsAudited} Params — Avg ${avg}%)`,
    '',
    `- **Catalog Accounting:** ${verifiedModels.length} Total Verified Models = ${verifiedAmpsCount} Amps + ${verifiedPreampsCount} Preamps + ${verifiedCabsCount} Cabs + ${verifiedRoutingCount} Routing + ${verifiedHarnessesCount} Internal DSP Harnesses + **${rows.length} Real FX**${skipLine6Originals ? ` (${skippedLine6Originals} Line 6 Originals skipped)` : ''}`,
    `- **Deduplicated FX Hardware Gap Groups:** ${hardwareGapGroups.length}`,
    `- **Parameters Audited:** ${totalParamsAudited} | **Schema Errors:** ${totalSchemaErrors} | **Schema Warnings:** ${totalSchemaWarnings} | **Complete Special-Control Docs:** ${completeFxControlsCount}/${rows.length}`,
    `- **Buckets:** 90–100%=${b90} | 75–89%=${b75} | 60–74%=${b60} | <60%=${bLow}`,
    '',
    '## Category Rollup',
    '',
    '| Category | Blocks | Params | Avg % | Schema Errors | Complete Controls |',
    '|---|---:|---:|---:|---:|---:|',
    ...catNames.map((c) => {
      const b = categoryBreakdown[c]
      return `| ${c} | ${b.count} | ${b.totalParams} | ${b.avgPct}% | ${b.schemaErrors} | ${b.completeControls}/${b.count} |`
    }),
    '',
    '## Top Unhinted Non-Standard FX Parameters',
    '',
    '| Parameter | FX Blocks |',
    '|---|---:|',
    ...topUnhintedParams.map((p) => `| \`${p.param}\` | ${p.count} |`),
    '',
    '## Per-Block FX Coverage (Sorted Lowest First)',
    '',
    '| % | Model ID | Category | Ch | Params | Special | Schema | Meta | Special | Guard | Docs/Test | Main Gaps |',
    '|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|',
    ...byScoreAsc.map(
      (r) =>
        `| ${r.scores.total}% | \`${r.model}\` | ${r.category} | ${r.channel} | ${r.paramCount} | ${r.specialDocumented}/${r.specialCount} | ${r.scores.schemaScore}/25 | ${r.scores.channelMetaScore}/20 | ${r.scores.specialScore}/25 | ${r.scores.guardScore}/15 | ${r.scores.docsTestScore}/15 | ${r.gaps.join('; ') || '—'} |`
    ),
  ]

  const tsStamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)
  const logsAuditDir = path.join(repoRoot, 'logs', 'audit')
  fs.mkdirSync(logsAuditDir, { recursive: true })
  const latestMd = path.join(logsAuditDir, 'fx_coverage_latest.md')
  const latestJson = path.join(logsAuditDir, 'fx_coverage_latest.json')
  fs.writeFileSync(latestMd, mdLines.join('\n') + '\n', 'utf8')
  fs.writeFileSync(latestJson, JSON.stringify(payload, null, 2) + '\n', 'utf8')

  if (jsonOut) {
    fs.mkdirSync(path.dirname(path.resolve(jsonOut)), { recursive: true })
    fs.writeFileSync(path.resolve(jsonOut), JSON.stringify(payload, null, 2) + '\n', 'utf8')
  }

  let deskMd = ''
  let deskJson = ''
  if (!noDesktop) {
    const outDir = outDirOverride || process.env.HX_DESKTOP || path.join(os.homedir(), 'Desktop')
    if (fs.existsSync(outDir)) {
      deskMd = path.join(outDir, `hx_fx_coverage_audit_${tsStamp}.md`)
      deskJson = path.join(outDir, `hx_fx_coverage_audit_${tsStamp}.json`)
      fs.writeFileSync(deskMd, mdLines.join('\n') + '\n', 'utf8')
      fs.writeFileSync(deskJson, JSON.stringify(payload, null, 2) + '\n', 'utf8')
    }
  }

  if (!quiet) {
    console.log('============================================================')
    console.log(` HX_patch_gen FX & Parameter Coverage Audit — ${rows.length} FX Blocks (${totalParamsAudited} Params) | Avg: ${avg}%`)
    console.log(` Accounting: ${verifiedModels.length} verified = ${verifiedAmpsCount} Amps + ${verifiedPreampsCount} Preamps + ${verifiedCabsCount} Cabs + ${verifiedRoutingCount} Routing + ${verifiedHarnessesCount} Harnesses + ${rows.length} FX`)
    console.log(` Integrity : Schema Errors=${totalSchemaErrors} | Schema Warnings=${totalSchemaWarnings} | Complete Special Controls=${completeFxControlsCount}/${rows.length}`)
    console.log(` Buckets   : 90-100%=${b90} | 75-89%=${b75} | 60-74%=${b60} | <60%=${bLow}`)
    console.log('============================================================')
    console.log('\nBy FX Category:')
    for (const c of catNames) {
      const b = categoryBreakdown[c]
      console.log(
        `  ${c.padEnd(14)} | blocks=${String(b.count).padStart(3)} | params=${String(b.totalParams).padStart(4)} | avg=${String(b.avgPct).padStart(5)}% | errs=${b.schemaErrors} | complete=${b.completeControls}/${b.count}`
      )
    }
    console.log('\nLowest 20 FX Blocks:')
    for (const r of byScoreAsc.slice(0, 20)) {
      console.log(
        `  ${String(r.scores.total).padStart(3)}% | ${r.model.padEnd(36)} | ${r.category.padEnd(11)} | sp:${r.specialDocumented}/${r.specialCount} | ${r.gaps.join('; ') || 'none'}`
      )
    }
    console.log(`\n[SAVED] Repo latest : ${latestMd}`)
    if (deskMd) {
      console.log(`[SAVED] Desktop MD  : ${deskMd}`)
      console.log(`[SAVED] Desktop JSON: ${deskJson}`)
    }
  }

  let exitCode = 0
  if (failOnSchemaErrors && totalSchemaErrors > 0) {
    console.error(`[FAIL] FX audit found ${totalSchemaErrors} parameter schema error(s):`)
    for (const r of rows.filter((x) => x.schemaErrors.length > 0).slice(0, 10)) {
      console.error(`  - ${r.model}: ${r.schemaErrors.join('; ')}`)
    }
    exitCode = 1
  }
  if (minAvg > 0 && avg < minAvg) {
    console.error(`[FAIL] FX average coverage ${avg}% is below --fail-under ${minAvg}%.`)
    exitCode = 1
  }
  process.exit(exitCode)
}

main()
