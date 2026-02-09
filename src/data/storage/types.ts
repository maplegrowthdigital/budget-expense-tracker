export type Expense = {
  id: string
  amountCents: number
  categoryId: string
  dateISO: string // YYYY-MM-DD
  note?: string
  createdAtISO: string
  updatedAtISO: string
}

export type Category = {
  id: string
  name: string
  color?: string
  isDefault?: boolean
}

export type MonthlyBudget = {
  month: string // YYYY-MM
  overallLimitCents?: number
  categoryLimits?: Record<string, number>
}

export type AppDataV1 = {
  version: 1
  categories: Category[]
  expenses: Expense[]
  budgets: MonthlyBudget[]
  preferences: {
    currency: string
    startOfWeek: 'mon' | 'sun'
  }
}

export type AppData = AppDataV1

export interface StorageEngine {
  load(): AppData
  save(data: AppData): void
}

