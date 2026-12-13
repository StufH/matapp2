import type { ReactNode } from 'react'
import { toHash, type RouteName } from './router'

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const TABS: { name: RouteName; label: string; icon: ReactNode }[] = [
  {
    name: 'uke',
    label: 'Uke',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M3 10h18M8 3v4M16 3v4" />
      </svg>
    ),
  },
  {
    name: 'bibliotek',
    label: 'Bibliotek',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
        <path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" />
      </svg>
    ),
  },
  {
    name: 'handleliste',
    label: 'Handleliste',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
        <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
    ),
  },
  {
    name: 'innstillinger',
    label: 'Innstillinger',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
        <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="10" cy="17" r="2" />
      </svg>
    ),
  },
]

export function TabBar({ current }: { current: RouteName }) {
  const active = current === 'oppskrift' ? 'bibliotek' : current
  return (
    <nav className="tabbar" aria-label="Hovedmeny">
      {TABS.map((t) => (
        <a key={t.name} href={toHash({ name: t.name })} aria-current={active === t.name ? 'page' : undefined}>
          {t.icon}
          <span>{t.label}</span>
        </a>
      ))}
    </nav>
  )
}
