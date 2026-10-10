"use client"

import { AlertTriangle } from "lucide-react"
import { cn } from "../utils"
import { useErrorVariantDefault } from "../field-defaults"

export type ErrorMessageVariant = "box" | "plain"

interface ErrorMessageProps {
  message?: string
  /**
   * "box": tinted box with border and padding.
   * "plain": icon and text only, no box.
   * When absent, the `errorVariant` of the nearest `FieldDefaultsProvider`, else "box".
   */
  variant?: ErrorMessageVariant
  className?: string
  /** DOM id of the message, so a control can point at it with `aria-describedby`. */
  id?: string
  "data-testid"?: string
}

export function ErrorMessage({ message, variant, className, id, "data-testid": dataTestId }: ErrorMessageProps) {
  const defaultVariant = useErrorVariantDefault()
  if (!message) return null
  const resolvedVariant: ErrorMessageVariant = variant ?? defaultVariant ?? "box"
  return (
    <div
      id={id}
      data-slot="error-message"
      data-variant={resolvedVariant}
      data-testid={dataTestId}
      className={cn(
        resolvedVariant === "plain"
          ? "flex items-center gap-1.5 text-sm text-destructive"
          : "flex items-center gap-2 rounded border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive",
        className
      )}>
      <AlertTriangle className="h-4 w-4 shrink-0" />
      {message}
    </div>
  )
}
