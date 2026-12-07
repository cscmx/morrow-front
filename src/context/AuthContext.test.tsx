import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api, TOKEN_KEY, USER_KEY } from '@/lib/api'
import * as authService from '@/services/auth'
import type { User } from '@/types'
import { AuthProvider, useAuth } from './AuthContext'

vi.mock('@/services/auth')

const user: User = { id: 1, name: 'Ana', email: 'ana@example.com' }
const session = { user, token: 'abc123' }

function wrapper({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>
}

function setup() {
  return renderHook(() => useAuth(), { wrapper })
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetAllMocks()
  })

  afterEach(cleanup)

  it('starts logged out when storage is empty', () => {
    const { result } = setup()

    expect(result.current.user).toBeNull()
    expect(result.current.token).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('restores the session from localStorage', () => {
    localStorage.setItem(TOKEN_KEY, 'abc123')
    localStorage.setItem(USER_KEY, JSON.stringify(user))

    const { result } = setup()

    expect(result.current.user).toEqual(user)
    expect(result.current.token).toBe('abc123')
    expect(result.current.isAuthenticated).toBe(true)
  })

  it('ignores corrupted user data in localStorage', () => {
    localStorage.setItem(TOKEN_KEY, 'abc123')
    localStorage.setItem(USER_KEY, '{not json')

    const { result } = setup()

    expect(result.current.isAuthenticated).toBe(false)
  })

  it('login stores token and user and updates state', async () => {
    vi.mocked(authService.login).mockResolvedValue(session)
    const { result } = setup()

    await act(() => result.current.login('ana@example.com', 'password123'))

    expect(authService.login).toHaveBeenCalledWith('ana@example.com', 'password123')
    expect(localStorage.getItem(TOKEN_KEY)).toBe('abc123')
    expect(JSON.parse(localStorage.getItem(USER_KEY)!)).toEqual(user)
    expect(result.current.user).toEqual(user)
    expect(result.current.isAuthenticated).toBe(true)
  })

  it('login failure leaves the user logged out and rethrows', async () => {
    vi.mocked(authService.login).mockRejectedValue(new Error('Invalid credentials.'))
    const { result } = setup()

    await expect(act(() => result.current.login('ana@example.com', 'bad'))).rejects.toThrow(
      'Invalid credentials.',
    )

    expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('register stores token and user and updates state', async () => {
    vi.mocked(authService.register).mockResolvedValue(session)
    const { result } = setup()

    await act(() => result.current.register('Ana', 'ana@example.com', 'password123'))

    expect(authService.register).toHaveBeenCalledWith('Ana', 'ana@example.com', 'password123')
    expect(localStorage.getItem(TOKEN_KEY)).toBe('abc123')
    expect(result.current.user).toEqual(user)
  })

  it('logout clears state and storage', async () => {
    vi.mocked(authService.logout).mockResolvedValue()
    localStorage.setItem(TOKEN_KEY, 'abc123')
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    const { result } = setup()

    await act(() => result.current.logout())

    expect(authService.logout).toHaveBeenCalled()
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
    expect(localStorage.getItem(USER_KEY)).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('logout clears the session even if the API call fails', async () => {
    vi.mocked(authService.logout).mockRejectedValue(new Error('Network Error'))
    localStorage.setItem(TOKEN_KEY, 'abc123')
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    const { result } = setup()

    await act(() => result.current.logout())

    expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('a 401 from any request logs the user out', async () => {
    localStorage.setItem(TOKEN_KEY, 'abc123')
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    const { result } = setup()
    expect(result.current.isAuthenticated).toBe(true)
    api.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
      const response = { data: {}, status: 401, statusText: '', headers: {}, config }
      throw new AxiosError('Unauthenticated', '401', config, null, response)
    }

    await act(() => api.get('/calendars').catch(() => {}))

    await waitFor(() => expect(result.current.isAuthenticated).toBe(false))
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
  })
})
