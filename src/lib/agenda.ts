import { formatFormDate } from '@/lib/dates'

// The List view is an agenda: from today for 12 months, whatever date is navigated.
export const AGENDA_VIEW = 'listAgenda'

const AGENDA_MONTHS = 12

// FullCalendar works in UTC wall time, so today (local date) is used as UTC midnight.
export function getAgendaRange(now: Date = new Date()): { start: Date; end: Date } {
  const today = formatFormDate(now).slice(0, 10)
  const start = new Date(`${today}T00:00:00Z`)
  const end = new Date(start)
  end.setUTCMonth(end.getUTCMonth() + AGENDA_MONTHS)
  return { start, end }
}
