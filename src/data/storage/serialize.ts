import type { AppData } from './types'
import { migrateToLatest } from '../migrations'
import { seedData } from '../defaults/seed'

export function parseAppData(json: string): AppData {
  const raw = JSON.parse(json) as unknown
  return migrateToLatest(raw)
}

export function safeParseAppData(json: string): { ok: true; data: AppData } | { ok: false; error: string } {
  try {
    return { ok: true, data: parseAppData(json) }
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Invalid JSON'
    return { ok: false, error: msg }
  }
}

export function stringifyAppData(data: AppData): string {
  return JSON.stringify(data)
}

export function coerceLoadedData(input: string | null): AppData {
  if (!input) return seedData()
  const parsed = safeParseAppData(input)
  if (!parsed.ok) return seedData()
  return parsed.data
}
