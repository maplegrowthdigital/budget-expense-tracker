import { createContext, useContext } from 'react'

export type ToastKind = 'info' | 'success' | 'error'

export type ToastItem = {
  id: string
  kind: ToastKind
  title: string
  message?: string
  actionLabel?: string
  onAction?: () => void
  timeoutMs?: number
}

export type ToastApi = {
  push: (t: Omit<ToastItem, 'id'>) => void
}

export const ToastCtx = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const v = useContext(ToastCtx)
  if (!v) throw new Error('useToast must be used within ToastProvider')
  return v
}
