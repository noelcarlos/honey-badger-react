"use client"

import type { ReactNode } from "react"
import { cn } from "../utils"

interface FormButtonProps {
  children: ReactNode
  variant?: "submit" | "cancel" | "danger"
  loading?: boolean
  loadingText?: string
  disabled?: boolean
  onClick?: () => void
  className?: string
  type?: "submit" | "button" | "reset"
  autoFocus?: boolean
  "data-testid"?: string
}

const VARIANTS = {
  submit: "bg-primary text-primary-foreground border border-transparent hover:bg-primary/90",
  cancel: "bg-card text-foreground border border-border hover:bg-muted",
  danger: "bg-destructive text-white border border-transparent hover:bg-destructive/90",
}

export function FormButton({
  children,
  variant = "submit",
  loading = false,
  loadingText,
  disabled,
  onClick,
  className,
  type,
  autoFocus,
  "data-testid": dataTestId,
}: FormButtonProps): ReactNode {
  const resolvedType = type ?? (variant === "submit" ? "submit" : "button")

  return (
    <button
      type={resolvedType}
      disabled={disabled ?? loading}
      onClick={onClick}
      autoFocus={autoFocus}
      data-testid={dataTestId}
      className={cn(
        "inline-flex items-center justify-center gap-2",
        "rounded-md px-4 py-2 text-sm font-medium",
        "transition-colors duration-150",
        "outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        VARIANTS[variant],
        className
      )}
    >
      {loading && (
        <svg
          className="animate-spin size-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      )}
      {loading && loadingText ? loadingText : children}
    </button>
  )
}
