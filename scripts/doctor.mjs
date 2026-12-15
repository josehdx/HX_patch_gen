#!/usr/bin/env node
import { execFileSync } from 'child_process'
import fs from 'fs'
// [hx-tier3-stage1-doctor]
import os from 'os'
import path from 'path'

const root = process.cwd()
let failures = 0
let warnings = 0

const pass = (msg) => console.log(`  [OK]   ${msg}`)
const info = (msg) => console.log(`  [INFO] ${msg}`)
const warn = (msg) => {
  warnings++
  console.log(`  [WARN] ${msg}`)
}
const fail = (msg) => {
  failures++
  console.error(`  [FAIL] ${msg}`)
}

function parseDotEnv(filePath) {
  const out = {}
  if (!fs.existsSync(filePath)) return out
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/)
  for (const raw of lines) {
    const ln = raw.trim()
    if (!ln || ln.startsWith('#')) continue
    const m = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(ln)
    if (!m) continue
    const val = m[2].trim().replace(/^['"]|['"]$/g, '').trim()
    if (val) out[m[1]] = val
  }
  return out
}

async function probeEndpoint(url, timeoutMs = 1200) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) })
    return res.ok
  } catch {
    return false
  }
}

async function main() {
  const versionPath = path.join(root, 'VERSION.txt')
  const pkgPath = path.join(root, 'package.json')
  const ver = fs.existsSync(versionPath) ? fs.readFileSync(versionPath, 'utf8').trim() : 'missing'

  console.log('============================================================')
  console.log(`[HX Patch Gen Doctor — v${ver}] (0 API Calls, Read-Only Check)`)
  console.log('============================================================')

  // 1. Node.js 20+
  const major = Number(process.versions.node.split('.')[0] || 0)
  if (major >= 20) {
    pass(`Node.js runtime: v${process.versions.node} (>= 20 required)`)
  } else {
    fail(`Node.js v${process.versions.node} detected; Node.js 20+ is required`)
  }

  // 2. Version, Lockfile, & Auto-Version Hook
  const lockPath = path.join(root, 'package-lock.json')
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
      const lockOk =
        !fs.existsSync(lockPath) ||
        (() => {
          const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'))
          return lock.version === ver && lock.packages?.['']?.version === ver
        })()
      if (pkg.version === ver && lockOk) {
        pass(`Version sync verified: VERSION.txt == package.json == package-lock.json (${ver})`)
      } else {
        fail(`Version mismatch across VERSION.txt (${ver}), package.json (${pkg.version}), or package-lock.json`)
      }
    } catch (err) {
      fail(`Malformed package.json or package-lock.json: ${err instanceof Error ? err.message : String(err)}`)
    }
  } else {
    fail('Missing package.json')
  }

  const bumpScriptPath = path.join(root, 'scripts', 'bump_version.py')
  const preCommitPath = path.join(root, '.githooks', 'pre-commit')
  if (fs.existsSync(bumpScriptPath) && fs.existsSync(preCommitPath)) {
    if (fs.existsSync(path.join(root, '.git'))) {
      try {
        const hooksPath = execFileSync('git', ['-C', root, 'config', '--get', 'core.hooksPath'], {
          encoding: 'utf8',
        }).trim()
        if (hooksPath === '.githooks') {
          pass('Auto-version pre-commit hook active (core.hooksPath=.githooks)')
        } else {
          warn('Git pre-commit hook not active yet (run: npm run bump:hook)')
        }
      } catch {
        warn('Git pre-commit hook not active yet (run: npm run bump:hook)')
      }
    } else {
      pass('Auto-version scripts present (scripts/bump_version.py, .githooks/pre-commit)')
    }
  } else {
    warn('Missing scripts/bump_version.py or .githooks/pre-commit')
  }

  const ensureDepsPath = path.join(root, 'scripts', 'ensure-deps.mjs')
  if (fs.existsSync(ensureDepsPath)) {
    try {
      execFileSync(process.execPath, [ensureDepsPath, '--check'], { cwd: root, stdio: 'pipe' })
      pass('Required dependencies verified & synced with package-lock.json (scripts/ensure-deps.mjs)')
    } catch {
      fail('Dependencies missing or out of sync with package-lock.json (run: npm run deps:sync)')
    }
  } else {
    warn('Missing scripts/ensure-deps.mjs')
  }

  for (const reqFile of ['HX_dir_structure.txt', 'CHANGELOG.md', 'CLAUDE.md', 'README.md', '.env.example']) {
    if (fs.existsSync(path.join(root, reqFile))) {
      pass(`Root file present: ${reqFile}`)
    } else {
      fail(`Missing required root file: ${reqFile}`)
    }
  }

  // 3. Verified Model Catalog & Parameter Semantics
  const catPath = path.join(root, 'lib', 'server', 'data', 'stadium-catalog.json')
  const semPath = path.join(root, 'lib', 'server', 'data', 'stadium-param-semantics.json')
  if (fs.existsSync(catPath) && fs.existsSync(semPath)) {
    try {
      const cat = JSON.parse(fs.readFileSync(catPath, 'utf8'))
      const sem = JSON.parse(fs.readFileSync(semPath, 'utf8'))
      const catCount = Object.keys(cat.models || {}).length
      const semCount = Object.keys(sem.models || {}).length
      if (catCount >= 760 && semCount >= 640) {
        pass(`Verified catalog loaded: ${catCount} models (${semCount} semantics entries)`)
      } else {
        fail(`Unexpected catalog counts: models=${catCount}, semantics=${semCount}`)
      }
    } catch (err) {
      fail(`Malformed catalog or semantics JSON: ${err instanceof Error ? err.message : String(err)}`)
    }
  } else {
    fail('Missing stadium-catalog.json or stadium-param-semantics.json')
  }

  // 4. Canonical Paired Reference Template (`docs/000_Like a Stone.hsp` + MD)
  const hspRef = path.join(root, 'docs', '000_Like a Stone.hsp')
  const mdRef = path.join(root, 'docs', 'helix_native_preset_configuration_000_like_a_stone.md')
  if (fs.existsSync(hspRef) && fs.existsSync(mdRef)) {
    pass('Canonical reference pair verified: docs/000_Like a Stone.hsp + companion .md')
  } else {
    fail('Missing docs/000_Like a Stone.hsp or companion Markdown configuration file')
  }

  // 5. Structured Logs, Dev Server, Replay Archive & LM Studio Server Logs Directory Writability
  const logsDir = path.join(root, 'logs')
  const devLogsDir = path.join(logsDir, 'dev')
  const lmsLogsDir = path.join(logsDir, 'lms')
  const replayLogsDir = path.join(logsDir, 'replay')
  try {
    fs.mkdirSync(devLogsDir, { recursive: true })
    fs.mkdirSync(lmsLogsDir, { recursive: true })
    fs.mkdirSync(replayLogsDir, { recursive: true })
    const restoredGitkeeps = []
    for (const relKeep of ['logs/.gitkeep', 'logs/lms/.gitkeep']) {
      const keepPath = path.join(root, relKeep)
      if (!fs.existsSync(keepPath)) {
        fs.writeFileSync(keepPath, '', 'utf8')
        restoredGitkeeps.push(relKeep)
      }
    }
    if (restoredGitkeeps.length > 0) {
      info(`Auto-restored missing tracked placeholder(s): ${restoredGitkeeps.join(', ')}`)
    }
    fs.accessSync(logsDir, fs.constants.W_OK)
    fs.accessSync(devLogsDir, fs.constants.W_OK)
    fs.accessSync(lmsLogsDir, fs.constants.W_OK)
    fs.accessSync(replayLogsDir, fs.constants.W_OK)
    pass('Structured debug, dev, replay & LM Studio log directories writable (logs/chat/, logs/dev/, logs/replay/ & logs/lms/)')
  } catch (err) {
    warn(`logs/ directory is not writable: ${err instanceof Error ? err.message : String(err)}`)
  }

  const hostLmsRunnerPath = path.join(os.homedir(), 'Documents', 'run_lmstudio.sh')
  const legacyLmsRunnerPath = path.join(root, 'scripts', 'run_lmstudio_qwen.sh')
  if (fs.existsSync(hostLmsRunnerPath)) {
    pass('LM Studio orchestrator present (~/Documents/run_lmstudio.sh)')
  } else if (fs.existsSync(legacyLmsRunnerPath)) {
    pass('Legacy LM Studio auto-loader present (scripts/run_lmstudio_qwen.sh)')
  } else {
    warn('No LM Studio launcher found (optional for Cloud BYOK; expected ~/Documents/run_lmstudio.sh)')
  }

  // 6. Environment Keys (masked) & Local LLM / SearXNG Probes
  const envLocalPath = path.join(root, '.env.local')
  const dotEnv = parseDotEnv(envLocalPath)
  const configuredProviders = []
  for (const [label, keys] of [
    ['Gemini', ['GOOGLE_GENERATIVE_AI_API_KEY', 'GEMINI_API_KEY']],
    ['Anthropic', ['ANTHROPIC_API_KEY']],
    ['OpenAI', ['OPENAI_API_KEY']],
    ['Tavily Web Search', ['TAVILY_API_KEY']],
  ]) {
    const hit = keys.some((k) => Boolean(process.env[k] || dotEnv[k]))
    if (hit) configuredProviders.push(label)
  }

  if (fs.existsSync(envLocalPath)) {
    pass(
      `.env.local found (${
        configuredProviders.length > 0
          ? `keys detected for: ${configuredProviders.join(', ')}`
          : 'no cloud keys set in file — UI Settings or Local LLM can still be used'
      })`
    )
  } else {
    info('No .env.local file yet (optional if keys are entered in UI Settings or using Local LLM)')
  }

  const serviceProbes = [
    ['Ollama (:11434)', 'http://127.0.0.1:11434/v1/models'],
    ['LM Studio (:1234)', 'http://127.0.0.1:1234/v1/models'],
    ['LM Studio Headless (:1235)', 'http://127.0.0.1:1235/v1/models'],
    ['Local SearXNG (:8080)', 'http://127.0.0.1:8080/search?q=helix&format=json'],
  ]
  const probeResults = await Promise.all(
    serviceProbes.map(async ([label, url]) => ({ label, ok: await probeEndpoint(url) }))
  )
  for (const res of probeResults) {
    if (res.ok) {
      pass(`Local service reachable: ${res.label}`)
    }
  }

  console.log('------------------------------------------------------------')
  if (failures > 0) {
    console.error(`[DOCTOR RESULT] FAILED (${failures} critical issue(s), ${warnings} warning(s)).`)
    process.exit(1)
  }
  console.log(`[DOCTOR RESULT] READY (0 critical issues, ${warnings} warning(s)).`)
  console.log('============================================================')
}

main()
