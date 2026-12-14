import { formatNumber } from '../../core/numbers'

interface Props {
  protein: number
  goal: number
  kcal: number
  kcalGoal: number | null
}

export function ProteinBar({ protein, goal, kcal, kcalGoal }: Props) {
  const ratio = goal > 0 ? protein / goal : 0
  const pct = Math.min(100, ratio * 100)
  const p = formatNumber(protein, 0)
  const done = goal > 0 && Math.round(protein) >= goal
  return (
    <div className={done ? 'protein-bar done' : 'protein-bar'}>
      <div className="pb-numbers">
        <span className="pb-protein num">
          <strong>{p}</strong> / {formatNumber(goal, 0)} g
        </span>
        <span className="pb-kcal num">
          {kcalGoal ? `${formatNumber(kcal, 0)} / ${formatNumber(kcalGoal, 0)} kcal` : `${formatNumber(kcal, 0)} kcal`}
        </span>
      </div>
      <div
        className={`band${done ? ' done' : ''}${protein <= 0 ? ' empty' : ''}`}
        role="meter"
        aria-label="Protein mot målet"
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={Math.round(protein)}
        aria-valuetext={`${p} av ${formatNumber(goal, 0)} gram protein`}
      >
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
