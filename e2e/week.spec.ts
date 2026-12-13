import { expect, test, type Page } from '@playwright/test'
import { formatDayLabel, toDateKey, weekStart } from '../src/core/dates'

const monday = weekStart(toDateKey(new Date()))
const mondayLabel = formatDayLabel(monday)

async function setGoal(page: Page, goal: string) {
  await page.goto('./#/innstillinger')
  await page.getByLabel('Proteinmål').fill(goal)
  await page.waitForTimeout(150)
}

function proteinOf(text: string | null): number {
  return Number(text!.replace(/[^\d]/g, ''))
}

test('planlegg en middag fra forslagene og endre min porsjon', async ({ page }) => {
  await setGoal(page, '100')
  await page.goto('./#/uke')
  const day = page.getByRole('region', { name: mondayLabel })
  await expect(day.getByText('0 / 100 g')).toBeVisible()

  await day.getByRole('link', { name: `Legg til middag ${mondayLabel}` }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Velg middag' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Forslag for å nå målet (mangler 100 g)' })).toBeVisible()
  const first = page.getByRole('list', { name: 'Forslag' }).getByRole('button').first()
  const x = proteinOf(await first.locator('.rc-protein strong').textContent())
  expect(x).toBeGreaterThan(0)
  await first.click()

  await expect(page.getByRole('heading', { level: 1, name: /^Uke/ })).toBeVisible()
  await expect(day.locator('.pb-protein')).toHaveText(`${x} / 100 g`)

  await day.locator('.meal-row').first().click()
  const more = page.getByRole('button', { name: 'Min porsjon: mer' })
  for (let i = 0; i < 4; i++) await more.click()
  await expect(page.getByRole('group', { name: 'Min porsjon' }).locator('output')).toHaveText('2')
  await expect(page.getByText('Din porsjon (2)')).toBeVisible()

  await page.getByRole('navigation', { name: 'Hovedmeny' }).getByRole('link', { name: 'Uke' }).click()
  const doubled = proteinOf(await day.locator('.pb-protein strong').textContent())
  expect(Math.abs(doubled - 2 * x)).toBeLessThanOrEqual(1)
})

test('et måltid med en oppskrift som mangler vises og kan fjernes', async ({ page }) => {
  await page.goto('./#/uke')
  await expect(page.getByRole('region', { name: mondayLabel })).toBeVisible()
  await page.evaluate(
    (date) =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open('matapp')
        req.onerror = () => reject(req.error)
        req.onsuccess = () => {
          const tx = req.result.transaction('plannedMeals', 'readwrite')
          tx.objectStore('plannedMeals').put({ id: 'borte', date, slotId: 'lunsj', recipeId: 'own-finnes-ikke', cookPortions: 1, myPortion: 1 })
          tx.oncomplete = () => resolve()
          tx.onerror = () => reject(tx.error)
        }
      }),
    monday,
  )
  await page.reload()
  const day = page.getByRole('region', { name: mondayLabel })
  await expect(day.getByText('Oppskriften finnes ikke lenger')).toBeVisible()
  await expect(day.locator('.pb-protein')).toHaveText('0 / 150 g')
  await day.getByRole('button', { name: 'Fjern' }).click()
  await expect(day.getByText('Oppskriften finnes ikke lenger')).toHaveCount(0)
})

test('ukenavigasjon går fram og tilbake', async ({ page }) => {
  await page.goto('./#/uke')
  const title = page.getByRole('heading', { level: 1 })
  const now = await title.textContent()
  await page.getByRole('button', { name: 'Neste uke' }).click()
  await expect(title).not.toHaveText(now!)
  await page.getByRole('button', { name: 'I dag' }).click()
  await expect(title).toHaveText(now!)
})

test('måltidsnavnet får plass i bredden på ukekortet', async ({ page }) => {
  await page.goto('./#/uke')
  const day = page.getByRole('region', { name: mondayLabel })
  await day.getByRole('link', { name: `Legg til middag ${mondayLabel}` }).click()
  await page.getByRole('list', { name: 'Forslag' }).getByRole('button').first().click()
  const title = day.locator('.meal-title').first()
  await expect(title).toBeVisible()
  const box = (await title.boundingBox())!
  // iPhone 13 er 390 px bred; navnet skal ha mer enn halve bredden.
  expect(box.width).toBeGreaterThan(195)
})

test('porsjonsvelgeren ved ingrediensene har synlig navn', async ({ page }) => {
  await page.goto('./#/uke')
  const day = page.getByRole('region', { name: mondayLabel })
  await day.getByRole('link', { name: `Legg til middag ${mondayLabel}` }).click()
  await page.getByRole('list', { name: 'Forslag' }).getByRole('button').first().click()
  await day.locator('.meal-row').first().click()
  await expect(page.getByText('Lages til', { exact: true })).toBeVisible()

  await page.goto('./#/bibliotek')
  await page.getByRole('list', { name: 'Oppskrifter' }).getByRole('link').first().click()
  await expect(page.getByText('Porsjoner', { exact: true })).toBeVisible()
})
