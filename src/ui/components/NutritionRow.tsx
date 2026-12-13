import { formatNumber } from '../../core/numbers'
import type { Nutrients } from '../../core/types'

export function NutritionRow({ label, n }: { label: string; n: Nutrients }) {
  return (
    <div className="nutrition-row">
      <span className="nr-label">{label}</span>
      <dl>
        <div className="nr-protein">
          <dt>Protein</dt>
          <dd className="num">{formatNumber(n.protein, 0)} g</dd>
        </div>
        <div>
          <dt>Kcal</dt>
          <dd className="num">{formatNumber(n.kcal, 0)}</dd>
        </div>
        <div>
          <dt>Fett</dt>
          <dd className="num">{formatNumber(n.fat, 0)} g</dd>
        </div>
        <div>
          <dt>Karbo</dt>
          <dd className="num">{formatNumber(n.carbs, 0)} g</dd>
        </div>
        <div>
          <dt>Fiber</dt>
          <dd className="num">{formatNumber(n.fiber, 0)} g</dd>
        </div>
      </dl>
    </div>
  )
}
