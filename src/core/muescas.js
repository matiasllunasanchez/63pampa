// LA PALANCA DE MUESCAS (12/12, data/tuning.js GAS_ZONAS): el gas del REGULADOR en 0 / 25 / 50 / 75 / 100. Pura, sin
// imports del juego: la usan el vuelo (systems/flight.js), la carrera de despegue y el aterrizaje (game.js), y tools/unit.js.
import { GAS_ZONAS } from '../data/tuning.js';

const N = GAS_ZONAS.MUESCAS;

/** La muesca (0..4) en la que esta la palanca. */
export const muescaDe = r => Math.max(0, Math.min(N, r.regMuesca | 0));

/** Un paso de la palanca. `sube`/`baja`: botones apretados; `eje`: el stick der. (-1..1); `tope`: la muesca mas alta
 *  permitida este cuadro (frenando, 1; sin nafta, la actual); `barreS`: lo que tarda la aguja de punta a punta.
 *  Si alguien escribio `r.throttle` por fuera (el relevo, el despegue), la muesca lo toma (la mas cercana). */
export function pasoMuesca(r, dt, { sube = false, baja = false, eje = 0, tope = N, barreS = 1, sinSubir = false } = {}) {
  if (r.regTh == null || Math.abs((r.throttle || 0) - r.regTh) > 1e-6) {
    r.regMuesca = Math.round(Math.max(0, Math.min(1, r.throttle || 0)) * N);
    if (r.regTh == null && r.regMuesca === 0 && (r.throttle || 0) > 0) r.regMuesca = 1;
  }
  const dir = (sube || eje > GAS_ZONAS.EJE ? 1 : 0) - (baja || eje < -GAS_ZONAS.EJE ? 1 : 0);
  if (dir !== (r.regDir || 0)) { r.regDir = dir; r.regRep = 0; if (dir) mover(r, dir, sinSubir); }
  else if (dir) { r.regRep = (r.regRep || 0) + dt; if (r.regRep >= GAS_ZONAS.REPITE_S) { r.regRep = 0; mover(r, dir, sinSubir); } }
  const obj = Math.min(muescaDe(r), Math.max(0, tope)) / N, th = r.throttle || 0, v = dt / Math.max(0.05, barreS);
  r.throttle = th < obj ? Math.min(obj, th + v) : Math.max(obj, th - v);
  r.regTh = r.throttle;
  return r.throttle;
}
function mover(r, dir, sinSubir) {
  if (dir > 0 && sinSubir) return;
  r.regMuesca = Math.max(0, Math.min(N, muescaDe(r) + dir));
}

/** La velocidad (sobre la de siempre) con la aguja en `th` (0..1): entre muesca y muesca, en linea. */
export function velMuesca(th) {
  const V = GAS_ZONAS.VEL, x = Math.max(0, Math.min(1, th || 0)) * N, i = Math.min(N - 1, Math.floor(x));
  return V[i] + (V[i + 1] - V[i]) * (x - i);
}
/** Lo que recarga el turbo en la muesca `m`, sobre su ritmo de siempre. */
export const cargaMuesca = m => GAS_ZONAS.CARGA[Math.max(0, Math.min(N, m | 0))];
/** ¿Hay turbo en la muesca `m`? */
export const turboEnMuesca = m => (m | 0) >= GAS_ZONAS.TURBO_DESDE;
