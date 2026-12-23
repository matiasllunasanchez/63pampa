// EL PULSO — el climax como PRUEBA DE DESTREZA (docs/sistemas/PLAN_EL_PULSO.md).
//
// Al llegar al final del PASILLO el tiempo se dilata, la camara entra a la cabina y el juego pide
// ejecutar una secuencia de teclas contra reloj. Bien hecha: el avion vuela la pirueta, suelta, y
// el buque muere. Mal hecha: te pasas de largo y volves — con costo, nunca con una muerte seca.
//
// DISCIPLINA DE SEÑALES (convencion 2 de ARQUITECTURA): este modulo muta stores y DEVUELVE
// señales ('objective', { death }); jamas llama a die(), setState ni al flujo de mision. Quien
// decide es el orquestador de game.js.
//
// LO QUE ESTE MODULO NO HACE, A PROPOSITO (plan §6.4): no toca tempo.js ni moves.js por dentro, y
// desde el DIRECTOR (PLAN_DIRECTOR_CINEMATICAS C0) tampoco es dueño de la cinematica del premio:
// esa es una timeline en data/cines.js que corre systems/cine.js. Aca queda LA PRUEBA —lo que se
// juega— y las ligaduras que solo se saben jugando. La dilatacion del tiempo la sigue aplicando
// game.js escalando el dt del mundo, ahora preguntandole al director cuanto (verbo `tempo`).
//
// EL RELOJ ES REAL. La prueba corre en tiempo de pared aunque el mundo este casi detenido: es la
// mano del jugador contra el cronometro, no contra el mundo. Por eso update() recibe DOS dt.
import { S, setState, plane, cfg } from '../core/state.js';
import { run } from '../core/run.js';
import { popup } from '../core/fx.js';
import { popups } from '../core/world.js';
import { W } from '../render/ctx.js';
import { P } from '../data/palette.js';
import { T, tx } from '../core/i18n.js';
import { MOVES } from '../data/moves.js';
import { SHIP_CLASS } from '../data/ships.js';
import { EXO_INTRO, PULSO, PULSO_CINE, PULSO_CINTA, PULSO_TEATRO, COMPASES, REMATE, PULSO_IMPACTO, PULSO_CLASE, CLASE_DEF, TOK_GLIFO } from '../data/pulso.js';
import { exoCombos, beatFor, barsFor, errFor, poolFor, armar, parSecsFor, sellosDe, puntosDe, sellosN } from '../core/pulso.js';
import * as cine from './cine.js';
import { beep, engineOff, duck } from './audio.js';

// El estado de la prueba. Se REEMPLAZA entero al entrar (no es un store compartido: nadie mas lo
// lee por referencia — el render lo pide con state()).
let Q = null;
// LO QUE SOBREVIVE A UNA RE-ENTRADA. enter() vuelve a correr cuando el escuadron releva DENTRO de
// la prueba (game.js re-entra tras la cinematica), y ahi los intentos gastados y el flak que ya se
// acerco NO se perdonan: si se reiniciaran, perder un avion seria la forma barata de limpiar la
// cuenta. Lo unico que borra esto es resetPulso() — o sea, empezar la mision de nuevo.
let carry = null;

/** ¿Puede jugarse? SIEMPRE: EL PULSO es 2D puro — no necesita three.js ni WebGL. Es la unica
 *  fase del juego sin deuda 3D, y por eso tambien sirve de fallback donde el 3D no esta. */
export const available = () => true;

/** Mismo gatillo que los otros climax: el 100% de la distancia de la mision. */
export function readyToEnter(dist, objectiveDist) {
  return objectiveDist > 0 && dist >= objectiveDist;
}

/** Foto de solo lectura para el render (convencion 4: el que dibuja no toca el estado). */
export const state = () => Q;
/** EL EXOCET SE CARGA SOLO CON FLECHAS / CRUCETA (25/11, el autor: "bloqueemos el stick, que sea con las flechas"):
 *  core/input.js lo pregunta para no mandar toques del stick ni de WASD. */
export const soloFlechas = () => !!(Q && Q.exocet && (Q.fase === 'prueba' || Q.fase === 'rojo'));
export const active = () => !!Q;

export function resetPulso() { Q = null; carry = null; cine.stop(); }

/** La CONFIGURACION de la prueba para esta corrida. La pone game.js al armar el run, porque este
 *  sistema no puede mirar la campaña ni la libreta del Pichon (convencion 2: nadie llama hacia
 *  arriba) — y porque quien dispara la entrada es systems/flight.js, que tampoco las conoce.
 *
 *  `t01` = avance de campaña normalizado 0..1. Es la UNICA perilla de dificultad que existe en el
 *  juego (no hay [H] en OPCIONES): de ella salen el margen, el largo de la secuencia y el perdon. */
export function setCfg(c) {
  carry = { t01: (c && c.t01) || 0, campaign: !!(c && c.campaign), owned: (c && c.owned) || [],
            off: (c && c.off) || null, ship: (c && c.ship) || '', tries: 0, flak: 0,
            // CUANTOS PROYECTILES SUELTA EL PREMIO: la mision lo dice (`pulsoBombas`); sin dato, los de
            // siempre. El Super Etendard del Sheffield lanzo UN Exocet, no una ristra (autor, 12/10).
            bombas: (c && c.bombas) || 0,
            // EL EXOCET (autor, 16/10): la prueba es CARGARLE LAS COORDENADAS al misil. Bien hecha, el misil
            // vuela recto y siempre pega; mal hecha no hay re-encare — sale igual, para otro lado, y la
            // mision se pierde (cinematica `pulso_fallo_exocet`).
            exocet: !!(c && c.exocet) };
}

/** ¿La prueba es la del EXOCET? Entra aparte porque la carga se resuelve despues de setCfg (setRunObjective). */
const EXOCET_PERDON = 3;   // las teclas que se pueden errar cargando las coordenadas del Exocet
/** `lanza` = { km, k }: desde donde se lanzo (game.js lanzaK). Se congela al entrar: cada lanzamiento trae el suyo. */
export function setExocet(v, lanza) { if (carry) { carry.exocet = !!v; carry.lanza = (v && lanza) || null; } }

/** EL BUQUE de esta corrida. Entra aparte de setCfg() y no dentro porque el orden de armado del
 *  run es reset() → setRunObjective(): cuando se configura la prueba, el objetivo todavia es el de
 *  la mision ANTERIOR. Lo unico que cambia es COMO se muere (la clase), no la prueba. */
export function setShip(name) {
  carry = carry || { t01: 0, campaign: false, owned: [], off: null, tries: 0, flak: 0 };
  carry.ship = name || '';
}

/** La clase del buque objetivo — de ella sale COMO se muere (PULSO_CLASE). Sale del mismo
 *  SHIP_CLASS que ya elige el layout de zonas del climax 2D: un buque nuevo no agrega nada. */
const claseDe = ship => PULSO_CLASE[SHIP_CLASS[ship]] || CLASE_DEF;

/** Arma un COMPAS a partir de su combo. Devuelve tokens sueltos + el rotulo diegetico (regla 2):
 *  el nombre sale de MOVES, asi que no puede desincronizarse del catalogo. */
function compas(seq) {
  if (seq === REMATE.seq) return { seq, toks: ['Z'], label: T('pulso_soltar'), remate: true };
  const c = COMPASES.find(x => x.seq === seq);
  const mv = c && MOVES[c.move];
  return {
    seq,
    toks: seq.split(''),
    // si el combo no existe en el catalogo se degrada al string crudo en vez de romper: el modo
    // tiene que poder correr aunque alguien renombre una pirueta (P2 del juego: nada bloquea)
    label: mv ? tx(mv.name) : seq.toUpperCase(),
    move: c ? c.move : null,
    dir: c ? c.dir : 1,
  };
}

/** Entra a EL PULSO. `desdePasillo` = venis volando y el mundo se congela debajo tuyo.
 *
 *  NO HAY TRANSICION QUE ROMPER: a diferencia de los climax 3D, aca no se cambia de escena ni de
 *  camara de mundo — el buque que se ve es EL MISMO que venia creciendo en el horizonte del
 *  pasillo (drawApproachBarge). Lo unico que pasa es que el tiempo se frena y baja la cabina. */
export function enter(desdePasillo, conf) {
  setState('pulso');
  engineOff();                            // el motor se apaga: lo que se escucha es el corazon
  const c = conf || carry || {};
  carry = { t01: c.t01 || 0, campaign: !!c.campaign, owned: c.owned || [], off: c.off || null,
            ship: c.ship || '', tries: (carry && carry.tries) || 0, flak: (carry && carry.flak) || 0,
            bombas: c.bombas || 0, exocet: !!c.exocet, lanza: c.lanza || null };   // (sin esta linea el `pulsoBombas` de la mision se perdia aca)
  Q = {
    t: 0,                                 // reloj REAL de la prueba
    fase: 'prueba',                       // 'prueba' | 'exito' | 'fallo'
    faseT: 0,
    t01: carry.t01,                       // avance de campaña 0..1: la perilla de dificultad real
    bombas: carry.bombas || PULSO_CINE.BOMBAS,   // lo que suelta el premio (lo dibuja render/pulso.js)
    bars: [],                             // la secuencia en curso (la del carril elegido)
    bi: 0,                                // compas en curso
    ti: 0,                                // token en curso DENTRO del compas
    errs: 0,                              // errores cometidos en esta secuencia
    // errores perdonados (escala por nivel). CON EL EXOCET, TRES (23/11, el autor: "se
    // permite fallar 3 teclas de una secuencia; si falla la secuencia se reinicia la mision"): la cuarta errada lo desvia
    perdon: carry.exocet ? EXOCET_PERDON : errFor(carry.t01),
    motivo: null,                         // por que se fallo (lo canta el render, no un popup)
    tries: carry.tries,                   // fallos gastados (plan §3: 3 y se pierde la mision)
    flak: carry.flak,                     // grados que se acerco el flak (cada fallo lo acerca)
    beatT: 0,                             // cuanto lleva abierto el compas actual
    beatMax: beatFor(carry.t01, carry.flak),
    tSel: 0,                              // instante en que se eligio blanco (el reloj del sello)
    premio: null,                         // { secs, par, sellos, pts } — lo arma exito()
    clase: claseDe(carry.ship),           // COMO se muere este buque
    ci: 0,                                // cursor ANIMADO de la cinta (indice global, con decimales)
    okIdx: -1, okT: 9,                    // que tecla se acaba de acertar y cuanto hace (para el destello)
    errIdx: -1, errT: 0,                  // que tecla se erro y cuanto lleva en rojo
    hb: 0, hbDub: -1, hbT: 0, hbPer: PULSO_TEATRO.HB[0],             // EL LATIDO (Q5): reloj, segundo golpe pendiente, fase 0..1
    shake: 0,
    desdePasillo: !!desdePasillo,
    lanza: carry.lanza,                   // { km, k } del lanzamiento: de ahi sale el largo de la combinacion
    exocet: carry.exocet,                 // el premio vuela RECTO y al ras (render/pulso.js)
    errado: false,                        // el Exocet salio con las coordenadas mal: va para otro lado
    // LA ENTRADA (7/12, data/pulso.js EXO_INTRO): con el Exocet, el velo, la pantalla que se llena y PREPARADOS, LISTOS,
    // YA antes de la primera tecla. `introT` sigue contando despues (el YA se ve mientras ya se aprieta)
    intro: carry.exocet ? EXO_INTRO.FADE + EXO_INTRO.LLENA + 2 * EXO_INTRO.CUENTA : 0, introT: 0,
  };
  armarSecuencia();
  // LA PRUEBA TAMBIEN ARRANCA CON LA PANTALLA LIMPIA (mismo motivo que el premio): los popups del
  // pasillo envejecen con el dt del mundo, que aca corre al 8%, asi que un "CONTROL LIBRE" del
  // ultimo tramo se quedaba trece segundos escrito encima de la eleccion de blanco.
  popups.length = 0;
  beep(880, 0.12, 'square', 0.05, 220);
}

/** Sortea LA secuencia de la prueba. Se llama al entrar (y en cada re-encare, cuando la economia
 *  vieja esta prendida): volver con la MISMA secuencia convertiria el fallo en memorizar en vez de
 *  volar (plan §3).
 *
 *  ERAN TRES SECUENCIAS, una por zona del buque, y elegir entre ellas era parte de la prueba. La
 *  zona se fue entera el 15/9 (PLAN_PULSO_CABINA_VIDEO §0): esos buques fueron dañados donde
 *  fueron dañados, y si lo destruis, ese es el tema. Queda UNA secuencia y una sola pregunta:
 *  ¿te salio la mano o no? */
function armarSecuencia() {
  if (Q.exocet) { armarExocet(); return; }
  const pool = poolFor(carry);
  Q.bars = armar(pool, barsFor(Q.t01, 0)).map(compas);
  Q.bi = 0; Q.ti = 0; Q.ci = 0;
}

// LA CONFIGURACION DEL EXOCET (23/11, el autor: "cada tecla que yo ponga aparezca arriba una pantallita medio digital
// verde que vaya poniendo CHECKS de 'DISTANCIA LISTA, POTENCIA LISTA'… 3 aciertos llena barra"). En vez de piruetas,
// un COMPAS POR ITEM: cada acierto llena una celda de la barra de ese item, y el remate lanza. Cuantas flechas y cuales, segun
// la distancia del lanzamiento (23/12, core/pulso.js exoCombos). ALTURA era POTENCIA: el Exocet es un cohete de combustible
// solido, no se regula; lo que si llevaba es un radioaltimetro.
// El avance de cada barra se DERIVA de bi/ti (exoItems) — guardarlo aparte seria otra copia esperando a desincronizarse.
export const EXO_ITEMS = ['distancia', 'rumbo', 'altura'];
function armarExocet() {
  const combos = exoCombos(Q.lanza ? Q.lanza.k : 0.5);
  Q.bars = EXO_ITEMS.map((k, i) => {
    const toks = combos[i];
    return { seq: toks.join(''), toks, label: T('exo_item_' + k), item: k, dir: 1, move: null };
  });
  Q.bars.push({ seq: REMATE.seq, toks: ['Z'], label: T('exo_lanzar'), remate: true });
  Q.bi = 0; Q.ti = 0; Q.ci = 0;
}
/** Los items de la pantallita verde, con su barra 0..1 (lo lee el render). */
export function exoItems() {
  if (!Q || !Q.exocet) return [];
  return Q.bars.filter(b => b.item).map((b, i) => ({
    key: b.item, label: b.label, n: b.toks.length,
    f: i < Q.bi ? 1 : i === Q.bi ? Q.ti / b.toks.length : 0,
  }));
}

/** LA SECUENCIA COMO CINTA: todos los tokens en fila, sin los compases de por medio.
 *
 *  La agrupacion en compases sigue siendo la verdad del modelo (de ahi salen los rotulos de las
 *  piruetas, regla 2), pero lo que el jugador ve desde el 14/9 es UNA fila de teclas corriendo.
 *  Se deriva, no se guarda: guardarla seria una segunda copia de la secuencia esperando a
 *  desincronizarse del primer `armarSecuencia()`. */
export function cinta() {
  if (!Q || !Q.bars.length) return [];
  const out = [];
  for (let b = 0; b < Q.bars.length; b++)
    for (let k = 0; k < Q.bars[b].toks.length; k++)
      out.push({ tok: Q.bars[b].toks[k], label: Q.bars[b].label, bar: b, primero: k === 0 });
  return out;
}

/** En que token de la cinta estamos parados (indice global). */
export function idxCinta() {
  if (!Q) return 0;
  let n = 0;
  for (let b = 0; b < Q.bi && b < Q.bars.length; b++) n += Q.bars[b].toks.length;
  return n + Q.ti;
}

// LA MISMA DIRECCION CON LA OTRA MANO. Los tokens distinguen stick izquierdo (minusculas: volar)
// de derecho (mayusculas: rolar y mirar), y esa distincion es la que le da sentido a las piruetas
// — `dLL` es "pica y rola", no "pica y dobla". Pero en LA PRUEBA el jugador no esta volando: esta
// tecleando lo que ve, y lo que ve es una FLECHA. Con la mira en su modo normal las flechas del
// teclado son el stick DERECHO (← → rolan, ↑ ↓ miran), asi que apretar ↑ mandaba 'U' cuando la
// prueba esperaba 'u' y contaba como error — con un error que ahora pierde la mision.
//
// La equivalencia es EN UN SOLO SENTIDO: si la prueba pide la direccion de volar, la del otro
// stick tambien vale. Al reves NO — si pide rolar (`L`/`R`, el tirabuzon), hay que rolar de
// verdad, o esos compases dejarian de existir.
const MISMA_MANO = { U: 'u', D: 'd', L: 'l', R: 'r' };
const coincide = (tok, esp) => tok === esp || MISMA_MANO[tok] === esp;

/** El compas que se esta tecleando ahora (o null si la secuencia ya se completo). */
const barNow = () => (Q && Q.fase === 'prueba' ? Q.bars[Q.bi] || null : null);

/** UN TOQUE del jugador. Lo llama game.js desde la accion que registra core/input.js — los tokens
 *  son los MISMOS del detector de combos (TAPTOK), que es lo que hace que la prueba se sienta
 *  volar y no teclear (regla 1 del plan).
 *
 *  Devuelve true si el toque se consumio (para que el orquestador sepa que hubo lectura). */
export function tap(tok) {
  if (!Q || Q.fase !== 'prueba' || Q.introT < Q.intro) return false;   // (en la entrada no cuenta: ver EXO_INTRO)
  const b = barNow();
  if (!b) return false;
  const esperado = b.toks[Q.ti];
  // LA CRUCETA DE ARRIBA (render/pulso.js drawCruceta) se hunde con cada toque: verde si fue la buena, roja si no
  Q.cruzTok = tok; Q.cruzT = 0; Q.cruzOk = coincide(tok, esperado);
  if (coincide(tok, esperado)) {
    // QUE TECLA SE ACERTO, para que el render le ponga el destello verde. Se anota ANTES de
    // avanzar: despues, `idxCinta()` ya apunta a la siguiente.
    Q.okIdx = idxCinta(); Q.okT = 0;
    Q.ti++;
    // EL MARGEN AHORA ES POR TECLA y no por compas: la barra naranja corre debajo de LA tecla del
    // centro, asi que tiene que volver a llenarse con cada acierto. Con el margen por compas la
    // barra se vaciaba a lo largo de tres teclas y no decia nada de la que estabas por apretar.
    Q.beatT = 0;
    // TIC de acierto: sube de tono con el avance dentro del compas — el oido va midiendo cuanto
    // falta sin tener que mirar
    beep(620 + Q.ti * 90, 0.04, 'square', 0.045);
    if (Q.ti >= b.toks.length) cerrarCompas();
    return true;
  }
  return errar();
}

/** UN ERROR. Corta el compas y hay que rehacerlo entero — no hay "casi". Pero no mata (§6.2): el
 *  PERDON de los primeros niveles absorbe uno por secuencia, y recien el segundo tumba la pasada.
 *  (El plan ataba el perdon a la dificultad; como no existe esa perilla, escala por nivel.) */
function errar() {
  Q.errs++;
  Q.shake = Math.min(5, Q.shake + 2);
  beep(150, 0.14, 'sawtooth', 0.06, -60);
  // LA TECLA ERRADA SE PONE ROJA, y queda ahi: es lo ultimo que se ve de la prueba. No se reinicia
  // el compas ni se sigue — el rojo ES el final, y el reloj de ROJO_T es nada mas el tiempo de
  // que se lea antes de que arranque lo que viene.
  Q.errIdx = idxCinta(); Q.errT = 0;
  // LA CINTA SE CLAVA donde se rompio. Sin esto el cursor animado seguia deslizandose hacia la
  // tecla siguiente mientras la errada se rompia, asi que la rota se dibujaba CORRIDA del centro
  // y la anterior quedaba un cuadro mas encendida: dos teclas grandes a la vez y ninguna en su
  // lugar. Se rompio ahi: ahi se queda.
  Q.ci = Q.errIdx;
  // EL EXOCET PERDONA TRES (25/11, el autor: "deberia poder fallar 3 veces en el pulso. Falle 1 y me dio como
  // perdido"): la tecla se rompe en rojo, la barra vuelve a llenarse y se sigue en LA MISMA tecla. La cuarta, se desvia.
  if (perdona()) return true;
  if (PULSO.UN_ERROR_PIERDE) { Q.fase = 'rojo'; return true; }
  // …y con la perilla en false vuelve la economia de Q2: se rehace el compas entero y el perdon
  // de los primeros niveles absorbe el primero.
  Q.ti = 0; Q.beatT = 0;
  if (Q.errs > Q.perdon) fallar('pulso_fallo_err');
  return true;
}

/** ¿Este error se perdona? Solo en el Exocet y mientras queden fallas (`Q.perdon`). Deja la tecla igual. */
function perdona() {
  if (!Q.exocet || Q.errs > Q.perdon) return false;
  Q.beatT = 0;
  return true;
}

function cerrarCompas() {
  const b = Q.bars[Q.bi];
  // (en el Exocet el item LISTO lo dice la pantallita verde de arriba: el popup caeria encima)
  if (!Q.exocet) popup(W / 2, 16, b.label, P.foam);   // en el cielo, con la autopista: nunca encima del buque
  beep(1040, 0.09, 'square', 0.05, 160);
  Q.bi++; Q.ti = 0; Q.beatT = 0;
  if (Q.bi >= Q.bars.length) exito();
}

/** LA PRUEBA SALIO. Se cobra (los puntos con el reloj de la prueba) y se devuelve el control: NO HAY CINEMATICA despues
 *  de la combinacion (4/12, el autor: "elimina completamente la parte de pulso que viene DESPUES de hacer la combinacion
 *  de teclas… debe funcionar como funciona hoy el exocet"). El pulso devuelve 'objective' en el acto y game.js sigue
 *  (el Exocet sale en el pasillo; lo demas cierra el objetivo). */
function exito() {
  const secs = Q.t - Q.tSel;
  // (el par del sello RAPIDO, a la medida del largo: con 9 flechas da lo de siempre)
  const par = parSecsFor(Q.bars.length * (Q.exocet ? (cinta().length - 1) / 9 : 1), Q.beatMax);
  const sellos = sellosDe({ errs: Q.errs, secs, par });
  Q.premio = { secs, par, sellos, n: sellosN(sellos), pts: puntosDe(PULSO_IMPACTO.pts, sellos) };
  Q.fase = 'pasillo';
}

// ---------------- EL TEATRO (Q5): el corazon y el silencio ----------------
// El plan §1 dice que el modo ES la tachypsychia: el tiempo estirado, el mundo mudo y las manos.
// Lo unico que puede contar eso sin escribirlo es el sonido — por eso el latido no es un adorno,
// es el reloj de la prueba hecho audible: acelera con el margen que se va y no se calma entre
// pasadas. Cuando la prueba sale, para: el premio devuelve el mundo (ver timeScale).

/** ¿Cuan apurado esta el corazon ahora? 0 = compas recien abierto · 1 = al limite. */
function urgencia() {
  if (Q.fase === 'fallo') return 1;                       // pasandote de largo: a mil
  const m = Q.beatMax > 0 ? Q.beatT / Q.beatMax : 0;
  return Math.min(1, m + Q.tries * PULSO_TEATRO.HB_TRY);
}

function latido(dt) {
  // EL MUNDO ENMUDECIDO: el motor ya esta apagado desde enter(); la musica se agacha CADA CUADRO
  // (el ducking decae solo, asi que mantenerlo es pedirlo de nuevo). En el premio se suelta: ahi
  // el mundo vuelve, y que la musica vuelva con el es la mitad del alivio.
  duck(0.55);

  const u = urgencia();
  Q.hbT = u;
  const per = PULSO_TEATRO.HB[0] + (PULSO_TEATRO.HB[1] - PULSO_TEATRO.HB[0]) * u;
  // el PERIODO se publica en el store: lo lee el render para que la TECLA lata con el corazon y
  // no con un seno suelto. Antes solo existia adentro de la sonda, o sea que el dibujo no podia
  // enterarse de a que ritmo esta latiendo el que juega.
  Q.hbPer = per;
  Q.hb += dt;
  if (Q.hb >= per) {
    Q.hb = 0; Q.hbDub = PULSO_TEATRO.DUB;
    beep(58, 0.1, 'sine', 0.05 + u * 0.03, -14);           // el "lub": el golpe grande
  }
  if (Q.hbDub >= 0) {
    Q.hbDub -= dt;
    if (Q.hbDub < 0) beep(46, 0.13, 'sine', 0.035 + u * 0.02, -10);   // el "dub", mas grave y corto
  }
}

/** El fallo (plan §3): NUNCA es muerte. Se paga con la vuelta, y recien el 3er intento pierde. */
function fallar(motivo) {
  if (Q.exocet) { exocetErrado(motivo); return; }
  Q.fase = 'fallo'; Q.faseT = 0; Q.tries++; Q.motivo = motivo;
  // la cuenta se guarda ACA y no en el re-encare: el 2º fallo no re-encara — sale a la cinematica
  // del relevo y vuelve por enter(), asi que si no se anotara aca, perder un avion borraria el flak
  if (carry) { carry.tries = Q.tries; carry.flak = Math.min(PULSO.FLAK_T.length - 1, Q.tries); }
  beep(120, 0.4, 'sawtooth', 0.07, -80);
}

/** EL EXOCET CON LAS COORDENADAS MAL CARGADAS: sale igual —ya no hay vuelta atras—, se ve irse rozando
 *  el agua para otro lado, y la mision se pierde al terminar la cinematica (`pulso_fallo_exocet`). */
function exocetErrado(motivo) {
  Q.fase = 'perdido'; Q.faseT = 0; Q.errado = true; Q.motivo = motivo || Q.motivo;
  // SIN CINEMATICA (23/11, el autor: "si me paso de largo o algo que directamente muestre pantalla de has perdido,
  // no mostremos ahora cinematica porque la que esta es horrible"): el proximo cuadro devuelve la derrota.
  // (la timeline `pulso_fallo_exocet` sigue en data/cines.js, sin llamar)
  Q.sinCine = true;
}

/** Un cuadro de la prueba.
 *  @param dtReal  segundos de PARED — el cronometro de la prueba corre con este
 *  @param dtMundo segundos ya dilatados (PULSO.SLOW) — para lo que se mueve detras del vidrio
 *  @returns 'objective' · { death } · null   (el orquestador decide; ver la disciplina arriba) */
export function update(dtReal, dtMundo) {
  if (!Q) return null;
  Q.t += dtReal;
  Q.shake = Math.max(0, Q.shake - dtReal * 6);
  run.shake = Math.max(run.shake, Q.shake);
  latido(dtReal);
  // LA ENTRADA: mientras dura, ni la cinta ni el margen corren. Un tic por palabra (PREPARADOS, LISTOS) y uno alto en el YA
  if (Q.intro > 0) {
    const a = Q.introT; Q.introT += dtReal;
    const I = EXO_INTRO, c0 = I.FADE + I.LLENA;
    for (let i = 0; i < 3; i++) { const k = c0 + i * I.CUENTA; if (a < k && Q.introT >= k) beep(i < 2 ? 660 : 990, i < 2 ? 0.08 : 0.14, 'square', 0.05, i < 2 ? 0 : 200); }
    if (a < Q.intro) return null;
  }

  // LA CINTA corre hacia la tecla que toca. Es un seguimiento exponencial y no un salto: lo que
  // hace que se lea como una cinta es justamente que la tecla siguiente VIAJE hasta el centro.
  // Vive en el sistema y no en el render porque es estado —tiene memoria entre cuadros— y el que
  // dibuja no guarda nada (convencion 4).
  if (Q.fase === 'prueba') Q.ci += (idxCinta() - Q.ci) * Math.min(1, dtReal * PULSO_CINTA.EASE);
  Q.okT += dtReal;
  Q.cruzT = (Q.cruzT ?? 9) + dtReal;
  if (Q.fase === 'prueba' && Q.errIdx != null) Q.errT += dtReal;   // la tecla perdonada sigue rompiendose en rojo

  if (Q.fase === 'prueba') {
    // EL MARGEN: cada TECLA tiene su ventana, y es la que corre en la barra naranja de abajo.
    // Agotarla es errar igual que apretar la equivocada — el pulso es tanto precision como
    // decision rapida.
    Q.beatT += dtReal;
    if (Q.beatT >= Q.beatMax) {
      // (en el Exocet agotar la barra es una falla mas, de las tres que se perdonan)
      if (Q.exocet) { Q.errs++; Q.errIdx = idxCinta(); Q.errT = 0; Q.motivo = 'pulso_fallo_t';
        Q.shake = Math.min(5, Q.shake + 2); beep(150, 0.16, 'sawtooth', 0.06, -60);
        if (perdona()) return null; Q.ci = Q.errIdx; Q.fase = 'rojo'; return null; }
      if (PULSO.UN_ERROR_PIERDE) { Q.errIdx = idxCinta(); Q.errT = 0; Q.ci = Q.errIdx; Q.fase = 'rojo';
        Q.motivo = 'pulso_fallo_t'; beep(150, 0.16, 'sawtooth', 0.06, -60); return null; }
      fallar('pulso_fallo_t');
    }
    return null;
  }

  // ROJO: la tecla errada se queda encendida lo que dura ROJO_T, y despues se acaba. Es el unico
  // lugar del modo donde el jugador ya no puede hacer nada y todavia no paso nada — existe para
  // que el error SE VEA antes de que arranque lo que venga.
  if (Q.fase === 'rojo') {
    Q.errT += dtReal;
    if (Q.errT >= PULSO_CINTA.ROJO_T) {
      if (Q.exocet) exocetErrado(Q.motivo);
      else { Q.fase = 'perdido'; Q.faseT = 0; cine.start('pulso_fallo'); }
    }
    return null;
  }
  // PERDIDO: la CINEMATICA DE LA PERDIDA (`pulso_fallo` en data/cines.js), hermana de la del
  // premio y por el mismo camino — la corre el director, no este modulo. Cuando termina, recien
  // ahi la mision se cae por el embudo de derrota de siempre.
  if (Q.fase === 'perdido') {
    if (Q.sinCine) return { death: 'death_exocet_errado' };
    const s = cine.update(dtReal);
    return s && s.done ? { death: Q.errado ? 'death_exocet_errado' : 'death_pulso' } : null;
  }

  if (Q.fase === 'pasillo') return 'objective';   // la combinacion salio: sin cinematica, se sigue volando
  Q.faseT += dtReal;
  // FALLO: el re-encare corto, con SU COSTO segun cual fallo es (plan §3, regla 4 del genero —
  // fallar duele, pero nunca es un reset seco):
  //   1º  te pasas de largo y volves, con el flak un grado mas cerca (el margen se achica)
  //   2º  ademas cuesta un avion del escuadron — el companero te cubre la vuelta
  //   3º  la mision se pierde por el mismo camino que cualquier derrota
  if (Q.faseT > PULSO.REENCARE_T) {
    if (Q.tries >= PULSO.TRIES) return { death: 'death_pulso' };
    if (Q.tries === 2) {
      // el orquestador decide: si hay escuadron, relevo (y re-entra por enter(), que conserva
      // intentos y flak); si volas solo, no hay avion que cobrar y se sigue como el 1er fallo
      return { spent: 'pulso', why: 'pulso_why', dieWhy: 'death_pulso' };
    }
    reencarar();
  }
  return null;
}

/** Vuelve a empezar tras un fallo: SECUENCIA NUEVA (sorteada de cero) y el flak un grado encima. */
export function reencarar() {
  if (!Q) return;
  Q.fase = 'prueba'; Q.faseT = 0;
  Q.errs = 0; Q.beatT = 0; Q.premio = null;
  cine.stop();                            // si se re-encara, la cinematica del premio no existio
  Q.flak = Math.min(PULSO.FLAK_T.length - 1, Q.tries);
  if (carry) carry.flak = Q.flak;
  Q.beatMax = beatFor(Q.t01, Q.flak);
  Q.perdon = Q.exocet ? EXOCET_PERDON : errFor(Q.t01);
  armarSecuencia();
  beep(700, 0.1, 'square', 0.05, 180);
}

// ---------------- LO QUE LA ORQUESTACION Y EL RENDER LEEN (Q3) ----------------
// Todo de solo lectura: el sistema sigue sin llamar hacia arriba. game.js pregunta y decide.

/** El premio ya congelado, para el recuento de la mision (game.js lo pasa a `stats`). */
export const premio = () => (Q && Q.premio) || null;

/** CUANTO CORRE EL MUNDO detras del vidrio. Durante la prueba, casi nada (PULSO.SLOW: el tiempo
 *  dilatado del plan §1). En el premio se DESHIELA hasta 1 — la bomba suelta el tiempo, que es la
 *  otra mitad de la tesis del modo: la lentitud era la concentracion, no una pausa. */
export function timeScale() {
  if (!Q) return 1;
  return PULSO.SLOW;
}

/** Cuanto se inclina EL MUNDO por la pirueta de la cinematica (radianes).
 *
 *  Sale de la misma cuenta que el pasillo (core/horizon.js) y respeta cfg.horizon: con el
 *  horizonte en FIJO devuelve 0 — quien apago el mundo giratorio porque se marea no se lo come
 *  igual en el climax. La pirueta se sigue leyendo por el resto (el tiron, el humo, la suelta). */



// ---------------- SONDA (QUITAR antes de publicar) ----------------
// Sin esto la prueba no se puede medir desde afuera: los margenes son de decimas y a ojo no se
// distingue "fallo por tiempo" de "fallo por tecla".
if (typeof window !== 'undefined') window.__qdbg = () => {
  // sin prueba activa igual se informa el AVANCE del pasillo: es lo que deja medir que la prueba
  // llega volando al final del nivel y no por un teletransporte (Q4)
  if (!Q) return JSON.stringify({ state: S.state, on: false, dist: Math.round(run.dist) });
  const b = barNow();
  return JSON.stringify({
    state: S.state, on: true, fase: Q.fase, dist: Math.round(run.dist), bombas: Q.bombas,
    t: +Q.t.toFixed(2), bar: Q.bi, bars: Q.bars.length,
    label: b ? b.label : null,
    esperado: b ? b.toks[Q.ti] : null,
    glifo: b ? TOK_GLIFO[b.toks[Q.ti]] || b.toks[Q.ti] : null,
    seq: Q.bars.map(b2 => b2.seq).join('-'),
    beat: null,
    premio: Q.premio ? { pts: Q.premio.pts, n: Q.premio.n,
      secs: +Q.premio.secs.toFixed(2), par: +Q.premio.par.toFixed(2), sellos: Q.premio.sellos } : null,
    mv: run.mv || null, tScale: +timeScale().toFixed(2),
    sec: cine.marca('sec') >= 0, clase: Q.clase.str,
    hb: +Q.hbT.toFixed(2), hbPer: +(PULSO_TEATRO.HB[0] + (PULSO_TEATRO.HB[1] - PULSO_TEATRO.HB[0]) * Q.hbT).toFixed(2),
    perdon: Q.perdon, flak: Q.flak, pts: Q.pts, t01: +Q.t01.toFixed(2),
    beatMax: +Q.beatMax.toFixed(2),
    ti: Q.ti, errs: Q.errs, tries: Q.tries,
    beatLeft: +(Q.beatMax - Q.beatT).toFixed(2),
    alt: +plane.y.toFixed(1),
  });
};
// __qtap: teclea por sonda (el fixture no puede depender del foco del teclado)
if (typeof window !== 'undefined') window.__qtap = tok => tap(tok);
// __qhold: cuelga el margen del compas. Es SOLO para las capturas: sacar una foto tarda mas que la
// ventana de la prueba, asi que sin esto toda captura sale mostrando el fallo por tiempo.
if (typeof window !== 'undefined') window.__qhold = () => { if (Q) Q.beatMax = 1e9; return 1; };
// __qlives: fuerza el escuadron, para poder ver el COSTO del 2º fallo (un avion) sin depender de
// cuantos aviones traiga la mision de la sonda.
if (typeof window !== 'undefined') window.__qlives = n => { run.squad = run.lives = n; return n; };
// __qgana(): GANA la prueba ya mismo. Es la unica forma de mirar el premio sin depender de que el
// que mira acierte una secuencia de decimas de segundo — la usa el menu CINEMATICAS y sirve igual
// desde la consola. Tomaba una zona hasta el 15/9; ya no hay zonas que pedir.
if (typeof window !== 'undefined') window.__qgana = () => {
  if (!Q || Q.fase !== 'prueba') return false;
  Q.bi = Q.bars.length; Q.ti = 0; Q.errs = 0;
  Q.tSel = Q.t;                            // se gana en cero: el premio sale con todos sus sellos
  exito();
  return true;
};
// __qfalla: rompe la prueba ya mismo (QUITAR). La usa el catalogo de CINEMATICAS para poder
// mirar la cinematica de la perdida sin tener que errar una tecla a mano contra el reloj.
if (typeof window !== 'undefined') window.__qfalla = () => {
  if (!Q) return 'null';
  Q.errIdx = idxCinta(); Q.errT = PULSO_CINTA.ROJO_T; Q.ci = Q.errIdx;
  Q.motivo = 'pulso_fallo_err';
  // DERECHO A LA CINEMATICA, sin pasar por el rojo: el catalogo de CINEMATICAS traza desde el
  // instante cero y se corta si el director todavia no arranco — y la rotura de la tecla dura casi
  // un segundo. La rotura se mira jugando, que es donde significa algo.
  // (con el Exocet, la de la perdida es la del misil desviado — la misma puerta del juego)
  if (Q.exocet) exocetErrado(Q.motivo);
  else { Q.fase = 'perdido'; Q.faseT = 0; cine.start('pulso_fallo'); }
  return window.__qdbg();
};
// __qcfg: re-entra con otra configuracion. Es la unica forma de ver la ESCALADA sin jugar la
// campaña entera: `__qcfg({t01:1})` da la prueba de la ultima mision en la primera.
if (typeof window !== 'undefined') window.__qcfg = o => {
  setCfg(Object.assign({}, carry, o)); enter(false); return window.__qdbg();
};
