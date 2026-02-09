export function isValidISODate(dateISO: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return false
  const d = new Date(`${dateISO}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return false
  return d.toISOString().slice(0, 10) === dateISO
}

export function todayISO(): string {
  const d = new Date()
  // local -> YYYY-MM-DD
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export function monthFromDateISO(dateISO: string): string {
  return dateISO.slice(0, 7)
}

export function isValidMonth(month: string): boolean {
  if (!/^\d{4}-\d{2}$/.test(month)) return false
  const [y, m] = month.split('-').map(Number)
  return y >= 1970 && m >= 1 && m <= 12
}

export function currentMonth(): string {
  return monthFromDateISO(todayISO())
}

export function daysInMonth(month: string): number {
  const [y, m] = month.split('-').map(Number)
  // JS months are 0-based; day 0 of next month is last day of current month.
  return new Date(y, m, 0).getDate()
}

export function listDaysForMonth(month: string): string[] {
  const [y, m] = month.split('-').map(Number)
  const dim = daysInMonth(month)
  const mm = String(m).padStart(2, '0')
  const out: string[] = []
  for (let day = 1; day <= dim; day++) {
    out.push(`${y}-${mm}-${String(day).padStart(2, '0')}`)
  }
  return out
}

