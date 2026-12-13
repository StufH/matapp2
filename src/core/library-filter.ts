import { recipeNutrition } from './nutrition'
import { normalize } from './text'
import type { Category, FoodIndex, MainProtein, Recipe } from './types'

export interface RecipeFilter {
  query?: string
  category?: Category
  mainProtein?: MainProtein
  maxMinutes?: number
  minProtein?: number
}

export function filterRecipes(recipes: Recipe[], f: RecipeFilter, foods: FoodIndex): Recipe[] {
  const q = normalize(f.query ?? '')
  const titleHits: Recipe[] = []
  const ingredientHits: Recipe[] = []
  for (const r of recipes) {
    if (f.category && r.category !== f.category) continue
    if (f.mainProtein && r.mainProtein !== f.mainProtein) continue
    if (f.maxMinutes != null && r.minutes > f.maxMinutes) continue
    if (f.minProtein != null && recipeNutrition(r, foods).perServing.protein < f.minProtein) continue
    if (!q || normalize(r.title).includes(q)) titleHits.push(r)
    else if (r.ingredients.some((i) => normalize(foods.get(i.foodId)?.name ?? '').includes(q))) ingredientHits.push(r)
  }
  return [...titleHits, ...ingredientHits]
}
