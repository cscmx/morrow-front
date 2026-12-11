import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { getAppointmentColor } from '@/components/AppointmentCalendar'
import { Button } from '@/components/ui/button'
import { formatCalendarDate, formatFormDate } from '@/lib/dates'
import { filterAppointments } from '@/lib/filters'
import { getAppointments } from '@/services/appointments'
import type { Appointment } from '@/types'

// "YYYY-MM-DD" as a UTC date, so formatting it never shifts the day.
const toUtcDate = (day: string): Date => new Date(`${day}T00:00:00Z`)

function nextDay(day: string): string {
  const date = toUtcDate(day)
  date.setUTCDate(date.getUTCDate() + 1)
  return date.toISOString().slice(0, 10)
}

// Today's local date as "YYYY-MM-DD".
const getToday = (): string => formatFormDate(new Date()).slice(0, 10)

// "Today · Wed 9" for today, "Fri 11" for any other day.
function formatHeading(day: string): string {
  const label = toUtcDate(day).toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
  return day === getToday() ? `Today · ${label}` : label
}

// The API value is a wall time stored as UTC, so it is formatted with timeZone 'UTC'.
function formatTime(value: string): string {
  return new Date(`${formatCalendarDate(value).replace(' ', 'T')}Z`).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  })
}

interface SelectedDayAppointmentsProps {
  calendarId: number
  // The selected day, "YYYY-MM-DD". Null means today.
  selectedDay: string | null
  onSelect: (appointment: Appointment) => void
  // Increase it to refetch after a change.
  refreshKey: number
  // Same filters as the calendar.
  memberId?: number
  noMembers: boolean
  highlightsOnly: boolean
}

// Mobile: the appointments of the selected day, shown below the calendar.
export function SelectedDayAppointments({
  calendarId,
  selectedDay,
  onSelect,
  refreshKey,
  memberId,
  noMembers,
  highlightsOnly,
}: SelectedDayAppointmentsProps) {
  const day = selectedDay ?? getToday()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [error, setError] = useState(false)
  // True until the first response, so later refetches do not flash the loading text.
  const [loading, setLoading] = useState(true)
  // Bumped by the Retry button to run the fetch again.
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    // The API range is whole days and the end is exclusive, like FullCalendar's.
    getAppointments(calendarId, { start: day, end: nextDay(day) }, memberId)
      .then((result) => {
        if (cancelled) return
        setError(false)
        const onDay = result.filter((a) => formatCalendarDate(a.start_date_time).startsWith(day))
        setAppointments(
          filterAppointments(onDay, { noMembers, highlightsOnly }).sort((a, b) =>
            formatCalendarDate(a.start_date_time).localeCompare(
              formatCalendarDate(b.start_date_time),
            ),
          ),
        )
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
  }, [calendarId, day, refreshKey, retryKey, memberId, noMembers, highlightsOnly])

  function retry() {
    setError(false)
    setLoading(true)
    setRetryKey((key) => key + 1)
  }

  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm">
      <h2 className="mb-2 font-heading text-lg text-gray-900">{formatHeading(day)}</h2>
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
        <p className="text-sm text-gray-700">No appointments this day.</p>
      )}
      <ul className="flex flex-col gap-1">
        {appointments.map((appointment) => (
          <li key={appointment.id}>
            <button
              type="button"
              onClick={() => onSelect(appointment)}
              className="flex w-full items-start gap-3 rounded-xl px-2 py-1.5 text-left hover:bg-[#F6DCCB]/40"
            >
              <span
                aria-hidden="true"
                className="mt-1.5 size-3 shrink-0 rounded-full"
                style={{ backgroundColor: getAppointmentColor(appointment) }}
              />
              <span className="min-w-0 flex-1">
                <span className="block wrap-anywhere text-sm text-gray-900">
                  {appointment.title}
                  {appointment.is_highlighted && (
                    <Star
                      aria-label="Highlighted"
                      className="ml-1 inline size-3 fill-current align-baseline"
                    />
                  )}
                </span>
                <span className="block text-xs text-gray-700">
                  {formatTime(appointment.start_date_time)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
