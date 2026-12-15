import fs from 'fs'
import path from 'path'
import { NextResponse } from 'next/server'
import {
  getAvailableVersions,
  getCountsByVersion,
  getDefaultVersion,
} from '@/lib/server/helix-catalog'

function getAppReleaseVersion(): string {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), 'VERSION.txt'), 'utf8').trim()
    if (raw) return raw
  } catch {
    // fallback
  }
  return process.env.NEXT_PUBLIC_APP_VERSION || '1.9.6'
}

// [hx-tier2-stage1-catalog-meta]
export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json({
    appVersion: getAppReleaseVersion(),
    availableVersions: getAvailableVersions(),
    defaultVersion: getDefaultVersion(),
    countsByVersion: getCountsByVersion(),
  })
}
