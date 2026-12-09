import type { RefObject } from 'react'
import type FullCalendar from '@fullcalendar/react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import type { CalendarView } from '@/components/AppointmentCalendar'
import { Button } from '@/components/ui/button'

const VIEWS = [
  { type: 'timeGridDay', label: 'Day' },
  { type: 'timeGridWeek', label: 'Week' },
  { type: 'dayGridMonth', label: 'Month' },
  { type: 'listWeek', label: 'List' },
]

interface CalendarTopbarProps {
  calendarRef: RefObject<FullCalendar | null>
  view: CalendarView
  onNewAppointment: () => void
}

// View toggles, date range title with navigation, and the new appointment button.
export function CalendarTopbar({ calendarRef, view, onNewAppointment }: CalendarTopbarProps) {
  const api = () => calendarRef.current?.getApi()

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-3 shadow-sm">
      <div className="flex gap-1" role="group" aria-label="Calendar view">
        {VIEWS.map(({ type, label }) => (
          <Button
            key={type}
            size="sm"
            variant={view.type === type ? 'default' : 'ghost'}
            aria-pressed={view.type === type}
            onClick={() => api()?.changeView(type)}
          >
            {label}
          </Button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <Button size="icon" variant="ghost" aria-label="Previous" onClick={() => api()?.prev()}>
          <ChevronLeft />
        </Button>
        <h2 className="min-w-48 text-center text-xl text-gray-900">{view.title}</h2>
        <Button size="icon" variant="ghost" aria-label="Next" onClick={() => api()?.next()}>
          <ChevronRight />
        </Button>
        <Button size="sm" variant="outline" onClick={() => api()?.today()}>
          Today
        </Button>
      </div>

      <Button className="rounded-xl" onClick={onNewAppointment}>
        <Plus />
        New Appointment
      </Button>
    </div>
  )
}
