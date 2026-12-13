import { useLiveQuery } from 'dexie-react-hooks'
import type { Settings } from '../core/types'
import { getSettings } from '../db/settings'
import { recipeNutrition } from '../core/nutrition'
import type { Nutrients, Recipe } from '../core/types'
import { foods } from '../data/foods'
import { allRecipes, getRecipe } from '../db/recipes-repo'

export function useSettings(): Settings | undefined {
  return useLiveQuery(getSettings, [])
}


/** Bibliotek + egne versjoner, oppdateres når egne versjoner endres. */
export function useAllRecipes(): Recipe[] | undefined {
  return useLiveQuery(allRecipes, [])
}

/** undefined mens den lastes, null hvis oppskriften ikke finnes. */
export function useRecipe(id: string | undefined): Recipe | null | undefined {
  return useLiveQuery(async () => (id ? ((await getRecipe(id)) ?? null) : null), [id])
}

const perServingCache = new WeakMap<Recipe, Nutrients>()

export function perServing(recipe: Recipe): Nutrients {
  let n = perServingCache.get(recipe)
  if (!n) {
    n = recipeNutrition(recipe, foods).perServing
    perServingCache.set(recipe, n)
  }
  return n
}
