"use client"

import { useFormContext, useController } from "react-hook-form"
import type { ReactNode } from "react"
import { cn } from "../utils"
import { ErrorMessage } from "./error-message"

interface GridQuestion {
  id: string
  label: string
}

interface RadioQuestionGridProps {
  name: string
  questions: GridQuestion[]
  options?: { value: string; label: string }[]
}

const DEFAULT_OPTIONS = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
]

export function RadioQuestionGrid({
  name,
  questions,
  options = DEFAULT_OPTIONS,
}: RadioQuestionGridProps): ReactNode {
  const { control, setValue, watch } = useFormContext()

  // Top-level field for the group-level error (e.g. "answer all questions")
  const { fieldState: { error } } = useController({ name, control, defaultValue: {} })

  const answers = (watch(name) ?? {}) as Record<string, string>

  const handleChange = (questionId: string, value: string) => {
    setValue(name, { ...answers, [questionId]: value }, { shouldValidate: true })
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="overflow-hidden rounded-lg border border-input">
        {/* Header */}
        <div className="flex items-center border-b border-input bg-muted/40 px-4 py-2">
          <span className="flex-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Question
          </span>
          {options.map((opt) => (
            <span
              key={opt.value}
              className="w-16 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              {opt.label}
            </span>
          ))}
        </div>

        {/* Rows */}
        {questions.map((q, i) => {
          const rowAnswer = answers[q.id]
          const unanswered = error && !rowAnswer

          return (
            <div
              key={q.id}
              role="radiogroup"
              aria-label={q.label}
              className={cn(
                "flex items-center px-4 py-3 transition-colors duration-150",
                i % 2 === 0 ? "bg-background" : "bg-muted/20",
                unanswered && "bg-destructive/5",
              )}
            >
              <span className={cn("flex-1 text-sm text-foreground", unanswered && "text-destructive")}>
                {q.label}
              </span>

              {options.map((opt) => {
                const isSelected = rowAnswer === opt.value
                return (
                  <div
                    key={opt.value}
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={0}
                    onClick={() => handleChange(q.id, opt.value)}
                    onKeyDown={(e) => {
                      if (e.key === " " || e.key === "Enter") handleChange(q.id, opt.value)
                    }}
                    className="flex w-16 cursor-pointer items-center justify-center"
                  >
                    <span
                      className={cn(
                        "pointer-events-none flex size-5 items-center justify-center rounded-full border-2 transition-colors duration-150",
                        isSelected
                          ? "border-[color:var(--hb-accent,#007AB3)] bg-[color:var(--hb-accent,#007AB3)]"
                          : unanswered
                            ? "border-destructive"
                            : "border-input hover:border-[color:var(--hb-accent,#007AB3)]/60",
                      )}
                    >
                      {isSelected && <span className="size-2 rounded-full bg-white" />}
                    </span>
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>

      <ErrorMessage message={error?.message} />
    </div>
  )
}
