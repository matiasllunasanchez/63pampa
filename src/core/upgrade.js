// UPGRADE (22/12/2026, el autor: "OPCIONES -> Video -> Upgrade y encapsulemos todo lo nuevo", "que vayamos agregando aca")
//
// UN SOLO INTERRUPTOR para todas las mejoras visuales nuevas (OPCIONES, Video, UPGRADE). Apagado, el juego se dibuja como siempre.
//
// PARA SUMAR UNA MEJORA: su nombre en `PIEZAS`, y donde se dibuja, `if (upgrade('nombre'))`. No lleva fila propia en OPCIONES;
// solo se suma a la descripcion `optdUpgrade` de data/strings.js. Una pieza en false queda afuera aunque UPGRADE este prendido.
export const PIEZAS = {
  mar: true,      // el mar del atardecer, con su espuma y sus salpicaduras (render/mar_nuevo.js, render/salpicadura.js)
  cielo: true,    // el atardecer: cielo, sol, nubes y sierras (render/cielo_nuevo.js)
  tierra: true,   // campo, costa, islas y acantilados, y lo que vuela al ras (render/tierra_nueva.js, render/piezas_nuevas.js). Necesita `mar`
};
export const UPGRADE = { on: false };
/** ¿Va esta mejora? */
export const upgrade = pieza => UPGRADE.on && PIEZAS[pieza] === true;
