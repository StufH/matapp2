import { expect, test } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { formatDayLabel, toDateKey, weekStart } from '../src/core/dates'

const monday = weekStart(toDateKey(new Date()))
const mondayLabel = formatDayLabel(monday)

test('sikkerhetskopi og gjenoppretting tar med planen', async ({ page }, testInfo) => {
  await page.goto('./#/uke')
  const day = page.getByRole('region', { name: mondayLabel })
  await day.getByRole('link', { name: `Legg til middag ${mondayLabel}` }).click()
  await page.getByRole('list', { name: 'Forslag' }).getByRole('button').first().click()
  const title = (await day.locator('a.meal-row .meal-title').textContent())!.trim()

  await page.goto('./#/innstillinger')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Lag sikkerhetskopi' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/^matapp-sikkerhetskopi-\d{4}-\d{2}-\d{2}\.json$/)
  const file = testInfo.outputPath(download.suggestedFilename())
  await download.saveAs(file)

  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.deleteDatabase('matapp')
        req.onsuccess = () => resolve()
        req.onerror = () => reject(req.error)
      }),
  )
  await page.goto('./#/uke')
  await page.reload()
  await expect(day.locator('a.meal-row')).toHaveCount(0)

  await page.goto('./#/innstillinger')
  page.once('dialog', (d) => d.accept())
  await page.locator('input[type=file][accept*=json]').setInputFiles(file)
  await expect(page.getByText('Gjenopprettet')).toBeVisible()

  await page.goto('./#/uke')
  await expect(day.locator('a.meal-row .meal-title')).toHaveText([title])
})

test('en fremmed fil avvises og ingenting endres', async ({ page }, testInfo) => {
  const bad = testInfo.outputPath('fremmed.json')
  writeFileSync(bad, JSON.stringify({ hei: 'på deg' }))
  await page.goto('./#/innstillinger')
  await page.getByLabel('Proteinmål').fill('170')
  await page.waitForTimeout(150)
  await page.locator('input[type=file][accept*=json]').setInputFiles(bad)
  await expect(page.getByText('Filen er ikke en gyldig sikkerhetskopi fra Matapp')).toBeVisible()
  await page.reload()
  await expect(page.getByLabel('Proteinmål')).toHaveValue('170')
})
