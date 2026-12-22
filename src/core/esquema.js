// LAS HOJAS COMO ESQUEMA (22/12/2026, el autor: "qe el usuario lea el menor bloque de texto posible, qe sean cuadros sinopticos"): los
// PASOS de una hoja (data/libro_vuelo.js `esquema`), en el orden en que se leen; cada uno arranca cuando termino el anterior. En px de la
// hoja (320 x 180):
//   { foto: [lamina, pie], en: [x, y, w, h, giro], mando }   una foto que entra y se pega (`mando`: el boton dibujado encima, screens.js pegarFoto)
//   { flecha: [desde, control, hasta] }                  una curva con su punta
//   { linea: [[x, y], …] }                             un trazo suelto, sin punta (el agua, las nubes, un palote)
//   { mas: [x, y] }   { llave: [x, y0, y1] }             un «+» · una llave que junta lo de su izquierda
//   { nota: { es, en }, en: [x, y], px, al, col, agil }  a lapiz de Juan; centrada en x, o `al: 'left'`; `col: 'sello'` = en rojo; `agil` = tantas
//                                                       veces mas rapido (la hoja cargada en la que ademas habla Juan)
// Puro: aca, la forma de los trazos y cuanto tarda cada paso (core/dialogue.js espera a que termine; render/screens.js lo dibuja).
const V = { foto: 0.75, px: 150, letra: 0.045, aire: 0.08 };
/** Lo que se separa la flecha de la foto que tapa. */
export const PAUSA_ESQ = V.aire;
export const notaDe = (p, lang) => p.nota[lang] || p.nota.es;
/** Los trazos de un paso dibujado: listas de puntos, apenas temblorosos (siempre igual para el mismo paso). */
export function trazosDe(p) {
  if (p.flecha) {
    const [a, c, b] = p.flecha, tiembla = (i, e) => Math.sin(i * 12.9898 + e * 78.233 + a[0]) * 0.28;
    return [Array.from({ length: 19 }, (_, i) => { const t = i / 18, u = 1 - t;
      return [0, 1].map(e => u * u * a[e] + 2 * u * t * c[e] + t * t * b[e] + (i && i < 18 ? tiembla(i, e) : 0)); })];
  }
  if (p.linea) return [p.linea];
  if (p.mas) { const [x, y] = p.mas; return [[[x - 4, y + 0.3], [x + 4, y - 0.3]], [[x + 0.3, y - 4], [x - 0.3, y + 4]]]; }
  if (p.llave) { const [x, y0, y1] = p.llave, m = (y0 + y1) / 2;
    return [[[x, y0], [x + 3, y0 + 1.5], [x + 4, y0 + 5], [x + 4, m - 5], [x + 5, m - 1.5], [x + 8.5, m], [x + 5, m + 1.5], [x + 4, m + 5], [x + 4, y1 - 5], [x + 3, y1 - 1.5], [x, y1]]]; }
  return [];
}
export const largoDe = q => q.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0), 0);
/** Segundos que tarda un paso, con el aire que lo separa del que sigue. */
export function duraPaso(p, lang) {
  return V.aire + (p.foto ? V.foto : p.nota ? notaDe(p, lang).length * V.letra / (p.agil || 1) : trazosDe(p).reduce((s, q) => s + largoDe(q), 0) / (p.linea ? V.px * 2 : V.px) + 0.12);   // (el agua y las nubes, de un tiron)
}
export const duraEsquema = (pasos, lang) => pasos.reduce((s, p) => s + duraPaso(p, lang), 0);
/** Las letras de todas sus notas (para el auto-avance). */
export const letrasEsquema = (pasos, lang) => pasos.reduce((s, p) => s + (p.nota ? notaDe(p, lang).length : 0), 0);
