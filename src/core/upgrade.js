// UPGRADE (22/12/2026, el autor: "OPCIONES -> Video -> Upgrade y encapsulemos todo lo nuevo", "que vayamos agregando aca")
//
// UN SOLO INTERRUPTOR para todas las mejoras visuales nuevas (OPCIONES, Video, UPGRADE). Apagado, el juego se dibuja como antes.
// PRENDIDO DE FABRICA (23/12, el autor: "Que venga prendido UPGRADE siempre"): desde el primer cuadro y en todos los modos. La fila sigue estando.
//
// PARA SUMAR UNA MEJORA: su nombre en `PIEZAS`, y donde se dibuja, `if (upgrade('nombre'))`. No lleva fila propia en OPCIONES;
// solo se suma a la descripcion `optdUpgrade` de data/strings.js. Una pieza en false queda afuera aunque UPGRADE este prendido.
//
// DE PRINCIPIO A FIN (22/12, el autor: "EL mar debe ser UNO SOLO DURANTE TODA LA PARTIDA"): prendido, lo nuevo va desde la pista hasta el
// final y con cualquier clima. Una mejora no se apaga por el cielo ni por el suelo que toque; los colores de cada clima: render/climas_nuevos.js.
export const PIEZAS = {
  mar: true,      // el mar, con su espuma y sus salpicaduras (render/mar_nuevo.js, render/salpicadura.js)
  aviones: true,  // los aviones, propios y enemigos, con la luz del clima (render/aviones_nuevos.js)
  cielo: true,    // cielo, sol o luna, nubes y sierras (render/cielo_nuevo.js)
  elementos: true,   // barcos, lanchon, helicoptero, olas, soldados, pajaros y lo del fondo, con la luz del clima (render/elementos_nuevos.js, render/vida_nueva.js)
  tierra: true,   // la base, campo, costa, islas y acantilados, y lo que vuela al ras (render/tierra_nueva.js, render/piezas_nuevas.js). Necesita `mar`
  explosiones: true,   // todo lo que revienta: la bola, los pedazos con su cola de humo, las chispas, la onda y la columna que queda (render/explosion_nueva.js)
  fuego: true,   // bombas, balas, misiles, sus impactos y la mira de bombardeo (render/fuego_nuevo.js, render/municion_nueva.js, render/mira_bombardeo.js)
  lluvia: true,   // la lluvia en profundidad y el agua en el vidrio (render/lluvia_nueva.js)
  velocidad: true,   // las rayas del aire a fondo (render/velocidad_nueva.js)
  barrera: true,  // lo supersonico: la campana de vapor, el manto de las alas, el cruce de Mach 1 y su golpe en el agua (render/transonico_nuevo.js)
  mira: true,     // la mira: linea fina y nitida, y avisa cuando le diste (render/mira_nueva.js)
};
// `pedido` es lo elegido en OPCIONES; `on`, lo que se dibuja. Se igualan al arrancar cada mision (game.js `reset`): cambiarlo en la
// pausa no cambia el mundo a mitad de vuelo.
export const UPGRADE = { on: true, pedido: true };
/** OPCIONES. `volando`: hay una mision en pausa, asi que queda pedido para el proximo arranque. */
export function pedirUpgrade(v, volando) { UPGRADE.pedido = v; if (!volando) UPGRADE.on = v; }
/** Arranca una mision (o se vuelve al menu): va lo elegido. */
export function fijaUpgrade() { UPGRADE.on = UPGRADE.pedido; }
/** ¿Va esta mejora? */
export const upgrade = pieza => UPGRADE.on && PIEZAS[pieza] === true;
