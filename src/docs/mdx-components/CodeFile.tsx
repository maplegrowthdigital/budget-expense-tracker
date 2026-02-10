import type { ReactNode } from 'react'

export function CodeFile({ path, children }: { path: string; children?: ReactNode }) {
  return (
    <div className="my-4 overflow-hidden rounded-[var(--radius-sm)] border bg-white/40">
      <div className="flex items-center justify-between gap-3 border-b bg-white/50 px-3 py-2">
        <div className="min-w-0 truncate font-mono text-xs text-[color:var(--color-muted)]">{path}</div>
        <div className="text-[0.7rem] text-[color:var(--color-muted)]">Tip: open this file in your editor.</div>
      </div>
      {children ? <div className="p-3">{children}</div> : null}
    </div>
  )
}

