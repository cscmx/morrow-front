import { Link, Navigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/context/AuthContext'

export function LandingPage() {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated) return <Navigate to="/calendar" replace />

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-md items-center gap-6 rounded-2xl bg-white px-8 py-12 text-center shadow-md">
        <h1 className="text-5xl tracking-wider text-gray-900">MORROW</h1>
        <p className="font-heading text-lg text-gray-700">Your days, thoughtfully arranged</p>
        <Button asChild size="lg" className="mt-2 h-11 rounded-xl px-6 text-base">
          <Link to="/login">Log in / Get Started</Link>
        </Button>
      </Card>
    </main>
  )
}
