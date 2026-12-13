import { formatNumber } from '../../core/numbers'
import { CATEGORY_LABEL } from '../../core/recipe-rules'
import type { Nutrients, Recipe } from '../../core/types'
import { RecipeThumb } from './RecipeThumb'

interface Props {
  recipe: Recipe
  perServing: Nutrients
  href?: string
  onSelect?: () => void
  hasPhoto?: boolean
}

export function RecipeCard({ recipe, perServing, href, onSelect, hasPhoto }: Props) {
  const body = (
    <>
      <RecipeThumb recipeId={recipe.id} mainProtein={recipe.mainProtein} hasPhoto={hasPhoto} />
      <span className="rc-main">
        <span className="rc-title">{recipe.title}</span>
        <span className="rc-meta">
          <span>{CATEGORY_LABEL[recipe.category]}</span>
          <span>{recipe.minutes} min</span>
          <span>{formatNumber(perServing.kcal, 0)} kcal</span>
          {recipe.source === 'egen' ? <span className="rc-own">Min versjon</span> : null}
        </span>
      </span>
      <span className="rc-protein num">
        <strong>{formatNumber(perServing.protein, 0)} g</strong>
        <span>protein</span>
      </span>
    </>
  )
  return onSelect ? (
    <button type="button" className="recipe-card" onClick={onSelect}>
      {body}
    </button>
  ) : (
    <a className="recipe-card" href={href}>
      {body}
    </a>
  )
}
