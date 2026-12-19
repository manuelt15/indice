import * as React from "react"
import { describe, expect, it } from "vitest"
import { DialogContent } from "@/components/ui/dialog"

type Nodo = React.ReactElement<{ children?: React.ReactNode } & Record<string, unknown>>

/** Recorre el árbol de elementos sin renderizar (el Portal de Radix no pinta en servidor). */
function buscar(nodo: React.ReactNode, slot: string): Nodo | null {
  if (!React.isValidElement(nodo)) return null
  const elemento = nodo as Nodo
  if (elemento.props["data-slot"] === slot) return elemento
  for (const hijo of React.Children.toArray(elemento.props.children)) {
    const encontrado = buscar(hijo, slot)
    if (encontrado) return encontrado
  }
  return null
}

describe("diálogo: botón Cerrar", () => {
  it("lleva hit-slop: la zona pulsable es de 44 px aunque se vea de 28", () => {
    const arbol = DialogContent({ children: null })
    const cerrar = buscar(arbol, "dialog-close")
    expect(cerrar).not.toBeNull()
    const clases = String(cerrar?.props.className).split(/\s+/)
    expect(clases).toContain("hit-slop")
    expect(clases).toContain("absolute")
  })
})
