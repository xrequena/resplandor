# Resplandor: notas para seguir trabajando

App web (PWA) tipo Spotify, versión 1.6. Se publica en https://xrequena.github.io/resplandor/

## Cómo está hecha
- El código está en `dev/src/`: `index.html`, `app.css`, `app.js` y `lists.json`, que tiene las playlists Patapim 2.0 y SKTRT Old.
- `python3 dev/build.py`, ejecutado dentro de `dev/`, genera `dist/` con un solo `index.html` que lleva el CSS, el JS y las fuentes dentro, más `manifest.webmanifest` e `icon.png`.
- Para publicar, se copian los 3 ficheros de `dist/` a la raíz del repo y se hace push. GitHub Pages lo sirve.
- Cada vez que se publica, se sube `VER` en `app.js`. La versión se ve en el menú de tres puntos.

## Spotify
- Usa la Web API con PKCE. Solo hace falta el Client ID, que se guarda en el móvil y no en el código.
- La app está en el modo Personal de Spotify, que tiene limitaciones:
  - Búsquedas de 10 resultados como máximo.
  - No hay recomendaciones ni artistas relacionados.
  - Las playlists de Spotify (Daily Mix, editoriales) no se pueden leer.
- La música se manda siempre al iPhone: la función `phone()` lo hace con `device_id`.

## Funciones
- Inicio:
  - Carrusel de playlists ordenado por escuchas.
  - Fila "Volver a escuchar".
  - Mix de la hora.
  - Mixes por artista de unas 60 canciones.
  - Descubrir, con filtro por artista.
- Reproductor:
  - Portadas en 3D.
  - Gestos: deslizar a izquierda o derecha para pasar canción, y hacia abajo para cerrar.
  - Temporizador para dormir.
  - Modo coche.
  - Menú de tres puntos con "Ir al artista".
- Página de artista con su mix.
- Mantener pulsada una canción abre un menú rápido.
- Buscador y "Revisar playlist" dentro de cada playlist.
- Resumen con "Tu semana" y "Tu mes", y tarjeta para stories.
- Botón para crear las playlists de `lists.json`, en Biblioteca y en Tu cuenta.

## Pruebas
- `fake.py` simula un Spotify lento.
- `t10.py`, `t12.py`, `t14.py` y `t15.py` prueban la app con Playwright contra `python3 -m http.server 8123 -d dist`.

## Pendiente o ideas
- Widget de pantalla de inicio: un widget de Claude conectado a Spotify que enseñe lo que suena y abra Resplandor.
- No se puede: sustituir el reproductor de la pantalla de bloqueo, y quitar o reordenar canciones de la cola.
