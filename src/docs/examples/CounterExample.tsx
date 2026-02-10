import { useState } from 'react'

export function CounterExample() {
  const [count, setCount] = useState(0)
  return (
    <div className="my-4 rounded-[var(--radius-sm)] border bg-white/40 p-3">
      <div className="text-sm font-semibold">Interactive Example</div>
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          className="cursor-pointer rounded-[var(--radius-sm)] border bg-white/60 px-2.5 py-1.5 text-sm font-semibold hover:bg-white"
          onClick={() => setCount((c) => c - 1)}
        >
          -
        </button>
        <div className="min-w-[3rem] text-center text-sm font-bold">{count}</div>
        <button
          type="button"
          className="cursor-pointer rounded-[var(--radius-sm)] border bg-white/60 px-2.5 py-1.5 text-sm font-semibold hover:bg-white"
          onClick={() => setCount((c) => c + 1)}
        >
          +
        </button>
      </div>
      <div className="mt-2 text-xs text-[color:var(--color-muted)]">
        This is a tiny React component embedded inside an MDX docs page.
      </div>
    </div>
  )
}

