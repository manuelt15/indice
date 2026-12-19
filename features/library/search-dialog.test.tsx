import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

// Radix monta el diálogo en un portal que no existe en el render de servidor:
// se sustituye por elementos planos que conservan className y data-slot.
vi.mock("radix-ui", async () => {
  const React = await import("react")
  const plano = (tag: string) => {
    const Plano = ({ children, className, ...rest }: { children?: React.ReactNode; className?: string } & Record<string, unknown>) =>
      React.createElement(tag, { className, "data-slot": rest["data-slot"] }, children)
    Plano.displayName = `Plano(${tag})`
    return Plano
  }
  const pasa = ({ children }: { children?: React.ReactNode }) => React.createElement(React.Fragment, null, children)
  return {
    Dialog: {
      Root: pasa,
      Portal: pasa,
      Trigger: plano("button"),
      Close: plano("button"),
      Overlay: plano("div"),
      Content: plano("div"),
      Title: plano("h2"),
      Description: plano("p"),
    },
  }
})

import { DialogContent } from "@/components/ui/dialog"
import { SearchDialog } from "@/features/library/search-dialog"

const ANIMACION = /animate-|fade-|slide-|zoom-/

function clases(html: string, slot: string): string {
  const etiqueta = html.match(new RegExp(`<div[^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? ""
  return etiqueta.match(/class="([^"]*)"/)?.[1] ?? ""
}

describe("diálogo de búsqueda", () => {
  const html = renderToStaticMarkup(
    <SearchDialog open onOpenChange={() => {}} links={[]} categories={[]} onAddUrl={() => {}} />
  )

  it("su contenido y su overlay no llevan clases de animación", () => {
    const contenido = clases(html, "dialog-content")
    const overlay = clases(html, "dialog-overlay")
    expect(contenido).not.toBe("")
    expect(overlay).not.toBe("")
    expect(contenido).not.toMatch(ANIMACION)
    expect(overlay).not.toMatch(ANIMACION)
  })

  it("el diálogo por defecto sí anima", () => {
    const otro = renderToStaticMarkup(
      <DialogContent aria-describedby={undefined}>
        <p>hola</p>
      </DialogContent>
    )
    expect(clases(otro, "dialog-content")).toContain("animate-in")
    expect(clases(otro, "dialog-content")).toContain("animate-out")
    expect(clases(otro, "dialog-overlay")).toContain("animate-in")
  })
})
