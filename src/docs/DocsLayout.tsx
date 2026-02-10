import { Outlet, NavLink } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { DOC_SECTIONS } from './registry'

function cn(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(' ')
}

export function DocsLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return DOC_SECTIONS
    return DOC_SECTIONS.map((s) => ({
      ...s,
      pages: s.pages.filter((p) => p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q)),
    })).filter((s) => s.pages.length > 0)
  }, [query])

  return (
    <div className="min-h-full">
      <div className="sticky top-0 z-40 border-b bg-[color:color-mix(in_oklch,var(--color-surface)_80%,white)] backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="cursor-pointer rounded-[var(--radius-sm)] border bg-white/50 px-2.5 py-2 text-sm font-semibold sm:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle docs navigation"
              title="Menu"
            >
              Menu
            </button>
            <NavLink
              to="/"
              className="rounded-[var(--radius-sm)] border bg-white/50 px-2.5 py-2 text-sm font-semibold hover:bg-white/70"
            >
              Back to app
            </NavLink>
            <div className="hidden text-sm font-semibold sm:block">Docs</div>
          </div>

          <div className="w-[min(22rem,55vw)]">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search docs (titles)…"
              className="w-full rounded-[var(--radius-sm)] border bg-white/55 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[color:color-mix(in_oklch,var(--color-accent)_20%,transparent)]"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 px-4 py-4 sm:grid-cols-[16rem_1fr]">
        <aside className="hidden sm:block">
          <nav className="sticky top-[4.25rem]">
            <div className="rounded-[var(--radius-sm)] border bg-white/40 p-3">
              {sections.map((s) => (
                <div key={s.title} className="mb-4 last:mb-0">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-[color:var(--color-muted)]">
                    {s.title}
                  </div>
                  <div className="space-y-1">
                    {s.pages.map((p) => (
                      <NavLink
                        key={p.slug}
                        to={p.slug === 'welcome' ? '/docs' : `/docs/${p.slug}`}
                        className={({ isActive }) =>
                          cn(
                            'block rounded-[var(--radius-sm)] border px-2.5 py-2 text-sm hover:bg-white/60',
                            isActive ? 'bg-white/70 font-semibold' : 'bg-white/30',
                          )
                        }
                      >
                        {p.title}
                      </NavLink>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </nav>
        </aside>

        {/* Mobile drawer */}
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 sm:hidden">
            <div className="absolute inset-0 bg-black/30" onMouseDown={() => setMobileOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-[min(20rem,86vw)] border-r bg-[color:color-mix(in_oklch,var(--color-surface)_85%,white)] p-3 shadow-2xl">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="text-sm font-semibold">Docs</div>
                <button
                  type="button"
                  className="cursor-pointer rounded-[var(--radius-sm)] border bg-white/50 px-2 py-1 text-sm"
                  onClick={() => setMobileOpen(false)}
                >
                  Close
                </button>
              </div>
              <div className="space-y-4">
                {sections.map((s) => (
                  <div key={s.title}>
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-[color:var(--color-muted)]">
                      {s.title}
                    </div>
                    <div className="space-y-1">
                      {s.pages.map((p) => (
                      <NavLink
                        key={p.slug}
                        to={p.slug === 'welcome' ? '/docs' : `/docs/${p.slug}`}
                        className={({ isActive }) =>
                            cn(
                              'block rounded-[var(--radius-sm)] border px-2.5 py-2 text-sm hover:bg-white/60',
                              isActive ? 'bg-white/70 font-semibold' : 'bg-white/30',
                            )
                        }
                        onClick={() => setMobileOpen(false)}
                      >
                        {p.title}
                      </NavLink>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        <main className="min-w-0">
          <div className="rounded-[var(--radius-sm)] border bg-white/35 p-4 sm:p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
