// CAJAS EN PANTALLA (puro, sin DOM): donde cae un drawImage con su transformada, y si toca a otra caja.

/** El destino (dx, dy, dw, dh) de los argumentos de un drawImage, en cualquiera de sus tres formas. */
export function destinoDe(a) {
  if (a.length >= 9) return [a[5], a[6], a[7], a[8]];
  if (a.length >= 5) return [a[1], a[2], a[3], a[4]];
  return [a[1], a[2], a[0].naturalWidth || a[0].width || 0, a[0].naturalHeight || a[0].height || 0];
}
/** La caja { x0, y0, x1, y1 } que ocupa el rectangulo (x, y, w, h) pasado por la matriz `m` { a, b, c, d, e, f }. */
export function cajaDe(m, x, y, w, h) {
  const xs = [], ys = [];
  for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { xs.push(m.a * px + m.c * py + m.e); ys.push(m.b * px + m.d * py + m.f); }
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}
export const seTocan = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
/** El punto (x, y) girado `a` alrededor de (cx, cy). */
export function girado(x, y, g) {
  if (!g) return [x, y];
  const c = Math.cos(g.a), s = Math.sin(g.a), dx = x - g.cx, dy = y - g.cy;
  return [g.cx + dx * c - dy * s, g.cy + dx * s + dy * c];
}
