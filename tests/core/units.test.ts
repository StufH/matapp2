import { describe, expect, it } from 'vitest'
import { gramsFor } from '../../src/core/units'
import { dlOnly, egg, oil } from './fixtures'

describe('gramsFor', () => {
  it('regner stk med spiselig andel', () => {
    expect(gramsFor(egg, 2, 'stk')).toBeCloseTo(96.8)
  })
  it('bruker dl-porsjonen direkte', () => {
    expect(gramsFor(egg, 1, 'dl')).toBe(100)
  })
  it('regner kg om til gram', () => {
    expect(gramsFor(egg, 0.5, 'kg')).toBe(500)
  })
  it('bruker spiseskje-porsjonen for ss', () => {
    expect(gramsFor(oil, 1, 'ss')).toBe(10)
  })
  it('regner ts som en tredjedel ss når teskje mangler', () => {
    expect(gramsFor(oil, 3, 'ts')).toBeCloseTo(10)
  })
  it('utleder ss og ts fra dl', () => {
    expect(gramsFor(dlOnly, 1, 'ss')).toBeCloseTo(15)
    expect(gramsFor(dlOnly, 1, 'ts')).toBeCloseTo(5)
  })
  it('regner ml og l fra dl', () => {
    expect(gramsFor(dlOnly, 50, 'ml')).toBeCloseTo(50)
    expect(gramsFor(dlOnly, 1, 'l')).toBe(1000)
  })
  it('klype er 0,5 g uansett matvare', () => {
    expect(gramsFor(dlOnly, 2, 'klype')).toBe(1)
  })
  it('returnerer null når enheten ikke kan regnes om', () => {
    expect(gramsFor(dlOnly, 1, 'stk')).toBeNull()
  })
  it('utleder dl fra spiseskje', () => {
    expect(gramsFor({ ...dlOnly, portions: { spiseskje: 15 } }, 1, 'dl')).toBeCloseTo(100)
  })
})
