// Skriver data/cooking-list.txt: matvarene oppskriftene kan bruke, med enhetene som kan regnes om.
import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { gramsFor } from '../src/core/units'
import type { Food, Unit } from '../src/core/types'

const WITH_GRAMS: Unit[] = ['dl', 'ss', 'ts', 'stk', 'fedd', 'skive', 'neve', 'boks', 'beger', 'pakke']
const ORDER: Unit[] = ['g', 'kg', 'dl', 'ml', 'l', 'ss', 'ts', 'stk', 'fedd', 'skive', 'neve', 'boks', 'beger', 'pakke']

function isSpice(food: Food): boolean {
  return /^(16|10\.7)(\.|$)/.test(food.groupId)
}

export function cookingListLine(food: Food): string {
  const units: string[] = []
  for (const unit of ORDER) {
    const grams = gramsFor(food, 1, unit)
    if (grams == null) continue
    units.push(WITH_GRAMS.includes(unit) ? `${unit} (${Math.round(grams)} g)` : unit)
  }
  if (isSpice(food)) units.push('klype')
  return `${food.id} | ${food.name} | ${Math.round(food.protein)} g protein/100 g | ${units.join(', ')}`
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { cookingFoods } = await import('../src/data/foods')
  const header = '# Matvarer oppskriftene kan bruke. Format: id | navn | protein per 100 g | enheter (gram per enhet)\n'
  writeFileSync(new URL('../data/cooking-list.txt', import.meta.url), header + cookingFoods.map(cookingListLine).join('\n') + '\n')
  console.log(`Skrev ${cookingFoods.length} linjer til data/cooking-list.txt`)
}
