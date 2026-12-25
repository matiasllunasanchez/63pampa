// HUMO Y FUEGO EN PIXEL (23/12): lo que comparten el Sidewinder (render/aim9_nuevo.js) y el chaff con su bengala (render/chapitas_nuevas.js).
// Al pixel del mar (medio pixel del mundo), con la luz del clima. El mismo lenguaje que el fuego y el humo del Exocet (render/exocet_nuevo.js).
import { ctx, H } from './ctx.js';
import { run } from '../core/run.js';
import { cam } from '../core/state.js';
import { proj } from '../core/fx.js';
import { esTierraEn, alturaSuelo } from '../core/geografia.js';
import { enLasIslas } from './climas_nuevos.js';

export const PIX = .5;
export const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function ruido(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h1(i, j) * (1 - a) + h1(i + 1, j) * a) * (1 - b) + (h1(i, j + 1) * (1 - a) + h1(i + 1, j + 1) * a) * b; }
export const red = v => Math.round(v / PIX) * PIX;

// ---------------- EL COPO ----------------
const RADIOS = [1, 2, 3, 4, 5, 6, 8, 10, 13, 17, 22, 29, 38], COPOS = new Map(); let copoK = '';
// [sombra, luz]: el humo del cohete tira a rojizo (la estela del Sidewinder fue roja siempre: asi se la reconoce), el de la bengala es gris
const TINTA = { rojo: [[118, 66, 60], [240, 206, 192]], gris: [[104, 106, 112], [232, 232, 228]], plata: [[132, 142, 154], [244, 248, 252]], negro: [[26, 26, 30], [112, 110, 108]] };
/** Un copo de humo de radio `r` (unidades de pantalla) en (x, y). `cal` 0..3: cuanto lo enciende el fuego. */
export function copo(x, y, r, sem, cal, tinta, alfa, K, kid) {
  if (alfa < .02 || r < .4) return;
  kid = kid.replace(/^.*>|\d$/g, ''); if (kid !== copoK) { copoK = kid; COPOS.clear(); }
  let ir = 0; while (ir < RADIOS.length - 1 && RADIOS[ir] * PIX < r) ir++;
  const va = sem % 5, id = tinta + (ir * 100 + va * 10 + cal); let c = COPOS.get(id);
  if (!c) { const R = RADIOS[ir], n = R * 2 + 3, [cv, g] = lienzo(n, n), I = g.createImageData(n, n), d = I.data, B = [[0, 0, .66]], [so, lu] = TINTA[tinta], ml = Math.max(...K.l), ms = Math.max(...K.s), f = lim(ml * .82, .5, 1);
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + h1(va, i) * .8, q = .34 + .20 * h1(va + 9, i); B.push([Math.cos(a) * q, Math.sin(a) * q, .34 + .16 * h1(va + 5, i)]); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = (i - R - 1) / R, Y = (j - R - 1) / R; let z = -9, nx = 0, ny = 0;
      for (const [a, b, q] of B) { const e = q * q - (X - a) ** 2 - (Y - b) ** 2; if (e <= 0) continue; const h = Math.sqrt(e) + q * .35; if (h > z) { z = h; nx = (X - a) / q; ny = -(Y - b) / q; } }
      if (z < 0) continue; const bo = Math.hypot(X, Y); if (bo > .78 && h1(i * 7 + va, j * 3) < (bo - .78) * 3.2) continue;
      let t = .56 + (h1(va, 77) - .5) * .3 + .46 * ny + .16 * nx * Math.sign(K.sol[0] || 1) - .14 * Y; t = lim(Math.round((t + ((i + j) & 1 ? .04 : -.04)) * 4) / 4, 0, 1);
      const o = (j * n + i) * 4, ca = cal / 3 * (.88 - .35 * t); for (let m = 0; m < 3; m++) { const S = so[m] * (.55 + .45 * K.s[m] / ms) * (.6 + .4 * f), L = lu[m] * (.72 + .28 * K.l[m] / ml) * f, v = S + (L - S) * t; d[o + m] = v + ([255, 142, 54][m] - v) * ca; } d[o + 3] = 255; }
    g.putImageData(I, 0, 0); COPOS.set(id, c = cv); }
  const w = c.width * PIX, a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * Math.min(1, alfa); ctx.drawImage(c, red(x - w / 2), red(y - w / 2), w, w); ctx.globalAlpha = a0;
}

// ---------------- EL FUEGO ----------------
const FN = 128; let LF = null, IF = null;
const LLAMA = [[0, 120, 24, 12, 0], [.12, 206, 48, 20, 160], [.28, 248, 104, 30, 220], [.46, 255, 166, 58, 242], [.64, 255, 218, 124, 252], [.80, 255, 244, 206, 255], [1.01, 255, 253, 244, 255]];
/** Un chorro de fuego. `D` = [x, y, radio, u] seguidos, en pixeles finos: u va de 0 (la boca) a 1 (la punta). `sem` lo desfasa. */
export function fuego(D, sem = 0) {
  if (!LF) { LF = lienzo(FN, FN); IF = LF[1].createImageData(FN, FN); }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < D.length; i += 4) { x0 = Math.min(x0, D[i] - D[i + 2]); x1 = Math.max(x1, D[i] + D[i + 2]); y0 = Math.min(y0, D[i + 1] - D[i + 2]); y1 = Math.max(y1, D[i + 1] + D[i + 2]); }
  x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; const w = Math.min(FN, Math.ceil(x1) - x0 + 2), h = Math.min(FN, Math.ceil(y1) - y0 + 2), d = IF.data, t = run.t; if (!(w > 0 && h > 0)) return; d.fill(0);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = i + x0, Y = j + y0; let m = 0, mu = 0;
    for (let q = 0; q < D.length; q += 4) { const a = X - D[q], b = Y - D[q + 1], e = 1 - (a * a + b * b) / (D[q + 2] * D[q + 2]); if (e <= 0) continue; const c = Math.sqrt(e) * (1.2 - .66 * D[q + 3]); if (c > m) { m = c; mu = D[q + 3]; } }
    if (!m) continue; const r = ruido(i * .34 + sem * 9 + 40, j * .26 - t * 30 + 90) * .62 + ruido(i * .7 + sem, j * .5 - t * 47) * .38;
    m = m * (.80 + .42 * r) - (.08 + .34 * mu) * (1 - r) + ((i + j) & 1 ? .015 : -.015); if (m < .10) continue; m = Math.min(1, m);
    let k = LLAMA.length - 1; while (k && LLAMA[k][0] > m) k--; const c = LLAMA[k], o = (j * FN + i) * 4; d[o] = c[1]; d[o + 1] = c[2]; d[o + 2] = c[3]; d[o + 3] = c[4]; }
  LF[1].putImageData(IF, 0, 0); ctx.drawImage(LF[0], 0, 0, w, h, x0 * PIX, y0 * PIX, w * PIX, h * PIX);
}

// ---------------- LO QUE DEJA ABAJO ----------------
/** El piso debajo de (x, z): la altura, y si es agua. null donde no se sabe (LAS ISLAS tienen su propio suelo). */
export function piso(x, z) { if (enLasIslas()) return null; const wz = run.dist + z, tierra = esTierraEn(x, wz); return { y: tierra ? alturaSuelo(x, wz) : 0, agua: !tierra }; }
/** El reflejo de un fuego en el agua: rayitas cortadas por las olas, mas largas cuanto mas cerca. `R` = radio en unidades del mundo. */
export function reflejo(x, y, z, R, a, col = ['#ff7a2c', '#ffc46a'], sem = 0) {
  const P = piso(x, z); if (!P || !P.agua || a < .03 || y > 45) return; const g = proj(x, 0, z); if (!(g.k > 0) || g.y > H + 20) return;
  const n = 22, tic = Math.floor(run.t * 12), q = a * Math.pow(1 - y / 45, 1.5), rx = lim(R * g.k, 3, 60), al = lim(cam.y * g.k * .35, 3, 46); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const v = h1(sem + 1, i), u = (h1(sem + tic, i) - .5) * (1 + v), w = Math.max(.5, rx * .5 * (1 - v * .5) * h1(sem + tic + 5, i)); ctx.globalAlpha = q * (1 - v * .75) * (1 - Math.abs(u) * .8); ctx.fillStyle = col[i % 3 ? 0 : 1]; ctx.fillRect(red(g.x + u * rx - w / 2), red(g.y + (v - .25) * al), w, PIX * (g.k > 14 ? 2 : 1)); }
  ctx.restore();
}
