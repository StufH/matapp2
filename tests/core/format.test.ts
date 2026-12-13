import { describe, expect, it } from 'vitest'
import { formatAmount, scaleIngredient } from '../../src/core/format'

describe('formatAmount', () => {
  it('runder gram etter størrelse', () => {
    expect(formatAmount(437, 'g')).toBe('440 g')
    expect(formatAmount(42, 'g')).toBe('40 g')
    expect(formatAmount(3.3, 'g')).toBe('3,5 g')
    expect(formatAmount(100, 'g')).toBe('100 g')
  })

  it('viser kilo fra 1000 g', () => {
    expect(formatAmount(1240, 'g')).toBe('1,2 kg')
    expect(formatAmount(998, 'g')).toBe('1 kg')
    expect(formatAmount(1.25, 'kg')).toBe('1,3 kg')
  })

  it('runder volum', () => {
    expect(formatAmount(1.26, 'dl')).toBe('1,3 dl')
    expect(formatAmount(0.5, 'l')).toBe('0,5 l')
    expect(formatAmount(12, 'ml')).toBe('10 ml')
    expect(formatAmount(1.3, 'ss')).toBe('1,5 ss')
    expect(formatAmount(0.1, 'ts')).toBe('0,5 ts')
  })

  it('runder stykk til halve, minst en halv', () => {
    expect(formatAmount(1.66, 'stk')).toBe('1,5 stk')
    expect(formatAmount(2.8, 'stk')).toBe('3 stk')
    expect(formatAmount(0.3, 'stk')).toBe('0,5 stk')
    expect(formatAmount(2.2, 'fedd')).toBe('2 fedd')
  })

  it('klype er et heltall, minst 1', () => {
    expect(formatAmount(0.5, 'klype')).toBe('1 klype')
    expect(formatAmount(2.4, 'klype')).toBe('2 klype')
  })
})

describe('scaleIngredient', () => {
  it('ganger mengden og beholder resten', () => {
    expect(scaleIngredient({ foodId: 'a', qty: 1.5, unit: 'dl', note: 'kokt' }, 2)).toEqual({ foodId: 'a', qty: 3, unit: 'dl', note: 'kokt' })
  })
})
