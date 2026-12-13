// Validerer oppskriftsfilene i data/recipes/. Bruk: npx tsx scripts/validate-recipes.ts [filer…]
import { readdirSync, readFileSync } from 'node:fs'
import { basename, join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { recipeNutrition } from '../src/core/nutrition'
import { CATEGORY_RULES } from '../src/core/recipe-rules'
import { LibraryRecipeInput } from '../src/core/recipe-schema'
import { gramsFor } from '../src/core/units'
import type { Category, FoodIndex, Recipe } from '../src/core/types'

export interface RecipeIssue {
  file: string
  recipeId?: string
  message: string
}

export interface ValidationReport {
  issues: RecipeIssue[]
  count: number
  byCategory: Record<Category, number>
  byMainProtein: Record<string, number>
}

function normTitle(t: string): string {
  return t.toLocaleLowerCase('nb').replace(/\s+/g, ' ').trim()
}

export function validateRecipeFiles(files: { file: string; data: unknown }[], foods: FoodIndex): ValidationReport {
  const issues: RecipeIssue[] = []
  const byCategory: Record<Category, number> = { frokost: 0, lunsj: 0, middag: 0, snacks: 0 }
  const byMainProtein: Record<string, number> = {}
  const seenIds = new Set<string>()
  const seenTitles = new Set<string>()
  let count = 0

  for (const { file, data } of files) {
    if (!Array.isArray(data)) {
      issues.push({ file, message: 'filen må være en JSON-liste med oppskrifter' })
      continue
    }
    data.forEach((raw, index) => {
      const add = (message: string, recipeId?: string) => issues.push({ file, recipeId, message })
      const parsed = LibraryRecipeInput.safeParse(raw)
      const rawId = (raw as { id?: unknown })?.id
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          add(`skjema (oppskrift ${index + 1}): ${issue.path.join('.')}: ${issue.message}`, typeof rawId === 'string' ? rawId : undefined)
        }
        return
      }
      const r = parsed.data
      count++
      byCategory[r.category as Category]++
      byMainProtein[r.mainProtein] = (byMainProtein[r.mainProtein] ?? 0) + 1

      if (seenIds.has(r.id)) add(`duplikat id: ${r.id}`, r.id)
      seenIds.add(r.id)
      const t = normTitle(r.title)
      if (seenTitles.has(t)) add(`duplikat tittel: ${r.title}`, r.id)
      seenTitles.add(t)

      let resolvable = true
      const used = new Set<string>()
      for (const ing of r.ingredients) {
        const food = foods.get(ing.foodId)
        if (!food) {
          add(`ukjent foodId ${ing.foodId}`, r.id)
          resolvable = false
          continue
        }
        if (!food.cooking) add(`matvare ikke i kokelisten: ${food.name} (${food.id})`, r.id)
        if (used.has(food.id)) add(`samme matvare flere ganger: ${food.name}`, r.id)
        used.add(food.id)
        if (gramsFor(food, ing.qty, ing.unit as Recipe['ingredients'][number]['unit']) == null) {
          add(`enhet ${ing.unit} kan ikke regnes om for ${food.name} (${food.id})`, r.id)
          resolvable = false
        }
      }
      if (!resolvable) return

      const recipe: Recipe = { ...(r as Omit<Recipe, 'source'>), source: 'bibliotek' }
      const { perServing } = recipeNutrition(recipe, foods)
      const rules = CATEGORY_RULES[recipe.category]
      const protein = Math.round(perServing.protein)
      const kcal = Math.round(perServing.kcal)
      if (perServing.protein < rules.minProtein) add(`protein ${protein} g < ${rules.minProtein} g per porsjon`, r.id)
      if (perServing.kcal < rules.kcal[0] || perServing.kcal > rules.kcal[1]) {
        add(`kcal ${kcal} utenfor ${rules.kcal[0]}–${rules.kcal[1]} per porsjon`, r.id)
      }
    })
  }
  return { issues, count, byCategory, byMainProtein }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { foods } = await import('../src/data/foods')
  const dir = resolve(import.meta.dirname, '../data/recipes')
  const all = readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('_')).map((f) => join(dir, f))
  const requested = process.argv.slice(2).map((f) => resolve(f))
  const paths = [...new Set([...all, ...requested])]
  const files = paths.map((p) => {
    const file = relative(process.cwd(), p)
    try {
      return { file, data: JSON.parse(readFileSync(p, 'utf8')) as unknown }
    } catch (e) {
      return { file, data: `ugyldig JSON: ${(e as Error).message}` }
    }
  })
  const report = validateRecipeFiles(files, foods)
  const wanted = requested.length ? new Set(requested.map((p) => relative(process.cwd(), p))) : null
  const shown = wanted ? report.issues.filter((i) => wanted.has(i.file)) : report.issues
  for (const i of shown) console.log(`${basename(i.file)}${i.recipeId ? ` [${i.recipeId}]` : ''}: ${i.message}`)
  console.log(`\n${shown.length} issues. ${report.count} oppskrifter totalt.`)
  console.log('Per kategori:', JSON.stringify(report.byCategory))
  console.log('Per hovedprotein:', JSON.stringify(report.byMainProtein))
  process.exit(shown.length ? 1 : 0)
}
