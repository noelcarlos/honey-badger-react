import { describe, expect, it } from "vitest"
import {
  buildTimeOptions, isOnStep, minutesToTime, nearestOptionIndex, parseTypedTime, sanitizeMinuteStep,
  timeToMinutes,
} from "../src/date-time/time-utils"

describe("time utils", () => {
  it("strict HH:mm 24 h", () => {
    expect(timeToMinutes("00:00")).toBe(0)
    expect(timeToMinutes("23:59")).toBe(1439)
    expect(timeToMinutes("24:00")).toBeNull()
    expect(timeToMinutes("12:60")).toBeNull()
    expect(timeToMinutes("9:00")).toBeNull()
    expect(minutesToTime(65)).toBe("01:05")
  })
  it("typed forms", () => {
    expect(parseTypedTime("9:05")).toBe("09:05")
    expect(parseTypedTime("09:05")).toBe("09:05")
    expect(parseTypedTime("0905")).toBe("09:05")
    expect(parseTypedTime("905")).toBe("09:05")
    expect(parseTypedTime(" 23:59 ")).toBe("23:59")
    expect(parseTypedTime("24:00")).toBeNull()
    expect(parseTypedTime("9 PM")).toBeNull()
    expect(parseTypedTime("12:7")).toBeNull()
    expect(parseTypedTime("")).toBeNull()
  })
  it("options respect the step", () => {
    expect(buildTimeOptions(1)).toHaveLength(1440)
    const quarter = buildTimeOptions(15)
    expect(quarter).toHaveLength(96)
    expect(quarter[0]).toBe("00:00")
    expect(quarter[1]).toBe("00:15")
    expect(quarter.at(-1)).toBe("23:45")
    expect(buildTimeOptions(60)).toHaveLength(24)
    expect(sanitizeMinuteStep(0)).toBe(1)
    expect(sanitizeMinuteStep(2.5)).toBe(1)
    expect(sanitizeMinuteStep(undefined)).toBe(1)
    expect(isOnStep("09:30", 15)).toBe(true)
    expect(isOnStep("09:10", 15)).toBe(false)
    expect(nearestOptionIndex(quarter, "09:10")).toBe(37)
    expect(nearestOptionIndex(quarter, null)).toBe(0)
  })
})
