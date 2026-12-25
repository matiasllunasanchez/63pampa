// LOS DIBUJOS DEL MODO DALTONICO (25/12/2026, core/daltonico.js): lo mismo que dice el color, dicho con una forma.
import { ctx } from './ctx.js';
import { DAL_COL } from '../core/daltonico.js';
import { dibHundido, luz } from './caja_reloj.js';

const TAU = Math.PI * 2;
/** El signo de cada aviso, centrado en 0,0 y de 2 de radio: `radar` te ven (la pantallita con su barrido), `suelta` la altura de soltar (flecha), `mal` peligro. */
export function signo(g, id, col) {
  g.fillStyle = g.strokeStyle = col;
  if (id === 'radar') { g.lineWidth = 0.42; g.beginPath(); g.arc(0, 0, 1.75, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1.75, -Math.PI * 0.62, -Math.PI * 0.12); g.closePath(); g.fill(); g.beginPath(); g.arc(-0.7, 0.65, 0.36, 0, TAU); g.fill(); return; }
  if (id === 'suelta') { g.beginPath(); for (const [x, y] of [[-0.6, -1.9], [0.6, -1.9], [0.6, -0.1], [1.75, -0.1], [0, 1.95], [-1.75, -0.1], [-0.6, -0.1]]) g.lineTo(x, y); g.closePath(); g.fill(); return; }
  g.fillRect(-0.45, -1.85, 0.9, 2.35); g.fillRect(-0.45, 1, 0.9, 0.9);
}
const COL = { radar: DAL_COL.radar, suelta: '#e8a33d', mal: DAL_COL.peligro };
/** LA LAMPARITA DEL ALTIMETRO, en el lugar del tornillo de arriba a la derecha: un hueco en la chapa con su aro, el signo adentro y el vidrio. */
export const LAMP = { R: 2.85, DESDE: 3.05 };
export function lampDal(x, y, L, id, horno) {
  const { R, DESDE } = LAMP, m = 1.2, s = 2 * (R + m), im = horno('dal:' + id, s, s, (g, k) => {
    const c = R + m, disco = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(c, c, r, 0, TAU); g.fill(); };
    g.save(); g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 0.9 * k; g.shadowOffsetX = 0.2 * k; g.shadowOffsetY = 0.4 * k; disco(R, '#14181a'); g.restore();
    disco(R, luz(g, s, ['#b9c0c2', '#6a7276', '#23292c'])); disco(R - 0.4, luz(g, s, ['#0a0c0d', '#2b3235', '#7e878b'])); disco(R - 0.6, '#090c0e');
    g.save(); g.beginPath(); g.arc(c, c, R - 0.6, 0, TAU); g.clip();
    if (id) { const h = g.createRadialGradient(c, c, 0.3, c, c, R - 0.4); h.addColorStop(0, COL[id] + '30'); h.addColorStop(1, COL[id] + 'c0'); g.fillStyle = h; g.fillRect(0, 0, s, s); }
    g.translate(c, c); if (id) { g.shadowColor = '#000'; g.shadowBlur = 0.5 * k; g.scale(1.1, 1.1); signo(g, id, '#ffffff'); } g.restore();
    dibHundido(g, k, s, q => { q.moveTo(c + R - 0.6, c); q.arc(c, c, R - 0.6, 0, TAU); }, id ? 0.15 : 0.9);
    g.save(); g.beginPath(); g.arc(c, c, R - 0.6, 0, TAU); g.clip(); g.fillStyle = 'rgba(255,255,255,0.14)'; g.beginPath(); g.ellipse(c - 0.6, c - 1.5, 2, 0.9, -0.5, 0, TAU); g.fill(); g.restore();
  });
  if (im) ctx.drawImage(im, x + L - DESDE - R - m, y + DESDE - R - m, s, s);
}
/** LA LUZ DE LA CHANCHA (25/12, el autor: "el indicador de altura tiene una luz arriba a la derecha que me parece bien; deberia tener el mismo indicador la
 *  chancha en la parte de la gasolina"): la misma lamparita —hueco, aro, vidrio—, en su lugar de siempre. `R` = el aro que se llena; `col`, prendida. */
export function lampCh(x, y, R, col, horno) {
  const c = R + 2, s = 2 * c, im = horno('lampch:' + R + ':' + (col || ''), s, s, (g, k) => {
    const disco = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(c, c, r, 0, TAU); g.fill(); };
    g.save(); g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 0.9 * k; g.shadowOffsetX = 0.2 * k; g.shadowOffsetY = 0.4 * k; disco(R + 1, '#14181a'); g.restore();
    disco(R + 1, luz(g, s, ['#b9c0c2', '#6a7276', '#23292c'])); disco(R + 0.62, '#090c0e');
    if (col) { const h = g.createRadialGradient(c, c, 0.3, c, c, R + 0.6); h.addColorStop(0, col + '18'); h.addColorStop(1, col + '80'); disco(R + 0.6, h); }
    dibHundido(g, k, s, q => { q.moveTo(c + R + 0.6, c); q.arc(c, c, R + 0.6, 0, TAU); }, col ? 0.15 : 0.9);
    g.save(); g.beginPath(); g.arc(c, c, R + 0.6, 0, TAU); g.clip(); g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.ellipse(c - 0.6, c - 1.7, 2.1, 0.9, -0.5, 0, TAU); g.fill(); g.restore();
  });
  if (im) ctx.drawImage(im, x - c, y - c, s, s);
}
/** EL PELIGRO EN DIENTES, por el borde de la escala: se lee sin el color. `d`..`h` = el tramo, 0..1. */
export function dientes(g, cx, cy, r, ang, d, h) {
  const a0 = ang(Math.max(0, d)), a1 = ang(Math.min(1, h)), n = Math.max(2, Math.round((a1 - a0) * r / 1.35)), p = (a, q) => [cx + Math.cos(a) * q, cy + Math.sin(a) * q];
  g.fillStyle = DAL_COL.peligro; g.beginPath();
  for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; g.moveTo(...p(a, r + 0.6)); g.lineTo(...p((a + b) / 2, r - 1.9)); g.lineTo(...p(b, r + 0.6)); }
  g.closePath(); g.fill();
}
/** El blanco del Exocet: un ROMBO, para no confundirlo con la flecha del objetivo. (x, y) = la punta de afuera, `a` = su angulo. */
export function rombo(g, x, y, a, l, w) {
  const c = Math.cos(a), s = Math.sin(a); g.beginPath(); g.moveTo(x, y); g.lineTo(x - c * l / 2 - s * w, y - s * l / 2 + c * w); g.lineTo(x - c * l, y - s * l); g.lineTo(x - c * l / 2 + s * w, y - s * l / 2 - c * w); g.closePath(); g.fill();
}
/** SOBRE LA LAMPARITA DE LA ESCUADRILLA: con fallas, un "!"; en cola o en el taller, una raya. El sano no lleva nada. */
export function signoFila(x, y, que) {
  if (!que) return; const r = (w, h, dy = 0) => ctx.fillRect(x - w / 2, y - h / 2 + dy, w, h);
  for (const [e, c] of [[0.32, '#0a0c0e'], [0, '#ffffff']]) { ctx.fillStyle = c; if (que === 'falla') { r(0.62 + e * 2, 1.7 + e * 2, -0.55); r(0.62 + e * 2, 0.62 + e * 2, 1.15); } else r(2 + e * 2, 0.62 + e * 2); }
}
/** ¡SOLTÁ!: cuatro flechas que se cierran sobre el blanco. `r0` = donde quedan las puntas; `ry` aplasta la vuelta (el aro acostado sobre el agua). */
export function flechasSolta(cx, cy, r0, a, t, ry = 1, l = 5) {
  const v = (t * 2.2) % 1, d = r0 + 3 * (1 - v) * (1 - v); ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round'; ctx.lineWidth = 1.1; ctx.strokeStyle = '#04121c'; ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(q), s = Math.sin(q), P = (u, w) => [cx + c * u - s * w, cy + (s * u + c * w) * ry]; ctx.beginPath(); ctx.moveTo(...P(d, 0)); ctx.lineTo(...P(d + l, -l * 0.58)); ctx.lineTo(...P(d + l, l * 0.58)); ctx.closePath(); ctx.stroke(); ctx.fill(); }
  ctx.restore();
}
