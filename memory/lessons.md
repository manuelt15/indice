# Lecciones

Solo correcciones reales, una por entrada. Formato: síntoma, causa, arreglo, y la regla que
queda. Sin fechas de calendario: la regla es atemporal; el handover guarda el cuándo.

Integradas de `tasks/lessons.md` (memoria previa del repo, sigue en `tasks/`); el detalle del
cuándo está en [tasks/handovers-archive/](../tasks/handovers-archive/).

## Reglas

### Responder en español

- **Síntoma:** tras compactar la conversación, varias respuestas salieron en inglés.
- **Causa:** el idioma se perdió al compactar.
- **Arreglo:** respuestas en español desde entonces, también en avisos cortos y respuestas a capturas.
- **Regla:** todo texto para Manuel va en español, con más atención aún justo después de compactar.

### No afirmar en un texto legal lo que aún no es cierto

- **Síntoma:** «luego desactivamos lo de IA, no lo afirmes aún».
- **Causa:** la política de privacidad decía que el entrenamiento de IA de Vercel estaba desactivado antes de que lo estuviera.
- **Arreglo:** frase retirada (`bc60a86`); vuelve solo cuando esté hecho y comprobado.
- **Regla:** las páginas legales solo describen el estado real y comprobado; lo que depende de una acción pendiente va al plan, no al texto publicado.

### Un aviso flotante necesita fondo propio

- **Síntoma:** «como es blanco el aviso se pierde un poco con el color de la app».
- **Causa:** el primer `Toast` copiaba el marco de los diálogos (`bg-background`, borde punteado) y, flotando sin overlay, no se distinguía de la página.
- **Arreglo:** colores invertidos (`bg-foreground text-background`) y animación también a la salida (`be80226`).
- **Regla:** lo que flota sobre la página sin overlay lleva fondo distinto al de la página, en claro y en oscuro; medir su contraste antes de enseñarlo.
