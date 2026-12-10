import { useEffect, useRef, useState } from 'react'
import type FullCalendar from '@fullcalendar/react'
import { Plus } from 'lucide-react'
import { AppointmentCalendar } from '@/components/AppointmentCalendar'
import type { CalendarView } from '@/components/AppointmentCalendar'
import { AppointmentFormDialog } from '@/components/AppointmentFormDialog'
import { CalendarTopbar } from '@/components/CalendarTopbar'
import { DeleteAppointmentDialog } from '@/components/DeleteAppointmentDialog'
import { LiveClock } from '@/components/LiveClock'
import { MemberList } from '@/components/MemberList'
import type { MemberFilter } from '@/components/MemberList'
import { MiniCalendar } from '@/components/MiniCalendar'
import { MobileCalendarNav } from '@/components/MobileCalendarNav'
import { SelectedDayAppointments } from '@/components/SelectedDayAppointments'
import { SettingsMenu } from '@/components/SettingsMenu'
import { UpcomingAppointments } from '@/components/UpcomingAppointments'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { useAuth } from '@/context/AuthContext'
import { useCalendar } from '@/context/CalendarContext'
import { AGENDA_VIEW } from '@/lib/agenda'
import { getDefaultStart, toInputDateTime } from '@/lib/appointmentForm'
import { formatCalendarDate, formatFormDate } from '@/lib/dates'
import type { AppointmentFormValues } from '@/lib/appointmentForm'
import { useIsMobile } from '@/lib/useIsMobile'
import type { Appointment } from '@/types'

interface Editor {
  initialValues: AppointmentFormValues
  // Set when editing an existing appointment.
  appointment?: Appointment
}

// Header, sidebar, topbar and the calendar. On mobile the sidebar is a drawer.
export function CalendarPage() {
  const { user, logout } = useAuth()
  const isMobile = useIsMobile()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { calendar, loading, error } = useCalendar()
  const [editor, setEditor] = useState<Editor | null>(null)
  const [deleting, setDeleting] = useState<Appointment | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const calendarRef = useRef<FullCalendar>(null)
  // Day picked in the mini-calendar ("YYYY-MM-DD"), highlighted in the main calendar.
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  // Current view and range title, reported by the calendar for the topbar.
  const [view, setView] = useState<CalendarView>({ type: 'dayGridMonth', title: '' })

  // Filters: one member, or "none", or nothing; plus the highlights toggle.
  const [memberFilter, setMemberFilter] = useState<MemberFilter>(null)
  const [highlightsOnly, setHighlightsOnly] = useState(false)
  const memberId = typeof memberFilter === 'number' ? memberFilter : undefined
  const noMembers = memberFilter === 'none'

  // Keeps the same object when nothing changed, so datesSet cannot cause a render loop.
  function handleViewChange(next: CalendarView) {
    setView((current) =>
      current.type === next.type && current.title === next.title ? current : next,
    )
  }

  // Mobile only has Month and List: leave Day and Week when the screen gets small.
  useEffect(() => {
    if (isMobile && (view.type === 'timeGridDay' || view.type === 'timeGridWeek')) {
      calendarRef.current?.getApi().changeView('dayGridMonth')
    }
  }, [isMobile, view.type])

  // Mobile "Today": select today and go to it. The list view starts today, so it scrolls to the top.
  function goToday() {
    if (view.type === AGENDA_VIEW) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setSelectedDate(formatFormDate(new Date()).slice(0, 10))
    calendarRef.current?.getApi().today()
  }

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

  // Desktop: a click on a day or slot creates. Mobile: it selects the day (the FAB creates).
  function handleDateClick(date: Date, allDay: boolean) {
    if (isMobile) setSelectedDate(formatCalendarDate(date).slice(0, 10))
    else openCreate(date, allDay)
  }

  // Mobile FAB: create on the selected day, or today. The calendar works in UTC wall time,
  // so the day is passed as UTC midnight, like the desktop "+ New Appointment" button.
  function createOnSelectedDay() {
    const day = selectedDate ?? formatFormDate(new Date()).slice(0, 10)
    openCreate(new Date(`${day}T00:00:00Z`), true)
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

  // Desktop sidebar: mini-calendar, members, upcoming appointments and settings.
  const desktopSidebar = calendar && (
    <>
      <MiniCalendar
        onSelectDate={(date) => {
          setSelectedDate(formatCalendarDate(date).slice(0, 10))
          calendarRef.current?.getApi().gotoDate(date)
        }}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
        <MemberList
          collapsible
          filter={memberFilter}
          onFilterChange={setMemberFilter}
          onChanged={refresh}
        />
        <UpcomingAppointments
          calendarId={calendar.id}
          onSelect={openEdit}
          refreshKey={refreshKey}
          memberId={memberId}
          noMembers={noMembers}
          highlightsOnly={highlightsOnly}
        />
      </div>
      <SettingsMenu onLogout={() => void logout()} />
    </>
  )

  // Mobile drawer: members (with "No members"), the highlights filter and settings.
  // Changing a filter closes the drawer, so the result is visible right away.
  const drawerContent = (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
        <MemberList
          filter={memberFilter}
          onFilterChange={(next) => {
            setMemberFilter(next)
            setDrawerOpen(false)
          }}
          onChanged={refresh}
        />
        <div className="flex items-center gap-2 rounded-2xl bg-white p-4 shadow-sm">
          <Switch
            id="drawer-highlights-only"
            checked={highlightsOnly}
            onCheckedChange={(next) => {
              setHighlightsOnly(next)
              setDrawerOpen(false)
            }}
          />
          <Label htmlFor="drawer-highlights-only" className="text-sm text-gray-900">
            Highlights only
          </Label>
        </div>
      </div>
      <SettingsMenu onLogout={() => void logout()} />
    </>
  )

  return (
    <main className="flex min-h-dvh flex-col gap-3 p-3 pb-24 xl:h-dvh xl:min-h-0 xl:gap-4 xl:p-6">
      <header className="flex items-center justify-between gap-2">
        {isMobile && calendar ? (
          <MobileCalendarNav
            calendarRef={calendarRef}
            view={view}
            onOpenDrawer={() => setDrawerOpen(true)}
            onToday={goToday}
          />
        ) : (
          <>
            <div className="flex items-baseline gap-4">
              <span className="font-heading text-3xl tracking-wider text-gray-900">MORROW</span>
              {user && (
                <span className="hidden font-heading text-lg text-gray-700 xl:inline">
                  Hello, {user.name}
                </span>
              )}
            </div>
            {/* The phone already shows the time. */}
            {!isMobile && <LiveClock />}
          </>
        )}
      </header>
      {loading && <p className="text-gray-700">Loading your calendar…</p>}
      {error && (
        <div className="flex flex-col items-start gap-4">
          <p className="text-gray-900">Something went wrong loading your calendar.</p>
          <Button type="button" variant="outline" onClick={() => window.location.reload()}>
            Reload
          </Button>
          <SettingsMenu onLogout={() => void logout()} />
        </div>
      )}
      {calendar && (
        <>
          <div className="flex gap-4 xl:min-h-0 xl:flex-1">
            {isMobile ? (
              <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
                <SheetContent side="left" className="flex w-80 flex-col gap-4 p-4">
                  <SheetHeader className="p-0">
                    <SheetTitle className="font-heading text-2xl tracking-wider">MORROW</SheetTitle>
                    <SheetDescription className="sr-only">
                      Members, filters and settings
                    </SheetDescription>
                  </SheetHeader>
                  {drawerContent}
                </SheetContent>
              </Sheet>
            ) : (
              <aside className="flex w-64 shrink-0 flex-col gap-4">{desktopSidebar}</aside>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-4 xl:min-h-0">
              {!isMobile && (
                <CalendarTopbar
                  calendarRef={calendarRef}
                  view={view}
                  highlightsOnly={highlightsOnly}
                  onHighlightsOnlyChange={setHighlightsOnly}
                  onNewAppointment={() => {
                    // The calendar works in UTC wall time, so "today" is the local date as UTC midnight.
                    const today = formatFormDate(new Date()).slice(0, 10)
                    openCreate(new Date(`${today}T00:00:00Z`), true)
                  }}
                />
              )}
              <div className="rounded-2xl bg-white p-2 shadow-sm xl:min-h-0 xl:flex-1 xl:p-4">
                <AppointmentCalendar
                  calendarId={calendar.id}
                  onDateClick={handleDateClick}
                  onEventClick={openEdit}
                  refreshKey={refreshKey}
                  calendarRef={calendarRef}
                  selectedDate={selectedDate}
                  onViewChange={handleViewChange}
                  memberId={memberId}
                  noMembers={noMembers}
                  highlightsOnly={highlightsOnly}
                />
              </div>
              {/* The list view already shows the agenda, so both lists are hidden there. */}
              {isMobile && view.type !== AGENDA_VIEW && (
                <>
                  <SelectedDayAppointments
                    calendarId={calendar.id}
                    selectedDay={selectedDate}
                    onSelect={openEdit}
                    refreshKey={refreshKey}
                    memberId={memberId}
                    noMembers={noMembers}
                    highlightsOnly={highlightsOnly}
                  />
                  <UpcomingAppointments
                    calendarId={calendar.id}
                    onSelect={openEdit}
                    refreshKey={refreshKey}
                    memberId={memberId}
                    noMembers={noMembers}
                    highlightsOnly={highlightsOnly}
                  />
                </>
              )}
            </div>
          </div>

          {isMobile && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="New appointment"
              className="fixed right-4 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-40 size-13 rounded-full border border-white/60 bg-[#A7AADD] text-gray-900 shadow-[-4px_-4px_10px_rgba(255,255,255,0.9),8px_8px_18px_rgba(167,170,221,0.55)] hover:bg-[#A7AADD]/85"
              onClick={createOnSelectedDay}
            >
              <Plus className="size-6" />
            </Button>
          )}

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
    </main>
  )
}
