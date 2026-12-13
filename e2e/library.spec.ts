import { expect, test } from '@playwright/test'
import { formatAmount } from '../src/core/format'
import type { Unit } from '../src/core/types'

test('søk på laks, åpne en oppskrift og doble porsjonene', async ({ page }) => {
  await page.goto('./#/bibliotek')
  await page.getByRole('searchbox', { name: 'Søk i oppskrifter' }).fill('laks')
  const first = page.getByRole('list', { name: 'Oppskrifter' }).getByRole('link').first()
  await expect(first).toContainText(/laks/i)
  await first.click()

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const portions = page.getByRole('group', { name: 'Porsjoner' }).locator('output')
  const start = Number((await portions.textContent())!.replace(',', '.'))
  const ing = page.locator('.ingredients li').first()
  const qty = Number(await ing.getAttribute('data-qty'))
  const unit = (await ing.getAttribute('data-unit')) as Unit

  const more = page.getByRole('button', { name: 'Porsjoner: mer' })
  for (let i = 0; i < start / 0.5; i++) await more.click()

  await expect(portions).toHaveText(String(start * 2))
  await expect(ing.locator('.ing-amount')).toHaveText(formatAmount(qty * 2, unit))
})

test('filterbrikkene snevrer inn listen', async ({ page }) => {
  await page.goto('./#/bibliotek')
  const counter = page.locator('.screen-head .sub')
  await expect(counter).toHaveText(/^(\d+) av \1 oppskrifter$/)
  const all = Number((await counter.textContent())!.split(' ')[0])
  await page.getByRole('button', { name: 'Middag', exact: true }).click()
  await page.getByRole('button', { name: 'Under 30 min' }).click()
  await expect(counter).not.toHaveText(/^220 av/)
  const shown = Number((await counter.textContent())!.split(' ')[0])
  expect(shown).toBeGreaterThan(0)
  expect(shown).toBeLessThan(all)
  await expect(page.getByRole('list', { name: 'Oppskrifter' }).getByRole('listitem')).toHaveCount(shown)
})

test('en oppskrift som ikke finnes gir en tydelig melding', async ({ page }) => {
  await page.goto('./#/oppskrift/own-finnes-ikke')
  await expect(page.getByRole('heading', { name: 'Oppskriften finnes ikke lenger' })).toBeVisible()
})
