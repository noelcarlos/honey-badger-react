"use client"

import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import { TimeInput } from "../primitives/time-input"
import type { TimeInputProps } from "../primitives/time-input"
import { Field, type ShowErrorOn } from "./forms/field"

interface TimeFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  description?: string
  required?: boolean
  placeholder?: string
  /** Granularity of the list and of typed values, in minutes (1-1440). Default 1. */
  minuteStep?: number
  variant?: TimeInputProps["variant"]
  className?: string
  wrapperClassName?: string
  "data-testid"?: string
  showErrorOn?: ShowErrorOn
  /** Side effect fired IN ADDITION to updating react-hook-form. Receives the `HH:mm` time or null. */
  onChange?: (value: string | null) => void
  disabled?: boolean
}

/** react-hook-form wrapper of `TimeInput`; the form value is `string | null` (`HH:mm`, 24 h). */
export function TimeField<TFieldValues extends FieldValues>({
  name,
  label,
  description,
  required,
  placeholder,
  minuteStep,
  variant,
  className,
  wrapperClassName,
  "data-testid": dataTestId,
  showErrorOn,
  onChange,
  disabled,
}: TimeFieldProps<TFieldValues>): ReactNode {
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
        <TimeInput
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
          minuteStep={minuteStep}
          variant={variant}
          placeholder={placeholder}
          className={className}
          disabled={disabled}
        />
      )}
    />
  )
}
