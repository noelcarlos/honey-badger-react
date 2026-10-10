"use client"

import { Checkbox } from "@base-ui/react/checkbox"
import { useFormContext, useController } from "react-hook-form"
import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import { CheckIcon } from "lucide-react"
import { cn } from "../utils"
import { Label } from "../primitives/label"
import { ErrorMessage } from "./error-message"
import { shouldShowFieldError, type ShowErrorOn } from "./forms/field"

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
  "data-testid"?: string
  showErrorOn?: ShowErrorOn
}

export function CheckboxGroupField<TFieldValues extends FieldValues>({
  name,
  label,
  options,
  description,
  required,
  className,
  "data-testid": dataTestId,
  showErrorOn = "change",
}: CheckboxGroupFieldProps<TFieldValues>): ReactNode {
  const { control, formState } = useFormContext<TFieldValues>()
  const { field, fieldState: { error, isTouched, isDirty } } = useController({ name, control, defaultValue: [] as never })

  const shouldShowError = shouldShowFieldError(
    !!error,
    { isTouched, isDirty, isSubmitted: formState.isSubmitted },
    showErrorOn
  )

  const selected = (field.value as string[]) ?? []

  return (
    <div className={cn("flex flex-col gap-1.5", className)} data-testid={dataTestId}>
      <Label className={cn(required && "after:ml-0.5 after:text-destructive after:content-['*']")}>
        {label}
      </Label>

      {description && !shouldShowError && (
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
                aria-invalid={shouldShowError}
                data-testid={dataTestId ? `${dataTestId}-${opt.value}` : undefined}
                className={cn(
                  "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[4px] border-2",
                  "outline-none transition-colors duration-150",
                  "focus-visible:ring-2 focus-visible:ring-[color:var(--hb-accent,#007AB3)]/60",
                  "disabled:pointer-events-none disabled:opacity-40",
                  isChecked
                    ? "border-[color:var(--hb-accent,#007AB3)] bg-[color:var(--hb-accent,#007AB3)]"
                    : shouldShowError
                      ? "border-destructive"
                      : "border-input hover:border-[color:var(--hb-accent,#007AB3)]/60",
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

      {shouldShowError && (
        <ErrorMessage message={error?.message} data-testid={dataTestId ? `${dataTestId}Error` : undefined} />
      )}
    </div>
  )
}
