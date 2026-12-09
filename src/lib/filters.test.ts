import { describe, expect, it } from 'vitest'
import type { Appointment, Member } from '@/types'
import { filterAppointments } from './filters'

// Only the fields filterAppointments reads.
function appointment(id: number, isHighlighted: boolean, memberCount: number): Appointment {
  return {
    id,
    is_highlighted: isHighlighted,
    members: Array.from({ length: memberCount }, (_, i) => ({ id: i + 1 }) as Member),
  } as Appointment
}

const plain = appointment(1, false, 0)
const highlighted = appointment(2, true, 0)
const withMember = appointment(3, false, 1)
const highlightedWithMember = appointment(4, true, 2)
const all = [plain, highlighted, withMember, highlightedWithMember]

describe('filterAppointments', () => {
  it('returns everything when no filter is active', () => {
    expect(filterAppointments(all, { noMembers: false, highlightsOnly: false })).toEqual(all)
  })

  it('highlightsOnly keeps only highlighted appointments', () => {
    expect(filterAppointments(all, { noMembers: false, highlightsOnly: true })).toEqual([
      highlighted,
      highlightedWithMember,
    ])
  })

  it('noMembers keeps only appointments without members', () => {
    expect(filterAppointments(all, { noMembers: true, highlightsOnly: false })).toEqual([
      plain,
      highlighted,
    ])
  })

  it('combines both filters (AND)', () => {
    expect(filterAppointments(all, { noMembers: true, highlightsOnly: true })).toEqual([
      highlighted,
    ])
  })

  it('keeps the original order and does not mutate the input', () => {
    const input = [highlightedWithMember, plain, highlighted]
    const copy = [...input]
    expect(filterAppointments(input, { noMembers: false, highlightsOnly: true })).toEqual([
      highlightedWithMember,
      highlighted,
    ])
    expect(input).toEqual(copy)
  })
})
