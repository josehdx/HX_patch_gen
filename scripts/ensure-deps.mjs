#!/usr/bin/env node
import { execFileSync } from 'child_process'
import fs from 'fs'
import path from 'path'

const root = process.cwd()
const args = new Set(process.argv.slice(2))
const checkOnly = args.has('--check')
const forceInstall = args.has('--force')

// [hx-tier3-stage1-deps]
function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'))
  } catch (err) {
    throw new Error(`Invalid JSON in ${filePath}: ${err instanceof Error ? err.message : String(err)}`)
  }
}

function inspectDeps() {
  const issues = []
  const pkgPath = path.join(root, 'package.json')
  const lockPath = path.join(root, 'package-lock.json')
  const nmDir = path.join(root, 'node_modules')

  if (!fs.existsSync(pkgPath)) {
    return { ok: false, issues: ['Missing package.json'], checkedCount: 0 }
  }
  const pkg = readJson(pkgPath)
  const lock = fs.existsSync(lockPath) ? readJson(lockPath) : null
  const declared = {
    ...(pkg.dependencies || {}),
    ...(pkg.devDependencies || {}),
  }
  const pkgNames = Object.keys(declared)

  if (!fs.existsSync(nmDir)) {
    return { ok: false, issues: ['node_modules/ directory is missing'], checkedCount: pkgNames.length }
  }

  const requiredBins = ['tsc', 'next', ...('tsx' in declared ? ['tsx'] : [])]
  for (const binName of requiredBins) {
    const binPath = path.join(nmDir, '.bin', binName)
    if (!fs.existsSync(binPath)) {
      issues.push(`Missing CLI binary: node_modules/.bin/${binName}`)
    }
  }

  const lockPackages = lock && typeof lock.packages === 'object' ? lock.packages : null
  for (const name of pkgNames) {
    const installedPkgPath = path.join(nmDir, ...name.split('/'), 'package.json')
    if (!fs.existsSync(installedPkgPath)) {
      issues.push(`Missing package: ${name}`)
      continue
    }
    if (lockPackages) {
      const lockedEntry = lockPackages[`node_modules/${name}`]
      if (lockedEntry && typeof lockedEntry.version === 'string') {
        const installed = readJson(installedPkgPath)
        if (installed.version !== lockedEntry.version) {
          issues.push(`Version drift for ${name}: installed=${installed.version}, locked=${lockedEntry.version}`)
        }
      }
    }
  }

  return { ok: issues.length === 0, issues, checkedCount: pkgNames.length }
}

function main() {
  const initial = inspectDeps()
  if (initial.ok && !forceInstall) {
    console.log(`[OK] HX_patch_gen dependencies verified (${initial.checkedCount} packages synced with package-lock.json).`)
    return
  }

  if (checkOnly) {
    console.error('[FAIL] HX_patch_gen dependency check failed:')
    for (const issue of initial.issues) {
      console.error(`  - ${issue}`)
    }
    console.error('  Fix: npm run deps:sync')
    process.exit(1)
  }

  const hasLock = fs.existsSync(path.join(root, 'package-lock.json'))
  const npmCmd = hasLock ? ['ci'] : ['install']
  console.log(`[SYNC] Running npm ${npmCmd.join(' ')} in HX_patch_gen...`)
  execFileSync('npm', npmCmd, { cwd: root, stdio: 'inherit' })

  const after = inspectDeps()
  if (!after.ok) {
    console.error('[FAIL] Dependencies still invalid after install:')
    for (const issue of after.issues) {
      console.error(`  - ${issue}`)
    }
    process.exit(1)
  }
  console.log(`[OK] HX_patch_gen dependencies installed & verified (${after.checkedCount} packages).`)
}

main()
