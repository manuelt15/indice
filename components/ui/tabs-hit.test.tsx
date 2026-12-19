import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

describe("pestañas: área táctil", () => {
  it("cada pestaña lleva hit-slop y relative", () => {
    const html = renderToStaticMarkup(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
        </TabsList>
      </Tabs>
    )
    const etiqueta = html.match(/<[a-z]+[^>]*data-slot="tabs-trigger"[^>]*>/)?.[0] ?? ""
    const clases = (etiqueta.match(/class="([^"]*)"/)?.[1] ?? "").split(/\s+/)
    expect(clases).toContain("hit-slop")
    expect(clases).toContain("relative")
  })
})
