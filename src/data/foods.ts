import type { Food, FoodIndex } from '../core/types'
import allFoods from './foods.json'

const list = allFoods as Food[]

export const foods: FoodIndex = new Map(list.map((f) => [f.id, f]))

const collator = new Intl.Collator('nb')

export const cookingFoods: Food[] = list.filter((f) => f.cooking).sort((a, b) => collator.compare(a.name, b.name))

export function normalize(s: string): string {
  return s.toLocaleLowerCase('nb').trim()
}

function rank(name: string, q: string): number {
  const n = normalize(name)
  if (n.startsWith(q)) return 0
  if (n.split(/[\s,\-()/]+/).some((w) => w.startsWith(q))) return 1
  if (n.includes(q)) return 2
  return -1
}

export function searchIn(index: Food[], query: string, opts: { cookingOnly?: boolean; limit?: number } = {}): Food[] {
  const q = normalize(query)
  if (!q) return []
  const hits: { food: Food; rank: number }[] = []
  for (const food of index) {
    if (opts.cookingOnly && !food.cooking) continue
    const r = rank(food.name, q)
    if (r >= 0) hits.push({ food, rank: r })
  }
  hits.sort(
    (a, b) =>
      a.rank - b.rank ||
      Number(b.food.cooking) - Number(a.food.cooking) ||
      collator.compare(a.food.name, b.food.name),
  )
  return hits.slice(0, opts.limit ?? 20).map((h) => h.food)
}

export function searchFoods(query: string, opts?: { cookingOnly?: boolean; limit?: number }): Food[] {
  return searchIn(list, query, opts)
}
