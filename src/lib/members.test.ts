import { describe, expect, it } from 'vitest'
import {
  getMemberCategories,
  getMinBirthInputDate,
  getTodayInputDate,
  isFutureDate,
  isTooOldDate,
  memberFormToPayload,
  MEMBER_COLORS,
} from './members'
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

describe('palette', () => {
  it('offers pastel yellow and no longer offers the old purple', () => {
    expect(MEMBER_COLORS).toContain('#FDE68A')
    expect(MEMBER_COLORS).not.toContain('#AB9CC7')
  })

  it('keeps six colors', () => {
    expect(MEMBER_COLORS).toHaveLength(6)
  })
})

describe('getTodayInputDate', () => {
  it('returns the local date as YYYY-MM-DD', () => {
    expect(getTodayInputDate(new Date(2026, 11, 9, 10, 30))).toBe('2026-12-09')
  })

  it('does not shift the day near midnight', () => {
    expect(getTodayInputDate(new Date(2026, 0, 1, 0, 5))).toBe('2026-01-01')
    expect(getTodayInputDate(new Date(2026, 11, 31, 23, 55))).toBe('2026-12-31')
  })
})

describe('isFutureDate', () => {
  const now = new Date(2026, 11, 9, 10, 30)

  it('is true for a day after today', () => {
    expect(isFutureDate('2026-12-10', now)).toBe(true)
    expect(isFutureDate('2027-01-01', now)).toBe(true)
  })

  it('is false for today', () => {
    expect(isFutureDate('2026-12-09', now)).toBe(false)
  })

  it('is false for a past day', () => {
    expect(isFutureDate('2015-04-20', now)).toBe(false)
  })

  it('is false when the date is empty', () => {
    expect(isFutureDate('', now)).toBe(false)
  })
})

describe('getMinBirthInputDate', () => {
  it('is today minus 120 years as a local YYYY-MM-DD', () => {
    expect(getMinBirthInputDate(new Date(2026, 11, 9, 10, 30))).toBe('1906-12-09')
  })

  it('does not shift the day near midnight', () => {
    expect(getMinBirthInputDate(new Date(2026, 0, 1, 0, 5))).toBe('1906-01-01')
    expect(getMinBirthInputDate(new Date(2026, 11, 31, 23, 55))).toBe('1906-12-31')
  })

  it('uses Feb 28 when 120 years ago has no Feb 29', () => {
    // 1900 was not a leap year.
    expect(getMinBirthInputDate(new Date(2020, 1, 29))).toBe('1900-02-28')
    // 1904 was.
    expect(getMinBirthInputDate(new Date(2024, 1, 29))).toBe('1904-02-29')
  })
})

describe('isTooOldDate', () => {
  const now = new Date(2026, 11, 9, 10, 30)

  it('is true for a day before the minimum', () => {
    expect(isTooOldDate('1906-12-08', now)).toBe(true)
    expect(isTooOldDate('1850-01-01', now)).toBe(true)
  })

  it('is false for the minimum day itself', () => {
    expect(isTooOldDate('1906-12-09', now)).toBe(false)
  })

  it('is false for a recent date', () => {
    expect(isTooOldDate('2015-04-20', now)).toBe(false)
  })

  it('is false when the date is empty', () => {
    expect(isTooOldDate('', now)).toBe(false)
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
