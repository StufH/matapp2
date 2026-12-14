import type { CSSProperties } from 'react'
import type { MainProtein } from '../../core/types'
import { usePhotoUrl } from '../hooks'
import { PROTEIN_COLOR } from '../protein-style'

/** Smal fargestripe (eller prikk) som merker hovedproteinet. */
export function ProteinMark({ mainProtein, dot }: { mainProtein: MainProtein; dot?: boolean }) {
  return (
    <span
      className={dot ? 'protein-mark dot' : 'protein-mark'}
      aria-hidden="true"
      style={{ '--mark': PROTEIN_COLOR[mainProtein] } as CSSProperties}
    />
  )
}

function PhotoThumb({ recipeId, size }: { recipeId: string; size: number }) {
  const url = usePhotoUrl(recipeId)
  return (
    <span className="thumb" aria-hidden="true" style={{ width: size, height: size }}>
      {url ? <img src={url} alt="" /> : null}
    </span>
  )
}

/** Eget bilde når oppskriften har det, ellers fargestripen for hovedproteinet. */
export function RecipeThumb({ recipeId, mainProtein, hasPhoto, size = 48 }: { recipeId: string; mainProtein: MainProtein; hasPhoto?: boolean; size?: number }) {
  return hasPhoto ? <PhotoThumb recipeId={recipeId} size={size} /> : <ProteinMark mainProtein={mainProtein} />
}
