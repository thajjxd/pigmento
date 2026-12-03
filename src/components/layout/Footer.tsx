import { Link } from 'react-router-dom'
import { BRAND, products } from '../../data/products'
import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="mt-24 bg-ink text-paper">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-4 py-16 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-8">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-paper/70">
            {BRAND.name} — {BRAND.tagline}. Canecas e camisetas feitas com a sua arte.
          </p>
        </div>
        <div>
          <h4 className="mb-4 font-display text-lg">Produtos</h4>
          <ul className="space-y-2 text-paper/70">
            {products.map((p) => (
              <li key={p.id}>
                <Link to={`/produtos/${p.slug}`} className="transition hover:text-sun">
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-display text-lg">Explore</h4>
          <ul className="space-y-2 text-paper/70">
            <li><Link to="/#como-funciona" className="transition hover:text-sun">Como funciona</Link></li>
            <li><Link to="/#galeria" className="transition hover:text-sun">Galeria</Link></li>
            <li><Link to="/produtos" className="transition hover:text-sun">Catálogo</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 font-display text-lg">Contato</h4>
          <ul className="space-y-2 text-paper/70">
            <li>contato@exemplo.com.br</li>
            <li>(00) 00000-0000</li>
            <li>Rua Exemplo, 123 — Cidade/UF</li>
            <li>Seg a sex, 9h às 18h</li>
          </ul>
          <p className="mt-3 inline-block rounded-full bg-sun/20 px-3 py-1 text-xs font-semibold text-sun">Dados fictícios (placeholders)</p>
        </div>
      </div>
      <div className="border-t border-paper/10">
        <p className="mx-auto max-w-[1400px] px-4 py-5 text-sm text-paper/50 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} {BRAND.name}. Projeto demonstrativo: sem pagamentos, contas ou entregas. Preços e prazos são ilustrativos.
        </p>
      </div>
    </footer>
  )
}
