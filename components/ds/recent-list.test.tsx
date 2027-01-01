import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { RecentList } from "@/components/ds/recent-list"

const items = [
  { id: "1", name: "Mobbin", href: "https://mobbin.com", category: "Diseño", when: "hoy" },
  { id: "2", name: "Temporal", href: "https://temporal.com", category: "", when: "ayer" },
]

describe("recientes: la fila entera es el enlace", () => {
  const html = renderToStaticMarkup(<RecentList items={items} />)
  const enlaces = [...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g)]

  it("hay un solo enlace por fila y lleva a su página", () => {
    expect(enlaces.map((e) => e[1])).toEqual(items.map((i) => i.href))
  })

  it("el nombre, la categoría y la fecha van dentro del enlace", () => {
    enlaces.forEach((enlace, i) => {
      expect(enlace[2]).toContain(items[i].name)
      expect(enlace[2]).toContain(items[i].category)
      expect(enlace[2]).toContain(items[i].when)
    })
  })

  it("no queda nada de la fila fuera del enlace", () => {
    const filas = [...html.matchAll(/<li[^>]*>(.*?)<\/li>/g)].map((m) => m[1].replace(/<a .*<\/a>/, ""))
    expect(filas).toEqual(["", ""])
  })
})
