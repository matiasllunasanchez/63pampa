// AVERIAS DEL AVION: el UNICO dueño de `run.integ` y de su ESCUDO (`run.escudo`, `run.escudoT`).
//
// La matematica (escalones, daño por causa, que mata siempre) vive en core/damage.js, pura y
// testeada por tools/unit.js. Aca queda el estado y lo que se ve y se oye — igual que aero.js
// contra systems/arena.js.
//
// COMO SE USA. En vez de devolver la muerte derecho, el que golpea PREGUNTA:
//
//     if (dmg.takeHit('death_aa')) death = { death: 'death_aa' };
//
// Si devuelve false el avion sigue volando, mas averiado. Los sistemas no saben en que modo esta
// el juego ni cuanto aguanta: eso lo decide este modulo con cfg.dmgMode.
import { run } from '../core/run.js';
import { cartel } from '../core/cartel.js';
import { cfg, stats, plane } from '../core/state.js';
import { parts } from '../core/world.js';
import { popup, proj, danoAlReloj, golpeTexto } from '../core/fx.js';
import { nuevoHumo, apagarHumo, humoFocos } from '../core/humo.js';
import { PZ } from '../render/ctx.js';
import { T } from '../core/i18n.js';
import { P } from '../data/palette.js';
import { W } from '../render/ctx.js';
import { boom, beep, sfxOne } from './audio.js';
import { applyHit, effects, tierOf, isFatal, absorber, dmgRoce, recargar, ESCUDO, DMG, agonia } from '../core/damage.js';
import { tickDesgaste } from '../core/desgaste.js';
import { esDisparo, chanceEsquive } from '../core/esquive.js';
import { ESQUIVE } from '../data/perfiles.js';
import { FREE_ROLL_V } from '../core/horizon.js';
import * as rasante from './rasante.js';
import { vibraBala, vibraDano } from '../core/vibra.js';   // (26/11: el mando)

/** Avion nuevo: chapa sana y escudo lleno. La llama el arranque de corrida Y el relevo del
 *  escuadron — cada avion del escuadron entra entero, que es lo que hace que el escuadron siga
 *  siendo vidas. */
export function resetDamage() { run.integ = 100; run.escudo = 1; run.escudoT = 0; run.adenGolpes = []; }

/** EL ESCUDO SE LLENA SOLO si pasa `ESCUDO.demora` sin daño. Lo llama el orquestador cada cuadro,
 *  en todos los estados: el escudo no es del pasillo ni de un climax, es del avion. */
export function tickEscudo(dt) {
  const r = recargar(run.escudo, run.escudoT, dt * (run.escudoK || 1));   // (CHAPA REFORZADA del banco suelto: se llena antes)
  run.escudo = r.escudo; run.escudoT = r.quieto;
}

/** Los multiplicadores del escalon actual. Lo consultan el vuelo del pasillo y el del arena. */
export const fx = () => effects(run.integ, cfg.dmgMode);

/** El escalon actual (para el HUD). */
export const tier = () => tierOf(run.integ);

/** ¿Hay que dibujar la integridad? En 'squad' no existe: la barra de vida es el escuadron. */
export const shown = () => cfg.dmgMode !== 'squad';
/** ¿Tiene SALUD el avion (la aguja blanca)? Desde el 13/12, en todos los modos: en ESCUADRON la comen los golpes livianos */
export const conSalud = () => true;


/** EL HUMO DEL AVION ROTO (pedido del autor 1/10): por debajo de AVERIA_HUMO el avion larga
 *  bocanadas — grises al principio, negras y mas seguidas cuanto mas cerca del cero. Salen y se
 *  quedan atras: el mundo (y la camara) se las lleva hacia abajo y hacia vos.
 *
 *  DE VARIOS LUGARES (2/10, el autor: "desde las turbinas quiza, y variar cantidad y lugares"): la
 *  tobera, las dos tomas de aire y las dos alas (AVERIA_FOCO). Cada avion sortea el ORDEN de sus
 *  focos al romperse y los prende de a uno segun empeora; el avion siguiente del escuadron sortea el
 *  suyo. Los puntos salen de las puntas de ala que el dibujo publica cada cuadro (run.alaLx…), asi
 *  que el humo gira con el alabeo y sale del ala que se ve, no de un lugar fijo de la pantalla. */
const humo = nuevoHumo();
export function humoAveria(dt) {
  const a = run.integ > 0 && agonia(run.integ, cfg.dmgMode);
  if (!a) { apagarHumo(humo); return; }   // sano (o avion nuevo): el proximo que se rompa sortea de nuevo
  const s = proj(plane.x, plane.y, PZ);
  // EL MARCO DEL AVION EN PANTALLA: centro y semi-ala desde las puntas publicadas; si el dibujo no
  // las publico hace poco (otro estado), una semi-ala horizontal del tamaño de siempre
  const fresco = run.t - run.alaT < 0.25;
  humoFocos(humo, dt, a, {
    cx: fresco ? (run.alaLx + run.alaRx) / 2 : s.x, cy: fresco ? (run.alaLy + run.alaRy) / 2 : s.y,
    ux: fresco ? (run.alaRx - run.alaLx) / 2 : s.k * 1.6, uy: fresco ? (run.alaRy - run.alaLy) / 2 : 0, k: s.k,
  }, { vx: 0, vy: 9 });
}

/** La pirueta que cuenta para el esquive: la del pasillo (`run.mv`) o la de las islas (`run.mvEsq`, fresca). */
const piruetaEsq = () => run.mv || (run.t - (run.mvEsqT ?? -9) < 0.25 ? run.mvEsq : null);
/** La chance de esquivar AHORA (la base y la clase del avion las pone el arranque: run.esquiveBase / run.esquiveClase). */
// (30/11) ROLAR ESQUIVA: lo rapido que gira el giro libre [Q]/[E], sobre la velocidad del tonel (data/perfiles.js ESQUIVE.ROLIDO)
// (18/12) …y solo el GOLPE de rolido: sostenido, se apaga (data/perfiles.js ESQUIVE.ROLIDO_FRESCO)
const rolFresco = () => { const F = ESQUIVE.ROLIDO_FRESCO, t = run.rolSostT || 0; return Math.max(0, Math.min(1, 1 - (t - F.PLENO) / (F.APAGA - F.PLENO))); };
const rolando = () => Math.min(1, Math.abs(run.freeRollV || 0) / FREE_ROLL_V) * rolFresco();
export const esquiveAhora = () => chanceEsquive(run.esquiveBase ?? 0.08, run.esquiveClase || 'agil', piruetaEsq(), rolando(), run.velU ?? null);   // (12/12: con la velocidad)

/**
 * Un impacto. Devuelve TRUE si el avion cae (el que llama arma su `{ death }` como siempre).
 * Devuelve FALSE si lo aguanto: acá se avisa, se sacude y se sigue volando.
 */
/** LA CAUSA DEL GOLPE, en corto (la que antes salia de atras de la caja de SALUD; 15/12 viaja con el "-N"). */
export function causaGolpe(c) {
  const k = 'golpe_' + String(c || '').replace(/^death_/, ''), t = T(k);
  return t && t !== k ? t : T('golpe_generico');
}
/** EL ESCALON DE DAÑO ("te quedaste sin turbo"): noticia del golpe — junto al avion, un poco mas abajo que el "-N" (15/12). */
function escalonTexto(id) { const s = proj(plane.x, plane.y, PZ); golpeTexto(s.x, s.y + 16, T('dmg_' + id), P.warn); }

export function takeHit(cause) {
  // EL ESQUIVE (data/perfiles.js ESQUIVE): un disparo que te alcanzo puede pasar de largo — la base del avion, y
  // mucho mas en plena pirueta. No se cobra, no sacude; sale el cartelito y cuenta como esquivado.
  // (25/11) CON EL PODER RASANTE —la ULTI, RAS_ASIST en data/tuning.js— nada te toca: ni un rasguño
  if (!rasante.libre() && rasante.active()) return false;
  // (5/12) EL EXOCET PILOTABLE no tiene chapa: el golpe pasa derecho y game.js (`exoAguanta`) le cuenta los disparos
  if (run.exoPil) return true;
  if (esDisparo(cause) && Math.random() < esquiveAhora()) {
    stats.dodges = (stats.dodges || 0) + 1; run.esquivoT = run.t;
    { const s = proj(plane.x, plane.y, PZ); golpeTexto(s.x, s.y - 14, T('esquivo'), P.accent, true); }   // (15/12: junto al avion)
    beep(1250, 0.07, 'triangle', 0.035, 1900);
    return false;
  }
  // (RAS_LIBRE, 15/12) el golpe que te alcanzo —y no esquivaste— CORTA el rasante en vez de pegarte; en la gracia, nada
  if (rasante.libre() && rasante.aguanta(run.t, 'disparo')) return false;
  const before = run.integ;
  // LA CAUSA, para el cartel que sale de atras de la caja de SALUD (render/hud.js drawAvisosCaja, 19/11)
  run.golpeCausa = cause; run.golpeN = (run.golpeN | 0) + 1;
  let r;
  // CHOCAR, o cualquier cosa en ESCUADRON: como siempre, abajo — salvo los golpes livianos, que le comen la salud
  // (SQUAD_GOLPE). Lo demas, en los modos con chapa, pasa por el ESCUDO.
  // (13/12: el ESCUADRON tiene salud — core/damage.js SQUAD_GOLPE —; la rafaga y la popa se la comen y larga su "-N")
  if (isFatal(cause) || !shown()) { r = applyHit(run.integ, cause, cfg.dmgMode); r.pego = r.down ? 0 : r.dmg; }
  else {
    const a = absorber(run.escudo, run.integ, DMG[cause]);
    run.escudo = a.escudo; run.escudoT = ESCUDO.demora;
    r = { integ: a.integ, down: a.down, dmg: Math.round(a.aChapa), pego: DMG[cause] };
  }
  // EL "-N" QUE VUELA AL RELOJ DE SALUD (12/12): lo que pego entero (lo que paro el escudo y lo que paso a la chapa), aunque
  // el escudo lo haya parado todo — la aguja amarilla tambien es vida
  if (!r.down && r.pego > 0) { const s = proj(plane.x, plane.y, PZ); danoAlReloj(s.x, s.y, r.pego, causaGolpe(cause)); }   // (15/12: con la causa)
  run.integ = r.integ;
  // EL MANDO (26/11): la bala que pega en la chapa es un tac seco; lo demas, un golpe grave segun cuanto saco
  if (!r.down) { if (esDisparo(cause) && (r.dmg || 0) < 15) vibraBala(); else vibraDano(Math.min(1, (r.dmg || 0) / 40)); }
  if (r.down) return true;
  run.shake = Math.min(7, run.shake + 2.4);
  run.hurtT = 0.6;                       // fogonazo rojo en el HUD (lo lee el render)
  if (!sfxOne('exSmall')) boom(0.14);
  beep(150, 0.18, 'sawtooth', 0.05, 60);
  // LO PARO ENTERO EL ESCUDO: se sacude y suena —te pegaron—, pero no deja cicatriz ni numero. La
  // aguja amarilla ya cuenta cuanto costo.
  if (r.dmg <= 0) return false;
  // AGUANTO. El aviso no es decorativo: sin el, perder un tercio del avion es invisible y el
  // jugador no entiende por que de golpe no tiene turbo.
  stats.dmg = (stats.dmg || 0) + r.dmg;
  // Y QUEDA LA CICATRIZ (G-04). Va aca y no en el `down`: el avion que cae no vuelve a volar, asi
  // que su daño no se acumula en ninguna parte. Lo que marca la celula es lo que AGUANTO.
  tickDesgaste(1);
  const t = tierOf(run.integ), t0 = tierOf(before);
  // el popup grande sale SOLO al bajar de escalon: un numero cada vez que te rozan es ruido,
  // pero "te quedaste sin turbo" es una noticia y tiene que leerse
  // (12/12: el "-N%" del medio de la pantalla lo reemplaza el que vuela al reloj, arriba)
  if (t.id !== t0.id && shown()) escalonTexto(t.id);   // (en ESCUADRON los escalones no cambian nada)
  return false;
}

/** EL GOLPE LEVE (17/12, el autor via DEMO: "DAÑO LEVE no como texto: que saque vida de verdad, poca, con el -N rojo"): la
 *  bandada, la onda de una explosion vieja, el hongo de la bomba, lo chico que se choca. Pega `n` (escudo y despues chapa,
 *  como el roce) y vuela al reloj de SALUD con su causa; NO derriba (la chapa no baja de 1: estas cosas nunca mataron). Una vez
 *  cada GOLPE_LEVE_CADA s por causa: el hongo y la nube cobran cada cuadro que estas adentro. */
const GOLPE_LEVE_CADA = 0.6;
const golpeLeveT = {};
export function golpeLeve(cause, n) {
  if (!rasante.libre() && rasante.active()) return;
  if (run.exoPil || !(n > 0)) return;
  const ahora = performance.now() / 1000;
  if (ahora - (golpeLeveT[cause] || -9) < GOLPE_LEVE_CADA) return;
  golpeLeveT[cause] = ahora;
  const a = absorber(run.escudo, run.integ, n);
  run.escudo = a.escudo; run.escudoT = ESCUDO.demora;
  const before = run.integ;
  run.integ = Math.max(1, a.down ? 1 : a.integ);
  const s = proj(plane.x, plane.y, PZ); danoAlReloj(s.x, s.y, n, causaGolpe(cause));
  run.golpeCausa = cause; run.golpeN = (run.golpeN | 0) + 1;
  if (run.integ < before) { stats.dmg = (stats.dmg || 0) + (before - run.integ); tickDesgaste(1); }
  const t = tierOf(run.integ), t0 = tierOf(before);
  if (t.id !== t0.id && shown()) escalonTexto(t.id);
  vibraDano(Math.min(1, n / 40));
}

/**
 * ROZAR la superficie `dt` segundos con un margen de `lim` segundos (`scrapeLimit`). Solo con chapa:
 * en ESCUADRON el que llama sigue con su reloj de gracia de siempre. Gasta el escudo y despues la
 * chapa, al ritmo de `dmgRoce`. Devuelve TRUE si el avion cae.
 *
 * Es CONTINUO, no un impacto: corre cada cuadro que el avion toca. Por eso no hay sonido ni numero
 * por cuadro —el roce ya tiene su sacudon, su vibracion y su "¡SUBI!"— y solo sale el cartel grande
 * al bajar de escalon, que es la noticia.
 */
// (12/12) el roce es continuo: lo que va comiendo se junta y sale en un "-N" cada ROCE_CADA s (no uno por cuadro)
const ROCE_CADA = 0.35;
let roceAcum = 0, roceT = 0;
export function roce(dt, lim) {
  const before = run.integ;
  const pega = dmgRoce(dt, lim);
  const a = absorber(run.escudo, run.integ, pega);
  run.escudo = a.escudo; run.escudoT = ESCUDO.demora; run.integ = a.integ;
  if (a.down) { roceAcum = 0; roceT = 0; return true; }
  roceAcum += pega; roceT += dt;
  if (roceT >= ROCE_CADA) {
    if (roceAcum >= 1) { const s = proj(plane.x, plane.y, PZ); danoAlReloj(s.x, s.y, roceAcum); roceAcum -= Math.round(roceAcum); }
    roceT = 0;
  }
  if (a.aChapa > 0) {
    stats.dmg = (stats.dmg || 0) + a.aChapa;
    // LA CICATRIZ, una cada 20 puntos que se come el agua: mas o menos lo que deja una trazadora.
    // Contarla por cuadro llenaria el avion de parches en un solo panzazo.
    const n = Math.floor(before / 20) - Math.floor(a.integ / 20);
    if (n > 0) tickDesgaste(n);
    const t = tierOf(a.integ), t0 = tierOf(before);
    if (t.id !== t0.id) escalonTexto(t.id);
  }
  return false;
}

export { isFatal };
