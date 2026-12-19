import { describe, expect, it } from "vitest"
import { ADD_CERRADO, addMotion, cerrarAdd, abrirAdd, debeRestaurarFoco, destinoDeFoco, viaDeClick } from "@/features/library/add-state"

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
  type El = { isConnected: boolean; disabled?: boolean; nombre: string }
  const body: El = { isConnected: true, nombre: "body" }
  const respaldo: El = { isConnected: true, nombre: "respaldo" }

  it("elige el origen si sigue conectado y no está disabled", () => {
    const origen: El = { isConnected: true, nombre: "origen" }
    expect(destinoDeFoco(origen, respaldo, body)).toBe(origen)
  })

  it("si el origen ya no está conectado, elige el respaldo marcado", () => {
    expect(destinoDeFoco({ isConnected: false, nombre: "viejo" }, respaldo, body)).toBe(respaldo)
    expect(destinoDeFoco(null, respaldo, body)).toBe(respaldo)
  })

  it("un origen disabled no se elige", () => {
    expect(destinoDeFoco({ isConnected: true, disabled: true, nombre: "off" }, respaldo, body)).toBe(respaldo)
  })

  it("el cuerpo de la página nunca vale como origen (N sin nada enfocado): gana el respaldo", () => {
    expect(destinoDeFoco(body, respaldo, body)).toBe(respaldo)
  })

  it("un respaldo desconectado o disabled tampoco: queda body como último recurso", () => {
    expect(destinoDeFoco(null, { isConnected: false, nombre: "r" }, body)).toBe(body)
    expect(destinoDeFoco(null, { isConnected: true, disabled: true, nombre: "r" }, body)).toBe(body)
    expect(destinoDeFoco(null, null, body)).toBe(body)
  })
})

describe("debeRestaurarFoco", () => {
  it("solo es true en la transición de abierto a cerrado", () => {
    expect(debeRestaurarFoco(true, false)).toBe(true)
    expect(debeRestaurarFoco(false, false)).toBe(false)
    expect(debeRestaurarFoco(false, true)).toBe(false)
    expect(debeRestaurarFoco(true, true)).toBe(false)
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
