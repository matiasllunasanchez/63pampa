// SPAWN: siembra el campo de juego por distancia recorrida.
//
// Dos poblaciones independientes: obstaculos (mastiles, globos, aeronaves, bidones, y en COSTA
// las estructuras del desembarco) que emergen del horizonte, y grupos de soldados que corren
// (terrenos con tierra). Ambos nacen a SPAWN_Z (data/tuning.js) y el mundo los trae hacia la camara.
//
// Es el sistema mas limpio del motor: solo escribe los arrays del mundo y lee la corrida y el
// mapa. No dibuja, no suena, no decide transiciones.

import { sorteaFragata, despejado } from './fragata.js';
import * as rasante from './rasante.js';
import { patron as rasPatron } from './rasCorrida.js';
import { RAS_CORRIDA, RAS_LIBRE } from '../data/tuning.js';
import { blanco } from '../core/blanco.js';
import { libreHasta } from './ruta.js';
import { cfg, stats } from '../core/state.js';
import { upgrade } from '../core/upgrade.js';
import { run } from '../core/run.js';
import { obstacles, soldiers, popups, bullets, missiles, pmissiles, estallidos } from '../core/world.js';
import { OLA_MAS, OLA_H, OLA_RATE, OLA_GAP_MIN, OLA_H_VAR, OLA_WZ, OLA_WZ_VAR, OLA_ROMP_P, OLA_ROMP_HW, OLA_REB_P, OLA_REB_D0,
  OLA_COSTA_P, OLA_COSTA_OFF, OLA_GIGANTE } from '../data/tuning.js';
import { inBank } from './fog.js';
import { active as cazaActiva } from './caza.js';
// TRAMOS (SPEC_TRAMOS RF-02): el guion de spawn por mision. Se LEE, nunca se escribe: `val`
// devuelve lo que rige a esta altura del vuelo y cae al cfg cuando la mision no tiene tramos —
// que es como se cumple RF-04 (sin tramos, este archivo se comporta exactamente igual que ayer).
import { val as trVal } from './tramos.js';
import { val as fsVal } from './fases.js';
import { piso as pisoEst, listaCon } from '../core/estrellas.js';
import { nivel as nivelEst } from './estrellas.js';

/** LA CADENA DE RESOLUCION, de lo mas especifico a lo mas general: TRAMO → FASE → cfg.
 *
 *  Los dos items son el mismo mecanismo (leer, nunca escribir el cfg) con alcances distintos: el
 *  tramo es el guion de siembra ADENTRO del pasillo, la fase es la forma de la mision entera. Que
 *  el tramo gane no es arbitrario — es el que habla de un pedazo mas chico del vuelo, y una mision
 *  puede declarar los dos sin que se peleen.
 *
 *  NO ES UN `if` DE FASE: nadie pregunta "¿esto es un filo?". Se pide un VALOR y se contesta con
 *  el que corresponda, que es la misma forma que ya tenia `trVal`. */
const val = (clave, base) => trVal(clave, fsVal(clave, base));
const AVES_ADORNO_P = 0.3;   // por siembra: cuantas veces sale una bandada de adorno afuera del carril
// LOS PAJAROS SEGUN EL CLIMA (26/11, el autor: "hay muchisimos pajaros; dependen del clima, no deberia haber mucho pajaro
// con mucha tormenta"): la fraccion de bandadas que se queda (del carril y de adorno). Con temporal casi no vuelan
const AVES_CLIMA = { storm: 0.12, lluvia: 0.35, niebla: 0.7 };
const avesClima = () => (cfg.sky === 'storm' ? AVES_CLIMA.storm : cfg.rain ? AVES_CLIMA.lluvia : cfg.fog ? AVES_CLIMA.niebla : 1);

/** …Y ENCIMA DE TODO, LAS ESTRELLAS (PLAN_ESTRELLAS_BUSQUEDA §5). No pisan lo resuelto: le ponen
 *  un PISO. Que sea `Math.max` y no reemplazo es la mitad del diseño — una mision que ya bombardea
 *  fuerte no se ablanda porque el jugador tenga cero estrellas. Este eje SUBE; nunca afloja.
 *
 *  Y son DOS EJES QUE NO SE MEZCLAN: la distancia decide QUE HAY (el `solo` de la fase: naturaleza
 *  en mar abierto, defensa cerca del blanco) y las estrellas QUIEN TE BUSCA. Por eso la lista
 *  blanca se UNE en vez de reemplazarse: si el nivel la pisara, subir de altura haria aparecer un
 *  globo en medio del oceano. */
const valEst = (clave, base) => pisoEst(clave, val(clave, base), nivelEst());
// LA CHARLA EN VUELO (SPEC_CHARLAS_VUELO RF-01): mientras hay una armada o corriendo, aca no
// nace nadie. Es el mismo patron de gate que la niebla ciega — una condicion de mundo que este
// archivo consulta, no un estado que administre.
import { sembrar as cvSembrar } from './charla.js';
import { carrilLibre } from './persec.js';
import { carrilSeguro, puestoLadera, barreraCerca } from '../core/zigzag.js';
import { ZZ_PARED_TALUD, ZZ_LADERA_P, AIM9, OLA_VARIADO, GLOBOS_OCULTOS, RADIOSONDA } from '../data/tuning.js';
import { plane } from '../core/state.js';
import { scrapeLimit } from '../core/physics.js';
import { olaBump, climaDe } from '../core/sea.js';
import { proj, popup } from '../core/fx.js';
import { T } from '../core/i18n.js';
import { P } from '../data/palette.js';
import { FLY_X } from '../data/tuning.js';
import { SPAWN_X, SPAWN_DENS, SPAWN_Z, SHORE_X, shoreAt, SAND_W, AA_CD, MANPAD_P, ENEMY_HP, spawnY, rumboAve, SHIP_H,
         CLIFF_H0, CLIFF_H1, CLIFF_HW0, CLIFF_HW1, CLIFF_COAST_BAND, VEIL_STOP } from '../data/tuning.js';
// EL RELIEVE (T3): donde queda plantado cada cosa que se siembra. La misma funcion que dibuja
// la loma y que decide el choque contra el suelo.
import { tierraH, hayRelieve } from '../core/tierra.js';
import { geoActiva, sueloEn, alturaSuelo, geo, islaEn, esTierraEn, orillaS, ladoEn } from '../core/geografia.js';
import { dado } from '../core/azar.js';
import { caballosCerca } from './fauna.js';   // (6/12: los caballos cimarrones de un caserio)
const rnd = dado('spawn');   // el azar FIJO del libro de vuelo (core/azar.js)
// EL TERRENO DE LA SIEMBRA. Sin geografia, el de la mision. Con geografia, siempre MAR: sobre tierra
// no se siembra nada (decision del autor, 29/9: "por ahora unidades no pongamos nada, concentremonos
// en terreno"), asi que lo unico que nace es lo del mar, y nace donde hay mar.
const terrSiembra = () => (geoActiva() ? 'sea' : cfg.terrain);

/** Vida inicial de un enemigo. `hpMax` queda fijo para que la barra pueda dibujar la fraccion
 *  (hp/hpMax); sin el, un enemigo tocado no se distingue de uno que nace con menos vida. */
const hpOf = type => ({ hp: ENEMY_HP[type], hpMax: ENEMY_HP[type] });

// ---------- MOVIMIENTO PROPIO (cfg.enemyMove) ----------
// La PERSONALIDAD del movimiento se sortea ACA, al nacer — cada bicho trae su amplitud y su
// ritmo — y el que la APLICA por frame es collision.js (donde ya viven la deriva de la bandada,
// la barcaza navegando y la bomba cayendo). La llave del menu apaga la aplicacion, no el sorteo:
// asi se puede prender y apagar en vivo sobre los mismos enemigos.
//
// Dos familias:
//   sway  = oscila alrededor de un ancla (xa): x = xa + sin(t·mvW + ph)·mvA
//   drive = velocidad constante con rebote en los bordes del carril (vehiculos, fragata)

/** Oscilante. `frac` = que fraccion de la poblacion se mueve (el resto queda quieto: la MEZCLA de
 *  moviles y estaticos es lo que confunde — si se mueven todos, el ojo predice el patron). */
const sway = (x, amp, w, frac) =>
  rnd() < frac ? { xa: x, mvA: amp[0] + rnd() * (amp[1] - amp[0]), mvW: w[0] + rnd() * (w[1] - w[0]) } : { xa: x };

/** Rodante: arranca hacia cualquier lado. */
const drive = (v0, v1) => ({ vx: (rnd() < 0.5 ? -1 : 1) * (v0 + rnd() * (v1 - v0)) });

/** La personalidad por tipo. Los numeros estan elegidos contra el avion, que se mueve a ~40 u/s
 *  de lado: nada de esto es imposible de esquivar — es dificultad de LECTURA (ya no alcanza con
 *  mirar donde nacio el bicho), no de reflejos. */
function mov(type, x) {
  switch (type) {
    // globo de barrera: colgado del cable, el viento lo pasea despacio. TODOS se mueven (el
    // viento no elige), pero poco: el globo sigue siendo el enemigo "lento" del juego.
    case 'balloon': return sway(x, [1.8, 3.2], [0.35, 0.6], 1);
    // helicoptero: patrulla de lado a lado. SOLO ALGUNOS (55%) — la mezcla de moviles y
    // estaticos es pedida: que no se pueda asumir nada al verlo aparecer.
    case 'helo': return sway(x, [4, 8], [0.4, 0.75], 0.55);
    // caza de frente: teje SIEMPRE, y ademas busca tu carril (home, en u/s — collision.js
    // lo aplica sobre el ancla). Es el unico que te persigue: cierra rapido y encima corrige.
    // ALGUNOS (AIM9.FRENTE_P) vienen ARMADOS: en su pasada te tiran un SIDEWINDER, y algunos de
    // esos (FRENTE_P2) un segundo — nunca mas de dos, que es lo que cargaba un Sea Harrier. Hasta
    // el 30/9 tiraban una rafaga de trazadoras. (aim9 = los que le quedan; el gatillo vive en
    // collision.js, y la cuenta del vuelo en core/aim9.js.)
    case 'jet': return { ...sway(x, [2.5, 4.5], [0.8, 1.3], 1), home: 2.2,
      ...(rnd() < AIM9.FRENTE_P ? { aim9: rnd() < AIM9.FRENTE_P2 ? 2 : 1, acd: 0 } : {}) };
    // vehiculos: ruedan por su carril y rebotan en los bordes
    case 'radar': return drive(1.6, 3.2);
    case 'aatruck': return drive(1.4, 2.8);
    // el mastil es una FRAGATA: navega despacio. Es el que mas cambia el mapa de mar, donde
    // esquivar mastiles es la habilidad central — ahora el hueco elegido se corre.
    case 'mast': return drive(0.7, 1.5);
  }
}

/** Grupo de soldados corriendo. En COSTA son britanicos desembarcando: TODOS corren de derecha
 *  (la playa) a izquierda (tierra adentro), y un poco mas rapido. */
function squad(x, z, n, coast) {
  for (let i = 0; i < n; i++) soldiers.push({
    x: x + (rnd() * 10 - 5), z: z + rnd() * 22, ph: rnd() * 6,
    // el suelo donde CORREN (T3). Se fija al nacer: corren en x unos metros durante su vida y la
    // loma cambia centimetros en esa distancia — recalcularlo por cuadro seria pagar por nada.
    gy: alturaSuelo(x, run.dist + z),
    // SIEMPRE hacia la IZQUIERDA: huyen del avion, que viene de frente. Con direccion al azar
    // algunos corrian hacia la camara y se leia como si cargaran contra el avion.
    dir: -1, v: coast ? 9 : 6,
    // EL EQUIPO, que es la unica diferencia de dibujo entre los dos (PLAN_HORNEADO B7): el que
    // desembarca lleva el bergen —la mochila enorme del yomp— y el de guarnicion no. A 12 px lo
    // que cambia es la silueta de la espalda, y es exactamente lo que separa a una fuerza que
    // acaba de bajar de una lancha de una que ya estaba ahi.
    bergen: !!coast,
  });
}

// carriles: las estructuras de tierra solo caen del lado de TIERRA de la costa; las barcazas,
// del lado del AGUA (pegadas a la playa, que es por donde entran). La orilla SERPENTEA, asi que
// se consulta shoreAt() a la profundidad de spawn (SPAWN_Z) — la misma fuente que render y vuelo.
const spawnShore = () => shoreAt(run.dist + SPAWN_Z);
const landLane = () => { const sh = spawnShore(); return -SPAWN_X + rnd() * Math.max(8, SPAWN_X + sh - SAND_W - 3); };
// SONDA de calibracion (QUITAR con el resto): cuantas veces se sorteo en la rama de agua y cuantas
// salio ola. Es lo unico que permite elegir OLA_RATE con un numero en vez de a ojo.
let sondaSpawns = 0, sondaOlas = 0;
// EL CENSO de los TRAMOS (QUITAR con el resto): cuantas cosas nacieron y de que tipo desde la
// ultima puesta a cero. Es la unica forma de medir la densidad de un tramo desde afuera.
let censo = { n: 0, tipos: {} };

/** ¿Se puede sembrar una ola AHORA? Tres candados, y los tres son de justicia:
 *   · nunca dos juntas (OLA_GAP_MIN) — el mar no es un peine
 *   · maximo dos vivas (§6.4) — con tres, esquivar deja de ser una decision y pasa a ser suerte
 *   · JAMAS dentro del banco de niebla (§6.3): ahi ya se juega a otra cosa y una ola invisible es
 *     una muerte injusta. Es la regla "no matar sin telegrafo", aplicada.
 */
function olaOk(zNace = SPAWN_Z) {
  if (inBank()) return false;
  // (6/12) y nunca sobre tierra, mirando DONDE NACE: la de lejos nace mas alla de SPAWN_Z, y spawn() solo pregunta ahi
  if (esTierraEn(0, run.dist + zNace)) return false;
  let n = 0;
  for (const o of obstacles) {
    if (o.type !== 'ola') continue;
    // (MAS OLAS, 2/10: hasta OLA_MAS.VIVAS y mas pegadas — ver OLA_MAS en data/tuning.js)
    if (++n >= OLA_MAS.VIVAS) return false;
    if (Math.abs(o.z - zNace) < OLA_GAP_MIN * OLA_MAS.GAP_K) return false;
    // CON UNA REBELDE VIVA NO ENTRA NADA MAS (§6.4). Es EL evento del temporal: compartir
    // pantalla con otra ola lo convertiria en una pared doble, que ya no se lee — se sufre.
    if (o.kind === 'rebelde') return false;
  }
  return true;
}

/** ¿Toca REBELDE (F7)? Solo en tormenta, solo pasados los primeros metros, y solo si no hay otra
 *  ola viva — la rebelde no comparte el mar con nadie. */
function rebeldeOk() {
  // EL MAR VARIADO (OLA_VARIADO) la deja salir tambien sin tormenta, menos seguido
  const tormenta = climaDe(cfg) === 'storm';
  if (!tormenta && !variado()) return false;
  if (run.dist < OLA_REB_D0) return false;
  for (const o of obstacles) if (o.type === 'ola') return false;
  return rnd() < (tormenta ? OLA_REB_P : OLA_VARIADO.rebelde);
}
/** La mision pidio MAR VARIADO (`mar: 'variado'` en su cfg — ver OLA_VARIADO). */
const variado = () => cfg.mar === 'variado';

/** LA ROMPIENTE DE LA COSTA (T4.2): la ola parcial puesta donde el mar de verdad rompe — unos
 *  metros mar adentro de la orilla, que SERPENTEA, asi que se consulta a la profundidad de
 *  siembra (la misma fuente que usan el render y el vuelo).
 *
 *  Vive aparte para que la sonda del fixture y el sembrado llamen a LA MISMA funcion: si la sonda
 *  copiara la cuenta, probaria su propia copia y el juego podria sembrar en cualquier lado. */
export function rompienteCostera() {
  const o = spawnOla('rompiente');
  o.x = spawnShore() + OLA_COSTA_OFF;
  return o;
}

/** Siembra una ola. `kind` decide altura; la MAREJADA es de ancho completo y la mitad de las
 *  veces trae BRECHA — un hueco por el que se puede pasar sin saltar, para que la respuesta no
 *  sea siempre la misma tecla. */
export function spawnOla(kind, hFijo) {
  // ALTURA SORTEADA CON SESGO (ver OLA_H_VAR): t al cuadrado tira el reparto hacia abajo, asi que
  // lo normal es una ola modesta y de vez en cuando viene una que hay que tomarse en serio.
  // (EN EL MAR VARIADO, bandas mas anchas y sorteo PLANO: hay olas de todas las alturas)
  const t = rnd();
  const tabla = variado() ? OLA_VARIADO.var : OLA_H_VAR;
  const v = tabla[kind] || tabla.marejada;
  const f = v.lo + (variado() ? t : t * t) * (v.hi - v.lo);
  const h = hFijo || OLA_H[kind] * f;
  const o = {
    type: 'ola', kind, h, x: 0, z: SPAWN_Z, done: false, ph: rnd() * 6,
    nace: run.t,   // para que su cresta aparezca de a poco (OLA_CRESTA.FADE_T, render/world.js)
    // el espesor acompaña a la altura por la RAIZ del factor: crece, pero menos que la altura —
    // una ola el doble de alta no es el doble de larga
    wz: OLA_WZ * (1 + (h / OLA_H[kind] - 1) * OLA_WZ_VAR),
  };
  if (kind === 'marejada' && rnd() < 0.5) {
    o.gapX = (rnd() * SPAWN_X * 2 - SPAWN_X);
    o.gapW = 9;
  }
  // LA ROMPIENTE (F4) es PARCIAL y SIN brecha: el hueco es todo el resto del carril. Por eso no
  // se salta, se esquiva — y por eso se centra en una franja sorteada en vez de en el eje: si
  // saliera siempre en el medio, la respuesta seria "irse a un costado" siempre para el mismo
  // lado y dejaria de ser una lectura.
  if (kind === 'rompiente') {
    o.hw = OLA_ROMP_HW;
    o.x = (rnd() * 2 - 1) * SPAWN_X * 0.55;
    o.gapX = 0; o.gapW = 0;
  }
  // LA REBELDE AVISA POR RADIO (F7.2), y solo si hay con quien volar: el aviso lo da un Fiel que
  // la vio antes que vos. Volando solo no hay ojos, y ese silencio es la regla humana del item —
  // no un castigo mecanico. Con aviso o sin el la ola SIEMPRE se ve desde SPAWN_Z: el aviso es
  // ventaja, nunca el requisito de que sea justa.
  // …Y SOLO SI EL ESCUADRON ESTA HABLANDO (PLAN_MISION_CINCO_FASES §11.2). En las fases mudas el
  // aviso no sale, y la razon es la misma regla humana de la linea de arriba llevada un paso mas:
  // no es que no haya ojos, es que nadie transmite. Un compañero gritando "¡OLA!" en el tramo
  // donde el silencio de radio ES la escena la rompe entera — y es de las pocas voces que igual
  // sonarian, porque la ola no es siembra: sale del clima.
  // (27/11, el autor: "pared de agua quitar"): el cartel "PARED DE AGUA ADELANTE" ya no sale
  obstacles.push(o);
  return o;
}

/** UN ANTIAEREO EN LA LADERA (zigzag Z5), o null si no hay callejon o si el sorteo dice que no.
 *
 *  EN SAN CARLOS LOS ANTIAEREOS ESTABAN EN LAS LOMAS. Sembrados en el agua —que es donde el
 *  sembrador los pone siempre— el callejon queda de decorado: el fuego sigue viniendo de donde
 *  venia en mar abierto y los cerros no participan. Puestos arriba, el jugador entra a un pasillo
 *  que le tira desde los dos costados y desde ARRIBA, que es lo que el nombre de la mision promete.
 *
 *  `enLadera: true` los exime de dos reglas que valen para todo lo demas: el tope contra el hueco
 *  del carril (systems/collision.js) y el censo de "obstaculos enterrados" (`__zzobs`). No estan
 *  enterrados: estan PARADOS ARRIBA, que es justo lo contrario, y el chequeo no sabe distinguirlo
 *  porque mira la x y la altura del cerro, no la del objeto.
 *
 *  Devuelve null la mayoria de las veces (`ZZ_LADERA_P`): un callejon donde CADA antiaereo esta en
 *  la ladera deja el agua vacia, y la mezcla de los dos es lo que hace que haya que mirar arriba
 *  y abajo. */
function enLadera(tipo) {
  const pu = rnd() < ZZ_LADERA_P ? puestoLadera(run.dist + SPAWN_Z, rnd() < 0.5 ? -1 : 1) : null;
  if (!pu) return null;
  const base = tipo === 'aa' ? nidoAA()
    : { type: 'aatruck', h: 4.6, y: 1.9, ...hpOf('aatruck'), cd: 1.3 + rnd() * AA_CD };
  return { ...base, x: pu.x, gy: pu.gy, z: SPAWN_Z, enLadera: true, done: false, ph: rnd() * 6 };
}

/** EL ANTIAEREO FIJO: el lanzador Rapier, o (MANPAD_P de las veces) un equipo de misil al hombro
 *  en un pozo — la infanteria antiaerea que tambien estaba en las lomas (pedido del autor 28/9).
 *  Devuelve solo lo propio del tipo; el que llama le pone donde y cuando. */
function nidoAA() {
  return rnd() < MANPAD_P
    ? { type: 'manpad', h: 2.2, y: 0.9, ...hpOf('manpad'), cd: 0.6 + rnd() * 1.5 }
    : { type: 'aa', h: 4.4, y: 1.8, ...hpOf('aa'), cd: 1.1 + rnd() * AA_CD };
}

const waterLane = () => { const sh = spawnShore(); return sh + 3 + rnd() * Math.max(4, SPAWN_X - sh - 3); };

/** ACANTILADO: una masa de roca que sale del terreno. Cada uno sale distinto — altura sorteada
 *  con sesgo a lo bajo, ancho inverso a la altura (mas alto = mas angosto) y un jitter encima,
 *  para que la linea de costa rocosa nunca se lea como una fila de bloques iguales.
 *  `seed` fija la forma quebrada de la cresta en el render (ver drawObstacle). */
function cliff(x) {
  const t = rnd();
  const h = CLIFF_H0 + t * t * (CLIFF_H1 - CLIFF_H0);
  const hw = (CLIFF_HW1 - t * t * (CLIFF_HW1 - CLIFF_HW0)) * (0.8 + rnd() * 0.5);
  obstacles.push({ type: 'cliff', x, h, hw, z: SPAWN_Z, done: false, ph: rnd() * 6, seed: (rnd() * 9999) | 0 });
}

/** EL BIDON en el carril `lane`, o null si ahi no puede ir. Fuera de los modos sueltos va donde siempre (en el
 *  aire, `spawnY`). Con `cfg.bidonSolo === 'tierra'` solo sobre TIERRA y APOYADO en el suelo: busca la x
 *  del carril mas cercana a `lane` que sea tierra a la profundidad de siembra. */
function bidonEn(lane) {
  if (cfg.bidonSolo !== 'tierra') return { type: 'fuel', x: lane, y: spawnY('fuel'), z: SPAWN_Z, done: false };
  const wz = run.dist + SPAWN_Z;
  for (const d of [0, 8, -8, 16, -16, 24, -24, 32, -32]) {
    const x = Math.max(-SPAWN_X, Math.min(SPAWN_X, lane + d));
    if (esTierraEn(x, wz)) return { type: 'fuel', x, y: alturaSuelo(x, wz) + 1.8, z: SPAWN_Z, done: false, enTierra: true };
  }
  return null;
}

/** Un obstaculo nuevo en el horizonte. El sorteo mezcla amenazas y bidones; sin combustible
 *  activo, los bidones se fuerzan menos (serian pickups inutiles) y su slot cae en globo. */
function spawn() {
  // LA GEOGRAFIA (G1): sobre tierra NO NACE NADA — ni olas (no hay agua), ni fragatas, ni por
  // ahora unidades de tierra (decision del autor). Se pregunta por el suelo DONDE NACE, no donde
  // esta el avion: lo que nace a SPAWN_Z es lo que va a estar ahi cuando llegues. Volver sin
  // sembrar deja el sorteo vacio, y `favor`/`solo` ya saben que hacer con un sorteo vacio.
  // (…SALVO EN LOS MODOS SUELTOS desde el 3/12 — `cfg.siembraSuelta`, el autor: "por la patria deberia tener mas parte de
  // tierra": la tierra y la costa se pueblan con lo que ya existia — antiaereos, camiones, radares, depositos, carpas)
  if (geoActiva() && sueloEn(run.dist + SPAWN_Z) !== 'sea') { if (cfg.siembraSuelta || cfg.siembraNatural) siembraTierra(); else geo.sinSiembra++; return; }
  // ...Y SOBRE UNA ISLA TAMPOCO (G4), ni pegado a ella: la isla es mar de base (el raster la rodea
  // de agua), asi que la pregunta de arriba la deja pasar. El margen es lo que mide una fragata:
  // nacida en el agua al pie, la proa le quedaria clavada en la playa. El canal de una isla parcial
  // queda vacio por ahora — terreno primero (decision 3 del autor).
  if (geoActiva() && islaEn(run.dist + SPAWN_Z, 40)) { geo.sinSiembra++; return; }
  // EL CARRIL RESERVADO DEL LIDER (PLAN_HARRIERS_PERSECUCION §4, N0). En PERSECUCION el sembrador
  // CONOCE la linea del lider y no siembra encima: es la mitad de la garantia de que el lider nunca
  // choca (la otra mitad es que esquiva, en systems/persec.js). Sin persecucion corriendo,
  // `carrilLibre` devuelve el carril tal cual y esto no cuesta nada.
  //
  // Se corrige ACA y no en cada `push` porque `lane` es el carril compartido de casi todo lo que
  // se siembra: un solo lugar donde pasa, un solo lugar donde puede fallar. Los pocos tipos que
  // eligen su propio carril (landLane/waterLane, en COSTA) son de TIERRA — el lider vuela sobre
  // el agua y no los cruza.
  // EL CALLEJON RECORTA EL CARRIL (zigzag Z3): con paredes puestas, nada nace adentro de la roca.
  // `anchoLibre` devuelve null sin paredes, y entonces esto es el sorteo de siempre — el sembrador
  // no sabe que existe el zigzag.
  // EL CALLEJON RECORTA EL CARRIL (zigzag Z3): nada nace donde la tierra se mete. Se pregunta por
  // el TRAMO ENTERO que el obstaculo va a recorrer, no por el hueco de este metro — si no, nace en
  // un hueco que se cierra antes de que llegue y termina enterrado en la roca. Sin paredes
  // devuelve `null` y esto es el sorteo de siempre.
  //
  // EL INTERVALO PUEDE NO CONTENER AL CERO: con una punta grande la unica franja libre esta toda
  // de un lado del pasillo. Y puede estar VACIO — ahi no se siembra y listo. Forzar un carril
  // seria plantar un obstaculo adentro de la roca: invisible, y letal.
  let lo = -SPAWN_X, hi = SPAWN_X;
  const seg = carrilSeguro(run.dist, SPAWN_Z, ZZ_PARED_TALUD);
  if (seg) { lo = Math.max(lo, seg.lo); hi = Math.min(hi, seg.hi); }
  // ⚠ EL ANTIAEREO DE LA LADERA SE INTENTA ANTES DEL RECORTE, y esto no es un atajo: no ocupa el
  // canal —esta ARRIBA del cerro— asi que el hueco libre del agua no lo condiciona. Puesto
  // despues, se lo comia el `return` de abajo: medido, en el callejon el canal esta cerrado tan
  // seguido que NO NACIA UN SOLO antiaereo, ni arriba ni en el agua, y el pasillo quedaba mudo.
  // ⚠ NADA NACE ENCIMA DE UNA BARRERA (zigzag Z8). Un obstaculo plantado adentro del muro o del
  // puente queda invisible y mata igual — la peor combinacion que hay, la misma que persigue el
  // censo de enterrados. Y ademas es donde el jugador esta mirando ARRIBA para pasarla: llenarle
  // el agua de cosas justo ahi es pedirle dos lecturas a la vez.
  if (barreraCerca(run.dist + SPAWN_Z - 40, 100)) return;
  if (seg) {
    const la = enLadera(rnd() < 0.5 ? 'aa' : 'aatruck');
    if (la) { obstacles.push(la); return; }
  }
  if (hi - lo < 6) return;                       // el callejon no deja lugar: este ciclo no siembra
  const lane = carrilLibre(lo + rnd() * (hi - lo));   // acompaña a FLY_X (zona de vuelo)
  // LOS BIDONES, y si el tramo los corta (`bidones: false`, SPEC_TRAMOS §2). Es UNA pregunta y
  // no dos: el combustible tiene que estar prendido en el mapa Y el tramo no tiene que haberlo
  // cortado. Lo pide M10, donde el ultimo tercio se vuela sabiendo que no aparece ninguno.
  // EN LOS MODOS SUELTOS (`cfg.bidonSolo`, 18/10, el autor: "el combustible flotante debe aparecer unicamente
  // si el avion no tiene recarga con Chancha, y unicamente en tierra"): con Chancha no hay ninguno, y sin
  // ella solo sobre tierra, apoyado en el suelo (`bidonEn`). Fuera de esos modos, como siempre.
  const bidones = cfg.fuelOn && val('bidones', true) !== false && cfg.bidonSolo !== 'nunca';
  if (bidones && run.fuelDist > 700) {
    const b = bidonEn(lane);
    // sin tierra a la vista no nace: el contador queda cargado y sale apenas aparezca
    if (b) { obstacles.push(b); run.fuelDist = 0; return; }
  }
  const r = rnd();
  const ph = rnd() * 6;
  const terr = terrSiembra();

  if (terr === 'coast') {
    // LA COSTA ROMPE (T4.2). La ROMPIENTE —la ola parcial, la que se esquiva de costado— tambien
    // nace aca, y donde el mar de verdad rompe: pegada a la orilla, unos metros mar adentro. Es
    // la ola que la costa pedia y la unica que tiene sentido con la playa al lado: una marejada
    // de ancho completo contra la orilla no dejaria por donde pasar.
    if (OLA_RATE[climaDe(cfg)] > 0 && olaOk() && rnd() < OLA_COSTA_P) {
      sondaSpawns++; sondaOlas++;
      rompienteCostera();
      return;
    }
    // COSTA: el desembarco. Mucho mas denso que los otros mapas (ver spawnSystem) y con las
    // estructuras britanicas en tierra: carpas (paren soldados), antiaereos (disparan misiles),
    // puestos (algunos con soldados adentro tirando) y barcazas entrando por el agua.
    // farallon rocoso del lado de TIERRA (bien a la izquierda): el borde natural del desembarco
    if (r < 0.10) cliff(-SPAWN_X + rnd() * CLIFF_COAST_BAND);
    else if (r < 0.20) {
      const x = landLane();
      obstacles.push({ type: 'tent', x, h: 3.4, y: 1.4, z: SPAWN_Z, ...hpOf('tent'), done: false, ph });
      squad(x - 3, SPAWN_Z + 2, 2 + (rnd() * 2 | 0), true);          // la carpa pare su patrulla
    }
    else if (r < 0.30) obstacles.push(enLadera('aa') || { ...nidoAA(), x: landLane(), z: SPAWN_Z, done: false, ph });
    else if (r < 0.40) {
      const h = (7.5 + rnd() * 4) * aMedida(.74);
      // armed: tiene soldados adentro tirando al avion (rafaga corta, hay que esquivar)
      obstacles.push({ type: 'bldg', x: landLane(), h, y: h / 2, z: SPAWN_Z, ...hpOf('bldg'), armed: rnd() < 0.6, shots: 2, cd: 0, done: false, ph });
    }
    else if (r < 0.50) {
      // barcaza NAVEGANDO: entra desde la derecha (mar adentro) hacia la playa; los soldados
      // salen recien cuando TOCA la costa (ver collision.js, que la encalla y pare el squad)
      obstacles.push({ type: 'lcu', x: waterLane() + 6, h: 4, y: 1.5, z: SPAWN_Z, ...hpOf('lcu'), sailing: true, done: false, ph });
    }
    // los arboles de la costa se reemplazaron por VEHICULOS: radar movil y camion antiaereo
    else if (r < 0.57) obstacles.push({ type: 'radar', x: landLane(), h: 5, y: 2, z: SPAWN_Z, ...hpOf('radar'), ...mov('radar'), done: false, ph });
    else if (r < 0.64) obstacles.push(enLadera('aatruck') || { type: 'aatruck', x: landLane(), h: 4.6, y: 1.9, z: SPAWN_Z, ...hpOf('aatruck'), ...mov('aatruck'), cd: 1.3 + rnd() * AA_CD, done: false, ph });
    // trinchera ARGENTINA (decorado, bien a la izquierda): tira contra los britanicos
    else if (r < 0.70) obstacles.push({ type: 'trench', x: -SPAWN_X + rnd() * 8, z: SPAWN_Z, decor: true, cd: 0.8 + rnd(), done: false, ph });
    else if (r < 0.76) obstacles.push({ type: 'birds', x: lane, y: spawnY('birds'), z: SPAWN_Z, ...rumboAve(), white: rnd() < 0.5, done: false, ph });
    else if (r < 0.85) obstacles.push({ type: 'balloon', x: lane, y: spawnY('balloon'), z: SPAWN_Z, ...hpOf('balloon'), ...mov('balloon', lane), done: false, ph });
    else if (r < 0.93) obstacles.push({ type: 'helo', x: lane, y: spawnY('helo'), z: SPAWN_Z, ...hpOf('helo'), ...mov('helo', lane), done: false, ph });
    else if (r < 0.97) obstacles.push({ type: 'jet', x: lane, y: spawnY('jet'), z: SPAWN_Z, ...hpOf('jet'), ...mov('jet', lane), done: false, ph });
    else if (bidones && bidonEn(lane)) obstacles.push(bidonEn(lane));
    else obstacles.push({ type: 'balloon', x: lane, y: spawnY('balloon'), z: SPAWN_Z, ...hpOf('balloon'), ...mov('balloon', lane), done: false, ph });
    return;
  }

  if (terr === 'land') {
    // TIERRA: infraestructura britanica ocupando la isla. La mezcla vive aca (y la de COSTA en su
    // propio bloque) para que sea facil configurar QUE aparece en cada terreno.
    // el relieve de la isla: roca aleatoria, indestructible, de altura y ancho variables
    if (r < 0.14) cliff(lane);
    else if (r < 0.28) obstacles.push({ type: 'tree', x: lane, h: 7 + rnd() * 15, z: SPAWN_Z, done: false, ph });
    else if (r < 0.35) estacion(lane, ph);   // (6/12: la antena con su casilla, nunca en fila)
    else if (r < 0.42) { if (!repite('poles')) obstacles.push({ type: 'poles', x: lane, h: 9 + rnd() * 3, z: SPAWN_Z, done: false, ph }); }
    else if (r < 0.48) campamento(lane, ph);   // (6/12: la bandera flamea en un campamento)
    else if (r < 0.55) { const h = (4.5 + rnd() * 2) * aMedida(.8); obstacles.push({ type: 'depot', x: lane, h, y: h / 2, z: SPAWN_Z, ...hpOf('depot'), done: false, ph }); }
    else if (r < 0.61) {                                            // campamento / antiaereo
      if (rnd() < 0.5) {
        obstacles.push({ type: 'tent', x: lane, h: 3.4, y: 1.4, z: SPAWN_Z, ...hpOf('tent'), done: false, ph });
        squad(lane - 3, SPAWN_Z + 2, 2, false);
      } else obstacles.push(enLadera('aa') || { ...nidoAA(), x: lane, z: SPAWN_Z, done: false, ph });
    }
    else if (r < 0.66) obstacles.push({ type: 'birds', x: lane, y: spawnY('birds'), z: SPAWN_Z, ...rumboAve(), white: rnd() < 0.5, done: false, ph });
    else if (r < 0.75) obstacles.push({ type: 'balloon', x: lane, y: spawnY('balloon'), z: SPAWN_Z, ...hpOf('balloon'), ...mov('balloon', lane), done: false, ph });
    else if (r < 0.84) obstacles.push({ type: 'helo', x: lane, y: spawnY('helo'), z: SPAWN_Z, ...hpOf('helo'), ...mov('helo', lane), done: false, ph });
    else if (r < 0.92) obstacles.push({ type: 'jet', x: lane, y: spawnY('jet'), z: SPAWN_Z, ...hpOf('jet'), ...mov('jet', lane), done: false, ph });
    else if (bidones && bidonEn(lane)) obstacles.push(bidonEn(lane));
    else obstacles.push({ type: 'balloon', x: lane, y: spawnY('balloon'), z: SPAWN_Z, ...hpOf('balloon'), ...mov('balloon', lane), done: false, ph });
    return;
  }

  // LAS OLAS (SPEC_AGUA_OLAS F1). Van ANTES del sorteo de siempre y con `return`: una ola no
  // comparte cuadro con una fragata — el mar tiene que quedar despejado para leerla venir.
  //
  // Por que aca y no en el sorteo `r`: la frecuencia de la ola es del CLIMA, no de la mezcla del
  // mapa. En m1 (sin viento) OLA_RATE.calm es 0 y no sale jamas; en tormenta sale seguido. Meterla
  // en el reparto de porcentajes le habria robado densidad a los enemigos segun el clima, que es
  // una consecuencia que nadie pidio.
  sondaSpawns++;
  // MAS OLAS Y ALGUNAS DE MAS LEJOS (2/10: "muchas mas olas por mision, y que se vean desde mas
  // lejos algunas"). La tasa del clima por OLA_MAS.RATE_K (la calma sigue sin olas: m1), y una
  // parte nace a OLA_MAS.LEJOS_Z en vez de a SPAWN_Z: su cresta de espuma se ve desde ahi
  // (render/world.js `crestas`), mucho antes que el mar que levanta.
  const clima = climaDe(cfg);
  const lejos = rnd() < OLA_MAS.LEJOS_P;
  const zNace = lejos ? OLA_MAS.LEJOS_Z[0] + rnd() * (OLA_MAS.LEJOS_Z[1] - OLA_MAS.LEJOS_Z[0]) : SPAWN_Z;
  // (`olas`: la fase multiplica la tasa — EL INVINCIBLE, 23/11)
  const tasa = (clima === 'calm' ? OLA_MAS.CALMA : OLA_RATE[clima] * OLA_MAS.RATE_K) * (variado() ? OLA_VARIADO.rate : 1) * val('olas', 1);
  if (olaOk(zNace) && rnd() < tasa) {
    sondaOlas++;
    // QUE CLASE DE OLA. La marejada es la normal —el gesto vertical, la tesis del item— y cada
    // tanto sale una ROMPIENTE, que es la otra pregunta: parcial, no se salta, se esquiva. Y en
    // TORMENTA, de vez en cuando, la REBELDE: ancho completo y ocho metros, sin respuesta barata.
    // En CALMA solo marejada.
    const o = spawnOla(clima === 'calm' ? 'marejada' : rebeldeOk() ? 'rebelde' : rnd() < OLA_ROMP_P ? 'rompiente' : 'marejada');
    o.z = zNace;
    return;
  }

  // MAR ABIERTO: fragatas y trafico aereo.
  //
  // La MEZCLA cambio al sacarle el palo a la fragata. Antes el mastil (34%) era una aguja de
  // hasta 28 m: te obligaba a esquivar de costado y era LA habilidad del mapa de mar. Ahora el
  // buque termina en SHIP_H y se pasa por arriba, asi que ese 34% pasaria a ser casi gratis y el
  // mar quedaria vacio. Se le saca 6 puntos a la fragata y se los reparte a las AERONAVES
  // (helo 10→13, jet 8→11): la amenaza del mar se muda del palo al cielo, que es donde ahora
  // estan las capas (ver SPAWN_Y en data/tuning.js).
  // LOS MODOS SUELTOS (3/12, el autor: "los buques chicos son horribles… pongamos muchos menos" y "la forma de aparecer
  // enemigos no tiene una estructura esquivable o destructible"): la fragata chica baja a SUELTOS.FRAGATA y una parte del
  // sorteo sale como FORMACION — un grupo armado con su hueco o su blanco (ver `formacion`)
  if (despejado()) return;   // (la fragata cruzada pide aire)
  if (cfg.siembraSuelta) {
    if (pausaForma > 0) { pausaForma--; return; }   // (entre grupos queda aire)
    // EL RALEO DEL CICLO: desde que el ciclo es todo mar (MAPA.suelosCiclo) ya no hay tramos de tierra donde no nacia
    // nada (`geo.sinSiembra`), y el mar entero sembraba — se saltea una parte de los turnos para volver a la densidad
    // de antes (`cfg.raleo`, lo pone aplicarPresion)
    if (cfg.raleo && rnd() < cfg.raleo) return;
    // (3/12, el autor, jugando CICLO: "la cantidad de enemigos una vez escape es ABSURDA, estan en FILA… injugable"):
    // en CICLO no hay formaciones — `cfg.formaciones` lo pone aplicarPresion, solo fuera del ciclo
    const FORMA = cfg.formaciones ? SUELTOS.FORMA : 0;
    if (r < FORMA) { formacion(); return; }
    if (r < FORMA + SUELTOS.FRAGATA) { const fg = sorteaFragata(rnd); if (fg) { obstacles.push(fg); return; } obstacles.push({ type: 'mast', x: lane, h: SHIP_H, z: SPAWN_Z, ...mov('mast'), done: false, ph }); return; }
    // el resto, repartido como el sorteo de siempre sin la fragata (aves, globos, helicopteros, cazas, bidon)
    const q = 0.28 + (r - FORMA - SUELTOS.FRAGATA) / (1 - FORMA - SUELTOS.FRAGATA) * 0.72;
    return marSinFragata(q, lane, ph, bidones);
  }
  const fg = r < 0.28 ? sorteaFragata(rnd) : null; if (fg) { obstacles.push(fg); return; }
  if (r < 0.28) obstacles.push({ type: 'mast', x: lane, h: SHIP_H, z: SPAWN_Z, ...mov('mast'), done: false, ph });
  else if (r < 0.42) obstacles.push({ type: 'birds', x: lane, y: spawnY('birds'), z: SPAWN_Z, ...rumboAve(), white: rnd() < 0.5, done: false, ph });
  else if (r < 0.54) obstacles.push({ type: 'balloon', x: lane, y: spawnY('balloon'), z: SPAWN_Z, ...hpOf('balloon'), ...mov('balloon', lane), done: false, ph });
  else if (r < 0.67) obstacles.push({ type: 'helo', x: lane, y: spawnY('helo'), z: SPAWN_Z, ...hpOf('helo'), ...mov('helo', lane), done: false, ph });
  else if (r < 0.78) obstacles.push({ type: 'jet', x: lane, y: spawnY('jet'), z: SPAWN_Z, ...hpOf('jet'), ...mov('jet', lane), done: false, ph });
  else if (bidones && bidonEn(lane)) obstacles.push(bidonEn(lane));
  else obstacles.push({ type: 'balloon', x: lane, y: spawnY('balloon'), z: SPAWN_Z, ...hpOf('balloon'), ...mov('balloon', lane), done: false, ph });
}

// ---------- LOS MODOS SUELTOS: FORMACIONES Y TIERRA (3/12, docs/proyecto/PLAN_PATRIA_CICLO.md) ----------
/** FORMA: la parte del sorteo de mar que sale como grupo · FRAGATA: la fragata chica (era 0.28) ·
 *  PAUSA: cuantos turnos del sembrador quedan vacios despues de un grupo (el aire entre grupos). */
// (3/12, el autor: la fragata chica "en escala no tiene sentido con el avion, parecen stickers de fragatas grandes"): FRAGATA 0
const SUELTOS = { FORMA: 0.3, FRAGATA: 0, PAUSA: 2 };
let pausaForma = 0;
// EL GLOBO METEOROLOGICO (14/12, RADIOSONDA): su propio reloj, fuera de la mezcla (segundos hasta el proximo)
let radioT = RADIOSONDA.CADA[0];
/** El sorteo de mar de siempre, desde la segunda franja (`q` en [0.28, 1)): lo que no es fragata. */
function marSinFragata(q, lane, ph, bidones) {
  if (q < 0.42) obstacles.push({ type: 'birds', x: lane, y: spawnY('birds'), z: SPAWN_Z, ...rumboAve(), white: rnd() < 0.5, done: false, ph });
  else if (q < 0.54) obstacles.push({ type: 'balloon', x: lane, y: spawnY('balloon'), z: SPAWN_Z, ...hpOf('balloon'), ...mov('balloon', lane), done: false, ph });
  else if (q < 0.67) obstacles.push({ type: 'helo', x: lane, y: spawnY('helo'), z: SPAWN_Z, ...hpOf('helo'), ...mov('helo', lane), done: false, ph });
  else if (q < 0.78) obstacles.push({ type: 'jet', x: lane, y: spawnY('jet'), z: SPAWN_Z, ...hpOf('jet'), ...mov('jet', lane), done: false, ph });
  else if (bidones && bidonEn(lane)) obstacles.push(bidonEn(lane));
  else obstacles.push({ type: 'balloon', x: lane, y: spawnY('balloon'), z: SPAWN_Z, ...hpOf('balloon'), ...mov('balloon', lane), done: false, ph });
}
/** UNA FORMACION: un grupo que se lee de lejos, con por donde pasar y algo que vale romper. Quietos (sin `mov`): la
 *  forma ES la lectura — si cada uno se paseara, el hueco se cerraria solo.
 *    fila      cinco helicopteros a lo ancho, a la misma altura, con UN hueco
 *    tijera    dos cazas que entran cruzados desde los costados, a dos alturas
 *    pared     globos de barrera a lo ancho, con un hueco (los globos se rompen de un tiro: abrir otro hueco vale)
 *    escalera  helicopteros en diagonal, cada uno mas alto: se pasa por abajo de uno o por arriba del otro */
function formacion() {
  pausaForma = SUELTOS.PAUSA;
  const ph = rnd() * 6, k = rnd();
  const X = [-28, -14, 0, 14, 28];
  const hueco = (rnd() * X.length) | 0;
  if (k < 0.32) {
    const y = spawnY('helo');
    X.forEach((x, i) => { if (i !== hueco) obstacles.push({ type: 'helo', x, y, z: SPAWN_Z + i * 4, ...hpOf('helo'), done: false, ph: ph + i, forma: 'fila' }); });
  } else if (k < 0.55) {
    const lado = rnd() < 0.5 ? 1 : -1, y0 = spawnY('jet');
    obstacles.push({ type: 'jet', x: -24 * lado, y: y0, z: SPAWN_Z, ...hpOf('jet'), ...mov('jet', -24 * lado), done: false, ph, forma: 'tijera' });
    obstacles.push({ type: 'jet', x: 24 * lado, y: y0 + 8, z: SPAWN_Z + 30, ...hpOf('jet'), ...mov('jet', 24 * lado), done: false, ph: ph + 2, forma: 'tijera' });
  } else if (k < 0.8) {
    X.forEach((x, i) => { if (i !== hueco) obstacles.push({ type: 'balloon', x, y: spawnY('balloon'), z: SPAWN_Z, ...hpOf('balloon'), done: false, ph: ph + i, forma: 'pared' }); });
  } else {
    const dir = rnd() < 0.5 ? 1 : -1, y0 = spawnY('helo');
    [-24, -8, 8, 24].forEach((x, i) => obstacles.push({ type: 'helo', x: x * dir, y: y0 + i * 5, z: SPAWN_Z + i * 10, ...hpOf('helo'), done: false, ph: ph + i, forma: 'escalera' }));
  }
}
/** LA TIERRA POBLADA (modos sueltos): lo que ya existia para TIERRA y COSTA, plantado donde hay suelo en el carril que
 *  salio (con geografia la costa puede estar de cualquier lado, asi que se busca la tierra en vez de suponerla a la
 *  izquierda). Sobre el agua de una costa, lo del mar. El aire se mezcla igual que en tierra. */
// EL CAMPO DE VIENTOS DEL ATLANTICO (`cfg.siembraNatural`): lo que el hombre dejo en el campo, nada que tire.
//   GRUPO    probabilidad de que una siembra arranque un grupo (el resto: nada, salvo algun pajaro)
//   LINEA    de los grupos, cuantos son lineas de luz (el resto, caserios)
//   POSTES   cuantos postes o torres trae una linea; CASAS, cuantas cosas un caserio
//   SUELTO   (6/12) el puesto del ovejero o un corral de pirca, solos;  COSTA, en un tramo de costa: el muelle con su
//            galpon o un casco encallado (no mas de uno cada COSTA_CADA m);  FARO, uno por corrida como mucho
const CAMPO_NATURAL = { GRUPO: 0.035, LINEA: 0.5, POSTES: [3, 5], CASAS: [2, 3], SUELTO: 0.01, COSTA: 0.03, COSTA_CADA: 1200, FARO: 0.25 };
// EL TERRENO CON SENTIDO (6/12, el autor: "veo que estan en conjunto, 3 palos en secuencia, 3 torres de electricidad sin
// sentido… dale sentido a los elementos del terreno en general"): lo que el hombre planta en el campo tiene un por que.
//   · la torre es la ANTENA de una estacion: sale sola, con su casilla al lado, y no otra hasta SOLO.tower metros
//   · la bandera flamea en un campamento: sale con su carpa
//   · los postes de una LINEA van en fila a lo largo del pasillo, unidos por el tendido (`linea`, `prev`), y la linea
//     termina en el caserio al que le lleva la luz (`fin`, `ladoCasa`)
//   · lo que es unico no se repite seguido (SOLO: metros minimos entre dos iguales)
const SOLO = { tower: 700, flag: 450, poles: 180 };
let visto = { d: 0 };
function repite(t) {
  if (run.dist < visto.d) visto = { d: 0 };   // corrida nueva
  visto.d = run.dist;
  if (SOLO[t] == null) return false;
  if (visto[t] != null && run.dist - visto[t] < SOLO[t]) return true;
  visto[t] = run.dist; return false;
}
/** Con UPGRADE, el puesto y el deposito miden lo que se dibuja (core/hitbox.js A_ESCALA): el puesto, unos 7 de alto; antes chocaban hasta 9,5. */
const aMedida = f => (upgrade('elementos') ? f : 1);
/** LA ESTACION: la antena y su casilla al costado (del lado de adentro del pasillo, un poco mas atras). */
function estacion(x, ph) {
  if (repite('tower')) return;
  obstacles.push({ type: 'tower', x, h: 16 + rnd() * 9, z: SPAWN_Z, ...hpOf('tower'), done: false, ph });
  const lado = x > 0 ? -1 : 1, h = (4 + rnd() * 1.2) * aMedida(.8);
  obstacles.push({ type: 'depot', x: x + lado * (6 + rnd() * 2 + (upgrade('elementos') ? 2.5 : 0)), h, y: h / 2, z: SPAWN_Z + 3, ...hpOf('depot'), done: false, ph: ph + 1 });
}
/** LA BANDERA en su campamento: el mastil y la carpa al lado. */
function campamento(x, ph) {
  if (repite('flag')) return;
  obstacles.push({ type: 'flag', x, h: 11 + rnd() * 5, z: SPAWN_Z, ...hpOf('flag'), done: false, ph });
  const lado = x > 0 ? -1 : 1;
  obstacles.push({ type: 'tent', x: x + lado * 5, h: 3.4, y: 1.4, z: SPAWN_Z + 2, ...hpOf('tent'), done: false, ph: ph + 1 });
}
let lineaN = 0;
let campo = { quedan: 0, tipo: null, x: 0, alta: false, dist: 0, costa: -1e9, faro: false };
function campoNatural(x, ph) {
  if (run.dist < campo.dist) { campo.quedan = 0; campo.costa = -1e9; campo.faro = false; }   // corrida nueva
  campo.dist = run.dist;
  const C = CAMPO_NATURAL, entre = ([a, b]) => a + Math.floor(rnd() * (b - a + 1));
  if (campo.quedan <= 0) {
    // (6/12) LA COSTA: en un tramo de costa, de vez en cuando, el muelle de una estancia o un casco encallado en la bahia
    const ori = orillaEn(run.dist + SPAWN_Z);
    if (ori && run.dist - campo.costa > C.COSTA_CADA && rnd() < C.COSTA) {
      campo.costa = run.dist;
      if (!campo.faro && rnd() < C.FARO) { if (armarFaro(ori, ph)) campo.faro = true; }
      else if (rnd() < 0.6) armarCosta(ori, ph);
      else armarCasco(ori, ph);
      return;
    }
    if (rnd() >= C.GRUPO) {
      // (6/12) el PUESTO del ovejero o un CORRAL de pirca, solos y de a muy de vez en cuando, en el campo vacio
      if (rnd() < C.SUELTO) { armarSuelto(x, ph); return; }
      if (rnd() < 0.08 * val('aves', 1)) obstacles.push({ type: 'birds', x, y: spawnY('birds'), z: SPAWN_Z, ...rumboAve(), white: rnd() < 0.5, done: false, ph });
      return;
    }
    const linea = rnd() < C.LINEA;
    // (6/12: la ANTENA va sola, con su casilla — `estacion` —; una fila de torres no tenia sentido)
    if (!linea && rnd() < 0.3) { estacion(x, ph); return; }
    campo = { ...campo, tipo: linea ? 'linea' : 'caserio', x, quedan: entre(linea ? C.POSTES : C.CASAS), prev: null, id: ++lineaN, lado: rnd() < 0.5 ? -1 : 1 };
    if (!linea) caballosCerca(x);   // (6/12: a veces, unos caballos cimarrones cerca de las casas)
  }
  campo.quedan--;
  if (campo.tipo === 'linea') {
    // LA LINEA DE LUZ (6/12): la fila sigue la misma x (se corre apenas) y se la ve venir de frente, poste tras poste, cada
    // uno UNIDO al anterior por el tendido (render/world.js); el ultimo le lleva la luz al caserio que sigue (`fin`)
    const lx = campo.x + (rnd() - 0.5) * 1.2;
    if (!esTierraEn(lx, run.dist + SPAWN_Z)) { campo.quedan = 0; return; }
    const fin = campo.quedan <= 0;
    // (6/12, verificado — Archivo Nacional de Malvinas: fuera de Stanley no habia red electrica, cada estancia tenia su
    // generador diesel; lo que unia los asentamientos era la LINEA TELEFONICA del camp, de un solo hilo con retorno por
    // tierra, en postes de madera y despues de caño liviano, en uso hasta 1982): poste bajo, `tel`
    // (`dz`: a cuanto viene el anterior. El anterior se borra al pasar la camara y su z se congela; el hilo se cuelga de
    // `o.z - o.dz`, que sigue vivo — si no, el cable apuntaba a un poste quieto y barria la pantalla)
    const p = { type: 'poles', linea: true, tel: true, lineaId: campo.id, prev: campo.prev, dz: campo.prev ? SPAWN_Z - campo.prev.z : 0, fin, ladoCasa: campo.lado, x: lx, h: 5.5 + rnd() * 1.5, z: SPAWN_Z, done: false, ph };
    obstacles.push(p); campo.prev = p;
    if (fin) { campo = { ...campo, tipo: 'caserio', x: lx + campo.lado * 12, quedan: entre(C.CASAS), prev: null }; caballosCerca(campo.x); }
    return;
  }
  // (6/12) EL CASERIO ES UNA ESTANCIA: sale entera de una vez (armarEstancia la arma con sus profundidades), no de a
  // una cosa por siembra
  campo.quedan = 0;
  armarEstancia(campo.x, ph);
}

// ============================ LA ESTANCIA (6/12) ============================
// El autor: "empeza a modelar con Blender algunas cosas para agregar, sin explotar el terreno de millones de cosas:
// ponerlas de forma esporadica" — y que tengan SENTIDO: un settlement del camp es un grupo, no cosas sueltas. Las hojas
// son de tools/blender/modelos_campo.py; lo que se choca va como `bldg` con `hoja` (render/world.js, core/hitbox.js
// `o.hw`) y lo bajo como `campo`: decorado que nace `done` (no se choca, no se le tira, no puntua).
//
// No sabe de que modo es: VIENTOS DEL ATLANTICO la llama desde campoNatural, y el pasillo o las islas la pueden llamar
// igual. Lo propio de cada modo va en `op`:
//   z        profundidad de la casa (SPAWN_Z)             armada  las casas con alguien que tira (false)
//   galpon   probabilidad del galpon de esquila (0,35)    vehiculo  del Land Rover / tractor estacionado (0,55)
//   vecina   de una segunda casa (0,3)                    suelo     (x, zMundo) => hay tierra ahi (esTierraEn)
//   lado     de que lado de la casa va lo de trabajo (sorteado: 1 / -1)
// LO VERIFICADO (6/12): cada casa del camp tenia su pila de turba al lado; la turba se acarreaba con tractor y carro;
// los galpones de esquila tenian sus bretes al costado/atras. Devuelve cuantas cosas planto.
const ESTANCIA = { CASA_H: [6.2, 7.6], GALPON_H: [6, 7], GALPON_HW: 7.2, PUESTO_H: [4.6, 5.4], PUESTO_HW: 2.0 };
export function armarEstancia(x, ph, op = {}) {
  const z0 = op.z != null ? op.z : SPAWN_Z, suelo = op.suelo || esTierraEn, armada = !!op.armada;
  const lado = op.lado || (rnd() < 0.5 ? 1 : -1), entre = ([a, b]) => a + rnd() * (b - a);
  const E = ESTANCIA, antes = obstacles.length;
  const hay = (xx, zz) => Math.abs(xx) <= SPAWN_X && suelo(xx, run.dist + zz);
  const casa = (xx, zz) => {
    if (!hay(xx, zz)) return false;
    const h = entre(E.CASA_H), col = (rnd() * 6) | 0;   // (6/12) seis casas distintas de forma (modelos_campo.casa)
    obstacles.push({ type: 'bldg', hoja: 'casa_campo', col, x: xx, h, y: h / 2, z: zz, ...hpOf('bldg'),
      armed: armada && rnd() < 0.6, shots: armada ? 2 : 0, cd: 0, done: false, ph });
    return true;
  };
  const deco = (hoja, col, xx, zz, extra) => {
    if (!hay(xx, zz)) return;
    obstacles.push({ type: 'campo', hoja, col, x: xx, z: zz, h: 2, done: true, decor: true, ph, flip: rnd() < 0.5, ...extra });
  };
  if (!casa(x, z0)) return 0;
  // LA TURBA de la casa, siempre, arrimada del lado de trabajo
  deco('turba', 0, x + lado * entre([7, 9]), z0 + entre([-3, 3]), { flip: false });
  // el VEHICULO estacionado, del otro lado: un Land Rover (oliva/azul/crema) o, menos, el tractor con su carro
  if (rnd() < (op.vehiculo != null ? op.vehiculo : 0.55)) {
    if (rnd() < 0.3) deco('tractor', 0, x - lado * entre([8, 10]), z0 - entre([2, 5]));
    else deco('landrover', (rnd() * 3) | 0, x - lado * entre([7, 9]), z0 - entre([2, 5]), { esc: upgrade('elementos') ? 0.8 : 1 });   // (22/12: 4,4 de largo, como el de verdad)
  }
  // una CASA VECINA, mas atras
  if (rnd() < (op.vecina != null ? op.vecina : 0.3)) casa(x - lado * entre([13, 16]), z0 + entre([12, 18]));
  // EL GALPON DE ESQUILA con su brete de madera al costado, mas atras y del lado de trabajo
  if (rnd() < (op.galpon != null ? op.galpon : 0.35)) {
    const gx = x + lado * entre([18, 22]), gz = z0 + entre([18, 26]);
    if (hay(gx, gz)) {
      const h = entre(E.GALPON_H);
      obstacles.push({ type: 'bldg', hoja: 'galpon_esquila', col: 0, hw: E.GALPON_HW, x: gx, h, y: h / 2, z: gz, ...hpOf('bldg'),
        armed: false, shots: 0, cd: 0, done: false, ph });
      deco('corral', 2, gx + lado * (E.GALPON_HW + 4), gz + 2);
    }
  }
  return obstacles.length - antes;
}

/** LO SUELTO DEL CAMPO VACIO (6/12): el PUESTO del ovejero, solo (cuatro de cada diez abandonado), a veces con su banco de
 *  turba; o un CORRAL DE PIRCA (los mas, redondos). Mismos `op` que armarEstancia (`z`, `suelo`). */
export function armarSuelto(x, ph, op = {}) {
  const z0 = op.z != null ? op.z : SPAWN_Z, suelo = op.suelo || esTierraEn, E = ESTANCIA;
  if (Math.abs(x) > SPAWN_X || !suelo(x, run.dist + z0)) return 0;
  if (rnd() < 0.5) {
    const h = E.PUESTO_H[0] + rnd() * (E.PUESTO_H[1] - E.PUESTO_H[0]);
    obstacles.push({ type: 'bldg', hoja: 'puesto_campo', col: rnd() < 0.4 ? 1 : 0, hw: E.PUESTO_HW, x, h, y: h / 2, z: z0,
      ...hpOf('bldg'), armed: false, shots: 0, cd: 0, done: false, ph });
    const bx = x + (rnd() < 0.5 ? 1 : -1) * (7 + rnd() * 3);
    if (rnd() < 0.4 && suelo(bx, run.dist + z0 + 6)) obstacles.push({ type: 'campo', hoja: 'turba', col: 1, x: bx, z: z0 + 6, h: 1.5, done: true, decor: true, ph, flip: rnd() < 0.5 });
    return 1;
  }
  obstacles.push({ type: 'campo', hoja: 'corral', col: rnd() < 0.7 ? 0 : 1, x, z: z0, h: 1.5, done: true, decor: true, ph, flip: rnd() < 0.5 });
  return 1;
}

// ============================ LA COSTA (6/12) ============================
// La segunda tanda del campo (tools/blender/modelos_costa.py). Mismo trato que la estancia: lo que se choca como `bldg`
// (el galpon, el faro) o `depot` (el tanque: revienta) con `hoja`; lo bajo y lo que flota como `campo` (decorado `done`).
// Todo cuelga de LA ORILLA — `ori = { x, lado }`: la x del filo del agua a la profundidad de siembra y de que lado queda
// la tierra (lado 1: la tierra a la izquierda, x < ori.x — el mismo `s` de core/geografia.js). Sin modo adentro: otro
// modo pasa su propia orilla y `op` (`z`, `suelo`).
/** LA ORILLA a `wz` (para armarCosta / armarCasco / armarFaro), o null si ahi no hay costa. */
export function orillaEn(wz) {
  if (geoActiva()) {
    if (sueloEn(wz) !== 'coast') return null;
    const s = ladoEn(wz);
    return { x: s * orillaS(wz), lado: s };
  }
  return cfg.terrain === 'coast' ? { x: shoreAt(wz), lado: 1 } : null;
}
const COSTA = { MUELLE_C: 7, BOTE: 15, GALPON_H: [5.6, 6.4], GALPON_HW: 4.2, TANQUE_H: 5.5, TANQUE_HW: 2.6, FARO_H: 18, FARO_HW: 1.6 };
const deco = (hoja, col, x, z, ph, extra) => obstacles.push({ type: 'campo', hoja, col, x, z, h: 2, done: true, decor: true, ph, flip: false, ...extra });
/** EL MUELLE DE UNA ESTANCIA DE LA COSTA: el muelle de tablas saliendo del filo hacia el agua, la lancha (o el bote de
 *  goma) amarrada en la punta, el galpon de chapa en la cabecera, la pila de tambores (a veces bajo la red), a veces el
 *  tanque de fuel oil y la casa. Devuelve cuantas cosas planto. */
export function armarCosta(ori, ph, op = {}) {
  const z0 = op.z != null ? op.z : SPAWN_Z, suelo = op.suelo || esTierraEn, K = COSTA, antes = obstacles.length;
  const agua = ori.lado, x0 = ori.x;                        // hacia donde esta el agua, en x (la tierra, del otro lado)
  const tierra = (x, z) => Math.abs(x) <= SPAWN_X && suelo(x, run.dist + z);
  const mar = (x, z) => Math.abs(x) <= SPAWN_X + 10 && !suelo(x, run.dist + z);
  if (!tierra(x0 - agua * 7, z0 + 3)) return 0;
  // el MUELLE (la hoja tiene la tierra a la izquierda: se espeja cuando el agua queda a la izquierda)
  deco('muelle', 0, x0 + agua * K.MUELLE_C, z0, ph, { flip: agua < 0 });
  if (mar(x0 + agua * K.BOTE, z0 - 2.5)) deco('bote', rnd() < 0.3 ? 1 : 0, x0 + agua * K.BOTE, z0 - 2.5, ph, { flip: agua < 0 });
  const h = K.GALPON_H[0] + rnd() * (K.GALPON_H[1] - K.GALPON_H[0]);
  obstacles.push({ type: 'bldg', hoja: 'galpon_costa', col: 0, hw: K.GALPON_HW, x: x0 - agua * 7, h, y: h / 2, z: z0 + 3, ...hpOf('bldg'),
    armed: false, shots: 0, cd: 0, done: false, ph });
  if (tierra(x0 - agua * 13, z0 - 3)) deco('tambores', rnd() < 0.35 ? 1 : 0, x0 - agua * 13, z0 - 3, ph, { flip: rnd() < 0.5 });
  if (rnd() < 0.6 && tierra(x0 - agua * 15, z0 + 13)) {
    obstacles.push({ type: 'depot', hoja: 'tanque_comb', hw: K.TANQUE_HW, x: x0 - agua * 15, h: K.TANQUE_H, y: K.TANQUE_H / 2, z: z0 + 13,
      ...hpOf('depot'), done: false, ph });
  }
  if (rnd() < 0.4) armarEstancia(x0 - agua * 24, ph, { ...op, z: z0 + 22, lado: -agua, galpon: 0, vecina: 0 });
  return obstacles.length - antes;
}
/** EL CASCO ENCALLADO: un velero de hierro o un vapor viejo, oxidado y medio hundido en el agua, solo. */
export function armarCasco(ori, ph, op = {}) {
  const z0 = op.z != null ? op.z : SPAWN_Z, suelo = op.suelo || esTierraEn, agua = ori.lado;
  const x = ori.x + agua * (10 + rnd() * 10);
  if (Math.abs(x) > SPAWN_X + 10 || suelo(x, run.dist + z0)) return 0;
  deco('casco_hundido', rnd() < 0.6 ? 0 : 1, x, z0, ph, { flip: rnd() < 0.5 });
  return 1;
}
/** EL FARO, solo, en la punta de tierra junto al filo. Uno por corrida como mucho (lo lleva quien llama). */
export function armarFaro(ori, ph, op = {}) {
  const z0 = op.z != null ? op.z : SPAWN_Z, suelo = op.suelo || esTierraEn, K = COSTA;
  const x = ori.x + ori.lado * -6;                           // tierra adentro: hacia donde no esta el agua
  if (Math.abs(x) > SPAWN_X || !suelo(x, run.dist + z0)) return 0;
  obstacles.push({ type: 'bldg', hoja: 'faro', col: 0, hw: K.FARO_HW, x, h: K.FARO_H, y: K.FARO_H / 2, z: z0, ...hpOf('bldg'),
    armed: false, shots: 0, cd: 0, done: false, ph });
  return 1;
}

function siembraTierra() {
  if (pausaForma > 0) { pausaForma--; return; }
  const wz = run.dist + SPAWN_Z;
  let x = -SPAWN_X + rnd() * 2 * SPAWN_X;
  if (!esTierraEn(x, wz)) {
    let hallado = false;
    for (const d of [10, -10, 20, -20, 30, -30, 40, -40]) {
      const x2 = Math.max(-SPAWN_X, Math.min(SPAWN_X, x + d));
      if (esTierraEn(x2, wz)) { x = x2; hallado = true; break; }
    }
    if (!hallado) return;
  }
  const r = rnd(), ph = rnd() * 6;
  // (4/12, VIENTOS DEL ATLANTICO — `cfg.siembraNatural`, el autor: "terrenos que puedan chocarte pero no hay enemigos"; y
  // despues: "no habia casi arboles en Malvinas… pone postes de luz o torres de electricidad pero sin enemigos, o casas"):
  // la misma tierra, poblada con lo que el hombre dejo en el campo y nada que tire — postes, torres de alta tension, casas
  // (sin nadie adentro: `armed: false`) y galpones —, y algun pajaro
  // (4/12, el autor: "hay DEMASIADAS COSAS EN TIERRA"): el campo de Malvinas — tramos largos vacios y, cada tanto, un
  // CASERIO (una casa, un galpon, algun poste) o una LINEA (postes o torres de alta tension en fila). `campo` lleva el grupo
  // en curso; CAMPO_NATURAL, cuanto sale (justo arriba de siembraTierra).
  if (cfg.siembraNatural) { campoNatural(x, ph); return; }
  if (r < 0.16) obstacles.push({ ...nidoAA(), x, z: SPAWN_Z, done: false, ph });
  else if (r < 0.28) obstacles.push({ type: 'aatruck', x, h: 4.6, y: 1.9, z: SPAWN_Z, ...hpOf('aatruck'), cd: 1.3 + rnd() * AA_CD, done: false, ph });
  else if (r < 0.38) obstacles.push({ type: 'radar', x, h: 5, y: 2, z: SPAWN_Z, ...hpOf('radar'), done: false, ph });
  else if (r < 0.48) { const h = (4.5 + rnd() * 2) * aMedida(.8); obstacles.push({ type: 'depot', x, h, y: h / 2, z: SPAWN_Z, ...hpOf('depot'), done: false, ph }); }
  else if (r < 0.56) obstacles.push({ type: 'tent', x, h: 3.4, y: 1.4, z: SPAWN_Z, ...hpOf('tent'), done: false, ph });
  else if (r < 0.62) { const h = (7.5 + rnd() * 4) * aMedida(.74); obstacles.push({ type: 'bldg', x, h, y: h / 2, z: SPAWN_Z, ...hpOf('bldg'), armed: rnd() < 0.6, shots: 2, cd: 0, done: false, ph }); }
  else if (r < 0.68) estacion(x, ph);   // (6/12)
  else if (r < 0.78) { if (cfg.formaciones) formacion(); }
  else if (r < 0.86) obstacles.push({ type: 'helo', x, y: spawnY('helo'), z: SPAWN_Z, ...hpOf('helo'), ...mov('helo', x), done: false, ph });
  else if (r < 0.93) obstacles.push({ type: 'jet', x, y: spawnY('jet'), z: SPAWN_Z, ...hpOf('jet'), ...mov('jet', x), done: false, ph });
  else obstacles.push({ type: 'birds', x, y: spawnY('birds'), z: SPAWN_Z, ...rumboAve(), white: rnd() < 0.5, done: false, ph });
}

/** Avanza los relojes de aparicion y siembra cuando toca.
 *  `objectiveDist` (0 = sin objetivo) habilita el CORDON FINAL: pasado VEIL_STOP no entra nadie
 *  mas al pasillo, para que el ultimo tramo contra el buque quede limpio (ver VEIL_* en
 *  data/tuning.js). Al margen del porcentaje se exige SPAWN_Z*1.6 de sobra, asi el ultimo
 *  sembrado alcanza a pasarte antes de que cierre la bruma en cualquier largo de mision. */
// LO QUE SE APOYA EN EL SUELO Y LO QUE NO (T3). Va por lista de lo que NO se planta —el aire y el
// agua— y no por lista de lo que si: si mañana entra un obstaculo de tierra nuevo y nadie se
// acuerda de esta tabla, queda plantado en la loma, que es lo correcto. Al reves quedaria flotando.
const EN_EL_AIRE = ['helo', 'jet', 'balloon', 'radiosonda', 'birds', 'fuel', 'bomb', 'boom', 'ola', 'lcu', 'mast'];

/** Le fija `gy` —la altura del suelo donde queda plantado— a todo lo sembrado a partir de `desde`.
 *
 *  UNA sola vez, al sembrar: el obstaculo no se mueve en el mundo (se acerca), asi que su loma es
 *  la misma toda su vida. Y en un solo lugar —aca— en vez de en los veinte `obstacles.push` del
 *  sorteo, que es donde se olvidaria alguno. */
function plantar(desde) {
  if (!geoActiva() && !hayRelieve(cfg)) return;
  for (let i = desde; i < obstacles.length; i++) {
    const o = obstacles[i];
    if (EN_EL_AIRE.indexOf(o.type) >= 0) continue;
    o.gy = alturaSuelo(o.x, run.dist + o.z);
  }
}

/** EL ESCAPE DEL CICLO (3/12, el autor: "al inicio del escape haya varios enemigos dispersos de manera lo mas real
 *  posible y luego reducir la cantidad a medida que se escapa"): recien hundido (o pasado) el buque, la escolta sale a
 *  buscarte — `n` helicopteros y Harriers SUELTOS, cada uno en su carril, altura y distancia, sin forma ninguna. Lo que
 *  baja despues es la presion del tramo (game.js, la OLA DEL CICLO). */
export function sembrarEscape(n) {
  const xs = [];
  for (let i = 0; i < n; i++) {
    let x = 0;
    for (let k = 0; k < 8; k++) { x = (rnd() * 2 - 1) * SPAWN_X * 0.9; if (xs.every(v => Math.abs(v - x) > 9)) break; }
    xs.push(x);
    const tipo = rnd() < 0.6 ? 'helo' : 'jet';
    const z = SPAWN_Z * (0.45 + rnd() * 0.55);
    obstacles.push({ type: tipo, x, y: spawnY(tipo), z, ...hpOf(tipo), ...mov(tipo, x), done: false, ph: rnd() * 6.283, escape: true });
  }
}

/** UN SEA SLUG que va a pegar en (`xFin`, `z`): nace alto y de costado, y pica hasta ahi. */
/** UNA AMENAZA AL EXOCET (libro r5, EL INVINCIBLE): un helicoptero o un caza que nace EN LA LINEA DEL
 *  MISIL, a su altura, y viene de frente. Quieto en su carril y sin `home` — no te busca a vos: esta
 *  ahi para chocar al misil, y la escolta existe para tirarle antes. */
export function sembrarAmenaza(x, y, soloAves) {
  // (25/11) `soloAves`: lo que se le cruza al Exocet antes de que suene la alarma del radar es una bandada, no un helicoptero
  if (soloAves) { obstacles.push({ type: 'birds', x, y, z: SPAWN_Z, bvx: 0, bvy: 0, bvz: 0, white: rnd() < 0.5, amenaza: true, done: false, ph: rnd() * 6.283 }); return; }
  const tipo = rnd() < 0.65 ? 'helo' : 'jet';
  obstacles.push({ type: tipo, x, y, z: SPAWN_Z, ...hpOf(tipo), xa: x, amenaza: true, done: false, ph: rnd() * 6.283 });
}

/** UN BLANCO DE PRACTICA del TUTORIAL (data/tutorial.js `blancos`): un globo quieto o paseado por el viento
 *  (`mueve`), o un caza que viene DERECHO y desarmado — sin `home`, sin Sidewinder (el patron de
 *  `sembrarAmenaza`). `practica` lo marca para el anillo del render y para la cuenta del tutorial. */
export function sembrarPractica(tipo, x, y, z, mueve, op = {}) {
  const o = { type: tipo, x, y, z: z == null ? SPAWN_Z : z, ...hpOf(tipo), done: false, ph: rnd() * 6.283, practica: true };
  // `real` (21/11): un Harrier DE VERDAD —teje y te busca el carril, como los del juego—; `armado`, con un Sidewinder seguro
  if (tipo === 'jet' && op.real) { Object.assign(o, mov('jet', x)); if (op.armado) Object.assign(o, { aim9: 1, acd: 0 }); }
  else if (tipo === 'jet') Object.assign(o, { xa: x, amenaza: true });
  // EL GLOBO DEL TUTORIAL (26/11, el autor: "variedad entre los 10 globos, que algunos se muevan… y graficamente viento
  // corriendo en algunos, que mueva el avion y el globo, efecto vientito"): la mitad quieta; la otra mitad con una
  // RAFAGA de costado (`viento` = ±1) que la tira para ese lado a rachas (collision.js), se ve con rayitas (world.js) y
  // empuja al avion al pasar cerca (game.js)
  else if (mueve && tipo === 'balloon') {
    o.xa = x;
    if (rnd() < 0.5) Object.assign(o, { viento: rnd() < 0.5 ? -1 : 1, mvA: 3 + rnd() * 1.5, mvW: 0.9 + rnd() * 0.4 });
  }
  else if (mueve) Object.assign(o, mov(tipo, x));
  obstacles.push(o);
  return o;
}

export function tirarSlug(xFin, z) {
  const lado = rnd() < 0.5 ? -1 : 1, vx = lado * (9 + rnd() * 7), T = 2.2;
  obstacles.push({
    type: 'bomb', slug: true, x: xFin - vx * T, gx: xFin, y: 55 + rnd() * 20, vx,
    z, vy: 12 + rnd() * 4, done: false, ph: rnd() * 6, tr: [],
  });
}
// la sonda: un Sea Slug adelante del avion, para mirarlo (QUITAR con el resto)
if (typeof window !== 'undefined') window.__slug = (x, z) => { tirarSlug(x === undefined ? 0 : +x, z === undefined ? 170 : +z); return true; };

// ---------- LA OLA GIGANTE (OLA_GIGANTE en data/tuning.js, 13/11) ----------
// Con el cielo de TORMENTA (la noche de tormenta), en el mar, cada tanto: nace en el horizonte, chica, y crece
// mientras se acerca (systems/collision.js), con rayos que caen detras de ella. La dibuja render/world.js.
let gigProx = null, gigUlt = -1;
/** Siembra una ola gigante (la usan el sorteo y la sonda `__olaGigante`). */
export function sembrarOlaGigante() {
  const G = OLA_GIGANTE;
  // NACE CALLADA (14/11): sin cartel, sin ruido y sin rayo — de lejos es solo el horizonte que se levanta en
  // negro. La descubre systems/collision.js al llegar a G.REVELA (`revelada`), con sus rayos detras.
  const o = { type: 'ola', kind: 'gigante', hMax: G.H, h: G.H * G.H0, x: 0, z: G.Z_NACE, done: false,
    ph: rnd() * 6, nace: run.t, wz: G.WZ, rayoT: Infinity, rayos: 0, revelada: false };
  obstacles.push(o);
  return o;
}
/** La gigante viva (la mas cercana), o null. */
export function giganteViva() {
  let g = null;
  for (const o of obstacles) if (o.kind === 'gigante' && o.z > 0 && (!g || o.z < g.z)) g = o;
  return g;
}
/** LA PREVIA, 0..1: cuanto falta para la gigante, en los ultimos G.PREVIA s (1 = ya esta). 0 sin tormenta. */
function previaGigante() {
  if (gigProx === null) return 0;
  return Math.max(0, Math.min(1, 1 - (gigProx - run.t) / previaS()));
}
const previaS = () => (gigModo === 'pedida' ? OLA_GIGANTE.SUELTO.PREVIA : OLA_GIGANTE.PREVIA);
/** EL MODO DE LA GIGANTE: null = por reloj (las misiones con tormenta, la prueba t22), 'pedida' = solo cuando se
 *  la pide (POR LA PATRIA y CICLO, game.js: al arrancar un nivel). */
let gigModo = null, gigPedida = null;
export function modoGigante(m) { gigModo = m || null; gigPedida = null; gigProx = null; }
/** Pide una gigante (modo 'pedida'): queda esperando el mar libre — sin cazas y con mar adelante — y ahi arranca
 *  la previa. Se olvida si en OLA_GIGANTE.SUELTO.VENCE_M no lo encuentra. */
export function pedirOlaGigante() {
  if (gigPedida || gigProx !== null || giganteViva()) return false;
  gigPedida = { hasta: null };
  return true;
}
/** ¿Hay mar adelante, de punta a punta de lo que dura la ola (la previa, su llegada)? */
function marAdelante(m) {
  for (let d = 0; d <= m; d += 400) if (esTierraEn(0, run.dist + d)) return false;
  return true;
}
/** EL MAR DE LA GIGANTE (14/11, el autor: "no debe haber ningun vehiculo ni avion ni nada en frente, porque no
 *  seria logico que sobreviva con esa ola"; "la idea es ir mostrando cada vez mas cantidad de olas y mas grandes
 *  hasta que de repente la gigante"). En la PREVIA y con la gigante viva el sembrador de siempre se calla: solo
 *  olas —cada vez mas seguidas y mas altas— y algun pajaro. Y nada nace DETRAS de la gigante: lo de atras no
 *  sobrevive a la ola (y quedaria escondido detras de su pared). */
let marT = 0;
function marDeGigante(dt, p, gig) {
  if (gig && gig.z < SPAWN_Z + 60) return;
  marT -= dt;
  if (marT > 0) return;
  const G = OLA_GIGANTE;
  marT = G.PREVIA_CADA[0] + (G.PREVIA_CADA[1] - G.PREVIA_CADA[0]) * p + rnd() * 0.6;
  const lane = (rnd() * 2 - 1) * SPAWN_X, ph = rnd() * 6;
  if (rnd() < 0.2) {
    obstacles.push({ type: 'birds', x: lane, y: spawnY('birds'), z: SPAWN_Z, ...rumboAve(), white: rnd() < 0.5, done: false, ph });
    return;
  }
  if (inBank()) return;
  let n = 0;
  for (const o of obstacles) if (o.type === 'ola' && o.kind !== 'gigante' && (++n >= 4 || Math.abs(o.z - SPAWN_Z) < OLA_GAP_MIN)) return;
  const o = spawnOla(rnd() < 0.3 * p ? 'rebelde' : 'marejada');
  const alto = 1 + (G.PREVIA_ALTO - 1) * p * (0.6 + 0.4 * rnd());
  o.h *= alto; o.wz *= Math.sqrt(alto);
}
function sorteoOlaGigante(objectiveDist) {
  if (cfg.sky !== 'storm') { gigProx = null; gigPedida = null; return; }
  if (gigModo === 'pedida') { sorteoPedida(objectiveDist); return; }
  // (`cfg.gigante: 'seguido'` — la prueba OLA GIGANTE, t22 —: la primera pasada la previa y despues cada 45-70 s)
  const G = OLA_GIGANTE, seguido = cfg.gigante === 'seguido', cada = seguido ? [45, 70] : G.CADA, d0 = seguido ? 300 : G.D0;
  if (gigProx === null || run.t < gigUlt) gigProx = run.t + (seguido ? G.PREVIA + 4 : cada[0] + rnd() * (cada[1] - cada[0]));
  gigUlt = run.t;
  if (run.t < gigProx || run.dist < d0) return;
  // ni sobre tierra, ni con otra viva, ni encima de la aproximacion final al blanco
  const zN = run.dist + G.Z_NACE;
  const cercaBlanco = objectiveDist > 0 && run.dist < objectiveDist && objectiveDist - run.dist < G.Z_NACE * 1.6;
  if (cercaBlanco || esTierraEn(0, zN) || esTierraEn(0, zN - 300) || obstacles.some(o => o.kind === 'gigante')) {
    // (si no la deja la tierra o el blanco, la previa se suelta: se vuelve a intentar mas adelante, entera)
    gigProx = run.t + (obstacles.some(o => o.kind === 'gigante') ? 8 : G.PREVIA + 8); return;
  }
  sembrarOlaGigante();
  gigProx = run.t + cada[0] + rnd() * (cada[1] - cada[0]);
}
/** La gigante PEDIDA (POR LA PATRIA y CICLO): espera el mar libre, corre la previa y la larga. */
function sorteoPedida(objectiveDist) {
  const G = OLA_GIGANTE, S = G.SUELTO;
  if (gigProx === null) {
    if (!gigPedida) return;
    if (gigPedida.hasta === null) gigPedida.hasta = run.dist + S.VENCE_M;
    if (run.dist > gigPedida.hasta) { gigPedida = null; return; }
    // MOMENTOS DONDE NO HAY ENEMIGOS: ni cazas encima, ni el blanco cerca, y mar por todo lo que dura
    const cercaBlanco = objectiveDist > 0 && run.dist < objectiveDist && objectiveDist - run.dist < S.MAR_M;
    if (cazaActiva() || cercaBlanco || !marAdelante(S.MAR_M)) return;
    gigPedida = null; gigProx = run.t + S.PREVIA;     // arranca la previa: el sembrador se calla
    return;
  }
  if (run.t < gigProx || giganteViva()) return;
  gigProx = null;
  if (esTierraEn(0, run.dist + G.Z_NACE)) return;     // (la tierra se metio: se pierde, no se fuerza)
  sembrarOlaGigante();
}
if (typeof window !== 'undefined') window.__olaGigante = z => { const o = sembrarOlaGigante(); if (z > 0) o.z = +z; return JSON.stringify({ z: o.z, h: o.h, hMax: o.hMax }); };
if (typeof window !== 'undefined') window.__olaGiganteDbg = () => JSON.stringify({ modo: gigModo, pedida: gigPedida, d: Math.round(run.dist), tierraN: esTierraEn(0, run.dist + OLA_GIGANTE.Z_NACE), mar: marAdelante(OLA_GIGANTE.SUELTO.MAR_M), sky: cfg.sky, previa: +previaGigante().toFixed(2), fg: +(run.fgzTormenta || 0).toFixed(2), gig: obstacles.filter(o => o.kind === 'gigante').map(o => ({ z: Math.round(o.z), h: +o.h.toFixed(1), done: o.done, revelada: o.revelada, rayos: o.rayos })), olas: obstacles.filter(o => o.type === 'ola' && o.kind !== 'gigante').map(o => o.kind[0] + Math.round(o.h)), otros: obstacles.filter(o => o.type !== 'ola').map(o => o.type) });

// ---------- LA CORRIDA DEL RASANTE (RAS_LIBRE, systems/rasCorrida.js) ----------
// Con el poder puesto y MAR ADELANTE (ni tierra, ni isla, ni callejon, ni barrera) la siembra de siempre se cambia por los
// PATRONES: filas de fragatas quietas y olas, con una salida garantizada (tools/ras_bot.mjs). Fuera del mar, la de siempre
// (adensada por `rasante.densidad()`).
/** Lo que la etapa deja sembrar (null = todo). La usan la siembra de siempre y la corrida. */
const soloPermitido = () => (run.soloMar === 'ola' ? ['ola'] : run.soloMar ? ['ola', 'birds'] : listaCon(val('solo', null), nivelEst()));
let rasFalta = 0, rasGx = null, rasOn = false;
function corridaRasante(dt) {
  const on = rasante.active() && rasante.libre();
  if (!on) { rasOn = false; return false; }
  if (!rasOn) { rasOn = true; rasFalta = RAS_CORRIDA.LLEGADA; rasGx = plane.x; }   // el aire de la llegada
  // LA ZONA DEL BUQUE (16/12, RAS_LIBRE.BUQUE): con el blanco adelante a menos de ZONA, la corrida no siembra — queda el buque
  if (blanco.on && !blanco.escapando && blanco.z > 0 && blanco.z < RAS_LIBRE.BUQUE.ZONA) { rasGx = null; return true; }   // (z al buque; el PZ del avion, ~16 m, no cambia nada contra 2200)
  const zN = run.dist + SPAWN_Z;
  if (terrSiembra() !== 'sea' || (geoActiva() && (sueloEn(zN) !== 'sea' || islaEn(zN, 60)))
    || carrilSeguro(run.dist, SPAWN_Z, ZZ_PARED_TALUD) || barreraCerca(zN - 40, 200)) { rasGx = null; return false; }
  rasFalta -= run.spd * dt;
  if (rasFalta > 0) return true;
  // LO QUE PERMITE EL MODO (16/12, el autor via DEMO: "en el tutorial la corrida tira barcos"): la misma lista que la siembra
  // de siempre (`solo`, abajo). Sin fragatas permitidas, solo patrones de olas; con pajaros permitidos, alguno fuera de la salida
  const solo = soloPermitido();
  if (solo && solo.indexOf('ola') < 0) { rasGx = null; return false; }   // (ni olas: la siembra de siempre, con su lista)
  const sinBuques = !!solo && solo.indexOf('mast') < 0, aves = !solo || solo.indexOf('birds') >= 0;
  const p = rasPatron(rasante.tiempo(), rasGx ?? plane.x, run.spd, rnd, run.latK || 1, sinBuques);
  if (aves) for (const f of p.filas) if (rnd() < RAS_CORRIDA.AVES_P) {
    const lado = f.gx > 0 ? -1 : f.gx < 0 ? 1 : (rnd() < 0.5 ? -1 : 1), x = Math.max(-FLY_X + 4, Math.min(FLY_X - 4, f.gx + lado * (12 + rnd() * 8)));
    obstacles.push({ type: 'birds', x, y: spawnY('birds'), z: SPAWN_Z + f.dz, ...rumboAve(), white: rnd() < 0.5, done: false, ph: rnd() * 6, rasCorrida: true });
  }
  for (const f of p.filas) for (const it of f.items) {
    const z = SPAWN_Z + f.dz;
    if (it.type === 'mast') obstacles.push({ type: 'mast', x: it.x, h: SHIP_H, z, done: false, ph: rnd() * 6, rasCorrida: true });
    else {
      const o = spawnOla(it.kind, it.h);
      o.z = z; o.x = it.x || 0; o.rasCorrida = true;
      if (it.hw) o.hw = it.hw;
      if (it.gapW) { o.gapX = it.gapX; o.gapW = it.gapW; } else { delete o.gapX; delete o.gapW; }
    }
  }
  rasGx = p.gx; rasFalta = p.largo;
  return true;
}

export function spawnSystem(dt, objectiveDist) {
  sorteoOlaGigante(objectiveDist);
  { const gig = giganteViva(), p = gig ? 1 : previaGigante();
    if (p > 0) { marDeGigante(dt, p, gig); return; } }
  // CHARLA EN VUELO: el corredor se vacia SOLO. No se borra nada de lo que ya esta (eso seria
  // ver desaparecer una fragata delante de los ojos): se deja de sembrar y lo sembrado pasa de
  // largo, que es el DRENAJE del RF-01. Va antes que todo lo demas porque es la mas fuerte de
  // las guardas: durante una charla no hay densidad de tramo, ni bombardeo, ni soldados.
  if (!cvSembrar()) return;
  // …Y MIENTRAS VIENE LA CHANCHA Y DURA LA CITA (29/11, el autor: "si hay muchos enemigos viniendo, se frena la aparicion
  // hasta que termina de recargar"; CH_SIEMPRE.FRENA, game.js `run.chanchaFrena`): el mismo drenaje que la charla
  if (run.chanchaFrena) return;
  // LA ZONA LIBRE del arranque de los modos sueltos (systems/ruta.js): lo primero que se siembra llega justo
  // donde termina
  if (libreHasta() && run.dist + SPAWN_Z < libreHasta()) return;
  if (corridaRasante(dt)) return;   // (RAS_LIBRE: sobre el mar, con el poder puesto, siembra la corrida)
  // EL CORDON FINAL es de la APROXIMACION, no del resto de la corrida. La condicion es
  // `dist >= corte`, asi que una vez cruzada se queda cruzada para siempre — y eso, en una mision
  // con VUELTA (PLAN_MISION_CINCO_FASES §11), significaba que pasado el buque no volvia a nacer
  // NADA nunca mas: la fase podia declarar la densidad que quisiera y el `return` estaba antes de
  // que alguien la leyera. El regreso quedaba mudo por accidente.
  //
  // El `< objectiveDist` es toda la correccion, y no afloja el cordon ni un metro: entre el corte
  // y el buque no siembra nadie, igual que siempre. Lo unico que cambia es que DEL OTRO LADO del
  // objetivo el pasillo vuelve a estar vivo, que es exactamente lo que el velo vino a proteger
  // (que no se crucen obstaculos por delante del buque que crece) y del otro lado ya no aplica:
  // ahi el buque quedo atras.
  //
  // el corte nunca cae antes de la mitad del pasillo: en misiones cortas (o con ?qa, que las
  // achica x0.06) el margen de SPAWN_Z se comeria el nivel entero y no apareceria nadie nunca.
  if (objectiveDist > 0 && run.dist < objectiveDist && run.dist >= Math.max(objectiveDist * 0.5,
    Math.min(objectiveDist * VEIL_STOP, objectiveDist - SPAWN_Z * 1.6))) return;
  // spawn por distancia. En COSTA el campo es mas denso ("hay un desembarco en marcha"): el
  // intervalo se acorta un 35%.
  // EL GLOBO METEOROLOGICO CON RADIOSONDA (14/12, data/tuning.js RADIOSONDA): uno cada CADA s donde antes habia globos de
  // barrera (no en el libro ni en el tutorial: `globos: false`); sale en un carril cualquiera, a la altura de la franja
  if (cfg.globos !== false && val('obstacles', cfg.obstacles) > 0) {
    radioT -= dt;
    if (radioT <= 0) {
      radioT = RADIOSONDA.CADA[0] + rnd() * (RADIOSONDA.CADA[1] - RADIOSONDA.CADA[0]);
      const x = -SPAWN_X * 0.7 + rnd() * SPAWN_X * 1.4;
      let u = rnd(), f = RADIOSONDA.Y[RADIOSONDA.Y.length - 1];
      for (const b of RADIOSONDA.Y) { if (u < b[0]) { f = b; break; } u -= b[0]; }
      obstacles.push({ type: 'radiosonda', x, y: f[1] + rnd() * (f[2] - f[1]), z: SPAWN_Z, hp: 1, done: false, ph: rnd() * 6.283 });
    }
  }
  run.nextSpawn -= run.spd * dt;
  // LA DENSIDAD DEL TRAMO (RF-02). Se resuelve UNA vez y se usa para las dos cosas —la puerta y
  // el intervalo— porque son la misma pregunta: un tramo en 0 no siembra, y uno en 1.8 siembra
  // al doble de ritmo que uno en 0.9.
  const obst = val('obstacles', cfg.obstacles);
  if (obst > 0 && run.nextSpawn <= 0) {
    const n0 = obstacles.length, s0 = soldiers.length;
    spawn();
    // FAVOR: el sesgo de mezcla POR RE-SORTEO (§2). Si lo que salio no esta en la lista del
    // tramo, se desentierra y se sortea UNA vez mas. Se hace asi —sembrar y deshacer— y no
    // clasificando el sorteo por adelantado a proposito: las tablas de mezcla por terreno son
    // tres cadenas de umbrales adentro de `spawn()`, y para poder preguntar "que tipo va a
    // salir" habria que tenerlas ADEMAS en una tabla aparte. Dos copias de la misma lista es
    // exactamente el bug que este repo ya se comio dos veces (MODES y `opts`). Sembrar y
    // deshacer no puede divergir: la mezcla que se inclina es LA MISMA que se juega.
    //
    // Quedan EXENTOS el bidon y la ola: no son mezcla. El bidon tiene su propia llave
    // (`bidones`) y ademas resetea `run.fuelDist`; la ola sale del CLIMA y trae su propio
    // reglamento de separacion —desenterrarla dejaria el aviso de la rebelde sin ola.
    const fav = val('favor', null);
    if (fav && obstacles.length > n0) {
      const tipo = obstacles[n0].type;
      if (tipo !== 'fuel' && tipo !== 'ola' && fav.indexOf(tipo) < 0) {
        obstacles.length = n0; soldiers.length = s0;
        spawn();
      }
    }
    // SIN GLOBOS (`globos: false` en el cfg de la mision; pedido del autor 2/10). Mismo recurso que
    // `solo`: si salio un globo se deshace y se vuelve a sortear, y despues de seis se deja el hueco.
    // Va aca y no en los seis `push` del globo de `spawn()` por lo mismo que `favor`: una sola regla
    // que no puede divergir de la mezcla que se juega.
    if (cfg.globos === false) {
      for (let i = 0; i < 6 && obstacles.length > n0 && obstacles[n0].type === 'balloon'; i++) {
        obstacles.length = n0; soldiers.length = s0;
        spawn();
      }
      if (obstacles.length > n0 && obstacles[n0].type === 'balloon') { obstacles.length = n0; soldiers.length = s0; }
    }
    // SOLO: la lista BLANCA de la fase (PLAN_MISION_CINCO_FASES §11). `favor` INCLINA la mezcla;
    // esta la RECORTA — lo que no esta en la lista no aparece, y punto. Existe porque la ida de
    // t15 pide algo que un sesgo no puede dar: "en la IDA solo deben aparecer obstaculos, OLAS,
    // BANDADAS, nada mas". Con `favor` igual se colaba un helicoptero cada tantos sorteos, y un
    // helicoptero en el tramo de sigilo no es una probabilidad baja: es la escena rota.
    //
    // SE REINTENTA UN PUÑADO DE VECES y despues se deja el hueco. Sin reintentos la densidad se
    // desplomaria (cada sorteo fallido seria un hueco), y con reintentos infinitos una lista mal
    // escrita colgaria el frame. Seis alcanza para que la densidad se parezca a la pedida.
    // (y de la lista blanca de la fase tambien: si no, el re-sorteo de `solo` lo volveria a aceptar)
    // (el tramo del Exocet: game.js tramoMar — 'ola' en la escolta del A-4C: lo que se le cruza al misil lo pone la escolta)
    // LOS GLOBOS OCULTOS (14/12, data/tuning.js GLOBOS_OCULTOS): cada globo que salio se saca; el suelto pasa a caza con
    // chance JET y la pared de globos pasa a la tijera (dos cazas cruzados)
    if (GLOBOS_OCULTOS.ON) {
      let pared = null;
      for (let i = obstacles.length - 1; i >= n0; i--) {
        const o = obstacles[i];
        if (o.type !== 'balloon' || o.practica) continue;
        obstacles.splice(i, 1);
        if (o.forma === 'pared') pared = o;
        else if (rnd() < GLOBOS_OCULTOS.JET) obstacles.push({ type: 'jet', x: o.x, y: spawnY('jet'), z: o.z, ...hpOf('jet'), ...mov('jet', o.x), done: false, ph: o.ph });
      }
      if (pared) {
        const lado = rnd() < 0.5 ? 1 : -1, y0 = spawnY('jet'), ph = pared.ph;
        obstacles.push({ type: 'jet', x: -24 * lado, y: y0, z: SPAWN_Z, ...hpOf('jet'), ...mov('jet', -24 * lado), done: false, ph, forma: 'tijera' });
        obstacles.push({ type: 'jet', x: 24 * lado, y: y0 + 8, z: SPAWN_Z + 30, ...hpOf('jet'), ...mov('jet', 24 * lado), done: false, ph: ph + 2, forma: 'tijera' });
      }
    }
    let solo = soloPermitido();
    if (solo && (cfg.globos === false || GLOBOS_OCULTOS.ON)) solo = solo.filter(t => t !== 'balloon');
    if (solo) {
      for (let i = 0; i < 6 && obstacles.length > n0; i++) {
        const tipo = obstacles[n0].type;
        // el BIDON y la OLA quedan exentos por lo mismo que en `favor`: no son mezcla. Al bidon lo
        // gobierna su propia llave (`bidones`) y a la ola el clima.
        if (tipo === 'fuel' || tipo === 'ola' || solo.indexOf(tipo) >= 0) break;
        obstacles.length = n0; soldiers.length = s0;
        spawn();
      }
      // seis intentos y seguia sin salir nada de la lista: se deja el hueco antes que romper la regla
      if (obstacles.length > n0) {
        const tipo = obstacles[n0].type;
        if (tipo !== 'fuel' && tipo !== 'ola' && solo.indexOf(tipo) < 0) { obstacles.length = n0; soldiers.length = s0; }
      }
    }
    // RALEAR POR TIPO (9/12, `cfg.ralear` { tipo: fraccion que queda }: el CICLO, con cantidades reales — game.js): lo que
    // sale de un tipo raleado se queda con esa probabilidad; si no, hueco
    if (cfg.ralear && obstacles.length > n0) {
      const kq = cfg.ralear[obstacles[n0].type];
      if (kq != null && rnd() > kq) { obstacles.length = n0; soldiers.length = s0; }
    }
    // MENOS AVES (`aves`, 0..1, 23/11): de las bandadas que nacen en el carril se queda esa fraccion; el resto, hueco
    const aves = val('aves', 1) * avesClima();
    if (aves < 1 && obstacles.length > n0 && obstacles[n0].type === 'birds' && rnd() > aves) { obstacles.length = n0; soldiers.length = s0; }
    // LAS AVES DE ADORNO (23/11, el autor: "que haya pajaros tambien por fuera del pasillo, de adorno, para que no se vea
    // tan claro que estan solo en la zona donde nos movemos"): bandadas afuera del carril —mas alla de FLY_X, donde el
    // avion no llega— que no chocan (systems/collision.js `adorno`). Sobre el mar y la tierra, en cualquier fase
    // (…menos en la escolta del A-4C, `soloMar` 'ola': ahi lo que vuela son helicopteros, Harriers y misiles — 5/12)
    if (run.soloMar !== 'ola' && rnd() < AVES_ADORNO_P * avesClima()) {
      const lado = rnd() < 0.5 ? -1 : 1;
      obstacles.push({ type: 'birds', adorno: true, x: lado * (FLY_X + 12 + rnd() * 45), y: spawnY('birds') + rnd() * 18,
        z: SPAWN_Z * (0.75 + rnd() * 0.25), ...rumboAve(), white: rnd() < 0.5, done: false, ph: rnd() * 6.28 });
    }
    plantar(n0);
    // CENSO DE SIEMBRA (sonda de los TRAMOS, QUITAR). Cuenta lo que ENTRA al mundo, por tipo:
    // medir la densidad mirando `obstacles.length` no sirve porque el mundo tambien se vacia por
    // detras — lo que hay en pantalla es la resta de dos caudales, y el tramo gobierna UNO.
    // Se cuenta DESPUES del re-sorteo de `favor`, que es lo que de verdad quedo sembrado.
    for (let i = n0; i < obstacles.length; i++) {
      const t = obstacles[i].type;
      censo.n++; censo.tipos[t] = (censo.tipos[t] || 0) + 1;
    }
    const dens = terrSiembra() === 'coast' ? 0.65 : 1;
    run.nextSpawn = Math.max(34, (52 + rnd() * 42) - run.t * 0.8) * dens * SPAWN_DENS / obst
      / rasante.densidad();   // (RAS_LIBRE: la corrida se adensa hasta que chocas)
  }

  // BOMBARDEO (cualquier mapa, cfg.bombs lo regula desde el menu [M]): bombas que caen del
  // cielo. Chocarlas en el aire mata; al tocar el suelo levantan un HONGO que es un obstaculo
  // mas — meterse en la nube daña (sacude, frena, quema combustible) pero no derriba.
  const bombs = valEst('bombs', cfg.bombs);
  if (bombs > 0) {
    run.nextBomb -= run.spd * dt;
    if (run.nextBomb <= 0) {
      // EL SEA SLUG (28/9, el autor): lo que cae del cielo es el misil de los destructores
      // britanicos usado contra tierra. No cae a plomo como una bomba: viene de un buque lejano en
      // una PICADA — entra en diagonal desde un costado, con poca velocidad vertical, y acelera al
      // bajar. Se sortea DONDE pega (`x` final) y se lo hace venir de lado, asi que la sombra en el
      // suelo sigue diciendo donde cae. Tarda lo mismo que la bomba de antes (~2,2 s).
      tirarSlug(rnd() * SPAWN_X * 2 - SPAWN_X, 130 + rnd() * 90);
      run.nextBomb = (180 + rnd() * 150) / bombs;
    }
  }

  // spawn de soldados (terrenos con tierra) — en grupos que corren
  if (terrSiembra() === 'land' || terrSiembra() === 'coast') {
    const coast = terrSiembra() === 'coast';
    run.nextSoldier -= run.spd * dt;
    if (run.nextSoldier <= 0) {
      // en COSTA nacen cerca de la playa y corren hacia la izquierda (tierra adentro)
      const lane = coast ? shoreAt(run.dist + SPAWN_Z) - SAND_W - 2 - rnd() * 8 : rnd() * 44 - 22;
      squad(lane, SPAWN_Z, 2 + (rnd() * 3 | 0), coast);
      run.nextSoldier = coast ? 26 + rnd() * 34 : 40 + rnd() * 55;
    }
  }
}

// __jetarmado (QUITAR): un caza de frente ARMADO con `n` Sidewinder (1 o 2), a `z` y en el carril
// `x`. Existe por lo mismo que __ola: los cazas salen por sorteo y solo el 45% viene armado, asi
// que ver el tiro de frente por las buenas es esperar dos sorteos seguidos volando.
if (typeof window !== 'undefined') window.__jetarmado = (z, x, n) => {
  const o = { type: 'jet', x: x || 0, y: spawnY('jet'), z: z || SPAWN_Z, ...hpOf('jet'), ...mov('jet', x || 0),
    done: false, ph: 0, aim9: n === 2 ? 2 : 1, acd: 0 };
  obstacles.push(o);
  return JSON.stringify({ z: o.z, x: o.x, y: +o.y.toFixed(1), aim9: o.aim9 });
};

// SONDAS de desarrollo (SPEC_AGUA_OLAS §4) — QUITAR al cerrar el agua.
// __ola: inyecta una ola a SPAWN_Z SALTEANDO el clima y el GAP. Existe porque probar la mecanica
// por las buenas es esperar un sorteo del 4% mientras volas: la ola tardaria minutos en salir y la
// prueba mediria paciencia, no juego.
if (typeof window !== 'undefined') window.__ola = (tipo, alto) => {
  const o = spawnOla(OLA_H[tipo] !== undefined ? tipo : 'marejada', alto);
  return JSON.stringify({ kind: o.kind, z: o.z | 0, h: +o.h.toFixed(2), wz: +o.wz.toFixed(1), brecha: o.gapW ? (o.gapX | 0) : null });
};
// __seaclima: fija el clima del mar resuelto. No es comodidad: el clima sale del cfg de la mision,
// y para probar "en calma no hay olas" habria que arrancar una mision distinta y volar hasta el
// mar — con esto la misma corrida sirve para las dos mitades de la regla.
if (typeof window !== 'undefined') window.__seaclima = c => {
  // escribe las CAUSAS (viento, lluvia, cielo), no el resultado: asi la sonda ejercita climaDe()
  // en vez de saltearla — que es como se escapo el bug de POR LA PATRIA (ver SPEC §9.9).
  if (c === 'storm') { cfg.wind = true; cfg.rain = 1; }
  else if (c === 'breeze') { cfg.wind = true; cfg.rain = 0; if (cfg.sky === 'storm') cfg.sky = 'dusk'; }
  else { cfg.wind = false; cfg.rain = 0; if (cfg.sky === 'storm') cfg.sky = 'dusk'; }
  return climaDe(cfg);
};
// __seaput: coloca el avion en altura (y carril). Es el equivalente de __pset de la PASADA y
// existe por lo mismo: la ventana en la que el avion esta EXACTAMENTE a la altura de la cresta
// dura decimas de segundo, y un ida y vuelta de sondeo ya la deja atras.
if (typeof window !== 'undefined') window.__seaput = (y, x) => {
  plane.y = y;
  if (x !== undefined) plane.x = x;
  plane.vy = 0;
  return JSON.stringify({ y: plane.y, x: plane.x });
};
// __seaclear: barre TODO lo que no sea ola. El mar de POR LA PATRIA trae fragatas, globos, helos y
// cazas, y saltar una ola te sube justo a la altura donde vuelan: sin esto, "se salto la ola y se
// murio" no distingue entre la ola y un globo de barrera, y la prueba acusaria al inocente.
if (typeof window !== 'undefined') window.__seaclear = () => {
  for (let i = obstacles.length - 1; i >= 0; i--) if (obstacles[i].type !== 'ola') obstacles.splice(i, 1);
  return obstacles.length;
};
// QUITAR — EL PASILLO ENTERO, VACIO: obstaculos (olas incluidas), soldados y TODO LO QUE YA ESTA
// EN VUELO hacia el jugador (balas, misiles). Es el hermano mayor de `__seaclear`, que a proposito
// deja las olas y no toca los proyectiles porque a las olas las viene a medir.
//
// Existe para `npm run maniobras` (PLAN_MANIOBRAS_FASES M0): ahi lo que se mide son las CURVAS de
// una pirueta, y para eso el avion tiene que llegar vivo al final de la maniobra sin que nadie lo
// pilotee. Limpiar los obstaculos no alcanzaba — un misil lanzado cinco segundos antes seguia
// viajando y mataba en el medio de la medicion, con un sintoma que no se parece en nada a su
// causa: el reloj de la pirueta clavado en cero y "no termina" (al morir, flight.js deja de correr
// y `movesSystem` no se llama mas).
//
// Los stores se MUTAN (splice/length = 0), nunca se reasignan: convencion 1 de ARQUITECTURA.
// QUITAR — LA VALLA DE EL TEATRO AEREO (PLAN_TEATRO_AEREO TA0). Cuenta las CINCO listas de
// `core/world.js`, que son los cinco contratos de daño del juego. La afirmacion que sostiene todo
// el plan es que una escena entera del teatro —blancos entrando, tiros cruzando, un Fiel volando
// una pirueta— **no mueve ninguno de estos numeros**: no hay daño porque el teatro no esta en las
// listas donde vive el daño. Se mide desde afuera, contando, y no leyendo una bandera adentro.
if (typeof window !== 'undefined') window.__listas = () => JSON.stringify({
  obstacles: obstacles.length, soldiers: soldiers.length,
  bullets: bullets.length, missiles: missiles.length, pmissiles: pmissiles.length,
  // …y LO QUE SE ACREDITA, que es la otra mitad de la misma promesa: un derribo de utileria no
  // suma puntos, ni derribos aereos, ni disparos. La escena se mira; no se juega.
  score: run.score, air: stats.air, shots: stats.shots, hits: stats.hits,
});

if (typeof window !== 'undefined') window.__pasilloLimpio = () => {
  obstacles.length = 0; soldiers.length = 0; estallidos.length = 0;
  bullets.length = 0; missiles.length = 0; pmissiles.length = 0;
  return true;
};
// __sealives / __seapop: las dos sondas del AVISO de la rebelde (F7.2). La primera fija cuantos
// aviones quedan —que es de lo que depende que alguien te avise— y la segunda devuelve los popups
// EN PANTALLA. Se mira el popup y no una variable interna a proposito: el bug de F1 se escapo
// justamente por probar el mecanismo sin mirar nunca lo que ve el jugador. QUITAR.
if (typeof window !== 'undefined') window.__sealives = n => { run.lives = n; run.squad = Math.max(run.squad, n); return run.lives; };
if (typeof window !== 'undefined') window.__seapop = () => {
  const txt = popups.map(p => p.txt).join(' | ');
  popups.length = 0;                     // se vacia al leer: cada consulta mira SU ventana
  return JSON.stringify(txt);
};
// __olaOk: contesta la GUARDA de siembra (distancia minima, tope de olas vivas, niebla). Es lo
// unico que __ola no ejercita, justamente porque la saltea a proposito.
if (typeof window !== 'undefined') window.__olaOk = () => String(olaOk());
// __seadbg: el estado del mar en una linea — la ola viva mas cercana, la altura del avion, el
// margen de roce gastado y el clima resuelto.
if (typeof window !== 'undefined') window.__seadbg = () => {
  let cerca = null;
  for (const o of obstacles) {
    if (o.type !== 'ola') continue;
    if (!cerca || o.z < cerca.z) cerca = o;
  }
  // DONDE SE VE la cresta, en pixeles: es lo que decide si la ola se TELEGRAFIA. Un numero de z
  // no contesta esa pregunta —una ola puede estar cerca y no verse— y a ojo tampoco: medir el
  // brillo del cuadro devuelve el horizonte, que es lo mas claro de la pantalla pase lo que pase.
  let vista = null;
  if (cerca) {
    const base = proj(plane.x, 0, cerca.z);
    const cima = proj(plane.x, olaBump(cerca, plane.x - cerca.x, 0), cerca.z);
    vista = { y: +cima.y.toFixed(1), alto: +(base.y - cima.y).toFixed(1) };
  }
  return JSON.stringify({
    ola: cerca ? { tipo: cerca.kind, z: +cerca.z.toFixed(1), h: +cerca.h.toFixed(2),
                   x: +(cerca.x || 0).toFixed(1), hw: cerca.hw || null, rompio: !!cerca.breakT,
                   brecha: cerca.gapW ? +cerca.gapX.toFixed(1) : null } : null,
    vista,
    olas: obstacles.filter(o => o.type === 'ola').length,
    y: +plane.y.toFixed(2), x: +plane.x.toFixed(1),
    scrapeT: +run.scrapeT.toFixed(3), limite: +scrapeLimit(run.spd, run.boost).toFixed(3),
    clima: climaDe(cfg), niebla: inBank(), spd: run.spd | 0,
    dist: run.dist | 0, sorteos: sondaSpawns, sembradas: sondaOlas,
  });
};

// __trclear / __trcount: el CENSO de siembra de los TRAMOS (QUITAR al cerrar el item). Se pone en
// cero, se vuela un rato, y se pregunta que nacio: con eso el fixture compara densidades entre
// tramos y comprueba que `bidones: false` y `favor` hacen lo que dicen.
if (typeof window !== 'undefined') window.__trclear = () => { censo = { n: 0, tipos: {} }; return true; };
if (typeof window !== 'undefined') window.__trcount = () => JSON.stringify(censo);

// __olacosta: siembra la rompiente de la COSTA y devuelve donde quedo y donde esta la orilla. La
// probabilidad real (OLA_COSTA_P sobre las siembras) tardaria kilometros en dar una: lo que hay
// que poder medir es que ROMPA DONDE CORRESPONDE, no el sorteo.
if (typeof window !== 'undefined') window.__olacosta = () => {
  const o = rompienteCostera();
  return JSON.stringify({ x: +o.x.toFixed(1), orilla: +spawnShore().toFixed(1), hw: o.hw, kind: o.kind });
};

// SONDA (23/11): cuantas bandadas hay en el mundo, en el carril y de adorno
if (typeof window !== 'undefined') window.__aves = () => JSON.stringify(obstacles.filter(o => o.type === 'birds').reduce((a, o) => { a[o.adorno ? 'adorno' : 'carril']++; return a; }, { carril: 0, adorno: 0 }));
