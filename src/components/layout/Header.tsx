import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Logo from './Logo'

const links = [
  { to: '/', label: 'Início', end: true },
  { to: '/produtos', label: 'Produtos' },
  { to: '/#como-funciona', label: 'Como funciona' },
  { to: '/#galeria', label: 'Galeria' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const item = 'rounded-full px-4 py-2 text-sm font-semibold text-ink-soft transition hover:bg-ink/5 hover:text-ink'

  return (
    <header className={`sticky top-0 z-40 transition-all ${scrolled || open ? 'bg-paper shadow-[0_1px_0_var(--color-line)]' : 'bg-transparent'}`}>
      <div className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
          {links.map((l) =>
            l.to.includes('#') ? (
              <Link key={l.to} to={l.to} className={item}>
                {l.label}
              </Link>
            ) : (
              <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `${item} ${isActive ? '!bg-ink/5 !text-ink' : ''}`}>
                {l.label}
              </NavLink>
            ),
          )}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/produtos" className="hidden whitespace-nowrap rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-paper transition hover:-translate-y-0.5 hover:bg-coral lg:inline-block">
            Personalizar agora
          </Link>
          <button
            className="grid size-11 place-items-center rounded-full border border-line bg-white md:hidden"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav className="animate-rise border-t border-line px-4 pb-5 pt-3 md:hidden" aria-label="Menu móvel">
          <ul className="flex flex-col gap-1">
            {links.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="block rounded-2xl px-4 py-3 text-lg font-semibold text-ink hover:bg-ink/5">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/produtos" className="mt-2 block rounded-full bg-coral px-4 py-3 text-center font-bold text-white">
                Personalizar agora
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}
