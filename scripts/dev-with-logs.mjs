#!/usr/bin/env node
import assert from 'assert'
import { spawn } from 'child_process'
import fs from 'fs'
import os from 'os'
// [hx-tier3-stage1-dev-logs]
import path from 'path'
import { fileURLToPath } from 'url'

const ANSI_REGEX =
  // eslint-disable-next-line no-control-regex
  /\u001B(?:\][^\u0007\u001B]*(?:\u0007|\u001B\\)|\[[0-?]*[ -/]*[@-~]|[@-Z\\-_])/g

export function stripAnsi(text) {
  return String(text ?? '').replace(ANSI_REGEX, '')
}

export function redactLogLine(line) {
  return String(line ?? '')
    .replace(
      /\b((?:GOOGLE_GENERATIVE_AI_API_KEY|GEMINI_API_KEY|ANTHROPIC_API_KEY|OPENAI_API_KEY|TAVILY_API_KEY|API_KEY|SECRET|TOKEN|PASSWORD|AUTHORIZATION)\s*[:=]\s*)([^\s"'`]+)/gi,
      '$1[REDACTED]'
    )
    .replace(/\b(Bearer\s+)[A-Za-z0-9._~+/=-]{8,}\b/gi, '$1[REDACTED]')
    .replace(/\b(sk-(?:proj-|ant-)?[A-Za-z0-9_-]{10,})\b/g, '[REDACTED]')
    .replace(/\b(tvly-[A-Za-z0-9_-]{8,})\b/g, '[REDACTED]')
    .replace(/\b(AIza[0-9A-Za-z_-]{20,})\b/g, '[REDACTED]')
}

export function isDevLoggingEnabled(env = process.env) {
  const raw = String(env.HX_DEBUG_LOGS ?? '1').trim().toLowerCase()
  return raw !== '0' && raw !== 'false' && raw !== 'off' && raw !== 'no'
}

function formatCompactTimestamp(d) {
  const pad = (n) => String(n).padStart(2, '0')
  return (
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_` +
    `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  )
}

function readReleaseVersion(root) {
  try {
    const v = fs.readFileSync(path.join(root, 'VERSION.txt'), 'utf8').trim()
    if (v) return v
  } catch {
    // ignore
  }
  return 'unknown'
}

export function createDevLogSession({
  root = process.cwd(),
  devLogsDir = path.join(root, 'logs', 'dev'),
  commandLabel = 'next dev',
} = {}) {
  const now = new Date()
  const ts = formatCompactTimestamp(now)
  const sessionId = `${ts}_${Math.random().toString(36).slice(2, 8)}`
  const runsDir = path.join(devLogsDir, 'runs')
  fs.mkdirSync(runsDir, { recursive: true })

  const runFile = path.join(runsDir, `dev_${sessionId}.log`)
  const latestFile = path.join(devLogsDir, 'dev_latest.log')
  const version = readReleaseVersion(root)

  const header =
    [
      '============================================================',
      `[HX Patch Gen v${version} — Next.js Dev Server Log]`,
      `Session ID : ${sessionId}`,
      `Started    : ${now.toISOString()}`,
      `Command    : ${commandLabel}`,
      `Working Dir: ${root}`,
      '============================================================',
    ].join('\n') + '\n'

  fs.writeFileSync(runFile, header, 'utf8')
  fs.writeFileSync(latestFile, header, 'utf8')

  const buffers = { stdout: '', stderr: '' }
  let closed = false

  const writeRawToBoth = (block) => {
    if (!block) return
    try {
      fs.appendFileSync(runFile, block, 'utf8')
      fs.appendFileSync(latestFile, block, 'utf8')
    } catch {
      try {
        fs.mkdirSync(runsDir, { recursive: true })
        fs.appendFileSync(runFile, block, 'utf8')
        fs.appendFileSync(latestFile, block, 'utf8')
      } catch {
        // Never crash the dev server wrapper if logs/dev/ is cleaned concurrently
      }
    }
  }

  const formatSanitizedLine = (streamLabel, rawLine) => {
    const clean = redactLogLine(stripAnsi(rawLine)).replace(/\r$/, '')
    return `[${new Date().toISOString()}] [${streamLabel}] ${clean}\n`
  }

  const pushChunk = (streamLabel, chunk) => {
    if (closed) return
    const text = Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk ?? '')
    buffers[streamLabel] += text
    const parts = buffers[streamLabel].split('\n')
    buffers[streamLabel] = parts.pop() ?? ''
    if (parts.length > 0) {
      let out = ''
      for (const ln of parts) {
        out += formatSanitizedLine(streamLabel, ln)
      }
      writeRawToBoth(out)
    }
  }

  const finalize = ({ exitCode = 0, signal = null } = {}) => {
    if (closed) return
    closed = true
    let tail = ''
    for (const streamLabel of ['stdout', 'stderr']) {
      if (buffers[streamLabel].length > 0) {
        tail += formatSanitizedLine(streamLabel, buffers[streamLabel])
        buffers[streamLabel] = ''
      }
    }
    const footer =
      tail +
      [
        '============================================================',
        `[HX-DEV-LOG] Stopped at ${new Date().toISOString()} | exitCode=${exitCode ?? 'null'} | signal=${signal ?? 'none'}`,
        '============================================================',
      ].join('\n') + '\n'
    writeRawToBoth(footer)
  }

  return {
    sessionId,
    runFile,
    latestFile,
    pushChunk,
    finalize,
  }
}

function runSelfTest() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hx-dev-log-test-'))
  try {
    const session = createDevLogSession({
      root: process.cwd(),
      devLogsDir: tmpDir,
      commandLabel: 'next dev --port 3000',
    })
    session.pushChunk(
      'stdout',
      '\u001B[32mReady in 1142ms\u001B[39m on http://localhost:3000\n'
    )
    session.pushChunk(
      'stderr',
      'env check TAVILY_API_KEY=tvly-secretkey12345 OPENAI_API_KEY=sk-proj-abcdefghijklmnop\n'
    )
    session.pushChunk('stdout', 'partial trailing line without newline')
    session.finalize({ exitCode: 0, signal: 'SIGINT' })

    assert.ok(fs.existsSync(session.runFile), 'Expected timestamped run log file to exist')
    assert.ok(fs.existsSync(session.latestFile), 'Expected dev_latest.log to exist')

    const latestContent = fs.readFileSync(session.latestFile, 'utf8')
    const runContent = fs.readFileSync(session.runFile, 'utf8')
    assert.strictEqual(latestContent, runContent, 'Expected dev_latest.log to match archive log')
    assert.ok(
      latestContent.includes('[stdout] Ready in 1142ms on http://localhost:3000'),
      'Expected ANSI codes to be stripped cleanly'
    )
    assert.ok(
      !latestContent.includes('\u001B'),
      'Expected zero raw ANSI escape bytes in saved log'
    )
    assert.ok(
      !latestContent.includes('tvly-secretkey12345') &&
        !latestContent.includes('sk-proj-abcdefghijklmnop') &&
        latestContent.includes('TAVILY_API_KEY=[REDACTED]') &&
        latestContent.includes('OPENAI_API_KEY=[REDACTED]'),
      'Expected API keys to be redacted before writing to disk'
    )
    assert.ok(
      latestContent.includes('partial trailing line without newline') &&
        latestContent.includes('exitCode=0 | signal=SIGINT'),
      'Expected trailing buffer flush and stop footer'
    )
    assert.strictEqual(isDevLoggingEnabled({ HX_DEBUG_LOGS: '0' }), false)
    assert.strictEqual(isDevLoggingEnabled({ HX_DEBUG_LOGS: '1' }), true)
    console.log('[PASS] scripts/dev-with-logs.mjs offline self-test passed')
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

function resolveNextInvocation(root, forwardArgs) {
  const nextDistBin = path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next')
  if (fs.existsSync(nextDistBin)) {
    return {
      cmd: process.execPath,
      cmdArgs: [nextDistBin, 'dev', ...forwardArgs],
    }
  }
  const nextBin = path.join(
    root,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'next.cmd' : 'next'
  )
  return {
    cmd: fs.existsSync(nextBin) ? nextBin : 'npx',
    cmdArgs: fs.existsSync(nextBin) ? ['dev', ...forwardArgs] : ['next', 'dev', ...forwardArgs],
  }
}

function ensureTrackedLogGitkeeps(root) {
  for (const relKeep of ['logs/.gitkeep', 'logs/lms/.gitkeep']) {
    try {
      const keepPath = path.join(root, relKeep)
      fs.mkdirSync(path.dirname(keepPath), { recursive: true })
      if (!fs.existsSync(keepPath)) {
        fs.writeFileSync(keepPath, '', 'utf8')
      }
    } catch {
      // ignore non-fatal placeholder restore errors
    }
  }
}

function main() {
  ensureTrackedLogGitkeeps(process.cwd())
  const rawArgs = process.argv.slice(2)
  if (rawArgs.includes('--self-test')) {
    runSelfTest()
    return
  }

  const noLog = rawArgs.includes('--no-log') || !isDevLoggingEnabled(process.env)
  const forwardArgs = rawArgs.filter((a) => a !== '--no-log')
  const root = process.cwd()
  const { cmd, cmdArgs } = resolveNextInvocation(root, forwardArgs)

  if (noLog) {
    const passthrough = spawn(cmd, cmdArgs, {
      cwd: root,
      stdio: 'inherit',
      env: process.env,
    })
    passthrough.on('close', (code, signal) => {
      process.exit(code ?? (signal ? 130 : 0))
    })
    return
  }

  const commandLabel = ['next', 'dev', ...forwardArgs].join(' ')
  let session = null
  try {
    session = createDevLogSession({ root, commandLabel })
    const relLatest = path.relative(root, session.latestFile)
    const relRun = path.relative(root, session.runFile)
    console.log(`[HX-DEV-LOG] Archiving dev server logs -> ${relLatest} (${relRun})`)
  } catch (err) {
    console.warn(
      `[HX-DEV-LOG] Could not initialize logs/dev/ (${err instanceof Error ? err.message : String(err)}); continuing without disk log.`
    )
  }

  const childEnv = {
    ...process.env,
    ...(process.stdout.isTTY && !process.env.FORCE_COLOR && !process.env.NO_COLOR
      ? { FORCE_COLOR: '1' }
      : {}),
  }

  const child = spawn(cmd, cmdArgs, {
    cwd: root,
    stdio: ['inherit', 'pipe', 'pipe'],
    env: childEnv,
  })

  child.stdout.on('data', (chunk) => {
    process.stdout.write(chunk)
    session?.pushChunk('stdout', chunk)
  })

  child.stderr.on('data', (chunk) => {
    process.stderr.write(chunk)
    session?.pushChunk('stderr', chunk)
  })

  let shuttingDown = false
  const handleSignal = (sig) => {
    if (shuttingDown) return
    shuttingDown = true
    if (!child.killed && child.exitCode === null) {
      if (sig !== 'SIGINT' || !process.stdin.isTTY) {
        try {
          child.kill(sig)
        } catch {
          // ignore
        }
      }
    }
    const sigExitCode = sig === 'SIGTERM' ? 143 : sig === 'SIGHUP' ? 129 : 130
    setTimeout(() => {
      if (!child.killed && child.exitCode === null) {
        try {
          child.kill('SIGKILL')
        } catch {
          // ignore
        }
      }
      session?.finalize({ exitCode: child.exitCode ?? sigExitCode, signal: sig })
      process.exit(sigExitCode)
    }, 5000).unref()
  }

  process.on('SIGINT', () => handleSignal('SIGINT'))
  process.on('SIGTERM', () => handleSignal('SIGTERM'))
  process.on('SIGHUP', () => handleSignal('SIGHUP'))

  child.on('error', (err) => {
    const msg = `[HX-DEV-LOG] Failed to spawn Next.js dev server: ${err.message}\n`
    process.stderr.write(msg)
    session?.pushChunk('stderr', msg)
    session?.finalize({ exitCode: 1, signal: null })
    process.exit(1)
  })

  child.on('close', (code, signal) => {
    session?.finalize({ exitCode: code, signal })
    process.exit(code ?? (signal ? 130 : 0))
  })
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main()
}
