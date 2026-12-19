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

### El foco de un diálogo de Radix se mueve cuando ya está cerrado, no al pedir el cierre

- **Síntoma:** la ficha pedía mover el foco dentro de `onOpenChange(false)`; el constructor la devolvió porque no habría funcionado en el navegador.
- **Causa:** mientras `open` es true, el `focusin` de `@radix-ui/react-focus-scope` devuelve el foco al diálogo; `onCloseAutoFocus` llega al desmontar, tras la salida animada.
- **Arreglo:** efecto en `AddLinkDialog` sobre la transición abierto a cerrado (`debeRestaurarFoco`), con `destinoDeFoco` que descarta `body` como origen (`0991072`, `a943adb`).
- **Regla:** antes de escribir una ficha sobre foco o eventos de una librería, leer su código en `node_modules`; y comprobar el caso «sin nada enfocado».

### Ampliar el área táctil no puede robar clics al vecino

- **Síntoma:** diseño dio NO APTO: pulsar el borde de Fijar abría el borrado.
- **Causa:** `hit-slop` se aplicó a todos los `Button` a la vez y los botones pegados se pisaban.
- **Arreglo:** variante `slop` (`both`, `y`, `gap-*`, `none`) que nunca cruza la mitad del hueco (`e58f0b2`).
- **Regla:** un cambio global de área táctil se mide par a par con `elementFromPoint` a 2 px de cada borde, en escritorio y a 375 px, antes de darlo por bueno.
