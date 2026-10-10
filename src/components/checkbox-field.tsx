"use client"

import { Checkbox } from "@base-ui/react/checkbox"
import { useFormContext, useController } from "react-hook-form"
import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import { CheckIcon } from "lucide-react"
import { cn } from "../utils"
import { ErrorMessage } from "./error-message"
import { shouldShowFieldError, type ShowErrorOn } from "./forms/field"

interface CheckboxFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  description?: string
  required?: boolean
  className?: string
  "data-testid"?: string
  showErrorOn?: ShowErrorOn
  /** Efecto secundario que se dispara ADEMAS de actualizar react-hook-form. */
  onChange?: (checked: boolean) => void
  disabled?: boolean
}

export function CheckboxField<TFieldValues extends FieldValues>({
  name,
  label,
  description,
  required,
  className,
  "data-testid": dataTestId,
  showErrorOn = "change",
  onChange,
  disabled,
}: CheckboxFieldProps<TFieldValues>): ReactNode {
  const { control, formState } = useFormContext<TFieldValues>()
  const { field, fieldState: { error, isTouched, isDirty } } = useController({ name, control, defaultValue: false as never })

  const shouldShowError = shouldShowFieldError(
    !!error,
    { isTouched, isDirty, isSubmitted: formState.isSubmitted },
    showErrorOn
  )

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label className="flex cursor-pointer items-start gap-3">
        <Checkbox.Root
          checked={field.value as boolean}
          onCheckedChange={(val) => {
            field.onChange(val)
            onChange?.(val as boolean)
          }}
          disabled={disabled}
          aria-invalid={shouldShowError}
          data-testid={dataTestId}
          className={cn(
            "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[4px] border-2",
            "outline-none transition-colors duration-150",
            "focus-visible:ring-2 focus-visible:ring-[color:var(--hb-accent,#007AB3)]/60",
            "disabled:pointer-events-none disabled:opacity-40",
            field.value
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
          <span className={cn("text-sm font-semibold text-foreground", required && "after:ml-0.5 after:text-destructive after:content-['*']")}>
            {label}
          </span>
          {description && (
            <span className="text-xs text-muted-foreground">{description}</span>
          )}
        </span>
      </label>

      {shouldShowError && (
        <ErrorMessage message={error?.message} data-testid={dataTestId ? `${dataTestId}Error` : undefined} />
      )}
    </div>
  )
}
