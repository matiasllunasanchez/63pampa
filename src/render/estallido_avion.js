// EL AVION QUE REVIENTA (13/12): el dibujo del racimo, las bocanadas, las esquirlas y el fuego de los meteoros
// (la logica y el porque en core/fx.js `estallidoAvion` y data/despiece.js ESTALLIDO_AVION).
// Pixel art de tonos planos: cada bocanada es un disco con su luz arriba a la izquierda y su sombra abajo, como las
// esferas del video de referencia pero a la escala de la casa. Todo con alfa entera salvo el humo que se apaga.
import { ctx, px } from './ctx.js';
import { proj } from '../core/fx.js';
import { ESTALLIDO_AVION } from '../data/despiece.js';

const R = ESTALLIDO_AVION.RACIMO;
// el ciclo del fuego que se enfria: [hasta (fraccion de la vida), color, luz]
const FUEGO = [
  [0.035, '#fff6d8', '#ffffff'],
  [0.11, '#ffd23a', '#fff1a0'],
  [0.22, '#ff9a1f', '#ffc95a'],
  [0.34, '#e0581c', '#ff8a3a'],
  [0.46, '#8a3a1e', '#a24a26'],
  [0.6, '#4a3a33', '#55443c'],
  [9, '#2f2b29', '#3d3936'],
];
const tono = u => { for (const f of FUEGO) if (u < f[0]) return f; return FUEGO[FUEGO.length - 1]; };

// tope de radio en pantalla: lo que te pasa pegado a la cabina no tapa el cuadro entero
const R_MAX = 46;
// lo muy cercano se desvanece (te paso por el ala, no es algo que estes mirando), como el escombro de siempre
const cerca = z => Math.max(0, Math.min(1, (z - 3) / 9));
function disco(x, y, r, c, luz, sombra) {
  r = Math.max(1, Math.round(Math.min(R_MAX, r)));
  ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), r, 0, 6.2832); ctx.fillStyle = sombra || c; ctx.fill();
  if (sombra) { ctx.beginPath(); ctx.arc(Math.round(x - r * 0.12), Math.round(y - r * 0.12), Math.max(1, Math.round(r * 0.9)), 0, 6.2832); ctx.fillStyle = c; ctx.fill(); }
  if (r >= 3) { ctx.beginPath(); ctx.arc(Math.round(x - r * 0.32), Math.round(y - r * 0.32), Math.max(1, Math.round(r * 0.45)), 0, 6.2832); ctx.fillStyle = luz; ctx.fill(); }
}

/** El racimo: las bocanadas de la bola, cada una con su edad. Con un radio minimo en pantalla (R.MIN_PX) que agranda el
 *  racimo entero alrededor de su centro: de lejos se lee una explosion, no un punto. */
function drawRacimo(o) {
  const s0 = proj(o.x, o.y, o.z);
  const rMax = o.b.reduce((m, b) => Math.max(m, b.r), 0) || 1;
  const m = Math.max(1, R.MIN_PX / (rMax * s0.k));
  const vejez = o.chunkT / o.vida;
  const fade = Math.min(1, (1 - vejez) / 0.3), nCerca = cerca(o.z);
  if (nCerca <= 0) return;
  // las mas viejas (ya humo) atras, las calientes adelante
  const orden = o.b.map((b, i) => [b, o.chunkT - b.t0, i]).filter(e => e[1] >= 0).sort((a, b) => b[1] - a[1]);
  ctx.save();
  for (const [b, a] of orden) {
    const u = a / o.vida;
    const g = Math.min(1, a / R.CRECE), crece = 1 - (1 - g) * (1 - g);
    const r = b.r * (0.3 + 0.7 * crece) * (1 + 0.35 * u) * s0.k * m;
    const x = s0.x + b.dx * s0.k * m * (1 + 0.4 * u), y = s0.y - b.dy * s0.k * m * (1 + 0.4 * u) - u * 1.2 * s0.k * m;
    const [c, luz] = tono(u);
    ctx.globalAlpha = (u > 0.6 ? Math.max(0, fade) * 0.92 : 1) * nCerca;
    disco(x, y, r, c, luz, u > 0.34 ? '#1f1c1b' : null);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/** La bocanada de la estela: caliente al nacer (si viene de un meteoro), despues humo que crece y se apaga. */
function drawBocanada(o) {
  const s = proj(o.x, o.y, o.z);
  if (s.k <= 0) return;
  const u = o.chunkT / o.vida;
  const r = (o.r0 + (o.r1 - o.r0) * Math.sqrt(u)) * s.k;
  const caliente = o.fuego && o.chunkT < 0.12;
  const c = caliente ? (o.chunkT < 0.05 ? '#ffc24a' : '#d0601e') : '#2f2b29';
  ctx.globalAlpha = (caliente ? 1 : Math.max(0, 0.9 * (1 - Math.pow(u, 1.4)))) * cerca(o.z);
  disco(s.x, s.y, Math.min(40, r), c, caliente ? '#ffe08a' : '#4b4642', null);
  ctx.globalAlpha = 1;
}

/** La esquirla: una chapita que tumba — se afina y se ensancha con el giro, y alterna la cara clara y la oscura. */
function drawEsquirla(o) {
  const s = proj(o.x, o.y, o.z);
  if (s.k <= 0) return;
  const r = Math.min(5, Math.max(1, o.size * 2 * s.k));
  const sn = Math.sin(o.spin), h = Math.max(1, Math.round(r * Math.abs(sn)));
  ctx.globalAlpha = Math.min(1, (o.vida - o.chunkT) / 0.5, Math.max(0, (o.z - 2) / 6));
  px(Math.round(s.x - r / 2), Math.round(s.y - h / 2), Math.max(1, Math.round(r)), h, sn > 0.6 ? '#9aa3aa' : o.c);
  ctx.globalAlpha = 1;
}

/** Dibuja un liviano (racimo, esquirla o bocanada). */
export function drawLiviano(o) {
  if (o.liviano === 'racimo') drawRacimo(o);
  else if (o.liviano === 'humo') drawBocanada(o);
  else drawEsquirla(o);
}

/** EL FUEGO del meteoro, pegado a su pieza (en coordenadas de pantalla, sin el giro): un nucleo que titila y su halo. */
export function drawFuegoMeteoro(o, r) {
  const s = proj(o.x, o.y, o.z);
  const t = o.chunkT * 22 + o.ph, f = 0.85 + 0.15 * Math.sin(t) + 0.08 * Math.sin(t * 2.7);
  const R0 = Math.max(2, Math.min(9, r * 0.42) * f);
  disco(s.x, s.y, R0 * 1.25, '#e0581c', '#ff9a1f', null);
  disco(s.x, s.y, R0 * 0.8, '#ffb23a', '#fff1a0', null);
  if (R0 >= 3) disco(s.x, s.y, R0 * 0.38, '#fff6d8', '#ffffff', null);
}
