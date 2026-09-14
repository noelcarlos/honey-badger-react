"use client"

import { useFormContext, useController } from "react-hook-form"
import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import { Button } from "../primitives/button"
import { cn } from "../utils"
import { ErrorMessage } from "./error-message"
import { shouldShowFieldError, type ShowErrorOn } from "./forms/field"

interface FileFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  buttonLabel?: string
  accept?: string
  className?: string
  "data-testid"?: string
  showErrorOn?: ShowErrorOn
  /** Efecto secundario -- recibe el File nativo elegido (o undefined si se deselecciona). */
  onChange?: (file: File | undefined) => void
}

// Input de archivo nativo oculto + boton visible que lo activa -- mismo patron que ya usaba el
// wrapper local de mbigblue-web (label envolviendo input[type=file] oculto + Button), portado tal
// cual (no rediseñado) para no cambiar comportamiento en runtime al migrar.
export function FileField<TFieldValues extends FieldValues>({
  name,
  buttonLabel = "Upload",
  accept,
  className,
  "data-testid": dataTestId,
  showErrorOn = "change",
  onChange,
}: FileFieldProps<TFieldValues>): ReactNode {
  const { control, formState } = useFormContext<TFieldValues>()
  const { field, fieldState: { error, isTouched, isDirty } } = useController({ name, control })

  const shouldShowError = shouldShowFieldError(
    !!error,
    { isTouched, isDirty, isSubmitted: formState.isSubmitted },
    showErrorOn
  )

  const selectedFile = field.value as File | undefined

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
          }}
          onBlur={field.onBlur}
        />
        <Button type="button">{buttonLabel}</Button>
        {selectedFile?.name && <span className="text-sm text-foreground">{selectedFile.name}</span>}
      </label>
      {shouldShowError && (
        <ErrorMessage message={error?.message} data-testid={dataTestId ? `${dataTestId}Error` : undefined} />
      )}
    </div>
  )
}
