import { gramsFor } from './units'
import type { Food, FoodIndex, Ingredient, Nutrients, Recipe } from './types'

export const ZERO: Nutrients = { kcal: 0, protein: 0, fat: 0, carbs: 0, fiber: 0 }

export function addNutrients(a: Nutrients, b: Nutrients): Nutrients {
  return {
    kcal: a.kcal + b.kcal,
    protein: a.protein + b.protein,
    fat: a.fat + b.fat,
    carbs: a.carbs + b.carbs,
    fiber: a.fiber + b.fiber,
  }
}

export function scaleNutrients(n: Nutrients, factor: number): Nutrients {
  return {
    kcal: n.kcal * factor,
    protein: n.protein * factor,
    fat: n.fat * factor,
    carbs: n.carbs * factor,
    fiber: n.fiber * factor,
  }
}

export function ingredientNutrients(food: Food, ing: Ingredient): Nutrients | null {
  const grams = gramsFor(food, ing.qty, ing.unit)
  if (grams == null) return null
  return scaleNutrients(
    { kcal: food.kcal, protein: food.protein, fat: food.fat, carbs: food.carbs, fiber: food.fiber },
    grams / 100,
  )
}

export function recipeNutrition(
  recipe: Recipe,
  foods: FoodIndex,
): { total: Nutrients; perServing: Nutrients; unresolved: Ingredient[] } {
  let total = ZERO
  const unresolved: Ingredient[] = []
  for (const ing of recipe.ingredients) {
    const food = foods.get(ing.foodId)
    const n = food ? ingredientNutrients(food, ing) : null
    if (n) total = addNutrients(total, n)
    else unresolved.push(ing)
  }
  const servings = recipe.servings > 0 ? recipe.servings : 1
  return { total, perServing: scaleNutrients(total, 1 / servings), unresolved }
}
