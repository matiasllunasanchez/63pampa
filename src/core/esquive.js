// EL ESQUIVE: la chance de que un disparo que te alcanza pase de largo (data/perfiles.js ESQUIVE). Puro, sin estado:
// lo usa systems/damage.js antes de cobrar el impacto y tools/unit.js lo prueba.
import { ESQUIVE, COMPLEJIDAD } from '../data/perfiles.js';

/** El tope de la chance: el de la pirueta en curso, por su nivel (ESQUIVE.TOPE_NIVEL), o el de siempre. */
export const topeEsquive = mv => (mv && ESQUIVE.TOPE_NIVEL[COMPLEJIDAD[mv] || 0]) || ESQUIVE.TOPE;

/** ¿Esta causa es un disparo (se puede esquivar)? */
export const esDisparo = cause => ESQUIVE.CAUSAS.includes(cause);

/** La chance (0..TOPE) con esquive `base`, clase de maniobras `clase`, la pirueta en curso `mv` (o null) y cuanto esta
 *  ROLANDO (`rola` 0..1: la velocidad del giro libre sobre la del tonel). Pirueta y rolido no se suman: va la mayor. */
export function chanceEsquive(base, clase, mv, rola = 0, vel = null) {
  const k = ESQUIVE.CLASE[clase] ?? 1, TOPE = topeEsquive(mv);
  const bono = Math.max(mv ? (ESQUIVE.PIRUETA[mv] || 0) * k : 0, Math.max(0, Math.min(1, rola || 0)) * ESQUIVE.ROLIDO * k);
  if (vel == null) return Math.max(0, Math.min(TOPE, (base || 0) + bono));
  // LA VELOCIDAD MANDA (12/12, el autor: "la velocidad del avion debe ser directamente proporcional a la capacidad de esquive
  // de cualquier elemento que te puede matar… las piruetas aumentan o multiplican esa probabilidad base"): la base es la del
  // avion mas VEL.K, por la velocidad sobre la de siempre (`vel`, tope VEL.MAX); la pirueta (o el rolido) la MULTIPLICA
  const V = ESQUIVE.VEL, u = Math.max(0, Math.min(V.MAX, vel));
  return Math.max(0, Math.min(TOPE, ((base || 0) + V.K) * u * (1 + V.PIRUETA * bono)));
}
