// EL MUNDO CASI QUIETO CON LA RUEDA DEL SECUNDARIO ABIERTA (20/12, el autor: "Al abrir el menu de armas secundarias relentizar el
// juego y poner velo negro con opacidad baja casi como si fuese pausa"). Perillas: RUEDA_LENTO en data/tuning.js.
// Puro: `k` 0..1 es cuanto esta puesto (entra y sale en SUAVE_S, en segundos de VERDAD); lo lleva game.js, que multiplica el dt
// del mundo por `escala` y pinta el velo con `velo`.
import { RUEDA_LENTO } from '../data/tuning.js';

/** ¿Frena ahora? Con la rueda abierta, volando, sin pausa ni dialogo, con la ventana en foco y el mando contestando. */
export const frena = e => !!e.rueda && e.estado === 'play' && !e.pausa && !e.dialogo && e.foco !== false;
/** Un paso de `k` en tiempo real. */
export function paso(k, si, raw) {
  const d = raw / Math.max(0.001, RUEDA_LENTO.SUAVE_S);
  return si ? Math.min(1, k + d) : Math.max(0, k - d);
}
/** Por cuanto va el dt del mundo. */
export const escala = k => 1 - (1 - RUEDA_LENTO.ESCALA) * k;
/** El alfa del velo negro. */
export const velo = k => RUEDA_LENTO.VELO * k;
