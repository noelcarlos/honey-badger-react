"use client"

import * as React from "react"
import { HelpCircle } from "lucide-react"
import { Label } from "../../primitives/label"
import { ErrorMessage, type ErrorMessageVariant } from "../error-message"
import { Tooltip } from "../../primitives/tooltip"
import { cn } from "../../utils"

interface FormFieldProps {
  label: string
  hint?: React.ReactNode
  error?: string
  /** Variant of the error message. Default: the `errorVariant` of the nearest
   * `FieldDefaultsProvider`, else "box". */
  errorVariant?: ErrorMessageVariant
  required?: boolean
  className?: string
  children: React.ReactNode
}

export function FormField({ label, hint, error, errorVariant, required, className, children }: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <div className="flex items-center gap-1">
        <Label className={cn(required && "after:ml-0.5 after:text-destructive after:content-['*']")}>
          {label}
        </Label>
        {hint && (
          <Tooltip content={hint} side="top">
            <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
          </Tooltip>
        )}
      </div>
      {children}
      <ErrorMessage message={error} variant={errorVariant} />
    </div>
  )
}
