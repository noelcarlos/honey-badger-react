import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "../utils"
import { useFieldVariantDefault } from "../field-defaults"

interface InputProps extends React.ComponentProps<"input"> {
  variant?: "underline" | "bordered"
}

function Input({ className, type, variant, ...props }: InputProps) {
  // El hook se llama siempre, incondicional (regla de React) -- `??` no debe decidir si se llama,
  // solo que valor prevalece despues de llamarlo.
  const defaultVariant = useFieldVariantDefault()
  const resolvedVariant = variant ?? defaultVariant ?? "underline"
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      data-variant={resolvedVariant}
      className={cn(
        "h-[var(--field-height,2.5rem)] w-full min-w-0 bg-transparent text-sm text-foreground",
        "outline-none transition-colors duration-150",
        "placeholder:font-normal placeholder:text-muted-foreground",
        "disabled:pointer-events-none disabled:opacity-40",
        resolvedVariant === "underline" && [
          "px-0 py-1 font-semibold",
          "border-0 border-b border-input rounded-none",
          "focus-visible:border-b-2 focus-visible:border-b-[color:var(--hb-accent,#007AB3)] focus-visible:ring-0",
          "aria-invalid:border-b-2 aria-invalid:border-b-destructive",
        ],
        resolvedVariant === "bordered" && [
          // Bug real reportado: "bordered" ya daba una caja con espacio de sobra, pero el texto
          // de dentro seguia en el mismo `text-sm` (14px) heredado de la base -- se desaprovechaba
          // el propio espacio que el variant existe para dar. `text-base` (16px) explicito.
          // Tamano, peso y radio del variant "bordered" tematizables por el consumidor
          // (--field-font-size / --field-font-weight / --field-radius / --field-height), con los
          // valores de siempre como reserva: sin variables el render es el mismo de antes.
          "px-3 py-2 text-[length:var(--field-font-size,1rem)] leading-6 font-[weight:var(--field-font-weight,500)]",
          // Bug real reportado por un consumidor (mbigblue-web, selector de tema claro/oscuro):
          // `bg-white` es un literal, no sigue el tema del consumidor -- `bg-card` resuelve
          // `var(--card)`, que en un consumidor sin dark mode sigue siendo blanco (sin cambio de
          // comportamiento), pero permite que uno con `.dark` pinte el campo con su superficie
          // oscura real en vez de un input blanco flotando en una pantalla oscura.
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

export { Input }
export type { InputProps }
