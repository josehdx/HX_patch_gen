import { NextResponse } from 'next/server'
import {
  getAvailableVersions,
  getCountsByVersion,
  getDefaultVersion,
} from '@/lib/server/helix-catalog'

export async function GET() {
  return NextResponse.json({
    availableVersions: getAvailableVersions(),
    defaultVersion: getDefaultVersion(),
    countsByVersion: getCountsByVersion(),
  })
}
