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

// [hx-bugfix-audit-v5-7w]
export function normalizeStadiumVersion(raw: string): string {
  return String(raw ?? '').trim().replace(/^[vV]+/, '')
}

export function compareStadiumVersions(a: string, b: string): number {
  const pa = normalizeStadiumVersion(a).split('.').map((n) => parseInt(n, 10) || 0)
  const pb = normalizeStadiumVersion(b).split('.').map((n) => parseInt(n, 10) || 0)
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

// [hx-48block-catalog-infer-fix]
function inferCategory(modelId: string, blockType: string): HelixModelCategory {
  const lower = modelId.toLowerCase()
  if (lower.includes('harness')) return 'other'
  if (blockType === 'cab' || blockType === 'ir' || lower.includes('cab') || lower.includes('ir_') || lower.includes('impulseresponse')) return 'cab'
  if (blockType === 'input' || blockType === 'output' || blockType === 'split' || blockType === 'join' || lower.includes('split') || lower.includes('join') || lower.includes('input') || lower.includes('output') || lower.includes('looper') || lower.includes('send') || lower.includes('return')) return 'routing'
  if (blockType === 'amp' || /(?:^|_)(?:amp|preamp)(?!eg)/.test(lower)) return 'amp'
  if (lower.includes('wah')) return 'wah'
  if (/(?:^|_)(?:synth|fm)|generator|growl/.test(lower)) return 'synth'
  if (/(?:^|_)(?:vibrato|chorus|flang|phas|trem|rotary|ringmod|retroreel|doubletake|polydetune)/.test(lower)) return 'modulation'
  if (lower.includes('dist') || lower.includes('fuzz') || lower.includes('drive') || lower.includes('scream') || lower.includes('minotaur') || lower.includes('teemah') || /(?:^|_|\d)rat/.test(lower) || lower.includes('klon') || lower.includes('tube')) return 'distortion'
  if (lower.includes('delay') || lower.includes('echo') || lower.includes('dly')) return 'delay'
  if (lower.includes('reverb') || lower.includes('verb') || lower.includes('hall') || lower.includes('plate') || lower.includes('spring') || lower.includes('room')) return 'reverb'
  if (lower.includes('chorus') || lower.includes('flang') || lower.includes('phas') || lower.includes('trem') || lower.includes('vib') || lower.includes('rotary') || lower.includes('mod')) return 'modulation'
  if (lower.includes('dyn') || lower.includes('comp') || lower.includes('gate') || lower.includes('limit') || lower.includes('feedbacksim')) return 'dynamics'
  if (lower.includes('eq') || lower.includes('shelf') || lower.includes('graphic') || lower.includes('parametric') || lower.includes('caliq')) return 'eq'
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
  let baseMinVersion = '1.3.3.1'

  // [hx-partb-stage2-catalog]
  const catalogPath = path.join(DATA_DIR, 'stadium-catalog.json')
  if (!fs.existsSync(catalogPath)) {
    throw new Error(
      `Helix Stadium catalog not found at "${catalogPath}" (process.cwd()="${process.cwd()}"). Run from the HX_patch_gen repository root.`
    )
  }
  if (fs.existsSync(catalogPath)) {
    const raw = JSON.parse(fs.readFileSync(catalogPath, 'utf8')) as RawStadiumCatalog
    if (Array.isArray(raw.availableVersions) && raw.availableVersions.length > 0) {
      availableVersions = raw.availableVersions.map(normalizeStadiumVersion).filter(Boolean)
    }
    if (typeof raw.defaultVersion === 'string' && raw.defaultVersion.trim()) {
      baseMinVersion = normalizeStadiumVersion(raw.defaultVersion)
    }
    for (const [id, entry] of Object.entries(raw.models ?? {})) {
      models.set(id, {
        model: entry.model || id,
        displayName: entry.displayName || entry.model || id,
        type: entry.type || 'fx',
        category: inferCategory(id, entry.type || 'fx'),
        verifiedParams: true,
        minVersion: entry.minVersion ? normalizeStadiumVersion(entry.minVersion) : baseMinVersion,
        maxSlotsSeen: entry.maxSlotsSeen,
        occurrences: entry.occurrences,
        harnessParams: entry.harnessParams,
        params: entry.params ?? {},
      })
      verifiedCount++
    }
    for (const inputId of ['C63_InputHost', 'C63_InputNone']) {
      const inp = models.get(inputId)
      if (inp) {
        if (inp.params.Trim) {
          inp.params.Trim.min = -24
          inp.params.Trim.max = 24
          inp.params.Trim.unit = 'dB'
        }
        if (inp.params.threshold) {
          inp.params.threshold.min = -96
          inp.params.threshold.max = 0
          inp.params.threshold.unit = 'dB'
        }
      }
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
              minVersion: baseMinVersion,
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

  // Stage 1A/1B/2C catalog integrity healing:
  // 1) Restore canonical real-world `basedOn` metadata across all 46 HD2_CabMicIr_*WithPan cabs
  // 2) Repair shifted `*Mono` pedal `basedOn` labels from their verified `*Stereo` siblings + explicit amp fixes
  // 3) Normalize canonical `type` ('cab' on HD2_CabMicIr_*WithPan, 'amp' on HD2_Preamp*)
  const canonicalCabBasedOn: Record<string, string> = {
    HD2_CabMicIr_1x8SmallTweedWithPan: '1x8" Fender Tweed Champ',
    HD2_CabMicIr_1x10USPrincessWithPan: '1x10" Fender Princeton Reverb',
    HD2_CabMicIr_1x12BlueBellWithPan: '1x12" Vox AC-15 Blue Alnico',
    HD2_CabMicIr_1x12CaliEXTWithPan: '1x12" MESA/Boogie Extension Cab EVM12L',
    HD2_CabMicIr_1x12CaliIVWithPan: '1x12" MESA/Boogie Mark IV',
    HD2_CabMicIr_1x12EpicenterWithPan: '1x12" Epifani Ultralight Bass',
    HD2_CabMicIr_1x12FullertonWithPan: '1x12" Fender Tweed Deluxe',
    HD2_CabMicIr_1x12GrammaticoWithPan: '1x12" Grammatico LaGrange',
    HD2_CabMicIr_1x12OpenCastWithPan: 'Custom 1x12" Open-Back EVM12L',
    HD2_CabMicIr_1x12OpenCreamWithPan: 'Custom 1x12" Open-Back Celestion G12M-65 Creamback',
    HD2_CabMicIr_1x12USDeluxeWithPan: '1x12" Fender Deluxe Oxford',
    HD2_CabMicIr_1x15AmpegB15WithPan: '1x15" Ampeg B-15 Bass',
    HD2_CabMicIr_2x12BlueBellWithPan: '2x12" Vox AC-30 Fawn Blue Alnico',
    HD2_CabMicIr_2x12DoubleC12NWithPan: '2x12" Fender Twin Reverb C12N',
    HD2_CabMicIr_2x12InterstateWithPan: '2x12" Dr. Z Z-Best V30',
    HD2_CabMicIr_2x12JazzRivetWithPan: '2x12" Roland JC-120 Jazz Chorus',
    HD2_CabMicIr_2x12MailC12QWithPan: '2x12" Silvertone 1484',
    HD2_CabMicIr_2x12MandarinWithPan: '2x12" Orange PPC212 V30',
    HD2_CabMicIr_2x12MatchG25WithPan: '2x12" Matchless DC-30 G12M-25',
    HD2_CabMicIr_2x12MatchH30WithPan: '2x12" Matchless DC-30 G12H-30',
    HD2_CabMicIr_2x12SilverBellWithPan: '2x12" Vox AC-30TB Silver Alnico',
    HD2_CabMicIr_2x15BruteWithPan: '2x15" MESA/Boogie 2x15 EV Bass',
    HD2_CabMicIr_2x15USDripmanWithPan: '2x15" Fender Silverface Bassman',
    HD2_CabMicIr_4x10AmpegProWithPan: '4x10" Ampeg PR-410HLF Bass',
    HD2_CabMicIr_4x10GardenWithPan: '4x10" Eden D410XLT Bass',
    HD2_CabMicIr_4x10TweedP10RWithPan: '4x10" Fender Bassman Tweed P10R',
    HD2_CabMicIr_4x10USSuperWithPan: '4x10" Fender Super Reverb',
    HD2_CabMicIr_4x121960AT75WithPan: '4x12" Marshall 1960A G12T-75',
    HD2_CabMicIr_4x12BlackbackH30WithPan: '4x12" Park 75 G12H-30 Blackback',
    HD2_CabMicIr_4x12BritV30WithPan: '4x12" Marshall 1960AV V30',
    HD2_CabMicIr_4x12CaliV30WithPan: '4x12" MESA/Boogie 4FB Rectifier V30',
    HD2_CabMicIr_4x12CartogC90WithPan: '4x12" Cartographer Mesa C90 Black Shadow',
    HD2_CabMicIr_4x12CartogGuvWithPan: '4x12" Cartographer Eminence Governor',
    HD2_CabMicIr_4x12Greenback20WithPan: '4x12" Marshall Basketweave G12M-20 Greenback',
    HD2_CabMicIr_4x12Greenback25WithPan: '4x12" Marshall Basketweave G12M-25 Greenback',
    HD2_CabMicIr_4x12Greenback30WithPan: '4x12" Marshall Basketweave G12H-30',
    HD2_CabMicIr_4x12MOONT75WithPan: '4x12" Sunn Model T G75T',
    HD2_CabMicIr_4x12MandarinWithPan: '4x12" Orange PPC412 Eminence',
    HD2_CabMicIr_4x12SoloLeadEMWithPan: '4x12" Soldano SLO Eminence',
    HD2_CabMicIr_4x12UberT75WithPan: '4x12" Bogner Uberkab T75',
    HD2_CabMicIr_4x12UberV30WithPan: '4x12" Bogner Uberkab V30',
    HD2_CabMicIr_4x12WhoWatt100WithPan: '4x12" Hiwatt SE4123 Fane',
    HD2_CabMicIr_4x12XXLV30WithPan: '4x12" ENGL XXL V30',
    HD2_CabMicIr_6x10CaliPowerWithPan: '6x10" MESA/Boogie PowerHouse Bass',
    HD2_CabMicIr_8x10SVTAVWithPan: '8x10" Ampeg SVT 810AV Heritage Bass',
    HD2_CabMicIr_SoupProEllipseWithPan: '1x6x9" Supro S6616',
  }

  const explicitModelMetaFixes: Record<string, { displayName?: string; basedOn?: string }> = {
    Agoura_AmpBritSL100: { basedOn: 'Marshall Super Lead 100' },
    Agoura_AmpOmegaGrano: { basedOn: 'Omega Ampworks Granophyre' },
    Agoura_AmpLine6Prosecutor: { basedOn: 'Line 6 Original' },
    HD2_AmpUSDripmanNorm: { basedOn: 'Fender Silverface Bassman (Normal channel)' },
    HD2_PreampUSDripmanNorm: { basedOn: 'Fender Silverface Bassman (Normal channel)' },
    HD2_PreampVintagePre: {
      displayName: 'Studio Tube Pre',
      basedOn: 'Requisite Y7 Mic Preamp',
    },
    HD2_Reverb63SpringStereo: { displayName: "'63 Spring", basedOn: '1963 Fender Spring Reverb' },
    HD2_ReverbSpringStereo: { displayName: 'Spring', basedOn: 'Studio Spring Reverb' },
    HD2_ReverbPlateStereo: { displayName: 'Plate', basedOn: 'Studio Plate Reverb' },
    HD2_ReverbHallStereo: { displayName: 'Hall', basedOn: 'Concert Hall Reverb' },
    HD2_ReverbRoomStereo: { displayName: 'Room', basedOn: 'Studio Room Reverb' },
    HD2_ReverbChamberStereo: { displayName: 'Chamber', basedOn: 'Echo Chamber Reverb' },
    HD2_ReverbCaveStereo: { displayName: 'Cave', basedOn: 'Cavernous Reverb' },
    HD2_ReverbDuckingStereo: { displayName: 'Ducking', basedOn: 'Dynamic Ducking Reverb' },
    HD2_ReverbEchoStereo: { displayName: 'Echo', basedOn: 'Echo Space Reverb' },
    HD2_ReverbOctoStereo: { displayName: 'Octo', basedOn: 'Octave Shimmer Reverb' },
    HD2_ReverbParticleStereo: { displayName: 'Particle Verb', basedOn: 'Line 6 Original' },
    HD2_ReverbTileStereo: { displayName: 'Tile', basedOn: 'Tiled Room Reverb' },
  }

  const localMonoRe = /Mono(?=$|_|V\d)/
  const cleanMojibake = (s: string): string =>
    s
      .replace(/â\x84¢/g, '')
      .replace(/Ã·13/g, 'Divided by 13')
      .replace(/Ã\x9cerschall/g, 'Uberschall')
      .replace(/â\x80\x98|â\x80\x99/g, "'")
      .trim()

  for (const [id, m] of models.entries()) {
    if (id === 'HD2_CabMicIr_NoCab') {
      delete m.basedOn
    } else if (id in canonicalCabBasedOn) {
      m.basedOn = canonicalCabBasedOn[id]
      if (m.verifiedParams) m.type = 'cab'
    }
    if (id.startsWith('HD2_Preamp') && m.verifiedParams) {
      m.type = 'amp'
    }
    const metaFix = explicitModelMetaFixes[id]
    if (metaFix) {
      if (metaFix.displayName) m.displayName = metaFix.displayName
      if (metaFix.basedOn) m.basedOn = metaFix.basedOn
    }
    if (m.basedOn) {
      m.basedOn = cleanMojibake(m.basedOn)
    }
  }

  for (const [id, m] of models.entries()) {
    if (!localMonoRe.test(id)) continue
    const stereoId = id.replace(localMonoRe, 'Stereo')
    const stereoEntry = models.get(stereoId)
    if (stereoEntry?.basedOn && m.basedOn !== stereoEntry.basedOn) {
      m.basedOn = stereoEntry.basedOn
    }
  }

  const registryPath = path.join(DATA_DIR, '04_binary_registry_slice.txt')
  const registryNames = fs.existsSync(registryPath)
    ? fs.readFileSync(registryPath, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean)
    : []


  // [hx-gsg100-parity-polish-v5-7h]
  const gsg100Entry = models.get('HD2_AmpGSG100')
  if (gsg100Entry?.params) {
    const gsgNotes: Record<string, string> = {
      Drive: 'First preamp volume control ("Volume" on the real GSG100); dial base clean tone before engaging OD Switch.',
      Master: '100W power-amp master; keep low/moderate (0.35-0.55) to avoid harsh power-amp clipping.',
      ChVol: 'Clean amp output level; has no effect on tone or distortion.',
      MidSwitch: 'Changes tone-stack treble cap: Off=scooped, On=upper-mid boost (still shapes lows/mids when PAB is On).',
      JazzRock: 'Rewires tone stack: Jazz (false)=quieter/lower mids, Rock (true)=louder/traditional mids; EQ rarely translates across modes.',
      ODSwitch: 'Engages 2-stage tube overdrive AFTER Drive and tone stack (stages 3 & 4); dial clean base tone first.',
      ODDrive: 'Overdrive circuit saturation; response depends on upstream Drive and tone-stack settings.',
      ODLevel: 'Output level of the tube overdrive circuit when ODSwitch is On.',
      Bright: '3-pos bright cap (0=Off, 1, 2) coupled to Drive; strongest at low Drive, removed from circuit at Drive=10.',
      FETBoost: 'Solid-state front-end input boost (+7 to +9 dB with slight EQ shift) at the very start of the amp.',
      PAB: 'Preamp Boost: bypasses Bass/Mid tone stack for boost between stages 1-2 (Treble still works slightly; MidSwitch still shapes lows/mids).',
    }
    for (const [k, note] of Object.entries(gsgNotes)) {
      if (gsg100Entry.params[k]) gsg100Entry.params[k].note = note
    }
  }

  // [hx-fx-coverage-audit-v5-7i-s2]
  // Repair inverted numeric bounds in catalog (e.g. HD2_ReverbHxSpringMono Mix min=0.33 > max=0.28)
  const hxSpringMono = models.get('HD2_ReverbHxSpringMono')
  if (hxSpringMono?.params?.Mix) {
    hxSpringMono.params.Mix.min = 0
    hxSpringMono.params.Mix.max = 1
  }
  for (const mEntry of models.values()) {
    if (!mEntry?.params) continue
    for (const pDef of Object.values(mEntry.params)) {
      if (typeof pDef.min === 'number' && typeof pDef.max === 'number' && pDef.min > pDef.max) {
        if (pDef.displayMin === 0 && pDef.displayMax === 100) {
          pDef.min = 0
          pDef.max = 1
        } else {
          const tmp = pDef.min
          pDef.min = pDef.max
          pDef.max = tmp
        }
      }
    }
  }

  // [hx-param-knowledge-v5-7j-s1]
  // Hydrate missing catalog parameter notes from lib/data/hx-param-knowledge.json + standard band/tap patterns
  try {
    const knowledgeCandidates = [
      path.join(process.cwd(), 'lib', 'data', 'hx-param-knowledge.json'),
    ]
    if (typeof __dirname === 'string') {
      knowledgeCandidates.push(path.resolve(__dirname, '..', 'data', 'hx-param-knowledge.json'))
    }
    const knowledgeFile = knowledgeCandidates.find((p) => fs.existsSync(p))
    if (knowledgeFile) {
      const pk = JSON.parse(fs.readFileSync(knowledgeFile, 'utf8')) as {
        sharedAmpParams?: Record<string, string>
        sharedFxParams?: Record<string, string>
        models?: Record<string, Record<string, string>>
      }
      const eqBandNote = (k: string): string | null => {
        if (/^\d+(?:[p_.]\d+)?\s*(?:Hz|kHz)$/i.test(k)) return `Graphic EQ ${k.replace(/(\d)p(\d)/gi, '$1.$2').replace(/_/g, '.')} band cut/boost slider`
        if (/^(?:Low|Lo|Mid|Hi|High)(?:Mid)?(?:Freq|Gain|Q|ShelfFreq|ShelfGain|Cut)$/i.test(k)) return `Parametric/Shelf EQ ${k} control`
        if (/^Tap(\d+)(Delay|Level|Pan|Filter|Scale)$/i.test(k)) return `Multitap delay ${k} parameter`
        if (/^Osc(\d+)(Freq|Level|Pan|Octave|Wave|Duty|Shape|Detune|Note)$/i.test(k)) return `Synth oscillator ${k} parameter`
        if (/^(?:Step|SW|HD|Depth|Level|DutyVoice|DelayVoice|IntervalVoice|Rotor)\d*(?:Level|Pan|Gain|Freq)?$/i.test(k)) return `Multi-stage / voice ${k} parameter`
        return null
      }
      for (const [mId, mEntry] of models.entries()) {
        if (!mEntry?.params) continue
        const isAmpLike = mEntry.category === 'amp' || String(mEntry.category) === 'preamp' || /^(?:Agoura|HD2|HX2)_(?:Amp|Preamp)/i.test(mId)
        const modelOverrides = pk.models?.[mId]
        for (const [pName, pDef] of Object.entries(mEntry.params)) {
          if (!pDef || pDef.note) continue
          const note =
            modelOverrides?.[pName] ??
            (isAmpLike ? pk.sharedAmpParams?.[pName] : pk.sharedFxParams?.[pName]) ??
            eqBandNote(pName)
          if (note) pDef.note = note
        }
      }
    }
  } catch {}
  // [hx-bugfix-audit-v5-7w]
  const sortedAvailable = [...availableVersions].sort(compareStadiumVersions)
  const defaultVersion = sortedAvailable[sortedAvailable.length - 1] || baseMinVersion
  return {
    models,
    verifiedCount,
    catalogOnlyCount,
    registryNames,
    availableVersions,
    defaultVersion,
  }
}

type LoadedCatalogState = ReturnType<typeof loadCatalog>
const globalCatalogHolder = globalThis as typeof globalThis & {
  __hxStadiumCatalogState?: LoadedCatalogState
}
const catalogState: LoadedCatalogState =
  globalCatalogHolder.__hxStadiumCatalogState ??
  (globalCatalogHolder.__hxStadiumCatalogState = loadCatalog())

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

const ROUTING_MODEL_ALIAS_MAP: Record<string, string> = {
  p35outputpath2a: 'P35_OutputPath2A',
  c63outputpath2a: 'P35_OutputPath2A',
  outputpath2a: 'P35_OutputPath2A',
  path2a: 'P35_OutputPath2A',
  output2a: 'P35_OutputPath2A',
  p35outputpath2b: 'P35_OutputPath2B',
  c63outputpath2b: 'P35_OutputPath2B',
  outputpath2b: 'P35_OutputPath2B',
  path2b: 'P35_OutputPath2B',
  output2b: 'P35_OutputPath2B',
  p35outputpath2ab: 'P35_OutputPath2A_B',
  c63outputpath2ab: 'P35_OutputPath2A_B',
  outputpath2ab: 'P35_OutputPath2A_B',
  path2ab: 'P35_OutputPath2A_B',
  output2ab: 'P35_OutputPath2A_B',
  p35outputnone: 'P35_OutputNone',
  c63outputnone: 'P35_OutputNone',
  outputnone: 'P35_OutputNone',
  c63outputhost: 'C63_OutputHost',
  p35outputhost: 'C63_OutputHost',
  outputhost: 'C63_OutputHost',
  c63inputhost: 'C63_InputHost',
  p35inputhost: 'C63_InputHost',
  inputhost: 'C63_InputHost',
  c63inputnone: 'C63_InputNone',
  p35inputnone: 'C63_InputNone',
  inputnone: 'C63_InputNone',
  p35appdspsplity: 'P35_AppDSPSplitY',
  splity: 'P35_AppDSPSplitY',
  p35appdspsplitab: 'P35_AppDSPSplitAB',
  splitab: 'P35_AppDSPSplitAB',
  p35appdspsplitxover: 'P35_AppDSPSplitXOver',
  splitxover: 'P35_AppDSPSplitXOver',
  splitcrossover: 'P35_AppDSPSplitXOver',
  p35appdspsplitdyn: 'P35_AppDSPSplitDyn',
  splitdyn: 'P35_AppDSPSplitDyn',
  splitdynamic: 'P35_AppDSPSplitDyn',
  p35appdspjoin: 'P35_AppDSPJoin',
  appdspjoin: 'P35_AppDSPJoin',
  merge: 'P35_AppDSPJoin',
  mergemixer: 'P35_AppDSPJoin',
}

/**
 * Normalizes human/LLM shorthand routing model names (e.g. "Path 2A+B", "OutputPath2B",
 * "Output None", "Split Y", "Split A/B", "Merge") to exact verified Helix Stadium IDs,
 * while preserving explicit catalog/legacy test IDs (such as C63_SplitY / C63_Join).
 */
export function normalizeRoutingModelAlias(rawId: string): string {
  const trimmed = rawId.trim()
  if (!trimmed) return trimmed
  if (catalogState.models.has(trimmed)) return trimmed
  if (trimmed === 'C63_SplitY' || trimmed === 'C63_Join') return trimmed
  const key = trimmed.toLowerCase().replace(/[^a-z0-9]/g, '')
  return ROUTING_MODEL_ALIAS_MAP[key] ?? trimmed
}

export function getModel(modelId: string): HelixCatalogModel | undefined {
  return catalogState.models.get(modelId)
}

// [hx-audit-d3-1-resolve-model-id-v4-6]
let catalogLowerIdIndex: Map<string, string> | undefined
export function resolveCatalogModelId(modelId: string): string | undefined {
  const trimmed = String(modelId ?? '').trim()
  if (!trimmed) return undefined
  if (catalogState.models.has(trimmed)) return trimmed
  if (!catalogLowerIdIndex) {
    catalogLowerIdIndex = new Map<string, string>()
    for (const id of catalogState.models.keys()) {
      catalogLowerIdIndex.set(id.toLowerCase(), id)
    }
  }
  return catalogLowerIdIndex.get(trimmed.toLowerCase())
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
/**
 * Returns true for internal Helix engine harness wrappers (`P35_App*Harness*`) and the empty
 * `HD2_CabMicIr_NoCab` slot placeholder, which must never be exposed or inserted as user FX/cab blocks.
 */
export function isInternalNonSelectableModel(modelId: string): boolean {
  if (!modelId) return false
  return (
    /^P35_App.*Harness/i.test(modelId) ||
    /^HD2_AppNullModel/i.test(modelId) ||
    modelId === 'HD2_CabMicIr_NoCab'
  )
}

export const CAB_AUTO_DELAY_SENTINEL = -0.001

/**
 * Right-slot "NO CAB" classifier: selectable ONLY on the right Cab slot (slotIndex: 1)
 * to clear a Dual Cab back to a Single Cab.
 */
export function isRightSlotNoCabSpecifier(rawModelId?: string): boolean {
  if (!rawModelId || !rawModelId.trim()) return false
  const norm = rawModelId.trim().toLowerCase().replace(/[\s_-]+/g, '')
  return (
    rawModelId.trim() === 'HD2_CabMicIr_NoCab' ||
    norm === 'hd2cabmicirnocab' ||
    norm === 'nocab' ||
    norm === 'emptycab' ||
    norm === 'clearcab' ||
    norm === 'empty' ||
    norm === 'clear'
  )
}

/**
 * Detects legacy pre-3.50 Helix / HX Cab & Hybrid Cab model IDs (e.g. `HD2_Cab_4x12Greenback25`,
 * `HD2_Cab4x12BritV30`, `HX_Cab2x12BlueBell`) that auto-convert to `HD2_CabMicIr_*WithPan` cabs.
 */
export function isLegacyPre350CabModelId(rawModelId: string): boolean {
  if (!rawModelId || !rawModelId.trim()) return false
  const trimmed = rawModelId.trim()
  if (/^HD2_CabMicIr_/i.test(trimmed)) return false
  return /^(?:HD2|HX2?)_Cab(?:_|[0-9A-Z])/i.test(trimmed)
}

const LEGACY_PRE350_CAB_STEM_ALIASES: Record<string, string> = {
  '4x121960t75': '4x121960AT75',
  '4x12britv30': '4x12BritV30',
  '4x12caliv30': '4x12CaliV30',
  '4x12greenback25': '4x12Greenback25',
  '4x12greenback20': '4x12Greenback20',
  '4x12greenback30': '4x12Greenback30',
  '4x12blackback30': '4x12BlackbackH30',
  '4x12blackbackh30': '4x12BlackbackH30',
  '4x12mandarinem': '4x12Mandarin',
  '4x12mandarin': '4x12Mandarin',
  '4x12sololeadem': '4x12SoloLeadEM',
  '4x12uberv30': '4x12UberV30',
  '4x12ubert75': '4x12UberT75',
  '4x12whowatt100': '4x12WhoWatt100',
  '4x12xxlv30': '4x12XXLV30',
  '2x12bluebell': '2x12BlueBell',
  '2x12silverbell': '2x12SilverBell',
  '2x12doublec12n': '2x12DoubleC12N',
  '2x12jazzrivet': '2x12JazzRivet',
  '2x12mailc12q': '2x12MailC12Q',
  '2x12interstate': '2x12Interstate',
  '2x12mandarin30': '2x12Mandarin',
  '2x12matchh30': '2x12MatchH30',
  '2x12matchg25': '2x12MatchG25',
  '1x12bluebell': '1x12BlueBell',
  '1x12celest12h': '1x12BlueBell',
  '1x12usdeluxe': '1x12USDeluxe',
  '1x10princess': '1x10USPrincess',
  '1x10usprincess': '1x10USPrincess',
  '1x8smalltweed': '1x8SmallTweed',
  '4x10tweedsupreme': '4x10TweedP10R',
  '4x10tweedp10r': '4x10TweedP10R',
  '4x10ussuper': '4x10USSuper',
  '4x10rhino': '4x10AmpegPro',
  '4x10ampegpro': '4x10AmpegPro',
  '4x10garden': '4x10Garden',
  '8x10svt': '8x10SVTAV',
  '8x10svtav': '8x10SVTAV',
  '1x15tuckngo': '1x15AmpegB15',
  '1x15ampegb15': '1x15AmpegB15',
  '1x12epicenter': '1x12Epicenter',
  '6x10calipower': '6x10CaliPower',
  '2x15brute': '2x15Brute',
  'soupproellipse': 'SoupProEllipse',
}

export function resolveLegacyPre350CabModel(
  rawModelId: string,
  targetVersion?: string
): HelixCatalogModel | undefined {
  if (!isLegacyPre350CabModelId(rawModelId)) return undefined
  const rawStem = rawModelId
    .trim()
    .replace(/^(?:HD2|HX2?)_Cab_?/i, '')
    .replace(/(?:WithPan|Hybrid)$/i, '')
  const normStem = rawStem.toLowerCase().replace(/[^a-z0-9]/g, '')
  if (!normStem || normStem === 'nocab') return undefined

  const mappedStem = LEGACY_PRE350_CAB_STEM_ALIASES[normStem]
  if (mappedStem) {
    const direct = catalogState.models.get(`HD2_CabMicIr_${mappedStem}WithPan`)
    if (direct && direct.verifiedParams && (!targetVersion || isModelAllowedForVersion(direct, targetVersion))) {
      return direct
    }
  }

  for (const m of catalogState.models.values()) {
    if (!m.verifiedParams || !m.model.startsWith('HD2_CabMicIr_')) continue
    if (targetVersion && !isModelAllowedForVersion(m, targetVersion)) continue
    const candStem = m.model
      .replace(/^HD2_CabMicIr_/i, '')
      .replace(/WithPan$/i, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
    if (candStem === normStem || candStem.includes(normStem) || normStem.includes(candStem)) {
      return m
    }
  }
  return undefined
}

/**
 * Amp Clone blocks do not participate in automatic Amp>Cab Link.
 */
export function isAmpCloneModelId(rawModelId: string): boolean {
  if (!rawModelId) return false
  return /clone/i.test(rawModelId)
}

// [hx-agoura-deep-feel-v5-7a]
/**
 * Returns true for Line 6 Agoura™ amp models (which expose deep-feel controls such as
 * Hype, Sag, Hum, Ripple, Bias, BiasX, ZPrePost, and baked-in multi-channel switching).
 */
export function isAgouraAmpModel(rawModelId: string): boolean {
  if (!rawModelId) return false
  return /^Agoura_Amp/i.test(rawModelId.trim())
}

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

/**
 * Returns true when two FX model IDs are direct `*Mono` <-> `*Stereo` channel siblings
 * (e.g. `HD2_DelayCosmosEchoMono` and `HD2_DelayCosmosEchoStereo`), allowing parameter
 * values and snapshot/controller assignments to carry across channel-width changes.
 */
export function areChannelSiblingModels(modelA: string, modelB: string): boolean {
  if (!modelA || !modelB || modelA === modelB) return false
  const toStem = (id: string) =>
    id.replace(MONO_TOKEN_RE, '__CH__').replace(STEREO_TOKEN_RE, '__CH__')
  const stemA = toStem(modelA)
  if (!stemA.includes('__CH__')) return false
  return stemA === toStem(modelB)
}

/**
 * Detects explicit user mentions of the free Helix Stadium Native Intro license tier.
 */
export function userMentionsIntroLicense(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  return /\b(?:stadium\s+native\s+intro|helix\s+(?:stadium\s+)?intro|intro\s+(?:version|edition|license|tier))\b/i.test(
    userText
  )
}

/**
 * Official v1.4 manual rule: Helix Stadium Native Intro omits Pitch/Synth, Wah/Filter, and Volume/Pan.
 */
export function isModelRestrictedInIntroLicense(modelId: string): boolean {
  if (!modelId) return false
  if (/^(?:HD2_VolPan|HD2_DL4AutoVol|HD2_MM4Panner)/i.test(modelId)) return true
  const entry = catalogState.models.get(modelId)
  const cat = entry ? entry.category : inferCategory(modelId, 'fx')
  return cat === 'pitch' || cat === 'synth' || cat === 'wah' || cat === 'filter'
}

/**
 * Returns true only when the user explicitly asks to omit a Cab block (e.g. "no cab", "amp only", "external IR").
 */
export function userExplicitlyRequestsNoCab(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  return /\b(?:no\s+cab(?:inet)?s?|without\s+(?:a\s+)?cab(?:inet)?|amp[-\s]+only|preamp[-\s]+only|add\s+cab\s+block\s*(?:off|disabled|false)|external\s+irs?|own\s+irs?|cabless)\b/i.test(
    userText
  )
}

/**
 * Stage 3A: Returns true for stripped guitar/bass amp-preamp blocks (`HD2_Preamp*` excluding
 * the standalone `HD2_PreampVintagePre` Studio Tube Pre mic/DI preamp).
 */
export function isStrippedAmpPreampModel(modelId: string): boolean {
  return modelId.startsWith('HD2_Preamp') && modelId !== 'HD2_PreampVintagePre'
}

/**
 * Stage 3A: Resolves the verified full `HD2_Amp*` head corresponding to a stripped `HD2_Preamp*` model.
 */
export function resolveFullAmpHeadForPreamp(
  preampModelId: string,
  targetVersion?: string
): string | undefined {
  if (!isStrippedAmpPreampModel(preampModelId)) return undefined
  const candidateId =
    preampModelId === 'HD2_PreampLine62204ModV2'
      ? 'HD2_AmpLine62204Mod'
      : `HD2_Amp${preampModelId.slice('HD2_Preamp'.length)}`
  const entry = catalogState.models.get(candidateId)
  if (!entry || !entry.verifiedParams) return undefined
  if (targetVersion && !isModelAllowedForVersion(entry, targetVersion)) return undefined
  return entry.model
}

/**
 * Stage 3A: True only when the user explicitly requests a preamp-only block (e.g. for an external
 * tube power amp, FX return, 4-cable method, or explicitly names `HD2_Preamp*`).
 */
export function userExplicitlyRequestsPreampBlock(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  return /\b(?:hd2_preamp\w*|preamp[-\s]+(?:block|model|only)|only\s+a\s+preamp|(?:into|feed(?:ing)?)\s+(?:my\s+|an?\s+|external\s+)?(?:tube\s+)?power\s*amp|fx\s+return|effects\s+return|4[-\s]*cable|4cm)\b/i.test(
    userText
  )
}

/**
 * Stage 3B: True for dedicated bass guitar amp/preamp models (excludes dual-use Fender Bassman heads).
 */
export function isBassAmpModel(modelId: string): boolean {
  if (!modelId) return false
  const low = modelId.toLowerCase()
  if (!low.includes('amp')) return false
  return /(?:agua|ampeg|svt|svbeast|tuckngo|woodyblue|calibass|cali400|gcougar|delsol|mandarinbass|mandarinplus200|megabass|busyone)/i.test(
    low
  )
}

/**
 * Stage 3B: True for dedicated bass speaker cabinets (8x10, 6x10, 4x10 bass, 2x15 EV, 1x15 B-15, 1x12 Epifani).
 */
export function isBassCabModel(modelId: string): boolean {
  if (!modelId || !modelId.startsWith('HD2_CabMicIr_')) return false
  return /(?:8x10svt|1x15ampeg|4x10ampeg|4x10garden|1x12epicenter|6x10calipower|2x15brute)/i.test(
    modelId
  )
}

// [hx-cab-cut-complementary-mic-v5-7b]
/**
 * Picks a verified complementary Mic option index for Dual-Cab slot[1] based on slot[0]'s mic
 * and whether the cabinet is a Guitar Cab (12 mics including 121/160/4038/84 Ribbons) or a
 * Bass Cab (12 mics including 421/52/112/D6 Dynamics & 4038 Ribbon, no 121 Ribbon).
 */
export function resolveComplementaryCabMicIndex(
  cabModelId: string,
  primaryMicVal?: unknown
): { index: number; label: string } | undefined {
  const entry = getModel(cabModelId)
  const micSchema = entry?.params?.Mic
  const options = micSchema?.options
  if (!entry || !micSchema || !Array.isArray(options) || options.length < 2) {
    return undefined
  }
  const base =
    typeof micSchema.min === 'number' && Number.isFinite(micSchema.min)
      ? Math.round(micSchema.min)
      : 0

  let primaryIdx = 0
  if (typeof primaryMicVal === 'number' && Number.isFinite(primaryMicVal)) {
    const rel = Math.round(primaryMicVal) - base
    if (rel >= 0 && rel < options.length) primaryIdx = rel
  } else if (typeof primaryMicVal === 'string' && primaryMicVal.trim()) {
    const resolved = resolveSemanticOptionValue('Mic', micSchema, primaryMicVal, entry)
    if (typeof resolved === 'number' && Number.isFinite(resolved)) {
      const rel = Math.round(resolved) - base
      if (rel >= 0 && rel < options.length) primaryIdx = rel
    }
  } else if (typeof micSchema.sampleValue === 'number' && Number.isFinite(micSchema.sampleValue)) {
    const rel = Math.round(micSchema.sampleValue) - base
    if (rel >= 0 && rel < options.length) primaryIdx = rel
  }

  const primaryLabel = options[primaryIdx] ?? ''
  const primaryIsDynamic = /dynamic/i.test(primaryLabel)
  const isBass = isBassCabModel(cabModelId)

  const preferredMatchers: RegExp[] = isBass
    ? primaryIsDynamic
      ? [/^4038\b/i, /^47\b/i, /^67\b/i, /^414\b/i, /ribbon/i, /cond/i]
      : [/^421\b/i, /^112\b/i, /^52\b/i, /^d6\b/i, /^57\b/i, /dynamic/i]
    : primaryIsDynamic
      ? [/^121\b/i, /^160\b/i, /^4038\b/i, /^84\b/i, /^414\b/i, /ribbon/i, /cond/i]
      : [/^57\b/i, /^421\b/i, /^906\b/i, /^7\b/i, /dynamic/i]

  for (const re of preferredMatchers) {
    const hit = options.findIndex((opt, i) => i !== primaryIdx && re.test(opt))
    if (hit >= 0) {
      return { index: base + hit, label: options[hit] }
    }
  }
  const fallbackIdx = primaryIdx === 0 ? 1 : 0
  return { index: base + fallbackIdx, label: options[fallbackIdx] }
}

/**
 * Stage 3B: Classifies whether a user prompt targets a dedicated bass guitar rig, an electric/acoustic
 * guitar rig, or a multi-instrument / neutral rig.
 */
export function detectPresetInstrumentRole(
  userText: string
): 'bass' | 'guitar' | 'multi_or_neutral' {
  if (!userText || !userText.trim()) return 'multi_or_neutral'
  const text = userText.trim()
  if (
    /\b(?:guitar\s+and\s+bass|bass\s+and\s+guitar|4[-\s]*(?:input|path)|gig\s*performer|guitar\s*1)\b/i.test(
      text
    )
  ) {
    return 'multi_or_neutral'
  }
  const mentionsBassGearOrRole =
    /\b(?:bass\s+(?:guitar|rig|preset|patch|tone|player|amp|cab|line|solo|di)|slap\s+bass|fingerstyle\s+bass|pick(?:ed)?\s+bass|fretless\s+bass|[45][-\s]*string\s+bass|for\s+bass\b|ampeg\s+svt|b[-\s]*15|aguilar|gk\s*800|800rb|gallien|darkglass|b7k|sansamp\s+bass|acoustic\s*360|woody\s*blue)\b/i.test(
      text
    ) && !/\b(?:fender\s+bassman|tweed\s+bassman|bass[-\s]+heavy\s+guitar)\b/i.test(text)
  if (mentionsBassGearOrRole) {
    return 'bass'
  }
  const mentionsExplicitBassCabOrAmp =
    /\b(?:svt|ampeg|aguilar|woody\s*blue|800rb|cali\s*bass|cali\s*400|megabass|8x10|1x15|6x10|epifani|epicenter|eden\s+d410)\b/i.test(
      text
    )
  if (
    !mentionsExplicitBassCabOrAmp &&
    /\b(?:guitar|strat(?:ocaster)?|tele(?:caster)?|les\s+paul|humbucker|single[-\s]*coil|metal|djent|shoegaze|blues|country|rock|punk|jazz|lead|rhythm|clean|crunch|overdrive|plexi|jcm\s*800|2203|rectifier|5150|ac30|princeton|deluxe\s+reverb|twin\s+reverb|matchless)\b/i.test(
      text
    )
  ) {
    return 'guitar'
  }
  return 'multi_or_neutral'
}

/**
 * Stage 3C: True for free-running continuous oscillator synths (`3 Note Generator` and `4 OSC Generator`)
 * that drone nonstop without guitar pitch/envelope input.
 */
export function isFreeRunningOscillatorModel(modelId: string): boolean {
  return /^HD2_Synth(?:3NoteGenerator|4OSCGenerator)(?:Mono|Stereo)$/i.test(modelId)
}

/**
 * Stage 3C: True only when the user explicitly asks for a continuous drone / test oscillator generator.
 */
export function userExplicitlyRequestsDroneGenerator(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  return /\b(?:3[-\s]*note\s+gen(?:erator)?|4[-\s]*osc\s+gen(?:erator)?|synth3notegenerator|synth4oscgenerator|tone\s+generator|oscillator\s+drone|continuous\s+drone|drone\s+generator|self[-\s]*oscillat(?:ing\s+synth|or))\b/i.test(
    userText
  )
}

/**
 * Stage 3D: True only when the user explicitly asks for an external `.wav` Impulse Response (IR) loader block.
 */
export function userExplicitlyRequestsIrBlock(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  return /\b(?:hx2_impulseresponse\w*|ir\s+(?:block|loader)|impulse\s+response\s+(?:block|loader)|external\s+irs?|own\s+irs?|custom\s+irs?|3rd[-\s]*party\s+irs?|third[-\s]*party\s+irs?|\.wav\s+irs?)\b/i.test(
    userText
  )
}

/**
 * Stage 4A: True for hardware-only FX Loop (Send/Return) or unverified Looper models/block types
 * that are not part of the verified Helix Stadium Native `.hsp` generator catalog.
 */
export function isUnsupportedHardwareLoopOrLooperModel(
  modelId: string,
  explicitType?: string
): boolean {
  if (explicitType === 'send' || explicitType === 'return' || explicitType === 'looper') {
    return true
  }
  if (!modelId) return false
  return /^(?:HD2_(?:FXLoop|Send|Return|Looper)|P35_Looper|VIC_Looper)/i.test(modelId.trim())
}

/**
 * Stage 4B: True for dedicated modern high-gain / metal amp heads where un-gated input noise and
 * cranked pre-amp overdrive Gain cause severe mud, fizz, and noise-floor collapse.
 */
export function isModernHighGainAmpModel(modelId: string): boolean {
  if (!modelId) return false
  return /^(?:Agoura_Amp(?:EVPanama(?:Red|Blue)|RevvCh(?:4Red|3Purple)|GermanXtraRed|OmegaGrano|Solid100|Cali2CPlus)|HD2_Amp(?:ANGLMeteor|ArchetypeLead|CaliIVLead|CaliRectifire|DasBenzin(?:Lead|Mega)|EVPanama(?:Red|Blue)|GermanUbersonic|GermanXtraRed|Line6(?:Badonk|Doom|Epic|Fatality|Oblivion)|PVPanama|PVVitriol(?:Crunch|Lead)|PlacaterDirty|RevvGen(?:Purple|Red)|SoloLeadOD))$/i.test(
    modelId.trim()
  )
}

/**
 * Stage 4B: True for classic pre-amp overdrive / boost tightener pedals (TS808, SD-1, Plumes,
 * Horizon Precision Drive, Klon/Minotaur, Timmy, Prince of Tone, EP Boost, OD-250).
 */
// [hx-gain-staging-v5-7c-s1]
export type AmpGainTopologyClass =
  | 'vintage_power_sag'
  | 'modern_high_gain'
  | 'cascaded_boutique'
  | 'clean_headroom_master'

function resolveAmpChannelLabel(
  modelId: string,
  params?: Record<string, unknown>
): string | undefined {
  if (!params || typeof params !== 'object') return undefined
  const rawCh = params.Channel ?? params.channel
  if (rawCh === undefined || rawCh === null) return undefined
  if (typeof rawCh === 'string' && rawCh.trim()) {
    const trimmed = rawCh.trim()
    const asNum = Number(trimmed)
    if (!Number.isFinite(asNum)) return trimmed
  }
  const entry = getModel(modelId)
  const chSchema = entry?.params?.Channel
  if (chSchema && Array.isArray(chSchema.options) && chSchema.options.length > 0) {
    const base =
      typeof chSchema.min === 'number' && Number.isFinite(chSchema.min)
        ? Math.round(chSchema.min)
        : 0
    const idx = Math.round(Number(rawCh)) - base
    if (idx >= 0 && idx < chSchema.options.length) {
      return chSchema.options[idx]
    }
  }
  return typeof rawCh === 'string' ? rawCh : undefined
}

/**
 * Classifies an amp block into 4 gain-staging families while respecting baked-in multi-channel
 * Agoura `Channel` selection (e.g., Normal/Clean vs. Overdrive/Lead/Red):
 * - `cascaded_boutique`: Grammatico GSG100 (100W preamp-driven D-style with 4 serial stages; keep Master moderate)
 * - `modern_high_gain`: Preamp-driven modern high-gain heads (keep Master controlled; ChVol/Level sets loudness)
 * - `clean_headroom_master`: High-headroom clean guitar & bass amps
 * - `vintage_power_sag`: Non-master / power-tube driven vintage & boutique crunch amps (Plexi, SL100, Matchstick 30, Prosecutor, Tweed, AC30)
 */
export function classifyAmpGainTopology(
  modelId: string,
  params?: Record<string, unknown>
): AmpGainTopologyClass {
  const id = (modelId ?? '').trim()
  if (!id) return 'vintage_power_sag'
  if (/^HD2_(?:Amp|Preamp)GSG100$/i.test(id)) {
    return 'cascaded_boutique'
  }

  const chLabel = resolveAmpChannelLabel(id, params)
  if (chLabel) {
    const isCleanCh =
      /\b(?:clean|normal|nrm|green|jazz|rhythm\s*clean|ch\s*1)\b/i.test(chLabel) &&
      !/\b(?:lead|red|purple|blue|overdrive|od|dirty|hi[-\s]*gain|modern|crunch|jumped|bright)\b/i.test(
        chLabel
      )
    const isHighGainCh =
      /\b(?:lead|red|purple|blue|overdrive|od|dirty|hi[-\s]*gain|modern|extreme|ultra)\b/i.test(
        chLabel
      )
    if (isCleanCh) {
      return /(?:BritPlexi|Brit2203|BritSL100|BritJ45|Tweed|Essex|A30|Matchstick)/i.test(id)
        ? 'vintage_power_sag'
        : 'clean_headroom_master'
    }
    if (isHighGainCh && isAgouraAmpModel(id)) {
      return 'modern_high_gain'
    }
  }

  if (isModernHighGainAmpModel(id)) {
    return 'modern_high_gain'
  }
  if (
    isBassAmpModel(id) ||
    /(?:JazzRivet|USDouble|USTwin|USPrincess|USDeluxe|ArchetypeClean|CaliTexasCh1|MatchstickCh1|MailOrderTwin)/i.test(
      id
    )
  ) {
    return 'clean_headroom_master'
  }
  return 'vintage_power_sag'
}

export function isAmpBlockHighGainActive(
  modelId: string,
  params?: Record<string, unknown>
): boolean {
  return classifyAmpGainTopology(modelId, params) === 'modern_high_gain'
}

export function isOverdriveTightenerPedal(modelId: string): boolean {
  if (!modelId) return false
// [hx-v14-fx-and-e2e-v5-7c-s2]
  return /^(?:HD2_Dist(?:Scream808|StuporOD|HorizonDrive|Pillars|Minotaur|Teemah|HeirApparent|KinkyBoost|TopSecretOD|RockBoxBoost|VitalBoost)(?:Mono|Stereo)?|HD2_DM4Screamer)$/i.test(
    modelId.trim()
  )
}

/**
 * Stage 4D: True only when the user explicitly requests runaway delay self-oscillation or 100% feedback.
 */
export function userExplicitlyRequestsDelayOscillation(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  return /\b(?:self[-\s]*oscillat|oscillat(?:e|ing|ion)|runaway|infinite\s+feedback|100\s*%\s*feedback|feedback\s*(?:at|to|:|=)\s*(?:1\.0\b|100\b))\b/i.test(
    userText
  )
}

/**
 * Returns the maximum musical (non-runaway) delay feedback ratio for a model.
 * Cosmos Echo (RE-201 tape loop) enters self-oscillation around 0.50, whereas standard delays
 * stay controllable up to 0.85.
 */
export function getSafeDelayFeedbackCeiling(modelId: string): number {
  if (/CosmosEcho/i.test(modelId)) return 0.48
  return 0.85
}

/**
 * True when the user requests a tone recipe that intentionally relies on 180-degree parallel
 * phase cancellation at Merge/Join (`B Polarity: true`), such as Blooming Reverb, Through-Zero
 * Auto Flanger, Wild Lezlies, Talk Box, Customizable DIY Wah, or 1,640 Phase-Inverted Cabs.
 */
export function userRequestsPhaseInvertedRecipe(userText: string): boolean {
  if (!userText || !userText.trim()) return false
  return /\b(?:bloom(?:ing)?\s+reverb|through[-\s]*zero(?:\s+auto)?\s*flang|thru0\s*autoflange|wild\s+lezl(?:ie|ey)s?|talk\s*box|talkbox|customizable\s+(?:diy\s+)?wah|diy\s+wah|1,?640\s+cabs?|phase[-\s]*inverted\s+cabs?)\b/i.test(
    userText
  )
}

/**
 * Maps an `Agoura_Amp*` or `HD2_Amp*` head to its family-matched verified `HD2_CabMicIr_*WithPan` cab.
 */
export function resolveMatchingDefaultCabForAmp(
  ampModelId: string,
  targetVersion?: string
): string {
  const low = ampModelId.toLowerCase()
  let candidate = 'HD2_CabMicIr_4x12BritV30WithPan'
  if (low.includes('b15') || low.includes('tuckngo')) {
    candidate = 'HD2_CabMicIr_1x15AmpegB15WithPan'
  } else if (low.includes('calibass') || low.includes('cali400')) {
    candidate = 'HD2_CabMicIr_6x10CaliPowerWithPan'
  } else if (low.includes('gcougar')) {
    candidate = 'HD2_CabMicIr_4x10GardenWithPan'
  } else if (low.includes('busyone')) {
    candidate = 'HD2_CabMicIr_1x12EpicenterWithPan'
  } else if (low.includes('agua')) {
    candidate = 'HD2_CabMicIr_4x10AmpegProWithPan'
  } else if (
    low.includes('svt') ||
    low.includes('svbeast') ||
    low.includes('ampeg') ||
    low.includes('woodyblue') ||
    low.includes('delsol') ||
    low.includes('mandarinbass') ||
    low.includes('mandarinplus200') ||
    low.includes('megabass')
  ) {
    candidate = 'HD2_CabMicIr_8x10SVTAVWithPan'
  } else if (low.includes('a15') || low.includes('essex15')) {
    candidate = 'HD2_CabMicIr_1x12BlueBellWithPan'
  } else if (low.includes('essex') || low.includes('a30') || low.includes('fawn')) {
    candidate = 'HD2_CabMicIr_2x12SilverBellWithPan'
  } else if (low.includes('match')) {
    candidate = 'HD2_CabMicIr_2x12MatchG25WithPan'
  } else if (low.includes('princess')) {
    candidate = 'HD2_CabMicIr_1x10USPrincessWithPan'
  } else if (low.includes('5wtweed') || low.includes('smalltweed') || low.includes('champ')) {
    candidate = 'HD2_CabMicIr_1x8SmallTweedWithPan'
  } else if (low.includes('usluxe') || low.includes('usdeluxe') || low.includes('grammatico') || low.includes('fullerton')) {
    candidate = 'HD2_CabMicIr_1x12USDeluxeWithPan'
  } else if (low.includes('ussuper')) {
    candidate = 'HD2_CabMicIr_4x10USSuperWithPan'
  } else if (low.includes('tweed') || low.includes('dripbass') || low.includes('dripman')) {
    candidate = 'HD2_CabMicIr_4x10TweedP10RWithPan'
  } else if (low.includes('usdouble') || low.includes('jazz')) {
    candidate = 'HD2_CabMicIr_2x12DoubleC12NWithPan'
  } else if (low.includes('whowatt')) {
    candidate = 'HD2_CabMicIr_4x12WhoWatt100WithPan'
  } else if (low.includes('mandarin')) {
    candidate = 'HD2_CabMicIr_4x12MandarinWithPan'
  } else if (low.includes('solid') || low.includes('solo')) {
    candidate = 'HD2_CabMicIr_4x12SoloLeadEMWithPan'
  } else if (low.includes('cali') || low.includes('rectif') || low.includes('2cplus')) {
    candidate = 'HD2_CabMicIr_4x12CaliV30WithPan'
  } else if (
    low.includes('german') ||
    low.includes('uber') ||
    low.includes('revv') ||
    low.includes('panama') ||
    low.includes('omega') ||
    low.includes('angl') ||
    low.includes('prosecutor')
  ) {
    candidate = 'HD2_CabMicIr_4x12UberV30WithPan'
  } else if (low.includes('plexi') || low.includes('sl100')) {
    candidate = 'HD2_CabMicIr_4x12Greenback25WithPan'
  }

  const entry = catalogState.models.get(candidate)
  if (entry && entry.verifiedParams && (!targetVersion || isModelAllowedForVersion(entry, targetVersion))) {
    return candidate
  }
  return 'HD2_CabMicIr_4x12BritV30WithPan'
}

function compareCatalogModels(a: HelixCatalogModel, b: HelixCatalogModel): number {
  const aInternal = isInternalNonSelectableModel(a.model) ? 1 : 0
  const bInternal = isInternalNonSelectableModel(b.model) ? 1 : 0
  if (aInternal !== bInternal) return aInternal - bInternal

  const aDrone = isFreeRunningOscillatorModel(a.model) ? 1 : 0
  const bDrone = isFreeRunningOscillatorModel(b.model) ? 1 : 0
  if (aDrone !== bDrone) return aDrone - bDrone

  const aPreferred =
    ((a.type === 'amp' || a.category === 'amp') && a.model.startsWith('Agoura_')) ||
    ((a.type === 'cab' || a.category === 'cab') &&
      a.model.startsWith('HD2_CabMicIr_') &&
      a.model.endsWith('WithPan'))
      ? 0
      : isStrippedAmpPreampModel(a.model)
        ? 2
        : 1
  const bPreferred =
    ((b.type === 'amp' || b.category === 'amp') && b.model.startsWith('Agoura_')) ||
    ((b.type === 'cab' || b.category === 'cab') &&
      b.model.startsWith('HD2_CabMicIr_') &&
      b.model.endsWith('WithPan'))
      ? 0
      : isStrippedAmpPreampModel(b.model)
        ? 2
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
  [['dumble', 'overdrive special', 'ods', 'two-rock', 'two rock'], ['litigator', 'prosecutor', 'grammatico', 'gsg']],
  [['matchless', 'dc30', 'dc-30', 'matchstick'], ['matchstick']],
  [['orange', 'rockerverb', 'mandarin rock'], ['mandarin']],
  [['granophyre', 'omega ampworks'], ['omegagrano']],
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
  [['rat', 'proco rat'], ['vermin', 'ratatouille']],
  [['life pedal', 'sunn'], ['ratatouille']],
  [['big muff', 'muff', '73 rams'], ['triangle', 'ramshead', 'bighorn']],
  [['fuzz face'], ['arbitrator']],
  [['tone bender', 'mkii'], ['ballistic', 'bender']],
  [['bosstone', 'jordan bosstone'], ['pocket']],
  [['octavia', 'tycobrahe', 'octave fuzz'], ['tycoctavia', 'wringer', 'clawthorn']],
  [['rangemaster', 'treble booster'], ['deranged']],
  [['zendrive', 'hermida'], ['dhyana']],
  [['tube driver', 'chandler', 'butler'], ['valvedriver']],
  [['sd-9', 'sd9', 'maxon', 'sonic distortion'], ['hedgehog']],
  [['ds-1', 'ds1', 'boss ds'], ['deez']],
  [['sd-1', 'sd1', 'super overdrive'], ['stupor']],
  [['red llama'], ['alpaca']],
  [['dod 250', 'preamp 250'], ['topsecret']],
  [['hm-2', 'hm2', 'swedish'], ['chainsaw']],
  [['precision drive', 'horizon'], ['horizon']],
  [['carvin', 'legacy drive', 'vld1'], ['legendary']],
  [['ep booster', 'xotic ep'], ['kinky']],
  [['fuzz factory', 'zvex'], ['industrial']],
  [['fz-2', 'garbage fuzz'], ['wringer']],
  [['harmonic antagonizer', 'subdecay'], ['xenomorph']],
  [['darkglass', 'b7k', 'microtubes'], ['obsidian']],
  [['sansamp', 'bass driver'], ['zeroamp', 'obsidian']],
  [['ampeg scrambler', 'scrambler'], ['scrambler']],
  [['battering ram', 'wounded paw'], ['clawthorn']],
  [['roctave', 'sub octave fuzz'], ['suboct', 'clawthorn']],
  [['bit crusher', '8-bit', 'lofi'], ['bitcrusher']],
  [['dyna comp', 'dynacomp', 'mxr comp', 'ross comp'], ['redsqueeze', 'deluxecomp']],
  [['la-2a', 'la2a', 'teletronix', 'optical comp'], ['lastudio', 'optocomp']],
  [['sp compressor', 'xotic sp'], ['kinkycomp']],
  [['ashly', 'leveling amp'], ['rochester']],
  [['multiband comp', 'multi-band comp', '3 band comp', 'targeting eq'], ['3bandcomp']],
  [['isp decimator', 'decimator', 'hiss filter', 'precision gate'], ['horizongate', 'hardgate']],
  [['slow gear', 'sg-1', 'auto swell', 'volume swell'], ['autoswell']],
  [['mesa eq', '5-band eq', 'mark iv eq', 'v-curve eq', 'cali q'], ['caliq']],
  [['mxr 10-band', '10 band eq', '10-band eq'], ['10band']],
  [['tilt eq'], ['tilt']],
  [['ac-2', 'ac-3', 'boss ac', 'acoustic simulator', 'acoustic sim'], ['acousgtrsim']],
  [['ocd'], ['compulsive']],
  [['cry baby', 'crybaby', 'dunlop', 'vox wah', 'v846', 'clyde'], ['wah', 'wahukwah846', 'wahvettawah']],
  [['mu-tron', 'mutron', 'q-tron', 'qtron', 'envelope filter', 'auto wah', 'autowah'], ['filtermutantfilter', 'filterautofilter', 'filtermysterfilter']],
  [['murf', 'moog filter', 'step filter', 'sequencer filter', 'asheville'], ['filterashevillepattrn']],
  [['dynamic hall', 'motion reverb', 'lexicon hall'], ['reverbrotating']],
  [['spring reverb', 'surf reverb', 'drip reverb', 'hot springs'], ['reverbhxspring', '63spring']],
  [['shimmer reverb', 'octave reverb', 'plateaux'], ['reverbplateaux', 'reverbglitz']],
  [['cloud reverb', 'bloom reverb', 'glitz', 'searchlights'], ['reverbglitz', 'reverbsearchlights', 'reverbdoubletank']],
  [['stereo width', 'stereo widener', 'stereo imager'], ['volpanstereowidth', 'volpanstereoimager']],
  [['whammy', 'digitech whammy', 'pitch wham', 'poly wham', 'dive bomb'], ['pitchpitchwham', 'polywham']],
  [['poly capo', 'virtual capo', 'drop tune', 'detune pedal', 'capo'], ['polydowntune', 'polypitch']],
  [['poly pitch', 'pedal steel', 'pitch glide'], ['polypitch']],
  [['harmonizer', 'harmony', 'twin harmony', 'dual pitch', 'simple pitch', 'octaver'], ['pitchtwinharmony', 'pitchdualpitch', 'pitchsimplepitch']],
  [['guitar synth', '3 osc synth', 'synth lead', 'synth bass'], ['synthsubtractive']],
  [['drone generator', '3 note generator', '4 osc generator', 'tamboura'], ['synth3notegenerator', 'synth4oscgenerator']],
  [['ampeg svt', 'svt-4', 'svt 4 pro', 'svt4'], ['ampsvt4pro', 'ampsvbeastnrm']],
  [['ampeg b-15', 'b-15n', 'b15', 'portaflex', 'flip top', 'fliptop'], ['ampampegb15nf66']],
  [['acoustic 360', 'woody blue', 'jaco bass'], ['ampwoodyblue']],
  [['aguilar', 'db 751', 'db751', 'agua 51'], ['ampagua51']],
  [['gallien-krueger', 'gallien krueger', 'gk 800rb', '800rb', 'cougar 800'], ['ampgcougar800']],
  [['mesa bass', 'bass 400', 'cali 400', 'cali bass'], ['ampcali400ch1', 'ampcalibass']],
  [['sunn coliseum', 'del sol 300'], ['ampdelsol300']],
  [['pearce bc-1', 'busy one', 'billy sheehan'], ['ampbusyonech1']],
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
  [['memory man', 'deluxe memory man', 'dmm'], ['elephant']],
  [['space echo', 're-201', 're201', 'roland tape'], ['cosmos']],
  [['tape delay', 'echoplex', 'ep-3', 'maestro', 'cornish'], ['transistor', 'cosmos', 'adt']],
  [['crisscross', 'criss-cross', 'crossfeed', 'cross-feed'], ['crisscross']],
  [['2290', 'tc 2290', 'sdd-3000', 'sde-3000', 'vintage digital'], ['vintagedigital', 'crisscross', 'dualdelay']],
  [['ducked delay', 'dynamic delay', 'ducking delay'], ['ducked']],
  [['reverse delay', 'backwards delay'], ['reverse']],
  [['multitap', 'multi-tap', 'virtual room'], ['multitap']],
  [['sweep echo', 'filter delay'], ['sweepecho', 'multipass']],
  [['multi pass', 'multipass', 'bandpass delay', 'resonator delay'], ['multipass']],
  [['pitch echo', 'bell tree'], ['delaypitch']],
  [['harmony delay'], ['harmonydelay']],
  [['glitch delay', 'microcosm', 'count to 5', 'ct5', 'stutter delay'], ['delayglitch', 'glitch']],
  [['euclidean', 'polyrhythm delay'], ['euclidean']],
  [['ce-1', 'ce-2', 'boss ce'], ['70schorus', 'trinity', 'plasti']],
  [['tri-stereo', 'tristereo', 'dytronics', '80s rack chorus'], ['trinity']],
  [['arion', 'sch-1', 'sch-z'], ['plasti']],
  [['vb-2', 'boss vibrato'], ['bubble']],
  [['uni-vibe', 'univibe', 'shin-ei'], ['ubiquitous']],
  [['mercator', 'cartographer pedal'], ['mercator']],
  [['box of rock', 'rock box', 'z.vex box'], ['rockbox']],
  [['portabox', 'portastudio', 'jhs 424', 'tascam 424', '424 gain'], ['portabox', '424']],
  [['essex vibe', 'ac30 vibrato', 'ac-30 vibrato', 'vib-trem'], ['essexvibe']],
  [['dimension w', 'dc-2w', 'dc2w', 'waza chorus', 'dimension c', 'dimension d', 'sdd-320'], ['dimensionw', 'dimension']],
  [['phase 90', 'mxr phase', 'script phase'], ['scriptmod', 'deluxephaser']],
  [['small stone', 'ehx phaser'], ['pebble']],
  [['electric mistress', 'deluxe mistress'], ['courtesan']],
  [['mxr flanger', 'm117', 'evh flanger'], ['grayflanger']],
  [['a/da flanger', 'ada flanger'], ['harmonicflanger']],
  [['leslie', 'vibratone', 'rotary speaker'], ['122rotary', '145rotary', 'viberotary']],
  [['tape saturation', 'studer', 'ampex', 'reel to reel', 'retro reel'], ['retroreel']],
  [['double tracker', 'mimiq', 'double take', 'adt'], ['doubledouble', 'doubletake', 'chorus']],
  [['spring', 'flint'], ['spring']],
  [['la-2a', 'dynacomp'], ['lastudio', 'redsqueeze', 'rochester']],
  [['acoustic sim', 'acoustic guitar', 'acoustic simulator', 'piezo', 'jumbo'], ['acousgtrsim']],
  [['ebow', 'e-bow', 'freakout', 'freqout', 'feedbacker', 'feedback on demand', 'harmonic feedback'], ['feedbacksim']],
  [['freeze', 'note freeze', 'chord freeze', 'poly sustain', 'polysustain', 'hold chord'], ['polysustain']],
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
  'odmaster',
  'attenuator',
  'depth',
  'ch1drive',
  'ch2drive',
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
  'sag',
  'ripple',
  'zprepost',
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
  'bright1',
  'bright2',
  'brightcap',
  'ch2tone',
  'deck2pol',
  'era',
  'fuzztype',
  'nfb',
  'stages',
  'version',
  'voice',
  'irdata',
  'jack',
  'leadbright',
  'mode',
  'prepost',
  'retrigger',
  'shapevoice1',
  'shapevoice2',
  'shapevoice3',
  'smart',
])

const CONTINUOUS_NUMERIC_PARAM_NAMES = new Set([
  'distance',
  'level',
  'time',
  'delay',
  'pan',
  'pedal',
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
  'ch vol',
  'leadmaster',
  'leaddrive',
  'normdrv',
  'brightdrv',
  'ch1drive',
  'ch2drive',
  'oddrive',
  'odlevel',
  'odmaster',
  'attenuator',
  'gain1',
  'gain2',
  'mastervol',
  'volume',
  'volume1',
  'sag',
  'ripple',
  'hum',
  'bias',
  'biasx',
  'hype',
  'zprepost',
  'body',
  'top',
  'shimmer',
  'sensitivity',
  'peakreduction',
  'sustain',
  'blend',
  'spread',
  'crossfeed',
  'wowflutter',
  'phasing',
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
    } else if (model?.type === 'output' && lowerName === 'gain') {
      minBound = -120
      maxBound = 20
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

const NORMALIZED_VOLUME_KNOB_NAMES = new Set([
  'level',
  'output',
  'chvol',
  'ch vol',
  'master',
  'mastervol',
  'volume',
  'volume1',
])

/**
 * Returns true when a negative number (e.g. -3, -8.5 dB) is passed to a normalized [0..1]
 * volume/level knob (such as HD2_DistScream808Mono.Level) rather than a signed dB parameter.
 * Without this guard, clamping negative dB values to minBound=0 silently mutes the block.
 */
export function isNormalizedLevelNegativeDbMistake(
  paramName: string,
  schema: HelixParamSchema,
  num: number,
  model?: HelixCatalogModel
): boolean {
  if (!Number.isFinite(num) || num >= 0) return false
  if (schema.valueType === 'boolean' || schema.valueType === 'string') return false
  if (Array.isArray(schema.options) && schema.options.length >= 2) return false
  if (schema.unit?.toLowerCase() === 'db') return false
  if (schema.displayMin === -100 && schema.displayMax === 100) return false
  if (!NORMALIZED_VOLUME_KNOB_NAMES.has(paramName.toLowerCase())) return false
  const { minBound, maxBound } = resolveNumericBounds(paramName, schema, model)
  return minBound === 0 && maxBound === 1 && isContinuousNumericParam(paramName, schema)
}

export function getSafeDefaultParamValue(
  model: HelixCatalogModel,
  paramName: string,
  schema: HelixParamSchema
): number | boolean | string | undefined {
  const isSplitOrJoin = model.type === 'split' || model.type === 'join'
  if (schema.valueType === 'boolean' || schema.valueType === 'string') {
    if (isSplitOrJoin && paramName === 'enable') {
      return true
    }
    if (
      isSplitOrJoin &&
      (typeof schema.rawDefault === 'boolean' || typeof schema.rawDefault === 'string')
    ) {
      return schema.rawDefault
    }
    if (
      model.model === 'HX2_ImpulseResponseWithPan' &&
      paramName === 'Polarity' &&
      schema.valueType === 'boolean'
    ) {
      return typeof schema.sampleValue === 'boolean' ? schema.sampleValue : false
    }
    return schema.sampleValue
  }
  if (isSplitOrJoin && typeof schema.rawDefault === 'number' && Number.isFinite(schema.rawDefault)) {
    return schema.rawDefault
  }

  const { minBound, maxBound } = resolveNumericBounds(paramName, schema, model)
  let num: number | undefined =
    typeof schema.sampleValue === 'number' && Number.isFinite(schema.sampleValue)
      ? schema.sampleValue
      : undefined

  const lowerParam = paramName.toLowerCase()
  const isAmp = model.type === 'amp' || model.category === 'amp'
  const isCab = model.type === 'cab' || model.category === 'cab'
  const isDelay = model.type === 'delay' || model.category === 'delay'
  const isReverb = model.type === 'reverb' || model.category === 'reverb'
  const isZeroOcc = (model.occurrences ?? 0) === 0
  const isNormalizedZeroToOne = minBound === 0 && maxBound === 1
  const hasPositiveRawDefault =
    typeof schema.rawDefault === 'number' &&
    Number.isFinite(schema.rawDefault) &&
    schema.rawDefault > 0

  if (model.model === 'HX2_ImpulseResponseWithPan') {
    if (paramName === 'Pan') return 0.5
    if (paramName === 'Mix') return 1
    if (paramName === 'LowCut') return 80
    if (paramName === 'HighCut') return 20100
    if (paramName === 'Level') return -18
    if (paramName === 'Delay') return 0
    if (paramName === 'Polarity') return 0
  }

  if (
    isAmp &&
    (lowerParam === 'chvol' ||
      lowerParam === 'ch vol' ||
      (lowerParam === 'level' && isNormalizedZeroToOne)) &&
    (num === undefined || num === 0)
  ) {
    num = 0.7
  } else if (isCab && paramName === 'Pan') {
    num = 0.5
  } else if (isCab && paramName === 'Delay' && (num === undefined || num < 0)) {
    num = 0
  } else if (isZeroOcc && (num === undefined || num === 0)) {
    if (
      isAmp &&
      (lowerParam === 'master' || lowerParam === 'leadmaster' || lowerParam === 'mastervol')
    ) {
      num = 0.7
    } else if (
      ['Bass', 'Mid', 'Treble', 'Presence', 'Bias', 'Drive', 'Gain', 'Tone', 'Output'].includes(
        paramName
      ) ||
      (isAmp &&
        (lowerParam === 'leaddrive' || lowerParam === 'normdrv' || lowerParam === 'brightdrv'))
    ) {
      num = 0.5
    } else if (paramName === 'Mix') {
      num = 0.35
    } else if (paramName === 'Feedback') {
      num = 0.3
    } else if (isDelay && (paramName === 'Time' || paramName === 'TimeA' || paramName === 'TimeB')) {
      num = hasPositiveRawDefault
        ? (schema.rawDefault as number)
        : paramName === 'TimeB'
          ? 0.5
          : 0.4
    } else if (isReverb && (paramName === 'Decay' || paramName === 'Dwell')) {
      num = hasPositiveRawDefault
        ? (schema.rawDefault as number)
        : typeof maxBound === 'number' && maxBound > 1
          ? 2.2
          : 0.5
    } else if (isCab && paramName === 'Distance') {
      num = 2.5
    } else if (isCab && paramName === 'LowCut') {
      num = 80
    } else if (isCab && paramName === 'HighCut') {
      num = 8500
    } else if (
      (isReverb || isDelay) &&
      paramName === 'LowCut' &&
      typeof maxBound === 'number' &&
      maxBound >= 200
    ) {
      num =
        hasPositiveRawDefault && (schema.rawDefault as number) >= 20
          ? (schema.rawDefault as number)
          : isReverb
            ? 100
            : 80
    } else if (paramName === 'HighCut' && typeof maxBound === 'number' && maxBound >= 1000) {
      num =
        hasPositiveRawDefault && (schema.rawDefault as number) >= 1000
          ? (schema.rawDefault as number)
          : 8000
    } else if (isNormalizedZeroToOne && NORMALIZED_VOLUME_KNOB_NAMES.has(lowerParam)) {
      num =
        hasPositiveRawDefault && (schema.rawDefault as number) >= 0.35
          ? (schema.rawDefault as number)
          : 0.65
    } else if (
      isNormalizedZeroToOne &&
      hasPositiveRawDefault &&
      !(Array.isArray(schema.options) && schema.options.length >= 2)
    ) {
      num = schema.rawDefault as number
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

const SEARCH_TOKEN_SYNONYMS: Record<string, string[]> = {
  compressor: ['compressor', 'comp'],
  comp: ['comp', 'compressor'],
  overdrive: ['overdrive', 'dist', 'distortion', 'drive'],
  distortion: ['distortion', 'dist'],
  british: ['british', 'brit'],
  brit: ['brit', 'british'],
  matchless: ['matchless', 'matchstick', 'match'],
  marshall: ['marshall', 'brit', 'plexi'],
  jcm800: ['jcm800', '2203', '2204'],
  'dc-30': ['dc-30', 'dc30', 'matchstick', '30'],
  dc30: ['dc30', 'dc-30', 'matchstick', '30'],
  cab: ['cab', 'cabinet', 'cabmicir'],
  cabinet: ['cabinet', 'cab', 'cabmicir'],
  chorus: ['chorus', 'modulation'],
  plate: ['plate', 'dynplate'],
  crisscross: ['crisscross', 'criss'],
  acoustic: ['acoustic', 'acousgtrsim', 'acous'],
  acousticsim: ['acousgtrsim', 'acoustic'],
  sim: ['sim', 'acousgtrsim', 'feedbacksim'],
  piezo: ['piezo', 'acousgtrsim'],
  ebow: ['feedbacksim', 'ebow'],
  feedbacker: ['feedbacksim', 'feedbacker'],
  freakout: ['feedbacksim', 'freakout'],
  freqout: ['feedbacksim', 'freqout'],
  freeze: ['polysustain', 'freeze'],
}

const VENDOR_PREFIX_SEARCH_TOKENS = new Set([
  'hd2',
  'hx2',
  'vic',
  'agoura',
  'l6spb',
  'p35',
  'c63',
])

const GENERIC_CATEGORY_SEARCH_TOKENS = new Set([
  'amp',
  'amplifier',
  'head',
  'cab',
  'cabinet',
  'ir',
  'pedal',
  'effect',
  'fx',
  'overdrive',
  'distortion',
  'compressor',
  'delay',
  'reverb',
  'chorus',
  'modulation',
  'eq',
  'pitch',
  'wah',
])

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

  const rawTokens = q ? q.split(/[\s_]+/).filter(Boolean) : []
  const expandTokenVariants = (tok: string): string[] => SEARCH_TOKEN_SYNONYMS[tok] ?? [tok]

  const eligible: Array<{ model: HelixCatalogModel; haystack: string }> = []
  const seenIds = new Set<string>()
  const directMatchIds = new Set<string>()
  const results: HelixCatalogModel[] = []

  for (const m of catalogState.models.values()) {
    if (q && isInternalNonSelectableModel(m.model)) continue
    if (category && m.category !== category) continue
    if (verifiedOnly && !m.verifiedParams) continue
    if (targetVersion && !isModelAllowedForVersion(m, targetVersion)) continue
    const modelLower = m.model.toLowerCase()
    const nameLower = m.displayName ? m.displayName.toLowerCase() : ''
    const basedOnLower = m.basedOn ? m.basedOn.toLowerCase() : ''
    const haystack = `${modelLower} ${nameLower} ${basedOnLower} ${m.category.toLowerCase()}`
    eligible.push({ model: m, haystack })

    const isDirectSubstring = Boolean(
      q && (modelLower.includes(q) || nameLower.includes(q) || basedOnLower.includes(q))
    )
    if (
      !q ||
      isDirectSubstring ||
      extraTerms.some(
        (term) =>
          modelLower.includes(term) || nameLower.includes(term) || basedOnLower.includes(term)
      )
    ) {
      if (isDirectSubstring) directMatchIds.add(m.model)
      seenIds.add(m.model)
      results.push(m)
    }
  }

  if (rawTokens.length >= 2) {
    const matchesAllTokens = (haystack: string, tokens: string[]): boolean =>
      tokens.length > 0 &&
      tokens.every((tok) => expandTokenVariants(tok).some((variant) => haystack.includes(variant)))

    for (const { model, haystack } of eligible) {
      if (!seenIds.has(model.model) && matchesAllTokens(haystack, rawTokens)) {
        seenIds.add(model.model)
        results.push(model)
      }
    }

    if (results.length === 0) {
      const noVendorTokens = rawTokens.filter((t) => !VENDOR_PREFIX_SEARCH_TOKENS.has(t))
      const coreTokens = noVendorTokens.filter((t) => !GENERIC_CATEGORY_SEARCH_TOKENS.has(t))
      const fallbackTokens = coreTokens.length > 0 ? noVendorTokens : []
      if (fallbackTokens.length > 0) {
        for (const { model, haystack } of eligible) {
          if (matchesAllTokens(haystack, fallbackTokens)) {
            seenIds.add(model.model)
            results.push(model)
          }
        }
      }
      if (results.length === 0 && coreTokens.length > 0 && coreTokens.length < noVendorTokens.length) {
        for (const { model, haystack } of eligible) {
          if (matchesAllTokens(haystack, coreTokens)) {
            seenIds.add(model.model)
            results.push(model)
          }
        }
      }
    }
  }

  const queryWantsBass =
    Boolean(q) &&
    /\b(?:bass|svt|ampeg|aguilar|agua|b[-\s]*15|tuckngo|woody|cougar|800rb|delsol|epicenter|epifani|garden|eden|calipower|cali\s*400)\b/i.test(
      q
    ) &&
    !/\bbassman\b/i.test(q)

  return results.sort((a, b) => {
    if (directMatchIds.size > 0) {
      const aDirect = directMatchIds.has(a.model) ? 0 : 1
      const bDirect = directMatchIds.has(b.model) ? 0 : 1
      if (aDirect !== bDirect) return aDirect - bDirect
    }
    if (q && (category === 'amp' || category === 'cab')) {
      const aIsBass = category === 'amp' ? isBassAmpModel(a.model) : isBassCabModel(a.model)
      const bIsBass = category === 'amp' ? isBassAmpModel(b.model) : isBassCabModel(b.model)
      if (aIsBass !== bIsBass) {
        return queryWantsBass ? (aIsBass ? -1 : 1) : aIsBass ? 1 : -1
      }
    }
    return compareCatalogModels(a, b)
  })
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
  if (
    matchedIdx < 0 &&
    paramName.toLowerCase() === 'mic' &&
    model &&
    (model.type === 'cab' || model.category === 'cab')
  ) {
    // Match real-world mic model strings (e.g. "SM57" -> "57 Dynamic", "MD421" -> "421 Dynamic",
    // "SM7B" -> "7 Dynamic", "R121" -> "121 Ribbon", "E906" -> "906 Dynamic", "C414" -> "414 Cond",
    // "U47" -> "47 Cond FET", "U67" -> "67 Cond") against each option's leading model code.
    const strippedMicCode = target
      .replace(/[-+]/g, '')
      .replace(
        /^(?:shure|sennheiser|royer|neumann|akg|beyerdynamic|audix|coles|heilsound|heil|aea|electrovoice|ev)/,
        ''
      )
      .replace(/^(?:sm|md|km|re|at|pr|beta|b|e|r|m|c|u)/, '')
      .replace(/^d(?=\d{2,})/, '')
      .replace(/(?:tg|tlii|buls|xls|fet|xl|ii|a|b|u)$/, '')
    if (strippedMicCode) {
      const codeHits: number[] = []
      for (let idx = 0; idx < schema.options.length; idx++) {
        const leadingToken = norm(schema.options[idx].split(/\s+/)[0] ?? '')
        if (leadingToken && leadingToken === strippedMicCode) {
          codeHits.push(idx)
        }
      }
      if (codeHits.length === 1) {
        matchedIdx = codeHits[0]
      }
    }
  }
  if (matchedIdx < 0 && model?.model === 'VIC_FeedbackSim') {
    const cleanTarget = rawVal.toLowerCase().replace(/[^a-z0-9]/g, '')
    if (paramName === 'FeedbackType') {
      const fbTypeAlias: Record<string, number> = {
        octavebelow: 0,
        suboctave: 0,
        '1octavebelow': 0,
        fundamental: 1,
        octaveup: 2,
        '1octaveup': 2,
        octaveandafifth: 3,
        octaveandafifthup: 3,
        octave5th: 3,
        twooctavesup: 4,
        '2octavesup': 4,
        midlo: 8,
        midtolow: 8,
        hilo: 9,
        hightolow: 9,
        fromhightolow: 9,
        randomtrigger: 10,
        rndmtrigger: 10,
        randomonset: 11,
        rndmonset: 11,
      }
      if (cleanTarget in fbTypeAlias) matchedIdx = fbTypeAlias[cleanTarget]
    } else if (paramName === 'DryCtrl') {
      if (cleanTarget === 'alwayson' || cleanTarget === 'alwayskill' || cleanTarget === 'ebow') {
        matchedIdx = 2
      } else if (cleanTarget === 'onwhenengaged' || cleanTarget === 'engaged') {
        matchedIdx = 1
      }
    } else if (paramName === 'Retrigger') {
      if (cleanTarget === 'retrigger' || cleanTarget === 'on' || cleanTarget === 'trigger') {
        matchedIdx = 1
      } else if (cleanTarget === 'off' || cleanTarget === 'none') {
        matchedIdx = 0
      }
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

export interface WhammyPitchModelSpec {
  heelKey: string
  toeKey: string
  posKey: string
  minSemitone: number
  maxSemitone: number
}

const WHAMMY_PITCH_MODEL_SPECS: Record<string, WhammyPitchModelSpec> = {
  L6SPB_PolyWham: {
    heelKey: 'HeelShift',
    toeKey: 'ToeShift',
    posKey: 'Position',
    minSemitone: -36,
    maxSemitone: 24,
  },
  HD2_PitchPitchWhamMono: {
    heelKey: 'Heel',
    toeKey: 'Toe',
    posKey: 'Pedal',
    minSemitone: -24,
    maxSemitone: 24,
  },
  HD2_PitchPitchWhamStereo: {
    heelKey: 'Heel',
    toeKey: 'Toe',
    posKey: 'Pedal',
    minSemitone: -24,
    maxSemitone: 24,
  },
}

export function getWhammyPitchSpec(modelId: string): WhammyPitchModelSpec | undefined {
  return WHAMMY_PITCH_MODEL_SPECS[modelId]
}

/**
 * Returns true ONLY when the user explicitly requests an equally distributed / symmetric
 * floating whammy-bar setup centered at 0 semitones (e.g. "-12 to +12", "-6 to +6",
 * "equally distributed", "floating whammy bar", "center position is original pitch").
 */
export function userRequestsSymmetricWhammyBar(text: string): boolean {
  if (!text || !text.trim()) return false
  const lower = text.toLowerCase()

  if (
    /\b(equally\s+distributed|symmetric(?:al)?\s*(?:whammy|pitch|heel|toe|bend|range|bar|sweep)|(?:whammy|pitch|heel|toe)\b.{0,30}\bsymmetric(?:al)?|floating\s+(?:whammy|tremolo|bridge|bar)|center\s*(?:position|point|pitch|zero)\b.{0,30}\b(?:original|dry|unison|0|zero)|like\s+a\s+(?:real\s+)?whammy\s+bar)\b/i.test(
      lower
    ) ||
    /(?:50%|0\.5)(?!\d).{0,30}\b(?:original|dry|unison|center|zero|0\s*semitone)/i.test(lower)
  ) {
    return true
  }

  // Match explicit opposite equal semitone bounds such as "-12 to +12", "-12 to 12", "-6/+6", "Heel -12 and Toe +12"
  const symRangeMatch =
    /(?<!\d)-(\d{1,2})\s*(?:st|semitones?)?\s*(?:to|and|\/|~|through|thru)\s*\+?(\d{1,2})\b/i.exec(
      lower
    ) ??
    /\bheel(?:\s*shift)?\s*[:=]?\s*-(\d{1,2})\b.{0,24}\btoe(?:\s*shift)?\s*[:=]?\s*\+?(\d{1,2})\b/i.exec(
      lower
    )
  if (symRangeMatch) {
    const neg = Number(symRangeMatch[1])
    const pos = Number(symRangeMatch[2])
    if (Number.isInteger(neg) && neg >= 1 && neg <= 24 && neg === pos) {
      return true
    }
  }

  return false
}

/**
 * Returns true ONLY when the user explicitly asks to keep the Whammy pedal parked in its
 * dry/unshifted position (0 semitones) until swept manually with an expression pedal.
 */
// [hx-48block-negated-wdw-guard-v4]
export function userRequestsWdwTopology(text: string): boolean {
  if (!text || !text.trim()) return false
  const wdwRe =
    /\b(wet\s*[\/\-]\s*dry\s*[\/\-]\s*wet|w\s*\/\s*d\s*\/\s*w|\bwdw\b|3[\s-]*bus\s+(?:parallel\s+)?wet|kill[\s-]*dry\s+wet[\s\/\-]*dry)\b/gi
  const negPrefixRe =
    /(?:\b(?:not|no|without|avoid|skip|never)\b|\brather\s+than\b|\binstead\s+of\b|\bdo\s+not\s+use\b|\bdon't\s+use\b)[^.;\n]{0,45}$/i
  let hasPositiveHit = false
  let m: RegExpExecArray | null
  while ((m = wdwRe.exec(text)) !== null) {
    const prefix = text.slice(Math.max(0, m.index - 55), m.index)
    if (!negPrefixRe.test(prefix)) {
      hasPositiveHit = true
      break
    }
  }
  return hasPositiveHit
}

export function userRequestsWhammyDryStart(text: string): boolean {
  if (!text || !text.trim()) return false
  return /\b(start\s+(?:dry|unshifted|at\s+heel|at\s+0|bypassed)|park(?:ed)?\s+(?:dry|unshifted|at\s+heel|at\s+0)|keep\s+(?:the\s+)?(?:pedal|position)\s+(?:at\s+)?(?:0|heel|dry)|leave\s+(?:it\s+)?(?:dry|unshifted))\b/i.test(
    text
  )
}

export interface ReconcileWhammyOptions {
  allowSymmetricCenter?: boolean
  allowParkedDry?: boolean
  explicitKeys?: ReadonlySet<string>
  warnings?: string[]
}

/**
 * Enforces whole-integer Whammy Heel/Toe pitch semantics:
 * - Standard mode (default): ONE endpoint MUST always be `0` (original pitch) and the other holds
 *   the integer target semitone shift (-36..+24 on PolyWham, -24..+24 on PitchWhamMono/Stereo).
 * - Symmetric floating whammy-bar mode (`allowSymmetricCenter: true`, manual opt-in only):
 *   Allows equal opposite integer offsets around `0` (`Heel = -N`, `Toe = +N`) centered at `0.5`
 *   so 50% pedal position plays original guitar pitch.
 */
export function reconcileWhammyPitchParams(
  modelId: string,
  params: Record<string, unknown>,
  options: ReconcileWhammyOptions = {}
): Record<string, unknown> {
  const spec = getWhammyPitchSpec(modelId)
  if (!spec) return params

  const out: Record<string, unknown> = { ...params }
  const { heelKey, toeKey, posKey, minSemitone, maxSemitone } = spec
  const clampSemi = (v: number) => Math.min(maxSemitone, Math.max(minSemitone, Math.round(v)))
  const parsePos = (raw: unknown, fallback: number): number => {
    const n = typeof raw === 'number' ? raw : Number(raw)
    if (!Number.isFinite(n)) return fallback
    if (n > 1 && n <= 10) return Number((n / 10).toFixed(4))
    if (n > 10 && n <= 100) return Number((n / 100).toFixed(4))
    return Math.min(1, Math.max(0, Number(n.toFixed(4))))
  }

  const rawHeel = typeof out[heelKey] === 'number' ? (out[heelKey] as number) : Number(out[heelKey])
  const rawToe = typeof out[toeKey] === 'number' ? (out[toeKey] as number) : Number(out[toeKey])
  let heel = Number.isFinite(rawHeel) ? clampSemi(rawHeel) : 0
  let toe = Number.isFinite(rawToe) ? clampSemi(rawToe) : 0
  let pos = parsePos(out[posKey], options.allowSymmetricCenter ? 0.5 : 1)

  const explicit = options.explicitKeys
  const explicitHeel = Boolean(explicit?.has(heelKey))
  const explicitToe = Boolean(explicit?.has(toeKey))
  const explicitPos = Boolean(explicit?.has(posKey))

  if (options.allowSymmetricCenter) {
    const symMax = Math.min(Math.abs(minSemitone), maxSemitone)
    if (heel < 0 && toe > 0 && Math.abs(heel) === Math.abs(toe)) {
      const n = Math.min(symMax, Math.abs(toe))
      heel = -n
      toe = n
    } else {
      let n = 12
      if (explicitHeel && !explicitToe && heel !== 0) {
        n = Math.min(symMax, Math.abs(heel))
      } else if (explicitToe && !explicitHeel && toe !== 0) {
        n = Math.min(symMax, Math.abs(toe))
      } else if (heel !== 0 && toe !== 0) {
        n = Math.min(symMax, Math.min(Math.abs(heel), Math.abs(toe)))
      } else if (heel !== 0 || toe !== 0) {
        n = Math.min(symMax, Math.abs(heel !== 0 ? heel : toe))
      }
      heel = -n
      toe = n
      options.warnings?.push(
        `Configured ${modelId} in symmetric floating whammy-bar mode (${heelKey}=${heel}, ${toeKey}=${toe}, ${posKey}=0.5 center unison).`
      )
    }
    if (!explicitPos) {
      pos = 0.5
    }
    out[heelKey] = heel
    out[toeKey] = toe
    out[posKey] = pos
    return out
  }

  // Standard mode (default): guarantee at least one endpoint is anchored at 0 (original pitch)
  if (heel !== 0 && toe !== 0) {
    if (heel === toe) {
      const target = heel
      if (pos <= 0.5) {
        heel = target
        toe = 0
        pos = 0
      } else {
        heel = 0
        toe = target
        pos = 1
      }
      options.warnings?.push(
        `Anchored inactive ${modelId} endpoint to 0 semitones (${heelKey}=${heel}, ${toeKey}=${toe}, ${posKey}=${pos}).`
      )
    } else if (explicitHeel && !explicitToe) {
      toe = 0
      if (!explicitPos) pos = 0
      options.warnings?.push(
        `Anchored stale ${modelId} ${toeKey} to 0 semitones (${heelKey}=${heel}, ${toeKey}=0, ${posKey}=${pos}).`
      )
    } else if (explicitToe && !explicitHeel) {
      heel = 0
      if (!explicitPos) pos = 1
      options.warnings?.push(
        `Anchored stale ${modelId} ${heelKey} to 0 semitones (${heelKey}=0, ${toeKey}=${toe}, ${posKey}=${pos}).`
      )
    } else if (explicit !== undefined && !explicitHeel && !explicitToe && !explicitPos) {
      // Block enabled without explicit pitch or pedal parameters (e.g. template parked Heel:5, Toe:24, Pedal:0):
      // anchor resting Heel to 0 semitones and preserve the template's Toe shift.
      heel = 0
      options.warnings?.push(
        `Anchored stale ${modelId} ${heelKey} to 0 semitones (${heelKey}=0, ${toeKey}=${toe}).`
      )
    } else if (pos < 0.5) {
      toe = 0
      options.warnings?.push(
        `Enforced zero-anchored ${modelId} range (${heelKey}=${heel}, ${toeKey}=0, ${posKey}=${pos}); symmetric center-zero whammy requires explicit user request.`
      )
    } else {
      heel = 0
      if (pos === 0.5) pos = 1
      options.warnings?.push(
        `Enforced zero-anchored ${modelId} range (${heelKey}=0, ${toeKey}=${toe}, ${posKey}=${pos}); symmetric center-zero whammy requires explicit user request.`
      )
    }
  }

  // Standard mode auto-park: ensure Position/Pedal activates the shifted endpoint instead of
  // parking on the 0-semitone dry endpoint (e.g. HeelShift=-1, ToeShift=0, Position=1 would leave
  // Eb detuning inactive!) unless the user explicitly requested a dry start position.
  if (!options.allowParkedDry) {
    if (heel !== 0 && toe === 0 && pos >= 0.5) {
      pos = 0
      options.warnings?.push(
        `Auto-parked ${modelId} ${posKey}=0 so shifted ${heelKey} (${heel} st) is active instead of dry ${toeKey} (0 st).`
      )
    } else if (heel === 0 && toe !== 0 && pos <= 0.5) {
      pos = 1
      options.warnings?.push(
        `Auto-parked ${modelId} ${posKey}=1 so shifted ${toeKey} (${toe} st) is active instead of dry ${heelKey} (0 st).`
      )
    }
  }

  out[heelKey] = heel
  out[toeKey] = toe
  out[posKey] = pos
  return out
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

  // Common LLM shorthand aliases across all models (Lvl -> Level, LowCutFreq -> LowCut, HighCutFreq -> HighCut)
  const commonAliases: Array<[string, string[]]> = [
    ['Lvl', ['Level']],
    ['LowCutFreq', ['LowCut', 'Low Cut', 'lowCut']],
    ['Low Cut Freq', ['LowCut', 'Low Cut', 'lowCut']],
    ['HPF', ['LowCut', 'Low Cut', 'lowCut']],
    ['HighCutFreq', ['HighCut', 'High Cut', 'highCut']],
    ['High Cut Freq', ['HighCut', 'High Cut', 'highCut']],
    ['LPF', ['HighCut', 'High Cut', 'highCut']],
  ]
  for (const [fromKey, targetKeys] of commonAliases) {
    if (!(fromKey in out) || fromKey in paramsSchema) continue
    const dest = targetKeys.find((tk) => tk in paramsSchema && !(tk in out))
    if (dest) {
      out[dest] = out[fromKey]
      delete out[fromKey]
    }
  }

  if (model.type === 'cab' || model.category === 'cab') {
    const cabParamAliases: Array<[string, string]> = [
      ['HaasDelay', 'Delay'],
      ['Haas Delay', 'Delay'],
      ['Haas', 'Delay'],
      ['AirDelay', 'Delay'],
      ['Air Delay', 'Delay'],
      ['MicAngle', 'Angle'],
      ['Mic Angle', 'Angle'],
      ['MicDistance', 'Distance'],
      ['Mic Distance', 'Distance'],
      ['MicPosition', 'Position'],
      ['Mic Position', 'Position'],
      ['Low Cut', 'LowCut'],
      ['LoCut', 'LowCut'],
      ['LowCutFreq', 'LowCut'],
      ['High Cut', 'HighCut'],
      ['HiCut', 'HighCut'],
      ['HighCutFreq', 'HighCut'],
      ['Phase', 'Polarity'],
      ['PhaseInvert', 'Polarity'],
      ['InvertPolarity', 'Polarity'],
      ['Invert', 'Polarity'],
    ]
    for (const [fromKey, toKey] of cabParamAliases) {
      if (fromKey in out && !(fromKey in paramsSchema) && toKey in paramsSchema && !(toKey in out)) {
        out[toKey] = out[fromKey]
        delete out[fromKey]
      }
    }
  }

  if (model.category === 'distortion') {
    const distAliases: Array<[string, string]> = [
      ['Drive', 'Gain'],
      ['ODDrive', 'Gain'],
      ['Overdrive', 'Gain'],
      ['Gain', 'Drive'],
      ['ODDrive', 'Drive'],
      ['Overdrive', 'Drive'],
      ['ODLevel', 'Level'],
      ['Output', 'Level'],
      ['Level', 'Output'],
      ['Bass Cut', 'Bass'],
      ['BassCut', 'Bass'],
      ['Treble Cut', 'Treble'],
      ['TrebleCut', 'Treble'],
      ['Peak Type', 'Peak'],
      ['PeakType', 'Peak'],
      ['Push Diode', 'PushDiode'],
      ['Pull Diode', 'PullDiode'],
      ['Gain Mod', 'GainMod'],
      ['Gain Mod 1', 'GainMod1'],
      ['Gain Mod 2', 'GainMod2'],
      ['Gate Range', 'GateRange'],
      ['Hold Time', 'HoldTime'],
      ['Fuzz Type', 'FuzzType'],
      ['Low Boost', 'LowBoost'],
      ['Fuzz Oct', 'FuzzOct'],
      ['FuzzOct', 'Fuzz Oct'],
      ['Fuzz Gain', 'FuzzGain'],
      ['FuzzGain', 'Fuzz Gain'],
      ['Fuzz Tone', 'FuzzTone'],
      ['FuzzTone', 'Fuzz Tone'],
      ['Fuzz Level', 'FuzzLevel'],
      ['FuzzLevel', 'Fuzz Level'],
      ['OD Gain', 'ODGain'],
      ['OD Tone', 'ODTone'],
      ['OD Level', 'ODLevel'],
      ['Drive 2', 'Drive2'],
      ['Bright 1', 'Bright1'],
      ['Bright 2', 'Bright2'],
      ['Gain 1', 'Gain1'],
      ['Gain 2', 'Gain2'],
    ]
    for (const [fromKey, toKey] of distAliases) {
      if (fromKey in out && !(fromKey in paramsSchema) && toKey in paramsSchema && !(toKey in out)) {
        out[toKey] = out[fromKey]
        delete out[fromKey]
      }
    }

    // Obsidian 7000 coupling: Blend is inactive when Distortion is Off
    if (
      'Distortion' in paramsSchema &&
      'Blend' in paramsSchema &&
      !('Distortion' in inputParams)
    ) {
      const dVal = Number(out['Drive'])
      const bVal = Number(out['Blend'])
      if ((Number.isFinite(dVal) && dVal > 0) || (Number.isFinite(bVal) && bVal > 0)) {
        out['Distortion'] = paramsSchema['Distortion'].valueType === 'boolean' ? true : 1
      }
    }

    // Clawthorn Drive coupling: Auto-enable Fuzz switch when FuzzGain/FuzzLevel/FuzzOct are dialed
    if ('Fuzz' in paramsSchema && ('FuzzGain' in paramsSchema || 'FuzzOct' in paramsSchema) && !('Fuzz' in inputParams)) {
      const fgVal = Number(out['FuzzGain'])
      const flVal = Number(out['FuzzLevel'])
      const foRaw = out['FuzzOct']
      const wantsFuzzSection =
        (Number.isFinite(fgVal) && fgVal > 0) ||
        (Number.isFinite(flVal) && flVal > 0) ||
        foRaw === true ||
        foRaw === 1 ||
        String(foRaw ?? '').toLowerCase() === 'on'
      if (wantsFuzzSection) {
        out['Fuzz'] = paramsSchema['Fuzz'].valueType === 'boolean' ? true : 1
      }
    }
  }

  if (model.type === 'amp' || model.category === 'amp') {
    const ampAliases: Array<[string, string]> = [
      ['Gain', 'Drive'],
      ['Drive', 'Gain'],
      ['MasterVol', 'Master'],
      ['Master', 'MasterVol'],
      ['ChannelVol', 'ChVol'],
      ['Ch Vol', 'ChVol'],
      ['Mid Switch', 'MidSwitch'],
      ['Jazz/Rock', 'JazzRock'],
      ['Jazz Rock', 'JazzRock'],
      ['OD Switch', 'ODSwitch'],
      ['OD Drive', 'ODDrive'],
      ['OD Level', 'ODLevel'],
      ['OD Master', 'ODMaster'],
      ['FET Boost', 'FETBoost'],
      ['Bias X', 'BiasX'],
      ['Z PrePost', 'ZPrePost'],
      ['Z Pre Post', 'ZPrePost'],
      ['Z Pre/Post', 'ZPrePost'],
      ['ZPre/Post', 'ZPrePost'],
      ['Bright Cap', 'BrightCap'],
      ['Nrm Drive', 'NrmDrive'],
      ['Nrm Drive', 'NormDrv'],
      ['Brt Drive', 'BrtDrive'],
      ['Brt Drive', 'BrightDrv'],
      ['Ch1 Drive', 'Ch1Drive'],
      ['Ch2 Drive', 'Ch2Drive'],
      ['Ch2 Tone', 'Ch2Tone'],
      ['High Cut', 'HighCut'],
    ]
    for (const [fromKey, toKey] of ampAliases) {
      if (fromKey in out && !(fromKey in paramsSchema) && toKey in paramsSchema && !(toKey in out)) {
        out[toKey] = out[fromKey]
        delete out[fromKey]
      }
    }

    // Scale-safe ChVol <-> Level cross-alias (Agoura amps use normalized Level, HX amps use ChVol)
    if ('ChVol' in out && !('ChVol' in paramsSchema) && 'Level' in paramsSchema && !('Level' in out)) {
      const lvlBounds = resolveNumericBounds('Level', paramsSchema.Level, model)
      if (lvlBounds.minBound === 0 && lvlBounds.maxBound === 1) {
        out.Level = out.ChVol
        delete out.ChVol
      }
    } else if ('Level' in out && !('Level' in paramsSchema) && 'ChVol' in paramsSchema && !('ChVol' in out)) {
      const nLvl = typeof out.Level === 'number' ? out.Level : Number(out.Level)
      if (Number.isFinite(nLvl) && nLvl >= 0 && nLvl <= 10) {
        out.ChVol = out.Level
        delete out.Level
      }
    }

    // Global Grammatico GSG coupling: Auto-enable ODSwitch when caller explicitly dials ODDrive > 0
    if (
      'ODSwitch' in paramsSchema &&
      'ODDrive' in paramsSchema &&
      !('ODSwitch' in inputParams) &&
      !('OD Switch' in inputParams)
    ) {
      const explicitOdDrive = inputParams.ODDrive ?? inputParams['OD Drive']
      const parsedOdDrive = typeof out.ODDrive === 'number' ? out.ODDrive : Number(explicitOdDrive)
      if (explicitOdDrive !== undefined && Number.isFinite(parsedOdDrive) && parsedOdDrive > 0) {
        out.ODSwitch = paramsSchema.ODSwitch.valueType === 'boolean' ? true : 1
      }
    }
  }

  if (model.category === 'pitch') {
    const pitchAliases: Array<[string, string]> = [
      ['HeelShift', 'Heel'],
      ['ToeShift', 'Toe'],
      ['Position', 'Pedal'],
      ['Heel', 'HeelShift'],
      ['Toe', 'ToeShift'],
      ['Pedal', 'Position'],
    ]
    for (const [fromKey, toKey] of pitchAliases) {
      if (fromKey in out && !(fromKey in paramsSchema) && toKey in paramsSchema && !(toKey in out)) {
        out[toKey] = out[fromKey]
        delete out[fromKey]
      }
    }
  }

  if (
    model.category === 'dynamics' ||
    model.category === 'eq' ||
    model.model.startsWith('L6SPB_AcousGtrSim')
  ) {
    const dynEqAliases: Array<[string, string]> = [
      ['Low X Freq', 'Lo X Freq'],
      ['LoXFreq', 'Lo X Freq'],
      ['LowXFreq', 'Lo X Freq'],
      ['High X Freq', 'Hi X Freq'],
      ['HiXFreq', 'Hi X Freq'],
      ['HighXFreq', 'Hi X Freq'],
      ['Low Thresh', 'Lo Thresh'],
      ['LoThresh', 'Lo Thresh'],
      ['LowThresh', 'Lo Thresh'],
      ['MidThresh', 'Mid Thresh'],
      ['High Thresh', 'Hi Thresh'],
      ['HiThresh', 'Hi Thresh'],
      ['HighThresh', 'Hi Thresh'],
      ['Low Gain', 'Lo Gain'],
      ['LoGain', 'Lo Gain'],
      ['LowGain', 'Lo Gain'],
      ['MidGain', 'Mid Gain'],
      ['High Gain', 'Hi Gain'],
      ['HiGain', 'Hi Gain'],
      ['HighGain', 'Hi Gain'],
      ['Peak Reduction', 'PeakReduction'],
      ['Compress/Limit', 'Type'],
      ['Open', 'OpenThreshold'],
      ['Open Threshold', 'OpenThreshold'],
      ['OpenThreshold', 'Open'],
      ['Close', 'CloseThreshold'],
      ['Close Threshold', 'CloseThreshold'],
      ['CloseThreshold', 'Close'],
      ['Hold', 'HoldTime'],
      ['Hold Time', 'HoldTime'],
      ['Release Offset', 'RelOffset'],
      ['Rel Offset', 'RelOffset'],
      ['Gate Range', 'GateRange'],
      ['Low X Freq', 'LoXFreq'],
      ['Lo X Freq', 'LoXFreq'],
      ['High X Freq', 'HiXFreq'],
      ['Hi X Freq', 'HiXFreq'],
      ['Low Thresh', 'LoThresh'],
      ['Lo Thresh', 'LoThresh'],
      ['Mid Thresh', 'MidThresh'],
      ['High Thresh', 'HiThresh'],
      ['Hi Thresh', 'HiThresh'],
      ['Low Gain', 'LoGain'],
      ['Lo Gain', 'LoGain'],
      ['Mid Gain', 'MidGain'],
      ['High Gain', 'HiGain'],
      ['Hi Gain', 'HiGain'],
      ['Center Freq', 'CenterFreq'],
    ]
    for (const [fromKey, toKey] of dynEqAliases) {
      if (fromKey in out && !(fromKey in paramsSchema) && toKey in paramsSchema && !(toKey in out)) {
        out[toKey] = out[fromKey]
        delete out[fromKey]
      }
    }

    // Normalize common "Enhance" spelling from PDF / UI notes to exact "Enhanced" option on Acoustic Sim
    if (
      model.model.startsWith('L6SPB_AcousGtrSim') &&
      typeof out.Mode === 'string' &&
      out.Mode.trim().toLowerCase() === 'enhance'
    ) {
      out.Mode = 'Enhanced'
    }
  }

  if (model.category === 'modulation' || /Chorus|Flang|Phas|Trem|Rotary|Vibe|RetroReel|DoubleTake|PolyDetune|RingMod/i.test(model.model)) {
    const modAliases: Array<[string, string]> = [
      ['Wave Shape', 'WaveShape'],
      ['Duty Cycle', 'DutyCycle'],
      ['Bass Freq', 'BassFreq'],
      ['Treb Freq', 'TrebFreq'],
      ['Treble Freq', 'TrebFreq'],
      ['Lamp Bias', 'LampBias'],
      ['Freeze LFO', 'FreezeLFO'],
      ['Control Select', 'ControlSelect'],
      ['Max Delay', 'MaxDelay'],
      ['CV Tracking', 'CVTracking'],
      ['CV Dynamics', 'CVDynamics'],
      ['Env Lag', 'EnvLag'],
      ['Env Input', 'EnvInput'],
      ['CV Decay', 'CVDecay'],
      ['Chorus Rate', 'ChorusIntensity'],
      ['Vibrato Rate', 'VibratoRate'],
      ['Vibrato Depth', 'VibratoDepth'],
      ['Rise Time', 'Rise'],
      ['Rise Time', 'RiseTime'],
      ['RiseTime', 'Rise'],
      ['Left Depth', 'Left'],
      ['Center Depth', 'Center'],
      ['Right Depth', 'Right'],
      ['Left Boost', 'LeftBoost'],
      ['Center Boost', 'CenterBoost'],
      ['Right Boost', 'RightBoost'],
      ['LFO Manual', 'Manual'],
      ['LFOManual', 'Manual'],
      ['Manual', 'LFOManual'],
      ['LFO Preset', 'Preset'],
      ['LFOPreset', 'Preset'],
      ['Preset', 'LFOPreset'],
      ['Slow Speed', 'SlowSpeed'],
      ['Fast Speed', 'FastSpeed'],
      ['Ramp Time', 'RampTime'],
      ['Speaker Blend', 'Blend'],
      ['Wow Flutter', 'WowFluttr'],
      ['Wow/Flutter', 'WowFluttr'],
      ['Tape Speed', 'TapeSpeed'],
      ['Dry Level', 'DryLevel'],
      ['Wet Level', 'WetLevel'],
      ['AM Freq', 'AMFreq'],
      ['LFO Rate', 'LFORate'],
      ['FM Amount', 'FMAmount'],
      ['FM Shape', 'FMShape'],
      ['FM Duty', 'FMDuty'],
      ['FM Octave', 'FMOctave'],
      ['FM Pitch', 'FMPitch'],
    ]
    for (const [fromKey, toKey] of modAliases) {
      if (fromKey in out && !(fromKey in paramsSchema) && toKey in paramsSchema && !(toKey in out)) {
        out[toKey] = out[fromKey]
        delete out[fromKey]
      }
    }

    // Normalize Chorus/Tremolo vs Vibrato string labels on boolean or integer Mode switches
    if (
      /(?:70sChorus|PlastiChorus|UbiquitousVibe|60sBiasTrem)/i.test(model.model) &&
      'Mode' in paramsSchema &&
      typeof out.Mode === 'string'
    ) {
      const mLow = out.Mode.trim().toLowerCase()
      if (paramsSchema.Mode.valueType === 'boolean') {
        if (mLow === 'vibrato') out.Mode = true
        else if (mLow === 'chorus' || mLow === 'tremolo') out.Mode = false
      } else if (paramsSchema.Mode.valueType === 'integer') {
        if (mLow === 'vibrato') out.Mode = 1
        else if (mLow === 'chorus' || mLow === 'tremolo') out.Mode = 0
      }
    }

    // Coupling 1: Trinity Chorus — Rate & Note Sync do nothing unless LFO Manual is enabled
    if (/TrinityChorus/i.test(model.model)) {
      const manualKey =
        'Manual' in paramsSchema
          ? 'Manual'
          : 'LFOManual' in paramsSchema
            ? 'LFOManual'
            : Object.keys(paramsSchema).find((k) => k.toLowerCase().includes('manual'))
      const callerSetManual =
        (manualKey !== undefined && manualKey in inputParams) ||
        'LFO Manual' in inputParams ||
        'LFOManual' in inputParams ||
        'Manual' in inputParams
      const callerDialedRate =
        'Rate' in inputParams ||
        'Speed' in inputParams ||
        'TempoSync1' in inputParams ||
        'SyncSelect1' in inputParams ||
        'Note Sync' in inputParams
      if (manualKey && !callerSetManual && callerDialedRate) {
        out[manualKey] = paramsSchema[manualKey].valueType === 'boolean' ? true : 1
      }
    }

    // Coupling 2: 70s Chorus, PlastiChorus & Ubiquitous Vibe — Vibrato mode requires Mix=1.0
    // (and Spread=0.0 on stereo 70s Chorus / PlastiChorus for mono-safe pitch vibrato)
    if (/(?:70sChorus|PlastiChorus|UbiquitousVibe)/i.test(model.model) && 'Mode' in out) {
      const rawMode = out.Mode
      const isVibratoMode =
        rawMode === true ||
        rawMode === 1 ||
        String(rawMode ?? '')
          .trim()
          .toLowerCase() === 'vibrato'
      if (isVibratoMode) {
        if (!('Mix' in inputParams) && 'Mix' in paramsSchema) {
          out.Mix = 1
        }
        if (
          /(?:70sChorus|PlastiChorus)/i.test(model.model) &&
          !('Spread' in inputParams) &&
          'Spread' in paramsSchema
        ) {
          out.Spread = 0
        }
      }
    }

    // Coupling 3: Dynamix Flanger — Phasing=0 at Mix=1.0 mutes audio, and EnvLag=0 re-triggers as 100ms
    if (/DynamixFlanger/i.test(model.model)) {
      const rawMixNum = Number(out.Mix)
      const normMix =
        Number.isFinite(rawMixNum) && rawMixNum > 1 && rawMixNum <= 100
          ? rawMixNum / 100
          : rawMixNum
      if ('Phasing' in paramsSchema && Number.isFinite(normMix) && normMix >= 0.99) {
        const effPhasing =
          out.Phasing !== undefined
            ? Number(out.Phasing)
            : typeof paramsSchema.Phasing.sampleValue === 'number'
              ? paramsSchema.Phasing.sampleValue
              : 0
        if (Number.isFinite(effPhasing) && effPhasing === 0) {
          const { minBound } = resolveNumericBounds('Phasing', paramsSchema.Phasing, model)
          out.Phasing = typeof minBound === 'number' && minBound < -1 ? -4 : -0.4
        }
      }
      if ('EnvLag' in paramsSchema) {
        const ctrlStr = String(out.ControlSelect ?? '').trim().toLowerCase()
        const isEnvMode = ctrlStr === 'envelope' || out.ControlSelect === 1
        const explicitZeroLag =
          ('EnvLag' in inputParams || 'Env Lag' in inputParams) && Number(out.EnvLag) === 0
        const defaultZeroLagInEnv =
          isEnvMode &&
          !('EnvLag' in inputParams) &&
          !('Env Lag' in inputParams) &&
          Number(paramsSchema.EnvLag.sampleValue ?? 0) === 0
        if (explicitZeroLag || defaultZeroLagInEnv) {
          const { maxBound } = resolveNumericBounds('EnvLag', paramsSchema.EnvLag, model)
          out.EnvLag = typeof maxBound === 'number' && maxBound <= 1 ? 0.0001 : 0.1
        }
      }
    }
  }

  if (model.category === 'delay' || /Delay|Echo|PolySustain/i.test(model.model)) {
    const hadNoteSyncA = 'Note Sync A' in out || 'Left Note Sync' in out || 'Note Sync' in out
    const hadNoteSyncB = 'Note Sync B' in out || 'Right Note Sync' in out
    const delayAliases: Array<[string, string]> = [
      ['FXLevel', 'FX Level'],
      ['Note Sync A', 'SyncSelect1'],
      ['Note Sync B', 'SyncSelect2'],
      ['Left Note Sync', 'SyncSelect1'],
      ['Right Note Sync', 'SyncSelect2'],
      ['Note Sync', 'SyncSelect1'],
      ['Time A', 'TimeA'],
      ['Time B', 'TimeB'],
      ['Feedback A', 'FeedbackA'],
      ['Feedback B', 'FeedbackB'],
      ['Pan A', 'PanA'],
      ['Pan B', 'PanB'],
      ['Cross Feed', 'Crossfeed'],
      ['CrossFeed', 'Crossfeed'],
      ['Mod Rate', 'ModRate'],
      ['Mod Depth', 'ModDepth'],
      ['Bit Depth', 'BitDepth'],
      ['Sample Rate', 'SampleRate'],
      ['Left Time', 'LeftTime'],
      ['Right Time', 'RightTime'],
      ['Left Feedback', 'LFeedback'],
      ['Right Feedback', 'RFeedback'],
      ['Left Mix', 'LMix'],
      ['Right Mix', 'RMix'],
      ['Dynamic Attack', 'DynAttack'],
      ['Dynamic Release', 'DynRelease'],
      ['FB Tone', 'FBTone'],
      ['Dry Thru', 'DryThru'],
      ['Wow/Flutter', 'WowFlutter'],
      ['Wow Flutter', 'WowFlutter'],
      ['BBD Size', 'BBDSize'],
      ['Interval', 'Interval1'],
      ['Cents', 'Cents1'],
      ['Interval 1', 'Interval1'],
      ['Interval 2', 'Interval2'],
      ['Delay Div', 'DelayDiv'],
      ['Delay Div', 'Div'],
      ['Slice Feedback', 'SliceFeedback'],
      ['Seq Drift', 'SeqDrift'],
      ['Step Time', 'StepTime'],
      ['Root Level', 'RootLevel'],
      ['Root Pan', 'RootPan'],
      ['Voice 1 Shift', 'Voice1Shift'],
      ['Voice 2 Shift', 'Voice2Shift'],
      ['Voice 1 Level', 'Voice1Level'],
      ['Voice 2 Level', 'Voice2Level'],
      ['Voice 1 Pan', 'Voice1Pan'],
      ['Voice 2 Pan', 'Voice2Pan'],
      ['Voice 1 Scale', 'Voice1Scale'],
      ['Voice 2 Scale', 'Voice2Scale'],
      ['Rand Depth', 'RandDepth'],
      ['Rand Speed', 'RandSpeed'],
      ['Mod Freq', 'ModFreq'],
      ['Auto EQ', 'AutoEQ'],
    ]
    for (const [fromKey, toKey] of delayAliases) {
      if (fromKey in out && !(fromKey in paramsSchema) && toKey in paramsSchema && !(toKey in out)) {
        out[toKey] = out[fromKey]
        delete out[fromKey]
      }
    }
    const parseNoteSyncLabel = (v: unknown): number | undefined => {
      if (typeof v !== 'string') return undefined
      const s = v.trim().toLowerCase().replace(/\s+/g, ' ')
      const isTriplet = /triplet|\bt$/.test(s)
      const isDotted = /dotted|\bd$/.test(s)
      let base: number | undefined
      if (/^(?:1\/1|whole)/.test(s)) base = 1
      else if (/1\/2|half/.test(s)) base = 3
      else if (/1\/4|quarter/.test(s)) base = 6
      else if (/1\/8|eighth/.test(s)) base = 9
      else if (/1\/16|sixteenth/.test(s)) base = 12
      else if (/1\/32|thirty/.test(s)) base = 15
      else if (/1\/64|sixty/.test(s)) base = 18
      if (base === undefined) return undefined
      if (base === 1) return 1
      return isDotted ? base - 1 : isTriplet ? base + 1 : base
    }
    for (const [syncKey, toggleKey] of [
      ['SyncSelect1', 'TempoSync1'],
      ['SyncSelect2', 'TempoSync2'],
    ] as const) {
      if (syncKey in out) {
        const parsedSync = parseNoteSyncLabel(out[syncKey])
        if (parsedSync !== undefined) out[syncKey] = parsedSync
        if (toggleKey in paramsSchema && !(toggleKey in inputParams)) {
          out[toggleKey] = true
        }
      }
    }
    if (hadNoteSyncA && 'TempoSync1' in paramsSchema && !('TempoSync1' in inputParams)) {
      out.TempoSync1 = true
    }
    if (hadNoteSyncB && 'TempoSync2' in paramsSchema && !('TempoSync2' in inputParams)) {
      out.TempoSync2 = true
    }
    // Glitch Delay coupling: Interval1/Interval2 produce zero pitch jumps while Pitch probability is 0
    if (
      /(?:GlitchDelay|DelayGlitch)/i.test(model.model) &&
      'Pitch' in paramsSchema &&
      !('Pitch' in inputParams)
    ) {
      const hasExplicitInterval =
        (('Interval1' in inputParams || 'Interval 1' in inputParams) && Number(out.Interval1 ?? 0) !== 0) ||
        (('Interval2' in inputParams || 'Interval 2' in inputParams) && Number(out.Interval2 ?? 0) !== 0)
      if (hasExplicitInterval && Number(out['Pitch'] ?? 0) === 0) {
        const { maxBound } = resolveNumericBounds('Pitch', paramsSchema['Pitch'], model)
        out['Pitch'] = typeof maxBound === 'number' && maxBound > 2 ? 35 : 0.35
      }
    }
  }

  if (model.category === 'reverb' || /Reverb|Springs|Glitz|Ganymede|Searchlights|Plateaux|DoubleTank/i.test(model.model)) {
    const reverbAliases: Array<[string, string]> = [
      ['LowFreq', 'BassFreq'],
      ['Low Freq', 'BassFreq'],
      ['LowGain', 'BassBoost'],
      ['Low Gain', 'BassBoost'],
      ['PreDelay', 'Predelay'],
      ['Pre-Delay', 'Predelay'],
      ['Pre Delay', 'Predelay'],
      ['Room Size', 'RoomSize'],
      ['Spring Count', 'SpringCount'],
      ['Mod Mix', 'ModMix'],
      ['Xover Freq', 'Xover'],
      ['Crossover', 'Xover'],
      ['Pitch 1', 'Pitch1'],
      ['Pitch 2', 'Pitch2'],
      ['Cents 1', 'Cents1'],
      ['Cents 2', 'Cents2'],
      ['Pitch Mix', 'PitchMix'],
    ]
    for (const [fromKey, toKey] of reverbAliases) {
      if (fromKey in out && !(fromKey in paramsSchema) && toKey in paramsSchema && !(toKey in out)) {
        out[toKey] = out[fromKey]
        delete out[fromKey]
      }
    }

    // Normalize Dynamic Hall RoomSize strings/meter numbers ("10 meters"/"20 meters"/"30 meters" or 10/20/30) -> 0/1/2
    if ('RoomSize' in paramsSchema && 'RoomSize' in out) {
      const rs = out.RoomSize
      if (typeof rs === 'string') {
        const m = /^(\d+)\s*(?:m|meters?)?$/i.exec(rs.trim())
        if (m) {
          const meters = Number(m[1])
          if (meters === 10) out.RoomSize = 0
          else if (meters === 20) out.RoomSize = 1
          else if (meters === 30) out.RoomSize = 2
        }
      } else if (rs === 10) {
        out.RoomSize = 0
      } else if (rs === 20) {
        out.RoomSize = 1
      } else if (rs === 30) {
        out.RoomSize = 2
      }
    }

    // Plateaux Shimmer coupling: Ensure PitchMix > 0 when caller dials non-zero Pitch1/Pitch2 shimmer intervals
    const pitchMixKey = 'PitchMix' in paramsSchema ? 'PitchMix' : 'Pitch Mix' in paramsSchema ? 'Pitch Mix' : undefined
    if (/Plateaux/i.test(model.model) && pitchMixKey && !(pitchMixKey in inputParams) && !('Pitch Mix' in inputParams)) {
      const p1 = Number(out.Pitch1 ?? out['Pitch 1'] ?? 0)
      const p2 = Number(out.Pitch2 ?? out['Pitch 2'] ?? 0)
      if ((p1 !== 0 || p2 !== 0) && Number(out[pitchMixKey] ?? 0) === 0) {
        const pmMax = typeof paramsSchema[pitchMixKey].max === 'number' ? paramsSchema[pitchMixKey].max! : 1
        out[pitchMixKey] = pmMax > 2 ? 35 : 0.35
      }
    }
  }

  if (
    model.category === 'filter' ||
    model.category === 'wah' ||
    /Filter|Asheville|Wah|StereoWidth|StereoImager/i.test(model.model)
  ) {
    const filterWahAliases: Array<[string, string]> = [
      ['Filter Gain', 'FilterGain'],
      ['Filter Q', 'FilterQ'],
      ['Freq Depth', 'FreqDepth'],
      ['Frequency Depth', 'FreqDepth'],
      ['Low Freq', 'FcLow'],
      ['High Freq', 'FcHigh'],
      ['Pedal Position', 'Pedal'],
      ['Position', 'Pedal'],
      ['LR In Swap', 'LRInSwap'],
      ['R Polarity', 'RPolarity'],
    ]
    for (const [fromKey, toKey] of filterWahAliases) {
      if (fromKey in out && !(fromKey in paramsSchema) && toKey in paramsSchema && !(toKey in out)) {
        out[toKey] = out[fromKey]
        delete out[fromKey]
      }
    }

    // Asheville Pattrn coupling: Pattern Sequencer and LFO modes are mutually exclusive
    if (/AshevillePattrn/i.test(model.model)) {
      const patternKey = 'Pattern' in paramsSchema ? 'Pattern' : undefined
      const lfoKey =
        'LFO' in paramsSchema
          ? 'LFO'
          : 'LFORate' in paramsSchema
            ? 'LFORate'
            : undefined
      if (patternKey && lfoKey) {
        const isActiveVal = (v: unknown): boolean => {
          if (v === undefined || v === null || v === false) return false
          if (typeof v === 'number') return Number.isFinite(v) && v > 0
          if (typeof v === 'string') {
            const s = v.trim().toLowerCase()
            return Boolean(s && s !== 'off' && s !== '0' && s !== 'none')
          }
          return true
        }
        const callerSetPattern = patternKey in inputParams
        const callerSetLfo = lfoKey in inputParams
        if (callerSetPattern && !callerSetLfo && isActiveVal(out[patternKey])) {
          out[lfoKey] = paramsSchema[lfoKey].valueType === 'boolean' ? false : 0
        } else if (callerSetLfo && !callerSetPattern && isActiveVal(out[lfoKey])) {
          out[patternKey] = paramsSchema[patternKey].valueType === 'boolean' ? false : 0
        }
      }
    }
  }

  if (
    model.category === 'pitch' ||
    model.category === 'synth' ||
    /Pitch|Capo|Wham|Harmony|Synth|Generator|Gen/i.test(model.model)
  ) {
    const pitchSynthAliases: Array<[string, string]> = [
      ['Shift Time', 'ShiftTime'],
      ['Return Time', 'ReturnTime'],
      ['Shift Curve', 'ShiftCurve'],
      ['Auto EQ', 'AutoEQ'],
      ['Heel Pitch', 'Heel'],
      ['Heel', 'Heel Pitch'],
      ['Toe Pitch', 'Toe'],
      ['Toe', 'Toe Pitch'],
      ['Heel Shift', 'Heel'],
      ['Heel Shift', 'HeelShift'],
      ['HeelShift', 'Heel Shift'],
      ['Toe Shift', 'Toe'],
      ['Toe Shift', 'ToeShift'],
      ['ToeShift', 'Toe Shift'],
      ['Shift Time', 'ShiftTime'],
      ['ShiftTime', 'Shift Time'],
      ['Return Time', 'ReturnTime'],
      ['ReturnTime', 'Return Time'],
      ['Shift Curve', 'ShiftCurve'],
      ['ShiftCurve', 'Shift Curve'],
      ['Auto EQ', 'AutoEQ'],
      ['AutoEQ', 'Auto EQ'],
      ['Shift Level', 'ShiftLevel'],
      ['ShiftLevel', 'Shift Level'],
      ['V1 Level', 'Level1'],
      ['V1 Level', 'V1Level'],
      ['V2 Level', 'Level2'],
      ['V2 Level', 'V2Level'],
      ['Voice 1 Key', 'Voice1Key'],
      ['Voice1Key', 'Voice 1 Key'],
      ['Voice 2 Key', 'Voice2Key'],
      ['Voice2Key', 'Voice 2 Key'],
      ['Voice 1 Scale', 'Voice1Scale'],
      ['Voice1Scale', 'Voice 1 Scale'],
      ['Voice 2 Scale', 'Voice2Scale'],
      ['Voice2Scale', 'Voice 2 Scale'],
      ['Voice 1 Shift', 'Voice1Shift'],
      ['Voice1Shift', 'Voice 1 Shift'],
      ['Voice 2 Shift', 'Voice2Shift'],
      ['Voice2Shift', 'Voice 2 Shift'],
      ['Voice 1 Level', 'Voice1Level'],
      ['Voice1Level', 'Voice 1 Level'],
      ['Voice 2 Level', 'Voice2Level'],
      ['Voice2Level', 'Voice 2 Level'],
      ['Filter Preset', 'FilterPreset'],
      ['FilterPreset', 'Filter Preset'],
      ['FM 3 > 1', 'FM31'],
      ['FM 3>1', 'FM31'],
      ['Dry Level', 'DryLevel'],
      ['DryLevel', 'Dry Level'],
    ]
    for (const [fromKey, toKey] of pitchSynthAliases) {
      if (fromKey in out && !(fromKey in paramsSchema) && toKey in paramsSchema && !(toKey in out)) {
        out[toKey] = out[fromKey]
        delete out[fromKey]
      }
    }
  }

  if (model.model === 'VIC_FeedbackSim') {
    const fbAliases: Array<[string, string]> = [
      ['FeedbackGain', 'Gain'],
      ['Feedback Gain', 'Gain'],
      ['Feedback Type', 'FeedbackType'],
      ['Dry Kill', 'DryCtrl'],
      ['DryKill', 'DryCtrl'],
      ['Dry Level', 'DryLevel'],
      ['Silence Threshold', 'SilenceThresh'],
      ['SilenceThreshold', 'SilenceThresh'],
      ['Onset Threshold', 'OnsetThresh'],
      ['OnsetThreshold', 'OnsetThresh'],
      ['Offset Threshold', 'OffsetThresh'],
      ['OffsetThreshold', 'OffsetThresh'],
      ['Re-Trigger', 'Retrigger'],
      ['ReTrigger', 'Retrigger'],
      ['Release', 'ReleaseTime'],
    ]
    for (const [fromKey, toKey] of fbAliases) {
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
  if (
    /^HD2_Rotary(?:122Rotary|145Rotary|VibeRotary)/i.test(model.model) &&
    (model.params.Speed?.valueType === 'boolean' || model.params.Speed?.valueType === 'integer') &&
    typeof normalizedRawParams.Speed === 'number' &&
    Number.isFinite(normalizedRawParams.Speed)
  ) {
    const speedIsBool = model.params.Speed?.valueType === 'boolean'
    const rawSpd = normalizedRawParams.Speed
    if (rawSpd === 0 || rawSpd === 1) {
      normalizedRawParams.Speed = speedIsBool ? rawSpd === 1 : rawSpd
    } else {
      const normSpd =
        rawSpd > 10 && rawSpd <= 100
          ? Number((rawSpd / 100).toFixed(4))
          : rawSpd > 1 && rawSpd <= 10
            ? Number((rawSpd / 10).toFixed(4))
            : Math.max(0, Math.min(1, rawSpd))
      const isFast = normSpd >= 0.5
      if (isFast && 'FastSpeed' in model.params && normalizedRawParams.FastSpeed === undefined) {
        normalizedRawParams.FastSpeed = normSpd
      } else if (!isFast && 'SlowSpeed' in model.params && normalizedRawParams.SlowSpeed === undefined) {
        normalizedRawParams.SlowSpeed = normSpd
      }
      normalizedRawParams.Speed = speedIsBool ? isFast : isFast ? 1 : 0
      if (
        'TempoSync1' in model.params &&
        normalizedRawParams.TempoSync1 === undefined &&
        normalizedRawParams.SyncSelect1 === undefined
      ) {
        normalizedRawParams.TempoSync1 = false
      }
      if (
        'TempoSync2' in model.params &&
        normalizedRawParams.TempoSync2 === undefined &&
        normalizedRawParams.SyncSelect2 === undefined
      ) {
        normalizedRawParams.TempoSync2 = false
      }
    }
  }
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

    const isSpeakerCabModel = isCab && model.model !== 'HX2_ImpulseResponseWithPan'

    // Cab Model Delay="Auto" (approximates acoustic air-path delay from mic Distance, before 0.0 ms):
    if (isSpeakerCabModel && lowerParam === 'delay') {
      const autoSentinel =
        typeof schema.min === 'number' && Number.isFinite(schema.min) && schema.min < 0
          ? schema.min
          : CAB_AUTO_DELAY_SENTINEL
      if (
        (typeof rawVal === 'string' && /^(?:auto|air(?:\s*delay)?)$/i.test(rawVal.trim())) ||
        (typeof rawVal === 'number' && Number.isFinite(rawVal) && rawVal < 0)
      ) {
        out[paramName] = autoSentinel
        continue
      }
    }

    // Cab Mic Angle (0° on-axis / 45° off-axis toggle):
    if (isSpeakerCabModel && lowerParam === 'angle') {
      const { maxBound: angleMax } = resolveNumericBounds(paramName, schema, model)
      let isOffAxis = false
      if (typeof rawVal === 'boolean') {
        isOffAxis = rawVal
      } else if (typeof rawVal === 'string') {
        const al = rawVal.trim().toLowerCase()
        isOffAxis =
          al.includes('45') || al.includes('off') || al === 'true' || al === '1'
      } else if (typeof rawVal === 'number' && Number.isFinite(rawVal)) {
        isOffAxis = angleMax === 1 ? rawVal >= 0.5 : rawVal >= 22.5 || rawVal === 1
      }
      out[paramName] = angleMax === 1 ? (isOffAxis ? 1 : 0) : isOffAxis ? 45 : 0
      continue
    }

    // Cab IR Polarity (Normal vs Inverted) when stored as integer/float:
    if (isCab && lowerParam === 'polarity') {
      if (typeof rawVal === 'boolean') {
        out[paramName] = rawVal ? 1 : 0
        continue
      }
      if (typeof rawVal === 'string') {
        const pl = rawVal.trim().toLowerCase()
        if (pl === 'inverted' || pl === 'invert' || pl === 'reverse' || pl === 'true' || pl === '1' || pl === 'out of phase') {
          out[paramName] = 1
          continue
        }
        if (pl === 'normal' || pl === 'false' || pl === '0' || pl === 'in phase') {
          out[paramName] = 0
          continue
        }
      }
    }

    // Parse optional unit suffixes on Cab Distance ("2.25\"", "3.5 in") and Cab Delay ("18ms"):
    let cleanedNumericRaw: unknown = rawVal
    if (isCab && typeof rawVal === 'string') {
      if (lowerParam === 'distance') {
        cleanedNumericRaw = rawVal.trim().replace(/\s*(?:"|''|in(?:ch(?:es)?)?)$/i, '')
      } else if (lowerParam === 'delay') {
        const msMatch = /^([+-]?\d+(?:\.\d+)?)\s*ms$/i.exec(rawVal.trim())
        const sMatch = /^([+-]?\d+(?:\.\d+)?)\s*s(?:ec)?$/i.exec(rawVal.trim())
        if (msMatch) cleanedNumericRaw = Number(msMatch[1]) / 1000
        else if (sMatch) cleanedNumericRaw = Number(sMatch[1])
      }
    }

    // integer or float
    let num = typeof cleanedNumericRaw === 'number' ? cleanedNumericRaw : Number(cleanedNumericRaw)
    if (!Number.isFinite(num)) {
      num = typeof schema.sampleValue === 'number' ? schema.sampleValue : 0
    }

    // Cab Mic Distance: 1.00" to 12.00" in 1/4" (0.25") increments
    if (isSpeakerCabModel && lowerParam === 'distance') {
      const clampedDist = Math.min(12, Math.max(1, num))
      out[paramName] = Number((Math.round(clampedDist * 4) / 4).toFixed(2))
      continue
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

    // Smart Cab Mic model-number healing: if an LLM sends a real mic model number (e.g. 121 -> "121 Ribbon",
    // 57 -> "57 Dynamic", 421 -> "421 Dynamic") above the 0..11 index ceiling, match it against schema.options.
    if (
      isCab &&
      lowerParam === 'mic' &&
      typeof maxBound === 'number' &&
      num > maxBound &&
      Array.isArray(schema.options) &&
      schema.options.length >= 2
    ) {
      const micOpt = resolveSemanticOptionValue(paramName, schema, String(Math.round(num)), model)
      if (typeof micOpt === 'number' && Number.isFinite(micOpt)) {
        num = Math.round(micOpt)
      }
    }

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

    // Normalized [0..1] Level negative-dB muting guard:
    // Prevent negative dB guesses (e.g. Level: -8.5 on Scream 808) from clamping to 0 and muting the block.
    if (isNormalizedLevelNegativeDbMistake(paramName, schema, num, model)) {
      const safeDefault = getSafeDefaultParamValue(model, paramName, schema)
      if (typeof safeDefault === 'number' && Number.isFinite(safeDefault) && safeDefault > 0) {
        num = safeDefault
      } else if (
        typeof schema.rawDefault === 'number' &&
        Number.isFinite(schema.rawDefault) &&
        schema.rawDefault > 0
      ) {
        num = schema.rawDefault
      } else {
        num = 0.67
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

  // Hard Gate & Bitcrusher gate hysteresis invariant: Close threshold must never exceed Open threshold
  for (const [openKey, closeKey] of [
    ['OpenThreshold', 'CloseThreshold'],
    ['Open', 'Close'],
  ] as const) {
    if (
      openKey in out &&
      closeKey in out &&
      typeof out[openKey] === 'number' &&
      typeof out[closeKey] === 'number' &&
      (out[closeKey] as number) > (out[openKey] as number)
    ) {
      const { minBound } = resolveNumericBounds(closeKey, model.params[closeKey], model)
      const targetClose = (out[openKey] as number) - 4
      out[closeKey] =
        typeof minBound === 'number' && Number.isFinite(minBound)
          ? Math.max(minBound, Number(targetClose.toFixed(2)))
          : Number(targetClose.toFixed(2))
    }
  }

  return out
}
