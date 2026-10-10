"use client"

import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../primitives/select"
import { Field, type ShowErrorOn } from "./forms/field"

interface SelectOption {
  value: string | null
  label: string
}

interface SelectFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  options: SelectOption[]
  placeholder?: string
  description?: string
  required?: boolean
  variant?: "underline" | "bordered"
  className?: string
  wrapperClassName?: string
  "data-testid"?: string
  showErrorOn?: ShowErrorOn
  /** Efecto secundario que se dispara ADEMAS de actualizar react-hook-form -- p.ej. una pagina que
   * copia otros 2 campos cuando este selector cambia (ver login.js/testUser). */
  onChange?: (value: string | null) => void
  disabled?: boolean
}

export function SelectField<TFieldValues extends FieldValues>({
  name,
  label,
  options,
  placeholder,
  description,
  required,
  variant,
  className,
  wrapperClassName,
  "data-testid": dataTestId,
  showErrorOn,
  onChange,
  disabled,
}: SelectFieldProps<TFieldValues>): ReactNode {
  return (
    <Field<TFieldValues>
      name={name}
      label={label}
      description={description}
      required={required}
      wrapperClassName={wrapperClassName}
      data-testid={dataTestId}
      showErrorOn={showErrorOn}
      render={(field, meta) => (
        <Select
          value={(field.value as string | null | undefined) ?? null}
          onValueChange={(val) => {
            field.onChange(val)
            onChange?.(val)
          }}
          items={options}
          disabled={disabled}
        >
          {/* Input oculto (`sr-only`, sin position:absolute -- ver el bug real del bug de layout
              de tabla que "sr-only" causo en otro consumidor, este no participa en ningun layout
              de tabla): unico proposito es que un test (Vitest/RTL) pueda fijar el valor con
              `fireEvent.change(getByTestId(name), {target:{value}})` -- un listbox de base-ui no
              es un <select> nativo, no dispara ningun evento "change" al elegir una opcion via
              click real, asi que sin esto ningun test que dependa de esa convencion (muy comun en
              consumidores existentes) puede fijar el valor de un SelectField sin simular clicks
              reales a traves del popup. */}
          <input
            type="text"
            className="sr-only"
            aria-hidden="true"
            tabIndex={-1}
            data-testid={meta["data-testid"]}
            value={(field.value as string | null | undefined) ?? ""}
            onChange={(e) => {
              field.onChange(e.target.value)
              onChange?.(e.target.value)
            }}
          />
          <SelectTrigger
            id={meta.id}
            aria-invalid={meta["aria-invalid"]}
            aria-describedby={meta["aria-describedby"]}
            variant={variant}
            className={className}
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((opt) => (
              <SelectItem key={opt.value ?? "__null__"} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    />
  )
}
