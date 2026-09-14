"use client"

import type { ReactNode } from "react"
import { ArrowUp, ArrowDown } from "lucide-react"
import { Menu, MenuTrigger, MenuContent, MenuItem } from "../primitives/menu"

interface MenuSelectOption {
  value: string
  label: string
  /** Si esta presente, se pinta una flecha arriba/abajo junto a la etiqueta -- pensado para
   * selectores de "ordenar por" (ver mbigblue-web, listados con orden ascendente/descendente),
   * pero cualquier consumidor puede usarlo con ese mismo significado. */
  asc?: boolean
}

interface MenuSelectProps {
  value?: string | null
  onChange?: (value: string) => void
  options: MenuSelectOption[]
  "data-testid"?: string
}

// NO es un *Field: a diferencia de InputField/SelectField/etc. (conectados a react-hook-form via
// `name`), este es un selector controlado (`value`/`onChange` normal de React) sobre el primitivo
// Menu ya existente en la libreria -- pensado para UI que no es un campo de formulario real, como
// un selector de "ordenar por" en la cabecera de un listado. Si se necesita dentro de un
// formulario, el propio consumidor lo conecta con `useController` como haria con cualquier otro
// componente controlado.
export function MenuSelect({ value, onChange, options, "data-testid": dataTestId }: MenuSelectProps): ReactNode {
  const selected = options.find((item) => item.value === value)

  return (
    <Menu>
      <MenuTrigger data-testid={dataTestId}>
        {selected && (
          <>
            {selected.label}
            {selected.asc ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
          </>
        )}
      </MenuTrigger>
      <MenuContent>
        {options.map((item) => (
          <MenuItem key={item.value} onClick={() => onChange?.(item.value)}>
            {item.label}
            {item.asc ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  )
}
