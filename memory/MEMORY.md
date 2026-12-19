# Memoria del proyecto

índice guarda y ordena los enlaces (marcadores) de cada persona con cuenta propia y privada.
Está **en producción** en https://indice-phi.vercel.app, y Vercel solo despliega `main`: un push
ahí es un despliegue a producción. Stack real: Next.js 16 (App Router, Server Actions), React 19,
TypeScript, Tailwind 4, shadcn/ui con `@shadcn/lint`, Better Auth, Drizzle ORM con Postgres en
Neon (Frankfurt), Vitest con PGlite.

Las reglas de estilo del repo viven en [DESIGN.md](../DESIGN.md); el catálogo vivo de tokens y
componentes es la ruta `/kit`. Esta carpeta sigue la convención del toolkit e integra la memoria
previa del repo, que vivía en `tasks/`: el plan completo (decisiones y fases F0–F10) sigue en
[tasks/todo.md](../tasks/todo.md) y los handovers en [tasks/handovers-archive/](../tasks/handovers-archive/).

Actualizada: 2026-12-19

Baseline enlaces rotos: 0 (creada el 2026-11-28)

## Cuándo leer qué

- [Pendientes](pending.md) ([[pending]]) - antes de proponer trabajo: quedan tareas de Manuel (MFA, cron, IA de Vercel, Neon), el correo y el dominio
- [Lecciones](lessons.md) ([[lessons]]) - antes de tocar avisos flotantes, textos legales o responder a Manuel
- [Plan completo: decisiones y fases](../tasks/todo.md) - antes de cambiar decisiones de producto, seguridad o despliegue
- [Handovers de sesiones anteriores](../tasks/handovers-archive/) - para retomar qué quedó a medias (2026-10-04, 2026-10-09 y 2026-12-19)
- [Handover 2026-12-19: acentos, animaciones y pulido](../tasks/handovers-archive/HANDOVER-2026-12-19-acentos-animaciones-pulido.md) - acentos, next 16.5.3, animaciones de Emil, áreas táctiles con `slop` y CSP con hashes; antes de tocar foco de diálogos, `Button` o `proxy.ts`
- Perfil de riesgo aprobado (2026-12-19): `~/.hermes/audit/security/indice/perfil-riesgo.md`, contra el que revisa el CISO
- [DESIGN.md](../DESIGN.md) - antes de tocar tokens, colores, tipografía o componentes
- [docs/compliance.md](../docs/compliance.md) - si tocas privacidad, RGPD, retención, encargados o textos legales
- [AGENTS.md](../AGENTS.md) - reglas del Next.js de este repo (lo reescribe `next dev` al arrancar)
- [README.md](../README.md) - qué hace, stack, estructura de carpetas y comandos

## Arrancar y verificar

- Arrancar: `npm run dev` (puerto 3100). Primera vez: `npm install`, `cp .env.example .env.local` y `npm run db:setup`.
- Verificar antes de cerrar: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, y navegador en claro, oscuro y 375 px.
- Probar con el usuario `prueba@indice.test`; el código de acceso sale en la consola del servidor. Al terminar, borrar la cuenta desde Ajustes.

## Qué no se toca

- `.env.local` (secretos de Neon, Better Auth, Google y GitHub; `.env.example` los explica): nunca imprimir sus valores.
- `main`: cada fase va en su rama y se integra con merge cuando Manuel lo dice; nunca push a `main` sin su confirmación.
- Los datos reales de Manuel nunca van al repo: sus marcadores entran por importación.
- `AGENTS.md`: lo mantiene `next dev`; si se quita de un diff, se re-crea solo y deja el tree sucio.
