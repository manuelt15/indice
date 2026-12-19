"use client"

import * as React from "react"
import { Toast, type ToastMessage } from "@/components/ds/toast"
import { AddLinkDialog } from "@/features/library/add-link-dialog"
import { ADD_CERRADO, abrirAdd, addMotion, cerrarAdd, destinoDeFoco, type AddState, type InputVia } from "@/features/library/add-state"
import { SearchDialog } from "@/features/library/search-dialog"
import type { CategoryView, LinkView } from "@/features/library/types"

type LibraryContext = {
  openSearch: () => void
  /** `via` dice con qué se abre: el teclado (N, pegar) aparece al instante; el puntero anima. */
  openAdd: (via: InputVia, url?: string) => void
  notify: (text: string, tone?: ToastMessage["tone"]) => void
}

const TOAST_MS = 4000

const Context = React.createContext<LibraryContext | null>(null)

export function useLibrary() {
  const ctx = React.useContext(Context)
  if (!ctx) throw new Error("useLibrary debe usarse dentro de LibraryProvider.")
  return ctx
}

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))
}

function looksLikeUrl(text: string): boolean {
  return /^https?:\/\/\S+$/i.test(text.trim())
}

/** Atajos y diálogos de la biblioteca: ⌘K busca, N añade, pegar una URL en cualquier sitio la añade. */
export function LibraryProvider({
  links,
  categories,
  children,
}: {
  links: LinkView[]
  categories: CategoryView[]
  children: React.ReactNode
}) {
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [add, setAdd] = React.useState<AddState>(ADD_CERRADO)
  const [toast, setToast] = React.useState<ToastMessage | null>(null)
  const origenFoco = React.useRef<HTMLElement | null>(null)

  // Cada aviso nuevo reinicia la cuenta atrás; el anterior se sustituye.
  React.useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), TOAST_MS)
    return () => window.clearTimeout(timer)
  }, [toast])

  const value = React.useMemo<LibraryContext>(
    () => ({
      openSearch: () => setSearchOpen(true),
      openAdd: (via, url = "") => {
        // El foco vuelve aquí al cerrar: Añadir enlace no tiene DialogTrigger.
        origenFoco.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
        setSearchOpen(false)
        setAdd((s) => abrirAdd(s, via, url))
      },
      notify: (text, tone = "done") => setToast({ id: Date.now(), text, tone }),
    }),
    []
  )

  React.useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setSearchOpen((open) => !open)
        return
      }
      if (event.key.toLowerCase() === "n" && !event.metaKey && !event.ctrlKey && !event.altKey && !isTyping(event.target)) {
        if (document.querySelector("[data-slot=dialog-content]")) return
        event.preventDefault()
        value.openAdd("teclado")
      }
    }
    function onPaste(event: ClipboardEvent) {
      if (isTyping(event.target) || document.querySelector("[data-slot=dialog-content]")) return
      const text = event.clipboardData?.getData("text") ?? ""
      if (looksLikeUrl(text)) {
        event.preventDefault()
        value.openAdd("teclado", text.trim())
      }
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("paste", onPaste)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("paste", onPaste)
    }
  }, [value])

  return (
    <Context.Provider value={value}>
      {children}
      <SearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        links={links}
        categories={categories}
        onAddUrl={(url) => value.openAdd("teclado", url)}
      />
      <AddLinkDialog
        open={add.open}
        session={add.session}
        initialUrl={add.url}
        categories={categories}
        motion={addMotion(add)}
        restoreFocus={() =>
          destinoDeFoco(origenFoco.current, document.querySelector<HTMLElement>("[data-foco-respaldo]"), document.body)
        }
        onOpenChange={(open, via) => setAdd((s) => (open ? s : cerrarAdd(s, via)))}
        onSaved={(name) => value.notify(`«${name}» se ha guardado en tu índice.`)}
      />
      <Toast message={toast} />
    </Context.Provider>
  )
}
