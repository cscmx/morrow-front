import { useCallback, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import listPlugin from '@fullcalendar/list'
import interactionPlugin from '@fullcalendar/interaction'
import type { EventSourceFunc } from '@fullcalendar/core'
import { getAppointments } from '@/services/appointments'
import type { Appointment } from '@/types'

const NEUTRAL_COLOR = '#E5E7EB'
const TEXT_COLOR = '#1F2937'

// The appointment takes the color of its first member, or neutral gray without members.
export function getAppointmentColor(appointment: Appointment): string {
  return appointment.members[0]?.color ?? NEUTRAL_COLOR
}

export function AppointmentCalendar({ calendarId }: { calendarId: number }) {
  const [error, setError] = useState(false)

  const loadEvents: EventSourceFunc = useCallback(
    (info, success, failure) => {
      getAppointments(calendarId, { start: info.start, end: info.end })
        .then((appointments) => {
          setError(false)
          success(
            appointments.map((appointment) => {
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
    [calendarId],
  )

  return (
    <div className="flex h-full flex-col">
      {error && (
        <p className="mb-2 text-sm text-gray-900">
          Something went wrong loading your appointments.
        </p>
      )}
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        timeZone="UTC"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
        }}
        buttonText={{ today: 'Today', month: 'Month', week: 'Week', day: 'Day', list: 'List' }}
        events={loadEvents}
        height="100%"
        nowIndicator
        eventDisplay="block"
      />
    </div>
  )
}
