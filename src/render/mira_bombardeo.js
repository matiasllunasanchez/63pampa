// LA MIRA DE BOMBARDEO NUEVA (23/12, UPGRADE, pieza `fuego`; el autor: "la forma de representar la caida y la punteria" y "el sistema o mira que tenemos
// hoy para pegar la bomba al buque, mejoralo visualmente"). SOLO DIBUJO: donde cae y cuando pega los dicen core/balistica.js y systems/blanco.js.
//
// (25/12, el autor: "cuando esta entrando en zona, en vez de ser amarillo quiza deberia ser blanco"): PREPARATE es BLANCO entero con el filo mas oscuro
// (se lee en la espuma, las nubes y el atardecer), y el todavia no bajo a un gris azulado para que no se confundan.
// UN SOLO IDIOMA para la curva, el aro y la mira del buque: GRIS todavia no · BLANCO preparate · VERDE encendido soltá ahora (23/12, el autor:
// "el rojo se pierde me parece": los avisos de los tiros del buque tambien son rojos. Es el verde con que la pestaña del buque dice soltá).
// Trazo fino con un filo oscuro, como la mira del avion (render/mira_nueva.js): se lee contra el cielo claro, la espuma y el casco.
import { ctx, SC } from './ctx.js';
import { upgrade } from '../core/upgrade.js';
import { proj } from '../core/fx.js';
import { DAL, DAL_COL } from '../core/daltonico.js';
import { flechasSolta } from './daltonico.js';
import { zVista } from '../core/blanco.js';
import { halo } from './fuego_nuevo.js';
import { municionNueva, pieza } from './municion_nueva.js';

/** El color de SOLTÁ y su nucleo, para la mira del centro (render/blanco.js, render/mando.js). */
export const SOLTA = { col: '#3dff5e', nucleo: '#c9ffd2' };
export const miraBombaNueva = () => upgrade('fuego');
const ESTADO = [{ c: '#aab8bf', rgb: [160, 178, 188], a: .7 }, { c: '#ffffff', rgb: [255, 255, 255], a: 1 }, { c: SOLTA.col, rgb: [70, 255, 110], a: 1 }], FILO = '#0a0d10';
/** El color de cada estado. En el modo daltonico (25/12) el SOLTÁ va en celeste, y ademas lleva flechas. */
const SOLTA_DAL = { c: DAL_COL.solta, rgb: DAL_COL.soltaRgb, a: 1 }, colorDe = est => (est === 2 && DAL.on ? SOLTA_DAL : ESTADO[est]);
const seg = () => performance.now() / 1000, px1 = () => 1 / SC;
/** El mismo trazo dos veces: el filo oscuro y la linea. El de SOLTÁ lleva el alma casi blanca y el verde por afuera, mas grueso. */
function traza(hace, w, col, a, filo = .55) {
  if (col === ESTADO[2].c || col === SOLTA_DAL.c) { for (const [c, q, v] of [[FILO, w + 1.5, .7], [col, w + .7, 1], ['#fffaf0', w * .45, 1]]   /* (25/12, el autor: "muy gordita, mas finita, parecida a la del cañon") */) { ctx.globalAlpha = a * v; ctx.strokeStyle = c; ctx.lineWidth = q; hace(); ctx.stroke(); } return; }
  if (col === ESTADO[1].c && filo > .3) filo = .9;
  ctx.globalAlpha = a * filo; ctx.strokeStyle = FILO; ctx.lineWidth = w + 2 * Math.max(px1(), .5); hace(); ctx.stroke(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; hace(); ctx.stroke(); }

/** LA CAIDA. `tr` = trayectoria(); `listo`: saldria si soltas ahora; `est`: 0 todavia no, 1 preparate, 2 soltá. */
export function caidaNueva(tr, listo, est, aroR) {
  if (!tr || !tr.pts.length) return; const E = colorDe(est), T = seg(), late = est === 2 ? .72 + .28 * Math.sin(T * 6 * Math.PI * 2) : 1, a = (listo === false ? .5 : 1) * E.a;
  const pts = tr.pts.map(p => proj(p.x, p.y, p.z)); if (tr.fin) pts.push(proj(tr.fin.x, tr.fin.y, tr.buque ? zVista(tr.fin.z) : tr.fin.z)); if (pts.length < 2) return;
  const l = [0]; for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)); const L = l[l.length - 1] || 1;
  const en = d => { let i = 1; while (i < l.length - 1 && l[i] < d) i++; const u = (d - l[i - 1]) / Math.max(1e-6, l[i] - l[i - 1]), p = pts[i - 1], q = pts[i]; return [p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * u, q.x - p.x, q.y - p.y]; };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // LA CURVA: nace transparente en la panza y se afirma hacia donde cae. Quieta: es un camino, no una rafaga
  const N = 22; for (let i = 0; i < N; i++) { const p = en(L * i / N), q = en(L * (i + 1) / N), u = (i + 1) / N; traza(() => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }, .45 + .35 * u, E.c, a * late * (.12 + .78 * u), .4); }
  // LAS MARCAS: un escalon cruzado cada cuarto de caida, para leer cuanto le falta
  for (const u of [.25, .5, .75]) { const [x, y, dx, dy] = en(L * u), n = Math.hypot(dx, dy) || 1, w = 1.4 + 1.8 * u; traza(() => { ctx.beginPath(); ctx.moveTo(x - dy / n * w, y + dx / n * w); ctx.lineTo(x + dy / n * w, y - dx / n * w); }, .8, E.c, a * late * u); }
  // EL PULSO que recorre la caida y enciende el aro
  const ciclo = est === 2 ? .8 : 1.35, w = (T % ciclo) / ciclo, viaje = Math.min(1, w / .6); if (w < .6) { const [x, y] = en(L * viaje), [x0, y0] = en(L * Math.max(0, viaje - .16)); halo(x, y, 7, E.rgb, .85 * a); traza(() => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); }, 1.5, '#ffffff', a * .9, .2); }
  if (tr.fin) {
    // EL ARO, acostado sobre la superficie: lo que abarca la explosion. Con un minimo de alto para que de lejos siga siendo un aro
    const f = tr.fin, zf = tr.buque ? zVista(f.z) : f.z, c = pts[pts.length - 1], b = proj(f.x + aroR, f.y, zf), rx = Math.max(4, Math.abs(b.x - c.x)), ry = Math.max(rx / 3, Math.abs(proj(f.x, f.y, zf + aroR).y - c.y)), arco = (r, a0, a1) => { ctx.beginPath(); ctx.ellipse(c.x, c.y, rx * r, ry * r, 0, a0, a1); };
    ctx.globalAlpha = .13 * a * (est === 2 ? 1.6 * late : 1); ctx.fillStyle = E.c; arco(1, 0, 7); ctx.fill();
    const g = Math.max(.6, Math.min(1, rx * .025)), h = .17; for (let i = 0; i < 4; i++) traza(() => arco(1, i * Math.PI / 2 + h, (i + 1) * Math.PI / 2 - h), g, E.c, a * late);
    for (const [r, v] of [[.72, .4], [.45, .6], [.2, .75]]) traza(() => arco(r, 0, 7), .45, E.c, a * v, .3);   // (los circulos, como la del cañon)
    // las cuatro marcas hacia el centro: se cierran con el estado
    const r0 = est === 2 ? .52 : est ? .68 : .80; for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2, q = Math.cos(an), s = Math.sin(an); traza(() => { ctx.beginPath(); ctx.moveTo(c.x + q * rx * r0, c.y + s * ry * r0); ctx.lineTo(c.x + q * rx * 1.16, c.y + s * ry * 1.16); }, g * 1.15, E.c, a * late); }
    if (w >= .5) { const v = (w - .5) / .5; ctx.globalAlpha = (1 - v) * a * .9; ctx.strokeStyle = E.c; ctx.lineWidth = 1.4 * (1 - v) + .5; arco(.2 + 1.35 * (1 - (1 - v) * (1 - v)), 0, 7); ctx.stroke(); }
    halo(c.x, c.y, rx * .55, E.rgb, (est === 2 ? .75 * late : est ? .45 : .22) * a);
    if (DAL.on && est === 2) flechasSolta(c.x, c.y, rx + 2, a, T, Math.max(.45, ry / rx), Math.max(3, Math.min(6, rx * .2)));
    ctx.globalAlpha = 1; ctx.fillStyle = FILO; ctx.beginPath(); ctx.arc(c.x, c.y, 1.7, 0, 7); ctx.fill(); ctx.fillStyle = est ? '#ffffff' : E.c; ctx.beginPath(); ctx.arc(c.x, c.y, 1.1, 0, 7); ctx.fill();
  }
  ctx.restore(); ctx.globalAlpha = 1;
}

/** SOBRE EL BUQUE: la regla de la distancia con la ZONA de suelta en el medio y dos flechas que vienen de afuera y se cierran sobre ella. `off` = cuanto
 *  les falta (px del mundo); `zona` = media zona; `est` como arriba; `alfa` = el fundido. La mira redonda del centro la pone render/blanco.js. */
export function reglaBuque(cx, cy, { largo, zona, off, alto, est, alfa }) {
  const E = colorDe(est), T = seg(), late = est === 2 ? .7 + .3 * Math.sin(T * 6 * Math.PI * 2) : 1, x0 = cx + .5, y0 = cy + .5; ctx.save(); ctx.lineCap = 'butt';
  // la regla: se apaga hacia las puntas, con sus divisiones
  for (const d of [-1, 1]) { const g = ctx.createLinearGradient(x0 + d * zona, 0, x0 + d * largo, 0); g.addColorStop(0, 'rgba(232,238,240,.8)'); g.addColorStop(1, 'rgba(232,238,240,0)'); ctx.globalAlpha = alfa * .8; ctx.fillStyle = 'rgba(10,13,16,.35)'; ctx.fillRect(Math.min(x0 + d * zona, x0 + d * largo * .8), y0 - .9, largo * .8 - zona, 1.8); ctx.fillStyle = g; ctx.fillRect(Math.min(x0 + d * zona, x0 + d * largo), y0 - .35, largo - zona, .7);
    for (let i = 1; i <= 6; i++) { const x = x0 + d * (zona + (largo - zona) * i / 7), h = i % 2 ? 1.2 : 2.2; ctx.globalAlpha = alfa * .75 * (1 - i / 7.5); ctx.fillStyle = '#e8eef0'; ctx.fillRect(x - .3, y0 - h, .6, h * 2); } }
  // LA ZONA: dos corchetes redondeados, vacios por dentro para que se vea el casco
  const hz = alto + 2.5, r = 2.2; ctx.globalAlpha = alfa * (est === 2 ? .22 * late : .10); ctx.fillStyle = E.c; ctx.fillRect(x0 - zona, y0 - hz, zona * 2, hz * 2); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const d of [-1, 1]) traza(() => { ctx.beginPath(); ctx.moveTo(x0 + d * (zona - 3.6), y0 - hz); ctx.lineTo(x0 + d * (zona - r), y0 - hz); ctx.quadraticCurveTo(x0 + d * zona, y0 - hz, x0 + d * zona, y0 - hz + r); ctx.lineTo(x0 + d * zona, y0 + hz - r); ctx.quadraticCurveTo(x0 + d * zona, y0 + hz, x0 + d * (zona - r), y0 + hz); ctx.lineTo(x0 + d * (zona - 3.6), y0 + hz); }, est === 2 ? 1.4 : 1.1, E.c, alfa * late);
  // LAS FLECHAS de la distancia: apuntan al centro y dejan un rastro de por donde vienen
  for (const d of [-1, 1]) { const x = x0 + d * off, h = alto, col = E.c; for (let i = 2; i >= 0; i--) { const q = x + d * i * 3.2, al = alfa * (i ? (est === 2 ? 0 : .30 / i * (1 + Math.sin(T * 9 + i * 1.6))) : 1); if (al <= .02) continue; traza(() => { ctx.beginPath(); ctx.moveTo(q + d * h * .55, y0 - h); ctx.lineTo(q, y0); ctx.lineTo(q + d * h * .55, y0 + h); }, i ? .9 : 1.5, col, al * late, i ? 0 : .6); } }
  // LA BOMBA, arriba: la de verdad, chica; encendida cuando es ahora
  const yb = y0 - hz - 5.5; if (est) halo(x0, yb, 11, E.rgb, alfa * (est === 2 ? .85 * late : .4)); ctx.globalAlpha = alfa; if (municionNueva()) pieza('mk17', 1, x0, yb, 5.2, -Math.PI / 2);
  if (est === 2) halo(x0, y0, zona * 2.1, E.rgb, alfa * .38 * late);
  ctx.restore(); ctx.globalAlpha = 1;
}
