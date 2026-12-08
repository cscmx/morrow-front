import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '@/lib/api'
import type { Calendar } from '@/types'
import { ensureCalendar } from './calendars'

vi.mock('@/lib/api', () => ({ api: { get: vi.fn(), post: vi.fn() } }))

const calendar = (id: number, name: string): Calendar => ({
  id,
  user_id: 1,
  name,
  color: null,
  created_at: '2026-11-23T13:10:41.000000Z',
  updated_at: '2026-11-23T13:10:41.000000Z',
})

describe('ensureCalendar', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('returns the first calendar and does not create one when the list has items', async () => {
    const first = calendar(1, 'Family')
    vi.mocked(api.get).mockResolvedValue({ data: [first, calendar(2, 'Other')] })

    const result = await ensureCalendar()

    expect(api.get).toHaveBeenCalledWith('/calendars')
    expect(api.post).not.toHaveBeenCalled()
    expect(result).toEqual(first)
  })

  it('creates "My calendar" and returns it when the list is empty', async () => {
    const created = calendar(5, 'My calendar')
    vi.mocked(api.get).mockResolvedValue({ data: [] })
    vi.mocked(api.post).mockResolvedValue({ data: { calendar: created } })

    const result = await ensureCalendar()

    expect(api.post).toHaveBeenCalledTimes(1)
    expect(api.post).toHaveBeenCalledWith('/calendars', { name: 'My calendar' })
    expect(result).toEqual(created)
  })

  it('does not swallow API errors', async () => {
    vi.mocked(api.get).mockRejectedValue(new Error('Network Error'))

    await expect(ensureCalendar()).rejects.toThrow('Network Error')
    expect(api.post).not.toHaveBeenCalled()
  })
})
