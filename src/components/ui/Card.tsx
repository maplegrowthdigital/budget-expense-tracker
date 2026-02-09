import type React from 'react'

export function Card({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement> & { className?: string }) {
  return (
    <div
      className={`rounded-[var(--radius-lg)] border bg-[color:color-mix(in_oklch,var(--color-surface)_70%,white)] p-4 shadow-[0_12px_40px_-28px_rgba(0,0,0,0.45)] backdrop-blur ${className}`}
      {...props}
    />
  )
}
