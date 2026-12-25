# La tecnología de Rasante

> **Al 25/12/2026** (versión 0.37.0, rama `dev`). Está escrito para contarlo en voz alta: primero la idea, después el detalle. Para programar, la puerta es [ARQUITECTURA.md](../ARQUITECTURA.md).

### Qué actualizar y cuándo

| Si cambia… | Tocá… |
|---|---|
| Una dependencia en [package.json](../../package.json) | «Las piezas» |
| Un motor de dibujo, el horno o el audio | su sección |
| Las medidas | «Números medidos»: se reemplaza la tabla entera, con la fecha y el método |
| Se prueba en Windows o con un HOTAS de verdad | «Lo que todavía no se sabe» |

---

## En una línea

**Un juego de escritorio hecho con tecnología web, sin motor comercial:** JavaScript que dibuja cada cuadro, empaquetado con Electron para Windows y Mac.

## Las piezas

Las versiones son las de [package.json](../../package.json) al 25/12.

| Pieza | Para qué | Versión |
|---|---|---|
| **Electron** | Convierte el juego en un programa de escritorio | ^43.1.1 |
| **three.js** | El 3D: LAS ISLAS y el 3D del juego | ^0.185.1 |
| **esbuild** | Junta los cientos de archivos en uno solo | ^0.28.1 |
| **electron-builder** | Arma el instalador de Windows y el de Mac | ^26.15.3 |
| **steamworks.js** | Habla con Steam (logros) | ^0.4.0 |
| **koffi** | Llama directo a la biblioteca de Steam para los rankings, que steamworks.js no trae | 2.16.4 |
| **png-to-ico** | El ícono de Windows | ^3.0.2 |
| **Canvas 2D y WebGL** | El dibujo, en la placa de video | vienen con Electron |
| **Blender + Python** | Hornea aviones, buques, casas y animales | herramienta, no va en el juego |

**No hay Unity, ni Unreal, ni Godot.** El vuelo, las colisiones, los misiles, el mar y los menús son código propio.

---

## Cómo está armado el código

Cuatro capas y un armador ([ARQUITECTURA.md](../ARQUITECTURA.md)):

| Capa | Qué tiene | Ejemplo |
|---|---|---|
| `src/data/` | Datos: números, misiones, textos. Sin lógica | cuánto tarda en armarse una bomba |
| `src/core/` | El estado y la matemática pura | la forma de la ola |
| `src/systems/` | Lo que pasa: vuelo, radar, misiles, audio | el Sea Dart persiguiéndote |
| `src/render/` | Lo que se ve. Lee el estado, no lo cambia | dibujar ese Sea Dart |
| `src/game.js` | El que junta todo | — |

**Por qué importa para contarlo:** cambiar la dificultad es tocar un dato, no el código. Y un revisor automático (`npm run lint:layers`) avisa si una capa se mete donde no debe.

Cuatro reglas que sostienen el resto: el estado compartido se modifica, nunca se reemplaza; los sistemas avisan con señales en vez de llamar para arriba; el vuelo recibe por parámetro lo que necesita; y los dibujos viejos reciben una foto del estado.

---

## Cómo se ve el mundo

### El pasillo: un 3D armado a mano

El juego de todos los días es un **pasillo pseudo-3D**: el avión se mueve en un plano y el mundo le viene encima. Cada objeto tiene una profundidad, y una cuenta de perspectiva dice dónde va y de qué tamaño.

- El mundo se calcula a 480×270 y el tablero a 320×180. Se dibuja en un lienzo de 960×540 que se estira a la pantalla ([RENDIMIENTO_21-12](../sistemas/RENDIMIENTO_21-12.md)).
- El primer prototipo era de costado. Pasó a la vista de atrás el mismo día, el 17/7/2026 (historial de git).

### La ola que se ve es la que pega

El mar nuevo se dibuja en la placa de video con **la misma fórmula** que usa el choque ([mar_nuevo.js](../../src/render/mar_nuevo.js), [sea.js](../../src/core/sea.js)). Si parece que la ola te toca, te toca.

### Aviones con luz de verdad, sin 3D en vivo

Es la parte más linda para explicar:

1. El avión se modela en **Blender**, con scripts de Python ([tools/blender](../../tools/blender)).
2. Se «hornea»: se saca una hoja con el avión en muchas inclinaciones. La base son 9 de costado por 3 de trompa ([planes.js](../../src/data/planes.js)).
3. De cada una salen **dos imágenes**: el color, sin luz, y otra que dice para dónde mira cada píxel.
4. En vuelo, el juego junta las dos y lo ilumina según el cielo. Al atardecer se pone naranja solo ([aviones_nuevos.js](../../src/render/aviones_nuevos.js)).

**Los buques** van distinto: son mallas 3D hechas con Blender, porque hay que romperlos donde les pegás ([buques_nuevos.js](../../src/render/buques_nuevos.js)).

**El primer horno**, de mediados de año, usaba modelos simples de three.js ([PLAN_HORNEADO](../sistemas/PLAN_HORNEADO.md)). La mejora visual completa se prende y apaga con un solo interruptor, UPGRADE ([upgrade.js](../../src/core/upgrade.js)), y viene prendida desde el 23/12.

### LAS ISLAS: el mapa real

- Es 3D de verdad, con three.js ([three-arena.js](../../src/systems/three-arena.js)).
- El relieve sale de **datos reales**: una grilla de 2480×1680 puntos, uno cada 125 metros ([islas_dem.js](../../src/data/islas_dem.js)).
- La tierra es de SRTM (NASA) y el fondo del mar, de ETOPO1 (NOAA), a través de Mapzen/Tilezen. Son de dominio público; el archivo pide nombrarlos en los créditos.
- El mapa venía de otro proyecto del autor ([ANALISIS_ISLAS_REALES](../proyecto/ANALISIS_ISLAS_REALES.md)).

---

## El sonido

- **Efectos:** grabaciones más sonidos fabricados por código en el momento ([audio.js](../../src/systems/audio.js)). Los volúmenes están en un solo archivo ([mezcla.js](../../src/data/mezcla.js)).
- **Música por capas, en prueba:** una canción se separa en bajo, batería y melodía con una herramienta llamada Demucs. El juego mide la intensidad de 0 a 1 y suma o saca capas, siempre a tiempo con la música ([MUSICA_CAPAS](../produccion/MUSICA_CAPAS.md)).
- La idea de fondo: la música sigue al juego, no al revés.

## Los controles

Teclado solo, teclado y mouse, joystick de PlayStation o Xbox, y HOTAS (palanca y acelerador de vuelo). Hay configuraciones armadas y una que se personaliza botón por botón ([CHANGELOG](../../CHANGELOG.md) 0.35.0; el diseño, en [CONTROLES](../sistemas/CONTROLES.md), que tiene partes viejas).

## Steam

- Logros, rankings y versión de prueba. El detalle de cómo se sube está en [steam/LEEME.md](../../steam/LEEME.md).
- Si Steam está cerrado, el juego arranca igual.
- El panel de Steam sobre el juego está apagado porque bajaba los cuadros por segundo.
- Los logros **no se probaron todavía con Steam de verdad** ([CHANGELOG](../../CHANGELOG.md) 0.33.0).
- El juego anota su rendimiento en un archivo de la computadora del jugador. No lo manda a ningún lado ([CHANGELOG](../../CHANGELOG.md) 0.34.0).

---

## Cómo se prueba

| Qué | Cuándo |
|---|---|
| Sintaxis, pruebas unitarias, capas y tablero | en cada commit, sobre una copia de lo que se guarda |
| Regresión completa, jugando solo con otro azar | una vez por día, de fondo |
| Revisión entera (`npm run revisar`) | antes de pasar a `main`, que solo recibe versiones revisadas |
| Prueba de sensación (`npm run feel`) | mide que el avión siga respondiendo igual |

El motor está en [pruebas.mjs](../../tools/pruebas.mjs) y los ganchos en [tools/hooks](../../tools/hooks). Muchas pruebas vuelan el juego real sin ventana: despegan, tiran y miden.

---

## Hecho con ayuda de IA

Lo que el repo documenta, sin vueltas:

| Qué | Cómo | Dónde está escrito |
|---|---|---|
| **Código** | «Gran parte del código» se generó con IA. Al 25/12, 986 de los 1267 commits llevan a Claude como coautor, el último del 21/12. *Cómo se contó: `git log --grep`* | [STEAM_TIENDA](../publicacion/STEAM_TIENDA.md), historial de git |
| **Imágenes** | Ilustraciones, retratos y fondos con generadores | [STEAM_TIENDA](../publicacion/STEAM_TIENDA.md), encuesta de IA |
| **Pixel art** | Pruebas con Retro Diffusion | [PLAN_RETRATOS_PIXEL](../historia/PLAN_RETRATOS_PIXEL.md) |
| **Música** | Suno | [MUSICA_CAPAS](../produccion/MUSICA_CAPAS.md) |
| **Video** | Pruebas con Kling para cinemáticas | [TEST_KLING_CINEMATICAS](../produccion/TEST_KLING_CINEMATICAS.md) |
| **Lo humano** | La idea, la investigación, la historia, los diálogos, las letras, los personajes y el diseño | [STEAM_TIENDA](../publicacion/STEAM_TIENDA.md) |

**El juego no genera nada con IA mientras jugás.** Todo viene hecho de antes.

El dato de los commits es interno: decidí si querés contarlo así afuera.

---

## Números medidos

Contados el **25/12/2026** en la carpeta de trabajo, que tenía cambios de varias sesiones sin guardar. Método: `find` y `wc` sobre `src/`, sin `vendor` ni el archivo empaquetado; `du` para los pesos; `git log` para la historia.

| Qué | Cuánto |
|---|---|
| Código propio | 138.997 líneas en 498 archivos |
| …de dibujo / sistemas / datos / base | 53.006 / 29.150 / 27.945 / 12.001 |
| Archivo más grande | `game.js`, 15.348 líneas |
| Pruebas unitarias escritas | 421 (contadas por texto, no corridas) |
| Scripts de Blender | 66 |
| Peso de `assets/` | 2,4 GB, con las fuentes de trabajo (no es lo que pesa el juego) |
| Commits | 1267, desde el 17/7/2026 |

Rendimiento, del informe [OPTIMIZACION_24-12](../sistemas/OPTIMIZACION_24-12.md) (24/12, Mac M4 Pro, 1920×1080, pantalla de 120 Hz):

| Escena | Trabajo por cuadro | A 60 cuadros hay |
|---|---|---|
| POR LA PATRIA | 1,6 a 2,8 ms | 16,7 ms |
| CICLO, en la pista | 2,8 a 3,1 ms | 16,7 ms |
| LAS ISLAS | 3,0 ms | 16,7 ms |
| Poder RASANTE | 4,8 a 4,9 ms | 16,7 ms |

No se encontraron fugas de memoria en ningún modo.

## Lo que todavía no se sabe

- **Windows no se midió.** A alguien le anduvo lento y la causa no se conoce ([OPTIMIZACION_24-12](../sistemas/OPTIMIZACION_24-12.md)).
- Los controles nuevos se probaron con mandos simulados ([CHANGELOG](../../CHANGELOG.md) 0.35.0).
- ARQUITECTURA.md tiene números de agosto: para las cifras vale esta página.

---

## Glosario para explicar sin tecnicismos

| Palabra | En criollo |
|---|---|
| Electron | Un navegador disfrazado de programa |
| Canvas | Una hoja donde el código pinta cada cuadro |
| WebGL | Pedirle a la placa de video que pinte ella |
| Hornear | Sacarle fotos al modelo 3D antes, para no calcularlo jugando |
| Mapa de normales | Una imagen que dice para dónde mira cada píxel, para poder iluminarlo |
| DEM | Un mapa donde cada punto es una altura |
| Commit | Un cambio guardado, con su fecha |
