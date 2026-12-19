# Pendientes

Lo abierto va primero, con fecha y motivo. Cada entrada dice qué falta para cerrarla, no
solo que existe. Lo que se decide no hacer se mueve abajo, y no se vuelve a proponer.

Integrado del plan de [tasks/todo.md](../tasks/todo.md) (fases F0–F10, actualizado por última vez
el 2026-10-09) y del estado del README; el detalle de cada fase sigue ahí.

## ⏳ Abierto

- **Áreas táctiles por debajo de 44 px (Manuel decide).** Desde el 2026-12-19. Sin hueco para ampliar: Fijar/Borrar 32x32 y la confirmación Borrar/No 28 de alto (`features/library/link-actions.tsx`), iconos de cabecera 32 de ancho, botones `sm` con `gap-2`/`gap-1.5` (36/34 de alto). Solapes escalados: radios de tema, pestañas a 375 px, ejemplos de `/kit`, checkbox, filas de enlaces de la biblioteca, lista de `/`, letras A-Z, pie y enlaces en párrafo. Recomendación de head-of-design: separar (tema, pestañas móviles, `/kit`, pie), rediseño aparte (filas, lista, A-Z, checkbox) y excepción WCAG 2.5.8 para enlaces en párrafo. Detalle en el handover del 2026-12-19.
- **Dependabot: 1 alerta moderada** (esbuild vía drizzle-kit, solo desarrollo). Cerrarla exige salto mayor de drizzle-kit; el perfil de riesgo la deja fuera solo si se confirma que no llega a lo desplegado.

- **F8b · MFA y DPAs (Manuel).** Activar MFA en GitHub, Vercel, Neon y Google Cloud, y aceptar los DPA de Vercel y Neon comprobándolo en sus paneles. Abierto desde 2026-10-04: F8b no cierra sin esto.
- **F9 · BETTER_AUTH_URL estable (Manuel).** Usar el dominio del proyecto (no la URL de cada deploy) en Vercel y en las apps OAuth: Better Auth rechaza orígenes distintos. Abierto desde 2026-10-04.
- **F9 · Limpieza diaria.** Comprobar en los logs de Vercel que el cron de las 4:00 (`/api/cron/limpieza`) responde 200. Abierto desde el 2026-10-05; sin mirar el 2026-10-09.
- **F9 · IA de Vercel (Manuel).** Desactivar el entrenamiento de IA con nuestro contenido y solo entonces añadirlo a la política de privacidad (lección: no afirmarlo antes de hacerlo).
- **F9 · Copias de Neon (Manuel).** Pedir al soporte de Neon un plazo fijo de borrado de las copias de seguridad.
- **Correo para los códigos de acceso (Resend u otro).** Sin él, en producción solo se entra con Google o GitHub (así está configurado); hace falta antes de abrir índice a más personas. Abierto desde 2026-10-04.
- **Dominio propio.** Previsto `indice.dev` (sin tilde), sin decidir; va junto al correo antes de abrir a más personas.
- **F10 · Vídeo de lanzamiento** con la skill onetake. Decidido el 2026-10-04 que va más adelante; antes de empezar, pedir permiso para instalar (unos 700 MB).

## ⛔ Decidido: no volver a proponer

- Favicons con el servicio de Google: no (revelaría qué webs guarda cada usuario); los descarga nuestro servidor.
- Geist Icons: descartado, sin licencia para uso fuera de Vercel.
- Vanta: no se contrata; sus marcos solo valen como lista de comprobación.
- Perfiles públicos: no; cada cuenta es privada por defecto.
- Banner de consentimiento de cookies: no; solo cookies técnicas.
- IA de clasificación: descartada por coste; si algún día se propone, con tope de gasto.
