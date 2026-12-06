// EL ARCOIRIS DE VIENTOS · DESTREZA (6/12, el autor: "metamos ARCOIRIS en el ambiente con las nubes y demas… naturalmente
// acorde, no tanto en cualquier lado"). Lo que decide si hay uno y cuanto se ve; lo dibuja render/arcoiris.js y lo
// junta game.js (que sabe donde esta el sol y si hay tormenta, niebla o noche).
//
// Se sortea con el clima (game.js climaVientos): solo puede salir con agua en el aire y sin tapar el sol — en una
// llovizna, o justo cuando escampa — y no siempre (data/vientos.js ARCOIRIS). Dura unos km y se va de a poco; si en el
// medio llega lluvia fuerte o niebla, se apaga.
import { run } from '../core/run.js';
import { ARCOIRIS } from '../data/vientos.js';

let arco = null;
const rr = ([a, b]) => a + Math.random() * (b - a);

export function reset() { arco = null; }

/** El clima se re-sorteo: `llovia` (lo de antes) y `llueve` (lo de ahora, cfg.rain); `puede` = hay sol para hacerlo
 *  (de dia, sin tormenta ni niebla). Devuelve true si salio uno nuevo. */
export function sortear(llovia, llueve, puede) {
  const A = ARCOIRIS;
  if (arco && (!puede || llueve >= 2)) { cerrar(); return false; }
  if (arco || !puede) return false;
  const p = llueve === 1 ? A.LLOVIZNA : llovia > 0 && !llueve ? A.ESCAMPA : 0;
  if (!(Math.random() < p)) return false;
  arco = { desde: run.dist, hasta: run.dist + A.ENTRA_M + rr(A.DURA_M) + A.SALE_M,
    r: Math.round(rr(A.R)), dx: rr(A.DX), dy: Math.round(rr(A.DY)), lado: Math.random() < 0.5 ? -1 : 1, sem: (Math.random() * 1e4) | 0 };
  return true;
}
/** Se va (de a poco: lo que dura la salida). */
export function cerrar() { if (arco) arco.hasta = Math.min(arco.hasta, run.dist + ARCOIRIS.SALE_M); }

/** El arco de ahora ({ r, dx, dy, lado, sem }) y cuanto se ve (k 0..1), o null. Una corrida nueva (el odometro que
 *  vuelve atras) lo borra. */
export function actual() {
  if (!arco) return null;
  const d = run.dist;
  if (d < arco.desde || d >= arco.hasta) { arco = null; return null; }
  const u = Math.min(1, (d - arco.desde) / ARCOIRIS.ENTRA_M, (arco.hasta - d) / ARCOIRIS.SALE_M);
  return { ...arco, k: u * u * (3 - 2 * u) };
}
