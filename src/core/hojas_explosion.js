// LOS CUADROS DE LAS EXPLOSIONES NUEVAS, para LAS ISLAS (23/12). Los pinta render/explosion_nueva.js con la luz del clima y los usa
// systems/islas/estallido3d.js, que no puede importar de render. `version` sube cada vez que se pintan de nuevo (cambio el clima).
//   cuadro(fam, i) → { c: lienzo, x, y, w, h (fraccion del cuadro entero), ... } · copo(i) → lienzo gris de una bocanada (se tiñe)
export const HOJAS = { version: 0, cuadro: null, copo: null, T: [], aire: [], suelo: [] };
