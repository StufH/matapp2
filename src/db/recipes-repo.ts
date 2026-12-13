import { applySwap } from '../core/swaps'
import { libraryById, libraryRecipes } from '../data/library'
import type { Recipe } from '../core/types'
import { db } from './db'

export async function getRecipe(id: string): Promise<Recipe | undefined> {
  return libraryById.get(id) ?? (await db.ownRecipes.get(id))
}

export async function allRecipes(): Promise<Recipe[]> {
  return [...libraryRecipes, ...(await db.ownRecipes.toArray())]
}

export async function saveOwnRecipe(r: Recipe): Promise<void> {
  if (!r.id.startsWith('own-') || r.source !== 'egen') {
    throw new Error(`Bare egne versjoner kan lagres (fikk ${r.id}, ${r.source})`)
  }
  await db.ownRecipes.put(r)
}

export async function deleteOwnRecipe(id: string): Promise<{ removedMeals: number }> {
  return db.transaction('rw', db.ownRecipes, db.plannedMeals, db.photos, async () => {
    const removedMeals = await db.plannedMeals.filter((m) => m.recipeId === id).delete()
    await db.ownRecipes.delete(id)
    await db.photos.delete(id)
    return { removedMeals }
  })
}

/** Lagrer byttet som egen versjon. Med mealId peker det planlagte måltidet etterpå på den nye versjonen. */
export async function commitSwap(args: {
  recipe: Recipe
  index: number
  toFoodId: string
  grams: number
  mealId?: string
}): Promise<Recipe> {
  const next = applySwap(args.recipe, args.index, args.toFoodId, args.grams)
  await db.transaction('rw', db.ownRecipes, db.plannedMeals, db.photos, async () => {
    await saveOwnRecipe(next)
    if (args.mealId) await db.plannedMeals.update(args.mealId, { recipeId: next.id })
    // En ny egen versjon arver bildet fra originalen.
    if (next.id !== args.recipe.id) {
      const photo = await db.photos.get(args.recipe.id)
      if (photo) await db.photos.put({ recipeId: next.id, blob: photo.blob })
    }
  })
  return next
}
