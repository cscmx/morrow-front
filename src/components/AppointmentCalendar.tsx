import { useCallback, useEffect, useMemo, useState } from 'react'
import type { RefObject } from 'react'
import { Star } from 'lucide-react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import listPlugin from '@fullcalendar/list'
import interactionPlugin from '@fullcalendar/interaction'
import type { EventClickArg, EventContentArg, EventSourceFunc } from '@fullcalendar/core'
import { ListEventContent } from '@/components/ListEventContent'
import { Button } from '@/components/ui/button'
import { formatCalendarDate, formatFormDate } from '@/lib/dates'
import { AGENDA_VIEW, getAgendaRange } from '@/lib/agenda'
import { filterAppointments } from '@/lib/filters'
import { useIsMobile } from '@/lib/useIsMobile'
import { getAppointments } from '@/services/appointments'
import type { Appointment } from '@/types'

const NEUTRAL_COLOR = '#E5E7EB'
const TEXT_COLOR = '#1F2937'

// Defined once: a new function on every render makes FullCalendar rebuild the view,
// which fires datesSet again and loops. It ignores the navigated date on purpose.
const agendaVisibleRange = () => getAgendaRange()

// Also stable, for the same reason.
const calendarNow = () => formatFormDate(new Date())

// Highlighted events get a stronger border (see .fc-event-highlighted in index.css).
const highlightClass = (arg: EventContentArg): string[] =>
  (arg.event.extendedProps.appointment as Appointment).is_highlighted
    ? ['fc-event-highlighted']
    : []

// Month, week and day: a star before the text on highlighted events. Other events return
// true, which tells FullCalendar to keep its default content (undefined renders nothing).
// The List view has its own content.
function renderEventContent(arg: EventContentArg) {
  if (!(arg.event.extendedProps.appointment as Appointment).is_highlighted) return true
  return (
    <div className="flex min-w-0 items-center gap-1 px-1">
      <Star aria-label="Highlighted" className="size-3 shrink-0 fill-current" />
      <span className="truncate">
        {arg.timeText && `${arg.timeText} `}
        {arg.event.title}
      </span>
    </div>
  )
}

// The appointment takes the color of its first member, or neutral gray without members.
export function getAppointmentColor(appointment: Appointment): string {
  return appointment.members[0]?.color ?? NEUTRAL_COLOR
}

interface AppointmentCalendarProps {
  calendarId: number
  // Clicking a day or time slot: the clicked date, as FullCalendar gives it (UTC).
  // allDay is true for month view clicks and the all-day row.
  onDateClick: (date: Date, allDay: boolean) => void
  onEventClick: (appointment: Appointment) => void
  // Increase it to refetch the events after a change.
  refreshKey: number
  // Lets the page drive the calendar (go to a date, change view).
  calendarRef: RefObject<FullCalendar | null>
  // Day picked in the mini-calendar, as "YYYY-MM-DD". It is highlighted in every view.
  selectedDate: string | null
  // Called when the visible range or the view changes (for the topbar).
  onViewChange: (view: CalendarView) => void
  // Filters: memberId goes to the API, the other two are applied here.
  memberId?: number
  noMembers: boolean
  highlightsOnly: boolean
}

export interface CalendarView {
  type: string
  title: string
}

export function AppointmentCalendar({
  calendarId,
  onDateClick,
  onEventClick,
  refreshKey,
  calendarRef,
  selectedDate,
  onViewChange,
  memberId,
  noMembers,
  highlightsOnly,
}: AppointmentCalendarProps) {
  const [error, setError] = useState(false)
  const isMobile = useIsMobile()
  // Current view type, to size each view differently on mobile. Same value = no re-render.
  const [viewType, setViewType] = useState('dayGridMonth')
  const isAgenda = viewType === AGENDA_VIEW
  // List view accordion: the one expanded appointment (id and its day), if any.
  const [expanded, setExpanded] = useState<{ id: number; day: string } | null>(null)
  const expandedId = expanded?.id ?? null

  // Opening a row closes the one that was open; clicking the open row closes it.
  function toggleExpanded(appointment: Appointment) {
    const day = formatCalendarDate(appointment.start_date_time).slice(0, 10)
    setExpanded((current) => (current?.id === appointment.id ? null : { id: appointment.id, day }))
  }

  // List view: the edit button opens the editor, any other click toggles the row.
  // Other views: a click opens the editor.
  function handleEventClick(info: EventClickArg) {
    const appointment = info.event.extendedProps.appointment as Appointment
    if (info.view.type !== AGENDA_VIEW) return onEventClick(appointment)

    const target = info.jsEvent.target
    if (target instanceof Element && target.closest('[data-edit-appointment]')) {
      return onEventClick(appointment)
    }
    toggleExpanded(appointment)
  }

  // Adds the highlight class to the selected day (day cells, week headers, list headers).
  // On mobile the list view has no selected day: the header of the expanded row's day is tinted instead.
  const selectedDayClass = (arg: { date: Date; view: { type: string } }): string[] =>
    selectedDate &&
    !(isMobile && arg.view.type === AGENDA_VIEW) &&
    formatCalendarDate(arg.date).slice(0, 10) === selectedDate
      ? ['fc-day-selected']
      : []

  // Day headers: the selected day, plus (mobile list) the day of the tapped appointment.
  const dayHeaderClass = (arg: { date: Date; view: { type: string } }): string[] =>
    isMobile &&
    arg.view.type === AGENDA_VIEW &&
    expanded &&
    formatCalendarDate(arg.date).slice(0, 10) === expanded.day
      ? [...selectedDayClass(arg), 'fc-day-expanded']
      : selectedDayClass(arg)

  useEffect(() => {
    // 0 is the initial render: FullCalendar already fetches by itself.
    if (refreshKey > 0) calendarRef.current?.getApi().refetchEvents()
  }, [refreshKey, calendarRef])

  const loadEvents: EventSourceFunc = useCallback(
    (info, success, failure) => {
      getAppointments(calendarId, { start: info.start, end: info.end }, memberId)
        .then((appointments) => {
          setError(false)
          success(
            filterAppointments(appointments, { noMembers, highlightsOnly }).map((appointment) => {
              const color = getAppointmentColor(appointment)
              return {
                id: String(appointment.id),
                title: appointment.title,
                start: appointment.start_date_time,
                end: appointment.end_date_time,
                backgroundColor: color,
                borderColor: color,
                textColor: TEXT_COLOR,
                extendedProps: { appointment },
              }
            }),
          )
        })
        .catch((err: Error) => {
          setError(true)
          failure(err)
        })
    },
    [calendarId, memberId, noMembers, highlightsOnly],
  )

  // Memoized: it only changes when a row is expanded, never on a view change.
  const views = useMemo(
    () => ({
      [AGENDA_VIEW]: {
        type: 'list',
        visibleRange: agendaVisibleRange,
        eventContent: (arg: EventContentArg) => {
          const appointment = arg.event.extendedProps.appointment as Appointment
          return (
            <ListEventContent
              appointment={appointment}
              expanded={expandedId === appointment.id}
            />
          )
        },
      },
    }),
    [expandedId],
  )

  return (
    <div className="flex h-full flex-col">
      {error && (
        <div className="mb-2 flex items-center gap-3">
          <p className="text-sm text-gray-900">Something went wrong loading your appointments.</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => calendarRef.current?.getApi().refetchEvents()}
          >
            Retry
          </Button>
        </div>
      )}
      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        timeZone="UTC"
        firstDay={1}
        now={calendarNow}
        eventClassNames={highlightClass}
        eventContent={renderEventContent}
        dayCellClassNames={selectedDayClass}
        dayHeaderClassNames={dayHeaderClass}
        headerToolbar={false}
        datesSet={(info) => {
          setViewType(info.view.type)
          onViewChange({ type: info.view.type, title: info.view.title })
        }}
        events={loadEvents}
        dateClick={(info) => onDateClick(info.date, info.allDay)}
        eventClick={handleEventClick}
        eventDidMount={(info) => {
          // Native tooltip with the description (List rows expand to show it instead).
          const { description } = info.event.extendedProps.appointment as Appointment
          if (info.view.type !== AGENDA_VIEW && description) info.el.title = description
        }}
        views={views}
        // Mobile month: no height, so aspectRatio sets the cell shape (FullCalendar ignores it
        // when a height is set). Mobile list: natural height, so the page scrolls.
        // Extra events go behind "+more".
        height={isMobile ? (isAgenda ? 'auto' : undefined) : '100%'}
        aspectRatio={isMobile && !isAgenda ? 1 : undefined}
        dayMaxEvents={isMobile}
        nowIndicator
        eventDisplay="block"
      />
    </div>
  )
}
