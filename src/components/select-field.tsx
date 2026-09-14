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
          <SelectTrigger variant={variant} className={className} data-testid={meta["data-testid"]}>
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
