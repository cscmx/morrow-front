import { describe, expect, it } from 'vitest'
import { formatCalendarDate, formatFormDate, toApiRange } from './dates'

describe('formatCalendarDate (FullCalendar, timeZone UTC)', () => {
  it('formats a Date using UTC getters', () => {
    const date = new Date(Date.UTC(2026, 11, 7, 10, 45, 5))
    expect(formatCalendarDate(date)).toBe('2026-12-07 10:45:05')
  })

  it('does not shift the day near midnight', () => {
    const date = new Date(Date.UTC(2026, 11, 7, 23, 30, 0))
    expect(formatCalendarDate(date)).toBe('2026-12-07 23:30:00')
  })

  it('formats an ISO string with offset without shifting the wall time', () => {
    expect(formatCalendarDate('2026-12-07T10:45:00+01:00')).toBe('2026-12-07 10:45:00')
  })

  it('formats an ISO string without offset as written', () => {
    expect(formatCalendarDate('2026-12-07T10:45:00')).toBe('2026-12-07 10:45:00')
  })

  it('formats an all-day date-only string at midnight', () => {
    expect(formatCalendarDate('2026-12-07')).toBe('2026-12-07 00:00:00')
  })

  it('zero-pads month, day, hour, minute and second', () => {
    const date = new Date(Date.UTC(2026, 0, 2, 3, 4, 5))
    expect(formatCalendarDate(date)).toBe('2026-01-02 03:04:05')
  })
})

describe('formatFormDate (form values, local time)', () => {
  it('formats a Date using local getters', () => {
    const date = new Date(2026, 11, 7, 10, 45, 5)
    expect(formatFormDate(date)).toBe('2026-12-07 10:45:05')
  })

  it('zero-pads every part', () => {
    const date = new Date(2026, 0, 2, 3, 4, 5)
    expect(formatFormDate(date)).toBe('2026-01-02 03:04:05')
  })

  it('does not use toISOString (no UTC shift near midnight)', () => {
    const date = new Date(2026, 11, 7, 23, 30, 0)
    expect(formatFormDate(date)).toBe('2026-12-07 23:30:00')
  })
})

describe('toApiRange', () => {
  it('maps FullCalendar start and end to API start and end params as Y-m-d', () => {
    const range = toApiRange({
      start: new Date(Date.UTC(2026, 11, 1, 0, 0, 0)),
      end: new Date(Date.UTC(2026, 11, 8, 0, 0, 0)),
    })
    expect(range).toEqual({
      start: '2026-12-01',
      end: '2026-12-08',
    })
  })

  it('drops the time part and does not shift the day near midnight', () => {
    const range = toApiRange({
      start: new Date(Date.UTC(2026, 11, 7, 23, 30, 0)),
      end: '2026-12-09T10:45:00+01:00',
    })
    expect(range).toEqual({
      start: '2026-12-07',
      end: '2026-12-09',
    })
  })
})
