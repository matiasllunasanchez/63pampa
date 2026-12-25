// CUANDO APARECE CADA FALLA (23/12/2026, el autor: "que los aviones no fallen siempre al inicio, que fallen al ratito de despegar, o sino
// al momento de cargar… o de manera asi periodica"; "que haya uno que ya arranca con fallas y no despega"). Datos y cuentas puras.
//
// CUANTOS FALLAN NO CAMBIA: los dados son los de siempre (data/fallas.js tirarFallas, con el tope de las escuadrillas chicas) y se tiran
// al empezar la salida. Lo que cambia es que cada falla queda ESCONDIDA hasta su momento:
//   pista    el avion entero falla antes de despegar: no sale (nunca el que volas)
//   pronto   al ratito de despegar
//   vuelo    repartidas a lo largo del vuelo
//   chancha  la sonda: al cargar combustible en vuelo (y si todavia no cargo, en CHANCHA_T)
// El reloj son segundos VOLADOS (en CICLO sigue de un blanco al otro). Tools: tools/fallas_momento.mjs las mide.
import { tirarFallas, recortar } from './fallas.js';

export const MOMENTO = {
  PISTA: 0.25,             // de los que fallan, cuantos ya fallan en la pista
  PRONTO: 0.4,             // de las demas (sin la sonda), cuantas al ratito de despegar
  PRONTO_T: [12, 35],      // s de vuelo
  VUELO_T: [35, 240],
  CHANCHA_T: [180, 300],
  PACIENCIA: 12,           // s que espera la calma completa; despues, solo que no haya peligro encima
  MISIL_M: 150,            // m: un misil mas cerca que esto es peligro
  SEPARA: 9,               // s entre dos avisos, como minimo
};
/** En escuadrillas de hasta 3, dos fallados a lo sumo, y dos solo esta parte de las veces (21/11, el autor). */
export const FALLAS_DOS = 0.2;

const entre = ([a, b], rnd) => a + (b - a) * rnd();
/** Lo que se ve y lo escondido, juntos: { sistema: grado }. */
export function juntas(vis, pend) {
  const f = { ...(vis || {}) };
  for (const p of pend || []) f[p.id] = Math.max(f[p.id] || 0, p.g);
  return f;
}
const subio = (f, antes) => Object.keys(f).filter(id => (f[id] || 0) > (antes[id] || 0));

/** LOS DADOS DE UNA SALIDA, tal cual eran (mismo orden de tiradas): `antes[i]` = lo que ya tenia cada avion. */
export function tirarSalida(antes, n, { rnd = Math.random, k = 1, sin = [] } = {}) {
  const F = []; for (let i = 0; i < n; i++) F[i] = tirarFallas(antes[i] || {}, rnd, k, sin);
  if (n > 3) return F;
  if (n === 1) {   // uno solo: ninguna, o una sola MENOR
    const a = antes[0] || {}, id = subio(F[0], a)[0];
    if (id) F[0] = { ...a, [id]: a[id] || 1 };
    return F;
  }
  if (!F.some((f, i) => subio(f, antes[i] || {}).length)) { rnd(); return F; }
  const tope = rnd() < FALLAS_DOS ? 2 : 1;
  let van = 0;
  for (let i = 0; i < n; i++) if (subio(F[i], antes[i] || {}).length && ++van > tope) F[i] = { ...(antes[i] || {}) };
  return F;
}

/** EL REPARTO de la tirada `f` de UN avion: que se ve ya y que espera su momento. `ya`: fallo entero antes de salir. */
export function repartirTirada(f, { rnd = Math.random, reloj = 0, inicio = false, vis = {}, pend = [], nuevas = Object.keys(f) } = {}) {
  const M = MOMENTO;
  if (inicio && nuevas.length && rnd() < M.PISTA) return { vis: { ...f }, pend: [], ya: true };
  // las que ya esperaban siguen con su momento (con el grado nuevo, si subio); las que quedaron afuera de las dos peores, se van
  const Q = pend.filter(p => f[p.id]).map(p => ({ ...p, g: f[p.id] }));
  for (const id of nuevas) {
    if (Q.some(p => p.id === id)) continue;
    const p = { id, g: f[id] };
    if (id === 'reabast') { p.cuando = 'chancha'; p.t = reloj + entre(M.CHANCHA_T, rnd); }
    else if (rnd() < M.PRONTO) { p.cuando = 'pronto'; p.t = reloj + entre(M.PRONTO_T, rnd); }
    else { p.cuando = 'vuelo'; p.t = reloj + entre(M.VUELO_T, rnd); }
    Q.push(p);
  }
  return { vis: { ...vis }, pend: Q, ya: false };
}

/** UNA SALIDA NUEVA: tira y reparte. `vis` / `pend`: lo que se ve y lo escondido de cada avion (no se tocan). `reloj`: s volados.
 *  `inicio`: la corrida recien empieza (puede haber fallados en la pista); `lider`: el que vuela, que con compañeros nunca queda en tierra.
 *  Devuelve { vis, pend, pista: [numerales que no despegan], inicio: [numerales con fallas a la vista desde el arranque] }. */
export function repartirSalida(vis, pend, n, { rnd = Math.random, k = 1, sin = [], reloj = 0, inicio = false, lider = 0 } = {}) {
  const V = [], Q = [], pista = [];
  const antes = Array.from({ length: n }, (_, i) => juntas(vis && vis[i], pend && pend[i]));
  const F = tirarSalida(antes, n, { rnd, k, sin });
  for (let i = 0; i < n; i++) {
    V[i] = { ...((vis && vis[i]) || {}) };
    const nuevas = subio(F[i], antes[i]);
    const r = repartirTirada(F[i], { rnd, reloj, inicio: inicio && (n === 1 || i !== lider), vis: V[i], pend: (pend && pend[i]) || [], nuevas });
    V[i] = r.vis; Q[i] = r.pend; if (r.ya) pista.push(i);
  }
  return { vis: V, pend: Q, pista };
}

/** LA QUE TOCA AHORA: el que vuela primero, despues los demas; la mas atrasada. `carga(n)`: ¿ese avion acaba de cargar en la chancha?
 *  Devuelve { n, p } o null. */
export function toca(pend, reloj, { vuela = -1, carga = () => false, valen = null } = {}) {
  let mejor = null;
  (pend || []).forEach((ps, n) => { if (valen && !valen.includes(n)) return;
    for (const p of ps || []) {
      if (!(reloj >= p.t || (p.cuando === 'chancha' && carga(n)))) continue;
      if (!mejor || (n === vuela && mejor.n !== vuela) || ((n === vuela) === (mejor.n === vuela) && p.t < mejor.p.t)) mejor = { n, p };
    } });
  return mejor;
}

/** APARECE: `vis` con la falla `p` puesta. `solo`: es el ultimo avion — nunca mas que una MENOR (lo que ya tenia no baja). */
export function aparece(vis, p, solo = false) {
  const v = vis || {}, g = solo ? Math.max(v[p.id] || 0, 1) : Math.max(v[p.id] || 0, p.g);
  return recortar({ ...v, [p.id]: g });
}

// ---------- LOS QUE NO DESPEGAN (23/12/2026, el autor: "que avancen pero antes de despegar saquen humo y se queden"; y su primera version, "uno o
// dos o los que sean se quedan en el despegue, prenden y sacan humo y se apagan… y ya al despegar se marcan las fallas"). Prenden todos en la
// cuenta y ruedan con los demas; ya rodando, a los fallados el motor les tose, pierden velocidad y se quedan. A veces el primero ni se mueve.
// VAN EN LOS ULTIMOS PUESTOS DE LA PISTA (ordenPista) y fallan de atras para adelante: el que frena no tiene a nadie sano atras, y nadie se
// cruza ni se toca. El freno no mueve al avion de su linea.
// CUATRO FORMAS (23/12, el autor: "pueden sacar humo despegando, en el aire o antes de despegar, y se debe informar de inmediato en la barra de la
// izquierda"): quieta (al prender, no se mueve) · rueda (rodando) · alto (justo al despegar: vuelve a apoyar y frena) · aire (recien en vuelo: se
// abre para SU lado y se vuelve a la base, volando). La primera bocanada y la marca de la barra salen en el mismo cuadro (game.js marcaPista).
// Segundos y u/s.
export const EN_TIERRA = {
  FORMAS: [['quieta', 0.25], ['rueda', 0.3], ['alto', 0.2], ['aire', 0.25]],
  ALTO_Y: 3, AIRE_T: 0.12, AIRE_DESFASE: 0.35,                        // alto: el lider paso esta altura (u); aire: s de vuelo, y entre uno y otro
  AIRE: { RECTO: 0.6, ABRE: 6, SUBE: 1.2, DURA: 3.4 },                // s humeando en su puesto; u/s² hacia afuera; u/s para arriba; s hasta salir de cuadro
  PRENDE: 0.25, RALENTI: 0.42,
  TOSE: 0.95, APAGA: 2.5, HUMEA: 5.5,                 // el que falla al prender, contados desde que empieza la cuenta
  RUEDA_V: 13, DESFASE: 0.2, DESFASE_MAX: 0.7,                        // el primero tose a esta velocidad; los otros, uno atras del otro (en total, a lo sumo MAX s)
  AHOGO: 0.9, FRENA: 12, CEDE: 1.2,                                   // s tosiendo; u/s² con el motor apagado; s en que el empuje se le va del todo
  MIO: { DURA: 0.7, CADA: 0.05, V: 0.93, BAJA: 1.1, LEJOS: 11.5, CERCA: 8 },   // la bocanada del que volas: s, cada cuanto, parte de su velocidad que lleva, u/s para abajo, y entre que z se apaga (nunca llega al lente)
  CRECE: 1.8,                                                 // s desde la primera bocanada hasta el golpe final (el humo va de hilito a gordo)
  HUMO_CADA: 0.05, VIDA: [1.1, 1.9], ARRASTRE: 1.4,           // (ARRASTRE: cuanto tarda el humo en perder la velocidad del avion, 1/s)
};
/** COMO FALLA CADA UNO: { ns, forma } con los numerales en el orden en que van a fallar. */
export function repartirFormas(ns, rnd = Math.random) {
  const F = EN_TIERRA.FORMAS, forma = {}, van = f => F.findIndex(q => q[0] === f);
  for (const n of ns) { let r = rnd() * F.reduce((a, q) => a + q[1], 0); forma[n] = (F.find(q => (r -= q[1]) < 0) || F[1])[0]; }
  return { ns: ns.slice().sort((a, b) => van(forma[a]) - van(forma[b])), forma };
}
/** LOS PUESTOS EN LA PISTA: el que vuela; los que van a fallar en el aire, adelante (los sanos salen de cuadro por atras: no los cruzan); los
 *  sanos, en su orden; y los que se quedan, en los ultimos, con el primero en fallar al final. */
export function ordenPista(orden, ns, forma = {}) {
  const van = ns.filter(n => orden.includes(n)), aire = van.filter(n => forma[n] === 'aire'), [lider, ...resto] = orden;
  return [lider, ...aire, ...resto.filter(n => !van.includes(n)), ...van.filter(n => forma[n] !== 'aire').reverse()];
}
/** EL QUE SE VUELVE EN VUELO, a los `tau` s de la primera bocanada: { x hacia su lado, y, alabeo 0..1, fin }. Solo se aleja, nunca vuelve al medio. */
export function salidaAire(tau) {
  const A = EN_TIERRA.AIRE, t = Math.max(0, tau - A.RECTO);
  return { x: A.ABRE * t * t / 2 + 0.6 * t, y: A.SUBE * t, alabeo: Math.min(1, t / 0.7), fin: tau >= A.DURA };
}
/** Cuantos s despues del primero tose el fallado `k`, de `n`. */
export const desfaseTos = (k, n) => k * Math.min(EN_TIERRA.DESFASE, EN_TIERRA.DESFASE_MAX / Math.max(1, n - 1));
/** UN PASO DEL QUE SE QUEDA RODANDO: `u` = { v: su velocidad, atras: u que perdio contra la formacion (0..), tau: s desde que tosio }. `spd`,
 *  `acc`: velocidad y empuje de la formacion ahora. El empuje se le va de a poco y despues frena hasta parar; nunca se adelanta a su puesto. */
export function pasoSeQueda(u, dt, spd, acc) {
  const E = EN_TIERRA;
  if (u.tau === null) { u.atras += Math.max(0, spd) * dt; return u; }   // (el que fallo al prender: nunca se movio)
  u.tau += dt;
  const c = Math.min(1, u.tau / E.CEDE);
  u.v = Math.max(0, u.v + (Math.max(0, acc) * (1 - c) - E.FRENA * c) * dt);
  u.atras = Math.max(0, u.atras + Math.max(0, spd - u.v) * dt);
  return u;
}
const ahogo = (u, k) => { const g = (u * 3) % 1; return { luz: k * (1 - 0.75 * u) * (g < 0.35 ? 0.1 : 1.25 * (1 - (g - 0.35) * 0.9)), humo: g < 0.35 ? 1 : 0.5 }; };
/** El motor en la pista a los `t` s: { luz 0..1 (la tobera), humo 0..1 (cuanto larga), apagado }. `quieta`: falla al prender.
 *  `tau`: s desde que tosio rodando (null: todavia no, o esta sano). */
export function motorEnTierra(t, quieta, tau = null) {
  const E = EN_TIERRA;
  if (tau != null) return tau < E.AHOGO ? ahogo(tau / E.AHOGO, 0.8) : { apagado: true, luz: 0, humo: Math.max(0, 0.8 - (tau - E.AHOGO) * 0.2) };
  if (t < E.PRENDE) return { luz: 0, humo: 0 };
  const sube = Math.min(1, (t - E.PRENDE) / 0.45) * E.RALENTI;
  if (!quieta || t < E.TOSE) return { luz: sube, humo: 0 };
  if (t < E.APAGA) return ahogo((t - E.TOSE) / (E.APAGA - E.TOSE), E.RALENTI);
  return { apagado: true, luz: Math.max(0, 0.1 * (1 - (t - E.APAGA) / 0.4)), humo: t < E.HUMEA ? 0.45 * (1 - (t - E.APAGA) / (E.HUMEA - E.APAGA)) : 0 };
}
/** El motor del numeral `n` en la escena `z` (run.tierra de game.js). El que se vuelve en vuelo tose, y sigue con un hilo de humo. */
export function motorPista(z, n) {
  if (!z.ns.includes(n)) return motorEnTierra(z.t, false);
  const u = z.u[n], f = z.forma[n], ya = z.marcas[n] !== undefined;
  if (u && u.aire) return u.tau < EN_TIERRA.AHOGO ? { luz: Math.max(0.25, ahogo(u.tau / EN_TIERRA.AHOGO, 0.8).luz), humo: 1 } : { luz: 0.45, humo: 0.7 };
  if (u && u.tau !== null) return motorEnTierra(z.t, false, u.tau);
  if (f === 'quieta' && ya) return motorEnTierra(EN_TIERRA.TOSE + z.t - z.tos[n], true);
  return motorEnTierra(z.t, false);
}
