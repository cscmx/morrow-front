import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ensureCalendar } from '@/services/calendars'
import type { Calendar } from '@/types'

interface CalendarContextValue {
  calendar: Calendar | null
  loading: boolean
  error: boolean
}

const CalendarContext = createContext<CalendarContextValue | null>(null)

// Mount only for logged-in users: it loads (or creates) the user's single calendar.
export function CalendarProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CalendarContextValue>({
    calendar: null,
    loading: true,
    error: false,
  })

  useEffect(() => {
    let cancelled = false
    ensureCalendar()
      .then((calendar) => {
        if (!cancelled) setState({ calendar, loading: false, error: false })
      })
      .catch(() => {
        if (!cancelled) setState({ calendar: null, loading: false, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [])

  return <CalendarContext.Provider value={state}>{children}</CalendarContext.Provider>
}

export function useCalendar(): CalendarContextValue {
  const context = useContext(CalendarContext)
  if (!context) throw new Error('useCalendar must be used inside CalendarProvider')
  return context
}
