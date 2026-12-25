// RENDER DEL MUNDO: mar, tierra, cielo bajo (la turba y la pista), la malla de puntos del oleaje,
// la estela, los obstaculos y la barcaza objetivo acercandose en el horizonte.
//
// Todo se dibuja en coordenadas de mundo proyectadas (proj); el orquestador (draw en game.js) ya
// dejo aplicados los transforms de camara/roll/zoom antes de llamar aca. El cielo alto (degradado,
// sol, nubes, islas) y los loops de entidades del jugador siguen inline en el orquestador.

import { upgrade } from '../core/upgrade.js';
import { clima, enLasIslas } from './climas_nuevos.js';
import { MAR, marNuevoListo, pintaMarNuevo, alturaMarNuevo, cuantoFondo, aguaAdelante } from './mar_nuevo.js';
import { sombraVolador } from './sombras.js';
import { dibujarFauna } from './fauna.js';
import { luz } from './brillo.js';
import { ctx, px, pxFino, W, H, HOR, F, PZ, SC, KSC } from './ctx.js';
import { theme, applyTheme } from './theme.js';
import { caraOla, labioOla, tonoCara, fondoCara } from './ola_cara.js';
import { proa } from '../core/fragata.js';
import { fogonazos, REAL, elementoNuevo, dibujaEstirado, dibujaTrinchera, alPieDelCasco, luzDeTope } from './elementos_nuevos.js';
import { banderaDeCampo, banderaDeTecho, banderaDeBase, banderaNaval, banderaDelBlanco } from './banderas.js';   // (22/12, UPGRADE)
import { vidaNueva, bandadaCerca, barcoLejos } from './vida_nueva.js';
import { upgrade as upg_ } from '../core/upgrade.js';
import { aguaNueva, penacho, TONOS, tonosDelClima } from './salpicadura.js';
import { rocio } from './rocio.js';   // (11/12: la salpicadura en puntos)
import { OLA_CARA } from '../data/ola_cara.js';
import { AGUA_DET, ORILLA, PLAYA_PUERTO } from '../data/agua_detalle.js';   // (11/12: rayitas de viento y vetas de espuma)   // (11/12: la cara de la ola, columna por columna)
import * as veg from './vegetacion.js';
import * as soldierArt from './soldiers.js';
import { buqueTx } from '../core/i18n.js';
import { etiqueta } from './marcas.js';
import { cam, cfg, S, plane } from '../core/state.js';
import { origenHaz, pasoHaz, haz, HAZ } from '../core/haz_radar.js';
import { blanco as blancoHaz } from '../core/blanco.js';
import { run } from '../core/run.js';
import { alfaVida } from '../core/vidaBarra.js';
import { wake, obstacles, soldiers, missiles } from '../core/world.js';
import { proj, projEn, piques } from '../core/fx.js';
import { drawLiviano, drawFuegoMeteoro } from './estallido_avion.js';
import { explotaPix, ondaNueva, columnaHumo, pedazoFino, explosionNueva } from './explosion_nueva.js';   // (23/12, UPGRADE)
import { radarP } from '../core/radarPropio.js';   // el radar propio: la cuña solo con eco (15/10)
import { hzWorld, tiltFade } from '../core/horizon.js';
import { bendW, paredH } from '../core/zigzag.js';
import { gigNueva, filoGigante, pintaGigante, gigantesADibujar } from './ola_gigante.js';
import { setAntesPared, mez } from './paredes.js';
import { recorteDetras, soltarRecorte, techoCol, techoTerreno, hayTerrenoFijo } from './oclusion.js';
import { TIERRA, BASE, tierraLista, hayTierraALaVista } from './tierra_nueva.js';
import { drawColinas, colinasPintadas, setMataLoma, pastoFade, setAntesRebanada } from './colinas.js';   // las lomadas de afuera del carril (30/9)
import { drawTrozo } from './avion_roto.js';
import { eyeccionNueva, dibujaEyectado, dibujaAsiento } from './eyeccion_nueva.js';
import { drawPieza } from './piezas_avion.js';   // (23/12, UPGRADE: las partes de cada avion)
import { drawDerribado, drawEstacionado } from './squad.js';   // el avion propio que se pierde (16/10)
// EL MAR VIVE EN core/sea.js — puro, sin canvas ni stores — porque la colision de las olas tiene
// que evaluar la MISMA superficie que se dibuja, y un sistema no puede importar del render.
import { seaH as seaBase, seaHFila, topeFila, topeOla, seaHConFila, olaBump, climaDe, resaca } from '../core/sea.js';
// EL RELIEVE (T3): hermano de core/sea.js. Lo que levanta el pasto y las estructuras aca es lo
// mismo que decide el choque contra el suelo en systems/flight.js.
import { tierraH, tierraPend, hayRelieve, pedreroAt, turbalAt, ruido } from '../core/tierra.js';
// LA GEOGRAFIA (PLAN_GEOGRAFIA G1): el suelo por tramos. Sin geografia, cada pregunta de ahi
// contesta lo que contestaba cfg.terrain — y aca, ademas, ni se hace: ver `geoOn` en drawSea.
import { geoActiva, sueloEn, orillaS, ladoEn, playaCerca, playaClase, alturaSuelo, escalaRelieve, bajioFila, bajioEn,
  esTierraEn, geo, geoExterna } from '../core/geografia.js';
import { P, LAND, CLAND, SKY_ASTRO, RADAR_VERDE } from '../data/palette.js';
import { estampaAro, espesorAro, haloAro } from './aro_pieza.js';   // (23/12: los aros, piezas con volumen)
import { ARO_COL, ARO_DORADO, ARO_TELA } from '../data/vientos.js';   // (5/12: los aros de DESTREZA — tipos y colores)
import { luzDelCielo } from './borde.js';   // (6/12: el brillo del sol de los aviones, en los recortes de lona)
import { CHUNK_LIFE, ONDA_T, ONDA_R, EYEC_ASIENTO_T } from '../data/despiece.js';
import { drawParte, yawDe, colorDe } from './partes.js';
import { OLA_GIGANTE, ALA_PX, FOG_LINTERNA, RADIOSONDA } from '../data/tuning.js';
import { MAR_HONDO, MAR_GRANO, OLA_CRESTA, ESPUMA_VAR, MAR_LEJOS, PIQUE, SHIP_UH, SHIP_DECK, SHORE_X, shoreAt, SAND_W, portJut, PORT_AMP, PORT_FOAM, FLY_X, FLY_TOP, RADAR_ALT, SHIP_H, SPAWN_Z, VEIL_MAX, OLA_WZ, RESACA_MAX, SEA_FOAM_TH, SUN_GLINT_HALF, RADAR_MARCO_LIBRE, RADAR_MARCO_LLENO, RADAR_MARCO_LINEAS, TIERRA_LUZ, TIERRA_AMP, KELP_W, KELP_A,
  ALAMBRE_CADA, ALAMBRE_POSTE, ALAMBRE_H, MOJADO_A, CHARCO_P, CHARCO_H, PASTO_LEAN, PASTO_ONDA, PASTO_V, PASTO_KX, PASTO_KZ, PASTO_ACOSTAR, RACHA_N, RACHA_T, RACHA_A, ESTELA_ABRE, ESTELA_EDAD, CANTO_AGUA, ESTELA_TURBO, ESTELA_TURBO_A } from '../data/tuning.js';
import { RUNWAYS, PORT_H } from '../data/runways.js';
import { NOCHE } from '../data/noche.js';
import { formationSlots, puestoFormacion } from '../core/squad.js';
import { PLANE_SCALE, navPrev } from './plane.js';
import { SHIP_CLASS } from '../data/ships.js';
import { vistoEnElCasco } from './incendio.js';
import { edificioNuevo, dibujaEdificio, giroDe, restoNuevo } from './edificios_nuevos.js';
import { hitbox, aEscala, partes, planeBox, hullReach, HULL_Y, SOLDIER, globoY, POSTE, radioPartes } from '../core/hitbox.js';
import { inBank, fogVis, fogTop, fogFade, alfaCielo } from '../systems/fog.js';
import { mvTight } from '../data/moves.js';
import * as boomArt from './boom.js';
import { drawColumna, PAL_AGUA, PAL_TIERRA } from './columna.js';
import { fuegoNuevo, dibujaImpactos, salpicaTierra } from './fuego_nuevo.js';
import { bombaDeArriba, slugNuevo } from './municion_nueva.js';
import * as blastArt from './blast.js';
import * as enemyArt from './enemies.js';
import { poseJet, finHarrier } from './aviones_nuevos.js';
import { contraluz } from './enemies.js';
import * as momentum from '../legacy/momentum.js';
import * as momRender from '../legacy/momentum_render.js';
// R3 — EL HANDOFF. La escala aparente sale de la camara del CLIMAX (una sola definicion, ver
// three-arena) y la distancia del corte, de la data de la PASADA. El pasillo no inventa ningun
// tamaño: dibuja el buque a la distancia a la que el jugador REALMENTE esta.
import { pxPerM, shipBeamM, shipTopM, SHIP_LEN } from '../systems/three-arena.js';
import { ENTRY_D, LANE_PARALLAX } from '../data/pasada.js';

let caraGlobo = 0;   // la proxima carita de los globos del tutorial (ver el globo de practica, mas abajo)

// ---- SUELO CON GRADIENTE (tierra/costa) ----
// Antes el piso eran TRES bandas planas con cortes duros (f<0.28/0.6) y se veia artificial.
// Ahora el color se INTERPOLA por fila entre lejos/medio/cerca → un degradado continuo, y encima
// van el moteado (manchas ancladas al mundo) y la bruma de distancia.
const hex2rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function mkStops(pal) { return { far: hex2rgb(pal.far), mid: hex2rgb(pal.mid), near: hex2rgb(pal.near) }; }
/** color del suelo a profundidad f (0=horizonte, 1=primer plano), como string css */
/** Un 'rgb(r,g,b)' multiplicado (la turba de la base: el tono del campo con su vaiven, ver portRow). */
const mulRgb = (c, k) => c.replace(/\d+/g, v => Math.min(255, Math.round(v * k)));
function groundCol(st, f) {
  const [a, b, t] = f < 0.5 ? [st.far, st.mid, f / 0.5] : [st.mid, st.near, (f - 0.5) / 0.5];
  return 'rgb(' + (a[0] + (b[0] - a[0]) * t | 0) + ',' + (a[1] + (b[1] - a[1]) * t | 0) + ',' + (a[2] + (b[2] - a[2]) * t | 0) + ')';
}
// EL AGUA DE BASE, TAMBIEN EN DEGRADADO (2/10: "renglones completamente horizontales y rectos, que
// quedan estaticos mientras se vuela"). Eran tres tonos con corte duro en f = 0,22 y 0,5 —el mismo
// error que el suelo ya habia corregido (arriba)— y como `f` es la fila de pantalla, los dos cortes
// eran dos rayas clavadas en el vidrio. Mismos tres tonos, ahora interpolados por fila. Igual la
// arena de la playa (corte en 0,4) y la roca del acantilado.
let palAgua = null, AGUA_ST = null;
/** EL UMBRAL DE LA PISTA (11/12, data/agua_detalle.js PLAYA_PUERTO): antes del fin, franjas blancas longitudinales y la
 *  barra; despues del fin, la zona pavimentada oscura con chevrones amarillos que apuntan a la pista. Recortado a [x0,x1). */
function umbralPista(y, wz, k, x0, x1, R, a, b) {
  const PP = PLAYA_PUERTO, fin = cfg.coast - PORT_AMP - PP.PISTA_FIN, d = fin - wz;   // d > 0: sobre la pista
  const sxDe = xw => W / 2 + (xw - cam.x) * k + ZB;
  const tramo = (xa, xb, c, al = 1) => { const p0 = Math.max(xa, x0), p1 = Math.min(xb, x1); if (p1 > p0) { ctx.globalAlpha = al; ctx.fillStyle = c; ctx.fillRect(p0, y, p1 - p0, 1); ctx.globalAlpha = 1; } };
  if (d > 0) {
    if (d < PP.BARRA) { tramo(a, b, '#d8dcd6', 0.85); return; }                       // la barra del umbral
    if (d >= PP.UMBRAL_DESDE && d < PP.UMBRAL_DESDE + PP.UMBRAL_LARGO) {              // las franjas (teclas de piano)
      const hw = R.hw, paso = (hw - 1) / PP.FRANJAS, ancho = paso * 0.55;
      for (let i = 0; i < PP.FRANJAS; i++) for (const s of [-1, 1]) {
        const c0 = s * (1 + i * paso + paso * 0.2), c1 = c0 + s * ancho;
        tramo(sxDe(Math.min(c0, c1)), sxDe(Math.max(c0, c1)), '#d8dcd6', 0.8);
      }
    }
    return;
  }
  if (-d >= PP.PAD) return;
  // LA ZONA DE PARADA: pavimento mas oscuro del mismo ancho, con chevrones que se abren alejandose de la pista
  tramo(a, b, mez(R.surf, '#1c2022', 0.35));
  const e = (-d) % PP.CHEVRON, off = e / PP.CHEVRON * R.hw;                                // la V: el vertice en el eje
  if (off < R.hw - 0.3) for (const s of [-1, 1]) {
    const c = s * off, w2 = PP.CHEVRON_W * 0.5 + 0.15;
    tramo(sxDe(c - w2), sxDe(c + w2), '#c9a63e', 0.75);
  }
}
const PLAYA_MAX = PLAYA_PUERTO.ANCHO + PLAYA_PUERTO.ANCHO_VA;
/** LA PLAYA DEL PUERTO (11/12, data/agua_detalle.js PLAYA_PUERTO): un paso (PORT_STEP px) de la franja entre el campo y el
 *  agua. `u` 0 en el agua .. 1 contra el pasto. Arena mojada abajo, seca y con canto rodado arriba; piedras fijas al mundo. */
function playaPuerto(sx, y, u, xw, wz) {
  const PP = PLAYA_PUERTO;
  px(sx, y, PORT_STEP, 1, u < 0.35 ? mez(PP.MOJADA, PP.ARENA, u / 0.35) : mez(PP.ARENA, PP.SECA, (u - 0.35) / 0.65));
  const h = hash2(Math.floor(xw * 2.2), Math.floor(wz * 2.6));
  if (u > 0.25 && h < PP.PIEDRA_P * Math.min(1, u * 1.4)) {
    ctx.globalAlpha = 0.85;
    px(sx + (h * 7 % 1) * (PORT_STEP - 1), y, 1 + (h < PP.PIEDRA_P * 0.3 ? 1 : 0), 1, h < PP.PIEDRA_P * 0.5 ? PP.PIEDRA_CLARA : PP.PIEDRA_OSC);
    ctx.globalAlpha = 1;
  }
}
/** LA ORILLA VIVA (11/12, data/agua_detalle.js ORILLA): un paso (PORT_STEP px) de la rompiente del puerto. `d` 0 en la
 *  roca .. 1 mar adentro; `xw`, `wz` en el mundo (huecos fijos al mundo). Sobre el agua ya pintada de la fila. */
function orillaViva(sx, y, d, xw, wz) {
  const O = ORILLA, t = run.t;
  if (d < O.MOJADO_ANCHO) { ctx.globalAlpha = O.MOJADO_A; px(sx, y, PORT_STEP, 1, O.MOJADO); }
  const frente = O.FRENTE + O.FRENTE_VA * Math.sin(t * O.FRENTE_VEL + xw * 0.045);
  const hueco = hash2(Math.floor(xw * 1.3), Math.floor(wz * 1.6)) < O.HUECOS;
  let a = 0, c = P.foam;
  if (d < frente) {                                   // el lavado contra las rocas
    const k = 1 - d / Math.max(0.01, frente);
    a = hueco ? O.LAVADO_A * 0.35 : O.LAVADO_A * (0.45 + 0.55 * k);
    if (k > 0.7 && !hueco) c = theme.water.spark;
  } else {
    const fase = d * O.LINEAS + t * O.VEL * O.LINEAS + Math.sin(xw * 0.07 + d * 3) * 0.12;
    const fr = fase - Math.floor(fase);
    if (fr < O.LINEA_ANCHO && !hueco) a = O.LINEA_A * (1 - d * 0.6) * (1 - fr / O.LINEA_ANCHO * 0.5);   // la linea que viene
    else a = hueco ? 0 : O.VELO_A * (1 - d);          // la espuma rala entre lineas
  }
  if (a > 0.02) { ctx.globalAlpha = Math.min(1, a); px(sx, y, PORT_STEP, 1, c); }
  ctx.globalAlpha = 1;
}
function aguaCol(f) {
  if (theme.water !== palAgua) { palAgua = theme.water; AGUA_ST = [hex2rgb(palAgua.base0), hex2rgb(palAgua.base1), hex2rgb(palAgua.base2)]; }
  const [a, b, t] = f < 0.36 ? [AGUA_ST[0], AGUA_ST[1], (f - 0.1) / 0.26] : [AGUA_ST[1], AGUA_ST[2], (f - 0.36) / 0.4];
  const u = t <= 0 ? 0 : t >= 1 ? 1 : t;
  return 'rgb(' + (a[0] + (b[0] - a[0]) * u | 0) + ',' + (a[1] + (b[1] - a[1]) * u | 0) + ',' + (a[2] + (b[2] - a[2]) * u | 0) + ')';
}
const arenaCol = f => mez('#7d7154', '#8f8163', (f - 0.3) / 0.2);
// LA RAMPA DE LA SUPERFICIE (2/10): los puntos del mar se pintaban con tres colores segun la altura
// (deep / mid / crest, cortes en 0,42 y 0,72); ahora OLA_TONOS tonos de valle a cresta, por clima.
const OLA_TONOS = 8;
let palOla = null, RAMPA_OLA = null;
function rampaOla() {
  if (theme.water !== palOla) {
    palOla = theme.water;
    const w = palOla;
    RAMPA_OLA = Array.from({ length: OLA_TONOS }, (_, i) => {
      const t = (i + 0.5) / OLA_TONOS;
      return t < 0.5 ? mez(w.deep, w.mid, t / 0.5) : mez(w.mid, w.crest, (t - 0.5) / 0.5);
    });
  }
  return RAMPA_OLA;
}
/** MOTEADO: manchas claras/oscuras ancladas al MUNDO (banda de 6 unidades en wz + posicion x por
 *  hash) → parches irregulares que scrollean con el terreno, no ruido que titila. */
function groundMottle(y, wz, k, xEnd, cx = cam.x) {
  // MANCHAS REDONDAS, no franjas (el autor, 4/10: "no quiero que se vea cuadrado"): cada mancha
  // abarca varias filas y su ancho en ESTA fila sale de una elipse (angosta arriba y abajo, ancha al
  // medio). Antes cada fila pintaba una tira de ancho fijo y el suelo se leia en renglones.
  const band = Math.floor(wz / 6), u = (wz / 6 - band) * 2 - 1;      // -1..1 dentro de la banda
  const forma = Math.sqrt(Math.max(0, 1 - u * u));
  if (forma > 0.05) for (let i = 0; i < 5; i++) {
    const h1 = hash2(band, i * 131);
    if (h1 < 0.45) continue;
    const wxP = (hash2(band, i * 131 + 7) * 2 - 1) * 330;
    const wP = (6 + h1 * 14) * k * forma * (0.85 + 0.15 * hash2(band, i * 131 + Math.floor(wz * 3)));
    const sxP = W / 2 + (wxP - cx) * k + ZB - wP / 2;
    if (sxP + wP < -70 || sxP > xEnd) continue;
    ctx.globalAlpha = 0.08 + h1 * 0.05;
    px(sxP, y, Math.min(wP, xEnd - sxP), 1, h1 > 0.72 ? '#0a0c08' : '#f4eede');
  }
  // EL GRANO, como el del mar (el autor: "algo similar a lo del mar con tonalidades mas similares"):
  // motas de un pixel apenas mas claras u oscuras, fijas en el MUNDO — se mueven con el suelo y no
  // titilan. Pocas por fila y con alfa bajo: textura, no ruido.
  const iz = Math.floor(wz * 2.3);
  const n = Math.min(26, Math.max(4, (W / (k * 2.2)) | 0));
  for (let i = 0; i < n; i++) {
    const h = hash2(iz, i * 977 + 13);
    if (h < 0.5) continue;
    const wx = cx + ((hash2(iz, i * 977 + 29) * 2 - 1) * (W / 2 + 40)) / k;
    const sx = W / 2 + (wx - cx) * k + ZB;
    if (sx > xEnd) continue;
    ctx.globalAlpha = 0.12 + (h - 0.5) * 0.16;
    px(sx, y, Math.max(1, Math.min(3, k * 0.2)), 1, h > 0.78 ? '#f4eede' : '#0a0c08');   // GRANO: nunca un cuadrado
  }
  ctx.globalAlpha = 1;
}
/** BRUMA de distancia: las filas pegadas al horizonte se lavan hacia el tono del cielo. */
function groundHaze(y, f, w2) {
  if (f > 0.45) return;
  ctx.globalAlpha = (0.45 - f) * 0.75;
  px(-70, y, w2, 1, theme.sky.horizon);
  ctx.globalAlpha = 1;
}

// ALTURA DE FILA del raster de suelo y mar. El mundo se dibuja en filas horizontales de 1 px, y
// con el HORIZONTE GIRATORIO el canvas rota: cada fila pasa a ser un rectangulo INCLINADO, y el
// antialias de sus bordes deja una COSTURA de medio pixel entre fila y fila. Por esas costuras se
// ve lo que hay debajo del mar, que es la IMAGEN DE FONDO del clima — y como la de atardecer es un
// desierto, el agua se llenaba de una rejilla naranja al doblar.
//
// (Es la misma familia de problema que CAM_ZOOMS en game.js, donde escalar el raster partia el mar
// en tiras. Rotar lo parte en diagonal.)
//
// La solucion es que las filas SE PISEN 1 px. Solo vale para las filas OPACAS de base: las
// translucidas —surcos, bruma— no pueden solaparse, porque el solape se pintaria dos veces y la
// costura volveria, ahora en oscuro.
let rowH = 1;
// EL CORRIMIENTO DEL CARRIL de la fila que se esta pintando, YA EN PIXELES (zigzag Z1).
//
// Es hermana exacta de `rowH`: se pone una vez por fila y la leen los ayudantes que pintan esa
// fila. Se hace asi —y no pasandola por parametro a los seis ayudantes— porque este archivo ya
// tiene ese patron andando y porque deshacerlo es borrar los `+ ZB`, sin tocar ninguna firma.
//
// Los puntos del mar, los matojos, las rachas y TODOS los sprites no estan aca: esos pasan por
// proj(), que ya doblo. Lo que queda para ZB es lo que se dibuja por FILA con una cuenta propia:
// la pista, el moteado, los turbales, el kelp y los filos de la costa.
//
// Con el zigzag apagado vale 0 y cada `+ ZB` es `+ 0` — la cuenta de siempre, bit a bit.
let ZB = 0;

// FILAS DE MAS, POR DEBAJO DEL BORDE DE LA PANTALLA. Con el mundo girado, la esquina de abajo deja
// de estar tapada por el borde: el raster se acaba en H y aparece el CORTE del terreno, un borde
// recto con el vacio del otro lado. Antes eso se tapaba con un rectangulo de UN color plano, y ahi
// estaba el problema: en TIERRA pintaba tierra y en el resto agua, asi que en COSTA —donde la fila
// es mitad arena y mitad mar— siempre quedaba mal de un lado, y el corte se veia igual.
//
// La solucion no es tapar sino SEGUIR DIBUJANDO: son las mismas filas, con la misma geometria, un
// poco mas abajo. Suelo que en realidad esta ahi (mas cerca de la camara), solo que fuera de cuadro
// con el mundo derecho. Cada modo —mar, tierra, costa, puerto— se continua solo, sin casos nuevos.
//
// 150 sale de la geometria del giro: rotando alrededor del centro, la esquina mas lejana queda a
// hypot(W/2, H/2) = 275 px, o sea 140 px por debajo de H. Con 150 sobran 10.
const UNDER = 150;
/** Hasta que fila hay que dibujar. Solo se estira con el mundo girado: derecho no cambia nada. */
const rowEnd = () => hzWorld() ? H + UNDER : H;

// opacidad de los cuadrados del mar 2D (perilla global). Vivia en el bloque de three.js por
// vecindad historica, pero es del render 2D.
const SEA_ALPHA2D = 0.6;

// campo de altura de la superficie para la malla de puntos (ondas superpuestas). Es del RENDER
// del mar; el vuelo tiene su propio nivel de ola para el roce (waveNow, en systems/flight.js).
// campo de altura de la superficie para la malla de puntos (ondas superpuestas)
/** El campo de altura del mar, ya en `core/sea.js` — acá queda el ENVOLTORIO que le pone el reloj.
 *
 *  Se mudó porque la colisión de las olas tiene que evaluar la MISMA superficie que el render, y
 *  un sistema no puede importar del render. Este envoltorio existe (en vez de exportar la de core
 *  directamente) porque `world.seaH` se pasa POR REFERENCIA a los mundos 3D —
 *  `world3D.frame({ seaH: world.seaH })` — y allá se la llama con dos argumentos: cambiarle la
 *  firma en el lugar equivocado los dejaba con `t` undefined y el mar 3D plano. Ver SPEC §9.1. */
export const seaH = (wx, wz) => seaBase(wx, wz, run.t, climaDe(cfg));

// paso en pixeles con el que se recorre la fila en la franja de orilla del puerto. 3px basta:
// la orilla es una curva suave y a menos de eso solo se gastan evaluaciones de seno.
const PORT_STEP = 3;
// LO QUE SE INCLINA UN HELICOPTERO al patrullar de costado (rad, a su velocidad maxima): ~10°
const HELO_INCLINA = 0.17;

/** Un TRAMO horizontal de la base de despegue: suelo + pista con sus marcas. Recibe el tramo
 *  [x0,x1) porque en la franja de orilla la fila sale cortada en pedazos.
 *  El ESTILO sale de data/runways.js (cfg.runway): cambia el suelo, la superficie y las marcas.
 *  `f` es la profundidad normalizada de la fila (0 horizonte, 1 primer plano) — la usa el suelo
 *  de PASTO, que es el mismo degradado del mapa de TIERRA. */
function portRow(y, wz, k, x0, x1, f) {
  if (x1 <= x0) return;
  const R = RUNWAYS[cfg.runway] || RUNWAYS[0];
  // --- SUELO ---
  if (R.ground === 'land') {          // PASTO: el mismo campo del mapa de TIERRA, sin base
    px(x0, y, x1 - x0, rowH, groundCol(LAND_ST, f));
    groundMottle(y, wz, k, x1);
    return;                           // no hay franja de pista: se despega del campo
  }
  if (R.ground === 'asphalt') {       // ASFALTO de lado a lado: plataforma, sin banquina
    px(x0, y, x1 - x0, rowH, R.surf);
    ctx.globalAlpha = 0.16;           // juntas de las losas, cada 12 unidades
    if (Math.floor(wz / 12) % 4 === 0) px(x0, y, x1 - x0, 1, '#0a0d10');
    ctx.globalAlpha = 1;
    return;
  }
  // TURBA MALVINENSE, en DEGRADE: eran tres tonos con corte duro segun la fila, y el campo de la base
  // se leia en franjas horizontales ("en la pista lo mismo", el autor 4/10). Los mismos tres tonos,
  // ahora interpolados, y encima las manchas redondas y el grano del campo (groundMottle).
  // (17/12, el autor via DEMO: "el pasto de la pista es verde y las lomas de arriba de otro color; el corte se nota"): los
  // tres tonos eran FIJOS (#323a2b…), una turba verde oscura en todos los climas, mientras las lomas y el campo de despues de
  // la base salen del TEMA (theme.land, que cambia con el cielo). Ahora la turba de la base es el mismo degradado del campo
  // (groundCol, como el suelo 'land') y el vaiven de tono de antes queda encima, ±7 %: un solo suelo, sin costura
  const vl = Math.max(-1, Math.min(1, (Math.sin(wz * 0.22) + Math.sin(wz * 0.07)) / 1.6));
  px(x0, y, x1 - x0, rowH, mulRgb(groundCol(LAND_ST, f), 1 + vl * 0.07));
  // (SIN el grano de groundMottle: en la base, de cerca, las motas se estiraban con el paralaje y se
  // leia LLUVIA — el autor, 4/10. El campo de la base lleva matojos y matas: ver drawBaseVeg)
  // --- PISTA --- solo se pinta la parte del tramo que le toca (recorte contra [x0,x1))
  const a = W / 2 + (-R.hw - cam.x) * k + ZB, b = W / 2 + (R.hw - cam.x) * k + ZB;
  // (11/12, el autor: "tiene sentido que la pista este sobre el agua?"): la pista termina PISTA_FIN m antes de la orilla mas
  // adentro (donde ya terminaban las luces, LUCES_PISTA); de ahi al agua es campo y playa
  const pistaSigue = !PLAYA_PUERTO.ON || wz < cfg.coast - PORT_AMP - PLAYA_PUERTO.PISTA_FIN;
  const ra = Math.max(a, x0), rb = pistaSigue ? Math.min(b, x1) : ra;
  const bw = Math.max(1, 0.5 * k);
  if (rb > ra) {
    // (los bordes con decimales, como la linea: redondeados al pixel salian en escalera — 18/10)
    ctx.fillStyle = R.surf; ctx.fillRect(ra, y, rb - ra, 1);
    asfaltoPista(y, wz, k, ra, rb, R);
    if (R.center === 'amarilla') {                                    // la linea AMARILLA continua (BAM Malvinas)
      // SIN ESCALONES Y SIN ENGORDAR (18/10, el autor: "la pista se ve fea, mas que nada la linea
      // amarilla"): iba fila por fila redondeada al pixel, y al correrse el avion de costado salia en
      // escalera; y su ancho crecia sin techo, asi que debajo de la camara era una barra gorda. Ahora la
      // x va con decimales (el borde se suaviza solo), mas angosta, con techo, y un amarillo mas gastado.
      const lw = Math.min(5, Math.max(0.8, 0.2 * k)), ex = W / 2 + (0 - cam.x) * k + ZB - lw / 2;
      if (ex >= x0 && ex + lw <= x1) {
        ctx.globalAlpha = 0.85; ctx.fillStyle = '#c9a63e'; ctx.fillRect(ex, y, lw, 1); ctx.globalAlpha = 1;
      }
    } else if (R.center && Math.floor(wz / 9) % 2 === 0) {           // eje discontinuo
      const ex = W / 2 + (0 - cam.x) * k + ZB - bw / 2;
      if (ex >= x0 && ex + bw <= x1) px(ex, y, bw, 1, '#9aa39b');
    }
    // FRENADAS: dos pares de manchas oscuras a los lados del eje, la marca de las ruedas al tocar.
    // Cada 24 unidades y de 3.5 de largo — se leen como huellas repetidas, no como rayado parejo.
    // (25/11) A LA TROCHA DEL AVION y como una frenada de verdad: negra al tocar y se va lavando a lo largo, con un serpenteo
    const fz = ((wz % 24) + 24) % 24;
    if (R.skid && fz < 9) {
      const u = fz / 9, wob = Math.sin(wz * 0.7) * 0.06;
      ctx.globalAlpha = 0.42 * (1 - u) * (1 - u);
      ctx.fillStyle = '#14181a';
      for (const s2 of [-1, 1]) {
        const c2 = s2 * trocha + wob, xa = W / 2 + (c2 - rueda / 2 - cam.x) * k + ZB, wk = Math.max(0.6, rueda * k);
        if (xa >= x0 && xa + wk <= x1) ctx.fillRect(xa, y, wk, 1);
      }
      ctx.globalAlpha = 1;
    }
  }
  if (R.umbral && PLAYA_PUERTO.ON) umbralPista(y, wz, k, x0, x1, R, a, b);
  if (R.edge && pistaSigue && Math.floor(wz / 14) % 2 === 0) {      // balizas del borde de pista
    if (a - bw >= x0 && a <= x1) px(a - bw, y, bw, 1, P.accent);
    if (b >= x0 && b + bw <= x1) px(b, y, bw, 1, P.accent);
  }
}

// LA TEXTURA DE LA PISTA (25/11, el autor: "mejorar la pista del aeropuerto con textura de asfalto e irregularidades para
// darle la sensacion de velocidad y avance"). Todo va ATADO AL MUNDO (wx, wz), asi que corre hacia la camara con el
// avance: juntas de losas de lado a lado, parches de reparacion, fisuras y grano. Lo que en una fila lejana cubre mas
// mundo que su propio tamaño se apaga (dzFila), para que a lo lejos no haga moire ni titile.
//   JUNTA      cada cuantos m una junta transversal, y su ancho (m)
//   PARCHE     celda de los parches (m de costado x m de largo) y la chance de que una celda tenga uno
//   FISURA     celda de las fisuras (m x m) y su chance; GRANO cada cuantos m una fila de piedritas, cuantas por m y su tamaño
//   RODADA     las dos bandas gastadas por las ruedas, a ± X m del eje, de ancho W
const ASF = { JUNTA: 12, JUNTA_W: 0.22, PARCHE_X: 3.5, PARCHE_Z: 6, PARCHE_P: 0.26, FISURA_X: 2.5, FISURA_Z: 9, FISURA_P: 0.18,
  GRANO: 0.3, GRANO_N: 0.9, GRANO_T: 0.1, RODADA_X: 2.6, RODADA_W: 1.6 };
const ASF_OSC = '#24292c', ASF_CLARO = '#8a9094';
// EL ANCHO DE LAS RUEDAS (25/11, el autor: "el ancho de las frenadas no es el de los aviones"): las rodadas y las frenadas
// van a la trocha del tren principal DEL AVION QUE VOLAS, medida en su hoja tren.png (pixeles de cuadro del centro al
// medio de cada rueda; los helicopteros no tienen tren y quedan con el de siempre). En metros de mundo: los pixeles del
// cuadro / px de la hoja × escala × PLANE_SCALE / (F / PZ) — lo mismo que mide el avion dibujado a la profundidad de juego.
const TROCHA = { sky: 6, a4q: 6, a4c: 6, dagger: 7, supere: 7.5, mirage: 7.5, pampa: 5, herc: 8, pucara: 12, mb339: 7, neptune: 19.5,
  learjet: 7, citation: 8.5, merlin: 12.5, mu2: 5, aerostar: 10, commander: 11, guarani: 21, t34c: 8.5, skyvan: 9 };
let trocha = 0.55, rueda = 0.16;
/** El avion que vuela (data/planes.js): de el salen la trocha y el ancho de la goma. Lo llama el orquestador. */
export function setPistaAvion(pl) {
  if (!pl) return;
  const t = TROCHA[pl.key] ?? 6;
  trocha = t / (pl.px || 1) * (pl.escala || 1) * PLANE_SCALE / (F / PZ);
  rueda = Math.max(0.12, trocha * 0.28);
}
// EL SOL SOBRE EL ASFALTO (25/11, el autor: "quiza el brillo del sol deberia rebotar contra la pista"): con el astro a la
// vista, una columna de luz tibia en el eje del cuadro (donde esta el sol), fuerte a lo lejos —el asfalto rebota a angulo
// rasante— y apagandose hacia vos. Y las SOMBRAS de las matas, para el lado contrario al sol (hacia la camara).
const SOL_PISTA = { ANCHO: 0.14, ALFA: 0.42, COL: '#ffd9a0', SOMBRA: 0.22 };
const conSol = () => !!SKY_ASTRO[cfg.sky] && cfg.sky !== 'moon' && !((run.solTapado || 0) > 0.5);
// EL BRILLO SEGUN EL AMBIENTE (25/11, el autor: "el brillo de la pista debe variar segun el ambiente; en el tutorial con el
// atardecer fijo quedo excelente"). La referencia es ESE cielo (dawn, la etapa 1 del tutorial): sus numeros son los de
// SOL_PISTA y no se tocan. Los demas, por clima: `a` cuanto brilla, `col` de que color, `ancho` del huso (fraccion de W),
// `sombra` de las matas (0 = sin sombra), `astro` si es el reflejo de un astro (lo tapa el frente) o un lustre difuso.
//   ocaso calido y anaranjado · sol pleno mas blanco y mas abierto · la luna, fria y finita · nublado, un lustre gris
//   ancho y sin sombras · tormenta, el asfalto MOJADO: mas brillo que nublado, frio · noche cerrada, nada
const BRILLO_PISTA = {
  dawn: { a: SOL_PISTA.ALFA, col: SOL_PISTA.COL, ancho: SOL_PISTA.ANCHO, sombra: SOL_PISTA.SOMBRA, astro: true },
  dusk: { a: 0.44, col: '#ffbf78', ancho: 0.13, sombra: 0.24, astro: true },
  sun: { a: 0.32, col: '#fff0d2', ancho: 0.17, sombra: 0.17, astro: true },
  clear: { a: 0.28, col: '#fff6e6', ancho: 0.18, sombra: 0.15, astro: true },
  moon: { a: 0.17, col: '#c6d4f2', ancho: 0.08, sombra: 0.1, astro: true },
  cloudy: { a: 0.09, col: '#d9dee0', ancho: 0.32, sombra: 0, astro: false },
  storm: { a: 0.16, col: '#a9bccb', ancho: 0.26, sombra: 0, astro: false },
  night: { a: 0, col: '#000000', ancho: 0, sombra: 0, astro: false },
};
/** El brillo de la pista AHORA (el del clima, con el frente tapando el astro), o null si no hay. */
function brilloPista() {
  const B = BRILLO_PISTA[cfg.sky] || BRILLO_PISTA.dawn;
  const k = B.astro ? Math.max(0, 1 - (run.solTapado || 0)) : 1;
  return B.a * k > 0.01 ? { ...B, a: B.a * k, sombra: B.sombra * k } : null;
}
const rgba0 = hex => 'rgba(' + parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16) + ',0)';
function asfaltoPista(y, wz, k, ra, rb, R) {
  const camH = Math.max(0.3, cfg.cliff ? cam.y - PORT_H : cam.y), z = F / k;
  const dzFila = z * z / (camH * F);                 // cuantos m de mundo cubre esta fila de pantalla
  const sx = wx => W / 2 + (wx - cam.x) * k + ZB;
  const tramo = (wa, wb, col, al) => {               // [wa, wb] de costado, recortado a la pista
    const xa = Math.max(ra, sx(wa)), xb = Math.min(rb, sx(wb));
    if (xb > xa && al > 0.01) { ctx.globalAlpha = al; ctx.fillStyle = col; ctx.fillRect(xa, y, xb - xa, 1); }
  };
  const hw = R.hw;
  // las RODADAS: la goma que dejan las ruedas, A LA TROCHA DEL AVION (setPistaAvion). No son bandas parejas: la goma se
  // pega a manchones (mas y menos negra a lo largo) y el que rodo antes no iba justo por el eje (un serpenteo leve)
  const gomaA = 0.5 + 0.5 * Math.sin(wz * 0.21 + Math.sin(wz * 0.053) * 3), serp = Math.sin(wz * 0.031) * 0.18 + Math.sin(wz * 0.11) * 0.05;
  for (const s2 of [-1, 1]) {
    const cx2 = s2 * trocha + serp, an = rueda * (1.6 + 0.5 * Math.sin(wz * 0.4 + s2));
    tramo(cx2 - an / 2, cx2 + an / 2, '#15191b', 0.16 * gomaA);
    tramo(cx2 - rueda / 2, cx2 + rueda / 2, '#101315', 0.22 * gomaA * (0.6 + 0.4 * hash2(Math.floor(wz * 1.3), s2 + 5)));
  }
  // los PARCHES: rectangulos de asfalto mas nuevo (oscuro) o lavado (claro), de a celdas
  const iz = Math.floor(wz / ASF.PARCHE_Z);
  for (let ix = Math.floor(-hw / ASF.PARCHE_X); ix * ASF.PARCHE_X < hw; ix++) {
    const h = hash2(ix * 31 + 7, iz);
    if (h >= ASF.PARCHE_P) continue;
    const h2 = hash2(ix, iz * 17 + 3), h3 = hash2(ix * 5 + 1, iz * 9);
    const z0 = iz * ASF.PARCHE_Z + h2 * 2, z1 = z0 + 1.2 + h3 * 3.2;
    if (wz < z0 || wz > z1) continue;
    // (25/11, el autor: "son demasiado rectangulares") — el borde de cada fila se mueve: punta redondeada arriba y abajo
    // (el ancho sigue un arco) y un temblor de bache en cada lado, distinto a izquierda y derecha
    const u = (wz - z0) / (z1 - z0), arco = Math.sqrt(Math.max(0, Math.sin(u * Math.PI)));
    const ancho = (1 + h2 * 2.2) * (0.35 + 0.65 * arco), xc = ix * ASF.PARCHE_X + h3 * 1.2 + (1 + h2 * 2.2) / 2 + Math.sin(u * 3 + h * 30) * 0.25;
    const tiI = Math.sin(wz * 5.1 + h * 70) * 0.18 + Math.sin(wz * 13.7 + h2 * 50) * 0.08;
    const tiD = Math.sin(wz * 4.3 + h3 * 60) * 0.18 + Math.sin(wz * 11.9 + h * 20) * 0.08;
    tramo(xc - ancho / 2 + tiI, xc + ancho / 2 + tiD, h < ASF.PARCHE_P * 0.6 ? ASF_OSC : ASF_CLARO, 0.22 * Math.max(0.3, 1 - dzFila / 3) * (0.75 + 0.25 * arco));
  }
  // las JUNTAS de las losas, de lado a lado: lo que mas se lee como velocidad
  const aJ = 0.4 * Math.max(0, 1 - dzFila / 5);
  if (aJ > 0 && (wz % ASF.JUNTA + ASF.JUNTA) % ASF.JUNTA < Math.max(ASF.JUNTA_W, dzFila)) tramo(-hw, hw, ASF_OSC, aJ);
  // las FISURAS: rayas finas que serpentean a lo largo
  const aF = 0.45 * Math.max(0, 1 - dzFila / 1.2);
  if (aF > 0) {
    const fz = Math.floor(wz / ASF.FISURA_Z);
    for (let ix = Math.floor(-hw / ASF.FISURA_X); ix * ASF.FISURA_X < hw; ix++) {
      const h = hash2(ix * 13 + 2, fz * 7 + 5);
      if (h >= ASF.FISURA_P) continue;
      const largo = 2 + hash2(ix, fz) * 5, z0 = fz * ASF.FISURA_Z + hash2(fz, ix * 3) * 3;
      if (wz < z0 || wz > z0 + largo) continue;
      const fx = ix * ASF.FISURA_X + h * 6 + Math.sin(wz * 1.7 + h * 40) * 0.35 + Math.sin(wz * 4.3 + ix) * 0.12;
      const ancho = Math.max(0.7, 0.06 * k) / k;
      tramo(fx, fx + ancho, '#15191b', aF);
    }
  }
  // el GRANO: piedritas claras y oscuras, del tamaño de GRANO_T m (cuadradas: no se estiran con el paralaje)
  const aG = 0.3 * Math.max(0, 1 - dzFila / ASF.GRANO);
  if (aG > 0 && (wz % ASF.GRANO + ASF.GRANO) % ASF.GRANO < Math.max(ASF.GRANO_T, dzFila)) {
    // (25/11) de cerca cada piedrita era una raya ancha (el escorzo aplasta su largo) y la pista se leia rayada de
    // rectangulos: el punto no pasa de pixel y medio, y cada fila de la banda corre su piedrita un poco de costado
    const gz = Math.floor(wz / ASF.GRANO), n = Math.round(2 * hw * ASF.GRANO_N), t = Math.min(1.5, Math.max(0.8, ASF.GRANO_T * k));
    for (let i = 0; i < n; i++) {
      const gx = -hw + hash2(gz, i * 3 + 1) * 2 * hw + Math.sin(wz * 37 + i) * 0.04, xs = sx(gx);
      if (xs < ra || xs + t > rb) continue;
      ctx.globalAlpha = aG; ctx.fillStyle = hash2(i, gz * 5) < 0.55 ? ASF_OSC : ASF_CLARO; ctx.fillRect(xs, y, t, 1);
    }
  }
  // EL REFLEJO DEL SOL: en pantalla el sol esta en el eje del cuadro (W/2, como el camino del sol del mar). Un huso de luz
  // que se abre a lo lejos y se apaga cerca (la distancia es lo que hace rasante el angulo), con un brillo que corre
  const BP = brilloPista();
  if (BP) {
    const lejos = Math.min(1, dzFila / 2.5), al = BP.a * lejos * (0.8 + 0.2 * Math.sin(wz * 0.9 - run.t * 2));
    if (al > 0.02) {
      const mw = W * BP.ancho * (0.35 + 0.65 * lejos), xa = Math.max(ra, W / 2 - mw), xb = Math.min(rb, W / 2 + mw);
      if (xb > xa) {
        const g = ctx.createLinearGradient(W / 2 - mw, 0, W / 2 + mw, 0), c0 = rgba0(BP.col);
        g.addColorStop(0, c0); g.addColorStop(0.5, BP.col); g.addColorStop(1, c0);
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al; ctx.fillStyle = g; ctx.fillRect(xa, y, xb - xa, 1);
        ctx.globalCompositeOperation = 'source-over';
      }
    }
  }
  ctx.globalAlpha = 1;
}

// LAS LUCES DE LA PISTA DE NOCHE (25/11, el autor: "mejorar las luces cuando esta oscuro, los reflejos y sombras y luces en
// la pista desde los aviones"). Solo con los cielos oscuros (data/noche.js: night, storm, moon). Tres cosas, y las tres
// abren la oscuridad (van a la capa de luz de render/brillo.js, que es la mascara del velo de la noche):
//   las BALIZAS del borde, cada BALIZA m, con su halo chico y la estela de su reflejo sobre el asfalto
//   la LUZ DE ATERRIZAJE de cada avion (el tuyo y, en el carreteo, los de la formacion): un charco alargado que se
//     estira por la pista ADELANTE del avion y se apaga al levantar (FARO_ALTO m)
//   el REFLEJO de las luces de navegacion en el asfalto: rojo a la izquierda, verde a la derecha, al pie de cada punta
const LUCES_PISTA = { BALIZA: 9, BALIZA_LEJOS: 260, FARO: [4, 9, 15, 22, 30], FARO_LARGO: 34, FARO_ALTO: 10, FARO_A: 0.85, NAV_A: 0.3 };
function drawLucesPista(dv) {
  const n = NOCHE.CIELOS[cfg.sky], R = RUNWAYS[cfg.runway] || RUNWAYS[0];
  if (!R.hw) return;
  const L = LUCES_PISTA, gy = cfg.cliff ? PORT_H : 0, fin = cfg.coast - PORT_AMP - 20;
  // DE DIA ESTAN, APAGADAS (25/11, el autor: "las luces en los costados de la pista tienen que estar apagadas cuando es de
  // dia, pero deben estar fisicamente"): el mismo poste chato en el mismo lugar, en gris, sin halo ni reflejo
  if (!n) {
    ctx.save();
    const z0d = Math.ceil(Math.max(dv + 3, 0) / L.BALIZA) * L.BALIZA;
    for (let wz = Math.min(fin, dv + L.BALIZA_LEJOS); wz >= z0d; wz -= L.BALIZA) {
      const zz = Math.floor(wz / L.BALIZA) * L.BALIZA;
      if (zz - dv < 3) continue;
      for (const lado of [-1, 1]) {
        const s = proj(lado * (R.hw + 0.4), gy, zz - dv), t = Math.max(1, s.k * 0.16);
        ctx.globalAlpha = Math.min(1, s.k / 3);
        ctx.fillStyle = '#3a3f42'; ctx.fillRect(Math.round(s.x - t / 2), Math.round(s.y - t), Math.ceil(t), Math.ceil(t));
        ctx.fillStyle = '#c9c2a8'; ctx.fillRect(Math.round(s.x - t / 2), Math.round(s.y - t), Math.ceil(t), Math.max(1, Math.ceil(t * 0.4)));   // el vidrio, apagado
      }
    }
    ctx.restore();
    return;
  }
  ctx.save();
  // las BALIZAS: de la mas lejana a la mas cercana
  const z0 = Math.ceil(Math.max(dv + 3, 0) / L.BALIZA) * L.BALIZA;
  for (let wz = Math.min(fin, dv + L.BALIZA_LEJOS); wz >= z0; wz -= L.BALIZA) {
    const zz = Math.floor(wz / L.BALIZA) * L.BALIZA;
    if (zz - dv < 3) continue;
    for (const lado of [-1, 1]) {
      const s = proj(lado * (R.hw + 0.4), gy, zz - dv);
      const t = Math.max(1, s.k * 0.16), lejos = Math.min(1, s.k / 6);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.35 * lejos; ctx.fillStyle = '#ffcf6a';
      ctx.fillRect(s.x - t / 2, s.y, t, Math.max(1, Math.min(4, s.k * 0.35)));   // la estela del reflejo, hacia vos (corta: larga parecia un poste)
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1; ctx.fillStyle = '#ffe2a0';
      ctx.fillRect(Math.round(s.x - t / 2), Math.round(s.y - t), Math.ceil(t), Math.ceil(t));
      luz(ctx, s.x, s.y - t / 2, Math.max(3, s.k * 0.9), [255, 205, 120], 0.55);
    }
  }
  // LOS AVIONES: el tuyo y, en el carreteo, la formacion
  const aviones = [{ x: plane.x, y: plane.y, z: PZ }];
  if (S.state === 'takeoff') {
    const slots = formationSlots(run.squad);
    for (let i = 0; i < slots.length; i++) { const pu = puestoFormacion(slots, i, plane.x, plane.y, run.t); aviones.push({ x: pu.x, y: pu.y, z: PZ + pu.dz }); }
  }
  const semi = ALA_PX * PZ / F;
  for (const a of aviones) {
    const alto = Math.max(0, a.y - gy), on = Math.max(0, 1 - alto / L.FARO_ALTO);
    if (on <= 0.02) continue;
    // la LUZ DE ATERRIZAJE: charcos achatados a lo largo, cada vez mas grandes y mas tenues
    for (const d of L.FARO) {
      if (a.z + d + dv > fin) break;
      const s = proj(a.x, gy, a.z + d), I = (1 - d / L.FARO_LARGO) * on;
      ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1, 0.28);
      luz(ctx, 0, 0, (1.4 + d * 0.13) * s.k, [255, 238, 205], L.FARO_A * I);
      ctx.restore();
    }
    // el REFLEJO de las luces de navegacion, al pie de cada punta
    // (17/12: el tuyo, al pie de donde se DIBUJO su luz el cuadro anterior —plane.js navPrev—; los numerales y los de atras,
    // abajo, cada uno con las suyas)
    if (a !== aviones[0]) continue;
    let np = null;
    for (const q of navPrev) if (!q.aguaDe && (!np || Math.abs(q.wz - a.z) < Math.abs(np.wz - a.z))) np = q;
    for (const [lado, col] of [[-1, '#ff4a3a'], [1, '#4aff7a']]) {
      const s = proj(a.x + lado * semi, gy, a.z), t = Math.max(1, s.k * 0.12);
      if (np) s.x = lado < 0 ? np.lx : np.rx;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = L.NAV_A * on; ctx.fillStyle = col;
      ctx.fillRect(s.x - t / 2, s.y, t, Math.max(1, s.k * 0.5));
      ctx.globalCompositeOperation = 'source-over';
    }
  }
  // (17/12, el autor via DEMO: "el reflejo en el suelo de los numerales, debajo de SUS luces, como el mio") TODOS LOS QUE
  // PRENDIERON LUCES el cuadro anterior —la formacion y los que despegan atras (render/squad.js)—: el reflejo al pie de cada
  // punta dibujada, en el suelo de SU profundidad. En la pista y rodando (se apagan al levantar, como el tuyo)
  if (S.state === 'takeoff') for (const q of navPrev) {
    if (!q.aguaDe) continue;
    const on = Math.max(0, 1 - Math.max(0, plane.y - gy) / L.FARO_ALTO);
    if (on <= 0.02) continue;
    const s = proj(0, gy, q.wz), t = Math.max(1, s.k * 0.12);
    for (const [x, col] of [[q.lx, '#ff4a3a'], [q.rx, '#4aff7a']]) {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = L.NAV_A * on; ctx.fillStyle = col;
      ctx.fillRect(x - t / 2, s.y, t, Math.max(1, s.k * 0.5));
      ctx.globalCompositeOperation = 'source-over';
    }
  }
  ctx.restore();
}

// EL TROTE DE LOS CONSCRIPTOS de la base (27/11): unidades por segundo, ida y vuelta de cuanto, y cuanto avanzan
// en un ciclo entero de piernas (el soldado mide ~2,2 u: una zancada doble de algo mas que su altura)
const TROTE_V = 2.6, TROTE_RANGO = 8, TROTE_ZANCADA = 2.6;   // (RANGO chico: van y vienen al costado de la pista, sin pisarla)

/** EL CAMPO DE LA BASE (4/10/2026, pedido del autor: "en el pasto del despegue el efecto parece
 *  lluvia — conviene ponerle directamente los arbustos como tienen los otros terrenos"): matojos del
 *  pasto (en su estado de viento), matas de las islas y alguna piedra, sobre la turba de la base y a
 *  los costados de la pista — nunca encima de ella ni de su banquina. La misma grilla de mundo que el
 *  campo de TIERRA (drawLand): deterministas, no titilan. */
function drawBaseVeg(dv, soloGente = false) {   // (soloGente: con la tierra nueva el pasto lo pone la placa; quedan los conscriptos)
  const R = RUNWAYS[cfg.runway] || RUNWAYS[0];
  if (R.ground === 'asphalt') return;                       // plataforma de asfalto: no hay campo
  const gy = cfg.cliff ? PORT_H : 0;
  const fin = Math.min(cfg.coast - PORT_AMP - 2, dv + 150);
  const climaP = climaDe(cfg), quieto = (PASTO_LEAN[climaP] || 0) === 0, bpS = brilloPista(), sol = !!(bpS && bpS.sombra > 0);
  const SP = 2.8;
  for (let wz = Math.ceil((fin) / SP) * SP; wz > dv + 3; wz -= SP) {        // de atras hacia adelante
    const camZ = wz - dv, k = F / camZ, iz = Math.round(wz / SP);
    const halfW = Math.min(300, (W / 2 + 20) * camZ / F);
    const cx = cam.x - bendW(camZ);
    for (let wx = Math.ceil((cx - halfW) / SP) * SP; wx < cx + halfW; wx += SP) {
      if (Math.abs(wx) < R.hw + 3) continue;                // la pista y su banquina, limpias
      const ix = Math.round(wx / SP);
      const h1 = hash2(ix * 3 + 11, iz * 7 - 5);
      if (h1 < 0.52) continue;
      if (soloGente && !(h1 > 0.972 && Math.abs(wx) < R.hw + 30)) continue;
      const h2 = hash2(ix + 401, iz - 77), h3 = hash2(ix - 19, iz + 233);
      const jx = wx + (h2 - 0.5) * SP, jz = wz + (h3 - 0.5) * SP;
      const s = proj(jx, gy, jz - dv);
      if (s.x < -10 || s.x > W + 10 || s.y < HOR) continue;
      ctx.globalAlpha = Math.min(1, camZ / 8) * Math.max(0.35, 1 - camZ / 170);
      // LOS CONSCRIPTOS (4/10, pedido del autor: usar la fila argentina): la guarnicion de la base.
      // Cerca de la pista, raros; la mayoria tendidos en su posicion mirando hacia afuera, y alguno
      // trotando en el lugar de la celda, de un lado a otro (va y viene: nunca aparece de la nada).
      if (h1 > 0.972 && Math.abs(wx) < R.hw + 30 && soldierArt.isReady()) {
        const dir = wx < 0 ? -1 : 1;
        if (soloGente) ctx.globalAlpha = Math.min(1, camZ / 4, Math.max(0, (150 - camZ) / 40));   // (con la tierra nueva: enteros, sin transparencia; aparecen lejos)
        // (27/11, la hoja a 96 px con dos poses quietas): tendidos, de GUARDIA con el FAL y RODILLA EN TIERRA apuntando
        if (h2 < 0.7) soldierArt.drawArgentino(ctx, s.x, s.y, s.k, 0, dir, h2 < 0.32 ? true : h2 < 0.52 ? 'guardia' : 'rodilla', h3);
        else {
          // (27/11, el autor: "se mueven a una velocidad mas lenta de lo que se mueve su animacion de trote"): iban
          // 4,5 u en 6..10 s con las piernas a 9 cuadros por segundo — patinaban. Ahora trotan de verdad (TROTE_V) y
          // la fase sale de lo RECORRIDO: un ciclo de piernas cada TROTE_ZANCADA, el pie no resbala
          const v = TROTE_V * (0.85 + h3 * 0.3);
          const reco = (run.t + h2 * 40) * v, f = (reco / TROTE_RANGO) % 2, ida = f < 1;
          const u = ida ? f : 2 - f, ox = (u - 0.5) * TROTE_RANGO;
          const r = proj(jx + ox, gy, jz - dv);
          soldierArt.drawArgentino(ctx, r.x, r.y, r.k, reco * soldierArt.PASOS / TROTE_ZANCADA + h3 * 6, ida ? 1 : -1, false);
        }
        continue;
      }
      // LA SOMBRA (25/11, el autor: "sombras de los arbustos tambien si es que hay sol"): el sol esta adelante, en el
      // horizonte, asi que la sombra cae HACIA LA CAMARA y para afuera del eje — una mancha baja y achatada al pie
      // (25/11, el autor: "las sombras de los pastizales estan horribles"): eran elipses lisas, gordas y con el borde
      // suavizado — manchas de otro dibujo. Ahora es pixel art: dos o tres renglones al pie, cada uno mas angosto y mas
      // tenue, corridos apenas hacia afuera; y solo cerca (k > 2), donde la mata ya se lee
      if (sol && k > 2) {
        const sw = k * (h1 > 0.93 ? 1.7 : 1.1) * (0.8 + h2 * 0.3), filas = Math.min(3, Math.max(1, Math.round(k * 0.25)));
        const dx = Math.round((s.x - W / 2) * 0.06), y0 = Math.round(s.y);
        const a0 = ctx.globalAlpha;
        for (let f = 0; f < filas; f++) {
          const w = Math.max(1, Math.round(sw * (1 - f * 0.28)));
          ctx.globalAlpha = a0 * bpS.sombra * (1 - f * 0.3);
          px(Math.round(s.x + dx * (1 + f) - w / 2), y0 + f, w, 1, '#10140d');
        }
        ctx.globalAlpha = a0;
      }
      if (h1 > 0.962) veg.piedras(s.x, s.y, k * 2.0, h2);
      else if (h1 > 0.93) veg.mata(s.x, s.y, k * 2.3, h2, theme.land.tuft);
      else if (k > 2.5) {
        const ci = (h3 * TUFTS.length) | 0;
        const lean = quieto ? 0 : pastoLean(jx, jz, run.t, climaP);
        veg.matojo(s.x, s.y, k * (0.65 + h2 * 0.6) * 2.3, h2, lean, TUFT_TIP[ci]);
      } else {                                              // lejos: el trazo de siempre
        const ci = (h3 * TUFTS.length) | 0, w = Math.max(1, k * 0.55), hh = Math.max(1, k * (0.65 + h2 * 0.6));
        px(s.x - w / 2, s.y - hh, w, hh, TUFTS[ci]);
        px(s.x - w / 2, s.y - hh, w, Math.max(1, hh * 0.4), TUFT_TIP[ci]);
      }
    }
  }
  ctx.globalAlpha = 1;
}

// LOS ESTACIONADOS DEL DESPEGUE (23/11, relleno): a los dos costados de la pista, en fila, de atras hacia adelante. Los
// tipos los pone game.js (`setEstacionados`: los del sobrevuelo en Puerto Argentino, o el avion que despega).
let ESTACIONADOS = [];
export function setEstacionados(keys) { ESTACIONADOS = (keys || []).filter(Boolean); }
// (23/11, el autor: "hay DEMASIADOS aviones aterrizados en las pistas, son pocos, 1 o 2 y ahi nomas"): ya no es una
// fila cada EST_PASO m sino dos lugares fijos; el segundo sale o no segun la pista (hash), asi que son 1 o 2
const EST_LUGARES = [{ wz: 30, lado: -1 }, { wz: 74, lado: 1 }], EST_SEP = 6;   // m de pista, costado, y cuanto afuera del borde
function drawEstacionados(dv) {
  const R = RUNWAYS[cfg.runway] || RUNWAYS[0];
  if (!ESTACIONADOS.length || R.ground === 'asphalt' || !R.hw) return;
  const gy = cfg.cliff ? PORT_H : 0, fin = cfg.coast - PORT_AMP - 20;
  for (let j = EST_LUGARES.length - 1; j >= 0; j--) {        // de atras hacia adelante
    const { wz, lado } = EST_LUGARES[j], h = hash2(j * 13 + (cfg.runway || 0), 91);
    if (j > 0 && h < 0.45) continue;                         // el segundo, a veces
    if (wz > fin || wz - dv < 4 || wz - dv > 160) continue;
    const key = ESTACIONADOS[j % ESTACIONADOS.length];
    drawEstacionado(key, lado * (R.hw + EST_SEP + h * 6), gy + 1.2, wz - dv);
  }
}

/** Pared del ACANTILADO: la roca entre el borde de la meseta y el agua. Solo se dibuja cuando la
 *  base esta elevada (cfg.cliff); `f` oscurece hacia el fondo, que es lo que le da profundidad. */
function cliffFace(y, k, x0, x1, f) {
  if (x1 <= x0) return;
  px(x0, y, x1 - x0, rowH, f < 0.5 ? mez('#4a453a', '#3b382f', (f - 0.2) / 0.3) : mez('#3b382f', '#2e2c26', (f - 0.5) / 0.35));
  ctx.globalAlpha = 0.35;                                            // vetas verticales de la roca
  for (let sx = Math.ceil(x0 / 9) * 9; sx < x1; sx += 9) px(sx, y, Math.max(1, 0.3 * k), 1, '#22201b');
  ctx.globalAlpha = 1;
}

// ---------- NIEBLA ----------
// Se dibuja DESPUES del mundo y de los obstaculos, adentro del giro del horizonte: por eso tapa lo
// que hay que tapar sin que cada cosa tenga que saber de la niebla.
//
// DOS PIEZAS QUE SE CRUZAN, y cual manda lo decide TU ALTURA:
//
//   VELO      volando DENTRO del banco. Se pone gris con la profundidad, asi que lo que viene de
//             lejos aparece tarde. Es la pieza que ciega.
//   CUBIERTA  volando POR ENCIMA del techo. La niebla se ve como una SUPERFICIE que tapa el agua
//             y todo lo que esta bajo: volar sobre un mar de niebla. Es la pieza que te deja ver.
//
// El cruce es continuo (FOG_BLEND): no hay un salto al cruzar el techo, la niebla se abre.
//
// ⚠ QUE ARRIBA SE VEA ES UNA REGLA DE JUEGO, NO FISICA. Con una capa de 17 m y visibilidad de
// ~180, la fisica diria que trepar casi no cambia nada: la linea de vision a un mastil lejano viaja
// igual casi toda por adentro de la bruma. Se elige que trepar ABRA la vista porque es lo que hace
// del banco una DECISION —subir al radar o volar a ciegas— en vez de un filtro gris. Lo que se
// pierde es rigor; lo que se gana es que el tramo se juegue.
// El gris NO es libre: la cubierta ocupa media pantalla y el HUD se dibuja encima. Con un gris
// claro (#a3b3bb probado) los rotulos del HUD —que son tenues a proposito sobre el mar oscuro—
// se perdian. Este es lo bastante frio y oscuro para que el HUD siga leyendose, y lo bastante
// claro para que la cubierta se lea como niebla y no como una nube de humo.
const FOG_C = '#7d8d96';
const FOG_MID = '#6b7a83';
const FOG_DEEP = '#586771';
const FOG_RGB = hex2rgb(FOG_C), FOG_MID_RGB = hex2rgb(FOG_MID), FOG_DEEP_RGB = hex2rgb(FOG_DEEP);
// LA NIEBLA TOMA EL COLOR DEL CIELO (25/12, UPGRADE `cielo`, a prueba): los tres grises se mezclan con el aire lejano del clima (`b2`) y despues cada uno
// vuelve a SU luminancia. Cambia el tono, no el brillo ni ningun alfa: tapa lo mismo y el tablero se lee igual. LAS ISLAS siguen con la suya.
// (Un resplandor mas, alrededor del sol, se probo y no se notaba: ya esta la aureola del cielo)
export const NIEBLA = { tinte: 0.5 };
const FOG_GRIS = { c: FOG_C, a: FOG_RGB, b: FOG_MID_RGB, d: FOG_DEEP_RGB };
let fogT = FOG_GRIS, fogDe = null, fogK = -1;
const aLineal = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const aPantalla = v => Math.round(255 * Math.min(1, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
const lumLineal = c => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
export function tinteNiebla(gris, aire, k) {
  const m = gris.map((v, i) => aLineal(v + (aire[i] * 255 - v) * k)), q = lumLineal(gris.map(aLineal)) / lumLineal(m);
  return m.map(v => aPantalla(v * q));
}
function coloresNiebla() {   // (una vez por cuadro; solo rehace la cuenta si cambio el clima)
  if (!upgrade('cielo') || enLasIslas()) { fogT = FOG_GRIS; fogDe = null; return; }
  const cl = clima(); if (cl === fogDe && fogK === NIEBLA.tinte) return;
  fogDe = cl; fogK = NIEBLA.tinte;
  const t = g => tinteNiebla(g, cl.b2, fogK), a = t(FOG_RGB);
  fogT = { c: 'rgb(' + a.join(',') + ')', a, b: t(FOG_MID_RGB), d: t(FOG_DEEP_RGB) };
}
const FOG_BLEND = 3.5;   // unidades de mundo para pasar de "adentro" a "arriba del techo"
// EL FILO DEL TECHO. Estas dos son la diferencia entre niebla y una losa gris: la cubierta vista
// desde arriba terminaba en una RECTA de lado a lado con una banda clara encima, y eso no se lee
// como bruma sino como un rectangulo pintado. `FOG_EDGE` son las filas en las que el techo pasa de
// nada a lleno; `FOG_ONDA` es cuanto se despeina ese filo, que es lo que le saca la regla.
const FOG_EDGE = 24, FOG_ONDA = 7;
// ANCHO DE LA COLUMNA del filo. Con 20 px los escalones entre columna y columna se ven: el techo
// pasaba de recta a SIERRA, que tampoco es niebla. Con 10 el diente cae por debajo de lo que el
// ojo separa a esta escala y el filo se lee como un borde deshilachado.
const FOG_SEG = 10;
// LA BRUMA ADENTRO DE UN CAÑON: cuantos pixeles sube por encima del horizonte antes de abrirse.
//
// EL PROBLEMA QUE RESUELVE. Todo el dibujo de la niebla es POR FILAS, y la fila dice la
// profundidad: cerca del horizonte se mira a lo largo de kilometros de bruma, a tus pies se la
// mira casi en vertical. Eso vale para el AGUA, que es un plano. Arriba del horizonte, en mar
// abierto, no hay plano: hay cielo, o sea infinito, y por eso el velo se pinta ahi parejo y
// cerrado (0.95). Correcto sobre el mar.
//
// ADENTRO DEL CALLEJON ES FALSO: lo que hay arriba del horizonte no esta en el infinito, son las
// laderas, y estan A TREINTA METROS. El resultado medido era que la roca de arriba de la linea
// desaparecia entera bajo un gris plano mientras la de abajo seguia graduandose — y el ojo lee esa
// frontera entre "plano" y "degradado" como UNA REGLA apoyada sobre el paisaje, cruzando las dos
// laderas de lado a lado. No era un canto de dibujo: era la niebla creyendo que el cerro es cielo.
//
// LA BRUMA NO TIENE TAPA: sube por encima del horizonte y SE ABRE, que ademas es lo que pasa de
// verdad — mirando hacia arriba se atraviesan pocos metros de banco (su techo esta en FOG_TOP) y
// por eso se ve. Sesenta y cuatro pixeles con caida cuadratica pasan la cresta de una ladera plena
// sin dejarle leche al cielo ni al HUD — el mismo cuidado que ya se toma el velo lateral
// (MARCO_SKY en render/marco.js).
const FOG_CALLE = 64;

/** CUANTO CAÑON HAY (0..1): cuanta roca asoma POR ENCIMA del horizonte ahora mismo.
 *
 *  Se mide con la ladera que viene, no con `pared()`: el booleano del trazado esta puesto desde el
 *  arranque de la mision —mucho antes de que el callejon exista— y ademas sigue puesto cuando se
 *  vuela POR ENCIMA de las crestas, que es justo el caso en el que arriba del horizonte vuelve a
 *  haber cielo y la niebla de siempre tiene razon. Asi entra y sale sola, con la altura y con la
 *  ventana del trazado. */
function canon() {
  const h = Math.max(paredH(run.dist + 60, -1), paredH(run.dist + 60, 1));
  return Math.max(0, Math.min(1, (h - cam.y) / 12));
}

/** EL CAÑON ES POR COLUMNA (11/12, el autor: "aca hay un recontra error, la niebla o ocupa todo o esta detras de la
 *  montaña pero no marca el horizonte asi"). `canon()` mira la ladera MAS ALTA de los dos lados, y con UNA sola asomando
 *  el perfil de roca se aplicaba de punta a punta: del lado abierto la bruma se abria arriba del horizonte, el cerro
 *  lejano quedaba limpio arriba y el mar cerrado abajo — una regla a la altura del horizonte. Ahora el perfil de roca va
 *  solo en las columnas donde el terreno CERCANO (CN_Z, no los cerros del fondo) asoma de verdad sobre el horizonte
 *  (render/oclusion.js, techoCol); en las demas la bruma es la del cielo, que tapa lo lejano igual que al mar. El paso
 *  entre una y otra se suaviza unos 40 px. */
const CN_PASO = 6, CN_X0 = -72, CN_N = Math.ceil((W + 144) / CN_PASO), CN_Z = 160;
const cnCols = new Float32Array(CN_N), cnTmp = new Float32Array(CN_N);
function canonCols(cn) {
  for (let i = 0; i < CN_N; i++) {
    const t = cn > 0.01 ? techoCol(CN_X0 + i * CN_PASO + CN_PASO / 2, CN_Z) : null;
    cnTmp[i] = t == null ? 0 : cn * Math.max(0, Math.min(1, (HOR - t) / 6));
  }
  for (let i = 0; i < CN_N; i++) {
    let s = 0, n = 0;
    for (let k = -3; k <= 3; k++) { const j = i + k; if (j >= 0 && j < CN_N) { s += cnTmp[j]; n++; } }
    cnCols[i] = Math.round(s / n * 16) / 16;   // (en dieciseisavos: las columnas iguales se pintan de un tramo)
  }
}
/** Una fila de bruma por tramos de columnas con el mismo cañon: `alfa(cn)` da la opacidad de cada tramo. */
function filaCanon(y, h, col, alfa) {
  let i0 = 0;
  for (let i = 1; i <= CN_N; i++) {
    if (i < CN_N && cnCols[i] === cnCols[i0]) continue;
    const a = alfa(cnCols[i0]);
    if (a > 0.002) { ctx.globalAlpha = a; px(CN_X0 + i0 * CN_PASO, y, (i - i0) * CN_PASO, h, col); }
    i0 = i;
  }
}

/** Cuanto estas METIDO en la niebla: 1 bien adentro, 0 en el techo o arriba. */
function fogInside() {
  return Math.max(0, Math.min(1, (fogTop() - plane.y) / FOG_BLEND));
}

/** El gris de la cubierta a profundidad `f` (0 = horizonte, 1 = a tus pies), INTERPOLADO.
 *
 *  Antes eran tres tonos elegidos con dos `if` y se veian los dos escalones — tres franjas planas
 *  con corte duro, que es la otra mitad de por que la niebla parecia un bloque. Mismo criterio que
 *  `groundCol` para el suelo: la niebla no tiene bandas, tiene profundidad. */
function fogCol(f) {
  const [a, b, t] = f < 0.5 ? [fogT.a, fogT.b, f / 0.5] : [fogT.b, fogT.d, (f - 0.5) / 0.5];
  return 'rgb(' + (a[0] + (b[0] - a[0]) * t | 0) + ',' + (a[1] + (b[1] - a[1]) * t | 0) + ',' + (a[2] + (b[2] - a[2]) * t | 0) + ')';
}

/** Una fila del velo con la LINTERNA: afuera `aOut`, en el carril [c-hw, c+hw] `aIn`, y entre medio `bw` px de fundido
 *  (smoothstep en pasos), asi el halo no tiene raya. */
const LINT_PASOS = 6;
function filaLinterna(y, c, hw, bw, aOut, aIn) {
  const x0 = -70, x1 = W + 70, iL = c - hw, iR = c + hw, oL = iL - bw, oR = iR + bw;
  const tramo = (a, b, al) => { const l = Math.max(x0, a), r = Math.min(x1, b); if (r > l && al > 0.002) { ctx.globalAlpha = al; px(l, y, r - l, rowH, fogT.c); } };
  tramo(x0, oL, aOut); tramo(oR, x1, aOut); tramo(iL, iR, aIn);
  for (let i = 0; i < LINT_PASOS; i++) {
    const u = (i + 0.5) / LINT_PASOS, s = u * u * (3 - 2 * u), al = aOut + (aIn - aOut) * s, w = bw / LINT_PASOS;
    tramo(oL + i * w, oL + (i + 1) * w, al);
    tramo(iR + (LINT_PASOS - 1 - i) * w, iR + (LINT_PASOS - i) * w, al);
  }
}

// EL RADAR EN LA NIEBLA (25/12, a prueba; el autor: "que rebote como rebotan los laseres en humo"): el haz del buque pasa rasando el techo del banco, y donde
// pasa la niebla se enciende de verde, en jirones clavados al mundo. Es LUZ: solo suma, no tapa. Desde arriba, sobre la cubierta; desde adentro, un
// resplandor difuso que cruza por encima (la reja no se dibuja). Sin niebla o sin radar no corre nada.
const HUMO = { arriba: .46, adentro: .38, colas: [1, .7, .46, .27, .12], ancho: .08, halo: .03, desvia: .035 };
const HU_P = 2, HU_W = (W + 140) / HU_P, HU_Y0 = -70, HU_H = 220, HU_N = 512, HU_TX = 1.1;   // (pixel de 2, de y = -70 a 370, que ladeado se ve mas abajo; HU_TX: metros por punto de jiron)
const HU_APAGA = 'rgb(120,255,150)', HU_SUMA = RADAR_VERDE.eje;   // (primero saca lo naranja, multiplicando; despues suma el verde)
let hazA = 0, humoL = null, humoT = null, humoR = null; const humoH = { k: -1, y: 0, h: 0 };
/** Los jirones: ruido que se repite, en cuatro escalones de opacidad. Una sola vez. */
function jirones() {
  const c = document.createElement('canvas'); c.width = c.height = HU_N; const g = c.getContext('2d'), I = g.createImageData(HU_N, HU_N), d = I.data;
  const h = (i, j, p, q) => { const v = Math.sin((i % p) * 127.1 + (j % p) * 311.7 + q * 74.7) * 43758.5453; return v - Math.floor(v); };
  const rz = (x, y, p, q) => { x *= p / HU_N; y *= p / HU_N; const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), m = h(a, b, p, q), n = h(a + 1, b, p, q); return m + (n - m) * s + (h(a, b + 1, p, q) - m + (h(a + 1, b + 1, p, q) - h(a, b + 1, p, q) - n + m) * s) * t; };
  for (let y = 0; y < HU_N; y++) for (let x = 0; x < HU_N; x++) {
    const v = rz(x, y, 14, 1) * .45 + rz(x, y, 36, 2) * .33 + rz(x, y, 90, 3) * .22;
    d[(y * HU_N + x) * 4 + 3] = 255 * (v < .38 ? .12 : v < .46 ? .36 : v < .54 ? .66 : 1);
  }
  g.putImageData(I, 0, 0); return c;
}
function radarEnNiebla(fade_, inside) {
  const fade = fade_ * haz.k, V = HAZ[haz.de || 'adelante'], HAZ_ANG = V.ang, HAZ_ESTELA = V.ang * 0.5, kA = V.ang / HAZ.adelante.ang, X0 = V.s > 0 ? plane.x : 0;   // (del buque, este adelante o ya atras)
  const A = hazA; hazA = 0;
  if (!A || !upgrade('cielo') || enLasIslas()) return;
  const adentro = inside > 0.5, lean = Math.min(1, Math.max(0, 3 - Math.abs(hzWorld()) / .3)) * fade * Math.abs(inside * 2 - 1); if (lean < 0.02) return;   // (sigue al ladearse, no como la reja; en un tonel, no. Al cruzar el techo, uno se va y entra el otro)
  const vuelta = run.t / SWEEP_DUR, sent = Math.floor(vuelta) % 2 === 0 ? 1 : -1, tb = sent * ((vuelta % 1) * 2 - 1) * (HAZ_ANG + HAZ_ESTELA * 0.5);
  if (!humoL) { const nuevo = () => { const c = document.createElement('canvas'); c.width = HU_W; c.height = HU_H; return c.getContext('2d'); }; humoL = nuevo(); humoT = nuevo(); humoR = jirones(); }
  // (treinta veces por segundo: entre una y otra se pone la misma mancha)
  const g = humoL, t = humoT, H_ = humoH, ya_ = Math.floor(run.t * 30) + (adentro ? .5 : 0), f = lean * (adentro ? HUMO.adentro : HUMO.arriba);
  const pone = () => { if (H_.h < 1) return; ctx.save(); ctx.imageSmoothingEnabled = false; for (const [c, op, al] of [[t.canvas, 'multiply', f], [g.canvas, 'lighter', f * .8]]) { ctx.globalCompositeOperation = op; ctx.globalAlpha = Math.min(1, al); ctx.drawImage(c, 0, H_.y, HU_W, H_.h, -70, HU_Y0 + H_.y * HU_P, W + 140, H_.h * HU_P); } ctx.restore(); };
  if (H_.k === ya_) { pone(); return; } H_.k = ya_;
  t.globalCompositeOperation = 'source-over'; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, HU_W, HU_H); g.fillStyle = HU_SUMA; t.clearRect(0, 0, HU_W, HU_H); t.imageSmoothingEnabled = false;
  let Z1 = NET_Z1, y0 = HU_H, y1 = 0; for (const o of gigVis) Z1 = Math.min(Z1, o.z - 1);
  const tope = v => Math.max(-HAZ_ANG, Math.min(HAZ_ANG, v)), L = HUMO.colas, n = L.length, m = v => ((v % HU_N) + HU_N) % HU_N, der = run.t * 1.5;
  /** El abanico sobre un plano a `dh` de la camara (`lado` 1 abajo, -1 arriba): los escalones de la estela, y despues una tira de jirones por fila. */
  const banda = (dh, lado, al, hasta) => {
    if (dh < 0.5 || Z1 < 30) return; const zs = [], Y = z => (HOR + lado * dh * F / z - HU_Y0) / HU_P;
    for (let z = 12; z < Z1; z *= 1.16) zs.push(z); zs.push(Z1);
    const pts = zs.map(z => { const wz = z + run.dist, c = proj(X0, 0, z).x; return { z, y: Y(z), c: (c + 70) / HU_P, q: Math.abs(V.zc - z) * F / z / HU_P, des: HUMO.desvia * (Math.sin(wz * .11) * .5 + Math.sin(wz * .29 + run.t * .5) * .3 + Math.sin(wz * .053) * .6) }; });
    const th = (i, d) => tope(i < 0 ? tb + sent * HUMO.halo * kA : tb - sent * i * (HUMO.ancho + d * .6) * kA), x = (i, p) => p.c + Math.tan(th(i, p.des)) * p.q;
    for (let i = -1; i < n; i++) {
      if (Math.abs(th(i, 0) - th(i + 1, 0)) < 1e-4) continue;
      g.globalAlpha = i < 0 ? .4 : L[i]; g.beginPath(); for (const p of pts) g.lineTo(x(i, p), p.y); for (let k = pts.length - 1; k >= 0; k--) g.lineTo(x(i + 1, pts[k]), pts[k].y); g.fill();
    }
    // (la tira va solo donde llega el haz: `cual` dice de que punto a que punto, por la distancia)
    const an0 = Math.min(th(-1, 0), th(n, 0)) - .1, an1 = Math.max(th(-1, 0), th(n, 0)) + .1, ta = Math.tan(an0), tc = Math.tan(an1);
    // (de a dos filas donde la distancia ya casi no cambia)
    const ya = Math.max(0, Math.floor(lado > 0 ? Y(Z1) : Y(12))), yb = Math.min(HU_H, Math.ceil(lado > 0 ? Y(12) : Y(Z1)), Math.ceil(((lado > 0 ? HOR + hasta : HOR) - HU_Y0) / HU_P));
    for (let y = ya; y < yb;) {
      const u = lado * (HU_Y0 + y * HU_P + 1 - HOR); if (u < 1) { y++; continue; } const z = dh * F / u, alto = u > 18 ? 2 : 1, e = al * Math.min(1, Math.max(0, (Z1 - z) / 40)) * Math.min(1, Math.max(0, (z - 10) / 14)) * (hasta < 99 ? Math.max(0, 1 - u / hasta) : 1);
      if (e > 0.03) { const k = F / z, w = HU_N * k / HU_P * HU_TX, ce = (proj(X0, 0, z).x + 70) / HU_P, x0 = (proj(0, 0, z).x + 70) / HU_P + der * k / HU_P, Q = Math.abs(V.zc - z) * k / HU_P, xa = Math.max(0, ce + ta * Q), xb = Math.min(HU_W, ce + tc * Q), sy = m((z + run.dist) / HU_TX) | 0; t.globalAlpha = Math.round(e * 8) / 8 || .1; for (let q = x0 + Math.floor((xa - x0) / w) * w; q < xb; q += w) t.drawImage(humoR, 0, sy, HU_N, 1, q, y, w, alto); }
      y += alto;
    }
    y0 = Math.min(y0, ya); y1 = Math.max(y1, yb);
  };
  if (adentro) { const d = Math.max(5, A - cam.y); banda(d, -1, 1, 999); banda(d, 1, .5, 44); } else banda(cam.y - (fogTop() - 1), 1, 1, 999);
  H_.y = y0; H_.h = y1 - y0; if (H_.h < 1) return;
  // la misma mancha en dos colores: en `t` el que apaga lo naranja, en `g` el verde que suma
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(t.canvas, 0, 0);
  t.globalAlpha = 1; t.globalCompositeOperation = 'copy'; t.drawImage(g.canvas, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = HU_APAGA; t.fillRect(0, 0, HU_W, HU_H);
  pone();
}

export function drawFog() {
  // LA RAMPA MANDA. Todo lo que sigue se multiplica por ella, asi que el banco entra y sale
  // difuminado en vez de encenderse en un metro (ver fogFade en systems/fog.js).
  const fade = fogFade();
  if (fade <= 0.002) return;
  coloresNiebla();
  const inside = fogInside();
  const yEnd = rowEnd();
  const vis = fogVis();
  // ---- CUBIERTA: la niebla vista desde arriba tapa el agua y lo que este bajo ----
  // Son las MISMAS filas del mar (un plano horizontal se proyecta igual), asi que no hay geometria
  // nueva: se pintan de gris. Cuanto mas alto vas, mas cerrada se ve la cubierta.
  const deck = (1 - inside) * fade;
  // ADENTRO DEL CALLEJON LA CUBIERTA NO TIENE FILO NI TAPA. El filo dentado de mas abajo dibuja el
  // TECHO del banco visto desde arriba, y eso es lo correcto sobre mar abierto: se ve la panza de
  // la niebla acostada en el agua. Entre dos cerros no se ve ningun techo — se ve bruma metida en
  // un canon, subiendo por las laderas. Dibujar el filo ahi es dibujar una tapa que no existe.
  const cn = canon();
  canonCols(cn);   // (por columna: solo donde asoma la ladera)
  if (deck > 0.01 && cn > 0.01) {
    for (let y = HOR - FOG_CALLE; y < yEnd; y++) {
      const f = Math.max(0, Math.min(1, (y - HOR) / (H - HOR)));
      // por encima del horizonte se abre en cuadratica; por debajo, la cubierta de siempre
      const u = y < HOR ? 1 - (HOR - y) / FOG_CALLE : 1;
      const base = deck * (0.95 - f * 0.72);
      // (del lado abierto, la cubierta se funde con el cielo en pocos pixeles en vez de cortar recta en el horizonte)
      if (y < HOR) filaCanon(y, rowH, fogCol(f), c => { const w = c / cn, u8 = u ** 8; return base * (w * u * u * cn + (1 - w) * u8); });
      else { ctx.globalAlpha = base; px(-70, y, W + 140, rowH, fogCol(f)); }
    }
  } else if (deck > 0.01) {
    // EL FILO, pintado POR COLUMNAS — el unico tramo del render de la niebla que no va por filas.
    // Cada columna tiene su propia altura de arranque (dos senos, deterministas y lentos: el
    // banco respira al avanzar) y adentro de ella el gris sube de 0 a lleno. Sin esto el techo es
    // una recta de lado a lado, y una recta no es niebla.
    const yFill = HOR + 1 + FOG_EDGE + FOG_ONDA * 2;
    for (let sx = -70; sx < W + 70; sx += FOG_SEG) {
      // tres senos incoformables: uno largo (la panza del banco), uno medio y uno corto (el grano
      // del borde). Deterministas y lentos — el banco respira al avanzar, no titila.
      const on = Math.sin(sx * 0.021 + run.dist * 0.02) * FOG_ONDA
        + Math.sin(sx * 0.062 - run.dist * 0.013) * FOG_ONDA * 0.55
        + Math.sin(sx * 0.147 + run.dist * 0.031) * FOG_ONDA * 0.28;
      const y0 = HOR + 1 + on;
      const alto = yFill - y0;
      for (let y = Math.max(HOR - FOG_ONDA * 2, y0); y < yFill; y++) {
        const f = Math.max(0, Math.min(1, (y - HOR) / (H - HOR)));
        ctx.globalAlpha = deck * (0.95 - f * 0.72) * Math.max(0, Math.min(1, (y - y0) / alto));
        px(sx, y, FOG_SEG, rowH, fogCol(f));
      }
    }
    // y de ahi para abajo, la cubierta llena. El color se INTERPOLA con la profundidad (fogCol):
    // mirando casi en vertical se ve HACIA ADENTRO del banco, donde no entra luz — eso da volumen
    // y ademas deja legible el HUD, que se dibuja sobre esta franja.
    for (let y = yFill; y < yEnd; y++) {
      const f = Math.min(1, (y - HOR) / (H - HOR));
      // LA LEY DE LA NIEBLA: tapa LEJOS y deja ver CERCA. Contra el horizonte se mira a lo largo
      // del banco —kilometros de bruma— y no se ve nada; justo debajo tuyo se lo mira casi en
      // vertical, o sea a traves de unos pocos metros, y el agua se ve. Antes iba de 0.88 a 0.58:
      // un vidrio esmerilado parejo, que tapaba tanto lo que tenias encima como lo que venia.
      ctx.globalAlpha = deck * (0.95 - f * 0.72);
      px(-70, y, W + 140, rowH, fogCol(f));
    }
  }
  // ---- VELO: adentro, el gris crece con la profundidad ----
  if (inside > 0.01) {
    const velo = inside * fade, LI = FOG_LINTERNA, visL = vis * LI.K;
    for (let y = HOR + 1; y < yEnd; y++) {
      const z = cam.y * F / (y - HOR);
      // niebla exponencial: la de siempre. A z = vis queda en 63%, a 2*vis en 86%.
      const aOut = velo * Math.min(0.96, 1 - Math.exp(-z / vis));
      // LA LINTERNA (data/tuning.js FOG_LINTERNA): por el carril de adelante del avion la vision rinde K veces mas, con
      // los bordes fundidos — afuera, la de siempre
      const aIn = velo * Math.min(0.96, 1 - Math.exp(-z / visL));
      const c = proj(plane.x, 0, z).x, hw = Math.abs(proj(plane.x + LI.ANCHO, 0, z).x - c), bw = hw * LI.BORDE;
      filaLinterna(y, c, hw, bw, aOut, aIn);
    }
    // EL CIELO tambien, pero DEGRADADO y no de un plumazo: adentro del banco lo que se ve arriba
    // es mas claro —es por donde se sale, y el juego entero empuja para alla— asi que la bruma se
    // cierra contra el horizonte y se abre hacia el cenit. De un solo rect plano salia otra losa.
    for (let y = -140; y <= HOR + 1; y++) {
      const u = Math.max(0, Math.min(1, (y + 140) / (HOR + 141)));   // 0 arriba del todo, 1 al horizonte
      // el minimo NO baja de 0.55: adentro del banco el cielo sigue lechoso. La regla del tramo es
      // "abajo ciego, arriba se ve" — arriba se VE, pero a traves de bruma.
      // ...SALVO EN UN CAÑON, donde arriba del horizonte no hay cielo sino ROCA A TREINTA METROS
      // (ver FOG_CALLE). El perfil vive en systems/fog.js porque es puro y ahi se puede probar.
      const t = Math.max(0, Math.min(1, (HOR - y) / FOG_CALLE));
      filaCanon(y, 1, fogT.c, c => velo * alfaCielo(u, t, c));
    }
  }
  // con el radar encima, el borde de la pantalla se tiñe de verde (drawRadarTinte) y sobre la niebla naranja se leia oliva: ahi, y solo ahi, vuelve a su gris
  if (fogT !== FOG_GRIS && tinteVis > 0.02 && deck > 0.01) {
    ctx.save(); ctx.beginPath(); ctx.rect(-70, HOR + 1, W + 140, yEnd - HOR); ctx.clip(); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = Math.min(1, tinteVis * deck);
    ctx.translate(W / 2, H / 2); ctx.scale(1, H / W); ctx.fillStyle = mascaraMarco(ctx, FOG_C); ctx.fillRect(-W, -W, W * 2, W * 2); ctx.restore();
  }
  radarEnNiebla(fade, inside);
  ctx.globalAlpha = 1;
}

// `alHorizonte` (13/11): lo que esta en el horizonte —el buque de la aproximacion— se dibuja DESPUES del suelo y
// ANTES de las lomadas: todo lo que se levanta esta mas cerca que el horizonte y lo tiene que tapar (el autor:
// "el barco del horizonte aparece por encima de algo fisico del pasillo")
// EL MAR Y LA TIERRA NUEVOS (22/12, UPGRADE): de principio a fin de la mision, con cualquier clima y con la base a la vista
let marNuevoVa = false, tierraVa = false;
export const tierraNuevaActiva = () => marNuevoVa && tierraVa;
export const marNuevoActivo = () => marNuevoVa;
function puedeMarNuevo(dv, landVisible) {
  tierraVa = false;
  if (geoExterna.on || !marNuevoListo()) return false;   // (LAS ISLAS son otro mundo, en 3D)
  if (upgrade('tierra') && tierraLista()) { laBase(dv, landVisible); tierraVa = hayTierraALaVista(dv); return true; }
  if (landVisible || cfg.terrain !== 'sea') return false;
  if (geoActiva()) for (let z = 1; z < 2500; z *= 1.12) { const s = sueloEn(dv + z); if ((s && s !== 'sea') || playaCerca(dv + z)) return false; }
  return true;
}
/** LA BASE DE DESPEGUE para la placa (render/tierra_nueva.js `BASE`): hasta donde llega, su pista y sus marcas, de data/runways.js. */
function laBase(dv, hay) {
  BASE.hay = hay; if (!hay) return;
  const R = RUNWAYS[cfg.runway] || RUNWAYS[0], asf = R.ground === 'asphalt', c = hex2rgb(R.surf || '#5c6164');
  BASE.fin = cfg.coast - dv; BASE.hw = asf ? 1e4 : R.hw || -1e3; BASE.alto = cfg.cliff ? PORT_H : 0;
  BASE.marcas = [asf || !R.center ? 0 : R.center === 'amarilla' ? 1 : 2, R.edge ? 1 : 0, R.skid ? 1 : 0, R.umbral && PLAYA_PUERTO.ON ? 1 : 0];
  BASE.medidas = [trocha, rueda, asf ? -PORT_AMP * 2 : PORT_AMP + PLAYA_PUERTO.PISTA_FIN, R.umbral ? PLAYA_PUERTO.PAD : 0]; BASE.color = c.map(v => v / 255);
}
function drawMarNuevo(dv, alHorizonte) {
  if (tierraVa) return drawTierraNueva(dv, alHorizonte);
  const clima = climaDe(cfg), olas = juntarOlas(dv), conC = olasConCresta();
  nuevoN++; geoFilas.mar = rowEnd() - HOR; geoFilas.tierra = geoFilas.costa = geoFilas.playa = 0; marFila.fill(1);
  silHay = false; siluetaAgua(dv, olas, clima, false, false, true);   // solo la cuenta: con ella se recorta lo de atras
  pintaMarNuevo(dv, clima, conC, MAR.sol, run.solTapado, bendW, cosasDelAgua(dv, clima), pieGigante(), piques);
  crestas(conC, dv, clima);
  ctx.globalAlpha = 1;
  if (alHorizonte) trasElAgua(alHorizonte);
  gigEmpieza(); lomadas();
}
let nuevoN = 0;
// LO QUE SIGUE DIBUJADO COMO SIEMPRE (las islas y los acantilados) toma los tonos del campo nuevo: pasto seco a contraluz, no verde
const LAND_N = { far: '#5b3d2a', mid: '#57462a', near: '#4b4226', tuft: '#a98a4a', rock: '#4a4036', furrow: '#2a2118' }, CLAND_N = { far: '#6b4d38', mid: '#76593f', near: '#7d6348', furrow: '#3d2f22' };
function paletaNueva(si) { if (si) { if (theme.land === LAND) theme.land = LAND_N; if (theme.cland === CLAND) theme.cland = CLAND_N; } else { if (theme.land === LAND_N) theme.land = LAND; if (theme.cland === CLAND_N) theme.cland = CLAND; } }
/** EL SUELO ENTERO con tierra a la vista (render/tierra_nueva.js): la costa, la playa que cruza, el campo y las lomas. */
function drawTierraNueva(dv, alHorizonte) {
  const clima = climaDe(cfg), olas = juntarOlas(dv), conC = olasConCresta(), geoOn = geoActiva();
  let mar = 0; for (let z = 1; z < 6000; z = z * 1.06 + 0.5) { const s = sueloEn(dv + z); if (s !== 'land' || playaCerca(dv + z)) { mar = 1; break; } }
  nuevoN++; geoFilas.mar = mar ? 1 : 0; geoFilas.tierra = 1; geoFilas.costa = geoFilas.playa = 0;
  silHay = false; if (mar) siluetaAgua(dv, olas, clima, false, true, true);
  const flota = cfg.terrain === 'coast' && !geoOn;
  const entre = alHorizonte || flota ? () => { if (flota) trasElAgua(drawFleet); if (alHorizonte) trasElAgua(alHorizonte); ctx.globalAlpha = 1; } : null;
  gigEmpieza(); const og = gigPend && gigLista.find(o => o.z > 0.35 || o.cola), gig = og ? { z: Math.max(0.36, og.z), pinta: () => { olasGigantes(run.dist, 0); gigPend = false; ctx.globalAlpha = 1; const v = gigVis[gigVis.length - 1]; if (v) gig.alto = cam.y + (HOR - v.tops[v.tops.length >> 1].y) * v.z / F; } } : null;
  pintaMarNuevo(dv, clima, conC, MAR.sol, run.solTapado, bendW, cosasDelAgua(dv, clima), pieGigante(), piques,
    { agua: mar, entre, gig, cosas: cosasDelCampo(dv), viento: PASTO_LEAN[clima] || 0 });
  if (mar) crestas(conC, dv, clima);
  ctx.globalAlpha = 1;
  if (geoOn || cfg.terrain === 'land') drawAlambre(dv, hayRelieve(cfg), geoOn);
  colinasPintadas(true);
  if (BASE.hay) { drawBaseVeg(dv, true); drawBanderaBase(dv); drawEstacionados(dv); drawLucesPista(dv); ctx.globalAlpha = 1; }
}
/** LA BANDERA DE LA BASE (22/12): al costado de la pista, entre los estacionados. Todas las bases de las que se sale son argentinas. */
function drawBanderaBase(dv) {
  const R = RUNWAYS[cfg.runway] || RUNWAYS[0], z = 54 - dv; if (!upg_('elementos') || z < 3 || 54 > cfg.coast - PORT_AMP - 20) return;
  const s = proj((R.hw || (R.ground === 'asphalt' ? 16 : 7)) + 8, cfg.cliff ? PORT_H : 0, z); banderaDeBase(s.x, s.y, s.k);
}
// LO QUE ESTA PARADO EN EL CAMPO (`h` > 0: tira sombra) y lo que lo cruza volando (`h` < 0: solo baja la luz alrededor)
const campoN = [], ALTO_CAMPO = { tree: 6, soldier: 1.8, tel: 9, poste: 8, mast: 12 }, NO_CAMPO = { ola: 1, salpica: 1, boom: 1, aro: 1 };
function cosasDelCampo(dv) {
  campoN.length = 0;
  for (const o of obstacles) { if (!(o.z > 4) || o.z > 380 || NO_CAMPO[o.type] || o.type === 'flag' && upg_('elementos') || o.done === true && o.boomT !== undefined || !Number.isFinite(o.x)) continue;
    if (!esTierraEn(o.x, dv + o.z)) continue;
    const vuela = VUELA[o.type] || (o.y || 0) > 5 + (o.gy || 0);
    campoN.push({ x: o.x, z: o.z, hw: Math.min(8, VUELA[o.type] || o.hw || o.r || (o.type === 'trench' && upg_('elementos') ? 3.2 : 1.6)), h: vuela ? -4 : Math.min(14, o.h || ALTO_CAMPO[o.type] || (o.type === 'trench' ? 1.4 : 3)) }); }
  return campoN.sort((a, b) => a.z - b.z);
}
// LO QUE HAY QUE VER SOBRE EL AGUA (22/12): lo que apoya en ella (`h` > 0: lleva reflejo y linea de flotacion) y lo que la
// cruza volando (`h` < 0: solo se apaga el sol alrededor). De cerca a lejos, con tope
const anchoApoya = o => { if (o.real) return 29; if (upg_('elementos') && o.type === 'mast') return 3; if (o.type !== 'mast') return APOYA[o.type]; const s = ((o.ph || 0) * 7.13) % 1; return s < 0.15 ? 3 : s < 0.30 ? 3.6 : 5.5; };   // (el mismo sorteo de barco de drawObstacle: pesquero, costero, fragata)
const APOYA = { mast: 5.5, lcu: 4.2 }, VUELA = { helo: 5, jet: 5, balloon: 3, birds: 4, radiosonda: 2, fuel: 1.5, bomb: 1.5 };
const cosasN = [];
function pieGigante() { const o = obstacles.find(o => o.type === 'ola' && o.kind === 'gigante' && o.z > 0.35); return o && !gigNueva() ? Math.max(Math.min(3.2, o.z * 0.6), o.z - o.wz * 1.25) : 0; }   // (25/12: la nueva trae su sombra; esta oscurecia tambien el mar de atras, que desde arriba se ve)
function cosasDelAgua(dv, clima) {
  cosasN.length = 0;
  for (const o of obstacles) { if (!(o.z > 4) || o.z > 420) continue;
    if (APOYA[o.type]) cosasN.push({ x: o.x, y: 0.4, z: o.z, hw: anchoApoya(o), h: o.h || 4 });
    else if (VUELA[o.type]) { cosasN.push({ x: o.x, y: o.y || 6, z: o.z, hw: VUELA[o.type], h: -4 });
      if (o.type === 'balloon') cosasN.push({ x: o.xa !== undefined ? o.xa : o.x, y: 1, z: o.z, hw: 0.8, h: 2 }); } }
  for (const m of missiles) if (m.z > 4 && m.z < 420) cosasN.push({ x: m.x, y: m.y, z: m.z, hw: 1.5, h: -2 });
  return cosasN.sort((a, b) => a.z - b.z);
}
export function drawSea(alHorizonte) {
  refreshGround();   // el suelo es TEMA: si cambio el cielo, cambian sus tablas
  rowH = hzWorld() ? 2 : 1;   // ver rowH: con el mundo derecho no cambia NADA del dibujo de siempre
  const landMode = cfg.terrain === 'land';
  const relieveOn = hayRelieve(cfg);
  const mojado = MOJADO_A[cfg.rain | 0] || 0;   // T6: cuanto oscurece la lluvia el suelo
  const coastMode = cfg.terrain === 'coast';
  // LA GEOGRAFIA (G1). Con ella el suelo deja de ser uno por cuadro y pasa a ser uno POR FILA:
  // cada fila ya sabe a que distancia esta, asi que la tierra que viene se pinta en las filas de
  // arriba mientras las de abajo siguen siendo mar — se la ve venir desde el horizonte. Sin ella,
  // `suelo` vale cfg.terrain en todas las filas y el raster es el de siempre, rama por rama.
  const geoOn = geoActiva();
  let nMar = 0, nTierra = 0, nCosta = 0, nPlaya = 0;
  const dv = run.dist + momentum.drift();   // distancia VISUAL (drift del momentum incluido)
  // sin base de despegue (misiones de REGRESO) no hay tierra al principio del mapa
  const landVisible = cfg.start !== 'air' && dv < cfg.coast + 80;
  marNuevoVa = MAR.va = upgrade('mar') && puedeMarNuevo(dv, landVisible);
  if (marNuevoVa) tonosDelClima();
  paletaNueva(marNuevoVa); TIERRA.va = marNuevoVa && tierraVa;
  if (marNuevoVa) { drawMarNuevo(dv, alHorizonte); return; }
  // ACANTILADO: la base esta sobre una MESETA a PORT_H. Para el raster eso es simplemente otra
  // altura de suelo: la camara la ve desde (cam.y - PORT_H) en vez de cam.y, asi que a una misma
  // fila de pantalla la meseta cae MAS CERCA en z que el mar. La pared del acantilado son las
  // filas donde ya pasaste el borde de la meseta pero el mar de esa fila todavia esta detras.
  // Sin acantilado camH === cam.y, zP === z, y esas filas no existen: el caso degenera al de antes.
  const camH = cfg.cliff ? cam.y - PORT_H : cam.y;
  const yEnd = rowEnd();
  marFila.fill(0);
  for (let y = HOR + 1; y < yEnd; y++) {
    const dy = y - HOR;
    const z = cam.y * F / dy;
    const wz = z + dv;
    const wzP = camH > 0.3 ? camH * F / dy + dv : 1e9;   // meseta (o el mismo suelo si no hay acantilado)
    // La profundidad normalizada se CLAVA en 1 pasando el borde: es la que elige el color del
    // degradado, y extrapolarla mas alla del primer plano da colores fuera de la rampa.
    const fRow = Math.min(1, dy / (H - HOR));
    if (landVisible && wzP < cfg.coast - PORT_AMP - PLAYA_MAX) {   // fila ENTERA de meseta: sin recorrer columnas (ni playa)
      const kM = F / (wzP - dv);
      ZB = bendW(wzP - dv) * kM;
      portRow(y, wzP, kM, -70, W + 70, fRow);
      continue;
    }
    if (landVisible && wz < cfg.coast + PORT_AMP + PORT_FOAM) {
      // FRANJA DE ORILLA: la salida del puerto no es una linea recta — a esta profundidad hay
      // columnas que todavia son tierra y otras que ya son agua. Se recorre la fila en pasos de
      // PORT_STEP px y se pintan TRAMOS, en vez de partir la fila en un punto (que es lo que se
      // puede hacer en COSTA, donde el corte es uno solo por fila).
      const k = F / z, kP = F / (wzP - dv);
      // DOS PLANOS EN LA MISMA FILA: el mar a su profundidad y la meseta a la suya, cada uno con
      // su escala — y por lo tanto con su propio corrimiento de carril. Se calculan los dos y se
      // le da a cada ayudante el suyo.
      const zbS = bendW(z) * k, zbP = bendW(wzP - dv) * kP;
      ZB = zbS;
      const f = fRow;   // ya viene clampeado en 1 (ver fRow)
      // (25/11, el autor: "arregla esa union entre pista y tierra"): si DESPUES de la base sigue TIERRA, la franja no
      // es una orilla — no hay agua ni rompiente: el campo de la base se funde con el de afuera en un borde mezclado
      const sigue = geoOn ? sueloEn(cfg.coast + PORT_AMP + PORT_FOAM + 2) : cfg.terrain;
      // (14/12) si sigue COSTA tambien es tierra: la orilla arranca lejos y entra en diagonal (ORILLA_BASE, data/tuning.js)
      const tierraSigue = !cfg.cliff && (sigue === 'land' || sigue === 'coast');
      px(-70, y, W + 140, rowH, tierraSigue ? groundCol(LAND_ST, f) : aguaCol(f));
      let land0 = null, rock0 = null, foam0 = null;
      const hayPlaya = PLAYA_PUERTO.ON && !cfg.cliff && !tierraSigue;   // (11/12: canto rodado y arena entre el campo y el agua)
      const flush = (sx) => {
        if (land0 !== null) { ZB = zbP; portRow(y, wzP, kP, land0, sx, f); ZB = zbS; land0 = null; }
        if (rock0 !== null) { cliffFace(y, k, rock0, sx, f); rock0 = null; }
        if (foam0 !== null) {
          if (tierraSigue) { ctx.globalAlpha = 0.5; px(foam0, y, sx - foam0, 1, '#323a2b'); ctx.globalAlpha = 1; }   // medio turba, medio campo
          else px(foam0, y, sx - foam0, 1, P.foam);
          foam0 = null;
        }
      };
      for (let sx = -70; sx <= W + PORT_STEP; sx += PORT_STEP) {
        // la orilla se evalua en la x de MUNDO de cada plano: la meseta con su propia escala
        // ⚠ ESTAS DOS SON PROYECCIONES INVERSAS (de pantalla a mundo), asi que el corrimiento
        // se RESTA. Sumarlo aca —el error facil— torceria la orilla al reves que el terreno y
        // la costa quedaria partida de la tierra.
        const edgeP = cfg.coast + portJut((sx - W / 2 - zbP) / kP + cam.x);
        const edge = cfg.coast + portJut((sx - W / 2 - zbS) / k + cam.x);
        const xwP = (sx - W / 2 - zbP) / kP + cam.x;
        // (11/12, el autor: "la linea entre el pasto y la arena mas irregular"): al seno largo se le suman un ruido medio
        // (lenguas de arena que se meten en el pasto y matas que bajan) y un serrucho fino por celda, todo fijo al mundo
        const playaW = hayPlaya ? PLAYA_PUERTO.ANCHO + PLAYA_PUERTO.ANCHO_VA * Math.sin(xwP * 0.07 + 0.8)
          + PLAYA_PUERTO.BORDE_VA * (ruido(xwP / 4.5, 1, 1999) - 0.5) * 2 + PLAYA_PUERTO.BORDE_FINO * (hash2(Math.floor(xwP * 1.5), 2003) - 0.5) * 2 : 0;
        if (hayPlaya && wzP < edgeP && wzP >= edgeP - playaW) { flush(sx); playaPuerto(sx, y, (edgeP - wzP) / playaW, xwP, wzP); continue; }
        const cls = wzP < edgeP ? 1                       // meseta / pista
          : wz < edge ? 3                                 // pared del acantilado
            : wz < edge + PORT_FOAM ? 2                   // rompiente
              : 0;                                        // mar
        if (cls === 1) { if (land0 === null) { flush(sx); land0 = sx; } }
        else if (cls === 3) { if (rock0 === null) { flush(sx); rock0 = sx; } }
        else if (cls === 2) {
          if (tierraSigue || !ORILLA.ON) { if (foam0 === null) { flush(sx); foam0 = sx; } }
          else { flush(sx); orillaViva(sx, y, (wz - edge) / PORT_FOAM, (sx - W / 2 - zbS) / k + cam.x, wz); }
        }
        else flush(sx);
      }
      flush(W + 70);
      continue;
    }
    const suelo = geoOn ? sueloEn(wz) : cfg.terrain;
    // LA PLAYA QUE CRUZA EL CARRIL (mar <-> tierra): esa fila se pinta por COLUMNAS, porque el
    // filo esta despeinado y a la misma profundidad hay agua, espuma, arena y turba.
    if (geoOn) {
      const pl = playaCerca(wz);
      if (pl) { playaRow(y, z, wz, fRow, pl); nPlaya++; marFila[y] = 2; continue; }
    }
    if (suelo === 'land') {                                              // TIERRA: gradiente continuo
      nTierra++;
      const f = fRow;   // ya viene clampeado en 1 (ver fRow)
      const k = F / z;
      ZB = bendW(z) * k;
      px(-70, y, W + 140, rowH, groundCol(LAND_ST, f));
      // VOLUMEN DE LA LOMA (T3). La cara que SUBE alejandose es la que nos da el frente: se
      // aclara; el lomo de atras se oscurece. Es lo unico que hace visible una loma ANTES de
      // estar encima — y una loma que no se ve venir no es terreno, es una trampa.
      // con geografia la loma escala con el tramo (`lomas`) y arranca plana en la costura
      const esc = geoOn ? escalaRelieve(wz) : (relieveOn ? 1 : 0);
      if (esc > 0) {
        const sh = tierraPend(cam.x, wz) * TIERRA_LUZ * 34 * esc;
        if (sh > 0.012 || sh < -0.012) {
          ctx.globalAlpha = Math.min(0.3, Math.abs(sh));
          px(-70, y, W + 140, rowH, sh > 0 ? '#f6f0dc' : '#0b0f09');
          ctx.globalAlpha = 1;
        }
      }
      if (Math.sin(wz * 0.13) + Math.sin(wz * 0.05) < -0.95) {           // surco SUAVE (antes corte duro)
        // PUNTEADO, no una raya de lado a lado: una linea entera cruzando la pantalla es un renglon
        ctx.globalAlpha = 0.32;
        const kS = F / z, iS = Math.floor(wz * 1.7);
        for (let j = 0; j < 14; j++) {
          if (hash2(iS, j * 53) < 0.4) continue;
          const x0 = (j / 14) * (W + 140) - 70 + hash2(iS, j * 53 + 1) * 20;
          px(x0, y, (W + 140) / 14 * (0.4 + hash2(iS, j * 53 + 2) * 0.5), 1, theme.land.furrow);
        }
        ctx.globalAlpha = 1;
      }
      turbalRow(y, wz, k);                                               // T5: los cortes de turba
      // LA LLUVIA MOJA EL SUELO (T6). Es un VELO sobre el color resuelto, no una paleta nueva:
      // la turba mojada es la misma turba mas oscura y mas fria, y hacerlo asi la deja funcionar
      // con los cinco climas de T1 en vez de pelearse con ellos.
      if (mojado > 0) { ctx.globalAlpha = mojado; px(-70, y, W + 140, rowH, '#0c1418'); ctx.globalAlpha = 1; }
      groundMottle(y, wz, k, W + 70);
      groundHaze(y, f, W + 140);
      continue;
    }
    if (suelo === 'coast') {
      // COSTA: cada fila se parte en la LINEA DE COSTA — que SERPENTEA (shoreAt(wz), senos en
      // coordenadas de mundo): tierra arenosa a la izquierda, playa ancha, rompiente, y mar.
      nCosta++;
      marFila[y] = 2;   // fila MIXTA: la profundidad pinta solo del lado del agua
      const k = F / z;
      ZB = bendW(z) * k;
      // CON GEOGRAFIA la orilla ENTRA y SALE corriendose desde el costado (orillaS), y la tierra
      // puede estar a la DERECHA: esa costa es la de la izquierda en ESPEJO. Se dibuja la de
      // siempre con la camara reflejada y un reflejo del canvas encima — asi el moteado, el kelp,
      // la resaca y la bruma salen gratis, sin una segunda version de cada uno.
      const shoreW = geoOn ? orillaS(wz) : shoreAt(wz);
      const espejo = geoOn && ladoEn(wz) < 0;
      const camX = espejo ? -cam.x : cam.x;
      if (espejo) { ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); ZB = -ZB; }
      try {
      const sandSx = W / 2 + (shoreW - SAND_W - camX) * k + ZB;
      const shoreSx = W / 2 + (shoreW - camX) * k + ZB;
      const f = fRow;   // ya viene clampeado en 1 (ver fRow)
      px(-70, y, Math.max(0, sandSx + 70), rowH, groundCol(CLAND_ST, f));
      if (Math.sin(wz * 0.13) + Math.sin(wz * 0.05) < -0.95) {
        ctx.globalAlpha = 0.4; px(-70, y, Math.max(0, sandSx + 70), 1, theme.cland.furrow); ctx.globalAlpha = 1;
      }
      groundMottle(y, wz, k, sandSx, camX);
      // playa: arena mojada cerca del agua, seca contra la tierra
      const sandW2 = Math.max(1, shoreSx - sandSx);
      px(sandSx, y, sandW2, 1, arenaCol(f));
      // LA RESACA (T4). El agua SUBE por la arena y se retira: la lengua de esta fila sale de
      // `resaca()`, que tiene fase por posicion a lo largo de la orilla — asi la playa no rompe
      // toda junta y se ve la lengua correr por la costa.
      const swash = resaca(wz, run.t);
      const swashSx = shoreSx - sandW2 * swash;
      // ARENA MOJADA: la franja que la lengua ya destapo, entre la marca de la subida mas alta y
      // el agua de ahora. Va del lado de TIERRA del filo —es lo que el agua dejo atras— y es la
      // mitad que hace legible el movimiento: sin ella sube y baja una raya blanca sola.
      const maxSx = shoreSx - sandW2 * RESACA_MAX;
      px(maxSx, y, Math.max(0, swashSx - maxSx), 1, mez('#5d5546', '#6a6254', (f - 0.3) / 0.2));
      px(swashSx, y, Math.max(0, W + 70 - swashSx), 1, aguaCol(f));
      // KELP (T4.3): el alga del bajo. Malvinas es kelp puro, y ademas le da textura al agua
      // somera, que sin esto es una banda lisa de color.
      kelpRow(y, wz, k, shoreW, camX);
      // LA LENGUA: la espuma va en el BORDE del agua, que ahora se mueve. Mas brillante cuanto
      // mas alto llego (la lengua que mas sube es la que mas rompe).
      ctx.globalAlpha = 0.3 + 0.6 * (swash / RESACA_MAX);
      px(swashSx - 1, y, 2.5, 1, P.foam);
      ctx.globalAlpha = 1;
      groundHaze(y, f, W + 140);   // la bruma cruza tierra, playa y agua: unifica la escena
      } finally { if (espejo) { ctx.restore(); ZB = -ZB; } }
      continue;
    }
    nMar++;
    marFila[y] = 1;   // la PROFUNDIDAD (manchas de hondo y bajio) va despues, en su pasada
    // base oscura del mar (degradado por profundidad) para que los puntos resalten
    const f = fRow;   // ya viene clampeado en 1 (ver fRow)
    px(-70, y, W + 140, rowH, aguaCol(f));
  }
  if (landVisible) { drawBaseVeg(dv); drawEstacionados(dv); drawLucesPista(dv); }
  if (nMar || nCosta || nPlaya) profundidad(HOR + 1, yEnd, dv);
  geoFilas.mar = nMar; geoFilas.tierra = nTierra; geoFilas.costa = nCosta; geoFilas.playa = nPlaya;
  if (geoOn) {
    // CON GEOGRAFIA cada pasada recorre SU suelo banda por banda: las matas donde hay tierra, los
    // puntos del oleaje donde hay agua. Se saltean enteras si en pantalla no hay nada de lo suyo.
    if (nTierra || nCosta || nPlaya) drawLand(false, true);
    silHay = false;
    if (nMar || nCosta || nPlaya) drawSeaDots(landVisible, false, true);
    if (alHorizonte) trasElAgua(alHorizonte);
    gigEmpieza();
    lomadas();
    return;
  }
  silHay = false;
  if (landMode) drawLand();
  else if (coastMode) {
    drawLand(true);                    // matas SECAS, solo del lado de tierra (limite por fila)
    drawSeaDots(landVisible, true);    // oleaje solo del lado del agua (limite por fila)
    trasElAgua(drawFleet);             // la flota de desembarco en el horizonte
  } else drawSeaDots(landVisible);
  if (alHorizonte) trasElAgua(alHorizonte);
  gigEmpieza();
  lomadas();
}

/** LOS PIQUES de las municiones que cayeron (core/fx.js `piqueMunicion`): un penacho en V corta que
 *  CRECE desde el agua hacia arriba (PIQUE.SUBE), con espuma en la base, y despues se apaga y se
 *  achata hasta su VIDA. Del color de la espuma del agua y no blanco puro, con el brillo de la base
 *  tenue: tiene que leerse como agua levantada, no como una luz. Va con el suelo, antes de lo que vuela. */
// (3/10, el autor: "los efectos de las balas en el suelo no se ven"): ya no van con el suelo — las
// matas y las lomadas los tapaban. Los llama game.js despues de los obstaculos, antes de la niebla.
export function drawPiques() {
  dibujaImpactos();   // (23/12, UPGRADE: los chispazos de las balas en la chapa — render/fuego_nuevo.js)
  const C = PIQUE;
  for (let i = piques.length - 1; i >= 0; i--) {
    const p = piques[i], edad = run.t - p.t0, vida = C.VIDA * (0.7 + 0.3 * p.alto);
    if (p.ola) p.wz = run.dist + p.ola.z + p.dz;   // (24/12: el que dio en una ola viaja con ella)
    const z = p.wz - run.dist;
    if (edad < 0 || edad > vida || z < 2 || p.ola && !(p.ola.z > 2)) { piques.splice(i, 1); continue; }
    const s = proj(p.x, p.y0, z), k = s.k;
    if (s.x < -40 || s.x > W + 40) continue;
    const u = edad / vida, t = Math.min(1, edad / C.SUBE), sube = 1 - (1 - t) * (1 - t);   // sale rapido y frena
    const a = Math.min(1, edad / 0.04) * (1 - u) * (1 - u * 0.5) * (p.tierra ? C.TIERRA_A : 1);
    // DE ABAJO HACIA ARRIBA: la altura arranca en cero; con minimos para que de lejos siga siendo raya
    // …y despues SE DERRUMBA: el agua que subio vuelve a caer mientras se apaga
    const alto = Math.max(6, Math.min(C.ALTO_PX, k * C.ALTO * p.alto)) * sube * (1 - 0.6 * u * u);
    if (alto < 0.5) continue;
    const abajo = Math.max(1, k * C.BOCA * p.ancho);
    const arriba = Math.max(1.4, k * C.ABRE * p.ancho) * (0.7 + 0.3 * sube + 0.4 * u);   // la V se abre
    if (aguaNueva() && !p.tierra) { penacho(s, { t: edad, vida, x: p.x + p.t0 * 7 }, Math.max(6, Math.min(C.ALTO_PX, k * C.ALTO * p.alto)) / k, { ancho: Math.max(1.2, k * C.ABRE * p.ancho) / k, subeT: C.SUBE, caeT: vida * 0.6, denso: 0.7 }); continue; }
    if (p.tierra && fuegoNuevo()) { salpicaTierra(s, edad, vida, Math.max(6, Math.min(C.ALTO_PX, k * C.ALTO * p.alto)) / k, Math.max(1.2, k * C.ABRE * p.ancho) / k, Math.round(p.x * 71 + p.t0 * 977), p.rgb === PIQUE.ARENA.rgb ? 'arena' : 'turba'); continue; }
    const rgb = p.rgb;   // el agua, o el color de ESE suelo (arena, turba)
    // el penacho: una V corta, opaca abajo y que se pierde arriba
    const g = ctx.createLinearGradient(0, s.y, 0, s.y - alto);
    g.addColorStop(0, 'rgba(' + rgb + ',' + (0.85 * a).toFixed(3) + ')');
    g.addColorStop(0.55, 'rgba(' + rgb + ',' + (0.5 * a).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(s.x - abajo, s.y); ctx.lineTo(s.x - arriba, s.y - alto);
    ctx.lineTo(s.x + arriba, s.y - alto); ctx.lineTo(s.x + abajo, s.y);
    ctx.closePath(); ctx.fill();
    // el alma: una raya central un poco mas clara y mas corta (espuma, no luz)
    const g2 = ctx.createLinearGradient(0, s.y, 0, s.y - alto * 0.75);
    const alma = p.tierra ? rgb : C.ESPUMA_RGB;
    g2.addColorStop(0, 'rgba(' + alma + ',' + (0.7 * a).toFixed(3) + ')');
    g2.addColorStop(1, 'rgba(' + alma + ',0)');
    ctx.fillStyle = g2;
    const al = Math.max(1, abajo * 0.6);
    ctx.fillRect(s.x - al / 2, s.y - alto * 0.75, al, alto * 0.75);
    // la espuma de la base, achatada sobre el agua (tenue: el brillo fuerte la hacia una lampara)
    const r = Math.max(3, k * C.BRILLO * p.ancho);
    ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1, 0.3);
    const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    rg.addColorStop(0, 'rgba(' + alma + ',' + (0.6 * a).toFixed(3) + ')');
    rg.addColorStop(0.5, 'rgba(' + rgb + ',' + (0.3 * a).toFixed(3) + ')');
    rg.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = rg; ctx.fillRect(-r, -r, 2 * r, 2 * r);
    ctx.restore();
    // EL ROCIO DEL PIQUE (11/12, el autor: "mejorar el agua y sus salpicaduras"): arriba de la V, una nubecita de puntos de un
    // pixel que sube y se abre mientras el penacho se apaga (render/rocio.js). Pocos puntos: hay muchos piques a la vez
    rocio(ctx, s.x, s.y - alto * 0.85, arriba * (1.2 + u * 1.2), Math.max(1, alto * 0.3), Math.min(14, 4 + k * 2), (p.t0 * 1000) | 0,
      'rgb(' + alma + ')', a * 0.85, alto * 0.25 * u);
  }
}

// ---------------------------------------------------------------- LA PROFUNDIDAD DEL MAR
// (2/10: "¿podemos mejorar el efecto del mar para dibujar profundidad? Algunos lugares mas claros o
// mas oscuros"). El mar abierto era un degradado parejo de horizonte a primer plano: plano, sin
// fondo. Ahora tiene MANCHAS fijas al mundo —lo hondo mas oscuro, los bajios mas claros, con el
// `deep` de cada paleta de agua— en tres escalas: el tono largo de una fosa contra una plataforma
// (cientos de metros: cambia mientras volas), las manchas, y las vetas finas. Se posterizan en tres
// niveles de cada lado, que es el idioma del pixel del resto del agua: el borde de una mancha baja
// en escalones y no corta de golpe.
//
// LO QUE NO SE PUEDE: con el ojo a cuatro metros una fila cerca del horizonte abarca decenas de
// metros de mar, y una mancha mas chica que eso titila de cuadro a cuadro. Asi que cada escala se
// apaga sola cuando la fila ya es mas larga que ella (MAR_HONDO.CELDA), y lo que queda contra el
// horizonte es solo el tono largo.
//
// SE PINTA EN FRANJAS, no por fila: abajo de la pantalla cientos de filas caen en los mismos pocos
// metros de mar, y se juntan mientras la profundidad cambie menos que MAR_HONDO.DZ. Va despues del
// raster y antes de las olas (los puntos quedan encima).
//
// EL BAJIO (2/10: "aclara el agua alrededor de las islas y costas"): el agua se aclara cuanto mas
// cerca de tierra esta (`bajioEn`, core/geografia.js) —la plataforma de una isla o de una costa es
// agua baja— y pegado a la orilla llega a un cuarto nivel de claro que el mar abierto no alcanza.
// Por eso entran tambien las filas de COSTA y de PLAYA (`marFila` = 2, mixtas): ahi se pinta solo
// el lado del agua. La orilla del puerto sigue con su propio dibujo.
const marFila = new Uint8Array(H + UNDER + 2);   // (con el mundo girado se dibuja por debajo del borde)
function profundidad(y0, y1, dv) {
  const M = MAR_HONDO, k0 = cam.y * F;
  const claro = theme.water.deep;
  let y = y0;
  while (y < y1) {
    if (!marFila[y]) { y++; continue; }
    const z = k0 / (y - HOR);
    // la franja: filas de mar seguidas mientras el mar cambie menos de DZ (relativo a su distancia)
    let yb = y + 1;
    const zTope = z - Math.max(M.DZ, z * M.DZ_REL);
    let mixta = marFila[y] === 2;
    // A LO SUMO TRES FILAS por grupo (el autor, 4/10: "la costa tiene cuadrados"): cerca de la camara
    // la profundidad cambia poco por fila y un grupo juntaba decenas — cada bloque de PASO px quedaba
    // altisimo y el bajio se leia en escalones. Con tres filas el bloque es una baldosa chica que
    // sigue la curva.
    while (yb < y1 && yb - y < 3 && marFila[yb] && k0 / (yb - HOR) > zTope) { if (marFila[yb] === 2) mixta = true; yb++; }
    // cuanto mar abarca UNA fila aca: lo que decide que escalas se pueden ver sin titilar
    const dzFila = z * z / k0;
    const w1 = Math.max(0, Math.min(1, 1.6 - dzFila / (M.CELDA[1] * 0.25)));
    const w2 = Math.max(0, Math.min(1, 1.6 - dzFila / (M.CELDA[2] * 0.25)));
    // y la escala de todo junto, para que ninguna capa mande la cuenta sola
    const wT = M.PESO[0] + M.PESO[1] * w1 + M.PESO[2] * w2;
    const zm = (z + k0 / (yb - 1 - HOR + 1e-6)) * 0.5, wz = zm + dv;
    const k = F / zm, zb = bendW(zm) * k;
    bajioFila(wz, M.BAJIO_D);   // la tierra cercana a esta profundidad (islas, costa, playa)
    const alto = yb - y + (rowH - 1);
    // …Y CADA GRUPO ARRANCA CORRIDO un poco (fijo por profundidad de mundo, no titila): con todos
    // empezando en la misma columna, los bordes de los grupos se alineaban en escalera
    const corr = -70 - ((hash2(Math.floor(wz * 3), 5) * M.PASO) | 0);
    let nivel0 = 0, x0 = corr;
    for (let sx = corr; sx <= W + 70 + M.PASO; sx += M.PASO) {
      let nivel = 0;
      if (sx <= W + 70) {
        const wx = (sx - W / 2 - zb) / k + cam.x;
        let n = M.PESO[0] * ruido(wx / M.CELDA[0], wz / M.CELDA[0], 811);
        if (w1 > 0) n += M.PESO[1] * w1 * ruido(wx / M.CELDA[1], wz / M.CELDA[1], 823);
        if (w2 > 0) n += M.PESO[2] * w2 * ruido(wx / M.CELDA[2], wz / M.CELDA[2], 829);
        // el nivel: cuantos CORTES pasa el ruido de cada lado del medio (- hondo, + bajio)
        // EL BAJIO: cuanto mas cerca de tierra, mas claro (y lo hondo se apaga). En una fila mixta
        // —costa, playa— lo que ya es tierra no se pinta
        const d = bajioEn(wx);
        if (mixta && (d < 2 || (d < 14 && esTierraEn(wx, wz)))) nivel = 0;
        else {
          const b = 1 - d / M.BAJIO_D;
          const v = n / wT - 0.5 + M.BAJIO_K * b * Math.sqrt(b), a = Math.abs(v);
          if (M.SUAVE) {
            // (el degrade continuo: 0 en el primer corte, 1 en el ultimo — en lo hondo, en el penultimo,
            // que es donde lo hondo llegaba a su tope)
            const tope = v < 0 ? M.CORTE[M.HONDO.length - 1] : M.CORTE[M.CORTE.length - 1];
            let s = Math.max(0, Math.min(1, (a - M.CORTE[0] * 0.5) / (tope - M.CORTE[0] * 0.5)));
            s = s * s * (3 - 2 * s);
            nivel = Math.round(s * M.NIVELES) * (v < 0 ? -1 : 1);
          } else {
            let c = 0;
            while (c < M.CORTE.length && a > M.CORTE[c]) c++;
            nivel = v < 0 ? -Math.min(c, M.HONDO.length) : c;
          }
        }
      }
      if (nivel === nivel0) continue;
      if (nivel0 !== 0) {
        ctx.globalAlpha = M.SUAVE ? (nivel0 < 0 ? -nivel0 * M.HONDO[M.HONDO.length - 1] : nivel0 * M.BAJO[M.BAJO.length - 1]) / M.NIVELES
          : nivel0 < 0 ? M.HONDO[-nivel0 - 1] : M.BAJO[nivel0 - 1];
        px(x0, y, sx - x0, alto, nivel0 < 0 ? '#000000' : claro);
      }
      nivel0 = nivel; x0 = sx;
    }
    y = yb;
  }
  ctx.globalAlpha = 1;
}

/** LAS LOMADAS de afuera del carril (render/colinas.js): despues del suelo y sus matas, que tapan.
 *  Solo lo que esta MAS LEJOS que la isla mas lejana: lo de adelante lo sigue `drawIslas`, entre isla
 *  e isla, para que la silueta de una isla lejana no pinte encima de una lomada cercana. */
function lomadas() {
  let corte = 0;
  for (const r of geo.islas) corte = Math.max(corte, r.d1 - run.dist);
  drawColinas(corte);
}

/** Cuantas filas de cada suelo pinto el ultimo cuadro. La lee la sonda `__geofilas`: es la
 *  prueba de que la tierra SE VE VENIR — con el avion sobre el mar, el cuadro ya tiene filas de
 *  tierra arriba. */
const geoFilas = { mar: 0, tierra: 0, costa: 0, playa: 0 };

/** UNA FILA DE PLAYA que cruza el carril (G1). A esta profundidad el filo despeinado deja agua,
 *  espuma, arena y turba segun la columna, asi que se recorre en pasos y se pintan TRAMOS — el
 *  mismo metodo que la franja de orilla del puerto. La clase de cada columna sale de
 *  `playaClase`, la misma que usa el vuelo para decidir si rozas agua o suelo. */
function playaRow(y, z, wz, f, pl) {
  const k = F / z;
  ZB = bendW(z) * k;
  px(-70, y, W + 140, rowH, aguaCol(f));
  const arena = arenaCol(f), turba = groundCol(LAND_ST, f);
  const PASO = 3;
  let clase = -1, x0 = -70;
  for (let sx = -70; sx <= W + 70 + PASO; sx += PASO) {
    const c = sx > W + 70 ? -1 : playaClase((sx - W / 2 - ZB) / k + cam.x, wz, pl);
    if (c === clase) continue;
    if (clase > 0) px(x0, y, sx - x0, rowH, clase === 1 ? P.foam : clase === 2 ? arena : turba);
    clase = c; x0 = sx;
  }
  groundHaze(y, f, W + 140);
}

// FLOTA BRITANICA en el horizonte (decorado del mapa COSTA): siluetas fondeadas mar adentro,
// del lado del agua. Parallax suave — son el telon del desembarco, las barcazas salen de aca.
function drawFleet() {
  ctx.globalAlpha = 0.85;
  for (let i = 0; i < 3; i++) {
    const bx = W * 0.66 + i * 62 - cam.x * 1.6 + Math.sin(i * 3.7) * 14;
    if (bx < W * 0.58) continue;                       // nunca sobre la tierra (la orilla serpentea)
    if (vidaNueva() && barcoLejos(i, bx)) continue;    // (22/12, UPGRADE: render/vida_nueva.js)
    const bw = 30 - i * 5;
    px(bx, HOR - 2.5, bw, 2.5, '#39424a');                          // casco
    px(bx + bw * 0.32, HOR - 5, bw * 0.2, 2.5, '#465059');          // superestructura
    px(bx + bw * 0.6, HOR - 4, Math.max(1, bw * 0.05), 1.5, '#465059');   // mastil
  }
  ctx.globalAlpha = 1;
}

// hash entero → [0,1). Bien distribuido (a diferencia de sin(combinación lineal), que hace bandas
// diagonales/moiré). Estable por celda del mundo: los matojos no titilan ni se mueven al volar.
function hash2(a, b) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// GRADIENTES Y PASTO DEL SUELO ACTIVO. Antes eran dos `const` calculadas una vez al importar, y
// eso era exactamente lo que clavaba la turba en un solo verde: la paleta del suelo ahora es TEMA
// (theme.land / theme.cland, PLAN_TIERRA_COSTA T1) y cambia con el cielo.
//
// Se recalculan SOLO cuando cambia la paleta, no por fila ni por cuadro: se compara la referencia
// del objeto, que es barato y exacto porque `applyTheme` asigna el estilo entero.
let LAND_ST, CLAND_ST, TUFTS, TUFT_TIP, TUFTS_DRY, TUFT_TIP_DRY;
let palLand = null, palCland = null;

// VARIANTES DE PASTO a partir de UN color. El campo no puede ser de un solo verde —seis tonos son
// los que le dan grano— pero tampoco puede haber seis listas escritas a mano por clima: seria
// garantizar que un dia una quede desfasada. Se derivan del `tuft` del estilo multiplicando el
// brillo; la punta va mas clara, que es lo que le da volumen al matojo.
const TUFT_F = [1.0, 1.13, 0.84, 1.26, 0.75, 1.34];
const mul = (hex, f) => {
  const [r, g, b] = hex2rgb(hex);
  const c = v => Math.max(0, Math.min(255, Math.round(v * f)));
  return 'rgb(' + c(r) + ',' + c(g) + ',' + c(b) + ')';
};
const tuftSet = (hex, tip) => TUFT_F.map(f => mul(hex, f * (tip ? 1.3 : 1)));

/** Refresca las tablas del suelo si cambio el tema. La llama drawSea antes de pintar una fila. */
function refreshGround() {
  if (theme.land !== palLand) {
    palLand = theme.land;
    LAND_ST = mkStops(palLand);
    TUFTS = tuftSet(palLand.tuft, false);
    TUFT_TIP = tuftSet(palLand.tuft, true);
  }
  if (theme.cland !== palCland) {
    palCland = theme.cland;
    CLAND_ST = mkStops(palCland);
    // el pasto SECO de la costa sale del mismo tono de la arena, aclarado: es el pasto que crece
    // sobre la duna, no el de la turba
    TUFTS_DRY = tuftSet(palCland.near, false);
    TUFT_TIP_DRY = tuftSet(palCland.near, true);
  }
}
refreshGround();

// paleta de matojos: varios verdes + un par secos/amarillentos, para que el pasto no sea monocromo.
// TUFT_TIP es la punta iluminada de cada uno (mismo índice) → le da volumen en vez de ser un rect plano.


// matas/rocas dispersas sobre la tierra (parallax de movimiento a ras del suelo). La posición y el
// color salen de un hash por celda: distribución aleatoria de verdad (sin patrón) y colores variados.
// pasto seco de la costa (arenoso, casi sin verde) — mismo indice que TUFTS


/** LA INCLINACION DEL PASTO en un punto del mundo (T2). Vive afuera del loop —y exportada— por
 *  la misma razon que `seaH` vive en core/sea.js: lo que se mide desde afuera tiene que ser lo
 *  MISMO que dobla los matojos en pantalla, no una copia parecida.
 *
 *  Devuelve fraccion de la altura del matojo: 0 = parado, 0.68 = tumbado por la tormenta. */
export function pastoLean(wx, wz, t, clima) {
  const amp = PASTO_LEAN[clima] || 0;
  if (amp === 0) return 0;
  // parte CONSTANTE (el viento que sopla siempre) + parte ONDA (la racha que cruza). Solo onda
  // seria un pasto que se para del todo entre racha y racha, que no es lo que hace el viento.
  return amp * ((1 - PASTO_ONDA) + PASTO_ONDA * (0.5 + 0.5 * Math.sin(wx * PASTO_KX + wz * PASTO_KZ - t * PASTO_V)));
}

/** TURBAL (T5): el tablero de turba cortada, fila por fila. Se pinta en el raster —y no como
 *  prop— porque es EL SUELO lo que esta cortado: un rectangulo oscuro con la cara del corte
 *  levantada. Es lo que hace que el campo se lea trabajado y no salvaje. */
function turbalRow(y, wz, k) {
  const t = turbalAt(wz);
  if (!t) return;
  const sx0 = W / 2 + (t.x0 - cam.x) * k + ZB, sx1 = W / 2 + (t.x1 - cam.x) * k + ZB;
  if (sx1 < -70 || sx0 > W + 70) return;
  const x0 = Math.max(-70, sx0), w = Math.min(W + 70, sx1) - x0;
  if (w <= 0) return;
  ctx.globalAlpha = t.cara ? 0.75 : 0.45;
  px(x0, y, w, 1, t.cara ? '#6b5f3f' : theme.land.furrow);   // la cara del corte va CLARA: es turba fresca
  ctx.globalAlpha = 1;
}

/** KELP (T4.3): manchas oscuras de alga en el bajo, mar adentro de la orilla. Deterministas por
 *  banda de mundo —como el moteado del suelo— asi el alga esta SIEMPRE en el mismo lugar del mar
 *  y no titila; el kelp de verdad tampoco se muda. */
function kelpRow(y, wz, k, shoreW, cx = cam.x) {
  const band = Math.floor(wz / 5);
  for (let i = 0; i < 3; i++) {
    const h1 = hash2(band, i * 977 + 31);
    if (h1 < 0.55) continue;
    const off = 2 + hash2(band, i * 977 + 53) * KELP_W;
    const sx = W / 2 + (shoreW + off - cx) * k + ZB, w = (3 + h1 * 7) * k;
    if (sx + w < -70 || sx > W + 70) continue;
    ctx.globalAlpha = KELP_A * (0.6 + h1 * 0.4);
    px(sx, y, w, 1, '#0f1a14');
    ctx.globalAlpha = 1;
  }
}

// CHARCOS PINTADOS en el ultimo cuadro (T6). La sonda tiene que poder mirar lo que SE DIBUJO —
// no la perilla— o estaria probando que una constante vale lo que vale.
let charcosN = 0, charcosUlt = 0;

function drawLand(coastMode, geoOn) {
  // pasos DIVIDIDOS por U al subir la resolucion: sin esto se dibujaria la misma cantidad de
  // matas pero 1.5x mas grandes (misma imagen agrandada). Bajarlos es lo que convierte los
  // pixeles nuevos en densidad real.
  const SPX = 2.8, SPZ = 2.8, farZ = 190;
  const dv = run.dist + momentum.drift();
  // EL VIENTO (T2). Se resuelve UNA vez por cuadro, no por matojo: adentro del loop daria siempre
  // lo mismo y se pagaria miles de veces (la regla §1.5 del plan, la misma del mar).
  const climaP = climaDe(cfg);
  const quieto = (PASTO_LEAN[climaP] || 0) === 0;
  const relieve = hayRelieve(cfg);
  const mojado = MOJADO_A[cfg.rain | 0] || 0;
  charcosN = 0;
  mcQuieto = quieto; mcClima = climaP;
  const startZ = Math.max(cfg.coast + 2, Math.ceil((dv + 4) / SPZ) * SPZ);
  drawManchones(dv, farZ, coastMode, geoOn, relieve);
  for (let wz = startZ; wz < dv + farZ; wz += SPZ) {
    const iz = Math.round(wz / SPZ);
    // GEOGRAFIA (G1): el suelo de ESTA banda. Sin geografia, el de la mision entera, como siempre.
    let secas = coastMode, relB = relieve, S = 0, sL = 1, playa = null;
    if (geoOn) {
      const suelo = sueloEn(wz);
      playa = playaCerca(wz);
      if (suelo === 'sea' && !playa) continue;
      secas = suelo === 'coast';
      relB = suelo === 'land' && escalaRelieve(wz) > 0;
      if (secas) { S = orillaS(wz); sL = ladoEn(wz); }
    }
    // ANCHO por profundidad: en coordenadas de mundo, cuánto hay que barrer para tapar TODO el
    // ancho de pantalla a esta fila (antes era fijo ±74 → dejaba huecos en los bordes lejanos).
    // +20px de margen; tope de 340 para no iterar de más en la banda del horizonte.
    const halfW = Math.min(340, (W / 2 + 20) * (wz - dv) / F);
    // el EJE DE LA PANTALLA a esta profundidad (zigzag Z1): las matas se dibujan con proj() y ya
    // doblan, pero la ventana de cuales se recorren tiene que acompañar o el campo se corta.
    const cxL = cam.x - bendW(wz - dv);
    // costa: el limite es LA ORILLA de esta fila (serpentea) menos el ancho de playa
    // (G1: la tierra de la costa puede estar a la DERECHA — entonces lo que se recorta es el inicio)
    let wxIni = cxL - halfW, wxEnd = cxL + halfW;
    if (!geoOn) { if (coastMode) wxEnd = Math.min(wxEnd, shoreAt(wz) - SAND_W - 0.5); }
    else if (secas) {
      if (sL > 0) wxEnd = Math.min(wxEnd, S - SAND_W - 0.5);
      else wxIni = Math.max(wxIni, -(S - SAND_W - 0.5));
    }
    for (let wx = Math.ceil(wxIni / SPX) * SPX; wx < wxEnd; wx += SPX) {
      const ix = Math.round(wx / SPX);
      const h1 = hash2(ix, iz);
      // EL PEDRERO (T5) se consulta ANTES de la densidad: adentro del rio de piedra el suelo esta
      // lleno, y el sorteo disperso del pasto lo dejaria ralo — un pedrero con claros no es un
      // pedrero, es pasto gris.
      const ped = secas ? 0 : pedreroAt(wx, wz);
      if (h1 < 0.5 && ped < 0.3) continue;                               // densidad dispersa
      const h2 = hash2(ix + 1013, iz - 271), h3 = hash2(ix - 577, iz + 977);
      // JITTER: se corre la mata dentro de su celda → rompe la grilla (esto mata el look de patrón)
      const jx = wx + (h2 - 0.5) * SPX * 1.7, jz = wz + (h3 - 0.5) * SPZ * 1.7;
      // en la banda de la PLAYA que cruza, pasto solo donde ya es turba (ni en la arena ni en el agua)
      if (playa && playaClase(jx, jz, playa) < 3) continue;
      const camZ = jz - dv;
      if (camZ < 2) continue;
      const k = F / camZ;
      // (6/12, el autor: la parte lejana sin pastizal "blurreala un poco como para marcar lejania"): el pasto ya no se
      // corta en farZ con un 20 % de alfa — se va del todo en el ultimo tercio (colinas.js pastoFade, la misma de las lomas)
      const fade = pastoFade(camZ);
      if (fade <= 0.03) continue;
      // EL PASTO SE LEVANTA CON LA LOMA (T3). Es la mitad visible de la fase: el raster de color
      // no se mueve (ver divergencia 10 del plan), asi que lo que dibuja el terreno es esto.
      const gyT = geoOn ? (relB ? alturaSuelo(jx, jz) : 0) : (relieve ? tierraH(jx, jz) : 0);
      const s = proj(jx, gyT, camZ);
      if (s.x < -4 || s.x > W + 4 || s.y < HOR) continue;
      ctx.globalAlpha = fade * 0.85;
      // CHARCO (T6): el agua se junta en los BAJOS, que es donde se junta de verdad. Por eso esta
      // fase depende de T3 — sin relieve no hay bajo, y los charcos quedarian salpicados al azar
      // por una loma que no existe, que es la clase de detalle que se nota que es falso.
      if (mojado > 0 && relB && gyT < TIERRA_AMP * CHARCO_H && h2 < CHARCO_P) {
        charcosN++;
        const pw = Math.max(1, k * (1.1 + h3 * 1.4)), phh = Math.max(1, k * 0.3);
        ctx.globalAlpha = fade * (0.4 + mojado * 1.6);
        px(s.x - pw / 2, s.y - phh, pw, phh, theme.sky.skyMid);          // el charco REFLEJA el cielo
        px(s.x - pw / 2, s.y - phh, pw, Math.max(1, phh * 0.35), theme.sky.horizon);
        // TORMENTA: el agua ya no se queda quieta, corre. El reguero sale del charco ladera abajo.
        if ((cfg.rain | 0) >= 3) px(s.x - pw * 0.12, s.y - phh - k * 0.9, Math.max(1, pw * 0.22), k * 0.9, theme.sky.skyMid);
        ctx.globalAlpha = 1;
        continue;
      }
      // PIEDRA DEL PEDRERO (T5): adentro del rio casi todo es piedra; en el borde se mezcla con
      // el pasto, que es como termina un pedrero de verdad — no con un filo.
      if (ped > 0.2 && h3 < 0.2 + ped * 0.72) {
        // LA PIEDRA HORNEADA (render/vegetacion.js, la cuarcita de las islas) en vez del bloque de pixeles
        if (veg.piedras(s.x, s.y, k * (1.6 + h2 * 1.2), h2)) { ctx.globalAlpha = 1; continue; }
        const w = Math.max(1, k * (0.5 + h2 * 0.7)), hh = Math.max(1, k * (0.3 + h2 * 0.35));
        const rx = s.x - w / 2, ry = s.y - hh;
        px(rx, ry, w, hh, '#736f63');                                    // la piedra del pedrero es GRIS, no marron
        px(rx, ry, w, Math.max(1, hh * 0.45), '#9a968a');                // cara al sol
        px(rx, s.y - Math.max(1, hh * 0.3), w, Math.max(1, hh * 0.3), '#3c3a34');
        ctx.globalAlpha = 1;
        continue;
      }
      mataCampo(s, k, h1, h2, h3, jx, jz, secas, quieto, climaP);
    }
  }
  ctx.globalAlpha = 1;
  charcosUlt = charcosN;   // T6: lo que se PINTO este cuadro, para que la sonda no mida una constante
  drawAlambre(dv, relieve, geoOn);
  if (climaP === 'storm') drawRachas(dv, coastMode);
}

/** UNA MATA DEL CAMPO en `s` (ya proyectada, con el alfa puesto): la roca ocasional o el matojo con su viento. La
 *  usan el pasto del pasillo (drawLand) y, desde el 6/12, las lomadas de los costados (render/colinas.js): el autor,
 *  "mejorala, la de los costados, la del pasillo esta perfecta" — el mismo pasto de los dos lados del borde. */
let mcQuieto = true, mcClima = null;   // el viento del cuadro (drawLand), para las matas de las lomas
setMataLoma((s, k, fade, h1, h2, h3, jx, jz, secas) => {
  ctx.globalAlpha = fade * 0.85;
  mataCampo(s, k, h1, h2, h3, jx, jz, secas, mcQuieto, mcClima);
  ctx.globalAlpha = 1;
});
// (13/12, perfil de CPU: `px` desde aca era el 3,4 % del cuadro sobre tierra — fijar `fillStyle` interpreta el color
// cada vez, aunque sea el mismo, y un matojo pinta 3-5 rectangulos casi todos del mismo tono). `pxM`: el mismo rectangulo
// que `px`, fijando el color solo cuando cambia dentro del matojo. Mismos pixeles.
let pxMc = null;
function pxM(x, y, w, h, c) {
  if (c !== pxMc) { ctx.fillStyle = c; pxMc = c; }
  ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}
function mataCampo(s, k, h1, h2, h3, jx, jz, secas, quieto, climaP) {
  pxMc = null;   // (otro pudo cambiar el color desde el matojo anterior)
  if (h1 > 0.93) {                                                   // roca ocasional (con volumen)
    if (veg.piedras(s.x, s.y, k * 2.2, h2)) return;
    const w = Math.max(1, k * 0.75), hh = Math.max(1, k * 0.55), rx = s.x - w / 2, ry = s.y - hh;
    pxM(rx, ry, w, hh, theme.land.rock);
    pxM(rx, ry, w, Math.max(1, hh * 0.4), '#6b6552');                 // cara iluminada (arriba)
    pxM(rx, s.y - Math.max(1, hh * 0.28), w, Math.max(1, hh * 0.28), '#3a3529');   // sombra (base)
  } else {                                                          // matojo de pasto
    const TF = secas ? TUFTS_DRY : TUFTS, TT = secas ? TUFT_TIP_DRY : TUFT_TIP;
    const ci = (h3 * TF.length) | 0;
    const w = Math.max(1, k * 0.55);
    // LA ONDA: fase determinista por posicion de MUNDO — el matojo no guarda estado, y dos
    // matojos vecinos se doblan casi igual, que es lo que hace que se vea una racha cruzando
    // y no cada mata por su cuenta. `ond` va en [0,1]: 0 es quieto, 1 es el pico de la racha.
    const lean = quieto ? 0 : pastoLean(jx, jz, run.t, climaP);
    // con la racha encima el matojo ademas se ACUESTA: sin esto se corre la punta pero el
    // matojo mide lo mismo, y el pasto doblado es mas bajo que el pasto parado.
    // DE CERCA, EL MATOJO HORNEADO (render/vegetacion.js): briznas de verdad, en el estado de viento
    // que toca. De lejos un matojo mide uno o dos pixeles y el trazo ya es lo correcto.
    // (teñido con el tono de la PUNTA, el claro: la hoja ya trae la base mas oscura, y con el tono
    // de la base el matojo salia mas oscuro que el trazo de antes — palitos secos)
    if (k > 2.5 && veg.matojo(s.x, s.y, k * (0.65 + h2 * 0.6) * 2.3, h2, lean, TT[ci])) return;
    const hh = Math.max(1, k * (0.65 + h2 * 0.6) * (1 - PASTO_ACOSTAR * lean));
    const bx = s.x - w / 2, by = s.y - hh;
    const dx = lean * hh;                                            // corrimiento de la punta, en px
    // se pinta en DOS tramos: la base queda clavada al suelo y el tramo de arriba ya va
    // corrido. Un solo rect inclinado despegaria el matojo de la tierra.
    const hB = hh * 0.5;
    pxM(bx, s.y - hB, w, hB, TF[ci]);                                 // base clavada
    pxM(bx + dx * 0.5, by, w, hh - hB + 1, TF[ci]);                   // tramo doblado (+1: sin costura)
    pxM(bx + dx, by, w, Math.max(1, hh * 0.4), TT[ci]);               // punta iluminada
    if (k > 3) {                                                    // cerca: briznas que se abren
      pxM(bx - Math.max(1, w * 0.4) + dx * 0.7, s.y - hh * 0.7, Math.max(1, w * 0.34), hh * 0.7, TF[ci]);
      pxM(bx + w + dx * 0.85, s.y - hh * 0.85, Math.max(1, w * 0.34), hh * 0.85, TT[ci]);
    }
  }
}

/** LOS MANCHONES DEL CAMPO (4/10/2026, pedido del autor con fotos de las islas): el suelo no es un verde
 *  parejo — tiene manchas de PASTO SECO color paja, colchones ROJIZOS de murtilla y TURBA pelada. Se
 *  pintan sobre el raster y ANTES del pasto, como manchas chatas en perspectiva (el alto sale de
 *  proyectar el borde de adelante y el de atras), deterministas por celda de mundo: no titilan, y el
 *  campo tiene siempre las mismas manchas en el mismo lugar. Los colores salen del TEMA: cambian con el
 *  cielo y la luz, como el resto del suelo. */
const MANCHA_PASO = 7;
// el tono de cada mancha y CUANTO se corre del suelo: poco — en la primera captura eran discos amarillos
// pegados en la pantalla; una mancha de campo es una diferencia de tono, no una calcomania
const MANCHA_TONOS = [[0xc9, 0xb2, 0x66, 0.32], [0x6b, 0x3a, 0x2c, 0.34], [0x9a, 0x7e, 0x52, 0.28], [0x3a, 0x30, 0x24, 0.30]];
/** LA PLANTILLA DE UNA MANCHA: el degrade radial de siempre (su color al 60 %, y de ahi a su color transparente — hacia el
 *  negro transparente el borde se ensuciaba y quedaba un anillo oscuro), pintado una vez por color. */
const MANCHA_SPR = new Map(), MANCHA_SPR_R = 96;
function manchaSprite(col) {
  let c = MANCHA_SPR.get(col);
  if (c) return c;
  if (MANCHA_SPR.size > 64) MANCHA_SPR.clear();   // (el tema cambia con el cielo: no juntar plantillas viejas)
  c = document.createElement('canvas'); c.width = c.height = MANCHA_SPR_R * 2;
  const g = c.getContext('2d'), R = MANCHA_SPR_R;
  const gr = g.createRadialGradient(R, R, 0, R, R, R);
  gr.addColorStop(0, col); gr.addColorStop(0.6, col); gr.addColorStop(1, col.replace('rgb(', 'rgba(').replace(')', ',0)'));
  g.fillStyle = gr; g.beginPath(); g.arc(R, R, R, 0, 6.2832); g.fill();
  MANCHA_SPR.set(col, c);
  return c;
}
function drawManchones(dv, farZ, coastMode, geoOn, relieve) {
  const base = hex2rgb(theme.land.near);
  const startZ = Math.ceil((dv + 4) / MANCHA_PASO) * MANCHA_PASO;
  for (let wz = startZ; wz < dv + Math.min(farZ, 150); wz += MANCHA_PASO) {
    if (geoOn && (sueloEn(wz) !== 'land' || playaCerca(wz))) continue;
    const camZ = wz - dv, k = F / camZ, iz = Math.round(wz / MANCHA_PASO);
    const halfW = Math.min(340, (W / 2 + 40) * camZ / F);
    const cx = cam.x - bendW(camZ);
    for (let wx = Math.ceil((cx - halfW) / MANCHA_PASO) * MANCHA_PASO; wx < cx + halfW; wx += MANCHA_PASO) {
      const ix = Math.round(wx / MANCHA_PASO);
      const h1 = hash2(ix * 7 + 3, iz * 5 - 11);
      if (h1 < 0.62) continue;                                  // manchado, no alfombrado
      const h2 = hash2(ix - 41, iz + 97), h3 = hash2(ix + 13, iz * 3 + 7);
      const jx = wx + (h2 - 0.5) * MANCHA_PASO, jz = wz + (h3 - 0.5) * MANCHA_PASO;
      if (!geoOn && coastMode && jx > shoreAt(jz) - SAND_W - 2) continue;
      const gy = geoOn ? (escalaRelieve(jz) > 0 ? alturaSuelo(jx, jz) : 0) : (relieve ? tierraH(jx, jz) : 0);
      const t = MANCHA_TONOS[(h3 * MANCHA_TONOS.length) | 0];
      const col = 'rgb(' + [0, 1, 2].map(i => Math.round(base[i] + (t[i] - base[i]) * t[3])).join(',') + ')';
      ctx.globalAlpha = Math.min(1, camZ / 14) * (0.35 + h1 * 0.25);
      // UN RACIMO de tres manchitas y no una elipse grande: el borde queda irregular, como el de un
      // manchon de pasto seco de verdad
      for (let m = 0; m < 3; m++) {
        const R = (1.0 + h2 * 1.8) * (m ? 0.65 : 1);
        const mx = jx + (m ? Math.cos(m * 2.4 + h3 * 6) * R * 1.1 : 0), mz = jz + (m ? Math.sin(m * 2.4 + h3 * 6) * R * 0.9 : 0);
        const c = proj(mx, gy, mz - dv), a = proj(mx, gy, mz - dv - R * 0.55), b = proj(mx, gy, mz - dv + R * 0.55);
        const rx = R * F / (mz - dv), ry = Math.max(1, Math.abs(a.y - b.y) / 2);
        if (c.x + rx < 0 || c.x - rx > W || c.y < HOR) continue;
        // BORDE SUAVE: un degrade radial achatado, sin filas — pintado a filas de pixel, de cerca cada
        // fila era un rectangulo y el campo se leia "cuadrado" (el autor, 4/10)
        // (3/12: el degrade se pinta UNA vez por color en una plantilla y aca solo se estira — crear un degrade, un
        // save y una transformacion por mancha costaba cientos por cuadro sobre tierra: medido, de 121 a 21 fps)
        const r2 = Math.max(0.5, ry);
        // (3/12, el autor: "el terreno bajo mucho la calidad, al menos el de los costados"): la plantilla de 64 px estirada
        // SIN suavizado salia en escalones — se estira con suavizado (el degrade es liso: el bilineal no lo ensucia) y la
        // plantilla es mas grande (MANCHA_SPR_R)
        const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(manchaSprite(col), c.x - rx, c.y - r2, rx * 2, r2 * 2);
        ctx.imageSmoothingEnabled = sm;
      }
    }
  }
  ctx.globalAlpha = 1;
}
/** ALAMBRADOS (T5): postes con hilo CRUZANDO el pasillo, cada tantos cientos de metros.
 *
 *  Son la unica cosa de TAMAÑO CONOCIDO del paisaje. Sin algo asi la turba no tiene escala —
 *  podria medir cualquier cosa— y ademas, al cruzarlos, marcan la velocidad, que es lo que un
 *  campo vacio se come. Van a la altura del terreno, como todo lo que se apoya (T3). */
function drawAlambre(dv, relieve, geoOn) {
  const primera = Math.ceil((dv + 3) / ALAMBRE_CADA);
  for (let n = primera; n < (dv + 170) / ALAMBRE_CADA; n++) {
    const wz = n * ALAMBRE_CADA, camZ = wz - dv;
    if (camZ < 3) continue;
    // G1: un alambrado cruza TIERRA, no el mar ni la playa. (Sin geografia se deja como estaba.)
    if (geoOn && (sueloEn(wz) !== 'land' || playaCerca(wz))) continue;
    const k = F / camZ;
    const fade = Math.min(1, (camZ - 3) / 10) * (1 - Math.min(1, camZ / 170) * 0.75);
    if (fade <= 0.04) continue;
    ctx.globalAlpha = fade * 0.9;
    let prev = null;
    for (let wx = -72; wx <= 72; wx += ALAMBRE_POSTE) {
      const gy = geoOn ? alturaSuelo(wx, wz) : (relieve ? tierraH(wx, wz) : 0);
      const b = proj(wx, gy, camZ), t = proj(wx, gy + ALAMBRE_H, camZ);
      if (b.x < -30 || b.x > W + 30) { prev = null; continue; }
      px(b.x, t.y, Math.max(1, k * 0.12), Math.max(1, b.y - t.y), '#3b3529');   // el poste
      // EL HILO: dos hebras entre poste y poste. Se dibujan a mano con rects porque el hilo casi
      // nunca es horizontal —el terreno sube y baja entre un poste y el otro— y una sola raya
      // recta delataria que el suelo es plano justo donde T3 dice que no lo es.
      if (prev) for (const f of [0.92, 0.55]) {
        const y0 = prev.b.y - (prev.b.y - prev.t.y) * f, y1 = b.y - (b.y - t.y) * f;
        const pasos = Math.max(2, Math.min(10, (b.x - prev.b.x) | 0));
        for (let i = 0; i < pasos; i++) {
          const u = i / pasos;
          px(prev.b.x + (b.x - prev.b.x) * u, y0 + (y1 - y0) * u, Math.max(1, (b.x - prev.b.x) / pasos), 1, '#6b6455');
        }
      }
      prev = { b, t };
    }
    ctx.globalAlpha = 1;
  }
}

/** RACHAS DE POLVO (T2). Solo con tormenta. Son POCAS y GRANDES a proposito: muchas y chicas se
 *  leen como ruido de pantalla, no como viento. Cada racha nace, cruza y muere; su numero de
 *  turno (`n`) sale del reloj, y de ahi por hash su profundidad y su punto de partida — sin
 *  estado y sin allocations, como todo el resto del suelo. */
function drawRachas(dv, coastMode) {
  const col = coastMode ? mul(theme.cland.near, 1.45) : mul(theme.land.near, 1.5);
  for (let i = 0; i < RACHA_N; i++) {
    const u = run.t / RACHA_T + i * 0.37;
    const n = Math.floor(u), ph = u - n;                  // que racha es, y cuanto lleva vivida
    const wz = dv + 14 + hash2(n, i * 57) * 95;
    const camZ = wz - dv;
    const k = F / camZ;
    const dir = hash2(n, i * 131) > 0.5 ? 1 : -1;
    const wx = cam.x - bendW(camZ) + (hash2(n, i * 91) * 2 - 1) * 40 - dir * 55 + dir * ph * 110;
    const s = proj(wx, 0, camZ);
    if (s.x < -60 || s.x > W + 60) continue;
    // entra y sale con la misma curva: una racha que aparece de golpe se lee como un parpadeo
    ctx.globalAlpha = Math.sin(ph * Math.PI) * RACHA_A;
    const w = Math.max(2, k * 9), h = Math.max(1, k * 0.5);
    px(s.x - w / 2, s.y - h * 2, w, h, col);
    px(s.x - w / 2 + dir * w * 0.2, s.y - h * 4, w * 0.7, h, col);   // segunda veta, mas alta y corrida
  }
  ctx.globalAlpha = 1;
}

// malla de puntos que forma la onda del mar en perspectiva (estilo boostivity)
// LAS OLAS VIVAS DEL CUADRO. Se arma UNA vez por frame y se pasa entera al muestreo de puntos:
// filtrar `obstacles` adentro del loop seria hacerlo miles de veces por cuadro (SPEC_AGUA_OLAS
// §6.5). Se reusa el mismo array siempre — cero allocations por cuadro, que es la otra mitad de
// la misma regla.
// HASTA DONDE LLEGA EL MAR DIBUJADO. Era un literal adentro de drawSeaDots; ahora es una constante
// con nombre porque la ventana de las olas TIENE que coincidir con el (ver juntarOlas).
export const SEA_FAR_Z = 190;
const olasVivas = [];
function juntarOlas(dv) {
  olasVivas.length = 0;
  for (const o of obstacles) {
    // VENTANA EN Z: la gaussiana no aporta un pixel mas alla de 3 sigmas, y evaluarla igual seria
    // pagar un exp() por punto por cada ola del mundo.
    //
    // OJO CON ESTE NUMERO, que es de JUSTICIA y no de rendimiento: si la ventana es mas corta que
    // el campo de puntos, la ola aparece DE GOLPE a esa distancia — medido, con 158 se materializaba
    // encima y el jugador tenia 1,4 s. Tiene que cubrir todo el mar que se dibuja (SEA_FAR_Z) mas
    // la cola de la gaussiana. Mas lejos no se puede: la ola ES el campo de altura, y donde no hay
    // puntos no hay nada que levantar.
    if (o.type === 'ola' && o.z < SEA_FAR_Z + OLA_WZ * 3 && o.z > -OLA_WZ * 3) olasVivas.push(o);
  }
  return olasVivas;
}

/** LAS OLAS VIVAS, para quien las necesite AFUERA del dibujo 2D. La pide game.js cuando el mar
 *  lo esta poniendo three (systems/olas3d.js les da cuerpo alla): con el mar 3D `drawSeaDots` no
 *  corre, y era el unico que llamaba a `juntarOlas`. Mismo array reusado, misma ventana — que la
 *  ventana coincida con el mar dibujado es de JUSTICIA, ver el comentario de arriba. */
export function olasDelCuadro() { return juntarOlas(); }

/** EL MAR DE LEJOS (21/11, el autor: "cuando venis desde muy alto se nota el ancho total del mar/olas, se ve el
 *  borde; variables aunque sea relleno"). Desde arriba el campo de puntos (SEA_FAR_Z) quedaba abajo de la
 *  pantalla como una alfombra con borde, y de ahi al horizonte el mar era un degrade liso. Esto lo rellena:
 *  motas de espuma sueltas de aca al horizonte, a todo lo ancho.
 *
 *  FIJAS AL MUNDO. Se recorre en BANDAS de profundidad [z, 2z) y en cada una la grilla tiene paso potencia de
 *  dos (en z y en x), anclada a la distancia recorrida: la grilla de una banda contiene a la de la siguiente,
 *  y el sorteo de la mota es un hash del punto de MUNDO — la mota que cruza de banda sigue ahi. El BRILLO sale
 *  del mismo mar (core/sea.js): la marejada larga rueda por debajo y se lee como franjas, las olas largas que
 *  se ven desde arriba. Y el sorteo pasa por una MANCHA grande: hay zonas de espuma y zonas lisas.
 *
 *  Barato a proposito: un hash por candidato y la cuenta del mar solo para las que salen. Volando rasante
 *  cae todo en los ultimos dos o tres pixeles del horizonte y casi no corre. */
function marLejano(dv, farZ, clima, landVisible, coastMode, geoOn) {
  const R = MAR_LEJOS, k0 = cam.y * F;
  if (cam.y < 0.5) return;
  const zIni = Math.max(farZ * R.DESDE, k0 / (rowEnd() - HOR + 2));   // lo mas cerca que asoma en pantalla
  const zFin = k0 / R.HOR_PX;                                         // pegado al horizonte, nada
  const pMar = R.P[clima] || R.P.calm, foam = theme.water.crest, spark = theme.water.spark;
  for (let zB = zIni; zB < zFin; zB *= 2) {
    const zm = zB * 1.41, zTope = Math.min(zB * 2, zFin);
    const dzW = Math.max(0.25, 2 ** Math.round(Math.log2(R.FILA_PX * zm * zm / k0)));
    const dxW = Math.max(0.25, 2 ** Math.round(Math.log2(R.COL_PX * zm / F)));
    for (let wz = Math.ceil((dv + zB) / dzW) * dzW; wz < dv + zTope; wz += dzW) {
      const camZ = wz - dv, k = F / camZ;
      if (landVisible && wz < cfg.coast + PORT_AMP + PORT_FOAM) continue;
      let xL = -Infinity, xR = Infinity;
      if (geoOn) {
        const suelo = sueloEn(wz);
        if (suelo === 'land' || playaCerca(wz)) continue;
        if (suelo === 'coast') { const S0 = orillaS(wz); if (ladoEn(wz) > 0) xL = S0 + 1; else xR = -S0 - 1; }
      } else if (coastMode) xL = shoreAt(wz) + 1;
      // entra de a poco donde terminan los puntos, y se apaga contra el horizonte
      const entra = Math.min(1, (camZ - farZ * R.DESDE) / (farZ * (1 - R.DESDE)));
      const dy = k0 / camZ;
      const filo = Math.min(1, (dy - R.HOR_PX) / 4);
      const aFila = R.ALFA * SEA_ALPHA2D * entra * filo;
      if (aFila <= 0.02) continue;
      const cx = cam.x - bendW(camZ), half = (W / 2 + 70) / k;
      const x0 = Math.ceil(Math.max(xL, cx - half) / dxW) * dxW, x1 = Math.min(xR, cx + half);
      const iz = Math.round(wz * 4);
      const largo = Math.max(1, Math.min(4, k * 1.6));                // px de la mota: de lejos un punto
      for (let wx = x0; wx < x1; wx += dxW) {
        const hx = Math.round(wx * 4);
        const hs = hash2(hx, iz);
        if (hs > pMar * 1.6) continue;                                // rapido: casi nadie pasa
        const m = ruido(wx / R.MANCHA, wz / R.MANCHA, 919);           // la mancha: 0 liso … 1 cargado
        if (hs > pMar * (0.2 + m * 1.4)) continue;
        const h = seaBase(wx, wz, run.t, clima);
        let hn = (h + 1.4) / 4.8; hn = hn < 0 ? 0 : hn > 1 ? 1 : hn;
        const a = aFila * (0.25 + hn * hn * 1.1);
        if (a <= 0.03) continue;
        const h2 = hash2(hx + 17, iz - 29);
        ctx.globalAlpha = Math.min(1, a);
        const sxp = W / 2 + (wx - cx) * k, syp = HOR + (cam.y - h) * k;
        pxFino(sxp - largo * (0.5 + h2) / 2, syp, largo * (0.5 + h2), 0.5, hn > 0.8 && h2 > 0.6 ? spark : foam);
      }
    }
  }
  ctx.globalAlpha = 1;
}

// EL CUERPO DEL AGUA QUE TAPA EL HORIZONTE (7/12, el autor: "las montañas de LEJOS aparecen como si estuvieran por ENCIMA
// de las olas, hay un problema de profundidad"): el mar son puntos con transparencia y el relleno de abajo (profundidad)
// llega solo hasta el horizonte. Volando bajo, la marejada y las olas cercanas suben MAS ALTO QUE TUS OJOS y en pantalla
// pasan por encima del horizonte — y ahi no habia nada opaco: las sierras (dibujadas antes) se veian a traves del agua y el
// buque del horizonte (dibujado despues) quedaba encima. Esto mide, por columna, lo mas alto que sube el agua cercana y lo
// rellena opaco con el color del agua de esa distancia; los puntos se pintan encima como siempre. `silY` queda para recortar
// lo que se dibuja en el horizonte despues (alHorizonte, la flota). Arriba de SIL.TECHO_M sobre la ola mas alta, no corre.
const SIL = { PASO_PX: 2, FILA: 0.035, TECHO_M: 6, DESDE_Z: 3 };
const silY = new Float32Array(W + 1), silZ = new Float32Array(W + 1);
let silZMin = Infinity;
const silOlas = [], silP = { x: 0, y: 0, k: 0 };   // las olas que llegan a la fila, y el punto proyectado (reusados)
let silHay = false;
function siluetaAgua(dv, olas, clima, landVisible, geoOn, sinPintar) {
  silHay = false;
  let hOlaMax = 0;
  for (const o of olas) if (o.h > hOlaMax) hOlaMax = o.h;
  const techo = SIL.TECHO_M + hOlaMax;
  if (cam.y >= techo) return;
  const zMax = (techo - cam.y) * F * 2;   // mas alla, lo que asoma es menos de medio pixel
  silY.fill(HOR + 1); silZMin = Infinity;
  for (let camZ = SIL.DESDE_Z; camZ < zMax; camZ += Math.max(0.5, camZ * SIL.FILA)) {
    const wz = dv + camZ;
    if (landVisible && wz < cfg.coast + PORT_AMP + PORT_FOAM) continue;
    let xL = -Infinity, xR = Infinity;
    if (geoOn) {
      const suelo = sueloEn(wz);
      if (suelo === 'land' || playaCerca(wz)) continue;
      if (suelo === 'coast') { const S0 = orillaS(wz); if (ladoEn(wz) > 0) xL = S0 + 1; else xR = -S0 - 1; }
    }
    const k = F / camZ, cx = cam.x - bendW(camZ), paso = SIL.PASO_PX / k, half = (W / 2 + 4) / k;
    const filaMar = seaHFila(wz, run.t);
    // (23/12, OPTIMIZACION punto 6: era lo mas caro de volar bajo, del 13 al 23 % del cuadro) LO MAS ALTO QUE PUEDE LLEGAR EL AGUA EN ESTA FILA: los
    // dos senos de la fila, los otros tres en su tope, y cada ola en su cresta. Si ni asi asoma sobre tus ojos, o la columna ya tiene agua mas alta, no
    // hay nada que medir. Es un tope, no una aproximacion: el resultado es el mismo numero. Lo cuida tools/unit.js
    let tope = 0; silOlas.length = 0;
    for (let i = 0; i < olas.length; i++) { const o = olas[i], g = topeOla(o, dv + o.z - wz); if (g > 1e-18) { silOlas.push(o); tope += g; } }   // (menos que eso no cambia ni el ultimo bit)
    const base = topeFila(filaMar, clima); tope += (sinPintar ? 1 + Math.max(0, base - 1) : base) + 1e-6;
    if (tope <= cam.y) continue;
    const yTope = projEn(silP, 0, tope, camZ).y;
    for (let wx = Math.max(xL, cx - half); wx < Math.min(xR, cx + half); wx += paso) {
      const sx = projEn(silP, wx, 0, camZ).x;
      const c0 = Math.max(0, Math.floor(sx - SIL.PASO_PX / 2)), c1 = Math.min(W, Math.ceil(sx + SIL.PASO_PX / 2));
      let falta = false; for (let c = c0; c <= c1; c++) if (yTope < silY[c]) { falta = true; break; }
      if (!falta) continue;
      let h;
      if (sinPintar) h = alturaMarNuevo(wx, wz, run.t, silOlas, dv, clima);
      else { h = seaHConFila(filaMar, wx, wz, run.t, clima); for (let i = 0; i < silOlas.length; i++) { const o = silOlas[i]; h += olaBump(o, wx - o.x, dv + o.z - wz); } }
      if (h <= cam.y) continue;
      const sp = projEn(silP, wx, h, camZ);
      if (sp.y >= HOR) continue;
      for (let c = c0; c <= c1; c++) if (sp.y < silY[c]) { silY[c] = sp.y; silZ[c] = camZ; silHay = true; if (camZ < silZMin) silZMin = camZ; }
    }
  }
  if (!silHay || sinPintar) return;
  for (let c = 0; c <= W; c++) {
    if (silY[c] >= HOR + 1) continue;
    const f = Math.min(1, cam.y * F / silZ[c] / (H - HOR));
    px(c, silY[c], 1, HOR + 2 - silY[c], aguaCol(Math.max(0.36, f)));
  }
}
/** Lo que se dibuja EN EL HORIZONTE despues del mar (el buque de la aproximacion, la flota) va recortado por el agua que
 *  sube por encima: una ola cercana mas alta que tus ojos lo tapa (siluetaAgua). */
function trasElAgua(dibujar) {
  if (!silHay) { dibujar(); return; }
  ctx.save(); ctx.beginPath(); ctx.moveTo(-200, -400); ctx.lineTo(-200, silY[0]);
  for (let c = 0; c <= W; c++) ctx.lineTo(c, silY[c]);
  ctx.lineTo(W + 200, silY[W]); ctx.lineTo(W + 200, -400); ctx.closePath(); ctx.clip();
  dibujar(); ctx.restore();
}
/** LO QUE ESTA DETRAS DE LA OLA (7/12): un buque, un avion o un bicho a la profundidad `z` se dibuja recortado por el agua
 *  MAS CERCANA que sube por encima del horizonte (siluetaAgua) — solo en las columnas donde esa agua esta delante. */
export function tapaAgua(z, dibujar) {
  if (!silHay || !(z > silZMin)) { dibujar(); return; }
  ctx.save(); ctx.beginPath(); ctx.moveTo(-200, -400);
  for (let c = 0; c <= W; c++) { const y = silY[c] < HOR + 1 && silZ[c] < z ? silY[c] : H + 60; if (c === 0) ctx.lineTo(-200, y); ctx.lineTo(c, y); }
  ctx.lineTo(W + 200, H + 60); ctx.lineTo(W + 200, -400); ctx.closePath(); ctx.clip();
  try { dibujar(); } finally { ctx.restore(); }   // (23/12: si falla, el recorte no queda puesto para lo que sigue)
}
function drawSeaDots(landVisible, coastMode, geoOn) {
  const SPX = 0.93, SPZ = 1.0, farZ = SEA_FAR_Z;  // densidad x4, y ademas /U al subir la resolucion
  const dv = run.dist + momentum.drift();
  const olas = juntarOlas(dv);
  const clima = climaDe(cfg);   // UNA vez por cuadro, no por punto (SPEC_AGUA_OLAS §6.5)
  // ESPUMA (F2): el umbral de cresta sale del clima, y la compuerta de la mota es una funcion
  // del punto. En tormenta la compuerta baja adentro de las VETAS del viento (spindrift) y sube
  // afuera: la misma cantidad de espuma, pero en tiras. Se arman aca —no por punto— por §6.5.
  const foamTh = SEA_FOAM_TH[clima];
  const foamGate = clima === 'storm'
    ? (wx, wz) => 0.35 - Math.sin(wx * 0.21 + wz * 0.135) * 0.95
    : () => 0.45;
  // EL CAMINO DEL SOL (F6): la columna de luz sobre el agua, solo con astro a la vista. Es un
  // CONO y no una franja — se angosta hacia vos y se abre hacia el horizonte, que es como se ve
  // un reflejo de verdad: el punto de fuga del camino es el ojo que lo mira.
  // …salvo la LUNA (autor, 4/10: "el reflejo de la luna esta feo, este largo, quitalo"): de noche el
  // camino de luz se leia como una escalera de bloques blancos hasta el avion.
  // (…y sin reflejo con el sol TAPADO por la pared del frente — run.solTapado, game.js; 23/11)
  const astro = !!SKY_ASTRO[cfg.sky] && cfg.sky !== 'moon' && !((run.solTapado || 0) > 0.5);
  // DESDE ALTO, lo de abajo de la pantalla ya esta lejos: se arranca en la primera fila que asoma (con 10 m de
  // margen por si una ola levanta los puntos). A ras no cambia nada; arriba se ahorra recorrer filas invisibles
  // (21/11: con las filas mas juntas de `pasoFila`, a 300 m eran cientos)
  const zVis = Math.max(4, (cam.y - 10) * F / (rowEnd() - HOR + 4));
  const startZ = Math.ceil((dv + zVis) / SPZ) * SPZ;
  // paso ADAPTATIVO: cerca muestrea a SPZ/SPX plenos; lejos el paso crece para mantener
  // ~1px de separacion en pantalla (los puntos subpixel no se ven y este loop corre
  // TODO el vuelo — el mar es 2D siempre fuera del momentum)
  const G = MAR_GRANO, rampa = rampaOla(), EV = ESPUMA_VAR;
  const pasoFila = Math.min(0.0019, MAR_LEJOS.FILA_ALTO / (Math.max(1, cam.y) * F));
  const desdeAlto = pasoFila < 0.0019;   // …y entonces cada punto se corre en z dentro de su fila: sin renglones
  // EL RELLENO DE LEJOS va primero: los puntos de cerca se pintan encima (21/11, ver marLejano)
  marLejano(dv, farZ, clima, landVisible, coastMode, geoOn);
  siluetaAgua(dv, olas, clima, landVisible, geoOn);
  // (28/11, PLAN_OPTIMIZACION P4) EL MISMO DIBUJO, MAS BARATO: en este bucle no se pinta otra cosa que los puntos,
  // asi que el color y la opacidad se fijan solo cuando CAMBIAN (fijar `fillStyle` interpreta el color cada vez,
  // aunque sea el mismo). Mismos rectangulos que `pxFino`, mismos pixeles.
  let fsUlt = null, gaUlt = -1;
  const alfaA = a => { if (a !== gaUlt) { ctx.globalAlpha = a; gaUlt = a; } };
  const punto = (x, y, w, h, c) => {
    if (c !== fsUlt) { ctx.fillStyle = c; fsUlt = c; }
    ctx.fillRect(Math.round(x * SC) / SC, Math.round(y * SC) / SC, Math.max(KSC, Math.round(w * SC)) / SC, Math.max(KSC, Math.round(h * SC)) / SC);
  };
  let wz = startZ;
  while (wz < dv + farZ) {
    const camZ = wz - dv, wzFila = wz;
    // DESDE ALTO, FILAS MAS JUNTAS (21/11, el autor: "cuando venis desde muy alto … se ve el borde"): el 0,0019
    // daba ~1 px entre filas a la altura del rasante, pero la separacion en pantalla crece con cam.y — a 60 m
    // eran 15 px y el mar se leia como renglones de puntos. Se topa en FILA_ALTO px (ver `pasoFila`)
    const pasoZ = Math.max(SPZ, camZ * camZ * pasoFila);
    wz += pasoZ;
    // sin puntos sobre tierra ni rompiente. La orilla del puerto SERPENTEA (portJut), asi que a
    // esta profundidad puede haber columnas de agua y columnas de tierra: solo se descarta la fila
    // entera cuando esta toda del lado de tierra; el resto se decide adentro, por columna.
    if (landVisible && wz < cfg.coast - PORT_AMP) continue;
    // GEOGRAFIA (G1): sin puntos sobre tierra; en la costa, solo del lado del agua (que puede ser
    // la izquierda); en la playa que cruza, se decide por punto contra el filo despeinado.
    let costa = coastMode, S = 0, sL = 1, playa = null;
    if (geoOn) {
      const suelo = sueloEn(wz);
      playa = playaCerca(wz);
      if (suelo === 'land' && !playa) continue;
      costa = suelo === 'coast';
      if (costa) { S = orillaS(wz); sL = ladoEn(wz); }
    }
    const k = F / camZ;
    const fade = Math.min(1, (camZ - 3) / 9) * (1 - (camZ / farZ) * 0.8);
    if (fade <= 0.03) continue;
    // EL GRANO (2/10: "reducir las particulas del mar y multiplicarlas"): de medio pixel a 1,5 —antes
    // `k * 0.12` sin tope, y a tres metros de la camara cada punto era un cuadrado de cinco pixeles—
    // y se dibuja al pixel real del buffer (pxFino). Lo que falta de densidad lo ponen los GRANOS
    // de abajo, que solo nacen donde la grilla de muestreo queda abierta en pantalla.
    const dotW = Math.min(G.TAM_MAX, Math.max(G.TAM_MIN, k * G.TAM));
    // franja acorde al FRUSTUM: el ancho visible crece con la distancia (antes era ±74 fijo
    // y el mar quedaba "cortito" a lo lejos, p.ej. detras de la pista durante el despegue)
    // (21/11, el autor: "se ve el borde" — sin el tope de 320 m: lejos, la pantalla abarca mas que eso y el
    // campo se cortaba a los costados. No cuesta: lejos el paso en x crece con la distancia, ~350 columnas igual)
    const half = (W / 2 + 10) * camZ / F + 6;
    // EL EJE DE LA PANTALLA A ESTA PROFUNDIDAD (zigzag Z1). Los puntos se dibujan con proj(), que
    // ya dobla — pero QUE PUNTOS se recorren sale de esta ventana, y si quedara centrada en
    // cam.x el mar se terminaria antes de tiempo del lado de adentro de la curva y sobraria del
    // otro. Con el zigzag apagado, bendW es 0 y `cx` ES cam.x.
    const cx = cam.x - bendW(camZ);
    let xL = cx - half, xR = cx + half;                                   // costa: solo lado agua
    if (!geoOn) { if (coastMode) xL = Math.max(xL, shoreAt(wz) + 1); }
    else if (costa) { if (sL > 0) xL = Math.max(xL, S + 1); else xR = Math.min(xR, -S - 1); }
    const sx3 = Math.max(SPX, camZ * 0.011);                   // paso x adaptativo (~1px)
    // EL TONO DE LA PROFUNDIDAD (2/10: "las particulas del mar son demasiado brillosas, variar
    // tonalidades de profundidad"): el grano sigue las MISMAS manchas de hondo y bajio que pinta
    // `profundidad` (mismas escalas y semillas): en lo hondo baja de tono y se apaga, en el bajio
    // sube. Y con la distancia se apaga y se enfria. La escala larga va una vez por fila.
    const lejosK = Math.min(1, camZ / G.LEJOS_Z);
    const hondoLargo = ruido(cx / MAR_HONDO.CELDA[0], wzFila / MAR_HONDO.CELDA[0], 811);
    const x0 = Math.ceil(xL / sx3) * sx3;
    const portRow2 = landVisible && wz < cfg.coast + PORT_AMP + PORT_FOAM;
    const filaMar = seaHFila(wz, run.t);   // (P4: los senos de la fila, una vez)
    for (let wx = x0; wx < xR; wx += sx3) {
      if (portRow2 && wz < cfg.coast + portJut(wx) + PORT_FOAM) continue;
      if (playa && playaClase(wx, wz, playa) >= 1) continue;
      // LA OLA NO ES UN SPRITE: los puntos del mar SE LEVANTAN solos donde pasa el bulto, con la
      // misma funcion contra la que resuelve la colision. Sin olas vivas esto es el mar de siempre.
      const hBase = seaHConFila(filaMar, wx, wz, run.t, clima);
      let hOla = 0, olaDom = null, aporteDom = 0;
      for (let i = 0; i < olas.length; i++) {
        const o = olas[i];
        const a = olaBump(o, wx - o.x, dv + o.z - wz);
        hOla += a;
        // se guarda la ola que MAS aporta en este punto: los umbrales de cresta y de cara son
        // relativos a SU altura, no a una constante — desde que las olas varian de altura, un
        // umbral fijo pintaba de espuma casi toda una ola chica y casi nada de una grande
        if (a > aporteDom) { aporteDom = a; olaDom = o; }
      }
      const h = hBase + hOla;
      const s = proj(wx, h, desdeAlto ? camZ + (hash2(Math.round(wx * 4), Math.round(wzFila * 4) + 7) - 0.5) * pasoZ : camZ);
      // (23/11, el autor: "las olas grandes a veces se ven cortadas por el horizonte"): el agua lisa no pasa del
      // horizonte, pero la OLA que se levanta por encima de tus ojos si — antes se cortaba toda en HOR - 2
      if (s.x < -4 || s.x > W + 4 || (s.y < HOR - 2 && hOla < 0.4 && !(silHay && h > cam.y)) || s.y < -4) continue;
      let hn = (h + 1.4) / 4.8;                              // altura normalizada ~0..1
      hn = hn < 0 ? 0 : hn > 1 ? 1 : hn;
      // bandas de luz que viajan por la superficie (movimiento visible aun en la distancia)
      const shimmer = Math.sin(wz * 0.06 - run.t * 2.6 + wx * 0.045);
      if (shimmer > 0.6) hn = Math.min(1, hn + 0.24);
      // el color por ALTURA en rampa continua (valle oscuro, lomo, cresta clara) y no en tres saltos,
      // corrido por la profundidad del lugar y por la distancia
      const hondo = (MAR_HONDO.PESO[0] * hondoLargo + MAR_HONDO.PESO[1] * ruido(wx / MAR_HONDO.CELDA[1], wzFila / MAR_HONDO.CELDA[1], 823))
        / (MAR_HONDO.PESO[0] + MAR_HONDO.PESO[1]) - 0.5;            // -0,5 hondo .. +0,5 bajio
      const hnT = hn + hondo * G.HONDO_TONO - lejosK * G.LEJOS_TONO;
      let col = rampa[Math.max(0, Math.min(OLA_TONOS - 1, (hnT * OLA_TONOS) | 0))];
      // LA OLA SE TIENE QUE LEER COMO UNA PARED QUE VIENE, no como textura mas brillante. Dos
      // cosas la separan del mar: la CRESTA se pinta con el color de cresta pase lo que pase con
      // la altura normalizada, y la CARA —el lado que mira a la camara— se oscurece. Ese contraste
      // es lo que la hace visible desde SPAWN_Z, que es el requisito de justicia del plan.
      let olaAqui = 0;
      if (olaDom && aporteDom > 0.12) {
        const cara = (dv + olaDom.z - wz) < 0;                 // el frente, del lado de la camara
        olaAqui = aporteDom / olaDom.h;                        // 0..1 sobre SU propia altura
        // (11/12, el autor: "quiero que se vean asi"): la cresta clara es SOLO el labio (OLA_CARA.LABIO); el resto de la ola
        // toma los tonos de la cara (render/ola_cara.js) — hondo al pie, claro y translucido arriba. Era cresta desde 0,6 y
        // la ola alta se veia toda palida, como hielo
        if (olaAqui > OLA_CARA.LABIO) { col = theme.water.crest; hn = 1; }
        else if (cara || olaAqui > 0.35) col = tonoCara(1 - olaAqui / OLA_CARA.LABIO);
      }
      // OPACIDAD por cuadrado = SEA_ALPHA2D (perilla global, 0.5) x fade (entrada 3..12u y
      // caida por lejania) x altura de ola: 0.25 de piso en el valle + hasta 0.6 por la
      // cresta (hn 0..1) + 0.15 si lo cruza una banda de luz → rango 12%..50%
      const alfa = Math.min(1, G.ALFA * SEA_ALPHA2D * fade * (0.25 + hn * 0.6 + (shimmer > 0.6 ? 0.15 : 0))
        * Math.max(0.3, 1 + hondo * G.HONDO_ALFA) * (1 - lejosK * G.LEJOS_ALFA));
      alfaA(alfa);
      punto(s.x - dotW / 2, s.y, dotW, dotW, col);
      // LOS GRANOS: donde dos muestras quedan a mas de G.PX pixeles (cerca de la camara), se siembran
      // granos en la celda, con la altura de la muestra. Deterministas por celda de mundo (no
      // titilan), cada uno con su brillo; en lo alto de la cresta, algunos salen ESPUMA.
      const nG = Math.min(G.MAX, Math.floor(k * sx3 / G.PX));
      if (nG > 0) {
        const ix = Math.round(wx / sx3), iz = Math.round(wzFila / SPZ);
        for (let j = 0; j < nG; j++) {
          const h1 = hash2(ix * 7 + j * 131, iz * 3 - j * 71), h2 = hash2(ix * 5 - j * 37, iz * 11 + j * 53);
          const h3 = hash2(ix + j * 911, iz - j * 433);
          const zG = camZ + (h2 - 0.5) * pasoZ;
          if (zG < 2.5) continue;
          const sg = proj(wx + (h1 - 0.5) * sx3, h, zG);
          const hnG = hnT + (h3 - 0.5) * G.JIT;
          const espuma = hn + (h3 - 0.5) * G.JIT > G.ESPUMA && h3 > 0.6;
          alfaA(espuma ? Math.min(1, alfa * 1.3) : alfa * (0.6 + h3 * 0.5));
          const wG = dotW * (0.6 + h2 * 0.6);
          punto(sg.x - wG / 2, sg.y, wG, wG, espuma ? theme.water.crest : rampa[Math.max(0, Math.min(OLA_TONOS - 1, (hnG * OLA_TONOS) | 0))]);
        }
      }
      // ESPUMA DE LA OLA: motas extra sobre el lomo. Determinista por celda (trampa §1.3 — con
      // Math.random() por cuadro esto seria un hervidero que titila), y sin depender de `k`: la
      // ola tiene que verse de LEJOS, que es justamente donde el destello normal no se dibuja.
      if (olaAqui > 0.42 && Math.sin(wx * 5.3 + wz * 3.1) > -0.15) {
        alfaA(SEA_ALPHA2D * fade * 1.35);
        // LA CRESTA SE ENRULA (F4.2). Cuando la rompiente rompe, su espuma deja de estar sobre
        // el lomo y CAE HACIA ADELANTE: la mota se corre hacia la camara (abajo en pantalla) y
        // se agranda con el tiempo desde que rompio. Es la diferencia entre una pared de agua
        // que avanza y una que se te viene encima.
        let cy = s.y - 1, cw = dotW + 1;
        if (olaDom.breakT) {
          const rot = Math.min(1.6, run.t - olaDom.breakT);
          cy += rot * 3.2 * Math.min(3, k);        // cae hacia adelante, mas al estar cerca
          cw += rot * 1.6;
        }
        punto(s.x - dotW / 2 - 0.5, cy, cw, Math.max(0.5, dotW * 0.8), theme.water.spark);
      }
      // ESPUMA DEL MAR (F2). Distinta del destello de abajo en las dos cosas que importan:
      // NO titila (no lleva `run.t`, asi que la mota se queda pegada a la cresta mientras la
      // cresta exista) y NO pide cercania (`k`), asi que el mar picado se lee tambien de lejos.
      // El umbral es del CLIMA: en calma casi no hay, con viento salpica, en tormenta hierve.
      //
      // LAS VETAS son lo que hace que la tormenta no sea "lo mismo pero mas": en `storm` la
      // probabilidad se modula con una banda diagonal alineada al viento, asi que la espuma sale
      // en TIRAS —spindrift, la espuma que el viento arrastra de cresta en cresta— en vez de
      // repartida pareja. Es el mismo seno que peina la superficie en core/sea.js.
      // …DESPAREJA (21/11, el autor: "mas variabilidad de espuma"): una mancha fija al mundo corre el umbral
      // (zonas de cabrillas y zonas lisas), cada mota sale de su tamaño y en lo mas cargado se estira en tira.
      // La mancha solo se evalua cerca del umbral: el resto de los puntos no paga el ruido.
      if (hn > foamTh - EV.VAR * 0.5) {
        const mancha = ruido(wx / EV.CELDA, wzFila / EV.CELDA, 877);
        if (hn > foamTh + (0.5 - mancha) * EV.VAR && Math.sin(wx * 3.7 + wz * 2.9) > foamGate(wx, wz)) {
          const hf = hash2(Math.round(wx * 4), Math.round(wzFila * 4));
          const fw = dotW * (EV.TAM[0] + hf * (EV.TAM[1] - EV.TAM[0])) * (mancha > EV.TIRA ? EV.LARGO : 1);
          alfaA(SEA_ALPHA2D * fade * (clima === 'storm' ? 1.15 : 0.85) * (0.7 + mancha * 0.5));
          punto(s.x - fw / 2, s.y - 0.5, fw, Math.max(0.5, dotW * 0.7), hf > 0.75 ? P.foam : theme.water.spark);
        }
      }
      // destello en las crestas cercanas (titileo determinista, sin flicker feo)
      //
      // DENTRO DEL CAMINO DEL SOL (F6) el mismo destello se dispara mucho mas seguido y mas
      // fuerte: no es un efecto nuevo, es el de siempre MODULADO. Ahi ademas se le saca el corte
      // por cercania (`k > 1.6`), porque la columna de luz es justamente un fenomeno de
      // DISTANCIA — tiene que llegar hasta el horizonte o no es un camino, es un charco.
      //
      // El umbral -0.5 en vez de 0.7 es la "x4 de probabilidad" que pide el spec, traducida: la
      // fraccion de fases que pasan un umbral u es acos(u)/pi, o sea 25% con 0.7 y 67% con -0.5.
      // el camino del sol se mide contra el EJE DE LA PANTALLA y no contra cam.x: el sol se
      // dibuja en el centro del cuadro, asi que su reflejo tiene que seguir doblando con el.
      const enSol = astro && Math.abs(wx - cx) < SUN_GLINT_HALF * (camZ / F);
      if (hn > 0.78 && (enSol || k > 1.6)
          && Math.sin(wx * 12.9 + wz * 7.3 + run.t * 6) > (enSol ? -0.5 : 0.7)) {
        alfaA(Math.min(1, SEA_ALPHA2D * fade * (enSol ? 1.6 : 0.55)));
        // EL DESTELLO DEL CAMINO DEL SOL VA GRUESO (autor, 4/10). Con el grano fino del 3/10 (dea79ff)
        // los destellos se achicaron a medio pixel como el resto del mar, y el camino —que es un
        // fenomeno de motas SUELTAS— se perdio entre el grano. Adentro del cono vuelven a pixel
        // entero y un poco mas grandes que antes del grano; afuera, el destello fino de siempre.
        // (11/12, el autor: "si, afinalo"): el camino iba en bloques de pixel entero que de cerca eran ladrillos debajo del
        // avion; ahora son RAYITAS horizontales de medio pixel de alto, mas largas cuanto mas cerca, como el sol en el agua
        if (enSol) punto(s.x - Math.min(4, dotW + 1.5) / 2, s.y - 0.5, Math.min(4, dotW + 1.5), 0.5, theme.water.spark);
        else punto(s.x - dotW / 2 - 0.5, s.y - 0.5, dotW + 1, Math.max(0.5, dotW * 0.6), theme.water.spark);
      }
    }
  }
  if (AGUA_DET.ON) {
    const mide = typeof window !== 'undefined' && window.__aguaMide, t0 = mide ? performance.now() : 0;
    detalleAgua(dv, clima, landVisible, coastMode, geoOn);
    if (mide) { mide.ms += performance.now() - t0; mide.n++; }
  }
  crestas(olasConCresta(), dv, clima);
  ctx.globalAlpha = 1;
}

/** EL DETALLE DEL AGUA (11/12, data/agua_detalle.js): rayitas de viento y vetas de espuma, en grillas fijas al mundo.
 *  Va despues del mar de puntos y antes de las crestas (la cara de la ola las tapa). Barato a proposito: la grilla de
 *  rayas se abre con la distancia (misma densidad en pantalla) y las vetas son pocas. Sin olas (van planas al mar). */
if (typeof window !== 'undefined') window.__aguaDet = (on = true) => { AGUA_DET.ON = !!on; return AGUA_DET.ON; };   // sonda A/B
function detalleAgua(dv, clima, landVisible, coastMode, geoOn) {
  const D = AGUA_DET, kc = D.POR_CLIMA[clima] ?? 1;
  const zVis = Math.max(D.Z_MIN, (cam.y - 10) * F / (rowEnd() - HOR + 4));
  const aguaEn = (wx, wz) => {
    if (landVisible && wz < cfg.coast + PORT_AMP + PORT_FOAM) return false;
    if (!geoOn) return !(coastMode && wx < shoreAt(wz) + 1);
    const suelo = sueloEn(wz);
    if (suelo === 'land') return false;
    if (suelo === 'coast') { const S = orillaS(wz), sL = ladoEn(wz); return sL > 0 ? wx > S + 1 : wx < -S - 1; }
    const pl = playaCerca(wz); return !(pl && playaClase(wx, wz, pl) >= 1);
  };
  const fade = camZ => Math.min(1, (camZ - 3) / 9) * (1 - camZ / D.Z_MAX);
  const crest = theme.water.crest, mid = theme.water.mid;
  // LAS RAYAS
  let wz = Math.ceil((dv + zVis) / D.RAYA_FILA) * D.RAYA_FILA;
  while (wz < dv + D.Z_MAX) {
    const camZ = wz - dv, paso = Math.max(D.RAYA_FILA, camZ * D.FILA_LEJOS * D.RAYA_FILA * 4);
    const iz = Math.round(wz / D.RAYA_FILA); wz += paso;
    const f = fade(camZ); if (f <= 0.03) continue;
    const k = F / camZ, celda = D.RAYA_CELDA_PX / k;               // m por celda: misma densidad en pantalla
    const half = (W / 2 + 10) * camZ / F, cx = cam.x - bendW(camZ);
    const deriva = run.t * D.VIENTO;
    const filaMar = seaHFila(wz - paso, run.t);
    // la celda cambia con la distancia: se cuantiza a potencias de 2 para que la semilla no salte cuadro a cuadro
    const cq = Math.pow(2, Math.round(Math.log2(celda)));
    const j0 = Math.floor((cx - half - deriva) / cq), j1 = Math.ceil((cx + half - deriva) / cq);
    for (let j = j0; j <= j1; j++) {
      const h1 = hash2(j * 13 + (cq * 7 | 0), iz * 5 + 3);
      if (h1 > D.RAYA_P * kc) continue;
      const h2 = hash2(j * 3 - 11, iz * 17 + (cq * 3 | 0));
      const wx = (j + h2) * cq + deriva, wzr = wz - paso + h1 * paso * 0.5;
      if (!aguaEn(wx, wzr)) continue;
      const largo = (D.RAYA_LARGO[0] + h2 * (D.RAYA_LARGO[1] - D.RAYA_LARGO[0])) * (0.6 + 0.4 * Math.min(1, cq / 4));
      const h = seaHConFila(filaMar, wx, wzr, run.t, clima);
      const s = proj(wx, h, wzr - dv);
      if (s.x < -6 || s.x > W + 6 || s.y < HOR) continue;
      const lpx = Math.max(1, Math.min(9, largo * (F / (wzr - dv))));
      ctx.globalAlpha = Math.min(1, D.RAYA_A * f * kc * (0.6 + 0.8 * h1 / Math.max(0.01, D.RAYA_P * kc)));
      pxFino(s.x - lpx / 2, s.y, lpx, 0.5, h2 > 0.5 ? crest : mid);
    }
  }
  // LAS VETAS
  const vz0 = dv + zVis, vz1 = dv + Math.min(D.VETA_Z_MAX, D.Z_MAX);
  const halfV = (W / 2 + 10) * (vz1 - dv) / F, cxV = cam.x;
  for (let v = Math.floor((cxV - halfV) / D.VETA_SEP); v <= Math.ceil((cxV + halfV) / D.VETA_SEP); v++) {
    if (hash2(v * 29 + 5, 1931) > D.VETA_P * Math.min(1, kc)) continue;
    const wx0 = (v + hash2(v * 7, 1933)) * D.VETA_SEP;
    for (let wzv = Math.ceil(vz0 / D.VETA_PASO) * D.VETA_PASO; wzv < vz1; wzv += D.VETA_PASO) {
      const camZ = wzv - dv;
      const corte = ruido(wx0 / 9, wzv / 14, 1949);
      if (corte < D.VETA_CORTE) continue;
      const wx = wx0 + Math.sin(wzv * 0.09 + v) * 1.6;              // ondula un poco
      if (!aguaEn(wx, wzv)) continue;
      const s = proj(wx, seaBase(wx, wzv, run.t, clima), camZ);
      if (s.x < -4 || s.x > W + 4 || s.y < HOR) continue;
      ctx.globalAlpha = Math.min(1, D.VETA_A * fade(camZ) * kc * (corte - D.VETA_CORTE) / (1 - D.VETA_CORTE) * 2);
      pxFino(s.x - 0.25, s.y, Math.max(0.5, Math.min(1.5, 0.12 * F / camZ)), 0.5, crest);
    }
  }
  ctx.globalAlpha = 1;
}

/** LA OLA GIGANTE (13/11, OLA_GIGANTE en data/tuning.js; el autor mando dos fotos desde un barco de noche: una
 *  pared negra que se levanta en el horizonte, con la espuma blanca en el filo y el rayo detras). La dibuja
 *  como una MOLE: el frente, del mar (delante de ella) a la cresta, en un azul casi negro; la espuma del filo,
 *  irregular y con rocio; y con cada relampago (`run.fgzTormenta`) la cara se aclara y el filo brilla de
 *  contraluz. Cuando llega encima, si vas por arriba, pasa por debajo como una cosa negra que llena el cuadro.
 *  Va con el mar: despues del buque del horizonte y antes de lo que se levanta. */
// EL FILO DIBUJADO de cada ola gigante en este cuadro (con su exageracion de lejos): lo que esta DETRAS —las
// luces del horizonte de la noche, los enemigos lejanos— se esconde contra ESTE filo, no contra el de la colision
const gigVis = [];
const GIG_CARA = 0.75, GIG_ARRIBA = 10;   // (GIG_ARRIBA: m por encima de la cresta en que el filo visto desde arriba se marca entero)   // (11/12) cuanto de la cara de las olas comunes toma la gigante descubierta (el resto: su negro)
/** El filo de la ola gigante por delante de `camZ` en la columna `sx` (la `y` de pantalla), o null. */
export function techoGigante(sx, camZ = Infinity) {
  let t = null;
  for (const g of gigVis) {
    if (g.z >= camZ - 1) continue;
    const ts = g.tops;
    for (let i = 0; i < ts.length - 1; i++) {
      const a = ts[i], b = ts[i + 1];
      if (sx < a.x || sx > b.x) continue;
      const y = a.y + (b.y - a.y) * (b.x === a.x ? 0 : (sx - a.x) / (b.x - a.x));
      if (t === null || y < t) t = y;
      break;
    }
  }
  return t;
}
/** Traza en `c` (escalado a `sx`,`sy`) el contorno de cada ola gigante dibujada en este cuadro — render/noche.js
 *  lo usa para que la noche no le aclare la cara con la franja del horizonte. Devuelve si trazo algo. */
export function trazarGigantes(c, sx, sy) {
  let hay = false;
  for (const g of gigVis) {
    // LA NUEVA (25/12), solo lo que asoma del horizonte: ahi la franja clara es del cielo de atras. Mas abajo la noche es la del mar, sin escalon al pie
    if (g.nueva) { if (g.tops.some(p => p.y < HOR)) { hay = true; g.tops.forEach((p, i) => (i ? c.lineTo : c.moveTo).call(c, p.x * sx, Math.min(HOR, p.y) * sy)); for (let i = g.tops.length - 1; i >= 0; i--) c.lineTo(g.tops[i].x * sx, HOR * sy); c.closePath(); } continue; }
    hay = true;
    c.moveTo(g.tops[0].x * sx, g.tops[0].y * sy);
    for (const p of g.tops) c.lineTo(p.x * sx, p.y * sy);
    for (let i = g.bots.length - 1; i >= 0; i--) c.lineTo(g.bots[i].x * sx, Math.min(H + 60, g.bots[i].y) * sy);
    c.closePath();
  }
  return hay;
}
/** CUANTO SE COME LA OLA GIGANTE LA LUZ DEL HORIZONTE, 0..1: de que se levanta (1000 m) a que esta encima (350 m). La
 *  BRUMA de los costados (render/marco.js) se apaga con esto (14/11, el autor: "la niebla de los costados en la
 *  noche debe mantenerse en la ola o desaparecer debido a la OSCURIDAD que genera la ola"). */
export function oscuroGigante() {
  let s = 0;
  for (const o of obstacles) {
    if (o.type !== 'ola' || o.kind !== 'gigante' || !(o.z > 0)) continue;
    const u = Math.max(0, Math.min(1, (1000 - o.z) / 650));
    s = Math.max(s, u * u * (3 - 2 * u));
  }
  return s;
}
/** LA SOMBRA DE LA OLA GIGANTE, 0..1 (14/11, el autor: "la ola TAPA el horizonte y las luces, da OSCURIDAD"):
 *  cuando se viene encima y su cresta esta por encima de tus ojos, la mole se come la poca luz que queda —
 *  game.js oscurece el cuadro con esto (el relampago la abre un instante). */
export function sombraGigante() {
  let s = 0;
  for (const o of obstacles) {
    if (o.type !== 'ola' || o.kind !== 'gigante' || !(o.z > 0)) continue;
    // (14/11, el autor: "el usuario debe sentir oscuridad y no entender muy bien que pasa, hasta notar que es una
    // OLA GIGANTE"): la oscuridad llega ANTES que la ola se entienda — empieza apenas se levanta (900 m)
    const cerca = Math.max(0, Math.min(1, (900 - o.z) / 820)); let arriba = Math.max(0, Math.min(1, (o.h - cam.y + 6) / 10));
    // (23/12, la ola nueva: al subir la oscuridad se iba de golpe. Se abre de a poco, y una vez descubierta deja verla)
    if (marNuevoVa) arriba = Math.max(0, Math.min(1, (o.hMax - cam.y + 34) / 40)) * (1 - 0.6 * (o.revelada ? Math.min(1, (run.t - (o.reveladaT ?? run.t)) / 0.8) : 0));
    s = Math.max(s, cerca * cerca * (3 - 2 * cerca) * arriba);
  }
  return s;
}
const GIG_AGUA = 0.6, GIG_HONDO = [9, 16, 20];
const GIG_TRANSICION = 14;   // m de altura de camara en que el filo de lejos pasa de levantarse a verse por arriba
const hexRgb = c => [1, 3, 5].map(i => parseInt(String(c).slice(i, i + 2), 16) || 0);
// el agua ya pintada justo debajo del pie de la ola (con el giro del mundo: se lee por la transformada del contexto)
let aguaPie = null, aguaPieC = null, aguaPieX = null, aguaPieN = 0;
const AGUA_PIE_CADA = 6;
function aguaAlPie(bots) {
  let yp = -Infinity;
  for (const b of bots) if (b.y > yp) yp = b.y;
  yp += 2;
  if (!(yp < H - 2) || yp <= HOR) return aguaPie;            // el pie fuera de la pantalla: el ultimo que se leyo
  const T = ctx.getTransform(), pts = [];
  for (let i = 0; i <= 8; i++) { const p = T.transformPoint({ x: 40 + (W - 80) * i / 8, y: yp }); pts.push([p.x | 0, p.y | 0]); }
  const x0 = Math.max(0, Math.min(...pts.map(p => p[0]))), y0 = Math.max(0, Math.min(...pts.map(p => p[1])));
  const x1 = Math.min(ctx.canvas.width - 1, Math.max(...pts.map(p => p[0]))), y1 = Math.min(ctx.canvas.height - 1, Math.max(...pts.map(p => p[1])));
  if (x1 <= x0) return aguaPie;
  // NUNCA getImageData SOBRE EL CANVAS DEL JUEGO (3/12, medido: en tormenta, con la gigante, el juego caia a 10-40 fps y
  // NO VOLVIA). Leerlo cuadro a cuadro hace que el navegador lo pase a dibujar por CPU para siempre, y desde ahi todo es
  // lento aunque la ola ya haya pasado. Se copia la franja a un lienzo aparte y se lee ese, y cada AGUA_PIE_CADA cuadros
  // (el color del agua no cambia de un cuadro al otro).
  if (aguaPie && (++aguaPieN % AGUA_PIE_CADA)) return aguaPie;
  const ww = x1 - x0 + 1, hh = y1 - y0 + 1;
  if (!aguaPieC || aguaPieC.width < ww || aguaPieC.height < hh) {
    aguaPieC = document.createElement('canvas'); aguaPieC.width = Math.max(ww, aguaPieC ? aguaPieC.width : 0); aguaPieC.height = Math.max(hh, aguaPieC ? aguaPieC.height : 0);
    aguaPieX = aguaPieC.getContext('2d', { willReadFrequently: true });
  }
  aguaPieX.clearRect(0, 0, ww, hh);
  aguaPieX.drawImage(ctx.canvas, x0, y0, ww, hh, 0, 0, ww, hh);
  const img = aguaPieX.getImageData(0, 0, ww, hh), d = img.data, s = [0, 0, 0];
  let n = 0;
  for (const [x, y] of pts) {
    const ix = x - x0, iy = y - y0;
    if (ix < 0 || iy < 0 || ix >= img.width || iy >= img.height) continue;
    // cada punto, el promedio de 9 pixeles a lo ancho (los puntos del oleaje no deciden solos)
    for (let dx = -4; dx <= 4; dx++) { const xx = Math.max(0, Math.min(img.width - 1, ix + dx)), k = (iy * img.width + xx) * 4; s[0] += d[k]; s[1] += d[k + 1]; s[2] += d[k + 2]; n++; }
  }
  if (!n) return aguaPie;
  aguaPie = s.map(v => v / n | 0);
  return aguaPie;
}
// LA OLA GIGANTE, EN SU PROFUNDIDAD (11/12): el mar ya no la pinta de una; la van pintando las lomas y las islas a medida
// que bajan de lejos a cerca (colinas.js `setAntesRebanada`) — cada ola cuando le toca —, y lo que quede, mas cerca que
// todo el terreno, `olasGigantesResto` despues de las islas (game.js)
let gigN = 0, gigPend = false, gigLista = [];   // (25/12: la lista trae ademas el lomo de la que ya pasaste, `cola` — render/ola_gigante.js)
function gigEmpieza() { gigN++; gigVis.length = 0; gigLista = gigantesADibujar(obstacles); if (!marNuevoVa) gigLista = gigLista.filter(o => !o.cola); gigPend = gigLista.length > 0; }
setAntesRebanada(z => { if (gigPend) olasGigantes(run.dist, z); });
setAntesPared(z => { if (gigPend) olasGigantes(run.dist, z); });
export function olasGigantesResto() { if (gigPend) olasGigantes(run.dist, 0); gigPend = false; }
/** LAS OLAS COMUNES MAS CERCA QUE EL PIE DE LA GIGANTE (25/12), otra vez encima: todo lo que esta por debajo de sus crestas en la pantalla esta mas cerca. */
function olasDelante(zPie, dv) {
  const cerca = olasConCresta().filter(o => o.z < zPie); if (!cerca.length) return;
  const clima = climaDe(cfg);
  ctx.save(); ctx.beginPath();
  for (const o of cerca) {
    const k = F / o.z, x0 = cam.x - bendW(o.z);
    ctx.moveTo(-10, H + 60);
    for (let sx = -10; sx <= W + 10; sx += 4) {
      const wx = x0 + (sx - W / 2) / k, a = olaBump(o, wx - o.x, 0), y = proj(wx, 1 + (seaBase(wx, dv + o.z, run.t, clima) - 1) * cuantoFondo(a / o.h) + a, o.z).y;
      ctx.lineTo(sx, Math.min(H + 60, y));
    }
    ctx.lineTo(W + 10, H + 60); ctx.closePath();
  }
  ctx.clip(); aguaAdelante(); ctx.restore();
  crestas(cerca, dv, clima); ctx.globalAlpha = 1;
}
function olasGigantes(dv, zCorte = 0) {
  for (const o of gigLista) {
    // (22/11, el autor: "la ola gigante se corta cuando esta cerca: o te choca o la esquivas, pero no debe desaparecer"):
    // se dibujaba hasta z 4 y en CABINA el choque se mide a PZ+1,5 = 3,1 m — se borraba justo antes del golpe. Ahora
    // sigue hasta pegarse a la camara: pasada por arriba, su cresta se va sola por abajo de la pantalla
    if (o.cola) { if (zCorte || !gigNueva()) continue; pintaGigante(o, 1, Math.min(1, run.fgzTormenta || 0), MAR.sol, bendW); ctx.globalAlpha = 1; ctx.beginPath(); continue; }
    if (o.type !== 'ola' || o.kind !== 'gigante' || !(o.z > 0.35) || o.z <= zCorte || o._gigN === gigN) continue;
    o._gigN = gigN;
    const z = o.z, k = F / z, zf = Math.max(Math.min(3.2, z * 0.6), z - o.wz * 1.25);
    const N = 56, fg = Math.min(1, run.fgzTormenta || 0);
    const xa = (-90 - W / 2) / k + cam.x - bendW(z), xb = (W + 90 - W / 2) / k + cam.x - bendW(z);
    // DE LEJOS SE VE GIGANTE (el autor: "que de lejos se vea formando, que es gigante"). Con la perspectiva
    // de verdad una ola de 27 m a un kilometro mide tres pixeles: el filo se dibuja a una altura de PANTALLA que
    // crece mientras se forma (`crece`, la misma de systems/collision.js) y se sostiene, y de cerca se funde con
    // la altura real — que es la que choca (de ahi para adentro manda la cuenta de siempre).
    const G = OLA_GIGANTE, crece = Math.max(0, Math.min(1, (G.Z_NACE - z) / (G.Z_NACE - G.Z_LLENA)));
    // (si estas por ENCIMA de la cresta se la ve por arriba: el filo baja del horizonte, como de verdad)
    // (…salvo que vueles por debajo de su altura final: de lejos SIEMPRE se levanta, como el horizonte que crece)
    // (23/11, el autor: "cuando voy subiendo de repente la altura cambia como si desapareciera, y si bajo vuelve"): el
    // piso saltaba de 0,35 a -0,4 en un cuadro al cruzar hMax + 4 — el filo de lejos se caia de golpe. Ahora pasa de
    // uno al otro en GIG_TRANSICION m de altura de camara, suave
    const pasa = Math.max(0, Math.min(1, (cam.y - o.hMax) / GIG_TRANSICION)), piso = 0.35 - 0.75 * pasa * pasa * (3 - 2 * pasa);
    const sobre = Math.max(piso, Math.min(1, (o.h - cam.y) / 12));
    const pxLejos = (6 + 64 * crece * crece * (3 - 2 * crece)) * sobre;
    const nueva = marNuevoVa && gigNueva();   // (23/12) la pared de agua: render/ola_gigante.js
    const cerca = Math.max(0, Math.min(1, (z - 40) / 110));      // 0 a 40 m (real) … 1 desde 150 m (la de lejos)
    const tops = [], bots = [];
    for (let i = 0; i <= N; i++) {
      const x = xa + (xb - xa) * i / N;
      // el filo no es parejo: ondula a lo largo y respira
      const on = 0.96 + 0.05 * Math.sin(x * 0.045 + o.ph) + 0.04 * Math.sin(x * 0.13 + run.t * 0.9 + o.ph * 2);
      const real = proj(x, o.h * on, z);
      const yLejos = HOR - pxLejos * on;
      tops.push({ x: real.x, wx: x, y: nueva ? (fi => proj(x, fi.y, Math.max(0.35, z + fi.dz)).y)(filoGigante(o, x)) : Math.min(real.y, real.y + (yLejos - real.y) * cerca) });
      const xf = cam.x - bendW(zf) + (proj(x, 0, z).x - W / 2) * zf / F;   // la misma columna, al pie de adelante
      bots.push(proj(xf, 0, zf));
    }
    ctx.save();
    // EL CUERPO: NEGRO Y DE BORDE NETO (14/11, el autor: "una pared gigante negra donde el usuario no entiende
    // bien que es, que crezca de a poco casi como si estuviese creciendo el horizonte con negro"; "no debe
    // estar blureado"). Ni degrade ni resplandor: un recorte duro contra el cielo. El rayo de atras la RECORTA
    // (el cielo se prende, ella no) y, ya descubierta, apenas le aclara la cara para que se lea el agua.
    ctx.beginPath();
    ctx.moveTo(tops[0].x, tops[0].y);
    for (const p of tops) ctx.lineTo(p.x, p.y);
    for (let i = bots.length - 1; i >= 0; i--) ctx.lineTo(bots[i].x, Math.min(H + 60, bots[i].y));
    ctx.closePath();
    gigVis.push({ z, tops, bots, nueva });
    const rv = o.revelada ? Math.min(1, (run.t - (o.reveladaT ?? run.t)) / 0.6) : 0;   // 0 negro … 1 descubierta
    if (nueva) { ctx.restore(); pintaGigante(o, rv, fg, MAR.sol, bendW); ctx.globalAlpha = 1; olasDelante(zf, dv); ctx.beginPath(); continue; }
    const cara = rv * fg;
    // (28/11, el autor: "la ola gigante es diferente al color del agua del juego"): EL COLOR DEL AGUA DE VERDAD —
    // el que quedo pintado en el mar al pie de la ola (raster, hondura y puntos), promediado a lo ancho. Antes era
    // el tono hondo a GIG_AGUA de su luz y se leia como una franja gris aparte
    // (22/12, con el mar nuevo: el agua del pie esta llena de cielo y la pared salia marron sobre marron. Va el fondo del
    // agua, sin reflejo: la mole oscura de siempre)
    const hondo = marNuevoVa ? GIG_HONDO : aguaAlPie(bots) || hexRgb(theme.water.base0 || '#151d1c').map(v => v * GIG_AGUA | 0);
    ctx.fillStyle = cara > 0.02 ? `rgb(${hondo[0] + 16 * cara | 0},${hondo[1] + 22 * cara | 0},${hondo[2] + 34 * cara | 0})` : `rgb(${hondo[0]},${hondo[1]},${hondo[2]})`;
    ctx.fill();
    // LA CARA, UNA VEZ DESCUBIERTA (11/12, el autor: "misma logica con la ola gigante, es la que mas se visualiza"): la de las
    // olas comunes (render/ola_cara.js) — lo mas oscuro en el medio, rayitas, espuma que baja, destellos, el labio con luz y
    // su rocio —, mezclada sobre el negro (GIG_CARA) para que siga siendo la mole mas oscura del mar. De lejos y antes del
    // primer rayo sigue la pared negra de borde neto (14/11), sin nada encima
    // VISTA DESDE ARRIBA NO DESAPARECE (11/12, el autor: "verifica que no desaparezca al subir"): con la camara por encima
    // de la cresta la pared se ve de canto —negra sobre un mar que al atardecer o en tormenta tambien es casi negro— y sin
    // espuma (que es de la descubierta) no quedaba nada que la marcara: a 120 m no se veia. Desde arriba el filo SIEMPRE
    // lleva su raya de luz y el rocio del labio, mas marcados cuanto mas alto
    const arriba = Math.max(0, Math.min(1, (cam.y - o.h) / GIG_ARRIBA));
    if (arriba > 0) {
      ctx.globalAlpha = 0.35 + 0.5 * arriba; ctx.strokeStyle = theme.water.crest; ctx.lineWidth = 0.75;
      ctx.beginPath(); tops.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
    }
    if (rv > 0 || arriba > 0) {
      const sem = (o.ph * 1000) | 0, PASO = 1.5;
      for (let i = 0; i < N; i++) {
        const a = tops[i], b = tops[i + 1], ba = bots[i], bb = bots[i + 1];
        const n = Math.max(1, Math.ceil((b.x - a.x) / PASO));
        for (let j = 0; j < n; j++) {
          const u = j / n, x = a.x + (b.x - a.x) * u;
          if (x < -4 || x > W + 4) continue;
          const yT = a.y + (b.y - a.y) * u, yB = Math.min(H + 60, ba.y + (bb.y - ba.y) * u);
          const alto = yB - yT;
          if (alto < 1) continue;
          const col = i * 64 + j;
          if (rv > 0) caraOla(ctx, x, yT, (b.x - a.x) / n + 0.5, alto, rv * GIG_CARA, col, sem, run.t);
          labioOla(ctx, x, yT, (b.x - a.x) / n + 0.5, Math.max(0.6, o.h * 0.012 * k), 0, Math.max(rv * Math.min(1, 0.45 + 0.55 * fg), arriba * 0.7), col, sem, run.t, Math.min(alto, 40));
        }
      }
    }
    // LA ESPUMA DEL FILO, solo una vez descubierta: una linea FINA y cortada, y el rocio en puntos de un pixel
    // (14/11: "los puntos de espuma son demasiado grandes, tienen que ser mucho mas chicos")
    if (rv > 0) {
      const grosor = Math.max(0.6, o.h * 0.012 * k);
      ctx.fillStyle = fg > 0.2 ? '#e6eeff' : '#8f9fb4';
      for (let i = 0; i < N; i++) {
        const a = tops[i], b = tops[i + 1], hv = Math.sin(i * 2.7 + run.t * 3 + o.ph);
        if (hv < -0.55) continue;                                   // la espuma se corta: no es una regla
        ctx.globalAlpha = rv * Math.min(1, 0.35 + 0.65 * fg);
        ctx.fillRect(Math.round(a.x), Math.round(Math.min(a.y, b.y) - grosor * 0.5), Math.ceil(b.x - a.x) + 1, Math.max(1, Math.round(grosor * (0.6 + 0.5 * hv))));
        if ((i * 7 + Math.floor(run.t * 6)) % 4 === 0) {
          ctx.globalAlpha = rv * (0.25 + 0.5 * fg);
          ctx.fillRect(Math.round(a.x + (b.x - a.x) * 0.5), Math.round(a.y - 2 - 2 * (1 + Math.sin(i + run.t * 2))), 1, 1);
        }
      }
    }
    // EL CONTRALUZ del relampago: el filo se prende, finito y duro
    if (fg > 0.15) {
      ctx.globalAlpha = (0.25 + 0.5 * rv) * fg; ctx.strokeStyle = '#dfe7ff'; ctx.lineWidth = 1;
      ctx.beginPath(); tops.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y - 0.5) : ctx.moveTo(p.x, p.y - 0.5))); ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1; ctx.beginPath();
  }
}

/** Las olas cuya cresta se dibuja: TODAS hasta OLA_CRESTA.Z_MAX, no solo las del campo de puntos
 *  (SEA_FAR_Z): de lejos la ola es eso, una raya de espuma en el horizonte (2/10: "que se vean
 *  desde mas lejos"). Array reusado. */
const conCresta = [];
function olasConCresta() {
  conCresta.length = 0;
  for (const o of obstacles) if (o.type === 'ola' && o.kind !== 'gigante' && o.z > 3 && o.z < OLA_CRESTA.Z_MAX) conCresta.push(o);   // (la gigante tiene su propio filo)
  // DE LA MAS LEJANA A LA MAS CERCANA (9/12, el autor: "las olas de a 1 estan encima de las olas que estan fisicamente mas
  // cerca"): iban en el orden de `obstacles` (el de nacimiento), y una ola lejana que nacio despues se pintaba ENCIMA de
  // la cara de una cercana. Pintadas de atras para adelante, la cercana tapa a la lejana
  conCresta.sort((a, b) => b.z - a.z);
  return conCresta;
}

// LA CRESTA DE ESPUMA DE LAS OLAS QUE SE CHOCAN (2/10: "a las olas ALTAS o que pueden chocarse, una
// buena cresta de espuma arriba para que sean facilmente identificables del resto"). Todas las de
// `olas` se chocan (systems/collision.js: por debajo de su cresta, roce o muerte), asi que todas la
// llevan: una franja de espuma CONTINUA a lo largo del filo, a la altura de la ola (la misma
// `olaBump` contra la que choca el avion), mas gruesa cuanto mas alta. Se afina y se apaga donde la
// ola se apaga —la BRECHA de una marejada, los costados de una rompiente—, asi que tambien dice por
// donde se pasa. El borde de arriba HIERVE (un ruido suave a lo largo del filo que cambia OLA_CRESTA.HIERVE
// veces por segundo: no titila cuadro a cuadro), abajo se deshace en la cara, con alguna salpicadura suelta; y la rompiente, al romper,
// derrama la espuma hacia adelante. De lejos queda una raya blanca fina sobre el mar: se la
// identifica desde que nace.
function crestas(olas, dv, clima) {
  const C = OLA_CRESTA, nueva = marNuevoVa && upg_('elementos'), blanco = nueva ? TONOS[0] : theme.water.spark, espuma2 = nueva ? TONOS[1] : P.foam;
  const hayTierra = hayTerrenoFijo();
  for (const o of olas) {
    const camZ = o.z;
    if (camZ < 3 || camZ > C.Z_MAX) continue;
    const k = F / camZ;
    // APARECE DE A POCO (8/10: "las olas grandes aparecen en el horizonte de golpe, que aparezcan con
    // algun fade in"): se enciende en los ultimos FADE_Z m antes de Z_MAX y, ademas, en sus primeros
    // FADE_T s de vida — la que nace adentro del alcance (a SPAWN_Z) tampoco salta de la nada.
    const lejos = Math.max(0, Math.min(1, (C.Z_MAX - camZ) / C.FADE_Z));
    const aparece = lejos * lejos * (3 - 2 * lejos) * Math.min(1, Math.max(0, run.t - (o.nace ?? -1e9)) / C.FADE_T);
    if (aparece <= 0.01) continue;
    const fade = Math.min(1, (camZ - 3) / 9) * (1 - (camZ / C.Z_MAX) * 0.45) * aparece;
    const wzR = dv + camZ;
    const cx = cam.x - bendW(camZ);
    // A TODO LO ANCHO (21/11, el autor: "olas mas largas: cuando venis desde muy alto se nota el ancho total
    // del mar/olas, se ve el borde"). Era `min(320, …)`: pasados ~170 m la pantalla abarca mas que 320 m de
    // costado y la cresta de una marejada —que es de lado a lado— terminaba en dos puntas en el medio del mar.
    // Sin el tope no cuesta mas: el paso en x crece con la distancia, siempre son ~(W+140)/PASO_PX columnas.
    // (+70 de margen: con el horizonte girado asoman las esquinas)
    const half = (W / 2 + 70) / k + 6;
    const paso = C.PASO_PX / k;                                    // m de mundo por columna
    const grosor = Math.max(0.5, k * (C.GROSOR + C.GROSOR_H * o.h));   // px de mundo
    const rompe = o.breakT ? Math.min(1.6, run.t - o.breakT) * C.ROMPE * Math.min(3, k) : 0;
    const hervor = Math.floor(run.t * C.HIERVE) * 7 + ((o.ph * 1000) | 0);
    for (let wx = Math.ceil((cx - half) / paso) * paso; wx < cx + half; wx += paso) {
      const a = olaBump(o, wx - o.x, 0);
      const f = a / o.h;
      // LOS EXTREMOS SE DESHACEN (11/12, el autor: "afina los extremos de las olas que tambien estan cortados"): antes se
      // cortaba en seco en C.MIN y la cara terminaba en una pared vertical. Ahora sigue hasta casi cero —achicandose con la
      // ola de verdad— y se apaga en pixeles sueltos (`borde`): la espuma se afina hasta desaparecer
      if (f < C.PUNTA) continue;
      const bk = Math.min(1, (f - C.PUNTA) / (C.MIN - C.PUNTA)), borde = bk * bk * (3 - 2 * bk);
      if (borde < 1 && hash2(Math.round(wx / paso), 4271) > 0.35 + 0.65 * borde) continue;
      const fondo = marNuevoVa ? 1 + (seaBase(wx, wzR, run.t, clima) - 1) * cuantoFondo(f) : seaBase(wx, wzR, run.t, clima);
      const s = proj(wx, fondo + a, camZ);
      if (s.x < -4 || s.x > W + 4) continue;
      const fuerza = Math.max(0, (f - C.MIN) / (1 - C.MIN));      // 0 en el borde de la brecha, 1 plena
      // el borde: ruido SUAVE a lo largo del filo (un hash por columna era un peine de barras)
      const hv = ruido(wx / (paso * 4), hervor, 613);
      const g = grosor * (0.5 + 0.5 * fuerza) * (0.65 + hv * 0.7) * (0.3 + 0.7 * borde);
      const af = Math.min(1, fade * (0.5 + 0.5 * fuerza)) * borde;
      // EL CUERPO DE LA OLA (autor, 8/10: "darle mas cuerpo interno, a veces parece transparente y
      // cuando se choca no se entiende con que me choque"). La ola era el campo de puntos levantado
      // —agua salpicada de huecos— y la cresta; ahora la CARA, del filo hasta el mar, va llena: arriba
      // el verde del agua iluminada, abajo el hondo. Detras de la espuma, que se pinta encima.
      const base = proj(wx, fondo, camZ);
      // DETRAS DEL TERRENO, TAPADA (12/12): lo que queda por debajo del filo de un acantilado, una isla o una loma que
      // esta mas cerca no se pinta — si la cresta entera queda abajo, la columna no va
      const tt = hayTierra ? techoTerreno(s.x, camZ) : null;
      if (tt !== null && s.y - g >= tt) continue;
      const alto = (tt !== null ? Math.min(base.y, tt) : base.y) - s.y;
      if (alto > 0.6) {
        const ab = Math.min(1, fade * C.CUERPO * (0.35 + 0.65 * fuerza)) * borde;
        // (11/12, el autor: "quiero que se vean asi"): la cara en franjas, con rayitas, lineas de espuma y destellos
        // (render/ola_cara.js; antes eran dos franjas lisas, agua media arriba y honda abajo)
        const yH = Math.min(HOR + 1, base.y + 0.5);
        if (nueva && s.y < yH) fondoCara(ctx, s.x - C.PASO_PX / 2, s.y, C.PASO_PX + 0.5, alto, yH, aparece * borde);   // (23/12: con el agua nueva, el fondo va ANTES de la cara)
        caraOla(ctx, s.x - C.PASO_PX / 2, s.y, C.PASO_PX + 0.5, alto, ab, Math.round(wx / paso), (o.ph * 1000) | 0, run.t);
        // LO QUE ASOMA POR ENCIMA DEL HORIZONTE VA OPACO (8/12, el autor: "las montañas del parallax a veces estan por
        // delante de la ola, mas que nada cuando voy rasante abajo"): volando bajo, la cresta de una ola LEJANA (mas alla
        // del campo de puntos, donde siluetaAgua no llega) queda mas alta que tus ojos y su cara pasa por encima del
        // horizonte — y con la transparencia del cuerpo las sierras (dibujadas antes) se veian a traves. Ahi la cara tapa
        // el fondo del todo; solo respeta el fundido de cuando aparece. Debajo del horizonte, igual que siempre.
        if (!nueva && s.y < yH) {
          const yM = s.y + alto * 0.45;
          ctx.globalAlpha = aparece * borde;
          pxFino(s.x - C.PASO_PX / 2, s.y, C.PASO_PX + 0.5, Math.min(yM, yH) - s.y, theme.water.mid);
          if (yH > yM) pxFino(s.x - C.PASO_PX / 2, yM, C.PASO_PX + 0.5, yH - yM, theme.water.deep);
        }
      }
      ctx.globalAlpha = af;
      pxFino(s.x - C.PASO_PX / 2, s.y - g, C.PASO_PX + 0.5, g, blanco);
      // el labio (render/ola_cara.js): el filo de luz, la espuma rota agujereada (era un bloque) y el rocio que se vuela
      labioOla(ctx, s.x - C.PASO_PX / 2, s.y, C.PASO_PX + 0.5, g, rompe, af, Math.round(wx / paso), (o.ph * 1000) | 0, run.t, alto);
      // y debajo la espuma se deshace en la cara de la ola: una franja mas tenue
      ctx.globalAlpha = af * 0.4;
      pxFino(s.x - C.PASO_PX / 2, s.y + rompe, C.PASO_PX + 0.5, Math.max(0.5, g * 0.6), espuma2);
      if (hash2(Math.round(wx / paso), hervor) > 0.88) {          // la salpicadura que vuela del filo
        ctx.globalAlpha = fade * 0.75;
        pxFino(s.x, s.y - g - (0.5 + hv * 1.5) * Math.min(2.5, 0.5 + k * 0.3), 0.5, 0.5, espuma2);   // (sube mas donde el borde esta alto)
      }
    }
  }
}

// ESTELA del avion sobre el agua. Antes cada punto eran tres barras planas identicas y la
// estela se leia como tres rieles paralelos. El agua batida tiene CICLO DE VIDA: el centro
// recien batido es una lengua blanca con cresta; los brazos de la V se acortan y se apagan a
// medida que envejecen; y lo viejo se disuelve en MOTAS de espuma sueltas (con posicion fija
// por punto — wp.seed — para que no titilen cuadro a cuadro).
export function drawWake() {
  if (aguaNueva()) { ctx.globalAlpha = 1; ctx.lineCap = 'butt'; return; }   // (con el mar nuevo la estela es espuma del agua: render/mar_nuevo.js)
  // CON TURBO LA ESTELA ES OTRA (F3.4): mas ancha y mas blanca. El turbo ya se oye y ya quema
  // nafta; esto es lo que lo hace VERSE desde afuera del avion — el agua atras tuyo cambia.
  // Es un multiplicador y no un dibujo aparte a proposito: la estela sigue siendo una sola.
  const wAnch = run.boost ? ESTELA_TURBO : 1, wAlfa = run.boost ? ESTELA_TURBO_A : 1;
  // LA RAYA DEL ALA DE CANTO (25/11, data/tuning.js CANTO_AGUA): la punta de abajo corto el agua y dejo una LINEA, no una V.
  // Une las muestras seguidas que la tienen (`tx`, `ti`): un surco blanco fino con el agua abierta a los dos lados, que se
  // ensancha y se deshace al quedar atras
  for (let j = 0; j + 1 < wake.length; j++) {
    const w0 = wake[j], w1 = wake[j + 1];
    if (!(w0.ti > 0.04 && w1.ti > 0.04)) continue;
    const a0 = proj(w0.tx, 0, w0.z), a1 = proj(w1.tx, 0, w1.z);
    const age = Math.min(1, (PZ - w0.z) / ESTELA_EDAD), ti = Math.min(w0.ti, w1.ti);
    const ab = Math.max(1, Math.min(2.2, a0.k * (0.08 + age * 0.2)));   // cuanto se abrio el surco (con techo: cerca de la camara no es un haz)
    ctx.lineCap = 'round';
    ctx.globalAlpha = ti * 0.3 * (1 - age);                     // el agua abierta a los costados
    ctx.strokeStyle = P.foam; ctx.lineWidth = ab * 2.2;
    ctx.beginPath(); ctx.moveTo(a0.x, a0.y); ctx.lineTo(a1.x, a1.y); ctx.stroke();
    ctx.globalAlpha = Math.min(1, ti * 1.1) * (1 - age * 0.85);   // el surco recien cortado
    ctx.strokeStyle = age < 0.3 ? '#f2f7fb' : P.crest; ctx.lineWidth = Math.max(0.8, Math.min(1.3, a0.k * 0.06));
    ctx.beginPath(); ctx.moveTo(a0.x, a0.y); ctx.lineTo(a1.x, a1.y); ctx.stroke();
    // LA SEGUNDA RAYA, mas fina y mas tenue, a CANTO_AGUA.PAR m hacia afuera (la ola que abre el ala al cortar)
    const off = (w0.tl || 1) * CANTO_AGUA.PAR * (1 + age * 0.8);
    const b0 = proj(w0.tx + off, 0, w0.z), b1 = proj(w1.tx + off, 0, w1.z);
    ctx.globalAlpha = Math.min(1, ti * 0.7) * (1 - age * 0.9);
    ctx.strokeStyle = P.crest; ctx.lineWidth = Math.max(0.5, Math.min(0.9, a0.k * 0.035));
    ctx.beginPath(); ctx.moveTo(b0.x, b0.y); ctx.lineTo(b1.x, b1.y); ctx.stroke();
    if (age > 0.25 && hash2(Math.round((w0.seed || 0) * 1000), j) > 0.6) {   // espuma suelta que queda
      ctx.globalAlpha = ti * 0.6 * (1 - age);
      px(a0.x + (hash2(j, 7) - 0.5) * ab * 3, a0.y, 1, 1, P.foam);
    }
  }
  ctx.lineCap = 'butt';
  for (const wp of wake) {
    const trail = PZ - wp.z;                       // metros que quedaron atrás
    const s = proj(wp.x, 0, wp.z);
    const spread = (0.6 + trail * ESTELA_ABRE) * s.k * wAnch;   // apertura de la V (crece con el turbo)
    const age = Math.min(1, trail / ESTELA_EDAD);  // 0 = recien batida · 1 = por disolverse
    const a = Math.min(0.95, wp.i * (0.3 + trail * 0.055) * wAlfa) * (1 - age * 0.45);
    if (a <= 0.02) continue;
    // CENTRO batido: solo mientras es fresco — lengua de espuma con cresta blanca encima
    // (11/12, el autor: "mejorar el agua y sus salpicaduras"): cerca de la camara la lengua era un LADRILLO blanco (el
    // rectangulo crece con `s.k`); ahora es rocio — puntos de un pixel, mas cuanto mas cerca (render/rocio.js). De lejos,
    // donde un punto ya cubre la lengua, sigue la raya de siempre
    if (age < 0.35) {
      if (s.k > 6) {
        const sd = Math.round((wp.seed || 0) * 9973);
        rocio(ctx, s.x, s.y, s.k * 0.8 * wAnch, Math.max(0.8, s.k * 0.18), s.k * 3.2 * wAnch, sd, P.foam, a, s.k * 0.12);
        rocio(ctx, s.x, s.y - 0.5, s.k * 0.45 * wAnch, Math.max(0.5, s.k * 0.08), s.k * 1.4 * wAnch, sd + 1, '#f2f7fb', a * 0.8, s.k * 0.2);
      } else {
        ctx.globalAlpha = a;
        px(s.x - s.k * 0.8 * wAnch, s.y, s.k * 1.6 * wAnch, Math.max(1, s.k * 0.25), P.foam);
        ctx.globalAlpha = a * 0.7;
        px(s.x - s.k * 0.45 * wAnch, s.y - 1, Math.max(1, s.k * 0.9 * wAnch), 1, '#f2f7fb');
      }
    }
    // EL PATINAZO DEL DERRAPE (4/10): donde la moto de agua patino de costado el agua queda batida —
    // la curva de la S que deja en el mar. Motas de espuma desparramadas por hash del seed (estables
    // entre cuadros), no una barra: apiladas, las barras se leian como una escalera gris.
    if (wp.d > 0.05) {
      const ancho = s.k * (1.2 + 2.4 * wp.d) * (1 + age * 0.5), sd = wp.seed || 0;
      const n = 3 + Math.round(4 * wp.d);
      for (let i = 0; i < n; i++) {
        const h = Math.sin(sd * 7.13 + i * 41.7) * 43758.5453, f = h - Math.floor(h);
        ctx.globalAlpha = Math.min(0.9, 0.3 + wp.d * 0.6) * (1 - age * 0.75) * (0.55 + 0.45 * f);
        px(s.x + (f * 2 - 1) * ancho, s.y + (i % 2), f > 0.7 ? 2 : 1, 1, f > 0.45 ? P.crest : P.foam);
      }
    }
    // BRAZOS de la V: cresta clara con espuma corrida un pixel abajo y afuera (le da relieve);
    // el dash se acorta al envejecer — la V se deshilacha en vez de seguir siendo un riel
    const alen = Math.max(1, s.k * (1.5 - age * 0.8));
    for (const sg of [-1, 1]) {
      const ax = s.x + sg * spread;
      if (s.k > 6) {   // (11/12) de cerca, rocio y no una barra
        const sd = Math.round((wp.seed || 0) * 9973) + (sg > 0 ? 17 : 29);
        rocio(ctx, ax, s.y, alen * 0.6, Math.max(0.6, s.k * 0.07), alen * 1.8, sd, P.crest, a, s.k * 0.06 * (1 - age));
        continue;
      }
      ctx.globalAlpha = a;
      px(ax - alen / 2, s.y, alen, 1, P.crest);
      ctx.globalAlpha = a * 0.5;
      px(ax - alen / 2 + sg, s.y + 1, Math.max(1, alen * 0.7), 1, P.foam);
    }
    // MOTAS: espuma suelta entre los brazos cuando la estela ya envejecio. Posicion por hash del
    // seed — estable entre cuadros, distinta entre puntos.
    if (age > 0.3) {
      const sd = wp.seed || 0;
      for (let i = 0; i < 2; i++) {
        const h = Math.sin(sd * 12.9898 + i * 78.233) * 43758.5453;
        const fx = (h - Math.floor(h)) * 2 - 1;
        ctx.globalAlpha = a * (0.9 - i * 0.3);
        px(s.x + fx * spread * 0.85, s.y + (i % 2), 1, 1, i ? P.foam : P.crest);
      }
    }
  }
  ctx.globalAlpha = 1;
}

// BARRA DE SALUD de los enemigos que aguantan mas de un tiro. Los de un solo tiro (globo) no la
// llevan: seria ruido. (6/12, el autor: "las vidas de las cosas solo que aparezcan cuando se les dispara, no
// siempre fijo"): solo con el golpe (`o.hitT`, el reloj del run), unos segundos, y se funde (core/vidaBarra.js).
function drawHpBar(sx, sy, k, o) {
  if (!o.hpMax || o.hpMax <= 1) return;
  const a = alfaVida(o.hitT, run.t);
  if (a <= 0) return;
  // (25/12, el autor: "me gusta, pero menos infantil o menos gorda"): una regla fina de instrumento, sin chapita, brillo ni topes ("las barritas blancas no hace falta") — un tramo por golpe
  // que aguanta, y lo perdido queda en un hilo. El que se acaba de perder pega un destello blanco y se apaga. (Sobre un filo oscuro: se lee en cielo y mar)
  const n = Math.min(8, Math.round(o.hpMax)), w = Math.max(12, Math.min(40, 6.2 * k)), h = Math.max(1.1, Math.min(1.9, 0.3 * k)), x = sx - w / 2, sep = Math.max(0.7, h * 0.45), medio = sy + h / 2;
  if (o.hpT !== o.hitT) { o.hpAntes = o.hpAhora === undefined ? o.hpMax : o.hpAhora; o.hpT = o.hitT; } o.hpAhora = o.hp;
  const cw = (w - sep * (n - 1)) / n, vale = o.hpMax / n, cae = Math.max(0, 1 - (run.t - o.hitT) / 0.35), f = (v, i) => Math.max(0, Math.min(1, (v - i * vale) / vale));
  const pasada = (g, hilo, lleno) => {
    ctx.fillStyle = hilo; ctx.fillRect(x - g, medio - 0.2 - g, w + 2 * g, 0.4 + 2 * g);
    ctx.fillStyle = lleno; for (let i = 0; i < n; i++) { const u = f(o.hp, i); if (u > 0) ctx.fillRect(x + i * (cw + sep) - g, sy - g, cw * u + 2 * g, h + 2 * g); }
  };
  ctx.globalAlpha = a * 0.6; pasada(0.5, '#0a0e11', '#0a0e11');
  ctx.globalAlpha = a; pasada(0, 'rgba(232,238,240,0.45)', P.warn);   // SIEMPRE roja: la barra es "enemigo", no un semaforo
  if (cae > 0) { ctx.globalAlpha = a * cae; ctx.fillStyle = '#ffffff'; for (let i = 0; i < n; i++) { const u = f(o.hp, i), v = f(o.hpAntes, i); if (v > u) ctx.fillRect(x + i * (cw + sep) + cw * u, sy, cw * (v - u), h); } }
  ctx.globalAlpha = 1; ctx.lineWidth = 1; ctx.beginPath();
}

// ---- PERILLAS de las aeronaves enemigas (puro render: no tocan hitboxes ni puntaje) ----
// EFECTO DE CERCANIA: ademas del escorzo de la perspectiva (k), las aeronaves llevan un zoom
// EXTRA que arranca chico en el horizonte y crece al acercarse, con ease-in para que el salto se
// sienta sobre el final ("se me viene encima"). Es arcade, no realista.
// El efecto arranca en la PROFUNDIDAD DE APARICION: asi el crecimiento cubre todo el viaje del
// bicho en vez de quedar clavado en el minimo durante el primer tercio (con FAR=200 y spawn a
// 320, los primeros 120 de acercamiento no cambiaban de tamaño y se leian como un sprite fijo).
const APPROACH_FAR = SPAWN_Z, APPROACH_NEAR = 40;   // z donde arranca y donde llega al maximo
// MIN pasó de 0.6 a 0.85. El 0.6 le comia el 40% del tamaño justo cuando mas falta hacia verlo:
// medido, un helicoptero entraba en pantalla con 3.7 px de ancho pegado a la linea del horizonte.
// Sigue habiendo swell de cercania (0.85 → 1.12, un 32%), que es lo que daba el "se me viene
// encima" — lo que se saco es el castigo a la lectura lejana, no el efecto.
const APPROACH_MIN = 0.85, APPROACH_MAX = 1.12;   // multiplicador de escala lejos / encima
// VIRAJE DEL HELICOPTERO: lejos viene DE FRENTE y al acercarse se pone DE COSTADO.
const HELO_TURN_FAR = 150, HELO_TURN_NEAR = 55;  // z donde empieza y donde termina el viraje
// EL HELO DE LEJOS: cuanto se agranda en el nacimiento (EXTRA, sobre 1) y desde que z ya es de tamaño real (Z0)
const HELO_LEJOS = { EXTRA: 1.3, Z0: 80 };
const heloLejos = z => 1 + HELO_LEJOS.EXTRA * clamp01((z - HELO_LEJOS.Z0) / (SPAWN_Z - HELO_LEJOS.Z0));

const clamp01 = v => Math.max(0, Math.min(1, v));

/** Zoom extra por cercania. Es SOLO visual: la colision y la punteria siguen usando el mundo
 *  (o.x/o.y/o.z), asi que agrandar o achicar el dibujo no cambia la dificultad real. */
function approachZoom(z) {
  const c = clamp01((APPROACH_FAR - z) / (APPROACH_FAR - APPROACH_NEAR));
  return APPROACH_MIN + (APPROACH_MAX - APPROACH_MIN) * c * c;
}

// FOGONAZO al recibir un impacto que NO mata. Sin esto, subirle la vida a los enemigos los vuelve
// esponjas: tiras, pegas y no pasa nada visible. Se resuelve con la marca de tiempo que deja la
// colision (o.hitT) contra el reloj del run — no necesita reloj ni decaimiento propio.
function hitFlash(sx, sy, k, o, w, h) {
  if (!o.hitT || run.t - o.hitT > 0.09) return;
  ctx.globalAlpha = 0.5;
  px(sx - w / 2 * k, sy - h / 2 * k, w * k, h * k, P.ink);
  ctx.globalAlpha = 1;
}

/** ⚠ LOS DE LA LADERA LOS RECORTA EL CERRO (zigzag Z5). Los obstaculos se dibujan DESPUES de las
 *  paredes, o sea siempre encima, y mientras todos vivian adentro del carril eso no se notaba: no
 *  hay roca que los pueda tapar ahi. Un cañon parado ARRIBA del cerro rompe la suposicion —
 *  volando bajo, con una loma mas cerca adelante, se lo veia FLOTANDO sobre la montaña que
 *  deberia estarlo escondiendo.
 *
 *  SE RECORTA, NO SE DECIDE. El primer arreglo contestaba por si o por no: si la linea de vision
 *  al medio del objeto tocaba roca, no se dibujaba. Con eso, un cañon al que la loma le tiene que
 *  tapar SOLO LOS PIES se dibujaba entero y quedaba montado encima del terreno — que es el mismo
 *  error de antes, mas chico. Un obstaculo detras de un cerro casi nunca esta tapado del todo ni
 *  visible del todo: asoma. Asi que se le pone un techo al dibujo en el filo que le pasa por
 *  delante (`techoLadera`, que recorre la misma tira de columnas que pinta la ladera) y el sprite
 *  sale cortado exactamente ahi.
 *
 *  Ordenarlo de verdad —meter las laderas en la misma lista por z que los obstaculos— son 130
 *  columnas por cuadro; esto es un recorrido grueso por antiaereo de ladera, y ninguno para el
 *  resto del mundo. */
// ---------------- EL TENDIDO ELECTRICO (6/12): los postes de la hoja `postes` y sus cables ----------------
// Las anclas de la hoja (hojas.py `postes`): la punta, los dos aisladores de la cruceta, el neutro y el pie. La panza de
// cada cable en el medio del vano (unidades de mundo): con la de abajo el tendido ocupa la banda de hitbox.js POSTE.
const POSTE_PANZA = [1.0, 1.1, 1.1, 0.6];
const POSTE_TOPE = 10.3;                                    // la punta del aislador de arriba en el modelo (= o.h)
// los anclajes de respaldo, sin hoja: [dx, dy desde la punta] en unidades de mundo
const POSTE_RESPALDO = [[0, 0], [-0.3, -0.65], [0.3, -0.65], [-0.3, -2.05]];
/** QUE CABLES SE DIBUJAN: de lejos (k chico) los dos de la cruceta caen en el mismo pixel y se dibuja uno. */
const hilos = k => k < 4 ? [0, 1, 3] : [0, 1, 2, 3];
/** LA VARIANTE de un poste de luz: fila 0 madera, 1 hormigon (2: hormigon con transformador, lo decide el vano). */
function postePies(o) {
  const sem = Math.floor((o.ph || 0) * 1000);
  return { fila: hash2(sem, 31) < 0.5 ? 0 : 1, h2: hash2(sem, 77) };
}
/** La escala de la hoja para ese poste (se escala por ALTURA, como el depot) y el corrimiento que deja el PIE del poste
 *  (el ancla 4) justo en (sx, base.y): la caja de la hoja une las dos riendas, y el pie no siempre cae en su centro. */
function posteEncuadre(o, sx, base, fila, col) {
  const k2 = base.k * o.h / POSTE_TOPE, cuadro = fila * 2 + col;
  const pie = enemyArt.anclaje('postes', 4, 0, { bottomY: 0 }, k2, cuadro);
  return { k2, cuadro, cx: sx - pie.x, bottomY: base.y - pie.y };
}
function drawPoste(o, wx, base, fila, col) {
  const sx = proj(wx, o.gy || 0, o.z).x;
  if (enemyArt.ready('postes')) {
    const e = posteEncuadre(o, sx, base, fila, col);
    enemyArt.drawFrame(ctx, 'postes', col, fila, e.cx, { bottomY: e.bottomY }, e.k2, false, false);
    return;
  }
  // RESPALDO sin hoja: el poste plano de antes (hormigon claro con su lado en sombra y la cruceta)
  const k = base.k, th = o.h * k, pw = Math.max(1, 0.7 * k);
  px(sx - 0.35 * k, base.y - th, pw, th, fila === 0 ? '#9a7b58' : '#d6cfbd');
  if (pw >= 2) px(sx - 0.35 * k + pw / 2, base.y - th, pw / 2, th, fila === 0 ? '#5e4a35' : '#958d7c');
  px(sx - 1.1 * k, base.y - th + 0.65 * k, 2.2 * k, Math.max(1, 0.35 * k), '#ece6d6');
}
/** Las cuatro anclas de los cables en el MUNDO ({x, y, z}): la hoja las da en pantalla y se vuelven mundo con el k del
 *  poste, para que el tendido entre dos postes a distinta z (una linea de frente) se proyecte con la perspectiva real. */
function posteAnclas(o, wx, base, fila, col) {
  const gy = o.gy || 0, sx = proj(wx, gy, o.z).x, k = base.k;
  if (!enemyArt.ready('postes')) return POSTE_RESPALDO.map(([dx, dy]) => ({ x: wx + dx, y: gy + o.h + dy, z: o.z }));
  const e = posteEncuadre(o, sx, base, fila, col), out = [];
  for (let i = 0; i < 4; i++) {
    const a = enemyArt.anclaje('postes', i, e.cx, { bottomY: e.bottomY }, e.k2, e.cuadro);
    out.push({ x: wx + (a.x - sx) / k, y: gy + (base.y - a.y) / k, z: o.z });
  }
  return out;
}
// EL TELEFONO DEL CAMPO (6/12): la hoja `postes_tel` (modelos_tierra.poste_tel) — fila 0 madera, 1 caño galvanizado;
// columna 0 un poste, 1 el de la punta (`fin`, con la bajada a tierra y la rienda). Anclas: el aislador y el pie.
const TEL_TOPE = 6.35, TEL_PANZA = 0.7;
/** Toda la linea es de lo mismo (`lineaId`): madera o caño, mas o menos mitad y mitad. */
const telFila = o => (hash2(o.lineaId != null ? o.lineaId * 7919 : Math.floor((o.ph || 0) * 1000), 31) < 0.45 ? 0 : 1);
function telEncuadre(o, base, fila) {
  const k2 = base.k * o.h / TEL_TOPE, cuadro = fila * 2 + (o.fin ? 1 : 0);
  const pie = enemyArt.anclaje('postes_tel', 1, 0, { bottomY: 0 }, k2, cuadro);
  return { k2, cuadro, cx: base.x - pie.x, bottomY: base.y - pie.y };
}
function drawTel(o, base, fila) {
  if (enemyArt.ready('postes_tel')) {
    const e = telEncuadre(o, base, fila);
    enemyArt.drawFrame(ctx, 'postes_tel', o.fin ? 1 : 0, fila, e.cx, { bottomY: e.bottomY }, e.k2, false, false);
    return;
  }
  const k = base.k, th = o.h * k;                                // RESPALDO sin hoja: el palo y la mensulita
  px(base.x - 0.25 * k, base.y - th, Math.max(1, 0.5 * k), th, fila === 0 ? '#a8977d' : '#c3cacd');
  px(base.x, base.y - th + 0.3 * k, 0.35 * k, Math.max(1, 0.15 * k), '#eef3f5');
}
/** El aislador en el MUNDO ({x, y, z}), para colgar el hilo con la perspectiva real. */
function telAncla(o, base, fila) {
  const gy = o.gy || 0, k = base.k;
  if (!enemyArt.ready('postes_tel')) return { x: o.x + 0.32, y: gy + o.h, z: o.z };
  const e = telEncuadre(o, base, fila), a = enemyArt.anclaje('postes_tel', 0, e.cx, { bottomY: e.bottomY }, e.k2, e.cuadro);
  return { x: o.x + (a.x - base.x) / k, y: gy + (base.y - a.y) / k, z: o.z };
}
/** EL TRAMO de hilo de un poste de la linea hasta el anterior, en el mundo: {a, b, panza} o null (el primero de la linea).
 *  (6/12, el autor: "los cables de telefono aparecen y desaparecen desde todos lados") El anterior se borra al pasar la
 *  camara (z <= 2) y su z queda congelada: el hilo se cuelga de `o.z - o.dz`, que corre con la linea, y si esa punta ya
 *  quedo detras de la camara se corta el tramo en TEL_CERCA en vez de saltar a otro dibujo. */
// (6/12, el autor: "si voy rasante donde hay casas a veces aparecen cableados CRUZADOS en la pantalla"; medido: cortado a
// 1,2 m de la camara, el tramo que la pasa de costado se proyectaba hasta ~900 px, de un poste a una esquina de arriba — uno
// por linea, y con una linea de cada lado, cruzados): el hilo se corta a TEL_CERCA, y desde TEL_FUNDE se va desvaneciendo
// hacia esa punta (`hasta`), parejo, sin salto cuando el poste de atras pasa el corte
const TEL_CERCA = 9, TEL_FUNDE = 15;
function telTramo(o, A) {
  const q = o.prev;
  if (!q) return null;
  const qz = o.dz ? o.z - o.dz : q.z;
  if (!(o.z > TEL_CERCA + 0.05)) return { nada: true };
  const qv = { ...q, z: Math.max(qz, TEL_CERCA) };
  let B = telAncla(qv, proj(qv.x, qv.gy || 0, qv.z), telFila(qv)), panza = TEL_PANZA;
  if (qz < TEL_CERCA) {                              // la punta ya paso: el tramo se corta donde la camara lo deja
    const B0 = telAncla({ ...q, z: o.z - 1 }, proj(q.x, q.gy || 0, o.z - 1), telFila(q));   // (x, y del aislador)
    const t = (A.z - TEL_CERCA) / (A.z - qz);
    B = { x: A.x + (B0.x - A.x) * t, y: A.y + (B0.y - A.y) * t, z: TEL_CERCA };
    panza *= t;
  }
  return { a: A, b: B, panza, hasta: Math.max(0, Math.min(1, (qz - TEL_CERCA) / TEL_FUNDE)) };
}
/** Hasta donde llega, hacia la camara, el hilo que viene de atras del primer poste (y se desvanece: `hasta` 0). */
const telPunta = A => Math.max(TEL_CERCA, A.z - 40);
/** El hilo aparece de a poco a lo lejos (nace en SPAWN_Z: sin esto el tramo entero se prendia de golpe). */
const telAlfa = z => Math.max(0, Math.min(1, (SPAWN_Z - z) / 45));
/** Desde donde hasta donde llega en pantalla el tendido de un poste (para el recorte contra el terreno de adelante:
 *  con la caja del poste solo, el cable se cortaba en el borde de esa caja). */
function posteCaja(o) {
  const gy = o.gy || 0, base = proj(o.x, gy, o.z);
  const pts = [];
  if (o.linea) {
    const A = telAncla(o, base, telFila(o)), t = telTramo(o, A);
    pts.push(proj(A.x, A.y, A.z));
    if (t && !t.nada) pts.push(proj(t.b.x, t.b.y, t.b.z), proj((t.a.x + t.b.x) / 2, (t.a.y + t.b.y) / 2 - t.panza, (t.a.z + t.b.z) / 2));
    else if (!t) pts.push(proj(A.x, A.y, telPunta(A)));
    if (o.fin) pts.push(proj(A.x + (o.ladoCasa || 1) * 11, gy + 2.6, A.z + 5));
  } else {
    const sp = POSTE.SEP + 34;
    pts.push(proj(o.x - sp, gy + o.h, o.z + 14), proj(o.x + sp, gy + o.h, o.z + 14), proj(o.x - POSTE.SEP, gy + o.h, o.z), proj(o.x + POSTE.SEP, gy + o.h, o.z));
  }
  let x0 = base.x, x1 = base.x, y0 = base.y - o.h * base.k, y1 = base.y;
  for (const p of pts) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y - 2); y1 = Math.max(y1, p.y + 2); }
  return { x0: Math.max(-20, x0 - 4), x1: Math.min(W + 20, x1 + 4), y0, y1 };
}
/** UN CABLE de `a` a `b` (puntos de mundo) colgando `panza` en el medio: la curva pasa por el medio proyectado. Claro con
 *  el hilo oscuro debajo solo si `bajo` (el de mas abajo: un hilo oscuro por cable juntaba el tendido en una cinta).
 *  `hasta` (0..1): con valor, el cable se DESVANECE hacia `b` (la linea que se pierde a lo lejos). */
function cable(a, b, panza, hasta, bajo) {
  const p0 = proj(a.x, a.y, a.z), p2 = proj(b.x, b.y, b.z);
  const m = proj((a.x + b.x) / 2, (a.y + b.y) / 2 - panza, (a.z + b.z) / 2);
  const cx = 2 * m.x - (p0.x + p2.x) / 2, cy = 2 * m.y - (p0.y + p2.y) / 2;
  const lw = p0.k > 14 ? 2 : 1;                              // un pixel: el cable es fino (dos, recien encima)
  for (const [col, off, al] of bajo ? [['rgba(38,35,31,', 1, 0.6], ['rgba(222,216,202,', 0, 1]] : [['rgba(222,216,202,', 0, 1]]) {
    if (hasta != null) {
      const g = ctx.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
      g.addColorStop(0, col + al + ')'); g.addColorStop(0.55, col + al * (0.7 + 0.3 * hasta) + ')'); g.addColorStop(1, col + al * hasta + ')');
      ctx.strokeStyle = g;
    } else ctx.strokeStyle = col + al + ')';
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y + off);
    ctx.quadraticCurveTo(cx, cy + off, p2.x, p2.y + off);
    ctx.stroke();
  }
  ctx.lineWidth = 1;
}

/** LA LINEA DE FLOTACION (22/12): lo que apoya en el mar nuevo se corta en el agua que tiene ahi (menos 1,3 m: su dibujo
 *  apoya en y 0 y el mar en calma llega a 1,3; entero se comia medio casco de los pesqueros). Solo una ola que pasa lo tapa y lleva su espuma. La ola que
 *  le pasa por encima lo tapa como mucho hasta 0,4 de su alto: el choque sigue ahi y se tiene que ver. */
function sobreElAgua(o, dibujar) {
  const hw = anchoApoya(o), dv = run.dist + momentum.drift(), k = F / o.z, clima = climaDe(cfg), olas = juntarOlas(dv), N = 8, xs = [], ys = [];
  for (let i = 0; i <= N; i++) { const wx = o.x + (i / N * 2 - 1) * hw * 1.3, h = Math.max(0.12, Math.min(alturaMarNuevo(wx, dv + o.z, run.t, olas, dv, clima) - 1.3, (o.h || 4) * 0.4)), p = proj(wx, h, o.z); xs.push(p.x); ys.push(p.y); }
  ctx.save(); ctx.beginPath(); ctx.moveTo(xs[0] - 60, -400); ctx.lineTo(xs[0] - 60, ys[0]);
  for (let i = 0; i <= N; i++) ctx.lineTo(xs[i], ys[i]);
  ctx.lineTo(xs[N] + 60, ys[N]); ctx.lineTo(xs[N] + 60, -400); ctx.closePath(); ctx.clip(); ctx.beginPath();
  contraluz.px = Math.max(0.5, Math.min(1.5, 0.35 + 0.12 * k)); try { dibujar(); } finally { contraluz.px = 0; } ctx.restore();
  if (elementoNuevo('fragata')) return alPieDelCasco(ctx, u => { const q = (1.15 + u * 5.7), j = Math.min(N - 1, q | 0); return ys[j] + (ys[j + 1] - ys[j]) * (q - j); }, xs[0] + (xs[N] - xs[0]) * .144, xs[0] + (xs[N] - xs[0]) * .856, k, o);
  // la espuma: del ancho del casco, un pixel del mar de lejos, mas gruesa de cerca; late despacio
  const a0 = Math.min(1, (430 - o.z) / 80), g = Math.max(0.5, 0.22 * k), paso = Math.max(0.5, (xs[N - 1] - xs[1]) / 22);
  for (let x = xs[1], i = 0; x < xs[N - 1]; x += paso, i++) { const u = (x - xs[0]) / (xs[N] - xs[0]) * N, j = Math.min(N - 1, u | 0), y = ys[j] + (ys[j + 1] - ys[j]) * (u - j);
    const h = hash2(i, Math.floor(run.t * 3) + ((o.ph || 0) * 100 | 0)); ctx.globalAlpha = Math.max(0, a0) * (0.55 + 0.45 * h);
    pxFino(x, y - g * (0.4 + 0.5 * h), paso + 0.3, g, TONOS[h > 0.5 ? 0 : 1]); }
  ctx.globalAlpha = 1;
}
export function drawObstacle(o) {
  if (marNuevoVa && APOYA[o.type] && o.z > 4) return sobreElAgua(o, () => drawObstacle0(o));
  return drawObstacle0(o);
}
const FX_CAJA = { humo: 26, onda: 40, salpica: 26 };   // (m de medio ancho y de alto: ver drawObstacle0)
function drawObstacle0(o) {
  // (13/11: TODO obstaculo se recorta contra el terreno de adelante — laderas, islas, lomadas y olas —, no
  // solo el antiaereo de ladera; el filo es por columna, con la forma de la tierra: render/oclusion.js)
  if (o.type === 'ola' || !(o.z > 8)) return dibujarObstaculo(o);
  const kk = F / o.z, gy = o.gy || 0, y = o.y != null ? o.y : gy, h = o.h || 3;
  // (25/12, el autor: "la explosion quedo cortada de los costados, se nota que el espacio es rectangular"): los fuegos y el humo no traen su medida y se
  // recortaban con la caja minima, 13 m. Aca va lo que ocupa cada uno, con su resplandor (`ab`: lo que ademas baja de su centro)
  const fx = o.type === 'boom' ? boomArt.H_WORLD * 1.3 * (o.escala || 1) : o.type === 'airboom' ? blastArt.SIZE * 1.5 * (o.scale || 1) : o.type === 'chunk' ? 30 * (o.esc || 1) : FX_CAJA[o.type] || 0, ab = o.type === 'boom' ? 0 : fx * 0.7;
  const sx = proj(o.x, gy, o.z).x, med = Math.max(Math.max(o.w || 0, h, 5) * 1.3, fx) * kk + 4;
  let yBase = HOR + (cam.y - Math.min(gy, y - ab)) * kk, yTop = HOR + (cam.y - (Math.max(gy, y) + Math.max(h, fx) + 3)) * kk, x0 = sx - med, x1 = sx + med;
  if (o.type === 'poles') {   // (6/12) la caja abarca el tendido entero: con la del poste solo, el cable se cortaba en su borde
    const c = posteCaja(o);
    x0 = Math.min(x0, c.x0); x1 = Math.max(x1, c.x1); yTop = Math.min(yTop, c.y0); yBase = Math.max(yBase, c.y1);
  }
  const r = recorteDetras(x0, x1, yTop, yBase, o.z);
  if (r === 'oculto') return;
  dibujarObstaculo(o);
  if (r === 'clip') soltarRecorte();
}

/** EL SEA SLUG en picada (28/9): un misil GRANDE y claro — cuerpo largo blanco con la franja
 *  oscura, alas en cruz a media altura, aletas de cola — orientado segun hacia donde va, con el
 *  motor encendido atras y una estela larga de humo que cuenta de donde vino. La sombra en el suelo
 *  (donde va a pegar) crece a medida que baja: es el aviso. */
function drawSeaSlug(o, k) {
  const sh = proj(o.gx != null ? o.gx : o.x, 0, o.z);
  const cerca = Math.max(0, 1 - o.y / 70);
  ctx.globalAlpha = 0.18 + cerca * 0.35;
  px(sh.x - (1.8 + cerca * 2) * k, sh.y - 0.3 * k, (3.6 + cerca * 4) * k, Math.max(1, 0.6 * k), '#0d100a');
  ctx.globalAlpha = 1;
  // LA ESTELA: el camino recorrido, humo gris que se abre y se apaga hacia atras
  // (una LINEA continua hasta el misil y, encima, los copos que se van abriendo: de a puntos sueltos
  // se leia como una rafaga, no como el rastro de una sola cosa)
  // (19/10, el autor: "los misiles que caen del cielo deben tener estela mas marcada y fuego detras"): dos capas
  // —el humo ancho que se abre hacia atras y el alma clara pegada al misil— y copos mas grandes
  const tr = o.tr || [];
  if (tr.length) {
    const pts = tr.map(p => proj(p.x, p.y, o.z)).concat([proj(o.x, o.y, o.z)]);
    ctx.save(); ctx.lineCap = 'round';
    for (const [col, ancho, base, sube, desde] of [['#8f938e', 2.8, 0.2, 0.45, 0], ['#f4f2ea', 0.7, 0.08, 0.8, 0.45]]) {
      ctx.strokeStyle = col;
      for (let i = 1; i < pts.length; i++) {
        const u = i / pts.length;
        if (u < desde) continue;
        ctx.globalAlpha = base + u * sube; ctx.lineWidth = Math.max(1, k * (0.45 + (1 - u) * ancho));
        ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
      }
    }
    ctx.restore();
  }
  for (let i = 0; i < tr.length; i += 2) {
    const p = tr[i], u = i / Math.max(1, tr.length), q = proj(p.x, p.y, o.z);
    const r = Math.max(2, k * (0.9 + (1 - u) * 2.8));
    ctx.globalAlpha = 0.1 + u * 0.28;
    px(q.x - r / 2, q.y - r / 2, r, r, i % 4 ? '#9a9d97' : '#c4c2b9');
  }
  ctx.globalAlpha = 1;
  // EL CUERPO, orientado con su velocidad EN PANTALLA: de la cola (atras-arriba) a la nariz
  const n = proj(o.x, o.y, o.z), c = proj(o.x - (o.vx || 0) * 0.14, o.y + o.vy * 0.14, o.z);
  let dx = n.x - c.x, dy = n.y - c.y; const L0 = Math.hypot(dx, dy) || 1;
  const L = Math.max(4.5 * k, 6); dx = dx / L0 * L; dy = dy / L0 * L;
  const tx = n.x - dx, ty = n.y - dy, nx = -dy / L, ny = dx / L;      // cola y normal
  const grosor = Math.max(2, 0.75 * k);
  ctx.save(); ctx.lineCap = 'butt';
  const linea = (x0, y0, x1, y1, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  // EL MOTOR: una llama de verdad detras de la cola —tres conos anidados, rojo, naranja y el alma clara, que
  // tiemblan— y el resplandor que alumbra alrededor (de noche abre la oscuridad: render/brillo.js)
  const fl = 0.75 + Math.sin(run.t * 40 + o.ph) * 0.18 + Math.sin(run.t * 23 + o.ph * 2) * 0.12;
  const ux = -dx / L, uy = -dy / L;                                     // hacia atras
  // una GOTA, no una flecha: angosta en la tobera, se abre al cuarto del largo y se afina hasta la punta
  for (const [col, lg, an, al] of [['#c8361a', 1.15, 1.25, 0.7], ['#f28a24', 0.85, 0.9, 0.9], ['#ffe9a8', 0.45, 0.5, 1]]) {
    const ln = L * lg * fl, a = grosor * an;
    const bx = tx + ux * ln * 0.28, by = ty + uy * ln * 0.28;          // donde la llama es mas ancha
    ctx.globalAlpha = al; ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(tx + nx * a * 0.45, ty + ny * a * 0.45);
    ctx.quadraticCurveTo(bx + nx * a * 1.25, by + ny * a * 1.25, tx + ux * ln, ty + uy * ln);
    ctx.quadraticCurveTo(bx - nx * a * 1.25, by - ny * a * 1.25, tx - nx * a * 0.45, ty - ny * a * 0.45);
    ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1; px(tx - grosor * 0.5, ty - grosor * 0.5, grosor, grosor, '#fff6dc');
  luz(ctx, tx + ux * L * 0.3, ty + uy * L * 0.3, Math.max(8, k * 3.2), [255, 150, 60], 0.55);
  // las alas en cruz, a media altura, y las aletas de cola (se ven como dos rayas de canto)
  const ala = (f, a) => { const mx = tx + dx * f, my = ty + dy * f; linea(mx - nx * a, my - ny * a, mx + nx * a, my + ny * a, Math.max(1, 0.35 * k), '#9aa3a6'); };
  ala(0.5, grosor * 2.2); ala(0.08, grosor * 1.6);
  // el cuerpo: blanco, con una franja oscura y la nariz mas oscura
  linea(tx, ty, n.x, n.y, grosor, '#e6e8e4');
  linea(tx + dx * 0.3, ty + dy * 0.3, tx + dx * 0.38, ty + dy * 0.38, grosor, '#3b4146');
  linea(n.x - dx * 0.14, n.y - dy * 0.14, n.x, n.y, grosor * 0.8, '#5a6166');
  ctx.restore();
}

// LOS FIRULETES DEL VIENTO (28/11, el autor: "el efecto viento es horrible… hacer firuletes blancos cada tanto"):
// tres trazos blancos por globo que nacen del lado de donde sopla, corren de costado y rematan en un RULO, como el
// viento de historieta. Cada uno sale cada tanto (su propio ciclo, desfasado), se dibuja como una cola que avanza por
// la curva y se apaga; con la racha fuerte salen mas largos y mas opacos.
const FIR_N = 3, FIR_PER = 2.6, FIR_VIVE = 1.5, FIR_PASOS = 22;
function firPunto(p, dir, D, r) {
  // tramo recto ondulado (0..0.62) y despues un rulo de una vuelta que sube
  if (p < 0.62) { const q = p / 0.62; return [dir * q * D, 0.35 * Math.sin(q * Math.PI * 2)]; }
  const th = (p - 0.62) / 0.38 * Math.PI * 2;
  return [dir * (D + r * Math.sin(th)), r * (1 - Math.cos(th))];
}
/** EL GLOBO NUEVO: el cable sale de donde se juntan las amarras y cae con su panza hasta el ancla; claro del lado del cielo, oscuro del otro. */
function dibujaGlobo(o, hoja, s, base, k) {
  const sh = enemyArt.SHEETS.balloon, b = sh.box, e = sh.wu * k / (b.x1 - b.x0 + 1), g = giroDe(o).j - 2, nx = s.x + g * .18 * k, ny = s.y + NUDO_GLOBO * k, a = Math.max(.35, .075 * k);
  const mx = (nx + base.x) / 2 + (base.x - nx) * .16, my = (ny + base.y) / 2 + (base.y - ny) * .10;
  ctx.save(); ctx.lineCap = 'round'; for (const [c, w, d] of [['#23282b', a, 0], ['#8d8a7c', a * .42, -a * .22]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(nx + d, ny); ctx.quadraticCurveTo(mx + d, my, base.x + d, base.y); ctx.stroke(); } ctx.restore();
  dibujaEdificio(ctx, o, hoja, 0, sh, s.x, s.y + (b.y1 - b.y0 + 1) / 2 * e, k, k, !!(o.hitT && run.t - o.hitT < 0.09));
}
const NUDO_GLOBO = 2.45;   // m del centro del globo al nudo de las amarras
function firuletesViento(o, oy, k) {
  const racha = o.racha === undefined ? 0.5 : o.racha, dir = o.viento;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1, 0.22 * k);
  for (let i = 0; i < FIR_N; i++) {
    const c = (run.t + i * FIR_PER / FIR_N + o.ph * 0.7) / FIR_PER, u = (c % 1) * FIR_PER / FIR_VIVE;
    if (u >= 1) continue;
    const semilla = (Math.floor(c) * 7.31 + i * 3.17 + o.ph) % 1;
    const D = 6 + 4 * racha, r = 1.1 + 0.6 * semilla;
    const x0 = (o.xa !== undefined ? o.xa : o.x) - dir * (8 + 3 * semilla), y0 = oy - 2.5 + 4 * ((semilla * 1.7 + i * 0.33) % 1);
    const zw = o.z + (i - 1) * 3;
    const cabeza = Math.min(1, u * 1.35), cola = Math.max(0, cabeza - (0.38 + 0.25 * racha));
    const env = Math.sin(Math.PI * Math.min(1, u)) * (0.45 + 0.4 * racha);
    ctx.globalAlpha = env; ctx.beginPath();
    for (let j = 0; j <= FIR_PASOS; j++) {
      const p = cola + (cabeza - cola) * j / FIR_PASOS, [dx, dy] = firPunto(p, dir, D, r);
      const q = proj(x0 + dx, y0 + dy, zw);
      if (j) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** EL ARO de VIENTOS · DESTREZA (4/12, el autor: "verdes estilo radar con un velo dentro"; "solo un borde fino verde oscuro
 *  con un velo verde radar adentro"; y tras volarlo: "la profundidad no es clara, cuando esta cerca no se si estoy llegando
 *  sobre el o no. Parecen planos como papel").
 *  LO QUE LE DA CUERPO, sin dejar de ser sobrio:
 *    · el TUBO: un grosor en metros (que crece al acercarse), oscuro por fuera, con luz arriba y sombra abajo;
 *    · la PERSPECTIVA: visto de costado o desde arriba se achata en elipse, como un aro de verdad;
 *    · la SOMBRA en el agua o el suelo, y un hilo punteado hasta ella: se lee la altura y si vas alineado;
 *    · el AVISO: al acercarse, si venis adentro el borde se prende en verde claro.
 *  El que pasaste ESTALLA hacia la camara (se agranda y se va, con las chispas de systems/aros.js); el errado se apaga. */
// LOS AROS DE DESTREZA (systems/aros.js). TRES TIPOS (5/12, el autor: "el disparable que sea una mira, que tenga la forma de
// una mira ademas de color rojo; y los atravesables que sean amarillos y tengan el sol caracteristico argentino"; AMBOS,
// mitad y mitad):
//   PASA   amarillo, con el Sol de Mayo adentro
//   TIRO   rojo, con forma de MIRA: las cuatro marcas que cruzan el aro y el punto del medio
//   AMBOS  la mitad izquierda amarilla con medio sol y la derecha roja con media mira
// LOS MULTIPLICADORES (x6 en adelante): en el centro las Malvinas (del color del tipo) en vez del sol o del punto, y el "xN"
// abajo, adentro del aro (el autor: "el x5 va abajo de las malvinas dentro del aro"). La silueta es la del recuento
// (assets/ui/malvinas.webp), teñida una vez al cargar.
const MALV = { img: new Image(), pasa: null, tiro: null };
MALV.img.onload = () => {
  const tinta = col => {
    const c = document.createElement('canvas'); c.width = MALV.img.naturalWidth; c.height = MALV.img.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(MALV.img, 0, 0);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
    return c;
  };
  MALV.pasa = tinta(ARO_COL.pasa.tubo); MALV.tiro = tinta(ARO_COL.tiro.tubo);
};
MALV.img.src = '../assets/ui/malvinas.webp';

/** EL SOL DE MAYO (6/12, el autor: "toma usa este", con el sol de la bandera de referencia): oro plano con canto marron,
 *  16 rayos rectos en punta y 16 flamigeros ondulados de punta redonda, alternados (recto a las 3, a las 12...), y la cara
 *  de la bandera — cejas que bajan en la nariz, ojos con iris, fosas, labios, menton. `R` es el radio del disco; por
 *  tamaño en pantalla: chico (R < 2.5, icono del HUD) disco y rayos de linea; medio, rayos y ojos; grande (R >= 6), la cara. */
const SOL_ORO = ARO_COL.pasa.sol, SOL_CANTO = ARO_COL.pasa.solOsc;
const lienzo = () => ctx;
function solDeMayo(cx, cy, R, a, ctx = lienzo()) {   // (23/12: en cualquier lienzo — render/aro_pieza.js lo hornea)
  ctx.globalAlpha = a;
  if (R < 2.5) {
    ctx.strokeStyle = SOL_ORO; ctx.lineWidth = Math.max(0.8, R * 0.3);
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const t = i / 16 * Math.PI * 2, L = R * (i % 2 ? 2 : 2.4);
      ctx.moveTo(cx + Math.cos(t) * R, cy + Math.sin(t) * R); ctx.lineTo(cx + Math.cos(t) * L, cy + Math.sin(t) * L);
    }
    ctx.stroke();
    ctx.fillStyle = SOL_ORO; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const ow = Math.max(0.8, R * 0.035);   // el canto
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // LOS RAYOS RECTOS: una punta larga
  const rectos = new Path2D();
  for (let i = 0; i < 16; i++) {
    const t = i / 16 * Math.PI * 2, ux = Math.cos(t), uy = Math.sin(t), w = R * 0.1, r0 = R * 0.9, L = R * 2.5;
    rectos.moveTo(cx + ux * r0 - uy * w, cy + uy * r0 + ux * w);
    rectos.lineTo(cx + ux * L, cy + uy * L);
    rectos.lineTo(cx + ux * r0 + uy * w, cy + uy * r0 - ux * w);
    rectos.closePath();
  }
  // LOS FLAMIGEROS: una cinta que ondula (vuelta y cuarto) y termina redonda — se dibuja como trazo grueso
  const llamas = new Path2D();
  for (let i = 0; i < 16; i++) {
    const t = (i + 0.5) / 16 * Math.PI * 2, ux = Math.cos(t), uy = Math.sin(t), r0 = R * 0.9, L = R * 2.3, k = 14;
    for (let j = 0; j <= k; j++) {
      const f = j / k, d = r0 + (L - r0) * f;
      const ond = Math.sin(f * Math.PI * 2.5) * R * 0.1 * Math.min(1, f * 2.5);
      const x = cx + ux * d - uy * ond, y = cy + uy * d + ux * ond;
      if (j === 0) llamas.moveTo(x, y); else llamas.lineTo(x, y);
    }
  }
  const anchoL = R * 0.12;
  ctx.strokeStyle = SOL_CANTO;
  ctx.lineWidth = anchoL + ow * 2; ctx.stroke(llamas);
  ctx.lineWidth = ow * 2; ctx.stroke(rectos);
  ctx.strokeStyle = SOL_ORO; ctx.lineWidth = anchoL; ctx.stroke(llamas);
  ctx.fillStyle = SOL_ORO; ctx.fill(rectos);
  // EL DISCO con su canto
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = SOL_ORO; ctx.fill(); ctx.strokeStyle = SOL_CANTO; ctx.lineWidth = ow * 1.3; ctx.stroke();
  // LA CARA
  ctx.strokeStyle = SOL_CANTO; ctx.fillStyle = SOL_CANTO; ctx.lineWidth = Math.max(0.8, R * 0.04);
  if (R < 6) {
    const e = Math.max(1, R * 0.16);
    ctx.fillRect(cx - R * 0.36 - e / 2, cy - R * 0.17 - e / 2, e, e); ctx.fillRect(cx + R * 0.36 - e / 2, cy - R * 0.17 - e / 2, e, e);
    ctx.fillRect(cx - R * 0.2, cy + R * 0.44, R * 0.4, Math.max(1, R * 0.1));
  } else {
    const P = (x, y) => [cx + x * R, cy + y * R];
    const lin = pts => { ctx.beginPath(); ctx.moveTo(...P(pts[0], pts[1])); for (let q = 2; q < pts.length; q += 4) ctx.quadraticCurveTo(...P(pts[q], pts[q + 1]), ...P(pts[q + 2], pts[q + 3])); ctx.stroke(); };
    for (const sx of [-1, 1]) {
      // la ceja: arquea sobre el ojo y baja por el costado de la nariz
      lin([sx * 0.66, -0.26, sx * 0.4, -0.46, sx * 0.12, -0.34, sx * 0.07, -0.3, sx * 0.08, -0.12, sx * 0.09, 0.02, sx * 0.08, 0.1]);
      // el ojo: parpado de arriba, el de abajo y el iris
      const ex = sx * 0.36, ey = -0.17;
      ctx.beginPath(); ctx.moveTo(...P(ex - 0.24, ey + 0.02)); ctx.quadraticCurveTo(...P(ex, ey - 0.16), ...P(ex + 0.24, ey + 0.02));
      ctx.quadraticCurveTo(...P(ex, ey + 0.13), ...P(ex - 0.24, ey + 0.02)); ctx.stroke();
      lin([ex - 0.2, ey - 0.07, ex, ey - 0.2, ex + 0.2, ey - 0.07]);   // el pliegue del parpado
      ctx.beginPath(); ctx.arc(...P(ex, ey + 0.005), R * 0.075, 0, Math.PI * 2); ctx.fill();
      // la fosa: un rulo al costado de la punta
      ctx.beginPath(); ctx.arc(...P(sx * 0.17, 0.19), R * 0.07, 0, Math.PI * 2); ctx.stroke();
    }
    // la punta de la nariz
    lin([-0.11, 0.24, 0, 0.3, 0.11, 0.24]);
    // los labios: el de arriba con su arco, la linea de la boca y el de abajo
    lin([-0.25, 0.47, -0.12, 0.38, 0, 0.42, 0.12, 0.38, 0.25, 0.47]);
    lin([-0.25, 0.47, 0, 0.45, 0.25, 0.47]);
    lin([-0.2, 0.5, 0, 0.62, 0.2, 0.5]);
    // el menton
    lin([-0.13, 0.72, 0, 0.66, 0.13, 0.72]);
  }
  ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
  ctx.globalAlpha = a;
}
const AROS_DIB = { sol: solDeMayo, get pasa() { return MALV.pasa; }, get tiro() { return MALV.tiro; } };
/** EL ARO SOLO, sin velo ni dibujo: el que sigue de largo entero despues de que la lona estalla. */
function cantoAro(cx, cy, rx, ry, a, tipo, mult) { estampaAro(ctx, 'canto', tipo || 'pasa', !!mult, cx, cy, rx, ry, a, Math.abs(ctx.getTransform().a) || 1, AROS_DIB); }
/** EL CUERPO DEL ARO en pantalla (sin la sombra ni el xN). Lo usan el aro del mundo y el icono del HUD (`aroIcono`).
 *  (23/12, el autor: "mejora visualmente los aros, tanto de disparo como de atravezar y combinado"): las piezas con volumen de render/aro_pieza.js.
 *  `atras` { x, y, k }: el mismo aro ESPESOR metros mas alla, para la cara de adentro. */
const ARO_ESPESOR = 1.3;
function pintarAro(cx, cy, rx, ry, tubo, a, tipo, prendido, mult, si, atras) {
  const t = tipo || 'pasa', e = Math.abs(ctx.getTransform().a) || 1;
  estampaAro(ctx, 'medio', t, mult, cx, cy, rx, ry, a * (si ? 1 : 0.95), e, AROS_DIB);
  if (atras && rx > 5) espesorAro(ctx, t, cx, cy, rx, ry, atras.x, atras.y, atras.k, tubo, a);
  if (prendido) haloAro(ctx, t, cx, cy, rx, ry, a * (0.75 + 0.25 * Math.sin(run.t * 9)));
  estampaAro(ctx, 'canto', t, mult, cx, cy, rx, ry, a, e, AROS_DIB);
}
/** EL ICONO DEL HUD (5/12, el autor: "el indicador de aros debe ser identico a los aros que se dibujan"): el mismo aro
 *  del mundo, de frente y a `r` de radio, del tipo que se esta jugando — con el grosor del tubo en la misma proporcion
 *  (AROS.R = 4.5 de radio por 0.42 de tubo). `r` en pixeles del lienzo: el HUD lo llama sin su escala. */
export function aroIcono(cx, cy, r, tipo) {
  ctx.save();
  pintarAro(cx, cy, r, r, Math.max(1, r * 0.42 / 4.5), 1, tipo, false, false, false);
  ctx.restore();
}

/** LA LONA QUE ESTALLO (6/12, PRUEBA — data/vientos.js ARO_TELA, systems/aros.js `desgarrar`): los recortes (con su giro
 *  y su flameo: de canto se afinan y se oscurecen, de frente brillan), las hilachas y los arcos del aro con su canto. */
const rgbHex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const TELA_RGB = {}, TELA_PTS = [];
/** El doble del area con signo (pantalla): de que lado gira el poligono, para saber cual es el afuera de cada lado. */
const area2 = P => { let s = 0; for (let i = 0, n = P.length / 2; i < n; i++) { const j = (i + 1) % n; s += P[i * 2] * P[j * 2 + 1] - P[j * 2] * P[i * 2 + 1]; } return s; };
function dibujarJiron(j) {
  const T = ARO_TELA;
  const al = Math.max(0, Math.min(1, (T.VIDA - j.t) / (T.VIDA * 0.25))) * (j.vela ?? 1);
  if (al <= 0) return;
  const col = t => (j.dorado ? ARO_DORADO : ARO_COL[t] || ARO_COL.pasa);
  ctx.save();
  // EL BRILLO DEL SOL (6/12, el autor: "agregarle brillo a las particulas si hay sol igual que como funciona con el avion" /
  // "prioriza rendimiento"): la misma luz que el filo de los aviones (render/borde.js `luzDelCielo`: cuanto y de que color
  // segun el cielo, la niebla y la noche) — el canto de ARRIBA de cada recorte se prende, y el que al flamear queda de
  // frente DESTELLA. Sin lienzos ni lecturas: todo va a dos caminos que se pintan una vez por aro, en 'lighter'.
  const A = cfg.borde === 'off' ? null : luzDelCielo(), brilla = !!(A && A.filo && A.fuerza > 0.02);
  const filoP = brilla ? new Path2D() : null, chispaP = brilla ? new Path2D() : null;
  // LOS RECORTES: un poligono chico que gira en su plano y flamea (el coseno lo afina de canto)
  for (const p of j.recortes) {
    if (p.z < 1) continue;
    const c = proj(p.x, p.y, p.z), k = c.k;
    if (c.x < -40 || c.x > W + 40 || c.y < -40 || c.y > H + 40) continue;
    const fl = Math.cos(j.t * p.frec + p.flap), cg = Math.cos(p.giro), sg = Math.sin(p.giro);
    const C = col(p.tipo), key = C.velo, rgb = TELA_RGB[key] || (TELA_RGB[key] = rgbHex(C.velo));
    const luz = p.luz * (0.45 + 0.55 * Math.abs(fl)) * (fl < 0 ? 0.8 : 1);   // de espaldas, un poco mas oscura
    ctx.globalAlpha = al * T.ALFA;
    ctx.fillStyle = `rgb(${Math.min(255, rgb[0] * luz) | 0},${Math.min(255, rgb[1] * luz) | 0},${Math.min(255, rgb[2] * luz) | 0})`;
    ctx.beginPath();
    const P = TELA_PTS; P.length = 0;
    for (let i = 0; i < p.f.length; i++) {
      const fx = p.f[i][0], fy = p.f[i][1] * fl;
      const sx = c.x + (fx * cg - fy * sg) * k, sy = c.y - (fx * sg + fy * cg) * k;
      P.push(sx, sy);
      if (i) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy);
    }
    ctx.closePath(); ctx.fill();
    if (brilla) {
      // el canto de arriba: los lados cuya normal (hacia afuera del recorte) mira para arriba en pantalla
      const n = P.length / 2, ccw = area2(P) > 0 ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const x0 = P[i * 2], y0 = P[i * 2 + 1], x1 = P[((i + 1) % n) * 2], y1 = P[((i + 1) % n) * 2 + 1];
        if ((x1 - x0) * ccw > 0.3) { filoP.moveTo(x0, y0); filoP.lineTo(x1, y1); }
      }
      // de frente al flamear: el destello (el recorte entero, un instante)
      if (fl > 0.9) { chispaP.moveTo(P[0], P[1]); for (let i = 1; i < n; i++) chispaP.lineTo(P[i * 2], P[i * 2 + 1]); chispaP.closePath(); }
    }
  }
  if (brilla) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = al * Math.min(1, A.fuerza); ctx.strokeStyle = A.filo; ctx.lineWidth = 1; ctx.stroke(filoP);
    ctx.globalAlpha = al * Math.min(1, A.fuerza) * 0.7; ctx.fillStyle = A.filo; ctx.fill(chispaP);
    ctx.globalCompositeOperation = 'source-over';
  }
  // LAS HILACHAS: un hilo fino, claro
  ctx.lineWidth = 1;
  for (const p of j.hilos) {
    if (p.z < 1) continue;
    const c = proj(p.x, p.y, p.z), L = p.largo * c.k * 0.5, dx = Math.cos(p.ang) * L, dy = Math.sin(p.ang) * L;
    ctx.globalAlpha = al * 0.7; ctx.strokeStyle = col(p.tipo).luz || '#fff';
    ctx.beginPath(); ctx.moveTo(c.x - dx, c.y - dy); ctx.quadraticCurveTo(c.x + dy * 0.4, c.y - dx * 0.4, c.x + dx, c.y + dy); ctx.stroke();
  }
  // LOS ARCOS DEL ARO: su pedazo de circunferencia (alrededor de su medio), girando, con el canto oscuro
  ctx.lineCap = 'round';
  for (const p of j.arcos) {
    if (p.z < 1) continue;
    const C = col(p.tipo), pts = [];
    for (let i = 0; i <= 4; i++) {
      const a = p.am + p.giro + (i / 4 - 0.5) * p.largo;
      const lx = Math.cos(a) * p.R - Math.cos(p.am + p.giro) * p.R, ly = Math.sin(a) * p.R - Math.sin(p.am + p.giro) * p.R;
      pts.push(proj(p.x + lx, p.y + ly, p.z));
    }
    const tubo = Math.max(1, 0.42 * pts[2].k);
    for (const [w, s2] of [[tubo + 2, 'rgba(4,8,4,0.85)'], [tubo, C.tubo]]) {
      ctx.globalAlpha = al; ctx.strokeStyle = s2; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** EL BRILLO DEL SOL EN EL ARO (6/12, el autor: "la idea es que los aros brillen y si corresponde en las particulas tambien";
 *  "prioriza rendimiento"): el filo de los aviones (render/borde.js `luzDelCielo`, mismo color y fuerza segun el cielo) en
 *  el canto de ARRIBA del tubo, y un destello que corre despacio por ese canto. Dos trazos en 'lighter', sin lienzos. */
function brilloAro(o, cx, cy, rx, ry, tubo, a) {
  if (cfg.borde === 'off' || tubo < 1.5 || !(a > 0.05)) return;
  const A = luzDelCielo();
  if (!A.filo || A.fuerza < 0.02) return;
  const f = Math.min(1, A.fuerza) * a;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = A.filo; ctx.lineWidth = Math.max(1, tubo * 0.35); ctx.globalAlpha = f;
  ctx.beginPath(); ctx.ellipse(cx, cy - tubo * 0.3, rx, ry, 0, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  // el destello: un punto de luz que se pasea por el canto de arriba, con su cruz fina
  const an = Math.PI * 1.5 + Math.sin(run.t * 0.9 + (o.wz || 0) * 0.01) * 0.32;
  const gx = cx + Math.cos(an) * rx, gy = cy - tubo * 0.3 + Math.sin(an) * ry, r = Math.max(1.5, tubo * 1.4);
  ctx.fillStyle = A.filo; ctx.globalAlpha = f * 0.9;
  ctx.fillRect(gx - r, gy - 0.5, r * 2, 1); ctx.fillRect(gx - 0.5, gy - r * 0.7, 1, r * 1.4);
  ctx.globalAlpha = f * 0.6; ctx.fillRect(gx - 1, gy - 1, 2, 2);
  ctx.restore();
}

// el xN de los dorados: nitido de MULT_NITIDO m para aca, y del todo borroso MULT_BORROSO m mas lejos
const MULT_NITIDO = 50, MULT_BORROSO = 150;
function dibujarAro(o) {
  // (6/12, PRUEBA ARO_TELA: la lona ya son sus recortes — dibujarJiron; el aro queda ENTERO, sin velo, y sigue de largo)
  if (o.tela && !ARO_TELA.ARCOS[1]) {
    const c = proj(o.x, o.y, o.z), r = o.r * c.k;
    if (o.z < 1 || r < 0.6) return;
    const rx = r * Math.max(0.55, Math.cos(Math.atan((c.x - W / 2) / F))), ry = r * Math.max(0.55, Math.cos(Math.atan((c.y - HOR) / F)));
    const tubo = Math.max(1, 0.42 * c.k), ves = (o.vela ?? 1);
    ctx.save();
    const f = proj(o.x, o.y, o.z + ARO_ESPESOR); if (rx > 5) espesorAro(ctx, o.tipo || 'pasa', c.x, c.y, rx, ry, f.x, f.y, f.k / c.k, tubo, ves);
    cantoAro(c.x, c.y, rx, ry, ves, o.tipo, o.mult);
    ctx.restore();
    brilloAro(o, c.x, c.y, rx, ry, tubo, ves);
    return;
  }
  if (o.tela) return;
  const tipo = o.tipo || 'pasa', CP = ARO_COL.pasa, CT = ARO_COL.tiro;
  const C = tipo === 'tiro' ? CT : CP;
  const c = proj(o.x, o.y, o.z), k = c.k;
  const si = o.paso === 'si', no = o.paso === 'no';
  const a = (si ? Math.max(0, 1 - o.t * 3.2) : no ? Math.max(0, 0.5 - o.t) : 1) * (o.vela ?? 1);   // (6/12: `vela`, adentro de la nube — game.js)
  const r = o.r * k * (si ? 1 + o.t * 7 : 1);
  if (a <= 0 || r < 0.6) return;
  // perspectiva: el aro mira al pasillo; de costado (o desde arriba/abajo) se achata
  const rx = r * Math.max(0.55, Math.cos(Math.atan((c.x - W / 2) / F)));
  const ry = r * Math.max(0.55, Math.cos(Math.atan((c.y - HOR) / F)));
  const tubo = Math.max(1, 0.42 * k);
  ctx.save();
  // LA SOMBRA abajo (agua o suelo) y el hilo hasta ella
  // (6/12, el autor: "Ponele la linia desde el piso hacia el aro en todos los aros": el hilo va siempre; la sombra
  // sigue solo en el aro bajo — systems/aros.js `sombra`)
  if (!si && o.z > 4) {
    const g = o.g || 0, sc = proj(o.x, g, o.z);
    if (o.sombra !== false) {
      const d1 = proj(o.x, g, Math.max(1, o.z - o.r)), d2 = proj(o.x, g, o.z + o.r);
      const sry = Math.max(0.8, Math.abs(d1.y - d2.y) / 2);
      ctx.globalAlpha = a * 0.28; ctx.fillStyle = '#06140a';
      ctx.beginPath(); ctx.ellipse(sc.x, sc.y, rx, sry, 0, 0, Math.PI * 2); ctx.fill();
    }
    // (12/12, el autor: el hilo "se pierde en el terreno"): del color del aro — AMARILLO el que se atraviesa, ROJO el que
    // se rompe a tiros (el de los dos, amarillo: se puede atravesar) — y mas fuerte
    ctx.globalAlpha = a * 0.75; ctx.strokeStyle = tipo === 'tiro' ? CT.tubo : CP.velo; ctx.lineWidth = 1; ctx.setLineDash([2, 3]);
    ctx.beginPath(); ctx.moveTo(c.x, c.y + ry); ctx.lineTo(sc.x, sc.y); ctx.stroke(); ctx.setLineDash([]);
  }
  const prendido = si || (o.alin && o.z < 140);
  const mult = !!o.mult;
  const fondo = proj(o.x, o.y, o.z + ARO_ESPESOR);
  pintarAro(c.x, c.y, rx, ry, tubo, a, tipo, prendido, mult, si, si ? null : { x: fondo.x, y: fondo.y, k: fondo.k / k });
  brilloAro(o, c.x, c.y, rx, ry, tubo, a);
  // EL MULTIPLICADOR, abajo de las Malvinas y adentro del aro
  // (6/12, el autor: "el numero nomas no me gusta como se acerca"): el tamaño iba de a pixel entero y topeaba en 14 — crecia a
  // saltos y despues se quedaba chico adentro del aro que seguia creciendo. Ahora se dibuja a un tamaño fijo y se ESCALA con
  // el aro: crece parejo, siempre en la misma proporcion
  if (mult && !no) {
    const alto = Math.max(5, ry * 0.36), e = alto / 20;
    ctx.save();
    ctx.translate(c.x, c.y + ry * 0.3); ctx.scale(e, e);
    ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    // (…"deberia verse blureado y cerca con zoom que sea claro"): DESENFOQUE POR DISTANCIA — lejos borroso, y se aclara
    // hasta quedar nitido de MULT_NITIDO para aca. Sin ctx.filter (caro): copias corridas y tenues en ronda, que se juntan
    const txt = 'x' + o.mult, col = tipo === 'tiro' ? CT.luz : CP.tubo;
    const bl = Math.max(0, Math.min(1, (o.z - MULT_NITIDO) / MULT_BORROSO));
    if (bl > 0.03) {
      const rr2 = bl * 2.2 / e;   // hasta ~2 px de pantalla de corrimiento
      ctx.fillStyle = col; ctx.globalAlpha = a * 0.24;
      for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3; ctx.fillText(txt, Math.cos(an) * rr2, Math.sin(an) * rr2); }
    }
    ctx.globalAlpha = a * (1 - bl); ctx.fillStyle = '#140800'; ctx.fillText(txt, 1.4, 1.4);
    ctx.fillStyle = col; ctx.fillText(txt, 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

function dibujarObstaculo(o) {
  if (upgrade('explosiones') && !(o = vistoEnElCasco(o))) return;   // (23/12: lo que revienta en el buque, a la distancia a la que se dibuja el buque)
  if (o.type === 'fauna') return dibujarFauna(o);   // (4/12: la ballena y el delfin, render/fauna.js)
  if (o.type === 'aro') return dibujarAro(o);
  if (o.type === 'jiron') return dibujarJiron(o);   // (6/12, PRUEBA ARO_TELA)       // (4/12: los aros de VIENTOS · DESTREZA, systems/aros.js)
  const k = F / o.z;
  if (o.type === 'mast') {
    // SIN PALO. Durante mucho tiempo esto fue un mastil de 11 a 28 metros con su verga cruzada y
    // la luz en la punta, y el casco horneado dibujado al pie. El palo era el obstaculo real del
    // mar abierto — pero tambien era lo que hacia que las fragatas se leyeran como postes
    // clavados en el agua en vez de como buques. Ahora se dibuja el BUQUE, y lo unico que queda
    // de aquel palo es la luz roja de tope, arriba de la superestructura.
    const base = proj(o.x, o.gy || 0, o.z);
    // CIVILES CADA TANTO (el autor, 4/10: "podriamos poner barcos pesqueros o mas civiles"): tres de
    // cada diez son un pesquero o un costero de las islas. Mismo obstaculo, misma caja: cambia el barco.
    const sorteo = (o.ph * 7.13) % 1;
    const hoja = o.real ? 'fragata' : upg_('elementos') && elementoNuevo('pesquero') ? 'pesquero' : sorteo < 0.15 ? 'pesquero' : sorteo < 0.30 ? 'costero' : 'fragata';
    let topeY = base.y - SHIP_H * k;
    if (enemyArt.ready(hoja)) {
      enemyArt.drawFrame(ctx, hoja, 0, 0, base.x, { bottomY: base.y }, k, o.vx < 0);
      const sh = o.real ? { ...enemyArt.SHEETS.fragata, ...REAL.fragata } : enemyArt.SHEETS[hoja], b = sh.box;
      topeY = base.y - (b.y1 - b.y0 + 1) * sh.wu * k / (b.x1 - b.x0 + 1);     // la luz, en el tope del barco
      // ESTELA de proa: la fragata NAVEGA (cfg.enemyMove) — sin espuma parece fondeada
      if (o.vx && !elementoNuevo(hoja)) {
        ctx.globalAlpha = 0.45;
        px(base.x - 5.6 * k, base.y - 0.3 * k, 11.2 * k, Math.max(1, 0.4 * k), P.foam);
        ctx.globalAlpha = 1;
      }
    } else {
      // RESPALDO (hoja sin cargar / build web): silueta de fragata a mano. Llega justo a SHIP_H,
      // igual que la hoja horneada — el dibujo y la caja de colision no pueden discutir.
      px(base.x - 5.5 * k, base.y - 2.4 * k, 11 * k, 2.4 * k, P.bodyDark);                    // casco
      px(base.x - 5.5 * k, base.y - 2.4 * k, 11 * k, Math.max(1, 0.6 * k), '#5c6e73');        // cubierta
      px(base.x - 2 * k, base.y - SHIP_H * k, 4 * k, (SHIP_H - 2.4) * k, P.bodyDark);         // castillo
    }
    // LUZ ROJA DE TOPE, en el techo de la superestructura. Hereda el trabajo que hacia el palo:
    // a z=250 la fragata entra en pantalla como un puñado de pixeles, y este punto es lo que te
    // avisa que ahi adelante hay un barco. LATE, y cada una en su fase (o.ph), porque una luz fija
    // de 1 px se pierde contra el moteado del oleaje.
    const lit = 0.5 + 0.5 * Math.sin(run.t * 2.4 + o.ph);
    const ly = topeY;
    if (o.real) { banderaNaval(base.x - proa(o) * 6.5 * k, base.y - 9.6 * k, 1.5 * k, o.z, -proa(o), o.ph || 0); fogonazos(ctx, o, base.x, base.y, k); }
    if (elementoNuevo(hoja)) return luzDeTope(ctx, base.x + (o.real ? proa(o) * 5.3 * k : 0), ly, k, lit);
    ctx.globalAlpha = 0.3 * lit;
    px(base.x - 1.1 * k, ly - 1.1 * k, 2.2 * k, 2.2 * k, P.warn);                             // halo
    ctx.globalAlpha = 1;
    px(base.x - 0.35 * k, ly - 0.35 * k, Math.max(1, 0.7 * k), Math.max(1, 0.7 * k), lit > 0.7 ? '#ffd3c4' : P.warn);
  } else if (o.type === 'balloon') {
    const oy = globoY(o, run.t);   // (core/hitbox.js: la misma altura con la que se choca)
    // el cable queda ANCLADO en xa mientras el globo se pasea (cfg.enemyMove): el globo se
    // INCLINA sobre su cable — el paseo se lee como viento, no como un globo que flota suelto
    const s = proj(o.x, oy, o.z), base = proj(o.xa !== undefined ? o.xa : o.x, 0, o.z);
    sombraVolador(o.x, oy, o.z, { env: 2.6, fam: 'globo' });   // (11/12: render/sombras.js)
    // LA RAFAGA (26/11, el globo con `viento` del tutorial): rayitas blancas que cruzan de costado, a la altura del globo
    // y del avion, para el lado que sopla
    if (o.viento) firuletesViento(o, oy, k);
    // (23/12, el autor: "los globos de practica en el tutorial parecen un papel"): inflados, con sus costuras y sus amarras; el choque no cambia
    const nuevoG = o.practica ? 'globo_cara_' + (o.cara === undefined ? o.cara = caraGlobo++ % 4 : o.cara) : 'globo_liso';
    if (edificioNuevo(nuevoG, 0)) { dibujaGlobo(o, nuevoG, s, base, k); return; }
    ctx.strokeStyle = P.bodyDark; ctx.beginPath();
    ctx.moveTo(s.x, s.y + 1.6 * k); ctx.lineTo(base.x, base.y); ctx.stroke();
    // LOS GLOBOS DEL TUTORIAL llevan CARITAS de aerosol (18/11: "Vos les dibujaste las caritas"): una de las
    // cuatro filas de `balloon_cara`, repartidas en orden para que dos seguidos no repitan
    if (o.practica && o.cara === undefined) o.cara = caraGlobo++ % 4;
    const hojaG = o.practica && enemyArt.ready('balloon_cara') ? 'balloon_cara' : 'balloon';
    if (enemyArt.ready(hojaG)) {
      // TAMBALEO: 3 poses de rolido, cicladas despacio y desfasadas por globo (o.ph)
      const wob = Math.sin(run.t * 1.2 + o.ph * 3);
      if (marNuevoVa) contraluz.px = Math.max(0.5, Math.min(1.5, 0.35 + 0.12 * k));   // (22/12) el filo al sol, como lo que apoya en el agua
      enemyArt.drawFrame(ctx, hojaG, wob > 0.4 ? 2 : wob < -0.4 ? 0 : 1, hojaG === 'balloon' ? 0 : o.cara, s.x, { centerY: s.y }, k, false);
      contraluz.px = 0;
    } else {
      px(s.x - 2.6 * k, s.y - 1.6 * k, 5.2 * k, 3.2 * k, P.dim);
      px(s.x - 2.6 * k, s.y - 1.6 * k, 5.2 * k, Math.max(1, 1.1 * k), P.body);
      px(s.x + 1.8 * k, s.y - 0.4 * k, 1.8 * k, Math.max(1, 1.1 * k), P.bodyDark);
    }
  } else if (o.type === 'radiosonda') {
    // EL GLOBO METEOROLOGICO CON RADIOSONDA (14/12, data/tuning.js RADIOSONDA; core/hitbox.js radioPartes: lo mismo con lo que
    // se choca). Las hojas horneadas de VISUALES (render/enemies.js radiosonda*): la esfera con el paracaidas, la caja y los
    // jirones; la CUERDA va en codigo, del paracaidas a la caja. Sin las hojas, el dibujo provisorio de siempre
    const R = RADIOSONDA, q = radioPartes(o);
    const s = proj(o.x, q.cy, o.z), kk = s.k || k;
    if (!o.reventada) sombraVolador(o.x, q.cy, o.z, { env: 2, fam: 'globo' });
    const hojas = enemyArt.ready('radiosonda') && enemyArt.ready('radiosonda_caja');
    // reventado, los jirones quedan atados y caen con la caja: la cuerda cuelga de ellos
    const cuelga = o.reventada ? q.cajaY + R.CAJA.HH + R.CUERDA : q.cuerdaArriba - R.PARA;
    const cTop = proj(o.x, o.reventada ? cuelga : q.cuerdaArriba, o.z), cBot = proj(o.x, o.reventada ? q.cajaY + R.CAJA.HH : q.cuerdaAbajo, o.z);
    const caja = proj(o.x, q.cajaY, o.z);
    if (!o.cortada && q.cajaY > -1) {
      ctx.strokeStyle = '#d8d4c8'; ctx.lineWidth = Math.max(1, 0.08 * kk); ctx.beginPath();
      ctx.moveTo(cTop.x, cTop.y); ctx.lineTo(cBot.x, cBot.y); ctx.stroke(); ctx.lineWidth = 1;
    }
    if (o.reventada && q.cajaY > -1 && enemyArt.ready('radiosonda_jirones')) {
      if (o.jiron === undefined) o.jiron = (Math.random() * 4) | 0;
      enemyArt.drawFrame(ctx, 'radiosonda_jirones', o.jiron, 0, cTop.x, { bottomY: cTop.y }, kk, false);
    }
    if (q.cajaY > -1) {
      if (hojas) {
        // colgada gira despacio (0-3); suelta cae dando tumbos (4-11)
        const fr = o.cortada || o.reventada ? 4 + (((run.t * 14 + o.ph * 5) | 0) % 8) : ((run.t * 3 + o.ph * 4) | 0) % 4;
        enemyArt.drawFrame(ctx, 'radiosonda_caja', fr % 4, (fr / 4) | 0, caja.x, { centerY: caja.y }, kk, false);
      } else {
        const bw = R.CAJA.HW * 2 * kk, bh = R.CAJA.HH * 2 * kk;
        px(caja.x - bw / 2, caja.y - bh / 2, bw, bh, '#e9edf0');
        px(caja.x - bw / 2, caja.y + bh / 4, bw, Math.max(1, bh / 4), '#9aa3aa');
      }
    }
    if (!o.reventada) {
      if (hojas) {
        // TAMBALEO como el globo de siempre: 3 poses cicladas despacio; anclado por el pie del paracaidas
        const wob = Math.sin(run.t * 1.2 + o.ph * 3), pie = proj(o.x, q.cuerdaArriba - R.PARA, o.z);
        enemyArt.drawFrame(ctx, 'radiosonda', wob > 0.4 ? 2 : wob < -0.4 ? 0 : 1, 0, pie.x, { bottomY: pie.y }, kk, false);
      } else {
        const pw2 = 0.5 * kk, ph3 = R.PARA * kk;
        px(cTop.x - pw2 / 2, cTop.y - 0.1 * kk, pw2, ph3, '#e8542a');
        const wob = Math.sin(run.t * 1.2 + o.ph * 3) * 0.08;
        ctx.fillStyle = '#efe6cf'; ctx.beginPath();
        ctx.ellipse(s.x, s.y, R.ESFERA.A * kk, R.ESFERA.B * kk, wob, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (o.type === 'helo') {
    const oy = o.y + Math.sin(run.t * 2 + o.ph) * 0.8;
    const s = proj(o.x, oy, o.z);
    sombraVolador(o.x, oy, o.z, { env: 11, fam: 'heli', haciaCam: true });   // (11/12: su sombra, con el disco del rotor)
    // (27/11, feedback: "los helicopteros a veces spawnean de la nada, no se ven venir"): de frente y a 320 m el
    // helo era una astilla de 3×1 px —medido en Node: 8 px² a 150 m contra 137 a 60— y se lo veia recien al
    // virar, a ~100 m (1,3 s). De lejos se lo dibuja mas grande y se va al tamaño de verdad antes de HELO_LEJOS.Z0,
    // asi que donde se juega el choque no cambia nada (es solo dibujo, como approachZoom)
    const kk = k * approachZoom(o.z) * heloLejos(o.z);
    // VIRAJE: yaw 0 = viene de frente (cuerpo angosto, cola escondida detras) · yaw 1 = de costado
    // (cuerpo entero y cola extendida). No son dos dibujos: es UNO que se estira por escorzo.
    const yaw = clamp01((HELO_TURN_FAR - o.z) / (HELO_TURN_FAR - HELO_TURN_NEAR));
    const dir = o.ph > 3 ? 1 : -1;                     // hacia que lado se abre (fijo por bicho)
    const hoja = enemyArt.heloDe(o);   // cual de los cinco britanicos (render/enemies.js)
    if (enemyArt.ready(hoja)) {
      // HOJA HORNEADA: columna por yaw (0 = de frente → 7 = de perfil), fila por fase del rotor
      // (dos poses alternando = el rotor BATE). La hoja tiene la cola hacia la IZQUIERDA a yaw
      // pleno, asi que se espeja cuando este helo abre hacia la derecha.
      const col = Math.round(yaw * (enemyArt.SHEETS[hoja].cols - 1));
      const row = ((run.t * 16) | 0) % 2;
      const fl = !!(o.hitT && run.t - o.hitT < 0.09);   // impacto: el sprite entero destella
      // (25/11, "los helicopteros se ven duros"): SE INCLINA hacia donde patrulla — el disco del rotor empuja para ese lado.
      // La velocidad de costado sale de la misma oscilacion que lo mueve (x = xa + sin(t·mvW + ph)·mvA, collision.js)
      const vx = o.mvA ? Math.cos(run.t * o.mvW + o.ph) * o.mvA * o.mvW : 0;
      const incl = Math.max(-1, Math.min(1, vx / 5)) * HELO_INCLINA;
      if (incl) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(incl); ctx.translate(-s.x, -s.y); }
      enemyArt.drawFrame(ctx, hoja, col, row, s.x, { centerY: s.y }, kk, dir > 0, fl);
      if (incl) ctx.restore();
      drawHpBar(s.x, s.y - 3.8 * kk, kk, o);
      return;
    }
    const bodyW = (2.6 + 3.4 * yaw) * kk;              // 2.6 de frente → 6.0 de costado
    const bodyH = 2 * kk;
    // cabina/cuerpo
    px(s.x - bodyW / 2, s.y - bodyH * 0.45, bodyW, bodyH, P.bodyDark);
    px(s.x - bodyW / 2, s.y - bodyH * 0.45, bodyW, Math.max(1, 0.5 * kk), P.body);   // brillo superior
    // COLA: crece desde atras del cuerpo a medida que se pone de costado
    const tail = 3.2 * kk * yaw;
    if (tail > 0.6) {
      const tx0 = s.x + dir * bodyW / 2;
      px(Math.min(tx0, tx0 + dir * tail), s.y - 0.25 * kk, tail, Math.max(1, 0.7 * kk), P.bodyDark);
      if (yaw > 0.45) px(tx0 + dir * tail - (dir < 0 ? 0.9 * kk : 0), s.y - 1.4 * kk, Math.max(1, 0.9 * kk), 1.8 * kk, P.bodyDark);  // deriva de cola
    }
    // canopy: centrado de frente (mirandote) → corrido al morro cuando esta de costado
    const cw = (1.7 - 0.3 * yaw) * kk;
    px(s.x - dir * (bodyW * 0.5 - cw * 0.7) * yaw - cw / 2, s.y - bodyH * 0.35, cw, Math.max(1, 0.8 * kk), P.canopy);
    // patines
    px(s.x - bodyW * 0.42, s.y + bodyH * 0.6, bodyW * 0.84, Math.max(1, 0.35 * kk), '#2b3338');
    // rotor: disco visto de canto — barrido rapido, siempre ancho
    const r = Math.sin(run.t * 40) * 4;
    px(s.x - (4.6 + r * 0.2) * kk, s.y - 2.1 * kk, (9.2 + r * 0.4) * kk, Math.max(1, 0.4 * kk), P.body);
    px(s.x - 0.35 * kk, s.y - 2.3 * kk, Math.max(1, 0.7 * kk), 0.9 * kk, '#2b3338');   // mastil
    hitFlash(s.x, s.y - 0.4 * kk, kk, o, 8, 3.4);
    drawHpBar(s.x, s.y - 3.8 * kk, kk, o);      // sobre el rotor
  } else if (o.type === 'jet') {
    // avion enemigo de frente: alas anchas, fuselaje central, canopy, deriva y leve alabeo
    const oy = o.y + Math.sin(run.t * 1.6 + o.ph) * 0.5;
    const s = proj(o.x, oy, o.z);
    const kk = k * approachZoom(o.z);   // arranca chiquito en el horizonte y se agranda encima
    // (11/12) SU SOMBRA, viniendo de frente: la nariz hacia vos (render/sombras.js)
    sombraVolador(o.x, oy, o.z, { env: 7, fam: 'flecha', haciaCam: true, rot: Math.sin(run.t * 1.1 + o.ph) * 0.4 });
    if (enemyArt.ready('jet')) {
      // HOJA HORNEADA: 5 columnas de alabeo. Si el caza TEJE (cfg.enemyMove), el alabeo sale de
      // su velocidad lateral real — banquea hacia donde va, como un avion. Quieto, respira con
      // el seno de siempre.
      const roll = o.mvA ? Math.cos(run.t * o.mvW + o.ph) : Math.sin(run.t * 1.1 + o.ph);
      const fino = poseJet(roll);   // UPGRADE: de a 2,5 grados y echado hacia donde va (la hoja de siempre lo inclina al reves)
      const col = Math.round(((fino ? -roll : roll) * 0.5 + 0.5) * (enemyArt.SHEETS.jet.cols - 1));
      const fl = !!(o.hitT && run.t - o.hitT < 0.09);   // impacto: el sprite entero destella
      enemyArt.drawFrame(ctx, 'jet', col, 0, s.x, { centerY: s.y }, kk, false, fl); finHarrier();
      if (o.fireT && run.t - o.fireT < 0.1) {         // fogonazos en las raices del ala
        for (const sg of [-1, 1]) {
          px(s.x + sg * 1.9 * kk - 0.5 * kk, s.y - 0.2 * kk, kk, Math.max(1, 0.8 * kk), P.accent);
          px(s.x + sg * 1.9 * kk - 0.25 * kk, s.y - 0.05 * kk, Math.max(1, 0.5 * kk), Math.max(1, 0.4 * kk), '#fff2c8');
        }
      }
      drawHpBar(s.x, s.y - 4.4 * kk, kk, o);
      return;
    }
    const bank = Math.sin(run.t * 1.1 + o.ph) * 0.7;          // metros de alabeo en las puntas
    px(s.x - 5 * kk, s.y - bank * kk - 0.45 * kk, 5 * kk, 0.9 * kk, P.body);   // ala izquierda
    px(s.x, s.y + bank * kk - 0.45 * kk, 5 * kk, 0.9 * kk, P.body);   // ala derecha
    px(s.x - 5 * kk, s.y - bank * kk + 0.45 * kk, 5 * kk, 0.5 * kk, P.bodyDark);
    px(s.x, s.y + bank * kk + 0.45 * kk, 5 * kk, 0.5 * kk, P.bodyDark);
    px(s.x - 5 * kk, s.y - bank * kk - 0.45 * kk, 1 * kk, 0.9 * kk, P.dim);    // puntas de ala
    px(s.x + 4 * kk, s.y + bank * kk - 0.45 * kk, 1 * kk, 0.9 * kk, P.dim);
    px(s.x - 1.1 * kk, s.y - 1.5 * kk, 2.2 * kk, 3 * kk, P.bodyDark);          // fuselaje
    px(s.x - 0.9 * kk, s.y - 1.2 * kk, 1.8 * kk, 2.4 * kk, P.body);
    px(s.x - 0.7 * kk, s.y - 1.1 * kk, 1.4 * kk, 1 * kk, P.canopy);            // canopy
    px(s.x - 0.35 * kk, s.y - 3 * kk, 0.8 * kk, 1.6 * kk, P.bodyDark);         // deriva
    px(s.x - 0.4 * kk, s.y - 1.5 * kk, 0.8 * kk, 0.8 * kk, P.warn);            // nariz
    hitFlash(s.x, s.y - 0.6 * kk, kk, o, 10, 4.2);
    drawHpBar(s.x, s.y - 4.4 * kk, kk, o);                                     // sobre la deriva
  } else if (o.type === 'cliff') {
    // ACANTILADO: masa de roca que sale del terreno. NO se destruye (no lleva hp: las balas lo
    // ignoran) — es puro relieve para esquivar. La silueta se arma con LAJAS de distinto alto
    // sorteadas del `seed` del objeto: la cresta queda quebrada y estable (no titila), y ningun
    // acantilado se parece al de al lado. En COSTA la roca es arenisca; en tierra, basalto.
    const arenisca = cfg.terrain === 'coast';
    const base = proj(o.x, o.gy || 0, o.z);
    const hw = Math.max(1.5, o.hw * k), th = Math.max(2, o.h * k);
    // EL CRESTON HORNEADO (pedido del autor 4/10: "las colinas chicas son horribles, parecen
    // edificios"): roca de las islas hecha en Blender. Se elige la FORMA por la proporcion del
    // obstaculo (loma larga, risco medio, risco alto) y se estira el contenido al rectangulo que se
    // esquiva — el dibujo ocupa exactamente lo que choca. Las lajas de abajo quedan de respaldo.
    //
    // ENCIMADOS UNO AL LADO DEL OTRO (el autor, 4/10): un obstaculo ANCHO no es un creston estirado
    // sino una CADENA de dos o tres, solapados, de alturas distintas — todos ADENTRO del rectangulo
    // que se esquiva (ninguna roca asoma donde no choca). Se pintan los bajos primero y el alto
    // adelante; cual va donde sale del `seed`, asi la cadena es estable y no se parece a la vecina.
    if (enemyArt.ready('roca_media')) {
      const asp = o.hw * 2 / o.h;
      const n = asp > 3.2 ? 3 : asp > 1.9 ? 2 : 1;
      const seed = o.seed | 0;
      const piezas = [];
      for (let i = 0; i < n; i++) {
        // ancho de cada uno (solapan ~25 %), y el alto: el mas alto en la posicion `cima`
        const cima = seed % n, w = n === 1 ? 1 : n === 2 ? 0.62 : 0.46;
        const x0 = n === 1 ? 0 : i * (1 - w) / (n - 1);
        const alto = i === cima ? 1 : 0.62 + 0.25 * hash2(seed, i * 13);
        piezas.push({ x0, w, alto, i });
      }
      piezas.sort((a, b) => a.alto - b.alto);
      for (const p of piezas) {
        const pw = hw * 2 * p.w, ph = th * p.alto;
        const a = pw / ph;
        const forma = a > 3 ? 'roca_baja' : a > 1.6 ? 'roca_media' : 'roca_alta';
        const sh = enemyArt.SHEETS[forma], b = sh.box;
        if (!enemyArt.ready(forma)) continue;
        const ex = pw / (b.x1 - b.x0 + 1), ey = ph / (b.y1 - b.y0 + 1);
        const col = (seed + p.i * 3) % sh.cols, fila = arenisca ? 1 : 0;
        if (elementoNuevo(forma)) { dibujaEstirado(ctx, forma, sh, col, fila, base.x - hw + p.x0 * hw * 2 - b.x0 * ex, base.y - (b.y1 + 1) * ey, sh.fw * ex, sh.fh * ey, k); continue; }
        ctx.drawImage(sh.img, col * sh.fw, fila * sh.fh, sh.fw, sh.fh,
          base.x - hw + p.x0 * hw * 2 - b.x0 * ex, base.y - (b.y1 + 1) * ey, sh.fw * ex, sh.fh * ey);
      }
      return;
    }
    // el sol pega desde la IZQUIERDA: la roca se apaga de laja en laja hacia la derecha (lerp,
    // no dos bloques planos — con el corte duro cada laja se leia como un edificio aparte)
    // roca CALIDA (piedra, no hormigon): con el gris azulado leia a edificio contra el pasto
    const LIT = arenisca ? [158, 138, 100] : [131, 118, 92];
    const SHD = arenisca ? [74, 62, 42] : [60, 54, 42];
    const DARK = arenisca ? '#3a3222' : '#312c22';   // vetas, grietas y pedregal
    const CAP = arenisca ? '#a08e69' : '#4d5c33';    // corona: arena seca / turba
    const rock = f => 'rgb(' + (LIT[0] + (SHD[0] - LIT[0]) * f | 0) + ',' + (LIT[1] + (SHD[1] - LIT[1]) * f | 0) + ',' + (LIT[2] + (SHD[2] - LIT[2]) * f | 0) + ')';
    ctx.globalAlpha = 0.3;                                                       // sombra al pie
    px(base.x - hw * 1.2, base.y - Math.max(1, 0.4 * k), hw * 2.4, Math.max(1, 0.9 * k), '#141a12');
    ctx.globalAlpha = 1;
    // PERFIL: la cresta llega a su punto alto en `peak` y cae hacia los costados — asimetrico, con
    // una cara mas escarpada que la otra. Sin esta envolvente las lajas quedaban todas de la misma
    // altura y el acantilado se leia como una fila de edificios.
    const N = 6, peak = 0.25 + hash2(o.seed, 5) * 0.5;
    const ws = [];
    let sum = 0;
    for (let i = 0; i < N; i++) { const w = 0.6 + hash2(o.seed, i * 53) * 0.8; ws.push(w); sum += w; }
    let sx = base.x - hw;
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N;
      const fall = u < peak ? peak + 0.2 : 1.2 - peak;           // ladera corta de un lado, larga del otro
      const env = Math.pow(Math.max(0.14, 1 - Math.abs(u - peak) / fall), 0.6);
      const hgt = Math.max(2, th * env * (0.8 + hash2(o.seed, i * 37) * 0.3));
      const w = (hw * 2) * ws[i] / sum;                          // lajas de ancho desparejo
      const top = base.y - hgt;
      px(sx, top, w + 1, hgt, rock(i / (N - 1)));                // +1: sin costuras entre lajas
      // VETAS a alturas DESPAREJAS y de largo parcial. Con bandas parejas de lado a lado el
      // acantilado se leia como las losas de un edificio.
      for (let b = 0; b < 2; b++) {
        const vy = top + hgt * (0.25 + hash2(o.seed, i * 37 + b * 11) * 0.6);
        const vx = sx + w * hash2(o.seed, i * 37 + b * 11 + 3) * 0.4;
        ctx.globalAlpha = 0.4;
        px(vx, vy, w * (0.45 + hash2(o.seed, i * 71 + b) * 0.55), Math.max(1, 0.4 * k), DARK);
        ctx.globalAlpha = 1;
      }
      px(sx, top, w + 1, Math.max(1, 0.6 * k), CAP);             // corona vegetal / arenosa
      ctx.globalAlpha = 0.25;                                    // filo iluminado bajo la corona
      px(sx, top + Math.max(1, 0.6 * k), w + 1, Math.max(1, 0.35 * k), '#e8e2cf');
      ctx.globalAlpha = 1;
      // GRIETA: no en el borde de la laja (ahi marcaba la grilla), corrida hacia adentro
      if (i > 0) {
        ctx.globalAlpha = 0.45;
        px(sx + w * hash2(o.seed, i * 97) * 0.35, top + hgt * 0.12, Math.max(1, 0.3 * k), hgt * 0.88, DARK);
        ctx.globalAlpha = 1;
      }
      sx += w;
    }
    // PEDREGAL: los bloques desprendidos se amontonan al pie y desbordan el ancho del farallon,
    // asi la roca se apoya en el terreno en vez de estar clavada como un cartel
    px(base.x - hw * 1.15, base.y - Math.max(1, 1.0 * k), hw * 2.3, Math.max(1, 1.0 * k), DARK);
    px(base.x - hw * 0.9, base.y - Math.max(1, 1.6 * k), hw * 0.55, Math.max(1, 0.6 * k), rock(0.15));
    px(base.x + hw * 0.45, base.y - Math.max(1, 1.4 * k), hw * 0.5, Math.max(1, 0.5 * k), rock(0.8));
  } else if (o.type === 'tree') {
    const base = proj(o.x, o.gy || 0, o.z);
    const th = o.h * k;                                     // altura total en pantalla
    const sway = Math.sin(run.t * 1.3 + o.ph) * 0.5 * k;    // la copa se mece con el viento
    // sombra proyectada en el piso (le da peso al árbol)
    ctx.globalAlpha = 0.28;
    px(base.x - Math.max(2, 2.2 * k), base.y - Math.max(1, 0.5 * k), Math.max(3, 4.4 * k), Math.max(1, 0.7 * k), '#161d10');
    ctx.globalAlpha = 1;
    // tronco (de la base hacia arriba, ~45% de la altura) con lado iluminado y lado en sombra
    const trunkH = th * 0.45, tw = Math.max(1, 0.8 * k);
    px(base.x - tw / 2, base.y - trunkH, tw, trunkH, '#3d2f1e');
    px(base.x - tw / 2, base.y - trunkH, Math.max(1, tw * 0.45), trunkH, '#5c4a30');  // luz del tronco (izq)
    // copa: bloques verdes superpuestos, irregular, con textura (gaps oscuros + brillos)
    const cx = base.x + sway, top = base.y - th, cw = Math.max(2, 3.6 * k);
    px(cx - cw * 0.5, base.y - th * 0.64, cw, th * 0.36, '#2c3a1a');                  // base de la copa (sombra)
    px(cx - cw * 0.52, base.y - th * 0.5, cw * 0.4, th * 0.24, '#33431f');            // bulto lateral izq
    px(cx + cw * 0.12, base.y - th * 0.55, cw * 0.4, th * 0.26, '#33431f');           // bulto lateral der
    px(cx - cw * 0.42, top + th * 0.1, cw * 0.84, th * 0.34, '#475a2a');              // cuerpo
    px(cx - cw * 0.28, top, cw * 0.56, th * 0.26, '#5c7536');                         // corona
    px(cx - cw * 0.18, top + th * 0.02, cw * 0.32, Math.max(1, th * 0.12), '#7a9648'); // brillo (sol)
    if (k > 2.5) {                                          // cerca: textura de follaje (motas)
      px(cx + cw * 0.08, top + th * 0.14, Math.max(1, cw * 0.14), Math.max(1, th * 0.08), '#2c3a1a'); // gap oscuro
      px(cx - cw * 0.34, top + th * 0.2, Math.max(1, cw * 0.12), Math.max(1, th * 0.07), '#6f8a44');  // mota clara
    }
  } else if (o.type === 'campo') {
    // EL CAMPO (6/12, systems/spawn.js `armarEstancia`): lo BAJO de la estancia — la turba, los corrales, el Land
    // Rover, el tractor. Decorado: nace `done` (no se choca, no se le tira, no puntua). `o.hoja` y `o.col` (columna +
    // fila) dicen que es; `o.esc` lo agranda o achica un poco; `o.flip` lo espeja. Sin la hoja no se dibuja nada,
    // como el resto: un rectangulo en el pasto no cuenta nada.
    if (!enemyArt.ready(o.hoja)) return;
    const base = proj(o.x, o.gy || 0, o.z), sh = enemyArt.SHEETS[o.hoja], c = o.col || 0;
    if (edificioNuevo(o.hoja, c)) { dibujaEdificio(ctx, o, o.hoja, c, sh, base.x, base.y, k * (o.esc || 1), k, false); return; }
    enemyArt.drawFrame(ctx, o.hoja, c % sh.cols, Math.min(sh.rows - 1, (c / sh.cols) | 0), base.x, { bottomY: base.y }, k * (o.esc || 1), o.flip);
  } else if (o.type === 'resto') {
    // EL RESTO (PLAN_HORNEADO B1): lo que quedo de algo que rompiste. No tiene estado, no colisiona
    // y no puntua — es memoria. La regla del pasillo dice que lo que queda atras tuyo es la historia
    // de tu corrida, y hasta B1 esa historia la contaba una columna de humo que duraba 6 segundos.
    //
    // NO HAY RESPALDO POR CODIGO, y es deliberado: sin la hoja no se dibuja NADA. Todo lo demas de
    // este archivo cae a rectangulos si el sprite no cargo, porque son cosas que el juego necesita
    // que veas —te matan, te bloquean, valen puntos—. Un resto no hace nada de eso. Un rectangulo
    // gris en el lugar de un naufragio no cuenta la historia: la ensucia.
    if (!enemyArt.ready(o.hoja)) return;
    const base = proj(o.x, o.gy || 0, o.z);
    const sh = enemyArt.SHEETS[o.hoja];
    const col = Math.min(sh.cols - 1, (o.pose * sh.cols) | 0);   // la pose, sorteada al morir
    // los que escalaban por altura en vida siguen escalando por la MISMA altura muertos: un
    // edificio grande deja un derrumbe grande
    const kk = (sh.href && o.h ? k * o.h / sh.href : k) * (o.esc || 1);
    ctx.globalAlpha = 0.3;
    px(base.x - sh.wu * 0.4 * k, base.y - 0.3 * k, sh.wu * 0.8 * k, Math.max(1, 0.5 * k), '#161d10');
    ctx.globalAlpha = 1;
    const rn = restoNuevo(o), se = rn && enemyArt.SHEETS[rn[2]];
    if (rn) dibujaEdificio(ctx, o, rn[0], rn[1], se, base.x, base.y, (se.href && o.h ? k * o.h / se.href : k) * (o.esc || 1), k, false);
    else enemyArt.drawFrame(ctx, o.hoja, col, 0, base.x, { bottomY: base.y }, kk, o.flip);
  } else if (o.type === 'tent') {
    // CARPA britanica: lona olivo a dos aguas, entrada oscura. Arrasable a ras (no mata).
    const base = proj(o.x, o.gy || 0, o.z);
    if (edificioNuevo('tent', 0)) { dibujaEdificio(ctx, o, 'tent', 0, enemyArt.SHEETS.tent, base.x, base.y, k, k, false); return; }
    ctx.globalAlpha = 0.25;
    px(base.x - 3 * k, base.y - 0.3 * k, 6 * k, Math.max(1, 0.5 * k), '#161d10');   // sombra
    ctx.globalAlpha = 1;
    if (enemyArt.ready('tent')) {
      enemyArt.drawFrame(ctx, 'tent', 0, 0, base.x, { bottomY: base.y }, k, false);
    } else {
      px(base.x - 2.5 * k, base.y - 1.7 * k, 5 * k, 1.7 * k, '#66684a');            // cuerpo de lona
      px(base.x - 1.7 * k, base.y - 2.6 * k, 3.4 * k, 1.0 * k, '#585a40');          // techo
      px(base.x - 1.0 * k, base.y - 3.1 * k, 2.0 * k, Math.max(1, 0.6 * k), '#74765a');  // cumbrera con luz
      px(base.x - 0.5 * k, base.y - 1.4 * k, 1.0 * k, 1.4 * k, '#20241c');          // entrada
      px(base.x - 2.5 * k, base.y - 0.4 * k, 5 * k, Math.max(1, 0.4 * k), '#4e5038'); // faldon sucio
    }
  } else if (o.type === 'aa') {
    // ANTIAEREO: nido de bolsas de arena + pedestal + caños gemelos apuntando alto. Dispara
    // misiles (o.fireT marca el fogonazo). Destruible — es el blanco prioritario del mapa.
    const base = proj(o.x, o.gy || 0, o.z);
    if (enemyArt.ready('aa')) {
      // 2 poses de apunte: los caños CORRIGEN cada tanto — la pieza esta servida, no abandonada
      const col = ((run.t * 0.7 + o.ph) | 0) % 2;
      const fl = !!(o.hitT && run.t - o.hitT < 0.09);
      enemyArt.drawFrame(ctx, 'aa', col, 0, base.x, { bottomY: base.y }, k, false, fl);
    } else {
      px(base.x - 2.4 * k, base.y - 0.9 * k, 4.8 * k, 0.9 * k, '#7c6f4f');          // bolsas de arena
      px(base.x - 2.4 * k, base.y - 0.9 * k, 4.8 * k, Math.max(1, 0.3 * k), '#948562');
      px(base.x - 0.5 * k, base.y - 2.0 * k, 1.0 * k, 1.2 * k, '#3d423b');          // pedestal
      for (let i = 0; i < 3; i++) {                                                 // caños gemelos (diagonal)
        px(base.x + (0.2 + i * 0.5) * k, base.y - (2.2 + i * 0.55) * k, Math.max(1, 0.7 * k), Math.max(1, 0.3 * k), '#2b3338');
        px(base.x + (0.2 + i * 0.5) * k, base.y - (1.85 + i * 0.55) * k, Math.max(1, 0.7 * k), Math.max(1, 0.3 * k), '#2b3338');
      }
    }
    if (o.fireT && run.t - o.fireT < 0.12) {                                        // fogonazo
      px(base.x + 1.8 * k, base.y - 4.1 * k, 1.4 * k, 1.2 * k, P.accent);
      px(base.x + 2.1 * k, base.y - 3.9 * k, 0.8 * k, 0.7 * k, '#fff2c8');
    }
    drawHpBar(base.x, base.y - 5.4 * k, k, o);
  } else if (o.type === 'manpad') {
    // EQUIPO DE MISIL AL HOMBRO: dos soldados en un pozo con red, el tubo apuntando alto. Siguen al
    // avion (2 poses). El fogonazo sale de la BOCA DE ATRAS del tubo: el contrafuego del lanzamiento.
    const base = proj(o.x, o.gy || 0, o.z);
    if (enemyArt.ready('manpad')) {
      const col = ((run.t * 0.9 + o.ph) | 0) % 2;
      const fl = !!(o.hitT && run.t - o.hitT < 0.09);
      enemyArt.drawFrame(ctx, 'manpad', col, 0, base.x, { bottomY: base.y }, k, false, fl);
    } else {
      px(base.x - 1.8 * k, base.y - 0.5 * k, 3.6 * k, 0.5 * k, '#4a4d33');           // la red
      px(base.x - 0.4 * k, base.y - 1.5 * k, 0.8 * k, 1.0 * k, '#6d6f48');           // el tirador
      px(base.x - 0.3 * k, base.y - 1.8 * k, 0.6 * k, 0.35 * k, '#7f8256');          // casco
      px(base.x - 0.9 * k, base.y - 1.7 * k, 1.8 * k, Math.max(1, 0.25 * k), '#23271c');  // el tubo
    }
    if (o.fireT && run.t - o.fireT < 0.15) {
      px(base.x + 0.6 * k, base.y - 1.9 * k, 1.2 * k, 0.9 * k, '#d8d2bd');           // el contrafuego
      px(base.x - 1.1 * k, base.y - 2.6 * k, 0.9 * k, 0.8 * k, P.accent);            // la salida del misil
    }
    drawHpBar(base.x, base.y - 3.2 * k, k, o);
  } else if (o.type === 'bldg') {
    // PUESTO britanico: paredes chapa, techo, puerta y ventanas. Los armados tienen un soldado
    // asomado que tira rafagas (fogonazo en la ventana con o.fireT).
    const base = proj(o.x, o.gy || 0, o.z), bh = o.h * k;
    // (6/12) `o.hoja`: lo de la ESTANCIA que se choca como casa — casa_campo, galpon_esquila, puesto_campo — con su
    // variante en `o.col` (columna + fila de la hoja). Sin hoja, la `bldg` de siempre.
    const hj = o.hoja && enemyArt.ready(o.hoja) ? o.hoja : 'bldg';
    if (enemyArt.ready(hj)) {
      // la hoja se escala por ALTURA (o.h varia 7.5-11.5 por spawn): k por el factor contra href
      const fl = !!(o.hitT && run.t - o.hitT < 0.09), sh = enemyArt.SHEETS[hj], c = hj === 'bldg' ? 0 : (o.col || 0);
      const kh = k * o.h / sh.href * (aEscala(o) ? aEscala(o).esc : 1);
      if (edificioNuevo(hj, o.col)) { if (hj === 'bldg') banderaDeTecho(base.x + (giroDe(o).flip ? -1 : 1) * 1.75 * kh, base.y - 4.7 * kh, k, o.ph || 0); dibujaEdificio(ctx, o, hj, o.col, sh, base.x, base.y, kh, k, fl); }
      else {
      if (hj === 'bldg' && elementoNuevo('bldg')) banderaDeTecho(base.x + 1.75 * kh, base.y - 4.7 * kh, k, o.ph || 0);   // (el puesto es de ellos; la casa de una estancia, no)
      enemyArt.drawFrame(ctx, hj, c % sh.cols, Math.min(sh.rows - 1, (c / sh.cols) | 0), base.x, { bottomY: base.y }, kh, false, fl); }
    } else {
      px(base.x - 3 * k, base.y - bh, 6 * k, bh, '#6e6656');                        // paredes
      px(base.x - 3 * k, base.y - bh, 6 * k, Math.max(1, 0.16 * bh), '#7d7563');    // luz superior
      px(base.x - 3.3 * k, base.y - bh - 0.6 * k, 6.6 * k, Math.max(1, 0.7 * k), '#463f31');   // techo
      ctx.globalAlpha = 0.25;                                                        // chapas
      for (let i = 1; i < 4; i++) px(base.x - 3 * k + i * 1.5 * k, base.y - bh, 1, bh, '#3a352a');
      ctx.globalAlpha = 1;
      px(base.x - 0.6 * k, base.y - 1.9 * k, 1.2 * k, 1.9 * k, '#2a2d24');          // puerta
      px(base.x - 2.2 * k, base.y - bh * 0.62, 1.2 * k, Math.max(1, 0.9 * k), '#23271f');   // ventanas
      px(base.x + 1.0 * k, base.y - bh * 0.62, 1.2 * k, Math.max(1, 0.9 * k), '#23271f');
    }
    const wy = base.y - bh * 0.62;
    if (o.armed) {                                                                  // soldado asomado
      px(base.x + 1.25 * k, wy + 0.15 * k, 0.7 * k, Math.max(1, 0.6 * k), '#8a7f5e');
      if (o.fireT && run.t - o.fireT < 0.12) px(base.x + 2.1 * k, wy + 0.1 * k, 1.1 * k, Math.max(1, 0.5 * k), P.accent);
    }
    drawHpBar(base.x, base.y - bh - 1.6 * k, k, o);
  } else if (o.type === 'lcu') {
    // BARCAZA DE DESEMBARCO: casco chato en el agua, rampa hacia la playa (izquierda), timonera
    // atras y cascos de soldados asomando. Entra por el lado del mar.
    const base = proj(o.x, o.gy || 0, o.z);
    if (!elementoNuevo('lcu')) { ctx.globalAlpha = 0.5;                                                           // estela
    px(base.x - 4.6 * k, base.y, 9.2 * k, Math.max(1, 0.4 * k), P.foam); }
    ctx.globalAlpha = 1;
    if (enemyArt.ready('lcu')) {
      // hoja en 3/4 con la rampa hacia la IZQUIERDA (la playa). La estela de arriba se queda.
      // TAMBALEO: 3 poses de rolido cicladas por un seno lento + bob vertical — la marejada la
      // hamaca aunque este quieta. Encallada (beached) el rolido para pero el bob sigue, apenas.
      const sw2 = Math.sin(run.t * (o.sailing ? 1.3 : 0.7) + o.ph * 2);
      const col = o.beached ? 1 : sw2 > 0.4 ? 2 : sw2 < -0.4 ? 0 : 1;
      const bob = Math.sin(run.t * 1.1 + o.ph) * (o.beached ? 0.12 : 0.3) * k;
      const fl = !!(o.hitT && run.t - o.hitT < 0.09);   // impacto: el sprite entero destella
      const la = o.lado || 1; enemyArt.drawFrame(ctx, 'lcu', col, 0, base.x, { bottomY: base.y + bob }, k, la < 0, fl);
      if (elementoNuevo('lcu')) { const y = base.y + bob - (2.1 - (1 - col) * .25) * k; pxFino(base.x + la * 3.8 * k, y - 1.9 * k, Math.max(.5, .07 * k), 1.9 * k, '#1c1e20'); banderaNaval(base.x + la * 3.85 * k, y - 1.85 * k, .72 * k, o.z, 1, o.ph || 0); }   // (a popa, en su asta)
      drawHpBar(base.x, base.y - 3.6 * k, k, o);
      return;
    }
    px(base.x - 3.8 * k, base.y - 1.6 * k, 7.6 * k, 1.6 * k, '#5b6558');            // casco
    px(base.x - 3.8 * k, base.y - 1.6 * k, 7.6 * k, Math.max(1, 0.3 * k), '#6d7767');
    px(base.x - 4.5 * k, base.y - 2.3 * k, Math.max(1, 0.8 * k), 2.3 * k, '#77816f');   // rampa (proa, hacia la playa)
    px(base.x + 2.6 * k, base.y - 2.5 * k, 1.1 * k, Math.max(1, 0.9 * k), '#4a5348');   // timonera
    for (let i = 0; i < 3; i++)                                                      // cascos asomando
      px(base.x + (-2.2 + i * 1.3) * k, base.y - 2.0 * k, Math.max(1, 0.7 * k), Math.max(1, 0.4 * k), '#7d7455');
    drawHpBar(base.x, base.y - 3.6 * k, k, o);
  } else if (o.type === 'tower') {
    // TORRE DE COMUNICACIONES: celosia que se angosta, travesaños en X, antenas y baliza roja.
    const base = proj(o.x, o.gy || 0, o.z), th = o.h * k;
    const wB = 1.7 * k, wT = 0.5 * k;
    for (let i = 0; i < 7; i++) {                                   // montantes (van cerrando)
      const t0 = i / 7, t1 = (i + 1) / 7;
      const w0 = wB + (wT - wB) * t0, w1 = wB + (wT - wB) * t1;
      const y0 = base.y - th * t0, y1 = base.y - th * t1;
      px(base.x - w0, y1, Math.max(1, 0.45 * k), y0 - y1, '#5e6660');
      px(base.x + w0 - 0.45 * k, y1, Math.max(1, 0.45 * k), y0 - y1, '#4a524d');
      px(base.x - w1, y1, w1 * 2, Math.max(1, 0.35 * k), '#535b56');  // travesaño
    }
    px(base.x - 1.6 * k, base.y - th - 0.4 * k, 3.2 * k, Math.max(1, 0.35 * k), '#6a726c');  // antena horizontal
    px(base.x - 0.2 * k, base.y - th - 2.2 * k, Math.max(1, 0.4 * k), 2.2 * k, '#6a726c');   // latiguillo
    if (Math.sin(run.t * 3 + o.ph) > 0)                             // baliza roja intermitente
      px(base.x - 0.45 * k, base.y - th - 2.9 * k, 0.9 * k, Math.max(1, 0.8 * k), '#e0483a');
    drawHpBar(base.x, base.y - th - 4 * k, k, o);
  } else if (o.type === 'poles') {
    // EL TENDIDO ELECTRICO (6/12, el autor: "los palos de luz se ven pero estan super horribles visualmente, modelalos en
    // Blender y que visualmente se vean mejor, y deberian tener cable a tierra o algo, deberian tener 'sentido', no
    // simplemente estar. Me parece bien que algunos sean de madera pero deben diferenciarse del fondo"). Los postes son la
    // hoja `postes` (tools/blender/modelos_tierra.py poste_luz): madera creosotada con cruceta clara, porcelana blanca y
    // herrajes galvanizados, u hormigon claro; con la RIENDA al muerto (protector amarillo) y la BAJADA A TIERRA de cobre.
    // Los cables cuelgan de los aisladores (las anclas de la hoja) y son claros con un hilo oscuro debajo: se leen sobre
    // el pasto y sobre el cielo. Dos formas:
    //   · el VANO que cruza el pasillo (sin `linea`): dos postes a ±POSTE.SEP con las riendas hacia afuera, el tendido
    //     cruzando con la bocha naranja de balizamiento, y la linea SIGUE hacia los costados, hacia el poste que no se ve
    //   · la LINEA que corre a lo largo del pasillo (`linea`): no es de luz, es el TELEFONO DEL CAMPO (abajo): un poste
    //     bajo unido al anterior (`prev`) por un solo hilo; el ultimo (`fin`) le lleva el hilo a la casa (`ladoCasa`)
    const gy = o.gy || 0, base = proj(o.x, gy, o.z);
    if (o.linea) {
      // EL TELEFONO DEL CAMPO (6/12, el autor aprobo — Archivo Nacional de Malvinas, Hansard 23/4/1982): afuera de Stanley
      // no habia red electrica, cada establecimiento tenia su generador. Lo que corre a lo largo del pasillo es la linea
      // del telefono: postes BAJOS (o.h 5,5-7) de madera o de caño galvanizado, UN hilo de cobre de poste a poste (el
      // retorno es por tierra: en la punta de la linea, la bajada a la jabalina) y en el ultimo el hilo hasta la casa
      const fila = telFila(o), A = telAncla(o, base, fila);
      drawTel(o, base, fila);
      const tr = telTramo(o, A), al0 = ctx.globalAlpha;
      ctx.globalAlpha = al0 * telAlfa(o.z);
      if (tr && !tr.nada) cable(tr.a, tr.b, tr.panza, tr.hasta < 1 ? tr.hasta : null, true);
      else if (!tr && A.z - telPunta(A) > 2) cable(A, { ...A, z: telPunta(A) }, TEL_PANZA, 0, true);   // el primero de la linea: viene de atras
      if (o.fin) cable(A, { x: A.x + (o.ladoCasa || 1) * 11, y: gy + 2.6, z: A.z + 5 }, 0.3, 0.35, true);   // a la casa
      ctx.globalAlpha = al0;
    } else {
      const P = postePies(o), sp = POSTE.SEP;
      const filaD = P.fila === 1 && P.h2 < 0.3 ? 2 : P.fila;   // a veces el de la derecha lleva el transformador
      drawPoste(o, o.x - sp, base, P.fila, 0);
      drawPoste(o, o.x + sp, base, filaD, 1);
      const L = posteAnclas(o, o.x - sp, base, P.fila, 0), R = posteAnclas(o, o.x + sp, base, filaD, 1);
      for (const i of hilos(base.k)) {
        cable(L[i], R[i], POSTE_PANZA[i], null, i === 3);
        // la linea SIGUE: hacia el poste siguiente, afuera del pasillo y un poco mas lejos, y se pierde
        cable(L[i], { x: L[i].x - 34, y: L[i].y, z: L[i].z + 14 }, POSTE_PANZA[i] * 1.6, 0, i === 3);
        cable(R[i], { x: R[i].x + 34, y: R[i].y, z: R[i].z + 14 }, POSTE_PANZA[i] * 1.6, 0, i === 3);
      }
      // la BOCHA naranja de balizamiento, en la panza del cable de arriba
      const m = proj((L[0].x + R[0].x) / 2, (L[0].y + R[0].y) / 2 - POSTE_PANZA[0], o.z), bo = Math.max(2, 0.9 * k);
      px(m.x - bo / 2, m.y - bo / 2, bo, bo, '#ff7a1a');
      px(m.x - bo / 2, m.y - bo / 2, bo, Math.max(1, bo * 0.3), '#ffb36b');
    }
  } else if (o.type === 'flag') {
    // MASTIL con bandera britanica FLAMEANDO: la Union Jack se dibuja por franjas onduladas.
    const base = proj(o.x, o.gy || 0, o.z), th = o.h * k;
    if (upg_('elementos')) { banderaDeCampo(o, base, k); drawHpBar(base.x, base.y - th - 2 * k, k, o); return; }   // (22/12: render/banderas.js)
    px(base.x - 0.3 * k, base.y - th, Math.max(1, 0.6 * k), th, '#9aa2a6');                  // mastil
    px(base.x - 0.5 * k, base.y - th - 0.5 * k, k, Math.max(1, 0.5 * k), '#c8ced1');         // perilla
    const fw = 5.5 * k, fh = 3.2 * k, fy = base.y - th + 0.4 * k;
    for (let i = 0; i < 7; i++) {                                   // franjas verticales onduladas
      const t0 = i / 7, xw = fw / 7;
      const wav = Math.sin(run.t * 4 + o.ph + t0 * 5) * 0.55 * k * t0;   // mas ondulacion en la punta
      const fx = base.x + 0.3 * k + t0 * fw;
      px(fx, fy + wav, xw + 1, fh, '#1e3a6e');                                        // azul
      px(fx, fy + wav + fh * 0.42, xw + 1, Math.max(1, fh * 0.16), '#e8ecef');        // banda blanca
      px(fx, fy + wav + fh * 0.46, xw + 1, Math.max(1, fh * 0.09), '#c8202e');        // cruz roja
    }
    const cx2 = base.x + 0.3 * k + fw * 0.42;                                          // cruz vertical
    px(cx2, fy + Math.sin(run.t * 4 + o.ph + 2.1) * 0.3 * k, Math.max(1, fw * 0.1), fh, '#e8ecef');
    px(cx2 + fw * 0.025, fy + Math.sin(run.t * 4 + o.ph + 2.1) * 0.3 * k, Math.max(1, fw * 0.05), fh, '#c8202e');
    drawHpBar(base.x, base.y - th - 2 * k, k, o);
  } else if (o.type === 'depot') {
    // DEPOSITO: galpon abovedado con tambores y cajones apilados al lado.
    const base = proj(o.x, o.gy || 0, o.z), dh = o.h * k;
    // (6/12) `o.hoja`: el TANQUE DE FUEL OIL de la costa (systems/spawn.js `armarCosta`) revienta como un deposito
    const hj = o.hoja && enemyArt.ready(o.hoja) ? o.hoja : 'depot';
    if (enemyArt.ready(hj)) {
      const fl = !!(o.hitT && run.t - o.hitT < 0.09);
      const kd = k * o.h / enemyArt.SHEETS[hj].href * (aEscala(o) ? aEscala(o).esc : 1);
      if (edificioNuevo(hj, 0)) dibujaEdificio(ctx, o, hj, 0, enemyArt.SHEETS[hj], base.x, base.y, kd, k, fl);
      else enemyArt.drawFrame(ctx, hj, 0, 0, base.x, { bottomY: base.y }, kd, false, fl);
      drawHpBar(base.x, base.y - dh - 1.8 * k, k, o);
      return;
    }
    px(base.x - 3.4 * k, base.y - dh, 6.8 * k, dh, '#6a6352');                        // galpon
    px(base.x - 3.4 * k, base.y - dh, 6.8 * k, Math.max(1, 0.2 * dh), '#7a7360');
    px(base.x - 3.7 * k, base.y - dh - 0.5 * k, 7.4 * k, Math.max(1, 0.6 * k), '#464033');  // techo
    ctx.globalAlpha = 0.22;                                                            // chapas
    for (let i = 1; i < 5; i++) px(base.x - 3.4 * k + i * 1.36 * k, base.y - dh, 1, dh, '#332e24');
    ctx.globalAlpha = 1;
    px(base.x - 0.9 * k, base.y - 1.8 * k, 1.8 * k, 1.8 * k, '#2a2d24');              // porton
    for (let i = 0; i < 3; i++) {                                                      // tambores
      px(base.x + (2.0 + i * 0.9) * k, base.y - 1.2 * k, 0.8 * k, 1.2 * k, '#6d7a4a');
      px(base.x + (2.0 + i * 0.9) * k, base.y - 0.8 * k, 0.8 * k, Math.max(1, 0.2 * k), '#8a9a5e');
    }
    px(base.x - 5.0 * k, base.y - 1.4 * k, 1.5 * k, 1.4 * k, '#7a6b4e');              // cajones
    px(base.x - 5.0 * k, base.y - 2.6 * k, 1.1 * k, 1.2 * k, '#8a7a5a');
    drawHpBar(base.x, base.y - dh - 1.8 * k, k, o);
  } else if (o.type === 'radar') {
    // RADAR MOVIL: camion con plato giratorio (reemplaza a los arboles en la costa)
    const base = proj(o.x, o.gy || 0, o.z);
    if (enemyArt.ready('radar')) {
      // 4 poses del plato: rota de a 45° a paso constante. Si el camion RUEDA (vx), se espeja
      // para mirar hacia donde va.
      const col = ((run.t * 3 + o.ph) | 0) % 4;
      const fl = !!(o.hitT && run.t - o.hitT < 0.09);   // impacto: el sprite entero destella
      if (edificioNuevo('radar', col)) dibujaEdificio(ctx, o, 'radar', col, enemyArt.SHEETS.radar, base.x, base.y, k, k, fl);
      else enemyArt.drawFrame(ctx, 'radar', col, 0, base.x, { bottomY: base.y }, k, o.vx < 0, fl);
      drawHpBar(base.x, base.y - 6.2 * k, k, o);
      return;
    }
    px(base.x - 2.4 * k, base.y - 1.5 * k, 4.8 * k, 1.5 * k, '#5d6152');            // caja del camion
    px(base.x - 2.4 * k, base.y - 1.5 * k, 4.8 * k, Math.max(1, 0.3 * k), '#6f7362');
    px(base.x - 2.4 * k, base.y - 0.4 * k, 1.2 * k, Math.max(1, 0.4 * k), '#20241c'); // ruedas
    px(base.x + 1.2 * k, base.y - 0.4 * k, 1.2 * k, Math.max(1, 0.4 * k), '#20241c');
    px(base.x + 1.6 * k, base.y - 2.3 * k, 1.2 * k, Math.max(1, 0.8 * k), '#4a4e42'); // cabina
    // plato: gira (el ancho oscila por el escorzo del giro)
    const spin = Math.abs(Math.sin(run.t * 1.6 + o.ph));
    px(base.x - 0.4 * k, base.y - 3.4 * k, Math.max(1, 0.8 * k), 1.9 * k, '#3a3e34');  // mastil
    px(base.x - (0.6 + spin * 1.6) * k, base.y - 4.6 * k, Math.max(2, (1.2 + spin * 3.2) * k), Math.max(1, 1.0 * k), '#8a9299');
    px(base.x - 0.3 * k, base.y - 4.9 * k, Math.max(1, 0.6 * k), Math.max(1, 0.5 * k), '#aab2b8');
    drawHpBar(base.x, base.y - 6.2 * k, k, o);
  } else if (o.type === 'aatruck') {
    // CAMION ANTIAEREO: vehiculo con los caños del AA montados atras — dispara como el nido
    const base = proj(o.x, o.gy || 0, o.z);
    if (enemyArt.ready('aatruck')) {
      // la torreta BARRE el cielo en ping-pong (0-1-2-1): busca al avion aunque no dispare
      const col = [0, 1, 2, 1][((run.t * 1.6 + o.ph) | 0) % 4];
      const fl = !!(o.hitT && run.t - o.hitT < 0.09);   // impacto: el sprite entero destella
      enemyArt.drawFrame(ctx, 'aatruck', col, 0, base.x, { bottomY: base.y }, k, o.vx < 0, fl);
      if (o.fireT && run.t - o.fireT < 0.12) {          // el fogonazo del disparo queda por codigo
        px(base.x + 0.6 * k, base.y - 4.6 * k, 1.3 * k, 1.1 * k, P.accent);
        px(base.x + 0.9 * k, base.y - 4.4 * k, 0.7 * k, 0.6 * k, '#fff2c8');
      }
      drawHpBar(base.x, base.y - 5.6 * k, k, o);
      return;
    }
    px(base.x - 2.6 * k, base.y - 1.4 * k, 5.2 * k, 1.4 * k, '#575b48');            // chasis
    px(base.x - 2.6 * k, base.y - 1.4 * k, 5.2 * k, Math.max(1, 0.3 * k), '#696d58');
    px(base.x - 2.5 * k, base.y - 0.4 * k, 1.1 * k, Math.max(1, 0.4 * k), '#20241c'); // ruedas
    px(base.x + 0.2 * k, base.y - 0.4 * k, 1.1 * k, Math.max(1, 0.4 * k), '#20241c');
    px(base.x - 2.6 * k, base.y - 2.2 * k, 1.3 * k, Math.max(1, 0.9 * k), '#43473a'); // cabina
    for (let i = 0; i < 3; i++) {                                                    // caños al cielo
      px(base.x + (0.1 + i * 0.45) * k, base.y - (2.4 + i * 0.5) * k, Math.max(1, 0.6 * k), Math.max(1, 0.3 * k), '#2b3338');
      px(base.x + (0.7 + i * 0.45) * k, base.y - (2.0 + i * 0.5) * k, Math.max(1, 0.6 * k), Math.max(1, 0.3 * k), '#2b3338');
    }
    if (o.fireT && run.t - o.fireT < 0.12) {
      px(base.x + 1.6 * k, base.y - 4.2 * k, 1.3 * k, 1.1 * k, P.accent);
      px(base.x + 1.9 * k, base.y - 4.0 * k, 0.7 * k, 0.6 * k, '#fff2c8');
    }
    drawHpBar(base.x, base.y - 5.6 * k, k, o);
  } else if (o.type === 'bomb' && o.slug) {
    if (!slugNuevo(o, k)) drawSeaSlug(o, k);
  } else if (o.type === 'bomb') {
    if (bombaDeArriba(o, k)) return;
    // BOMBA cayendo: sombra que crece en el suelo (aviso) + cuerpo con aletas oscilando
    const sh2 = proj(o.x, o.gy || 0, o.z);
    const closeness = Math.max(0, 1 - o.y / 70);
    ctx.globalAlpha = 0.15 + closeness * 0.3;
    px(sh2.x - (1.4 + closeness * 1.2) * k, sh2.y - 0.3 * k, (2.8 + closeness * 2.4) * k, Math.max(1, 0.5 * k), '#0d100a');
    ctx.globalAlpha = 1;
    const s = proj(o.x, o.y, o.z), sway = Math.sin(run.t * 6 + o.ph) * 0.25 * k;
    px(s.x - 0.5 * k + sway, s.y - 1.2 * k, k, 2.4 * k, '#3a4038');                 // cuerpo
    px(s.x - 0.5 * k + sway, s.y - 1.2 * k, k, Math.max(1, 0.5 * k), '#4c534a');    // lomo
    px(s.x - 0.9 * k + sway, s.y - 1.6 * k, 1.8 * k, Math.max(1, 0.5 * k), '#2b3028');  // aletas
    px(s.x - 0.25 * k + sway, s.y + 1.2 * k, Math.max(1, 0.5 * k), Math.max(1, 0.4 * k), '#565c50');  // ojiva abajo
  } else if (o.type === 'boom') {
    // HONGO de la explosion. Con la hoja de sprites (assets/world/explosions/bomb.png) sale el
    // ciclo entero — destello, columna, hongo naranja, enfriado a humo, disipacion. El dibujo a
    // mano de abajo queda como respaldo mientras la hoja no cargo o si falla.
    if (boomArt.isReady()) { boomArt.drawBoom(ctx, px, proj, o, k); }
    else {
      const base = proj(o.x, o.gy || 0, o.z);
      const ct = Math.min(1, o.boomT / 1.1);
      const fade = o.boomT > 4.5 ? Math.max(0, 1 - (o.boomT - 4.5) / 1.5) : 1;
      const hot = o.boomT < 0.6;
      ctx.globalAlpha = fade;
      const stemH = (7.5 + ct * 21) * k, stemW = (3.3 + ct * 2.1) * k;
      px(base.x - stemW / 2, base.y - stemH, stemW, stemH, hot ? '#b06a35' : '#7a756a');
      px(base.x - stemW * 0.9, base.y - stemH * 0.12, stemW * 1.8, stemH * 0.12, '#8a8578');
      const capW = (10.8 + ct * 10.2) * k, capH = (4.5 + ct * 3.3) * k, capY = base.y - stemH - capH * 0.5;
      px(base.x - capW / 2, capY, capW, capH, hot ? '#d98a4a' : '#8f8a7d');
      px(base.x - capW * 0.34, capY - capH * 0.4, capW * 0.68, capH * 0.55, hot ? '#e8b06a' : '#9c978a');
      ctx.globalAlpha = 1;
    }
  } else if (o.type === 'salpica') {
    if (aguaNueva() && !o.tierra) { penacho(proj(o.x, o.y, o.z), { t: o.boomT, vida: o.dur, x: o.x + o.sem }, o.alto, { ancho: o.ancho, subeT: o.subeT, caeT: o.caeT }); return; }
    // LA COLUMNA DE AGUA (o de tierra) de la bomba, el pique y la rompiente (28/11, render/columna.js)
    drawColumna(proj(o.x, o.y, o.z), { t: o.boomT, vida: o.dur, x: o.x + o.sem }, o.alto,
      { ancho: o.ancho, pal: o.tierra ? PAL_TIERRA : PAL_AGUA, gotasN: o.gotas, subeT: o.subeT, caeT: o.caeT, rocio: o.rocio });
  } else if (o.type === 'airboom') {
    // AIRBURST: la bomba reventada EN EL AIRE, y tambien el fogonazo de cada blanco que revienta.
    // Es la explosion DE FRENTE (hoja explosions_front.png); el hongo de perfil es otra cosa y
    // vive en render/boom.js. Debajo queda el dibujo a mano como respaldo si la hoja no cargo.
    //
    // `pix` (el DERRIBO del avion): version en PIXEL ART por codigo, mas chica y con HUECOS —
    // la hoja frontal a escala grande tapaba los pedazos del avion rompiendose, que es
    // exactamente lo que ese momento tiene que dejar ver.
    if (o.pix && explotaPix(o)) { /* (la nueva) */ }
    else if (o.pix) {
      const s = proj(o.x, o.y, o.z);
      const p = o.boomT / 1.25;
      if (p < 1) {
        const R = (1.5 + p * 7.5) * k * (o.scale || 1);
        // corona de BLOQUES sueltos: crecen, se enfrian (amarillo→naranja→marron) y se apagan.
        // Radios y angulos desparejos por bloque (determinados por o.ph): reventon, no anillo.
        for (let i = 0; i < 10; i++) {
          const a = i * 0.628 + o.ph + ((i * 7919) % 13) * 0.13;
          const rr = R * (0.5 + ((i * 37) % 7) / 7 * 0.5);
          const sz = Math.max(1, R * (0.36 - p * 0.22));
          ctx.globalAlpha = Math.max(0, 1 - p * 1.15);
          px(s.x + Math.cos(a) * rr - sz / 2, s.y + Math.sin(a) * rr * 0.8 - sz / 2, sz, sz,
            p < 0.3 ? '#ffd98a' : p < 0.6 ? '#f07c22' : '#8d5a3a');
        }
        if (p < 0.28) {                                   // nucleo blanco del primer instante
          ctx.globalAlpha = 1 - p / 0.28;
          const cz = Math.max(1, R * 0.55);
          px(s.x - cz / 2, s.y - cz / 2, cz, cz, '#fff6d8');
        }
        if (p > 0.35) {                                   // el humo que queda, subiendo
          ctx.globalAlpha = Math.max(0, 0.45 - (p - 0.35) * 0.7);
          for (let i = 0; i < 4; i++) {
            const sz = Math.max(1, R * 0.24);
            px(s.x + Math.cos(i * 1.7 + o.ph) * R * 0.45 - sz / 2,
              s.y - R * 0.25 - (p - 0.35) * 9 * k * (o.scale || 1) - i * sz * 0.4, sz, sz, '#55554d');
          }
        }
        ctx.globalAlpha = 1;
      }
    } else if (blastArt.isReady()) { blastArt.drawBlast(ctx, proj, o, k); }
    else {
      const s = proj(o.x, o.y, o.z);
      const gr = Math.min(1, o.boomT / 0.45);
      const fade = Math.max(0, 1 - o.boomT / 1.9);
      const R = (2 + gr * 9) * k * (o.scale || 1);
      ctx.globalAlpha = fade;
      ctx.beginPath(); ctx.arc(s.x, s.y, R, 0, 6.2832);
      ctx.fillStyle = o.boomT < 0.5 ? '#d98a4a' : '#8a8578'; ctx.fill();
      ctx.beginPath(); ctx.arc(s.x, s.y, R * 0.6, 0, 6.2832);
      ctx.fillStyle = o.boomT < 0.35 ? '#ffe6ac' : '#c07a42'; ctx.fill();
      ctx.globalAlpha = fade * 0.45;
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = Math.max(1, 0.6 * k);
      ctx.beginPath(); ctx.arc(s.x, s.y, R * (1 + gr * 0.8), 0, 6.2832); ctx.stroke();
      ctx.lineWidth = 1; ctx.globalAlpha = 1;
    }
  } else if (o.type === 'humo') {
    columnaHumo(o, o.humoT, o.humoMax);   // (con UPGRADE; sin el, la columna son particulas: core/fx.js)
  } else if (o.type === 'onda') {
    if (ondaNueva(o)) return;
    // LA ONDA EXPANSIVA (PLAN_DESTRUCCION D3): el anillo que se abre. Dos anillos, no uno:
    //   · el de AIRE, a la altura del reventón, que es el frente de presión;
    //   · el de SUELO, aplastado contra el piso — polvo en tierra, corona de espuma en el mar.
    // El de abajo es el que da la escala: sin él la explosión flota, con él está APOYADA en algo.
    const f = Math.min(1, o.ondaT / ONDA_T);
    const s = proj(o.x, o.y, o.z);
    const g = proj(o.x, o.gy || 0, o.z);
    const R = ONDA_R * f * s.k;
    const fade = (1 - f) * (1 - f);                 // se abre rápido y se apaga rápido
    ctx.save();
    ctx.globalAlpha = fade * 0.7;
    ctx.strokeStyle = '#ffe6ac';
    // el grosor se acota: cerca, el trazo escalado por perspectiva se volvia una burbuja de jabon
    ctx.lineWidth = Math.max(1, Math.min(5, (1 - f) * 2.5 * s.k));
    ctx.beginPath(); ctx.arc(s.x, s.y, R, 0, 6.2832); ctx.stroke();
    // el anillo de abajo: elipse chata (se ve en perspectiva) del color del suelo que pisa
    ctx.globalAlpha = fade * 0.55;
    ctx.strokeStyle = cfg.terrain === 'sea' ? P.foam : '#8a8272';
    ctx.lineWidth = Math.max(1, Math.min(6, (1 - f) * 3 * g.k));
    ctx.beginPath(); ctx.ellipse(g.x, g.y, R * 1.15, R * 0.3, 0, 0, 6.2832); ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1; ctx.lineWidth = 1;
  } else if (o.type === 'chunk' && o.liviano) {
    drawLiviano(o);     // el racimo, las esquirlas y la estela de humo del avion que revienta (13/12)
  } else if (o.type === 'chunk' && o.pieza3d) {
    drawPieza(o);
  } else if (o.type === 'chunk' && o.trozo) {
    drawTrozo(o);   // el ala o la cola que se le salio al que choco (23/12)
  } else if (o.type === 'chunk' && o.derribado) {
    drawDerribado(o);   // el avion propio que se pierde, entero hasta que revienta (16/10)
  } else if (o.type === 'chunk') {
    // PEDAZO DEL AVION derribado (ver die en game.js): fragmento que sigue de largo con la
    // inercia, girando. Un rect rotado con canto iluminado — a esta escala, el TUMBO (rotacion
    // continua) es lo que lo hace leer como escombro y no como particula.
    // Desde D0 (PLAN_DESTRUCCION) el pedazo TRAE SU COLOR: la receta de data/despiece.js dice de
    // qué está hecho cada cosa — chapa oxidada el depósito, lona la carpa, mampostería el edificio.
    // Los valores de antes quedan de respaldo para cualquier chunk que nazca sin receta.
    const s = proj(o.x, o.y, o.z);
    // TOPE DE TAMAÑO: un pedazo a cinco metros de la cámara se proyecta gigante y tapa la pantalla
    // entera por un cuadro. Pasa seguido — le volás por adentro al destrozo que acabás de hacer.
    // El recorte no miente sobre la distancia (sigue creciendo hasta acá): evita el manchón.
    const r = Math.min(26, Math.max(1.2, o.size * 2 * k));
    // SE DISUELVE, no desaparece: el último medio segundo se va en transparencia. Es lo que hace
    // que el cap global (los más viejos se van antes) no se lea como un parpadeo. Y lo MUY cercano
    // se desvanece también: te pasó por el ala, no es algo que estés mirando.
    const fade = Math.min(1, Math.max(0, ((o.vida || CHUNK_LIFE) - o.chunkT) / 0.5), Math.max(0, (o.z - 3) / 11));
    ctx.save();
    // (23/12, UPGRADE: el pedazo SALE del fogonazo; en el primer instante era un recorte oscuro sobre el fuego)
    const sale = o.parte && !o.asiento && explosionNueva() ? Math.min(1, Math.max(0, (o.chunkT - 0.05) / 0.12)) : 1;
    if (fade * sale < 1) ctx.globalAlpha = fade * sale;
    ctx.translate(s.x, s.y); ctx.rotate(o.spin);
    // LA PIEZA HORNEADA primero: si el pedazo tiene una y la hoja cargo, se dibuja el ala (o el
    // morro, o el tren) de verdad. Todo lo de abajo queda como respaldo — a esta resolucion un
    // rectangulo rotado nunca fue escombro de avion, era un cuadrado.
    if (o.parte && drawParte(ctx, o.parte, yawDe(o), r, colorDe(o))) {
      // dibujada
    } else if ((o.asientoSolo || o.paraca) && eyeccionNueva()) {
      // (23/12, UPGRADE) LA EYECCION NUEVA, en la pantalla y no en el pedazo: lleva su sombra y su reflejo (render/eyeccion_nueva.js)
      ctx.rotate(-o.spin); ctx.translate(-s.x, -s.y); if (o.paraca) dibujaEyectado(o); else dibujaAsiento(o);
    } else if (o.asientoSolo && enemyArt.ready('eyectado')) {
      // EL ASIENTO VACIO que se separo al abrirse la cupula (core/fx.js): fila 2 de la hoja, con
      // los tumbos por cuadro como el asiento con piloto — la rotacion la trae la hoja, no el ctx.
      ctx.rotate(-o.spin);
      const kk = Math.min(k, 80 / 5.8), col = Math.floor(o.spin / (Math.PI / 2)) % 4;
      const a = enemyArt.anclaje('eyectado', 0, 0, { centerY: 0 }, kk);
      enemyArt.drawFrame(ctx, 'eyectado', (col + 4) % 4, 2, a ? -a.x : 0, { centerY: a ? -a.y : 0 }, kk, false);
    } else if (o.paraca) {
      // EL PARACAIDAS (v2 §3): cupula, cuerdas y el asiento colgando. NO gira — el `spin` va en 0
      // a proposito. Lo que se lee es que algo baja DESPACIO mientras todo lo demas cae, y esa
      // lectura la da la cupula quieta; un paracaidas tumbando seria un pedazo mas de escombro.
      // LA EYECCION HORNEADA (29/9): dos actos anclados en el ARNES del piloto (el punto 0 de la
      // hoja), asi el cambio de uno a otro no salta. Primero el asiento dando tumbos —la silueta
      // que dice "se eyecto"— y a los EYEC_ASIENTO_T se abre la cupula, inflandose, y se hamaca.
      // Fila 0 el piloto argentino (el tuyo, `o.arg`), fila 1 el britanico. El tope de tamaño es
      // el mismo de la cupula dibujada (~40 px de radio): de cerca no tapa la pantalla.
      if (enemyArt.ready('eyectado')) {
        const kk = Math.min(k, 80 / 5.8), fila = o.arg ? 0 : 1;
        const t = o.chunkT || 0, ASI = EYEC_ASIENTO_T;
        let col, esc = kk;
        if (t < ASI) col = Math.floor(t * 14) % 4;                 // el asiento: un cuarto de vuelta por cuadro
        else {
          const sw = Math.sin(run.t * 1.6 + (o.ph || 0) + o.x);
          col = 4 + (sw > 0.45 ? 2 : sw < -0.45 ? 0 : 1);           // hamacandose
          esc = kk * (0.55 + 0.45 * Math.min(1, (t - ASI) / 0.35));  // se infla
          // (17/12, el autor via DEMO: "que se note un poco mas"): el TUYO se abre con un tiron — un rato mas grande y se acomoda
          if (o.arg && t - ASI < EYEC_SE_NOTE.TIRON) esc *= 1 + EYEC_SE_NOTE.TIRON_K * Math.sin(Math.PI * (t - ASI) / EYEC_SE_NOTE.TIRON);
        }
        if (o.arg) eyeccionSeNote(t, kk, o);
        const a = enemyArt.anclaje('eyectado', 0, 0, { centerY: 0 }, esc);
        enemyArt.drawFrame(ctx, 'eyectado', col, fila, a ? -a.x : 0, { centerY: a ? -a.y : 0 }, esc, false);
        ctx.restore(); ctx.globalAlpha = 1;
        return;
      }
      const R = Math.max(2, r * 1.5);
      ctx.beginPath();
      ctx.ellipse(0, -R * 0.45, R, R * 0.6, 0, Math.PI, 6.2832);
      ctx.fillStyle = o.c || '#d8d2c4'; ctx.fill();
      px(-Math.max(1, R * 0.05), -R * 0.45, Math.max(1, R * 0.1), R * 0.7, o.c2 || '#8f959b');
      px(-Math.max(1, R * 0.2), R * 0.22, Math.max(2, R * 0.4), Math.max(2, R * 0.34), o.c2 || '#8f959b');
    } else if (o.pieza) {
      // LA PIEZA RECONOCIBLE (D2): no es un fragmento mas, es LA parte — y por eso tiene silueta
      // propia. Es lo que hace que a 200 m se sepa que lo que cae era un helicoptero: no se lee el
      // escombro, se lee el rotor dando vueltas solo.
      if (o.pieza === 'rotor' || o.pieza === 'ala' || o.pieza === 'cable' || o.pieza === 'canon') {
        px(-r * 1.5, -Math.max(1, r * 0.12), r * 3, Math.max(1, r * 0.24), o.c || '#3a4038');   // barra larga
        px(-Math.max(1, r * 0.2), -Math.max(1, r * 0.2), Math.max(2, r * 0.4), Math.max(2, r * 0.4), o.c2 || '#5c6358');
      } else if (o.pieza === 'plato') {
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.1, r * 0.42, 0, 0, 6.2832);
        ctx.fillStyle = o.c || '#3a4038'; ctx.fill();
        px(-Math.max(1, r * 0.1), -r * 0.42, Math.max(1, r * 0.2), r * 0.84, o.c2 || '#5c6358');
      } else {
        px(-r * 0.7, -r * 0.55, r * 1.4, r * 1.1, o.c || '#3a4038');   // el bulto: tanque, cabina, rampa
        px(-r * 0.7, -r * 0.55, r * 1.4, Math.max(1, r * 0.2), o.c2 || '#5c6358');
      }
    } else if (!pedazoFino(r, o)) {
      px(-r / 2, -r / 4, r, r / 2, o.c || '#3a4038');                 // el fragmento
      px(-r / 2, -r / 4, r, Math.max(1, r * 0.16), o.c2 || '#5c6358'); // canto al sol
    }
    // RESCOLDO: parpadea al girar. Sobre una PIEZA horneada va mas chico y pegado al centro —
    // dimensionado para el rectangulo, en un ala de 40 px quedaba un cuadrado naranja del tamaño
    // de una ventanilla, y volvia a meter en escena justo la forma que estas piezas vinieron a
    // sacar. Es lo primero que se ve al mirar la captura de cerca.
    if (o.hot && Math.sin(o.spin * 3) > 0 && (o.parte || !explosionNueva())) {
      const b = o.parte ? Math.max(1, r * 0.1) : Math.max(1, r * 0.2);
      px(o.parte ? r * 0.06 : r * 0.2, -b / 2, b, b, '#e07030');
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    if (o.meteoro) drawFuegoMeteoro(o, r);   // el pedazo grande va ENCENDIDO (13/12)
  } else if (o.type === 'birds') {
    // BANDADA: aves aleteando (daña al atravesarla, no derriba). Silueta simple en "V".
    // DOS ESPECIES, sorteadas en el spawn (o.white): gaviotas BLANCAS con punta de ala oscura —
    // las del Atlantico Sur, que resaltan sobre el mar y la tierra — y aves NEGRAS, que resaltan
    // contra el cielo. Entre las dos la bandada se ve venir sobre cualquier fondo.
    //
    // ALETEO EN TRES POSES (arriba/planeo/abajo), no en dos: con dos posiciones el ala teletransporta
    // y parece un glitch; con la pose intermedia se lee la BATIDA. Cada ave lleva su fase y su
    // tamaño (las de atras mas chicas: profundidad dentro de la bandada), y un bob vertical lento
    // desfasado — una bandada respira, no vuela clavada en una grilla.
    const s = proj(o.x, o.y, o.z);
    if (vidaNueva()) { bandadaCerca(o, s, k); return; }          // (22/12, UPGRADE: aves de verdad, en fino — render/vida_nueva.js)
    const cuerpo = o.white ? '#eef2f0' : '#1e2422';
    const punta = o.white ? '#6d7b7d' : '#0d1110';
    const panza = o.white ? '#c9d4d2' : '#333b38';
    for (let i = 0; i < 6; i++) {
      const back = i > 2;                                       // fila de atras: mas lejos
      const sc = (back ? 0.72 : 1) * (0.85 + ((i * 37) % 5) * 0.06);
      // LA BANDADA BALEADA (systems/collision.js `disp`, 23/11): la que cae, cae dando vueltas; las otras salen cada una
      // para su lado, aleteando el doble
      const d = o.disp ? o.disp.aves[i] : null, e = o.disp ? run.t - o.disp.t0 : 0;
      const ox = d ? (d.muere ? d.dx * 1.5 * e : d.dx * 9 * e) : 0;
      const oy = d ? (d.muere ? 6 * e * e : -d.dy * 6 * e) : 0;
      const bx2 = s.x + (((i % 3) - 1) * 2.2 + (back ? 1.1 : 0) + ox) * k;
      const by2 = s.y + ((back ? 1.4 : 0) - (i % 3 === 1 ? 0.9 : 0) + Math.sin(run.t * 1.7 + i * 2.1) * 0.3 + oy) * k;
      const w = d && d.muere ? Math.sin(e * d.gira) : Math.sin(run.t * (d ? 22 : 11) + o.ph + i * 1.3);   // fase del aleteo de ESTA ave
      const pose = w > 0.4 ? 1 : w < -0.4 ? -1 : 0;             // 1 = alas arriba · 0 = planeo · -1 = abajo
      const wl = 0.75 * k * sc, hh2 = Math.max(1, 0.22 * k * sc);
      const lift = pose * 0.38 * k * sc;
      if (marNuevoVa && !o.white) {                             // negras contra el sol: el lomo y las alas encendidos por arriba
        const f = Math.max(0.5, Math.min(1.5, 0.3 + 0.1 * k));
        pxFino(bx2 - wl - 0.2 * k * sc, by2 - lift - hh2 / 2 - f, wl, f + 0.5, '#ffcf94'); pxFino(bx2 + 0.2 * k * sc, by2 - lift - hh2 / 2 - f, wl, f + 0.5, '#ffcf94');
        pxFino(bx2 - 0.28 * k * sc, by2 - 0.14 * k * sc - f, Math.max(1, 0.56 * k * sc), f + 0.5, '#ffe2b4');
      }
      // cuerpo: un punto con panza — el pivote del que salen las alas
      px(bx2 - 0.28 * k * sc, by2 - 0.14 * k * sc, Math.max(1, 0.56 * k * sc), Math.max(1, 0.34 * k * sc), cuerpo);
      px(bx2 - 0.28 * k * sc, by2 + 0.06 * k * sc, Math.max(1, 0.56 * k * sc), Math.max(1, 0.14 * k * sc), panza);
      // alas: suben y bajan JUNTAS alrededor del cuerpo (antes alternaban una arriba y una
      // abajo, que es como aletea un murcielago de historieta, no una gaviota)
      for (const sg of [-1, 1]) {
        const x0 = sg < 0 ? bx2 - wl - 0.2 * k * sc : bx2 + 0.2 * k * sc;
        px(x0, by2 - lift - hh2 / 2, wl, hh2, cuerpo);
        // la MITAD exterior del ala acompaña mas el gesto: quiebre del ala en la batida
        const x1 = sg < 0 ? x0 : x0 + wl * 0.55;
        px(x1, by2 - lift * 1.7 - hh2 / 2, wl * 0.45, hh2, cuerpo);
        px(sg < 0 ? x1 : x1 + wl * 0.45 - Math.max(1, wl * 0.2), by2 - lift * 1.7 - hh2 / 2, Math.max(1, wl * 0.2), hh2, punta);
      }
    }
  } else if (o.type === 'trench') {
    // TRINCHERA ARGENTINA (decorado, margen izquierdo): bolsas, 3 soldados propios tirando —
    // sus fogonazos y trazas cuentan la batalla del otro lado. No colisiona.
    const base = proj(o.x, o.gy || 0, o.z);
    if (elementoNuevo('trinchera')) { dibujaTrinchera(ctx, o, base, k); return; }   // (22/12, UPGRADE: render/elementos_nuevos.js)
    px(base.x - 3.4 * k, base.y - 1.0 * k, 6.8 * k, 1.0 * k, '#6b5f45');            // parapeto
    px(base.x - 3.4 * k, base.y - 1.0 * k, 6.8 * k, Math.max(1, 0.3 * k), '#7d7052');
    for (let i = 0; i < 3; i++) {                                                    // soldados propios (verde oliva)
      const sx2 = base.x + (-2 + i * 2) * k;
      px(sx2 - 0.35 * k, base.y - 1.9 * k, 0.7 * k, 0.9 * k, '#4c5a40');            // torso asomado
      px(sx2 - 0.3 * k, base.y - 2.35 * k, 0.6 * k, Math.max(1, 0.45 * k), '#39442f');   // casco
      px(sx2 + 0.3 * k, base.y - 1.75 * k, 0.9 * k, Math.max(1, 0.2 * k), '#191c15');    // fusil (apunta a la derecha)
    }
    if (o.fireT && run.t - o.fireT < 0.1) {
      px(base.x + 1.2 * k, base.y - 1.95 * k, 0.9 * k, Math.max(1, 0.4 * k), P.accent);   // fogonazo
      if (o.shot) {                                                                 // trazo hasta el abatido
        const v = proj(o.shot.x, 0.6, o.shot.z);
        ctx.strokeStyle = P.accent; ctx.globalAlpha = 0.5;
        ctx.beginPath(); ctx.moveTo(base.x + 1.6 * k, base.y - 1.9 * k); ctx.lineTo(v.x, v.y); ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  } else if (o.type === 'fuel') {
    // BIDON de combustible: tambor con aros, canto iluminado, tapon y brillo — antes era un
    // rectangulo naranja con una franja blanca. El halo pulsante dice "esto se AGARRA" y lo
    // separa de los enemigos (nada peligroso late con luz calida).
    const oy = o.y + Math.sin(run.t * 2) * 0.5;
    const s = proj(o.x, oy, o.z);
    const w = 2.6 * k, h = 3.4 * k;
    ctx.globalAlpha = 0.14 + (0.5 + 0.5 * Math.sin(run.t * 4)) * 0.12;
    px(s.x - w * 0.8, s.y - h * 0.66, w * 1.6, h * 1.32, P.accent);
    ctx.globalAlpha = 1;
    // HORNEADO EN BLENDER (18/10, el autor: "que digan GAS en amarillo"): el tambor verde oliva con GAS, que
    // gira despacio (las 4 columnas de la hoja, ida y vuelta). Sin la hoja, el dibujo de antes.
    if (enemyArt.ready('bidon')) {
      const f = Math.floor(run.t * 3 + (o.x || 0)) % 6, col = f < 4 ? f : 6 - f;
      enemyArt.drawFrame(ctx, 'bidon', col, 0, s.x, { centerY: s.y }, k, false);
      return;
    }
    px(s.x - w / 2, s.y - h / 2, w, h, '#c9721e');                                    // tambor
    px(s.x - w / 2, s.y - h / 2, Math.max(1, w * 0.3), h, '#e8963c');                 // canto al sol
    px(s.x - w / 2, s.y - h * 0.12, w, Math.max(1, h * 0.16), '#8d4d12');             // aro central
    px(s.x - w / 2, s.y + h * 0.28, w, Math.max(1, h * 0.12), '#8d4d12');             // aro inferior
    px(s.x - w / 2, s.y - h / 2, w, Math.max(1, h * 0.12), '#f2b05e');                // borde superior
    px(s.x - w * 0.16, s.y - h / 2 - Math.max(1, h * 0.14), w * 0.32, Math.max(1, h * 0.14), '#5a5f57');  // tapon
    if (k > 2) px(s.x + w * 0.08, s.y - h * 0.3, Math.max(1, w * 0.14), h * 0.46, '#f2b05e');  // brillo vertical
  }
}

// SOLDADO de infantería en tierra: figura corriendo (piernas alternadas), casco y fusil. Se dibuja
// con el juego a 320x180, así que todo escala con `k` (tamaño según la distancia). `gait` (−1..1)
// anima el paso. Vive acá (render) y no en el orquestador: el loop de game.js solo proyecta y llama.
// PALETA DEL SOLDADO BRITANICO. Uniforme DPM oscuro (verde oliva sucio), que es el real y
// ademas asienta mejor sobre la turba que el khaki claro que habia antes.
// El problema de oscurecer es que el soldado se funde con el suelo. Se resuelve con DOS bordes:
// una silueta oscura que lo despega del terreno claro, y un FILO ILUMINADO en el lado de la luz
// (arriba-izquierda, como el resto del juego) que lo despega del terreno oscuro. Con los dos, se
// lee sobre cualquier banda del piso sin necesidad de un uniforme mas claro de lo que deberia.
// OJO CON OSCURECER DE MAS: la primera version bajo tanto el uniforme que el soldado se leia como
// una silueta negra — el equipo oscuro tapaba el torso y no quedaba uniforme visible. Estos tonos
// son ~30% mas oscuros que el khaki anterior, pero el uniforme sigue siendo lo mas claro de la
// figura; lo oscuro son solo el casco, el correaje y los borceguies.
const SOL = {
  U: '#6d6f48',        // uniforme DPM, tono medio
  UL: '#8d8f60',       // cara iluminada (hombros, brazo del sol)
  UD: '#4b4d31',       // sombra del uniforme / pantalon
  GEAR: '#3c3e29',     // correaje y equipo
  BOOT: '#2a2c1f',     // borceguies
  HELM: '#5b5e3e',     // casco
  HELML: '#7f8256',    // brillo del casco
  SKIN: '#b08a5e',     // piel (bajada de saturacion: no debe competir con el casco)
  GUN: '#191c12',
  RIM: '#12150c',      // silueta contra terreno CLARO
  LIT: '#a8aa78',      // filo contra terreno OSCURO
};

/** SOLDADO CUERPO A TIERRA: el que ve venir el avion y se tira. Se dibuja aparte y no como una
 *  variante del de pie — tumbado casi no tiene altura, asi que lo que lo hace legible es la
 *  silueta HORIZONTAL (cuerpo largo y bajo, casco a un extremo, fusil al costado). */
export function drawSoldierProne(x, y, k, dir) {
  const bw = Math.max(3.4, k * 2.0), bh = Math.max(1.6, k * 0.66);
  const d = dir < 0 ? -1 : 1;
  const e = Math.max(1, bh * 0.16);
  ctx.globalAlpha = 0.32;                                                          // sombra pegada
  px(x - bw * 0.6, y - 1, bw * 1.2, Math.max(1, bh * 0.3), '#0d100a');
  ctx.globalAlpha = 1;
  px(x - bw * 0.5, y - bh, bw, bh * 0.78, SOL.U);                                  // cuerpo tendido
  px(x - bw * 0.5, y - bh, bw, Math.max(1, bh * 0.34), SOL.UL);                    // espalda al sol
  px(x - bw * 0.14, y - bh * 0.94, Math.max(1, bw * 0.26), bh * 0.6, SOL.GEAR);    // mochila
  px(x - d * bw * 0.42, y - bh * 0.42, Math.max(1, bw * 0.3), Math.max(1, bh * 0.34), SOL.BOOT); // botas
  px(x + d * bw * 0.34, y - bh * 1.16, Math.max(1, bw * 0.32), Math.max(1, bh * 0.5), SOL.HELM); // casco
  px(x + d * bw * 0.34, y - bh * 1.16, Math.max(1, bw * 0.32), Math.max(1, bh * 0.2), SOL.HELML);
  px(x - d * bw * 0.1, y - bh * 0.34, Math.max(1, bw * 0.5), Math.max(1, bh * 0.2), SOL.GUN);    // fusil
  // mismos contornos de 1 px que el de pie: oscuro abajo, claro arriba
  px(x - bw * 0.5, y - Math.max(1, bh * 0.16), bw, Math.max(1, bh * 0.16), SOL.RIM);
  px(x - bw * 0.5, y - bh, bw * 0.9, Math.max(1, e * 0.55), SOL.LIT);
}

export function drawSoldier(x, y, k, gait) {
  // SOLDADO BRITANICO de infanteria, de espaldas. A este tamaño (8-20 px de alto) el detalle no
  // se dibuja: se SUGIERE con bloques de un pixel bien puestos.
  //
  // OJO CON EL CONTORNO: antes la silueta era un BLOQUE RELLENO del tamaño del cuerpo, dibujado
  // debajo de todo. Con el uniforme khaki claro de entonces funcionaba (solo asomaba por los
  // bordes), pero al oscurecer el uniforme el bloque y el cuerpo se fundian en una mancha negra.
  // Ahora el contorno se dibuja DESPUES y es de 1 px: oscuro en el lado de la sombra (derecha y
  // abajo) y CLARO en el lado de la luz (izquierda y arriba). Asi el soldado se despega tanto del
  // terreno claro como del oscuro sin tener que aclarar el uniforme.
  const bh = Math.max(3.5, k * 1.9), bw = Math.max(1.7, k * 0.78);
  const step = gait * bw * 0.5;
  const p1 = Math.max(1, bw * 0.22), p2 = Math.max(1, bh * 0.06);
  const edge = Math.max(1, bw * 0.14);

  // sombra proyectada en el piso
  ctx.globalAlpha = 0.3; px(x - bw * 0.7, y - 1, bw * 1.4, Math.max(1, bh * 0.08), '#0d100a'); ctx.globalAlpha = 1;

  // PIERNAS: alternan con el paso, con borceguies mas oscuros que el pantalon
  px(x - step - bw * 0.34, y - bh * 0.42, Math.max(1, bw * 0.34), bh * 0.42, SOL.UD);
  px(x + step, y - bh * 0.42, Math.max(1, bw * 0.34), bh * 0.42, SOL.UD);
  px(x - step - bw * 0.34, y - bh * 0.12, Math.max(1, bw * 0.34), Math.max(1, bh * 0.12), SOL.BOOT);
  px(x + step, y - bh * 0.12, Math.max(1, bw * 0.34), Math.max(1, bh * 0.12), SOL.BOOT);

  // TORSO: base media, mitad izquierda al sol
  px(x - bw * 0.46, y - bh * 0.8, bw * 0.92, bh * 0.5, SOL.U);
  px(x - bw * 0.46, y - bh * 0.8, bw * 0.46, bh * 0.5, SOL.UL);
  // MOCHILA: el bulto de la espalda — es lo que dice "de espaldas" de un vistazo
  px(x - bw * 0.2, y - bh * 0.72, bw * 0.4, bh * 0.26, SOL.GEAR);
  px(x - bw * 0.2, y - bh * 0.72, bw * 0.4, p2, '#565939');                        // tapa de la mochila
  // CORREAJE en cruz + cinturon
  px(x - bw * 0.46, y - bh * 0.62, bw * 0.92, p2, SOL.GEAR);
  px(x - bw * 0.5, y - bh * 0.42, bw, Math.max(1, bh * 0.08), SOL.GEAR);
  // BRAZOS: se mecen al contrario que las piernas
  px(x - bw * 0.54, y - bh * 0.76 + step * 0.3, p1, bh * 0.32, SOL.UL);
  px(x + bw * 0.54 - p1, y - bh * 0.76 - step * 0.3, p1, bh * 0.32, SOL.UD);
  // FUSIL cruzado al frente, asomando por el costado
  px(x + bw * 0.22, y - bh * 0.68, Math.max(1, bw * 0.58), Math.max(1, bh * 0.1), SOL.GUN);

  // CABEZA + CASCO britanico (ala ancha)
  px(x - bw * 0.26, y - bh * 0.94, bw * 0.52, bh * 0.18, SOL.SKIN);
  px(x - bw * 0.42, y - bh * 1.04, bw * 0.84, Math.max(1, bh * 0.16), SOL.HELM);
  px(x - bw * 0.42, y - bh * 1.04, bw * 0.42, Math.max(1, bh * 0.16), SOL.HELML);  // media luz del casco
  px(x - bw * 0.5, y - bh * 0.9, bw, p2, SOL.UD);                                  // ala ancha

  // CONTORNOS de 1 px (van al final, encima de todo)
  px(x + bw * 0.46 - edge, y - bh * 0.8, edge, bh * 0.5, SOL.RIM);                 // sombra: torso der
  px(x + bw * 0.42 - edge, y - bh * 1.04, edge, bh * 0.16, SOL.RIM);               // sombra: casco der
  px(x - bw * 0.5, y - Math.max(1, bh * 0.06), bw, Math.max(1, bh * 0.06), SOL.RIM); // sombra: al pie
  px(x - bw * 0.46, y - bh * 0.8, edge, bh * 0.5, SOL.LIT);                        // luz: torso izq
  px(x - bw * 0.42, y - bh * 1.04, bw * 0.84, Math.max(1, p2 * 0.9), SOL.LIT);     // luz: tope del casco
}

// ---- BANCO DE NUBES del objetivo (playtest 7/8, arte 8/8) ----
// La "niebla" que esconde al buque es FISICA: nubes bajas asentadas SOBRE el mar, en el
// horizonte — el banco principal le tapa la mitad de abajo al barco y alrededor flotan nubes
// menores. Son CLARAS a proposito: el buque es silueta oscura detras, y los enemigos (olivas y
// grises, dibujados despues) pasan POR DELANTE y contrastan contra el blanco.
//
// El ARTE es una hoja pintada a mano (assets/world/elements/fog1.png): 6 nubes con alfa en una
// grilla de 2x3. Al cargar se RECORTA sola — se escanea el alfa de cada celda y se guarda la
// caja justa, asi la hoja se puede redibujar o reacomodar sin tocar numeros aca. Mientras no
// cargo (o si fallo), dibujan las nubes procedurales de abajo: mismo patron que la cabina.
const CLOUDS = { img: new Image(), frames: [], tinted: new Map(), ready: false };
CLOUDS.img.onload = () => {
  try {
    const iw = CLOUDS.img.naturalWidth, ih = CLOUDS.img.naturalHeight;
    const c = document.createElement('canvas'); c.width = iw; c.height = ih;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(CLOUDS.img, 0, 0);
    const A = g.getImageData(0, 0, iw, ih).data;
    const cw = Math.floor(iw / 2), chh = Math.floor(ih / 3);
    for (let cy = 0; cy < 3; cy++) for (let cx = 0; cx < 2; cx++) {
      let x0 = iw, y0 = ih, x1 = -1, y1 = -1;
      for (let y = cy * chh; y < (cy + 1) * chh; y++) for (let x = cx * cw; x < (cx + 1) * cw; x++) {
        if (A[(y * iw + x) * 4 + 3] > 16) {
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
      if (x1 > x0) CLOUDS.frames.push({ x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 });
    }
    CLOUDS.ready = CLOUDS.frames.length > 0;
  } catch (e) { }   // sin canvas/DOM raro: quedan las procedurales
};
CLOUDS.img.src = '../assets/world/elements/fog1.png';

/** La hoja TEÑIDA con el horizonte del clima (cache por color). Blanco puro pegado sobre una
 *  noche azul o una tormenta gris cantaba; un lavado suave (source-atop al 36%) la mete en la
 *  luz de cada mapa sin matarle el sombreado propio del arte. */
function cloudSheet(sky) {
  let t = CLOUDS.tinted.get(sky);
  if (!t) {
    t = document.createElement('canvas');
    t.width = CLOUDS.img.naturalWidth; t.height = CLOUDS.img.naturalHeight;
    const g = t.getContext('2d');
    g.drawImage(CLOUDS.img, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = 0.36;
    g.fillStyle = sky;
    g.fillRect(0, 0, t.width, t.height);
    CLOUDS.tinted.set(sky, t);
  }
  return t;
}

// PUESTOS del banco: offset (en esloras), altura (en hb), frame de la hoja, espejado y alfa.
// Es una TABLA fija y no un sorteo: cada puesto conserva SU nube entre frames — el banco respira
// (bob y deriva abajo) pero no "cambia de nubes" mientras lo miras. Del centro a las puntas los
// tamaños caen; las dos ultimas de cada lado son las satelites sueltas.
// Un NUCLEO denso sobre el casco y un ANILLO suelto que se abre hacia los costados (25
// puestos): el banco tiene que leerse como un FRENTE de niebla, no como tres nubes de utileria.
const CLOUD_BANK = [
  // nucleo sobre el casco
  { dx: 0,     hh: 1.2,  fr: 2, fl: false, a: 1 },
  { dx: -0.12, hh: 1.05, fr: 4, fl: true,  a: 1 },
  { dx: 0.13,  hh: 1.1,  fr: 3, fl: true,  a: 1 },
  { dx: -0.24, hh: 1.0,  fr: 0, fl: false, a: 1 },
  { dx: 0.24,  hh: 0.95, fr: 1, fl: true,  a: 1 },
  { dx: -0.36, hh: 0.9,  fr: 5, fl: true,  a: 1 },
  { dx: 0.37,  hh: 0.92, fr: 2, fl: false, a: 1 },
  { dx: -0.48, hh: 0.85, fr: 3, fl: false, a: 1 },
  { dx: 0.48,  hh: 0.8,  fr: 0, fl: true,  a: 1 },
  { dx: -0.63, hh: 0.72, fr: 1, fl: false, a: 0.95 },
  { dx: 0.64,  hh: 0.7,  fr: 4, fl: false, a: 0.95 },
  { dx: -0.78, hh: 0.6,  fr: 5, fl: false, a: 0.95 },
  { dx: 0.78,  hh: 0.62, fr: 1, fl: false, a: 0.95 },
  // anillo suelto alrededor
  { dx: -1.0,  hh: 0.55, fr: 2, fl: true,  a: 0.9 },
  { dx: 1.05,  hh: 0.5,  fr: 3, fl: false, a: 0.9 },
  { dx: -1.3,  hh: 0.5,  fr: 0, fl: true,  a: 0.85 },
  { dx: 1.35,  hh: 0.52, fr: 5, fl: true,  a: 0.85 },
  { dx: -1.55, hh: 0.5,  fr: 5, fl: true,  a: 0.85 },
  { dx: 1.6,   hh: 0.55, fr: 4, fl: false, a: 0.85 },
  { dx: -2.1,  hh: 0.45, fr: 1, fl: true,  a: 0.75 },
  { dx: 2.2,   hh: 0.48, fr: 0, fl: false, a: 0.75 },
  { dx: -2.8,  hh: 0.42, fr: 4, fl: true,  a: 0.7 },
  { dx: 2.9,   hh: 0.45, fr: 5, fl: false, a: 0.7 },
  { dx: -3.6,  hh: 0.38, fr: 3, fl: true,  a: 0.65 },
  { dx: 3.7,   hh: 0.4,  fr: 2, fl: false, a: 0.65 },
];

// OPACIDAD del banco (pedido 10/8): 0.8 de lejos — el buque ESCONDIDO — y baja en escalera con
// el avance (0.7, 0.6, 0.5...) hasta 0.1 con el buque practicamente al lado. Nunca llega a 0:
// la niebla acompaña hasta el final — el que termina de tapar la pantalla es el VELO NEGRO
// (drawVeil), que se va cerrando en paralelo a esta disipacion.
const CLOUD_FAR = 0.8, CLOUD_NEAR = 0.1;
// TAMAÑO (pedido 10/8: "mas grandes"): multiplica todas las nubes del banco.
const CLOUD_SIZE = 1.45;

/** El banco del buque + las nubes satelite, con la hoja de arte. Crece con el barco (len/hb).
 *  `dis` 0..1 = cuanto se disipo ya (0 lejos: banco cerrado · 1 encima: apenas se insinua). */
function drawShipClouds(bx, waterY, len, uh, hullH, dis) {
  const va = CLOUD_FAR - (CLOUD_FAR - CLOUD_NEAR) * dis;
  if (va <= 0.01) return;
  const hb = Math.max(2, hullH + uh * 1.6);                    // hasta media superestructura
  if (!CLOUDS.ready) { drawShipCloudsFallback(bx, waterY, len, hb, va); return; }
  const sheet = cloudSheet(theme.sky.horizon);
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;                           // pixel art: vecino mas cercano
  for (let i = 0; i < CLOUD_BANK.length; i++) {
    const b = CLOUD_BANK[i], fr = CLOUDS.frames[b.fr % CLOUDS.frames.length];
    const h = Math.max(2, hb * b.hh * CLOUD_SIZE);
    const w = h * fr.w / fr.h;
    const x = bx + b.dx * len + Math.sin(run.t * 0.3 + i * 1.9) * 1.5;
    const y = waterY + 1 - h + Math.sin(run.t * 0.5 + i * 1.3) * Math.max(0.4, h * 0.03);
    ctx.globalAlpha = b.a * va;
    if (b.fl) {
      ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1);
      ctx.drawImage(sheet, fr.x, fr.y, fr.w, fr.h, -w / 2, y, w, h);
      ctx.restore();
    } else {
      ctx.drawImage(sheet, fr.x, fr.y, fr.w, fr.h, x - w / 2, y, w, h);
    }
  }
  ctx.globalAlpha = 1;
  ctx.imageSmoothingEnabled = smooth;
}

/** FALLBACK procedural (hasta que carga la hoja): silueta abollonada por columnas. */
function cloudMass(cx, baseY, wd, hh, seed, aBase, C) {
  const step = 3;
  const n = Math.max(3, Math.ceil(wd / step));
  ctx.globalAlpha = aBase;
  for (let i = 0; i <= n; i++) {
    const fx = i / n - 0.5;
    const env = Math.cos(fx * Math.PI);                        // alta al centro, muere en las puntas
    const nz = 0.62 + 0.38 * Math.sin(seed * 7.3 + i * 1.31 + run.t * 0.4)
                    * Math.sin(seed * 3.1 - i * 0.57 + run.t * 0.26);
    const h = hh * env * nz;
    if (h < 0.6) continue;
    const x = cx - wd / 2 + i * step;
    px(x, baseY - h, step, h, C.mid);
    px(x, baseY - h, step, Math.max(1, h * 0.34), C.lit);      // tope al sol
  }
  px(cx - wd / 2 + wd * 0.08, baseY - Math.max(1, hh * 0.18), wd * 0.84, Math.max(1, hh * 0.18), C.shad);
  ctx.globalAlpha = 1;
}
function drawShipCloudsFallback(bx, waterY, len, hb0, va) {
  const hb = hb0 * CLOUD_SIZE;
  const C = {
    lit: mixHex('#e6ebea', theme.sky.horizon, 0.32),
    mid: mixHex('#b8c2c4', theme.sky.horizon, 0.42),
    shad: mixHex('#828e92', theme.sky.horizon, 0.5),
  };
  cloudMass(bx, waterY + 1, Math.max(12, len * 1.8), hb, 11, 0.95 * va, C);
  cloudMass(bx - len * 1.45, waterY + 1, Math.max(8, len * 0.85), hb * 0.6, 23, 0.85 * va, C);
  cloudMass(bx + len * 1.55, waterY + 1, Math.max(8, len * 0.9), hb * 0.55, 37, 0.85 * va, C);
  cloudMass(bx - len * 2.7, waterY + 1, Math.max(6, len * 0.7), hb * 0.45, 51, 0.72 * va, C);
  cloudMass(bx + len * 2.9, waterY + 1, Math.max(6, len * 0.6), hb * 0.5, 67, 0.72 * va, C);
}

// la barcaza objetivo VISIBLE en el PASILLO: aparece en el horizonte desde BARGE_T0 del recorrido
// y crece hasta empalmar con la escala de la fase ARENA que viene (es el final del mapa).
// EMERGE "hull-down" desde atras del BANCO DE NUBES asentado en el horizonte (drawShipClouds):
// primero asoma la superestructura sobre las nubes y el casco se descubre al acercarse.
// EXPORTADA: el modo PASADAS MORTALES arranca la corrida EXACTAMENTE en este punto del camino,
// para que lo primero que se vea sea el buque asomando en el horizonte. Si se mueve el valor, ese
// modo se mueve con el — que es justo lo que se quiere.
export const BARGE_T0 = 0.45;        // fraccion del recorrido en la que el buque asoma
// COLUMNA del buque en pantalla. La DERIVA lateral (aparecer corrido y cerrar hacia el rumbo)
// se probo y se DESCARTO (pedido 11/8): en su lugar el buque aparece clavado en su rumbo y se
// MATERIALIZA — su opacidad sube a la inversa de la niebla (ver shipA en drawApproachBarge).
// BARGE_DRIFT queda como perilla por si algun dia se quiere recuperar la deriva (0 = centrado).
const BARGE_DRIFT = 0;
// DONDE EMPIEZA A COMPRIMIR el tope del encuadre, como fraccion del tope. Por debajo de esto el
// buque crece tal cual; por encima se va aplastando contra el tope sin llegar. Ver el bloque en
// drawApproachBarge — lo que compra es que el acercamiento NUNCA tenga derivada cero.
const ENC_RODILLA = 0.75;
function bargeCol(f) { return W / 2 - cam.x * LANE_PARALLAX + (1 - f * f * f) * W * BARGE_DRIFT; }
/** Avance 0..1 de la primera aproximacion (la unica que ve el marcador de objetivo). */
function approachF(p) {
  const at = momentum.phases()[0].at;
  return Math.max(0, Math.min(1, (p - BARGE_T0) / (at - BARGE_T0)));
}
// GEOMETRIA DEL BUQUE tal como quedo dibujado este cuadro. La necesita EL PULSO para poner el
// impacto, el fuego y la ristra de bombas EN el buque — y tiene que salir de aca y no recalcularse
// alla, porque la escala y el cabeceo son una cuenta larga y dos copias se desincronizan solas.
let LAST_BARGE = null;
export const bargeGeom = () => LAST_BARGE;
/** EL NOMBRE DEL BUQUE YA SE LEE SOBRE EL CASCO (`NOMBRE_SC`, abajo en drawApproachBarge). Lo pregunta game.js: si se
 *  lo ve, el blanco del Exocet esta ubicado sin radar (25/11). `vis` = ultimo cuadro en que se dibujo el nombre. */
const NOMBRE_SC = 0.28;
let nombreVisT = -1;
export const buqueALaVista = () => nombreVisT >= 0 && performance.now() - nombreVisT < 400;
// este cuadro. Sin esto, "el buque no se sigue acercando" solo se puede discutir mirando: el
// multiplicador del PULSO (`fx.grow`) puede estar creciendo y el buque igual no crecer en pantalla
// —lo tapa el recorte del mar, o el `drop` ya lo saco del cuadro— y son cosas distintas.
if (typeof window !== 'undefined') window.__buque = () => JSON.stringify(LAST_BARGE ? {
  sc: +LAST_BARGE.sc.toFixed(4), largo: +LAST_BARGE.len.toFixed(1),
  alto: +LAST_BARGE.hullH.toFixed(1), cubierta: +LAST_BARGE.by.toFixed(1),
  agua: +LAST_BARGE.waterY.toFixed(1), tilt: +LAST_BARGE.tilt.toFixed(3),
  // cuanto del buque queda ARRIBA de la linea de agua, que es lo unico que el recorte deja ver
  visible: +(LAST_BARGE.waterY - LAST_BARGE.by).toFixed(1),
} : null);

// DISTANCIA REAL del buque en el ultimo tramo del pasillo, cuando el climax es la PASADA (R3).
// De `BARGE_D0` metros a `ENTRY_D`: al cortar, el jugador esta EXACTAMENTE donde la PASADA lo
// pone, asi que el buque mide los mismos pixeles de un lado y del otro del corte. La interpolacion
// va sobre 1/d y no sobre d porque el TAMAÑO APARENTE es el que tiene que crecer parejo — sobre la
// distancia, el buque se queda invisible medio pasillo y despues salta.
const BARGE_D0 = 6000;
const BARGE_GROW = 1.5;   // >1 = el crecimiento se guarda para el final, que es como se acerca algo
/** Distancia en metros al buque para un avance 0..1 del ultimo tramo. */
function bargeDist(f) {
  const a = 1 / BARGE_D0, b = 1 / ENTRY_D;
  return 1 / (a + (b - a) * Math.pow(f, BARGE_GROW));
}
// SILUETA DE PROA tal como quedo este cuadro (cx, manga y alto en px, y la distancia que
// representa). La lee la sonda del handoff: es la mitad del pasillo de la comparacion que R3 pide.
let LAST_BOW = null;
export const bowGeom = () => LAST_BOW;
// PASADA (__pship). Puro mirar — no cambia una regla, como toda la vara del rescate.
// justo lo que T1 vino a arreglar: antes era una constante y no habia nada que sondear—;
// `__tierraset` cambia mapa y cielo pasando por applyTheme, como el menu, en vez de escribir el
// tema a mano; y `__pasto` mide la inclinacion con la MISMA funcion que dobla los matojos.
if (typeof window !== 'undefined') {
  window.__tierra = () => JSON.stringify({
    terrain: cfg.terrain, sky: cfg.sky, clima: climaDe(cfg),
    land: { far: theme.land.far, mid: theme.land.mid, near: theme.land.near, tuft: theme.land.tuft },
    cland: theme.cland.near,
  });
  window.__tierraset = (terrain, sky) => {
    if (terrain) cfg.terrain = terrain;
    if (sky) cfg.sky = sky;
    applyTheme(cfg);
    return cfg.terrain + '/' + cfg.sky;
  };
  window.__pasto = (wx, wz) => +pastoLean(+wx || 0, +wz || 0, run.t, climaDe(cfg)).toFixed(4);
  // EL RELIEVE (T3). `__loma` es la altura del suelo en un punto —la MISMA funcion que usa el
  // vuelo—; `__suelo` es la foto de lo que decide el roce ahora mismo (donde esta el piso, donde
  // esta el avion y cuanto margen lleva gastado); `__plantado` dice a que altura quedo clavado
  // cada obstaculo, que es lo unico que prueba que la caja y el dibujo miran la misma loma.
  window.__loma = (x, dz) => +tierraH(x === undefined ? plane.x : +x, run.dist + (dz === undefined ? PZ : +dz)).toFixed(3);
  window.__suelo = () => JSON.stringify({
    relieve: hayRelieve(cfg), h: +tierraH(plane.x, run.dist + PZ).toFixed(3),
    y: +plane.y.toFixed(2), sc: +run.scrapeT.toFixed(2), dist: run.dist | 0,
  });
  // T4/T5: la resaca, el pedrero y el turbal, medidos con LAS MISMAS funciones que se dibujan.
  // __lluvia: la perilla de LLUVIA sin pasar por el menu. Escribe la CAUSA (cfg.rain), que es lo
  // que leen el suelo mojado, los charcos y climaDe — no un resultado ya cocinado.
  window.__charcos = () => charcosUlt;
  window.__lluvia = n => { cfg.rain = +n || 0; return cfg.rain; };
  window.__resaca = (wz, t) => +resaca(+wz || 0, t === undefined ? run.t : +t).toFixed(4);
  window.__pedrero = (wx, wz) => +pedreroAt(+wx || 0, +wz || 0).toFixed(3);
  window.__turbal = wz => JSON.stringify(turbalAt(+wz || 0));
  window.__plantado = () => JSON.stringify(obstacles
    .filter(o => o.z > 0 && o.z < 400)
    .map(o => ({ t: o.type, gy: +(o.gy || 0).toFixed(2) })));
}
// pinto el ultimo cuadro — la prueba de que la tierra se ve venir. `__geo` es la foto de lo que hay
// BAJO EL AVION, que vive aca porque es donde esta PZ.
if (typeof window !== 'undefined') {
  window.__geofilas = () => JSON.stringify(geoFilas);
  window.__geo = () => JSON.stringify({
    activa: geoActiva(), obj: geo.obj | 0, dist: run.dist | 0, frac: geo.obj ? +(run.dist / geo.obj).toFixed(3) : 0,
    bajo: sueloEn(run.dist + PZ), tierraBajo: esTierraEn(plane.x, run.dist + PZ),
    altura: +alturaSuelo(plane.x, run.dist + PZ).toFixed(2), sinSiembra: geo.sinSiembra,
    // LO DEL MAR QUE QUEDO SOBRE TIERRA: tiene que ser siempre cero. Una ola o una fragata sobre
    // la turba es la prueba de que alguien sembro sin preguntar por el suelo.
    marSobreTierra: obstacles.filter(o => (o.type === 'ola' || o.type === 'mast' || o.type === 'lcu')
      && o.z > 3 && esTierraEn(o.x, run.dist + o.z)).length,
    tramos: geo.tramos ? geo.tramos.map(t => ({ d0: t.d0 | 0, d1: t.d1 | 0, suelo: t.suelo, s: t.s })) : null,
  });
}
if (typeof window !== 'undefined') window.__pbarge = () => JSON.stringify(LAST_BOW && {
  bx: +LAST_BOW.bx.toFixed(1), bw: +LAST_BOW.bw.toFixed(2),
  hTop: +LAST_BOW.hTop.toFixed(2), d: Math.round(LAST_BOW.d),
});

/** LA APROXIMACION DE PROA (R3). `g` = 0..1 desde que asoma hasta el corte.
 *
 *  El buque no tiene "escala": tiene DISTANCIA. Todo sale de ahi — manga, alto y hasta si vale la
 *  pena dibujar el radar. Al llegar a g = 1 la distancia ES `ENTRY_D`, que es donde la PASADA
 *  coloca al avion, y por eso los dos lados del corte miden lo mismo sin que nadie ajuste nada. */
function drawBowApproach(g, objectiveShip) {
  // `d` es a la MITAD del buque; lo que se ve de proa es la PROA, media eslora mas cerca. La
  // diferencia es el 10% del tamaño en pantalla al cortar — chica, pero es justo la que la sonda
  // compara, y medir contra una referencia distinta de la que usa el 3D es empezar a mentir.
  const d = bargeDist(g), k = pxPerM(Math.max(60, d - SHIP_LEN / 2));
  const bw = shipBeamM() * 2 * k, hTop = shipTopM() * k;
  // el balanceo del buque va en METROS y no en pixeles: a 6 km no se tiene que mover, a 700 m si.
  // Y va CHICO: 5 m de guiñada son 1,7 px al cortar. La primera version usaba 26 m —la amplitud
  // del casco lateral, que a su escala eran 4 px— y de proa se convertia en un buque bailando 17 px
  // de lado a lado. Ademas de feo, ensuciaba la sonda de la columna: el salto que R3 mide es de
  // pocos pixeles, y un balanceo mas grande que el salto tapa justo lo que se vino a medir.
  const bx = bargeCol(g) + Math.sin(run.t * 0.8) * 5 * k;
  const waterY = HOR + Math.sin(run.t * 1.3) * 2 * k;
  LAST_BOW = { bx, waterY, bw, hTop, d };
  // MATERIALIZACION: el mismo fundido cruzado con el banco de nubes que tenia el casco lateral —
  // entra fantasma y se hace real a medida que la niebla se abre. Es lo unico de la aproximacion
  // vieja que se conserva tal cual, porque no habla de tamaño sino de aire.
  const dis = Math.max(0, Math.min(1, g / 0.94));
  const haze = 0.34 * (1 - g) * (1 - g);
  ctx.save();
  ctx.beginPath(); ctx.rect(-80, -80, W + 160, waterY + 2 + 80); ctx.clip();
  ctx.globalAlpha = 0.15 + 0.85 * dis;
  // PISO DE LEGIBILIDAD: de proa un destructor mide 7 px de manga al cortar y menos de 1 a 6 km,
  // asi que a distancia real la silueta desaparece. Lo que NO desaparece en el mar es el HUMO —
  // se ve un buque por su columna mucho antes que por su casco— y por eso el dibujo recibe un
  // alto minimo: la columna sigue siendo un hilo en el horizonte todo el tramo. La MANGA no se
  // toca: si se inflara, el corte volveria a mentir, que es exactamente lo que R3 vino a arreglar.
  momRender.drawBargeBow(bx, bw, waterY, Math.max(3, hTop), run.t, haze, theme.sky.horizon);
  ctx.globalAlpha = 1;
  ctx.restore();
  drawShipClouds(bx, waterY, Math.max(14, bw * 6), Math.max(1, hTop * 0.3), Math.max(2, hTop * 0.45), dis);
  // el nombre entra cuando el buque ya es una silueta y no una mota, y va sobre la perilla del
  // palo (de proa no hay eslora sobre la que apoyarlo)
  if (bw > 2.2) {
    etiqueta(buqueTx(objectiveShip), bx, waterY - Math.max(3, hTop) - 9, P.warn, { z: 5, pie: waterY - Math.max(3, hTop) - 2 });
    ctx.globalAlpha = 1;
  }
}

/** `fx` (o null): lo que EL PULSO le esta haciendo al buque durante la cinematica del premio —
 *  `grow` cuanto crece (la caida encima), `tilt` cuanto escora, `sink` cuanto se hunde. Llega por
 *  parametro desde game.js: el sistema no llama al render ni el render mira al sistema.
 *
 *  `deProa` (R3): el climax de este run es la PASADA, asi que el pasillo muestra al buque DE PROA
 *  y a la distancia de verdad. Con el casco lateral, el ultimo cuadro del pasillo mostraba un
 *  buque de 177 px —o sea, a 150 m— y la PASADA abria con el mismo buque a 700: el jugador salia
 *  disparado para atras y giraba 90 grados en un cuadro. Eso era "el teleport" del §1.2. */
// LO QUE MIDE EL BUQUE DIBUJADO, en unidades de `uh`: casco (1.5) + mastil sobre la cubierta
// (4.6). Sale de drawBargeHull — si algun dia le crece la antena, este numero se entera.
const ALTO_BUQUE = 6.1;

// ============================ EL CASCO, POR CLASE (PLAN_HORNEADO B2) ============================
// Hasta B2 los tres buques del juego se dibujaban con EL MISMO casco: `drawBargeHull` pinta un
// perfil de destructor generico y lo usaban el SHEFFIELD, el ARDENT y el SIR GALAHAD por igual —
// un destructor, una fragata y un buque de carga, identicos, y lo unico que los distinguia era el
// nombre escrito arriba. `data/ships.js` ya sabia de que clase era cada uno (`SHIP_CLASS`) y le
// daba a cada clase sus zonas criticas propias; faltaba que se parecieran a lo que son.
//
// EL DIBUJO A MANO NO SE VA, Y NO ES POR PRUDENCIA. Es el patron del repo (si la hoja no cargo,
// se cae al dibujo de siempre) pero ademas es MEJOR en un tramo concreto: de lejos el buque mide
// tres pixeles, y ahi `drawBargeHull` tiene un modo propio de tres trazos con perfil de barco
// mientras que un sprite de 216 px reducido a 3 es una mancha. Asi que la hoja entra cuando el
// buque ya es grande y el dibujo a mano se queda con la distancia. El umbral es donde el sprite
// deja de perder informacion: por debajo de ~40 px de eslora se reduce mas de 5×.
const CASCO_MIN = 40;

/** La hoja que le toca a un buque, o null si no hay ninguna cargada.
 *  `n` = 0 navegando · 1 hundiendose de proa · 2 de popa. */
function hojaBuque(nombre, n) {
  const cl = SHIP_CLASS[nombre] || 't42';       // un buque sin clase declarada navega de destructor
  const k = (n ? 'hundido_' : 'buque_') + cl;
  return enemyArt.ready(k) ? k : null;
}

const HD_DESDE = 100;   // px de pantalla (de diseño) desde los que el casco usa su hoja `_hd`
/** El casco del buque del pasillo. `len` es la ESLORA EN PIXELES y `waterline` la flotacion: los
 *  dos salen de la cuenta larga de `drawApproachBarge`, que es quien sabe a que distancia esta.
 *
 *  La hoja se dibuja con `wu: 1`, asi que pasarle `len` como escala hace que el contenido mida
 *  exactamente `len` pixeles de ancho — y como no se hornea nada bajo la flotacion (`clipY` del
 *  horno), anclar por el borde de abajo del contenido lo planta justo en la linea de agua. Los dos
 *  numeros que el 2D calculaba a ojo salen gratis.
 *
 *  EL AGUA SIGUE SIENDO CODIGO. El bigote de proa y la flotacion picoteada NO se hornean (regla
 *  §4 del plan: la materia en movimiento es codigo) — se pintan encima del sprite, que ademas es
 *  lo que hace que el buque se vea NAVEGANDO y no fondeado. */
export function drawCascoDelBuque(nombre, cx, len, deckY, uh, hullH, haze, fx) {
  const hundiendo = fx && fx.sink > 0.12 ? (fx.tilt >= 0 ? 1 : 2) : 0;
  // `fx.hoja` fuerza el sprite a cualquier tamaño: el buque de LA SUELTA (render/blanco.js) es un
  // objeto del mundo y de lejos tiene que seguir siendo EL MISMO buque, no el casco procedural.
  const hoja = len >= CASCO_MIN || (fx && fx.hoja) ? hojaBuque(nombre, hundiendo) : null;
  if (!hoja) {
    momRender.drawBargeHull(cx, len, deckY, uh, run.t, haze, theme.sky.horizon);
    return;
  }
  const waterY = deckY + hullH;
  const sh = enemyArt.SHEETS[hoja];
  // CABECEO: tres poses cicladas con un seno lento — el mismo recurso que la barcaza y el globo.
  // Un buque quieto en pantalla se lee como una foto pegada. El hundido no cabecea: tiene dos
  // poses y son los dos FINALES (de proa / de popa), no un ciclo.
  const col = hundiendo ? hundiendo - 1
    : Math.min(sh.cols - 1, Math.round((Math.sin(run.t * 0.55) * 0.5 + 0.5) * (sh.cols - 1)));
  // LA BRUMA, con el mecanismo que ya tiene el sprite: `dark` oscurece conservando la forma. No es
  // lo mismo que el `mixHex` del 2D —aquel mezcla hacia el color del horizonte y este hacia la
  // sombra— pero hace el trabajo que importa, que es que el buque lejano no compita en contraste
  // con los obstaculos del pasillo. Anotado en PLAN_HORNEADO §5.
  // (22/12) DE CERCA, la misma hoja al doble de pixeles si la hay (`<hoja>_hd`: el portaaviones, que ahora mide 360 u)
  const fina = hoja + '_hd', cual = len >= HD_DESDE && enemyArt.SHEETS[fina] && enemyArt.ready(fina) ? fina : hoja;
  enemyArt.drawFrame(ctx, cual, col, 0, cx, { bottomY: waterY }, len, false, false, haze * 0.8);
  if (!hundiendo) banderaDelBlanco(nombre, SHIP_CLASS[nombre] || 't42', cx, waterY, len, (1 - col) * 0.025);
  if (hundiendo) return;                      // el que se hunde ya no hace bigote de proa
  // EL AGUA (materia = codigo): bigote de proa y la flotacion picoteada, lo mas claro del buque.
  const u = Math.max(1, uh);
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 7; i++) {
    px(cx - len / 2 + u + (i / 7) * len * 0.95 + Math.sin(run.t * 2.4 + i * 1.7) * u * 0.35,
      waterY - 1, u * 0.9, 1, P.foam);
  }
  ctx.globalAlpha = 0.75;
  px(cx - len / 2 + u * 0.95, waterY - Math.max(1, u * 0.3), u * 1.7, Math.max(1, u * 0.3), P.foam);
  ctx.globalAlpha = 1;
}

/** EL CUERPO DEL BUQUE (4/12, render/blanco.js): solo la hoja, oscurecida en `dark`, sin la espuma — las capas de atras
 *  que le dan espesor. Misma pose de cabeceo que drawCascoDelBuque, asi todas las capas se mueven juntas. */
export function drawCuerpoBuque(nombre, cx, len, waterY, dark) {
  const hoja = hojaBuque(nombre, 0);
  if (!hoja) return false;
  const sh = enemyArt.SHEETS[hoja];
  const col = Math.min(sh.cols - 1, Math.round((Math.sin(run.t * 0.55) * 0.5 + 0.5) * (sh.cols - 1)));
  enemyArt.drawFrame(ctx, hoja, col, 0, cx, { bottomY: waterY }, len, false, false, dark);
  return true;
}

export function drawApproachBarge(objectiveDist, objectiveShip, fx, deProa, sinNombre) {
  const ph = momentum.phase(), PH = momentum.phases();
  if (objectiveDist <= 0 || ph >= PH.length) return;
  // EL PULSO dibuja el MISMO buque que venia creciendo en el pasillo: la prueba pasa delante de
  // el, sin cambiar de escena. Si este estado no estuviera, el climax se quedaria sin blanco.
  if (S.state !== 'play' && S.state !== 'takeoff' && S.state !== 'pulso') return;
  const p = run.dist / objectiveDist;
  // EL BUQUE DE PROA se lleva el tramo entero, de BARGE_T0 hasta el corte (p = 1) — y no hasta
  // PH[0].at (0.78) como el casco lateral, que llegaba a su tamaño final y se quedaba clavado el
  // ultimo quinto del pasillo. Aca la aproximacion no termina antes que el vuelo: el buque sigue
  // creciendo hasta el cuadro en que se corta, porque hasta ese cuadro te seguis acercando.
  if (deProa && ph === 0) {
    if (p >= BARGE_T0) drawBowApproach(Math.min(1, (p - BARGE_T0) / (1 - BARGE_T0)), objectiveShip);
    else LAST_BOW = null;
    return;
  }
  const next = PH[ph];
  const t0 = ph === 0 ? BARGE_T0 : PH[ph - 1].at;
  if (p < t0) return;
  const f = Math.max(0, Math.min(1, (p - t0) / (next.at - t0)));
  const sc0 = ph === 0 ? 0.04 : PH[ph - 1].scale * 1.06;  // continua donde quedo la pasada anterior
  const scE = next.scale * 0.82;
  // el `grow` del PULSO se multiplica ACA, antes de derivar uh/hullH/eslora: asi el buque crece
  // ENTERO y clavado en su linea de flotacion, en vez de estirarse.
  let sc = sc0 + (scE - sc0) * f;
  // ENCUADRE CONTRA LA VENTANA DEL PARABRISAS (EL PULSO). El `grow` de arriba dice como se acerca;
  // esto dice contra QUE se mide que el buque sea grande. Desde que la cabina va a ancho pleno la
  // pantalla dejo de servir de vara: tiene 270 px pero la ventana 136, y un buque dimensionado
  // contra la pantalla se dibuja con medio casco abajo del tablero — que es exactamente lo que
  // pasaba con la muerte del premio.
  //
  // ALTO_BUQUE 6.1 = casco (1.5·uh) + mastil (4.6·uh) sobre la cubierta: lo que el buque MIDE
  // dibujado, no lo que mide su casco. Sale de drawBargeHull, que es quien lo pinta.
  //
  // Y SOLO AGRANDA, nunca achica: la aproximacion del pasillo manda mientras el buque sea mas
  // chico que el encuadre. El premio lo trae encima; no lo empuja para atras.
  // EL ENCUADRE REEMPLAZA AL ZOOM, no se le suma: `grow` solo manda cuando no hay ventana contra
  // que medir. Aplicados los dos, el buque terminaba al doble del tamaño buscado — tres planchas
  // grises llenando el parabrisas, imposible de leer como buque.
  if (fx && fx.grow) sc *= fx.grow;
  // …Y EL TOPE DEL ENCUADRE. El acercamiento sigue siendo del `grow` —esa curva es de quien dirige
  // la cinematica— pero deja de crecer cuando el buque ya no entra en el cuadro: el casco se
  // dibuja con eslora W*0.82*sc, asi que la escala que lo hace medir `largo` pantallas es esta.
  // Sin el tope, con la cabina a ancho pleno el buque llegaba a 550 px de eslora sobre 480 de
  // pantalla y lo que se veia era el medio de un casco, sin proa ni popa: gris sin lectura.
  const encOn = !!(fx && fx.ventana > 0 && fx.largo > 0);
  // …Y EL TOPE ES BLANDO. Estuvo escrito `Math.min(sc, tope)` y eso convierte "se paso de grande"
  // en "dejo de crecer": medido, el buque quedaba clavado en 456 px los ultimos DOS SEGUNDOS
  // mientras el acercamiento seguia subiendo de 2.8× a 4.0×. En una camara que mira para adelante
  // el tamaño del blanco es lo unico que dice a que velocidad vas, asi que una derivada CERO no se
  // lee como "ya esta bien de grande": se lee como que el avion freno. Es literal el playtest —
  // «el avion SIGUE FRENANDO luego de tirar los misiles, no se si frena o el barco no se mueve».
  //
  // La compresion deja pasar entero lo que todavia entra comodo (hasta la rodilla) y aplasta el
  // resto CONTRA el tope sin alcanzarlo nunca: el buque crece cada cuadro, cada vez menos, y no se
  // pasa. Es continua y con la misma pendiente en la rodilla, asi que no hay codo visible.
  if (encOn) {
    const tope = fx.largo / 0.82, rod = tope * ENC_RODILLA;
    if (sc > rod) sc = tope - (tope - rod) * Math.exp(-(sc - rod) / (tope - rod));
  }
  // DE LEJOS (el Pulso del Super Etendard del Invincible): el encuadre entero, achicado
  if (fx && fx.lejos) sc *= fx.lejos;
  const uh = SHIP_UH * sc, hullH = uh * 1.5;
  const bx = bargeCol(ph === 0 ? f : 1) + Math.sin(run.t * 0.8) * 9 * sc;
  // FLOTACION CLAVADA EN EL HORIZONTE (playtest 7/8: "el barco aparece por debajo del
  // horizonte"). Un buque lejano vive EN la linea del horizonte, siempre — la bajada con f² lo
  // dejaba flotando en mitad del mar a mitad de la aproximacion. Ya no baja NUNCA durante la
  // primera aproximacion. (Esta rama es la del climax 2D / EL PULSO, donde el pase SI es un corte
  // de camara tapado por el banco de nubes. La frase que estaba aca —"no hay continuidad de
  // posicion que preservar"— se escribio cuando el climax era el ARENA y ya no vale para todos:
  // cuando el climax es la PASADA hay continuidad y se preserva, arriba, en drawBowApproach.)
  // Entre pasadas del climax 2D (ph > 0) sigue la formula vieja, que alli si empalma.
  const wOff = ph === 0
    ? 0
    : SHIP_DECK * sc0 + hullH + (SHIP_DECK * scE - SHIP_DECK * sc0) * f * f;
  // y EMERGE de atras del banco: sube desde el horizonte durante el primer tramo — para cuando
  // el casco esta entero afuera, las nubes ya le estan tapando la mitad de abajo.
  const reveal = ph === 0 ? Math.min(1, f / 0.45) : 1;
  const sink = (1 - reveal) * (hullH + uh * 3.2);                  // cuanto sigue detras del horizonte
  // linea de flotacion en pantalla. El `drop` de EL PULSO la baja durante el premio: el buque se
  // despega del horizonte y se viene encima, que es lo que hace la camara cuando le caes arriba.
  // …y la FLOTACION se apoya en el filo de la visera cuando hay encuadre: es lo que hace que el
  // buque se sienta CERCA y no lejos-pero-grande. Nunca por encima del horizonte —un buque no
  // flota en el cielo— asi que el encuadre solo puede bajarla.
  const wBase = HOR + wOff + ((fx && fx.drop) || 0) + Math.sin(run.t * 1.3) * 1.8 * sc;
  // …y con encuadre, la FLOTACION se va apoyando en el filo de la visera: el buque deja de estar
  // clavado en el horizonte y se viene encima. Interpolado con el avance del acercamiento para que
  // no salte, y nunca POR ARRIBA del horizonte — un buque no flota en el cielo.
  const wEnc = Math.max(HOR, fx && fx.ventana ? fx.ventana * (fx.agua || 0.93) : HOR);
  // …y DESPUES de encuadrar, LA SALIDA. `baja` es lo que el buque se corre mientras le pasas por
  // encima, y va SUMADO afuera de la mezcla a proposito: el encuadre dice donde se PLANTA el buque
  // para que se lea, y el sobrevuelo dice como se te VA del cuadro despues. Metido adentro de
  // `wBase` —que es donde estaba— la mezcla se lo comia entero justo cuando el encuadre llega a
  // pleno, y el buque se quedaba plantado en el filo de la visera hasta el ultimo cuadro.
  const waterY = (encOn
    ? wBase + (wEnc - wBase) * Math.max(0, Math.min(1, fx.g || 0))
    : wBase) + ((fx && fx.baja) || 0);
  const by = waterY - hullH + sink;                                // cubierta, hundida mientras este lejos
  // DISIPACION/MATERIALIZACION: un solo reloj para los dos fundidos cruzados (corre con p, el
  // viaje entero, no con la ventana f de crecimiento del casco). Las nubes van de 0.8 a 0.1 y
  // el buque, a la INVERSA (pedido 11/8): entra FANTASMA (0.15) y se materializa hasta 1 —
  // aparecer es literalmente que el buque se vaya haciendo real a medida que la niebla se abre.
  // …pero EN EL PREMIO ya esta materializado del todo (`fx` solo llega durante la cinematica del
  // PULSO). Materializarse es un dispositivo de LA APROXIMACION: el buque se hace real a medida que
  // la niebla se abre. Encima del blanco no queda nada que revelar — y como este reloj corre con el
  // avance del PASILLO, cualquier cinematica que no venga de volarlo entero (el menu CINEMATICAS,
  // un fixture) dibujaba el buque a un 20 % de opacidad: un fantasma gris justo en el cuadro donde
  // tiene que ser una pared de acero.
  const dis = ph === 0 && !fx ? Math.max(0, Math.min(1, (p - t0) / (0.97 - t0))) : 1;
  ctx.save();
  ctx.beginPath(); ctx.rect(-80, -80, W + 160, waterY + 2 + 80); ctx.clip();   // el mar tapa lo hundido
  // MUERTE (EL PULSO): escora y se hunde. El giro va DESPUES del recorte y no antes — el recorte
  // es la superficie del mar, que no se inclina: lo que se hunde es el buque, no el oceano.
  if (fx && (fx.tilt || fx.sink)) {
    ctx.translate(bx, waterY); ctx.rotate(fx.tilt); ctx.translate(-bx, -waterY);
  }
  const byF = by + (fx ? fx.sink * hullH : 0);
  // la cubierta que se publica es la HUNDIDA y con la escora: el fuego y el impacto de EL PULSO se
  // pegan al buque que se ve, no al que estaria si no se estuviera yendo a pique
  LAST_BARGE = { bx, by: byF, uh, hullH, waterY, len: W * 0.82 * sc, sc, tilt: (fx && fx.tilt) || 0 };
  // SILUETA a contraluz (playtest 6/8): el buque va casi negro con luz de canto — cualquier
  // obstaculo (olivas y grises claros) se lee ENCIMA. La bruma de color queda solo para los
  // primeros metros; el alfa de arriba es el que manda la aparicion.
  const haze = ph === 0 ? 0.34 * (1 - f) * (1 - f) : 0;
  ctx.globalAlpha = 0.15 + 0.85 * dis;
  drawCascoDelBuque(objectiveShip, bx, W * 0.82 * sc, byF, uh, hullH, haze, fx);
  ctx.globalAlpha = 1;
  ctx.restore();
  // el banco de nubes va DESPUES del casco (lo tapa por la mitad) y ANTES de los enemigos, que
  // se dibujan mas tarde en el orquestador: oscuro sobre claro, cada cosa en su plano.
  // mismo reloj `dis` que la materializacion del casco: banco cerrado de lejos (0.8) que se
  // disipa en escalera hasta 0.1 — nunca a cero; lo que termina de tapar es el velo negro.
  // …pero NO EN EL PREMIO (`fx` solo llega durante la cinematica del PULSO). El banco existe para
  // que el buque APAREZCA de la bruma mientras te acercas; encima del blanco es niebla entre vos y
  // algo que tenes a doscientos metros. Y como escala con el buque, al sobrevolarlo (grow > 4) se
  // convertia en una pared gris que se comia la escena entera — el buque ardiendo, el mar y el
  // cielo, todo lavado del mismo gris.
  if (ph === 0 && !fx) drawShipClouds(bx, waterY, W * 0.82 * sc, uh, hullH, dis);
  // EL NOMBRE SE CALLA EN EL PULSO. Escrito sobre el buque cae justo donde la prueba pone la
  // eleccion de blanco (se vio volando el pasillo entero hasta la prueba, Q4): "HMS ARDENT"
  // encima del renglon del POLVORIN. El buque ya se presento en el briefing y en el pasillo; en
  // la prueba lo que hay que leer son las zonas.
  if (sc > NOMBRE_SC && S.state !== 'pulso' && !sinNombre) {   // ya cerca: nombre sobre el barco (con el A-4C de EL INVINCIBLE, no)
    nombreVisT = performance.now();
    etiqueta(buqueTx(objectiveShip), bx, by - uh * 4.6, P.warn, { z: 5, pie: by - uh * 3.4 });
    ctx.globalAlpha = 1;
  }
}

/** Mezcla dos hex (0 = a, 1 = b). Lo usa el telon para lavar el color del horizonte. */
function mixHex(c, to, k) {
  const A = parseInt(c.slice(1), 16), B = parseInt(to.slice(1), 16);
  const ch = sh => Math.round(((A >> sh) & 255) + (((B >> sh) & 255) - ((A >> sh) & 255)) * k);
  return '#' + (((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16)).slice(1);
}

// CORDON DE BRUMA del final del pasillo (ver VEIL_* en data/tuning.js). `d` es la densidad 0..1.
//
// No es la niebla de systems/fog.js (esa es un TRAMO jugable, con techo y rendija): esto es un
// TELON de guion. Tapa TODO —buque, obstaculos, horizonte— y del otro lado ya estas en el ARENA.
// Existe porque el ultimo tramo contra el buque era ilegible: el objetivo plantado adelante y los
// enemigos cruzandosele por delante (playtest 6/8). Se resuelve sacando la escena de la vista en
// vez de pelear el contraste — y de paso el corte al climax deja de ser un salto seco.
//
// Es lo UNICO del juego dibujado con gradientes y no con pixeles: no es un objeto, es aire.
export function drawVeil(d) {
  if (d <= 0) return;
  const a = Math.min(1, d) * VEIL_MAX;
  // COLOR: NEGRO (pedido 10/8, antes era el blanco del banco). El velo ya no es "entrar en la
  // nube": es la oscuridad tragandose el pasillo mientras la niebla se disipa — cierra en
  // paralelo a la escalera de opacidad de drawShipClouds y remata cubriendo la pantalla.
  const col = '#06090d';
  const hexA = (c, k) => c + Math.round(Math.max(0, Math.min(1, k)) * 255).toString(16).padStart(2, '0');
  // PARED: mas cerrada contra el horizonte y apenas mas liviana arriba y abajo — pero CUBRE la
  // pantalla entera al llegar al tope: el remate del cruce es un fundido a negro de verdad.
  const g = ctx.createLinearGradient(0, HOR - 70, 0, H + 50);
  g.addColorStop(0, hexA(col, a * 0.8));
  g.addColorStop(0.34, hexA(col, a));
  g.addColorStop(0.6, hexA(col, a));
  g.addColorStop(1, hexA(col, a * 0.72));
  ctx.fillStyle = g;
  ctx.fillRect(-80, -80, W + 160, H + 200);
  // JIRONES: bandas de bordes difusos que derivan con el avance y el paneo. Son las que lo hacen
  // leer como bruma VIVA y no como un fundido a color — sin esto parece un bug de opacidad.
  const drift = run.dist * 0.35 + cam.x * 6;
  for (let i = 0; i < 5; i++) {
    const y = HOR - 30 + i * 13 + Math.sin(run.t * 0.35 + i * 2.1) * 5;
    const wsp = W * (0.5 + (i % 3) * 0.22);
    const x = ((drift * (0.5 + i * 0.17) + i * 260) % (W + 2 * wsp)) - wsp;
    const gw = ctx.createLinearGradient(x, 0, x + wsp, 0);
    gw.addColorStop(0, hexA(col, 0));
    gw.addColorStop(0.5, hexA(col, a * 0.5));
    gw.addColorStop(1, hexA(col, 0));
    ctx.fillStyle = gw;
    ctx.fillRect(x, y, wsp, 14 + (i % 2) * 11);
  }
}

// MARCADOR de objetivo: una cuña roja sobre el horizonte que apunta a la columna del buque, para
// saber "hacia donde vamos" desde el arranque (mucho antes de que la barcaza asome). Si el objetivo
// quedo fuera de pantalla por el paneo, se pega al borde apuntando hacia el lado correcto.
export function drawObjectiveMarker(objectiveDist, info) {
  if (objectiveDist <= 0) return;
  // EL PULSO dibuja el MISMO buque que venia creciendo en el pasillo: la prueba pasa delante de
  // el, sin cambiar de escena. Si este estado no estuviera, el climax se quedaria sin blanco.
  if (S.state !== 'play' && S.state !== 'takeoff' && S.state !== 'pulso') return;
  // EN LOS AVIONES CON RADAR, LA CUÑA ES EL ECO (15/10, el autor: "la flecha que me marca el objetivo
  // apareceria unicamente cuando yo tiro el radar"): sin marca no hay cuña; con marca, azul, latiendo
  // mas fuerte el instante del eco y apagandose el ultimo par de segundos.
  const conRadar = radarP.tiene;
  // EL BLANCO DEL EXOCET, UBICADO (23/11, el autor: "una vez encontrado el objetivo debe marcarse en el horizonte la
  // flecha roja con el nombre del INVINCIBLE o del objetivo, y ahi recien te deja entrar al Pulso"): la marca del radar
  // pasa a ROJA y se QUEDA — ya no depende de que el radar este prendido
  const exo = !!(info && info.exo);
  if (conRadar && !exo && radarP.marcaT <= 0) return;
  const p = run.dist / objectiveDist;
  // se desvanece apenas la barcaza empieza a ser clara (~0.55): a partir de ahi el propio barco
  // es la referencia y el marcador solo taparia el puente.
  // (con radar la marca NO se apaga al acercarse: es la que te dice donde esta el blanco en la bruma —
  // se va recien encima del buque, donde ya no hace falta)
  const fade = exo ? (p < 0.97 ? 1 : 0) : conRadar ? Math.min(1, radarP.marcaT / 2) * (p < 0.97 ? 1 : 0)
    : p < 0.55 ? 1 : Math.max(0, 1 - (p - 0.55) / 0.12);
  if (fade <= 0) return;
  const tx = bargeCol(approachF(p));                    // misma columna que la barcaza objetivo
  const mx = Math.max(9, Math.min(W - 9, tx));          // pegado al borde si quedo afuera
  const off = tx < 9 ? -1 : tx > W - 9 ? 1 : 0;         // -1 izquierda, 1 derecha, 0 en pantalla
  const pulse = 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(run.t * 4));
  ctx.save();
  ctx.globalAlpha = fade * pulse;
  ctx.fillStyle = conRadar ? '#5ab4ff' : P.warn;
  // EL ECO: un destello azul que se abre en la columna del blanco, sobre el horizonte
  if (conRadar && radarP.ecoT >= 0 && radarP.ecoT < 0.6) {
    const k = radarP.ecoT / 0.6;
    ctx.save(); ctx.globalAlpha = (1 - k) * 0.9; ctx.strokeStyle = '#bfe2ff'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(mx, HOR - 1, 3 + k * 16, (3 + k * 16) * 0.42, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  // CON RADAR, EL CONTACTO SE ROTULA (15/10, el autor: "el radar debe marcarme a distancia donde esta el
  // enemigo con flechitas azules y nombres arriba, en este caso el del objetivo final")
  if (conRadar) { ctx.restore(); marcaRadar(mx, off, info && info.nombre, info && info.km != null ? info.km + ' km' : null, fade, exo ? EXO_COL : RADAR_COL); return; }
  if (off === 0) {
    const bob = Math.sin(run.t * 2) * 1.2, ty = HOR - 14 + bob;
    ctx.beginPath();                                    // cuña apuntando hacia abajo, al horizonte
    ctx.moveTo(mx, ty + 10); ctx.lineTo(mx - 5, ty); ctx.lineTo(mx + 5, ty); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = fade * pulse * 0.5;               // tallo tenue hasta la linea del horizonte
    ctx.fillRect(Math.round(mx) - 0.5, ty + 10, 1.5, HOR - (ty + 10));
  } else {                                              // flecha lateral pegada al borde
    const ay = HOR - 9, dir = off;
    ctx.beginPath();
    ctx.moveTo(mx + dir * 6, ay); ctx.lineTo(mx - dir * 3, ay - 6); ctx.lineTo(mx - dir * 3, ay + 6); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}



/** UN CONTACTO DEL RADAR PROPIO: la flechita azul que apunta al horizonte (o al borde, si quedo afuera)
 *  y arriba el NOMBRE, con la distancia debajo. Sirve para cualquier contacto — hoy el blanco final. */
// (los colores van en un juego: azul el contacto del radar, ROJO el blanco del Exocet ya ubicado)
const RADAR_COL = { base: '#5ab4ff', late: '#3f8fe0', claro: '#d6ecff', borde: '#08162b' };
const EXO_COL = { base: '#ff4a3a', late: '#d02a1e', claro: '#ffd9d3', borde: '#2b0806' };
function marcaRadar(mx, off, nombre, sub, a, col = RADAR_COL) {
  const RADAR_AZ = col.base, RADAR_AZ_CLARO = col.claro, RADAR_AZ_BORDE = col.borde;
  const late = Math.floor(performance.now() / 300) % 2 === 0;
  ctx.save();
  ctx.globalAlpha = a;
  const bob = Math.round(Math.sin(run.t * 2) * 1.2);
  let lx = mx, ly;
  ctx.lineJoin = 'round';
  if (off === 0) {
    const ty = HOR - 13 + bob;                          // la punta queda a 3 del horizonte
    ctx.beginPath(); ctx.moveTo(mx, ty + 9); ctx.lineTo(mx - 5, ty + 2); ctx.lineTo(mx - 2, ty + 2); ctx.lineTo(mx - 2, ty - 2);
    ctx.lineTo(mx + 2, ty - 2); ctx.lineTo(mx + 2, ty + 2); ctx.lineTo(mx + 5, ty + 2); ctx.closePath();
    ctx.strokeStyle = RADAR_AZ_BORDE; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = late ? RADAR_AZ : col.late; ctx.fill();
    ly = ty - 5;
  } else {                                              // pegada al borde, apuntando hacia el blanco
    const ay = HOR - 9 + bob, dir = off;
    ctx.beginPath(); ctx.moveTo(mx + dir * 6, ay); ctx.lineTo(mx - dir * 3, ay - 6); ctx.lineTo(mx - dir * 3, ay + 6); ctx.closePath();
    ctx.strokeStyle = RADAR_AZ_BORDE; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = RADAR_AZ; ctx.fill();
    lx = mx - dir * 4; ly = ay - 9;
  }
  // EL NOMBRE y la distancia, con contorno oscuro: se leen sobre el cielo claro y sobre la bruma
  ctx.textAlign = off < 0 ? 'left' : off > 0 ? 'right' : 'center';
  const tx = off < 0 ? 2 : off > 0 ? W - 2 : lx;
  ctx.lineWidth = 2.5; ctx.strokeStyle = RADAR_AZ_BORDE;
  if (nombre) {
    ctx.font = 'bold 7px monospace';
    ctx.strokeText(nombre, tx, ly - (sub ? 7 : 0)); ctx.fillStyle = RADAR_AZ_CLARO; ctx.fillText(nombre, tx, ly - (sub ? 7 : 0));
  }
  if (sub) {
    ctx.font = '6px monospace';
    ctx.strokeText(sub, tx, ly); ctx.fillStyle = RADAR_AZ; ctx.fillText(sub, tx, ly);
  }
  ctx.restore();
}

// ---------- OVERLAY DE HITBOXES (cfg.hitboxes, menu [M]) ----------
// Pinta en VERDE FLUOR la zona que realmente colisiona. Las medidas NO se copian: salen de
// core/hitbox.js, el mismo modulo que usa systems/collision.js para decidir el choque — por eso
// lo que se ve es exactamente lo que golpea.
const HB = '#39ff14';                 // verde fluor: no existe en la paleta del juego, no se confunde
const HB_PLANE = '#ff2fd0';           // el perfil del AVION va en magenta para distinguirlo
const HB_SOFT = '#14e0ff';            // zonas de daño NO letal (bandada, hongo) en celeste

/** Caja de mundo (centro x,y a profundidad z, semi-ejes hw/hh) pintada sobre la pantalla. */
function hbBox(x, y, z, hw, hh, col, alpha) {
  const s = proj(x, y, z);
  if (s.k <= 0) return;
  const w = hw * 2 * s.k, h = hh * 2 * s.k;
  ctx.globalAlpha = alpha === undefined ? 0.28 : alpha;
  px(s.x - w / 2, s.y - h / 2, w, h, col);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = col; ctx.lineWidth = 1;                 // contorno: deja ver el borde exacto
  ctx.strokeRect(Math.round(s.x - w / 2) + 0.5, Math.round(s.y - h / 2) + 0.5, Math.round(w), Math.round(h));
}

export function drawHitboxes() {
  for (const o of obstacles) {
    // hasta la profundidad de aparicion: si el overlay cortara antes (estaba en 200, de cuando el
    // spawn tambien era mas cerca) los bichos recien nacidos se dibujarian SIN caja, que es
    // exactamente la lectura que esta herramienta existe para desmentir
    if (o.z <= 1 || o.z > SPAWN_Z) continue;
    if (o.type === 'trench') continue;                       // decorado: no colisiona
    if (o.type === 'birds') { hbBox(o.x, o.y, o.z, 4.5, 2.6, HB_SOFT); continue; }
    if (o.type === 'boom') {                                 // hongo: daña por altura creciente
      const top = 9 + Math.min(1, o.boomT / 1.1) * 27;
      hbBox(o.x, top / 2, o.z, 10, top / 2, HB_SOFT); continue;
    }
    if (o.type === 'bomb') { hbBox(o.x, o.y, o.z, 2.2, 2.4, HB); continue; }
    if (o.type === 'airboom' || o.type === 'salpica' || o.type === 'chunk' || o.type === 'sec' || o.type === 'humo'
      || o.type === 'resto' || o.type === 'campo') continue;   // FX puros y decorado: no colisionan
    if (o.real) { for (const q of partes(o)) hbBox(q.x, q.oy, o.z, q.hw, q.hh, HB); continue; }
    const { hw, hh, oy } = hitbox(o);
    hbBox(o.x, oy, o.z, hw, hh, HB);
    // BARRIDO DEL CASCO: a ras del suelo lo vertical engancha aunque el centro no coincida.
    // Es la parte que mas sorprende al jugador, asi que se marca aparte y mas tenue.
    const reach = hullReach(o, hw);
    if (reach > 0) hbBox(o.x, HULL_Y / 2, o.z, reach, HULL_Y / 2, HB, 0.12);
  }
  // SOLDADOS: la caja llena es el CUERPO; el contorno tenue es el alcance real del atropello
  // (cuerpo + semi-envergadura del avion), que es lo que de verdad decide el impacto.
  const swp = planeBox(mvTight(run.mv)).pw;
  for (const sd of soldiers) {
    if (sd.dead || sd.z <= 1 || sd.z > 60) continue;
    const sgy = sd.gy || 0;
    hbBox(sd.x, sgy + SOLDIER.top / 2, sd.z, SOLDIER.hw + swp, SOLDIER.top / 2, HB, 0.08);
    hbBox(sd.x, sgy + SOLDIER.top / 2, sd.z, SOLDIER.hw, SOLDIER.top / 2, HB, 0.3);
  }
  // PERFIL DEL AVION: la otra mitad de cada choque. Sin esto el overlay solo cuenta la mitad.
  const { pw, ph } = planeBox(mvTight(run.mv));
  hbBox(plane.x, plane.y, PZ, pw, ph, HB_PLANE, 0.3);
}


// ---------- CARRIL DEL AVION (MODO CAMARA, cfg.devcam) ----------
// Marca en VERDE FLUOR la zona por la que viaja el avion, para ubicarlo desde una camara libre:
//   - los BORDES del corredor (x = ±FLY_X) sobre el piso, corriendo hacia el horizonte
//   - travesaños de profundidad cada 25 unidades, para leer distancias
//   - el MARCO a la profundidad del avion (z = PZ): la ventana real por la que pasa, del piso a
//     FLY_TOP — el techo de vuelo
//   - un tick sobre el marco a la altura ACTUAL del avion
// Todo se proyecta con proj(), asi que acompaña a la camara este donde este.
/** `soloCarril`: dibuja el marco de la zona de vuelo pero SIN la ayuda de teclas del modo camara.
 *  Lo pide el modo DIALOGOS del selector, que usa la maquinaria del modo camara para otra cosa —
 *  ahi las teclas de camara existen, pero no son lo que el jugador vino a hacer, y el renglon le
 *  compite a la caja de dialogo que es lo unico que hay que mirar. */
export function drawFlightLane(soloCarril) {
  const G = '#39ff14';
  ctx.strokeStyle = G; ctx.lineWidth = 1;
  // bordes del corredor sobre el piso
  ctx.globalAlpha = 0.75;
  for (const sgn of [-1, 1]) {
    const a = proj(sgn * FLY_X, 0, 5), b = proj(sgn * FLY_X, 0, 235);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  // travesaños de profundidad
  ctx.globalAlpha = 0.2;
  for (let z = 25; z <= 225; z += 25) {
    const l = proj(-FLY_X, 0, z), r = proj(FLY_X, 0, z);
    ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(r.x, r.y); ctx.stroke();
  }
  // marco a la profundidad del avion
  const bl = proj(-FLY_X, 0, PZ), br = proj(FLY_X, 0, PZ);
  const tl = proj(-FLY_X, FLY_TOP, PZ), tr = proj(FLY_X, FLY_TOP, PZ);
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(bl.x, bl.y); ctx.lineTo(br.x, br.y); ctx.lineTo(tr.x, tr.y); ctx.lineTo(tl.x, tl.y);
  ctx.closePath(); ctx.stroke();
  // tick a la altura actual del avion, sobre los dos lados del marco
  const pl2 = proj(-FLY_X, plane.y, PZ), pr2 = proj(FLY_X, plane.y, PZ);
  px(pl2.x - 3, pl2.y, 6, 1, G); px(pr2.x - 3, pr2.y, 6, 1, G);
  ctx.globalAlpha = 1;
  // ayuda de teclas (arriba, fuera del paso del HUD)
  ctx.font = '8px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = G;
  ctx.globalAlpha = 0.8;
  if (!soloCarril) ctx.fillText('CAM LIBRE   ↑↓ avanzar · ←→ lateral · R/F altura · SHIFT x4', W / 2, 14);
  ctx.globalAlpha = 1;
}


// ---------- RED DE RADAR (cfg.radarNet) ----------
// Hace VISIBLE el techo del corredor seguro: por encima de RADAR_ALT el radar te carga y empiezan
// las oleadas de misiles. Hasta ahora esa frontera era invisible — se aprendia muriendo.
//
// Se dibuja como una MALLA en perspectiva a la altura exacta de deteccion, con un BARRIDO que
// viaja desde el horizonte hacia la camara, como el haz que gira en una pantalla de radar. Es un
// plano horizontal, asi que en esta proyeccion se ve como un techo de rejilla sobre el avion.
//
// ANCLADA AL MUNDO: las lineas de profundidad se calculan contra run.dist, asi que la malla
// SCROLLEA con el terreno en vez de quedar pegada a la camara. Sin eso se leeria como una
// calcomania del HUD y no como algo que esta ahi afuera.
const NET_STEP = 24;        // separacion entre travesaños, en unidades de mundo
const NET_Z0 = 18, NET_Z1 = 232;
// VERDE, por pedido del autor (11/9), y EL MISMO VERDE que el radar del panel de alerta: son
// el mismo instrumento. Afuera, el tono medio (la malla solo se ve con RED DE RADAR: SIEMPRE);
// adentro, la punta encendida del barrido y latiendo. La diferencia sigue estando —brillo y
// pulso—, solo que ya no la dice el rojo.
const NET_AFUERA = RADAR_VERDE.cerca, NET_ADENTRO = RADAR_VERDE.punta;
const SWEEP_DUR = 2.6;      // segundos que tarda el barrido en recorrer la malla

// visibilidad animada de la red (modo AL ENTRAR): 0 = invisible, 1 = plena. Se interpola para que
// cruzar el techo la haga APARECER, no aparecer de golpe — un pop de una malla a pantalla completa
// se lee como un glitch.
let netVis = 0, netLastT = 0;

/** `techo` = la altura del radar AHORA. Llega por parametro y no de `RADAR_ALT` porque desde que
 *  existe EL FILO (PLAN_MISION_CINCO_FASES §11.1) el techo lo pone la FASE, y este archivo es
 *  render: no puede importar `systems/` para preguntarlo. Sin esto la malla se dibujaba catorce
 *  unidades por encima del peligro real y, con la opcion en su default (`radarNet: 1`, "solo al
 *  entrar"), directamente NO APARECIA: volabas pintado y el instrumento no decia nada. */
export function drawRadarNet(techo, forzar) {
  // EL PULSO dibuja el MISMO buque que venia creciendo en el pasillo: la prueba pasa delante de
  // el, sin cambiar de escena. Si este estado no estuviera, el climax se quedaria sin blanco.
  if (S.state !== 'play' && S.state !== 'takeoff' && S.state !== 'pulso') return;
  const A = techo === undefined ? RADAR_ALT : techo;
  hazA = A;
  // DENTRO de la zona: la malla se enciende y late. Es el mismo dato que la barra del HUD, pero
  // puesto donde el jugador esta mirando (el avion), no en un rincon.
  const inside = plane.y > A;
  const hz = pasoHaz(origenHaz(blancoHaz, PZ), run.t);   // de donde sale: del buque, adelante o ya atras (core/haz_radar.js, 25/12)
  // MODO 1 (AL ENTRAR, default): solo se ve estando dentro. MODO 2: siempre. …Y `forzar` (0..1), la
  // respiracion del ESCANEO al entrar a la zona de radar: se ve aunque no estes arriba (ver ESC_*).
  const want = Math.max(cfg.radarNet === 2 || inside ? 1 : 0, forzar || 0);
  // dt propio a partir del reloj del run: draw() no recibe dt, y usar un paso fijo ataria el
  // fundido a los fps. Se acota por si el run se reinicio (run.t vuelve a 0).
  const dt = Math.max(0, Math.min(0.05, run.t - netLastT)); netLastT = run.t;
  netVis += (want - netVis) * Math.min(1, dt * 7);
  if (netVis < 0.02) return;
  // APAGADO POR INCLINACION. Esta malla se lee como TECHO porque es un plano horizontal visto
  // desde abajo: los largueros fugan al horizonte y los dos bordes marcados son las paredes del
  // corredor. Con el mundo rolado esa lectura se cae — la rejilla pasa a ser una pared de lineas
  // cruzando el mar, y sus bordes, que derecho eran informacion, se leen como el
  // contorno de una chapa flotando. Deja de informar y pasa a ser ruido, asi que se funde.
  // No se pierde nada: el aviso RADAR, la barra de carga y la altura en rojo estan en el HUD,
  // que NO gira. Ver tiltFade en core/horizon.js — se mide la inclinacion que se VE, venga del
  // tonel, del giro libre o del banqueo.
  const lean = tiltFade(hzWorld());
  if (lean < 0.02) return;
  const pulse = (inside ? 0.8 + 0.2 * Math.abs(Math.sin(run.t * 6)) : 0.85) * netVis * lean;
  // NADA TRASPASA LA OLA GIGANTE (14/11, el autor: "el radar se ve por encima de la ola"): la malla termina
  // en su cara — lo de atras queda escondido detras de la pared
  let Z1 = NET_Z1;
  for (const g of gigVis) Z1 = Math.min(Z1, g.z - 1);
  if (Z1 > NET_Z0 + 2 && hz.k > 0.01) hazBuque(A, Z1, pulse * hz.k, inside, HAZ[hz.de]);   // (hundido: sin haz. Queda la linea de abajo, que dice cuando te ven)
  // LINEA DE UMBRAL a la profundidad del AVION: "por encima de esto, te ven". Es la lectura que
  // convierte la malla en informacion util y no en decoracion. Solo entra en pantalla cuando el
  // avion se acerca al techo — a PZ la escala es enorme (9.6 px por unidad) y lejos del umbral la
  // linea queda fuera del cuadro, que es justo cuando no hace falta.
  const y = proj(0, A, PZ).y;
  if (y > -4 && y < H + 4) {
    const px0 = proj(plane.x, A, PZ).x, q = ctx.createLinearGradient(0, 0, W, 0), m = Math.max(0.05, Math.min(0.95, px0 / W));
    q.addColorStop(0, 'rgba(141,255,154,0.12)'); q.addColorStop(m, 'rgba(141,255,154,1)'); q.addColorStop(1, 'rgba(141,255,154,0.12)');
    ctx.fillStyle = q; ctx.globalAlpha = pulse * 0.16; ctx.fillRect(0, y - 1.5, W, 3); ctx.globalAlpha = pulse * 0.9; ctx.fillRect(0, y - 0.3, W, 0.6);
    // la graduacion, clavada al mundo: al moverte de costado corre, y se lee que esa linea esta AHI y no en el vidrio
    ctx.globalAlpha = pulse * 0.7;
    for (let x = -120; x <= 120; x += 4) { const p = proj(x, A, PZ); if (p.x > 0 && p.x < W) ctx.fillRect(p.x - 0.25, y, 0.5, x % 20 === 0 ? 4 : 1.8); }
  }
  ctx.globalAlpha = 1;
}

// EL HAZ DEL BUQUE (23/12/2026, el autor: "[mejorá] los efectos radar, tanto del buque como el amigo, y el que lanza el superetendard"). Antes era una
// rejilla de cuadrados que no salia de ningun lado. Ahora sale del BUQUE, que esta al fondo del pasillo: los anillos de distancia nacen en el, los
// rayos se abren hacia vos y el haz de la antena barre de lado a lado dejando su estela, como en una pantalla de radar tirada a la altura del techo.
// Los anillos siguen CLAVADOS AL MUNDO (corren con run.dist). Que barra es la firma del radar que TE BUSCA; el tuyo y el amigo son ondas que salen.
const HAZ_N = 12;
// (25/12: pasado el buque sale de ATRAS y se abre hacia adelante — `V`, core/haz_radar.js. `r0` = el borde del fondo, `r1` = el de aca)
function hazBuque(A, Z1, pulse, inside, V) {
  const HAZ_ANG = V.ang, HAZ_ESTELA = V.ang * 0.5, HAZ_RAYOS = V.ang * 0.1, atras = V.s > 0, X0 = atras ? plane.x : 0;
  /** Un punto del techo: a R metros de la antena, con rumbo `th` (0 = derecho hacia vos, o hacia donde escapas). */
  const enHaz = (A, th, R) => proj(X0 + Math.sin(th) * R, A, V.zc + V.s * Math.cos(th) * R);
  const r0 = th => Math.abs(V.zc - Z1) / Math.cos(th), r1 = th => Math.abs(V.zc - V.z0) / Math.cos(th);
  const vuelta = run.t / SWEEP_DUR, ida = Math.floor(vuelta) % 2 === 0, f = vuelta % 1, sent = ida ? 1 : -1, tb = sent * (f * 2 - 1) * (HAZ_ANG + HAZ_ESTELA * 0.5);
  ctx.save(); ctx.lineCap = 'butt';
  // EL PLANO: apenas un velo, mas cargado hacia el horizonte
  const yl = proj(0, A, Z1).y, yc = proj(0, A, V.z0).y, q = ctx.createLinearGradient(0, yl, 0, yc);
  // (la que se aleja se pierde a lo lejos: con el borde seco quedaba un trapecio cortado contra el mar)
  const tinta = c => { if (!atras) return c; const g = ctx.createLinearGradient(0, yl, 0, yc); g.addColorStop(0, c + '00'); g.addColorStop(0.05, c + '66'); g.addColorStop(0.2, c); return g; };
  q.addColorStop(0, atras ? 'rgba(63,174,82,0)' : 'rgba(63,174,82,0.34)'); q.addColorStop(0.25, 'rgba(63,174,82,0.12)'); q.addColorStop(1, atras ? 'rgba(63,174,82,0.30)' : 'rgba(63,174,82,0.03)');
  const cuna = (a, b) => { const p = enHaz(A, a, r0(a)), u = enHaz(A, b, r0(b)), v = enHaz(A, b, r1(b)), w = enHaz(A, a, r1(a)); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(u.x, u.y); ctx.lineTo(v.x, v.y); ctx.lineTo(w.x, w.y); ctx.closePath(); };
  ctx.globalAlpha = pulse * (inside ? 1 : 0.6); ctx.fillStyle = q; cuna(-HAZ_ANG, HAZ_ANG); ctx.fill();
  // LOS ANILLOS de distancia y LOS RAYOS, finos: la luz se la da el haz al pasar
  ctx.strokeStyle = tinta(RADAR_VERDE.eje); ctx.lineWidth = 0.7;
  const off = ((run.dist % NET_STEP) + NET_STEP) % NET_STEP;
  const Ra = atras ? 0 : V.zc - Z1, Rb = atras ? (Z1 - V.zc) / Math.cos(HAZ_ANG) : V.zc - NET_Z0, fase = atras ? NET_STEP - off : off;
  for (let R = Math.ceil((Ra - fase) / NET_STEP) * NET_STEP + fase; R < Rb; R += NET_STEP) {
    ctx.globalAlpha = pulse * (atras ? 0.85 - 0.5 * R / Rb : 0.35 + 0.5 * R / V.zc); ctx.beginPath(); let hay = false;
    for (let th = -HAZ_ANG; th <= HAZ_ANG + 1e-6; th += HAZ_ANG / 14) { if (R < Math.min(r0(th), r1(th)) || R > Math.max(r0(th), r1(th))) { hay = false; continue; } const p = enHaz(A, th, R); if (hay) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); hay = true; }
    ctx.stroke();
  }
  ctx.globalAlpha = pulse * 0.42; ctx.beginPath();
  for (let i = -10; i <= 10; i++) { const th = i * HAZ_RAYOS, a = enHaz(A, th, r0(th)), b = enHaz(A, th, r1(th)); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
  ctx.stroke();
  // EL HAZ: la estela en gajos que se apagan hacia atras, y el filo encendido
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = tinta(NET_AFUERA);
  for (let i = 0; i < HAZ_N; i++) {
    const a = Math.max(-HAZ_ANG, Math.min(HAZ_ANG, tb - sent * i / HAZ_N * HAZ_ESTELA)), b = Math.max(-HAZ_ANG, Math.min(HAZ_ANG, tb - sent * (i + 1) / HAZ_N * HAZ_ESTELA));
    if (Math.abs(a - b) < 1e-4) continue;
    ctx.globalAlpha = pulse * 0.5 * Math.pow(1 - i / HAZ_N, 1.5); cuna(a, b); ctx.fill();
  }
  if (Math.abs(tb) < HAZ_ANG) {
    const a = enHaz(A, tb, r0(tb)), b = enHaz(A, tb, r1(tb));
    for (const [w, al, c] of [[4, 0.16, NET_AFUERA], [1.8, 0.4, NET_AFUERA], [0.7, 0.95, NET_ADENTRO]]) { ctx.globalAlpha = pulse * al; ctx.lineWidth = w; ctx.strokeStyle = tinta(c); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  }
  // DE DONDE SALE: la antena, un punto de luz en el fondo
  const s = proj(X0, A, atras ? V.z0 : Z1), g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 16), gol = 0.55 + 0.45 * Math.max(0, 1 - Math.abs(tb) * 6);
  g.addColorStop(0, 'rgba(200,255,205,0.9)'); g.addColorStop(0.18, 'rgba(95,208,110,0.45)'); g.addColorStop(1, 'rgba(63,174,82,0)');
  if (atras || Z1 === NET_Z1) { ctx.globalAlpha = pulse * gol; ctx.fillStyle = g; ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1, 0.4); ctx.translate(-s.x, -s.y); ctx.fillRect(s.x - 16, s.y - 16, 32, 32); ctx.restore(); }
  // TE TOCO: cuando el haz pasa por tu rumbo y estas arriba, el eco vuelve de vos
  if (inside) {
    const mio = Math.atan2(plane.x - X0, Math.abs(V.zc - PZ)), dt = (tb - mio) * sent / (2 * (HAZ_ANG + HAZ_ESTELA * 0.5)) * SWEEP_DUR;
    if (dt >= 0 && dt < 0.7) { const u = dt / 0.7, c = proj(plane.x, A, PZ), r = 8 + 46 * (1 - (1 - u) * (1 - u)); ctx.strokeStyle = NET_ADENTRO; ctx.lineWidth = 1.2 * (1 - u) + 0.3; ctx.globalAlpha = pulse * (1 - u) * 0.9; ctx.beginPath(); ctx.ellipse(c.x, c.y, r, r * 0.2, 0, 0, Math.PI * 2); ctx.stroke(); }
  }
  ctx.restore();
}

// ---------- LA VISION DEL RADAR ----------
// Mientras el radar te ve, la ESCENA se ve como en su pantalla: verde de fosforo, casi monocroma,
// con las lineas de un tubo. Pedido del autor (11/9): "como si se estuviese dentro de la vision del
// radar". SOLO LA ESCENA: game.js lo llama despues del mundo y antes del HUD, en el mismo escalon
// que el tinte frio del MOMENTUM — los instrumentos conservan sus colores, que son informacion.
//
// ES UN SEPIA VERDE Y NO UN VELO: el modo de mezcla 'color' conserva la LUZ de cada pixel y le
// cambia solo el tono, asi que el mar, las olas y los obstaculos se leen igual de bien. Lo que se
// pierde es el color, que es justamente la sensacion de estar mirando por el radar.
//
// CRECE CON LA CARGA: entrar ya tiñe, y a medida que la barra del radar se llena el verde gana.
// No llega a monocromo pleno a proposito: el rojo de un misil tiene que seguir asomando.
const TINTE_BASE = 0.35, TINTE_CARGA = 0.25;   // mezcla al entrar, y lo que le suma la barra llena
let tinteVis = 0, tinteLastT = 0;

// ---------- EL ESCANEO: ENTRAR AL RADAR SE VE ----------
// Pedido del autor (26/9/2026): "cuando se activa el radar quiero que pase una linea vertical en
// toda la pantalla que vaya coloreando la pantalla de izquierda a derecha con el velo verde que tiene
// el radar, como dandonos a entender que nos esta escaneando. Primero eso, y luego mostramos el
// radar 1 o 2 segundos aunque no estemos por encima, haciendolo respirar. Y luego desaparece."
//
// Hasta hoy cruzar el horizonte de radar era un cartel y nada mas, y el techo que desde ese momento
// existe solo se veia al pisarlo. Es el momento en que el vuelo se parte en dos — de aca en mas
// asomarse cuesta—, y se lo cuenta el mismo instrumento que despues te va a cazar:
//   BARRE   la linea cruza la pantalla y deja detras EL VELO de la vision del radar (el mismo
//           verde de fosforo y las mismas lineas de tubo que `drawRadarTinte`): te acaban de mirar.
//   VELO    el velo se retira. No se queda: nadie te esta viendo todavia, solo te barrieron.
//   RED     la red del horizonte aparece donde esta el techo, respira UNA vez y se va. Es la
//           leccion: "esto que acaba de pasar vive ahi arriba".
// El reloj lo lleva game.js (el render no tiene dt) y llega como `t`, segundos desde el cruce.
export const ESC_BARRE = 1.1, ESC_VELO = 0.5, ESC_RED = 1.8;
export const ESC_TOTAL = ESC_BARRE + ESC_RED;

/** Cuanto hay que FORZAR la red del horizonte a los `t` segundos del escaneo (0..1): una sola
 *  respiracion, que sube y baja. Va aparte de `drawRadarEscaneo` porque la red se dibuja ANTES,
 *  en el pase del mundo, y el barrido despues, en el escalon del velo. */
export function escaneoRed(t) {
  if (!(t >= ESC_BARRE) || t > ESC_TOTAL) return 0;
  return Math.sin(Math.PI * (t - ESC_BARRE) / ESC_RED);
}

/** EL BARRIDO, en el mismo escalon que el velo del radar: encima de la escena y debajo del HUD
 *  —los instrumentos conservan sus colores, que son informacion. */
export function drawRadarEscaneo(t) {
  if (!(t >= 0) || t > ESC_BARRE + ESC_VELO) return;
  const xL = Math.round(W * Math.min(1, t / ESC_BARRE));
  // EL VELO detras de la linea, y cuando la linea termina, se retira entero
  const a = TINTE_BASE * (t > ESC_BARRE ? 1 - (t - ESC_BARRE) / ESC_VELO : 1);
  if (xL > 0 && a > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = 'color';
    ctx.globalAlpha = a;
    ctx.fillStyle = RADAR_VERDE.cerca;
    ctx.fillRect(0, 0, xL, H);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = a * 0.12;
    ctx.fillStyle = '#000';
    for (let y = 0; y < H; y += 2) ctx.fillRect(0, y, xL, 1);
    ctx.restore();
  }
  // LA LINEA, mientras barre: el frente encendido y una estela corta que se apaga hacia atras,
  // como el haz de una pantalla de radar
  if (t < ESC_BARRE) {
    // (23/12: la estela, un degrade largo y sumado en vez de seis franjas; y el filo con su resplandor)
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const L = 78, q = ctx.createLinearGradient(xL - L, 0, xL, 0);
    q.addColorStop(0, 'rgba(63,174,82,0)'); q.addColorStop(0.7, 'rgba(63,174,82,0.14)'); q.addColorStop(1, 'rgba(95,208,110,0.5)');
    ctx.fillStyle = q; ctx.fillRect(xL - L, 0, L, H);
    const d = ctx.createLinearGradient(xL, 0, xL + 10, 0); d.addColorStop(0, 'rgba(95,208,110,0.35)'); d.addColorStop(1, 'rgba(95,208,110,0)');
    ctx.fillStyle = d; ctx.fillRect(xL, 0, 10, H);
    // los ecos: lo que el haz acaba de tocar queda encendido un momento
    ctx.fillStyle = RADAR_VERDE.punta;
    for (let i = 0; i < 26; i++) { const ex = (i * 97.3 + 31) % W, ey = HOR - 26 + (i * 53.7) % (H - HOR - 40), u = (xL - ex) / 90; if (u < 0 || u > 1) continue; ctx.globalAlpha = 0.75 * (1 - u) * (1 - u); const r = 1 + (i % 3) * 0.5; ctx.fillRect(ex - r * 1.6, ey - r / 2, r * 3.2, r); }
    ctx.globalAlpha = 0.95; ctx.fillRect(xL - 1, 0, 1.2, H);
    ctx.restore();
  }
}

export function drawRadarTinte(techo) {
  const A = techo === undefined ? RADAR_ALT : techo;
  const want = S.state === 'play' && plane.y > A ? 1 : 0;
  // entra y sale fundido, con el mismo reloj que la red: un salto de color a pantalla completa
  // se lee como un corte de camara, no como algo que te esta pasando
  const dt = Math.max(0, Math.min(0.05, run.t - tinteLastT)); tinteLastT = run.t;
  tinteVis += (want - tinteVis) * Math.min(1, dt * 5);
  if (tinteVis < 0.02) return;
  const a = tinteVis * (TINTE_BASE + TINTE_CARGA * Math.max(0, Math.min(1, run.detection)));
  // EN EL MARCO, NO EN TODA LA PANTALLA (ver RADAR_MARCO_* en data/tuning.js). El verde va con una
  // elipse que deja el centro limpio: se arma en un espacio estirado (scale(1, H/W)) para que un
  // circulo cubra el cuadro de 16:9 como una elipse.
  ctx.save();
  ctx.globalCompositeOperation = 'color';
  ctx.globalAlpha = a;
  ctx.translate(W / 2, H / 2); ctx.scale(1, H / W);
  ctx.fillStyle = mascaraMarco(ctx, RADAR_VERDE.cerca);
  ctx.fillRect(-W / 2, -W / 2, W, W);
  ctx.restore();
  // las lineas del tubo, una cada dos filas: son lo que dice "pantalla" y no "filtro". Ahora solo
  // en el marco, como el verde — sobre el centro eran rayas finas cruzando justo lo que se mira.
  ctx.save();
  ctx.globalAlpha = a * RADAR_MARCO_LINEAS;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(lineasMarco(), 0, 0, W, H);
  ctx.restore();
}

/** El degrade del marco del radar: transparente adentro de LIBRE, entero desde LLENO. En el
 *  espacio estirado de drawRadarTinte (centro en 0,0, radio W/2 = el borde del cuadro). */
function mascaraMarco(c, color) {
  const R = W / 2;
  const g = c.createRadialGradient(0, 0, R * RADAR_MARCO_LIBRE, 0, 0, Math.max(R * RADAR_MARCO_LIBRE + 0.01, R * RADAR_MARCO_LLENO));
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, color);
  return g;
}

/** Las lineas del tubo YA ENMASCARADAS por el marco, armadas UNA vez: son siempre las mismas, y
 *  dibujar 135 rectangulos y una mascara por cuadro seria tirar trabajo. */
let lineasCache = null;
function lineasMarco() {
  if (lineasCache) return lineasCache;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1);
  g.globalCompositeOperation = 'destination-in';
  g.translate(W / 2, H / 2); g.scale(1, H / W);
  g.fillStyle = mascaraMarco(g, 'rgba(0,0,0,1)');
  g.fillRect(-W / 2, -W / 2, W, W);
  lineasCache = c;
  return c;
}

/** EL CAMPO DEL PASILLO SOBRE LAS ISLAS (21/11, el autor con una captura del pasillo de tierra: "tiene que haber esto
 *  tambien en isla / arena") — los matojos, las piedras y los manchones de pasto seco de `drawLand`, puestos sobre el
 *  relieve 3D del mapa real. La grilla es del MAPA (no del carril, que gira con el avion: el pasto se correria al virar),
 *  cada cosa a la altura de su suelo y TAPADA por las lomas que tenga adelante (tres muestras de la linea de vista).
 *  Lo pone systems/islas/islas.js en `geoExterna.campo` ({ x, z, yaw, g, pz, h }); se dibuja despues del blit 3D. */
const CAMPO = { SP: 3, LEJOS: 105, ALTO_MAX: 110, MANCHA: 8 };
const _campo = [];
export function drawCampoIslas() {
  const C = geoExterna.on && geoExterna.campo;
  if (!C || !C.h || cam.y > CAMPO.ALTO_MAX) return;
  refreshGround();
  const sy = Math.sin(C.yaw), cy = Math.cos(C.yaw);
  // lo que se ve: un trapecio adelante (camZ 2..LEJOS, de costado lo que tapa la pantalla); su caja en el mapa
  const half = d => (W / 2 + 24) * d / F;
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const [cz, l] of [[2, -half(2)], [2, half(2)], [CAMPO.LEJOS, -half(CAMPO.LEJOS)], [CAMPO.LEJOS, half(CAMPO.LEJOS)]]) {
    const d = cz - C.pz, l2 = l + cam.x - plane.x, X = C.x + sy * d + cy * l2, Z = C.z - cy * d + sy * l2;
    x0 = Math.min(x0, X); x1 = Math.max(x1, X); z0 = Math.min(z0, Z); z1 = Math.max(z1, Z);
  }
  // del mapa al carril: profundidad desde la camara y costado
  const aCarril = (X, Z) => { const dx = X - C.x, dz = Z - C.z; return [cy * dx + sy * dz + plane.x, sy * dx - cy * dz + C.pz]; };
  const aMapa = (x, cz) => { const d = cz - C.pz, l = x - plane.x; return [C.x + sy * d + cy * l, C.z - cy * d + sy * l]; };
  // ¿lo tapa una loma? tres puntos de la linea de vista, contra el suelo de abajo
  const tapado = (x, y, cz) => {
    for (const t of [0.35, 0.6, 0.85]) {
      const [X, Z] = aMapa(cam.x + (x - cam.x) * t, cz * t);
      if (C.h(X, Z) - C.g > cam.y + (y - cam.y) * t + 0.4) return true;
    }
    return false;
  };
  const climaP = climaDe(cfg), quieto = (PASTO_LEAN[climaP] || 0) === 0;
  const L = _campo; L.length = 0;
  const S = CAMPO.SP;
  for (let X = Math.floor(x0 / S) * S; X <= x1; X += S) for (let Z = Math.floor(z0 / S) * S; Z <= z1; Z += S) {
    const ix = Math.round(X / S), iz = Math.round(Z / S), h1 = hash2(ix, iz);
    if (h1 < 0.55) continue;                                               // disperso, como el pasillo
    const h2 = hash2(ix + 1013, iz - 271), h3 = hash2(ix - 577, iz + 977);
    const jx = X + (h2 - 0.5) * S * 1.7, jz = Z + (h3 - 0.5) * S * 1.7;
    const [x, cz] = aCarril(jx, jz);
    if (cz < 2.5 || cz > CAMPO.LEJOS) continue;
    if (C.pista && C.pista(jx, jz)) continue;                             // la pista de la BAM Malvinas, limpia (23/11)
    const g = C.h(jx, jz);
    if (g < 0.5) continue;                                                 // agua o la orilla misma
    const y = g - C.g, s = proj(x, y, cz);
    if (s.x < -6 || s.x > W + 6 || s.y < HOR - 40 || s.y > H + 4) continue;
    if (tapado(x, y, cz)) continue;
    L.push({ cz, s, k: F / cz, h1, h2, h3, jx, jz });
  }
  // los MANCHONES (pasto seco, murtilla, turba pelada), antes que el pasto
  const base = hex2rgb(theme.land.near);
  const M = CAMPO.MANCHA;
  for (let X = Math.floor(x0 / M) * M; X <= x1; X += M) for (let Z = Math.floor(z0 / M) * M; Z <= z1; Z += M) {
    const ix = Math.round(X / M), iz = Math.round(Z / M), h1 = hash2(ix * 7 + 3, iz * 5 - 11);
    if (h1 < 0.62) continue;
    const h2 = hash2(ix - 41, iz + 97), h3 = hash2(ix + 13, iz * 3 + 7);
    const jx = X + (h2 - 0.5) * M, jz = Z + (h3 - 0.5) * M, [x, cz] = aCarril(jx, jz);
    if (cz < 4 || cz > CAMPO.LEJOS * 0.85) continue;
    const g = C.h(jx, jz);
    if (g < 0.5) continue;
    const y = g - C.g, c = proj(x, y, cz);
    if (c.x < -60 || c.x > W + 60 || c.y < HOR - 40 || c.y > H + 10 || tapado(x, y, cz)) continue;
    const R = 1.4 + h2 * 2.2, rx = R * F / cz, ry = Math.max(1, rx * Math.min(0.5, Math.max(0.12, (cam.y - y) / cz)));
    const t = MANCHA_TONOS[(h3 * MANCHA_TONOS.length) | 0];
    const col = 'rgb(' + [0, 1, 2].map(i => Math.round(base[i] + (t[i] - base[i]) * t[3])).join(',') + ')';
    ctx.globalAlpha = Math.min(1, cz / 14) * (0.35 + h1 * 0.25) * (1 - cz / CAMPO.LEJOS);
    const gr = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, rx);
    gr.addColorStop(0, col); gr.addColorStop(0.6, col); gr.addColorStop(1, col.replace('rgb(', 'rgba(').replace(')', ',0)'));
    ctx.save(); ctx.translate(c.x, c.y); ctx.scale(1, ry / Math.max(0.5, rx)); ctx.translate(-c.x, -c.y);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(c.x, c.y, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  ctx.globalAlpha = 1;
  // EL PASTO Y LAS PIEDRAS, de lejos a cerca (lo de adelante tapa a lo de atras)
  L.sort((a, b) => b.cz - a.cz);
  for (const m of L) {
    const { s, k, h1, h2, h3, cz } = m;
    const fade = Math.min(1, (cz - 3) / 9) * (1 - (cz / CAMPO.LEJOS) * 0.8);
    if (fade <= 0.03) continue;
    ctx.globalAlpha = fade * 0.85;
    if (h1 > 0.94) {                                                       // la piedra (la cuarcita horneada)
      if (!veg.piedras(s.x, s.y, k * 2.2, h2)) {
        const w = Math.max(1, k * 0.75), hh = Math.max(1, k * 0.55);
        px(s.x - w / 2, s.y - hh, w, hh, theme.land.rock);
        px(s.x - w / 2, s.y - hh, w, Math.max(1, hh * 0.4), '#6b6552');
      }
      continue;
    }
    const ci = (h3 * TUFTS.length) | 0;
    const lean = quieto ? 0 : pastoLean(m.jx, m.jz, run.t, climaP);
    if (k > 2.5 && veg.matojo(s.x, s.y, k * (0.65 + h2 * 0.6) * 2.3, h2, lean, TUFT_TIP[ci])) continue;
    const w = Math.max(1, k * 0.55), hh = Math.max(1, k * (0.65 + h2 * 0.6) * (1 - PASTO_ACOSTAR * lean));
    const bx = s.x - w / 2, by = s.y - hh, dx = lean * hh, hB = hh * 0.5;
    px(bx, s.y - hB, w, hB, TUFTS[ci]);
    px(bx + dx * 0.5, by, w, hh - hB + 1, TUFTS[ci]);
    px(bx + dx, by, w, Math.max(1, hh * 0.4), TUFT_TIP[ci]);
  }
  ctx.globalAlpha = 1;
}

// LA EYECCION QUE SE NOTA (17/12, el autor via DEMO: "hacer algunas cositas para que se note un poco mas"): sobre el
// paracaidas del piloto propio (`o.arg`: todos los caminos — el dado del derribo, Q+E en la caida, a pedido, sin
// combustible), en coordenadas de la pieza y a su escala `kk`: el FOGONAZO del cohete del asiento y su ESTELA de humo
// hacia abajo (por donde vino), y LA CUPULA del avion —el vidrio— que salta para un costado dando vueltas. Solo dibujo.
const EYEC_SE_NOTE = { FUEGO: 0.4, HUMO: 1.4, CUPULA: 0.9, TIRON: 0.5, TIRON_K: 0.35 };
function eyeccionSeNote(t, kk, o) {
  const E = EYEC_SE_NOTE, u = Math.max(1, kk * 0.18);
  // la estela: bocanadas grises que se abren y se apagan, en fila debajo del asiento
  if (t < E.HUMO) {
    for (let i = 1; i <= 6; i++) {
      const edad = t - i * 0.05; if (edad < 0) continue;
      const al = Math.max(0, 0.55 * (1 - t / E.HUMO) * (1 - i / 7));
      const rr = u * (1.6 + i * 0.5 + edad * 3);
      ctx.globalAlpha = al; ctx.fillStyle = i < 2 ? '#d9d4c8' : '#9a9a94';
      ctx.beginPath(); ctx.arc((Math.sin(i * 2.1 + (o.ph || 0)) * u), i * u * 3.2, rr, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // el fogonazo: una lengua blanca y naranja que sale de abajo del asiento y se achica
  if (t < E.FUEGO) {
    const f = 1 - t / E.FUEGO, l = u * 9 * f * (0.8 + 0.2 * Math.sin(t * 90));
    ctx.fillStyle = '#ff9a2e'; ctx.fillRect(Math.round(-u * 1.2), Math.round(u), Math.max(2, Math.round(u * 2.4)), Math.max(2, Math.round(l)));
    ctx.fillStyle = '#fff4c2'; ctx.fillRect(Math.round(-u * 0.6), Math.round(u), Math.max(1, Math.round(u * 1.2)), Math.max(1, Math.round(l * 0.55)));
    if (t < 0.08) { ctx.globalAlpha = 0.8 * (1 - t / 0.08); ctx.fillStyle = '#fffbe6'; ctx.beginPath(); ctx.arc(0, u * 2, u * 7, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1; }
  }
  // la cupula: sale primero (arriba), se va para el costado contrario a la deriva del piloto y cae girando
  if (t < E.CUPULA) {
    const lado = (o.vx || 0) > 0 ? -1 : 1, cx = lado * u * 26 * t, cy = -u * 18 * t + u * 34 * t * t;
    ctx.save(); ctx.translate(Math.round(cx), Math.round(cy)); ctx.rotate(lado * t * 9);
    ctx.globalAlpha = Math.min(1, 3 * (E.CUPULA - t));
    ctx.fillStyle = '#9fd4e6'; ctx.fillRect(Math.round(-u * 3), Math.round(-u), Math.round(u * 6), Math.max(2, Math.round(u * 2)));
    ctx.fillStyle = '#e9f7fb'; ctx.fillRect(Math.round(-u * 2), Math.round(-u), Math.round(u * 2.5), Math.max(1, Math.round(u * 0.7)));
    ctx.fillStyle = '#3a4038'; ctx.fillRect(Math.round(-u * 3), Math.round(u * 0.6), Math.round(u * 6), Math.max(1, Math.round(u * 0.5)));
    ctx.restore(); ctx.globalAlpha = 1;
  }
}
