// EL DESPEGUE JUGABLE: la carrera por la pista con el gas en la mano (constantes en data/tuning.js
// DESPEGUE). Puro: no toca el estado del juego, asi se mide en Node. game.js lo usa en el estado
// 'takeoff' cuando la mision pide `despegueJugable: true` y copia lo que sale a run.spd, run.dist y plane.y.
//
// La regla, dicha para el jugador: apretá el gas y no lo sueltes. A la velocidad de rotacion, con el gas
// a fondo, el avion levanta; soltarlo en la carrera hace perder velocidad, y si se termina la pista
// antes de levantar, `sinPista` (el que llama decide: el tutorial vuelve a la cabecera).
import { DESPEGUE as D } from '../data/tuning.js';

/** Una carrera nueva, en la cabecera, motor en marcha y gas en cero. */
export const nuevaCarrera = () => ({ gas: 0, spd: D.SPD0, dist: 0, aire: false, y: 0, sinPista: false, t: 0 });

/** Un paso de `dt` segundos con el gas apretado o no. `largo` = metros de pista utiles. */
// (1/12, el autor: "tiene que ser un solo boton… el jugador para despegar necesita mantener L para adelante y ademas el
// gas en 100"): `levanta` es el stick hacia arriba; sin el, el avion corre pero no rota
export function pasoCarrera(c, dt, gas, largo, levanta = true) {
  c.t += dt;
  c.gas = Math.max(0, Math.min(1, c.gas + (gas ? D.GAS_SUBE : -D.GAS_BAJA) * dt));
  c.spd = Math.max(D.SPD0, Math.min(D.SPD_MAX, c.spd + (D.ACC * c.gas - D.ROCE) * dt));
  c.dist += c.spd * dt;
  if (!c.aire) {
    if (c.spd >= D.VR && c.gas >= D.GAS_MIN && levanta) c.aire = true;
    else if (c.dist >= largo - D.MARGEN) c.sinPista = true;
  } else c.y = Math.max(0, c.y + (D.TREPA * c.gas - D.CAE * (1 - c.gas)) * dt);
  return c;
}

/** EL TIRON SE VE EN EL AVION (5/12, el autor: "cuando despegamos agregarle un feedback en el avion mientras avanza cuando
 *  presiono el stick hacia arriba, ya que el gas hay feedback pero el otro no"): el cabeceo del dibujo (plane.pitch, -1..1)
 *  que pide la carrera. En el suelo, con el stick arriba (`tira`) la trompa se levanta ya desde parado —un poco— y mas a
 *  medida que se acerca a la velocidad de rotacion; sin tirar, vuelve a apoyarse. En el aire, trompa arriba mientras trepa. */
export function cabeceoCarrera(c, tira) {
  if (c.aire) return Math.min(0.55, 0.3 + c.y * 0.03);
  if (!tira) return 0;
  const k = Math.max(0, Math.min(1, (c.spd - D.SPD0) / (D.VR - D.SPD0)));
  return 0.45 + 0.3 * k;   // (0,45 = la fila de ~9°: desde la camara de atras se ve el lomo; 0,75 = 15°, el tope)
}

/** DESPEGANDO 3, 2, 1 (6/12, el autor: "que diga despegando 3 2 1 una vez que empiece a contar cuando el jugador tiene la
 *  combinacion"): la cuenta sigue a la carrera —3 al arrancar, 1 cerca de la rotacion— asi no alarga el despegue.
 *  0 = no hay cuenta (en el aire, o sin la combinacion apretada). */
export function cuentaCarrera(c, combo) {
  if (c.aire || !combo) return 0;
  const k = Math.max(0, Math.min(0.999, (c.spd - D.SPD0) / (D.VR - D.SPD0)));
  return 3 - Math.floor(k * 3);
}

/** ¿Ya es tuyo? (subio hasta la altura de control) */
export const enControl = c => c.aire && c.y >= D.CONTROL;
