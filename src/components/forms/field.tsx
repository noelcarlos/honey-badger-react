"use client"

import {
  useController,
  useFormContext,
  type ControllerRenderProps,
  type FieldValues,
  type Path,
} from "react-hook-form"
import type { ReactNode } from "react"
import { Label } from "../../primitives/label"
import { ErrorMessage, type ErrorMessageVariant } from "../error-message"
import { cn } from "../../utils"

// Cuándo se hace visible el error de validación de un campo -- no en cuanto el formulario monta
// (todo campo obligatorio vacío gritaría error antes de que el usuario haya podido escribir nada),
// sino a partir de una señal real de interacción:
//   - "change" (default): en cuanto el campo se ha tocado (blur) O modificado (dirty) O el
//     formulario en conjunto se ha intentado enviar. Es el único comportamiento que consumían en
//     la práctica los ~10 campos que ya envolvían esta librería a mano antes de que esto se
//     incorporara aquí (verificado por grep en el consumidor real).
//   - "blur": solo tras haber pasado el foco por el campo (o intento de envío), no basta con
//     escribir sin salir del campo -- pensado para validaciones más "caras"/ruidosas si algún
//     campo concreto lo necesita.
//   - "always": el comportamiento de antes de este cambio (siempre visible si hay error),
//     disponible por si algún consumidor lo prefería a propósito.
export type ShowErrorOn = "change" | "blur" | "always"

// Misma logica que aplica `Field` por dentro, exportada para los `*Field` que NO pasan por `Field`
// (CheckboxField, CheckboxGroupField, MultiSelectField, ComboboxField -- tienen su propio
// `useController` a mano porque su UI no encaja en el `render(field)` generico de `Field`). Evita
// reimplementar la misma condicion 4 veces con el riesgo de que alguna copia se desincronice.
export const shouldShowFieldError = (
  hasError: boolean,
  { isTouched, isDirty, isSubmitted }: { isTouched: boolean; isDirty: boolean; isSubmitted: boolean },
  showErrorOn: ShowErrorOn = "change"
): boolean =>
  hasError &&
  (showErrorOn === "always" ||
    (showErrorOn === "blur" && (isTouched || isSubmitted)) ||
    (showErrorOn === "change" && (isTouched || isDirty || isSubmitted)))

interface FieldRenderMeta {
  /** Mismo valor que la prop `data-testid` de este Field, para que el `*Field` concreto
   * (InputField, SelectField...) lo reenvíe al elemento interactivo real (el <input>, el trigger
   * del <select>...) -- Playwright/Vitest apuntan a ESE nodo, no al <div> contenedor. */
  "data-testid"?: string
  /** El propio `name` del campo, para que el `*Field` concreto le ponga `id={meta.id}` al
   * elemento interactivo real -- sin esto, el `<Label>` no tiene ningun `htmlFor` que lo asocie
   * con nada, y `getByLabel(...)` (Playwright/Testing Library, busqueda por nombre accesible) no
   * encuentra el campo. Bug real encontrado migrando mbigblue-web (e2e de apartments.spec.js). */
  id: string
  /** `true` while this field's error message is visible, else absent. Spread it on the control so
   * the library's `aria-invalid:` styles (red border and ring) apply and assistive technology
   * exposes the control as invalid. */
  "aria-invalid"?: true
  /** Id of the error message while it is visible, else of the description (if any). Spread it on
   * the control so the message is read with the field. */
  "aria-describedby"?: string
}

interface FieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  description?: string
  required?: boolean
  className?: string
  /** ClassName del <div> contenedor (label + control + mensajes). Alias de `className` que se
   * mantiene por claridad cuando un consumidor también le pasa `className` al control interno
   * (p.ej. InputField reenvía su propio `className` al <Input>, no al wrapper). */
  wrapperClassName?: string
  /** Se reenvía al elemento interactivo real vía el segundo argumento de `render`, y a la vez
   * al `<p>` de ErrorMessage con el sufijo "Error" (mismo convenio que ya usaban los consumidores
   * reales: `data-testid="email"` en el input, `data-testid="emailError"` en su mensaje). */
  "data-testid"?: string
  showErrorOn?: ShowErrorOn
  /** Variant of this field's error message. Default: the `errorVariant` of the nearest
   * `FieldDefaultsProvider`, else "box". */
  errorVariant?: ErrorMessageVariant
  render: (
    field: ControllerRenderProps<TFieldValues, Path<TFieldValues>>,
    meta: FieldRenderMeta
  ) => ReactNode
}

export function Field<TFieldValues extends FieldValues>({
  name,
  label,
  description,
  required,
  className,
  wrapperClassName,
  "data-testid": dataTestId,
  showErrorOn = "change",
  errorVariant,
  render,
}: FieldProps<TFieldValues>): ReactNode {
  const { control, formState } = useFormContext<TFieldValues>()
  const {
    field,
    fieldState: { error, isTouched, isDirty },
  } = useController({ name, control })

  const shouldShowError = shouldShowFieldError(
    !!error,
    { isTouched, isDirty, isSubmitted: formState.isSubmitted },
    showErrorOn
  )

  // Ids derivados de `name` (el mismo que ya lleva el control como `id`), asi son estables y unicos
  // mientras lo sea el `name` del campo.
  const errorId = `${name}-error`
  const descriptionId = `${name}-description`
  const describedBy = shouldShowError ? errorId : description ? descriptionId : undefined

  return (
    <div className={cn("flex flex-col gap-1.5", wrapperClassName ?? className)}>
      <Label
        htmlFor={name}
        className={cn(
          required && "after:ml-0.5 after:text-destructive after:content-['*']"
        )}
      >
        {label}
      </Label>
      {render(field, {
        "data-testid": dataTestId,
        id: name,
        "aria-invalid": shouldShowError ? true : undefined,
        "aria-describedby": describedBy,
      })}
      {description && !shouldShowError && (
        <p id={descriptionId} className="text-xs text-muted-foreground">{description}</p>
      )}
      {shouldShowError && (
        <ErrorMessage
          id={errorId}
          message={error?.message}
          variant={errorVariant}
          data-testid={dataTestId ? `${dataTestId}Error` : undefined}
        />
      )}
    </div>
  )
}
