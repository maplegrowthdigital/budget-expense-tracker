import { useState } from 'react'
import type { Category, MonthlyBudget } from '../../data/storage/types'
import { toCents } from '../../domain/money'
import { Input } from '../ui/Input'

function centsToInput(cents?: number): string {
  if (cents == null) return ''
  return (cents / 100).toFixed(2)
}

export function BudgetForm({
  budget,
  categories,
  onSetOverall,
  onSetCategoryLimit,
}: {
  budget?: MonthlyBudget
  categories: Category[]
  onSetOverall: (overallLimitCents: number | undefined) => void
  onSetCategoryLimit: (categoryId: string, limitCents: number | undefined) => void
}) {
  // Local draft state: we intentionally do not sync this via effects to satisfy our eslint rules.
  // When switching months, the parent should remount this component (e.g. by keying it).
  const [overall, setOverall] = useState(() => centsToInput(budget?.overallLimitCents))
  const [catValues, setCatValues] = useState<Record<string, string>>(() => {
    const next: Record<string, string> = {}
    for (const c of categories) next[c.id] = centsToInput(budget?.categoryLimits?.[c.id])
    return next
  })

  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-semibold text-[color:var(--color-muted)]" htmlFor="overall">
          Overall monthly budget (optional)
        </label>
        <Input
          id="overall"
          inputMode="decimal"
          placeholder="0.00"
          value={overall}
          onChange={(e) => setOverall(e.target.value)}
          onBlur={() => {
            const cents = overall.trim() ? toCents(overall) : null
            if (cents == null) return onSetOverall(undefined)
            if (cents < 0) return
            onSetOverall(cents)
          }}
        />
      </div>

      <details className="rounded-[var(--radius-sm)] border bg-white/40 p-3">
        <summary className="cursor-pointer select-none text-sm font-bold">Per-category limits (optional)</summary>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {categories.map((c) => (
            <div key={c.id}>
              <label className="mb-1 block text-xs font-semibold text-[color:var(--color-muted)]" htmlFor={`cat-${c.id}`}>
                {c.name}
              </label>
              <Input
                id={`cat-${c.id}`}
                inputMode="decimal"
                placeholder="0.00"
                value={catValues[c.id] ?? ''}
                onChange={(e) => setCatValues((s) => ({ ...s, [c.id]: e.target.value }))}
                onBlur={() => {
                  const raw = (catValues[c.id] ?? '').trim()
                  const cents = raw ? toCents(raw) : null
                  if (cents == null) return onSetCategoryLimit(c.id, undefined)
                  if (cents < 0) return
                  onSetCategoryLimit(c.id, cents)
                }}
              />
            </div>
          ))}
        </div>
      </details>
    </div>
  )
}
