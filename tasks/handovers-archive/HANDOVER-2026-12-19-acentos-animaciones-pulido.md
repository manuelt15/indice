# Handover 2026-12-19: acentos, dependencias, animaciones y pulido (lint, 44 px, CSP)

Sesión larga con reparto por cargos (head-of-engineering construye; calidad, diseño y CISO revisan;
el padre verifica y pushea con el OK de Manuel). Cuatro entregas, todas en producción.

## Qué se hizo

| Entrega | Commits | Despliegue |
|---|---|---|
| Acentos de color elegibles (naranja, azul, violeta, magenta, verde, cian), claro y oscuro, recordado en `localStorage` (`indice-acento`). Selector en Ajustes `[ apariencia ]` y en `/kit`, con teclado (una parada de Tab, flechas) | `07ebb17`, `2ecad8b`, `1da3493` | Production success |
| Dependencias con avisos: next 16.5.3, zod 4.6.7 y transitivas con `npm audit fix`. Dependabot pasó de 41 alertas a 1 (moderada de esbuild, solo desarrollo) | `9b0d8ba` | Production success |
| Animaciones según la auditoría con la skill de Emil: búsqueda instantánea, añadir enlace instantáneo con teclado y animado con puntero, aviso interrumpible, propiedades exactas en el botón, pestañas sin transición con teclado, giro del logo solo con puntero fino. Foco al cerrar Añadir enlace: vuelve al origen, al botón «Añadir enlace» (`data-foco-respaldo`) o a `body` | `b86c86c`..`bd7a5bd`, merge `564fa98`, `2015af6` (AGENTS.md), `8d524bb`, `0991072`, `a943adb` | Production success; Manuel lo probó con su cuenta y va bien |
| Pulido: lint ignora `.agents/`; áreas táctiles con variante `slop` de `Button` (`both`, `y`, `gap-*`, `none`) que nunca cruza la mitad del hueco con el vecino; CSP con `style-src-attr 'unsafe-hashes'` y los sha256 de tres `style=` exactos de Radix (política en `lib/csp.ts`) | `0ef7ed2`, `adeee54`, `65474e9`, `7224c30`, `e58f0b2` | push `a943adb..e58f0b2` |

Perfil de riesgo de índice redactado por el CISO y aprobado por Manuel el 2026-12-19:
`~/.hermes/audit/security/indice/perfil-riesgo.md`.

## Cómo se verificó

- Cadena sobre `e58f0b2`: `npm test` 37 ficheros / 258 tests exit 0; `npm run lint`, `npm run typecheck` y `npm run build` exit 0 (build con variables falsas).
- Mutantes vistos en rojo: proxy.ts de `a943adb` hace caer el test de `proxy()`; `slop="both"` en Borrar hace caer su test; quitar `hit-slop` de `sm` y alterar una cadena de `STYLE_ATTR_STRINGS` también caen.
- Navegador, build de producción en `127.0.0.1:3005`: 0 violaciones de CSP en `/`, `/kit` (también tras cambiar de pestaña) y `/entrar`; `elementFromPoint` en el centro y a 2 px de cada borde de Fijar, Borrar y la confirmación Borrar/No devuelve el propio control, a 1280 y 375 px. En producción antes había 3 violaciones `style-src-attr` en `/kit`.
- `bash ~/.hermes/scripts/antes-de-publicar.sh` exit 0 antes de cada push.
- Puertas: calidad APTO (ronda 2), CISO APTO, diseño APTO (ronda 2, con prueba de navegador del padre).

## Qué queda

- Controles por debajo de 44 px por falta de hueco (Fijar/Borrar 32x32, Borrar/No 28 de alto, iconos de cabecera 32 de ancho, `sm` con `gap-2`/`gap-1.5` 36/34 de alto) y solapes escalados (radios de tema, pestañas a 375 px, `/kit`, checkbox, filas de enlaces, lista de `/`, A-Z, pie, enlaces en párrafo). Decide Manuel con la tabla de head-of-design (separar, excepción o rediseño). Está en `pending.md`.
- Dependabot: 1 alerta moderada (esbuild vía drizzle-kit, desarrollo); el perfil la deja fuera de alcance solo si se confirma que no llega a lo desplegado.
- Con dos `AddButton` en la misma página, el respaldo de foco toma el primero del DOM.

## Trampas

- Radix Dialog mantiene la trampa de foco mientras `open` es true: mover el foco dentro de `onOpenChange(false)` lo devuelve al diálogo, y `onCloseAutoFocus` llega al desmontar (tras la salida animada). El foco se mueve en un efecto sobre la transición abierto a cerrado.
- Ampliar el área táctil de todos los `Button` a la vez hizo que Borrar robara clics a Fijar. Toda ampliación respeta la mitad del hueco con el vecino.
- La CSP solo comprueba los `style=` que llegan en el HTML del servidor; los que React pone en cliente van por CSSOM. En desarrollo no se ven las violaciones (`'unsafe-inline'`): se mide con `next start`.
- `npm run build` y `next start` necesitan las variables de `lib/env.ts`; con valores falsos en la línea de comando basta, sin leer `.env.local`.
