// LAS PIEZAS QUE SE ROMPEN DE CADA BUQUE (24/12/2026, el autor: "me gustaria que varie las zonas donde rompe y si la bomba pega arriba, supongamos que
// rompa parte de las cosas de arriba del buque, mastil y demas, o si lo choco con el avion tambien"). Medidas de las mallas (tools/blender/
// buques_clases.py), en METROS: x desde el medio (proa negativa), y sobre el agua, z la banda. Se corta en `corte` y de ahi para arriba se suelta.
// Las armas NO estan aca: tienen su propia vida (data/sistemas_buque.js).
const g = (tipo, x, ancho, corte, tope, o = {}) => ({ tipo, x, ancho, corte, tope, z: o.z || 0, fondo: o.fondo || 9, sobre: o.sobre ?? -1, mats: o.mats || null, bandera: !!o.bandera });
const BOTE = [3, 10, 21], NAVE = [3, 20];
const u = (E, l) => l.map(([tipo, f, dx, ...r]) => g(tipo, (f - 0.5) * E + dx, ...r));
/** Por malla: { E eslora, isla: z de la isla (portaaviones), piezas }. `sobre`: la pieza que la lleva encima (el radar, sobre el palo). Tope: 12 por buque. */
export const PIEZAS = {
  t42: { E: 125, cub: 7.2, piezas: u(125, [['palo', .425, 0, 4.2, 18, 29.2], ['radar', .425, 0, 6.8, 28, 39.6, { sobre: 0 }], ['chimenea', .565, .3, 6.9, 16.5, 24.6], ['palo', .665, 0, 3.6, 12, 20.9, { bandera: true }], ['bote', .59, 0, 4.4, 10.3, 13.6, { z: -5.7, fondo: 1.7, mats: BOTE }]]) },
  county: { E: 125, cub: 7.2, piezas: u(125, [['palo', .425, 0, 4.2, 18, 29], ['radar', .425, 0, 6.8, 28.5, 36.8, { sobre: 0 }], ['chimenea', .505, .3, 4.8, 14.5, 21.4], ['chimenea', .60, .3, 4.6, 14.5, 21.4], ['palo', .665, 0, 3.2, 12, 20.9, { bandera: true }], ['bote', .59, 0, 4.4, 10.3, 13.6, { z: -5.7, fondo: 1.7, mats: BOTE }]]) },
  t21: { E: 117, cub: 6.6, piezas: u(117, [['palo', .35, 0, 3.9, 15, 31], ['radar', .35, 0, 3.2, 30.8, 34, { sobre: 0 }], ['chimenea', .50, 2.5, 7, 17, 27.2], ['palo', .612, 0, 2.6, 11.5, 25.6, { bandera: true }], ['bote', .44, 0, 4, 9.6, 12.8, { z: -5, fondo: 1.7, mats: BOTE }]]) },
  t22: { E: 131, cub: 7.2, piezas: u(131, [['palo', .352, 0, 4, 18, 37], ['radar', .352, 0, 3, 36.8, 41, { sobre: 0 }], ['chimenea', .50, .8, 6.5, 17.5, 28.3], ['palo', .612, 0, 3, 12.5, 29.4, { bandera: true }], ['bote', .43, 0, 4.2, 10.4, 13.8, { z: -5.9, fondo: 1.7, mats: BOTE }]]) },
  t12: { E: 113, cub: 6.4, piezas: u(113, [['palo', .35, 0, 3.9, 16, 30.2], ['radar', .35, 0, 3, 30.3, 33, { sobre: 0 }], ['chimenea', .485, .9, 4.4, 17, 26.9], ['palo', .612, 0, 2.6, 11.5, 25.7, { bandera: true }], ['bote', .44, 0, 4.2, 9.4, 12.8, { z: -4.7, fondo: 1.7, mats: BOTE }]]) },
  lsl: { E: 126, cub: 10.8, piezas: u(126, [['grua', .155, 0, 14, 15.5, 31], ['grua', .445, 0, 17, 15.5, 30.5], ['palo', .775, 0, 3.8, 24.5, 34.5, { bandera: true }], ['chimenea', .845, .7, 4.7, 22.5, 29], ['bote', .755, 0, 4.4, 14, 18.4, { z: -8, fondo: 1.7, mats: BOTE }], ['bote', .835, 0, 4.4, 14, 18.4, { z: -8, fondo: 1.7, mats: BOTE }]]) },
  conveyor: { E: 212, cub: 16, piezas: u(212, [['grua', .075, 7, 11, 22, 38], ['grua', .42, 7, 11, 26.5, 46], ['palo', .755, 0, 4.4, 34, 47, { bandera: true }], ['chimenea', .84, .8, 5.2, 32, 42.2], ['carga', .25, 0, 7, 18.6, 24, { z: -12.2, fondo: 1.5 }], ['carga', .36, 0, 7, 18.6, 24, { z: -12.2, fondo: 1.5 }], ['carga', .58, 0, 7, 18.6, 24, { z: -12.2, fondo: 1.5 }], ['bote', .80, 0, 5, 22.4, 26.4, { z: -12.3, fondo: 2, mats: BOTE }]]) },
  cv: { E: 209, cub: 14.6, isla: 14, piezas: u(209, [['palo', .59, 0, 5.2, 29, 43.2, { z: 14, bandera: true }], ['radar', .59, 0, 4, 43.2, 46.2, { z: 14, sobre: 0 }], ['chimenea', .435, .2, 6.8, 27, 35.4, { z: 14 }], ['chimenea', .695, .2, 6.4, 27, 35.4, { z: 14 }], ['radar', .475, 5, 5, 29.5, 40.6, { z: 14 }], ['palo', .655, 0, 1.8, 26, 33.6, { z: 14 }],
    ['nave', .245, 0, 6.2, 14.7, 19, { z: 9.5, mats: NAVE }], ['nave', .305, 0, 6.2, 14.7, 19, { z: 9.2, mats: NAVE }], ['nave', .365, 0, 6.2, 14.7, 19, { z: 8.9, mats: NAVE }], ['nave', .775, 1.5, 10.5, 14.7, 19.8, { z: -9.5, mats: NAVE }]]) },
  hermes: { E: 227, cub: 14.6, isla: 14, piezas: u(227, [['palo', .525, 0, 4.2, 31, 46.7, { z: 14 }], ['radar', .525, 0, 5.2, 46.8, 51.4, { z: 14, sobre: 0 }], ['chimenea', .60, .3, 9.6, 30, 39.8, { z: 14 }], ['palo', .665, 0, 3.4, 25, 34, { z: 14, bandera: true }],
    ['nave', .245, 0, 6.2, 14.7, 19, { z: 9.5, mats: NAVE }], ['nave', .305, 0, 6.2, 14.7, 19, { z: 9.2, mats: NAVE }], ['nave', .365, 0, 6.2, 14.7, 19, { z: 8.9, mats: NAVE }], ['nave', .775, 1.5, 10.5, 14.7, 19.8, { z: -9.5, mats: NAVE }]]) },
};
/** cada buque, con su malla y el numero pintado en la proa (render/buques_nuevos.js) */
export const QUIEN = {
  'HMS SHEFFIELD': ['t42', 'D80'], 'HMS GLASGOW': ['t42', 'D88'], 'HMS COVENTRY': ['t42', 'D118'], 'HMS GLAMORGAN': ['county', 'D19'], 'HMS ARDENT': ['t21', 'F184'], 'HMS ANTELOPE': ['t21', 'F170'], 'HMS AVENGER': ['t21', 'F185'],
  'HMS PLYMOUTH': ['t12', 'F126'], 'HMS BROADSWORD': ['t22', 'F88'], 'HMS BRILLIANT': ['t22', 'F90'], 'RFA SIR GALAHAD': ['lsl', 'L3005'], 'RFA SIR TRISTRAM': ['lsl', 'L3505'], 'ATLANTIC CONVEYOR': ['conveyor', ''],
  'CASCO DE PRÁCTICA': ['lsl', ''], 'HMS INVINCIBLE': ['cv', 'R05'], 'HMS HERMES': ['hermes', 'R12'],
};
const DE_CLASE = { t42: 't42', t21: 't21', log: 'lsl', cv: 'cv' };
/** La malla de ese buque; `clase`: la del juego (data/ships.js SHIP_CLASS), para el que no esta en la lista. */
export const mallaDe = (nombre, clase) => (QUIEN[nombre] ? QUIEN[nombre][0] : DE_CLASE[clase] || 't42');
/** HASTA DONDE ROMPE cada golpe, en metros: la que estalla, el Exocet, el avion que se estrella y la que no estallo (solo lo que toca). */
export const ROMPE_R = { bomba: 13, exocet: 21, avion: 8, seca: 2.2 };
