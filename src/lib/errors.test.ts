import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { describe, expect, it } from 'vitest'
import { getApiErrorMessage, getFieldErrors } from './errors'

function httpError(status: number, data: unknown = {}) {
  const config = {} as InternalAxiosRequestConfig
  return new AxiosError('failed', String(status), config, null, {
    data,
    status,
    statusText: '',
    headers: {},
    config,
  })
}

const validationError = httpError(422, {
  message: 'The email has already been taken.',
  errors: {
    email: ['The email has already been taken.', 'Another message'],
    password: ['The password field must be at least 8 characters.'],
  },
})

describe('getApiErrorMessage', () => {
  it('returns a friendly message for 401', () => {
    expect(getApiErrorMessage(httpError(401))).toBe('Invalid email or password')
  })

  it('returns the API message for 422', () => {
    expect(getApiErrorMessage(validationError)).toBe('The email has already been taken.')
  })

  it('returns a generic message for other API errors', () => {
    expect(getApiErrorMessage(httpError(500))).toBe('Something went wrong. Please try again.')
  })

  it('returns a connection message when there is no response', () => {
    const networkError = new AxiosError('Network Error', 'ERR_NETWORK')
    expect(getApiErrorMessage(networkError)).toBe(
      'Cannot reach the server. Check your connection and try again.',
    )
  })

  it('returns a generic message for non-Axios errors', () => {
    expect(getApiErrorMessage(new Error('boom'))).toBe('Something went wrong. Please try again.')
  })
})

describe('getFieldErrors', () => {
  it('returns the first message of each field for 422', () => {
    expect(getFieldErrors(validationError)).toEqual({
      email: 'The email has already been taken.',
      password: 'The password field must be at least 8 characters.',
    })
  })

  it('returns an empty object for other errors', () => {
    expect(getFieldErrors(httpError(401))).toEqual({})
    expect(getFieldErrors(new Error('boom'))).toEqual({})
  })
})
