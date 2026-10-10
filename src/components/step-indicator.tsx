"use client"

import { CheckIcon } from "lucide-react"
import { cn } from "../utils"
import type { ReactNode } from "react"

export interface StepDef {
  label: string
}

interface StepIndicatorProps {
  steps: StepDef[]
  currentStep: number
  onStepClick?: (index: number) => void
  /**
   * Which steps show the check mark. By default every step before the current one; give it to
   * mark only the steps that hold valid data. It does not affect which steps are clickable
   * (see `canNavigate`).
   */
  isStepComplete?: (index: number) => boolean
  /**
   * Which steps can be chosen. By default only the completed ones (the steps before the
   * current one); give it to allow any step, for example while editing.
   */
  canNavigate?: (index: number) => boolean
  /** Screen-reader text appended to the label of a completed step. Defaults to "completed". */
  completedLabel?: string
  /**
   * "default": the original layout (each step as wide as its label, connectors fill the rest).
   * "equal": every step gets the same width, labels are centred under their circle and may
   * wrap, and the connector runs between the circles.
   */
  layout?: "default" | "equal"
  className?: string
}

export function StepIndicator({
  steps,
  currentStep,
  onStepClick,
  isStepComplete,
  canNavigate,
  completedLabel = "completed",
  layout = "default",
  className,
}: StepIndicatorProps): ReactNode {
  const equal = layout === "equal"
  return (
    <nav aria-label="Progress" className={cn("w-full", className)}>
      <ol className={equal ? "flex items-start" : "flex items-center"}>
        {steps.map((step, i) => {
          const isEnabled = canNavigate ? canNavigate(i) : i < currentStep
          const isCompleted = isStepComplete ? isStepComplete(i) && i !== currentStep : i < currentStep
          const isCurrent = i === currentStep
          const isLast = i === steps.length - 1

          return (
            <li
              key={i}
              className={
                equal
                  ? "relative flex flex-1 flex-col items-center"
                  : cn("flex items-center", !isLast && "flex-1")
              }
            >
              <button
                type="button"
                disabled={!isEnabled}
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => isEnabled && onStepClick?.(i)}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-default",
                  equal && "relative z-10 max-w-full",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors duration-200",
                    isCompleted &&
                      "border-[color:var(--step-accent,var(--hb-accent,#007AB3))] bg-[color:var(--step-accent,var(--hb-accent,#007AB3))] text-[color:var(--step-accent-foreground,var(--hb-accent-foreground,#fff))]",
                    isCurrent &&
                      "border-[color:var(--step-accent,var(--hb-accent,#007AB3))] bg-background text-[color:var(--step-accent,var(--hb-accent,#007AB3))]",
                    !isCompleted && !isCurrent && "border-input bg-background text-muted-foreground",
                  )}
                >
                  {isCompleted ? <CheckIcon className="size-4" aria-hidden="true" /> : <span>{i + 1}</span>}
                </span>
                <span
                  className={cn(
                    "hidden text-xs font-medium sm:block",
                    equal ? "text-center" : "whitespace-nowrap",
                    isCurrent && "text-[color:var(--step-accent,var(--hb-accent,#007AB3))]",
                    isCompleted && "text-foreground",
                    !isCompleted && !isCurrent && "text-muted-foreground",
                  )}
                >
                  {step.label}
                  {isCompleted && <span className="sr-only"> ({completedLabel})</span>}
                </span>
              </button>

              {!isLast && (
                <div
                  aria-hidden="true"
                  className={cn(
                    equal
                      ? "absolute top-4 left-[calc(50%+1.5rem)] right-[calc(-50%+1.5rem)] h-0.5 transition-colors duration-300"
                      : "mx-2 mb-5 h-0.5 flex-1 transition-colors duration-300",
                    i < currentStep ? "bg-[color:var(--step-accent,var(--hb-accent,#007AB3))]" : "bg-input",
                  )}
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
