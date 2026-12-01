// EL ESQUIVE: la chance de que un disparo que te alcanza pase de largo (data/perfiles.js ESQUIVE). Puro, sin estado:
// lo usa systems/damage.js antes de cobrar el impacto y tools/unit.js lo prueba.
import { ESQUIVE } from '../data/perfiles.js';

/** ¿Esta causa es un disparo (se puede esquivar)? */
export const esDisparo = cause => ESQUIVE.CAUSAS.includes(cause);

/** La chance (0..TOPE) con esquive `base`, clase de maniobras `clase`, la pirueta en curso `mv` (o null) y cuanto esta
 *  ROLANDO (`rola` 0..1: la velocidad del giro libre sobre la del tonel). Pirueta y rolido no se suman: va la mayor. */
export function chanceEsquive(base, clase, mv, rola = 0) {
  const k = ESQUIVE.CLASE[clase] ?? 1;
  const bono = Math.max(mv ? (ESQUIVE.PIRUETA[mv] || 0) * k : 0, Math.max(0, Math.min(1, rola || 0)) * ESQUIVE.ROLIDO * k);
  return Math.max(0, Math.min(ESQUIVE.TOPE, (base || 0) + bono));
}
