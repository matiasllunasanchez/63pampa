// EL RASANTE COMO MINIJUEGO (25/12, el autor: "mantener RASANTE con el mismo efecto pero combinar o ponerle otras cosas al mismo minijuego… mientras
// el avion hace todo solo"; "etar cada vez mas al borde del accidente hasta volver al estado normal"; "CONGELAR la palabra rasante"). EN PRUEBA:
// RAS_JUEGO en data/tuning.js.
//
// DURA HASTA QUE TE EQUIVOCAS (25/12, mas tarde, el autor: "creo que deberia seguir hasta que el usuario se equivoca"): sin reloj. Errar lo
// termina; acertar llena la palabra; sin tocar se apaga letra por letra, y vacia tambien termina. La aguja se apura con cada acierto
// (VEL_K). CADENA aciertos seguidos en el CENTRO de la zona la CONGELAN: unos segundos en que errar no cuesta.
// Es la misma aguja, la misma zona y el mismo juicio de siempre (core/aguante.js); aca esta solo lo que cambia. Puro: el estado entra y sale.
import { AGU, ancho, vel, toca, sector, posAguja } from './aguante.js';
import { RAS_JUEGO as J } from '../data/tuning.js';

/** Cada cuantos segundos se apaga sola una letra, con `t` segundos de poder. */
export const apagaS = t => Math.max(J.APAGA_MIN, J.APAGA_S * Math.pow(0.5, t / J.APAGA_MITAD));
/** El ancho de la zona con `n` aciertos (`k`: la carta que la ensancha). */
export const zona = (n, k = 1) => ancho(n) * k;

/** Vueltas por segundo con `n` aciertos: la de siempre y, encima, lo que se apura el minijuego. */
export const velJ = n => Math.min(J.VEL_TOPE, vel(n) + n * J.VEL_K);

/** Arranca. `juntado` = los aciertos que trajo la palabra: los de mas (sobre las siete letras) lo arrancan CONGELADO. */
export function crea(juntado = J.LETRAS, r = Math.random(), k = 1) {
  const w = zona(0, k), sec = sector(w, r, -1), hielo = Math.max(0, juntado - J.LETRAS) * J.HIELO_EXTRA;
  return { n: J.LETRAS, ac: 0, sec, f: sec + w / 2 < 0.5 ? 1 : 0, gracia: AGU.GRACIA + J.GRACIA, apaga: apagaS(0), centro: 0, hielos: 0, hielo, hieloMax: hielo,
    armado: false, fuera: 9, previo: 9, previo2: 9, vuelta: false, tOk: -9, tMal: -9, tVuelta: -9, t: 0 };
}

/** ¿La aguja esta en el centro de la zona? (el centro mide CENTRO de su ancho) */
const enCentro = (f, sec, w) => Math.abs(posAguja(f) - sec - w / 2) <= w * J.CENTRO / 2 + 0.5 / AGU.BARRA;

/** LA OLA: la aguja cambia de sentido. Espera a salir de la zona, para no robarle a nadie un toque que ya venia. */
export function daVuelta(j) { j.vuelta = true; }

/** Un cuadro. `toque` = apreto recien. Devuelve null | 'acierta' | 'centro' | 'congela' | 'erra' | 'apaga' | 'fin'. */
export function paso(j, dt, toque, r = Math.random(), k = 1) {
  const w = zona(j.ac, k);
  // se juzga la aguja que el jugador VIO, antes de moverla (como en systems/aguante.js)
  const adentro = toca(j.f, j.sec, w) || j.fuera <= AGU.TARDE + 1e-6, centro = enCentro(j.f, j.sec, w);
  j.fVio = j.f;   // (25/12) donde estaba la aguja que se juzga: ahi se clava si erro
  j.t += dt; j.previo += dt; j.previo2 += dt; j.gracia = Math.max(0, j.gracia - dt); j.hielo = Math.max(0, j.hielo - dt);
  const cobrable = j.armado && j.previo2 >= AGU.SEGUIDO;
  if (toque) { j.previo2 = j.previo; j.previo = 0; }
  if (j.vuelta && !toca(j.f, j.sec, w)) { j.f = -j.f; j.vuelta = false; j.tVuelta = j.t; }   // (pos(-f) = pos(f): el mismo lugar, para el otro lado)
  j.f += velJ(j.ac) * dt;
  const antes = j.fuera; j.fuera = toca(j.f, j.sec, w) ? 0 : j.fuera + dt;
  if (j.fuera === 0 && antes > 0) j.armado = true;
  if (toque && adentro && cobrable) {
    j.ac++; j.n = J.LETRAS; j.apaga = apagaS(j.t); j.tOk = j.t;
    const w2 = zona(j.ac, k); j.sec = sector(w2, r, j.sec, j.f);
    j.fuera = toca(j.f, j.sec, w2) ? 0 : 9; j.armado = j.fuera === 0;
    j.centro = centro ? j.centro + 1 : 0;
    if (j.hielo <= 0 && j.centro >= J.CADENA + j.hielos) { j.centro = 0; j.hielos++;   // (cada vez pide uno mas)
      j.hielo = j.hieloMax = J.HIELO_S; return 'congela'; }
    return centro ? 'centro' : 'acierta';
  }
  if (toque && !adentro && j.gracia <= 0 && j.t - j.tOk > J.REBOTE) {   // (el doble toque sin querer, recien acertado, no es un error)
    j.centro = 0; j.tMal = j.t;
    if (j.hielo > 0) return 'erra';
    j.n = 0; return 'fin';
  }
  if (j.hielo > 0 || j.gracia > 0) return null;
  j.apaga -= dt;
  if (j.apaga > 0) return null;
  j.apaga += apagaS(j.t); return --j.n <= 0 ? 'fin' : 'apaga';
}

/** Cuan al borde del accidente esta: 0 hasta que quedan BORDE letras, 1 con la ultima. Congelado, no hay borde. */
export const borde = j => (j.hielo > 0 ? 0 : Math.max(0, Math.min(1, (J.BORDE + 1 - j.n) / J.BORDE)));
/** La altura sobre el agua que le toca al avion: baja con cada letra que se apaga. */
export const altura = j => J.ALT_MIN + (J.ALT_MAX - J.ALT_MIN) * (Math.max(1, j.n) - 1) / (J.LETRAS - 1);
