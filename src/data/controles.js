// LA PANTALLA DE CONTROLES, POR CATEGORIAS (17/11, el autor: "la parte de controles tiene que ser mejor
// visualmente, CLARA, y con todo bien segregado: un punto de piruetas y solo mostrar piruetas, otra
// movilidad, y asi"). Antes era una sola tabla de treinta renglones adentro de OPCIONES.
//
// Cada categoria es una pestaña. Las filas son ids de la tabla `ctrl*` de data/strings.js (accion ·
// teclado · joystick): el texto vive ahi, una sola vez, y lo comparten las lecciones. PIRUETAS no tiene
// filas: sale del catalogo de maniobras (data/moves.js), asi que una pirueta nueva aparece sola.
// `notas` son ids de la misma tabla que se leen como aclaracion al pie, no como fila.

export const CTRL_CATEGORIAS = [
  // DISPOSICION (22/11, el autor): la lamina del tutorial —el joystick o el teclado entero, con lo que se usa resaltado—
  { id: 'disposicion', lamina: true, notas: [] },
  // (MOVILIDAD sin TREN: el aterrizaje esta apagado, 18/11)
  // (19/11, el autor: "el 3D lo sacamos": sin FRENO, MEDIA VUELTA ni REPARTO DE ENERGIA, y sin las notas del 3D;
  // SOLTAR TANQUES se junta en SOLTAR SECUNDARIA)
  { id: 'movilidad', filas: ['Fly', 'Gas', 'Dive', 'Mant', 'MantBaja', 'Roll', 'Pan', 'Boost'], notas: ['ctrlHands'] },
  { id: 'armas', filas: ['Gun', 'Secund', 'Msl', 'MiraB', 'TiraB', 'Chapitas', 'Aim'], notas: ['ctrlWasd'] },
  { id: 'piruetas', piruetas: true, notas: ['ctrlPirNota'] },
  { id: 'escuadrilla', filas: ['Chancha', 'Rasante', 'EyectaPrep', 'Eyecta', 'Taller', 'Tempo', 'Radar', 'Cambio'], notas: [] },   // (22/12: sin la fila 'Cam' — hoy hay una sola vista, systems/islas/camara.js CON_ARRIBA)
  { id: 'general', filas: ['Pause', 'Mapa', 'Music', 'Inv'], notas: ['ctrlSame', 'ctrlBoth'] },
];
