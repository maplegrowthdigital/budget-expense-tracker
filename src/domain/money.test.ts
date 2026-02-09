import { describe, expect, it } from 'vitest'
import { centsToDecimalString, toCents } from './money'

describe('money', () => {
  it('toCents parses decimals reliably', () => {
    expect(toCents('0')).toBe(0)
    expect(toCents('12')).toBe(1200)
    expect(toCents('12.3')).toBe(1230)
    expect(toCents('12.34')).toBe(1234)
    expect(toCents('$12.34')).toBe(1234)
    expect(toCents('')).toBeNull()
  })

  it('centsToDecimalString formats cents deterministically', () => {
    expect(centsToDecimalString(0)).toBe('0.00')
    expect(centsToDecimalString(5)).toBe('0.05')
    expect(centsToDecimalString(105)).toBe('1.05')
    expect(centsToDecimalString(-105)).toBe('-1.05')
  })
})

