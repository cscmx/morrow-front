import axios from 'axios'

const GENERIC_MESSAGE = 'Something went wrong. Please try again.'
const NETWORK_MESSAGE = 'Cannot reach the server. Check your connection and try again.'
const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password'

interface ValidationBody {
  message?: string
  errors?: Record<string, string[]>
}

export function getApiErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ValidationBody>(error)) return GENERIC_MESSAGE
  if (!error.response) return NETWORK_MESSAGE

  const { status, data } = error.response
  if (status === 401) return INVALID_CREDENTIALS_MESSAGE
  if (status === 422 && data?.message) return data.message
  return GENERIC_MESSAGE
}

export function isConflictError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 409
}

export function getFieldErrors(error: unknown): Record<string, string> {
  if (!axios.isAxiosError<ValidationBody>(error)) return {}
  if (error.response?.status !== 422) return {}

  const fieldErrors: Record<string, string> = {}
  for (const [field, messages] of Object.entries(error.response.data?.errors ?? {})) {
    if (messages[0]) fieldErrors[field] = messages[0]
  }
  return fieldErrors
}
