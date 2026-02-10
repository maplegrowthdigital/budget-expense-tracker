import {
  Children,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

type Option = { value: string; label: string; disabled?: boolean }

function cn(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(' ')
}

function normalizeOptions(children: ReactNode): Option[] {
  const nodes = Children.toArray(children)
  const opts: Option[] = []
  for (const n of nodes) {
    if (!isValidElement(n)) continue
    if (typeof n.type === 'string' && n.type === 'option') {
      const props = n.props as { value?: string | number; disabled?: boolean; children?: ReactNode }
      const value = String(props.value ?? '')
      const disabled = Boolean(props.disabled)
      const label = typeof props.children === 'string' ? props.children : String(props.children ?? value)
      opts.push({ value, label, disabled })
    }
  }
  return opts
}

export function Select({
  id,
  value,
  onValueChange,
  children,
  className,
  placeholder,
  disabled,
}: {
  id?: string
  value: string
  onValueChange: (value: string) => void
  children: ReactNode
  className?: string
  placeholder?: string
  disabled?: boolean
}) {
  const options = useMemo(() => normalizeOptions(children), [children])
  const selected = options.find((o) => o.value === value)
  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value))

  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState<number>(() => selectedIndex)

  const rootRef = useRef<HTMLDivElement | null>(null)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const onDocDown = (e: MouseEvent) => {
      const el = rootRef.current
      if (!el) return
      if (e.target instanceof Node && el.contains(e.target)) return
      setOpen(false)
    }
    document.addEventListener('mousedown', onDocDown)
    return () => document.removeEventListener('mousedown', onDocDown)
  }, [open])

  useEffect(() => {
    if (!open) return
    // Scroll active option into view.
    const list = listRef.current
    if (!list) return
    const opt = list.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
    opt?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex])

  const selectAt = (idx: number) => {
    const o = options[idx]
    if (!o || o.disabled) return
    onValueChange(o.value)
    setOpen(false)
    buttonRef.current?.focus()
  }

  const move = (dir: 1 | -1) => {
    if (!options.length) return
    let i = activeIndex
    for (let step = 0; step < options.length; step++) {
      i = (i + dir + options.length) % options.length
      if (!options[i].disabled) {
        setActiveIndex(i)
        return
      }
    }
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (disabled) return
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        setActiveIndex(selectedIndex)
        setOpen(true)
      }
      return
    }

    if (e.key === 'Escape') {
      e.preventDefault()
      setOpen(false)
      buttonRef.current?.focus()
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      move(1)
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      move(-1)
      return
    }
    if (e.key === 'Home') {
      e.preventDefault()
      setActiveIndex(0)
      return
    }
    if (e.key === 'End') {
      e.preventDefault()
      setActiveIndex(Math.max(0, options.length - 1))
      return
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      selectAt(activeIndex)
    }
  }

  const buttonClasses =
    'w-full cursor-pointer rounded-[var(--radius-sm)] border bg-[color:color-mix(in_oklch,var(--color-surface)_80%,white)] px-3 py-2 text-left text-sm outline-none transition focus:border-[color:color-mix(in_oklch,var(--color-accent)_45%,var(--color-border))] focus:ring-2 focus:ring-[color:color-mix(in_oklch,var(--color-accent)_20%,transparent)] disabled:cursor-not-allowed disabled:opacity-60'

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        id={id}
        ref={buttonRef}
        type="button"
        disabled={disabled}
        className={buttonClasses}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (disabled) return
          setActiveIndex(selectedIndex)
          setOpen((v) => !v)
        }}
        onKeyDown={onKeyDown}
      >
        <span className="flex items-center justify-between gap-2 pr-7">
          <span className={cn('truncate', !selected ? 'text-[color:var(--color-muted)]' : undefined)}>
            {selected?.label ?? placeholder ?? 'Select…'}
          </span>
        </span>
        <span
          className={cn(
            'pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[color:var(--color-muted)] transition-transform',
            open ? 'rotate-180' : undefined,
          )}
          aria-hidden="true"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M4 6.25L8 10.25L12 6.25"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>

      {open ? (
        <div
          ref={listRef}
          role="listbox"
          aria-labelledby={id}
          tabIndex={-1}
          className="absolute z-50 mt-1 max-h-64 w-full overflow-auto rounded-[var(--radius-sm)] border bg-[color:color-mix(in_oklch,var(--color-surface)_88%,white)] p-1 shadow-2xl"
          onKeyDown={onKeyDown}
        >
          {options.map((o, idx) => {
            const isActive = idx === activeIndex
            const isSelected = o.value === value
            return (
              <div
                key={o.value}
                data-index={idx}
                role="option"
                aria-selected={isSelected}
                className={cn(
                  'flex cursor-pointer select-none items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-2 text-sm',
                  o.disabled ? 'cursor-not-allowed opacity-50' : 'hover:bg-white/70',
                  isActive ? 'bg-white/80' : undefined,
                )}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseDown={(e) => e.preventDefault()} // keep focus on button
                onClick={() => selectAt(idx)}
              >
                <span className="truncate">{o.label}</span>
                {isSelected ? <span className="text-xs text-[color:var(--color-muted)]">Selected</span> : null}
              </div>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
