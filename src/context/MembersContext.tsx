import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useCalendar } from '@/context/CalendarContext'
import type { MemberPayload } from '@/lib/members'
import { createMember, deleteMember, getMembers, updateMember } from '@/services/members'
import type { Member } from '@/types'

interface MembersContextValue {
  members: Member[]
  loading: boolean
  error: boolean
  // Each change reloads the list. They reject on API errors so the caller can show them.
  addMember: (payload: MemberPayload) => Promise<void>
  editMember: (id: number, payload: MemberPayload) => Promise<void>
  removeMember: (id: number) => Promise<void>
}

const MembersContext = createContext<MembersContextValue | null>(null)

// Mount inside CalendarProvider: it loads the members of the user's calendar.
export function MembersProvider({ children }: { children: ReactNode }) {
  const { calendar } = useCalendar()
  const calendarId = calendar?.id
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const load = useCallback(async (id: number) => {
    setMembers(await getMembers(id))
  }, [])

  useEffect(() => {
    if (calendarId === undefined) return
    let cancelled = false
    getMembers(calendarId)
      .then((list) => {
        if (cancelled) return
        setMembers(list)
        setError(false)
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [calendarId])

  const addMember = async (payload: MemberPayload) => {
    if (calendarId === undefined) return
    await createMember(calendarId, payload)
    await load(calendarId)
  }

  const editMember = async (id: number, payload: MemberPayload) => {
    if (calendarId === undefined) return
    await updateMember(id, payload)
    await load(calendarId)
  }

  const removeMember = async (id: number) => {
    if (calendarId === undefined) return
    await deleteMember(id)
    await load(calendarId)
  }

  return (
    <MembersContext.Provider value={{ members, loading, error, addMember, editMember, removeMember }}>
      {children}
    </MembersContext.Provider>
  )
}

export function useMembers(): MembersContextValue {
  const context = useContext(MembersContext)
  if (!context) throw new Error('useMembers must be used inside MembersProvider')
  return context
}
