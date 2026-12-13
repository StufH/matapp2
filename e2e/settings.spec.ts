import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('./#/innstillinger')
  await expect(page.getByRole('heading', { level: 1, name: 'Innstillinger' })).toBeVisible()
})

test('proteinmålet lagres og overlever omlasting', async ({ page }) => {
  const goal = page.getByLabel('Proteinmål')
  await goal.fill('160')
  await expect(goal).toHaveValue('160')
  await page.waitForTimeout(150)
  await page.reload()
  await expect(page.getByLabel('Proteinmål')).toHaveValue('160')
})

test('ugyldig mål gir en melding og lagres ikke', async ({ page }) => {
  const goal = page.getByLabel('Proteinmål')
  await goal.fill('5')
  await expect(page.getByText('Må være mellom 30 og 400.')).toBeVisible()
  await page.reload()
  await expect(page.getByLabel('Proteinmål')).toHaveValue('150')
})

test('min porsjon til middag kan settes til 1,5 med stepperen', async ({ page }) => {
  const more = page.getByRole('button', { name: 'Min porsjon Middag: mer' })
  await more.click()
  await more.click()
  await expect(page.getByRole('group', { name: 'Min porsjon Middag' }).locator('output')).toHaveText('1,5')
  await page.reload()
  await expect(page.getByRole('group', { name: 'Min porsjon Middag' }).locator('output')).toHaveText('1,5')
})

test('kildehenvisningen er synlig', async ({ page }) => {
  await expect(page.getByText('Næringsdata: Matvaretabellen, Mattilsynet (www.matvaretabellen.no)')).toBeVisible()
})
