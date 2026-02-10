import type { Category, Expense } from '../../data/storage/types'
import { formatMoney } from '../../domain/money'
import { Button } from '../ui/Button'
import { IconPencil, IconTrash } from '../ui/icons'

export function ExpenseTable({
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
    return <div className="py-10 text-center text-sm text-[color:var(--color-muted)]">No expenses match this view.</div>
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-0">
        <thead>
          <tr className="text-left text-xs text-[color:var(--color-muted)]">
            <th className="border-b px-2 py-2 font-semibold">Date</th>
            <th className="border-b px-2 py-2 font-semibold">Category</th>
            <th className="border-b px-2 py-2 font-semibold">Note</th>
            <th className="border-b px-2 py-2 text-right font-semibold">Amount</th>
            <th className="border-b px-2 py-2 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((e) => (
            <tr key={e.id} className="text-sm">
              <td className="border-b px-2 py-2 align-top">{e.dateISO}</td>
              <td className="border-b px-2 py-2 align-top">{catNameById.get(e.categoryId) ?? 'Uncategorized'}</td>
              <td className="border-b px-2 py-2 align-top text-[color:var(--color-muted)]">{e.note ?? ''}</td>
              <td className="border-b px-2 py-2 text-right align-top font-semibold">{formatMoney(e.amountCents, currency)}</td>
              <td className="border-b px-2 py-2 text-right align-top">
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="ghost" onClick={() => onEdit(e.id)} aria-label="Edit expense" title="Edit">
                    <IconPencil />
                    <span className="sr-only">Edit</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      onDelete(e.id)
                    }}
                    aria-label="Delete expense"
                    title="Delete"
                  >
                    <IconTrash />
                    <span className="sr-only">Delete</span>
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
