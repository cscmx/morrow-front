import { LogOut, Settings } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useAuth } from '@/context/AuthContext'
import { useCalendar } from '@/context/CalendarContext'

// Empty shell: the calendar, sidebar and topbar are added in later features.
export function CalendarPage() {
  const { user, logout } = useAuth()
  const { loading, error } = useCalendar()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/', { replace: true })
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center p-6">
      {loading && <p className="text-gray-700">Loading your calendar…</p>}
      {error && (
        <p className="text-gray-900">Something went wrong loading your calendar. Please reload.</p>
      )}
      {!loading && !error && (
        <h1 className="text-3xl text-gray-900">Hello, {user?.name}</h1>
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
              onClick={handleLogout}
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
