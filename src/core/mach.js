// LO TRANSONICO — la matematica PURA del numero Mach (docs/sistemas/PLAN_TRANSONICO.md).
//
// Mismo lugar y misma razon que core/squad.js y core/pulso.js: cero dependencias, cero estado, y
// por eso se puede probar en node (`npm run unit`). Lo que decide CUANDO aparece el vapor y el
// cono no puede vivir enterrado en el render: es la vara del efecto entero, y si se corre, el
// efecto deja de significar lo que dice significar.
import { A_MAR, KMH_U, M_VAPOR, M_CONO, M_CONO_FULL, M_PARPADEO, M_PARPADEO_FULL, M_BOOM } from '../data/tuning.js';

/** Mach a NIVEL DEL MAR a partir de la velocidad del juego. RASANTE se juega entre 0 y 68 m, asi
 *  que no hay corrección por altura: el mar es el unico sitio donde pasa esto. */
export const machNow = spd => (spd * KMH_U) / A_MAR;

/** 0..1 — cuanto vapor de ala corresponde. Sale del Mach Y de la G: el vapor del extrados es lo
 *  que hace la CARGA, no la velocidad sola. Volando derecho a la misma velocidad no hay nada. */
export function vaporAmt(spd, g) {
  const m = machNow(spd);
  if (m < M_VAPOR) return 0;
  // rampa de 0.15 Mach por encima del umbral: entra de a poco, no de golpe
  const km = Math.min(1, (m - M_VAPOR) / 0.15);
  return km * Math.min(1, Math.max(0, g));
}

/** 0..1 — cuanto cono corresponde. Solo el regimen: el cono no depende de la G. */
export function conoAmt(spd) {
  const m = machNow(spd);
  if (m < M_CONO) return 0;
  return Math.min(1, (m - M_CONO) / (M_CONO_FULL - M_CONO));
}

/** 0..1 — cuanto PARPADEO de Mach 1 corresponde (el halo que titila, render/mach.js). */
export function parpadeoAmt(spd) {
  const m = machNow(spd);
  if (m < M_PARPADEO) return 0;
  return Math.min(1, (m - M_PARPADEO) / (M_PARPADEO_FULL - M_PARPADEO));
}

/** ¿Se cruzo la barrera del sonido (M_BOOM, Mach 1) entre dos cuadros? Es el disparador del CRUCE (V3) — el golpe de
 *  una sola vez, que no puede salir de mirar `conoAmt` porque eso es un nivel, no un evento. (15/12: era M_CONO, 0,95;
 *  ahora solo lo cruza el avion que de verdad pasa Mach 1 — data/perfiles.js `machMax`) */
export const cruzo = (spdAntes, spdAhora) =>
  machNow(spdAntes) < M_BOOM && machNow(spdAhora) >= M_BOOM;

/** El TECHO de velocidad (en velocidad de juego) de un avion con Mach maximo `mMax` y, con la poscombustion entera,
 *  `mAfter`: entre uno y otro segun el escalon (`tier` de 0 a `tiers`). null sin techo. */
export function techoVel(mMax, mAfter, tier, tiers) {
  if (!mMax) return null;
  const m = mMax + ((mAfter || mMax) - mMax) * Math.max(0, Math.min(1, tier / Math.max(1, tiers)));
  return m * A_MAR / KMH_U;
}
