import { act, cleanup, render, screen } from '@testing-library/react'
import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/context/AuthContext'
import { api, TOKEN_KEY, USER_KEY } from '@/lib/api'
import type { User } from '@/types'
import { ProtectedRoute } from './ProtectedRoute'

const user: User = { id: 1, name: 'Ana', email: 'ana@example.com' }

function renderAt(path: string) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<p>Landing page</p>} />
          <Route
            path="/calendar"
            element={
              <ProtectedRoute>
                <p>Calendar page</p>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  )
}

function storeSession() {
  localStorage.setItem(TOKEN_KEY, 'abc123')
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(cleanup)

  it('redirects to the landing page when there is no session', () => {
    renderAt('/calendar')

    expect(screen.queryByText('Landing page')).not.toBeNull()
    expect(screen.queryByText('Calendar page')).toBeNull()
  })

  it('renders its children when there is a session', () => {
    storeSession()

    renderAt('/calendar')

    expect(screen.queryByText('Calendar page')).not.toBeNull()
    expect(screen.queryByText('Landing page')).toBeNull()
  })

  it('redirects to the landing page when a 401 ends the session', async () => {
    storeSession()
    api.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
      const response = { data: {}, status: 401, statusText: '', headers: {}, config }
      throw new AxiosError('failed', '401', config, null, response)
    }
    renderAt('/calendar')
    expect(screen.queryByText('Calendar page')).not.toBeNull()

    await act(async () => {
      await api.get('/calendars').catch(() => {})
    })

    expect(screen.queryByText('Landing page')).not.toBeNull()
    expect(screen.queryByText('Calendar page')).toBeNull()
  })
})
