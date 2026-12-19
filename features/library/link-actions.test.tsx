import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }))
vi.mock("@/features/library/library-provider", () => ({ useLibrary: () => ({ notify: () => {} }) }))
vi.mock("@/features/library/actions", () => ({ deleteLinkAction: vi.fn(), setPinnedAction: vi.fn() }))

import { ConfirmDelete, LinkActions } from "@/features/library/link-actions"

function clasesDeBotones(html: string): string[][] {
  return (html.match(/<button[^>]*>/g) ?? []).map((b) => (b.match(/class="([^"]*)"/)?.[1] ?? "").split(/\s+/))
}

describe("acciones de fila: sin área táctil ampliada que pise al vecino", () => {
  it("Fijar y Borrar (filas apiladas, sin hueco): ninguna clase hit-slop", () => {
    const botones = clasesDeBotones(renderToStaticMarkup(<LinkActions id="1" name="x" pinned={false} />))
    expect(botones).toHaveLength(2)
    for (const clases of botones) expect(clases.filter((c) => c.startsWith("hit-slop"))).toEqual([])
  })

  it("la confirmación Borrar/No (gap-1, 28 px): ninguna clase hit-slop", () => {
    const botones = clasesDeBotones(renderToStaticMarkup(<ConfirmDelete pending={false} onDelete={() => {}} onCancel={() => {}} />))
    expect(botones).toHaveLength(2)
    for (const clases of botones) expect(clases.filter((c) => c.startsWith("hit-slop"))).toEqual([])
  })
})
