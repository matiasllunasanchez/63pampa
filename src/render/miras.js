// MIRAS: la hoja assets/miras.webp — 9 miras en grilla 3x3, verdes sobre transparente.
//
// Vive suelto (y no dentro de render/plane.js) porque lo usan DOS lados: el avion, que dibuja la
// mira en vuelo, y el menu de configuracion, que muestra una vista previa de la elegida.
//
// Se TIÑE una sola vez al cargar (source-in: conserva el alfa del dibujo y le cambia el color), asi
// que el verde del asset no manda — la mira sale en el acento del juego y no desentona con el HUD.

import { ctx, SC } from './ctx.js';
import { P } from '../data/palette.js';
import { upgrade } from '../core/upgrade.js';
import { miraNueva, pegoAhora, MIRA_BASE } from './mira_nueva.js';

// Recuadros MEDIDOS al pixel sobre el contenido real de cada celda. No son tercios exactos: cada
// celda de la hoja tiene distinto aire alrededor, y cortar a 626/3 las dejaba descentradas.
const BOX = [
  { sx: 35, sy: 27, sw: 156, sh: 156 }, { sx: 236, sy: 28, sw: 154, sh: 154 }, { sx: 455, sy: 42, sw: 127, sh: 127 },
  { sx: 49, sy: 240, sw: 128, sh: 127 }, { sx: 237, sy: 228, sw: 152, sh: 152 }, { sx: 441, sy: 226, sw: 155, sh: 156 },
  { sx: 49, sy: 441, sw: 128, sh: 127 }, { sx: 237, sy: 429, sw: 152, sh: 152 }, { sx: 456, sy: 439, sw: 126, sh: 132 },
];

export const MIRA_COUNT = BOX.length;
export const MIRA_IDS = BOX.map((_, i) => i + 1);   // 1..9 — lo que se guarda en cfg.mira

// EL TEÑIDO, UNA VEZ POR COLOR. Era uno solo (el acento) hasta que la SUELTA pidio la misma mira
// en verde encima del buque (26/9/2026): ahora la hoja cruda se guarda y cada color se hornea la
// primera vez que se pide, no en cada cuadro. Son dos o tres canvas de 626 px en toda la partida.
const SHEET = { img: new Image(), ready: false, crudo: null, tintes: {} };
SHEET.img.onload = () => {
  const c = document.createElement('canvas');
  c.width = SHEET.img.naturalWidth; c.height = SHEET.img.naturalHeight;
  c.getContext('2d').drawImage(SHEET.img, 0, 0);
  SHEET.crudo = c; SHEET.ready = true;
};
SHEET.img.src = '../assets/ui/miras.webp';

/** La hoja teñida de `col`, horneada la primera vez. `source-in` conserva el alfa del dibujo y le
 *  cambia el color, asi que el verde del asset no manda. */
function hoja(col) {
  if (SHEET.tintes[col]) return SHEET.tintes[col];
  const o = SHEET.crudo, c = document.createElement('canvas');
  c.width = o.width; c.height = o.height;
  const x = c.getContext('2d');
  x.drawImage(o, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
  SHEET.tintes[col] = c;
  return c;
}

/** Con UPGRADE (render/mira_nueva.js): la base se dibuja con codigo; las otras ocho, de esta hoja, estampadas al tamaño justo. */
const lista = id => (id | 0) === MIRA_BASE || SHEET.ready && !!SHEET.crudo;
const sello = id => (x, C, u, e) => {
  const b = BOX[Math.max(0, Math.min(BOX.length - 1, (id | 0) - 1))], h = u * b.sh / b.sw, o = hoja(x.fillStyle); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  for (const [i, j] of e ? [[-e, 0], [e, 0], [0, -e], [0, e]] : [[0, 0]]) x.drawImage(o, b.sx, b.sy, b.sw, b.sh, C - u / 2 + i, C - h / 2 + j, u, h);
};

/** LA MIRA CON HALO (19/12): la misma, teñida de `col` y con su resplandor, horneada una vez por mira, tamaño y color. */
const BRILLAN = {}, HALO_AIRE = 9;
export function drawMiraBrillo(id, cx, cy, size, alpha, col, nucleo = col) {
  if (upgrade('mira') && lista(id)) return miraNueva(id, cx, cy, size, alpha, col, { nucleo, brillo: true, sello: sello(id) });
  if (!SHEET.ready || !SHEET.crudo) return false;
  const b = BOX[Math.max(0, Math.min(BOX.length - 1, (id | 0) - 1))], h = size * b.sh / b.sw, key = [id, size, col, nucleo].join('|');
  let c = BRILLAN[key];
  if (!c) {
    const x = (c = BRILLAN[key] = document.createElement('canvas')).getContext('2d');
    c.width = Math.ceil((size + HALO_AIRE * 2) * SC); c.height = Math.ceil((h + HALO_AIRE * 2) * SC);
    const pinta = o => x.drawImage(o, b.sx, b.sy, b.sw, b.sh, HALO_AIRE * SC, HALO_AIRE * SC, size * SC, h * SC);
    // un filo oscuro (contra el cielo claro y el fuego), el resplandor y la mira encima
    x.globalAlpha = 0.8; x.shadowColor = col; x.shadowBlur = 5 * SC; pinta(hoja(col));
    x.globalAlpha = 1; x.shadowColor = '#1a0000'; x.shadowBlur = 1.5 * SC; pinta(hoja(col)); pinta(hoja(col));
    x.shadowBlur = 0; pinta(hoja(nucleo)); pinta(hoja(nucleo));
  }
  ctx.save(); ctx.globalAlpha *= alpha; ctx.imageSmoothingEnabled = true;
  ctx.drawImage(c, cx - size / 2 - HALO_AIRE, cy - h / 2 - HALO_AIRE, c.width / SC, c.height / SC);
  ctx.restore();
  return true;
}

/** Dibuja la mira `id` (1..9) centrada en (cx, cy) con `size` de lado. `col` la tiñe de otro color
 *  (por defecto, el acento del juego). Devuelve false si la hoja todavia no cargo, para que quien
 *  llama pueda pintar su propio fallback. */
export function drawMira(id, cx, cy, size, alpha, col, pego = 0) {
  if (upgrade('mira') && lista(id)) return miraNueva(id | 0 || MIRA_BASE, cx, cy, size, alpha == null ? 1 : alpha, col || P.accent, { sello: sello(id), pego });
  if (!SHEET.ready || !SHEET.crudo) return false;
  const tint = hoja(col || P.accent);
  const b = BOX[Math.max(0, Math.min(BOX.length - 1, (id | 0) - 1))];
  const h = size * b.sh / b.sw;
  const sm = ctx.imageSmoothingEnabled;
  ctx.globalAlpha = alpha == null ? 1 : alpha;
  ctx.imageSmoothingEnabled = true;   // se baja de ~150px a ~17: el suavizado lee mucho mejor
  ctx.drawImage(tint, b.sx, b.sy, b.sw, b.sh, cx - size / 2, cy - h / 2, size, h);
  ctx.globalAlpha = 1;
  ctx.imageSmoothingEnabled = sm;
  return true;
}

/** LA MIRA DEL SUPER ETENDARD (22/12, el autor: "cambiar el color de la mira del superetendard a verde y lamitad mas chica"; "el
 *  super etendard en mision de libro de vuelo tiene mira de skyhawk"): cuatro esquinas rectas, verdes, dibujadas con codigo. Es
 *  la de vuelo en TODOS los modos (`miraVuelo`) y la del blanco enganchado (render/blanco.js `miraLock`). Sin enganchar lleva un
 *  punto en el centro; enganchada (`fija`), cuatro esquinas chicas adentro. Todo cae en pixeles enteros del buffer. */
export const VERDE_LOCK = '#7dff6a';
export function miraEsquinas(cx, cy, lado, alfa, fija) {
  const q = v => Math.max(1, Math.round(v * SC)) / SC, x0 = Math.round(cx * SC) / SC, y0 = Math.round(cy * SC) / SC, f = 1 / SC, a0 = ctx.globalAlpha;
  const esquinas = (m, largo, g, o) => {
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const x = x0 + sx * m, y = y0 + sy * m;               // la punta de la esquina; los trazos van hacia adentro
      ctx.fillRect((sx < 0 ? x : x - largo) - o, (sy < 0 ? y : y - g) - o, largo + o * 2, g + o * 2);
      ctx.fillRect((sx < 0 ? x : x - g) - o, (sy < 0 ? y : y - largo) - o, g + o * 2, largo + o * 2);
    }
  };
  const p = q(0.5);   // (medio lado del punto: no crece con la mira)
  for (const [col, a, o] of [['#06140a', 0.55, f], [VERDE_LOCK, 1, 0]]) {
    ctx.globalAlpha = a0 * alfa * a; ctx.fillStyle = col;
    if (fija) { esquinas(q(lado / 2), q(lado * 0.38), q(lado * 0.075), o); esquinas(q(lado * 0.19), q(lado * 0.11), q(lado * 0.035), o); }
    else { esquinas(q(lado / 2), q(lado * 0.27), q(0.7), o); ctx.fillRect(x0 - p - o, y0 - p - o, (p + o) * 2, (p + o) * 2); }
  }
  ctx.globalAlpha = a0;
}

/** LA MIRA DE VUELO del avion `key`: el Super Etendard lleva la suya; los demas, la de OPCIONES. */
export function miraVuelo(key, id, cx, cy, size, alpha) {
  if (key !== 'supere') return drawMira(id, cx, cy, size, alpha, undefined, upgrade('mira') ? pegoAhora() : 0);
  miraEsquinas(cx, cy, SE_BASE + size * SE_CRECE, alpha, false);
  return true;
}
// quieta mide lo mismo que la redonda (8,5); con el mouse, 13 y no 17: un cuadrado de 17 tapaba mas que el circulo y se comia la del enganche (11)
const SE_BASE = 4, SE_CRECE = 0.53;
