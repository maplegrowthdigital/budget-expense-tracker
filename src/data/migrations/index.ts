import type { AppData } from '../storage/types'
import { v0ToV1 } from './v0_to_v1'
import { v1ToV2 } from './v1_to_v2'
import type { AppDataV1 } from '../storage/types'

export const LATEST_VERSION = 2 as const

function getVersion(input: unknown): number | undefined {
  if (!input || typeof input !== 'object') return undefined
  const v = (input as Record<string, unknown>).version
  return typeof v === 'number' ? v : undefined
}

export function migrateToLatest(input: unknown): AppData {
  const version = getVersion(input)
  if (version === 2) return input as AppData
  if (version === 1) return v1ToV2(input as AppDataV1)
  return v1ToV2(v0ToV1(input))
}
