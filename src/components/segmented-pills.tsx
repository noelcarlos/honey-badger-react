"use client"

import type { ReactNode } from "react"
import { cn } from "../utils"

interface SegmentedPillsOption<T extends string> {
  value: T
  label: string
}

interface SegmentedPillsProps<T extends string> {
  options: SegmentedPillsOption<T>[]
  value: T
  onChange: (value: T) => void
  fullWidth?: boolean
  className?: string
}

export function SegmentedPills<T extends string>({
  options,
  value,
  onChange,
  fullWidth,
  className,
}: SegmentedPillsProps<T>): ReactNode {
  return (
    <div
      role="radiogroup"
      className={cn(
        "rounded-md border border-border bg-muted p-0.5",
        fullWidth ? "flex w-full" : "inline-flex",
        className,
      )}
    >
      {options.map((opt) => {
        const isSelected = value === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(opt.value)}
            className={cn(
              "flex-1 rounded px-3 py-1 text-xs font-medium",
              "outline-none transition-colors duration-150",
              "focus-visible:ring-2 focus-visible:ring-ring",
              isSelected
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
