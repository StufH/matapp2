import { z } from 'zod'
import { toDateKey } from '../core/dates'
import { CATEGORIES, MAIN_PROTEINS, UNITS } from '../core/recipe-rules'
import type { DayOverride, PlannedMeal, Recipe, Settings, ShoppingCheck } from '../core/types'
import { db } from './db'
import { getSettings } from './settings'

export interface BackupV1 {
  app: 'matapp'
  version: 1
  exportedAt: string
  settings: Settings
  ownRecipes: Recipe[]
  plannedMeals: PlannedMeal[]
  dayOverrides: DayOverride[]
  shoppingChecks: ShoppingCheck[]
  photos: { recipeId: string; dataUrl: string }[]
}

const INVALID = 'Filen er ikke en gyldig sikkerhetskopi fra Matapp'

const dateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const category = z.enum(CATEGORIES as [string, ...string[]])
const SlotSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  category,
  myPortion: z.number().positive(),
  forHousehold: z.boolean(),
})
// Bevisst løsere enn bibliotekets forfatterregler: alt appen selv kan lagre, må kunne gjenopprettes.
const OwnIngredient = z.object({
  foodId: z.string().min(1),
  qty: z.number().positive().finite(),
  unit: z.enum(UNITS as [string, ...string[]]),
  note: z.string().optional(),
})
const BackupSchema = z.object({
  app: z.literal('matapp'),
  version: z.literal(1),
  exportedAt: z.string(),
  settings: z.object({
    proteinGoal: z.number().positive(),
    kcalGoal: z.number().positive().nullable(),
    householdSize: z.number().int().positive(),
    slots: z.array(SlotSchema).min(1),
    pantry: z.array(z.string()),
  }),
  ownRecipes: z.array(
    z.object({
      id: z.string().startsWith('own-'),
      title: z.string().min(1),
      category,
      mainProtein: z.enum(MAIN_PROTEINS as [string, ...string[]]),
      minutes: z.number(),
      servings: z.number().positive(),
      tags: z.array(z.string()),
      ingredients: z.array(OwnIngredient),
      steps: z.array(z.string()),
      source: z.literal('egen'),
      baseRecipeId: z.string().optional(),
    }),
  ),
  plannedMeals: z.array(
    z.object({
      id: z.string().min(1),
      date: dateKey,
      slotId: z.string(),
      recipeId: z.string(),
      cookPortions: z.number().positive(),
      myPortion: z.number().positive(),
    }),
  ),
  dayOverrides: z.array(z.object({ date: dateKey, slots: z.array(SlotSchema) })),
  shoppingChecks: z.array(z.object({ weekStart: dateKey, foodId: z.string(), checked: z.boolean() })),
  photos: z.array(z.object({ recipeId: z.string(), dataUrl: z.string().startsWith('data:') })),
})

async function blobToDataUrl(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return `data:${blob.type || 'application/octet-stream'};base64,${btoa(bin)}`
}

function dataUrlToBlob(dataUrl: string): Blob {
  const m = /^data:([\w/+.-]+);base64,([A-Za-z0-9+/]*={0,2})$/.exec(dataUrl)
  if (!m) throw new Error('Ugyldig bilde i sikkerhetskopien')
  const bin = atob(m[2])
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new Blob([bytes], { type: m[1] })
}

export async function exportBackup(): Promise<BackupV1> {
  const photos = await db.photos.toArray()
  return {
    app: 'matapp',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: await getSettings(),
    ownRecipes: await db.ownRecipes.toArray(),
    plannedMeals: await db.plannedMeals.toArray(),
    dayOverrides: await db.dayOverrides.toArray(),
    shoppingChecks: await db.shoppingChecks.toArray(),
    photos: await Promise.all(photos.map(async (p) => ({ recipeId: p.recipeId, dataUrl: await blobToDataUrl(p.blob) }))),
  }
}

export function parseBackup(text: string): BackupV1 {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error(INVALID)
  }
  const result = BackupSchema.safeParse(data)
  if (!result.success) throw new Error(INVALID)
  return result.data as BackupV1
}

/** Erstatter alt i én transaksjon. Feiler noe, rulles alt tilbake og dataene er urørt. */
export async function importBackup(b: BackupV1): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    await Promise.all(db.tables.map((t) => t.clear()))
    await db.kv.put({ key: 'settings', value: b.settings })
    await db.ownRecipes.bulkPut(b.ownRecipes)
    await db.plannedMeals.bulkPut(b.plannedMeals)
    await db.dayOverrides.bulkPut(b.dayOverrides)
    await db.shoppingChecks.bulkPut(b.shoppingChecks)
    await db.photos.bulkPut(b.photos.map((p) => ({ recipeId: p.recipeId, blob: dataUrlToBlob(p.dataUrl) })))
  })
}

export function backupFileName(date: Date): string {
  return `matapp-sikkerhetskopi-${toDateKey(date)}.json`
}
