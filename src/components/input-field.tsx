"use client"

import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import { Input } from "../primitives/input"
import type { InputProps } from "../primitives/input"
import { Field, type ShowErrorOn } from "./forms/field"

interface InputFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  description?: string
  required?: boolean
  placeholder?: string
  type?: React.HTMLInputTypeAttribute
  variant?: InputProps["variant"]
  className?: string
  wrapperClassName?: string
  "data-testid"?: string
  showErrorOn?: ShowErrorOn
  /** Transforma el valor crudo del evento del DOM (siempre string) antes de que llegue al
   * `onChange` de react-hook-form -- p.ej. `parse={(v) => Number(v)}` en un input numerico de una
   * calculadora, donde react-hook-form debe guardar un `number`, no el string que da el <input>. */
  parse?: (rawValue: string) => unknown
  /** Efecto secundario que se dispara ADEMAS de actualizar react-hook-form (no en su lugar) --
   * recibe el valor crudo del DOM, antes de `parse`. Para paginas que necesitan reaccionar a un
   * campo cambiando otro (p.ej. una calculadora recalculando un total). */
  onChange?: (rawValue: string) => void
  disabled?: boolean
}

export function InputField<TFieldValues extends FieldValues>({
  name,
  label,
  description,
  required,
  placeholder,
  type,
  variant,
  className,
  wrapperClassName,
  "data-testid": dataTestId,
  showErrorOn,
  parse,
  onChange,
  disabled,
}: InputFieldProps<TFieldValues>): ReactNode {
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
        <Input
          {...field}
          id={meta.id}
          aria-invalid={meta["aria-invalid"]}
          aria-describedby={meta["aria-describedby"]}
          onChange={(e) => {
            field.onChange(parse ? parse(e.target.value) : e.target.value)
            onChange?.(e.target.value)
          }}
          type={type}
          variant={variant}
          placeholder={placeholder}
          className={className}
          data-testid={meta["data-testid"]}
          disabled={disabled}
          value={field.value as string | number | undefined ?? ""}
        />
      )}
    />
  )
}
