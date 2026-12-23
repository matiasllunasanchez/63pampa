// EL PULSO — datos del climax como PRUEBA DE DESTREZA (docs/sistemas/PLAN_EL_PULSO.md).
//
// Al final del PASILLO el tiempo se dilata, la camara entra a la cabina y el juego pide ejecutar
// una secuencia de teclas contra reloj. Esto es SOLO data: quien la interpreta es systems/pulso.js
// y quien la dibuja, render/pulso.js. Nada de logica aca (data/ no importa nada del juego).
//
// LAS DOS REGLAS QUE GOBIERNAN ESTE ARCHIVO (plan §2, reglas 1 y 2):
//
//   1. El input es VOCABULARIO APRENDIDO. Ningun compas se inventa: cada uno es la secuencia REAL
//      de una pirueta del juego (el `case` de `combo` en game.js, catalogo en data/moves.js). El
//      examen final toma lo que el juego enseño durante todo el pasillo — por eso en campaña solo
//      salen las piruetas que el jugador tiene APRENDIDAS (la libreta del Pichon).
//   2. Cada compas tiene NOMBRE DIEGETICO. No son simbolos flotando: el rotulo es el nombre de la
//      maniobra (MOVES[id].name), asi que el jugador no teclea "abajo-izquierda-izquierda", VUELA
//      un BREAK TURN. Por eso el compas guarda el `move` y no un texto suelto: el nombre sale del
//      catalogo y no se puede desincronizar.
//
// Los TOKENS son los mismos del detector de combos (TAPTOK en core/input.js):
//   l r u d  = flechas / stick izquierdo   ·   L R = rolar (Q/E, el stick que rola)
//   U D      = mirar arriba/abajo          ·   Z   = la suelta (el remate, no es pirueta)

// ---------------- LAS PERILLAS (plan §5) ----------------
export const PULSO = {
  // el mundo casi detenido mientras dura la prueba. No es una pausa: a 0.08 el mar sigue
  // brillando y el buque cabecea — es TIEMPO DILATADO, que es lo que se siente en combate.
  SLOW: 0.08,
  // segundos por compas: del nivel 1 al maximo. La prueba entera nunca pasa de ~10 s (plan §6.3).
  // ARRANCA MAS HOLGADO QUE EL PLAN (1.6 s): tres toques en 1.6 s resultaron duros hasta para el
  // fixture, que fallaba por tiempo antes de poder teclear. La presion la pone la ESCALADA.
  T_BEAT: [2.2, 1.1],
  // errores perdonados por secuencia. El plan los ataba a la dificultad, pero el juego NO tiene
  // perilla de dificultad (plan §7, divergencia 1) — asi que el perdon escala por NIVEL: en los
  // primeros se perdona UNO (estas aprendiendo), despues ninguno.
  ERR_LV: 0.3,   // fraccion del avance de campaña hasta la que se perdona un error
  // el flak se acerca un grado por cada fallo (plan §3): cada grado ACHICA el margen del compas.
  // Es el costo del primer fallo hecho numero — volves, pero con menos aire.
  FLAK_T: [1, 0.92, 0.85],
  // intentos antes de que la mision se pierda. El 1º cuesta una vuelta; el 2º, una vida del
  // escuadron; el 3º es la derrota de siempre (plan §3 "El fallo").
  TRIES: 3,
  // compases por secuencia: nivel 1 → maximo
  BARS: [2, 4],
  // duracion de la cinematica de re-encare tras fallar (plan §3: el fallo es drama, no reset)
  REENCARE_T: 3.4,
  // UN ERROR Y SE ACABO (pedido del autor, 14/9/2026). Apaga la economia de fallos de Q2 —tres
  // intentos, perdon de un error en los primeros niveles, re-encare con el flak mas cerca, y un
  // avion del escuadron al segundo fallo— y la reemplaza por lo que pide el modo nuevo: errar una
  // tecla TERMINA la prueba y se pierde la mision.
  //
  // Es una PERILLA y no un borrado a proposito: todo aquel camino sigue escrito y probado, asi que
  // si jugandolo resulta demasiado seco se vuelve poniendo esto en false. Lo unico que cambia es
  // cual de los dos desenlaces toma el error.
  UN_ERROR_PIERDE: true,
};

// ---------------- LA CINTA: como se PRESENTA la prueba (pedido del 14/9/2026) ----------------
// La secuencia dejo de ser una autopista estatica con un cursor y paso a ser una CINTA: las teclas
// entran desde la derecha, se frenan en el centro de la pantalla dibujadas como la tecla (o el
// boton del mando) que hay que apretar, y al acertarlas se acumulan a la izquierda bajo el rotulo
// PULSO DE ATAQUE. Debajo de la del centro corre la barra del tiempo que queda para apretarla.
//
// SIGUE CUMPLIENDO LA REGLA 3 del plan («lo que viene se VE venir»), y de hecho la cumple mejor:
// antes la secuencia entera estaba quieta y se movia el cursor; ahora lo que se acerca es la tecla,
// que es exactamente la autopista de notas de la que salio la regla.
// LA ENTRADA A LA CONFIGURACION DEL EXOCET (7/12, el autor: "la transicion entre misil y superetendard no es natural…
// un leve fade negro, y que se te presente lo que tenes que hacer de a poco… PREPARADOS, LISTOS, YA… como la pausa,
// tal cual con el avion de fondo volando pero que se llene con la UI de PULSO"). En segundos REALES:
//   FADE   el velo baja como el de la pausa, con el avion volando atras (sin la cabina de la V: CABINA)
//   LLENA  se prende el visor verde, despues la cruceta, despues entra la cinta de teclas
//   CUENTA lo que dura cada palabra: PREPARADOS, LISTOS — y con el YA ya se puede apretar
//   BAJA   px que baja la cinta de teclas en el Exocet: sin la cabina, el avion vuela justo donde estaba la tecla del centro
export const EXO_INTRO = { FADE: 0.5, LLENA: 1.2, CUENTA: 0.75, CABINA: false, BAJA: 52, PANTALLA: 'B' };
// CUANTO PIDE LA CONFIGURACION DEL EXOCET, SEGUN DESDE DONDE LO LANZAS (23/12, el autor: "a veces mas faciles otro mas dificiles
// otro mas largo otro mas corto segun la distancia… si estoy muy lejos la configuracion es mas dificil, si estoy demasiado cerca
// es mas facil"). `k` = 0 en el lanzamiento mas cercano que la mision permite, 1 en el mas lejano (game.js lanzaK). El tiempo por
// tecla NO cambia: cambian el largo y el dibujo de la combinacion. Los pares son [cerca, lejos].
//   TECLAS  flechas en total, entre las tres cargas (antes, 9 siempre)   ITEM  minimo y maximo de cada carga
//   AZAR    cuanto se corre `k` al sortear: dos lanzamientos de la misma distancia no salen iguales
//   REPITE  chance de repetir la flecha anterior; desde SIN_REPETIR no se repite nunca
//   GIRA    chance de doblar (↑ →) en vez de volver sobre la misma linea (↑ ↓)
//   DISPAR  chance de pasarle una tecla de una carga a otra
export const EXO_DIF = { TECLAS: [6, 15], ITEM: [2, 5], AZAR: 0.1, REPITE: 0.6, SIN_REPETIR: 0.6, GIRA: [0.2, 0.9], DISPAR: 0.4 };
export const PULSO_CINTA = {
  PASO: 44,        // separacion entre teclas de la cinta, en pixeles de mundo
  TECLA: 24,       // lado de la tecla del CENTRO (la que hay que apretar ahora)
  CHICA: 18,       // lado de las que todavia vienen
  ACUM: 11,        // lado de las ya acertadas, en el acumulador de la izquierda
  ACUM_PASO: 13,   // separacion del acumulador
  EASE: 14,        // cuan rapido la cinta corre hasta la tecla siguiente (1/s)
  BARRA_W: 60,     // ancho de la barra de tiempo, debajo de la tecla del centro
  // EL ACIERTO: cuanto dura el destello verde con el que la tecla se va al acumulador. Corto a
  // proposito — es un golpe de confirmacion, no una animacion que haya que esperar.
  OK_T: 0.22,
  OK_POP: 0.35,    // cuanto se agranda la tecla en el golpe (fraccion de su lado)
  // EL ERROR: la tecla se rompe como una luz. No es un fundido — es un filamento que parpadea
  // errático y se apaga. Dura casi un segundo porque es lo ultimo que se ve de la prueba y hay
  // que entender QUE paso; con 0,45 s se leia como un parpadeo y no como una rotura.
  ROJO_T: 0.95,
  ROJO_TIEMBLA: 3,    // amplitud del temblor de la tecla rota, en pixeles
  ROJO_CHISPAS: 8,    // esquirlas del filamento al romperse
  // EL VELO, el mismo del dialogo en vuelo (game.js, `dlgPausa`): la prueba no pasa en el mundo,
  // pasa en la cabeza del que esta apuntando. Con el velo puesto el buque y la cabina quedan de
  // fondo y lo unico que compite por la mirada es la tecla.
  VELO: '#070a0dd2',
};

// ---------------- LA RECOMPENSA (plan §3, fase Q3) ----------------
// Los COMPASES de la cinematica del premio, en segundos REALES. El techo de ~10 s del plan (§6.3)
// mide LA PRUEBA —lo que se juega— y no esto: el premio es la unica parte del modo donde el
// jugador no tiene nada que hacer, y por eso se cuenta aparte y se mantiene corto.
//
// La suma (≈5.3 s por el estirado de la clase) es deliberadamente mas larga que el re-encare del
// fallo (3.4 s): ganar tiene que durar mas que errar.
export const PULSO_CINE = {
  PIRUETA: 1.15,   // el avion vuela LA maniobra que se tecleo (la corre systems/moves.js)
  SUELTA: 0.85,    // la ristra cayendo — el unico tramo en que no pasa nada mas: es el silencio
  IMPACTO: 0.7,    // el estallido en la zona elegida
  // el buque muriendo (se estira por clase: ver PULSO_CLASE.sink). Bajo de 2,6 a pedido del
  // playtest: «sacar 1 segundo al final hasta que aparece el panel». La agonia era el unico tramo
  // que se podia recortar sin tocar el arco del ataque — y el que menos pierde, porque lo que hay
  // que ver ya se vio: el buque escorado y ardiendo se lee en un segundo y medio igual que en dos
  // y medio. El resto lo cuenta el recuento.
  MUERTE: 1.75,
  // ¿SE HUNDE? Hoy NO (pedido de Matias, 8/2026): el buque muere reventando por dentro, no yendose
  // a pique. La escora y el hundimiento quedan ENTEROS y medidos en `shipFx()` de systems/pulso.js
  // — no se borraron, se dejaron sin llamar— porque son una opcion de destruccion valida y el dia
  // que se quiera un buque que SE VA a pique esto se prende con este solo booleano.
  //
  // Va como perilla y no comentado a proposito: el codigo comentado se pudre en silencio y no hay
  // forma de probarlo. Asi sigue compilando y una sonda lo puede encender.
  HUNDIMIENTO: false,
  BOMBAS: 4,       // cuantas bombas tiene la ristra (canon de PASADA §8b)
  ESTELA: 7,       // muestras de humo detras de cada bomba: lo que la hace SALIR de algun lado
  BOMBA_R: 8,      // tamaño de la bomba AL SALIR, en px de mundo (se encoge al alejarse)
  // el mundo VUELVE A CORRER cuando arranca el premio: el tiempo dilatado se suelta en esto. Con
  // 0,5 s y rampa lineal el arranque y el final del deshielo se notaban los dos como un escalon;
  // con 0,8 s y curva 'suave' (PLAN_CINE_PESO P4) el mundo sale de la camara lenta respirando.
  DESHIELO: 0.8,
  // cuanto CRECE el buque durante el premio. El pendiente honesto de Q1 era que el blanco no
  // domina el cuadro; se resuelve aca y no antes a proposito — durante la prueba el buque no
  // puede tapar la autopista, y en el premio la autopista ya no existe.
  // Es el tamaño del ULTIMO cuadro, no el del impacto: el acercamiento es una sola curva que corre
  // de punta a punta del premio (ver shipFx). Estuvo partido en dos y la costura caia justo en el
  // impacto — ahi el buque dejaba de crecer casi un segundo, que es lo que se leia como «el avion
  // frena al soltar».
  ZOOM: 4.2,
  // …y con que curva. >1 porque un acercamiento ACELERA: el tamaño aparente va con 1/distancia,
  // asi que a velocidad constante los ultimos metros crecen mucho mas que los primeros. Al
  // cuadrado (2) arrancaba demasiado plano y el buque tardaba en aparecer; 1.5 es el punto donde
  // domina el cuadro para el impacto Y sigue acelerando hasta el final.
  ZOOM_CURVA: 1.5,
  // …y cuanto BAJA en el cuadro mientras crece (pixeles de mundo). Un buque clavado en el
  // horizonte no puede dominar nada: la unica forma de que llene la vista es que se venga al
  // centro de la banda que la cabina deja libre.
  // EL TOPE DEL ENCUADRE: que fraccion del ANCHO DE PANTALLA puede llegar a medir la ESLORA del
  // buque. NO reemplaza al ZOOM de arriba —el acercamiento sigue siendo suyo— sino que lo FRENA
  // cuando el blanco deja de leerse.
  //
  // Se mide por LARGO y no por alto, y costo dos intentos entenderlo: encuadrado contra el alto
  // de la ventana del parabrisas, el buque llegaba correcto de altura pero con 550 px de eslora
  // sobre una pantalla de 480 — no se veia un buque, se veia una TAJADA DEL MEDIO de un buque,
  // plancha gris sin proa ni popa. Un barco se lee cuando entran sus dos puntas.
  // Estuvo en 0.95 y se calibro con LA CABINA A ANCHO PLENO, cuando la ventana del parabrisas era
  // una rendija de 136 px. Desde que la cabina bajo al 74 % (PULSO_TEATRO.CABINA_ESC) la ventana
  // casi se duplico y ese numero quedo apretando de mas: el buque tocaba el tope a mitad de la
  // agonia y se quedaba ahi. Con el tope BLANDO (ENC_RODILLA en render/world.js) ademas ya no hace
  // falta que sea conservador — pasarse un poco al final es lo correcto, porque al final le estas
  // pasando POR ENCIMA y un blanco sobrevolado desborda el cuadro.
  LARGO: 1.3,
  // …y donde queda su FLOTACION dentro de la ventana que la cabina deja ver (fraccion del alto).
  // Cerca del filo de la visera: apoyado ahi se siente CERCA, y el cielo que queda arriba es para
  // el humo — que es la otra mitad de lo que se esta mirando.
  AGUA: 0.93,
  DROP: 9,   // idem ZOOM: con la cabina a ancho pleno hay menos cielo, y bajar el buque lo mete bajo la visera
  // cuanto BAJA LA CABINA durante el premio. No es rediseñarla: es la misma cabina corrida, para
  // abrir cielo justo cuando lo que hay que mirar es el buque y ya no hay autopista que leer.
  //
  // ES UN CORRIMIENTO DE LA MIRA, no del dibujo (ver drawCockpit): la cabina baja Y SE ACHICA, pero
  // sigue estando ENTERA. Bajaba el PNG a secas y con 104 lo que quedaba en pantalla era el arco
  // del canopy flotando sobre nada — el panel, las manos y las rodillas afuera del cuadro. Una
  // cabina sin panel no se lee como una cabina; se lee como una calcomania.
  //
  // La regla a sostener sigue siendo "el buque tiene que quedar en cielo limpio", y ahora cuesta
  // MUCHO menos corrimiento: desde que la mira del PULSO apunta a la MIRA PLENA, la cabina ya
  // arranca alta y con el buque bien arriba del canopy.
  CABINA: 26,
};

// ---------------- EL TEATRO (plan §5, fase Q5) ----------------
// Lo que hace que la prueba se SIENTA sin que haya nada nuevo que leer. El criterio del plan es
// «mirada muda: tension sin leer nada» — o sea que todo esto tiene que funcionar con el sonido
// puesto y la vista en el buque, no como informacion.
export const PULSO_TEATRO = {
  // periodo del latido en segundos: con el compas recien abierto (relajado) → con el margen por
  // agotarse. 0.42 s son ~143 pulsaciones por minuto, que es el pulso de alguien en combate.
  HB: [0.95, 0.42],
  DUB: 0.15,      // separacion del segundo golpe del latido (el "lub-DUB")
  // cada fallo deja el corazon MAS ACELERADO de arranque: no se vuelve a la calma entre pasadas.
  HB_TRY: 0.13,
  // CUANTO DE LA PANTALLA SE COME LA CABINA, como fraccion del maximo que entra sin recortarse
  // (ver `altoDe` en legacy/momentum_render.js). En 1 la cabina llena el cuadro de borde a borde y
  // el mundo se mira por el parabrisas y nada mas; el playtest lo llamo "regular" y tiene razon —
  // el juego se llama RASANTE y lo que hay que ver es EL MAR. Achicandola aparecen las tres cosas
  // que el tablero tapaba: la estela, el rocio saltando delante del morro, y el buque entero en
  // cielo limpio arriba del canopy.
  //
  // No la despega del borde de abajo: lo que se gana va todo para ARRIBA (ver el anclaje en
  // drawCockpit). Estas sentado adentro — el panel y las rodillas se van por el borde.
  // ANCHO PLENO TAMBIEN EN EL PULSO (pedido de Matias, 8/2026): vuelve a 1. Estuvo en 0.74 para
  // que se vieran la estela, el rocio del morro y el buque en cielo limpio — eso se pierde, y es
  // la contra que se acepto a sabiendas. OJO: `LARGO` de aca arriba se abrio a 1.3 JUSTAMENTE
  // porque la ventana del parabrisas casi se duplico al bajar la cabina; con la cabina otra vez
  // llena, esa ventana se achica y el tope hay que volver a mirarlo.
  CABINA_ESC: 1,
  SAL: 24,        // motas de sal secas en el vidrio (posiciones fijas, no titilan)
  // GOTAS de mar en el vidrio volando a ras (a 2 m es un manto; arriba de 7 no queda ninguna).
  // La sal es una marca vieja del avion; esto es el mar de AHORA, y por eso corre.
  AGUA: 74,
  // …y hasta que altura hay agua en el vidrio. Con 7 m el manto se secaba a mitad del salto; el
  // agua de verdad tarda en irse, y estirarlo hace que la trepada se lea como que te DESPEGAS del
  // mar en vez de como un interruptor.
  AGUA_ALT: 11,
};

// LOS SELLOS del premio (plan §3: "estrellas por sin errores, velocidad, zona brava"). Son
// multiplicadores sobre los puntos de la zona, no una moneda aparte: el premio del climax entra
// al recuento de la mision por la misma puerta que todo lo demas.
export const PULSO_PREMIO = {
  LIMPIO: 0.5,    // la secuencia entera sin un solo error
  RAPIDO: 0.35,   // por debajo del par de tiempo
  // la zona brava YA paga mas en la base (2200 contra 600): este extra es chico a proposito,
  // es el reconocimiento de haberla elegido, no el pago — el pago esta en `pts`.
  BRAVO: 0.25,
  // PAR de velocidad: fraccion del margen total que hay que gastar para llevarse el sello. 0.62
  // es "tecleaste sin dudar" — con el margen entero se llega, pero no si te quedaste pensando.
  PAR: 0.62,
};

// ---------------- LOS COMPASES ----------------
// `move` es el id de data/moves.js (de ahi sale el NOMBRE) y `seq` es su combo EXACTO — el mismo
// string que dispara la pirueta en el pasillo (ver el switch de `combo` en game.js). Si algun dia
// se cambia un combo alla, hay que cambiarlo aca: es la misma verdad escrita dos veces, y por eso
// systems/pulso.js valida al arrancar que cada `move` exista en MOVES.
export const COMPASES = [
  { move: 'breakt', seq: 'dll', dir: -1 },   // ↓←←  picar y empujar al lado
  { move: 'breakt', seq: 'drr', dir: 1 },    // ↓→→
  { move: 'sturn', seq: 'lrl', dir: -1 },    // ←→←  el barrido en S
  { move: 'sturn', seq: 'rlr', dir: 1 },     // →←→
  { move: 'jink', seq: 'ulr', dir: -1 },     // ↑←→  sacudida erratica
  { move: 'jink', seq: 'url', dir: 1 },      // ↑→←
  { move: 'loyo', seq: 'dud', dir: 1 },      // ↓↑↓  pica, sube, pica
  { move: 'hiyo', seq: 'udu', dir: 1 },      // ↑↓↑  sube, pica, sube
  { move: 'salto', seq: 'udl', dir: -1 },    // ↑↓←  SALTO DE OLA (25/11)
  { move: 'salto', seq: 'udr', dir: 1 },     // ↑↓→
  { move: 'spin', seq: 'dLL', dir: -1 },     // picas con el izquierdo, rolas con el derecho
  { move: 'spin', seq: 'dRR', dir: 1 },
  { move: 'popup', seq: 'duu', dir: 1 },     // salir de rasante hacia arriba (contextual por altura)
  { move: 'splits', seq: 'udd', dir: 1 },    // medio tonel + picada (contextual por altura)
];

// EL REMATE. Toda secuencia termina soltando: es el unico compas que no es una pirueta, y por eso
// no tiene `move`. Su rotulo vive en strings (`pulso_soltar`) — es la accion, no una maniobra.
export const REMATE = { seq: 'Z', remate: true };

// POOL BASICO — el que se usa fuera de campaña (CICLO/PATRIA no tienen libreta del Pichon, asi que
// no hay "aprendidas" que respetar). Son los compases mas cortos y mas usados del pasillo.
export const POOL_BASICO = ['dll', 'drr', 'lrl', 'rlr', 'dud'];

// ---------------- EL IMPACTO ----------------
// LA ZONA SE FUE ENTERA (decision de autor, 15/9/2026 — PLAN_PULSO_CABINA_VIDEO §0). No es que el
// jugador deje de elegirla: DESAPARECE. Primero porque esos buques fueron dañados donde fueron
// dañados —la historia ya decidio— y despues por la pregunta que cierra el tema: **¿a quien le
// importa donde pego? Si lo destruis, ese es el tema.**
//
// Quedan tres hechos, y ninguno lo elige el jugador:
//   ¿le pegaste?        ← del PULSO, o sea de la mano
//   ¿exploto?           ← dato de la mision
//   ¿se hundio o ardio? ← dato de la mision (la ranura MUERTE del catalogo de remates)
//
// Y NO SE PIERDE VARIEDAD: la variedad vive en esa ranura —una fragata revienta, un carguero arde
// y se parte despacio— que es mas diferencia visual que tres rotulos distintos sobre la misma
// explosion. Lo que queda aca es UN punto de impacto, que es lo que la cinematica necesita para
// saber donde poner el fuego: a media torre, que es donde le pega una bomba tirada de frente.
export const PULSO_IMPACTO = {
  hitV: -1.9,   // altura del impacto en unidades de `uh` sobre la cubierta (negativo = arriba)
  hitU: -0.07,  // corrimiento a lo largo de la eslora (fraccion de la media eslora)
  blast: 1.15,  // tamaño del estallido
  humo: 1,      // cuanto arde
  sink: 0.85,   // cuanto escora y se hunde (hoy apagado por PULSO_CINE.HUNDIMIENTO)
  pts: 1000,    // lo que paga el climax antes de los sellos
};

// LA MUERTE POR CLASE (plan §3: "la muerte del buque por clase"). La clase sale de SHIP_CLASS
// (data/ships.js) — el mismo dato que ya elige el layout de zonas del climax 2D, asi que un buque
// nuevo no necesita nada nuevo aca. Modula lo que la zona propuso y aporta LA LINEA: cada clase
// se muere con su frase, que es lo unico que el jugador va a recordar de la cinematica.
export const PULSO_CLASE = {
  t42: { sink: 1.2, humo: 1, blast: 1.1, str: 'pulso_c_t42' },   // destructor: grande, se va lento
  t21: { sink: 0.9, humo: 0.9, blast: 1, str: 'pulso_c_t21' },   // fragata: mas chica, escora y se va
  log: { sink: 1.45, humo: 1.7, blast: 1.25, str: 'pulso_c_log' },   // logistico: la carga arde
  // PORTAAVIONES: el que mas tarda en irse, y por lejos. No es una perilla de dificultad — es lo
  // unico que separa hundir un portaaviones de hundir una fragata cuando la bomba ya salio.
  cv: { sink: 1.9, humo: 2.0, blast: 1.4, str: 'pulso_c_cv' },
};
export const CLASE_DEF = PULSO_CLASE.t21;

/** Glifos de cada token, para el render. Van ACA porque son parte del vocabulario, no del dibujo:
 *  el mismo simbolo que el jugador vio toda la partida en docs/PIRUETAS y en el HUD. */
export const TOK_GLIFO = {
  l: '←', r: '→', u: '↑', d: '↓',
  L: '⟳←', R: '⟳→', U: '↑↑', D: '↓↓',
  Z: 'Z',
};
