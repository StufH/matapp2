import type { Category, MainProtein, Unit } from './types'

export const CATEGORIES: readonly Category[] = ['frokost', 'lunsj', 'middag', 'snacks']

export const MAIN_PROTEINS: readonly MainProtein[] = [
  'kylling', 'kalkun', 'storfe', 'svin', 'lam', 'laks', 'hvitfisk', 'skalldyr', 'egg', 'meieri', 'belgvekster', 'tofu', 'blandet',
]

export const UNITS: readonly Unit[] = [
  'g', 'kg', 'ml', 'dl', 'l', 'ss', 'ts', 'klype', 'stk', 'fedd', 'skive', 'neve', 'boks', 'beger', 'pakke',
]

export const CATEGORY_RULES: Record<Category, { minProtein: number; kcal: [number, number] }> = {
  frokost: { minProtein: 20, kcal: [200, 900] },
  lunsj: { minProtein: 25, kcal: [250, 1000] },
  middag: { minProtein: 30, kcal: [300, 1200] },
  snacks: { minProtein: 10, kcal: [80, 600] },
}

export const CATEGORY_LABEL: Record<Category, string> = {
  frokost: 'Frokost',
  lunsj: 'Lunsj',
  middag: 'Middag',
  snacks: 'Snacks og dessert',
}

export const MAIN_PROTEIN_LABEL: Record<MainProtein, string> = {
  kylling: 'Kylling',
  kalkun: 'Kalkun',
  storfe: 'Storfe',
  svin: 'Svin',
  lam: 'Lam',
  laks: 'Laks og ørret',
  hvitfisk: 'Hvit fisk',
  skalldyr: 'Skalldyr',
  egg: 'Egg',
  meieri: 'Meieri',
  belgvekster: 'Bønner og linser',
  tofu: 'Tofu',
  blandet: 'Blandet',
}
