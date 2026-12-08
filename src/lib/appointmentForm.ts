import { formatCalendarDate } from './dates'

export interface AppointmentFormValues {
  title: string
  description: string
  // datetime-local strings: "YYYY-MM-DDTHH:mm"
  start: string
  end: string
  isHighlighted: boolean
}

export interface AppointmentPayload {
  calendar_id: number
  title: string
  description: string
  start_date_time: string
  end_date_time?: string
  is_highlighted: boolean
}

// "YYYY-MM-DDTHH:mm" -> "YYYY-MM-DD HH:mm:00". String only, never through
// new Date(), so nothing is shifted by the time zone.
const toApiDateTime = (value: string): string => `${value.replace('T', ' ')}:00`

// FullCalendar (timeZone 'UTC') or API value -> "YYYY-MM-DDTHH:mm" for datetime-local.
// Reuses formatCalendarDate, so the wall time is kept and nothing is shifted.
export function toInputDateTime(value: Date | string): string {
  return formatCalendarDate(value).slice(0, 16).replace(' ', 'T')
}

// member_ids is never sent here: on update, omitting it keeps the members.
export function formToPayload(values: AppointmentFormValues, calendarId: number): AppointmentPayload {
  const payload: AppointmentPayload = {
    calendar_id: calendarId,
    title: values.title,
    description: values.description,
    start_date_time: toApiDateTime(values.start),
    is_highlighted: values.isHighlighted,
  }
  if (values.end) {
    payload.end_date_time = toApiDateTime(values.end)
  }
  return payload
}
