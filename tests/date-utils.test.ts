import { describe, expect, it } from "vitest"
import {
  addDays, addMonths, buildMonthGrid, clampToRange, daysInMonth, endOfWeek, formatDisplayDate,
  formatLongDate, isOutOfRange, parseIsoDate, parseTypedDate, startOfWeek, todayIsoDate,
  weekdayIndexMondayFirst,
} from "../src/date-time/date-utils"

describe("parse / format", () => {
  it("parses strict ISO and rejects impossible days", () => {
    expect(parseIsoDate("2026-10-10")).toEqual({ year: 2026, month: 10, day: 10 })
    expect(parseIsoDate("2026-02-30")).toBeNull()
    expect(parseIsoDate("2025-02-29")).toBeNull()
    expect(parseIsoDate("2024-02-29")).not.toBeNull()
    expect(parseIsoDate("2026-13-01")).toBeNull()
    expect(parseIsoDate("2026-1-1")).toBeNull()
    expect(parseIsoDate("")).toBeNull()
    expect(parseIsoDate(null)).toBeNull()
  })
  it("formats as dd MMM yyyy in English", () => {
    expect(formatDisplayDate("2026-10-10")).toBe("10 Oct 2026")
    expect(formatDisplayDate("2026-03-05")).toBe("05 Mar 2026")
    expect(formatDisplayDate(null)).toBe("")
    expect(formatDisplayDate("garbage")).toBe("")
  })
  it("parses typed text: ISO, display format, loose forms", () => {
    expect(parseTypedDate("2026-10-10")).toBe("2026-10-10")
    expect(parseTypedDate("10 Oct 2026")).toBe("2026-10-10")
    expect(parseTypedDate("5 mar 2026")).toBe("2026-03-05")
    expect(parseTypedDate("  05   MARCH  2026 ")).toBe("2026-03-05")
    expect(parseTypedDate("31 Apr 2026")).toBeNull()
    expect(parseTypedDate("10/10/2026")).toBeNull()
    expect(parseTypedDate("10 Foo 2026")).toBeNull()
    expect(parseTypedDate("")).toBeNull()
  })
  it("long label has weekday", () => {
    expect(formatLongDate("2026-10-10")).toBe("Saturday, 10 October 2026")
  })
})

describe("arithmetic without day shifts", () => {
  it("crosses month and year ends", () => {
    expect(addDays("2026-01-31", 1)).toBe("2026-02-01")
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28")
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29")
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01")
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31")
  })
  it("is stable across DST changes (US, EU, southern hemisphere)", () => {
    expect(addDays("2026-03-08", 1)).toBe("2026-03-09")
    expect(addDays("2026-03-29", 1)).toBe("2026-03-30")
    expect(addDays("2026-10-25", 1)).toBe("2026-10-26")
    expect(addDays("2026-11-01", 1)).toBe("2026-11-02")
    expect(addDays("2026-04-05", -1)).toBe("2026-04-04")
    let cursor = "2026-01-01"
    for (let i = 0; i < 365; i += 1) cursor = addDays(cursor, 1)
    expect(cursor).toBe("2027-01-01")
  })
  it("adds months clamping the day", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28")
    expect(addMonths("2024-01-31", 1)).toBe("2024-02-29")
    expect(addMonths("2026-12-15", 1)).toBe("2027-01-15")
    expect(addMonths("2026-01-15", -1)).toBe("2025-12-15")
    expect(addMonths("2026-03-31", -1)).toBe("2026-02-28")
    expect(addMonths("2026-10-10", 12)).toBe("2027-10-10")
  })
  it("days in month", () => {
    expect(daysInMonth(2026, 2)).toBe(28)
    expect(daysInMonth(2024, 2)).toBe(29)
    expect(daysInMonth(2026, 12)).toBe(31)
  })
})

describe("weeks start on Monday", () => {
  it("weekday index", () => {
    expect(weekdayIndexMondayFirst("2026-10-05")).toBe(0) // Monday
    expect(weekdayIndexMondayFirst("2026-10-11")).toBe(6) // Sunday
  })
  it("start / end of week", () => {
    expect(startOfWeek("2026-10-10")).toBe("2026-10-05")
    expect(endOfWeek("2026-10-10")).toBe("2026-10-11")
    expect(startOfWeek("2026-10-05")).toBe("2026-10-05")
  })
  it("month grid is Monday-first and covers the month", () => {
    const weeks = buildMonthGrid(2026, 10)
    expect(weeks[0][0]).toBe("2026-09-28")
    expect(weeks.every((week) => week.length === 7)).toBe(true)
    expect(weeks.flat()).toContain("2026-10-31")
    expect(weeks.at(-1)?.[6]).toBe("2026-11-01")
    expect(buildMonthGrid(2026, 2)).toHaveLength(5) // 1 Feb 2026 is a Sunday: weeks of Jan 26 ... Feb 23
    expect(buildMonthGrid(2027, 2)).toHaveLength(4) // 1 Feb 2027 is a Monday, 28 days
  })
})

describe("range", () => {
  it("min / max", () => {
    expect(isOutOfRange("2026-10-09", "2026-10-10", "2026-10-20")).toBe(true)
    expect(isOutOfRange("2026-10-10", "2026-10-10", "2026-10-20")).toBe(false)
    expect(isOutOfRange("2026-10-20", "2026-10-10", "2026-10-20")).toBe(false)
    expect(isOutOfRange("2026-10-21", "2026-10-10", "2026-10-20")).toBe(true)
    expect(isOutOfRange("2026-10-21")).toBe(false)
    expect(clampToRange("2026-01-01", "2026-10-10", "2026-10-20")).toBe("2026-10-10")
    expect(clampToRange("2027-01-01", "2026-10-10", "2026-10-20")).toBe("2026-10-20")
  })
  it("today uses local calendar parts", () => {
    expect(todayIsoDate(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31")
    expect(todayIsoDate(new Date(2026, 0, 1, 0, 0))).toBe("2026-01-01")
  })
})
