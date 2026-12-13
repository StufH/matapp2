import { expect, test } from '@playwright/test'
import { formatDayLabel, toDateKey, weekStart } from '../src/core/dates'

const monday = weekStart(toDateKey(new Date()))
const mondayLabel = formatDayLabel(monday)

test('bytt en ingrediens i en planlagt middag', async ({ page }) => {
  await page.goto('./#/uke')
  const day = page.getByRole('region', { name: mondayLabel })
  await day.getByRole('link', { name: `Legg til middag ${mondayLabel}` }).click()
  await page.getByRole('list', { name: 'Forslag' }).getByRole('button').first().click()

  const mealLink = day.locator('a.meal-row').first()
  const originalTitle = (await mealLink.locator('.meal-title').textContent())!.trim()
  await mealLink.click()
  await expect(page.getByRole('heading', { level: 1, name: originalTitle })).toBeVisible()

  await page.locator('.ingredients .ing-btn').first().click()
  const sheet = page.getByRole('dialog')
  await expect(sheet).toBeVisible()
  await sheet.getByRole('list', { name: 'Forslag til bytte' }).getByRole('button').first().click()

  const newTitle = `${originalTitle} (min versjon)`
  await expect(page.getByRole('heading', { level: 1, name: newTitle })).toBeVisible()
  await expect(page).toHaveURL(/#\/oppskrift\/own-[^?]+\?meal=/)

  await page.getByRole('navigation', { name: 'Hovedmeny' }).getByRole('link', { name: 'Uke' }).click()
  await expect(day.locator('a.meal-row .meal-title')).toHaveText([newTitle])
})

test('slett min versjon fjerner måltidet etter bekreftelse', async ({ page }) => {
  await page.goto('./#/uke')
  const day = page.getByRole('region', { name: mondayLabel })
  await day.getByRole('link', { name: `Legg til middag ${mondayLabel}` }).click()
  await page.getByRole('list', { name: 'Forslag' }).getByRole('button').first().click()
  await day.locator('a.meal-row').first().click()
  await page.locator('.ingredients .ing-btn').first().click()
  await page.getByRole('dialog').getByRole('button', { name: /bare endre mengden/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: /\(min versjon\)$/ })).toBeVisible()

  page.once('dialog', async (d) => {
    expect(d.message()).toContain('Brukes i 1 måltid i planen – de fjernes også')
    await d.accept()
  })
  await page.getByRole('button', { name: 'Slett min versjon' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /^Uke/ })).toBeVisible()
  await expect(day.locator('a.meal-row')).toHaveCount(0)
})
