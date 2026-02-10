import type { Category, RecurringExpense } from '../../data/storage/types'
import { formatMoney } from '../../domain/money'
import { Button } from '../ui/Button'
import { IconPencil, IconTrash } from '../ui/icons'

function describeRule(r: RecurringExpense): string {
  if (r.cadence === 'weekly') {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const
    const d = r.dayOfWeek ?? 0
    return `Every ${r.interval} week(s) on ${dayNames[d]}`
  }
  const dom = r.dayOfMonth ?? Number(r.startDateISO.slice(8, 10))
  return `Every ${r.interval} month(s) on day ${dom}`
}

export function RecurringList({
  rules,
  categories,
  currency,
  onEdit,
  onDelete,
}: {
  rules: RecurringExpense[]
  categories: Category[]
  currency: string
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}) {
  const catById = new Map(categories.map((c) => [c.id, c.name]))

  if (!rules.length) {
    return <div className="text-sm text-[color:var(--color-muted)]">No recurring expenses yet.</div>
  }

  return (
    <div className="space-y-2">
      {rules
        .slice()
        .sort((a, b) => (a.isActive === b.isActive ? a.createdAtISO.localeCompare(b.createdAtISO) : a.isActive ? -1 : 1))
        .map((r) => (
          <div key={r.id} className="rounded-[var(--radius-sm)] border bg-white/40 p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold">
                  {formatMoney(r.amountCents, currency)}{' '}
                  <span className="text-[color:var(--color-muted)]">· {catById.get(r.categoryId) ?? 'Uncategorized'}</span>
                </div>
                <div className="mt-0.5 text-xs text-[color:var(--color-muted)]">
                  {describeRule(r)} {r.isActive ? '' : '(paused)'}
                </div>
                {r.note ? <div className="mt-1 text-xs text-[color:var(--color-muted)]">{r.note}</div> : null}
              </div>
              <div className="flex shrink-0 gap-2">
                <Button size="sm" variant="ghost" onClick={() => onEdit(r.id)} aria-label="Edit recurring rule" title="Edit">
                  <IconPencil />
                  <span className="sr-only">Edit</span>
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    if (window.confirm('Delete this recurring rule? Existing generated expenses will remain.')) onDelete(r.id)
                  }}
                  aria-label="Delete recurring rule"
                  title="Delete"
                >
                  <IconTrash />
                  <span className="sr-only">Delete</span>
                </Button>
              </div>
            </div>
          </div>
        ))}
    </div>
  )
}
