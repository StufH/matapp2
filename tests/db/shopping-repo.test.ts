import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../../src/db/db'
import { getChecks, setChecked } from '../../src/db/shopping-repo'

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
})

describe('shopping-repo', () => {
  it('husker avkryssing per uke', async () => {
    await setChecked('2026-12-14', 'lok', true)
    await setChecked('2026-12-14', 'kyl', true)
    await setChecked('2026-12-14', 'kyl', false)
    await setChecked('2026-12-21', 'melk', true)
    expect(await getChecks('2026-12-14')).toEqual(new Set(['lok']))
    expect(await getChecks('2026-12-21')).toEqual(new Set(['melk']))
    expect(await getChecks('2026-12-07')).toEqual(new Set())
  })
})
