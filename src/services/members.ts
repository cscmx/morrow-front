import { api } from '@/lib/api'
import type { MemberPayload } from '@/lib/members'
import type { Member } from '@/types'

export async function getMembers(calendarId: number): Promise<Member[]> {
  const { data } = await api.get<Member[]>('/members', { params: { calendar_id: calendarId } })
  return data
}

// calendar_id goes in the body on create only; update does not send it.
export async function createMember(calendarId: number, payload: MemberPayload): Promise<void> {
  await api.post('/members', { calendar_id: calendarId, ...payload })
}

export async function updateMember(id: number, payload: MemberPayload): Promise<void> {
  await api.put(`/members/${id}`, payload)
}

// Rejects with a 409 error when the member still has appointments.
export async function deleteMember(id: number): Promise<void> {
  await api.delete(`/members/${id}`)
}
