import { createHash } from "node:crypto"
import { themeInitScript } from "@/lib/theme"

const sha256 = (texto: string) => createHash("sha256").update(texto).digest("base64")

export const themeHash = sha256(themeInitScript)

/**
 * Atributos style que el servidor pinta tal cual en el HTML y que el navegador comprueba contra
 * la CSP (los que React crea después en el cliente van por CSSOM y no se comprueban).
 * La cadena tiene que ser exactamente la del atributo: un espacio de más cambia el hash.
 * Origen de cada una (radix-ui, sin tocar):
 * - "outline:none": RovingFocusGroup, el grupo con foco itinerante de TabsList (/kit, /app).
 * - "animation-duration:0s": Presence en TabsContent (/kit).
 * - La tercera: input oculto de Checkbox (/kit, /bienvenida).
 * Si Radix cambia alguna, lib/csp.test.ts falla al renderizar el componente.
 */
export const STYLE_ATTR_STRINGS = [
  "outline:none",
  "animation-duration:0s",
  "position:absolute;pointer-events:none;opacity:0;margin:0;transform:translateX(-100%)",
] as const

export function buildPolicy({ nonce, isDev }: { nonce: string; isDev: boolean }): string {
  // Solo en producción: en desarrollo style-src ya lleva 'unsafe-inline' y un style-src-attr lo taparía.
  const styleAttr = `style-src-attr 'unsafe-hashes' ${STYLE_ATTR_STRINGS.map((s) => `'sha256-${sha256(s)}'`).join(" ")}`
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'sha256-${themeHash}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    // En desarrollo, Turbopack inyecta el CSS sin nonce (y con nonce el navegador ignora 'unsafe-inline').
    isDev ? "style-src 'self' 'unsafe-inline'" : `style-src 'self' 'nonce-${nonce}'`,
    ...(isDev ? [] : [styleAttr]),
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self'${isDev ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ")
}
