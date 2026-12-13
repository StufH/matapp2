import { describe, expect, it } from 'vitest'
import { formatNumber, parseDecimal } from '../../src/core/numbers'

describe('parseDecimal', () => {
  it('godtar desimalkomma og punktum', () => {
    expect(parseDecimal('1,5')).toBe(1.5)
    expect(parseDecimal('1.5')).toBe(1.5)
    expect(parseDecimal(' 2 ')).toBe(2)
    expect(parseDecimal('0,25')).toBe(0.25)
  })

  it('gir null for tomt, ugyldig og negativt', () => {
    expect(parseDecimal('abc')).toBeNull()
    expect(parseDecimal('')).toBeNull()
    expect(parseDecimal('   ')).toBeNull()
    expect(parseDecimal('-1')).toBeNull()
    expect(parseDecimal('1,5,2')).toBeNull()
    expect(parseDecimal('12abc')).toBeNull()
  })
})

describe('formatNumber', () => {
  it('bruker desimalkomma og dropper ,0', () => {
    expect(formatNumber(1.5)).toBe('1,5')
    expect(formatNumber(2)).toBe('2')
    expect(formatNumber(0.333)).toBe('0,3')
    expect(formatNumber(1.96)).toBe('2')
  })

  it('kan vise flere desimaler', () => {
    expect(formatNumber(0.25, 2)).toBe('0,25')
    expect(formatNumber(1.5, 0)).toBe('2')
  })
})
