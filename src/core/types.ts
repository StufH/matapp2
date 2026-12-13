export type Category = 'frokost' | 'lunsj' | 'middag' | 'snacks'

export type MainProtein =
  | 'kylling' | 'kalkun' | 'storfe' | 'svin' | 'lam' | 'laks' | 'hvitfisk'
  | 'skalldyr' | 'egg' | 'meieri' | 'belgvekster' | 'tofu' | 'blandet'

export type Unit =
  | 'g' | 'kg' | 'ml' | 'dl' | 'l' | 'ss' | 'ts' | 'klype'
  | 'stk' | 'fedd' | 'skive' | 'neve' | 'boks' | 'beger' | 'pakke'

export type PortionKey =
  | 'dl' | 'spiseskje' | 'teskje' | 'stk' | 'stk_middels'
  | 'fedd' | 'skive' | 'neve' | 'boks' | 'beger' | 'pakke'

/** Næringsverdier per 100 g spiselig vare. */
export interface Food {
  id: string
  name: string
  groupId: string
  kcal: number
  protein: number
  fat: number
  carbs: number
  fiber: number
  ediblePercent: number
  portions: Partial<Record<PortionKey, number>>
  source: 'mvt' | 'egen'
  cooking: boolean
  pantry: boolean
  section?: string
}

export type FoodIndex = Map<string, Food>

export interface Ingredient {
  foodId: string
  qty: number
  unit: Unit
  note?: string
}

export interface Recipe {
  id: string
  title: string
  category: Category
  mainProtein: MainProtein
  minutes: number
  servings: number
  tags: string[]
  ingredients: Ingredient[]
  steps: string[]
  source: 'bibliotek' | 'egen'
  baseRecipeId?: string
}

export interface Nutrients {
  kcal: number
  protein: number
  fat: number
  carbs: number
  fiber: number
}

export interface Slot {
  id: string
  name: string
  category: Category
  myPortion: number
  forHousehold: boolean
}

export interface Settings {
  proteinGoal: number
  kcalGoal: number | null
  householdSize: number
  slots: Slot[]
  pantry: string[]
}

export interface PlannedMeal {
  id: string
  date: string
  slotId: string
  recipeId: string
  cookPortions: number
  myPortion: number
}

export interface DayOverride {
  date: string
  slots: Slot[]
}

export interface ShoppingCheck {
  weekStart: string
  foodId: string
  checked: boolean
}
