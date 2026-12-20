/** LAS VOCES DE LOS PILOTOS (19/12, el autor via DEMO): que grabacion va con cada momento y cada cuanto. Las reglas (nunca dos a la
 *  vez, el descanso, no repetir, el silencio del sigilo) estan en core/voces.js; aca, solo lo que se afina. */
export const VOCES = {
  /** La chance de que se hable en cada momento (0..1); el resto de las veces, silencio. */
  CHANCE: { relevo: 0.70, buque: 0.65, esquive: 0.35, derribo: 0.25, pirueta: 0.10 },
  /** Desde que TERMINA una hasta que puede empezar otra: al azar entre estos segundos. */
  DESCANSO: [2, 6],
  /** Con un misil viniendo, la voz baja a esta fraccion: el aviso del misil tiene que oirse. */
  CON_MISIL: 0.35,
  /** Aviones en pie (el tuyo incluido) para que alguien festeje la bomba en el buque. */
  MIN_AVIONES: 2,
};
/** Si dos momentos caen juntos, habla el primero de la lista. */
export const PRIORIDAD = ['relevo', 'buque', 'esquive', 'derribo', 'pirueta'];

/** Cuanto dura cada una, en segundos (ffprobe, 19/12). Tambien es la lista de las que hay en assets/sfx/audios/pilots. */
export const DURA = {
  bien_pibe: 1.51, cambio4: 2.91, dio_perfecto: 4.73, misilazo: 1.72, nos_estan_pegando: 3.29, pegadito: 4.73,
  ruidointerferencia: 2.29, vamos_pendejo_patria: 4.15, viva_patria2: 2.39,
  woho1: 2.57, woho2: 1.51, woho3: 2.51, woho4: 2.01, woho5: 1.43,
};
const WOHO = { woho1: 1, woho2: 1, woho3: 1, woho4: 1, woho5: 1 };
/** LOS GRUPOS: grabacion → peso en el sorteo. El relevo se abre segun que bajo al anterior (`grupoRelevo`). La interferencia es el
 *  comodin del cambio de avion, sea cual sea la causa (19/12, el autor via DEMO: "en cualquier caso, es un comodin"). */
export const GRUPOS = {
  misil: { misilazo: 3, nos_estan_pegando: 2, cambio4: 1, ruidointerferencia: 2 },
  bala: { nos_estan_pegando: 3, misilazo: 1, cambio4: 1, ruidointerferencia: 2 },
  choque: { pegadito: 2, vamos_pendejo_patria: 2, viva_patria2: 2, ruidointerferencia: 2, cambio4: 2 },   // agua, obstaculos, el buque, otro avion
  fuel: { cambio4: 3, ruidointerferencia: 2, viva_patria2: 2, vamos_pendejo_patria: 2 },   // sin combustible, eyectado
  cambio: { ruidointerferencia: 1 },   // entra otro sin que cayera nadie: el cambio a mano, el que vuelve a la base, la pasada errada
  buque: { bien_pibe: 1, vamos_pendejo_patria: 1, dio_perfecto: 1 },
  woho: WOHO,
};
