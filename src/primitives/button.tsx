import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../utils"

const buttonVariants = cva(
  // Base — token-driven, sentence case, weight 500 (see itbank-web redesign rules)
  [
    "group/button inline-flex shrink-0 items-center justify-center gap-2",
    "text-sm font-medium",
    "whitespace-nowrap select-none cursor-pointer",
    "rounded-md",
    // Bug real reportado por un consumidor (mbigblue-web): cuando `render` sustituye el `<button>`
    // por un `<a>` (p.ej. `render={<NextLink href={...} />}`, un boton-enlace), el navegador le
    // pone el subrayado por defecto de un enlace -- ninguna clase de `buttonVariants` lo quitaba,
    // asi que TODO boton-enlace de cualquier variante salia subrayado. Va en la base (no en cada
    // variant) porque afecta a cualquier variante que se use como `render={<a/>}`, no a una en
    // concreto; el variant "link" (que SI quiere subrayado) lo reafirma mas abajo, y `cn()` (twMerge
    // real) resuelve el conflicto a favor de esa clase mas especifica por venir despues.
    "no-underline",
    "transition-[background-color,border-color,color,box-shadow] duration-150 ease-in-out",
    "outline-none focus-visible:ring-2 focus-visible:ring-ring",
    "disabled:pointer-events-none disabled:opacity-40",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        // Primary — solid fill using the primary token
        default:
          "bg-primary text-primary-foreground border border-transparent hover:bg-primary/90",
        // Outline — hairline border on a surface fill
        outline:
          "bg-card text-foreground border border-border hover:bg-muted",
        // Ghost — no chrome until hover
        ghost:
          "bg-transparent border border-transparent text-foreground hover:bg-muted",
        // Secondary — muted fill
        secondary:
          "bg-muted text-foreground border border-transparent hover:bg-muted/70",
        destructive:
          // Texto con el token del consumidor (--color-destructive-foreground) y blanco de reserva:
          // si el consumidor no lo define, es el mismo `text-white` de siempre.
          "bg-destructive text-[color:var(--color-destructive-foreground,#fff)] border border-transparent hover:bg-destructive/90",
        link:
          "bg-transparent border border-transparent text-primary underline underline-offset-4 hover:text-primary/80",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm:      "h-9 px-3 py-2 text-sm",
        lg:      "h-11 px-6 py-2.5",
        xs:      "h-7 px-2.5 py-1 text-xs",
        icon:    "size-10 p-0",
        "icon-sm": "size-9 p-0",
        "icon-xs": "size-7 p-0",
        "icon-lg": "size-11 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
