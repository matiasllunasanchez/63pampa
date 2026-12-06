// LA CARGA DE LOS AVIONES — que cuelga de cada punto de carga.
//
// Cada avion tiene DOS puntos: el PAR de pilones de ala (siempre simetrico) y el pilon central,
// bajo el fuselaje. En cada uno va nada, un tanque o una bomba: nueve combinaciones.
//
// NO HAY UNA HOJA POR COMBINACION. Cada pieza esta horneada en su propia CAPA, con la misma camara
// y las mismas poses que el avion (tools/bake_planes.html, `hornearCapas`), y el avion ya viene de
// fabrica tapando lo que tiene que tapar. El juego pinta el avion y encima las capas de la carga
// elegida: las nueve combinaciones se ARMAN con cuatro capas.

/** El catalogo, en el orden en que se ofrece. `ala` y `centro` valen null, 'tanque' o 'bomba'.
 *  LAS DOS PRIMERAS SON LAS BASE, palabra del autor: "2 tanques y una bomba, o 3 bombas". Las dos
 *  llevan al menos una bomba, porque la ultima queda reservada para el climax. */
export const CARGAS = [
  { id: 'tanques_bomba', ala: 'tanque', centro: 'bomba',  es: '2 TANQUES + BOMBA', en: '2 TANKS + BOMB' },
  { id: 'tres_bombas',   ala: 'bomba',  centro: 'bomba',  es: '3 BOMBAS',          en: '3 BOMBS' },
  { id: 'nada',          ala: null,     centro: null,     es: 'SIN CARGA',         en: 'CLEAN' },
  { id: 'tanques',       ala: 'tanque', centro: null,     es: '2 TANQUES',         en: '2 TANKS' },
  { id: 'tres_tanques',  ala: 'tanque', centro: 'tanque', es: '3 TANQUES',         en: '3 TANKS' },
  { id: 'bomba',         ala: null,     centro: 'bomba',  es: '1 BOMBA',           en: '1 BOMB' },
  { id: 'dos_bombas',    ala: 'bomba',  centro: null,     es: '2 BOMBAS',          en: '2 BOMBS' },
  { id: 'bombas_tanque', ala: 'bomba',  centro: 'tanque', es: '2 BOMBAS + TANQUE', en: '2 BOMBS + TANK' },
  { id: 'tanque',        ala: null,     centro: 'tanque', es: '1 TANQUE',          en: '1 TANK' },
  // UNA BOMBA EN UN ALA SOLA (28/11, el autor: "las configuraciones puede ser una bomba en el centro, o en un ala o en
  // ambas, o las 3"): la de estribor, en su capa propia (`der`). Y con la del centro, dos.
  { id: 'bomba_ala',     ala: null,     centro: null,     der: 'bomba', es: '1 BOMBA EN EL ALA', en: '1 WING BOMB' },
  { id: 'bomba_ala_centro', ala: null,  centro: 'bomba',  der: 'bomba', es: '2 BOMBAS: ALA Y CENTRO', en: '2 BOMBS: WING + CENTER' },
  // EL A-4C DEL 30 DE MAYO (6/12, la escolta de EL INVINCIBLE: «2 tanques y 3 bombas de 250 kg», el PDF del autor y
  // docs/historia/ARMAMENTO_1982.md): los tanques en el ala y TRES bombas en el centro (`centroN`), las tres del buque
  // (salen solo con el buque a tiro, como la del centro de siempre). Se dibujan con el estante triple de la panza
  // (`ter`, capas carga_ter3/2/1: render/plane.js pinta la de las que quedan, y salen de a una).
  { id: 'a4c_invincible', ala: 'tanque', centro: 'bomba', centroN: 3, ter: true, avion: 'a4c', es: '3 BOMBAS + 2 TANQUES', en: '3 BOMBS + 2 TANKS' },
  // LA «CONFIGURACION INDIA» DEL DAGGER (12/10, el autor: "llevaban 3 tanques y bombas en un mismo
  // espacio"): los tanques en el ala interna y en la panza, y las dos bombas de 250 kg en el ala MEDIA,
  // al lado de los tanques, cada una en su soporte. Es el TERCER punto (`ext`, el par del ala media),
  // que solo tiene el Dagger: `avion` dice de quien es — otro avion no la puede colgar.
  { id: 'india', ala: 'tanque', centro: 'tanque', ext: 'bomba', avion: 'dagger', es: 'INDIA: 3 TANQUES + 2 BOMBAS', en: 'INDIA: 3 TANKS + 2 BOMBS' },
  // LA CARGA DEL 4 DE MAYO DEL SUPER ETENDARD (14/10, el autor: "en la mision de test del Super Etendard
  // no tiene puesto el Exocet debajo del ala"): el Exocet AM39 bajo el ala DERECHA y un tanque de 1.100 l
  // bajo la IZQUIERDA (`babor`), cada uno en su capa horneada. El tanque se suelta como los otros.
  { id: 'exocet', ala: null, centro: null, exocet: true, babor: 'tanque', avion: 'supere', es: 'EXOCET AM39 + 1 TANQUE', en: 'EXOCET AM39 + 1 TANK' },
  // EL HERCULES BOMBARDERO (16/10, el autor: "llevaba hasta 12 bombas de 250 kg o 6 de 500 kg"): los
  // dos afustes bajo la raiz del ala, con un MER de seis bombas cada uno; cada carga en su capa horneada (`herc`: 'carga_herc_<herc>').
  // `bombasN` cuantas cuelgan; `buqueN` cuantas de esas son DEL BUQUE (salen solo con el buque a tiro,
  // como la del centro de los cazas) — el resto se tira donde sea, como las del ala.
  { id: 'herc_250', ala: null, centro: null, herc: '250', bombasN: 12, buqueN: 4, avion: 'herc', es: '12 BOMBAS DE 250 KG', en: '12 x 250 KG BOMBS' },
  { id: 'herc_500', ala: null, centro: null, herc: '500', bombasN: 6, buqueN: 2, avion: 'herc', es: '6 BOMBAS DE 500 KG', en: '6 x 500 KG BOMBS' },
];

/** LA CARGA PROPIA DE CADA AVION, la que sale si nadie eligio otra (12/10). Fuera de la campaña no hay
 *  hangar, y el Dagger volaba con la India: es la suya. (La campaña vuela A-4B.) */
// EL ALCANCE DEL EXOCET (autor, 16/10): se suelta a 30 millas nauticas del blanco o menos — 55,6 km.
// Adentro de eso el jugador lo lanza cuando quiere; afuera, la tecla avisa y no sale nada.
export const EXOCET_ALCANCE_KM = 55.6;
export const CARGA_PROPIA = { dagger: 'india', supere: 'exocet', herc: 'herc_250' };

/** La carga que cuelga de verdad el avion `key` si se pidio `id`: una carga de OTRO avion no se puede
 *  colgar (vuelve la base), y la base se cambia por la propia del avion si tiene una. */
export function cargaParaAvion(id, key) {
  const c = cargaDe(id);
  if (c.avion && c.avion !== key) return CAPAS_SOLO[key] ? CARGA_PROPIA[key] : CARGA_BASE;
  if (CAPAS_SOLO[key] && c.avion !== key) return CARGA_PROPIA[key];   // el Hercules no tiene pilones de caza
  if (c.id === CARGA_BASE && CARGA_PROPIA[key]) return CARGA_PROPIA[key];
  return c.id;
}

/** LA CARGA BASE, la que trae todo avion si nadie eligio nada. Palabra del autor: "la
 *  configuracion mas basica es 2 tanques y una bomba". */
export const CARGA_BASE = 'tanques_bomba';

/** LAS QUE SE ELIGEN EN EL HANGAR (PLAN_NAFTA_ALCANCE N7), en el orden de la pantalla. Son las tres
 *  configuraciones reales que trajo el autor: "3 bombas, o solo una bomba sin tanques, o solo una
 *  bomba con 2 tanques". Las tres llevan la bomba del centro, asi que la del buque nunca falta. */
export const CARGAS_ELEGIBLES = ['tanques_bomba', 'tres_bombas', 'bomba', 'bomba_ala_centro'];   // (+ ala y centro, 28/11)
// (28/11, el autor: "una bomba en el centro, o en un ala, o en ambas, o las 3") — las de bombas, de una a tres. Fuera de
// un buque se cuelgan tal cual; contra un buque la del centro se fuerza (conBombaCentral): un ala sola pasa a ala y centro
export const CARGAS_BOMBAS = ['bomba', 'bomba_ala', 'dos_bombas', 'tres_bombas'];

/** DESDE QUE MISION DE CAMPAÑA se elige (indice: 2 = M3, decision del autor 24/9). Antes sale la
 *  BASE: en M1 no hay bombas propias y en M2 el objetivo se revienta a cañon. */
export const CARGA_ELEGIBLE_DESDE = 2;

/** Las cuatro capas horneadas, en el orden en que se pintan (primero lo del ala, despues lo del
 *  centro: el pilon central cuelga del fuselaje y queda por delante de las alas). */
export const CAPAS_CARGA = ['carga_tanques_ala', 'carga_bombas_ala', 'carga_bomba_ala_der', 'carga_tanque_centro', 'carga_bomba_centro'];
/** Las capas que solo hornea un avion (tools/blender/hornear_todo.py, CAPAS_EXTRA): el ala media del Dagger. */
export const CAPAS_EXTRA = { dagger: ['carga_bombas_ext'], supere: ['carga_tanque_babor', 'carga_exocet'],
  a4c: ['carga_ter3', 'carga_ter2', 'carga_ter1'] };   // + las 3 bombas de la panza del A-4C (6/12)
/** Los aviones que NO tienen los pilones de los cazas: solo cuelgan sus capas propias (el Hercules). */
export const CAPAS_SOLO = { herc: ['carga_herc_250', 'carga_herc_500'] };
// LOS QUE NO CUELGAN NADA (16/10, los de las misiones secundarias: el Escuadron Fenix y el Neptune): sin
// pilones, vuelan con la carga 'nada' (data/planes.js; las bombas de la tecla son las de todos)
for (const k of ['learjet', 'citation', 'merlin', 'mu2', 'aerostar', 'commander', 'guarani', 'neptune',
  // (18/11: los helicopteros, el T-34C y el Skyvan)
  'chinook_faa', 'chinook_ej', 'uh1h', 'bell212', 'puma_ej', 'puma_pna', 'a109', 't34c', 'skyvan']) {
  CAPAS_SOLO[k] = []; CARGA_PROPIA[k] = 'nada';
}
/** Las capas que se cargan para el avion `key`. */
export const capasAvion = key => CAPAS_SOLO[key] || CAPAS_CARGA.concat(CAPAS_EXTRA[key] || []);

export const cargaDe = id => CARGAS.find(c => c.id === id) || CARGAS.find(c => c.id === CARGA_BASE);

/** Que capas se pintan para la carga `id`. */
export function capasDe(id) {
  const c = cargaDe(id), out = [];
  if (c.ala) out.push(c.ala === 'tanque' ? 'carga_tanques_ala' : 'carga_bombas_ala');
  if (c.der === 'bomba') out.push('carga_bomba_ala_der');   // una bomba en el ala de estribor sola (28/11)
  if (c.ext === 'bomba') out.push('carga_bombas_ext');   // el ala media va despues del ala, antes del centro
  if (c.babor === 'tanque') out.push('carga_tanque_babor');   // la carga del Super Etendard (un ala cada una)
  if (c.exocet) out.push('carga_exocet');
  if (c.herc) out.push('carga_herc_' + c.herc);
  if (c.ter) out.push('carga_ter3', 'carga_ter2', 'carga_ter1');   // el estante triple del A-4C (6/12): va una sola
  else if (c.centro) out.push(c.centro === 'tanque' ? 'carga_tanque_centro' : 'carga_bomba_centro');
  return out;
}

/** Cuantas bombas lleva la carga `id`: el par de ala cuenta dos. */
export const bombasDe = id => { const c = cargaDe(id); if (c.bombasN) return c.bombasN; return (c.ala === 'bomba' ? 2 : 0) + (c.der === 'bomba' ? 1 : 0) + (c.ext === 'bomba' ? 2 : 0) + (c.centro === 'bomba' ? (c.centroN || 1) : 0); };
/** Cuantos tanques lleva la carga `id`. */
export const tanquesDe = id => { const c = cargaDe(id); return (c.ala === 'tanque' ? 2 : 0) + (c.babor === 'tanque' ? 1 : 0) + (c.centro === 'tanque' ? 1 : 0); };

/** LO QUE CUELGA UN CAZA, COMO MAXIMO (4/12, el autor: "Debe haber una limitacion estricta de 3 elementos maximos en un
 *  avion en cuestion de bombas y tanques de nafta… O hay 3 tanques, o 2 tanques y una bomba, o 3 bombas. No puede haber 3
 *  bombas y dos tanques"). Las bombas de la tecla (las que se reponen) no pasan de lo que dejan libre los tanques.
 *  LA INDIA del Dagger (3 tanques + 2 bombas, con su tercer punto) queda como excepcion historica: el autor la mantiene (4/12). */
export const COLGADO_MAX = 3;
/** Cuantas bombas entran al lado de los tanques de la carga `id`; null si no cuelga tanques (no hay tope que poner). */
export const bombasTope = id => { const t = tanquesDe(id); return t ? Math.max(0, COLGADO_MAX - t) : null; };

/** LA BOMBA DEL BUQUE (LA SUELTA, pedido del autor 23/9): en las misiones contra un buque TODO avion
 *  del escuadron lleva la bomba del CENTRO, "porque todos tienen que poder tirar la bomba que
 *  derrota al barco". El ala se respeta (tanques, bombas o nada); el centro se fuerza a bomba.
 *  Devuelve el id de la carga que resulta. */
export function conBombaCentral(id) {
  const c = cargaDe(id);
  if (c.centro === 'bomba') return c.id;
  // …LA INDIA YA LLEVA LAS DEL BUQUE: en el ala media (systems/blanco.js las cuenta como del centro)
  if (c.ext === 'bomba') return c.id;
  // …Y EL SUPER ETENDARD LLEVA SU EXOCET: es su arma contra el buque (systems/blanco.js lo cuenta como
  // la del centro, y al soltarlo deja de dibujarse — render/plane.js)
  if (c.exocet) return c.id;
  // …Y EL HERCULES lleva las del buque en sus racks (`buqueN`)
  if (c.herc) return c.id;
  const x = CARGAS.find(k => k.ala === c.ala && (k.der || null) === (c.der || null) && k.centro === 'bomba');
  return x ? x.id : CARGA_BASE;
}
