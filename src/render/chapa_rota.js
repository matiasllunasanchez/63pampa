// LA CHAPA ROTA (24/12/2026, el autor: "el texto de escuadrilla con fallas no me gusta mucho, qe sea una chapa rota y oxicdada de avion con la
// letra de pintura gastada"): los avisos de fallas van pintados en un pedazo de fuselaje arrancado — borde desgarrado, remaches que faltan, oxido
// que chorrea y agujeros—. Los pone core/cartel.js con `chapa`; el lugar y la entrada, render/hud.js drawAvisoChapa.
//
// (25/12, el autor: "quiza para los carteles de estado que aparecen de la misma manera habria que usar la chapa, a veces oxidada, a veces menos… si es un
// Super Etendard mas metalica, mas azul; si es un Skyhawk blanco, la chapa blanca… y escrito como en pintura"): ahora la llevan todos los avisos del
// costado, del color del avion (PINTAS), con el oxido que diga `oxido` (las fallas, 1: la de siempre) y la pintura del tono del aviso.
//
// Va HORNEADA: una hoja por texto y por luz (dia o noche), en un lienzo aparte; por cuadro solo se pega.
import { ctx, avisoFont, menuFont } from './ctx.js';
import { cfg } from '../core/state.js';
import { esNoche } from '../data/noche.js';
import { saltar } from './nombres.js';

const T = 9.6, S = 5.2, PX = 9, H1 = 18, H2 = 24, M = 3, MAX = 118, GR = 1 / 3;   // letra del titulo y del renglon, aire a los costados, altos, margen de la hoja, grano
const azar = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
const hojas = new Map(); let escala = 0;

const RT = 9, RS = 5.6, SIG = 8;   // renglon del titulo y del texto chico, y lo que ocupa el signo
/** La chapa de cada avion: la pintura (arriba, medio, abajo), los rayones del metal pelado, y las letras por tono de dia. */
export const PINTAS = {
  verde: { c: ['#6b7264', '#575e51', '#434939'], raya: 'rgba(186,190,184,0.5)', letra: { dato: '#ece6d2', propio: '#a9d3ec', cuidado: '#f0bd48', peligro: '#ff7a5c' }, sub: '#ece6d2' },
  azul: { c: ['#7f95a8', '#5b7185', '#3f5264'], raya: 'rgba(214,228,238,0.6)', letra: { dato: '#f0f4f6', propio: '#c4e6fa', cuidado: '#ffcf5a', peligro: '#ff8a6c' }, sub: '#edf2f5', metal: true },
  blanca: { c: ['#dfe1da', '#c9ccc5', '#a9ada6'], raya: 'rgba(96,104,108,0.4)', letra: { dato: '#22292d', propio: '#1c4c78', cuidado: '#8a4a06', peligro: '#a81f12' }, sub: '#2b3236' },
};
/** En uno o dos renglones que entren en `max`; si ni asi, se achica. */
function renglones(txt, max) {
  const an = t => ctx.measureText(t).width, w = an(txt), pal = txt.split(' '); let m = { l: [txt], w };
  if (w > max) for (let i = 1; i < pal.length; i++) { const l = [pal.slice(0, i).join(' '), pal.slice(i).join(' ')], q = Math.max(an(l[0]), an(l[1])); if (q < m.w) m = { l, w: q }; }
  const k = Math.min(1, max / m.w); return { l: m.l, k, w: m.w * k };
}
/** Cuanto mide la chapa de `tit` y `sub`. `o`: { max, sig (el signo del tono) }. */
export function medir(tit, sub, { max = MAX, sig = '' } = {}) {
  const lug = max - 2 * PX - (sig ? SIG : 0);
  ctx.font = avisoFont(T); const t = renglones(tit, lug); let s = null;
  if (sub) { ctx.font = menuFont(S); s = renglones(sub, lug); }
  return { w: Math.ceil(Math.max(t.w, s ? s.w : 0) + 2 * PX + (sig ? SIG : 0)), h: (sub ? H2 : H1) + (t.l.length - 1) * RT + (s ? (s.l.length - 1) * RS : 0), t, s, sig };
}
/** El contorno: derecho donde la chapa estaba cortada, a dientes donde se arranco (el costado izquierdo y la punta de abajo a la derecha). */
function contorno(w, h, r, roto = 1) {
  const p = [], j = a => (r() - 0.5) * a * roto, R = r; r = () => R() * roto;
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
function dibuja(g, md, w, h, noche, sem, lienzo, pin, tono, ox) {
  const r = azar(sem), p = contorno(w, h, r, 0.35 + 0.65 * ox), nx = n => Math.round(n * ox), sub = !!md.s;
  g.save(); g.translate(0.7, 1); traza(g, p); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fill(); g.restore();
  g.save(); traza(g, p); g.clip();
  // la pintura de siempre, comida por el sol
  const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, pin.c[0]); l.addColorStop(0.5, pin.c[1]); l.addColorStop(1, pin.c[2]); g.fillStyle = l; g.fillRect(0, 0, w, h);
  for (let i = w * h * 1.5; i > 0; i--) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.09)'; g.fillRect(r() * w, r() * h, GR, GR); }
  for (let i = 0; i < 9; i++) { g.fillStyle = pin.raya; g.fillRect(r() * w, r() * h, 1 + r() * 4, GR); }   // rayones: el metal pelado
  if (pin.metal) { const b = g.createLinearGradient(0, 0, w, h); for (const [q, c] of [[0, 0], [0.3, 0.16], [0.38, 0.02], [0.62, 0.12], [0.7, 0], [1, 0.05]]) b.addColorStop(q, 'rgba(235,245,255,' + c + ')'); g.fillStyle = b; g.fillRect(0, 0, w, h); }   // cepillado: el reflejo cruza
  // el oxido entra por los bordes y chorrea de los remaches
  for (const [x, y] of p) oxido(g, r, x, y, 2.4 + r() * 3.4, 1.6 + r() * 2.2, nx(60));
  oxido(g, r, w * 0.03, h * 0.6, 8, h * 0.5, nx(420)); oxido(g, r, w * 0.97, h * 0.8, 10, h * 0.45, nx(420)); oxido(g, r, w * (0.3 + r() * 0.4), h, 15, 4.4, nx(420));
  for (let i = 0; i < w / 16; i++) oxido(g, r, r() * w, r() * h, 2 + r() * 5, 1.2 + r() * 2.4, nx(60));   // …y picaduras sueltas en el medio
  for (const y of [2.5, h - 2.7]) for (let x = 6; x < w - 5; x += 6.4) {
    if (y > 5 && x > w - 14) continue;
    const falta = r() < 0.2 * ox, chorro = 2 + r() * 5;
    if (r() < 0.6 * ox) for (let i = 0; i < chorro * 7; i++) { g.globalAlpha = 0.5 * (1 - i / (chorro * 7)); g.fillStyle = r() < 0.5 ? '#7d3b17' : '#5a2a12'; g.fillRect(x - 0.4 + r() * 0.8, y + i / 7, GR, GR); }
    g.globalAlpha = 1; g.fillStyle = falta ? '#140d08' : 'rgba(0,0,0,0.5)'; g.beginPath(); g.arc(x + 0.12, y + 0.14, falta ? 0.62 : 0.72, 0, 6.283); g.fill();
    if (!falta) { g.fillStyle = '#8b8f86'; g.beginPath(); g.arc(x, y, 0.52, 0, 6.283); g.fill(); g.fillStyle = 'rgba(235,238,230,0.75)'; g.fillRect(x - 0.33, y - 0.33, GR, GR); }
  }
  g.restore();
  // el canto: claro arriba, oscuro abajo, y el metal vivo en lo desgarrado
  g.save(); traza(g, p); g.clip(); g.lineWidth = 0.9; g.strokeStyle = 'rgba(0,0,0,0.55)'; g.translate(-0.3, -0.35); traza(g, p); g.stroke(); g.translate(0.6, 0.7); g.lineWidth = 0.6; g.strokeStyle = 'rgba(214,214,200,0.55)'; traza(g, p); g.stroke(); g.restore();
  // los agujeros: el borde doblado y nada atras
  if (ox > 0.8) for (const [x, y, q] of [[w - 5.2, h * 0.36, 1.25], [4.9, h * 0.3, 0.85]]) {
    const b = d => { g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, z = q * d * (0.8 + 0.4 * ((i * 7) % 5) / 4); g.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z); } g.closePath(); };
    b(1.75); g.fillStyle = 'rgba(40,20,10,0.75)'; g.fill(); b(1.35); g.fillStyle = '#b3b3a6'; g.fill(); g.save(); g.globalCompositeOperation = 'destination-out'; b(1); g.fillStyle = '#000'; g.fill(); g.restore();
  }
  if (noche) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(10,12,20,0.36)'; g.fillRect(-M, -M, w + 2 * M, h + 2 * M); g.restore(); }
  // LA LETRA: pintada con plantilla en su propia hoja, y ahi se le salta la pintura
  const q = lienzo(), a = q.g, sg = md.sig ? SIG : 0, cx = w / 2 + 0.3 + sg / 2, anT = w - 2 * PX + 4 - sg, y2 = 18.9 + (md.t.l.length - 1) * RT;
  a.textAlign = 'center'; a.fillStyle = pin.letra[tono] || pin.letra.cuidado; a.font = avisoFont(T * md.t.k); md.t.l.forEach((l, i) => a.fillText(l, cx, 12.2 + i * RT, anT));
  if (sg) { a.font = avisoFont(T * 1.25); a.fillText(md.sig, PX + sg / 2 - 1.5, (h + T) / 2 - 0.6); }
  if (sub) { a.fillStyle = pin.sub; a.font = menuFont(S * md.s.k); md.s.l.forEach((l, i) => a.fillText(l, cx, y2 + i * RS, anT)); }
  if (noche) { a.save(); a.globalCompositeOperation = 'source-atop'; a.fillStyle = 'rgba(10,12,20,0.14)'; a.fillRect(-M, -M, w + 2 * M, h + 2 * M); a.restore(); }
  saltar(a, PX - 3, 3, w - 2 * PX + 6, 10 + (md.t.l.length - 1) * RT, w * 8, sem + 5);
  if (sub) saltar(a, PX - 3, y2 - 4.9, w - 2 * PX + 6, 6, w * 2.6, sem + 9);
  a.save(); a.globalCompositeOperation = 'destination-out'; const m = azar(sem + 21);   // …y unas cascaras grandes, solo en el titulo
  for (let i = 0; i < w / 3.6 * (0.4 + 0.6 * ox); i++) { a.fillStyle = 'rgba(0,0,0,0.85)'; const x = PX + m() * (w - 2 * PX), y = 5 + m() * 8; for (let j = 0; j < 5; j++) a.fillRect(x + m() * 1.1, y + m() * 0.9, GR * (1 + m() * 1.6), GR); }
  a.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.45; g.globalCompositeOperation = 'source-atop'; g.filter = 'brightness(0)'; g.drawImage(q.c, 1, 1); g.filter = 'none'; g.globalAlpha = 1; g.drawImage(q.c, 0, 0); g.restore();
}
/** La chapa con su texto, con la esquina en (x, y). `m` = lo que dio `medir`. `o`: { pinta (PINTAS), tono, oxido 0..1, late 0..1 }. */
export function dibujar(tit, sub, x, y, m, { pinta = 'verde', tono = 'cuidado', oxido: ox = 1, late = 0 } = {}) {
  const { w, h } = m, k = ctx.getTransform().a || 1, noche = esNoche(cfg.sky), pin = PINTAS[pinta] || PINTAS.verde;
  if (Math.abs(k - escala) > 1e-4) { hojas.clear(); escala = k; }
  const id = [tit, sub, w, noche, pinta, tono, ox].join('|'); let c = hojas.get(id);
  if (c === undefined) {
    c = null; if (hojas.size > 16) hojas.clear();
    try {
      const lienzo = () => { const l = document.createElement('canvas'); l.width = Math.ceil((w + 2 * M) * k); l.height = Math.ceil((h + 2 * M) * k); const g = l.getContext('2d'); g.scale(k, k); g.translate(M, M); return { c: l, g }; };
      const { c: l, g } = lienzo(); let sem = 17; for (const q of tit) sem = (sem * 31 + q.charCodeAt(0)) % 99991;
      dibuja(g, m, w, h, noche, sem + 1, lienzo, pin, tono, ox); c = l;
    } catch { c = null; }
    hojas.set(id, c);
  }
  if (c) {
    const al = v => Math.round(v * k) / k, pega = () => ctx.drawImage(c, al(x - M), al(y - M), c.width / k, c.height / k); pega();
    if (late > 0) { const a0 = ctx.globalAlpha, o0 = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * 0.3 * late; pega(); ctx.globalAlpha = a0; ctx.globalCompositeOperation = o0; }   // (el peligro late)
    return;
  }
  // (sin horno: lisa)
  ctx.fillStyle = pin.c[1]; ctx.fillRect(x, y, w, h); ctx.textAlign = 'center'; ctx.fillStyle = pin.letra[tono] || pin.letra.cuidado; ctx.font = avisoFont(T * m.t.k); m.t.l.forEach((l, i) => ctx.fillText(l, x + w / 2, y + 12 + i * RT));
  if (m.s) { ctx.fillStyle = pin.sub; ctx.font = menuFont(S * m.s.k); m.s.l.forEach((l, i) => ctx.fillText(l, x + w / 2, y + 18.9 + (m.t.l.length - 1) * RT + i * RS)); } ctx.textAlign = 'left';
}
/** Cuanto oxido le toca a este aviso: siempre el mismo para el mismo texto, distinto de uno a otro. */
export const oxidoDe = tit => { let s = 7; for (const q of tit) s = (s * 33 + q.charCodeAt(0)) % 997; return [0.12, 0.3, 0.5, 0.72][s % 4]; };
