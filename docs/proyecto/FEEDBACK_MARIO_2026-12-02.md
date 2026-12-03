# Feedback de Mario — 02/12/2026

Lo pasó Matías el 2/12, después de que Mario jugara la 0.10.x. Primero va **lo que dijo, tal cual**. Después, punto
por punto: **cómo está hoy** (relevado en el código, con archivo:línea), **qué propongo** y **qué falta decidir**.

Lo que dice "conocimiento general" no sale del repo: es como funciona Electron/Chromium en general y hay que
probarlo antes de darlo por hecho.

Esfuerzo: **S** = un rato · **M** = una tarde · **L** = varios días o tiene riesgo.

---

## El feedback, tal cual llegó

1. Casi cualquier juego tiene un selector de resolución, me piden que tiene que tener esto.
2. Sincronización vertical debería tener un boolean o algo así.
3. Si quiero que esté full screen, o ventana o borderless.
4. La parte de sticks no es gradual: si usás el stick analógico es lo mismo si vas UN POQUITO a un lateral o completo. Debería usar el analógico, para los dos ejes o sticks.
5. El botón de continuar debería coincidir con lo que estoy indicando yo al juego.
6. Quitemos el momento donde se abre la pausa y te muestra los controles; que simplemente mencione que apretando START se pueden ver los controles, y listo.
7. Velocidad de caída máxima más rápida (pruebo 30% por ahora).
8. El tutorial debe ser más claro con esquivar las olas, con Pichón también, porque probablemente el Turco no sea claro.
9. Textos donde diga "rasante:", que sea natural.
10. Nombres de piruetas en pantalla cuando las hacés bien.
11. Debe quedar claro que hay más piruetas. El texto no es claro.
12. No queda claro que el personaje principal sos vos (TERO): pensó que el jugador era PICHÓN. Que quede claro que te hablan a vos los dos y que sos Tero.
13. Revisar el modo rasante: quizá cambiar el botón al gas, o si no probar con L1/LB. Dejarlo anotado para revisar, pero definitivamente cambiar el botón de rasante.
14. CONCENTRACIÓN y CONCENTRACIÓN EXTREMA (en vez de MOMENTUM y MOMENTUM X2), a ver cómo queda.
15. El tutorial debería ser más claro al explicar que hay 2 cargas. Y las cargas deben recargarse secuencial y no paralelas.
16. Antes de esquivar los globos: si estás muy alto los esquivás sin hacer nada. El tutorial debería pedirte bajar a una altura considerable y, hasta no mantenerte ahí, no sigue ni aparecen los globos.
17. "Ráfagas cortas: el cañón se traba" → aclararlo: "hacé ráfagas cortas o el cañón eventualmente se trabará".
18. El domo de cercanía confunde: no se sabe si tengo que tirar la bomba dentro del domo. Durante el juego no queda claro cuándo tirar la bomba (en el tutorial sí). Quizá la caída hoy no aporta nada, y se puede usar para marcar con colores distintos la cercanía y saber CUÁNDO soltar, además de la marca circular del barco.
19. Que la mira se desacople un poco del avión: si soltás el stick se centra, si lo movés poquito queda como ahora, y si te vas al extremo la mira va un poco más allá. Usar el analógico, y que el stick controle la mira más allá del centro de la nave para poder apuntar un poco más lejos.
20. "Para lo que sigue" en el tutorial no queda claro: ver dónde aparece y qué quiere decir (creo que está en pantalla, no en diálogo).
21. El cuadrado rojo no queda claro que es un misil, y es feo. De frente no se sabe si viene un avión o un misil. Te llena la pantalla de cosas que no se entienden.

Aparte, el mismo día: **"ISLA se rompe"**, sin detalle. Queda abierto hasta tener qué se rompe, en qué modo y el `rasante.log` de quien lo vio.

---

## Resumen y orden sugerido

| # | Punto | Esfuerzo | ¿Decisión tuya antes? |
|---|---|---|---|
| 17 | Texto del cañón | S | No |
| 20 | "Para lo que sigue" | S | No |
| 9 | Textos "Rasante:" | S | No |
| 6 | Sacar la pausa automática del tutorial | S | No |
| 14 | MOMENTUM → CONCENTRACIÓN | S | Sí: el nombre en inglés |
| 7 | Caída 30% más rápida | S | Sí: qué caída (ver abajo) |
| 5 | Botón de continuar | S–M | No |
| 16 | Globos: bajar antes | S–M | No |
| 8 | Olas con Pichón | S–M | Sí: si vuelve el paso de olas |
| 11 | Que hay más piruetas | S | No |
| 12 | Que sos Tero | M | Sí: cómo presentarlo |
| 15 | Explicar las 2 cargas | M | No (la recarga ya es secuencial) |
| 10 | Nombre de la pirueta "bien hecha" | M | Sí: qué es "bien hecha" |
| 4 | Sticks analógicos | M | No |
| 3 | Borderless | M | No |
| 2 | VSync | M | No |
| 1 | Resolución | M | Sí: qué ofrecer |
| 21 | Misil de frente | M–L | Sí: el dibujo |
| 18 | Cuándo soltar la bomba | M–L | Sí: el código de colores |
| 13 | Botón del rasante | L | Sí: el botón y el diseño |
| 19 | Mira desacoplada | L | Sí: qué deja de hacer el stick derecho |

Sugiero hacer primero los **S sin decisión** (textos, pausa, globos), porque salen juntos en una versión. Después los
de **mandos** (4, 5, 19, 13), que conviene pensar como un solo cambio: todos tocan el stick derecho o el mapa de botones.

---

## A. Pantalla y opciones

### 1. Selector de resolución — M
**Hoy.** No hay selector. El juego dibuja siempre en una grilla interna fija: el mundo en 480×270 (`src/render/ctx.js:17`)
y el buffer del canvas en 960×540 (`ctx.js:24`, `SC = 2`). Después se estira a la pantalla con un factor **entero**
(`ajustarEscala`, `ctx.js:107-157`, el `k` de `ctx.js:142`). El 3D también tiene un tamaño interno fijo
(`src/legacy/three-world.js:88-89`). Por eso en tu Mac (3024×1964) quedan márgenes negros.

**Propuesta.** No conviene cambiar la resolución *interna*: toda la geometría y el HUD están en esa grilla
(`ctx.js:10-15`). Sería reescribir el render. Lo que sí se puede ofrecer, y es lo que el jugador espera ver, es una fila
**RESOLUCIÓN** en OPCIONES → PANTALLA con:
- **AJUSTAR (pixel perfecto)**: lo de hoy, escalón entero, con márgenes si no da justo.
- **AJUSTAR (llenar)**: escala fraccionaria. Llena la pantalla, con píxeles un poco desparejos.
- **En VENTANA**: tamaños fijos 960×540, 1280×720, 1920×1080, 2560×1440. Cambia el tamaño de la ventana (`win.setSize`
  en `electron/main.js`).

**A decidir.** ¿Te sirve este enfoque (escala, no resolución interna real)? ¿Ponemos "llenar" como default en pantalla
completa? Hoy tu elección fue mantener el escalón entero.

### 2. Sincronización vertical — M
**Hoy.** No hay opción ni límite de FPS. El juego corre con `requestAnimationFrame` (`src/game.js:11475`), que va al ritmo
del monitor: a 60, 120 o 144 Hz. El paso de tiempo tiene tope de 33 ms (`game.js:11157`), así que por debajo de ~30 FPS
el juego se pone lento en vez de saltar. `electron/main.js` no tiene ninguna opción de Chromium sobre vsync.

**Propuesta (conocimiento general, a probar).** Una fila **VSYNC SÍ / NO** que, en NO, arranque Electron con
`--disable-gpu-vsync` y `--disable-frame-rate-limit`. Estas opciones se pasan **antes** de que arranque la app, así que:
- se guardan en un archivo en userData, como ya se hace con `monitor.json` (`main.js:31-46`);
- la fila avisa "SE APLICA AL REINICIAR".

Cuidado: sin vsync el juego puede dibujar sin freno y calentar la GPU. Conviene sumar un tope (p. ej. 240 FPS) en el loop.

### 3. Completa / Ventana / Sin bordes — M
**Hoy.** La fila PANTALLA tiene COMPLETA y VENTANA (`game.js:4337-4339`). En Mac usa la pantalla completa "simple"
(`main.js:87`, `setSimpleFullScreen`) y en Windows la normal (`main.js:72`).

**Propuesta.** Sumar **SIN BORDES**: ventana sin marco del tamaño exacto del monitor. En Electron el marco no se puede
sacar con la ventana ya creada (conocimiento general), así que hay que **recrear la ventana** al elegirla, o crearla
siempre sin marco. También hay que tratarla como "completa" para el HUD (la clase `pantalla-completa`, `main.js:116-121`).

**Ojo (conocimiento general, a confirmar con Mario).** En Windows, la pantalla completa de Electron ya es "sin bordes":
no existe la exclusiva. Puede que lo que molesta sea el alt-tab o el segundo monitor. Vale la pena preguntarle qué
esperaba que cambiara.

---

## B. Mandos

### 4. Sticks analógicos — M
**Hoy.** Es así, Mario tiene razón:
- **Stick izquierdo: digital en los dos ejes.** Pasado el 35% de recorrido vale 1, si no 0 (`src/core/input.js:732`
  `AX_DZ = 0.35`; `input.js:940-941` para los costados y `input.js:926` para arriba/abajo).
- **Stick derecho: analógico** (`input.js:1053-1055`), pero con zona muerta sin re-escalar: pasado el 35% salta de 0
  a 0,35, no arranca suave.

**Propuesta.**
- Que el stick izquierdo mande el **valor real** (–1..1) a los costados y a arriba/abajo. El vuelo ya suma un eje
  analógico para el rolido (`src/core/aero.js:108`), así que la cuenta lo soporta.
- Zona muerta **radial y re-escalada** (p. ej. 12%): el valor empieza en 0 al salir de la zona y llega a 1 al fondo.
- Los combos que hoy dependen de "toques" (el tonel = dos toques rápidos al mismo lado) siguen detectando el toque al
  pasar el 50%: no se rompen.
- Verificar en Node contra el integrador, no piloteando (memoria del proyecto).

### 5. El botón de continuar — S–M
**Hoy.** Hay dos cajas distintas:
- **Las láminas del tutorial y los avisos** (la caja que congela el juego) muestran una **tecla o botón en blanco, sin
  símbolo** (`src/render/glifos.js:197-217`, `teclaGenerica`). Eso sugiere "cualquier botón", pero en el mando solo
  aceptan **✕/A** (y ▢/X en la lámina) (`input.js:848-858`). En teclado, cualquier tecla sirve.
- **La caja de la historia** sí muestra el botón correcto por mando: → / ✕ / A (`src/render/screens.js:1407`).
- **El cuaderno** muestra siempre una flecha de teclado, aunque juegues con mando (`screens.js:1338-1356`).

**Propuesta.** Una sola regla: el aviso de continuar **dibuja el botón real** según lo último que tocaste. ✕ en
PlayStation, A en Xbox, ENTER (o la tecla que corresponda) en teclado. Se reusa `padTexto` y `glifosDe`, que ya existen.
Arreglar también el cuaderno.

### 13. El botón del modo rasante — L
**Hoy.** El poder RASANTE **no tiene botón para lanzarlo**:
- Se arma solo tras 4 s de vuelo PERFECTO.
- Cada vez que apretás **arriba** (W / stick izquierdo ↑, que desde la 0.10.0 es SUBIR) con la aguja en el azul suma
  una letra.
- Se dispara solo al cerrarse la racha (`src/systems/aguante.js:111-129`, `src/systems/flight.js:677-685`).
- La tecla 5 / L3 solo lo corta (`input.js:585`, `input.js:980`).

O sea: **el "botón del rasante" hoy es SUBIR**. Desde que W pasó a ser subir, apretar para acertar la aguja también te
hace subir. Probablemente eso es lo que se siente mal.

**Opciones.**
- **a) El GAS (LT / SHIFT izq).** Es el más natural en lo que se dice: "gas cuando la aguja pasa por el azul", como era
  antes del cambio de mandos. Choca con los combos que usan LT: freno y cobra con LT + stick der ↑, y subir y bajar
  vertical (`input.js:992`, `input.js:1038`). Habría que contar el **toque** de LT, no el mantenido, y ver que no dispare
  la cobra.
- **b) L1/LB.** Hoy es CONCENTRACIÓN (momentum) (`input.js:959`) y la mitad de la eyección (L1+R1). Moverlo obliga a
  mover el momentum.
- **c) R1/RB.** Está libre en vuelo (`src/render/mando.js:32` "RB sin uso por ahora"); solo forma parte de la eyección.
  Es la opción con menos choques.

**Propuesta.** Probar **c) RB** primero, porque no le quita nada a nadie, y **a) el gas** como segunda prueba. Dejar
SUBIR solo para subir.

**A decidir.** ¿El botón solo acierta la aguja, o además vuelve a ser "lanzar" el poder (hoy es automático)?

### 19. La mira desacoplada del avión — L
**Hoy.** Con mando, la mira está **fija delante del avión**: solo se corre con el cabeceo (`src/render/plane.js:1630-1658`;
`input.js:1047-1049` dice que "antes este stick movía la mira… se sacó"). Solo el mouse la suelta. Las balas van al
avión, con un auto-apuntado vertical al blanco aéreo más cercano (`flight.js:955-985`).

**Propuesta (lo que describe Mario).** El stick derecho **corre la mira desde el frente del avión**, en proporción:
- **suelto**: la mira vuelve al centro (la vuelta animada ya existe, `MIRA_VUELVE`, `plane.js:226-227`);
- **poquito**: casi donde está hoy;
- **a fondo**: un poco más allá del avión, con una curva (p. ej. desplazamiento ∝ valor², hasta N metros).

Las balas apuntan a esa mira, como con el mouse.

**El problema.** Hoy el stick derecho ya hace cinco cosas: **X** = rolar, **Y** = mirar, **▼ sostenido** = mira de
bomba, **▲ + LT** = freno/cobra, y los toques arman piruetas (`input.js:992`, `input.js:1011`, `input.js:1053-1061`).
Para que mueva la mira hay que sacarle algo.

**A decidir.** ¿Rolar pasa a otro lado (los gatillos, o Q/E del mando)? ¿O la mira se mueve solo en un modo (p. ej.
mientras mantenés R1)? Es el cambio más grande del feedback. Conviene decidirlo junto con el 13: los dos reparten
los mismos botones.

### 6. La pausa que se abre sola con los controles — S
**Hoy.** Es un paso fijo de la etapa 1 del tutorial, `TUT1_PAUSA` (`src/data/tutorial.js:114-115`). Abre la pausa en
CONTROLES (`game.js:7157-7163`) y para seguir hay que cerrarla. Sale **cada vez** que se juega la etapa.

**Propuesta.** Sacar el paso. En su lugar, una línea de radio que no frene el juego: "Si te olvidás algo, con START ves
todos los controles" (y su versión con ESC en teclado). Además, que quede en los consejos del final de la etapa, que ya
dicen "En PAUSA → CONTROLES están todos los botones" (`tutorial.js:303`).

---

## C. Vuelo

### 7. Caída máxima un 30% más rápida — S
**Hoy.** En el modo de la app (GAS MODO SUAVE·MANTENER) hay **dos caídas distintas**:
- **Sin sostén, sin tocar nada** (`src/data/tuning.js:2839`, `VERT_SOSTEN`). Planea a **3,4 m/s** (`CAIDA`) durante 7 s y
  después acelera hasta **16 m/s** (`PICADA`) (`flight.js:190-195`).
- **Picando a mano** (S / stick abajo): tope de **15 m/s** a ras del mar (20 × 0,75; `VERT_STICK.TOPE`, `tuning.js:2818`;
  `topeBaja`, `flight.js:37`).

Encima de las dos hay un tope general de **20 m/s** a ras del mar (`flight.js:215`).

**Propuesta.** Si lo que se siente lento es **picar a mano**, subir `VERT_STICK.TOPE` de 0,75 a ~0,98 (+30%). Si es la
caída sola, `CAIDA` 3,4 → 4,4 y `PICADA` 16 → 20,8. En los dos casos hay que subir el tope de 20 (si no, corta en 20).
Las pruebas automáticas vuelan en otro modo (NORMAL) y no lo cubren: verificar simulando en Node.

**A decidir.** ¿Cuál de las dos caídas? (Supongo que la picada a mano, pero no lo sé.)

### 10. El nombre de la pirueta cuando la hacés bien — M
**Hoy.** El nombre **ya sale**, pero **al empezarla**, no al terminarla bien: un cartel abajo al centro
(`src/systems/moves.js:72-79`). No existe "bien hecha": esquivar depende de la pirueta en curso y del azar
(`src/core/esquive.js:10-14`, tope 75%). Cuando esquivás de verdad un misil hay puntos y sonido, pero **ningún cartel**
(`src/systems/collision.js:649-656`, `collision.js:753-755`). Solo los impactos esquivados dicen "ESQUIVADO"
(`src/systems/damage.js:91-96`).

**Propuesta.**
- Mover el cartel al **final** de la pirueta y hacerlo más grande, con el nombre.
- Si durante la pirueta esquivaste algo (misil, bala, globo), el cartel dice **"TONEL · ¡ESQUIVADO!"** en color de
  acierto.
- Si la hiciste en el aire sin nada, solo el nombre, más chico.

Así "bien hecha" = "te salvó de algo", que ya se puede medir.

**A decidir.** ¿Te sirve esa definición de "bien hecha"?

### 21. El cuadrado rojo del misil de frente — M–L
**Hoy.** Es el **AIM-9 que viene de frente**, visto de lejos (`src/render/aim9.js:241-266`):
- un cuadrado rojo semitransparente, un aro que late y un núcleo naranja;
- durante 1,5 s de aviso es solo eso, quieto;
- después crece la ojiva y llega en 1 s (`tuning.js:2647`).

Los misiles de tierra o de buque son distintos (disco con aletas y humo, `game.js:9128-9152`). Un avión de frente es
su dibujo más una barra de vida roja (`src/render/world.js:2492-2511`). No hay tope: puede haber varios cuadrados a la
vez (hasta 4 misiles de cola, más los de frente).

**Propuesta.**
- **Sacar el cuadrado.** Que el misil de frente se vea como misil desde el principio: la silueta chica de la ojiva con
  aletas, y un **humo** detrás que crece.
- Para el aviso, un **rombo/chevrón de amenaza** en el borde con la palabra **MISIL** la primera vez (después solo el
  ícono). Los aviones de frente, sin ese aviso, así se distinguen.
- Limitar a **un aviso por misil** y que se apague apenas se ve el misil, para no llenar la pantalla.

**A decidir.** Es dibujo: conviene una prueba visual antes de cerrarlo.

---

## D. La bomba

### 18. El domo y cuándo soltar — M–L
**Hoy.**
- **El domo** es la zona de la **defensa cercana del buque** (Sea Cat 700 / Sea Wolf 600; `src/render/seawolf.js:26-71`,
  `src/data/defensas.js:32-33`). Significa "de acá en adelante, te tiran". **No tiene nada que ver con la bomba**, pero
  Mario lo leyó como "zona donde tirarla".
- **Cuándo soltar**, en misiones: los corchetes se ponen verdes con "EN LA MIRA" cuando la altura está bien
  (`src/render/blanco.js:401-488`). La mira redonda ámbar titila sobre el barco solo cuando ya es el momento
  (`blanco.js:550-563`). Además se ponen ámbar la barra de arriba, el estante de bombas y el altímetro
  (`src/render/hud.js:136-151`). Puma lo canta por radio (`src/systems/blanco.js:721-740`).
- **El semáforo** (rojo LEJOS / amarillo PREPARATE / verde ¡SOLTÁ! / TARDE) **ya no se dibuja**: lo sacaste el 25/11
  (`render/blanco.js:500-501`).
- **"La caída"** que nombra Mario es la **curva de la bomba** que se ve mientras mantenés la mira de bomba
  (`src/render/trayectoria.js`). Hoy es **blanca** si no pega y **ámbar titilando** si es el momento.

**Propuesta: que la curva sea el semáforo.** Ya está en la pantalla y apunta al buque, así que no suma nada nuevo:
- **gris**: la bomba no llega o cae lejos;
- **amarillo**: te faltan ≤ 2,5 s para la ventana (`PREVIA_S`, `src/data/blanco.js:54`);
- **verde, titilando**: ¡soltá! (hoy es ámbar);
- **rojo**: te pasaste.

El aro del punto de impacto, del mismo color. Los umbrales ya los calcula el juego (`systems/blanco.js:585-606`,
`754-775`): es solo pintar.

**Y el domo:** cambiarle el sentido visual. Por ejemplo, rótulo **"DEFENSA"** la primera vez y color **rojo/naranja
de peligro** en vez de celeste. Así no se confunde con "zona buena".

**A decidir.** El código de colores. Ojo: hoy el ámbar es "listo" en todo el HUD (barra, estante, altímetro). Si la
curva pasa a verde, conviene pasarlo todo a verde, o dejar todo en ámbar y usar el verde solo para "en la mira".

---

## E. Tutorial

### 8. Esquivar las olas, con Pichón — S–M
**Hoy.** **No hay un paso que enseñe a esquivar olas.** `TUT1_OLAS` se sacó por pedido tuyo (`tutorial.js:138-139`:
"la parte de VIENEN OLAS no hace falta"). Lo único que se dice es el aviso del **Turco** en el paso del rasante: "¡OJO!
Si la tocás a esa velocidá, te hace pingo. Así que cuidado con las olas." (`tutorial.js:396`). Pichón no dice nada de olas.

**Propuesta.** No volver a meter un paso entero (el tutorial tiene que ser corto). Sumar **una línea de Pichón**
inmediatamente después de la del Turco, que traduzca: "Si viene una ola, deslizate al costado o subí un toque y volvé
a bajar." Y la consigna del paso: "VOLÁ A 5 METROS O MENOS · ESQUIVÁ LAS OLAS".

**A decidir.** ¿Alcanza con la línea, o querés volver a tener el paso de olas?

### 9. Los textos con "Rasante:" — S
**Hoy, los que suenan a etiqueta:**
- Consejo de la etapa 1: "Rasante: a menos de 5 metros del agua, sin tocarla." (`tutorial.js:303`).
- Consigna: "ACTIVÁ EL RASANTE: ARRIBA CUANDO LA AGUJA PASA POR EL AZUL" (`src/data/strings.js:527`).
- Consigna: "ESCAPÁ RASANTE: ALEJATE DEL RADAR" (`strings.js:544`).
- El objetivo de una misión: "Aprender el rasante: cuanto más bajo, mejor." (`src/data/story.js:650`).

**Propuesta.**
- "Volá a menos de 5 metros del agua, sin tocarla: eso es ir al rasante."
- "PARA ACTIVAR EL RASANTE, APRETÁ CUANDO LA AGUJA PASA POR EL AZUL" (el botón depende del punto 13).
- "ESCAPÁ AL RAS DEL AGUA, LEJOS DEL RADAR".
- "Aprender a volar al ras: cuanto más bajo, mejor."

Más sus versiones en inglés.

### 11. Que hay más piruetas — S
**Hoy.** El tutorial enseña **solo el tonel**, de 22 piruetas (`src/data/moves.js:77-166`). Que hay más se dice una
vez, por radio y al pasar: "¡Hiciste un tonel! Es una de las tantas piruetas que existen." (`tutorial.js:472`). La línea
que decía dónde verlas ("Hay más piruetas: están en CONTROLES, en la pausa.") se sacó (`tutorial.js:269`).

**Propuesta.** Cambiar la línea de Pichón a algo que diga **cuántas** y **dónde**: "¡Eso es un tonel! Hay más de veinte
piruetas: las ves todas con START, en CONTROLES." Y sumarlo al consejo del final de la etapa 2.

**De paso, una inconsistencia.** Un comentario en `data/moves.js:38-39` dice que el tonel va en el stick **derecho**,
pero Pichón y los controles dicen **izquierdo** (`strings.js:487`). Hay que confirmar cuál es y alinear.

### 12. Que el jugador es Tero — M
**Hoy.**
- El avión del tutorial es de TERO (`tutorial.js:68-69`) y el retrato del HUD es la cara de Tero con su nombre debajo
  (`src/data/gestos.js:17`, `hud.js:2765-2766`).
- La primera línea es del Turco: "Hola, Tero. Acá Turco. Hoy probás tu pajarraco." (`tutorial.js:370`). Enseguida
  Pichón: "Y yo asisto. Me leí el manual. Dos veces."
- Nadie dice que **vos** sos Tero.
- Las caras que hablan en la caja son las de Turco y Pichón: es entendible que Mario creyera que el jugador era el que
  más habla.

**Propuestas (se pueden combinar).**
- **Al empezar el tutorial**, antes de la primera línea, un rótulo corto sobre negro: **"VOS SOS TERO · PILOTO DE A-4B"**
  con la cara del retrato.
- Que **el retrato del HUD se marque como "VOS"** las primeras veces (una etiqueta chica arriba de la cara).
- Que la primera línea lo deje claro sin rótulo: Turco: "Hola, Tero. Vos sos el que vuela hoy; Pichón te asiste desde
  la radio."
- Que las cajas de diálogo pongan a quien habla **a la izquierda** y al jugador nunca como hablante. Hoy Tero no habla
  en el tutorial (verificar que se mantenga).

**A decidir.** ¿Rótulo, línea, o los dos? El apodo que se pide al inicio hoy solo va al BIOS y al ranking
(`src/render/arranque.js:83`, `src/systems/ranking.js:66`); no conviene mezclarlo: en la ficción el piloto es Tero.

### 14. MOMENTUM → CONCENTRACIÓN / CONCENTRACIÓN EXTREMA — S
**Hoy.**
- La palabra aparece en ~14 textos en español de `strings.js`: carteles, controles, consignas, el foco, el pie de la
  página y el subtítulo del reencare. 3 de esos textos ya no se usan.
- Hay otros tantos en inglés.
- En las cartas: MOMENTUM / II / III (`src/data/banco_suelto.js:114-120`).
- En el diálogo de Pichón (`tutorial.js:496`).
- El Turco **ya lo llama así**: "Concentración extrema, le digo yo." (`tutorial.js:497`).

**Propuesta.**
- **CONCENTRACIÓN** el nivel 1 y **CONCENTRACIÓN EXTREMA** el 2 (hoy "MOMENTUM X2").
- La línea del Turco se reescribe, porque ya no sería un chiste.
- Ojo con el largo: "CONCENTRACIÓN EXTREMA" son 21 letras contra 11. Hay que ver que entre en el rótulo grande y en
  la tabla de controles.

**A decidir.** ¿Y en inglés? Propongo **FOCUS / DEEP FOCUS**.

### 15. Las dos cargas — M
**Hoy.**
- La recarga **ya es secuencial**: un solo medidor de 0 a 2 que llena primero una carga y después la otra
  (`src/systems/tempo.js:33`, `tempo.js:75-78`). En el HUD se ve como una barrita partida al medio
  (`hud.js:2630-2657`). Puede que se lea como dos barras llenándose a la vez: falta confirmarlo con una captura.
- El tutorial habla de dos cargas en una línea de Pichón (`tutorial.js:496`), pero **nunca carga las dos** (llena una
  sola, `tempo.js:93`), **ni pide usar el nivel 2**. La condición de "lleno" se cumple con una (`game.js:7122`).

**Propuesta.**
- En el HUD, que se note el orden: **la segunda mitad no empieza a llenarse hasta que la primera está completa**, y
  cada carga llena **"se prende"** (borde + destello). Verificar con captura si hoy se ve así.
- En el tutorial, partir el paso en dos:
  1. "Una carga: un toque → CONCENTRACIÓN."
  2. Esperar las dos llenas ("FIJATE: LA BARRA TIENE DOS CARGAS") → "Con las dos: otro toque → CONCENTRACIÓN EXTREMA."

  La consigna pide usar la extrema una vez.

### 16. Los globos: bajar antes — S–M
**Hoy.** Mario tiene razón:
- Los globos aparecen a la altura del avión, pero **topeados en 14** (`game.js:7216`).
- Se cuentan como esquivados si pasan a más de 3 de altura (`game.js:7064`).
- Volando por encima de ~17 se esquivan solos.
- No hay requisito de altura antes de que aparezcan, ni hace falta tener el momentum activo al esquivar
  (`tutorial.js:224`, `tutorial.js:227`).

**Propuesta.**
- Antes de sembrar los globos, una consigna **"BAJÁ A MENOS DE 10 METROS"**. Los globos aparecen recién cuando estás
  ahí. Ya existe una condición `altBajo` (`tutorial.js:116-117`) para reusar.
- **Los esquives solo cuentan si seguís bajo** (≤ 14). Si subís, la cuenta se pausa y vuelve el aviso.
- Que el esquive **con momentum activo** sea lo que cuenta en el paso del momentum (hoy son dos condiciones separadas).

### 17. El texto del cañón — S
**Hoy.** "Ráfagas cortas: el cañón caliente se traba." (`tutorial.js:309`, consejo de la etapa 2), más la línea de
Pichón "…Ráfagas cortas, Tero." (`tutorial.js:459`).

**Propuesta.** "Tirá en ráfagas cortas: si tirás de corrido, el cañón se calienta y se traba." (EN: "Fire in short
bursts: hold the trigger too long and the cannon overheats and jams.")

### 20. "Para lo que sigue" — S
**Hoy.** Es el **título de los consejos** en la pantalla de resultados al terminar cada etapa del tutorial
(`strings.js:540`, `tutConsejos`; se dibuja en `screens.js:233`). Debajo van los consejos, y el último **repite**
"Lo que sigue: ETAPA 2 · PELEAR." (`tutorial.js:303`, `tutorial.js:309`). Quiere decir "consejos para la próxima etapa",
pero no se entiende.

**Propuesta.**
- Título: **"CONSEJOS"** (EN "TIPS").
- Sacar el "Lo que sigue: …" de la lista y mostrarlo aparte, abajo, como **"PRÓXIMA ETAPA: 2 · PELEAR"**, en otro color.

---

## Pendientes de otros reportes
- **"ISLA se rompe"**: faltan el modo, qué pasa, la versión y el `rasante.log`
  (Windows `%APPDATA%\rasante\rasante.log`, Mac `~/Library/Application Support/rasante/rasante.log`).

## Para probar después (idea del autor, 2/12)
- **El stick izquierdo mueve la MIRA, no el avión, y el avión SIGUE a la mira.** Con el stick apenas movido, la mira
  avanza de a poco; con el stick a fondo, se va al extremo. Es otra forma de resolver el punto 19 (hoy: el avión va
  igual hasta la mitad del recorrido y, a fondo, gana velocidad y corre la mira — `STICK_FONDO` en `data/tuning.js`).
  Sin implementar: anotado para probarlo después.
