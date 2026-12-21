// LAS HOJAS DEL PODER, LISTAS ANTES DE USARLAS (21/12, el autor via DEMO: "El error de rendimiento mi amigo lo tuvo en windows y
// generalmente cuando empieza el poder rasante, en el tutorial"). Medido en Electron con la CPU frenada 4 veces: al prenderse
// el poder el avion cambia a la hoja 3 (y la 10, la 4, la 2) y a la de cerca `sheet3_hd` (8400x1680, ~56 MB), y la PRIMERA vez
// cada una se decodifica y se sube a la placa en el medio del cuadro: 150, 170, 760 y cinco de ~250 ms seguidos, contra 21 ms
// de un cuadro normal. La segunda vez que se prende, nada (docs/sistemas/RENDIMIENTO_21-12.md).
//
// Aca se hace ese trabajo ANTES —desde que el avion aparece en pantalla, el despegue— y de a poco (una tarea de hasta 4 ms
// cada 50 ms), para no cambiar un tiron grande por otro: cada hoja chica se dibuja una vez en un lienzo aparte (asi se
// decodifica y sube); de las gigantes se pide su bitmap, que se arma fuera del hilo del juego (render/cuadro.js); de la hoja
// de cerca del poder se recortan sus cuadros con la MISMA cuenta que `encimaHd`; y el borde de cada cuadro de la hoja 3 deja
// listas sus caches (render/borde.js). No dibuja nada en el lienzo del juego ni usa el azar: el cuadro en pantalla es el mismo.
import { hojaHd } from './hojaHd.js';
import { precalentarBorde } from './borde.js';
import { cuadro as cuadroHd, residente, esGigante } from './cuadro.js';
import { SHEET3_FW, SHEET3_FH } from '../data/planes.js';
import { capasDe } from '../data/cargas.js';
import { cfg } from '../core/state.js';

const cola = [];
let lienzo = null, lctx = null, corriendo = false;

const lista = img => img && img.complete && img.naturalWidth > 0;

function calentar(img) {
  // la GIGANTE no se decodifica aca (seria un tiron en el hilo del juego): se pide su bitmap, que se arma aparte (render/cuadro.js)
  if (esGigante(img)) { residente(img); return; }
  if (!lienzo) { lienzo = document.createElement('canvas'); lienzo.width = 300; lienzo.height = 300; lctx = lienzo.getContext('2d'); }
  lctx.drawImage(img, 0, 0, 1, 1);   // la hoja entera, a un pixel: decodificada y subida, sin dibujar nada que se vea
}

/** Los cuadros de la hoja de cerca del poder (sheet3_hd), recortados con la cuenta de `encimaHd` para la hoja 3. */
function recortarHd3(img, px) {
  const hd = hojaHd(img);
  if (!hd) return false;   // todavia no llego (o no hay): se reintenta
  if (esGigante(hd) && !residente(hd)) return false;   // primero su bitmap (se arma aparte), despues los recortes
  const FW = SHEET3_FW * px, FH = SHEET3_FH * px, r = hd.naturalWidth / img.naturalWidth;
  const cols = Math.round(img.naturalWidth / FW), filas = Math.round(img.naturalHeight / FH);
  for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
    const sx = c * FW, sy = f * FH;
    cola.push(() => { cuadroHd(hd, Math.round(sx * r), Math.round(sy * r), Math.round(FW * r), Math.round(FH * r)); return true; });
  }
  return true;
}

function paso() {
  corriendo = false;
  const t0 = performance.now();
  // una tarea por tanda (y otra si la primera fue barata): la decodificacion de una hoja grande ya es su propio cuadro
  while (cola.length && performance.now() - t0 < 4) {
    const tarea = cola.shift();
    let ok = false;
    try { ok = tarea(); } catch (e) { ok = true; }   // una hoja rota no frena las demas
    if (!ok) { cola.push(tarea); break; }   // no cargo todavia: al final de la fila
  }
  if (cola.length) { corriendo = true; setTimeout(paso, 50); }
}

/** Encola las hojas del avion (o de su skin) que usa el poder RASANTE, cada imagen UNA vez. Barato de llamar cada cuadro: con
 *  todo encolado son seis preguntas a un WeakSet. (Por imagen y no por avion: la skin devuelve null en las hojas que todavia no
 *  llegaron, y las que llegan despues se encolan cuando aparecen.) */
const vistas = new WeakSet();
export function precalentarAvion(pl, sk) {
  if (!pl || typeof document === 'undefined' || globalThis.__sinPrecalentar) return;
  const fuente = sk || pl, px = pl.px || 1;
  let nuevo = false;
  for (const campo of ['sheet3Img', 'sheet10Img', 'sheet4Img', 'sheet2Img', 'sheet9Img']) {
    const img = fuente[campo];
    if (!img || vistas.has(img)) continue;
    vistas.add(img); nuevo = true;
    let intentos = 0;   // (una hoja que no llega nunca —un 404— se deja de esperar: ~20 s)
    cola.push(() => { if (!lista(img)) return img.complete || ++intentos > 400; calentar(img); return true; });
    if (campo === 'sheet3Img') {
      // el borde de cada cuadro de la hoja 3 (render/borde.js), de a uno por tarea
      let intB = 0;
      cola.push(() => {
        if (!lista(img)) return img.complete || ++intB > 400;
        const FW = SHEET3_FW * px, FH = SHEET3_FH * px, cols = Math.round(img.naturalWidth / FW), filas = Math.round(img.naturalHeight / FH);
        for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) cola.push(() => { precalentarBorde(img, c * FW, f * FH, FW, FH); return true; });
        return true;
      });
      let intHd = 0;
      cola.push(() => (lista(img) && recortarHd3(img, px)) || ++intHd > 400);
    }
  }
  // las capas de la carga que lleva hoy (la de la hoja 10 es tan gigante como la hoja): su bitmap, aparte
  const clave = pl.key + '|' + cfg.carga;
  if (clave !== ultCarga) {
    ultCarga = clave;
    for (const nom of capasDe(cfg.carga)) for (const im of Object.values((pl.capas && pl.capas[nom]) || {})) {
      if (!im || vistas.has(im)) continue;
      vistas.add(im); nuevo = true;
      let intentos = 0;
      cola.push(() => { if (!lista(im)) return im.complete || ++intentos > 400; if (esGigante(im)) residente(im); return true; });
    }
  }
  if (nuevo && !corriendo) { corriendo = true; setTimeout(paso, 50); }
}
let ultCarga = null;
