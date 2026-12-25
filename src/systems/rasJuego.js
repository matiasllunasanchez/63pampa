// EL RASANTE COMO MINIJUEGO: quien lo mueve (25/12, EN PRUEBA; la regla, en core/ras_letras.js; las perillas, RAS_JUEGO en data/tuning.js).
// Dos cosas: el estado de la aguja (`run.rj`) y EL PILOTO, que durante el poder vuela solo — esquiva de costado, salta las olas y, cuantas menos letras
// quedan, mas abajo y mas nervioso vuela. Con cada acierto y en los esquives hace una PIRUETA. Devuelve señales: el sonido y los carteles los pone el vuelo (systems/flight.js).
import { run } from '../core/run.js';
import { plane, cfg } from '../core/state.js';
import { inp } from '../core/input.js';
import { obstacles } from '../core/world.js';
import { hitbox } from '../core/hitbox.js';
import { olaBump, seaH as seaBase, climaDe } from '../core/sea.js';
import { esTierraEn, alturaSuelo } from '../core/geografia.js';
import * as letras from '../core/ras_letras.js';
import { MAST_CASCO } from './rasCorrida.js';
import { RAS_JUEGO as J, OLA_CRESTA, OLA_SPD, FLY_X } from '../data/tuning.js';

let prevRas = false, prevN = 0, prevX = 0, saltaba = false;
export function entrar(juntado) {
  run.rj = letras.crea(juntado, Math.random(), run.aguAncho || 1);
  prevRas = !!inp.ras; prevN = inp.rasN | 0; prevX = plane.x; saltaba = false;
  pir = null; cola = null; espera = 0; vez = 0;
}
// ---------- LAS PIRUETAS (RAS_JUEGO.PIR) ----------
// Solo del dibujo (`run.mvGiro`, como el tonel) y un poco de altura: no pasan por systems/moves.js, que cobra combustible, marea y las cuenta como del jugador.
let pir = null, cola = null, espera = 0, vez = 0, ult = -9;
const suave = p => p * p * (3 - 2 * p), TAU = Math.PI * 2;
const AL_ACERTAR = ['tonel', 'cuchillo', 'invertido'], AL_CENTRO = ['barril', 'doble'];
/** El giro (vueltas) de la pirueta `id` en la fraccion `p`: termina siempre derecho. */
export function giroPir(id, p) {
  if (id === 'cuchillo') return 0.25 * suave(Math.min(1, Math.min(p, 1 - p) / 0.3));                     // de canto, sostiene y vuelve
  if (id === 'invertido') return p < 0.3 ? 0.5 * suave(p / 0.3) : p < 0.7 ? 0.5 : 0.5 + 0.5 * suave((p - 0.7) / 0.3);   // panza arriba un rato
  return J.PIR[id].v * (id === 'barril' ? p : suave(p));
}
/** Pide la pirueta de este acierto (`sig`); si hay una en el aire, sale despues. */
export function festeja(sig) {
  const id = sig === 'congela' ? 'triple' : sig === 'centro' ? AL_CENTRO[vez++ % AL_CENTRO.length] : AL_ACERTAR[vez++ % AL_ACERTAR.length];
  if (pir) cola = id; else arranca(id);
}
let nueva = false;
function arranca(id, dir) { pir = { id, t: 0, dir: dir || Math.sign(Math.round(plane.vx / 4)) || (vez % 2 ? 1 : -1) }; nueva = true; }
/** Erro: la que estaba pedida ya no sale (la que esta en el aire termina, para quedar derecho). */
export const suelta = () => { cola = null; };
export const anchoZona = () => letras.zona(run.rj.ac, run.aguAncho || 1);
/** ¿Arranco una recien? (y lo consume: el sonido lo pone el vuelo) */
export const tomarPirueta = () => { const n = nueva; nueva = false; return n; };
export const enPirueta = () => (pir ? pir.id : null);
/** Un cuadro del giro. Sigue despues del poder hasta quedar derecho. Devuelve los metros de mas que pide la figura. */
export function gira(dt) {
  if (pir && (run.mv || run.t < ult || run.t - ult > 0.3)) { pir = cola = null; if (!run.mv) run.mvGiro = 0; }   // (una pirueta tuya, otro avion u otra corrida)
  ult = run.t; espera = Math.max(0, espera - dt);
  if (!pir) return 0;
  const M = J.PIR[pir.id], p = (pir.t += dt) / M.s;
  if (p >= 1) { pir = null; run.mvGiro = 0; espera = J.PIR_ESPERA; if (cola && run.rj) arranca(cola); cola = null; return 0; }
  run.mvGiro = pir.dir * giroPir(pir.id, p) * TAU;
  return M.alto * (1 - Math.cos(p * TAU)) / 2;
}

/** Vuelve de una carta o de la pausa: el boton que la cerro no es un toque, y un respiro (`s`) para retomar la aguja. */
export function vuelve(s) { prevRas = !!inp.ras; prevN = inp.rasN | 0; if (run.rj && !(run.rj.roto >= 0)) run.rj.gracia = Math.max(run.rj.gracia, s); }
/** El reloj de la corrida volvio a cero (otro buque): la pirueta en curso sigue donde estaba. */
export const relojNuevo = () => { ult = run.t; };

export const borde = () => (run.rj ? letras.borde(run.rj) : 0);

/** Un cuadro de la aguja. */
export function tick(dt) {
  const toque = !!inp.ras && !prevRas || (inp.rasN | 0) > prevN; prevRas = !!inp.ras; prevN = inp.rasN | 0;
  return letras.paso(run.rj, dt, toque, Math.random(), run.aguAncho || 1);
}

/** Lo que hay que esquivar de costado, con cuanto tarda en llegar y su medio ancho (el avion incluido). */
function estorbos(PZ) {
  const out = [];
  for (const o of obstacles) {
    const dz = o.z - PZ; if (o.type === 'ola' || o.dead || o.hit || o.done || dz < -4 || dz > run.spd * J.MIRA_S) continue;
    const hb = hitbox(o); if (plane.y > hb.oy + hb.hh + 3 && o.type !== 'mast') continue;   // (lo pasa por arriba)
    if (hb.oy - hb.hh > 9) continue;                                                       // (lo pasa por abajo)
    out.push({ x: o.x, t: Math.max(0, dz) / Math.max(30, run.spd), l: (o.type === 'mast' ? MAST_CASCO : hb.hw + 2.1) + J.MARGEN });
  }
  return out;
}
/** Lo que se puede bajar a tiros adelante: el avion se le pone en linea (el cañon tira solo). */
function presa(PZ) {
  let m = null; for (const o of obstacles) if (o.hp > 0 && !o.dead && !o.done && !o.rasCorrida && o.type !== 'mast' && o.type !== 'ola' && o.z > PZ + 35 && o.z < PZ + 150 && (!m || o.z < m.z)) m = o;
  return m;
}
/** A que costado ir: el lugar mas barato al que se llega sin cruzar nada. El jugador lo empuja; si ahi hay algo, gana el esquive. */
function destino(PZ) {
  const E = estorbos(PZ), empuje = inp.stickX || (inp.r - inp.l), blanco = empuje ? null : presa(PZ), quiere = blanco ? blanco.x : plane.x + empuje * J.EMPUJE; let mejor = plane.x, cMin = Infinity;
  for (let x = -FLY_X + 4; x <= FLY_X - 4; x += 1) {
    let c = Math.abs(x - quiere) * (empuje ? 0.06 : blanco ? J.APUNTA : 0.02) + Math.abs(x - prevX) * 0.03;
    for (const e of E) {
      const alcanza = J.LAT_V * Math.max(0, e.t - 0.12), en = plane.x + Math.max(-alcanza, Math.min(alcanza, x - plane.x)), d = Math.abs(en - e.x);
      if (d < e.l) c += (4 + 6 * (1 - d / e.l)) / (0.25 + e.t);
    }
    if (c < cMin) { cMin = c; mejor = x; }
  }
  return prevX = mejor;
}
/** La altura que pide lo que viene: el suelo de adelante, y la OLA con su espuma si le toca pasarla por arriba. */
function piso(PZ, x) {
  let suelo = 0, ola = 0;
  for (const t of [0, 0.2, 0.4, 0.7]) { const z = run.dist + PZ + run.spd * t; if (esTierraEn(plane.x, z)) suelo = Math.max(suelo, alturaSuelo(plane.x, z)); }
  for (const o of obstacles) {
    // (la GIGANTE, de 45 m desde el 25/12: no suma OLA_SPD, se la mira de mas lejos y ya con su altura entera, que trepar lleva su tiempo)
    const gig = o.kind === 'gigante', v = run.spd + (gig ? 0 : OLA_SPD);
    if (o.type !== 'ola' || o.done || o.z < PZ - 10 || o.z > PZ + v * (gig ? 5 : 1.9)) continue;
    const t = Math.max(0, o.z - PZ) / v, en = plane.x + Math.max(-J.LAT_V * t, Math.min(J.LAT_V * t, x - plane.x)), h = gig ? o.hMax || o.h : olaBump(o, en - o.x, 0);
    if (h <= 0.4) continue;
    // (cuanto mas alta, antes empieza a subir)
    const pide = seaBase(en, run.dist + PZ, run.t, climaDe(cfg)) + h + (OLA_CRESTA.GROSOR + OLA_CRESTA.GROSOR_H * o.h) * 1.35 + J.SALTO_AIRE;
    if (t < J.SALTO_S + Math.max(0, pide - plane.y) / 14) ola = Math.max(ola, pide);
  }
  return { suelo, ola };
}

/** EL PILOTO: escribe la velocidad del avion. Va despues del control del jugador y lo reemplaza. */
export function vuela(dt, PZ) {
  const j = run.rj, x = destino(PZ), p = piso(PZ, x), b = letras.borde(j);
  const vx = Math.max(-J.LAT_V, Math.min(J.LAT_V, (x - plane.x) * J.LAT_K)), dv = J.LAT_A * dt;
  if (!run.mv) plane.vx += Math.max(-dv, Math.min(dv, vx - plane.vx));
  run.miraX = plane.x; run.miraFX = 0;                        // (con LA MIRA MANDA, al volver el mando no pega un salto)
  const tiembla = b * J.TIEMBLA * (Math.sin(run.t * 13) + 0.6 * Math.sin(run.t * 7.3));
  // UN ESQUIVE GRANDE: de tonel o de canto, para donde va
  if (!pir && espera <= 0 && Math.abs(x - plane.x) > J.ESQUIVA) arranca(Math.abs(x - plane.x) > J.ESQUIVA * 2 ? 'tonel' : 'cuchillo', Math.sign(x - plane.x));
  const y = Math.max(p.suelo + letras.altura(j) + tiembla + gira(dt), p.ola), vy = Math.max(-14, Math.min(20, (y - plane.y) * J.VERT_K));
  plane.vy += (vy - plane.vy) * Math.min(1, dt * J.VERT_K * 2.4);
  // SALTA UNA OLA: la aguja cambia de sentido (una vez por ola)
  const salta = p.ola > p.suelo + letras.altura(j) + 0.8; if (salta && !saltaba) letras.daVuelta(j); saltaba = salta;
}
// SONDA (la prueba y las capturas): el estado vivo de la aguja
if (typeof window !== 'undefined') window.__rj = () => run.rj;
