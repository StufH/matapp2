import { expect, test } from '@playwright/test'
import { fileURLToPath } from 'node:url'

const fixture = fileURLToPath(new URL('./fixtures/mat.jpg', import.meta.url))
const id = 'lib-ovnsbakt-laks-med-sitron-og-dill'

test('et eget bilde nedskaleres, lagres og vises i biblioteket', async ({ page }) => {
  await page.goto(`./#/oppskrift/${id}`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.locator('.photo-controls input[type=file]').setInputFiles(fixture)
  await expect(page.locator('img.recipe-photo')).toBeVisible()
  await expect(page.getByText('Bytt bilde')).toBeVisible()

  const size = await page.evaluate(
    (recipeId) =>
      new Promise<{ w: number; h: number; type: string }>((resolve, reject) => {
        const req = indexedDB.open('matapp')
        req.onerror = () => reject(req.error)
        req.onsuccess = () => {
          const get = req.result.transaction('photos').objectStore('photos').get(recipeId)
          get.onsuccess = async () => {
            const blob: Blob = get.result.blob
            const bmp = await createImageBitmap(blob)
            resolve({ w: bmp.width, h: bmp.height, type: blob.type })
          }
          get.onerror = () => reject(get.error)
        }
      }),
    id,
  )
  expect(Math.max(size.w, size.h)).toBeLessThanOrEqual(1200)
  expect(size).toEqual({ w: 1200, h: 800, type: 'image/jpeg' })

  await page.goto('./#/bibliotek')
  await page.getByRole('searchbox', { name: 'Søk i oppskrifter' }).fill('Ovnsbakt laks med sitron og dill')
  const card = page.getByRole('list', { name: 'Oppskrifter' }).getByRole('link').first()
  await expect(card.locator('img')).toBeVisible()

  await card.click()
  await page.getByRole('button', { name: 'Fjern bilde' }).click()
  await expect(page.locator('img.recipe-photo')).toHaveCount(0)
})
