"use client"

import { cn } from "../utils"
import type { ReactNode } from "react"

export interface PremiumLineItem {
  label: string
  amount: number
}

interface PremiumSummaryProps {
  items: PremiumLineItem[]
  total: number
  currency?: string
  period?: string
  loading?: boolean
  className?: string
}

function fmt(amount: number, currency: string) {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency, minimumFractionDigits: 2 }).format(amount)
}

export function PremiumSummary({
  items,
  total,
  currency = "EUR",
  period = "/ year",
  loading = false,
  className,
}: PremiumSummaryProps): ReactNode {
  return (
    <aside
      className={cn(
        "sticky top-6 flex flex-col gap-4 rounded-xl border border-input bg-card p-5 shadow-sm",
        className,
      )}
    >
      <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Premium estimate
      </h3>

      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.label} className="flex items-center justify-between gap-4">
            <span className="text-sm text-foreground">{item.label}</span>
            <span
              className={cn(
                "tabular-nums text-sm font-medium transition-all duration-300",
                loading && "animate-pulse text-muted-foreground",
              )}
            >
              {fmt(item.amount, currency)}
            </span>
          </li>
        ))}
      </ul>

      {items.length > 0 && <div className="h-px bg-input" />}

      <div className="flex items-end justify-between gap-2">
        <span className="text-sm font-semibold text-foreground">Total</span>
        <div className="flex flex-col items-end">
          <span
            className={cn(
              "text-2xl font-bold tabular-nums text-[color:var(--hb-accent,#007AB3)] transition-all duration-300",
              loading && "animate-pulse opacity-50",
            )}
          >
            {fmt(total, currency)}
          </span>
          <span className="text-xs text-muted-foreground">{period}</span>
        </div>
      </div>
    </aside>
  )
}
