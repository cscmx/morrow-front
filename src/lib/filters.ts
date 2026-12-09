import type { Appointment } from '@/types'

export interface AppointmentFilters {
  noMembers: boolean
  highlightsOnly: boolean
}

// Frontend-only filters. The member filter is done by the API (member_id).
export function filterAppointments(
  appointments: Appointment[],
  { noMembers, highlightsOnly }: AppointmentFilters,
): Appointment[] {
  return appointments.filter(
    (a) => (!noMembers || a.members.length === 0) && (!highlightsOnly || a.is_highlighted),
  )
}
