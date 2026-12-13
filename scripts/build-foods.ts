// Gjør Matvaretabellen om til src/data/foods.json. Kilde: Matvaretabellen, Mattilsynet (www.matvaretabellen.no)
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import type { Food, PortionKey } from '../src/core/types'

export interface RawMvtFood {
  foodId: string
  foodName: string
  foodGroupId: string
  calories?: { quantity: number | null; unit?: string }
  ediblePart?: { percent: number | null }
  portions?: { id: string; portionName?: string; portionUnit?: string; quantity: number; unit: string }[]
  constituents: { nutrientId: string; quantity: number | null; unit?: string | null }[]
}

export interface CookingEntry {
  id: string
  name?: string
  pantry?: boolean
  section?: string
}

const PORTION_KEYS: readonly PortionKey[] = [
  'dl', 'spiseskje', 'teskje', 'stk', 'stk_middels', 'fedd', 'skive', 'neve', 'boks', 'beger', 'pakke',
]

function constituent(raw: RawMvtFood, id: string): number {
  return raw.constituents.find((c) => c.nutrientId === id)?.quantity ?? 0
}

export function toFood(raw: RawMvtFood, overrides?: CookingEntry): Food {
  const portions: Food['portions'] = {}
  for (const p of raw.portions ?? []) {
    const key = p.id as PortionKey
    if (PORTION_KEYS.includes(key) && p.unit === 'g' && portions[key] == null) portions[key] = p.quantity
  }
  const food: Food = {
    id: raw.foodId,
    name: overrides?.name ?? raw.foodName,
    groupId: raw.foodGroupId,
    kcal: raw.calories?.quantity ?? 0,
    protein: constituent(raw, 'Protein'),
    fat: constituent(raw, 'Fett'),
    carbs: constituent(raw, 'Karbo'),
    fiber: constituent(raw, 'Fiber'),
    ediblePercent: raw.ediblePart?.percent ?? 100,
    portions,
    source: 'mvt',
    cooking: overrides != null,
    pantry: overrides?.pantry ?? false,
  }
  if (overrides?.section) food.section = overrides.section
  return food
}

function readJson<T>(rel: string): T {
  return JSON.parse(readFileSync(new URL(rel, import.meta.url), 'utf8')) as T
}

export function buildFoods(): Food[] {
  const raw = readJson<{ foods: RawMvtFood[] }>('../data/raw/matvaretabellen-foods.json').foods
  const custom = readJson<Food[]>('../data/custom-foods.json')
  const cooking = readJson<CookingEntry[]>('../data/cooking-foods.json')
  const byId = new Map(cooking.map((c) => [c.id, c]))
  const foods = raw.map((r) => toFood(r, byId.get(r.foodId)))
  for (const c of custom) {
    const entry = byId.get(c.id)
    foods.push({ ...c, source: 'egen', cooking: true, pantry: entry?.pantry ?? c.pantry ?? false, ...(entry?.name ? { name: entry.name } : {}) })
  }
  const ids = new Set(foods.map((f) => f.id))
  const missing = cooking.filter((c) => !ids.has(c.id)).map((c) => c.id)
  if (missing.length) throw new Error(`Kokelisten har ukjente id-er: ${missing.join(', ')}`)
  return foods
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const foods = buildFoods()
  const out = new URL('../src/data/foods.json', import.meta.url)
  writeFileSync(out, '[\n' + foods.map((f) => JSON.stringify(f)).join(',\n') + '\n]\n')
  console.log(`Skrev ${foods.length} matvarer (${foods.filter((f) => f.cooking).length} i kokelisten) til src/data/foods.json`)
}
