// LA LUZ QUE SE MUEVE SOBRE LOS BARCOS Y LO QUE VUELA (22/12, el autor: "estos elementos no deberian brillar o reflejar segun las luces?").
// La hoja ya viene iluminada con el clima (render/elementos_nuevos.js `copia`); esto es lo que cambia cuadro a cuadro, siempre recortado a la silueta:
//   EL FILO     se enciende hacia donde esta el sol (o la luna) en pantalla y se apaga al alejarse; suelta destellos
//   EL COSTADO  devuelve el mar: una red de luz que tiembla sobre la chapa, mas viva cerca del agua y hacia el sol
//   EL VAHO     el sol que se derrama por el borde de arriba
//   LOS FUEGOS  un tiro propio, una explosion cerca o un relampago lo iluminan de verdad
// Todo va en los pixeles de la propia copia. El resplandor es continuo: en escalones, sobre un casco liso se veian anillos.
import { proj } from '../core/fx.js';
import { run } from '../core/run.js';
import { estallidos } from '../core/world.js';
import { solAhora } from './mar_nuevo.js';

const COSTADO = { fragata: 3.1, pesquero: 1.5, costero: 1.7, lcu: 1.0 };   // m de mundo de chapa que devuelve el mar
// LO CHICO SE QUEMABA (22/12): en un soldado de treinta pixeles el filo es media figura. Cuanto del filo y del vaho lleva cada uno; el resto, entero
export const FILO = { edificio: .42, lcu: .42, eyectado: .30, paracaidas: .40, soldados: .34, trinchera: .34, manpad: .5, aa: .7, ballena: .45, orca: .45, delfin: .42, tonina: .42, albatros: .34, pinguino: .38, lobo: .38, elefante: .38, oveja: .34, caballo: .36 };
const ANCHO = 62;                                                           // hasta donde llega el sol a lo ancho, en px de pantalla
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let L = null, redes = null;
// UN LIENZO POR CAPA, DE UNA RONDA (23/12, el autor: "en por la patria cuando hay muchos enemigos hay bajones"). Con uno solo para todas, cada capa
// lo reescribia despues de que la anterior ya se habia puesto, y el navegador lo copiaba entero cada vez: cinco copias por enemigo y por cuadro.
// Mismos pixeles (la misma cura que render/borde.js, 3/12). Por tamaño, de a potencias de dos.
const RONDA = 32, rondas = new Map(), pot = v => Math.max(64, 2 ** Math.ceil(Math.log2(v)));
function otro(w, h) {
  const W = pot(w), H = pot(h), k = W * 65536 + H; let r = rondas.get(k); if (!r) rondas.set(k, r = { i: 0, l: [] });
  r.i = (r.i + 1) % (W * H > 131072 ? RONDA / 2 : RONDA); return L = r.l[r.i] || (r.l[r.i] = lienzo(W, H));
}
// LA RED: dos dibujos de crestas finas que se corren en contra; donde se cruzan, prende. Tres gruesos, para que de cerca no quede un moteado
function armaRedes() {
  redes = [14, 9, 6].map(f => [0, 1].map(m => { const [c, x] = lienzo(256, 64), D = x.createImageData(256, 64), P = Math.PI * 2;
    for (let j = 0; j < 64; j++) for (let i = 0; i < 256; i++) { const u = i / 256, v = j / 64;
      const q = Math.sin(P * ((f + m) * u + .32 * Math.sin(P * (2 * v + m * .4)) + .2 * Math.sin(P * (3 * u + v)))) + Math.sin(P * (Math.round(f * .7) * v + (m ? -2 : 2) * u + .30 * Math.sin(P * (4 * u + m * .3)))), a = Math.abs(q);
      D.data.set([255, 255, 255, a < .26 ? 255 : a < .62 ? 130 : 0], (j * 256 + i) * 4); }
    x.putImageData(D, 0, 0); return c; }));
}
const css = (c, a) => `rgba(${c.map(v => Math.max(0, Math.min(255, Math.round(v)))).join(',')},${a.toFixed(3)})`;
/** Relleno a lo ancho, alrededor de `sx`: `base` lejos, 1 en el centro. */
function hacia(x, sx, R, base, a, lejos, cerca) {
  const g = x.createLinearGradient(sx - R * 2.4, 0, sx + R * 2.4, 0), N = 16;
  for (let i = 0; i <= N; i++) { const u = (i / N - .5) * 4.8, e = Math.exp(-u * u), c = css(lejos.map((v, m) => v + (cerca[m] - v) * e), a * (base + (1 - base) * e)); g.addColorStop(i / N, c); }
  return g;
}
/** Mancha redonda. */
function mancha(x, cx, cy, R, col, a) {
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, R), N = 8;
  for (let i = 0; i < N; i++) g.addColorStop(i / N, css(col, a * (1 - i / N) ** 1.9));
  g.addColorStop(1, css(col, 0)); return g;
}
const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** `r`: la copia (elementos_nuevos.js) { im, filo, lista, w, h, y0, y1 } · el resto, como quedo puesta en pantalla (`izq` ya con el giro de `flip`). */
export function ilumina(ctx, k, r, izq, top, W, H, cx, flip, k2, C, base) {
  if (W < 10) return; const { w, h, y0, y1 } = r, px = W / w, alto = y1 - y0 + 2, a0 = ctx.globalAlpha;
  if (!redes) armaRedes(); let x = null;
  const R = ANCHO / px, sol = solAhora.f, sx = ((solAhora.x - cx) * (flip ? -1 : 1) - izq) / px, F = [0, 1, 2].map(i => C.elF[i] * 255), vuela = base === undefined, g = FILO[k] ?? 1;
  const nuevo = () => { x = otro(w, h)[1]; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, y0, w, alto); }, llena = g => { x.fillStyle = g; x.fillRect(0, y0, w, alto); };
  const recorta = q => { x.globalCompositeOperation = 'destination-in'; x.drawImage(q, 0, 0); }, pone = (a, modo) => { ctx.globalCompositeOperation = modo || 'source-over'; ctx.globalAlpha = a0 * a; ctx.drawImage(L[0], 0, y0, w, alto, izq, top + y0 * H / h, W, alto * H / h); };
  const lejos = Math.max(0, Math.min(1, (330 - 135 / k2) / 160)), cl = F.map(v => v + (255 - v) * .42);   // cerca del sol el filo se pone casi blanco
  // 1. EL VAHO
  if (sol > .05 && lejos > 0 && g > .4) { nuevo(); let ys = 1e9; for (let i = 0; i < r.lista.length; i += 2) if (Math.abs(r.lista[i] - sx) < 10 && r.lista[i + 1] < ys) ys = r.lista[i + 1]; if (ys > 1e8) ys = y0 + alto * .5;   // (el borde de arriba, justo bajo el sol)
    llena(mancha(x, sx, ys, R * 1.5, F, vuela ? .22 : .46)); recorta(r.im); pone(sol * lejos * (1 - .72 * C.dia) * g * Math.min(1, .3 + H * base / 40 || 1), 'lighter'); }
  // 2. EL COSTADO devuelve el mar
  if (!vuela && COSTADO[k] && lejos > 0) { const jb = Math.round(base * h), n = Math.min(jb - y0, Math.round(COSTADO[k] * k2 * h / H)); if (n >= 4) {
    const red = redes[n > 60 ? 2 : n > 22 ? 1 : 0], t = run.t, re = [0, 1, 2].map(i => 255 * Math.min(1, C.ref[3 + i] * 1.15)), ce = [0, 1, 2].map(i => 255 * Math.min(1, C.ref[i] * .5 + C.brillo[i] * .75));
    nuevo(); x.fillStyle = hacia(x, sx, R * 1.8, sol > .05 ? .36 : .62, 1, re, sol > .05 ? ce : re); x.fillRect(0, jb - n, w, n);
    for (let m = 0; m < 2; m++) { x.globalCompositeOperation = 'destination-in'; const p = x.createPattern(red[m], 'repeat'); p.setTransform(new DOMMatrix([n > 14 ? 2 : 1, 0, 0, 1, Math.round((m ? -1 : 1) * t * (7 + n * .22)), jb + Math.round(Math.sin(t * 1.7 + m * 2) * n * .08 - t * (m ? 3 : -2))])); x.fillStyle = p; x.fillRect(0, y0, w, alto); }
    const g = x.createLinearGradient(0, jb, 0, jb - n), N = 7; for (let i = 0; i < N; i++) { const c = `rgba(0,0,0,${((1 - i / N) ** 1.7).toFixed(3)})`; g.addColorStop(i / N, c); g.addColorStop((i + 1) / N, c); }
    x.fillStyle = g; x.fillRect(0, y0, w, alto); recorta(r.im); pone((sol > .05 ? .9 : .6) * lejos * (.55 + .45 * C.elF[3] * (C.dia ? .5 : 1))); } }
  // 3. EL FILO, hacia el sol
  if (sol > .05) { nuevo(); llena(hacia(x, sx, R * 1.1, .06, 1, F, cl)); recorta(r.filo); pone(sol * (g > .4 ? .2 + .8 * g : .24));
    if (k2 > 1.4 && lejos > 0 && g > .6) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * sol * .30 * lejos; for (const d of [-1, 1, 2]) ctx.drawImage(L[0], 0, y0, w, alto, izq, top + (y0 + d) * H / h, W, alto * H / h); } }   // el halo: el filo corrido un pixel, sumado
  // 4. LOS DESTELLOS: saltan de un lugar a otro del filo, mas seguido cuanto mas cerca del sol
  const N = r.lista.length / 2; if (sol > .05 && N > 4 && lejos > 0 && g > .4) { const q = Math.floor(run.t * 9), cw = Math.max(px, .5); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = css(F.map(v => v + (255 - v) * .85), 1);
    for (let i = 0, n = Math.min(14, (COSTADO[k] || vuela ? 4 : 1) + (W / 26 | 0)); i < n; i++) { const j = (h1(i, 7 + ((q + i * 3) >> 2)) * N) | 0, gx = r.lista[j * 2], gy = r.lista[j * 2 + 1], u = (gx - sx) / R, e = Math.exp(-u * u); if (h1(i + 60, q) > e * .9) continue;
      const X = izq + gx * px, Y = top + gy * H / h, f = h1(i + 90, q); ctx.globalAlpha = a0 * sol * (.6 + .4 * f); ctx.fillRect(X, Y, cw, cw);
      if (k2 > 1.6 && f > .62) { ctx.globalAlpha *= .55; const l = cw * (k2 > 4 && f > .85 ? 2 : 1); ctx.fillRect(X - l, Y, l * 2 + cw, cw); ctx.fillRect(X, Y - l, cw, l * 2 + cw); } } }
  // 5. LOS FUEGOS de alrededor
  const ry = run.fgzTormenta || 0; if (ry > .03) { const c = [214, 228, 255]; nuevo(); llena(css(c, .34)); recorta(r.im); pone(Math.min(1, ry), 'lighter'); nuevo(); llena(css(c, 1)); recorta(r.filo); pone(Math.min(1, ry)); }
  for (const e of estallidos) { const z = 135 / k2; if (e.t > .5 || Math.abs(e.z - z) > 45 || e.z < 3) continue; const p = proj(e.x, e.y, e.z); fuego(ctx, r, izq, top, W, H, cx, flip, p.x, p.y, (e.r || 8) * 2.4 * p.k, a0 * (1 - e.t / .5)); }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a0;
}
/** Un fuego en (X, Y) de pantalla que alcanza `rad` px ilumina la chapa. Se dibuja con la misma transformacion que la copia. */
export function fuego(ctx, r, izq, top, W, H, cx, flip, X, Y, rad, a) {
  if (a <= .02) return; const { w, h, y0, y1 } = r, px = W / w, alto = y1 - y0 + 2, x = otro(w, h)[1]; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, y0, w, alto);
  x.fillStyle = mancha(x, ((X - cx) * (flip ? -1 : 1) - izq) / px, (Y - top) * h / H, Math.max(2, rad / px), [255, 168, 84], .85); x.fillRect(0, y0, w, alto); x.globalCompositeOperation = 'destination-in'; x.drawImage(r.im, 0, 0);
  const g0 = ctx.globalAlpha, m0 = ctx.globalCompositeOperation; ctx.globalAlpha = Math.min(1, a); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(L[0], 0, y0, w, alto, izq, top + y0 * H / h, W, alto * H / h); ctx.globalAlpha = g0; ctx.globalCompositeOperation = m0;
}
