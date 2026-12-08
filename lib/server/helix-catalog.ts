import fs from 'fs'
import path from 'path'

export type HelixModelCategory =
  | 'amp'
  | 'cab'
  | 'distortion'
  | 'delay'
  | 'reverb'
  | 'modulation'
  | 'dynamics'
  | 'eq'
  | 'filter'
  | 'pitch'
  | 'synth'
  | 'wah'
  | 'routing'
  | 'other'

export interface HelixParamSchema {
  valueType: 'float' | 'integer' | 'boolean' | 'string'
  min: number | null
  max: number | null
  observedMin?: number | null
  observedMax?: number | null
  sampleValue?: number | boolean | string
  label?: string
  options?: string[]
  displayMin?: number
  displayMax?: number
  unit?: string
  rawDefault?: number | boolean | string
  note?: string
}

export interface HelixCatalogModel {
  model: string
  displayName?: string
  basedOn?: string
  type: string
  category: HelixModelCategory
  verifiedParams: boolean
  minVersion?: string
  maxSlotsSeen?: number
  occurrences?: number
  harnessParams?: string[]
  params: Record<string, HelixParamSchema>
}

interface RawParamSemanticsEntry {
  label?: string
  options?: string[]
  displayMin?: number
  displayMax?: number
  unit?: string
  rawMin?: number
  rawMax?: number
  rawDefault?: number | boolean | string
  note?: string
  harness?: boolean
}

interface RawParamSemanticsFile {
  schemaVersion?: number
  sourceDesktopAppVersion?: string
  sourceFirmwareVerified?: string
  generatedOn?: string
  modelCount?: number
  models?: Record<
    string,
    {
      name?: string
      basedOn?: string
      params?: Record<string, RawParamSemanticsEntry>
    }
  >
}

interface RawStadiumCatalog {
  availableVersions?: string[]
  defaultVersion?: string
  installedPluginVersion?: string
  stats?: { uniqueModels?: number }
  models: Record<
    string,
    {
      model: string
      displayName?: string
      type: string
      minVersion?: string
      maxSlotsSeen?: number
      occurrences?: number
      harnessParams?: string[]
      params: Record<string, HelixParamSchema>
    }
  >
}

export function compareStadiumVersions(a: string, b: string): number {
  const pa = String(a).split('.').map((n) => parseInt(n, 10) || 0)
  const pb = String(b).split('.').map((n) => parseInt(n, 10) || 0)
  const len = Math.max(pa.length, pb.length)
  for (let i = 0; i < len; i++) {
    const va = pa[i] ?? 0
    const vb = pb[i] ?? 0
    if (va !== vb) return va - vb
  }
  return 0
}

export function isModelAllowedForVersion(
  model: HelixCatalogModel | undefined,
  targetVersion: string
): boolean {
  if (!model) return false
  const minVer = model.minVersion ?? '1.3.3.1'
  return compareStadiumVersions(minVer, targetVersion) <= 0
}

const DATA_DIR = path.join(process.cwd(), 'lib', 'server', 'data')

function mapBinaryBlockToModelId(rawName: string): string {
  if (rawName.startsWith('AmpAgoura') && rawName !== 'AmpAgoura') {
    return `Agoura_Amp${rawName.slice('AmpAgoura'.length)}`
  }
  if (rawName.startsWith('Amp') && !rawName.startsWith('AmpCab') && rawName !== 'AmpAddCab') {
    return `HD2_Amp${rawName.slice('Amp'.length)}`
  }
  if (rawName.startsWith('Preamp')) {
    return `HD2_Preamp${rawName.slice('Preamp'.length)}`
  }
  if (rawName.startsWith('CabMicIr_')) {
    return `HD2_CabMicIr_${rawName.slice('CabMicIr_'.length)}`
  }
  if (rawName.startsWith('EQParametric')) {
    return `HX2_EQParametric${rawName.slice('EQParametric'.length)}`
  }
  if (rawName.startsWith('Dyn')) {
    return `VIC_Dyn${rawName.slice('Dyn'.length)}`
  }
  return rawName
}

function inferCategory(modelId: string, blockType: string): HelixModelCategory {
  const lower = modelId.toLowerCase()
  if (blockType === 'amp' || lower.includes('amp') || lower.includes('preamp')) return 'amp'
  if (blockType === 'cab' || lower.includes('cab') || lower.includes('ir_')) return 'cab'
  if (blockType === 'input' || blockType === 'output' || blockType === 'split' || blockType === 'join' || lower.includes('split') || lower.includes('join') || lower.includes('input') || lower.includes('output') || lower.includes('looper') || lower.includes('send') || lower.includes('return')) return 'routing'
  if (lower.includes('wah')) return 'wah'
  if (lower.includes('dist') || lower.includes('fuzz') || lower.includes('drive') || lower.includes('scream') || lower.includes('rat') || lower.includes('klon') || lower.includes('tube')) return 'distortion'
  if (lower.includes('delay') || lower.includes('echo') || lower.includes('dly')) return 'delay'
  if (lower.includes('reverb') || lower.includes('verb') || lower.includes('hall') || lower.includes('plate') || lower.includes('spring') || lower.includes('room')) return 'reverb'
  if (lower.includes('chorus') || lower.includes('flang') || lower.includes('phas') || lower.includes('trem') || lower.includes('vib') || lower.includes('rotary') || lower.includes('mod')) return 'modulation'
  if (lower.includes('dyn') || lower.includes('comp') || lower.includes('gate') || lower.includes('limit')) return 'dynamics'
  if (lower.includes('eq') || lower.includes('shelf') || lower.includes('graphic') || lower.includes('parametric')) return 'eq'
  if (lower.includes('filter') || lower.includes('tron') || lower.includes('autofilter')) return 'filter'
  if (lower.includes('pitch') || lower.includes('wham') || lower.includes('octav') || lower.includes('poly')) return 'pitch'
  if (lower.includes('synth') || lower.includes('fm') || lower.includes('growl')) return 'synth'
  return 'other'
}

function loadCatalog(): {
  models: Map<string, HelixCatalogModel>
  verifiedCount: number
  catalogOnlyCount: number
  registryNames: string[]
  availableVersions: string[]
  defaultVersion: string
} {
  const models = new Map<string, HelixCatalogModel>()
  let verifiedCount = 0
  let catalogOnlyCount = 0
  let availableVersions: string[] = ['1.3.3.1']
  let defaultVersion = '1.3.3.1'

  const catalogPath = path.join(DATA_DIR, 'stadium-catalog.json')
  if (fs.existsSync(catalogPath)) {
    const raw = JSON.parse(fs.readFileSync(catalogPath, 'utf8')) as RawStadiumCatalog
    if (Array.isArray(raw.availableVersions) && raw.availableVersions.length > 0) {
      availableVersions = raw.availableVersions
    }
    if (typeof raw.defaultVersion === 'string' && raw.defaultVersion.trim()) {
      defaultVersion = raw.defaultVersion.trim()
    }
    for (const [id, entry] of Object.entries(raw.models ?? {})) {
      models.set(id, {
        model: entry.model || id,
        displayName: entry.displayName || entry.model || id,
        type: entry.type || 'fx',
        category: inferCategory(id, entry.type || 'fx'),
        verifiedParams: true,
        minVersion: entry.minVersion || defaultVersion,
        maxSlotsSeen: entry.maxSlotsSeen,
        occurrences: entry.occurrences,
        harnessParams: entry.harnessParams,
        params: entry.params ?? {},
      })
      verifiedCount++
    }
  }

  const semanticsPath = path.join(DATA_DIR, 'stadium-param-semantics.json')
  if (fs.existsSync(semanticsPath)) {
    try {
      const semRaw = JSON.parse(fs.readFileSync(semanticsPath, 'utf8')) as RawParamSemanticsFile
      const semModels = semRaw.models ?? {}
      const normKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

      for (const [id, semEntry] of Object.entries(semModels)) {
        const existing = models.get(id)
        if (!existing) {
          // Version safety: do NOT inject new 1.4.0-only FX/amp models into the verified catalog.
          // Only ensure core Split/Join routing models have parameter semantics when absent.
          if (id.startsWith('P35_AppDSPSplit') || id === 'P35_AppDSPJoin') {
            const routingParams: Record<string, HelixParamSchema> = {}
            for (const [pk, sp] of Object.entries(semEntry.params ?? {})) {
              const isBool = typeof sp.rawDefault === 'boolean' || (Array.isArray(sp.options) && sp.options.length === 2 && sp.rawMin === undefined && sp.rawMax === undefined)
              routingParams[pk] = {
                valueType: isBool ? 'boolean' : 'float',
                min: typeof sp.rawMin === 'number' ? sp.rawMin : null,
                max: typeof sp.rawMax === 'number' ? sp.rawMax : null,
                ...(sp.rawDefault !== undefined ? { sampleValue: sp.rawDefault, rawDefault: sp.rawDefault } : {}),
                ...(sp.label ? { label: sp.label } : {}),
                ...(Array.isArray(sp.options) && sp.options.length >= 2 ? { options: sp.options } : {}),
                ...(typeof sp.displayMin === 'number' ? { displayMin: sp.displayMin } : {}),
                ...(typeof sp.displayMax === 'number' ? { displayMax: sp.displayMax } : {}),
                ...(sp.unit ? { unit: sp.unit } : {}),
                ...(sp.note ? { note: sp.note } : {}),
              }
            }
            const rType = id === 'P35_AppDSPJoin' ? 'join' : 'split'
            models.set(id, {
              model: id,
              displayName: semEntry.name || id,
              ...(semEntry.basedOn ? { basedOn: semEntry.basedOn } : {}),
              type: rType,
              category: 'routing',
              verifiedParams: true,
              minVersion: defaultVersion,
              params: routingParams,
            })
            verifiedCount++
          }
          continue
        }

        if (
          semEntry.basedOn &&
          semEntry.basedOn !== 'Unknown' &&
          semEntry.basedOn !== 'N/A' &&
          !existing.basedOn
        ) {
          existing.basedOn = semEntry.basedOn
        }
        if (semEntry.name && (!existing.displayName || existing.displayName === existing.model)) {
          existing.displayName = semEntry.name
        }

        const semParams = semEntry.params ?? {}
        const semByNorm = new Map<string, RawParamSemanticsEntry>()
        for (const [sk, sv] of Object.entries(semParams)) {
          semByNorm.set(normKey(sk), sv)
          if (sv.label) semByNorm.set(normKey(sv.label), sv)
        }

        // Propagate harness Trails flag onto model.harnessParams when documented in semantics
        if ('Trails' in semParams && !('Trails' in existing.params)) {
          const curHarness = Array.isArray(existing.harnessParams) ? [...existing.harnessParams] : []
          if (!curHarness.includes('Trails')) {
            curHarness.push('Trails')
            existing.harnessParams = curHarness
          }
        }

        for (const [pKey, pDef] of Object.entries(existing.params)) {
          const sp = semParams[pKey] ?? semByNorm.get(normKey(pKey))
          if (!sp) continue
          if (sp.label && sp.label !== pKey) pDef.label = sp.label
          if (Array.isArray(sp.options) && sp.options.length >= 2) {
            pDef.options = sp.options
          }
          if (typeof sp.displayMin === 'number') pDef.displayMin = sp.displayMin
          if (typeof sp.displayMax === 'number') pDef.displayMax = sp.displayMax
          if (sp.unit) pDef.unit = sp.unit
          if (sp.rawDefault !== undefined) pDef.rawDefault = sp.rawDefault
          if (sp.note) pDef.note = sp.note

          // Backfill missing raw bounds/defaults without overwriting verified catalog bounds
          if (pDef.min === null && typeof sp.rawMin === 'number' && Number.isFinite(sp.rawMin)) {
            pDef.min = sp.rawMin
          }
          if (pDef.max === null && typeof sp.rawMax === 'number' && Number.isFinite(sp.rawMax)) {
            pDef.max = sp.rawMax
          }
          if (pDef.sampleValue === undefined && sp.rawDefault !== undefined) {
            pDef.sampleValue = sp.rawDefault
          }
        }
      }
    } catch {
      // Ignore malformed optional semantics file and fall back to core stadium-catalog.json
    }
  }

  const binaryBlocksPath = path.join(DATA_DIR, '03_binary_blocks_filtered.txt')
  if (fs.existsSync(binaryBlocksPath)) {
    const lines = fs.readFileSync(binaryBlocksPath, 'utf8').split(/\r?\n/)
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed) continue
      const mappedId = mapBinaryBlockToModelId(trimmed)
      if (!models.has(mappedId)) {
        const type = mappedId.includes('Amp') ? 'amp' : mappedId.includes('Cab') ? 'cab' : 'fx'
        models.set(mappedId, {
          model: mappedId,
          type,
          category: inferCategory(mappedId, type),
          verifiedParams: false,
          params: {},
        })
        catalogOnlyCount++
      }
    }
  }

  const registryPath = path.join(DATA_DIR, '04_binary_registry_slice.txt')
  const registryNames = fs.existsSync(registryPath)
    ? fs.readFileSync(registryPath, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean)
    : []

  return {
    models,
    verifiedCount,
    catalogOnlyCount,
    registryNames,
    availableVersions,
    defaultVersion,
  }
}

const catalogState = loadCatalog()

export function getAvailableVersions(): string[] {
  return [...catalogState.availableVersions]
}

export function getDefaultVersion(): string {
  return catalogState.defaultVersion
}

export function getCountsByVersion(): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const ver of catalogState.availableVersions) {
    let count = 0
    for (const m of catalogState.models.values()) {
      if (m.verifiedParams && isModelAllowedForVersion(m, ver)) {
        count++
      }
    }
    counts[ver] = count
  }
  return counts
}

export function getCatalogStats(): {
  verifiedCount: number
  catalogOnlyCount: number
  totalCount: number
  registryNamesCount: number
} {
  return {
    verifiedCount: catalogState.verifiedCount,
    catalogOnlyCount: catalogState.catalogOnlyCount,
    totalCount: catalogState.models.size,
    registryNamesCount: catalogState.registryNames.length,
  }
}

export function getModel(modelId: string): HelixCatalogModel | undefined {
  return catalogState.models.get(modelId)
}

const MONO_TOKEN_RE = /Mono(?=$|_|V\d)/
const STEREO_TOKEN_RE = /Stereo(?=$|_|V\d)/

/**
 * Returns true if `modelId` is a stereo-output FX processor (excluding mono amps, cabs, and routing).
 */
export function isStereoEffectModel(modelId: string): boolean {
  const entry = catalogState.models.get(modelId)
  if (
    entry &&
    (entry.type === 'amp' ||
      entry.category === 'amp' ||
      entry.type === 'cab' ||
      entry.category === 'cab' ||
      entry.category === 'routing')
  ) {
    return false
  }
  const lower = modelId.toLowerCase()
  if (lower.includes('amp') || lower.includes('cabmicir') || lower.includes('impulseresponse')) {
    return false
  }
  return lower.includes('stereo') || modelId === 'HD2_DL4PingPong'
}

/**
 * Returns true if `modelId` is a mono-only FX processor that will sum/collapse an upstream
 * stereo or Haas dual-cab signal to mono when placed downstream.
 */
export function isKnownMonoCollapseFxModel(modelId: string): boolean {
  if (isStereoEffectModel(modelId)) return false
  if (MONO_TOKEN_RE.test(modelId)) return true
  return (
    modelId.startsWith('HD2_DM4') ||
    modelId.startsWith('HX2_DM4') ||
    modelId.startsWith('HD2_FM4') ||
    modelId.startsWith('HD2_Wah') ||
    modelId === 'L6SPB_PolyWham' ||
    modelId === 'L6SPB_PolyPitch' ||
    modelId === 'L6SPB_PolyDowntune' ||
    modelId === 'VIC_FeedbackSim' ||
    modelId === 'DoubleBass' ||
    modelId === 'BuzzWave' ||
    modelId === 'KillerZ' ||
    modelId === 'Line6BronzeMaster'
  )
}

/**
 * Resolves the verified `*Mono` or `*Stereo` sibling of an FX model when available for `targetVersion`.
 */
export function resolveChannelSiblingModel(
  modelId: string,
  desired: 'mono' | 'stereo',
  targetVersion?: string
): HelixCatalogModel | undefined {
  let candidateId: string | null = null
  if (desired === 'stereo' && MONO_TOKEN_RE.test(modelId)) {
    candidateId = modelId.replace(MONO_TOKEN_RE, 'Stereo')
  } else if (desired === 'mono' && STEREO_TOKEN_RE.test(modelId)) {
    candidateId = modelId.replace(STEREO_TOKEN_RE, 'Mono')
  }
  if (!candidateId || candidateId === modelId) return undefined
  const entry = catalogState.models.get(candidateId)
  if (!entry || !entry.verifiedParams) return undefined
  if (targetVersion && !isModelAllowedForVersion(entry, targetVersion)) return undefined
  return entry
}

function compareCatalogModels(a: HelixCatalogModel, b: HelixCatalogModel): number {
  const aPreferred =
    ((a.type === 'amp' || a.category === 'amp') && a.model.startsWith('Agoura_')) ||
    ((a.type === 'cab' || a.category === 'cab') && a.model.endsWith('WithPan'))
      ? 0
      : 1
  const bPreferred =
    ((b.type === 'amp' || b.category === 'amp') && b.model.startsWith('Agoura_')) ||
    ((b.type === 'cab' || b.category === 'cab') && b.model.endsWith('WithPan'))
      ? 0
      : 1
  if (aPreferred !== bPreferred) return aPreferred - bPreferred

  const aOcc = a.occurrences ?? 0
  const bOcc = b.occurrences ?? 0
  const aObserved = aOcc > 0 ? 0 : 1
  const bObserved = bOcc > 0 ? 0 : 1
  if (aObserved !== bObserved) return aObserved - bObserved

  if (aOcc !== bOcc) return bOcc - aOcc
  return a.model.localeCompare(b.model)
}

export function listModelsByCategory(
  category: HelixModelCategory,
  verifiedOnly = false,
  targetVersion?: string
): HelixCatalogModel[] {
  const results: HelixCatalogModel[] = []
  for (const m of catalogState.models.values()) {
    if (m.category !== category) continue
    if (verifiedOnly && !m.verifiedParams) continue
    if (targetVersion && !isModelAllowedForVersion(m, targetVersion)) continue
    results.push(m)
  }
  return results.sort(compareCatalogModels)
}

const GEAR_SYNONYM_MAP: Array<[string[], string[]]> = [
  [['dumble', 'overdrive special', 'ods', 'two-rock', 'two rock'], ['litigator', 'grammatico', 'gsg']],
  [['mesa', 'boogie', 'mark iv', 'mark', 'rectifier', 'flux'], ['cali', 'rectifire', 'caliiv', 'calitexas']],
  [
    ['fender', 'vibroverb', 'vibra', 'twin', 'deluxe', 'princeton', 'super reverb', 'bassman', 'blues'],
    ['usdouble', 'usluxe', 'usdeluxe', 'usprincess', 'ussuper', 'tweed', 'drip', 'fullerton', 'souppro'],
  ],
  [['marshall', 'jcm', 'jmp', 'plexi'], ['britplexi', 'brit2203', 'britp75', 'britj45', 'britsl']],
  [['vox', 'ac30', 'ac15'], ['essex', 'a30', 'fawn']],
  [['tube screamer', 'tubescreamer', 'ts10', 'ts9', 'ts808', 'ibanez'], ['scream', 'pillars']],
  [['klon', 'centaur'], ['minotaur']],
  [['bluesbreaker', 'king of tone', 'prince of tone'], ['heir', 'sovereign']],
  [['timmy'], ['teemah']],
  [['katana', 'clean boost', 'keeley'], ['kinky', 'minotaur', 'teemah']],
  [['rat'], ['vermin']],
  [['big muff', 'muff'], ['triangle', 'ramshead']],
  [['fuzz face'], ['arbitrator']],
  [['ocd'], ['compulsive']],
  [['cry baby', 'crybaby', 'dunlop'], ['wah']],
  [
    [
      'aqua puss',
      'aqua-puss',
      'aquapuss',
      'way huge',
      'dm-2',
      'providence',
      'analogman',
      'ardx20',
      'chrono',
      'analog delay',
      'dual delay',
    ],
    ['adriatic', 'elephant', 'bucket', 'dualdelay'],
  ],
  [['memory man'], ['elephant']],
  [['space echo', 'tape delay', 'echoplex', 'cornish'], ['transistor', 'cosmos', 'adt']],
  [['ce-1', 'ce-2', 'boss ce'], ['70schorus', 'trinity', 'plasti']],
  [['phase 90'], ['script']],
  [['uni-vibe', 'univibe'], ['ubiquitous']],
  [['spring', 'flint'], ['spring']],
  [['la-2a', 'dynacomp'], ['lastudio', 'redsqueeze', 'rochester']],
]

const NORMALIZED_AMP_KNOB_NAMES = new Set([
  'bass',
  'mid',
  'middle',
  'treble',
  'presence',
  'drive',
  'drive 1',
  'drive 2',
  'drive1',
  'drive2',
  'brightdrv',
  'normdrv',
  'brtdrv',
  'nrmdrv',
  'brightdrive',
  'normaldrive',
  'brtdrive',
  'nrmdrive',
  'drivebright',
  'drivenorm',
  'leaddrive',
  'leadgain',
  'leadmaster',
  'oddrive',
  'odlevel',
  'chvol',
  'ch vol',
  'master',
  'mastervol',
  'gain',
  'volume',
  'volume1',
  'cut',
  'bias',
  'biasx',
  'hum',
  'hype',
  'pregain',
  'postgain',
])

const DISCRETE_BINARY_SELECTOR_NAMES = new Set([
  '1ultrahi',
  '2ultrahi',
  'am/fm',
  'ampcabzfir',
  'ampcabziir',
  'ampcabzupdate',
  'asym',
  'boost',
  'bright',
  'channel',
  'clipping',
  'deck2pol',
  'fuzztype',
  'irdata',
  'jack',
  'leadbright',
  'mode',
  'pedal',
  'prepost',
  'retrigger',
  'shapevoice1',
  'shapevoice2',
  'shapevoice3',
  'smart',
  'zprepost',
])

const CONTINUOUS_NUMERIC_PARAM_NAMES = new Set([
  'distance',
  'level',
  'time',
  'delay',
  'pan',
  'position',
  'mix',
  'drive',
  'master',
  'chvol',
  'bass',
  'mid',
  'treble',
  'presence',
  'gain',
  'tone',
  'output',
  'feedback',
  'depth',
  'rate',
  'speed',
  'decay',
  'dwell',
  'lowcut',
  'highcut',
  'attack',
  'release',
  'threshold',
  'q',
  'spring count',
])

export function isNormalizedContinuousParam(
  _paramName: string,
  schema: HelixParamSchema
): boolean {
  return schema.valueType === 'integer' && schema.min === 0 && schema.max === 1
}

export function isContinuousNumericParam(
  paramName: string,
  schema: HelixParamSchema
): boolean {
  if (Array.isArray(schema.options) && schema.options.length >= 2) return false
  if (schema.valueType === 'float') return true
  if (schema.valueType !== 'integer') return false
  if (schema.min === 0 && schema.max === 1) return true
  if (typeof schema.min === 'number' && Number.isFinite(schema.min) && !Number.isInteger(schema.min)) {
    return true
  }
  if (typeof schema.max === 'number' && Number.isFinite(schema.max) && !Number.isInteger(schema.max)) {
    return true
  }
  return CONTINUOUS_NUMERIC_PARAM_NAMES.has(paramName.toLowerCase())
}

export function resolveNumericBounds(
  paramName: string,
  schema: HelixParamSchema,
  model?: HelixCatalogModel
): { minBound: number | null; maxBound: number | null } {
  let minBound: number | null =
    typeof schema.min === 'number' && Number.isFinite(schema.min) ? schema.min : null
  let maxBound: number | null =
    typeof schema.max === 'number' && Number.isFinite(schema.max) ? schema.max : null

  const lowerName = paramName.toLowerCase()
  const isCab = Boolean(model && (model.type === 'cab' || model.category === 'cab'))
  const isAmp = Boolean(model && (model.type === 'amp' || model.category === 'amp'))

  if (minBound !== null && maxBound !== null) {
    if (minBound > maxBound) {
      const tmp = minBound
      minBound = maxBound
      maxBound = tmp
    }
    // Widen narrow snapshot/controller sub-ranges inside [0, 1] (e.g. Agoura_AmpBritPlexi.BrightDrv 0.4..0.6)
    const obsMin =
      typeof schema.observedMin === 'number' && Number.isFinite(schema.observedMin)
        ? schema.observedMin
        : minBound
    const obsMax =
      typeof schema.observedMax === 'number' && Number.isFinite(schema.observedMax)
        ? schema.observedMax
        : maxBound
    if (
      (lowerName === 'mix' || (isAmp && NORMALIZED_AMP_KNOB_NAMES.has(lowerName))) &&
      minBound >= 0 &&
      maxBound <= 1 &&
      obsMin >= 0 &&
      obsMax <= 1 &&
      (minBound > 0 || maxBound < 1)
    ) {
      minBound = 0
      maxBound = 1
    }
    return { minBound, maxBound }
  }

  if (minBound === null && maxBound === null) {
    const obsMin =
      typeof schema.observedMin === 'number' && Number.isFinite(schema.observedMin)
        ? schema.observedMin
        : 0
    const obsMax =
      typeof schema.observedMax === 'number' && Number.isFinite(schema.observedMax)
        ? schema.observedMax
        : 1

    if (lowerName === 'pan' || lowerName.endsWith('pan')) {
      minBound = 0
      maxBound = 1
    } else if (
      (isAmp && NORMALIZED_AMP_KNOB_NAMES.has(lowerName) && obsMin >= 0 && obsMax <= 1) ||
      (isAmp &&
        (lowerName === 'highcut' || lowerName === 'lowcut') &&
        obsMin >= 0 &&
        typeof schema.observedMax === 'number' &&
        schema.observedMax > 0 &&
        schema.observedMax <= 1) ||
      ((lowerName === 'mix' || lowerName === 'blend') && obsMin >= 0 && obsMax <= 1)
    ) {
      minBound = 0
      maxBound = 1
    } else if (isCab && lowerName === 'delay') {
      minBound = 0
      maxBound = 0.05
    } else if (isCab && lowerName === 'position') {
      minBound = 0
      maxBound = 1
    } else if (isCab && lowerName === 'angle') {
      minBound = 0
      maxBound = 45
    } else if (isCab && lowerName === 'lowcut') {
      minBound = 19.8
      maxBound = 500
    } else if (isCab && lowerName === 'highcut') {
      minBound = 500
      maxBound = 20100
    } else if (lowerName === 'lowcut' || lowerName === 'highcut') {
      minBound = 20
      maxBound = 20100
    } else if (lowerName === 'distance') {
      minBound = 1
      maxBound = 12
    } else if (lowerName === 'mic') {
      minBound = 0
      maxBound = 15
    } else if (lowerName === 'level') {
      minBound = -60
      maxBound = 12
    }
  }
  return { minBound, maxBound }
}

const HZ_FREQUENCY_PARAM_RE = /(?:cut|freq|frq|fc|hpf|lpf|pass|xover|damping)/i

/**
 * Returns true when a parameter represents an audio frequency in Hz (e.g. 20..20000 Hz)
 * rather than a normalized [0..1] knob or discrete selector switch.
 */
export function isHzFrequencyParam(
  paramName: string,
  schema: HelixParamSchema,
  model?: HelixCatalogModel
): boolean {
  if (schema.valueType === 'boolean' || schema.valueType === 'string') return false
  if (Array.isArray(schema.options) && schema.options.length >= 2) return false
  const hasHzUnit = schema.unit?.toLowerCase() === 'hz'
  if (!hasHzUnit && !HZ_FREQUENCY_PARAM_RE.test(paramName)) return false
  const { minBound, maxBound } = resolveNumericBounds(paramName, schema, model)
  return (
    typeof minBound === 'number' &&
    typeof maxBound === 'number' &&
    minBound >= 10 &&
    maxBound >= 200
  )
}

/**
 * Returns true when `num` is a normalized [0..1] float mistakenly passed to a Hz frequency
 * parameter (`LowCut: 0` is permitted so 0 maps cleanly to minBound ~20 Hz "off").
 */
export function isNormalizedHzUnitMistake(paramName: string, num: number): boolean {
  if (!Number.isFinite(num) || num < 0 || num > 1) return false
  const lower = paramName.toLowerCase()
  if (num === 0 && (lower === 'lowcut' || lower === 'locut')) {
    return false
  }
  return true
}

export function getSafeDefaultParamValue(
  model: HelixCatalogModel,
  paramName: string,
  schema: HelixParamSchema
): number | boolean | string | undefined {
  if (schema.valueType === 'boolean' || schema.valueType === 'string') {
    return schema.sampleValue
  }

  const { minBound, maxBound } = resolveNumericBounds(paramName, schema, model)
  let num: number | undefined =
    typeof schema.sampleValue === 'number' && Number.isFinite(schema.sampleValue)
      ? schema.sampleValue
      : undefined

  const isAmp = model.type === 'amp' || model.category === 'amp'
  const isCab = model.type === 'cab' || model.category === 'cab'
  const isDelay = model.type === 'delay' || model.category === 'delay'
  const isZeroOcc = (model.occurrences ?? 0) === 0

  if (isAmp && paramName === 'ChVol' && (num === undefined || num === 0)) {
    num = 0.7
  } else if (isCab && paramName === 'Pan') {
    num = 0.5
  } else if (isCab && paramName === 'Delay' && (num === undefined || num < 0)) {
    num = 0
  } else if (isZeroOcc && (num === undefined || num === 0)) {
    if (isAmp && paramName === 'Master') {
      num = 0.7
    } else if (
      ['Bass', 'Mid', 'Treble', 'Presence', 'Bias', 'Drive', 'Gain', 'Tone', 'Output'].includes(
        paramName
      )
    ) {
      num = 0.5
    } else if (paramName === 'Mix') {
      num = 0.35
    } else if (paramName === 'Feedback') {
      num = 0.3
    } else if (isDelay && paramName === 'Time') {
      num = 0.4
    } else if (isCab && paramName === 'Distance') {
      num = 2.5
    } else if (isCab && paramName === 'LowCut') {
      num = 80
    } else if (isCab && paramName === 'HighCut') {
      num = 8500
    }
  }

  if (num === undefined) return undefined

  if (typeof minBound === 'number' && Number.isFinite(minBound) && num < minBound) {
    num = minBound
  }
  if (typeof maxBound === 'number' && Number.isFinite(maxBound) && num > maxBound) {
    num = maxBound
  }

  if (schema.valueType === 'integer' && !isContinuousNumericParam(paramName, schema)) {
    num = Math.round(num)
  }

  return num
}

export function searchModels(
  query: string,
  category?: HelixModelCategory,
  verifiedOnly = false,
  targetVersion?: string
): HelixCatalogModel[] {
  const q = query.trim().toLowerCase()
  const extraTerms: string[] = []
  if (q) {
    for (const [triggers, targets] of GEAR_SYNONYM_MAP) {
      if (triggers.some((t) => q.includes(t))) {
        extraTerms.push(...targets)
      }
    }
  }

  const results: HelixCatalogModel[] = []
  for (const m of catalogState.models.values()) {
    if (category && m.category !== category) continue
    if (verifiedOnly && !m.verifiedParams) continue
    if (targetVersion && !isModelAllowedForVersion(m, targetVersion)) continue
    const modelLower = m.model.toLowerCase()
    const nameLower = m.displayName ? m.displayName.toLowerCase() : ''
    const basedOnLower = m.basedOn ? m.basedOn.toLowerCase() : ''
    if (
      !q ||
      modelLower.includes(q) ||
      nameLower.includes(q) ||
      basedOnLower.includes(q) ||
      extraTerms.some(
        (term) =>
          modelLower.includes(term) || nameLower.includes(term) || basedOnLower.includes(term)
      )
    ) {
      results.push(m)
    }
  }
  return results.sort(compareCatalogModels)
}

export const HELIX_NOTE_SYNC_HINT =
  '1=1/1, 2=1/2D, 3=1/2, 4=1/2T, 5=1/4D, 6=1/4, 7=1/4T, 8=1/8D(dotted-8th), 9=1/8, 10=1/8T, 11=1/16D, 12=1/16, 13=1/16T, 14=1/32D, 15=1/32, 16=1/32T, 17=1/64D, 18=1/64, 19=1/64T'

const HELIX_NOTE_SYNC_STRING_MAP: Record<string, number> = {
  '1/1': 1,
  whole: 1,
  '1/2d': 2,
  'dotted1/2': 2,
  dottedhalf: 2,
  '1/2': 3,
  half: 3,
  '1/2t': 4,
  '1/2triplet': 4,
  halftriplet: 4,
  '1/4d': 5,
  'dotted1/4': 5,
  dottedquarter: 5,
  '1/4': 6,
  quarter: 6,
  '1/4t': 7,
  '1/4triplet': 7,
  quartertriplet: 7,
  '1/8d': 8,
  'dotted1/8': 8,
  dotted8th: 8,
  dottedeighth: 8,
  '1/8': 9,
  '8th': 9,
  eighth: 9,
  '1/8t': 10,
  '1/8triplet': 10,
  '8thtriplet': 10,
  eighthtriplet: 10,
  '1/16d': 11,
  'dotted1/16': 11,
  dotted16th: 11,
  '1/16': 12,
  '16th': 12,
  sixteenth: 12,
  '1/16t': 13,
  '1/16triplet': 13,
  '16thtriplet': 13,
  '1/32d': 14,
  'dotted1/32': 14,
  '1/32': 15,
  '32nd': 15,
  '1/32t': 16,
  '1/32triplet': 16,
  '1/64d': 17,
  'dotted1/64': 17,
  '1/64': 18,
  '64th': 18,
  '1/64t': 19,
  '1/64triplet': 19,
}

export function parseHelixNoteSyncValue(raw: unknown): number | undefined {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.min(19, Math.max(1, Math.round(raw)))
  }
  if (typeof raw !== 'string') return undefined
  const trimmed = raw.trim()
  if (!trimmed) return undefined
  const asNum = Number(trimmed)
  if (Number.isFinite(asNum)) {
    return Math.min(19, Math.max(1, Math.round(asNum)))
  }
  const key = trimmed
    .toLowerCase()
    .replace(/\bnote(s)?\b/g, '')
    .replace(/[\s_-]+/g, '')
    .replace(/\.$/, 'd')
  return HELIX_NOTE_SYNC_STRING_MAP[key]
}

export const DELAY_TIME_PARAM_NAMES = new Set([
  'time',
  'timea',
  'timeb',
  'time 1',
  'time 2',
  'time1',
  'time2',
  'left time',
  'right time',
  'delaydeck1',
  'delaydeck2',
  'delay time',
  'delaytime',
])

/**
 * Normalizes common delay/reverb parameter aliases (e.g. Delay -> Time/TimeA+TimeB,
 * LowFreq/LowGain -> BassFreq/BassBoost) and auto-toggles TempoSync1/TempoSync2 when the caller
 * explicitly sets raw Time seconds vs. SyncSelect note subdivisions without specifying TempoSync.
 */
/**
 * Resolves a human-readable UI parameter label from `stadium-param-semantics.json`
 * (e.g. "Speaker Blend" -> "Blend", "Dry Kill" -> "DryCtrl", "Low Gain" -> "BassBoost",
 * "Route To" -> "RouteTo") back to the model's exact `.hsp` parameter key.
 */
export function resolveParamLabelAlias(
  model: HelixCatalogModel,
  rawKey: string
): string | undefined {
  if (rawKey in model.params) return rawKey
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  const target = norm(rawKey)
  if (!target) return undefined

  for (const [pKey, pDef] of Object.entries(model.params)) {
    if (norm(pKey) === target) return pKey
    if (pDef.label && norm(pDef.label) === target) return pKey
  }
  return undefined
}

/**
 * Maps a discrete option label string (e.g. "Jumbo", "20 m", "121 Ribbon", "X Stable",
 * "Dry Kill", "Rock", "Invert") to its exact raw integer index (offset by `minBound`) or boolean.
 */
export function resolveSemanticOptionValue(
  paramName: string,
  schema: HelixParamSchema,
  rawVal: unknown,
  model?: HelixCatalogModel
): number | boolean | undefined {
  if (typeof rawVal !== 'string') return undefined
  if (!Array.isArray(schema.options) || schema.options.length < 2) return undefined
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9+-]/g, '')
  const target = norm(rawVal)
  if (!target) return undefined

  let matchedIdx = -1
  for (let idx = 0; idx < schema.options.length; idx++) {
    if (norm(schema.options[idx]) === target) {
      matchedIdx = idx
      break
    }
  }
  if (matchedIdx < 0) {
    // Allow unambiguous substring match for multi-word option names (e.g. "121" -> "121 Ribbon")
    const partialHits: number[] = []
    for (let idx = 0; idx < schema.options.length; idx++) {
      if (target.length >= 2 && norm(schema.options[idx]).includes(target)) {
        partialHits.push(idx)
      }
    }
    if (partialHits.length === 1) {
      matchedIdx = partialHits[0]
    }
  }
  if (matchedIdx < 0) return undefined

  if (schema.valueType === 'boolean') {
    return matchedIdx > 0
  }
  const { minBound } = resolveNumericBounds(paramName, schema, model)
  const base = typeof minBound === 'number' && Number.isFinite(minBound) ? minBound : 0
  return base + matchedIdx
}

/**
 * Returns true when a parameter's UI display unit is milliseconds (`ms`) while its raw `.hsp`
 * storage unit is seconds (`displayMax >= rawMax * 100`, covering all 191 ms-as-seconds params).
 */
export function isMsStoredAsSecondsParam(
  paramName: string,
  schema: HelixParamSchema,
  model?: HelixCatalogModel
): boolean {
  if (schema.unit?.toLowerCase() !== 'ms') return false
  if (typeof schema.displayMax !== 'number' || !Number.isFinite(schema.displayMax)) return false
  const { maxBound } = resolveNumericBounds(paramName, schema, model)
  return typeof maxBound === 'number' && maxBound > 0 && schema.displayMax >= maxBound * 100
}

export function reconcileTimeEffectParams(
  model: HelixCatalogModel,
  inputParams: Record<string, unknown>
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...inputParams }
  const paramsSchema = model.params

  // Universal UI-label alias resolution across all 636 models in stadium-param-semantics.json
  for (const key of Object.keys(out)) {
    if (key in paramsSchema) continue
    if (key.toLowerCase() === 'trails') continue
    const resolvedKey = resolveParamLabelAlias(model, key)
    if (resolvedKey && !(resolvedKey in out)) {
      out[resolvedKey] = out[key]
      delete out[key]
    }
  }

  if (model.category === 'reverb') {
    const reverbAliases: Array<[string, string]> = [
      ['LowFreq', 'BassFreq'],
      ['Low Freq', 'BassFreq'],
      ['LowGain', 'BassBoost'],
      ['Low Gain', 'BassBoost'],
      ['PreDelay', 'Predelay'],
      ['Pre-Delay', 'Predelay'],
      ['Pre Delay', 'Predelay'],
      ['Room Size', 'RoomSize'],
    ]
    for (const [fromKey, toKey] of reverbAliases) {
      if (fromKey in out && !(fromKey in paramsSchema) && toKey in paramsSchema && !(toKey in out)) {
        out[toKey] = out[fromKey]
        delete out[fromKey]
      }
    }
  }

  if (model.category === 'delay') {
    for (const alias of ['Delay', 'DelayTime', 'Delay Time']) {
      if (alias in out && !(alias in paramsSchema)) {
        const val = out[alias]
        if ('Time' in paramsSchema && !('Time' in out)) {
          out.Time = val
        } else if ('TimeA' in paramsSchema) {
          if (!('TimeA' in out)) out.TimeA = val
          if ('TimeB' in paramsSchema && !('TimeB' in out)) out.TimeB = val
        }
        delete out[alias]
      }
    }
    if ('Time' in out && !('Time' in paramsSchema) && 'TimeA' in paramsSchema) {
      if (!('TimeA' in out)) out.TimeA = out.Time
      if ('TimeB' in paramsSchema && !('TimeB' in out)) out.TimeB = out.Time
      delete out.Time
    } else if ('TimeA' in out && !('TimeA' in paramsSchema) && 'Time' in paramsSchema && !('Time' in out)) {
      out.Time = out.TimeA
      delete out.TimeA
    }
    for (const fbAlias of ['Feedback', 'Feedbk']) {
      if (fbAlias in out && !(fbAlias in paramsSchema) && 'FeedbackA' in paramsSchema) {
        if (!('FeedbackA' in out)) out.FeedbackA = out[fbAlias]
        if ('FeedbackB' in paramsSchema && !('FeedbackB' in out)) out.FeedbackB = out[fbAlias]
        delete out[fbAlias]
      }
    }
    const singleAliases: Array<[string, string]> = [
      ['Feedbk A', 'FeedbackA'],
      ['FeedbkA', 'FeedbackA'],
      ['Feedbk B', 'FeedbackB'],
      ['FeedbkB', 'FeedbackB'],
      ['Time A', 'TimeA'],
      ['Time B', 'TimeB'],
      ['Pan A', 'PanA'],
      ['Pan B', 'PanB'],
      ['Mod Rate', 'ModRate'],
      ['Mod Depth', 'ModDepth'],
      ['Low Cut', 'LowCut'],
      ['High Cut', 'HighCut'],
    ]
    for (const [fromKey, toKey] of singleAliases) {
      if (fromKey in out && !(fromKey in paramsSchema) && toKey in paramsSchema && !(toKey in out)) {
        out[toKey] = out[fromKey]
        delete out[fromKey]
      }
    }
  }

  const ch1TimeKeys = ['Time', 'TimeA', 'Left Time', 'Time 1', 'Time1', 'DelayDeck1']
  const ch2TimeKeys = ['TimeB', 'Right Time', 'Time 2', 'Time2', 'DelayDeck2']

  if ('TempoSync1' in paramsSchema && out.TempoSync1 === undefined) {
    if (out.SyncSelect1 !== undefined) {
      out.TempoSync1 = true
    } else if (
      ch1TimeKeys.some((k) => {
        if (!(k in paramsSchema) || out[k] === undefined) return false
        const n = typeof out[k] === 'number' ? (out[k] as number) : Number(out[k])
        return Number.isFinite(n) && n > 0
      })
    ) {
      out.TempoSync1 = false
    }
  }

  if ('TempoSync2' in paramsSchema && out.TempoSync2 === undefined) {
    if (out.SyncSelect2 !== undefined) {
      out.TempoSync2 = true
    } else if (
      ch2TimeKeys.some((k) => {
        if (!(k in paramsSchema) || out[k] === undefined) return false
        const n = typeof out[k] === 'number' ? (out[k] as number) : Number(out[k])
        return Number.isFinite(n) && n > 0
      })
    ) {
      out.TempoSync2 = false
    }
  }

  return out
}

export function validateAndClampParams(
  modelId: string,
  rawParams: Record<string, unknown>
): Record<string, number | boolean | string> {
  const model = catalogState.models.get(modelId)
  const out: Record<string, number | boolean | string> = {}

  if (!model || !model.verifiedParams) {
    for (const [k, v] of Object.entries(rawParams)) {
      if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') {
        out[k] = v
      }
    }
    return out
  }

  const normalizedRawParams = reconcileTimeEffectParams(model, rawParams)
  const isCab = model.type === 'cab' || model.category === 'cab'
  const isDelay = model.type === 'delay' || model.category === 'delay'

  for (const [paramName, schema] of Object.entries(model.params)) {
    const rawVal = normalizedRawParams[paramName]
    if (rawVal === undefined) {
      const safeDefault = getSafeDefaultParamValue(model, paramName, schema)
      if (safeDefault !== undefined) {
        out[paramName] = safeDefault
      }
      continue
    }

    if (schema.valueType === 'boolean') {
      const optBool = resolveSemanticOptionValue(paramName, schema, rawVal, model)
      if (typeof optBool === 'boolean') {
        out[paramName] = optBool
      } else if (typeof rawVal === 'string') {
        const l = rawVal.trim().toLowerCase()
        if (l === 'false' || l === 'off' || l === '0' || l === 'no' || l === 'normal') {
          out[paramName] = false
        } else if (l === 'true' || l === 'on' || l === '1' || l === 'yes' || l === 'invert' || l === 'inverted') {
          out[paramName] = true
        } else {
          out[paramName] = Boolean(rawVal)
        }
      } else {
        out[paramName] = Boolean(rawVal)
      }
      continue
    }

    if (schema.valueType === 'string') {
      out[paramName] = String(rawVal)
      continue
    }

    const lowerParam = paramName.toLowerCase()

    // Support note-subdivision strings (e.g. "1/8D", "1/4", "1/16") on SyncSelect1/SyncSelect2
    if (lowerParam.startsWith('syncselect')) {
      const parsedSync = parseHelixNoteSyncValue(rawVal)
      if (parsedSync !== undefined) {
        out[paramName] = parsedSync
        continue
      }
    }

    // Support discrete option strings (e.g. "Jumbo", "20 m", "121 Ribbon", "X Stable", "Dry Kill")
    const optNum = resolveSemanticOptionValue(paramName, schema, rawVal, model)
    if (typeof optNum === 'number' && Number.isFinite(optNum)) {
      out[paramName] = Math.round(optNum)
      continue
    }

    // integer or float
    let num = typeof rawVal === 'number' ? rawVal : Number(rawVal)
    if (!Number.isFinite(num)) {
      num = typeof schema.sampleValue === 'number' ? schema.sampleValue : 0
    }

    // Haas cab Delay normalization: Helix cab Delay is stored in seconds (0..0.05s = 0..50ms).
    // Automatically convert millisecond inputs (0.5..50ms, e.g. 18 -> 0.018s) before clamping.
    if (isCab && lowerParam === 'delay') {
      if (num < 0) {
        num = 0
      } else if (num >= 0.5) {
        num = Number((num / 1000).toFixed(6))
      }
    }

    const { minBound, maxBound } = resolveNumericBounds(paramName, schema, model)

    // Universal millisecond-to-second auto-conversion across all 191 ms-as-seconds parameters
    // (Delay Time/TimeA/TimeB, Reverb Predelay, Compressor/Gate Attack/Release/Hold/Decay,
    // Feedbacker Attack/Release, PolySustain Attack/Decay, Pitch ShiftTime, Dynamic Split, etc.).
    if (isMsStoredAsSecondsParam(paramName, schema, model) && typeof maxBound === 'number' && maxBound > 0) {
      if (num > maxBound && (maxBound <= 1 ? num >= 1 : num >= Math.max(maxBound, 10))) {
        num = Number((num / 1000).toFixed(6))
      }
    } else if (
      (lowerParam === 'predelay' || lowerParam === 'pre-delay' || lowerParam === 'pre delay') &&
      typeof maxBound === 'number' &&
      maxBound > 0 &&
      maxBound <= 1 &&
      num >= 1
    ) {
      num = Number((num / 1000).toFixed(6))
    } else if (
      isDelay &&
      DELAY_TIME_PARAM_NAMES.has(lowerParam) &&
      typeof maxBound === 'number' &&
      maxBound > 0
    ) {
      if (maxBound <= 1 && num >= 1) {
        num = Number((num / 1000).toFixed(6))
      } else if (maxBound > 1 && maxBound <= 20 && num >= 20) {
        num = Number((num / 1000).toFixed(6))
      }
    }

    // Bipolar display (-100..100 Left/Right or Dark/Bright) -> raw [0..1] normalization for negative inputs
    if (
      schema.displayMin === -100 &&
      schema.displayMax === 100 &&
      minBound === 0 &&
      maxBound === 1 &&
      num < 0 &&
      num >= -100
    ) {
      num = Number(((num + 100) / 200).toFixed(4))
    }

    // Hz frequency parameter [0..1] unit-mismatch guard:
    // Prevent normalized float guesses (e.g. HighCut: 0.7 or MidFreq: 0.5 on 20..20000 Hz EQ bands)
    // from clamping down to 20 Hz and low-pass muffling the entire signal chain.
    if (isHzFrequencyParam(paramName, schema, model) && isNormalizedHzUnitMistake(paramName, num)) {
      const safeDefault = getSafeDefaultParamValue(model, paramName, schema)
      if (
        typeof safeDefault === 'number' &&
        Number.isFinite(safeDefault) &&
        !(
          (lowerParam.includes('highcut') || lowerParam.includes('hicut')) &&
          safeDefault < 1000
        )
      ) {
        num = safeDefault
      } else if (lowerParam.includes('highcut') || lowerParam.includes('hicut')) {
        num = 8000
      } else if (lowerParam.includes('lowcut') || lowerParam.includes('locut')) {
        num = 80
      } else {
        num = 1000
      }
    }

    // Normalized [0..1] continuous knob scale-healing:
    // LLMs often pass physical 0-10 amp/pedal dial readings (e.g. Bass: 6, Drive: 8) or 0-100% values
    // instead of normalized 0.0-1.0 floats. Rescale (1..10] -> /10 and (10..100] -> /100 on continuous
    // [0..1] knobs while excluding discrete binary selector switches (Channel, Bright, Mode, Pedal, etc.).
    if (
      minBound === 0 &&
      maxBound === 1 &&
      isContinuousNumericParam(paramName, schema) &&
      !(Array.isArray(schema.options) && schema.options.length >= 2) &&
      !DISCRETE_BINARY_SELECTOR_NAMES.has(lowerParam)
    ) {
      if (num > 1 && num <= 10) {
        num = Number((num / 10).toFixed(4))
      } else if (num > 10 && num <= 100) {
        num = Number((num / 100).toFixed(4))
      }
    }

    if (typeof minBound === 'number' && Number.isFinite(minBound) && num < minBound) {
      num = minBound
    }
    if (typeof maxBound === 'number' && Number.isFinite(maxBound) && num > maxBound) {
      num = maxBound
    }

    if (schema.valueType === 'integer' && !isContinuousNumericParam(paramName, schema)) {
      num = Math.round(num)
    }

    out[paramName] = num
  }

  return out
}
