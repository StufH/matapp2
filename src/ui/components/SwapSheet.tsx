import { useEffect, useId, useMemo, useRef, useState } from 'react'
import swapRules from '../../../data/swaps.json'
import { formatNumber, parseDecimal } from '../../core/numbers'
import { swapCandidates, swapDelta, type SwapRule } from '../../core/swaps'
import type { Food, Recipe } from '../../core/types'
import { gramsFor } from '../../core/units'
import { foods, searchFoods } from '../../data/foods'
import { commitSwap } from '../../db/recipes-repo'

interface Props {
  recipe: Recipe
  index: number
  /** Skalaen siden viser mengdene i (porsjoner / oppskriftens porsjoner). */
  factor: number
  myPortion: number
  mealId?: string
  onClose(): void
  onDone(next: Recipe): void
}

function signed(n: number, unit: string): string {
  const r = Math.round(n)
  if (r === 0) return `±0 ${unit}`
  return `${r > 0 ? '+' : '−'}${formatNumber(Math.abs(r), 0)} ${unit}`
}

export function SwapSheet({ recipe, index, factor, myPortion, mealId, onClose, onDone }: Props) {
  const ing = recipe.ingredients[index]
  const current = foods.get(ing.foodId)
  const baseGrams = (current && gramsFor(current, ing.qty, ing.unit)) ?? ing.qty
  const [gramsText, setGramsText] = useState(formatNumber(baseGrams * factor, 0))
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const headingId = useId()
  const sheetRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    sheetRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const shownGrams = parseDecimal(gramsText)
  const valid = shownGrams != null && shownGrams > 0 && shownGrams <= 5000 * Math.max(1, factor)
  const grams = valid ? shownGrams / factor : baseGrams

  const candidates = useMemo(() => swapCandidates(ing.foodId, foods, swapRules as SwapRule[]), [ing.foodId])
  const results = useMemo(() => (query.trim() ? searchFoods(query, { cookingOnly: true, limit: 12 }) : []), [query])

  async function choose(food: Food) {
    if (!valid || busy) return
    setBusy(true)
    const next = await commitSwap({ recipe, index, toFoodId: food.id, grams, mealId })
    onDone(next)
  }

  const row = (f: Food) => {
    const d = swapDelta(recipe, index, f.id, grams, myPortion, foods)
    return (
      <li key={f.id}>
        <button type="button" className="swap-option" disabled={!valid || busy} onClick={() => choose(f)}>
          <span className="swap-name">{f.name}</span>
          <span className="swap-delta num">
            <span className={Math.round(d.protein) > 0 ? 'up' : Math.round(d.protein) < 0 ? 'down' : ''}>{signed(d.protein, 'g protein')}</span>
            <span>{signed(d.kcal, 'kcal')}</span>
          </span>
        </button>
      </li>
    )
  }

  return (
    <div className="sheet-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby={headingId} tabIndex={-1} ref={sheetRef}>
        <div className="sheet-head">
          <h2 id={headingId}>Bytt {current?.name.toLowerCase() ?? 'ingrediens'}</h2>
          <button type="button" className="btn btn-quiet" onClick={onClose}>
            Lukk
          </button>
        </div>
        <p className="muted small">
          Endringen for din porsjon vises ved hvert valg. {recipe.source === 'bibliotek' ? 'Originalen beholdes; byttet lagres som din versjon.' : ''}
        </p>

        <div className="field">
          <label htmlFor={`${headingId}-g`}>Mengde (g)</label>
          <input
            id={`${headingId}-g`}
            inputMode="decimal"
            value={gramsText}
            aria-invalid={!valid || undefined}
            onChange={(e) => setGramsText(e.target.value)}
          />
          <span className={valid ? 'field-hint' : 'field-error'}>{valid ? '' : 'Skriv inn en mengde i gram.'}</span>
        </div>

        {current ? (
          <button type="button" className="btn swap-amount" disabled={!valid || busy} onClick={() => choose(current)}>
            Behold {current.name.toLowerCase()}, bare endre mengden
          </button>
        ) : null}

        <h3 className="sheet-sub">Forslag</h3>
        <ul className="list swap-list" aria-label="Forslag til bytte">
          {candidates.map(row)}
        </ul>

        <h3 className="sheet-sub">Søk</h3>
        <input
          className="search"
          type="search"
          aria-label="Søk etter matvare"
          placeholder="Søk etter matvare"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query.trim() ? (
          results.length ? (
            <ul className="list swap-list" aria-label="Søkeresultater">
              {results.filter((f) => f.id !== ing.foodId).map(row)}
            </ul>
          ) : (
            <p className="muted small">Fant ingen matvarer. Prøv et kortere ord.</p>
          )
        ) : null}
      </div>
    </div>
  )
}
