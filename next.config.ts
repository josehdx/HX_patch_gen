import type { NextConfig } from 'next'
// eslint-disable-next-line @typescript-eslint/no-require-imports
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  // [hx-final-polish-s1-next-config]
  skipWaiting: false,
  disable: process.env.NODE_ENV === 'development',
})

import fs from 'fs'
import path from 'path'

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { version: pkgVersion } = require('./package.json')

function resolveReleaseVersion(): string {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), 'VERSION.txt'), 'utf8').trim()
    if (raw) return raw
  } catch {
    // Fallback to package.json version
  }
  return pkgVersion
}

const nextConfig: NextConfig = {
  output: 'standalone',
  devIndicators: false,
  env: { NEXT_PUBLIC_APP_VERSION: resolveReleaseVersion() },
}

export default withPWA(nextConfig)
