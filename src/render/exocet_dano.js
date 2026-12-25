// EL EXOCET HERIDO (24/12/2026, el autor: "directamente le hacemos efectos o chispas y daños fisicos al misil"). SOLO DIBUJO: cuantos golpes aguanta y
// cuales cuentan lo decide game.js `exoAguanta`; aca se lee `run.exoGolpes` (0 sano .. VIDA - 1), `run.exoGolpeT` (cuando fue el ultimo) y `run.exoSem`.
//
//   LA CHAPA    lo que se ve en el misil, y se queda: quemaduras, chapa abierta, un ala y un timon arrancados. Lo pinta render/exocet_nuevo.js pixel por pixel
//               con `quema` y `corte`, que son cuentas y no hojas: con el golpe no se carga nada.
//   EL GOLPE    un estallido chico con chispas y pedazos de chapa, en el agujero nuevo
//   EL HUMO     un hilo que sale de la herida, mas grueso y mas negro con cada golpe, y encendido al salir. Sus copos se hornean de a uno por cuadro desde el lanzamiento
//   EL FUEGO    cuando le queda un golpe, una llama chica en el agujero mas grande
import { ctx, SC } from './ctx.js';
import { run } from '../core/run.js';
import { proj } from '../core/fx.js';
import { chispazoEn, halo, fuegoNuevo } from './fuego_nuevo.js';
import { copo as bola, fuegoPegado } from './explosion_nueva.js';
import { llama } from './fuego.js';
import { luz } from './brillo.js';

const G = Math.PI / 180, lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function ruido(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h1(i, j) * (1 - a) + h1(i + 1, j) * a) * (1 - b) + (h1(i, j + 1) * (1 - a) + h1(i + 1, j + 1) * a) * b; }

export const golpes = () => run.exoGolpes | 0;
const lado = () => ((run.exoSem | 0) & 1 ? 1 : -1);   // (de que lado viene lo peor: cambia de un misil a otro)

// ---------------- LAS HERIDAS: s (0 trompa .. 1 cola), g (el angulo alrededor del cuerpo; 90 = el lomo), largo y ancho en unidades del modelo ----------------
const HERIDAS = [
  { s: .84, g: 28, l: 4.0, a: .66 },    // 1: un agujero en el lomo
  { s: .70, g: -40, l: 4.4, a: .66 },   // 2: otro, y la punta de un ala
  { s: .90, g: -30, l: 3.0, a: .82 },   // 3: la chapa abierta en la cola, y un timon
  { s: .78, g: -6, l: 6.0, a: 1.0 },     // 4: el lomo reventado, y la otra ala
];
const RAD = .957, LARGO = 25.8, angulo = w => 90 * G + w.g * G * lado();
/** Donde esta la herida del golpe `i` (1..4), en el modelo. */
export function herida(i) { const w = HERIDAS[lim(i, 1, 4) - 1], g = angulo(w); return [Math.cos(g) * RAD, Math.sin(g) * RAD, -(1 - w.s) * LARGO]; }

/** Le pasa el daño al color `C` de un punto del cuerpo (s, g). */
export function quema(C, s, g, n) {
  let hollin = .17 * n * lim((ruido(s * 30, g * 2.2 + 7) - .40) * 3, 0, 1);
  for (let i = 0; i < n; i++) { const w = HERIDAS[i]; let dg = g - angulo(w); dg = Math.atan2(Math.sin(dg), Math.cos(dg));
    const z = (s - w.s) * LARGO, c = dg * RAD, q = ruido(z * 1.7 + i * 9, c * 5 + 40), d = Math.hypot(z / w.l, c / w.a) + (q - .5) * .55;
    if (d < .62) { const br = i === 3 ? lim((.42 - d) * 3, 0, 1) * (.4 + .6 * q) : 0; C[0] = 20 + 225 * br; C[1] = 17 + 92 * br; C[2] = 16 + 18 * br; return; }   // el agujero (el ultimo, con brasas)
    if (d < .92) { const v = q > .5 ? 214 : 96; C[0] = v; C[1] = v - 4; C[2] = v - 12; return; }                                                                 // el labio de la chapa doblada
    // el hollin: alrededor, y corrido para atras por el viento
    const atras = z > 0 ? Math.hypot(z / (w.l * 3.6), c / (w.a * 2.1)) : Math.hypot(z / (w.l * 1.35), c / (w.a * 1.9)); hollin = Math.max(hollin, lim((1.1 - atras) * 1.7, 0, 1) * (.66 + .34 * q)); }
  hollin = Math.min(.9, hollin); C[0] += (34 - C[0]) * hollin; C[1] += (30 - C[1]) * hollin; C[2] += (28 - C[2]) * hollin;
}
/** Hasta que alto queda la aleta `k` (0 y 1 las de arriba), o 0 si esta entera. `timon`: es un timon y no un ala. */
export function corte(timon, k, n) {
  const der = lado() > 0 ? 0 : 1, izq = 1 - der;   // (0: arriba a la derecha; 1: arriba a la izquierda)
  if (timon) return n >= 3 && k === izq ? RAD + .22 : 0;
  return n >= 2 && k === der ? RAD + (n >= 4 ? .45 : .85) : n >= 4 && k === izq ? RAD + 1.0 : 0;
}
/** El borde roto de lo que falta. */
export const diente = s => (ruido(s * 160, 3) - .5) * .62;

// ---------------- EL HUMO DE LA HERIDA ----------------
const PIX = .5, RADIOS = [2, 3, 4, 5, 6, 8, 10, 13, 16, 20], TONOS = [[104, 102, 103], [66, 63, 62], [38, 35, 34], [150, 88, 48]], VAR = 4, COPOS = [];
function copo(ir, va, to) {
  const id = (to * VAR + va) * RADIOS.length + ir; if (COPOS[id]) return COPOS[id];
  const r = RADIOS[ir], n = r * 2 + 3, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), I = x.createImageData(n, n), d = I.data, B = [[0, 0, .62]], T = TONOS[to];
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + h1(va, i), q = .36 + .2 * h1(va + 9, i); B.push([Math.cos(a) * q, Math.sin(a) * q, .32 + .16 * h1(va + 5, i)]); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = (i - r - 1) / r, Y = (j - r - 1) / r; let z = -9, ny = 0;
    for (const [a, b, q] of B) { const e = q * q - (X - a) ** 2 - (Y - b) ** 2; if (e <= 0) continue; const h = Math.sqrt(e) + q * .35; if (h > z) { z = h; ny = -(Y - b) / q; } }
    if (z < 0) continue; const t = lim(Math.round((.55 + .45 * ny + ((i + j) & 1 ? .05 : -.05)) * 4) / 4, 0, 1), o = (j * n + i) * 4; for (let m = 0; m < 3; m++) d[o + m] = Math.min(255, T[m] * (.6 + .8 * t)); d[o + 3] = 255; }
  x.putImageData(I, 0, 0); return COPOS[id] = c;
}
let hecho = 0;
/** Un copo por cuadro mientras el misil vuela sano: cuando llega el primer golpe ya estan. */
function prepara() { if (hecho < TONOS.length * VAR * RADIOS.length) { const i = hecho++; copo(i % RADIOS.length, (i / RADIOS.length | 0) % VAR, i / RADIOS.length / VAR | 0); } }
const HUMO = [null, { to: 0, a: .42, r: .60, v: 1.45 }, { to: 1, a: .52, r: .80, v: 1.6 }, { to: 2, a: .60, r: .95, v: 1.75 }, { to: 2, a: .72, r: 1.15, v: 1.88 }];   // (`v`: s que dura)
// Corre por encima de la estela blanca, del lado de la herida: ahi contrasta de dia y de noche
/** `P` = por donde paso el misil (exocet_nuevo.js `camino`) · `q` = la herida en pantalla · `F` = el misil proyectado sin corregir. Va antes que el misil. */
export function humoHerida(P, q, F, esc, pz) {
  prepara(); const n = golpes(); if (!n) return;
  const H = HUMO[Math.min(4, n)], t = run.t, a0 = ctx.globalAlpha, de = q[0] < F.x ? -1 : 1;
  let ax = null, ay = 0, ar = 0;
  for (let i = P.length - 1; i >= 0; i--) { const e = P[i], ed = t - e.t; if (ed > H.v || e.t < run.exoT1) break; if (e.n % 3) continue;
    const u = ed / H.v, z = pz - (pz - 2) * Math.pow(ed / 1.9, .9), g = h1(e.n, 13), s = proj(e.x + (g - .5) * ed * .7 + de * ed * .30, e.y + ed * (.10 + .30 * h1(e.n, 15)), z); if (s.k <= 0) continue;   // (el mismo viaje que la estela)
    const p = Math.exp(-ed * 5), x = s.x + (q[0] - F.x) * p, y = s.y + (q[1] - F.y) * p, r = Math.min(9, (.20 + ed * .17) * H.r * (.8 + .4 * g) * s.k * .5) * esc; if (r < .6) continue;
    const m = ax === null ? 1 : Math.min(4, Math.max(1, Math.ceil(Math.hypot(x - ax, y - ay) / Math.max(1, Math.min(r, ar) * .7))));
    let ir = 0; while (ir < RADIOS.length - 1 && RADIOS[ir] * PIX < r) ir++; const w = (RADIOS[ir] * 2 + 3) * PIX;
    ctx.globalAlpha = a0 * H.a * Math.min(1, ed / .04) * lim((1 - u) / .45, 0, 1);
    for (let j = 1; j <= m; j++) { const f = j / m, X = ax === null ? x : ax + (x - ax) * f, Y = ax === null ? y : ay + (y - ay) * f; ctx.drawImage(copo(ir, (e.n / 3 + j) % VAR | 0, n > 1 && ed < .03 * n ? 3 : H.to), Math.round((X - w / 2) / PIX) * PIX, Math.round((Y - w / 2) / PIX) * PIX, w, w); }
    ax = x; ay = y; ar = r; }
  ctx.globalAlpha = a0;
}

// ---------------- EL GOLPE Y EL FUEGO, encima del misil ----------------
const GOLPE_S = .75;
/** `en(i)` = la herida `i` en pantalla; `esc` = la escala del misil. */
export function golpeYFuego(en, esc) {
  const n = golpes(); if (!n) return; const t = run.t - run.exoGolpeT, sem = 900 + (run.exoSem | 0) % 997 + n * 71;
  if (n >= 4) { const [x, y] = en(4), late = .85 + .15 * Math.sin(run.t * 23), a = 11 * esc * late * lim(t / .25, .2, 1);   // le queda uno: arde
    ctx.save(); ctx.imageSmoothingEnabled = true; if (!llama(x - lado() * .6 * esc, y + 1.4 * esc, a, run.t, 3)) fuegoPegado(x, y - 1.5 * esc, a * .3, run.t, 3); llama(x + lado() * 1.7 * esc, y + 1.8 * esc, a * .68, run.t + .3, 6); ctx.restore();
    luz(ctx, x, y, 15 * esc, [255, 140, 52], .55 * late); }
  if (n >= 3) { const cada = n >= 4 ? .42 : .9, k = Math.floor(run.t / cada), e = run.t - k * cada; if (e < .3 && t > GOLPE_S) { const [x, y] = en(n); chispazoEn(x, y, 5 * esc, e, k * 7 + 3, { n: 5, dura: .3, humo: 0, fino: .7 }); } }   // chispas sueltas del cableado
  if (t < 0 || t > GOLPE_S) return;
  const [x, y] = en(n), F = (.85 + .13 * n) * esc; ctx.save();
  if (t < .42 && fuegoNuevo()) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + h1(sem, i), v = (1 - Math.exp(-t * 11)) * (3.5 + 4 * h1(sem + 1, i)) * F; bola(x + Math.cos(a) * v, y + Math.sin(a) * v * .8 - t * 6, (4.5 + 13 * Math.sqrt(t)) * F * (.7 + .5 * h1(sem + 2, i)), t * .9, sem + i, 1 - (t / .42) ** 2, true); }   // la bola
  for (let i = 0; i < 7 + n; i++) { const vx = (h1(sem + 3, i) - .5) * 90, vy = 18 + 46 * h1(sem + 4, i), X = x + vx * t * F, Y = y - (vy * t - 85 * t * t) * F, w = Math.max(1 / SC, (.7 + 1.3 * h1(sem + 5, i)) * F * .8), gi = Math.abs(Math.cos(t * (11 + 12 * h1(sem + 6, i)) + i));   // la chapa que salta
    ctx.globalAlpha = 1 - (t / GOLPE_S) ** 3; ctx.fillStyle = i % 3 ? '#d8d5ca' : '#3a3734'; ctx.fillRect(X - w / 2, Y - w * gi / 2, w, Math.max(1 / SC, w * gi)); }
  ctx.restore(); ctx.globalAlpha = 1;
  chispazoEn(x, y, 13 * F, t, sem, { n: 18 + 4 * n, dura: .6, humo: 0, fino: 1.1 });
  if (t < .16) { halo(x, y, 24 * F, [255, 190, 110], 1 - t / .16); luz(ctx, x, y, 34 * F, [255, 180, 90], .8 * (1 - t / .16)); }
}
/** CON EL MISIL DE ANTES (UPGRADE apagado, la hoja horneada): la quemadura, el humo y la llama van encima, en el borde del cuerpo (se lo ve justo de atras). `x`, `y` = la tobera. */
export function danoHoja(x, y, sc) {
  const n = golpes(); if (!n) return; sc *= 1.6;   // (la hoja mide el cuerpo mas grande que el modelo)
  const en = i => [x + lado() * [0, 2.7, -3.5, 4.2, .2][i] * sc, y - [0, 3.4, 2.4, -.6, 4.4][i] * sc], t = run.t; ctx.save();
  for (let i = 1; i <= n; i++) { const [a, b] = en(i), r = (1.0 + .16 * i) * sc; ctx.globalAlpha = .75; ctx.fillStyle = '#2a2624'; ctx.beginPath(); ctx.ellipse(a, b, r * 1.7, r * 1.3, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#100e0d'; ctx.beginPath(); ctx.ellipse(a, b, r * .8, r * .7, 0, 0, 7); ctx.fill(); }
  const [a, b] = en(n); for (let i = 0; i < 10; i++) { const u = (t * 1.5 + i / 10) % 1, g = h1(Math.floor(t * 1.5 + i / 10) + i * 7, 3); ctx.globalAlpha = (.34 + .1 * n) * (1 - u); ctx.fillStyle = n < 3 ? '#77777a' : '#333133'; ctx.beginPath(); ctx.arc(a + ((g - .5) * 5 + lado() * 5) * u * sc, b + (3 + 24 * u) * u * sc, (.9 + 5 * u) * (.6 + .16 * n) * sc, 0, 7); ctx.fill(); }
  ctx.restore(); ctx.globalAlpha = 1; golpeYFuego(en, sc / 1.3);
}
