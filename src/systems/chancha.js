// LA CHANCHA (SPEC_PODER_CHANCHA): el KC-130 Hercules reabastecedor, pedido por radio.
//
// Hermano CARO del MOMENTUM (systems/tempo.js) y con la misma disciplina: barra propia que se
// carga con puntos, una tecla, señales hacia arriba y cero imports de stores — el orquestador le
// pasa lo que necesita y aplica lo que devuelve. `tempo.js` no se toca: son dos poderes
// hermanos con medidores separados.
//
// LA TESIS: lo que compra no es poder, es NAFTA — o sea tiempo. Y se paga volando ALTO, LENTO y
// VISIBLE, que es lo contrario de todo lo que el juego premia. El radar te ve (a esa altura ya
// te ve el sistema de siempre), el multiplicador se cae solo (multOf mide altura) y conectado el
// mundo avanza a CH_SPD_F. Nada de eso es un sistema nuevo: emerge de los que ya estan.
//
// LA CITA SE VUELA. No hay cinematica ni autopiloto: el Hercules sostiene formacion adelante y
// arriba, deriva lento, y meterse en la caja detras de la canasta es pilotaje. Ella no abandona
// jamas — no muere, no aborta, no colisiona. El eslabon debil de la cita sos vos.

import { colgado, flotar } from '../core/vaiven.js';
import { CH_CHARGE, CH_MIN_T, CH_ETA, CH_ALT, CH_BOX, CH_RATE, CH_WINDOW, CH_SPD_F,
  CH_Z, CH_HOSE_X, CH_HOSE_Y, CH_HOSE_Z, CH_DERIVA, CH_DERIVA_V, CH_SALIDA, CH_ENGANCHE, CH_RATE_TRABADO, CH_BAJADA_T, CH_BAJADA_H, CH_APARECE_Y, CH_VEL } from '../data/tuning.js';

// FASES: 'idle' (no pasa nada) · 'eta' (pedida, viniendo) · 'cita' (esta arriba) · 'yendo' (se va).
// No hay estado de JUEGO nuevo: todo esto ocurre adentro de 'play' (RF-06).
let fase = 'idle';
let meter = 0;         // 0..1, la barra del poder (arranca vacia: se gana jugando)
let usada = false;     // una sola vez por CORRIDA — sobrevive al relevo, no al run nuevo
// …Y CON RUTA (PLAN_NAFTA_ALCANCE N4, rehecho 24/9) se la puede llamar VARIAS veces: cuantas, lo dice
// la mision por tramo (`chanchaVeces: { ida, vuelta }`). Aca se cuenta cuantas van en cada uno;
// `usada` sigue siendo la del poder clasico (misiones sin ruta: una sola vez).
const usos = { ida: 0, vuelta: 0 };
// LA RESERVA DE ELLA en esta cita (1 = llena). Baja a medida que te pasa nafta, y es lo que marca su
// reloj mientras estas enganchado: lo que ella todavia tiene para darte. Alcanza para un tanque
// entero tuyo por cita; seca, se va.
let reserva = 1;
let lastScore = -1;
let etaT = 0, winT = 0, salT = 0, pedidoT = 0;
let etaTot = 0;   // lo que tardaba en llegar cuando se la pidio (29/11: el HUD cuenta los segundos y el aro avanza contra esto)
let conn = false, connT = 0;
// TRABADO: el enganche completo. El avion queda clavado a la canasta (lo clava el orquestador, que es el
// dueño de `plane`) hasta que el jugador lo suelta con un toque de direccion o un golpe lo arranca.
let trabado = false;
let upa = false;   // ya aviso que te lleva a upa (una vez por cita)
// LA QUE ESPERA (27/9, el autor: "la Chancha SIEMPRE debe aparecer a la ida y esperarnos antes de
// entrar a la zona de radar"): una cita sin reloj. No se va sola por tiempo: se va cuando la
// despide el orquestador (al cruzar la linea del radar), cuando te lleno o cuando se seco.
let espera = false;
// `citaT` es el reloj DE LA CITA, y arranca en cero cuando ella llega. Con un reloj global la
// deriva valia sin(t*V) para el t que hubiera: la canasta aparecia corrida a un costado al azar y
// el jugador subia a buscar un blanco que ya se habia ido de donde nacio.
let x = 0, citaT = 0;
// LA CANASTA EN EL EJE (las islas, 19/11): ahi el avion no se corre de costado —A/D viran el rumbo y el carril
// gira con el—, asi que la canasta de la derecha se pone en x = 0 y sin deriva. Lo que se vuela es la ALTURA y
// quedarse en la caja. La pone el orquestador cada cuadro (`centrar`).
let centrada = false;
// LAS DOS MANGUERAS (23/11, el autor: "la chancha se debe poder usar o recargar de cualquiera de las dos mangueras"):
// `lado` es la que cuenta para la cita — +1 estribor, -1 babor. Mientras no estas enganchado es la MAS CERCANA a tu
// avion (te metes en la que te quede a mano); enganchado o trabado queda fija hasta que te soltas. Centrada (las
// islas, el tutorial) la eleccion no existe: el Hercules se corre para dejar la de estribor en el eje.
let lado = 1;
// EL COMPAÑERO CARGA A LA PAR (25/11, el autor: "mientras yo recargo, el otro super etendard tambien tiene que estar
// recargando a la par, apenas recargo; y apenas salgo el otro sale y se vuelve para atras"): con alguien mas en la fila
// (`e.compa`), apenas enganchas entra desde atras a LA OTRA manguera, y apenas te soltas se suelta y cae para atras.
// VUELA DE VERDAD (24/12, el autor: "se mueve re duro re poco, tiene que moverse exactamente igual a mi cuando esta recargando, bambolear, y
// sostenerse en el aire naturalmente"): antes iba por un riel (0..1). Ahora es un avion que PERSIGUE su lugar: entra desde atras, se para un
// momento detras de la canasta, corrige y la emboca; enganchado lo mueve LA MISMA cuenta que a vos (core/vaiven.js, con su propio reloj: nunca
// en espejo) mas las correcciones de su piloto; al soltarte se tira derecho para atras, y recien despues se abre. Se inclina por lo que acelera.
//   `r` / `v`  donde esta respecto de la canasta y a que velocidad (m, m/s) · `anc` la canasta donde va, que se queda quieta mientras se aleja
//   aunque ella ya se este yendo · `va` esta yendo o enganchado · `emb` ya emboca · `puesto` ya la toco
const COMPA = { DESDE: [7, -3, -12.5], ESPERA: [0.8, -0.5, -1.9], ATRAS: [0.5, -0.5, -4], SALE: [8, -3.5, -20], ATRAS_T: 0.55,   // (de costado: hacia su lado)
  W: [3.4, 3.2, 3.3], AMORT: 0.8, SALE_K: 0.62,         // con que fuerza va a su lugar, cuanto se pasa al llegar y que tranquilo se va
  ERR: [0.18, 0.12, 0.14], CADA: 0.9, SUELTO: 2.6,       // m que se corre y cada cuanto corrige; sin enganchar, mas
  LEAN_V: 0.07, LEAN_A: 0.035, NOSE_V: 0.07, NOSE_A: 0.02, LEAN: 0.5, NOSE: 0.35, POSE_T: 0.13,
  RELOJ: 0.94, DESF: 11.7, PX_M: 9.6 };                 // su reloj (otro ritmo y otra fase que el tuyo); px por metro a su distancia
let compa = null;
const azar = n => { const h = Math.sin(n * 127.1 + 311.7) * 43758.5453; return (h - Math.floor(h)) * 2 - 1; };
/** El error de su piloto en el eje `e`: un punto nuevo cada CADA s, al que va suave. Nunca se repite. */
function errorDe(t, e) { const u = t / COMPA.CADA + e * 0.37, i = Math.floor(u), f = u - i, a = azar(i + e * 57), b = azar(i + 1 + e * 57); return (a + (b - a) * f * f * (3 - 2 * f)) * COMPA.ERR[e]; }
const tope = (v, m) => Math.max(-m, Math.min(m, v));
function pasoCompa(dt, quiere) {
  if (quiere && !(compa && compa.lado !== -lado)) {   // (si todavia se va de la otra canasta, primero se va)
    const o = canasta(-lado);
    if (!compa) compa = { r: [-lado * COMPA.DESDE[0], COMPA.DESDE[1], COMPA.DESDE[2]], v: [0, 0, 0], a: [0, 0, 0], t: COMPA.DESF, sale: 0, bank: 0, pitch: 0 };
    if (!compa.va) { if (compa.anc) for (const [e, k] of ['x', 'y', 'z'].entries()) compa.r[e] += compa.anc[k] - o[k]; compa.va = true; compa.emb = compa.puesto = false; compa.cerca = compa.k = 0; compa.sale = 0; compa.lado = -lado; }
    compa.anc = o;
  } else if (compa) { compa.va = false; compa.sale += dt; }
  const c = compa; if (!c) return;
  const m = !c.va ? (c.sale < COMPA.ATRAS_T ? COMPA.ATRAS : COMPA.SALE) : c.emb ? null : COMPA.ESPERA, K = COMPA;
  for (let q = Math.max(1, Math.ceil(dt / 0.012)), h = dt / q; q > 0; q--) {
    c.t += h;
    for (let e = 0; e < 3; e++) {
      const w = K.W[e] * (c.va ? 1 : K.SALE_K), meta = (m ? m[e] * (e ? 1 : c.lado) : 0) + errorDe(c.t, e) * (c.puesto && c.va ? 1 : K.SUELTO);
      c.a[e] = w * w * (meta - c.r[e]) - 2 * K.AMORT * w * c.v[e];
      c.v[e] += c.a[e] * h; c.r[e] += c.v[e] * h;
    }
    const s = 1 - Math.exp(-h / K.POSE_T);
    c.bank += (tope(c.v[0] * K.LEAN_V + c.a[0] * K.LEAN_A, K.LEAN) - c.bank) * s;
    c.pitch += (tope(c.v[1] * K.NOSE_V + c.a[1] * K.NOSE_A, K.NOSE) - c.pitch) * s;
    c.cerca += ((c.puesto && c.va ? 1 : 0) - c.cerca) * (1 - Math.exp(-h * 3));
  }
  const d = (x, y, z) => Math.hypot(c.r[0] - x, c.r[1] - y, c.r[2] - z);
  if (c.va && !c.emb && d(m[0] * c.lado, m[1], m[2]) < 0.75) c.emb = true;
  if (c.emb && !c.puesto && d(0, 0, 0) < 0.6) c.puesto = true;
  // la canasta se le arrima a la lanza de a poco, sin saltos (de 0,7 a 1 en la cuenta de render/manguera_nueva.js)
  const kM = !c.emb ? 0 : c.puesto ? 1 : 0.7 + 0.3 * Math.max(0, 1 - d(0, 0, 0) / 1.9);
  c.k = kM < 0.7 ? 0 : Math.min(kM, Math.max(0.7, c.k) + 0.6 * dt);
  if (!c.va && c.anc.z + c.r[2] < 1.5) compa = null;      // ya quedo detras de la camara
}
/** El compañero para el dibujo, o null: donde esta (mundo), su pose con la convencion del jugador, `rol` el balanceo (radianes de pantalla), `gas`
 *  lo que empuja, `va` si va a la canasta o esta en ella, y `k` lo que la manguera necesita (de 0,7 a 1: se arrima; 1, puesta). */
export function compaCarga() {
  const c = compa; if (!c) return null;
  const t = c.t * COMPA.RELOJ, g = colgado(t), f = flotar(t), q = c.cerca;
  return { lado: c.lado, va: c.va, k: c.va ? c.k : 0,
    x: c.anc.x + c.r[0] + g.x * q + f.x / COMPA.PX_M, y: c.anc.y + c.r[1] + g.y * q + f.y / COMPA.PX_M, z: c.anc.z + c.r[2],
    bank: tope(c.bank + g.bank * q, 1), pitch: c.pitch + g.pitch * q, rol: f.rol, gas: 1 + tope(c.a[2] * 0.05, 0.3) };
}
export function centrar(on) { centrada = !!on; }
// LA ALTURA EN LAS ISLAS (20/11, el autor: "la Chancha no aparecio; debe aparecer sobrevolando mi avion desde
// arriba y bajar a una altura coherente"): CH_ALT es la del pasillo (48 m), y sobre el mapa real volas a cientos
// de metros — ella quedaba muy abajo, fuera de cuadro. Ahi `base` la corre: al llegar se pone con la canasta
// unos metros ARRIBA de tu avion (y a CANASTA_PISO del suelo como minimo), y despues mantiene su altura sobre el MAR
// aunque el suelo cambie debajo (`corrimiento`, que llama islas.js con lo que subio o bajo el suelo).
let base = 0;
const CANASTA_SOBRE = 9;    // m de la canasta por encima del avion al llegar (la caja es de 6: hay que trepar un poco a buscarla)
const CANASTA_PISO = 15;    // la canasta nunca a menos de esto sobre el suelo
export function corrimiento(dy) { if (centrada && fase !== 'idle') base = Math.max(base + dy, CANASTA_PISO - (CH_ALT - CH_HOSE_Y)); }
// (28/11, el autor: "llamé a la Chancha a 900 metros, arriba de las nubes, y apareció demasiado arriba y no llegó nunca a
// cargar"): en el pasillo la cita era SIEMPRE a CH_ALT, volaras donde volaras. Pedida bien arriba de esa altura (ALTA_SOBRE),
// viene a la tuya, como en las islas: la canasta CANASTA_SOBRE arriba del avion
const ALTA_SOBRE = 20;
function ponerBase(planeY) {
  const alta = !centrada && !rasa && planeY > CH_ALT + ALTA_SOBRE;
  base = centrada || rasa || alta ? Math.max(rasa ? RASA_PISO : CANASTA_PISO, planeY + (rasa ? RASA_SOBRE : CANASTA_SOBRE)) - (CH_ALT - CH_HOSE_Y) : 0;
}
// LA CHANCHA AL RAS (23/11, el autor: "si estoy en radar debe venir desde el costado en rasante… bajo el radar tambien"):
// pedida adentro de la zona del radar o volando por debajo de su techo, no baja de arriba a 48 m —que es lo que el
// radar ve— sino que ENTRA DE COSTADO, a la altura del avion (la canasta CANASTA_SOBRE arriba), y se va de costado
let rasa = false, rasaLado = 1;
const RASA_PISO = 4;          // la canasta nunca a menos de esto sobre el agua
const RASA_SOBRE = 2;         // la canasta apenas arriba del avion (con 9 el Hercules quedaba fuera de cuadro, arriba)
const RASA_ENTRA_T = 2.6;     // s que tarda en entrar de costado, frenando
const RASA_ENTRA_X = 70;      // m de costado desde donde entra (fuera de cuadro)
let rumT = 0, bombaT = 0;   // cadencias de audio (motores / bomba de transferencia)

/** ¿Donde esta la CANASTA ahora? Es el punto que hay que ir a buscar, y lo comparten la
 *  conexion y el dibujo — si fueran dos cuentas, la caja estaria donde no se ve la canasta. */
function canasta(l = lado) {
  return { x: x + l * CH_HOSE_X, y: alturaHoy() - CH_HOSE_Y, z: CH_Z - atrasZ - CH_HOSE_Z };   // (atrasZ: se quedo atras, CH_VEL)
}

/** La altura del Hercules AHORA. LLEGA DE ARRIBA (baja a su altura en los primeros CH_BAJADA_T
 *  segundos de la cita, frenando) y en la salida se va por arriba. */
function alturaHoy() {
  if (rasa) return base + CH_ALT;   // al ras: ni baja de arriba ni se va trepando
  if (fase === 'cita' && citaT < CH_BAJADA_T) { const u = 1 - citaT / CH_BAJADA_T; return base + CH_ALT + CH_BAJADA_H * u * u; }
  return base + CH_ALT + (fase === 'yendo' ? (CH_SALIDA - salT) * 14 : 0);
}

/** ¿HAY ZONA DE RADAR ENEMIGO ACA, AHORA? (20/12, el autor: "la chancha no se puede llamar a aveces en juegos donde no hay radar como
 *  los de vientos del atlantico porqe estoy demasiado alto… solo debe estar esa limitacion si ESTOY EN ZONA DE RADAR"). `alcance` solo no
 *  alcanza: sin ruta da siempre que si, aunque el modo vuele sin radar. Es LA pregunta de todo lo de la Chancha (game.js chanchaZona).
 *  `e` = { alcance, modo (cfg.radar), sinArriba (fases.sinRadarArriba), islasSinRadar }. */
export const zonaRadar = e => !!e.alcance && e.modo !== 'off' && !e.sinArriba && !e.islasSinRadar;
/** (17/12) En la zona, o debajo del techo del radar, viene AL RAS; en la zona y alto, NO VIENE (en LAS ISLAS si). */
export const vieneAlRas = e => zonaRadar(e) || e.y < e.techo;
export const vedadaAlto = e => !e.islas && zonaRadar(e) && e.y >= e.techo;

/**
 * EL PEDIDO (tecla 5). Devuelve por que NO se pudo, o 'ok'. Los gates se preguntan en orden de
 * lo mas estructural a lo mas circunstancial, asi la respuesta que llega es siempre la mas
 * informativa: "aca no" antes que "todavia no", y "todavia no" antes que "falta barra".
 *
 * `g` = { fuelOn, enPasillo, viva, t } — el orquestador resuelve el mundo, este modulo decide.
 * Con ruta ademas `mitad`, `max` (cuantas veces en ese tramo), `eta` (cuanto tarda en llegar) y
 * `sinBarra` (la de la ida, que estaba planificada: no cuesta barra).
 * NUNCA consume la barra si algun gate falla (RF-01).
 */
let atrasZ = 0, rapido = false;   // (16/12, CH_VEL) cuanto se quedo atras, y si ya se aviso este exceso
export function pedir(g) {
  if (!g.fuelOn) return 'nofuel';        // sin combustible el poder no existe: tecla muda
  if (!g.enPasillo) return 'nozone';     // ARENA / PASADA / MINUTOS: ahi la nafta ES el reloj
  if (!g.viva) return 'broken';          // la mision es posterior a la rotura del guion
  // `auto` es la cita de la IDA que viene sola (game.js): no la gatilla una tecla, asi que no cuenta
  // usos ni pide barra — y si se fue sin llenarte (un relevo la despidio), vuelve.
  // SIEMPRE (29/11, el autor: "tiene que venir SIEMPRE cuando la pedis, no importa donde estes ni en que momento"; CH_SIEMPRE
  // en data/tuning.js): `g.siempre` saltea los gates de "ya la usaste", "todavia no", "fuera de la zona" y la barra. La que
  // se esta yendo da la vuelta y vuelve; la que ya viene o ya esta, sigue siendo esa
  const siempre = !!g.siempre;
  if (!siempre && !g.auto && (g.mitad ? usos[g.mitad] >= (g.max || 1) : usada)) return 'used';
  // la espera la puede correr la mision (`g.minT`); sin decir nada, CH_MIN_T de siempre
  if (!siempre && g.t < (g.minT === undefined ? CH_MIN_T : g.minT)) return 'early';
  // FUERA DE LA ZONA DE ESPERA. Solo aplica si la mision declara zonas: sin ellas el poder es el
  // de siempre y este renglon no existe.
  if (!siempre && g.conZona && !g.enZona) return 'nozona';
  if (siempre && fase === 'yendo') { fase = 'idle'; rasa = false; }
  // (16/12, CH_VEL) DEMASIADO RAPIDO: no viene — ni con `siempre` (el orquestador pasa `g.kmh`)
  if (fase === 'idle' && !g.auto && g.kmh > CH_VEL.MAX_KMH) return 'rapido';   // (la que viene sola viene igual: si vas rapido, queda atras)
  if (fase !== 'idle') return 'used';    // ya viene (o ya esta): no se pide encima
  // LA DE LA IDA NO SE GANA (`sinBarra`, decision del autor 24/9: "lo mas real"): la cita de ida con
  // el Hercules estaba en el plan de vuelo antes de despegar. La de la vuelta si — ahi la Chancha
  // rompe el protocolo para ir a buscarte, y eso se paga con la barra.
  if (!siempre && !g.auto && !g.sinBarra && meter < 1) return 'empty';
  if (!g.auto) { if (g.mitad) usos[g.mitad]++; else usada = true; }
  if (!g.auto && !g.sinBarra) meter = 0;   // (con `siempre` y la barra a medias, se la lleva igual: la proxima arranca de cero)
  fase = 'eta'; etaT = etaTot = g.eta || CH_ETA; pedidoT = 0; espera = !!g.espera;
  rasa = !!g.rasante && !g.espera; rasaLado = Math.random() < 0.5 ? -1 : 1;
  return 'ok';
}

/**
 * Una vez por cuadro, con el dt del MUNDO (no el crudo): el ETA corre en tiempo de mundo, asi
 * que pedirla en camara lenta la hace tardar lo mismo en tiempo de juego — los dos poderes se
 * componen sin pelearse (§8.6).
 *
 * `e` = { inPlay, score, planeX, planeY, fuel, golpe }. Devuelve SIEMPRE un objeto:
 *   { sig, carga, rum, bomba } — `sig` es el evento para radio/beep, `carga` el % de tanque de
 *   este cuadro (el orquestador lo suma: este modulo no escribe stores).
 */
export function tick(dt, e) {
  const out = { sig: null, carga: 0, rum: false, bomba: false };
  if (!e.inPlay) {
    // Salir del pasillo —muerte, relevo, climax, devcam— la DESPIDE. El poder queda gastado: se
    // pidio, vino, y el que no estaba fue el avion. La barra vuelve a cargar desde el score del
    // momento en que se vuelve, como en tempo.js.
    if (fase !== 'idle') { fase = 'idle'; conn = false; trabado = false; espera = false; rasa = false; }
    compa = null;
    lastScore = -1;
    return out;
  }
  if (lastScore < 0) lastScore = e.score;
  // el compañero: entra mientras estes enganchado a ella, sale apenas no
  pasoCompa(dt, !!e.compa && fase === 'cita' && conn && !centrada);
  // la barra se carga con puntos mientras ella NO esta en el aire: lo que se gana durante la cita
  // no adelanta la proxima (con ruta se la puede volver a llamar, y se cobraria sola)
  if (!usada && fase === 'idle' && meter < 1 && e.score > lastScore) {
    meter = Math.min(1, meter + (e.score - lastScore) / CH_CHARGE);
    if (meter >= 1) out.sig = 'ready';
  }
  lastScore = e.score;

  // LA QUE ESPERA NO VIENE POR RELOJ SINO CUANDO SUBIS (CH_APARECE_Y): su piloto ya aviso al
  // pedirse (game.js), y ella se queda fuera de cuadro hasta que el avion trepa. Sin ritual de
  // radio: no la pediste vos.
  if (fase === 'eta' && espera) {
    if (e.planeY >= CH_APARECE_Y) { ponerBase(e.planeY); fase = 'cita'; winT = Infinity; citaT = 0; x = 0; conn = false; reserva = 1; upa = false; out.sig = 'baja'; }
    return out;
  }
  if (fase === 'eta') {
    // EL RITUAL DE RADIO corre por `dt` y no por setTimeout (§8.6): asi pedirla en camara lenta
    // no descoloca las respuestas, y una pausa no deja a Condor contestando solo.
    const antes = pedidoT;
    pedidoT += dt;
    if (antes < 0.9 && pedidoT >= 0.9) out.sig = 'ack';
    else if (antes < 2.1 && pedidoT >= 2.1) out.sig = 'come';
    etaT -= dt;
    if (etaT <= 0) { ponerBase(e.planeY); fase = 'cita'; winT = espera ? Infinity : CH_WINDOW; citaT = 0; x = 0; conn = false; reserva = 1; upa = false; out.sig = 'llega'; }
    return out;
  }
  if (fase === 'yendo') {
    salT -= dt;
    if (rasa) x += rasaLado * 30 * dt * (1 + (CH_SALIDA - salT));   // al ras se va de costado, no trepando
    if (salT <= 0) { fase = 'idle'; rasa = false; }
    return out;
  }
  if (fase !== 'cita') return out;

  // LA CITA. Deriva lenta: sin esto la formacion se sostiene sola y no hay nada que volar.
  // Empieza CENTRADA (citaT = 0 al llegar) y se va abriendo: se sube a un blanco que esta donde
  // uno lo vio aparecer, y recien despues hay que acompañarlo.
  citaT += dt;
  x = centrada ? -CH_HOSE_X : Math.sin(citaT * CH_DERIVA_V) * CH_DERIVA;
  // AL RAS entra de costado y frena (no hay bajada de arriba): mientras entra no se engancha nada
  if (rasa && citaT < RASA_ENTRA_T) { const u = 1 - citaT / RASA_ENTRA_T; x += rasaLado * RASA_ENTRA_X * u * u; }
  winT -= dt;
  // LA MANGUERA QUE TE QUEDA A MANO: la mas cercana, salvo que ya estes en una (conn / trabado)
  lado = centrada ? 1 : (conn || trabado) ? lado : (e.planeX >= x ? 1 : -1);

  // LA CAJA. Es una caja en (x, y) porque la profundidad la fija ella: sostiene formacion, o sea
  // que estar "detras de la canasta" no es algo que el jugador pueda equivocar — lo que tiene
  // que resolver es la puntada, que son dos ejes y no tres.
  // (16/12, CH_VEL) DEMASIADO RAPIDO: enganchado te soltas; ella no te sigue y se queda atras hasta que bajes a VUELVE_KMH
  if (e.kmh > CH_VEL.MAX_KMH && !rapido) { rapido = true; trabado = false; conn = false; connT = 0; out.sig = 'rapido'; }
  if (rapido && e.kmh > CH_VEL.VUELVE_KMH) {   // (hasta bajar a VUELVE_KMH no vuelve: se queda atras y no engancha)
    atrasZ = Math.min(CH_VEL.ATRAS_M, atrasZ + CH_VEL.ATRAS_V * dt);
    if (winT <= 0) { out.sig = 'adios'; irse(); }
    return out;
  }
  rapido = false;
  atrasZ = Math.max(0, atrasZ - CH_VEL.ATRAS_V * dt);
  if (atrasZ > 1) { if (winT <= 0) { out.sig = 'adios'; irse(); } return out; }
  const c = canasta();
  const golpe = !!e.golpe;
  // TRABADO, el avion esta en la canasta por definicion: no se mira la caja. Lo que lo suelta es el
  // jugador (`e.suelta`, un toque de direccion) o un golpe.
  if (trabado && (e.suelta || golpe || e.pirueta)) {
    trabado = false; conn = false; connT = 0;
    out.sig = golpe ? 'golpe' : 'suelta';
  }
  const dentro = !e.pirueta && (trabado || (Math.abs(e.planeX - c.x) < CH_BOX && Math.abs(e.planeY - c.y) < CH_BOX));   // (25/12, el autor: una pirueta te saca directamente del cuadrado)
  if (dentro && !golpe && out.sig !== 'suelta') {
    if (!conn) { conn = true; connT = 0; out.sig = 'conecta'; }
    connT += dt;
    // EL ENGANCHE (pedido del autor 24/9): meterse en la caja no alcanza — hay que SOSTENERSE ahi
    // CH_ENGANCHE segundos antes de que empiece a pasar nafta. Es lo que el HUD pinta en naranja
    // (enganchando) y despues en verde (cargando). Salirse antes vuelve a cero.
    if (connT < CH_ENGANCHE) return out;
    // LA BARRITA LLENA TRABA (12/10): de aca en adelante el avion va colgado de la canasta
    if (!trabado) { trabado = true; out.sig = 'traba'; }
    out.carga = Math.min(CH_RATE_TRABADO * (e.rateK || 1) * dt, 100 - e.fuel, reserva * 100);
    reserva = Math.max(0, reserva - out.carga / 100);
    bombaT -= dt;
    if (bombaT <= 0) { bombaT = 0.34; out.bomba = true; }        // la bomba de transferencia
    // "LA TRAJO A UPA" (PLAN_VUELTA_REAL V5): con un tanque perforado (`e.fuga`) llenarlo no termina
    // la cita — la nafta se escapa mientras entra, y ella te sigue pasando hasta que se le acabe la
    // reserva o la ventana. Soltarse antes es volver a perder.
    if (e.fuel + out.carga >= 99.99) {
      if (!e.fuga) { out.sig = 'lleno'; irse(); return out; }
      if (!upa) { upa = true; out.sig = 'upa'; }
    }
    if (reserva <= 0) { out.sig = 'lleno'; irse(); return out; }   // ella se seco: se va igual
  } else if (conn) {
    conn = false;
    out.sig = golpe ? 'golpe' : 'corta';
  }
  rumT -= dt;
  if (rumT <= 0) { rumT = 0.62; out.rum = true; }                // los motores del Hercules
  if (winT <= 0) { out.sig = 'adios'; irse(); }
  return out;
}

/** Se va por arriba. Lo no cargado se perdio: no hay segunda cita (§8.5). */
function irse() { atrasZ = 0; rapido = false; fase = 'yendo'; salT = CH_SALIDA; conn = false; trabado = false; espera = false; }

/** LA DESPEDIDA de la que espera: el orquestador la llama al cruzar la linea del radar (adentro no
 *  entra). Devuelve true si estaba (viniendo o en la cita) y se fue. */
export function despedir() {
  if (fase !== 'eta' && fase !== 'cita') return false;
  if (rasa) return false;   // la que vino AL RAS se pidio adentro del radar: no se va por cruzarlo
  irse();
  return true;
}

/** Factor del AVANCE DEL MUNDO. Conectado se vuela en formacion: menos distancia y menos puntos,
 *  que es la otra mitad del precio. No toca `run.spd` a proposito — la velocidad del avion es
 *  fisica, y meterle mano ahi seria cambiar como vuela en vez de cuanto avanza. */
export const avance = () => (conn ? CH_SPD_F : 1);

export const activa = () => fase === 'cita' || fase === 'yendo';
export const conectado = () => conn;
/** ¿El avion va trabado a la canasta? (el orquestador lo clava ahi y la entrada de vuelo no manda) */
export const estaTrabado = () => trabado;
export const meterVal = () => meter;
export const gastada = () => usada;
/** Cuantas veces se la llamo en el tramo `m` (con ruta). */
export const usosDe = m => usos[m];

/** LO QUE VE EL RENDER (convencion 4: el dibujo lee, no manda). */
/** Llena la barra (el TUTORIAL, para enseñarla sin hacer esperar: data/tutorial.js `llena`). */
export function llenarBarra() { meter = 1; }
/** ¿Se pidio y esta en camino o cargando? (cualquier fase que no sea 'idle') */
export const enCurso = () => fase !== 'idle';
/** ¿FRENA EL MUNDO? (29/11, CH_SIEMPRE.FRENA): mientras viene y mientras dura la cita no aparece nadie nuevo — la que se va
 *  ya no, y la que ESPERA (la de la ida con ruta, sin reloj) tampoco: esa podria frenar el tramo entero. */
export const frenaMundo = () => !espera && (fase === 'eta' || fase === 'cita');
export function snapshot() {
  if (fase === 'idle') return null;
  const c = canasta();
  return {
    fase, x, y: alturaHoy(), z: CH_Z - atrasZ, atras: atrasZ,
    bx: c.x, by: c.y, bz: c.z,
    // la OTRA manguera (la que no es la de la cita ahora) y de que lado esta la de la cita
    ox: canasta(-lado).x, lado,
    conn, eta: etaT, etaTot, win: winT, t: citaT, espera, rasa,
    // enganchado y ya pasando nafta (verde) o todavia sosteniendose (naranja), y lo que le queda a ella
    cargando: conn && connT >= CH_ENGANCHE, enganche: conn ? Math.min(1, connT / CH_ENGANCHE) : 0, reserva, trabado,
  };
}

/** Carga la barra a mano. Es LA MITAD de la sonda `__chaset` (la otra mitad —adelantar el reloj
 *  de la mision— vive en game.js, que es quien tiene el run): sin esto, probar los gates
 *  costaria jugar CH_MIN_T segundos de verdad en cada corrida del fixture. QUITAR. */
export function cargar(p) { meter = Math.min(1, meter + (p === undefined ? CH_CHARGE : +p) / CH_CHARGE); return meter; }

/** Arranque de PARTIDA (no de vida): barra vacia y el poder sin usar. Lo llama el reset del run,
 *  igual que resetTempo — por eso el "una vez por corrida" sobrevive al relevo. */
export function resetChancha() {
  atrasZ = 0; rapido = false;
  fase = 'idle'; meter = 0; usada = false; usos.ida = 0; usos.vuelta = 0; reserva = 1; lastScore = -1; espera = false;
  etaT = 0; winT = 0; salT = 0; pedidoT = 0; conn = false; connT = 0; trabado = false; x = 0; citaT = 0; lado = 1;
  compa = null;
  rumT = 0; bombaT = 0; base = 0; rasa = false;
}

// ---------- SONDAS (QUITAR al cerrar el plan) ----------
if (typeof window !== 'undefined') {
  window.__chadbg = () => JSON.stringify({
    fase, meter: +meter.toFixed(3), usada, usos: { ...usos }, conn, trabado, reserva: +reserva.toFixed(3),
    eta: +etaT.toFixed(1), win: +winT.toFixed(1), connT: +connT.toFixed(1),
    x: +x.toFixed(1), bx: +canasta().x.toFixed(1), by: +canasta().y.toFixed(1), caja: CH_BOX, rasa, compa: compa ? +compa.k.toFixed(2) : 0,
  });
}
