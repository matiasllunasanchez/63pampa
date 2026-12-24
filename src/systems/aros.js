// LOS AROS DE VIENTOS DEL ATLANTICO · DESTREZA (4/12, el autor: "que el modo vientos del atlantico tenga circulos para juntar
// puntos de manera atravesable. la idea es darle un sentido tambien al modo"). En PAZ no hay: es el vuelo chill de siempre.
//
// Lista propia, como la fauna (systems/fauna.js): no entran a `obstacles` porque no se chocan — el aro se ATRAVIESA, y
// errarlo no rompe nada, solo corta la racha. game.js los suma al dibujo (`visibles`) y render/world.js los pinta
// (`dibujarAro`: el tubo con volumen, la sombra en el agua o el suelo y el estallido al pasar).
// Los numeros viven en data/vientos.js (AROS).
import { run } from '../core/run.js';
import { plane } from '../core/state.js';
import { esTierraEn, alturaSuelo, islaEn } from '../core/geografia.js';
import { barreraCerca, carrilSeguro } from '../core/zigzag.js';
import { proj, popup } from '../core/fx.js';
import { obstacles, parts, bullets } from '../core/world.js';
import { hitbox } from '../core/hitbox.js';
// lo que se planta en la tierra de VIENTOS (systems/spawn.js siembraTierra) y el aro tiene que esquivar
const CHOCAN = ['poles', 'tower', 'bldg', 'depot', 'cliff', 'tree'];
import { AROS, ARO_DORADO, ARO_TIPOS, ARO_TIRO, ARO_TELA, ARO_VARIA } from '../data/vientos.js';
const DORADO = ARO_DORADO.tubo;
import { SPAWN_Z, ZZ_PARED_TALUD, ALTO, FLY_TOP, VERT_STICK } from '../data/tuning.js';
import { RADAR_VERDE, P } from '../data/palette.js';
import { aroSonido, aroSonidoMult } from './audio.js';

const aros = [];
const jirones = [];   // (6/12, PRUEBA ARO_TELA: los pedazos de lona del aro que se rajo — `desgarrar`)
let prox = 0, racha = 0, pasados = 0, serie = null, ptsAros = 0, multMax = 0, dorados = 0, rachaMax = 0;
let ult = null;   // el ultimo aro sembrado ({ y, wz }): de ahi sale lo que el siguiente puede pedir de altura
const rr = (a, b) => a + Math.random() * (b - a);

/** EL MULTIPLICADOR del n-esimo aro seguido (1 = el primero): 0 en los verdes, n en los dorados (el 6to = x6 — 5/12, el
 *  autor: el primer dorado es x6, el 7mo x7…). */
export const multAro = n => (n > AROS.VERDES ? n : 0);
/** Lo que paga el n-esimo aro seguido: PTS los verdes, PTS x mult los dorados. */
export const ptsAro = n => AROS.PTS * (multAro(n) || 1);

export function reset() { aros.length = 0; jirones.length = 0; prox = AROS.PRIMERO; racha = 0; pasados = 0; serie = null; ult = null; ptsAros = 0; multMax = 0; dorados = 0; rachaMax = 0; }
/** ERRAR O MORIR: la racha vuelve al primer verde (game.js lo llama en cada muerte o relevo). */
export function cortar() { if (racha > 1) aroSonido(0); racha = 0; numerar(); }
/** Los aros, ANCLADOS AL MUNDO (5/12, el autor: "colisione o choque, la camara siguio con el resto del avion pero el aro se
 *  mantuvo pegado en la pantalla y se arrastro con el avion"): cada aro guarda su lugar del recorrido (`wz`) y su
 *  profundidad sale del odometro — en el arrastre del choque, en un relevo o en un salto del mundo, el aro se queda donde
 *  estaba aunque `step` no corra. */
const anclar = () => { for (const o of aros) { if (o.wz == null) o.wz = run.dist + o.z; o.z = o.wz - run.dist; } };
export const visibles = () => { anclar(); return aros; };
export const estado = () => ({ racha, pasados, vivos: aros.length, pts: ptsAros, prox: multAro(racha + 1), multMax, dorados, rachaMax, tipo: tipoFijo || 'ambos' });

/** ¿Hay un aro sin pasar entre `a` y `b` metros adelante del avion (a `PZ`)? La correntada lo mira (systems/vientoAlto.js, 23/12). */
export const aroEntre = (PZ, a, b) => aros.some(o => { const d = (o.wz == null ? o.z : o.wz - run.dist) - PZ; return !o.paso && d > a && d < b; });

/** LOS QUE VIENEN, en orden: cada aro sin pasar sabe que numero de la racha seria si se lo agarra (y si es dorado). */
function numerar() {
  let n = racha;
  for (const o of aros.filter(a => !a.paso).sort((a, b) => a.z - b.z)) { n++; o.n = n; o.mult = soloCuenta ? 0 : multAro(n); }
}

/** LA LINEA (4/12, el autor tras volarlo: "siento que los aros estan ubicados raro, como que son dificiles de pasar"). Ya no
 *  saltan de pared a pared: vienen en SERIES de AROS.SERIE aros que forman una curva suave — una onda de costado y otra de
 *  altura, como el trazado de una carrera de drones —, uno detras del otro, y entre serie y serie un respiro. Lo dificil
 *  lo pone el lugar por donde pasa la linea (un poste o una casa la corre de costado), no un salto imposible. */
function nuevaSerie(lo, hi) {
  const ampX = Math.min(rr(AROS.ONDA_X[0], AROS.ONDA_X[1]), (hi - lo) / 2);
  const nivel = ult ? sortearNivel() : AROS.PRIMERO_NIVEL, N = AROS.NIVELES[nivel];
  serie = {
    quedan: AROS.SERIE[0] + ((Math.random() * (AROS.SERIE[1] - AROS.SERIE[0] + 1)) | 0), extra: 0,
    cx: rr(lo + ampX, hi - ampX), ampX, ampY: rr(N.ONDA_Y[0], N.ONDA_Y[1]), nivel,
    alto: altoNivel(nivel), fase: rr(0, Math.PI * 2), paso: rr(AROS.PASO[0], AROS.PASO[1]),
  };
}

/** EL NIVEL de una serie nueva (data/vientos.js AROS.NIVELES): 'ras', 'loma' o 'nube'. */
function sortearNivel() {
  let u = Math.random();
  for (const [n, d] of Object.entries(AROS.NIVELES)) { if (u < d.P) return n; u -= d.P; }
  return 'ras';
}
/** La altura media de un nivel: metros sobre el agua o el suelo; la de la NUBE sale de la capa de esta corrida
 *  (ALTO.NUBES lo elige game.js por mision). */
export function altoNivel(nivel, u = Math.random()) {
  const A = AROS.NIVELES[nivel].ALTO, f = A[0] + u * (A[1] - A[0]);
  return nivel === 'nube' ? ALTO.NUBES + f * ALTO.ESPESOR : f;
}

/** LO QUE SE ALCANZA (6/12): la altura a la que se llega desde `y` en `m` metros de recorrido a `spd` m/s, subiendo
 *  (`sube`) o bajando con TREPA_K de lo que da el avion. Los topes son los de systems/flight.js (topeSube/topeBaja: 18 y
 *  20 m/s en el carril, que se sueltan hasta ALTO.VY_SUBE/VY_BAJA a lo largo de ALTO.RAMPA arriba de FLY_TOP; por el stick,
 *  VERT_STICK.TOPE y TOPE_BAJA; y en los modos SUAVE nunca mas de VY_TOPE). Puro: lo usa la prueba de unit.js. */
export function alcanzable(y, m, spd, sube) {
  // (6/12, el autor: "si voy volando hacia arriba, los aros suben mas rapido de lo que sube el avion"; medido en Node contra
  // el integrador real con un piloto que apunta a cada aro: con 0,75 erraba un tercio — llega a cada aro frenando la trepada
  // y arranca de nuevo. Bajando, ademas, el avion GANA velocidad picando (cfg.energy): recorre mas metros por segundo
  // y baja menos por metro — se cuenta con BAJA_SPD de la velocidad)
  const K = sube ? AROS.TREPA_K : AROS.BAJA_K, dt = 0.05;
  let t = Math.max(0, m) / Math.max(60, (spd || 0) * (sube ? 1 : AROS.BAJA_SPD));
  while (t > 0) {
    const h = Math.min(dt, t), k = Math.max(0, Math.min(1, (y - FLY_TOP) / ALTO.RAMPA));
    const v = sube ? (18 + (ALTO.VY_SUBE - 18) * k) * VERT_STICK.TOPE : (20 + (ALTO.VY_BAJA - 20) * k) * VERT_STICK.TOPE_BAJA;
    y += (sube ? 1 : -1) * Math.min(AROS.VY_TOPE, v) * K * h;
    t -= h;
  }
  return y;
}

/** LA PENDIENTE del aro siguiente (23/12, AROS.PEND_*): lo que la linea sube por metro para ir hacia `resto` metros mas arriba (o
 *  abajo) en pasos de `m`, viniendo con `antes`. Nunca mas que el tope, nunca un quiebre, y afloja antes de llegar para no
 *  pasarse. Puro: lo usa la prueba de tools/regresion.mjs. */
export function pendiente(resto, m, antes) {
  const C = AROS.PEND_CAMBIA, tope = resto > 0 ? AROS.PEND_SUBE : AROS.PEND_BAJA, r = Math.abs(resto) / Math.max(1, m);
  // con cambios de C por aro, desde la pendiente p se frena en p²/(2C) pasos: la mas alta que todavia llega sin pasarse
  const p = Math.sign(resto) * Math.min(tope, r, Math.sqrt(C * C / 4 + 2 * C * r) - C / 2);
  return Math.max(-AROS.PEND_BAJA, Math.min(AROS.PEND_SUBE, Math.max(antes - C, Math.min(antes + C, p))));
}

/** El proximo aro de la serie, o null si aca no puede ir (barrera, isla, callejon cerrado). */
function lugar(R = AROS.R) {
  const wz = run.dist + SPAWN_Z;
  if (barreraCerca(wz - 40, 100) || islaEn(wz, 40)) return null;
  let lo = -AROS.X, hi = AROS.X;
  const seg = carrilSeguro(run.dist, SPAWN_Z, ZZ_PARED_TALUD);
  if (seg) { lo = Math.max(lo, seg.lo + R + 1); hi = Math.min(hi, seg.hi - R - 1); }
  if (hi - lo < 1) return null;
  if (!serie || serie.quedan <= 0) nuevaSerie(lo, hi);
  const s = serie;
  s.fase += s.paso;
  let x = Math.max(lo, Math.min(hi, s.cx + s.ampX * Math.sin(s.fase)));
  // DE COSTADO TAMBIEN (6/12): del aro anterior a este, a lo sumo lo que el avion se corre en esos metros (LAT_V m/s a la
  // velocidad de ahora, con LAT_K de margen)
  let lat = Infinity;
  if (ult) {
    lat = AROS.LAT_K * AROS.LAT_V * Math.min(wz - ult.wz, AROS.VE_M) / Math.max(130, run.spd || 0);
    x = Math.max(lo, Math.min(hi, Math.max(ult.x - lat, Math.min(ult.x + lat, x))));
  }
  // un poste, una torre o una casa en la linea: el aro se corre de costado, del lado que haya lugar
  const obs = obstacles.find(o => CHOCAN.includes(o.type) && !o.done && Math.abs(o.z - SPAWN_Z) < 14
    && Math.abs(o.x - x) < hitbox(o).hw + R + 1);
  if (obs) {
    const m = hitbox(obs).hw + R + 1.5;
    const izq = obs.x - m, der = obs.x + m;
    x = (Math.abs(izq - x) < Math.abs(der - x) && izq >= lo) || der > hi ? izq : der;
    if (x < lo || x > hi) return null;
    if (ult && Math.abs(x - ult.x) > lat * 1.6) return null;   // esquivarlo pediria un volantazo: este aro no va
  }
  const piso = esTierraEn(x, wz) ? alturaSuelo(x, wz) : 0;
  const quiere = piso + Math.max(R + 0.3, s.alto + s.ampY * Math.sin(s.fase * 0.7 + 1));
  // LA ESCALERA (6/12): de un nivel a otro la linea sube o baja lo que se alcanza desde el aro anterior — nunca un salto
  let y = quiere, pend = 0;
  if (ult) {
    const m = Math.min(wz - ult.wz, AROS.VE_M), spd = Math.max(run.spd || 0, 130);
    // (23/12) ademas de alcanzable, SUAVE: la pendiente cambia de a poco. Despues de un respiro la linea arranca pareja
    const sube = alcanzable(ult.y, m, spd, true), baja = alcanzable(ult.y, m, spd, false);
    y = Math.max(baja, Math.min(sube, ult.y + pendiente(quiere - ult.y, m, wz - ult.wz > AROS.RESPIRO[0] * 0.9 ? 0 : ult.pend || 0) * m));
    // el suelo que sube mas rapido que la linea: aca no va aro, y la linea sigue subiendo hasta alcanzarlo
    if (piso + R + 0.3 > sube) { ult = { ...ult, y: sube, wz: wz - 30, pend: 0 }; return null; }
    y = Math.max(piso + R + 0.3, y);
    pend = (y - ult.y) / Math.max(1, m);
  }
  y = Math.max(piso + R + 0.3, Math.min(ALTO.TECHO - 20, y));
  // los aros de la escalera no cuentan para el largo de la serie (hasta EXTRA): la serie llega a su nivel y ahi juega
  const llego = Math.abs(y - quiere) < AROS.LLEGO;
  if (llego || s.extra >= AROS.EXTRA) s.quedan--; else s.extra++;
  return { x, y, piso, pend, escalera: !llego, lo, hi, corrido: !!obs };
}

/** CONTRARRELOJ (21/12, data/contrarreloj.js): los aros solo se CUENTAN — no pagan puntos ni hay dorados; lo que se juega es
 *  la apuesta. game.js lo prende al arrancar la apuesta y lo apaga en DESTREZA. */
let soloCuenta = 0;   // (los aros que pide la apuesta; 0 = DESTREZA, con sus puntos)
export const fijarCuenta = meta => { soloCuenta = Math.max(0, meta | 0); };
/** EL TIPO del aro nuevo (data/vientos.js ARO_TIPOS): 'ambos', 'pasa' (atravesable) o 'tiro' (disparable). */
let tipoFijo = null;
/** Todos los aros nuevos de un tipo; null vuelve al sorteo. game.js lo fija al arrancar con la eleccion de DESTREZA (SOLO
 *  ATRAVESAR = 'pasa', SOLO DISPAROS = 'tiro', AMBAS = null) y la sonda `__aroTipo` lo pisa a mano. */
export const fijarTipo = t => { tipoFijo = t || null; };
function sortearTipo() {
  if (tipoFijo) return tipoFijo;
  let u = Math.random();
  for (const [t, p] of Object.entries(ARO_TIPOS)) { if (u < p) return t; u -= p; }
  return 'ambos';
}
/** Sorteo de una tabla { nombre: chance } (o { nombre: [chance, …] }). */
function sortear(tabla, sinEste) {
  const ls = Object.entries(tabla).filter(([n]) => n !== sinEste), tot = ls.reduce((a, [, v]) => a + (Array.isArray(v) ? v[0] : v), 0);
  let u = Math.random() * tot;
  for (const [n, v] of ls) { const p = Array.isArray(v) ? v[0] : v; if (u < p) return n; u -= p; }
  return ls[0][0];
}
/** EL RECORRIDO de un aro que se mueve (ARO_VARIA): lo que se aparta de su lugar a los `t` segundos. */
function desvio(m, t) {
  const a = m.w * t + m.fase;
  if (m.forma === 'vert') return [0, m.amp * Math.sin(a)];
  if (m.forma === 'horiz') return [m.amp * Math.sin(a), 0];
  if (m.forma === 'circulo') return [m.amp * Math.cos(a), m.amp * Math.sin(a)];
  return [m.amp * Math.sin(a), m.amp * 0.5 * Math.sin(2 * a)];   // la ESE: un 8 acostado
}
function sembrar() {
  const V = ARO_VARIA, tipo = sortearTipo(), quieto = pasados + aros.length < V.NO_PRIMEROS;
  const tam = quieto ? 'normal' : sortear(V.TAM, tipo === 'tiro' ? null : 'chico'), R = AROS.R * V.TAM[tam][1];
  const c = lugar(R);
  if (!c) return false;
  const wz = run.dist + SPAWN_Z;
  // QUE SE MUEVA: no si lo corrio un poste (se le iria encima) ni en la escalera entre niveles
  let mov = null;
  if (!quieto && !c.corrido && !c.escalera && Math.random() < V.MUEVE) {
    const forma = Math.abs(c.pend) > AROS.MUEVE_PEND || (ult && ult.sube) ? 'horiz' : sortear(V.FORMAS), amp = rr(V.AMP[0], V.AMP[1]);
    // la ESE va mas rapido por el camino que su seno de costado: se la frena para que el tope siga siendo VEL
    const w = V.VEL / amp / (forma === 'ese' ? Math.SQRT2 : 1);
    mov = { forma, amp, w, fase: rr(0, Math.PI * 2), x0: c.x, y0: c.y, lo: c.lo, hi: c.hi, piso: c.piso, t: 0 };
  }
  const o = { tipo, tam, type: 'aro', x: c.x, y: c.y, g: c.piso, z: SPAWN_Z, wz, r: R, paso: null, t: 0, alin: false, mov,
    sombra: c.y - c.piso < AROS.SOMBRA_ALTO };   // (6/12: alto, sin sombra; el hilo al piso va igual — render/world.js)
  if (mov) mover(o, 0);
  aros.push(o);
  ult = { x: c.x, y: c.y, wz, pend: c.pend, escalera: c.escalera, sube: !!mov && mov.forma !== 'horiz' };
  return true;
}
/** Corre un aro que se mueve: su recorrido, sin salirse del pasillo ni meterse en el piso. */
function mover(o, dt) {
  const m = o.mov; m.t += dt;
  const [dx, dy] = desvio(m, m.t);
  o.x = Math.max(m.lo, Math.min(m.hi, m.x0 + dx));
  o.y = Math.max(m.piso + o.r + 0.3, Math.min(ALTO.TECHO - 20, m.y0 + dy));
}

/** El aro se cobra (pasado o baleado): sube la racha y paga lo que dice `ptsAro`. */
function cobrar(o, PZ, tiro) {
  racha++; pasados++; rachaMax = Math.max(rachaMax, racha);
  const m = soloCuenta ? 0 : multAro(racha), pts = soloCuenta ? 0 : ptsAro(racha);
  run.score += pts; ptsAros += pts;
  o.paso = 'si'; o.mult = m; o.baleado = tiro;
  if (m) { dorados++; multMax = Math.max(multMax, m); }
  const s = proj(o.x, o.y + o.r, Math.max(PZ, o.z));
  popup(s.x, s.y, soloCuenta ? pasados + '/' + soloCuenta : '+' + pts + (m ? '  x' + m : ''), m ? DORADO : tiro ? '#ff8a7a' : P.accent);   // (CONTRARRELOJ: el numero del aro)   // (17/12: los puntos, amarillo como los PTS)
  if (ARO_TELA.ON && !tiro) desgarrar(o); else estallido(o, Math.max(PZ, o.z));
  if (m) aroSonidoMult(m); else aroSonido(racha);
  numerar();
}

/** EL ESTALLIDO al pasar (4/12, "el efecto cuando paso por ellos no esta bueno"): chispas verdes que salen del aro para
 *  afuera, hacia los bordes de la pantalla — se lo atraviesa y se abre alrededor tuyo. */
function estallido(o, PZ) {
  const c = proj(o.x, o.y, PZ), r = o.r * c.k;
  // (los colores del tipo: rojo si se lo bajo a balazos o es de tiro, amarillo si se lo atraveso)
  const cols = o.baleado || o.tipo === 'tiro' ? ['#ea3a2e', '#ffa08f', '#ff6a3a', '#fff0e8'] : [DORADO, '#ffe9a8', '#ffb43a', '#fff6d8'];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.2, v = 140 + Math.random() * 160;
    parts.push({ x: c.x + Math.cos(a) * r * 0.9, y: c.y + Math.sin(a) * r * 0.9, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 0.35 + Math.random() * 0.3, c: cols[i % cols.length], r: 1 + Math.random() * 1.2 });
  }
}

/** LA LONA ESTALLA (6/12, PRUEBA — data/vientos.js ARO_TELA; el autor: "Es una pizza lo que estoy destrozando, mejora la
 *  calidad" / "quiza que se convierta en particulas que se explotan"): el velo atravesado revienta en RECORTES chicos de lona
 *  (poligonos irregulares de 3 o 4 puntas que giran y flamean), HILACHAS sueltas y el aro partido en ARCOS. Todo en el plano
 *  del aro al nacer, con z de camara como los aros: el avion se los lleva un instante y el aire los frena. Un objeto por aro
 *  (`jiron`) con sus listas: game.js lo ordena con los obstaculos y render/world.js `dibujarJiron` lo dibuja entero. */
export function desgarrar(o) {
  o.tela = true;
  const T = ARO_TELA, R = o.r, spd = run.spd || 0;
  const lado = (x) => o.tipo === 'ambos' ? (x < 0 ? 'pasa' : 'tiro') : (o.tipo || 'pasa');
  const nace = (rr0, rr1, sale0, sale1) => {
    const a = Math.random() * Math.PI * 2, r = R * Math.sqrt(rr0 + Math.random() * (rr1 - rr0));
    const lx = Math.cos(a) * r, ly = Math.sin(a) * r, v = rr(sale0, sale1) * (0.4 + 0.6 * r / R);
    return { lx, x: o.x + lx, y: o.y + ly, z: o.z + (Math.random() - 0.5) * 0.6, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 1,
      vf: spd * T.CARGA * (0.96 + Math.random() * 0.08), arr: rr(T.ARRASTRE[0], T.ARRASTRE[1]) };
  };
  const recortes = [], hilos = [], arcos = [];
  const n = T.RECORTES[0] + ((Math.random() * (T.RECORTES[1] - T.RECORTES[0] + 1)) | 0);
  for (let i = 0; i < n; i++) {
    const p = nace(0, 1, T.SALE[0], T.SALE[1]), t = rr(T.TAM[0], T.TAM[1]), m = Math.random() < 0.6 ? 4 : 3, f = [];
    for (let k = 0; k < m; k++) { const a = (k / m) * Math.PI * 2 + (Math.random() - 0.5) * 1.1; f.push([Math.cos(a) * t * rr(0.45, 1), Math.sin(a) * t * rr(0.45, 1)]); }
    recortes.push({ ...p, f, giro: Math.random() * 6.3, vgiro: rr(-9, 9), flap: Math.random() * 6.3, frec: rr(8, 22), luz: rr(0.75, 1.15), tipo: lado(p.lx) });
  }
  for (let i = 0; i < T.HILOS; i++) {
    const p = nace(0.1, 1, T.SALE[0] * 1.2, T.SALE[1] * 1.4);
    hilos.push({ ...p, largo: rr(0.4, 1.1), ang: Math.random() * 6.3, vang: rr(-6, 6), tipo: lado(p.lx) });
  }
  // EL ARO SE PARTE: ARCOS de distinto largo, cada uno con su pedazo de canto, que se abren hacia afuera girando
  const k = T.ARCOS[0] + ((Math.random() * (T.ARCOS[1] - T.ARCOS[0] + 1)) | 0), a0 = Math.random() * Math.PI * 2;
  let ac = a0;
  for (let i = 0; i < k; i++) {
    const largo = (Math.PI * 2 / k) * rr(0.6, 1.1), am = ac + largo / 2, v = rr(T.SALE[0], T.SALE[1]) * 0.7;
    arcos.push({ x: o.x + Math.cos(am) * R, y: o.y + Math.sin(am) * R, z: o.z, am, largo: largo * 0.92, R,
      vx: Math.cos(am) * v, vy: Math.sin(am) * v + 1, vf: spd * T.CARGA, arr: T.ARRASTRE[0], giro: 0, vgiro: rr(-2.5, 2.5),
      tipo: lado(Math.cos(am)) });
    ac += (Math.PI * 2) / k;
  }
  jirones.push({ type: 'jiron', dorado: !!o.mult, x: o.x, y: o.y, z: o.z, h: 2 * R, w: 4 * R, t: 0, recortes, hilos, arcos });
}
function pasoJirones(dt, spd = run.spd || 0) {
  const T = ARO_TELA, roce = Math.exp(-T.ROCE * dt);
  const mover = p => {
    p.vf *= Math.exp(-p.arr * dt);
    p.z -= Math.max(0, spd - p.vf) * dt;      // lo que el aire le saca de la velocidad del avion: se queda atras
    p.vx *= roce; p.vy = p.vy * roce - T.G * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
  };
  for (const j of jirones) {
    j.t += dt;
    let zs = 0, n = 0, zmax = 0;
    for (const p of j.recortes) { mover(p); p.giro += p.vgiro * dt; zs += p.z; n++; zmax = Math.max(zmax, p.z); }
    for (const p of j.hilos) { mover(p); p.ang += p.vang * dt; }
    for (const p of j.arcos) { mover(p); p.giro += p.vgiro * dt; zs += p.z; n++; zmax = Math.max(zmax, p.z); }
    j.z = n ? Math.max(3.5, zs / n) : 0;   // (para ordenarlo con los obstaculos; game.js dibuja de z > 3)
    j.zmax = zmax;
  }
  for (let i = jirones.length - 1; i >= 0; i--) if (jirones[i].t > T.VIDA || jirones[i].zmax < 1) jirones.splice(i, 1);
}
/** Los pedazos de lona vivos (game.js los dibuja con los obstaculos, ordenados por z). */
export const jironesVivos = () => jirones;
/** Los pedazos fuera del vuelo (6/12, el autor: "Cuando me muero, si exploté un aro, el resto de partículas del aro
 *  queda FIJA EN EL AIRE"): en la muerte y en el relevo `step` no corre; game.js los sigue moviendo con lo que avanza
 *  el mundo ahi (`spd` = avance/dt; 0 = el mundo quieto, igual caen y se apagan). */
export function stepJirones(dt, spd) { if (jirones.length) pasoJirones(dt, spd); }

/** Un cuadro. `siembra`: el pasillo esta sembrando (mismo criterio que la fauna). `PZ`: la profundidad del avion
 *  (render/ctx.js: la pasa game.js, porque systems no importa render). */
export function step(dt, siembra, PZ) {
  if (jirones.length) pasoJirones(dt);
  if (siembra) {
    prox -= run.spd * dt;
    if (prox <= 0) {
      const ok = sembrar();
      prox = !ok ? 30 : serie && serie.quedan > 0 ? (ult && ult.escalera ? rr(AROS.CADA_ESCALERA[0], AROS.CADA_ESCALERA[1]) : rr(AROS.CADA[0], AROS.CADA[1]))
        : rr(AROS.RESPIRO[0], AROS.RESPIRO[1]);
    }
  }
  anclar();
  for (const o of aros) if (o.mov && !o.paso) mover(o, dt);
  // EL TIRO (5/12): una bala propia que cruza el plano de un aro DISPARABLE (o AMBOS) adentro del circulo lo cobra, todavia
  // adelante del avion. La bala se gasta ahi.
  for (const o of aros) {
    if (o.paso || o.tipo === 'pasa' || o.z <= PZ || o.z > PZ + ARO_TIRO.TIRO_Z) continue;
    for (const b of bullets) {
      if (b.z > 900 || Math.abs(b.z - o.z) > 6) continue;
      if (Math.hypot(b.x - o.x, b.y - o.y) < o.r) { b.z = 999; cobrar(o, PZ, true); break; }
    }
  }
  for (const o of aros) {
    if (o.paso) { o.t += dt; continue; }
    const d = Math.hypot(plane.x - o.x, plane.y - o.y);
    // ¿VENGO BIEN? (4/12, "cuando esta cerca no se si estoy llegando sobre el o no"): el aro lo dice al acercarse
    o.alin = o.tipo !== 'tiro' && d < o.r * 0.85;
    if (o.z > PZ) continue;
    // EL CRUCE: a la profundidad del avion, el centro del avion adentro del circulo — salvo el DISPARABLE, que atravesado
    // (o dejado pasar sin tirarle) cuenta como errado
    if (d < o.r && o.tipo !== 'tiro') cobrar(o, PZ, false);
    else {
      if (racha > 1) aroSonido(0);
      racha = 0; o.paso = 'no';
    }
    numerar();
  }
  for (let i = aros.length - 1; i >= 0; i--) if (aros[i].z < -6) aros.splice(i, 1);
  numerar();
}
