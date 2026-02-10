import type React from 'react'

type Variant = 'primary' | 'ghost' | 'danger'
type Size = 'sm' | 'md'

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  const base =
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-sm font-semibold transition active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60'
  const sizes: Record<Size, string> = {
    sm: 'px-2.5 py-1.5 text-xs',
    md: 'px-3 py-2 text-sm',
  }
  const variants: Record<Variant, string> = {
    primary:
      'border-[color:color-mix(in_oklch,var(--color-accent)_35%,var(--color-border))] bg-[color:color-mix(in_oklch,var(--color-accent)_18%,white)] text-[color:var(--color-text)] hover:bg-[color:color-mix(in_oklch,var(--color-accent)_24%,white)]',
    ghost:
      'border-[color:var(--color-border)] bg-[color:color-mix(in_oklch,var(--color-surface)_85%,white)] text-[color:var(--color-text)] hover:bg-[color:color-mix(in_oklch,var(--color-surface)_70%,white)]',
    danger:
      'border-[color:color-mix(in_oklch,var(--color-danger)_35%,var(--color-border))] bg-[color:color-mix(in_oklch,var(--color-danger)_14%,white)] text-[color:var(--color-text)] hover:bg-[color:color-mix(in_oklch,var(--color-danger)_18%,white)]',
  }

  return <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props} />
}
