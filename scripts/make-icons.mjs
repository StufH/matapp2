// Gjør public/icon.svg om til PNG-ikoner med Playwright-chromiumen.
// Kjør: node scripts/make-icons.mjs
import { chromium } from '@playwright/test'
import { readFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const svg = await readFile(`${root}public/icon.svg`, 'utf8')
const targets = [
  { size: 180, file: 'apple-touch-icon-180.png' },
  { size: 192, file: 'icon-192.png' },
  { size: 512, file: 'icon-512.png' },
]

await mkdir(`${root}public/icons`, { recursive: true })
const browser = await chromium.launch()
try {
  for (const { size, file } of targets) {
    const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 })
    const sized = svg.replace(/width="\d+" height="\d+"/, `width="${size}" height="${size}"`)
    await page.setContent(`<html><body style="margin:0">${sized}</body></html>`)
    await page.screenshot({ path: `${root}public/icons/${file}`, clip: { x: 0, y: 0, width: size, height: size } })
    await page.close()
    console.log(`public/icons/${file} (${size}×${size})`)
  }
} finally {
  await browser.close()
}
