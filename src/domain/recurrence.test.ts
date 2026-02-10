import { describe, expect, it } from 'vitest'
import type { RecurringExpense } from '../data/storage/types'
import { getOccurrencesForMonth } from './recurrence'

describe('recurrence', () => {
  it('monthly clamps to last day (Feb)', () => {
    const r: RecurringExpense = {
      id: 'r1',
      amountCents: 100,
      categoryId: 'c1',
      startDateISO: '2026-01-31',
      cadence: 'monthly',
      interval: 1,
      dayOfMonth: 31,
      isActive: true,
      createdAtISO: 'x',
      updatedAtISO: 'x',
    }
    expect(getOccurrencesForMonth(r, '2026-02')).toEqual(['2026-02-28'])
  })

  it('weekly respects interval', () => {
    const r: RecurringExpense = {
      id: 'r2',
      amountCents: 100,
      categoryId: 'c1',
      startDateISO: '2026-02-01', // Sunday
      cadence: 'weekly',
      interval: 2,
      dayOfWeek: 0,
      isActive: true,
      createdAtISO: 'x',
      updatedAtISO: 'x',
    }
    const occ = getOccurrencesForMonth(r, '2026-02')
    // Sundays in Feb 2026: 1,8,15,22. Every 2 weeks from Feb 1 => 1,15.
    expect(occ).toEqual(['2026-02-01', '2026-02-15'])
  })
})

