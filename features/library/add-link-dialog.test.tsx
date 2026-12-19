import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { beforeEach, describe, expect, it, vi } from "vitest"

type Props = Record<string, unknown> & { children?: React.ReactNode; className?: string }

// Radix monta el diálogo en un portal que no existe en el render de servidor: se sustituye por
// elementos planos que conservan className y data-slot y guardan las props que reciben,
// para poder invocar sus manejadores como lo haría Radix.
const capturado = vi.hoisted(() => ({ root: [] as Props[], content: [] as Props[], close: [] as Props[] }))

vi.mock("radix-ui", async () => {
  const React = await import("react")
  const plano = (tag: string, guarda?: Props[]) => {
    const Plano = (props: Props) => {
      guarda?.push(props)
      const { children, className } = props
      return React.createElement(tag, { className, "data-slot": props["data-slot"] }, children)
    }
    Plano.displayName = `Plano(${tag})`
    return Plano
  }
  const Root = (props: Props) => {
    capturado.root.push(props)
    return React.createElement(React.Fragment, null, props.children)
  }
  const pasa = ({ children }: { children?: React.ReactNode }) => React.createElement(React.Fragment, null, children)
  return {
    Dialog: {
      Root,
      Portal: pasa,
      Trigger: plano("button"),
      Close: plano("button", capturado.close),
      Overlay: plano("div"),
      Content: plano("div", capturado.content),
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

import { AddLinkActions, AddLinkDialog } from "@/features/library/add-link-dialog"

function clases(html: string, slot: string): string {
  const etiqueta = html.match(new RegExp(`<div[^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? ""
  return etiqueta.match(/class="([^"]*)"/)?.[1] ?? ""
}

const alCerrar = vi.fn()

function pinta(motion: { enter: boolean; exit: boolean }, open = true, restoreFocus: () => HTMLElement | null = () => null) {
  return renderToStaticMarkup(
    <AddLinkDialog
      open={open}
      session={1}
      initialUrl=""
      categories={[]}
      motion={motion}
      restoreFocus={restoreFocus}
      onOpenChange={alCerrar}
      onSaved={() => {}}
    />
  )
}

beforeEach(() => {
  capturado.root.length = 0
  capturado.content.length = 0
  capturado.close.length = 0
  alCerrar.mockClear()
})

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

  it("mientras sale, el botón Cerrar (hermano del formulario) también queda inerte", () => {
    pinta({ enter: true, exit: true }, false)
    expect(capturado.close).toHaveLength(1)
    expect(capturado.close[0].inert).toBe(true)
  })

  it("abierto, el botón Cerrar está activo", () => {
    pinta({ enter: true, exit: true }, true)
    expect(capturado.close[0].inert).toBeFalsy()
  })

  it("Cerrar activado con teclado (detail 0) cierra como teclado; con puntero (detail 1), como puntero", () => {
    pinta({ enter: true, exit: true })
    const cerrar = capturado.close[0].onClick as (e: { detail: number }) => void
    const radixCierra = capturado.root[0].onOpenChange as (open: boolean) => void

    cerrar({ detail: 0 })
    radixCierra(false)
    expect(alCerrar).toHaveBeenLastCalledWith(false, "teclado")

    cerrar({ detail: 1 })
    radixCierra(false)
    expect(alCerrar).toHaveBeenLastCalledWith(false, "puntero")
  })

  it("clic fuera (sin pasar por Cerrar ni Escape) cierra como puntero, y Escape como teclado", () => {
    pinta({ enter: true, exit: true })
    const radixCierra = capturado.root[0].onOpenChange as (open: boolean) => void
    radixCierra(false)
    expect(alCerrar).toHaveBeenLastCalledWith(false, "puntero")

    ;(capturado.content[0].onEscapeKeyDown as () => void)()
    radixCierra(false)
    expect(alCerrar).toHaveBeenLastCalledWith(false, "teclado")

    // Una vez consumido, el siguiente cierre vuelve a ser puntero.
    radixCierra(false)
    expect(alCerrar).toHaveBeenLastCalledWith(false, "puntero")
  })

  it("onCloseAutoFocus solo hace preventDefault: no enfoca nada (el foco ya se movió al cerrar)", () => {
    const destino = { focus: vi.fn() } as unknown as HTMLElement
    const restaurar = vi.fn(() => destino)
    pinta({ enter: true, exit: true }, true, restaurar)
    const evento = { preventDefault: vi.fn() }
    ;(capturado.content[0].onCloseAutoFocus as (e: typeof evento) => void)(evento)
    expect(evento.preventDefault).toHaveBeenCalled()
    expect(restaurar).not.toHaveBeenCalled()
    expect(destino.focus).not.toHaveBeenCalled()
  })
})

describe("botones del formulario de añadir", () => {
  function cancelar(onOpenChange: (open: boolean, via?: "teclado" | "puntero") => void) {
    const arbol = AddLinkActions({ pending: false, onOpenChange }) as React.ReactElement<{
      children: React.ReactElement<{ onClick: (e: { detail: number }) => void }>[]
    }>
    return arbol.props.children[0].props.onClick
  }

  it("Cancelar con teclado (detail 0) cierra como teclado", () => {
    const cerrar = vi.fn()
    cancelar(cerrar)({ detail: 0 })
    expect(cerrar).toHaveBeenCalledWith(false, "teclado")
  })

  it("Cancelar con puntero (detail 1) cierra como puntero", () => {
    const cerrar = vi.fn()
    cancelar(cerrar)({ detail: 1 })
    expect(cerrar).toHaveBeenCalledWith(false, "puntero")
  })
})
