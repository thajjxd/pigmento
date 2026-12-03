import { Link } from 'react-router-dom'
import MockupPreview from '../components/product/MockupPreview'
import ProductCard from '../components/product/ProductCard'
import Reveal from '../components/ui/Reveal'
import { products } from '../data/products'

const steps = [
  { n: '01', title: 'Escolha o produto', text: 'Caneca ou camiseta: selecione o que você quer estampar.', color: 'bg-sun' },
  { n: '02', title: 'Envie sua arte', text: 'Suba uma imagem PNG, JPG ou WEBP do seu computador ou celular.', color: 'bg-coral text-white' },
  { n: '03', title: 'Ajuste na hora', text: 'Arraste, redimensione e gire. A simulação responde em tempo real.', color: 'bg-lilac' },
  { n: '04', title: 'Baixe a prévia', text: 'Salve a imagem do resultado para guardar ou compartilhar.', color: 'bg-teal text-white' },
]

const gallery = [
  { title: 'Sol de verão', product: 'mug' as const, art: 'sol', tint: 'bg-sun/30', span: 'md:row-span-2', scale: 1.2 },
  { title: 'Selo café · preta', product: 'shirt' as const, art: 'cafe', color: '#1E1E24', tint: 'bg-ink/10' },
  { title: 'Flor em volta', product: 'mug' as const, art: 'flor', view: 'front' as const, tint: 'bg-lilac/30', scale: 1.2 },
  { title: 'Montanhas · costas', product: 'shirt' as const, art: 'montanhas', area: 'back', color: '#9DB39A', tint: 'bg-teal/15' },
  { title: 'Good vibes · marinho', product: 'shirt' as const, art: 'arco', color: '#233A5E', tint: 'bg-coral/15' },
  { title: 'Geométrica', product: 'mug' as const, art: 'geo', tint: 'bg-sun/25', scale: 1.2 },
]

export default function HomePage() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute -right-40 -top-40 size-[640px] animate-blob rounded-full bg-sun/50 blur-3xl" aria-hidden />
        <div className="absolute -left-40 top-60 size-[420px] animate-blob rounded-full bg-lilac/50 blur-3xl [animation-delay:-6s]" aria-hidden />
        <div className="relative mx-auto grid max-w-[1400px] items-center gap-10 px-4 pb-16 pt-8 sm:px-6 md:pb-24 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:pt-14">
          <div className="animate-rise">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-1.5 text-sm font-semibold text-ink-soft">
              <span className="size-2 rounded-full bg-coral" /> Canecas e camisetas personalizadas
            </p>
            <h1 className="font-display text-[clamp(2.6rem,6.2vw,5.6rem)] font-semibold leading-[0.98] tracking-tight text-ink">
              Sua arte, <em className="font-medium text-coral">impressa</em> no que você ama.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
              Envie sua imagem e veja na hora como ela fica na caneca ou na camiseta. Mova, gire, aumente — e só então decida.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/personalizar/caneca-personalizada" className="rounded-full bg-coral px-8 py-4 text-lg font-bold text-white shadow-xl shadow-coral/30 transition hover:-translate-y-1 hover:bg-coral-dark">
                Personalizar uma caneca
              </Link>
              <Link to="/personalizar/camiseta-personalizada" className="rounded-full bg-ink px-8 py-4 text-lg font-bold text-paper transition hover:-translate-y-1">
                Personalizar uma camiseta
              </Link>
            </div>
            <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-2 text-sm font-semibold text-ink-soft">
              <li>✓ Simulação em tempo real</li>
              <li>✓ PNG, JPG e WEBP</li>
              <li>✓ Sem cadastro</li>
            </ul>
          </div>
          <div className="relative mx-auto w-full max-w-[640px] animate-rise [animation-delay:150ms]">
            <div className="absolute inset-[8%] rounded-[3rem] bg-gradient-to-br from-coral/20 via-sun/30 to-lilac/40" aria-hidden />
            <div className="relative grid grid-cols-[1.15fr_1fr] items-center gap-2 p-6">
              <div className="animate-float">
                <MockupPreview product="shirt" art="sol" color="#F7F5F1" />
              </div>
              <div className="animate-float [animation-delay:-3s]">
                <MockupPreview product="mug" art="cafe" scale={1.25} />
              </div>
            </div>
            <div className="absolute -bottom-3 left-2 rotate-[-4deg] rounded-2xl bg-white px-4 py-2.5 text-sm font-bold shadow-xl sm:left-6">
              <span className="text-coral">↻</span> Gire e ajuste ao vivo
            </div>
          </div>
        </div>
      </section>

      {/* PRODUTOS */}
      <section id="produtos" className="mx-auto max-w-[1400px] scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-sm font-bold uppercase tracking-widest text-coral">Catálogo</p>
              <h2 className="font-display text-4xl font-semibold text-ink md:text-5xl">Dois clássicos, infinitas ideias</h2>
            </div>
            <Link to="/produtos" className="font-bold text-ink underline decoration-coral decoration-2 underline-offset-4 hover:text-coral">
              Ver todos os produtos →
            </Link>
          </div>
        </Reveal>
        <div className="grid gap-6 md:grid-cols-2">
          {products.map((p, i) => (
            <Reveal key={p.id} delay={i * 120}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* DESTAQUE DO EDITOR */}
      <section className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-ink p-8 text-paper md:p-14">
            <div className="absolute -right-24 -top-24 size-80 rounded-full bg-coral/40 blur-3xl" aria-hidden />
            <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
              <div>
                <p className="mb-3 text-sm font-bold uppercase tracking-widest text-sun">Editor de personalização</p>
                <h2 className="font-display text-4xl font-semibold leading-tight md:text-5xl">Veja antes de decidir.</h2>
                <p className="mt-5 max-w-lg text-lg text-paper/75">
                  Uma ferramenta de verdade, direto no navegador: a arte acompanha a curvatura da caneca e o caimento da camiseta.
                </p>
                <ul className="mt-7 grid gap-3 text-paper/90 sm:grid-cols-2">
                  {['Arraste a arte livremente', 'Redimensione e gire', 'Caneca: frontal, perspectiva e plano', 'Camiseta: peito, peito esquerdo e costas', 'Escolha a cor da camiseta', 'Baixe a imagem do resultado'].map((t) => (
                    <li key={t} className="flex items-start gap-2.5">
                      <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-sun text-xs font-black text-ink">✓</span>
                      {t}
                    </li>
                  ))}
                </ul>
                <Link to="/personalizar/caneca-personalizada" className="mt-9 inline-block rounded-full bg-sun px-8 py-4 font-bold text-ink transition hover:-translate-y-1 hover:bg-white">
                  Abrir o editor
                </Link>
              </div>
              <div className="rounded-3xl bg-paper p-4 shadow-2xl">
                <MockupPreview product="mug" art="flor" scale={1.25} />
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* COMO FUNCIONA */}
      <section id="como-funciona" className="mx-auto max-w-[1400px] scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-coral">Como funciona</p>
            <h2 className="font-display text-4xl font-semibold text-ink md:text-5xl">Da ideia ao resultado em quatro passos</h2>
          </div>
        </Reveal>
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.n}>
              <Reveal delay={i * 100} className="h-full">
                <div className="h-full rounded-[2rem] border border-line bg-white p-7 transition hover:-translate-y-1 hover:shadow-xl">
                  <span className={`mb-6 grid size-14 place-items-center rounded-2xl font-display text-xl font-bold ${s.color}`}>{s.n}</span>
                  <h3 className="mb-2 font-display text-xl font-semibold text-ink">{s.title}</h3>
                  <p className="text-ink-soft">{s.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* GALERIA */}
      <section id="galeria" className="mx-auto max-w-[1400px] scroll-mt-24 px-4 py-8 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-10">
            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-coral">Galeria</p>
            <h2 className="font-display text-4xl font-semibold text-ink md:text-5xl">Inspire-se com exemplos</h2>
            <p className="mt-3 max-w-xl text-ink-soft">Artes de demonstração geradas aqui mesmo, aplicadas pelo mesmo motor do editor.</p>
          </div>
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((g, i) => (
            <Reveal key={g.title} delay={(i % 3) * 100}>
              <figure className={`group overflow-hidden rounded-[2rem] ${g.tint} p-5 transition hover:-translate-y-1`}>
                <div className="transition duration-500 group-hover:scale-[1.04]">
                  <MockupPreview product={g.product} art={g.art} color={g.color} view={g.view} area={g.area} scale={g.scale} label={g.title} />
                </div>
                <figcaption className="mt-2 flex items-center justify-between px-1 text-sm font-semibold text-ink">
                  {g.title}
                  <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs text-ink-soft">exemplo</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="mx-auto max-w-[1400px] px-4 pt-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="rounded-[2.5rem] bg-coral px-6 py-14 text-center text-white md:py-20">
            <h2 className="mx-auto max-w-3xl font-display text-4xl font-semibold leading-tight md:text-6xl">Pronto para ver sua arte ganhar forma?</h2>
            <Link to="/produtos" className="mt-8 inline-block rounded-full bg-ink px-9 py-4 text-lg font-bold text-paper transition hover:-translate-y-1">
              Começar a personalizar
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  )
}
