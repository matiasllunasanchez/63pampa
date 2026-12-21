// LO QUE ESTA DELANTE DE LAS LUCES DE NOCHE (19/12, el autor via DEMO: "lo que se ve en la turbina del avion ese punto amarillo
// es una luz del horizonte, esta POR ENCIMA del avion"). Las luces lejanas y la vida del cielo se pintan DESPUES de la oscuridad,
// o sea despues de todo lo que vuela. Aca se junta, mientras se dibuja el mundo, la SILUETA de cada imagen (aviones, buques,
// nubes…) que cae sobre una luz, y despues de pintar las luces se devuelven esos mismos pixeles encima: el avion las tapa por su
// forma exacta, en cualquier actitud, y pegado a su borde la luz se sigue viendo.
//
// Barato a proposito: son unas pocas cajitas de pantalla; la imagen que no toca ninguna sale en una cuenta. Nunca getImageData.
import { cv, ctx, W, H } from './ctx.js';
import { destinoDe, cajaDe, seTocan } from '../core/cajas.js';

const GRANDE = 0.6;   // mas ancho que esto de la pantalla no es una cosa: es un fondo (el mar, una niebla, un velo)
let mask = null, fondo = null, cajas = [], sucia = false, mirando = false;
const lienzo = () => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; return c.getContext('2d'); };

// EL DE SIEMPRE SE REPONE, NO SE BORRA (20/12, los FPS en Windows): con `delete ctx.drawImage` todo el dibujo quedaba mas lento
// desde la primera noche y para el resto de la partida, tambien de dia (medido en Electron con la CPU ÷4: 22 → 25 ms el cuadro)
const nativo = CanvasRenderingContext2D.prototype.drawImage;
ctx.drawImage = nativo;
function recortar(g, cs) { g.beginPath(); for (const c of cs) g.rect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0); g.clip(); }
function mirada(...a) {
  nativo.apply(ctx, a);
  if (ctx.globalCompositeOperation !== 'source-over' || ctx.globalAlpha < 0.05) return;
  const [x, y, w, h] = destinoDe(a), m = ctx.getTransform(), c = cajaDe(m, x, y, w, h);
  if (c.x1 - c.x0 > cv.width * GRANDE) return;
  const toca = cajas.filter(q => seTocan(q, c));
  if (!toca.length) return;
  const g = mask;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); recortar(g, toca);
  g.setTransform(m); g.globalAlpha = ctx.globalAlpha; g.imageSmoothingEnabled = ctx.imageSmoothingEnabled;
  g.drawImage(...a); g.restore();
  sucia = true;
}
/** Empieza el cuadro: `cs` = las cajas de las luces, en unidades del mundo (null o vacio = nada que mirar). */
export function nuevoCuadro(cs) {
  dejar(); sucia = false;
  const sx = cv.width / W, sy = cv.height / H;
  cajas = (cs || []).map(c => ({ x0: Math.floor(c.x0 * sx), y0: Math.floor(c.y0 * sy), x1: Math.ceil(c.x1 * sx), y1: Math.ceil(c.y1 * sy) }))
    .filter(c => c.x1 > 0 && c.y1 > 0 && c.x0 < cv.width && c.y0 < cv.height);
  if (!cajas.length) return;
  if (!mask || mask.canvas.width !== cv.width || mask.canvas.height !== cv.height) { mask = lienzo(); fondo = lienzo(); }
  for (const c of cajas) mask.clearRect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0);
}
/** Desde aca, lo que se dibuje cuenta como delante… */
export function mirar() { if (cajas.length && !mirando) { ctx.drawImage = mirada; mirando = true; } }
/** …hasta aca. */
export function dejar() { if (mirando) { ctx.drawImage = nativo; mirando = false; } }
/** Pinta las luces (`f`) y les devuelve encima lo que tenian delante. */
export function detras(f) {
  dejar();
  if (!sucia) { f(); return; }
  const g = fondo;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); recortar(g, cajas);
  g.globalCompositeOperation = 'copy'; g.drawImage(cv, 0, 0);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(mask.canvas, 0, 0);
  g.restore();
  f();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  recortar(ctx, cajas); ctx.drawImage(g.canvas, 0, 0); ctx.restore();
  sucia = false;
}
