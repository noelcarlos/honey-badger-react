"use client"

import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import { DateInput } from "../primitives/date-input"
import type { DateInputProps } from "../primitives/date-input"
import { Field, type ShowErrorOn } from "./forms/field"

interface DateFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  description?: string
  required?: boolean
  placeholder?: string
  /** Earliest selectable day, ISO `yyyy-mm-dd`. */
  min?: string
  /** Latest selectable day, ISO `yyyy-mm-dd`. */
  max?: string
  variant?: DateInputProps["variant"]
  className?: string
  wrapperClassName?: string
  "data-testid"?: string
  showErrorOn?: ShowErrorOn
  /** Side effect fired IN ADDITION to updating react-hook-form. Receives the ISO date or null. */
  onChange?: (value: string | null) => void
  disabled?: boolean
}

/** react-hook-form wrapper of `DateInput`; the form value is `string | null` (ISO `yyyy-mm-dd`). */
export function DateField<TFieldValues extends FieldValues>({
  name,
  label,
  description,
  required,
  placeholder,
  min,
  max,
  variant,
  className,
  wrapperClassName,
  "data-testid": dataTestId,
  showErrorOn,
  onChange,
  disabled,
}: DateFieldProps<TFieldValues>): ReactNode {
  return (
    <Field<TFieldValues>
      name={name}
      label={label}
      description={description}
      required={required}
      wrapperClassName={wrapperClassName}
      data-testid={dataTestId}
      showErrorOn={showErrorOn}
      render={(field, meta) => (
        <DateInput
          ref={field.ref}
          name={field.name}
          id={meta.id}
          aria-invalid={meta["aria-invalid"]}
          aria-describedby={meta["aria-describedby"]}
          data-testid={meta["data-testid"]}
          value={(field.value as string | null | undefined) ?? null}
          onChange={(next) => {
            field.onChange(next)
            onChange?.(next)
          }}
          onBlur={field.onBlur}
          min={min}
          max={max}
          variant={variant}
          placeholder={placeholder}
          className={className}
          disabled={disabled}
        />
      )}
    />
  )
}
