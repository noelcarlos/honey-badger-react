"use client"

import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import { Textarea } from "../primitives/textarea"
import type { TextareaProps } from "../primitives/textarea"
import { Field } from "./forms/field"

interface TextareaFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  description?: string
  required?: boolean
  placeholder?: string
  rows?: number
  variant?: TextareaProps["variant"]
  className?: string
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
}: TextareaFieldProps<TFieldValues>): ReactNode {
  return (
    <Field<TFieldValues>
      name={name}
      label={label}
      description={description}
      required={required}
      className={className}
      render={(field) => (
        <Textarea
          {...field}
          variant={variant}
          placeholder={placeholder}
          rows={rows}
          value={(field.value as string | undefined) ?? ""}
        />
      )}
    />
  )
}
