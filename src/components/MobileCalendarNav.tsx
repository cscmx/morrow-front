import { useState } from 'react'
import type { RefObject } from 'react'
import type FullCalendar from '@fullcalendar/react'
import { Check, ChevronLeft, ChevronRight, Ellipsis } from 'lucide-react'
import type { CalendarView } from '@/components/AppointmentCalendar'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { AGENDA_VIEW } from '@/lib/agenda'

// Mobile only offers Month and List.
const VIEWS = [
  { type: 'dayGridMonth', label: 'Month' },
  { type: AGENDA_VIEW, label: 'List' },
]

interface MobileCalendarNavProps {
  calendarRef: RefObject<FullCalendar | null>
  view: CalendarView
  // Selects today and goes to it.
  onToday: () => void
}

// Header controls for mobile: month title with arrows, and the "⋯" menu (views and Today).
export function MobileCalendarNav({ calendarRef, view, onToday }: MobileCalendarNavProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const api = () => calendarRef.current?.getApi()
  // The agenda has a fixed range, so there is nothing to navigate.
  const isAgenda = view.type === AGENDA_VIEW

  return (
    <>
      <div className="flex min-w-0 flex-1 items-center justify-center gap-1">
        {!isAgenda && (
          <Button size="icon" variant="ghost" aria-label="Previous" onClick={() => api()?.prev()}>
            <ChevronLeft />
          </Button>
        )}
        <h2 className="truncate text-center font-heading text-xl text-gray-900">
          {isAgenda ? 'Upcoming' : view.title}
        </h2>
        {!isAgenda && (
          <Button size="icon" variant="ghost" aria-label="Next" onClick={() => api()?.next()}>
            <ChevronRight />
          </Button>
        )}
      </div>

      <Popover open={menuOpen} onOpenChange={setMenuOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Calendar menu"
            className="rounded-full bg-white/70 shadow-sm"
          >
            <Ellipsis />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-44 rounded-xl bg-white p-1">
          {VIEWS.map(({ type, label }) => (
            <Button
              key={type}
              variant="ghost"
              aria-pressed={view.type === type}
              className="w-full justify-between text-gray-900"
              onClick={() => {
                api()?.changeView(type)
                setMenuOpen(false)
              }}
            >
              {label}
              {view.type === type && <Check />}
            </Button>
          ))}
          {!isAgenda && (
            <Button
              variant="ghost"
              className="w-full justify-start text-gray-900"
              onClick={() => {
                onToday()
                setMenuOpen(false)
              }}
            >
              Today
            </Button>
          )}
        </PopoverContent>
      </Popover>
    </>
  )
}
