import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { buttonVariants } from "@/components/ui/button"

const variantes = ["default", "outline", "ghost", "destructive", "link"] as const
const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8")
/** Cuerpo de `@theme inline { ... }`: solo ahí Tailwind 4 genera la utilidad `transition-press`. */
const tema = css.match(/@theme inline\s*\{([^}]*)\}/)?.[1] ?? ""

describe("área táctil del botón", () => {
  for (const size of ["default", "sm", "icon"] as const) {
    it(`${size}: lleva hit-slop (zona de 44 px) y es relative para anclarla`, () => {
      const tokens = buttonVariants({ size }).split(/\s+/)
      expect(tokens).toContain("hit-slop")
      expect(tokens).toContain("relative")
    })
  }

  it("hit-slop está definida en globals.css con un mínimo de 44 px (2.75rem)", () => {
    const definicion = css.match(/@utility hit-slop\s*\{([\s\S]*?)\n\}/)?.[1] ?? ""
    expect(definicion).toContain("2.75rem")
  })
})

describe("variantes de área táctil que no roban clics al vecino", () => {
  const tokens = (slop: "both" | "y" | "none" | "gap-1.5" | "gap-2" | "gap-2.5") =>
    buttonVariants({ size: "icon", slop }).split(/\s+/)

  it("por defecto amplía en los dos ejes", () => {
    expect(tokens("both")).toContain("hit-slop")
  })

  it("none: ninguna clase de área táctil (filas apiladas sin hueco)", () => {
    expect(tokens("none").filter((t) => t.startsWith("hit-slop"))).toEqual([])
  })

  it("y: solo amplía en vertical, nunca hit-slop completo", () => {
    expect(tokens("y")).toContain("hit-slop-y")
    expect(tokens("y")).not.toContain("hit-slop")
  })

  for (const gap of ["1.5", "2", "2.5"] as const) {
    it(`gap-${gap}: la zona crece como mucho la mitad del hueco por lado`, () => {
      expect(tokens(`gap-${gap}`)).toContain(`hit-slop-gap-${gap}`)
      expect(tokens(`gap-${gap}`)).not.toContain("hit-slop")
    })
  }

  it("globals.css define hit-slop-y (solo alto) y hit-slop-gap-* (hueco/2 por lado)", () => {
    const y = css.match(/@utility hit-slop-y\s*\{([\s\S]*?)\n\}/)?.[1] ?? ""
    expect(y).toContain("height: max(100%, 2.75rem)")
    expect(y).toContain("width: 100%")
    const gap = css.match(/@utility hit-slop-gap-\*\s*\{([\s\S]*?)\n\}/)?.[1] ?? ""
    expect(gap).toContain("--value(number)")
    expect(gap).toContain("2.75rem")
  })
})

describe("movimiento del botón", () => {
  it("transition-press transiciona exactamente scale, background-color, border-color y color, dentro de @theme inline", () => {
    expect(tema).not.toBe("")
    expect(tema).toContain("--transition-property-press: scale, background-color, border-color, color;")
  })

  for (const variant of variantes) {
    const tokens = buttonVariants({ variant }).split(/\s+/)

    it(`${variant}: sin transition genérico ni transition-all, solo las propiedades que cambian`, () => {
      expect(tokens).not.toContain("transition")
      expect(tokens).not.toContain("transition-all")
      expect(tokens).toContain("transition-press")
      expect(tokens).toContain("duration-150")
      expect(tokens).toContain("ease-out-quint")
    })

    it(`${variant}: la pulsación escala solo con puntero, nunca al activar con teclado`, () => {
      expect(tokens).toContain("active:not-focus-visible:scale-97")
      expect(tokens).not.toContain("active:scale-97")
    })
  }
})
