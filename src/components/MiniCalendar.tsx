import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import { formatFormDate } from '@/lib/dates'

interface MiniCalendarProps {
  // Clicking a day: the date, as FullCalendar gives it (UTC).
  onSelectDate: (date: Date) => void
}

// Small month grid for quick navigation. It has no events.
export function MiniCalendar({ onSelectDate }: MiniCalendarProps) {
  return (
    <div className="mini-calendar rounded-2xl bg-white p-3 shadow-sm">
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        timeZone="UTC"
        firstDay={1}
        now={() => formatFormDate(new Date())}
        headerToolbar={{ left: 'title', right: 'prev,next' }}
        fixedWeekCount={false}
        showNonCurrentDates
        dayHeaderFormat={{ weekday: 'narrow' }}
        dateClick={(info) => onSelectDate(info.date)}
        height="auto"
      />
    </div>
  )
}
