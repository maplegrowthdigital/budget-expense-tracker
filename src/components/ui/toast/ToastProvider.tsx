import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { newId } from '../../../domain/ids'
import { ToastCtx, type ToastItem } from './toast'

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const timers = useRef(new Map<string, number>())

  const remove = useCallback((id: string) => {
    setItems((s) => s.filter((t) => t.id !== id))
    const h = timers.current.get(id)
    if (h != null) window.clearTimeout(h)
    timers.current.delete(id)
  }, [])

  const push = useCallback(
    (t: Omit<ToastItem, 'id'>) => {
      const id = newId()
      const timeoutMs = t.timeoutMs ?? 5000
      const item: ToastItem = { ...t, id, timeoutMs }

      setItems((s) => [item, ...s].slice(0, 4))
      const h = window.setTimeout(() => remove(id), timeoutMs)
      timers.current.set(id, h)
    },
    [remove],
  )

  useEffect(() => {
    const map = timers.current
    return () => {
      for (const h of map.values()) window.clearTimeout(h)
      map.clear()
    }
  }, [])

  const api = useMemo(() => ({ push }), [push])

  return (
    <ToastCtx.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed bottom-3 right-3 z-[60] flex w-[min(24rem,calc(100vw-1.5rem))] flex-col gap-2">
        {items.map((t) => {
          const stripe =
            t.kind === 'success'
              ? 'bg-emerald-500/80'
              : t.kind === 'error'
                ? 'bg-rose-500/80'
                : 'bg-slate-500/70'
          return (
            <div
              key={t.id}
              className="pointer-events-auto overflow-hidden rounded-[var(--radius-lg)] border bg-[color:color-mix(in_oklch,var(--color-surface)_78%,white)] shadow-xl"
              role="status"
              aria-live="polite"
            >
              <div className={`h-1 ${stripe}`} />
              <div className="p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">{t.title}</div>
                    {t.message ? (
                      <div className="mt-0.5 text-xs text-[color:var(--color-muted)]">{t.message}</div>
                    ) : null}
                  </div>
                  <button
                    className="cursor-pointer rounded-[var(--radius-sm)] border bg-white/60 px-2 py-1 text-xs font-semibold hover:bg-white"
                    onClick={() => remove(t.id)}
                  >
                    Dismiss
                  </button>
                </div>
                {t.actionLabel && t.onAction ? (
                  <div className="mt-2">
                    <button
                      className="cursor-pointer rounded-[var(--radius-sm)] border bg-white/60 px-2.5 py-1.5 text-xs font-semibold hover:bg-white"
                      onClick={() => {
                        try {
                          t.onAction?.()
                        } finally {
                          remove(t.id)
                        }
                      }}
                    >
                      {t.actionLabel}
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
    </ToastCtx.Provider>
  )
}
