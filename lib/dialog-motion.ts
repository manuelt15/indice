/**
 * Clases de movimiento de los diálogos, separadas para poder decidir entrada y salida por
 * su cuenta. Sin entrada ni salida no queda ninguna clase de animación: Radix desmonta
 * al instante porque no detecta animación que esperar.
 * Valores del sistema: 150 ms, ease-out-quint (la curva se pone en el contenido).
 */
export type DialogMotion = { enter: boolean; exit: boolean }

const OVERLAY_ENTER = "data-[state=open]:animate-in data-[state=open]:fade-in-0"
const OVERLAY_EXIT = "data-[state=closed]:animate-out data-[state=closed]:fade-out-0"
const CONTENT_ENTER = `${OVERLAY_ENTER} data-[state=open]:slide-in-from-top-2`
const CONTENT_EXIT = OVERLAY_EXIT

function unir(...partes: Array<string | false>): string {
  return partes.filter(Boolean).join(" ")
}

export function dialogMotionClasses({ enter, exit }: DialogMotion): { overlay: string; content: string } {
  const animado = enter || exit
  return {
    overlay: unir(animado && "duration-150", enter && OVERLAY_ENTER, exit && OVERLAY_EXIT),
    content: unir(animado && "duration-150 ease-out-quint", enter && CONTENT_ENTER, exit && CONTENT_EXIT),
  }
}
