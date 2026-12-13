import { describe, expect, it } from 'vitest'
import { parseHash, toHash } from '../../src/ui/router'

describe('router', () => {
  it('leser skjerm, id og query fra hashen', () => {
    expect(parseHash('#/oppskrift/lib-x?meal=abc')).toEqual({ name: 'oppskrift', params: { id: 'lib-x' }, query: { meal: 'abc' } })
  })

  it('tom eller ukjent hash gir ukeskjermen', () => {
    expect(parseHash('')).toEqual({ name: 'uke', params: {}, query: {} })
    expect(parseHash('#/')).toEqual({ name: 'uke', params: {}, query: {} })
    expect(parseHash('#/finnesikke/1')).toEqual({ name: 'uke', params: {}, query: {} })
  })

  it('lager hash med query i fast rekkefølge', () => {
    expect(toHash({ name: 'bibliotek', query: { slot: 'middag', date: '2026-12-14' } })).toBe('#/bibliotek?slot=middag&date=2026-12-14')
    expect(toHash({ name: 'uke' })).toBe('#/uke')
  })

  it('går fram og tilbake uten å miste noe', () => {
    const r = { name: 'oppskrift' as const, params: { id: 'own-a b' }, query: { meal: 'm 1' } }
    expect(parseHash(toHash(r))).toEqual(r)
  })
})
