// LA BRECHA A CAÑONAZOS (25/12/2026, el autor: "si yo disparo mucho contra una ola, puedo llegar a abrir una brecha y poder pasar… en la ola gigante no tiene
// ningun sentido… en olas pequeñas, si venis de frente y podes dispararle una banda"). Solo la CUENTA: una rafaga sostenida al mismo lugar abre un hueco en la
// cresta (`o.gapX`/`o.gapW`, el mismo de la ola rebelde: core/sea.js olaBump lo dibuja y lo choca), dura un rato y se vuelve a cerrar. Los tiros los trae
// systems/collision.js. `t` = run.t, el reloj del mundo: en la concentracion la ola tambien espera.
export const BRECHA = { TIROS: 8, CERCA: 5, AFLOJA: 2.5, ANCHO: 6, ABRE: 0.25, DURA: 2, CIERRA: 0.7, ROCE: 2.2 };   // tiros juntos; m entre ellos; tiros/s que se olvidan; media anchura; s; y hasta cuantos anchos del centro perdona el borde
/** Un tiro (de `dano`) que entro en la ola en la x del mundo. Devuelve true cuando la abre. */
export function tiroALaOla(o, x, t, dano = 1) {
  if (o.kind === 'gigante' || o.rasCorrida) return false;   // (la gigante, no; las de la corrida del RASANTE tienen su propio camino)
  const q = x - (o.x || 0);
  if (o.brX === undefined || Math.abs(q - o.brX) > BRECHA.CERCA) { o.brX = q; o.brN = 0; }
  else o.brN = Math.max(0, o.brN - (t - o.brU) * BRECHA.AFLOJA);
  o.brX += (q - o.brX) * 0.3; o.brU = t; o.brN += dano;
  if (o.brN < BRECHA.TIROS) return false;
  if (o.brT !== undefined) { if (Math.abs(o.brX - o.brA) < BRECHA.CERCA) { o.brT = Math.max(o.brT, t - BRECHA.ABRE); o.brN = 0; } return false; }   // (seguir tirandole la mantiene abierta)
  // la que ya traia su hueco (media marejada): ese se cierra primero y al final vuelve (una ola lleva UN hueco)
  if (o.gapW > 1) { if (Math.abs(o.brX - o.gapX) < o.gapW) { o.brN = 0; return false; } o.brNat = { x: o.gapX, w: o.gapW }; }
  o.brT = t + (o.brNat ? BRECHA.ABRE : 0); o.gapX = o.brNat ? o.brNat.x : o.brX; o.brA = o.brX; if (!o.brNat) o.gapW = 0.01; o.brN = 0; return true;
}
/** El ancho de este cuadro: abre rapido, se queda, y el agua lo tapa. */
export function pasoBrecha(o, t) {
  if (o.brT === undefined) return;
  const B = BRECHA, u = t - o.brT, s = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  if (u < 0) { o.gapW = Math.max(0.01, o.brNat.w * s(-u / B.ABRE)); return; }
  o.gapX = o.brA;
  const k = u < B.ABRE ? s(u / B.ABRE) : 1 - s((u - B.ABRE - B.DURA) / B.CIERRA);
  if (k <= 0 && u > B.ABRE) {
    delete o.brT; o.brX = undefined;
    if (o.brNat) { o.gapX = o.brNat.x; o.gapW = o.brNat.w; delete o.brNat; } else { delete o.gapX; delete o.gapW; }
    return;
  }
  o.gapW = Math.max(0.01, B.ANCHO * k);
}
/** ¿El avion esta pasando por la brecha (o le raspa el borde)? */
export const porLaBrecha = (o, x) => o.brT !== undefined && o.gapW > 1.5 && Math.abs(x - (o.x || 0) - o.gapX) < o.gapW * BRECHA.ROCE;
