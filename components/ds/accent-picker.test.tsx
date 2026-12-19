import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { AccentPicker } from "@/components/ds/accent-picker"

const NOMBRES = ["Naranja", "Azul", "Violeta", "Magenta", "Verde", "Cian"]

describe("selector de acento", () => {
  const html = renderToStaticMarkup(<AccentPicker />)

  it("es un radiogroup con seis radios etiquetados en español", () => {
    expect(html).toContain('role="radiogroup"')
    expect(html).toContain('aria-label="Color de acento"')
    expect((html.match(/role="radio"/g) ?? []).length).toBe(6)
    for (const nombre of NOMBRES) expect(html).toContain(`aria-label="${nombre}"`)
  })

  it("una sola parada de Tab: tabindex 0 en Naranja y -1 en los otros cinco", () => {
    expect((html.match(/tabindex="0"/g) ?? []).length).toBe(1)
    expect((html.match(/tabindex="-1"/g) ?? []).length).toBe(5)
    expect(html).toMatch(/<button[^>]*aria-label="Naranja"[^>]*tabindex="0"|<button[^>]*tabindex="0"[^>]*aria-label="Naranja"/)
  })

  it("en el render de servidor solo el naranja está marcado", () => {
    expect((html.match(/aria-checked="true"/g) ?? []).length).toBe(1)
    expect(html).toMatch(/aria-checked="true"[^>]*aria-label="Naranja"|aria-label="Naranja"[^>]*aria-checked="true"/)
  })
})
