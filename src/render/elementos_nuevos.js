// LOS ELEMENTOS SOBRE EL MUNDO NUEVO (22/12, el autor: "todos los elementos del juego quedaron desincronizados, hay que mejorarlos como
// mejoramos el mar y el terreno"). SOLO DIBUJO: mismo lugar, mismo tamaño y misma caja que la hoja de siempre.
//
//   1. EL PIXEL. Hojas de los mismos modelos de Blender, horneadas al cuadruple (los helicopteros al doble). No se achican al dibujar: de cada
//      cuadro se arma una copia del tamaño justo, para que un pixel del barco mida lo mismo que uno del mar.
//   2. LA LUZ. Al armar esa copia se la ilumina con el cielo de ahora (render/climas_nuevos.js): color de la sombra y de la luz, el agua que
//      rebota abajo y el FILO encendido arriba, que mide un pixel a cualquier distancia: es lo que mantiene legible al obstaculo.
//   3. EL AIRE. De lejos se mezclan con la bruma, hasta un tope.
//   4. EL AGUA. Reflejo partido y espuma de proa.
import { marca } from '../core/marcas.js';
import { upgrade } from '../core/upgrade.js';
import { run } from '../core/run.js';
import { clima } from './climas_nuevos.js';
import { TONOS } from './salpicadura.js';
import { pxFino, HOR } from './ctx.js';
import { solAhora } from './mar_nuevo.js';
import { proj } from '../core/fx.js';
import { proa } from '../core/fragata.js';
import { cam } from '../core/state.js';
import { bendW } from '../core/zigzag.js';
import { esTierraEn, playaCerca, playaClase } from '../core/geografia.js';
import { SAND_W } from '../data/tuning.js';
import { brillos, drawBorde } from './borde.js';
import { ilumina, fuego, FILO } from './luz_elementos.js';
import { ponePasto } from './pie_de_pasto.js';
import { banderaDeTrinchera } from './banderas.js';

// `fragata` va a tamaño real: 1 unidad del mundo son 2 m (la envergadura del Skyhawk, 8,4 m, mide 4,2) y un Tipo 21 tiene 117 m de eslora
export const REAL = { fragata: { wu: 58.5, box: { x0: 4.5, y0: 20.58, x1: 57.75, y1: 33.5 } } };
const HOJAS = { fragata: 12, pesquero: 4, costero: 4, lcu: 4, helo_seaking: 2,
  // lo de tierra (22/12, el autor: "con la tierra lo mismo"): mismos modelos, mismas cajas
  tent: 4, aa: 4, manpad: 4, depot: 4, bldg: 4, radar: 4, aatruck: 4, casa_campo: 4, galpon_esquila: 4, puesto_campo: 4, turba: 4, corral: 4, landrover: 4, tractor: 4, muelle: 4, bote: 4, galpon_costa: 4, tambores: 4, tanque_comb: 4, faro: 4, casco_hundido: 4, postes: 4, postes_tel: 4, roca_baja: 4, roca_media: 4, roca_alta: 4,
  // la gente (22/12, "y los soldados tambien, de ambos bandos"): la infanteria (render/soldiers.js) y la posicion argentina de la costa
  soldados: 8, trinchera: 4,
  // los animales (render/fauna.js): los de mar, los de la orilla, los del campo y el albatros
  ballena: 2, orca: 2, delfin: 2, tonina: 2, albatros: 2, pinguino: 2, lobo: 2, elefante: 2, oveja: 4, caballo: 2 };
// LO QUE ESTA PARADO EN EL CAMPO, con el pasto por delante. Los soldados corren entre matas que quedan quietas: en la hoja, un ciclo son 1,9 m
const EN_PASTO = new Set('soldados trinchera manpad aa tent depot bldg radar aatruck casa_campo galpon_esquila puesto_campo turba corral landrover tractor galpon_costa tambores tanque_comb postes postes_tel'.split(' '));
const CLARO = { oveja: 340, pinguino: 300, caballo: 240 };   // (lo blanco a contraluz no esta prendido: esta del lado de la sombra)
const enPasto = (k, col) => EN_PASTO.has(k) || k === 'oveja' && col > 3 || k === 'caballo' && col > 7;   // (los que caminan o galopan, sin matas pegadas)
// los que van con su color y poco brillo (gente y animales de tierra), los que tiran su propia sombra en el piso, y los animales
const PIEL = new Set('soldados trinchera manpad ballena orca delfin tonina albatros pinguino lobo elefante oveja caballo'.split(' ')), CON_SOMBRA = new Set('soldados pinguino lobo elefante oveja caballo'.split(' ')), BICHOS = new Set('ballena orca delfin tonina albatros pinguino lobo elefante oveja caballo'.split(' '));
/** ¿Pisa la arena? (los que bajan de la barcaza): ahi no crecen matas. La franja pegada al agua, de costado o cruzando el carril. */
const enArena = (cx, z) => { const x = (cx - 240) * z / 135 + cam.x - bendW(z), wz = run.dist + z, p = playaCerca(wz); return p ? playaClase(x, wz, p) < 3 : !esTierraEn(x - SAND_W, wz) || !esTierraEn(x + SAND_W, wz); };
const matasDe = (col, row) => col < 8 ? [0, 1, 2, 3].map(i => [(i * .475 + [.05, -.07, .10, -.03][i] + col * .2375) % 1.9 - .95, [.22, .34, .18, .28][i], .30, 11 + i * 5 + row * 3])
  : col === 8 ? [-1.25, -.85, -.42, .05, .5, .92, 1.25].map((x, i) => [x, [.20, .14, .26, .16, .24, .18, .22][i], .30, 60 + i * 7 + row]) : [-.52, -.16, .22, .55].map((x, i) => [x, [.32, .20, .28, .36][i], .32, 90 + i * 5 + col + row * 3]);
// (la gente nueva esta horneada con la camara mas arriba, como la ve el avion: el pie cae en otra fila)
const PIE = { manpad: 37.75, aa: 37.5 };
// A CONTRALUZ (23/12): el sol y la luna van siempre adelante, asi que el costado que se ve esta del lado de la sombra. Cuanto de la luz pierde el casco; la
// chapa gris clara quedaba casi blanca. El filo de arriba y lo que devuelve el mar (luz_elementos.js) siguen, y son los que lo separan del agua.
const CONTRA = { fragata: .9, pesquero: .55, costero: .6, lcu: .92 };   // (23/12, la barcaza: "demasiado brillosas, parecen pegadas")
const HUNDE = { fragata: .12, pesquero: .15, costero: .15, lcu: .55 };   // m
// (rutas enteras: tools/build_web.py las busca asi)
const RUTAS = {
  fragata: '../assets/world/enemies/fragata_up.png',
  pesquero: '../assets/world/enemies/pesquero_up.png',
  costero: '../assets/world/enemies/costero_up.png',
  lcu: '../assets/world/enemies/lcu_up.png',
  helo_seaking: '../assets/world/enemies/helo_seaking_up.png',
  tent: '../assets/world/enemies/tent_up.png',
  aa: '../assets/world/enemies/rapier_up.png',
  manpad: '../assets/world/enemies/blowpipe_up.png',
  depot: '../assets/world/enemies/depot_up.png',
  bldg: '../assets/world/enemies/bldg_up.png',
  radar: '../assets/world/enemies/radar_up.png',
  aatruck: '../assets/world/enemies/aatruck_up.png',
  casa_campo: '../assets/world/enemies/casa_campo_up.png',
  galpon_esquila: '../assets/world/enemies/galpon_esquila_up.png',
  puesto_campo: '../assets/world/enemies/puesto_campo_up.png',
  turba: '../assets/world/enemies/turba_up.png',
  corral: '../assets/world/enemies/corral_up.png',
  landrover: '../assets/world/enemies/landrover_up.png',
  tractor: '../assets/world/enemies/tractor_up.png',
  muelle: '../assets/world/enemies/muelle_up.png',
  bote: '../assets/world/enemies/bote_up.png',
  galpon_costa: '../assets/world/enemies/galpon_costa_up.png',
  tambores: '../assets/world/enemies/tambores_up.png',
  tanque_comb: '../assets/world/enemies/tanque_comb_up.png',
  faro: '../assets/world/enemies/faro_up.png',
  casco_hundido: '../assets/world/enemies/casco_hundido_up.png',
  postes: '../assets/world/enemies/postes_up.png',
  postes_tel: '../assets/world/enemies/postes_tel_up.png',
  roca_baja: '../assets/world/enemies/roca_baja_up.png',
  roca_media: '../assets/world/enemies/roca_media_up.png',
  roca_alta: '../assets/world/enemies/roca_alta_up.png',
  soldados: '../assets/world/soldats/soldados_up.png',
  trinchera: '../assets/world/enemies/trinchera_up.png',
  ballena: '../assets/world/enemies/ballena_up.png',
  orca: '../assets/world/enemies/orca_up.png',
  delfin: '../assets/world/enemies/delfin_up.png',
  tonina: '../assets/world/enemies/tonina_up.png',
  albatros: '../assets/world/enemies/albatros_up.png',
  pinguino: '../assets/world/enemies/pinguino_up.png',
  lobo: '../assets/world/enemies/lobo_up.png',
  elefante: '../assets/world/enemies/elefante_up.png',
  oveja: '../assets/world/enemies/oveja_up.png',
  caballo: '../assets/world/enemies/caballo_up.png',
};
const IMG = {};
if (typeof Image !== 'undefined') for (const k in HOJAS) { IMG[k] = new Image(); IMG[k].src = RUTAS[k]; }
/** La hoja fina de la infanteria, para vestirla de marinero (render/marineros.js). null si no llego. */
export const hojaInfanteria = () => (IMG.soldados && IMG.soldados.complete && IMG.soldados.naturalWidth ? IMG.soldados : null);
export const elementoNuevo = k => !!IMG[k] && upgrade('elementos') && IMG[k].complete && IMG[k].naturalWidth > 0;

const lienzo = (w, h, lee) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', lee ? { willReadFrequently: true } : undefined)]; };
let lee = null;                      // un lienzo aparte para leer: el del juego no se lee nunca
const CACHE = new Map(), TOPE = 420, gasto = { t: -1, ms: 0 };
export const medida = { armados: 0, ms: 0 };
const lim = v => (v < 0 ? 0 : v > 255 ? 255 : v);

// LA PRIMERA VEZ QUE APARECE UNA HOJA ENORME (23/12: la ballena, la orca, el Sea King, los soldados, los postes): leerla la decodificaba entera adentro del cuadro, 7 a 15 ms.
// Se arma aparte (el archivo a un bitmap; `decode()` no alcanza) y se dibuja cuando esta, uno o dos cuadros despues y todavia lejos. Si ya se la estaba viendo no
// se saltea nunca: se lee en el momento, como siempre. El bitmap se suelta a los 8 s sin uso.
const DESPIERTA = {}, ENORME = 1.3e6, DURA = 8000;
function despierta(k) {
  const im = IMG[k]; if (im.naturalWidth * im.naturalHeight < ENORME || typeof fetch !== 'function' || typeof createImageBitmap !== 'function') return true;
  const T = performance.now(), d = DESPIERTA[k] || (DESPIERTA[k] = { b: null, pide: 0, falla: false, visto: -1e9 });
  if (d.b || d.falla || T - d.visto < 300) return true;
  if (!d.pide) { d.pide = T; marca('decodifica ' + k); fetch(im.currentSrc || im.src).then(r => r.blob()).then(b => createImageBitmap(b)).then(b => { d.b = b; d.pide = 0; d.visto = Math.max(d.visto, performance.now()); suelta(d); }, () => { d.falla = true; }); }
  return T - d.pide > 120;                        // (que no quede sin dibujar por esperar)
}
function suelta(d) { setTimeout(() => { if (performance.now() - d.visto < DURA) return suelta(d); d.b.close(); d.b = null; }, DURA); }

/** La copia de un cuadro a `n` pasos de tercio de octava, iluminada con el clima de ahora. Devuelve [imagen, velo de bruma], o null si su hoja se esta leyendo. */
function copia(k, s, e, col, row, n, C, arena = false) {
  const kc = C.mezcla < 1 ? C.antes + '>' + C.nombre + Math.round(C.mezcla * 8) : C.nombre, cola = '|' + kc + (arena ? '|a' : ''), id = k + '|' + col + '|' + row + '|' + n + cola;
  let r = CACHE.get(id); if (r) { CACHE.delete(id); CACHE.set(id, r); return r; }
  // SIN TIRONES: armar una copia lleva tiempo. Si en este cuadro ya se armaron varias, va por ahora la del tamaño vecino (se arma en el que sigue)
  if (gasto.t !== run.t) { gasto.t = run.t; gasto.ms = 0; }
  if (gasto.ms > 2.5) for (const m of [n - 1, n + 1, n - 2, n + 2]) { const v = CACHE.get(k + '|' + col + '|' + row + '|' + m + cola); if (v) return v; }
  if (!despierta(k)) return null;
  const rel = typeof window !== 'undefined' && window.__p0 ? window.__p0 : () => performance.now(), t0 = rel(), fw = s.fw * e, fh = s.fh * e, f = 2 ** (-n / 3), w = Math.max(2, Math.round(fw * f)), h = Math.max(2, Math.round(fh * f));
  if (!lee || lee[0].width < fw || lee[0].height < fh) lee = lienzo(Math.max(fw, 256), Math.max(fh, 192), true);
  lee[1].clearRect(0, 0, fw, fh); lee[1].drawImage(DESPIERTA[k] && DESPIERTA[k].b || IMG[k], col * fw, row * fh, fw, fh, 0, 0, fw, fh);
  const S = lee[1].getImageData(0, 0, fw, fh).data, [c, x] = lienzo(w, h), [c2, x2] = lienzo(w, h), [c3, x3] = lienzo(w, h), lista = [], E = x3.createImageData(w, h), D = x.createImageData(w, h), V = x2.createImageData(w, h), d = D.data, v = V.data;
  // 1. achicar por promedio, con el borde duro (lo fino, como un mastil, sobrevive: alcanza con un tercio del pixel)
  const ax = fw / w, ay = fh / h, dentro = new Uint8Array(w * h);
  let y0 = h, y1 = 0; const oscuro = (k === 'soldados' ? .74 : .92) + .16 * C.dia, lS = C.elS[0] * .3 + C.elS[1] * .59 + C.elS[2] * .11;
  const j0 = REAL[k] ? Math.max(0, Math.floor(REAL[k].box.y0 / s.fh * h) - 1) : 0, j9 = REAL[k] ? Math.min(h, Math.ceil((REAL[k].box.y1 + 2) / s.fh * h)) : h;
  for (let j = j0; j < j9; j++) for (let i = 0; i < w; i++) {
    let R = 0, G = 0, B = 0, A = 0, N = 0;
    for (let b = Math.floor(j * ay); b < Math.max(Math.floor(j * ay) + 1, Math.floor((j + 1) * ay)); b++) for (let a = Math.floor(i * ax); a < Math.max(Math.floor(i * ax) + 1, Math.floor((i + 1) * ax)); a++) {
      const q = (b * fw + a) * 4, al = S[q + 3]; R += S[q] * al; G += S[q + 1] * al; B += S[q + 2] * al; A += al; N++; }
    if (A / N < 82) continue;
    const q = (j * w + i) * 4; d[q] = R / A; d[q + 1] = G / A; d[q + 2] = B / A; d[q + 3] = A / N > 150 ? 255 : Math.round(A / N * 1.6); dentro[j * w + i] = 1; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  // 2. la luz
  // EL PIE: las matas del suelo por delante (render/pie_de_pasto.js), que sin eso todo parecia pegado encima (el autor: "parecen stickers")
  const gente = PIEL.has(k), hoja = !arena && enPasto(k, col) ? new Uint8Array(w * h).fill(255) : null, u1 = w / s.fw * (s.box.x1 - s.box.x0 + 1) / s.wu;
  if (hoja && u1 > 1.2) ponePasto(d, dentro, hoja, w, h, w / 2, (s.box.y1 + 1) / s.fh * h, u1, C, k === 'soldados' ? matasDe(col, row) : null, k.length * 97 + col * 13 + row * 41);
  // (`ag`: la luz que rebota de abajo: del mar, o del pasto si esta parado en el campo. Con la del mar, en tierra quedaban celestes)
  // el filo parejo, entero de lejos (es lo que hace que un obstaculo se distinga); de cerca baja y lo enciende el sol (luz_elementos.js)
  const lejano = Math.max(.42, Math.min(1, 1.5 - w / 110)) * (FILO[k] ?? 1);
  const contra = C.astro && !arena ? (CONTRA[k] || 0) * Math.min(1, .55 + .45 * C.sol) : 0;
  const roca = k.startsWith('roca_'), vu = k.startsWith('helo') ? 1 : 0, Ls = C.elS, Ll = vu ? C.elL.map((v, i) => v * .5 + .56) : C.elL, F = C.elF, ag = hoja || arena ? [0, 1, 2].map(i => C.rampa[(arena ? 105 : 27) + i]) : C.elA, bz = C.b2, alto = Math.max(1, y1 - y0);
  for (let j = j0; j < j9; j++) for (let i = 0; i < w; i++) { const p = j * w + i; if (!dentro[p] || hoja && hoja[p] < 255) continue; const q = p * 4;
    const l = (d[q] * .3 + d[q + 1] * .59 + d[q + 2] * .11), u = (j - y0) / alto;
    if (roca) {   // LA ROCA sale de la misma paleta que el suelo (climas_nuevos.js `rampa`): piedra o arenisca, y pasto lo verde y lo blanco del pie
      const verde = d[q + 1] > d[q] + 3 && d[q + 1] > d[q + 2] + 8, mata = u > .62 && l > 205, hb = h1(i, 31), hj = h1(i, (j + (hb * 9 | 0)) >> 2);
      if (verde && u > .84 + .13 * hb) { d[q + 3] = 0; dentro[p] = 0; continue; }   // el pie se deshilacha en matas: entero era un plato
      const m = verde || mata ? 1 : row ? 4 : 3, o = Math.max(0, Math.min(7, Math.round(verde ? .4 + 3.6 * hj * hj + (hb > .8 ? 1 : 0) - (u - .7) * 2 : mata ? 5.4 : 2.9 + (l - 178) / 13 - u * 1.5 + (h1(i >> 1, j) - .5) * .9))), p8 = (m * 8 + o) * 3;
      for (let z = 0; z < 3; z++) d[q + z] = lim(C.rampa[p8 + z] * 255 * 1.02);
      const ar = j === 0 || !dentro[p - w]; if (ar) { E.data[q] = E.data[q + 1] = E.data[q + 2] = E.data[q + 3] = 255; lista.push(i, j); for (let z = 0; z < 3; z++) d[q + z] = lim(d[q + z] + (F[z] * 255 - d[q + z]) * F[3] * .45); }
      for (let z = 0; z < 3; z++) v[q + z] = lim(bz[z] * 255); v[q + 3] = d[q + 3]; continue; }
    let t = Math.min(1, l / (CLARO[k] || 175)) * .72 + (1 - u) * .28; if (gente && C.dia) t = Math.min(1, t + .20 * C.dia); if (contra) t *= 1 - contra * (.72 + .28 * u); t = Math.round(t * 7) / 7;                   // la luz en escalones: pixel art, no degrade
    const negro = gente && l < 52 && !BICHOS.has(k), ar = !negro && (j === 0 || !dentro[p - w]), ar2 = !negro && !ar && (j === 1 || !dentro[p - 2 * w]);   // (el fusil y las botas no se encienden)
    const ff = F[3] * (vu ? 1 : C.astro ? lejano : FILO[k] ?? 1), filo = gente && u > .62 ? 0 : ar ? ff : ar2 && l > 60 ? ff * .28 : 0, reb = u > .7 ? (u - .7) / .3 * .30 : 0;
    if (ar && !(gente && u > .62)) { E.data[q] = E.data[q + 1] = E.data[q + 2] = 255; E.data[q + 3] = 255; lista.push(i, j); } else if (ar2 && !gente) { E.data[q] = E.data[q + 1] = E.data[q + 2] = 255; E.data[q + 3] = 70; }
    for (let m = 0; m < 3; m++) { let z = gente ? d[q + m] * oscuro * (1 - .30 * Math.max(0, u - .55) / .45) : d[q + m] * .86 + l * .14; const so = gente ? Ls[m] * .3 + lS * .7 : Ls[m]; z = z * (so + (Ll[m] - so) * t); if (contra) z *= 1 - .20 * contra; z += (ag[m] * 255 - z) * reb; z += ((gente ? Math.min(255, z * 1.45 + F[m] * 44) : F[m] * 255) - z) * (gente && filo ? .9 : filo); d[q + m] = lim(z); v[q + m] = lim(bz[m] * 255); }
    v[q + 3] = d[q + 3]; }
  // LA SOMBRA: la silueta sola, un poco mas ancha (un cuerpo tiene espesor: de costado al sol, sin eso quedaba un hilo) y cortada donde una mata le gana
  let som = null; if (CON_SOMBRA.has(k)) { const [c4, x4] = lienzo(w, h), G = x4.createImageData(w, h), g = G.data, cs = C.elS.map(v => (v * .45 + lS * .55) * 225); const an = Math.max(1, Math.round(u1 * .12)); for (let p = 0; p < w * h; p++) { const i = p % w; let v = 0; for (let o = -an; o <= an && !v; o++) if (i + o >= 0 && i + o < w) v = dentro[p + o]; if (!v || h1(i >> 1, (p / w | 0) + col * 9) < .13) continue; g[p * 4] = cs[0]; g[p * 4 + 1] = cs[1]; g[p * 4 + 2] = cs[2]; g[p * 4 + 3] = 255; } x4.putImageData(G, 0, 0); som = c4; }
  x.putImageData(D, 0, 0); x2.putImageData(V, 0, 0); x3.putImageData(E, 0, 0);
  r = [c, c2, { im: c, filo: c3, lista, w, h, y0: Math.min(y0, y1), y1, som }]; CACHE.set(id, r); if (CACHE.size > TOPE) CACHE.delete(CACHE.keys().next().value);
  medida.armados++; { const q = rel() - t0; gasto.ms += q; medida.ms += q; medida.peor = Math.max(medida.peor || 0, q); }
  return r;
}

/** Lo mismo que `drawFrame` (render/enemies.js), con la hoja fina. `s` = la ficha de la hoja de siempre: de ahi salen lugar y tamaño. */
export function dibujaElemento(ctx, k, s, col, row, cx, { bottomY, centerY }, k2, flip, flash) {
  if (REAL[k]) s = { ...s, ...REAL[k] }; if (PIE[k]) s = { ...s, box: { ...s.box, y1: PIE[k] } };
  const e = HOJAS[k], b = s.box, cw = b.x1 - b.x0 + 1, ch = b.y1 - b.y0 + 1, esc = s.wu * k2 / cw, W = s.fw * esc, H = s.fh * esc;
  if (bottomY !== undefined) bottomY += (HUNDE[k] || 0) * k2;   // se mete en el agua: el recorte de sobreElAgua lo corta en la linea
  const top = bottomY !== undefined ? bottomY - (b.y1 + 1) * esc : centerY - (b.y0 + ch / 2) * esc, izq = -(b.x0 + cw / 2) * esc;
  const C = clima(), n = Math.max(0, Math.min(14, Math.ceil(-3 * Math.log2(Math.max(1e-3, esc * 2 / e)) - 0.05)));
  const z = 135 / k2, a0 = ctx.globalAlpha, cop = copia(k, s, e, col, row, n, C, k === 'soldados' && enArena(cx, z));
  if (!cop) return; const [im, velo, r] = cop; if (DESPIERTA[k]) DESPIERTA[k].visto = performance.now();
  if (r.som && bottomY !== undefined) sombraEnElPiso(ctx, r, cx, bottomY, izq, W, H, (b.y1 + 1) / s.fh, z, flip, C, a0);
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(cx, 0); if (flip) ctx.scale(-1, 1);
  if (bottomY !== undefined && HUNDE[k]) casco = { im, r, top, izq, cx, flip, W, H, base: (b.y1 + 1) / s.fh };
  ctx.drawImage(im, izq, top, W, H);
  ilumina(ctx, k, r, izq, top, W, H, cx, flip, k2, C, bottomY !== undefined ? (b.y1 + 1) / s.fh : undefined);
  if (BICHOS.has(k)) { /* (el filo ya viene en la copia) */ }
  else if (centerY !== undefined && k2 < 2.6) drawBorde(ctx, s.img, col * s.fw, row * s.fh, s.fw, s.fh, izq, top, W, H);   // de lejos, el filo entero de siempre: lo separa del fondo
  else if (centerY !== undefined) brillos(ctx, s.img, col * s.fw, row * s.fh, s.fw, s.fh, izq, top, W, H);   // lo que vuela brilla, como siempre
  const br = Math.min(centerY !== undefined && !BICHOS.has(k) ? .08 : .30, Math.max(0, (z - 70) / 620)); if (br > .02) { ctx.globalAlpha = a0 * br; ctx.drawImage(velo, izq, top, W, H); }
  if (flash) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * (upgrade('fuego') ? 0.3 : 1); for (let i = 0; i < (upgrade('fuego') ? 1 : 3); i++) ctx.drawImage(velo, izq, top, W, H); }
  ctx.restore();
}
/** LA SOMBRA DE UNO QUE ESTA PARADO (22/12, el autor: "¿y las sombras?"): su silueta acostada en el pasto, desde el pie y para el lado contrario al sol, que
 *  esta adelante: cae hacia nosotros, mas larga cuanto mas bajo esta. Con el cielo tapado, una sombra corta y floja. `z`: a que distancia esta. */
function sombraEnElPiso(ctx, r, cx, y, izq, W, H, base, z, flip, C, a0) {
  const hc = (y - HOR) * z / 135, sol = solAhora.f > .05 && C.astro; if (hc < 1.2 || z < 4) return;
  const alto = Math.max(1, (base - r.y0 / r.h) * H), mide = alto * z / 135, al = Math.min(z * .42, mide * (sol ? 1.55 + 1.5 * (1 - C.dia) : .5)), z1 = z - al, x = (cx - 240) * z / 135, dx = sol ? (solAhora.x - 240) / 135 * al : 0;   // la punta de la sombra, en el mundo
  const vx = 240 + (x - dx) * 135 / z1 - cx, vy = HOR + hc * 135 / z1 - y;   // y en la pantalla, medida desde el pie
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a0 * (sol ? .62 + .30 * solAhora.f : .45); ctx.imageSmoothingEnabled = false;
  ctx.transform(flip ? -1 : 1, 0, -vx / alto, -vy / alto, cx, y); ctx.drawImage(r.som, izq, -H * base, W, H); ctx.restore();
}
/** La roca (render/world.js `cliff`): el cuadro estirado al rectangulo que se esquiva, con la misma luz. */
export function dibujaEstirado(ctx, k, s, col, row, x, y, W, H, k2) {
  const C = clima(), n = Math.max(0, Math.min(14, Math.ceil(-3 * Math.log2(Math.max(1e-3, W / s.fw * 2 / HOJAS[k])) - 0.05))), [im, velo, r] = copia(k, s, HOJAS[k], col, row, n, C), z = 135 / k2, a0 = ctx.globalAlpha;
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(im, x, y, W, H); ilumina(ctx, k, r, x, y, W, H, 0, false, k2, C, (s.box.y1 + 1) / s.fh);
  const br = Math.min(.30, Math.max(0, (z - 70) / 620)); if (br > .02) { ctx.globalAlpha = a0 * br; ctx.drawImage(velo, x, y, W, H); } ctx.restore();
}
/** LA POSICION ARGENTINA de la costa (22/12; decorado, no choca): el parapeto de bolsas y los tres conscriptos, que tiran hacia el mar.
 *  El fogonazo sale de la boca del fusil del que tiro, y el trazo va hasta el abatido (`o.fireT`, `o.shot`: systems/collision.js). */
const TRINCHERA = { fw: 88, fh: 36, box: { x0: 0, x1: 87, y0: 0, y1: 29.6 }, wu: 8.70 }, BOCAS = [[1.05, 1.86], [2.75, 1.83]];   // m: las dos bocas, desde el pie del parapeto
export function dibujaTrinchera(ctx, o, base, k) {
  banderaDeTrinchera(base.x - 3.3 * k, base.y - .3 * k, k, o.ph || 0);   // (atras de las bolsas)
  dibujaElemento(ctx, 'trinchera', TRINCHERA, 0, 0, base.x, { bottomY: base.y }, k, false);
  const e = o.fireT ? run.t - o.fireT : 1; if (e > .16) return; const a0 = ctx.globalAlpha, [bx, by] = BOCAS[Math.floor(o.fireT * 13) % 2], x = base.x + bx * k, y = base.y - by * k, u = 1 - e / .16, r = Math.max(.5, .34 * k * (.5 + .5 * u));
  if (o.shot) { const v = proj(o.shot.x, .6, o.shot.z), L = Math.hypot(v.x - x, v.y - y), m = Math.min(1, e / .05), n = Math.min(60, Math.ceil(L)); ctx.globalAlpha = a0 * .8 * u;   // la trazadora: una raya corta que corre
    for (let i = 0; i < n; i++) { const w = i / n; if (w > m || w < m - .45) continue; pxFino(x + (v.x - x) * w, y + (v.y - y) * w, 1, .5, w > m - .15 ? '#fff0c0' : '#f2a03c'); } }
  if (e < .09) { ctx.globalAlpha = a0; pxFino(x - r * .3, y - r * .3, r * 2, r * .6, '#f28a2e'); pxFino(x + r * .1, y - r * .75, r * .6, r * 1.5, '#f28a2e'); pxFino(x, y - r * .3, r * 1.1, r * .6, '#ffe9b0'); }
  ctx.globalAlpha = a0;
}
/** LOS FOGONAZOS de la fragata grande (systems/fragata.js `o.fog`): la boca que tira, en pixeles del mar. `cx`, `y0`: el buque en pantalla. */
export function fogonazos(ctx, o, cx, y0, k) {
  if (!o.fog || !o.fog.length) return; const a0 = ctx.globalAlpha;
  for (const f of o.fog) { const [s, h] = f.b, x = cx + proa(o) * s * k, y = y0 - h * k, u = 1 - f.t / .16, r = Math.max(1, (f.grande ? 1.5 : .8) * k * (.6 + .4 * u)); if (u <= 0) continue;
    if (casco) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(casco.cx, 0); if (casco.flip) ctx.scale(-1, 1); fuego(ctx, casco.r, casco.izq, casco.top, casco.W, casco.H, casco.cx, casco.flip, x, y, r * (f.grande ? 7 : 5), a0 * u); ctx.restore(); }
    ctx.globalAlpha = a0 * u; pxFino(x - r, y - r * .35, r * 2, r * .7, '#f28a2e'); pxFino(x - r * .35, y - r, r * .7, r * 2, '#f28a2e'); pxFino(x - r * .55, y - r * .55, r * 1.1, r * 1.1, '#ffd27a'); pxFino(x - r * .28, y - r * .28, Math.max(.5, r * .56), Math.max(.5, r * .56), '#fffbe6'); }
  ctx.globalAlpha = a0;
}
let casco = null;
/** DONDE EL CASCO TOCA EL AGUA (lo llama render/world.js `sobreElAgua`, ya sin el recorte): el reflejo, el cuello de espuma que sigue la ola y,
 *  si navega, el bigote de proa y la estela. `linea(u)` = la altura del agua en pantalla a la fraccion u del ancho; `x0`, `x1`: sus puntas. */
export function alPieDelCasco(ctx, linea, x0, x1, k, o) {
  const c = casco; casco = null; if (!c) return; if (o.real) x0 = c.cx - (proa(o) > 0 ? 28.6 : 24.6) * k, x1 = c.cx + (proa(o) > 0 ? 24.6 : 28.6) * k; const a0 = ctx.globalAlpha, ancho = x1 - x0, y0 = linea(.5);
  // LA PARTE QUE ESTA EN LA ARENA (23/12, la barcaza encallada: "parecen pegadas sticker"): ahi no hay reflejo ni espuma, hay sombra. `seco(x)`, por columna
  const vara = o.type === 'lcu' && !o.sailing, seco = x => vara && esTierraEn((x - 240) * o.z / 135 + cam.x - bendW(o.z), run.dist + o.z);
  let w0 = x0, w1 = x1; if (vara) { const P = 16; while (w0 < x1 && seco(w0)) w0 += ancho / P; while (w1 > w0 && seco(w1)) w1 -= ancho / P;
    const g = Math.max(.5, .16 * k); ctx.fillStyle = '#17130c'; for (let x = x0; x < x1; x += .5) { if (!seco(x)) continue; const h = h1(Math.floor(x * 2 - x0 * 2), 5); ctx.globalAlpha = a0 * .62; ctx.fillRect(x, linea((x - x0) / ancho) - g * .6, .5, g * (1.3 + h)); ctx.globalAlpha = a0 * .26; ctx.fillRect(x, linea((x - x0) / ancho), .5, g * (3.2 + 2.4 * h)); } ctx.globalAlpha = a0; }
  ctx.save(); if (vara) { ctx.beginPath(); ctx.rect(w0, -400, Math.max(0, w1 - w0), 1200); ctx.clip(); } ctx.imageSmoothingEnabled = false; ctx.translate(c.cx, 0); if (c.flip) ctx.scale(-1, 1); reflejo(ctx, c.im, c.izq, y0, c.W, c.H, c.base, a0); ctx.restore();
  const sem = ((o.ph || 0) * 1000) | 0, q = Math.floor(run.t * 6), al = Math.min(1, (430 - o.z) / 80); if (al <= 0) return;
  // el cuello: granos sueltos y no una regla. De lejos, una raya cortada
  const N = Math.max(6, Math.round(ancho * 2)), gr = Math.min(2.2, .16 * k);
  for (let i = 0; i < N; i++) { const u = (i + .5) / N, x = x0 + u * ancho, m = Math.floor(x * .5 + sem), hu = h1(Math.floor(i / 3), sem + (q >> 1)), hv = h1(i, sem + q);
    if (hu < .16 || seco(x)) continue; ctx.globalAlpha = a0 * al * (.7 + .3 * hv); const y = linea(u);
    pxFino(x, y - .5 - (hu > .62 && gr > .8 ? .5 : 0), .5, hu > .62 && gr > .8 ? 1 : .5, TONOS[hv > .3 ? 0 : 1]);
    if (gr > .6 && hu > .5) { ctx.globalAlpha *= .6; pxFino(x + (hu - .5) * 2, y + gr * hv, .5 + (hu > .8 ? .5 : 0), .5, TONOS[hv > .5 ? 1 : 2]); } }
  const v = o.type === 'lcu' ? (o.sailing ? 1 : .35) : o.vx ? 1 : .35, lado = o.type === 'lcu' ? -(o.lado || 1) : o.vx < 0 ? -1 : 1;
  ctx.globalAlpha = a0 * al; if (!vara) espumaDeCasco(ctx, (x0 + x1) / 2, y0, ancho / 2, k, lado, v, sem); ctx.globalAlpha = a0;
}
// EL REFLEJO: el barco dado vuelta, en rayas de un pixel que el agua corre de costado y apaga al alejarse del casco
function reflejo(ctx, im, izq, y, W, H, base, a0) {
  const largo = Math.min(26, H * base * .50), N = Math.floor(largo * 2); if (N < 2) return;
  const hb = im.height * base, t = run.t * 5;
  for (let i = 0; i < N; i++) { const u = i / N, sy = Math.max(0, hb - 1 - u * hb * .8);
    if (Math.sin(i * 1.9 + t) + Math.sin(i * .83 - t * .7) < -.55 + 1.6 * u) continue;
    ctx.globalAlpha = a0 * .36 * (1 - u);
    ctx.drawImage(im, 0, sy | 0, im.width, 1, izq + Math.sin(i * .9 + t) * (.3 + 2.2 * u), y + i * .5, W, .5); }
  ctx.globalAlpha = a0;
}
/** UN ANIMAL QUE ASOMA (render/fauna.js): el agua que se junta donde el lomo la corta, y la que deja atras. `ancho` en px; `lado`: para donde va. */
export function aguaDelBicho(ctx, x, y, ancho, k, lado, fuerza, sem) {
  const a0 = ctx.globalAlpha, q = Math.floor(run.t * 7), N = Math.max(5, Math.round(ancho * 2)), gr = .16 * k;
  for (let i = 0; i < N; i++) { const u = (i + .5) / N * 2 - 1, hu = h1(Math.floor(i / 3), sem + (q >> 1)), hv = h1(i, sem + q); if (hu < .24 + .3 * Math.abs(u)) continue;
    ctx.globalAlpha = a0 * (.95 - .5 * Math.abs(u)) * (.6 + .4 * hv); pxFino(x + u * ancho / 2, y - .5 - (hv > .7 && gr > .5 ? .5 : 0), .5, hv > .6 && gr > .5 ? 1 : .5, TONOS[hv > .35 ? 0 : 1]);
    if (gr > .4 && hu > .55) { ctx.globalAlpha *= .55; pxFino(x + u * ancho / 2 - lado * gr * hv * 2, y + gr * hv * .8, 1, .5, TONOS[1]); } }
  ctx.globalAlpha = a0 * .8; espumaDeCasco(ctx, x, y, ancho * .46, k * .55, lado, fuerza, sem); ctx.globalAlpha = a0;
}
/** EL SOPLO de la ballena, en gotas: sube de golpe, se abre arriba y el viento lo deshace. `u` 0..1; `H`, `R`: alto y ancho en px. */
export function soploFino(ctx, x, y, H, R, u, k, viento, sem) {
  const a0 = ctx.globalAlpha, N = Math.min(190, Math.round(18 + H * R * 1.3)), g = Math.max(.5, Math.min(1.5, Math.round(k * .30) / 2));
  for (let i = 0; i < N; i++) { const a = h1(i, sem), b = h1(i + 300, sem), c = h1(i + 700, sem), t = (u - a * .42) / (.40 + .28 * b); if (t < 0 || t > 1) continue;
    const s = 1 - (1 - Math.min(1, t * 1.7)) ** 2, yy = H * s * (.45 + .55 * c) - H * .30 * t * t, xx = (b - .5) * R * (.12 + 1.5 * s * s) * (.4 + c) + viento * R * 1.3 * t * t;
    ctx.globalAlpha = a0 * (t < .55 ? 1 : 1 - (t - .55) / .45) * (.55 + .45 * a); pxFino(x + xx, y - yy, c > .6 ? g : .5, g, TONOS[c > .35 ? 0 : 1]); }
  ctx.globalAlpha = a0;
}
const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** LA ESPUMA DEL QUE NAVEGA: el bigote de la proa y el agua batida que deja atras. `lado` = +1 si avanza a la derecha; `L` = medio casco en px. */
export function espumaDeCasco(ctx, x, y, L, k, lado, fuerza, sem) {
  const a0 = ctx.globalAlpha, q = Math.floor(run.t * 10), n = Math.min(90, Math.round(10 + L * 1.6 * fuerza));
  for (let i = 0; i < n; i++) { const u = h1(i, sem), v = h1(i + 400, sem + q), r = h1(i + 900, sem);
    const proa = i < n * .4, sx = proa ? lado * L * (1.04 - u * u * .55) : -lado * L * (.8 + u * 1.15), alto = proa ? k * .5 * (1 - u) * v : k * .12 * v;
    ctx.globalAlpha = a0 * (proa ? .95 - .5 * u : .7 * (1 - u)) * (.5 + .5 * v);
    pxFino(x + sx, y - alto + r * k * .16, proa ? .5 : .5 + (r > .6 ? 1 : 0), .5, TONOS[v > .55 ? 0 : v > .25 ? 1 : 2]); }
  ctx.globalAlpha = a0;
}
/** LA LUZ DE TOPE: un punto y su halo, en pixeles del mar. */
export function luzDeTope(ctx, x, y, k, lit) {
  const a0 = ctx.globalAlpha, r = Math.max(1, Math.min(3, k * .35)); ctx.globalAlpha = a0 * .30 * lit;
  pxFino(x - r, y - .25, r * 2 + .5, .5, '#ff5a3c'); pxFino(x - .25, y - r, .5, r * 2 + .5, '#ff5a3c'); pxFino(x - r / 2, y - r / 2, r + .5, r + .5, '#ff5a3c');
  ctx.globalAlpha = a0; pxFino(x - .25, y - .25, Math.max(.5, k * .12), Math.max(.5, k * .12), lit > .6 ? '#ffd3c4' : '#ff5a3c');
}
