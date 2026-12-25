// QUE SUENA EN CADA PIRUETA (24/12/2026, a prueba, con los archivos que trajo el autor: "freno para cuando hacemos freno", "wosh para piruetas
// laterales, una o dos", "para subir y bajar tambien mismo sonido de freno pero el que sube picada directo este o bajada directo este").
// Datos puros: los toca systems/piruetas_son.js y los archivos estan en data/sfx.js (pirFreno, pirWosh1, pirWosh2, pirPicada).
//
// Para CAMBIAR el sonido de una maniobra se cambia su palabra: 'freno', 'wosh1', 'wosh2', 'picada' o null (la rafaga de aire de antes).
export const PIRUETA_SON = {
  // EL FRENO
  cobra: 'freno', derrape: 'freno',
  // DE COSTADO: wosh1 una vuelta, wosh2 la grande o la doble (ver TONEL_DOBLE)
  tonel: 'wosh1', sturn: 'wosh1', jink: 'wosh1', salto: 'wosh1',
  spin: 'wosh2', barrel: 'wosh2', breakt: 'wosh2', gsost: 'wosh2',
  // SUBIR Y BAJAR
  climb: 'freno', climbmax: 'freno', dive: 'freno', divemax: 'freno', popup: 'freno', splits: 'freno', mask: 'freno',
  hiyo: 'freno', loyo: 'freno', mortal: 'freno', cobrainv: 'freno', vuelta: 'freno',   // (vuelta: la media vuelta de las islas)
  // DERECHO PARA ARRIBA O PARA ABAJO
  cielo: 'picada', barrena: 'picada', vertical: 'picada',   // (vertical: la subida o la picada de las islas)
};
/** DOS TONELES SEGUIDOS: el segundo, si arranca antes de estos segundos, suena con este. */
export const TONEL_DOBLE = { s: 2.2, son: 'wosh2' };

/** CADA SONIDO: `pico` el segundo del archivo donde pega mas fuerte (medido); `en` a que altura de la maniobra tiene que caer ese golpe (0…1) y
 *  `max` a lo sumo cuantos s despues de arrancar; `desde` nunca entra antes de ese segundo (silencio o ruido de fondo). Asi en una maniobra corta
 *  el golpe tambien se oye. `cola`: s en que se apaga al terminar la maniobra (null = suena entero). */
export const SONES = {
  freno: { k: 'pirFreno', pico: 2.0, en: 0.6, max: 1.1, desde: 0.25, cola: 0.7 },
  wosh1: { k: 'pirWosh1', pico: 0.53, en: 0.5, max: 0.25, desde: 0.24, cola: null },
  wosh2: { k: 'pirWosh2', pico: 0.27, en: 0.5, max: 0.2, desde: 0.07, cola: null },
  picada: { k: 'pirPicada', pico: 5.6, en: 0.4, max: 1.3, desde: 4.3, cola: 0.9 },
};
/** Al encadenar, el nuevo apaga al anterior en estos s; `FRENO_SLOW`: cuanto queda del sonido lento de la COBRA debajo del freno. */
export const CRUCE = 0.15, FRENO_SLOW = 0.5;
