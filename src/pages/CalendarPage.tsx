import { LogOut, Settings } from 'lucide-react'
import { AppointmentCalendar } from '@/components/AppointmentCalendar'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useAuth } from '@/context/AuthContext'
import { useCalendar } from '@/context/CalendarContext'

// Basic calendar: the sidebar and topbar are added in later features.
export function CalendarPage() {
  const { user, logout } = useAuth()
  const { calendar, loading, error } = useCalendar()

  return (
    <main className="relative flex h-screen flex-col gap-4 p-6 pb-24">
      {loading && <p className="text-gray-700">Loading your calendar…</p>}
      {error && (
        <p className="text-gray-900">Something went wrong loading your calendar. Please reload.</p>
      )}
      {calendar && (
        <>
          <h1 className="font-heading text-3xl text-gray-900">Hello, {user?.name}</h1>
          <div className="min-h-0 flex-1 rounded-2xl bg-white p-4 shadow-sm">
            <AppointmentCalendar calendarId={calendar.id} />
          </div>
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
