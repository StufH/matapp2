const pad = (n: number) => String(n).padStart(2, '0')

const DAY_NAMES = ['Søn', 'Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør']
const MONTH_NAMES = ['jan', 'feb', 'mar', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'des']

/** Lokal dato som YYYY-MM-DD (aldri via toISOString, som gir UTC). */
export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Lokal midnatt for en YYYY-MM-DD-nøkkel. */
export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(key: string, n: number): string {
  const d = fromDateKey(key)
  d.setDate(d.getDate() + n)
  return toDateKey(d)
}

/** Mandagen i uka datoen hører til. */
export function weekStart(key: string): string {
  const day = fromDateKey(key).getDay() // 0 = søndag
  return addDays(key, -((day + 6) % 7))
}

export function weekDays(weekStartKey: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStartKey, i))
}

export function formatDayLabel(key: string): string {
  const d = fromDateKey(key)
  return `${DAY_NAMES[d.getDay()]} ${d.getDate()}. ${MONTH_NAMES[d.getMonth()]}`
}
