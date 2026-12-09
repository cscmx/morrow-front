import type { Appointment } from '@/types'
import { formatCalendarDate } from './dates'

// Appointments that have not ended yet (ongoing ones included), first `limit`,
// in the order the API gives them. `now` is the local wall time as
// "YYYY-MM-DD HH:mm:ss" (formatFormDate); end times are wall times stored as UTC,
// so both are compared as strings in the same format.
export function getUpcoming(appointments: Appointment[], now: string, limit: number): Appointment[] {
  return appointments
    .filter((appointment) => formatCalendarDate(appointment.end_date_time) > now)
    .slice(0, limit)
}
