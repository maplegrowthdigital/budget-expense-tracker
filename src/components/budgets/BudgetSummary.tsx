import type { MonthlyBudget } from '../../data/storage/types'
import { formatMoney } from '../../domain/money'

export function BudgetSummary({
  budget,
  currency,
  totalSpentCents,
}: {
  budget?: MonthlyBudget
  currency: string
  totalSpentCents: number
}) {
  const overall = budget?.overallLimitCents
  const remaining = overall == null ? null : overall - totalSpentCents

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="text-sm text-[color:var(--color-muted)]">
        Overall budget:{' '}
        <span className="font-semibold text-[color:var(--color-text)]">
          {overall == null ? 'Not set' : formatMoney(overall, currency)}
        </span>
      </div>
      <div className="text-sm text-[color:var(--color-muted)]">
        Remaining:{' '}
        <span className={`font-black ${remaining != null && remaining < 0 ? 'text-[color:var(--color-danger)]' : 'text-[color:var(--color-text)]'}`}>
          {remaining == null ? '—' : formatMoney(remaining, currency)}
        </span>
      </div>
    </div>
  )
}
