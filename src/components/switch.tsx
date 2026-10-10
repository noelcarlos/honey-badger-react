"use client"

import { cn } from "../utils"

interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  size?: "sm" | "md"
  onClick?: (e: React.MouseEvent) => void
}

export function Switch({ checked, onChange, size = "md", onClick }: SwitchProps) {
  const isSm = size === "sm"
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={(e) => { onClick?.(e); onChange(!checked) }}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent",
        "transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        checked ? "bg-[color:var(--hb-switch-on,#1B7EBD)]" : "bg-muted-foreground/30",
        isSm ? "h-4 w-7" : "h-5 w-9",
      )}
    >
      <span
        className={cn(
          "pointer-events-none inline-block rounded-full bg-white shadow-sm transition-transform",
          isSm ? "h-3 w-3" : "h-4 w-4",
          checked ? (isSm ? "translate-x-3" : "translate-x-4") : "translate-x-0",
        )}
      />
    </button>
  )
}
