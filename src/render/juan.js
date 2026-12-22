// JUAN CUENTA LAS NOTAS HISTORICAS (18/12, el autor via DEMO: "todas las notas historicas las dice Juan", con su cara chica).
// UN solo dibujo para todos lados —la ficha del derribado, la historia de las cartas en el album, LO QUE PASÓ del libro—: la
// cara a la izquierda y su nombre abajo. Quien es y que cara lleva: data/libro_mapa.js JUAN. Mientras no exista
// assets/portraits/<cara>.png sale la silueta de siempre (render/retratos.js), y el dia que exista aparece en todos a la vez.
import { ctx } from './ctx.js';
import { P } from '../data/palette.js';
import { JUAN } from '../data/libro_mapa.js';
import { busto } from './retratos.js';

// (21/12, el autor via DEMO: "el espacio entre el nombre y el texto de abajo tiene qe ser el mismo qe hay a la derecha, y el nombre mas
// chico"): el nombre en 3,5 (era 5) y su renglon de 7 a 4,5; AIRE es lo que separa la cara del texto a la derecha Y el nombre del
// primer renglon de abajo
export const NOMBRE = 4.5, AIRE = 5;
/** Lo que ocupa la cara de `lado` px con su nombre. */
export const altoJuan = lado => lado + NOMBRE;
export const anchoJuan = lado => lado + AIRE;
/** La cara de Juan, de `lado` px, con la esquina en (x, y). */
export function caraJuan(x, y, lado, col = P.acento) {
  ctx.save();
  ctx.shadowColor = 'transparent';
  busto(JUAN.cara + '_hablando', x, y, lado);   // (21/12, el autor: "cambia a juan en la descripciones como si estuviese hablando")
  ctx.globalAlpha *= 0.7; ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, lado - 1, lado - 1);
  ctx.globalAlpha /= 0.7;
  ctx.font = 'bold 3.5px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = col;
  ctx.fillText(JUAN.quien, x + lado / 2, y + lado + NOMBRE);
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
/** El texto que rodea a Juan con la letra ACTIVA, la cara arriba a la izquierda a `subeCara` arriba del primer renglon (base en 0):
 *  `n` = cuantos renglones van al costado de la cara (su parte de arriba cae al lado de cara + nombre) y `dy` = cuanto se corren los
 *  que siguen para que entre el nombre y el primero de abajo haya justo AIRE, como entre la cara y el texto. */
export function juanAlLado(lado, paso, subeCara) {
  const asc = ctx.measureText('Hd').actualBoundingBoxAscent || paso * 0.6, pie = lado + NOMBRE - subeCara;
  const n = Math.max(1, Math.ceil((pie + asc) / paso));
  return { n, dy: pie + AIRE + asc - n * paso };
}
