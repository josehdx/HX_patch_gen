export const HSP_FILE_PREFIX = 'rpshnosj' as const

export const HSP_MAX_FLOWS = 2
export const HSP_MAX_PROCESSING_BLOCKS = 48
export const HSP_SNAPSHOT_COUNT = 8

export type HspBlockType =
  | 'input'
  | 'output'
  | 'split'
  | 'join'
  | 'amp'
  | 'cab'
  | 'fx'
  | 'send'
  | 'return'
  | 'looper'
  | 'ir'

export interface HspMeta {
  device_id: number
  device_version: number
  date: number
  name: string
  app_name?: string
  app_version?: number
}

export interface HspParamValue {
  value: number | boolean | string
  controller?: Record<string, unknown>
  snapshots?: unknown
}

export interface HspSlot {
  model: string
  params: Record<string, HspParamValue>
}

export interface HspBlock {
  path: 0 | 1
  position: number
  type: HspBlockType
  slot: HspSlot[]
  harness: {
    '@enabled': { value: boolean }
    [key: string]: unknown
  }
  '@enabled': {
    value: boolean
    controller?: Record<string, unknown>
    snapshots?: unknown
  }
  endpoint?: string
  branch?: string
}

export type HspFlow = Record<string, HspBlock>

export interface HspPresetParams {
  activesnapshot: number
  activeexpsw?: number
  inputlevel: number
  outputlevel: number
  inst1Z: string
  inst2Z: string
  tempo: number
}

export interface HspSnapshot {
  name: string
  color: number | string
  source: number
  tempo: number
  valid: boolean
}

export interface HspPreset {
  cursor?: {
    flow: number
    path: number
    position: number
  }
  flow: HspFlow[]
  params: HspPresetParams
  snapshots: HspSnapshot[]
}

export interface HspDocument {
  meta: HspMeta
  preset: HspPreset
}

const VALID_BLOCK_TYPES = new Set<HspBlockType>([
  'input',
  'output',
  'split',
  'join',
  'amp',
  'cab',
  'fx',
  'send',
  'return',
  'looper',
  'ir',
])

const PROCESSING_TYPES = new Set<HspBlockType>([
  'amp',
  'cab',
  'fx',
  'split',
  'join',
  'send',
  'return',
  'looper',
  'ir',
])

export function validateHspDocument(doc: unknown): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  if (!doc || typeof doc !== 'object') {
    return { valid: false, errors: ['Document must be a JSON object'] }
  }

  const d = doc as Partial<HspDocument>

  // Validate meta
  if (!d.meta || typeof d.meta !== 'object') {
    errors.push('Missing meta object')
  } else {
    if (typeof d.meta.device_id !== 'number') errors.push('meta.device_id must be a number')
    if (typeof d.meta.device_version !== 'number') errors.push('meta.device_version must be a number')
    if (typeof d.meta.date !== 'number') errors.push('meta.date must be a number')
    if (typeof d.meta.name !== 'string' || !d.meta.name.trim()) errors.push('meta.name must be a non-empty string')
  }

  // Validate preset
  if (!d.preset || typeof d.preset !== 'object') {
    errors.push('Missing preset object')
    return { valid: false, errors }
  }

  const p = d.preset

  // Validate params
  if (!p.params || typeof p.params !== 'object') {
    errors.push('Missing preset.params object')
  } else {
    if (typeof p.params.activesnapshot !== 'number') errors.push('preset.params.activesnapshot must be a number')
    if (typeof p.params.inputlevel !== 'number') errors.push('preset.params.inputlevel must be a number')
    if (typeof p.params.outputlevel !== 'number') errors.push('preset.params.outputlevel must be a number')
    if (typeof p.params.inst1Z !== 'string') errors.push('preset.params.inst1Z must be a string')
    if (typeof p.params.inst2Z !== 'string') errors.push('preset.params.inst2Z must be a string')
    if (typeof p.params.tempo !== 'number') errors.push('preset.params.tempo must be a number')
  }

  // Validate snapshots
  if (!Array.isArray(p.snapshots) || p.snapshots.length !== HSP_SNAPSHOT_COUNT) {
    errors.push(`preset.snapshots must be an array of ${HSP_SNAPSHOT_COUNT} snapshot objects`)
  } else {
    p.snapshots.forEach((snap, idx) => {
      if (!snap || typeof snap !== 'object') {
        errors.push(`preset.snapshots[${idx}] must be an object`)
        return
      }
      if (typeof snap.name !== 'string') errors.push(`preset.snapshots[${idx}].name must be a string`)
      if (typeof snap.color !== 'number' && typeof snap.color !== 'string') errors.push(`preset.snapshots[${idx}].color must be a number or string`)
      if (typeof snap.source !== 'number') errors.push(`preset.snapshots[${idx}].source must be a number`)
      if (typeof snap.tempo !== 'number') errors.push(`preset.snapshots[${idx}].tempo must be a number`)
      if (typeof snap.valid !== 'boolean') errors.push(`preset.snapshots[${idx}].valid must be a boolean`)
    })
  }

  // Validate flows
  if (!Array.isArray(p.flow) || p.flow.length === 0 || p.flow.length > HSP_MAX_FLOWS) {
    errors.push(`preset.flow must be an array of 1 to ${HSP_MAX_FLOWS} flow objects`)
    return { valid: errors.length === 0, errors }
  }

  let totalProcessingBlocks = 0

  p.flow.forEach((flowObj, flowIdx) => {
    if (!flowObj || typeof flowObj !== 'object') {
      errors.push(`preset.flow[${flowIdx}] must be an object`)
      return
    }

    const occupiedCoords = new Set<string>()
    let inputCount = 0
    let outputCount = 0
    let hasPath0Input = false
    let hasPath1Input = false
    let hasPath0Output = false
    let hasPath1Output = false
    let splitCount = 0
    let joinCount = 0
    const routingBlocks: Array<{ blockKey: string; type: 'split' | 'join'; position: number }> = []

    for (const [blockKey, block] of Object.entries(flowObj)) {
      if (!block || typeof block !== 'object') {
        errors.push(`flow[${flowIdx}].${blockKey} must be an object`)
        continue
      }

      if (block.path !== 0 && block.path !== 1) {
        errors.push(`flow[${flowIdx}].${blockKey}.path must be 0 or 1`)
      }

      if (typeof block.position !== 'number' || !Number.isInteger(block.position) || block.position < 0 || block.position > 13) {
        errors.push(`flow[${flowIdx}].${blockKey}.position must be an integer between 0 and 13`)
      }

      if (!VALID_BLOCK_TYPES.has(block.type)) {
        errors.push(`flow[${flowIdx}].${blockKey}.type "${String(block.type)}" is invalid`)
      }

      // [hx-partb-stage2-schema]
      if (!block.harness || typeof block.harness !== 'object' || Array.isArray(block.harness)) {
        errors.push(`flow[${flowIdx}].${blockKey}.harness must be an object`)
      }
      if (
        !block['@enabled'] ||
        typeof block['@enabled'] !== 'object' ||
        typeof block['@enabled'].value !== 'boolean'
      ) {
        errors.push(`flow[${flowIdx}].${blockKey}['@enabled'].value must be a boolean`)
      }

      // Check coordinate uniqueness within flow
      const coord = `${block.path}:${block.position}`
      if (occupiedCoords.has(coord)) {
        errors.push(`flow[${flowIdx}] has overlapping block at path=${block.path}, position=${block.position} (${blockKey})`)
      }
      occupiedCoords.add(coord)

      // Endpoint & slot rules
      if (block.type === 'input') {
        inputCount++
        if (block.path === 0 && block.position === 0) {
          hasPath0Input = true
        } else if (block.path === 1 && block.position === 0) {
          hasPath1Input = true
        }
        if (block.position !== 0) {
          errors.push(`flow[${flowIdx}].${blockKey} input block must be at position 0`)
        }
      } else if (block.type === 'output') {
        outputCount++
        if (block.path === 0 && block.position === 13) {
          hasPath0Output = true
        } else if (block.path === 1 && block.position === 13) {
          hasPath1Output = true
        }
        if (block.position !== 13) {
          errors.push(`flow[${flowIdx}].${blockKey} output block must be at position 13`)
        }
        const outModel = Array.isArray(block.slot) ? block.slot[0]?.model : undefined
        if (
          typeof outModel === 'string' &&
          /^P35_OutputPath2(?:A|B|A_B)$/.test(outModel) &&
          (p.flow.length < 2 || flowIdx !== 0)
        ) {
          errors.push(
            `flow[${flowIdx}].${blockKey} uses cross-flow bridge output "${outModel}" without a target flow[1] (Path 2)`
          )
        }
      } else {
        if (block.position < 1 || block.position > 12) {
          errors.push(`flow[${flowIdx}].${blockKey} (${block.type}) must be at position 1..12`)
        }
      }

      if (block.type === 'split') {
        splitCount++
        routingBlocks.push({ blockKey, type: 'split', position: block.position })
      }
      if (block.type === 'join') {
        joinCount++
        routingBlocks.push({ blockKey, type: 'join', position: block.position })
      }
      if (PROCESSING_TYPES.has(block.type)) {
        totalProcessingBlocks++
      }

      // Slot validation
      if (!Array.isArray(block.slot) || block.slot.length === 0) {
        errors.push(`flow[${flowIdx}].${blockKey}.slot must be a non-empty array`)
      } else if (block.type !== 'cab' && block.slot.length > 1) {
        errors.push(`flow[${flowIdx}].${blockKey} (${block.type}) can only have 1 slot`)
      } else if (block.type === 'cab' && block.slot.length > 2) {
        errors.push(`flow[${flowIdx}].${blockKey} (cab) can have at most 2 slots`)
      }
    }

    if (inputCount === 0 || !hasPath0Input) {
      errors.push(`flow[${flowIdx}] is missing a path 0 input block (position 0)`)
    }
    if (outputCount === 0 || !hasPath0Output) {
      errors.push(`flow[${flowIdx}] is missing a path 0 output block (position 13)`)
    }

    const sortedRouting = [...routingBlocks].sort((a, b) => {
      if (a.position !== b.position) return a.position - b.position
      if (a.type !== b.type) return a.type === 'split' ? -1 : 1
      return a.blockKey.localeCompare(b.blockKey)
    })
    let activeParallelB = hasPath1Input
    let activeOriginLabel = hasPath1Input ? 'path 1 input at position 0' : ''
    for (const rb of sortedRouting) {
      if (rb.type === 'split') {
        if (activeParallelB) {
          errors.push(
            `flow[${flowIdx}] has nested/overlapping split block (${rb.blockKey} at position ${rb.position}) while parallel path B is already active from ${activeOriginLabel}`
          )
        }
        activeParallelB = true
        activeOriginLabel = `split ${rb.blockKey} at position ${rb.position}`
      } else {
        if (!activeParallelB) {
          errors.push(
            `flow[${flowIdx}] has join/merge block (${rb.blockKey} at position ${rb.position}) without an upstream split or path 1 input block at position 0`
          )
        }
        activeParallelB = false
        activeOriginLabel = ''
      }
    }
    if (activeParallelB && !hasPath1Output) {
      errors.push(
        `flow[${flowIdx}] has an unmerged parallel path B (splits=${splitCount}, joins=${joinCount}, path1Input=${hasPath1Input}) without a path 1 output at position 13`
      )
    }
  })

  if (totalProcessingBlocks > HSP_MAX_PROCESSING_BLOCKS) {
    errors.push(`Total processing blocks (${totalProcessingBlocks}) exceeds maximum of ${HSP_MAX_PROCESSING_BLOCKS}`)
  }

  return { valid: errors.length === 0, errors }
}

export function parseHspString(raw: string): { ok: true; data: HspDocument } | { ok: false; error: string } {
  // [hx-bugfix-audit-v5-7u-s2]
  const cleaned = String(raw ?? '').replace(/^\uFEFF/, '').trimStart()
  if (!cleaned.startsWith(HSP_FILE_PREFIX)) {
    return { ok: false, error: `Invalid .hsp file: must start with "${HSP_FILE_PREFIX}"` }
  }
  const jsonPart = cleaned.slice(HSP_FILE_PREFIX.length)
  let parsed: unknown
  try {
    parsed = JSON.parse(jsonPart)
  } catch (err) {
    return { ok: false, error: `Invalid .hsp JSON: ${err instanceof Error ? err.message : String(err)}` }
  }

  const validation = validateHspDocument(parsed)
  if (!validation.valid) {
    return { ok: false, error: `Schema validation failed: ${validation.errors.join('; ')}` }
  }

  return { ok: true, data: parsed as HspDocument }
}

export function serializeHspDocument(doc: HspDocument): string {
  return HSP_FILE_PREFIX + JSON.stringify(doc, null, 2)
}
