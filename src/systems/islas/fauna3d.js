// LAS ISLAS — LA FAUNA EN 3D (4/12, el autor: "Agregar fauna tambien aleatoria y variada sin abusar a la parte de tierra
// o agua tanto en islas como en pasillo"). La misma fauna del pasillo (systems/fauna.js), en el mapa real: las mallas de
// tools/blender/modelos_fauna.py (`exportar_malla.py --modulo fauna --modelo <m>`, assets/mallas/<m>.js).
//
// ADORNO PURO, como las aves de aves3d.js: no choca, no puntua, no esta en ninguna cuenta. Cada tanto se elige un punto
// a unos km del avion y, segun lo que hay ahi, sale lo que corresponde:
//   CAMPO   (tierra firme, lejos del agua)  una majada de ovejas
//   COSTA   (tierra baja pegada al agua)    pinguinos papua, lobos marinos o elefantes marinos
//   MAR     (agua honda)                    un grupo de orcas que sale a respirar
//   AIRE    (en cualquier lado)             un albatros dando vueltas
// Pocos a la vez (MAX) y lejos de donde ya hay: "sin abusar". EXAGERADOS a proposito, como los soldados (teatro3d.js):
// una oveja de 1,4 m desde 150 m de altura es medio pixel.
import { FAUNA_VISTA } from '../../data/fauna.js';
import { grupoDe } from './avion3d.js';
import * as mundo from './mundo.js';

const MAX = 12;                         // grupos vivos a la vez
const CADA = 2.2;                       // s entre intentos de sembrar (a multiplicador 1)
const R_SIEMBRA = [700, 2600];          // m del avion donde se siembra
const R_BORRA = 4200;                   // m: mas lejos se borra
const SEP = 900;                        // m minimos entre dos grupos
// EL TAMAÑO EN PANTALLA (m): el largo mayor en planta, o el alto para el pinguino
const LARGO = { oveja: 3.4, oveja_pasta: 3.4, lobo_echado: 5.5, elefante: 8.5, orca: 11, albatros: 7 };
const ALTO = { pinguino: 2.4 };
const K = {};
const grupos = [];
let escena = null, reloj = 0;
// LAS ESTAMPITAS DE FAUNA (5/12, data/album.js FAUNA_ALBUM): lo que paso a menos de VE m del avion; game.js lo junta
// con `avistados()`. La clave del album: la oveja que pasta es oveja, el lobo echado es lobo
const VE = 900, ESPECIE = { oveja_pasta: 'oveja', lobo_echado: 'lobo' };
const vistos = new Set();
/** ¿Se VE en pantalla? (19/12: alcanzaba con estar cerca, aunque quedara atras de la camara.) Adentro del cuadro y de FAUNA_VISTA.PX px. */
function enCuadro(u, sp, cam) {
  if (!cam) return false;
  const p = u.g.position, d = p.distanceTo(cam.position), L = ALTO[sp] || LARGO[sp] || 3.4;
  if (L * cam.projectionMatrix.elements[5] * 135 / Math.max(1, d) < FAUNA_VISTA.PX) return false;
  const q = p.clone().project(cam);
  return q.z < 1 && Math.abs(q.x) <= 1 && Math.abs(q.y) <= 1;
}
/** Las especies que se vieron desde la ultima vez (y vacia la lista). */
export function avistados() { const l = [...vistos]; vistos.clear(); return l; }

const rr = (a, b) => a + Math.random() * (b - a);
const pick = l => l[(Math.random() * l.length) | 0];

function escala(clave, g) {
  if (K[clave]) return K[clave];
  const geo = g.children[0].geometry;
  geo.computeBoundingBox();
  const b = geo.boundingBox, sx = b.max.x - b.min.x, sy = b.max.y - b.min.y, sz = b.max.z - b.min.z;
  K[clave] = ALTO[clave] ? ALTO[clave] / sy : (LARGO[clave] || 4) / Math.max(sx, sz);
  return K[clave];
}

/** Una malla de la escena, o null si todavia no llego (avion3d la pide la primera vez). */
function pieza(clave) {
  const g = grupoDe(clave);
  if (!g) return null;
  g.scale.setScalar(escala(clave, g)); g.rotation.order = 'YXZ';
  escena.add(g);
  return g;
}

/** QUE HAY en ese punto: 'campo', 'costa', 'mar' o null (agua baja, laguna, cerro empinado). */
function lugar(x, z) {
  const h = mundo.sueloH(x, z);
  let agua = 0, tierra = 0;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, hh = mundo.sueloH(x + Math.cos(a) * 60, z + Math.sin(a) * 60);
    if (hh < 0) agua++; else tierra++;
  }
  if (h < -12 && agua === 8) return 'mar';
  if (h > 0.3 && h < 20 && agua >= 1 && tierra >= 2) return 'costa';
  if (h > 4 && agua === 0) return 'campo';
  return null;
}

/** Un punto en tierra (o en el agua, `mar`) cerca de (x, z), para cada uno del grupo. */
function cerca(x, z, r, mar) {
  for (let i = 0; i < 10; i++) {
    const a = rr(0, 6.283), d = rr(0, r), qx = x + Math.cos(a) * d, qz = z + Math.sin(a) * d, h = mundo.sueloH(qx, qz);
    if (mar ? h < -4 : h > 0.3) return [qx, qz, mar ? 0 : h];
  }
  return null;
}

function sembrar(px, pz) {
  const a = rr(0, 6.283), d = rr(R_SIEMBRA[0], R_SIEMBRA[1]), x = px + Math.cos(a) * d, z = pz + Math.sin(a) * d;
  if (grupos.some(g => Math.hypot(g.x - x, g.z - z) < SEP)) return;
  // EL AIRE: un albatros de cada tanto, en cualquier lado
  if (Math.random() < 0.22) {
    const g = pieza('albatros');
    if (!g) return;
    const h = Math.max(0, mundo.sueloH(x, z));
    grupos.push({ x, z, tipo: 'aire', m: [{ g, cx: x, cz: z, r: rr(70, 180), y: h + rr(35, 110), w: rr(0.12, 0.25) * (Math.random() < 0.5 ? 1 : -1), ph: rr(0, 6.283) }] });
    return;
  }
  const L = lugar(x, z);
  // el mar abierto es lo que mas hay: las orcas, de vez en cuando nomas
  if (!L || (L === 'mar' && Math.random() > 0.3)) return;
  const sp = L === 'campo' ? (Math.random() < 0.5 ? 'oveja' : 'oveja_pasta') : L === 'mar' ? 'orca'
    : pick(['pinguino', 'pinguino', 'lobo_echado', 'elefante']);
  const n = L === 'campo' ? Math.round(rr(3, 8)) : L === 'mar' ? Math.round(rr(2, 4))
    : sp === 'pinguino' ? Math.round(rr(5, 12)) : Math.round(rr(2, 5));
  const R = L === 'campo' ? 40 : L === 'mar' ? 35 : 25;
  const m = [];
  for (let i = 0; i < n; i++) {
    const p = cerca(x, z, R, L === 'mar');
    if (!p) continue;
    // la majada mezcla las que pastan con las que miran
    const g = pieza(L === 'campo' ? (Math.random() < 0.55 ? 'oveja_pasta' : 'oveja') : sp);
    if (!g) break;
    m.push({ g, sp, x: p[0], z: p[1], y: p[2], rot: rr(0, 6.283), ph: rr(0, 6.283) });
  }
  if (m.length) grupos.push({ x, z, tipo: L, m });
}

function borrar(i) { for (const u of grupos[i].m) escena.remove(u.g); grupos.splice(i, 1); }

/** El cuadro: siembra cerca del avion (px, pz locales), borra lo lejano y mueve lo que se mueve. `mult` = cfg.fauna. */
export function frame(sc, px, pz, dt, t, mult = 1, cam = null) {
  if (escena !== sc) { apagar(); escena = sc; }
  const k = mult == null ? 1 : +mult || 0;
  reloj -= dt;
  if (k > 0 && reloj <= 0) { reloj = CADA / k * rr(0.5, 1.5); if (grupos.length < MAX) sembrar(px, pz); }
  for (let i = grupos.length - 1; i >= 0; i--) {
    const G = grupos[i];
    const dG = Math.hypot(G.x - px, G.z - pz);
    if (dG > R_BORRA) { borrar(i); continue; }
    // (12/12, data/album.js FAUNA_VISTA) la de TIERRA cuenta de mas cerca (y despacio: eso lo filtra game.js)
    if (dG < VE) for (const u of G.m) { const sp = G.tipo === 'aire' ? 'albatros' : ESPECIE[u.sp] || u.sp; if (dG < FAUNA_VISTA.CERCA_ISLAS && !vistos.has(sp) && enCuadro(u, G.tipo === 'aire' ? 'albatros' : u.sp, cam)) vistos.add(sp); }   // (16/12: todas de cerca; despacio lo filtra game.js)
    for (const u of G.m) {
      if (G.tipo === 'aire') {
        // EL ALBATROS da vueltas planeando, ladeado hacia adentro, subiendo y bajando apenas
        const a = u.ph + t * u.w;
        u.g.position.set(u.cx + Math.cos(a) * u.r, u.y + Math.sin(t * 0.4 + u.ph) * 6, u.cz + Math.sin(a) * u.r);
        u.g.rotation.set(0, -a + (u.w > 0 ? 0 : Math.PI), (u.w > 0 ? 1 : -1) * 0.35);
      } else if (G.tipo === 'mar') {
        // LA ORCA sale a respirar: el lomo y la aleta asoman y se vuelven a hundir, avanzando de a poco
        const s = Math.sin(t * 0.7 + u.ph);
        u.x += Math.sin(u.rot) * -2.5 * dt; u.z += Math.cos(u.rot) * -2.5 * dt;
        u.g.position.set(u.x, -2.2 + Math.max(0, s) * 2.4, u.z);
        u.g.rotation.set(Math.cos(t * 0.7 + u.ph) * 0.25, u.rot, 0);
      } else {
        // LOS DE TIERRA, quietos; el pinguino se bambolea
        const bam = u.sp === 'pinguino' ? Math.sin(t * 5 + u.ph) * 0.12 : 0;
        u.g.position.set(u.x, u.y, u.z);
        u.g.rotation.set(0, u.rot, bam);
      }
    }
  }
}

/** Fuera de las islas: se borra todo. */
export function apagar() {
  if (escena) while (grupos.length) borrar(grupos.length - 1);
  grupos.length = 0;
}

// SONDA: `__fauna3d()` — cuantos grupos hay y de que
// `__fauna3d([x, z])`: ademas, que lugar sale en 200 puntos alrededor (para ver por que no siembra)
if (typeof window !== 'undefined') window.__fauna3d = c => {
  const out = { g: grupos.map(g => [g.tipo, g.m.length, Math.round(g.x), Math.round(g.z)]) };
  if (c) { const n = {}; for (let i = 0; i < 200; i++) { const a = rr(0, 6.283), d = rr(R_SIEMBRA[0], R_SIEMBRA[1]); const L = lugar(c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d) || 'nada'; n[L] = (n[L] || 0) + 1; } out.lugares = n; out.h = [0, 2000, 5000, 10000].map(d => Math.round(mundo.sueloH(c[0] + d, c[1]))); }
  return JSON.stringify(out);
};
