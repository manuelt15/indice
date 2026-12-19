import type * as React from "react"
import { readFileSync } from "node:fs"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { toastTree, type ToastMessage } from "@/components/ds/toast"

const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8")
/** Cuerpo de `@theme inline { ... }`: solo ahí Tailwind 4 genera la utilidad `transition-aviso`. */
const tema = css.match(/@theme inline\s*\{([^}]*)\}/)?.[1] ?? ""
const a: ToastMessage = { id: 1, text: "Primer aviso", tone: "done" }
const b: ToastMessage = { id: 2, text: "Segundo aviso", tone: "error" }
const nada = () => {}

function caja(shown: ToastMessage | null, closing = false) {
  const region = toastTree(shown, closing, nada) as React.ReactElement<{ children: React.ReactElement | null }>
  return { region, p: region.props.children as React.ReactElement<{ className: string; "data-state": string }> | null }
}

describe("aviso interrumpible", () => {
  it("dos avisos seguidos no cambian la identidad de la caja: no lleva key por aviso", () => {
    const primera = caja(a).p
    const segunda = caja(b).p
    expect(primera).not.toBeNull()
    expect(segunda).not.toBeNull()
    expect(primera!.key).toBeNull()
    expect(segunda!.key).toBeNull()
    expect(primera!.type).toBe(segunda!.type)
  })

  it("la región viva está siempre montada, también sin aviso", () => {
    const { region, p } = caja(null)
    expect(p).toBeNull()
    const html = renderToStaticMarkup(region)
    expect(html).toContain('role="status"')
    expect(html).toContain('aria-live="polite"')
  })

  it("el texto sí se vuelve a montar por aviso, para que el lector lo anuncie aunque se repita", () => {
    const html = renderToStaticMarkup(toastTree(a, false, nada))
    expect(html).toContain("Primer aviso")
    expect(html).toContain("[ hecho ]")
    expect(renderToStaticMarkup(toastTree(b, false, nada))).toContain("[ error ]")
  })

  it("se mueve con transiciones CSS interrumpibles, no con keyframes", () => {
    const clases = caja(a).p!.props.className
    expect(clases).not.toMatch(/animate-(in|out)/)
    expect(clases).toContain("transition-aviso")
    expect(tema).not.toBe("")
    expect(tema).toContain("--transition-property-aviso: opacity, translate, scale;")
    expect(clases).toContain("ease-out-quint")
  })

  it("entrada: opacidad 0 a 1, -12px a 0 y escala .95 a 1 en 250 ms", () => {
    const clases = caja(a).p!.props.className
    expect(clases).toContain("starting:opacity-0")
    expect(clases).toContain("starting:-translate-y-3")
    expect(clases).toContain("starting:scale-95")
    expect(clases).toContain("data-[state=open]:opacity-100")
    expect(clases).toContain("data-[state=open]:translate-y-0")
    expect(clases).toContain("data-[state=open]:duration-250")
  })

  it("salida: opacidad a 0 y -8px en 150 ms, sin escala", () => {
    const { p } = caja(a, true)
    expect(p!.props["data-state"]).toBe("closed")
    expect(p!.props.className).toContain("data-[state=closed]:opacity-0")
    expect(p!.props.className).toContain("data-[state=closed]:-translate-y-2")
    expect(p!.props.className).toContain("data-[state=closed]:duration-150")
    expect(p!.props.className).not.toContain("data-[state=closed]:scale")
  })

  it("abierto marca data-state=open", () => {
    expect(caja(a).p!.props["data-state"]).toBe("open")
  })
})
