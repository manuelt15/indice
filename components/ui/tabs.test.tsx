import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

function clase(html: string, slot: string): string[] {
  const etiqueta = html.match(new RegExp(`<[a-z]+[^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? ""
  return (etiqueta.match(/class="([^"]*)"/)?.[1] ?? "").split(/\s+/)
}

describe("movimiento de las pestañas", () => {
  const html = renderToStaticMarkup(
    <Tabs defaultValue="a">
      <TabsList>
        <TabsTrigger value="a">A</TabsTrigger>
        <TabsTrigger value="b">B</TabsTrigger>
      </TabsList>
    </Tabs>
  )
  const trigger = clase(html, "tabs-trigger")
  const lista = clase(html, "tabs-list")

  it("el hover con puntero conserva la transición de color de 150 ms", () => {
    expect(trigger).toContain("transition-colors")
    expect(trigger).toContain("duration-150")
    expect(trigger).toContain("hover:text-foreground")
  })

  it("con teclado la transición se desactiva: en el trigger con foco visible", () => {
    expect(trigger).toContain("focus-visible:transition-none")
  })

  it("y también en el que deja de estar activo, que ya no tiene el foco", () => {
    expect(lista).toContain("group/tabs-list")
    expect(trigger).toContain("group-has-[:focus-visible]/tabs-list:transition-none")
  })
})
