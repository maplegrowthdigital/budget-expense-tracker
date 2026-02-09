import { useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react'
import type { Category, Expense, MonthlyBudget } from '../../data/storage/types'
import { seedData } from '../../data/defaults/seed'
import { LocalStorageEngine } from '../../data/storage/storage'
import { currentMonth, isValidISODate } from '../../domain/date'
import { newId } from '../../domain/ids'
import { DispatchCtx, StateCtx, type Action, type AppState } from './AppContext'

function upsertBudget(
  budgets: MonthlyBudget[],
  month: string,
  patch: Partial<Omit<MonthlyBudget, 'categoryLimits'>> & { categoryLimits?: Record<string, number | null> },
): MonthlyBudget[] {
  const next = [...budgets]
  const idx = next.findIndex((b) => b.month === month)
  const base: MonthlyBudget = idx >= 0 ? next[idx] : { month, categoryLimits: {} }
  const mergedCategoryLimits: Record<string, number> = { ...(base.categoryLimits ?? {}) }
  const patchCatLimits = patch.categoryLimits
  if (patchCatLimits) {
    for (const [k, v] of Object.entries(patchCatLimits)) {
      if (v == null) delete mergedCategoryLimits[k]
      else mergedCategoryLimits[k] = v
    }
  }
  const merged: MonthlyBudget = { ...base, ...patch, month, categoryLimits: mergedCategoryLimits }
  if (idx >= 0) next[idx] = merged
  else next.push(merged)
  return next
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'UI_SET_MONTH':
      return { ...state, ui: { ...state.ui, selectedMonth: action.month } }
    case 'UI_SET_FILTERS':
      return { ...state, ui: { ...state.ui, filters: { ...state.ui.filters, ...action.filters } } }

    case 'EXPENSE_ADD': {
      const now = new Date().toISOString()
      const dateISO = action.expense.dateISO
      if (!isValidISODate(dateISO)) return state
      const e: Expense = {
        ...action.expense,
        id: newId(),
        createdAtISO: now,
        updatedAtISO: now,
      }
      return { ...state, data: { ...state.data, expenses: [e, ...state.data.expenses] } }
    }

    case 'EXPENSE_UPDATE': {
      const now = new Date().toISOString()
      const next = state.data.expenses.map((e) =>
        e.id === action.id ? { ...e, ...action.patch, updatedAtISO: now } : e,
      )
      return { ...state, data: { ...state.data, expenses: next } }
    }

    case 'EXPENSE_DELETE':
      return { ...state, data: { ...state.data, expenses: state.data.expenses.filter((e) => e.id !== action.id) } }

    case 'BUDGET_SET_MONTH': {
      const budgets = upsertBudget(state.data.budgets, action.month, { ...action.patch, month: action.month })
      return { ...state, data: { ...state.data, budgets } }
    }

    case 'CATEGORY_ADD': {
      const c: Category = { id: newId(), name: action.name, color: action.color }
      return { ...state, data: { ...state.data, categories: [...state.data.categories, c] } }
    }

    case 'CATEGORY_RENAME':
      return {
        ...state,
        data: { ...state.data, categories: state.data.categories.map((c) => (c.id === action.id ? { ...c, name: action.name } : c)) },
      }

    case 'CATEGORY_DELETE': {
      const categories = state.data.categories.filter((c) => c.id !== action.id)
      // Keep existing expenses but mark as Uncategorized in UI via selectors.
      return { ...state, data: { ...state.data, categories } }
    }

    case 'PREFERENCES_SET':
      return { ...state, data: { ...state.data, preferences: { ...state.data.preferences, ...action.patch } } }

    case 'DATA_REPLACE':
      return { ...state, data: action.data }

    case 'DATA_RESET': {
      return { ...state, data: seedData() }
    }

    default:
      return state
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const engine = useMemo(() => new LocalStorageEngine(), [])
  const initialData = useMemo(() => engine.load(), [engine])

  const [state, dispatch] = useReducer(reducer, {
    data: initialData,
    ui: { selectedMonth: currentMonth(), filters: { categoryId: 'all', query: '' } },
  })

  // Debounced localStorage persistence.
  const latestDataRef = useRef(state.data)
  useEffect(() => {
    latestDataRef.current = state.data
  }, [state.data])

  const saveTimer = useRef<number | null>(null)
  useEffect(() => {
    if (saveTimer.current != null) window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      engine.save(latestDataRef.current)
    }, 350)
    return () => {
      if (saveTimer.current != null) window.clearTimeout(saveTimer.current)
    }
  }, [state.data, engine])

  useEffect(() => {
    const onBeforeUnload = () => engine.save(latestDataRef.current)
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [engine])

  return (
    <StateCtx.Provider value={state}>
      <DispatchCtx.Provider value={dispatch}>{children}</DispatchCtx.Provider>
    </StateCtx.Provider>
  )
}
