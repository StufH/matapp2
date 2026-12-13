import { ZERO, addNutrients, ingredientNutrients, scaleNutrients } from './nutrition'
import type { Food, FoodIndex, Ingredient, Nutrients, Recipe } from './types'

export interface SwapRule {
  from: string
  to: string[]
}

/** Kuraterte bytter først (i rekkefølge), så matvarer i samme gruppe etter protein. Bare kokelisten. */
export function swapCandidates(foodId: string, foods: FoodIndex, rules: SwapRule[], limit = 8): Food[] {
  const self = foods.get(foodId)
  const out: Food[] = []
  const seen = new Set([foodId])
  const push = (f: Food | undefined) => {
    if (!f || !f.cooking || seen.has(f.id)) return
    seen.add(f.id)
    out.push(f)
  }
  for (const id of rules.find((r) => r.from === foodId)?.to ?? []) push(foods.get(id))
  if (self) {
    const group = [...foods.values()].filter((f) => f.groupId === self.groupId).sort((a, b) => b.protein - a.protein)
    for (const f of group) push(f)
  }
  return out.slice(0, limit)
}

function newOwnId(): string {
  return `own-${crypto.randomUUID()}`
}

/** Bytter ingrediens nr. `index`. En bibliotekoppskrift blir en ny egen versjon; originalen endres aldri. */
export function applySwap(recipe: Recipe, index: number, toFoodId: string, grams: number): Recipe {
  const ingredients: Ingredient[] = recipe.ingredients.map((ing, i) => (i === index ? { foodId: toFoodId, qty: grams, unit: 'g' } : { ...ing }))
  if (recipe.source === 'egen') return { ...recipe, tags: [...recipe.tags], steps: [...recipe.steps], ingredients }
  return {
    ...recipe,
    id: newOwnId(),
    title: `${recipe.title} (min versjon)`,
    source: 'egen',
    baseRecipeId: recipe.id,
    tags: [...recipe.tags],
    steps: [...recipe.steps],
    ingredients,
  }
}

/** Endringen i næring for min porsjon hvis byttet gjøres. */
export function swapDelta(
  recipe: Recipe,
  index: number,
  toFoodId: string,
  grams: number,
  myPortion: number,
  foods: FoodIndex,
): Nutrients {
  const old = recipe.ingredients[index]
  const oldFood = old ? foods.get(old.foodId) : undefined
  const newFood = foods.get(toFoodId)
  const before = (oldFood && old && ingredientNutrients(oldFood, old)) || ZERO
  const after = (newFood && ingredientNutrients(newFood, { foodId: toFoodId, qty: grams, unit: 'g' })) || ZERO
  const servings = recipe.servings > 0 ? recipe.servings : 1
  return scaleNutrients(addNutrients(after, scaleNutrients(before, -1)), myPortion / servings)
}
