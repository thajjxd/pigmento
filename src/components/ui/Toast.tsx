import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

type Kind = 'error' | 'success' | 'info'
interface Toast {
  id: number
  kind: Kind
  message: string
}

const Ctx = createContext<{ push: (kind: Kind, message: string) => void } | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const push = useCallback((kind: Kind, message: string) => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t.filter((x) => x.message !== message).slice(-2), { id, kind, message }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 7000 : 3500)
  }, [])
  const value = useMemo(() => ({ push }), [push])
  const dot = { error: 'bg-coral', success: 'bg-teal', info: 'bg-sun' }
  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.kind === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex max-w-md animate-rise items-start gap-3 rounded-2xl bg-ink px-4 py-3 text-sm font-medium text-paper shadow-2xl"
          >
            <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${dot[t.kind]}`} />
            <span>{t.message}</span>
            <button
              className="-mr-1 ml-1 rounded-full px-1.5 text-paper/60 hover:text-paper"
              aria-label="Fechar aviso"
              onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}

export function useToast() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useToast precisa de ToastProvider')
  return c
}
