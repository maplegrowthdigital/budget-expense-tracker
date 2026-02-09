import { Button } from '../ui/Button'

export function TopBar({
  month,
  onMonthChange,
  onAddExpense,
  onOpenDataTools,
}: {
  month: string
  onMonthChange: (month: string) => void
  onAddExpense: () => void
  onOpenDataTools: () => void
}) {
  return (
    <div className="sticky top-0 z-40 border-b bg-[color:color-mix(in_oklch,var(--color-surface)_72%,white)] backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <div className="min-w-0">
          <div className="text-base font-black tracking-tight">Budget & Expense Tracker</div>
          <div className="truncate text-xs text-[color:var(--color-muted)]">
            No account. No server. Data is stored in your browser (localStorage).
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="hidden text-xs font-semibold text-[color:var(--color-muted)] sm:block" htmlFor="month">
            Month
          </label>
          <input
            id="month"
            type="month"
            value={month}
            onChange={(e) => onMonthChange(e.target.value)}
            className="w-[10.5rem] rounded-[var(--radius-md)] border bg-[color:color-mix(in_oklch,var(--color-surface)_80%,white)] px-3 py-2 text-sm"
          />
          <Button variant="ghost" onClick={onOpenDataTools}>
            Data tools
          </Button>
          <Button onClick={onAddExpense}>Add expense</Button>
        </div>
      </div>
    </div>
  )
}
