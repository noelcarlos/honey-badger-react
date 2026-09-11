"use client"

import { Checkbox } from "@base-ui/react/checkbox"
import { useFormContext, useController } from "react-hook-form"
import type { FieldValues, Path } from "react-hook-form"
import type { ReactNode } from "react"
import { CheckIcon } from "lucide-react"
import { cn } from "../utils"
import { ErrorMessage } from "./error-message"

interface CheckboxFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  description?: string
  required?: boolean
  className?: string
}

export function CheckboxField<TFieldValues extends FieldValues>({
  name,
  label,
  description,
  required,
  className,
}: CheckboxFieldProps<TFieldValues>): ReactNode {
  const { control } = useFormContext<TFieldValues>()
  const { field, fieldState: { error } } = useController({ name, control, defaultValue: false as never })

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label className="flex cursor-pointer items-start gap-3">
        <Checkbox.Root
          checked={field.value as boolean}
          onCheckedChange={(val) => field.onChange(val)}
          aria-invalid={!!error}
          className={cn(
            "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[4px] border-2",
            "outline-none transition-colors duration-150",
            "focus-visible:ring-2 focus-visible:ring-[#007AB3]/60",
            "disabled:pointer-events-none disabled:opacity-40",
            field.value
              ? "border-[#007AB3] bg-[#007AB3]"
              : error
                ? "border-destructive"
                : "border-input hover:border-[#007AB3]/60",
          )}
        >
          <Checkbox.Indicator>
            <CheckIcon className="size-3 text-white" />
          </Checkbox.Indicator>
        </Checkbox.Root>

        <span className="flex flex-col gap-0.5">
          <span className={cn("text-sm font-semibold text-foreground", required && "after:ml-0.5 after:text-destructive after:content-['*']")}>
            {label}
          </span>
          {description && (
            <span className="text-xs text-muted-foreground">{description}</span>
          )}
        </span>
      </label>

      <ErrorMessage message={error?.message} />
    </div>
  )
}
