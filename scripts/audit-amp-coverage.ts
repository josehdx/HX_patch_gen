// [hx-amp-coverage-audit-v5-7i-s1]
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

const STANDARD_AMP_PARAMS = new Set([
  'Drive', 'Gain', 'Bass', 'Mid', 'Middle', 'Treble', 'Presence',
  'ChVol', 'Level', 'Master', 'MasterVol', 'Sag', 'Hum', 'Ripple',
  'Bias', 'BiasX', 'Hype', 'ZPrePost', 'Volume', 'Cut', 'Tone', 'Output',
])

// Hidden internal Agoura amp-to-cab impedance coupling coefficients (not user-facing amp switches)
const INTERNAL_AGOURA_COUPLING_PARAMS = new Set([
  'AmpCabPeakFc', 'AmpCabPeakG', 'AmpCabPeakQ',
  'AmpCabPeak2Fc', 'AmpCabPeak2G', 'AmpCabPeak2Q',
  'AmpCabShelfF', 'AmpCabShelfG',
  'AmpCabZFir', 'AmpCabZFIR', 'AmpCabZIir', 'AmpCabZUpdate',
  'CabIdx', 'XPrePost',
])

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

function validateModelSchema(
  m: CatalogModelEntry,
  buildCompact?: (model: CatalogModelEntry) => Record<string, any>
): { errors: string[]; warnings: string[]; compact: Record<string, any> } {
  const errors: string[] = []
  const warnings: string[] = []
  const params = m.params

  if (!params || typeof params !== 'object') {
    errors.push('missing params object')
    return { errors, warnings, compact: {} }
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

  return { errors, warnings, compact }
}

function main() {
  const args = process.argv.slice(2)
  const quiet = getFlag(args, '--quiet')
  const noDesktop = getFlag(args, '--no-desktop')
  const includePreamps = getFlag(args, '--include-preamps')
  const skipLine6Originals = getFlag(args, '--skip-line6-originals')
  const failOnSchemaErrors = getFlag(args, '--fail-on-schema-errors')
  const smokeEncode = getFlag(args, '--smoke-encode')
  const minAvgRaw = Number(getArgVal(args, '--fail-under', '0'))
  const minAvg = Number.isFinite(minAvgRaw) && minAvgRaw > 0 ? minAvgRaw : 0
  const jsonOut = getArgVal(args, '--json-out', '')
  const outDirOverride = getArgVal(args, '--out-dir', '')

  const repoRoot = process.cwd()
  const readText = (rel: string) => {
    const p = path.join(repoRoot, rel)
    return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''
  }

  const oemAmpGuardsText = readText('lib/server/oem-amp-guards.ts')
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
    readText('lib/server/template-modifier.ts') +
    '\n' +
    oemAmpGuardsText
  const linterText = readText('lib/server/sonic-linter.ts') + '\n' + oemAmpGuardsText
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
  const classifyAmp = catAny.classifyAmpGainTopology as ((id: string, p?: Record<string, unknown>) => string) | undefined
  const isAgoura = catAny.isAgouraAmpModel as ((id: string) => boolean) | undefined
  const isBassAmp = catAny.isBassAmpModel as ((id: string) => boolean) | undefined

  const allModels = discoverAllCatalogModels(repoRoot)
  const verifiedModels = [...allModels.values()].filter(
    (m) => m.verified !== false && m.params && Object.keys(m.params).length > 0
  )

  const verifiedAmps = verifiedModels.filter(
    (m) => (m.category === 'amp' || /^(?:Agoura|HD2|HX2)_Amp/i.test(m.model)) && !/Preamp/i.test(m.model)
  )
  const verifiedPreamps = verifiedModels.filter(
    (m) => m.category === 'preamp' || (/Preamp/i.test(m.model) && !/Cab/i.test(m.model))
  )
  const catalogOnlyAmpStubs = [...allModels.values()]
    .filter(
      (m) =>
        (!m.params || Object.keys(m.params).length === 0 || m.verified === false) &&
        /^(?:Agoura|HD2|HX2)_Amp[A-Za-z0-9]+$/i.test(m.model) &&
        !/^(?:HD2_AmpAgoura|HD2_AmpFlexNet|VIC_AmpFlexNet)$/i.test(m.model)
    )
    .map((m) => m.model)
    .sort()

  const isLine6Original = (m: CatalogModelEntry) =>
    /line\s*6\s+original/i.test(m.basedOn ?? '') || /Line6/i.test(m.model)
  const rawTargets = includePreamps ? [...verifiedAmps, ...verifiedPreamps] : verifiedAmps
  const skippedLine6Originals = skipLine6Originals ? rawTargets.filter(isLine6Original).length : 0
  const targetModels = skipLine6Originals ? rawTargets.filter((m) => !isLine6Original(m)) : rawTargets

  let totalParamsAudited = 0
  let totalSchemaErrors = 0
  let totalSchemaWarnings = 0

  const rows = targetModels
    .sort((a, b) => a.model.localeCompare(b.model))
    .map((m) => {
      const paramNames = Object.keys(m.params ?? {})
      totalParamsAudited += paramNames.length

      const { errors: schemaErrors, warnings: schemaWarnings, compact } = validateModelSchema(m, buildCompact)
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

      const gainClass = typeof classifyAmp === 'function' ? classifyAmp(m.model, {}) : 'unknown'
      const hasMasterOrAgouraOrBass =
        paramNames.some((p) => ['Master', 'MasterVol', 'ODMaster'].includes(p)) ||
        Boolean(isAgoura?.(m.model)) ||
        Boolean(isBassAmp?.(m.model))
      const classScore = (gainClass && gainClass !== 'unknown' ? 10 : 0) + (hasMasterOrAgouraOrBass ? 10 : 7)

      const internalParams = paramNames.filter((p) => INTERNAL_AGOURA_COUPLING_PARAMS.has(p))
      const userSpecialParams = paramNames.filter(
        (p) => !STANDARD_AMP_PARAMS.has(p) && !INTERNAL_AGOURA_COUPLING_PARAMS.has(p)
      )
      const documentedSpecial = userSpecialParams.filter(
        (p) => Boolean(m.params?.[p]?.note?.trim()) || Boolean(compact[p]?.hint?.trim())
      )
      const missingSpecial = userSpecialParams.filter((p) => !documentedSpecial.includes(p))
      const specialScore =
        userSpecialParams.length === 0
          ? 25
          : Math.round((25 * documentedSpecial.length) / userSpecialParams.length)

      const stem = m.model.replace(/^(?:Agoura|HD2|HX2)_(?:Amp|Preamp)/i, '')
      const stemRe = new RegExp(`\\b(?:${m.model}|${stem})\\b`, 'i')
      const inAiTools = stemRe.test(aiToolsText)
      const inLinter = stemRe.test(linterText)
      const guardScore =
        userSpecialParams.length === 0 ? 15 : 7 + (inAiTools ? 4 : 0) + (inLinter ? 4 : 0)

      const inPlaybook = stemRe.test(playbookText) || stemRe.test(aiToolsText.slice(0, 120_000))
      const inE2e = stemRe.test(e2eText)
      const inBenchOrRef = stemRe.test(suiteText) || stemRe.test(docsHspBlob)
      const docsTestScore = (inPlaybook ? 5 : 0) + (inE2e ? 5 : 0) + (inBenchOrRef ? 5 : 0)

      const total = schemaScore + classScore + specialScore + guardScore + docsTestScore
      const gaps: string[] = []
      if (schemaErrors.length > 0) gaps.push(`SCHEMA_ERR(${schemaErrors.length}): ${schemaErrors[0]}`)
      if (missingSpecial.length > 0) {
        gaps.push(
          `unhinted: ${missingSpecial.slice(0, 6).join(', ')}${missingSpecial.length > 6 ? ` (+${missingSpecial.length - 6})` : ''}`
        )
      }
      if (userSpecialParams.length > 0 && !inAiTools) gaps.push('no Stage4 guard')
      if (userSpecialParams.length > 0 && !inLinter) gaps.push('no linter rule')
      if (!inPlaybook) gaps.push('no playbook')
      if (!inE2e) gaps.push('no E2E')

      const isPre = m.category === 'preamp' || /Preamp/i.test(m.model)
      return {
        model: m.model,
        kind: isPre ? 'preamp' : 'amp',
        family: isAgoura?.(m.model) ? 'Agoura' : isBassAmp?.(m.model) ? 'Bass' : 'HX/HD2',
        gainClass,
        basedOn: m.basedOn || m.displayName || m.name || '',
        paramCount: paramNames.length,
        internalCouplingCount: internalParams.length,
        specialCount: userSpecialParams.length,
        specialDocumented: documentedSpecial.length,
        schemaErrors,
        schemaWarningsCount: schemaWarnings.length,
        scores: { total, schemaScore, classScore, specialScore, guardScore, docsTestScore },
        inAiTools,
        inLinter,
        inPlaybook,
        inE2e,
        inBenchOrRef,
        missingSpecial,
        gaps,
      }
    })

  // Optional deterministic encode smoke test across all audited amps
  let smokeChecked = 0
  const smokeFailures: Array<{ model: string; error: string }> = []
  if (smokeEncode && typeof aiAny.applyGenerateHelixPreset === 'function') {
    for (const r of rows) {
      smokeChecked++
      try {
        const res = aiAny.applyGenerateHelixPreset(
          {
            name: `Smoke ${r.model}`,
            tempo: 120,
            topology: 'standard',
            flows: [
              {
                blocks: [
                  { modelId: r.model, type: 'amp', enabled: true },
                  {
                    modelId: r.family === 'Bass' ? 'HD2_CabMicIr_8x10SVTAVWithPan' : 'HD2_CabMicIr_4x12Greenback25WithPan',
                    type: 'cab',
                    enabled: true,
                  },
                ],
              },
            ],
          },
          { lockStructure: false, targetVersion: '1.4.0', latestUserMessage: `Build a tone with ${r.model}` },
          () => {}
        )
        if (!res?.ok) {
          smokeFailures.push({ model: r.model, error: String(res?.error ?? 'encode failed') })
        }
      } catch (err) {
        smokeFailures.push({ model: r.model, error: err instanceof Error ? err.message : String(err) })
      }
    }
  }

  const avg = rows.length ? Number((rows.reduce((s, r) => s + r.scores.total, 0) / rows.length).toFixed(1)) : 0
  const byScoreAsc = [...rows].sort((a, b) => a.scores.total - b.scores.total || b.specialCount - a.specialCount)
  const b90 = rows.filter((r) => r.scores.total >= 90).length
  const b75 = rows.filter((r) => r.scores.total >= 75 && r.scores.total < 90).length
  const b60 = rows.filter((r) => r.scores.total >= 60 && r.scores.total < 75).length
  const bLow = rows.filter((r) => r.scores.total < 60).length
  const completeUserControlsCount = rows.filter((r) => r.missingSpecial.length === 0).length

  const familyBreakdown: Record<string, { count: number; avgPct: number; completeControls: number }> = {}
  for (const fam of ['Agoura', 'HX/HD2', 'Bass']) {
    const subset = rows.filter((r) => r.family === fam)
    familyBreakdown[fam] = {
      count: subset.length,
      avgPct: subset.length ? Number((subset.reduce((s, r) => s + r.scores.total, 0) / subset.length).toFixed(1)) : 0,
      completeControls: subset.filter((r) => r.missingSpecial.length === 0).length,
    }
  }

  const normalizeHardwareName = (basedOn: string, fallbackModel: string) => {
    const cleaned = (basedOn || fallbackModel).replace(/\s*\([^)]*\)\s*$/g, '').trim()
    return cleaned || fallbackModel
  }
  const hwGroupMap = new Map<string, { hardware: string; models: string[]; missingParams: Set<string> }>()
  for (const r of byScoreAsc) {
    if (r.missingSpecial.length === 0) continue
    const hw = normalizeHardwareName(r.basedOn, r.model)
    const g = hwGroupMap.get(hw) ?? { hardware: hw, models: [], missingParams: new Set<string>() }
    g.models.push(r.model)
    r.missingSpecial.forEach((p) => g.missingParams.add(p))
    hwGroupMap.set(hw, g)
  }
  const hardwareGapGroups = [...hwGroupMap.values()]
    .map((g) => ({
      hardware: g.hardware,
      modelCount: g.models.length,
      models: g.models,
      missingParams: [...g.missingParams].sort(),
    }))
    .sort((a, b) => b.modelCount - a.modelCount || b.missingParams.length - a.missingParams.length || a.hardware.localeCompare(b.hardware))

  const payload = {
    timestamp: new Date().toISOString(),
    includePreamps,
    skipLine6Originals,
    skippedLine6Originals,
    totalCatalogVerifiedModels: verifiedModels.length,
    totalVerifiedAmps: verifiedAmps.length,
    totalVerifiedPreamps: verifiedPreamps.length,
    catalogOnlyAmpStubs,
    auditedCount: rows.length,
    totalParamsAudited,
    schemaErrors: totalSchemaErrors,
    schemaWarnings: totalSchemaWarnings,
    completeUserControlsCount,
    avgCoveragePct: avg,
    buckets: { b90, b75, b60, bLow },
    familyBreakdown,
    hardwareGapGroups,
    ...(smokeEncode ? { smokeEncode: { checked: smokeChecked, passed: smokeChecked - smokeFailures.length, failures: smokeFailures } } : {}),
    amps: byScoreAsc,
  }

  const mdLines = [
    `# HX_patch_gen Amp Coverage Audit (${rows.length} Verified ${includePreamps ? 'Amps + Preamps' : 'Amps'} — Avg ${avg}%)`,
    '',
    `- **Scope:** ${verifiedAmps.length} Verified Amps (${familyBreakdown.Agoura.count} Agoura, ${familyBreakdown['HX/HD2'].count} HX/HD2, ${familyBreakdown.Bass.count} Bass) | ${verifiedPreamps.length} Verified Preamps (${includePreamps ? 'included' : 'excluded; pass --include-preamps to include'}) | ${catalogOnlyAmpStubs.length} Catalog-Only Amp Stubs`,
    `- **Parameters Audited:** ${totalParamsAudited} | **Schema Errors:** ${totalSchemaErrors} | **Complete User-Facing Controls:** ${completeUserControlsCount}/${rows.length}`,
    `- **Buckets:** 90–100%=${b90} | 75–89%=${b75} | 60–74%=${b60} | <60%=${bLow}`,
    `- **Note:** Hidden internal Agoura amp-cab resonance coefficients (\`AmpCab*\`, \`CabIdx\`, \`XPrePost\`) are excluded from user-facing special-control penalties and tracked separately.`,
    '',
    `- **Line 6 Originals:** ${skipLine6Originals ? `skipped (${skippedLine6Originals} excluded via --skip-line6-originals)` : 'included (pass --skip-line6-originals to focus on real-world hardware)'} | **Hardware Gap Groups:** ${hardwareGapGroups.length}`,
    '',
    ...(hardwareGapGroups.length > 0
      ? [
          '## Deduplicated Hardware Gap Groups',
          '',
          '| Hardware Platform | Models | Missing User Controls |',
          '|---|---:|---|',
          ...hardwareGapGroups.map(
            (g) => `| ${g.hardware} | ${g.modelCount} | ${g.missingParams.join(', ')} |`
          ),
          '',
        ]
      : []),
    '| % | Model ID | Family | Class | User Special | Internal | Schema | Class | Special | Guard | Docs/Test | Main Gaps |',
    '|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|',
    ...byScoreAsc.map(
      (r) =>
        `| ${r.scores.total}% | \`${r.model}\` | ${r.family} | ${r.gainClass} | ${r.specialDocumented}/${r.specialCount} | ${r.internalCouplingCount} | ${r.scores.schemaScore}/25 | ${r.scores.classScore}/20 | ${r.scores.specialScore}/25 | ${r.scores.guardScore}/15 | ${r.scores.docsTestScore}/15 | ${r.gaps.join('; ') || '—'} |`
    ),
  ]

  const tsStamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)
  const logsAuditDir = path.join(repoRoot, 'logs', 'audit')
  fs.mkdirSync(logsAuditDir, { recursive: true })
  const latestMd = path.join(logsAuditDir, 'amp_coverage_latest.md')
  const latestJson = path.join(logsAuditDir, 'amp_coverage_latest.json')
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
      deskMd = path.join(outDir, `hx_amp_coverage_audit_${tsStamp}.md`)
      deskJson = path.join(outDir, `hx_amp_coverage_audit_${tsStamp}.json`)
      fs.writeFileSync(deskMd, mdLines.join('\n') + '\n', 'utf8')
      fs.writeFileSync(deskJson, JSON.stringify(payload, null, 2) + '\n', 'utf8')
    }
  }

  if (!quiet) {
    console.log('============================================================')
    console.log(` HX_patch_gen Amp Coverage Audit — ${rows.length} Verified ${includePreamps ? 'Amps+Preamps' : 'Amps'} | Avg: ${avg}%`)
    console.log(` Families : Agoura=${familyBreakdown.Agoura.count} (${familyBreakdown.Agoura.avgPct}%) | HX/HD2=${familyBreakdown['HX/HD2'].count} (${familyBreakdown['HX/HD2'].avgPct}%) | Bass=${familyBreakdown.Bass.count} (${familyBreakdown.Bass.avgPct}%)`)
    console.log(` Params   : ${totalParamsAudited} audited | Schema Errors: ${totalSchemaErrors} | Complete User Controls: ${completeUserControlsCount}/${rows.length}`)
    console.log(` Buckets  : 90-100%=${b90} | 75-89%=${b75} | 60-74%=${b60} | <60%=${bLow}`)
    console.log(` Separate : ${verifiedPreamps.length} Verified Preamps | ${catalogOnlyAmpStubs.length} Catalog-Only Amp Stubs`)
    if (smokeEncode) {
      console.log(` SmokeEnc : ${smokeChecked - smokeFailures.length}/${smokeChecked} encoded cleanly`)
    }
    console.log('============================================================')
    console.log('\nLowest 20 Amps (user-facing control & guard gaps):')
    for (const r of byScoreAsc.slice(0, 20)) {
      console.log(
        `  ${String(r.scores.total).padStart(3)}% | ${r.model.padEnd(30)} | ${r.family.padEnd(6)} | sp:${r.specialDocumented}/${r.specialCount} | ${r.gaps.join('; ') || 'none'}`
      )
    }
    console.log('\nTop 10 Highest-Coverage Amps:')
    for (const r of [...rows].sort((a, b) => b.scores.total - a.scores.total || b.specialCount - a.specialCount).slice(0, 10)) {
      console.log(
        `  ${String(r.scores.total).padStart(3)}% | ${r.model.padEnd(30)} | ${r.family.padEnd(6)} | sp:${r.specialDocumented}/${r.specialCount} | ${r.gainClass}`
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
    console.error(`[FAIL] Amp audit found ${totalSchemaErrors} parameter schema error(s).`)
    exitCode = 1
  }
  if (smokeEncode && smokeFailures.length > 0) {
    console.error(`[FAIL] Amp smoke-encode failed for ${smokeFailures.length} model(s):`, smokeFailures.slice(0, 5))
    exitCode = 1
  }
  if (minAvg > 0 && avg < minAvg) {
    console.error(`[FAIL] Amp average coverage ${avg}% is below --fail-under ${minAvg}%.`)
    exitCode = 1
  }
  process.exit(exitCode)
}

main()
