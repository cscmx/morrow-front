import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatCalendarDate, formatFormDate } from '@/lib/dates'
import { filterAppointments } from '@/lib/filters'
import { getUpcoming } from '@/lib/upcoming'
import { getAppointmentsFrom } from '@/services/appointments'
import type { Appointment } from '@/types'

const MAX_ITEMS = 5

// The API value is a wall time stored as UTC (the calendar shows it unshifted),
// so it is formatted with timeZone 'UTC', like "Dec 15 · 10:00 AM".
function formatWhen(value: string): string {
  const date = new Date(`${formatCalendarDate(value).replace(' ', 'T')}Z`)
  const day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
  const time = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  })
  return `${day} · ${time}`
}

interface UpcomingAppointmentsProps {
  calendarId: number
  onSelect: (appointment: Appointment) => void
  // Increase it to refetch after a change.
  refreshKey: number
  // Same filters as the calendar.
  memberId?: number
  noMembers: boolean
  highlightsOnly: boolean
}

// The next appointments from today (local date), title and time only.
export function UpcomingAppointments({
  calendarId,
  onSelect,
  refreshKey,
  memberId,
  noMembers,
  highlightsOnly,
}: UpcomingAppointmentsProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [error, setError] = useState(false)
  // True until the first response, so later refetches do not flash the loading text.
  const [loading, setLoading] = useState(true)
  // Bumped by the Retry button to run the fetch again.
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    const now = formatFormDate(new Date())
    getAppointmentsFrom(calendarId, now.slice(0, 10), memberId)
      .then((result) => {
        if (cancelled) return
        setError(false)
        // Filter first, so the limit of 5 counts only the appointments that match.
        const filtered = filterAppointments(result, { noMembers, highlightsOnly })
        setAppointments(getUpcoming(filtered, now, MAX_ITEMS))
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
  }, [calendarId, refreshKey, retryKey, memberId, noMembers, highlightsOnly])

  function retry() {
    setError(false)
    setLoading(true)
    setRetryKey((key) => key + 1)
  }

  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm">
      <h2 className="mb-2 text-lg text-gray-900">Upcoming</h2>
      {loading && <p className="text-sm text-gray-700">Loading…</p>}
      {error && (
        <div className="flex flex-col items-start gap-2">
          <p className="text-sm text-gray-900">Could not load your appointments.</p>
          <Button type="button" variant="outline" size="sm" onClick={retry}>
            Retry
          </Button>
        </div>
      )}
      {!loading && !error && appointments.length === 0 && (
        <p className="text-sm text-gray-700">No upcoming appointments.</p>
      )}
      <ul className="flex flex-col gap-1">
        {appointments.map((appointment) => (
          <li key={appointment.id}>
            <button
              type="button"
              onClick={() => onSelect(appointment)}
              className="w-full rounded-xl px-2 py-1.5 text-left hover:bg-[#F6DCCB]/40"
            >
              <span className="flex items-center gap-1 text-sm text-gray-900">
                <span className="truncate">{appointment.title}</span>
                {appointment.is_highlighted && (
                  <Star aria-label="Highlighted" className="size-3 shrink-0 fill-current" />
                )}
              </span>
              <span className="block text-xs text-gray-700">
                {formatWhen(appointment.start_date_time)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
