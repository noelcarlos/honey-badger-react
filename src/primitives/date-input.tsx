"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { cn } from "../utils"
import { Input, type InputProps } from "./input"
import {
  WEEKDAY_ABBREVIATIONS,
  WEEKDAY_NAMES,
  addDays,
  addMonths,
  buildMonthGrid,
  clampToRange,
  endOfWeek,
  formatDisplayDate,
  formatLongDate,
  formatMonthHeading,
  isIsoDate,
  isOutOfRange,
  parseIsoDate,
  parseTypedDate,
  startOfWeek,
  todayIsoDate,
} from "../date-time/date-utils"

interface DateInputProps
  extends Omit<InputProps, "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "children"> {
  /** ISO `yyyy-mm-dd`, or null for "no date". Omit it to let the control keep its own state. */
  value?: string | null
  defaultValue?: string | null
  /** Called with the ISO date (or null) when a day is picked or the typed text is committed
   * (blur / Enter). Typed text that is not a valid date (or is outside min/max) emits null and the
   * input is marked `aria-invalid`. */
  onChange?: (value: string | null) => void
  /** Earliest selectable day, ISO `yyyy-mm-dd`. */
  min?: string
  /** Latest selectable day, ISO `yyyy-mm-dd`. */
  max?: string
}

const DAY_BUTTON_ATTRIBUTE = "data-date"

function setRef<T>(ref: React.Ref<T> | undefined, node: T | null): void {
  if (typeof ref === "function") ref(node)
  else if (ref) (ref as React.MutableRefObject<T | null>).current = node
}

interface CalendarProps {
  selected: string | null
  initialFocus: string
  min?: string
  max?: string
  onSelect: (iso: string) => void
}

/** Month grid with a roving tabindex: exactly one day button is in the tab order. */
function Calendar({ selected, initialFocus, min, max, onSelect }: CalendarProps) {
  const [focusedDate, setFocusedDate] = React.useState<string>(initialFocus)
  const gridRef = React.useRef<HTMLTableElement>(null)
  const shouldMoveDomFocus = React.useRef(true)
  const today = todayIsoDate()
  const { year, month } = parseIsoDate(focusedDate) ?? { year: 1970, month: 1 }
  const weeks = React.useMemo(() => buildMonthGrid(year, month), [year, month])

  React.useEffect(() => {
    if (!shouldMoveDomFocus.current) return
    shouldMoveDomFocus.current = false
    gridRef.current?.querySelector<HTMLElement>(`[${DAY_BUTTON_ATTRIBUTE}="${focusedDate}"]`)?.focus()
  }, [focusedDate])

  const moveFocus = (target: string, moveDomFocus: boolean) => {
    shouldMoveDomFocus.current = moveDomFocus
    setFocusedDate(clampToRange(target, min, max))
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTableElement>) => {
    const steps: Record<string, string> = {
      ArrowLeft: addDays(focusedDate, -1),
      ArrowRight: addDays(focusedDate, 1),
      ArrowUp: addDays(focusedDate, -7),
      ArrowDown: addDays(focusedDate, 7),
      Home: startOfWeek(focusedDate),
      End: endOfWeek(focusedDate),
      PageUp: addMonths(focusedDate, event.shiftKey ? -12 : -1),
      PageDown: addMonths(focusedDate, event.shiftKey ? 12 : 1),
    }
    const target = steps[event.key]
    if (target === undefined) return
    event.preventDefault()
    moveFocus(target, true)
  }

  const previousMonth = addMonths(focusedDate, -1)
  const nextMonth = addMonths(focusedDate, 1)
  const navButtonClass = cn(
    "inline-flex size-8 items-center justify-center rounded-md text-foreground outline-none",
    "hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring",
    "disabled:pointer-events-none disabled:opacity-40"
  )

  return (
    <div data-slot="date-calendar" className="flex w-72 flex-col gap-2">
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          className={navButtonClass}
          disabled={isOutOfRange(endOfMonthOf(previousMonth), min, max)}
          onClick={() => moveFocus(previousMonth, false)}
        >
          <ChevronLeftIcon className="size-4" aria-hidden="true" />
        </button>
        <div aria-live="polite" className="text-sm font-semibold text-foreground">
          {formatMonthHeading(year, month)}
        </div>
        <button
          type="button"
          aria-label="Next month"
          className={navButtonClass}
          disabled={isOutOfRange(startOfMonthOf(nextMonth), min, max)}
          onClick={() => moveFocus(nextMonth, false)}
        >
          <ChevronRightIcon className="size-4" aria-hidden="true" />
        </button>
      </div>
      <table
        ref={gridRef}
        role="grid"
        aria-label={formatMonthHeading(year, month)}
        className="w-full border-collapse"
        onKeyDown={handleKeyDown}
      >
        <thead>
          <tr>
            {WEEKDAY_ABBREVIATIONS.map((abbreviation, index) => (
              <th
                key={abbreviation}
                scope="col"
                abbr={WEEKDAY_NAMES[index]}
                className="pb-1 text-center text-xs font-normal text-muted-foreground"
              >
                {abbreviation}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((iso) => {
                const isSelected = iso === selected
                const isToday = iso === today
                const isInMonth = parseIsoDate(iso)?.month === month
                const disabled = isOutOfRange(iso, min, max)
                return (
                  <td key={iso} role="gridcell" aria-selected={isSelected} className="p-0 text-center">
                    <button
                      type="button"
                      {...{ [DAY_BUTTON_ATTRIBUTE]: iso }}
                      tabIndex={iso === focusedDate ? 0 : -1}
                      disabled={disabled}
                      aria-label={formatLongDate(iso)}
                      aria-current={isToday ? "date" : undefined}
                      onClick={() => onSelect(iso)}
                      className={cn(
                        "inline-flex size-9 items-center justify-center rounded-md text-sm outline-none",
                        "focus-visible:ring-2 focus-visible:ring-ring",
                        isInMonth ? "text-foreground" : "text-muted-foreground",
                        !isSelected && "hover:bg-accent hover:text-accent-foreground",
                        isToday && "border border-foreground font-bold",
                        isSelected && "bg-primary font-semibold text-primary-foreground",
                        disabled && "pointer-events-none opacity-40 line-through"
                      )}
                    >
                      {parseIsoDate(iso)?.day}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function startOfMonthOf(iso: string): string {
  const date = parseIsoDate(iso)
  return date ? `${iso.slice(0, 8)}01` : iso
}

function endOfMonthOf(iso: string): string {
  return addDays(startOfMonthOf(addMonths(iso, 1)), -1)
}

/**
 * Date control: a text input (typed entry, fixed display format `dd MMM yyyy`, e.g. "10 Oct 2026";
 * `yyyy-mm-dd` is accepted too) plus a popup calendar (Monday first, English). The value is always
 * an ISO `yyyy-mm-dd` string or null; no time zone is ever involved. Works outside a form.
 */
function DateInput({
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  variant,
  disabled,
  placeholder = "dd Mon yyyy",
  className,
  onBlur,
  onKeyDown,
  ref,
  ...inputProps
}: DateInputProps) {
  const [internalValue, setInternalValue] = React.useState<string | null>(defaultValue)
  const currentValue = value !== undefined ? value : internalValue
  const [text, setText] = React.useState<string>(() => formatDisplayDate(currentValue))
  const [typedInvalid, setTypedInvalid] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const anchorRef = React.useRef<HTMLDivElement | null>(null)

  // Keep the text in step with the value when it changes from outside (a form reset, a parent),
  // without clobbering text the user is typing that does not parse yet.
  React.useEffect(() => {
    setText((previous) =>
      parseTypedDate(previous) === currentValue ? previous : formatDisplayDate(currentValue)
    )
  }, [currentValue])

  const emit = (next: string | null) => {
    if (next === currentValue) return
    if (value === undefined) setInternalValue(next)
    onChange?.(next)
  }

  const commitText = () => {
    if (text.trim() === "") {
      setTypedInvalid(false)
      emit(null)
      return
    }
    const parsed = parseTypedDate(text)
    if (parsed && !isOutOfRange(parsed, min, max)) {
      setTypedInvalid(false)
      setText(formatDisplayDate(parsed))
      emit(parsed)
    } else {
      setTypedInvalid(true)
      emit(null)
    }
  }

  const pickDay = (iso: string) => {
    setTypedInvalid(false)
    setText(formatDisplayDate(iso))
    emit(iso)
    setOpen(false)
  }

  const calendarStart = isIsoDate(currentValue)
    ? currentValue
    : clampToRange(todayIsoDate(), min, max)

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <div ref={anchorRef} data-slot="date-input" className="relative w-full">
        <Input
          {...inputProps}
          ref={(node: HTMLInputElement | null) => {
            inputRef.current = node
            setRef(ref, node)
          }}
          type="text"
          autoComplete="off"
          variant={variant}
          disabled={disabled}
          placeholder={placeholder}
          value={text}
          aria-invalid={inputProps["aria-invalid"] || typedInvalid ? true : undefined}
          className={cn("pr-9", className)}
          onChange={(event) => {
            setText(event.target.value)
            setTypedInvalid(false)
          }}
          onBlur={(event) => {
            commitText()
            onBlur?.(event)
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event)
            if (event.defaultPrevented) return
            if (event.key === "Enter") commitText()
            else if (event.key === "ArrowDown" && !disabled) {
              event.preventDefault()
              setOpen(true)
            }
          }}
        />
        <PopoverPrimitive.Trigger
          type="button"
          disabled={disabled}
          aria-label="Open calendar"
          className={cn(
            "absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-md text-muted-foreground outline-none",
            "hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
            "disabled:pointer-events-none disabled:opacity-40"
          )}
        >
          <CalendarIcon className="size-4" aria-hidden="true" />
        </PopoverPrimitive.Trigger>
      </div>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner anchor={anchorRef} side="bottom" align="start" sideOffset={4} className="isolate z-50">
          <PopoverPrimitive.Popup
            data-slot="date-popup"
            aria-label="Choose date"
            initialFocus={false}
            finalFocus={inputRef}
            className="rounded-lg border border-border bg-popover p-3 text-popover-foreground shadow-md outline-none"
          >
            <Calendar
              selected={isIsoDate(currentValue) ? currentValue : null}
              initialFocus={calendarStart}
              min={min}
              max={max}
              onSelect={pickDay}
            />
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

export { DateInput }
export type { DateInputProps }
