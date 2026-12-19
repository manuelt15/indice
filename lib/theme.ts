export const THEME_STORAGE_KEY = "indice-theme";

export const THEME_MODES = ["system", "light", "dark"] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

export function isThemeMode(value: unknown): value is ThemeMode {
  return typeof value === "string" && (THEME_MODES as readonly string[]).includes(value);
}

export function resolveDark(mode: ThemeMode, systemPrefersDark: boolean): boolean {
  return mode === "dark" || (mode === "system" && systemPrefersDark);
}

export const ACCENT_STORAGE_KEY = "indice-acento";

/** Acentos elegibles. El naranja va primero y es el de por defecto. */
export const ACCENTS = ["naranja", "azul", "violeta", "magenta", "verde", "cian"] as const;
export type Accent = (typeof ACCENTS)[number];

export function isAccent(value: unknown): value is Accent {
  return typeof value === "string" && (ACCENTS as readonly string[]).includes(value);
}

/**
 * Teclado de un grupo de radios: derecha/abajo avanzan, izquierda/arriba retroceden,
 * con vuelta entre extremos. Devuelve null si la tecla no hace nada.
 */
export function nextAccent(current: Accent, key: string): Accent | null {
  const step = key === "ArrowRight" || key === "ArrowDown" ? 1 : key === "ArrowLeft" || key === "ArrowUp" ? -1 : 0;
  if (step === 0) return null;
  const i = ACCENTS.indexOf(current);
  return ACCENTS[(i + step + ACCENTS.length) % ACCENTS.length];
}

/**
 * Se ejecuta en <head> antes de pintar para evitar el parpadeo de tema.
 * Deja o quita la clase .dark en <html> y pone data-accent solo si el valor guardado
 * está en la lista blanca; los tokens hacen el resto. Un único script: proxy.ts
 * calcula el hash CSP de este texto.
 */
export const themeInitScript = `(function(){try{var m=localStorage.getItem("${THEME_STORAGE_KEY}");if(m!=="light"&&m!=="dark")m="system";var d=m==="dark"||(m==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);var a=localStorage.getItem("${ACCENT_STORAGE_KEY}");if(${JSON.stringify(ACCENTS)}.indexOf(a)>-1)document.documentElement.setAttribute("data-accent",a);}catch(e){}})();`;
