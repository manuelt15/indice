import { createElement } from "react"
import { NextRequest } from "next/server"
import { proxy } from "@/proxy"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { buildPolicy, STYLE_ATTR_STRINGS } from "@/lib/csp"

/** Hashes calculados a mano con openssl sobre la cadena exacta del atributo style. */
const HASHES_ESPERADOS = [
  "sha256-MtxTLcyxVEJFNLEIqbVTaqR4WWr0+lYSZ78AzGmNsuA=", // outline:none
  "sha256-PhrR5O1xWiklTp5YfH8xWeig83Y/rhbrdb5whLn1pSg=", // animation-duration:0s
  "sha256-2cnE1GtP/E924RqY1dke4GjgMTwo242VoJSnZn4Jdcw=", // input oculto del Checkbox
]

function directiva(policy: string, nombre: string): string | undefined {
  return policy.split("; ").find((d) => d === nombre || d.startsWith(`${nombre} `))
}

describe("CSP de producción: estilos en línea", () => {
  const policy = buildPolicy({ nonce: "NONCE", isDev: false })

  it("style-src-attr lleva 'unsafe-hashes' y el sha256 de cada cadena exacta", () => {
    const attr = directiva(policy, "style-src-attr") ?? ""
    expect(attr).toContain("'unsafe-hashes'")
    for (const hash of HASHES_ESPERADOS) expect(attr).toContain(`'${hash}'`)
  })

  it("ningún style-* de producción contiene 'unsafe-inline'", () => {
    const estilos = policy.split("; ").filter((d) => d.startsWith("style-src"))
    expect(estilos.length).toBeGreaterThanOrEqual(2)
    for (const d of estilos) expect(d).not.toContain("'unsafe-inline'")
  })

  it("style-src sigue siendo 'self' + nonce, sin aflojar", () => {
    expect(directiva(policy, "style-src")).toBe("style-src 'self' 'nonce-NONCE'")
  })

  it("en desarrollo no hay style-src-attr (taparía el 'unsafe-inline' de style-src)", () => {
    const dev = buildPolicy({ nonce: "NONCE", isDev: true })
    expect(directiva(dev, "style-src-attr")).toBeUndefined()
    expect(directiva(dev, "style-src")).toContain("'unsafe-inline'")
  })
})

describe("cadenas de style que Radix pinta en el HTML", () => {
  it("la lista cubre cada style= del servidor de Tabs y TabsContent", () => {
    const html = renderToStaticMarkup(
      createElement(
        Tabs,
        { defaultValue: "a" },
        createElement(TabsList, null, createElement(TabsTrigger, { value: "a" }, "A")),
        createElement(TabsContent, { value: "a" }, "x")
      )
    )
    const estilos = [...html.matchAll(/ style="([^"]*)"/g)].map((m) => m[1])
    expect(estilos.length).toBeGreaterThan(0)
    for (const e of estilos) expect(STYLE_ATTR_STRINGS).toContain(e)
  })

  it("la lista cubre el style= del Checkbox si el servidor lo pinta", () => {
    const html = renderToStaticMarkup(createElement(Checkbox, { id: "c" }))
    const estilos = [...html.matchAll(/ style="([^"]*)"/g)].map((m) => m[1])
    for (const e of estilos) expect(STYLE_ATTR_STRINGS).toContain(e)
  })
})

describe("proxy: política de producción", () => {
  it("la cabecera CSP de producción lleva style-src-attr con hashes y sin unsafe-inline en estilos", () => {
    const res = proxy(new NextRequest("http://127.0.0.1:3005/kit"))
    const policy = res.headers.get("Content-Security-Policy") ?? ""
    const estilos = policy.split("; ").filter((d) => d.startsWith("style-src"))
    const attr = estilos.find((d) => d.startsWith("style-src-attr ")) ?? ""
    expect(attr).toContain("'unsafe-hashes'")
    expect(attr).toContain("'sha256-MtxTLcyxVEJFNLEIqbVTaqR4WWr0+lYSZ78AzGmNsuA='")
    expect(attr).toContain("'sha256-PhrR5O1xWiklTp5YfH8xWeig83Y/rhbrdb5whLn1pSg='")
    expect(attr).toContain("'sha256-2cnE1GtP/E924RqY1dke4GjgMTwo242VoJSnZn4Jdcw='")
    expect(estilos.length).toBeGreaterThanOrEqual(2)
    for (const d of estilos) expect(d).not.toContain("'unsafe-inline'")
  })
})
