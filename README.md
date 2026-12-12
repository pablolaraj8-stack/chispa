# Chispa

Hábitos, foco y creatividad para mentes que se saturan. App web instalable (PWA), sin servidor.

- **Hoy**: hábitos con versión mínima, racha flexible (solo se rompe con dos fallos seguidos), semana con anillos, contador para dejar de fumar con respiración guiada para los antojos.
- **Foco**: temporizador 5/15/25/45, aparcar pensamientos, trocear tareas.
- **Sentir**: registro emocional con palabras precisas y una idea musical para cada emoción.
- **Letras**: palabra del día, escritura libre, diálogo interno, una idea en tres formas, retos con restricción, cuaderno; lectura con libro actual, páginas por día, frases subrayadas y estantería.
- **Chispa**: retos creativos de menos de 10 minutos.

Extras: modo día malo, revisión semanal, ánimo × hábitos, registro de gimnasio con progreso, dinero ahorrado al dejar de fumar, metrónomo y piezas de piano, tarjetas de francés con repaso espaciado, sonido de fondo para concentrarse, grabadora de ideas musicales.

Los datos se guardan en el propio dispositivo y, si conectas un token de GitHub con permiso `gist`, se sincronizan en un gist privado. Toca el logo para descargar o restaurar una copia de seguridad.

## Publicar
Settings → Pages → Deploy from a branch → `main` / root. Queda en `https://pablolaraj8-stack.github.io/chispa/`.

## Avisos y Siri
`.github/workflows/avisos.yml` se ejecuta cada 10 min: envía notificaciones push (Web Push, claves generadas en el móvil) de los hábitos y tareas pendientes y recoge lo dictado a Siri vía ntfy. Necesita el secreto `GIST_TOKEN` (token con permiso `gist`, el mismo de la nube).

Al cambiar archivos, sube `VERSION` en `sw.js` para que los móviles cojan la versión nueva.
