import type { ComponentType } from 'react'
import { useParams, NavLink } from 'react-router-dom'
import { MDXProvider } from '@mdx-js/react'
import { getDocBySlug, getPrevNext } from './registry'
import { mdxComponents } from './mdx-components'

export function DocsPage({ slug: slugProp }: { slug?: string }) {
  const params = useParams()
  const slug = slugProp ?? params.slug ?? 'welcome'
  const doc = getDocBySlug(slug)

  const { prev, next } = getPrevNext(slug)

  if (!doc) {
    return (
      <div className="docs-content">
        <h1>Not found</h1>
        <p>
          This docs page does not exist. Try the <NavLink to="/docs">docs home</NavLink>.
        </p>
      </div>
    )
  }

  type MdxProps = { components?: Record<string, unknown> }
  const Page = doc.component as ComponentType<MdxProps>

  return (
    <div className="docs-content">
      <MDXProvider components={mdxComponents}>
        <Page components={mdxComponents as unknown as Record<string, unknown>} />
      </MDXProvider>

      <div className="mt-10 flex items-center justify-between gap-4 border-t pt-4">
        <div className="min-w-0">
          {prev ? (
            <NavLink to={prev.slug === 'welcome' ? '/docs' : `/docs/${prev.slug}`} className="text-sm font-semibold hover:underline">
              ← {prev.title}
            </NavLink>
          ) : (
            <div />
          )}
        </div>
        <div className="min-w-0 text-right">
          {next ? (
            <NavLink to={next.slug === 'welcome' ? '/docs' : `/docs/${next.slug}`} className="text-sm font-semibold hover:underline">
              {next.title} →
            </NavLink>
          ) : (
            <div />
          )}
        </div>
      </div>
    </div>
  )
}
