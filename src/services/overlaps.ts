import { api } from '@/lib/api'
import type { AppointmentPayload } from '@/lib/appointmentForm'
import type { Appointment } from '@/types'

type OverlapQuery = Pick<AppointmentPayload, 'calendar_id' | 'start_date_time'> &
  Partial<Pick<AppointmentPayload, 'end_date_time'>>

// Takes the API-formatted values from formToPayload (no conversion here).
// Send appointmentId when editing so the appointment does not collide with itself.
// The endpoint only warns: it never blocks saving.
export async function checkOverlaps(query: OverlapQuery, appointmentId?: number): Promise<boolean> {
  const params: Record<string, string | number> = {
    calendar_id: query.calendar_id,
    start_date_time: query.start_date_time,
  }
  if (query.end_date_time) {
    params.end_date_time = query.end_date_time
  }
  if (appointmentId !== undefined) {
    params.appointment_id = appointmentId
  }
  const { data } = await api.get<Appointment[]>('/appointments/overlaps', { params })
  return data.length > 0
}
