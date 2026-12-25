// LO QUE REVIENTA CERCA VA DELANTE DE LA NIEBLA (25/12, el autor: "en el horizonte de la niebla cortaba la mitad superior de mi explosion, como si
// estuviese pasando por detras de la niebla, pero la mitad inferior sucedia normalmente con color normal"). La niebla se pinta por filas: abajo del
// horizonte la fila dice la distancia, y cerca tapa poco; arriba tapa parejo, porque ahi supone cielo. Una bola a 16 m quedaba partida justo en esa linea.
// Las nubes de lo alto y la niebla del frente hacian lo mismo.
//
// Fuego, humo, pedazos y agua que esten cerca se pintan otra vez DESPUES de todo eso, con UNA sola opacidad: la de la niebla que hay hasta su distancia.
// De LEJOS para alla queda como siempre, detras; en el medio se funde. Los obstaculos no: que la niebla los esconda es el juego.
import { run } from '../core/run.js';
import { plane } from '../core/state.js';
import { PZ } from './ctx.js';

const TIPOS = new Set(['airboom', 'boom', 'chunk', 'sec', 'humo', 'onda', 'salpica']);
export const LEJOS = 75, CERCA = 45;
/** ¿Hay en este cuadro algo que tape lo cercano? `n`: la niebla de ahora ({ fade, vis, techo }, systems/fog.js); `nube`: la capa de lo alto esta a la vista. */
export const hayVelo = (n, nube) => nube || n.fade > 0.002 || !!(run.frente && (run.frente.niebla > 0.01 || run.frente.oscuro > 0.01));
/** Cuanto de `o` se pinta por delante del velo: 0 = nada (va detras, como siempre), 1 = entero. */
export function porDelante(o, n) {
  if (!TIPOS.has(o.type) || !(o.z < LEJOS)) return 0;
  const u = Math.min(1, (LEJOS - o.z) / (LEJOS - CERCA)), adentro = Math.max(0, Math.min(1, (n.techo - plane.y) / 3.5));
  return u * u * (3 - 2 * u) * (1 - n.fade * adentro * (1 - Math.exp(-Math.max(0, o.z - PZ) / n.vis)));
}
/** Dibuja `f` con toda su opacidad multiplicada por `k` (cada dibujo pone la suya; aca se le agrega esta). */
const ALFA = typeof CanvasRenderingContext2D !== 'undefined' ? Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'globalAlpha') : null;
export function conOpacidad(ctx, k, f) {
  if (k > 0.99 || !ALFA) return f();
  Object.defineProperty(ctx, 'globalAlpha', { configurable: true, get() { return ALFA.get.call(this) / k; }, set(v) { ALFA.set.call(this, v * k); } });
  try { ctx.globalAlpha = 1; f(); } finally { delete ctx.globalAlpha; ctx.globalAlpha = 1; }
}
