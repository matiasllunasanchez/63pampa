// LOS MARINEROS (24/12/2026): donde esta cada uno, quien tira y a quien le toca. PURA: sin dibujo ni sonido; la mueve systems/blanco.js. Todo en metros del
// buque, como las piezas. Sus tiros apenas rozan y bajarlos no da puntos.
import { CUBIERTA, MARINEROS as M } from '../data/marineros.js';
import { PIEZAS, mallaDe } from '../data/piezas_buque.js';

/** [{ x, y, d (adentro del borde), tr, dir, tira, sem, raf, tiro: {t, n, ax, ay} | null, m: null | { t, bala, vx, vy, mar } }] */
export const gente = [];
let deQuien = '';
const h1 = (a, b) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function sinGente() { gente.length = 0; deQuien = ''; }
/** Reparte la tripulacion (una vez por buque: a los que cayeron no los reemplaza nadie). El casco viejo del tutorial no lleva. */
export function tripula(nombre, clase) {
  if (deQuien === nombre + clase) return;
  gente.length = 0; deQuien = nombre + clase; if (nombre === 'CASCO DE PRÁCTICA') return;
  const k = mallaDe(nombre, clase), T = CUBIERTA[k], largo = T.reduce((s, t) => s + t[1] - t[0], 0), n = PIEZAS[k].E > 200 ? M.N_GRANDE : M.N;
  for (let i = 0; i < n; i++) {
    let a = (i + 0.2 + 0.6 * h1(i, 3)) / n * largo, j = 0; while (j < T.length - 1 && a > T[j][1] - T[j][0]) { a -= T[j][1] - T[j][0]; j++; }
    gente.push({ x: T[j][0] + a, y: T[j][2], d: T[j][3] + h1(i, 5) * (T[j][4] - T[j][3]), tr: j, T: T[j], dir: h1(i, 9) < 0.5 ? -1 : 1, tira: (i * 0.618) % 1 < M.TIRAN, arregla: (i * 0.618) % 1 > 1 - M.ARREGLAN, obra: null, sem: h1(i, 11), raf: h1(i, 13) * 1.2, tiro: null, m: null });
  }
}
/** Un cuadro. `golpes`: donde le pegaron [{x, y}] (huyen del ultimo) · `huecos`: [{x, y, r}] (no caminan por un agujero) · `rotos`: [{x, y}] las piezas fuera de servicio · `z`: a cuanto esta · `avion`: [x, y] en u o null si no hay a quien tirarle. Devuelve cuantas rafagas rozaron al avion. */
export function mueve(dt, t, z, golpes, huecos, avion, azar, rotos = []) {
  let pegan = 0; if (z > M.MIRA_Z) return pegan;
  const g = golpes.length ? golpes[golpes.length - 1] : null;
  for (const p of gente) {
    if (p.tiro && !p.tiro.ya && t - p.tiro.t >= p.tiro.T) { p.tiro.ya = true; if (avion && Math.hypot(avion[0] - p.tiro.ax, avion[1] - p.tiro.ay) < M.PEGA) pegan++; }
    if (p.tiro && t - p.tiro.t > p.tiro.T + M.RAFAGA * M.CADA) p.tiro = null;
    if (p.m) { if (!p.m.bala && !p.m.mar) p.m.mar = alturaCaido(p, t) <= 0; continue; }
    if (p.arregla && averia(p, golpes, rotos, huecos, dt)) continue;
    const cerca = g && Math.abs(p.x - g.x) < 34;
    if (p.tira && !cerca) {
      if (!avion || z < M.TIRO_Z[0] || z > M.TIRO_Z[1]) continue;
      if ((p.raf -= dt) > 0 || p.tiro) continue;
      const a = azar() * 6.283, r = M.ERRA[0] + azar() * (M.ERRA[1] - M.ERRA[0]);
      p.tiro = { t, T: Math.max(0.05, (z - 14) / M.VUELA), ya: false, ax: avion[0] + Math.cos(a) * r, ay: Math.max(1, avion[1] + Math.abs(Math.sin(a)) * r) }; p.raf = M.RAFAGA * M.CADA + M.PAUSA[0] + azar() * (M.PAUSA[1] - M.PAUSA[0]);
      continue;
    }
    if (cerca) p.dir = p.x < g.x ? -1 : 1;
    const x = p.x + p.dir * (g ? M.HUYE : M.CORRE) * (0.85 + 0.3 * p.sem) * dt;
    if (x < p.T[0] || x > p.T[1] || huecos.some(h => Math.abs(x - h.x) < h.r && Math.abs(x - h.x) < Math.abs(p.x - h.x) && h.y + h.r > p.y)) { if (cerca) p.quieto = true; else p.dir = -p.dir; continue; }
    p.quieto = false; p.x = x;
  }
  return pegan;
}
/** LA CUADRILLA DE AVERIAS: va HACIA el fuego mas cercano y le tira agua; sin fuego, suelda la pieza rota mas cercana. SOLO SE VE: ni apaga ni devuelve nada. */
function averia(p, golpes, rotos, huecos, dt) {
  const cual = l => l.reduce((m, o) => (Math.abs(o.x - p.x) < Math.abs((m || { x: 1e9 }).x - p.x) ? o : m), null), f = cual(golpes), o = f || cual(rotos); p.obra = null; if (!o || Math.abs(o.x - p.x) > 60) return false;
  const h = f && huecos.find(q => Math.abs(q.x - o.x) < q.r), lado = p.x < o.x ? -1 : 1, borde = o.x + lado * (h ? h.r : 0);   // (en un agujero abierto las llamas estan en el borde)
  const de = f ? M.LEJOS[0] + (M.LEJOS[1] - M.LEJOS[0]) * p.sem : M.TALLER, va = Math.max(p.T[0], Math.min(p.T[1], borde + lado * de)) + (borde + lado * de > p.T[1] ? -3.5 : borde + lado * de < p.T[0] ? 3.5 : 0) * p.sem, falta = va - p.x;
  p.quieto = false; p.dir = Math.sign(falta) || 1; const x = p.x + Math.sign(falta) * Math.min(Math.abs(falta), M.HUYE * dt);
  if (Math.abs(falta) > 0.3 && !huecos.some(h => Math.abs(x - h.x) < h.r && Math.abs(x - h.x) < Math.abs(p.x - h.x) && h.y + h.r > p.y)) { p.x = x; return true; }
  p.dir = -lado; p.quieto = true; if (Math.abs(borde - p.x) < 36) p.obra = { x: borde, y: Math.min(o.y, p.y + 5), agua: !!f }; return true;
}
/** Un golpe en (x, y), en metros. Devuelve cuantos cayeron: la explosion los tira al mar, la bala los deja en cubierta. */
export function alcanza(x, y, que, t) {
  let n = 0; const R = M.MATA[que] || 0;
  for (const p of gente) {
    if (p.m) continue; const dx = p.x - x, dy = p.y + 0.9 - y; if (Math.hypot(dx, dy * (que === 'bala' ? 1 : 0.6)) > R) continue;
    const f = 1 - Math.min(1, Math.abs(dx) / R), bala = que === 'bala' || que === 'seca';
    p.m = { t, bala, vx: (dx < 0 ? -1 : 1) * (4 + 7 * f + 3 * p.sem), vy: 7 + 9 * f + 3 * p.sem, mar: false }; p.tiro = null; p.obra = null; n++;
  }
  return n;
}
const G = 16;
/** A que altura sobre el agua va el que salio volando. */
export const alturaCaido = (p, t) => { const e = t - p.m.t; return p.y + p.m.vy * e - G / 2 * e * e; };
/** Donde se lo dibuja: { x, y, d (adentro del borde), giro } en metros, o null si ya lo tapo el mar. */
export function lugar(p, t) {
  if (!p.m || p.m.bala) return { x: p.x, y: p.y, d: p.d, giro: 0 };
  const y = alturaCaido(p, t); if (y <= 0) return null; const e = t - p.m.t; return { x: p.x + p.m.vx * e, y, d: p.d - 5 * e, giro: Math.sign(p.m.vx) * e * (3 + 3 * p.sem) };
}
