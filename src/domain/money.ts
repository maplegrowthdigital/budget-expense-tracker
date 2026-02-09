export function toCents(input: string): number | null {
  // Accept "123", "123.4", "123.45", "$123.45", " 123.45 ".
  const cleaned = input.trim().replace(/[^0-9.-]/g, '')
  if (!cleaned) return null
  if (!/^-?\d*(\.\d{0,})?$/.test(cleaned)) return null

  const sign = cleaned.startsWith('-') ? -1 : 1
  const abs = cleaned.replace('-', '')
  const [wholeRaw, fracRaw = ''] = abs.split('.')
  const whole = wholeRaw ? Number(wholeRaw) : 0
  if (!Number.isFinite(whole)) return null

  const frac = fracRaw.slice(0, 2).padEnd(2, '0')
  const fracNum = frac ? Number(frac) : 0
  if (!Number.isFinite(fracNum)) return null

  const cents = sign * (whole * 100 + fracNum)
  if (!Number.isSafeInteger(cents)) return null
  return cents
}

export function centsToDecimalString(amountCents: number): string {
  const sign = amountCents < 0 ? '-' : ''
  const abs = Math.abs(amountCents)
  const whole = Math.floor(abs / 100)
  const frac = String(abs % 100).padStart(2, '0')
  return `${sign}${whole}.${frac}`
}

export function formatMoney(
  amountCents: number,
  currency: string,
  locale: string = typeof navigator !== 'undefined' ? navigator.language : 'en-US',
): string {
  const value = amountCents / 100
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      currencyDisplay: 'symbol',
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    }).format(value)
  } catch {
    return `${currency} ${value.toFixed(2)}`
  }
}
