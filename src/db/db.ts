import Dexie, { type EntityTable } from 'dexie'
import type { DayOverride, PlannedMeal, Recipe, ShoppingCheck } from '../core/types'

export type { DayOverride, PlannedMeal, Settings, ShoppingCheck, Slot } from '../core/types'

export interface KvEntry {
  key: string
  value: unknown
}

export interface Photo {
  recipeId: string
  blob: Blob
}

export type MatappDB = Dexie & {
  kv: EntityTable<KvEntry, 'key'>
  ownRecipes: EntityTable<Recipe, 'id'>
  plannedMeals: EntityTable<PlannedMeal, 'id'>
  dayOverrides: EntityTable<DayOverride, 'date'>
  shoppingChecks: Dexie.Table<ShoppingCheck, [string, string]>
  photos: EntityTable<Photo, 'recipeId'>
}

export const db = new Dexie('matapp') as MatappDB

db.version(1).stores({
  kv: 'key',
  ownRecipes: 'id',
  plannedMeals: 'id, date',
  dayOverrides: 'date',
  shoppingChecks: '[weekStart+foodId], weekStart',
  photos: 'recipeId',
})
