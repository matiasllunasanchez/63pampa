// LO TRANSONICO, DE NUEVO (25/12, el autor: "efectos supersonicos... mejoralos visualmente mucho mas, que quedaron viejos"). SOLO DIBUJO: cuando aparece
// cada cosa lo sigue diciendo core/mach.js. Va con UPGRADE (`barrera`); apagado, los de siempre (render/mach.js, que es quien llama aca).
//
//   LA CAMPANA     el vapor que envuelve al avion. Visto de atras es un plato: velo en el medio, el borde denso y CORTADO DE GOLPE (el choque de cola lo
//                  evapora), hebras hacia afuera, y una campana chica en la cabina. Sigue a las alas al ladearse, y va a contraluz como la espuma.
//   EL MANTO       el vapor que se levanta de las alas cargando G. Sale de la raiz y llega a la punta cuando se carga mas.
//   EL CRUCE       la campana revienta y se deshace, el aire dobla la luz (sin rayas dibujadas) y el golpe corre por el agua.
//   LA HUELLA      pasando Mach 1 y cerca del agua, el choque la toca en una curva que se abre hacia atras.
import { ctx, W, H } from './ctx.js';
import { run } from '../core/run.js';
import { proj } from '../core/fx.js';
import { MAR } from './mar_nuevo.js';
import { TONOS, aguaNueva, conElMar, tonosDelClima } from './salpicadura.js';
import { PIX, lim, lienzo, h1, ruido } from './humo_pixel.js';
import { conoAmt, vaporAmt, parpadeoAmt, machNow } from '../core/mach.js';
import { PARPADEO_HZ, PARPADEO_APAGA } from '../data/tuning.js';

const HERVOR = 18;   // cuadros por segundo del vapor
const sua = (a, b, v) => { const q = lim((v - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
// el ruido, horneado una vez: leerlo cuesta diez veces menos que calcularlo. Se repite cada 64 a lo largo (la vuelta entera) y a lo alto
const RN = 256; let RU = null;
function armaRuido() { RU = new Float32Array(RN * RN); const c = (x, y) => ruido(x, y); for (let j = 0; j < RN; j++) for (let i = 0; i < RN; i++) { const x = i / 4, y = j / 4, a = sua(48, 64, x), b = sua(48, 64, y);
  const f = (p, q) => c(p + 7, q + 3) * .65 + c(p * 2 + 31, q * 2 + 9) * .35; RU[j * RN + i] = (f(x, y) * (1 - a) + f(x - 64, y) * a) * (1 - b) + (f(x, y - 64) * (1 - a) + f(x - 64, y - 64) * a) * b; } }
const ru = (x, y) => RU[((y * 4) & 255) * RN + ((x * 4) & 255)];
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/** Una nube calculada punto por punto en la grilla del mar. `f(X, Y)` (en unidades, desde el centro) devuelve densidad 0..1 y deja en `LZ` la luz 0..1. */
let LZ = 0;
function pinta(N, mx, my, f) {
  const w = Math.min(420, Math.ceil(mx / PIX) * 2), h = Math.min(300, Math.ceil(my / PIX) * 2); if (w < 4 || h < 4) return;
  if (!N.c || N.c.width < w || N.c.height < h) { [N.c, N.g] = lienzo(Math.max(w, N.c ? N.c.width : 0), Math.max(h, N.c ? N.c.height : 0)); N.I = null; }
  if (!N.I || N.I.width !== w || N.I.height !== h) N.I = N.g.createImageData(w, h); const d = N.I.data, T = TONOS.map(rgb); d.fill(0);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let v = f((i - w / 2 + .5) * PIX, (j - h / 2 + .5) * PIX); if (v < .05) continue;
    const tr = (i + j) & 1 ? .04 : -.04; v = Math.round((Math.min(1, v) + tr) * 6) / 6; if (v <= 0) continue; const c = T[lim(Math.round((1 - LZ) * 3 + tr * 3), 0, 3)], o = (j * w + i) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = v * 255; }
  N.g.clearRect(0, 0, N.c.width, N.c.height); N.g.putImageData(N.I, 0, 0); N.w = w; N.h = h;
}
const pone = (N, a = 1) => { if (!N.w) return; const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * a; ctx.drawImage(N.c, 0, 0, N.w, N.h, -N.w * PIX / 2, -N.h * PIX / 2, N.w * PIX, N.h * PIX); ctx.globalAlpha = a0; };

// ---------------- LAS ALAS ----------------
// Donde estan las puntas de este cuadro (render/plane.js las pasa): de ahi salen el giro y el tamaño, asi que el vapor es siempre el de ESTE avion
const ALA = { an: 0, m: 26 };
export function alasEn(P, spW, spH, bank) {
  if (!RU) armaRuido();   // (8 ms una sola vez: en el despegue y no en medio del cruce)
  if (P) { const x = (P[2] - P[0]) * spW, y = (P[3] - P[1]) * spH, m = Math.hypot(x, y) / 2; ALA.an = Math.atan2(y, x); ALA.m = Math.max(m, spW * .22); }
  else { ALA.an = bank * 1.047; ALA.m = spW * .31; }
}

// ---------------- LA CAMPANA ----------------
/** `g` 0..1 = cuanto se formo; `R` = tamaño (1 = el del vuelo); `roto` 0..1 = cuanto se deshizo. */
function campana(N, g, R, roto, t, an, m) {
  if (!RU) armaRuido();
  const rx = m * 1.12 * R, ry = m * .80 * R, ca = Math.cos(an), sa = Math.sin(an), hz = Math.floor(t * HERVOR), sol = lim(((MAR.sol ? MAR.sol.x : W / 2) - W / 2) / 120, -1, 1);
  pinta(N, rx * 1.3, rx * 1.3, (X, Y) => { const u = X * ca + Y * sa, v = Y * ca - X * sa + m * .06, x = u / rx, y = v / ry, r = Math.sqrt(x * x + y * y); if (r > 1.3) return 0;
    const a = (Math.atan2(y, x) / 6.2832 + 1) * 64, borde = 1 + .16 * (ru(a, hz * .7) - .5) - roto * .25 * ru(a * 2, 9), he = ru(a * 3, r * 5 - hz * .8 + 40) * .6 + ru(a * 5, r * 11 - hz * 1.3) * .4, ma = sua(.22, .78, ru(a * .5, r * 2.2 - hz * .22));
    let D;
    if (r < borde) D = (.05 + .22 * sua(.25, .75, r) + .70 * sua(.66, .97, r)) * (.30 + 1.0 * he) * (.42 + .85 * ma); else D = .85 * sua(.50, .80, he) * (.4 + .6 * ma) * (1 - sua(borde, borde + .27, r));   // (afuera del corte, solo las hebras que se escapan)
    // la campana de la cabina: chica, arriba y adelante
    const q = Math.hypot(u / (m * .36), (v + m * .16) / (m * .30)); if (q < 1) D = Math.max(D, .55 * sua(.55, .95, q) * (.4 + .8 * he));
    D *= .40 + .60 * lim(.55 - y * .9, 0, 1); if (roto) D = Math.max(0, D * 1.5 - roto * (1.75 * (1 - ma) + .35)) * (1 - roto * .5);
    LZ = lim(.40 - .30 * y + .22 * x * sol + .55 * sua(.70, 1, r) - .55 * (1 - he) - .15 * (1 - ma), 0, 1); return D * g; });
}
const NC = {}, NR = {}, NA = {}; let cK = '', aK = '', rK = -1;
/** Detras del avion. La inestabilidad (se arma, se aprieta, se corta) son los saltos de siempre: PARPADEO_HZ y PARPADEO_APAGA. */
export function campanaNueva(spd, t) {
  const k = conoAmt(spd), p = parpadeoAmt(spd); if (k <= .01) return;
  const sal = Math.floor(t * PARPADEO_HZ * (p > 0 ? .7 : .45)), h = h1(sal, 5), corta = h < PARPADEO_APAGA * .6;
  const g = (.30 + .45 * k + .25 * p) * (corta ? .32 : .72 + .45 * h), R = (.74 + .16 * k + .12 * p) * (corta ? .86 : .95 + .1 * h1(sal, 9)), id = [Math.floor(t * HERVOR), sal, Math.round(ALA.an * 30), Math.round(ALA.m * 2), TONOS[0]].join();
  if (id !== cK) { cK = id; tonosDelClima(); campana(NC, Math.min(1, g), R, 0, t, ALA.an, ALA.m); }
  pone(NC, .92);
}

// ---------------- EL MANTO DE LAS ALAS ----------------
/** Delante del avion: nace pegado al ala y se va para arriba. `g` = la carga (0..1). */
export function mantoNuevo(spd, g, t) {
  const k = Math.max(vaporAmt(spd, g), conoAmt(spd) * .45); if (k <= .04) return; if (!RU) armaRuido();
  const m = ALA.m, an = ALA.an, id = [Math.floor(t * HERVOR), Math.round(an * 30), Math.round(m * 2), Math.round(k * 12), TONOS[0]].join();
  if (id !== aK) { aK = id; tonosDelClima(); const ca = Math.cos(an), sa = Math.sin(an), hz = Math.floor(t * HERVOR), llega = .42 + .62 * k, alto = .13 + .20 * k;
    pinta(NA, m * 1.12, m * 1.12, (X, Y) => { const u = (X * ca + Y * sa) / m, v = -(Y * ca - X * sa) / m, s = Math.abs(u); if (s < .10 || s > llega || v < -.05 || v > .45) return 0;
      const q = (s - .10) / (llega - .10), an2 = u < 0 ? 30 : 0, T = alto * Math.pow(1 - q, .55) * (.55 + .9 * ru(s * 14 + an2, hz * .5)); if (v > T) return 0;
      const f = Math.max(0, v) / T, he = ru(s * 22 - v * 9 + an2, v * 16 - hz * 1.1 + 20);
      LZ = lim(.62 + .3 * f - .5 * (1 - he), 0, 1); return Math.min(1, k * 1.5) * (1 - f * f) * (.25 + 1.05 * he) * sua(-.05, .02, v) * sua(0, .12, q) * .95; }); }
  pone(NA, .85);
}

// ---------------- EL AGUA ----------------
const grano = (x, y, w, h) => ctx.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, Math.max(.5, Math.round(w * 2) / 2), Math.max(.5, Math.round(h * 2) / 2));
/** Un tramo del golpe sobre el agua: la cresta que salta y la espuma acostada al pie. `alto` en metros. */
function golpe(x, z, alto, a, s, an = 3) {
  if (z < 2.6 || z > 170 || a < .04) return; const p = proj(x, 0, z); if (p.x < -9 || p.x > W + 9 || p.y > H + 9) return;
  const e = h1(s, 3), al = Math.min(20, alto * p.k * (.25 + .75 * e * e)), g = lim(p.k * .035, .5, 1.5), n = lim(Math.round(al / g * .9), 2, 12);
  // la espuma acostada al pie (`an` = lo que hay hasta el tramo de al lado: asi la cresta es una sola) y arriba el agua hecha polvo, cada vez mas rala
  ctx.globalAlpha = a * .55; ctx.fillStyle = TONOS[2]; grano(p.x - an * .7, p.y, an * 1.4, g * .8); ctx.globalAlpha = a * .8; ctx.fillStyle = TONOS[1]; grano(p.x - an * .4 + e, p.y - g * .6, an * .7, g * .6);
  for (let j = 0; j < n; j++) { const f = Math.pow(h1(s, j + 7), 1.6); ctx.globalAlpha = a * (1 - .75 * f); ctx.fillStyle = TONOS[f > .5 ? 0 : f > .15 ? 1 : 2]; grano(p.x + (h1(s, j + 20) - .5) * (an * 1.5 + al * f * .7), p.y - al * f - g * .4, g * (1.2 - .7 * f), g * (1.2 - .7 * f)); }
}
/** La huella que corre con el avion pasando Mach 1: donde el cono del choque corta el agua. `y` = altura del avion. */
export function huella(x, y, zP, spd, t, seco) {
  const M = machNow(spd), p = parpadeoAmt(spd); if (p <= .02 || seco || !aguaNueva()) return; const fz = p * (1 - sua(18, 42, y)); if (fz < .04) return;
  const tg = Math.min(4, 1 / Math.sqrt(Math.max(.02, M * M - 1))), s0 = y / tg, f = Math.floor(t * 20);
  conElMar(() => { ctx.save(); for (const l of [-1, 1]) for (let i = 0; i < 90; i++) { const s = s0 + (zP - 2.6 - s0) * Math.pow(i / 90, 1.2); if (s <= s0) continue; const q = Math.sqrt(Math.max(0, s * s * tg * tg - y * y)), id = i * 3 + (l > 0 ? 500 : 0);
    if (ruido(i * .35 + l * 9, t * 9) < .36) continue; golpe(x + l * q + (h1(id, f) - .5) * .5, zP - s, .6, fz * .8, id + f * 7, 2.5); } ctx.restore(); });
}

// ---------------- EL CRUCE ----------------
/** El aire comprimido dobla la luz: lo que hay detras se corre un poco, mas en el medio de la banda que en los filos. Sin contorno dibujado. */
function lente(cx, cy, tt, k) {
  const u = tt / .8; if (u <= 0 || u >= 1) return; const fz = (1 - u) * k, R = 16 + 270 * (1 - (1 - u) * (1 - u)), b = 5 + 13 * u, cv = ctx.canvas, m = ctx.getTransform();
  for (const [o, z] of [[.9, .05], [0, .12], [-.9, .05]]) { const r1 = R + b * (o + .45), r0 = Math.max(0, R + b * (o - .45)), q = 1 + z * fz;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r1, 0, 6.2832); ctx.arc(cx, cy, r0, 0, 6.2832); ctx.clip('evenodd');
    const x0 = Math.max(0, cx - r1), y0 = Math.max(0, cy - r1), w = Math.min(W, cx + r1) - x0, h = Math.min(H, cy + r1) - y0;
    if (w > 2 && h > 2) ctx.drawImage(cv, m.a * x0 + m.e, m.d * y0 + m.f, m.a * w, m.d * h, cx - (cx - x0) * q, cy - (cy - y0) * q, w * q, h * q);
    ctx.restore(); }
  const g = ctx.createRadialGradient(cx, cy, Math.max(0, R - b * 1.6), cx, cy, R + b * 1.6), [r, v, a] = rgb(TONOS[1]), c = k => `rgba(${r},${v},${a},${k * fz})`; g.addColorStop(0, c(0)); g.addColorStop(.62, c(.10)); g.addColorStop(.72, c(.17)); g.addColorStop(1, c(0));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R + b * 1.6, 0, 6.2832); ctx.fill(); ctx.restore();
}
/** `tt` = segundos desde el cruce; (cx, cy) el avion en pantalla; (x, y, zP) en el mundo. */
export function cruceNuevo(tt, cx, cy, x, y, zP, seco) {
  tonosDelClima(); lente(cx, cy, tt, 1); lente(cx, cy, tt - .1, .6);
  if (!seco && aguaNueva()) { const fz = 1 - sua(20, 48, y); if (fz > .04) conElMar(() => { ctx.save();
    for (const [de, k] of [[.03, 1], [.14, .55]]) { const u = (tt - de) / .95; if (u <= 0 || u >= 1) continue; const R = 2 + 85 * (1 - (1 - u) * (1 - u)), n = 420;
      // (en el angulo: parejo en pantalla, no en el mundo — si no, lo de adelante era una pila y lo de cerca, cuatro puntos)
      for (let i = 0; i < n; i++) { const a = i / n * 6.2832, id = i + (k < 1 ? 900 : 0); if (ruido(i * .09, 3 + k * 5) < .22 + .30 * u) continue; golpe(x + Math.cos(a) * R * (1 + .05 * h1(id, 1)), zP + Math.sin(a) * R, 1.7 * (1 - u) + .3, fz * k * Math.pow(1 - u, .8), id * 5 + Math.floor(tt * 24), Math.min(5, R * .015 * 135 / Math.max(3, zP + Math.sin(a) * R) + .5)); } }
    ctx.restore(); }); }
  const v = tt / .62; if (v < 1) { const e = 1 - Math.pow(1 - v, 2.8); const q = Math.floor(tt * 24); if (q !== rK) { rK = q; campana(NR, 1, .75 + 1.75 * e, sua(.06, 1, v) * .95, tt + 3, ALA.an, ALA.m); } ctx.save(); ctx.translate(cx, cy); pone(NR, 1 - sua(.7, 1, v)); ctx.restore(); }
}
export const T_CRUCE = 1.15;
