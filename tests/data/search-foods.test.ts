import { describe, expect, it } from 'vitest'
import { searchIn } from '../../src/data/foods'
import { food } from '../core/fixtures'

const index = [
  food({ id: '1', name: 'Rødløk', cooking: true }),
  food({ id: '2', name: 'Løk, gul', cooking: true }),
  food({ id: '3', name: 'Salat, løk og tomat', cooking: false }),
  food({ id: '4', name: 'Løksuppe', cooking: false }),
]

describe('searchIn', () => {
  it('rangerer start, ordstart og treff inne i ordet', () => {
    expect(searchIn(index, 'LØK').map((f) => f.name)).toEqual([
      'Løk, gul',
      'Løksuppe',
      'Salat, løk og tomat',
      'Rødløk',
    ])
  })
  it('kan begrense til kokelisten', () => {
    expect(searchIn(index, 'løk', { cookingOnly: true }).map((f) => f.name)).toEqual(['Løk, gul', 'Rødløk'])
  })
  it('respekterer limit', () => {
    expect(searchIn(index, 'løk', { limit: 2 })).toHaveLength(2)
  })
  it('gir tom liste for tomt søk', () => {
    expect(searchIn(index, '  ')).toEqual([])
  })
})
