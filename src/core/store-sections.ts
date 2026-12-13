import type { Food } from './types'

export const SECTIONS = [
  'Frukt og grønt',
  'Kjøtt og fjørfe',
  'Fisk og skalldyr',
  'Meieri og egg',
  'Vegetar',
  'Brød, korn og pasta',
  'Hermetikk og tørrvarer',
  'Krydder og sauser',
  'Annet',
] as const

export type StoreSection = (typeof SECTIONS)[number]

/** Matvaretabellens gruppe → butikkseksjon. Lengste prefiks vinner. */
export const SECTION_BY_GROUP: Record<string, StoreSection> = {
  '1': 'Meieri og egg',
  '2': 'Meieri og egg',
  '8.1': 'Meieri og egg',
  '3': 'Kjøtt og fjørfe',
  '4': 'Fisk og skalldyr',
  '5': 'Brød, korn og pasta',
  '6': 'Frukt og grønt',
  '13': 'Frukt og grønt',
  '15': 'Frukt og grønt',
  '6.6': 'Hermetikk og tørrvarer',
  '13.3': 'Hermetikk og tørrvarer',
  '7': 'Hermetikk og tørrvarer',
  '8': 'Hermetikk og tørrvarer',
  '12': 'Hermetikk og tørrvarer',
  '14': 'Hermetikk og tørrvarer',
  '8.3': 'Krydder og sauser',
  '10.7': 'Krydder og sauser',
  '16': 'Krydder og sauser',
  '10.6': 'Vegetar',
  '9': 'Annet',
  '10': 'Annet',
}

function isSection(s: string | undefined): s is StoreSection {
  return !!s && (SECTIONS as readonly string[]).includes(s)
}

export function sectionFor(food: Food): StoreSection {
  if (isSection(food.section)) return food.section
  let best: string | null = null
  for (const key of Object.keys(SECTION_BY_GROUP)) {
    const hit = food.groupId === key || food.groupId.startsWith(`${key}.`)
    if (hit && (!best || key.length > best.length)) best = key
  }
  return best ? SECTION_BY_GROUP[best] : 'Annet'
}
