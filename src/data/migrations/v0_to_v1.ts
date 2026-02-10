import type { AppDataV1 } from '../storage/types'
import { DEFAULT_CATEGORIES } from '../defaults/categories'

// Best-effort migration for any older/unversioned payloads into v1.
export function v0ToV1(input: unknown): AppDataV1 {
  const seeded: AppDataV1 = {
    version: 1,
    categories: DEFAULT_CATEGORIES,
    expenses: [],
    budgets: [],
    preferences: { currency: 'CAD', startOfWeek: 'sun' },
  }
  if (!input || typeof input !== 'object') return seeded

  const obj = input as Record<string, unknown>
  const categories = Array.isArray(obj.categories) ? (obj.categories as AppDataV1['categories']) : seeded.categories
  const expenses = Array.isArray(obj.expenses) ? (obj.expenses as AppDataV1['expenses']) : seeded.expenses
  const budgets = Array.isArray(obj.budgets) ? (obj.budgets as AppDataV1['budgets']) : seeded.budgets

  const prefRaw = obj.preferences
  const preferences =
    prefRaw && typeof prefRaw === 'object'
      ? {
          currency:
            typeof (prefRaw as Record<string, unknown>).currency === 'string'
              ? ((prefRaw as Record<string, unknown>).currency as string)
              : seeded.preferences.currency,
          startOfWeek: ((prefRaw as Record<string, unknown>).startOfWeek === 'mon' ? 'mon' : 'sun') as 'mon' | 'sun',
        }
      : seeded.preferences

  return {
    version: 1,
    categories,
    expenses,
    budgets,
    preferences,
  }
}
