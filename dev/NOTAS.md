# Resplandor: notas para seguir trabajando

App web (PWA) tipo Spotify, versión 2.0. Se publica en https://xrequena.github.io/resplandor/

## Cómo está hecha
- El código está en `dev/src/`: `index.html`, `app.css`, `app.js` y `lists.json`, que tiene las playlists Patapim 2.0 y SKTRT Old.
- `python3 dev/build.py`, ejecutado dentro de `dev/`, genera `dist/` con un solo `index.html` que lleva el CSS, el JS y las fuentes dentro, más `manifest.webmanifest` e `icon.png`.
- Para publicar, se copian los 3 ficheros de `dist/` a la raíz del repo y se hace push a `main`. GitHub Pages lo sirve.
- Cada vez que se publica, se sube `VER` en `app.js`. La versión se ve en el menú de tres puntos.

## Reglas de diseño (2.0)
- El cristal (`.g`) solo va en lo que flota: barra de abajo, píldora "Siguiente", paneles y avisos. El resto es plano sobre negro.
- Un solo botón de color (`.orb`) por pantalla, siempre el de reproducir. La barra de abajo lleva el suyo.
- Un solo color de acento, sacado de la portada que suena: `--c1`, `--c2` y `--ink` (color del icono encima).
- Portadas 3D (`.slab`) solo en el carrusel, el reproductor, Descubrir y las cabeceras. En listas y filas, portada plana (`.cov`).
- `+` siempre es "añadir a una playlist". La cola tiene su propio icono (`addq`).
- Aleatorio va abajo a la derecha, porque Xavi lo pidió ahí.

## Spotify
- Usa la Web API con PKCE. Solo hace falta el Client ID, que se guarda en el móvil y no en el código.
- La app está en el modo Personal de Spotify, que tiene limitaciones:
  - Búsquedas de 10 resultados por tipo como máximo. "Más canciones" pide la página siguiente.
  - No hay recomendaciones, artistas relacionados ni "top tracks" de un artista. "Populares" es el orden de la búsqueda.
  - Desde diciembre de 2026 vuelven `/albums`, `/artists` y `/tracks` por lotes, `best_match` en la búsqueda y la lectura de playlists ajenas accesibles.
- `PUT` y `DELETE /me/library?uris=` sirve para canciones, álbumes, artistas (seguir) y playlists.
- La 2.0 pide dos permisos nuevos, `user-follow-read` y `user-follow-modify`. Quien ya estaba conectado sigue funcionando y los activa en Tu cuenta > Actualizar permisos.
- La música se manda siempre al iPhone: la función `phone()` lo hace con `device_id`.
- Una petición de reproducir lleva 100 canciones como máximo. Las listas sin contexto (me gusta, mixes) empiezan en la canción pulsada.

## Funciones
- Inicio: carrusel por escuchas, mix de la hora, Descubrir, "Volver a escuchar" y mixes por artista.
- Buscar: canciones, artistas, álbumes y playlists, con búsquedas recientes.
- Biblioteca: playlists, álbumes guardados y artistas seguidos (o los más escuchados si falta el permiso).
- Páginas de álbum y de artista (populares, discos, más canciones, seguir).
- Playlist: buscar dentro, aleatorio, revisar repetidas, cambiar nombre, eliminar y quitar canciones.
- Canciones: mantener pulsada o tres puntos abre el menú; deslizar a la derecha añade a la cola.
- Reproductor: portadas 3D, gestos, repetir, aleatorio, temporizador, modo coche y tarjeta para stories.
- Si Spotify está cerrado, al volver a la app suena sola la canción pedida (`S.pend` y `resume()`).
- "Volver" usa el historial y recupera la posición de la lista (`S.depth`, `S.sc`, `restore()`).
- Resumen con "Tu semana" y "Tu mes".

## Pruebas
- `fake.py` simula un Spotify lento.
- `t20.py` comprueba la 2.0 y dice OK o MAL en cada punto. `t10.py`, `t12.py`, `t14.py` y `t15.py` prueban gestos y pantallas. Todas van con Playwright contra `python3 -m http.server 8123 -d dist`.

## Pendiente o ideas
- Letra sincronizada: Spotify no la da. LRCLIB es una opción gratuita, pero recibiría el título y el artista de cada canción. Falta que Xavi decida.
- Xavi tiene una idea propia para el radar de novedades, "rellena la cola" y las playlists de Claude. Preguntarle antes de hacerlas.
- Widget de pantalla de inicio: un widget de Claude conectado a Spotify que enseñe lo que suena y abra Resplandor.
- No se puede: sonar sin la app de Spotify, descargar música, cambiar el reproductor de la pantalla de bloqueo, y quitar o reordenar canciones de la cola.
