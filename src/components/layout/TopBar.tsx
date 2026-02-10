import { Button } from '../ui/Button'
import { Select } from '../ui/Select'
import { Link } from 'react-router-dom'

export function TopBar({
  month,
  currency,
  onMonthChange,
  onCurrencyChange,
  onAddExpense,
  onOpenDataTools,
}: {
  month: string
  currency: string
  onMonthChange: (month: string) => void
  onCurrencyChange: (currency: string) => void
  onAddExpense: () => void
  onOpenDataTools: () => void
}) {
  return (
    <div className="sticky top-0 z-40 border-b bg-[color:color-mix(in_oklch,var(--color-surface)_78%,white)] backdrop-blur">
      <div className="mx-auto w-full max-w-6xl px-4 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] sm:py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-sm font-semibold leading-tight tracking-tight sm:text-base">Budget & Expense Tracker</h1>
            <div className="hidden text-xs text-[color:var(--color-muted)] sm:block">
              No account. No server. Data is stored in your browser (localStorage).
            </div>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <Link
              to="/docs"
              className="inline-flex cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border bg-[color:color-mix(in_oklch,var(--color-surface)_85%,white)] px-3 py-2 text-sm font-semibold transition hover:bg-[color:color-mix(in_oklch,var(--color-surface)_70%,white)]"
            >
              Docs
            </Link>
            <Button variant="ghost" onClick={onOpenDataTools}>
              Data tools
            </Button>
            <Button onClick={onAddExpense}>Add expense</Button>
          </div>

          <div className="sm:hidden">
            <Link
              to="/docs"
              className="inline-flex cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border bg-[color:color-mix(in_oklch,var(--color-surface)_85%,white)] px-3 py-2 text-xs font-semibold transition hover:bg-[color:color-mix(in_oklch,var(--color-surface)_70%,white)]"
            >
              Docs
            </Link>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2 sm:mt-3 sm:flex sm:items-center">
          <div className="sm:w-[10.5rem]">
            <label className="mb-1 block text-[0.7rem] font-semibold text-[color:var(--color-muted)] sm:hidden" htmlFor="month">
              Month
            </label>
            <input
              id="month"
              type="month"
              value={month}
              onChange={(e) => onMonthChange(e.target.value)}
              className="w-full rounded-[var(--radius-sm)] border bg-[color:color-mix(in_oklch,var(--color-surface)_84%,white)] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:w-[7.5rem]">
            <label className="mb-1 block text-[0.7rem] font-semibold text-[color:var(--color-muted)] sm:hidden" htmlFor="currency">
              Currency
            </label>
            <Select id="currency" value={currency} onValueChange={onCurrencyChange}>
              <option value="CAD">CAD</option>
              <option value="USD">USD</option>
              <option value="INR">INR</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </Select>
          </div>
        </div>
      </div>
    </div>
  )
}
