// LAS ZONAS DEL GAS (12/12, data/tuning.js GAS_ZONAS): la palanca del REGULADOR es CONTINUA (0..1, se queda donde la dejas) y
// las cuatro zonas —cortadas en 25/50/75— son bandas: velocidad, recarga del turbo y colores del reloj. (El primer corte la
// hacia de muescas, de a 25 por toque; 12/12, pedido del autor via DEMO: sin escalones, que pueda quedar en 74 o 76.)
// Pura, sin imports del juego: la usan el vuelo (systems/flight.js), el despegue y el aterrizaje (game.js) y tools/unit.js.
import { GAS_ZONAS } from '../data/tuning.js';

const N = GAS_ZONAS.MUESCAS;

/** La zona (0..4) de la aguja `th`: 0 apagado, 1 hasta 25 %, 2 hasta 50, 3 hasta 75, 4 de ahi al 100. */
export const zonaDe = th => (th || 0) <= 1e-6 ? 0 : Math.min(N, Math.ceil(Math.min(1, th) * N - 1e-6));
/** La zona en la que esta la palanca de `r` (run). */
export const muescaDe = r => zonaDe(r.throttle || 0);

/** Un paso de la palanca, continuo: `sube`/`baja` la corren a 1/`barreS` por segundo, `eje` (el stick der., -1..1) suma su
 *  parte. `salto` (22/12): lo que pidio la ruedita, de una. `sinSubir` (sin nafta, motor cortado): solo baja. */
export function pasoMuesca(r, dt, { sube = false, baja = false, eje = 0, salto = 0, barreS = 1, sinSubir = false } = {}) {
  let mano = (sube ? 1 : 0) - (baja ? 1 : 0) + (eje || 0);
  if (sinSubir) { mano = Math.min(0, mano); salto = Math.min(0, salto); }
  r.throttle = Math.max(0, Math.min(1, (r.throttle || 0) + mano * dt / Math.max(0.05, barreS) + salto));
  return r.throttle;
}

/** La velocidad (sobre la de siempre) con la aguja en `th` (0..1): entre corte y corte, en linea. */
export function velMuesca(th) {
  const V = GAS_ZONAS.VEL, x = Math.max(0, Math.min(1, th || 0)) * N, i = Math.min(N - 1, Math.floor(x));
  return V[i] + (V[i + 1] - V[i]) * (x - i);
}
/** Lo que recarga el turbo en la zona `m`, sobre su ritmo de siempre. */
export const cargaMuesca = m => GAS_ZONAS.CARGA[Math.max(0, Math.min(N, m | 0))];
/** ¿Hay turbo con la aguja en `th`? (12/12, el autor: "el turbo debe ser posible lanzar en las ultimas dos zonas"): en la
 *  zona TURBO_ZONA (3) y la 4, o sea pasando el 50 % */
export const turboEn = th => zonaDe(th) >= GAS_ZONAS.TURBO_ZONA;
/** (compatibilidad) ¿hay turbo en la zona `m`? */
export const turboEnMuesca = m => (m | 0) >= N;
