// LOS EDIFICIOS DE LAS ISLAS (23/12, el autor: "mejorar graficamente los edificios de la isla, y todo lo que este en ella tipo estructuras"). UPGRADE,
// pieza `elementos`. SOLO DIBUJO: mismo lugar y mismo cuerpo que la hoja de siempre; el choque sigue en core/hitbox.js.
//
//   1. EL VOLUMEN. De cada uno hay cinco giros: al acercarte se va viendo el costado, y es el del lado por el que pasas (del otro, espejado).
//   2. LA LUZ. La hoja no trae luz: trae el color (con su mugre y la sombra de los rincones) y para donde mira cada pixel. Aca se la pone el clima de
//      ahora: el techo recibe el cielo, el costado del sol se enciende, el frente queda del lado de la sombra, y el vidrio y la chapa devuelven el cielo.
//   3. EL PISO. Las matas por delante y la tierra oscura abajo.
//   4. LAS LUCES DE ADENTRO (23/12, el autor: "poner pequeñas luces dentro de las casas de forma variable cuando es tarde / noche… o la oscuridad
//      acompaña (tormenta)"). Cada ventana tiene su numero en la hoja y cada casa su suerte: algunas quedan a oscuras, otras con una o varias prendidas,
//      no todas del mismo tono. Se van prendiendo de a una a medida que oscurece.
//   5. EL RESTO: al romperse queda la misma casa quemada, con la chimenea en pie.
//
// Las hojas: tools/blender/edificios_finos.py y estructuras_finas.py, juntadas con edificios_empaca.py (arriba el color; abajo, R: derecha, G: arriba, B: 0 mate / 90 chapa / ventana i: 136 + 8i el vidrio, 139 + 8i la cortina).
import { upgrade } from '../core/upgrade.js';
import { run } from '../core/run.js';
import { cam } from '../core/state.js';
import { clima } from './climas_nuevos.js';
import { solAhora } from './mar_nuevo.js';
import { ponePasto } from './pie_de_pasto.js';
import { luz } from './brillo.js';
import { ilumina } from './luz_elementos.js';

// la caja de cada archivo en su cuadro de siempre (x, y, ancho, alto) y sus pixeles por pixel de aquel
const HOJAS = {
  bldg: ['../assets/world/enemies/edificios/bldg.png', 7, 1, 45, 39, 8],
  casa_campo_0: ['../assets/world/enemies/edificios/casa_campo_0.png', 16, 11, 37, 28, 6],
  casa_campo_1: ['../assets/world/enemies/edificios/casa_campo_1.png', 11, 1, 38, 37, 6],
  casa_campo_2: ['../assets/world/enemies/edificios/casa_campo_2.png', 16, 12, 48, 28, 6],
  casa_campo_3: ['../assets/world/enemies/edificios/casa_campo_3.png', 15, 12, 38, 27, 6],
  casa_campo_4: ['../assets/world/enemies/edificios/casa_campo_4.png', 9, 12, 39, 27, 6],
  casa_campo_5: ['../assets/world/enemies/edificios/casa_campo_5.png', 13, 14, 40, 25, 6],
  // las demas estructuras (tools/blender/estructuras_finas.py). El ultimo numero, si esta: cuantos giros trae (el decorado bajo, uno solo)
  corral_0: ['../assets/world/enemies/edificios/corral_0.png', 4, 6, 40, 23, 6, 1],
  corral_1: ['../assets/world/enemies/edificios/corral_1.png', 6, 6, 40, 23, 6, 1],
  corral_2: ['../assets/world/enemies/edificios/corral_2.png', 9, 6, 32, 20, 6, 1],
  depot: ['../assets/world/enemies/edificios/depot.png', 9, 13, 50, 23, 7],
  faro: ['../assets/world/enemies/edificios/faro.png', 2, 6, 20, 63, 7],
  galpon_costa: ['../assets/world/enemies/edificios/galpon_costa.png', 3, 2, 42, 30, 6],
  galpon_esquila: ['../assets/world/enemies/edificios/galpon_esquila.png', 10, 5, 72, 35, 6],
  muelle: ['../assets/world/enemies/edificios/muelle.png', 4, 7, 58, 19, 7, 1],
  puesto_campo_0: ['../assets/world/enemies/edificios/puesto_campo_0.png', 7, 4, 32, 30, 5],
  puesto_campo_1: ['../assets/world/enemies/edificios/puesto_campo_1.png', 6, 5, 34, 29, 5],
  radar_0: ['../assets/world/enemies/edificios/radar_0.png', 5, 9, 42, 29, 5],
  radar_1: ['../assets/world/enemies/edificios/radar_1.png', 5, 9, 42, 29, 5],
  radar_2: ['../assets/world/enemies/edificios/radar_2.png', 5, 9, 42, 29, 5],
  radar_3: ['../assets/world/enemies/edificios/radar_3.png', 5, 9, 42, 29, 5],
  resto_camion: ['../assets/world/enemies/edificios/resto_camion.png', 5, 20, 42, 18, 5],
  resto_carpa: ['../assets/world/enemies/edificios/resto_carpa.png', 8, 20, 32, 14, 4],
  resto_costa_0: ['../assets/world/enemies/edificios/resto_costa_0.png', 2, 5, 42, 27, 5],
  resto_costa_1: ['../assets/world/enemies/edificios/resto_costa_1.png', 4, 5, 43, 27, 5],
  resto_deposito: ['../assets/world/enemies/edificios/resto_deposito.png', 9, 16, 49, 19, 6],
  resto_esquila_0: ['../assets/world/enemies/edificios/resto_esquila_0.png', 8, 5, 75, 34, 5],
  resto_esquila_1: ['../assets/world/enemies/edificios/resto_esquila_1.png', 10, 5, 76, 34, 5],
  resto_faro: ['../assets/world/enemies/edificios/resto_faro.png', 1, 37, 23, 33, 6],
  resto_pcampo: ['../assets/world/enemies/edificios/resto_pcampo.png', 6, 7, 36, 26, 4],
  resto_tanque: ['../assets/world/enemies/edificios/resto_tanque.png', 5, 9, 31, 20, 5],
  tambores_0: ['../assets/world/enemies/edificios/tambores_0.png', 8, 8, 34, 15, 5, 1],
  tambores_1: ['../assets/world/enemies/edificios/tambores_1.png', 4, 8, 42, 15, 5, 1],
  tanque_comb: ['../assets/world/enemies/edificios/tanque_comb.png', 4, 2, 31, 28, 6],
  tent: ['../assets/world/enemies/edificios/tent.png', 0, 15, 48, 20, 5],
  turba_0: ['../assets/world/enemies/edificios/turba_0.png', 7, 9, 33, 16, 5, 1],
  turba_1: ['../assets/world/enemies/edificios/turba_1.png', 3, 7, 43, 20, 5, 1],
  // los globos con carita del tutorial, y el liso (tools/blender/globo_fino.py): los "giros" son las cinco poses del vaiven, de un lado al otro
  globo_cara_0: ['../assets/world/enemies/globos/cara_0.png', 6, 9, 34, 32, 7],
  globo_cara_1: ['../assets/world/enemies/globos/cara_1.png', 6, 9, 34, 32, 7],
  globo_cara_2: ['../assets/world/enemies/globos/cara_2.png', 6, 9, 34, 32, 7],
  globo_cara_3: ['../assets/world/enemies/globos/cara_3.png', 6, 9, 34, 32, 7],
  globo_liso: ['../assets/world/enemies/globos/liso.png', 6, 9, 34, 32, 7],
  // lo que queda del puesto y de cada casa: tres poses
  resto_puesto_0: ['../assets/world/enemies/edificios/resto_puesto_0.png', 11, 9, 41, 30, 6],
  resto_puesto_1: ['../assets/world/enemies/edificios/resto_puesto_1.png', 16, 13, 37, 26, 6],
  resto_puesto_2: ['../assets/world/enemies/edificios/resto_puesto_2.png', 6, 20, 47, 19, 6],
  resto_casa_0: ['../assets/world/enemies/edificios/resto_casa_0.png', 13, 14, 34, 24, 5],
  resto_casa_1: ['../assets/world/enemies/edificios/resto_casa_1.png', 17, 18, 34, 20, 5],
  resto_casa_2: ['../assets/world/enemies/edificios/resto_casa_2.png', 10, 24, 41, 14, 5],
  resto_casa_3: ['../assets/world/enemies/edificios/resto_casa_3.png', 11, 9, 38, 30, 5],
  resto_casa_4: ['../assets/world/enemies/edificios/resto_casa_4.png', 17, 12, 35, 26, 5],
  resto_casa_5: ['../assets/world/enemies/edificios/resto_casa_5.png', 16, 20, 31, 18, 5],
  resto_casa_6: ['../assets/world/enemies/edificios/resto_casa_6.png', 16, 15, 35, 23, 5],
  resto_casa_7: ['../assets/world/enemies/edificios/resto_casa_7.png', 9, 18, 43, 21, 5],
  resto_casa_8: ['../assets/world/enemies/edificios/resto_casa_8.png', 15, 24, 33, 14, 5],
  resto_casa_9: ['../assets/world/enemies/edificios/resto_casa_9.png', 14, 14, 35, 24, 5],
  resto_casa_10: ['../assets/world/enemies/edificios/resto_casa_10.png', 10, 18, 37, 20, 5],
  resto_casa_11: ['../assets/world/enemies/edificios/resto_casa_11.png', 16, 24, 36, 14, 5],
  resto_casa_12: ['../assets/world/enemies/edificios/resto_casa_12.png', 14, 15, 32, 23, 5],
  resto_casa_13: ['../assets/world/enemies/edificios/resto_casa_13.png', 17, 18, 33, 20, 5],
  resto_casa_14: ['../assets/world/enemies/edificios/resto_casa_14.png', 16, 24, 33, 14, 5],
  resto_casa_15: ['../assets/world/enemies/edificios/resto_casa_15.png', 19, 16, 28, 23, 5],
  resto_casa_16: ['../assets/world/enemies/edificios/resto_casa_16.png', 19, 19, 28, 19, 5],
  resto_casa_17: ['../assets/world/enemies/edificios/resto_casa_17.png', 13, 25, 37, 13, 5],
};
const GIROS = [.10, .28, .46, .66, .88], DESDE = .22;    // rad; y cuanto esta terciado ya de lejos
const IMG = {}, PIX = {}, clave = (hoja, col) => (HOJAS[hoja] ? hoja : hoja + '_' + (col || 0));
/** Cuanto pide prender la luz el cielo de ahora: 0 de dia, 1 de noche (tambien lo usan LAS ISLAS). */
export const oscuridad = (C = clima()) => (OSCURO[C.nombre] || 0) * C.mezcla + (C.antes ? OSCURO[C.antes] || 0 : 0) * (1 - C.mezcla);
const OSCURO = { night: 1, moon: 1, storm: .85, dusk: .75, dawn: .30 };   // cuanto pide prender la luz cada cielo
const EN_AGUA = new Set(['muelle', 'globo_cara_0', 'globo_cara_1', 'globo_cara_2', 'globo_cara_3', 'globo_liso']);   // sin matas ni tierra pisada al pie
// que resto deja cada uno: el archivo, cuantas poses tiene, y la ficha con la que se ubica
const RESTO = { bldg: ['resto_puesto', 3], casa_campo: ['resto_casa', 3], depot: ['resto_deposito', 1], tanque_comb: ['resto_tanque', 1], tent: ['resto_carpa', 1], radar: ['resto_camion', 1], galpon_esquila: ['resto_esquila', 2],
  galpon_costa: ['resto_costa', 2], puesto_campo: ['resto_pcampo', 1], faro: ['resto_faro', 1] };
const MADRE = { resto_bldg: 'bldg', resto_depot: 'depot', resto_tent: 'tent', resto_radar: 'radar' }, OPACO = 13;   // (la ventana 13 es vidrio que no se prende: parabrisas, linterna)
const LAMPARA = [[255, 176, 72], [255, 150, 54], [255, 200, 108]];         // farol, vela, lampara
if (typeof Image !== 'undefined') for (const k in HOJAS) { IMG[k] = new Image(); IMG[k].src = HOJAS[k][0]; }
let cola = Promise.resolve();
/** Los pixeles de un edificio, leidos una sola vez. El archivo se abre aparte (no traba el cuadro); hasta que esta, null: va la hoja de antes. */
function pixeles(k) {
  if (PIX[k]) return PIX[k].d ? PIX[k] : null; const im = IMG[k]; if (!im || !im.complete || !im.naturalWidth) return null; const p = PIX[k] = { d: null };
  const lee = q => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(q, 0, 0); p.w = c.width; p.h = c.height; p.d = x.getImageData(0, 0, c.width, c.height).data; };
  if (typeof createImageBitmap !== 'function') { lee(im); return p; }
  // (de a uno y con aire en el medio: si llegan varias juntas, no caen todas en el mismo cuadro)
  cola = cola.then(() => fetch(im.currentSrc || im.src)).then(r => r.blob()).then(createImageBitmap).then(b => { lee(b); b.close(); }).catch(() => lee(im)).then(() => new Promise(r => setTimeout(r, 20))); return null;
}
export const edificioNuevo = (hoja, col) => upgrade('elementos') && !!pixeles(clave(hoja, col));

const CACHE = new Map(), TOPE = 160, lim = v => (v < 0 ? 0 : v > 255 ? 255 : v);
const h2 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const medidaEdif = { armados: 0, ms: 0, peor: 0 };
let gastoT = -1, gasto = 0;
/** La copia: el giro `j` a su tamaño justo, con la luz del clima. `lado`: de que lado le da el sol (-1, 0, 1, ya espejado). `pie`: la fila del piso, 0..1. */
function copia(k, j, n, lado, C, u, pie) {
  const kc = C.mezcla < 1 ? C.antes + '>' + C.nombre + Math.round(C.mezcla * 6) : C.nombre, id = [k, j, n, lado, kc].join('|'); let r = CACHE.get(id); if (r) { CACHE.delete(id); CACHE.set(id, r); return r; }
  if (gastoT !== run.t) { gastoT = run.t; gasto = 0; }
  if (gasto > 3) for (const [a, b, l] of [[j, n + 1, lado], [j, n - 1, lado], [j - 1, n, lado], [j, n, 0], [j - 1, n + 1, lado], [j, n + 2, lado]]) { const v = CACHE.get([k, a, b, l, kc].join('|')); if (v) return v; }
  const rel = typeof window !== 'undefined' && window.__p0 ? window.__p0 : () => performance.now(), t0 = rel(), [, , , cw, ch, e] = HOJAS[k], P = PIX[k], S = P.d, fw = cw * e, fh = ch * e, f = 2 ** (-n / 3), w = Math.max(3, Math.round(fw * f)), h = Math.max(3, Math.round(fh * f)), N0 = fh * P.w * 4;
  const [c, x] = lienzo(w, h), [c2, x2] = lienzo(w, h), [c3, x3] = lienzo(w, h), D = x.createImageData(w, h), V = x2.createImageData(w, h), F3 = x3.createImageData(w, h), d = D.data, v = V.data, dentro = new Uint8Array(w * h), nor = new Float32Array(w * h * 3), vent = new Uint8Array(w * h), cubre = new Float32Array(w * h), vs = [], lista = [], ax = fw / w, ay = fh / h; let y0 = h, y1 = 0;
  for (let q = 0; q < h; q++) for (let i = 0; i < w; i++) {
    let R = 0, G = 0, B = 0, A = 0, X = 0, Y = 0, M = 0, m = 0, qv = 0, nv = 0; const b0 = Math.floor(q * ay), b1 = Math.max(b0 + 1, Math.floor((q + 1) * ay)), a0 = Math.floor(i * ax), a1 = Math.max(a0 + 1, Math.floor((i + 1) * ax));
    for (let b = b0; b < b1; b++) for (let a = a0; a < a1; a++) { const o = (b * P.w + j * fw + a) * 4, al = S[o + 3]; if (!al) continue; R += S[o] * al; G += S[o + 1] * al; B += S[o + 2] * al; A += al; const z = o + N0; if (al > 90) { X += S[z]; Y += S[z + 1]; const cv = S[z + 2]; if (cv > 133) { const u = cv - 133; nv++; qv = (u >> 3) + 1; if ((u & 7) < 5) M++; } else if (S[z + 2] > 40) M += .001; m++; } }
    const t = (b1 - b0) * (a1 - a0), p = q * w + i, o = p * 4; if (A / t < 88) continue;
    d[o] = R / A; d[o + 1] = G / A; d[o + 2] = B / A; d[o + 3] = 255; dentro[p] = 1; if (nv) { vent[p] = qv; cubre[p] = nv / t; const g = vs[qv] || (vs[qv] = { x0: i, x1: i, y0: q, y1: q }); if (i < g.x0) g.x0 = i; if (i > g.x1) g.x1 = i; if (q > g.y1) g.y1 = q; } if (q < y0) y0 = q; if (q > y1) y1 = q; m = m || 1; nor[p * 3] = X / m / 127.5 - 1; nor[p * 3 + 1] = Y / m / 127.5 - 1; nor[p * 3 + 2] = M / m > .5 ? 2 : (M % 1) * 1000 / m > .5 ? 1 : 0; }
  const hoja = new Uint8Array(w * h).fill(255), u1 = u * w / cw, yb = pie * h; if (u1 > 2 && !EN_AGUA.has(k)) ponePasto(d, dentro, hoja, w, h, w / 2, yb, u1, C, null, k.length * 31 + k.charCodeAt(k.length - 1) * 7);
  const sol = C.astro ? C.sol : 0, Ls = C.elS, Ll = C.elL, Fi = C.elF, ag = [0, 1, 2].map(i => C.rampa[27 + i]), ci = C.b2, al = C.b1, bz = C.b2, noche = C.nombre === 'night' ? 1 : 0;
  for (let q = 0; q < h; q++) for (let i = 0; i < w; i++) { const p = q * w + i, o = p * 4; if (!dentro[p] && hoja[p] === 255) continue; for (let m = 0; m < 3; m++) v[o + m] = lim(bz[m] * 255); v[o + 3] = 255; if (hoja[p] < 255) continue;
    const nx = nor[p * 3], ny = nor[p * 3 + 1], que = nor[p * 3 + 2], arriba = Math.max(0, ny), costado = Math.max(0, nx * lado), tb = Math.min(1, Math.max(0, (yb - q) / (u1 * 1.1)));
    // el cielo de arriba, el costado del sol, y un resto parejo: el frente esta a contraluz, pero tiene que leerse
    let l = .30 + .52 * arriba + (.10 + .52 * sol) * costado - .20 * Math.max(0, -nx * lado) * sol + (lado ? 0 : .06) - .16 * (1 - tb); l = Math.round(Math.max(0, Math.min(1, l)) * 9) / 9;
    const borde = q === 0 || !dentro[p - w], techo = que === 1 && ny > .35;
    for (let m = 0; m < 3; m++) { let z = d[o + m] * (.97 * Ls[m] + (Ll[m] - Ls[m]) * l) * (.80 + .20 * C.dia + .42 * l * (.4 + .6 * sol));
      if (que === 2) { const g = .5 + .5 * h2(i >> 1, (q >> 1) + n * 7); z = z * .55 + 255 * (ci[m] * .30 + al[m] * .16) * (.55 + .7 * tb) * (noche ? .55 : 1) * (.8 + .3 * g); }                 // el vidrio: el cielo
      else if (techo) z += 255 * (Fi[m] * .17 * sol + ci[m] * .10) * Math.max(0, ny - .35);                                                      // la chapa del techo
      z += (ag[m] * 255 * .9 - z) * .10 * (1 - tb); if (borde) z += (Fi[m] * 255 - z) * Fi[3] * (ny > .3 ? .50 : .16); d[o + m] = lim(z); }
    if (borde && ny > .15) { F3.data[o] = F3.data[o + 1] = F3.data[o + 2] = F3.data[o + 3] = 255; lista.push(i, q); } }
  x.putImageData(D, 0, 0); x2.putImageData(V, 0, 0); x3.putImageData(F3, 0, 0); r = { im: c, velo: c2, filo: c3, lista, w, h, y0: Math.min(y0, y1), y1, vent, cubre, vs, hoja, luces: new Map() }; CACHE.set(id, r); if (CACHE.size > TOPE) CACHE.delete(CACHE.keys().next().value);
  { const q = rel() - t0; gasto += q; medidaEdif.armados++; medidaEdif.ms += q; medidaEdif.peor = Math.max(medidaEdif.peor, q); } return r;
}

/** Las ventanas prendidas de una copia (`mask`: un bit por ventana). Cada una con su farol: fuerte cerca de la repisa, y cae hacia las puntas en pasos. */
function prendidas(r, mask) {
  let c = r.luces.get(mask); if (c) return c; const { w, h, vent, cubre, vs, hoja } = r, [cc, x] = lienzo(w, h), D = x.createImageData(w, h), d = D.data; c = { im: cc, focos: [] };
  vs.forEach((g, i) => { if (!(mask >> (i - 1) & 1)) return; const s = h2(i * 13, mask), L = LAMPARA[(s * 3) | 0], an = g.x1 - g.x0 + 1, al = g.y1 - g.y0 + 1, fx = g.x0 + an * (.3 + .4 * h2(i, mask + 5)), fy = g.y0 + al * .62, f = .72 + .28 * h2(i, mask + 9); let hay = false;
    for (let q = g.y0; q <= g.y1; q++) for (let j = g.x0; j <= g.x1; j++) { const p = q * w + j, o = p * 4; if (vent[p] !== i || hoja[p] < 255) continue; hay = true; const e = Math.round((1 - Math.min(1, Math.hypot((j + .5 - fx) / an, (q + .5 - fy) / al) * 1.25)) * 4) / 4;
      for (let m = 0; m < 3; m++) d[o + m] = lim(L[m] * f * (.62 + .42 * e) + (255 - L[m]) * e * .45); d[o + 3] = 255 * Math.min(1, cubre[p] * 1.15); }
    if (hay) c.focos.push([(g.x0 + g.x1 + 1) / 2, (g.y0 + g.y1 + 1) / 2, an, L, f]); });
  x.putImageData(D, 0, 0); r.luces.set(mask, c); return c;
}
/** Que ventanas prende esta casa con `cu` (0..1) de oscuridad: una de cada seis no prende ninguna; el resto, entre pocas y la mitad larga. */
function mascara(sem, cu) {
  if (cu < .02 || h2(sem, 1) < .16) return 0; const parte = (.22 + .45 * h2(sem, 2)) * cu; let m = 0; for (let i = 0; i < OPACO; i++) if (h2(sem, i + 3) < parte) m |= 1 << i; return m;
}

const VISTO = new WeakMap();
/** De que lado se lo ve y con que giro: se decide al verlo por primera vez y el giro no va y viene por un temblor de la camara. */
export function giroDe(o) {
  if (o.type === 'balloon') { const v = (Math.sin(run.t * 1.2 + (o.ph || 0) * 3) + 1) * 2.5; let s = VISTO.get(o); if (!s) VISTO.set(o, s = { flip: false, j: 2, sem: 0 }); if (Math.abs(v - .5 - s.j) > .62) s.j = Math.max(0, Math.min(4, v | 0)); return s; }   // (el vaiven, sin titilar entre dos poses; no se espeja: la carita)
  if (o.type === 'campo') return { flip: !!o.flip, j: 0, sem: 0 };          // (el muelle y los corrales, como se los puso)
  const dx = o.x - cam.x, g = DESDE + Math.atan2(Math.abs(dx), Math.max(4, o.z)); let s = VISTO.get(o); if (!s) VISTO.set(o, s = { flip: dx < 0, j: 0, sem: (Math.abs(o.x * 37.7) + (o.col || 0) * 911 + (o.h || 0) * 53 + (run.dist + o.z) * 3.1) | 0 });
  let j = 0; for (let i = 1; i < GIROS.length; i++) if (g > (GIROS[i] + GIROS[i - 1]) / 2 + (i > s.j ? .02 : -.02)) j = i; s.j = j; if (o.vx) { s.flip = o.vx < 0; s.j = 3; } return s;     // (el que rueda mira para donde va)
}
/** El resto de cada edificio: que archivo le toca y con que ficha se ubica (la del edificio entero). null: no es de estos, o todavia no cargo. */
export function restoNuevo(o) {
  if (!upgrade('elementos')) return null; const de = o.de || MADRE[o.hoja], r = RESTO[de]; if (!r || !MADRE[o.hoja]) return null;
  const p = Math.min(r[1] - 1, (o.pose * r[1]) | 0), col = de === 'casa_campo' ? (o.colDe || 0) * 3 + p : p; return pixeles(clave(r[0], col)) ? [r[0], col, de] : null;
}
/** `s`: la ficha de la hoja de siempre (de ahi salen lugar y tamaño); `k2`, su escala. */
export function dibujaEdificio(ctx, o, hoja, col, s, cx, bottomY, k2, k, flash) {
  const K = clave(hoja, col), re = RESTO[hoja]; if (re) for (let i = 0; i < re[1]; i++) pixeles(clave(re[0], hoja === 'casa_campo' ? (col || 0) * 3 + i : i));   // (su resto, listo antes de que haga falta)
  const [, hx, hy, cw, ch, e] = HOJAS[K], b = s.box, esc = s.wu * k2 / (b.x1 - b.x0 + 1), g = giroDe(o), C = clima(), z = 135 / k, a0 = ctx.globalAlpha;
  const izq = (hx - s.fw / 2) * esc, top = bottomY - (b.y1 + 1 - hy) * esc, W = cw * esc, H = ch * esc, pie = (b.y1 + .4 - hy) / ch, n = Math.max(0, Math.min(16, Math.ceil(-3 * Math.log2(Math.max(1e-3, esc * 2 / e)) - .05)));
  const dx = solAhora.f > .05 && C.astro ? solAhora.x - cx : 0, lado = Math.abs(dx) < 10 ? 0 : Math.sign(dx) * (g.flip ? -1 : 1), r = copia(K, g.j, n, lado, C, (b.x1 - b.x0 + 1) / s.wu * k2 / k * 1, pie);
  // la tierra oscura de abajo: apoya
  if (W > 16 && !EN_AGUA.has(hoja)) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#4a4438'; const m = (s.fw / 2 - b.x0) * esc * .74; for (let i = 0; i < 3; i++) { ctx.globalAlpha = a0 * .30; const u = 1.06 - i * .10, al = Math.max(.5, k * (.34 - i * .09)); ctx.fillRect(Math.round((cx - m * u) * 2) / 2, Math.round((bottomY - al * .8) * 2) / 2, Math.round(m * u * 4) / 2, Math.round(al * 2 * 2) / 2); } ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a0; }
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(cx, 0); if (g.flip) ctx.scale(-1, 1); ctx.drawImage(r.im, izq, top, W, H);
  ilumina(ctx, 'edificio', r, izq, top, W, H, cx, g.flip, k, C, pie);
  const br = Math.min(.30, Math.max(0, (z - 70) / 620)); if (br > .02) { ctx.globalAlpha = a0 * br; ctx.drawImage(r.velo, izq, top, W, H); }
  // las luces de adentro: encima de todo lo demas y abriendo la oscuridad (render/brillo.js la usa de mascara)
  const cu = oscuridad(C), mask = r.vs.length ? mascara(g.sem, cu) : 0;
  if (mask) { const l = prendidas(r, mask), px = W / r.w, py = H / r.h, fu = Math.min(1, .35 + cu * .75); ctx.globalAlpha = a0 * fu; ctx.drawImage(l.im, izq, top, W, H);
    for (const [fx, fy, an, L, f] of l.focos) luz(ctx, izq + fx * px, top + fy * py, Math.max(3.2, an * px * 1.6), L, Math.min(1, a0 * fu * f * (C.nombre === 'dusk' || C.nombre === 'dawn' ? .75 : 1.1))); }
  if (flash) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * .3; ctx.drawImage(r.velo, izq, top, W, H); } ctx.restore();
  return g.flip;
}
