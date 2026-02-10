import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import App from './App'
import { DocsLayout } from '../docs/DocsLayout'
import { DocsPage } from '../docs/DocsPage'

export function Root() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/docs" element={<DocsLayout />}>
          <Route index element={<DocsPage slug="welcome" />} />
          <Route path=":slug" element={<DocsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

