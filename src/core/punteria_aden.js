// LA PUNTERIA DE LOS HARRIER (23/12/2026, el autor: "Hagamos qe los harriers disparen hacia mi pero qe tengan mala punteria… solo dañan un poco mi salud, la
// idea es qe primero disparen y luego tiren el misil como para 'avisarme'"; y enseguida: "qe disparen 6 o 7 y pegen dentro de las ultimas 3 una bala, o dos").
// La usan los de la cola (systems/caza.js) y los de LAS ISLAS (systems/islas/harriers.js). Los numeros: ADEN en data/tuning.js; lo que duele, core/damage.js.
import { ADEN } from '../data/tuning.js';
import { dado } from './azar.js';
const rnd = dado('aden');   // el azar FIJO del libro de vuelo (core/azar.js)

/** UNA RAFAGA NUEVA: cuantos tiros (`N`) y cuales van bien (`bien`): PEGAN de ellos, siempre entre los ULTIMOS. Los primeros pasan al lado: avisan. */
export function nuevaRafaga() {
  const entre = ([a, b]) => a + Math.floor(rnd() * (b - a + 1));
  const N = entre(ADEN.N), pegan = entre(ADEN.PEGAN), fin = Array.from({ length: ADEN.ULTIMOS }, (_, i) => N - i), bien = [];
  while (bien.length < pegan) bien.push(fin.splice(Math.floor(rnd() * fin.length), 1)[0]);
  return { t: 0, n: 0, N, bien };
}
/** Adonde va el tiro `r.n` (desde 1) contra el avion `p` ({ x, y, vx, vy }): a donde vas a estar cuando llegue, o cerca y a la vista. `bien` lo lee
 *  collision.js: el que va mal nunca pega ni da puntos; el que va bien se saca moviendose de golpe. */
export function apuntaAden(r, p) {
  const bien = r.bien.includes(r.n), x = p.x + (p.vx || 0) * ADEN.T, y = p.y + (p.vy || 0) * ADEN.T;
  if (bien) return { tx: x, ty: y, bien };
  const a = rnd() * Math.PI * 2, d = ADEN.ERRA[0] + rnd() * (ADEN.ERRA[1] - ADEN.ERRA[0]);
  return { tx: x + Math.cos(a) * ADEN.R_X * d, ty: Math.max(0.3, y + Math.sin(a) * ADEN.R_Y * d), bien };
}
