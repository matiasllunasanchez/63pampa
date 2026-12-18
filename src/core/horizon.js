// HORIZONTE GIRATORIO — cuanto se inclina el MUNDO en pantalla cuando el avion rola.
//
// ES 100% COSMETICO. proj() usa W/2, HOR, F y cam, y se resuelve ANTES de que el canvas rote:
// colisiones, spawn, hitboxes y dificultad no ven nada de esto. Lo unico que se mueve es el
// raster ya dibujado. Por eso se puede prender y apagar en pleno vuelo sin resetear nada
// (a diferencia de ACANTILADO o ARRANQUE, que recolocan el avion).
//
// QUE ARREGLA. Hasta ahora, en un tonel el SPRITE giraba 360° contra un mar perfectamente plano,
// y eso se lee como "el modelito esta girando", no como "estoy rolando". Con la camara pegada al
// avion —que es como se ve desde atras— pasa al reves: el avion queda derecho y el que gira es
// el mundo. Es la misma tecnica que ya usa el MOMENTUM (game.js rota -mom.roll y drawMomentum lo
// deshace para la cabina); aca se extiende al PASILLO.
//
// CUATRO POSICIONES (cfg.horizon), no un SI/NO — igual que RED RADAR. Cada una CONTIENE a la
// anterior, asi que la lista se lee como una perilla de "cuanto se mueve el mundo":
//   0 FIJO      el mundo nunca se inclina, como siempre. Es la salida para quien se marea.
//   1 PIRUETAS  solo durante tonel/maniobra (DEFAULT): el giro es un EVENTO que premia la
//               pirueta, y entre pirueta y pirueta el horizonte esta quieto.
//   2 TOTAL     ademas el alabeo continuo del vuelo normal inclina el horizonte.
//   3 LIBRE     ademas [Q] y [E] hacen ROLAR a voluntad, sin tope: el suelo puede terminar en el
//               techo y quedarse ahi mientras aguantes la tecla. Al soltar, se endereza solo.
//
// Vive en OPCIONES y no en el menu [M] a proposito: [M] solo se abre desde la seleccion de avion
// y la campaña nunca pasa por ahi, asi que quien lo necesitara apagado en campaña quedaria
// atrapado. Ver el bloque OPT_ROWS en game.js.
import { S, cfg, plane } from './state.js';
import { ESQUIVE } from '../data/perfiles.js';
import { run } from './run.js';
import { SENALES } from '../data/senales.js';
// LA CURVA DEL ZIGZAG tambien inclina el mundo (PLAN_PASILLO_ZIGZAG Z2). Se importa del
// NUCLEO y no del sistema porque core no puede importar systems — y ademas la formula tiene que
// ser una sola, la misma que lee la sonda.
import { tilt as zzTilt } from './zigzag.js';
import { enCabina } from './cabina.js';

export const HZ_FIX = 0, HZ_MOVES = 1, HZ_ALL = 2, HZ_FREE = 3;
export const HZ_N = 4;
// ALABEO PLENO del avion, en radianes. No es un numero a ojo: los frames horneados del sprite van
// de -60° a +60° (ver SHEET_NF en data/planes.js), asi que plane.bank = ±1 ES ±60°.
export const BANK_FULL = Math.PI / 3;
// EL TOPE DEL ALABEO con CONTROL DIRECTO (autor, 8/10: "deberia inclinarse un poco, NO TANTO, y
// moverse a la derecha, pero no quedar vertical"): ahi el alabeo es solo la pose —el avion se corre de
// costado igual— y a fondo pedia ±1 = 60°, que con el horizonte inclinado se leia casi vertical. Lo
// aplican el vuelo (systems/flight.js) y el autopiloto del relevo (systems/squad.js). Con CONTROL POR
// ALABEO el angulo es el estado del avion y va entero.
// 0,5 (30°) quedo corto; el autor, despues: "deberia inclinarse igual que como se inclina en el JINK".
// El jink rola a 0,75…0,97 segun el quiebre (systems/moves.js): 0,85 es su medio.
// 0,85 dejo el avion CASI VERTICAL manteniendo la tecla (autor, 8/10: "se inclina mucho, queda casi
// vertical; eso no debe pasar a menos que haya apretado el ALT"): con el horizonte inclinado encima,
// 51° se leia como cuchillo. 0,55 (≈33°): inclina claro sin acostarse — rolar de verdad es con ALT.
export const ALABEO_DIRECTO = 0.55;
// Inclinacion maxima (rad) del modo TOTAL: ~25°, alrededor de DOS QUINTOS del alabeo real. Sigue
// siendo menos que la verdad a proposito —el alabeo esta SIEMPRE presente, y darlo entero seria un
// fondo que nunca se queda quieto— pero el 0.22 anterior (12.6°) se leia como un temblor y no como
// una virada. Se subio al doble a pedido: doblar tiene que SENTIRSE.
export const BANK_TILT = 0.44;

// LO QUE SOLO SE LEE CON EL MUNDO DERECHO. Hay dibujo que depende de que el horizonte este donde
// se espera: hoy, la RED DE RADAR (render/world.js), que es un plano horizontal y se entiende como
// "techo" solo vista desde abajo. Rolado deja de informar y pasa a ser ruido, asi que se funde.
//
// SE MIDE LA INCLINACION QUE EL JUGADOR VE, hzWorld(), y punto. Costo dos intentos llegar aca:
//
//   1º Se median los 0.30..0.95 rad de la inclinacion total. A 20° de tonel la red seguia al 70%.
//   2º Se separo la MANIOBRA (pirueta + giro libre) del BANQUEO continuo y se dejo el banqueo
//      afuera, para poder ser agresivo sin apagar la red cada vez que el jugador dobla en TOTAL.
//      Peor: con CONTROL POR ALABEO el avion banquea todo el tiempo, asi que la red se quedaba
//      entera justo mientras el mundo estaba torcido.
//
// El error de las dos fue optimizar contra una distincion que existe en el codigo y NO en la
// pantalla. El jugador no ve "una maniobra" ni "un banqueo": ve el mundo inclinado. Si esta
// inclinado, un plano horizontal no se lee, venga de donde venga el angulo.
//
// Que el modo TOTAL tambien la funda al banquear a fondo NO es un efecto colateral que haya que
// tolerar: es lo mismo que se queria: la red vuelve entera en cuanto nivelas, que es cuando se
// puede leer. Y el fundido no parpadea porque el angulo del que sale ya viene suavizado.
// TILT_FADE1 esta DEBAJO de BANK_TILT a proposito: asi banquear a fondo la apaga del todo y no
// deja un fantasma al 12%, que es lo que quedaba con 0.24 y se seguia viendo.
//
// AL DUPLICAR BANK_TILT (0.22 → 0.44) ESTOS DOS NUMEROS NO SE TOCARON, y no es un olvido: miden
// una INCLINACION EN PANTALLA, no una fraccion de la palanca. La pregunta que responden es "¿a
// que angulo deja de leerse un plano horizontal?", y esa respuesta no cambia porque el avion
// llegue antes a ese angulo. Lo unico que cambia es que ahora se llega a media palanca.
export const TILT_FADE0 = 0.07, TILT_FADE1 = 0.21;

/** PURA: cuanto sobrevive (1 entero, 0 apagado) con el mundo inclinado `tilt` radianes.
 *  En grados: 4° entera · 6° 0.75 · 8° 0.50 · 10° 0.25 · 12° nada (y el tope del banqueo en
 *  TOTAL son 25°, o sea que ya a media palanca la apaga). Volando derecho el bamboleo normal ni
 *  la roza, y con el horizonte en FIJO hzWorld() es siempre 0 y esto no se activa nunca. */
export const tiltFade = tilt => {
  const t = Math.abs(tilt);
  return t <= TILT_FADE0 ? 1 : t >= TILT_FADE1 ? 0 : 1 - (t - TILT_FADE0) / (TILT_FADE1 - TILT_FADE0);
};

/** Rotacion propia del SPRITE por pirueta. Es la MISMA cuenta que hace render/plane.js — de ahi
 *  sale, para que no haya dos formulas.
 *
 *  Antes tenia dos ramas porque el tonel llevaba su propio reloj (`run.rollT`) fuera del catalogo.
 *  Mudado a MOVES, escribe `mvRoll` como las demas y las dos ramas eran la misma. */
export const spriteRoll = () => run.mvRoll;

/** PURA (se prueba en Node, sin canvas): angulo del mundo en radianes.
 *  Es el OPUESTO al del avion — si el avion rola a la derecha y la camara va con el, el mundo
 *  aparece girando a la izquierda.
 *
 *  Los terminos SE SUMAN (girar libre boca abajo y ENCIMA tirar un tonel son dos vueltas, no una),
 *  con una sola excepcion: durante una pirueta el banqueo continuo no se cuenta. Es que el alabeo
 *  del sprite durante la maniobra ya no significa lo que significa volando derecho, y sumarlo
 *  metia un temblor en el angulo justo cuando el mundo esta dando la vuelta. */
export function horizonRoll(mode, roll, bank, free, zz) {
  if (!mode) return 0;
  const b = mode >= HZ_ALL && !roll ? Math.max(-1, Math.min(1, bank)) * BANK_TILT : 0;
  // LA CURVA DEL ZIGZAG inclina el mundo con la MISMA compuerta que el banqueo continuo
  // (mode >= HZ_ALL, que es el default). Va con esa compuerta y no con una propia por dos
  // razones: en FIJO no se inclina nada —la salida del que se marea vale igual con el pasillo
  // doblando— y en EN PIRUETAS el modo promete que entre pirueta y pirueta el horizonte esta
  // quieto; una curva no es una pirueta, y romperle esa promesa seria cambiarle el significado
  // a una opcion que ya existe. Durante una pirueta se descuenta, igual que el banqueo: ahi el
  // mundo ya esta dando la vuelta y sumarle la curva metia un temblor.
  const c = mode >= HZ_ALL && !roll ? (zz || 0) : 0;
  // el GIRO LIBRE ([Q]/[E]) ya no entra aca: desde el 4/10 lo rola SOLO el avion (ver stepHorizon)
  const a = roll + b + c;
  return a ? -a : 0;   // el `? :` evita devolver -0, que no rompe nada pero ensucia comparaciones
}

/** El modo VIGENTE ahora mismo, o 0. Gira en el PASILLO y en EL PULSO; el momentum tiene su propio
 *  roll (game.js) y en el arena la camara es del sistema 3D.
 *
 *  EL PULSO entra por la CAMARA DE TERCERA de su cinematica del premio (`cam: 'chase'`): ahi se ve
 *  el sprite del avion y el mundo a la vez, y sin este estado en la lista `hzSprite()` devolvia 0
 *  — con lo cual el avion rolaba por su cuenta MIENTRAS el mundo rolaba al reves, y la pirueta se
 *  veia girar dos veces. Quien decide cuanto gira el mundo alli es `pulso.camRoll()`, que sale de
 *  esta misma cuenta: hay una sola formula, como manda este archivo. */
export const hzMode = () => S.state === 'play' || S.state === 'pulso' ? cfg.horizon : 0;

/** Angulo del MUNDO este cuadro. Lo consultan draw() y viewMouse() — sin parametros, para que
 *  no puedan discrepar. */
// EL TONEL EN VERTICAL (`run.mvTonelV`, hoja 6, 21/11): con la trompa al cielo, rolar sobre el eje cambia el
// rumbo y no la inclinacion respecto del horizonte, asi que ahi el giro libre de [Q]/[E] NO inclina el horizonte.
const libre = () => run.mvTonelV != null ? 0 : run.freeRoll;

export const hzWorld = () => enCabina()
  // EN CABINA (core/cabina.js) la camara ES el avion: el mundo rola ENTERO con el —el alabeo pleno,
  // la pirueta y el giro libre de ALT/Q/E—, sin importar el modo de horizonte elegido
  ? (-(spriteRoll() + Math.max(-1, Math.min(1, plane.bank)) * BANK_FULL + libre() + zzTilt()) || 0)
  : horizonRoll(hzMode(), spriteRoll(), plane.bank, libre(), zzTilt());

/** Cuanto hay que SUMARLE a la rotacion del sprite para cancelar la que el mundo ya absorbio.
 *  Si no, el avion giraria dos veces (una por el mundo, otra por si mismo) y el efecto se
 *  perderia. Solo cancela la PIRUETA: el alabeo continuo no rota el sprite (lo traen los frames
 *  horneados), asi que restarselo lo inclinaria para el lado equivocado. */
export const hzSprite = () => { const r = spriteRoll(); return hzMode() && r ? -r : 0; };


/** ACTITUD: cuanto esta rolado el avion DE VERDAD, en radianes. Es lo que lee el horizonte
 *  artificial del HUD (render/hud.js).
 *
 *  NO depende de cfg.horizon, y es a proposito: un instrumento no se apaga porque apagues el
 *  efecto visual — con el horizonte FIJO pasa a ser la UNICA forma de saber como venis. Por eso
 *  puede no coincidir con lo que se ve afuera: en TOTAL el fondo se inclina BANK_TILT, un quinto
 *  de esto, para no marear. Durante una PIRUETA los dos son exactamente el mismo numero. */
export const attitude = () => {
  const r = spriteRoll();
  return libre() + (r || Math.max(-1, Math.min(1, plane.bank)) * BANK_FULL);
};

// ---------- GIRO LIBRE ([Q] / [E], modo LIBRE) ----------
// VELOCIDAD a fondo: LA DEL TONEL DE LA SEÑA (19/10, el autor: "ese alabeo automatico del mensaje entre aviones:
// esa velocidad sobre el eje longitudinal es la que quiero que tenga la E y la Q, y mismos sprites"): una vuelta
// en lo que dura la seña ALERTA (data/senales.js, 1,1 s). Era 3,3 rad/s (~1,9 s por vuelta).
export const FREE_ROLL_V = 2 * Math.PI / (SENALES.find(s => s.gesto === 'tonel') || { t: 1.1 }).t;
// ENDEREZADO al soltar. Es el doble de rapido que el del momentum (1.1), del que salio el resto de
// esta cinematica: alla el rolido dura un instante, aca podes soltar boca abajo y con 1.1 volver a
// nivel tardaba casi tres segundos — se sentia como un avion mojado, no como soltar la palanca.
const FREE_LEVEL = 2.2;

/** Avanza el giro libre. `d` es el sentido que pide el jugador: -1, 0 o +1.
 *
 *  Vive ACA y no en un sistema aparte porque son seis lineas que forman una sola regla con el
 *  resto del archivo: partirlas dejaria el angulo en un lado y su integrador en el otro. La llama
 *  game.js una vez por cuadro, junto al resto de la actualizacion de vuelo.
 *
 *  RECIBE el sentido en vez de leer `inp`: importar core/input.js aca arrastraria render/ctx.js
 *  —que toca `document`— y este modulo dejaria de poder probarse en Node.
 *
 *  El peso (entra y sale interpolado) esta copiado del alabeo del MOMENTUM a proposito: es el
 *  mismo gesto en las dos fases del juego y tiene que sentirse igual. */
//
// SOLO GIRA EL AVION (autor, 4/10: "el giro de Q y E hacelo, pero sin girar el mundo, que solo gire el
// avion"). Antes existia solo con el horizonte en LIBRE y lo que rolaba era el MUNDO; ahora anda en
// cualquier modo y `run.freeRoll` es un giro del DIBUJO del avion (render/plane.js), como el del tonel.
// El horizonte artificial del HUD lo sigue leyendo (`attitude`): el avion SI esta rolado.
export function stepHorizon(dt, d) {
  if (S.state !== 'play' && S.state !== 'pulso') {
    // fuera del vuelo el avion vuelve derecho, no se queda torcido para siempre
    run.freeRoll = 0; run.freeRollV = 0; run.rolSostT = 0; run.rolSueltoT = 0;
    return;
  }
  // (1/12, el autor: "el rol en el momentum esta lento, deberia ir normal"): con el momentum puesto el giro corre en
  // segundos de VERDAD (`run.tempoRel` = 1/escala, game.js), como el resto del mando — rola igual que sin momentum
  dt *= run.tempoRel || 1;
  // (cada avion rola a su paso: `run.rolidoK`, data/perfiles.js — el Hercules casi nada, el Pucara mas rapido)
  run.freeRollV += (d * FREE_ROLL_V * (run.rolidoK || 1) - run.freeRollV) * Math.min(1, dt * 2.8);
  run.freeRoll += run.freeRollV * dt;
  // (18/12) cuanto hace que rola SIN SOLTAR (y cuanto que solto): el esquive del rolido es del golpe, no de sostenerlo
  // (data/perfiles.js ESQUIVE.ROLIDO_FRESCO, lo lee systems/damage.js)
  if (d) { run.rolSostT = (run.rolSostT || 0) + dt; run.rolSueltoT = 0; }
  else if ((run.rolSueltoT = (run.rolSueltoT || 0) + dt) >= ESQUIVE.ROLIDO_FRESCO.RECARGA) run.rolSostT = 0;
  // SIN tecla se endereza solo, y por el CAMINO CORTO. Primero se DESCARTAN las vueltas enteras
  // —2*PI es el mismo angulo que 0, asi que restarlas no se ve— y recien despues se interpola a
  // cero. Sin ese descarte el acumulado se queda clavado en 6.28 para siempre: visualmente
  // derecho, pero el numero nunca vuelve a casa y la proxima medicion miente.
  //
  // El efecto secundario es el bueno: soltando PASADA la media vuelta el resto se completa para
  // el lado que ibas, en vez de rebobinar. Y nunca te deja colgado boca abajo sin querer.
  if (!d) {
    run.freeRoll -= Math.round(run.freeRoll / (Math.PI * 2)) * Math.PI * 2;
    run.freeRoll -= run.freeRoll * Math.min(1, dt * FREE_LEVEL);
    if (Math.abs(run.freeRoll) < 1e-3) { run.freeRoll = 0; run.freeRollV = 0; }
  }
}
