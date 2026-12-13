import { PIECES, formatAmount } from './format'
import { SECTIONS, sectionFor, type StoreSection } from './store-sections'
import type { FoodIndex, PlannedMeal, Recipe, Unit } from './types'
import { gramsFor } from './units'

export interface ShoppingItem {
  foodId: string
  name: string
  grams: number
  display: string
}

export interface ShoppingList {
  sections: { section: StoreSection; items: ShoppingItem[] }[]
  pantryItems: ShoppingItem[]
  missingRecipeIds: string[]
}

const collator = new Intl.Collator('nb')

/** I butikken kjøper man hele stykker. Toleransen fjerner flyttallsstøy (5,000000000000001 er 5). */
const wholeUp = (qty: number) => Math.ceil(qty - 1e-9)

export function buildShoppingList(
  meals: PlannedMeal[],
  recipesById: Map<string, Recipe>,
  foods: FoodIndex,
  pantry: string[],
): ShoppingList {
  const totals = new Map<string, { grams: number; units: Map<Unit, number> }>()
  const missingRecipeIds: string[] = []

  for (const meal of meals) {
    const recipe = recipesById.get(meal.recipeId)
    if (!recipe) {
      if (!missingRecipeIds.includes(meal.recipeId)) missingRecipeIds.push(meal.recipeId)
      continue
    }
    const factor = meal.cookPortions / (recipe.servings > 0 ? recipe.servings : 1)
    for (const ing of recipe.ingredients) {
      const food = foods.get(ing.foodId)
      if (!food) continue
      const qty = ing.qty * factor
      const t = totals.get(food.id) ?? { grams: 0, units: new Map<Unit, number>() }
      t.grams += gramsFor(food, qty, ing.unit) ?? 0
      t.units.set(ing.unit, (t.units.get(ing.unit) ?? 0) + qty)
      totals.set(food.id, t)
    }
  }

  const pantrySet = new Set(pantry)
  const bySection = new Map<StoreSection, ShoppingItem[]>()
  const pantryItems: ShoppingItem[] = []
  for (const [foodId, t] of totals) {
    const food = foods.get(foodId)!
    const [only] = t.units.size === 1 ? [...t.units] : []
    const display = only
      ? formatAmount(PIECES.has(only[0]) ? wholeUp(only[1]) : only[1], only[0])
      : formatAmount(t.grams, 'g')
    const item: ShoppingItem = { foodId, name: food.name, grams: t.grams, display }
    if (pantrySet.has(foodId)) {
      pantryItems.push(item)
      continue
    }
    const section = sectionFor(food)
    bySection.set(section, [...(bySection.get(section) ?? []), item])
  }

  const byName = (a: ShoppingItem, b: ShoppingItem) => collator.compare(a.name, b.name)
  return {
    sections: SECTIONS.filter((s) => bySection.has(s)).map((section) => ({ section, items: bySection.get(section)!.sort(byName) })),
    pantryItems: pantryItems.sort(byName),
    missingRecipeIds,
  }
}

export function shoppingListText(list: ShoppingList, checked: Set<string>): string {
  return list.sections
    .map((s) => ({ section: s.section, items: s.items.filter((i) => !checked.has(i.foodId)) }))
    .filter((s) => s.items.length > 0)
    .map((s) => [s.section, ...s.items.map((i) => `- ${i.display} ${i.name}`)].join('\n'))
    .join('\n\n')
}
