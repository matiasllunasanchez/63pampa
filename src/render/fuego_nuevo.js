// EL FUEGO NUEVO (23/12, UPGRADE, pieza `fuego`; el autor: "las balas con sus colores y sus impactos… las balas de los buques a media y corta
// distancia… quiza como chispazos"). SOLO DIBUJO: cuando sale, por donde va y cuanto daña cada tiro es de siempre.
//
//   1. LA TRAZADORA. Una raya de luz que se afina hacia atras, con su alma clara, y chispas que se le van cayendo. DOS COLORES: lo tuyo y de los
//      tuyos, ambar; lo que viene hacia vos, ROJO. Asi se sabe de un golpe de vista de quien es cada bala.
//   2. EL IMPACTO. En la chapa, un chispazo con rebotes y una bocanada; en el agua, el surtidor (render/salpicadura.js); en tierra, terrones y polvo.
//   3. LA COLUMNA de la bomba en tierra: polvo y terrones con la luz del clima. En el agua, el surtidor.
import { upgrade } from '../core/upgrade.js';
import { run } from '../core/run.js';
import { proj } from '../core/fx.js';
import { impactos } from '../core/impactos.js';
import { HOJAS } from '../core/hojas_explosion.js';
import { zVista, blanco } from '../core/blanco.js';
import { ctx, SC } from './ctx.js';
import { clima } from './climas_nuevos.js';
import { aguaNueva, penacho } from './salpicadura.js';
import { copo } from './explosion_nueva.js';
import { luzNoche } from './noche.js';

export const fuegoNuevo = () => upgrade('fuego');
export const medida = { rayas: 0, impactos: 0, columnas: 0 };
const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const Q = v => Math.round(v * SC) / SC, P2 = Math.PI * 2;

// ---------------- LOS COLORES ----------------
export const TUYA = { alma: '#fffbe6', cuerpo: '#ffc14a', cola: '#e0701c', rgb: [255, 176, 70] };
export const SUYA = { alma: '#fff0e4', cuerpo: '#ff5a38', cola: '#e02c1a', rgb: [255, 72, 40] };
const HALOS = new Map();
/** El resplandor redondo de un color, horneado una vez. */
export function halo(x, y, r, rgb, a) {
  if (!(r > 0.3) || a <= 0.01) return;
  const key = rgb.join(); let c = HALOS.get(key);
  if (!c) { c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d'), q = g.createRadialGradient(24, 24, 0, 24, 24, 24), s = rgb.join(',');
    q.addColorStop(0, `rgba(${s},.95)`); q.addColorStop(.3, `rgba(${s},.42)`); q.addColorStop(.65, `rgba(${s},.10)`); q.addColorStop(1, `rgba(${s},0)`); g.fillStyle = q; g.fillRect(0, 0, 48, 48); HALOS.set(key, c); }
  const op = ctx.globalCompositeOperation, al = ctx.globalAlpha, sm = ctx.imageSmoothingEnabled;
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); ctx.imageSmoothingEnabled = true; ctx.drawImage(c, x - r, y - r, r * 2, r * 2);
  ctx.globalCompositeOperation = op; ctx.globalAlpha = al; ctx.imageSmoothingEnabled = sm;
}
const punto = (x, y, w) => ctx.fillRect(Q(x - w / 2), Q(y - w / 2), Math.max(1 / SC, w), Math.max(1 / SC, w));

// ---------------- LA TRAZADORA ----------------
/** De la cola `b` a la punta `a` ({x, y, k}: k = pixeles por metro). `g` = cuanto engorda; `al` = se ve; `sem` = su semilla. */
export function trazadora(a, b, pal, { g = 1, al = 1, sem = 0, chispas = 1 } = {}) {
  let dx = a.x - b.x, dy = a.y - b.y, L = Math.hypot(dx, dy); medida.rayas++;
  const wa = Math.max(0.8 * Math.sqrt(g), Math.min(3.2, a.k * 0.15 * g)), wb = Math.max(0.2, Math.min(wa, b.k * 0.15 * g) * 0.3);
  // de frente la raya se junta en un punto: un piso de largo para que siga siendo una raya y no un cuadradito
  if (L < 0.01) { dx = 0; dy = 1; L = 1; } const piso = wa * 3.4, ux = dx / L, uy = dy / L; let bx = b.x, by = b.y; if (L < piso) { bx = a.x - ux * piso; by = a.y - uy * piso; L = piso; }
  const nx = -uy, ny = ux, late = 0.86 + 0.14 * h1(sem, run.t * 40 | 0);
  ctx.save(); ctx.globalAlpha = 1;
  halo(a.x, a.y, wa * 4.2 + 1.8, pal.rgb, 0.8 * al * late);
  const capa = (col, w, w2, desde, alfa) => {
    const x0 = bx + ux * L * desde, y0 = by + uy * L * desde; ctx.globalAlpha = alfa * al; ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(x0 + nx * w2, y0 + ny * w2); ctx.lineTo(a.x + nx * w, a.y + ny * w); ctx.arc(a.x, a.y, w, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true); ctx.lineTo(x0 - nx * w2, y0 - ny * w2); ctx.closePath(); ctx.fill();
  };
  capa(pal.cola, wa, wb, 0, 0.42); capa(pal.cuerpo, wa * 0.78, wb, 0.28, 0.88); capa(pal.alma, wa * 0.44, wb * 0.5, 0.52, 1);
  // LAS CHISPAS que suelta: pocas, chicas, y cada vez en otro lado (a 24 por segundo)
  const n = Math.min(5, Math.round(chispas * (1 + a.k * 0.35))), tic = run.t * 24 | 0;
  for (let i = 0; i < n; i++) { const u = h1(sem + tic, i), d = (h1(sem + tic, i + 9) - 0.5) * wa * (2.4 + 3 * (1 - u)); ctx.globalAlpha = al * (0.35 + 0.65 * u); ctx.fillStyle = u > 0.6 ? pal.alma : pal.cuerpo;
    punto(bx + dx / Math.hypot(dx, dy) * L * u + nx * d, by + dy / Math.hypot(dx, dy) * L * u + ny * d, Math.min(1, wa * 0.42)); }
  ctx.restore(); ctx.globalAlpha = 1;
}
/** EL FOGONAZO de una boca de fuego: una estrella corta que cambia en cada tiro, con su humito. `u` 0..1 = su vida. */
export function fogonazo(x, y, r, u, pal, sem) {
  const v = 1 - u; if (v <= 0) return; ctx.save();
  if (u > 0.2) copo(x + r * u * 0.5, y - r * u * 0.7, r * (0.8 + u * 1.3), 1, sem, 0.5 * v, false);
  halo(x, y, r * 2.2, pal.rgb, 0.9 * v);
  const n = 5, a0 = h1(sem, 1) * P2; ctx.fillStyle = pal.cuerpo; ctx.globalAlpha = v;
  for (const [q, col] of [[1, pal.cuerpo], [0.6, pal.alma]]) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const d = r * q * v * (i % 2 ? 0.28 : 0.65 + 0.6 * h1(sem + 3, i)), a = a0 + i * Math.PI / n; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } ctx.closePath(); ctx.fill(); }
  ctx.restore(); ctx.globalAlpha = 1;
}

/** EL CAÑON CON EL PODER RASANTE (23/12, el autor: "fijate si pueden mejorar mas que nada desde el poder de rasante"). Con el avion grande y a 45
 *  grados el fogonazo quedaba tapado por el ala. Lenguas de fuego hacia adelante (`a` = para donde tira), la luz en la chapa y el humo que se
 *  queda atras. `t` = desde el ultimo tiro (s); `n` = que tiro es (cada uno sale distinto); `u` = pixeles por unidad del avion. */
export function fuegoDeCanon(x, y, a, u, t, n, cad, fuerza = 1) {
  const cx = Math.cos(a), cy = Math.sin(a); ctx.save();
  for (let j = 0; j < Math.min(6, n); j++) { const e = t + j / cad; if (e > 0.4) break; const w = e / 0.4, h = h1(n - j, 5);
    copo(x + cx * u * 2 - u * (70 * e) , y + cy * u * 2 - u * (3 + 9 * h) * w, u * (1.6 + 5 * w), 1, (n - j) * 7, 0.34 * (1 - w) * (1 - w), false); }
  if (t < 0.055) { const v = 1 - t / 0.055, L = u * (9 + 5 * h1(n, 1)) * fuerza * (0.55 + 0.45 * v);
    halo(x + cx * L * 0.35, y + cy * L * 0.35, L * 1.5, TUYA.rgb, 0.85 * v); halo(x - cx * L * 0.5, y - u, L * 1.1, [255, 170, 90], 0.45 * v);
    for (const [q, w, col] of [[1, 0.20, TUYA.cola], [0.74, 0.15, TUYA.cuerpo], [0.48, 0.09, TUYA.alma]]) { ctx.fillStyle = col; ctx.globalAlpha = q === 1 ? 0.8 : 1;
      for (let i = -1; i < 2; i++) { const b = a + i * (0.42 + 0.2 * h1(n, i + 9)), l = L * q * (i ? 0.45 + 0.2 * h1(n, i + 3) : 1), px = -Math.sin(b), py = Math.cos(b), g = L * w * (i ? 0.6 : 1);
        ctx.beginPath(); ctx.moveTo(x - px * g * 0.4, y - py * g * 0.4); ctx.lineTo(x + Math.cos(b) * l * 0.35 - px * g, y + Math.sin(b) * l * 0.35 - py * g); ctx.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); ctx.lineTo(x + Math.cos(b) * l * 0.35 + px * g, y + Math.sin(b) * l * 0.35 + py * g); ctx.lineTo(x + px * g * 0.4, y + py * g * 0.4); ctx.closePath(); ctx.fill(); } } }
  ctx.restore(); ctx.globalAlpha = 1;
}
/** La luz de la trazadora en el agua, cuando va pegada: una mancha achatada que corre debajo. */
export function reflejoDeBala(s, alto, k) { const a = 0.5 * Math.max(0, 1 - alto / 11); if (a < 0.03) return; ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1, 0.34); halo(0, 0, Math.max(3, Math.min(16, k * 1.9)), TUYA.rgb, a); ctx.restore(); }

// ---------------- EL IMPACTO ----------------
/** UN CHISPAZO en pantalla, de `r` pixeles de alcance, en la edad `t`: el destello, los rebotes que saltan, frenan y caen, y la bocanada. */
export function chispazoEn(x, y, r, t, sem, { n = 12, dura = 0.42, humo = 1, sesgo = 0, pal = TUYA, fino = 1 } = {}) {
  const u = t / dura; ctx.save();
  if (humo && t < dura * 1.9) { const w = t / (dura * 1.9); copo(x, y - r * 0.5 * w, r * (0.35 + 0.8 * Math.sqrt(w)) * humo, 1, sem, 0.55 * humo * (1 - w), false); }
  if (t < 0.09) { const v = 1 - t / 0.09; halo(x, y, r * 0.95, pal.rgb, v); ctx.globalAlpha = 1; ctx.fillStyle = '#fffdf0';
    const a0 = h1(sem, 77) * P2; ctx.beginPath(); for (let i = 0; i < 8; i++) { const d = r * v * (i % 2 ? 0.09 : i % 4 ? 0.26 : 0.46), a = a0 + i * Math.PI / 4; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } ctx.closePath(); ctx.fill(); }
  if (u < 1) { ctx.lineCap = 'butt';
    const donde = (i, q) => { const a = h1(sem, i) * P2, v = r * (1.4 + 3.6 * h1(sem + 1, i) ** 1.6), f = (1 - Math.exp(-5 * q)) / 5; return [x + (Math.cos(a) * v + sesgo * r) * f, y + (Math.sin(a) * v - r * 0.9) * f + r * 5.5 * q * q]; };
    for (let i = 0; i < n; i++) { const vida = dura * (0.35 + 0.65 * h1(sem + 2, i)); if (t >= vida) continue; const w = t / vida, [x1, y1] = donde(i, t), [x0, y0] = donde(i, Math.max(0, t - 0.05));
      ctx.globalAlpha = 1 - w * w; ctx.strokeStyle = w < 0.3 ? '#fffbe0' : w < 0.65 ? '#ffbf52' : '#e2571d'; ctx.lineWidth = Math.max(1 / SC, Math.min(0.9, r * 0.06 * (1 - w * 0.5))) * fino; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); } }
  ctx.restore(); ctx.globalAlpha = 1;
}
/** Todos los impactos vivos. Va con el mundo, antes del avion (render/world.js drawPiques). */
export function dibujaImpactos(encima = false) {
  if (!fuegoNuevo()) { impactos.length = 0; return; }
  for (let i = impactos.length - 1; i >= 0; i--) {
    const o = impactos[i], av = o.pega && o.pega !== 'buque' ? o.pega : null; if (!!av !== encima && !(run.t - o.t0 > 1.2)) continue;   // (el del avion, en la pasada de encima: lo que chocaste ya esta mas cerca y lo taparia)
    const t = run.t - o.t0, dura = o.clase === 'tierra' ? 0.8 : o.clase === 'choque' ? 1.0 : 0.85, z = av ? Math.max(6, av.z) : o.pega === 'buque' ? blanco.z : o.wz - run.dist;
    if (t < 0 || t > dura || z < 3) { impactos.splice(i, 1); continue; }
    const s = av ? proj(av.x, av.y, z) : proj(o.x, o.y, o.pega || (blanco.on && Math.abs(z - blanco.z) < 6) ? zVista(z) : z); if (s.x < -60 || s.x > 540) continue; medida.impactos++;
    if (o.clase === 'tierra') { salpicaTierra(s, t, dura, 1.6 * o.k, 0.8 * o.k, o.s); continue; }
    // (un piso y un techo: de lejos tiene que verse, y de cerca no puede tapar al blanco)
    const r = Math.max(4.5, Math.min(30, s.k * 1.15)) * Math.sqrt(o.k) * (o.clase === 'choque' ? 1.7 : 1);
    chispazoEn(s.x, s.y, r, t, o.s, o.clase === 'choque' ? { n: av ? 60 : 34, dura: 0.75, fino: av ? 0.6 : 1 } : o.clase === 'hierro' ? { n: 24, dura: 0.62, humo: 0.22, fino: 1.35 } : { n: 9 + Math.round(o.k * 3) });
    if (t < 0.1) luzNoche(ctx, s.x, s.y, r * 1.4, [255, 200, 120], 0.6 * (1 - t / 0.1));
  }
}

// ---------------- LA TIERRA QUE SALTA ----------------
// las bocanadas de la explosion, teñidas: una vez por clima y por suelo
const TINTAS = { turba: [132, 108, 80], arena: [206, 184, 142], negro: [74, 74, 80] }; let polvos = { v: -1 };
export function polvo(suelo, i) {
  if (polvos.v !== HOJAS.version) polvos = { v: HOJAS.version };
  const key = suelo + i; if (polvos[key] !== undefined) return polvos[key];
  const b = HOJAS.copo && HOJAS.copo(i); if (!b) return null;   // (todavia no cargo la hoja)
  const L = clima().elL, S = clima().elS, m = Math.max(...L), c = document.createElement('canvas'); c.width = c.height = b.width; const g = c.getContext('2d'); g.drawImage(b, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${TINTAS[suelo].map((v, q) => Math.min(255, v * (0.55 * S[q] + 0.62 * L[q] / Math.max(1, m)))  | 0)})`; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(b, 0, 0); return polvos[key] = c;
}
/** EL ESTALLIDO DE LA ANTIAEREA (en lugar de render/copos.js): un fogonazo con esquirlas y la nube negra que queda colgada, de varias bocanadas. */
export function nubeNegra(x, y, r, t, forma, a) {
  const sem = 31 + (forma | 0) * 57, q = 1 - Math.exp(-t * 14); ctx.save(); ctx.imageSmoothingEnabled = true;
  if (a > 0.02) for (let i = 0; i < 6; i++) { const c = polvo('negro', (i + forma) % 5); if (!c) break; const an = i * 2.4 + sem, d = i ? r * 0.55 * q * (0.6 + 0.5 * h1(sem, i)) : 0, w = r * (i ? 0.95 + 0.5 * h1(sem + 1, i) : 1.5) * (0.6 + 0.4 * q); ctx.globalAlpha = a * (i ? 0.85 : 1); ctx.drawImage(c, x + Math.cos(an) * d - w / 2, y + Math.sin(an) * d * 0.8 - w / 2, w, w); }
  ctx.restore(); if (t < 0.16) chispazoEn(x, y, Math.max(3, r * 1.1), t, sem, { n: 9, dura: 0.16, humo: 0, fino: 0.7 });
}
/** `s` = el pie proyectado; `alto` y `ancho` (medio) en metros. Sube de golpe en lenguas, se abre y el polvo queda y se va. */
export function salpicaTierra(s, t, vida, alto, ancho, sem, suelo = 'turba') {
  if (t < 0 || t >= vida || s.k <= 0) return; medida.columnas++;
  const k = s.k, u = t / vida, H = Math.min(150, alto * k), R = Math.max(0.8, Math.min(90, ancho * k)), sube = 1 - Math.exp(-t * 9), n = H < 6 ? 4 : H < 24 ? 9 : 18; sem |= 0;
  ctx.save(); ctx.imageSmoothingEnabled = true;
  for (let i = 0; i < n; i++) {   // las lenguas de polvo: las del medio, mas altas
    const c = polvo(suelo, i % 5); if (!c) break; const v = (i + 0.5) / n * 2 - 1, q = h1(sem, i), f = 0.18 + 0.82 * h1(sem + 1, i), y = f * (1 - v * v * 0.65) * H * sube * (1 - 0.30 * u * u), d = (R * 0.75 + H * 0.16) * (0.7 + 0.6 * q) * (0.55 + 0.75 * sube + 0.9 * u) * (1.15 - 0.45 * f);
    ctx.globalAlpha = Math.min(1, t / 0.03) * Math.min(1, (1 - u) * 1.7) * (0.92 - 0.25 * f); ctx.drawImage(c, s.x + v * R * (0.55 + 0.7 * u + 0.35 * f) - d / 2, s.y - y - d * 0.42, d, d * 0.92); }
  // los terrones, oscuros, con su arco
  const m = Math.min(60, 8 + H * 0.7) | 0, T = TINTAS[suelo], S = clima().elS, osc = `rgb(${T.map((v, q) => v * 0.42 * S[q] | 0)})`, cla = `rgb(${T.map((v, q) => Math.min(255, v * 0.95 * S[q]) | 0)})`;
  for (let i = 0; i < m; i++) { const vx = (h1(sem + 4, i) - 0.5) * 2, vy = 0.75 + 0.75 * h1(sem + 5, i), T0 = 0.45 + 0.35 * h1(sem + 6, i), w = t / (T0 * Math.sqrt(Math.max(1, alto / 4))); if (w >= 1) continue; const y = H * vy * 4 * w * (1 - w); ctx.globalAlpha = 1 - w * w * w; ctx.fillStyle = i % 3 ? osc : cla;
    punto(s.x + vx * (R * 0.4 + R * 2.6 * w), s.y - y, Math.max(0.5, Math.min(2, k * 0.09 * (0.6 + h1(sem + 7, i))))); }
  ctx.restore(); ctx.globalAlpha = 1;
}
/** EN LUGAR DE drawColumna (render/columna.js): la misma vida, alto y ancho. Devuelve false si va la de antes. */
export function columnaNueva(b, c, alto, tierra, op) {
  if (!fuegoNuevo()) return false;
  if (!tierra) { if (!aguaNueva()) return false; penacho(b, c, alto, op); return true; }
  if (c.t >= 0) salpicaTierra(b, c.t, c.vida, alto, op.ancho || 2.6, Math.round(Math.abs(c.x) * 977)); return true;
}
