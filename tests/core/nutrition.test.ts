import { describe, expect, it } from 'vitest'
import { recipeNutrition, scaleNutrients } from '../../src/core/nutrition'
import type { FoodIndex, Recipe } from '../../src/core/types'
import { egg, oil } from './fixtures'

const foods: FoodIndex = new Map([egg, oil].map((f) => [f.id, f]))

const recipe: Recipe = {
  id: 'own-test',
  title: 'Eggerøre',
  category: 'frokost',
  mainProtein: 'egg',
  minutes: 10,
  servings: 2,
  tags: [],
  steps: ['Pisk', 'Stek'],
  source: 'egen',
  ingredients: [
    { foodId: '02.001', qty: 4, unit: 'stk' },
    { foodId: '08.019', qty: 1, unit: 'ss' },
    { foodId: '99.999', qty: 1, unit: 'stk' },
  ],
}

describe('recipeNutrition', () => {
  const result = recipeNutrition(recipe, foods)

  it('summerer protein og kcal fra ingrediensene', () => {
    expect(result.total.protein).toBeCloseTo(25.168)
    expect(result.total.kcal).toBeCloseTo(377.664)
  })
  it('deler på antall porsjoner', () => {
    expect(result.perServing.protein).toBeCloseTo(12.584)
  })
  it('rapporterer ingredienser som ikke kan regnes ut', () => {
    expect(result.unresolved).toHaveLength(1)
    expect(result.unresolved[0].foodId).toBe('99.999')
  })
})

describe('scaleNutrients', () => {
  it('skalerer alle feltene', () => {
    expect(scaleNutrients({ kcal: 100, protein: 10, fat: 4, carbs: 2, fiber: 1 }, 1.5)).toEqual({
      kcal: 150, protein: 15, fat: 6, carbs: 3, fiber: 1.5,
    })
  })
})
