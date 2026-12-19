import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { buttonVariants } from "@/components/ui/button"

const variantes = ["default", "outline", "ghost", "destructive", "link"] as const
const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8")

describe("movimiento del botón", () => {
  it("transition-press transiciona exactamente scale, background-color, border-color y color", () => {
    expect(css).toContain("--transition-property-press: scale, background-color, border-color, color;")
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
