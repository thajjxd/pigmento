import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-32 text-center">
      <p className="font-display text-8xl font-semibold text-coral">404</p>
      <h1 className="mt-4 font-display text-3xl font-semibold text-ink">Página não encontrada</h1>
      <p className="mt-3 text-ink-soft">O endereço não existe ou foi movido.</p>
      <Link to="/" className="mt-8 inline-block rounded-full bg-ink px-8 py-3.5 font-bold text-paper">Voltar ao início</Link>
    </div>
  )
}
