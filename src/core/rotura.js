// QUE PARTE DEL AVION PEGO (23/12, el autor: "tambien las colisiones y sus fisicas en los aviones, si colisiona un ala, romper esa ala, y asi").
// SOLO PRESENTACION: el choque cuesta el avion igual que siempre y en el mismo cuadro. Esto dice por donde se rompe.
//   'ala' (con `lado` -1 izquierda / 1 derecha y `corte`, a que fraccion de la envergadura se parte) · 'cola' · 'panza' · 'trompa' (de lleno)
// Lo anota systems/collision.js en el cuadro del choque y lo toma core/fx.js `arrastrar`.
import { run } from './run.js';
import { upgrade } from './upgrade.js';

/** `q`: la caja contra la que pego { x, hw, oy, hh }. `pw`, `ph`: las semi-medidas del avion (core/hitbox.js planeBox). */
export function parteDelGolpe(px, py, q, pw, ph) {
  const a = Math.max(-pw, q.x - q.hw - px), b = Math.min(pw, q.x + q.hw - px);
  const abajo = Math.max(-ph, q.oy - q.hh - py), arriba = Math.min(ph, q.oy + q.hh - py);
  const borde = pw * 0.98, ala = (lado, c) => ({ parte: 'ala', lado, corte: Math.max(0.3, Math.min(0.8, c / pw)) });
  if (a > b) return ala(q.x > px ? 1 : -1, pw * 0.7);   // (el barrido del casco a ras: lo engancho de costado)
  if (a > pw * 0.2) return ala(1, a);
  if (b < -pw * 0.2) return ala(-1, -b);
  if (abajo > ph * 0.3) return { parte: 'cola', lado: 0, corte: 0 };
  if (arriba < -ph * 0.3) return { parte: 'panza', lado: 0, corte: 0 };
  if (b >= borde && a > -pw * 0.45) return ala(1, 0.3 * pw);
  if (a <= -borde && b < pw * 0.45) return ala(-1, 0.3 * pw);
  return { parte: 'trompa', lado: 0, corte: 0 };
}
let ultimo = null, cuando = -9;
export function anotaGolpe(px, py, q, pw, ph) { ultimo = parteDelGolpe(px, py, q, pw, ph); cuando = run.t; }
/** Lo que pego recien; si nadie lo anoto (el agua, una ola, el suelo): el ala que va baja, o la panza. null con UPGRADE apagado: todo como antes. */
export function tomaGolpe(vx, pared) {
  if (!upgrade('fuego')) return null;
  const g = ultimo && Math.abs(run.t - cuando) < 0.1 ? ultimo : null; ultimo = null;
  if (g) return g;
  if (pared) return { parte: 'trompa', lado: 0, corte: 0 };
  return Math.abs(vx || 0) > 6 ? { parte: 'ala', lado: Math.sign(vx), corte: 0.68 } : { parte: 'panza', lado: 0, corte: 0 };
}
