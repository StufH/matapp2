import { describe, expect, it } from 'vitest'
import { addDays, formatDayLabel, formatWeekRange, fromDateKey, isoWeek, toDateKey, weekDays, weekStart } from '../../src/core/dates'

describe('dates', () => {
  it('bruker lokal dato også sent på kvelden', () => {
    expect(toDateKey(new Date(2026, 11, 13, 23, 30))).toBe('2026-12-13')
    expect(toDateKey(new Date(2026, 0, 5, 0, 10))).toBe('2026-01-05')
  })

  it('fromDateKey gir lokal midnatt', () => {
    const d = fromDateKey('2026-12-14')
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]).toEqual([2026, 11, 14, 0, 0])
  })

  it('finner mandagen i uka', () => {
    expect(weekStart('2026-12-13')).toBe('2026-12-07')
    expect(weekStart('2026-12-14')).toBe('2026-12-14')
    expect(weekStart('2026-12-16')).toBe('2026-12-14')
  })

  it('legger til dager over overgangen til sommertid', () => {
    expect(addDays('2026-03-28', 1)).toBe('2026-03-29')
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30')
    expect(addDays('2026-10-25', 1)).toBe('2026-10-26')
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31')
  })

  it('gir sju dager fra mandag til søndag', () => {
    const days = weekDays('2026-12-07')
    expect(days).toHaveLength(7)
    expect(days[0]).toBe('2026-12-07')
    expect(days[6]).toBe('2026-12-13')
  })

  it('lager en kort norsk dagetikett', () => {
    expect(formatDayLabel('2026-12-14')).toBe('Man 14. des')
    expect(formatDayLabel('2026-12-13')).toBe('Søn 13. des')
    expect(formatDayLabel('2026-05-02')).toBe('Lør 2. mai')
  })

  it('gir ISO-ukenummer', () => {
    expect(isoWeek('2026-12-14')).toBe(51)
    expect(isoWeek('2026-01-01')).toBe(1)
    expect(isoWeek('2027-01-01')).toBe(53)
    expect(isoWeek('2027-01-04')).toBe(1)
  })

  it('viser uka som et datointervall', () => {
    expect(formatWeekRange('2026-12-14')).toBe('14.–20. des')
    expect(formatWeekRange('2026-12-28')).toBe('28. des – 3. jan')
  })
})
