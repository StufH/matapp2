import type { MainProtein } from '../../core/types'
import { usePhotoUrl } from '../hooks'
import { Swatch } from './Swatch'

function PhotoSwatch({ recipeId, mainProtein, size }: { recipeId: string; mainProtein: MainProtein; size: number }) {
  const url = usePhotoUrl(recipeId)
  return <Swatch mainProtein={mainProtein} photoUrl={url} size={size} />
}

/** Fargekort med ikon, eller eget bilde når oppskriften har det. */
export function RecipeThumb({ recipeId, mainProtein, hasPhoto, size = 48 }: { recipeId: string; mainProtein: MainProtein; hasPhoto?: boolean; size?: number }) {
  return hasPhoto ? <PhotoSwatch recipeId={recipeId} mainProtein={mainProtein} size={size} /> : <Swatch mainProtein={mainProtein} size={size} />
}
