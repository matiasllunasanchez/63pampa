// EL ESTILO COMUN DE LAS PANTALLAS (22/12, el autor: "Sí, esa"): el TITULO con la letra del logo y la INSIGNIA de lo elegido.
// Cada mundo pone su material (la foto, el papel); estas dos piezas son iguales en todos. Medidas y porques:
// docs/proyecto/PROPUESTA_ESTILO_22-12.md. Sin sombras: si algo no se lee, se oscurece el fondo.
import { ctx, titleFont, labelFont, fuenteCruda, tinta } from './ctx.js';
import { UI } from '../data/palette.js';

// EL LOGO ES MAS GORDO Y MAS ABIERTO que Kirana al natural (22/12, el autor: "¿es necesaria la sombra en los textos PAUSA y
// demas? porque difieren del titulo"). Medido sobre el SVG: con este trazo y este aire, la letra queda igual a la del logo; el
// trazo agranda la altura, y ALTO la devuelve al cuerpo pedido.
const TRAZO = 0.0536, AIRE = 0.1657, ALTO = 1.067;
function letraLogo(size) { const z = size / ALTO; ctx.font = titleFont(z); ctx.letterSpacing = z * AIRE + 'px'; return z; }
/** El ancho que ocupa `txt` como titulo (sin el aire que sobra despues de la ultima letra). */
export function anchoTitulo(txt, size) {
  const z = letraLogo(size), w = ctx.measureText(txt).width - z * AIRE;
  ctx.letterSpacing = '0px';
  return w;
}
/** UN TITULO como el logo: color plano, sin sombra. `x` es el borde o el centro, segun `align`. */
export function tituloLogo(txt, x, y, size, col, align = 'left') {
  const w = anchoTitulo(txt, size), x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.save();
  const z = letraLogo(size);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ctx.strokeStyle = col; ctx.lineWidth = z * TRAZO; ctx.lineJoin = 'miter'; ctx.miterLimit = 4;
  ctx.fillText(txt, x0, y); ctx.strokeText(txt, x0, y);
  ctx.letterSpacing = '0px';
  ctx.restore();
  return w;
}

export function estrellita(cx, cy, col) {
  const r = 3.4;
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.42 : r;
    ctx.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q);
  }
  ctx.closePath(); ctx.fill();
}
/** LA INSIGNIA de lo elegido: la estrella a la izquierda del nombre y la linea debajo, de `ancho`. (`x`, `y`) = donde empieza el nombre. */
export function insignia(x, y, ancho, col) {
  estrellita(x - 8, y - 2.9, col);
  ctx.fillRect(x, y + 2.75, ancho, 0.75);
}
/** La de una lista CENTRADA en `cx` (22/12, el autor: "si esta centrado pone 2 estrellas a los extremos"). */
export function insigniaCentrada(cx, y, ancho, col) {
  insignia(cx - ancho / 2, y, ancho, col);
  estrellita(cx + ancho / 2 + 8, y - 2.9, col);
}

// ---------- LAS LISTAS A MAQUINA (22/12): el LIBRO DE VUELO y la eleccion de escuadrilla ----------
export const maquina = px => fuenteCruda('SpecialElite', px);
/** Escribe `s` en `max` px, achicando la letra si hace falta. Con `tin`, en tinta sobre el papel. */
export function entra(s, x, y, fuente, px, max, tin = null) {
  ctx.font = fuente(px);
  while (px > 5 && ctx.measureText(s).width > max) { px -= 0.25; ctx.font = fuente(px); }
  if (tin) tinta(s, x, y, tin, s.length); else ctx.fillText(s, x, y);
}
// el renglon chico va pegado a SU nombre y lejos del que sigue (22/12, el autor, en el menu principal: "se junta demasiado con el texto de abajo")
export const FILA_L = 27;
const CHICA_Y = 10, CHICA_PX = 7.5;
export const chica = s => String(s).replace(/  ·  /g, ' · ');
/** El cuerpo de los renglones chicos de una lista: TODOS EL MISMO, el que deja entrar al mas largo. */
export function cuerpoChica(textos, max) {
  ctx.font = maquina(CHICA_PX);
  return Math.min(CHICA_PX, CHICA_PX * max / Math.max(1, ...textos.map(s => ctx.measureText(chica(s)).width)));
}
/** UNA FILA: el nombre a maquina (con la insignia si esta elegida) y, debajo, su renglon chico. */
export function filaMaquina({ x, y, ancho, nombre, desc, on, col, px = 8.5, pxChica = CHICA_PX }) {
  ctx.textAlign = 'left';
  if (on) insignia(x, y, ancho, col);
  entra(nombre, x, y, maquina, px, ancho, col);
  if (desc) entra(chica(desc), x, y + CHICA_Y, maquina, pxChica, ancho, on ? UI.tinta : UI.tintaBaja);
}
/** EL ROTULO DE UNA PARTE de la hoja, con su raya. */
export function rotuloParte(txt, x, y, ancho) {
  ctx.textAlign = 'left'; ctx.fillStyle = UI.tintaBaja; ctx.font = labelFont(9); ctx.fillText(txt, x, y);
  const xh = x + ctx.measureText(txt).width + 6; ctx.fillStyle = UI.renglon; ctx.fillRect(xh, y - 3.3, x + ancho - xh, 0.6);
}
