"use client"

import { AlertTriangle } from "lucide-react"
import { cn } from "../utils"

export type ErrorMessageVariant = "box" | "plain"

interface ErrorMessageProps {
  message?: string
  /**
   * "box" (default): tinted box with border and padding.
   * "plain": icon and text only, no box.
   */
  variant?: ErrorMessageVariant
  className?: string
  "data-testid"?: string
}

export function ErrorMessage({ message, variant = "box", className, "data-testid": dataTestId }: ErrorMessageProps) {
  if (!message) return null
  return (
    <div
      data-testid={dataTestId}
      className={cn(
        variant === "plain"
          ? "flex items-center gap-1.5 text-sm text-destructive"
          : "flex items-center gap-2 rounded border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive",
        className
      )}>
      <AlertTriangle className="h-4 w-4 shrink-0" />
      {message}
    </div>
  )
}
