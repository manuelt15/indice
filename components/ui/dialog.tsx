"use client"

import * as React from "react"
import { Cross2Icon } from "@radix-ui/react-icons"
import { cn } from "cn"
import { Dialog as DialogPrimitive } from "radix-ui"
import { dialogMotionClasses } from "@/lib/dialog-motion"

function Dialog(props: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger(props: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogClose(props: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

/**
 * Diálogo con el aspecto de un marco: borde punteado y etiqueta [ label ] arriba.
 * Aparece desde arriba, cerca de donde mira el usuario (como un buscador).
 */
function DialogContent({
  className,
  children,
  label,
  showCloseButton = true,
  animateEnter = true,
  animateExit = true,
  closeInert = false,
  onCloseClick,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  label?: string
  showCloseButton?: boolean
  /** Entrada con fundido y desplazamiento. `false` para lo que se abre con teclado a diario. */
  animateEnter?: boolean
  /** Salida con fundido. `false` para que se cierre al instante. */
  animateExit?: boolean
  /** Deja el botón Cerrar inactivo y fuera del Tab: para el diálogo que sigue montado durante su salida. */
  closeInert?: boolean
  /** Se ejecuta al pulsar Cerrar, antes de que Radix cierre. */
  onCloseClick?: React.MouseEventHandler<HTMLButtonElement>
}) {
  const motion = dialogMotionClasses({ enter: animateEnter, exit: animateExit })
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        data-slot="dialog-overlay"
        className={cn("fixed inset-0 z-50 bg-overlay", motion.overlay)}
      />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          "fixed inset-x-4 top-20 z-50 mx-auto flex max-h-dialog max-w-xl flex-col border border-dotted border-border bg-background text-foreground outline-none",
          motion.content,
          className
        )}
        {...props}
      >
        {label ? (
          <span aria-hidden className="absolute inset-x-6 -top-2.5 flex">
            <span className="truncate bg-background px-2 font-mono text-xs tracking-label text-primary">[ {label} ]</span>
          </span>
        ) : null}
        {children}
        {showCloseButton ? (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            inert={closeInert}
            onClick={onCloseClick}
            className="hit-slop absolute top-2 right-2 grid size-7 place-items-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
          >
            <Cross2Icon aria-hidden />
            <span className="sr-only">Cerrar</span>
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-xl font-medium tracking-heading", className)}
      {...props}
    />
  )
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger }
