// LA FRAGATA A TAMAÑO REAL (22/12, el autor: "deberia ser por lo menos 4 veces mas grande", "deberia disparar, y podria ir como ambas cosas"):
// un Tipo 21 de 117 m, o sea 58,5 unidades. Es un 'mast' con `real: true` y `modo`:
//   'costado'   navega afuera del pasillo y te tira al pasar
//   'cruzada'   atravesada: te tira y ademas se choca
// Aca esta SU FORMA, una sola vez: la usan el choque (core/hitbox.js), las bocas de fuego (systems/fragata.js) y el dibujo.
// `s` va de popa (-29) a proa (+29), `h` es la altura sobre el agua. Medido sobre la hoja horneada (tools/blender, `fragata_real`).
export const FORMA = [   // [s0, s1, alto]
  [-29.2, -13.2, 3.0],   // la cubierta de vuelo: por aca se salta
  [-13.2, -7.4, 5.7],    // el hangar
  [-7.4, 3.2, 5.3],      // la caseta
  [3.2, 10.9, 5.5],      // el puente
  [10.9, 12.0, 4.2],
  [12.0, 28.4, 3.7],     // la proa
  [-5.6, -0.3, 8.8],     // la chimenea
  [4.4, 8.9, 7.3],       // el cuarto de radio y su domo
  [4.3, 6.2, 12.6],      // el palo mayor
];
export const BOCAS = {   // de donde salen los tiros: [s, alto]
  oerlikon: [[3.6, 5.9], [-1.4, 5.9]],
  seacat: [-11.1, 6.6],
};
/** Hacia donde mira la proa en el mundo: +1 a la derecha. */
export const proa = o => (o.vx < 0 ? -1 : 1);
/** Las cajas con las que se choca (mismo formato que `partes` de core/hitbox.js). */
export function partesFragata(o) {
  const p = proa(o), gy = o.gy || 0;
  return FORMA.map(([a, b, h]) => ({ x: o.x + p * (a + b) / 2, hw: (b - a) / 2, oy: gy + h / 2, hh: h / 2 }));
}
/** El punto `[s, h]` del buque en el mundo. */
export const punto = (o, [s, h]) => ({ x: o.x + proa(o) * s, y: (o.gy || 0) + h });
