# Análisis visual del juego en vuelo (22/12/2026)

Pedido de Matías: revisar todo lo que se ve **mientras se vuela**, marcar lo que no respeta la guía ni la identidad del juego, y proponer mejoras.
Es solo análisis: no se tocó el juego. Capturas del 22/12/2026 entre las 19:00 y las 19:45, sobre el código sin commitear de esa hora.

## En corto

1. **El mundo nuevo (UPGRADE) es el estilo que buscás**: ni foto ni caricatura. Pero viene apagado de fábrica, así que hoy casi nadie lo vería. Mi recomendación principal es terminarlo y dejarlo como único mundo.
2. **El tablero y la cabina son lo mejor resuelto.** No los tocaría, salvo detalles.
3. **Lo más desordenado son los avisos.** Conté doce formas distintas de decirle algo al jugador, y el rojo se usa hasta para la niebla.
4. **El color que no es de Rasante es el violeta de LAS ISLAS.** Con UPGRADE se corrigió hoy mismo; sin UPGRADE sigue.
5. **En vuelo la historia casi no aparece.** Hoy se cuenta con carteles. La estampita en papel es la pieza que mejor funciona y es por donde seguiría.

## Decisiones para vos

Están en orden. Cada una se puede contestar sola.

| | Decisión | Mi recomendación | Tamaño |
|---|---|---|---|
| 1 | ¿UPGRADE pasa a ser el juego de fábrica? | **DECIDIDO: Sí, de fábrica (Matías, 22/12/2026).** Se prende cuando estén los aviones y los restos del punto 3 | Chico el cambio; mediano lo que falta |
| 2 | ¿Una sola familia de avisos? | **Sí**, la del boceto. Las etiquetas nuevas de los barcos ya van por ese camino | Mediano |
| 3 | ¿Los halos en vuelo se van? Los del radar, la amenaza y el derribo los pediste vos, y la guía dice "sin halos" | **Dejar uno solo**, el del derribo. Es el momento que lo merece | Chico |
| 4 | ¿Los nombres en degradé de fuego pasan al amarillo plano del logo? | **Sí**, igual que los títulos | Chico |
| 5 | ¿VIENTOS, DESTREZA y CONTRARRELOJ usan las chapas atornilladas? | **Sí** | Mediano |
| 6 | ¿La noche toma el tono de la luna? | **Sí** | Chico, y después revisar cada misión nocturna |
| 7 | ¿Probamos la foto con la letra de Juan en vuelo? | **Sí, en una sola misión** primero | Mediano |

"Tamaño" es cuánto toca del juego, no tiempo.

---

## 1. El mundo: hoy y con UPGRADE

![El mundo hoy y con UPGRADE](../auditoria_ui/vuelo_22-12_mundo.jpg)

**Hoy, de fábrica:**

- El mar es una loma casi negra que no recibe la luz del sol. El cielo está encendido y el agua no se entera.
- Una franja de niebla gris y curva separa cielo y mar, como dos dibujos pegados.
- El sol del atardecer tiene rayos dibujados y borde rojo, de historieta. Es lo más caricaturesco del juego.
- La tierra es una placa oscura con cuadraditos.

**Con UPGRADE:** la misma luz cae sobre cielo, mar, pasto y sierras. Hay volumen sin parecer una foto.

**Riesgo de dejarlo como opción:** son dos juegos distintos para mantener, y cada arreglo visual hay que mirarlo dos veces.

## 2. El color que no es de Rasante: el violeta

![El violeta de LAS ISLAS](../auditoria_ui/vuelo_22-12_islas.jpg)

Es el caso más parecido a tu ejemplo del botón rosa. No encontré ningún botón ni cartel rosa o magenta.

- **De dónde sale:** LAS ISLAS pinta todo con una lista fija de colores que vino del otro juego, Dusk Patrol, y esa lista tiene muchos violetas (`src/systems/islas/terreno3d.js:24`). Los grises del cielo nublado caen en ellos.
- **Con UPGRADE:** a las 19:00 todavía quedaban nubes violetas. Otra sesión lo cambió mientras yo analizaba, y a las 19:36 ya se veía gris de otoño. Está sin commitear.
- **Sin UPGRADE sigue igual.** Pediste traer ese juego tal cual, así que no lo cambiaría aparte: se resuelve con la decisión 1.
- **Agua "Violeta":** existe como opción de prueba, "neón" según el propio código (`src/data/palette.js:55`). El jugador no la ve. La sacaría para que nadie la use por error.

### Otros colores

- **Dos ámbares conviven.** El amarillo del logo (`#ffc441`) es para la interfaz y el naranja (`#e8a33d`) para datos del vuelo. Es a propósito, pero juntos parecen un error. "CARGANDO LAS ISLAS", por ejemplo, es un título y sale en el naranja.
- **Muchos rojos casi iguales.** Conté 94 tonos en la familia del rojo y 161 en la del naranja, en todo el código. Muchos son del dibujo y están bien. En la interfaz alcanzan uno de peligro y uno de sello.
- **El celeste quiere decir varias cosas:** radar propio, zona de lanzamiento, avión elegido, velocidad y borde de la radio.

## 3. Restos del dibujo viejo dentro de UPGRADE

![Restos del dibujo viejo](../auditoria_ui/vuelo_22-12_mezcla.jpg)

Es lo que yo cerraría antes de dejarlo de fábrica:

- **El frente de tormenta** sigue siendo el viejo: píxel gordo, gris, sin la luz del atardecer (`src/render/frente.js`, que no mira UPGRADE).
- **La ola gigante** se ve celeste con el cielo naranja.
- **Las explosiones** se ven borrosas, con manchas rosas y verdes, sobre un mundo de píxel nítido. Falta color de fuego y humo sobrio.
- **ONDA EXPANSIVA** se lee doble: la letra roja y su sombra quedan corridas.
- **Los aviones de cerca** tienen el píxel mucho más grande que el paisaje. Ya hay una sesión trabajando en eso.
- **Las columnas de agua** de los impactos son bloques blancos planos.

## 4. Los avisos

![Los avisos de hoy](../auditoria_ui/vuelo_22-12_avisos.jpg)

- **El rojo perdió valor.** "BANCO DE NIEBLA" usa el mismo rojo que "TE DISPARAN" (`src/game.js:9867`). Si todo es rojo, nada es urgente.
- **Lo más importante es lo que peor se lee.** Las alarmas del radar van en letra chica, engrosada y encimada. "AMENAZA MÁXIMA" es rojo sobre un cielo naranja y se hace transparente cuando pasa el avión.
- **Se repite.** Al entrar en zona de radar lo dicen la chapa de arriba y un cartel gigante. Tu regla es no repetir.
- **Hay degradés.** El nombre del piloto que entra va de amarillo a rojo con contorno negro. ¡ESCAPÁ!, ¡FALLASTE! y CONCENTRACIÓN usan el mismo recurso según el código (`src/render/rotulo.js:33`); esos tres no los vi en pantalla.
- **La D parece otra letra.** En la letra de estarcido, SIDEWINDER se lee "SIIDEWINIDER". Pasa también en ZONA DE RADAR y BANCO DE NIEBLA.

**Propuesta: una caja, un lugar, una letra y cuatro colores con significado.**

![Boceto de la familia de avisos](../auditoria_ui/vuelo_22-12_boceto_avisos.jpg)

Es un boceto mío, no el juego. Todavía usa la letra de estarcido, así que la D sigue igual: habría que retocarla o usar la letra lisa. Quedan fuera de la familia, porque son momentos especiales, el derribo, RASANTE y la estampita.

### Hay una muestra lista que va por el mismo camino

![Nombres y marcas, hoy y nuevo](../auditoria_ui/vuelo_22-12_muestra_marcas.jpg)

La hizo el chat VISUALES y espera tu OK; todavía no está en el juego. **La aprobaría:** los nombres pasan a una etiqueta oscura con una barrita de color, casi la misma caja que propongo para los avisos. Usando las dos juntas queda una sola familia. Antes de cerrarla miraría tres cosas:

- **El celeste.** El radar del Super Étendard marca en celeste a los enemigos. En mi propuesta el celeste es lo propio. Hay que elegir un solo significado.
- **BAM MALVINAS** es base propia y va con la barra naranja. Le pondría celeste.
- **La ventanita vacía** al lado de los puntos sigue igual en la muestra.

## 5. Los contadores de arriba

![Los contadores por modo](../auditoria_ui/vuelo_22-12_contadores.jpg)

- **POR LA PATRIA y el libro de vuelo** ya tienen las chapas atornilladas. El Super Étendard tiene su pantalla verde a propósito, y está bien.
- **VIENTOS, DESTREZA y CONTRARRELOJ** quedaron con la caja lisa anterior y con otra jerarquía de números.
- **La ventanita vacía al lado de los puntos** es la luz del turbo apagada. Parece un agujero. Le pondría una marca tenue adentro.
- **Números escritos distinto:** "0.3 km", "0.8 KM", "43.0km". En castellano corresponde coma: "0,3 km". El turbo ya la usa.

## 6. Quién habla

![Las cajas de quien habla](../auditoria_ui/vuelo_22-12_voces.jpg)

- El tutorial y las escenas usan una caja gris grande y apagan toda la pantalla. La radio usa otra, con borde azul y el retrato del otro lado.
- Los retratos cambian de fondo: gris para unos, cabina con cielo celeste para otros. Con lluvia y cielo gris, el del retrato sigue celeste. De noche el del tablero sí se oscurece.
- **Propuesta:** la caja de la radio para todo lo que se dice volando, sin apagar el mundo. La grande, solo cuando el juego se detiene.

## 7. La noche y el mal tiempo

![La noche](../auditoria_ui/vuelo_22-12_noche.jpg)

- La noche es una capa azul saturada encima de todo. Avión, mar y cielo terminan del mismo color. La tormenta se ve casi igual.
- **La salida del Neptune es la más difícil de leer del juego**, y con UPGRADE mejora poco.
- La opción de luna ya tiene el tono bueno: gris azulado, con planos que se distinguen. La tomaría de referencia y dejaría siempre un borde de luz en el avión.

## 8. Cabina y tablero

![Las cabinas](../auditoria_ui/vuelo_22-12_cabina.jpg)

**Lo que funciona y cuidaría:** los relojes cargados, las chapas que toman el color del cielo, la luz roja del Skyhawk de noche y las manos con los guantes.

**Detalles:**

- El Super Étendard es negro y verde por fuera, pero en su cabina la escuadrilla y las armas pasan a ámbar y celeste.
- El Hércules usa la misma cabina que el Skyhawk. Para un avión de transporte se nota.
- La columna de la escuadrilla es nueva y ya usa el mismo metal con tornillos que el tablero. La placa con el nombre del avión, justo abajo, quedó con el marco liso anterior.

## 9. Contar la historia volando

Hoy hay tres cosas: carteles, la radio y la estampita. **La estampita ya hace lo que pedís:** la gana una acción del jugador, es una imagen y es papel. Propongo crecer desde ahí, de menor a mayor:

1. **La foto con la letra de Juan.** Entra pegada con cinta unos segundos cuando pasa algo, y se guarda en el álbum.
2. **Que se gane mirando o haciendo.** Volar cerca de un lugar, pasar al ras de una colonia de pingüinos, seguir a un barco. El dibujo de lo que viste es el premio.
3. **El despegue como página.** La fecha y la base ya se tipean al salir. Podrían quedar sobre una tira de papel, como la primera línea del parte.
4. **El final como hoja del parte.** La misma hoja se completa con lo que hiciste: por dónde fuiste, qué soltaste, quién volvió. Con dibujos y sellos, y poco texto.
5. **La baja sin cartel.** Cuando cae un compañero, unos segundos de radio en silencio y su lugar vacío en la columna.

![Boceto de la foto en vuelo](../auditoria_ui/vuelo_22-12_boceto_historia.jpg)

Es un boceto mío. La frase queda en blanco a propósito: la escribís vos, y todo dato histórico se verifica antes. Lo haría **solo en tramos tranquilos**, nunca con una alarma encendida.

**La nota histórica al perder:** cuando la causa no tiene una nota propia, sale una de seis que van rotando (`src/game.js:8885`). Por eso vi una de San Carlos después de una misión contra el Invencible. La ataría a la misión.

## 10. Guía corta para lo que se vea en vuelo

| Tema | Regla propuesta |
|---|---|
| Mundo | Píxel fino, una sola luz para todo, colores de otoño en el Atlántico |
| Instrumentos | Chapa, vidrio y tornillos. Nada flota sin material |
| Historia | Papel, foto, cinta y lápiz. Es lo único que puede tapar |
| Rojo | Solo peligro real |
| Amarillo del logo | Cuidado y logros |
| Celeste | Lo propio: tu avión, tu radar |
| Verde | Radar y "está bien" |
| Crema | Dato común |
| Violeta, rosa, turquesa neón | No se usan |
| Efectos | Sin degradés en las letras. Un halo, el del derribo |
| Números | "0,3 km", con coma y espacio |

## Orden que seguiría

1. Avisos, colores y letras. Vale con y sin UPGRADE.
2. Restos viejos de UPGRADE y la noche.
3. Aviones nuevos y UPGRADE de fábrica.
4. Contadores de VIENTOS, DESTREZA y CONTRARRELOJ, y la caja de quien habla.
5. La foto de Juan, probada en una misión.

## Qué puede cambiar y qué no vi

**Todavía no terminó todo.** Lo confirmó el chat DEMO y lo revisé en cada chat a las 19:47 del 22/12/2026:

- **Aviones nuevos:** se están generando en una copia aparte. No están en el juego.
- **Piruetas:** hay una muestra del derrape del Skyhawk que espera tu respuesta en su chat. Faltan las otras 22 y los demás aviones.
- **Costa, lluvia, nombres y marcas:** muestras listas en VISUALES, esperan tu OK. En la muestra de tormenta la noche sigue azul saturada, así que el punto 7 no cambia.
- **Barcos, tierra y reflejos con UPGRADE:** ya están en el juego, sin commitear, y son los que miré.

Los aviones, las piruetas, la costa y la lluvia nuevos se ven solo con UPGRADE prendido. Es una razón más para la decisión 1: con UPGRADE apagado de fábrica, casi nadie vería ese trabajo.

Cuando entren al juego hay que repasar los puntos 1, 3, 4 y 8.

**No lo verifiqué:**

- El juego en Windows, en pantalla completa real y con joystick en la mano.
- El movimiento: trabajé con capturas quietas, así que no opino de parpadeos ni de ritmo.
- El impacto en el buque y las persecuciones completas. Tampoco todas las piruetas, ni las cartas en vuelo una por una.
- UPGRADE en CICLO, en el tutorial y en las cabinas.
- El rendimiento de UPGRADE, que define si puede ser el único mundo.
- Los colores los conté buscando en el código: el número es una orientación, no una lista de errores.
