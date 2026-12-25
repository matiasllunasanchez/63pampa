// LA VENTANITA DE LOS KM (25/12/2026, el autor: "Los kilometros de la brujula se estan mostrando desprolijos encimados tienen qe tener
// alguniindicador arriba con box bien fundido a la UI"). El numero iba escrito adentro de la esfera, encima de la letra que le tocara
// abajo. Ahora la placa de la brujula sube en un cajoncito del mismo metal, con su hueco, su vidrio y la misma luz que los relojes
// (render/caja_reloj.js), y la esfera queda limpia. No corre a nadie: crece para arriba desde el canto de la placa.
import { ctx } from './ctx.js';
import { dibHundido, dibSombra, luz } from './caja_reloj.js';

/** El cajon (ancho y lo que sube) y su ventana, en unidades de diseño. `MONTA` = lo que baja sobre la placa, para tapar la union. */
export const VKM = { W: 21, H: 7.6, MONTA: 0.75, M: 3, HX: 1.7, HY: 1.35, HH: 5.1 };
const TONOS = {
  placa: { chapa: ['#4a4f51', '#2b2f31', '#1d2021'], canto: 'rgba(255,255,255,0.32)', labio: ['#07090a', '#2f3538', '#8d979c'], cara: ['#080a0b', '#0e1315', '#1a2023'] },
  negro: { chapa: ['#2a3033', '#171b1d', '#121516'], canto: 'rgba(190,202,205,0.6)', labio: ['#050606', '#262d30', '#6b7679'], cara: ['#010301', '#041007', '#082011'] },
};
/** El contorno: las dos puntas de arriba redondeadas; abajo, abierto contra la placa (o cerrado, si va suelto en la cabina). */
const contorno = (g, x, y, w, h, r, suelto) => g.roundRect(x, y, w, h, suelto ? r : [r, r, 0, 0]);
function dibCajon(g, k, tono, suelto) {
  const { W, H, MONTA, M, HX, HY, HH } = VKM, t = TONOS[tono], h = H + (suelto ? 0 : MONTA), p1 = 1 / k, wv = W - 2 * HX;
  // la sombra, solo para arriba y los costados: sobre la placa no cae nada, es la misma pieza
  g.save(); if (!suelto) { g.beginPath(); g.rect(0, 0, W + 2 * M, M + H - 0.4); g.clip(); } dibSombra(g, k, M, W, h, 1.6); g.restore();
  g.translate(M, M); g.save(); g.beginPath(); contorno(g, 0, 0, W, h, 1.6, suelto); g.clip();
  const v = g.createLinearGradient(0, 0, W * 0.35, h * 1.2); t.chapa.forEach((c, i) => v.addColorStop(i / 2, c)); g.fillStyle = v; g.fillRect(0, 0, W, h);
  // la mugre de los rincones y un rayon, como en las placas
  for (const ex of [0, W]) { const q = g.createRadialGradient(ex, 0, 0, ex, 0, 4.5); q.addColorStop(0, 'rgba(30,24,15,0.34)'); q.addColorStop(1, 'rgba(30,24,15,0)'); g.fillStyle = q; g.fillRect(ex - 5, 0, 10, 5); }
  g.strokeStyle = 'rgba(205,212,216,0.16)'; g.lineWidth = 0.7 * p1; g.beginPath(); g.moveTo(W - 6.4, 0.5); g.lineTo(W - 4, 1.05); g.stroke();
  g.restore();
  // el espesor: luz arriba y a la izquierda, sombra a la derecha; abajo nada, sigue la placa
  const filo = g.createLinearGradient(W * 0.6, 0, W - 0.3, 0); filo.addColorStop(0, t.canto); filo.addColorStop(1, 'rgba(0,0,0,0.5)'); g.lineWidth = 0.45; g.strokeStyle = filo;
  g.beginPath(); g.moveTo(0.22, h); g.lineTo(0.22, 1.6); g.quadraticCurveTo(0.22, 0.22, 1.6, 0.22); g.lineTo(W - 1.6, 0.22); g.quadraticCurveTo(W - 0.22, 0.22, W - 0.22, 1.6); g.lineTo(W - 0.22, h); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); if (suelto) { g.moveTo(1, h - 0.22); g.lineTo(W - 1, h - 0.22); } g.stroke();
  // el hueco: el labio (oscuro del lado de la luz, claro del otro), la cara al fondo y la sombra del borde
  const hueco = (q, e) => q.roundRect(HX - e, HY - e, wv + 2 * e, HH + 2 * e, 0.9 + e * 0.6);
  const l = g.createLinearGradient(HX, HY, HX + wv * 0.25, HY + HH * 1.25); t.labio.forEach((c, i) => l.addColorStop(i / 2, c)); g.fillStyle = l; g.beginPath(); hueco(g, 0.5); g.fill();
  g.fillStyle = luz(g, HH, t.cara); g.beginPath(); hueco(g, 0); g.fill();
  dibHundido(g, k, W, q => hueco(q, 0), 0.75);
}
function dibVidrioKm(g, k, tono) {
  const { W, HX, HY, HH } = VKM, wv = W - 2 * HX; g.beginPath(); g.roundRect(HX, HY, wv, HH, 0.9); g.clip();
  if (tono === 'negro') { g.fillStyle = 'rgba(0,0,0,0.16)'; for (let j = 0; j < HH; j += 2 / 3) g.fillRect(HX, HY + j, wv, 1 / 3); }
  const v = g.createLinearGradient(0, HY, 0, HY + HH * 0.6); v.addColorStop(0, 'rgba(255,255,255,0.17)'); v.addColorStop(1, 'rgba(255,255,255,0.02)');
  g.fillStyle = v; g.beginPath(); g.moveTo(HX, HY); g.lineTo(HX + wv * 0.8, HY); g.quadraticCurveTo(HX + wv * 0.5, HY + HH * 0.55, HX, HY + HH * 0.62); g.closePath(); g.fill();
}
/** Lo que ocupa, con el eje en `cx` y el pie en `y` (el canto de arriba de la placa). */
export const cajaKm = (cx, y) => ({ x: cx - VKM.W / 2, y: y - VKM.H, w: VKM.W, h: VKM.H });
/** `o` = { tono, suelto, horno, tinte(x, y, w, h, camino, k), noche (el tono con que se apaga el metal) y cielo (cuanto lo tiñe despues), numero(x0, x1, base) }: el numero lo escribe quien llama, con la letra de su tablero. */
export function ventanaKm(cx, y, o) {
  const { W, H, MONTA, M, HX, HY, HH } = VKM, x = cx - W / 2, y0 = y - H, h = H + (o.suelto ? 0 : MONTA), id = o.tono + (o.suelto ? ':s' : '');
  const a = o.horno('km:' + id, W + 2 * M, h + 2 * M, (g, k) => dibCajon(g, k, o.tono, o.suelto)); if (a) ctx.drawImage(a, x - M, y0 - M, W + 2 * M, h + 2 * M);
  const metal = () => { contorno(ctx, x, y0, W, h, 1.6, o.suelto); ctx.rect(x + HX, y0 + HY, W - 2 * HX, HH); };
  // de noche el metal se apaga como la chapa y despues toma el color del cielo; la ventana queda con su luz
  if (o.noche) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = o.noche; ctx.beginPath(); metal(); ctx.fill('evenodd'); ctx.restore(); }
  if (o.tinte) o.tinte(x, y0, W, h, metal, o.noche ? o.cielo || 1 : 1);
  o.numero(x + HX, x + W - HX, y0 + HY + HH - 0.95);
  const v = o.horno('km:v:' + o.tono, W, H, (g, k) => dibVidrioKm(g, k, o.tono)); if (v) ctx.drawImage(v, x, y0, W, H);
}
