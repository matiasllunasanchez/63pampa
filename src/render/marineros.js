// LOS MARINEROS EN CUBIERTA (24/12/2026): la infanteria fina de siempre (assets/world/soldats/soldados_up.png) con ropa de mar. UPGRADE; sin el quedan los puntitos
// de render/blanco.js. VAN ADENTRO DE LA ESCENA DEL BUQUE (render/buques_nuevos.js `cuerpos`), parados en la cubierta de la malla y con su profundidad; aca se arma
// esa lista, y encima va solo lo que es luz: el fogonazo, los tiros y la chispa del que suelda.
import { ctx, PZ } from './ctx.js';
import { proj } from '../core/fx.js';
import { run } from '../core/run.js';
import { plane } from '../core/state.js';
import { blanco } from '../core/blanco.js';
import { BL } from '../data/blanco.js';
import { MARINEROS as M } from '../data/marineros.js';
import { PIEZAS, mallaDe } from '../data/piezas_buque.js';
import { gente, lugar } from '../core/marineros.js';
import { hojaInfanteria } from './elementos_nuevos.js';
import { ponRopa, conRopa, enLaCarga } from './buques_nuevos.js';
import { vesti } from './ropa_marino.js';

const CELDA = 192, COLS = 14, TIERRA = 8, PARADO = 9, RODILLA = 11, LADO = M.ALTO / 0.64;   // (parado, el cuerpo ocupa 0,64 del alto de la celda)
const L = { dat: new Float32Array(400 * 12), n: 0, sombras: 0 };
export const hayMarineros = () => gente.length > 0 && conRopa();
/** La hoja vestida, una vez: se lee en un lienzo aparte, no en el del juego. */
function viste() {
  if (conRopa()) return;
  const h = hojaInfanteria(); if (!h) return; const c = document.createElement('canvas'); c.width = CELDA * COLS; c.height = CELDA; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(h, 0, 0, c.width, CELDA, 0, 0, c.width, CELDA);
  for (let i = 0; i < COLS; i++) { const d = x.getImageData(i * CELDA, 0, CELDA, CELDA); vesti(d.data, CELDA, CELDA); x.putImageData(d, i * CELDA, 0); } ponRopa(c);
}
enLaCarga(viste);
const eActual = () => BL.LEN / PIEZAS[mallaDe(blanco.nombre, blanco.clase)].E;
/** Que cuadro lleva y para donde mira. */
function pose(p, t, e) {
  if (p.m) return [TIERRA, p.sem < 0.5 ? -1 : 1]; if (p.obra) return [p.obra.agua ? PARADO : RODILLA, p.dir];
  if (p.quieto || p.tira && !(blanco.marcas.length && p.quieto === false)) return [RODILLA, plane.x > BL.X + p.x * e ? 1 : -1];
  return [((Math.floor(t * 11 + p.sem * 8) % 8) + 8) % 8, p.dir];
}
const pon = (...v) => { if (L.n < 400) { L.dat.set(v, L.n * 12); L.n++; } };
/** Los cuerpos de este cuadro para la escena del buque. `k`: pixeles por unidad ahi. null si no hay o si de tan lejos no se verian. */
export function cuerposEnCubierta(k) {
  if (!gente.length) return null; if (!conRopa()) { viste(); if (!conRopa()) return null; }
  const e = eActual(), t = run.t; L.n = 0; if (k * e * M.ALTO < 0.9) return null;
  for (const p of gente) { const l = lugar(p, t); if (l && !l.giro) pon(l.x, l.y, l.d - 0.15, 1, p.m ? 2.6 : 1.7, 1.0, 0, 0, 0, 0, 0, 0); }
  L.sombras = L.n;
  for (const p of gente) {
    const l = lugar(p, t); if (!l) continue; const [col, dir] = pose(p, t, e); pon(l.x, l.y, l.d, 0, LADO, LADO, l.giro, 0, col, dir > 0 ? 1 : 0, 0, 0);
    if (p.obra && p.obra.agua) {   // (el chorro sale por fuera del costado: por adentro lo tapa la casilla)
      const x0 = l.x + p.dir * 0.8, y0 = l.y + 1.45, dx = p.obra.x - x0, dy = p.obra.y - y0, alto = Math.abs(dx) * 0.14 + 0.8, en = f => [x0 + dx * f, y0 + dy * f + 4 * alto * f * (1 - f)], N = 10;
      for (let i = 0; i < N; i++) { const a = en(i / N), b = en((i + 1.06) / N); pon(a[0], a[1], l.d + (-1 - l.d) * Math.min(1, i * 0.4), 2, b[0] - a[0], b[1] - a[1], 0.13 + 0.05 * i, 0, 0, 0, 0.05 + 0.05 * i, 0); }
      const cx = l.x - p.dir * 0.5; pon(x0, y0, l.d - 0.05, 3, cx - x0, l.y + 0.12 - y0, 0.12, 0, 0, 0, 0, 0); pon(cx, l.y + 0.1, l.d + 0.05, 3, Math.max(p.T[0], Math.min(p.T[1], l.x - p.dir * 7)) - cx, 0, 0.12, 0, 0, 0, 0, 0);
    }
  }
  return L;
}
/** Lo que es luz y va por el aire. `P(x, y, z)`: un punto del buque en pantalla · `z`: a cuanto se dibuja. */
export function drawMarineros(P, z, alfa) {
  const e = eActual(), t = run.t;
  for (const p of gente) {
    if (p.m || !(p.tiro && z > PZ) && !(p.obra && !p.obra.agua)) continue; const s = P(BL.X + p.x * e, blanco.base + p.y * e, z + p.d * e), k = s.k * e; if (k < 0.4) continue;
    const dir = pose(p, t, e)[1]; if (p.tiro) tira(p, s, k, z, e, dir, alfa, t); else suelda(s, k, dir, alfa, t, p.sem);
  }
}
function suelda(s, k, dir, alfa, t, sem) {
  if (Math.sin(t * 5 + sem * 20) < -0.3) return; const q = Math.floor(t * 30), c = s.x + dir * k * 1.1, y = s.y - k * 0.9, r = k * (0.12 + 0.1 * (q % 3)); ctx.save();
  ctx.globalAlpha = alfa * 0.3; ctx.fillStyle = '#8fc4ff'; ctx.beginPath(); ctx.arc(c, y, r * 3, 0, 7); ctx.fill(); ctx.globalAlpha = alfa; ctx.fillStyle = '#f2faff'; ctx.beginPath(); ctx.arc(c, y, r, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffc56a'; for (let i = 0; i < 4; i++) { const f = (t * 3 + i * 0.27) % 1; ctx.fillRect(c - dir * f * k * (0.4 + i * 0.2), y + f * f * k * 0.8, Math.max(0.25, k * 0.07), Math.max(0.25, k * 0.07)); } ctx.restore();
}
/** La rafaga: finita y corta, para que no se confunda con la de las piezas del buque, que es la que baja. */
function tira(p, s, k, z, e, dir, alfa, t) {
  const bx = s.x + dir * k * 1.75, by = s.y - k * 1.5, T = p.tiro.T, a = [BL.X + p.x * e, blanco.base + (p.y + 1.5) * e];
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < M.RAFAGA; i++) {
    const d = t - p.tiro.t - i * M.CADA; if (d < 0) break;
    if (d < 0.045) { const r = Math.max(0.4, k * 0.32); ctx.globalAlpha = alfa * 0.95; ctx.fillStyle = '#ffe2a0'; ctx.beginPath(); ctx.moveTo(bx + dir * r * 2.1, by); ctx.lineTo(bx + dir * r * 0.4, by - r * 0.7); ctx.lineTo(bx - dir * r * 0.3, by); ctx.lineTo(bx + dir * r * 0.4, by + r * 0.7); ctx.closePath(); ctx.fill(); }
    const f = d / T, en = q => proj(a[0] + (p.tiro.ax - a[0]) * q, a[1] + (p.tiro.ay - a[1]) * q, z + (PZ * 0.7 - z) * q); if (f >= 1) continue;
    const A = en(f), B = en(Math.max(0, f - 0.08)); ctx.globalAlpha = alfa * 0.95; ctx.strokeStyle = '#ffc48f'; ctx.lineWidth = Math.max(0.5, Math.min(1, A.k * 0.1)); ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
  }
  ctx.restore();
}
