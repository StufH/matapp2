import { ZERO, addNutrients, recipeNutrition, scaleNutrients } from './nutrition'
import type { DayOverride, FoodIndex, Nutrients, PlannedMeal, Recipe, Settings, Slot } from './types'

export function slotsFor(date: string, settings: Settings, overrides: DayOverride[]): Slot[] {
  return overrides.find((o) => o.date === date)?.slots ?? settings.slots
}

export function defaultCookPortions(slot: Slot, householdSize: number): number {
  return slot.myPortion + (slot.forHousehold ? householdSize - 1 : 0)
}

export function mealMyNutrients(meal: PlannedMeal, recipe: Recipe, foods: FoodIndex): Nutrients {
  return scaleNutrients(recipeNutrition(recipe, foods).perServing, meal.myPortion)
}

export function dayTotals(
  date: string,
  meals: PlannedMeal[],
  recipesById: Map<string, Recipe>,
  foods: FoodIndex,
): { nutrients: Nutrients; missingRecipeIds: string[] } {
  let nutrients = ZERO
  const missingRecipeIds: string[] = []
  for (const meal of meals) {
    if (meal.date !== date) continue
    const recipe = recipesById.get(meal.recipeId)
    if (!recipe) missingRecipeIds.push(meal.recipeId)
    else nutrients = addNutrients(nutrients, mealMyNutrients(meal, recipe, foods))
  }
  return { nutrients, missingRecipeIds }
}

export function goalProgress(
  total: Nutrients,
  settings: Settings,
): { protein: number; proteinGoal: number; ratio: number; gap: number; kcal: number; kcalGoal: number | null } {
  const goal = settings.proteinGoal
  return {
    protein: total.protein,
    proteinGoal: goal,
    ratio: goal > 0 ? total.protein / goal : 0,
    gap: Math.max(0, goal - total.protein),
    kcal: total.kcal,
    kcalGoal: settings.kcalGoal,
  }
}

export function suggestRecipes(args: {
  gapProtein: number
  slot: Slot
  myPortion: number
  recipes: Recipe[]
  foods: FoodIndex
  excludeIds?: string[]
  limit?: number
}): Recipe[] {
  const { gapProtein, slot, myPortion, recipes, foods, excludeIds = [], limit = 5 } = args
  const excluded = new Set(excludeIds)
  const scored = recipes
    .filter((r) => r.category === slot.category && !excluded.has(r.id))
    .map((r) => ({ r, myP: recipeNutrition(r, foods).perServing.protein * myPortion }))
  if (gapProtein > 0) {
    scored.sort((a, b) => Math.abs(a.myP - gapProtein) - Math.abs(b.myP - gapProtein) || b.myP - a.myP)
  } else {
    scored.sort((a, b) => b.myP - a.myP)
  }
  return scored.slice(0, limit).map((s) => s.r)
}
