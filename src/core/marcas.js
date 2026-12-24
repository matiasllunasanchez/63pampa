// LAS MARCAS (23/12): que estaba haciendo el juego, para que un tiron tenga explicacion (render/rendimiento.js). El que hace algo que puede
// pesar —una explosion grande, leer una hoja, hornear un cielo— deja su nombre y la hora. Un anillo fijo: no pide memoria en cada cuadro.
const N = 24, que = new Array(N).fill(''), cuando = new Float64Array(N).fill(-1e9);
let i = 0;
/** `nombre`: un texto FIJO (no armarlo con partes en cada llamada). */
export function marca(nombre) { que[i] = nombre; cuando[i] = performance.now(); i = (i + 1) % N; }
/** Las ultimas `max` marcas distintas de los `antes` ms previos a `t` (y durante el cuadro): «relevo 0,1 s antes · explosion grande 0,8 s antes». */
export function marcasDe(t, desde, antes = 2000, max = 3) {
  const L = [];
  for (let k = 1; k <= N && L.length < max; k++) {
    const j = (i - k + N) % N; if (cuando[j] > t || cuando[j] < desde - antes || !que[j]) continue;
    if (!L.some(x => x[0] === que[j])) L.push([que[j], Math.max(0, desde - cuando[j]) / 1000]);
  }
  return L.map(([q, s]) => q + (s < 0.05 ? ' (en ese momento)' : ' ' + s.toFixed(1).replace('.', ',') + ' s antes')).join(' · ');
}
