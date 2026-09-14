"use client"

import { AlertTriangle } from "lucide-react"
import { cn } from "../utils"

interface ErrorMessageProps {
  message?: string
  className?: string
  "data-testid"?: string
}

export function ErrorMessage({ message, className, "data-testid": dataTestId }: ErrorMessageProps) {
  if (!message) return null
  return (
    <div
      data-testid={dataTestId}
      className={cn(
        "flex items-center gap-2 rounded border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive",
        className
      )}>
      <AlertTriangle className="h-4 w-4 shrink-0" />
      {message}
    </div>
  )
}
