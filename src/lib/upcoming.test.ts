import { describe, expect, it } from 'vitest'
import type { Appointment } from '@/types'
import { getUpcoming } from './upcoming'

// Only the fields getUpcoming reads; the API sends end_date_time as ISO (UTC).
function appointment(id: number, start: string, end: string): Appointment {
  return {
    id,
    start_date_time: start,
    end_date_time: end,
  } as Appointment
}

const NOW = '2026-12-09 10:00:00'

describe('getUpcoming (hides appointments that already ended)', () => {
  it('drops an appointment that ended before now', () => {
    const past = appointment(1, '2026-12-09T08:00:00.000000Z', '2026-12-09T09:00:00.000000Z')
    expect(getUpcoming([past], NOW, 5)).toEqual([])
  })

  it('drops an appointment that ends exactly now', () => {
    const endsNow = appointment(1, '2026-12-09T09:00:00.000000Z', '2026-12-09T10:00:00.000000Z')
    expect(getUpcoming([endsNow], NOW, 5)).toEqual([])
  })

  it('keeps an ongoing appointment (started, not ended)', () => {
    const ongoing = appointment(1, '2026-12-09T09:30:00.000000Z', '2026-12-09T10:30:00.000000Z')
    expect(getUpcoming([ongoing], NOW, 5)).toEqual([ongoing])
  })

  it('keeps a future appointment', () => {
    const future = appointment(1, '2026-12-10T09:00:00.000000Z', '2026-12-10T10:00:00.000000Z')
    expect(getUpcoming([future], NOW, 5)).toEqual([future])
  })

  it('keeps the API order', () => {
    const first = appointment(1, '2026-12-09T09:30:00.000000Z', '2026-12-09T10:30:00.000000Z')
    const second = appointment(2, '2026-12-10T09:00:00.000000Z', '2026-12-10T10:00:00.000000Z')
    expect(getUpcoming([first, second], NOW, 5)).toEqual([first, second])
  })

  it('applies the limit after dropping the ended ones', () => {
    const past = appointment(1, '2026-12-09T08:00:00.000000Z', '2026-12-09T09:00:00.000000Z')
    const a = appointment(2, '2026-12-09T11:00:00.000000Z', '2026-12-09T12:00:00.000000Z')
    const b = appointment(3, '2026-12-10T11:00:00.000000Z', '2026-12-10T12:00:00.000000Z')
    expect(getUpcoming([past, a, b], NOW, 2)).toEqual([a, b])
  })
})
