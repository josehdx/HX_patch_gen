import fs from 'fs'
import os from 'os'
import path from 'path'
// [hx-tier1-stage2-sync-catalog]
import { execFileSync } from 'child_process'

const HSP_PREFIX = 'rpshnosj'
const CATALOG_PATH = path.join(process.cwd(), 'lib', 'server', 'data', 'stadium-catalog.json')
const DEFAULT_EXTRA_DEFS = '/tmp/helixgen_inspect/helixgen-core-main/src/helixgen/device/_defs_data.json'
const NATIVE_RES_DIR = '/Library/Application Support/Line 6/Helix Stadium Native/res'
const VST3_PLIST = '/Library/Audio/Plug-Ins/VST3/Line 6/Helix Stadium Native.vst3/Contents/Info.plist'

const SCAN_DIRS = [
  path.join(NATIVE_RES_DIR, 'presets'),
  path.join(os.homedir(), 'Documents', 'Line 6', 'Helix Stadium Native', 'Presets'),
]

const SKIP_CATEGORIES = new Set([
  'input',
  'output',
  'split',
  'join',
  'merge',
  'looper',
  'fx loop',
  'fxloop',
  'send',
  'return',
])

function compareSemver(a, b) {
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

function getInstalledPluginVersion() {
  try {
    if (fs.existsSync(VST3_PLIST)) {
      const out = execFileSync('defaults', ['read', VST3_PLIST, 'CFBundleShortVersionString'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim()
      if (out) return out
    }
  } catch {
    // fallback
  }
  return '1.3.3.1'
}

// Minimal pure-JS MessagePack decoder for c63md-*.bin
function decodeMsgPack(buf, offset = 0) {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength)
  let pos = offset

  function readStr(len) {
    const s = buf.toString('utf8', pos, pos + len)
    pos += len
    return s
  }

  function readVal() {
    const b = buf[pos++]
    if (b <= 0x7f) return b
    if (b >= 0xe0) return b - 256
    if ((b & 0xf0) === 0x80) return readMap(b & 0x0f)
    if ((b & 0xf0) === 0x90) return readArray(b & 0x0f)
    if ((b & 0xe0) === 0xa0) return readStr(b & 0x1f)

    switch (b) {
      case 0xc0: return null
      case 0xc2: return false
      case 0xc3: return true
      case 0xc4: { const l = buf[pos++]; const r = buf.subarray(pos, pos + l); pos += l; return r }
      case 0xc5: { const l = view.getUint16(pos); pos += 2; const r = buf.subarray(pos, pos + l); pos += l; return r }
      case 0xc6: { const l = view.getUint32(pos); pos += 4; const r = buf.subarray(pos, pos + l); pos += l; return r }
      case 0xca: { const v = view.getFloat32(pos); pos += 4; return v }
      case 0xcb: { const v = view.getFloat64(pos); pos += 8; return v }
      case 0xcc: return buf[pos++]
      case 0xcd: { const v = view.getUint16(pos); pos += 2; return v }
      case 0xce: { const v = view.getUint32(pos); pos += 4; return v }
      case 0xcf: { const v = Number(view.getBigUint64(pos)); pos += 8; return v }
      case 0xd0: { const v = view.getInt8(pos); pos += 1; return v }
      case 0xd1: { const v = view.getInt16(pos); pos += 2; return v }
      case 0xd2: { const v = view.getInt32(pos); pos += 4; return v }
      case 0xd3: { const v = Number(view.getBigInt64(pos)); pos += 8; return v }
      case 0xd9: return readStr(buf[pos++])
      case 0xda: { const l = view.getUint16(pos); pos += 2; return readStr(l) }
      case 0xdb: { const l = view.getUint32(pos); pos += 4; return readStr(l) }
      case 0xdc: { const l = view.getUint16(pos); pos += 2; return readArray(l) }
      case 0xdd: { const l = view.getUint32(pos); pos += 4; return readArray(l) }
      case 0xde: { const l = view.getUint16(pos); pos += 2; return readMap(l) }
      case 0xdf: { const l = view.getUint32(pos); pos += 4; return readMap(l) }
      default:
        throw new Error(`Unsupported msgpack byte 0x${b.toString(16)} at ${pos - 1}`)
    }
  }

  function readArray(len) {
    const arr = []
    for (let i = 0; i < len; i++) arr.push(readVal())
    return arr
  }

  function readMap(len) {
    const obj = {}
    for (let i = 0; i < len; i++) {
      const k = String(readVal())
      obj[k] = readVal()
    }
    return obj
  }

  return readVal()
}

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

function parseVersionFromModeldefs(modeldefsName) {
  const m = String(modeldefsName || '').match(/(\d+)_(\d+)_(\d+)_(\d+)/)
  if (!m) return '1.4.0'
  const [, major, minor, patch] = m
  return `${major}.${minor}.${patch}`
}

function getExtraDefsPath() {
  const idx = process.argv.indexOf('--extra-defs')
  if (idx !== -1 && process.argv[idx + 1]) {
    return process.argv[idx + 1]
  }
  return DEFAULT_EXTRA_DEFS
}

function main() {
  const installedVersion = getInstalledPluginVersion()
  const existing = fs.existsSync(CATALOG_PATH)
    ? JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'))
    : { models: {} }

  const models = existing.models ?? {}

  // Ensure existing models have minVersion and displayName
  for (const [id, entry] of Object.entries(models)) {
    if (!entry.minVersion) {
      entry.minVersion = installedVersion
    }
    if (!entry.displayName) {
      entry.displayName = id
    }
  }

  // Optional: parse installed Native c63md-*.bin if present
  const modeldefsDir = path.join(NATIVE_RES_DIR, 'modeldefs')
  if (fs.existsSync(modeldefsDir)) {
    const bins = fs
      .readdirSync(modeldefsDir)
      .filter((f) => f.startsWith('c63md-') && !f.startsWith('c63freemd-') && f.endsWith('.bin'))
      .sort()
    if (bins.length > 0) {
      try {
        const buf = fs.readFileSync(path.join(modeldefsDir, bins[bins.length - 1]))
        const magicIdx = buf.indexOf('ldompgsm')
        if (magicIdx !== -1) {
          const decoded = decodeMsgPack(buf, magicIdx + 8)
          if (decoded && typeof decoded === 'object') {
            for (const id of Object.keys(decoded)) {
            if (models[id] && compareSemver(installedVersion, models[id].minVersion || installedVersion) < 0) {
                models[id].minVersion = installedVersion
              }       
            }
          }
        }
      } catch (err) {
        console.warn(`[sync-stadium-catalog] Skipping c63md binary parse: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
  }

  // Scan .hsp presets (idempotent per-run occurrence counter)
  let filesScanned = 0
  let filesParsed = 0
  const runOccurrences = new Map()
  for (const dir of SCAN_DIRS) {
    for (const file of walkHspFiles(dir)) {
      filesScanned++
      try {
        const raw = fs.readFileSync(file, 'utf8')
        if (!raw.startsWith(HSP_PREFIX)) continue
        const doc = JSON.parse(raw.slice(HSP_PREFIX.length))
        filesParsed++
        for (const flow of doc?.preset?.flow ?? []) {
          for (const block of Object.values(flow)) {
            if (!block || typeof block !== 'object') continue
            const slots = Array.isArray(block.slot) ? block.slot : []
            for (const slot of slots) {
              if (!slot?.model) continue
              const id = slot.model
              if (!models[id]) {
                models[id] = {
                  model: id,
                  displayName: id,
                  type: block.type || 'fx',
                  minVersion: installedVersion,
                  maxSlotsSeen: slots.length,
                  occurrences: 0,
                  params: {},
                }
              }
              const seenInRun = (runOccurrences.get(id) ?? 0) + 1
              runOccurrences.set(id, seenInRun)
              models[id].occurrences = Math.max(models[id].occurrences ?? 0, seenInRun)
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
                  if (existingParam.valueType === 'integer' && !Number.isInteger(val)) {
                    existingParam.valueType = 'float'
                  }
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
        // skip
      }
    }
  }

  // Ingest optional --extra-defs (e.g., v1.4.0 _defs_data.json)
  const extraDefsPath = getExtraDefsPath()
  let extraAdded = 0
  const netNewV14Models = []

  if (extraDefsPath && fs.existsSync(extraDefsPath)) {
    const extra = JSON.parse(fs.readFileSync(extraDefsPath, 'utf8'))
    const extraVersion = parseVersionFromModeldefs(extra?.source?.modeldefs)
    const extraModels = extra?.models ?? {}
    const extraCategories = extra?.model_categories ?? {}
    const extraNames = extra?.model_names ?? {}
    const extraParams = extra?.model_params ?? {}

    for (const [modelId, numId] of Object.entries(extraModels)) {
      if (models[modelId]) continue // never overwrite existing 1.3.3.1 model

      const cat = String(extraCategories[modelId] ?? 'fx').toLowerCase()
      if (SKIP_CATEGORIES.has(cat)) continue

      const rawParams = extraParams[String(numId)] ?? {}
      if ('irhash' in rawParams || 'Weights' in rawParams) continue

      const convertedParams = {}
      for (const [pName, pDef] of Object.entries(rawParams)) {
        if (!pDef || typeof pDef !== 'object') continue
        const defVal = pDef.default ?? pDef.value ?? 0
        convertedParams[pName] = {
          valueType: inferValueType(defVal),
          min: typeof pDef.min === 'number' ? pDef.min : null,
          max: typeof pDef.max === 'number' ? pDef.max : null,
          observedMin: typeof defVal === 'number' ? defVal : null,
          observedMax: typeof defVal === 'number' ? defVal : null,
          sampleValue: defVal,
        }
      }

      const type = cat === 'amp' ? 'amp' : cat === 'cab' ? 'cab' : 'fx'
      const displayName = String(extraNames[String(numId)] ?? modelId)

      models[modelId] = {
        model: modelId,
        displayName,
        type,
        minVersion: extraVersion,
        maxSlotsSeen: type === 'cab' ? 2 : 1,
        occurrences: 0,
        params: convertedParams,
      }
      extraAdded++
      netNewV14Models.push(modelId)
    }
  }

  const versionSet = new Set([installedVersion])
  for (const entry of Object.values(models)) {
    if (entry.minVersion) versionSet.add(entry.minVersion)
  }
  const availableVersions = [...versionSet].sort(compareSemver)

  const updated = {
    ...existing,
    generatedAt: new Date().toISOString(),
    installedPluginVersion: installedVersion,
    defaultVersion: installedVersion,
    availableVersions,
    stats: {
      ...(existing.stats ?? {}),
      filesScanned: filesScanned > 0 ? filesScanned : (existing.stats?.filesScanned ?? 0),
      filesParsed: filesParsed > 0 ? filesParsed : (existing.stats?.filesParsed ?? 0),
      uniqueModels: Object.keys(models).length,
    },
    models,
  }

  fs.writeFileSync(CATALOG_PATH, JSON.stringify(updated, null, 2), 'utf8')
  console.log(
    `Synced stadium-catalog.json: total=${Object.keys(models).length}, versions=${availableVersions.join(', ')}, netNew(${extraAdded})=${netNewV14Models.slice(0, 15).join(', ')}${netNewV14Models.length > 15 ? '...' : ''}`
  )
}

main()
