import type { Recipe } from '../core/types'

const collator = new Intl.Collator('nb')

type RawRecipe = Omit<Recipe, 'source' | 'baseRecipeId'>

export function loadLibrary(modules: Record<string, unknown>): Recipe[] {
  const recipes: Recipe[] = []
  for (const [path, data] of Object.entries(modules)) {
    const name = path.split('/').pop() ?? ''
    if (name.startsWith('_') || !Array.isArray(data)) continue
    for (const r of data as RawRecipe[]) recipes.push({ ...r, id: `lib-${r.id}`, source: 'bibliotek' })
  }
  return recipes.sort((a, b) => collator.compare(a.title, b.title))
}

export const libraryRecipes: Recipe[] = loadLibrary(
  import.meta.glob('/data/recipes/*.json', { eager: true, import: 'default' }),
)

export const libraryById: Map<string, Recipe> = new Map(libraryRecipes.map((r) => [r.id, r]))
