// MISIL CONTRA BOMBA (25/12/2026, el autor: "explicacion clara del personaje con GRAFICOS no TEXTO de qe es una bomba y no un misil, graficamente
// como cae el misil versus como cae la bomba"): la lamina del tutorial, de costado y animada. El misil, quieto y tachado.
// La bomba: cae en curva y sigue con la velocidad del avion, asi que siempre va debajo de el; pega cuando el avion llega.
// Es un esquema: las distancias no estan a escala. Las unicas palabras: los dos nombres, ESTO NO y ESTO SÍ.
import { ctx, DW as W, labelFont } from './ctx.js';
import { ICONO_BUQUE } from '../data/iconos.js';
import { P } from '../data/palette.js';
import { T } from '../core/i18n.js';
import { marcoVoz } from './hud.js';
import { buqueA } from './barra_alta.js';

export const MB_ALTO = 84;
const T_BOMBA = 3.5;
/** El A-4 de costado, la nariz a la derecha: LADO=a4c node tools/siluetas.js (la malla del juego). */
const A4 = {w:1,h:0.301,l:[[-0.495,-0.161,-0.398,-0.159,-0.335,-0.059,-0.325,-0.056,-0.316,-0.048,-0.315,-0.042,-0.317,-0.032,-0.278,0.018,-0.09,0.006,0.001,0.002,0.061,0.004,0.066,-0.002,0.095,-0.013,0.138,-0.022,0.186,-0.02,0.203,-0.017,0.217,-0.018,0.223,-0.017,0.228,-0.008,0.255,0.006,0.26,0.012,0.261,0.024,0.409,0.057,0.463,0.073,0.503,0.09,0.51,0.098,0.509,0.109,0.5,0.116,0.478,0.122,0.41,0.138,0.311,0.151,0.177,0.159,0.053,0.162,-0.14,0.159,-0.241,0.152,-0.271,0.154,-0.349,0.144,-0.441,0.138,-0.461,0.132,-0.468,0.136,-0.504,0.136,-0.511,0.126,-0.511,0.044,-0.504,0.034,-0.486,0.033,-0.506,-0.148,-0.505,-0.156]]};
let lado = null;
function avionLado(x, y, largo, col) {
  if (!lado) { lado = new Path2D(); for (const l of A4.l) { lado.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) lado.lineTo(l[i], l[i + 1]); lado.closePath(); } }
  ctx.save(); ctx.translate(x, y); ctx.scale(largo, largo); ctx.fillStyle = col; ctx.fill(lado, 'evenodd'); ctx.restore();
}
const pol = (...q) => { ctx.beginPath(); for (let i = 0; i < q.length; i += 2) if (i) ctx.lineTo(q[i], q[i + 1]); else ctx.moveTo(q[i], q[i + 1]); ctx.closePath(); ctx.fill(); };
/** El misil: finito, con aletas y su llama. */
function misil(x, y, t) {
  ctx.fillStyle = '#ff9a3c'; pol(x - 6, y - 0.9, x - 10 - 1.6 * Math.sin(t * 60), y, x - 6, y + 0.9);
  ctx.fillStyle = '#eef3f5'; ctx.fillRect(x - 6, y - 0.75, 10.5, 1.5); pol(x + 4.5, y - 0.75, x + 7, y, x + 4.5, y + 0.75);
  pol(x - 1.5, y, x - 3.6, y - 2.5, x - 4.6, y - 2.5, x - 3.6, y, x - 4.6, y + 2.5, x - 3.6, y + 2.5);
}
/** La bomba: gorda, sin motor, con la cola en cruz. */
function bomba(x, y, giro) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(giro); ctx.fillStyle = '#eef3f5';
  ctx.beginPath(); ctx.ellipse(0.6, 0, 4, 1.7, 0, 0, Math.PI * 2); ctx.fill(); pol(-2.2, -0.9, -5, -2, -5, 2, -2.2, 0.9); ctx.restore();
}
function pega(x, y, u) {
  if (u <= 0 || u >= 1) return; const a = ctx.globalAlpha; ctx.globalAlpha = a * (1 - u);
  ctx.fillStyle = '#ff9a3c'; ctx.beginPath(); ctx.arc(x, y, 5 + 9 * u, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff2c8'; ctx.beginPath(); ctx.arc(x, y, 3 + 5 * u, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = a;
}
/** Un camino punteado por `f(u)` = [x, y], de 0 a `hasta`. */
function puntos(f, hasta, n, col) { ctx.fillStyle = col; for (let i = 1; i <= n; i++) { const u = i / n; if (u > hasta) break; const [x, y] = f(u); ctx.fillRect(x - 0.5, y - 0.5, 1, 1); } }

/** La altura de la bomba, de 0 (sale) a 1 (pega): cae cada vez mas rapido. */
export const caida = u => u * u;

/** (25/12, el autor: "hagamos una cruz tachada, que diga arriba MISIL y abajo ASI NO, y a la derecha igual ASI SI verde"; "quiza directamente mostrarte
 *  como es la caida de la bomba"): el misil chiquito, quieto y tachado; lo unico que se mueve es la bomba, que cae una y otra vez. */
export function drawMisilBomba({ t = 0, a = 1, y0 = 76 }) {
  const XI = W * 0.24, mar = y0 + 58, alto = y0 + 26, blancoY = mar - 4, NO = '#ff5a44', SI = '#6fe07c';
  ctx.save(); ctx.globalAlpha = a; marcoVoz(4, y0, W - 8, MB_ALTO); ctx.textBaseline = 'middle'; ctx.lineCap = 'round';
  const rotulo = (txt, x, y, n, col) => { ctx.textAlign = 'center'; ctx.font = labelFont(n); ctx.fillStyle = col; ctx.fillText(T(txt), x, y); };
  // MISIL: ESTO NO, chiquito arriba a la izquierda (25/12, el autor: "'ESTO NO' pero chiquito, sin darle tanto peso visual"): el dibujo es de la bomba
  { const x0 = 12, PW = XI - 18, cx = x0 + PW / 2, my = y0 + 21;
    rotulo('demoQueMisil', cx, y0 + 9, 6, '#aeb9bd'); ctx.globalAlpha = a * 0.6;
    puntos(v => [cx - 20 + 26 * v, my], 1, 9, '#ff9a3c'); misil(cx + 12, my, 0);
    ctx.globalAlpha = a * 0.8; ctx.strokeStyle = NO; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx - 9, my - 6); ctx.lineTo(cx + 9, my + 6); ctx.moveTo(cx + 9, my - 6); ctx.lineTo(cx - 9, my + 6); ctx.stroke();
    rotulo('demoAsiNo', cx, y0 + 33, 5.5, NO); ctx.globalAlpha = a; }
  // BOMBA: ESTO SI. La misma x para el avion y la bomba, todo el tiempo: la linea que los une es lo que hay que ver
  { const x0 = XI + 6, PW = W - 10 - x0, cx = x0 + PW / 2, buque = x0 + PW - 30, sale = x0 + 34, tl = t % T_BOMBA, suelta = 0.6, llega = 2.5, u = (tl - suelta) / (llega - suelta), xA = sale + (buque - sale) / (llega - suelta) * (tl - suelta), y1 = alto + 5;
    rotulo('demoQueBomba', cx, y0 + 9, 8, '#e8eef0');
    ctx.fillStyle = '#3f6f86'; ctx.fillRect(x0, mar, PW, 0.8); buqueA(buque, mar + 0.5, ICONO_BUQUE.log, P.warn, 30);
    const f = k => [sale + (buque - sale) * k, y1 + (blancoY - y1) * caida(k)];
    ctx.globalAlpha = a * 0.35; puntos(f, 1, 30, '#eef3f5'); ctx.globalAlpha = a;   // (el camino entero, tenue: la caida se ve aunque el dibujo recien arranque)
    if (u > 0) puntos(f, Math.min(1, u), 30, '#eef3f5');
    if (u > 0 && u < 1) {
      const [x, y] = f(u); ctx.fillStyle = P.accent; for (let k = y1 + 1; k < y - 3; k += 3) ctx.fillRect(x - 0.35, k, 0.7, 1.5);
      bomba(x, y, Math.atan2((blancoY - y1) * 2 * u, buque - sale));
    } else if (u <= 0) bomba(xA, y1, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0 + 1, PW + 3, MB_ALTO - 2); ctx.clip(); avionLado(xA, alto, 24, '#c9d3d7'); ctx.restore();
    pega(buque, blancoY, (tl - llega) / 0.7);
    rotulo('demoAsiSi', cx, y0 + MB_ALTO - 10, 10, SI); }
  ctx.restore();
}
