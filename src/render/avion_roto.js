// EL AVION QUE SE PARTE (23/12, UPGRADE, pieza `fuego`; el autor: "si colisiona un ala, romper esa ala, y asi"). SOLO DIBUJO: que se rompio y como
// cae lo dice core/fx.js (`arrastrar`, `rompeParte`) con lo que anota core/rotura.js.
//
// No hay hoja nueva: se corta LA MISMA del avion que venias volando, con un borde de chapa rasgada. Lo que falta de un lado es, exacto, el pedazo
// que sale volando del otro. Se arma una vez por rotura en un lienzo aparte (el del juego no se lee nunca) y despues es una imagen mas.
import { ctx, SC, PZ } from './ctx.js';
import { proj } from '../core/fx.js';
import { PLANES, SHEET_FW, SHEET_FH, SHEET_NF } from '../data/planes.js';
import { PLANE_SCALE } from './plane.js';
import { dibujaHoja } from './cuadro.js';
import { estampaAvion } from './aviones_nuevos.js';

const h1 = (s, i) => { const x = Math.sin(s * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); };
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const armados = new WeakMap();   // objeto → { v, cv }

/** El avion entero, derecho, en un lienzo (`hoja`: la que venias volando, con la pintura del piloto); y donde esta su dibujo: punta a punta, el alto y la linea de las alas. */
function entero(look) {
  const L = look || {}, pl = PLANES[L.sel] || PLANES[0], hoja = L.hoja; if (!pl || !hoja) return null;
  const e = 2 * SC, w = SHEET_FW * PLANE_SCALE * (pl.escala || 1), h = SHEET_FH * PLANE_SCALE * (pl.escala || 1), W = Math.ceil(w * e), H = Math.ceil(h * e), k = pl.px || 1;
  const cv = lienzo(W, H), g = cv.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
  const q = [(SHEET_NF - 1) / 2 * SHEET_FW * k, SHEET_FH * k, SHEET_FW * k, SHEET_FH * k]; if (!estampaAvion(g, hoja, ...q, W, H)) dibujaHoja(g, hoja, ...q, 0, 0, W, H);
  let D; try { D = g.getImageData(0, 0, W, H).data; } catch (x) { return null; }
  let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (D[(y * W + x) * 4 + 3] > 120) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0) return null;
  const cx = W / 2, media = (x1 - x0) / 2; let sy = 0, n = 0; for (let y = 0; y < H; y++) for (const m of [-0.86, 0.86]) if (D[(y * W + Math.round(cx + m * media)) * 4 + 3] > 120) { sy += y; n++; }
  return { cv, w, h, W, H, e, cx, media, y0, y1, ala: n ? sy / n : (y0 + y1) / 2 };
}
/** El recorte de un ala: de la linea rasgada hacia la punta, y solo a la altura del ala (el timon de profundidad, que va mas arriba, queda). */
function zonaAla(g, E, lado, corte, sem) {
  const x = E.cx + lado * E.media * corte, techo = E.ala - E.media * 0.13, n = 9, d = E.media * 0.075; g.beginPath(); g.moveTo(E.cx + lado * E.media * 1.3, techo - (corte > 0.62 ? E.media * 0.1 : 0));
  for (let i = 0; i <= n; i++) g.lineTo(x + (h1(sem, i) - 0.5) * 2 * d + lado * (i / n - 0.5) * d, techo + (E.H - techo) * Math.pow(i / n, 1.6)); g.lineTo(E.cx + lado * E.media * 1.3, E.H); g.closePath();
}
function zonaCola(g, E, sem) {
  const alto = E.ala - E.y0, y = E.y0 + alto * 0.42, m = E.media * 0.75, n = 12; g.beginPath(); g.moveTo(E.cx - m, 0);
  for (let i = 0; i <= n; i++) g.lineTo(E.cx - m + 2 * m * i / n, y + (h1(sem, i) - 0.5) * alto * 0.24); g.lineTo(E.cx + m, 0); g.closePath();
}
/** La chapa rasgada: el borde quemado, el filo claro y unas brasas. Solo encima de lo que quedo dibujado. */
function borde(g, E, traza) {
  g.globalCompositeOperation = 'source-atop'; g.lineJoin = 'bevel';
  for (const [w, c] of [[0.17, 'rgba(18,15,14,.55)'], [0.09, 'rgba(14,12,12,.95)'], [0.03, '#ff8a35']]) { traza(); g.lineWidth = E.media * w; g.strokeStyle = c; g.stroke(); }
  g.globalCompositeOperation = 'source-over';
}
function arma(o) {
  const E = entero(o.look); if (!E) return null; const g = E.cv.getContext('2d'), sem = o.semR || 1;
  const cortes = []; if (o.trozo) cortes.push(o.trozo === 'cola' ? () => zonaCola(g, E, sem) : () => zonaAla(g, E, o.trozo, o.corte, sem));
  else { const r = o.roto; if (r.izq) cortes.push(() => zonaAla(g, E, -1, r.izq, sem)); if (r.der) cortes.push(() => zonaAla(g, E, 1, r.der, sem + 5)); if (r.cola) cortes.push(() => zonaCola(g, E, sem)); }
  for (const z of cortes) { z(); g.globalCompositeOperation = o.trozo ? 'destination-in' : 'destination-out'; g.fillStyle = '#000'; g.fill(); borde(g, E, z); }
  if (!o.trozo && o.roto.trompa) { g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(16,14,14,${0.25 + h1(sem, i) * 0.4})`; const q = E.media * (0.05 + h1(sem, i + 40) * 0.1); g.fillRect(Math.round(E.cx + (h1(sem, i + 9) - 0.5) * E.media * 0.7), Math.round(E.ala + (h1(sem, i + 70) - 0.6) * E.media * 0.5), q, q * 0.6); } g.globalCompositeOperation = 'source-over'; }
  // el pedazo gira por su propio medio, no por el del avion
  E.px = o.trozo && o.trozo !== 'cola' ? E.cx + o.trozo * E.media * (o.corte + 1) / 2 : E.cx; E.py = o.trozo === 'cola' ? E.y0 + (E.ala - E.y0) * 0.2 : o.trozo ? E.ala : E.H / 2;
  return E;
}
function imagen(o) { const v = o.rotoV || 0; let a = armados.get(o); if (!a || a.v !== v) armados.set(o, a = { v, E: arma(o) }); return a.E; }
/** El avion con lo que le falta. El contexto ya viene corrido y girado. Devuelve false si no hay nada roto (va la hoja entera). */
export function avionRoto(o, f) {
  const r = o.roto; if (!r || !(r.izq || r.der || r.cola || r.trompa)) return false;
  const E = imagen(o); if (!E) return false; ctx.drawImage(E.cv, -E.w / 2 * f, -E.h / 2 * f, E.w * f, E.h * f); return true;
}
/** El pedazo que salio volando: el ala o la cola, dando vueltas; de canto se afina. */
export function drawTrozo(o) {
  const E = imagen(o), s = proj(o.x, o.y, o.z); if (!E || s.k <= 0 || o.z < 3) return;
  const f = Math.min(4, s.k / proj(0, 0, PZ).k), quieto = o.quieto ? 0 : 1, a = Math.min(1, (o.vida - o.chunkT) / 0.6, (o.z - 3) / 5), liso = ctx.imageSmoothingEnabled; if (a <= 0) return;
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = a; ctx.translate(s.x, s.y); ctx.rotate(o.spin); ctx.scale(1, quieto ? 0.45 + 0.55 * Math.abs(Math.cos(o.spin * 1.7)) : 0.5);
  ctx.drawImage(E.cv, -E.px / E.e * f, -E.py / E.e * f, E.w * f, E.h * f); ctx.restore(); ctx.imageSmoothingEnabled = liso; ctx.globalAlpha = 1;
}
