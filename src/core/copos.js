// LOS COPOS NEGROS (22/12): lo que comparten sus dos dibujos, el del pasillo (render/copos.js) y el 3D de LAS ISLAS
// (systems/islas/copos3d.js) — la forma de la mancha, su tamaño y cuanto se ve. PURO: sin lienzo; cada uno pinta el suyo con `manchas`.
import { COPOS as C } from '../data/copos.js';

export const LADO = 28, FORMAS = 4;          // (chico y estampado sin suavizar: el mismo pixel que las columnas de agua, no un globo liso)
const ruido = (x, y, f) => { const n = Math.sin(x * 12.9898 + y * 78.233 + f * 37.7) * 43758.5453; return n - Math.floor(n); };
/** LAS CUATRO MANCHAS, en fila, de LADO x LADO cada una: llama a `punto(x, y, color)` por cada pixel. De noche, el borde mas claro. */
export function manchas(noche, punto) {
  // el borde deshilachado, el cuerpo negro y el lomo apenas mas claro (la luz viene de arriba)
  const [borde, cuerpo, lomo] = noche ? ['#5b6a78', '#171d24', '#36424d'] : ['#3a3f42', '#0f1113', '#292e31'];
  for (let f = 0; f < FORMAS; f++) {
    const bolas = [[0, 0, 6.5]];
    for (let i = 0; i < 6; i++) { const an = i * 1.047 + f * 1.3, d = 4 + 3.5 * ruido(i, 1, f); bolas.push([Math.cos(an) * d * 1.25, Math.sin(an) * d * 0.8, 2.4 + 2.6 * ruido(i, 2, f)]); }
    for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) {
      let m = -9, my = 0;
      for (const [bx, by, br] of bolas) { const q = br - Math.hypot(x + 0.5 - LADO / 2 - bx, y + 0.5 - LADO / 2 - by); if (q > m) { m = q; my = by; } }
      const n = ruido(x, y, f);
      if (m < -1.6 || (m < 0.6 && n < 0.35 - m * 0.3)) continue;
      punto(f * LADO + x, y, m < 0.6 ? borde : (y - LADO / 2 < my - 1 && m < 3 && n < 0.6) ? lomo : cuerpo);
    }
  }
}

/** El radio (en unidades de mundo) y cuanto se ve un copo segun su edad. La misma cuenta en el pasillo y en LAS ISLAS (copos3d.js). */
export const radio = c => c.r * (0.55 + 1.45 * Math.sqrt(Math.max(0, c.t) / c.vida));
export const alfa = c => { const u = c.t / c.vida; return C.ALFA * Math.min(1, c.t / 0.08) * (1 - u * u); };
/** Cuanto queda de un copo en (x, y), de radio `r` px, por lo que no puede tapar (`cuida`: puntos de pantalla). */
export function cuidado(x, y, r, cuida) {
  let k = 1;
  for (const q of cuida) { const d = Math.hypot(q.x - x, q.y - y) - r; if (d < C.CUIDA) k *= Math.max(0.12, d / C.CUIDA); }
  return k;
}
