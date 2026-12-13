// Laster ned Matvaretabellen (Mattilsynet) til data/raw/. Kilde: www.matvaretabellen.no
import { mkdir, writeFile } from 'node:fs/promises'

const SOURCE = 'https://www.matvaretabellen.no/api/nb/foods.json'
const OUT = new URL('../data/raw/matvaretabellen-foods.json', import.meta.url)

const res = await fetch(SOURCE)
if (!res.ok) throw new Error(`Nedlasting feilet: ${res.status}`)
const text = await res.text()
await mkdir(new URL('../data/raw/', import.meta.url), { recursive: true })
await writeFile(OUT, text)
console.log(`Lagret ${JSON.parse(text).foods.length} matvarer til ${OUT.pathname}`)
