import { describe, expect, it } from 'vitest'
import {
  addMinutes,
  endForStartChange,
  formToPayload,
  getDefaultStart,
  minutesBetween,
  toInputDateTime,
} from './appointmentForm'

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

  it('sends start + 30 minutes as end_date_time when the end is empty', () => {
    const payload = formToPayload({ ...values, end: '' }, 1)
    expect(payload.end_date_time).toBe('2026-12-01 10:30:00')
  })

  it('computes the default end across midnight and year', () => {
    const payload = formToPayload({ ...values, start: '2026-12-31T23:45', end: '' }, 1)
    expect(payload.end_date_time).toBe('2027-01-01 00:15:00')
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

describe('minutesBetween (minutes from one datetime-local string to another)', () => {
  it('counts minutes inside the same day', () => {
    expect(minutesBetween('2026-12-01T10:00', '2026-12-01T11:30')).toBe(90)
    expect(minutesBetween('2026-12-01T10:00', '2026-12-01T10:00')).toBe(0)
  })

  it('counts across midnight', () => {
    expect(minutesBetween('2026-12-01T23:45', '2026-12-02T00:15')).toBe(30)
  })

  it('counts across months and years', () => {
    expect(minutesBetween('2026-11-30T23:45', '2026-12-01T00:15')).toBe(30)
    expect(minutesBetween('2026-12-31T23:45', '2027-01-01T00:15')).toBe(30)
    expect(minutesBetween('2026-12-01T10:00', '2027-12-01T10:00')).toBe(365 * 1440)
  })

  it('handles leap years', () => {
    expect(minutesBetween('2028-02-28T12:00', '2028-03-01T12:00')).toBe(2 * 1440)
    expect(minutesBetween('2027-02-28T12:00', '2027-03-01T12:00')).toBe(1440)
    expect(minutesBetween('2100-02-28T12:00', '2100-03-01T12:00')).toBe(1440)
    expect(minutesBetween('2000-02-28T12:00', '2000-03-01T12:00')).toBe(2 * 1440)
    expect(minutesBetween('2028-01-01T00:00', '2029-01-01T00:00')).toBe(366 * 1440)
  })

  it('is negative when the second value is earlier', () => {
    expect(minutesBetween('2026-12-01T11:00', '2026-12-01T10:00')).toBe(-60)
  })

  it('is the inverse of addMinutes', () => {
    const start = '2028-02-28T23:50'
    expect(minutesBetween(start, addMinutes(start, 5000))).toBe(5000)
  })

  it('throws on a value that is not "YYYY-MM-DDTHH:mm"', () => {
    expect(() => minutesBetween('', '2026-12-01T10:00')).toThrow()
    expect(() => minutesBetween('2026-12-01T10:00', '')).toThrow()
  })
})

describe('endForStartChange (new end when the start changes)', () => {
  it('keeps the current duration', () => {
    expect(endForStartChange('2026-12-01T10:00', '2026-12-01T11:30', '2026-12-01T14:00')).toBe(
      '2026-12-01T15:30',
    )
  })

  it('moves the end past the old end when the start moves after it', () => {
    expect(endForStartChange('2026-12-01T10:00', '2026-12-01T11:00', '2026-12-01T12:00')).toBe(
      '2026-12-01T13:00',
    )
  })

  it('keeps the duration across days and leap years', () => {
    expect(endForStartChange('2028-02-28T23:00', '2028-02-29T01:00', '2028-02-29T23:00')).toBe(
      '2028-03-01T01:00',
    )
  })

  it('uses the new duration after the end was changed', () => {
    const end = '2026-12-01T12:00' // user changed the end: duration is now 120 min
    expect(endForStartChange('2026-12-01T10:00', end, '2026-12-02T09:00')).toBe('2026-12-02T11:00')
  })

  it('uses 30 minutes when the end is empty', () => {
    expect(endForStartChange('2026-12-01T10:00', '', '2026-12-01T14:00')).toBe('2026-12-01T14:30')
  })

  it('uses 30 minutes when the old start is empty or invalid', () => {
    expect(endForStartChange('', '2026-12-01T11:00', '2026-12-01T14:00')).toBe('2026-12-01T14:30')
  })

  it('returns an empty end when the new start is empty or still being typed', () => {
    expect(endForStartChange('2026-12-01T10:00', '2026-12-01T11:00', '')).toBe('')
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
