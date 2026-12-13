import type { Food } from '../../src/core/types'

export function food(partial: Partial<Food> & { id: string }): Food {
  return {
    name: partial.id,
    groupId: '0',
    kcal: 0,
    protein: 0,
    fat: 0,
    carbs: 0,
    fiber: 0,
    ediblePercent: 100,
    portions: {},
    source: 'mvt',
    cooking: true,
    pantry: false,
    ...partial,
  }
}

export const egg = food({ id: '02.001', name: 'Egg', kcal: 149, protein: 13, fat: 10, carbs: 0.4, ediblePercent: 88, portions: { stk: 55, dl: 100 } })
export const oil = food({ id: '08.019', name: 'Olivenolje', kcal: 892, fat: 99.8, portions: { spiseskje: 10, dl: 90 } })
export const dlOnly = food({ id: 'x.dl', name: 'Bare dl', portions: { dl: 100 } })
