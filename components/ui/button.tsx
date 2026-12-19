import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border font-mono whitespace-nowrap transition-press duration-150 ease-out-quint outline-none select-none active:not-focus-visible:scale-97 disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-primary [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "border-primary bg-primary text-primary-foreground hover:bg-primary/85",
        outline: "border-dotted border-border bg-transparent text-foreground hover:bg-accent",
        ghost: "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
        destructive: "border-dotted border-destructive bg-transparent text-destructive hover:bg-accent",
        link: "border-transparent bg-transparent text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-3.5 text-xs",
        sm: "h-7 px-2.5 text-2xs",
        icon: "size-8",
      },
      /**
       * Área táctil de 44 px sin pisar al vecino. `both` para un control aislado; `y` si el hueco
       * horizontal es menor de 12 px; `gap-N` si hay vecinos en los dos ejes (crece la mitad del
       * hueco por lado); `none` si no hay hueco en ningún eje (filas apiladas).
       */
      slop: {
        both: "hit-slop",
        y: "hit-slop-y",
        "gap-1.5": "hit-slop-gap-1.5",
        "gap-2": "hit-slop-gap-2",
        "gap-2.5": "hit-slop-gap-2.5",
        none: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      slop: "both",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  slop = "both",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, slop, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
