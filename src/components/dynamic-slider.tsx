"use client"

import { Slider } from "@base-ui/react/slider"
import { useFormContext, useController } from "react-hook-form"
import type { ReactNode } from "react"
import { cn } from "../utils"
import { ErrorMessage } from "./error-message"

interface SliderMark {
  value: number
  label: string
}

interface DynamicSliderProps {
  name: string
  min: number
  max: number
  step: number
  marks?: SliderMark[]
  format?: Intl.NumberFormatOptions
  label?: string
}

export function DynamicSlider({ name, min, max, step, marks, format, label }: DynamicSliderProps): ReactNode {
  const { control } = useFormContext()
  const { field, fieldState: { error } } = useController({ name, control, defaultValue: min })

  const currentValue = (field.value as number) ?? min
  const formatted = new Intl.NumberFormat(undefined, format).format(currentValue)

  return (
    <div className="flex flex-col gap-3">
      {label && (
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-foreground">{label}</span>
          <span className="text-sm font-semibold text-[color:var(--hb-accent,#007AB3)]">{formatted}</span>
        </div>
      )}

      <Slider.Root
        min={min}
        max={max}
        step={step}
        value={currentValue}
        onValueChange={(val) => field.onChange(val)}
        className="flex flex-col gap-1"
      >
        <Slider.Control className="flex h-5 items-center">
          <Slider.Track
            className={cn(
              "relative h-1.5 w-full rounded-full bg-input",
              error && "bg-destructive/20",
            )}
          >
            <Slider.Indicator className="rounded-full bg-[color:var(--hb-accent,#007AB3)]" />
            <Slider.Thumb
              className={cn(
                "size-5 rounded-full border-2 border-[color:var(--hb-accent,#007AB3)] bg-white shadow-sm",
                "outline-none transition-shadow duration-150",
                "focus-visible:ring-2 focus-visible:ring-[color:var(--hb-accent,#007AB3)]/60",
                "data-[dragging]:shadow-md",
              )}
            />
          </Slider.Track>
        </Slider.Control>

        {marks && marks.length > 0 && (
          <div className="relative flex justify-between px-0.5">
            {marks.map((mark) => {
              const pct = ((mark.value - min) / (max - min)) * 100
              return (
                <span
                  key={mark.value}
                  className="absolute -translate-x-1/2 text-xs text-muted-foreground"
                  style={{ left: `${pct}%` }}
                >
                  {mark.label}
                </span>
              )
            })}
          </div>
        )}
      </Slider.Root>

      <ErrorMessage message={error?.message} />
    </div>
  )
}
