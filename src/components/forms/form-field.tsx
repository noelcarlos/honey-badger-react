"use client"

import * as React from "react"
import { HelpCircle } from "lucide-react"
import { Label } from "../../primitives/label"
import { ErrorMessage } from "../error-message"
import { Tooltip } from "../../primitives/tooltip"
import { cn } from "../../utils"

interface FormFieldProps {
  label: string
  hint?: React.ReactNode
  error?: string
  required?: boolean
  className?: string
  children: React.ReactNode
}

export function FormField({ label, hint, error, required, className, children }: FormFieldProps) {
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
      <ErrorMessage message={error} />
    </div>
  )
}
