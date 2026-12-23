// LA FAUNA DEL MAR (4/12, el autor: ballenas y delfines como obstaculo natural — ver data/fauna.js). Vive APARTE del
// sembrado del pasillo (systems/spawn.js) a proposito: no entra en las mezclas por tramo (`favor`, `solo`), no le
// consume el sorteo sembrado a los fixtures (usa Math.random) y no ocupa el lugar de un obstaculo. Solo sale sobre
// el MAR (core/geografia.js esTierraEn), en todos los modos del pasillo, con `cfg.fauna` como multiplicador.
//
// TRES MODOS:
//   nada   relleno: el lomo (o el delfin que asoma en arcos) cruzando de costado — NO choca
//   salta  la ballena o el delfin que salta: primero se lo ve nadando (el aviso) y salta cuando le faltan unos segundos
//          para llegar al avion. CHOCA mientras esta afuera del agua
//   cola   la ballena que levanta la cola en abanico y la vuelve a meter. CHOCA mientras asoma
//   tierra   (4/12, "fauna… tierra o agua") pinguinos, lobos y elefantes marinos en la orilla; ovejas en el campo; (6/12)
//            caballos cimarrones cerca de las casas (los siembra el pasillo con `caballosCerca`). NO choca
//   vuela    el albatros: de adorno cruzando alto (el que se te cruza y choca esta en 0, data/fauna.js ALBATROS.CRUZA)
// Obstaculos son solo la ballena (MATA, death_ballena) y el delfin y la tonina (golpean y frenan, como la bandada). La
// orca y el albatros son relleno (el autor: "solo es relleno"); su choque queda apagado en data/fauna.js (PARTE, CRUZA).
import { run } from '../core/run.js';
import { plane, cfg } from '../core/state.js';
import { esTierraEn, alturaSuelo } from '../core/geografia.js';
import { proj, popup, bloodBurst, espumaRompe, piqueAgua } from '../core/fx.js';
import { agrandaLejos } from '../core/avistaje.js';
import { planeBox } from '../core/hitbox.js';
import { FAUNA, FAUNA_VISTA } from '../data/fauna.js';
import { FLY_X, SPAWN_Z } from '../data/tuning.js';
import { T } from '../core/i18n.js';
import { P } from '../data/palette.js';
import { sfxOne, chapuzon } from './audio.js';   // (chapuzon: la ballena que sale y la que cae; el delfin suena con su pique)

const bichos = [];
const prox = {};
const rr = (a, b) => a + Math.random() * (b - a);
const mult = () => (cfg.fauna == null ? 1 : +cfg.fauna) || 0;
const chico = sp => sp === 'delfin' || sp === 'tonina';   // el delfin austral y la tonina overa: el mismo salto
const grande = sp => sp === 'ballena' || sp === 'orca';    // las que salen del agua con espuma y te matan
const pick = l => l[(Math.random() * l.length) | 0];
const delfinOTonina = () => (Math.random() < 0.5 ? 'delfin' : 'tonina');
const sorteo = k => -Math.log(1 - Math.random()) * FAUNA.CADA[k] / Math.max(0.05, mult());
/** LA RACHA: cuanto ritmo hay en este tramo (data/fauna.js RACHA) — dos olas lentas de la distancia, mezcladas. */
function racha() {
  const [a, b] = FAUNA.RACHA, [k1, k2] = FAUNA.RACHA_KM, d = run.dist / 1000;
  const o = (Math.sin(d * 6.283 / k1 + 1.3) + Math.sin(d * 6.283 / k2 + 4.1)) / 2;   // -1..1
  return a + (b - a) * (o * 0.5 + 0.5);
}

export function reset() { bichos.length = 0; for (const k in FAUNA.CADA) prox[k] = sorteo(k); }

/** Lo que hay para dibujar este cuadro (render/fauna.js, mezclado con los obstaculos por profundidad en game.js). */
export const visibles = () => bichos;
/** EL MUNDO AVANZA SIN EL CUADRO de la fauna (muerte, relevo): corre a todos con el, que los caballos no se vayan
 *  pegados a la camara con tus restos hasta el mar (7/12, el autor: "los caballos siguieron derecho con los restos") */
export function alAvanzar(adv) { if (adv) for (const o of bichos) o.z -= adv; }

// LAS ESTAMPITAS DE FAUNA (5/12, data/album.js FAUNA_ALBUM): las especies que se VEN este cuadro — adentro del cuadro
// (480x270, render/ctx.js W H), de un tamaño que se distingue y, las del agua, asomadas
const VE_W = 480, VE_H = 212;   // (19/12: abajo de 212 lo tapan los relojes)
// (12/12, data/album.js FAUNA_VISTA): la de TIERRA, solo si pasas cerca y despacio (`lento`, lo decide game.js)
export function enPantalla(lento = true) {
  const out = new Set();
  for (const o of bichos) {
    if (out.has(o.sp)) continue;
    // (16/12) todas despacio y cerca: las de tierra con CERCA_*, las del mar y el aire con MAR_* (data/fauna.js FAUNA_VISTA)
    const tierra = FAUNA_VISTA.TIERRA.includes(o.sp);
    if (!lento || Math.abs(o.x - plane.x) > (tierra ? FAUNA_VISTA.CERCA_X : FAUNA_VISTA.MAR_X) || o.z > (tierra ? FAUNA_VISTA.CERCA_Z : FAUNA_VISTA.MAR_Z)) continue;
    const B = cuerpo(o.sp, o.modo);
    if (o.modo !== 'tierra' && o.modo !== 'vuela' && o.y + (B.MEDIO || 1) < 0.2) continue;   // abajo del agua
    const s = proj(o.x, o.y, o.z);
    if (s.x < 0 || s.x > VE_W || s.y < 0 || s.y > VE_H) continue;
    if ((FAUNA_VISTA.LARGO[o.sp] || (B.ANCHO || B.ANCHO_H || 1) * 2) * s.k * agrandaLejos(o.z) < FAUNA_VISTA.PX) continue;   // un punto lejano no cuenta
    out.add(o.sp);
  }
  return out;
}

function nuevo(sp, modo, x, z, extra) {
  const D = cuerpo(sp, modo).DUR || 0;
  const o = { type: 'fauna', sp, modo, x, z, y: -1, h: 3, vx: 0, t0: null, D, jit: rr(FAUNA.JITTER[0], FAUNA.JITTER[1]),
    ph: Math.random() * 6.28, golpeo: false, done: false, salpico: false,
    // (animada, 4/12) el ANGULO de vista horneado (la fila de la hoja) y su ritmo propio, para que no naden al unisono
    fila: filaDe(sp), cic: rr(0.85, 1.2), ...extra };
  bichos.push(o);
  return o;
}
/** EL ANGULO de cada uno (la fila de su hoja, tools/blender/hojas.py): casi siempre de costado; el albatros, de frente o
 *  de tres cuartos (su fila del medio es la de perfil, que de lejos es un palito). */
function filaDe(sp) {
  const r = Math.random();
  if (sp === 'albatros') return r < 0.6 ? 0 : 2;
  if (sp === 'caballo') return (r * 4) | 0;   // (6/12: la fila del caballo es el PELAJE — zaino, gateado, tordillo, overo)
  return r < 0.5 ? 0 : r < 0.75 ? 1 : 2;
}
// LO QUE HACE CADA UNO DE TIERRA y cuanto le dura (s): el pinguino camina y se para; la oveja pasta, camina un trecho y
// levanta la cabeza; el lobo y el elefante respiran tirados y cada tanto se incorporan
const HACE = { pinguino: [['quieto', 2, 6], ['camina', 1.5, 4]], oveja: [['pasta', 4, 10], ['camina', 1.5, 4], ['quieto', 1.5, 3]],
  lobo: [['abajo', 6, 14], ['arriba', 4, 9]], elefante: [['abajo', 8, 16], ['arriba', 3, 7]],
  // el caballo pasta, levanta la cabeza y cada tanto la manada sale al galope sola
  caballo: [['pasta', 4, 10], ['pasta', 4, 10], ['quieto', 1.5, 4], ['galopa', 0, 0]] };
const VEL_TIERRA = { pinguino: 0.55, oveja: 0.8 };
function otraCosa(o) {
  const l = HACE[o.sp], c = l[(Math.random() * l.length) | 0];
  if (c[0] === 'galopa') { galopar(o.manada, Math.random() < 0.5 ? -1 : 1); return; }
  o.hace = c[0]; o.hasta = run.t + rr(c[1], c[2]);
  if (c[0] === 'camina' && Math.random() < 0.35) o.flip = !o.flip;
}
/** Uno de tierra: en su lugar del mundo (`wz`), haciendo lo suyo. */
function nuevoTierra(sp, x, z) {
  const o = nuevo(sp, 'tierra', x, z, { wz: run.dist + z, flip: Math.random() < 0.5 });
  otraCosa(o); o.hasta = run.t + rr(0, 5);
  o.y = alturaSuelo(x, o.wz);
  return o;
}
const alMar = (x, z) => !esTierraEn(x, run.dist + z);

// ---------------- EL CABALLO CIMARRON (6/12, data/fauna.js CABALLO) ----------------
// De a 2 o 3, cerca de las casas. Pastan; la MANADA sale al galope junta (cada uno a su velocidad, sin formacion) cuando
// le toca o cuando el avion les pasa bajo, y siempre para el lado contrario al avion. Solo por tierra: si adelante se
// termina el suelo, pegan la vuelta. Vale para cualquier modo del pasillo (no supone VIENTOS).
let manadas = 0;
/** La manada `m` sale al galope hacia `dir` (-1 / 1). */
function galopar(m, dir) {
  const C = FAUNA.CABALLO;
  if (m == null) return;   // (solo una manada: lo de tierra que no es caballo no tiene `manada`)
  for (const o of bichos) {
    if (o.manada !== m) continue;
    o.hace = 'galopa'; o.dir = dir; o.flip = dir > 0;
    o.vel = rr(C.GALOPE[0], C.GALOPE[1]); o.vz = rr(-1.5, 1.5); o.hasta = run.t + rr(C.CORRE[0], C.CORRE[1]);
  }
}
/** LOS CABALLOS DE UN CASERIO: el pasillo los pide cuando arranca un caserio en `x` (a la profundidad `z`); salen con
 *  probabilidad CABALLO.P, al costado de las casas y solo sobre tierra. Devuelve cuantos salieron. */
export function caballosCerca(x, z = SPAWN_Z) {
  const C = FAUNA.CABALLO;
  if (mult() <= 0 || Math.random() >= C.P) return 0;
  let lado = Math.random() < 0.5 ? -1 : 1, x0 = x + lado * rr(C.LEJOS[0], C.LEJOS[1]);
  const z0 = z + rr(-6, 12);
  if (!esTierraEn(x0, run.dist + z0)) { lado = -lado; x0 = x + lado * rr(C.LEJOS[0], C.LEJOS[1]); }   // del otro lado de las casas
  if (!esTierraEn(x0, run.dist + z0)) return 0;
  const m = ++manadas, n = Math.round(rr(C.GRUPO[0], C.GRUPO[1]));
  let hechos = 0;
  for (let i = 0; i < n; i++) {
    const xx = x0 + rr(-4, 4), zz = z0 + rr(-5, 5);
    if (!esTierraEn(xx, run.dist + zz)) continue;
    const o = nuevoTierra('caballo', xx, zz);
    o.manada = m; hechos++;
  }
  if (hechos && Math.random() < C.DE_ENTRADA) galopar(m, -lado);   // ya vienen corriendo (cruzando hacia el pasillo)
  return hechos;
}
/** El cuadro de un caballo: se espanta, galopa (de costado y un poco en profundidad) y afloja. */
function caballo(o, dt, PZ) {
  const E = FAUNA.CABALLO.ESPANTA;
  if (o.hace !== 'galopa' && plane.y < E.Y && Math.abs(o.z - PZ) < E.Z && Math.abs(o.x - plane.x) < E.X) {
    galopar(o.manada, o.x >= plane.x ? 1 : -1);
  }
  if (o.hace !== 'galopa') return;
  const nx = o.x + o.dir * o.vel * dt, nwz = o.wz + o.vz * dt;
  if (esTierraEn(nx, nwz)) { o.x = nx; o.wz = nwz; o.z += o.vz * dt; }
  else { o.dir = -o.dir; o.flip = o.dir > 0; o.vz = -o.vz; }   // se termina el campo: pegan la vuelta
  if (run.t > o.hasta) { o.hace = 'quieto'; o.hasta = run.t + rr(1.5, 4); }
}
const cuerpo = (sp, modo) => (chico(sp) ? FAUNA.DELFIN : sp === 'orca' ? FAUNA.ORCA : sp === 'albatros' ? FAUNA.ALBATROS
  : sp === 'ballena' ? (modo === 'cola' ? FAUNA.COLA : FAUNA.BALLENA) : FAUNA.TIERRA);

/** EL FILO DE LA COSTA de un lado del carril a esa profundidad: la x de la TIERRA pegada al agua, y para que lado
 *  queda la tierra (`adentro`). null si de ese lado no hay orilla a la vista. */
function orilla(z, lado) {
  const wz = run.dist + z, PASO = 3;
  let prev = esTierraEn(lado * 4, wz);
  for (let d = 4 + PASO; d <= FAUNA.ORILLA_LEJOS; d += PASO) {
    const x = lado * d, t = esTierraEn(x, wz);
    if (t !== prev) return t ? { x, adentro: lado } : { x: x - lado * PASO, adentro: -lado };
    prev = t;
  }
  return null;
}

function sembrar(k) {
  const z = SPAWN_Z * rr(FAUNA.LEJOS[0], FAUNA.LEJOS[1]);   // (5/12: mas lejos, que se los vea venir — data/fauna.js LEJOS)
  if (k === 'costa') {
    // LA ORILLA: una colonia de pinguinos, unos lobos marinos o unos elefantes, en la tierra pegada al agua
    const l0 = Math.random() < 0.5 ? -1 : 1, o = orilla(z, l0) || orilla(z, -l0);
    if (!o) return;
    const sp = pick(FAUNA.COSTA), [n0, n1] = FAUNA.GRUPO[sp], n = Math.round(rr(n0, n1));
    for (let i = 0; i < n; i++) {
      const x = o.x + o.adentro * rr(0.5, FAUNA.ORILLA_ANCHO), zz = z + rr(-1, 1) * FAUNA.ORILLA_ANCHO * 1.5;
      if (esTierraEn(x, run.dist + zz)) nuevoTierra(sp, x, zz);
    }
    return;
  }
  if (k === 'ovejas') {
    // EL CAMPO: una majada pastando, lejos de la orilla
    const lado = Math.random() < 0.5 ? -1 : 1, x0 = lado * rr(FAUNA.CAMPO_X[0], FAUNA.CAMPO_X[1]), wz = run.dist + z;
    if (!esTierraEn(x0, wz) || !esTierraEn(x0 + 10, wz) || !esTierraEn(x0 - 10, wz)) return;
    const n = Math.round(rr(FAUNA.GRUPO.oveja[0], FAUNA.GRUPO.oveja[1]));
    for (let i = 0; i < n; i++) { const x = x0 + rr(-7, 7), zz = z + rr(-8, 8); if (esTierraEn(x, run.dist + zz)) nuevoTierra('oveja', x, zz); }
    return;
  }
  if (k === 'albatros') {
    // EL ALBATROS: casi siempre de adorno, alto y de costado; a veces se te cruza a tu altura (ese choca)
    const lado = Math.random() < 0.5 ? -1 : 1, cruza = Math.random() < FAUNA.ALBATROS.CRUZA;
    const y = cruza ? Math.max(1.5, plane.y + rr(-1, 1.5)) : rr(FAUNA.ALBATROS.ALTO[0], FAUNA.ALBATROS.ALTO[1]);
    const vx = -lado * rr(FAUNA.ALBATROS.V[0], FAUNA.ALBATROS.V[1]);
    // el que cruza llega a tu x cuando llega a tu z
    const x = cruza ? plane.x - vx * (z / Math.max(20, run.spd)) : lado * rr(10, 70);
    // (de a uno o en grupito: el que cruza va solo)
    const n = cruza ? 1 : Math.round(rr(FAUNA.ALBATROS.GRUPO[0], FAUNA.ALBATROS.GRUPO[1]));
    for (let i = 0; i < n; i++) nuevo('albatros', 'vuela', x + i * rr(4, 9) * lado, z + i * rr(5, 12), { y: y + rr(-1.5, 1.5) * i, vx, choca: cruza });
    return;
  }
  if (k === 'nadan') {
    // EL RELLENO: un grupo cruzando de costado, afuera del carril o adentro (no choca)
    const sp = Math.random() < 0.3 ? 'ballena' : Math.random() < 0.3 ? 'orca' : delfinOTonina();
    const lado = Math.random() < 0.5 ? -1 : 1, x0 = lado * (FLY_X * 0.3 + rr(FAUNA.RELLENO_X[0], FAUNA.RELLENO_X[1]));
    if (!alMar(x0, z)) return;
    const n = Math.round(rr(FAUNA.NADAN_N[0], FAUNA.NADAN_N[1] + (chico(sp) ? 2 : 0)));
    const vx = -lado * rr(FAUNA.NADA_V[0], FAUNA.NADA_V[1]) * (chico(sp) ? 2 : 1);
    // (5/12) la ballena y la orca de relleno se lucen una vez, lejos: saltan o muestran la cola (no chocan, `relleno`)
    const luce = () => (grande(sp) ? { muestra: rr(FAUNA.MUESTRA[0], FAUNA.MUESTRA[1]), luce: sp === 'ballena' && Math.random() < 0.45 ? 'cola' : 'salta' } : {});
    for (let i = 0; i < n; i++) nuevo(sp, 'nada', x0 + rr(-6, 6) * i, z + rr(-10, 10) * i, { vx, ...luce() });
    return;
  }
  const x = Math.max(-FLY_X, Math.min(FLY_X, plane.x + rr(-FAUNA.CARRIL, FAUNA.CARRIL)));
  if (!alMar(x, z)) return;
  if (k === 'salto') {
    // LA ORCA (4/12): a veces el que salta es un grupo de orcas, en fila como los delfines
    if (Math.random() < FAUNA.ORCA.PARTE) {
      const n = Math.round(rr(FAUNA.ORCA.GRUPO[0], FAUNA.ORCA.GRUPO[1])), vx = rr(-1.5, 1.5);
      for (let i = 0; i < n; i++) nuevo('orca', 'salta', x + rr(-3, 3), z + i * 9, { vx, jit: FAUNA.JITTER[0] + i * FAUNA.ORCA.SEPARA });
    } else nuevo('ballena', 'salta', x, z, { vx: rr(-1, 1) });
  }
  else if (k === 'cola') nuevo('ballena', 'cola', x, z, { vx: rr(-0.5, 0.5) });
  else {
    // LOS DELFINES (o las toninas) saltan en fila: el mismo lugar, uno detras del otro
    const sp = delfinOTonina();
    const n = Math.round(rr(FAUNA.DELFIN.GRUPO[0], FAUNA.DELFIN.GRUPO[1]));
    const vx = rr(-3, 3);
    for (let i = 0; i < n; i++) nuevo(sp, 'salta', x + rr(-2.5, 2.5), z + i * 6, { vx, jit: FAUNA.JITTER[0] + i * FAUNA.DELFIN.SEPARA });
  }
}

/** EL GOLPE de lo chico (el delfin, la tonina, el albatros) — como la bandada: frena, sacude y gasta un poco. */
function frena() {
  run.spd = Math.max(34, run.spd * 0.88); run.shake = Math.min(7, run.shake + 3); if (cfg.fuelOn) run.fuel = Math.max(0, run.fuel - 3);   // (6/12: idem collision.js)
  sfxOne('waveFly');
}
function golpe(PZ, clave) { frena(); const s = proj(plane.x, plane.y, PZ); popup(s.x, s.y - 14, T(clave), P.warn); }
/** EL DELFIN Y LA TONINA (19/12, el autor via DEMO: sin el cartel rojo, "que siga dañando y que use el efecto de la sangre que tienen los
 *  hombrecitos"): el mismo golpe, sin tarjeta; sangre donde pego y la mancha en el avion, que se va lavando (collision.js, los soldados). */
function golpeSangre(o, PZ) {
  frena();
  const s = proj((o.x + plane.x) / 2, Math.max(0.3, (o.y + plane.y) / 2), PZ);
  bloodBurst(s.x, s.y, 18, true);
  run.bloodSplat = Math.min(1, run.bloodSplat + 0.5);
}

/** EL CUADRO de la fauna: avanza con el mundo, siembra (si `siembra`), salta y choca. Devuelve { death } si una ballena
 *  te bajo. `PZ` es la profundidad del avion (render/ctx.js): la pasa game.js, porque systems no importa render. */
export function step(dt, siembra, PZ) {
  if (siembra && mult() > 0) {
    for (const k in FAUNA.CADA) {
      if (prox[k] == null) prox[k] = sorteo(k);
      prox[k] -= run.spd * dt * racha();
      if (prox[k] <= 0) { prox[k] = sorteo(k); sembrar(k); }
    }
  }
  const { pw } = planeBox(false);
  let res = null;
  for (let i = bichos.length - 1; i >= 0; i--) {
    const o = bichos[i];
    o.z -= run.spd * dt; o.x += o.vx * dt;
    if (o.z < -20 || (o.t0 != null && run.t - o.t0 > o.D + 0.2)) { bichos.splice(i, 1); continue; }
    // LO DEL AGUA, SOLO EN EL AGUA (6/12, el autor: "a veces hay olas y fauna de agua en tierra OJOOO"): el grupo se reparte
    // y nada de costado desde donde se lo sembro, asi que se mira el suelo debajo de CADA UNO, cada cuadro; el que quedo sobre
    // tierra se va (no salta ni salpica ahi)
    if (o.modo !== 'tierra' && o.modo !== 'vuela' && !alMar(o.x, o.z)) { bichos.splice(i, 1); continue; }
    if (o.modo === 'tierra') {
      // HACEN LO SUYO: cada tanto cambian (data HACE); el que camina avanza de verdad para donde mira
      if (o.sp === 'caballo') { if (o.hace !== 'galopa' && run.t > o.hasta) otraCosa(o); caballo(o, dt, PZ); o.y = alturaSuelo(o.x, o.wz); continue; }
      if (run.t > o.hasta) otraCosa(o);
      if (o.hace === 'camina') {
        const nx = o.x + (o.flip ? 1 : -1) * VEL_TIERRA[o.sp] * o.cic * dt;
        if (esTierraEn(nx, o.wz)) o.x = nx; else { o.flip = !o.flip; o.hace = 'quieto'; }
      }
      o.y = alturaSuelo(o.x, o.wz);
      continue;
    }
    const B = cuerpo(o.sp, o.modo);
    if (o.modo === 'vuela') {
      if (Math.abs(o.x) > 160) { bichos.splice(i, 1); continue; }
      o.y += Math.sin(run.t * 0.7 + o.ph) * 0.4 * dt;
      o.h = o.y + B.MEDIO;
      if (!o.choca || o.golpeo || res) continue;
      if (Math.abs(o.z - PZ) < B.HONDO && Math.abs(o.x - plane.x) < B.ANCHO + pw && Math.abs(plane.y + 0.5 - o.y) < B.MEDIO + 0.6) {
        o.golpeo = true; golpe(PZ, 'golpe_albatros');
      }
      continue;
    }
    // EL LUCIMIENTO (5/12): el relleno que llega a su cumbre a `muestra` m salta o levanta la cola, sin chocar
    if (o.modo === 'nada' && o.muestra && o.z - PZ < o.muestra + run.spd * cuerpo(o.sp, o.luce).DUR * 0.5) {
      o.modo = o.luce; o.relleno = true; o.muestra = 0; o.D = cuerpo(o.sp, o.modo).DUR; o.t0 = run.t; o.vx *= 0.3;
    }
    if (o.modo === 'nada' || o.t0 == null) {
      // NADANDO: la ballena muestra el lomo meciendose; el delfin asoma en arcos
      if (grande(o.sp)) o.y = -B.MEDIO * 0.62 + Math.sin(run.t * 0.9 + o.ph) * 0.15;
      else o.y = -0.75 + 0.6 * Math.max(0, Math.sin(run.t * 2.4 + o.ph));
      o.u = -1;
      // EL SALTO arranca cuando le faltan DUR/2 (+ el jitter) segundos para llegar al avion
      if (o.modo !== 'nada' && (o.z - PZ) / Math.max(1, run.spd) <= o.D * (0.5 + o.jit)) { o.t0 = run.t; }
      continue;
    }
    const u = Math.max(0, Math.min(1, (run.t - o.t0) / o.D));
    o.u = u;
    o.y = B.C0 + (B.C1 - B.C0) * Math.sin(Math.PI * u);
    // el agua que levanta al salir y al volver a entrar
    if (!o.salpico && o.y + B.MEDIO > 0) { o.salpico = true; if (grande(o.sp)) chapuzon(3, o.z); (grande(o.sp) ? espumaRompe : piqueAgua)(o.x, 0, o.z); }
    if (o.salpico && !o.entro && u > 0.5 && o.y + B.MEDIO * 0.3 < 0) { o.entro = true; if (grande(o.sp)) chapuzon(3, o.z); (grande(o.sp) ? espumaRompe : piqueAgua)(o.x, 0, o.z); }
    // LA CAJA: de costado cuando cae (la ballena despues de la cumbre), parada al subir
    const ancho = grande(o.sp) && o.modo === 'salta' ? (u > 0.6 ? B.ANCHO_H : B.ANCHO_V) : B.ANCHO;
    const arriba = o.y + (grande(o.sp) && o.modo === 'salta' && u > 0.6 ? B.MEDIO * 0.5 : B.MEDIO);
    const abajo = Math.max(0, o.y - B.MEDIO);
    o.h = Math.max(0, arriba);
    if (o.relleno || o.golpeo || arriba <= 0.3 || res) continue;
    if (Math.abs(o.z - PZ) < B.HONDO && Math.abs(o.x - plane.x) < ancho + pw && plane.y < arriba && plane.y + 1 > abajo) {
      o.golpeo = true;
      if (grande(o.sp)) { sfxOne('exXsmall'); res = { death: o.sp === 'orca' ? 'death_orca' : 'death_ballena' }; }
      else golpeSangre(o, PZ);
    }
  }
  return res;
}

// SONDA: `__fauna('salto'|'cola'|'delfines'|'toninas'|'orcas'|'nadan'|'costa'|'ovejas'|'albatros'|'caballos')` siembra uno ya;
// sin argumento, lo que hay ('caballos': una manada al costado del avion, sin sorteo)
if (typeof window !== 'undefined') window.__fauna = k => {
  if (k) { if (k === 'salto' || k === 'cola' || k === 'delfines' || k === 'toninas' || k === 'orcas') {
    const x = plane.x, z = SPAWN_Z * 0.6;
    if (k === 'salto') nuevo('ballena', 'salta', x, z, { jit: 0 });
    else if (k === 'orcas') for (let i = 0; i < 2; i++) nuevo('orca', 'salta', x + i * 2, z + i * 9, { jit: i * FAUNA.ORCA.SEPARA });
    else if (k === 'cola') nuevo('ballena', 'cola', x, z, { jit: 0 });
    else { const sp = k === 'toninas' ? 'tonina' : delfinOTonina(); for (let i = 0; i < 3; i++) nuevo(sp, 'salta', x + i, z + i * 6, { jit: i * FAUNA.DELFIN.SEPARA }); }
  } else if (k === 'caballos') { const C = FAUNA.CABALLO, p = C.P; C.P = 1; caballosCerca(plane.x, SPAWN_Z * 0.5); C.P = p; }
  else sembrar(k); }
  return JSON.stringify({ mult: mult(), px: Math.round(plane.x), n: bichos.length, ve: [...enPantalla()], b: bichos.map(o => [o.sp, o.modo, Math.round(o.x), Math.round(o.z), +o.y.toFixed(1), o.u == null ? null : +o.u.toFixed(2)]) });
};
