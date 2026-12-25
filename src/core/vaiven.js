// COMO SE MUEVE UN AVION SOSTENIDO EN EL AIRE (24/12, el autor: "tiene que moverse exactamente igual a mi cuando esta recargando,
// bambolear, y sostenerse en el aire naturalmente"). UNA SOLA cuenta para los dos: el tuyo (game.js, render/plane.js) y el compañero
// que carga en la otra manguera (systems/chancha.js). Puro: del reloj `t` y nada mas; cada uno trae el suyo.
import { CH_VAIVEN } from '../data/tuning.js';

/** COLGADO DE LA CANASTA (CH_VAIVEN): metros de costado y de alto respecto del embudo, alabeo y cabeceo (escala de la pose). */
export function colgado(t, V = CH_VAIVEN) {
  const sx = Math.sin(t * 1.3) * 0.55 + Math.sin(t * 2.9 + 1.1) * 0.3 + Math.sin(t * 6.1 + 2.3) * 0.15;
  const sy = Math.sin(t * 1.7 + 0.4) * 0.5 + Math.sin(t * 3.7 + 2.0) * 0.32 + Math.sin(t * 7.3) * 0.18;
  const fase = (t % V.TIRON_CADA) / V.TIRON_CADA;            // el tiron de la manguera: un golpe que se apaga
  const tiron = fase < 0.12 ? Math.sin(fase / 0.12 * Math.PI) : 0;
  return { x: sx * V.X, y: sy * V.Y - tiron * V.TIRON * 0.4,
    bank: (Math.sin(t * 1.9 + 0.7) * 0.6 + Math.sin(t * 4.3) * 0.4) * V.BANK + sx * V.BANK * 0.5,
    pitch: (Math.sin(t * 2.3 + 1.5) * 0.7 + Math.sin(t * 5.2) * 0.3) * V.PITCH - tiron * V.PITCH };
}

const BOB_Y  = 1.5;    // amplitud del bob vertical (px)
const BOB_X  = 0.75;    // amplitud de la deriva horizontal (px) — desfasada del bob → flota en "8"
// (8/10, el autor: "un balanceo leve en el eje longitudinal mientras vuela, para que no parezca tan
// estatico"): era 0.026 y rapido —se leia como temblor—; ahora ~2,6° y LENTO, el aire que mece el ala
const WOBBLE = 0.045;  // amplitud del balanceo de alabeo (rad, ~2.6°)
/** EL VUELO VIVO, siempre que se vuela: `x`/`y` en pixeles (y + = arriba) y `rol` en radianes de pantalla. */
export const flotar = t => ({
  x: Math.sin(t * 2.3 + 1.1) * BOB_X,
  y: Math.sin(t * 3.1) * BOB_Y * 0.6 + Math.sin(t * 1.7) * BOB_Y * 0.4,
  // tres senos desparejos: una ola larga (~7 s) que mece, una media que la desordena y el pulso
  // rapido de antes, chiquito — nunca se repite igual y nunca se lee como metronomo
  rol: (Math.sin(t * 0.9) * 0.55 + Math.sin(t * 1.7 + 0.7) * 0.3 + Math.sin(t * 3.7) * 0.15) * WOBBLE,
});
