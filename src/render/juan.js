// JUAN CUENTA LAS NOTAS HISTORICAS (18/12, el autor via DEMO: "todas las notas historicas las dice Juan", con su cara chica).
// UN solo dibujo para todos lados —la ficha del derribado, la historia de las cartas en el album, LO QUE PASÓ del libro—: la
// cara a la izquierda y su nombre abajo. Quien es y que cara lleva: data/libro_mapa.js JUAN. Mientras no exista
// assets/portraits/<cara>.png sale la silueta de siempre (render/retratos.js), y el dia que exista aparece en todos a la vez.
import { ctx } from './ctx.js';
import { P } from '../data/palette.js';
import { JUAN } from '../data/libro_mapa.js';
import { busto } from './retratos.js';

const NOMBRE = 7, AIRE = 5;   // el renglon del nombre, y lo que separa la cara del texto
/** Lo que ocupa la cara de `lado` px con su nombre. */
export const altoJuan = lado => lado + NOMBRE;
export const anchoJuan = lado => lado + AIRE;
/** La cara de Juan, de `lado` px, con la esquina en (x, y). */
export function caraJuan(x, y, lado, col = P.accent) {
  ctx.save();
  ctx.shadowColor = 'transparent';
  busto(JUAN.cara, x, y, lado);
  ctx.globalAlpha *= 0.7; ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, lado - 1, lado - 1);
  ctx.globalAlpha /= 0.7;
  ctx.font = 'bold 5px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = col;
  ctx.fillText(JUAN.quien, x + lado / 2, y + lado + 5.5);
  ctx.restore();
}
/** Parte `txt` con la fuente ACTIVA dejandole lugar a la cara: los primeros `n` renglones, corridos a su derecha; los que
 *  siguen, del ancho entero. Devuelve [{ t, dx }]. */
export function renglonesJuan(txt, ancho, lado, n) {
  const out = [], dx = () => (out.length < n ? anchoJuan(lado) : 0); let line = '';
  for (const w of String(txt || '').split(' ')) {
    const prueba = line ? line + ' ' + w : w;
    if (line && ctx.measureText(prueba).width > ancho - dx()) { out.push({ t: line, dx: dx() }); line = w; } else line = prueba;
  }
  if (line) out.push({ t: line, dx: dx() });
  return out;
}
