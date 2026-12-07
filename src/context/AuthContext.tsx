import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { setUnauthorizedHandler, TOKEN_KEY, USER_KEY } from '@/lib/api'
import * as authService from '@/services/auth'
import type { AuthResponse, User } from '@/types'

interface AuthContextValue {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

interface Session {
  user: User | null
  token: string | null
}

const EMPTY_SESSION: Session = { user: null, token: null }

const AuthContext = createContext<AuthContextValue | null>(null)

function readStoredSession(): Session {
  const token = localStorage.getItem(TOKEN_KEY)
  const rawUser = localStorage.getItem(USER_KEY)
  if (!token || !rawUser) return EMPTY_SESSION
  try {
    return { token, user: JSON.parse(rawUser) as User }
  } catch {
    return EMPTY_SESSION
  }
}

function clearStoredSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(readStoredSession)

  const endSession = useCallback(() => {
    clearStoredSession()
    setSession(EMPTY_SESSION)
  }, [])

  // Called by the axios interceptor on 401. App then shows the Landing page.
  useEffect(() => {
    setUnauthorizedHandler(endSession)
  }, [endSession])

  const startSession = useCallback(({ user, token }: AuthResponse) => {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    setSession({ user, token })
  }, [])

  const login = useCallback(
    async (email: string, password: string) => {
      startSession(await authService.login(email, password))
    },
    [startSession],
  )

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      startSession(await authService.register(name, email, password))
    },
    [startSession],
  )

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } catch {
      // The local session must end even if the API is unreachable.
    } finally {
      endSession()
    }
  }, [endSession])

  const value = useMemo<AuthContextValue>(
    () => ({
      ...session,
      isAuthenticated: session.token !== null && session.user !== null,
      login,
      register,
      logout,
    }),
    [session, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
