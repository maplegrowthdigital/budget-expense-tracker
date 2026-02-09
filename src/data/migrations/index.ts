import type { AppData } from '../storage/types'
import { v0ToV1 } from './v0_to_v1'

export const LATEST_VERSION = 1 as const

function getVersion(input: unknown): number | undefined {
  if (!input || typeof input !== 'object') return undefined
  const v = (input as Record<string, unknown>).version
  return typeof v === 'number' ? v : undefined
}

export function migrateToLatest(input: unknown): AppData {
  const version = getVersion(input)
  if (version === 1) return input as AppData
  return v0ToV1(input)
}
