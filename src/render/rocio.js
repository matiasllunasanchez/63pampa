// EL ROCIO (11/12, el autor, de un juego de surf en pixel art: "extraer la mecanica de salpicada para usar en el agua en
// general y mejorar el agua y sus salpicaduras"). La salpicadura no es un bloque blanco: es una NUBE DE PUNTOS de un
// pixel, densa en el medio y rala en el borde, que se abre y se apaga. Esto la dibuja en un ovalo de pantalla (cx, cy,
// radios rx, ry): `n` puntos sembrados por `sem` (estables cuadro a cuadro: no titilan), con color y alfa. Lo usa la
// estela del avion (world.js drawWake) y lo puede usar cualquier agua que salpique.
import { pxFino } from './ctx.js';
import { tinte } from './salpicadura.js';

function hash(a, b) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Una nube de rocio. `sube` (px) corre los puntos de afuera hacia arriba: el rocio que vuela, no un charco. */
export function rocio(ctx, cx, cy, rx, ry, n, sem, color, alfa, sube = 0) {
  if (!(alfa > 0.01) || n < 1) return;
  color = tinte(color);   // (con el mar nuevo, el agua toma su luz)
  ctx.fillStyle = color;
  const N = Math.min(60, Math.round(n));
  for (let i = 0; i < N; i++) {
    const a = hash(sem, i * 2 + 1) * Math.PI * 2, r = Math.sqrt(hash(sem, i * 2 + 2));   // parejo en el ovalo
    const d = r * r;                                                                   // y mas tupido en el medio
    ctx.globalAlpha = alfa * (1 - 0.7 * d);
    pxFino(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d - sube * d, 0.5, 0.5, color);
  }
}
