import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api, setUnauthorizedHandler, TOKEN_KEY, USER_KEY } from './api'

function respondWith(status: number) {
  api.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
    const response = { data: {}, status, statusText: '', headers: {}, config }
    if (status >= 400) {
      throw new AxiosError('failed', String(status), config, null, response)
    }
    return response
  }
}

describe('api client', () => {
  const onUnauthorized = vi.fn()

  beforeEach(() => {
    localStorage.clear()
    onUnauthorized.mockReset()
    setUnauthorizedHandler(onUnauthorized)
  })

  it('attaches the Bearer token when one is stored', async () => {
    localStorage.setItem(TOKEN_KEY, 'abc123')
    let auth: unknown
    api.defaults.adapter = async (config) => {
      auth = config.headers.get('Authorization')
      return { data: {}, status: 200, statusText: '', headers: {}, config }
    }

    await api.get('/calendars')

    expect(auth).toBe('Bearer abc123')
  })

  it('sends no Authorization header without a token', async () => {
    let auth: unknown = 'unset'
    api.defaults.adapter = async (config) => {
      auth = config.headers.get('Authorization')
      return { data: {}, status: 200, statusText: '', headers: {}, config }
    }

    await api.get('/calendars')

    expect(auth).toBeUndefined()
  })

  it('on 401 clears the session and calls onUnauthorized', async () => {
    localStorage.setItem(TOKEN_KEY, 'abc123')
    localStorage.setItem(USER_KEY, JSON.stringify({ id: 1 }))
    respondWith(401)

    await expect(api.get('/calendars')).rejects.toThrow()

    expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
    expect(localStorage.getItem(USER_KEY)).toBeNull()
    expect(onUnauthorized).toHaveBeenCalledOnce()
  })

  it('ignores 401 from /login so the form can show the error', async () => {
    localStorage.setItem(TOKEN_KEY, 'abc123')
    respondWith(401)

    await expect(api.post('/login', {})).rejects.toThrow()

    expect(localStorage.getItem(TOKEN_KEY)).toBe('abc123')
    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it('ignores 401 from /register', async () => {
    respondWith(401)

    await expect(api.post('/register', {})).rejects.toThrow()

    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it('does not touch the session on other errors', async () => {
    localStorage.setItem(TOKEN_KEY, 'abc123')
    respondWith(422)

    await expect(api.post('/members', {})).rejects.toThrow()

    expect(localStorage.getItem(TOKEN_KEY)).toBe('abc123')
    expect(onUnauthorized).not.toHaveBeenCalled()
  })
})
