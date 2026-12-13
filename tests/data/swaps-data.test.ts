import { describe, expect, it } from 'vitest'
import swaps from '../../data/swaps.json'
import { foods } from '../../src/data/foods'

describe('data/swaps.json', () => {
  it('har omtrent 25 regler', () => {
    expect(swaps.length).toBeGreaterThanOrEqual(20)
  })

  it('alle id-er finnes og står i kokelisten', () => {
    for (const rule of swaps) {
      for (const id of [rule.from, ...rule.to]) {
        const f = foods.get(id)
        expect(f, id).toBeDefined()
        expect(f?.cooking, id).toBe(true)
      }
    }
  })

  it('ingen regel bytter en matvare med seg selv, og ingen kilde står to ganger', () => {
    for (const rule of swaps) expect(rule.to).not.toContain(rule.from)
    expect(new Set(swaps.map((r) => r.from)).size).toBe(swaps.length)
  })
})
