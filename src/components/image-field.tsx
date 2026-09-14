"use client"

import { useFormContext, useController } from "react-hook-form"
import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import { Button } from "../primitives/button"
import { cn } from "../utils"

interface ImageFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  buttonLabel?: string
  accept?: string
  className?: string
  "data-testid"?: string
  /** Efecto secundario -- recibe el File nativo Y su preview como data URL (via FileReader), leido
   * de forma asincrona (por eso es una funcion aparte, no solo el valor de field.onChange). */
  onImageChange?: (file: File, dataUrl: string) => void
  /** Efecto secundario -- recibe el File nativo elegido (o undefined si se deselecciona). */
  onChange?: (file: File | undefined) => void
}

const readAsDataUrl = (file: File, onImageChange: (file: File, dataUrl: string) => void) => {
  const reader = new FileReader()
  reader.onloadend = () => {
    onImageChange(file, reader.result as string)
  }
  reader.readAsDataURL(file)
}

// Mismo patron que FileField (input[type=file] oculto + Button visible), con la lectura a data
// URL que ya hacia el wrapper local de mbigblue-web para pintar una previsualizacion -- portado
// tal cual, no rediseñado.
export function ImageField<TFieldValues extends FieldValues>({
  name,
  buttonLabel = "Upload",
  accept = "image/*",
  className,
  "data-testid": dataTestId,
  onImageChange,
  onChange,
}: ImageFieldProps<TFieldValues>): ReactNode {
  const { control } = useFormContext<TFieldValues>()
  const { field } = useController({ name, control })

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={field.name} className="inline-flex items-center gap-3">
        <input
          id={field.name}
          data-testid={dataTestId}
          className="hidden"
          type="file"
          accept={accept}
          name={field.name}
          onChange={(e) => {
            const file = e.target.files?.[0]
            field.onChange(file)
            onChange?.(file)
            if (file && onImageChange) readAsDataUrl(file, onImageChange)
          }}
          onBlur={field.onBlur}
        />
        <Button type="button">{buttonLabel}</Button>
      </label>
    </div>
  )
}
