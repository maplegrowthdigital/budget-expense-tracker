import { DEFAULT_CATEGORIES } from './categories'
import type { AppDataV2 } from '../storage/types'

export function seedData(): AppDataV2 {
  return {
    version: 2,
    categories: DEFAULT_CATEGORIES,
    expenses: [],
    budgets: [],
    recurringExpenses: [],
    preferences: {
      currency: 'CAD',
      startOfWeek: 'sun',
    },
  }
}
