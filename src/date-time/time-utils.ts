// Pure helpers for TimeInput / TimeField. A time of day is always the string `HH:mm`, 24 h
// (`00:00` ... `23:59`), never a `Date`.

export const MINUTES_PER_DAY = 1440

const pad2 = (value: number): string => String(value).padStart(2, "0")

/** `HH:mm` -> minutes since midnight; null when malformed or out of range (24:00, 12:60...). */
export function timeToMinutes(time: string | null | undefined): number | null {
  if (!time) return null
  const match = /^(\d{2}):(\d{2})$/.exec(time)
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  return hours <= 23 && minutes <= 59 ? hours * 60 + minutes : null
}

export function minutesToTime(totalMinutes: number): string {
  return `${pad2(Math.floor(totalMinutes / 60))}:${pad2(totalMinutes % 60)}`
}

export function isTime(time: string | null | undefined): time is string {
  return timeToMinutes(time) !== null
}

/** Accepts `H:mm`, `HH:mm` and `HHmm` / `Hmm`. Returns normalized `HH:mm` or null. */
export function parseTypedTime(text: string): string | null {
  const trimmed = text.trim()
  const match = /^(\d{1,2}):(\d{2})$/.exec(trimmed) ?? /^(\d{1,2})(\d{2})$/.exec(trimmed)
  if (!match) return null
  return normalizeTime(`${pad2(Number(match[1]))}:${match[2]}`)
}

function normalizeTime(time: string): string | null {
  const minutes = timeToMinutes(time)
  return minutes === null ? null : minutesToTime(minutes)
}

/** Whole minutes in 1..1440; anything else falls back to 1. */
export function sanitizeMinuteStep(step: number | undefined): number {
  return Number.isInteger(step) && (step as number) >= 1 && (step as number) <= MINUTES_PER_DAY
    ? (step as number)
    : 1
}

/** All times of the day on the step grid starting at 00:00: step 15 -> 00:00, 00:15 ... 23:45. */
export function buildTimeOptions(minuteStep: number): string[] {
  const step = sanitizeMinuteStep(minuteStep)
  const options: string[] = []
  for (let minutes = 0; minutes < MINUTES_PER_DAY; minutes += step) options.push(minutesToTime(minutes))
  return options
}

export function isOnStep(time: string, minuteStep: number): boolean {
  const minutes = timeToMinutes(time)
  return minutes !== null && minutes % sanitizeMinuteStep(minuteStep) === 0
}

/** The option closest to `time` (first of the list when `time` is null/invalid). */
export function nearestOptionIndex(options: readonly string[], time: string | null | undefined): number {
  const target = timeToMinutes(time)
  if (target === null || options.length === 0) return 0
  let best = 0
  let bestDistance = Infinity
  options.forEach((option, index) => {
    const distance = Math.abs((timeToMinutes(option) as number) - target)
    if (distance < bestDistance) {
      best = index
      bestDistance = distance
    }
  })
  return best
}
