import { useState } from 'react'
import { formatDayLabel } from '../../core/dates'
import { formatNumber } from '../../core/numbers'
import { dayTotals, goalProgress, mealMyNutrients } from '../../core/plan'
import type { PlannedMeal, Recipe, Settings, Slot } from '../../core/types'
import { foods } from '../../data/foods'
import { clearDayOverride, removeMeal, setDayOverride } from '../../db/plan-repo'
import { toHash } from '../router'
import { ProteinBar } from './ProteinBar'
import { SlotEditor } from './SlotEditor'
import { RecipeThumb } from './RecipeThumb'

interface Props {
  date: string
  slots: Slot[]
  hasOverride: boolean
  meals: PlannedMeal[]
  recipesById: Map<string, Recipe>
  settings: Settings
  isToday: boolean
  photoIds?: Set<string>
}

function MealRow({ meal, recipe, hasPhoto }: { meal: PlannedMeal; recipe?: Recipe; hasPhoto?: boolean }) {
  if (!recipe) {
    return (
      <div className="meal-row missing">
        <span>Oppskriften finnes ikke lenger</span>
        <button type="button" className="btn btn-quiet danger-text" onClick={() => removeMeal(meal.id)}>
          Fjern
        </button>
      </div>
    )
  }
  const mine = mealMyNutrients(meal, recipe, foods)
  return (
    <a className="meal-row" href={toHash({ name: 'oppskrift', params: { id: recipe.id }, query: { meal: meal.id } })}>
      <RecipeThumb recipeId={recipe.id} mainProtein={recipe.mainProtein} size={36} hasPhoto={hasPhoto} />
      <span className="meal-title">{recipe.title}</span>
      <span className="meal-protein num">{formatNumber(mine.protein, 0)} g</span>
    </a>
  )
}

export function DayCard({ date, slots, hasOverride, meals, recipesById, settings, isToday, photoIds }: Props) {
  const [editing, setEditing] = useState(false)
  const { nutrients } = dayTotals(date, meals, recipesById, foods)
  const progress = goalProgress(nutrients, settings)
  const slotIds = new Set(slots.map((s) => s.id))
  const orphans = meals.filter((m) => !slotIds.has(m.slotId))

  return (
    <section className={`day${isToday ? ' today' : ''}`} aria-label={formatDayLabel(date)}>
      <header className="day-head">
        <h2>
          {formatDayLabel(date)}
          {isToday ? <span className="today-mark">I dag</span> : null}
        </h2>
      </header>
      <ProteinBar protein={progress.protein} goal={progress.proteinGoal} kcal={progress.kcal} kcalGoal={progress.kcalGoal} />

      <ul className="list slots">
        {slots.map((slot) => {
          const here = meals.filter((m) => m.slotId === slot.id)
          return (
            <li key={slot.id} className="slot">
              <span className="slot-label">{slot.name}</span>
              <div className="slot-meals">
                {here.map((m) => (
                  <MealRow key={m.id} meal={m} recipe={recipesById.get(m.recipeId)} hasPhoto={photoIds?.has(m.recipeId)} />
                ))}
                {here.length === 0 ? (
                  <a className="add-meal" href={toHash({ name: 'bibliotek', query: { date, slot: slot.id } })} aria-label={`Legg til ${slot.name.toLowerCase()} ${formatDayLabel(date)}`}>
                    + Legg til
                  </a>
                ) : null}
              </div>
            </li>
          )
        })}
        {orphans.length ? (
          <li className="slot">
            <span className="slot-label">Andre</span>
            <div className="slot-meals">
              {orphans.map((m) => (
                <MealRow key={m.id} meal={m} recipe={recipesById.get(m.recipeId)} hasPhoto={photoIds?.has(m.recipeId)} />
              ))}
            </div>
          </li>
        ) : null}
      </ul>

      <div className="day-foot">
        <button type="button" className="btn btn-quiet" aria-expanded={editing} onClick={() => setEditing(!editing)}>
          {editing ? 'Ferdig' : 'Endre dagens måltider'}
        </button>
        {hasOverride ? (
          <button type="button" className="btn btn-quiet" onClick={() => clearDayOverride(date)}>
            Tilbakestill
          </button>
        ) : null}
      </div>
      {editing ? <SlotEditor slots={slots} onChange={(next) => setDayOverride(date, next)} /> : null}
    </section>
  )
}
