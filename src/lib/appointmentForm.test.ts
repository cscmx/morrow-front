import { describe, expect, it } from 'vitest'
import { addMinutes, formToPayload, getDefaultStart, toInputDateTime } from './appointmentForm'

const values = {
  title: 'Dentist',
  description: 'Check-up',
  start: '2026-12-01T10:00',
  end: '2026-12-01T11:00',
  isHighlighted: true,
  memberIds: [1, 2],
}

describe('formToPayload', () => {
  it('converts datetime-local strings to "YYYY-MM-DD HH:mm:00" without shifting', () => {
    const payload = formToPayload(values, 1)
    expect(payload.start_date_time).toBe('2026-12-01 10:00:00')
    expect(payload.end_date_time).toBe('2026-12-01 11:00:00')
  })

  it('does not shift the day near midnight', () => {
    const payload = formToPayload({ ...values, start: '2026-12-31T23:30', end: '2027-01-01T00:15' }, 1)
    expect(payload.start_date_time).toBe('2026-12-31 23:30:00')
    expect(payload.end_date_time).toBe('2027-01-01 00:15:00')
  })

  it('omits end_date_time when the end is empty', () => {
    const payload = formToPayload({ ...values, end: '' }, 1)
    expect(payload).not.toHaveProperty('end_date_time')
  })

  it('maps title, description, highlight, members and calendar_id', () => {
    expect(formToPayload(values, 7)).toEqual({
      calendar_id: 7,
      title: 'Dentist',
      description: 'Check-up',
      start_date_time: '2026-12-01 10:00:00',
      end_date_time: '2026-12-01 11:00:00',
      is_highlighted: true,
      member_ids: [1, 2],
    })
  })

  it('sends an empty member_ids when no member is selected (it clears them on update)', () => {
    expect(formToPayload({ ...values, memberIds: [] }, 1).member_ids).toEqual([])
  })
})

describe('addMinutes (datetime-local string plus minutes, no time zone)', () => {
  it('adds 30 minutes within the same hour and across the hour', () => {
    expect(addMinutes('2026-12-01T10:00', 30)).toBe('2026-12-01T10:30')
    expect(addMinutes('2026-12-01T10:45', 30)).toBe('2026-12-01T11:15')
  })

  it('moves to the next day after midnight', () => {
    expect(addMinutes('2026-12-01T23:45', 30)).toBe('2026-12-02T00:15')
  })

  it('moves to the next month and the next year', () => {
    expect(addMinutes('2026-11-30T23:45', 30)).toBe('2026-12-01T00:15')
    expect(addMinutes('2026-12-31T23:45', 30)).toBe('2027-01-01T00:15')
  })

  it('handles February in common and leap years', () => {
    expect(addMinutes('2027-02-28T23:50', 30)).toBe('2027-03-01T00:20')
    expect(addMinutes('2028-02-28T23:50', 30)).toBe('2028-02-29T00:20')
    expect(addMinutes('2028-02-29T23:50', 30)).toBe('2028-03-01T00:20')
    // 2100 is not a leap year (divisible by 100 but not by 400).
    expect(addMinutes('2100-02-28T23:50', 30)).toBe('2100-03-01T00:20')
  })

  it('throws on a value that is not "YYYY-MM-DDTHH:mm"', () => {
    expect(() => addMinutes('', 30)).toThrow()
  })
})

describe('toInputDateTime (FullCalendar / API value -> datetime-local)', () => {
  it('formats a Date from FullCalendar (timeZone UTC) using UTC getters', () => {
    const date = new Date(Date.UTC(2026, 11, 1, 10, 0, 0))
    expect(toInputDateTime(date)).toBe('2026-12-01T10:00')
  })

  it('does not shift the day near midnight', () => {
    const date = new Date(Date.UTC(2026, 11, 31, 23, 30, 0))
    expect(toInputDateTime(date)).toBe('2026-12-31T23:30')
  })

  it('keeps the wall time of an API ISO string (UTC) without shifting', () => {
    expect(toInputDateTime('2026-12-01T10:00:00.000000Z')).toBe('2026-12-01T10:00')
  })

  it('drops the seconds and the offset of an ISO string', () => {
    expect(toInputDateTime('2026-12-01T10:45:30+01:00')).toBe('2026-12-01T10:45')
  })

  it('formats a date-only string (month view click) at midnight', () => {
    expect(toInputDateTime('2026-12-01')).toBe('2026-12-01T00:00')
  })

  it('zero-pads every part', () => {
    const date = new Date(Date.UTC(2026, 0, 2, 3, 4, 5))
    expect(toInputDateTime(date)).toBe('2026-01-02T03:04')
  })
})

describe('getDefaultStart (start proposed when clicking the calendar)', () => {
  // FullCalendar (timeZone UTC) gives the clicked day as UTC fields; "now" is local time.
  const today = new Date(Date.UTC(2026, 11, 8))

  it('month view, today: rounds up to the next half hour', () => {
    expect(getDefaultStart(today, true, new Date(2026, 11, 8, 21, 22))).toBe('2026-12-08T21:30')
    expect(getDefaultStart(today, true, new Date(2026, 11, 8, 21, 31))).toBe('2026-12-08T22:00')
  })

  it('month view, today: keeps an exact half hour', () => {
    expect(getDefaultStart(today, true, new Date(2026, 11, 8, 21, 30, 0))).toBe('2026-12-08T21:30')
  })

  it('month view, today: rolls over to the next day after 23:30', () => {
    expect(getDefaultStart(today, true, new Date(2026, 11, 8, 23, 45))).toBe('2026-12-09T00:00')
  })

  it('month view, another day: starts at 09:00', () => {
    const now = new Date(2026, 11, 8, 21, 22)
    expect(getDefaultStart(new Date(Date.UTC(2026, 11, 10)), true, now)).toBe('2026-12-10T09:00')
  })

  it('week/day view: keeps the clicked time', () => {
    const now = new Date(2026, 11, 8, 21, 22)
    expect(getDefaultStart(new Date(Date.UTC(2026, 11, 8, 14, 30)), false, now)).toBe('2026-12-08T14:30')
  })
})
