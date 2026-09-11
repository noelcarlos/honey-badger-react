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
  className?: string
}

export function StepIndicator({
  steps,
  currentStep,
  onStepClick,
  className,
}: StepIndicatorProps): ReactNode {
  return (
    <nav aria-label="Progress" className={cn("w-full", className)}>
      <ol className="flex items-center">
        {steps.map((step, i) => {
          const isCompleted = i < currentStep
          const isCurrent = i === currentStep
          const isLast = i === steps.length - 1

          return (
            <li key={i} className={cn("flex items-center", !isLast && "flex-1")}>
              <button
                type="button"
                disabled={!isCompleted}
                onClick={() => isCompleted && onStepClick?.(i)}
                className="flex flex-col items-center gap-1.5 disabled:cursor-default"
              >
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors duration-200",
                    isCompleted && "border-[#007AB3] bg-[#007AB3] text-white",
                    isCurrent && "border-[#007AB3] bg-background text-[#007AB3]",
                    !isCompleted && !isCurrent && "border-input bg-background text-muted-foreground",
                  )}
                >
                  {isCompleted ? <CheckIcon className="size-4" /> : <span>{i + 1}</span>}
                </span>
                <span
                  className={cn(
                    "hidden text-xs font-medium sm:block whitespace-nowrap",
                    isCurrent && "text-[#007AB3]",
                    isCompleted && "text-foreground",
                    !isCompleted && !isCurrent && "text-muted-foreground",
                  )}
                >
                  {step.label}
                </span>
              </button>

              {!isLast && (
                <div
                  className={cn(
                    "mx-2 mb-5 h-0.5 flex-1 transition-colors duration-300",
                    i < currentStep ? "bg-[#007AB3]" : "bg-input",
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
