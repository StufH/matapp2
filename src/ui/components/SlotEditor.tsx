import { useEffect, useState } from 'react'
import { CATEGORIES, CATEGORY_LABEL } from '../../core/recipe-rules'
import type { Category, Slot } from '../../core/types'
import { Stepper } from './Stepper'

function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? `slot-${crypto.randomUUID().slice(0, 8)}`
    : `slot-${Date.now().toString(36)}`
}

function NameInput({ value, onSave, label }: { value: string; onSave(v: string): void; label: string }) {
  const [text, setText] = useState(value)
  useEffect(() => setText((t) => (t.trim() === value ? t : value)), [value])
  return (
    <input
      className="slot-name"
      aria-label={label}
      value={text}
      onChange={(e) => {
        setText(e.target.value)
        if (e.target.value.trim()) onSave(e.target.value.trim())
      }}
    />
  )
}

export function SlotEditor({ slots, onChange }: { slots: Slot[]; onChange(slots: Slot[]): void }) {
  const update = (i: number, patch: Partial<Slot>) => onChange(slots.map((s, j) => (j === i ? { ...s, ...patch } : s)))
  const remove = (i: number) => onChange(slots.filter((_, j) => j !== i))
  const move = (i: number, d: number) => {
    const next = [...slots]
    const [s] = next.splice(i, 1)
    next.splice(i + d, 0, s)
    onChange(next)
  }
  const add = () =>
    onChange([...slots, { id: newId(), name: 'Nytt måltid', category: 'snacks', myPortion: 1, forHousehold: false }])

  return (
    <div className="slot-editor">
      <ol className="list">
        {slots.map((s, i) => (
          <li key={s.id} className="slot-row">
            <div className="slot-top">
              <NameInput value={s.name} label={`Navn på måltid ${i + 1}`} onSave={(name) => update(i, { name })} />
              <div className="slot-order">
                <button type="button" className="btn-quiet btn" aria-label={`Flytt ${s.name} opp`} disabled={i === 0} onClick={() => move(i, -1)}>
                  ↑
                </button>
                <button
                  type="button"
                  className="btn-quiet btn"
                  aria-label={`Flytt ${s.name} ned`}
                  disabled={i === slots.length - 1}
                  onClick={() => move(i, 1)}
                >
                  ↓
                </button>
              </div>
            </div>
            <div className="slot-grid">
              <label className="field">
                <span>Type oppskrifter</span>
                <select value={s.category} onChange={(e) => update(i, { category: e.target.value as Category })}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {CATEGORY_LABEL[c]}
                    </option>
                  ))}
                </select>
              </label>
              <div className="field">
                <span>Min porsjon</span>
                <Stepper
                  label={`Min porsjon ${s.name}`}
                  value={s.myPortion}
                  step={0.25}
                  min={0.25}
                  max={4}
                  onChange={(myPortion) => update(i, { myPortion })}
                />
              </div>
            </div>
            <div className="slot-bottom">
              <label className="toggle">
                <input type="checkbox" checked={s.forHousehold} onChange={(e) => update(i, { forHousehold: e.target.checked })} />
                <span>Lages til hele husstanden</span>
              </label>
              <button type="button" className="btn btn-quiet danger-text" disabled={slots.length <= 1} onClick={() => remove(i)}>
                Fjern
              </button>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" className="btn" onClick={add}>
        + Legg til måltid
      </button>
    </div>
  )
}
