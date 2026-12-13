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
  const set = (v: number) => onChange(Math.min(max, Math.max(min, Math.round(v / step) * step)))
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
