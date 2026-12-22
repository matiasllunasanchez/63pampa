// LOS DOS MODOS SUELTOS — POR LA PATRIA ('survival') y CICLO DE MUERTE ('cycle'). Datos puros.
//
// Pedido del autor (16/10/2026), en sus palabras resumidas:
//   - Los dos empiezan y SOLO terminan cuando el jugador muere. Las vidas son el escuadron: cuando
//     cae uno, pasa la posta al siguiente.
//   - Antes de arrancar, ademas del avion, se elige la DIFICULTAD: FACIL (escuadron de 8), NORMAL
//     (6), DIFICIL (3) y CORONADO DE GLORIA (un solo avion).
//   - El mundo varia al azar en cada corrida: territorio, ambiente, clima, la hora del dia en que
//     arranca, terreno, enemigos.
//   - La complejidad crece con los KILOMETROS, de a poco. Cuantas mas ESTRELLAS (te buscan), MAS
//     cantidad; y con ALARMA (te pintaron: una estrella o mas) se multiplica DE GOLPE, hasta que la
//     pierdas escondiendote.
//   - Los efectos de radar aplican siempre. SIN DIALOGOS ni radio del guion (por ahora).
//   - La musica es al azar, de la que se usa en las misiones (no la `original`).
//   - El puntaje se ve siempre, y USAR cosas CUESTA puntos: la Chancha, el MOMENTUM, el radar…
//   - CICLO DE MUERTE es POR LA PATRIA con OBJETIVOS: encadena buques al azar, uno detras de otro;
//     la cinta de arriba va cambiando de blanco. No hay briefing ni recuento entre uno y otro.
//
// Todo lo que se tunea esta aca; el que lo aplica es game.js (`suelto*`).

/** LAS DIFICULTADES, en el orden en que se recorren en la pantalla del avion (arriba/abajo).
 *  `aviones` = el escuadron (las vidas). `k` = cuanto pesa el mundo de entrada (multiplica la presion). */
export const DIFICULTADES = [
  { id: 'facil', es: 'Fácil', en: 'Easy', aviones: 8, k: 0.75, ayudas: true },
  { id: 'normal', es: 'Normal', en: 'Normal', aviones: 6, k: 1, ayudas: true },   // (16/10: 8 / 6 / 3 / 1)
  { id: 'dificil', es: 'Difícil', en: 'Hard', aviones: 3, k: 1.3, ayudas: false },
  { id: 'gloria', es: 'Coronado de Gloria', en: 'Crowned in Glory', aviones: 1, k: 1.5, ayudas: false },
];
// `ayudas` (20/11, el autor: "las miras que marcan a los Harriers y al objetivo estan bien, pero deben ser quitables:
// en realidad no tenian eso"): los INDICADORES DE AYUDA —el recuadro y las flechas de los Harriers, las esquinas
// del objetivo— se ven en FACIL y NORMAL; en DIFICIL y CORONADO DE GLORIA, a ojo, como era.
export const DIF_DEFAULT = 0;   // FACIL: cada vez que se abre el juego arranca aca (autor, 16/10)

/** LA DIFICULTAD CRECIENTE (18/10, el autor: "la dificultad de POR LA PATRIA debe ser creciente y CICLO DE
 *  MUERTE tambien, las alarmas deben tardar mas en cargar, todo debe ser proporcional a una dificultad
 *  creciente"). UN SOLO numero manda todo: el NIVEL de la corrida, de 0 a 1, que crece con los km
 *  volados (en CICLO, los de todos los blancos: no se reinicia de blanco a blanco)
 *    nivel(km)       = (km / RAMPA.kmPleno) ^ RAMPA.curva, topado en 1 — arranca suave, sin escalones
 *  y de el sale cada cosa:
 *    presion         = k(dificultad) × (1 + (RAMPA.max - 1) × nivel) × alarma(estrellas)
 *    alarma(est)     = 1 sin estrellas; con alarma, un golpe que CRECE con el nivel (de ALARMA.golpe[0] a
 *                      [1]) y + ALARMA.porEstrella por cada estrella de mas. Se va apenas la perdes.
 *    la barra del radar tarda DETECCION.cargaS[0] s en llenarse al arrancar y [1] con el nivel pleno (la
 *                      de siempre, fuera de estos modos, es 1,4 s)
 *  Cada perilla del spawn arranca en su `base`, se multiplica por la presion y nunca pasa de su `techo`
 *  (un pasillo imposible no es dificil, es injusto). Con ~130 m/s, 50 km son unos seis minutos y medio. */
export const RAMPA = { kmPleno: 50, curva: 1.3, max: 3 };
/** LA OLEADA que se ve en el HUD (18/10, el autor: "algun indicador que vaya mostrando el nivel de oleadas o
 *  dificultad creciente"): una cada `km` kilometros de la corrida (en CICLO, de todos los blancos), hasta el
 *  nivel pleno de la RAMPA — de ahi en mas, MAX. Es la misma cuenta que mueve el spawn, mostrada en escalones. */
export const OLEADA = { km: 5 };
export const oleadaDe = km => {
  const max = Math.floor(RAMPA.kmPleno / OLEADA.km) + 1, n = Math.min(max, 1 + Math.floor(Math.max(0, km) / OLEADA.km));
  return { n, max: n >= max, frac: n >= max ? 1 : (Math.max(0, km) % OLEADA.km) / OLEADA.km, nivel: nivelCorrida(km) };
};
/** LOS AVISOS DE SALIDA DEL RADAR (19/12, el autor via DEMO: "hay que avisar cuando ENTRO al radar y fuera del radar tampoco por
 *  ahora"): ZONA LIBRE DE RADAR y FUERA DE RADAR, apagados en todos los modos. Con true vuelven. La placa fija del radar no es un
 *  aviso y sigue; la entrada (ZONA DE RADAR) se avisa siempre. */
export const AVISA_SALIDA_RADAR = false;
export const ALARMA = { golpe: [1.15, 1.7], porEstrella: 0.3 };
export const DETECCION = { cargaS: [5, 1.6] };
/** El nivel de la corrida (0..1) a `km` volados. */
export const nivelCorrida = km => Math.min(1, Math.pow(Math.max(0, km) / RAMPA.kmPleno, RAMPA.curva));
/** EL DIRECTOR (22/11/2026, systems/director.js): corre la presion segun como te va, dentro de [ALIVIO, MAX].
 *    POR_GOLPE  tension por cada punto de chapa perdido (100 = avion entero); POR_ROCE, por segundo rozando
 *    CHAPA_BAJA con menos chapa que esto, la tension no baja de PISO_CHAPA
 *    BAJA       cuanto se calma por segundo (BAJA_RESPIRO durante el respiro)
 *    PICO       la tension que dispara el RESPIRO: RESPIRO_S segundos con la presion en ALIVIO; despues, ENFRIA_S
 *               segundos en la rampa sola (x1) antes de que pueda venir otro respiro: es un ciclo, no un colchon
 *    CALMA_S    segundos sin daño para empezar a apretar; APRIETA, cuanto sube la meta por segundo, hasta MAX
 *    SUAVE      que tan rapido el multiplicador sigue a su meta (1/s) */
export const DIRECTOR = { POR_GOLPE: 0.022, POR_ROCE: 0.25, CHAPA_BAJA: 35, PISO_CHAPA: 0.55, BAJA: 0.035, BAJA_RESPIRO: 0.09,
  PICO: 0.7, RESPIRO_S: 12, ENFRIA_S: 25, ALIVIO: 0.45, CALMA_S: 10, APRIETA: 0.006, MAX: 1.35, SUAVE: 0.8 };
export const PERILLAS = {
  obstacles: { base: 0.8, techo: 2.4 },   // densidad del pasillo (data/tuning SPAWN_DENS / obst)
  bombs: { base: 0.4, techo: 2.5 },       // Sea Slug
  caza: { base: 0.5, techo: 2.5 },        // LA COLA: los pares de Sea Harrier
};

/** EL ARRANQUE (18/10, el autor: "¿por que no se arranca desde el aeropuerto? apenas arranca deberia haber una
 *  zona sin radar, sin nada, que arranque con contador como el aeropuerto, manteniendo el avion volando
 *  automaticamente: TOMAS EL CONTROL DEL AVION EN…"). Se sale SIEMPRE de la pista (aunque OPCIONES diga EN
 *  VUELO); despues del despegue, `autoS` segundos de piloto automatico con la cuenta, y al tomar el control
 *  `libreM` metros sin radar y sin nada sembrado (systems/ruta.js `setLibre`). A ~130 m/s, 1200 m son ~9 s. */
export const ARRANQUE = { autoS: 3, libreM: 1200 };

/** EL MUNDO AL AZAR de cada corrida (y de cada blanco del ciclo). Pesos relativos. */
export const ENTORNO = {
  // la hora del dia la dice el cielo (SKY_PRESETS en data/palette.js; la noche sale de `nocheDe`)
  cielos: [['dawn', 2], ['clear', 2], ['sun', 2], ['cloudy', 2], ['dusk', 2], ['storm', 1], ['night', 1], ['moon', 1]],
  terrenos: [['sea', 5], ['coast', 3], ['land', 3]],
  lluvia: 0.25,      // probabilidad de lluvia si el cielo no es tormenta (en tormenta, siempre)
  niebla: 0.2,       // probabilidad de bancos de niebla
  viento: 0.7,       // probabilidad de viento
};

/** EL MAPA QUE CAMBIA MIENTRAS SE VUELA (16/10, el autor: "debe variar TODO y debe ir cambiando a medida
 *  que pasa el juego, salvo el fondo"). Una GEOGRAFIA al azar (docs/sistemas/PLAN_GEOGRAFIA.md): tramos de
 *  `tramoKm` con suelo y accidentes sorteados por estos pesos. El cielo no cambia: es el fondo. */
export const MAPA = {
  largoKm: 400,                       // POR LA PATRIA no tiene fin: la geografia cubre hasta aca
  tramoKm: [1.4, 3.2],                // largo de cada tramo
  suelos: [['mar', 5], ['costa', 2], ['tierra', 2], ['isla', 1]],
  niebla: 0.18,                       // probabilidad de que un tramo tenga un banco de niebla
  paredes: 0.15,                      // probabilidad de acantilados a los costados (sobre mar)
  lomas: [0, 6],                      // relieve de la tierra, metros
  /** CICLO DE MUERTE: AGUA, BUQUE, AGUA (3/12, el autor: "ciclo de muerte mas de agua barco agua"): entre buque y
   *  buque solo mar — con sus acantilados y sus bancos de niebla. La tierra queda para el despegue del primero. */
  suelosCiclo: [['mar', 1]],
};
/** EL CLIMA QUE CAMBIA: cada `cadaKm` (al azar en el rango) se re-sortea la lluvia y el viento. */
export const CLIMA = { cadaKm: [2, 4], lluvia: 0.3, viento: 0.7 };

/** LA NAFTA de los modos sueltos (`cfg.fuelScale`): la del tutorial. Con la escala de siempre (1) el tanque
 *  se vaciaba en ~30 s y el avion se iba a reserva sin que se entendiera por que (16/10). Asi dura ~2 min,
 *  y los bidones y la Chancha la reponen. */
export const NAFTA_ESCALA = 0.25;
/** …Y EN LAS ISLAS (27/11, el autor: "en isla dura MUY POCO el combustible, tiene que durar lo suficiente como para poder
 *  ir recargando"): el mapa es grande y la Chancha esta lejos — ~5 min de tanque. */
export const NAFTA_ISLAS = 0.1;

/** LO QUE CUESTA USAR (en puntos). Sin el puntaje alcanzado, la accion no sale y se avisa. */
export const COSTOS = {
  chancha: 1500,     // llamar a LA CHANCHA (el reabastecimiento)
  momentum: 800,     // lanzar el MOMENTUM (la camara lenta)
  radar: 300,        // prender el radar propio (Super Etendard)
  chapitas: 400,     // soltar chafitas
};
