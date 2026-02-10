import { describe, expect, it } from 'vitest'
import { expensesToCsv, rowsToCsv } from './csv'
import type { AppDataV2, Expense } from '../data/storage/types'

describe('csv', () => {
  it('escapes values with quotes and commas', () => {
    const csv = rowsToCsv([
      ['a', 'b'],
      ['hello, world', 'She said "hi"'],
    ])
    expect(csv).toContain('"hello, world"')
    expect(csv).toContain('"She said ""hi"""')
  })

  it('exports expenses with expected headers', () => {
    const data: AppDataV2 = {
      version: 2,
      categories: [{ id: 'c1', name: 'Food' }],
      expenses: [],
      budgets: [],
      recurringExpenses: [],
      preferences: { currency: 'USD', startOfWeek: 'sun' },
    }

    const expenses: Expense[] = [
      {
        id: 'e1',
        amountCents: 1234,
        categoryId: 'c1',
        dateISO: '2026-02-09',
        note: 'Lunch',
        createdAtISO: '2026-02-09T00:00:00.000Z',
        updatedAtISO: '2026-02-09T00:00:00.000Z',
      },
    ]

    const csv = expensesToCsv(expenses, data)
    expect(csv.startsWith('date,category,amount,note\n')).toBe(true)
    expect(csv).toContain('2026-02-09,Food,12.34,Lunch')
  })
})
