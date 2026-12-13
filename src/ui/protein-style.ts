import type { MainProtein } from '../core/types'

export const PROTEIN_STYLE: Record<MainProtein, { emoji: string; color: string }> = {
  kylling: { emoji: '🍗', color: 'var(--p-kylling)' },
  kalkun: { emoji: '🦃', color: 'var(--p-kalkun)' },
  storfe: { emoji: '🥩', color: 'var(--p-storfe)' },
  svin: { emoji: '🐖', color: 'var(--p-svin)' },
  lam: { emoji: '🐑', color: 'var(--p-lam)' },
  laks: { emoji: '🐟', color: 'var(--p-laks)' },
  hvitfisk: { emoji: '🎣', color: 'var(--p-hvitfisk)' },
  skalldyr: { emoji: '🦐', color: 'var(--p-skalldyr)' },
  egg: { emoji: '🥚', color: 'var(--p-egg)' },
  meieri: { emoji: '🥛', color: 'var(--p-meieri)' },
  belgvekster: { emoji: '🫘', color: 'var(--p-belgvekster)' },
  tofu: { emoji: '🌱', color: 'var(--p-tofu)' },
  blandet: { emoji: '🍽️', color: 'var(--p-blandet)' },
}
