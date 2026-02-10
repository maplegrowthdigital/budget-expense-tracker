import type { AppDataV1, AppDataV2 } from '../storage/types'

export function v1ToV2(input: AppDataV1): AppDataV2 {
  return {
    version: 2,
    categories: input.categories,
    expenses: input.expenses,
    budgets: input.budgets,
    recurringExpenses: [],
    preferences: input.preferences,
  }
}

