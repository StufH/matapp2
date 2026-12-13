import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Recipe } from '../../src/core/types'
import { db } from '../../src/db/db'
import { getPhoto, removePhoto, setPhoto } from '../../src/db/photos-repo'
import { commitSwap, deleteOwnRecipe } from '../../src/db/recipes-repo'

const jpeg = () => new Blob([new Uint8Array([0xff, 0xd8, 0xff, 1, 2, 3])], { type: 'image/jpeg' })

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
})

describe('photos-repo', () => {
  it('lagrer, henter og fjerner et bilde', async () => {
    await setPhoto('lib-a', jpeg())
    const got = await getPhoto('lib-a')
    expect(got?.size).toBe(6)
    expect(got?.type).toBe('image/jpeg')
    await removePhoto('lib-a')
    expect(await getPhoto('lib-a')).toBeUndefined()
  })

  it('et nytt bilde erstatter det gamle', async () => {
    await setPhoto('lib-a', jpeg())
    await setPhoto('lib-a', new Blob([new Uint8Array([1])], { type: 'image/jpeg' }))
    expect((await getPhoto('lib-a'))?.size).toBe(1)
  })

  it('en ny egen versjon arver bildet fra originalen', async () => {
    const lib: Recipe = {
      id: 'lib-test', title: 'Test', category: 'middag', mainProtein: 'kylling', minutes: 10, servings: 2, tags: [],
      ingredients: [{ foodId: '03.205', qty: 400, unit: 'g' }, { foodId: '05.212', qty: 1.5, unit: 'dl' }],
      steps: ['a', 'b'], source: 'bibliotek',
    }
    await setPhoto(lib.id, jpeg())
    const own = await commitSwap({ recipe: lib, index: 0, toFoodId: '03.204', grams: 400 })
    expect((await getPhoto(own.id))?.size).toBe(6)
    expect((await getPhoto(lib.id))?.size).toBe(6)
  })

  it('sletting av en egen versjon fjerner også bildet', async () => {
    const own: Recipe = {
      id: 'own-1', title: 'Min', category: 'middag', mainProtein: 'kylling', minutes: 10, servings: 2, tags: [],
      ingredients: [{ foodId: '03.205', qty: 400, unit: 'g' }, { foodId: '05.212', qty: 1.5, unit: 'dl' }],
      steps: ['a', 'b'], source: 'egen',
    }
    await db.ownRecipes.put(own)
    await setPhoto(own.id, jpeg())
    await deleteOwnRecipe(own.id)
    expect(await getPhoto(own.id)).toBeUndefined()
  })
})
