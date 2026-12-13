import { useEffect, useState } from 'react'
import { formatAmount, scaleIngredient } from '../../core/format'
import { scaleNutrients } from '../../core/nutrition'
import { formatNumber } from '../../core/numbers'
import { CATEGORY_LABEL } from '../../core/recipe-rules'
import type { Recipe } from '../../core/types'
import { foods } from '../../data/foods'
import { NutritionRow } from '../components/NutritionRow'
import { Stepper } from '../components/Stepper'
import { Swatch } from '../components/Swatch'
import { perServing, useRecipe } from '../hooks'
import { toHash, useRoute } from '../router'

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

export function RecipeView({ recipe, myPortion = 1, initialPortions }: { recipe: Recipe; myPortion?: number; initialPortions?: number }) {
  const [portions, setPortions] = useState(initialPortions ?? recipe.servings)
  useEffect(() => setPortions(initialPortions ?? recipe.servings), [recipe.id, recipe.servings, initialPortions])
  const factor = portions / recipe.servings
  const per = perServing(recipe)

  return (
    <article className="recipe">
      <div className="recipe-hero">
        <Swatch mainProtein={recipe.mainProtein} size={72} />
        <div>
          <h1>{recipe.title}</h1>
          <p className="recipe-meta">
            <span>{CATEGORY_LABEL[recipe.category]}</span>
            <span>{recipe.minutes} min</span>
            {recipe.source === 'egen' ? <span className="rc-own">Min versjon</span> : null}
          </p>
        </div>
      </div>

      <section className="panel nutrition" aria-label="Næringsverdier">
        <NutritionRow label="Per porsjon" n={per} />
        {myPortion !== 1 ? <NutritionRow label={`Din porsjon (${formatNumber(myPortion, 2)})`} n={scaleNutrients(per, myPortion)} /> : null}
      </section>

      <section>
        <div className="row-between section-title-row">
          <h2 className="section-title">Ingredienser</h2>
          <Stepper label="Porsjoner" value={portions} step={0.5} min={0.5} max={24} onChange={setPortions} />
        </div>
        <ul className="list ingredients">
          {recipe.ingredients.map((ing, i) => {
            const scaled = scaleIngredient(ing, factor)
            const food = foods.get(ing.foodId)
            return (
              <li key={`${ing.foodId}-${i}`} data-qty={scaled.qty} data-unit={scaled.unit}>
                <span className="ing-amount num">{formatAmount(scaled.qty, scaled.unit)}</span>
                <span className="ing-name">
                  {food?.name ?? 'Ukjent matvare'}
                  {ing.note ? <span className="muted">, {ing.note}</span> : null}
                </span>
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

export function RecipeScreen() {
  const route = useRoute()
  const recipe = useRecipe(route.params.id)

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
      ) : (
        <RecipeView recipe={recipe} />
      )}
    </main>
  )
}
