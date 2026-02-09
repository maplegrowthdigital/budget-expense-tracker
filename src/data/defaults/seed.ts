import { DEFAULT_CATEGORIES } from './categories'
import type { AppDataV1 } from '../storage/types'

export function seedData(): AppDataV1 {
  return {
    version: 1,
    categories: DEFAULT_CATEGORIES,
    expenses: [],
    budgets: [],
    preferences: {
      currency: 'USD',
      startOfWeek: 'sun',
    },
  }
}

