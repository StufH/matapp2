import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Recipe } from '../../src/core/types'
import { backupFileName, exportBackup, importBackup, parseBackup, type BackupV1 } from '../../src/db/backup'
import { db } from '../../src/db/db'
import { addMeal, setDayOverride } from '../../src/db/plan-repo'
import { getPhoto, setPhoto } from '../../src/db/photos-repo'
import { commitSwap, saveOwnRecipe } from '../../src/db/recipes-repo'
import { updateSettings } from '../../src/db/settings'
import { setChecked } from '../../src/db/shopping-repo'

const own: Recipe = {
  id: 'own-abc', title: 'Min kylling (min versjon)', category: 'middag', mainProtein: 'kylling', minutes: 20, servings: 2, tags: ['rask'],
  ingredients: [{ foodId: '03.205', qty: 400, unit: 'g' }, { foodId: '05.212', qty: 1.5, unit: 'dl', note: 'kokt' }],
  steps: ['Stek kyllingen.', 'Kok risen.'], source: 'egen', baseRecipeId: 'lib-noe',
}
const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0xff])

async function seed() {
  await updateSettings({ proteinGoal: 165, householdSize: 3 })
  await saveOwnRecipe(own)
  await addMeal('2026-12-14', 'middag', own.id)
  await setDayOverride('2026-12-15', [{ id: 'brunsj', name: 'Brunsj', category: 'frokost', myPortion: 1, forHousehold: false }])
  await setChecked('2026-12-14', '03.205', true)
  await setPhoto(own.id, new Blob([bytes], { type: 'image/jpeg' }))
}

async function snapshot() {
  return {
    kv: await db.kv.toArray(),
    ownRecipes: await db.ownRecipes.toArray(),
    plannedMeals: await db.plannedMeals.toArray(),
    dayOverrides: await db.dayOverrides.toArray(),
    shoppingChecks: await db.shoppingChecks.toArray(),
    photoIds: await db.photos.toCollection().primaryKeys(),
  }
}

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
})

describe('backup', () => {
  it('eksport → JSON → import gir de samme dataene, med bilder', async () => {
    await seed()
    const before = await snapshot()
    const text = JSON.stringify(await exportBackup())
    await Promise.all(db.tables.map((t) => t.clear()))
    await importBackup(parseBackup(text))
    expect(await snapshot()).toEqual(before)
    const photo = await getPhoto(own.id)
    expect(photo?.type).toBe('image/jpeg')
    expect(new Uint8Array(await photo!.arrayBuffer())).toEqual(bytes)
  })

  it('alt appen kan lagre, kan gjenopprettes – også en egen versjon med over 5 kg av en ingrediens', async () => {
    // Bytte-arket regner gram = vist mengde / skala, så 1500 g vist for 1 av 4 porsjoner blir 6000 g.
    const big = await commitSwap({ recipe: own, index: 0, toFoodId: '03.205', grams: 6000 })
    const text = JSON.stringify(await exportBackup())
    await Promise.all(db.tables.map((t) => t.clear()))
    await importBackup(parseBackup(text))
    expect((await db.ownRecipes.get(big.id))?.ingredients[0].qty).toBe(6000)
  })

  it('import erstatter det som var der fra før', async () => {
    await seed()
    const backup = await exportBackup()
    await addMeal('2026-12-20', 'lunsj', 'lib-annet')
    await importBackup(backup)
    expect((await db.plannedMeals.toArray()).map((m) => m.date)).toEqual(['2026-12-14'])
  })

  it('avviser filer som ikke er en sikkerhetskopi', () => {
    const msg = 'Filen er ikke en gyldig sikkerhetskopi fra Matapp'
    expect(() => parseBackup('{}')).toThrow(msg)
    expect(() => parseBackup('ikke json')).toThrow(msg)
    expect(() => parseBackup(JSON.stringify({ app: 'annen', version: 1 }))).toThrow(msg)
  })

  it('en avvist fil lar dataene være urørt', async () => {
    await seed()
    const before = await snapshot()
    expect(() => parseBackup('{"app":"matapp","version":2}')).toThrow()
    expect(await snapshot()).toEqual(before)
  })

  it('et ødelagt bilde ruller tilbake hele importen', async () => {
    await seed()
    const before = await snapshot()
    const backup: BackupV1 = { ...(await exportBackup()), plannedMeals: [], photos: [{ recipeId: own.id, dataUrl: 'data:image/jpeg;base64,@@@' }] }
    await expect(importBackup(backup)).rejects.toThrow()
    expect(await snapshot()).toEqual(before)
  })

  it('lager et filnavn med lokal dato', () => {
    expect(backupFileName(new Date(2026, 11, 13, 23, 30))).toBe('matapp-sikkerhetskopi-2026-12-13.json')
  })
})
