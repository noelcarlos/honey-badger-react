"use client"

import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import { Input } from "../primitives/input"
import type { InputProps } from "../primitives/input"
import { Field } from "./forms/field"

interface InputFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  description?: string
  required?: boolean
  placeholder?: string
  type?: React.HTMLInputTypeAttribute
  variant?: InputProps["variant"]
  className?: string
}

export function InputField<TFieldValues extends FieldValues>({
  name,
  label,
  description,
  required,
  placeholder,
  type,
  variant,
  className,
}: InputFieldProps<TFieldValues>): ReactNode {
  return (
    <Field<TFieldValues>
      name={name}
      label={label}
      description={description}
      required={required}
      className={className}
      render={(field) => (
        <Input
          {...field}
          type={type}
          variant={variant}
          placeholder={placeholder}
          value={field.value as string | number | undefined ?? ""}
        />
      )}
    />
  )
}
