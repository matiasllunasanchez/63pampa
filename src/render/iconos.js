// EL DIBUJO DE UN ICONO DEL TABLERO. La tabla de que hay y que letra lo reemplaza mientras tanto
// vive en data/iconos.js; aca solo se dibuja.
import { ctx, U, SC_BASE } from './ctx.js';
import { ICONOS } from '../data/iconos.js';
import { ICONOS_FINOS, ICONOS_FINOS_PAL } from '../data/iconos_finos.js';

// LOS ICONOS FINOS (9/10, tools/iconos_finos.py): los de los relojes del tablero, en PIXELES REALES
// —un tercio del de diseño— dibujados como las balas del cañon: luz de arriba, sombra abajo y el borde
// en un tono oscuro del mismo color. Se dibujan en lugar del de pixeles (`pix`) cuando existen, en el
// mismo lugar y centrados igual, asi que nadie que llame cambia. Solo en la grilla de DISEÑO (el
// tablero): ahi un tercio cae justo en el pixel real.
const FINO = 1 / (U * SC_BASE);   // (el pixel del dibujo: un tercio de unidad, con cualquier nitidez)
const HUECO = '#0a0e11';                    // lo calado: el fondo de la placa
const TONOS = new Map();
/** Los tonos de un color '#rgb' o '#rrggbb' (con o sin alfa), con las letras de las balas del cañon
 *  (data/iconos.js): `{ g: el color, h: su luz, s: su sombra, o: su borde, x: hueco }`. Se cachean:
 *  son pocos colores y se piden cada cuadro. */
export function tonos(col) {
  let t = TONOS.get(col);
  if (t) return t;
  let h = String(col).replace('#', '');
  if (h.length === 3 || h.length === 4) h = h.split('').map(c => c + c).join('');
  const rgb = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) || 0);
  const mez = (a, k) => '#' + rgb.map(v => Math.round(v + (a - v) * k).toString(16).padStart(2, '0')).join('');
  t = { g: col, h: mez(255, 0.45), s: mez(0, 0.3), o: mez(0, 0.62), x: HUECO };
  // los OTROS MATERIALES (mayusculas: las aletas, las fajas y la espoleta de la bomba) caen en los
  // mismos tres tonos — asi se dibuja en un solo color sin perder la forma (`mono`)
  for (const [a, b, c] of ['ABC', 'DEF', 'JKL']) { t[a] = t.h; t[b] = t.g; t[c] = t.s; }
  TONOS.set(col, t);
  return t;
}
/** Un icono fino centrado en (cx, cy) de DISEÑO, con la paleta `pal` (ver `tonos`). Junta los pixeles
 *  seguidos del mismo color de cada fila en un solo rectangulo. */
// (28/11, PLAN_OPTIMIZACION P4) LOS TRAMOS DE CADA ICONO se arman una vez (fila, columna, largo, letra) y se guardan:
// antes se recorria el dibujo letra por letra en cada cuadro. Mismos rectangulos, en el mismo orden.
const TRAMOS = new WeakMap();
function tramosDe(filas) {
  let t = TRAMOS.get(filas);
  if (t) return t;
  t = [];
  const w = filas[0].length;
  for (let j = 0; j < filas.length; j++) {
    const f = filas[j];
    for (let i = 0; i < w;) {
      const c = f[i]; let k = i + 1;
      while (k < w && f[k] === c) k++;
      if (c !== '.') t.push(j, i, k - i, c);
      i = k;
    }
  }
  TRAMOS.set(filas, t);
  return t;
}
function iconoFino(cx, cy, filas, pal) {
  const w = filas[0].length, h = filas.length;
  const x0 = Math.round(cx / FINO - w / 2) * FINO, y0 = Math.round(cy / FINO - h / 2) * FINO;
  const t = tramosDe(filas);
  for (let n = 0; n < t.length; n += 4) {
    ctx.fillStyle = pal[t[n + 3]]; ctx.fillRect(x0 + t[n + 1] * FINO, y0 + t[n] * FINO, t[n + 2] * FINO, FINO);
  }
}

const IMGS = new Map();

function img(png) {
  let e = IMGS.get(png);
  if (!e) {
    e = { img: new Image(), ok: false };
    e.img.onload = () => { e.ok = true; };
    e.img.src = '../assets/hud/' + png;
    IMGS.set(png, e);
  }
  return e.ok ? e.img : null;
}

/** Dibuja el icono `nombre` CENTRADO en (cx, cy) y a su tamaño natural: el PNG si lo hay, si no su
 *  dibujo en pixeles (`pix`), y si no la letra. `col` pinta los '#' y `col2` los '+'.
 *
 *  LOS ICONOS CON PALETA (`pal`: letra → color) se pintan con sus colores propios, salvo con `mono`:
 *  ahi TODO pixel que no sea '.' va en `col` — es como se apaga (vacio, bloqueado) o se prende de un
 *  color de señal (el verde de SOLTA) sin dibujar el icono dos veces. */
export function iconoEn(cx, cy, nombre, col, col2, mono) {
  const d = ICONOS[nombre];
  if (!d) return;
  const w = d.pix ? d.pix[0].length : 7, h = d.pix ? d.pix.length : 7;
  const x0 = Math.round(cx - (w - 1) / 2), y0 = Math.round(cy - (h - 1) / 2);
  const im = d.png ? img(d.png) : null;
  if (im) { ctx.drawImage(im, x0, y0, w, h); return; }
  // el FINO, centrado donde caeria el de pixeles (su centro es (cx, cy) + medio pixel). Los de colores
  // propios (la bomba) los usan salvo en `mono`, que es todo en `col` con su luz y su sombra
  if (ICONOS_FINOS[nombre]) {
    const propia = ICONOS_FINOS_PAL[nombre];
    iconoFino(cx + 0.5, cy + 0.5, ICONOS_FINOS[nombre], propia && !mono ? propia : tonos(col));
    return;
  }
  if (!d.pix) { icono(x0, y0, 7, nombre, col); return; }
  if (d.pal) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = d.pix[j][i];
      if (c === '.') continue;
      ctx.fillStyle = mono ? col : (d.pal[c] || col);
      ctx.fillRect(x0 + i, y0 + j, 1, 1);
    }
    return;
  }
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const c = d.pix[j][i];
      if (c !== '#' && c !== '+') continue;
      ctx.fillStyle = c === '+' ? (col2 || d.col2 || col) : col;
      ctx.fillRect(x0 + i, y0 + j, 1, 1);
    }
  }
}

/** Hasta donde llega LO PINTADO del icono `nombre` a cada lado del centro que se le pasa a iconoEn: `{ izq, der }`, en sus
 *  unidades. Los finos son mas anchos que los de pixeles y no quedan centrados: el que escribe al lado lo necesita. */
const BORDES = new Map();
export function bordeIcono(nombre) {
  let b = BORDES.get(nombre);
  if (b) return b;
  const d = ICONOS[nombre], fino = !(d && d.png) && ICONOS_FINOS[nombre], filas = fino || (d && d.pix);
  if (!filas) return { izq: 3.5, der: 3.5 };
  const w = filas[0].length, p = fino ? FINO : 1, x0 = fino ? 0.5 - w / 2 * FINO : Math.round(-(w - 1) / 2);
  let a = w, z = 0;
  for (const f of filas) for (let i = 0; i < w; i++) if (f[i] !== '.') { a = Math.min(a, i); z = Math.max(z, i + 1); }
  b = { izq: -(x0 + a * p), der: x0 + z * p };
  BORDES.set(nombre, b);
  return b;
}

/** Dibuja el icono `nombre` en un cuadrado de `lado`. Sin PNG todavia, dibuja su letra. */
export function icono(x, y, lado, nombre, col, col2) {
  const d = ICONOS[nombre];
  if (!d) return;
  if (d.pix && !d.png) { iconoEn(x + (lado - 1) / 2, y + (lado - 1) / 2, nombre, col, col2); return; }
  const im = d.png ? img(d.png) : null;
  if (im) { ctx.drawImage(im, Math.round(x), Math.round(y), lado, lado); return; }
  ctx.font = 'bold 5px monospace'; ctx.textAlign = 'center';
  ctx.fillStyle = col;
  ctx.fillText(d.letra, Math.round(x + lado / 2), Math.round(y + lado - 1));
  ctx.textAlign = 'left';
}
