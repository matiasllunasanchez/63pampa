// EL VIAJE RAPIDO DEL SOBREVUELO (25/12): las cuentas, sin dibujo ni estado — pasar de lugar en lugar en el mapa y donde aparece el avion.
// Las usan game.js (`mapaPunto`) y systems/islas/islas.js (`mapaIr`); las prueba tools/unit.js.

/** El indice del lugar que sigue (`dir` 1) o el de antes (-1) en `L`, en ronda. `i`: el elegido ahora, o -1 si el cursor anda suelto en `u`
 *  (ahi, el primero para ese lado). Se RECUERDA cual es: buscarlo por cercania trababa a los que estan pegados. */
export function lugarSigue(L, i, dir, u = 0) {
  const n = L.length; if (!n) return -1;
  if (i >= 0 && i < n) return (i + dir + n) % n;
  if (dir > 0) { const j = L.findIndex(q => q.u > u); return j < 0 ? 0 : j; }
  for (let j = n - 1; j >= 0; j--) if (L[j].u < u) return j;
  return n - 1;
}

// LA LLEGADA: alto sobre lo mas alto que haya adelante (m) · cuanto se mira adelante (m; unos 8 s de vuelo) y a los costados · cada cuanto · hasta
// donde se acepta quedar sobre el suelo de abajo sin buscar otro rumbo
export const LLEGADA = { ALTO: 40, LEJOS: 1000, ANCHO: 45, PASO: 25, COMODO: 75 };
/** El rumbo y la altura (absoluta) para aparecer en (x, z) volando: derecho si se puede, o el rumbo mas parecido a `yaw` que no tenga un cerro
 *  adelante. `suelo(x, z)` = la altura del mapa; `choca(x, z, alto)` = ¿hay algo parado a esa altura? */
export function llegada(x, z, yaw, suelo, choca = () => false, K = LLEGADA) {
  const aca = Math.max(0, suelo(x, z)); let mejor = null;
  for (const g of [0, 25, -25, 50, -50, 80, -80, 115, -115, 150, -150, 180]) {
    const r = yaw + g * Math.PI / 180, s = Math.sin(r), c = Math.cos(r); let alto = aca;
    const cada = f => { for (let d = -K.PASO; d <= K.LEJOS; d += K.PASO) for (const l of [0, -K.ANCHO, K.ANCHO]) if (f(x + s * d + c * l, z - c * d + s * l)) return true; return false; };
    cada((a, b) => { alto = Math.max(alto, suelo(a, b)); });
    alto += K.ALTO;
    for (let i = 0; i < 20 && cada((a, b) => choca(a, b, alto - 8)); i++) alto += 10;   // (un buque o una torre: por encima)
    if (alto - aca <= K.COMODO) return { yaw: r, alto };
    if (!mejor || alto < mejor.alto - 1) mejor = { yaw: r, alto };
  }
  return mejor;
}
