import { describe, expect, it } from "vitest"
import { dialogMotionClasses } from "@/lib/dialog-motion"

const ANIMACION = /animate-|fade-|slide-|zoom-/

describe("movimiento de los diálogos", () => {
  it("por defecto entra con fundido y desplazamiento y sale con fundido", () => {
    const { content, overlay } = dialogMotionClasses({ enter: true, exit: true })
    expect(content).toContain("data-[state=open]:animate-in")
    expect(content).toContain("data-[state=open]:slide-in-from-top-2")
    expect(content).toContain("data-[state=closed]:animate-out")
    expect(content).toContain("data-[state=closed]:fade-out-0")
    expect(overlay).toContain("data-[state=open]:animate-in")
    expect(overlay).toContain("data-[state=closed]:animate-out")
  })

  it("sin animación no deja ninguna clase de movimiento, ni en el contenido ni en el overlay", () => {
    const { content, overlay } = dialogMotionClasses({ enter: false, exit: false })
    expect(content).not.toMatch(ANIMACION)
    expect(overlay).not.toMatch(ANIMACION)
  })

  it("solo entrada: no hay clases de salida", () => {
    const { content, overlay } = dialogMotionClasses({ enter: true, exit: false })
    expect(content).toContain("data-[state=open]:animate-in")
    expect(content).not.toContain("animate-out")
    expect(overlay).not.toContain("animate-out")
  })

  it("solo salida: fundido sin desplazamiento y sin entrada", () => {
    const { content, overlay } = dialogMotionClasses({ enter: false, exit: true })
    expect(content).toContain("data-[state=closed]:animate-out")
    expect(content).toContain("data-[state=closed]:fade-out-0")
    expect(content).not.toContain("animate-in")
    expect(content).not.toContain("slide-")
    expect(overlay).toContain("data-[state=closed]:animate-out")
    expect(overlay).not.toContain("animate-in")
  })
})
