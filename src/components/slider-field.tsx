"use client"

import { useFormContext, useController } from "react-hook-form"
import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import { Input } from "../primitives/input"
import type { InputProps } from "../primitives/input"
import { Slider } from "../primitives/slider"
import { Label } from "../primitives/label"
import { cn } from "../utils"
import { ErrorMessage } from "./error-message"
import { shouldShowFieldError, type ShowErrorOn } from "./forms/field"

interface SliderFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label?: string
  min: number
  max: number
  step?: number
  placeholder?: string
  variant?: InputProps["variant"]
  className?: string
  "data-testid"?: string
  showErrorOn?: ShowErrorOn
  /** Transforma el valor crudo (siempre string, tanto del input numerico como del thumb del
   * slider) antes de que llegue a react-hook-form -- p.ej. `parse={(v) => Number(v)}`. */
  parse?: (rawValue: string) => unknown
  /** Efecto secundario que se dispara ADEMAS de actualizar react-hook-form. */
  onChange?: (rawValue: string) => void
}

// A diferencia de `DynamicSlider` (solo lectura del valor + track, pensado para un slider de
// "ver y arrastrar"), este componente añade el input numerico editable encima del track -- el
// patron real que necesitan las calculadoras de mbigblue-web (el usuario escribe un numero exacto
// O arrastra, ambos caminos llegan al mismo `field.onChange`). No sustituye a `DynamicSlider`
// (que sigue igual, por si algun consumidor ya lo usa), es un componente nuevo.
export function SliderField<TFieldValues extends FieldValues>({
  name,
  label,
  min,
  max,
  step = 1,
  placeholder,
  variant,
  className,
  "data-testid": dataTestId,
  showErrorOn = "change",
  parse,
  onChange,
}: SliderFieldProps<TFieldValues>): ReactNode {
  const { control, formState } = useFormContext<TFieldValues>()
  const { field, fieldState: { error, isTouched, isDirty } } = useController({ name, control })

  const shouldShowError = shouldShowFieldError(
    !!error,
    { isTouched, isDirty, isSubmitted: formState.isSubmitted },
    showErrorOn
  )

  const applyChange = (rawValue: string) => {
    field.onChange(parse ? parse(rawValue) : rawValue)
    onChange?.(rawValue)
  }

  const numericValue = Number(field.value)

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {/* Sin className propio: se deja que <Label> resuelva su propio tamano/color segun el
          variant (ver primitives/label.tsx) -- un className explicito aqui pisaba ese contexto
          y el label de un slider se quedaba siempre en el modo "underline" antiguo por mucho que
          el resto de la app usara "bordered". */}
      {label && (
        <Label htmlFor={name}>{label}</Label>
      )}
      <Input
        id={name}
        variant={variant}
        placeholder={placeholder}
        data-testid={dataTestId}
        inputMode="numeric"
        pattern="[0-9]*"
        min={min}
        max={max}
        step={step}
        aria-invalid={shouldShowError}
        value={(field.value as string | number | undefined) ?? ""}
        onChange={(e) => applyChange(e.target.value)}
        onBlur={field.onBlur}
      />
      <div className="mt-2">
        <Slider
          value={[Number.isFinite(numericValue) ? numericValue : min]}
          min={min}
          max={max}
          step={step}
          onValueChange={(val) => {
            const single = Array.isArray(val) ? val[0] : val
            applyChange(String(single))
          }}
        />
      </div>
      {shouldShowError && (
        <ErrorMessage message={error?.message} data-testid={dataTestId ? `${dataTestId}Error` : undefined} />
      )}
    </div>
  )
}
