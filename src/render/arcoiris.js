// EL ARCOIRIS (6/12, el autor: "metamos ARCOIRIS en el ambiente con las nubes y demas… naturalmente acorde"). Cuando y
// donde lo decide systems/arcoiris.js; game.js lo dibuja despues de las nubes del fondo y antes de las sierras (los pies
// del arco quedan detras de los cerros).
//
// PIXEL ART HORNEADO: el arco se pinta UNA vez, pixel por pixel, en un lienzo aparte (bandas de 2 px — rojo afuera,
// violeta adentro —, el secundario tenue y al reves, y el cielo de adentro apenas mas claro), con la opacidad en cuatro
// escalones tramados (Bayer 4×4) como las nubes de render/nubes_altas.js. Cada cuadro es un drawImage. No se lee nunca
// el lienzo del juego. La lluvia no cubre todo el cielo: el arco va y viene a lo largo (mas fuerte en los pies).
import { ctx, HOR } from './ctx.js';
import { ARCOIRIS } from '../data/vientos.js';

const BANDAS = [[232, 69, 60], [242, 154, 58], [246, 226, 90], [108, 198, 90], [74, 143, 224], [138, 90, 208]];
const BW = 2;   // px por banda
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
let lienzo = null, de = '';

/** El arco de radio `r`, con el centro `dy` px debajo del horizonte: solo lo que queda arriba del horizonte. */
function hornear(r, dy, sem) {
  const clave = r + '/' + dy + '/' + sem;
  if (lienzo && de === clave) return lienzo;
  de = clave;
  const r2 = Math.round(r * 1.27), C = r2 + 6 * BW + 2, w = 2 * C, h = Math.max(1, C - dy);
  if (!lienzo) lienzo = document.createElement('canvas');
  lienzo.width = w; lienzo.height = h;
  const g = lienzo.getContext('2d'), img = g.createImageData(w, h), D = img.data;
  const s1 = (sem % 97) / 15, s2 = (sem % 53) / 9;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = x + 0.5 - C, dyy = C - (y + 0.5), d = Math.hypot(dx, dyy);
    let col = null, a = 0;
    const i1 = Math.floor((r - d) / BW), i2 = Math.floor((d - r2) / BW);
    if (i1 >= 0 && i1 < 6) { col = BANDAS[i1]; a = ARCOIRIS.ALFA; }
    else if (i2 >= 0 && i2 < 6) { col = BANDAS[5 - i2]; a = ARCOIRIS.ALFA2; }
    else if (d < r - 6 * BW && d > r - 6 * BW - 26) { col = [255, 252, 240]; a = 0.07 * (1 - (r - 6 * BW - d) / 26); }
    if (!col) continue;
    // LA LLUVIA NO ESTA EN TODOS LADOS: a lo largo del arco se apaga y se prende (dos ondas lentas), y es mas fuerte abajo
    const th = Math.atan2(dyy, Math.abs(dx));   // 0 en el horizonte, PI/2 arriba
    const m = Math.max(0, Math.min(1, 0.62 + 0.3 * Math.sin(th * 5 + s1 + (dx < 0 ? 2 : 0)) + 0.22 * Math.sin(th * 11 + s2)));
    const u = (a * m * (0.55 + 0.45 * Math.cos(th))) / ARCOIRIS.ALFA;   // 0..1 respecto del maximo
    const q = Math.floor(u * 4 + BAYER[(y & 3) * 4 + (x & 3)] / 16) / 4;
    if (q <= 0) continue;
    const o = (y * w + x) * 4;
    D[o] = col[0]; D[o + 1] = col[1]; D[o + 2] = col[2]; D[o + 3] = Math.round(255 * Math.min(1, q * ARCOIRIS.ALFA));
  }
  g.putImageData(img, 0, 0);
  lienzo.C = C;
  return lienzo;
}

/** El arco (systems/arcoiris.js `actual`, con su `k`) con el centro en la columna `cx` de pantalla; `k` ya trae todo lo
 *  que lo apaga (sol tapado, arriba de las nubes). */
export function drawArcoiris(arco, cx, k) {
  if (!arco || !(k > 0.01)) return;
  const L = hornear(arco.r, arco.dy, arco.sem);
  ctx.save();
  ctx.globalAlpha = Math.min(1, k);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(L, Math.round(cx - L.C), HOR + arco.dy - L.C);
  ctx.restore();
}
