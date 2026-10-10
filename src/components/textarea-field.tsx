"use client"

import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import { Textarea } from "../primitives/textarea"
import type { TextareaProps } from "../primitives/textarea"
import { Field, type ShowErrorOn } from "./forms/field"

interface TextareaFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  description?: string
  required?: boolean
  placeholder?: string
  rows?: number
  variant?: TextareaProps["variant"]
  className?: string
  wrapperClassName?: string
  "data-testid"?: string
  showErrorOn?: ShowErrorOn
  parse?: (rawValue: string) => unknown
  onChange?: (rawValue: string) => void
  disabled?: boolean
}

export function TextareaField<TFieldValues extends FieldValues>({
  name,
  label,
  description,
  required,
  placeholder,
  rows,
  variant,
  className,
  wrapperClassName,
  "data-testid": dataTestId,
  showErrorOn,
  parse,
  onChange,
  disabled,
}: TextareaFieldProps<TFieldValues>): ReactNode {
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
        <Textarea
          {...field}
          id={meta.id}
          aria-invalid={meta["aria-invalid"]}
          aria-describedby={meta["aria-describedby"]}
          onChange={(e) => {
            field.onChange(parse ? parse(e.target.value) : e.target.value)
            onChange?.(e.target.value)
          }}
          variant={variant}
          placeholder={placeholder}
          rows={rows}
          className={className}
          data-testid={meta["data-testid"]}
          disabled={disabled}
          value={(field.value as string | undefined) ?? ""}
        />
      )}
    />
  )
}
