import { describe, expect, it } from 'vitest'
import { isValidISODate, listDaysForMonth } from './date'

describe('date', () => {
  it('validates ISO dates', () => {
    expect(isValidISODate('2026-02-09')).toBe(true)
    expect(isValidISODate('2026-02-30')).toBe(false)
    expect(isValidISODate('2026-2-9')).toBe(false)
  })

  it('lists all days for a month', () => {
    const feb2026 = listDaysForMonth('2026-02')
    expect(feb2026[0]).toBe('2026-02-01')
    expect(feb2026.at(-1)).toBe('2026-02-28')
    expect(feb2026).toHaveLength(28)
  })
})

