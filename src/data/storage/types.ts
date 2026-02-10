export type Expense = {
  id: string
  amountCents: number
  categoryId: string
  dateISO: string // YYYY-MM-DD
  note?: string
  recurringId?: string
  createdAtISO: string
  updatedAtISO: string
}

export type RecurringExpense = {
  id: string
  amountCents: number
  categoryId: string
  note?: string

  startDateISO: string // first eligible date (YYYY-MM-DD)
  endDateISO?: string // optional (YYYY-MM-DD)

  cadence: 'weekly' | 'monthly'
  interval: number // every N weeks/months (MVP: UI defaults to 1)

  // Weekly: 0..6 (Sun..Sat). Monthly: 1..31.
  dayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  dayOfMonth?: number

  isActive: boolean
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

export type AppDataV2 = {
  version: 2
  categories: Category[]
  expenses: Expense[]
  budgets: MonthlyBudget[]
  recurringExpenses: RecurringExpense[]
  preferences: AppDataV1['preferences']
}

export type AppData = AppDataV2

export interface StorageEngine {
  load(): Promise<AppData>
  save(data: AppData): Promise<void>
}
