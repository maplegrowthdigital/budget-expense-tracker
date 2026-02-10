/// <reference types="vite/client" />

declare module '*.mdx' {
  import type { ComponentType } from 'react'
  const MDXComponent: ComponentType<Record<string, unknown>>
  export default MDXComponent
}

// @mdx-js/react's types refer to this module.
declare module 'mdx/types.js' {
  export type MDXComponents = Record<string, unknown>
}
