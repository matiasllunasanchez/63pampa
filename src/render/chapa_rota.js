// LA CHAPA ROTA (24/12/2026, el autor: "el texto de escuadrilla con fallas no me gusta mucho, qe sea una chapa rota y oxicdada de avion con la
// letra de pintura gastada"): los avisos de fallas van pintados en un pedazo de fuselaje arrancado — borde desgarrado, remaches que faltan, oxido
// que chorrea y agujeros—. Los pone core/cartel.js con `chapa`; el lugar y la entrada, render/hud.js drawAvisoChapa.
//
// Va HORNEADA: una hoja por texto y por luz (dia o noche), en un lienzo aparte; por cuadro solo se pega.
import { ctx, avisoFont, menuFont } from './ctx.js';
import { cfg } from '../core/state.js';
import { esNoche } from '../data/noche.js';
import { saltar } from './nombres.js';

const T = 9.6, S = 5.2, PX = 9, H1 = 18, H2 = 24, M = 3, MAX = 118, GR = 1 / 3;   // letra del titulo y del renglon, aire a los costados, altos, margen de la hoja, grano
const azar = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
const hojas = new Map(); let escala = 0;

/** Cuanto mide la chapa de `tit` y `sub`. */
export function medir(tit, sub) {
  ctx.font = avisoFont(T); const wT = ctx.measureText(tit).width; let wS = 0;
  if (sub) { ctx.font = menuFont(S); wS = ctx.measureText(sub).width; }
  return { w: Math.min(MAX, Math.ceil(Math.max(wT, wS) + 2 * PX)), h: sub ? H2 : H1 };
}
/** El contorno: derecho donde la chapa estaba cortada, a dientes donde se arranco (el costado izquierdo y la punta de abajo a la derecha). */
function contorno(w, h, r) {
  const p = [], j = a => (r() - 0.5) * a;
  for (let x = 3; x < w - 1; x += 3 + r() * 4) p.push([x, 0.5 + j(0.5) + (r() < 0.12 ? 0.9 : 0)]);
  p.push([w - 0.6, 0.9], [w - 0.5 + j(0.4), h * 0.3], [w - 0.7, h * 0.55]);
  for (let i = 0; i <= 5; i++) p.push([w - 0.8 - i * 2 - (i % 2 ? 0 : 1.5 * r()), h * 0.6 + i * (h * 0.37 / 5) + (i % 2 ? -1.3 : 0.5)]);
  for (let x = w - 14; x > 5; x -= 3 + r() * 4) p.push([x, h - 0.6 - j(0.5) - (r() < 0.15 ? 1.1 : 0)]);
  const n = Math.round(h / 1.9); for (let i = 0; i <= n; i++) p.push([(i % 2 ? 0.2 : 2) + r() * 1.7, h - 1 - i * (h - 2) / n]);
  return p;
}
const traza = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
/** Una mancha de oxido: granos sueltos, mas juntos en el medio. */
function oxido(g, r, cx, cy, rx, ry, n) {
  const C = ['#5a2a12', '#7d3b17', '#9c4e1e', '#b4642a', '#3b1d10'];
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, d = Math.pow(r(), 0.75); g.globalAlpha = 0.35 + r() * 0.5; g.fillStyle = C[Math.floor(r() * C.length)];
    g.fillRect(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, GR * (1 + Math.floor(r() * 3)), GR * (1 + Math.floor(r() * 2)));
  }
  g.globalAlpha = 1;
}
function dibuja(g, tit, sub, w, h, noche, sem, lienzo) {
  const r = azar(sem), p = contorno(w, h, r);
  g.save(); g.translate(0.7, 1); traza(g, p); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fill(); g.restore();
  g.save(); traza(g, p); g.clip();
  // la pintura de siempre, comida por el sol
  const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#6b7264'); l.addColorStop(0.5, '#575e51'); l.addColorStop(1, '#434939'); g.fillStyle = l; g.fillRect(0, 0, w, h);
  for (let i = w * h * 1.5; i > 0; i--) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.09)'; g.fillRect(r() * w, r() * h, GR, GR); }
  for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(186,190,184,0.5)'; g.fillRect(r() * w, r() * h, 1 + r() * 4, GR); }   // rayones: el metal pelado
  // el oxido entra por los bordes y chorrea de los remaches
  for (const [x, y] of p) oxido(g, r, x, y, 2.4 + r() * 3.4, 1.6 + r() * 2.2, 60);
  oxido(g, r, w * 0.03, h * 0.6, 8, h * 0.5, 420); oxido(g, r, w * 0.97, h * 0.8, 10, h * 0.45, 420); oxido(g, r, w * (0.3 + r() * 0.4), h, 15, 4.4, 420);
  for (let i = 0; i < w / 16; i++) oxido(g, r, r() * w, r() * h, 2 + r() * 5, 1.2 + r() * 2.4, 60);   // …y picaduras sueltas en el medio
  for (const y of [2.5, h - 2.7]) for (let x = 6; x < w - 5; x += 6.4) {
    if (y > 5 && x > w - 14) continue;
    const falta = r() < 0.2, chorro = 2 + r() * 5;
    if (r() < 0.6) for (let i = 0; i < chorro * 7; i++) { g.globalAlpha = 0.5 * (1 - i / (chorro * 7)); g.fillStyle = r() < 0.5 ? '#7d3b17' : '#5a2a12'; g.fillRect(x - 0.4 + r() * 0.8, y + i / 7, GR, GR); }
    g.globalAlpha = 1; g.fillStyle = falta ? '#140d08' : 'rgba(0,0,0,0.5)'; g.beginPath(); g.arc(x + 0.12, y + 0.14, falta ? 0.62 : 0.72, 0, 6.283); g.fill();
    if (!falta) { g.fillStyle = '#8b8f86'; g.beginPath(); g.arc(x, y, 0.52, 0, 6.283); g.fill(); g.fillStyle = 'rgba(235,238,230,0.75)'; g.fillRect(x - 0.33, y - 0.33, GR, GR); }
  }
  g.restore();
  // el canto: claro arriba, oscuro abajo, y el metal vivo en lo desgarrado
  g.save(); traza(g, p); g.clip(); g.lineWidth = 0.9; g.strokeStyle = 'rgba(0,0,0,0.55)'; g.translate(-0.3, -0.35); traza(g, p); g.stroke(); g.translate(0.6, 0.7); g.lineWidth = 0.6; g.strokeStyle = 'rgba(214,214,200,0.55)'; traza(g, p); g.stroke(); g.restore();
  // los agujeros: el borde doblado y nada atras
  for (const [x, y, q] of [[w - 5.2, h * 0.36, 1.25], [4.9, h * 0.3, 0.85]]) {
    const b = d => { g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, z = q * d * (0.8 + 0.4 * ((i * 7) % 5) / 4); g.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z); } g.closePath(); };
    b(1.75); g.fillStyle = 'rgba(40,20,10,0.75)'; g.fill(); b(1.35); g.fillStyle = '#b3b3a6'; g.fill(); g.save(); g.globalCompositeOperation = 'destination-out'; b(1); g.fillStyle = '#000'; g.fill(); g.restore();
  }
  if (noche) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(10,12,20,0.36)'; g.fillRect(-M, -M, w + 2 * M, h + 2 * M); g.restore(); }
  // LA LETRA: pintada con plantilla en su propia hoja, y ahi se le salta la pintura
  const q = lienzo(), a = q.g, cx = w / 2 + 0.3;
  a.textAlign = 'center'; a.fillStyle = noche ? '#e0ad45' : '#f0bd48'; a.font = avisoFont(T); a.fillText(tit, cx, sub ? 12.2 : h / 2 + 3.3, w - 2 * PX + 4);
  if (sub) { a.fillStyle = noche ? '#cfc8b6' : '#ece6d2'; a.font = menuFont(S); a.fillText(sub, cx, 18.9, w - 2 * PX + 4); }
  saltar(a, PX - 3, 3, w - 2 * PX + 6, sub ? 10 : h - 6, w * 8, sem + 5);
  if (sub) saltar(a, PX - 3, 14, w - 2 * PX + 6, 6, w * 2.6, sem + 9);
  a.save(); a.globalCompositeOperation = 'destination-out'; const m = azar(sem + 21);   // …y unas cascaras grandes, solo en el titulo
  for (let i = 0; i < w / 3.6; i++) { a.fillStyle = 'rgba(0,0,0,0.85)'; const x = PX + m() * (w - 2 * PX), y = 5 + m() * 8; for (let j = 0; j < 5; j++) a.fillRect(x + m() * 1.1, y + m() * 0.9, GR * (1 + m() * 1.6), GR); }
  a.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.45; g.globalCompositeOperation = 'source-atop'; g.filter = 'brightness(0)'; g.drawImage(q.c, 1, 1); g.filter = 'none'; g.globalAlpha = 1; g.drawImage(q.c, 0, 0); g.restore();
}
/** La chapa con su texto, con la esquina en (x, y). `m` = lo que dio `medir`. */
export function dibujar(tit, sub, x, y, { w, h }) {
  const k = ctx.getTransform().a || 1, noche = esNoche(cfg.sky);
  if (Math.abs(k - escala) > 1e-4) { hojas.clear(); escala = k; }
  const id = [tit, sub, w, noche].join('|'); let c = hojas.get(id);
  if (c === undefined) {
    c = null; if (hojas.size > 12) hojas.clear();
    try {
      const lienzo = () => { const l = document.createElement('canvas'); l.width = Math.ceil((w + 2 * M) * k); l.height = Math.ceil((h + 2 * M) * k); const g = l.getContext('2d'); g.scale(k, k); g.translate(M, M); return { c: l, g }; };
      const { c: l, g } = lienzo(); let sem = 17; for (const q of tit) sem = (sem * 31 + q.charCodeAt(0)) % 99991;
      dibuja(g, tit, sub, w, h, noche, sem + 1, lienzo); c = l;
    } catch { c = null; }
    hojas.set(id, c);
  }
  if (c) { const al = v => Math.round(v * k) / k; ctx.drawImage(c, al(x - M), al(y - M), c.width / k, c.height / k); return; }
  // (sin horno: lisa)
  ctx.fillStyle = '#5d6356'; ctx.fillRect(x, y, w, h); ctx.textAlign = 'center'; ctx.fillStyle = '#f0bd48'; ctx.font = avisoFont(T); ctx.fillText(tit, x + w / 2, y + 12, w - 6);
  if (sub) { ctx.font = menuFont(S); ctx.fillText(sub, x + w / 2, y + 18.9, w - 6); } ctx.textAlign = 'left';
}
