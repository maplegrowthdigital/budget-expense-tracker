import type { ComponentType } from 'react'

export type DocPage = {
  slug: string
  title: string
  section: string
  component: ComponentType<Record<string, unknown>>
  description?: string
}

import Welcome from './welcome.mdx'
import GettingStarted from './getting-started.mdx'
import ProductRequirements from './product-requirements.mdx'
import ArchitectureOverview from './architecture-overview.mdx'
import ReactFundamentals from './react-fundamentals.mdx'
import StateManagement from './state-management.mdx'
import DataModelDomain from './data-model-domain.mdx'
import PersistenceLocalStorage from './persistence-localstorage.mdx'
import TailwindV4 from './tailwind-v4.mdx'
import Charts from './charts.mdx'
import DataPortability from './data-portability.mdx'
import UXPatterns from './ux-patterns.mdx'
import ExtendCookbook from './extend-cookbook.mdx'
import TestingDebugging from './testing-debugging.mdx'
import Deployment from './deployment.mdx'

export const DOC_SECTIONS: Array<{ title: string; pages: DocPage[] }> = [
  {
    title: 'Start Here',
    pages: [
      {
        slug: 'welcome',
        title: 'Welcome / Overview',
        section: 'Start Here',
        description: 'What the app does, what local-first means, and how to use this guide.',
        component: Welcome,
      },
      {
        slug: 'getting-started',
        title: 'Getting Started (Run Locally)',
        section: 'Start Here',
        component: GettingStarted,
      },
      {
        slug: 'product-requirements',
        title: 'Product Requirements (MVP)',
        section: 'Start Here',
        component: ProductRequirements,
      },
    ],
  },
  {
    title: 'Architecture',
    pages: [
      {
        slug: 'architecture-overview',
        title: 'Architecture Overview (Bird’s Eye)',
        section: 'Architecture',
        component: ArchitectureOverview,
      },
      {
        slug: 'state-management',
        title: 'State Management in This App',
        section: 'Architecture',
        component: StateManagement,
      },
      {
        slug: 'data-model-domain',
        title: 'Data Model & Domain Logic',
        section: 'Architecture',
        component: DataModelDomain,
      },
      {
        slug: 'persistence-localstorage',
        title: 'Persistence: IndexedDB (Deep Dive)',
        section: 'Architecture',
        component: PersistenceLocalStorage,
      },
    ],
  },
  {
    title: 'React 101 (Using This App)',
    pages: [
      {
        slug: 'react-fundamentals',
        title: 'React Fundamentals (Using This App)',
        section: 'React 101 (Using This App)',
        component: ReactFundamentals,
      },
    ],
  },
  {
    title: 'UI & DX',
    pages: [
      {
        slug: 'tailwind-v4',
        title: 'Tailwind CSS v4 (CSS-first) in This Project',
        section: 'UI & DX',
        component: TailwindV4,
      },
      {
        slug: 'charts',
        title: 'Chart.js in This Project',
        section: 'UI & DX',
        component: Charts,
      },
      {
        slug: 'data-portability',
        title: 'CSV Export / JSON Backup',
        section: 'UI & DX',
        component: DataPortability,
      },
      {
        slug: 'ux-patterns',
        title: 'UX Patterns & Components',
        section: 'UI & DX',
        component: UXPatterns,
      },
    ],
  },
  {
    title: 'Cookbook',
    pages: [
      {
        slug: 'extend-cookbook',
        title: 'How to Extend (Cookbook)',
        section: 'Cookbook',
        component: ExtendCookbook,
      },
      {
        slug: 'testing-debugging',
        title: 'Testing & Debugging',
        section: 'Cookbook',
        component: TestingDebugging,
      },
      {
        slug: 'deployment',
        title: 'Deployment Notes',
        section: 'Cookbook',
        component: Deployment,
      },
    ],
  },
]

export const DOC_PAGES: DocPage[] = DOC_SECTIONS.flatMap((s) => s.pages)

export function getDocBySlug(slug: string): DocPage | undefined {
  return DOC_PAGES.find((p) => p.slug === slug)
}

export function getPrevNext(slug: string): { prev?: DocPage; next?: DocPage } {
  const idx = DOC_PAGES.findIndex((p) => p.slug === slug)
  if (idx < 0) return {}
  return { prev: DOC_PAGES[idx - 1], next: DOC_PAGES[idx + 1] }
}
