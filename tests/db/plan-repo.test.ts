import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { slotsFor } from '../../src/core/plan'
import type { Slot } from '../../src/core/types'
import { db } from '../../src/db/db'
import { addMeal, clearDayOverride, mealsForWeek, removeMeal, setDayOverride, updateMeal } from '../../src/db/plan-repo'
import { DEFAULT_SETTINGS, getSettings, updateSettings } from '../../src/db/settings'

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
})

describe('plan-repo', () => {
  it('nytt måltid får porsjoner fra måltidet og husstanden', async () => {
    await updateSettings({
      householdSize: 3,
      slots: DEFAULT_SETTINGS.slots.map((s) => (s.id === 'middag' ? { ...s, myPortion: 1.5 } : s)),
    })
    const meal = await addMeal('2026-12-14', 'middag', 'lib-x')
    expect(meal.cookPortions).toBe(3.5)
    expect(meal.myPortion).toBe(1.5)
    expect(meal.id).toBeTruthy()
    expect(await db.plannedMeals.get(meal.id)).toEqual(meal)
  })

  it('måltid som ikke lages til husstanden får bare min porsjon', async () => {
    const meal = await addMeal('2026-12-14', 'frokost', 'lib-y')
    expect(meal.cookPortions).toBe(1)
  })

  it('bruker dagens overstyring når måltidet finnes der', async () => {
    const special: Slot[] = [{ id: 'brunsj', name: 'Brunsj', category: 'frokost', myPortion: 2, forHousehold: true }]
    await setDayOverride('2026-12-19', special)
    const meal = await addMeal('2026-12-19', 'brunsj', 'lib-z')
    expect(meal.myPortion).toBe(2)
    expect(meal.cookPortions).toBe(3)
  })

  it('henter bare måltidene i uka', async () => {
    for (const date of ['2026-12-06', '2026-12-07', '2026-12-10', '2026-12-13', '2026-12-14']) await addMeal(date, 'middag', 'lib-x')
    const week = await mealsForWeek('2026-12-07')
    expect(week.map((m) => m.date).sort()).toEqual(['2026-12-07', '2026-12-10', '2026-12-13'])
  })

  it('oppdaterer og fjerner et måltid', async () => {
    const meal = await addMeal('2026-12-14', 'middag', 'lib-x')
    await updateMeal(meal.id, { cookPortions: 4, myPortion: 2 })
    expect(await db.plannedMeals.get(meal.id)).toMatchObject({ cookPortions: 4, myPortion: 2, recipeId: 'lib-x' })
    await removeMeal(meal.id)
    expect(await db.plannedMeals.get(meal.id)).toBeUndefined()
  })

  it('overstyring av dagen kan settes og tilbakestilles', async () => {
    const special: Slot[] = [{ id: 'brunsj', name: 'Brunsj', category: 'frokost', myPortion: 1, forHousehold: false }]
    await setDayOverride('2026-12-15', special)
    const settings = await getSettings()
    expect(slotsFor('2026-12-15', settings, await db.dayOverrides.toArray())).toEqual(special)
    await clearDayOverride('2026-12-15')
    expect(slotsFor('2026-12-15', settings, await db.dayOverrides.toArray())).toEqual(settings.slots)
  })
})
