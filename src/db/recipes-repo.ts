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
  return db.transaction('rw', db.ownRecipes, db.plannedMeals, async () => {
    const removedMeals = await db.plannedMeals.filter((m) => m.recipeId === id).delete()
    await db.ownRecipes.delete(id)
    return { removedMeals }
  })
}
