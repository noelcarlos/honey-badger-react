// Pure, time-zone-free date helpers for DateInput / DateField.
//
// A "date" here is always an ISO calendar string `yyyy-mm-dd` -- never a `Date` instant -- so no
// local time zone or DST change can shift the selected day. Arithmetic goes through `Date.UTC`
// (UTC has no DST) and only the year/month/day parts are read back.
//
// The ONE fixed display format of the controls is `d MMM yyyy` with English month names, e.g.
// "10 Oct 2026" (the day is zero-padded: "05 Oct 2026"). It is locale independent. Typing the ISO
// form `2026-10-10` is accepted too.

export interface CalendarDate {
  year: number
  /** 1-12 */
  month: number
  /** 1-31 */
  day: number
}

export const MONTH_NAMES: readonly string[] = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]
export const MONTH_ABBREVIATIONS: readonly string[] = MONTH_NAMES.map((name) => name.slice(0, 3))
/** Monday first. */
export const WEEKDAY_NAMES: readonly string[] = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
]
export const WEEKDAY_ABBREVIATIONS: readonly string[] = WEEKDAY_NAMES.map((name) => name.slice(0, 2))

const pad = (value: number, length: number): string => String(value).padStart(length, "0")

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

export function isValidCalendarDate({ year, month, day }: CalendarDate): boolean {
  return (
    Number.isInteger(year) && Number.isInteger(month) && Number.isInteger(day) &&
    year >= 1 && year <= 9999 && month >= 1 && month <= 12 &&
    day >= 1 && day <= daysInMonth(year, month)
  )
}

export function toIsoDate({ year, month, day }: CalendarDate): string {
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`
}

/** Strict `yyyy-mm-dd` -> parts; null when malformed or not a real calendar day (e.g. 2026-02-30). */
export function parseIsoDate(text: string | null | undefined): CalendarDate | null {
  if (!text) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text)
  if (!match) return null
  const date = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) }
  return isValidCalendarDate(date) ? date : null
}

export function isIsoDate(text: string | null | undefined): text is string {
  return parseIsoDate(text) !== null
}

/** "10 Oct 2026" for `2026-10-10`; "" for null / invalid. */
export function formatDisplayDate(iso: string | null | undefined): string {
  const date = parseIsoDate(iso)
  if (!date) return ""
  return `${pad(date.day, 2)} ${MONTH_ABBREVIATIONS[date.month - 1]} ${pad(date.year, 4)}`
}

/** "October 2026" -- heading of the calendar. */
export function formatMonthHeading(year: number, month: number): string {
  return `${MONTH_NAMES[month - 1]} ${year}`
}

/** "Saturday, 10 October 2026" -- accessible name of a day cell. */
export function formatLongDate(iso: string): string {
  const date = parseIsoDate(iso)
  if (!date) return ""
  return `${WEEKDAY_NAMES[weekdayIndexMondayFirst(iso)]}, ${date.day} ${MONTH_NAMES[date.month - 1]} ${date.year}`
}

/**
 * What the user typed -> ISO date, or null when it is not a valid date. Accepts `yyyy-mm-dd` and
 * `d MMM yyyy` (day with or without leading zero, month abbreviation or full English name,
 * case-insensitive, flexible spaces).
 */
export function parseTypedDate(text: string): string | null {
  const trimmed = text.trim()
  if (!trimmed) return null
  const iso = parseIsoDate(trimmed)
  if (iso) return toIsoDate(iso)
  const match = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(trimmed)
  if (!match) return null
  const monthText = match[2].toLowerCase()
  const monthIndex = MONTH_NAMES.findIndex(
    (name) => name.toLowerCase() === monthText || name.slice(0, 3).toLowerCase() === monthText
  )
  if (monthIndex < 0) return null
  const date = { year: Number(match[3]), month: monthIndex + 1, day: Number(match[1]) }
  return isValidCalendarDate(date) ? toIsoDate(date) : null
}

/** Today's calendar day in the browser's local zone (the only place a local clock is read). */
export function todayIsoDate(now: Date = new Date()): string {
  return toIsoDate({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() })
}

export function addDays(iso: string, days: number): string {
  const date = parseIsoDate(iso)
  if (!date) return iso
  const moved = new Date(Date.UTC(date.year, date.month - 1, date.day + days))
  return toIsoDate({ year: moved.getUTCFullYear(), month: moved.getUTCMonth() + 1, day: moved.getUTCDate() })
}

/** Moves by whole months keeping the day, clamped to the last day of the target month. */
export function addMonths(iso: string, months: number): string {
  const date = parseIsoDate(iso)
  if (!date) return iso
  const total = date.year * 12 + (date.month - 1) + months
  const year = Math.floor(total / 12)
  const month = (total % 12) + 1
  return toIsoDate({ year, month, day: Math.min(date.day, daysInMonth(year, month)) })
}

/** 0 = Monday ... 6 = Sunday. */
export function weekdayIndexMondayFirst(iso: string): number {
  const date = parseIsoDate(iso)
  if (!date) return 0
  const sundayFirst = new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay()
  return (sundayFirst + 6) % 7
}

export function startOfWeek(iso: string): string {
  return addDays(iso, -weekdayIndexMondayFirst(iso))
}

export function endOfWeek(iso: string): string {
  return addDays(iso, 6 - weekdayIndexMondayFirst(iso))
}

/** ISO strings compare chronologically as plain strings. */
export function isOutOfRange(iso: string, min?: string | null, max?: string | null): boolean {
  return (isIsoDate(min) && iso < min) || (isIsoDate(max) && iso > max)
}

export function clampToRange(iso: string, min?: string | null, max?: string | null): string {
  if (isIsoDate(min) && iso < min) return min
  if (isIsoDate(max) && iso > max) return max
  return iso
}

/** The weeks (Monday first) that cover the month, each with 7 ISO days (may spill into neighbours). */
export function buildMonthGrid(year: number, month: number): string[][] {
  const first = toIsoDate({ year, month, day: 1 })
  const last = toIsoDate({ year, month, day: daysInMonth(year, month) })
  const weeks: string[][] = []
  for (let cursor = startOfWeek(first); cursor <= last; cursor = addDays(cursor, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, offset) => addDays(cursor, offset)))
  }
  return weeks
}
