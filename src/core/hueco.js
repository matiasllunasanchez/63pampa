// UN LUGAR LIBRE EN LA PANTALLA (19/12, via DEMO, lo vio VISUALES: la NUEVA ESTAMPITA tapaba la brujula, el cañon y la bomba). Cuentas puras
// sobre cajas { x, y, w, h }: las usan el aviso de estampita (game.js) y los nombres de las armas del buque (render/blanco.js).

/** ¿Se tocan `a` y `b`, dejando `aire` entre las dos? */
export const seTocan = (a, b, aire = 0) => a.x < b.x + b.w + aire && b.x < a.x + a.w + aire && a.y < b.y + b.h + aire && b.y < a.y + a.h + aire;

/** La `y` mas baja entre `yMin` y `yMax` donde una caja de `w` × `h` puesta en `x` no toca ninguna de `cajas`; null si no hay. */
export function lugarLibre(cajas, { x, w, h, yMin, yMax, aire = 2 }) {
  for (let y = yMax; y >= yMin; y--) if (!cajas.some(c => c.w > 0 && c.h > 0 && seTocan({ x, y, w, h }, c, aire))) return y;
  return null;
}

/** QUE NOMBRES ENTRAN: recorre `items` ({ id, x, y, w, h }, del mas importante al menos) y deja los que no pisan a uno ya puesto.
 *  `puestos` son los del cuadro anterior: al que ya estaba se le pide no pisar, y al nuevo ademas `aire` (asi no titila en el limite). */
export function nombresQueEntran(items, puestos = new Set(), aire = 3) {
  const quedan = [];
  for (const it of items) if (!quedan.some(q => seTocan(it, q, puestos.has(it.id) ? 0 : aire))) quedan.push(it);
  return new Set(quedan.map(q => q.id));
}
