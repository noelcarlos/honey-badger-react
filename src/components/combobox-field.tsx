"use client"

import { useState, useMemo } from "react"
import { Combobox } from "@base-ui/react/combobox"
import { useFormContext, useController } from "react-hook-form"
import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { cn } from "../utils"
import { Label } from "../primitives/label"
import { ErrorMessage } from "./error-message"
import { shouldShowFieldError, type ShowErrorOn } from "./forms/field"
import { useFieldVariantDefault } from "../field-defaults"

interface ComboboxOption {
  value: string
  label: string
  description?: string
}

interface ComboboxFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  options: ComboboxOption[]
  placeholder?: string
  description?: string
  required?: boolean
  disabled?: boolean
  className?: string
  "data-testid"?: string
  showErrorOn?: ShowErrorOn
  variant?: "underline" | "bordered"
  /** Se dispara con el texto de busqueda en cada tecleo -- ademas del filtrado propio del
   * componente (que solo filtra la lista de `options` ya cargada), para paginas que necesitan
   * refinar la busqueda contra el backend mientras el usuario escribe (options cambia por props
   * a medida que llegan mas resultados). Sin esto, un consumidor con busqueda server-side no tiene
   * forma de saber que se esta escribiendo. */
  onInputChange?: (query: string) => void
}

const popupClass = cn(
  "relative z-50 max-h-60 w-(--anchor-width) min-w-36 overflow-y-auto rounded-lg",
  "bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10",
  "duration-100",
  "data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95",
  "data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
  "data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2",
)

const itemClass = cn(
  "relative flex w-full cursor-default items-center gap-1.5 rounded-md py-1 pl-1.5 pr-8",
  "text-sm outline-hidden select-none",
  "focus:bg-accent focus:text-accent-foreground",
  "data-disabled:pointer-events-none data-disabled:opacity-50",
)

export function ComboboxField<TFieldValues extends FieldValues>({
  name,
  label,
  options,
  placeholder,
  description,
  required,
  disabled,
  className,
  "data-testid": dataTestId,
  showErrorOn = "change",
  variant,
  onInputChange,
}: ComboboxFieldProps<TFieldValues>): ReactNode {
  const { control, formState } = useFormContext<TFieldValues>()
  const { field, fieldState: { error, isTouched, isDirty } } = useController({ name, control })
  const defaultVariant = useFieldVariantDefault()
  const resolvedVariant = variant ?? defaultVariant ?? "underline"

  const shouldShowError = shouldShowFieldError(
    !!error,
    { isTouched, isDirty, isSubmitted: formState.isSubmitted },
    showErrorOn
  )

  const [query, setQuery] = useState("")

  const selectedOption = useMemo(
    () => options.find((o) => o.value === (field.value as string)) ?? null,
    [options, field.value],
  )

  const filtered = useMemo(
    () => query.trim() === ""
      ? options
      : options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())),
    [options, query],
  )

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={name} className={cn(required && "after:ml-0.5 after:text-destructive after:content-['*']")}>
        {label}
      </Label>

      <Combobox.Root
        value={selectedOption}
        onValueChange={(opt) => field.onChange((opt as ComboboxOption | null)?.value ?? null)}
        onInputValueChange={(val, details) => {
          if (details.reason === "input-change") {
            setQuery(val)
            onInputChange?.(val)
          } else {
            setQuery("")
          }
        }}
        items={options}
        filteredItems={filtered}
        isItemEqualToValue={(item, val) =>
          (item as ComboboxOption).value === (val as ComboboxOption)?.value
        }
      >
        <div className="relative flex items-center">
          <Combobox.Input
            id={name}
            placeholder={placeholder}
            disabled={disabled}
            aria-invalid={shouldShowError}
            data-testid={dataTestId}
            className={cn(
              "h-10 w-full min-w-0 pr-8 outline-none transition-colors duration-150",
              "placeholder:font-normal placeholder:text-muted-foreground/50",
              "disabled:pointer-events-none disabled:opacity-40",
              resolvedVariant === "underline" && [
                "bg-transparent px-0 py-1 font-semibold text-base",
                "border-0 border-b rounded-none",
                "focus-visible:border-b-2 focus-visible:border-b-[color:var(--hb-accent,#007AB3)] focus-visible:ring-0",
                shouldShowError ? "border-b-2 border-b-destructive" : "border-input",
              ],
              resolvedVariant === "bordered" && [
                // Bug real reportado por un consumidor (mbigblue-web, selector de tema claro/oscuro):
                // ver el mismo comentario en primitives/input.tsx.
                "bg-card px-3 py-2 font-medium text-base",
                "border rounded",
                "focus-visible:border-[color:var(--hb-focus,#1B5FAD)] focus-visible:ring-2 focus-visible:ring-[color:var(--hb-focus,#1B5FAD)]/20",
                shouldShowError ? "border-destructive ring-2 ring-destructive/20" : "border-input",
              ],
            )}
          />
          <Combobox.Icon className="pointer-events-none absolute right-2 flex size-4 items-center justify-center text-muted-foreground">
            <ChevronDownIcon className="size-4" />
          </Combobox.Icon>
        </div>

        <Combobox.Portal>
          <Combobox.Positioner sideOffset={4} className="isolate z-50">
            <Combobox.Popup className={popupClass}>
              <Combobox.List className="p-1">
                {filtered.map((opt) => (
                  <Combobox.Item key={opt.value} value={opt} className={itemClass}>
                    <span className="flex flex-1 flex-col">
                      <span>{opt.label}</span>
                      {opt.description && (
                        <span className="text-xs text-muted-foreground">{opt.description}</span>
                      )}
                    </span>
                    <Combobox.ItemIndicator className="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
                      <CheckIcon className="size-3.5" />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                ))}
                <Combobox.Empty className="px-1.5 py-3 text-center text-sm text-muted-foreground">
                  No results
                </Combobox.Empty>
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>

      {description && !shouldShowError && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
      {shouldShowError && (
        <ErrorMessage message={error?.message} data-testid={dataTestId ? `${dataTestId}Error` : undefined} />
      )}
    </div>
  )
}
