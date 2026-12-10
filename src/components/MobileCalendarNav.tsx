import { useState } from 'react'
import type { RefObject } from 'react'
import type FullCalendar from '@fullcalendar/react'
import { Check, ChevronLeft, ChevronRight, Ellipsis, Menu } from 'lucide-react'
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
  onOpenDrawer: () => void
  // Selects today and goes to it (in List view, scrolls to the top).
  onToday: () => void
}

// Mobile header in two rows. Row 1: hamburger, Today and the "⋯" menu (views).
// Row 2: the month title with prev/next arrows, full width.
export function MobileCalendarNav({
  calendarRef,
  view,
  onOpenDrawer,
  onToday,
}: MobileCalendarNavProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const api = () => calendarRef.current?.getApi()
  // The agenda has a fixed range, so there is nothing to navigate.
  const isAgenda = view.type === AGENDA_VIEW

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Open menu"
          className="rounded-full bg-white/70 shadow-sm"
          onClick={onOpenDrawer}
        >
          <Menu />
        </Button>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="rounded-full bg-white/70 text-gray-900 shadow-sm"
            onClick={onToday}
          >
            Today
          </Button>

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
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        {!isAgenda && (
          <Button size="icon" variant="ghost" aria-label="Previous" onClick={() => api()?.prev()}>
            <ChevronLeft />
          </Button>
        )}
        <h2 className="min-w-0 flex-1 text-center font-heading text-3xl text-gray-900">
          {isAgenda ? 'Upcoming' : view.title}
        </h2>
        {!isAgenda && (
          <Button size="icon" variant="ghost" aria-label="Next" onClick={() => api()?.next()}>
            <ChevronRight />
          </Button>
        )}
      </div>
    </div>
  )
}
