import { describe, expect, it } from 'vitest'
import { toFood, type RawMvtFood } from '../../scripts/build-foods'

const raw: RawMvtFood = {
  foodId: '99.001',
  foodName: 'Testmat, rå',
  foodGroupId: '6.2',
  calories: { quantity: 30, unit: 'kcal' },
  ediblePart: { percent: 93 },
  portions: [
    { id: 'stk', portionName: 'stk', portionUnit: 'stk', quantity: 160, unit: 'g' },
    { id: 'stk', portionName: 'stk', portionUnit: 'stk', quantity: 200, unit: 'g' },
    { id: 'dl', portionName: 'desiliter', portionUnit: 'dl', quantity: 55, unit: 'g' },
    { id: 'glass_lite', portionName: 'glass (lite)', portionUnit: '', quantity: 150, unit: 'g' },
  ],
  constituents: [
    { nutrientId: 'Protein', quantity: 1.0, unit: 'g' },
    { nutrientId: 'Fett', quantity: 0.1, unit: 'g' },
    { nutrientId: 'Karbo', quantity: 5.9, unit: 'g' },
    { nutrientId: 'Fiber', quantity: null, unit: null },
  ],
}

describe('toFood', () => {
  it('henter næringsverdier og porsjoner fra rådata', () => {
    expect(toFood(raw)).toEqual({
      id: '99.001',
      name: 'Testmat, rå',
      groupId: '6.2',
      kcal: 30,
      protein: 1,
      fat: 0.1,
      carbs: 5.9,
      fiber: 0,
      ediblePercent: 93,
      portions: { stk: 160, dl: 55 },
      source: 'mvt',
      cooking: false,
      pantry: false,
    })
  })
  it('bruker 100 % spiselig når prosenten mangler', () => {
    expect(toFood({ ...raw, ediblePart: { percent: null } }).ediblePercent).toBe(100)
  })
  it('legger kokeliste-oppføringen over', () => {
    const f = toFood(raw, { id: '99.001', name: 'Løk', pantry: true, section: 'Frukt og grønt' })
    expect(f.name).toBe('Løk')
    expect(f.cooking).toBe(true)
    expect(f.pantry).toBe(true)
    expect(f.section).toBe('Frukt og grønt')
  })
})
