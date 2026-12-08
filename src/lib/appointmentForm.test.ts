import { describe, expect, it } from 'vitest'
import { formToPayload, toInputDateTime } from './appointmentForm'

const values = {
  title: 'Dentist',
  description: 'Check-up',
  start: '2026-12-01T10:00',
  end: '2026-12-01T11:00',
  isHighlighted: true,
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

  it('maps title, description, highlight and calendar_id', () => {
    expect(formToPayload(values, 7)).toEqual({
      calendar_id: 7,
      title: 'Dentist',
      description: 'Check-up',
      start_date_time: '2026-12-01 10:00:00',
      end_date_time: '2026-12-01 11:00:00',
      is_highlighted: true,
    })
  })

  it('never sends member_ids (members come in a later item)', () => {
    expect(formToPayload(values, 1)).not.toHaveProperty('member_ids')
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
