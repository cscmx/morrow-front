import { useState } from 'react'
import type { RefObject } from 'react'
import type FullCalendar from '@fullcalendar/react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import type { CalendarView } from '@/components/AppointmentCalendar'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { AGENDA_VIEW } from '@/lib/agenda'
import { Switch } from '@/components/ui/switch'

const VIEWS = [
  { type: 'timeGridDay', label: 'Day' },
  { type: 'timeGridWeek', label: 'Week' },
  { type: 'dayGridMonth', label: 'Month' },
  { type: AGENDA_VIEW, label: 'List' },
]

interface CalendarTopbarProps {
  calendarRef: RefObject<FullCalendar | null>
  view: CalendarView
  highlightsOnly: boolean
  onHighlightsOnlyChange: (value: boolean) => void
  onNewAppointment: () => void
}

// View toggles, date range title with navigation, highlights toggle and the new appointment button.
export function CalendarTopbar({
  calendarRef,
  view,
  highlightsOnly,
  onHighlightsOnlyChange,
  onNewAppointment,
}: CalendarTopbarProps) {
  const api = () => calendarRef.current?.getApi()
  // The view only reaches `view` after FullCalendar reports it (datesSet), so the old button
  // would stay active for a moment. The clicked one is active right away; it is ignored as soon
  // as the real view changes (view.type no longer equals the one it was clicked from).
  const [clicked, setClicked] = useState<{ type: string; from: string } | null>(null)
  const activeType = clicked && clicked.from === view.type ? clicked.type : view.type
  // The agenda has a fixed range, so there is nothing to navigate.
  const isAgenda = view.type === AGENDA_VIEW

  function changeView(type: string) {
    setClicked({ type, from: view.type })
    api()?.changeView(type)
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-3 shadow-sm">
      <div className="flex gap-1" role="group" aria-label="Calendar view">
        {VIEWS.map(({ type, label }) => (
          <Button
            key={type}
            size="sm"
            variant={activeType === type ? 'default' : 'ghost'}
            aria-pressed={activeType === type}
            className="transition-none"
            onClick={() => changeView(type)}
          >
            {label}
          </Button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        {!isAgenda && (
          <Button size="icon" variant="ghost" aria-label="Previous" onClick={() => api()?.prev()}>
            <ChevronLeft />
          </Button>
        )}
        <h2 className="min-w-48 text-center text-xl text-gray-900">
          {isAgenda ? 'Upcoming' : view.title}
        </h2>
        {!isAgenda && (
          <Button size="icon" variant="ghost" aria-label="Next" onClick={() => api()?.next()}>
            <ChevronRight />
          </Button>
        )}
        {!isAgenda && (
          <Button
            size="sm"
            variant="outline"
            className="border-gray-200 bg-white text-gray-900 shadow-sm hover:bg-gray-50"
            onClick={() => api()?.today()}
          >
            Today
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Switch
          id="highlights-only"
          checked={highlightsOnly}
          onCheckedChange={onHighlightsOnlyChange}
        />
        <Label htmlFor="highlights-only" className="text-sm text-gray-900">
          Highlights only
        </Label>
      </div>

      <Button
        aria-label="New appointment"
        className="rounded-xl border border-[#A7AADD] bg-[#F1F0FA] text-gray-900 hover:bg-[#A7AADD]/20"
        onClick={onNewAppointment}
      >
        <Plus />
        New
      </Button>
    </div>
  )
}
