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
