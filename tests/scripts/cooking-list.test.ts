import { describe, expect, it } from 'vitest'
import { cookingListLine } from '../../scripts/cooking-list'
import { egg, food } from '../core/fixtures'

describe('cookingListLine', () => {
  it('viser id, navn, protein og enhetene som kan regnes om', () => {
    expect(cookingListLine(egg)).toBe('02.001 | Egg | 13 g protein/100 g | g, kg, dl (100 g), ml, l, ss (15 g), ts (5 g), stk (48 g)')
  })
  it('tar med klype for krydder', () => {
    const pepper = food({ id: '12.111', name: 'Sort pepper', groupId: '16', protein: 10.4, portions: { teskje: 2 } })
    expect(cookingListLine(pepper)).toBe('12.111 | Sort pepper | 10 g protein/100 g | g, kg, ts (2 g), klype')
  })
})
