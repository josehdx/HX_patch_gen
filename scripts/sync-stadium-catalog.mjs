import fs from 'fs'
import os from 'os'
import path from 'path'

const HSP_PREFIX = 'rpshnosj'
const CATALOG_PATH = path.join(process.cwd(), 'lib', 'server', 'data', 'stadium-catalog.json')

const SCAN_DIRS = [
  '/Library/Application Support/Line 6/Helix Stadium Native/res/presets',
  path.join(os.homedir(), 'Documents', 'Line 6', 'Helix Stadium Native', 'Presets'),
]

function walkHspFiles(dir) {
  if (!fs.existsSync(dir)) return []
  const results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...walkHspFiles(full))
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.hsp')) {
      results.push(full)
    }
  }
  return results
}

function inferValueType(val) {
  if (typeof val === 'boolean') return 'boolean'
  if (typeof val === 'number') return Number.isInteger(val) ? 'integer' : 'float'
  return 'string'
}

function main() {
  const existing = fs.existsSync(CATALOG_PATH)
    ? JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'))
    : { models: {} }

  const models = existing.models ?? {}
  let filesScanned = 0
  let filesParsed = 0

  for (const dir of SCAN_DIRS) {
    const files = walkHspFiles(dir)
    for (const file of files) {
      filesScanned++
      try {
        const raw = fs.readFileSync(file, 'utf8')
        if (!raw.startsWith(HSP_PREFIX)) continue
        const doc = JSON.parse(raw.slice(HSP_PREFIX.length))
        filesParsed++

        const flows = doc?.preset?.flow ?? []
        for (const flow of flows) {
          for (const block of Object.values(flow)) {
            if (!block || typeof block !== 'object') continue
            const slots = Array.isArray(block.slot) ? block.slot : []
            for (const slot of slots) {
              if (!slot?.model) continue
              const id = slot.model
              if (!models[id]) {
                models[id] = {
                  model: id,
                  type: block.type || 'fx',
                  maxSlotsSeen: slots.length,
                  occurrences: 0,
                  params: {},
                }
              }
              models[id].occurrences = (models[id].occurrences ?? 0) + 1
              models[id].maxSlotsSeen = Math.max(models[id].maxSlotsSeen ?? 1, slots.length)

              for (const [pName, pObj] of Object.entries(slot.params ?? {})) {
                if (!pObj || typeof pObj !== 'object' || !('value' in pObj)) continue
                const val = pObj.value
                const ctrl = pObj.controller ?? {}
                const existingParam = models[id].params[pName]

                if (!existingParam) {
                  models[id].params[pName] = {
                    valueType: inferValueType(val),
                    min: typeof ctrl.min === 'number' ? ctrl.min : null,
                    max: typeof ctrl.max === 'number' ? ctrl.max : null,
                    observedMin: typeof val === 'number' ? val : null,
                    observedMax: typeof val === 'number' ? val : null,
                    sampleValue: val,
                  }
                } else if (typeof val === 'number') {
                  if (existingParam.observedMin === null || val < existingParam.observedMin) {
                    existingParam.observedMin = val
                  }
                  if (existingParam.observedMax === null || val > existingParam.observedMax) {
                    existingParam.observedMax = val
                  }
                  if (existingParam.min === null && typeof ctrl.min === 'number') {
                    existingParam.min = ctrl.min
                  }
                  if (existingParam.max === null && typeof ctrl.max === 'number') {
                    existingParam.max = ctrl.max
                  }
                }
              }
            }
          }
        }
      } catch {
        // skip unreadable/corrupt preset
      }
    }
  }

  const updated = {
    ...existing,
    generatedAt: new Date().toISOString(),
    stats: {
      ...(existing.stats ?? {}),
      filesScanned: (existing.stats?.filesScanned ?? 0) + filesScanned,
      filesParsed: (existing.stats?.filesParsed ?? 0) + filesParsed,
      uniqueModels: Object.keys(models).length,
    },
    models,
  }

  fs.writeFileSync(CATALOG_PATH, JSON.stringify(updated, null, 2), 'utf8')
  console.log(
    `Synced stadium-catalog.json: scanned ${filesScanned} files (${filesParsed} parsed), ${Object.keys(models).length} unique models.`
  )
}

main()
