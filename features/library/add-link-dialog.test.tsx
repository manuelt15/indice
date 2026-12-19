import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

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
    Checkbox: { Root: plano("button"), Indicator: plano("span") },
    Label: { Root: plano("label") },
  }
})
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }))
vi.mock("@/features/library/actions", () => ({
  addLinkAction: async () => ({ ok: true }),
  previewLinkAction: async () => ({ ok: false }),
}))

import { AddLinkDialog } from "@/features/library/add-link-dialog"

function clases(html: string, slot: string): string {
  const etiqueta = html.match(new RegExp(`<div[^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? ""
  return etiqueta.match(/class="([^"]*)"/)?.[1] ?? ""
}

function pinta(motion: { enter: boolean; exit: boolean }, open = true) {
  return renderToStaticMarkup(
    <AddLinkDialog
      open={open}
      session={1}
      initialUrl=""
      categories={[]}
      motion={motion}
      onOpenChange={() => {}}
      onSaved={() => {}}
    />
  )
}

describe("diálogo de añadir enlace", () => {
  it("abierto y cerrado con teclado no lleva clases de animación", () => {
    const html = pinta({ enter: false, exit: false })
    expect(clases(html, "dialog-content")).not.toBe("")
    expect(clases(html, "dialog-content")).not.toMatch(/animate-|fade-|slide-/)
    expect(clases(html, "dialog-overlay")).not.toMatch(/animate-|fade-|slide-/)
  })

  it("con puntero conserva la entrada con desplazamiento y la salida con fundido", () => {
    const contenido = clases(pinta({ enter: true, exit: true }), "dialog-content")
    expect(contenido).toContain("data-[state=open]:slide-in-from-top-2")
    expect(contenido).toContain("data-[state=closed]:fade-out-0")
  })

  it("la salida con puntero no desplaza", () => {
    const contenido = clases(pinta({ enter: false, exit: true }), "dialog-content")
    expect(contenido).toContain("data-[state=closed]:animate-out")
    expect(contenido).not.toContain("slide-")
  })

  it("mientras sale (open=false) el formulario queda inerte: sin foco ni controles activos", () => {
    expect(pinta({ enter: true, exit: true }, false)).toMatch(/<form[^>]*\sinert=""/)
    expect(pinta({ enter: true, exit: true }, true)).not.toMatch(/<form[^>]*\sinert/)
  })
})
