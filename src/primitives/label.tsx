"use client"

import * as React from "react"
import { cn } from "../utils"
import { useFieldVariantDefault } from "../field-defaults"

// Bug real reportado por un consumidor (mbigblue-web): `text-xs` (12px) fijo, sin importar el
// `variant` del campo que etiqueta -- con `variant="bordered"` (caja con espacio de sobra) un
// label de 12px se veia diminuto y desaprovechaba ese espacio. `Label` no recibe `variant` como
// prop propia (ningun `*Field` se lo pasa, todos lo dejan como hijo suelto) -- lee directamente
// el mismo contexto de `FieldDefaultsProvider` que ya resuelven Input/Select/etc, sin necesitar
// que cada `*Field` lo reenvie a mano.
function Label({ className, ...props }: React.ComponentProps<"label">) {
  const variant = useFieldVariantDefault() ?? "underline"
  return (
    <label
      data-slot="label"
      className={cn(
        variant === "bordered" ? "text-sm" : "text-xs",
        "font-normal text-muted-foreground select-none",
        "group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label }
