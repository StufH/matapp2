import { formatNumber } from './numbers'
import type { Ingredient, Unit } from './types'

const roundTo = (n: number, step: number) => Math.round(n / step) * step

export const PIECES: ReadonlySet<Unit> = new Set(['stk', 'fedd', 'skive', 'neve', 'boks', 'beger', 'pakke'])

/** Viser en mengde slik man vil lese den på kjøkkenet. Avrundingen er bare for visning. */
export function formatAmount(qty: number, unit: Unit): string {
  if (unit === 'g') {
    const g = qty < 10 ? roundTo(qty, 0.5) : qty <= 100 ? roundTo(qty, 5) : roundTo(qty, 10)
    if (qty >= 1000 || g >= 1000) return `${formatNumber(qty / 1000, 1)} kg`
    return `${formatNumber(g, 1)} g`
  }
  if (unit === 'kg' || unit === 'dl' || unit === 'l') return `${formatNumber(qty, 1)} ${unit}`
  if (unit === 'ml') return `${formatNumber(roundTo(qty, 5), 0)} ml`
  if (unit === 'klype') return `${Math.max(1, Math.round(qty))} klype`
  if (unit === 'ss' || unit === 'ts' || PIECES.has(unit)) return `${formatNumber(Math.max(0.5, roundTo(qty, 0.5)), 1)} ${unit}`
  return `${formatNumber(qty, 1)} ${unit}`
}

export function scaleIngredient(ing: Ingredient, factor: number): Ingredient {
  return { ...ing, qty: ing.qty * factor }
}
