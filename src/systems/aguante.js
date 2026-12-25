// EL ESTADO RASANTE — quien mueve el aguante (pedido del autor, 12/9).
//
// La matematica esta en core/aguante.js y es pura; aca vive lo que cambia: el estado en el store
// (`run.agu*`), el flanco del gas y las dos maneras de que esto se termine. El vuelo llama a
// `tick` una vez por cuadro y recibe UNA señal —'entra', 'acierta', 'falla', 'sale'— con la que
// pone el beep y el sacudon. Ni un sonido ni un cartel salen de este archivo: la convencion del
// proyecto es que los sistemas devuelven señales y el de arriba decide que hacer con ellas.
//
// EL TOQUE ES EL FLANCO Y NO LA TECLA APRETADA. Al entrar al estado el jugador viene con el gas
// apretado (es como se mantenia a ras), asi que si contara la tecla apretada el primer cuadro ya
// seria un acierto o una falla sin que el haya hecho nada. Contando el flanco, el estado arranca
// pidiendo lo unico que tiene sentido pedir: que suelte y vuelva a dar gas a tiempo.
//
// LA VENTANA ES EL CORAZON (12/9, segunda pasada del pedido). El estado no se sostiene tocando cada
// pasada —eso era machacar— sino manteniendo la ventana abierta: se vacia sola, y cada acierto la
// vuelve a llenar. Mientras quede ventana el avion sigue clavado, como un crucero, y el jugador
// puede dejar pasar una o dos pasadas para mirar el mundo. Dejar pasar el azul ya NO es falla: solo
// deja de reponer, y lo que mata es que el reloj llegue a cero.
//
// TOCAR AFUERA DEL AZUL QUEMA RELOJ. Tiene que costar algo —si no, machacar el gas rellenaria la
// ventana de casualidad y toda la mecanica se caeria— pero no tiene por que matar: se cobra en la
// misma moneda que todo lo demas, y tres errores seguidos la vacian igual. Tocar adentro de una
// pasada ya cobrada no paga NI castiga: castigarlo seria desmentir el dibujo, que muestra el
// indicador adentro del azul.
//
// LAS DOS SALIDAS LIMPIAS —picar, o aguantar el gas apretado un segundo— no castigan: el jugador
// esta diciendo "me llevo lo que gane". (25/12, el autor: bajar no corta HASTA COMPLETAR LA PALABRA: antes de eso ↓ baja el
// avion para esquivar y no toca la barra; al soltar, vuelve a su altura. Con la palabra completa, picar sale como siempre)
import { run } from '../core/run.js';
import { plane, cfg } from '../core/state.js';
import { inp } from '../core/input.js';
import { AGU, ancho, vel, mult, nivel, toca, sector, ventana, castigo, concentracion, hayFlow } from '../core/aguante.js';
import { RAS_ALT, BANDA_ALT, OLA_CRESTA, OLA_SPD, OLA_GIGANTE } from '../data/tuning.js';
import { obstacles } from '../core/world.js';
import { olaBump, seaH as seaBase, climaDe } from '../core/sea.js';
import { esTierraEn, alturaSuelo } from '../core/geografia.js';

const CLAVO = 12;           // rate del resorte que clava la altura: duro, que de eso se trata
const BAJA_VY = 9;          // m/s con los que ↓ lo baja (y con los que vuelve al soltar)

let prevU = false;          // el toque del cuadro anterior, para el flanco
let prevN = 0;              // …y cuantos toques iban (inp.rasN): uno que entro y salio entre dos cuadros tambien cuenta
let armado = false;         // el indicador entro al sector y todavia nadie lo toco
let fuera = 9;              // s desde que la aguja dejo la zona (0 = la toca): lo que llega tarde por la pantalla y el mando
let previo = 9, previo2 = 9;   // s desde el toque anterior y desde el que le sigue para atras: el machaque no paga (AGU.SEGUIDO)
// EL DEDO QUE YA VENIA. Al estado se entra casi siempre CON EL GAS APRETADO —es como te mantenias
// a ras—, asi que hasta que el jugador lo suelte no cuenta nada: ni el flanco (seria un toque que
// no dio) ni el reloj de la salida (lo sacaria solo al segundo de haber entrado). Se limpia en
// cuanto suelta, que es el momento en que el gas pasa a ser suyo otra vez.
let esperandoSoltar = false;
// LA CONCENTRACION QUE QUEDO SERVIDA. Al flow no se entra por decision —te agarra—, asi que cuando
// la racha se termina el estado deja los segundos juntados en esta bandeja y el vuelo los levanta
// para lanzar el poder. Es el mismo trato de siempre: el sistema avisa, el de arriba actua.
let flowSeg = 0;

export const activo = () => run.aguante === 1;
/** ¿El sector esta ARMADO —el indicador entro y nadie lo toco—? Solo para la sonda `__agudbg`
 *  (QUITAR con ella): es el estado que decide la falla, y sin verlo desde afuera no hay forma
 *  de afirmar que 'tocar afuera' y 'dejarlo pasar' son la misma regla. */
export const armadoDbg = () => armado;

/** La altura a la que el estado clava el avion. La lee el vuelo (vertClavado). */
export const alturaClavada = () => run.aguY;

/** Cuanto lo bajo el jugador con ↓ desde la altura clavada (m, <= 0) — ver vertClavado. */
let baja = 0;
/** Hasta donde lo baja ↓: RAS_ALT sobre el mar —arriba de la marejada, que llega a 1,9— o sobre la tierra que tiene abajo y la que
 *  viene en el proximo medio segundo, o la OLA que llega (una loma o una ola que se pasaba por arriba no se lo lleva puesto por haber
 *  bajado). Nunca mas arriba que la altura clavada. */
function pisoBaja(PZ) {
  let s = 0;
  for (const t of [0, 0.15, 0.3, 0.5]) { const z = run.dist + PZ + run.spd * t; if (esTierraEn(plane.x, z)) s = Math.max(s, alturaSuelo(plane.x, z)); }
  let p = s + RAS_ALT;
  for (const o of obstacles) {
    if (o.type !== 'ola' || o.done || o.z < PZ - 8 || o.z > PZ + (run.spd + OLA_SPD) * 0.7) continue;
    const h = olaBump(o, plane.x - o.x, 0);
    if (h > 0.25) p = Math.max(p, seaBase(plane.x, run.dist + PZ, run.t, climaDe(cfg)) + h + (OLA_CRESTA.GROSOR + OLA_CRESTA.GROSOR_H * o.h) * 1.35 + 0.4);
  }
  return Math.min(run.aguY, p);
}
/** ¿Esta apretando ↓ pero ya no hay mas para bajar? (la trompa no se queda abajo: systems/flight.js) */
export const enPiso = PZ => activo() && plane.y <= pisoBaja(PZ) + 0.15;

// LAS OLAS LAS SALTA SOLO (25/12, el autor: "que el avion, mientras se hace en rasante, tenga cierta capacidad para esquivar de forma vertical las olas… y vos te
// puedas concentrar en el rasante"; la gigante, "tambien la salta solo"): mientras juntas letras. Subir para pasarla no corta la racha.
const SALTO = { S: 0.55, SUBE: 13, AIRE: 1.1, VY: 22, BAJA: 15 };   // S: s de anticipo · SUBE: m/s con los que cuenta · AIRE: m por encima de la cresta · VY / BAJA: topes
let enSalto = false;
/** La altura que pide la ola que llega (0 = ninguna). `v` de acercamiento: el de collision.js. */
function pideOla(PZ) {
  let alto = 0;
  for (const o of obstacles) {
    if (o.type !== 'ola' || o.done) continue;
    const gig = o.kind === 'gigante', dz = o.z - PZ, u = gig ? Math.max(0, Math.min(1, (OLA_GIGANTE.Z_NACE - o.z) / (OLA_GIGANTE.Z_NACE - OLA_GIGANTE.Z_LLENA))) : 0,
      v = gig ? run.spd * (OLA_GIGANTE.VEL[0] + (OLA_GIGANTE.VEL[1] - OLA_GIGANTE.VEL[0]) * u * u) : run.spd + OLA_SPD;   // (la gigante viene despacio de lejos)
    if (dz < -(o.wz || 8) * 2 || dz > v * 4) continue;
    const t = Math.max(0, dz) / Math.max(20, v), H = gig ? { ...o, h: Math.max(o.h, o.hMax || 0) } : o;
    const h = Math.max(olaBump(H, plane.x - o.x, Math.min(0, dz)), olaBump(H, plane.x + plane.vx * Math.min(t, 0.5) - o.x, Math.min(0, dz)));
    if (h <= 0.25) continue;
    const pide = seaBase(plane.x, run.dist + PZ, run.t, climaDe(cfg)) + h + (OLA_CRESTA.GROSOR + OLA_CRESTA.GROSOR_H * o.h) * 1.35 + (gig ? 1.2 : 0) + SALTO.AIRE;
    if (t < SALTO.S + Math.max(0, pide - run.aguY) / SALTO.SUBE) alto = Math.max(alto, pide);
  }
  return alto;
}
/** ¿Esta arriba por una ola? La altura de PERFECTO se le perdona hasta que vuelve. */
export const saltando = () => activo() && enSalto;
/** Vuelve de una carta o de la pausa: el boton que la cerro no es un toque de la aguja, y un respiro para retomarla. */
export function vuelve(s) { prevU = !!inp.ras; prevN = inp.rasN | 0; esperandoSoltar = !!inp.u; if (activo()) run.aguGra = Math.max(run.aguGra, s); }

export function resetAguante() {
  baja = 0; enSalto = false;
  run.aguante = 0; run.aguN = 0; run.aguSec = 0; run.aguF = 0; run.aguHold = 0;
  run.aguY = 0; run.aguGolpe = -9; run.aguErr = -9; run.aguVen = 0; run.aguGra = 0;
  prevU = false; armado = false; fuera = previo = previo2 = 9; esperandoSoltar = false; flowSeg = 0;
}

function entrar() {
  run.aguante = 1; run.aguN = 0; run.aguF = 0; run.aguHold = 0; run.aguGolpe = -9; run.aguErr = -9;
  run.aguVen = ventana(0);                    // la ventana arranca LLENA: entras con crucero puesto
  run.aguGra = AGU.GRACIA;                    // …y con la gracia puesta, por el dedo que ya venia
  esperandoSoltar = !!inp.u;
  // EL SECTOR ARRANCA SORTEADO, sin anterior del que escapar (el -1 dice "no habia").
  const w = ancho(0) * (run.aguAncho || 1);   // (RASANTE FINO del banco suelto: la banda mas ancha)
  run.aguSec = sector(w, Math.random(), -1);
  // …Y EL INDICADOR ARRANCA EN LA PUNTA MAS LEJANA AL SECTOR. Medido: con el sector sorteado en
  // 0,044 y el indicador saliendo de 0, la primera pasada llegaba 0,1 s despues de abrirse el
  // estado — el jugador acababa de entrar y ya habia fallado. Arrancar del otro lado le da media
  // barra de carrera (~0,5 s a la velocidad de entrada) SIEMPRE, sin depender de la suerte.
  run.aguF = run.aguSec + w / 2 < 0.5 ? 1 : 0;
  armado = false; fuera = previo = previo2 = 9;
  // LA ALTURA SE CLAVA DONDE ESTAS, pero no mas abajo que el ras del poder: la marejada llega a
  // 1,9 y clavarse debajo de eso es rozar para siempre. Arriba, el techo de la banda.
  run.aguY = Math.max(RAS_ALT, Math.min(BANDA_ALT, plane.y)); baja = 0; enSalto = false;
}

function salir() {
  // LO JUNTADO SE SIRVE ANTES DE LIMPIAR. Vale igual si te caiste, si te fuiste a proposito o si se
  // te lleno: en los tres casos estuviste concentrado, y eso es lo que el poder cobra. Por debajo
  // del piso no se sirve nada — dos segundos de camara a 45 grados son un parpadeo, no una rafaga.
  flowSeg = hayFlow(run.aguN) ? concentracion(run.aguN) : 0;
  // …Y LA CARGA DE PERFECTO VUELVE A CERO, SIEMPRE. Sin esto el estado se reabria AL CUADRO
  // SIGUIENTE: `run.streak` se queda clavado en su tope mientras estes en la banda, asi que salir
  // no costaba nada —la pifiabas y volvias a entrar en el acto— y ademas el cartel parpadeaba entre
  // PERFECTO y RASANTE una vez por toque. Perder el estado tiene que costar los cuatro segundos de
  // volver a ganarlo, que es lo unico que hace que sostenerlo signifique algo.
  run.streak = 0;
  run.aguante = 0; run.aguHold = 0; run.aguGra = 0; armado = false; esperandoSoltar = false;
}

/** LOS SEGUNDOS DE FLOW que la racha dejo servidos, y los BORRA: es de un solo uso, como un flanco.
 *  Lo levanta el vuelo en el mismo cuadro en que el estado se cerro. */
export function tomarFlow() { const s = flowSeg; flowSeg = 0; return s; }

/** Un acierto: premio, sector nuevo (lejos del que habia) y la dificultad un paso arriba. */
function acertar() {
  run.aguN++;
  run.aguGolpe = run.t;
  run.aguVen = ventana(run.aguN);             // acertar RELLENA la ventana, que es todo el punto
  const w = ancho(run.aguN) * (run.aguAncho || 1);
  run.aguSec = sector(w, Math.random(), run.aguSec, run.aguF);
  // LA ZONA NUEVA NO NACE SOBRE LA AGUJA (25/12): core/aguante.js `sector`. Si no hubo otro lugar (la zona ancha de una carta),
  // vale desde ya: un toque adentro de una zona que se ve siempre paga.
  fuera = toca(run.aguF, run.aguSec, w) ? 0 : 9; armado = fuera === 0;
}

/** Un cuadro del aguante. `enBanda` es "la altura sigue siendo de PERFECTO".
 *  Devuelve 'entra' | 'acierta' | 'falla' | 'sale' | null. */
export function tickAguante(dt, enBanda) {
  // (2/12) EL TOQUE ya no es el gas/SUBIR: es su boton propio (`inp.ras`, R1/RB). SUBIR sigue siendo la salida de
  // aguantarlo un segundo (abajo)
  const u = !!inp.u, toque = !!inp.ras;
  const flanco = toque && !prevU || (inp.rasN | 0) > prevN;
  prevU = toque; prevN = inp.rasN | 0;

  if (!activo()) {
    // LA PUERTA: cuatro segundos de PERFECTO. `run.streak` los cuenta en el vuelo, con su gracia
    // de siempre para que un bob corto no arruine la carga.
    if (enBanda && run.streak >= AGU.CARGA) { entrar(); return 'entra'; }
    return null;
  }

  if (!u) esperandoSoltar = false;            // solto: el gas vuelve a ser suyo
  // EN EL TUTORIAL, LA PALABRA COMPLETA LO LANZA SOLO (1/12, el autor: "SOLTALO, PICÁ O MANTENÉ EL GAS no tiene ningun
  // sentido… el jugador tiene que activar rasante"): `run.tutRasAuto` lo prende el paso que lo enseña (game.js)
  if (run.tutRasAuto && run.aguN >= AGU.CONC_MIN) { salir(); return 'sale'; }
  run.aguGra = Math.max(0, run.aguGra - dt);

  // SALIRSE A PROPOSITO. Picar es inequivoco y sale ya. Aguantar el gas apretado un segundo es la
  // otra puerta — pero SOLO si la apretada empezo despues de entrar: si contara la que ya venia,
  // entrar con el gas puesto te sacaria solo un segundo despues, sin que el jugador pida nada.
  // (25/12, el autor: "Sí, que no corte"): …pero recien con la palabra completa. Antes, ↓ es esquivar (vertClavado)
  if (inp.d && hayFlow(run.aguN)) { salir(); return 'sale'; }
  run.aguHold = u && !esperandoSoltar ? run.aguHold + dt : 0;
  if (run.aguHold >= AGU.SALIR_S) { salir(); return 'sale'; }

  // PERDER LA ALTURA TAMBIEN TERMINA EL ESTADO, y no es falla: puede pasarte por una ola, por una
  // pirueta o porque el poder rasante te levanto. No hay premio que quitar mas alla de cortarlo.
  if (!enBanda) { salir(); return 'sale'; }

  const w = ancho(run.aguN) * (run.aguAncho || 1);
  // SE JUZGA LO QUE EL JUGADOR VIO (25/12): la aguja del cuadro ya dibujado, antes de moverla, y con su ancho (core/aguante.js
  // `toca`). La zona sigue valiendo AGU.TARDE segundos despues de que la aguja salio: es la demora de la pantalla y del mando,
  // y va en segundos para que sea la misma a 60, 75 o 144 Hz.
  const estaDentro = toca(run.aguF, run.aguSec, w) || fuera <= AGU.TARDE + 1e-6;
  previo += dt; previo2 += dt;
  const seguido = previo2 < AGU.SEGUIDO;
  if (flanco) { previo2 = previo; previo = 0; }
  // EL ARMADO ya no decide la falla —eso lo hace la ventana— y queda para una sola cosa: que una
  // pasada se cobre UNA vez. Se arma al entrar al sector y se desarma con el toque.
  run.aguF += vel(run.aguN) * dt;
  const antes = fuera; fuera = toca(run.aguF, run.aguSec, w) ? 0 : fuera + dt;
  const cobrable = armado && !seguido;        // …la pasada que el jugador vio, no la que empieza en este cuadro
  if (fuera === 0 && antes > 0) armado = true;

  if (flanco && (run.aguGra <= 0 || estaDentro)) {   // (la gracia de la entrada perdona lo errado; lo acertado vale)
    if (estaDentro && cobrable) {
      acertar();
      // EL TOPE TERMINA LA RACHA Y DISPARA EL FLOW. Pasado `CONC_TOPE` un acierto ya no compra
      // nada —la concentracion no sube— asi que seguir seria pedirle al jugador que toque gratis.
      // Y encaja con lo que el estado es: te concentraste tanto que el instinto te agarra.
      if (concentracion(run.aguN) >= AGU.CONC_TOPE) { salir(); return 'lleno'; }
      return 'acierta';
    }
    if (estaDentro) return null;                           // pasada ya cobrada, o el tercer toque seguido: ni paga ni castiga
    // TOCAR AFUERA DEL AZUL QUEMA RELOJ, no mata. La ventana es la unica moneda del estado, asi
    // que el error se cobra ahi: si lo que quedaba no alcanza para pagarlo, se cierra y ES la
    // falla — pero es la MISMA falla de siempre, y el jugador la vio venir en la barra.
    // LA MARCA DEL ERROR, igual que `aguGolpe` marca el acierto: el HUD la lee para titilar el
    // indicador. Se estampa ANTES del corte para que un toque que ademas vacia la ventana quede
    // registrado — no se ve (el estado ya se cerro) pero la sonda y el recuento no mienten.
    run.aguErr = run.t;
    run.aguVen = Math.max(0, run.aguVen - castigo(run.aguN));
    if (run.aguVen <= 0) { salir(); return 'falla'; }
    return 'castigo';
  }

  // EL RELOJ DE LA VENTANA. Se vacia con el dt del mundo, como todo lo que se cuenta en segundos
  // de juego, y al llegar a cero el crucero se corta: es la MISMA falla que tocar afuera, con la
  // diferencia de que esta se veia venir. El jugador tuvo la barra de abajo avisandole.
  run.aguVen = Math.max(0, run.aguVen - dt);
  if (run.aguVen <= 0) { salir(); return 'falla'; }
  return null;
}

/** EL MULTIPLICADOR y EL ESCALON que le toca al vuelo mientras el estado esta puesto. */
export const multAguante = () => mult(run.aguN);
export const nivelAguante = () => nivel(run.aguN);

/** EL RESORTE QUE CLAVA LA ALTURA. No es el del poder rasante —ese es blando y te deja trepar con
 *  el gas, porque ahi el gas sigue siendo gas— : aca el gas es el METRONOMO, y lo que el aguante
 *  paga es justamente que el avion deje de rebotar con cada pulso. De primer orden, como el otro:
 *  la vertical deseada es proporcional al error y no puede pasarse de largo.
 *  (25/12) CON ↓ EL AVION BAJA, hasta `pisoBaja`, y al soltar vuelve a su altura. */
export function vertClavado(dt, PZ) {   // (PZ: la profundidad del avion, la pasa el vuelo)
  const piso = pisoBaja(PZ);
  const ola = pideOla(PZ), alza = ola > run.aguY + 0.2;
  if (alza) enSalto = true; else if (plane.y < run.aguY + 0.8) enSalto = false;
  baja = inp.d ? Math.max(piso - run.aguY, baja - BAJA_VY * Math.min(1, inp.d) * dt) : Math.min(0, baja + BAJA_VY * dt);
  const tgt = Math.max(enSalto ? -SALTO.BAJA : -20, Math.min(enSalto ? SALTO.VY : 18, (Math.max(run.aguY + baja, ola) - plane.y) * (enSalto ? 5 : CLAVO)));
  // (25/12: quien entra ya bajando frena mas fuerte al llegar al piso, para no hundirse en la marejada)
  plane.vy += (tgt - plane.vy) * Math.min(1, dt * (plane.vy < tgt && plane.y + plane.vy * 0.12 < piso ? 40 : CLAVO));
  plane.vy = Math.max(-20, Math.min(enSalto ? SALTO.VY : 18, plane.vy));
}
