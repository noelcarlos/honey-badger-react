"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "../utils"
import type { ReactNode } from "react"

type Direction = "forward" | "backward"

interface StepContainerProps {
  step: number
  children: ReactNode
  className?: string
}

export function StepContainer({ step, children, className }: StepContainerProps): ReactNode {
  const prevStep = useRef(step)
  const [direction, setDirection] = useState<Direction>("forward")
  const [visible, setVisible] = useState(true)
  const [displayedChildren, setDisplayedChildren] = useState(children)

  useEffect(() => {
    if (step === prevStep.current) return

    const dir: Direction = step > prevStep.current ? "forward" : "backward"
    setDirection(dir)
    setVisible(false)

    const t = setTimeout(() => {
      setDisplayedChildren(children)
      prevStep.current = step
      setVisible(true)
    }, 150)

    return () => clearTimeout(t)
  }, [step, children])

  return (
    <div
      className={cn(
        "transition-all duration-150",
        visible
          ? "animate-in fade-in-0 duration-200"
          : "animate-out fade-out-0 duration-150",
        visible && direction === "forward" && "slide-in-from-right-4",
        visible && direction === "backward" && "slide-in-from-left-4",
        !visible && direction === "forward" && "slide-out-to-left-4",
        !visible && direction === "backward" && "slide-out-to-right-4",
        className,
      )}
    >
      {displayedChildren}
    </div>
  )
}
