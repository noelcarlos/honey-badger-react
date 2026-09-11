"use client"

import { Checkbox } from "@base-ui/react/checkbox"
import { useFormContext, useController } from "react-hook-form"
import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import { CheckIcon } from "lucide-react"
import { cn } from "../utils"
import { Label } from "../primitives/label"
import { ErrorMessage } from "./error-message"

interface CheckboxOption {
  value: string
  label: string
  description?: string
}

interface CheckboxGroupFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  options: CheckboxOption[]
  description?: string
  required?: boolean
  className?: string
}

export function CheckboxGroupField<TFieldValues extends FieldValues>({
  name,
  label,
  options,
  description,
  required,
  className,
}: CheckboxGroupFieldProps<TFieldValues>): ReactNode {
  const { control } = useFormContext<TFieldValues>()
  const { field, fieldState: { error } } = useController({ name, control, defaultValue: [] as never })

  const selected = (field.value as string[]) ?? []

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label className={cn(required && "after:ml-0.5 after:text-destructive after:content-['*']")}>
        {label}
      </Label>

      {description && !error && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}

      <div className="flex flex-col gap-2">
        {options.map((opt) => {
          const isChecked = selected.includes(opt.value)
          const toggle = () => {
            const next = isChecked
              ? selected.filter((v) => v !== opt.value)
              : [...selected, opt.value]
            field.onChange(next)
          }
          return (
            <label key={opt.value} className="flex cursor-pointer items-start gap-3">
              <Checkbox.Root
                checked={isChecked}
                onCheckedChange={toggle}
                aria-invalid={!!error}
                className={cn(
                  "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[4px] border-2",
                  "outline-none transition-colors duration-150",
                  "focus-visible:ring-2 focus-visible:ring-[#007AB3]/60",
                  "disabled:pointer-events-none disabled:opacity-40",
                  isChecked
                    ? "border-[#007AB3] bg-[#007AB3]"
                    : error
                      ? "border-destructive"
                      : "border-input hover:border-[#007AB3]/60",
                )}
              >
                <Checkbox.Indicator>
                  <CheckIcon className="size-3 text-white" />
                </Checkbox.Indicator>
              </Checkbox.Root>

              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-foreground">{opt.label}</span>
                {opt.description && (
                  <span className="text-xs text-muted-foreground">{opt.description}</span>
                )}
              </span>
            </label>
          )
        })}
      </div>

      <ErrorMessage message={error?.message} />
    </div>
  )
}
