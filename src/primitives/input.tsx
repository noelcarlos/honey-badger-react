import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "../utils"

interface InputProps extends React.ComponentProps<"input"> {
  variant?: "underline" | "bordered"
}

function Input({ className, type, variant = "underline", ...props }: InputProps) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      data-variant={variant}
      className={cn(
        "h-10 w-full min-w-0 bg-transparent text-sm text-foreground",
        "outline-none transition-colors duration-150",
        "placeholder:font-normal placeholder:text-muted-foreground",
        "disabled:pointer-events-none disabled:opacity-40",
        variant === "underline" && [
          "px-0 py-1 font-semibold",
          "border-0 border-b border-input rounded-none",
          "focus-visible:border-b-2 focus-visible:border-b-[#007AB3] focus-visible:ring-0",
          "aria-invalid:border-b-2 aria-invalid:border-b-destructive",
        ],
        variant === "bordered" && [
          "px-3 py-2 font-normal",
          "border border-input rounded bg-white",
          "focus-visible:border-[#1B5FAD] focus-visible:ring-2 focus-visible:ring-[#1B5FAD]/20",
          "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        ],
        className
      )}
      {...props}
    />
  )
}

export { Input }
export type { InputProps }
