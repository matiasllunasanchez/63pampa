// LA CUARENTENA — que partes del juego estan APARTADAS, y por que.
//
// Decision del 18/8/2026, PLAN_REFACTOR §4b: MINUTOS SAGRADOS (el ARENA) y PASADAS MORTALES
// quedan fuera del menu y de todo flujo de campaña/ciclo **sin borrarse**. Sus modulos siguen
// en el repo, compilando, y sus fixtures siguen verdes — eso es lo que evita que se pudran
// mientras esperan. La hipotesis a explorar despues es incorporarlos como modulos de una
// mision (un tramo, o un climax opcional), y el registro de fases de RF3 es lo que lo abarata.
//
// ESTO ES LA UNICA PERILLA. Sacar una entrada de estas listas revive la parte entera: no hay
// que buscar `if`s por el codigo, ni recordar que misiones decian `climax: 'arena'` — el dato
// de autor sigue intacto en data/missions.js y vuelve solo. Es la prueba de que la cuarentena
// es DATO y no una cirugia.

/** Climax apartados (`climax` de data/missions.js). Una mision que declare uno de estos juega
 *  el SUPLENTE en su lugar, y conserva su declaracion original para cuando la cuarentena caiga. */
export const CLIMAX_EN_CUARENTENA = ['arena', 'pasada'];

/** El climax que se juega mientras tanto: LA SUELTA, la del pasillo y de todo el libro. (17/12, el autor via DEMO: "lo demas
 *  de EL PULSO ya no se usa": antes era EL PULSO, y las misiones de campaña sin LA SUELTA caian en su prueba sin Exocet, con
 *  la cabina 2D vieja. EL PULSO queda para las que lo declaran — las del Exocet, como la r5 del libro.) */
export const CLIMAX_SUPLENTE = 'suelta';

/** Modos apartados del menu JUEGO RAPIDO (los `id` de `quickRows` en game.js). No se les toca
 *  el codigo: dejan de tener una fila desde donde entrar. Las sondas y el catalogo de PRUEBAS
 *  siguen llegando (`?pasada=`, `__prb('arena')`, `npm run pasada`) — a proposito: son la red
 *  que avisa si algo de lo apartado se rompe. */
// 'persec' desde el 4/10 (autor: "no funciona bien y no queda claro"): queda en PRUEBAS → IDEAS VIEJAS.
export const MODOS_EN_CUARENTENA = ['arena', 'pasadas', 'persec'];

/** LOS MODOS QUE SE JUEGAN (18/12, el autor via DEMO: "que no se vuelva a testear ni diseñar contra lo apartado"): LA UNICA
 *  LISTA de modos de JUEGO RAPIDO que existen para el jugador. Todo script que recorra modos (tools/hud_matriz.mjs, la
 *  regresion, fixtures, matrices) sale de aca, nunca de una lista a mano; tools/unit.js falla si un modo apartado aparece en
 *  tools/ fuera de una guarda rotulada `APARTADO (guarda)`. `node`: corre en Node con `__ciclo(avion, id)` (LAS ISLAS saca el
 *  mundo de un Worker y VIENTOS es un submenu: se miran en Electron). El HISTORIA / LIBRO y el tutorial no son de esta lista. */
export const MODOS_RAPIDOS = ['cycle', 'survival', 'persec', 'islas', 'vientos', 'contrarreloj', 'arena', 'pasadas'];   // (21/12: CONTRARRELOJ despues de VIENTOS)   // (el orden del menu)
export const MODOS_JUGABLES = Object.freeze([
  { id: 'cycle', rotulo: 'CICLO', node: true },
  { id: 'survival', rotulo: 'POR LA PATRIA', node: true },
  { id: 'islas', rotulo: 'LAS ISLAS', node: false },
  { id: 'vientos', rotulo: 'VIENTOS DEL ATLANTICO', node: false },
  { id: 'contrarreloj', rotulo: 'CONTRARRELOJ', node: false },   // (21/12: la apuesta sobre VIENTOS · DESTREZA)
].filter(m => !MODOS_EN_CUARENTENA.includes(m.id)));
/** Los jugables que corren en Node, como [id, rotulo] — la forma de los `for (const [modo, rotulo] of …)` de los tests. */
export const MODOS_NODE = MODOS_JUGABLES.filter(m => m.node).map(m => [m.id, m.rotulo]);

export const climaxEnCuarentena = c => CLIMAX_EN_CUARENTENA.includes(c);
export const modoEnCuarentena = id => MODOS_EN_CUARENTENA.includes(id);
