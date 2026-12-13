import { describe, expect, it } from 'vitest'
import { dayTotals, defaultCookPortions, goalProgress, mealMyNutrients, slotsFor, suggestRecipes } from '../../src/core/plan'
import type { Category, DayOverride, FoodIndex, PlannedMeal, Recipe, Settings, Slot } from '../../src/core/types'
import { food } from './fixtures'

// 100 g protein og 400 kcal per 100 g: 1 g av matvaren = 1 g protein
const pure = food({ id: 'p', protein: 100, kcal: 400 })
const foods: FoodIndex = new Map([[pure.id, pure]])

function recipe(id: string, proteinPerServing: number, category: Category = 'middag', servings = 1): Recipe {
  return {
    id, title: id, category, mainProtein: 'blandet', minutes: 10, servings, tags: [],
    ingredients: [{ foodId: 'p', qty: proteinPerServing * servings, unit: 'g' }],
    steps: ['a', 'b'], source: 'bibliotek',
  }
}

const slot = (over: Partial<Slot> = {}): Slot => ({ id: 'middag', name: 'Middag', category: 'middag', myPortion: 1, forHousehold: true, ...over })

const settings: Settings = { proteinGoal: 150, kcalGoal: null, householdSize: 2, slots: [slot()], pantry: [] }

function meal(id: string, recipeId: string, myPortion = 1, date = '2026-12-14'): PlannedMeal {
  return { id, date, slotId: 'middag', recipeId, cookPortions: 2, myPortion }
}

describe('plan', () => {
  it('regner standard porsjoner å lage', () => {
    expect(defaultCookPortions(slot({ myPortion: 1.5, forHousehold: true }), 3)).toBe(3.5)
    expect(defaultCookPortions(slot({ myPortion: 1.5, forHousehold: false }), 3)).toBe(1.5)
  })

  it('bruker overstyringen for dagen når den finnes', () => {
    const special: Slot[] = [slot({ id: 'brunsj', name: 'Brunsj', category: 'frokost' })]
    const overrides: DayOverride[] = [{ date: '2026-12-15', slots: special }]
    expect(slotsFor('2026-12-15', settings, overrides)).toEqual(special)
    expect(slotsFor('2026-12-14', settings, overrides)).toEqual(settings.slots)
  })

  it('min andel av et måltid er per porsjon ganger min porsjon', () => {
    const n = mealMyNutrients(meal('m', 'r', 1.5), recipe('r', 40, 'middag', 4), foods)
    expect(n.protein).toBeCloseTo(60, 3)
  })

  it('summerer dagen og melder fra om oppskrifter som mangler', () => {
    const recipes = new Map([['r1', recipe('r1', 40)]])
    const meals = [meal('a', 'r1', 1), meal('b', 'borte', 1), meal('c', 'r1', 1, '2026-12-15')]
    const { nutrients, missingRecipeIds } = dayTotals('2026-12-14', meals, recipes, foods)
    expect(missingRecipeIds).toEqual(['borte'])
    expect(nutrients.protein).toBeCloseTo(40, 3)
  })

  it('viser fremgang mot proteinmålet', () => {
    const p = goalProgress({ kcal: 1800, protein: 120, fat: 0, carbs: 0, fiber: 0 }, settings)
    expect(p.protein).toBe(120)
    expect(p.proteinGoal).toBe(150)
    expect(p.ratio).toBeCloseTo(0.8)
    expect(p.gap).toBe(30)
    expect(p.kcal).toBe(1800)
    expect(p.kcalGoal).toBeNull()
  })

  it('gap blir aldri negativt', () => {
    expect(goalProgress({ kcal: 0, protein: 170, fat: 0, carbs: 0, fiber: 0 }, settings).gap).toBe(0)
  })

  it('foreslår oppskriftene som fyller gapet best', () => {
    const recipes = [recipe('r20', 20), recipe('r38', 38), recipe('r45', 45), recipe('r60', 60), recipe('frokost', 40, 'frokost')]
    const ids = suggestRecipes({ gapProtein: 40, slot: slot(), myPortion: 1, recipes, foods }).map((r) => r.id)
    expect(ids).toEqual(['r38', 'r45', 'r60', 'r20'])
    const without = suggestRecipes({ gapProtein: 40, slot: slot(), myPortion: 1, recipes, foods, excludeIds: ['r38'] }).map((r) => r.id)
    expect(without).toEqual(['r45', 'r60', 'r20'])
  })

  it('tar hensyn til min porsjon og limit', () => {
    const recipes = [recipe('r20', 20), recipe('r38', 38), recipe('r45', 45), recipe('r60', 60)]
    const ids = suggestRecipes({ gapProtein: 40, slot: slot(), myPortion: 2, recipes, foods, limit: 2 }).map((r) => r.id)
    expect(ids).toEqual(['r20', 'r38'])
  })

  it('uten gap gir den de mest proteinrike først', () => {
    const recipes = [recipe('r20', 20), recipe('r60', 60), recipe('r38', 38)]
    expect(suggestRecipes({ gapProtein: 0, slot: slot(), myPortion: 1, recipes, foods }).map((r) => r.id)).toEqual(['r60', 'r38', 'r20'])
  })
})
