import { useDeferredValue, useMemo, useState, type ReactNode } from 'react'
import { filterRecipes, type RecipeFilter } from '../../core/library-filter'
import { CATEGORIES, CATEGORY_LABEL, MAIN_PROTEINS, MAIN_PROTEIN_LABEL } from '../../core/recipe-rules'
import type { Recipe } from '../../core/types'
import { foods } from '../../data/foods'
import { RecipeCard } from '../components/RecipeCard'
import { ScreenHead } from '../components/ScreenHead'
import { perServing, useAllRecipes } from '../hooks'
import { toHash } from '../router'

// Filteret huskes mens appen er åpen, så det står likt når du går tilbake fra en oppskrift.
let remembered: RecipeFilter = {}

export interface LibraryPickerProps {
  /** Når satt, velger et trykk på et kort oppskriften i stedet for å åpne den. */
  onPick?: (recipe: Recipe) => void
  initialFilter?: RecipeFilter
  title?: string
  sub?: string
  head?: ReactNode
  order?: (recipes: Recipe[]) => Recipe[]
  photoUrl?: (recipe: Recipe) => string | undefined
}

export function LibraryList({ onPick, initialFilter, title = 'Bibliotek', sub, head, order, photoUrl }: LibraryPickerProps) {
  const recipes = useAllRecipes()
  const [filter, setFilterState] = useState<RecipeFilter>(initialFilter ?? remembered)
  const setFilter = (f: RecipeFilter) => {
    setFilterState(f)
    if (!onPick) remembered = f
  }
  const deferred = useDeferredValue(filter)
  const results = useMemo(() => {
    if (!recipes) return []
    const r = filterRecipes(recipes, deferred, foods)
    return order ? order(r) : r
  }, [recipes, deferred, order])

  const toggle = <K extends keyof RecipeFilter>(key: K, value: RecipeFilter[K]) =>
    setFilter({ ...filter, [key]: filter[key] === value ? undefined : value })

  return (
    <main className="screen">
      <ScreenHead title={title} sub={sub ?? (recipes ? `${results.length} av ${recipes.length} oppskrifter` : undefined)}>
        {head}
      </ScreenHead>
      <input
        className="search"
        type="search"
        placeholder="Søk etter rett eller ingrediens"
        aria-label="Søk i oppskrifter"
        value={filter.query ?? ''}
        onChange={(e) => setFilter({ ...filter, query: e.target.value })}
      />
      <div className="chips" role="group" aria-label="Måltidstype">
        {CATEGORIES.map((c) => (
          <button key={c} type="button" className="chip" aria-pressed={filter.category === c} onClick={() => toggle('category', c)}>
            {CATEGORY_LABEL[c]}
          </button>
        ))}
        <button type="button" className="chip" aria-pressed={filter.maxMinutes === 30} onClick={() => toggle('maxMinutes', 30)}>
          Under 30 min
        </button>
        <button type="button" className="chip" aria-pressed={filter.minProtein === 30} onClick={() => toggle('minProtein', 30)}>
          Minst 30 g protein
        </button>
      </div>
      <div className="chips" role="group" aria-label="Hovedprotein">
        {MAIN_PROTEINS.map((p) => (
          <button key={p} type="button" className="chip" aria-pressed={filter.mainProtein === p} onClick={() => toggle('mainProtein', p)}>
            {MAIN_PROTEIN_LABEL[p]}
          </button>
        ))}
      </div>

      {recipes && results.length === 0 ? (
        <div className="empty">
          <p>Ingen oppskrifter passer. Prøv et annet søk eller fjern et filter.</p>
          <button type="button" className="btn" onClick={() => setFilter({})}>
            Fjern filtrene
          </button>
        </div>
      ) : (
        <ul className="list recipe-list" aria-label="Oppskrifter">
          {results.map((r) => (
            <li key={r.id}>
              <RecipeCard
                recipe={r}
                perServing={perServing(r)}
                photoUrl={photoUrl?.(r)}
                href={onPick ? undefined : toHash({ name: 'oppskrift', params: { id: r.id } })}
                onSelect={onPick ? () => onPick(r) : undefined}
              />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export function LibraryScreen() {
  return <LibraryList />
}
