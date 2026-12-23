import { partesFragata } from './fragata.js';
import { upgrade } from './upgrade.js';
import { RADIOSONDA } from '../data/tuning.js';   // (14/12: el globo meteorologico)
// CAJAS DE COLISION. Una sola fuente para el que DECIDE el choque (systems/collision.js) y el que
// las DIBUJA (el overlay de depuracion en render/world.js).
//
// Por que vive aparte: un overlay de hitboxes que copie los numeros a mano es peor que no tenerlo
// — te muestra una caja y el juego usa otra, y te pasas la tarde persiguiendo un fantasma. Con
// esto, si alguien cambia un ancho, cambian los dos lados o no cambia ninguno.
//
// Todas las medidas son SEMI-ejes (medio ancho / media altura) en unidades de MUNDO.

// obstaculos VERTICALES fijos: se colisionan de la base a la punta.
//
// La FRAGATA ('mast') ESTUVO ACA y ya no: cuando era un palo de 11 a 28 metros, "de la base a la
// punta" era exactamente lo que hacia falta. Al sacarle el palo (queda el buque con su luz roja)
// dejo de ser algo vertical y paso a ser una estructura apoyada en el agua — ver STRUCT.
const TALL = ['tree', 'tower', 'flag', 'poles', 'cliff'];
// los POSTES son anchos: lo peligroso es el CABLE tendido entre ellos, no el palo
const TALL_HW = { tree: 1.4, tower: 1.6, flag: 0.8, poles: 6.5 };

// ESTRUCTURAS apoyadas en el suelo (o en el agua): cajas con el centro a h/2.
// 'mast' es la FRAGATA del mar abierto. Su semi-ancho es el del CASTILLO (la superestructura),
// que es lo unico que sobresale arriba; el casco, que es mucho mas ancho, lo cubre el barrido de
// hullReach por debajo de HULL_Y. Modelarlo con un solo ancho daria un barco con forma de caja.
const STRUCT = ['tent', 'aa', 'bldg', 'lcu', 'radar', 'aatruck', 'depot', 'mast', 'manpad'];
const STRUCT_HW = { tent: 2.4, aa: 1.7, bldg: 3.0, lcu: 3.6, radar: 2.4, aatruck: 2.6, depot: 3.4, mast: 2.0, manpad: 1.6 };

// A ESCALA (22/12, el autor: "Casa mas chica q camion ?"): el puesto y el deposito se dibujaban a poco mas de la mitad del alto con el que
// chocan (5,6 contra 9,5; 3,4 contra 5,5) y el puesto quedaba del ancho del camion. Con UPGRADE se encuentran en el
// medio: el choque baja (systems/spawn.js `aMedida`: el puesto, unos 7 de alto), el dibujo (`esc`) lo llena y el semi-ancho (`hw`, por unidad de alto) lo sigue. Las que traen `hoja` (estancia, costa) ya median lo suyo.
const A_ESCALA = { bldg: { esc: 1.65, hw: 0.52 }, depot: { esc: 1.6, hw: 1.0 } };
export const aEscala = o => (!o.hoja && A_ESCALA[o.type] && upgrade('elementos') ? A_ESCALA[o.type] : null);

const AIR = ['helo', 'jet'];

export const isTall = t => TALL.indexOf(t) >= 0;
export const isStruct = t => STRUCT.indexOf(t) >= 0;
export const isAir = t => AIR.indexOf(t) >= 0;

/** Caja del obstaculo `o`: { hw, hh, oy } — semi-ancho, semi-alto y centro vertical.
 *
 *  `o.gy` es LA ALTURA DEL SUELO donde el obstaculo esta plantado (T3: la turba tiene lomas). Se
 *  fija una vez al sembrarlo y de ahi lo leen los tres que tienen que coincidir: la caja, el
 *  dibujo y el overlay. Sin esto, una torre en la ladera se dibujaria trepada a la loma y se
 *  colisionaria al nivel del mar. Los que no lo traen (el aire, el agua) valen 0. */
export function hitbox(o) {
  const gy = o.gy || 0;
  if (o.real) return { hw: 29, hh: 2.8, oy: gy + 2.8 };   // (la fragata grande: el bulto; se choca por `partes`)
  if (isTall(o.type)) {
    // el ACANTILADO trae SU ancho (cada uno se sortea distinto), asi que no sale de la tabla
    return { hw: o.type === 'cliff' ? o.hw : TALL_HW[o.type], hh: o.h, oy: o.h / 2 + gy };
  }
  // (5/12: la casa y el galpon, al ras del techo dibujado — sin el margen de 0,4 arriba: se pasa rozando)
  // (6/12: `o.hw` — lo de la ESTANCIA que se choca como `bldg` pero no mide lo que la casa de siempre: el galpon de
  // esquila, largo; el puesto del ovejero, chico. Lo pone systems/spawn.js `armarEstancia`)
  if (isStruct(o.type)) return { hw: o.hw || (aEscala(o) ? aEscala(o).hw * o.h : STRUCT_HW[o.type]), hh: o.h / 2 + (CENIDOS.includes(o.type) ? 0 : 0.4), oy: o.h / 2 + gy };
  const air = isAir(o.type);
  return { hw: air ? 3 : 2.6, hh: air ? 1.6 : 1.9, oy: o.y };
}

// EL GLOBO SE CHOCA COMO SE VE (27/11, el autor: "acabo de chocar con un globo que para mi no estaba por chocar"). Era
// una caja de 2,6 x 1,9 sumada a la del avion: en diagonal, la esquina mataba con el avion afuera del dibujo; y el globo
// se dibuja meciendose ±0,6 que la caja no tenia. Ahora es una ELIPSE —la silueta horneada mide 5,6 x 5 de mundo; la
// elipse queda adentro, con algo de perdon— contra el rectangulo del avion, a la altura a la que se lo esta viendo.
export const GLOBO = { A: 2.4, B: 1.9, MECE: 0.6, MECE_V: 1.3 };
// EL GLOBO METEOROLOGICO (14/12, data/tuning.js RADIOSONDA): la esfera (elipse), la caja (rectangulo) y la CUERDA entre las
// dos —el paracaidas incluido—, que no mata: se corta. Todo medido desde `o.y`, el centro de la esfera.
/** Donde esta cada parte: { cy (centro de la esfera), cuerdaArriba, cuerdaAbajo, cajaY }. Cortada, la caja cae sola. */
export function radioPartes(o) {
  const R = RADIOSONDA, arriba = o.y - R.ESFERA.B;
  const abajo = arriba - R.PARA - R.CUERDA;
  return { cy: o.y, cuerdaArriba: arriba, cuerdaAbajo: abajo, cajaY: o.cajaY != null ? o.cajaY : abajo - R.CAJA.HH };
}
/** ¿Que toca el rectangulo del avion? 'esfera' | 'caja' | 'cuerda' | null. */
export function radioToca(o, px, py, pw, ph) {
  const R = RADIOSONDA, q = radioPartes(o);
  const cx = Math.max(px - pw, Math.min(px + pw, o.x)), cy = Math.max(py - ph, Math.min(py + ph, q.cy));
  const u = (cx - o.x) / R.ESFERA.A, v = (cy - q.cy) / R.ESFERA.B;
  if (!o.reventada && u * u + v * v < 1) return 'esfera';
  if (Math.abs(px - o.x) < pw + R.CAJA.HW && Math.abs(py - q.cajaY) < ph + R.CAJA.HH) return 'caja';
  if (!o.cortada && !o.reventada && Math.abs(px - o.x) < pw + 0.15 && py + ph > q.cuerdaAbajo && py - ph < q.cuerdaArriba) return 'cuerda';
  return null;
}
/** La altura a la que se DIBUJA el globo ahora (render/world.js) — la misma con la que se choca. */
export const globoY = (o, t) => o.y + Math.sin(t * GLOBO.MECE_V + (o.ph || 0)) * GLOBO.MECE;
/** ¿El rectangulo del avion (centro px,py, semi-ejes pw,ph) toca la elipse del globo? El punto del avion mas cerca
 *  del centro del globo, adentro de la elipse. */
export function globoToca(o, t, px, py, pw, ph) {
  const oy = globoY(o, t);
  const cx = Math.max(px - pw, Math.min(px + pw, o.x)), cy = Math.max(py - ph, Math.min(py + ph, oy));
  const u = (cx - o.x) / GLOBO.A, v = (cy - oy) / GLOBO.B;
  return u * u + v * v < 1;
}

// SE CHOCAN COMO SE VEN (5/12, el autor: "debo poder pasar por debajo de los tendidos electricos y demas, ajustemos los
// margenes de colision para poder pasar rozando"). Lo que tiene huecos se arma con PARTES (cajas en mundo, como `hitbox`):
//   POSTES  los dos palos (a ±POSTE.SEP, como los dibuja render/world.js) y la BANDA DE LOS CABLES entre ellos — de la panza
//           del cable de abajo (h - 2,6 al medio) a la cruceta (h - 0,5). Por debajo del cable y entre los palos se pasa.
//   TORRE   la celosia que se angosta (1,7 abajo a 0,5 arriba de semi-ancho) en tres tramos y las antenas de la punta.
// Las dos quedan afuera del barrido del casco (`hullReach`): pegado al suelo al lado de un palo ya no engancha nada.
export const POSTE = { SEP: 6, PALO: 0.4, CABLE_ARRIBA: 0.4, CABLE_ABAJO: 2.7 };
const CENIDOS = ['bldg', 'depot'];
export function partes(o) {
  const gy = o.gy || 0, h = o.h;
  if (o.real) return partesFragata(o);
  if (o.type === 'poles' && o.linea) return [{ x: o.x, hw: POSTE.PALO, oy: gy + h / 2, hh: h / 2 }];   // (6/12: el poste de una LINEA, solo)
  if (o.type === 'poles') {
    const P = POSTE, c0 = h - P.CABLE_ABAJO, c1 = h - P.CABLE_ARRIBA;
    return [
      { x: o.x - P.SEP, hw: P.PALO, oy: gy + h / 2, hh: h / 2 },
      { x: o.x + P.SEP, hw: P.PALO, oy: gy + h / 2, hh: h / 2 },
      { x: o.x, hw: P.SEP, oy: gy + (c0 + c1) / 2, hh: (c1 - c0) / 2 },
    ];
  }
  if (o.type === 'tower') {
    const t = h / 3;
    return [
      { x: o.x, hw: 1.5, oy: gy + t / 2, hh: t / 2 },
      { x: o.x, hw: 1.05, oy: gy + t * 1.5, hh: t / 2 },
      { x: o.x, hw: 0.65, oy: gy + t * 2.5, hh: t / 2 },
      { x: o.x, hw: 0.4, oy: gy + h + 1.2, hh: 1.2 },   // (las antenas y el latiguillo)
    ];
  }
  return null;
}

/** Perfil del AVION. En PIRUETA las alas van de canto → perfil minimo: pasa por espacios mas finos. */
export function planeBox(rolling) {
  return rolling ? { pw: 1.0, ph: 0.7 } : { pw: 2.1, ph: 1.0 };
}

/** A ras del suelo el casco barre ancho y engancha lo vertical aunque el centro no coincida.
 *  Devuelve el semi-ancho de ese barrido, o 0 si al tipo no le aplica. */
export function hullReach(o, hw) {
  // la FRAGATA es el caso original de este barrido y por eso se llama "casco": el buque mide 11
  // unidades de eslora visible pero arriba solo asoma el castillo (STRUCT_HW.mast = 2). Sin esto,
  // pasar a ras del agua por encima de la cubierta no chocaria nada.
  if (o.type === 'mast') return o.real ? 0 : 5;
  if (!isTall(o.type) || partes(o)) return 0;   // (5/12: postes y torres se chocan por sus PARTES)
  // el acantilado usa SU ancho + el pedregal del pie: con el 5 fijo mataba de lejos, fuera de la
  // roca dibujada (una muerte invisible)
  return o.type === 'cliff' ? hw + 1.2 : 5;
}
export const HULL_Y = 3.6;   // altura por debajo de la cual actua el barrido del casco

/** SOLDADO atropellado. `hw` es el CUERPO del soldado, no el alcance del atropello: al chequear
 *  se le suma la semi-envergadura del avion (planeBox), igual que con los obstaculos.
 *  Antes era un 4 fijo que ya incluia el avion — la caja se veia enorme al lado del sprite y el
 *  pase rasante "barria" soldados que visiblemente pasaban al costado. Modelado asi, ademas, la
 *  PIRUETA afina el barrido como en todo el resto del juego. */
export const SOLDIER = { hw: 0.6, top: 2.2, zBack: 2, zFront: 1 };

// COSAS CHICAS: lo que es del tamaño de un soldado no derriba — DAÑA. Si se puede bajar a
// arrasar infanteria en vuelo rasante, un nido de ametralladoras no puede hacer explotar el
// avion: seria incoherente y el jugador no sabria cuando es seguro bajar.
// Regla: estructura apoyada en el suelo mas baja que SOFT_H. Se decide por ALTURA y no por una
// lista de tipos, asi un obstaculo nuevo entra solo en la categoria que le corresponde.
export const SOFT_H = 4.8;
// Los BUQUES quedan afuera por NOMBRE y no por altura: una barcaza de desembarco y una fragata
// son miles de toneladas de acero, y meterles el avion adentro tiene que matar aunque el numero
// de altura diga que son bajitas. Confiar solo en SOFT_H seria dejar armada la trampa de que
// bajarle 2 metros a la fragata la convierta, muda, en un golpecito no letal.
const SHIPS = ['lcu', 'mast'];
export const isSoftStruct = o => isStruct(o.type) && SHIPS.indexOf(o.type) < 0 && o.h <= SOFT_H;
