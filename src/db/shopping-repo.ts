import { db } from './db'

export async function getChecks(weekStart: string): Promise<Set<string>> {
  const rows = await db.shoppingChecks.where('weekStart').equals(weekStart).toArray()
  return new Set(rows.filter((r) => r.checked).map((r) => r.foodId))
}

export async function setChecked(weekStart: string, foodId: string, checked: boolean): Promise<void> {
  await db.shoppingChecks.put({ weekStart, foodId, checked })
}
