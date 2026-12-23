// EL CARTEL DE LO QUE TE BAJO (23/12, el autor: "este cartel podemos mejorarlo ? el de chocaste CON y el rojo"): era una linea suelta y, abajo, una
// caja de rayas. Ahora es UNA pieza del tablero: la chapa con sus tornillos, la linea chica pintada en ella y la causa adentro de un vidrio de
// alarma hundido, que parpadea y queda prendido en rojo. Las rayas de peligro van pintadas en la misma chapa, gastadas como los nombres.
import { ctx } from './ctx.js';
import * as alta from './barra_alta.js';
import { saltar } from './nombres.js';

const ALTO_ARR = 9, VIDRIO = 17, PIE = 3.2, LADO = 5;
export const altoCartel = arr => (arr ? ALTO_ARR : PIE) + VIDRIO + PIE;
/** Las rayas de peligro pintadas de `x0` a `x1`. */
function rayas(g, x0, x1, y, h, col) {
  if (x1 - x0 < 3) return;
  g.save(); g.beginPath(); g.rect(x0, y, x1 - x0, h); g.clip(); g.fillStyle = 'rgba(12,12,13,0.8)'; g.fillRect(x0, y, x1 - x0, h); g.fillStyle = col;
  for (let x = x0 - h; x < x1 + h; x += 4) { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + h, y); g.lineTo(x + h + 2, y); g.lineTo(x + 2, y + h); g.closePath(); g.fill(); }
  g.restore();
}
/** El ancho que pide el texto `an` de la causa y `aa` el de la linea chica. */
export const anchoCartel = (an, aa) => Math.max(an + 18, aa ? aa + 40 : 0) + 2 * LADO;
/** `luz` 0..1: cuanto prendio el vidrio. (x, y) la esquina; `fA`, `fG` las letras de las dos lineas. */
export function dibujaCartel(x, y, w, arr, gran, fA, fG, luz, aa) {
  const h = altoCartel(arr), vy = arr ? ALTO_ARR : PIE, vw = w - 2 * LADO, rojo = 'rgba(200,62,42,0.95)', id = gran + '|' + arr;
  alta.chapa('cartelM:' + id, x, y, w, h, [[LADO, vy, vw, VIDRIO, 1.2]], [[2.4, 2.6], [w - 2.4, 2.6], [2.4, h - 2.6], [w - 2.4, h - 2.6]], w | 0);
  alta.pega('cartelT:' + id + fA + w.toFixed(1) + aa.toFixed(1), x, y, w, h, 0, g => {   // la pintura, en la chapa
    if (!arr) return;
    const hueco = aa / 2 + 3.5;
    rayas(g, LADO, w / 2 - hueco, 3, 3, alta.pintado('#d0432e')); rayas(g, w / 2 + hueco, w - LADO, 3, 3, alta.pintado('#d0432e'));
    g.font = fA; g.textAlign = 'center'; g.fillStyle = alta.pintado('#f0e6d2'); g.fillText(arr, w / 2, 6.7);
    saltar(g, LADO, 2.4, w - 2 * LADO, 4.6, w * 1.1, arr.length * 71 + gran.length);
  });
  const vidrio = on => alta.pega('cartelV:' + id + fG + w.toFixed(1) + on, x + LADO, y + vy, vw, VIDRIO, 6, (g, k) => {
    const forma = () => { g.beginPath(); g.roundRect(0.7, 0.7, vw - 1.4, VIDRIO - 1.4, 0.9); };
    if (on) { g.save(); alta.brillo(g, k, 'rgba(255,60,34,0.95)', 4.5); g.fillStyle = '#c3240f'; forma(); g.fill(); g.restore(); }
    forma(); const c = g.createLinearGradient(0, 0, 0, VIDRIO); (on ? ['#b71f0d', '#e2371c', '#8f1507'] : ['#230c09', '#34120d', '#1a0806']).forEach((q, i) => c.addColorStop(i / 2, q)); g.fillStyle = c; g.fill();
    g.save(); g.clip();
    if (on) { const f = g.createRadialGradient(vw / 2, VIDRIO * 0.55, 0, vw / 2, VIDRIO * 0.55, vw * 0.55); f.addColorStop(0, 'rgba(255,150,96,0.5)'); f.addColorStop(1, 'rgba(255,90,50,0)'); g.fillStyle = f; g.fillRect(0, 0, vw, VIDRIO); }
    g.fillStyle = 'rgba(0,0,0,0.13)'; for (let u = 1.5; u < vw; u += 1.5) g.fillRect(u, 0, 0.5, VIDRIO);   // el prisma del vidrio de alarma
    const s = g.createLinearGradient(0, 0, 0, 4); s.addColorStop(0, 'rgba(0,0,0,0.6)'); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(0, 0, vw, 4);
    g.restore();
    g.font = fG; g.textAlign = 'center'; const m = g.measureText('H').actualBoundingBoxAscent || 9, by = (VIDRIO + m) / 2;
    g.fillStyle = 'rgba(40,2,0,0.75)'; g.fillText(gran, vw / 2 + 0.45, by + 0.6);
    g.save(); if (on) alta.brillo(g, k, 'rgba(255,214,190,0.8)', 1.4); g.fillStyle = on ? '#fff6ef' : '#a08a83'; g.fillText(gran, vw / 2, by); g.restore();
    g.save(); forma(); g.clip(); g.fillStyle = `rgba(255,255,255,${on ? 0.16 : 0.07})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(vw * 0.62, 0); g.lineTo(vw * 0.5, VIDRIO * 0.36); g.lineTo(0, VIDRIO * 0.36); g.closePath(); g.fill(); g.restore();   // el reflejo
  });
  const a = ctx.globalAlpha; vidrio(0); if (luz > 0) { ctx.globalAlpha = a * luz; vidrio(1); ctx.globalAlpha = a; }
}
