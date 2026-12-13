import { formatNumber } from '../../core/numbers'

export interface StepperProps {
  value: number
  step: number
  min: number
  max: number
  onChange(v: number): void
  label: string
  format?: (n: number) => string
}

export function Stepper({ value, step, min, max, onChange, label, format = (n) => formatNumber(n, 2) }: StepperProps) {
  // Rund bare bort flyttallsstøy: 3,5 + 1 skal bli 4,5, ikke rundes til et helt steg.
  const set = (v: number) => onChange(Math.min(max, Math.max(min, Math.round(v * 1000) / 1000)))
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" className="icon-btn" aria-label={`${label}: mindre`} disabled={value <= min} onClick={() => set(value - step)}>
        −
      </button>
      <output aria-live="polite" aria-label={label}>
        {format(value)}
      </output>
      <button type="button" className="icon-btn" aria-label={`${label}: mer`} disabled={value >= max} onClick={() => set(value + step)}>
        +
      </button>
    </div>
  )
}
