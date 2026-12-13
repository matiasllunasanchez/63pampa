import { run } from './run.js';
// ESCUADRON: la matematica PURA de las vidas y del relevo. Cero dependencias y cero estado,
// como core/physics.js — es lo que permite testearla en node (tools/unit.js) sin canvas.
//
// El escuadron son las VIDAS del jugador, pero contadas como aviones de una formacion real:
// el jugador arranca como lider (PATRIA 1) y cada derribo lo releva el numeral siguiente.
// Quien EJECUTA el relevo es systems/squad.js; quien lo DIBUJA es render/squad.js.

// La cinematica del relevo, en dos tiempos:
//   WRECK   (0 .. RELEVO_WRECK)  la camara se queda con los restos del lider — el companero
//                                nuevo lo VE caer; cortar seco al avion nuevo mataria la escena
//   HANDOFF (.. RELEVO_DUR)      el companero entra, pasa por los restos y se asienta.
// HANDOFF dura RELEVO_GRACE: es LA MISMA ventana de 2 s de invulnerabilidad + esquive
// automatico del diseño — un solo reloj para las dos cosas, para que no puedan desfasarse.
export const RELEVO_WRECK = 1.0;
export const RELEVO_GRACE = 2.0;
export const RELEVO_DUR = RELEVO_WRECK + RELEVO_GRACE;

export const SQUAD_MIN = 1, SQUAD_MAX = 8;

/** LA NAFTA DEL COMPAÑERO (25/9: "todos estan volando, pero los de atras estan ahorrando
 *  combustible y el principal es el que gasta mas y hace piruetas"). El que asume venia en la
 *  formacion a crucero economico: gasto solo RELEVO_AHORRO de lo que gasto el lider. Asi entra
 *  siempre con MAS que el que se fue —el seco (0 %) deja un compañero con 40 %—, pero nunca lleno:
 *  morir no es repostar. `fuel` es el % del lider al caer. */
export const RELEVO_AHORRO = 0.6;
export const naftaCompanero = fuel => 100 - (100 - Math.max(0, Math.min(100, fuel))) * RELEVO_AHORRO;

/** ¿Queda escuadron para relevar? Con 1 avion NO: morir es morir, igual que siempre. */
export const canRelevo = lives => lives > 1;

/** Indice (0-based) del piloto al mando: con 4 aviones y 4 vidas mandas vos (PATRIA 1);
 *  cae uno (3 vidas) y asume PATRIA 2. */
export const pilotIdx = (squad, lives) => Math.max(0, squad - lives);

// ---------- LA FILA: QUIEN VUELA, CON CAMBIO DE PILOTO (pedido del autor, 26/9/2026) ----------
// "Necesito una mecanica que me permita cambiar de piloto a demanda, ir switcheando al siguiente,
// encendible o apagable. Viene un avion desde atras y cambia lugar con el del jugador, que pasa
// atras." Hasta hoy el que vuela SALIA de las vidas — `pilotIdx`: los caidos son los numerales de
// abajo y manda el primero vivo—, y eso no admite que PATRIA 3 vuele mientras PATRIA 2 espera.
//
// `r.orden` es la FILA: los numerales vivos en el orden en que van, y el PRIMERO vuela. Cambiar es
// mandar al primero al fondo; caer es sacarlo. CON LA MECANICA APAGADA la fila nunca se reordena, y
// quedar siempre en orden ascendente con los caidos sacados de adelante es EXACTAMENTE `pilotIdx`
// — las dos funciones de abajo devuelven los mismos numeros que antes, hasta el ultimo cuadro.
// Sin fila (un `run` viejo, una sonda) caen a la cuenta de siempre.

/** ¿La fila dice la verdad? Tiene que tener un numeral por avion vivo. Las sondas escriben
 *  `run.lives` a mano (`__vidas`, `__qlives`…) y una fila que no se entero de eso contaria pilotos
 *  que no existen; con esto, la fila desincronizada simplemente no se usa. */
export const filaOk = r => !!(r.orden && r.orden.length && r.orden.length === r.lives);
/** La fila que corresponde a la cuenta de vidas de siempre: los vivos, en orden. */
export const filaDeVidas = (squad, lives) => Array.from({ length: Math.max(0, lives) }, (_, i) => pilotIdx(squad, lives) + i);

/** El numeral que vuela ahora. */
export const alMando = r => (filaOk(r) ? r.orden[0] : pilotIdx(r.squad, r.lives));
/** El que va `k` puestos detras en la fila (1 = el que entraria si cambias o si caes). */
export const detras = (r, k = 1) => (filaOk(r) && r.orden.length > k ? r.orden[k] : pilotIdx(r.squad, r.lives) + k);

// EL CAMBIO ES INSTANTANEO (pedido del autor, 26/9: "en cada cambio no quiero que se vea la
// cinematica del avion dañado, sino que simplemente cambia"). La primera version tenia una maniobra
// —el que se iba caia hacia la camara banqueando y el nuevo entraba desde atras— y se leia como el
// relevo de un avion roto. Ahora cambian la cara, el nombre y la ficha en el mismo cuadro.
//   CAMBIO_CD  la espera entre cambios. Sin ella la tecla se volveria un boton de refrescar la
//              ficha cada cuadro.
export const CAMBIO_CD = 3;

// EL QUE ENTRA VIENE DESDE ATRAS (pedido del autor, 27/9: "que aparezca desde atras, no de arriba").
// Atras, con esta camara, es MAS CERCA de la camara: arranca detras de ella —sin verse—, asoma
// grande y abajo, y avanza frenando hasta su puesto. Es un corrimiento de profundidad SOLO DE DIBUJO
// (render/plane.js, `dz`): la fisica del avion sigue en su plano.
//   CAMBIO_DZ     cuanto mas cerca de la camara arranca (PZ 14 - 12 = 2: detras de ella)
//   CAMBIO_LLEGA  segundos que tarda en llegar, contados desde que termina el primer tiempo
export const CAMBIO_DZ = 12, CAMBIO_LLEGA = 1.4;
/** Cuanto dura el primer tiempo tras errar la suelta: ahi no se ve irse a nadie, se rebobina el
 *  pasillo hasta el de la fila (data/blanco.js, REBOBINA_Z). El reloj arranca en RELEVO_WRECK - esto.
 *  0.9 y no 1.8 (autor, 27/9: "mas rapido"): es un salto de camara, no una escena para mirar. */
export const REBOBINA_T = 0.9;
/** El `dz` del que entra a los `t` segundos de la cinematica (reloj del relevo): -CAMBIO_DZ durante
 *  el primer tiempo —escondido, mientras se ve irse al tuyo— y despues hasta 0, frenando al llegar. */
export function cambioEntraDz(t) {
  const u = Math.max(0, Math.min(1, (t - RELEVO_WRECK) / CAMBIO_LLEGA));
  const e = 1 - (1 - u) * (1 - u);
  return u >= 1 ? 0 : -CAMBIO_DZ * (1 - e);
}

/** Indicativo radial del numeral `idx`. Es nombre propio (escuadron argentino): no se traduce. */
// LOS HALCONES DEL ATLANTICO SUR (28/11, el autor: "cambiemos PATRIA por HALCON… HALCON 1, HALCON 2"; "las escuadrillas que
// no sean los Fieles de Plata van a ser los Halcones del Atlantico Sur"): el indicativo de toda escuadrilla que no es la de
// la campaña. Antes era PATRIA n (el modo POR LA PATRIA conserva su nombre).
export const callsign = idx => 'HALCÓN ' + (idx + 1);

/** Fase de la cinematica a tiempo `t`. `invuln` cubre TODO el relevo — la ventana de gracia
 *  no es un flag aparte que alguien pueda olvidarse de apagar. */
export function relevoPhase(t) {
  return {
    beat: t < RELEVO_WRECK ? 'wreck' : 'handoff',
    invuln: t < RELEVO_DUR,
    done: t >= RELEVO_DUR,
  };
}

/** Puestos de la formacion de despegue para `n` aviones (el lider no cuenta: vuela el jugador).
 *  Escalon en V alternando lados — dx/dy en unidades de mundo, dz NEGATIVO porque "detras del
 *  lider" con la camara atras significa MAS CERCA de la camara (z menor). */
export function formationSlots(n) {
  const slots = [];
  // TODA LA ESCUADRILLA EN LA PISTA (12/12, el autor, con 8 aviones en FACIL: "pone a todo el escuadron en la pista desde
  // el principio"): la fila 2 va a 4,48 m de la primera (la de siempre) mientras entren; con mas filas se aprietan para
  // que la ultima quede en FILA_ULT. Antes la 4a caia a 12 m —pegada al lente— y el tope de -10,5 la clavaba encima de la 3a
  const filas = Math.ceil((n - 1) / 2), paso = filas > 1 ? Math.min(4.48, (FILA_ULT - 1.6) / (filas - 1)) : 0;
  for (let i = 1; i < n; i++) {
    const side = i % 2 === 1 ? -1 : 1;
    const rank = Math.ceil(i / 2);
    // EN COLUMNA SOBRE LA PISTA (el autor, 4/10: "los que estan fuera de la pista, detras de los dos de
    // los costados"): la segunda fila ya no se abre a 11 m —quedaba en el pasto, la pista mide 7 de
    // semiancho— sino que va DETRAS de la primera, en su misma linea. Solo la usan el despegue y su polvo.
    // 2.8 → 1.9 (autor, 4/10: "los otros dos, un poco mas cerca del resto y lejos de la camara, estan
    // muy cerca"): dz negativo es hacia la camara — la segunda fila quedaba a 9 m atras, encima del lente.
    slots.push({ dx: side * 5.5, dz: -(1.6 + (rank - 1) * paso), dy: 0.55 * rank });
  }
  return slots;
}

/** DONDE ESTA EL COMPAÑERO `i` DE LA FORMACION, resuelto: x, y y el dz respecto del plano de
 *  camara (quien llama le suma su PZ — este archivo es `core` y no sabe de render).
 *
 *  Vive ACA y no en el render porque lo necesitan DOS: el dibujo de la formacion y el polvo que
 *  levantan al carretear (game.js). Con la cuenta copiada en los dos lados, el dia que la
 *  formacion se mueva el polvo se queda donde estaba y aparece saliendo de la nada.
 *
 *  `rank` es la fila: los de atras siguen al lider CON RETRASO —rotan mas tarde— que es la
 *  escalera de ascenso que se ve en cualquier despegue en formacion. El seno es el bob de "vuelo
 *  vivo", distinto por puesto para que no respiren todos juntos. */
export function puestoFormacion(slots, i, px, py, t, op = {}) {
  const sl = slots[i], rank = op.fila || Math.ceil((i + 1) / 2);
  // EL DESPEGUE DE A UNO (12/12, el autor: "en los despegues de muchos aviones, todos no despeguen al unisono como si fuesen
  // el mismo avion, que haya delay o espaciados o diferentes velocidades, que vaya primero el de adelante y luego los de
  // atras, y que haya esa irregularidad real"): cada compañero repite la altura del lider CON SU DEMORA (`altLider`), una
  // mas larga cuanto mas atras va y con un poco de azar propio, sube con su propio empuje (`trepa`, los primeros TREPA_M metros: despues sigue la trepada del lider) y en la carrera larga
  // despues que el de adelante (`huecoCarrera`). DESPEGUE_ESC tiene los numeros.
  anotarLider(t, py);
  const q = irregular(op.fila ? 100 + (op.fase || 0) : i), D = DESPEGUE_ESC;
  const demora = D.DEMORA * (rank - 1 + D.PRIMERA) + q.demora;
  const yl = altLider(t - demora);
  // EL VAIVEN ES DEL AIRE (autor, 8/10: "cuando estan despegando se mueven en el lugar como cuando
  // vuelan"): en la pista cada uno apoya quieto, y el vaiven entra a medida que SU rueda deja el piso
  const sobre = yl - 0.8, yb = Math.max(0.8, 0.8 + Math.min(sobre, D.TREPA_M) * q.trepa + Math.max(0, sobre - D.TREPA_M) - rank * 1.7), aire = Math.min(1, (yb - 0.8) / 1.2);
  return {
    x: px + sl.dx + q.lado * (1 - aire),
    y: yb + Math.sin(t * 2.6 + i * 1.9 + (op.fase || 0)) * 0.25 * aire,
    // (LA CARRERA DE A UNO, 12/12, el autor: "y en el avance desde la pista no conviene tambien?" / "yo hablaba del avance
    // una vez que se les da gas, que avancen con cierto delay los de atras"): quietos en la cabecera, cada uno en su
    // puesto. Al dar potencia el lider rueda y cada compañero larga `rueda` s despues (mas cuanto mas atras): se queda
    // atras lo que el lider avanzo en ese tiempo —con tope `hueco` m por fila, para no meterse en la fila de atras— y lo
    // descuenta en `alcanza` s
    dz: sl.dz - huecoCarrera(t, q, rank, (LAG_TOPE + Math.min(...slots.map(s => s.dz))) / Math.max(rank, filasDe(slots))) * (1 - aire),
    rank,
  };
}

/** LO QUE CADA COMPAÑERO TIENE DE PROPIO EN EL DESPEGUE: demora extra, empuje, cuanto viene atras en la carrera y un pelo
 *  corrido de costado. Se sortea en cada despegue (`anotarLider` lo vacia al empezar uno nuevo). */
export const DESPEGUE_ESC = { DEMORA: 0.55, PRIMERA: 0.45, AZAR: [0, 0.4], TREPA: [0.86, 1.06], TREPA_M: 12, LADO: 0.35,
  RUEDA: [0.25, 0.5], HUECO: [0.9, 1.5], ALCANZA: [2, 3.5] };
/** Cuanto viene atras de su puesto, en la carrera, el compañero de la fila `rank` (m). */
// (el atraso por fila tiene tope `porFila`: lo que deja libre la ultima fila hasta LAG_TOPE repartido entre las filas, asi
// ninguna se mete en la de atras ni pasa la camara — con dos filas sobra y queda el `hueco` sorteado)
const FILA_ULT = 9.5, LAG_TOPE = 12;
function filasDe(slots) { return slots.length > 1 ? Math.ceil(slots.length / 2) : 1; }
function huecoCarrera(t, q, rank, porFila = Infinity) {
  if (tRueda == null) return 0;
  const tau = t - tRueda, d = q.rueda * rank;
  const avanzo = distLider(t) - distLider(t - d);                                // lo que el lider rodo mientras este esperaba
  const alcanza = Math.max(0, 1 - Math.max(0, tau - d) / q.alcanza);            // y lo va descontando
  return Math.min(avanzo, Math.min(q.hueco, Math.max(0, porFila)) * rank) * alcanza;
}
let sorteo = {};
function irregular(k) {
  if (!sorteo[k]) {
    const D = DESPEGUE_ESC, r = (a, b) => a + Math.random() * (b - a);
    sorteo[k] = { rueda: r(D.RUEDA[0], D.RUEDA[1]), hueco: r(D.HUECO[0], D.HUECO[1]), alcanza: r(D.ALCANZA[0], D.ALCANZA[1]), demora: r(D.AZAR[0], D.AZAR[1]), trepa: r(D.TREPA[0], D.TREPA[1]), lado: r(-D.LADO, D.LADO) };
  }
  return sorteo[k];
}
/** LA ALTURA DEL LIDER EN EL TIEMPO (lo que los de atras repiten con demora): se anota sola en cada llamada de
 *  `puestoFormacion` (el dibujo y el polvo la llaman con el mismo `t`); un salto de tiempo = despegue nuevo. */
const hist = [];
let tRueda = null;   // cuando el lider empezo a rodar en este despegue (la carrera de a uno)
function anotarLider(t, y) {
  const ult = hist[hist.length - 1];
  if (ult && t === ult[0]) return;
  if (!ult || t < ult[0] || t - ult[0] > 1) { hist.length = 0; sorteo = {}; tRueda = null; }
  const dist = run.dist || 0;
  if (tRueda == null && hist.length && dist - hist[0][2] > 0.3) tRueda = t;
  hist.push([t, y, dist]);
  while (hist.length > 2 && hist[0][0] < t - 6) hist.shift();
}
function distLider(t) {
  if (!hist.length) return 0;
  if (t <= hist[0][0]) return hist[0][2];
  for (let k = hist.length - 1; k > 0; k--) {
    const a = hist[k - 1], b = hist[k];
    if (a[0] <= t) return a[2] + (b[2] - a[2]) * Math.min(1, (t - a[0]) / Math.max(1e-6, b[0] - a[0]));
  }
  return hist[hist.length - 1][2];
}
function altLider(t) {
  if (!hist.length) return 0.8;
  if (t <= hist[0][0]) return hist[0][1];
  for (let k = hist.length - 1; k > 0; k--) {
    const a = hist[k - 1], b = hist[k];
    if (a[0] <= t) return a[1] + (b[1] - a[1]) * Math.min(1, (t - a[0]) / Math.max(1e-6, b[0] - a[0]));
  }
  return hist[hist.length - 1][1];
}
