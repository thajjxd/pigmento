import ProductCard from '../components/product/ProductCard'
import { products } from '../data/products'

export default function ProductsPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-8 pt-10 sm:px-6 lg:px-8">
      <p className="mb-2 text-sm font-bold uppercase tracking-widest text-coral">Catálogo</p>
      <h1 className="font-display text-5xl font-semibold text-ink md:text-6xl">Escolha o que personalizar</h1>
      <p className="mt-4 max-w-xl text-lg text-ink-soft">Por enquanto trabalhamos com dois produtos, feitos com muito cuidado. Preços ilustrativos.</p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  )
}
