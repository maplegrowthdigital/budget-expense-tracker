import type React from 'react'

export function Input({
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { className?: string }) {
  return (
    <input
      className={`w-full rounded-[var(--radius-sm)] border bg-[color:color-mix(in_oklch,var(--color-surface)_80%,white)] px-3 py-2 text-sm outline-none transition focus:border-[color:color-mix(in_oklch,var(--color-accent)_45%,var(--color-border))] focus:ring-2 focus:ring-[color:color-mix(in_oklch,var(--color-accent)_20%,transparent)] ${className}`}
      {...props}
    />
  )
}
