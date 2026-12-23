// EL ESTILO COMUN DE LAS PANTALLAS (22/12, el autor: "Sí, esa"): el TITULO con la letra del logo y la INSIGNIA de lo elegido.
// Cada mundo pone su material (la foto, el papel); estas dos piezas son iguales en todos. Medidas y porques:
// docs/proyecto/PROPUESTA_ESTILO_22-12.md. Sin sombras: si algo no se lee, se oscurece el fondo.
import { ctx, titleFont, labelFont, menuFont, fuenteCruda, tinta } from './ctx.js';
import { UI } from '../data/palette.js';

// EL LOGO ES MAS GORDO Y MAS ABIERTO que Kirana al natural (22/12, el autor: "¿es necesaria la sombra en los textos PAUSA y
// demas? porque difieren del titulo"). Medido sobre el SVG: con este trazo y este aire, la letra queda igual a la del logo; el
// trazo agranda la altura, y ALTO la devuelve al cuerpo pedido.
export const TRAZO = 0.0536, AIRE = 0.1657, ALTO = 1.067;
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

// ---------- EL TAMAÑO DE LA LETRA DE LOS MENUS (22/12, el autor: "mantener el tamaño de la letra del menu inicial en el resto de los
// menues") ----------
// UN SOLO LUGAR: el nombre de una opcion y su renglon chico, del tamaño del menu principal en TODOS los menus. Lo que no entra se parte
// en renglones o se desliza: no se achica. A maquina, el numero es otro y el ALTO el mismo (Special Elite es mas petisa: la mayuscula
// mide 0,69 del cuerpo contra 0,72 de la del menu, y la minuscula 0,48 contra 0,54).
export const LETRA = { nombre: 8, detalle: 7 }, LETRA_MAQ = { nombre: 8.35, detalle: 7.9 };
const K_ROTULO = 0.96;   // (labelFont dibuja al 96 % de lo que se le pide: ctx.js FAMILIAS)
export const letraNombre = () => menuFont(LETRA.nombre), letraDetalle = () => menuFont(LETRA.detalle);
/** Las mismas dos medidas en la letra fina de los rotulos: las pestañas y los conmutadores, y las aclaraciones. (`k`: U en la grilla de diseño.) */
export const letraPestania = (k = 1) => labelFont(LETRA.nombre / K_ROTULO / k), letraNota = () => labelFont(LETRA.detalle / K_ROTULO);
export const maqNombre = () => maquina(LETRA_MAQ.nombre), maqDetalle = () => maquina(LETRA_MAQ.detalle);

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
export const FILA_L = 27, RENGLON = 9;
const CHICA_Y = 10;
export const chica = s => String(s).replace(/  ·  /g, ' · ');
/** El renglon chico de una fila, partido para entrar en `max` SIN ACHICAR LA LETRA (22/12): primero en el ultimo « · » que deje entrar
 *  las dos partes; si no hay, por palabras. `parte`: en dos aunque entre, para que una lista no mezcle filas de uno y de dos. */
export function renglonesChicos(s, max, parte = false) {
  s = chica(s || ''); if (!s) return [];
  ctx.font = maqDetalle();
  const entra1 = q => ctx.measureText(q).width <= max;
  const p = s.split(' · ');
  if (entra1(s) && !(parte && p.length > 2)) return [s];
  for (let k = p.length - 1; k > 0; k--) { const a = p.slice(0, k).join(' · '), b = p.slice(k).join(' · '); if (entra1(a) && entra1(b)) return [a, b]; }
  const out = [];
  for (const w of s.split(' ')) { const l = out.length ? out[out.length - 1] + ' ' + w : w; if (out.length && entra1(l)) out[out.length - 1] = l; else out.push(w); }
  return out;
}
/** Lo que ocupa una fila cuyo renglon chico lleva `n` renglones. */
export const altoFila = n => FILA_L + Math.max(0, n - 1) * RENGLON;
/** UNA FILA: el nombre a maquina (con la insignia si esta elegida) y, debajo, sus renglones chicos (`lineas`, de renglonesChicos). */
export function filaMaquina({ x, y, ancho, nombre, lineas = [], on, col }) {
  ctx.textAlign = 'left';
  if (on) insignia(x, y, ancho, col);
  entra(nombre, x, y, maquina, LETRA_MAQ.nombre, ancho, col);
  lineas.forEach((l, i) => { ctx.font = maqDetalle(); tinta(l, x, y + CHICA_Y + i * RENGLON, on ? UI.tinta : UI.tintaBaja, l.length); });
}
/** EL ROTULO DE UNA PARTE de la hoja, con su raya. */
export function rotuloParte(txt, x, y, ancho) {
  ctx.textAlign = 'left'; ctx.fillStyle = UI.tintaBaja; ctx.font = labelFont(9); ctx.fillText(txt, x, y);
  const xh = x + ctx.measureText(txt).width + 6; ctx.fillStyle = UI.renglon; ctx.fillRect(xh, y - 3.3, x + ancho - xh, 0.6);
}
