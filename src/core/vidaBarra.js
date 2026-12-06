// LA VIDA DE LAS COSAS, SOLO CUANDO SE LES PEGA (6/12, el autor: "las vidas de las cosas solo que aparezcan cuando se
// les dispara, no siempre fijo"). La barra de vida de un enemigo, un blanco o una zona del buque no se dibuja de
// entrada: aparece con el golpe, se queda VIDA_VE segundos despues del ultimo y se funde en VIDA_FUNDE.
// Cada cosa anota cuando la tocaron (`hitT`) con el reloj de su modo: el del run (render/world.js, run.t) o este
// (`reloj`, las zonas de PASADAS y ARENA).
export const VIDA_VE = 2, VIDA_FUNDE = 0.5;
export const reloj = () => performance.now() / 1000;
/** Cuanto se ve la barra (0..1) segun el ultimo golpe `golpeT`, medido con el mismo reloj que `ahora`. */
export function alfaVida(golpeT, ahora) {
  if (golpeT == null) return 0;
  const e = ahora - golpeT;
  if (e < 0) return 0;                                   // (de otro run: el reloj volvio a cero)
  if (e < VIDA_VE) return 1;
  return Math.max(0, 1 - (e - VIDA_VE) / VIDA_FUNDE);
}
