"use client"

import * as React from "react"
import { cn } from "cn"
import { ACCENT_STORAGE_KEY, isAccent, nextAccent, type Accent } from "@/lib/theme"

const OPTIONS: { accent: Accent; label: string; swatch: string }[] = [
  { accent: "naranja", label: "Naranja", swatch: "bg-swatch-naranja" },
  { accent: "azul", label: "Azul", swatch: "bg-swatch-azul" },
  { accent: "violeta", label: "Violeta", swatch: "bg-swatch-violeta" },
  { accent: "magenta", label: "Magenta", swatch: "bg-swatch-magenta" },
  { accent: "verde", label: "Verde", swatch: "bg-swatch-verde" },
  { accent: "cian", label: "Cian", swatch: "bg-swatch-cian" },
]

const ACCENT_EVENT = "indice-accent-change"

function readStoredAccent(): Accent {
  try {
    const stored = localStorage.getItem(ACCENT_STORAGE_KEY)
    return isAccent(stored) ? stored : "naranja"
  } catch {
    return "naranja"
  }
}

function applyAccent(accent: Accent) {
  const root = document.documentElement
  // El naranja es el diseño base: sin atributo, el CSS no depende de él.
  if (accent === "naranja") root.removeAttribute("data-accent")
  else root.setAttribute("data-accent", accent)
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange)
  window.addEventListener(ACCENT_EVENT, onChange)
  return () => {
    window.removeEventListener("storage", onChange)
    window.removeEventListener(ACCENT_EVENT, onChange)
  }
}

/** Selector del color de acento. Se recuerda en este navegador. */
function AccentPicker({ className }: { className?: string }) {
  const current = React.useSyncExternalStore(subscribe, readStoredAccent, () => "naranja" as Accent)
  const refs = React.useRef<Partial<Record<Accent, HTMLButtonElement | null>>>({})

  // Otra pestaña puede haber cambiado el acento: se sincroniza el atributo con lo guardado.
  React.useEffect(() => {
    applyAccent(current)
  }, [current])

  function choose(next: Accent) {
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, next)
    } catch {
      // Sin almacenamiento disponible: el acento se aplica solo en esta visita.
    }
    applyAccent(next)
    window.dispatchEvent(new Event(ACCENT_EVENT))
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, accent: Accent) {
    const next = nextAccent(accent, event.key)
    if (!next) return
    event.preventDefault()
    choose(next)
    refs.current[next]?.focus()
  }

  return (
    <div role="radiogroup" aria-label="Color de acento" className={cn("flex flex-wrap items-center", className)}>
      {OPTIONS.map(({ accent, label, swatch }) => (
        <button
          key={accent}
          ref={(el) => {
            refs.current[accent] = el
          }}
          type="button"
          role="radio"
          aria-checked={current === accent}
          aria-label={label}
          title={label}
          tabIndex={current === accent ? 0 : -1}
          onClick={() => choose(accent)}
          onKeyDown={(event) => onKeyDown(event, accent)}
          className="group grid size-11 place-items-center rounded-full"
        >
          <span className="grid size-8 place-items-center rounded-full border-2 border-transparent transition-colors duration-150 ease-out-quint group-hover:border-faint group-aria-checked:border-muted-foreground">
            <span className={cn("size-5 rounded-full", swatch)} />
          </span>
        </button>
      ))}
    </div>
  )
}

export { AccentPicker }
