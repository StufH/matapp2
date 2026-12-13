import type { Food, PortionKey, Unit } from './types'

const SS_PER_DL = 0.15
const TS_PER_SS = 1 / 3
const KLYPE_GRAMS = 0.5

function dlGrams(food: Food): number | null {
  if (food.portions.dl != null) return food.portions.dl
  if (food.portions.spiseskje != null) return food.portions.spiseskje / SS_PER_DL
  return null
}

function ssGrams(food: Food): number | null {
  if (food.portions.spiseskje != null) return food.portions.spiseskje
  const dl = dlGrams(food)
  return dl == null ? null : dl * SS_PER_DL
}

function tsGrams(food: Food): number | null {
  if (food.portions.teskje != null) return food.portions.teskje
  const ss = ssGrams(food)
  return ss == null ? null : ss * TS_PER_SS
}

function times(qty: number, grams: number | null | undefined): number | null {
  return grams == null ? null : qty * grams
}

const COUNT_UNITS: Partial<Record<Unit, PortionKey>> = {
  fedd: 'fedd',
  skive: 'skive',
  neve: 'neve',
  boks: 'boks',
  beger: 'beger',
  pakke: 'pakke',
}

/** Gram spiselig vare for en mengde i en gitt enhet, eller null hvis den ikke kan regnes om. */
export function gramsFor(food: Food, qty: number, unit: Unit): number | null {
  switch (unit) {
    case 'g':
      return qty
    case 'kg':
      return qty * 1000
    case 'dl':
      return times(qty, dlGrams(food))
    case 'ml':
      return times(qty / 100, dlGrams(food))
    case 'l':
      return times(qty * 10, dlGrams(food))
    case 'ss':
      return times(qty, ssGrams(food))
    case 'ts':
      return times(qty, tsGrams(food))
    case 'klype':
      return qty * KLYPE_GRAMS
    case 'stk': {
      const stk = food.portions.stk ?? food.portions.stk_middels
      return stk == null ? null : qty * stk * (food.ediblePercent / 100)
    }
    default: {
      const key = COUNT_UNITS[unit]
      return key ? times(qty, food.portions[key]) : null
    }
  }
}
