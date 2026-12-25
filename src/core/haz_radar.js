// DE DONDE SALE EL RADAR ENEMIGO (25/12/2026, el autor: el haz nace siempre en el buque que atacas): de ADELANTE mientras vas hacia el; pasado el buque, de
// ATRAS, abriendose hacia donde escapas; con el siguiente, otra vez de adelante. Hundido, no hay antena: no hay haz.
// SOLO EL DIBUJO (render/world.js): cuando te ven lo sigue diciendo systems/flight.js, que no pregunta por el buque.

/** 'adelante' | 'atras' | '' (hundido). `b` = core/blanco.js; `pz` = la profundidad del avion. Sin buque puesto (z 0 y 0), la flota esta al fondo. */
export function origenHaz(b, pz) {
  if (b.hundido) return '';
  return (b.z || b.zPrev) && b.z < pz ? 'atras' : 'adelante';
}

/** La antena en el techo del radar: a que profundidad esta (`zc`), hacia donde sopla (`s`: -1 hacia la camara, 1 hacia el horizonte), donde empieza la
 *  malla (`z0`) y cuanto se abre (`ang`, y en la misma medida la estela y los rayos). La de atras queda pegada a tu cola, entre vos y la camara: mas
 *  atras no se veria abrir (en perspectiva los rayos volverian a juntarse). */
export const HAZ = {
  adelante: { zc: 330, s: -1, z0: 18, ang: 0.4 },
  atras: { zc: 9, s: 1, z0: 10.5, ang: 0.9 },
};

const CAMBIO = 0.35;   // segundos: el de antes se apaga y recien ahi entra el nuevo
export const haz = { de: 'adelante', k: 1, t: 0 };
/** Un cuadro: `haz.de` es de donde se dibuja y `haz.k` cuanto (0..1). Un salto de reloj (otra partida) lo pone de una. */
export function pasoHaz(quiere, t) {
  const dt = t - haz.t; haz.t = t;
  if (!(dt >= 0 && dt < 0.5)) { haz.de = quiere; haz.k = quiere ? 1 : 0; return haz; }
  if (haz.de !== quiere) { haz.k -= dt / CAMBIO; if (haz.k <= 0) { haz.k = 0; haz.de = quiere; } }
  else haz.k = haz.de ? Math.min(1, haz.k + dt / CAMBIO) : 0;
  return haz;
}
