import { describe, expect, it } from 'vitest'
import { buildShoppingList, shoppingListText } from '../../src/core/shopping'
import { SECTIONS, sectionFor } from '../../src/core/store-sections'
import type { FoodIndex, Ingredient, PlannedMeal, Recipe } from '../../src/core/types'
import { food } from './fixtures'

const onion = food({ id: 'lok', name: 'Løk', groupId: '6.2', ediblePercent: 93, portions: { stk: 160, dl: 55 } })
const milk = food({ id: 'melk', name: 'Lettmelk', groupId: '1.1', portions: { dl: 100 } })
const salt = food({ id: 'salt', name: 'Salt', groupId: '16', pantry: true, portions: { teskje: 6 } })
const chicken = food({ id: 'kyl', name: 'Kyllingfilet', groupId: '3.1' })
const beans = food({ id: 'bonner', name: 'Kikerter', groupId: '6.6' })
const foods: FoodIndex = new Map([onion, milk, salt, chicken, beans].map((f) => [f.id, f]))

function recipe(id: string, ingredients: Ingredient[], servings = 2): Recipe {
  return { id, title: id, category: 'middag', mainProtein: 'blandet', minutes: 10, servings, tags: [], ingredients, steps: ['a', 'b'], source: 'bibliotek' }
}
function meal(id: string, recipeId: string, cookPortions: number): PlannedMeal {
  return { id, date: '2026-12-14', slotId: 'middag', recipeId, cookPortions, myPortion: 1 }
}

describe('sectionFor', () => {
  it('lengste prefiks vinner', () => {
    expect(sectionFor(food({ id: 'a', groupId: '6.6' }))).toBe('Hermetikk og tørrvarer')
    expect(sectionFor(food({ id: 'b', groupId: '6.2' }))).toBe('Frukt og grønt')
    expect(sectionFor(food({ id: 'c', groupId: '10.7' }))).toBe('Krydder og sauser')
    expect(sectionFor(food({ id: 'd', groupId: '10.11' }))).toBe('Annet')
    expect(sectionFor(food({ id: 'e', groupId: '1.4.5' }))).toBe('Meieri og egg')
    expect(sectionFor(food({ id: 'f', groupId: '99' }))).toBe('Annet')
  })

  it('egen seksjon på matvaren går foran gruppen', () => {
    expect(sectionFor(food({ id: 'g', groupId: '6.2', section: 'Krydder og sauser' }))).toBe('Krydder og sauser')
  })
})

describe('buildShoppingList', () => {
  const a = recipe('a', [{ foodId: 'lok', qty: 1, unit: 'stk' }, { foodId: 'kyl', qty: 400, unit: 'g' }])
  const b = recipe('b', [{ foodId: 'lok', qty: 1, unit: 'stk' }, { foodId: 'salt', qty: 1, unit: 'ts' }, { foodId: 'bonner', qty: 200, unit: 'g' }])
  const byId = new Map([a, b].map((r) => [r.id, r]))

  it('skalerer til porsjonene som lages og slår sammen like varer', () => {
    const list = buildShoppingList([meal('1', 'a', 4), meal('2', 'b', 2)], byId, foods, [])
    const fruit = list.sections.find((s) => s.section === 'Frukt og grønt')!
    const lok = fruit.items.find((i) => i.foodId === 'lok')!
    expect(lok.display).toBe('3 stk')
    expect(lok.name).toBe('Løk')
    expect(lok.grams).toBeCloseTo(3 * 160 * 0.93)
    const kyl = list.sections.find((s) => s.section === 'Kjøtt og fjørfe')!.items[0]
    expect(kyl.display).toBe('800 g')
  })

  it('hele stykker rundes opp i handlelisten – man kjøper ikke en halv løk', () => {
    const half = recipe('h', [{ foodId: 'lok', qty: 1, unit: 'stk' }])
    expect(buildShoppingList([meal('1', 'h', 1)], new Map([[half.id, half]]), foods, []).sections[0].items[0].display).toBe('1 stk')
    // 0,5·2/5 + 3·8/5 blir 5,000000000000001 i flyttall – det er fortsatt 5 løk.
    const c = recipe('c', [{ foodId: 'lok', qty: 0.5, unit: 'stk' }], 5)
    const d = recipe('d', [{ foodId: 'lok', qty: 3, unit: 'stk' }], 5)
    const list = buildShoppingList([meal('1', 'c', 2), meal('2', 'd', 8)], new Map([c, d].map((r) => [r.id, r])), foods, [])
    expect(list.sections[0].items[0].display).toBe('5 stk')
  })

  it('blandede enheter vises i gram', () => {
    const r = recipe('m', [{ foodId: 'melk', qty: 1, unit: 'dl' }, { foodId: 'lok', qty: 1, unit: 'stk' }], 1)
    const r2 = recipe('n', [{ foodId: 'melk', qty: 200, unit: 'g' }, { foodId: 'lok', qty: 1, unit: 'stk' }], 1)
    const list = buildShoppingList([meal('1', 'm', 1), meal('2', 'n', 1)], new Map([r, r2].map((x) => [x.id, x])), foods, [])
    const item = list.sections.flatMap((s) => s.items).find((i) => i.foodId === 'melk')!
    expect(item.display).toBe('300 g')
  })

  it('basisvarer havner under «har hjemme»', () => {
    const list = buildShoppingList([meal('2', 'b', 2)], byId, foods, ['salt'])
    expect(list.pantryItems.map((i) => i.foodId)).toEqual(['salt'])
    expect(list.sections.flatMap((s) => s.items).some((i) => i.foodId === 'salt')).toBe(false)
  })

  it('seksjonene følger butikkrekkefølgen og tomme utelates', () => {
    const list = buildShoppingList([meal('1', 'a', 4), meal('2', 'b', 2)], byId, foods, [])
    const order = list.sections.map((s) => s.section)
    expect(order).toEqual(SECTIONS.filter((s) => order.includes(s)))
    expect(order).toEqual(['Frukt og grønt', 'Kjøtt og fjørfe', 'Hermetikk og tørrvarer', 'Krydder og sauser'])
    expect(list.sections.every((s) => s.items.length > 0)).toBe(true)
  })

  it('melder fra om måltider uten oppskrift', () => {
    const list = buildShoppingList([meal('1', 'borte', 2)], byId, foods, [])
    expect(list.missingRecipeIds).toEqual(['borte'])
    expect(list.sections).toEqual([])
  })
})

describe('shoppingListText', () => {
  it('tar bare med ukryssede varer og hopper over tomme seksjoner', () => {
    const a = recipe('a', [{ foodId: 'lok', qty: 1, unit: 'stk' }, { foodId: 'kyl', qty: 400, unit: 'g' }])
    const list = buildShoppingList([meal('1', 'a', 2)], new Map([[a.id, a]]), foods, [])
    expect(shoppingListText(list, new Set(['kyl']))).toBe('Frukt og grønt\n- 1 stk Løk')
    expect(shoppingListText(list, new Set())).toBe('Frukt og grønt\n- 1 stk Løk\n\nKjøtt og fjørfe\n- 400 g Kyllingfilet')
  })
})
