// EL PISO DE LA PISTA (25/12): la altura del asfalto que dibuja pista3d.js, para que las ruedas apoyen donde se ve. Sin three ni estado.
// `p` = { x, z, rot, largo, ancho } (islas.js armarPista); `v` = metros a lo largo desde el medio, hacia el rumbo.
export const PASOS = 50, ALTO_PISTA = 0.9;
/** La altura de una fila: la mas alta del eje y los dos bordes, para que el relieve no asome por encima. */
export function fila(p, v, sueloH) {
  const sy = Math.sin(p.rot), cy = Math.cos(p.rot), x = p.x + sy * v, z = p.z - cy * v, bx = cy * p.ancho / 2, bz = sy * p.ancho / 2;
  return Math.max(0, sueloH(x, z), sueloH(x + bx, z + bz), sueloH(x - bx, z - bz)) + ALTO_PISTA;
}
/** El asfalto a `v` metros del medio (entre dos filas, derecho: como la malla). */
export function piso(p, v, sueloH) {
  const d = p.largo / PASOS, u = Math.max(0, Math.min(PASOS - 1e-6, (v + p.largo / 2) / d)), i = Math.floor(u), k = u - i;
  return fila(p, i * d - p.largo / 2, sueloH) * (1 - k) + fila(p, (i + 1) * d - p.largo / 2, sueloH) * k;
}
