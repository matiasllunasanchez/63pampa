// UNA SOLA IMAGEN (21/12, el autor via DEMO, de prueba: "dale vamos con eso qe decis"). Con el lienzo a la resolucion de
// la pantalla (NITIDEZ ALTA) el tablero quedo nitido y el mundo sigue en su grilla de 480 × 270: se veian dos juegos. Tres
// cosas, detras de UNA fila de OPCIONES (VIDEO → UNA SOLA IMAGEN) para poder comparar con lo de hoy:
//   1. la PANTALLA: lineas de barrido a la grilla del mundo, grano y viñeta; enteras sobre el mundo, a la mitad (y sin
//      viñeta) sobre el tablero y los dialogos
//   2. la LUZ DE LA ESCENA en los vidrios del tablero: el tono del cielo, un reflejo de sol que se corre con el alabeo y
//      la sombra de la nube (de noche ya los tiñe tableroNoche: eso no se toca)
//   3. la MIRA y los MARCOS de los dialogos en pixel de mundo, sin suavizado (el texto sigue nitido)
// Rendimiento (GENERAL optimizo para una PC floja): todo lo grande se hornea una vez. Por cuadro: dos rellenos de pantalla
// con el patron de barrido y grano, la viñeta horneada y rectangulos chicos. Sin shadowBlur ni filtros por cuadro.
import { ctx, cv, W, H, SC } from './ctx.js';

export const LOOK = { una: true };   // prendida de fabrica (21/12); la fila de OPCIONES > VIDEO la apaga

// ---------- 1. LA PANTALLA ----------
// DOS PASADAS: la entera (barrido + grano + viñeta) sobre el MUNDO, antes del tablero; y una a la mitad (barrido + grano,
// sin viñeta) sobre TODO al final. El mundo se lleva las dos y el tablero y los dialogos solo la suave: la viñeta y el
// grano enteros sobre la fila de abajo la apagaban (de noche no se leian los numeros).
// El barrido y el grano van en UN patron, al tamaño del buffer: un relleno por pasada. Se corre de a pixeles ENTEROS de
// mundo, asi las lineas (una por fila de mundo, todas iguales) no se mueven y el grano salta sin estirarse.
const TESELA = 96;   // en pixeles de mundo
let vineta = null, patron = null, patronK = 0, granoT = 0, granoX = 0, granoY = 0;
function hornearPatron(k) {
  patronK = k;
  const n = TESELA * k, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d');
  let s = 1234567;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < TESELA; y++) for (let x = 0; x < TESELA; x++) {
    const r = rnd();
    if (r < 0.10) { g.fillStyle = 'rgba(0,0,0,0.09)'; g.fillRect(x * k, y * k, k, k); }                 // mota oscura
    else if (r < 0.16) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x * k, y * k, k, k); }      // mota clara
  }
  // las lineas: un renglon oscuro al pie de cada fila de pixeles del MUNDO (con NITIDEZ BAJA, la mitad de la fila)
  const lh = Math.max(1, Math.round(k / 4));
  g.fillStyle = 'rgba(0,0,0,' + (0.16 * (k / 4) / lh).toFixed(3) + ')';
  for (let y = 1; y <= TESELA; y++) g.fillRect(0, y * k - lh, n, lh);
  patron = ctx.createPattern(c, 'repeat');
}
function hornearVineta() {
  vineta = document.createElement('canvas'); vineta.width = cv.width; vineta.height = cv.height;
  const g = vineta.getContext('2d'), cx = cv.width / 2, cy = cv.height / 2;
  // eliptica: el centro y los bordes del medio limpios, solo las esquinas apagadas
  g.translate(cx, cy); g.scale(cx, cy);
  const vg = g.createRadialGradient(0, 0, 0.8, 0, 0, Math.SQRT2);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.4)');
  g.fillStyle = vg; g.fillRect(-1, -1, 2, 2);
}
/** `fuerte`: la pasada del mundo (con viñeta); si no, la suave de arriba de todo. `t` en segundos. */
export function pantalla(t, fuerte) {
  const k = cv.width / W;
  if (!patron || patronK !== k) hornearPatron(k);
  if (fuerte && (!vineta || vineta.width !== cv.width || vineta.height !== cv.height)) hornearVineta();
  // el grano salta de lugar ~12 veces por segundo
  if (Math.abs(t - granoT) > 0.083) { granoT = t; granoX = (Math.random() * TESELA) | 0; granoY = (Math.random() * TESELA) | 0; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = fuerte ? 1 : 0.5;
  patron.setTransform(new DOMMatrix().translate(granoX * k, granoY * k));
  ctx.fillStyle = patron; ctx.fillRect(0, 0, cv.width, cv.height);
  if (fuerte) { ctx.globalAlpha = 1; ctx.drawImage(vineta, 0, 0); }
  ctx.restore();
}

// ---------- 2. LA LUZ DE LA ESCENA EN EL TABLERO ----------
let reflejo = null;
function hornearReflejo() {
  // una banda diagonal suave, el reflejo del sol en el vidrio: se estira sobre el tablero entero
  reflejo = document.createElement('canvas'); reflejo.width = 256; reflejo.height = 64;
  const g = reflejo.getContext('2d'), gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.42, 'rgba(255,255,255,0.35)');
  gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(0.58, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 64);
}
/** Sobre las cajas EXACTAS de los instrumentos (hud.placasHud), en la grilla de diseño. `o` = { tono (color del cielo, o null
 *  si ya tiñe la noche), sol 0..1 (cuanto sol hay), bank (alabeo, rad), x (corrimiento lateral 0..1), nube 0..1, t }. */
export function luzTablero(o, zonas) {
  if (!zonas || !zonas.length) return;
  if (!reflejo) hornearReflejo();
  ctx.save();
  ctx.beginPath(); for (const z of zonas) ctx.rect(z.x, z.y, z.w, z.h); ctx.clip();
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const z of zonas) { x0 = Math.min(x0, z.x); x1 = Math.max(x1, z.x + z.w); y0 = Math.min(y0, z.y); y1 = Math.max(y1, z.y + z.h); }
  // el tono del cielo: suave, que no tape agujas ni pelee con los rojos
  if (o.tono) { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.35; ctx.fillStyle = o.tono; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
  // la nube: el vidrio se apaga mientras la atravesas
  if (o.nube > 0.01) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.55 * o.nube; ctx.fillStyle = '#7d868c'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
  // el reflejo: cruza en diagonal; con el alabeo se corre de lado a lado y se inclina
  if (o.sol > 0.01 && o.nube < 0.95) {
    const ancho = x1 - x0, cx = x0 + ancho * (0.5 + Math.max(-0.6, Math.min(0.6, (o.bank || 0) * 0.9 + (o.x || 0) * 0.25)));
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.17 * o.sol * (1 - o.nube);
    ctx.translate(cx, (y0 + y1) / 2); ctx.rotate(-0.5 + (o.bank || 0) * 0.3);
    const L = (y1 - y0) * 3 + 40;
    ctx.drawImage(reflejo, -20, -L / 2, 40, L);
  }
  ctx.restore();
}

// ---------- 3. EN PIXEL DE MUNDO ----------
/** Un rectangulo de la transformacion actual, pasado a pixeles del buffer y pegado a la grilla del mundo. */
function aGrilla(x, y, w, h) {
  const m = ctx.getTransform(), k = cv.width / W, sn = v => Math.round(v / k) * k;
  const ax = m.a * x + m.e, ay = m.d * y + m.f, bx = m.a * (x + w) + m.e, by = m.d * (y + h) + m.f;
  return { x0: sn(Math.min(ax, bx)), y0: sn(Math.min(ay, by)), x1: sn(Math.max(ax, bx)), y1: sn(Math.max(ay, by)), k };
}
/** EL MARCO DE PIXEL: borde de un pixel de mundo con las esquinas cortadas, luz arriba y sombra abajo, sin suavizado.
 *  `o` = { fondo, fondoA, borde, bordeA, luz, sombra }. Respeta el clip que haya. */
export function marcoPixel(x, y, w, h, o) {
  const { x0, y0, x1, y1, k } = aGrilla(x, y, w, h), ga = ctx.globalAlpha, an = x1 - x0, al = y1 - y0;
  if (an < 3 * k || al < 3 * k) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (o.fondo) { ctx.globalAlpha = ga * (o.fondoA ?? 1); ctx.fillStyle = o.fondo; ctx.fillRect(x0 + k, y0 + k, an - 2 * k, al - 2 * k); }
  ctx.globalAlpha = ga * (o.bordeA ?? 1); ctx.fillStyle = o.borde;
  ctx.fillRect(x0 + k, y0, an - 2 * k, k); ctx.fillRect(x0 + k, y1 - k, an - 2 * k, k);
  ctx.fillRect(x0, y0 + k, k, al - 2 * k); ctx.fillRect(x1 - k, y0 + k, k, al - 2 * k);
  if (o.luz) { ctx.fillStyle = o.luz; ctx.fillRect(x0 + k, y0 + k, an - 2 * k, k); }
  if (o.sombra) { ctx.fillStyle = o.sombra; ctx.fillRect(x0 + k, y1 - 2 * k, an - 2 * k, k); }
  ctx.restore();
}
/** Una imagen bajada a pixeles de mundo, con el alfa en escalones (`pasos`: 1 = recortada, sin medias tintas), horneada
 *  una vez por `clave`. La dibuja pegada a la grilla con su esquina en (x, y) y de w × h (transformacion actual). */
const PIXELADOS = new Map();
export const MIRA_CUBRE = { n: 5 };   // cuantos de los 16 puntos del bloque tiene que cubrir la mira para que el pixel se prenda
export function pegarPixel(clave, src, sx, sy, sw, sh, x, y, w, h, pasos = 1) {
  const { x0, y0, x1, y1, k } = aGrilla(x, y, w, h), nw = Math.max(1, (x1 - x0) / k), nh = Math.max(1, (y1 - y0) / k);
  const key = clave + '|' + nw + 'x' + nh + '|' + pasos + '|' + MIRA_CUBRE.n;
  let c = PIXELADOS.get(key);
  if (!c) {
    c = document.createElement('canvas'); c.width = nw; c.height = nh;
    const g = c.getContext('2d');
    if (pasos <= 1) {
      // RECORTADA (la mira): se baja a 4 veces el tamaño y cada pixel de mundo toma lo MAS fuerte de su bloque de 4 × 4 —
      // promediando, las lineas finas de la mira se perdian y quedaban solo las esquinas
      const Q = 4, t = document.createElement('canvas'); t.width = nw * Q; t.height = nh * Q;
      const tg = t.getContext('2d'); tg.imageSmoothingEnabled = true; tg.imageSmoothingQuality = 'high';
      tg.drawImage(src, sx, sy, sw, sh, 0, 0, t.width, t.height);
      const d0 = tg.getImageData(0, 0, t.width, t.height).data, im = g.createImageData(nw, nh), d = im.data;   // (lienzos aparte: el del juego no se lee nunca)
      for (let py = 0; py < nh; py++) for (let px = 0; px < nw; px++) {
        let best = -1, bi = 0, cub = 0;
        for (let j = 0; j < Q; j++) for (let i = 0; i < Q; i++) { const o = ((py * Q + j) * t.width + px * Q + i) * 4; if (d0[o + 3] > 100) cub++; if (d0[o + 3] > best) { best = d0[o + 3]; bi = o; } }
        const o = (py * nw + px) * 4;
        if (cub >= MIRA_CUBRE.n) { d[o] = d0[bi]; d[o + 1] = d0[bi + 1]; d[o + 2] = d0[bi + 2]; d[o + 3] = 255; }
      }
      g.putImageData(im, 0, 0);
    } else {
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(src, sx, sy, sw, sh, 0, 0, nw, nh);
      const im = g.getImageData(0, 0, nw, nh), d = im.data;   // (un lienzo aparte: el del juego no se lee nunca)
      for (let i = 3; i < d.length; i += 4) d[i] = Math.round(Math.min(1, d[i] / 255 * 1.15) * pasos) / pasos * 255;   // el halo, en escalones
      g.putImageData(im, 0, 0);
    }
    if (PIXELADOS.size > 200) PIXELADOS.clear();
    PIXELADOS.set(key, c);
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c, x0, y0, nw * k, nh * k);
  ctx.restore();
}
