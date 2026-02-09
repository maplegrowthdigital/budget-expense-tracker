import type { AppDataV1, Expense } from '../data/storage/types'
import { centsToDecimalString } from './money'

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

export function rowsToCsv(rows: string[][]): string {
  return rows.map((r) => r.map(escapeCsvCell).join(',')).join('\n') + '\n'
}

export function expensesToCsv(expenses: Expense[], data: AppDataV1): string {
  const catNameById = new Map(data.categories.map((c) => [c.id, c.name]))
  const rows: string[][] = [['date', 'category', 'amount', 'note']]
  const sorted = [...expenses].sort((a, b) => a.dateISO.localeCompare(b.dateISO))

  for (const e of sorted) {
    rows.push([
      e.dateISO,
      catNameById.get(e.categoryId) ?? 'Uncategorized',
      centsToDecimalString(e.amountCents),
      e.note ?? '',
    ])
  }

  return rowsToCsv(rows)
}

