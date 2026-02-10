import { useMemo, useState } from 'react'
import type { Category, RecurringExpense } from '../../data/storage/types'
import { isValidISODate, todayISO } from '../../domain/date'
import { toCents } from '../../domain/money'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'

type Draft = {
  amount: string
  categoryId: string
  note: string
  cadence: 'weekly' | 'monthly'
  interval: string
  startDateISO: string
  endDateISO: string
  dayOfWeek: string
  dayOfMonth: string
  isActive: boolean
}

function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2)
}

export function RecurringForm({
  categories,
  currency,
  initial,
  onCancel,
  onSubmit,
}: {
  categories: Category[]
  currency: string
  initial?: RecurringExpense
  onCancel: () => void
  onSubmit: (rule: Omit<RecurringExpense, 'id' | 'createdAtISO' | 'updatedAtISO'>) => void
}) {
  const defaultCategoryId = categories[0]?.id ?? ''

  const [draft, setDraft] = useState<Draft>(() => {
    const start = initial?.startDateISO ?? todayISO()
    const startDow = new Date(`${start}T00:00:00Z`).getUTCDay()
    const startDom = Number(start.slice(8, 10))
    return {
      amount: initial ? centsToInput(initial.amountCents) : '',
      categoryId: initial?.categoryId ?? defaultCategoryId,
      note: initial?.note ?? '',
      cadence: initial?.cadence ?? 'monthly',
      interval: String(initial?.interval ?? 1),
      startDateISO: start,
      endDateISO: initial?.endDateISO ?? '',
      dayOfWeek: String(initial?.dayOfWeek ?? startDow),
      dayOfMonth: String(initial?.dayOfMonth ?? startDom),
      isActive: initial?.isActive ?? true,
    }
  })

  const [error, setError] = useState<string | null>(null)
  const amountCents = useMemo(() => toCents(draft.amount), [draft.amount])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (amountCents == null || amountCents <= 0) return setError('Amount must be greater than 0.')
    if (!draft.categoryId) return setError('Category is required.')
    if (!isValidISODate(draft.startDateISO)) return setError('Start date must be valid.')
    if (draft.endDateISO && !isValidISODate(draft.endDateISO)) return setError('End date must be valid.')

    const interval = Number(draft.interval)
    if (!Number.isInteger(interval) || interval <= 0 || interval > 24) return setError('Interval must be a positive integer.')

    const cadence = draft.cadence
    const base = {
      amountCents,
      categoryId: draft.categoryId,
      note: draft.note.trim() || undefined,
      cadence,
      interval,
      startDateISO: draft.startDateISO,
      endDateISO: draft.endDateISO.trim() || undefined,
      isActive: draft.isActive,
    } as Omit<RecurringExpense, 'id' | 'createdAtISO' | 'updatedAtISO'>

    if (cadence === 'weekly') {
      const dow = Number(draft.dayOfWeek)
      if (!Number.isInteger(dow) || dow < 0 || dow > 6) return setError('Day of week must be 0..6.')
      onSubmit({ ...base, dayOfWeek: dow as 0 | 1 | 2 | 3 | 4 | 5 | 6, dayOfMonth: undefined })
      return
    }

    const dom = Number(draft.dayOfMonth)
    if (!Number.isInteger(dom) || dom < 1 || dom > 31) return setError('Day of month must be 1..31.')
    onSubmit({ ...base, dayOfMonth: dom, dayOfWeek: undefined })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[color:var(--color-muted)]" htmlFor="r-amount">
            Amount ({currency})
          </label>
          <Input
            id="r-amount"
            inputMode="decimal"
            placeholder="12.34"
            value={draft.amount}
            onChange={(e) => setDraft((d) => ({ ...d, amount: e.target.value }))}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[color:var(--color-muted)]" htmlFor="r-category">
            Category
          </label>
          <Select
            id="r-category"
            value={draft.categoryId}
            onValueChange={(v) => setDraft((d) => ({ ...d, categoryId: v }))}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-[color:var(--color-muted)]" htmlFor="r-note">
            Note (optional)
          </label>
          <Input id="r-note" value={draft.note} onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))} />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[color:var(--color-muted)]" htmlFor="r-cadence">
            Cadence
          </label>
          <Select
            id="r-cadence"
            value={draft.cadence}
            onValueChange={(v) => setDraft((d) => ({ ...d, cadence: v as 'weekly' | 'monthly' }))}
          >
            <option value="monthly">Monthly</option>
            <option value="weekly">Weekly</option>
          </Select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[color:var(--color-muted)]" htmlFor="r-interval">
            Every
          </label>
          <Input
            id="r-interval"
            inputMode="numeric"
            value={draft.interval}
            onChange={(e) => setDraft((d) => ({ ...d, interval: e.target.value }))}
          />
          <div className="mt-1 text-[0.7rem] text-[color:var(--color-muted)]">
            {draft.cadence === 'weekly' ? 'week(s)' : 'month(s)'}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[color:var(--color-muted)]" htmlFor="r-start">
            Start date
          </label>
          <Input
            id="r-start"
            type="date"
            value={draft.startDateISO}
            onChange={(e) => setDraft((d) => ({ ...d, startDateISO: e.target.value }))}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[color:var(--color-muted)]" htmlFor="r-end">
            End date (optional)
          </label>
          <Input
            id="r-end"
            type="date"
            value={draft.endDateISO}
            onChange={(e) => setDraft((d) => ({ ...d, endDateISO: e.target.value }))}
          />
        </div>

        {draft.cadence === 'weekly' ? (
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[color:var(--color-muted)]" htmlFor="r-dow">
              Day of week
            </label>
            <Select id="r-dow" value={draft.dayOfWeek} onValueChange={(v) => setDraft((d) => ({ ...d, dayOfWeek: v }))}>
              <option value="0">Sunday</option>
              <option value="1">Monday</option>
              <option value="2">Tuesday</option>
              <option value="3">Wednesday</option>
              <option value="4">Thursday</option>
              <option value="5">Friday</option>
              <option value="6">Saturday</option>
            </Select>
          </div>
        ) : (
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[color:var(--color-muted)]" htmlFor="r-dom">
              Day of month
            </label>
            <Input id="r-dom" inputMode="numeric" value={draft.dayOfMonth} onChange={(e) => setDraft((d) => ({ ...d, dayOfMonth: e.target.value }))} />
            <div className="mt-1 text-[0.7rem] text-[color:var(--color-muted)]">If the month is shorter, it will run on the last day.</div>
          </div>
        )}

        <div className="sm:col-span-2">
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.isActive}
              onChange={(e) => setDraft((d) => ({ ...d, isActive: e.target.checked }))}
            />
            Active
          </label>
        </div>
      </div>

      {error ? <div className="rounded-[var(--radius-sm)] border bg-white/60 p-2 text-sm text-[color:var(--color-danger)]">{error}</div> : null}

      <div className="flex items-center justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{initial ? 'Save rule' : 'Add rule'}</Button>
      </div>
    </form>
  )
}
