// LOS MISILES CON LA CONCENTRACION, EN LAS ISLAS (25/12, el autor: "los misiles qe te tiran durante la concentracion te 'miran' y
// deberian detenerse en el tiempo"). En las islas un misil vive en el CARRIL, que gira con el avion. Con la concentracion el avion
// vira en segundos de verdad y el mundo no: el carril barria al misil casi quieto y siempre lo tenias en la nariz, apuntandote.
// Aca se le devuelve lo que el avion giro DE MAS (lo que no le corresponde al reloj del mundo): queda en su lugar del mapa.
// Puro: lo llama systems/islas/islas.js; sin concentracion el angulo es 0 y no toca nada.
import { AIM9 } from '../data/tuning.js';

const ENDEREZA = 1.2;   // rad por segundo DEL MUNDO con que la nariz (lo que se dibuja) vuelve a buscarte

/** ¿Lo lleva su propio camino, atado al avion? (el Sidewinder de la cola: core/aim9.js `pasoCola`) */
const atado = m => m.tipo === 'aim9' && m.modo === 'cola' && m.fase !== 'perdido';

/** El avion giro `ang` rad de mas. `x`, `pz`: donde esta en el carril; `dist`: run.dist (la estela se anota en profundidad de mundo);
 *  `lat(dx, dz)`: lo de costado que pide la linea de un guiado (data/islas_teatro.js `misilLat`). */
export function girar(ms, ang, { x, pz, dist = 0, lat = null }) {
  if (!ang) return;
  const c = Math.cos(ang), s = Math.sin(ang);
  const punto = (o, kx, kz, piso) => { const l = o[kx] - x, d = o[kz] - piso; o[kx] = x + l * c - d * s; o[kz] = piso + d * c + l * s; };
  for (const m of ms) {
    if (atado(m)) continue;
    if (m.tipo === 'aden') { punto(m, 'x0', 'z0', pz); m.tx = x + (m.tx - x) * c; }
    punto(m, 'x', 'z', pz);
    for (const p of m.tr || []) punto(p, 'x', 'z', pz);
    for (const p of m.__islasL || []) punto(p, 'x', 'zw', pz + dist);
    if (m.tipo === 'aim9') { if (m.modo === 'frente') m.vx = m.vx * c + AIM9.FRENTE_V * s; }   // (su rumbo tambien queda como estaba en el mapa)
    else if (lat && !m.tracer && m.tipo !== 'wolf' && m.tipo !== 'aden') m.lat = Math.max(m.lat || 0, lat(m.x - x, m.z - pz));
    m.desv = (m.desv || 0) + ang;
  }
}
/** La nariz vuelve de a poco, con el reloj del mundo. */
export function endereza(ms, dt) {
  for (const m of ms) if (m.desv) m.desv = Math.abs(m.desv) <= ENDEREZA * dt ? 0 : m.desv - Math.sign(m.desv) * ENDEREZA * dt;
}
/** El carril se corrio `dx` de costado con el avion (el fin del derrape): los misiles no se corren con el. */
export function correr(ms, dx) {
  for (const m of ms) {
    m.x -= dx;
    for (const k of ['x0', 'tx', 'ax', 'pbx', 'bx0']) if (typeof m[k] === 'number') m[k] -= dx;
    for (const p of m.tr || []) p.x -= dx;
    for (const p of m.__islasL || []) p.x -= dx;
  }
}
