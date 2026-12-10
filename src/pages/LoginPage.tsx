import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/context/AuthContext'
import { getApiErrorMessage, getFieldErrors } from '@/lib/errors'

type Mode = 'login' | 'register'

export function LoginPage() {
  const { isAuthenticated, login, register } = useAuth()
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) return <Navigate to="/calendar" replace />

  const isRegister = mode === 'register'

  function switchMode(next: Mode) {
    setMode(next)
    setFieldErrors({})
    setFormError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFieldErrors({})
    setFormError(null)
    setSubmitting(true)
    try {
      if (isRegister) {
        await register(name, email, password)
      } else {
        await login(email, password)
      }
      // On success the session changes and the redirect above takes over.
    } catch (error) {
      const errors = getFieldErrors(error)
      setFieldErrors(errors)
      // Field errors are shown under their inputs; anything else goes in the banner.
      if (Object.keys(errors).length === 0) setFormError(getApiErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-md gap-6 rounded-2xl bg-white px-8 py-10 shadow-md">
        <div className="text-center">
          <h1 className="text-4xl tracking-wider text-gray-900">MORROW</h1>
          <p className="mt-2 text-sm text-gray-600">
            {isRegister ? 'Create your account' : 'Welcome back'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1" role="tablist">
          <Button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            variant={isRegister ? 'ghost' : 'outline'}
            className="rounded-lg"
            onClick={() => switchMode('login')}
          >
            Log in
          </Button>
          <Button
            type="button"
            role="tab"
            aria-selected={isRegister}
            variant={isRegister ? 'outline' : 'ghost'}
            className="rounded-lg"
            onClick={() => switchMode('register')}
          >
            Register
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          {formError && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
              {formError}
            </p>
          )}

          {isRegister && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={Boolean(fieldErrors.name)}
                required
              />
              {fieldErrors.name && <p className="text-sm text-red-700">{fieldErrors.name}</p>}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              required
            />
            {fieldErrors.email && <p className="text-sm text-red-700">{fieldErrors.email}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              required
            />
            {fieldErrors.password && (
              <p className="text-sm text-red-700">{fieldErrors.password}</p>
            )}
          </div>

          <Button type="submit" size="lg" className="mt-2 h-11 rounded-xl" disabled={submitting}>
            {submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
          </Button>
        </form>
      </Card>
    </main>
  )
}
