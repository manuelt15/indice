import { describe, expect, it } from "vitest";
import { ACCENTS, ACCENT_STORAGE_KEY, isAccent, isThemeMode, nextAccent, resolveDark, themeInitScript } from "@/lib/theme";

describe("nextAccent (teclado del selector)", () => {
  it("derecha y abajo avanzan al siguiente", () => {
    expect(nextAccent("naranja", "ArrowRight")).toBe("azul");
    expect(nextAccent("azul", "ArrowDown")).toBe("violeta");
  });

  it("izquierda y arriba retroceden al anterior", () => {
    expect(nextAccent("violeta", "ArrowLeft")).toBe("azul");
    expect(nextAccent("azul", "ArrowUp")).toBe("naranja");
  });

  it("vuelve al principio desde el final y al final desde el principio", () => {
    expect(nextAccent("cian", "ArrowRight")).toBe("naranja");
    expect(nextAccent("cian", "ArrowDown")).toBe("naranja");
    expect(nextAccent("naranja", "ArrowLeft")).toBe("cian");
    expect(nextAccent("naranja", "ArrowUp")).toBe("cian");
  });

  it("otra tecla no hace nada", () => {
    expect(nextAccent("azul", "Tab")).toBeNull();
    expect(nextAccent("azul", "a")).toBeNull();
    expect(nextAccent("azul", " ")).toBeNull();
  });
});

describe("tema", () => {
  it("resuelve el modo sistema según la preferencia del navegador", () => {
    expect(resolveDark("system", true)).toBe(true);
    expect(resolveDark("system", false)).toBe(false);
  });

  it("una elección explícita gana a la preferencia del sistema", () => {
    expect(resolveDark("light", true)).toBe(false);
    expect(resolveDark("dark", false)).toBe(true);
  });

  it("rechaza valores guardados que no son un modo válido", () => {
    expect(isThemeMode("dark")).toBe(true);
    expect(isThemeMode("sepia")).toBe(false);
    expect(isThemeMode(null)).toBe(false);
  });
});

describe("acentos", () => {
  it("son seis y el naranja va primero", () => {
    expect(ACCENTS).toEqual(["naranja", "azul", "violeta", "magenta", "verde", "cian"]);
    expect(ACCENT_STORAGE_KEY).toBe("indice-acento");
  });

  it("acepta los seis ids", () => {
    for (const id of ACCENTS) expect(isAccent(id)).toBe(true);
  });

  it("rechaza lo que no está en la lista blanca", () => {
    expect(isAccent("rojo")).toBe(false);
    expect(isAccent(null)).toBe(false);
    expect(isAccent('azul"><script>')).toBe(false);
  });
});

type Doble = { attrs: Record<string, string>; dark: boolean | null };

function ejecutarScript(store: Record<string, string>, systemDark = false): Doble {
  const doble: Doble = { attrs: {}, dark: null };
  const documentElement = {
    classList: {
      toggle: (_: string, force: boolean) => {
        doble.dark = force;
      },
    },
    setAttribute: (name: string, value: string) => {
      doble.attrs[name] = value;
    },
    removeAttribute: (name: string) => {
      delete doble.attrs[name];
    },
  };
  const localStorage = { getItem: (key: string) => (key in store ? store[key] : null) };
  const matchMedia = () => ({ matches: systemDark });
  new Function("localStorage", "document", "matchMedia", themeInitScript)(
    localStorage,
    { documentElement },
    matchMedia,
  );
  return doble;
}

describe("themeInitScript", () => {
  it("con un acento válido guardado deja data-accent", () => {
    expect(ejecutarScript({ [ACCENT_STORAGE_KEY]: "azul" }).attrs["data-accent"]).toBe("azul");
  });

  it("con un acento inválido o sin valor no deja atributo", () => {
    expect(ejecutarScript({ [ACCENT_STORAGE_KEY]: "rojo" }).attrs["data-accent"]).toBeUndefined();
    expect(ejecutarScript({ [ACCENT_STORAGE_KEY]: 'azul"><script>' }).attrs["data-accent"]).toBeUndefined();
    expect(ejecutarScript({}).attrs["data-accent"]).toBeUndefined();
  });

  it("el tema claro sigue quitando la clase dark", () => {
    expect(ejecutarScript({ "indice-theme": "light" }, true).dark).toBe(false);
  });

  it("el tema oscuro sigue poniendo la clase dark", () => {
    expect(ejecutarScript({ "indice-theme": "dark" }, false).dark).toBe(true);
  });
});
