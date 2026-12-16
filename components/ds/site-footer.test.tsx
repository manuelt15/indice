import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { SiteFooter } from "@/components/ds/site-footer"

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}))

describe("saludo del pie", () => {
  it("con sesión y ciudad saluda con «Nombre, desde Ciudad, País»", () => {
    const html = renderToStaticMarkup(<SiteFooter person={{ name: "Manuel", city: "Valencia", cityCountry: "ES" }} />)
    expect(html).toContain("Manuel, desde Valencia, España")
  })

  it("con sesión y sin ciudad saluda solo con el nombre, sin «desde»", () => {
    const html = renderToStaticMarkup(<SiteFooter person={{ name: "Manuel" }} />)
    expect(html).toContain("Manuel")
    expect(html).not.toContain("desde")
  })

  it("sin sesión muestra Madrid", () => {
    const html = renderToStaticMarkup(<SiteFooter />)
    expect(html).toContain("Hecho en Madrid")
  })
})
