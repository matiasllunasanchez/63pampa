// LAS PIEZAS DE LA FILA DE ARRIBA, LOS MISILES Y LA ESCUADRILLA (22/12/2026, el autor, entre dos muestras: "La A, sobria"): la misma chapa
// gastada de los relojes de abajo, con ventanas negras hundidas, lamparas chicas y numeros ambar; en el Super Etendard, el panel negro con su
// tubo verde (render/tablero_su.js). Aca estan las piezas; que dice cada instrumento y donde va lo arma render/hud.js (radarA, rutaA, puntosA,
// misilA, columnaA).
//
// RENDIMIENTO: todo lo que no cambia de cuadro a cuadro —la chapa, los vidrios, las siluetas y CADA RESPLANDOR— se dibuja una vez en un lienzo
// aparte (una hoja por clave, por escala y por tablero de dia o de noche) y despues se pega al pixel entero. Nada de shadowBlur por cuadro.
import { ctx, uiFont } from './ctx.js';
import { cfg } from '../core/state.js';
import { esNoche } from '../data/noche.js';
import { ICONOS } from '../data/iconos.js';
import { SILUETAS } from '../data/siluetas.js';
import { kitSu } from './tablero_su.js';
import { tinteMetal } from './unaImagen.js';
import { saltar } from './nombres.js';

const TAU = Math.PI * 2;
/** Lo que presta hud.js una vez por cuadro: { su, sky, avion, tornillo, remache, desgaste, azar, icono }. */
let K = { su: false, sky: false, avion: 'sky' }, noche = false, esc = 0, hojas = new Map();
const TEMAS = new Map();   // las hojas de cada tablero (de dia, de noche), a la escala de ahora
export function prestar(k) {
  K = k; noche = esNoche(cfg.sky);
  let e = 0; if (typeof document !== 'undefined' && ctx.getTransform) try { e = ctx.getTransform().a || 0; } catch { e = 0; }
  if (Math.abs(e - esc) > 1e-4) { TEMAS.clear(); esc = e; }   // (otra NITIDEZ: las de antes no sirven)
  const t = (k.su ? 'su' : k.sky ? 'sky' : 'gris') + (noche ? 'N' : 'D'); hojas = TEMAS.get(t); if (!hojas) TEMAS.set(t, hojas = new Map());
}
export const deNoche = () => noche;
export const esSu = () => K.su;
/** (medir) cuantas hojas hay y cuanto ocupan. */
export const cuentaHojas = () => { let n = 0, px = 0; for (const t of TEMAS.values()) for (const c of t.values()) if (c) { n++; px += c.width * c.height; } return { n, mb: px * 4 / 1048576 }; };

// ---- LOS COLORES ----------------------------------------------------------------------------------------------------------
const TINTE = { sky: [222, 196, 188], gris: [226, 154, 76], su: [226, 154, 76] }, tintes = new Map();
/** Un color PINTADO (no encendido): de noche lo tiñe la luz del tablero de ese avion (`f`, cuanto). */
export function pintado(c, f = 1) {
  if (!noche) return c;
  const t = K.su ? 'su' : K.sky ? 'sky' : 'gris', id = t + c + f; let r = tintes.get(id);
  if (!r) tintes.set(id, r = 'rgb(' + [1, 3, 5].map((q, i) => Math.round(parseInt(c.slice(q, q + 2), 16) * (1 - f + f * TINTE[t][i] / 255))).join(',') + ')');
  return r;
}
/** Una hoja horneada de w × h con `m` de margen alrededor. `dib(g, k)` dibuja con la esquina de la pieza en 0, 0. */
export function hoja(clave, w, h, m, dib) {
  let c = hojas.get(clave); if (c !== undefined) return c;
  c = null;
  if (esc > 0) try {
    const l = document.createElement('canvas'); l.width = Math.max(1, Math.ceil((w + 2 * m) * esc)); l.height = Math.max(1, Math.ceil((h + 2 * m) * esc));
    const g = l.getContext('2d'); if (g && g.createRadialGradient && g.arc) { g.scale(esc, esc); g.translate(m, m); dib(g, esc); c = l; }
  } catch { c = null; }
  hojas.set(clave, c); return c;
}
const alPixel = v => Math.round(v * esc) / esc;
/** …y pegada en (x, y), al pixel entero y sin estirar. */
export function pega(clave, x, y, w, h, m, dib) { const c = hoja(clave, w, h, m, dib); if (c) ctx.drawImage(c, alPixel(x - m), alPixel(y - m), c.width / esc, c.height / esc); }
/** El resplandor, en el lienzo del horno: `r` en unidades de diseño (asi brilla igual con NITIDEZ BAJA). */
export const brillo = (g, k, col, r) => { g.shadowColor = col; g.shadowBlur = r * k; };

// ---- LA CHAPA GRIS CON SUS VENTANAS ---------------------------------------------------------------------------------------
const CHAPA = { D: ['#6d777e', '#535c62', '#434b50'], sky: ['#2b2c30', '#222327', '#1b1c1f'], gris: ['#322f2b', '#282622', '#1f1d1a'] };
const chapaDe = () => (noche ? CHAPA[K.sky ? 'sky' : 'gris'] : CHAPA.D);
/** El color del cielo sobre el metal de una chapa: sus ventanas quedan afuera (UNA SOLA IMAGEN). */
function cieloEn(x, y, w, h, vent) {
  tinteMetal(x, y, w, h, () => { ctx.roundRect(x, y, w, h, 1.6); for (const [vx, vy, vw, vh, r = 1] of vent) { if (r === 'o') { ctx.moveTo(x + vx + vw, y + vy + vh / 2); ctx.arc(x + vx + vw / 2, y + vy + vh / 2, vw / 2, 0, TAU); } else ctx.roundRect(x + vx, y + vy, vw, vh, r); } });
}
/** Una ventana negra hundida: [x, y, w, h, radio | 'o' redonda]. */
function ventana(g, k, [x, y, w, h, r = 1]) {
  const no = noche, forma = d => { g.beginPath(); if (r === 'o') g.arc(x + w / 2, y + h / 2, w / 2 + d, 0, TAU); else g.roundRect(x - d, y - d, w + 2 * d, h + 2 * d, r + d); };
  forma(0.75); g.fillStyle = no ? '#101113' : '#262c30'; g.fill();   // el labio
  g.save(); forma(0.75); g.clip(); g.lineWidth = 0.5; g.strokeStyle = no ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.30)'; g.translate(-0.25, -0.25); forma(0.6); g.stroke(); g.restore();
  forma(0); g.fillStyle = '#0b0f11'; g.fill();
  g.save(); forma(0); g.clip();
  const s = g.createLinearGradient(0, y, 0, y + 2.6); s.addColorStop(0, 'rgba(0,0,0,0.75)'); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(x, y, w, 2.6);
  const v = g.createLinearGradient(x, y, x + h * 0.9, y + h); v.addColorStop(0, 'rgba(255,255,255,0.07)'); v.addColorStop(0.5, 'rgba(255,255,255,0.015)'); v.addColorStop(0.51, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(x, y, w, h);
  g.restore(); g.lineWidth = 1 / k; g.strokeStyle = 'rgba(0,0,0,0.8)'; forma(0); g.stroke();
}
/** La chapa: `vent` sus ventanas, `tor` sus tornillos [x, y, radio], `sem` la semilla de su desgaste. */
export function chapa(clave, x, y, w, h, vent, tor, sem) {
  pega(clave + ':' + w.toFixed(1) + 'x' + h.toFixed(1), x, y, w, h, 1, (g, k) => {
    const no = noche, C = chapaDe(), rnd = K.azar(sem * 97 + 5);
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.roundRect(-0.35, -0.2, w + 0.7, h + 0.75, 1.9); g.fill();
    g.save(); g.beginPath(); g.roundRect(0, 0, w, h, 1.6); g.clip();
    const l = g.createLinearGradient(0, 0, 0, h); C.forEach((c, i) => l.addColorStop(i / 2, c)); g.fillStyle = l; g.fillRect(0, 0, w, h);
    const n = Math.round(w * h * 1.6); for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.07)'; g.fillRect(rnd() * w, rnd() * h, 0.34, 0.34); }
    K.desgaste(g, k, rnd, 0, 0, w, h, { manchas: Math.round(w * h / 130) + 2, rayones: no ? 3 : Math.round(w * h / 90) + 4, fuerza: no ? 0.7 : 1.5 });
    for (const [ex, ey] of [[0, 0], [w, 0], [0, h], [w, h]]) { const gr = g.createRadialGradient(ex, ey, 0, ex, ey, 5); gr.addColorStop(0, 'rgba(30,24,15,0.34)'); gr.addColorStop(1, 'rgba(30,24,15,0)'); g.fillStyle = gr; g.fillRect(ex - 5, ey - 5, 10, 10); }
    if (!no) for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(190,197,200,0.4)'; const a = rnd() < 0.5; g.fillRect(2 + rnd() * (w - 5), a ? 0.15 : h - 0.4, 0.3 + rnd() * 1.1, 0.25); }   // la pintura saltada del canto
    g.restore();
    g.lineWidth = 0.34; g.strokeStyle = no ? 'rgba(255,255,255,0.13)' : 'rgba(255,255,255,0.42)'; g.beginPath(); g.moveTo(0.2, h - 1.6); g.lineTo(0.2, 1.6); g.arcTo(0.2, 0.2, 1.6, 0.2, 1.4); g.lineTo(w - 1.6, 0.2); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.55)'; g.beginPath(); g.moveTo(w - 0.2, 1.6); g.lineTo(w - 0.2, h - 1.6); g.arcTo(w - 0.2, h - 0.2, w - 1.6, h - 0.2, 1.4); g.lineTo(1.6, h - 0.2); g.stroke();
    for (const v of vent) ventana(g, k, v);
    for (const [tx, ty, tr = 0.95] of tor) { K.tornillo(g, k, tx, ty, tr, rnd() * Math.PI, rnd() < 0.3); if (no) { g.fillStyle = 'rgba(14,14,16,0.62)'; g.beginPath(); g.arc(tx, ty, tr + 0.4, 0, TAU); g.fill(); } }
  });
  cieloEn(x, y, w, h, vent);
}
/** Los cuatro tornillos de las orejas. */
export const orejas = (w, h) => [[2, 3], [2, h - 3], [w - 2, 3], [w - 2, h - 3]];
/** De noche, la lamparita de cada ventana: roja y tenue en los Skyhawk, ambar en los demas. */
export function luz(x, y, w, h, lado = 0.12, f = 1, redonda) {
  if (!noche || K.su) return;
  const c = K.sky ? '228,52,36' : '240,150,50';
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  pega('luz:' + w.toFixed(1) + 'x' + h.toFixed(1) + lado + f + !!redonda, x, y, w, h, 0, g => {
    if (redonda) { g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, TAU); g.clip(); }
    const cx = w * lado, gr = g.createRadialGradient(cx, -0.5, 0, cx, -0.5, Math.min(w, 26));
    gr.addColorStop(0, `rgba(${c},${0.38 * f})`); gr.addColorStop(0.3, `rgba(${c},${0.18 * f})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  ctx.restore();
}
/** Una lampara con su aro: `col` null = apagada (de color `base`). */
export function foco(cx, cy, r, col, base = '#2f3a36') {
  pega('foco:' + r + (col || base) + !!col, cx - r, cy - r, 2 * r, 2 * r, r * 1.3 + 0.6, g => {
    const c = r, no = noche;
    if (col) { const h = g.createRadialGradient(c, c, r * 0.6, c, c, r * 2.2); h.addColorStop(0, col + 'aa'); h.addColorStop(1, col + '00'); g.fillStyle = h; g.fillRect(-r * 1.3, -r * 1.3, r * 4.6, r * 4.6); }
    g.fillStyle = '#0a0c0d'; g.beginPath(); g.arc(c, c, r + 0.55, 0, TAU); g.fill();
    g.lineWidth = 0.45; const m = g.createLinearGradient(0, -0.5, 0, 2 * r + 0.5); m.addColorStop(0, no ? '#4a4c50' : '#c0c8cc'); m.addColorStop(1, no ? '#1c1d20' : '#3e464b'); g.strokeStyle = m; g.beginPath(); g.arc(c, c, r + 0.3, 0, TAU); g.stroke();
    const l = g.createRadialGradient(c - r * 0.2, c - r * 0.25, 0, c, c, r); if (col) { l.addColorStop(0, '#ffffff'); l.addColorStop(0.32, col); l.addColorStop(1, col + 'cc'); } else { l.addColorStop(0, base); l.addColorStop(1, '#0e1213'); }
    g.fillStyle = l; g.beginPath(); g.arc(c, c, r - 0.05, 0, TAU); g.fill();
    g.fillStyle = `rgba(255,255,255,${col ? 0.5 : 0.2})`; g.beginPath(); g.ellipse(c - r * 0.28, c - r * 0.45, r * 0.42, r * 0.22, -0.5, 0, TAU); g.fill();
  });
}
/** UN TUBITO PARADO, como un fusible: vidrio entre dos casquillos de metal y el filamento adentro. `col` null = apagado. (x, y) su esquina. */
export function tubito(x, y, w, h, col) {
  pega('tubito:' + w + 'x' + h + col, x, y, w, h, w * 1.1, (g, k) => {
    const no = noche, t = h * 0.17, r = w * 0.3, my = h / 2;
    if (col) { g.save(); g.translate(w / 2, my); g.scale(1, (h * 0.5 + w) / (w * 1.5)); const l = g.createRadialGradient(0, 0, w * 0.3, 0, 0, w * 1.5); l.addColorStop(0, col + 'aa'); l.addColorStop(1, col + '00'); g.fillStyle = l; g.fillRect(-w * 1.5, -w * 1.5, w * 3, w * 3); g.restore(); }
    g.fillStyle = '#0a0c0d'; g.beginPath(); g.roundRect(-0.3, -0.3, w + 0.6, h + 0.6, r + 0.3); g.fill();
    // el vidrio: redondo de lado a lado, mas claro en el medio
    const v = g.createLinearGradient(0, 0, w, 0); for (const [q, c] of col ? [[0, col + '88'], [0.3, col], [0.55, col], [1, col + '66']] : [[0, '#101516'], [0.35, '#2c3536'], [1, '#0c1011']]) v.addColorStop(q, c);
    g.fillStyle = v; g.fillRect(0.15, t * 0.8, w - 0.3, h - t * 1.6);
    if (col) { const c = g.createRadialGradient(w / 2, my, 0, w / 2, my, h * 0.36); c.addColorStop(0, 'rgba(255,255,255,0.75)'); c.addColorStop(0.5, 'rgba(255,255,255,0.18)'); c.addColorStop(1, 'rgba(0,0,0,0.22)'); g.fillStyle = c; g.fillRect(0.15, t * 0.8, w - 0.3, h - t * 1.6); }
    // el filamento
    g.save(); if (col) brillo(g, k, col, 0.8); g.strokeStyle = col ? '#fff6ea' : '#6d7475'; g.lineWidth = col ? 0.5 : 0.28; g.beginPath(); g.moveTo(w / 2, t); for (let i = 1; i < 8; i++) g.lineTo(w / 2 + (i % 2 ? 1 : -1) * w * 0.11, t + (h - 2 * t) * i / 8); g.lineTo(w / 2, h - t); g.stroke(); g.restore();
    g.fillStyle = `rgba(255,255,255,${col ? 0.55 : 0.22})`; g.fillRect(w * 0.2, t * 1.25, w * 0.13, h - t * 2.5);      // el reflejo del vidrio
    // los casquillos, con su canaleta
    const m = g.createLinearGradient(0, 0, w, 0); for (const [q, c] of no ? [[0, '#222326'], [0.35, '#5a5c60'], [1, '#17181a']] : [[0, '#59636a'], [0.32, '#d3dade'], [0.6, '#8d979c'], [1, '#3a4247']]) m.addColorStop(q, c);
    for (const y0 of [0, h - t]) { g.fillStyle = m; g.beginPath(); g.roundRect(0, y0, w, t, y0 ? [0, 0, r, r] : [r, r, 0, 0]); g.fill(); g.fillStyle = 'rgba(0,0,0,0.42)'; g.fillRect(0, y0 ? y0 - 0.12 : t - 0.12, w, 0.24); g.fillRect(0, y0 + t * 0.48, w, 0.16); }
  });
}
/** Un cartelito de acrilico con la luz atras: `col` null = apagado, un vidrio ahumado. */
export function vidrio(x, y, w, h, col, r = 0.7) {
  pega('vid:' + w.toFixed(2) + 'x' + h.toFixed(2) + col, x, y, w, h, 2, (g, k) => {
    if (col) { g.save(); brillo(g, k, col, 1.8); g.fillStyle = col; g.beginPath(); g.roundRect(0.3, 0.3, w - 0.6, h - 0.6, r); g.fill(); g.restore(); }
    g.beginPath(); g.roundRect(0, 0, w, h, r); g.fillStyle = col || '#161b1d'; g.fill();
    g.save(); g.clip();
    const l = g.createRadialGradient(w / 2, h * 0.55, 0, w / 2, h * 0.55, w * 0.62); if (col) { l.addColorStop(0, 'rgba(255,255,255,0.42)'); l.addColorStop(0.6, 'rgba(255,255,255,0.05)'); l.addColorStop(1, 'rgba(0,0,0,0.34)'); } else { l.addColorStop(0, 'rgba(255,255,255,0.05)'); l.addColorStop(1, 'rgba(0,0,0,0.25)'); }
    g.fillStyle = l; g.fillRect(0, 0, w, h); g.fillStyle = `rgba(255,255,255,${col ? 0.25 : 0.1})`; g.fillRect(0, 0, w, 0.4);
    g.restore(); g.lineWidth = 1 / k; g.strokeStyle = 'rgba(0,0,0,0.85)'; g.beginPath(); g.roundRect(0, 0, w, h, r); g.stroke();
  });
}

// ---- EL PANEL NEGRO DEL SUPER ETENDARD ------------------------------------------------------------------------------------
/** `tubos` = [x, y, w, h] de cada vidrio verde; `extra(g, k)` lo que va pintado encima. */
export function negro(clave, x, y, w, h, tubos, extra) {
  pega('neg:' + clave + ':' + w.toFixed(1) + 'x' + h.toFixed(1), x, y, w, h, 1, (g, k) => {
    const rnd = K.azar(31);
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.roundRect(-0.35, -0.2, w + 0.7, h + 0.75, 1.5); g.fill();
    g.save(); g.beginPath(); g.roundRect(0, 0, w, h, 1.2); g.clip();
    const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#1d2123'); l.addColorStop(1, '#0c0e0f'); g.fillStyle = l; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h * 1.2; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.14)'; g.fillRect(rnd() * w, rnd() * h, 0.34, 0.34); }
    g.restore();
    g.lineWidth = 0.34; g.strokeStyle = noche ? '#4d5659' : '#7f8a8d'; g.beginPath(); g.moveTo(0.4, 1.4); g.arcTo(0.4, 0.2, 1.6, 0.2, 1.2); g.lineTo(w - 1.6, 0.2); g.stroke();
    g.strokeStyle = 'rgba(120,132,136,0.35)'; g.beginPath(); g.roundRect(0.17, 0.17, w - 0.34, h - 0.34, 1.2); g.stroke();
    for (const [tx, ty, tw, th] of tubos) { g.save(); g.translate(tx, ty); kitSu.tuboFondo(g, tw, th); g.restore(); }
    if (extra) extra(g, k);
  });
  cieloEn(x, y, w, h, extra ? [...tubos, [2, 0.8, w - 4, tubos[0][1] - 1.4]] : tubos);   // (lo pintado encima, el indicativo, no cambia de color)
}
/** El vidrio abombado del tubo, encima de todo lo que dice. */
export const tuboVidrio = (x, y, w, h) => pega('tubo:' + w.toFixed(1) + 'x' + h.toFixed(1), x, y, w, h, 0, g => kitSu.tuboVidrio(g, w, h));

// ---- LAS LETRAS Y LAS BARRAS CON RESPLANDOR -------------------------------------------------------------------------------
/** Un texto FIJO con su resplandor, centrado en x (o desde x con `izq`): horneado. Para los que cambian de numero, fillText. */
export function letraLuz(txt, fuente, col, x, y, w, r, izq, tope) {
  pega('txt:' + txt + fuente + col + w.toFixed(1) + r + !!izq, izq ? x : x - w / 2, y - 9, w, 12, 2, (g, k) => { g.font = fuente; g.textAlign = izq ? 'left' : 'center'; g.fillStyle = col; if (r) brillo(g, k, col, r); g.fillText(txt, izq ? 0 : w / 2, 9, tope || w); });
}
/** Una barra encendida de w × h, llena hasta `u` (0..1): la barra entera se hornea y se pega recortada. `n` = en casilleros. */
export function barraLuz(x, y, w, h, u, col, n = 0) {
  if (!(u > 0)) return;
  const m = 1.2, c = hoja('barra:' + w.toFixed(1) + 'x' + h.toFixed(1) + col + n, w, h, m, (g, k) => {
    g.fillStyle = col; brillo(g, k, col, 0.6); if (!n) { g.fillRect(0, 0, w, h); return; }
    const p = w / n; for (let i = 0; i < n; i++) g.fillRect(i * p, 0, p - 0.6, h);
  });
  if (!c) { ctx.fillStyle = col; ctx.fillRect(x, y, w * Math.min(1, u), h); return; }
  const f = u >= 1 ? 1 : (m + w * u) / (w + 2 * m), sw = Math.max(1, Math.round(c.width * f)); ctx.drawImage(c, 0, 0, sw, c.height, x - m, y - m, (w + 2 * m) * sw / c.width, h + 2 * m);
}

// ---- EL RADAR -------------------------------------------------------------------------------------------------------------
/** La pantallita: el aro, la cruz y el barrido, que gira con `giro` (null = quieta, apagada). `V` = los verdes (o azules) de siempre. */
export function pantallaRadar(cx, cy, R, V, giro, fondo) {
  pega('radar:' + R + V.aro + V.lejos + fondo, cx - R, cy - R, 2 * R, 2 * R, 1, g => {
    if (fondo) { g.fillStyle = fondo; g.beginPath(); g.arc(R, R, R, 0, TAU); g.fill(); }
    g.strokeStyle = V.aro; g.lineWidth = 0.6; g.beginPath(); g.arc(R, R, R, 0, TAU); g.stroke();
    g.globalAlpha = 0.8; g.strokeStyle = V.lejos; g.lineWidth = 0.35; g.beginPath(); g.arc(R, R, R / 2, 0, TAU); g.moveTo(0, R); g.lineTo(2 * R, R); g.moveTo(R, 0); g.lineTo(R, 2 * R); g.stroke();
  });
  if (giro == null) return;
  const c = hoja('barrido:' + R + V.cerca + V.punta, 2 * R, 2 * R, 1, g => {   // el rayo y su estela, apuntando a la derecha
    for (let i = 8; i >= 0; i--) { g.globalAlpha = 0.9 * (1 - i / 9); g.strokeStyle = i ? V.cerca : V.punta; g.lineWidth = 0.75; g.beginPath(); g.moveTo(R, R); g.lineTo(R + Math.cos(-i * 0.12) * (R - 0.3), R + Math.sin(-i * 0.12) * (R - 0.3)); g.stroke(); }
  });
  if (!c) return;
  const liso = ctx.imageSmoothingEnabled; ctx.save(); ctx.imageSmoothingEnabled = true; ctx.translate(cx, cy); ctx.rotate(giro); ctx.drawImage(c, -R - 1, -R - 1, 2 * R + 2, 2 * R + 2); ctx.restore(); ctx.imageSmoothingEnabled = liso;
}
/** Un marco encendido (la ventana que avisa: DETECTANDO, el momento de soltar, la fila del que vuela). */
export const marcoLuz = (x, y, w, h, col, r = 1.2, grosor = 0.9, halo = 1.3) => pega('marco:' + w.toFixed(1) + 'x' + h.toFixed(1) + col + grosor, x, y, w, h, 3, (g, k) => { g.strokeStyle = col; g.lineWidth = grosor; brillo(g, k, col, halo); g.beginPath(); g.roundRect(0, 0, w, h, r); g.stroke(); });
/** Un punto encendido con su resplandor (el contacto, la luz de cada avion). */
export const punto = (cx, cy, r, col, halo) => pega('punto:' + r + col + halo, cx - r, cy - r, 2 * r, 2 * r, 2, (g, k) => { g.fillStyle = col; if (halo) brillo(g, k, col, halo); g.beginPath(); g.arc(r, r, r, 0, TAU); g.fill(); });

// ---- LAS SILUETAS ---------------------------------------------------------------------------------------------------------
const caminos = new Map();
function camino(k) {
  let p = caminos.get(k); if (p) return p;
  p = new Path2D(); const m = SILUETAS[k];
  for (const l of [...m.l, ...(m.r || [])]) { p.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) p.lineTo(l[i], l[i + 1]); p.closePath(); }
  caminos.set(k, p); return p;
}
/** EL AVION QUE VOLAS, de arriba, en una caja de `l` de largo por `alto`. `modo` 'hueco' = solo el contorno; `sombra` = el halo oscuro que lo despega;
 *  `gasta` = la pintura saltada, en mordidas por punto cuadrado; `cual` = otro avion. */
export function avion(cx, cy, l, col, { alto = 7, hueco = false, sombra = false, giro = 1, gasta = 0, cual = '' } = {}) {
  const av = cual || (SILUETAS[K.avion] ? K.avion : 'sky'), m = 1.5;
  const c = hoja('avion:' + av + l + 'x' + alto + col + hueco + sombra + gasta, l, alto, m, (g, k) => {
    const m = SILUETAS[av], e = Math.min(l / m.w, alto / (m.r ? 0.62 : m.h)), regla = m.r ? 'nonzero' : 'evenodd';
    if (sombra) brillo(g, k, '#000', 0.5);
    g.save(); g.translate(l / 2, alto / 2); g.scale(e, e);
    if (hueco) { g.strokeStyle = col; g.lineWidth = 0.4 / e; g.stroke(camino(av)); } else { g.fillStyle = col; g.fill(camino(av), regla); }
    g.restore(); if (gasta) saltar(g, 0, 0, l, alto, l * alto * gasta, 733);
  });
  if (!c) return;
  const w = c.width / esc, h = c.height / esc, x = alPixel(cx - l / 2 - m), y = alPixel(cy - alto / 2 - m);
  if (giro === 1) { ctx.drawImage(c, x, y, w, h); return; }
  ctx.save(); ctx.translate(cx, 0); ctx.scale(Math.abs(giro) < 0.02 ? 0.02 : giro, 1); ctx.drawImage(c, x - cx, y, w, h); ctx.restore();   // (la media vuelta: 1 → -1, sobre su propio eje)
}
const R = (g, x, y, w, h) => g.fillRect(x, y, w, h), Pol = (g, ...q) => { g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
/** Los que no tienen malla, a trazo en la caja de su dibujo de pixeles: el portacontenedores, el muelle con su grua y la bandera. */
const TRAZOS = {
  buque_carga: [11, 5, g => { Pol(g, [0.1, 3.2], [8, 3.2], [11, 2.65], [9.9, 5], [0.7, 5]); R(g, 0.3, 0.7, 1.6, 2.6); R(g, 0.8, -0.1, 0.26, 0.9); for (const [x, y] of [[2.4, 1.3], [4.6, 1.3], [6.8, 1.9]]) { R(g, x, y, 0.9, 3.2 - y); R(g, x + 1.05, y, 0.9, 3.2 - y); } }],
  bandera: [6, 7, g => { R(g, 0.1, 0, 0.62, 7); g.beginPath(); g.moveTo(0.72, 0.3); g.bezierCurveTo(2.2, -0.35, 3.6, 1.15, 5.6, 0.45); g.lineTo(5.6, 3.5); g.bezierCurveTo(3.6, 4.2, 2.2, 2.75, 0.72, 3.4); g.closePath(); g.fill(); }],
  puerto: [7, 6, (g, c1, c2) => { g.fillStyle = c2; R(g, 0.7, 0.2, 0.7, 4); R(g, 0.1, 0.1, 4.6, 0.6); Pol(g, [1.3, 2.4], [1.3, 1.7], [2.6, 0.6], [3.2, 0.6]); R(g, 4, 0.6, 0.28, 1.3); R(g, 3.65, 1.7, 1, 0.7); g.fillStyle = c1; R(g, 0, 4, 7, 0.9); for (const x of [0.4, 2.2, 4, 5.8]) R(g, x, 4.8, 0.75, 1.2); }],
};
/** Un dibujo de pixeles ALISADO (Scale2x cuatro veces): el mismo dibujo sin los escalones. */
export function alisado(filas) {
  let m = filas.map(f => f.split(''));
  for (let v = 0; v < 4; v++) {
    const n = [], q = (j, i) => (m[j] && m[j][i]) || '.';
    for (let j = 0; j < m.length; j++) {
      const a = [], b = [];
      for (let i = 0; i < m[0].length; i++) {
        const p = q(j, i), A = q(j - 1, i), B = q(j, i + 1), C = q(j, i - 1), D = q(j + 1, i);
        a.push(C === A && C !== D && A !== B ? A : p, A === B && A !== C && B !== D ? B : p); b.push(D === C && D !== B && C !== A ? C : p, B === D && B !== A && D !== C ? D : p);
      }
      n.push(a, b);
    }
    m = n;
  }
  return m;
}
/** Pinta un dibujo alisado en w × h ('#' = col, '+' = col2). */
export function pintaAlisado(g, filas, x, y, w, h, col, col2 = col) {
  const m = alisado(filas), c = document.createElement('canvas'); c.width = m[0].length; c.height = m.length; const q = c.getContext('2d');
  m.forEach((f, j) => f.forEach((v, i) => { if (v !== '#' && v !== '+') return; q.fillStyle = v === '+' ? col2 : col; q.fillRect(i, j, 1, 1); }));
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, x, y, w, h);
}
/** LA SILUETA DEL BUQUE de la ruta, con la linea de agua en `cy` y del `largo` que se pida (23/12: la misma en la lamina de la bomba y en
 *  la tecla del tutorial, render/mando.js y glifos.js). */
export function buqueA(cx, cy, n, col, largo = 12.4) {
  const f = largo / 12.4, w = 13 * f, h = 6.4 * f;
  pega('buque:' + n + col + (f === 1 ? '' : '@' + largo), cx - w / 2, cy - h, w, h, 0.5, g => { g.fillStyle = col; g.translate(w / 2, h - SILUETAS[n].h * largo * 1.12 / 2); g.scale(largo, largo * 1.12); g.fill(camino(n), 'evenodd'); });
}
/** Un icono de la ruta, con el mismo centro que `iconoEn`: el buque por su silueta, el puerto a trazo, los demas alisados. */
export function iconoA(cx, cy, n, col, col2 = col) {
  if (SILUETAS[n]) { buqueA(cx + 0.5, cy + 2.8, n, col); return; }
  const v = TRAZOS[n], d = ICONOS[n];
  if (v) pega('trazo:' + n + col + col2, cx + 0.5 - v[0] / 2, cy + 0.5 - v[1] / 2, v[0], v[1], 1, g => { g.fillStyle = col; v[2](g, col, col2); });
  else if (d && d.pix && !d.pal) { const w = d.pix[0].length, h = d.pix.length; pega('liso:' + n + col + col2, cx + 0.5 - w / 2, cy + 0.5 - h / 2, w, h, 0.5, g => pintaAlisado(g, d.pix, 0, 0, w, h, col, col2)); }
  else K.icono(cx, cy, n, col, col2);
}
/** LOS TRES MISILES, a trazo y con las proporciones de los de verdad (largo = 1, la ojiva a la izquierda): SEA DART 4,4 m × 0,42 y 0,91 de
 *  envergadura; SEA CAT 1,48 m × 0,19 y 0,65 a 0,70 (corto, de alas grandes en flecha); SEA WOLF 1,9 m × 0,18 y 0,45. Media silueta: se espeja. */
export const MISILES = {
  'SEA DART': [[0, 0], [0.09, 0.026], [0.13, 0.048], [0.36, 0.048], [0.44, 0.088], [0.7, 0.088], [0.72, 0.048], [0.8, 0.048], [0.87, 0.115], [0.96, 0.115], [0.965, 0.048], [1, 0.048]],
  'SEA CAT': [[0, 0], [0.04, 0.036], [0.13, 0.068], [0.33, 0.068], [0.6, 0.232], [0.7, 0.232], [0.66, 0.068], [0.84, 0.068], [0.9, 0.135], [1, 0.135], [0.985, 0.055], [1, 0.05]],
  'SEA WOLF': [[0, 0], [0.05, 0.03], [0.14, 0.05], [0.4, 0.05], [0.56, 0.12], [0.68, 0.12], [0.69, 0.05], [0.86, 0.05], [0.92, 0.095], [0.985, 0.095], [0.985, 0.045], [1, 0.045]],
};
export function misil(cx, cy, l, nombre, col) {
  pega('misil:' + nombre + l + col, cx - l / 2, cy - l / 4, l, l / 2, 0.5, g => {
    const m = MISILES[nombre] || MISILES['SEA DART']; g.translate(0, l / 4); g.scale(l, l); g.fillStyle = col; g.beginPath();
    m.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); m.slice(1).reverse().forEach(([a, b]) => g.lineTo(a, -b)); g.closePath(); g.fill();
  });
}

// ---- LOS PUNTOS -----------------------------------------------------------------------------------------------------------
/** Los digitos del contador: una tira del 0 al 9 (y otra vez el 0) que se pega corrida. */
export const tiraDigitos = (id, dw, dh, letra, fam) => hoja('tira:' + id + dw.toFixed(2), dw, dh * 11, 0, g => { g.fillStyle = '#0d1113'; g.fillRect(0, 0, dw, dh * 11); g.font = uiFont(fam, 10.4, ''); g.textAlign = 'center'; g.fillStyle = letra; for (let i = 0; i <= 10; i++) g.fillText(String(i % 10), dw / 2, dh * i + dh / 2 + 3.6); });
/** Lo que lo hace tambor: la sombra de arriba y de abajo, el filo de luz y las juntas. */
export const sombraTambor = (x, y, dw, dh, n) => pega('tambor:' + n + dw.toFixed(2), x, y, n * dw, dh, 0, g => {
  const s = g.createLinearGradient(0, 0, 0, dh); s.addColorStop(0, 'rgba(0,0,0,0.8)'); s.addColorStop(0.26, 'rgba(0,0,0,0.08)'); s.addColorStop(0.45, 'rgba(255,255,255,0.12)');
  s.addColorStop(0.7, 'rgba(0,0,0,0.06)'); s.addColorStop(1, 'rgba(0,0,0,0.78)'); g.fillStyle = s; g.fillRect(0, 0, n * dw, dh);
  for (let i = 1; i < n; i++) { g.fillStyle = '#000'; g.fillRect(i * dw - 0.3, 0, 0.6, dh); g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(i * dw + 0.3, 0, 1 / 3, dh); }
});

// ---- LA REPISA DE LA ESCUADRILLA (22/12/2026, el autor: "el estilo de este no encaja con el resto de la UI creo") --------------------------
// La misma de SECUNDARIA: un hueco de chapa oscura con las rayas grabadas y una lamparita por renglon. El numero, el avion y el indicativo van
// PINTADOS, con la pintura gastada de los nombres de los relojes; el color del estado lo da la lamparita, no el dibujo entero.
const HUECO = { B: 1.1, R: 2.1 };
/** La chapa con su hueco; `rayas` = las alturas de las rayas grabadas entre renglones. */
export function repisa(clave, x, y, w, h, rayas, sem) {
  chapa(clave, x, y, w, h, [], [], sem);
  pega('repisa:' + clave + w.toFixed(1) + 'x' + h.toFixed(1), x, y, w, h, 0, (g, k) => {
    const { B, R: r } = HUECO, a = w - 2 * B, b = h - 2 * B, p = 1 / k, cam = q => q.roundRect(B, B, a, b, r);
    g.lineWidth = 0.7; const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, 'rgba(0,0,0,0.75)'); f.addColorStop(0.5, 'rgba(0,0,0,0.35)'); f.addColorStop(1, 'rgba(255,255,255,0.32)'); g.strokeStyle = f; g.beginPath(); cam(g); g.stroke();   // el canto: la luz viene de arriba a la izquierda
    g.fillStyle = 'rgba(8,10,12,0.55)'; g.beginPath(); cam(g); g.fill();
    g.save(); g.beginPath(); cam(g); g.clip();   // la sombra que tira el borde, corta: el hueco es angosto
    for (const [dx, dy, l, f1] of [[0, 1, 2.4, 0.5], [1, 0, 1.7, 0.34]]) { const s = g.createLinearGradient(B, B, B + dx * l, B + dy * l); s.addColorStop(0, `rgba(0,0,0,${f1})`); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(B, B, dx ? l : a, dy ? l : b); }
    g.restore();
    for (const yy of rayas) { g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(B + 0.9, yy, a - 1.8, p); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(B + 0.9, yy + p, a - 1.8, p); }
    for (const [rx, ry] of [[1.15, 1.15], [w - 1.15, 1.15], [1.15, h - 1.15], [w - 1.15, h - 1.15]]) K.remache(g, rx, ry);
  });
}
/** La lamparita de SECUNDARIA (hud.js lampara), horneada: `col` null = apagada, un vidrio oscuro. */
export const lamparita = (cx, cy, col, z = 0.72) => pega('lamparita:' + col + z, cx - 1.75 * z, cy - 1.75 * z, 3.5 * z, 3.5 * z, 2, g => {
  g.translate(1.75 * z, 1.75 * z); g.scale(z, z); const disco = (r, c, dx = 0, dy = 0) => { g.fillStyle = c; g.beginPath(); g.arc(dx, dy, r, 0, TAU); g.fill(); };
  disco(1.75, '#05070a'); g.strokeStyle = 'rgba(200,208,212,0.45)'; g.lineWidth = 0.35; g.beginPath(); g.arc(0, 0, 1.75, Math.PI * 0.1, Math.PI * 0.9); g.stroke();
  if (!col) { disco(1.25, '#1d2226'); disco(0.4, 'rgba(255,255,255,0.22)', -0.45, -0.45); return; }
  const h = g.createRadialGradient(0, 0, 0, 0, 0, 4.2); h.addColorStop(0, col + '73'); h.addColorStop(1, col + '00'); disco(4.2, h);
  disco(1.25, col); disco(0.45, 'rgba(255,255,255,0.8)', -0.4, -0.4);
});
/** LA AMENAZA (22/12, el autor: "y esto hay qe mejorarlo tambien"): cinco lamparitas rojas en su chapa, `n` prendidas de a media (la media, a media
 *  luz). En el Super Etendard, cinco casilleros del tubo. */
export function amenaza(x, y, w, h, n, col) {
  if (K.su) {
    const vx = 1.2, vy = 1, vw = w - 2.4, vh = h - 2, bx = x + 3.2, by = y + 2.5, bw = w - 5.8, bh = h - 5;
    negro('amenaza', x, y, w, h, [[vx, vy, vw, vh]]);
    pega('amenCasillas' + bw.toFixed(1), bx, by, bw, bh, 0, g => { g.fillStyle = '#143a1c'; for (let i = 0; i < 5; i++) g.fillRect(i * bw / 5, 0, bw / 5 - 0.6, bh); });
    barraLuz(bx, by, bw, bh, n / 5, col, 5); tuboVidrio(x + vx, y + vy, vw, vh); return;
  }
  const vx = 3.4, vw = w - 2 * vx;
  chapa('amenaza', x, y, w, h, [[vx, 1.3, vw, h - 2.6, 0.8]], [[1.75, h / 2, 0.75], [w - 1.75, h / 2, 0.75]], 43);
  for (let i = 0; i < 5; i++) {
    const cx = x + vx + vw * (i + 0.5) / 5, cy = y + h / 2, k = Math.max(0, Math.min(1, n - i));
    lamparita(cx, cy, null, 1); if (k > 0) { ctx.save(); ctx.globalAlpha *= k < 1 ? 0.5 : 1; lamparita(cx, cy, col, 1); ctx.restore(); }
  }
  luz(x + vx, y + 1.3, vw, h - 2.6, 0.9, 0.5);
}
/** El numero de un renglon, pintado: centrado en (cx, cy). */
export const numeroPintado = (n, cx, cy, col, fuente) => pega('numero:' + n + col + fuente, cx - 2, cy - 2.6, 4, 5.2, 0, g => { g.font = fuente; g.textAlign = 'center'; g.fillStyle = col; g.fillText(String(n), 2, 4.35); saltar(g, 0.4, 0.6, 3.2, 4, 5, n * 389 + 7); });
/** La banderita del Peru, pintada: va donde el numero. */
export const banderaPeru = (cx, cy, down) => pega('bandera' + !!down, cx - 1.2, cy - 1.7, 2.1, 3.4, 0, g => { for (let i = 0; i < 3; i++) { g.fillStyle = down ? ['#4c4543', '#6d6f6e'][i % 2] : pintado(i % 2 ? '#efeae0' : '#cf3a30', 0.35); g.fillRect(i * 0.7, 0, 0.7, 3.4); } saltar(g, 0, 0, 2.1, 3.4, 5, 57); });
/** El renglon del que vuela: la luz de su lamparita (en `lx`) que baña la chapa. */
export function bañoLuz(x, y, w, h, lx, col) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  pega('baño:' + w.toFixed(1) + 'x' + h.toFixed(1) + col, x, y, w, h, 0, g => { g.fillStyle = col + '1c'; g.fillRect(0, 0, w, h); g.translate(lx - x, h / 2); g.scale(1, h / w * 0.62); const l = g.createRadialGradient(0, 0, 0, 0, 0, w); l.addColorStop(0, col + '68'); l.addColorStop(0.5, col + '26'); l.addColorStop(1, col + '00'); g.fillStyle = l; g.fillRect(-2 * w, -4 * w, 4 * w, 8 * w); });
  ctx.restore();
}
/** La flecha del que vuela, desde afuera, con la punta en (x, cy). */
export const flecha = (x, cy, col) => pega('flecha:' + col, x - 3, cy - 2.3, 3, 4.6, 1, (g, k) => {
  const tri = d => { g.beginPath(); g.moveTo(3 + d * 1.5, 2.3); g.lineTo(-d * 0.6, 2.3 - 2.3 - d); g.lineTo(-d * 0.6, 2.3 + 2.3 + d); g.closePath(); };
  g.save(); g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 0.7 * k; g.shadowOffsetX = 0.2 * k; g.shadowOffsetY = 0.4 * k; g.fillStyle = '#0b1115'; tri(0.3); g.fill(); g.restore();
  g.fillStyle = col; tri(0); g.fill(); g.save(); tri(0); g.clip(); const l = g.createLinearGradient(0, 0, 0, 4.6); l.addColorStop(0, 'rgba(255,255,255,0.4)'); l.addColorStop(0.5, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = l; g.fillRect(-1, -1, 5, 7); g.restore();
});

// ---- LAS LENGUETAS --------------------------------------------------------------------------------------------------------
/** El fondo de una lengueta de la escuadrilla: la chapita, su ventana (`fondo`: DERRIBADO la lleva roja) y la luz del color del aviso. */
export const lengueta = (x, y, w, h, col, fondo) => pega('lengueta:' + w + col + fondo, x, y, w, h, 1.5, (g, k) => {
  if (K.su) { g.fillStyle = '#0b0e0f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4d5659'; g.lineWidth = 0.3; g.strokeRect(0.15, 0.15, w - 0.3, h - 0.3); g.fillStyle = fondo || '#04120a'; g.fillRect(1, 0.7, w - 1.6, h - 1.4); }
  else {
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(-0.3, -0.2, w + 0.6, h + 0.6); g.fillStyle = chapaDe()[1]; g.beginPath(); g.roundRect(0, 0, w, h, 0.7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0.5, 0, w - 1, 1 / k);
    g.fillStyle = fondo || '#0b0f11'; g.beginPath(); g.roundRect(1, 0.7, w - 1.7, h - 1.4, 0.4); g.fill();
  }
  g.fillStyle = col; brillo(g, k, col, 0.7); g.fillRect(0, 0.5, 0.8, h - 1);
});
