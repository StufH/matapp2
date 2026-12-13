import { describe, expect, it } from 'vitest'
import { applySwap, swapCandidates, swapDelta, type SwapRule } from '../../src/core/swaps'
import type { FoodIndex, Recipe } from '../../src/core/types'
import { food } from './fixtures'

const cream = food({ id: 'flote', groupId: '1.1', protein: 3, kcal: 180 })
const quark = food({ id: 'kvarg', groupId: '1.5', protein: 11, kcal: 60 })
const cottage = food({ id: 'cottage', groupId: '1.5', protein: 13, kcal: 80 })
const yoghurt = food({ id: 'yoghurt', groupId: '1.1', protein: 9, kcal: 70 })
const milk = food({ id: 'melk', groupId: '1.1', protein: 4, kcal: 45 })
const notCooking = food({ id: 'rar', groupId: '1.1', protein: 40, cooking: false })
const foods: FoodIndex = new Map([cream, quark, cottage, yoghurt, milk, notCooking].map((f) => [f.id, f]))
const rules: SwapRule[] = [{ from: 'flote', to: ['kvarg', 'cottage', 'yoghurt'] }]

const lib: Recipe = {
  id: 'lib-saus', title: 'Saus', category: 'middag', mainProtein: 'meieri', minutes: 10, servings: 2, tags: [],
  ingredients: [{ foodId: 'flote', qty: 100, unit: 'g' }, { foodId: 'melk', qty: 1, unit: 'dl' }],
  steps: ['a', 'b'], source: 'bibliotek',
}

describe('swapCandidates', () => {
  it('gir kuraterte først i rekkefølge, så samme gruppe etter protein', () => {
    expect(swapCandidates('flote', foods, rules).map((f) => f.id)).toEqual(['kvarg', 'cottage', 'yoghurt', 'melk'])
  })

  it('tar aldri med seg selv, dubletter eller matvarer utenfor kokelisten', () => {
    const ids = swapCandidates('flote', foods, rules).map((f) => f.id)
    expect(ids).not.toContain('flote')
    expect(ids).not.toContain('rar')
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('respekterer limit', () => {
    expect(swapCandidates('flote', foods, rules, 2).map((f) => f.id)).toEqual(['kvarg', 'cottage'])
  })

  it('uten regel gir den bare samme gruppe', () => {
    expect(swapCandidates('melk', foods, rules).map((f) => f.id)).toEqual(['yoghurt', 'flote'])
  })
})

describe('applySwap', () => {
  it('lager en egen versjon av en bibliotekoppskrift uten å endre originalen', () => {
    const before = structuredClone(lib)
    const own = applySwap(lib, 0, 'kvarg', 150)
    expect(own.id.startsWith('own-')).toBe(true)
    expect(own.source).toBe('egen')
    expect(own.baseRecipeId).toBe('lib-saus')
    expect(own.title).toBe('Saus (min versjon)')
    expect(own.ingredients[0]).toEqual({ foodId: 'kvarg', qty: 150, unit: 'g' })
    expect(own.ingredients[1]).toEqual(lib.ingredients[1])
    expect(lib).toEqual(before)
  })

  it('endrer en egen versjon på stedet med samme id og tittel', () => {
    const own = applySwap(lib, 0, 'kvarg', 150)
    const again = applySwap(own, 1, 'yoghurt', 80)
    expect(again.id).toBe(own.id)
    expect(again.title).toBe(own.title)
    expect(again.baseRecipeId).toBe('lib-saus')
    expect(again.ingredients[1]).toEqual({ foodId: 'yoghurt', qty: 80, unit: 'g' })
    expect(own.ingredients[1]).toEqual(lib.ingredients[1])
  })
})

describe('swapDelta', () => {
  it('gir endringen for min porsjon', () => {
    const r: Recipe = { ...lib, ingredients: [{ foodId: 'flote', qty: 100, unit: 'g' }] }
    const d = swapDelta(r, 0, 'kvarg', 100, 1, foods)
    expect(d.protein).toBeCloseTo(4)
    expect(d.kcal).toBeCloseTo(-60)
    expect(swapDelta(r, 0, 'kvarg', 100, 1.5, foods).protein).toBeCloseTo(6)
  })
})
