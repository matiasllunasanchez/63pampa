# Propuesta de estilo para todo el juego (22/12/2026)

Sale de la [auditoría de estilo](AUDITORIA_ESTILO_22-12.md) y de dos pedidos de Matías: usar la letra del logo, porque es característica del
juego, y ver varias propuestas de estilos distintos antes de cambiar nada. **Las imágenes son muestras, salvo donde dice que son del juego**, hechas con las letras, el
papel, las teclas y las fotos del juego. Los puntajes que se ven son de ejemplo.

## Estilo elegido: la D, con una base fija

**Lo decidió Matías el 22/12/2026**, junto con la insignia para la opción marcada. La regla: **cambia el material, no la forma de usarlo**. Reemplaza a la
recomendación inicial, que era la A y queda más abajo. El mismo día se empezó a pasar al juego: ver "Qué ya está en el juego".

**Corrección de Matías, el mismo día: el protagonismo lo tiene el papel.** Una ventana de papel puede tapar el fondo, porque es parte del estilo. Nada más
lo tapa, y menos si hay arte detrás: ni cajas negras ni chapas. La primera muestra, con caja negra en Arcade y chapa en la pausa, quedó descartada.

![El estilo elegido](../auditoria_ui/propuesta_22-12_titulos_logo.jpg)

En esta muestra Historia todavía tiene papel solo en la opción elegida; al final quedó la hoja justa (ver más abajo).

La insignia es una estrella, el nombre en color y una línea debajo. **En una lista centrada lleva dos estrellas, una a cada lado** (Matías, 22/12/2026). Va en amarillo, y en rojo sello sobre papel.

| Igual en todo el juego | Cambia según el mundo |
|---|---|
| Títulos con la letra del logo | Papel, o el texto directo sobre el fondo |
| La opción marcada: amarillo, línea y estrella, como el logo | Los adornos y la ilustración |
| Lugar del título, de la lista y de las teclas | La letra de los datos: a máquina en papel, lisa en lo demás |
| Tabla de datos, caja del que habla y nota de Juan | |

| Mundo | Material |
|---|---|
| Menú principal, opciones, controles, estadísticas | **Ninguno:** la foto oscura y el amarillo del logo |
| Historia, libro de vuelo, estampitas y sus finales | Papel, en una hoja justa |
| Arcade y sus finales | Sin caja: mismo título que en todos lados, bajadas y rubros en celeste |
| Pausa | Sin chapa: el vuelo oscurecido, título y lista |
| En vuelo | Los instrumentos de siempre |

La base neutra resuelve lo que la D tenía en contra: las pantallas compartidas ya son de alguien, del logo.

### Títulos iguales al logo, sin sombra

Matías, 22/12/2026: la sombra hacía que los títulos no se parecieran al logo. **Un solo tratamiento: amarillo plano, sin sombra, con el trazo y el espacio
del logo.** Sobre papel, lo mismo en rojo sello. Es la misma letra (Kirana), pero el logo está más gordo y más abierto. Medido sobre la altura de la letra:

| | Trazo | Espacio promedio | Ancho de "RASANTE" |
|---|---|---|---|
| Logo | 0,177 | 0,21 | 8,10 |
| Kirana sin ajustar | 0,122 | 0,08 | 7,37 |
| Kirana ajustada | 0,178 | 0,20 | 8,15 |

El ajuste: contorno de 0,0536 del tamaño, espacio entre letras de 0,1657 del tamaño, y dividir el tamaño por 1,067 para no crecer en altura. Los títulos quedan más
anchos: "SOBREVUELO DE LAS ISLAS" a tamaño 17 pasa de 291 a 334, de 480.

**Leer sin sombra** depende de oscurecer el fondo. Contraste medido (3 alcanza para un título; 4,5 para texto chico), con el fondo más claro detrás de cada texto:

| Fondo | Título | Opción elegida |
|---|---|---|
| Pausa al 42 %, sol de frente | 2,5: no alcanza | 2,7: no alcanza |
| Pausa al 42 %, cielo casi blanco (captura aclarada a propósito) | 1,8: no alcanza | 1,8: no alcanza |
| Pausa al 55 %, cielo casi blanco | 2,7: no alcanza | 2,7: no alcanza |
| **Pausa al 68 %**, sol de frente | 5,5 | 5,7 |
| **Pausa al 68 %**, cielo casi blanco | 4,4 | 4,3: apenas por debajo |
| Arcade, cielo celeste, degradado a la izquierda | 8,6 | 8,1 |

Propuesta: pausa con el vuelo oscurecido al 68 % (el juego hoy usa 82 %), y el celeste de las bajadas de Arcade más claro.

![Los fondos difíciles](../auditoria_ui/propuesta_22-12_fondos_dificiles.jpg)

### Misión cumplida

Matías, 22/12/2026: **centrada, y con las Malvinas además de las tres estrellas.** Las islas son el cuarto premio, como ya funciona en el juego (`drawAward`, en
`src/render/screens.js`): pintadas con cuatro puntos de cuatro, tenues si faltan. En papel van en rojo sello, con las mismas proporciones. Vale para todo final que
dé premio, también en Arcade, donde la muestra de "Fin de etapa" todavía no lo tiene.

![Misión cumplida](../auditoria_ui/propuesta_22-12_mision_cumplida.jpg)

### Entrar en la historia

Matías, 22/12/2026: "vamos como 'convirtiendo' el juego a la parte histórica" y "a medida que nos vamos metiendo en la historia van apareciendo papeles,
máquinas de escribir y Juan quizás". **El material avanza con el jugador:**

| Dónde | Qué aparece |
|---|---|
| Menú principal | La foto y el logo, sin papel |
| Historia | La primera hoja, con la frase de la opción elegida a máquina |
| Campañas | Lo mismo. Propuesta: que el resto también pase a máquina |
| Libro de vuelo | Todo es papel: la lista a máquina a la izquierda y el plano de Juan a la derecha |
| La misión | Juan cuenta la salida, en lápiz |

Si Juan aparece antes, y dónde, falta decidirlo: Matías dijo "quizás".

### Qué ya está en el juego

22/12/2026, sin commitear, a la espera de que Matías lo pruebe: el **menú principal**, las hojas de **Historia** y **Campañas** y la lista del **libro de vuelo**, a máquina. El título y la insignia
son piezas comunes, en `src/render/estilo.js`. En el menú principal, la descripción de la opción elegida también va en amarillo y deja más aire antes de la
siguiente (pedido de Matías al ver la primera captura).

![Capturas del juego](../auditoria_ui/juego_22-12_menu_historia.jpg)

En esa captura el libro es el de antes. Así quedó, con Juan al entrar en una salida:

![El libro y Juan](../auditoria_ui/juego_22-12_libro_juan.jpg)

**Arreglo de paso:** en la 0.31.0 la caja de Juan sale negra y su letra casi no se lee, porque la chapa se pinta encima del papel (`cajaVN`, en
`src/render/screens.js`). Corregido, también sin commitear.

**La hoja de la misión y "Elegí tu escuadrilla"** (22/12/2026, sin commitear): el título de la hoja va como el logo, y también el cartel negro que lo
anticipa en la campaña, en amarillo. La elección pasa a una sola hoja a máquina, con la salida arriba y la lista abajo; la misión de cada escuadrilla sigue en su
hoja, debajo.

![La misión y la escuadrilla](../auditoria_ui/juego_22-12_mision_escuadrilla.jpg)

**Misión cumplida** (22/12/2026, sin commitear): la hoja centrada, con las tres estrellas y las Malvinas, que se pintan solo con el puntaje máximo. La foto de atrás
se ve más. Vale para todos los finales de misión con recuento ("Misión cumplida", "Volviste a salvo", "Misión finalizada"). Los puntajes de la captura son de prueba.

![Misión cumplida, en el juego](../auditoria_ui/juego_22-12_mision_cumplida.jpg)

**La caja de texto de la campaña** (22/12/2026, sin commitear): papel y máquina, con el nombre en rojo y la narración en tinta más clara. La imagen de atrás
se ve casi entera, sin el velo ni el recuadro. El narrador sobre el cuaderno de Mateo sigue oscurecido: marca que ya no habla él. La radio en vuelo no cambia.

![La caja de la campaña](../auditoria_ui/juego_22-12_caja_campana.jpg)

**Los otros finales** (22/12/2026, sin commitear): el fin de etapa del tutorial y el fin de la campaña van en hoja, como "Misión cumplida". El derribado queda
**sin hoja**, a propósito: la foto, el título del logo y la nota de Juan en su papel, para que perder no se vea igual que cumplir. "¿Reintentar?" usa la estrella
y la línea, y la tabla de Destreza ya no tiene cajas negras. En el tutorial, las Malvinas se pintan si terminás sin un golpe. Salió el renglón viejo "(2 niveles de
prueba…)" del fin de la campaña.

![Los otros finales](../auditoria_ui/juego_22-12_otros_finales.jpg)

**La pausa, el tutorial y Arcade** (22/12/2026, sin commitear): sobre el fondo, sin tira de papel. El título es el del logo y lo elegido lleva la insignia: una
estrella en las listas de la izquierda y dos en la pausa, que va centrada. La pausa oscurece el vuelo al 68 % (antes 82 %) y la placa del tema bajó para no pisar
el contador de puntos. También cambiaron Vientos del Atlántico, Destreza, Contrarreloj, la dificultad y el título de la elección de avión. Las hojas de Destreza,
Contrarreloj y la ficha del avión quedan como estaban.

![La pausa y los menús](../auditoria_ui/juego_22-12_pausa_y_menus.jpg)

**La dificultad** (22/12/2026, sin commitear): el título dice solo DIFICULTAD y el fondo es una base antes de amanecer con tu avión estacionado, uno por vida: 8, 6,
3 y 1. Al bajar de opción los que sobran salen carreteando y quedan los calzos en el piso; al subir, vuelven. El fondo es de Retro Diffusion
(`tools/lotes/fondo_dificultad.json`, cuatro opciones, US$ 0,40 según la tarifa); los aviones salen de Blender con las ruedas afuera y en los píxeles del fondo
(`tools/blender/armar_estacionados.py`), todos a la misma escala; a los gigantes (Hércules, Neptune, Chinook) se les saca un 12 % y tienen su
propio acomodo. La gente, los carritos y las dos banderas son figuras sueltas (`tools/lotes/base_gente.json`, tres imágenes, US$ 0,30;
`tools/blender/armar_gente_base.py`); las banderas están dibujadas por código. Los que atienden a un avión se van cuando ese avión sale.

![La base de la dificultad](../auditoria_ui/juego_22-12_dificultad_base.jpg)

Con la gente, las banderas y los aviones a escala:

![La base con gente](../auditoria_ui/juego_22-12_dificultad_gente.jpg)

**Opciones y lo demás** (22/12/2026, sin commitear):

- **Opciones, Mejoras y Controles:** sobre la foto (o sobre el vuelo, en la pausa), con el título del logo y la insignia; la línea va del nombre
  al valor. Controles ya no tapa todo con un fondo negro.
- **Partidas guardadas:** una hoja a máquina, porque se llega desde Historia.
- **Estadísticas y Ranking:** el papel es la hoja de la derecha; la columna va sobre la foto. En Ranking la estrella marca dónde está el foco.
- **Avisos y la bienvenida de Juan:** las respuestas van escritas en el mismo papel; sin cinta y con el título en la letra del logo.

![Opciones, estadísticas, partidas y avisos](../auditoria_ui/juego_22-12_opciones_y_avisos.jpg)

**Lo que sigue en este camino:** nada de esta lista. Falta que Matías lo pruebe y dé el OK para commitear.

### El tamaño de la hoja

Matías, 22/12/2026: la hoja de Historia de la primera muestra es muy grande. **La hoja mide lo que mide su contenido**, sin papel vacío. Después de ver
las dos variantes, probó una tercera, con papel solo en la opción elegida, y **se quedó con la hoja justa** ("si vamos con esta"). Las dos variantes:

![Hoja justa o un papel por opción](../auditoria_ui/propuesta_22-12_historia_hoja.jpg)

### El logo en el menú principal

La tira crema es lo más claro de la pantalla y le compite al logo, que es amarillo, plano y sin textura. **Se eligió la 2:** repite lo que el logo ya
tiene y no hay que tocarlo. La 3 tapa la foto. La 4 pesa más que el logo. El papel queda para adentro de Historia.

![El logo y la opción marcada](../auditoria_ui/propuesta_22-12_logo_menu.jpg)

## Qué hicieron otros juegos

Catorce juegos con una fuente que dice cómo es su interfaz, buscados el 22/12/2026:

| Grupo | Juegos | Cuántos |
|---|---|---|
| Un solo estilo | Ace Combat 7, NieR: Automata, Persona 5, Dead Space, Beastieball, Feeding Time | 6 de 14 (43 %) |
| Base común que cambia según el mundo, el modo o el personaje | Kingdom Hearts II y III, Halo: MCC, UFO 50, Lumines, Black Ops 7, Alan Wake 2, Pentiment | 7 de 14 (50 %) |
| Cada parte con su presentación | Inscryption | 1 de 14 (7 %) |

**La proporción vale solo para esta lista.** No es al azar: busqué a propósito juegos que cambian, así que ese grupo está inflado. La clasificación es
mía, a partir de las fuentes; no jugué ninguno para comprobarla. Kingdom Hearts II y III cuentan como uno.

| Juego | Qué hace | Fuente |
|---|---|---|
| Ace Combat 7 | La interfaz es el sistema de una computadora militar del mundo del juego. La serie tiene guía propia, con reglas y elementos al mínimo | [CGWorld](https://cgworld.jp/feature/201908-gg2019-ace7.html) |
| NieR: Automata | Un concepto único: sistemático, frío y bello | [PlatinumGames](https://www.platinumgames.com/official-blog/article/9624) |
| Persona 5 | Rojo, casi sin colores secundarios | [Famitsu](https://www.famitsu.com/news/201711/13145540.html) |
| Dead Space | La interfaz está adentro del mundo. El inventario es la excepción (leído en resumen) | [Game Developer](https://www.gamedeveloper.com/design/video-designing-i-dead-space-i-s-immersive-user-interface) |
| Beastieball | Los mismos paralelogramos y la misma lista de colores en todo | [Game Developer](https://www.gamedeveloper.com/art/deep-dive-developing-a-clear-and-consistent-visual-language-in-the-ui-of-beastieball) |
| Feeding Time | Probó pasaporte, valija, álbum y menú de restaurante, y terminó en uno solo | [Game Developer](https://www.gamedeveloper.com/production/the-art-of-feeding-time-part-3) |
| Kingdom Hearts II y III | El menú de comandos cambia de diseño en la mayoría de los mundos. Se puede apagar y usar uno solo | [KH Wiki](https://www.khwiki.com/Command) |
| Halo: MCC | Un menú único para todos; cada juego corre en su motor original | [Halopedia](https://www.halopedia.org/Halo:_The_Master_Chief_Collection) |
| UFO 50 | Cincuenta juegos distintos con la misma paleta, resolución y reglas de color | [Game Developer](https://www.gamedeveloper.com/art/creating-dozens-of-unique-pixel-worlds-for-ufo-50) |
| Lumines | Cada etapa cambia fondo, colores, música y sonidos | [Wikipedia](https://en.wikipedia.org/wiki/Lumines:_Puzzle_Fusion) |
| Black Ops 7 | Un tema propio para Zombies sobre el tablero común; lo elige el jugador | [AllThings.How](https://allthings.how/call-of-duty-black-ops-7-hud-customization-layouts-and-themes-explained) |
| Alan Wake 2 | Cada protagonista tiene su tablero, con su manera de usarlo | [GamesRadar](https://www.gamesradar.com/alan-wake-2s-shifting-realities-and-case-boards-demonstrate-how-to-do-dual-protagonists-right) |
| Pentiment | Seis letras, según la clase y la educación del que habla | [PC Gamer](https://www.pcgamer.com/how-pentiments-hand-crafted-fonts-give-pen-and-ink-a-voice) |
| Inscryption | El segundo acto pasa a píxel visto de arriba; el primero es en primera persona, en una cabaña | [Wikipedia](https://en.wikipedia.org/wiki/Inscryption) |

**Los más útiles para Rasante:** Kingdom Hearts (cambia la piel, no el uso), UFO 50 (la variedad se sostiene con reglas compartidas), Pentiment (una letra
por persona, como el lápiz de Juan) y Ace Combat 7 (el mismo género, con un solo estilo).

## Recomendación inicial

**La A: papel en tierra, chapa en el aire, y la letra del logo en todos los títulos.**

- Es lo que ya elegiste, terminado. Las hojas, las estampitas, las cartas y los menús quedan como están.
- Encaja con la chapa sobria que elegiste para la fila de arriba.
- Es la que menos pantallas obliga a rehacer.

![Los cuatro estilos](../auditoria_ui/propuesta_22-12_comparacion.jpg)

## Los cuatro estilos

| | Cómo se siente | A favor | En contra | Qué se rehace |
|---|---|---|---|---|
| **A. Papel y chapa** | Libreta del piloto en la base, tablero en el avión | Respeta lo aprobado | Resultado y derrota pierden algo de golpe arcade | Resultado, derrota, controles, agradecimientos y pausa |
| **B. Todo de chapa** | Estás siempre adentro del avión | Un solo material | Se tira el papel. Juan y las estampitas quedan raros sobre metal | Casi todos los menús |
| **C. Fichín** | Máquina arcade: negro, amarillo y celeste | Lee rápido y pega con el arranque | Pierde Malvinas y la mano de Juan. Es el más parecido a otros juegos | Casi todos los menús |
| **D. Cada mundo, lo suyo** | Historia en papel, Arcade de fichín, avión de chapa | Aprovecha que los modos son distintos | Tres estilos para mantener. Lo compartido, como opciones, no es de ninguno | Lo de la A, más todo Arcade, que ya está en papel |

Si la A te parece seria para Arcade, **la D es la segunda opción**, y se puede hacer después: usa las mismas piezas y cambia solo el material.

| A | B |
|---|---|
| ![A](../auditoria_ui/propuesta_22-12_opcion_a.jpg) | ![B](../auditoria_ui/propuesta_22-12_opcion_b.jpg) |

| C | D |
|---|---|
| ![C](../auditoria_ui/propuesta_22-12_opcion_c.jpg) | ![D](../auditoria_ui/propuesta_22-12_opcion_d.jpg) |

## Lo que vale en los cuatro

Estas piezas se dibujan una sola vez y todas las pantallas las usan:

| Pieza | Cómo queda | Qué reemplaza |
|---|---|---|
| **Título** | Letra del logo, con su trazo y su espacio, sin sombra. Amarillo sobre oscuro, rojo sello sobre papel. Tres tamaños: final de partida, pantalla y hoja | Los títulos grises, claros y estarcidos |
| **Fila, botón y pestaña** | La misma forma para lo elegido | Cajas amarillas, subrayados y flechas "‹ ›" |
| **Teclas al pie** | Dibujadas, en el mismo lugar, en teclado y joystick | Corchetes, flechas sueltas y texto pelado |
| **Tabla de datos** | Nombre a la izquierda, número a la derecha, una raya fina | Tablas con borde azul, verde, naranja y amarillo |
| **Caja del que habla** | Negra, borde amarillo, cara enmarcada y nombre | La caja gris de El Turco |
| **Nota de Juan** | Papel, lápiz, cara y nombre | La hoja recta de la derrota |

La letra del logo tiene las tildes, la Ñ, los signos y los números que usan los títulos. "SOBREVUELO DE LAS ISLAS", el más largo de los que medí, entra
en una línea. Es ancha, así que **va solo en títulos**: filas, datos y párrafos siguen con las letras de hoy.

En la hoja de misión cambiaría también el nombre, que hoy va estarcido. De paso se resuelve que SHEFFIELD se lea "SHEFFIELI)":

![Hoja de misión con la letra del logo](../auditoria_ui/propuesta_22-12_hoja_mision.jpg)

## Modo por modo, con el estilo A

Con la D cambian tres cosas de estas tablas: Arcade va sin papel ni caja, y el menú principal, opciones, controles y estadísticas usan la insignia en lugar de papel.

### Entrada y menús

| Pantalla | Agregar | Quitar | Dejar |
|---|---|---|---|
| Arranque | — | La diferencia entre "INSERTE" e "INSERTA FICHA" | Todo lo demás |
| Menú principal | Teclas al pie, la insignia en la opción marcada | La tira de papel | El logo |
| Historia, Arcade, Destreza | Título con la letra del logo, teclas al pie | El título gris | Filas y hojas |
| Contrarreloj, tres pantallas | Lo mismo. "La apuesta" también en letra del logo | — | La hoja de la apuesta y la del resultado: es el modelo para los otros finales |
| Libro de vuelo | Pestañas de papel | "‹ POR FECHAS ›" y el título liso | La lista y el mapa |
| Hoja de misión | El nombre en letra del logo | El nombre estarcido | Datos a máquina, Juan, fotos y dibujos |
| Elegir avión | El título, igual que en la hoja anterior | El título claro y liso | La ficha del avión |
| Opciones | Título y teclas | Corchetes. La caja amarilla de la música | Filas y hojas |
| Controles | Hoja de papel, tira de papel en la pestaña, teclas dibujadas siempre | El fondo negro, los tres colores de la leyenda y las mayúsculas sueltas | Dibujos del teclado y el mando, piruetas como poderes |
| Estadísticas y ranking | Título | El velo más oscuro | Todo lo demás |
| Estampitas | Pestaña de papel | El subrayado rojo | El álbum y su título, que ya usa la letra del logo |
| Agradecimientos | Una hoja | El texto suelto | La letra del título y la ilustración |
| Avisos | — | La cinta, como en el de estampita | Papel y Juan |
| Partidas guardadas | Una hoja para cuando está vacía | El texto gris | Las filas |

### En vuelo

Hoy cada modo muestra sus puntos con otra forma. De izquierda a derecha y de arriba abajo: Paz, Destreza, Contrarreloj, Por la Patria, Libro de vuelo y
Las Islas.

![Los contadores de hoy](../auditoria_ui/propuesta_22-12_contadores_hoy.jpg)

Por la Patria y Libro de vuelo son capturas de las 09:25, anteriores a la chapa nueva; no volví a mirarlos. Los otros cuatro son de las 10:40.

| Modo | Agregar | Quitar | Dejar |
|---|---|---|---|
| Las Islas | — | — | La chapa nueva de arriba: es el modelo para los demás |
| Por la Patria, Ciclo de Muerte | La misma chapa | La placa de puntos ancha y vacía | Relojes y escuadrilla |
| Libro de vuelo | La misma chapa para la ruta | — | El rótulo de la base y el tablero del Super Étendard |
| Paz | La misma chapa | "0.0KM" pegado | Que muestre poco |
| Destreza | La misma chapa | La caja negra suelta | Puntos, aros y mejor racha |
| Contrarreloj | La misma chapa, con el reloj grande | La caja negra suelta | La cuenta de largada celeste y blanca |
| Tutorial | La caja común para El Turco | El borde gris | Su texto y su cara |
| Todos | — | Los íconos de los relojes que ya tienen nombre. El halo del cartel de derribo | El tablero lleno |

**La fila de arriba es de + VISUALES.** Si la lleva a todos los modos, esta parte se resuelve sola. No hay que tocarla desde otro chat.

### Pausa, mejoras y finales

| Pantalla | Agregar | Quitar | Dejar |
|---|---|---|---|
| Pausa (hecho el 22/12) | La insignia | La tira de papel; nada de chapa detrás | Mayúsculas y título |
| Mejoras y ver cartas | Teclas dibujadas | "<> Mejoras ENTER Elegir" | Las cartas |
| Misión cumplida, fin de etapa, campaña completada (hecho el 22/12) | Hoja de papel, con el título en rojo | Velo negro y tablas de colores | Estrellas, islas e ilustración |
| Derribado, fuera de combate, has perdido (hecho el 22/12) | Título del logo sobre la foto, sin hoja | Los recuadros de Sí / No y la franja negra del pie | Ilustración, nota de Juan, letra del logo |
| Final de Paz y Destreza | La tabla común, en la misma hoja | Los bordes azul, verde y amarillo | Los datos |
| Lo que pasó | El nombre en letra del logo | — | Todo |
| Cargando las islas | — | — | Todo |

## En qué orden, para no rehacer

1. **Elegir el estilo.** Hecho el 22/12/2026.
2. **Las seis piezas compartidas**, en un solo archivo, probadas en una pantalla cada una.
3. **Los finales:** misión, etapa, derrota, Paz y Destreza. Son la misma tabla con otros datos: papel en el libro de vuelo, sin caja en Arcade.
4. **Controles.**
5. **Títulos, teclas y pestañas** en el resto de los menús. Con las piezas hechas, son cambios chicos.
6. **Pausa y caja de voz**, cuando + VISUALES termine la fila de arriba.

**Para no trabajar dos veces:**
- no retocar suelta ninguna pantalla de la lista antes del paso 2;
- los modos nuevos, ya con las piezas;
- el píxel del mundo (TECHO VISUAL) va aparte y no frena esto.

## Lo que falta decidir

Decidido el 22/12/2026: la D con base fija, la insignia, el papel como protagonista, y la pausa y Arcade sin nada que tape el fondo. Queda:

1. Si se van los íconos de los relojes. Recomiendo que sí, como en Salud.

## Qué se miró y qué no

- **Recorrido el 22/12/2026, entre las 10:36 y las 10:43:** Arcade, Destreza (Mixto), Paz, Contrarreloj de punta a punta, Las Islas, los finales de Paz y Destreza, y los
  controles con joystick. Con lo de la mañana, están todos los modos que el jugador puede abrir, menos la historia de Mateo, que está bloqueada.
- **ARENA, PASADAS y PERSECUCIÓN no entran:** están apartados en `src/data/cuarentena.js` y no salen en el menú.
- **No vi:** vuelos completos, solo tramos cortos; el aviso de estampita en vuelo; Juan hablando en Las Islas; la pantalla del apodo; el ranking con Steam;
  "has perdido" y campaña completada con este armado; Windows.
- **Las muestras son quietas** y en castellano. No probé textos en inglés ni monitores chicos.
