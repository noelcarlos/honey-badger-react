"use client"

import { useFormContext, useController } from "react-hook-form"
import { Input as InputPrimitive } from "@base-ui/react/input"
import type { ReactNode } from "react"
import { cn } from "../utils"
import { Label } from "../primitives/label"
import { ErrorMessage } from "./error-message"

interface PlateInputFieldProps {
  name: string
  label?: string
  isLoading?: boolean
  required?: boolean
  placeholder?: string
}

export function PlateInputField({ name, label, isLoading, required, placeholder = "0000 XXX" }: PlateInputFieldProps): ReactNode {
  const { control } = useFormContext()
  const { field, fieldState: { error } } = useController({ name, control, defaultValue: "" })

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <Label className={cn(required && "after:ml-0.5 after:text-destructive after:content-['*']")}>
          {label}
        </Label>
      )}

      <div className="relative flex items-center">
        <InputPrimitive
          {...field}
          value={field.value as string}
          onChange={(e) => field.onChange(e.target.value.toUpperCase().replace(/\s/g, ""))}
          placeholder={placeholder}
          aria-invalid={!!error}
          className={cn(
            "h-10 w-full min-w-0 bg-transparent px-0 py-1",
            "font-mono text-base font-semibold uppercase tracking-widest text-foreground",
            "border-0 border-b rounded-none outline-none",
            "placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-muted-foreground/50",
            "transition-colors duration-150",
            "focus-visible:border-b-2 focus-visible:border-b-[color:var(--hb-accent,#007AB3)] focus-visible:ring-0",
            "disabled:pointer-events-none disabled:opacity-40",
            error
              ? "border-b-2 border-b-destructive"
              : "border-input",
            isLoading && "pr-8",
          )}
        />
        {isLoading && (
          <span className="absolute right-0 flex size-5 items-center justify-center">
            <span className="size-4 animate-spin rounded-full border-2 border-[color:var(--hb-accent,#007AB3)] border-t-transparent" />
          </span>
        )}
      </div>

      <ErrorMessage message={error?.message} />
    </div>
  )
}
