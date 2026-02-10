import { createContext, useContext, type Dispatch } from 'react'
import type { AppData, Expense, MonthlyBudget, RecurringExpense } from '../../data/storage/types'

export type Filters = {
  categoryId: string | 'all'
  query: string
}

export type AppState = {
  data: AppData
  ui: {
    selectedMonth: string // YYYY-MM
    filters: Filters
  }
}

export type Action =
  | { type: 'UI_SET_MONTH'; month: string }
  | { type: 'UI_SET_FILTERS'; filters: Partial<Filters> }
  | { type: 'EXPENSE_ADD'; expense: Omit<Expense, 'id' | 'createdAtISO' | 'updatedAtISO'> }
  | { type: 'EXPENSE_UPDATE'; id: string; patch: Partial<Omit<Expense, 'id' | 'createdAtISO'>> }
  | { type: 'EXPENSE_DELETE'; id: string }
  | { type: 'EXPENSE_RESTORE'; expense: Expense }
  | { type: 'EXPENSES_BULK_ADD'; expenses: Expense[] }
  | {
      type: 'BUDGET_SET_MONTH'
      month: string
      patch: Partial<Omit<MonthlyBudget, 'categoryLimits'>> & { categoryLimits?: Record<string, number | null> }
    }
  | { type: 'RECURRING_ADD'; rule: Omit<RecurringExpense, 'id' | 'createdAtISO' | 'updatedAtISO'> }
  | { type: 'RECURRING_UPDATE'; id: string; patch: Partial<Omit<RecurringExpense, 'id' | 'createdAtISO'>> }
  | { type: 'RECURRING_DELETE'; id: string }
  | { type: 'CATEGORY_ADD'; name: string; color?: string }
  | { type: 'CATEGORY_RENAME'; id: string; name: string }
  | { type: 'CATEGORY_DELETE'; id: string }
  | { type: 'PREFERENCES_SET'; patch: Partial<AppData['preferences']> }
  | { type: 'DATA_REPLACE'; data: AppData }
  | { type: 'DATA_RESET' }

export const StateCtx = createContext<AppState | null>(null)
export const DispatchCtx = createContext<Dispatch<Action> | null>(null)

export function useAppState(): AppState {
  const v = useContext(StateCtx)
  if (!v) throw new Error('useAppState must be used within AppProvider')
  return v
}

export function useAppDispatch(): Dispatch<Action> {
  const v = useContext(DispatchCtx)
  if (!v) throw new Error('useAppDispatch must be used within AppProvider')
  return v
}
