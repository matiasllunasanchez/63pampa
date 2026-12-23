// EL TABLERO DEL EXOCET (23/12, el autor: "la UI de abajo ya no debe ser del avion, debe ser del misil interno, hagamos algo diferente solo
// para el exocet", "hay algunos indicadores que no importan como el hielo y demas", "probablemente reutilicemos en otros casos donde lancemos exocet").
//
// CUANDO: mientras volas el misil (`run.exoPil`), sea cual sea el avion que lo lanzo. Lo pide render/hud.js en lugar de la fila del avion.
// QUE MUESTRA: solo lo que le sirve a un misil. El corte del Exocet (el motor que se consume y los golpes que le quedan), el buscador con el buque,
// la velocidad, la altura con su techo y los segundos al impacto. Ni hielo, ni cañon, ni secundaria, ni Chancha, ni potencia.
// LA FORMA: el misil por dentro —cuadernas, mazos de cables, conectores— y las pantallas en ambar, no en verde: se nota que ya no estas en el avion.
//
// Aca no hay reglas de juego. Lo quieto va horneado (K.horno); por cuadro van los numeros, el eco y las barras.
import { tinteMetal, filoMetal } from './unaImagen.js';
import { ctx, DW as W, DH as H } from './ctx.js';
import { T } from '../core/i18n.js';
import { cfg, plane } from '../core/state.js';
import { run } from '../core/run.js';
import { attitude } from '../core/horizon.js';
import { esNoche } from '../data/noche.js';
import { EXO_PIL } from '../data/tuning.js';
import { nombrePintado } from './nombres.js';
import { dibSombra, dibHundido } from './caja_reloj.js';
import { kitSu } from './tablero_su.js';

const { brasa, seg7, txtF, linF } = kitSu;
const A = { luz: '#fff0c0', cl: '#ffb43a', md: '#b9761f', os: '#5c3811', off: '#2b1a09', fondo: '#0e0804', roja: '#ff4a2a', rojo2: '#a32614' };
const ALTO = 26, SOM = 3, GAP = 3;
const lim = v => Math.max(0, Math.min(1, v)), late = hz => Math.floor(performance.now() / (500 / hz)) % 2 === 0;
let K = null;

/** Donde va cada pantalla: { misil, busca, vel, alt, blanco }. El buscador queda en el centro de la pantalla. */
export function cajasExo(k) {
  const x0 = k.X.salud, x1 = k.X.rack + k.rackW, y = k.y, w = 88, xb = W / 2 - w / 2, xr = xb + w + GAP, a = (x1 - xr - 2 * GAP) / 3, c = (x, an) => ({ x, y, w: an, h: ALTO });
  return { misil: c(x0, xb - GAP - x0), busca: c(xb, w), vel: c(xr, a), alt: c(xr + a + GAP, a), blanco: c(xr + 2 * (a + GAP), a) };
}

// ---- EL PANEL: el misil por dentro ----
function dibPanel(g, B) {
  const h = H - K.y + 1; let n = 7; const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#4a4d49'); l.addColorStop(0.18, '#33362f'); l.addColorStop(1, '#171915'); g.fillStyle = l; g.fillRect(0, 0, W, h);
  for (let i = 0; i < 2400; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,250,225,0.03)' : 'rgba(0,0,0,0.13)'; g.fillRect(r() * W, r() * h, 0.5 + r(), 0.35); }
  // los mazos de cables, por atras de las pantallas
  for (const [y0, cs] of [[1.6, ['#8d2f22', '#c9c2ac', '#b98a2c', '#3f6276']], [27.1, ['#c9c2ac', '#8d2f22', '#41603c']]]) cs.forEach((c, i) => {
    const y = q => y0 + i * 0.85 + Math.sin(q * 0.055 + i * 0.5) * 0.35;
    for (const [col, dy, w] of [['rgba(0,0,0,0.55)', 0.3, 0.85], [c, 0, 0.6], ['rgba(255,255,255,0.22)', -0.16, 0.16]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let q = 0; q <= W; q += 4) g[q ? 'lineTo' : 'moveTo'](q, y(q) + dy); g.stroke(); } });
  for (let x = 12; x < W; x += 27) { g.fillStyle = '#0b0c0a'; g.fillRect(x, 1.1, 1.2, 4); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x, 1.1, 0.3, 4); }   // las grampas
  // las cuadernas: un aro del casco entre pantalla y pantalla
  for (const b of [B.misil, B.busca, B.vel, B.alt, B.blanco]) { const x = b.x - GAP / 2;
    const m = g.createLinearGradient(x - 1.2, 0, x + 1.2, 0); m.addColorStop(0, '#24261f'); m.addColorStop(0.35, '#85887d'); m.addColorStop(1, '#2f322b'); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(x - 1.5, 0.8, 3.2, h); g.fillStyle = m; g.fillRect(x - 1.2, 0.8, 2.4, h);
    for (let y = 4; y < h; y += 5.5) { g.fillStyle = '#0c0d0a'; g.beginPath(); g.arc(x, y, 0.55, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x - 0.3, y + 0.4, 0.6, 0.18); } }
  // el canto de arriba, la piel blanca del misil cortada
  g.fillStyle = '#d9d6ca'; g.fillRect(0, 0, W, 0.7); g.fillStyle = '#77776d'; g.fillRect(0, 0.7, W, 0.4); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(0, 1.1, W, 0.4);
}
export function drawPanelExo(k) {
  K = k; kitSu.prestar(k); const n = esNoche(cfg.sky), h = H - K.y + 1, B = cajasExo(k);
  const c = K.horno('exo:panel' + (n ? ':n' : ''), W, h, g => { dibPanel(g, B); if (n) { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#9a7a5c'; g.fillRect(0, 0, W, h); g.globalCompositeOperation = 'source-over'; } });
  if (c) ctx.drawImage(c, 0, K.y - 1, W, h);
  tinteMetal(0, K.y - 1, W, h); filoMetal(K.y - 1, n ? 1.1 : 0.8);
}

// ---- LA PANTALLA AMBAR ----
const RAD = 2.2, marco = (g, w, h, d) => { g.beginPath(); g.roundRect(d, d, w - 2 * d, h - 2 * d, Math.max(0.6, RAD - d * 0.6)); };
function pantalla(b, dib) {
  const { x, y, w, h } = b, id = w.toFixed(1) + 'x' + h;
  const a = K.horno('exo:tubo:' + id, w + 2 * SOM, h + 2 * SOM, (g, k) => { dibSombra(g, k, SOM, w, h, RAD); g.translate(SOM, SOM);
    marco(g, w, h, 0); const m = g.createLinearGradient(0, 0, 0, h); m.addColorStop(0, '#74776d'); m.addColorStop(0.2, '#44473f'); m.addColorStop(1, '#20221d'); g.fillStyle = m; g.fill();
    for (const [q, z] of [[1.15, 1.15], [w - 1.15, 1.15], [1.15, h - 1.15], [w - 1.15, h - 1.15]]) { g.fillStyle = '#0d0e0b'; g.beginPath(); g.arc(q, z, 0.55, 0, 7); g.fill(); g.fillStyle = '#9a9c90'; g.fillRect(q - 0.35, z - 0.1, 0.7, 0.2); }
    marco(g, w, h, 1.7); g.fillStyle = A.fondo; g.fill(); g.save(); g.clip(); const l = g.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w * 0.6); l.addColorStop(0, 'rgba(150,84,18,0.30)'); l.addColorStop(1, 'rgba(20,8,0,0.2)'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.restore();
    dibHundido(g, k, w, c => c.roundRect(1.7, 1.7, w - 3.4, h - 3.4, 1.2)); });
  if (a) ctx.drawImage(a, x - SOM, y - SOM, w + 2 * SOM, h + 2 * SOM);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x + 1.7, y + 1.7, w - 3.4, h - 3.4, 1.2); ctx.clip(); dib(x, y, w, h); ctx.shadowBlur = 0; ctx.restore();
  const v = K.horno('exo:vidrio:' + id, w, h, g => { marco(g, w, h, 1.7); g.clip(); g.fillStyle = 'rgba(0,0,0,0.15)'; for (let j = 0; j < h; j += 2 / 3) g.fillRect(0, j, w, 1 / 3); const q = g.createLinearGradient(0, 0, 0, h * 0.4); q.addColorStop(0, 'rgba(255,240,210,0.15)'); q.addColorStop(1, 'rgba(255,240,210,0.02)'); g.fillStyle = q; g.beginPath(); g.ellipse(w * 0.42, 0.6, w * 0.6, h * 0.32, 0, 0, 7); g.fill(); });
  if (v) ctx.drawImage(v, x, y, w, h);
}
const alarma = (b, c) => brasa('exo:al' + c + b.w.toFixed(1), b.x, b.y, 2, 2, b.w + 2, b.h + 2, () => { ctx2(g => { g.strokeStyle = c; g.shadowColor = c; g.shadowBlur = 3; g.lineWidth = 1; g.beginPath(); g.roundRect(1.2, 1.2, b.w - 2.4, b.h - 2.4, 1.6); g.stroke(); }); });
const ctx2 = f => { const g = kitSu.lienzo(); g.save(); f(g); g.restore(); };   // (el lienzo de turno: el del juego o el que se esta horneando)
function barra(x, y, w, h, v, c) { ctx.fillStyle = A.off; ctx.fillRect(x, y, w, h); if (v > 0) { ctx.fillStyle = c; ctx.fillRect(x, y, w * lim(v), h); } }

// ---- EL CORTE DEL MISIL: el motor que se consume y lo que aguanta ----
function misil(b, e) {
  const roto = run.t - e.golpeT < 0.6, quedan = Math.max(0, e.vida - e.golpes), mal = quedan <= 1, f = lim(run.fuel / 100);
  pantalla(b, (x, y, w) => {
    const L = w - 21, x0 = x + 13, yc = y + 9, r = 2.9, m0 = x0 + 1, m1 = x0 + L * 0.47, s = L / 66;
    // el motor: lo que queda de propergol, y el fuego atras
    ctx.fillStyle = A.off; ctx.fillRect(m0, yc - r + 0.7, m1 - m0, 2 * r - 1.4);
    ctx.fillStyle = f < 0.15 && late(3) ? A.roja : A.cl; ctx.fillRect(m1 - (m1 - m0) * f, yc - r + 0.7, (m1 - m0) * f, 2 * r - 1.4);
    ctx.fillStyle = 'rgba(14,8,4,0.55)'; for (let q = m0 + 2; q < m1; q += 2) ctx.fillRect(q, yc - r + 0.7, 0.4, 2 * r - 1.4);
    if (f > 0) { const t = run.t * 30, lar = (run.boost ? 8.5 : 6) + Math.sin(t) * 0.8; for (const [k, c] of [[1, '#c2491a'], [0.72, A.cl], [0.4, A.luz]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x0 - 0.6, yc - 1.9 * (0.5 + k / 2)); ctx.lineTo(x0 - 0.6 - lar * k, yc + Math.sin(t * 0.7) * 0.4); ctx.lineTo(x0 - 0.6, yc + 1.9 * (0.5 + k / 2)); ctx.fill(); } }
    // el casco: la silueta, con sus tabiques, alas y timones
    const c = roto && late(8) ? A.roja : A.luz, X = q => x0 + q * L;
    linF([[X(0), yc - r * 0.8], [X(0.03), yc - r], [X(0.80), yc - r], [X(0.90), yc - r * 0.72], [X(0.97), yc - r * 0.3], [X(1), yc], [X(0.97), yc + r * 0.3], [X(0.90), yc + r * 0.72], [X(0.80), yc + r], [X(0.03), yc + r], [X(0), yc + r * 0.8], [X(0), yc - r * 0.8]], c, 0.6);
    for (const q of [0.48, 0.64, 0.80]) linF([[X(q), yc - r], [X(q), yc + r]], A.md, 0.45);
    for (const k of [-1, 1]) { linF([[X(0.28), yc + k * r], [X(0.33), yc + k * (r + 3.1)], [X(0.40), yc + k * (r + 3.1)], [X(0.47), yc + k * r]], c, 0.5); linF([[X(0.02), yc + k * r], [X(0.01), yc + k * (r + 1.9)], [X(0.055), yc + k * (r + 1.9)], [X(0.12), yc + k * r]], c, 0.5); }
    // la carga (la cruz) y el buscador (los arcos que laten)
    ctx.fillStyle = A.md; ctx.fillRect(X(0.52), yc - 1.6, X(0.60) - X(0.52), 3.2);
    ctx.strokeStyle = late(2) ? A.cl : A.md; ctx.lineWidth = 0.4; ctx.beginPath(); for (const q of [1.1, 2]) { ctx.moveTo(X(0.86) + q * Math.cos(-0.8) * s, yc + q * Math.sin(-0.8)); ctx.arc(X(0.86), yc, q, -0.8, 0.8); } ctx.stroke();
    // abajo: el motor en numero, y los golpes que aguanta
    txtF(T('exoT_motor') + ' ' + Math.round(f * 100) + '%', x + 4, y + 21.6, 4, f < 0.15 ? A.roja : A.cl);
    const pw = 4.2, px0 = x + w - 4 - e.vida * pw; for (let i = 0; i < e.vida; i++) { const q = px0 + i * pw, on = i < quedan; if (on) { const co = mal ? (late(3) ? A.roja : A.rojo2) : A.cl; brasa('exo:chapa' + co, q, y + 18, 1.5, 1.5, 5, 5.5, () => ctx2(g => { g.fillStyle = co; g.shadowColor = co; g.shadowBlur = 2; g.fillRect(0, 0, 3.4, 3.8); })); } else { ctx.strokeStyle = A.os; ctx.lineWidth = 0.4; ctx.strokeRect(q + 0.2, y + 18.2, 3, 3.4); ctx.beginPath(); ctx.moveTo(q + 0.2, y + 21.6); ctx.lineTo(q + 3.2, y + 18.2); ctx.stroke(); } }
    if (roto) { ctx.fillStyle = 'rgba(255,60,30,' + (0.35 * (1 - (run.t - e.golpeT) / 0.6)).toFixed(2) + ')'; ctx.fillRect(x, y, w, ALTO); }
  });
  if (roto || (mal && late(3))) alarma(b, A.roja);
}

// ---- EL BUSCADOR: el buque adelante, y para donde corregir ----
const BUQUE = [[-1, 0], [-0.94, -0.10], [-0.55, -0.10], [-0.55, -0.24], [-0.30, -0.24], [-0.30, -0.36], [-0.14, -0.36], [-0.12, -0.62], [-0.06, -0.62], [-0.04, -0.36], [0.10, -0.36], [0.10, -0.26], [0.26, -0.26], [0.28, -0.46], [0.40, -0.46], [0.42, -0.24], [0.62, -0.24], [0.62, -0.12], [0.90, -0.15], [1, -0.17], [0.92, 0]];
function buscador(b, e) {
  const hay = e.z > 0, d = hay ? e.x - plane.x : 0, enCasco = hay && Math.abs(d) < e.largo / 2, ya = enCasco && e.z / Math.max(1, run.spd) < 5, t = performance.now();   // (en rojo, solo los ultimos segundos)
  pantalla(b, (x, y, w, h) => {
    const cx = x + w / 2, cy = y + 13.6, ang = -attitude(), po = Math.max(-1, Math.min(1, plane.pitch || 0)) * 4;
    // la reticula
    ctx.strokeStyle = A.os; ctx.lineWidth = 0.35; ctx.beginPath(); for (const q of [-32, -16, 16, 32]) { ctx.moveTo(cx + q, y + 3); ctx.lineTo(cx + q, y + h - 3); } ctx.moveTo(x + 3, cy); ctx.lineTo(x + w - 3, cy); ctx.stroke();
    // el barrido
    const q = Math.sin(t / 520), bx = cx + q * (w / 2 - 4), dir = Math.cos(t / 520) > 0 ? -1 : 1; for (let i = 0; i < 9; i++) { ctx.globalAlpha = 0.30 * (1 - i / 9); ctx.fillStyle = A.cl; ctx.fillRect(bx + dir * i * 0.9, y + 2, 0.9, h - 4); } ctx.globalAlpha = 1;
    // el mar, inclinado como el misil, y encima el buque
    ctx.save(); ctx.translate(cx, cy + po); ctx.rotate(ang); ctx.strokeStyle = A.md; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.stroke(); ctx.fillStyle = 'rgba(185,118,31,0.10)'; ctx.fillRect(-70, 0, 140, 30);
    if (hay) { const me = Math.max(3, Math.min(25, e.largo / 2 / e.z * 260)), sx = Math.max(-w / 2 + 6, Math.min(w / 2 - 6, d / e.z * 260)), c = enCasco ? A.luz : A.cl, v = Math.max(0.75, 1 - me / 90);
      ctx.fillStyle = c; ctx.globalAlpha = late(6) ? 1 : 0.86; ctx.beginPath(); BUQUE.forEach(([a, z], i) => ctx[i ? 'lineTo' : 'moveTo'](sx + a * me, z * me * v)); ctx.fill(); ctx.globalAlpha = 1;
      // los corchetes que lo tienen
      const g = me + 2.4 + (enCasco ? 0 : Math.sin(t / 90) * 0.6), ar = -me * 0.62 * v - 1.8, ab = 2.2, k = ya ? A.roja : enCasco ? A.luz : A.cl; ctx.strokeStyle = k; ctx.lineWidth = 0.8; ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(sx + s * (g - 2), ar); ctx.lineTo(sx + s * g, ar); ctx.lineTo(sx + s * g, ar + 2); ctx.moveTo(sx + s * (g - 2), ab); ctx.lineTo(sx + s * g, ab); ctx.lineTo(sx + s * g, ab - 2); } ctx.stroke(); }
    ctx.restore();
    // la marca de proa, y para donde ir
    linF([[cx - 5, cy], [cx - 1.8, cy]], A.luz, 0.7); linF([[cx + 1.8, cy], [cx + 5, cy]], A.luz, 0.7); linF([[cx, cy + 1.6], [cx, cy + 3.4]], A.luz, 0.7);
    if (hay && !enCasco) { const s = Math.sign(d), a = Math.floor(t / 130) % 3; for (let i = 0; i < 3; i++) { ctx.globalAlpha = i === a ? 1 : 0.28; const u = cx + s * (w / 2 - 12 + i * 3); ctx.strokeStyle = A.cl; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(u - s, cy - 2.4); ctx.lineTo(u + s, cy); ctx.lineTo(u - s, cy + 2.4); ctx.stroke(); } ctx.globalAlpha = 1; }
    txtF(T(!hay ? 'exoT_busca1' : enCasco ? 'exoT_fijo' : 'exoT_corrige'), cx, y + 22.4, 4, ya ? A.roja : enCasco ? A.luz : A.cl, 'center');
  });
  if (ya) alarma(b, late(3) ? A.roja : A.rojo2);
}

// ---- LAS TRES CHICAS ----
function velocidad(b, o) { pantalla(b, (x, y, w) => {
  const c = run.boost ? A.luz : A.cl; seg7(o.txt, x + w - 4, y + 4.4, 8.6, c, 4); txtF(o.uni, x + w - 4, y + 18, 3.8, A.md, 'right'); if (run.boost) txtF(T('su_poscomb'), x + 4, y + 18, 3.8, A.luz);
  barra(x + 4, y + 20.2, w - 8, 1.6, o.val, c); }); }
function altura(b, o) {
  const f = lim(plane.y / EXO_PIL.TECHO), alto = f > 0.88;
  pantalla(b, (x, y, w) => { const bx = x + 4, by = y + 22.4, bh = 18.6, c = alto ? (late(4) ? A.roja : A.rojo2) : A.cl;
    seg7(o.txt, x + w - 4, y + 4.4, 8.6, c, 2); txtF('m', x + w - 4, y + 18, 3.8, A.md, 'right');
    // la columna: del agua al techo, donde lo ve el radar del buque
    ctx.fillStyle = A.off; ctx.fillRect(bx, by - bh, 2.8, bh); ctx.fillStyle = c; ctx.fillRect(bx, by - bh * f, 2.8, bh * f); ctx.fillStyle = A.rojo2; ctx.fillRect(bx, by - bh, 5.4, 0.8); ctx.fillStyle = A.md; for (let i = 1; i < 4; i++) ctx.fillRect(bx + 3.3, by - bh * i / 4, 1.3, 0.4);
    ctx.strokeStyle = '#6fb4c8'; ctx.lineWidth = 0.5; ctx.beginPath(); for (let i = 0; i <= 8; i++) ctx[i ? 'lineTo' : 'moveTo'](bx + i * 0.8, by + 0.3 + Math.sin(i * 1.6 + run.t * 5) * 0.35); ctx.stroke();
    if (alto) txtF(T('exoT_techo'), x + 11, y + 22, 3.8, A.roja); });
  if (alto && late(4)) alarma(b, A.roja);
}
function blanco(b, e) {
  const hay = e.z > 0, s = hay ? e.z / Math.max(1, run.spd) : 0, ya = hay && s < 4;
  pantalla(b, (x, y, w) => { const c = ya ? (late(5) ? A.roja : A.luz) : A.cl; seg7(hay ? String(Math.min(99, Math.ceil(s))) : '--', x + w - 9, y + 4.4, 8.6, c, 2); txtF('s', x + w - 4, y + 13, 4.4, A.md, 'right');
    txtF(e.km == null || e.km === 999 ? '-- km' : (e.km < 100 ? e.km.toFixed(1) : Math.round(e.km)) + ' km', x + w - 4, y + 18.4, 4, A.cl, 'right'); barra(x + 4, y + 20.2, w - 8, 1.6, e.tramo, c); });
  if (ya && late(5)) alarma(b, A.roja);
}

/** `d` = lo que junto hud.js (la velocidad y la altura, con sus unidades); `e` = el misil (game.js `exoHud`): { x, z, largo, km, tramo, golpes, golpeT, vida } */
export function drawTableroExo(d, e, k) {
  K = k; kitSu.prestar(k); const B = cajasExo(k), y = K.y + ALTO + 3.4, n = esNoche(cfg.sky);
  ctx.save(); ctx.globalAlpha = 1; ctx.textBaseline = 'alphabetic';
  misil(B.misil, e); buscador(B.busca, e); velocidad(B.vel, d.vel); altura(B.alt, d.alt); blanco(B.blanco, e);
  ctx.shadowBlur = 0; for (const [b, t] of [[B.misil, 'EXOCET AM39'], [B.busca, T('exoT_busca')], [B.vel, T('foco_vel')], [B.alt, T('foco_alt')], [B.blanco, T('exoT_blanco')]]) nombrePintado(t, b.x + b.w / 2, y, b.w, 'su', n, K.horno);
  ctx.restore();
}
