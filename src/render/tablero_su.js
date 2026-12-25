// EL TABLERO DEL SUPER ETENDARD (22/12/2026, el autor via DEMO: "misma estructura, quiza no chapa, solo negro, indicadores mas
// prolijos, todos uniformes casi, mucho boton tambien de decorativo y algunos indicadores digitales", "podemos armar una pantalla
// grande en el medio… con 3 indicadores"; sobre la captura: "este esta terrible si en ambos"). SOLO para el Super Etendard y solo
// afuera de la cabina: los demas aviones siguen con la fila de chapa de render/hud.js, sin tocar.
//
// QUIEN DECIDE QUE: hud.js. La fila corre igual para todos —avisos, litros, bingo, zonas, fallas—; con este avion, en vez de
// dibujar cada reloj lo JUNTA en un objeto (`SU`) y al final llama a drawTableroSu. Aca no hay reglas de juego: solo dibujo.
//
// LA FORMA: los mismos lugares de siempre. Cuatro relojes iguales (cambia la escala, los sectores y el valor), una pantalla de
// fosforo en tres tercios (velocidad | brujula y horizonte | altura) donde estaban brujula, velocidad, horizonte y altura, el
// radar redondo y el arma con tres pulsadores. Los demas botones son de adorno: apagados siempre, sin nombre.
//
// LO QUIETO VA HORNEADO (K.horno): panel, adornos, caras, numeros y vidrios. Por cuadro van agujas, numeros y luces.
import { DAL, DAL_COL } from '../core/daltonico.js';
import { signo, rombo } from './daltonico.js';
import { ventanaKm, cajaKm } from './ventana_km.js';
import { tinteMetal, filoMetal } from './unaImagen.js';
import { ctx as LIENZO, DW as W, DH as H, U, SC, fuenteCruda } from './ctx.js';
import { T, dec } from '../core/i18n.js';
import { nombrePintado } from './nombres.js';
import { cfg, plane } from '../core/state.js';
import { run } from '../core/run.js';
import { inp } from '../core/input.js';
import { attitude } from '../core/horizon.js';
import { radarP } from '../core/radarPropio.js';
import { esNoche } from '../data/noche.js';
import { nocheDe } from './noche.js';
import { iconoEn } from './iconos.js';
import { azarUI, fuerzaUI } from './temblor.js';
import { CANON_METAL } from '../data/iconos.js';
import { dibTiro, TINTE_BAÑO } from './canon_metal.js';
import { dibSombra, dibHundido, dibVidrio, tonosBoca, luz, SOMBRA_AGUJA } from './caja_reloj.js';
import { GAS_ZONAS, REGULADOR, METRALLAS } from '../data/tuning.js';

let K = null;   // lo que presta hud.js: las medidas de la fila y sus dibujos (ver prestaSu)
export const SU_TERCIO = 34, SU_ANCHO = 113;   // el ancho de los tercios de los costados y el de la pantalla
const C = 26, ETQ = 3.4;
const VF = { luz: '#c8ffb8', cl: '#7dff6a', md: '#3fb545', os: '#1f5f2a', off: '#0f2a16', fondo: '#04120a', amb: '#ffb43a', roja: '#ff4a2a', rojo2: '#c8301a', azul: '#62c8ff' };
const BLANCO = '#eef3f1', NOCHE_COL = '#b98a4e';
const TAU = Math.PI * 2;
const fT = s => fuenteCruda('FlexiVGA', s), fN = s => fuenteCruda('SpecialGothic', s);
const glow = (c, k) => { ctx.shadowColor = c; ctx.shadowBlur = k * U * SC; };
const sinGlow = () => { ctx.shadowBlur = 0; };
// LAS BRASAS (22/12): cada resplandor (`shadowBlur`) se difumina UNA vez, en un lienzo aparte, y despues se pega. Dibujados en cada
// cuadro eran 21 difuminados por cuadro contra 8 del tablero de chapa, y daban picos de 3 ms. `ctx` es el lienzo donde se dibuja:
// mientras se hornea apunta al chiquito. (x, y) es el ancla, `l t r b` lo que ocupa a cada lado, y `dib` dibuja con el ancla en 0, 0.
let ctx = LIENZO;
const BRASAS = new Map(), BRASAS_MAX = 260;
function hoja(clave, k, fx, fy, l, t, r, b, dib) {
  const id = clave + '|' + k.toFixed(2) + '|' + fx + '|' + fy; let c = BRASAS.get(id);
  if (c) { BRASAS.delete(id); BRASAS.set(id, c); return c; }   // (la ultima usada, al final: se van las viejas)
  c = document.createElement('canvas'); c.width = Math.ceil((l + r) * k) + 1; c.height = Math.ceil((t + b) * k) + 1;
  const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, l * k + fx, t * k + fy);
  const o = ctx; ctx = g; try { dib(); } finally { ctx = o; }
  BRASAS.set(id, c); if (BRASAS.size > BRASAS_MAX) BRASAS.delete(BRASAS.keys().next().value);
  return c;
}
const escala = () => { if (typeof document === 'undefined' || !ctx.getTransform) return 0; try { return ctx.getTransform().a || 0; } catch { return 0; } };
function brasa(clave, x, y, l, t, r, b, dib) {
  const k = escala(); if (!(k > 0)) { ctx.save(); ctx.translate(x, y); dib(); ctx.restore(); return; }
  // (al pixel, y lo que sobra —en cuartos— adentro del dibujo: lo quieto queda donde estaba y lo que corre no salta)
  const ax = (x - l) * k, ay = (y - t) * k; let ix = Math.floor(ax + 0.001), iy = Math.floor(ay + 0.001), fx = Math.round((ax - ix) * 4) / 4, fy = Math.round((ay - iy) * 4) / 4;
  if (fx >= 1) { ix++; fx = 0; } if (fy >= 1) { iy++; fy = 0; }
  const c = hoja(clave, k, fx, fy, l, t, r, b, dib); ctx.drawImage(c, ix / k, iy / k, c.width / k, c.height / k);
}
/** Solo el resplandor de algo que GIRA alrededor del ancla: va debajo del trazo nitido (es difuso, no se nota el giro). */
function brasaGira(clave, x, y, a, l, t, r, b, dib) {
  const k = escala(); if (!(k > 0)) return;
  const c = hoja(clave, k, 0, 0, l, t, r, b, dib), liso = ctx.imageSmoothingEnabled; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.imageSmoothingEnabled = true;
  ctx.drawImage(c, -l, -t, c.width / k, c.height / k); ctx.restore(); ctx.imageSmoothingEnabled = liso;
}
const late = (hz = 2) => Math.floor(performance.now() / (500 / hz)) % 2 === 0;
const parpa = hz => (late(hz) ? VF.roja : VF.rojo2);
const lim = v => Math.max(0, Math.min(1, v));
const fila = () => K.y;

// ---- EL PANEL -------------------------------------------------------------------------------------------------------------
const JUNTAS = [31.2, 89.4, 205.4, 234.3], TORNILLOS = [1.9, 31.4, 90, 205.5, 234.5, 292.4, 318.1];
function panelNegro(g) {
  const h = H - fila() + 1; let n = 11; const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#1b1f21'); l.addColorStop(0.2, '#131617'); l.addColorStop(1, '#0b0d0e'); g.fillStyle = l; g.fillRect(0, 0, W, h);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.12)'; g.fillRect(r() * W, r() * h, 0.4, 0.4); }
  // el canto de arriba: lo que lo despega del cielo de noche
  g.fillStyle = '#7f8a8d'; g.fillRect(0, 0, W, 0.4); g.fillStyle = '#3b4346'; g.fillRect(0, 0.4, W, 0.6); g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(0, 1, W, 0.3);
  for (const x of JUNTAS) { g.fillStyle = '#000'; g.fillRect(x, 1, 0.35, h); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 0.35, 1, 0.2, h); }
  for (const x of TORNILLOS) {
    const y = h - 2; g.fillStyle = '#23292b'; g.beginPath(); g.arc(x, y, 0.8, 0, TAU); g.fill(); g.strokeStyle = '#3c4548'; g.lineWidth = 0.2; g.stroke();
    g.strokeStyle = '#07090a'; g.lineWidth = 0.3; g.beginPath(); g.moveTo(x - 0.5, y - 0.3); g.lineTo(x + 0.5, y + 0.3); g.stroke();
  }
}
// LOS ADORNOS: apagados siempre y sin nombre, para que nadie los busque en el teclado
const DECO = {
  boton(g, x, y, w = 2.6, h = 2.1) { g.fillStyle = '#050607'; g.fillRect(x, y, w, h); const l = g.createLinearGradient(0, y, 0, y + h); l.addColorStop(0, '#586367'); l.addColorStop(1, '#323a3d'); g.fillStyle = l; g.fillRect(x + 0.25, y + 0.2, w - 0.5, h - 0.5); g.fillStyle = 'rgba(200,210,208,0.4)'; g.fillRect(x + 0.7, y + h * 0.45, w - 1.4, 0.25); },
  fila(g, cx, y, n) { for (let i = 0; i < n; i++) DECO.boton(g, cx - n * 1.5 + i * 3 + 0.2, y); },
  perilla(g, x, y, r = 1.7) { g.fillStyle = '#050607'; g.beginPath(); g.arc(x, y + 0.15, r + 0.35, 0, TAU); g.fill(); const l = g.createLinearGradient(x - r, y - r, x + r, y + r); l.addColorStop(0, '#515b5e'); l.addColorStop(1, '#1d2224'); g.fillStyle = l; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(215,222,220,0.5)'; g.lineWidth = 0.35; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r * 0.6, y - r * 0.7); g.stroke(); },
  llave(g, x, y, abajo) { g.fillStyle = '#050607'; g.beginPath(); g.arc(x, y, 1.15, 0, TAU); g.fill(); g.strokeStyle = '#475053'; g.lineWidth = 0.25; g.stroke(); g.strokeStyle = '#8b9698'; g.lineWidth = 0.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + (abajo ? 1.5 : -1.5)); g.stroke(); g.lineCap = 'butt'; },
  guarda(g, x, y) { g.fillStyle = '#050607'; g.fillRect(x, y, 3.6, 4.6); g.fillStyle = '#6b2119'; g.fillRect(x + 0.35, y + 0.3, 2.9, 3.9); g.fillStyle = '#8a3427'; g.fillRect(x + 0.35, y + 0.3, 2.9, 0.6); g.fillStyle = '#3a100c'; g.fillRect(x + 1.2, y + 1.5, 1.2, 2); },
  manija(g, x, y, w, h) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#86702a'; g.fillRect(x, y, w, h); g.fillStyle = '#101213'; for (let q = x - h; q < x + w; q += 2.6) { g.beginPath(); g.moveTo(q, y + h); g.lineTo(q + h, y); g.lineTo(q + h + 1.3, y); g.lineTo(q + 1.3, y + h); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(x, y, w, 0.4); g.restore(); g.strokeStyle = '#050607'; g.lineWidth = 0.4; g.strokeRect(x, y, w, h); },
};
function adornos(g) {   // (y = 0 es el canto del panel: un pixel arriba de la fila)
  const A = 1.7, A2 = 4.2, B = 24.5, B2 = 22;   // las dos filas de arriba y las dos de abajo
  DECO.perilla(g, 35, 3.9, 1.6); DECO.llave(g, 34, 25); DECO.llave(g, 37, 25.4, true);
  DECO.fila(g, 57.2, A, 3); DECO.fila(g, 59, A2, 1);
  DECO.fila(g, 60.5, B, 5); DECO.fila(g, 60.5, B2, 3);
  DECO.fila(g, 86.1, B, 2); DECO.fila(g, 87.6, B2, 1);
  DECO.guarda(g, 206.4, A); DECO.boton(g, 210.6, A); DECO.perilla(g, 208.4, 25, 1.6);
  DECO.fila(g, 234.5, A, 5); DECO.fila(g, 234.5, A2, 3); DECO.manija(g, 228.6, 24, 11.8, 2.7);
  DECO.fila(g, 268.6, A, 2); DECO.boton(g, 264.4, A2 + 0.2); DECO.perilla(g, 261.4, 25, 1.5); DECO.perilla(g, 265.8, 25, 1.5); DECO.boton(g, 262.3, 21.2);
  DECO.fila(g, 124.6, 28.1, 4); DECO.fila(g, 171, 28.1, 4);
  DECO.llave(g, 287.4, 3.6); DECO.llave(g, 290.8, 3.6, true); DECO.fila(g, 289.3, B, 3); DECO.fila(g, 291, B2, 1);
}
/** El panel con sus adornos. De noche los adornos van en ambar ENTEROS (antes quedaban a medio teñir). */
export function drawPanelSu(k) {
  K = k;
  const n = esNoche(cfg.sky), h = H - fila() + 1;
  const c = K.horno('su:panel' + (n ? ':n' : ''), W, h, g => {
    panelNegro(g); adornos(g);
    if (n) { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#c89a62'; g.fillRect(0, 1.3, W, h); g.globalCompositeOperation = 'source-over'; }
  });
  if (c) ctx.drawImage(c, 0, fila() - 1, W, h);
  tinteMetal(0, fila() - 1, W, h); filoMetal(fila() - 1, n ? 1.1 : 0.8);   // (UNA SOLA IMAGEN: el color del cielo)
}

// ---- LOS CUATRO RELOJES ---------------------------------------------------------------------------------------------------
const CHICO = 0.95, R = 11.3, CA0 = Math.PI * 0.77, CAW = Math.PI * 1.46, cAng = v => CA0 + CAW * lim(v);
const LUG = 13;   // el centro
const chico = (x, y, f) => { ctx.save(); ctx.translate(x + LUG, y + LUG); ctx.scale(CHICO, CHICO); ctx.translate(-LUG, -LUG); f(); ctx.restore(); };
const chicoG = (g, f, m = 1) => { g.translate(LUG + m, LUG + m); g.scale(CHICO, CHICO); g.translate(-LUG, -LUG); f(); };   // (`m` = el margen de la pieza horneada: el bisel pasa un pelo de los 26, y su sombra, mas)
const SOM = 3, CARA_SU = ['#030404', '#090c0d', '#171d20'];   // el margen de lo que lleva sombra; y la cara, casi negra (la de chapa es mas clara)
/** La sombra de un boton o de una ventana sobre el panel (render/caja_reloj.js). */
function sombraSu(x, y, w, h, r) { const c = K.horno('su:sombra:' + w.toFixed(2) + 'x' + h, w + 2 * SOM, h + 2 * SOM, (g, k) => dibSombra(g, k, SOM, w, h, r)); if (c) ctx.drawImage(c, x - SOM, y - SOM, w + 2 * SOM, h + 2 * SOM); }
/** El bisel, el fondo y los numeros de la escala, pintados en el (22/12, el autor: "sin borde, metelo detras"): la aguja y la luz de la alarma les pasan por delante. */
function caraReloj(g, k, met, nums) {
  chicoG(g, () => {
    const cx = LUG, cy = LUG, l = g.createLinearGradient(0, 0, met ? 26 : 0, 26);
    if (met) { l.addColorStop(0, met.g); l.addColorStop(0.22, met.h); l.addColorStop(0.5, met.g); l.addColorStop(0.78, met.s); l.addColorStop(1, met.g); } else { l.addColorStop(0, '#6a7477'); l.addColorStop(0.5, '#363e41'); l.addColorStop(1, '#22282a'); }
    // (22/12: el aro apoya en el panel —su sombra—, cae hacia adentro y la cara queda hundida: render/caja_reloj.js)
    const disco = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); };
    dibSombra(g, k, -0.3, 26.6, 26.6, 13.3); disco(13.3, '#040505'); disco(13, l); disco(12.6, luz(g, 26, tonosBoca(met).canto)); disco(11.8, luz(g, 26, CARA_SU));
    const q = g.createRadialGradient(cx, cy, 5, cx, cy, 11.9); q.addColorStop(0, 'rgba(150,215,200,0.02)'); q.addColorStop(1, 'rgba(150,215,200,0.13)'); g.fillStyle = q; g.beginPath(); g.arc(cx, cy, 11.9, 0, TAU); g.fill();
    dibHundido(g, k, 26, c => { c.moveTo(cx + 11.8, cy); c.arc(cx, cy, 11.8, 0, TAU); });
    g.font = fN(3.4); g.textAlign = 'center'; g.fillStyle = BLANCO;
    if (nums) [0.25, 0.5, 0.75].forEach((v, i) => { const a = cAng(v); g.fillText(nums[i], cx + Math.cos(a) * (R - 4.5), cy + Math.sin(a) * (R - 4.5) + 1.2); });
  }, SOM);
}
/** Lo que va ENCIMA de la aguja: las rayas y el vidrio. */
function frenteReloj(g) {
  chicoG(g, () => {
    const cx = LUG, cy = LUG;
    for (let i = 0; i <= 20; i++) {
      const a = cAng(i / 20), L = i % 5 ? 1.4 : 2.4; g.strokeStyle = i % 5 ? 'rgba(236,242,240,0.65)' : BLANCO; g.lineWidth = i % 5 ? 0.33 : 0.55;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - L), cy + Math.sin(a) * (R - L)); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke();
    }
    dibVidrio(g, 26, 'redondo', 11.8);
  });
}
const arcoR = (r, a, b, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(LUG, LUG, r, cAng(a), cAng(b)); ctx.stroke(); };
function anillo(col, w = 1.4, r = 12.4) { brasa('anillo' + col + w + r, LUG, LUG, 15, 15, 15, 15, () => { ctx.strokeStyle = col; glow(col, 1); ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }); }
const RAJAS = [[[7, 3], [10, 8], [9, 12], [13, 16], [12, 23]], [[10, 8], [15, 7], [22, 9]], [[9, 12], [4, 14]], [[13, 16], [19, 18], [21, 21]], [[10, 8], [6, 9], [2.4, 8]]];
function rajas() {   // el vidrio roto, adentro de lo que este recortado
  for (const [c, w, d] of [['rgba(0,0,0,0.75)', 0.5, 0.25], ['#8fa3ac', 0.28, 0]]) { ctx.strokeStyle = c; ctx.lineWidth = w; for (const r of RAJAS) { ctx.beginPath(); r.forEach(([a, b], i) => (i ? ctx.lineTo(a, b + d) : ctx.moveTo(a, b + d))); ctx.stroke(); } }
}
function noFunciona(cx, cy, w) {
  ctx.font = 'bold 3.6px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#e0503a';
  ctx.fillText(T('fallaNo'), cx, cy - 0.6, w); ctx.fillText(T('fallaFunciona'), cx, cy + 3.6, w); ctx.textAlign = 'left';
}
/** o = { v, nums, sect [[a, b, col]], marcas [[v, col]], cortes [v], arco [v, col], centro fn, txt, uni, alarma, aro, colTxt, colAguja,
 *        tiembla, met, roto, falla 0..3, sinAguja } */
function relojSu(x, y, o) {
  const muerto = o.falla >= 3, al = o.alarma && !muerto;
  const cara = K.horno('su:cara:' + (o.met ? o.met.h : '') + ':' + (muerto ? '' : o.nums.join()), 26 + 2 * SOM, 26 + 2 * SOM, (g, k) => caraReloj(g, k, o.met, muerto ? null : o.nums)); if (cara) ctx.drawImage(cara, x - SOM, y - SOM, 26 + 2 * SOM, 26 + 2 * SOM);
  ctx.save(); if (o.met) ctx.globalAlpha *= TINTE_BAÑO; tinteMetal(x, y, 26, 26, () => { ctx.arc(x + 13, y + 13, 12.3, 0, TAU); ctx.moveTo(x + 13 + 11.3, y + 13); ctx.arc(x + 13, y + 13, 11.3, 0, TAU); }); ctx.restore();
  chico(x, y, () => {
    const cx = LUG, cy = LUG;
    // EL VALOR, PINTADO EN EL FONDO (22/12, el autor: "sin el fondo negro… los numeros directo atras", "2/3", "sin borde, metelo
    // detras"): antes iba en una ventanita negra, encima. Ahora la luz de la alarma, la aguja y el vidrio le pasan por delante.
    // En alarma va CLARO, como el 25 y el 75 ("Pasalo, en claro"): en rojo se perdia sobre el fondo rojo, y del aviso ya se encargan el aro y la aguja
    if (!muerto) {
      const col = al ? BLANCO : o.colTxt || BLANCO; ctx.textAlign = 'left';
      ctx.font = fN(2); const wu = o.uni ? ctx.measureText(o.uni).width + 0.4 : 0; ctx.font = fN(3.27); const wt = ctx.measureText(o.txt).width, x0 = cx - (wt + wu) / 2;
      ctx.fillStyle = col; ctx.fillText(o.txt, x0, cy + 9.2); if (o.uni) { ctx.font = fN(2); ctx.fillStyle = al ? col : '#9fb0ab'; ctx.fillText(o.uni, x0 + wt + 0.4, cy + 9.13); }
    }
    if (al) { const g = ctx.createRadialGradient(cx, cy, 5, cx, cy, 11.9); g.addColorStop(0, 'rgba(255,60,34,0.02)'); g.addColorStop(1, 'rgba(255,60,34,0.42)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 11.9, 0, TAU); ctx.fill(); }
    ctx.lineCap = 'butt';
    if (!muerto) {
      for (const [a, b, col] of o.sect || []) if (b > a) arcoR(R - 0.3, a, b, col, 1.1);
      for (const v of o.cortes || []) arcoR(R - 0.3, v - 0.008, v + 0.008, '#07090a', 1.4);
      if (o.arco) { arcoR(4.2, 0, 1, '#1b2422', 0.9); if (o.arco[0] > 0) arcoR(4.2, 0, o.arco[0], o.arco[1], 0.9); }
    }
    if (o.centro) o.centro(cx, cy);
  });
  const frente = K.horno('su:frente', 28, 28, frenteReloj);
  const aguja = () => chico(x, y, () => {
    const cx = LUG, cy = LUG, a = cAng(o.v) + (o.tiembla || 0), ca = al ? VF.roja : o.colAguja || '#ffffff';
    // su sombra en la cara
    ctx.save(); ctx.globalAlpha *= SOMBRA_AGUJA.A; ctx.translate(cx + SOMBRA_AGUJA.X, cy + SOMBRA_AGUJA.Y); ctx.strokeStyle = ctx.fillStyle = '#000'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-Math.cos(a) * 2.2, -Math.sin(a) * 2.2); ctx.lineTo(Math.cos(a) * (R - 0.8), Math.sin(a) * (R - 0.8)); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, TAU); ctx.fill(); ctx.restore();
    brasaGira('aguja' + ca, cx, cy, a, 5, 3, R + 2, 3, () => { glow(ca, 1); ctx.strokeStyle = ca; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-2.2, 0); ctx.lineTo(R - 0.8, 0); ctx.stroke(); });
    ctx.save(); ctx.strokeStyle = ca; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(cx - Math.cos(a) * 2.2, cy - Math.sin(a) * 2.2); ctx.lineTo(cx + Math.cos(a) * (R - 0.8), cy + Math.sin(a) * (R - 0.8)); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#20282a'; ctx.beginPath(); ctx.arc(cx, cy, 1.4, 0, TAU); ctx.fill(); ctx.strokeStyle = ca; ctx.lineWidth = 0.35; ctx.stroke();
  });
  if (!muerto) aguja();
  if (frente && !muerto) ctx.drawImage(frente, x - 1, y - 1, 28, 28);
  chico(x, y, () => {
    const cx = LUG, cy = LUG;
    if (!muerto) for (const [v, col] of o.marcas || []) { const a = cAng(v); ctx.strokeStyle = col; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (R - 2.8), cy + Math.sin(a) * (R - 2.8)); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.stroke(); }
    if (o.roto || o.falla >= 2) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 11.9, 0, TAU); ctx.clip(); rajas(); ctx.restore(); }
    if (muerto) { ctx.fillStyle = 'rgba(7,9,10,0.6)'; ctx.beginPath(); ctx.arc(cx, cy, 11.9, 0, TAU); ctx.fill(); noFunciona(cx, cy, 20); anillo('#8a2a1e'); }
    else if (al) anillo(parpa(3));
    else if (o.falla) anillo(late(2) ? '#d08a2e' : '#7a5120');
    else if (o.aro) anillo(o.aro);
    // DE NOCHE, el reloj en ambar (el tinte de render/noche.js): aca adentro, asi la gota de la Chancha y las luces quedan con su color
    const n = nocheDe(cfg.sky); if (n) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = n.tablero; ctx.beginPath(); ctx.arc(cx, cy, 13.6, 0, TAU); ctx.fill(); ctx.restore(); }
  });
}

// ---- LA PANTALLA ----------------------------------------------------------------------------------------------------------
const caja = (g, x, y, w, h, d, redondo) => { g.beginPath(); if (redondo) g.arc(x + w / 2, y + h / 2, w / 2 - d, 0, TAU); else g.roundRect(x + d, y + d, w - 2 * d, h - 2 * d, 3.2 - d * 0.5); };
function tuboFondo(g, w, h, redondo) {
  caja(g, 0, 0, w, h, 0, redondo); const m = g.createLinearGradient(0, 0, 0, h); m.addColorStop(0, '#14181a'); m.addColorStop(1, '#3d4547'); g.fillStyle = m; g.fill();
  g.strokeStyle = 'rgba(230,236,233,0.5)'; g.lineWidth = 0.3; caja(g, 0, 0, w, h, 0.15, redondo); g.stroke();
  caja(g, 0, 0, w, h, 1.3, redondo); g.fillStyle = VF.fondo; g.fill(); g.clip();
  const l = g.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, Math.max(w, h) * 0.65); l.addColorStop(0, 'rgba(40,120,55,0.34)'); l.addColorStop(1, 'rgba(0,10,4,0.2)'); g.fillStyle = l; g.fillRect(0, 0, w, h);
}
function tuboVidrio(g, w, h, redondo) {
  caja(g, 0, 0, w, h, 1.3, redondo); g.clip(); g.fillStyle = 'rgba(0,0,0,0.16)'; for (let j = 0; j < h; j += 2 / 3) g.fillRect(0, j, w, 1 / 3);
  const v = g.createLinearGradient(0, 0, 0, h * 0.42); v.addColorStop(0, 'rgba(225,255,235,0.17)'); v.addColorStop(1, 'rgba(225,255,235,0.02)'); g.fillStyle = v; g.beginPath(); g.ellipse(w * 0.42, 1, w * 0.62, h * 0.34, 0, 0, TAU); g.fill();
}
/** EL TUBO: marco oscuro, vidrio abombado, fosforo verde. `dib` dibuja adentro. */
function tubo(x, y, w, h, dib, redondo) {
  const kk = w + 'x' + h, a = K.horno('su:tubo:' + kk, w + 2 * SOM, h + 2 * SOM, (g, k) => {
    dibSombra(g, k, SOM, w, h, redondo ? w / 2 : 3.2); g.translate(SOM, SOM); tuboFondo(g, w, h, redondo);
    dibHundido(g, k, w, c => { if (redondo) { c.moveTo(w - 1.3, h / 2); c.arc(w / 2, h / 2, w / 2 - 1.3, 0, TAU); } else c.roundRect(1.3, 1.3, w - 2.6, h - 2.6, 2.55); });
  }), b = K.horno('su:vidrio:' + kk, w, h, g => tuboVidrio(g, w, h, redondo));
  if (a) ctx.drawImage(a, x - SOM, y - SOM, w + 2 * SOM, h + 2 * SOM);
  ctx.save(); caja(ctx, x, y, w, h, 1.3, redondo); ctx.clip(); dib(); sinGlow(); ctx.restore();
  if (b) ctx.drawImage(b, x, y, w, h);
}
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g' };
/** Digitos de siete segmentos, alineados a la derecha en x. */
function seg7(txt, x, y, h, col, n = txt.length) {
  const w = h * 0.52, p = h * 0.27, t = h * 0.15, q = t * 0.42; txt = txt.padStart(n);
  const S = { a: [0, 0, w, 0], b: [w, 0, w, h / 2], c: [w, h / 2, w, h], d: [0, h, w, h], e: [0, h / 2, 0, h], f: [0, 0, 0, h / 2], g: [0, h / 2, w, h / 2] };
  const m = 1.6, trazo = c => { ctx.beginPath(); for (const s in S) if (c.includes(s)) { const [a, b, d, e] = S[s], v = a === d; ctx.moveTo(a + (v ? 0 : q), b + (v ? q : 0)); ctx.lineTo(d - (v ? 0 : q), e - (v ? q : 0)); } ctx.stroke(); };
  for (let i = 0; i < n; i++) brasa('seg' + h.toFixed(2) + txt[i] + col, x - (n - i) * (w + p) + p, y, m, m, w + m, h + m, () => {
    ctx.lineWidth = t; ctx.lineCap = 'butt'; ctx.strokeStyle = 'rgba(70,140,80,0.13)'; trazo('abcdefg');
    if (SEG[txt[i]]) { ctx.strokeStyle = col; glow(col, 0.9); trazo(SEG[txt[i]]); } });
  sinGlow(); return n * (w + p) - p;
}
const txtF = (s, x, y, t, col = VF.cl, al = 'left', ancho) => { const w = s.length * t * 0.75 + 2, m = al === 'center' ? w / 2 : 1.5;   // (la letra es de ancho fijo, menos de 0,75 de su alto)
  brasa('txt' + s + t + col + al + ancho, x, y, al === 'right' ? w : m, t + 1, al === 'left' ? w : m, t * 0.4 + 1, () => { ctx.font = fT(t); ctx.textAlign = al; ctx.fillStyle = col; glow(col, 0.6); ctx.fillText(s, 0, 0, ancho); }); };
const linF = (pts, col, g = 0.7) => { const [x, y] = pts[0], q = pts.map(([a, b]) => [a - x, b - y]), X = q.map(p => p[0]), Y = q.map(p => p[1]), m = 1.8;
  brasa('lin' + col + g + q.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(), x, y, m - Math.min(...X), m - Math.min(...Y), m + Math.max(...X), m + Math.max(...Y), () => { ctx.strokeStyle = col; ctx.lineWidth = g; glow(col, 0.6); ctx.beginPath(); q.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke(); }); };
/** Barra de casilleros. `marcas` = [[v, col]]; `zona` = [a, b, col] pinta los casilleros apagados de ese tramo. */
function casi(x, y, w, h, n, v, col, marcas = [], zona = null) {
  const p = w / n, lleno = Math.max(0, Math.min(n, Math.ceil(v * n - 0.15)));
  ctx.fillStyle = VF.off; ctx.beginPath(); for (let i = lleno; i < n; i++) ctx.rect(x + i * p, y, p - 0.55, h); ctx.fill();
  if (zona) { ctx.fillStyle = zona[2]; ctx.globalAlpha = 0.4; ctx.fillRect(x + zona[0] * w, y, (zona[1] - zona[0]) * w, h); ctx.globalAlpha = 1; }
  if (lleno) brasa('casi' + col + lleno + '/' + n + ':' + w + 'x' + h, x, y, 1.5, 1.5, w + 1.5, h + 1.5, () => { ctx.fillStyle = col; glow(col, 0.5); ctx.beginPath(); for (let i = 0; i < lleno; i++) ctx.rect(i * p, 0, p - 0.55, h); ctx.fill(); });
  for (const [m, c] of marcas) { ctx.fillStyle = c; ctx.fillRect(x + m * w - 0.35, y - 1.1, 0.7, h + 2.2); }
}
function tercio(a, y, b, c) { brasa('tercio' + c + b, a, y, 2, 2, b + 2, C + 2, () => { ctx.strokeStyle = c; glow(c, 1); ctx.lineWidth = 1.1; ctx.beginPath(); ctx.roundRect(0.9, 1.9, b - 1.8, C - 3.8, 1.8); ctx.stroke(); }); }
function velocidad(x, y, o) {
  const L = SU_TERCIO, c = run.boost ? VF.luz : VF.cl, M = o.marcas, azul = M.length > 1;
  seg7(o.txt, x + L - 4, y + 4.2, 9.4, c, 4); txtF(o.uni, x + L - 4, y + 18.6, 4, VF.md, 'right'); if (run.boost) txtF(T('su_poscomb'), x + 4, y + 18.6, 3.8, c);
  // la barra: los dos topes del avion (sin turbo y con turbo) y, entre los dos, lo que solo da el turbo
  casi(x + 4, y + 20.4, L - 8, 1.8, 10, o.val, c, [[M[0][0], VF.luz]].concat(azul ? [[M[1][0], VF.amb]] : []), azul ? [M[0][0], M[1][0], VF.amb] : null);
  ctx.save(); if (o.abApaga) ctx.globalAlpha = 0.3; casi(x + 4, y + 23, L - 8, 0.7, 10, o.ab, run.abVacio && late(3) ? VF.off : VF.amb); ctx.restore();   // la carga del turbo
  if (o.roto) { ctx.save(); ctx.translate(x + 4, y); rajas(); ctx.restore(); }
}
function rumbo(x, y, w, b) {
  const G = 26, yb = y + 9.4, xc = x + w / 2, dif = a => Math.atan2(Math.sin(a - b.rumbo), Math.cos(a - b.rumbo)), LETRA = ['N', 'E', 'S', T('brujula_oeste')];
  for (let i = 0; i < 24; i++) { const q = xc + dif(i * Math.PI / 12) * G; if (q < x + 2 || q > x + w - 2) continue; const L = i % 6 === 0; ctx.fillStyle = L ? VF.cl : VF.md; ctx.fillRect(q - 0.3, yb, 0.6, L ? 2.6 : 1.5); if (L) txtF(LETRA[i / 6], q, yb - 1.2, 4.4, i ? VF.cl : VF.luz, 'center'); }
  linF([[x + 2, yb], [x + w - 2, yb]], VF.md, 0.5); linF([[xc - 1.6, yb + 2.6], [xc, yb + 0.4], [xc + 1.6, yb + 2.6]], VF.luz, 0.8);
  if (b.obj == null) return;
  const c = b.rojo ? VF.roja : VF.amb, q = Math.max(x + 4, Math.min(x + w - 4, xc + dif(b.obj) * G)), yt = y + 4.4;
  brasa('flecha' + c + DAL.on, q, yt, 4.5, 5.5, 4.5, 2.5, () => { ctx.fillStyle = c; glow(c, 1); if (DAL.on && b.rojo) { rombo(ctx, 0, 0.4, Math.PI / 2, 4.4, 1.9); return; } ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-2.2, -3); ctx.lineTo(2.2, -3); ctx.fill(); });
}
/** (25/12) LOS KM, en su ventanita sobre el canto de la pantalla (render/ventana_km.js): abajo se encimaban con el horizonte. */
function kmSu(cx, y, b) {
  if (!b || b.obj == null || b.dist == null) return;
  const q = cajaKm(cx, y); K.kmCaja(q);
  ventanaKm(cx, y, { tono: 'negro', horno: K.horno, tinte: tinteMetal, noche: esNoche(cfg.sky) ? '#c89a62' : null, numero: (x0, x1, base) => {
    const c = b.rojo ? VF.roja : VF.amb, t = K.kmTxt(b.dist); ctx.font = fT(3.4); const wu = ctx.measureText('km').width; ctx.font = fT(4.8); const wt = ctx.measureText(t).width, i = (x0 + x1 - wt - wu - 0.8) / 2;
    txtF(t, i, base, 4.8, c); txtF('km', i + wt + 0.8, base, 3.4, c); } });
}
function horizonte(cx, cy, w, h) {
  const a = -attitude(), po = Math.max(-1, Math.min(1, plane.pitch)) * 6; ctx.save(); ctx.beginPath(); ctx.rect(cx - w / 2, cy - h / 2, w, h); ctx.clip(); ctx.translate(cx, cy); ctx.rotate(a); ctx.translate(0, po);
  const raya = () => { ctx.strokeStyle = VF.cl; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-w * 0.55, 0); ctx.lineTo(-5.5, 0); ctx.moveTo(5.5, 0); ctx.lineTo(w * 0.55, 0); ctx.stroke(); };
  ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(cx - w / 2, cy - h / 2, w, h); ctx.clip(); brasaGira('raya' + w, cx - Math.sin(a) * po, cy + Math.cos(a) * po, a, w * 0.55 + 2, 2.5, w * 0.55 + 2, 2.5, () => { glow(VF.cl, 0.6); raya(); });
  ctx.translate(cx, cy); ctx.rotate(a); ctx.translate(0, po); raya();
  ctx.strokeStyle = VF.md; ctx.lineWidth = 0.6; sinGlow(); ctx.beginPath(); for (const q of [-5, 5]) { ctx.moveTo(-6, q); ctx.lineTo(-3, q); ctx.moveTo(3, q); ctx.lineTo(6, q); } ctx.stroke(); ctx.restore();
  linF([[cx - 6, cy], [cx - 2.4, cy], [cx - 1.2, cy + 1.6], [cx, cy], [cx + 1.2, cy + 1.6], [cx + 2.4, cy], [cx + 6, cy]], VF.luz, 0.9);
}
const COL_ALT = {   // (con el modo daltonico, `radar` va en azul: ver altura)
  mal: () => (late(4) ? VF.roja : '#d8341c'), radar: () => (late(4) ? VF.luz : VF.md), suelta: () => VF.luz, bajo: () => VF.amb, '': () => VF.cl };
/** La columna de la altura con su resplandor: de una columna entera horneada, la punta de arriba y lo que haga falta del pie. */
function columna(bx, by, bh, val, c) {
  const k = escala(), m = 1.5, hv = bh * val; if (!(hv > 0)) return;
  if (!(k > 0) || hv < 3) { ctx.fillStyle = c; if (k > 0) glow(c, 0.6); ctx.fillRect(bx, by - hv, 2.8, hv); sinGlow(); return; }
  const im = hoja('col' + c, k, 0, 0, m, m, 2.8 + m, bh + m, () => { ctx.fillStyle = c; glow(c, 0.6); ctx.fillRect(0, 0, 2.8, bh); }), w = im.width, x = Math.round((bx - m) * k) / k;
  const pie = Math.round((by + m) * k), alto = Math.round((hv + 2 * m) * k), punta = Math.round((m + 1.5) * k), H1 = Math.round((bh + 2 * m) * k), top = pie - alto;
  ctx.drawImage(im, 0, 0, w, punta, x, top / k, w / k, punta / k); ctx.drawImage(im, 0, H1 - (alto - punta), w, alto - punta, x, (top + punta) / k, w / k, (alto - punta) / k);
}
function altura(x, y, o, d) {
  const L = SU_TERCIO, falla = d.falla.alt | 0, dalR = DAL.on && o.est === 'radar', c = dalR ? (late(4) ? DAL_COL.radarClaro : DAL_COL.radar) : COL_ALT[o.est]();
  if (falla >= 3) { ctx.save(); ctx.translate(x + 4, y); rajas(); ctx.restore(); noFunciona(x + L / 2, y + 12.4, L - 6); return; }
  seg7(o.txt, x + L - 4, y + 4.2, 9.4, c, 3); txtF('m', x + L - 4, y + 18.6, 4, VF.md, 'right');
  // LA REGLA: la altura llena la columna; a su derecha, lo que hay en cada altura
  const bx = x + 4, by = y + 23.4, bh = 20, Y = v => by - bh * lim(v), tramo = (xx, w, a, b, col) => { if (b <= a) return; ctx.fillStyle = col; ctx.fillRect(xx, Y(b), w, Y(a) - Y(b)); };
  const val = lim(o.val + (o.tiembla || 0) * 0.3);
  ctx.fillStyle = VF.off; ctx.fillRect(bx, by - bh, 2.8, bh); columna(bx, by, bh, val, c);
  for (const [a, b, col] of o.zonas || []) tramo(bx + 3.2, 0.9, a, b, col === K.rojo ? VF.roja : col === K.suelta ? (late(3) ? VF.luz : VF.cl) : VF.amb);   // agua, rasante y la altura de soltar
  if (DAL.on) {   // EL MODO DALTONICO: dientes en el tramo de peligro, y el signo del aviso
    for (const [a, b, col] of o.zonas || []) if (col === K.rojo) { const n = Math.max(2, Math.round((Y(a) - Y(b)) / 0.9)), p = (Y(a) - Y(b)) / n; ctx.fillStyle = DAL_COL.peligro; for (let i = 0; i < n; i++) { const q = Y(b) + i * p; ctx.beginPath(); ctx.moveTo(bx + 3, q); ctx.lineTo(bx + 5.6, q + p / 2); ctx.lineTo(bx + 3, q + p); ctx.fill(); } }
    const s = o.est === 'mal' ? 'mal' : o.aviso || (o.est === 'radar' || o.est === 'suelta' ? o.est : '');
    if (s) { ctx.save(); ctx.translate(x + (d.fija ? 20.6 : 16), y + 17); ctx.scale(1.25, 1.25); signo(ctx, s, s === 'radar' ? DAL_COL.radarClaro : s === 'mal' ? '#ffffff' : VF.amb); ctx.restore(); }
  }
  if (o.radar) {   // la zona de radar: del techo para arriba, se levanta con el escaneo
    const h = o.radar.desde + (1 - o.radar.desde) * lim(o.radar.crece); ctx.globalAlpha = o.radar.on ? (late(4) ? 0.95 : 0.55) : 0.45; tramo(bx + 3.2, 0.9, o.radar.desde, h, DAL.on ? DAL_COL.radar : VF.cl); ctx.globalAlpha = 1;
    linF([[bx - 0.6, Y(o.radar.desde)], [bx + 6.4, Y(o.radar.desde)]], VF.luz, 0.8); txtF('RADAR', x + L - 4, y + 23.4, 3.8, o.radar.on ? c : VF.md, 'right');
  }
  // las marcas sueltas: el limite del RASANTE, el salto al buque, las nubes (una nubecita) y los bordes de la zona de gasto
  for (const [v, col, que] of o.marcasSu) {
    if (que === 'nube') { const q = Y(v); ctx.fillStyle = '#dfe9ee'; ctx.beginPath(); ctx.arc(bx + 5.4, q, 0.8, 0, TAU); ctx.arc(bx + 6.5, q - 0.4, 1, 0, TAU); ctx.arc(bx + 7.6, q, 0.8, 0, TAU); ctx.fill(); }
    else { ctx.fillStyle = col; ctx.fillRect(bx + 3, Y(v) - 0.3, 3.4, 0.6); }
  }
  if (o.franjas) for (const [a, b, col, aqui] of o.franjas) { ctx.globalAlpha = aqui ? 1 : 0.3; tramo(bx - 1.5, 0.9, a, b, col); ctx.globalAlpha = 1; }   // las zonas de gasto, del lado de afuera
  if (o.rafaga) {   // las rafagas: rayitas que trepan mas juntas cuando sopla
    const Rf = o.rafaga, act = lim(Rf.act || 0), corre = act > 0.05 ? (run.t * (1 + 3 * act)) % 1 : 0; ctx.strokeStyle = '#cfe6f2'; ctx.lineWidth = 0.35;
    for (let i = 0; i < 7; i++) { const f = Rf.desde + (1 - Rf.desde) * ((i + corre) / 7); if (f > 1) continue; ctx.globalAlpha = lim((f - Rf.desde) / Math.max(0.001, Rf.lleno - Rf.desde)) * (0.45 + 0.5 * act); const q = Y(f); ctx.beginPath(); ctx.moveTo(bx + 0.2, q); ctx.lineTo(bx + 2.6, q - 0.9); ctx.stroke(); } ctx.globalAlpha = 1;
  }
  if (d.fija) { const q = x + 14.5, z = y + 15.2; ctx.strokeStyle = VF.amb; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(q + 1.5, z + 1.5, 1.1, Math.PI, 0); ctx.stroke(); ctx.fillStyle = VF.amb; ctx.fillRect(q, z + 1.6, 3, 2.3); }   // la altura trabada
  if (d.baja && Math.sin(run.t * 9) >= -0.3) { const q = x + 21, z = y + 15.2; ctx.fillStyle = VF.amb; ctx.fillRect(q - 0.4, z, 0.8, 1.9); ctx.beginPath(); ctx.moveTo(q - 1.8, z + 1.7); ctx.lineTo(q + 1.8, z + 1.7); ctx.lineTo(q, z + 4); ctx.fill(); }   // perdes sustentacion
  if (falla === 2) { ctx.save(); ctx.translate(x + 4, y); rajas(); ctx.restore(); }
}
function pantalla(x, y, d) {
  const L = SU_TERCIO, w = SU_ANCHO, xa = x + w - L, a = d.alt, falla = d.falla.alt | 0;
  tubo(x, y, w, C, () => {
    ctx.fillStyle = VF.os; ctx.fillRect(x + L - 0.2, y + 3, 0.45, C - 6); ctx.fillRect(xa - 0.2, y + 3, 0.45, C - 6);
    velocidad(x, y, d.vel);
    ctx.save(); ctx.beginPath(); ctx.rect(x + L + 0.6, y, w - 2 * L - 1.2, C); ctx.clip(); if (d.bru) rumbo(x + L + 1, y + 0.6, w - 2 * L - 2, d.bru); horizonte(x + w / 2, y + 18.6, w - 2 * L - 5, 11.4); ctx.restore();
    altura(xa, y, a, d);
  });
  if (run.boost) tercio(x, y, L, VF.cl);
  // se prende SOLO el tercio que avisa
  if (falla >= 3) tercio(xa, y, L, '#8a2a1e'); else if (a.est === 'mal') tercio(xa, y, L, parpa(3)); else if (falla) tercio(xa, y, L, late(2) ? '#d08a2e' : '#7a5120'); else if (a.aviso === 'suelta' || (a.aviso === 'radar' && late(4))) tercio(xa, y, L, !DAL.on ? VF.cl : a.aviso === 'radar' ? DAL_COL.radar : VF.amb); else if (d.fija) tercio(xa, y, L, VF.amb);
}

// ---- EL RADAR PROPIO Y EL DETECTOR ----------------------------------------------------------------------------------------
function radar(x, y, ubicado) {
  const cx = LUG, cy = LUG, on = radarP.on, falla = radarP.fallo && !on, t = performance.now(), oy = cy + 8, Rr = 17.5, A = 1.12, a0 = -Math.PI / 2 - A, a1 = -Math.PI / 2 + A;   // el barrido, 64 grados para cada lado
  chico(x, y, () => {
    tubo(0, 0, C, C, () => {
      const c = on ? VF.md : VF.os; ctx.strokeStyle = c; ctx.lineWidth = 0.5;
      for (const k of [0.36, 0.68, 1]) { ctx.beginPath(); ctx.arc(cx, oy, Rr * k, a0, a1); ctx.stroke(); }
      ctx.lineWidth = 0.45; ctx.beginPath(); for (const a of [a0, -Math.PI / 2, a1]) { ctx.moveTo(cx, oy); ctx.lineTo(cx + Math.cos(a) * Rr, oy + Math.sin(a) * Rr); } ctx.stroke();
      if (on) { const q = -Math.PI / 2 + Math.sin(t / 420) * A, dir = Math.cos(t / 420) > 0 ? -1 : 1; ctx.strokeStyle = VF.cl; ctx.lineWidth = 1; for (let i = 0; i < 8; i++) { ctx.globalAlpha = 0.5 * (1 - i / 8); const s = q + dir * i * 0.05; ctx.beginPath(); ctx.moveTo(cx, oy); ctx.lineTo(cx + Math.cos(s) * Rr, oy + Math.sin(s) * Rr); ctx.stroke(); } ctx.globalAlpha = 1; }
      const yb = oy - Rr * 0.8;
      if (ubicado) { const q = late(3) ? VF.luz : VF.cl; brasa('eco' + q, cx, yb, 5.5, 3.5, 5.5, 5, () => { ctx.fillStyle = q; glow(q, 1.6); ctx.fillRect(-2, 0, 4, 1.6); }); ctx.fillStyle = VF.luz; for (const s of [-3.95, 3.25]) ctx.fillRect(cx + s, yb - 1.4, 0.7, 4.4); }
      else if (radarP.marcaT > 0 && late(3)) { ctx.fillStyle = VF.luz; ctx.fillRect(cx - 1, yb, 2, 1.2); }
      if (falla && late()) { ctx.strokeStyle = VF.amb; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx - 6, cy - 6); ctx.lineTo(cx + 6, cy + 6); ctx.moveTo(cx + 6, cy - 6); ctx.lineTo(cx - 6, cy + 6); ctx.stroke(); }
    }, true);
    if (on && late()) { ctx.strokeStyle = radarP.carga < 0.25 ? VF.roja : VF.luz; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, 12.4, 0, TAU); ctx.stroke(); }
    const N = 20, lleno = radarP.carga * N, col = falla || radarP.carga < 0.15 ? VF.amb : on ? VF.cl : VF.md; ctx.lineWidth = 1;   // la carga, en gajos
    for (const pas of [0, 1]) { ctx.strokeStyle = pas ? col : '#0c1510'; ctx.beginPath(); for (let k = 0; k < N; k++) if (pas === (k < lleno ? 1 : 0)) { const a = -Math.PI / 2 + k / N * TAU + 0.05; ctx.moveTo(cx + Math.cos(a) * 12.3, cy + Math.sin(a) * 12.3); ctx.arc(cx, cy, 12.3, a, a + 0.22); } ctx.stroke(); }
  });
}
/** Boton o testigo iluminado: tapita plastica con la luz adentro. */
function testigo(x, y, w, h, col, on) {
  ctx.fillStyle = '#15191a'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 0.9); ctx.fill();
  if (on) brasa('boton' + col + w.toFixed(2) + 'x' + h, x, y, 3, 3, w + 3, h + 3, () => { glow(col, 1.4); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(0.5, 0.5, w - 1, h - 1, 0.6); ctx.fill(); });
  else { ctx.fillStyle = '#39403f'; ctx.beginPath(); ctx.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 0.6); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,' + (on ? 0.3 : 0.08) + ')'; ctx.fillRect(x + 0.9, y + 0.8, w - 1.8, 0.5);
}
/** EL DETECTOR: el "!" de al lado del radar, con la misma alarma de arriba. Rojo: te ven. Ambar que late: te estan detectando. Ambar: zona. */
function detector(x, y, h) {
  const est = h.estrellas | 0, visto = est > 0 && !(h.escondite > 0), det = !h.fueraRadar && run.detection > 0.001, zona = !h.fueraRadar && est > 0;
  const col = visto ? VF.roja : VF.amb, on = visto ? late(4) : det ? late(3) : zona; testigo(x, y, 6, 5.4, col, on);
  ctx.font = fT(5); ctx.textAlign = 'center'; ctx.fillStyle = on ? '#0b0f0c' : '#8b9592'; ctx.fillText('!', x + 3, y + 4.3); ctx.textAlign = 'left';
}

// ---- LA CHANCHA Y LOS TANQUES, en los rincones del reloj de combustible -----------------------------------------------------
function chancha(x, y, c) {
  const gx = x + 3.8, gy = y + 3.8, r = 3.2, col = c.lista ? VF.cl : c.col;
  ctx.fillStyle = '#0a0c0d'; ctx.beginPath(); ctx.arc(gx, gy, r + 0.8, 0, TAU); ctx.fill(); ctx.lineWidth = 0.8; ctx.strokeStyle = '#26302d'; ctx.beginPath(); ctx.arc(gx, gy, r, 0, TAU); ctx.stroke();
  const gota = () => { ctx.lineWidth = 0.8; ctx.strokeStyle = ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * lim(c.f)); ctx.stroke();
    if (c.num != null) { ctx.font = fN(c.num >= 10 ? 3 : 3.6); ctx.textAlign = 'center'; ctx.fillText(String(c.num), 0, 1.2); ctx.textAlign = 'left'; }
    else { ctx.beginPath(); ctx.moveTo(0, -1.9); ctx.quadraticCurveTo(2.3, 1.4, 0, 1.6); ctx.quadraticCurveTo(-2.3, 1.4, 0, -1.9); ctx.fill(); } };
  if (c.lista) { const n = Math.round(8 * Math.abs(Math.sin(performance.now() / 600)));   // (el latido, en ocho pasos)
    brasa('gota' + n + ':' + c.f.toFixed(2) + ':' + c.num, gx, gy, 6.5, 6.5, 6.5, 6.5, () => { glow(VF.cl, 0.8 + 0.1 * n); gota(); }); }
  else { ctx.save(); ctx.translate(gx, gy); gota(); ctx.restore(); }
  if (c.extra != null) {   // la llamada extra del CICLO, en su chapita: +1 en verde, o apagada
    ctx.fillStyle = '#0a0c0d'; ctx.beginPath(); ctx.roundRect(gx + 3.4, gy - 3.7, 4.6, 3.6, 0.7); ctx.fill();
    ctx.font = fN(3.1); ctx.textAlign = 'center'; ctx.globalAlpha = c.extra > 0 ? 1 : 0.4; ctx.fillStyle = c.extra > 0 ? VF.cl : '#9fb0ab'; ctx.fillText('+' + Math.max(1, c.extra), gx + 5.7, gy - 0.8); ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
}
function flechasGasto(cx, cy, zona) {   // adentro del reloj, debajo del eje: gastas mas (rojas), normal (guion), menos (verdes)
  if (zona === 'medio') { ctx.fillStyle = '#8a9ba1'; ctx.fillRect(cx - 1.4, cy + 0.2, 2.8, 0.7); return; }
  const sube = zona === 'mayor', s = sube ? 1 : -1; ctx.strokeStyle = sube ? VF.roja : '#7fe07a'; ctx.lineWidth = 0.6; ctx.beginPath();
  for (const q of [-0.7, 1.1]) { ctx.moveTo(cx - 1.5, cy + q + s * 0.6); ctx.lineTo(cx, cy + q - s * 0.6); ctx.lineTo(cx + 1.5, cy + q + s * 0.6); } ctx.stroke();
}

// ---- EL ARMA SECUNDARIA ---------------------------------------------------------------------------------------------------
/** El renglon ambar dice el ESTADO del arma elegida (el nombre ya esta en el boton); abajo, tres pulsadores con su dibujo y su cuenta. */
function armas(x, y, w, h, falla) {
  const e = K.estante(h), exo = e.exo && e.sel === 1, nT = e.hayTanq ? e.nTanq : 0, n = e.sel === 0 ? nT : e.nBomba, ubicado = !!(run.soloExocet && run.exoUbicado) && !run.exoGastado;
  const t = falla >= 3 ? T('fallaNo') + ' ' + T('fallaFunciona') : e.sel < 0 ? '' : e.humo != null ? T(e.humo > 0 ? 'su_listo' : 'estanteVacio') : !(n > 0) ? T(e.sel === 1 && run.bombaRecarga > 0 ? 'su_recarga' : 'estanteVacio') : e.atasc ? T('su_trabada') : !exo ? T('su_listo')
    : ubicado ? T('su_ubicado') : radarP.on ? T('su_buscando') : T('su_sinUbicar');
  sombraSu(x, y, w, 6.6, 0.8); ctx.fillStyle = '#050607'; ctx.beginPath(); ctx.roundRect(x, y, w, 6.6, 0.8); ctx.fill(); ctx.strokeStyle = '#475053'; ctx.lineWidth = 0.3; ctx.stroke(); ctx.fillStyle = '#1c0f02'; ctx.fillRect(x + 0.8, y + 0.8, w - 1.6, 5);
  if (run.bombaRecarga > 0) { ctx.fillStyle = '#5a3a10'; ctx.fillRect(x + 0.8, y + 0.8, (w - 1.6) * lim(run.bombaRecarga), 5); }
  const col = e.atasc || falla >= 3 ? VF.roja : VF.amb; ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.font = fT(4.6); const wt = ctx.measureText(t).width, q = wt > w - 2.6 ? Math.max(3.2, 4.6 * (w - 2.6) / wt) : 4.6; brasa('renglon' + t + col + q.toFixed(2), x + w / 2, y + 3.3 + q * 0.33, w / 2 + 1, 6, w / 2 + 1, 3, () => { ctx.font = fT(q); ctx.textAlign = 'center'; ctx.fillStyle = col; glow(col, 0.7); ctx.fillText(t, 0, 0, w - 2); }); ctx.textAlign = 'left';
  const alto = 5.6, verde = exo && ubicado || e.verde;
  const colSel = e.atasc ? parpa(4) : verde ? (late(3) ? VF.luz : VF.cl) : run.secFija ? VF.azul : VF.amb;
  const F = [['tanque', T('estanteTanques'), nT, e.sel === 0], [e.exo ? 'exocet' : 'bomba', e.humo != null ? T('estanteHumo') : e.nom, e.humo != null ? e.humo : e.nBomba, e.sel === 1 || e.humo != null], ['chapitas', T('su_chafitas'), e.nCh, false]];
  F.forEach(([ico, nom, m, sel], i) => {
    const yy = y + 7.4 + i * (alto + 0.9), hay = m > 0, on = sel && hay && falla < 3, bw = w - 5.6; sombraSu(x, yy, bw, alto, 0.9); testigo(x, yy, bw, alto, colSel, on);
    if (sel && !on) { ctx.strokeStyle = colSel; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.roundRect(x + 0.6, yy + 0.6, bw - 1.2, alto - 1.2, 0.6); ctx.stroke(); }   // elegida y vacia: solo el canto
    ctx.save(); ctx.translate(x + 3.5, yy + alto / 2 + 0.1); ctx.scale(0.5, 0.5); if (!hay) ctx.globalAlpha = 0.35;
    const tinta = on ? '#0b0f0c' : '#c9d3d0'; if (ico === 'chapitas') K.cartucho(0, 0, tinta, hay); else iconoEn(-0.5, -0.5, ico, tinta, undefined, true); ctx.restore();
    let f = 3.4; ctx.font = fT(f); const wn = ctx.measureText(nom).width, lugar = bw - 7.2; if (wn > lugar) ctx.font = fT(f = Math.max(2.5, f * lugar / wn)); ctx.fillStyle = on ? '#0b0f0c' : hay ? '#aeb9b5' : '#7b8683'; ctx.fillText(nom, x + 6.4, yy + alto / 2 + f * 0.33, lugar);
    ctx.fillStyle = '#0a120c'; ctx.fillRect(x + w - 5, yy, 5, alto); if (hay) seg7(String(Math.min(9, m)), x + w - 1.2, yy + 0.9, alto - 1.8, on ? VF.luz : VF.cl, 1); else { ctx.fillStyle = VF.os; ctx.fillRect(x + w - 3.8, yy + alto / 2 - 0.3, 2.6, 0.6); }
  });
  if (e.atasc) K.atasco(x + w / 2, y + 16.5, Math.max(0, 1 - (run.t - (run.atascoT ?? -9)) / 0.9));
  if (falla) { const c = falla >= 3 ? '#8a2a1e' : late(2) ? '#d08a2e' : '#7a5120'; ctx.strokeStyle = c; ctx.lineWidth = 0.9; ctx.strokeRect(x - 0.4, y - 0.4, w + 0.8, C + 0.8); }
}

// ---- LA FILA --------------------------------------------------------------------------------------------------------------
const N25 = ['25', '50', '75'], NCOMB = ['¼', '½', '¾'], ZONA_GAS = ['#6f9fc0', '#7fa650', '#d4ad33', '#c8452f'];
function salud(x, y, s) {
  const soloRoce = s.total === null, baja = !soloRoce && s.total <= 0.25, roza = run.scrapeVib > 0.6, escBajo = s.temp < 0.35 || roza, re = s.resta, colE = escBajo || re && re.rojo ? VF.roja : VF.amb;   // `resta`: el escudo de la corrida que se gasto (render/hud.js restaEscudo)
  relojSu(x, y, { v: soloRoce ? s.temp : s.total, nums: N25, sect: [[0, soloRoce ? 0.35 : 0.25, VF.roja]], arco: soloRoce ? null : [s.temp, colE], txt: re ? re.txt : String(Math.round((soloRoce ? s.temp : s.total) * 100)), uni: re ? '' : '%', colTxt: re ? (re.rojo ? '#ff5340' : VF.amb) : null,
    alarma: baja || escBajo, aro: s.golpe ? '#ff5340' : null, colAguja: s.golpe ? '#ff5340' : soloRoce ? VF.amb : null,
    // el dibujo de la medida de adentro: el escudo, o el agua cuando la salud no corre
    centro: (cx, cy) => { const q = cy + 1.9; ctx.fillStyle = ctx.strokeStyle = colE; ctx.lineWidth = 0.55; ctx.beginPath();
      if (soloRoce) { for (const j of [0.6, 2]) { ctx.moveTo(cx - 2.4, q + j); ctx.quadraticCurveTo(cx - 1.2, q + j - 1.1, cx, q + j); ctx.quadraticCurveTo(cx + 1.2, q + j + 1.1, cx + 2.4, q + j); } ctx.stroke(); }
      else { ctx.moveTo(cx - 1.4, q); ctx.lineTo(cx + 1.4, q); ctx.lineTo(cx + 1.4, q + 1.4); ctx.quadraticCurveTo(cx + 1.2, q + 2.5, cx, q + 3); ctx.quadraticCurveTo(cx - 1.2, q + 2.5, cx - 1.4, q + 1.4); ctx.fill(); } } });
  const hielo = run.hielo || 0;
  ctx.save(); ctx.beginPath(); ctx.arc(x + LUG, y + LUG, 12.2, 0, TAU); ctx.clip(); K.escarcha('salud', x, y, hielo); ctx.restore();
  if (hielo > 0.02) { chico(x, y, () => { ctx.globalAlpha = Math.min(1, 0.45 + hielo); anillo('#cdeeff', 0.9, 12.6); ctx.globalAlpha = 1; }); if (hielo > 0.15) K.copo(x + C - 4.5, y - 0.4); }
}
function combustible(x, y, o, d) {
  const v = lim(o.val), avisa = o.bajo && !o.cargando, col = run.exoPil ? '#ff3a2a' : avisa ? parpa(3) : '#7fa650', S = [[0, 1, '#1b2422'], [0, v, col]];   // la banda verde es lo que queda
  if (o.carga && o.carga[1] > o.carga[0]) S.push([o.carga[0], o.carga[1], `rgba(232,163,61,${o.carga[2].toFixed(2)})`]);   // lo que entro de la Chancha
  relojSu(x, y, { v, nums: NCOMB, sect: S, cortes: o.cortes, marcas: [[0.25, VF.roja]].concat(o.bingo != null ? [[o.bingo, VF.amb]] : []), txt: o.txt, uni: o.uni, alarma: avisa, aro: o.cargando ? VF.amb : null, colAguja: o.colAguja, colTxt: o.cargando ? VF.amb : null,
    centro: d.gasto ? (cx, cy) => flechasGasto(cx, cy + 3.2, d.gasto) : null });
  K.borde('nafta');   // el aro del cartel, abajo de la gota y de las luces
  const nT = Math.max(K.tanquesCarga(), o.tanquesN || 0); for (let i = 0; i < nT; i++) K.lampara(x + 24.2 - (nT - 1 - i) * 3.1, y + 1.9, '#7dff8a', i < (o.tanquesN || 0));   // una luz por tanque de afuera
  if (d.ch) chancha(x, y, d.ch);
}
function potencia(x, y, o) {
  const reg = cfg.vert === 'reg', NZ = GAS_ZONAS.MUESCAS, S = [], sobre = o.sobre;
  if (reg) for (let k = 0; k < NZ; k++) S.push([k / NZ, (k + 1) / NZ, ZONA_GAS[k] + '66']); else S.push([0, 1, '#1b2422']);
  if (reg) S.push([0, o.sosten, ZONA_GAS[Math.max(0, Math.min(NZ - 1, Math.ceil(o.sosten * NZ - 1e-6) - 1))]]); else if (o.suave) S.push([0, o.sosten, o.sosten < 0.25 ? parpa(4) : '#f2d04a']);
  if (sobre > 0) for (const [a, b, c] of [[0.4, 0.6, '#ffb02a'], [0.6, 0.78, '#ff6a1a'], [0.78, 1, '#ff2a1a']]) S.push([a, b, c]);
  const lb = reg && !!inp.auxGas, tmb = sobre > 0 ? azarUI(4) * 0.12 * sobre * fuerzaUI() : 0, corte = reg && run.regCorte;
  relojSu(x, y, { v: o.gas, nums: N25, sect: S, txt: String(Math.round(lim(o.gas) * 100)), uni: '%', alarma: sobre > 0.2 || corte, tiembla: tmb, colAguja: o.sinNafta ? (late(3) ? VF.roja : '#5d6a70') : lb ? '#ffe23a' : null, colTxt: o.sinNafta ? VF.roja : null,
    centro: reg ? (cx, cy) => K.lampara(cx, cy + 3.3, '#ffe23a', lb) : null });
  if (corte) {   // el motor recalentado: cuanto falta para que vuelva
    const falta = Math.max(0, ((run.regCalor || 0) - REGULADOR.REARMA) * REGULADOR.ENFRIA_S), fr = lim(falta / ((1 - REGULADOR.REARMA) * REGULADOR.ENFRIA_S));
    chico(x, y, () => { ctx.fillStyle = late(4) ? 'rgba(138,21,8,0.62)' : 'rgba(90,14,6,0.55)'; ctx.beginPath(); ctx.arc(LUG, LUG, 11.9, 0, TAU); ctx.fill(); ctx.strokeStyle = VF.roja; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(LUG, LUG, 8.6, -Math.PI / 2, -Math.PI / 2 + TAU * fr); ctx.stroke(); ctx.font = fN(8); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(Math.ceil(falta) + 's', LUG, LUG + 2.8); ctx.textAlign = 'left'; });
    K.humo(x, y, 1);
  } else if (sobre > 0) K.humo(x, y, sobre);
}
function canon(x, y, metralla, d) {
  if (metralla == null) { relojSu(x, y, { v: 0, nums: N25, sect: [], txt: '–', uni: '', colAguja: '#4e5a62', colTxt: '#7b8683' }); return; }
  const m = METRALLAS[metralla] || METRALLAS[1], cal = m.calienta > 0 && run.giro > 0 && run.giro < m.calienta, met = metralla >= 3 ? CANON_METAL.pal.oro : metralla >= 2 ? CANON_METAL.pal.plata : null;
  relojSu(x, y, { v: run.heat, nums: N25, sect: [[0.75, 1, VF.roja]], txt: String(Math.round(run.heat * 100)), uni: '%', alarma: run.overheat || run.heat > 0.75, met, falla: d.falla.canon | 0, tiembla: cal ? 0.13 * (0.35 + 0.65 * run.giro / m.calienta) * (azarUI(13) + 0.5) * fuerzaUI() : 0,
    centro: (cx, cy) => { const p = met || CANON_METAL.pal.comun, c = K.horno('su:balas:' + p.g, 8, 5, g => { g.rotate(-Math.PI / 2); for (let i = 0; i < 3; i++) dibTiro(g, -4.3, 1.8 + i * 2.2, 4.1, 1.45, p); }); if (c) ctx.drawImage(c, cx - 4, cy + 1.8, 8, 5); } });   // las balas: en plata o en oro con la mejora
  const k = run.overheat ? 1 : run.heat > 0.75 ? 0.25 + 0.5 * (run.heat - 0.75) / 0.25 : 0; if (k > 0) K.humo(x, y, k);
}
/** `d` = lo que junto hud.js en el cuadro (ver SU): { salud, nafta, ch, gasto, vel, bru, alt, gas, radar, canon, falla, fija, baja, h } */
export function drawTableroSu(d, k) {
  K = k;
  const y = fila(), X = K.X;
  ctx.save(); ctx.globalAlpha = 1; ctx.textBaseline = 'alphabetic';
  if (d.salud) salud(X.salud, y, d.salud);
  if (d.nafta) combustible(X.nafta, y, d.nafta, d);
  pantalla(X.pantalla, y, d);
  kmSu(X.pantalla + SU_ANCHO / 2, y, d.bru);
  if (d.gas) potencia(X.gas, y, d.gas);
  if (d.radar) { radar(X.radar, y, !!(run.soloExocet && run.exoUbicado)); K.borde('radarP'); detector(X.radar + C - 4.4, y + 0.2, d.h); }
  canon(X.canon, y, d.canon, d);
  armas(X.rack, y, K.rackW, d.h, d.falla.bombas | 0);
  // LOS NOMBRES, debajo de cada uno (el que esta en foco ya lo lleva arriba)
  ctx.shadowBlur = 0; const noche = esNoche(cfg.sky);
  const rot = (id, x, w, t) => { if (!K.enFoco(id)) nombrePintado(t || T(id === 'radar' ? 'rse_radar' : 'foco_' + id), x + w / 2, y + C + ETQ, w, 'su', noche, K.horno); }, L = SU_TERCIO, xp = X.pantalla;
  rot('salud', X.salud, C); rot('nafta', X.nafta, C); rot('vel', xp, L); rot('horizonte', xp + L, SU_ANCHO - 2 * L, T('foco_brujula') + ' · ' + T('foco_horizonte')); rot('alt', xp + SU_ANCHO - L, L); rot('gas', X.gas, C); rot('radar', X.radar, C); rot('canon', X.canon, C);
  nombrePintado(T('estanteSec'), X.rack + K.rackW / 2, y + C + ETQ, K.rackW + 6, 'su', noche, K.horno);
  ctx.restore();
}
/** Lo que usan los instrumentos de arriba (render/barra_alta.js y hud.js) para hablar el mismo idioma: los colores, la letra, los digitos y el tubo. */
export const kitSu = { VF, seg7, testigo, fT, tuboFondo, tuboVidrio, prestar: k => { K = k; },
  brasa, txtF, linF, lienzo: () => ctx };   // (23/12: para el tablero del Exocet, render/tablero_exocet.js)
