// LA CAMARA DE TU BOMBA (25/12/2026, el autor: "tengo que ver yo la caida de la bomba… no tengo que ver donde impacto con una mira que no me sirve para
// nada… una cinematica que vaya siguiendo la bomba y que nos muestre a donde cae, como el Angry Birds… y despues que vaya hacia atras y retome en camara rapida
// con el avion"). Al soltarla, el avion espera donde esta, la camara la sigue hasta el casco o el agua y vuelve rapido.
// NO LA PERSIGUE DE ATRAS COMO A UN MISIL (25/12, el autor: "la camara no debe seguir la bomba estilo misil… tiro oblicuo"): se queda a la altura de la suelta,
// corrida al costado, y se va quedando; lo que se ve es el ARCO —la bomba bajando con la trompa hasta el buque o el agua—.
// Aca solo viven los tiempos y la posicion de la camara: no decide nada. Los numeros: data/tuning.js BOMBA_CAMARA. Quien corre la bomba y el mundo: game.js.
import { BOMBA_CAMARA as C, BOMBA_G, BOMBA_REL_MAX } from '../data/tuning.js';

const SUELO = 1, suave = u => u * u * (3 - 2 * u);
/** Los segundos que le faltan para tocar el casco o el suelo, lo que llegue antes. */
export function falta(pm, bz, spd) {
  const rel = Math.min(BOMBA_REL_MAX + (pm.extra || 0), pm.vz - spd), g = BOMBA_G * (pm.g || 1), vy = pm.vy || 0;
  const casco = bz > pm.z ? (bz - pm.z) / Math.max(1, spd + rel) : Infinity;
  return Math.min(casco, (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, pm.y - SUELO))) / g);
}
/** Arranca: desde donde esta la camara. `d`: metros que se adelanto. */
export const crea = (x, y) => ({ fase: 'va', t: 0, ft: 0, d: 0, x, y, x0: x, y0: y, dV: 0, xV: x, yV: y, k: 1, pego: false });
/** Un cuadro (`raw`, segundos de reloj). `b`: la bomba y el buque contados desde el lugar de donde se solto —{ x, y, z, buque, falta }— o null si ya toco;
 *  `pego`; `salta`: no la quiere ver. Devuelve el factor del reloj de la bomba, o -1 cuando la camara ya volvio. */
export function paso(c, raw, b, pego, salta) {
  c.t += raw; c.ft += raw;
  if (c.fase === 'va' && (!b || c.t > C.TOPE)) { c.fase = 'mira'; c.ft = 0; c.pego = pego; }
  if (c.fase !== 'vuelve' && (salta || (c.fase === 'mira' && c.ft >= (c.pego ? C.MIRA_PEGO : C.MIRA_AGUA)))) { c.fase = 'vuelve'; c.ft = 0; c.dV = c.d; c.xV = c.x; c.yV = c.y; }
  if (c.fase === 'vuelve') {
    const u = suave(Math.min(1, c.ft / C.VUELVE));
    c.d = c.dV * (1 - u); c.x = c.xV + (c.x0 - c.xV) * u; c.y = c.yV + (c.y0 - c.yV) * u;
    return c.ft >= C.VUELVE ? -1 : 1;
  }
  if (c.fase === 'va') {
    const s = Math.min(1, raw * C.SIGUE);
    if (c.alto === undefined) { c.alto = Math.max(C.PISO, b.y + C.ARRIBA); c.lado = b.x > 0 ? -1 : 1; }
    c.meta = Math.max(0, Math.min(b.z - C.DETRAS - C.QUEDA * c.t, b.buque - C.ANTES));
    c.d += (c.meta - c.d) * s; c.x += (b.x + c.lado * C.COSTADO - c.x) * s * 0.5; c.y += (Math.max(c.alto, b.y + C.ARRIBA) - c.y) * s * 0.5;
    const m = b.falta < C.DESDE ? C.K : C.K0;
    c.k += (m - c.k) * Math.min(1, raw * 10);
    return c.k;
  }
  c.d += (c.meta - c.d) * Math.min(1, raw * C.SIGUE);
  return (c.k += (C.K_MIRA - c.k) * Math.min(1, raw * 6));
}
