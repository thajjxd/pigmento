import { Component, type ReactNode } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import { ToastProvider } from './components/ui/Toast'
import EditorPage from './pages/EditorPage'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import ProductPage from './pages/ProductPage'
import ProductsPage from './pages/ProductsPage'
import { EditorProvider } from './state/EditorContext'

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div>
          <h1 className="font-display text-3xl font-semibold">Ops, algo deu errado.</h1>
          <p className="mt-2 text-ink-soft">Recarregue a página para tentar novamente.</p>
          <button className="mt-6 rounded-full bg-ink px-6 py-3 font-bold text-paper" onClick={() => location.reload()}>
            Recarregar
          </button>
        </div>
      </div>
    )
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <EditorProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="produtos" element={<ProductsPage />} />
                <Route path="produtos/:slug" element={<ProductPage />} />
                <Route path="personalizar/:slug" element={<EditorPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </EditorProvider>
      </ToastProvider>
    </ErrorBoundary>
  )
}
