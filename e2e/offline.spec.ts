import { expect, test } from '@playwright/test'

test('appen virker uten nett etter første lasting', async ({ page, context }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^Uke \d+$/)
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^Uke \d+$/)

  await page.getByRole('link', { name: 'Bibliotek' }).click()
  await page.getByRole('searchbox', { name: 'Søk i oppskrifter' }).fill('kylling')
  const hits = page.getByRole('list', { name: 'Oppskrifter' }).getByRole('link')
  await expect(hits.first()).toContainText(/kylling/i)

  const fontLoaded = await page.evaluate(async () => {
    await document.fonts.ready
    return [...document.fonts].some((f) => f.family.includes('Schibsted') && f.status === 'loaded')
  })
  expect(fontLoaded).toBe(true)
})

test('manifestet beskriver en installerbar app', async ({ page }) => {
  await page.goto('./')
  const href = await page.locator('link[rel="manifest"]').getAttribute('href')
  expect(href).toBeTruthy()
  const res = await page.request.get(new URL(href!, page.url()).toString())
  expect(res.ok()).toBe(true)
  const manifest = await res.json()
  expect(manifest).toMatchObject({
    name: 'Matapp',
    lang: 'nb',
    start_url: '/matapp/',
    scope: '/matapp/',
    display: 'standalone',
  })
  const sizes = manifest.icons.map((i: { sizes: string }) => i.sizes)
  expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']))
  for (const icon of manifest.icons) {
    const r = await page.request.get(new URL(icon.src, new URL(href!, page.url())).toString())
    expect(r.ok(), icon.src).toBe(true)
  }
  const touch = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href')
  const t = await page.request.get(new URL(touch!, page.url()).toString())
  expect(t.ok()).toBe(true)
})
