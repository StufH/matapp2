import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'
import { addDays, formatWeekRange, isoWeek, toDateKey, weekStart } from '../../core/dates'
import { buildShoppingList, shoppingListText, type ShoppingItem } from '../../core/shopping'
import { foods } from '../../data/foods'
import { mealsForWeek } from '../../db/plan-repo'
import { updateSettings } from '../../db/settings'
import { getChecks, setChecked } from '../../db/shopping-repo'
import { ScreenHead } from '../components/ScreenHead'
import { useAllRecipes, useSettings } from '../hooks'
import { navigate, toHash, useRoute } from '../router'

function ItemRow({ item, checked, onToggle, onPantry }: { item: ShoppingItem; checked: boolean; onToggle(): void; onPantry(): void }) {
  const [menu, setMenu] = useState(false)
  return (
    <li className={`shop-item${checked ? ' checked' : ''}`}>
      <label className="shop-check">
        <input type="checkbox" checked={checked} onChange={onToggle} />
        <span className="shop-amount num">{item.display}</span>
        <span className="shop-name">{item.name}</span>
      </label>
      <button type="button" className="btn btn-quiet shop-more" aria-label={`Valg for ${item.name}`} aria-expanded={menu} onClick={() => setMenu(!menu)}>
        ⋯
      </button>
      {menu ? (
        <div className="shop-menu">
          <button type="button" className="btn" onClick={onPantry}>
            Har hjemme
          </button>
          <span className="muted small">Flyttes til «Har hjemme» for alle uker.</span>
        </div>
      ) : null}
    </li>
  )
}

export function ShoppingScreen() {
  const route = useRoute()
  const today = toDateKey(new Date())
  const ws = weekStart(route.query.uke ?? today)
  const settings = useSettings()
  const meals = useLiveQuery(() => mealsForWeek(ws), [ws])
  const stored = useLiveQuery(() => getChecks(ws), [ws])
  // Avkryssingen vises med en gang; databasen tar igjen litt etterpå.
  const [optimistic, setOptimistic] = useState<{ ws: string; map: Map<string, boolean> }>({ ws, map: new Map() })
  const pending = optimistic.ws === ws ? optimistic.map : new Map<string, boolean>()
  const checks = useMemo(() => {
    if (!stored) return undefined
    const set = new Set(stored)
    for (const [id, on] of pending) on ? set.add(id) : set.delete(id)
    return set
  }, [stored, pending])
  const toggle = (foodId: string, on: boolean) => {
    setOptimistic({ ws, map: new Map(pending).set(foodId, on) })
    setChecked(ws, foodId, on)
  }
  const recipes = useAllRecipes()
  const [status, setStatus] = useState<string | null>(null)

  const list = useMemo(() => {
    if (!settings || !meals || !recipes) return null
    return buildShoppingList(meals, new Map(recipes.map((r) => [r.id, r])), foods, settings.pantry)
  }, [settings, meals, recipes])

  const go = (key: string) => navigate({ name: 'handleliste', query: key === weekStart(today) ? {} : { uke: key } })
  const total = list ? list.sections.reduce((n, s) => n + s.items.length, 0) : 0
  const done = list && checks ? list.sections.reduce((n, s) => n + s.items.filter((i) => checks.has(i.foodId)).length, 0) : 0

  async function share() {
    if (!list || !checks) return
    const text = shoppingListText(list, checks)
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Handleliste', text })
        return
      }
      await navigator.clipboard.writeText(text)
      setStatus('Handlelisten er kopiert.')
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
      try {
        await navigator.clipboard.writeText(text)
        setStatus('Handlelisten er kopiert.')
      } catch {
        setStatus('Kunne ikke dele eller kopiere listen.')
      }
    }
  }

  const setPantry = (foodId: string, has: boolean) => {
    if (!settings) return
    const pantry = has ? [...new Set([...settings.pantry, foodId])] : settings.pantry.filter((id) => id !== foodId)
    updateSettings({ pantry })
  }

  return (
    <main className="screen">
      <ScreenHead title="Handleliste" sub={`Uke ${isoWeek(ws)}, ${formatWeekRange(ws)}`}>
        <div className="week-nav">
          <button type="button" className="icon-btn" aria-label="Forrige uke" onClick={() => go(addDays(ws, -7))}>
            ‹
          </button>
          <button type="button" className="icon-btn" aria-label="Neste uke" onClick={() => go(addDays(ws, 7))}>
            ›
          </button>
        </div>
      </ScreenHead>

      {list && checks ? (
        <>
          {list.missingRecipeIds.length ? (
            <p className="notice error">Noen måltider peker på oppskrifter som ikke finnes lenger. De er ikke med på listen.</p>
          ) : null}

          {total === 0 && list.pantryItems.length === 0 ? (
            <div className="empty">
              <p>Ingen måltider er planlagt denne uka.</p>
              <a className="btn btn-primary" href={toHash({ name: 'uke', query: ws === weekStart(today) ? {} : { uke: ws } })}>
                Planlegg uka
              </a>
            </div>
          ) : (
            <>
              <div className="shop-bar">
                <span className="muted num">
                  {done} av {total} varer krysset av
                </span>
                <button type="button" className="btn btn-primary" onClick={share} disabled={total === 0}>
                  Del listen
                </button>
              </div>
              {status ? (
                <p className="notice" role="status">
                  {status}
                </p>
              ) : null}

              {list.sections.map((s) => (
                <section key={s.section} className="shop-section" aria-label={s.section}>
                  <h2 className="section-title">{s.section}</h2>
                  <ul className="list">
                    {s.items.map((item) => (
                      <ItemRow
                        key={item.foodId}
                        item={item}
                        checked={checks.has(item.foodId)}
                        onToggle={() => toggle(item.foodId, !checks.has(item.foodId))}
                        onPantry={() => setPantry(item.foodId, true)}
                      />
                    ))}
                  </ul>
                </section>
              ))}

              {list.pantryItems.length ? (
                <details className="pantry">
                  <summary>Har hjemme ({list.pantryItems.length})</summary>
                  <p className="muted small">Basisvarer du vanligvis har. De er ikke med når du deler listen.</p>
                  <ul className="list">
                    {list.pantryItems.map((item) => (
                      <li key={item.foodId} className="pantry-item">
                        <span>
                          <span className="num">{item.display}</span> {item.name}
                        </span>
                        <button type="button" className="btn btn-quiet" onClick={() => setPantry(item.foodId, false)}>
                          Legg på listen
                        </button>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </>
          )}
        </>
      ) : null}
    </main>
  )
}
