// LOS COPOS NEGROS del fuego del buque: el dibujo (que y cuando, systems/copos.js). Cuatro manchas pintadas UNA vez en un lienzo chico
// —una tanda para el dia y otra para la noche, con el borde mas claro, que si no se pierden contra el cielo— y estampadas: el costo por
// copo es un drawImage. NUNCA TAPAN LO QUE IMPORTA: el que cae cerca de un misil, de una marca del buque o de la mira se transparenta.
import { ctx, PZ } from './ctx.js';
import { proj } from '../core/fx.js';
import { COPOS as C } from '../data/copos.js';
import { LADO, FORMAS, manchas, radio, alfa, cuidado } from '../core/copos.js';
import { nocheDe, luzNoche } from './noche.js';
import { cfg } from '../core/state.js';
import { fuegoNuevo, nubeNegra } from './fuego_nuevo.js';

const hojas = {};
function hoja(noche) {
  const k = noche ? 'n' : 'd';
  if (hojas[k]) return hojas[k];
  const h = document.createElement('canvas'); h.width = LADO * FORMAS; h.height = LADO;
  const g = h.getContext('2d');
  manchas(noche, (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); });
  return (hojas[k] = h);
}

/** `cuida`: los puntos de pantalla [{x, y}] que no se pueden tapar. */
export function drawCopos(copos, cuida) {
  if (!copos.length) return;
  const h = hoja(!!nocheDe(cfg.sky));
  ctx.save(); ctx.imageSmoothingEnabled = false;
  for (let i = copos.length - 1; i >= 0; i--) {
    const c = copos[i];
    if (c.t < 0 || c.z < PZ * 0.5) continue;
    const p = proj(c.x, c.y, c.z), r = Math.min(C.R_MAX, radio(c) * p.k);
    const a = alfa(c) * Math.min(1, Math.max(0, (c.z - PZ * 0.5) / PZ)) * cuidado(p.x, p.y, r, cuida);
    if (fuegoNuevo()) { nubeNegra(p.x, p.y, r, c.t, c.forma, a); if (c.t < 0.1) luzNoche(ctx, p.x, p.y, 5 + r, [255, 190, 110], 0.5 * (1 - c.t / 0.1)); continue; }   // (23/12, UPGRADE)
    if (a > 0.02) {
      ctx.globalAlpha = a;
      const l = r * 2.5;
      ctx.drawImage(h, c.forma * LADO, 0, LADO, LADO, p.x - l / 2, p.y - l / 2, l, l);
    }
    if (c.t < 0.1) {                                       // EL DESTELLO: una decima, en el centro
      const v = 1 - c.t / 0.1, q = Math.max(1.5, c.r * p.k * 0.9) * v;
      ctx.globalAlpha = v; ctx.fillStyle = '#ffb352'; ctx.beginPath(); ctx.arc(p.x, p.y, q, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(p.x, p.y, q * 0.5, 0, 6.2832); ctx.fill();
      luzNoche(ctx, p.x, p.y, 5 + q * 2, [255, 190, 110], 0.5 * v);
    }
  }
  ctx.restore();
}
