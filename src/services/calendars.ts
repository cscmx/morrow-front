import { api } from '@/lib/api'
import type { Calendar } from '@/types'

export const DEFAULT_CALENDAR_NAME = 'My calendar'

export async function getCalendars(): Promise<Calendar[]> {
  const { data } = await api.get<Calendar[]>('/calendars')
  return data
}

export async function createCalendar(name: string): Promise<Calendar> {
  const { data } = await api.post<{ calendar: Calendar }>('/calendars', { name })
  return data.calendar
}

// One calendar per user: use the first one, or create it on first login.
export async function ensureCalendar(): Promise<Calendar> {
  const calendars = await getCalendars()
  return calendars[0] ?? createCalendar(DEFAULT_CALENDAR_NAME)
}
