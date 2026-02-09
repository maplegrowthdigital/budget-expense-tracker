import { useMemo, useState } from 'react'
import { AppShell } from '../components/layout/AppShell'
import { PageContainer } from '../components/layout/PageContainer'
import { TopBar } from '../components/layout/TopBar'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { ExpenseForm } from '../components/expenses/ExpenseForm'
import { ExpenseFilters } from '../components/expenses/ExpenseFilters'
import { ExpenseTable } from '../components/expenses/ExpenseTable'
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

export default function App() {
  const { data, ui } = useAppState()
  const dispatch = useAppDispatch()

  const [expenseModalOpen, setExpenseModalOpen] = useState(false)
  const [dataToolsOpen, setDataToolsOpen] = useState(false)
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null)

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

  return (
    <AppShell>
      <TopBar
        month={month}
        onMonthChange={(m) => dispatch({ type: 'UI_SET_MONTH', month: m })}
        onAddExpense={() => {
          setEditingExpenseId(null)
          setExpenseModalOpen(true)
        }}
        onOpenDataTools={() => setDataToolsOpen(true)}
      />

      <PageContainer>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Card>
              <div className="mb-2 flex items-end justify-between gap-3">
                <div>
                  <div className="text-sm font-black">This month</div>
                  <div className="text-xs text-[color:var(--color-muted)]">{month}</div>
                </div>
                <div className="text-xs text-[color:var(--color-muted)]">
                  Total spent: <span className="font-bold text-[color:var(--color-text)]">{formatMoney(totalSpentCents, currency)}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-[var(--radius-md)] border bg-white/40 p-3">
                  <div className="text-[0.7rem] font-semibold text-[color:var(--color-muted)]">Remaining</div>
                  <div className={`mt-1 text-lg font-black ${remainingBudget != null && remainingBudget < 0 ? 'text-[color:var(--color-danger)]' : ''}`}>
                    {remainingBudget == null ? '—' : formatMoney(remainingBudget, currency)}
                  </div>
                </div>
                <div className="rounded-[var(--radius-md)] border bg-white/40 p-3">
                  <div className="text-[0.7rem] font-semibold text-[color:var(--color-muted)]">Daily avg</div>
                  <div className="mt-1 text-lg font-black">{formatMoney(dailyAvg, currency)}</div>
                </div>
                <div className="rounded-[var(--radius-md)] border bg-white/40 p-3">
                  <div className="text-[0.7rem] font-semibold text-[color:var(--color-muted)]">Top category</div>
                  <div className="mt-1 truncate text-lg font-black">{topCategory}</div>
                </div>
                <div className="rounded-[var(--radius-md)] border bg-white/40 p-3">
                  <div className="text-[0.7rem] font-semibold text-[color:var(--color-muted)]">Expenses</div>
                  <div className="mt-1 text-lg font-black">{monthExpenses.length}</div>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Card>
                <div className="mb-2 text-sm font-black">Spend by category</div>
                <SpendByCategoryChart
                  currency={currency}
                  items={spendByCategory.map((i) => ({ label: i.label, valueCents: i.valueCents, color: i.color }))}
                />
              </Card>
              <Card>
                <div className="mb-2 text-sm font-black">Daily spend</div>
                <SpendOverTimeChart currency={currency} series={dailySeries} />
              </Card>
            </div>

            <Card>
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-black">Expenses</div>
                  <div className="text-xs text-[color:var(--color-muted)]">Filter and edit in place.</div>
                </div>
              </div>
              <div className="space-y-3">
                <ExpenseFilters
                  categories={data.categories}
                  categoryId={ui.filters.categoryId}
                  query={ui.filters.query}
                  onChange={(patch) => dispatch({ type: 'UI_SET_FILTERS', filters: patch })}
                />
                <ExpenseTable
                  expenses={filteredExpenses}
                  categories={data.categories}
                  currency={currency}
                  onEdit={(id) => {
                    setEditingExpenseId(id)
                    setExpenseModalOpen(true)
                  }}
                  onDelete={(id) => dispatch({ type: 'EXPENSE_DELETE', id })}
                />
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <div className="mb-3">
                <div className="text-sm font-black">Budget</div>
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
              <div className="text-sm font-black">Backup habit</div>
              <div className="mt-1 text-xs text-[color:var(--color-muted)]">
                Your data is stored in your browser. Export a JSON backup regularly if it matters.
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
            } else {
              dispatch({ type: 'EXPENSE_ADD', expense: payload })
            }
            setExpenseModalOpen(false)
          }}
        />
      </Modal>

      <Modal open={dataToolsOpen} title="Data tools" onClose={() => setDataToolsOpen(false)}>
        <div className="space-y-3">
          <div className="rounded-[var(--radius-md)] border bg-white/40 p-3">
            <div className="text-sm font-black">Export</div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                className="rounded-[var(--radius-md)] border bg-white/60 px-3 py-2 text-sm font-semibold hover:bg-white"
                onClick={() => {
                  const csv = expensesToCsv(getExpensesForMonth(data, month), data)
                  downloadTextFile(`expenses-${month}.csv`, csv, 'text/csv;charset=utf-8')
                }}
              >
                Export CSV (month)
              </button>
              <button
                className="rounded-[var(--radius-md)] border bg-white/60 px-3 py-2 text-sm font-semibold hover:bg-white"
                onClick={() => {
                  const csv = expensesToCsv(data.expenses, data)
                  downloadTextFile(`expenses-all.csv`, csv, 'text/csv;charset=utf-8')
                }}
              >
                Export CSV (all)
              </button>
              <button
                className="rounded-[var(--radius-md)] border bg-white/60 px-3 py-2 text-sm font-semibold hover:bg-white"
                onClick={() => {
                  const json = JSON.stringify(data, null, 2)
                  downloadTextFile(`bet-backup-v${data.version}.json`, json, 'application/json;charset=utf-8')
                }}
              >
                Export JSON backup
              </button>
            </div>
          </div>

          <div className="rounded-[var(--radius-md)] border bg-white/40 p-3">
            <div className="text-sm font-black">Import JSON backup</div>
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
                    window.alert(`Import failed: ${parsed.error}`)
                    return
                  }
                  if (!window.confirm('Replace your current data with this backup?')) return
                  dispatch({ type: 'DATA_REPLACE', data: parsed.data })
                  setDataToolsOpen(false)
                }}
              />
            </div>
          </div>

          <div className="rounded-[var(--radius-md)] border bg-white/40 p-3">
            <div className="text-sm font-black text-[color:var(--color-danger)]">Reset</div>
            <div className="mt-1 text-xs text-[color:var(--color-muted)]">Clears all categories, budgets, and expenses.</div>
            <div className="mt-2">
              <button
                className="rounded-[var(--radius-md)] border bg-white/60 px-3 py-2 text-sm font-semibold hover:bg-white"
                onClick={() => {
                  if (!window.confirm('Reset all data? This cannot be undone.')) return
                  dispatch({ type: 'DATA_RESET' })
                  setDataToolsOpen(false)
                }}
              >
                Reset data
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </AppShell>
  )
}
