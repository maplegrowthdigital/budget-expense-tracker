import type { AppData, Expense, MonthlyBudget, RecurringExpense } from '../data/storage/types'
import { listDaysForMonth, monthFromDateISO } from './date'

export function getExpensesForMonth(data: AppData, month: string): Expense[] {
  return data.expenses.filter((e) => monthFromDateISO(e.dateISO) === month)
}

export function getTotalSpentForMonth(data: AppData, month: string): number {
  return getExpensesForMonth(data, month).reduce((sum, e) => sum + e.amountCents, 0)
}

export function getSpendByCategoryForMonth(
  data: AppData,
  month: string,
): { categoryId: string; label: string; valueCents: number; color?: string }[] {
  const catById = new Map(data.categories.map((c) => [c.id, c]))
  const totals = new Map<string, number>()

  for (const e of getExpensesForMonth(data, month)) {
    totals.set(e.categoryId, (totals.get(e.categoryId) ?? 0) + e.amountCents)
  }

  return [...totals.entries()]
    .map(([categoryId, valueCents]) => {
      const c = catById.get(categoryId)
      return {
        categoryId,
        label: c?.name ?? 'Uncategorized',
        valueCents,
        color: c?.color,
      }
    })
    .sort((a, b) => b.valueCents - a.valueCents)
}

export function getDailySpendSeriesForMonth(
  data: AppData,
  month: string,
): { dateISO: string; valueCents: number }[] {
  const totals = new Map<string, number>()
  for (const e of getExpensesForMonth(data, month)) {
    totals.set(e.dateISO, (totals.get(e.dateISO) ?? 0) + e.amountCents)
  }
  return listDaysForMonth(month).map((dateISO) => ({
    dateISO,
    valueCents: totals.get(dateISO) ?? 0,
  }))
}

export function getMonthlyBudget(data: AppData, month: string): MonthlyBudget | undefined {
  return data.budgets.find((b) => b.month === month)
}

export function getRemainingBudgetForMonth(data: AppData, month: string): number | null {
  const b = getMonthlyBudget(data, month)
  if (!b || b.overallLimitCents == null) return null
  return b.overallLimitCents - getTotalSpentForMonth(data, month)
}

export function getRecurringExpenses(data: AppData): RecurringExpense[] {
  return data.recurringExpenses
}
