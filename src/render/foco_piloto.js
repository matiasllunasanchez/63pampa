// LA CABEZA DEL PILOTO CONCENTRADO (25/12, el autor: "agregar durante la concentracion algunos indicadores en pantalla… de manera imaginaria, del piloto
// concentrado; pero tiene que ser visualmente muy diferente a los indicadores digitales… marcar los tres enemigos mas cerca y describirlos… resaltar algunos
// indicadores del avion para que se corrijan"). A MANO: un trazo de tiza que se dibuja solo alrededor de cada uno, con su nombre en letra de
// lapicera. Nada de rombos, esquinas ni verdes: eso es del avion. SOLO DIBUJO: que hay en el aire lo arma game.js (`enemigosCerca`).
import { ctx, W, H, handFont } from './ctx.js';
import { proj } from '../core/fx.js';
import { zonaHud, cajasUI, pideOjo } from './hud.js';

const TIZA = '#f6ecd4', SOMBRA = 'rgba(12,14,18,0.55)';
const ESCRIBE = 0.45;              // s que tarda en escribirse el nombre, de izquierda a derecha, cuando el circulo cierra
const NACE = 0.38, SALE = 0.25;   // s de verdad: lo que tarda en dibujarse un trazo y en borrarse todo
let de = new WeakMap();         // enemigo -> { t0, s }: cuando se lo vio y su pulso (cada circulo sale distinto)
const PASO = 0.16;                // s entre una marca y la siguiente: una mano sola, no tres a la vez
const DURA = 2;                 // s de verdad desde que se lanza (25/12, el autor: "no se deben mantener por mucho tiempo para no molestar la vision, quiza apenas lanzas")
const PASO_MAX = 0.1;            // …y en la maxima, donde son mas
let k = 0, antes = 0, sem = 1, van = 0, eraMax = false;

/** El circulo a mano: vuelta y cuarto que no cierra justo, con el pulso flojo. `u` 0..1 = cuanto va dibujado. */
function circulo(x, y, rx, ry, s, u) {
  const N = 30, n = Math.max(2, Math.round(N * u));
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const f = i / N, a = -2.2 + s % 1.3 + f * Math.PI * 2.45, r = 1 + 0.07 * Math.sin(a * 2 + s * 7) + 0.05 * Math.sin(a * 3.3 + s * 3) + 0.1 * (f - 0.5);
    const px = x + Math.cos(a) * rx * r, py = y + Math.sin(a) * ry * r;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
}
/** Una palabra a mano que se escribe: se destapa con el corte inclinado de la letra, como si pasara la mano. `w` 0..1. */
function escribir(txt, x, y, an, w, v) {
  const fx = x - 6 + (an + 14) * w; ctx.save(); ctx.beginPath(); ctx.moveTo(x - 8, y - 14); ctx.lineTo(fx + 4, y - 14); ctx.lineTo(fx - 3, y + 6); ctx.lineTo(x - 8, y + 6); ctx.closePath(); ctx.clip();
  ctx.globalAlpha = k * v; ctx.lineWidth = 2.2; ctx.strokeStyle = SOMBRA; ctx.strokeText(txt, x, y); ctx.fillStyle = TIZA; ctx.fillText(txt, x, y); ctx.restore();
}
/** Un cuadro: `lista` = [{ ref, x, y, z, r (m), n (nombre), d (dato) }], ya ordenada; `on`: concentrado. Devuelve cuantas marcas empezo a dibujar (el que llama pone el ruido). Va sobre el mundo y bajo el tablero (480x270).
 *  `enMira`: el que ya tiene la mira encima; su circulo y su nombre se van (25/12, el autor: "mientras la mira ya esta focuseada en un enemigo el nombre con el dibujo se va"). */
export function marcasPiloto(on, lista, enMira, max = false) {
  const t = performance.now() / 1000, dt = Math.min(0.1, Math.max(0, t - antes)); antes = t;
  van = on ? van + dt : 0;
  // LA MAXIMA LAS VUELVE A DIBUJAR (25/12, el autor: "apenas activa la concentracion maxima, tambien debe volver a resaltar con lapiz… los lugares donde veo
  // y puedo disparar"): una atras de otra, todo lo que se puede bajar; lo que aparece despues, al aparecer
  if (on && max && !eraMax) { de = new WeakMap(); van = 0; } eraMax = on && max;
  k = Math.max(0, Math.min(1, k + (on ? dt / 0.2 : -dt / SALE)));
  if (k <= 0) { if (!on) de = new WeakMap(); return 0; }   // (la proxima vez se dibujan de nuevo)
  ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.textBaseline = 'alphabetic';
  const vistos = [], cajas = []; let nuevas = 0;
  for (const e of lista) {
    const p = proj(e.x, e.y, e.z); if (p.x < 6 || p.x > W - 6 || p.y < 6 || p.y > H - 70) continue;
    let m = de.get(e.ref); if (!m && !max && van >= DURA) continue; if (!m) de.set(e.ref, m = { t0: t + (max ? PASO_MAX : PASO) * nuevas++, s: (sem = (sem * 16807) % 2147483647) / 2147483647 * 10, v: 1 });
    m.v = Math.max(0, Math.min(1, m.v + (e.ref === enMira || t - m.t0 > DURA ? -dt : dt) / SALE)); if (m.v <= 0) continue;
    const R = Math.max(8, Math.min(34, e.r * p.k * 1.35));
    vistos.push({ e, p, m, R, w: Math.max(0, Math.min(1, (t - m.t0 - NACE * 0.7) / ESCRIBE)), u: Math.max(0, Math.min(1, (t - m.t0) / NACE)) }); cajas.push({ x: p.x - R * 1.25, y: p.y - R * 1.15, w: R * 2.5, h: R * 2.3 });
  }
  for (const { p, m, R, u } of vistos) if (u > 0) for (const [c, w] of [[SOMBRA, 2.4], [TIZA, 1.1]]) { ctx.globalAlpha = k * m.v * 0.92; ctx.strokeStyle = c; ctx.lineWidth = w; circulo(p.x, p.y, R * 1.12, R, m.s, u); ctx.stroke(); }
  // LOS NOMBRES, para afuera y donde haya lugar: ni sobre un circulo ni sobre otro nombre. El que no entra a su altura sube (abajo esta el avion).
  // El lado se elige una vez por enemigo (`m.lado`), que no salte de un costado al otro
  ctx.font = handFont(9); ctx.textAlign = 'left';
  const pisa = (x, y, w) => cajas.some(c => x < c.x + c.w && c.x < x + w && y - 8 < c.y + c.h && c.y < y + 2);
  for (const { e, p, m, R, w } of vistos) {
    if (w <= 0) continue;
    const txt = e.d ? e.n + '  ' + e.d : e.n, an = ctx.measureText(txt).width;
    const prueba = lado => { const x = lado < 0 ? p.x - R * 1.25 - 4 - an : p.x + R * 1.25 + 4; let y = p.y + 3, n = 0; while (n < 9 && pisa(x, y, an)) { y -= 5; n++; } return { x, y, n: x < 4 || x + an > W - 4 ? 99 : n, lado }; };
    const a = prueba(m.lado || (p.x < W / 2 ? -1 : 1)), b = a.n > (m.lado ? 6 : 1) ? prueba(-a.lado) : a, q = b.n < a.n ? b : a;
    m.lado = q.lado; m.ly = m.ly == null ? q.y - p.y : m.ly + (q.y - p.y - m.ly) * Math.min(1, dt * 8); const y = Math.max(12, p.y + m.ly);
    cajas.push({ x: q.x, y: q.y - 8, w: an, h: 10 });
    escribir(txt, q.x, y, an, w, m.v);
  }
  ctx.restore();
  return nuevas;
}

// LA ATENCION EN EL TABLERO (25/12, el autor: "quiza se puede blurrear un poco la UI y solo desblurear y resaltar lo importante para la supervivencia" ·
// "como si la atencion del piloto este solo sobre las cosas puntuales e importantes de ese momento"): mientras dura, todo el tablero se va de foco y lo
// que importa AHORA queda nitido y con mas luz. Nada se mueve, se agranda ni se escribe encima. La cara del piloto no se toca.
// El desenfoque es barato: el cuadro copiado UNA vez a un lienzo chico (2 px por punto de diseño) y vuelto a pegar en cada caja. Nunca un `filter`.
const RX = 440, RY = 247.5;      // el lienzo chico: cuanto mas chico, mas desenfoque (25/12: era 640x360, "podria ser un poco mas")
const VELO = 0.28, LUZ = 0.3, vk = new Map(); let antesR = 0, chico = null, gc = null;
/** Va despues del tablero, en la grilla de diseño (320x180). `ids`: lo que importa ahora (nombres de zonaHud). */
export function relojesPiloto(on, ids) {
  const t = performance.now() / 1000, dt = Math.min(0.1, Math.max(0, t - antesR)); antesR = t;
  if (!on && !vk.size) return;
  const zs = ids.map(zonaHud).filter(Boolean), toca = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const m = ctx.getTransform(), cv = ctx.canvas; let copiado = false;
  if (!chico) { chico = document.createElement('canvas'); chico.width = RX; chico.height = 248; gc = chico.getContext('2d'); gc.imageSmoothingQuality = 'medium'; }
  const vivos = new Set();
  // …y su nombre, pintado abajo, se va de foco con el (25/12, el autor: "aparte de los textos de salud, combustible… tambien deberia blurrearse")
  const cajas = cajasUI(), nombres = cajas.filter(c => c.y > 90 && c.y + c.h > 150 && c.h < 40).map(c => ({ x: c.x - 0.8, y: c.y + c.h + 0.6, w: c.w + 1.6, h: 5.4, de: c }));
  for (const c of cajas.concat(nombres)) {
    const id = Math.round(c.x) + ',' + Math.round(c.y), r = c.de || c, imp = (r.y > 90 && pideOjo.has(r.x)) || zs.some(z => toca(r, z) > 0.5 * Math.min(r.w * r.h, z.w * z.h));
    const q = vk.get(id) || { b: 0, l: 0 }; vk.set(id, q); vivos.add(id);
    q.b = Math.max(0, Math.min(1, q.b + (on && !imp ? dt / 0.35 : -dt / 0.25))); q.l = Math.max(0, Math.min(1, q.l + (on && imp ? dt / 0.35 : -dt / 0.3)));
    if (q.b <= 0 && q.l <= 0) { if (!on) vk.delete(id); continue; }
    if (!copiado) { copiado = true; gc.globalCompositeOperation = 'copy'; gc.drawImage(cv, m.e, m.f, 320 * m.a, 180 * m.d, 0, 0, RX, RY); }
    ctx.save(); ctx.beginPath(); if (c.redondo) ctx.arc(c.x + c.w / 2, c.y + c.h / 2, c.w / 2, 0, Math.PI * 2); else ctx.rect(c.x, c.y, c.w, c.h); ctx.clip();
    ctx.imageSmoothingEnabled = true;
    const x0 = Math.max(0, c.x), y0 = Math.max(0, c.y), w = Math.min(320, c.x + c.w) - x0, h = Math.min(180, c.y + c.h) - y0;
    const pega = a => { ctx.globalAlpha = a; ctx.drawImage(chico, x0 * RX / 320, y0 * RX / 320, w * RX / 320, h * RX / 320, x0, y0, w, h); };
    if (w > 0 && h > 0) {
      if (q.b > 0) { pega(q.b); ctx.globalAlpha = VELO * q.b; ctx.fillStyle = '#05080a'; ctx.fillRect(x0, y0, w, h); }
      if (q.l > 0) { ctx.globalCompositeOperation = 'lighter'; pega(LUZ * q.l * (0.75 + 0.25 * Math.sin(t * 5))); }
    }
    ctx.restore();
  }
  for (const id of vk.keys()) if (!vivos.has(id)) vk.delete(id);
}
