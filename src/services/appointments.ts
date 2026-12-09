import { api } from '@/lib/api'
import type { AppointmentPayload } from '@/lib/appointmentForm'
import { toApiRange } from '@/lib/dates'
import type { Appointment } from '@/types'

interface DateRange {
  start: Date | string
  end: Date | string
}

// FullCalendar's range (start, end) maps to the API's `start` and `end` params.
export async function getAppointments(
  calendarId: number,
  range: DateRange,
  memberId?: number,
): Promise<Appointment[]> {
  const { data } = await api.get<Appointment[]>('/appointments', {
    params: { calendar_id: calendarId, ...toApiRange(range), member_id: memberId },
  })
  return data
}

// Appointments starting on or after `fromDay` ("YYYY-MM-DD"), ordered by start date by the API.
export async function getAppointmentsFrom(
  calendarId: number,
  fromDay: string,
  memberId?: number,
): Promise<Appointment[]> {
  const { data } = await api.get<Appointment[]>('/appointments', {
    params: { calendar_id: calendarId, start: fromDay, member_id: memberId },
  })
  return data
}

// The calendar refetches after each change, so these return nothing.
export async function createAppointment(payload: AppointmentPayload): Promise<void> {
  await api.post('/appointments', payload)
}

export async function updateAppointment(id: number, payload: AppointmentPayload): Promise<void> {
  await api.put(`/appointments/${id}`, payload)
}

export async function deleteAppointment(id: number): Promise<void> {
  await api.delete(`/appointments/${id}`)
}
