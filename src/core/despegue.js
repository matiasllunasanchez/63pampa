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
  } else { c.y = Math.max(0, c.y + (D.TREPA * c.gas - D.CAE * (1 - c.gas)) * dt); c.tAire = (c.tAire || 0) + dt; }
  return c;
}

/** LA CARRERA DEL REGULADOR (7/12, el autor: "en el despegue, si mi avion tiene gas 0% NO DEBE AVANZAR, avanza solo cuando
 *  el gas esta con al menos 1% y de ahi la velocidad depende del gas, y la trompa lo mismo: si no levanto la trompa me
 *  arrastro contra el agua y me hago mierda si no despego"; "no deberia llevarlo al 100%, deberia funcionar igual que en
 *  el vuelo"). `gas` es la PALANCA (0..1, la mueve el jugador como en vuelo); la velocidad va hacia SPD_MAX × gas —en 0 se
 *  frena hasta quedar quieto— y solo levanta pasando VR con el stick arriba (`levanta`). Si la pista se termina antes,
 *  `sinPista`: el que llama lo suelta al vuelo tal cual (y el agua hace el resto). */
export function pasoCarreraReg(c, dt, gas, largo, levanta) {
  c.t += dt;
  c.gas = Math.max(0, Math.min(1, gas));
  const tgt = D.SPD_MAX * c.gas;
  c.spd = c.spd < tgt ? Math.min(tgt, c.spd + D.ACC * c.gas * dt) : Math.max(tgt, c.spd - D.FRENA_REG * dt);
  c.dist += c.spd * dt;
  if (!c.aire) {
    // (7/12, el autor: "el avion debe empezar a despegar si yo apunte para arriba y ya agarre cierta velocidad logica con el
    // gas puesto, no siempre al final de la pista"): rota a VR_REG (no a VR: 60 pedia la palanca arriba de 77 % y con menos
    // se terminaba la pista), con el stick arriba y al menos GAS_MIN_REG de palanca
    if (c.spd >= D.VR_REG && c.gas >= D.GAS_MIN_REG && levanta) c.aire = true;
    else if (c.dist >= largo - D.MARGEN) c.sinPista = true;
  } else { c.y = Math.max(0, c.y + (levanta ? D.TREPA * Math.min(1, c.spd / D.VR) : -D.CAE * (1 - Math.min(1, c.spd / D.VR_REG))) * dt); c.tAire = (c.tAire || 0) + dt; }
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

/** LE CUESTA SUBIR (9/12, el autor: "si le falta potencia que se sienta que le cuesta subir, como que haga un pequeño vaiven
 *  hacia arriba"): 0..1, cuanto intenta levantar sin poder — en la pista, con el stick arriba, ya rodando rapido pero con la
 *  palanca por debajo de la que hace falta (GAS_MIN_REG en el REGULADOR, GAS_MIN en los otros). Crece con la velocidad. */
export function cuestaSubir(c, tira, reg) {
  if (c.aire || !tira) return 0;
  const min = reg ? D.GAS_MIN_REG : D.GAS_MIN, vr = reg ? D.VR_REG : D.VR;
  if (c.gas >= min) return 0;
  return Math.max(0, Math.min(1, (c.spd - vr * 0.5) / (vr * 0.5)));
}

/** QUIERE Y NO PUEDE (12/12, el autor: "cuando no le da la potencia salta como una rana, no tiene que saltar: que intente
 *  despegar, levantando la trompa y quiza flotando levemente"): con `k` de cuestaSubir, cuanto se levanta la trompa (`dp`,
 *  sobre cabeceoCarrera) y cuanto flota el avion (`dy`, m). Antes eran saltitos de 0,9 m con medio seno —subia y caia de
 *  golpe—; ahora la trompa se queda arriba y el avion se aliviana apenas, con un vaiven lento y redondo (coseno: sin quiebre
 *  al volver a apoyar). INTENTO tiene los numeros. */
export const INTENTO = { TROMPA: 0.08, FLOTA: 0.18, VAIVEN: 2.6 };
export function intentoSubir(k, t) {
  if (!(k > 0)) return { dp: 0, dy: 0 };
  const ola = 0.5 - 0.5 * Math.cos(t * INTENTO.VAIVEN);
  return { dp: INTENTO.TROMPA * k * (0.6 + 0.4 * ola), dy: INTENTO.FLOTA * k * ola };
}

/** DESPEGANDO 3, 2, 1 (6/12, el autor: "que diga despegando 3 2 1 una vez que empiece a contar cuando el jugador tiene la
 *  combinacion"): la cuenta sigue a la carrera —3 al arrancar, 1 cerca de la rotacion— asi no alarga el despegue.
 *  0 = no hay cuenta (en el aire, o sin la combinacion apretada). */
export function cuentaCarrera(c, combo) {
  if (c.aire || !combo) return 0;
  const k = Math.max(0, Math.min(0.999, (c.spd - D.SPD0) / (D.VR - D.SPD0)));
  return 3 - Math.floor(k * 3);
}

/** ¿Ya es tuyo? (subio hasta la altura de control) — O LLEVA AIRE_MAX s EN EL AIRE (16/12, el autor: "si no llegan a cierta
 *  altura queda en pausa y podes volar para siempre"): despegado pero sin trepar (gas abajo, stick suelto) el control llegaba
 *  nunca; ahora llega igual, a la altura que tenga, y el vuelo hace el resto. */
export const enControl = c => c.aire && (c.y >= D.CONTROL || (c.tAire || 0) >= D.AIRE_MAX);
