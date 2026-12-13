import { foods } from '../data/foods'
import type { Settings } from '../core/types'
import { db } from './db'

const KEY = 'settings'

export const DEFAULT_SETTINGS: Settings = {
  proteinGoal: 150,
  kcalGoal: null,
  householdSize: 2,
  slots: [
    { id: 'frokost', name: 'Frokost', category: 'frokost', myPortion: 1, forHousehold: false },
    { id: 'lunsj', name: 'Lunsj', category: 'lunsj', myPortion: 1, forHousehold: false },
    { id: 'middag', name: 'Middag', category: 'middag', myPortion: 1, forHousehold: true },
    { id: 'snacks', name: 'Snacks', category: 'snacks', myPortion: 1, forHousehold: false },
  ],
  pantry: [...foods.values()].filter((f) => f.pantry).map((f) => f.id),
}

export async function getSettings(): Promise<Settings> {
  const stored = (await db.kv.get(KEY))?.value as Partial<Settings> | undefined
  return { ...DEFAULT_SETTINGS, ...stored }
}

export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  return db.transaction('rw', db.kv, async () => {
    const next = { ...(await getSettings()), ...patch }
    await db.kv.put({ key: KEY, value: next })
    return next
  })
}
