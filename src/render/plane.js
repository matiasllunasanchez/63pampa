// RENDER DEL AVION: el sprite del jugador y su mira.
//
// Dibuja sombra, espuma, el sprite (hoja horneada con alabeo/cabeceo reales, o ilustracion, o
// fallback de rects), la vibracion del roce, los fantasmas de la pirueta, el postquemador y la
// sangre del atropello. Al final, la mira (libre con mouse, o adelante del avion en tactil).
//
// Recibe `selPlane` (que avion eligio el jugador — estado de menu, vive en game.js) y `viewMouse`
// (resuelve la mira segun la camara — la camara sigue en game.js). El resto lo lee de los stores.

import { engancheAviso } from '../core/enganche.js';
import { flotar } from '../core/vaiven.js';
import { costraHielo } from './escarcha.js';
import { blanco } from '../core/blanco.js';
import { BL as BL_BLANCO } from '../data/blanco.js';
import { ctx, px, PZ, U, W, H, HOR, F } from './ctx.js';
import { reflejoLuz, nucleoLuz } from './luces_enemigos.js';
import { cam, plane, cfg, S } from '../core/state.js';
import { run } from '../core/run.js';
import { geoActiva, geoPorPunto, esTierraEn, sueloEn } from '../core/geografia.js';   // G1: agua o tierra, por punto
import { inp } from '../core/input.js';
import { proj } from '../core/fx.js';
import { hzSprite, hzWorld } from '../core/horizon.js';
import { P } from '../data/palette.js';
import { SOMBRA } from '../data/sombra.js';
import { sombraVolador } from './sombras.js';   // (11/12: la sombra con la silueta del avion)
import { alasEn } from './transonico_nuevo.js';
import { drawCono, drawVaporAla, drawCruce, drawParpadeo } from './mach.js';
import { luz } from './brillo.js';
import { drawBorde } from './borde.js';
import { aguaNueva, rociada, manojo, conElMar } from './salpicadura.js';
import { rociadaRas } from './rociada_ras.js';
import { fuegoNuevo, fuegoDeCanon } from './fuego_nuevo.js';
import { levanta } from './choque_agua.js';
import { miraVuelo } from './miras.js';
import { anchorSpray, drawSpray } from './rain.js';
import { HORNO_VIEJO } from '../data/horno.js';
import { PLANES, SHEET_NF, SHEET_FW, SHEET_FH, SHEET_BODY_H, SHEET3_FW, SHEET3_FH, SHEET4_FW, SHEET4_FH, SHEET4_K, bocasDe } from '../data/planes.js';
import { motor, bocaNueva, bocaEncima, vueltaLista, enCamino, trompaEn, poseSuelta, finPose, cuerpoNuevo, posePoder, medioPoder, puntasPoder, actitud, poseActitud, puntasNuevas, sobreLaChapa, girando, estampaAvion } from './aviones_nuevos.js';
import { upgrade } from '../core/upgrade.js';
import { ANCLAS as ANCLAS_A4 } from '../data/anclas.js';
import { ANCLAS_AVION } from '../data/anclas_aviones.js';
import { ANCLAS_RAS } from '../data/anclas_ras.js';
// LAS ANCLAS DEL AVION QUE SE ESTA DIBUJANDO: las del A-4 (una tabla para todos los cazas) o las propias
// de un avion de otro tamaño (el Hercules bombardero, 16/10). Las cambia drawPlane al empezar.
let ANCLAS = ANCLAS_A4;
import { capasDe } from '../data/cargas.js';
import { ALA_PX, ROCIADA_ABRE, ROCIADA_BAJA, ROCIADA_RAS_ABRE, ROCIADA_ALT,
         CORTINA_ABRE, CORTINA_ANCHO, CORTINA_BAJA, CORTINA_RAS_ABRE, CORTINA_N, CORTINA_ALT,
         ROCIADA_TURBO, CORTINA_TURBO, CANTO_AGUA,
         ROCIADA_VERTICE, ROCIADA_FILAS, ROCIADA_REVUELTO, ROCIADA_REVUELTO_V,
         ROCIADA_RAS_CORTE, AVERIA_TAMBALEO, PIQUE, DERRAPE, METRALLAS, TEMPO_ESTELA, SECO_CAE, RAS_LIBRE, ESQ_CAB } from '../data/tuning.js';
import { skinOf } from '../data/skins.js';
import { mezclaHd, encimaHd } from './hojaHd.js';
import { precalentarAvion } from './precalentar.js';
import { dibujaHoja } from './cuadro.js';   // (21/12) las hojas gigantes, desde su bitmap
import { alMando } from '../core/squad.js';
import { pilotName, rosterActive } from '../systems/squad.js';
import { nivel } from '../core/desgaste.js';   // el avion remendado — GUION_3 §9d, ley 4
import { MOVES } from '../data/moves.js';
import { POSE_FLUIDA, crearPoseFluida, suavizaPose, steepEfectivo, cobraHoja, filaCobra as filaCobraF, fundido } from './poseFluida.js';
import { agonia } from '../core/damage.js';
const CAM_BAJA_POSE = 0.22;   // (7/12) el cabeceo de "bajar un poquito", con la camara abajo a fondo

const MIRA_SIZE = 17;   // lado de la mira en pixeles de mundo (480x270)
const AIM_PITCH = 5;    // cuanto sube/baja la mira FIJA con el cabeceo (unidades de mundo)

// PERILLAS del "vuelo vivo": el avion nunca queda congelado en el aire. Son sutiles a proposito
// (el juego corre a 320x180, 1px se nota). Subilas para que flote/cabecee mas, bajalas para calmarlo.
// TAMAÑO del avion en pantalla, como factor. 1 = el horneado tal cual (84 px de ancho de frame).
// Es la perilla para equilibrarlo contra el resto del mundo (mastiles, barcos, obstaculos): si el
// avion se come la pantalla, bajarla; no hay que rehornear nada.
export const PLANE_SCALE = 0.85;
let boostSc = 1;   // factor animado del achique por turbo
// EL PASO ENTRE POSES (autor, 8/10: "mas fluido"). La hoja trae 9 alabeos (uno cada 15°) y 3 cabeceos;
// sin nada en el medio, el avion saltaba de pose en pose. Tres remiendos, ninguno toca la hoja:
//   · GIRO RESIDUAL: entre columna y columna el sprite gira en 2D lo que le falta (±7,5° como mucho),
//     asi el alabeo se ve continuo y el cambio de frame queda escondido adentro del giro.
//   · HISTERESIS en las filas: se entra a trepada/picada pasado FILA_ENTRA y se sale recien bajo
//     FILA_SALE — en el borde ya no titila entre dos poses.
//   · FUNDIDO de fila: al cambiar de cabeceo, el frame viejo se apaga encima del nuevo en FILA_FUNDE s.
export const ALABEO_RAD = 1.05;                       // el alabeo a fondo que traen los frames (~60°, ver muzzles)
// (25/11, el autor: "cuando el avion baja y sube siento que el cambio de sprites es demasiado brusco"): el fundido entre dos
// cabeceos duraba 0,11 s; con 0,32 s se veian DOS AVIONES SUPERPUESTOS ("cuando bajo y subo a veces veo doble aviones") —
// 0,16 s en S: el de antes se apaga rapido al principio y no queda el fantasma
const FILA_ENTRA = 0.36, FILA_SALE = 0.26, FILA_FUNDE = 0.16, FILA_MIN = 0.35;
let filaSost = 1, filaAnt = 1, filaCambioT = -1, filaPrevCuadro = 1;
// LA HOJA FINA (14/10, probada en el A-4 y pasada a todos: "rehornear mas secuencias para que se vea mas fluido"):
// sheet5.png, 13 alabeos (uno cada 10°) x 5 cabeceos (±14° de a 7°), con sus anclas (ANCLAS.fino), sus
// cargas (capas[...][4]) y su tren (tren5.png). Se usa en lugar de la base cuando esta y se vuela
// derecho (las piruetas, el poder y la cobra tienen sus hojas). `?fino=0` vuelve a la de siempre, para
// comparar. Las filas van por el ANGULO que pide el cabeceo, con histeresis de un cuarto de paso.
const FINO_ON = !(typeof location !== 'undefined' && /[?&]fino=0\b/.test(location.search));
// EL ANGULO DE LA POSE (grados, + trompa arriba), del ultimo cuadro dibujado: las lineas de velocidad y las rafagas se
// inclinan con el (23/11, el autor: "el efecto de viento debe acompañar el sentido")
let gradosPose = 0;
export const anguloPose = () => gradosPose;
// (25/11) NUEVE cabeceos, uno cada 3,5° (eran 5, de a 7°): el cambio de pose es chico y va sin fundido — con el fundido se
// veian dos aviones superpuestos al subir y bajar
// (7/12) bajo M metros el avion se dibuja un cuadro (3,5°) mas de nariz abajo: ver BAJO 10 m en la pose
const POSE_BAJO = { M: 10, HIST: 1, GRADOS: 3.5 };
let poseBajo = false;
const FINO_NF = 13, FINO_GRADOS = [14, 10.5, 7, 3.5, 0, -3.5, -7, -10.5, -14], FINO_TOPE = 0.7;   // pitch 0,7 = 14°
// LA HOJA DEL PODER RASANTE (25/11, el autor: "las poses del poder RASANTE tienen que ser muchas"): 25 alabeos (uno cada 5°)
// x los 5 cabeceos de la fina — la ULTI esquiva y dispara sola, siempre moviendose
const RAS_NF = 25;
const RT_DESDE = 0.2;
const TP_DESDE = 67.5 * Math.PI / 180;   // (hoja 8) el giro libre del pasillo pasa a la hoja 8 recien al salir de la base (±60°)   // rad de giro libre a partir de los cuales el poder dibuja el tonel de la hoja 7 (~11°)
let finoFila = 2, finoAnt = 2, finoCambioT = -1, finoPrev = 2;
// LA POSE FLUIDA ENTRE PIRUETAS (render/poseFluida.js, 29/11): el estado del suavizado y del fundido entre vistas
const poseF = crearPoseFluida();
let poseFPrev = -1;
// QUITAR — la sonda del A/B: prende o apaga la pose fluida (`__poseFluida(false)`), y dice que avion vuela
let poseFAvion = '';
if (typeof window !== 'undefined') window.__poseFluida = on => { if (on !== undefined) POSE_FLUIDA.on = !!on; return JSON.stringify({ avion: poseFAvion, on: POSE_FLUIDA.on }); };
// LA TREPADA SOSTENIDA SE ASIENTA (21/11, el autor: "el dibujo del avion cambia… se ve mas feo — trepando, arriba"):
// con W sostenido el cabeceo quedaba clavado en el tope (la fila de 14°, la que muestra el lomo plano) toda la trepada y
// hasta en el techo, donde ya no sube. El tope es el TIRON: pasados ASIENTA_T s con la trompa arriba, la pose baja a
// ASIENTA_POSE (la fila de 7°) en ASIENTA_DUR s, y vuelve al tope recien si se suelta y se tira de nuevo. Solo el
// dibujo: el vuelo y la camara no cambian.
const ASIENTA_T = 1.2, ASIENTA_DUR = 0.8, ASIENTA_POSE = 0.45;
let arribaT = 0, arribaPrev = -1;
// LA HOJA 9 (9/12, para el video: "que las maniobras queden epicas de cine"): las piruetas VERTICALES del poder RASANTE
// —cobra, mortal, salto, yo-yo, pop-up, el tirabuzon al cielo— se dibujan con la vuelta de cabeceo horneada desde la
// camara de tres cuartos del poder (sheet9.png, tools/blender/hornear.py --vista rasvert), en vez de saltar a la vista de
// cola (hojas 2, 4 y 6) agrandada. `ras9Ang`: el cabeceo que se esta dibujando, en grados con signo (-180..180]; lo
// fijan la cobra y el mortal (su angulo) o lo persigue la pose empinada (RAS9_EMPINADA) a RAS9_VEL.
let ras9Ang = 0, ras9Prev = -1;
const RAS9_EMPINADA = 40, RAS9_VEL = 9, RAS9_TOPE = 420, RAS9_SALE = 4;   // grados · 1/s · grados por s · grados
// …y LA CAMARA-DRON DE LA COBRA Y EL MORTAL, con el poder (RAS9_ACERCA de lo de siempre): el poder ya dibuja el avion
// grande, y el acercamiento entero lo ponia enorme y cortado contra el borde. El DERRAPE se acerca como siempre (no usa
// la hoja 9); se recuerda la ultima maniobra para que el resorte de vuelta no cambie de escala a mitad de camino.
const RAS9_ACERCA = 0.35;
let ras9UltMv = null, actAntes = false;
export function acercaRas9(selPlane, ras) {
  if (run.mv) ras9UltMv = run.mv;
  const pl = PLANES[selPlane];
  return ras && pl && pl.sheet9Ok && ras9UltMv !== 'derrape' ? RAS9_ACERCA : 1;
}

// LA HOJA 10 — LA CORRIDA DE ESQUIVE DEL PODER RASANTE (15/12, el autor: los movimientos del avion en la vista a 45° "bien
// horneados, para aprovecharlo"; la corrida es de systems/rasCorrida.js). Desde la camara de la hoja 3 y al doble (cuadro de
// 336, tools/blender/hornear.py --vista esquive, la grilla ESQ_FILAS). En la corrida (`rasante.libre()`) la hoja 3 sigue
// siendo la de volar: la 10 entra cuando el avion hace algo que la 3 no tiene —
//   · EL SALTO de la ola: con ↑ la trompa sube y al soltar el resorte la baja. LA ESCALERA (16/12, el autor: "le faltan
//     cuadros subiendo y bajando"): filas 4 a 12, de +28° a -28° cada 7°. El cabeceo es un ANGULO CONTINUO que persigue a la
//     velocidad vertical (`plane.vy` x ESQ_CAB.K, suavizado a ESQ_CAB.VEL) y el dibujo FUNDE la fila mas cercana con la
//     vecina segun lo que falta (`esq.r2`/`esq.a`): sube y baja sin saltos de cuadro;
//   · EL ROCE (`run.rasRoceT`): la trompa se ESPANTA hacia el lado libre —la guiñada, filas 0 a 3— y el ala bambolea;
//   · EL ESCUDO (`run.rasGolpeT`, 'escudo'): el golpe lo tira DE CANTO (filas 13 a 15, hasta 90°) y se endereza.
// Las columnas van por el alabeo como en la hoja 3 (bank +1 = -60° = columna 0), de a 10° (de a 15° las de canto).
const SHEET10_FW = 336;
// grados por u/s de vy · tope (la escalera) · 1/s del suavizado · grados desde los que deja la hoja 3 · u/s muertos
// (ESQ_CAB vive en data/tuning.js desde el 17/12: el cabeceo dibujado es tambien adonde tiran los cañones)
const ESQ_ESC0 = 4, ESQ_PASO = 7, ESQ_CANTO0 = 13;   // la fila de +28° · grados por fila · la primera de canto
const ESQ_ROCE = { DUR: 0.45, GUINADA: 0.22, BANK: 0.35, HZ: 5 };   // s · s de la guiñada · alabeo del bamboleo · vueltas/s
const ESQ_ESCUDO = { DUR: 0.55 };                                   // s: de canto (90°) a derecho
let esqCab = 0, esqPrev = -1;   // el cabeceo que se esta dibujando (grados) · el reloj del suavizado
let esqUlt = null;  // la ultima pose de la hoja 10 que se dibujo (la sonda)
// dispara el roce o el escudo en el dibujo sin esperar a que pase de verdad (las capturas de tools/)
if (typeof window !== 'undefined') {
  window.__esq = () => JSON.stringify(esqUlt);
  window.__esqProbar = (k, lado = 1) => {
    if (k === 'roce') { run.rasRoceT = run.t; run.rasRoceX = lado; }
    if (k === 'escudo') { run.rasGolpeT = run.t; run.rasGolpeTipo = 'escudo'; run.rasRoceX = lado; }
    return k;
  };
}
// LA DERIVA (16/12, el autor: "cada tanto el avion se mueve un poco sobre su eje, como lo que hace el stick derecho… para
// darle dinamismo"): en la corrida, cada ESQ_DERIVA.CADA s (al azar entre los dos) un gesto de DUR s —un ROLIDO chico (bank,
// ESQ_DERIVA.BANK) o una GUIÑADA (la fila de ±10° fundida sobre la nivelada, hoja 10)— que sube y se apaga (sen), mas un
// mecido lento que nunca para. Solo el dibujo: ni el vuelo ni la caja de choque se enteran.
const ESQ_DERIVA = { CADA: [2.2, 4.8], DUR: 1.3, BANK: 0.22, MECE: 0.05, MECE_HZ: 0.23, GUINADA: 0.85 };
let deriva = { t0: -9, prox: 2, tipo: 'rol', lado: 1 };
/** El gesto de la deriva ahora: { bank (a sumar), guinada (0..1 con signo: la fila de ±10°) }. */
function esqDeriva() {
  if (!RAS_LIBRE.ON) return null;
  const t = run.t;
  if (t < deriva.t0) deriva = { t0: -9, prox: t + 2, tipo: 'rol', lado: 1 };   // (corrida nueva: el reloj volvio)
  if (t >= deriva.prox) {
    const [a, b] = ESQ_DERIVA.CADA;
    deriva = { t0: t, prox: t + a + Math.random() * (b - a), tipo: Math.random() < 0.55 ? 'rol' : 'guinada', lado: Math.random() < 0.5 ? -1 : 1 };
  }
  const u = (t - deriva.t0) / ESQ_DERIVA.DUR, e = u >= 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
  const mece = ESQ_DERIVA.MECE * Math.sin(t * ESQ_DERIVA.MECE_HZ * Math.PI * 2);
  return { bank: mece + (deriva.tipo === 'rol' ? deriva.lado * ESQ_DERIVA.BANK * e : 0),
           guinada: deriva.tipo === 'guinada' ? deriva.lado * ESQ_DERIVA.GUINADA * e : 0 };
}
/** El bamboleo del roce, a sumar al alabeo (en unidades de bank): arranca hacia el lado libre y se apaga. */
function esqBamboleo() {
  const tR = run.t - (run.rasRoceT ?? -9);
  if (!(tR >= 0 && tR < ESQ_ROCE.DUR)) return 0;
  const u = tR / ESQ_ROCE.DUR;
  return (run.rasRoceX || 1) * ESQ_ROCE.BANK * Math.sin(tR * ESQ_ROCE.HZ * Math.PI * 2 + Math.PI / 2) * (1 - u) * (1 - u);
}
/** La pose de la hoja 10 que toca ahora, o null (se dibuja la hoja 3). `bank` ya trae el bamboleo. */
function poseEsquive(bank, vy) {
  const ahora = performance.now() / 1000, dt = esqPrev < 0 ? 0 : Math.min(0.1, ahora - esqPrev); esqPrev = ahora;
  if (!RAS_LIBRE.ON) { esqCab = 0; return null; }
  // (17/12) el cabeceo lo suaviza systems/flight.js (`run.rasCab`): es tambien adonde tiran los cañones y va la mira
  if (typeof run.rasCab === 'number') esqCab = run.rasCab;
  else { const obj = Math.abs(vy) < ESQ_CAB.MUERTO ? 0 : Math.max(-ESQ_CAB.TOPE, Math.min(ESQ_CAB.TOPE, vy * ESQ_CAB.K));
    esqCab += (obj - esqCab) * Math.min(1, dt * ESQ_CAB.VEL); }
  const ang = -60 * Math.max(-1, Math.min(1, bank));               // el alabeo en grados de la hoja
  const c13 = Math.round((ang + 60) / 10);
  // el escudo: de canto y enderezandose (gana: es un golpe)
  const tG = run.t - (run.rasGolpeT ?? -9);
  if (run.rasGolpeTipo === 'escudo' && tG >= 0 && tG < ESQ_ESCUDO.DUR) {
    const u = tG / ESQ_ESCUDO.DUR, lado = ang !== 0 ? Math.sign(ang) : -(run.rasRoceX || 1);
    const canto = lado * Math.max(Math.abs(ang), 90 * (1 - u * u));
    if (Math.abs(canto) > 62) return { r: ESQ_CANTO0 + (esqCab > 7 ? 0 : esqCab < -7 ? 2 : 1), c: Math.round((canto + 90) / 15), k: 'canto' };
  }
  if (Math.abs(esqCab) > ESQ_CAB.ENTRA) {
    // la escalera: la fila mas cercana y, encima, la vecina con lo que falta (0..0,5)
    const f = (ESQ_CAB.TOPE - esqCab) / ESQ_PASO, n = Math.round(f), d = f - n;
    return { r: ESQ_ESC0 + n, c: c13, k: 'salto', r2: ESQ_ESC0 + n + Math.sign(d), a: Math.abs(d) };
  }
  // el roce: la trompa se espanta al lado libre (+guiñada = mas de cola: el lado del que se aleja la camara)
  const tR = run.t - (run.rasRoceT ?? -9);
  if (tR >= 0 && tR < ESQ_ROCE.GUINADA) {
    const fuerte = tR < ESQ_ROCE.GUINADA * 0.5;
    return { r: (run.rasRoceX || 1) > 0 ? (fuerte ? 3 : 2) : (fuerte ? 0 : 1), c: c13, k: 'roce' };
  }
  // la deriva: la guiñada chica fundida sobre la fila nivelada de la escalera (lo que mas se ve: la cercana, abajo)
  const dv = esqDeriva(), g = dv ? dv.guinada : 0;
  if (Math.abs(g) > 0.04) {
    const filaG = g > 0 ? 2 : 1, nivel = ESQ_ESC0 + ESQ_CAB.TOPE / ESQ_PASO, ag = Math.abs(g);
    return ag > 0.5 ? { r: filaG, c: c13, k: 'deriva', r2: nivel, a: 1 - ag } : { r: nivel, c: c13, k: 'deriva', r2: filaG, a: ag };
  }
  return null;
}


/** LA LLAMA DE LA TURBINA. Una sola llama, con INTENSIDAD — no dos efectos distintos.
 *
 *  Antes solo existia con el turbo puesto: el resto del tiempo el avion volaba con la turbina
 *  apagada, que es lo que hacia que se leyera planeando. Ahora hay siempre una llamita mientras
 *  quede combustible, y el turbo es ESA MISMA llama mas larga, mas ancha y con mas resplandor.
 *  Que sea la misma y no otra es el punto: el turbo se lee como "mas de lo mismo", que es lo que
 *  un postquemador es de verdad.
 *
 *  `f` es la intensidad, 0..1. El color se reparte PROPORCIONALMENTE a lo largo: con el indice
 *  crudo (como estaba antes) una llama larga se comia toda la paleta en los primeros pixeles y
 *  terminaba en un rojo plano — justo con el turbo, que es cuando mas se mira.
 *
 *  En pixel art una llama se arma por FILAS que se afinan y se enfrian hacia la punta, con el
 *  largo parpadeando cuadro a cuadro: eso es lo que la hace respirar en vez de ser una barra. */
// ---------------- LA TOBERA (reemplaza a la vieja `flame`) ----------------
//
// LO QUE HACIA MAL LA VERSION ANTERIOR, y no era el color sino la GEOMETRIA: dibujaba una llama
// que se estiraba hacia ABAJO en pantalla, o sea una antorcha vista DE COSTADO. Pero en RASANTE
// el avion se ve DESDE ATRAS: la tobera apunta a la camara. Desde ahi no se ve un penacho — se ve
// EL DISCO caliente del escape, de frente, y el humo viniendose encima.
//
// LOS HECHOS DEL A-4 (por que ademas era falso):
//   · El Skyhawk monta un TURBORREACTOR SIN POSTQUEMADOR — Wright J65 en los A-4B/C/Q argentinos
//     (el Sapphire britanico fabricado bajo licencia), P&W J52 en los E/F/M. Sin reheat no hay
//     nada que arda detras de la tobera: un reactor asi NO tiene llama visible de dia.
//   · Lo que SI se ve es (a) el interior del cano de escape al rojo, (b) la distorsion del aire
//     caliente, y sobre todo (c) HUMO. El J65 era celebremente sucio: dejaba un reguero oscuro
//     que delataba la posicion del avion — un problema tactico real, el mismo que arrastraba el
//     F-4 con sus J79.
//   · O sea que la firma visual verdadera del Skyhawk no es fuego: es HUMO y una boca al rojo.
//
// EL TURBO, entonces, no alarga nada: pone la boca MAS BLANCA, irradia mas, tiembla mas el aire
// y ensucia mas el cielo. (El turbo del juego ya era licencia — el A-4 no tenia postquemador.)
/** DONDE ESTA LA TOBERA dentro del frame, como fraccion del alto y medida DESDE EL CENTRO.
 *
 *  Medido sobre la hoja horneada (frame nivelado, 84x84): el naranja emisivo de la tobera cae en
 *  y = 49, o sea 7 px por debajo del centro del frame (42) -> 7/84.
 *
 *  Va como FRACCION y no como pixeles para que sobreviva a un re-horneado a otra resolucion. Y
 *  esto era el bug de "la llama se ve despegada del avion": estaba anclada a `bodyH2 - 6`, que a
 *  escala normal cae 8,5 px MAS ABAJO que la tobera real — un hueco del ancho de medio fuselaje
 *  entre el avion y su propia llama. */
// SOLO LA USA EL RESPALDO (la rama del sprite viejo, cuando la hoja horneada no cargo). La rama
// de la hoja la reemplazo por el ancla MEDIDA por pose (src/data/anclas.js) — que ademas arregla
// que la llama se quedaba en el mismo lugar mientras el caño se movia con el cabeceo.
const TOBERA_F = 7 / 84;

/** LA BOCA AL ROJO, vista de frente. Va DENTRO del contexto del avion (rota con el alabeo, porque
 *  la tobera es parte del avion) y en unidades de diseño.
 *
 *  Tres capas, de afuera hacia adentro: el resplandor que IRRADIA, el anillo del cano, y el nucleo.
 *  Ninguna se estira: todas se ENCIENDEN. Es la diferencia entre una antorcha y un metal caliente.
 *
 *  @param f 0..1 — 0.3 es ralenti, 1 es turbo (ver stepFlame)
 */
/** El giro libre de [Q]/[E] (`run.freeRoll`, core/horizon.js) partido como el tonel de la seña: `b` lo que pone
 *  la HOJA (alabeo del sprite, -1..1) y `rot` lo que falta, en radianes. Siempre del lado que se gira. */
// (21/11, el autor: "el giro con el stick derecho inclina el avion 45° y lo hace girar sobre su eje torcido: el eje
// tiene que estar RECTO a la vision del jugador"): antes los primeros 60° los ponia el cuadro alabeado de la hoja y el
// resto una rotacion — y ese cuadro ya trae el avion visto en perspectiva de costado, asi que al girar encima el eje
// quedaba cruzado. Ahora el cuadro es el DERECHO (de cola a la camara) y todo el giro es la rotacion en pantalla.
function giroLibre() {
  const fr = run.freeRoll || 0;
  return { b: 0, rot: fr };
}

export function tobera(x, y0, f, esc, forzar) {
  const B = bocaNueva(ctx); if (B) { x = B.x; y0 = B.y; }   // UPGRADE (render/aviones_nuevos.js): donde esta la boca de verdad; apagada ya viene dibujada, y lo que no mira a la camara se pinta atras del avion
  // (21/12, "0% turbina apagada"): la hoja horneada trae la boca al rojo; con la palanca abajo se tapa con el hollin de la boca
  // apagada (el disco oscuro de turbina-potencia), que se va a medida que sube el gas
  const apagada = Math.max(0, 1 - Math.min(1, f) / 0.25);
  if (apagada > 0.01 && !B) {
    const cara0 = forzar ? 1 : (1 - Math.min(1, Math.abs(plane.pitch) / 0.33)) * (run.mvSteep ? 0 : 1), u0 = esc || 1;
    if (cara0 > 0.02) { ctx.fillStyle = `rgba(24,22,21,${0.92 * apagada * cara0})`; ctx.beginPath(); ctx.ellipse(x, y0, 1.5 * u0, 1.2 * u0, 0, 0, 6.2832); ctx.fill(); }
  }
  if (f <= 0.01) return;
  // SE APAGA AL CABECEAR. Cuando el avion trepa o pica, la hoja cambia de fila y el sprite ya no
  // muestra el cano de frente: el ancla fija de TOBERA_F cae sobre el LOMO del avion y el circulo
  // aparecia pegado en la espalda. No se corrige moviendo el ancla —habria que medir la tobera
  // pose por pose, como se hizo con las puntas de ala— sino aceptando lo que dice la geometria:
  // si no ves el cano, no hay nada que brille. El umbral es el mismo con el que el sprite cambia
  // de fila (0.33 de cabeceo), asi que el resplandor se va justo cuando la pose se pitcha.
  const pitch = Math.min(1, Math.abs(plane.pitch) / 0.33);
  // (`forzar`: LA COBRA, que trae su propia ancla medida en la hoja 4 — ahi el cano SI se ve)
  const cara = B ? B.k : forzar ? 1 : (1 - pitch) * (run.mvSteep ? 0 : 1);
  if (cara <= 0.02) return;
  const u = esc || 1;                          // media del sprite: la boca escala con el avion
  // PULSO de la turbina: parejo y rapido, con un resto chico de azar para que no sea un metronomo.
  // Un reactor no titila como una fogata — vibra.
  const p = 0.86 + 0.10 * Math.sin(run.t * 30) + Math.random() * 0.04;
  // SOLO EL RESPLANDOR. El anillo y el nucleo se quitaron: eran dos elipses de borde NETO, y un
  // borde neto mal ubicado se lee como un circulo pegado encima del avion — que es justo lo que se
  // veia al cabecear. El resplandor no tiene borde, asi que aunque el ancla no sea perfecta se
  // lee como luz y no como una calcomania.
  // (21/12, el autor via DEMO: "usemos la logica de encender las turbinas 0% turbina apagada 100% super brillante, turbo turbina
  // brillante y un poco azulada velo un poco azulado tambien combinado con el turbo"): `f` es la palanca (0..1) y el turbo la pasa
  // (hasta TURBO_F); `az` 0..1 cuanto turbo se ve: los colores se van a un blanco azulado y alrededor queda un velo azul
  const az = toberaAz, mez = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * az)).join(',');
  const fb = Math.min(1, f);
  const k = fb * cara;
  // el velo azulado del turbo: grande, suave, por debajo de todo
  if (az > 0.01) {
    const Rv = u * 13 * p, gv = ctx.createRadialGradient(x, y0, 0, x, y0, Rv);
    gv.addColorStop(0, `rgba(120,190,255,${0.32 * az * cara})`); gv.addColorStop(0.5, `rgba(70,140,255,${0.14 * az * cara})`); gv.addColorStop(1, 'rgba(40,100,255,0)');
    ctx.fillStyle = gv; ctx.beginPath(); ctx.ellipse(x, y0, Rv, Rv * 0.72, 0, 0, 6.2832); ctx.fill();
  }
  const R = u * (3.2 + fb * 5.0 + az * 1.5) * p;
  const g = ctx.createRadialGradient(x, y0, 0, x, y0, R);
  g.addColorStop(0, `rgba(${mez([255, 170, 90], [200, 230, 255])},${(0.34 + 0.3 * fb) * k})`);
  g.addColorStop(0.45, `rgba(${mez([224, 110, 36], [90, 160, 255])},${(0.22 + 0.2 * fb) * k})`);
  g.addColorStop(1, 'rgba(180,70,22,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y0, R, R * 0.72, 0, 0, 6.2832); ctx.fill();
  // EL FONDO DE LA TURBINA (autor, 4/10: "otro brillo mas chico encima del que ya esta, naranja /
  // amarillo, bien adentro"). Un segundo resplandor, de un tercio del radio, centrado en la boca:
  // amarillo en el centro que se va a naranja. Late con el mismo pulso y tampoco tiene borde neto.
  const r2 = R * 0.34;
  const g2 = ctx.createRadialGradient(x, y0, 0, x, y0, r2);
  g2.addColorStop(0, `rgba(${mez([255, 240, 150], [240, 250, 255])},${Math.min(1, 0.6 + 0.4 * fb) * k})`);
  g2.addColorStop(0.5, `rgba(${mez([255, 180, 60], [140, 200, 255])},${(0.4 + 0.3 * fb) * k})`);
  g2.addColorStop(1, 'rgba(240,120,30,0)');
  ctx.fillStyle = g2;
  ctx.beginPath(); ctx.ellipse(x, y0, r2, r2 * 0.72, 0, 0, 6.2832); ctx.fill();
  // A FONDO, SUPER BRILLANTE: el ojo blanco de la boca, sumado, que solo aparece en la parte alta de la palanca
  const hot = Math.max(0, (fb - 0.55) / 0.45) * cara;
  if (B) bocaEncima(ctx, f, toberaAz);
  if (hot > 0.01) {
    const o = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
    const r3 = R * 0.22, g3 = ctx.createRadialGradient(x, y0, 0, x, y0, r3);
    g3.addColorStop(0, `rgba(${mez([255, 250, 225], [235, 245, 255])},${0.9 * hot})`); g3.addColorStop(1, `rgba(${mez([255, 200, 90], [120, 190, 255])},0)`);
    ctx.fillStyle = g3; ctx.beginPath(); ctx.ellipse(x, y0, r3, r3 * 0.72, 0, 0, 6.2832); ctx.fill();
    ctx.globalCompositeOperation = o;
  }
  ctx.globalAlpha = 1;
  // …Y LA BOCA AL ROJO DERRAMA LUZ (render/brillo.js). El resplandor de arriba es la boca misma;
  // esto es lo que esa boca le hace al AIRE de alrededor. Crece con `f`, o sea con la poscombustion:
  // es la manera de que acelerar se VEA ademas de oirse.
  luz(ctx, x, y0, R * 2.6, az > 0.5 ? [110, 170, 255] : [255, 150, 70], 0.6 * k);
}

/** La intensidad de ESTE cuadro, suavizada. Sin la rampa, apretar turbo hacia SALTAR la llama de
 *  3 a 9 px en un cuadro y se leia como un parpadeo, no como una aceleracion. */
let flameF = 0, toberaAz = 0, gasVisF = 0;
let miraLibreUlt = null, engAct = null;
/** Donde quedo la mira LIBRE en el ultimo cuadro (null si no hay mira) y el enganche de la concentracion que la corre (core/enganche.js). */
export const miraLibre = () => { const m = miraLibreUlt; miraLibreUlt = null; return m; };   // (se lee una vez: sin un cuadro nuevo no hay mira)
export const miraEnganche = st => { engAct = st; };
let miraMezcla = 0, miraT = -1;   // la mira entre fija (0) y el cursor (1) — ver el final de drawPlane
const MIRA_IR = 0.1, MIRA_VUELVE = 0.4;   // s: soltarse hacia el cursor / volver a fija
/** La intensidad de la tobera de ESTE cuadro, para el escuadron: despegan con vos, a la par. */
export const llama = () => flameF;
function stepFlame() {
  // SOLO CON TURBO (pedido de Matias, 18/8). Al ralenti el 0.3 pintaba la cola con un naranja que
  // no le corresponde: la tobera APAGADA ya viene dibujada en la hoja horneada, con su color. Que
  // el asset mande cuando el motor no esta empujando — el efecto es para lo que el asset no puede
  // hacer, que es encenderse.
  // …SALVO DE NOCHE (autor, 7/10: "la parte de la turbina deberia brillar un poco porque esta
  // prendida, no tanto como turbo pero que ilumine algo"): ahi no hay asset que se vea, y la turbina
  // encendida es una brasa — un piso NOCHE.TOBERA de la llama, que tambien derrama su luz.
  // (21/12, el autor via DEMO: "0% turbina apagada 100% super brillante, turbo turbina brillante y un poco azulada"): LA PALANCA
  // MANDA, de dia y de noche — 0 apagada, a fondo encendida del todo; el turbo, a fondo y azul (`toberaAz`)
  // EL DESPEGUE AUTOMATICO TAMBIEN PRENDE (21/12, el autor: "cuando despego… la luz de la potencia no se prende", "deberia"): ahi
  // nadie mueve la palanca, asi que manda `run.gasVis` (0..1, solo para la vista: game.js lo sube con la carrera). Al tomar el
  // mando el resto se apaga de a poco hacia lo que diga la palanca, sin salto
  const enAuto = S.state === 'takeoff' && run.gasVis > 0;
  gasVisF = enAuto ? run.gasVis : S.state === 'play' ? gasVisF * 0.96 : 0;
  const palanca = Math.max(0, Math.min(1, run.throttle || 0));
  const quiere = run.fuel <= 0 ? 0 : run.boost ? 1 : enAuto ? gasVisF : Math.max(palanca, gasVisF);
  flameF += (quiere - flameF) * 0.18;
  toberaAz += ((run.fuel > 0 && run.boost ? 1 : 0) - toberaAz) * 0.15;
  motor(flameF, toberaAz);   // UPGRADE (render/aviones_nuevos.js)
  return flameF;
}

// VORTICES DE PUNTA DE ALA, y SOLO con el turbo puesto. No es humo de motor —eso ya lo hace la
// llama de la tobera— sino el hilo que se condensa en el extremo del ala cuando el avion esta
// cargado. Por eso sale de las PUNTAS y de ningun otro lado, y por eso aparece justo cuando
// apretas turbo: es el instrumento que te dice que estas exprimiendo el avion.
//
// ES UNA HISTORIA DE POSICIONES, una por cuadro, y no un sistema de particulas. La diferencia
// importa: asi el hilo sigue EXACTAMENTE lo que hiciste —el bob, la vibracion del roce, el
// alabeo, el tiron de un esquive— en vez de aproximarlo con velocidades. Y como el avion vive
// clavado en el mismo punto de la pantalla, cada muestra ademas se ABRE hacia afuera y BAJA con
// la edad: sin eso las diecisiete muestras caerian una encima de otra y el hilo seria un punto.
//
// Al soltar el turbo no se agregan muestras y la cola se va comiendo el hilo de atras para
// adelante, que es como se disipa de verdad — no un corte.
// CORTINAS DE PUNTA DE ALA (F3.1): donde estan las puntas respecto de la sombra, y hasta que
// altura hay agua que arrancar. CORTINA_ALT (data/tuning.js) es el techo de la banda del x10, y
// ahora tambien un solo efecto que la anuncia.
const TIP_X = ALA_PX;   // ALA_PX vive en data/tuning: el rocio de vuelo.js usa el mismo

// EL LARGO DE LA ESTELA. `TIP_CAIDA` es cuanto CAE la muestra mas vieja, en pixeles de mundo, y
// es lo unico que la alarga de verdad: el avion vive clavado en la pantalla, asi que el hilo no se
// dibuja "por donde pasaste" — las muestras nacerian todas en el mismo pixel y lo unico que las
// separa es este desplazamiento con la edad.
//
// Estuvo en 9 y va al TRIPLE (pedido de Matias, 8/2026). Para ×2 poner 18.
//
// `TIP_N` NO la alarga: la LLENA. Son cuantas muestras vivas hay repartidas sobre ese mismo
// recorrido — sube con el largo para que el hilo no salga punteado.
const TIP_CAIDA = 87;
const TIP_N = 86;
// a cuantos m/s de trepada (o picada) el hilo ya sale derecho para abajo (o para arriba) — 7/12
const TIP_VY = 10;
// QUITAR — lo lee la sonda __tipdbg: sin esto, "la estela sale en la pirueta y no en el turbo"
// solo se puede afirmar entrecerrando los ojos sobre una captura.
export const TIP_DBG = { f: 0, n: 0, lx: 0, ly: 0, rx: 0, ry: 0, vio: '', fz: 0 };
const tips = [];

/** LAS PUNTAS DE ALA, MEDIDAS FRAME POR FRAME sobre la hoja horneada.
 *
 *  `TIPS[fila][columna] = [lx, ly, rx, ry]`, en FRACCION del frame y desde su centro: fila =
 *  cabeceo (trepa/nivel/pica), columna = alabeo (-60..+60). Es la misma fila y la misma columna
 *  que elige el sprite, asi que la estela sale exactamente de donde el dibujo puso el ala.
 *
 *  POR QUE UNA TABLA Y NO TRIGONOMETRIA: el intento anterior calculaba la punta con
 *  `cos(bank*0.9)` y `sin(bank*0.9)*0.5`, y esos dos factores estaban inventados. Al alabeo maximo
 *  daba la punta casi en el centro y a 90° la habria dejado horizontal, que es justo lo que se
 *  veia mal. La hoja YA sabe donde esta el ala en cada pose —incluido el acortamiento real, que
 *  lleva la semi-envergadura de 0.32 a 0.20 en los extremos— asi que se le pregunta a ella.
 *
 *  Se re-mide con tools/… el mismo metodo del resto: leer el alfa del frame. Si se re-hornea la
 *  hoja con otra geometria de ala, hay que volver a medir esta tabla. */
// MEDIDA DEL PROPIO SHEET, no estimada a ojo (tools/ ... mide_tips): para cada pose se busca
// el pixel opaco mas a la izquierda y el mas a la derecha del frame, y la Y media de esa
// columna extrema. La tabla anterior estaba cerca en X pero se iba hasta 0.065 en Y —unos
// 5 px— y por eso los hilos nacian al lado de la punta y no EN la punta.
// CUANTO MAS AFUERA salen los hilos, como factor sobre la X de la punta. 1 = exactamente el
// borde medido del ala. Subilo para separarlos del avion (1.15 = un 15% mas afuera), bajalo para
// meterlos adentro. Es LA perilla de "moverlas mas a los costados" — no hay que tocar la tabla.
//
// Solo escala la X: la Y sigue siendo la del borde real, asi que los hilos se corren hacia afuera
// sin despegarse de la linea del ala.
export const TIP_OUT = 1.30;

// LA TABLA YA NO VIVE ACA: LA MIDE EL HORNO (src/data/anclas.js, generado por
// tools/bake_planes_run.js). El metodo es EXACTAMENTE el que describe el comentario de arriba —
// el pixel opaco mas a la izquierda y el mas a la derecha de cada frame, y la Y media de esa
// columna— y la prueba de que es el mismo criterio y no uno nuevo es que las 27 celdas generadas
// salieron IDENTICAS, digito por digito, a las que estaban escritas a mano.
//
// POR QUE HUBO QUE MOVERLA. La nota de arriba decia "si se re-hornea la hoja con otra geometria de
// ala, hay que volver a medir esta tabla". Eso se podia sostener con UNA hoja. Con la hoja del
// PODER RASANTE —otro punto de vista— hacen falta DOS tablas, y la segunda no se puede pedir que
// alguien la cuente a mano cada vez que se toca un angulo del horneado.
const TIPS = ANCLAS.base.tips;


/** Las luces de navegacion del avion del jugador, en PANTALLA (las puntas ya resueltas con su giro). */
// (las puntas que llegan son las de la ESTELA, corridas TIP_OUT afuera del ala: las luces van EN la punta)
// (17/12, el autor via DEMO: "¿por que mis numerales tienen las luces en la punta y yo en el medio?"): las puntas llegan en
// pixeles de MUNDO medidas con `spW`, pero el sprite se dibuja adentro de una escala mas (U = 1,5: la silueta lo dice, su
// transformacion es 1,5 veces la del mundo) — la luz caia a 2/3 del ala. Se corrige con la escala de verdad del dibujo
function navMias(lx, ly, rx, ry, cx, cy, k) {
  const B = ctx.getTransform(), sil = silueta;
  const kS = sil ? Math.hypot(sil.m.a, sil.m.b) / (Math.hypot(B.a, B.b) || 1) : 1;
  const en = (p, c) => c + (p - c) / TIP_OUT * kS;
  navLuces(en(lx, cx), en(ly, cy), en(rx, cx), en(ry, cy), cx, cy, k, plane.x, PZ, 1, 0);
}
/** LAS LUCES DE NAVEGACION de un avion propio en PANTALLA: roja a la izquierda, verde a la derecha y el
 *  destello blanco, con su reflejo si abajo hay agua. `wx, wz` = donde esta en el mundo (para el agua de
 *  abajo), `f` = su escala relativa al lider, `ph` = la fase del destello (que no titilen todos juntos).
 *  La usan el lider y la formacion del despegue (render/squad.js, 13/11). */
// (17/12, el autor via DEMO: "las luces y el reflejo del mio estan bien, los de los numerales no"): el agua de abajo se decidia
// por avion, en SU punto del mundo, y en la pista el tuyo reflejaba y los de al lado no. Ahora el agua se mira donde esta
// el LIDER (`aguaDe` = [x, z] del lider; los numerales lo pasan): despegan del mismo piso, reflejan igual
/** LAS PUNTAS CON LUZ DEL ULTIMO CUADRO, en pantalla, con su `wz` (17/12): el reflejo de la pista de noche (world.js
 *  drawLucesPista) se dibuja ANTES que los aviones y ponia el pie de cada luz a una semienvergadura fija —la tuya, en
 *  metros—: en los numerales, mas grandes en pantalla, caia adentro del ala. Ahora cae donde se dibujo la luz. */
export const navPuntas = [], navPrev = [];   // (navPrev: las del cuadro anterior, que son las que lee la pista)
let navCuadro = -1;
let altoLider = 7;   // (px de pantalla de la luz del lider a su suelo, el ultimo cuadro — lo usan los numerales)
export function navLuces(lx, ly, rx, ry, cx, cy, k, wx, wz, f = 1, ph = 0, aguaDe = null) {
  if (navCuadro !== run.t) { navCuadro = run.t; navPrev.length = 0; navPrev.push(...navPuntas); navPuntas.length = 0; }
  // …Y EL LARGO DEL REFLEJO, el del lider a la escala de este: los numerales van con el centro casi al ras del piso de su
  // puesto (la luz quedaba a 0,1 px del suelo y el reflejo no salia), el tuyo a 1,2 m. Con `aguaDe`, el suelo va a la
  // misma distancia de la luz que en el tuyo
  const ySup = proj(wx, 0, wz).y;
  navPuntas.push({ lx, rx, wz, aguaDe: !!aguaDe });   // (17/12: el reflejo en la PISTA va al pie de estas — render/world.js drawLucesPista)
  const sobreAgua = aguaDe ? !esTierraEn(aguaDe[0], run.dist + aguaDe[1]) : !esTierraEn(wx, run.dist + wz);
  if (!aguaDe) altoLider = ySup - ly;   // (desde la LUZ: en los numerales el ala cae mas abajo del centro que en el tuyo)
  const t = Math.max(1, 2 * f), R = Math.max(2.5, 4 * f);   // (22/11: halo chico — "mucha luz, no se entiende nada")
  const una = (x, y, hex, rgb, a) => {
    nucleoLuz(x, y, t * 0.42, rgb, Math.min(1, a * 1.6));   // (22/11: redonda, no el cuadrado de antes)
    luz(ctx, x, y, R, rgb, Math.min(1, a * 0.5));
    if (sobreAgua) reflejoLuz(x, y, aguaDe ? y + altoLider * f : ySup, F / wz, hex, rgb, a * 0.8);
  };
  una(lx, ly, '#ff4a3a', [255, 70, 50], 0.6 * k);
  una(rx, ry, '#4aff7a', [70, 255, 120], 0.6 * k);
  if (Math.sin(run.t * 1.3 * 6.283 + ph) > 0.82) una(cx, cy - 2 * f, '#f4f8ff', [230, 240, 255], 0.9 * k);
}

/** LOS ROTORES de un helicoptero: por cada uno, las palas girando sobre la elipse medida en la hoja (`r` =
 *  [cubo x, y, punta a lo ancho x, y, punta a lo largo x, y], en fraccion del cuadro desde el centro) y un
 *  disco apenas marcado — lo que el ojo ve de un rotor a fondo. Cada pala deja dos fantasmas atras: a 60 cuadros
 *  por segundo, sin estela, unas palas que giran rapido parecen quietas o para atras. */
// LAS HELICES (25/11, el Neptune: `N[i][2] === 'z'`, tools/blender/modelos_aviones.py `_helice`): el mismo dibujo,
// giran todas para el mismo lado y mas rapido, con el disco un poco mas marcado. Van DETRAS del avion (26/11, el autor:
// "están en la parte de atrás, es como si tuviese las hélices atrás"): la camara mira desde la cola, asi que la gondola
// tapa el centro del disco y lo que asoma alrededor es la helice, adelante.
function rotores(w, h, R, N, helices = false) {
  if (!R || !N) return;
  for (let i = 0; i < R.length; i++) {
    if (!N[i] || (N[i][2] === 'z') !== helices) continue;
    const [hx, hy, ax, ay, bx, by] = R[i], n = N[i][0];
    const cx = hx * w, cy = hy * h, ux = (ax - hx) * w, uy = (ay - hy) * h, vx = (bx - hx) * w, vy = (by - hy) * h;
    const at = (a, f = 1) => [cx + (ux * Math.cos(a) + vx * Math.sin(a)) * f, cy + (uy * Math.cos(a) + vy * Math.sin(a)) * f];
    // el disco
    ctx.globalAlpha = helices ? 0.16 : 0.10; ctx.fillStyle = '#c9d2d6'; ctx.beginPath();
    for (let k = 0; k <= 32; k++) { const [x, y] = at(k / 32 * Math.PI * 2); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.fill();
    // las palas (los dos rotores del Chinook giran al reves uno del otro)
    const sen = helices ? 1 : (i % 2 ? -1 : 1);
    const giro = run.t * (helices ? 13 : 9.5) * sen + i * 0.7;
    ctx.strokeStyle = '#1d2124'; ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1, Math.hypot(ux, uy, vx, vy) * 0.7 * N[i][1]);
    for (const [atras, al] of [[0.34, 0.18], [0.17, 0.35], [0, 0.85]]) {
      ctx.globalAlpha = al; ctx.beginPath();
      for (let p = 0; p < n; p++) {
        const a = giro - atras * sen + p * Math.PI * 2 / n;
        const [x, y] = at(a);
        ctx.moveTo(cx, cy); ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1; ctx.lineCap = 'butt';
}

/** VORTICES DE PUNTA DE ALA. `f` es la FUERZA (0 = nada): con un booleano no se podia pedir
 *  "fuerte en la pirueta y suave con turbo", que es exactamente para lo que existe. */
function tipTrail(lx, ly, rx, ry, f) {
  const on = f > 0.01;
  // QUITAR con la sonda __tipdbg. Se guardan las DOS puntas ya resueltas: es lo unico que
  // permite afirmar "siguen al ala" y "giran con el tonel" con numeros en vez de con la vista.
  TIP_DBG.f = +f.toFixed(2); TIP_DBG.n = tips.length;
  TIP_DBG.lx = Math.round(lx); TIP_DBG.ly = Math.round(ly);
  TIP_DBG.rx = Math.round(rx); TIP_DBG.ry = Math.round(ry);
  // UN SALTO NO ES UN VUELO. Si el avion aparecio en otro lado —un relevo, volver de un menu, el
  // corte a otra fase— el hilo viejo no es estela: es basura de la vida anterior colgada en el
  // aire. Se tira entera y se empieza de nuevo, en vez de dibujar una raya del punto muerto al
  // punto vivo.
  const ult = tips[tips.length - 1];
  if (ult && Math.abs(ult.rx - rx) + Math.abs(ult.ry - ry) > 40) tips.length = 0;
  if (on) tips.push({ lx, ly, rx, ry });
  else if (tips.length) tips.shift();
  while (tips.length > TIP_N) tips.shift();
  const n = tips.length;
  for (let i = 0; i < n; i++) {
    const p = tips[i];
    const viejo = n > 1 ? 1 - i / (n - 1) : 0;      // 1 = la muestra mas vieja, la punta del hilo
    // La V se abre POCO y se hunde MUCHO. Con 10/5.5 los hilos salian disparados a los costados y
    // quedaban flotando a la altura del fuselaje, como dos rayas sueltas al lado del avion en vez
    // de algo que sale de el. Visto desde atras y desde arriba, lo que hace un vortice es caer:
    // casi todo el recorrido es hacia abajo y apenas se abre.
    // La V se abre POCO comparado con lo que cae: un vortice visto desde atras y desde arriba
    // sobre todo SE HUNDE. La apertura acompaña al largo pero muy amortiguada — a la par, el hilo
    // se iria a los costados y volveria a leerse como dos rayas sueltas al lado del fuselaje.
    // HACIA DONDE SE VA EL HILO (13/9). Antes caia DERECHO —`dy = viejo * TIP_CAIDA`— y se abria
    // apenas. Mirando para adelante en el pasillo eso pasaba por un vortice que se hunde, pero en
    // la vista del PODER, que mira desde 35° al costado, se leia como dos piolas colgando del ala.
    //
    // Ahora se va POR LA PERSPECTIVA: alejandose del PUNTO DE FUGA, (W/2, HOR), que es adonde
    // converge todo lo que pasa de largo. Es la misma direccion en la que se van el mar, los
    // obstaculos y el rocio (systems/vuelo.js), asi que el hilo queda EN LINEA con el vuelo mire
    // la camara desde donde mire, en vez de tener una direccion propia que solo cierra de frente.
    // La apertura extra (`dx`) se queda: es lo que separa los dos hilos entre si.
    const dx = viejo * 3.4 * (1 + (TIP_CAIDA / 9 - 1) * 0.35);
    // el MISMO rayo que el barrido del desenfoque y que el rocio: radial puro desde el punto de
    // fuga, sin achatar (el barrido smerea escalando el cuadro, asi que cada pixel se estira sobre
    // su propio rayo).
    // …y con el GIRO DEL MUNDO descontado, por lo mismo que el rocio (systems/vuelo.js): el hilo se
    // dibuja adentro de la rotacion y el barrido se hace despues, sobre el cuadro ya rotado.
    const hz = hzWorld(), hc = Math.cos(hz), hs = Math.sin(hz);
    const fuga = (tx, ty) => {
      const rx0 = tx - W / 2, ry0 = ty - H / 2;
      const fx2 = W / 2 + rx0 * hc - ry0 * hs, fy2 = H / 2 + rx0 * hs + ry0 * hc;
      const ex = fx2 - W / 2, ey = fy2 - HOR;
      const d = Math.max(1, Math.hypot(ex, ey));
      let ux = (ex / d) * hc + (ey / d) * hs, uy = -(ex / d) * hs + (ey / d) * hc;
      // (7/12, el autor: "Si voy para arriba con el turbo los hilos de las alas vienen desde arriba… tienen que ir desde
      // las alas hacia ABAJO; y lo mismo al bajar"): al trepar la camara deja el punto de fuga DEBAJO del avion y el hilo
      // subia. El hilo es por donde pasaste: trepando queda abajo, picando queda arriba (TIP_VY m/s = del todo vertical)
      const kv = Math.max(-1, Math.min(1, (plane.vy || 0) / TIP_VY));
      if (kv) { uy = uy * (1 - Math.abs(kv)) + kv; ux *= 1 - Math.abs(kv); const m = Math.max(1e-6, Math.hypot(ux, uy)); ux /= m; uy /= m; }
      return [ux * viejo * TIP_CAIDA, uy * viejo * TIP_CAIDA];
    };
    const [flx, fly] = fuga(p.lx, p.ly), [frx, fry] = fuga(p.rx, p.ry);
    const w = 1 + viejo * 1.1 * (0.55 + f * 0.45);   // fino: a 3.4 px eran bloques, no un hilo
    // el apagado por edad se AFLOJO junto con el largo (0.85 -> 0.72): con la caida al triple, la
    // cola del hilo quedaba tan tenue que la mitad de lo que se gano en largo no se veia.
    ctx.globalAlpha = (1 - viejo * 0.72) * 0.5 * (0.35 + f * 0.65);
    const c = viejo < 0.45 ? P.foam : P.crest;
    px(p.lx + flx - dx - w / 2, p.ly + fly - w / 2, w, w, c);
    px(p.rx + frx + dx - w / 2, p.ry + fry - w / 2, w, w, c);
  }
  ctx.globalAlpha = 1;
}

/** Los DOS fogonazos, colocados en la RAIZ DEL ALA. Al alabear tienen que acompañar al ala y no
 *  quedarse horizontales: la POSICION gira siempre con el alabeo, y la INCLINACION del fogonazo
 *  entra recien pasada la mitad del giro — antes no se notaria y solo ensuciaria el pixel art
 *  (rotar rectangulos chicos unos pocos grados los deja con los bordes sucios). */
function muzzles(bank) {
  const a = bank * 1.05;                       // ~60° a fondo: el mismo giro que traen los frames
  const ca = Math.cos(a), sa = Math.sin(a);
  const ab = Math.abs(bank);
  const tilt = ab > 0.5 ? a * (ab - 0.5) / 0.5 : 0;
  // (UN SOLO CAÑON, la falla media de data/fallas.js: el fogonazo del lado que tira y nada mas)
  for (const gx of run.falCanon === 2 ? [5] : [-5, 5]) {
    const gy = -1;
    ctx.save();
    ctx.translate(gx * ca - gy * sa, gx * sa + gy * ca);
    if (tilt) ctx.rotate(tilt);
    muzzle(0, 0);
    ctx.restore();
  }
}

// LOS FOGONAZOS ESTRELLA (autor, 4/10: "apliquemos los fogonazos del avion con los que hicimos de
// Blender, o hacer nuevos tipo estrella, y que se vean tambien en rasante"). Las mismas cinco capas del
// fuego horneado (tools/blender/modelos_fuego.py, CAPAS: rojo apagado afuera → nucleo casi blanco),
// ahora como ESTRELLA de puntas que cambian en cada disparo — la boca encendida vista de punta.
//
// DONDE: en las raices de las alas, sacadas de las PUNTAS que mide el horno para la hoja y la pose que
// se esta dibujando (`tips`). Antes iban a ±5 px fijos y debajo del sprite: en la hoja del poder
// RASANTE (tres cuartos de costado) ese lugar es el fuselaje, y no se veian nunca.
const FOGON = ['#cf4d16', '#f07c22', '#ffb43c', '#ffe08a', '#fff6d8'];
// (de la raiz a la punta, donde van los cañones: por avion, BOCAS en data/planes.js — 17/12)
// CUANDO SE VE: los 0,05 s que siguen a cada tiro (run.tiroT). Antes se miraba `fireT > 0.06`, que
// solo servia a 9 tiros/s: a 18 el cuadro entre tiros es mas corto que eso y el fogonazo no salia.
// Con la de ORO (31,5/s) queda prendido toda la rafaga, cambiando de estrella en cada cuadro.
const FOGON_DUR = 0.05;
const fogonOn = () => run.tiroT < FOGON_DUR;
// CON EL PODER (23/12, UPGRADE): a 45 grados la boca de este lado asoma adelante del ala; la del otro, detras de la trompa. Lo que se corre el cañon
// hacia adelante, en fraccion del cuadro. `RAS_TIRA`: para donde apunta en el dibujo (rad)
const RAS_BOCA = { X: 0.17, Y: 0.0 }, RAS_TIRA = -0.2;
const bocaEn = (tx, ty, spW, spH, B, ras) => { const v = ras && fuegoNuevo(); return [tx * spW * B.raiz + (v ? RAS_BOCA.X * spW : 0), ty * spH * B.raiz + B.dy * spH + (v ? RAS_BOCA.Y * spH : 0)]; };
/** El fuego de los cañones con el poder: `cerca` = el de este lado (va ENCIMA del ala), si no el del otro (debajo del avion). */
let tirosRas = 0, tAntes = 9;
function fuegoRas(spW, spH, tp, key, cerca) {
  if (!tp) return;
  if (!cerca) { if (run.tiroT < tAntes) tirosRas++; tAntes = run.tiroT; }
  if (run.tiroT > 0.45) return;
  const B = bocasDe(key), P = [[tp[0], tp[1]], [tp[2], tp[3]]].map(([x, y]) => bocaEn(x, y, spW, spH, B, true)).sort((a, b) => b[1] - a[1]), q = P[cerca ? 0 : 1], met = METRALLAS[run.metralla] || METRALLAS[1];
  fuegoDeCanon(q[0], q[1], RAS_TIRA, spW / 84, run.tiroT, tirosRas, met.cad, 0.8 + 0.2 * met.fogon);
}
function fogonazos(spW, spH, tp, key) {
  if (!tp) return;
  const B = bocasDe(key);
  // la escala del sprite (84 = el cuadro de la hoja base), y CRECE CON LA METRALLA (autor, 9/10):
  // comun, plata y oro, `fogon` en METRALLAS (data/tuning.js)
  const k = spW / 84 * (METRALLAS[run.metralla] || METRALLAS[1]).fogon;
  // (UN SOLO CAÑON — la falla media —: solo la raiz de un lado)
  for (const [tx, ty] of run.falCanon === 2 ? [[tp[2], tp[3]]] : [[tp[0], tp[1]], [tp[2], tp[3]]]) estrellaFogon(tx * spW * B.raiz, ty * spH * B.raiz + B.dy * spH, k);
}
// LAS BOCAS EN PANTALLA, para las trazadoras (primero las del poder RASANTE (17/12, el autor: "en rasante a 45 grados se ven feos los
// disparos"). La bala nace en el mundo a ±GUN_X del centro, pero la hoja a 45° pone los cañones en las raices del ala: sin
// esto la rafaga salia de atras del fuselaje. Se guardan en pixeles del lienzo (con la transformacion del sprite) y
// render/ammo.js las pasa a sus coordenadas. `t`: cuando — vieja, no vale (el poder termino).
export const bocasRas = { t: -1, pts: null, key: null, ras: false };
function marcarBocas(spW, spH, tp, key, ras) {
  if (!tp) { bocasRas.t = -1; return; }
  const B = bocasDe(key);
  const m = ctx.getTransform();
  bocasRas.pts = [[tp[0], tp[1]], [tp[2], tp[3]]].map(([tx, ty]) => m.transformPoint(new DOMPoint(...bocaEn(tx, ty, spW, spH, B, ras))));
  bocasRas.key = key; bocasRas.ras = !!ras; bocasRas.t = performance.now();
}
function estrellaFogon(x, y, k) {
  const big = Math.random() < 0.45;                // no todos los disparos son iguales
  const r = (big ? 7 : 5) * k * (0.85 + Math.random() * 0.3);
  const puntas = Math.random() < 0.5 ? 4 : 5, giro = Math.random() * Math.PI;
  for (let i = 0; i < FOGON.length; i++) {
    const kk = 1 - i * 0.19;
    ctx.globalAlpha = i === 0 ? 0.75 : 1;
    ctx.fillStyle = FOGON[i];
    ctx.beginPath();
    for (let j = 0; j < puntas * 2; j++) {
      const a = giro + j * Math.PI / puntas;
      const rr = (j % 2 ? r * 0.3 : r * (0.8 + 0.4 * Math.random())) * kk;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.85);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
  luz(ctx, x, y, (big ? 11 : 8) * k, [255, 190, 90], big ? 0.9 : 0.6);
}

/** FOGONAZO del canon (el de antes: queda para el avion sin hoja horneada). Antes eran dos rectangulos blancos de 3x2 que a esta resolucion se leian
 *  como dos ladrillos. Ahora es un fogonazo de verdad: nucleo caliente, petalos en cruz que
 *  cambian por disparo, y un halo tenue. Todo en pixeles enteros — nada de degrade. */
function muzzle(x, y) {
  const big = Math.random() < 0.45;                 // no todos los disparos son iguales
  ctx.globalAlpha = 0.35;                           // halo: da calor sin ensuciar el sprite
  px(x - 2, y - 1, 4, 3, '#e8a33d');
  ctx.globalAlpha = 1;
  px(x - 1, y, 2, 1, '#fff6d8');                    // nucleo blanco caliente
  px(x, y - 1, 1, 3, '#ffe9a8');                    // eje vertical
  px(x - 2, y, 1, 1, '#ffcc66'); px(x + 2, y, 1, 1, '#ffcc66');   // petalos laterales
  if (big) {                                        // fogonazo largo: se estira hacia atras
    px(x, y + 2, 1, 2, '#f0a63a');
    px(x - 3, y, 1, 1, '#d97a26'); px(x + 3, y, 1, 1, '#d97a26');
  }
  if (Math.random() < 0.5) px(x + (Math.random() < 0.5 ? -2 : 2), y + 2, 1, 1, '#c9631f');   // chispa
  // el fogonazo ILUMINA un instante (render/brillo.js): es lo que hace que una rafaga se sienta
  luz(ctx, x, y, big ? 9 : 6, [255, 190, 90], big ? 0.85 : 0.55);
}

/** TREN DE ATERRIZAJE (`g`: 1 bajado en la pista → 0 recogido). Vista trasera: las dos patas
 *  principales bajo la raiz del ala y, asomando entre medio, la de proa.
 *
 *  SE RECOGE DERECHO PARA ARRIBA, sin plegado. El tren se dibuja DEBAJO del sprite, asi que al
 *  subir las ruedas se meten solas detras del ala y desaparecen — alcanza para leer el gesto. Una
 *  version anterior las juntaba ademas hacia el fuselaje: a este tamaño el pliegue no se leia como
 *  pliegue, las tres ruedas se fusionaban en un ladrillo negro.
 *
 *  TAMAÑO: la rueda es de 2x2 px de diseño. Parece poquisimo escrito, pero el avion entero mide
 *  ~30 px de punta a punta de ala: cualquier cosa mas grande le cuelga como un tren de carga.
 *
 *  Las medidas verticales salen de medir las hojas horneadas: el frame es de 84 px con el avion
 *  centrado, el ala apoya en y=47..49 y la panza termina en y=52 — que en esta escala (0.567 px
 *  de diseño por px de hoja) son el 3.4 y el 5 de abajo. Si se rehornean los aviones, remedir. */
/** EL TREN, dibujado en el ORIGEN del contexto actual.
 *
 *  `u` dice cuantos pixeles vale una unidad de la grilla de diseño en ese contexto: el jugador lo
 *  llama con 1, porque ya esta adentro de su `ctx.scale(U, U)`; la FORMACION del escuadron lo
 *  llama con `U * f`, porque dibuja en pixeles de mundo y cada companero esta a otra distancia.
 *
 *  Que el escuadron use ESTE dibujo y no una copia es el punto: despegan con vos, con el mismo
 *  tren que vos. Dos rutinas de rueda serian un escuadron con dos aviones distintos, y la que no
 *  se mira se pudre. */
// ============================ EL AVION REMENDADO ============================
//
// LA LEY 4 de la simbiosis piloto-avion (GUION_3 §9d): la celula junta parches, remaches nuevos y
// pintura que no coincide mision tras mision, Y NADIE LO MENCIONA. No hay linea de dialogo, no hay
// cartel, no hay contador en el HUD. Al final el jugador vuela un animal remendado que reconoce de
// memoria — y eso hace todo el trabajo solo. Si algun dia aparece un texto explicando esto, esta
// mal hecho: el texto le roba el hallazgo al jugador.
//
// POR QUE ES UN OVERLAY Y NO UN SPRITE. Los aviones estan HORNEADOS (tools/bake_planes.html, y las
// MARCAS de data/skins.js): una variante por nivel de daño multiplicaria las hojas —tres filas por
// nueve columnas, dos hojas, por cada skin de piloto— y el juego ya viene grande. Los parches se
// pintan ENCIMA del frame y adentro del mismo contexto que lo dibujo, asi que heredan gratis el
// alabeo, el cabeceo, el bob, la vibracion y el achique del turbo.
//
// DETERMINISTAS, NUNCA `Math.random()`. Un parche sorteado por cuadro no es un parche: es ruido, y
// a 60 fps el avion titila entero. La forma de cada uno sale de `azarP(i, k)`, funcion PURA del
// indice — la misma chapa en el mismo lugar, cuadro tras cuadro y partida tras partida.
//
// ------------------------------- LA ESCALA MANDA -------------------------------
// EL AVION MIDE 21 PIXELES DE ALTO adentro de un frame de 84, y en pantalla el ala entera es una
// banda de ~3,5 px de diseño. Medido con tools (el perfil opaco del frame nivelado, col 4 / fila 1):
//
//     v = -0.119 .. -0.083   el timon, 1 px de ancho
//     v = -0.071 .. -0.048   el estabilizador horizontal, ±0.15
//     v = -0.036 ..  0.012   el fuselaje, ±0.09
//     v =  0.024 ..  0.095   EL ALA, abriendo de ±0.24 a ±0.321 (la punta cae en 0.083)
//
// A ESE TAMAÑO no existe "un panel con sus cuatro remaches": existe UN PIXEL mas claro al lado de
// otro. Toda la gramatica de abajo esta escrita en pixeles enteros por eso. La primera version de
// esto tenia manchas de 0.075 del frame y colores gris claro (#a9b6b3): en pantalla se leian como
// chatarra flotando AL LADO del avion, no como chapa sobre el ala.
//
// Y LOS COLORES SALEN DEL CAMUFLAJE MEDIDO, no de la paleta de la UI: el A-4 horneado es marron
// #5f4021 en el ala interna, oliva #353b20 en la externa y #45311d en la panza del fuselaje. Una
// reparacion tiene que ser del mismo mundo que eso — otra partida del mismo verde, primer sin
// tapar, chapa nueva mas clara. Un gris azulado ahi es un agujero, no un parche.

/** Ruido determinista: mismo (i,k) → mismo numero, siempre. No es azar: es una tabla que no ocupa. */
const azarP = (i, k) => { const x = Math.sin((i + 1) * 91.7 + k * 47.13) * 43758.5453; return x - Math.floor(x); };

// LA PINTURA QUE NO COINCIDE. Ninguno es el color del avion: esa es toda la idea. Son lo que habia
// en el deposito de Rio Grande — otra partida de verde, primer antioxido que nadie llego a tapar,
// chapa nueva todavia sin envejecer.
const PIEL = {
  chapa:  '#6d7052',   // panel de reemplazo: mas claro que el oliva, del mismo palo
  brillo: '#8b8d68',   // el filo de arriba de la chapa nueva
  verde:  '#4a5230',   // otra partida de pintura verde
  primer: '#6b4a2a',   // primer antioxido, ni llegaron a pintarlo
  hollin: '#241f14',   // el borde chamuscado de lo que hubo abajo
  remache:'#1b1d12',   // el remache a contraluz
};

/** Cuanto tarda un parche en terminar de asomar, en unidades de `nivel()`. Sin esto aparecerian de
 *  golpe al cruzar su umbral y el avion daria un salto entre dos misiones. */
const RAMPA = 0.14;

// LAS VARAS DE LOS PARCHES (donde cae la punta del ala en la pose nivelada, y la semi-envergadura
// nivelada) ESTABAN ACA COMO CONSTANTES, copiadas de TIPS[1][4] con la nota de que salian de ahi.
// Ahora se leen de la tabla de anclas de la hoja que se este dibujando — porque hay dos hojas y
// cada una tiene su propia punta de ala. Ver `parches()`.

// LA CHAPERIA, EN ORDEN DE APARICION. Cada entrada es una reparacion concreta y esta puesta a mano
// sobre chapa que existe — no son manchas decorativas sorteadas sobre el frame.
//   u      a lo largo del ALA: -1 punta izquierda · 0 el fuselaje · +1 punta derecha
//   v      altura ABSOLUTA en el frame nivelado, desde el centro (la tabla del perfil de arriba)
//   w/h    tamaño en fraccion del ANCHO del frame; en pantalla se redondea a pixeles enteros
//   desde  a partir de que `nivel()` empieza a asomar
//
// EL ORDEN CUENTA UNA HISTORIA: primero la punta del ala derecha —lo que primero raspa cuando pasas
// bajo—, despues la panza (el fuego de superficie viene de abajo), despues el fuselaje, y el
// estabilizador —lo ultimo que se rompe y lo primero que se nota— recien pasada la mitad.
const PARCHES = [
  { u:  0.72, v:  0.072, w: 0.062, h: 0.020, tipo: 'panel',    desde: 0.05 },  // punta del ala derecha
  { u: -0.45, v:  0.050, w: 0.050, h: 0.018, tipo: 'mancha',   desde: 0.12 },  // ala izquierda, media
  { u:  0.40, v:  0.038, w: 0.048, h: 0.014, tipo: 'remaches', desde: 0.20 },  // costura del encastre der
  { u: -0.72, v:  0.078, w: 0.058, h: 0.018, tipo: 'panel',    desde: 0.28 },  // punta del ala izquierda
  { u:  0.00, v: -0.006, w: 0.050, h: 0.022, tipo: 'mancha',   desde: 0.36 },  // el lomo del fuselaje
  { u: -0.22, v:  0.042, w: 0.042, h: 0.014, tipo: 'remaches', desde: 0.44 },  // encastre izquierdo
  { u:  0.55, v:  0.062, w: 0.052, h: 0.018, tipo: 'panel',    desde: 0.52 },  // ala derecha, media
  { u:  0.31, v: -0.060, w: 0.038, h: 0.016, tipo: 'panel',    desde: 0.60 },  // EL ESTABILIZADOR
  { u: -0.85, v:  0.083, w: 0.040, h: 0.014, tipo: 'mancha',   desde: 0.68 },  // la punta pelada
  { u:  0.18, v:  0.088, w: 0.046, h: 0.014, tipo: 'mancha',   desde: 0.76 },  // hollin bajo la raiz
  { u: -0.55, v:  0.068, w: 0.046, h: 0.014, tipo: 'remaches', desde: 0.84 },  // media ala izquierda
  { u:  0.00, v:  0.030, w: 0.036, h: 0.016, tipo: 'panel',    desde: 0.92 },  // la panza, entre las alas
];

/** LOS PARCHES, encima del sprite y adentro de su mismo contexto.
 *
 *  @param mw,mh  el frame ya dibujado, en unidades de diseño (por eso las fracciones son del frame)
 *  @param T      las puntas de ala MEDIDAS de ESTA pose (la misma tabla TIPS que usa la estela). Se
 *                usa para dos cosas: correr los parches a lo largo del ala segun cuanto se acorto
 *                la envergadura, y ACOSTARLOS con ella al banquear. Sin esto los parches se quedan
 *                horizontales mientras el ala se para, que es cuando mas se los mira.
 *  @param n      `nivel()` de core/desgaste.js — a 0 esta funcion no dibuja NADA
 */
const PARCHE_Z = [0.42, 0.7, 0.3, 0.42, 0.9, 0.35, 0.55, 0, 0.3, 0.55, 0.62, 0.5];   // cuanto adelante del borde de atras del ala va cada uno (m)
/** …SOBRE EL AVION NUEVO (25/12): los mismos doce, puestos en el ala de la pose que se dibujo y recortados contra el avion. */
function parchesNuevos(mw, n) {
  return sobreLaChapa(ctx, (x, punto, k) => {
    const pon = (px0, py0, w, h, c) => { x.fillStyle = c; x.fillRect(px0, py0, w, h); };
    PARCHES.forEach((p, i) => {
      const a = (n - p.desde) / RAMPA; if (a <= 0 || i === 7) return;   // (el del estabilizador, no: no se sabe donde cae)
      const al = Math.min(1, a), [cx, cy] = punto(p.u, PARCHE_Z[i]), [ex, ey] = punto(p.u + 0.1, PARCHE_Z[i]);
      const w = Math.max(1, Math.round(p.w * mw * k * Math.min(1, Math.hypot(ex - cx, ey - cy) / Math.max(1, mw * k * 0.032)))), h = Math.max(1, Math.round(p.h * mw * k)), m = (ey - cy) / ((ex - cx) || 1);
      // (pegado al ala: cada columna baja lo que baja el ala ahi) · SIN FORMA DE CUADRADO (25/12, el autor: "mejoralos tambien para que no se vean cuadrados"): el
      // borde es mordido y las puntas se afinan; deja ver la chapa y la luz de abajo, y solo la costura y los remaches van firmes
      const med = Math.max(1, (w - 1) / 2);
      for (let j = 0; j < w; j++) {
        const d = j - (w >> 1), q = Math.abs(j - (w - 1) / 2) / med, r1 = azarP(i, j), r2 = azarP(i, j + 40), top = cy - h / 2 + Math.max(-6, Math.min(6, m * d));
        const come = p.tipo === 'mancha' ? q * q * h * 0.45 + r1 * 0.9 : (q > 0.99 ? h * 0.28 : 0) + (r1 > 0.72 ? 1 : 0), qx = Math.round(cx) + d;
        const y0 = Math.round(top + come), y1 = Math.round(top + h - (p.tipo === 'mancha' ? q * q * h * 0.35 + r2 * 0.9 : r2 > 0.8 ? 1 : 0)), alto = Math.max(h < 2 ? 1 : 0, y1 - y0);
        if (p.tipo === 'remaches') { if (j % 2 === 0) { x.globalAlpha = al * 0.7; pon(qx, Math.round(top + h / 2), 1, 1, PIEL.remache); } continue; }
        if (!alto) continue;
        if (p.tipo === 'mancha') { x.globalAlpha = al * (0.62 - 0.22 * q); pon(qx, y0, 1, alto, azarP(i, 0) < 0.5 ? PIEL.verde : PIEL.primer); if (r2 > 0.62) { x.globalAlpha = al * 0.35; pon(qx, y1, 1, 1, PIEL.hollin); } continue; }
        x.globalAlpha = al * 0.5; pon(qx, y0, 1, alto, PIEL.chapa);
        if (alto > 1 && r1 < 0.6) { x.globalAlpha = al * 0.35; pon(qx, y0, 1, 1, PIEL.brillo); }
        if (alto > 1 && (j === 0 || j === w - 1 || j % 4 === 2)) { x.globalAlpha = al * 0.55; pon(qx, y1 - 1, 1, 1, PIEL.remache); }   // los remaches del borde
      }
    });
  });
}

function parches(mw, mh, T, n, AN) {
  if (!(n > 0.001)) return;                       // celula recien salida de fabrica: no hay overlay
  if (parchesNuevos(mw, n)) return;
  // LAS TRES VARAS SALEN DE LA HOJA QUE SE ESTA DIBUJANDO, no de constantes.
  //   punta  donde cae la punta del ala en la pose nivelada: el cero contra el que estan medidas
  //          las `v` de la tabla
  //   ala    la semi-envergadura nivelada: la vara del escorzo
  //   kv     cuanto hay que reescalar las ALTURAS al pasar de una hoja a la otra. Las doce `v`
  //          estan escritas contra el perfil de la hoja base; en otra hoja el avion ocupa otra
  //          fraccion del frame, asi que se estiran por la relacion de alturas en vez de
  //          re-inventarse. No es exacto —desde tres cuartos el perfil ademas se REORDENA— y por
  //          eso los dos parches que no estan sobre el ala (el lomo y el estabilizador) son los
  //          que peor caen. Los diez del ala, que son los que se ven, quedan donde van.
  const punta = AN.tips[1][4][1], ala = AN.tips[1][4][2];
  const kv = AN.alto / ANCLAS.base.alto;
  // EL FUSELAJE ESTA ENTRE LAS DOS PUNTAS. Sacarlo de la tabla en vez de fijarlo en 0 es lo que hace
  // que la fila de parches se incline CON el ala: la linea que las une es la linea del ala.
  const mx = (T[0] + T[2]) / 2, my = (T[1] + T[3]) / 2;
  for (let i = 0; i < PARCHES.length; i++) {
    const p = PARCHES[i];
    const a = (n - p.desde) / RAMPA;
    if (a <= 0) continue;                         // a este todavia no le toco
    const al = a > 1 ? 1 : a;
    const su = p.u < 0 ? -p.u : p.u;
    const lx = (p.u > 0 ? T[2] : T[0]) - mx, ly = (p.u > 0 ? T[3] : T[1]) - my;
    const x = (mx + su * lx) * mw;
    // la `v` de la tabla esta medida en el frame NIVELADO; lo que la pose agrega es la INCLINACION
    // de la linea del ala, que es exactamente `(my + su*ly) - punta`.
    // EL TOPE, CONTRA LA SILUETA Y NO CONTRA LA CAJA. Las alturas estan escritas sobre el perfil
    // de la hoja base y desde otro punto de vista ese perfil se REORDENA —el timon deja de asomar
    // arriba, el estabilizador tapa el fuselaje— asi que una `v` puede terminar apuntando al
    // cielo. La primera version lo recortaba contra la CAJA de la pose y no alcanzo: adentro de un
    // rectangulo todavia hay cielo, y ahi seguian flotando tres de los doce. Lo marco Matias
    // mirando la lamina.
    //
    // Ahora se recorta contra `perfil`, que es la silueta opaca medida en 13 franjas a lo ancho:
    // "a esta altura del ala, el avion va de aca hasta aca". Un parche no puede quedar afuera del
    // avion ni aunque la tabla lo pida.
    let vy = my + su * ly - punta + p.v * kv;
    const fr = AN.perfil[Math.max(0, Math.min(AN.perfil.length - 1,
      Math.floor((x / mw + 0.5) * AN.perfil.length)))];
    if (fr && fr[1] > fr[0]) vy = Math.max(fr[0] + p.h / 2, Math.min(fr[1] - p.h / 2, vy));
    const y = vy * mh;
    // ESCORZO: banqueado, el ala se ve casi de canto y una chapa pegada a ella se angosta igual que
    // la chapa de verdad. Se nota mas cuanto mas afuera esta, de ahi que se mezcle con `su`.
    const esc = Math.min(1, Math.abs(lx) / ala);
    const w = Math.max(1, Math.round(p.w * mw * (1 - su * (1 - esc) * 0.85)));
    const h = Math.max(1, Math.round(p.h * mw));
    const x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
    ctx.globalAlpha = al * 0.9;
    if (p.tipo === 'remaches') {
      // UNA COSTURA DE REMACHES NUEVOS. No es una chapa: es la fila de puntos que dejo el que la
      // atornillo. Puntos sueltos y no una linea continua — una linea continua se lee como un cable.
      for (let k = 0; k * 2 < w; k++) px(x0 + k * 2, y0 + (azarP(i, k) < 0.3 ? 1 : 0), 1, 1, PIEL.remache);
    } else if (p.tipo === 'mancha') {
      // PINTURA QUE NO COINCIDE. Dos rectangulos corridos un pixel: a esta escala eso es todo lo que
      // hace falta para que el borde se lea como brochazo y no como calcomania.
      const c = azarP(i, 0) < 0.5 ? PIEL.verde : PIEL.primer;
      px(x0, y0, w, h, c);
      px(x0 + (azarP(i, 1) < 0.5 ? -1 : w - 1), y0 + (h > 1 ? 1 : 0), Math.max(1, Math.round(w * 0.4)), 1, c);
    } else {
      // CHAPA DE REEMPLAZO: mas clara que el resto, con el filo de arriba encendido y un remache en
      // la punta. El filo solo se dibuja si la chapa tiene DOS pixeles de alto — si no, se comeria
      // el parche entero y quedaria una raya clara suelta.
      px(x0, y0, w, h, PIEL.chapa);
      if (h > 1) { ctx.globalAlpha = al * 0.6; px(x0, y0, w, 1, PIEL.brillo); }
      ctx.globalAlpha = al * 0.85;
      px(x0 + w - 1, y0 + h - 1, 1, 1, PIEL.remache);
    }
    ctx.globalAlpha = 1;
  }
}

export function drawGear(g, u) {
  if (g <= 0) return;
  const TIRE = '#14181a', RIM = '#6d7679';
  // el ultimo tramo se apaga: a esa altura la rueda ya esta casi toda tapada por el ala y lo poco
  // que asoma no tiene recorrido para irse solo
  ctx.globalAlpha = Math.min(1, g * 5);
  // PATA DE PROA: una rueda mas chica todavia, que apenas asoma por debajo de la panza
  const ny = 3.4 + 3.1 * g;
  if (ny > 5.4) px(-0.5 * u, 5.2 * u, u, (ny - 5.2) * u, TIRE);
  px(-u, ny * u, 2 * u, u, TIRE);
  // PRINCIPALES
  for (const sgn of [-1, 1]) {
    const gx = sgn * 4, gy = 2.6 + 3.4 * g;
    if (gy > 4.2) px((gx - 0.5) * u, 4 * u, u, (gy - 4) * u, TIRE);   // pata, de la raiz del ala
    px((gx - 1) * u, gy * u, 2 * u, 2 * u, TIRE);                     // rueda
    px((gx - 1) * u, gy * u, 2 * u, u, RIM);                          // brillo del cubo: si no, es un cuadrado negro
  }
  ctx.globalAlpha = 1;
}

/** EL TREN HORNEADO (9/10, el autor: "las ruedas se ven feas, y en un tamaño feo"): la capa `tren.png`
 *  de cada avion (tools/blender/modelos.py `tren`), la misma grilla que la hoja base, dibujada con el
 *  MISMO cuadro y el mismo rectangulo que el sprite y DEBAJO de el. Al recogerse (`g` 1 → 0) sube
 *  TREN_SUBE del cuadro —lo que asoma bajo el ala— y el sprite la va tapando; el ultimo tramo se apaga.
 *  Devuelve false si la capa no esta (build web, horno viejo): quien llama cae a drawGear. */
const TREN_SUBE = 0.13;
// …Y SE METE EN EL ALA, NO LA ATRAVIESA (23/11, el autor: "las ruedas al despegar desaparecen muy por encima de la
// trompa del avion"): al subir, las patas asomaban por arriba del ala y al costado del fuselaje. Ahora se recorta todo
// lo que pase de la RAIZ de la pata —la fila mas alta de la capa en ese cuadro, medida una vez de la hoja—: sube y se
// va comiendo contra el ala, como de verdad.
const raizTren = new Map();
function raizDe(im, sx, sy, sw, sh) {
  let m = raizTren.get(im);
  if (!m) { m = new Map(); raizTren.set(im, m); }
  const k = sx + ',' + sy;
  if (m.has(k)) return m.get(k);
  let r = 0;
  try {
    const c = document.createElement('canvas'); c.width = sw; c.height = sh;
    const o = c.getContext('2d', { willReadFrequently: true });
    dibujaHoja(o, im, sx, sy, sw, sh, 0, 0, sw, sh);
    const d = o.getImageData(0, 0, sw, sh).data;
    let top = -1;
    for (let i = 3; i < d.length && top < 0; i += 4) if (d[i] > 8) top = Math.floor((i >> 2) / sw);
    r = top < 0 ? 0 : top / sh;
  } catch (e) { r = 0; }
  m.set(k, r);
  return r;
}
export function drawTren(pl, g, col, row, x, y, w, h, fino) {
  const im = pl && (fino ? pl.tren5 : pl.tren);
  if (!(im && im.complete && im.naturalWidth)) return false;
  if (g <= 0) return true;
  const a0 = ctx.globalAlpha;
  ctx.globalAlpha = a0 * Math.min(1, g * 5);
  const k = pl.px || 1;
  const sx = col * SHEET_FW * k, sy = row * SHEET_FH * k, sw = SHEET_FW * k, sh = SHEET_FH * k, yy = y - (1 - g) * TREN_SUBE * h;
  const corta = g < 1;
  if (corta) { const r = y + raizDe(im, sx, sy, sw, sh) * h; ctx.save(); ctx.beginPath(); ctx.rect(x - w, r, w * 3, h * 2); ctx.clip(); }
  dibujaHoja(ctx, im, sx, sy, sw, sh, x, yy, w, h);
  encimaHd(im, sx, sy, sw, sh, x, yy, w, h, mezclaHd(w, k));
  if (corta) ctx.restore();
  ctx.globalAlpha = a0;
  return true;
}

// `camScale` (opcional): empujon de camara del ESCUADRON al CONTROL LIBRE — agranda SOLO el
// sprite del avion. Acercarse escalando el raster ya dibujado esta prohibido en este juego
// (parte el mar en rayas, ver CAM_ZOOMS en game.js); esta es la version que el plano puede pagar.
/** LA SOMBRA, y la MISMA para el lider y para el escuadron.
 *
 *  Tres barras que se angostan en vez de un rectangulo: a esta resolucion eso ya lee como una
 *  elipse. El alfa cae con la altura porque la sombra es la REFERENCIA DE ALTURA del juego — es
 *  como se ve que estas bajando— y no se apaga nunca del todo (piso 0.08): un avion sin sombra
 *  no se lee como alto, se lee como despegado del mundo.
 *
 *  `f` es la escala del que la proyecta (1 = el lider, que vive clavado en PZ). Esta exportada
 *  por el mismo motivo que `drawGear`: el escuadron dibujaba SU PROPIA sombra —una sola barra,
 *  alfa fijo y apagandose por encima de y=6— asi que en cuanto despegaban se quedaban sin ella
 *  mientras el lider conservaba la suya. Dos rutinas para la misma cosa es un escuadron con dos
 *  aviones distintos, y la que no se mira se pudre. */
// LA FORMA DE LA SOMBRA (25/11, el autor: "mejorar las sombras de los aviones del suelo" — eran tres barras chatas): la
// silueta de un ala en flecha vista de atras y aplastada contra el piso, renglon por renglon de adelante (arriba) hacia
// atras: la trompa, el borde de ataque, el ala entera, el borde de fuga y la cola. [ancho en unidades de `f`, alfa]
const SOMBRA_FORMA = [[4, 0.7], [15, 0.85], [27, 1], [21, 0.9], [9, 0.75]];
/** La sombra con la PLANTA del avion: el dibujo vive en render/sombras.js (11/12). Aca solo se saca la envergadura de este
 *  avion del ancho de su cuadro en pantalla. */
function sombraSilueta(wx, wy, z, f, spr) {
  if (!spr || !(spr.w > 0)) return false;
  return sombraVolador(wx, wy, z, { f, env: spr.w / proj(wx, 0, z).k * SOMBRA.ENVERGADURA, pk: spr.pk, rot: spr.rot, cab: spr.cab, rumbo: spr.rumbo });
}
export function drawShadow(wx, wy, z, f, spr) {
  f = f || 1;
  if (sombraSilueta(wx, wy, z, f, spr)) return;
  const sh = proj(wx, 0, z);
  // ARRIBA SE ABRE Y SE APAGA: la sombra de un avion alto es mas difusa (penumbra) y mas clara — sigue siendo la
  // referencia de altura del juego, asi que nunca se apaga del todo (piso 0.08)
  const alto = Math.max(0, wy), abre = 1 + Math.min(0.6, alto * 0.012), a0 = Math.max(0.08, 0.42 - alto * 0.009);
  const fil = Math.max(0.6, f * 0.55);              // el alto de cada renglon (con la distancia se aplasta)
  const n = SOMBRA_FORMA.length, y0 = sh.y - fil * (n - 1) / 2;
  for (let i = 0; i < n; i++) {
    const [w, k] = SOMBRA_FORMA[i], ww = w * f * abre, yy = y0 + i * fil;
    // la PENUMBRA, apenas mas ancha y tenue, y adentro la sombra plena: el borde no queda cortado a cuchillo
    ctx.globalAlpha = a0 * k * 0.45; px(sh.x - ww * 0.58, yy, ww * 1.16, Math.max(1, fil), '#0c1416');
    ctx.globalAlpha = a0 * k; px(sh.x - ww / 2, yy, ww, Math.max(1, fil), '#0c1416');
  }
  ctx.globalAlpha = 1;
}

/** `ras` = el PODER RASANTE esta puesto. Entra por PARAMETRO y no por import a proposito: es la
 *  convencion 4 de ARQUITECTURA (el que dibuja lee lo que el orquestador le pasa) y ademas evita
 *  sumarle a plane.js una dependencia de systems/ que el trinquete de `lint:layers` mira. */
// EL HIELO EN LAS ALAS (21/11, el autor: "agregale un poco de hielo en las alas, si se puede"; 5/12: "hacerle relieve,
// solo parece pintado encima, hacer 3D"): la costra con espesor y luz, solo en las alas (6/12), esta en render/escarcha.js.
/** LA SILUETA DEL AVION de este cuadro (la hoja, el recorte y la transformacion en pixeles del lienzo), o null:
 *  render/noche.js la usa de mascara (23/11, el autor: "la ola negra se superpone con el avion"). */
let silueta = null, siluetaPrev = null;
export const siluetaAvion = () => silueta;
// LA ESTELA ESTROBOSCOPICA DEL MOMENTUM (28/11, el autor: "debe tener un efecto motion blur / estroboscopico, y el
// nivel 2 mas todavia"): el avion deja COPIAS donde estuvo —una cada TEMPO_ESTELA.PASO s de reloj de pared—, en frio y
// apagandose. Se guarda la posicion de MUNDO y se proyecta con la camara de ahora: la estela es el camino del avion.
// (25/12) LA COPIA YA FILTRADA, por vista del avion y por cuan desenfocada va: con `ctx.filter` en cada pase la maxima costaba 7 ms por cuadro. Se hornea una vez
// en un lienzo chico, con aire alrededor para el desenfoque, y despues es un drawImage pelado
const ESTELA_NIV = 5, estelaCopias = new Map(), estelaIds = new WeakMap(); let estelaId = 0;
/** `W`x`H`: el tamaño en px del lienzo del juego; `px`: lo que se desenfoca la ultima, tambien en px. Devuelve { cv, ex, ey }: el lienzo y su aire, en
 *  fracciones del ancho y del alto del avion. */
function estelaCopia(img, sx, sy, sw, sh, W, H, niv, px) {
  if (!estelaIds.has(img)) estelaIds.set(img, ++estelaId);
  const Wq = Math.max(16, Math.ceil(W / 24) * 24), q = Wq / W, Hq = Math.round(H * q);   // (en pasos: la camara lo cambia de a poco y no hay que hornear por cuadro)
  const id = [estelaIds.get(img), sx, sy, Wq, Hq, niv].join('|'); let c = estelaCopias.get(id);
  if (c) { estelaCopias.delete(id); estelaCopias.set(id, c); return c; }   // (la ultima usada, al final)
  const r = px * q * Math.pow(niv / (ESTELA_NIV - 1), 1.2), a = Math.ceil(Wq * 0.2 + r * 3), capa = document.createElement('canvas'), cv = document.createElement('canvas');
  capa.width = cv.width = Wq + a * 2; capa.height = cv.height = Hq + a * 2;
  const p = capa.getContext('2d'), g = cv.getContext('2d'); p.imageSmoothingEnabled = false; p.translate(a, a);
  const nuevo = estampaAvion(p, img, sx, sy, sw, sh, Wq, Hq); if (!nuevo) dibujaHoja(p, img, sx, sy, sw, sh, 0, 0, Wq, Hq);
  g.filter = (r > 0.3 ? `blur(${r.toFixed(1)}px) ` : '') + 'brightness(1.25) hue-rotate(160deg) saturate(0.6)'; g.drawImage(capa, 0, 0);
  c = { cv, ex: a / Wq, ey: a / Hq };
  if (nuevo || !upgrade('aviones')) { estelaCopias.set(id, c); if (estelaCopias.size > 40) estelaCopias.delete(estelaCopias.keys().next().value); }   // (con la hoja nueva todavia cargando no se guarda)
  return c;
}
const estelaHist = [];   // [{x, y, d}], la mas nueva primero (d: metros de mundo recorridos al dejarla)
let estelaReloj = 0, estelaBase = null, estelaDist = 0;   // (estelaBase: la transformada del mundo al entrar a drawPlane)
// (16/12, el autor: "ni las note"): las copias solo se corrian de COSTADO, y volando derecho quedaban todas debajo del
// avion. Ahora cada copia queda tambien donde estaba el avion en el MUNDO —atras, hacia la camara: mas grande y mas
// abajo—, con el camino que el mundo hizo desde entonces (lento: la concentracion), mas opaca y con brillo sumado
function estelaMomentum(img, sx, sy, sw, sh, dW, dH, s, zP) {
  const nv = S.state === 'play' ? (run.tempoVisual || 0) : 0;
  if (!nv) { estelaHist.length = 0; estelaReloj = 0; return; }
  const E = TEMPO_ESTELA, h2 = nv === 2 ? run.tempoHondo || 0 : 0, va = l => (nv === 2 ? l[1] + (l[2] - l[1]) * h2 : l[nv]), Nf = va(E.N), N = Math.ceil(Nf);   // (25/12: a la MAXIMA se llega de a poco)
  const dtR = 0.3 * Math.min(0.05, (run.dtReal || 0.016) * (run.tempoRel || 1));   // (25/12) el reloj de pared por 0,3: el ritmo de las copias que aprobo el autor (el mundo iba a 0,3), sin atarlo a la escala
  estelaReloj += dtR;
  estelaDist += (run.spd || 0) * dtR * 0.3;
  // (25/12, el autor, con una captura girando: "nunca tan separado, ahi entran como 3 aviones"): ademas del reloj manda la DISTANCIA — nunca mas de E.SEPARA de avion
  // entre una y otra, ni entre la primera y vos. Si en un cuadro se corrio mas que eso, se siembran las del medio
  const suelta = (x, y, d) => { estelaReloj = 0; estelaHist.unshift({ x, y, d }); if (estelaHist.length > N + 1) estelaHist.length = N + 1; };
  if (!estelaHist.length) suelta(plane.x, plane.y, estelaDist);
  else {
    const h = estelaHist[0], L = Math.hypot(plane.x - h.x, plane.y - h.y), n = Math.min(N, Math.floor(L / (E.SEPARA * dW / s.k)));
    if (n) for (let i = 1; i <= n; i++) suelta(h.x + (plane.x - h.x) * i / n, h.y + (plane.y - h.y) * i / n, h.d + (estelaDist - h.d) * i / n);
    else if (estelaReloj >= va(E.PASO)) suelta(plane.x, plane.y, estelaDist);
  }
  const m = ctx.getTransform(), a0 = ctx.globalAlpha, op0 = ctx.globalCompositeOperation;
  // (25/12, el autor: "cerca del avion queda nitido y de a poco va quedando difuminado a medida que va quedando atras… gaussiano de movimiento"): cada copia
  // se reparte en PASES a lo largo de su propio camino (el corrido) y se desenfoca, las dos cosas segun cuan atras esta (`u`)
  const b = estelaBase || m, ult = estelaHist.length - 1;
  const pone = f => {   // la transformada de la copia numero `f` (con decimales: entre dos). false: no hay que dibujarla
    const c = Math.max(0, Math.min(ult, f)), i0 = Math.floor(c), h = estelaHist[i0], h1 = estelaHist[Math.min(ult, i0 + 1)], k = c - i0;
    const z = zP - Math.min(E.ATRAS, (estelaDist - (h.d + (h1.d - h.d) * k)) * E.ATRAS_K); if (z < 4) return false;
    const q = proj(h.x + (h1.x - h.x) * k, h.y + (h1.y - h.y) * k, z), dx = q.x - s.x, dy = q.y - s.y, sc = q.k / s.k;
    if (dx * dx + dy * dy < 1 && Math.abs(sc - 1) < 0.02) return false;   // quieto: no hay estela que mostrar
    ctx.setTransform(m.a * sc, m.b * sc, m.c * sc, m.d * sc, m.e + b.a * dx + b.c * dy, m.f + b.b * dx + b.d * dy);
    return true;
  };
  // (la numero 0, la recien soltada, solo si ya te corriste de ella: derecho queda debajo del avion y no suma)
  const lejos0 = Math.hypot(plane.x - estelaHist[0].x, plane.y - estelaHist[0].y) > E.SEPARA * 0.4 * dW / s.k;
  for (let i = Math.min(N, ult); i >= (lejos0 ? 0 : 1); i--) {
    const k = Math.min(1, Math.max(0, 1 - (i - 1) / Nf)), u = Math.max(0, Math.min(1, (i - 1) / Math.max(1, Nf - 1))), n = 1 + Math.round((E.PASES - 1) * u);
    if (k <= 0) continue;
    const e = Math.hypot(b.a, b.b), co = estelaCopia(img, sx, sy, sw, sh, dW * e, dH * e, Math.round(u * (ESTELA_NIV - 1)), E.DESENFOQUE * e), ax = co.ex * dW, ay = co.ey * dH;
    const copia = () => ctx.drawImage(co.cv, -dW / 2 - ax, -dH / 2 - ay, dW + ax * 2, dH + ay * 2);
    for (let j = 0; j < n; j++) {
      if (!pone(i + (n > 1 ? (j / (n - 1) - 0.5) * E.CORRIDO * u : 0))) continue;
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = a0 * va(E.ALFA) * k / Math.pow(n, 0.75);
      copia();
      if (j !== n >> 1) continue;
      ctx.globalCompositeOperation = 'lighter';   // el brillo: la copia se suma a lo de atras
      ctx.globalAlpha = a0 * va(E.BRILLO) * k * (1 - 0.5 * u);
      copia();
    }
  }
  ctx.globalAlpha = a0; ctx.globalCompositeOperation = op0; ctx.setTransform(m);
}

/** La mira del cañon se guarda por el buque (ver drawPlane): blanco en el mar adelante y el mouse quieto. No en la
 *  escolta del A-4C (6/12: ahi tu trabajo es el cañon — game.js run.miraCanon). Exportada para la regresion. */
// (23/12, el autor: "la mira con joystick no esta"): en CICLO el buque esta puesto desde el arranque, a 8 km: se guarda recien cuando termina de aparecer y se marca
export const miraPorBuque = (mouse = false) => blanco.on && blanco.z > 0 && blanco.z < BL_BLANCO.APARECE_Z && !mouse && !run.miraCanon;
export function drawPlane(selPlane, viewMouse, camScale, ras, dz) {
  if (silueta) siluetaPrev = silueta;
  silueta = null;
  estelaBase = ctx.getTransform();
  // `dz` (solo DIBUJO, la fisica no se entera): en el CAMBIO DE PILOTO el que entra viene DESDE ATRAS
  // —mas cerca de la camara, o sea mas grande y mas abajo— hasta su puesto (core/squad.js,
  // cambioEntraDz). Detras del plano de la camara no se dibuja: todavia no llego.
  const zP = PZ + (dz || 0);
  if (zP < 3.8) return;
  const s = proj(plane.x, plane.y, zP);
  const lejos = dz || cam.atras;   // (`cam.atras`: la camara se quedo con el que se eyecto — core/eyeccion_islas.js)
  const kDz = lejos ? s.k * PZ / F : 1;
  if (lejos) camScale *= kDz;
  // EL CRUCE (PLAN_TRANSONICO V3): las rayas van en coordenadas de MUNDO y SIN la rotacion del
  // alabeo — rayan la pantalla, no el avion. Por eso se dibujan aca arriba, antes del save() que
  // traslada y rota. Su reloj es propio y corre con el dt real: el cruce no se dilata con el
  // MOMENTUM porque es una cosa que le pasa a la camara, no al mundo.
  drawCruce(s.x, s.y, Math.min(0.05, run.dtReal || 0.016), plane.x, plane.y, zP, geoPorPunto() ? esTierraEn(plane.x, run.dist + PZ) : cfg.terrain === 'land');
  // la sombra con la silueta del cuadro ANTERIOR (la de este se elige mas abajo): su tamaño y su giro respecto del mundo
  let sprS = null;
  if (siluetaPrev && estelaBase) {
    const q = siluetaPrev, B = estelaBase, eB = Math.hypot(B.a, B.b) || 1, e = Math.hypot(q.m.a, q.m.b) / eB;
    sprS = { pk: PLANES[selPlane] && PLANES[selPlane].key, img: q.img, sx: q.sx, sy: q.sy, sw: q.sw, sh: q.sh, w: Math.min(q.dw * e, SHEET_FW * PLANE_SCALE * (camScale || 1) * 1.05), h: q.dh * e,   // (tope: las hojas de pirueta traen el cuadro agrandado)
      // la ACTITUD de verdad (no el giro del dibujo: el alabeo lo traen los cuadros de la hoja): rolido del banqueo, del
      // tonel y del giro libre del stick derecho; cabeceo de la pirueta; rumbo hacia el banqueo
      rot: (plane.bank || 0) * ALABEO_RAD + (run.mvRoll || 0) + (run.freeRoll || 0),
      cab: (run.mv === 'mortal' && run.mvMortal ? run.mvMortal : ras9Ang || gradosPose) * Math.PI / 180,
      rumbo: (plane.bank || 0) * 0.3 };
  }
  drawShadow(plane.x, plane.y, zP, kDz, sprS);
  const sh = proj(plane.x, 0, zP);   // la rociada y las cortinas se miden contra la misma sombra
  // ROCIADA: el avion levanta agua al pasar rasante. Antes eran DOS BARRAS planas cruzando la
  // pantalla; ahora es una lengua de agua bajo el fuselaje, dos brazos en V que se abren hacia
  // atras y gotas sueltas — que es como se lee el agua batida en pixel art.
  // (de canto, la V del casco y las cortinas de las dos puntas se apagan: la punta de abajo raya el agua — CANTO_AGUA)
  const cantoK = 1 - CANTO_AGUA.APAGA * (run.cantoAgua || 0);
  const churn = Math.max(0, 1 - plane.y / ROCIADA_ALT) * cantoK;
  // el rocio es de AGUA: con geografia, se pregunta que hay bajo el avion (G1). Una sola vez: lo
  // usan la rociada, las cortinas y la erupcion del roce — sobre tierra ninguna es de agua (4/10)
  const seco = geoPorPunto() ? esTierraEn(plane.x, run.dist + PZ) : cfg.terrain === 'land';
  // CON EL MAR NUEVO (22/12) las barras son gotas (render/salpicadura.js); la V que queda flotando la pinta el mar
  const nueva = aguaNueva() && !seco && S.state === 'play';
  if (S.state === 'play') levanta(nueva || seco ? churn : 0, seco);
  // (23/12) CON EL PODER, su propia agua: a 45 grados, en los ejes de la hoja (render/rociada_ras.js). `rocioRasT`: las gotas sueltas del
  // vuelo (systems/vuelo.js) se callan, que salian en el eje de la otra camara
  const aguaRas = nueva && !!ras && !dz;
  if (aguaRas) { run.rocioRasT = run.t; conElMar(() => rociadaRas(plane.x, zP, plane.y, { u: camScale / 2, turbo: run.boost ? 1.25 : 1, giro: run.t - run.alaT < 0.25 ? (run.alaGiro || 0) : 0, fuerza: Math.max(0.6, cantoK), puntas: run.t - run.alaT < 0.25 ? [[run.alaLx, run.alaLy], [run.alaRx, run.alaRy]] : null, base: estelaBase })); }
  if (nueva && churn > 0) {
    if (!aguaRas) conElMar(() => rociada(plane.x, zP, churn, Math.max(0, 1 - plane.y / CORTINA_ALT) * cantoK, { turbo: run.boost ? ROCIADA_TURBO : 1, corte: ras ? ROCIADA_RAS_CORTE : 0, punta: TIP_X / sh.k }));
    if (run.scrapeT > 0 && run.scrapeVib > 0) for (let i = 0, er = Math.min(1, run.scrapeVib), f = Math.floor(run.t * 30); i < 16; i++) {   // el roce: el agua explota bajo la panza
      const q = Math.sin(i * 12.9898 + f * 78.233) * 43758.5453, r = q - Math.floor(q); ctx.globalAlpha = er * (0.5 + 0.5 * r);
      manojo(sh.x + (((i * 0.618) % 1) - 0.5) * 32, sh.y - 1 - r * 9, 2.4 - r, i * 7 + f, r < 0.3 ? 2 : r < 0.7 ? 1 : 0); }
    ctx.globalAlpha = 1;
  }
  if (churn > 0 && S.state === 'play' && !seco && !nueva) {
    // el turbo engorda el chorro: entra por el `pulse`, que ya multiplica el ancho de los brazos
    // y de la lengua, asi que el gesto entero crece sin tocar la geometria de la V.
    const pulse = (0.8 + 0.2 * Math.sin(run.t * 22)) * (run.boost ? ROCIADA_TURBO : 1);
    // LA ESTELA DEL CASCO (rediseñada el 13/9 contra una foto aerea de una lancha).
    //
    // LO QUE ENSEÑO LA FOTO, y que aca no estaba: la espuma NO sale de un vertice en el eje, sale
    // de los COSTADOS del casco y se abre desde ahi. Y no son rayitas sueltas: son dos BANDAS
    // MACIZAS que arrancan gruesas y se deshilachan, con el agua revuelta en el medio.
    //
    // EL VERTICE ARRANCA A MEDIA ALA y no en la punta. Se probaron las dos: con el vertice en el
    // ala entera la V nace tan abierta que pierde el gesto de "sale de un punto y se abre", que es
    // justo lo que se ve en la foto — ahi el casco es angosto respecto de la estela y el nuestro no.
    const lenW = run.boost ? ROCIADA_TURBO : 1;
    // LA LENGUA: el agua que el casco empuja justo debajo. En la foto tambien esta.
    ctx.globalAlpha = churn * 0.9;
    px(sh.x - 5 * lenW, sh.y - 2, 10 * lenW, 1, P.crest);
    px(sh.x - 4 * lenW, sh.y - 1, 8 * lenW, 2, P.foam);
    // EL PASO REPARTE, NO ENSANCHA. `ROCIADA_FILAS` controla lo FINA que es la banda y nada mas:
    // tanto el avance en y como la apertura se dividen por el mismo factor, asi que la PENDIENTE de
    // la V no cambia con el numero de filas. Sin esto —el bug que hubo al pasar de 5 filas a 11— la
    // apertura por fila se quedaba igual y la V se abria al doble: 24 px de semiancho pasaron a
    // 51,5 y la rociada se comia a la estela, que es el efecto que tiene que continuar.
    const reparto = 5 / ROCIADA_FILAS;
    const abreBrazo = (ras ? ROCIADA_RAS_ABRE : ROCIADA_ABRE) * lenW * reparto;
    // EL PLANO SE ACUESTA con el poder: un corte en y proporcional a la distancia al eje. Sin
    // esto la V queda simetrica y horizontal mientras la hoja del poder muestra al avion desde
    // 45° al costado, y se lee recta. Ver data/tuning.js, ROCIADA_RAS_CORTE.
    const corte = ras ? ROCIADA_RAS_CORTE : 0;
    const paso = ROCIADA_BAJA * reparto;             // el largo total no cambia: mas filas, mas finas
    // EL AGUA REVUELTA entre las dos bandas. Va PRIMERO, que las bandas la tapan en los bordes.
    //
    // LA MOTA NO SE SORTEA POR CUADRO: la posicion sale de un hash de (fila + distancia recorrida),
    // asi que el patron BAJA con el mundo en vez de hervir en el lugar. Con Math.random() por
    // cuadro el agua se veia burbujeando debajo de un avion quieto, que es exactamente al reves de
    // lo que pasa: el agua esta quieta y el que se mueve es el avion. Es la misma idea que el
    // `wp.seed` de las motas de la estela (render/world.js), con la distancia haciendo de reloj.
    for (let i = 1; i <= ROCIADA_FILAS; i++) {
      const o = ROCIADA_VERTICE + i * abreBrazo * 0.5, yy = sh.y + i * paso;
      ctx.globalAlpha = churn * Math.max(0, ROCIADA_REVUELTO - i * 0.03);
      // con el corte la franja deja de ser una barra: son dos mitades a distinta altura
      px(sh.x - o, yy - o * corte, o, 1, P.crest);
      px(sh.x, yy + o * corte, o, 1, P.crest);
      const fila = i + Math.floor(run.dist * ROCIADA_REVUELTO_V);
      for (let k = 0; k < 2; k++) {
        const h = Math.sin(fila * 12.9898 + k * 78.233) * 43758.5453;
        const f = h - Math.floor(h);
        if (f > 0.35) {
          ctx.globalAlpha = churn * 0.75;
          const mx = (f * 2 - 1) * o * 1.8;
          px(sh.x + mx, yy + mx * corte, f > 0.8 ? 2 : 1, 1, P.foam);
        }
      }
    }
    // LAS DOS BANDAS. Cada fila tapa el hueco que dejo la anterior —de ahi `largo`— y por eso son
    // once filas finas y no cinco gruesas: con cinco quedaban escalones, que es lo que se veia.
    let oPrev = ROCIADA_VERTICE;
    for (let i = 1; i <= ROCIADA_FILAS; i++) {
      const o = ROCIADA_VERTICE + i * abreBrazo, yy = sh.y + i * paso;
      const w = (2 + i * 0.6) * pulse;
      ctx.globalAlpha = churn * (0.62 - i * (0.42 / ROCIADA_FILAS));
      const largo = Math.max(w, o - oPrev + w);
      const cIzq = -o * corte, cDer = o * corte;     // cada brazo a su altura: el plano inclinado
      px(sh.x - o - w, yy + cIzq, largo, 1, P.foam);
      px(sh.x + oPrev, yy + cDer, largo, 1, P.foam);
      if (i <= Math.ceil(ROCIADA_FILAS / 2)) {       // la cresta iluminada del borde de afuera
        ctx.globalAlpha = churn * 0.5;
        px(sh.x - o - w, yy - 1 + cIzq, w * 0.7, 1, P.crest);
        px(sh.x + o + w * 0.3, yy - 1 + cDer, w * 0.7, 1, P.crest);
      }
      oPrev = o;
    }
    // GOTAS: dos tamaños y dos tonos — sin esto la rociada se lee como una mancha uniforme
    for (let i = 0; i < 7; i++) {
      const dx = (Math.random() - 0.5) * 46, dy = Math.random() * 8 - 2;
      ctx.globalAlpha = churn * (0.5 + Math.random() * 0.5);
      px(sh.x + dx, sh.y + dy, Math.random() < 0.3 ? 2 : 1, 1, Math.random() < 0.45 ? P.crest : P.foam);
    }
    // CORTINAS DE PUNTA DE ALA (SPEC_AGUA_OLAS F3.1). El agua que las puntas arrancan de la
    // superficie cuando vas DE VERDAD a ras. Empieza en CORTINA_ALT y no en ROCIADA_ALT, y
    // ese numero no es decorativo: 4.5 es el techo de la banda del x10 (el mismo de `rasNow` en
    // systems/flight.js). O sea que las cortinas son el INSTRUMENTO de la banda — cuando las
    // ves, estas cobrando; cuando se apagan, saliste. El HUD te lo dice con un numero; esto te
    // lo dice sin que despegues la vista del pasillo.
    //
    // NO SON LOS VORTICES DE PUNTA DE ALA de `tipTrail`, que el autor dejo apagados a proposito
    // (commit e8ccbd1). Aquellos son condensacion con turbo, a cualquier altura y en cualquier
    // terreno; estos son AGUA, solo sobre agua y solo a ras. Si tampoco convencen, se apagan
    // igual: es este bloque y nada mas.
    // `mojado` y no `ras`: asi se llamaba, y TAPABA el parametro `ras` de drawPlane —que dice si
    // el poder esta puesto— con lo cual adentro de todo el bloque de agua era imposible
    // preguntarlo. Renombrarlo es lo que deja que la rociada y las cortinas tengan variante.
    // SOBRE TIERRA NO HAY CORTINAS (4/10): son agua arrancada por los vortices. El polvo del ras lo
    // levanta systems/vuelo.js (`polvoRas`) como particulas, con su propio gesto.
    const mojado = seco ? 0 : Math.max(0, 1 - plane.y / CORTINA_ALT) * cantoK;
    if (mojado > 0) {
      const gordo = run.boost ? CORTINA_TURBO : 1;           // con turbo arranca mas agua
      for (const sg of [-1, 1]) {
        const bx = sh.x + sg * TIP_X;
        const abreCortina = ras ? CORTINA_RAS_ABRE : CORTINA_ABRE;
        for (let i = 0; i < CORTINA_N; i++) {
          // la cortina se abre HACIA AFUERA y HACIA ATRAS, y se apaga con la edad: es una
          // cortina, no un chorro — el agua se despega de la punta y queda atras
          const f = i / (CORTINA_N - 1);            // el divisor sale de CORTINA_N, no a mano
          ctx.globalAlpha = mojado * gordo * (0.55 - f * 0.32);
          // el ANCHO y la APERTURA son dos numeros distintos aunque valgan lo mismo: cerrar la
          // cortina no tiene por que adelgazarla (ver data/tuning.js, CORTINA_ANCHO)
          const w = (2 + f * CORTINA_ANCHO) * gordo;
          px(bx + sg * f * abreCortina, sh.y - 2 + f * CORTINA_BAJA, w, 1, f < 0.4 ? P.crest : P.foam);
        }
        // gotas sueltas arrancadas de la punta
        if (Math.random() < 0.6 * gordo) {
          ctx.globalAlpha = mojado * 0.7;
          px(bx + sg * (2 + Math.random() * 9), sh.y - 3 + Math.random() * 7, 1, 1, P.crest);
        }
      }
    }
    // ERUPCION DE ROCE (F3.2): mientras el avion RASPA la superficie —el reloj de gracia
    // corriendo— el agua no se levanta, EXPLOTA. Es el unico feedback visual que dice "esto se
    // esta consumiendo" sin mirar un instrumento, y va aca y no en el HUD por eso mismo.
    if (run.scrapeT > 0 && run.scrapeVib > 0) {
      const er = Math.min(1, run.scrapeVib);
      // …y SOBRE TIERRA (4/10) no explota agua: salta tierra. Mas baja y mas ancha —la tierra no sube
      // como un chorro—, con terrones oscuros y el polvo claro de ese suelo, sin el cuello blanco.
      if (seco) {
        const C = sueloEn(run.dist + PZ) === 'coast' ? PIQUE.ARENA : PIQUE.TURBA;
        for (let i = 0; i < 11; i++) {
          const dx = (Math.random() - 0.5) * 40, dy = -Math.random() * 5;
          const terron = Math.random() < 0.4;
          ctx.globalAlpha = er * (terron ? 0.9 : 0.3 + Math.random() * 0.4);
          const lista = terron ? C.terron : C.polvo;
          px(sh.x + dx, sh.y + dy, terron ? 1 : 2 + (Math.random() < 0.4 ? 1 : 0), terron ? 1 : 2,
             lista[(Math.random() * lista.length) | 0]);
        }
      } else {
        for (let i = 0; i < 9; i++) {
          const dx = (Math.random() - 0.5) * 30, dy = -Math.random() * 9;
          ctx.globalAlpha = er * (0.35 + Math.random() * 0.55);
          px(sh.x + dx, sh.y + dy, Math.random() < 0.35 ? 2 : 1, Math.random() < 0.3 ? 2 : 1,
             Math.random() < 0.6 ? '#f4fbff' : P.crest);
        }
        ctx.globalAlpha = er * 0.85;                          // el cuello del chorro, pegado al avion
        px(sh.x - 7, sh.y - 4, 14, 2, P.foam);
      }
    }
  }
  // EL ABANICO DEL DERRAPE (4/10, "el derrape de una moto de agua con ese efecto"). Mientras patina
  // de costado (systems/moves.js escribe `run.derrapeAgua` y contra que borde esta la cola, `mvLado`),
  // el casco tira el agua HACIA ADELANTE y HACIA ADENTRO — hacia donde ya apunta la trompa, en el
  // borde derecho adelante y a la izquierda (el autor, 4/10: "debe acompañar, tirar agua hacia
  // adelante y hacia la izquierda"). Son chorros parabolicos en el MUNDO, relativos al avion, y se
  // proyectan: asi "adelante" se va hacia el horizonte achicandose y el abanico viaja CON el avion.
  // Va dibujado y no en particulas porque tiene que leerse como UNA pared; las gotas sueltas si son
  // particulas (las tira el mismo derrape).
  const dA = run.mv === 'derrape' ? run.derrapeAgua || 0 : 0;
  if (dA > 0.03 && S.state === 'play') {
    const haciaX = -(run.mvLado || 1);                       // hacia el centro: donde mira la trompa
    const G = DERRAPE.ABANICO_G, NS = 13, NP = 14, cuadro = Math.floor(run.t * 24);
    const hash = (a, b) => { const h = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return h - Math.floor(h); };
    for (let i = 0; i < NS; i++) {
      const f = i / (NS - 1);
      const az = 0.25 + f * 1.05;                            // de casi de costado (14°) a casi derecho adelante (75°)
      const el = 0.55 + 0.4 * hash(i, 2);                    // cuanto sube cada chorro
      const vS = DERRAPE.ABANICO_V * (0.8 + 0.4 * hash(i, 1) + 0.15 * hash(i, cuadro)) * (0.45 + dA);
      const vh = Math.cos(el) * vS, vy = Math.sin(el) * vS, T = 2 * vy / G;
      for (let j = 1; j <= NP; j++) {
        const tt = j / NP, t = tt * T;
        const h = vy * t - 0.5 * G * t * t;
        if (h < 0) break;                                    // ya cayo al agua
        const q = proj(plane.x + haciaX * Math.cos(az) * vh * t, h, zP - 0.4 + Math.sin(az) * vh * t);
        const u = q.k / 9.6, r = hash(i * 31 + j, cuadro);
        const w = Math.max(1, (4 - 2.6 * tt) * u * (0.6 + dA) * (0.7 + 0.6 * r));
        ctx.globalAlpha = dA * (0.95 - 0.7 * tt) * (0.7 + 0.3 * r);
        if (nueva) { manojo(q.x, q.y, w * 0.8, i * 31 + j * 7 + cuadro, tt < 0.25 ? 0 : r < 0.5 ? 1 : 2); continue; }
        px(q.x - w / 2, q.y - w / 2, w, Math.max(1, w * 0.8), tt < 0.3 ? '#f4fbff' : r < 0.5 ? P.crest : P.foam);
      }
    }
    // la raiz: el agua apilada contra el casco, maciza, del lado hacia donde sale
    const u0 = sh.k / 9.6;
    ctx.globalAlpha = Math.min(1, dA * 1.3);
    if (nueva) for (let i = 0; i < 14; i++) manojo(sh.x + haciaX * (i / 13) * 13 * u0, sh.y - 1 - (1 - i / 13) * 3 * u0 * ((i * 0.618) % 1), 2.6 * u0, i * 13 + cuadro, i % 3);
    else {
    px(sh.x - (haciaX < 0 ? 10 * u0 : 0), sh.y - 1 - 3 * u0, 10 * u0, 3 * u0, '#f4fbff');
    px(sh.x - (haciaX < 0 ? 14 * u0 : 0), sh.y - 2, 14 * u0, 2, P.foam);
    }
  }
  ctx.globalAlpha = 1;

  ctx.save();
  // VUELO VIVO (nunca queda congelado): bob vertical de dos frecuencias + deriva horizontal
  // desfasada (flota en "8") + micro-oscilacion de alabeo de dos armonicos (respira, no es un
  // metronomo). Todo se apaga fuera de 'play'. Perillas: BOB_Y / BOB_X / WOBBLE (core/vaiven.js `flotar`).
  const alive = S.state === 'play';
  const fv = alive ? flotar(run.t) : null, bobY = fv ? fv.y : 0, bobX = fv ? fv.x : 0;
  // el vaiven es del AIRE: en el carreteo del despegue el avion va quieto sobre las ruedas, y el vaiven
  // entra a la par que se recoge el tren (autor, 8/10)
  const enAire = S.state === 'takeoff' ? 1 - run.gear : 1;
  const wob  = fv ? fv.rol * enAire : 0;
  // EL TAMBALEO DEL AVION ROTO (pedido del autor 1/10): con la integridad en AVERIA_HUMO o menos, las
  // alas se bambolean — dos senos rapidos y desparejos, que no lean como el vaiven de siempre — y
  // crece hacia el cero. Va sumado a `wob`, asi lo ve tambien la estela de punta de ala.
  const ago = alive ? agonia(run.integ, cfg.dmgMode) : 0;
  const wobT = wob + (ago ? (Math.sin(run.t * 5.3) * 0.6 + Math.sin(run.t * 8.9 + 1.3) * 0.4) * AVERIA_TAMBALEO * (0.35 + 0.65 * ago) : 0);
  // VIBRACION al rozar la superficie: temblor rapido del fuselaje (el avion, no la camara)
  // (del reloj del juego y no de Math.random: en la PAUSA run.t se detiene y el avion queda quieto — 18/11)
  const ruidoT = k => { const v = Math.sin(run.t * 97.3 + k * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; };
  const vx2 = run.scrapeVib ? ruidoT(1) * 4.8 * run.scrapeVib : 0;
  const vy2 = run.scrapeVib ? ruidoT(2) * 3.6 * run.scrapeVib : 0;
  ctx.translate(s.x + vx2 + bobX, s.y - bobY + vy2);
  // cabeceo: el morro sube al trepar / baja al caer (desplazamiento vertical del sprite)
  ctx.translate(0, -plane.pitch * 1.8);
  // alabeo: rotación 2D + micro-wobble; el foreshortening en X finge la inclinación 3D del ala
  // …salvo durante una SEÑA del pack (data/senales.js): la pose la manda el gesto
  // EL GIRO LIBRE DE [Q]/[E] CON LA HOJA, como el tonel de la seña (core/senales.js): los primeros y ultimos 60° los
  // pone el alabeo real del sprite y el resto la rotacion (19/10, "mismos sprites usados")
  const gl = giroLibre();
  const pl = PLANES[selPlane];
  // LA POSE FLUIDA (render/poseFluida.js): con ella, el dibujo persigue el alabeo, el cabeceo y la trompa de la cobra
  // de la pirueta en vez de saltar al primer cuadro. El MORTAL que viene de la cobra deja `mvCobra` en 1 toda la vuelta:
  // ahi no cuenta (sin esto, en los ultimos 10° de la vuelta se dibujaba la fila de 100° de la cobra).
  const fl = POSE_FLUIDA.on;
  poseFAvion = pl.key;
  // SIN GAS Y CAYENDO (29/11, el autor: "cuando el avion se queda sin nafta y empieza a bajar, no se nota"; SECO_CAE en
  // data/tuning.js): el avion se pone DE TROMPA —el cabeceo del dibujo, nariz abajo— mientras baja con el tanque seco. La tos
  // del motor y la flecha roja van despues del restore, en pixeles de mundo
  const secoCae = alive && run.fuel <= 0 && (plane.vy || 0) < SECO_CAE.VY && !run.mv;
  // …Y SIN SOSTEN (1/12): la trompa abajo tambien, menos que sin nafta y mas cuanto mas rapido cae (`run.caeSin`, flight.js)
  const sostenCae = alive && !secoCae && (run.caeSin || 0) > 0;
  // LA CAMARA BAJA, LA TROMPA PAREJA (7/12, el autor: "cuando la camara baja, el frame del avion debe ser el que aparece
  // cuando bajas UN POQUITO, la trompa mas paralela al suelo"): con la camara corrida abajo (`run.camPan` < 0, sea la
  // automatica del REGULADOR o el stick derecho) la pose cabecea hasta CAM_BAJA_POSE; 6 = CAM_PAN de systems/vuelo.js
  const camBaja = run.mv ? 0 : Math.max(0, Math.min(1, -(run.camPan || 0) / 6));
  const pitchIn = (secoCae ? Math.min(plane.pitch, SECO_CAE.PITCH) : sostenCae ? Math.min(plane.pitch, -0.2 - 0.35 * run.caeSin) : plane.pitch) - CAM_BAJA_POSE * camBaja;
  { const ahora = performance.now() / 1000, dtF = poseFPrev < 0 ? 0 : ahora - poseFPrev; poseFPrev = ahora;
    suavizaPose(poseF, Math.max(-1, Math.min(1, pitchIn)), Math.max(-1, Math.min(1, plane.bank)), dtF, !!run.mv,
      run.mv === 'mortal' ? 0 : run.mvCobra || 0); }
  const bankAv = fl ? poseF.b : plane.bank, pitchAv = fl ? poseF.p : pitchIn;
  const cobraV = !fl || run.mv === 'derrape' ? (run.mvCobra || 0) : run.mv === 'mortal' ? 0 : poseF.c;
  // UPGRADE (render/aviones_nuevos.js): la trompa pasa por todas las poses, sin fundir una con otra. `subiendo`: va camino a la vertical
  const skV = rosterActive() ? skinOf(pilotName(alMando(run)), pl) : null, vuelta = !ras && vueltaLista(skV ? skV.sheet4Img : pl.sheet4Ok ? pl.sheet4Img : null);
  const metaV = !vuelta ? 0 : run.mvTonelV != null ? 90 : (run.mv === 'cielo' || run.mv === 'barrena') && run.mvVert ? (run.mvVert < 0 ? -90 : 90) : 0, subiendo = !!metaV && enCamino(metaV);
  const cobraPose = subiendo ? 'cobra' : vuelta && run.mv !== 'derrape' ? (cobraV > 0.05 ? 'cobra' : 'fina') : cobraHoja(fl, cobraV, run.mv === 'derrape');   // 'fina' | 'empinada' | 'cobra'
  const cobraAlgo = cobraPose !== 'fina';
  const bank = run.senalT > 0 ? run.senalBank : Math.max(-1, Math.min(1, bankAv + gl.b + (ras ? esqBamboleo() + ((esqDeriva() || {}).bank || 0) : 0)));   // (+ el bamboleo del roce y la deriva, la corrida)
  ANCLAS = ANCLAS_AVION[pl.key] || ANCLAS_A4;
  const useSheet = pl.sheetOk;   // sprite HORNEADO: el alabeo lo traen los frames
  // EL TONEL, ahora una entrada del catalogo como cualquier otra (data/moves.js). Se lo sigue
  // preguntando aparte porque es la unica pirueta que gira el sprite ENTERO 360°: pose centrada y
  // pulso de escala. El angulo ya no se recalcula aca — lo trae `run.mvRoll`, escrito por el motor.
  const rolling = run.mv === 'tonel';
  // HORIZONTE GIRATORIO: con cfg.horizon prendido, el giro de la pirueta ya se lo comio el MUNDO
  // (game.js rota el fondo entero) y el avion tiene que quedar DERECHO, como visto desde una
  // camara que rola con el. hz vale justo lo que hay que restar. Con FIJO vale 0 y todo esto se
  // comporta igual que siempre. Ver core/horizon.js.
  const hz = hzSprite();
  // ¿SE VA A DIBUJAR CON LA HOJA DEL PODER? Se resuelve aca arriba y no adentro de la rama de
  // dibujo porque de eso dependen TRES cosas que viven en tres lugares distintos: el sprite, los
  // parches (adentro del contexto del avion) y la estela de punta de ala (despues del restore, en
  // pixeles de mundo). Las tres tienen que leer LA MISMA tabla de anclas o se separan.
  // La pirueta empinada gana sobre el poder (ver la rama de dibujo), asi que no cuenta.
  const skRas = ras && rosterActive() ? skinOf(pilotName(alMando(run)), pl) : null;
  // (21/11: la PICADA fuerte sin pirueta tambien pide la pose empinada trompa abajo — systems/vuelo.js `run.picada`)
  const steepV = steepEfectivo(fl, run.mvSteep, pitchAv, plane.pitch) || (run.picada ? -1 : 0);
  // UPGRADE (render/aviones_nuevos.js): EN LAS PIRUETAS Y GIRANDO, LA POSE SALE DE COMO ESTA EL AVION, con una sola regla para todas. `actN` null = lo de siempre
  const skN = rosterActive() ? skinOf(pilotName(alMando(run)), pl) : null;
  const hojaN = skN ? (ras ? skN.sheet7Img : skN.sheet8Img) : ras ? (pl.sheet7Ok ? pl.sheet7Img : null) : (pl.sheet8Ok ? pl.sheet8Img : null);
  const actN = hojaN && fl && useSheet && !HORNO_VIEJO && run.senalT <= 0
    ? actitud(hojaN, ras ? 1 : 0, steepV ? steepV * (!ras ? 32 : run.mv ? RAS9_EMPINADA : RAS9_EMPINADA * 0.6) : FINO_GRADOS[finoFila], (run.mvRoll || 0) + (run.mvGiro || 0) + gl.rot + hz + bank * Math.PI / 3, gl.rot + hz) : null;
  // LA HOJA 9 (ver `ras9Ang`): con el poder, el cabeceo de la pirueta se dibuja desde la camara del poder. Mandan, en
  // orden, el MORTAL (su vuelta), la COBRA (su trompa, ~100° plantada; no el derrape, que tiene su pose de costado), el
  // TIRABUZON AL CIELO o la BARRENA sin girar sobre el eje (±90°), y la pose EMPINADA de las que suben y bajan — esa
  // sin la que rola (el split-s y el tirabuzon van por la hoja 7)
  const hoja9C = ras && useSheet && !HORNO_VIEJO && run.senalT <= 0 ? (skRas && skRas.sheet9Img ? skRas.sheet9Img : (pl.sheet9Ok ? pl.sheet9Img : null)) : null;
  // UPGRADE (render/aviones_nuevos.js): la trompa al cielo girando sobre su eje, tambien desde la camara del poder. Llega a la vertical de a poco
  const h6P = !hoja9C ? null : skRas && skRas.sheet6Img ? skRas.sheet6Img : pl.sheet6Ok ? pl.sheet6Img : null, hayP = !!h6P && posePoder(h6P, 'x');
  const vertP = hayP && (run.mvTonelV != null || ((run.mv === 'cielo' || run.mv === 'barrena') && !!run.mvVert && Math.abs(run.mvVertG || 0) >= 0.12)), metaP = run.mvTonelV == null && run.mvVert < 0 ? -90 : 90;
  const inv9 = !!hoja9C && run.mv === 'cobrainv' && run.mvMortal > 0.5 && posePoder(hoja9C, 'w');   // UPGRADE: la vuelta panza arriba, tambien desde la camara del poder
  let ras9Dir = null, ras9Obj = 0;
  if (hoja9C) {
    const cobraR = run.mv === 'derrape' || run.mv === 'mortal' ? 0 : (run.mvCobra || 0);
    const vertR = (run.mv === 'cielo' || run.mv === 'barrena') && run.mvVert && run.mvTonelV == null && Math.abs(run.mvVertG || 0) < 0.12 ? run.mvVert : 0;
    if (run.mvMortal > 0.5 && (run.mv === 'mortal' || inv9)) ras9Dir = run.mvMortal;
    else if (cobraR > 0.02) ras9Dir = 100 * cobraR;
    else if (vertR) ras9Dir = vertR > 0 ? 90 : -90;
    else if (run.mvSteep && !run.mvRoll && run.mv) ras9Obj = run.mvSteep * RAS9_EMPINADA;
    else if (run.picada && !run.mv) ras9Obj = -RAS9_EMPINADA * 0.6;
  }
  { const ahora = performance.now() / 1000, dt9 = ras9Prev < 0 ? 0 : Math.min(0.1, ahora - ras9Prev); ras9Prev = ahora;
    if (!hoja9C) ras9Ang = 0;
    else if (hayP && (vertP || ras9Dir != null)) { const d = (((vertP ? metaP : ras9Dir) - ras9Ang + 540) % 360 + 360) % 360 - 180, tope = (vertP ? 620 : 1100) * dt9;
      ras9Ang = ((ras9Ang + Math.max(-tope, Math.min(tope, d)) + 180) % 360 + 360) % 360 - 180; }
    else if (ras9Dir != null) ras9Ang = ((ras9Dir + 180) % 360 + 360) % 360 - 180;
    else { const d = ras9Obj - ras9Ang; ras9Ang += Math.sign(d) * Math.min(Math.abs(d), Math.abs(d) * RAS9_VEL * dt9, RAS9_TOPE * dt9); } }
  if (actN) ras9Ang = ((actN.a + 180) % 360 + 360) % 360 - 180; else if (actAntes) ras9Ang = ras9Obj;   // (al soltarla ya quedo a la trompa del vuelo)
  actAntes = !!actN;
  const hoja9D = hoja9C && !actN && (vertP ? Math.abs(metaP - ras9Ang) > 5 : ras9Dir != null || Math.abs(ras9Ang) > RAS9_SALE) ? hoja9C : null;
  const k9Dib = ((Math.round(ras9Ang / 10) % 36) + 36) % 36;   // la pose de la hoja 9 (cabeceo / 10°)
  const rasHoja = !!(ras && useSheet && !steepV && !hoja9D && (skRas ? skRas.sheet3Img : pl.sheet3Ok));
  // ¿LA HOJA FINA? (ver FINO_ON) — de la skin del que vuela, o la del avion; solo volando derecho
  const skFino = rosterActive() ? skinOf(pilotName(alMando(run)), pl) : null;
  const imgFino = skFino ? skFino.sheet5Img : (pl.sheet5Ok ? pl.sheet5Img : null);
  const enMortalF = run.mvMortal > 20 && run.mvMortal < 350;
  const fino = !!(FINO_ON && useSheet && imgFino && ANCLAS.fino && !rasHoja && !steepV
    && !cobraAlgo && !enMortalF && run.mv !== 'derrape');
  // …Y LAS PIRUETAS (15/10, "pasa las 13 x 5 poses tambien a las piruetas"): la hoja 2 (las empinadas)
  // y la 4 (cobra, mortal, derrape) se hornean tambien con 13 alabeos. Se resuelve aca si la que se va a
  // dibujar es una de esas, porque la columna, el giro residual y las anclas dependen del ancho.
  const hoja2D = skFino ? skFino.sheet2Img : (pl.sheet2Ok ? pl.sheet2Img : null);
  const hoja4D = skFino ? skFino.sheet4Img : (pl.sheet4Ok ? pl.sheet4Img : null);
  // EL TONEL EN VERTICAL (hoja 6, 21/11): con `run.mvTonelV` (grados) el avion va trompa al cielo girando
  // sobre su eje — columna round(mvTonelV/15) mod 24 de la hoja 6, a la escala de la 4, rotado en pantalla
  // SOLO por `run.mvGiro` (ni alabeo, ni giro libre de Q/E, ni el horizonte). Sin hoja 6 (build web, horno
  // viejo, o no cargo) cae a la fila de 100° de la cobra, de frente. Sin ninguna de las dos, el dibujo de siempre.
  const hoja6D = skFino && skFino.sheet6Img ? skFino.sheet6Img : (pl.sheet6Ok ? pl.sheet6Img : null);
  // (30/11) EL TIRABUZON AL CIELO sube VERTICAL, sin rolar (systems/moves.js `mvVert`): la columna 0 de la hoja 6
  // (…y gira sobre su eje con Q/E: `mvVertG`, en radianes, + = el sentido de [E] como la hoja)
  // (…y LA BARRENA, trompa al mar: la misma hoja desde la panza —la columna de 180°— girada 180° en pantalla, como la
  // picada vertical de las islas)
  const vertMv = (run.mv === 'cielo' || run.mv === 'barrena') && run.mvVert ? run.mvVert : 0;
  const tonelV = run.mvTonelV != null ? run.mvTonelV : vertMv ? ((run.mvVertG || 0) * 180 / Math.PI + (vertMv < 0 ? 180 : 0)) : null;
  const imgTV = tonelV != null && !subiendo && useSheet && !HORNO_VIEJO && !hoja9D && !actN ? (hoja6D || hoja4D) : null;
  // EL TONEL DEL PODER RASANTE (hoja 7, 27/11 — el autor: "las piruetas con el stick derecho son HORRIBLES: el avion hace
  // una mortal adelante cuando deberia girar sobre el eje longitudinal", "en todos los aviones"). Con el poder la camara
  // mira de tres cuartos, y GIRAR en pantalla el cuadro de la hoja 3 no lo rola: lo da vuelta de punta. Cuando el avion
  // ROLA —el tonel, el giro libre del stick derecho, el medio tonel de una pirueta— se dibuja la columna de la hoja 7
  // que corresponde a ese angulo (la vuelta entera sobre su eje desde esa camara, cada 15°) y la pantalla no gira.
  // (9/12: con la hoja 9, tambien el SPLIT-S y el TIRABUZON, que rolan con la trompa empinada: el rolido manda y va por aca)
  // (16/12, el autor: "el derrape se ve plano como un papel… gira sobre su base como un trompo"): con el poder, la pose de
  // cobra del derrape le ganaba a esta hoja y el giro rotaba en pantalla el cuadro de cola. Ahora el derrape ROLA aca.
  const hoja7D = ras && useSheet && !HORNO_VIEJO && !imgTV && !hoja9D && (!steepV || (hoja9C && run.mvRoll)) && (!cobraAlgo || run.mv === 'derrape') && !enMortalF
    ? (skRas && skRas.sheet7Img ? skRas.sheet7Img : (pl.sheet7Ok ? pl.sheet7Img : null)) : null;
  // (28/11, el autor: "las piruetas en rasante estan mal, como la de stick derecho 2 veces rapido"): el TONEL, el TONEL
  // BARRIL, el BREAK TURN y el DERRAPE rolan con `mvGiro` —antes eso giraba el cuadro en pantalla, de punta—; ahora entra
  // en la columna de la hoja 7, como el giro libre
  // EL TONEL DEL PASILLO (hoja 8, 28/11 — el autor: "el avion da vuelta y debajo en el centro NO TIENE LA BOMBA"): sin el
  // poder, el tonel giraba la imagen en pantalla y se seguia viendo el lomo — nunca la panza ni lo que cuelga. La hoja 8 es
  // la vuelta entera sobre su eje desde la camara del pasillo; entra cuando el avion ROLA (el tonel, una pirueta que rola)
  // o cuando el giro pasa lo que cubre la hoja base (±60°). Suma el ALABEO de la base (bank ±1 = ±60°): al entrar no salta.
  const skTP = !ras && rosterActive() ? skinOf(pilotName(alMando(run)), pl) : null;
  // (8/12, el autor: "cuando hago la pirueta derrape el rol con el stick derecho es raro"): en el DERRAPE el giro libre
  // rotaba en pantalla el cuadro de la hoja 4 (la trompa a 25°, ya en perspectiva): eje torcido y pixel art serruchado.
  // La hoja 8 trae desde el 8/12 la fila 11, esa pose a 25° dando la vuelta entera: con el stick rolando se dibuja de ahi.
  // (16/12: la diagonal del derrape, `mvGiro`, tambien entra aca — ver abajo.) Sin esa fila, como antes.
  const hoja8T = !ras && useSheet && !HORNO_VIEJO && !imgTV && !cobraAlgo && !enMortalF
    ? (skTP && skTP.sheet8Img ? skTP.sheet8Img : (pl.sheet8Ok ? pl.sheet8Img : null)) : null;
  // (16/12, el autor: "gira sobre su base como un trompo en vez de sobre el eje longitudinal"): el giro del derrape
  // (`mvGiro`, la diagonal) tambien sale de la fila 11 —la vuelta sobre su eje con la trompa a 25°—, no solo con el stick:
  // ya no se rota el cuadro en pantalla
  const h8Der = run.mv === 'derrape' && !!hoja8T && !!hoja8T.naturalHeight
    && Math.round(hoja8T.naturalHeight / (SHEET_FH * (pl.px || 1))) >= 12;
  const hoja8C = run.mv !== 'derrape' || h8Der ? hoja8T : null;
  // (1/12, el autor: "si vas bien arriba, presionas para abajo hasta la ultima posicion y rolas, el rol de ese estado es
  // una mierda"): con la pose EMPINADA (la picada sostenida, una trepada fuerte: hoja 2, ±32°) el giro libre rotaba en
  // pantalla el cuadro de la hoja 2. La hoja 8 trae desde el 1/12 dos filas mas, la 9 (+32°) y la 10 (-32°): con el giro
  // libre puesto se dibuja de ahi. Sin esas filas (hoja vieja), como antes: la empinada no entra a la hoja 8.
  const h8FilasC = hoja8C && hoja8C.naturalHeight ? Math.round(hoja8C.naturalHeight / (SHEET_FH * (pl.px || 1))) : 1;
  const h8Emp = !!steepV && h8FilasC >= 11 && Math.abs(gl.rot) > 0.002 && !run.mv;
  const hoja8D = hoja8C && (!steepV || h8Emp) ? hoja8C : null;
  const giroRT = (run.mvRoll || 0) + (run.mvGiro || 0) + gl.rot + hz + (hoja8D ? bank * Math.PI / 3 : 0);
  // (30/11, el autor: "entre la NO ANIMACION y la animacion hay unos frames que se ven horribles, y el roleo en baja
  // calidad"): la hoja 8 se rehorneo con la GRILLA DE LA FINA — la vuelta cada 10° por sus nueve cabeceos, y las columnas
  // de ±60° son los mismos cuadros de la fina—. Con ella el giro libre del stick entra a la hoja 8 desde el primer grado:
  // antes, hasta 67,5° se ROTABA EN PANTALLA el cuadro de la fina (pixel art rotado: serrucho) y ahi saltaba de pose.
  // Con la hoja 8 vieja (una fila, cada 15°) queda como estaba.
  const h8Filas = hoja8D ? h8FilasC : 1;
  const imgRT = actN ? hojaN : hoja7D && (rolling || run.mvRoll || run.mvGiro || Math.abs(giroRT) > RT_DESDE) ? hoja7D
    : hoja8D && (rolling || run.mvRoll || run.mvGiro || (h8Filas > 1 ? Math.abs(gl.rot) > 0.002 : Math.abs(giroRT) > TP_DESDE)) ? hoja8D : null;
  const rtPasillo = actN ? !ras : !!imgRT && imgRT === hoja8D;
  const pir13 = !HORNO_VIEJO && useSheet && (((enMortalF || cobraAlgo) && !!(hoja4D || hoja2D)) || !!(steepV && hoja2D));
  const ancho13 = fino || pir13;
  // (la hoja 3, la del poder RASANTE, tambien va con 13 alabeos desde el 15/10; sus tres cabeceos, los de siempre)
  const ras5 = rasHoja && !HORNO_VIEJO;   // (la hoja 3 de Blender: 25 x 5; la de three, la vieja de 13 x 3)
  const NF = ancho13 ? FINO_NF : ras5 ? RAS_NF : SHEET_NF;
  // (9/12) la hoja 3 de un avion con hoja 9 se hornea con SU compensacion de cabeceo (tools/blender/modelos.py `ras_pitch`,
  // la trompa a nivel): sus anclas propias (data/anclas_ras.js)
  const AN = ancho13 ? ANCLAS.fino : rasHoja ? (ANCLAS_RAS[pl.key] ? ANCLAS_RAS[pl.key].ras : ANCLAS.ras) : ANCLAS.base;
  // EL GIRO TOTAL DEL SPRITE, resuelto en UN SOLO LUGAR.
  //
  // Antes cada rama llamaba a `ctx.rotate` por su cuenta y el angulo se perdia ahi adentro. La
  // ESTELA DE PUNTA DE ALA se dibuja despues del `restore()`, en coordenadas de mundo, asi que
  // necesita este mismo angulo para saber donde quedo el ala — y no teniendolo se quedaba
  // HORIZONTAL mientras el avion daba un tonel, que es justo cuando mas se la mira.
  //   · tonel     360° en el plano de pantalla (el sprite es vista trasera)
  //   · mvRoll    medio tonel del split-s / sobre-banqueo del break turn
  //   · con hoja  solo micro-wobble: el alabeo REAL lo traen los frames, no una rotacion
  // LA POSE, resuelta aca arriba por el mismo motivo: la estela lee TIPS[fila][columna] y tiene
  // que ser LA MISMA pose que el sprite dibuja, no una copia de la formula que pueda quedar vieja.
  const colPose = rolling ? (NF - 1) / 2 : Math.round((1 - bank) / 2 * (NF - 1));
  const pcCrudo = run.senalT > 0 && run.senalPitch ? run.senalPitch : Math.max(-1, Math.min(1, pitchAv));
  { const ahora = performance.now() / 1000, dtA = arribaPrev < 0 ? 0 : Math.min(0.1, ahora - arribaPrev); arribaPrev = ahora;
    arribaT = pcCrudo > ASIENTA_POSE && !run.mv && run.t > 0 ? arribaT + dtA : 0; }
  const asienta = Math.max(0, Math.min(1, (arribaT - ASIENTA_T) / ASIENTA_DUR));
  const pcPose = asienta > 0 ? pcCrudo + (Math.min(pcCrudo, ASIENTA_POSE) - pcCrudo) * asienta * asienta * (3 - 2 * asienta) : pcCrudo;
  gradosPose = 14 * Math.max(-1, Math.min(1, pcPose / FINO_TOPE));   // (lo lee el VIENTO: game.js, las lineas de velocidad)
  // la fila con HISTERESIS: para cambiar hay que pasar FILA_ENTRA; para volver a nivel, bajar de FILA_SALE
  // (21/11, el autor: "cuando voy muy arriba o muy abajo el avion pierde muchisima calidad"): topando el techo o rozando
  // el agua el cabeceo rebota y la fila cambiaba varias veces por segundo — cada cambio funde dos cuadros y el avion
  // se veia borroneado. Ahora una fila se queda al menos FILA_MIN s antes de poder cambiar otra vez
  const ahoraS = performance.now() / 1000, puedeFila = ahoraS - filaCambioT >= FILA_MIN;
  if (puedeFila) {
    if (filaSost === 1) { if (pcPose > FILA_ENTRA) filaSost = 0; else if (pcPose < -FILA_ENTRA) filaSost = 2; }
    else if (filaSost === 0 ? pcPose < FILA_SALE : pcPose > -FILA_SALE) filaSost = Math.abs(pcPose) > FILA_ENTRA ? (pcPose > 0 ? 0 : 2) : 1;
  }
  if (ancho13 || ras5) {
    // el angulo que pide el cabeceo, y la fila mas cercana; se cambia recien pasado 1/4 de paso de mas
    // BAJO 10 m, UN CUADRO MAS DE NARIZ ABAJO (7/12, el autor, con su imagen: "Usa el frame siguiente de avion que estas
    // usando hoy para inclinarlo un poquito mas hacia abajo"; "cuando estoy normal ponerlo como esta hoy"). Entra a
    // POSE_BAJO.M y sale a POSE_BAJO.M + POSE_BAJO.HIST, para que no titile en el borde
    poseBajo = plane.y < POSE_BAJO.M || (poseBajo && plane.y < POSE_BAJO.M + POSE_BAJO.HIST);
    // (9/12) …salvo en el poder RASANTE con una hoja 3 horneada con la trompa a nivel (tools/blender/modelos.py `ras_pitch`,
    // data/anclas_ras.js): en el poder siempre se va bajo — el cuadro de mas la clavaria contra el agua
    const bajoAqui = poseBajo && !(ras5 && ANCLAS_RAS[pl.key]);
    const ang = Math.max(-14, 14 * Math.max(-1, Math.min(1, pcPose / FINO_TOPE)) - (bajoAqui ? POSE_BAJO.GRADOS : 0));
    if (ahoraS - finoCambioT >= FILA_MIN && Math.abs(ang - FINO_GRADOS[finoFila]) > 1.75 + 0.875) finoFila = FINO_GRADOS.reduce((m, g, i) => Math.abs(g - ang) < Math.abs(FINO_GRADOS[m] - ang) ? i : m, 0);
    if (finoFila !== finoPrev) { finoAnt = finoPrev; finoCambioT = ahoraS; finoPrev = finoFila; }
  }
  // (la hoja del poder sigue con 5 cabeceos, de a 7°: la fila fina de a 3,5° se lleva a la suya)
  const rowPose = ancho13 ? finoFila : ras5 ? Math.round(finoFila / 2) : filaSost;
  if (filaSost !== filaPrevCuadro) { filaAnt = filaPrevCuadro; filaCambioT = ahoraS; filaPrevCuadro = filaSost; }
  const fundeFila = fino ? 0   // (la fina va sin fundido: ver FINO_GRADOS)
    : ras5 ? (finoCambioT >= 0 && Math.round(finoAnt / 2) !== Math.round(finoFila / 2) ? 1 - (ahoraS - finoCambioT) / FILA_FUNDE : 0)
    : filaCambioT >= 0 ? 1 - (ahoraS - filaCambioT) / FILA_FUNDE : 0;   // 1 → 0
  const filaFundida = ras5 ? Math.round(finoAnt / 2) : fino ? finoAnt : filaAnt;
  // lo que el alabeo pide mas alla de la columna elegida (±media columna), en radianes de pantalla
  const resto = rolling ? 0 : (bank - (1 - 2 * colPose / (NF - 1))) * ALABEO_RAD;
  const prRoll = rolling ? Math.min(1, run.mvT / MOVES.tonel.dur) : 0;   // 0→1 durante el tonel
  // EL SPRITE DEL PODER NO SE GIRA, Y SE PROBO AL REVES. Un rato existio aca una rotacion que
  // alineaba el avion con el punto de fuga del carril — geometricamente impecable: toda recta
  // paralela al eje de vuelo converge ahi, y durante el poder el avion queda 96 px al costado,
  // asi que su eje en pantalla NO es horizontal. El problema es que un sprite es plano: rotarlo
  // 16° no le cabecea la trompa, le ROLA las alas, y el avion pasaba a leerse virando con una
  // punta en el agua. Lo corrige la HOJA (cabeceo y alabeo compensados en el horneado), que es el
  // unico lugar donde se puede inclinar una cosa sin inclinar la otra.
  const spinTot = rolling ? run.mvRoll + hz
    : run.mvRoll ? run.mvRoll + hz + wobT + (useSheet ? resto : 0)
    : useSheet ? wobT + resto
    : bank * 0.42 + wobT;
  // + lo que la SEÑA pide mas alla de la hoja (la panza), + el giro SOLO DEL DIBUJO de una maniobra
  // (`mvGiro`: la diagonal del derrape), que el horizonte giratorio no se come como al `mvRoll`
  // + el GIRO LIBRE de [Q]/[E] (`freeRoll`, core/horizon.js): tambien solo del dibujo — el mundo queda quieto
  // (el TONEL EN VERTICAL gira solo con `mvGiro`: el giro sobre el eje ya lo trae la columna de la hoja 6)
  const rotAp = hoja9D ? 0 : actN ? actN.rot : imgRT ? 0 : imgTV ? (run.mvGiro || 0) + (vertMv < 0 && run.mvTonelV == null ? Math.PI : 0) : spinTot + (run.senalT > 0 ? run.senalRot : 0) + (run.mvGiro || 0) + gl.rot;
  ctx.rotate(rotAp);
  // EL FUNDIDO ENTRE VISTAS (poseFluida.js `fundido`): el cuadro de recien, encima del nuevo, apagandose. Lo llama cada
  // rama despues de dibujar el suyo, con la vista (`key`) que dibujo; `grande` = otra hoja
  let suelta = vuelta && !!imgTV;   // UPGRADE: sin fundido
  const funde = (key, img, sx, sy, sw, sh, dx, dy, dw, dh, rot = rotAp) => {
    const hojaK = key.split(':')[0];
    // (30/11, el autor: "cuando gira sobre su eje la calidad baja NOTABLEMENTE"): el TONEL (hojas 7 y 8) no se funde ni al
    // entrar ni al salir — en 0,55 s de vuelta el fantasma ocupaba media pirueta y el avion se veia doble y borroso. Esas
    // hojas estan horneadas para empalmar con el alabeo de la base: no les hace falta
    const tonelK = k => k === 'h7' || k === 'h8' || k === 'h9';   // (la 9 tambien: a 0° calza con la hoja 3)
    const flF = fl && !suelta && !(vuelta && /^h(3|10)/.test(poseF.vKey || '')) && !tonelK(hojaK) && !(poseF.vCur && tonelK(poseF.vCur.hojaK));
    const fa = fundido(poseF, flF, key, { img, sx, sy, sw, sh, dx, dy, dw, dh, rot, hojaK }, performance.now() / 1000,
      poseF.vCur ? poseF.vCur.hojaK !== hojaK : true);
    if (!fa || !fa.img) return;
    const a0 = ctx.globalAlpha;
    ctx.save(); ctx.rotate(fa.rot - rot); ctx.globalAlpha = a0 * fa.a;
    dibujaHoja(ctx, fa.img, fa.sx, fa.sy, fa.sw, fa.sh, fa.dx, fa.dy, fa.dw, fa.dh);
    ctx.restore();
  };
  if (rolling && !imgTV && !imgRT && !hoja9D) ctx.scale(0.94 + 0.06 * Math.cos(prRoll * Math.PI * 2), 1);   // leve pulso: vende el giro
  else if (!run.mvRoll && !useSheet) ctx.scale(1 - Math.abs(bank) * 0.26, 1 - pitchAv * 0.05);
  // Todo este bloque esta authorado para la grilla de 320x180 (fogonazos, fallback de rects,
  // sangre), asi que se escala por U. Las HOJAS ya vienen horneadas a 1.5x, por eso se dibujan
  // a SHEET_FW/U: ocupan lo mismo en pantalla pero con 1.5x mas pixeles de fuente.
  ctx.scale(U, U);
  // con TURBO el avion se ACHICA un poco: acompaña a la camara que sube (ver flight.js) y remata
  // la sensacion de que el avion se despega de vos. Interpolado para que no sea un salto.
  boostSc += ((run.boost ? 0.92 : 1) - boostSc) * 0.08;
  const ff = stepFlame();   // una sola vez por cuadro: las tres ramas de dibujo la comparten
  const sc = PLANE_SCALE * boostSc * (camScale || 1);
  // UN AVION DE OTRO TAMAÑO (el Hercules bombardero, 16/10: "no puede tener el mismo tamaño que el resto"):
  // `escala` lo dibuja mas grande y `px` dice que sus hojas estan horneadas a esa resolucion (el cuadro de
  // fuente mide 84 x px), asi que agrandado sigue en pixel art nitido. Los cazas: 1 y 1.
  const PX = pl.px || 1;
  const spW = SHEET_FW / U * sc * (pl.escala || 1), spH = SHEET_FH / U * sc * (pl.escala || 1);
  // EL CONO TRANSONICO (PLAN_TRANSONICO V2), DETRAS del sprite: es aire condensado alrededor del
  // avion, asi que el avion va adentro de la nube y no tapado por ella. Va aca —antes de las tres
  // ramas de dibujo— para que salga igual con hoja, con sprite viejo o con el fallback de rects.
  if (alive) { alasEn(puntasNuevas(), spW, spH, bank); drawCono(spW, spH, run.spd, run.t); }
  if (alive) drawParpadeo(spW, spH, run.spd, run.t);   // Mach 1: el halo que titila (render/mach.js)
  // media altura del CUERPO del avion (sin el aire del frame): a esto se pega la llama del turbo
  if (hoja9D) {
    // LA HOJA 9 (ver `ras9Ang`): la pose k = cabeceo / 10° en la grilla de 6 x 6, al tamaño de la hoja 3 x1,5 (el cuadro es
    // el de la cobra: vertical, el avion mide su largo). Sin girar en pantalla, como la hoja 7. La llama, donde el horno vio
    // la boca de la tobera (data/anclas_ras.js `ras9`); en la cobra, a fondo, y con la boca de espaldas sale del pie del avion
    ctx.imageSmoothingEnabled = false;
    const n9 = Math.max(1, Math.round(hoja9D.naturalWidth / 6)) || 504, k9 = k9Dib;
    const f9 = Math.floor(k9 / 6), c9 = k9 % 6, sx9 = c9 * n9, sy9 = f9 * n9;
    const dW9 = spW * SHEET4_K, dH9 = spH * SHEET4_K;
    if (inv9) posePoder(hoja9D, 'w', run.mvMortal);
    dibujaHoja(ctx, hoja9D, sx9, sy9, n9, n9, -dW9 / 2, -dH9 / 2, dW9, dH9);
    funde('h9', hoja9D, sx9, sy9, n9, n9, -dW9 / 2, -dH9 / 2, dW9, dH9, 0);
    drawBorde(ctx, hoja9D, sx9, sy9, n9, n9, -dW9 / 2, -dH9 / 2, dW9, dH9);
    silueta = { img: hoja9D, sx: sx9, sy: sy9, sw: n9, sh: n9, dx: -dW9 / 2, dy: -dH9 / 2, dw: dW9, dh: dH9, m: ctx.getTransform(), t: performance.now() };
    if (nivel() > 0.001) parchesNuevos(spW, nivel());   // (los remiendos no se borran al girar)
    dibujarCarga(pl, 8, sx9, sy9, n9, n9, dW9, dH9);
    if (inv9) silueta = cuerpoNuevo(silueta);
    finPose();
    const cobraR = run.mv === 'cobra' ? (run.mvCobra || 0) : 0;
    const A9 = ANCLAS_RAS[pl.key].ras9;
    const t9 = A9.tob[f9][c9] || (cobraR > 0.3 && k9 >= 7 && k9 <= 13 ? [-0.02, A9.box[f9][c9][1] * 0.95] : null) || (bocaNueva(ctx) ? [0, 0] : null);
    if (t9 && !pl.sinTobera) tobera(t9[0] * dW9, t9[1] * dH9, Math.max(ff, 1.6 * cobraR), spW / 84 * (cobraR ? 3.2 : 2.4), true);
  } else if (imgTV) {
    // EL TONEL EN VERTICAL (ver imgTV): una fila de 24 columnas, 0 = la cara de la fila de 100° de la cobra
    // y + = el sentido de [E]. Sin tobera, parches, tren, fogonazos ni rotores: sus anclas estan medidas
    // sobre la vista trasera y en esta pose caerian en el aire.
    ctx.imageSmoothingEnabled = false;
    const h6 = imgTV === hoja6D;
    const FWt = SHEET4_FW * PX, FHt = SHEET4_FH * PX;
    // (las columnas, del ancho de la hoja: 24 de 15° o, desde el 30/11, 36 de 10°)
    const nTV = h6 ? Math.max(1, Math.round(imgTV.naturalWidth / FWt) || 24) : 1;
    const colTV = h6 ? ((Math.round(tonelV / (360 / nTV)) % nTV) + nTV) % nTV : (FINO_NF - 1) / 2;
    const sxT = colTV * FWt, syT = h6 ? 0 : 2 * FHt;      // (sin hoja 6: la fila de 100° de la 4)
    const dWt = spW * SHEET4_K, dHt = spH * SHEET4_K;
    if (ras && h6) posePoder(imgTV, 'x', tonelV + (vertMv < 0 && run.mvTonelV == null ? 71 : 0));   // UPGRADE: con el poder, desde su camara
    dibujaHoja(ctx, imgTV, sxT, syT, FWt, FHt, -dWt / 2, -dHt / 2, dWt, dHt);
    funde('tv', imgTV, sxT, syT, FWt, FHt, -dWt / 2, -dHt / 2, dWt, dHt);
    drawBorde(ctx, imgTV, sxT, syT, FWt, FHt, -dWt / 2, -dHt / 2, dWt, dHt);
    // (9/12, el autor: "cuando las alas estan congeladas y hago freno o este efecto las alas dejan de estar congeladas"):
    // el hielo va en TODAS las ramas de dibujo, no solo en la de la hoja base
    if ((run.hielo || 0) > 0.04) costraHielo(ctx, imgTV, sxT, syT, FWt, FHt, dWt, dHt, run.hielo);
    if (nivel() > 0.001) parchesNuevos(spW, nivel());   // (los remiendos no se borran al girar)
    dibujarCarga(pl, h6 ? 5 : 3, sxT, syT, FWt, FHt, dWt, dHt);
    finPose();
    if (!pl.sinTobera && bocaNueva(ctx)) tobera(0, 0, ff, spW / 84 * 2.4, true);   // UPGRADE: girando la turbina sigue prendida
  } else if (imgRT) {
    // EL TONEL DEL PODER (ver imgRT): una fila de 24 columnas, 0 = nivelado desde la camara del poder, + = hacia [E].
    // Al tamaño de la hoja 3 (cuadro de 168 dibujado como el de 84). Sin tobera, parches ni estelas, como la hoja 6
    // (…y EL TONEL DEL PASILLO, `rtPasillo`: la hoja 8, cuadro de 84 como la base, y sus capas de carga — la '8')
    ctx.imageSmoothingEnabled = false;
    const FWr = (rtPasillo ? SHEET_FW : SHEET3_FW) * PX, FHr = (rtPasillo ? SHEET_FH : SHEET3_FH) * PX;
    // las columnas salen del ancho de la hoja (24 de 15°, o 36 de 10° en la hoja 8 nueva), y la fila es la del cabeceo de
    // la fina (la hoja 8 nueva trae sus nueve)
    const nRT = Math.max(1, Math.round(imgRT.naturalWidth / FWr) || 24);
    const colRT = ((Math.round(giroRT / (Math.PI * 2 / nRT)) % nRT) + nRT) % nRT;
    const filaRT = h8Der ? 11 : h8Emp ? (steepV > 0 ? 9 : 10) : Math.min(8, rowPose);
    const sxR = colRT * FWr, syR = rtPasillo && h8Filas > 1 ? Math.min(h8Filas - 1, filaRT) * FHr : 0;
    if (actN) { trompaEn(actN.a); poseActitud(imgRT); }
    else if (vuelta) trompaEn(h8Der ? 25 : h8Emp ? (steepV > 0 ? 32 : -32) : FINO_GRADOS[Math.min(8, rowPose)]);
    // (30/11) SIN GIRO EN PANTALLA: rotar un cuadro de pixel art (sin suavizado) lo deforma y lo pixela — se probo con
    // la pose fluida (`restoGiro`, el resto hasta el angulo real) y bajaba la calidad del tonel. Cuadros de la hoja, tal cual.
    dibujaHoja(ctx, imgRT, sxR, syR, FWr, FHr, -spW / 2, -spH / 2, spW, spH);
    // (1/12, el autor: "en ISLAS se nota un MONTON el bajon de calidad del avion estatico y este rotando"): grande en
    // pantalla, la hoja 8 tambien funde encima su version de cerca (sheet8_hd.png), como la fina quieta
    if (rtPasillo) encimaHd(imgRT, sxR, syR, FWr, FHr, -spW / 2, -spH / 2, spW, spH, mezclaHd(spW, PX));
    funde(rtPasillo ? 'h8' : 'h7', imgRT, sxR, syR, FWr, FHr, -spW / 2, -spH / 2, spW, spH, rotAp);
    drawBorde(ctx, imgRT, sxR, syR, FWr, FHr, -spW / 2, -spH / 2, spW, spH);
    if ((run.hielo || 0) > 0.04) costraHielo(ctx, imgRT, sxR, syR, FWr, FHr, spW, spH, run.hielo);   // (9/12: el rolido tambien)
    if (nivel() > 0.001) parchesNuevos(spW, nivel());   // (los remiendos no se borran al girar)
    dibujarCarga(pl, rtPasillo ? 7 : 6, sxR, syR, FWr, FHr, spW, spH);
    if (actN) { silueta = cuerpoNuevo({ img: imgRT, sx: sxR, sy: syR, sw: FWr, sh: FHr, dx: -spW / 2, dy: -spH / 2, dw: spW, dh: spH, m: ctx.getTransform(), t: performance.now() }); finPose(); }
    const frenaN = actN && run.mv === 'cobra' ? (run.mvCobra || 0) : 0;   // (en la cobra, a fondo, como en su hoja)
    if (!pl.sinTobera && bocaNueva(ctx)) tobera(0, 0, Math.max(ff, 1.6 * frenaN), spW / 84 * (frenaN ? 3.2 : 2.4), true);   // UPGRADE: girando la turbina sigue prendida
  } else if (useSheet) {
    ctx.imageSmoothingEnabled = false;   // pixel art nítido (el save/restore de afuera lo repone)
    // COLUMNA por alabeo. bank>0 = va a la DERECHA → tiene que banquear a la derecha, pero
    // los frames del modelo 3D giran en sentido opuesto al canvas, asi que se INVIERTE el
    // signo (esto corrige el "giraba para el lado contrario"). Nivelado = columna central.
    const col = colPose;
    // FILA por cabeceo. pitch>0 = trepa (morro arriba) → fila 0; nivel → 1; picada → 2
    let row = rowPose;
    // POSE EMPINADA de pirueta (steepV): usa la HOJA 2 (±32° de cabeceo) si cargo; sin
    // ella (build web) cae a la fila normal de trepada/picada — la maniobra se juega igual.
    // LA SKIN DEL PILOTO QUE VA HOY EN ESTE AVION. En campaña arrancas siendo TERO, y cada
    // relevo te sube al avion del que sigue: el numeral avanza y la marca del ala CAMBIA sola.
    // Es la unica señal en pantalla de que ya no estas volando tu avion. Fuera de campaña no
    // hay roster y `sk` es null, asi que se usa la hoja generica de siempre.
    const sk = rosterActive() ? skinOf(pilotName(alMando(run)), pl) : null;
    precalentarAvion(pl, sk);   // (21/12) las hojas del poder RASANTE, listas antes de prenderlo (render/precalentar.js)
    let img = fino ? imgFino : sk ? sk.sheetImg : pl.sheetImg;
    const hoja2 = sk ? sk.sheet2Img : (pl.sheet2Ok ? pl.sheet2Img : null);
    // LA HOJA DEL PODER RASANTE. Durante el poder la camara se corre 10 unidades al costado y el
    // avion sigue clavado en z = 14: lo mira desde 35,5° de tres cuartos, y la hoja base esta
    // horneada de cola pura. Ahi nace el "se ve plano" — no es falta de detalle, es que el sprite
    // le da la ESPALDA a una camara que lo ve de costado. La hoja 3 esta horneada desde ese
    // angulo (y 10° por debajo, para que se vea la panza como en la referencia).
    //
    // FALLBACK REAL, no decorativo: si la hoja no cargo se sigue usando la de siempre, que es
    // exactamente lo que se venia dibujando hasta hoy. Nada se rompe, se pierde el angulo.
    const hoja3 = ras ? (sk ? sk.sheet3Img : (pl.sheet3Ok ? pl.sheet3Img : null)) : null;
    // LA POSE EMPINADA GANA. Si se lanza una pirueta durante el poder, `steepV` pide la hoja
    // 2 (cabeceos de ±32°) y el poder pide la 3: son dos hojas y un solo sprite. Gana la pirueta,
    // porque el cabeceo es un EVENTO que el jugador acaba de teclear y el angulo de camara es un
    // estado de fondo — perder la pose de una maniobra que estas haciendo se nota mucho mas que
    // perder el escorzo por segundo y medio.
    let F3 = 0;                                   // != 0 cuando se esta dibujando con la hoja 3
    // LA COBRA (el freno, hoja 4): gana sobre todo — es la pose mas extrema y la acaba de pedir el
    // jugador. Tres cabeceos (40/75/100°) segun cuanto se levanto la trompa. Sin la hoja 4 (build web,
    // horno viejo) cae a la trepada fuerte de la hoja 2: la maniobra frena igual, se pierde la pose.
    // EL MORTAL lee la MISMA hoja, extendida (4/10): despues de las tres de la cobra sigue la vuelta
    // entera — 130, 160, 190 (boca abajo), 220, 250, 280 (picando), 310 y 335°. Cerca de nivel (los
    // primeros y ultimos 20°) vuelve a la hoja de siempre.
    const enMortal = run.mvMortal > 20 && run.mvMortal < 350;
    const hoja4 = (cobraPose === 'cobra' || enMortal) ? (sk ? sk.sheet4Img : (pl.sheet4Ok ? pl.sheet4Img : null)) : null;
    // EL DERRAPE tiene su fila propia: la ultima, 25° (autor, 4/10: "que no quede tan hacia arriba la trompa")
    const filaCobra = enMortal ? filaMortal(run.mvMortal)
      : run.mv === 'derrape' ? FILA_DERRAPE
      : filaCobraF(fl, cobraV);
    let K4 = 1;                                   // escala del cuadro: 1,5 con la hoja 4 (ver SHEET4_K)
    if (hoja4) { img = hoja4; row = filaCobra; F3 = SHEET4_FW; K4 = SHEET4_K; }
    else if (cobraAlgo && hoja2) { img = hoja2; row = 0; }
    else if (steepV && hoja2) { img = hoja2; row = steepV > 0 ? 0 : 1; }
    else if (steepV) row = steepV > 0 ? 0 : 2;
    else if (hoja3) { img = hoja3; F3 = SHEET3_FW; }
    // LA HOJA 10 (la corrida de esquive: ver `poseEsquive`), en lugar de la 3 cuando la pose no esta en la 3
    const hoja10 = img === hoja3 && hoja3 && !run.mv ? (sk ? sk.sheet10Img : (pl.sheet10Ok ? pl.sheet10Img : null)) : null;
    const esq = hoja10 ? poseEsquive(bank, plane.vy || 0) : null;
    if (esq) img = hoja10;
    esqUlt = esq;
    // (el cuadro de la 10 se mide de la imagen: 13 columnas — no todos los aviones se hornean al mismo `px`)
    const FW10 = esq ? (Math.round(hoja10.naturalWidth / 13) || SHEET10_FW * PX) : 0;
    const FW4 = esq ? FW10 : (F3 || SHEET_FW) * PX, FH4 = esq ? FW10 : (hoja4 ? SHEET4_FH : F3 ? SHEET3_FH : SHEET_FH) * PX;
    const sx4 = (esq ? esq.c : col) * FW4, sy4 = (esq ? esq.r : row) * FH4;
    const dW = spW * K4, dH = spH * K4;           // lo que se dibuja (x1,5 con la hoja de la cobra)
    // UPGRADE: en el poder, entre dos filas va la pose de en medio (nada se funde)…
    const medio = ras && (esq || img === hoja3) && medioPoder(img);
    if (medio) { suelta = true;
      if (esq) { if (esq.r2 != null && esq.a > 0.25) medioPoder(img, esq.k === 'salto' ? Math.min(esq.r, esq.r2) - ESQ_ESC0 : esq.r === 1 || esq.r2 === 1 ? 8 : 9, esq.c); }
      else if (finoFila % 2 && col % 2 === 0) medioPoder(img, (finoFila >> 1) + 2, col / 2); }
    // …y en la vista de atras, la pose de en medio que toca (en el derrape la trompa va a 25°, su fila)
    const sola = !!hoja4 && run.mv !== 'derrape';
    if (vuelta && ancho13) suelta = poseSuelta(img, col, subiendo ? metaV : enMortal ? run.mvMortal : sola ? 100 * cobraV : hoja4 ? 25 : img === hoja2 ? (row ? -32 : 32) : fino ? FINO_GRADOS[finoFila] : null, sola);
    // fantasmas de la pirueta: 2 copias retrasadas en el giro, translucidas
    if (rolling) for (let gi = 2; gi >= 1; gi--) {
      ctx.save();
      ctx.rotate(-run.rollDir * gi * 0.55);
      ctx.globalAlpha = 0.14;
      dibujaHoja(ctx, img, sx4, sy4, FW4, FH4, -spW / 2, -spH / 2, spW, spH);
      ctx.restore();
    }
    // POSTQUEMADOR pegado a la TOBERA. Antes salia de spH/2 (el borde del frame) y al pasar el
    // frame a cuadrado la llama quedo flotando 12 px detras del avion.
    // ORDEN DE CAPAS. Los FOGONAZOS van DEBAJO del avion (autor, 4/10: "los brillos de las balas deben
    // estar DETRAS del avion, el avion por encima segun la vision"): la boca del cañon esta del otro lado
    // del ala. Son ESTRELLAS en las raices medidas de la hoja (ver `fogonazos`), asi que asoman alrededor
    // del ala tambien con la hoja del poder RASANTE.
    // La LLAMA del turbo va ENCIMA: sale de la tobera, que apunta a la camara.
    // (el Hercules tira con UN cañon, desde el centro: una sola estrella, grande, bajo la panza)
    const canonRas = ras && !hoja4 && !run.canon && fuegoNuevo(), puntasRas = canonRas && AN.tips[rowPose] ? AN.tips[rowPose][colPose] : null;
    if (canonRas) fuegoRas(spW, spH, puntasRas, pl.key, false);
    else if (fogonOn() && !hoja4) { if (run.canon) estrellaFogon(0, spH * 0.08, spW / 84 * 0.7 * (run.canon.gordo || 1)); else fogonazos(spW, spH, AN.tips[rowPose][colPose], pl.key); }
    if (!hoja4 && !run.canon) marcarBocas(spW, spH, AN.tips[rowPose] && AN.tips[rowPose][colPose], pl.key, ras);   // (17/12) de donde salen las trazadoras (render/ammo.js)
    // DEBAJO del sprite: la pata nace dentro del ala y solo se ve lo que asoma. El tren horneado va
    // con la hoja BASE (y las skins, misma celula); con las otras hojas, o sin la capa, el dibujado
    const conBase = !F3 && !hoja4 && img !== hoja2;
    if (!(conBase && drawTren(pl, run.gear, col, row, -dW / 2, -dH / 2, dW, dH, fino))) drawGear(run.gear, 1);
    // LAS HELICES QUE GIRAN (el Neptune): DETRAS del avion — ver `rotores`
    if (AN.rot && !hoja4 && img !== hoja2) rotores(dW, dH, AN.rot[rowPose] && AN.rot[rowPose][colPose], AN.rotn, true);
    estelaMomentum(img, sx4, sy4, FW4, FH4, dW, dH, s, zP);
    dibujaHoja(ctx, img, sx4, sy4, FW4, FH4, -dW / 2, -dH / 2, dW, dH);
    // (pose fluida) la vista: la hoja y, en las de pirueta (2 y 4), la fila — en la base y la fina las filas ya tienen
    // su fundido (o van sin el, la fina)
    // (la escalera de la hoja 10: la fila vecina, encima, con lo que le falta al cabeceo para llegar)
    if (esq && !medio && esq.r2 != null && esq.a > 0.02) {
      const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * esq.a;
      dibujaHoja(ctx, img, sx4, esq.r2 * FH4, FW4, FH4, -dW / 2, -dH / 2, dW, dH);
      ctx.globalAlpha = a0;
    }
    funde(hoja4 ? 'h4:' + row : img === hoja2 ? 'h2:' + row : esq ? 'h10:' + esq.k : F3 ? 'h3' : 'base', img, sx4, sy4, FW4, FH4, -dW / 2, -dH / 2, dW, dH);
    // (la silueta, para que la NOCHE no le pase el oscurecido de la ola gigante por encima — render/noche.js)
    silueta = { img, sx: sx4, sy: sy4, sw: FW4, sh: FH4, dx: -dW / 2, dy: -dH / 2, dw: dW, dh: dH, m: ctx.getTransform(), t: performance.now() };   // (`t`: cuando — el HUD la usa para que los carteles no tapen al avion, 11/12)
    // LA HOJA DE CERCA (render/hojaHd.js): grande en pantalla —el despegue— se funde encima la horneada al doble
    // (tambien con la FINA, que es la de volar nivelado — la pista —: tiene su `sheet5_hd`)
    // (25/11: y la HOJA 3, la del poder RASANTE a 45° — `sheet3_hd`; su cuadro es el doble del base, de ahi el PX * 2)
    const aHd = conBase ? mezclaHd(dW, PX) : (F3 === SHEET3_FW && !hoja4 && !esq) ? mezclaHd(dW, PX * 2) : 0;   // (la 10 ya es de cerca)
    if (aHd) encimaHd(img, sx4, sy4, FW4, FH4, -dW / 2, -dH / 2, dW, dH, aHd);
    if (canonRas) fuegoRas(spW, spH, puntasRas, pl.key, true);
    // LAS PALAS DE LOS HELICOPTEROS, girando (18/11): la hoja trae el rotor sin palas y el horno midio, pose
    // por pose, el cubo y la elipse por donde giran (`AN.rot`, tools/blender/hornear.py)
    if (AN.rot && !hoja4 && img !== hoja2) rotores(dW, dH, AN.rot[rowPose] && AN.rot[rowPose][colPose], AN.rotn);
    // EL FUNDIDO DE FILA: el cabeceo de recien se apaga ENCIMA del nuevo (solo entre filas de la
    // misma hoja; las poses de pirueta y la cobra cambian de hoja y ahi manda la maniobra)
    if (fundeFila > 0 && !medio && !hoja4 && !esq && img !== hoja2 && row === rowPose && filaFundida !== row) {
      const a0 = ctx.globalAlpha;
      ctx.globalAlpha = a0 * fundeFila * fundeFila;   // (cuadratica: el de antes se va rapido)
      dibujaHoja(ctx, img, sx4, filaFundida * FH4, FW4, FH4, -dW / 2, -dH / 2, dW, dH);
      if (aHd) encimaHd(img, sx4, filaFundida * FH4, FW4, FH4, -dW / 2, -dH / 2, dW, dH, aHd);
      ctx.globalAlpha = a0;
    }
    drawBorde(ctx, img, sx4, sy4, FW4, FH4, -dW / 2, -dH / 2, dW, dH);   // a contraluz (render/borde.js)
    if ((run.hielo || 0) > 0.04) costraHielo(ctx, img, sx4, sy4, FW4, FH4, dW, dH, run.hielo, !!hoja4);
    // LA CARGA, encima del avion y en el MISMO recorte: cada capa esta horneada con la camara y la
    // pose de la hoja que se esta dibujando, y el avion ya le recorto de fabrica lo que el ala le
    // tapa (ver hornearCapas en tools/bake_planes.html). Por eso no hay ancla ni offset: si el
    // frame es el mismo, calza.
    const vista = hoja4 ? 3 : esq ? 9 : F3 ? 2 : img === hoja2 ? 1 : fino ? 4 : 0;   // (9: la '10', data/planes.js)
    dibujarCarga(pl, vista, sx4, sy4, FW4, FH4, dW, dH);
    if (suelta) silueta = cuerpoNuevo(silueta);
    finPose();
    // LA CHAPERIA, ENCIMA DE LA CHAPA. Va aca —despues del frame y antes de la tobera— porque es
    // pintura sobre el avion, no un efecto en el aire: tiene que taparse con el humo del escape y
    // con el vapor del ala, igual que se taparia la pintura de verdad.
    //
    // Solo en esta rama, que es la del sprite horneado: la pose y la tabla TIPS de la que salen las
    // posiciones existen unicamente aca. Las otras dos ramas son emergencias (la hoja no cargo) y un
    // avion de emergencia sin parches es mejor que parches cayendo al lado del avion.
    // LOS PARCHES Y LA TOBERA, con las anclas de LA HOJA QUE SE ESTA DIBUJANDO.
    //
    // Un rato estuvieron APAGADOS con la hoja del poder, porque las dos eran tablas medidas contra
    // la hoja vieja: los parches llevan doce alturas contadas sobre el perfil de una vista trasera
    // y la tobera se anclaba en un 7/84 fijo. Desde tres cuartos ese perfil se reordena y las doce
    // apuntan a chapa que no existe. Ahora las dos anclas las MIDE EL HORNO, hoja por hoja y pose
    // por pose, asi que vuelven a encenderse sin contar nada a mano.
    //
    // EL ESCAPE AHORA SE MUEVE CON EL CABECEO, y eso arregla de paso algo que estaba mal en la hoja
    // BASE desde siempre: el ancla era UNA sola para las tres filas, asi que trepando —con el caño
    // a 0.179 del centro— la llama seguia saliendo de 0.083, o sea doce pixeles adelante del caño.
    // Con la tabla medida por pose el fuego sale de donde esta el fuego.
    // EN LA COBRA, sin parches (sus alturas estan contadas sobre la vista trasera nivelada) y con la
    // turbina A FONDO: el empuje va todo al freno. La tobera de la hoja 4 solo se ve en la primera
    // fila; mas arriba queda abajo de la panza, y la llama sale del pie del avion (la caja medida).
    if (hoja4) {
      const AC = ANCLAS.cobra;
      const tc = AC && (AC.tob[row][col] || [0, AC.box[row][col][1] * 0.92]);
      // en el MORTAL la llama va normal: a fondo (la de la cobra) tapaba al avion toda la vuelta
      if (tc && !pl.sinTobera) tobera(tc[0] * dW, tc[1] * dH, enMortal ? ff : vuelta ? Math.max(ff, 1.6 * run.mvCobra) : Math.max(ff, 1.6) * run.mvCobra, spW / 84 * (enMortal ? 2.4 : 3.2), !enMortal);
    } else {
      parches(spW, spH, AN.tips[rowPose][colPose], nivel(), AN);
      const tb = AN.tob[rowPose][colPose];
      // CON LA TROMPA ARRIBA TAMBIEN (21/12, el autor: "cuando despego, al menos en contrarreloj la luz de la potencia no se
      // prende"): el apagado por cabeceo de `tobera` era de cuando el ancla era fija; esta se mide pose por pose (null si la boca
      // no se ve). Tirando para levantar, el cabeceo pasa de 0,33 y la turbina quedaba a oscuras a fondo. Las hojas de pirueta,
      // que no tienen ancla propia aca, siguen como estaban
      if (tb && !pl.sinTobera) tobera(tb[0] * spW, tb[1] * spH, ff, spW / 84 * 2.4, !run.mvSteep && img !== hoja2 && !esq);
      // SIN NAFTA, EL MOTOR APAGADO (1/12, el autor: "la nafta, apagar el motor con el humito"): la boca deja de brillar
      if (tb && !pl.sinTobera && run.fuel <= 0) toberaApagada(tb[0] * spW, tb[1] * spH, spW / 84 * 2.4);
    }
  } else if (pl.ready) {
    const PW = 54, PH = Math.round(PW * pl.h / pl.w);
    // fantasmas de la pirueta: 2 copias retrasadas en el giro, translucidas (estela cinematica)
    if (rolling) for (let gi = 2; gi >= 1; gi--) {
      ctx.save();
      ctx.rotate(-run.rollDir * gi * 0.55);
      ctx.globalAlpha = 0.14;
      ctx.drawImage(pl.img, -PW / 2, -PH / 2, PW, PH);
      ctx.restore();
    }
    // mismo orden que arriba: fogonazos detras, llama del turbo adelante
    if (fogonOn()) muzzles(bank);
    drawGear(run.gear, 1);
    ctx.drawImage(pl.img, -PW / 2, -PH / 2, PW, PH);
    tobera(0, TOBERA_F * PH * (84 / 48), ff, PH / 48 * 2.4);
  } else {
    // fallback: sprite de rects (por si la imagen no cargó)
    px(-2, -7, 4, 5, P.bodyDark); px(-1, -8, 2, 2, P.warn);
    px(-20, -1, 40, 3, P.body); px(-20, 0, 6, 2, P.bodyDark); px(14, 0, 6, 2, P.bodyDark);
    px(-3, -3, 6, 6, P.body); px(-2, -4, 4, 2, P.canopy); px(-12, 1, 3, 2, P.accent);
    // el fallback de rects usa LA MISMA tobera que las otras dos ramas: si no, cuando la hoja no
    // carga el avion volveria a tener la antorcha vieja y el juego se contradiria a si mismo
    tobera(0, 3, ff, 1.1);
    if (fogonOn()) { px(-16, -2, 3, 2, P.ink); px(13, -2, 3, 2, P.ink); }
  }
  // EL VAPOR DE ALA (PLAN_TRANSONICO V1), DELANTE del sprite: se levanta DEL extrados, o sea que
  // esta entre el ala y la camara. Es el efecto VERIDICO del A-4 — un Skyhawk virando fuerte en el
  // aire humedo del Atlantico lo hacia. La G se aproxima con el alabeo (virar es cargar) mas un
  // empujon fijo durante las piruetas, que son el otro momento en que el avion se carga de verdad.
  // Con la hoja del poder NO se dibuja: el vapor se levanta del EXTRADOS del ala y esa cara, desde
  // una camara que mira al avion por debajo, esta del otro lado. Es el mismo criterio que ya usa la
  // tobera con su gate `cara` — si no lo ves, no hay nada que brille.
  if (alive && !rasHoja && !imgTV && !imgRT && !hoja9D) {
    const gLoad = Math.min(1, Math.abs(bank) * 1.15 + (run.mv ? 0.45 : 0) + (rolling ? 0.3 : 0));
    drawVaporAla(spW, spH, run.spd, gLoad, run.t);
  }
  // mancha de sangre sobre el morro/cabina al atropellar (temporal; hacé un sprite ensangrentado si querés)
  if (run.bloodSplat > 0.02) {
    ctx.globalAlpha = Math.min(0.9, run.bloodSplat);
    px(-4, -2, 2, 1, '#7a1010'); px(-1, -3, 1, 1, '#9a1818'); px(2, -2, 2, 1, '#8a1414');
    px(-2, 1, 1, 1, '#7a1010'); px(4, -1, 1, 1, '#9a1818'); px(0, 0, 1, 1, '#8a1414'); px(-5, 0, 1, 1, '#6a0e0e');
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  if (alive && run.fuel <= 0 && !run.mv) humoMotor(s.x + vx2 + bobX, s.y - bobY + vy2 - plane.pitch * 1.8, spW, spH);
  if (secoCae) secoAvisa(s.x + vx2 + bobX, s.y - bobY + vy2 - plane.pitch * 1.8, spW, spH);
  if (sostenCae) vientoSube(s.x + vx2 + bobX, s.y - bobY + vy2 - plane.pitch * 1.8, spW, spH, run.caeSin);

  // LLUVIA CONTRA EL AVION: el salpicado va DESPUES del sprite —el agua rebota sobre el avion, no
  // debajo— y en coordenadas de pantalla, con el avion como centro. La silueta se aproxima con una
  // elipse ANCHA Y CHATA: visto desde atras, el avion es sobre todo ala.
  // El centro incluye bob, vibracion y cabeceo, o sea que el salpicado tiembla con el fuselaje.
  {
    const cx = s.x + vx2 + bobX, cy = s.y - bobY + vy2 - plane.pitch * 1.8;
    // Los factores salen de MEDIR el sprite contra su frame: el frame es de 84 px con aire
    // alrededor, y las puntas de ala caen en ~0.34 de su ancho y la panza en ~0.09 de su alto.
    // Con 0.40/0.13 el agua rebotaba AL LADO del avion, no sobre el.
    // anchorSpray / drawSpray desactivados: el rebote no convencia visualmente
    //
    // DE DONDE SALEN. El 0.34 es el BORDE del ala; el hilo no nace ahi sino un poco adentro (0.24),
    // porque el vortice se enrolla sobre el extremo y no en la punta exacta — y sobre todo porque a
    // 0.34 los dos hilos nacian tan afuera que se leian despegados del avion. Y nacen ABAJO, en la
    // linea de la panza (el mismo 0.09 con el que se anclaba el rebote de lluvia): el ala esta por
    // debajo del centro del frame, y saliendo del centro los hilos flotaban sobre el fuselaje.
    // LOS VORTICES, con DOS intensidades y no una.
    //
    // La regla es del autor: la estela es de las MANIOBRAS. Una pirueta o un tonel es donde el ala
    // carga de verdad y donde el hilo cuenta algo — que estas exprimiendo el avion. El turbo la
    // saca mas floja porque ahi el ala no esta cargada: solo vas mas rapido.
    //
    // Prendida siempre, como estaba antes, el hilo era permanente y dejaba de significar nada.
    const enManiobra = !!run.mv;
    // (en el TONEL EN VERTICAL no hay estela: las puntas no estan medidas en esa pose y se juntan en el centro)
    const puntasN = actN ? puntasNuevas() : null;   // UPGRADE: girando sobre el eje, las puntas de ala tambien se saben
    const fuerzaTip = S.state !== 'play' || imgTV || (imgRT && !puntasN) ? 0 : enManiobra ? 1 : (run.boost ? 0.4 : 0);
    // QUITAR — lo que el RENDER vio en este cuadro. Sin esto, un `f=0` no distingue entre
    // "la fuerza dio cero" y "esta funcion ni se llamo", que son dos bugs distintos.
    TIP_DBG.vio = (S.state === 'play' ? 'P' : S.state) + (run.mv || '-') + (run.boost ? 'B' : '');
    TIP_DBG.fz = fuerzaTip;
    // LAS DOS PUNTAS, resueltas igual que el sprite: se leen de la tabla medida para ESTA pose y
    // despues se les aplica EL MISMO giro que se le aplico al dibujo (`spinTot`). Las dos mitades
    // importan: sin la tabla la punta caia en cualquier lado al banquear, y sin el giro la estela
    // se quedaba horizontal mientras el avion rolaba.
    //
    // OJO CON EL ESPACIO: esto corre DESPUES del `restore()`, o sea en pixeles de MUNDO, y el
    // sprite se dibujo con `spW`/`spH`. Las fracciones van contra ESO y nada mas.
    // (la HOJA 9 trae sus puntas medidas en su cuadro, que se dibuja x1,5: data/anclas_ras.js)
    const T9 = hoja9D ? ((inv9 && puntasPoder(hoja9D, k9Dib)) || ANCLAS_RAS[pl.key].ras9.tips[Math.floor(k9Dib / 6)][k9Dib % 6]).map(v => v * SHEET4_K) : null;
    const T = T9 || puntasN || (imgTV || imgRT ? [0, 0, 0, 0] : AN.tips[rowPose][colPose]);
    const giroT = actN ? actN.rot : imgRT || hoja9D ? 0 : imgTV ? (run.mvGiro || 0) : spinTot + (run.mvGiro || 0) + giroLibre().rot;   // con los giros del dibujo, igual que el sprite
    const cs = Math.cos(giroT), sn = Math.sin(giroT);
    const gx = (fx, fy) => cx + fx * spW * cs - fy * spH * sn;
    const gy = (fx, fy) => cy + fx * spW * sn + fy * spH * cs;
    const alaLx = gx(T[0] * TIP_OUT, T[1]), alaLy = gy(T[0] * TIP_OUT, T[1]);
    const alaRx = gx(T[2] * TIP_OUT, T[3]), alaRy = gy(T[2] * TIP_OUT, T[3]);
    // SE PUBLICAN EN EL STORE (ver run.js, alaLx): el rocio de systems/vuelo.js nace EN la punta y
    // no a un ancho fijo del centro. Es el render escribiendo un store —al reves de lo normal—
    // porque la punta sale de la pose, el tamaño del sprite y el giro, y eso lo sabe solo el que
    // acaba de dibujarlo.
    run.alaLx = alaLx; run.alaLy = alaLy; run.alaRx = alaRx; run.alaRy = alaRy; run.alaT = run.t;
    // (16/12, el autor: "el chorro del ala no sigue los 45°") CUANTO ESTA GIRADA EL ALA EN PANTALLA respecto de la pose
    // nivelada de la misma hoja y fila: el rocio del poder (systems/vuelo.js) gira su eje y sus puntas con esto
    { const T0 = !T9 && !imgTV && !imgRT && AN.tips[rowPose] ? AN.tips[rowPose][(NF - 1) / 2] : null;
      const a0 = T0 ? Math.atan2((T0[3] - T0[1]) * spH, (T0[2] - T0[0]) * spW) : 0;
      run.alaGiro = Math.atan2(alaRy - alaLy, alaRx - alaLx) - a0; }
    tipTrail(alaLx, alaLy, alaRx, alaRy, fuerzaTip);
    // LAS LUCES DE NAVEGACION DE MI AVION (22/10, el autor: "las luces de los aviones, si es de dia, no van
    // encendidas — solo de noche o niebla"): roja en la punta izquierda, verde en la derecha y el destello
    // blanco anticolision, con su reflejo en el agua. `run.lucesK` lo pone game.js (cuanto de noche o niebla).
    if ((run.lucesK || 0) > 0.02 && S.state !== 'dead' && !imgTV && (!imgRT || puntasN)) navMias(alaLx, alaLy, alaRx, alaRy, cx, cy, run.lucesK);
  }

  // mira: en el MOUSE (PC, punteria libre) o adelante del avion (tactil/legacy)
  // …SALVO CON EL BUQUE DE LA SUELTA A LA VISTA (data/blanco.js): la mira apunta a donde vas, y
  // donde vas es el buque — el reticulo le caia justo encima y lo tapaba entero hasta los ultimos
  // cientos de metros (playtest 23/9). Ahi la mira es la marca de BLANCO, y la del cañon se guarda.
  // (27/11, el autor: "esa mira podriamos quitarla y priorizar la del barco y la bomba"): en TODA la suelta, no solo con el buque cerca
  // (30/11, el autor: "la mira del mouse desaparecio, si empiezo a mover el mouse no esta… en el Sheffield"): con el
  // MOUSE MOVIENDOSE la mira vuelve aunque haya buque — en el Sheffield el blanco esta prendido casi toda la mision y el
  // mouse se quedaba sin mira. Quieto, se guarda como antes y manda la marca del barco.
  miraLibreUlt = null;
  const miraBuque = miraPorBuque(viewMouse().on);   // tambien ardiendo: el final no lleva mira
  // …ni mientras se apunta la bomba o los tanques (27/9): la marca de donde caen cae justo ahi
  // adelante y la mira del cañon la tapaba entera
  // (25/12: …ni en el minijuego del RASANTE: el avion tira solo y la mira caia sobre las letras)
  if (S.state === 'play' && !miraBuque && !run.apuntaBomba && !run.apuntaTanque && !run.rj) {
    const vm = viewMouse();
    // MIRA FIJA: acompaña al CABECEO — si la trompa sube, el punto de mira sube; si pica, baja.
    // Se corre el punto en coordenadas de MUNDO (no en pantalla) para que la perspectiva lo
    // escale sola. Con la mira LIBRE (mouse/stick) no se toca: ahi manda el jugador.
    //
    // SE DIBUJA CON sx/sy, NO CON x/y (ver viewMouse en game.js): x/y son "a que le apuntas" —
    // llevan deshecho el giro del horizonte para desproyectar al mundo—, y usarlas para dibujar
    // despegaba el reticulo del cursor apenas el mundo se inclinaba.
    //
    // LA MIRA NO SALTA (9/10): el mouse la suelta y a los 5 s quieto vuelve sola (core/input.js).
    // miraMezcla va de 0 (fija) a 1 (en el cursor): ir al cursor es casi inmediato porque tiene que
    // caer bajo la mano; volver a fija es mas lento, para que se lea que se fue a su lugar.
    const ahoraM = performance.now() / 1000, dtM = miraT < 0 ? 0 : Math.min(0.05, ahoraM - miraT);
    miraT = ahoraM;
    miraMezcla = vm.on ? Math.min(1, miraMezcla + dtM / MIRA_IR) : Math.max(0, miraMezcla - dtM / MIRA_VUELVE);
    // (2/12: el stick izquierdo al fondo la corre un poco mas alla — systems/flight.js run.miraFX/FY)
    // (17/12) CON EL PODER, LA MIRA VA ADONDE APUNTA LA TROMPA DIBUJADA (`run.rasCabTiro`, systems/flight.js): picando, al agua
    const trompa = run.rasCabTiro ? Math.tan(run.rasCabTiro * Math.PI / 180) * (70 - PZ - 3) : 0;
    const fija = proj(plane.x + (run.miraFX || 0), plane.y + plane.pitch * AIM_PITCH + (run.miraFY || 0) + trompa, 70);
    const em = miraMezcla * miraMezcla * (3 - 2 * miraMezcla);
    const c = { x: fija.x + (vm.sx - fija.x) * em, y: fija.y + (vm.sy - fija.y) * em };
    // CON JOYSTICK, LA MISMA MIRA A LA MITAD (23/11, el autor: "la mira del joystick es horrible, cambiar por la del mouse
    // achicada a la mitad; si el mouse se mueve, crece con transicion y vuelve a estar como ahora"). Antes era un punto
    // con dos rayitas (21/11: la grande tapaba lo que viene). El tamaño sigue a `em`: mouse → entera, quieto → mitad
    // (3/12, el autor: "la mira se agranda unicamente si moves el mouse; quieto vuelve al estilo joystick aunque estes en
    // teclado, la idea quiza es usar solo teclado"): con teclado igual que con joystick — a la mitad, y entera con el mouse
    miraLibreUlt = { x: c.x, y: c.y };
    // (25/12, la concentracion) enganchada: va sobre el blanco, y al llegar se cierra de un golpe
    const ek = engAct ? engAct.k : 0; if (ek > 0) { c.x = engAct.sx; c.y = engAct.sy; }
// (25/12, el autor: "cada vez que voy autoapuntando… se tiene que engrosar y agrandar y despues achicar… mira grande, mira chica, que se ajusta y se
    // afina"): `av` 1 → 0. Enganchada queda algo mas gruesa que suelta: es la misma mira estampada corrida, no otra
    const av = ek > 0 ? engancheAviso(engAct) : 0, gr = ek > 0 ? 0.25 + 1.15 * av : 0;
    const tam = ek > 0 ? Math.round((MIRA_SIZE * (0.62 + 0.38 * em) * (1 + 1.7 * av)) * 2) / 2 : MIRA_SIZE * (0.5 + 0.5 * em);
    if (gr) for (const [i, j] of [[-gr, 0], [gr, 0], [0, -gr], [0, gr]]) miraVuelo(pl.key, cfg.mira, c.x + i, c.y + j, tam, 0.85);
    if (!miraVuelo(pl.key, cfg.mira, c.x, c.y, tam, Math.min(1, 0.7 + 0.2 * em + 0.3 * ek))) {
      ctx.globalAlpha = 0.7;
      px(c.x - 5, c.y, 3, 1.5, P.accent); px(c.x + 3, c.y, 3, 1.5, P.accent);
      px(c.x, c.y - 5, 1.5, 3, P.accent); px(c.x, c.y + 3, 1.5, 3, P.accent);
      ctx.globalAlpha = 1;
    }
  }
}

/** LA CARGA, encima del avion y en el MISMO recorte que el cuadro que se acaba de dibujar (`vista` = indice
 *  del sufijo en pl.capas: 0 base, 1 hoja 2, 2 hoja 3, 3 hoja 4, 4 fina, 5 hoja 6). Sale de drawPlane para
 *  que el TONEL EN VERTICAL (21/11) la cuelgue con las mismas reglas de lo que ya se solto. */
/** SIN GAS Y CAYENDO (29/11, SECO_CAE): LA TOS DEL MOTOR —un golpe de humo gris cada TOS s, que sale de la tobera y se
 *  abre hacia la camara— y LA FLECHA ROJA que titila arriba del avion, apuntando al agua. Sin texto. (`cx`, `cy`: el
 *  centro del avion en pantalla; `w`, `h`: el tamaño del sprite) */
/** CAYENDO SIN SOSTEN (1/12): EL VIENTO QUE SUBE — rayitas finas que pasan hacia ARRIBA a los costados del avion, como se
 *  ve una caida: el aire lo pasa de abajo para arriba. Mas, mas largas y mas rapidas cuanto mas cae (`k` 0..1). */
function vientoSube(cx, cy, w, h, k) {
  const N = 3 + Math.round(5 * k), RANGO = h * 1.6, VEL = 40 + 90 * k;
  ctx.save();
  for (let i = 0; i < N; i++) {
    const lado = i % 2 ? 1 : -1, sem = (i * 0.618) % 1;
    const x = cx + lado * w * (0.3 + 0.35 * sem);
    const u = ((run.t * VEL + i * RANGO / N * 1.7) % RANGO) / RANGO;   // 0 abajo → 1 arriba
    const y = cy + h * 0.8 - u * RANGO, largo = Math.max(2, h * (0.12 + 0.2 * k));
    ctx.globalAlpha = (0.25 + 0.4 * k) * Math.sin(u * Math.PI);
    px(Math.round(x), Math.round(y), 1, Math.round(largo), '#dfe8ee');
  }
  ctx.restore();
}
/** EL MOTOR APAGADO (1/12): la boca de la tobera, que en la hoja horneada viene al rojo, se tapa de hollin; queda una
 *  brasa que se enfria en unos segundos desde que se seco el tanque. (`u`: la escala del sprite, como en `tobera`) */
let secoDesde = -1;
function toberaApagada(x, y, u) {
  if (bocaNueva(ctx)) return;   // UPGRADE: apagada ya viene dibujada
  if (secoDesde < 0 || run.t < secoDesde) secoDesde = run.t;
  const R = u * 2.4, g = ctx.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, 'rgba(26,24,22,0.95)'); g.addColorStop(0.6, 'rgba(30,28,26,0.75)'); g.addColorStop(1, 'rgba(30,28,26,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
  const brasa = Math.max(0, 1 - (run.t - secoDesde) / 2.5);
  if (brasa > 0) { ctx.globalAlpha = 0.6 * brasa; ctx.fillStyle = '#a8321a'; ctx.beginPath(); ctx.arc(x, y, R * 0.35, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
}
/** EL HUMITO DEL MOTOR APAGADO (1/12): un hilo gris que sale de la tobera sin parar y se abre hacia la camara (la tos de
 *  SECO_CAE va encima cuando ademas cae). `cx`, `cy`: el centro del avion en pantalla; `w`, `h`: el sprite. */
function humoMotor(cx, cy, w, h) {
  const N = 9;
  for (let i = 0; i < N; i++) {
    const a = (run.t * 0.9 + i / N) % 1;
    const x = cx + Math.sin(run.t * 2.3 + i * 1.7) * w * 0.025 * (1 + 2 * a);
    const y = cy + h * (0.1 + 0.85 * a), r = Math.max(0.8, h * (0.025 + 0.09 * a));
    ctx.globalAlpha = 0.48 * (1 - a) * Math.min(1, a * 6);
    ctx.fillStyle = a < 0.25 ? '#5a5a58' : '#9a9a96';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function secoAvisa(cx, cy, w, h) {
  const T = SECO_CAE.TOS;
  for (let i = 0; i < 3; i++) {
    const t = run.t - i * T, u = (t / T) % 1;
    if (u < 0 || u > 0.7 || Math.floor(t / T) % 4 === 3) continue;   // (cada tanto no tose: el motor que se ahoga es desparejo)
    const k = u / 0.7, r = Math.max(1, h * (0.06 + 0.16 * k));
    ctx.globalAlpha = 0.55 * (1 - k);
    ctx.fillStyle = k < 0.2 ? '#4a4a4a' : '#8a8a86';
    ctx.beginPath(); ctx.arc(cx + Math.sin(t * 3.1) * w * 0.04, cy + h * (0.08 + 0.3 * k), r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (Math.floor(run.t * 4) % 2) return;   // la flecha titila
  const ax = Math.round(cx), ay = Math.round(cy - h * 0.5 - 12), ROJO = '#e8321e';
  px(ax - 1, ay, 3, 6, ROJO);                                         // el asta
  for (let j = 0; j < 4; j++) px(ax - 4 + j, ay + 6 + j, 9 - 2 * j, 1, ROJO);   // la punta, hacia abajo
}

function dibujarCarga(pl, vista, sx4, sy4, FW4, FH4, dW, dH) {
  for (const nom of capasDe(cfg.carga)) {
    const im = pl.capas && pl.capas[nom] && pl.capas[nom][vista];
    if (!(im && im.complete && im.naturalWidth)) continue;
    // LO QUE YA SE SOLTO NO CUELGA (LA SUELTA, pedido del autor 23/9). El estante de systems/blanco.js
    // lleva la cuenta pilon por pilon: la del centro se apaga entera, y el PAR de ala —que es una
    // sola capa horneada para las dos alas— se recorta a la mitad: la primera que sale es la de la
    // izquierda. El recorte va en coordenadas del sprite, asi que gira y rola con el avion.
    // …Y LOS TANQUES SOLTADOS TAMPOCO (PLAN_NAFTA_ALCANCE N5): el tanque de la corrida anota de que
    // pilon cuelga cada externo, y lo que ya no esta en la lista cayo al mar.
    if (run.tanque && nom === 'carga_tanques_ala' && !run.tanque.pilones.includes('ala')) continue;
    if (run.tanque && nom === 'carga_tanque_babor' && !run.tanque.pilones.includes('babor')) continue;
    if (nom === 'carga_exocet' && blanco.on && blanco.centroN <= 0) continue;   // el Exocet ya salio
    if (run.tanque && nom === 'carga_tanque_centro' && !run.tanque.pilones.includes('centro')) continue;
    // LAS TRES BOMBAS DE LA PANZA del A-4C (6/12): tres capas horneadas con 3, 2 y 1 colgadas; va la de las que quedan
    if (/^carga_ter\d$/.test(nom) && +nom.slice(-1) !== (blanco.on ? blanco.centroN : 3)) continue;
    let mitad = 0;
    if (blanco.on) {
      if (nom === 'carga_bomba_centro' && blanco.centroN <= 0) continue;
      if (nom === 'carga_bombas_ala') { if (blanco.alaN <= 0) continue; if (blanco.alaN === 1) mitad = 1; }
      if (nom === 'carga_bomba_ala_der' && blanco.alaN <= 0) continue;   // (28/11: la del ala sola)
      // el ala media de la India: son las del buque (blanco.centroN cuenta dos), y salen de a una
      if (nom === 'carga_bombas_ext') { if (blanco.centroN <= 0) continue; if (blanco.centroN === 1) mitad = 1; }
    }
    if (mitad) {
      ctx.save(); ctx.beginPath(); const p = girando() ? puntasNuevas() : null;
      // (rolado sobre su eje, la mitad derecha del AVION no es la mitad derecha del dibujo: se corta por el medio de las dos puntas de ala)
      if (p) { const n = Math.atan2(p[3] - p[1], p[2] - p[0]), c = Math.cos(n) * dW * 2, s = Math.sin(n) * dW * 2; ctx.moveTo(-s, c); ctx.lineTo(c - s, s + c); ctx.lineTo(c + s, s - c); ctx.lineTo(s, -c); ctx.closePath(); }
      else ctx.rect(0, -dH / 2, dW / 2, dH);
      ctx.clip();
    }
    dibujaHoja(ctx, im, sx4, sy4, FW4, FH4, -dW / 2, -dH / 2, dW, dH);
    if (mitad) ctx.restore();
  }
}

// LOS CABECEOS DE LA HOJA 4 (tools/blender/hornear.py, vista 'cobra'): la fila mas cercana a un angulo
// de la vuelta del MORTAL.
const CABECEOS_4 = [40, 75, 100, 130, 160, 190, 220, 250, 280, 310, 335, 25];
const FILA_DERRAPE = 11;                           // la de 25°, la del DERRAPE
function filaMortal(g) {
  let mejor = 0;
  for (let i = 1; i < CABECEOS_4.length; i++) if (Math.abs(CABECEOS_4[i] - g) < Math.abs(CABECEOS_4[mejor] - g)) mejor = i;
  return mejor;
}
