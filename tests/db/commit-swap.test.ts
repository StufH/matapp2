import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Recipe } from '../../src/core/types'
import { db } from '../../src/db/db'
import { addMeal } from '../../src/db/plan-repo'
import { commitSwap, getRecipe } from '../../src/db/recipes-repo'

const lib: Recipe = {
  id: 'lib-test', title: 'Test', category: 'middag', mainProtein: 'kylling', minutes: 10, servings: 2, tags: [],
  ingredients: [{ foodId: '03.205', qty: 400, unit: 'g' }, { foodId: '05.212', qty: 1.5, unit: 'dl' }],
  steps: ['a', 'b'], source: 'bibliotek',
}

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
})

describe('commitSwap', () => {
  it('lagrer en egen versjon og lar det planlagte måltidet peke på den', async () => {
    const meal = await addMeal('2026-12-15', 'middag', lib.id)
    const own = await commitSwap({ recipe: lib, index: 1, toFoodId: '06.663', grams: 120, mealId: meal.id })
    expect(own.id.startsWith('own-')).toBe(true)
    expect(await getRecipe(own.id)).toEqual(own)
    expect((await db.plannedMeals.get(meal.id))?.recipeId).toBe(own.id)
  })

  it('uten måltid endres ingen plan', async () => {
    const meal = await addMeal('2026-12-15', 'middag', lib.id)
    await commitSwap({ recipe: lib, index: 0, toFoodId: '03.204', grams: 400 })
    expect((await db.plannedMeals.get(meal.id))?.recipeId).toBe(lib.id)
  })
})
