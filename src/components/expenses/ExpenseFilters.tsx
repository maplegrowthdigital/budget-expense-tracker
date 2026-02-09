import type { Category } from '../../data/storage/types'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'

export function ExpenseFilters({
  categories,
  categoryId,
  query,
  onChange,
}: {
  categories: Category[]
  categoryId: string | 'all'
  query: string
  onChange: (patch: { categoryId?: string | 'all'; query?: string }) => void
}) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      <div className="sm:col-span-1">
        <Select
          value={categoryId}
          onChange={(e) => {
            const v = e.target.value
            onChange({ categoryId: v === 'all' ? 'all' : v })
          }}
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>
      <div className="sm:col-span-2">
        <Input placeholder="Search notes…" value={query} onChange={(e) => onChange({ query: e.target.value })} />
      </div>
    </div>
  )
}
