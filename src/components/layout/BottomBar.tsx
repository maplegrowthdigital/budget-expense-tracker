import type React from 'react'

type Item = {
  label: string
  onClick: () => void
  icon: (className?: string) => React.ReactNode
}

export function BottomBar({ items }: { items: Item[] }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-[color:color-mix(in_oklch,var(--color-surface)_76%,white)] backdrop-blur">
      <div className="mx-auto w-full max-w-6xl px-4">
        <div className="pb-[max(env(safe-area-inset-bottom),0px)]">
          <div className="grid grid-cols-5 gap-2 py-2">
            {items.map((it) => (
              <button
                key={it.label}
                type="button"
                className="cursor-pointer rounded-[var(--radius-sm)] border bg-white/40 px-2 py-2 text-center text-xs font-semibold hover:bg-white/60"
                onClick={it.onClick}
              >
                <div className="mx-auto mb-1 flex w-full items-center justify-center text-[color:var(--color-muted)]">
                  {it.icon('h-5 w-5')}
                </div>
                <div className="truncate">{it.label}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
