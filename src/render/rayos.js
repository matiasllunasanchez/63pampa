// LOS RAYOS DE LA TORMENTA (systems/tormenta.js tiene el estado; game.js se lo pasa). Se dibujan con el FONDO —despues del cielo y
// las nubes, ANTES de las sierras del horizonte—, asi lo que esta delante los tapa. Como la tormenta es de
// noche, cada rayo abre su propio hueco en la oscuridad (`luz`, render/brillo.js): el trazo queda nitido y lo
// que tiene cerca se ilumina un poco.
import { ctx } from './ctx.js';
import { luz } from './brillo.js';
import { techoGigante } from './world.js';
import { upgrade } from '../core/upgrade.js';

function trazo(pts, a, ancho) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  // (23/12, UPGRADE) el resplandor se abre de a poco alrededor de un nucleo fino, en vez de un borde celeste parejo
  if (upgrade('cielo')) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#6f8dff';
    for (const [w, k] of [[14, 0.05], [8, 0.08], [4, 0.16], [2.2, 0.3]]) { ctx.globalAlpha = a * k; ctx.lineWidth = ancho * w * 0.8; ctx.stroke(); }
    ctx.restore(); ctx.globalAlpha = a; ctx.strokeStyle = '#f7f9ff'; ctx.lineWidth = ancho * 0.75; ctx.stroke(); return;
  }
  ctx.globalAlpha = a * 0.45; ctx.strokeStyle = '#9fb4ff'; ctx.lineWidth = ancho + 2; ctx.stroke();
  ctx.globalAlpha = a; ctx.strokeStyle = '#f4f6ff'; ctx.lineWidth = ancho; ctx.stroke();
}

/** `rs` = los rayos vivos (systems/tormenta.js `rayosVivos`, se los pasa game.js: el render no importa systems). */
export function drawRayos(rs) {
  if (!rs.length) return;
  ctx.save();
  ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
  for (const r of rs) {
    if (r.a <= 0.03) continue;
    trazo(r.tronco, r.a, 1.2);
    for (const rama of r.ramas) trazo(rama, r.a * 0.7, 0.8);
    // el hueco en la noche, a lo largo del tronco (cada tantos puntos, para no pagar uno por quiebre)
    // (lo que cae DETRAS de la ola gigante no abre la noche sobre su cara: la pared la tapa — 14/11. Su filo es
    // el del cuadro anterior, que el mar se dibuja despues: un cuadro de atraso no se ve)
    for (let i = 0; i < r.tronco.length; i += 2) {
      const [x, y] = r.tronco[i], tg = techoGigante(x);
      if (tg !== null && y + 10 + 8 * r.k > tg) continue;
      luz(ctx, x, y, 10 + 8 * r.k, [190, 205, 255], 0.55 * r.a);
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1; ctx.beginPath();
}
