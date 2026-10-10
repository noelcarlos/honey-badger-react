"use client"

import { useFormContext, useController } from "react-hook-form"
import type { ReactNode } from "react"
import { Minus, Plus } from "lucide-react"
import { cn } from "../utils"
import { Label } from "../primitives/label"
import { ErrorMessage } from "./error-message"

interface IncrementalStepperCounterProps {
  name: string
  min?: number
  max?: number
  step?: number
  label?: string
  required?: boolean
}

export function IncrementalStepperCounter({
  name,
  min = 0,
  max = 99,
  step = 1,
  label,
  required,
}: IncrementalStepperCounterProps): ReactNode {
  const { control } = useFormContext()
  const { field, fieldState: { error } } = useController({ name, control, defaultValue: min })

  const value = (field.value as number) ?? min

  const decrement = () => field.onChange(Math.max(min, value - step))
  const increment = () => field.onChange(Math.min(max, value + step))

  const btnBase = cn(
    "flex size-10 items-center justify-center rounded-[4px] border-2",
    "outline-none transition-colors duration-150",
    "focus-visible:ring-2 focus-visible:ring-[color:var(--hb-accent,#007AB3)]/60",
    "disabled:pointer-events-none disabled:opacity-40",
  )

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <Label className={cn(required && "after:ml-0.5 after:text-destructive after:content-['*']")}>
          {label}
        </Label>
      )}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={decrement}
          disabled={value <= min}
          aria-label="Decrease"
          suppressHydrationWarning
          className={cn(btnBase, "border-[color:var(--hb-accent,#007AB3)] text-[color:var(--hb-accent,#007AB3)] hover:bg-[color:var(--hb-accent,#007AB3)]/10")}
        >
          <Minus className="size-4" />
        </button>

        <span
          className={cn(
            "w-10 text-center text-lg font-semibold tabular-nums text-foreground",
            error && "text-destructive",
          )}
          aria-live="polite"
        >
          {value}
        </span>

        <button
          type="button"
          onClick={increment}
          disabled={value >= max}
          aria-label="Increase"
          suppressHydrationWarning
          className={cn(btnBase, "border-[color:var(--hb-accent,#007AB3)] text-[color:var(--hb-accent,#007AB3)] hover:bg-[color:var(--hb-accent,#007AB3)]/10")}
        >
          <Plus className="size-4" />
        </button>
      </div>

      <ErrorMessage message={error?.message} />
    </div>
  )
}
