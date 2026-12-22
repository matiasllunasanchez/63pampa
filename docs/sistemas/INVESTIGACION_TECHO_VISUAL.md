# Investigación: hasta dónde puede mejorar Rasante visualmente (22/12/2026)

Pedido de Matías: "investigar un poco hasta qe punto podria mejorar el juego visualmente aunque se sacrifique el pixelart
de hoy". Es investigación y muestras quietas: no se cambió nada del juego.

## Respuesta corta

- **Puede mejorar mucho, y casi todo el salto sale de la luz, el cielo y el agua.** Sacar el píxel suma poco encima de eso.
- **Conviene quedarse con el pixel art, pero más fino y parejo:** el mundo entero en una grilla de 960 × 540, con un mar y un
  cielo nuevos (dirección 2).
- **Pintado en HD y 3D completo son posibles**, pero cuestan mucho más arte o rendimiento y en este cuadro no se ven mejor.
- **Primer paso:** solo el mar nuevo, en el pasillo, al atardecer, con una opción apagada de fábrica.

## Las muestras

Todas usan el mismo cuadro: atardecer sobre el mar, Skyhawk de atrás, un Tipo 42 en el horizonte y el tablero de hoy.
Están fuera del repo, en la carpeta de notas de la sesión DEMO, subcarpeta `techo-visual/`: la hoja comparativa y cada
cuadro a 1920 × 1080.

| Muestra | Qué es real | Qué es maqueta |
|---|---|---|
| Hoy | Todo, sacado del juego en Electron. El buque es el del juego | La posición del buque, puesta a mano |
| 1 · Mismo píxel, mejor luz | Cielo, avión y tablero | El mar y el contraluz del buque |
| 2 · Píxel más fino | El tablero. Avión y buque salen de los modelos de Blender | Cielo, mar, luz y composición |
| 3 · Pintado en HD | Igual que la 2, horneado en alta | Lo mismo, con un filtro de pincelada |
| 4 · Todo en 3D | El tablero, y las mallas del avión y del buque exportadas de Blender | Escena, luz, cielo y mar en three.js, fuera del juego |
| 2, de noche | Igual que la 2 | Igual que la 2 |

**La comparación favorece a 2, 3 y 4 en una cosa:** estrenan cielo y la 1 conserva el de hoy. La 1 también podría llevar un
cielo nuevo.

El mar de las maquetas es un programa de la placa de video (un shader) que refleja el cielo, no una pintura.

## 1. Qué limita el aspecto hoy

**No es solo la grilla de 480 × 270.** Medido sobre las capas del cuadro real a 1920 × 1080, contando cada cuántos píxeles
de pantalla cambia el color:

| Capa | Tamaño de píxel más común en pantalla |
|---|---|
| Fondo del atardecer | 4 a 5 |
| Mar | 2 |
| Avión | 1 a 3 |
| Tablero | nítido, a la resolución de la pantalla |

1. **Conviven varios tamaños de píxel.** El mar ya se dibuja casi siempre en la grilla de 960 × 540, y el avión usa la hoja
   al doble (`render/hojaHd.js`). El fondo quedó más grueso. Es una causa probable de que "parezcan dos juegos".
2. **El mar casi no recibe luz de la escena.** Son puntos sobre un color oscuro: no refleja el cielo, y en el cuadro
   capturado el camino del sol no se ve.
3. **El fondo del atardecer no es de Malvinas.** `terrain_back/sunrise.png` es un desierto con pinos y montañas. En el juego
   asoman los pinos y los rayos pintados sobre los cerros. Afinar el píxel no arregla eso.
4. **El sol del fondo está pintado.** La luz del avión, el mar y el cielo se resuelven por separado.
5. **El mar es lo más caro del pasillo:** `drawSea` es el 27,9 % del tiempo de CPU (`RENDIMIENTO_21-12.md`). Agregarle
   detalle con el método de hoy lo empeora.

**Lo que no limita: los modelos.** El Skyhawk de Blender horneado a 1144 px sale limpio, con camuflaje, escarapelas y
bandera. El Tipo 42 también aguanta, aunque de cerca se nota simple: ventanas y torres son cajas.

## 2. Las cuatro direcciones

### 1 · Mismo píxel, mejor luz
- **Gana:** mar vivo que refleja el cielo, y el buque a contraluz.
- **Pierde:** nada del estilo. Sigue la mezcla de tamaños de píxel.
- **Se reusa:** todo.
- **Se rehace:** el dibujo del mar; conviene también el fondo del atardecer.
- **Rendimiento:** riesgo bajo.
- **Por etapas:** sí.

### 2 · Píxel más fino (recomendada)
- **Gana:** lo de la 1, más olas, nubes y siluetas con detalle, y un solo tamaño de píxel. Es la que menos choca con el
  tablero nítido sin dejar de ser pixel art.
- **Pierde:** parte del aire retro grueso.
- **Se reusa:**
  - los aviones: la hoja de cerca trae cuadros de 168 px, y en esta grilla hacen falta 143;
  - todos los modelos de Blender y los horneadores (`hornear_hoja.py` ya acepta `--escala`);
  - retratos, cartas, estampitas, tablero y papeles, sin tocarlos.
- **Se rehace:**
  - a mano o con herramienta: los nueve fondos de cielo;
  - con código: el mar, y las nubes, sierras y costa a la grilla nueva;
  - horneando de nuevo: buques, enemigos, tierra y restos al doble;
  - las explosiones que vienen de hojas dibujadas (`assets/world/explosions/`).
- **Rendimiento:** riesgo medio. Las hojas al doble ocupan cuatro veces más memoria.
- **Por etapas:** sí. Cada capa entra sola y el juego queda jugable siempre.

### 3 · Pintado en HD
- **Gana:** formas suaves y aspecto de ilustración.
- **Pierde:** la identidad de pixel art. Además, todo lo que quede en píxel desentona.
- **Se reusa:** los modelos de Blender y el tablero.
- **Se rehace:** todo lo de la 2, y también retratos, cartas, estampitas, álbum, explosiones, humo, vegetación y soldados.
- **Rendimiento:** riesgo alto en memoria. Cada cuadro del avión pasaría de 168 a unos 286 px: casi tres veces más. La hoja
  10 del poder RASANTE, de 94 MB, ya causó los tirones medidos el 21/12.
- **Por etapas:** mal. A mitad de camino se ven dos juegos.

### 4 · Todo en 3D en tiempo real
- **Gana:** cámara libre, luz coherente y giros sin cuadros horneados.
- **Pierde:** la silueta dibujada del avión. En la muestra es la opción donde peor se recorta contra el sol; se puede
  mejorar, pero hay que trabajarlo aparte.
- **Se reusa:** las mallas y lo hecho para LAS ISLAS, que ya vuela en 3D dentro de una imagen de baja resolución.
- **Se rehace:** el dibujo de todo el pasillo, los efectos y los materiales. Las olas de juego pedirían pruebas nuevas.
- **Rendimiento:** riesgo alto en PCs modestas.
- **Por etapas:** a medias. El mar 3D del pasillo ya se probó y quedó apagado por el salto que se ve al cruzar la costa
  (`PLAN_MEJORAS_3D.md`, P9).

## 3. Costo medido en la placa de video

Mac M4 Pro, solo la escena de la maqueta, promedio de 40 cuadros, sin el resto del juego:

| Escena | ms por cuadro |
|---|---|
| 480 × 270 | 0,7 |
| 960 × 540 | 1,5 a 2,1 |
| 1920 × 1080, mar con relieve | 17,5 a 19,5 |
| 1920 × 1080, mar con relieve y mallas | 18,3 a 21,4 |

- A 60 cuadros por segundo hay 16,7 ms para todo. Las dos últimas, así como están, no entran ni en esta Mac.
- La comparación no es solo de resolución: las de 1080 calculan además el relieve de la ola. Ninguna está optimizada.
- Pasar el mar a la placa de video **podría aliviar** la CPU. No está probado dentro del juego ni en Windows.

## 4. Referencias

| Dirección | Juego | Qué dice la fuente |
|---|---|---|
| 1 | [Sea of Stars](https://store.steampowered.com/app/1244090/) | Tienda: sistema de dibujo propio para "pushing the limits of 2D pixel-art games" |
| 1 y 2 | [REPLACED](https://store.steampowered.com/app/1663850/) | Tienda: pixel art con iluminación, profundidad de campo y efectos modernos |
| 2 | [Dead Cells](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-) | Su artista: modelos 3D simples dibujados muy chicos y sin suavizado. Es el método que ya usa Rasante |
| 2 y 4 | [Dave the Diver](https://store.steampowered.com/app/1868140/) | Tienda: combina píxel y 3D. También lo cuenta [Unity](https://unity.com/resources/dave-diver) |
| 3 | [Ori and the Blind Forest](https://store.steampowered.com/app/387290/) | Tienda: arte pintado a mano. [Airborn Studios](https://airborn-studios.com/projects/ori): personajes modelados en 3D y pasados a sprites |
| 4 | [Tiny Combat Arena](https://store.steampowered.com/app/1347550/) | Tienda: simulador de combate aéreo de aspecto estilizado |

**Barotrauma** ([tienda](https://store.steampowered.com/app/602960/)): la página confirma que es 2D, pero no habla de su arte.
No encontré una fuente oficial que explique su iluminación. Que el parecido con Rasante venga de los instrumentos y la
oscuridad es una impresión, no un dato.

## 5. Recomendación y orden

1. **El mar nuevo a 960 × 540**, en el pasillo, al atardecer y sin costa, con una opción apagada de fábrica. Es la prueba más
   chica que dice si la idea sirve.
2. Un cielo de atardecer propio del Atlántico Sur, que reemplace el desierto.
3. Los demás climas, de a uno.
4. Buques, enemigos y tierra horneados al doble.
5. Costa, nubes, sierras y explosiones a la misma grilla.

Para pasar del paso 1, se tiene que cumplir:
- que el mar en movimiento no titile;
- que se lean igual de bien que hoy el avión, los misiles, las olas y los obstáculos;
- que `npm run agua` siga en verde: la ola que se ve tiene que ser la que choca;
- que en una PC con Windows no baje de los cuadros por segundo de hoy.

**El riesgo principal es la lectura.** El mar oscuro de hoy hace resaltar todo. En las maquetas, el camino del sol pasa justo
detrás del avión y le quita contraste.

## 6. Qué se verificó y qué no

**Verificado:** los cuadros de hoy, sacados del juego; el tamaño de píxel de cada capa; el horneado de Blender en alta; los
tiempos de la tabla; los textos de las tiendas y artículos citados.

**No verificado:**
- nada en movimiento: son cuadros quietos;
- nada de esto adentro del juego, ni en Windows o con una placa integrada;
- otros climas de día, costa, tierra, enemigos, misiles y explosiones;
- el consumo de memoria: es una cuenta por tamaño, no una medición;
- las capturas de los juegos de referencia: se leyeron los textos, no se compararon las imágenes.

## 7. Cómo se hizo

Se trabajó sobre una copia de `src/` y de `tools/blender/` en la carpeta temporal de la sesión. No se escribió en `src/`,
`tools/` ni `assets/`, no se usó generación paga y no se instaló nada. El código de las maquetas es descartable: sirve de
referencia, no para pegarlo en el juego.

## 8. La prueba en movimiento (22/12/2026)

El paso 1 se construyó en una copia aparte, no en el juego. El módulo es `src/render/mar_nuevo.js` de la copia, en
`~/Library/Application Support/Claude/side-session-notes/local_b6473e24-5458-48f7-9bba-c30362b8fd21/mar-nuevo/`
(se juega con `jugar.js`; `F8` cambia entre el mar de hoy y el nuevo). Ahí está también el video comparativo.

| Condición | Resultado |
|---|---|
| Que no titile | Pasa en proporción a su contraste (0,19 a 0,36, contra 0,36 a 0,45 de hoy). En valor absoluto cambia más que hoy: tiene el doble de dibujo |
| Que se lea igual | Olas, lanchón y bote, mejor. Avión y misiles, igual. La sombra del avión se pierde cuando el mar de hoy la mostraba |
| `npm run agua` en verde | No está en verde, y hoy tampoco: con el mismo arranque directo fallan los mismos dos pasos en las dos versiones. La ola dibujada coincide con la que choca (0,12 px de media, 0,57 el peor) |
| Windows | Sin probar |

Tiempo por cuadro en una Mac M4 Pro, mismo vuelo, 3 pasadas (procesador y placa): hoy 12,7 a 13,5 ms de media; nuevo 5,9 a
6,7 ms. Peor cuadro: hoy 18,5 a 30,5 ms; nuevo 11,7 a 17,7 ms.

Solo cubre atardecer en mar abierto. Con costa, base o tierra a menos de 2.500 m vuelve el mar de hoy.
