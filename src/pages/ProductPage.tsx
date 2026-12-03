import { Link, Navigate, useParams } from 'react-router-dom'
import MockupPreview from '../components/product/MockupPreview'
import { formatPrice, getProductBySlug, products } from '../data/products'
import { useEditor } from '../state/EditorContext'

export default function ProductPage() {
  const { slug } = useParams()
  const product = getProductBySlug(slug)
  const { designs } = useEditor()
  if (!product) return <Navigate to="/produtos" replace />
  const isMug = product.id === 'mug'
  const hasDesign = Object.values(designs[product.id].layers).some(Boolean)
  const others = products.filter((p) => p.id !== product.id)

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-8 pt-6 sm:px-6 lg:px-8">
      <nav className="mb-6 text-sm text-ink-soft" aria-label="Você está em">
        <Link to="/produtos" className="hover:text-coral">Produtos</Link> / <span className="text-ink">{product.name}</span>
      </nav>
      <div className="grid items-start gap-10 lg:grid-cols-2">
        <div className={`rounded-[2.5rem] p-6 sm:p-10 ${isMug ? 'bg-sun/25' : 'bg-lilac/30'}`}>
          <MockupPreview
            product={product.id}
            art={isMug ? 'sol' : 'montanhas'}
            color={isMug ? undefined : '#F7F5F1'}
            scale={isMug ? 1.2 : 1}
            label={`${product.name} com arte de exemplo`}
          />
          <p className="mt-2 text-center text-xs font-semibold text-ink-soft">Arte de exemplo — troque pela sua no editor</p>
        </div>
        <div className="lg:sticky lg:top-24">
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-coral">{product.tagline}</p>
          <h1 className="font-display text-5xl font-semibold leading-tight text-ink">{product.name}</h1>
          <p className="mt-4 text-3xl font-bold text-ink">
            {formatPrice(product.price)} <span className="text-base font-medium text-ink-soft">preço ilustrativo</span>
          </p>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">{product.description}</p>
          <ul className="mt-6 space-y-2.5">
            {product.highlights.map((h) => (
              <li key={h} className="flex items-center gap-3 font-semibold text-ink">
                <span className="grid size-6 place-items-center rounded-full bg-teal text-xs text-white">✓</span>
                {h}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={`/personalizar/${product.slug}`} className="rounded-full bg-coral px-8 py-4 text-lg font-bold text-white shadow-xl shadow-coral/30 transition hover:-translate-y-1 hover:bg-coral-dark">
              {hasDesign ? 'Continuar personalização' : 'Personalizar este produto'}
            </Link>
          </div>
          <dl className="mt-10 divide-y divide-line rounded-3xl border border-line bg-white">
            {product.specs.map((s) => (
              <div key={s.label} className="flex justify-between gap-4 px-5 py-3.5">
                <dt className="text-ink-soft">{s.label}</dt>
                <dd className="text-right font-semibold text-ink">{s.value}</dd>
              </div>
            ))}
          </dl>
          {!isMug && (
            <p className="mt-4 text-sm text-ink-soft">Regiões de impressão: {product.areas.map((a) => a.label).join(', ')}.</p>
          )}
        </div>
      </div>
      <div className="mt-16 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-white p-6">
        <p className="font-display text-xl font-semibold text-ink">Quer ver também: {others[0].name}?</p>
        <Link to={`/produtos/${others[0].slug}`} className="rounded-full border border-line px-6 py-3 font-semibold hover:border-ink">
          Ver produto →
        </Link>
      </div>
    </div>
  )
}
