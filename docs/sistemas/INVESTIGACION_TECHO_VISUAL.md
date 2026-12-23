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

## 9. Olas y obstáculos (22/12/2026)

Segunda vuelta, a partir de lo que dijo el autor: *"El problema con el agua son los obstaculos y las olas como obstaculos"*.
La copia nueva es `mar-nuevo-2/`, al lado de la anterior, con el video `mar_olas_y_obstaculos.mp4`.

**Qué había detrás.** El oleaje de fondo no hace daño, pero sube hasta unos 3,8 m: más que una marejada chica, que mata. Con
puntos no se nota; en la primera versión del mar nuevo, que es una superficie llena, las dos cosas se leían igual.

**Qué cambió** (solo dibujo: ni física, ni tamaños, ni aparición):

- El fondo se aplana al 30 % y pierde la espuma. Lo claro sobre el agua es una ola que choca, algo que apoya o la estela.
  Donde hay una ola, la superficie vuelve a ser la del choque (0,14 px de diferencia media, 0,55 la peor).
- Cada ola lleva cresta blanca, cara verde azulada y sombra al pie. La espuma se abre recién cuando ya pasó el avión.
- Barcos y lanchón llevan línea de flotación y reflejo oscuro, y una ola los tapa como mucho hasta 0,4 de su alto.
- El reflejo del sol se apaga alrededor de las olas y de los obstáculos.

**Desde cuántos metros se distingue**, atardecer, sobre la franja del sol, exigencia media. Mismo vuelo y misma semilla. Se
compara cada cosa con lo que la rodea; una ola cuenta cuando se le sigue la mitad del ancho.

| | A 6 m, hoy | A 6 m, nuevo | A 14 m, hoy | A 14 m, nuevo |
|---|---|---|---|---|
| Marejada chica (2,5 m) | 49 | 454 | 137 | 443 |
| Marejada (4,5 m) | 38 | 476 | 126 | 443 |
| Rompiente | 115 | 498 | 192 | 487 |
| Rebelde | 443 | 465 | 93 | 454 |
| Fragata | 40 | 70 | 90 | 160 |
| Lanchón | 70 | 130 | 130 | 190 |
| Globo | 60 | 110 | 50 | 240 |
| Helicóptero | 140 | 140 | 100 | 230 |
| Aves blancas | 210 | 210 | 150 | 210 |

Peor caso (ola con una fragata detrás, sobre el sol y ladeado, a 6 m): rompiente de 234 a 300, marejada de 37 a 256, fragata
de 40 a 70. La gigante, medida por sus bordes, queda pareja.

**Lo que no alcanza todavía:**

- La fragata a 6 m y contra el sol mejora, pero 70 m siguen siendo cerca de medio segundo.
- Las aves negras no se distinguen sobre el agua a 6 m en ninguna de las dos versiones. El Sea Dart no se pudo medir bien: queda detrás de la mira.
- El mar nuevo solo se prende al atardecer y en mar abierto. Nublado y de noche se ve el mar de hoy, y ahí las olas de hoy ya
  se distinguen de lejos (marejada de 4,5 m a 6 m de altura: 498 m nublado, 377 de noche).

**Pruebas:** unitarias 339 de 339, regresión 63 de 63. El fixture del agua no está en verde: fallan los mismos dos pasos (roce
de cresta y aviso por radio) en las dos versiones. Tiempo por cuadro en la M4 Pro: hoy 12,8 a 12,9 ms de media, nuevo 6,1 a 6,2.
Windows y placas integradas, sin probar.

## 10. Salpicaduras y contraluz (22/12/2026)

Tercera vuelta. El autor probó la copia anterior y pidió seguir: *"al cambiar el mar las particulas y demas efectos de
salpicadura deben mejorar y estar acorde"*. La copia es `mar-nuevo-3/`, con el video `mar_salpicaduras.mp4`.

**Qué desentonaba.** Todos los efectos de agua usaban blancos fríos de mediodía y se dibujaban con barras y cuadrados más
gruesos que el píxel del mar nuevo.

**Qué cambió** (solo dibujo, y solo con el mar nuevo prendido):

- **La estela** es espuma pintada en el agua, con su perspectiva y su inclinación. Incluye la raya del ala que corta.
- **Lo que cae al agua** (bombas, disparos, ola que rompe) levanta una columna de hebras y gotas, y deja un anillo de espuma.
- **Las gotas** de la rociada, el derrape y el roce son granos finos a contraluz: crema del lado del sol, gris en la sombra.
  Se inclinan con el mar.
- **Barcos, lanchón y aves negras** llevan encendido el filo de arriba, que mide lo mismo de lejos que de cerca.

El código nuevo está en `render/salpicadura.js`; la espuma que flota, en `render/mar_nuevo.js`.

**Desde cuántos metros se distingue**, con el mismo método que en la sección 9 (exigencia media, sobre la franja del sol):

| | A 6 m: hoy / antes / ahora | A 14 m: hoy / antes / ahora |
|---|---|---|
| Fragata | 40 / 70 / 130 | 80 / 160 / 190 |
| Lanchón | 80 / 130 / 210 | 130 / 190 / 280 |
| Aves negras | 0 / 0 / 100 | 20 / 40 / 130 |

Las olas, el globo, el helicóptero y las aves blancas quedan igual o apenas mejor. En el peor caso (fragata detrás de una ola,
sobre el sol y ladeado, a 6 m) la fragata sigue en 70 m.

**Tiempo por cuadro** en la M4 Pro, a ras y con bombas y disparos cayendo: hoy 15,4 a 15,7 ms de media, nuevo 9,9 a 10,1. Con
el procesador frenado cuatro veces: hoy 36,2, nuevo 27,4. Windows y placas integradas, sin probar.

**Pruebas:** unitarias 339 de 339 y regresión 63 de 63 (esta, antes de un último ajuste al grosor de la estela). La ola
dibujada contra la que choca: 0,14 px de diferencia media y 0,82 la peor; la malla del mar no se tocó. El fixture del agua no
se volvió a correr. Quedan sin cambiar la bruma de los bancos y las gotas del vidrio.

## 11. El agua que sube (22/12/2026)

El autor probó la copia 3 y mandó fotos de un ekranoplano a ras: *"el agua deberia elevarse quizas ?"*. La copia es
`mar-nuevo-4/`, con el video `mar_agua_que_sube.mp4`.

**Qué cambió** (solo dibujo): detrás del avión hay dos cortinas de rocío. Nacen finas bajo las alas, suben hasta unos 2 m, se
abren y se deshacen. Son más fuertes cuanto más bajo se vuela y crecen a fondo y en el derrape. Se dibujan con el mar
(`pintaParedes`, en `render/mar_nuevo.js`), detrás del avión y por debajo de los obstáculos. Alto y apertura: `MAR.pared`.

**No tapan lo que viene.** A 3 m de altura, las distancias a las que se distingue cada cosa son iguales con y sin cortinas
(exigencia media, sobre el sol y de costado).

**Pruebas:** unitarias 339 de 339 y regresión 63 de 63. Tiempo por cuadro en la M4 Pro, a ras: hoy 15,8 ms de media, nuevo 9,7.
Con el procesador frenado cuatro veces: hoy 38,8, nuevo 32,4, con un único cuadro suelto de 159 ms sin explicar. Windows, sin probar.

## 12. El cielo del atardecer (22/12/2026)

Copia `mar-nuevo-5/`, con el video `cielo_atardecer.mp4`. Reemplaza el fondo de desierto (`sunrise.png`) por uno propio. Se
mantiene el naranja encendido que el autor pidió el 11/12.

**Qué cambió** (solo dibujo, y solo con el cielo `dusk` y el mar nuevo prendido):
- `render/cielo_nuevo.js`: fondo, sol bajo y bancos de nubes, a la grilla de 960 × 540. Se hornea una vez en la placa de video;
  por cuadro son unos pocos `drawImage`. No usa imágenes de archivo.
- Las sierras pasan a esa grilla y quedan a contraluz.
- La bruma de los costados es cálida y más floja: la primera versión teñía la espuma de las olas.
- El destello sigue al sol cuando el mundo se ladea.
- El globo lleva el filo encendido, como los barcos.

También se ve sobre tierra, aunque el suelo es el de hoy.

**Distancias a 6 m, exigencia media, contra el sol (copia 4 → copia 5):** fragata 130 → 300 m, lanchón 210 → 320, aves negras
100 → 110, helicóptero 160 → 150, rebelde 465 → 476, marejada chica 410 → 487. **El globo baja de 110 a 30**: a la vista se lee,
pero la medición lo compara con un entorno que junta cielo claro y mar oscuro. Queda por confirmar jugando.

**Pruebas:** unitarias 339 de 339 y regresión 63 de 63. Tiempo por cuadro en la M4 Pro, a ras: hoy 16,1 ms de media, nuevo 11,2.
Con el procesador frenado cuatro veces: hoy 43,2, nuevo 31,3 (269 cuadros). La Mac estaba indexando archivos durante la medición,
así que vale la comparación y no el número suelto. Windows, sin probar.

## 13. El agua según la velocidad (22/12/2026)

El autor aprobó el atardecer y pidió que el agua *"deberia variar segun la velocidad, alargarse con mas velocidad, achicarse y
acortarse con menos"*. Copia `mar-nuevo-6/`, con el video `agua_velocidad.mp4`.

Las cortinas, la estela y las gotas salen de una sola tabla, `AGUA_VEL` (`render/mar_nuevo.js`), y cambian de corrido:

| | 190 km/h | 590 km/h | 990 km/h |
|---|---|---|---|
| Largo de las cortinas | 3,6 m | 10,5 m | 25 m (pasa la cámara) |
| Alto | 0,55 m | 1,6 m | 2,7 m |
| Apertura de la V, por metro | 0,36 | 0,28 | 0,21 |

La altura de vuelo sigue mandando igual que antes: más bajo, más agua. **Pruebas:** unitarias 339 de 339 y regresión 63 de 63. A
fondo y a ras, en la M4 Pro: hoy 16,8 ms por cuadro, nuevo 11,1 (269 cuadros). Windows, sin probar.

## 14. La tierra (22/12/2026)

El autor pidió mejorar la tierra *"de la misma forma que mejoramos el mar"* y después la unión con el agua, un *"pixel art prolijo
fino"* que no parezca un juego de PlayStation 1, y tierra y pedazos de arbusto volando al pasar al ras. Copia `mar-nuevo-7/`, con el
video `tierra_nueva.mp4`. Como el mar nuevo, solo se ve en el atardecer; los demás climas y la base siguen con el suelo de hoy.

- **Suelo:** una malla con relieve, pasto, turba, piedra, arena y charcos. Cada material usa ocho colores elegidos a mano, y las
  manchas miden siempre lo mismo en pantalla, cerca o lejos (`RAMPA` y `racimo`, en `render/tierra_nueva.js`).
- **Acantilados:** la roca se dibuja sobre la misma pared con la que se choca. No cambian ni el choque ni la aparición de obstáculos.
- **Unión con el agua:** espuma, sombra y reflejo al pie de la roca, piedras mojadas, rompiente en la playa y agua que salta donde
  la ola gigante pega contra la pared.
- **Al pasar al ras:** polvo a los costados, terrones, pedazos de arbusto y briznas (`render/piezas_nuevas.js`).
- **Si la placa de video no puede con el dibujo nuevo,** el juego vuelve solo al de siempre. Se vio al fallar una prueba.

**Tiempo por cuadro, media en la M4 Pro, misma corrida:**

| | Hoy | Nuevo |
|---|---|---|
| Tierra a ras | 42,5 ms | 6,6 ms |
| Tierra a media altura | 39,7 ms | 6,0 ms |
| Acantilados | 22,8 ms | 7,6 ms |
| Costa | 30,0 ms | 7,1 ms |

La máquina estaba ocupada con otras pruebas: vale la comparación y no el número suelto.

**Obstáculos:** en las capturas se leen todos. La medición de contraste es dispar: mejoran el soldado, el cañón antiaéreo y el
lanzamisiles de hombro; bajan el globo de cerca (de 54% a 2%), la bandera, los postes y el helicóptero. Queda por confirmar jugando.

**Sin probar:** Windows, placas de video integradas, niebla y el paso de la base a la tierra nueva.

**Pruebas:** unitarias 339 de 339 y regresión 63 de 63. Después de la regresión solo cambió el color de las piedras al pie del
acantilado.

Con el procesador frenado cuatro veces, media por cuadro, hoy → nuevo: tierra a ras 76,3 → 16,2 ms; media altura 70,7 → 16,0;
acantilados 47,1 → 20,9; costa 74,3 → 16,7.

## 15. En el juego, apagado (22/12/2026)

El autor pidió pasarlo al juego. El mar, el cielo y la tierra nuevos ya están en `src/`, **apagados de fábrica y sin commitear**. Se
prenden en OPCIONES → Video → **UPGRADE** (`rasante_upgrade2`, prendido de fábrica desde el 23/12), al instante y sin reiniciar.

**UPGRADE junta todas las mejoras visuales nuevas** (el autor: *"encapsulemos todo lo nuevo"*, *"que vayamos agregando acá"*). Hoy
son tres: mar, cielo y tierra. La lista está en `core/upgrade.js`; la próxima mejora se anota ahí y no lleva una opción propia.

- **Archivos nuevos:** `core/upgrade.js` y, en `src/render/`, `mar_nuevo.js`, `cielo_nuevo.js`, `tierra_nueva.js`, `piezas_nuevas.js` y `salpicadura.js`.
- **Archivos tocados:** `core/geografia.js`, `data/strings.js`, `game.js` y, en `render/`, `atardecer`, `colinas`, `enemies`,
  `islas`, `marco`, `nubes_cielo`, `paredes`, `plane`, `rocio`, `sierras` y `world`. Las sondas de las copias no pasaron.
- **Apagado, el juego se ve igual que antes:** 28 capturas con la misma semilla (atardecer, tormenta, noche y nublado, sobre mar,
  costa y tierra) salieron idénticas a las de antes del cambio.
- **Pruebas:** unitarias 339 de 339, regresión 63 de 63, `feel`, `cine`, sintaxis y los dos lints en verde. `smoke` y `libro` fallan,
  con los mismos errores que ya daban sin este cambio.
- **También se probó prendido** con la cabina en primera persona. Siguen sin probar Windows, las placas integradas, la niebla y la
  salida de la base.

## 16. De principio a fin (22/12/2026)

El autor: *"EL mar debe ser UNO SOLO DURANTE TODA LA PARTIDA"*, *"todas las mejoras habladas están de principio a fin en la misión"*. Lo
nuevo andaba solo al atardecer y lejos de la base; por eso cambiaba el agua después del despegue y al entrar en una tormenta.

- **Un juego de colores por clima** (`render/climas_nuevos.js`): atardecer, amanecer, claro, sol, nublado, tormenta, noche y luna. El mar,
  la tierra, el cielo, las sierras, la bruma y la espuma salen de ahí. Cuando un frente cambia el cielo en vuelo, se funden con él.
- **El cielo** se hornea una vez por clima y quedan guardados tres. El de tormenta se prepara antes de que llegue el frente. De noche
  está la luna grande; con nublado y tormenta no hay astro.
- **La base**: el suelo nuevo llega hasta la pista. El pasto no crece encima y del cemento no saltan terrones. Los números salen
  de `data/runways.js`.
- **La salpicadura al morir**: la estela quedaba quieta donde había desaparecido el avión. Ahora se va para atrás con el agua
  y se deshace sola en menos de un segundo, aunque en esa muerte el mundo se frene (`estelaAtras`, en `systems/vuelo.js`). Vale también
  con UPGRADE apagado, y tiene su prueba en `tools/regresion.mjs`.
- **Recorridas:** las seis salidas del libro, tres etapas del tutorial, CICLO y PATRIA, más cuatro corridas a los saltos por la geografía sorteada:
  2.540 cuadros mirados, ninguno con el dibujo viejo. Un frente de tormenta entero, 750 cuadros, tampoco.
- **Tiempo por cuadro** (M4 Pro, mediana, viejo → nuevo): base al atardecer 11,9 → 5,6 ms; base en el campo 26,4 → 4,7; tormenta 13 → 5,3;
  campo de noche 28,9 → 5; costa 22,7 → 4,9.
- **Cuándo se aplica:** desde OPCIONES → Video, antes de una misión, en el acto y sin reiniciar el juego. Desde la pausa no cambia el
  mundo a mitad de vuelo: un aviso ofrece REINICIAR MISIÓN o SEGUIR ASÍ, y si se sigue queda para la próxima (`UPGRADE.pedido` y `on`,
  en `core/upgrade.js`; se igualan en `reset`, de `game.js`). En CONTRARRELOJ el aviso no ofrece reiniciar, como la pausa.
- **Afuera:** LAS ISLAS, que es otro mundo en 3D. Siguen sin probar Windows y las placas integradas.
