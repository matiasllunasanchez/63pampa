// LO QUE EL AVION ATRAVIESA (25/12/2026): las cuentas de la columna de agua que se parte. Sin dibujo ni sonido (render/cruce.js, game.js).
import { COLUMNA } from '../data/tuning.js';
import { run } from './run.js';

export const ANCHO = 10;   // m que se abre cada pared de agua
/** Cuanto se abrio el surco a los `t` s: 0 = recien cruzado, 1 = abierto. */
export const abre = t => (t <= 0 ? 0 : 1 - Math.exp(-t * 5.5));
/** EL EMPUJON: hacia el lado por el que entraste. `dx` = avion menos columna; en el centro exacto, `moneda` (-1/1) decide. Velocidad en m/s. */
export const empujon = (dx, moneda = 1) => (Math.abs(dx) < 0.05 ? Math.sign(moneda) || 1 : Math.sign(dx)) * COLUMNA.EMPUJE;
/** Un paso del empujon `v`: { dx, v } = cuanto te corre este cuadro y lo que queda. En total corre EMPUJE · FRENA metros, con cualquier dt. */
export function pasoEmpujon(v, dt) { if (!v) return { dx: 0, v: 0 }; const q = v * Math.exp(-dt / COLUMNA.FRENA); return { dx: (v - q) * COLUMNA.FRENA, v: Math.abs(q) < 0.05 ? 0 : q }; }
/** EL HUECO en lo que todavia se ve de la nube: cuanto se corre hacia afuera un copo que estaba en `x` (m). */
export const corre = (o, x) => { if (!o.surco) return x; const d = x - o.surco.x, w = 3.2 * abre(run.t - o.surco.t); return o.surco.x + (d < 0 ? -1 : 1) * Math.hypot(d, w); };
