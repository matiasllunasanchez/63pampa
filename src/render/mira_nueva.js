// LA MIRA NUEVA (22/12, UPGRADE, el autor: "mejoremos la MIRA base del juego"). La de la hoja (assets/ui/miras.webp) se achicaba de 150 px a 34: salia
// borrosa, gruesa, y tapaba lo que habia que mirar. Esta se dibuja al tamaño justo de la pantalla, como luz sobre un vidrio: linea fina y nitida, un
// filo oscuro de un pixel para que se vea contra el cielo claro y la espuma, y un resplandor corto. Misma forma (aro, cuatro marcas y punto), mismo
// lugar, mismo tamaño. Se hornea una vez por tamaño y color. Las otras ocho de OPCIONES salen de su hoja, pero achicadas al pixel justo y con el filo.
import { ctx, SC } from './ctx.js';
import { run } from '../core/run.js';
import { stats } from '../core/state.js';

export const MIRA_BASE = 6;   // (la que trae el juego: `cfg.mira` de core/state.js)
const HECHAS = new Map(), TOPE = 90, claro = (col, k) => '#' + [1, 3, 5].map(i => { const v = parseInt(col.slice(i, i + 2), 16); return Math.round(v + (255 - v) * k).toString(16).padStart(2, '0'); }).join('');

/** El dibujo, en pixeles de la pantalla. `lado`: cuanto mide; `pego` 0..1: recien le diste a algo; `brillo`: con todo el resplandor (el PERFECTO). */
function hornea(id, lado, col, nucleo, pego, brillo, sello) {
  const M = Math.ceil(lado * (brillo ? .42 : .16)) + 3, n = Math.ceil(lado) + M * 2, c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d'), C = n / 2, u = lado, gordo = brillo ? 1.45 : 1, fino = Math.max(1, Math.round(u * .027 * gordo)), R = Math.round(u * .395) + (fino % 2 ? .5 : 0), P2 = Math.PI / 2;
  const barra = (a, r0, r1, g, e) => { x.save(); x.translate(C, C); x.rotate(a); x.fillRect(r0 - e, -g / 2 - e, r1 - r0 + e * 2, g + e * 2); x.restore(); };
  // e: cuanto mas gordo que el trazo (el filo oscuro es el mismo dibujo con un pixel de mas)
  const trazo = e => {
    if (id !== MIRA_BASE) { sello(x, C, u, e); return; }
    const hueco = .20; x.lineWidth = fino + e * 2;
    for (let q = 0; q < 4; q++) { x.beginPath(); x.arc(C, C, R, q * P2 + hueco - e / R, (q + 1) * P2 - hueco + e / R); x.stroke(); }
    const g = Math.max(2, Math.round(u * .046 * gordo)), r0 = Math.round(u * (.335 - .07 * pego)), r1 = Math.round(u * .5);
    for (let q = 0; q < 4; q++) barra(q * P2, r0, r1, g, e);                                                  // las cuatro marcas; al pegar, se cierran
    if (u >= 46) for (let q = 0; q < 4; q++) for (const d of [Math.PI / 6, Math.PI / 3]) barra(q * P2 + d, R - u * .055, R - fino / 2, 1, e * .6);   // graduacion por dentro del aro (de chica no entra)
    x.beginPath(); x.arc(C, C, Math.max(1.5, u * .042 * gordo) + e, 0, 7); x.fill();
  };
  const pinta = (v, e, a) => { x.strokeStyle = x.fillStyle = v; x.globalAlpha = a; trazo(e); };
  if (brillo) { x.shadowColor = col; x.shadowBlur = u * .22; pinta(col, 0, .9); x.shadowColor = '#1a0000'; x.shadowBlur = u * .06; pinta(col, 0, 1); x.shadowBlur = 0; }
  const luz = nucleo === col ? claro(col, .06 + .70 * pego) : nucleo;
  x.shadowColor = col; x.shadowBlur = Math.max(2, u * .10); pinta(luz, 0, 1); x.shadowBlur = 0;   // el resplandor
  pinta('#120a03', 1, .58); pinta(luz, 0, 1);                                                      // el filo oscuro y la linea
  if (id === MIRA_BASE) { x.globalAlpha = 1; x.fillStyle = claro(nucleo, .62); x.beginPath(); x.arc(C, C, Math.max(.8, u * .022), 0, 7); x.fill(); }   // el corazon del punto
  return c;
}

/** La mira `id` centrada en (cx, cy), `size` de lado en pixeles del mundo. */
export function miraNueva(id, cx, cy, size, alpha, col, { nucleo = col, brillo = false, sello = null, pego = 0 } = {}) {
  const lado = Math.max(8, Math.round(size * SC)), pg = Math.round(pego * 3) / 3, key = id + '|' + lado + '|' + col + '|' + nucleo + '|' + pg + (brillo ? 'b' : '');
  let c = HECHAS.get(key); if (!c) { c = hornea(id, lado, col, nucleo, pg, brillo, sello); if (HECHAS.size >= TOPE) HECHAS.delete(HECHAS.keys().next().value); HECHAS.set(key, c); }
  const a0 = ctx.globalAlpha, sm = ctx.imageSmoothingEnabled; ctx.globalAlpha = a0 * alpha; ctx.imageSmoothingEnabled = true;
  ctx.drawImage(c, Math.round(cx * SC - c.width / 2) / SC, Math.round(cy * SC - c.height / 2) / SC, c.width / SC, c.height / SC);   // (clavada al pixel: corrida medio pixel se empasta)
  ctx.globalAlpha = a0; ctx.imageSmoothingEnabled = sm; return true;
}

/** RECIEN LE DISTE: sube a 1 con cada impacto de cañon (`stats.hits`) y baja en una decima. La mira cierra las marcas y se aclara. */
const golpe = { n: 0, t: -9 };
export function pegoAhora() {
  if (stats.hits !== golpe.n) { if (stats.hits > golpe.n) golpe.t = run.t; golpe.n = stats.hits; }
  const d = run.t - golpe.t; return d >= 0 && d < .12 ? 1 - d / .12 : 0;
}
