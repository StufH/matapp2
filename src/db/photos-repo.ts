import { db } from './db'

export async function setPhoto(recipeId: string, blob: Blob): Promise<void> {
  await db.photos.put({ recipeId, blob })
}

export async function getPhoto(recipeId: string): Promise<Blob | undefined> {
  return (await db.photos.get(recipeId))?.blob
}

export async function removePhoto(recipeId: string): Promise<void> {
  await db.photos.delete(recipeId)
}

export async function photoIds(): Promise<Set<string>> {
  return new Set(await db.photos.toCollection().primaryKeys())
}
