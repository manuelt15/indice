import { describe, expect, it } from "vitest"
import { ADD_CERRADO, addMotion, cerrarAdd, abrirAdd, destinoDeFoco, viaDeClick } from "@/features/library/add-state"

describe("viaDeClick", () => {
  it("un click que nace del teclado (Enter o Espacio) llega con detail 0 y es teclado", () => {
    expect(viaDeClick({ detail: 0 })).toBe("teclado")
  })

  it("un click de puntero llega con detail 1 o más y es puntero", () => {
    expect(viaDeClick({ detail: 1 })).toBe("puntero")
    expect(viaDeClick({ detail: 2 })).toBe("puntero")
  })
})

describe("destinoDeFoco", () => {
  const body = { isConnected: true, nombre: "body" }

  it("devuelve el elemento que tenía el foco si sigue en la página", () => {
    const origen = { isConnected: true, nombre: "origen" }
    expect(destinoDeFoco(origen, body)).toBe(origen)
  })

  it("devuelve body si el elemento ya no existe o no hubo ninguno", () => {
    expect(destinoDeFoco({ isConnected: false, nombre: "viejo" }, body)).toBe(body)
    expect(destinoDeFoco(null, body)).toBe(body)
  })
})

describe("estado del diálogo de añadir", () => {
  it("abierto con N o al pegar (teclado) no anima ni la entrada ni la salida", () => {
    const abierto = abrirAdd(ADD_CERRADO, "teclado", "https://ejemplo.com")
    expect(abierto.open).toBe(true)
    expect(abierto.url).toBe("https://ejemplo.com")
    expect(addMotion(abierto)).toEqual({ enter: false, exit: false })
    expect(addMotion(cerrarAdd(abierto)).exit).toBe(false)
  })

  it("abierto con el botón (puntero) anima la entrada y la salida", () => {
    const abierto = abrirAdd(ADD_CERRADO, "puntero")
    expect(addMotion(abierto)).toEqual({ enter: true, exit: true })
    expect(addMotion(cerrarAdd(abierto)).exit).toBe(true)
  })

  it("Escape cierra sin animación aunque se abriera con puntero", () => {
    const cerrado = cerrarAdd(abrirAdd(ADD_CERRADO, "puntero"), "teclado")
    expect(cerrado.open).toBe(false)
    expect(addMotion(cerrado)).toEqual({ enter: true, exit: false })
  })

  it("clic fuera o botón de cerrar (puntero) anima la salida aunque se abriera con teclado", () => {
    const cerrado = cerrarAdd(abrirAdd(ADD_CERRADO, "teclado"), "puntero")
    expect(addMotion(cerrado)).toEqual({ enter: false, exit: true })
  })

  it("cada apertura es una sesión nueva, para que el formulario se reinicie", () => {
    const primera = abrirAdd(ADD_CERRADO, "puntero")
    const cerrada = cerrarAdd(primera, "puntero")
    const segunda = abrirAdd(cerrada, "teclado", "https://otra.com")
    expect(segunda.session).toBeGreaterThan(primera.session)
    // Reabrir durante la salida también reinicia.
    expect(abrirAdd(primera, "teclado").session).toBeGreaterThan(primera.session)
    expect(segunda.url).toBe("https://otra.com")
  })

  it("cerrar un diálogo ya cerrado no cambia nada", () => {
    expect(cerrarAdd(ADD_CERRADO, "puntero")).toBe(ADD_CERRADO)
  })
})
