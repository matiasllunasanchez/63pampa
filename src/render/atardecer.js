// EL ATARDECER (10/12 y 11/12, el autor: "quiero un atardecer asi" — ver data/atardecer.js): con el cielo de atardecer,
// el cielo se enciende de naranja y el mar se apaga a un carbon frio, con una franja de resplandor en el horizonte.
// Rellenos con modo de mezcla y degrades anclados al HORIZONTE, dibujados DENTRO del giro del mundo (game.js, antes de
// cerrar el horizonte giratorio): el corte cielo/mar sigue a los rolidos. Barato: sin leer el lienzo (leerlo lo pasa a
// CPU para siempre). El avion y el HUD van despues, nivelados: no se viran.
import { ATARDECER as A } from '../data/atardecer.js';
import { HOR } from './ctx.js';

const rgba = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;

/** El virado, en coordenadas del MUNDO (x0..x1, y0..y1 cubren la pantalla con margen para los giros). `k` 0..1. */
export function drawAtardecer(ctx, x0, y0, x1, y1, k = 1, sinMar = false, sinCielo = false) {
  if (!(k > 0)) return;
  const w = x1 - x0, B = A.BRILLO_ALTO;
  ctx.save();
  let g;
  if (!sinCielo) {   // (el cielo nuevo ya trae su color)
  // el cielo: overlay naranja, entero arriba, desvaneciendose en la franja del horizonte
  g = ctx.createLinearGradient(0, y0, 0, HOR + 2);
  g.addColorStop(0, rgba(A.CIELO, A.CIELO_A * k)); g.addColorStop(Math.max(0, Math.min(1, (HOR - B - y0) / (HOR + 2 - y0))), rgba(A.CIELO, A.CIELO_A * k)); g.addColorStop(1, rgba(A.CIELO, 0));
  ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = g; ctx.fillRect(x0, y0, w, HOR + 2 - y0);
  }
  if (!sinMar) {   // (el mar nuevo ya trae su color)
  // el mar: sin color y oscuro, desde el horizonte para abajo (entra en 3 px para no dejar costura)
  g = ctx.createLinearGradient(0, HOR - 1, 0, HOR + 6);
  g.addColorStop(0, 'rgba(128,128,128,0)'); g.addColorStop(1, `rgba(128,128,128,${A.MAR_GRIS_A * k})`);
  ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = g; ctx.fillRect(x0, HOR - 1, w, y1 - HOR + 1);
  g = ctx.createLinearGradient(0, HOR - 1, 0, HOR + 6);
  g.addColorStop(0, rgba(A.MAR_OSCURO, 0)); g.addColorStop(1, rgba(A.MAR_OSCURO, A.MAR_OSCURO_A * k));
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(x0, HOR - 1, w, y1 - HOR + 1);
  }
  // el resplandor: una franja que se enciende en la linea del horizonte y se apaga para los dos lados
  g = ctx.createLinearGradient(0, HOR - B, 0, HOR + B);
  g.addColorStop(0, rgba(A.BRILLO, 0)); g.addColorStop(0.5, rgba(A.BRILLO, A.BRILLO_A * k * (sinCielo ? 0.6 : 1))); g.addColorStop(1, rgba(A.BRILLO, 0));
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(x0, HOR - B, w, 2 * B);
  ctx.restore();
}
