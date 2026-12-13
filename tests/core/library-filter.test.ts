import { describe, expect, it } from 'vitest'
import { filterRecipes } from '../../src/core/library-filter'
import type { Category, FoodIndex, MainProtein, Recipe } from '../../src/core/types'
import { food } from './fixtures'

const salmon = food({ id: 'laks', name: 'Laksefilet', protein: 20, kcal: 200 })
const rice = food({ id: 'ris', name: 'Ris', protein: 7, kcal: 350 })
const chicken = food({ id: 'kyl', name: 'Kyllingfilet', protein: 23, kcal: 110 })
const foods: FoodIndex = new Map([salmon, rice, chicken].map((f) => [f.id, f]))

function recipe(id: string, title: string, foodId: string, grams: number, category: Category = 'middag', mainProtein: MainProtein = 'blandet', minutes = 20): Recipe {
  return {
    id, title, category, mainProtein, minutes, servings: 1, tags: [],
    ingredients: [{ foodId, qty: grams, unit: 'g' }, { foodId: 'ris', qty: 50, unit: 'g' }],
    steps: ['a', 'b'], source: 'bibliotek',
  }
}

const bowl = recipe('bowl', 'Pokébowl', 'laks', 150, 'lunsj', 'laks')
const ovnslaks = recipe('ovn', 'Ovnsbakt laks', 'laks', 200, 'middag', 'laks', 40)
const kylling = recipe('kyl', 'Kylling med ris', 'kyl', 200, 'middag', 'kylling', 15)
const all = [bowl, kylling, ovnslaks]

describe('filterRecipes', () => {
  it('finner treff i tittel og ingredienser, med tittel-treff først', () => {
    expect(filterRecipes(all, { query: 'laks' }, foods).map((r) => r.id)).toEqual(['ovn', 'bowl'])
  })

  it('søket tåler store bokstaver og mellomrom', () => {
    expect(filterRecipes(all, { query: '  KYLLING ' }, foods).map((r) => r.id)).toEqual(['kyl'])
  })

  it('filtrerer på kategori, hovedprotein og tid', () => {
    expect(filterRecipes(all, { category: 'middag' }, foods).map((r) => r.id)).toEqual(['kyl', 'ovn'])
    expect(filterRecipes(all, { mainProtein: 'laks' }, foods).map((r) => r.id)).toEqual(['bowl', 'ovn'])
    expect(filterRecipes(all, { maxMinutes: 30 }, foods).map((r) => r.id)).toEqual(['bowl', 'kyl'])
  })

  it('filtrerer på protein per porsjon', () => {
    // bowl: 30 + 3,5 = 33,5 g, kyl: 46 + 3,5, ovn: 40 + 3,5
    expect(filterRecipes(all, { minProtein: 40 }, foods).map((r) => r.id)).toEqual(['kyl', 'ovn'])
    expect(filterRecipes(all, { minProtein: 45 }, foods).map((r) => r.id)).toEqual(['kyl'])
  })

  it('uten filter kommer alle tilbake i samme rekkefølge', () => {
    expect(filterRecipes(all, {}, foods)).toEqual(all)
  })
})
