import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useId, useState, type ReactNode } from 'react'
import { formatDayLabel, weekStart } from '../../core/dates'
import { formatAmount, scaleIngredient } from '../../core/format'
import { scaleNutrients } from '../../core/nutrition'
import { formatNumber } from '../../core/numbers'
import { CATEGORY_LABEL, MAIN_PROTEIN_LABEL } from '../../core/recipe-rules'
import type { PlannedMeal, Recipe } from '../../core/types'
import { db } from '../../db/db'
import { removeMeal, updateMeal } from '../../db/plan-repo'
import { removePhoto, setPhoto } from '../../db/photos-repo'
import { deleteOwnRecipe } from '../../db/recipes-repo'
import { foods } from '../../data/foods'
import { NutritionRow } from '../components/NutritionRow'
import { Stepper } from '../components/Stepper'
import { ProteinMark } from '../components/RecipeThumb'
import { SwapSheet } from '../components/SwapSheet'
import { perServing, usePhotoUrl, useRecipe } from '../hooks'
import { downscaleImage } from '../image'
import { navigate, toHash, useRoute } from '../router'

function BackLink() {
  return (
    <a
      className="back"
      href={toHash({ name: 'bibliotek' })}
      onClick={(e) => {
        if (window.history.length > 1) {
          e.preventDefault()
          window.history.back()
        }
      }}
    >
      ‹ Tilbake
    </a>
  )
}

export interface PortionControl {
  value: number
  onChange(v: number): void
  label: string
  step: number
  min: number
  max: number
}

export function RecipeView({
  recipe,
  myPortion = 1,
  portions: controlled,
  extra,
  mealId,
}: {
  recipe: Recipe
  myPortion?: number
  portions?: PortionControl
  extra?: ReactNode
  mealId?: string
}) {
  const [swapIndex, setSwapIndex] = useState<number | null>(null)
  const photoUrl = usePhotoUrl(recipe.id)
  const [local, setLocal] = useState(recipe.servings)
  useEffect(() => setLocal(recipe.servings), [recipe.id, recipe.servings])
  const portions: PortionControl = controlled ?? { value: local, onChange: setLocal, label: 'Porsjoner', step: 0.5, min: 0.5, max: 24 }
  const factor = portions.value / recipe.servings
  const per = perServing(recipe)

  return (
    <article className="recipe">
      {photoUrl ? <img className="recipe-photo" src={photoUrl} alt={`Bilde av ${recipe.title}`} /> : null}
      <div className="recipe-hero">
        <div>
          <h1>{recipe.title}</h1>
          <p className="recipe-meta">
            <span className="meta-protein">
              <ProteinMark mainProtein={recipe.mainProtein} dot />
              {MAIN_PROTEIN_LABEL[recipe.mainProtein]}
            </span>
            <span>{CATEGORY_LABEL[recipe.category]}</span>
            <span>{recipe.minutes} min</span>
            {recipe.source === 'egen' ? <span className="rc-own">Min versjon</span> : null}
          </p>
        </div>
      </div>

      {extra}

      <section className="panel nutrition" aria-label="Næringsverdier">
        <NutritionRow label="Per porsjon" n={per} />
        {myPortion !== 1 ? <NutritionRow label={`Din porsjon (${formatNumber(myPortion, 2)})`} n={scaleNutrients(per, myPortion)} /> : null}
      </section>

      <section>
        <h2 className="section-title">Ingredienser</h2>
        <div className="row-between portions-row">
          <span>{portions.label}</span>
          <Stepper
            label={portions.label}
            value={portions.value}
            step={portions.step}
            min={portions.min}
            max={portions.max}
            onChange={portions.onChange}
          />
        </div>
        <ul className="list ingredients">
          {recipe.ingredients.map((ing, i) => {
            const scaled = scaleIngredient(ing, factor)
            const food = foods.get(ing.foodId)
            return (
              <li key={`${ing.foodId}-${i}`} data-qty={scaled.qty} data-unit={scaled.unit}>
                <button type="button" className="ing-btn" aria-label={`Bytt ${food?.name ?? 'ingrediens'}`} onClick={() => setSwapIndex(i)}>
                  <span className="ing-amount num">{formatAmount(scaled.qty, scaled.unit)}</span>
                  <span className="ing-name">
                    {food?.name ?? 'Ukjent matvare'}
                    {ing.note ? <span className="muted">, {ing.note}</span> : null}
                  </span>
                  <span className="ing-swap" aria-hidden="true">
                    Bytt
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section>
        <h2 className="section-title">Slik gjør du</h2>
        <ol className="steps">
          {recipe.steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      </section>

      <PhotoControls recipeId={recipe.id} hasPhoto={Boolean(photoUrl)} />

      {recipe.source === 'egen' ? <OwnActions recipe={recipe} mealId={mealId} /> : null}

      {swapIndex != null ? (
        <SwapSheet
          recipe={recipe}
          index={swapIndex}
          factor={factor}
          myPortion={myPortion}
          mealId={mealId}
          onClose={() => setSwapIndex(null)}
          onDone={(next) => {
            setSwapIndex(null)
            if (next.id !== recipe.id) navigate({ name: 'oppskrift', params: { id: next.id }, query: mealId ? { meal: mealId } : {} })
          }}
        />
      ) : null}

      {recipe.tags.length ? (
        <p className="tags">
          {recipe.tags.map((t) => (
            <span key={t} className="tag">
              {t}
            </span>
          ))}
        </p>
      ) : null}
    </article>
  )
}

function PhotoControls({ recipeId, hasPhoto }: { recipeId: string; hasPhoto: boolean }) {
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle')
  const inputId = useId()
  async function onFile(file: File | undefined) {
    if (!file) return
    setState('busy')
    try {
      await setPhoto(recipeId, await downscaleImage(file))
      setState('idle')
    } catch {
      setState('error')
    }
  }
  return (
    <section className="photo-controls" aria-label="Bilde">
      <input
        id={inputId}
        className="sr-only"
        type="file"
        accept="image/*"
        onChange={(e) => {
          onFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <label htmlFor={inputId} className="btn" aria-disabled={state === 'busy'}>
        {state === 'busy' ? 'Lagrer bildet …' : hasPhoto ? 'Bytt bilde' : 'Legg til bilde'}
      </label>
      {hasPhoto ? (
        <button type="button" className="btn btn-quiet danger-text" onClick={() => removePhoto(recipeId)}>
          Fjern bilde
        </button>
      ) : null}
      {state === 'error' ? <p className="field-error">Bildet kunne ikke leses. Prøv et annet bilde.</p> : null}
    </section>
  )
}

function OwnActions({ recipe, mealId }: { recipe: Recipe; mealId?: string }) {
  async function remove() {
    const used = await db.plannedMeals.filter((m) => m.recipeId === recipe.id).count()
    const question = used
      ? `Brukes i ${used} ${used === 1 ? 'måltid' : 'måltider'} i planen – de fjernes også. Slette din versjon?`
      : 'Slette din versjon? Originalen i biblioteket blir liggende.'
    if (!window.confirm(question)) return
    await deleteOwnRecipe(recipe.id)
    if (mealId || !recipe.baseRecipeId) navigate({ name: mealId ? 'uke' : 'bibliotek' })
    else navigate({ name: 'oppskrift', params: { id: recipe.baseRecipeId } })
  }
  return (
    <div className="own-actions">
      {recipe.baseRecipeId ? (
        <a className="btn" href={toHash({ name: 'oppskrift', params: { id: recipe.baseRecipeId } })}>
          Se originalen
        </a>
      ) : null}
      <button type="button" className="btn btn-danger" onClick={remove}>
        Slett min versjon
      </button>
    </div>
  )
}

function MealPanel({ meal }: { meal: PlannedMeal }) {
  return (
    <section className="panel meal-panel" aria-label="I planen">
      <p className="meal-when">
        I planen {formatDayLabel(meal.date).toLowerCase()}
      </p>
      <div className="row-between">
        <span>Min porsjon</span>
        <Stepper
          label="Min porsjon"
          value={meal.myPortion}
          step={0.25}
          min={0.25}
          max={4}
          onChange={(myPortion) =>
            // Andres porsjoner står fast: lages-til følger endringen i min porsjon.
            updateMeal(meal.id, { myPortion, cookPortions: Math.max(myPortion, meal.cookPortions + (myPortion - meal.myPortion)) })
          }
        />
      </div>
      <button
        type="button"
        className="btn btn-danger"
        onClick={async () => {
          await removeMeal(meal.id)
          navigate({ name: 'uke', query: { uke: weekStart(meal.date) } })
        }}
      >
        Fjern fra planen
      </button>
    </section>
  )
}

export function RecipeScreen() {
  const route = useRoute()
  const recipe = useRecipe(route.params.id)
  const mealId = route.query.meal
  const meal = useLiveQuery(async () => (mealId ? ((await db.plannedMeals.get(mealId)) ?? null) : null), [mealId])

  return (
    <main className="screen">
      <nav className="topbar">
        <BackLink />
      </nav>
      {recipe === undefined ? null : recipe === null ? (
        <div className="empty">
          <h1 className="h-missing">Oppskriften finnes ikke lenger</h1>
          <p>Den kan ha blitt slettet. Finn en annen i biblioteket.</p>
          <a className="btn" href={toHash({ name: 'bibliotek' })}>
            Gå til biblioteket
          </a>
        </div>
      ) : meal === undefined ? null : meal ? (
        <RecipeView
          recipe={recipe}
          myPortion={meal.myPortion}
          mealId={meal.id}
          extra={<MealPanel meal={meal} />}
          portions={{
            value: meal.cookPortions,
            onChange: (cookPortions) => updateMeal(meal.id, { cookPortions }),
            label: 'Lages til',
            step: 1,
            min: 1,
            max: 20,
          }}
        />
      ) : (
        <RecipeView recipe={recipe} />
      )}
    </main>
  )
}
