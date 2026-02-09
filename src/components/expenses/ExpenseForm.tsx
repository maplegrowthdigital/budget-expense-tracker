import { useMemo, useState } from 'react'
import type { Category, Expense } from '../../data/storage/types'
import { isValidISODate, todayISO } from '../../domain/date'
import { toCents } from '../../domain/money'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'

type Draft = {
  amount: string
  categoryId: string
  dateISO: string
  note: string
}

export function ExpenseForm({
  categories,
  currency,
  initial,
  onCancel,
  onSubmit,
}: {
  categories: Category[]
  currency: string
  initial?: Expense
  onCancel: () => void
  onSubmit: (expense: { amountCents: number; categoryId: string; dateISO: string; note?: string }) => void
}) {
  const defaultCategoryId = categories[0]?.id ?? ''
  const [draft, setDraft] = useState<Draft>(() => ({
    amount: initial ? (initial.amountCents / 100).toFixed(2) : '',
    categoryId: initial?.categoryId ?? defaultCategoryId,
    dateISO: initial?.dateISO ?? todayISO(),
    note: initial?.note ?? '',
  }))
  const [error, setError] = useState<string | null>(null)

  const amountCents = useMemo(() => toCents(draft.amount), [draft.amount])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (amountCents == null || amountCents <= 0) return setError('Amount must be greater than 0.')
    if (!draft.categoryId) return setError('Category is required.')
    if (!isValidISODate(draft.dateISO)) return setError('Date must be a valid YYYY-MM-DD.')
    onSubmit({ amountCents, categoryId: draft.categoryId, dateISO: draft.dateISO, note: draft.note.trim() || undefined })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[color:var(--color-muted)]" htmlFor="amount">
            Amount ({currency})
          </label>
          <Input
            id="amount"
            inputMode="decimal"
            placeholder="12.34"
            value={draft.amount}
            onChange={(e) => setDraft((d) => ({ ...d, amount: e.target.value }))}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[color:var(--color-muted)]" htmlFor="date">
            Date
          </label>
          <Input
            id="date"
            type="date"
            value={draft.dateISO}
            onChange={(e) => setDraft((d) => ({ ...d, dateISO: e.target.value }))}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-[color:var(--color-muted)]" htmlFor="category">
            Category
          </label>
          <Select
            id="category"
            value={draft.categoryId}
            onChange={(e) => setDraft((d) => ({ ...d, categoryId: e.target.value }))}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-[color:var(--color-muted)]" htmlFor="note">
            Note (optional)
          </label>
          <Input id="note" placeholder="Coffee with Sam" value={draft.note} onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))} />
        </div>
      </div>

      {error ? <div className="rounded-[var(--radius-md)] border bg-white/60 p-2 text-sm text-[color:var(--color-danger)]">{error}</div> : null}

      <div className="flex items-center justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{initial ? 'Save changes' : 'Add expense'}</Button>
      </div>
    </form>
  )
}
