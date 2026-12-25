// LOS IMPACTOS (23/12, el autor: "las balas con sus colores y sus impactos… quiza como chispazos"): donde pego algo, para que render/fuego_nuevo.js
// lo dibuje. Solo se anota: no cambia daño, puntos ni tiempos, y no gasta azar del juego (la semilla sale de una cuenta).
//   clase: 'metal' (chapa: chispas blancas y naranjas) · 'hierro' (el puente: puro chispazo, casi sin humo) · 'tierra' (terrones y polvo) · 'choque' (metal contra algo macizo, grande)
import { upgrade } from './upgrade.js';
import { run } from './run.js';
export const impactos = [];
let n = 0;
/** `pega` puede ser tambien EL AVION que choco (el objeto): el impacto lo sigue y va dibujado encima de todo. `k` = tamaño (1 = una bala de 20 mm). `pega`: va con el buque, que se dibuja con la profundidad comprimida. */
export function impacta(x, y, z, clase = 'metal', k = 1, pega = null) {
  if (!upgrade('fuego') || !(z > 2)) return;
  impactos.push({ x, y, wz: run.dist + z, clase, k, pega, t0: run.t, s: (n = (n + 1) % 99991) * 13 + 7 });
  if (impactos.length > 48) impactos.shift();
}
