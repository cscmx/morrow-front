import type { Member } from '../types'

// The only colors a member can have (pink, lavender, blue, mint, peach, purple).
export const MEMBER_COLORS = ['#E39AA8', '#A7AADD', '#7FA2DA', '#B7DAD3', '#F0CDBA', '#AB9CC7'] as const

// Accessible names for the swatches.
export const MEMBER_COLOR_NAMES: Record<(typeof MEMBER_COLORS)[number], string> = {
  '#E39AA8': 'Pink',
  '#A7AADD': 'Lavender',
  '#7FA2DA': 'Blue',
  '#B7DAD3': 'Mint',
  '#F0CDBA': 'Peach',
  '#AB9CC7': 'Purple',
}

export interface MemberFormValues {
  name: string
  // "YYYY-MM-DD" from <input type="date">, or "" when empty
  dateOfBirth: string
  category: string
  color: string
}

export interface MemberPayload {
  name: string
  date_of_birth: string | null
  category: string | null
  color: string
}

// Local date as "YYYY-MM-DD", for <input type="date"> (max and comparisons).
// Built from local parts, never toISOString(), so the day is not shifted by the time zone.
export function getTodayInputDate(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

// "YYYY-MM-DD" strings have a fixed format, so they compare correctly as text.
export function isFutureDate(value: string, now: Date = new Date()): boolean {
  return value !== '' && value > getTodayInputDate(now)
}

// Categories already used in the calendar, for the datalist. Case and
// surrounding spaces are ignored so "Pet" and " pet " are not suggested twice.
export function getMemberCategories(members: Member[]): string[] {
  const byKey = new Map<string, string>()
  for (const { category } of members) {
    const label = category?.trim()
    if (!label) continue
    const key = label.toLowerCase()
    if (!byKey.has(key)) byKey.set(key, label)
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b))
}

// calendar_id is not here: the service adds it on create only.
export function memberFormToPayload(values: MemberFormValues): MemberPayload {
  if (!(MEMBER_COLORS as readonly string[]).includes(values.color)) {
    throw new Error(`Color ${values.color} is not in the palette`)
  }
  return {
    name: values.name.trim(),
    date_of_birth: values.dateOfBirth || null,
    category: values.category.trim() || null,
    color: values.color,
  }
}
