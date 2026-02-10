import type { ReactNode } from 'react'

export function Diagram({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="my-4 overflow-hidden rounded-[var(--radius-sm)] border bg-white/40">
      {title ? <div className="border-b bg-white/50 px-3 py-2 text-sm font-semibold">{title}</div> : null}
      <pre className="m-0 overflow-auto p-3 text-xs leading-relaxed">
        <code>{children}</code>
      </pre>
    </div>
  )
}

