import type { Category } from '../storage/types'

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-groceries', name: 'Groceries', color: '#2A9D8F', isDefault: true },
  { id: 'cat-dining', name: 'Dining', color: '#E76F51', isDefault: true },
  { id: 'cat-transport', name: 'Transport', color: '#264653', isDefault: true },
  { id: 'cat-utilities', name: 'Utilities', color: '#F4A261', isDefault: true },
  { id: 'cat-rent', name: 'Rent', color: '#6A4C93', isDefault: true },
  { id: 'cat-entertainment', name: 'Entertainment', color: '#118AB2', isDefault: true },
  { id: 'cat-health', name: 'Health', color: '#EF476F', isDefault: true },
  { id: 'cat-other', name: 'Other', color: '#64748B', isDefault: true },
]

