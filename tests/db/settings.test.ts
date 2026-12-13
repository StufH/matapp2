import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../../src/db/db'
import { DEFAULT_SETTINGS, getSettings, updateSettings } from '../../src/db/settings'
import { foods } from '../../src/data/foods'

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
})

describe('settings', () => {
  it('gir standardinnstillingene på en tom database', async () => {
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS)
  })

  it('standardinnstillingene har fire måltider og basisvarene som «har hjemme»', () => {
    expect(DEFAULT_SETTINGS.proteinGoal).toBe(150)
    expect(DEFAULT_SETTINGS.kcalGoal).toBeNull()
    expect(DEFAULT_SETTINGS.householdSize).toBe(2)
    expect(DEFAULT_SETTINGS.slots.map((s) => s.id)).toEqual(['frokost', 'lunsj', 'middag', 'snacks'])
    expect(DEFAULT_SETTINGS.slots.find((s) => s.id === 'middag')?.forHousehold).toBe(true)
    const pantry = [...foods.values()].filter((f) => f.pantry).map((f) => f.id)
    expect(pantry.length).toBeGreaterThan(0)
    expect([...DEFAULT_SETTINGS.pantry].sort()).toEqual(pantry.sort())
  })

  it('lagrer en endring og beholder de andre feltene', async () => {
    const saved = await updateSettings({ proteinGoal: 160 })
    expect(saved.proteinGoal).toBe(160)
    const again = await getSettings()
    expect(again.proteinGoal).toBe(160)
    expect(again.householdSize).toBe(DEFAULT_SETTINGS.householdSize)
    expect(again.slots).toEqual(DEFAULT_SETTINGS.slots)
  })

  it('fletter flere endringer etter hverandre', async () => {
    await updateSettings({ proteinGoal: 160 })
    await updateSettings({ householdSize: 4 })
    const s = await getSettings()
    expect(s.proteinGoal).toBe(160)
    expect(s.householdSize).toBe(4)
  })
})
