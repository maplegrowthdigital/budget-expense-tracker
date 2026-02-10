import type { RecurringExpense } from '../data/storage/types'
import { isValidISODate, monthFromDateISO } from './date'

function parseISO(dateISO: string): Date {
  // Treat as UTC midnight to keep deterministic behavior.
  return new Date(`${dateISO}T00:00:00Z`)
}

function formatISO(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function isOnOrAfter(aISO: string, bISO: string): boolean {
  return aISO >= bISO
}

function isOnOrBefore(aISO: string, bISO: string): boolean {
  return aISO <= bISO
}

export function getOccurrencesForMonth(rule: RecurringExpense, month: string): string[] {
  if (!rule.isActive) return []
  if (!isValidISODate(rule.startDateISO)) return []
  if (rule.endDateISO && !isValidISODate(rule.endDateISO)) return []
  if (rule.interval <= 0) return []

  // Only generate for months on/after the start month.
  const startMonth = monthFromDateISO(rule.startDateISO)
  if (month < startMonth) return []

  const endISO = rule.endDateISO

  if (rule.cadence === 'weekly') {
    const dow = rule.dayOfWeek ?? parseISO(rule.startDateISO).getUTCDay()

    const firstOfMonth = parseISO(`${month}-01`)
    const firstDow = firstOfMonth.getUTCDay()
    const delta = (dow - firstDow + 7) % 7
    const firstOcc = new Date(firstOfMonth)
    firstOcc.setUTCDate(firstOcc.getUTCDate() + delta)

    const out: string[] = []
    // Determine recurrence phase using weeks since start.
    for (let d = new Date(firstOcc); monthFromDateISO(formatISO(d)) === month; d.setUTCDate(d.getUTCDate() + 7)) {
      const dateISO = formatISO(d)
      if (!isOnOrAfter(dateISO, rule.startDateISO)) continue
      if (endISO && !isOnOrBefore(dateISO, endISO)) continue

      const weeksSinceStart = Math.floor((parseISO(dateISO).getTime() - parseISO(rule.startDateISO).getTime()) / (7 * 24 * 3600 * 1000))
      if (weeksSinceStart % rule.interval !== 0) continue
      out.push(dateISO)
    }
    return out
  }

  // Monthly (day-of-month, clamped to last day when needed)
  const dom = Math.max(1, Math.min(31, rule.dayOfMonth ?? Number(rule.startDateISO.slice(8, 10))))

  const [y, m] = month.split('-').map(Number)
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const day = Math.min(dom, lastDay)
  const dateISO = `${month}-${String(day).padStart(2, '0')}`
  if (!isValidISODate(dateISO)) return []
  if (!isOnOrAfter(dateISO, rule.startDateISO)) return []
  if (endISO && !isOnOrBefore(dateISO, endISO)) return []

  // Phase using months since start.
  const startY = Number(rule.startDateISO.slice(0, 4))
  const startM = Number(rule.startDateISO.slice(5, 7))
  const monthsSinceStart = (y - startY) * 12 + (m - startM)
  if (monthsSinceStart % rule.interval !== 0) return []

  return [dateISO]
}
