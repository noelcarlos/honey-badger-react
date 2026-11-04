"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { ClockIcon } from "lucide-react"

import { cn } from "../utils"
import { Input, type InputProps } from "./input"
import {
  buildTimeOptions,
  isOnStep,
  nearestOptionIndex,
  parseTypedTime,
  sanitizeMinuteStep,
} from "../date-time/time-utils"

interface TimeInputProps
  extends Omit<InputProps, "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "children"> {
  /** `HH:mm` (24 h), or null for "no time". Omit it to let the control keep its own state. */
  value?: string | null
  defaultValue?: string | null
  /** Called with `HH:mm` (or null) when an option is picked or the typed text is committed (blur /
   * Enter). Typed text that is not a valid time on the step grid emits null and the input is
   * marked `aria-invalid`. */
  onChange?: (value: string | null) => void
  /** Granularity of the list and of typed values, in minutes (1-1440). Default 1. */
  minuteStep?: number
}

const PAGE_JUMP = 6

function setRef<T>(ref: React.Ref<T> | undefined, node: T | null): void {
  if (typeof ref === "function") ref(node)
  else if (ref) (ref as React.MutableRefObject<T | null>).current = node
}

interface TimeListProps {
  options: readonly string[]
  selected: string | null
  initialIndex: number
  onSelect: (time: string) => void
}

/** Listbox of times with a roving tabindex: exactly one option is in the tab order. */
function TimeList({ options, selected, initialIndex, onSelect }: TimeListProps) {
  const [focusedIndex, setFocusedIndex] = React.useState(initialIndex)
  const listRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const option = listRef.current?.querySelector<HTMLElement>(`[data-index="${focusedIndex}"]`)
    option?.focus()
    // Not available in every environment (jsdom).
    if (typeof option?.scrollIntoView === "function") option.scrollIntoView({ block: "nearest" })
  }, [focusedIndex])

  const last = options.length - 1
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const targets: Record<string, number> = {
      ArrowDown: Math.min(focusedIndex + 1, last),
      ArrowUp: Math.max(focusedIndex - 1, 0),
      PageDown: Math.min(focusedIndex + PAGE_JUMP, last),
      PageUp: Math.max(focusedIndex - PAGE_JUMP, 0),
      Home: 0,
      End: last,
    }
    if (event.key in targets) {
      event.preventDefault()
      setFocusedIndex(targets[event.key])
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      onSelect(options[focusedIndex])
    }
  }

  return (
    <div
      ref={listRef}
      role="listbox"
      aria-label="Times"
      data-slot="time-list"
      className="max-h-60 w-32 overflow-y-auto p-1"
      onKeyDown={handleKeyDown}
    >
      {options.map((time, index) => {
        const isSelected = time === selected
        return (
          <div
            key={time}
            role="option"
            aria-selected={isSelected}
            data-index={index}
            tabIndex={index === focusedIndex ? 0 : -1}
            onClick={() => onSelect(time)}
            className={cn(
              "cursor-default rounded-md px-2 py-1 text-sm tabular-nums outline-none select-none",
              "hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring",
              isSelected && "bg-primary font-semibold text-primary-foreground"
            )}
          >
            {time}
          </div>
        )
      })}
    </div>
  )
}

/**
 * Time-of-day control: a text input (typed entry `HH:mm`, 24 h; `H:mm` and `HHmm` are accepted and
 * normalized) plus a popup list of times every `minuteStep` minutes. The value is always `HH:mm`
 * or null. Works outside a form.
 */
function TimeInput({
  value,
  defaultValue = null,
  onChange,
  minuteStep,
  variant,
  disabled,
  placeholder = "HH:mm",
  className,
  onBlur,
  onKeyDown,
  ref,
  ...inputProps
}: TimeInputProps) {
  const step = sanitizeMinuteStep(minuteStep)
  const options = React.useMemo(() => buildTimeOptions(step), [step])
  const [internalValue, setInternalValue] = React.useState<string | null>(defaultValue)
  const currentValue = value !== undefined ? value : internalValue
  const [text, setText] = React.useState<string>(currentValue ?? "")
  const [typedInvalid, setTypedInvalid] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const anchorRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    setText((previous) => (parseTypedTime(previous) === currentValue ? previous : currentValue ?? ""))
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
    const parsed = parseTypedTime(text)
    if (parsed && isOnStep(parsed, step)) {
      setTypedInvalid(false)
      setText(parsed)
      emit(parsed)
    } else {
      setTypedInvalid(true)
      emit(null)
    }
  }

  const pickTime = (time: string) => {
    setTypedInvalid(false)
    setText(time)
    emit(time)
    setOpen(false)
  }

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <div ref={anchorRef} data-slot="time-input" className="relative w-full">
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
          aria-label="Open time list"
          className={cn(
            "absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-md text-muted-foreground outline-none",
            "hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
            "disabled:pointer-events-none disabled:opacity-40"
          )}
        >
          <ClockIcon className="size-4" aria-hidden="true" />
        </PopoverPrimitive.Trigger>
      </div>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner anchor={anchorRef} side="bottom" align="start" sideOffset={4} className="isolate z-50">
          <PopoverPrimitive.Popup
            data-slot="time-popup"
            aria-label="Choose time"
            initialFocus={false}
            finalFocus={inputRef}
            className="rounded-lg border border-border bg-popover text-popover-foreground shadow-md outline-none"
          >
            <TimeList
              options={options}
              selected={currentValue}
              initialIndex={nearestOptionIndex(options, parseTypedTime(text) ?? currentValue)}
              onSelect={pickTime}
            />
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

export { TimeInput }
export type { TimeInputProps }
