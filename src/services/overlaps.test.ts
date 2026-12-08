import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '@/lib/api'
import { checkOverlaps } from './overlaps'

vi.mock('@/lib/api', () => ({ api: { get: vi.fn() } }))

const payload = {
  calendar_id: 1,
  start_date_time: '2026-12-01 10:30:00',
  end_date_time: '2026-12-01 11:30:00',
}

describe('checkOverlaps', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('calls GET /appointments/overlaps with the API-formatted values', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })

    await checkOverlaps(payload)

    expect(api.get).toHaveBeenCalledWith('/appointments/overlaps', {
      params: {
        calendar_id: 1,
        start_date_time: '2026-12-01 10:30:00',
        end_date_time: '2026-12-01 11:30:00',
      },
    })
  })

  it('sends appointment_id only when editing', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })

    await checkOverlaps(payload, 42)

    expect(api.get).toHaveBeenCalledWith('/appointments/overlaps', {
      params: {
        calendar_id: 1,
        start_date_time: '2026-12-01 10:30:00',
        end_date_time: '2026-12-01 11:30:00',
        appointment_id: 42,
      },
    })
  })

  it('omits end_date_time when there is no end (the API assumes 30 minutes)', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })

    await checkOverlaps({ calendar_id: 1, start_date_time: '2026-12-01 10:30:00' })

    const params = vi.mocked(api.get).mock.calls[0][1]?.params
    expect(params).toEqual({ calendar_id: 1, start_date_time: '2026-12-01 10:30:00' })
    expect(params).not.toHaveProperty('end_date_time')
    expect(params).not.toHaveProperty('appointment_id')
  })

  it('returns true when the API returns conflicts', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [{ id: 3, title: 'Dentist' }] })

    await expect(checkOverlaps(payload)).resolves.toBe(true)
  })

  it('returns false when the list is empty', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] })

    await expect(checkOverlaps(payload)).resolves.toBe(false)
  })

  it('does not swallow API errors', async () => {
    vi.mocked(api.get).mockRejectedValue(new Error('Network Error'))

    await expect(checkOverlaps(payload)).rejects.toThrow('Network Error')
  })
})
