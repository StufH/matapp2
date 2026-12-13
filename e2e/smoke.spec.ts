import { expect, test } from '@playwright/test'

test('appen starter på uka og kan bytte til biblioteket', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1, name: 'Uke' })).toBeVisible()
  await page.getByRole('navigation', { name: 'Hovedmeny' }).getByRole('link', { name: 'Bibliotek' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Bibliotek' })).toBeVisible()
})
