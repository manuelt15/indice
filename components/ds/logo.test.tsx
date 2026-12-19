import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { Logo } from "@/components/ds/logo"

const FINO = "[@media(hover:hover)_and_(pointer:fine)]:group-hover:-rotate-30"

describe("giro del logo", () => {
  const html = renderToStaticMarkup(<Logo />)
  const globo = (html.match(/<svg[^>]*data-slot="globe"[^>]*>/)?.[0] ?? "").match(/class="([^"]*)"/)?.[1] ?? ""
  const tokens = globo.split(/\s+/)

  it("solo gira con puntero fino: el giro va dentro de (hover: hover) y (pointer: fine)", () => {
    expect(tokens).toContain(FINO)
    expect(tokens).not.toContain("group-hover:-rotate-30")
  })

  it("el giro se mantiene exacto: -30 grados, 500 ms, ease-out-quint", () => {
    expect(tokens).toContain("transition-transform")
    expect(tokens).toContain("duration-500")
    expect(tokens).toContain("ease-out-quint")
  })

  it("el enlace lleva hit-slop y relative: zona pulsable de 44 px sin cambiar el tamaño visual", () => {
    const enlace = html.match(/<a [^>]*>/)?.[0] ?? ""
    const clases = (enlace.match(/class="([^"]*)"/)?.[1] ?? "").split(/\s+/)
    expect(clases).toContain("hit-slop")
    expect(clases).toContain("relative")
  })
})
