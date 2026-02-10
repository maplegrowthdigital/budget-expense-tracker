import type { Category, Expense } from '../../data/storage/types'
import { formatMoney } from '../../domain/money'
import { Button } from '../ui/Button'
import { IconPencil, IconTrash } from '../ui/icons'

export function ExpenseListMobile({
  expenses,
  categories,
  currency,
  onEdit,
  onDelete,
}: {
  expenses: Expense[]
  categories: Category[]
  currency: string
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}) {
  const catNameById = new Map(categories.map((c) => [c.id, c.name]))

  if (!expenses.length) {
    return <div className="py-8 text-center text-sm text-[color:var(--color-muted)]">No expenses match this view.</div>
  }

  return (
    <div className="space-y-2">
      {expenses.map((e) => (
        <div key={e.id} className="rounded-[var(--radius-sm)] border bg-white/40 p-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[color:var(--color-muted)]">
                <span className="font-semibold text-[color:var(--color-text)]">{e.dateISO}</span>
                <span>·</span>
                <span className="truncate">{catNameById.get(e.categoryId) ?? 'Uncategorized'}</span>
              </div>
              {e.note ? <div className="mt-1 truncate text-sm text-[color:var(--color-muted)]">{e.note}</div> : null}
            </div>
            <div className="shrink-0 text-right">
              <div className="text-sm font-bold">{formatMoney(e.amountCents, currency)}</div>
              <div className="mt-2 flex justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => onEdit(e.id)} aria-label="Edit expense" title="Edit">
                  <IconPencil />
                  <span className="sr-only">Edit</span>
                </Button>
                <Button size="sm" variant="danger" onClick={() => onDelete(e.id)} aria-label="Delete expense" title="Delete">
                  <IconTrash />
                  <span className="sr-only">Delete</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

