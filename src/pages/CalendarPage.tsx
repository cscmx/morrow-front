import { useAuth } from '@/context/AuthContext'

// Placeholder: the calendar shell replaces this in the next feature.
export function CalendarPage() {
  const { user } = useAuth()

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <h1 className="text-3xl text-gray-900">Welcome, {user?.name}</h1>
    </main>
  )
}
