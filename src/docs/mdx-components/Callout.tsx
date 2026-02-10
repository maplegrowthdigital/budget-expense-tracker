import type { ReactNode } from 'react'

export function Callout({
  type = 'info',
  title,
  children,
}: {
  type?: 'info' | 'warning' | 'tip'
  title?: string
  children: ReactNode
}) {
  const styles =
    type === 'warning'
      ? 'border-amber-300 bg-amber-50/60'
      : type === 'tip'
        ? 'border-emerald-300 bg-emerald-50/60'
        : 'border-sky-300 bg-sky-50/60'

  const label = title ?? (type === 'warning' ? 'Warning' : type === 'tip' ? 'Tip' : 'Info')

  return (
    <div className={`my-4 rounded-[var(--radius-sm)] border p-4 ${styles}`}>
      <div className="mb-2 text-sm font-semibold">{label}</div>
      <div className="text-sm text-[color:var(--color-text)]">{children}</div>
    </div>
  )
}

