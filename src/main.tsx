import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { AppProvider } from './app/providers/AppProvider'
import { ToastProvider } from './components/ui/toast/ToastProvider'
import { Root } from './app/Root'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <AppProvider>
        <Root />
      </AppProvider>
    </ToastProvider>
  </StrictMode>,
)
