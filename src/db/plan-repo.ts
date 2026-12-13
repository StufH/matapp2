import { addDays } from '../core/dates'
import { defaultCookPortions, slotsFor } from '../core/plan'
import type { DayOverride, PlannedMeal, Slot } from '../core/types'
import { db } from './db'
import { getSettings } from './settings'

function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`
}

export async function addMeal(date: string, slotId: string, recipeId: string): Promise<PlannedMeal> {
  const settings = await getSettings()
  const override = await db.dayOverrides.get(date)
  const slot = slotsFor(date, settings, override ? [override] : []).find((s) => s.id === slotId)
  const myPortion = slot?.myPortion ?? 1
  const cookPortions = slot ? defaultCookPortions(slot, settings.householdSize) : 1
  const meal: PlannedMeal = { id: newId(), date, slotId, recipeId, cookPortions, myPortion }
  await db.plannedMeals.add(meal)
  return meal
}

export async function updateMeal(
  id: string,
  patch: Partial<Pick<PlannedMeal, 'cookPortions' | 'myPortion' | 'recipeId'>>,
): Promise<void> {
  await db.plannedMeals.update(id, patch)
}

export async function removeMeal(id: string): Promise<void> {
  await db.plannedMeals.delete(id)
}

export async function mealsForWeek(weekStartKey: string): Promise<PlannedMeal[]> {
  return db.plannedMeals.where('date').between(weekStartKey, addDays(weekStartKey, 7), true, false).toArray()
}

export async function overridesForWeek(weekStartKey: string): Promise<DayOverride[]> {
  return db.dayOverrides.where('date').between(weekStartKey, addDays(weekStartKey, 7), true, false).toArray()
}

export async function setDayOverride(date: string, slots: Slot[]): Promise<void> {
  await db.dayOverrides.put({ date, slots })
}

export async function clearDayOverride(date: string): Promise<void> {
  await db.dayOverrides.delete(date)
}
