"use client"

import { createContext, useContext, useEffect, type ReactNode } from "react"
import { X } from "lucide-react"
import { cn } from "../utils"

// El `onClose` del Dialog, para que `DialogHeader showClose` pueda pintar la (x) sin que el
// consumidor tenga que repetirlo en el header.
const DialogContext = createContext<{ onClose?: () => void }>({})

interface DialogProps {
  open: boolean
  onClose: () => void
  children: ReactNode
}

export function Dialog({ open, onClose, children }: DialogProps) {
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: "var(--hb-dialog-overlay, rgba(0,0,0,0.4))" }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      <DialogContext.Provider value={{ onClose }}>{children}</DialogContext.Provider>
    </div>
  )
}

interface DialogPanelProps {
  children: ReactNode
  className?: string
  width?: string
  height?: string
}

export function DialogPanel({ children, className, width = "500px", height }: DialogPanelProps) {
  return (
    <div
      className={cn("flex flex-col rounded-lg shadow-2xl max-w-[95vw]", className)}
      style={{ backgroundColor: "var(--hb-dialog-background, #ffffff)", width, height }}
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  )
}

export function DialogHeader({
  children,
  onClose,
  closeLabel = "Close",
  showClose,
}: {
  children: ReactNode
  onClose?: () => void
  /** Accessible name of the close (x) button. Defaults to "Close". */
  closeLabel?: string
  /**
   * Whether to render the close (x) button. By default (absent) it is rendered only when
   * `onClose` is given. `true` renders it even without `onClose`, using the `onClose` of the
   * enclosing `Dialog`; `false` never renders it.
   */
  showClose?: boolean
}) {
  const dialog = useContext(DialogContext)
  const handleClose = onClose ?? (showClose ? dialog.onClose : undefined)
  const renderClose = showClose === false ? false : Boolean(handleClose)
  return (
    <div className="flex items-center justify-between px-5 py-4 border-b border-[color:var(--hb-dialog-border,var(--color-gray-200))] shrink-0">
      <h2 id="dialog-title" className="text-base font-semibold text-[color:var(--hb-dialog-foreground,var(--color-gray-900))]">{children}</h2>
      {renderClose && (
        <button
          type="button"
          onClick={handleClose}
          aria-label={closeLabel}
          data-dialog-close
          className="inline-flex items-center justify-center rounded p-1 text-[color:var(--hb-dialog-close,var(--color-gray-400))] hover:text-[color:var(--hb-dialog-close-hover,var(--color-gray-600))] hover:bg-[color:var(--hb-dialog-close-hover-bg,var(--color-gray-100))] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--hb-focus,#1B5FAD)]"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}

export function DialogBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex-1 overflow-y-auto min-h-0", className)}>
      {children}
    </div>
  )
}

export function DialogFooter({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("px-5 py-3 border-t border-[color:var(--hb-dialog-border,var(--color-gray-200))] flex items-center justify-end gap-2 shrink-0", className)}>
      {children}
    </div>
  )
}
