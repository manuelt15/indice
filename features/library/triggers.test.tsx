import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

const abrir = vi.hoisted(() => vi.fn())
vi.mock("@/features/library/library-provider", () => ({
  useLibrary: () => ({ openSearch: () => {}, openAdd: abrir, notify: () => {} }),
}))

import { AddButton } from "@/features/library/triggers"

function alPulsar(detail: number) {
  const boton = AddButton({}) as React.ReactElement<{ onClick: (e: { detail: number }) => void }>
  boton.props.onClick({ detail })
}

describe("botón Añadir enlace", () => {
  beforeEach(() => abrir.mockClear())

  it("con Enter o Espacio (detail 0) abre como teclado: sin animación", () => {
    alPulsar(0)
    expect(abrir).toHaveBeenCalledWith("teclado")
  })

  it("con puntero (detail 1) abre como puntero: con la entrada animada", () => {
    alPulsar(1)
    expect(abrir).toHaveBeenCalledWith("puntero")
  })

  it("lleva la marca data-foco-respaldo: es el destino del foco si el origen ya no existe", () => {
    const boton = AddButton({}) as React.ReactElement<Record<string, unknown>>
    expect(boton.props["data-foco-respaldo"]).toBeDefined()
  })
})
