import { describe, expect, it } from 'vitest'
import { libraryRecipes, loadLibrary } from '../../src/data/library'

const recipe = (id: string, title: string) => ({
  id, title, category: 'middag', mainProtein: 'kylling', minutes: 10, servings: 2, tags: [],
  ingredients: [], steps: [],
})

describe('loadLibrary', () => {
  it('gir bibliotek-id og kilde, og sorterer på tittel', () => {
    const lib = loadLibrary({
      '/data/recipes/middag-a.json': [recipe('b', 'Ørret i ovn'), recipe('a', 'Aspargessuppe')],
    })
    expect(lib.map((r) => r.id)).toEqual(['lib-a', 'lib-b'])
    expect(lib.every((r) => r.source === 'bibliotek')).toBe(true)
  })
  it('hopper over filer som starter med _', () => {
    const lib = loadLibrary({
      '/data/recipes/_utkast.json': [recipe('c', 'Utkast')],
      '/data/recipes/middag-a.json': [recipe('a', 'A')],
    })
    expect(lib.map((r) => r.id)).toEqual(['lib-a'])
  })
})

describe('libraryRecipes', () => {
  it('alle har lib-id og kilde bibliotek', () => {
    for (const r of libraryRecipes) {
      expect(r.id.startsWith('lib-')).toBe(true)
      expect(r.source).toBe('bibliotek')
    }
  })
})
