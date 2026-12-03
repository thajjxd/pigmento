import { Link } from 'react-router-dom'
import MockupPreview from './MockupPreview'
import { formatPrice } from '../../data/products'
import type { Product } from '../../types'

export default function ProductCard({ product }: { product: Product }) {
  const isMug = product.id === 'mug'
  return (
    <article className="group flex flex-col overflow-hidden rounded-[2rem] border border-line bg-white transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-ink/10">
      <Link to={`/produtos/${product.slug}`} className={`relative block overflow-hidden px-6 pt-6 ${isMug ? 'bg-sun/25' : 'bg-lilac/30'}`} aria-label={`Ver ${product.name}`}>
        <div className="transition duration-700 group-hover:scale-105 group-hover:-rotate-1">
          <MockupPreview product={product.id} art={isMug ? 'cafe' : 'sol'} color={isMug ? undefined : '#F7F5F1'} scale={isMug ? 1.1 : 1} />
        </div>
        <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-ink">{product.short}</span>
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-2xl font-semibold text-ink">{product.name}</h3>
          <p className="shrink-0 text-right">
            <span className="block text-xs text-ink-soft">a partir de</span>
            <span className="text-xl font-bold text-ink">{formatPrice(product.price)}</span>
          </p>
        </div>
        <p className="mt-2 flex-1 text-ink-soft">{product.description}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={`/personalizar/${product.slug}`} className="rounded-full bg-coral px-6 py-3 font-bold text-white transition hover:-translate-y-0.5 hover:bg-coral-dark">
            Personalizar
          </Link>
          <Link to={`/produtos/${product.slug}`} className="rounded-full border border-line px-6 py-3 font-semibold text-ink transition hover:border-ink">
            Detalhes
          </Link>
        </div>
      </div>
    </article>
  )
}
