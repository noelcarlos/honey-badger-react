"use client"

import { useState, useMemo } from "react"
import { Combobox } from "@base-ui/react/combobox"
import { useFormContext, useController } from "react-hook-form"
import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react"
import { cn } from "../utils"
import { Label } from "../primitives/label"
import { ErrorMessage } from "./error-message"
import { shouldShowFieldError, type ShowErrorOn } from "./forms/field"
import { useFieldVariantDefault } from "../field-defaults"

interface MultiSelectOption {
  value: string
  label: string
}

interface MultiSelectFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  options: MultiSelectOption[]
  placeholder?: string
  description?: string
  required?: boolean
  className?: string
  "data-testid"?: string
  showErrorOn?: ShowErrorOn
  variant?: "underline" | "bordered"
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

export function MultiSelectField<TFieldValues extends FieldValues>({
  name,
  label,
  options,
  placeholder,
  description,
  required,
  className,
  "data-testid": dataTestId,
  showErrorOn = "change",
  variant,
}: MultiSelectFieldProps<TFieldValues>): ReactNode {
  const { control, formState } = useFormContext<TFieldValues>()
  const { field, fieldState: { error, isTouched, isDirty } } = useController({ name, control, defaultValue: [] as never })
  const defaultVariant = useFieldVariantDefault()
  const resolvedVariant = variant ?? defaultVariant ?? "underline"

  const shouldShowError = shouldShowFieldError(
    !!error,
    { isTouched, isDirty, isSubmitted: formState.isSubmitted },
    showErrorOn
  )

  const selected = (field.value as string[]) ?? []
  const labelMap = Object.fromEntries(options.map((o) => [o.value, o.label]))
  const [inputValue, setInputValue] = useState("")

  const filtered = useMemo(() =>
    inputValue.trim() === ""
      ? options
      : options.filter((o) => o.label.toLowerCase().includes(inputValue.toLowerCase())),
    [options, inputValue],
  )

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={name} className={cn(required && "after:ml-0.5 after:text-destructive after:content-['*']")}>
        {label}
      </Label>

      <Combobox.Root
        multiple
        value={selected}
        onValueChange={(val) => field.onChange(val)}
        inputValue={inputValue}
        onInputValueChange={(val) => setInputValue(val)}
        items={options}
        filteredItems={filtered}
      >
        <div
          className={cn(
            "min-h-10 w-full transition-colors duration-150",
            resolvedVariant === "underline" && [
              "border-b px-0",
              "focus-within:border-b-2 focus-within:border-b-[color:var(--hb-accent,#007AB3)]",
              shouldShowError ? "border-b-2 border-b-destructive" : "border-input",
            ],
            resolvedVariant === "bordered" && [
              // Bug real reportado por un consumidor (mbigblue-web, selector de tema claro/oscuro):
              // ver el mismo comentario en primitives/input.tsx.
              "border rounded bg-card px-3",
              "focus-within:border-[color:var(--hb-focus,#1B5FAD)] focus-within:ring-2 focus-within:ring-[color:var(--hb-focus,#1B5FAD)]/20",
              shouldShowError ? "border-destructive ring-2 ring-destructive/20" : "border-input",
            ],
          )}
        >
          <Combobox.Chips className="flex flex-wrap items-center gap-1 pb-1 pt-0.5">
            {selected.map((val) => (
              <Combobox.Chip
                key={val}
                className="flex items-center gap-1 rounded-[4px] bg-[color:var(--hb-accent,#007AB3)]/10 px-2 py-0.5 text-xs font-semibold text-[color:var(--hb-accent,#007AB3)]"
              >
                {labelMap[val] ?? val}
                <Combobox.ChipRemove className="flex size-3.5 items-center justify-center rounded-full opacity-60 hover:opacity-100 focus:outline-none">
                  <XIcon className="size-3" />
                </Combobox.ChipRemove>
              </Combobox.Chip>
            ))}
            <div className="relative flex flex-1 items-center">
              <Combobox.Input
                id={name}
                placeholder={selected.length === 0 ? placeholder : undefined}
                aria-invalid={shouldShowError}
                data-testid={dataTestId}
                className={cn(
                  "min-w-24 flex-1 bg-transparent py-1 outline-none",
                  resolvedVariant === "bordered" ? "text-base font-normal" : "text-sm font-semibold",
                  "text-foreground",
                  "placeholder:font-normal placeholder:text-muted-foreground/50",
                )}
              />
              <Combobox.Icon className="pointer-events-none flex size-4 shrink-0 items-center justify-center text-muted-foreground">
                <ChevronDownIcon className="size-4" />
              </Combobox.Icon>
            </div>
          </Combobox.Chips>
        </div>

        <Combobox.Portal>
          <Combobox.Positioner sideOffset={4} className="isolate z-50">
            <Combobox.Popup className={popupClass}>
              <Combobox.List className="p-1">
                {filtered.map((opt) => (
                  <Combobox.Item key={opt.value} value={opt.value} className={itemClass}>
                    <span className="flex-1">{opt.label}</span>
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
