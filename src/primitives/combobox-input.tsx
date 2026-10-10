"use client"

import { useState, useRef, useId } from "react"
import { cn } from "../utils"

interface ComboboxInputProps {
  value: string
  onChange: (value: string) => void
  suggestions: string[]
  placeholder?: string
  className?: string
  disabled?: boolean
}

export function ComboboxInput({
  value,
  onChange,
  suggestions,
  placeholder,
  className,
  disabled,
}: ComboboxInputProps) {
  const [open, setOpen] = useState(false)
  const listId = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = suggestions.filter(
    (s) => s.toLowerCase().includes(value.toLowerCase()) && s !== value
  )
  const showDropdown = open && filtered.length > 0

  return (
    <div className="relative">
      <input
        ref={inputRef}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showDropdown}
        aria-controls={listId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        className={cn(
          "h-10 w-full bg-transparent px-0 py-1",
          "rounded-none border-0 border-b border-input outline-none",
          "text-base font-semibold text-foreground",
          "placeholder:font-normal placeholder:text-muted-foreground/50",
          "transition-colors duration-150",
          "focus:border-b-2 focus:border-b-[color:var(--hb-accent,#007AB3)]",
          "disabled:cursor-not-allowed disabled:opacity-40",
          className
        )}
      />
      {showDropdown && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-50 mt-1 w-full rounded-md border border-border bg-popover shadow-md overflow-auto max-h-48 py-1"
        >
          {filtered.map((s) => (
            <li
              key={s}
              role="option"
              aria-selected={false}
              onMouseDown={() => {
                onChange(s)
                setOpen(false)
                inputRef.current?.blur()
              }}
              className="cursor-pointer px-3 py-1.5 text-sm text-popover-foreground hover:bg-accent hover:text-accent-foreground"
            >
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
