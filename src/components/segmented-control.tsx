"use client"

import { useFormContext, useController } from "react-hook-form"
import type { ReactNode } from "react"
import { cn } from "../utils"
import { ErrorMessage } from "./error-message"

interface SegmentedOption {
  value: string
  label: string
}

interface SegmentedControlProps {
  name: string
  options: SegmentedOption[]
}

export function SegmentedControl({ name, options }: SegmentedControlProps): ReactNode {
  const { control } = useFormContext()
  const { field, fieldState: { error } } = useController({ name, control })

  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="radiogroup"
        className={cn(
          "inline-flex rounded-[4px] border-2 p-0.5",
          error ? "border-destructive" : "border-input",
        )}
      >
        {options.map((opt) => {
          const isSelected = field.value === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => field.onChange(opt.value)}
              className={cn(
                "flex-1 rounded-[2px] px-5 py-1.5 text-sm font-semibold uppercase tracking-[0.0625rem]",
                "outline-none transition-all duration-200",
                "focus-visible:ring-2 focus-visible:ring-[color:var(--hb-accent,#007AB3)]",
                isSelected
                  ? "bg-[color:var(--hb-accent,#007AB3)] text-[color:var(--hb-accent-foreground,#fff)]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {opt.label}
            </button>
          )
        })}
      </div>
      <ErrorMessage message={error?.message} />
    </div>
  )
}
