import { useDeferredValue, useMemo, useState, type ReactNode } from 'react'
import { filterRecipes, type RecipeFilter } from '../../core/library-filter'
import { CATEGORIES, CATEGORY_LABEL, MAIN_PROTEINS, MAIN_PROTEIN_LABEL } from '../../core/recipe-rules'
import type { Recipe } from '../../core/types'
import { foods } from '../../data/foods'
import { RecipeCard } from '../components/RecipeCard'
import { ScreenHead } from '../components/ScreenHead'
import { perServing, useAllRecipes, usePhotoIds } from '../hooks'
import { useLiveQuery } from 'dexie-react-hooks'
import { formatDayLabel, weekStart } from '../../core/dates'
import { formatNumber } from '../../core/numbers'
import { dayTotals, goalProgress, slotsFor, suggestRecipes } from '../../core/plan'
import type { Slot } from '../../core/types'
import { db } from '../../db/db'
import { addMeal, mealsForWeek } from '../../db/plan-repo'
import { useSettings } from '../hooks'
import { navigate, toHash, useRoute } from '../router'

// Filteret huskes mens appen er åpen, så det står likt når du går tilbake fra en oppskrift.
let remembered: RecipeFilter = {}

export interface LibraryPickerProps {
  /** Når satt, velger et trykk på et kort oppskriften i stedet for å åpne den. */
  onPick?: (recipe: Recipe) => void
  initialFilter?: RecipeFilter
  title?: string
  sub?: string
  head?: ReactNode
  intro?: ReactNode
  order?: (recipes: Recipe[]) => Recipe[]
}

export function LibraryList({ onPick, initialFilter, title = 'Bibliotek', sub, head, intro, order }: LibraryPickerProps) {
  const recipes = useAllRecipes()
  const photos = usePhotoIds()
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
      {intro}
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
                hasPhoto={photos?.has(r.id)}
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
  const route = useRoute()
  if (route.query.date && route.query.slot) return <PickerScreen date={route.query.date} slotId={route.query.slot} />
  return <LibraryList />
}

function PickerScreen({ date, slotId }: { date: string; slotId: string }) {
  const settings = useSettings()
  const ws = weekStart(date)
  const meals = useLiveQuery(() => mealsForWeek(ws), [ws])
  const override = useLiveQuery(async () => (await db.dayOverrides.get(date)) ?? null, [date])
  const recipes = useAllRecipes()
  const photos = usePhotoIds()
  const [busy, setBusy] = useState(false)

  const ready = settings && meals && override !== undefined && recipes
  const slot: Slot | undefined = ready
    ? slotsFor(date, settings, override ? [override] : []).find((s) => s.id === slotId)
    : undefined
  const recipesById = useMemo(() => new Map((recipes ?? []).map((r) => [r.id, r])), [recipes])
  const initialFilter = useMemo(() => (slot ? { category: slot.category } : {}), [slot?.category])

  if (!ready) return <main className="screen" />
  if (!slot) {
    return (
      <main className="screen">
        <ScreenHead title="Måltidet finnes ikke" />
        <p>Dette måltidet er ikke lenger en del av dagen.</p>
        <a className="btn" href={toHash({ name: 'uke' })}>
          Tilbake til uka
        </a>
      </main>
    )
  }

  const { nutrients } = dayTotals(date, meals, recipesById, foods)
  // Under et halvt gram regnes som nådd, ellers står det «mangler 0 g».
  const rawGap = goalProgress(nutrients, settings).gap
  const gap = Math.round(rawGap) > 0 ? rawGap : 0
  const suggestions = suggestRecipes({
    gapProtein: gap,
    slot,
    myPortion: slot.myPortion,
    recipes,
    foods,
    excludeIds: meals.map((m) => m.recipeId),
  })

  const pick = async (r: Recipe) => {
    if (busy) return
    setBusy(true)
    await addMeal(date, slot.id, r.id)
    navigate({ name: 'uke', query: { uke: ws } })
  }

  const back = (
    <a className="btn btn-quiet" href={toHash({ name: 'uke', query: { uke: ws } })}>
      Avbryt
    </a>
  )

  return (
    <LibraryList
      key={`${date}-${slotId}`}
      onPick={pick}
      initialFilter={initialFilter}
      title={`Velg ${slot.name.toLowerCase()}`}
      sub={formatDayLabel(date)}
      head={back}
      intro={
        <section className="suggestions" aria-labelledby="forslag-tittel">
          <h2 id="forslag-tittel" className="section-title">
            {gap > 0
              ? `Forslag for å nå målet (mangler ${formatNumber(gap, 0)} g)`
              : 'Du har nådd målet. Her er de mest proteinrike.'}
          </h2>
          <ul className="list recipe-list" aria-label="Forslag">
            {suggestions.map((r) => (
              <li key={r.id}>
                <RecipeCard recipe={r} perServing={perServing(r)} hasPhoto={photos?.has(r.id)} onSelect={() => pick(r)} />
              </li>
            ))}
          </ul>
          <h2 className="section-title">Alle oppskrifter</h2>
        </section>
      }
    />
  )
}
