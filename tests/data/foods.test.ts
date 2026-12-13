import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cookingFoods, foods } from '../../src/data/foods'
import type { Food } from '../../src/core/types'

const cooking = JSON.parse(readFileSync('data/cooking-foods.json', 'utf8')) as { id: string; name?: string }[]
const custom = JSON.parse(readFileSync('data/custom-foods.json', 'utf8')) as Food[]

describe('matvaredata', () => {
  it('hver id i kokelisten finnes blant matvarene', () => {
    expect(cooking.filter((c) => !foods.has(c.id))).toEqual([])
  })
  it('kokelisten har 400–600 matvarer', () => {
    expect(cookingFoods.length).toBeGreaterThanOrEqual(400)
    expect(cookingFoods.length).toBeLessThanOrEqual(600)
  })
  it('minst 15 basisvarer er merket «har hjemme»', () => {
    expect(cookingFoods.filter((f) => f.pantry).length).toBeGreaterThanOrEqual(15)
  })
  it('egne matvarer har alle næringsfeltene som tall ≥ 0', () => {
    for (const f of custom) {
      for (const k of ['kcal', 'protein', 'fat', 'carbs', 'fiber'] as const) {
        expect(typeof f[k]).toBe('number')
        expect(f[k]).toBeGreaterThanOrEqual(0)
      }
    }
  })
  it('visningsnavnet fra kokelisten brukes', () => {
    expect(foods.get('03.205')?.name).toBe('Kyllingfilet')
  })
})
