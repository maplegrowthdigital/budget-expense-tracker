import { useEffect, useMemo, useRef, useState } from 'react'
import { AppShell } from '../components/layout/AppShell'
import { PageContainer } from '../components/layout/PageContainer'
import { TopBar } from '../components/layout/TopBar'
import { BottomBar } from '../components/layout/BottomBar'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { ExpenseForm } from '../components/expenses/ExpenseForm'
import { ExpenseFilters } from '../components/expenses/ExpenseFilters'
import { ExpenseTable } from '../components/expenses/ExpenseTable'
import { ExpenseListMobile } from '../components/expenses/ExpenseListMobile'
import { BudgetForm } from '../components/budgets/BudgetForm'
import { BudgetSummary } from '../components/budgets/BudgetSummary'
import { SpendByCategoryChart } from '../components/charts/SpendByCategoryChart'
import { SpendOverTimeChart } from '../components/charts/SpendOverTimeChart'
import { useAppDispatch, useAppState } from './providers/AppContext'
import { expensesToCsv } from '../domain/csv'
import { currentMonth, daysInMonth, todayISO } from '../domain/date'
import { formatMoney } from '../domain/money'
import {
  getDailySpendSeriesForMonth,
  getExpensesForMonth,
  getMonthlyBudget,
  getSpendByCategoryForMonth,
  getTotalSpentForMonth,
} from '../domain/selectors'
import { downloadTextFile } from '../data/storage/storage'
import { safeParseAppData } from '../data/storage/serialize'
import { useToast } from '../components/ui/toast/toast'
import { getOccurrencesForMonth } from '../domain/recurrence'
import { newId } from '../domain/ids'
import { RecurringForm } from '../components/recurring/RecurringForm'
import { RecurringList } from '../components/recurring/RecurringList'
import type { Expense } from '../data/storage/types'
import { IconChart, IconDatabase, IconList, IconPlus, IconRepeat } from '../components/ui/icons'

export default function App() {
  const { data, ui } = useAppState()
  const dispatch = useAppDispatch()
  const toast = useToast()

  const [expenseModalOpen, setExpenseModalOpen] = useState(false)
  const [dataToolsOpen, setDataToolsOpen] = useState(false)
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null)
  const [recurringModalOpen, setRecurringModalOpen] = useState(false)
  const [editingRecurringId, setEditingRecurringId] = useState<string | null>(null)

  const insightsRef = useRef<HTMLDivElement | null>(null)
  const expensesRef = useRef<HTMLDivElement | null>(null)
  const recurringRef = useRef<HTMLDivElement | null>(null)

  const month = ui.selectedMonth
  const currency = data.preferences.currency
  const budget = useMemo(() => getMonthlyBudget(data, month), [data, month])

  const monthExpenses = useMemo(() => getExpensesForMonth(data, month), [data, month])
  const filteredExpenses = useMemo(() => {
    const q = ui.filters.query.trim().toLowerCase()
    const categoryId = ui.filters.categoryId
    return monthExpenses
      .filter((e) => (categoryId === 'all' ? true : e.categoryId === categoryId))
      .filter((e) => (q ? (e.note ?? '').toLowerCase().includes(q) : true))
      .sort((a, b) => b.dateISO.localeCompare(a.dateISO))
  }, [monthExpenses, ui.filters.categoryId, ui.filters.query])

  const totalSpentCents = useMemo(() => getTotalSpentForMonth(data, month), [data, month])
  const spendByCategory = useMemo(() => getSpendByCategoryForMonth(data, month), [data, month])
  const dailySeries = useMemo(() => getDailySpendSeriesForMonth(data, month), [data, month])

  const remainingBudget =
    budget?.overallLimitCents == null ? null : budget.overallLimitCents - totalSpentCents

  const dayCount = useMemo(() => {
    if (month === currentMonth()) {
      const dd = Number(todayISO().slice(8, 10))
      return Math.max(1, dd)
    }
    return daysInMonth(month)
  }, [month])

  const dailyAvg = Math.round(totalSpentCents / dayCount)
  const topCategory = spendByCategory[0]?.label ?? '—'

  const editingExpense = editingExpenseId ? data.expenses.find((e) => e.id === editingExpenseId) : undefined
  const editingRecurring = editingRecurringId
    ? data.recurringExpenses.find((r) => r.id === editingRecurringId)
    : undefined

  // Auto-generate recurring instances for the selected month (deduped).
  // This only adds missing expenses; it never mutates existing ones.
  useEffect(() => {
    const now = new Date().toISOString()
    const existingKeys = new Set(
      data.expenses
        .filter((e) => e.recurringId)
        .map((e) => `${e.recurringId}:${e.dateISO}`),
    )

    const additions: Expense[] = []
    for (const r of data.recurringExpenses) {
      for (const dateISO of getOccurrencesForMonth(r, month)) {
        const key = `${r.id}:${dateISO}`
        if (existingKeys.has(key)) continue
        additions.push({
          id: newId(),
          amountCents: r.amountCents,
          categoryId: r.categoryId,
          dateISO,
          note: r.note,
          recurringId: r.id,
          createdAtISO: now,
          updatedAtISO: now,
        })
      }
    }

    if (additions.length) dispatch({ type: 'EXPENSES_BULK_ADD', expenses: additions })
  }, [data.expenses, data.recurringExpenses, dispatch, month])

  return (
    <AppShell>
      <TopBar
        month={month}
        currency={currency}
        onMonthChange={(m) => dispatch({ type: 'UI_SET_MONTH', month: m })}
        onCurrencyChange={(c) => dispatch({ type: 'PREFERENCES_SET', patch: { currency: c } })}
        onAddExpense={() => {
          setEditingExpenseId(null)
          setExpenseModalOpen(true)
        }}
        onOpenDataTools={() => setDataToolsOpen(true)}
      />

      <PageContainer className="pb-[calc(7.5rem+env(safe-area-inset-bottom))] sm:pb-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div ref={insightsRef} />
            <Card>
              <div className="mb-2 flex items-end justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold">This month</h2>
                  <div className="text-xs text-[color:var(--color-muted)]">{month}</div>
                </div>
                <div className="text-xs text-[color:var(--color-muted)]">
                  Total spent: <span className="font-bold text-[color:var(--color-text)]">{formatMoney(totalSpentCents, currency)}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-[var(--radius-sm)] border bg-white/40 p-3">
                  <div className="text-[0.7rem] font-semibold text-[color:var(--color-muted)]">Remaining</div>
                  <div className={`mt-1 text-lg font-black ${remainingBudget != null && remainingBudget < 0 ? 'text-[color:var(--color-danger)]' : ''}`}>
                    {remainingBudget == null ? '—' : formatMoney(remainingBudget, currency)}
                  </div>
                </div>
                <div className="rounded-[var(--radius-sm)] border bg-white/40 p-3">
                  <div className="text-[0.7rem] font-semibold text-[color:var(--color-muted)]">Daily avg</div>
                  <div className="mt-1 text-lg font-black">{formatMoney(dailyAvg, currency)}</div>
                </div>
                <div className="rounded-[var(--radius-sm)] border bg-white/40 p-3">
                  <div className="text-[0.7rem] font-semibold text-[color:var(--color-muted)]">Top category</div>
                  <div className="mt-1 truncate text-lg font-black">{topCategory}</div>
                </div>
                <div className="rounded-[var(--radius-sm)] border bg-white/40 p-3">
                  <div className="text-[0.7rem] font-semibold text-[color:var(--color-muted)]">Expenses</div>
                  <div className="mt-1 text-lg font-black">{monthExpenses.length}</div>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Card>
                <h2 className="mb-2 text-sm font-semibold">Spend by category</h2>
                <SpendByCategoryChart
                  currency={currency}
                  items={spendByCategory.map((i) => ({ label: i.label, valueCents: i.valueCents, color: i.color }))}
                />
              </Card>
              <Card>
                <h2 className="mb-2 text-sm font-semibold">Daily spend</h2>
                <SpendOverTimeChart currency={currency} series={dailySeries} />
              </Card>
            </div>

            <Card>
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold">Expenses</h2>
                  <div className="text-xs text-[color:var(--color-muted)]">Filter and edit in place.</div>
                </div>
              </div>
              <div ref={expensesRef} className="space-y-3">
                <ExpenseFilters
                  categories={data.categories}
                  categoryId={ui.filters.categoryId}
                  query={ui.filters.query}
                  onChange={(patch) => dispatch({ type: 'UI_SET_FILTERS', filters: patch })}
                />
                <div className="sm:hidden">
                  <ExpenseListMobile
                    expenses={filteredExpenses}
                    categories={data.categories}
                    currency={currency}
                    onEdit={(id) => {
                      setEditingExpenseId(id)
                      setExpenseModalOpen(true)
                    }}
                    onDelete={(id) => {
                      const exp = data.expenses.find((e) => e.id === id)
                      dispatch({ type: 'EXPENSE_DELETE', id })
                      toast.push({
                        kind: 'info',
                        title: 'Expense deleted',
                        message: 'You can undo this for a few seconds.',
                        actionLabel: 'Undo',
                        onAction: () => {
                          if (exp) dispatch({ type: 'EXPENSE_RESTORE', expense: exp })
                        },
                        timeoutMs: 6500,
                      })
                    }}
                  />
                </div>
                <div className="hidden sm:block">
                  <ExpenseTable
                    expenses={filteredExpenses}
                    categories={data.categories}
                    currency={currency}
                    onEdit={(id) => {
                      setEditingExpenseId(id)
                      setExpenseModalOpen(true)
                    }}
                    onDelete={(id) => {
                      const exp = data.expenses.find((e) => e.id === id)
                      dispatch({ type: 'EXPENSE_DELETE', id })
                      toast.push({
                        kind: 'info',
                        title: 'Expense deleted',
                        message: 'You can undo this for a few seconds.',
                        actionLabel: 'Undo',
                        onAction: () => {
                          if (exp) dispatch({ type: 'EXPENSE_RESTORE', expense: exp })
                        },
                        timeoutMs: 6500,
                      })
                    }}
                  />
                </div>
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <div className="mb-3">
                <h2 className="text-sm font-semibold">Budget</h2>
                <div className="text-xs text-[color:var(--color-muted)]">Optional, but useful for “remaining”.</div>
              </div>
              <BudgetSummary budget={budget} currency={currency} totalSpentCents={totalSpentCents} />
              <div className="mt-3">
                <BudgetForm
                  key={month}
                  budget={budget}
                  categories={data.categories}
                  onSetOverall={(overallLimitCents) =>
                    dispatch({ type: 'BUDGET_SET_MONTH', month, patch: { overallLimitCents } })
                  }
                  onSetCategoryLimit={(categoryId, limitCents) =>
                    dispatch({
                      type: 'BUDGET_SET_MONTH',
                      month,
                      patch: { categoryLimits: { [categoryId]: limitCents ?? null } },
                    })
                  }
                />
                <div className="mt-2 text-xs text-[color:var(--color-muted)]">
                  Note: per-category limits are stored but not enforced in the MVP UI yet.
                </div>
              </div>
            </Card>

            <Card>
              <h2 className="text-sm font-semibold">Backup habit</h2>
              <div className="mt-1 text-xs text-[color:var(--color-muted)]">
                Your data is stored in your browser. Export a JSON backup regularly if it matters.
              </div>
            </Card>

            <Card>
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold">Recurring</h2>
                  <div className="text-xs text-[color:var(--color-muted)]">Auto-adds expenses for the selected month.</div>
                </div>
                <button
                  className="cursor-pointer rounded-[var(--radius-sm)] border bg-white/60 px-2.5 py-1.5 text-xs font-semibold hover:bg-white"
                  onClick={() => {
                    setEditingRecurringId(null)
                    setRecurringModalOpen(true)
                  }}
                >
                  Add
                </button>
              </div>
              <div ref={recurringRef} />
              <RecurringList
                rules={data.recurringExpenses}
                categories={data.categories}
                currency={currency}
                onEdit={(id) => {
                  setEditingRecurringId(id)
                  setRecurringModalOpen(true)
                }}
                onDelete={(id) => {
                  dispatch({ type: 'RECURRING_DELETE', id })
                  toast.push({ kind: 'success', title: 'Recurring rule deleted' })
                }}
              />
              <div className="mt-2 text-[0.7rem] text-[color:var(--color-muted)]">
                Editing a rule affects future generated items. Existing expenses remain as-is.
              </div>
            </Card>
          </div>
        </div>
      </PageContainer>

      <Modal
        open={expenseModalOpen}
        title={editingExpense ? 'Edit expense' : 'Add expense'}
        onClose={() => setExpenseModalOpen(false)}
      >
        <ExpenseForm
          categories={data.categories}
          currency={currency}
          initial={editingExpense}
          onCancel={() => setExpenseModalOpen(false)}
          onSubmit={(payload) => {
            if (editingExpense) {
              dispatch({ type: 'EXPENSE_UPDATE', id: editingExpense.id, patch: payload })
              toast.push({ kind: 'success', title: 'Expense updated' })
            } else {
              dispatch({ type: 'EXPENSE_ADD', expense: payload })
              toast.push({ kind: 'success', title: 'Expense added' })
            }
            setExpenseModalOpen(false)
          }}
        />
      </Modal>

      <Modal open={dataToolsOpen} title="Data tools" onClose={() => setDataToolsOpen(false)}>
        <div className="space-y-3">
          <div className="rounded-[var(--radius-sm)] border bg-white/40 p-3">
            <h3 className="text-sm font-semibold">Export</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                className="cursor-pointer rounded-[var(--radius-sm)] border bg-white/60 px-3 py-2 text-sm font-semibold hover:bg-white"
                onClick={() => {
                  const csv = expensesToCsv(getExpensesForMonth(data, month), data)
                  downloadTextFile(`expenses-${month}.csv`, csv, 'text/csv;charset=utf-8')
                  toast.push({ kind: 'success', title: 'CSV exported', message: `Downloaded expenses-${month}.csv` })
                }}
              >
                Export CSV (month)
              </button>
              <button
                className="cursor-pointer rounded-[var(--radius-sm)] border bg-white/60 px-3 py-2 text-sm font-semibold hover:bg-white"
                onClick={() => {
                  const csv = expensesToCsv(data.expenses, data)
                  downloadTextFile(`expenses-all.csv`, csv, 'text/csv;charset=utf-8')
                  toast.push({ kind: 'success', title: 'CSV exported', message: 'Downloaded expenses-all.csv' })
                }}
              >
                Export CSV (all)
              </button>
              <button
                className="cursor-pointer rounded-[var(--radius-sm)] border bg-white/60 px-3 py-2 text-sm font-semibold hover:bg-white"
                onClick={() => {
                  const json = JSON.stringify(data, null, 2)
                  downloadTextFile(`bet-backup-v${data.version}.json`, json, 'application/json;charset=utf-8')
                  toast.push({ kind: 'success', title: 'Backup exported', message: `Downloaded bet-backup-v${data.version}.json` })
                }}
              >
                Export JSON backup
              </button>
            </div>
          </div>

          <div className="rounded-[var(--radius-sm)] border bg-white/40 p-3">
            <h3 className="text-sm font-semibold">Import JSON backup</h3>
            <div className="mt-1 text-xs text-[color:var(--color-muted)]">This will replace your current data.</div>
            <div className="mt-2">
              <input
                type="file"
                accept="application/json"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  const text = await file.text()
                  const parsed = safeParseAppData(text)
                  if (!parsed.ok) {
                    toast.push({ kind: 'error', title: 'Import failed', message: parsed.error })
                    return
                  }
                  if (!window.confirm('Replace your current data with this backup?')) return
                  dispatch({ type: 'DATA_REPLACE', data: parsed.data })
                  toast.push({ kind: 'success', title: 'Import complete', message: 'Your backup is now loaded.' })
                  setDataToolsOpen(false)
                }}
              />
            </div>
          </div>

          <div className="rounded-[var(--radius-sm)] border bg-white/40 p-3">
            <div className="text-sm font-semibold text-[color:var(--color-danger)]">Reset</div>
            <div className="mt-1 text-xs text-[color:var(--color-muted)]">Clears all categories, budgets, and expenses.</div>
            <div className="mt-2">
              <button
                className="cursor-pointer rounded-[var(--radius-sm)] border bg-white/60 px-3 py-2 text-sm font-semibold hover:bg-white"
                onClick={() => {
                  if (!window.confirm('Reset all data? This cannot be undone.')) return
                  dispatch({ type: 'DATA_RESET' })
                  toast.push({ kind: 'success', title: 'Data reset', message: 'All local data cleared.' })
                  setDataToolsOpen(false)
                }}
              >
                Reset data
              </button>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={recurringModalOpen}
        title={editingRecurring ? 'Edit recurring rule' : 'Add recurring rule'}
        onClose={() => setRecurringModalOpen(false)}
      >
        <RecurringForm
          categories={data.categories}
          currency={currency}
          initial={editingRecurring}
          onCancel={() => setRecurringModalOpen(false)}
          onSubmit={(rule) => {
            if (editingRecurring) {
              dispatch({ type: 'RECURRING_UPDATE', id: editingRecurring.id, patch: rule })
              toast.push({ kind: 'success', title: 'Recurring rule updated' })
            } else {
              dispatch({ type: 'RECURRING_ADD', rule })
              toast.push({ kind: 'success', title: 'Recurring rule added' })
            }
            setRecurringModalOpen(false)
          }}
        />
      </Modal>

      <div className="sm:hidden">
        <BottomBar
          items={[
            {
              label: 'Insights',
              icon: (c) => <IconChart className={c ?? 'h-5 w-5'} />,
              onClick: () => insightsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
            },
            {
              label: 'Expenses',
              icon: (c) => <IconList className={c ?? 'h-5 w-5'} />,
              onClick: () => expensesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
            },
            {
              label: 'Add',
              icon: (c) => <IconPlus className={c ?? 'h-5 w-5'} />,
              onClick: () => {
                setEditingExpenseId(null)
                setExpenseModalOpen(true)
              },
            },
            {
              label: 'Recurring',
              icon: (c) => <IconRepeat className={c ?? 'h-5 w-5'} />,
              onClick: () => recurringRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
            },
            {
              label: 'Data',
              icon: (c) => <IconDatabase className={c ?? 'h-5 w-5'} />,
              onClick: () => setDataToolsOpen(true),
            },
          ]}
        />
      </div>
    </AppShell>
  )
}
