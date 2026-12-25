// LO QUE SE ROMPE DEL BUQUE (24/12/2026; la tabla y el pedido, en data/piezas_buque.js). El golpe dice que piezas se sueltan y como: se doblan, caen a
// lo largo, se van por la borda o salen volando. UNA SOLA CUENTA de donde esta cada una (`pose`): la leen el dibujo (render/buques_nuevos.js) y el
// choque (core/blanco.js `altoEn`): lo que se ve es lo que se toca. No baja la vida del buque: eso lo decide la bomba.
import { PIEZAS, ROMPE_R, mallaDe } from '../data/piezas_buque.js';

const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const G = 21;   // m/s2: el doble de la de verdad, como todo lo que cae en el juego
export const piezasDe = (nombre, clase) => PIEZAS[mallaDe(nombre, clase)];

/** UN GOLPE en (x, y), en metros del buque. `que`: 'bomba' | 'exocet' | 'avion' | 'seca'. Agrega a `rotas` (una por pieza, asi que tiene techo) y
 *  devuelve cuantas solto. Cada una: { i, modo, t, s, dir, th, th0, v, w, agua }. */
export function rompe(rotas, D, x, y, que, t) {
  const R = ROMPE_R[que], sem = Math.round(x * 131 + y * 977) + 7; let n = 0;
  const lejos = q => Math.hypot(Math.max(0, Math.abs(x - q.x) - q.ancho), Math.max(0, q.corte - y, y - q.tope));
  const suelta = (i, d) => {
    const q = D.piezas[i], ya = rotas.find(r => r.i === i); if (ya && ya.modo !== 'dobla') return;
    const a = h1(sem, i), b = h1(sem + 1, i), c = h1(sem + 2, i), L = q.tope - q.corte, dir = Math.abs(q.x - x) > 1.5 ? Math.sign(q.x - x) : a < 0.5 ? -1 : 1;
    let modo;
    if (que === 'seca' || d > R * 0.5) modo = q.tipo === 'nave' || q.tipo === 'carga' || q.tipo === 'bote' ? (d > R * 0.5 ? null : 'mar') : 'dobla';
    else if (q.tipo === 'radar') modo = a < 0.7 ? 'vuela' : 'mar'; else if (q.tipo === 'bote' || q.tipo === 'carga' || q.tipo === 'nave') modo = a < 0.75 ? 'vuela' : 'mar';
    else if (q.tipo === 'chimenea') modo = que === 'exocet' || (que === 'bomba' && a < 0.4) ? 'vuela' : a < 0.7 ? 'cae' : 'mar';
    else modo = a < 0.22 && que !== 'avion' ? 'vuela' : a < 0.66 ? 'cae' : 'mar';
    if (!modo || (ya && modo === 'dobla')) return;
    if (modo === 'mar' && q.z > 5) modo = q.tipo === 'nave' ? 'vuela' : 'cae';   // (la isla esta del lado de alla: de costado caeria sobre la pista)
    // hasta donde baja: contra la pieza de al lado si esta entera, o acostada
    let th = modo === 'dobla' ? (q.tipo === 'chimenea' ? 0.16 + 0.16 * b : 0.35 + 0.55 * b) : 1.42 + 0.1 * b;
    if (modo === 'cae') D.piezas.forEach((v, j) => { if (j === i || v.sobre === i || v.mats || rotas.some(r => r.i === j)) return; const e = (v.x - q.x) * dir - v.ancho; if (e > 0 && e < L && v.tope > q.corte) th = Math.min(th, Math.max(0.5, Math.atan2(e, v.tope - q.corte))); });
    const r = { i, modo, t, s: sem + i * 17, dir, th, th0: ya ? ya.th : 0, v: [dir * (20 + 16 * b), 30 + 12 * c, a < 0.5 ? -(9 + 8 * b) : 9 + 8 * c], w: [(b - 0.5) * 7, (c - 0.5) * 4, -dir * (1.5 + 3.5 * a)], agua: -1 };
    if (q.z > 5) r.v[2] = -(2 + 6 * b);
    if (ya) rotas.splice(rotas.indexOf(ya), 1); rotas.push(r); n++;
    if (modo === 'vuela' || modo === 'mar') for (let k = 1; k < 360; k++) { const p = pose(r, q, k / 60) || pose(r, q, (k - 1) / 60), c0 = pasa(p, q.x, q.corte + L * 0.5, q.z); if (c0[1] < 0 || !pose(r, q, k / 60)) { r.agua = k / 60; r.ax = c0[0]; r.az = c0[2]; break; } }
    // lo que llevaba encima: si el palo se dobla o cae va con el; si vuela, cada uno por su lado
    if (modo === 'vuela' || modo === 'mar') D.piezas.forEach((v, j) => { if (v.sobre === i) suelta(j, 0); });
  };
  D.piezas.forEach((q, i) => { if (q.sobre >= 0 && rotas.some(r => r.i === q.sobre && r.modo !== 'dobla')) return; const d = lejos(q); if (d < R) suelta(i, d); });
  return n;
}

/** ¿El golpe dio en una pieza que se rompe y no en el buque? Devuelve su `corte` (metros), o -1. (Una bomba no se queda clavada en un palo.) */
export function enPieza(rotas, D, x, y) { for (let i = 0; i < D.piezas.length; i++) { const q = D.piezas[i]; if (!q.mats && y > q.corte && Math.abs(x - q.x) < q.ancho + D.E / 40 && !rotas.some(r => r.i === i)) return q.corte; } return -1; }
/** Y CUAL ROMPIO, para el texto (24/12, el autor: "Sí, cambialo"): el tipo de la pieza que se solto en `t` mas cerca de (x, y), o null si no se solto
 *  ninguna. Entre dos encimadas (el radar sobre su palo, la chimenea al lado), la que tiene el centro mas cerca. */
export function queRompio(rotas, D, x, y, t) {
  let tipo = null, mejor = Infinity;
  for (const r of rotas) { const q = D.piezas[r.i]; if (r.t !== t || q.mats) continue;
    const c = Math.hypot(Math.max(0, Math.abs(x - q.x) - q.ancho), Math.max(0, q.corte - y, y - q.tope)) * 10 + Math.abs(x - q.x) / q.ancho + Math.abs(y - (q.corte + q.tope) / 2) / (q.tope - q.corte); if (c < mejor) { mejor = c; tipo = q.tipo; } }
  return tipo;
}

const rot = (ax, a) => { const c = Math.cos(a), s = Math.sin(a); return ax === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : ax === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1]; };
const por = (A, B) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]); return o; };
const CAE_T = 1.15, MAR_T = 0.85;
/** DONDE ESTA una pieza a `e` s de soltarse: { m: giro 3x3 por filas, o: pivote, d: corrimiento } o null si ya se la trago el mar. */
export function pose(r, q, e) {
  const L = q.tope - q.corte; e = Math.max(0, e);
  if (r.modo === 'dobla') { const a = r.th * (1 - Math.exp(-5 * e) * Math.cos(11 * e)); return { m: rot(2, -r.dir * a), o: [q.x, q.corte, q.z], d: [0, 0, 0], a }; }
  if (r.modo === 'cae') { const k = Math.min(1, e / CAE_T), f = e > CAE_T ? 1 - 0.05 * Math.exp(-6 * (e - CAE_T)) * Math.abs(Math.sin(9 * (e - CAE_T))) : k * k, a = r.th0 + (r.th - r.th0) * f; return { m: rot(2, -r.dir * a), o: [q.x, q.corte, q.z], d: [0, 0, 0], a }; }
  if (r.modo === 'mar') {   // se vuelca hacia el que mira, se arranca y se va al agua
    const k = Math.min(1, e / MAR_T), f = Math.max(0, e - MAR_T), a = 1.25 * k * k + 2.2 * f; const d = [r.dir * 2 * f, -(3 + 0.5 * G * f) * f, -(1.2 * e + 11 * f)]; if (q.corte + d[1] < -L * 1.4 - 3) return null;
    return { m: rot(0, -a), o: [q.x, q.corte, q.z], d, a: Math.min(1.5, a) };
  }
  const d = [r.v[0] * e, r.v[1] * e - 0.5 * G * e * e, r.v[2] * e]; if (q.corte + L / 2 + d[1] < -L * 0.7 - 3) return null;
  return { m: por(rot(2, r.w[2] * e), rot(0, r.w[0] * e)), o: [q.x, q.corte + L / 2, q.z], d, a: 1.5 };
}
/** Un punto de la pieza (en metros), ya movido. */
export function pasa(p, x, y, z) { const a = x - p.o[0], b = y - p.o[1], c = z - p.o[2], m = p.m; return [p.o[0] + p.d[0] + m[0] * a + m[1] * b + m[2] * c, p.o[1] + p.d[1] + m[3] * a + m[4] * b + m[5] * c, p.o[2] + p.d[2] + m[6] * a + m[7] * b + m[8] * c]; }
/** La rotura que manda sobre la pieza `i`: la suya, o la del palo que la lleva. */
export function rotaDe(rotas, D, i) {
  const r = rotas.find(q => q.i === i); if (D.piezas[i].sobre < 0 || (r && r.modo !== 'dobla')) return r;
  return rotas.find(q => q.i === D.piezas[i].sobre && (q.modo === 'dobla' || q.modo === 'cae')) || r;
}

/** EL ALTO QUE QUEDA en `x` (metros), si el buque entero tenia `h`: sin lo que se fue, y con lo que quedo caido o doblado. */
export function altoRoto(rotas, D, x, h, t) {
  if (!rotas.length || h < 0) return h; const AIRE = D.E / 40; let corte = -1, otras = 0, mas = 0;
  D.piezas.forEach((q, i) => {
    const r = rotaDe(rotas, D, i), cae = Math.abs(x - q.x) <= q.ancho + AIRE; if (!r) { if (cae) otras = Math.max(otras, q.tope); return; }
    const pie = q.sobre >= 0 && rotas.some(o => o.i === q.sobre) ? q.sobre : r.i;   // (el radar sin su palo no deja pie en el aire)
    if (cae) corte = Math.max(corte, D.piezas[pie].corte);
    const b = D.piezas[r.i], e = t - r.t; if (r.modo === 'vuela') return; const p = pose(r, b, e); if (!p) return;
    if (r.modo === 'mar') { if (cae && e < MAR_T) mas = Math.max(mas, b.corte + (q.tope - b.corte) * Math.cos(p.a)); return; }
    // la linea que quedo inclinada: del pivote a la punta, con su medio grueso
    const Lx = (q.tope - b.corte) * Math.sin(p.a), s = (x - b.x) * r.dir, g = Math.min(3, q.ancho * 0.45) * Math.sin(p.a); if (s >= -q.ancho * 0.5 * Math.cos(p.a) - 0.5 && s <= Lx + 1) mas = Math.max(mas, b.corte + Math.max(0, Math.min(1, Lx > 0.1 ? s / Lx : 1)) * (q.tope - b.corte) * Math.cos(p.a) + g);
  });
  return Math.max(corte < 0 ? h : Math.min(h, Math.max(corte, otras)), mas);
}
