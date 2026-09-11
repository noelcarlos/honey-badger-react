"use client"

import {
  useController,
  useFormContext,
  type ControllerRenderProps,
  type FieldValues,
  type Path,
} from "react-hook-form"
import type { ReactNode } from "react"
import { Label } from "../../primitives/label"
import { ErrorMessage } from "../error-message"
import { cn } from "../../utils"

interface FieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  description?: string
  required?: boolean
  className?: string
  render: (field: ControllerRenderProps<TFieldValues, Path<TFieldValues>>) => ReactNode
}

export function Field<TFieldValues extends FieldValues>({
  name,
  label,
  description,
  required,
  className,
  render,
}: FieldProps<TFieldValues>): ReactNode {
  const { control } = useFormContext<TFieldValues>()
  const {
    field,
    fieldState: { error },
  } = useController({ name, control })

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label
        className={cn(
          required && "after:ml-0.5 after:text-destructive after:content-['*']"
        )}
      >
        {label}
      </Label>
      {render(field)}
      {description && !error && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
      <ErrorMessage message={error?.message} />
    </div>
  )
}
