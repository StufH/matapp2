import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useRef } from 'react'
import { addDays, formatWeekRange, isoWeek, toDateKey, weekDays, weekStart } from '../../core/dates'
import { slotsFor } from '../../core/plan'
import { mealsForWeek, overridesForWeek } from '../../db/plan-repo'
import { DayCard } from '../components/DayCard'
import { ScreenHead } from '../components/ScreenHead'
import { useAllRecipes, usePhotoIds, useSettings } from '../hooks'
import { navigate, useRoute } from '../router'

export function WeekScreen() {
  const route = useRoute()
  const today = toDateKey(new Date())
  const ws = weekStart(route.query.uke ?? today)
  const settings = useSettings()
  const meals = useLiveQuery(() => mealsForWeek(ws), [ws])
  const overrides = useLiveQuery(() => overridesForWeek(ws), [ws])
  const recipes = useAllRecipes()
  const photoIds = usePhotoIds()
  const recipesById = useMemo(() => new Map((recipes ?? []).map((r) => [r.id, r])), [recipes])

  const go = (key: string) => navigate({ name: 'uke', query: key === weekStart(today) ? {} : { uke: key } })
  const thisWeek = ws === weekStart(today)
  const ready = Boolean(settings && meals && overrides && recipes)

  // Åpne på dagens kort første gang uka vises.
  const scrolled = useRef(false)
  useEffect(() => {
    if (!ready || scrolled.current) return
    scrolled.current = true
    if (thisWeek && today !== ws) document.querySelector('.day.today')?.scrollIntoView({ block: 'start' })
  }, [ready, thisWeek, today, ws])

  return (
    <main className="screen">
      <ScreenHead title={`Uke ${isoWeek(ws)}`} sub={formatWeekRange(ws)}>
        <div className="week-nav">
          <button type="button" className="icon-btn" aria-label="Forrige uke" onClick={() => go(addDays(ws, -7))}>
            ‹
          </button>
          {thisWeek ? null : (
            <button type="button" className="btn" onClick={() => go(weekStart(today))}>
              I dag
            </button>
          )}
          <button type="button" className="icon-btn" aria-label="Neste uke" onClick={() => go(addDays(ws, 7))}>
            ›
          </button>
        </div>
      </ScreenHead>

      {settings && meals && overrides && recipes ? (
        <div className="days">
          {weekDays(ws).map((date) => {
            const dayMeals = meals.filter((m) => m.date === date)
            return (
              <DayCard
                key={date}
                date={date}
                slots={slotsFor(date, settings, overrides)}
                hasOverride={overrides.some((o) => o.date === date)}
                meals={dayMeals}
                recipesById={recipesById}
                settings={settings}
                isToday={date === today}
                photoIds={photoIds}
              />
            )
          })}
        </div>
      ) : null}
    </main>
  )
}
