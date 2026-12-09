import { useState } from 'react'
import { LogOut, Settings } from 'lucide-react'
import { AppointmentCalendar } from '@/components/AppointmentCalendar'
import { AppointmentFormDialog } from '@/components/AppointmentFormDialog'
import { DeleteAppointmentDialog } from '@/components/DeleteAppointmentDialog'
import { MemberList } from '@/components/MemberList'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useAuth } from '@/context/AuthContext'
import { useCalendar } from '@/context/CalendarContext'
import { getDefaultStart, toInputDateTime } from '@/lib/appointmentForm'
import type { AppointmentFormValues } from '@/lib/appointmentForm'
import type { Appointment } from '@/types'

interface Editor {
  initialValues: AppointmentFormValues
  // Set when editing an existing appointment.
  appointment?: Appointment
}

// Basic calendar: the sidebar and topbar are added in later features.
export function CalendarPage() {
  const { user, logout } = useAuth()
  const { calendar, loading, error } = useCalendar()
  const [editor, setEditor] = useState<Editor | null>(null)
  const [deleting, setDeleting] = useState<Appointment | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const refresh = () => setRefreshKey((key) => key + 1)

  function openCreate(date: Date, allDay: boolean) {
    setEditor({
      initialValues: {
        title: '',
        description: '',
        start: getDefaultStart(date, allDay),
        end: '',
        isHighlighted: false,
        memberIds: [],
      },
    })
  }

  function openEdit(appointment: Appointment) {
    setEditor({
      appointment,
      initialValues: {
        title: appointment.title,
        description: appointment.description ?? '',
        start: toInputDateTime(appointment.start_date_time),
        end: toInputDateTime(appointment.end_date_time),
        isHighlighted: appointment.is_highlighted,
        memberIds: appointment.members.map((member) => member.id),
      },
    })
  }

  function askDelete() {
    if (!editor?.appointment) return
    setDeleting(editor.appointment)
    setEditor(null)
  }

  return (
    <main className="relative flex h-screen flex-col gap-4 p-6 pb-24">
      {loading && <p className="text-gray-700">Loading your calendar…</p>}
      {error && (
        <p className="text-gray-900">Something went wrong loading your calendar. Please reload.</p>
      )}
      {calendar && (
        <>
          <h1 className="font-heading text-3xl text-gray-900">Hello, {user?.name}</h1>
          <div className="flex min-h-0 flex-1 gap-4">
            <aside className="w-64 shrink-0 overflow-y-auto">
              <MemberList onChanged={refresh} />
            </aside>
            <div className="min-h-0 min-w-0 flex-1 rounded-2xl bg-white p-4 shadow-sm">
              <AppointmentCalendar
                calendarId={calendar.id}
                onDateClick={openCreate}
                onEventClick={openEdit}
                refreshKey={refreshKey}
              />
            </div>
          </div>

          {editor && (
            <AppointmentFormDialog
              open
              onOpenChange={(open) => !open && setEditor(null)}
              calendarId={calendar.id}
              initialValues={editor.initialValues}
              appointmentId={editor.appointment?.id}
              onSaved={refresh}
              onDelete={askDelete}
            />
          )}

          {deleting && (
            <DeleteAppointmentDialog
              open
              onOpenChange={(open) => !open && setDeleting(null)}
              appointmentId={deleting.id}
              appointmentTitle={deleting.title}
              onDeleted={() => {
                setDeleting(null)
                refresh()
              }}
            />
          )}
        </>
      )}

      <div className="absolute bottom-6 left-6">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Settings">
              <Settings />
            </Button>
          </PopoverTrigger>
          <PopoverContent side="top" align="start" className="w-44 rounded-xl bg-white p-1">
            <Button
              variant="ghost"
              className="w-full justify-start text-gray-900"
              onClick={() => void logout()}
            >
              <LogOut />
              Log out
            </Button>
          </PopoverContent>
        </Popover>
      </div>
    </main>
  )
}
