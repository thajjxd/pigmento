import { Link } from 'react-router-dom'
import { BRAND } from '../../data/products'

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5" aria-label={`${BRAND.name} — página inicial`}>
      <svg width="36" height="36" viewBox="0 0 64 64" aria-hidden className="transition-transform duration-500 group-hover:rotate-[-12deg] group-hover:scale-110">
        <rect width="64" height="64" rx="18" fill={light ? '#FBF7F1' : '#1D1B2F'} />
        <path d="M32 12c8 10 14 16 14 24a14 14 0 0 1-28 0c0-8 6-14 14-24z" fill="#FF5C39" />
        <circle cx="26" cy="38" r="5" fill="#FFC53D" />
      </svg>
      <span className={`font-display text-2xl font-semibold tracking-tight ${light ? 'text-paper' : 'text-ink'}`}>
        {BRAND.name}
        <span className="text-coral">.</span>
      </span>
    </Link>
  )
}
