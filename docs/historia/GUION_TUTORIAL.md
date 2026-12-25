# RASANTE · Guion del tutorial

*Todas las líneas de las 4 etapas, textuales, en el orden en que salen. Extraído de `src/data/tutorial.js` (árbol de trabajo del 12/12/2026).*

**Cómo leerlo:** *pausa* = el juego se congela; *radio en vuelo* = sale por radio sin frenar; *radio, al cumplir* = cuando el jugador hace lo que pide el paso. El código entre comillas invertidas (`TUT1_HOLA_010`) identifica cada línea: corregí el texto y dejá el código.

## ETAPA 1 · DESPEGAR Y VOLAR

### Paso 1 · TUT1_HOLA

*Momento: Al empezar la etapa.*

- `TUT1_HOLA_010` **EL TURCO** *(pausa)*: Hola, Tero. Acá Turco. Hoy el que vuela sos vo': probás tu pajarraco.
- `TUT1_HOLA_020` **PICHÓN** *(radio en vuelo)*: Y yo te asisto por radio. Me leí el manual. Dos veces.
- `TUT1_HOLA_030` **EL TURCO** *(radio en vuelo)*: Los manuales no vuelan, changuito.

### Paso 2 · TUT1_DESPEGUE

*Momento: Al terminar el paso anterior.*

- `TUT1_DESPEGUE_010` **EL TURCO** *(pausa)*: Pa despegar, aumentá la potencia arriba del 60 % y, cuando agarre velocidá, tirá pa' arriba.
- `TUT1_DESPEGUE_020` **PICHÓN** *(radio en vuelo)*: Con menos del 60 % de potencia no levanta.

*El cartel le pide al jugador: «POTENCIA ARRIBA DEL 60 % Y TIRÁ ARRIBA PARA DESPEGAR».*

*Al cumplir:*

- `TUT1_DESPEGUE_OK_010` **PICHÓN** *(radio, al cumplir)*: Despegaste. Como dice el manual.

### Paso 3 · TUT1_SOSTEN

*Momento: Al terminar el paso anterior. Solo con MODO POTENCIA SUAVE · CARGA / SUAVE · MANTENER; con los otros modos el paso se saltea.*

- `TUT1_SOSTEN_010` **PICHÓN** *(pausa)*: Cada vez que llevás la potencia a 100, el avión toma potencia vertical y se mantiene en su altura lo que dure la barra de potencia.
- `TUT1_SOSTEN_020` **PICHÓN** *(pausa)*: Cuando la barra de potencia llega a cero, el avión sigue planeando pero comienza a descender.
- `TUT1_SOSTEN_030` **PICHÓN** *(pausa)*: Si lo dejás clavado en 100, el motor recalienta y el avión empieza a subir.

*El cartel le pide al jugador: «CARGÁ EL SOSTÉN».*

*Al cumplir:*

- `TUT1_SOSTEN_OK_010` **EL TURCO** *(radio, al cumplir)*: Eso. Así se vuela sin andar subiendo y bajando.

### Paso 4 · TUT1_POTENCIA

*Momento: Al terminar el paso anterior. Solo con MODO POTENCIA REGULADOR; con los otros modos el paso se saltea.*

- `TUT1_POTENCIA_010` **PICHÓN** *(pausa)*: Esta es la potencia del motor. Si aumenta o disminuye, variás la velocidad del vuelo. Si la llevás a 0 % empezás a caer. Si la llevás a 100 % por mucho tiempo, recalienta el motor.
- `TUT1_POTENCIA_020` **PICHÓN** *(pausa)*: Con el reloj en 21 % o menos pierde sustentación y no sube. Del 80 % para arriba sube con todo. No hace falta llevarla al 100 %.

### Paso 5 · TUT1_GAS

*Momento: Al terminar el paso anterior. Solo con MODO POTENCIA NORMAL / ESTABLE / REGULADOR; con los otros modos el paso se saltea.*

- `TUT1_GAS_010` **EL TURCO** *(pausa)*: Arriba subís, abajo bajás. Soltá y se queda. Subí un poco.
- `TUT1_GAS_020` **PICHÓN** *(radio en vuelo)*: Técnicamente es el timón de profundidad…
- `TUT1_GAS_030` **EL TURCO** *(radio en vuelo)*: ¿Qué dice? Dale, Tero.

*El cartel le pide al jugador: «SUBÍ HASTA UNOS 30 METROS».*

*Al cumplir:*

- `TUT1_GAS_OK_010` **EL TURCO** *(radio, al cumplir)*: Va, va. Bien.

### Paso 6 · TUT1_ROLAR

*Momento: Al terminar el paso anterior.*

- `TUT1_ROLAR_010` **PICHÓN** *(pausa)*: Rolar: girás sobre tu eje. El horizonte te dice cómo quedaste.
- `TUT1_ROLAR_020` **EL TURCO** *(radio en vuelo)*: Y volvé derecho, que me mareo.

*El cartel le pide al jugador: «ROLÁ A LA IZQUIERDA Y SOSTENÉ», después «AHORA ROLÁ A LA DERECHA Y SOSTENÉ».*

*Al cumplir:*

- `TUT1_ROLAR_OK_010` **EL TURCO** *(radio, al cumplir)*: Bien. No he vomitao.

### Paso 7 · TUT1_TURBO

*Momento: Al terminar el paso anterior.*

- `TUT1_TURBO_010` **PICHÓN** *(pausa)*: Poscombustión: mucha más velocidad, pero gasta el triple.
- `TUT1_TURBO_020` **EL TURCO** *(pausa)*: La rayita azul de la velocidad es lo que te queda de poscombustión, ura: se gasta y se carga sola.
- `TUT1_TURBO_030` **EL TURCO** *(radio en vuelo)*: Por eso mirá la nafta, ura. No es de adorno.

*El cartel le pide al jugador: «PRENDÉ LA POSCOMBUSTIÓN».*

*Al cumplir:*

- `TUT1_TURBO_OK_010` **EL TURCO** *(radio, al cumplir)*: Eso, ura. Largalo, que te chupa la nafta.

### Paso 8 · TUT1_PAUSA

*Momento: Al terminar el paso anterior.*

- `TUT1_PAUSA_010` **EL TURCO** *(radio en vuelo)*: Si te olvidás de algo, podés pausar. Ahí ta to ordenao.

### Paso 9 · TUT1_PICADA

*Momento: Al terminar el paso anterior.*

- `TUT1_PICADA_010` **PICHÓN** *(pausa)*: Ahora bajá. Mirá la aguja de la altura: el agua no se toca.

*El cartel le pide al jugador: «ANDÁ POR DEBAJO DE LOS 12 METROS».*

*Al cumplir:*

- `TUT1_PICADA_OK_010` **PICHÓN** *(radio, al cumplir)*: El mar está más cerca de lo que parece.

### Paso 10 · TUT1_RASANTE

*Momento: Al terminar el paso anterior.*

- `TUT1_RASANTE_010` **PICHÓN** *(pausa)*: Ahora bajá hasta casi tocar el agua: a menos de 5 metros.
- `TUT1_RASANTE_020` **EL TURCO** *(radio en vuelo)*: ¡OJO! Si la tocás a esa velocidá, te hace pingo.

*El cartel le pide al jugador: «VOLÁ A 5 METROS O MENOS DEL AGUA POR 8 SEGUNDOS».*

*Al cumplir:*

- `TUT1_RASANTE_OK_010` **PICHÓN** *(radio, al cumplir)*: ¡Eso se llama VUELO RASANTE! Pegado al agua, abajo de todo, donde nadie te espera.

### Paso 11 · TUT1_SAL

*Momento: Al terminar el paso anterior. Al abrirse, el vidrio se llena de salitre de golpe.*

- `TUT1_SAL_010` **EL TURCO** *(pausa)*: ¡Pará, ura! Mirá el vidrio: se te ha llenao de salitre.

*El cartel le pide al jugador: «SUBÍ POR ENCIMA DE LOS 200 METROS».*

*Al cumplir:*

- `TUT1_SAL_OK_010` **PICHÓN** *(radio, al cumplir)*: Ahora sí. Volvé a rasante, que a esa altura el radar enemigo ya te vió.

### Paso 12 · TUT2_RASANTE

*Momento: Al terminar el paso anterior.*

- `TUT2_RASANTE_010` **PICHÓN** *(pausa)*: Cuando te mantengas en rasante aparecerá una barra naranja: PERFECTO. Si mantenés esa altura por 4 segundos, podés armar el RASANTE perfecto.
- `TUT2_RASANTE_020` **EL TURCO** *(pausa)*: Luego de los 4 segundos, aparece otra barra con una zona amarilla. Dale justo cuando la aguja pase esa zona. Cada acierto es una carga.
- `TUT2_RASANTE_030` **PICHÓN** *(pausa)*: Cada acierto llena una carga del poder RASANTE. Cuando lo completás, el radar te pierde y el cañón tira solo. Pero esquivá: los golpes duelen igual.

*El cartel le pide al jugador: «VOLÁ A MENOS DE 7,5 METROS POR 4 SEGUNDOS», después «PARA ACTIVAR EL RASANTE, APRETÁ CUANDO LA AGUJA PASA POR EL AZUL».*

*Al cumplir:*

- `TUT2_RASANTE_OK_010` **PICHÓN** *(radio, al cumplir)*: ¡Eso es RASANTE! El radar no te ve. Si viene una ola, esquivala de costado o subí un toque.

### Paso 13 · TUT1_TABLERO

*Momento: Al terminar el paso anterior.*

- `TUT1_TABLERO_010` **EL TURCO** *(pausa)*: Esto es lo importante: velocidá, horizonte y altura. Lo demás, de reojo.
- `TUT1_TABLERO_020` **EL TURCO** *(radio en vuelo)*: Los relojes los he calibrao yo.

### Paso 14 · TUT1_MANDOS

*Momento: Al terminar el paso anterior. Mientras se dice, se muestra el dibujo del mando (joystick o teclado).*

- `TUT1_MANDOS_010` **PICHÓN** *(pausa)*: Estos son todos tus mandos. Si te olvidás de alguno, están en la pausa.

### Paso 15 · TUT1_FIN

*Momento: Al terminar el paso anterior.*

- `TUT1_FIN_010` **EL TURCO** *(pausa)*: Arriba está la barra de ruta. Te dice cuánto falta y pa dónde. Por hoy, estamo.
- `TUT1_FIN_020` **PICHÓN** *(radio en vuelo)*: Mañana, las armas. Tengo ideas para el cañón…
- `TUT1_FIN_030` **EL TURCO** *(radio en vuelo)*: Chango, ya te dije… eso no se puede… pero… mañana me mostrás.

### Paso 16 · TUT1_LIBRE

*Momento: Al terminar el paso anterior.*

- `TUT1_LIBRE_010` **EL TURCO** *(pausa)*: Volá lo que quierás. Pa terminar: pausa, TERMINAR ETAPA.

*El cartel le pide al jugador: «PRÁCTICA LIBRE · PARA TERMINAR: PAUSA → TERMINAR ETAPA».*

## ETAPA 2 · PELEAR

### Paso 1 · TUT2_HOLA

*Momento: Al empezar la etapa.*

- `TUT2_HOLA_010` **EL TURCO** *(pausa)*: Hoy, el cañón. Lo he limpiao anoche, no me lo ensuciés.
- `TUT2_HOLA_020` **PICHÓN** *(radio en vuelo)*: Pusimos globos de práctica. Les dibujé caritas.
- `TUT2_HOLA_030` **EL TURCO** *(radio en vuelo)*: Esas caritas cajetas…

### Paso 2 · TUT2_CANON

*Momento: Al terminar el paso anterior.*

- `TUT2_CANON_010` **EL TURCO** *(pausa)*: Tira pa donde apunta la nariz de tu avión. Ponete de frente a la misma altura y bajales el cargador.
- `TUT2_CANON_020` **PICHÓN** *(pausa)*: Rompelos o esquivalos. Si tirás de corrido, el cañón se calienta y se traba.

*El cartel le pide al jugador: «ROMPÉ O ESQUIVÁ 10 GLOBOS».*

*Si el cañón se traba de tanto tirar (una vez en el paso):*

- `TUT2_CALOR_010` **PICHÓN** *(radio en vuelo)*: Se trabó, ya se destraba solo. Mantené un momento y soltá: ni de corrido ni de a un tiro, Tero.
- `TUT2_CALOR_020` **PICHÓN** *(radio en vuelo)*: La temperatura afecta al cañón: por ejemplo, el frío lo traba.

*Al cumplir:*

- `TUT2_CANON_OK_010` **EL TURCO** *(radio, al cumplir)*: Diez. Bieeen, uuraa.

### Paso 3 · TUT2_HARRIER

*Momento: Al terminar el paso anterior.*

- `TUT2_HARRIER_010` **EL TURCO** *(pausa)*: E ura, Harriers. Vienen de frente, ligero, y van a buscar tu retaguardia.
- `TUT2_HARRIER_020` **PICHÓN** *(pausa)*: Tratá de evitar que pasen detrás tuyo: ponete de frente y tirales antes de que te pasen.

*El cartel le pide al jugador: «DERRIBÁ 2 HARRIERS».*

*Al cumplir:*

- `TUT2_HARRIER_OK_010` **PICHÓN** *(radio, al cumplir)*: ¡Los bajaste! Así: de frente, antes de que te pasen.

### Paso 4 · TUT2_TONEL

*Momento: Al terminar el paso anterior.*

- `TUT2_TONEL_010` **PICHÓN** *(pausa)*: Para esquivar los obstáculos de frente podés hacer una pirueta. Probá un tonel: una vuelta entera, para el lado que quieras.

*El cartel le pide al jugador: «TONEL: 2 TOQUES BIEN RÁPIDOS PARA EL MISMO LADO».*

*Al cumplir:*

- `TUT2_TONEL_OK_010` **EL TURCO** *(radio, al cumplir)*: Bieeeen, uraaa.

### Paso 5 · TUT2_MISIL_FRENTE

*Momento: Al terminar el paso anterior.*

- `TUT2_MISIL_FRENTE_010` **PICHÓN** *(radio en vuelo)*: ¡Eso es un tonel! Hay más de veinte piruetas: las ves todas en la pausa.
- `TUT2_MISIL_FRENTE_020` **PICHÓN** *(radio en vuelo)*: ¡Misil de frente! Esquivalo.

*El cartel le pide al jugador: «ESQUIVÁ 1 SIDEWINDER DE FRENTE».*

*Si el misil de práctica le pega, una por golpe; con la tercera se pasa igual:*

- `TUT2_MISIL_FRENTE_NO1_010` **PICHÓN** *(radio en vuelo)*: No, así no. Correte al costado.
- `TUT2_MISIL_FRENTE_NO2_010` **PICHÓN** *(pausa)*: Así tampoco. Va derecho a donde estabas: correte bien al costado y quedate ahí. O hacé una pirueta cuando lo tengas encima.
- `TUT2_MISIL_FRENTE_NO3_010` **PICHÓN** *(radio en vuelo)*: Dejá, ya te va a salir. Seguimos.

*Al cumplir:*

- `TUT2_MISIL_FRENTE_OK_010` **EL TURCO** *(radio, al cumplir)*: Eso. Pasó de largo, chango.

### Paso 6 · TUT2_MISIL_COLA

*Momento: Al terminar el paso anterior.*

- `TUT2_MISIL_COLA_010` **PICHÓN** *(radio en vuelo)*: ¡Sidewinder atrás! Frená de golpe, que se pasa de largo.

*El cartel le pide al jugador: «FRENÁ PARA ESQUIVAR EL MISIL». Con otra pirueta lo esquiva, pero no cuenta: sale otro.*

*Cada vez que el misil de práctica le pega al jugador:*

- `TUT2_MISIL_COLA_TEDIO_010` **PICHÓN** *(radio en vuelo)*: Te alcanzó. Frená antes de que llegue. Ahí va otro.

*Al cumplir:*

- `TUT2_MISIL_COLA_OK_010` **EL TURCO** *(radio, al cumplir)*: ¡Se fue de largo! Ya está.

### Paso 7 · TUT2_MORTAL

*Momento: Al terminar el paso anterior.*

- `TUT2_MORTAL_010` **PICHÓN** *(radio en vuelo)*: ¡Viene otro! Ahora combiná: frená, subí y bajá enseguida.

*El cartel le pide al jugador: «FRENÁ», «SUBÍ», «BAJÁ», cada uno con su mando.*

*Si frena sin dar la vuelta, o el misil le pega, una por intento; con la tercera se pasa igual:*

- `TUT2_MORTAL_NO1_010` **PICHÓN** *(radio en vuelo)*: No, así no. Apenas frena, subí y bajá.
- `TUT2_MORTAL_NO2_010` **PICHÓN** *(radio en vuelo)*: Así tampoco. Más rápido: con la trompa arriba, subí y bajá.
- `TUT2_MORTAL_NO3_010` **PICHÓN** *(radio en vuelo)*: Dejá, ya te va a salir. Seguimos.

*Al cumplir:*

- `TUT2_MORTAL_OK_010` **PICHÓN** *(radio, al cumplir)*: ¡Eso es un mortal! Las piruetas se combinan.

### Paso 8 · TUT2_CHAFITAS

*Momento: Al terminar el paso anterior. Espera a que el misil de práctica esté en la cola.*

- `TUT2_CHAFITAS_010` **EL TURCO** *(pausa)*: Lanzá chaff para perderlo.
- `TUT2_CHAFITAS_020` **PICHÓN** *(radio en vuelo)*: Chafitas, Turco. Les puse de nombre chafitas.

*El cartel le pide al jugador: «LARGÁ LAS CHAFITAS».*

*Cada vez que el misil de práctica le pega al jugador:*


*Al cumplir:*

- `TUT2_CHAFITAS_OK_010` **EL TURCO** *(radio, al cumplir)*: Eso, vago.

### Paso 9 · TUT2_MOMENTUM

*Momento: Al terminar el paso anterior.*

- `TUT2_MOMENTUM_010` **PICHÓN** *(radio en vuelo)*: Otra forma: con el misil atrás, prendé la poscombustión de golpe y puede que te pierda.
- `TUT2_MOMENTUM_020` **PICHÓN** *(pausa)*: La concentración: la activás y el tiempo se pone lento, y vos te movés más rápido. Hay dos cargas: se llenan de a una. Con las dos llenas, activala otra vez y te dura el doble.
- `TUT2_MOMENTUM_030` **EL TURCO** *(radio en vuelo)*: Como cuando uno se concentra en serio, vago: todo pasa despacito.

*El cartel le pide al jugador: «ANDÁ POR DEBAJO DE LOS 10 METROS», después «ACTIVÁ LA CONCENTRACIÓN», después «ESQUIVÁ 2 GLOBOS CON CONCENTRACIÓN».*

*Al cumplir:*

- `TUT2_MOMENTUM_OK_010` **PICHÓN** *(radio, al cumplir)*: De película, ¿no?

### Paso 10 · TUT2_DANO

*Momento: Al terminar el paso anterior.*

- `TUT2_DANO_010` **EL TURCO** *(pausa)*: Si te pegan, lo sufre la chapa: ese reloj. Si baja mucho, volvé.
- `TUT2_DANO_020` **PICHÓN** *(radio en vuelo)*: Y la nafta es lo que te trae de vuelta.
- `TUT2_DANO_030` **EL TURCO** *(radio en vuelo)*: Lo que te trae de vuelta soy yo, que arreglo los pajarracos hechos pingo.

### Paso 11 · TUT2_FIN

*Momento: Al terminar el paso anterior.*

- `TUT2_FIN_010` **EL TURCO** *(pausa)*: Mañana metemos bomba.
- `TUT2_FIN_020` **PICHÓN** *(radio en vuelo)*: Tengo una idea para la antiaérea, Turco…
- `TUT2_FIN_030` **EL TURCO** *(radio en vuelo)*: Chango…

*Al cumplir:*

- `TUT2_FIN_OK_010` **PICHÓN** *(radio, al cumplir)*: Ya sé, ya sé. Mañana le muestro.

## ETAPA 3 · LA PASADA Y LA VUELTA

### Paso 1 · TUT3_HOLA

*Momento: Al empezar la etapa.*

- `TUT3_HOLA_010` **EL TURCO** *(pausa)*: Hoy la pasada de verdá. Te he colgao una bomba de práctica.

### Paso 2 · TUT3_RADAR

*Momento: Al terminar el paso anterior.*

- `TUT3_RADAR_010` **PICHÓN** *(pausa)*: El radar inglés te ve arriba de la raya verde. Subí a verlo y bajá rápido.
- `TUT3_RADAR_020` **PICHÓN** *(radio en vuelo)*: Abajo del radar no existimos.

*El cartel le pide al jugador: «SUBÍ POR ENCIMA DEL NIVEL DEL RADAR», después «VOLVÉ POR DEBAJO DEL NIVEL DEL RADAR».*

*Al cumplir:*

- `TUT3_RADAR_OK_010` **EL TURCO** *(radio, al cumplir)*: El radar avisa y después te tira. Tenés poco tiempo para bajar.

### Paso 3 · TUT3_SECUND

*Momento: Al terminar el paso anterior.*

- `TUT3_SECUND_010` **EL TURCO** *(pausa)*: Abajo a la derecha está todo lo que podés soltar. Podés soltar la bomba o los tanques de combustible para ganar velocidad, pero perdés capacidad de combustible.

*El cartel le pide al jugador: «ELEGÍ LOS TANQUES», después «VOLVÉ A LA BOMBA».*

*Al cumplir:*

- `TUT3_SECUND_OK_010` **EL TURCO** *(radio, al cumplir)*: Bien. No largués los tanques en vez de la bomba.

### Paso 3 bis · TUT3_QUE_ES

*Momento: Al terminar el paso anterior. Con el dibujo «misil o bomba».*

- `TUT3_QUE_ES_010` **PICHÓN** *(pausa)*: Esto no es un misil: es una bomba, y cae.

### Paso 4 · TUT3_BLANCO

*Momento: Al terminar el paso anterior. Espera a que falte menos del 35 % del camino al buque.*

- `TUT3_BLANCO_010` **PICHÓN** *(pausa)*: Ahí está el buque. Subí a unos 12 metros, apuntá y, sin dejar de apuntar, ¡soltala cuando la mira titile en verde!
- `TUT3_BLANCO_020` **PICHÓN** *(radio en vuelo)*: Desde muy abajo toca el agua antes de llegar. Y en blanco todavía no: esperá el verde.
- `TUT3_BLANCO_030` **PICHÓN** *(radio en vuelo)*: Si errás, otra pasada. El casco no se va.

*El cartel le pide al jugador: «BOMBARDEÁ EL BUQUE», después «PEGALE AL BUQUE».*

### Paso 5 · TUT3_ESCAPE

*Momento: Al terminar el paso anterior.*

- `TUT3_ESCAPE_010` **EL TURCO** *(pausa)*: ¡Le diste! Ahora escapá rasante, que te tiran.

*El cartel le pide al jugador: «ESCAPÁ DE LA ZONA PEGADO AL AGUA», después «ESCAPÁ AL RAS DEL AGUA, LEJOS DEL RADAR».*

*Al cumplir:*

- `TUT3_BLANCO_OK_010` **PICHÓN** *(radio, al cumplir)*: A casa.

### Paso 6 · TUT3_NAFTA

*Momento: Al terminar el paso anterior.*

- `TUT3_NAFTA_010` **PICHÓN** *(pausa)*: Mirá la nafta: queda poca. El turbo y el ras la gastan.

### Paso 7 · TUT3_CHANCHA

*Momento: Al terminar el paso anterior.*

- `TUT3_CHANCHA_010` **EL TURCO** *(pausa)*: Llamá a la Chancha, el Hércules cisterna. Ponete atrás y abajo de la manguera, quietito.

*El cartel le pide al jugador: «LLAMÁ A LA CHANCHA», después «ESPERÁ QUE LLEGUE LA CHANCHA».*

*Al cumplir:*

- `TUT3_CHANCHA_OK_010` **EL TURCO** *(radio, al cumplir)*: La Chancha no falla nunca. Bueno, casi.

### Paso 8 · TUT3_FIN

*Momento: Al terminar el paso anterior.*

- `TUT3_FIN_010` **EL TURCO** *(pausa)*: Ya sabés lo básico, Tero. Esta noche te pinto la estrellita.
- `TUT3_FIN_020` **PICHÓN** *(radio en vuelo)*: La primera.
- `TUT3_FIN_030` **EL TURCO** *(radio en vuelo)*: Ahora… mate. Poné la pava, Pichón.

*Al cumplir:*

- `TUT3_FIN_OK_010` **PICHÓN** *(radio, al cumplir)*: Dele, don. Yo cebo.

## ETAPA 4 · LAS ISLAS

### Paso 1 · TUT4_HOLA

*Momento: Al empezar la etapa.*

- `TUT4_HOLA_010` **EL TURCO** *(pausa)*: Esto es Malvinas, Tero. Buscá la base costera y largale la bomba. Te quiero mucho.

### Paso 2 · TUT4_RADAR

*Momento: Al terminar el paso anterior.*

- `TUT4_RADAR_010` **PICHÓN** *(pausa)*: Arriba dice en qué radar estás. En el inglés, a más de 20 metros te ven y salen los Harrier.
- `TUT4_RADAR_020` **EL TURCO** *(radio en vuelo)*: Ya sabés: esquivá el misil o bajalos de un hondazo.

### Paso 3 · TUT4_BLANCO

*Momento: Al terminar el paso anterior.*

- `TUT4_BLANCO_010` **PICHÓN** *(radio en vuelo)*: La brújula te dice dónde queda la base.

*El cartel le pide al jugador: «SOLTÁ LA BOMBA SOBRE LA BASE COSTERA», después «ROMPÉ LA BASE COSTERA».*

*Al cumplir:*

- `TUT4_BLANCO_OK_010` **PICHÓN** *(radio, al cumplir)*: ¡Le diste a la base!

### Paso 4 · TUT4_FIN

*Momento: Al terminar el paso anterior.*

- `TUT4_FIN_010` **EL TURCO** *(radio en vuelo)*: Ya conocés las islas. Otra estrellita.
- `TUT4_FIN_020` **PICHÓN** *(radio en vuelo)*: Ahora sí, lo principal lo sabés.

*Al cumplir:*

- `TUT4_FIN_OK_010` **EL TURCO** *(radio, al cumplir)*: Volvé entero, changuito. Hay mate.

### Paso 5 · TUT4_LIBRE: la charla del vuelo libre

*Radio en vuelo, sin frenar. Cada tema una sola vez, cuando pasa lo suyo.*

- `TUT4_RELIEVE_CH_010` **PICHÓN** *(radio en vuelo)*: Los 20 metros se cuentan desde el suelo.
- `TUT4_CHANCHA_010` **PICHÓN** *(radio en vuelo)*: La Chancha acá es gratis. Llamala a menos de 460.
- `TUT4_VISTO_010` **PICHÓN** *(radio en vuelo)*: ¡Te vieron! Diez segundos abajo de 20 metros.
- `TUT4_ENCIMA_010` **EL TURCO** *(radio en vuelo)*: ¡Pa' Puerto Argentino, vago! En nuestro radar no se meten.
- `TUT4_SEACAT_010` **PICHÓN** *(radio en vuelo)*: ¡Sea Cat! Las chafitas no sirven: quebrá temprano.
- `TUT4_SEAWOLF_010` **PICHÓN** *(radio en vuelo)*: ¡Sea Wolf! Quebrá de costado a último momento.
- `TUT4_TRABADA_010` **EL TURCO** *(radio en vuelo)*: Se ha trabao. Tirala de nuevo, vago.
- `TUT4_NO_ESTALLO_010` **PICHÓN** *(radio en vuelo)*: Le diste, pero no estalló: así no se hunde.
- `TUT4_PISTA_010` **PICHÓN** *(radio en vuelo)*: Acá no se aterriza. En ARCADE sí: cargás y mejorás.
- `TUT4_EYECCION_010` **EL TURCO** *(radio en vuelo)*: Si el avión no da más, saltá antes de pegar, vago.
- `TUT4_EYECCION_020` **PICHÓN** *(radio en vuelo)*: En nuestra zona paga mucho más que en la enemiga.

## AVISOS (en las 4 etapas)

*Salen por la radio, sin frenar el juego, cuando pasa algo. De cada grupo se dice una sola línea por vez.*

### AV_TUT_AGUA

*Momento: Un golpe contra el agua o el suelo que no derriba. Una al azar, sin repetir la anterior; como mucho una cada 5 s.*

- `AV_TUT_AGUA_010` **EL TURCO** *(radio en vuelo)*: ¡El mar, Tero! Pegao, sí. Adentro, no.
- `AV_TUT_AGUA_020` **PICHÓN** *(radio en vuelo)*: Eso fue agua salada. ¡Arriba, arriba!
- `AV_TUT_AGUA_030` **EL TURCO** *(radio en vuelo)*: Se hizo aca la chapa. Dejá, la enderezo yo después. Subí, carnero.

### AV_TUT_CHOQUE

*Momento: Cualquier otro golpe que no derriba. Una al azar, sin repetir la anterior; como mucho una cada 5 s.*

- `AV_TUT_CHOQUE_010` **EL TURCO** *(radio en vuelo)*: Eso ha sido el viento. Seguí.
- `AV_TUT_CHOQUE_020` **PICHÓN** *(radio en vuelo)*: No había viento, Turco. Mirá adelante, Tero.
- `AV_TUT_CHOQUE_030` **EL TURCO** *(radio en vuelo)*: ¿Qué asimo, Tero? Otro golpe así y te cobro la chapa.

### AV_TUT_PISO

*Momento: Cuando un golpe deja la salud en el mínimo.*

- `AV_TUT_PISO_010` **EL TURCO** *(radio en vuelo)*: ¿Qué hacé vo? Tero, si me hacés pingo al avión te hago aca, carnero.

### AV_TUT_ROCE

*Momento: Al rozar el agua sin chocar. Una al azar; como mucho una cada 9 s.*

- `AV_TUT_ROCE_010` **EL TURCO** *(radio en vuelo)*: ¡Cuidao, cuidao!
- `AV_TUT_ROCE_020` **PICHÓN** *(radio en vuelo)*: Estás rozando. Subí un palmo.
- `AV_TUT_ROCE_030` **EL TURCO** *(radio en vuelo)*: Tené cuidao, que la sal se come la chapa.

### AV_TUT_PISTA

*Momento: Cuando se termina la pista sin despegar: una por intento, en orden. (Con MODO POTENCIA REGULADOR no sale: el avión sigue.)*

- `AV_TUT_PISTA_010` **EL TURCO** *(radio en vuelo)*: ¡Se te ha acabao la pista! Va de nuevo. Arriba del 60 % la potencia, carnero.
- `AV_TUT_PISTA_020` **PICHÓN** *(radio en vuelo)*: Te faltó velocidad, Tero. Aumentá la potencia arriba del 60 % desde el principio.
- `AV_TUT_PISTA_030` **EL TURCO** *(radio en vuelo)*: No lo largué. Hasta ashiiiiba.

### AV_TUT_ERRO

*Momento: Cuando la bomba erra el buque o cae larga (etapa 3). Una al azar, sin repetir la anterior.*

- `AV_TUT_ERRO_010` **PICHÓN** *(radio en vuelo)*: Erraste. Soltala más temprano.
- `AV_TUT_ERRO_020` **EL TURCO** *(radio en vuelo)*: Intentemo otra pasada. Ese casco no se va a ningún lao.
- `AV_TUT_ERRO_030` **PICHÓN** *(radio en vuelo)*: Más alto: soltada muy baja no se arma. Esperá que las barritas entren en lo amarillo.

## APÉNDICE · Escenas escritas que hoy no se dicen

*Están en el código pero ningún paso ni aviso las usa (quedaron de versiones anteriores del tutorial).*

### TUT1_MANDO

- `TUT1_MANDO_010` **PICHÓN** *(pausa)*: Mirá los mandos antes de salir. En la pausa están todos.

### TUT1_SAL_BAJA

- `TUT1_SAL_BAJA_010` **EL TURCO** *(pausa)*: Limpito el vidrio, ura. Ahora bajá vertical, que acá arriba te ven.
- `TUT1_SAL_BAJA_020` **PICHÓN** *(pausa)*: Igual que para subir, pero al revés: primero la COBRA y, con la trompa parada, en picada.

### TUT1_HIELO

- `TUT1_HIELO_010` **EL TURCO** *(pausa)*: ¿Notás pesado al avión? El frío y las nubes te generan hielo en las alas. Prestá atención a la temperatura cada tanto.
- `TUT1_HIELO_020` **PICHÓN** *(pausa)*: Si subís por encima de las nubes la temperatura va bajando; cerca del mar es más templada. Volvé a rasante y el hielo se derrite.
- `TUT1_HIELO_030` **PICHÓN** *(radio en vuelo)*: El clima cambia todo el tiempo. Mirá el cielo antes de salir.

### TUT1_HIELO_OK

- `TUT1_HIELO_OK_010` **PICHÓN** *(pausa)*: Se derritió. Por eso volamos rasante.

### TUT1_ESQUIVAR

- `TUT1_ESQUIVAR_010` **PICHÓN** *(pausa)*: Si algo viene de frente, deslizate al costado.
- `TUT1_ESQUIVAR_020` **EL TURCO** *(radio en vuelo)*: Pa los dos lao, que el avión no es rengo.

### TUT1_ESQUIVAR_OK

- `TUT1_ESQUIVAR_OK_010` **PICHÓN** *(pausa)*: ¡Perfecto! Bueno, casi.

### TUT1_OLAS

- `TUT1_OLAS_010` **EL TURCO** *(pausa)*: Vienen olas: esquivalas o pasales por arriba. Una sola te desfigura.

### TUT1_OLAS_OK

- `TUT1_OLAS_OK_010` **PICHÓN** *(pausa)*: Ni una pluma, Tero.

### TUT1_PAUSA_OK

- `TUT1_PAUSA_OK_010` **EL TURCO** *(pausa)*: Bien. Seguimo.

### TUT1_FIN_OK

- `TUT1_FIN_OK_010` **EL TURCO** *(pausa)*: …Bueno. Mañana me mostrás.

### TUT2_RAS_ESQUIVA

- `TUT2_RAS_ESQUIVA_010` **EL TURCO** *(pausa)*: No te hace inmortal: esquivá los globos en rasante.

### TUT2_RAS_ESQUIVA_OK

- `TUT2_RAS_ESQUIVA_OK_010` **EL TURCO** *(pausa)*: Más aciertos, más rasante. Ese es el negocio.

### TUT3_PIRUETAS

- `TUT3_PIRUETAS_010` **PICHÓN** *(pausa)*: Hay más piruetas: las ves todas en la pausa.
- `TUT3_PIRUETAS_020` **EL TURCO** *(radio en vuelo)*: Volvé entero, no desfigurao.

### TUT3_PIRUETAS_OK

- `TUT3_PIRUETAS_OK_010` **PICHÓN** *(pausa)*: Algún día las probamos todas.

### TUT3_APROX

- `TUT3_APROX_010` **PICHÓN** *(pausa)*: La pista. Llegá despacio y bajá el tren antes de tocar.

### TUT3_APROX_OK

- `TUT3_APROX_OK_010` **EL TURCO** *(pausa)*: En casa. Entero, más o menos.

### TUT4_RUMBO

- `TUT4_RUMBO_010` **PICHÓN** *(pausa)*: La brújula: tu rumbo y dónde queda el objetivo. Virá a los dos lados.

### TUT4_RUMBO_OK

- `TUT4_RUMBO_OK_010` **EL TURCO** *(pausa)*: Ya sabés pa dónde va la nariz.

### TUT4_RELIEVE

- `TUT4_RELIEVE_010` **EL TURCO** *(pausa)*: Acá la altura es desde el suelo: un cerro te la come.
- `TUT4_RELIEVE_020` **PICHÓN** *(pausa)*: Volá rasante, pegado al relieve, abajo de la raya.

### TUT4_RELIEVE_OK

- `TUT4_RELIEVE_OK_010` **PICHÓN** *(pausa)*: El cerro también te tapa del radar.

### TUT4_HARRIER

- `TUT4_HARRIER_010` **EL TURCO** *(pausa)*: Si te ven, salen los Harrier culiaos. La flecha roja dice de dónde.
- `TUT4_HARRIER_020` **PICHÓN** *(radio en vuelo)*: Al Sidewinder: pirueta o chafitas.

### TUT4_CLIMA

- `TUT4_CLIMA_010` **PICHÓN** *(pausa)*: Acá el tiempo cambia solo. Con frío y humedad, hielo: buscá aire más templado.

### TUT4_MAPA

- `TUT4_MAPA_010` **PICHÓN** *(pausa)*: En el mapa marcás un punto y la brújula te lleva. Marcá la base costera.

### TUT4_MAPA_OK

- `TUT4_MAPA_OK_010` **EL TURCO** *(pausa)*: Ahora seguí la brújula.

