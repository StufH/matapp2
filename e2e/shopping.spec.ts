import { expect, test, type Page } from '@playwright/test'
import { addDays, formatDayLabel, toDateKey, weekStart } from '../src/core/dates'

const monday = weekStart(toDateKey(new Date()))

async function planDinner(page: Page, date: string) {
  const label = formatDayLabel(date)
  await page.getByRole('region', { name: label }).getByRole('link', { name: `Legg til middag ${label}` }).click()
  await page.getByRole('list', { name: 'Forslag' }).getByRole('button').first().click()
  await expect(page.getByRole('region', { name: label }).locator('a.meal-row')).toHaveCount(1)
}

test('handlelisten samler ukas middager og husker avkryssing', async ({ page }) => {
  await page.goto('./#/uke')
  await planDinner(page, monday)
  await planDinner(page, addDays(monday, 1))

  await page.getByRole('navigation', { name: 'Hovedmeny' }).getByRole('link', { name: 'Handleliste' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Handleliste' })).toBeVisible()
  const items = page.locator('.shop-section .shop-item')
  await expect(items.first()).toBeVisible()
  expect(await items.count()).toBeGreaterThan(2)

  const first = items.first()
  const name = (await first.locator('.shop-name').textContent())!
  await first.getByRole('checkbox').check()
  await expect(page.getByText(/^1 av \d+ varer krysset av$/)).toBeVisible()
  await page.waitForTimeout(150)
  await page.reload()
  const again = page.locator('.shop-item', { has: page.locator('.shop-name', { hasText: name }) }).first()
  await expect(again.getByRole('checkbox')).toBeChecked()
})

test('en vare kan markeres som «har hjemme» og legges tilbake', async ({ page }) => {
  await page.goto('./#/uke')
  await planDinner(page, monday)
  await page.goto('./#/handleliste')
  const first = page.locator('.shop-section .shop-item').first()
  const name = (await first.locator('.shop-name').textContent())!
  await first.getByRole('button', { name: `Valg for ${name}` }).click()
  await first.getByRole('button', { name: 'Har hjemme' }).click()
  await expect(page.locator('.shop-section .shop-name', { hasText: new RegExp(`^${name}$`) })).toHaveCount(0)
  await page.locator('.pantry summary').click()
  const row = page.locator('.pantry-item', { hasText: name })
  await row.getByRole('button', { name: 'Legg på listen' }).click()
  await expect(page.locator('.shop-section .shop-name', { hasText: new RegExp(`^${name}$`) })).toHaveCount(1)
})

test('tom uke viser en vei videre', async ({ page }) => {
  await page.goto('./#/handleliste')
  await expect(page.getByText('Ingen måltider er planlagt denne uka.')).toBeVisible()
})
