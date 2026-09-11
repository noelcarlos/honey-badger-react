"use client"

import { AlertTriangle } from "lucide-react"
import { cn } from "../utils"

interface ErrorMessageProps {
  message?: string
  className?: string
}

export function ErrorMessage({ message, className }: ErrorMessageProps) {
  if (!message) return null
  return (
    <div className={cn(
      "flex items-center gap-2 rounded border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive",
      className
    )}>
      <AlertTriangle className="h-4 w-4 shrink-0" />
      {message}
    </div>
  )
}
