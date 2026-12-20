// [hx-gp-osc-v5-5]
import {
  extractGpBindingsFromHspString,
  GP_NATIVE_CONTROLLER_CAP,
  HELIX_AUTO_KNOB_BASE,
  HELIX_AUTO_SWITCH_BASE,
  HELIX_MIDI_CC_BASE,
  type GpOscBinding,
  type GpRackspaceExportStats,
} from '../gp-osc-types'
import { getModel, resolveNumericBounds } from './helix-catalog'

const INTERNAL_HARNESS_KEYS = new Set(['CpuMonitor', 'EvtIdx', 'bypass', 'dual', 'upper'])
const SKIP_AUTOFILL_PARAMS = new Set([
  'IrData',
  'TempoSync1',
  'TempoSync2',
  'BalanceA',
  'BalanceB',
  'enable',
])
const PERFORMANCE_KNOB_PARAMS = new Set([
  'Drive',
  'Gain',
  'Master',
  'ChVol',
  'Mix',
  'Level',
  'Pedal',
  'Position',
  'Feedback',
  'FeedbackA',
  'Decay',
  'Trim',
  'threshold',
  'Bass',
  'Mid',
  'Treble',
  'Presence',
])

const FALLBACK_BOUNDS: Record<string, [number, number]> = {
  Trim: [-24, 6], // [hx-gp-osc-lock-parity-v5-8c-s2]
  threshold: [-96, 0],
  decay: [0.01, 3.0],
}

export interface AllocateHspControllersOptions {
  autofill: boolean
  overrideExisting: boolean
}

export interface AllocateHspControllersResult {
  updatedHspString: string
  bindings: GpOscBinding[]
  stats: Omit<GpRackspaceExportStats, 'widgetCount'>
}

function inferNumericBounds(modelId: string, paramKey: string, currentVal: number): [number, number] {
  const modelEntry = modelId ? getModel(modelId) : undefined
  const schema = modelEntry?.params?.[paramKey]
  const resolved = schema ? resolveNumericBounds(paramKey, schema, modelEntry) : { minBound: null, maxBound: null }

  let lo =
    typeof resolved.minBound === 'number' && Number.isFinite(resolved.minBound)
      ? resolved.minBound
      : typeof schema?.observedMin === 'number' && Number.isFinite(schema.observedMin)
        ? schema.observedMin
        : FALLBACK_BOUNDS[paramKey]?.[0]
  let hi =
    typeof resolved.maxBound === 'number' && Number.isFinite(resolved.maxBound)
      ? resolved.maxBound
      : typeof schema?.observedMax === 'number' && Number.isFinite(schema.observedMax)
        ? schema.observedMax
        : FALLBACK_BOUNDS[paramKey]?.[1]

  if (lo === undefined || hi === undefined) {
    if (/lowcut|highcut|freq/i.test(paramKey)) {
      lo = 20
      hi = 20000
    } else if (/level|gain/i.test(paramKey) && currentVal < 0) {
      lo = -60
      hi = 6
    } else if (currentVal >= 0 && currentVal <= 1) {
      lo = 0
      hi = 1
    } else {
      lo = Math.min(0, Math.floor(currentVal))
      hi = Math.max(1, Math.ceil(currentVal))
    }
  }
  if (lo > hi) [lo, hi] = [hi, lo]
  if (lo === hi) hi = lo + 1
  return [lo, hi]
}

function hasActiveController(ctrl: unknown): { knob: number | null; sw: number | null; cc: number | null } {
  if (!ctrl || typeof ctrl !== 'object' || Array.isArray(ctrl)) {
    return { knob: null, sw: null, cc: null }
  }
  const c = ctrl as Record<string, unknown>
  const auto = typeof c.automation === 'number' && Number.isFinite(c.automation) ? Math.trunc(c.automation) : 0
  const midi = typeof c.midisource === 'number' && Number.isFinite(c.midisource) ? Math.trunc(c.midisource) : 0
  const knob = auto >= HELIX_AUTO_KNOB_BASE && auto <= HELIX_AUTO_KNOB_BASE + 15 ? auto - HELIX_AUTO_KNOB_BASE + 1 : null
  const sw = auto >= HELIX_AUTO_SWITCH_BASE && auto <= HELIX_AUTO_SWITCH_BASE + 15 ? auto - HELIX_AUTO_SWITCH_BASE + 1 : null
  const cc = midi >= HELIX_MIDI_CC_BASE && midi <= HELIX_MIDI_CC_BASE + 127 ? midi - HELIX_MIDI_CC_BASE : null
  return { knob, sw, cc }
}

export function allocateHspControllers(
  hspString: string,
  opts: AllocateHspControllersOptions
): AllocateHspControllersResult {
  // [hx-bugfix-audit-v5-7v]
  const raw = String(hspString ?? '').replace(/^\uFEFF/, '').trim()
  if (!raw.startsWith('rpshnosj')) {
    throw new Error('Invalid .hsp preset: missing rpshnosj header.')
  }
  const braceIdx = raw.indexOf('{')
  if (braceIdx < 0) {
    throw new Error('Invalid .hsp preset: missing JSON payload.')
  }
  let doc: Record<string, any>
  try {
    doc = JSON.parse(raw.slice(braceIdx)) as Record<string, any>
  } catch {
    throw new Error('Invalid .hsp preset: malformed JSON payload.')
  }
  const flows = doc?.preset?.flow
  if (!Array.isArray(flows) || flows.length === 0) {
    throw new Error('Preset contains no signal flows.')
  }

  const usedKnobs = new Set<number>()
  const usedSwitches = new Set<number>()
  const usedCcs = new Set<number>()
  let preservedCount = 0
  let clearedCount = 0
  let autofilledCount = 0
  let cappedSkippedCount = 0

  const totalUsedSlots = () => usedKnobs.size + usedSwitches.size + usedCcs.size

  // Ordered block traversal: Flow 0 -> Flow 1, Path A -> Path B, pos 0..13
  const orderedBlocks: Array<{ flowIndex: number; blockKey: string; blk: Record<string, any> }> = []
  flows.forEach((flowObj: Record<string, any>, flowIndex: number) => {
    if (!flowObj || typeof flowObj !== 'object') return
    const keys = Object.keys(flowObj).sort((a, b) => {
      const ba = flowObj[a] ?? {}
      const bb = flowObj[b] ?? {}
      const pa = typeof ba.path === 'number' ? ba.path : 0
      const pb = typeof bb.path === 'number' ? bb.path : 0
      if (pa !== pb) return pa - pb
      const posA = typeof ba.position === 'number' ? ba.position : 0
      const posB = typeof bb.position === 'number' ? bb.position : 0
      if (posA !== posB) return posA - posB
      return a.localeCompare(b)
    })
    for (const blockKey of keys) {
      const blk = flowObj[blockKey]
      if (blk && typeof blk === 'object') {
        orderedBlocks.push({ flowIndex, blockKey, blk })
      }
    }
  })

  // Step 1: Clear (if overrideExisting) or inventory existing controllers
  for (const { blk } of orderedBlocks) {
    const visitEntry = (entry: Record<string, any> | undefined) => {
      if (!entry || typeof entry !== 'object') return
      const active = hasActiveController(entry.controller)
      const isAssigned = active.knob !== null || active.sw !== null || active.cc !== null
      if (opts.overrideExisting) {
        if ('controller' in entry) {
          if (isAssigned) clearedCount++
          delete entry.controller
        }
        return
      }
      if (isAssigned) {
        preservedCount++
        if (active.knob !== null) usedKnobs.add(active.knob)
        if (active.sw !== null) usedSwitches.add(active.sw)
        if (active.cc !== null) usedCcs.add(active.cc)
      } else if ('controller' in entry) {
        // Clean empty controller stub so autofill or extractor treats it cleanly
        delete entry.controller
      }
    }

    visitEntry(blk['@enabled'])
    const hParams = blk?.harness?.params
    if (hParams && typeof hParams === 'object') {
      for (const [hk, hv] of Object.entries(hParams)) {
        if (!INTERNAL_HARNESS_KEYS.has(hk)) visitEntry(hv as Record<string, any>)
      }
    }
    const slots = Array.isArray(blk.slot) ? blk.slot : []
    for (const slot of slots) {
      if (!slot?.params || typeof slot.params !== 'object') continue
      for (const pv of Object.values(slot.params)) {
        visitEntry(pv as Record<string, any>)
      }
    }
  }

  // Step 2: Optional Autofill up to strict 160-slot ceiling (16 Knobs + 16 Switches + 128 CCs)
  if (opts.autofill) {
    const takeFreeSwitch = (): number | null => {
      if (totalUsedSlots() >= GP_NATIVE_CONTROLLER_CAP) return null
      for (let s = 1; s <= 16; s++) {
        if (!usedSwitches.has(s)) {
          usedSwitches.add(s)
          return s
        }
      }
      return null
    }
    const takeFreeKnob = (): number | null => {
      if (totalUsedSlots() >= GP_NATIVE_CONTROLLER_CAP) return null
      for (let k = 1; k <= 16; k++) {
        if (!usedKnobs.has(k)) {
          usedKnobs.add(k)
          return k
        }
      }
      return null
    }
    const takeFreeCc = (): number | null => {
      if (totalUsedSlots() >= GP_NATIVE_CONTROLLER_CAP) return null
      for (let c = 0; c <= 127; c++) {
        if (!usedCcs.has(c)) {
          usedCcs.add(c)
          return c
        }
      }
      return null
    }

    interface CandidateTarget {
      tier: 1 | 2 | 3
      entry: Record<string, any>
      isBypass: boolean
      isBool: boolean
      modelId: string
      paramKey: string
    }

    const candidates: CandidateTarget[] = []

    for (const { blk } of orderedBlocks) {
      const btype = String(blk.type ?? '')
      const isRoutingOrIo = btype === 'input' || btype === 'output' || btype === 'split' || btype === 'join'
      const slots = Array.isArray(blk.slot) ? blk.slot : []
      const primaryModel = String(slots[0]?.model ?? '')

      // Tier 1: Playable block bypasses (amp, cab, fx)
      if (!isRoutingOrIo && blk['@enabled'] && typeof blk['@enabled'] === 'object' && !blk['@enabled'].controller) {
        candidates.push({
          tier: 1,
          entry: blk['@enabled'],
          isBypass: true,
          isBool: true,
          modelId: primaryModel,
          paramKey: '@enabled',
        })
      }

      // Skip inactive Path 2 InputNone parameters
      if (btype === 'input' && /InputNone$/i.test(primaryModel)) continue
      if (btype === 'output' || btype === 'split' || btype === 'join') continue

      // Slot parameters
      slots.forEach((slot: Record<string, any>) => {
        const smodel = String(slot?.model ?? primaryModel)
        const sparams = slot?.params
        if (!sparams || typeof sparams !== 'object') return
        for (const [pk, pvRaw] of Object.entries(sparams)) {
          if (SKIP_AUTOFILL_PARAMS.has(pk)) continue
          const pv = pvRaw as Record<string, any>
          if (!pv || typeof pv !== 'object' || pv.controller) continue
          const val = pv.value
          if (typeof val !== 'number' && typeof val !== 'boolean') continue
          const isBool = typeof val === 'boolean'
          const tier: 2 | 3 = !isBool && PERFORMANCE_KNOB_PARAMS.has(pk) ? 2 : 3
          candidates.push({
            tier,
            entry: pv,
            isBypass: false,
            isBool,
            modelId: smodel,
            paramKey: pk,
          })
        }
      })

      // Harness Trails if explicitly valued
      const hTrails = blk?.harness?.params?.Trails
      if (hTrails && typeof hTrails === 'object' && typeof hTrails.value === 'boolean' && !hTrails.controller) {
        candidates.push({
          tier: 3,
          entry: hTrails,
          isBypass: false,
          isBool: true,
          modelId: primaryModel,
          paramKey: 'Trails',
        })
      }
    }

    candidates.sort((a, b) => a.tier - b.tier)

    for (const cand of candidates) {
      if (totalUsedSlots() >= GP_NATIVE_CONTROLLER_CAP) {
        cappedSkippedCount++
        continue
      }

      if (cand.isBool) {
        const sw = takeFreeSwitch()
        if (sw !== null) {
          cand.entry.controller = cand.isBypass
            ? { automation: HELIX_AUTO_SWITCH_BASE + (sw - 1), max: true, midisource: 0, min: false }
            : { automation: HELIX_AUTO_SWITCH_BASE + (sw - 1), max: true, midisource: 0, min: false, type: 'param' }
          autofilledCount++
          continue
        }
        const cc = takeFreeCc()
        if (cc !== null) {
          cand.entry.controller = cand.isBypass
            ? { max: true, midisource: HELIX_MIDI_CC_BASE + cc, min: false }
            : { max: true, midisource: HELIX_MIDI_CC_BASE + cc, min: false, type: 'param' }
          autofilledCount++
          continue
        }
        cappedSkippedCount++
        continue
      }

      const numVal = Number(cand.entry.value)
      const [lo, hi] = inferNumericBounds(cand.modelId, cand.paramKey, numVal)

      if (cand.tier === 2) {
        const knob = takeFreeKnob()
        if (knob !== null) {
          cand.entry.controller = {
            automation: HELIX_AUTO_KNOB_BASE + (knob - 1),
            max: hi,
            midisource: 0,
            min: lo,
            type: 'param',
          }
          autofilledCount++
          continue
        }
      }

      const cc = takeFreeCc()
      if (cc !== null) {
        cand.entry.controller = {
          max: hi,
          midisource: HELIX_MIDI_CC_BASE + cc,
          min: lo,
          type: 'param',
        }
        autofilledCount++
        continue
      }

      // Fallback to any remaining free Host Knob before hitting 160 cap
      const fallbackKnob = takeFreeKnob()
      if (fallbackKnob !== null) {
        cand.entry.controller = {
          automation: HELIX_AUTO_KNOB_BASE + (fallbackKnob - 1),
          max: hi,
          midisource: 0,
          min: lo,
          type: 'param',
        }
        autofilledCount++
      } else {
        cappedSkippedCount++
      }
    }
  }

  const updatedHspString = `rpshnosj${JSON.stringify(doc)}`
  const extracted = extractGpBindingsFromHspString(updatedHspString)

  return {
    updatedHspString,
    bindings: extracted.bindings,
    stats: {
      totalAllocatedSlots: usedKnobs.size + usedSwitches.size + usedCcs.size,
      knobsUsed: usedKnobs.size,
      switchesUsed: usedSwitches.size,
      midiCcsUsed: usedCcs.size,
      preservedCount,
      autofilledCount,
      clearedCount,
      cappedSkippedCount,
    },
  }
}
