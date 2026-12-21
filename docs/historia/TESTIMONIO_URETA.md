# Testimonio de Ernesto Rubén Ureta (notas del autor)

Fuente: entrevista en YouTube, https://www.youtube.com/watch?v=7WGVVCZrKuc&t=1431s
Ureta es el piloto sobreviviente del ataque al Invincible.

Estas notas las tomó el autor el 17/12/2026 mirando el video. Claude no vio el video. Es el testimonio de un piloto: vale como fuente directa, pero los números no están contrastados con otras fuentes. Antes de usar un dato en un texto público o en una placa histórica, hay que contrastarlo (ver PREGUNTAS_HISTORICAS.md).

## Perfil de vuelo y combustible
- Primer tramo alto, alrededor de 5000 m. Después, reabastecimiento en vuelo, y recién ahí bajaban.
- Volar bajo consume más combustible.
- Reabastecían siempre a la ida, y algunas veces también a la vuelta.
- En el tramo bajo volaban entre 10 y 30 m.
- A unos 200 km, como mínimo, ya iban bajo.

## Silencio de radio
- Durante el vuelo no se podía hablar. Los británicos podían escuchar las emisiones de la radio y detectar la misión.
- Todo se planificaba antes del despegue. Las comunicaciones eran cortas.

## Radar de los buques británicos
- El radar de defensa de los buques detectaba a los aviones, pero recién cerca.
- Según Ureta, la onda sale pegada a la superficie durante unos 15 km y después se eleva. Por eso los veía recién a 15 o 12 km.
- Esta es la explicación de Ureta tal como la anotó el autor. La física del radar (horizonte de radar, eco del mar) no está verificada por nosotros.

## Contramedidas
- Según Ureta, los Canberra usaban solo chaff.
- ⚠ Choca con el juego. La carta `chafitas3` (data/cartas_lee.js) dice que en los Canberra las bengalas "salían de cartuchos de arranque de motor ya usados". En data/tuning.js (BENGALA) se cita a La Nación: "una bengala con paracaídas en cada cartucho del Canberra". Hasta contrastarlo no se toca nada. La duda queda anotada en PREGUNTAS_HISTORICAS.md.

## La espoleta y el tren de fuego
- Según Ureta, toda bomba necesitaba unos 4 segundos para que se armara el tren de fuego. Unas piezas dentro de la espoleta se tenían que alinear para que, al impactar, la bomba explotara.
- Ellos usaban la espoleta con 12 segundos de retardo: armado el tren de fuego y después del impacto, la bomba explotaba 12 s más tarde. Así, si un avión de la escuadrilla venía atrasado, pasaba sobre el buque antes de que explotaran las bombas de los que iban adelante.
- Si el tren de fuego no se alineaba, la bomba nunca iba a explotar.
- Volaban tan bajo que no tenían esos 4 segundos: la bomba pegaba antes. Los ingenieros redujeron el tiempo de la espoleta de 4 a 2 segundos.
- El tren de fuego no puede estar alineado durante el vuelo: si choca un pájaro o algo, explota el avión.
- ⚠ Choca con otra fuente. El pie que propuso MARKETING para el video de las bombas dice "la espoleta tenía tres segundos de armado", citando el libro de la Fuerza Aérea, tomo II. El 17/12 el autor decidió usar un aproximado en los textos públicos: "unos 3 a 4 segundos" (ver PREGUNTAS_HISTORICAS.md).
- En el juego, los tiempos de armado están comprimidos para que se pueda jugar: 0,2 a 0,8 s (`data/blanco.js` ARMA_T y `data/bombas.js` armaT). No buscan ser el número real. Lo que sí respeta la mecánica es la idea: si soltás muy bajo, la bomba no se arma.

## Ataques de noche
- Según Ureta, los Skyhawk no tenían elementos de puntería para atacar de noche.
- En el juego hay dos misiones de campaña de noche: m13 "LA CENA" (`sky: 'moon'`, contra el HMS Broadsword) y m14 "EL TERO" (`sky: 'night'`, contra el HMS Glamorgan). No verifiqué con qué avión se vuelan ni si choca con lo que dice Ureta.

## Los Dagger en San Julián
- El autor anotó del video: Dagger en San Julián y "zafarrancho de combate" el 1° de mayo, durante la noche. Así escrito, la nota no aclara quiénes ni qué pasó. Completarla con el autor.
- Los Dagger no tenían reabastecimiento en vuelo: iban a mucha altura y bajaban en los últimos 5 a 7 minutos.
- Arriba los veían los radares. Al bajar cambiaban de rumbo, para caerle al blanco desde varios lados.
- Podían volar entre 5 y 7 minutos al ras. Si volaban más tiempo al ras, no les quedaba combustible para volver. Volvían "con el olor" (casi sin combustible).
- Según Ureta, los Dagger podían llevar una sola bomba.
- ⚠ Choca con el juego. La carga propia del Dagger es la configuración INDIA, "3 TANQUES + 2 BOMBAS" (`data/cargas.js`), que el autor pidió el 12/10. No se toca nada hasta resolverlo (ver PREGUNTAS_HISTORICAS.md).
- Coincide con el juego: el Dagger tiene `sonda: false` (data/planes.js), así que no hay chancha. Las rutas del libro ya tienen tramo alto y después bajo (`ruta` en data/libro_vuelo.js). No verifiqué si con un Dagger el tramo bajo dura algo parecido a 5–7 minutos.

## La MK-17
- Según Ureta, a la MK-17 le decían "la Bombola": es jerga de los aviadores. En el juego no aparece ese apodo. La MK-17 está en `data/bombas.js`, de 500 kg y origen inglés.

## La formación de ataque
- Según Ureta, atacaban en formación, casi alineados uno al lado del otro y no uno detrás del otro. Así la artillería del buque no tenía tiempo de apuntarle al que venía atrás. La idea era lograr la sorpresa.
- Va de la mano con el retardo de 12 s: si alguno quedaba un poco atrasado, igual pasaba antes de que explotaran las bombas.
- Para comparar con el juego, sin aplicar: el relevo cerca del buque (`RELEVO_ATRAS`) toma al avión que viene unos segundos atrás. Eso supone una escuadrilla en fila, no en línea.

## La formación de ataque, en detalle
- Volaban casi en línea. El líder iba adelante y el siguiente, unos 3 m más atrás de su trompa, y así toda la escuadrilla. De lejos se veía un solo punto, y al lanzar el ataque podían dispersarse.
- Muy juntos, un mismo impacto podía dañar a varios. Muy separados, el misil elegía a uno.
- A una distancia lateral de 50 a 70 m, el radar pasaba de ver un solo eco a ver varios. El misil dudaba, y alguna vez se lo vio pasar de largo.
- Nota: esto completa lo anterior de "casi alineados". El autor lo anotó así; la geometría exacta (3 m hacia atrás y 50–70 m al costado) queda para confirmar en el video.

## La maniobra de G sostenida
- Según Ureta, una maniobra circular con G sostenida, en forma de C, servía para que el misil no pegara.
- Descripción del autor para una pirueta del juego, vista desde la cámara de atrás:
  1. El avión va recto, mirando al frente.
  2. Levanta la trompa y la inclina hasta unos 45°, casi como en el freno (la cobra).
  3. La trompa gira casi 90° y el avión se corre hacia la derecha, manteniendo la cobra: la cabina sigue de frente a la cámara.
  4. Gira hacia el otro extremo de la C y queda con la trompa de frente a la cámara.
  5. Avanza y repite el movimiento hasta volver al estado inicial, de frente.
  - Lo mismo hacia la izquierda, en espejo.

## El Exocet, el ataque del 30/5 y la artillería del buque — 20/12
Lo contó el autor el 20/12 como testimonio de Ureta. No está verificado: falta confirmarlo en el video.

1. **La suelta del Exocet.** El Super Etendard soltaba el misil, que caía como apagado o muerto. Después se encendía, salía hacia adelante y dejaba una estela de humo BLANCO (el motor cohete quemando).
   - El juego hoy: la cinemática horneada (`tools/blender/cine_exocet.py`) lo deja caer 0,35 s (`CAIDA`) antes de prender el motor, con humo `#e2ded6`.
2. **El ataque al Invincible, 30/5.** Pegó PRIMERO el Exocet. Iba unos 10 km adelante de los A-4C, que seguían su estela, y ellos soltaron un par de segundos después del impacto.
   - El juego hoy: en r5 la escolta dura 30 s hasta que el Exocet impacta (`ESCOLTA_DURA` en game.js), y la pasada de las bombas llega 2 s después del impacto (`ESC_FIN.VER`).
3. **Los "copos negros".** La artillería del buque dejaba manchas negras en el aire: los proyectiles que no pegaban estallaban solos a cierta distancia.
   - El juego hoy: el cañón de 4,5" solo levanta columnas de agua o de tierra (`systems/artilleria.js`, `render/columna.js`); no hay estallidos en el aire.
4. **La pintura de los A-4 de San Julián.** Contado por Matías el 20/12. Es el mismo video citado arriba (lo confirmó Matías), cerca de las 3:20:00 (aproximado, según Matías): https://www.youtube.com/watch?v=7WGVVCZrKuc
   - Se agregó la franja amarilla después de que el fuego propio derribara a dos aviones argentinos.
   - Después los repintaron en un "celeste verde" hecho con las pinturas que tenían los vecinos de San Julián.
   - San Julián fue declarada ciudad histórica.
   - Las referencias y lo que hace hoy el juego están en `PREGUNTAS_HISTORICAS.md`, sección "A-4 de San Julián: franjas amarillas y el celeste verde".

## Frases
- "Con poco, hicimos mucho." Al autor le gusta. Antes de usarla citada en un texto público, hay que confirmar en el video que la dice así, textual.

- "El que ganó la guerra tiene el poder de la comunicación." Misma condición: antes de citarla, confirmar en el video que la dice textual.

## Para revisar después (ideas de juego, nada aplicado)
El autor pidió anotarlas y revisarlas más adelante. No se aplica nada sin su OK.
- **Radar del buque:** ¿a qué distancia empieza hoy a verte el buque? Comparar con los 12–15 km de Ureta.
- **Perfil de vuelo:** primero alto, después la chancha y después bajo. ¿Encaja con la estructura de CICLO y el libro?
- **Consumo:** volar bajo gasta más combustible. ¿El juego ya lo modela?
- **Silencio de radio:** las charlas en vuelo podrían tener un costo, como que te detecten antes.
- **Bengalas de los Canberra:** la carta `chafitas3` y lo que dice Ureta no coinciden. Resolver antes de tocar nada.
- **Retardo de 12 s:** la explosión podría llegar un poco después de pasar, vista hacia atrás. Hoy explota a la vista por pedido del autor.
- **Ataque en línea:** el relevo cerca del buque toma al avión que viene atrás, como si la escuadrilla fuera en fila. ¿Pasar la formación a línea en la pasada final?
- **Dagger al ras, con límite:** volar al ras más de 5–7 minutos podría dejar al Dagger sin combustible para volver. Hacerlo visible como presupuesto de minutos al ras.
- **Bajar y desviarse:** después del tramo alto, cambiar de rumbo para entrar al blanco desde otro lado, y que el radar pierda el rastro.
- **"La Bombola":** usar el apodo de la MK-17 en la ficha de la bomba, en una carta o en una línea de un piloto.
- **Formación "un solo punto":** escuadrilla cerrada de lejos que se abre al atacar. Muy cerca, un impacto daña a varios. A 50–70 m de costado, el misil duda entre varios ecos y a veces pasa de largo.
- **Pirueta "G sostenida" (C):** a izquierda y a derecha, para esquivar misiles (ver la descripción arriba).
- **Noche:** que las misiones de Skyhawk arranquen de tarde y se hagan de noche durante el vuelo, en vez de despegar ya de noche (idea del autor, 17/12).
- **Dato para una carta o placa:** el tren de fuego no se alineaba en vuelo porque, si chocaba un pájaro, explotaba el avión.
