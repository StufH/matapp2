import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../../src/db/db'
import { allRecipes, deleteOwnRecipe, getRecipe, saveOwnRecipe } from '../../src/db/recipes-repo'
import { libraryRecipes } from '../../src/data/library'
import type { PlannedMeal, Recipe } from '../../src/core/types'

const own: Recipe = {
  id: 'own-1234',
  title: 'Min kylling',
  category: 'middag',
  mainProtein: 'kylling',
  minutes: 20,
  servings: 2,
  tags: [],
  ingredients: [
    { foodId: '03.205', qty: 400, unit: 'g' },
    { foodId: '05.212', qty: 1.5, unit: 'dl' },
  ],
  steps: ['Stek kyllingen.', 'Kok risen.'],
  source: 'egen',
  baseRecipeId: 'lib-noe',
}

function meal(id: string, recipeId: string): PlannedMeal {
  return { id, date: '2026-12-14', slotId: 'middag', recipeId, cookPortions: 2, myPortion: 1 }
}

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
})

describe('recipes-repo', () => {
  it('finner en bibliotekoppskrift (eller en egen når biblioteket er tomt)', async () => {
    const first = libraryRecipes[0]
    if (first) {
      expect(await getRecipe(first.id)).toEqual(first)
    } else {
      await saveOwnRecipe(own)
      expect(await getRecipe(own.id)).toEqual(own)
    }
  })

  it('lagrer og henter en egen versjon', async () => {
    await saveOwnRecipe(own)
    expect(await getRecipe('own-1234')).toEqual(own)
    const all = await allRecipes()
    expect(all.length).toBe(libraryRecipes.length + 1)
    expect(all.some((r) => r.id === 'own-1234')).toBe(true)
  })

  it('gir undefined for en ukjent id', async () => {
    expect(await getRecipe('own-finnes-ikke')).toBeUndefined()
  })

  it('nekter å lagre noe som ikke er en egen versjon', async () => {
    await expect(saveOwnRecipe({ ...own, id: 'lib-x' })).rejects.toThrow()
    await expect(saveOwnRecipe({ ...own, source: 'bibliotek' })).rejects.toThrow()
  })

  it('sletter en egen versjon og måltidene som peker på den', async () => {
    await saveOwnRecipe(own)
    await db.plannedMeals.bulkAdd([meal('m1', own.id), meal('m2', own.id), meal('m3', 'lib-annen')])
    expect(await deleteOwnRecipe(own.id)).toEqual({ removedMeals: 2 })
    expect(await getRecipe(own.id)).toBeUndefined()
    expect((await db.plannedMeals.toArray()).map((m) => m.id)).toEqual(['m3'])
  })
})
