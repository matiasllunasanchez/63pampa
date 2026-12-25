// LA SUELTA SOBRE EL BUQUE — el climax que se juega DENTRO del pasillo (pedido del autor, 23/9/2026).
//
// "Armemos un modo cortito de pasada que llegue al final del objetivo y permita lanzar la bomba y
// embocarla en algun lado." Y enseguida la condicion que lo separa de la PASADA: "la idea es
// hacerlo DIRECTAMENTE EN PASILLO" — sin 3D, sin cambiar de mapa, sin corte de camara.
//
// Es la opcion A1 + B1 + B3 de docs/sistemas/MECANICAS_LLEGADA.md (la banda de suelta, el carril
// de la eslora, la sombra de la bomba), que estaba bloqueada por una sola pieza: "el pasillo no
// tiene bomba". Desde el 20/9 la tiene — el tiro oblicuo de data/tuning.js (BOMBA_*) — asi que
// esto es lo que faltaba: un buque que exista EN EL MUNDO, con un casco contra el que la bomba
// pueda pegar.
//
// LA REGLA QUE ORDENA TODO: el buque es un objeto del mundo como cualquier otro. Viene hacia la
// camara a `run.spd` y la bomba lo alcanza a SU velocidad de mundo. Cuando llega a tu altura el
// ataque termina: se le pasa por encima, como en Malvinas, y el juego corta a negro. Ningun numero
// de aca mueve la camara ni congela el tiempo.
//
// Los numeros son unidades de mundo (las de `run.spd` y `proj`), no metros de la PASADA.

export const BL = {
  /** ESLORA, en unidades de mundo. 80 cruza el pasillo entero (±38, `FLY_X`): no hay por donde
   *  esquivarlo, y no hace falta — se le pasa por encima y el cruce es el fin del ataque. Fue 60 un
   *  rato (23/9), cuando pasarle por encima te derribaba y habia que dejar paso por proa y popa.
   *  El perfil de alturas de abajo se escala con esto. */
  LEN: 80,
  /** LA ESLORA DE CADA BUQUE (20/12, el autor via DEMO: "Portaaviones en relacion al avion no es tan grande, deberia ser
   *  muchisimo mas grande"): LEN es la de siempre (80 u ≈ 94 m, la de un destructor) y la de todos los que no figuran aca.
   *  El que figura la cambia ENTERA —el dibujo, el perfil de alturas, la zona de maquinas, las cajas de sus sistemas—: lo
   *  que se ve es lo que se golpea. core/blanco.js `resetBlanco` la pone al armar cada blanco.
   *  HMS INVINCIBLE: 210 m de eslora a 1,17 m por unidad (KMH_U) = 180 u.
   *  (22/12, el autor: "el invencible se siente chico tiene qe ser el doble o el triple"): 360, EL DOBLE de su medida real — exagerado a proposito */
  LEN_BASE: 80,
  ESLORA: { 'HMS INVINCIBLE': 360 },
  /** Centro lateral del buque. 0 es el eje del pasillo: el buque atraviesa el carril entero. */
  X: 0,
  /** Desde que profundidad se lo dibuja: el MARGEN DE TIEMPO. Una unidad son 1,17 m (`KMH_U`) y
   *  `run.spd` anda entre 60 (250 km/h) y 150 (630 km/h), asi que 3500 —4 km— son entre 25 y 60 s
   *  de verlo venir. Tan lejos, en perspectiva real, mediria un pixel: por eso se lo dibuja con la
   *  VISTA COMPRIMIDA de `zVista` (core/blanco.js), que lo agranda de lejos y lo deja exacto de cerca.
   *  (23/9, playtest: "aparece cuando ya estas demasiado cerca".) */
  VISIBLE_Z: 3500,
  /** HASTA DONDE DURA EL APARECER (pedido del autor, 26/9): "el barco no se ve en el horizonte; se
   *  empieza a ver con fade in, y quiza niebla que va desapareciendo mientras aparece a lo lejos".
   *  Entre VISIBLE_Z y esto el buque se funde de la nada con la bruma encima, y la bruma se va
   *  levantando. De aca para adentro ya esta ENTERO — y es tambien donde entran los corchetes y la
   *  flecha: "una vez que aparece bien, se marca con rojo". Un solo numero para las dos cosas, o el
   *  dia que uno cambie se marcaria un buque que todavia no termino de aparecer. */
  APARECE_Z: 2200,
  /** EL MOMENTO PERDIDO (pedido del autor, 26/9): si la ventana verde se pierde porque te acercaste
   *  demasiado sin soltar, "se mete FADE, se quita la UI, queda solo el avion volando, y el avion
   *  vuela solo hacia arriba controlado por la maquina".
   *    PERDIDA_T     segundos del fundido a negro, con el avion en piloto automatico. Es un FUNDIDO
   *                  y no un corte: el corte seco de la primera version era "un pantallazo negro".
   *    PERDIDA_SUBE  unidades/s que el piloto automatico sube. Se ve irse, que es la idea: el que
   *                  erro la pasada abre y deja el lugar. */
  PERDIDA_T: 1.6,
  /** ¡LE ERRASTE! (autor, 8/10: "antes de la pantalla en negro debe decir LE ERRASTE"): segundos
   *  de vuelo entre el cruce sin acierto y el fundido, para que el rotulo llegue a leerse. */
  ERRADO_T: 1.4,
  /** LA PREVIA: cuantos segundos antes de que se abra la ventana de suelta el corchete pasa a verde fijo
   *  (8/10: "para corregir antes de lanzar"). Con la ventana abierta y la altura bien, titila. */
  PREVIA_S: 2.5,
  PERDIDA_SUBE: 9,

  /** LA ESPOLETA: segundos de vuelo que la bomba necesita para armarse. Es lo que hace que la
   *  ALTURA importe sin ningun cartel: soltada al ras (0,6 s de caida) llega dormida — "la bomba
   *  que no desperto" de M6, que es historica —, y hace falta soltar de mas arriba (o tirando del
   *  morro) para que el vuelo dure lo suficiente. Con 0.8, a 10 m y a crucero, la ventana de suelta
   *  queda entre ~135 y ~190 m del buque: casi un segundo. Mas arriba se abre, al ras no existe. */
  ARMA_T: 0.8,

  /** LA ZONA DE MAQUINAS: media anchura de la franja central, como fraccion de la eslora. Es EL
   *  blanco claro que marca el HUD. Una bomba armada ahi lo hunde sola; en cualquier otro lado del
   *  casco lo deja averiado, y hacen falta dos. */
  CENTRO: 0.17,
  DANO_CENTRO: 100,
  DANO_EXTREMO: 55,

  /** Cuantas pasadas antes de que la mision se pierda. UNA, como era (PLAN_VUELTA_REAL V0, 24/9):
   *  "si no le pegamos, pantalla negra y derrota". La mision puede pedir mas con `pasadas:` en su
   *  renglon — la prueba t16 pide tres, y cada una es el avion siguiente del escuadron con SU carga
   *  entera (data/cargas.js, `conBombaCentral`). */
  PASADAS: 1,
  /** EL SIGUIENTE EN LA FILA (24/9, corrige al PLAN_VUELTA_REAL): la escuadrilla atacaba EN FILA,
   *  cada avion en la misma pasada y separados por segundos. Errar no terminaba el ataque: venia el
   *  de atras. Asi que en una mision, errar pasa el mando al siguiente avion del escuadron —vivo,
   *  sano y con la bomba del centro, que la llevan todos— ya en la aproximacion, a esta distancia
   *  del buque. Sin nadie que siga: derrota. */
  /*  2200 Y NO 900 (pedido del autor, 26/9): "si hay otro en el escuadron vuelve en fade, BASTANTE
   *  MAS LEJOS, y reintenta con otro avion". Con 900 el siguiente arrancaba casi adentro de la ventana
   *  —doce segundos de encare— y no llegaba a ver el buque aparecer ni a acomodar la altura con la
   *  flecha. 2200 deja el encare entero: el buque ya asomado (APARECE_Z), los corchetes rojos, la
   *  flecha, y recien despues la ventana. */
  FILA_M: 2200,
  /** EL RASANTE NO SE ARMA ENCARANDO EL BUQUE (11/12, el autor: "si voy rasante cargando el poder cerca del barco a bombardear
   *  termino chocando sin poder esquivarlo… no se puede activar a una distancia cerca del barco"): con el buque adelante a menos
   *  de esto no carga PERFECTO, el estado RASANTE se corta sin servir el poder, y el poder puesto se apaga (systems/flight.js) */
  VEDA_RAS_M: 1200,
  /** EL REBOBINADO (pedido del autor, 27/9): al errar, "la camara va hacia atras" hasta el de la fila
   *  —que viene a FILA_M, no pegado—. Arranca con el buque a REBOBINA_Z (delante, donde lo dejaste)
   *  y el pasillo corre de reversa hasta los FILA_M. Es solo camara: la cuenta ya la hizo `enFila`. */
  REBOBINA_Z: 300,
  /** Cuanto atras vuelve a quedar el buque en el RE-ENCARE: lo suficiente para verlo asomar de
   *  nuevo en el horizonte y rearmar la aproximacion, no tanto como para aburrir. */
  REENCARE_M: 1800,

  /** LA ALTURA IDEAL, marcada en verde en el ALTIMETRO del tablero (render/hud.js): la aguja se
   *  pone verde adentro. Por debajo la bomba no alcanza a armarse; por encima de 18 el radar enemigo
   *  te empieza a ver (RADAR_ALT = 20). Es una ayuda de lectura: lo que decide de verdad es la
   *  espoleta y el cruce, no esta banda. */
  ALT_IDEAL: [8, 18],
  /** LA CUENTA ATRAS DE LA SUELTA (pedido del autor, 26/9/2026): "un contador que me de una ventana
   *  de N segundos con letra verde encima del barco, que haga 3 2 1 para poder tirar la bomba".
   *
   *  LO QUE ESTO NO ES: no ensancha la ventana. La regla del autor sigue intacta — "no tirar lejos
   *  ni cerca, justo en cierta distancia"— y la fisica no se toca. Medido con la propia `predecir`,
   *  la ventana dura entre 0,53 s (al ras y rapido) y 2,11 s (a 18 m y lento): la altura la abre o
   *  la cierra, que es el diseño de `ARMA_T` y se queda como esta.
   *
   *  LO QUE ES: el AVISO. La queja fue "no aparezca verde UN SEGUNDO nomas, estirar eso un poco mas
   *  en la cercania" — o sea, saber CUANDO llega esa distancia con tiempo de prepararse. El
   *  contador arranca N segundos antes de que la ventana se abra y cuenta 3, 2, 1; cuando se abre,
   *  dice YA y todo el tablero se pone verde como siempre.
   *
   *  LA DIFICULTAD LA PONE LA MISION y no el jugador (decision del autor, 26/9): el campo
   *  `dificultad:` de su renglon en data/missions.js — 'facil' | 'normal' | 'dificil' | 'experto',
   *  y sin campo, NORMAL. No esta en OPCIONES a proposito: una mision sabe si es la primera del
   *  juego o la ultima, y cuanto aviso da es parte de como esta escrita, igual que sus fases o sus
   *  lecciones. Lo unico que cambia entre facil y experto es CUANTO AVISO tenes, nunca cuanto dura
   *  la ventana: la regla de "ni lejos ni cerca, justo en cierta distancia" es la misma en los cuatro.
   *  El ralenti NO entra aca por pedido del autor: "el jugador tiene MOMENTUM, que la use si
   *  quiere" — estirar el reloj es una decision suya, no un regalo del modo. */
  /** LA VENTANA DE SUELTA, EN SEGUNDOS — lo que se QUIERE que dure, por dificultad. Es el numero
   *  del autor (26/9/2026) y vive aca para poder contrastarlo: el que manda de verdad es HOLGURA,
   *  de abajo, y estos son los segundos que esa holgura da a crucero sin turbo.
   *    facil 5 · normal 3 · dificil 2 · experto 1 (balistica pura, sin una sola ayuda) */
  VENTANA: { facil: 5, normal: 3, dificil: 2, experto: 1 },

  /** EL PRESUPUESTO DE ENVION de la holgura, en unidades/s (ver `holgura` en core/blanco.js).
   *
   *  EL PROBLEMA QUE RESUELVE, con el numero que lo dijo: la ventana puramente balistica dura ~1 s
   *  — "es literal UN PARPADEO para que el jugador pueda tirar la bomba en tiempo, forma y altura".
   *  El pedido fue "que el juego te permita lanzar la bomba un poco antes y la trayectoria se
   *  acomode a esa ventana, que no sea exactamente por fisica segun velocidad altura y demas".
   *
   *  MEDIDO simulando el encare entero con el integrador REAL de systems/collision.js (no con la
   *  prediccion: la pregunta es si lo que la cuenta promete se cumple), promediando tres perfiles
   *  de vuelo — 10 m a 76, 14 m a 100 y 8 m a 62:
   *     presupuesto:  0     75    100    135    160    200    280    340
   *     ventana (s): 0,85  1,94  2,31  2,82  3,19  3,77  4,94  5,82
   *  De ahi salen los cuatro numeros, elegidos por la medicion y no a ojo. EXPERTO es CERO a
   *  proposito: no es una holgura chica, es NO TENER NINGUNA — la balistica cruda del 20/9, con la
   *  ventana de un parpadeo (0,85 s), que es exactamente el "1 s" que pidio el autor.
   *
   *  Y SE VERIFICO LO QUE IMPORTA, no solo el largo: con cada presupuesto se tira al PRINCIPIO, a
   *  la MITAD y al FINAL de la ventana, en los tres perfiles y tambien acelerando, y las doce
   *  sueltas pegan en el centro. "Al principio, al medio o al final, no importa — siempre que sea
   *  dentro de la ventana".
   *
   *  LA ALTURA Y EL TURBO SIGUEN CONTANDO, que era la condicion: el presupuesto son metros de
   *  envion, no segundos, asi que los mismos metros cubren MENOS TIEMPO cuanto mas rapido venis
   *  (a 140 el normal da 2,1 s en vez de 3) y mas tiempo cuanto mas alto soltas. La ayuda no
   *  aplana el modo: le pone un piso. */
  // (21/11, el autor: "es un margen muy muy chico el que se muestra la mira redonda"): el TUTORIAL tiene la suya, la
  // mas ancha de la tabla medida (340 → ~5,8 s a crucero)
  HOLGURA: { tutorial: 75, facil: 68, normal: 55, dificil: 28, experto: 0 },   // (25/12: eran 340/280/135/75, todo para adelante; ahora la mayor parte es arco: tuning.js BOMBA_LANZA)


  /** La luz de SOLTA: el HUD simula la bomba desde el estado actual del avion y prende verde
   *  cuando soltar AHORA pega armada en el casco. Es la "punteria" del modo de prueba; apagarla es
   *  cambiar este `true` y el modo pasa a jugarse a puro ojo. */
  AYUDA: true,

  /** EL FINAL DEL ATAQUE, filmado (pedido del autor, 23/9: "un MOMENTUM OBLIGADO x3, super camara
   *  lenta mientras explota y se ve el texto de Puma […] y mas tiempo de fade para alcanzar a leer").
   *    LENTO     el mundo a 1/3 desde que una bomba ARMADA revienta en el casco hasta el cruce. EL
   *              SALTO LO HACE EL JUGADOR (23/9): la camara lenta le da el tiempo de tirar del morro
   *              —antes el avion trepaba solo—; si cruza por debajo de la silueta, se lleva los palos
   *    FUNDIDO_T segundos DE MUNDO del fundido a negro DESPUES del cruce (29/9: antes era antes, y el
   *              salto se jugaba a ciegas)
   *    NEGRO_T   segundos de negro pleno despues del cruce, con Puma encima — el rato de leer
   *    SALIDA_T  segundos del fundido desde negro cuando hay otra pasada */
  LENTO: 1 / 3,
  FUNDIDO_T: 0.45,
  NEGRO_T: 2.4,
  SALIDA_T: 1.2,

  /** LA ALARMA DEL BUQUE (INCOMING INCOMING, 19/12, el autor via DEMO: solo "cerca del barco o arriba, y quiza un poquito
   *  mientras se aleja, pero no mas"): suena por DISTANCIA, en unidades de mundo. ANTES: desde donde entra, acercandose (el
   *  borde lejano de la ventana de suelta, ~444 a 18 m: systems/blanco.js `ejes`), subiendo parejo hasta plena arriba del
   *  buque. DESPUES: lo que tarda en apagarse al pasarlo (~2,5 s a 140 u/s). El resto del escape, callada. */
  ALARMA_ANTES: 450,
  ALARMA_DESPUES: 350,

  /** EL ESCAPE (PLAN_VUELTA_REAL §2.B, V0). En una mision CON VUELTA, pegarle no corta: en el cruce
   *  te ponen en todas las estrellas y el pasillo sigue hasta que las pierdas; recien ahi, el
   *  viraje. `EST_S` es cuanto hay que aguantar escondido por estrella — el general
   *  (EST_PERDER_S, 20 s) daria 80 s al ras, que es un tramo y no un escape. */
  ESCAPE_EST_S: 6,   // (8/10: era 9 — con 4 estrellas eran 36 s de escape; ahora dos estrellas, 12 s)
  ESCAPE_EST: 4,     // con cuantas estrellas arranca el escape (8/10: "con las 4 alarmas prendidas hasta salir del radar")
  /** EL VIRAJE (pedido del autor, 24/9): sin estrellas, Puma dice "los perdimos" y se deja LEER
   *  (`VIR_LEER`); despues "comencemos la vuelta a casa" mientras el cuadro se funde a negro
   *  (`VIR_NEGRO`, el fundido dura `VIR_FUNDE`); y ahi el video del viraje, de dia o de noche. */
  VIR_LEER: 3.5,
  VIR_NEGRO: 3.0,
  VIR_FUNDE: 1.2,

  /** EL AGUJERO POR DONDE SE PASA (24/12, el autor: "si es un agujero grande y atravesó, si"; "no deberia atravezarlo si la bomba no atraveso").
   *  La bomba que estalla ATRAVIESA donde el buque es flaco —la proa, la popa y todo lo que esta arriba de la cubierta— y NO en la zona de
   *  maquinas (CENTRO) por debajo de la cubierta: ahi queda un agujero ciego. El Exocet atraviesa siempre. Un segundo golpe adentro de un
   *  agujero ciego (otra bomba, o el avion que se mete) lo termina de abrir. Unidades de mundo:
   *    VANO_AVION  el radio del que abre un avion · VANO_Y  cuanto mas bajo que ancho, hacia abajo · VANO_MARGEN  lo que se perdona en el borde */
  VANO_AVION: 6, VANO_PRACTICA: 10, VANO_Y: 0.8, VANO_MARGEN: 1.12,

  PTS_HUNDIDO: 3000,
  PTS_AVERIA: 600,
  /** CICLO DE MUERTE: NO HACE FALTA CLAVARLA (3/12, el autor: "si la clavamos mas puntos; si esquivamos va bien; si
   *  lanzamos y no pega pero pasa cerca, va bien (menos puntos)"). Solo en CICLO (`opts.ciclo` de preparar).
   *    PTS_CERCA   la bomba que no pego pero paso cerca: cayo al agua a menos de CERCA_Z antes del casco, o le paso
   *                por encima a menos de CERCA_Y de lo mas alto de esa franja (y la que pego sin armarse). Una por buque.
   *    PTS_PASADA  pasarle al buque por encima sin chocarlo. Ahi se COBRA todo lo de la pasada (9/12: piezas, bomba,
   *                cerca); si el avion cae antes, se pierde — systems/blanco.js `sumar`.
   *    PTS_FALLA   la bomba que pego armada y no estallo (9/12, el autor: "ganas mas que si no hubieses embocado pero nada
   *                mas"): entre PTS_CERCA y PTS_AVERIA. Fuera del CICLO esa bomba vale PTS_AVERIA, como siempre. */
  PTS_CERCA: 250,
  PTS_PASADA: 300,
  PTS_FALLA: 400,
  CERCA_Z: 30,   // ~35 m de agua antes del casco
  CERCA_Y: 12,   // ~14 m por encima de los palos
};

// EL PERFIL DEL CASCO, medido de las hojas horneadas (assets/world/enemies/buque_*.png, frame 0):
// la altura de la silueta en 20 franjas de proa a popa, como fraccion de la eslora. Es lo que hace
// que la bomba pegue DONDE SE VE casco (por debajo = pega; por encima = pasa LARGA).
// Si se re-hornea un buque, se re-mide esto: alfa > 40 por columna, del borde de abajo al pixel
// mas alto, en el frame 0 de la hoja.
// RE-MEDIDO el 12/10/2026 contra las hojas de Blender (los buques se re-hornearon el 4/10 y estos
// numeros seguian siendo los de three.js), y otra vez el 14/10 (las chimeneas del Tipo 42 y el Tipo 21
// y la isla del portaaviones, mas fieles): `npx electron tools/perfil_buques.js --check`.
export const PERFIL = {
  t21: [0.097, 0.132, 0.111, 0.111, 0.118, 0.181, 0.243, 0.361, 0.174, 0.215, 0.236, 0.229, 0.229, 0.118, 0.097, 0.056, 0.056, 0.049, 0.049, 0.049],
  t42: [0.095, 0.089, 0.121, 0.100, 0.079, 0.126, 0.137, 0.316, 0.316, 0.316, 0.168, 0.195, 0.189, 0.179, 0.121, 0.100, 0.095, 0.053, 0.047, 0.047],
  log: [0.132, 0.253, 0.247, 0.237, 0.221, 0.163, 0.163, 0.242, 0.232, 0.221, 0.205, 0.153, 0.153, 0.153, 0.184, 0.237, 0.300, 0.263, 0.089, 0.084],
  // PORTAAVIONES: se lee distinto a los tres de arriba y el perfil lo dice solo — una meseta
  // pareja y BAJA de punta a punta (la cubierta corrida) con UN pico tardio, que es la isla
  // corrida a popa. Los otros tienen el pico al medio o adelante. Medido con
  // `npx electron tools/perfil_buques.js`, que reproduce exacto los tres de arriba.
  cv: [0.153, 0.147, 0.132, 0.121, 0.105, 0.100, 0.100, 0.095, 0.305, 0.305, 0.226, 0.337, 0.332, 0.216, 0.211, 0.132, 0.079, 0.079, 0.074, 0.074],
  // LAS ESTRUCTURAS EN TIERRA (data/estructuras.js). Las alturas son sobre el piso de la explanada, no
  // sobre el agua. La BASE COSTERA esta horneada desde el 12/10/2026 (assets/world/enemies/
  // base_costera.png) y su perfil se mide de la hoja como el de los buques (`npx electron
  // tools/perfil_buques.js`): cerco · tanques · barracas · el HANGAR · la TORRE · taller y radomo ·
  // barracas · la ANTENA · tanque. Sin la hoja (build viejo) se dibuja desde este perfil.
  base: [0.015, 0.102, 0.102, 0.087, 0.061, 0.066, 0.128, 0.153, 0.158, 0.184, 0.327, 0.281, 0.281, 0.138, 0.148, 0.153, 0.255, 0.133, 0.097, 0.046],
};

/** LA FASE DEL ESCAPE: lo que rige mientras escapas, tapando a las fases de la vuelta (que recien
 *  corren despues del viraje). Mismo formato que una fase de data/missions.js — lo lee
 *  `fases.val()` como a cualquier otra. SIN RADIO: el silencio arranca con el impacto, y el ultimo
 *  grito es el de Puma ("¡por encima de los palos!"). Sin siembra propia: lo que te cae encima lo
 *  decide la tabla de las estrellas, que en el cruce quedan al tope. */
// (8/10, el autor: "mi avion se convierte en una cortadora de pasto, termina arrastrandose, nunca logro
// escapar"): el techo a 6 obligaba a ir rozando el agua 36 s. Ahora a 12 — bajo, pero se vuela.
export const FASE_ESCAPE = { tipo: 'vuelta', radio: null, bidones: false, radar: 12 };
// …Y EL TECHO A 6 (V2): "bajaban la nariz de inmediato para volver a pegarse a las olas". Arriba de
// 6 el radar carga y las estrellas no bajan: el escape se juega al ras.

/** LA LINEA RECTA (PLAN_VUELTA_REAL §2.B, V2). *"Virar o abrirse por los laterales al lado del
 *  barco era una sentencia de muerte: exponer la panza le daba a la tripulacion una silueta
 *  perfecta."* La artilleria de popa tira rafagas DESDE ATRAS durante `RECTA_T` segundos. Yendo
 *  derecho por el carril sos un blanco de frente —una rayita— y los tiros se abren (`SIGMA_RECTA`);
 *  saliendote del carril (`CARRIL`) o rolando en una pirueta mostras la panza y se cierran
 *  (`SIGMA_PANZA`). No hay multiplicador de daño: el castigo es la PUNTERIA que les regalas, que es
 *  literal lo que dice la fuente. Unidades de mundo. */
export const ESC = {
  RECTA_T: 12,        // segundos de fuego de popa desde el cruce
  GRACIA: 2.2,        // segundos sin que el radar complete la barra: el salto te deja alto un rato
  CARRIL: 8,          // media anchura del carril alrededor de donde cruzaste
  // CUANTO MAS LEJOS, PEOR PUNTERIA (8/10, el autor: "deberia dispararte asi, pero a medida que escapas
  // mas lejos es mas dificil que te pegue — igual que cuando llegas, cuando te vas"): toda dispersion se
  // multiplica por 1 + LEJOS_K por segundo de escape. A los 4 s el doble, a los 12 s cuatro veces.
  LEJOS_K: 0.25,
  RAFAGA_CADA: 0.9,
  POR_RAFAGA: 2,
  SIGMA_RECTA: 12,    // dispersion yendo derecho: medido, ~1 golpe de escudo en los 12 s
  SIGMA_PANZA: 1.8,   // …y mostrando la panza (pega seguido)
  HIT_X: 1.7, HIT_Y: 1.2,
  TIRO_V: 320,        // cuanto se adelanta una trazadora respecto de la camara, unidades/s (3/12, el autor: "las de atras se sienten lentas, mas rapidas para que vayan con el sonido": era 170)
  Z0: 7,              // donde entra en cuadro: atras del avion, entre el y la camara
  DIST: 400,          // a cuanto quedo la popa: fija la pendiente del tiro (lejos = casi paralelo)
  G: 1.1,             // caida pasado el avion (con 1.1 un tiro a 5 m pica a ~200 adelante)
  Z_MAX: 260,

  // LA VIBORA (V3). *"Movimientos laterales erraticos y bruscos, la viborita: no se apartaban de la
  // ruta, balanceaban el avion de lado a lado. Asi el artillero de popa no podia calcular el tiro."*
  // Pasada la linea recta, el artillero ARMA UNA SOLUCION mientras volas predecible: se completa en
  // `SOL_T` y ahi tira una rafaga precisa con plomo (adonde vas a estar en `PLOMO` s). Cada vez que
  // invertis el movimiento lateral (mas de `VX_MIN` hacia el otro lado) la solucion vuelve a cero.
  // Mientras se arma, los tiros comunes se van cerrando (de SIGMA_RECTA a SIGMA_SOL): los piques
  // que se acercan son el aviso. Pasar por un pique reciente CONGELA la solucion (`HUMO_T`).
  VIBORA_HASTA: 28,   // segundos desde el cruce: ahi sales del alcance de popa y se calla
  SOL_T: 1.3,
  SIGMA_SOL: 1.4,
  POR_SOLUCION: 3,
  PLOMO: 0.35,
  VX_MIN: 5,
  HUMO_T: 0.4,
  HUMO_X: 4,

  // LA FUGA (V4). Un tiro de popa que el avion AGUANTA puede perforarle un tanque: la mitad de las
  // veces yendo derecho, casi siempre mostrando la panza. La fuga saca nafta por segundo, vueles
  // como vueles — "el tanque pierde aunque no vueles". En % del tanque por segundo.
  FUGA_P: 0.5, FUGA_P_PANZA: 0.8,

  // EL ARTILLERO CORRIGE (17/12, el autor via DEMO: "lo deje quieto y nunca le pegaron… que vaya corrigiendo, que quedarte
  // quieto te mate y moverte te salve"). `PRED` = segundos que llevas volando PREDECIBLE (de lado a menos de VX_MIN): cada
  // segundo asi la dispersion de las rafagas comunes se cierra — se multiplica por exp(-PRED / CORRIGE_TAU), con piso
  // SIGMA_CORREGIDO. Moverte de lado (mas de VX_MIN) la descorrige CORRIGE_PIERDE veces mas rapido de lo que se arma.
  // La distancia (LEJOS_K) abre solo lo que el artillero todavia no corrigio. Medido en Node (tools: esc_node), ver informe.
  CORRIGE_TAU: 2.2, SIGMA_CORREGIDO: 2.5, CORRIGE_PIERDE: 3,
  FUGA_PCT_S: 0.18,
};

/** "MIRAME LA PANZA" (V4). *"Un avion se colocaba debajo o al costado del otro, a pocos metros, y
 *  por señas le indicaba los daños."* Al volver del viraje, un compañero vivo se te pone al costado
 *  y abajo y te hace dos señas: QUE TENES (sano, averiado, perdiendo nafta) y A DONDE (a casa, o a
 *  la Chancha si con lo que queda no llegas). Sin radio: rige el silencio. Segundos. */
export const SENAS = {
  DESDE: 2.6,    // despues del viraje: lo que dura el fundido desde negro
  ENTRA: 1.2,    // lo que tarda en ponerse en posicion
  CADA: 2.8,     // cuanto dura cada seña
  SALE: 1.2,
  DX: 7, DY: -2.4, DZ: 3,   // donde se pone: a tu derecha, abajo y apenas adelante
};


/** EL OTRO SECTOR (PLAN_VUELTA_REAL §2.E, V5). *"No regresaban por el mismo camino: las rutas se
 *  planificaban por sectores distintos."* Despues del viraje el cielo es otro — la hora avanzo y
 *  el mar no es el de la ida. Cielo de la ida → cielo de la vuelta. */
export const CIELO_VUELTA = {
  sun: 'clear', clear: 'dusk', cloudy: 'dusk', dawn: 'clear',
  dusk: 'night', night: 'moon', moon: 'night', storm: 'storm',
};

/** LA CAP (V5): las patrullas de Sea Harrier que salian a cazar a los que volvian. La mision dice
 *  DONDE cruzan (`cap: [fracciones de la vuelta]`); cada una cruza el pasillo de lado a lado, lejos
 *  y adelante, en `T` segundos. Si en ese rato estas POR ENCIMA DEL TECHO DEL RADAR, te ven: una
 *  estrella y LA COLA se te pone atras. Abajo, pasan de largo. Puma avisa `AVISO` s antes. */
export const CAP = { T: 5, Z: 130, Y: 14, ANCHO: 70, AVISO: 3 };
