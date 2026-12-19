import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ACCENTS } from "@/lib/theme";

const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

/** Devuelve el cuerpo del bloque cuyo selector es exactamente `selector`, o null. */
function bloque(selector: string): string | null {
  const escapado = selector.replace(/[.[\]"=]/g, "\\$&");
  const m = new RegExp(`(?:^|\\n)${escapado}\\s*\\{([^}]*)\\}`).exec(css);
  return m ? m[1] : null;
}

const conOverride = ACCENTS.filter((id) => id !== "naranja");

describe("acentos en globals.css", () => {
  for (const id of conOverride) {
    it(`${id}: override claro y oscuro, ambos sin tocar --destructive`, () => {
      const claro = bloque(`[data-accent="${id}"]`);
      const oscuro = bloque(`.dark[data-accent="${id}"]`);
      expect(claro, `falta [data-accent="${id}"]`).not.toBeNull();
      expect(oscuro, `falta .dark[data-accent="${id}"]`).not.toBeNull();
      for (const cuerpo of [claro!, oscuro!]) {
        expect(cuerpo).toContain("--primary:");
        expect(cuerpo).toContain("--ring:");
        expect(cuerpo).toContain("--primary-soft:");
        expect(cuerpo).not.toContain("--destructive");
      }
    });

    it(`${id}: el override oscuro va después de .dark`, () => {
      expect(css.indexOf(`.dark[data-accent="${id}"]`)).toBeGreaterThan(css.indexOf("\n.dark {"));
    });
  }

  it("no usa :root[data-accent] (ganaría a .dark por especificidad)", () => {
    expect(css).not.toContain(":root[data-accent");
  });
});
