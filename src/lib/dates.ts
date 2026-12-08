const pad = (value: number): string => String(value).padStart(2, '0')

const build = (
  year: number,
  month: number,
  day: number,
  hours: number,
  minutes: number,
  seconds: number,
): string =>
  `${year}-${pad(month)}-${pad(day)} ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`

const ISO_WALL_TIME = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/

/**
 * Formats a value coming from FullCalendar (configured with timeZone 'UTC')
 * as "YYYY-MM-DD HH:mm:ss". Dates use UTC getters; strings keep the wall
 * time as written (any offset is ignored), so nothing is shifted.
 */
export function formatCalendarDate(value: Date | string): string {
  if (typeof value === 'string') {
    const match = ISO_WALL_TIME.exec(value)
    if (!match) {
      throw new Error(`Invalid date string: ${value}`)
    }
    const [, year, month, day, hours = '0', minutes = '0', seconds = '0'] = match
    return build(
      Number(year),
      Number(month),
      Number(day),
      Number(hours),
      Number(minutes),
      Number(seconds),
    )
  }
  return build(
    value.getUTCFullYear(),
    value.getUTCMonth() + 1,
    value.getUTCDate(),
    value.getUTCHours(),
    value.getUTCMinutes(),
    value.getUTCSeconds(),
  )
}

/**
 * Formats a Date built from form values (local time) as "YYYY-MM-DD HH:mm:ss".
 */
export function formatFormDate(value: Date): string {
  return build(
    value.getFullYear(),
    value.getMonth() + 1,
    value.getDate(),
    value.getHours(),
    value.getMinutes(),
    value.getSeconds(),
  )
}

const toApiDay = (value: Date | string): string => formatCalendarDate(value).slice(0, 10)

/**
 * Maps FullCalendar's range (start, end) to the API's `start` and `end` params.
 * The list endpoint only accepts Y-m-d (no time).
 */
export function toApiRange(range: { start: Date | string; end: Date | string }): {
  start: string
  end: string
} {
  return {
    start: toApiDay(range.start),
    end: toApiDay(range.end),
  }
}
