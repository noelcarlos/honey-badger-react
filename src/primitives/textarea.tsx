import * as React from "react"
import { cn } from "../utils"
import { useFieldVariantDefault } from "../field-defaults"

interface TextareaProps extends React.ComponentProps<"textarea"> {
  variant?: "underline" | "bordered"
}

function Textarea({ className, variant, ...props }: TextareaProps) {
  const defaultVariant = useFieldVariantDefault()
  // Fallback propio "bordered" (no "underline" como Input/Select) -- ya era el default de este
  // componente antes de que existiera el contexto; se conserva para no cambiar el comportamiento
  // de un consumidor que no usa `FieldDefaultsProvider`.
  const resolvedVariant = variant ?? defaultVariant ?? "bordered"
  return (
    <textarea
      data-slot="textarea"
      data-variant={resolvedVariant}
      className={cn(
        "w-full min-w-0 bg-transparent text-sm text-foreground",
        "outline-none transition-colors duration-150 resize-y",
        "placeholder:font-normal placeholder:text-muted-foreground",
        "disabled:pointer-events-none disabled:opacity-40",
        resolvedVariant === "underline" && [
          "px-0 py-1 font-semibold",
          "border-0 border-b border-input rounded-none",
          "focus-visible:border-b-2 focus-visible:border-b-[color:var(--hb-accent,#007AB3)] focus-visible:ring-0",
          "aria-invalid:border-b-2 aria-invalid:border-b-destructive",
        ],
        resolvedVariant === "bordered" && [
          "px-3 py-2 text-[length:var(--field-font-size,1rem)] leading-6 font-[weight:var(--field-font-weight,500)]",
          // Bug real reportado por un consumidor (mbigblue-web, selector de tema claro/oscuro):
          // ver el mismo comentario en input.tsx.
          "border border-input rounded-[var(--field-radius,0.25rem)] bg-card",
          "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
          "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        ],
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
export type { TextareaProps }
