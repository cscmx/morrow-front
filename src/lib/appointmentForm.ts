import { formatCalendarDate, formatFormDate } from './dates'

export interface AppointmentFormValues {
  title: string
  description: string
  // datetime-local strings: "YYYY-MM-DDTHH:mm"
  start: string
  end: string
  isHighlighted: boolean
  memberIds: number[]
}

export interface AppointmentPayload {
  calendar_id: number
  title: string
  description: string
  start_date_time: string
  end_date_time: string
  is_highlighted: boolean
  member_ids: number[]
}

// "YYYY-MM-DDTHH:mm" -> "YYYY-MM-DD HH:mm:00". String only, never through
// new Date(), so nothing is shifted by the time zone.
const toApiDateTime = (value: string): string => `${value.replace('T', ' ')}:00`

// FullCalendar (timeZone 'UTC') or API value -> "YYYY-MM-DDTHH:mm" for datetime-local.
// Reuses formatCalendarDate, so the wall time is kept and nothing is shifted.
export function toInputDateTime(value: Date | string): string {
  return formatCalendarDate(value).slice(0, 16).replace(' ', 'T')
}

const DATETIME_LOCAL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/

const isLeapYear = (year: number): boolean =>
  (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0

function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28
  return [4, 6, 9, 11].includes(month) ? 30 : 31
}

const pad = (value: number, length = 2): string => String(value).padStart(length, '0')

// "YYYY-MM-DDTHH:mm" plus (or minus) minutes, as the same format. Plain calendar math on the
// numbers, never through Date, so there is no time zone or daylight saving involved.
export function addMinutes(value: string, minutes: number): string {
  const match = DATETIME_LOCAL.exec(value)
  if (!match) throw new Error(`Invalid datetime-local value: ${value}`)
  const [year, month, day, hours, mins] = match.slice(1).map(Number)

  const total = hours * 60 + mins + minutes
  const minuteOfDay = ((total % 1440) + 1440) % 1440
  let newYear = year
  let newMonth = month
  let newDay = day + Math.floor(total / 1440)

  while (newDay > daysInMonth(newYear, newMonth)) {
    newDay -= daysInMonth(newYear, newMonth)
    newMonth += 1
    if (newMonth > 12) {
      newMonth = 1
      newYear += 1
    }
  }
  while (newDay < 1) {
    newMonth -= 1
    if (newMonth < 1) {
      newMonth = 12
      newYear -= 1
    }
    newDay += daysInMonth(newYear, newMonth)
  }

  const time = `${pad(Math.floor(minuteOfDay / 60))}:${pad(minuteOfDay % 60)}`
  return `${pad(newYear, 4)}-${pad(newMonth)}-${pad(newDay)}T${time}`
}

// Days since 1970-01-01 for a calendar date (proleptic Gregorian). Integer math only.
function daysFromCivil(year: number, month: number, day: number): number {
  const y = month <= 2 ? year - 1 : year
  const era = Math.floor(y / 400)
  const yearOfEra = y - era * 400
  const dayOfYear = Math.floor((153 * (month + (month > 2 ? -3 : 9)) + 2) / 5) + day - 1
  const dayOfEra = yearOfEra * 365 + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100) + dayOfYear
  return era * 146097 + dayOfEra
}

function toMinutes(value: string): number {
  const match = DATETIME_LOCAL.exec(value)
  if (!match) throw new Error(`Invalid datetime-local value: ${value}`)
  const [year, month, day, hours, mins] = match.slice(1).map(Number)
  return daysFromCivil(year, month, day) * 1440 + hours * 60 + mins
}

// Minutes from `from` to `to` (negative if `to` is earlier). Same plain calendar math as
// addMinutes, never through Date.
export function minutesBetween(from: string, to: string): number {
  return toMinutes(to) - toMinutes(from)
}

export const DEFAULT_DURATION_MINUTES = 30

// End for a new start, like iOS Calendar: keep the current duration (old end - old start).
// With no usable old end (empty, invalid, or not after the old start) the default duration is
// used. An empty or still-being-typed new start gives an empty end.
export function endForStartChange(oldStart: string, oldEnd: string, newStart: string): string {
  let duration = DEFAULT_DURATION_MINUTES
  try {
    const current = minutesBetween(oldStart, oldEnd)
    if (current > 0) duration = current
  } catch {
    // empty or invalid old values: keep the default duration
  }
  try {
    return addMinutes(newStart, duration)
  } catch {
    return ''
  }
}

// Start proposed when clicking the calendar. Month view clicks are all-day (00:00):
// today -> next half hour (local time), another day -> 09:00. Timed clicks keep their time.
export function getDefaultStart(clicked: Date, allDay: boolean, now: Date = new Date()): string {
  if (!allDay) return toInputDateTime(clicked)

  const day = toInputDateTime(clicked).slice(0, 10)
  const nowInput = toInputDateTime(formatFormDate(now))
  if (day !== nowInput.slice(0, 10)) return `${day}T09:00`

  const next = new Date(now)
  const hasRemainder = next.getSeconds() > 0 || next.getMilliseconds() > 0
  next.setMinutes(next.getMinutes() + (hasRemainder ? 1 : 0), 0, 0)
  next.setMinutes(Math.ceil(next.getMinutes() / 30) * 30)
  return toInputDateTime(formatFormDate(next))
}

// member_ids is always sent, even empty: on update the list replaces the current
// members, so an empty list is how all of them are removed.
export function formToPayload(values: AppointmentFormValues, calendarId: number): AppointmentPayload {
  // The API update rule requires end_date_time, so an empty end is sent as start + default.
  const end = values.end || addMinutes(values.start, DEFAULT_DURATION_MINUTES)
  return {
    calendar_id: calendarId,
    title: values.title,
    description: values.description,
    start_date_time: toApiDateTime(values.start),
    end_date_time: toApiDateTime(end),
    is_highlighted: values.isHighlighted,
    member_ids: values.memberIds,
  }
}
