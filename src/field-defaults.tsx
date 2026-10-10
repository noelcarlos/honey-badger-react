"use client"

import { createContext, useContext, type ReactNode } from "react"

import type { ErrorMessageVariant } from "./components/error-message"

export type FieldVariant = "underline" | "bordered"

interface FieldDefaults {
  variant?: FieldVariant
  /** Default `variant` of every `ErrorMessage` below the provider ("box" if absent). */
  errorVariant?: ErrorMessageVariant
}

const FieldDefaultsContext = createContext<FieldDefaults>({})

interface FieldDefaultsProviderProps extends FieldDefaults {
  children: ReactNode
}

// Un consumidor de la libreria (mbigblue-web, itbank, costengine...) puede querer que TODOS sus
// campos usen un `variant` sin tener que pasarlo a mano en cada `<InputField>`/`<SelectField>`/...
// de cada pantalla. En vez de cambiar el default de la propia libreria (afectaria a los demas
// consumidores sin que lo hayan pedido) o de que cada consumidor mantenga su propio wrapper local
// solo para forzar una prop (exactamente el problema que la migracion a nivel 2 queria evitar),
// este Provider deja fijar el default UNA VEZ, en la raiz de la app -- cualquier primitivo/`*Field`
// que no reciba `variant` explicito usa este valor; el que SI lo pasa explicito sigue ganando
// siempre (el contexto es solo el fallback, nunca pisa una prop real).
export function FieldDefaultsProvider({ variant, errorVariant, children }: FieldDefaultsProviderProps) {
  return (
    <FieldDefaultsContext.Provider value={{ variant, errorVariant }}>
      {children}
    </FieldDefaultsContext.Provider>
  )
}

export function useFieldVariantDefault(): FieldVariant | undefined {
  return useContext(FieldDefaultsContext).variant
}

export function useErrorVariantDefault(): ErrorMessageVariant | undefined {
  return useContext(FieldDefaultsContext).errorVariant
}
