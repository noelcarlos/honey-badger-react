"use client"

import { RadioGroup } from "@base-ui/react/radio-group"
import { Radio } from "@base-ui/react/radio"
import { useFormContext, useController } from "react-hook-form"
import type { ReactNode } from "react"
import { cn } from "../utils"
import { ErrorMessage } from "./error-message"

interface CardOption {
  value: string
  title: string
  description?: string
  icon?: React.ComponentType<{ className?: string }>
}

interface CardSelectorProps {
  name: string
  options: CardOption[]
  columns?: 2 | 3 | 4
}

const colClass: Record<NonNullable<CardSelectorProps["columns"]>, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
}

export function CardSelector({ name, options, columns = 2 }: CardSelectorProps): ReactNode {
  const { control } = useFormContext()
  const { field, fieldState: { error } } = useController({ name, control })

  return (
    <div className="flex flex-col gap-1.5">
      <RadioGroup
        value={field.value ?? null}
        onValueChange={field.onChange}
        className={cn("grid gap-3", colClass[columns])}
      >
        {options.map((opt) => {
          const Icon = opt.icon
          const isSelected = field.value === opt.value
          return (
            <Radio.Root
              key={opt.value}
              value={opt.value}
              className={cn(
                "flex cursor-pointer flex-col gap-2 rounded-lg border-2 p-4",
                "outline-none transition-colors duration-150",
                "focus-visible:ring-2 focus-visible:ring-[color:var(--hb-accent,#007AB3)]",
                isSelected
                  ? "border-[color:var(--hb-accent,#007AB3)] bg-[color:var(--hb-accent,#007AB3)]/5"
                  : "border-input hover:border-[color:var(--hb-accent,#007AB3)]/50",
                error && "border-destructive/50",
              )}
            >
              <Radio.Indicator className="hidden" />
              {Icon && <Icon className={cn("size-6", isSelected ? "text-[color:var(--hb-accent,#007AB3)]" : "text-muted-foreground")} />}
              <span className="text-sm font-semibold text-foreground">{opt.title}</span>
              {opt.description && (
                <span className="text-xs font-normal text-muted-foreground">{opt.description}</span>
              )}
            </Radio.Root>
          )
        })}
      </RadioGroup>
      <ErrorMessage message={error?.message} />
    </div>
  )
}
