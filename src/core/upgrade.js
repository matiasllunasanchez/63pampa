// UPGRADE (22/12/2026, el autor: "OPCIONES -> Video -> Upgrade y encapsulemos todo lo nuevo", "que vayamos agregando aca")
//
// UN SOLO INTERRUPTOR para todas las mejoras visuales nuevas (OPCIONES, Video, UPGRADE). Apagado, el juego se dibuja como siempre.
//
// PARA SUMAR UNA MEJORA: su nombre en `PIEZAS`, y donde se dibuja, `if (upgrade('nombre'))`. No lleva fila propia en OPCIONES;
// solo se suma a la descripcion `optdUpgrade` de data/strings.js. Una pieza en false queda afuera aunque UPGRADE este prendido.
//
// DE PRINCIPIO A FIN (22/12, el autor: "EL mar debe ser UNO SOLO DURANTE TODA LA PARTIDA"): prendido, lo nuevo va desde la pista hasta el
// final y con cualquier clima. Una mejora no se apaga por el cielo ni por el suelo que toque; los colores de cada clima: render/climas_nuevos.js.
export const PIEZAS = {
  mar: true,      // el mar, con su espuma y sus salpicaduras (render/mar_nuevo.js, render/salpicadura.js)
  cielo: true,    // cielo, sol o luna, nubes y sierras (render/cielo_nuevo.js)
  tierra: true,   // la base, campo, costa, islas y acantilados, y lo que vuela al ras (render/tierra_nueva.js, render/piezas_nuevas.js). Necesita `mar`
};
// `pedido` es lo elegido en OPCIONES; `on`, lo que se dibuja. Se igualan al arrancar cada mision (game.js `reset`): cambiarlo en la
// pausa no cambia el mundo a mitad de vuelo.
export const UPGRADE = { on: false, pedido: false };
/** OPCIONES. `volando`: hay una mision en pausa, asi que queda pedido para el proximo arranque. */
export function pedirUpgrade(v, volando) { UPGRADE.pedido = v; if (!volando) UPGRADE.on = v; }
/** Arranca una mision (o se vuelve al menu): va lo elegido. */
export function fijaUpgrade() { UPGRADE.on = UPGRADE.pedido; }
/** ¿Va esta mejora? */
export const upgrade = pieza => UPGRADE.on && PIEZAS[pieza] === true;
