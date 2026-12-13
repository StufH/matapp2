import type { CSSProperties } from 'react'
import type { MainProtein } from '../../core/types'
import { PROTEIN_STYLE } from '../protein-style'

export function Swatch({ mainProtein, photoUrl, size = 48 }: { mainProtein: MainProtein; photoUrl?: string; size?: number }) {
  const style = PROTEIN_STYLE[mainProtein]
  return (
    <span
      className="swatch"
      aria-hidden="true"
      style={{ '--swatch': style.color, width: size, height: size, fontSize: size * 0.5 } as CSSProperties}
    >
      {photoUrl ? <img src={photoUrl} alt="" /> : style.emoji}
    </span>
  )
}
