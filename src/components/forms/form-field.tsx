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

const NATIVE_CONTROLS = new Set(["input", "select", "textarea"])

export function FormField({ label, hint, error, errorVariant, required, className, children }: FormFieldProps) {
  const errorId = `${React.useId()}-error`

  // Con error, el unico hijo que sea un control (un componente o un <input>/<select>/<textarea>)
  // recibe aria-invalid y aria-describedby, salvo que ya los defina el propio consumidor. Sin error,
  // o con varios hijos / un contenedor (<div>...), se devuelve exactamente lo que se paso.
  let control = children
  if (error && React.isValidElement<Record<string, unknown>>(children)) {
    const isControl = typeof children.type !== "string" || NATIVE_CONTROLS.has(children.type)
    if (isControl) {
      control = React.cloneElement(children, {
        ...(children.props["aria-invalid"] === undefined && { "aria-invalid": true }),
        ...(children.props["aria-describedby"] === undefined && { "aria-describedby": errorId }),
      })
    }
  }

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
      {control}
      <ErrorMessage id={errorId} message={error} variant={errorVariant} />
    </div>
  )
}
