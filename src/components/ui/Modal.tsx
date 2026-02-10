import { useEffect, useRef, type ReactNode } from 'react'

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!open) return
    closeBtnRef.current?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-black/30" onMouseDown={onClose} />
      <div className="relative w-full max-w-2xl rounded-[var(--radius-lg)] border bg-[color:color-mix(in_oklch,var(--color-surface)_75%,white)] p-4 shadow-2xl">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">{title}</h2>
            <div className="text-xs text-[color:var(--color-muted)]">Stored locally in your browser.</div>
          </div>
          <button
            ref={closeBtnRef}
            onClick={onClose}
            className="cursor-pointer rounded-[var(--radius-sm)] border bg-[color:color-mix(in_oklch,var(--color-surface)_70%,white)] px-2 py-1 text-sm hover:bg-[color:color-mix(in_oklch,var(--color-surface)_60%,white)]"
          >
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
