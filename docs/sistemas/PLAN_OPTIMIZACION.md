# Plan de optimización — que RASANTE ande en PCs flojas · 28/11/2026

Pedido del autor: "analizá un plan de optimización del juego para que funcione mejor en PCs con no tantos recursos".

**REGLA (28/11, el autor: "igual quiero que la calidad del juego y demás se conserve — son optimizaciones,
básicamente"):** cada paso tiene que hacer LO MISMO más barato, con el mismo cuadro en pantalla. Nada de bajar
calidad como camino principal: la opción BAJA de P3 queda como último recurso, apagada por defecto, y su detección
automática no se hace sin un OK aparte.

## Lo medido

Medición del 28/11 en Electron (Mac M, pantalla de 120 Hz), con el tutorial y el audio apagado. Para simular una PC
floja se frenó la CPU 4 veces con DevTools (`Emulation.setCPUThrottlingRate`).

| Escena | Normal | CPU ÷4 (p50 / p95 / p99 ms) | RAM total |
|---|---|---|---|
| Menú | — | — | 1,49 GB (pestaña 0,72 · GPU 0,51) |
| Pasillo (etapa 3) | 120 fps | 52 fps · 17,0 / 25,7 / 25,9 | 1,46 GB |
| Islas (etapa 4) | 120 fps | 49 fps · 17,5 / 25,8 / 33,1 | 1,86 GB (pestaña 1,24) |

- **El arranque real tarda cerca de 1 s** hasta el evento `load`. (Una primera medición daba 35 s: era la herramienta
  de medición, que no atendía los `sendSync` de `electron/preload.js` y la página quedaba bloqueada. Corregido el
  28/11; la herramienta tiene que responder esos canales igual que `electron/main.js`.)
- **La meta:** con la CPU ÷4, que el p95 del cuadro baje de 16,7 ms (60 fps estables) en el pasillo y en las islas.
  La RAM en el menú, debajo de 800 MB.

### Qué pesa por cuadro (perfil de CPU, % del tiempo propio)

**Pasillo** (42 % del tiempo el procesador está libre):

| Función | % | Qué es |
|---|---|---|
| `fillRect` (nativa) | 8,4 | cada `px()` del mundo y del HUD |
| `drawSeaDots` | 5,9 | el mar punteado |
| `save` (nativa) | 5,4 | `ctx.save()` / `restore()` sueltos |
| `pxFino` | 5,2 | el dibujo fino del tablero |
| `seaH` + `profundidad` + `ruido2` | 7,6 | la altura del mar y el ruido, por punto |
| `aguja` + `iconoFino` + `drawADI` | 3,3 | los relojes del tablero |
| gradientes (`create*Gradient` + `addColorStop`) | 1,3 | se crean en cada cuadro |

**Islas** (22 % libre):

| Función | % | Qué es |
|---|---|---|
| `setSize` de three.js | **30,4** | el renderer se redimensiona dos veces por cuadro (ver P1) |
| `drawCampoIslas` | 4,1 | el campo de las islas en el 2D |
| `multiplyMatrices` + `updateMatrixWorld` | 5,2 | three.js recalcula todas las matrices |

## El plan, por prioridad (impacto ÷ trabajo)

### P1 · Islas: el renderer que se redimensiona dos veces por cuadro — **chico, enorme**

En `systems/three-arena.js`, un mismo cuadro llama `useRenderer(AW, AH)` (línea 218) y después
`useRenderer(RENDER_W, RENDER_H)` (líneas 251 y 480). `legacy/three-world.js:484` hace `setSize` cada vez que cambia
el tamaño, y en cada cuadro cambia dos veces: se rehace el búfer de WebGL ida y vuelta.

**Arreglo:** en las islas, no pedir el tamaño de la arena. La otra opción es tener un renderer por tamaño.

**HECHO el 28/11:** la vista del pasillo de las islas pide directo su tamaño. Medido A/B, mismo bundle salvo la línea:

| Islas, etapa 4 | Antes | Después |
|---|---|---|
| CPU ÷4: fps · p50 / p95 / p99 ms | 51 · 17,2 / 25,5 / 29,7 | 68 · 16,5 / **17,5** / 24,4 |
| `setSize` en el perfil | 24,2 % | 0 % |
| CPU libre (normal) | 26 % | 52 % |

El cuadro en pantalla es el mismo: no cambió nada de lo que se dibuja.

### P2 · Carga perezosa de los aviones — **mediano, moderado en RAM y disco**

`data/planes.js:256` recorre los 27 aviones al cargar el módulo y pide todas sus hojas:
- `sheet` a `sheet7`;
- las capas de carga, con siete sufijos por cada carga;
- `tren`, `tren5` y las cuatro variantes.

Son unos 600 archivos; decodificados, unos 3,6 GB si se dibujaran todos (Chromium solo decodifica lo que dibuja). Las
`_hd` ya se cargan por demanda (`render/hojaHd.js`).

**Arreglo:**
- Al arrancar, cargar solo la `sheet` base de cada avión, para el selector.
- Las demás hojas, cuando se elige el avión, o cuando la misión trae a ese avión de escuadrilla o de enemigo.
- En el menú, precargar en segundo plano el último avión usado.
- Liberar las hojas del avión que se deja: `img.src = ''` y sacarle la referencia.

**HECHO el 28/11** (sin cambiar lo que se dibuja):
- `data/planes.js`: los campos de las hojas (`sheetImg`, `sheet2Ok`… `capas`, `tren`, `variantes`) son los mismos,
  pero el primero que lee cualquiera dispara `cargarHojas` de ESE avión. Mientras cargan valen lo que vale una hoja
  que todavía no llegó, y el render cae a su respaldo de siempre.
- `game.js`: el avión elegido se precarga apenas se elige (`cargarHojas(PLANES[selPlane])`), así en vuelo ya está.
- `data/skins.js`: las skins de los pilotos del A-4 se piden la primera vez que se dibuja ese piloto.
- Falta, si hace falta: liberar las hojas del avión que se deja.

| Medido A/B (Electron) | Antes | Después |
|---|---|---|
| Archivos pedidos al arrancar | 728 | 217 |
| Evento `load` | ~1,0 s | ~0,9 s |
| RAM en el menú | 1333 MB | 1241 MB |
| RAM en el pasillo | 1450 MB | 1351 MB |

La ganancia es moderada en RAM (unos 100 MB) y grande en archivos leídos: en un disco lento son 500 lecturas menos.

### P3 · Opción CALIDAD (ALTA / BAJA) en OPCIONES — **mediano, grande en PCs flojas**

Hoy el juego corre a la frecuencia del monitor (120 fps medidos en 120 Hz) y todos los efectos están siempre
prendidos. La opción BAJA haría esto:

| Qué | BAJA |
|---|---|
| Tope de cuadros | 60; la lógica ya va por `dt` |
| Ambilight (`render/ambiente.js`: copia del canvas a 15 Hz, más `blur(28–36px)` + `mix-blend-mode: screen` del CSS) | apagado |
| Capa CRT (gradientes CSS sobre todo el juego) | apagada |
| Mar punteado (`drawSeaDots`) | la mitad de densidad |
| Partículas, gotas de las columnas, bocanadas 3D | la mitad |
| Columnas de agua (`render/columna.js`) | sin el rocío punto por punto, sin la bruma |
| Islas: `pixelRatio` y el largo de la niebla | más chicos |

**Detectarla sola al primer arranque:** medir 3 s del menú; si el p95 pasa de 20 ms, proponer BAJA. Igual que GAS
MODO, que se guarda en `localStorage`.

### P4 · El pasillo: lo caliente — **mediano, mediano**

- **El mar:** `drawSeaDots` + `seaH` + `profundidad` + `ruido2` suman cerca del 13 %.
  - Precalcular `ruido2` en una tabla y la altura del mar por fila de pantalla, en vez de calcularlas por punto.
  - Saltear los puntos que caen bajo el tablero.
- **`save()` / `restore()` sueltos (5 %):** juntarlos por capa, y cambiar `globalAlpha` a mano donde solo se cambia
  eso.
- **El tablero (cerca del 8 %):**
  - Dibujar una sola vez la cara de cada reloj (marcas, números, placa) en un canvas aparte, y en cada cuadro solo
    las agujas y lo que cambia.
  - `pxFino` y `iconoFino` dibujan píxel por píxel: cachear cada ícono como imagen.
- **Gradientes:** crearlos una vez y reusarlos. El `velo()` de `render/columna.js` crea un gradiente radial por
  columna y por cuadro: cachearlo por radio redondeado, o pasarlo a una imagen.

**AVANCE del 28/11** (siempre con el mismo dibujo, verificado píxel por píxel):
- **El mar punteado:** dentro de su bucle, el color y la opacidad se fijan solo cuando cambian. La parte de `seaH`
  que depende solo de la fila (`seaHFila` + `seaHConFila`, en `core/sea.js`) se calcula una vez por fila, con el
  mismo orden de sumas. Comparado antes y después: los mismos píxeles en 9 casos (calma, tormenta y despejado, tres
  tiempos). Ganancia chica: el bucle bajó de 21,6 % a 20,9 % del tiempo. El grueso es `fillRect` de cada punto, y
  no se puede bajar sin cambiar el dibujo.
- **`tools/perf.js`:** la herramienta de medición queda en el repo. `PERF_JS="…"` corre algo antes de medir, por
  ejemplo apagar una cosa para ver cuánto cuesta. Saca también el tiempo de las llamadas nativas por quién las llama.

**LOS RELOJES (28/11)**, siempre con el mismo dibujo:
- **La aguja (`aguja` en `render/hud.js`):** antes recorría cada píxel de un cuadrado de ~57 × 57; ahora cada fila
  recorre solo donde puede caer la aguja (el eje y la franja de su ancho, con dos píxeles de margen). Verificado en
  Node grabando cada `fillRect`: 6000 agujas al azar (incluidos 0°, 90° y 180° justos), las mismas 1.122.806
  llamadas, y 3,4 veces más rápida. En el perfil, de 2,5 % a 0,8 %.
- **La escala de cada reloj** (las 13 marcas, las marcas largas y ~97 marquitas de franjas): se pinta una vez en un
  lienzo aparte y se pega al píxel exacto. Solo con la escala justa del tablero, alfa 1 y fuera de la cabina; si no,
  como siempre. Comparado en el juego real con la sonda `__escalaComparar`, en 951 relojes del pasillo y las islas:
  0 píxeles distintos.
- **Los íconos (`iconoFino` en `render/iconos.js`):** los tramos de cada ícono se arman una vez y se guardan. Mismas
  llamadas en 45 casos. Ganancia chica: lo que pesa es el `fillRect` de cada tramo.
- **Resultado:** `relojFila` bajó de 2,9 % a 1,7 % y el tablero entero de 10 % a 9,2 %. Lo que más queda en el
  tablero es el horizonte artificial (`drawADI`, 1,9 %) y el estante de armas (1,8 %).

**HALLAZGO: las hojas HD se vuelven a subir a la GPU en cada cuadro (~5 % del tiempo).** Las `_hd` del A-4 son de
8400 × 1680 (56 MB cada una en la GPU), y cada piloto de la escuadrilla tiene la suya (`skin_*_hd`). No entran juntas
en la caché de texturas del canvas, y se suben de nuevo aunque se dibuje un solo cuadro de cada una. Medido: con
`__sinHd` ese costo desaparece. Lo que se probó y NO sirve, porque cambia el dibujo:
- **Recortar el cuadro a un lienzo propio:** cambian píxeles del borde en 118 de 120 casos (hasta 208 de 255), porque
  el navegador suaviza distinto desde la hoja entera.
- **Pasar a la GPU el lienzo auxiliar del borde (`render/borde.js`):** distinto en 10 de 36 casos.

**Probado el 28/11 y cerrado:** no es la caché. Agrandar la memoria de GPU de Chromium (`--force-gpu-mem-available-mb`
2048 y 4096, `--force-gpu-mem-discardable-limit-mb`) no movió nada. Pasar las HD a `ImageBitmap` da los mismos
píxeles (0 de 120 casos distintos), pero el mismo tiempo (0,70 contra 0,69 ms por cuadro con cinco hojas). El costo es
el trabajo de la GPU de achicar una hoja de alta resolución al dibujarla: es el precio de la calidad HD, y no se baja
sin cambiar el dibujo. Si alguna vez hace falta, es candidato a la opción BAJA de P3 (sin HD), nunca al juego normal.
`tools/perf.js` acepta `PERF_FLAGS="--x=1"` para probar parámetros de Chromium.

**Ojo al medir:** a 120 Hz los cuadros caen en múltiplos de 8,3 ms, así que una ganancia de pocos puntos no mueve
el p50 ni el p95 hasta que cruza un escalón. Para cambios chicos, mirar el `(idle)` del perfil: más libre, cuadro
más barato.

### P5 · Memoria de las imágenes grandes — **chico a mediano**

- **Las seis `sheet3_hd` de 16800 × 3360:** 226 MB cada una decodificada, quedan en PNG porque no entran en webp.
  Solo pesan si se vuela ese avión, porque las `_hd` van por demanda. En BAJA no cargarlas y usar la `sheet3` normal.
- **`cockpitv3` y `cockpitv4`:** 79 MB cada una. Hay dos copias de la v4 (la de `planes/` y la de `a4-skyhawk/`). Que
  quede una, y en BAJA, una versión a la mitad.
- Las `_hd` en general (unos 4,1 GB en disco decodificados) solo se usan de cerca. En BAJA, apagarlas.

### P6 · Lo chico que suma — **chico, chico**

- `obstacles.slice().sort(...)` en cada cuadro (`game.js:8853`): reusar un arreglo.
- El recolector de basura está en 1 %; no es urgente.
- Electron: revisar que corra con aceleración por hardware. Ofrecer `--disable-gpu-vsync` o un modo sin vsync solo
  si hace falta.

## Cómo se mide (la compuerta)

- Una sola herramienta, `tools/perf.js`, con lo que se usó para este informe:
  - entra al pasillo y a las islas con las sondas `__tutorial`;
  - mide 6 s normal y 6 s con la CPU ÷4;
  - saca la RAM por proceso (`app.getAppMetrics`) y el top 20 del perfil.
- Cada paso del plan se cierra con esa tabla antes y después.
- La meta, otra vez: con la CPU ÷4, p95 debajo de 16,7 ms en el pasillo y en las islas; menú debajo de 800 MB.

## Orden sugerido

1. **P1** (una tarde): las islas mejoran ya.
2. **P2** (hecho): menos archivos al arrancar y unos 100 MB menos.
3. **P3** con detección automática: la opción para la PC floja.
4. **P4 y P5**, de a una, siempre medidas.
