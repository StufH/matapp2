import { useEffect, useId, useState } from 'react'
import { formatNumber, parseDecimal } from '../../core/numbers'

interface Props {
  label: string
  value: number | null
  min: number
  max: number
  unit?: string
  allowEmpty?: boolean
  integer?: boolean
  hint?: string
  onSave(v: number | null): void
}

/** Tallfelt som godtar komma og punktum, og lagrer bare gyldige verdier. */
export function NumberField({ label, value, min, max, unit, allowEmpty, integer, hint, onSave }: Props) {
  const id = useId()
  const show = (v: number | null) => (v == null ? '' : formatNumber(v, 2))
  const [text, setText] = useState(show(value))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setText((t) => {
      const parsed = t.trim() === '' ? null : parseDecimal(t)
      return parsed === value ? t : show(value)
    })
  }, [value])

  function change(t: string) {
    setText(t)
    if (t.trim() === '') {
      if (allowEmpty) {
        setError(null)
        onSave(null)
      } else setError('Skriv inn et tall.')
      return
    }
    const n = parseDecimal(t)
    if (n == null || (integer && !Number.isInteger(n))) return setError('Skriv inn et gyldig tall.')
    if (n < min || n > max) return setError(`Må være mellom ${formatNumber(min)} og ${formatNumber(max)}.`)
    setError(null)
    if (n !== value) onSave(n)
  }

  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {unit ? <span className="muted"> ({unit})</span> : null}
      </label>
      <input
        id={id}
        inputMode={integer ? 'numeric' : 'decimal'}
        autoComplete="off"
        value={text}
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-msg`}
        onChange={(e) => change(e.target.value)}
      />
      <span id={`${id}-msg`} className={error ? 'field-error' : 'field-hint'}>
        {error ?? hint ?? ''}
      </span>
    </div>
  )
}
