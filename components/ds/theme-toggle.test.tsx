import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { ThemeToggle } from "@/components/ds/theme-toggle"

describe("selector de tema: área táctil", () => {
  const html = renderToStaticMarkup(<ThemeToggle />)
  const radios = html.match(/<button[^>]*role="radio"[^>]*>/g) ?? []

  it("hay tres radios", () => {
    expect(radios).toHaveLength(3)
  })

  it("cada radio lleva hit-slop y relative: la zona pulsable es de 44 px aunque se vea de 28", () => {
    for (const radio of radios) {
      const clases = (radio.match(/class="([^"]*)"/)?.[1] ?? "").split(/\s+/)
      expect(clases).toContain("hit-slop")
      expect(clases).toContain("relative")
    }
  })
})
