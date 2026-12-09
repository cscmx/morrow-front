import { describe, expect, it } from 'vitest'
import { getMemberCategories, memberFormToPayload, MEMBER_COLORS } from './members'
import type { Member } from '../types'

const member = (category: string | null): Member => ({
  id: 1,
  calendar_id: 1,
  name: 'Joana',
  date_of_birth: null,
  category,
  color: '#E39AA8',
  created_at: '',
  updated_at: '',
})

const values = {
  name: 'Joana',
  dateOfBirth: '2015-04-20',
  category: 'person',
  color: '#E39AA8',
}

describe('getMemberCategories', () => {
  it('returns each category once, sorted', () => {
    const members = [member('pet'), member('person'), member('pet')]
    expect(getMemberCategories(members)).toEqual(['person', 'pet'])
  })

  it('treats categories that differ only by case or spaces as the same', () => {
    const members = [member('Pet'), member(' pet '), member('PET')]
    expect(getMemberCategories(members)).toEqual(['Pet'])
  })

  it('ignores null and empty categories', () => {
    const members = [member(null), member(''), member('   '), member('person')]
    expect(getMemberCategories(members)).toEqual(['person'])
  })
})

describe('memberFormToPayload', () => {
  it('maps the form values to the API fields', () => {
    expect(memberFormToPayload(values)).toEqual({
      name: 'Joana',
      date_of_birth: '2015-04-20',
      category: 'person',
      color: '#E39AA8',
    })
  })

  it('sends date_of_birth as null when it is empty', () => {
    expect(memberFormToPayload({ ...values, dateOfBirth: '' }).date_of_birth).toBeNull()
  })

  it('sends category as null when it is empty', () => {
    expect(memberFormToPayload({ ...values, category: '  ' }).category).toBeNull()
  })

  it('trims the name and the category', () => {
    const payload = memberFormToPayload({ ...values, name: '  Joana ', category: ' person ' })
    expect(payload.name).toBe('Joana')
    expect(payload.category).toBe('person')
  })

  it('accepts every palette color', () => {
    for (const color of MEMBER_COLORS) {
      expect(memberFormToPayload({ ...values, color }).color).toBe(color)
    }
  })

  it('rejects a color outside the palette', () => {
    expect(() => memberFormToPayload({ ...values, color: '#00FF00' })).toThrow()
  })
})
