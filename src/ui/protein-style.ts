import type { MainProtein } from '../core/types'

/** Fargen som merker hovedproteinet (en smal stripe i lister, en prikk på oppskriften). */
export const PROTEIN_COLOR: Record<MainProtein, string> = {
  kylling: 'var(--p-kylling)',
  kalkun: 'var(--p-kalkun)',
  storfe: 'var(--p-storfe)',
  svin: 'var(--p-svin)',
  lam: 'var(--p-lam)',
  laks: 'var(--p-laks)',
  hvitfisk: 'var(--p-hvitfisk)',
  skalldyr: 'var(--p-skalldyr)',
  egg: 'var(--p-egg)',
  meieri: 'var(--p-meieri)',
  belgvekster: 'var(--p-belgvekster)',
  tofu: 'var(--p-tofu)',
  blandet: 'var(--p-blandet)',
}
