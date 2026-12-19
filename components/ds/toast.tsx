"use client"

import * as React from "react"
import { cn } from "cn"

export type ToastMessage = { id: number; text: string; tone: "done" | "error" }

/**
 * Árbol del aviso, sin estado: la región viva y, dentro, la caja. La caja NO lleva `key` por aviso:
 * un aviso que sustituye a otro cambia el contenido y la transición CSS sigue desde donde está
 * (interrumpible). Solo el texto se vuelve a montar, para que el lector de pantalla anuncie
 * cada aviso aunque repita el anterior.
 *
 * Entrada (al montar, con @starting-style): opacidad 0 a 1, -12px a 0, escala .95 a 1, 250 ms.
 * Salida: opacidad 1 a 0 y 0 a -8px, 150 ms. Siempre ease-out-quint.
 */
export function toastTree(shown: ToastMessage | null, closing: boolean, onClosed: () => void, className?: string) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("pointer-events-none fixed inset-x-4 top-20 z-50 mx-auto flex max-w-sm justify-center", className)}
    >
      {shown ? (
        <p
          data-slot="toast"
          data-state={closing ? "closed" : "open"}
          onTransitionEnd={(event) => {
            if (closing && event.target === event.currentTarget && event.propertyName === "opacity") onClosed()
          }}
          className="flex w-full flex-col gap-1 bg-foreground px-5 py-3.5 text-sm text-background transition-[opacity,translate,scale] ease-out-quint starting:-translate-y-3 starting:scale-95 starting:opacity-0 data-[state=closed]:-translate-y-2 data-[state=closed]:opacity-0 data-[state=closed]:duration-150 data-[state=open]:translate-y-0 data-[state=open]:scale-100 data-[state=open]:opacity-100 data-[state=open]:duration-250"
        >
          <span key={shown.id} className="contents">
            <span aria-hidden className="font-mono text-xs tracking-label text-primary-soft">
              [ {shown.tone === "error" ? "error" : "hecho"} ]
            </span>
            {shown.text}
          </span>
        </p>
      ) : null}
    </div>
  )
}

/**
 * Aviso breve arriba, bajo la cabecera, en colores invertidos para destacar sin sombra: [ hecho ] o [ error ].
 * Conserva el último aviso mientras dura la transición de salida y se desmonta al acabarla.
 * La región viva está siempre montada para que los lectores de pantalla anuncien cada aviso.
 */
function Toast({ message, className }: { message: ToastMessage | null; className?: string }) {
  const [shown, setShown] = React.useState(message)
  if (message && message !== shown) setShown(message)
  const closing = !message && shown !== null

  return toastTree(shown, closing, () => setShown(null), className)
}

export { Toast }
