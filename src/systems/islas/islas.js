// LAS ISLAS REALES — LA FASE (prototipo I0, docs/proyecto/ANALISIS_ISLAS_REALES.md).
//
// QUE ES I0: el PASILLO de siempre —su gas contra la gravedad, el roce, las piruetas, el HUD, la cabina, el
// radar, el relevo, la musica— volado sobre las Malvinas reales a escala 1:1, con el mundo de Dusk Patrol
// (mundo.js + terreno3d.js), sus tres vistas (camara.js) y el A-4B de Blender como malla (avion3d.js).
// Lo que este archivo agrega al pasillo esta explicado abajo, en `pasoPasillo`.
//
// SE ENTRA POR PRUEBAS (data/pruebas.js → sonda __malvinas → POR LA PATRIA) y por la ETAPA 4 DEL TUTORIAL
// (`activar(true, true)`). Nada mas del menu normal ni de la campaña pasa por aca: `enPasillo()` exige una de las dos.
//
// EL LUGAR MAS CERCANO aparece en pantalla al acercarse (orientacion sin flechas). Los nombres son los que
// usa Dusk Patrol para 1982 y estan A VERIFICAR (ver LUGARES).
import { popups } from '../../core/world.js';
import { popup, explodeAt, columnaBomba, proj, projEn } from '../../core/fx.js';
import { cartel, cartelSostenido, carteles } from '../../core/cartel.js';
import { T, getLang, tx, buqueTx } from '../../core/i18n.js';
import { sfxOne, balaAlAgua } from '../audio.js';
import * as objetivo from './objetivo.js';
import * as teatro from './teatro.js';
import { piso } from './pista.js';
import { CABECERA, DESPEGA_ALTO, SE_FUE } from '../../data/islas_base.js';
import { medir } from './mira.js';
import { lanzamiento } from './proyectiles3d.js';
import * as chancha from '../chancha.js';
import * as harriers from './harriers.js';
import * as clima from './clima.js';
import * as busqueda from './busqueda.js';
import { CLIMAS } from '../../data/islas_clima.js';
import { GRADIENTE, HIELO } from '../../data/frio.js';
import * as frio from '../frio.js';
import { MISIL_SUBE, misilLat, RADAR_BAJO, BOMBA, SOBREVUELO, PUNTOS, FUEGO_AMIGO, PISTA, ATERRIZA_RUMBO, ATERRIZA_ALTO, ATERRIZA_VY } from '../../data/islas_teatro.js';
import * as mapa from './mapa.js';
import { P } from '../../data/palette.js';
// la mitad de la grilla del juego (480 de ancho): systems no importa render (tools/lint_layers.js)
const MEDIO = 240;
import { forward } from '../../core/aero.js';
import * as mundo from './mundo.js';
import { llegada, LLEGADA } from '../../core/viaje.js';
import * as camara from './camara.js';
import { run } from '../../core/run.js';
import { S, plane, cam, cfg } from '../../core/state.js';
import { cabina, CABINA, enCabina } from '../../core/cabina.js';
import { bullets, missiles, pmissiles, streaks } from '../../core/world.js';
import * as carrilLento from '../../core/carril_lento.js';
import { geoExterna } from '../../core/geografia.js';
import { inp } from '../../core/input.js';
import { radarP } from '../../core/radarPropio.js';
import { KMH_U } from '../../data/tuning.js';
import { DEFENSAS } from '../../data/defensas.js';
import { AIR_START_Y } from '../../data/runways.js';

const BORDE = 12000 * mundo.ESCALA;   // a esta distancia del borde del mapa empieza la vuelta automatica (al mapa achicado, 2/12)
// ARRANQUE: sobre el estrecho de San Carlos, rumbo sudoeste (el de Dusk Patrol), bajo.
const INICIO = { lon: -59.22, lat: -51.58, alt: 90, rumbo: 222 };

// LOS LUGARES (lon/lat aproximados ~1 km; nombres del uso argentino de 1982 segun Dusk Patrol).
// ⚠ A VERIFICAR antes de que salgan de PRUEBAS: TEAL INLET (¿Caleta Trullo?), PUERTO YAPEYU (Port
// Howard: whitepass lo llama Puerto Mitre). Van a docs/historia/PREGUNTAS_HISTORICAS.md.
export const LUGARES = [
  { n: 'PUERTO ARGENTINO', lon: -57.845, lat: -51.690 },
  { n: 'BAM MALVINAS', lon: -57.777, lat: -51.686 },
  { n: 'MONTE LONGDON', lon: -57.982, lat: -51.665 },
  { n: 'DOS HERMANAS', lon: -58.025, lat: -51.682 },
  { n: 'MONTE HARRIET', lon: -58.013, lat: -51.708 },
  { n: 'MONTE TUMBLEDOWN', lon: -57.965, lat: -51.698 },
  { n: 'MONTE KENT', lon: -58.112, lat: -51.674 },
  { n: 'PRADERA DEL GANSO', lon: -58.973, lat: -51.826 },
  { n: 'DARWIN', lon: -58.958, lat: -51.808 },
  { n: 'BAHÍA SAN CARLOS', lon: -59.065, lat: -51.535 },
  { n: 'PUERTO SAN CARLOS', lon: -59.030, lat: -51.505 },
  { n: 'BAHÍA AGRADABLE', lon: -58.250, lat: -51.790 },
  { n: 'ISLA BORBÓN', lon: -59.610, lat: -51.310 },
  { n: 'PUERTO YAPEYÚ', lon: -59.516, lat: -51.616 },
  { n: 'BAHÍA FOX', lon: -60.070, lat: -51.940 },
  { n: 'TEAL INLET', lon: -58.430, lat: -51.560 },
  { n: 'ESTRECHO DE SAN CARLOS', lon: -59.30, lat: -51.62 },
];
const LUGAR_R = 6000;
// LAS DOS ISLAS, rotuladas en grande en el MAPA de la pausa (21/11, el autor: "ISLA SOLEDAD (derecha), ISLA GRAN MALVINA
// (izquierda)"). No son puntos elegibles: el rotulo va en el medio de cada isla (Soledad, sobre Lafonia, donde no hay
// otros nombres)
export const ISLAS_NOMBRES = [
  // (27/11, el autor: "dejar fijos los nombres de las islas, quiza mas abajo, que no tapen terreno"): en el mar, al sur de cada isla
  { n: 'ISLA GRAN MALVINA', lon: -60.25, lat: -52.39 },
  { n: 'ISLA SOLEDAD', lon: -58.65, lat: -52.57 },
];

// `radar`: LA LLAVE DEL RADAR DE LAS ISLAS (19/11, el autor: "la mecanica de radar tiene que estar en las
// islas, activable o desactivable segun mision"). Prendido es la del pasillo tal cual; apagado, la barra
// no carga y no sale ningun misil. Hasta que haya misiones en las islas la pone PRUEBAS (`__malvinas`).
const I = { on: false, puesto: false, lugar: null, avisoT: 0, ir: null, radar: true, tut: false, mar: null };
// LA MARCA DEL JUGADOR (autor 19/11: "marcar objetivo en mapa con cursor de mouse y con joystick… el que quiera
// el usuario… y seleccionar puntos existentes"): un punto cualquiera del mapa, o un lugar/base/buque elegido en
// el MAPA de la pausa. Manda sobre la BASE COSTERA: la brujula y la marca del pasillo la señalan a ella.
// (x, z relativos a `mundo.org()`, como P3; `n` = el nombre que se muestra)
const CAM_ARRIBA = 4, CAM_ABAJO = 9.5;   // cuanto puede quedar la camara por debajo / por encima del avion (m)
const MARCA = { on: false, x: 0, z: 0, g: 0, n: '', t: -99 };   // `t`: cuando se marco (la brujula titila)

export const activa = () => I.on;
/** Lleva el avion a un lugar del mapa en el proximo cuadro: `{ lon, lat, alt, rumbo }` (el SOBREVUELO al despegar). */
export function irA(q) { I.ir = q; }
/** CORRIDA NUEVA: el suelo del mapa se suelta hasta el proximo cuadro de vuelo en las islas. Sin esto el campo del mapa
 *  (las matas de render/world.js `drawCampoIslas`) quedaba prendido de la corrida anterior y se pintaba ENCIMA de la
 *  pista en el despegue siguiente (23/11, el autor: "¿la pista tiene pasto?"). `pasoPasillo` lo vuelve a prender. */
/** DESPEGAR DE LA PISTA DE VERDAD (25/12, el autor: "arrancas ya volando, no: despegar normal"): el avion en la cabecera de la BAM Malvinas,
 *  parado. game.js corre la carrera de siempre (core/despegue.js) en el estado 'takeoff' y aca el mapa pasa por abajo.
 *  `I.rueda`: en la pista · `I.despega`: en el aire pero bajo, sobre la pista · `I.sale`: todavia cerca de la base. */
export function aCabecera() {
  const p = SOBREVUELO.pista;
  I.rueda = I.despega = I.sale = true; I.rot = null; teatro.aCabecera(); vistaAtras();
  I.ir = { lon: p.lon, lat: p.lat, rumbo: p.rumbo, cabecera: true, inicio: true };
}
/** ¿Rodando en la pista del mapa? */
export const rodando = () => !!I.rueda;
/** Las ruedas dejaron la pista: desde aca vuela el pasillo. */
export function levanto() { I.rueda = false; }
/** Los metros que tiene la carrera. */
export const pistaLargo = () => PISTA.largo - CABECERA;
export function soltarSuelo() { geoExterna.on = false; geoExterna.campo = null; }
/** EL SOBREVUELO COMO JUEGO (23/11, data/islas_teatro.js PUNTOS / PISTA): sin la base costera como objetivo unico; los
 *  puntos salen de lo que destruis, y aterrizando en la pista de la BAM Malvinas se compra en la TIENDA (game.js). */
export function modoLibre(on) { I.libre = !!on; }
/** La pista de la BAM Malvinas en el mapa (local): { x, z, rot (el eje, rad), h (alto del suelo), largo, ancho }. */
function armarPista() {
  const p = SOBREVUELO.pista, [x, z] = mundo.lonLatLocal(p.lon, p.lat);
  I.pista = { x, z, rot: p.rumbo * Math.PI / 180, h: Math.max(0, mundo.sueloH(x, z)), largo: PISTA.largo, ancho: PISTA.ancho };
}
/** ¿(x, z) esta sobre la pista? devuelve lo que corre a lo largo y de costado, o null. */
function enPista(x, z) {
  const q = I.pista;
  if (!q) return null;
  const dx = x - q.x, dz = z - q.z, sy = Math.sin(q.rot), cy = Math.cos(q.rot);
  const largo = sy * dx - cy * dz, lado = cy * dx + sy * dz;
  return Math.abs(largo) < q.largo / 2 && Math.abs(lado) < q.ancho / 2 + PISTA.margen ? { largo, lado } : null;
}
/** LA TIENDA SE PIDE EN LA PISTA (25/12, el autor: "en el puerto argentino, en el lugar donde se despega, que se pueda comprar por puntos"; "no deberia aparecer
 *  sola, a demanda"): ¿el avion esta rodando o parado en la pista de la BAM Malvinas? (se abre desde la PAUSA) */
export const enTienda = () => !!(I.on && I.libre && I.puesto && I.rueda && enPista(P3.x, P3.z));
/** ATERRIZO (25/12, el autor: "deberiamos poder aterrizar en general si podemos despegar"): las ruedas en la pista, derecho por el eje, para el lado
 *  en que venia. game.js lo frena solo (pasoDespegue `llega`) y de ahi se despega con la carrera de siempre. */
export function aterrizar() {
  I.rueda = I.despega = I.sale = true;
  I.rot = Math.cos(P3.yaw - I.pista.rot) >= 0 ? I.pista.rot : I.pista.rot + Math.PI;
}
/** Los metros de pista que quedan adelante. */
export function pistaQueda() { const q = enPista(P3.x, P3.z); return q ? I.pista.largo / 2 - q.largo * (Math.cos(P3.yaw - I.pista.rot) >= 0 ? 1 : -1) : 0; }
/** Parado sobre el final: la trompa para el otro lado, que hay pista. */
export function darVuelta() { I.rot = (I.rot ?? I.pista.rot) + Math.PI; P3.yaw = I.rot; P3.giro = 0; }
// (25/11: tambien en el TUTORIAL, que arranca recien levantado de ella — la etapa 4; aterrizar sigue siendo del libre)
/** La pista aunque no se dibuje (el pasto con UPGRADE no crece encima). */
export const pistaSuelo = () => I.pista || null;
export const pistaEscena = () => (enPasillo() && (I.libre || I.tut) && I.pista ? I.pista : null);
/** ¿Las islas estan corriendo CON el radar apagado? (flight.js no carga la barra; el HUD no la muestra) */
export const sinRadar = () => enPasillo() && !I.radar;
export const listo = () => mundo.listo();
export const progreso = () => mundo.progreso();
/** ¿El avion ya esta puesto en el mapa? · Los metros volados sobre el mapa (la TIENDA cambia sus cartas con esto). */
export const ubicado = () => I.puesto;
export const odometro = () => P3.od;

/** Prende (o apaga) las islas para la PROXIMA entrada al arena, y empieza a cargar el mundo. */
// `tut`: LA ETAPA 4 DEL TUTORIAL (20/11, el autor: "otra etapa que es cuando llega a la isla"): la unica puerta a
// las islas que no es PRUEBAS. Sin ella `enPasillo()` sigue exigiendo S.test.
/** `mar` (libro de vuelo r6, EL RESCATE DEL BELGRANO): MAR ABIERTO — { lon, lat, rumbo, alt, clima, busqueda: { encuentra,
 *  semilla } }. Sin teatro, sin base, sin correa del borde (fuera del mapa todo es agua) y con LA BUSQUEDA
 *  (systems/islas/busqueda.js). La puerta es game.js `empezarBusqueda`. */
export function activar(on = true, tut = false, mar = null) {
  I.on = !!on; I.tut = !!on && !!tut; I.mar = on ? mar : null; I.puesto = false; I.lugar = null; I.tutTraba = I.tutNoEst = I.tutLejos = I.rueda = I.despega = I.sale = false;
  busqueda.apagar(); if (!on) geoExterna.on = false;
  objetivo.reiniciar(); CADENA.length = 0; teatro.reiniciar(); MARCA.on = false; P3.man = null; soltarPose(); manDzV = 0; clima.reiniciar(); frio.reiniciar();
  if (I.on) mundo.cargar();
  return I.on;
}


/** Ubica al avion en el arranque si todavia no lo esta. Devuelve false mientras el mundo carga. */
export function ubicar(A) {
  if (!mundo.listo()) return false;
  if (I.ir) {                                               // la sonda __malvinas({ lon, lat, alt, rumbo })
    const q = I.ir; I.ir = null;
    if (!I.puesto) ubicar(A);
    const [x, z] = mundo.lonLatLocal(q.lon, q.lat);
    A.pos.x = x; A.pos.z = z; A.pos.y = mundo.superficieH(x, z) + (q.alt || 80);
    if (q.rumbo != null) { A.yaw = q.rumbo * Math.PI / 180; A.fwd = forward(A.yaw, 0); A.vel = forward(A.yaw, 0); }
    A.pitch = 0;
    return true;
  }
  if (I.puesto) return true;
  if (I.mar) {
    const [ax, az] = mundo.lonLatAbs(I.mar.lon, I.mar.lat);
    mundo.fijarOrigen(ax, az);
    const o = mundo.org();
    A.pos.x = ax - o[0]; A.pos.z = az - o[1]; A.pos.y = I.mar.alt || 60;
    A.yaw = (I.mar.rumbo || 0) * Math.PI / 180; A.pitch = 0; A.roll = 0;
    A.fwd = forward(A.yaw, 0); A.vel = forward(A.yaw, 0);
    I.puesto = true;
    return true;
  }
  let [cx, cz] = mundo.lonLatAbs(INICIO.lon, INICIO.lat);
  // el punto mas hondo de los alrededores: que el arranque caiga en el agua del estrecho, no en la costa
  let best = [cx, cz], bestH = 1e9;
  for (let r = 0; r <= 4000; r += 500) for (let k = 0; k < 16; k++) {
    const x = cx + Math.cos(k / 16 * Math.PI * 2) * r, z = cz + Math.sin(k / 16 * Math.PI * 2) * r, h = mundo.mapH(x, z);
    if (h < bestH - 2) { bestH = h; best = [x, z]; }
  }
  mundo.fijarOrigen(best[0], best[1]);
  const o = mundo.org();
  A.pos.x = best[0] - o[0]; A.pos.z = best[1] - o[1];
  A.pos.y = Math.max(INICIO.alt, mundo.superficieH(A.pos.x, A.pos.z) + 60);
  A.yaw = INICIO.rumbo * Math.PI / 180; A.pitch = 0; A.roll = 0;
  A.fwd = forward(A.yaw, 0); A.vel = forward(A.yaw, 0);   // la trayectoria arranca por el morro nuevo
  I.puesto = true;
  return true;
}

// =====================================================================================================
// LAS ISLAS SOBRE EL MOTOR DEL PASILLO (autor, 19/11: "la misma mecanica de GAS, colision identica a
// PASILLO tanto en cosas como en agua, las piruetas y la forma de maniobrar, misma gravedad", "la UI del
// PASILLO", "el radar activable segun mision", "la musica tambien").
//
// El pasillo corre ENTERO (systems/flight.js, moves.js, el HUD, la cabina, el relevo, el radar, la musica)
// y esto le agrega solo dos cosas:
//   · EL RUMBO: la velocidad de costado del pasillo (`plane.vx`, la que el alabeo produce) aca no corre al
//     avion de lado: lo hace VIRAR. vx / velocidad = cuanto gira por segundo. `plane.x` se vuelve a 0 cada
//     cuadro, asi el carril queda siempre bajo el avion.
//   · EL SUELO REAL: `plane.y` se mide DESDE EL SUELO de abajo (autor: "Isla Soledad se puede, pero hay que
//     ir rasante y esquivando"), asi las bandas del pasillo (rasante, radar, techo) valen igual sobre un
//     cerro que sobre el mar. Cuando el terreno SUBE, se come esa altura: si no le das gas a tiempo, rozas
//     (el roce del pasillo, con su gracia) y si sube de golpe, es una pared: death_land.
//   La geografia del pasillo pregunta "¿hay tierra abajo?" a core/geografia.js (`geoExterna`).
// =====================================================================================================
const U = KMH_U / 3.6;        // metros por unidad de velocidad del pasillo (el HUD pasa a km/h con KMH_U)
// LA VELOCIDAD SOBRE EL MAPA (autor, 19/11: "el avion va lento, no se siente adrenalina"): en el pasillo la
// velocidad la cuenta el mar de cerca, lleno de detalle que pasa; el terreno real, a 15 m, es liso de cerca y
// a la misma velocidad se leia lento. Sobre el mapa se avanza VEL_MAPA veces lo que marca el velocimetro (el
// numero del HUD no cambia: es el del pasillo).
const VEL_MAPA = 1 / U;   // 1:1 CON EL PASILLO (19/11, el autor: "equilibralos"): el mar del pasillo pasa a run.spd
// unidades/s con la camara 1:1 en metros, asi que el mapa avanza lo mismo. La velocidad la cuenta la alfombra de
// puntos del agua (terreno3d.js), con la misma densidad que la del pasillo (render/world.js drawSeaDots, SPZ 1).
// (Antes: 2,5 se sentia lento con el agua lisa; 3,6 mas rapido que el pasillo.)
// EL TURBO EMPUJA DE VERDAD (autor, 19/11: "mas turbo?"): con la poscombustion prendida el mapa pasa
// TURBO_MAPA veces mas rapido (con la rampa de P3.turbo), y se suman lineas de velocidad largas.
const TURBO_MAPA = 1;   // (el turbo del pasillo ya sube run.spd: encima, desparejaba los dos modos)
const RUEDAS = 1.2;           // m: el avion apoyado (core/state.js resetPlane)
const PARED = 6;              // un escalon de terreno de mas de esto en un cuadro, por debajo del avion, es pared
const BANK_FULL = 60 * Math.PI / 180;
const P3 = { x: 0, z: 0, yaw: 0, g: 0, giro: 0, turbo: 0, altFija: null, A: null, sostiene: 0, od: 0, muerto: false };
// EL ARRANQUE SOSTENIDO (19/11, el autor: "cuando arranca… el avion arriba, como que se descuelga"): la prueba
// entra en vuelo sin el piloto automatico de los modos sueltos (game.js `autoAire` pide `suelto()`, y una PRUEBA
// no lo es), asi que sin gas el avion se caia apenas aparecia. Lo sostiene a la altura de salida hasta que des
// gas o pasen SOSTIENE_T segundos.
const SOSTIENE_T = 3;
// desde ARRIBA, cuanto sube el gas y baja la picada (m/s), y el techo sobre el suelo
const ARRIBA_VY = 10, ARRIBA_TECHO = 120;
// EL VIRAJE (19/11, el autor: "desde arriba el avion se mueve en un rectangulo/cuadrado"): A/D ponen la
// velocidad de costado del pasillo en ±30 DE GOLPE, y pasada directo a giro daba un rumbo que cambiaba a
// tasa fija y cortaba en seco — esquinas. Ahora el giro ENTRA y SALE (GIRO_T) y tiene un tope (GIRO_MAX)
// que no depende de la velocidad: a 140 km/h el avion ya no gira a 50°/s.
const GIRO_MAX = 0.55;        // rad/s a fondo (~32°/s)
const GIRO_T = 0.35;          // segundos en que el giro llega a lo que pide la mano
// EL AVION NO QUEDA CLAVADO (2/12, el autor: "deberia moverse un poco y no parecer FIJO en una posicion de la pantalla"):
// al virar, la camara se queda atras y el avion se corre en el cuadro hacia el lado del giro — LEAD_X metros a giro
// pleno —; al enderezar vuelve al medio con el mismo peso de la camara del pasillo (systems/vuelo.js `lead`)
const LEAD_X = 7;
const VX_FONDO = 30;          // la velocidad de costado del pasillo con A/D apretada a fondo

/** ¿Las islas estan corriendo sobre el pasillo AHORA? Solo desde PRUEBAS (S.test) y en el vuelo. */
/** ¿El TUTORIAL de las islas (la etapa 4)? (la bomba recarga el triple de rapido: ISLAS_BOMBA_RECARGA) */
export const esTutorial = () => enPasillo() && I.tut;
export const enPasillo = () => I.on && (!!S.test || I.tut || !!I.mar) && (S.state === 'play' || S.state === 'relevo' || S.state === 'dead' || (S.state === 'takeoff' && !!I.rueda) || (S.state === 'banco' && !!I.libre));   // (banco: atras de la TIENDA se sigue viendo la pista, 25/12)
/** ¿Se esta mirando con LA CAMARA DEL PASILLO? (autor, 19/11: "TODO debe parecerse MUCHISIMO a pasillo").
 *  La vista de atras y la cabina son la camara exacta del pasillo —`proj()`: focal 135, horizonte en la fila
 *  96, el avion 14 m adelante (1,6 en cabina)— con el sprite del pasillo, sus efectos, su giro de mundo. Solo
 *  la vista de ARRIBA es la de Dusk Patrol, con la malla 3D. */
export const vistaPasillo = () => enPasillo() && camara.vista() !== camara.ARRIBA;

/** Un cuadro de vuelo, DESPUES de flightSystem: vira, avanza sobre el mapa y le pasa el suelo al avion.
 *  Devuelve una causa de muerte si el terreno se le vino encima, o null. */
export function pasoPasillo(dt) {
  if (!enPasillo()) { geoExterna.on = false; carteles.queda = null; return null; }
  if (!mundo.listo()) return null;
  if (P3.man) { run.mvEsq = 'isl_' + P3.man.k; run.mvEsqT = run.t; }   // LA PIRUETA cuenta para el esquive (systems/damage.js)
  if (!I.puesto) {
    const A0 = { pos: { x: 0, y: 0, z: 0 }, yaw: 0 }, q0 = I.ir && I.ir.cabecera ? I.ir : null; if (q0) I.ir = null;   // (la cabecera se pone abajo, con la pista armada)
    ubicar(A0); I.ir = I.ir || q0;
    P3.x = A0.pos.x; P3.z = A0.pos.z; P3.yaw = A0.yaw; P3.g = Math.max(mundo.sueloH(P3.x, P3.z), 0);
    P3.ini = { x: P3.x, z: P3.z, yaw: P3.yaw };   // EL INICIO DE LA MISION: ahi reaparece el avion nuevo
    cabina.on = camara.vista() === camara.CABINA;
    // (por PUNTO: la rociada, el polvo, los piques de las balas y las bombas preguntan donde caen, no solo bajo el avion)
    geoExterna.tierra = (x, wz) => x == null ? mundo.sueloH(P3.x, P3.z) > 0.3
      : mundo.sueloH(aMundo(x, 0, wz - run.dist, _geo).x, _geo.z) > 0.3;
    // EL OBJETIVO (systems/islas/objetivo.js): la BASE COSTERA, en la tierra plana mas cercana. La brujula lo marca.
    // (en MAR ABIERTO no hay base: hay LA BUSQUEDA, con el clima del dia fijo, y el avion entra a la altura que trae)
    if (I.mar) { busqueda.armar(P3.x, P3.z, P3.yaw, I.mar.busqueda); if (I.mar.clima) clima.fijo(I.mar.clima); }
    // EL TUTORIAL, CON UN CLIMA FIJO Y LEGIBLE (21/11, el autor: "en tutorial aleatorio o lo que convenga"): cubierto, el mas
    // comun del otoño de 1982, con viento y frio pero sin lluvia ni niebla que tapen lo que se explica
    if (I.tut) clima.fijo(CLIMA_TUT);
    // (21/11, el autor: "la base costera la deberia marcar el juego o indicarla sola en el mapa; no queda claro donde esta
    // ni adonde ir"): el `if (I.tut)` de arriba se habia comido el `else` del MAR y en el tutorial la base NO SE PONIA —sin
    // base no habia brujula, ni cuadro en el mapa, ni forma de cerrar TUT4_BLANCO—. La base va siempre que no sea mar
    // abierto; la brujula la señala sola mientras no marques otra cosa (`blanco`). En el tutorial sin el cartel: lo
    // presenta el Turco en el paso del mapa.
    // (en el SOBREVUELO no hay un objetivo: se juntan puntos — modoLibre)
    armarPista();   // (siempre: el campo de matas la deja limpia en todos los modos; dibujarla y aterrizar, solo en el libre)
    if (!I.libre && !I.mar && objetivo.colocar(P3.x, P3.z) && !I.tut) cartel(T('islasObjetivo'), P.accent, T('islasObjetivoSub'));
    P3.sostiene = I.mar ? 0 : SOSTIENE_T; plane.y = I.mar ? (I.mar.alt || 60) : AIR_START_Y; P3.muerto = false; P3.altFija = null;
  }
  if (P3.sostiene > 0) {
    P3.sostiene = run.throttle > 0.3 ? 0 : P3.sostiene - dt;
    if (P3.sostiene > 0) { plane.y = AIR_START_Y; plane.vy = Math.max(0, plane.vy); }
  }
  // EL AVION NUEVO (el relevo, o volver a jugar despues del derribo) ARRANCA EN EL INICIO DE LA MISION (21/11, el autor:
  // "morir en isla debe respawnear en el inicio de la mision, no donde mori"): mismo punto, mismo rumbo, a la altura
  // de salida y sostenido hasta que des gas, como la primera vez
  if (S.state === 'play' && P3.muerto && run.t > 0) {
    P3.muerto = false;
    if (P3.ini) {
      P3.x = P3.ini.x; P3.z = P3.ini.z; P3.yaw = P3.ini.yaw; P3.g = Math.max(mundo.sueloH(P3.x, P3.z), 0); P3.giro = 0; P3.man = null; soltarPose();
      plane.y = I.mar ? (I.mar.alt || 60) : AIR_START_Y; plane.vy = 0; plane.vx = 0; cam.y = plane.y;
      P3.sostiene = I.mar ? 0 : SOSTIENE_T; P3.altFija = null;
    }
  }
  if (I.ir) { const q = I.ir; I.ir = null; const [x, z] = mundo.lonLatLocal(q.lon, q.lat); P3.x = x; P3.z = z; if (q.rumbo != null) P3.yaw = q.rumbo * Math.PI / 180; P3.g = Math.max(mundo.sueloH(x, z), 0); if (q.alt) plane.y = q.alt; if (q.inicio) P3.ini = { x, z, yaw: P3.yaw };
    if (q.cabecera) { const v = CABECERA - I.pista.largo / 2; P3.x = I.pista.x + Math.sin(P3.yaw) * v; P3.z = I.pista.z - Math.cos(P3.yaw) * v; P3.g = piso(I.pista, v, mundo.sueloH); plane.y = RUEDAS; plane.vy = 0; cam.y = RUEDAS + 2.6; P3.sostiene = 0; P3.muerto = false; P3.giro = 0; P3.man = null; soltarPose(); } }
  geoExterna.on = true; geoExterna.sinRoce = true;
  carteles.queda = enCabina() ? null : 3;   // (los carteles de las islas: 3 s, render/hud.js `corre`)
  // EL CAMPO DEL PASILLO sobre el mapa (render/world.js `drawCampoIslas`): donde esta el carril en el mapa y el suelo
  // (…y `pista`: la de la BAM Malvinas queda sin matas encima — 23/11, el autor: "no debe haber nada encima")
  { const c = geoExterna.campo || (geoExterna.campo = { h: mundo.sueloH, pista: (x, z) => !!enPista(x, z) });
    c.x = P3.x; c.z = P3.z; c.yaw = P3.yaw; c.g = P3.g; c.pz = enCabina() ? CABINA.PZ : CABINA.PZ_AFUERA; }
  // EL VIRAJE: lo de costado se vuelve rumbo, con peso
  if (I.rueda) { plane.vx = 0; const r = I.rot ?? I.pista.rot, d = Math.atan2(Math.sin(r - P3.yaw), Math.cos(r - P3.yaw)); P3.yaw = Math.abs(d) < 0.002 ? r : P3.yaw + d * Math.min(1, dt * 4); P3.giro = 0;
    // (el que toco de costado se acomoda al medio mientras frena; quieto no se corre)
    const q = I.rot != null && run.spd > 0.5 ? enPista(P3.x, P3.z) : null;
    if (q) { const c = -q.lado * Math.min(1, dt * 1.5); P3.x += Math.cos(I.pista.rot) * c; P3.z += Math.sin(I.pista.rot) * c; } }   // (en la carrera, derecho por el eje)
  let pide = Math.max(-1, Math.min(1, plane.vx / VX_FONDO)) * GIRO_MAX;
  // EL DERRAPE (Q+D y E+A, el del pasillo; 21/11, el autor: "no hace lo mismo que pasillo en isla, debe hacerlo"): IGUAL
  // QUE EN EL PASILLO — el avion cruza la pantalla de borde a borde con la camara casi quieta (moves.js `derrapeLead`),
  // asi que mientras dura NO se lo vuelve al centro: `plane.x` corre libre en el carril y el rumbo apenas se tuerce.
  // Al terminar, lo que se corrio pasa al MAPA de una (abajo, `plane.x = 0`).
  const derrapa = run.mv === 'derrape';
  if (derrapa) pide *= 0.15;
  // LAS MANIOBRAS DE LAS ISLAS (`maniobra`): la media vuelta y la vertical mandan sobre el rumbo y la altura
  // (25/12) EN SEGUNDOS DE VERDAD, como en el pasillo: con la CONCENTRACION el avion vira y maniobra normal, y el mapa pasa lento
  const dtA = dt * (run.tempoRel || 1);
  const yaw0 = P3.yaw;
  const man = pasoManiobra(dtA, dt);
  // (CON HIELO EN LAS ALAS cuesta virar: el viraje pierde hasta HIELO.CONTROL — systems/frio.js)
  P3.giro += (pide * (1 - HIELO.CONTROL * (run.hielo || 0)) - P3.giro) * Math.min(1, dtA / GIRO_T);
  if (!(man && man.rumbo)) P3.yaw += P3.giro * dtA;
  // LOS MISILES NO GIRAN CON TU NARIZ EN LA CONCENTRACION (25/12, core/carril_lento.js): lo que viraste de mas se les descuenta
  if (run.tempoRel > 1 && missiles.length) {
    const d = P3.yaw - yaw0;
    carrilLento.girar(missiles, Math.atan2(Math.sin(d), Math.cos(d)) * (1 - 1 / run.tempoRel), { x: plane.x, pz: enCabina() ? CABINA.PZ : CABINA.PZ_AFUERA, dist: run.dist, lat: (dx, dz) => misilLat(dx, dz, run.spd) });
  }
  carrilLento.endereza(missiles, dt);
  run.islasLead = -(P3.giro / GIRO_MAX) * LEAD_X;   // (lo suma la camara en systems/flight.js)
  if (!derrapa) {
    // LO QUE CORRIO EL DERRAPE PASA AL MAPA: el avion y la camara quedan donde estaban en el mundo (P3 se corre lo que
    // el avion, la camara del pasillo lo mismo para atras) y la camara vuelve sola a su lugar detras de el
    if (P3.derrapaba && plane.x) {
      const cy0 = Math.cos(P3.yaw), sy0 = Math.sin(P3.yaw);
      P3.x += cy0 * plane.x; P3.z += sy0 * plane.x; cam.x -= plane.x;
      carrilLento.correr(missiles, plane.x);   // (25/12: los misiles quedan donde estaban; antes se corrian con vos y lo esquivado volvia a apuntarte)
    }
    plane.x = 0;
  }
  P3.derrapaba = derrapa;
  // la correa del borde del mapa, como siempre
  const k = I.mar ? 0 : Math.max(0, Math.min(1, (BORDE - mundo.alBorde(P3.x, P3.z)) / (8000 * mundo.ESCALA)));
  if (k > 0) { let d = mundo.rumboAlCentro(P3.x, P3.z) - P3.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; P3.yaw += d * k * dt; }
  // EL TURBO, con rampa (como la llama del pasillo, render/plane.js `flameF`): lo leen la tobera, el humo y
  // la camara (systems/islas/avion3d.js, camara.js)
  P3.turbo += (((run.boost && run.fuel > 0) ? 1 : 0) - P3.turbo) * Math.min(1, dt * 4);
  // AVANZAR
  const m = run.spd * U * VEL_MAPA * (1 + (TURBO_MAPA - 1) * P3.turbo) * dt * (man ? man.avanza : 1);
  // LAS LINEAS DE VELOCIDAD, de mas (autor: "falta el efecto particulas"): las del pasillo nacen pocas
  // y solo pasados los 115; sobre el mapa siempre hay algunas, y con el turbo, un chorro largo y rapido
  if (S.state === 'play' && run.spd > 60) {
    const n = Math.random() < dt * 30 ? 1 : 0, nt = Math.round(P3.turbo * 4);
    for (let i = 0; i < n + nt; i++) streaks.push({ a: Math.random() * 6.283, r: 22 + Math.random() * 24,
      v: 320 + Math.random() * 200 + 260 * P3.turbo, life: 0.45, L: 9 + 10 * P3.turbo });
  }
  P3.x += Math.sin(P3.yaw) * m; P3.z -= Math.cos(P3.yaw) * m;
  P3.od += m;   // el cuentakilometros: con el, las balas siguen sobre el mapa (`proyectiles`)
  bombas(dt, m);
  // EL TEATRO (teatro.js, docs/proyecto/PLAN_TEATRO_MALVINAS.md): las bases, los buques y las PAC del 24 de mayo
  if (!I.mar) teatro.armar();
  teatro.frenar(!!run.chanchaFrena);   // (la Chancha en camino: no sale ninguna PAC nueva, 29/11)
  if (!I.mar) teatro.paso(dt, { x: P3.x, z: P3.z, g: P3.g, yaw: P3.yaw, y: plane.y, sale: I.sale }, enCabina() ? CABINA.PZ : CABINA.PZ_AFUERA, estallido, S.state === 'play');
  balasAlSuelo();
  if (!I.mar && !I.rueda) avisosRadar(dt);   // (los carteles, cuando el avion ya es tuyo)
  tiempo(dt);
  // LA BUSQUEDA (mar abierto): lo que se ve, el humo que se suelta, los circulos
  if (I.mar && S.state === 'play') { busqueda.paso(dt, { x: P3.x, z: P3.z, yaw: P3.yaw, alto: P3.g + plane.y, suelta: I.humo, radar: radarP.on }); I.humo = false; }
  // LAS OLEADAS DEL RADAR SALEN DEL RADAR (20/11, el autor: "deben provenir de diversas zonas"): el Sea Dart que
  // larga la barra llena (flight.js) nace 230 m adelante en el carril; en las islas se lo corre hacia el buque del
  // radar que te ve —en su direccion, hasta 900 m— y sale de ahi con su humo. Si el buque quedo atras, como siempre.
  { const rg = I.mar ? null : teatro.radares().find(r => r.n === teatro.zona().gb);
    if (rg) {
      const pz = enCabina() ? CABINA.PZ : CABINA.PZ_AFUERA, sy = Math.sin(P3.yaw), cy = Math.cos(P3.yaw);
      const dx = rg.x - P3.x, dz = rg.z - P3.z, d = sy * dx - cy * dz, l = cy * dx + sy * dz;
      let salio = false;
      for (const m of missiles) {
        // (los del TEATRO no: ya salen de SU buque, en su linea — corrérselos al del radar confundia de donde venian, 21/11)
        if (m.tipo !== 'dart' || m.__islasO || m.teatro) continue;
        m.__islasO = true;
        if (d < 250 || Math.abs(l) > d * 0.8) continue;   // (de costado no llega: el misil del pasillo viene de frente)
        const k = Math.min(1, 900 / Math.hypot(d, l));
        // (4/12) a la altura de la linea del buque a vos (ya venia trepando) y trepando como antiaereo (`sube`): salian a
        // 14 m con 14 m/s de subida y volando alto no pegaban nunca. Y EL FOGONAZO Y EL HUMO en el buque (uno por cuadro)
        m.z = d * k + pz; m.x = plane.x + l * k + (m.x - plane.x) * 0.5; m.y = Math.max(1, 14 + (P3.g + plane.y - 14) * (1 - k) - P3.g);
        m.sube = MISIL_SUBE; m.lat = misilLat(m.x - plane.x, m.z - pz, run.spd);
        if (!salio) { salio = true; estallido(rg.x, 14, rg.z, 0.3, 'fuego'); lanzamiento(rg.x, 14, rg.z); }
      }
    }
  }
  // EL SUELO QUE SUBE se come la altura; el que baja te la devuelve (y la gravedad del pasillo hace el resto)
  // (…y EN LA CARRERA el piso es el asfalto que se ve, pista.js; al levantar sigue siendolo hasta DESPEGA_ALTO: recien ahi vuelve el del mapa)
  const enP = I.despega ? enPista(P3.x, P3.z) : null;
  if (I.despega && !I.rueda && (!enP || plane.y > DESPEGA_ALTO)) I.despega = false;
  if (I.sale && Math.hypot(P3.x - I.pista.x, P3.z - I.pista.z) > SE_FUE) I.sale = false;
  const g = I.despega && enP ? piso(I.pista, enP.largo, mundo.sueloH) : Math.max(mundo.sueloH(P3.x, P3.z), 0), dg = g - P3.g;
  P3.g = g;
  if (P3.paz > 0) { P3.paz = S.state === 'play' ? P3.paz - dt : 0; missiles.length = 0; }   // (recien llegado no le tiran: sobre un buque lo bajaban antes de poder hacer nada)
  if (P3.llega > 0) { P3.llega = S.state !== 'play' || inp.d ? 0 : P3.llega - dt; if (P3.llega > 0 && plane.y - dg < P3.llegaAlto - g) { plane.y = P3.llegaAlto - g + dg; plane.vy = Math.max(0, plane.vy); } }   // (el VIAJE RAPIDO)
  if (I.despega) { cam.y += dg; plane.y += dg; if (S.state === 'play' && plane.y - dg < RUEDAS) { plane.y = RUEDAS + dg; plane.vy = Math.max(0, plane.vy); } }   // (rodando se sube y se baja CON la pista)
  plane.y -= dg;
  chancha.corrimiento(-dg);   // (la Chancha tambien mantiene su altura sobre el mar)
  cam.y -= dg;   // (la camara del pasillo mide su altura sobre el MISMO suelo: si no se corre con el, salta)
  if (S.state === 'play' && dg > PARED && plane.y < -PARED) return 'death_land';
  // SOBRE TIERRA NO HAY ROCE (autor, 19/11: "el avion no debe tomar de referencia la colina… sube solo cuando
  // pasa por una irregularidad; eso solo con la altura trabada desde arriba, en los otros casos debe
  // colisionar si no mantengo gas"): el roce del pasillo LEVANTA al avion al piso, que en el agua es su gracia
  // y en una loma era subirla solo. En las islas tocar la tierra es chocar; el agua sigue con su roce.
  // (y ya no hay roce que lo levante — flight.js `geoExterna.sinRoce`—: tocar la tierra es chocar, en todas las vistas)
  // EL ATERRIZAJE EN LA BAM MALVINAS (el sobrevuelo): sobre la pista, bajo, alineado con ella (para cualquiera de las dos
  // cabeceras) y sin caer a pique = aterrizaste — frena solo y queda en la pista (game.js aterrizar). Desalineado o a pique, sigue siendo tierra
  if (S.state === 'play' && I.libre && !I.despega && enPista(P3.x, P3.z)) {
    const alto = Math.min(plane.y, P3.g + plane.y - I.pista.h);
    if (alto < ATERRIZA_ALTO) {
      let d = P3.yaw - I.pista.rot; d = ((d % Math.PI) + Math.PI * 1.5) % Math.PI - Math.PI / 2;
      if (Math.abs(d) < ATERRIZA_RUMBO * Math.PI / 180 && plane.vy > ATERRIZA_VY) return 'aterrizo';
    }
  }
  if (S.state === 'play' && g > 0.3 && plane.y <= 0.5) return 'death_land';
  // LO QUE HAY EN EL MAPA TAMBIEN SE CHOCA (21/11): la base del objetivo, las piezas de las bases y los buques
  // …Y LOS HARRIERS (21/11, el autor: "los aviones DEBEN PODER COLISIONAR; si chocan mueren ambos"): harriers.js ya lo
  // hizo caer en llamas; aca lo cobras vos (en el tutorial `sinMuerte` lo aguanta, como cualquier golpe)
  if (harriers.tomarChoque() && S.state === 'play') return 'death_jet';
  if (S.state === 'play') {
    const alto = P3.g + plane.y;
    if (objetivo.choca(P3.x, P3.z, alto)) return 'death_bldg';
    const c = teatro.choca(P3.x, P3.z, alto);
    if (c) return c;
  }
  // SIN NAFTA EL AGUA TAMBIEN TE MATA: el roce del pasillo te dejaba planeando sobre las olas para siempre
  if (S.state === 'play' && cfg.fuelOn && run.fuel <= 0 && plane.y <= 0.6) return 'death_sea';
  // DESDE ARRIBA EL AVION MANTIENE LA ALTURA (autor, 19/11): desde la vista cenital no hay como medirla, asi que
  // se traba la que tenia al entrar. Es ALTURA ABSOLUTA (19/11 tarde, el autor: "el avion no puede subir solo cuando
  // esta cerca de la tierra o de irregularidades… y bajar tampoco, debe poder subir"): no sigue el relieve —una
  // loma mas alta te choca—, el GAS la sube y la PICADA (S) la baja. Al volver a las otras vistas se SUELTA.
  if (camara.vista() === camara.ARRIBA && S.state === 'play') {
    if (P3.altFija === null) P3.altFija = P3.g + Math.max(plane.y, 1);
    if (inp.u && run.fuel > 0) P3.altFija += ARRIBA_VY * dt;
    if (inp.d) P3.altFija -= ARRIBA_VY * dt;
    P3.altFija = Math.min(P3.altFija, P3.g + ARRIBA_TECHO);
    plane.y = P3.altFija - P3.g; plane.vy = 0;
  } else P3.altFija = null;
  // EL AVION NO SE SALE DEL CUADRO (autor, 19/11: "cuando esta bajando o subiendo en picada en 3ra persona se
  // pierde de la pantalla"): la camara del pasillo lo sigue con retardo (vuelo.js, lerp de 3,2/s) y en el
  // pasillo alcanza, pero sobre el mapa una picada larga la deja atras. Se la ata a una franja alrededor del
  // avion: con PZ 14 y focal 135, 1 m son ~10 px; la franja lo deja entre la fila ~55 y la ~190 (arriba del tablero).
  if (!enCabina()) cam.y = Math.max(plane.y - CAM_ARRIBA, Math.min(plane.y + CAM_ABAJO, cam.y));
  // (en las maniobras de las islas la camara se le pega: la vertical y la media vuelta suben o bajan mas rapido que su retardo)
  if (!enCabina() && P3.man) cam.y += (plane.y + (P3.man.k === 'vertical' && P3.man.dir < 0 ? -3 : 1) - cam.y) * Math.min(1, dt * 6);
  if (P3.A) lugares(P3.A, dt);
  return null;
}

/** LA MALLA QUE VUELA (assets/mallas, tools/blender/exportar_mallas_todas.py): el avion elegido; los
 *  numerales que no son el primero vuelan una de las cuatro variantes de pintura de los cazas, con la misma
 *  cuenta que los sprites del pasillo (render/squad.js: `variantes[(n - 1) % 4]`). */
const CON_VARIANTES = ['sky', 'a4q', 'a4c', 'dagger', 'mirage', 'supere', 'pampa'];
export function mallaDe(clave, numeral) {
  return numeral > 0 && CON_VARIANTES.includes(clave) ? 'var_' + clave + '_' + ((numeral - 1) % 4 + 1) : clave;
}

// LAS BOMBAS SOBRE EL MAPA (systems/islas/objetivo.js): las nuevas del pasillo se anotan con su punto de suelta,
// y las que pegan (la base o la tierra) se sacan del pasillo con su estallido.
const _b = { x: 0, y: 0, z: 0 }, _geo = { x: 0, y: 0, z: 0 };
const CADENA = [];   // los estallidos que faltan de la base que cae
function bombas(dt, m) {
  for (let i = pmissiles.length - 1; i >= 0; i--) {
    const pm = pmissiles[i];
    if (pm.exocet || pm.tanque || !('extra' in pm) || objetivo.seguida(pm)) continue;
    if (pm.bengala) { aMundo(pm.x, 0, pm.z, _b); objetivo.soltada(pm, _b.x, _b.z, P3.yaw, P3.g); continue; }   // (la bengala no se traba)
    // LA BOMBA TRABADA (21/11, el autor: "tambien hay probabilidades normales de que se trabe la bomba"): no sale del
    // soporte — sigue colgada (vuelve al estante) y se puede volver a intentar
    if (!I.mar && Math.random() < BOMBA.TRABA) { pmissiles.splice(i, 1); run.msl = (run.msl || 0) + 1; I.tutTraba = true; cartel(T('islasTrabada'), P.warn, T('islasTrabadaSub')); continue; }
    aMundo(pm.x, 0, pm.z, _b);
    objetivo.soltada(pm, _b.x, _b.z, P3.yaw, P3.g);
  }
  for (let i = CADENA.length - 1; i >= 0; i--) { const c = CADENA[i]; if ((c.t -= dt) > 0) continue; CADENA.splice(i, 1);
    estallido(c.x, c.y, c.z, c.k, c.tipo); sfxOne('exHeavy', 0.7, true); run.shake = Math.min(6, run.shake + 1.2); }
  const golpes = objetivo.paso(dt, new Set(pmissiles), m);
  for (const { pm, que, x, z, alto } of golpes) {
    // LA BENGALA DEL HUMO (26/11, el autor: "el humo con una bengala puesta en la caida como una bomba cualquiera"): donde
    // toca el agua (o lo que sea) nace el humo de la busqueda; no estalla
    if (pm.bengala) { if (!pm.marco) busqueda.humoEn(x, z); const j = pmissiles.indexOf(pm); if (j >= 0) pmissiles.splice(j, 1); continue; }
    // LA EXPLOSION EN 3D (estallido3d.js): la ven todas las camaras, tambien la de arriba
    // (25/12, el autor: la de la base era "medio trucha", chica y el edificio cambiaba "en un parpadeo"): la bomba detona y despues revienta
    // la base por partes (`cadena`), mientras objetivo3d.js la derrumba
    if (que === 'blanco') { const O = objetivo.OBJ, en = l => [O.x - Math.sin(O.rot) * l, O.z + Math.cos(O.rot) * l];
      estallido(x, alto, z, 1.6, 'detona');
      for (const [t, l, k, tipo] of [[0.35, -26, 2.2, 'nafta'], [0.8, 24, 1.9, 'casa'], [1.35, 44, 2.1, 'fierro'], [2.1, -46, 1.9, 'fierro'], [3, 6, 2.6, 'nafta']]) { const [cx, cz] = en(l); CADENA.push({ t, x: cx, z: cz, y: O.g + 5, k, tipo }); }
    } else estallido(x, alto, z, que === 'agua' ? 0.8 : 1, que === 'agua' ? 'agua' : 'fuego');
    if (que === 'agua') continue;   // (el agua la resolvio el pasillo: la bomba ya no esta)
    // EL SONIDO DE LA BOMBA (21/11, "usar los sonidos grandes de bombas grandes, dos"): la extra pesada y la pesada
    sfxOne('exXheavy', que === 'blanco' ? 1 : 0.8, true); setTimeout(() => sfxOne('exHeavy', 0.8, true), 160);
    teatro.impacto(x, z, estallido);   // lo del teatro que estaba ahi
    const i = pmissiles.indexOf(pm); if (i >= 0) pmissiles.splice(i, 1);
    if (que === 'blanco') {
      explodeAt(pm.x, Math.max(pm.y, 2), pm.z, true);
      for (let k = 0; k < 4; k++) explodeAt(pm.x + (Math.random() - 0.5) * 30, 3 + Math.random() * 10, pm.z + (Math.random() - 0.5) * 40, true, false, true);
      cartel(T('islasObjDestruido'), P.accent, T('islasObjDestruidoSub'));
    } else columnaBomba(pm.x, Math.max(pm.y, 0), pm.z, false);
  }
}

// LAS EXPLOSIONES EN 3D (19/11, el autor: "mejora las explosiones, el avion debe explotar en todas las
// camaras"): las del pasillo son de pantalla (core/fx.js, con `proj`) y desde arriba no se veian. Estas van en el
// MAPA: se anotan aca y las dibuja systems/islas/estallido3d.js (three-arena.js las toma cada cuadro).
const ESTALLIDOS = [];
export function estallido(x, y, z, esc = 1, tipo = 'fuego', vx = 0, vz = 0, callado = false) {   // (`callado`: el agua que ya trae su sonido)
  if (ESTALLIDOS.length < 16) ESTALLIDOS.push({ x, y, z, esc, tipo, vx, vz, callado });
}
/** Los estallidos nuevos de este cuadro (y se vacia la cola). */
export function tomarEstallidos() { const o = ESTALLIDOS.slice(); ESTALLIDOS.length = 0; return o; }
/** EL AVION REVIENTA (game.js `crashFX`): en su punto del mapa, con la inercia que traia; la malla se apaga. */
export function estallarAvion(misil, agua) {
  if (!enPasillo() || !I.puesto || P3.muerto) return;
  const v = run.spd * U * VEL_MAPA * 0.5;
  // (el que se clava en el MAR no estalla: levanta agua — 20/11, el autor: "en todo caso no deberia explotar")
  estallido(P3.x, P3.g + Math.max(plane.y, 0.5), P3.z, misil ? 2 : 1.5, agua && !misil ? 'agua' : 'avion', Math.sin(P3.yaw) * v, -Math.cos(P3.yaw) * v);
  P3.muerto = true;
}
/** EL TEATRO para la escena 3D (teatro3d.js), o null fuera de las islas. */
export const teatroEscena = () => (enPasillo() ? teatro.escena() : null);
/** …y para apagarlo al salir (three-arena.js), aunque ya no se este en las islas. */
export const teatroTodo = () => teatro.escena();
/** LOS HARRIERS que te persiguen (harriers.js: vuelan en el mapa), para teatro3d.js. */
export function cazasEnMapa() {
  return enPasillo() ? harriers.escena() : [];
}
/** LOS HARRIERS EN PANTALLA (20/11): la camara de atras mira para adelante y el que te persigue no se ve. Para
 *  cada uno: si esta adelante y en cuadro, donde (un recuadro lo marca); si no, hacia donde y a cuanto (una
 *  flecha en el borde). Lo dibuja render/islas_radar.js `drawAmenazas`. */
export function amenazas() {
  if (!vistaPasillo() || !I.puesto) return [];
  const pz = enCabina() ? CABINA.PZ : CABINA.PZ_AFUERA, sy = Math.sin(P3.yaw), cy = Math.cos(P3.yaw);
  return harriers.escena().filter(h => !h.cae).map(h => {
    const dx = h.x - P3.x, dz = h.z - P3.z, d = sy * dx - cy * dz, l = cy * dx + sy * dz, y = h.y - P3.g;
    const dist = Math.hypot(dx, dz, h.y - P3.g - plane.y);
    if (d > 8) { const s = proj(plane.x + l, y, d + pz); return { x: s.x, y: s.y, adelante: true, dist }; }
    return { x: l, y: plane.y - y, adelante: false, dist };   // (atras: el lado y el arriba/abajo, en metros)
  }).concat(misilesQueVienen(pz));
}
// EL MISIL QUE TE VIENE (21/11, el autor: "los misiles que salen de los barcos: no queda claro adonde tiran… una señal de
// que vienen hacia vos, como la flecha roja de los Harriers"): cada misil enemigo del carril (los del teatro y las oleadas
// del radar; no las trazadoras ni los del Harrier, que tienen lo suyo) va a `drawAmenazas` con su nombre, los segundos que
// le faltan y donde estas vos en pantalla: en cuadro, un rombo y la raya hasta tu avion; fuera, la flecha en el borde.
const MISIL_AVISO_S = 6;   // s: el que tarda mas que esto en llegar todavia no se marca
function misilesQueVienen(pz) {
  const out = [], yo = proj(plane.x, plane.y, pz);
  for (const m of missiles) {
    if (m.done || m.tracer || m.senuelo || m.tipo === 'aden' || m.tipo === 'aim9' || m.z <= pz + 2) continue;
    const vel = m.tipo === 'wolf' ? (DEFENSAS[m.def] || DEFENSAS.wolf).vel : 85;   // (lo que le suma collision.js a run.spd)
    const seg = (m.z - pz) / Math.max(1, run.spd + vel);
    if (seg > MISIL_AVISO_S) continue;
    const s = proj(m.x, m.y, m.z);
    const n = m.tipo === 'dart' ? 'SEA DART' : m.tipo === 'wolf' ? (DEFENSAS[m.def] || DEFENSAS.wolf).nombre : T('golpe_missile');
    // (4/12) desde cuando se ve: el nombre sale solo el primer segundo (render/islas_radar.js ROTULO_S)
    if (m.__vistoT == null) m.__vistoT = run.t;
    out.push({ misil: true, n, seg, x: s.x, y: s.y, adelante: true, dist: m.z - pz, yo: { x: yo.x, y: yo.y }, visto: run.t - m.__vistoT });
  }
  return out;
}
/** EL AVISO de la rafaga de los Harriers (el punto fijado) para el dibujo del pasillo. */
export const avisosAden = () => (enPasillo() ? harriers.avisos() : []);
/** LOS HARRIERS, EN EL CARRIL (25/12): donde los ve el pasillo, para las marcas de la concentracion (render/foco_piloto.js). */
export function harriersCarril() {
  if (!enPasillo() || !I.puesto) return [];
  const pz = enCabina() ? CABINA.PZ : CABINA.PZ_AFUERA, sy = Math.sin(P3.yaw), cy = Math.cos(P3.yaw);
  return harriers.escena().filter(h => !h.cae).map(h => { const dx = h.x - P3.x, dz = h.z - P3.z; return { x: plane.x + cy * dx + sy * dz, y: h.y - P3.g, z: sy * dx - cy * dz + pz }; });
}
/** ¿El avion ya revento? (three-arena.js deja de dibujar la malla) */
export const avionMuerto = () => P3.muerto;

/** El objetivo, para la escena 3D (objetivo3d.js), o null. */
export const objetivoDe = () => (enPasillo() && objetivo.OBJ.on ? objetivo.OBJ : null);
/** La base ya cayo y paso el rato del festejo: la mision termina (game.js vuelve a PRUEBAS). */
/** LA BUSQUEDA (mar abierto): soltar un humo este cuadro, sus eventos, su tablero, si termino, para la escena 3D. */
/** EL EXOCET DESDE LAS ISLAS (21/11, el autor: "la unica forma es un Super Etendard y estar a una distancia X para
 *  poder lanzar el Exocet con el PULSO"): a cuantos km esta el portaaviones mas cercano (null sin ninguno), y el
 *  Exocet que llego (game.js, al cerrar el Pulso bien): le pega a ese portaaviones (teatro.js `exocet`). */
function portaCerca() {
  let c = null, cd = Infinity;
  for (const q of teatro.portaaviones()) { const d = Math.hypot(q.x - P3.x, q.z - P3.z); if (d < cd) { cd = d; c = q; } }
  return c ? { ...c, d: cd } : null;
}
export const portaavionesKm = () => { if (!I.on || !I.puesto || I.mar) return null; const c = portaCerca(); return c ? c.d / 1000 : null; };
export const exocetLlego = () => { const c = portaCerca(); return c ? teatro.exocet(c.x, c.z, 3000, 0.35) : null; };
/** Carga el mapa antes de hacer falta (la busqueda del libro entra a mitad de vuelo: que no frene). */
export const precargar = () => mundo.cargar();
export const soltarHumo = () => { if (I.mar) I.humo = true; };
export const enMar = () => enPasillo() && !!I.mar;
export const busquedaEventos = () => (I.mar ? busqueda.tomarEventos() : []);
export const humosQuedan = () => (I.mar ? busqueda.humosQuedan() : 0);
export const bengalaSuelta = () => (I.mar ? busqueda.bengalaSuelta() : false);
export const busquedaHud = () => (enPasillo() && I.mar ? busqueda.hud() : null);
export const busquedaHecha = () => !!I.mar && busqueda.hecho();
export const busquedaEscena = () => (enPasillo() && I.mar ? busqueda.escena() : null);
/** El viento de ahora sobre el mapa [x, z] m/s (el humo se tuerce con el). */
export const vientoMapa = () => { const c = clima.ahora(); return c ? [c.vx, c.vz] : [0, 0]; };
export const misionCumplida = () => enPasillo() && objetivo.OBJ.on && !objetivo.OBJ.vivo && objetivo.OBJ.cayoT > 4;
/** LA BRUJULA del tablero (render/hud.js): el rumbo del avion y hacia donde y a cuanto queda el objetivo. */
export function brujula() {
  if (!enPasillo() || !I.puesto) return null;
  const o = blanco();
  // `titila`: recien marcado (3 s), la brujula late para que se mire (21/11, el autor: "deberia marcarte la brujula, o
  // titilar una vez marcado el objetivo, y tenes que seguir la brujula")
  return { rumbo: P3.yaw, obj: o ? Math.atan2(o.x - P3.x, -(o.z - P3.z)) : null, dist: o ? Math.hypot(o.x - P3.x, o.z - P3.z) : null,
    titila: MARCA.on && performance.now() / 1000 - MARCA.t < 3.5 };
}
/** A donde apunta todo (brujula, marca del pasillo): la marca del jugador, o la base costera viva, o nada.
 *  (En MAR ABIERTO, lo que diga la busqueda: el centro de la zona o el humo de las balsas.) */
function blanco() {
  if (MARCA.on) return { ...MARCA, mia: true };
  if (I.mar) { const b = busqueda.blanco(); return b ? { x: b.x, z: b.z, g: 0, n: T(b.n || 'busq_humo_marca') } : null; }
  const O = objetivo.OBJ;
  return O.on && O.vivo ? { x: O.x, z: O.z, g: O.g, n: T('islasObjetivoCorto') } : null;
}
/** LA MARCA del objetivo en las vistas del pasillo: donde cae en el carril (la cuenta de `aMundo`, al reves),
 *  con su distancia y su nombre, o null si quedo atras. */
const VISTA_OBJ = 6000;   // m: mas lejos, ni a la vista se rotula
export function objetivoPasillo() {
  const O = blanco();
  if (!vistaPasillo() || !O) return null;
  const pz = enCabina() ? CABINA.PZ : CABINA.PZ_AFUERA;
  const dx = O.x - P3.x, dz = O.z - P3.z, sy = Math.sin(P3.yaw), cy = Math.cos(P3.yaw);
  const d = sy * dx - cy * dz, l = cy * dx + sy * dz;
  // ATRAS (o de costado): sin punto en pantalla — la flecha al borde del lado por donde hay que girar
  if (d < 30) return { atras: true, lado: l >= 0 ? 1 : -1, dist: Math.hypot(dx, dz), n: O.n };
  // ¿SE VE? (25/12, el autor: "el nombre del objetivo no debe verse a traves del terreno"): del avion al blanco, contra el relieve
  const largo = Math.hypot(dx, dz), y0 = P3.g + plane.y + 2, y1 = O.g + 18; let visto = largo < VISTA_OBJ;
  for (let k = 1, n = 48; visto && k < n; k++) { const u = k / n; if (largo * (1 - u) > 70 && mundo.sueloH(P3.x + dx * u, P3.z + dz * u) > y0 + (y1 - y0) * u) visto = false; }
  return { x: plane.x + l, y: O.g - P3.g + 12, z: d + pz, dist: largo, n: O.n, visto, mia: !!O.mia };
}

/** Marca el objetivo del jugador en (u, v) del mapa, con su nombre. */
export function marcar(u, v, n) {
  if (!enPasillo() || !I.puesto) return;
  const o = mundo.org(), [ax, az] = mapa.deUV(u, v);
  MARCA.x = ax - o[0]; MARCA.z = az - o[1];
  MARCA.g = Math.max(mundo.sueloH(MARCA.x, MARCA.z), 0); MARCA.n = n; MARCA.on = true; MARCA.t = performance.now() / 1000;
}
export function desmarcar() { MARCA.on = false; }
/** ¿Hay un punto marcado en el mapa? (el tutorial: el paso del MAPA) */
export const marcado = () => MARCA.on;

/** EL MAPA DE DESARROLLO (systems/islas/mapa.js, lo dibuja render/islas_mapa.js): la imagen y lo de este cuadro.
 *  `cursor` = { u, v } o null. */
const PEGA = 0.012;   // a cuanto (fraccion del ancho del mapa) el cursor se pega a un punto
export function mapaDatos(cursor) {
  if (!enPasillo() || !I.puesto || !mundo.listo()) return null;
  const o = mundo.org(), ax = P3.x + o[0], az = P3.z + o[1];
  const [lon, lat] = mapa.lonLat(ax, az);
  const islasN = ISLAS_NOMBRES.map(l => { const [x, z] = mundo.lonLatAbs(l.lon, l.lat); return { n: l.n, ...mapa.aUV(x, z) }; });
  const lug = LUGARES.map(l => { const [x, z] = mundo.lonLatAbs(l.lon, l.lat); return { n: l.n, ...mapa.aUV(x, z), d: Math.hypot(x - ax, z - az), r: Math.atan2(x - ax, -(z - az)) }; });
  const cerca = lug.reduce((a, b) => (b.d < a.d ? b : a), lug[0]);
  const O = objetivo.OBJ;
  const obj = O.on ? { ...mapa.aUV(O.x + o[0], O.z + o[1]), vivo: O.vivo, n: tx(O.nombre), d: Math.hypot(O.x - P3.x, O.z - P3.z) } : null;
  let cur = null;
  if (cursor) { const [cx, cz] = mapa.deUV(cursor.u, cursor.v); const [clon, clat] = mapa.lonLat(cx, cz); cur = { ...cursor, lat: mapa.gm(clat, 'N', 'S'), lon: mapa.gm(clon, 'E', 'O'), h: Math.round(mundo.mapH(cx, cz)) }; }
  // EL TEATRO (teatro.js): lo nuestro siempre; lo britanico, cuando ya lo pasaste cerca (era dificil encontrarlos)
  const E = teatro.escena(), teat = [];
  if (E) {
    for (const b of teatro.bases()) if (b.visto) teat.push({ k: 'base', bando: b.bando, n: tx(b.n), ...mapa.aUV(b.x + o[0], b.z + o[1]) });
    // (SIN IDENTIFICADOR: un buque visto es un trazo gris, sin nombre ni bando — data/islas_teatro.js BUQUES)
    for (const b of E.buques) if (b.visto) teat.push({ k: 'buque', bando: null, vivo: b.vivo, n: null, ...mapa.aUV(b.x + o[0], b.z + o[1]) });
    for (const c of E.pac) if (c.vista && c.estado !== 'muerta') teat.push({ k: 'pac', bando: 'gb', n: c.n, ...mapa.aUV(c.x + o[0], c.z + o[1]), r: c.r / mundo.MAP_W });
    // la PAC que viene a buscarte: un punto rojo donde esta (si nuestro radar la ve)
    for (const c of E.pac) if (c.vista && c.estado === 'vector') teat.push({ k: 'pacv', bando: 'gb', n: c.n, ...mapa.aUV(c.vx + o[0], c.vz + o[1]) });
    // LAS ZONAS DE RADAR (data/islas_teatro.js RADARES)
    for (const r of teatro.radares()) teat.push({ k: 'radar', bando: r.bando, n: r.n, ...mapa.aUV(r.x + o[0], r.z + o[1]), r: r.r / mundo.MAP_W });
  }
  // LOS PUNTOS ELEGIBLES (el cursor se les pega; Q/E y L1/R1 saltan de uno a otro, de oeste a este)
  const puntos = [...lug.map(l => ({ k: 'lugar', n: l.n, u: l.u, v: l.v })),
    // (un buque no tiene nombre —SIN IDENTIFICADOR—: el cursor dice que es un buque y nada mas; antes escribia «null»)
    ...teat.filter(q => q.k !== 'pac').map(q => ({ k: q.k, n: buqueTx(q.n) || T(q.k === 'buque' ? 'mapaBuque' : 'mapaPunto'), u: q.u, v: q.v })),
    ...(obj && obj.vivo ? [{ k: 'obj', n: obj.n, u: obj.u, v: obj.v }] : [])].sort((a, b) => a.u - b.u);
  const asp = mundo.MAP_D / mundo.MAP_W;
  if (cur) {
    let best = null, bd = PEGA;
    for (const q of puntos) { const dd = Math.hypot(q.u - cur.u, (q.v - cur.v) * asp); if (dd < bd) { bd = dd; best = q; } }
    cur.punto = puntos[cur.i] || best;   // (el elegido con el salto se queda elegido aunque otro este mas cerca: 25/12)
  }
  // LA GUIA DEL TUTORIAL en el mapa (21/11, el autor: "dentro del mapa no me dice donde quiere ir o marcar, ni como
  // hacerlo"): mientras no marcaste nada, la base costera resaltada y como se marca (render/islas_mapa.js)
  const guia = I.tut && !MARCA.on && obj && obj.vivo ? { u: obj.u, v: obj.v, n: obj.n } : null;
  const marca = MARCA.on ? { ...mapa.aUV(MARCA.x + o[0], MARCA.z + o[1]), n: MARCA.n, d: Math.hypot(MARCA.x - P3.x, MARCA.z - P3.z) } : null;
  return {
    guia,
    img: mapa.imagen(), avion: { ...mapa.aUV(ax, az), rumbo: P3.yaw }, obj, lugares: lug, islas: islasN, cursor: cur, teatro: teat, puntos, marca,
    lat: mapa.gm(lat, 'N', 'S'), lon: mapa.gm(lon, 'E', 'O'), alt: Math.round(P3.g + plane.y), suelo: Math.round(P3.g),
    rumbo: Math.round(((P3.yaw * 180 / Math.PI) % 360 + 360) % 360), cerca,
  };
}
/** ¿Se puede pedir el VIAJE RAPIDO? Solo volando (25/12, el autor: en la pista "me dejaba el avion en el piso"): ni en la carrera ni parado. */
export const puedeViajar = () => enPasillo() && I.puesto && S.state === 'play' && !I.rueda && !P3.muerto;
/** El rumbo de brujula del avion hasta (u, v) del mapa. */
export function rumboA(u, v) { const o = mundo.org(), [ax, az] = mapa.deUV(u, v); return Math.atan2(ax - o[0] - P3.x, -(az - o[1] - P3.z)); }
/** El mapa lleva al avion a (u, v), SIEMPRE VOLANDO (25/12): mirando para donde viajo, nivelado, con velocidad y por encima de todo lo que tenga
 *  adelante (core/viaje.js `llegada`). Antes quedaba a 40 m del suelo de abajo: con un cerro adelante, chocaba. */
export function mapaIr(u, v) {
  if (!puedeViajar()) return false;
  const o = mundo.org(), [ax, az] = mapa.deUV(u, v); let x = ax - o[0], z = az - o[1];
  // (adentro de un radar britanico llega por debajo de lo que ve: a 40 m le tiraban en el acto)
  const K = teatro.radares().some(r => r.bando !== 'arg' && Math.hypot(r.x - x, r.z - z) < r.r) ? { ...LLEGADA, ALTO: RADAR_BAJO - 4 } : LLEGADA;
  const rumbo = Math.hypot(x - P3.x, z - P3.z) > 200 ? rumboA(u, v) : P3.yaw, choca = (a, b, alto) => objetivo.choca(a, b, alto) || !!teatro.choca(a, b, alto);
  if (choca(x, z, 5)) { x += Math.cos(rumbo) * AL_LADO; z += Math.sin(rumbo) * AL_LADO; }   // (un buque: al costado, no encima)
  const q = llegada(x, z, rumbo, mundo.sueloH, choca, K);
  P3.x = x; P3.z = z; P3.yaw = q.yaw; P3.giro = 0; P3.man = null; soltarPose(); P3.altFija = null; I.despega = I.sale = false;
  P3.g = Math.max(mundo.sueloH(x, z), 0); plane.y = q.alto - P3.g;
  plane.x = plane.vx = plane.vy = plane.bank = plane.pitch = 0; cam.x = 0; cam.y = plane.y + 1.4;
  run.mv = null; run.freeRoll = 0; run.throttle = Math.max(run.throttle || 0, 0.6); run.spd = Math.max(run.spd, LLEGA_SPD); missiles.length = 0;
  P3.sostiene = 0; P3.llega = P3.paz = LLEGA_S; P3.llegaAlto = q.alto;
  return true;
}
// recien llegado: la velocidad de minima, y cuantos segundos no baja solo (hasta que pidas bajar)
const LLEGA_SPD = 95, LLEGA_S = 3, AL_LADO = 140;   // (m)

/** EL CLIMA SOBRE EL AVION (systems/islas/clima.js, data/islas_clima.js): el viento lo corre sobre el mapa y lo
 *  sacude con sus rafagas; el frio y la humedad le juntan HIELO, que pesa (hay que darle gas para sostenerse) y se va
 *  en aire mas caliente; con mucho frio el cañon neumatico recarga lento. Y los carteles del clima nuevo. */
function tiempo(dt) {
  clima.paso(dt);
  const c = clima.ahora();
  if (!c) return;
  const nuevo = clima.tomarAviso();
  if (nuevo) cartel(T('islasClima', { n: getLang() === 'en' ? nuevo.en : nuevo.n }), P.accent, T('islasClimaSub', { v: Math.round(c.viento * 1.94), t: Math.round(temperatura().c) }));
  if (S.state !== 'play') return;
  // EL VIENTO: corre al avion (un tercio de lo que sopla: el resto ya lo come el rumbo) y las rafagas lo sacuden
  P3.x += c.vx * dt * 0.35; P3.z += c.vz * dt * 0.35;
  if (c.rafagas > 0.05) {
    P3.raf = (P3.raf || 0) + dt;
    const g = Math.sin(P3.raf * 1.7) * Math.sin(P3.raf * 4.3 + 1.1) * Math.sin(P3.raf * 0.9);
    plane.vy += g * c.rafagas * 22 * dt;
    if (Math.abs(g) > 0.55) run.shake = Math.max(run.shake || 0, c.rafagas * 2.2);
  }
  // EL FRIO (systems/frio.js, el mismo del pasillo): el hielo, el cañon, la turbulencia del frente frio. La capa de
  // nubes de las islas va de 690 a 870 m (terreno3d.js CB/CT); la lluvia y la nieve caen DEBAJO de ella; arriba el
  // aire es seco
  const t = temperatura(), alto = P3.g + plane.y;
  const enNube = alto > 690 && alto < 870, seco = alto >= 870;
  frio.paso(dt, { temp: t.c, enNube, seco, rasante: plane.y < HIELO.RASANTE && P3.g <= 0.3,
    humedo: enNube || (!seco && (c.lluvia > 0.5 || c.nieve > 0.5)) || (c.bruma > 2.5 && plane.y < 150),
    sacude: Math.max(c.tormenta, Math.max(0, c.lluvia - 1.5)) });
}
// LAS MANIOBRAS DE LAS ISLAS (21/11, el autor: "en arena / isla DEBO PODER hacer otras piruetas para invertir
// direccion, es decir ir hacia atras, o ir vertical hacia arriba, o vertical hacia abajo en picada"). En el pasillo no
// hay para donde darse vuelta; sobre el mapa si. Combos con el stick que vuela (WASD / flechas / stick izquierdo):
//   W W S      MEDIA VUELTA POR ARRIBA (Immelmann): trepa, se da vuelta arriba y sale al reves, mas alto
//   S S W      MEDIA VUELTA POR ABAJO (Split-S): medio tonel, pica y sale al reves, mas bajo
//   S W W W    VERTICAL ARRIBA: la trompa al cielo, sube derecho (el mapa casi no avanza)
//   W S S S    PICADA VERTICAL: la trompa al suelo, baja derecho; saca sola a MAN_PISO m del suelo
// (las del pasillo que eran solo de altura —el SPLIT-S y el POP-UP— se dejan: aca las reemplazan estas)
//
// COMO SE VEN (21/11, el autor: "el avion tiene que hacer un movimiento como el que hace arrancando con G y luego
// las otras combinaciones, y la camara debe quedarse hasta que el avion queda mirando de trompa hacia el jugador y
// luego girar rapidamente la camara hacia la cola"): las poses del MORTAL y la COBRA MORTAL INVERTIDA del pasillo
// (la hoja 4, `run.mvMortal` y `run.mvGiro`). La camara NO gira mientras la trompa sube (o baja) hasta quedar de
// frente al jugador (190°, boca abajo), girando de corrido mientras tanto (21/11) y queda otra vez detras de la
// cola, con el avion visto de atras: la Immelmann sale panza arriba y rola a derecho; la Split-S ya sale derecha.
// LAS VERTICALES (21/11: "vertical arriba como la G pero lejos", "la picada debe estar de panza al espectador"): la
// pose plantada de la cobra (la fila de 100°), lejos de la camara (`manDz`) la de arriba; la picada, la misma pose
// girada 180° en pantalla (la trompa abajo y la panza a la camara). Con Q/E GIRA SOBRE SU EJE (`run.mvTonelV`, la
// hoja del tonel vertical; sin ella, la cobra).
const MAN = {
  uud: { k: 'vuelta', sube: 1, h: 55, avion: 'splits' },
  ddu: { k: 'vuelta', sube: -1, h: 45, avion: 'splits' },
  // (26/11, el autor: "para cortar la picada hacia arriba apretar hacia abajo 2 veces, asi puedo subir y bajar en picada
  // todo lo necesario; igual para abajo"): la vertical ya no se corta sola a los 2,6 s — sigue hasta ↓↓ (la de arriba) o
  // ↑↑ (la de abajo), con un tope de 4 s (26/11: con 30 s, la que salia sin querer dando gas a toques trababa el avion
  // de frente sin poder virar); la picada igual saca sola cerca del suelo
  duuu: { k: 'vertical', dir: 1, dur: 4, v: 70, avion: 'climb' },
  uddd: { k: 'vertical', dir: -1, dur: 4, v: 80, avion: 'dive' },
};
// la media vuelta en tiempos (s): ROLA panza arriba (solo la de abajo), CABECEA hasta la trompa al jugador, la camara
// GIRA, y la de arriba ENDEREZA. TOPE: los grados de la vuelta al girar la camara (la fila 190 de la hoja 4).
const VUELTA = { ROLA: 0.35, CABECEA: 1.45, ENDEREZA: 0.7, TOPE: 190 };
const MAN_PISO = 35;
const CLIMA_TUT = 'cubierto';   // el clima de la etapa de las islas del tutorial
const LEJOS = 9;               // cuanto se aleja de la camara la vertical arriba (unidades de profundidad del pasillo)
const ENTRA_V = 0.4;           // lo que tarda la vertical en plantar la trompa (y en soltarla al final)
let manDzV = 0;
/** Lo que la maniobra de las islas corre el dibujo del avion en profundidad (game.js lo suma a `drawPlane`). */
/** ¿Un buque britanico te esta tirando de cerca? (el sonido del fuego del buque, como en el pasillo — teatro.js) */
/** La maniobra de las islas en curso (la vuelta o la vertical), para su sonido (systems/piruetas_son.js). */
export const maniobraEnCurso = () => enPasillo() && P3.man ? { id: P3.man.k, t: P3.man.t, dur: P3.man.dur } : null;
export const fuegoBuque = () => enPasillo() && !I.mar && teatro.fuegoCerca();
export const soltarManDz = () => { manDzV = 0; };
export const manDz = () => (enPasillo() ? manDzV : 0);
/** El combo `seq` (game.js `combo`): true si arranco una maniobra de las islas, false si la consume sin hacer nada,
 *  null si no es de las islas (sigue el pasillo). `puede(id)` = si el avion la hace (data/perfiles.js). */
export function maniobra(seq, puede) {
  if (!enPasillo() || !I.puesto) return null;
  const s = seq.toLowerCase();
  // CORTAR LA VERTICAL: dos toques al reves (↓↓ la de arriba, ↑↑ la de abajo) — empieza a soltarla (la rampa de salida)
  { const M = P3.man;
    if (M && M.k === 'vertical' && seq.length === 2 && s === (M.dir > 0 ? 'dd' : 'uu')) {
      if (M.dur > M.t + ENTRA_V) M.dur = Math.max(M.t + ENTRA_V, ENTRA_V * 2);
      return true;
    } }
  if (s === 'duu' || s === 'udd') return false;        // (el POP-UP y el SPLIT-S del pasillo: aca son las de abajo)
  const d = MAN[s];
  if (!d) return null;
  if (P3.man || run.mv || !puede(d.avion)) return false;
  if (d.k === 'vuelta' && d.sube < 0 && plane.y < d.h + MAN_PISO) return false;   // (abajo no hay lugar)
  if (d.k === 'vertical' && d.dir < 0 && plane.y < MAN_PISO + 25) return false;
  const dur = d.k === 'vuelta' ? (d.sube < 0 ? VUELTA.ROLA : 0) + VUELTA.CABECEA + (d.sube > 0 ? VUELTA.ENDEREZA : 0) : d.dur;
  P3.man = { ...d, dur, t: 0, yaw0: P3.yaw, y0: plane.y, lado: Math.random() < 0.5 ? -1 : 1, tonel: 0 };
  cartel(T('man_' + d.k + (d.k === 'vuelta' ? (d.sube > 0 ? '_arriba' : '_abajo') : (d.dir > 0 ? '_arriba' : '_abajo'))), P.accent);
  return true;
}
const suave = x => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
/** Suelta la pose que puso la maniobra (el pasillo la limpia solo al terminar sus piruetas; esta no es de el). */
function soltarPose() {
  run.mvMortal = 0; run.mvGiro = 0; run.mvCobra = 0; run.mvTonelV = null;
  P3.manPitch = 0; P3.manRoll = 0;
}
/** Un cuadro de la maniobra en curso: corre el rumbo, la altura y la pose; devuelve { rumbo, avanza } o null. */
function pasoManiobra(dt, dtM = dt) {   // `dt` el del avion, `dtM` el del mundo (lo que avanza sobre el mapa)
  const M = P3.man;
  P3.manPitch = 0; P3.manRoll = 0;
  if (!M) { manDzV += (0 - manDzV) * Math.min(1, dt * 3); return null; }
  if (S.state !== 'play') { P3.man = null; soltarPose(); return null; }
  M.t += dt;
  let out;
  if (M.k === 'vuelta') {
    // SIN FRENARSE EN EL AIRE (21/11, el autor: "la pirueta para atras esta genial pero por 1 o 2 s se siente como si se
    // FRENARA en el aire; mientras sucede quiza convenga mantener girando la camara hacia la nueva cola"): la camara ya
    // no espera quieta a la trompa y despues salta — gira DE CORRIDO mientras la trompa pasa (arranca suave, termina
    // detras de la nueva cola cuando la vuelta llega a la trompa al jugador), y el avion SIGUE ANDANDO: la velocidad se
    // reparte en la vuelta (adelante al subir, nada en la vertical, para atras al pasarla), sin el frenazo de antes.
    const V = VUELTA, abajo = M.sube < 0;
    plane.vx = 0; P3.giro = 0;   // (lo de costado no se acumula durante la vuelta: al salir viraba solo)
    const t0 = abajo ? V.ROLA : 0, t1 = t0 + V.CABECEA;
    let g = 0, giro = abajo ? Math.PI : 0, avanza = 1;
    P3.giro = 0;
    if (M.t < t0) {
      // LA DE ABAJO ROLA PANZA ARRIBA primero (sin cabecear)
      giro = Math.PI * suave(M.t / V.ROLA);
      P3.yaw = M.yaw0;
    } else if (M.t < t1) {
      // LA TROMPA SUBE (o, invertido, BAJA) mientras la camara gira hacia la nueva cola
      const x = (M.t - t0) / V.CABECEA;
      const gv = V.TOPE * (1 - (1 - x) * (1 - x));     // la vuelta: rapido al arrancar, despacio llegando
      const e = suave((x - 0.12) / 0.88);               // la camara, de corrido
      g = gv * (1 - e);                                 // la pose, relativa a la camara que gira
      giro += Math.PI * e;
      P3.yaw = M.yaw0 + Math.PI * e * M.lado;
      // el avance va por la vuelta, en el rumbo de entrada: cos(vuelta) — adelante, cero en la vertical, atras al pasarla
      const v = run.spd * U * VEL_MAPA * dtM, c = Math.cos(gv * Math.PI / 180);
      P3.x += Math.sin(M.yaw0) * v * c; P3.z -= Math.cos(M.yaw0) * v * c;
      avanza = 0;
      M.gv = gv;
    } else {
      // LA DE ARRIBA quedo panza arriba (visto de atras): ENDEREZA rolando, ya andando en el rumbo nuevo
      const e = suave((M.t - t1) / V.ENDEREZA);
      giro = Math.PI + Math.PI * e;
      P3.yaw = M.yaw0 + Math.PI * M.lado;
      avanza = 1;
      M.gv = V.TOPE;
    }
    // la altura sigue a la vuelta y queda arriba (o abajo) al girar la camara
    const k = M.t < t0 ? 0 : M.t < t1 ? (1 - Math.cos((M.gv || 0) * Math.PI / 180)) / 2 : 1;
    plane.y = M.y0 + M.sube * M.h * Math.min(1, k * 1.0);
    plane.vy = 0;
    run.mvMortal = g > 0.5 ? g : 0;
    run.mvGiro = (giro % (Math.PI * 2)) * M.lado;
    run.mvCobra = 0;
    // (la malla 3D: el cabeceo y el alabeo aproximados)
    P3.manPitch = M.sube * Math.sin(Math.min(Math.PI, g * Math.PI / 180)) * 1.35;
    P3.manRoll = giro * M.lado;
    out = { rumbo: true, avanza };
  } else {
    // VERTICAL: planta la trompa en ENTRA_V s, sube (o baja) derecho y la suelta al final
    const u = Math.min(1, M.t / M.dur);
    const sube = suave(M.t / ENTRA_V) * (1 - suave((M.t - (M.dur - ENTRA_V)) / ENTRA_V));
    plane.y += M.dir * M.v * sube * dt; plane.vy = 0;
    P3.manPitch = M.dir * 1.4 * sube;
    out = { rumbo: false, avanza: 1 - 0.75 * sube };
    // la pose: la cobra plantada (arriba: tal cual, lejos; abajo: girada 180° —trompa abajo, panza a la camara—)
    run.mvCobra = sube;
    run.mvGiro = M.dir < 0 ? Math.PI * sube * M.lado : 0;
    run.mvMortal = 0;
    // Q/E: GIRA SOBRE SU EJE. Se toma la velocidad del giro libre (core/horizon.js) y el giro libre queda en cero:
    // el avion no se tuerce en pantalla, rota. Al soltar la vertical vuelve a la panza por el camino corto.
    if (sube > (M.dir > 0 ? 0.85 : 0.5)) M.tonel += (run.freeRollV || 0) * dt * 180 / Math.PI;
    else M.tonel -= M.tonel * Math.min(1, dt * 10);
    M.tonel = ((M.tonel % 360) + 540) % 360 - 180;
    run.freeRoll = 0;
    // (la hoja del tonel vertical, sheet6: 0° = el LOMO a la camara, como la cobra de la G; 180° = la PANZA, la picada)
    const plantada = M.dir > 0 ? sube > 0.85 : sube > 0.5;
    run.mvTonelV = plantada ? (M.tonel + (M.dir > 0 ? 0 : 180) + 360) % 360 : null;
    manDzV = M.dir > 0 ? LEJOS * sube : 0;
    // la picada saca sola antes del suelo
    if (M.dir < 0 && plane.y < MAN_PISO + (P3.g > 0.3 ? 15 : 0)) { P3.man = null; soltarPose(); plane.vy = 12; return out; }
    if (u >= 1) { P3.man = null; soltarPose(); return out; }
    return out;
  }
  if (M.t >= M.dur) { P3.man = null; soltarPose(); }
  return out;
}

/** El clima de ahora (systems/islas/clima.js) para game.js: la lluvia, la nieve y la tormenta del pasillo. */
export const climaAhora = () => (enPasillo() && I.puesto ? clima.ahora() : null);
/** EL CLIMA DESDE LA PAUSA (20/11): su nombre y el que sigue (◄ ►), puesto de una (sin mezcla: se elige para verlo). */
export const climaNombre = () => { const c = clima.ahora(); return c ? (getLang() === 'en' ? c.en : c.n) : ''; };
export function climaPaso(dir) {
  const c = clima.ahora(); if (!c) return;
  const i = CLIMAS.findIndex(x => x.id === c.id), j = ((i + dir) % CLIMAS.length + CLIMAS.length) % CLIMAS.length;
  clima.arrancar(CLIMAS[j].id);
}
/** LA TEMPERATURA EXTERIOR (°C) donde esta el avion: la del clima al nivel del mar, menos GRADIENTE cada 1000 m;
 *  y el hielo juntado (0..1). La muestra el reloj de temperatura del tablero (render/hud.js). */
export function temperatura() {
  const c = clima.ahora();
  if (!enPasillo() || !c) return null;
  const alto = P3.g + Math.max(plane.y, 0);
  return { c: c.temp - GRADIENTE * alto / 1000, hielo: run.hielo || 0, canon: run.frioCanon || 0 };
}

/** LAS ZONAS DE RADAR, en carteles (teatro.js `zona` y sus eventos): entrar a una, que te vean, que vengan. */
function avisosRadar(dt) {
  for (const e of teatro.tomarEventos()) {
    if (e.k === 'zona_gb') cartel(T('islasZonaGb'), P.warn, T('islasZonaGbSub'));
    else if (e.k === 'zona_arg') I.argCartel = 0;
    else if (e.k === 'se_van') cartel(T('islasSeVan'), P.accent, T('islasSeVanSub'));
    else if (e.k === 'encima') cartel(T('islasEncima'), P.warn, T('islasEncimaSub'));
    else if (e.k === 'bajado') { cartel(T('islasBajado'), P.accent); run.score += 1500; }
    // LOS PUNTOS DEL SOBREVUELO (data/islas_teatro.js PUNTOS): lo britanico suma, lo nuestro resta; un cartelito que
    // junta lo de los ultimos segundos
    else if (e.k === 'destruido' && I.libre) {
      const n = e.bando === 'arg' ? FUEGO_AMIGO : PUNTOS[e.tipo] || 300;
      run.score = Math.max(0, run.score + n);
    }
    // (que la PAC salio a buscarte lo sabes solo si nuestro radar la ve)
    // LE DISTE A (21/11, el autor: "no sabemos que barco es, pero cuando impactamos que aparezca un toast arriba que
    // diga LE DISTE A SHEFFIELD"): el nombre recien aca; si era nuestro, se sabe tarde
    else if (e.k === 'le_diste') {
      const amigo = e.bando === 'arg';
      if (!amigo && ['rebota', 'atraviesa', 'queda'].includes(e.res)) I.tutNoEst = true;   // (la charla del tutorial)
      const sub = amigo ? T('islasEraNuestro') : T('islasGolpe_' + e.res, { d: e.dano || 0 });
      cartel(T(e.res === 'cerca' ? 'islasCasiA' : 'islasLeDiste', { n: buqueTx(tx(e.n)) }), amigo ? P.warn : e.res === 'detona' || e.res === 'exocet_hunde' ? '#7fe07a' : P.accent, sub, { alerta: e.res !== 'balas' && e.res !== 'cerca' });
      if (!amigo && e.res !== 'balas' && e.res !== 'cerca') run.score += e.res === 'detona' || e.res === 'exocet_hunde' ? 6000 : 800;
    }
    else if (e.k === 'hundido') cartel(T('islasHundido', { n: buqueTx(tx(e.n)) }), e.bando === 'arg' ? P.warn : '#7fe07a', e.bando === 'arg' ? T('islasEraNuestro') : null, { alerta: true });
    else if (e.k === 'fuego_amigo') cartel(T('islasFuegoAmigo'), P.warn, T('islasFuegoAmigoSub', { n: buqueTx(tx(e.n)) }), { alerta: true });
    else if (e.k === 'vienen' && e.avisa) cartel(T('islasVienen'), P.warn, T('islasVienenSub', { d: (e.d / 1000).toFixed(0) }));
  }
  // (los puntos ya no salen como cartel: suben al marcador de arriba — render/hud.js `ptsEn`, 23/11)
  // ZONA DE RADAR ARGENTINO (21/11, el autor): un cartel de 3 s al entrar, en el celeste del radar propio; despues
  // lo dice la placa del radar del tablero, en azul (hud.js `drawAlerta`)
  if (I.argCartel != null) {
    I.argCartel += dt;
    const on = I.argCartel < 3 - 1 - 0.28 && !!teatro.zona().arg;   // (al soltarlo queda 1 s y sale en 0,28)
    cartelSostenido('zona_arg', on, T('islasZonaArg'), '#8fc8ec');
    if (!on) I.argCartel = null;
  }
  // (que te VE ya no lleva cartel propio: lo dicen la barra, el velo verde y las balizas del pasillo)
}

/** LA CHANCHA EN EL MAPA, para la vista de arriba (en las del pasillo la dibuja el pasillo): el Hercules donde
 *  esta en el carril, puesto sobre el mapa, o null. */
export function chanchaEnMapa() {
  const c = chancha.snapshot();
  if (!enPasillo() || !c || c.fase === 'eta') return null;
  const o = {};
  aMundo(c.x, 0, c.z, o);
  return { x: o.x, y: P3.g + c.y, z: o.z, yaw: P3.yaw };
}

/** LAS REDES DE RADAR, para radar3d.js: los radares, en cual zona estas, y la altura desde la que te ven. */
export const radaresEscena = () => (enPasillo() && I.puesto ? { lista: teatro.radares(), zona: teatro.zona(), alt: RADAR_BAJO } : null);

/** LA RED DEL RADAR EN LAS VISTAS DEL PASILLO (20/11, el autor: "igual que en pasillo, saliendo desde el centro
 *  de donde este"): la del radar en cuya zona estas, radial —anillos alrededor del radar y rayos que salen de el—,
 *  RADAR_BAJO metros sobre el relieve, con ondas que nacen en el centro. Solo cerca tuyo (se apaga a RED_LEJOS).
 *  Devuelve los tramos YA PROYECTADOS (pixeles) con su alfa: los dibuja render/islas_radar.js. (Desde arriba la
 *  dibuja radar3d.js: en estas vistas el mar del pasillo va encima del 3D.) */
const RED_OUT = [];   // (21/12) la salida de redRadar, reusada: la dibuja render/islas_radar.js en el mismo cuadro
const RED_P = { x: 0, y: 0, k: 0 }, RED_IZQ = camara.RENDER_X - 4, RED_DER = camara.RENDER_X + camara.RENDER_W + 4, RED_PIE = camara.RENDER_Y + camara.RENDER_H + 4;   // (el lienzo con margen de camara.js: con el cuadro girado, no se ve mas que eso)
const RED_ANILLO = 400, RED_PASO = 120, RED_RAYOS = 96, RED_LEJOS = 4500, RED_CERCA = 1200, ONDA_V = 2500, ONDA_CADA = 5000;
export function redRadar(t) {
  if (!vistaPasillo() || !I.puesto || I.rueda) return null;   // (rodando en la pista, no)
  const z = teatro.zona();
  const r = teatro.radares().find(q => q.n === z.red);   // (teatro.js: encima del radar, o recien entrado a la nuestra)
  if (!r) return null;
  const pz = enCabina() ? CABINA.PZ : CABINA.PZ_AFUERA, sy = Math.sin(P3.yaw), cy = Math.cos(P3.yaw);
  // (21/12, RENDIMIENTO: sin un objeto por punto ni por alfa; el arreglo de salida se reusa) — LA MISMA CUENTA, en el
  // mismo orden: el punto anterior vive en variables sueltas (pv = no hay) y el actual en qx/qy/qrc/qd
  const out = RED_OUT; out.length = 0;
  let pv = false, px = 0, prc = 0, pd = 0, qx = 0, qrc = 0, qd = 0;
  let pa = 0, pb = 0, pc = 0, py = NaN, qa = 0, qb = 0, qc = 0;   // (de cada punto: su x y su z en el mapa y su distancia adelante; `py`, su altura en pantalla si ya se hizo)
  const pto = (x, zz) => {
    const dx = x - P3.x, dz = zz - P3.z, d = sy * dx - cy * dz;
    if (d < 4) return false;
    qx = projEn(RED_P, plane.x + cy * dx + sy * dz, 0, d + pz).x; qrc = Math.hypot(x - r.x, zz - r.z); qd = Math.hypot(dx, dz);
    qa = x; qb = zz; qc = d + pz;
    return true;
  };
  // (23/12, OPTIMIZACION punto 8) LA ALTURA SE BUSCA DESPUES: es lo caro (leer el relieve), y el costado de la pantalla en que cae un punto no depende de ella.
  // El tramo que tiene las dos puntas afuera del mismo lado no se ve nunca (RED_IZQ, RED_DER): ni se mide ni se dibuja
  const alto = (x, zz, c) => projEn(RED_P, 0, Math.max(mundo.sueloH(x, zz), 0) + RADAR_BAJO - P3.g, c).y;
  // el tramo del punto anterior al actual, con el alfa del ANTERIOR (como antes: `alfa(a)`)
  const tramo = () => {
    if ((px < RED_IZQ && qx < RED_IZQ) || (px > RED_DER && qx > RED_DER)) return NaN;
    const lejos = 1 - Math.max(0, Math.min(1, (pd - RED_CERCA) / (RED_LEJOS - RED_CERCA)));
    const dd = (((prc - t * ONDA_V) % ONDA_CADA) + ONDA_CADA) % ONDA_CADA;
    const onda = Math.exp(-dd * dd / 90000) + Math.exp(-(ONDA_CADA - dd) * (ONDA_CADA - dd) / 90000);
    const borde = prc > r.r - 400 ? 1 : 0;
    const a = lejos * Math.min(1, 0.55 + 0.9 * onda + 0.6 * borde);
    if (!(a > 0.02)) return NaN;
    const y0 = py === py ? py : alto(pa, pb, pc), y1 = alto(qa, qb, qc);
    if (!(y0 > RED_PIE && y1 > RED_PIE)) out.push(px, y0, qx, y1, a, onda);
    return y1;
  };
  // un paso del recorrido: el punto nuevo, cortado si cae lejos; si hay anterior, el tramo; y el nuevo pasa a anterior
  const paso = (x, zz) => {
    const hay = pto(x, zz);
    if (hay && qd > RED_LEJOS) { pv = false; return; }
    const y = hay && pv ? tramo() : NaN;
    pv = hay; if (hay) { px = qx; py = y; pa = qa; pb = qb; pc = qc; prc = qrc; pd = qd; }
  };
  const D = Math.hypot(P3.x - r.x, P3.z - r.z), th = Math.atan2(P3.z - r.z, P3.x - r.x);
  // los ANILLOS cerca tuyo
  for (let d = RED_ANILLO; d <= r.r; d += RED_ANILLO) {
    if (Math.abs(d - D) > RED_LEJOS) continue;
    const half = Math.min(Math.PI, RED_LEJOS / Math.max(d, 1) * 1.2), pasoA = RED_PASO / d;
    pv = false;
    for (let a = th - half; a <= th + half; a += pasoA) paso(r.x + Math.cos(a) * d, r.z + Math.sin(a) * d);
  }
  // los RAYOS que salen del centro
  for (let k = 0; k < RED_RAYOS; k++) {
    const a = k / RED_RAYOS * 2 * Math.PI, c = Math.cos(a), sn = Math.sin(a);
    // (donde el rayo pasa mas cerca tuyo, y de ahi para los dos lados)
    const along = (P3.x - r.x) * c + (P3.z - r.z) * sn, perp = Math.abs(-(P3.x - r.x) * sn + (P3.z - r.z) * c);
    if (perp > RED_LEJOS || along < -RED_LEJOS) continue;
    pv = false;
    for (let d = Math.max(0, along - RED_LEJOS); d <= Math.min(r.r, along + RED_LEJOS); d += RED_PASO) paso(r.x + c * d, r.z + sn * d);
  }
  return { tramos: out, bando: r.bando, visto: z.visto };
}

/** Adentro de la zona de un radar britanico (el alcance del radar del pasillo, flight.js / game.js). */
export const radarZonaGb = () => enPasillo() && I.puesto && !!teatro.zona().gb;
/** Adentro de la zona de NUESTRO radar (y fuera de la de ellos): la placa del radar del tablero, en azul. */
/** La zona en la que estas para la EYECCION: 'gb' (radar britanico), 'arg' (el nuestro) o 'neutral'. */
export const zonaBando = () => { const z = teatro.zona(); return z.gb ? 'gb' : z.arg ? 'arg' : 'neutral'; };
export const radarZonaArg = () => enPasillo() && I.puesto && !!teatro.zona().arg && !teatro.zona().gb;

/** LO QUE PASA EN LAS ISLAS, para la charla del tutorial (24/12, data/tutorial.js `charla`). Los dos sucesos de la bomba se leen una vez. */
const CHARLA_BUQUE = 6000, CHARLA_PISTA = 2500, CHARLA_LEJOS = 5000;   // m
export function paraCharla() {
  if (!enPasillo() || !I.puesto) return null;
  const m = teatro.misilCerca(P3.x, P3.z, CHARLA_BUQUE), d = I.pista ? Math.hypot(P3.x - I.pista.x, P3.z - I.pista.z) : 1e9;
  if (d > CHARLA_LEJOS) I.tutLejos = true;
  const encima = harriers.cazando(), vienen = teatro.vienen(), o = { tierra: P3.g > 0.3, cat: m === 'cat', wolf: m === 'wolf', encima, vienen,
    trabada: !!I.tutTraba, noEstallo: !!I.tutNoEst, pista: !!I.tutLejos && d < CHARLA_PISTA, peligro: encima || vienen || !!m };
  I.tutTraba = I.tutNoEst = false;
  return o;
}

/** El avion esta sobre tierra (la eyeccion: caes entre los tuyos o al agua). */
export const sobreTierra = () => enPasillo() && P3.g > 0.3;

/** La altura trabada desde arriba (el candado del altimetro, render/hud.js). */
export const altFija = () => enPasillo() && P3.altFija !== null;

/** Donde esta el avion en el mapa (x, z), su rumbo y el suelo bajo el: lo lee la camara del pasillo. */
/** Lo mas alto del suelo a `d1`..`d2` m DETRAS del avion, medido desde el suelo de abajo suyo (la camara de la eyeccion). */
export const sueloDetras = (d1, d2) => {
  const sy = Math.sin(P3.yaw), cy = Math.cos(P3.yaw), h = d => Math.max(mundo.sueloH(P3.x - sy * d, P3.z + cy * d), 0);
  return Math.max(h(d1), h((d1 + d2) / 2), h(d2)) - P3.g;
};
export const marco = () => ({ x: P3.x, z: P3.z, yaw: P3.yaw, g: P3.g });

/** El avion del pasillo puesto en el mapa, con la forma que lee la escena 3D (la del arena). */
export function estadoA() {
  if (!enPasillo() || !mundo.listo() || !I.puesto) return null;
  const sp = Math.max(1, run.spd * U * VEL_MAPA);
  const pitch = P3.manPitch ? P3.manPitch : Math.atan2(plane.vy, sp) * 0.8 + plane.pitch * 0.12;
  // el ALABEO: el del pasillo, el giro de las piruetas y EL ROLIDO SOBRE SU EJE (Q/E, flechas, stick
  // derecho: `run.freeRoll`, que en el pasillo rola el dibujo y el horizonte)
  const roll = Math.max(-1, Math.min(1, plane.bank)) * BANK_FULL + (run.mvRoll || 0) + (run.freeRoll || 0) + (P3.manRoll || 0);
  const f = forward(P3.yaw, pitch);
  const A = P3.A || (P3.A = { pos: { x: 0, y: 0, z: 0 } });
  A.pos.x = P3.x; A.pos.y = P3.g + Math.max(plane.y, 0.3); A.pos.z = P3.z;
  A.yaw = P3.yaw; A.pitch = pitch; A.roll = roll; A.fwd = f; A.vel = f; A.spd = sp; A.t = run.t;
  A.turbo = P3.turbo; A.motor = run.fuel > 0 ? 1 : 0; A.pirueta = !!run.mv;   // (los vortices: fuertes en la pirueta)
  return A;
}

/** Un punto del CARRIL del pasillo (x de costado, y sobre el suelo, z de profundidad delante de la camara)
 *  puesto en el mapa: el carril va pegado al avion y mira para donde mira el avion. */
export function aMundo(x, y, z, out) {
  const pz = enCabina() ? CABINA.PZ : CABINA.PZ_AFUERA;
  // (1:1, en el mismo marco que la camara del pasillo: asi lo que se dibuja en 3D cae donde lo pone `proj`)
  const d = z - pz, l = x - plane.x, sy = Math.sin(P3.yaw), cy = Math.cos(P3.yaw);
  out.x = P3.x + sy * d + cy * l; out.z = P3.z - cy * d + sy * l;
  out.y = Math.max(mundo.sueloH(out.x, out.z), 0) + y;
  return out;
}

/** LOS PROYECTILES DEL PASILLO en el mapa (19/11: "los misiles no se ven"): las balas propias, los misiles
 *  enemigos (con las trazadoras) y los propios. Cada uno con su punto y el de su estela (de donde viene). */
const PROY = [];
const ESTELA_N = 28;          // cuadros de estela de un misil (~0,5 s)
export function proyectiles() {
  PROY.length = 0;
  if (!enPasillo() || !I.puesto) return PROY;
  const add = (o, k, dz) => {
    if (o.done || o.x == null || o.z == null) return;
    if (k === 'bala') return addBala(o);
    const p = aMundo(o.x, o.y || 0, o.z, {}), c = aMundo(o.x - Math.sin(o.desv || 0) * dz, o.y || 0, o.z + Math.cos(o.desv || 0) * dz, {});
    // LA ESTELA DE LOS MISILES: por donde PASO en el mapa (no en el carril, que gira con el avion)
    let h = null;
    if (k === 'misil' || k === 'propio') {
      h = o.__islasH || (o.__islasH = []);
      h.push(p); if (h.length > ESTELA_N) h.shift();
    }
    PROY.push({ k, p, c, h, L: k === 'misil' ? estelaCarril(o) : null, nace: !(o.atras > 0) });   // (`nace`: salio aca, no a mitad de vuelo)
  };
  for (const b of bullets) add(b, 'bala', -6);
  for (const m of missiles) add(m, m.tracer ? 'traza' : 'misil', 14);
  for (const m of pmissiles) {
    // LA BOMBA, sobre el mapa (objetivo.js la sigue desde que se suelta) y con su SOMBRA (abajo)
    const b = objetivo.posBomba(m);
    if (b) { PROY.push({ k: 'bomba', p: { x: b.x, y: b.alto, z: b.z }, s: { x: b.x, y: b.suelo + 0.3, z: b.z }, alto: b.alto - b.suelo }); continue; }
    add(m, 'propio', -14);
  }
  return PROY;
}
// LA ESTELA DEL MISIL ENEMIGO, EN EL CARRIL (21/11, el autor: "los misiles que salen de los barcos: no queda claro adonde
// tiran"). El misil del pasillo vive en el carril, que gira con el avion: anotada en el MAPA (`__islasH`, las bocanadas de
// proyectiles3d.js) su estela barria el agua como un faro en cada viraje y no se leia ni de donde venia ni adonde iba.
// Esta se anota EN EL CARRIL (profundidad de mundo: z + run.dist, como la del Sea Wolf del pasillo) y se pasa al mapa
// cada cuadro: es siempre una raya de humo recta desde donde salio hasta la cabeza, apuntandote. Al nacer se le SIEMBRA
// el tramo hasta el que lo tiro (teatro.js `atras`, hasta SEMBRAR_MAX m): asi se ve que salio de ese buque.
const ESTELA_VIDA = 3.2;      // s que dura una bocanada de la estela
const ESTELA_PASO = 9;        // m entre bocanadas
const SEMBRAR_MAX = 1500, SEMBRAR_PASO = 30;   // el tramo sembrado hasta el que lo tiro (m)
function estelaCarril(o) {
  const pz = enCabina() ? CABINA.PZ : CABINA.PZ_AFUERA, t = run.t, zw = o.z + run.dist;
  let e = o.__islasL;
  if (!e) {
    e = o.__islasL = [];
    const a = Math.min(SEMBRAR_MAX, o.atras || 0), lx = o.x - plane.x, dz = Math.max(1, o.z - pz), n = Math.hypot(lx, dz);
    // (hacia atras en la linea del misil a vos: el que lo tiro esta ahi; lo mas lejano, mas viejo — se apaga antes)
    for (let k = a; k > 0; k -= SEMBRAR_PASO) e.push({ x: o.x + lx / n * k, y: o.y, zw: zw + dz / n * k, t: t - ESTELA_VIDA * 0.55 * k / a });
  }
  const u = e[e.length - 1];
  if (!u || Math.hypot(o.x - u.x, o.y - u.y, zw - u.zw) > ESTELA_PASO) e.push({ x: o.x, y: o.y || 0, zw, t });
  while (e.length && t - e[0].t > ESTELA_VIDA) e.shift();
  return e.map(q => { const w = aMundo(q.x, q.y, q.zw - run.dist, {}); w.u = Math.max(0, (t - q.t) / ESTELA_VIDA); return w; });
}
// LAS BALAS DERECHO (19/11, el autor: "que el avion dispare derecho"): el carril gira con el avion, y una bala
// dibujada en el carril se iba con el en cada viraje (desde arriba, un abanico). Ahora cada bala se ANCLA al mapa
// la primera vez que se la ve —punto y rumbo de salida— y avanza lo que avanza en el carril mas lo que avanzo el
// avion (P3.od). El pasillo la sigue chocando en su carril: esto es solo donde se dibuja.
function addBala(o) {
  let a = o.__islasB;
  if (!a) {
    const p0 = aMundo(o.x, o.y || 0, o.z, {});
    a = o.__islasB = { x: p0.x, z: p0.z, dx: Math.sin(P3.yaw), dz: -Math.cos(P3.yaw), zp: o.z, xp: o.x, od: P3.od };
  }
  const adv = (o.z - a.zp) + (P3.od - a.od), lat = o.x - a.xp;
  a.x += a.dx * adv - a.dz * lat; a.z += a.dz * adv + a.dx * lat;
  a.zp = o.z; a.xp = o.x; a.od = P3.od;
  a.y = P3.g + (o.yLibre !== undefined ? o.yLibre : o.y || 0);   // (a la altura del avion: el mismo suelo que `estadoA`; sin el piso plano del carril)
  if (o.enOla) return;                  // (la que ya pego en el suelo o en el agua: `balasAlSuelo`)
  const y = a.y;
  PROY.push({ k: 'bala', p: { x: a.x, y, z: a.z }, c: { x: a.x + a.dx * 6, y, z: a.z + a.dz * 6 }, h: null });
}
/** TUS TIROS CONTRA EL MAPA (24/12, el autor: "lo mismo para la tierra, contra todo lo que sea tierra o montaña, tanto en isla como en pasillo"): el
 *  carril los juzgaba contra un piso plano y el relieve los dejaba pasar. Se recorre lo que avanzo cada uno desde el cuadro anterior contra la altura del
 *  mapa: donde entra, tierra; donde no hay tierra y llega al cero, agua. Solo se ve: lo que pega (teatro.js, harriers.js) no cambia. */
const TIRO_PASO = 5;
function balasAlSuelo() {
  for (const b of bullets) {
    const a = b.__islasB; if (!a || b.done || b.enOla || a.y === undefined) continue;
    const x0 = a.vx === undefined ? a.x : a.vx, z0 = a.vz === undefined ? a.z : a.vz, y0 = a.vy === undefined ? a.y : a.vy;
    const n = Math.max(1, Math.min(12, Math.ceil(Math.hypot(a.x - x0, a.z - z0) / TIRO_PASO)));
    for (let i = 1; i <= n; i++) {
      const u = i / n, x = x0 + (a.x - x0) * u, z = z0 + (a.z - z0) * u, y = y0 + (a.y - y0) * u, h = mundo.sueloH(x, z);
      if (y > Math.max(h, 0.3)) continue;
      b.enOla = true;
      if (h > 0.3) estallido(x, h + 0.2, z, 1, 'terrones', a.dx * 30, a.dz * 30); else { estallido(x, 0, z, 1, 'gotas'); balaAlAgua(b.z, 0.6); }
      break;
    }
    a.vx = a.x; a.vz = a.z; a.vy = a.y;
  }
}
/** EL ARO DE LA CAIDA EN EL SUELO (27/11, el autor: "no es claro como apuntar con la caida en ISLAS… marcar LITERALMENTE UN
 *  CIRCULO EN EL SUELO que es donde deberia caer, y a una altura minima para que la espoleta funcione"): game.js le pasa el
 *  final de la caida (en el carril) y si llegaria ARMADA; aca se pone en el mapa, apoyado en el relieve. */
// (28/11, el autor: "en islas no queda claro donde va a caer la bomba con la mira"): el final de la caida del pasillo es
// contra un piso PLANO a la altura del suelo de abajo del avion, pero la bomba de las islas pega contra el RELIEVE
// (objetivo.js `paso`: altura P3.g + y contra sueloH). En las sierras el aro caia lejos de donde pegaba: ahora se recorre
// la caida punto por punto y el aro va donde la cruza el relieve, como la cuenta de la bomba de verdad
let ARO = null;
const _aro = {};
// Devuelve la caida RECORTADA donde pega (en el marco del pasillo), para que la curva y el aro blanco de la mira
// (render/trayectoria.js) terminen en el mismo lugar que el aro del suelo — antes eran dos marcas en dos lugares
// (25/12) …y LA MIRA DEL PASILLO sobre las bases y los buques: `miraBomba()` dice si soltar ahora pega (mira.js). El aro del suelo lleva su color:
// antes era ambar o rojo segun la espoleta, pero en las islas la espoleta no se mira y la bomba baja pega igual
let MB = { est: 0, blanco: null, falta: 0 };
const MIRA_LEJOS = 1500, MIRA_PREVIA = 2.5;   // m a la redonda que se miran · s antes de la ventana en que se avisa (el BL.PREVIA_S del buque del pasillo)
export function aroBomba(tr) {
  MB = { est: 0, blanco: null, falta: 0 };
  if (!tr || !enPasillo() || !I.puesto) { ARO = null; return tr; }
  let hit = null, out = tr; const camino = [];
  const pts = tr.pts || [];
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k];
    aMundo(p.x, 0, p.z, _aro); camino.push({ x: _aro.x, z: _aro.z, alto: P3.g + p.y });
    if (P3.g + p.y <= (_aro.y > 0.3 ? _aro.y + 0.3 : 1)) {   // (la tierra o el agua, como objetivo.js `paso`)
      hit = { x: _aro.x, y: _aro.y, z: _aro.z };
      out = { ...tr, pts: pts.slice(0, k + 1), fin: { x: p.x, y: _aro.y - P3.g, z: p.z }, buque: false };
      break;
    }
  }
  if (!hit) {
    if (!tr.fin) { ARO = null; return tr; }
    aMundo(tr.fin.x, 0, tr.fin.z, _aro); hit = { x: _aro.x, y: _aro.y, z: _aro.z };
    camino.push({ x: _aro.x, z: _aro.z, alto: P3.g + tr.fin.y });
  }
  const O = objetivo.paraMira(), blancos = teatro.paraMira(hit.x, hit.z, MIRA_LEJOS); if (O) blancos.push(O);
  MB = medir({ camino, yaw: P3.yaw, piso: -1e9, previa: MIRA_PREVIA * run.spd, blancos, sueloH: mundo.sueloH });
  ARO = { x: hit.x, y: hit.y + 0.4, z: hit.z, est: MB.est };
  return out;
}
// (en las vistas del pasillo el aro ya lo dibuja la curva, render/mira_bombardeo.js: el del mapa es para la de arriba)
export const aro = () => (enPasillo() && !vistaPasillo() ? ARO : null);
/** La mira de la bomba: { est: 0 | 1 | 2, falta (m), punto } — `punto` { x, y, z } es el blanco en el carril, para `proj`, o null. */
export function miraBomba() {
  const b = MB.blanco; if (!b || !vistaPasillo()) return { est: MB.est, falta: MB.falta, punto: null };
  const pz = enCabina() ? CABINA.PZ : CABINA.PZ_AFUERA, dx = b.x - P3.x, dz = b.z - P3.z, sy = Math.sin(P3.yaw), cy = Math.cos(P3.yaw), d = sy * dx - cy * dz;
  return { est: MB.est, falta: MB.falta, base: b.tipo === 'base', punto: d < 20 ? null : { x: plane.x + cy * dx + sy * dz, y: b.y - P3.g + b.h * 0.4, z: d + pz } };
}
/** LA MIRA de la vista de arriba: adelante del avion, en su rumbo (la dibuja proyectiles3d.js). */
// (a una distancia que va con el zoom, `d`: asi cae siempre en el mismo lugar de la pantalla, arriba del avion)
export function mira(d = 60) {
  if (!enPasillo() || !I.puesto || P3.muerto) return null;
  return { x: P3.x + Math.sin(P3.yaw) * d, y: P3.g + Math.max(plane.y, 0.3), z: P3.z - Math.cos(P3.yaw) * d, yaw: P3.yaw };
}

/** La vista de arriba y su zoom (camara.js ZOOMS): [+] / [-]. */
export const vistaArriba = () => camara.vista() === camara.ARRIBA;
export const zoom = dir => camara.zoom(dir);

/** LAS VISTAS: la tecla de camara (camara.js `siguiente`). La vista nueva, o null si no hay otra. */
export function cambiarVista() {
  const v = camara.siguiente();
  if (v !== null) cabina.on = false;
  return v;
}

/** LA CABINA, EN CONSTRUCCION (22/12, el autor: "qe sea una tecla rara del teclado nomas"): [F9] entra y sale; al salir vuelve a la
 *  vista de antes. Sin cartel ni mencion en ningun lado. En la cabina, la del PASILLO con su HUD (game.js `enCabina`). */
let antesDeCabina = camara.ATRAS;
export function cabinaOculta() {
  if (camara.vista() === camara.CABINA) camara.ir(antesDeCabina);
  else { antesDeCabina = camara.vista(); camara.ir(camara.CABINA); }
  cabina.on = camara.vista() === camara.CABINA;
}

/** Morir o eyectarse en la cabina: la camara sale a la de atras (con su viaje). */
export function vistaAtras() { camara.ir(camara.ATRAS); cabina.on = false; }
/** Cada corrida y cada avion nuevo arrancan AFUERA: nadie queda en la cabina sin haber apretado la tecla. */
/** …salvo que en OPCIONES se haya elegido otra (24/12, el autor: "permitamos cambiar la vista en islas, con teclas dificiles desde teclado o en
 *  opciones directamente, medio escondido, primera persona, y vision desde arriba"). El tutorial va siempre de atras: sus lecciones se explican asi. */
const VISTAS = { atras: camara.ATRAS, cabina: camara.CABINA, arriba: camara.ARRIBA };
let elegida = 'atras';
export const vistaElegida = () => elegida;
export function elegirVista(v) {
  if (!(v in VISTAS)) return; elegida = v;
  if (enPasillo() && I.puesto && !I.tut && !P3.muerto) { camara.ir(VISTAS[v]); cabina.on = v === 'cabina'; }
}
/** [F10], sin cartel ni mencion, como la cabina: entra y sale de la vista de arriba. */
export function arribaOculta() { if (I.tut) return; camara.ir(camara.vista() === camara.ARRIBA ? camara.ATRAS : camara.ARRIBA); cabina.on = false; }
export function sinCabina() {
  camara.poner(I.tut ? camara.ATRAS : VISTAS[elegida]); cabina.on = enPasillo() && I.puesto && camara.vista() === camara.CABINA;
}

/** El nombre del lugar mas cercano, cuando cambia. */
export function lugares(A, dt) {
  const o = mundo.org(), ax = A.pos.x + o[0], az = A.pos.z + o[1];
  let best = null, bd = LUGAR_R;
  for (const l of LUGARES) {
    if (!l.xz) l.xz = mundo.lonLatAbs(l.lon, l.lat);
    const d = Math.hypot(l.xz[0] - ax, l.xz[1] - az);
    if (d < bd) { bd = d; best = l; }
  }
  I.avisoT = Math.max(0, I.avisoT - dt);
  if (best && best !== I.lugar && I.avisoT <= 0) {
    // (ABAJO, arriba del tablero: arriba de todo se pisaba con la radio — "CHANCHA, … TENGO SECO" — y los carteles)
    popup(MEDIO, 217, best.n, '#8fc8ec', true, true); if (popups.length) popups[popups.length - 1].lugar = true;   // (la etiqueta chica de render/marcas.js, al pie del mundo)
    I.avisoT = 4;
  }
  if (best) I.lugar = best;
}

/** Sonda (consola, fixtures y PRUEBAS): `__malvinas()` prende, `__malvinas(false)` apaga, `__malvinas('?')` informa. */
if (typeof window !== 'undefined') {
  window.__malvinas = (on = true) => {
    if (on && typeof on === 'object' && on.radar != null) { I.radar = !!on.radar; return I.radar; }
    if (on && typeof on === 'object' && on.libre != null) { I.libre = !!on.libre; if (I.libre && mundo.listo()) armarPista(); return I.libre; }   // (el SOBREVUELO: puntos y tienda)
    if (on && typeof on === 'object' && on.vista != null) { camara.poner(on.vista); cabina.on = on.vista === camara.CABINA; return true; }
    // { aBuque: m }: a m metros del buque britanico mas cercano, de frente, a 15 m (para probar su fuego de cerca)
    if (on && typeof on === 'object' && on.aBuque != null) {
      const bs = JSON.parse(window.__buques ? window.__buques() : '[]');
      const b = teatro.buqueCerca && teatro.buqueCerca(P3.x, P3.z); if (!b) return false;
      const r = Math.atan2(b.x - P3.x, -(b.z - P3.z));
      P3.x = b.x - Math.sin(r) * on.aBuque; P3.z = b.z + Math.cos(r) * on.aBuque; P3.yaw = r;
      P3.g = Math.max(mundo.sueloH(P3.x, P3.z), 0); plane.y = on.alt || 15; plane.vy = 0;
      return JSON.stringify({ n: b.n, bs: bs.length });
    }
    // { aObjetivo: m }: a m metros del objetivo, de frente, a 20 m sobre su explanada (para probar la suelta)
    if (on && typeof on === 'object' && on.aObjetivo != null) {
      const O = objetivo.OBJ; if (!O.on) return false;
      const r = Math.atan2(O.x - P3.x, -(O.z - P3.z));
      P3.x = O.x - Math.sin(r) * on.aObjetivo; P3.z = O.z + Math.cos(r) * on.aObjetivo; P3.yaw = r;
      P3.g = Math.max(mundo.sueloH(P3.x, P3.z), 0); plane.y = O.g + (on.alt || 20) - P3.g; plane.vy = 0;
      return true;
    }
    // { local: [x, z], alt }: a un punto LOCAL del mapa (la busqueda del mar abierto: __busqueda('balsas'))
    if (on && typeof on === 'object' && on.local) { P3.x = on.local[0]; P3.z = on.local[1]; if (on.alt != null) plane.y = on.alt; if (on.rumbo != null) P3.yaw = on.rumbo * Math.PI / 180; return true; }
    if (on && typeof on === 'object') { I.ir = on; return true; }   // ir a un lugar: { lon, lat, alt, rumbo }
    if (on === '?') return { on: I.on, estado: mundo.estado(), prog: +mundo.progreso().toFixed(2), org: mundo.org(), lugar: I.lugar && I.lugar.n,
      // el recorrido sobre el mapa y lo que lo mueve (para medir viraje y rolido sin mirar)
      x: Math.round(P3.x), z: Math.round(P3.z), rumbo: Math.round(P3.yaw * 180 / Math.PI), vx: +plane.vx.toFixed(2), px: +plane.x.toFixed(2),
      bank: +plane.bank.toFixed(2), freeRoll: +(run.freeRoll || 0).toFixed(2), mvRoll: +(run.mvRoll || 0).toFixed(2), spd: +run.spd.toFixed(1), y: +plane.y.toFixed(1), st: S.state,
      // los proyectiles en el mapa: cuantos de cada tipo y el mas cercano al avion (metros)
      proy: proyectiles().map(q => q.k + ':' + Math.round(Math.hypot(q.p.x - P3.x, q.p.z - P3.z)) + '/' + Math.round(q.p.y - P3.g - plane.y)).slice(0, 6),
      enemigos: missiles.length,
      brujula: brujula(), obj: objetivo.OBJ.on ? { vivo: objetivo.OBJ.vivo, g: Math.round(objetivo.OBJ.g), dist: Math.round(objetivo.haciaDesde(P3.x, P3.z).dist), cayoT: +objetivo.OBJ.cayoT.toFixed(1) } : null };
    return activar(on);
  };
}
// SONDA (25/12): la mira de la bomba de este cuadro
if (typeof window !== 'undefined') window.__miraIslas = () => JSON.stringify({ est: MB.est, falta: Math.round(MB.falta), q: MB.blanco && MB.blanco.tipo, g: Math.round(P3.g), y: +plane.y.toFixed(1) });
// SONDA (21/11, los espejos de la cabina): dos Harriers en la cola, a `d` metros atras y un poco arriba, persiguiendo
if (typeof window !== 'undefined') window.__harrierCola = (d = 250) => {
  if (!enPasillo() || !I.puesto) return false;
  const sy = Math.sin(P3.yaw), cy = Math.cos(P3.yaw), alto = P3.g + plane.y;
  const atras = (dd, l, up) => ({ x: P3.x - sy * dd + cy * l, z: P3.z + cy * dd + sy * l, y: alto + up, yaw: P3.yaw });
  harriers.soltar({ x: P3.x, z: P3.z, alt: alto, n: 'SONDA' }, [atras(d, -18, 12), atras(d + 140, 30, 25)], 2);
  return true;
};
// SONDA: la red del radar (cuantos tramos y los primeros)
if (typeof window !== 'undefined') window.__redIslas = () => { const R = redRadar(1); return JSON.stringify(R ? { n: R.tramos.length / 6, cerca: R.tramos.filter((v, i) => i % 6 === 1 && v > 102).length, alfa: R.tramos.filter((v, i) => i % 6 === 4).slice(0, 10).map(v => +v.toFixed(2)), xs: R.tramos.filter((v, i) => i % 6 === 0 && R.tramos[i + 1] > 102).slice(0, 10).map(v => Math.round(v)), P: [Math.round(P3.x), Math.round(P3.z), Math.round(P3.g), Math.round(plane.y)] } : null); };

// SONDA (DEV · MANIOBRAS, 21/11): lanza una maniobra de las islas por su combo ('uud', 'ddu', 'duuu', 'uddd'), o el
// derrape del pasillo ('derrape'). Sube el avion a 150 m si esta bajo (la media vuelta por abajo pide altura) y lo
// suelta del sostenido. Devuelve true si salio (false: las islas todavia no estan puestas).
if (typeof window !== 'undefined') window.__maniobraIslas = seq => {
  if (!enPasillo() || !I.puesto || S.state !== 'play') return false;
  if (seq !== 'derrape' && plane.y < 120) { plane.y = 150; cam.y = plane.y; }
  P3.sostiene = 0;
  if (seq === 'derrape') return typeof window.__mv === 'function' ? (window.__mv('derrape', 1), true) : false;
  return !!maniobra(seq, () => true);
};
