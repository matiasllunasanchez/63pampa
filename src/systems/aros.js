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
import { AROS, ARO_DORADO, ARO_TIPOS, ARO_TIRO } from '../data/vientos.js';
const DORADO = ARO_DORADO.tubo;
import { SPAWN_Z, ZZ_PARED_TALUD } from '../data/tuning.js';
import { RADAR_VERDE } from '../data/palette.js';
import { aroSonido, aroSonidoMult } from './audio.js';
import { hablar } from '../core/voz.js';
import { T } from '../core/i18n.js';

const aros = [];
let avisado = false;   // la radio ya explico los tres tipos en esta salida
let prox = 0, racha = 0, pasados = 0, serie = null, ptsAros = 0, multMax = 0, dorados = 0;
const rr = (a, b) => a + Math.random() * (b - a);

/** EL MULTIPLICADOR del n-esimo aro seguido (1 = el primero): 0 en los verdes, n en los dorados (el 6to = x6 — 5/12, el
 *  autor: el primer dorado es x6, el 7mo x7…). */
export const multAro = n => (n > AROS.VERDES ? n : 0);
/** Lo que paga el n-esimo aro seguido: PTS los verdes, PTS x mult los dorados. */
export const ptsAro = n => AROS.PTS * (multAro(n) || 1);

export function reset() { avisado = false; aros.length = 0; prox = AROS.PRIMERO; racha = 0; pasados = 0; serie = null; ptsAros = 0; multMax = 0; dorados = 0; }
/** ERRAR O MORIR: la racha vuelve al primer verde (game.js lo llama en cada muerte o relevo). */
export function cortar() { if (racha > 1) aroSonido(0); racha = 0; numerar(); }
/** Los aros, ANCLADOS AL MUNDO (5/12, el autor: "colisione o choque, la camara siguio con el resto del avion pero el aro se
 *  mantuvo pegado en la pantalla y se arrastro con el avion"): cada aro guarda su lugar del recorrido (`wz`) y su
 *  profundidad sale del odometro — en el arrastre del choque, en un relevo o en un salto del mundo, el aro se queda donde
 *  estaba aunque `step` no corra. */
const anclar = () => { for (const o of aros) { if (o.wz == null) o.wz = run.dist + o.z; o.z = o.wz - run.dist; } };
export const visibles = () => { anclar(); return aros; };
export const estado = () => ({ racha, pasados, vivos: aros.length, pts: ptsAros, prox: multAro(racha + 1), multMax, dorados });

/** LOS QUE VIENEN, en orden: cada aro sin pasar sabe que numero de la racha seria si se lo agarra (y si es dorado). */
function numerar() {
  let n = racha;
  for (const o of aros.filter(a => !a.paso).sort((a, b) => a.z - b.z)) { n++; o.n = n; o.mult = multAro(n); }
}

/** LA LINEA (4/12, el autor tras volarlo: "siento que los aros estan ubicados raro, como que son dificiles de pasar"). Ya no
 *  saltan de pared a pared: vienen en SERIES de AROS.SERIE aros que forman una curva suave — una onda de costado y otra de
 *  altura, como el trazado de una carrera de drones —, uno detras del otro, y entre serie y serie un respiro. Lo dificil
 *  lo pone el lugar por donde pasa la linea (un poste o una casa la corre de costado), no un salto imposible. */
function nuevaSerie(lo, hi) {
  const ampX = Math.min(rr(AROS.ONDA_X[0], AROS.ONDA_X[1]), (hi - lo) / 2);
  serie = {
    quedan: AROS.SERIE[0] + ((Math.random() * (AROS.SERIE[1] - AROS.SERIE[0] + 1)) | 0),
    cx: rr(lo + ampX, hi - ampX), ampX, ampY: rr(AROS.ONDA_Y[0], AROS.ONDA_Y[1]),
    alto: rr(AROS.ALTO[0], AROS.ALTO[1]), fase: rr(0, Math.PI * 2), paso: rr(AROS.PASO[0], AROS.PASO[1]),
  };
}

/** El proximo aro de la serie, o null si aca no puede ir (barrera, isla, callejon cerrado). */
function lugar() {
  const wz = run.dist + SPAWN_Z, R = AROS.R;
  if (barreraCerca(wz - 40, 100) || islaEn(wz, 40)) return null;
  let lo = -AROS.X, hi = AROS.X;
  const seg = carrilSeguro(run.dist, SPAWN_Z, ZZ_PARED_TALUD);
  if (seg) { lo = Math.max(lo, seg.lo + R + 1); hi = Math.min(hi, seg.hi - R - 1); }
  if (hi - lo < 1) return null;
  if (!serie || serie.quedan <= 0) nuevaSerie(lo, hi);
  const s = serie;
  s.fase += s.paso; s.quedan--;
  let x = Math.max(lo, Math.min(hi, s.cx + s.ampX * Math.sin(s.fase)));
  // un poste, una torre o una casa en la linea: el aro se corre de costado, del lado que haya lugar
  const obs = obstacles.find(o => CHOCAN.includes(o.type) && !o.done && Math.abs(o.z - SPAWN_Z) < 14
    && Math.abs(o.x - x) < hitbox(o).hw + R + 1);
  if (obs) {
    const m = hitbox(obs).hw + R + 1.5;
    const izq = obs.x - m, der = obs.x + m;
    x = (Math.abs(izq - x) < Math.abs(der - x) && izq >= lo) || der > hi ? izq : der;
    if (x < lo || x > hi) return null;
  }
  const piso = esTierraEn(x, wz) ? alturaSuelo(x, wz) : 0;
  const y = piso + Math.max(R + 0.3, s.alto + s.ampY * Math.sin(s.fase * 0.7 + 1));
  return { x, y, piso };
}

/** EL TIPO del aro nuevo (data/vientos.js ARO_TIPOS): 'ambos', 'pasa' (atravesable) o 'tiro' (disparable). */
let tipoFijo = null;
/** (sonda, game.js `__aroTipo`) todos los aros nuevos de un tipo; null vuelve al sorteo */
export const fijarTipo = t => { tipoFijo = t || null; };
function sortearTipo() {
  if (tipoFijo) return tipoFijo;
  let u = Math.random();
  for (const [t, p] of Object.entries(ARO_TIPOS)) { if (u < p) return t; u -= p; }
  return 'ambos';
}
function sembrar() {
  const c = lugar();
  if (!c) return false;
  // LOS TRES TIPOS, POR RADIO (5/12, el autor: "un chat in game, dispara los rojos, atravesa los amarillos, y listo"): con el
  // primer aro de la salida, el Condor lo dice una vez
  if (!avisado) { avisado = true; hablar('CONDOR', T('aros_tipos')); }
  aros.push({ tipo: sortearTipo(), type: 'aro', x: c.x, y: c.y, g: c.piso, z: SPAWN_Z, wz: run.dist + SPAWN_Z, r: AROS.R, paso: null, t: 0, alin: false });
  return true;
}

/** El aro se cobra (pasado o baleado): sube la racha y paga lo que dice `ptsAro`. */
function cobrar(o, PZ, tiro) {
  racha++; pasados++;
  const m = multAro(racha), pts = ptsAro(racha);
  run.score += pts; ptsAros += pts;
  o.paso = 'si'; o.mult = m; o.baleado = tiro;
  if (m) { dorados++; multMax = Math.max(multMax, m); }
  const s = proj(o.x, o.y + o.r, Math.max(PZ, o.z));
  popup(s.x, s.y, '+' + pts + (m ? '  x' + m : ''), m ? DORADO : tiro ? '#ff8a7a' : RADAR_VERDE.cerca);
  estallido(o, Math.max(PZ, o.z));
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

/** Un cuadro. `siembra`: el pasillo esta sembrando (mismo criterio que la fauna). `PZ`: la profundidad del avion
 *  (render/ctx.js: la pasa game.js, porque systems no importa render). */
export function step(dt, siembra, PZ) {
  if (siembra) {
    prox -= run.spd * dt;
    if (prox <= 0) {
      const ok = sembrar();
      prox = !ok ? 30 : serie && serie.quedan > 0 ? rr(AROS.CADA[0], AROS.CADA[1]) : rr(AROS.RESPIRO[0], AROS.RESPIRO[1]);
    }
  }
  anclar();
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
