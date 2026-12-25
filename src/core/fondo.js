// EL FONDO AL DOBLAR (25/12/2026, el autor: "no siento que el parallax esté funcionando correctamente"). Un giro corre TODO lo lejano por igual: el cielo,
// el sol, las nubes, las sierras y las luces de la costa. Antes cada capa llevaba su fraccion (cielo 1,0 con tope · islas 0,7 · cordillera 0,5) y el sol se
// despegaba de las montañas. De costado y subiendo no cambia nada: eso es distancia, y cada capa tiene la suya.
//
// Con todo el contenido de hoy el carril no dobla (`amp: 0` en todas las misiones y presets), asi que el giro vale 0: esto rige el dia que una curva lo use.

/** Hasta donde se corre el fondo, en px del mundo: el telon pintado tiene 70 de margen a cada lado; el cielo nuevo, 190. */
export const GIRO_TOPE = { telon: 60, nuevo: 150 };
/** Lo que se corre el fondo con `px` de giro: igual hasta el 60% del tope, y de ahi se frena de a poco sin llegar nunca (sin el salto del tope seco). */
export function giroFondo(px, tope) {
  const a = Math.abs(px), r = tope * 0.6; if (!(a > r)) return px || 0;
  return Math.sign(px) * (tope - (tope - r) * Math.exp(-(a - r) / (tope - r)));
}
/** El de este cuadro: lo pone game.js y lo lee lo que no lo recibe por parametro (render/cielo_vida.js, render/noche.js). */
export const fondo = { giro: 0 };
