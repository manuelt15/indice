/**
 * Estado del diálogo de añadir enlace y cómo se mueve según el origen del gesto.
 * Teclado (N, pegar, Escape): instantáneo. Puntero (botón, clic fuera, botón de cerrar): anima.
 * Entrada y salida se deciden por separado: se puede abrir con teclado y cerrar con puntero.
 */
export type InputVia = "teclado" | "puntero"

export type AddState = {
  open: boolean
  url: string
  /** Sube en cada apertura: reinicia el formulario aunque el diálogo siguiera montado en su salida. */
  session: number
  openVia: InputVia
  closeVia: InputVia
}

export const ADD_CERRADO: AddState = { open: false, url: "", session: 0, openVia: "teclado", closeVia: "teclado" }

export function abrirAdd(prev: AddState, via: InputVia, url = ""): AddState {
  return { open: true, url, session: prev.session + 1, openVia: via, closeVia: via }
}

/** Sin `via` (guardar) hereda el origen de la apertura. */
export function cerrarAdd(prev: AddState, via?: InputVia): AddState {
  if (!prev.open) return prev
  return { ...prev, open: false, closeVia: via ?? prev.openVia }
}

export function addMotion(state: AddState): { enter: boolean; exit: boolean } {
  return { enter: state.openVia === "puntero", exit: state.closeVia === "puntero" }
}

/** Un click que nace del teclado (Enter, Espacio) llega con `detail === 0`; el de puntero, con 1 o más. */
export function viaDeClick(event: { detail: number }): InputVia {
  return event.detail === 0 ? "teclado" : "puntero"
}

/** Un elemento al que se puede mandar el foco: sigue en la página y no está `disabled`. */
type Enfocable = { isConnected: boolean; disabled?: boolean }

/**
 * A dónde va el foco al cerrar, por orden: el elemento que lo tenía al abrir, el respaldo marcado
 * (el botón «Añadir enlace») y, como último recurso, `cuerpo`. Un candidato que ya no está conectado
 * o está `disabled` no se elige, ni tampoco `cuerpo` como origen (N sin nada enfocado): no es un destino útil.
 */
export function destinoDeFoco<T extends Enfocable>(origen: T | null, respaldo: T | null, cuerpo: T): T {
  for (const candidato of [origen === cuerpo ? null : origen, respaldo]) {
    if (candidato && candidato.isConnected && !candidato.disabled) return candidato
  }
  return cuerpo
}

/**
 * El foco se mueve justo después del commit que cierra el diálogo, no en `onCloseAutoFocus`
 * (que Radix dispara al desmontar, tras la salida) ni dentro del propio `onOpenChange(false)`
 * (la trampa de foco sigue activa y lo devolvería al diálogo).
 */
export function debeRestaurarFoco(abiertoAntes: boolean, abiertoAhora: boolean): boolean {
  return abiertoAntes && !abiertoAhora
}
