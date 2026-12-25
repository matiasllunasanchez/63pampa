// HUD: la capa de instrumentos y avisos sobre el vuelo, mas la cuenta regresiva del despegue.
//
// Escuadron, ruta del objetivo (con su kilometraje adentro), velocidad, altura, radar, viento,
// multiplicador, combustible, calor del canon, misiles, la palanca de gas y los dos rieles de
// racha. Va SIN el zoom de camara (el orquestador lo restaura antes de llamar aca).
//
// Lee el estado de vuelo de los stores (run, plane). Lo que es de MISION/menu (best, gameMode,
// objectiveDist, objectiveShip, goalKind) vive en game.js y entra por parametro, igual que las
// otras pantallas (render/screens.js, render/menus.js).

import { crearChispazos } from '../core/chispazo.js';
import { cajaNueva } from './aviones_nuevos.js';
import { drawChispazos, manchaLuz, golpeLuz } from './chispazo.js';
import { ctx, px, DW as W, DH as H, PZ, U, SC, SC_BASE, avisoFont, uiFont, labelFont, filaFont, menuFont } from './ctx.js';
import { enCabina } from '../core/cabina.js';
import { CABINA_ANCLAS } from '../data/cabina_anclas.js';
/** LA PLACA, ADENTRO DEL TABLERO (22/12, el autor: "los indicadores esten DENTRO del avion"): en primera persona, lo que `fn`
 *  dibuja en la caja (x, y, w, h) del HUD se achica hasta entrar en la ventana `id` de la cabina (data/cabina_anclas.js).
 *  `parte` = que tramo de la ventana usa ([0, 0.5] la mitad izquierda); `corta` = recortar lo que se pase. Afuera, `fn` y nada mas. */
export function enPanel(id, x, y, w, h, fn, parte = null, corta = true) {
  let a = enCabina() ? CABINA_ANCLAS[id] : null;
  if (!a) return fn();
  if (a.length === 3) a = [a[0] - a[2], a[1] - a[2], a[0] + a[2], a[1] + a[2]];
  if (parte) a = [a[0] + (a[2] - a[0]) * parte[0], a[1], a[0] + (a[2] - a[0]) * parte[1], a[3]];
  const k = Math.min((a[2] - a[0]) / U / w, (a[3] - a[1]) / U / h) * 0.97;
  ctx.save();
  if (corta) { ctx.beginPath(); ctx.rect(a[0] / U, a[1] / U, (a[2] - a[0]) / U, (a[3] - a[1]) / U); ctx.clip(); }
  ctx.translate((a[0] + a[2]) / 2 / U, (a[1] + a[3]) / 2 / U); ctx.scale(k, k); ctx.translate(-(x + w / 2), -(y + h / 2));
  const np = placas.length, v = { x: a[0] / U, y: a[1] / U, w: (a[2] - a[0]) / U, h: (a[3] - a[1]) / U };
  try { return fn(); } finally {
    ctx.restore();
    // (sus cajas, donde SE VEN: ya achicadas; `ventana` la mira tools/hud_matriz.mjs)
    const lleva = c => ({ x: v.x + v.w / 2 + (c.x - x - w / 2) * k, y: v.y + v.h / 2 + (c.y - y - h / 2) * k, w: c.w * k, h: c.h * k, ventana: v });
    for (const c of placas.slice(np)) Object.assign(c, lleva(c));
    if (id === 'piloto' && cajaPiloto) cajaPiloto.panel = lleva({ x: cajaPiloto.x, y: cajaPiloto.y, w: cajaPiloto.lado, h: cajaPiloto.alto });
  }
}
import { drawManos } from './cabina.js';
import * as glifos from './glifos.js';
import { barraCaja, sectorZona, agujaToque, logoLetras, logoRoto, logoPie, palabraLogo, ORO, ORO_CLARO } from './pulsoRas.js';
const GLIFO_H = 9;
const FILA_H = 17;   // (22/11, el autor: "agrandemos la zona negra para que la flecha del stick se vea": la flecha sale 2 px por arriba y abajo de la perilla)   // el alto de un cartel con mando: una sola fila (mando · texto · cuenta)   // el alto de la fila de mandos dibujados de un cartel (render/glifos.js)
const GLIFO_CUENTA = '4px monospace';   // (sin uso desde el 30/11: la cuenta va abajo, ver CUENTA_PX)
// LA CUENTA DE LA CONSIGNA (30/11, el autor: "las cantidades son MUY chicas… centradas debajo del texto principal en blanco
// y verde… y mas grandes"): un renglon propio, centrado; lo hecho y la barra en blanco, el total en verde; cumplida, verde
const CUENTA_PX = 8, CUENTA_H = 10, CUENTA_VERDE = '#8fd16a';
import { cartelesAhora, cartel } from '../core/cartel.js';
import { avisoDe } from '../core/aviso.js';
import { TONOS } from '../data/avisos.js';
import { tituloLogo, anchoTitulo } from './estilo.js';
import * as chapaRota from './chapa_rota.js';   // (24/12: los avisos de fallas)
import { cajaMuerte } from '../data/derrotas.js';   // (16/12: la causa corta del avion perdido; 17/12: en dos partes)
import { plane, cfg, S } from '../core/state.js';
import { fuerzaUI, azarUI, puntoUI } from './temblor.js';
import { nocheDe, tableroNoche } from './noche.js';
import { tinteMetal, filoMetal, LOOK, marcoPixel } from './unaImagen.js';
import { esSkyhawk, lamparaSkyhawk, lamparaCabina, TINTE_SKY, CHAPA_SKY, BOLA_SKY } from './luz_skyhawk.js';
import { nombrePintado, textoPintado, saltar } from './nombres.js';
import { altoCartel, anchoCartel, dibujaCartel } from './cartel_muerte.js';
import { bombaPieza, tanquePieza, cartuchoPieza, pilonPieza } from './estante_piezas.js';
import { RENGLON, mandoDe, ventana, fondoSelector, frenteSelector } from './selector_sec.js';
import { cargaDe } from '../data/cargas.js';
import { AROS, ARO_DORADO } from '../data/vientos.js';
import { aroIcono } from './world.js';
import { run } from '../core/run.js';
import { padTexto, inp } from '../core/input.js';
import { apellidoDe, resortearApellidos } from '../data/apellidos.js';
import { BASE_T } from '../data/fallas.js';
import { shown as dmgShown, conSalud } from '../systems/damage.js';
import { proj, puntosArriba, danoVuela, saludGolpe } from '../core/fx.js';
import { scrapeLimit, speedTarget } from '../core/physics.js';
import { effects } from '../core/damage.js';
import { letreros } from '../core/letrero.js';
import { T, tx, buqueTx, dec } from '../core/i18n.js';
import { AGU, ancho as anchoSector, pos as posInd, posAguja, ventana as ventanaAgu,
  concentracion as concSeg } from '../core/aguante.js';
import { P, UI, RADAR_VERDE, RADAR_OPACO, RADAR_GRIS, colDefensa } from '../data/palette.js';
import { EXO_PIL, EXO_ALARMA, RAS_JUEGO } from '../data/tuning.js';
import { apagaS as apagaRas } from '../core/ras_letras.js';
import { ALTO, FALLA_ALERTA, duraFallaAlerta, VIENTO_ALTO, TANQUE_INTERNO_KM, TANQUE_EXTRA_KM, GAS_TOPE, REGULADOR, TURBO_K, GAS_ZONAS, MAREO } from '../data/tuning.js';
import { va as vientoAltoEst } from '../core/vientoAlto.js';
import { velMuesca, turboEn } from '../core/muescas.js';
import { MSL_MAX, RADAR_ALT, EST_MAX, EST_PERDER_S, VOZ_COLS, KMH_U, A_MAR, M_CONO, FLY_TOP, BANDA_ALT, PERF_ALT, ZONAS_GASTO, METRALLAS } from '../data/tuning.js';
import { machNow } from '../core/mach.js';
import { alMando, filaOk, filaDeVidas } from '../core/squad.js';
import { pilotName, planeName, rosterActive } from '../systems/squad.js';
import { active as tempoActive, meterVal as tempoMeter } from '../systems/tempo.js';
import { meterVal as chMeter, gastada as chGastada, snapshot as chSnap } from '../systems/chancha.js';
import { litrosQuedan } from '../core/nafta.js';
import { attitude } from '../core/horizon.js';
import { retrato, silueta } from './retratos.js';
import { icono, iconoEn, tonos } from './iconos.js';
import { RUEDA, bloque as bloqueRueda } from '../core/rueda_texto.js';
import { ICONO_BUQUE, ICONO_BUQUE_NOMBRE, CANON_METAL } from '../data/iconos.js';
import { dibTiro, baño, TINTE_BAÑO } from './canon_metal.js';
import { ventanaKm, cajaKm } from './ventana_km.js';   // (25/12) los km de la brujula, en su ventanita
import { dibBoca, dibCanto, dibSombra, dibVidrio, dibBola, SOMBRA_AGUJA } from './caja_reloj.js';
import { SHIP_CLASS } from '../data/ships.js';
import { carasGeneral } from '../data/pilotos_generales.js';
import { CARA_PILOTO, GESTOS, GESTO_SOSTEN, SONRISA_PTS, SONRISA_T, GESTOS_EXTRA, GESTOS_ORDEN, EUFORIA_T, SERIO_PROPIO, caraGesto, enAccion } from '../data/gestos.js';
import { radio, visible as radioVisible } from '../core/radioVN.js';
import { radarP } from '../core/radarPropio.js';
import { siluetaAvion } from './plane.js';
import { dibujaHoja } from './cuadro.js';   // (21/12) las hojas gigantes, desde su bitmap
import { esNoche } from '../data/noche.js';
import { upgrade } from '../core/upgrade.js';
import { DAL, DAL_COL } from '../core/daltonico.js';   // (25/12) el modo daltonico: colores que se separan, y un dibujo en cada aviso
import { lampDal, lampCh, dientes, rombo, signoFila } from './daltonico.js';
import { drawPanelExo, drawTableroExo, cajasExo } from './tablero_exocet.js';   // (23/12) el del misil que volas
import { drawPanelSu, drawTableroSu, SU_TERCIO, SU_ANCHO, kitSu } from './tablero_su.js';   // (22/12) el tablero negro del Super Etendard
import * as alta from './barra_alta.js';   // (22/12) la chapa de la fila de arriba, los misiles y la escuadrilla

// LAS SILUETAS DE LA RUTA (puerto, buque, avion, bandera) viven en la tabla de iconos
// (data/iconos.js), dibujadas en pixeles; un PNG las reemplaza igual que a cualquier otro icono.
// Antes tenian un sistema de assets propio aca, con rectangulos sueltos de respaldo.

// LA CINTA DE LA CORRIDA — la fila de arriba al centro, y el mismo verbo para todos los modos.
//
// ESE LUGAR DE LA PANTALLA SIGNIFICA UNA COSA SOLA: como va esta corrida. Lo que cambia entre
// modos es CONTRA QUE va, no la pregunta:
//
//   con objetivo   contra el buque   ·  `HMS SHEFFIELD  ▸——⊥  0.2 / 2.6 KM`
//   POR LA PATRIA  contra tu record  ·  `0.3 KM         ▸——★  1244 / 48200`
//
// Son la MISMA informacion —donde estas de lo que te propusiste— asi que son el mismo instrumento
// y no dos. Escribirlo dos veces era garantizar que se separaran a la primera correccion: uno se
// achica, el otro no, y de golpe el HUD tiene dos idiomas en el mismo renglon.
//
// LA ANATOMIA, en 11 px de alto: ROTULO (contexto, cuerpo 5, apagado — no cambia o cambia despacio)
// · LINEA con las dos puntas y el marcador · FRACCION (cuerpo 6: lo hecho en acento, la meta en el
// color de la meta, que es lo que la ata al icono de al lado).
//
// EL ANCHO SALE DEL CONTENIDO y la placa se centra como un bloque: con el rotulo a la izquierda y
// el numero a la derecha, centrar la LINEA dejaba el instrumento visiblemente corrido.
const CINTA_LINEA = 44;   // el recorrido, adentro de la placa
let zoomVisto = 0, zoomT = 0;   // el ultimo corte desde el que se mide la cinta con zoom (para el destello)

/** `o` = { rot, prog, meta, a, b, uni, boost }
 *    rot    texto de contexto a la izquierda (o null)
 *    prog   0..1 — donde esta el marcador
 *    meta   'buque' | 'record' — que se dibuja en la punta derecha
 *    metaCol color de la meta y de `b` (default: el naranja de aviso)
 *    a, b   los dos lados de la fraccion (`b` null = no hay meta: solo el numero, sin linea)
 *    uni    unidad al final (o null)
 *    boost  estelas atras del marcador
 *    icono  un icono antes del valor, cuando no hay linea (POR LA PATRIA: el avioncito con los puntos) */
/** EL BARRIDO DEL RADAR PROPIO sobre la via (19/12, game.js `barridoCinta`): un cono azul que sale del avion hasta donde llega
 *  el radar, con arcos que viajan a la punta y una marca tenue donde se termina. Se enciende donde encuentra al blanco (en la
 *  zona azul, o con el buque al alcance); al ras queda corto contra un tope gris: el horizonte lo tapa. */
function barridoEn(x0, linea, y, prog, b) {
  const xa = Math.round(x0 + linea * prog), xf = Math.round(x0 + linea * b.f1), dir = xf < xa ? -1 : 1;
  const corto = b.bajo && !b.ubicado, todo = Math.abs(xf - xa), L = corto ? Math.min(todo, Math.max(9, Math.round(todo * 0.25))) : todo;
  if (L < 2) return;
  const alto = d => 1 + 2 * Math.round(Math.min(1, d / Math.min(L, 24)) * 2);   // de 1 a 5 px, simetrico sobre la via
  ctx.save();
  ctx.globalAlpha = corto ? 0.14 : b.luz ? 0.4 : 0.2;
  for (let d = 1; d < L; d++) { const h = alto(d); px(xa + dir * d, y - (h - 1) / 2, 1, h, '#5ab4ff'); }
  const fase = (performance.now() / 900) % 1, paso = Math.max(10, L / 3);
  for (let d = fase * paso; d < L; d += paso) {
    const h = alto(d) + 2;
    ctx.globalAlpha = (corto ? 0.35 : b.luz ? 1 : 0.5) * Math.min(1, d / 5);
    const col = b.luz && !corto ? '#d8ecff' : '#5ab4ff', ax = xa + dir * Math.round(d), y0 = y - (h - 1) / 2;
    px(ax, y0 + 1, 1, h - 2, col); px(ax - dir, y0, 1, 1, col); px(ax - dir, y0 + h - 1, 1, 1, col);   // (curvo: las puntas, un pixel atras)
  }
  if (corto) { ctx.globalAlpha = 0.9; px(xa + dir * L, y - 2, 1, 5, '#8a979d'); }   // (el tope: de ahi no pasa)
  if (!corto && b.f1 < 1 && b.f1 > 0) { ctx.globalAlpha = b.luz ? 0.8 : 0.5; for (let i = -3; i <= 3; i += 2) px(xf, y + i, 1, 1, '#5ab4ff'); }
  ctx.restore();
}
/** LA ZONA DE RADAR SOBRE LA CINTA (19/12): una banda VERDE —el verde de la placa del radar— de donde empieza hasta el blanco, con
 *  su borde. Adentro late. Donde se cruza con una zona AZUL (la de buscar con el radar propio) le deja el lugar y la abraza con
 *  un filete arriba y abajo: se leen las dos. Retenida (la Chancha al rojo), el borde espera adelante del avion. */
function zonaRadarEn(x0, linea, y, prog, z, busca) {
  let xa = Math.round(x0 + linea * z.f0);
  if (z.retenido) xa = Math.max(xa, Math.round(x0 + linea * prog) + 7);
  const xb = x0 + linea; if (xb - xa < 2) return;
  const azules = !busca ? [] : (busca.zonas || (busca.f0 != null ? [busca] : [])).map(b => [Math.round(x0 + linea * Math.max(0, b.f0)), Math.round(x0 + linea * Math.min(1, b.f1))]);
  ctx.save();
  const late = z.on ? 0.42 + 0.16 * Math.sin(performance.now() / 260) : 0.3;
  ctx.globalAlpha = late;
  let x = xa;
  for (const [a, b] of azules.sort((p, q) => p[0] - q[0])) {
    if (b <= x || a >= xb) continue;
    if (a > x) px(x, y - 3, a - x, 6, RADAR_VERDE.cerca);
    x = Math.max(x, b);
  }
  if (x < xb) px(x, y - 3, xb - x, 6, RADAR_VERDE.cerca);
  ctx.globalAlpha = z.on ? 0.95 : 0.6;
  const filo = z.on ? RADAR_VERDE.eje : RADAR_VERDE.aro;
  px(xa, y - 4, xb - xa, 1, filo); px(xa, y + 3, xb - xa, 1, filo);   // (8 px: con el nombre del blanco arriba, uno mas pisa el marco de la placa)
  if (z.f0 > 0 || z.retenido) { ctx.globalAlpha = 1; px(xa, y - 4, 1, 8, z.on ? RADAR_VERDE.punta : RADAR_VERDE.eje); }
  ctx.restore();
}
// LA LETRA DE LA CINTA (19/12, el autor via DEMO: "aca usar letra mas chica"): 14 y 12 px enteros del lienzo
// (eran 18 y 15; con 13 y 11 el nombre se empastaba), y el ancho que deja se lo lleva la ruta
const F_CINTA = 14 / (U * SC_BASE) + 'px monospace', F_CINTA_ROT = 12 / (U * SC_BASE) + 'px monospace', CINTA_PIE = 5 / 3;
const F_CINTA_KM = 11 / (U * SC_BASE) + 'px monospace';   // (el numero que se mueve: "obvio 754 mas chico")
/** EL NOMBRE CORTO DEL BLANCO (19/12, el autor via DEMO: "el nombre acortado del buque"): sin HMS / RFA / ARA; si igual no entra en lo que
 *  mide el mas largo de los de ahora (INVINCIBLE), la ultima palabra (CONVEYOR, GALAHAD, BELGRANO). */
const NOMBRE_MAX = 10;
const nombreCorto = n => { const c = n.replace(/^(HMS|RFA|ARA) /, ''); return c.length <= NOMBRE_MAX ? c : c.split(' ').pop().slice(0, NOMBRE_MAX); };
/** DONDE VA EL NUMERO DE LOS KM: sigue al avioncito. Cuando cambia el ancho (99.9 → 100, 999 → 1000) el centro lo correria de golpe: si
 *  quedaria atras espera a que el avion lo alcance, y si quedaria adelante llega de a un pixel. Un salto de verdad (el zoom) lo sigue ya. */
let kmX = 0;
function kmSigue(x, vuelve) {
  const d = x - kmX;
  if (vuelve || d <= -2 || d > 2) kmX = x;
  else if (d > 0) kmX = aPixel(kmX + Math.min(d, 1 / (U * SC)));
  return kmX;
}
const aPixel = v => Math.round(v * U * SC) / (U * SC);   // al pixel entero del lienzo
/** LA CINTA. CON RUTA (19/12, el autor via DEMO: "si el valor 754 lo ponemos encima del avion que vaya variando y moviendose y a la derecha
 *  el nombre acortado del buque y la cantidad de km debajo"): los km hechos van sobre el avioncito y avanzan con el; en la punta, el nombre
 *  corto y abajo el total. La ruta se lleva el ancho que sobra. */
function cinta(o) {
  if (conChapa('BARRA') && !o.aros) { rutaA(o); return; }   // (22/12: la chapa; lo de abajo, la cabina y VIENTOS)
  const conLinea = o.b != null;
  const fA = enFilaA() && !o.aros;   // (A, ronda 2: la cinta llena el medio de la fila de arriba, entre el radar y los PTS)
  ctx.font = F_CINTA;
  const molde = o.justa || '', aN = Math.round(ctx.measureText(o.a).width), aW = conLinea ? 0 : fA ? Math.max(aN, Math.round(ctx.measureText(molde).width)) : aN;
  const totW = o.b ? Math.ceil(ctx.measureText(o.b).width) : 0;
  ctx.font = F_CINTA_ROT;
  const uniW = o.uni ? Math.round(ctx.measureText(o.uni).width) + 2 : 0;
  const corto = conLinea && o.nombre ? nombreCorto(o.nombre) : null;
  const puntaW = conLinea ? Math.max(corto ? Math.ceil(ctx.measureText('M'.repeat(NOMBRE_MAX)).width) : 0, o.b ? totW + uniW : 0) : 0;   // (con nombre, el mismo ancho para todos)
  const rotAroW = o.rotAro ? 8 : 0;   // (5/12: el aro chiquito antes del rotulo — VIENTOS · DESTREZA)
  const rotW = o.rot ? Math.round(ctx.measureText(o.rot).width) + 5 + rotAroW + (o.desde ? 5 : 0) : 0;   // (o.desde: el medio casco del buque que quedo atras)
  const iconoW = o.icono && !conLinea ? 13 : 0;
  let linea = CINTA_LINEA;
  let ancho = 4 + rotW + iconoW + (conLinea ? linea + 5 + 5 + puntaW : aW + uniW) + 4;
  // EL LUGAR: la ruta llena el medio de la fila, entre las dos esquinas, y lo que sobra se lo lleva la LINEA. Sin linea, la placa
  // mide lo suyo y va al medio (con `justa`, el ancho no cambia con los digitos)
  const lugar = lugarMedioA(), bx0 = conLinea ? lugar.x : Math.round(W / 2 - ancho / 2);
  if (conLinea) { linea += lugar.w - ancho; ancho = lugar.w; }
  const py = MARGEN, hP = fA ? FILA_A : 11, y = py + (conLinea ? 10 : fA ? 7 : 5);   // la fila, al medio de la placa (con ruta: abajo de los km)
  plate(bx0, py, ancho, hP);
  // LA SUELTA: es el momento de soltar → el borde de la cinta titila en verde (y el avion, abajo)
  const verde = !!o.solta && titilaSuelta();
  if (verde) bordePlaca(bx0, py, ancho, hP, SUELTA_COL);
  if (o.rot) {
    // CON LA MISMA LETRA CON LA QUE SE MIDIO (13/12, el autor: el "2.2 km" salia grande y se pasaba por arriba de la
    // placa): anchoColumna() deja puesta la letra de los avisos (9 px) y el rotulo se dibujaba con esa
    ctx.font = F_CINTA_ROT;
    ctx.textAlign = 'left'; ctx.fillStyle = P.dim;   // apagado: es contexto, no un valor
    if (rotAroW) { aroChico(bx0 + 7, y, 2.5, o.rotAro); ctx.fillStyle = P.ink; }
    ctx.fillText(o.rot, bx0 + 4 + rotAroW, y + 2);
  }
  let kx = bx0 + 4 + rotW;
  // (13/12, el autor: el avioncito de la cinta pasa a un Skyhawk DE PERFIL; el de la linea de la ruta queda como esta)
  // (18/12, el autor: "este avion hacerlo igual en todos lados… usemos el que se usa en el objetivo de CICLO DE MUERTE"): el
  // avioncito de la cinta es el MISMO de la linea de la ruta ('avion', data/iconos.js), sin escalar — ya no el Skyhawk de perfil
  if (iconoW) { iconoEn(kx + 5, y, o.icono, P.ink); kx += iconoW; }
  if (conLinea) {
    const x0 = kx, x1 = x0 + linea;
    // via PUNTEADA (pendiente) que se va rellenando continua (recorrido): lee como ruta de mapa
    // (19/12: la ZONA DE RADAR es una banda por debajo de la via; antes era la via teñida, de 1 px, y no se leia)
    if (o.zonaRadar) zonaRadarEn(x0, linea, y, o.prog, o.zonaRadar, o.busca);
    const xr = o.zonaRadar ? x0 + linea * o.zonaRadar.f0 : Infinity;
    for (let dx3 = 0; dx3 < linea; dx3 += 4) px(x0 + dx3, y, 2, 1, x0 + dx3 >= xr ? '#9fd8a6' : '#2e3c45');
    px(x0, y, Math.round(linea * o.prog), 1, P.accent);
    // LA ZONA DE BUSQUEDA DEL EXOCET (23/11): una franja AZUL sobre la via, donde hay que ir prendiendo el radar; late
    // mientras se esta buscando, y se va cuando el blanco queda ubicado
    // LAS ZONAS DEL NEPTUNE (r6, 25/11, el autor: "usar el radar en diferentes zonas de la barra de arriba; quitar la
    // bandera y poner signo de pregunta"): varias franjas con un «?» arriba; la que se barrio sin contacto queda gris
    // con una rayita, la de la mancha (una vez hallada) en verde
    if (o.busca && o.busca.zonas) for (const z of o.busca.zonas) {
      const zx0 = Math.round(x0 + linea * Math.max(0, z.f0)), zx1 = Math.round(x0 + linea * Math.min(1, z.f1));
      const col = z.estado === 'vacia' ? '#5d6a70' : z.estado === 'mancha' ? '#7fe07a' : '#5ab4ff';
      ctx.save();
      ctx.globalAlpha = z.on ? 0.35 + 0.25 * Math.sin(performance.now() / 140) : z.estado === 'vacia' ? 0.22 : 0.32;
      ctx.fillStyle = col; ctx.fillRect(zx0, y - 3, Math.max(1, zx1 - zx0), 6);
      ctx.globalAlpha = 0.9; ctx.fillRect(zx0, y - 3, 1, 6); ctx.fillRect(zx1 - 1, y - 3, 1, 6);
      ctx.restore();
      const qx = Math.round((zx0 + zx1) / 2) - 1;
      // (el «?» adentro de la franja: arriba se salia del recuadro de la cinta)
      if (z.estado === 'vacia') px(qx - 1, y, 5, 1, '#8a979d');
      else pregunta(qx, y - 2, z.estado === 'mancha' ? '#d8ffd0' : '#d8ecff');
    }
    else if (o.busca) {
      const bx0 = Math.round(x0 + linea * Math.max(0, o.busca.f0)), bx1 = Math.round(x0 + linea * Math.min(1, o.busca.f1));
      ctx.save();
      ctx.globalAlpha = o.busca.on ? 0.35 + 0.25 * Math.sin(performance.now() / 140) : 0.32;
      ctx.fillStyle = '#5ab4ff'; ctx.fillRect(bx0, y - 3, Math.max(1, bx1 - bx0), 6);
      ctx.globalAlpha = 0.9; ctx.fillRect(bx0, y - 3, 1, 6); ctx.fillRect(bx1 - 1, y - 3, 1, 6);
      ctx.restore();
    }
    if (o.barrido) barridoEn(x0, linea, y, o.prog, o.barrido);   // (debajo de la gota, el buque y el avion)
    // DONDE APARECE LA CHANCHA (23/11): la gotita verde de nafta, sobre la via (se va cuando ya vino)
    if (o.chancha != null && o.chancha > 0 && o.chancha < 1) gotaEn(x0 + linea * o.chancha, y - 0.5, '#7fe08d', 1);
    // LAS PUNTAS. Con buque: el muelle y la silueta de SU clase. Por distancia: el muelle y una
    // BANDERA — antes terminaba en un destructor aunque no hubiera barco. En POR LA PATRIA: el cero
    // y la bandera de la marca a batir (ver drawCorridaBar).
    // LOS CORTES DE SECTOR (29/11): una rayita apagada donde la ruta cambia de compresion
    if (o.cortes) for (const c of o.cortes) if (c > 0 && c < 1) px(Math.round(x0 + linea * c), y - 1, 1, 3, P.dim);
    if (o.meta === 'record') px(x0, y - 2, 1, 5, P.dim);
    // CON ZOOM la punta izquierda ya no es el puerto: es el corte desde donde se mide el resto — un tope con un «‹»
    // que avisa que la barra viene de mas atras (y destella un momento al hacer el zoom)
    else if (o.zoom) {
      if (o.zoom !== zoomVisto) { zoomVisto = o.zoom; zoomT = performance.now(); }
      const fl = Math.max(0, 1 - (performance.now() - zoomT) / 700), col = fl > 0 && Math.floor(fl * 7) % 2 ? P.accent : P.dim;
      px(x0, y - 2, 1, 5, col); px(x0 - 3, y, 1, 1, col); px(x0 - 2, y - 1, 1, 1, col); px(x0 - 2, y + 1, 1, 1, col);
    }
    else if (o.desde) { zoomVisto = 0; iconoEn(x0, y, o.desde, '#6b777d'); }   // (el escape: el buque que quedo atras)
    else { zoomVisto = 0; iconoEn(x0, y, 'puerto', P.foam, P.dim); }
    if (o.meta === 'buque') iconoEn(x1, y, o.buque || 'buque_t42', o.barrido && o.barrido.eco ? '#d8ecff' : P.warn);   // (el eco: un destello)
    else if (o.busca && o.busca.pregunta) pregunta(x1 - 1, y - 2, o.metaCol || P.warn);   // (r6: no se sabe donde estan)
    else iconoEn(x1 + 1.5, y, 'bandera', o.metaCol || P.warn);   // +1,5: el mastil cae justo en x1
    // el marcador que avanza (+ estelas de turbo)
    const pm = x0 + linea * o.prog;
    if (o.boost) {
      ctx.strokeStyle = P.foam; ctx.globalAlpha = 0.7;
      for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(pm - 2 - i * 3, y); ctx.lineTo(pm - i * 3, y); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    // LA MEDIA VUELTA (pedido del autor, 17/9): la ruta es LA MISMA —el puerto de donde saliste
    // sigue a la izquierda y el punto donde diste la vuelta a la derecha—, y lo unico que cambia es
    // que ahora la caminas al reves. Asi que gira el AVION y nada mas, sobre su propio eje.
    // `o.flip` va de 0 a 1 mientras dura el giro; el piso de 0.02 existe porque una matriz con
    // escala exactamente 0 no se puede invertir y el canvas descarta el dibujo.
    if (o.flip > 0) {
      const sx = 1 - 2 * o.flip;
      ctx.save();
      ctx.translate(pm, 0); ctx.scale(Math.abs(sx) < 0.02 ? 0.02 : sx, 1); ctx.translate(-pm, 0);
      iconoEn(pm, y, 'avion', P.ink);
      ctx.restore();
    } else iconoEn(pm, y, 'avion', verde ? SUELTA_COL : P.ink);
    kx = x1 + 8;   // el buque mide 11: medio casco a la derecha del final de la linea
    ctx.textAlign = 'left';
    // LA PUNTA: el nombre corto (en verde cuando es momento de soltar) y abajo el total; sin nombre, el total a la altura de la ruta
    if (corto) { ctx.font = F_CINTA_ROT; ctx.fillStyle = o.solta ? (verde ? SUELTA_COL : '#2f8a3c') : P.warn; ctx.fillText(corto, kx, py + 6); }
    if (o.b) {
      const yt = corto ? py + 12 : y + CINTA_PIE;
      ctx.font = F_CINTA; ctx.fillStyle = o.metaCol || P.warn; ctx.fillText(o.b, kx, yt);
      if (o.uni) { ctx.font = F_CINTA_ROT; ctx.fillStyle = o.uniCol || P.dim; ctx.fillText(o.uni, kx + totW + 2, yt); }
    }
    // LOS KM HECHOS, sobre el avioncito: al pixel entero, y en las puntas se queda adentro de la placa sin tocar el nombre. Sin total al
    // lado (el escape) lleva su «km»
    if (o.a) {
      ctx.font = F_CINTA_KM;
      const uw = o.b || !o.uni ? 0 : ctx.measureText(o.uni).width + 2;
      const w = ctx.measureText(o.a).width, wT = w + uw;
      const tope = (o.b ? kx - 2 : bx0 + ancho - 3) - wT, xN = kmSigue(aPixel(Math.max(bx0 + 3, Math.min(tope, pm - w / 2))), o.flip > 0);
      ctx.fillStyle = P.accent; ctx.fillText(o.a, xN, py + 5);
      if (uw) { ctx.fillStyle = o.uniCol || P.dim; ctx.fillText(o.uni, xN + w + 2, py + 5); }
    }
    ctx.font = F_ROT;
    cajaCinta = { x: bx0, w: ancho, y2: py + hP, h: hP };
    return;
  }
  ctx.textAlign = 'left'; ctx.font = F_CINTA;
  ctx.fillStyle = P.accent; ctx.fillText(o.a, kx + aW - aN, y + CINTA_PIE);
  if (o.icono === 'avion' && !fA) ptsEn(kx, y + 2, aW);   // (el puntaje de POR LA PATRIA: los que suman y restan, ahi)
  kx += aW + 3;
  if (o.uni) { ctx.font = F_CINTA_ROT; ctx.fillStyle = o.uniCol || P.dim; ctx.fillText(o.uni, kx, y + CINTA_PIE); }
  cajaCinta = { x: bx0, w: ancho, y2: py + hP, h: hP };   // la voz cuelga del instrumento ENTERO   // de aca cuelga la radio (ver cintaCaja)
}

/** CON OBJETIVO: contra el buque. El kilometraje va ACA DENTRO y no en su propia placa — «0.1 / 2.6»
 *  es cuanto llevas DE ESTA RUTA, o sea parte del objetivo. Reemplazo a la cuenta regresiva en
 *  metros que estaba en este mismo renglon: las dos decian el mismo hecho (2.6 - 0.1 es lo que
 *  falta) y ponerlas juntas era decirlo dos veces en dos unidades. Gano la fraccion porque ademas
 *  dice contra que, que la cuenta sola no dice.
 *
 *  EL NOMBRE, SOLO SI ES UN NOMBRE: un objetivo de DISTANCIA se rotulaba «2400 m», que es el mismo
 *  dato que ya dice el total tres pixeles a la derecha. Con un buque el rotulo si aporta — es lo
 *  unico en pantalla que dice CONTRA QUE estas volando. */
// EL GIRO DE LA RUTA, animado. `volK` es 0 en la ida y 1 en la vuelta, y tarda `VOL_GIRO` segundos
// en pasar de uno a otro. Vive aca —y no en el store— porque es presentacion pura: si la partida se
// carga a mitad de la vuelta, la barra nace ya dada vuelta y no gira sola en la cara del jugador.
const VOL_GIRO = 0.7;
let volK = 0, volT = -1;
function giroVuelta(vuelve) {
  const dt = volT < 0 || run.t < volT ? 0 : Math.min(0.1, run.t - volT);
  volT = run.t;
  volK = vuelve ? Math.min(1, volK + dt / VOL_GIRO) : Math.max(0, volK - dt / VOL_GIRO);
  return volK;
}

// LOS KM DE LA RUTA (PLAN_NAFTA_ALCANCE N1). Con `ruta` la barra dice km REALES —«520 / 700»— y
// sin decimales: a esa escala el decimal es ruido. Sin ruta, los metros del pasillo de siempre.
const kmTxt = km => (km >= 100 ? Math.round(km).toString() : dec(km));

/** UN SIGNO DE PREGUNTA de 3×5 pixeles (las zonas del Neptune y la punta de su barra), esquina arriba-izquierda en (x, y). */
function pregunta(x, y, col) {
  x = Math.round(x); y = Math.round(y);
  px(x, y, 3, 1, col); px(x + 2, y + 1, 1, 1, col); px(x + 1, y + 2, 2, 1, col); px(x + 1, y + 4, 1, 1, col);
}
export function drawObjectiveBar(objectiveDist, objectiveShip, kind, vuelta, solta, ruta, chanchaFr, busca, zonaRadar, escape, barrido) {
  const flip = giroVuelta(!!vuelta || !!(busca && busca.regreso != null));   // (una sola vez por cuadro: el giro lleva reloj)
  // EL ESCAPE (19/12, el autor via DEMO): el buque queda a la izquierda, apagado, y el avion se le aleja; la bandera verde es
  // estar a salvo. A la derecha, los km hasta salir del radar si la ruta los tiene; si no, nada (las alarmas ya estan a la vista)
  if (escape) {
    cinta({ rot: T('hud_escape'), prog: escape.fr, meta: 'distancia', metaCol: '#7fe07a',
      desde: ICONO_BUQUE_NOMBRE[objectiveShip] || ICONO_BUQUE[SHIP_CLASS[objectiveShip]] || 'buque_t42',
      a: escape.km != null ? kmTxt(escape.km) : '', b: '', uni: escape.km != null ? 'km' : null, uniCol: P.dim, boost: run.boost, zonaRadar: escape.zonaRadar });
    return;
  }
  // LA VUELTA CUENTA LO SUYO: cuanto llevas hecho del regreso contra cuanto mide. Pasada la meta, el
  // odometro de la ida ya no es una ruta — «2.8 / 2.2 km» es un numero que se paso, no un lugar.
  if (vuelta) {
    // EL MARCADOR VUELVE SOBRE SUS PASOS: arranca en la bandera (donde diste la vuelta) y camina
    // hacia el puerto. Y el numero es LO QUE FALTA para casa, que es la pregunta del regreso.
    const falta = Math.max(0, vuelta.total - vuelta.hecho);
    // con ruta, lo que falta para casa en km reales: la base esta a blanco km del buque
    const fR = ruta ? Math.max(0, 2 * ruta.blanco - ruta.pos) : 0;
    cinta({
      rot: T('hud_home'), prog: Math.max(0, Math.min(1, ruta ? ruta.casaFr : falta / vuelta.total)),
      meta: 'distancia', flip,
      a: ruta ? kmTxt(fR) : dec(falta / 1000), b: (ruta ? kmTxt(ruta.blanco) : dec(vuelta.total / 1000)),
      uni: 'km', uniCol: P.warn, boost: run.boost, zonaRadar,
    });
    return;
  }
  // EL REGRESO POR LAS ZONAS (r6, 26/11): `busca.regreso` es donde estas volviendo hacia el puerto — el avion de la cinta
  // mira para atras y los km bajan
  const reg = busca && busca.regreso != null ? busca.regreso : null;
  const flipR = flip;
  const km = (reg != null ? reg * objectiveDist : Math.max(0, run.dist + (run.rutaX || 0))) / 1000;   // (rutaX, 25/12: lo que se corrio la meta en la charla del tutorial)
  const esBuque = kind !== 'distance';
  cinta({
    nombre: esBuque && objectiveShip !== T('ciclo_objetivo') ? buqueTx(objectiveShip) : null,   // (sin la palabra OBJETIVO; el CICLO no dice que buque es)
    prog: Math.max(0, Math.min(1, reg != null ? reg : ruta ? ruta.fr : (run.dist + (run.rutaX || 0)) / (objectiveDist + (run.rutaX || 0)))),
    meta: esBuque ? 'buque' : 'distancia',
    buque: esBuque ? (ICONO_BUQUE_NOMBRE[objectiveShip] || ICONO_BUQUE[SHIP_CLASS[objectiveShip]] || 'buque_t42') : null,
    a: ruta ? kmTxt(Math.min(ruta.pos, ruta.blanco)) : dec(km),
    b: (ruta ? kmTxt(ruta.blanco) : dec((objectiveDist + (run.rutaX || 0)) / 1000)), flip: flipR,
    // 'km' en MINUSCULA y del color del total: mas chica sin bajar de cuerpo, y es ademas el simbolo
    // correcto del kilometro (el SI no lo escribe en mayuscula)
    uni: 'km', uniCol: P.warn,
    boost: run.boost, solta, zonaRadar, chancha: chanchaFr, busca, barrido,
    zoom: ruta && ruta.zoom ? ruta.zoom : 0, cortes: ruta ? ruta.cortes : null,
  });
}
/** POR LA PATRIA: LOS PUNTOS, Y NADA MAS (16/10, el autor: "por la patria no tiene final, cambiar esta
 *  barrita objetivo, quitarla y mostrar puntos acumulados con icono de avioncito"). Era una RUTA contra
 *  tu record —kilometraje, linea y «299 / 33309»—, y una ruta dice que hay un final: en un camino
 *  infinito no lo hay. Quedan los km recorridos y el avioncito con el puntaje, en el mismo lugar de la
 *  cinta (de ahi cuelga la radio). El record se ve donde termina la corrida. */
export function drawCorridaBar() {
  // (19/12, el autor via DEMO) los PTS van en su esquina; aca los km, en una placa de su ancho, al medio de la fila
  cinta({ icono: 'avion', a: dec(Math.max(0, run.dist) / 1000), uni: 'km', uniCol: P.dim, boost: run.boost, justa: dec(999.9) });
}

/** LA CINTA DE VIENTOS · DESTREZA: los aros pasados, y los puntos (con la racha si hay). */
export function drawArosBar(a) {
  // (4/12: PAZ tambien suma — tiempo, km, roces… —: sin aros, el rotulo son los km volados)
  // (5/12, el autor: "en destreza haya un contador de aros… y la racha actual mas caracteristica con quiza un X sin el aro…
  // en la esquina superior izquierda todos los indicadores estos y el puntaje"): DESTREZA deja la cinta del medio y arma
  // su propio panel arriba a la izquierda (drawPanelAros); la radio, sin cinta, cuelga como en LAS ISLAS
  if (a.cr) { drawPanelCR(a); return; }   // (CONTRARRELOJ, 21/12: el reloj y los aros de la apuesta)
  if (a.destreza !== false) { drawPanelAros(a); return; }
  if (conChapa('BARRA')) { drawCorridaBar(); enZona('pts', puntosA); return; }   // (23/12: los km y los puntos, en las mismas chapas que POR LA PATRIA)
  cinta({ aros: true, rot: T('hud_vientosKm', { n: dec(a.km) }), icono: 'avion',
    a: String(Math.floor(a.score)), uni: T('hud_pts'), uniCol: P.dim, boost: run.boost });
}

/** Un aro chiquito de un color (el rotulo `rotAro` de la cinta). */
function aroChico(cx, cy, r, col) {
  ctx.save();
  ctx.lineWidth = 1; ctx.strokeStyle = '#06140a';
  ctx.beginPath(); ctx.ellipse(cx + 0.5, cy + 0.5, r + 0.6, r + 0.6, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = col;
  ctx.beginPath(); ctx.ellipse(cx + 0.5, cy + 0.5, r, r, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

/** EL PANEL DE DESTREZA (5/12), ARRIBA A LA DERECHA (5/12, el autor: "el cuadro de puntos se superpone con el mensaje de
 *  inicio de cada mision… pongamos ese mismo cuadro a la derecha": arriba a la izquierda se tipea el rotulo del despegue):
 *  los PUNTOS y debajo el aro con cuantos van — el aro identico a los del mundo, del tipo que se juega (SOLO ATRAVESAR el
 *  amarillo con el sol, SOLO DISPAROS el rojo con la mira, AMBAS mitad y mitad; render/world.js `aroIcono`). LA RACHA ya no
 *  vive aca: entra y sale de costado (drawRachaAros). */
/** EL ARO Y SU CUENTA, en una ventana de la chapa: el aro del mundo a la izquierda y el numero encendido. Devuelve donde termina. */
function cuentaAro(x, y, tipo, txt, col, cuerpo = 6.4) {
  ctx.save(); ctx.translate(x + 4.2, y); ctx.scale(1 / U, 1 / U); aroIcono(0, 0, 3.4 * U, tipo); ctx.restore();
  ctx.font = alta.esSu() ? kitSu.fT(cuerpo) : `bold ${cuerpo}px monospace`; ctx.textAlign = 'left'; ctx.fillStyle = col; ctx.fillText(txt, x + 11, y + cuerpo * 0.34); return x + 11 + ctx.measureText(txt).width;
}
/** LAS CHAPAS DE DESTREZA (23/12, el autor: "quedaron con la caja lisa anterior y con otra jerarquía de números… corrigamos estos"): arriba el
 *  contador de puntos de todos los modos; debajo, colgada, la de los aros con la mejor racha. */
const FILA_AROS = 12;
function arosA(a) {
  puntosA(FILA_AROS + 1);
  const su = alta.esSu(), VF = kitSu.VF, w = anchoEsqA(), x = W - MARGEN - w, y = MARGEN + FILA_A + 1, h = FILA_AROS, py = y + h / 2; cajaA(x, y, w, h); marcaPanelDer(y + h);
  if (su) alta.negro('aros', x, y, w, h, [[1.5, 1.2, w - 3, h - 2.4]]); else alta.chapa('aros', x, y, w, h, [[4.4, 1.6, w - 8.8, h - 3.2, 0.6]], [[2, h / 2], [w - 2, h / 2]], 13);
  cuentaAro(x + 6.5, py, a.tipo || 'ambos', String(a.pasados || 0), su ? VF.cl : P.accent);
  const oro = (a.rachaMax || 0) > AROS.VERDES, n = 'x' + (a.rachaMax || 0), xd = x + w - 7;
  ctx.textAlign = 'right'; ctx.font = su ? kitSu.fT(6.4) : 'bold 6.4px monospace'; ctx.fillStyle = su ? (oro ? VF.amb : VF.cl) : oro ? ARO_DORADO.tubo : alta.pintado('#fff1e8'); ctx.fillText(n, xd, py + 2.2);
  const wn = ctx.measureText(n).width; ctx.font = su ? kitSu.fT(4.6) : '4.6px monospace'; ctx.fillStyle = su ? VF.md : alta.pintado('#aeb9bd'); ctx.fillText(T('hud_best', { n: '' }).trim(), xd - wn - 2.4, py + 2.2);
  if (su) alta.tuboVidrio(x + 1.5, y + 1.2, w - 3, h - 2.4); else alta.luz(x + 4.4, y + 1.6, w - 8.8, h - 3.2, 0.15);
  ctx.textAlign = 'left'; ctx.font = F_ROT;
}
/** LA CHAPA DEL CONTRARRELOJ: el reloj en ruedas de tambor, como los puntos, y al lado el aro con los cobrados sobre los que pide la apuesta. */
function contrarrelojA(c) {
  const su = alta.esSu(), VF = kitSu.VF, w = anchoEsqA(), x = W - MARGEN - w, y = MARGEN, h = FILA_A, s = Math.max(0, Math.ceil(c.quedan)), min = String(Math.floor(s / 60)), seg = String(s % 60).padStart(2, '0');
  const apurado = s <= 10 && !c.fin, prende = Math.floor(performance.now() / 250) % 2, listo = c.cuenta >= c.aros, cuenta = (c.cuenta || 0) + '/' + c.aros; cajaA(x, y, w, h); marcaPanelDer(y + h);
  if (su) {
    alta.negro('cr', x, y, w, h, [[1.5, 1.2, w - 3, h - 2.4]]); cuentaAro(x + 5, y + 7.5, 'ambos', cuenta, listo ? VF.cl : VF.luz);
    ctx.font = kitSu.fT(10); ctx.textAlign = 'right'; ctx.fillStyle = apurado ? (prende ? VF.roja : VF.md) : VF.cl; ctx.fillText(min + ':' + seg, x + w - 5, y + 10.9); alta.tuboVidrio(x + 1.5, y + 1.2, w - 3, h - 2.4);
    ctx.textAlign = 'left'; ctx.font = F_ROT; return;
  }
  const dw = 7, dh = 10.2, dp = 2.8, wr = (min.length + 2) * dw + dp, xd = x + w - 5 - wr, yd = y + 7.5 - dh / 2, col = apurado ? (prende ? '#ff4a32' : '#ffb0a6') : P.accent, tira = alta.tiraDigitos('cr' + col, dw, dh, col, NUMEROS.fam);
  alta.chapa('cr' + min.length, x, y, w, h, [[xd - x - 0.6, yd - y - 0.3, wr + 1.2, dh + 0.6, 0.6], [4.4, 1.8, w - wr - 13, 11.4, 0.6]], alta.orejas(w, h), 7);
  ctx.fillStyle = '#0d1113'; ctx.fillRect(xd, yd, wr, dh);
  [...min, ...seg].forEach((d, i) => { if (!tira) return; const k = tira.height / (dh * 11); ctx.drawImage(tira, 0, d * dh * k, tira.width, dh * k, xd + i * dw + (i >= min.length ? dp : 0), yd, dw, dh); });
  alta.sombraTambor(xd, yd, dw, dh, min.length); alta.sombraTambor(xd + min.length * dw + dp, yd, dw, dh, 2);
  ctx.fillStyle = col; for (const q of [-1.9, 1.3]) ctx.fillRect(xd + min.length * dw + dp / 2 - 0.6, y + 7.5 + q, 1.2, 1.2);
  alta.luz(xd, yd, wr, dh, 0.9, 0.9); cuentaAro(x + 6, y + 7.5, 'ambos', cuenta, listo ? RADAR_VERDE.cerca : alta.pintado('#fff1e8')); alta.luz(x + 4.4, y + 1.8, w - wr - 13, 11.4, 0.15);
  ctx.textAlign = 'left'; ctx.font = F_ROT;
}
function drawPanelAros(a) {
  if (conChapa('BARRA')) { enZona('pts', () => arosA(a)); drawRachaAros(a); return; }   // (lo de abajo, en la cabina)
  const pts = String(Math.floor(a.score)), cuenta = String(a.pasados || 0);
  // LA MEJOR RACHA de la corrida (6/12, el autor: "aca tambien poner un indicador de mayor racha"), chica abajo
  const mejorR = T('hud_best', { n: '' }).trim(), mejorN = 'x' + (a.rachaMax || 0);
  ctx.font = 'bold 9px monospace';
  const ptsW = Math.round(ctx.measureText(pts).width);
  ctx.font = F_ROT;
  const uniW = Math.round(ctx.measureText(T('hud_pts')).width), mejorRW = Math.round(ctx.measureText(mejorR).width);
  ctx.font = 'bold 7px monospace';
  const cuentaW = 13 + Math.round(ctx.measureText(cuenta).width), mejorNW = Math.round(ctx.measureText(mejorN).width);
  const w = 5 + Math.max(ptsW + 2 + uniW, cuentaW, mejorRW + 3 + mejorNW) + 5, h = 32, x = W - MARGEN - w, y = MARGEN;
  plate(x, y, w, h);
  marcaPanelDer(y + h);   // (16/12: la pila de carteles arranca debajo)
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 9px monospace'; ctx.fillStyle = P.ink; ctx.fillText(pts, x + 5, y + 11);
  ctx.font = F_ROT; ctx.fillStyle = P.dim; ctx.fillText(T('hud_pts'), x + 5 + ptsW + 2, y + 11);
  // el aro (en pixeles del mundo, sin la escala del HUD: el mismo dibujo que en el pasillo) y cuantos van
  ctx.save(); ctx.translate(x + 9, y + 17.5); ctx.scale(1 / U, 1 / U); aroIcono(0, 0, 4.2 * U, a.tipo || 'ambos'); ctx.restore();
  ctx.font = 'bold 7px monospace'; ctx.fillStyle = P.ink; ctx.fillText(cuenta, x + 18, y + 20);
  // la mejor racha: dorada si llego al multiplicador
  ctx.font = F_ROT; ctx.fillStyle = P.dim; ctx.fillText(mejorR, x + 5, y + 28.5);
  ctx.font = 'bold 7px monospace'; ctx.fillStyle = (a.rachaMax || 0) > AROS.VERDES ? ARO_DORADO.tubo : P.ink;
  ctx.fillText(mejorN, x + 5 + mejorRW + 3, y + 29);
  ptsEn(x - 4, y + 11, 0, true);   // (6/12: los puntos que suman, al lado del numero)
  drawRachaAros(a);
}

/** EL PANEL DEL CONTRARRELOJ (21/12), en el lugar del de DESTREZA: arriba el RELOJ que baja (en rojo y titilando los
 *  ultimos 10 s) y debajo el aro con los cobrados sobre los que pide la apuesta. Sin puntos ni racha: se juega la apuesta. */
function drawPanelCR(a) {
  if (conChapa('BARRA')) { enZona('pts', () => contrarrelojA(a.cr)); return; }   // (lo de abajo, en la cabina)
  const c = a.cr, s = Math.max(0, Math.ceil(c.quedan)), reloj = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const cuenta = (c.cuenta || 0) + '/' + c.aros, apurado = s <= 10 && !c.fin;
  ctx.font = 'bold 14px monospace';
  const relW = Math.round(ctx.measureText('0:00').width);
  ctx.font = 'bold 9px monospace';
  const cuentaW = 13 + Math.round(ctx.measureText(cuenta).width);
  const w = 6 + Math.max(relW, cuentaW) + 6, h = 34, x = W - MARGEN - w, y = MARGEN;
  plate(x, y, w, h);
  marcaPanelDer(y + h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 14px monospace';
  ctx.fillStyle = apurado ? (Math.floor(performance.now() / 250) % 2 ? ROJO_ROTO : '#ffb0a6') : P.ink;
  ctx.fillText(reloj, x + w / 2, y + 15);
  ctx.save(); ctx.translate(x + 9, y + 24.5); ctx.scale(1 / U, 1 / U); aroIcono(0, 0, 4.2 * U, 'ambos'); ctx.restore();
  ctx.textAlign = 'left'; ctx.font = 'bold 9px monospace';
  ctx.fillStyle = c.cuenta >= c.aros ? RADAR_VERDE.cerca : P.ink;
  ctx.fillText(cuenta, x + 18, y + 28);
}

/** LA RACHA, COMO EN UN JUEGO DE PELEA (5/12, el autor: "LA RACHA no me gusta que este FIJA, debe salir desde afuera como
 *  un juego comun como el Guitar Hero o… un juego de pelea, sale de un costado y se va"). Cada aro cobrado la hace ENTRAR
 *  desde el borde izquierdo (con un rebote) y golpear con el "xN"; desde x2 QUEDA mientras la racha viva (el x1 se queda
 *  RACHA_SOSTEN s y sale por donde vino). Verde los primeros AROS.VERDES, oro desde el multiplicador (x6, x7…).
 *  AL ERRAR (o morir) SE ROMPE (6/12, el autor: "cuando FALLA debe ser mas claro que falla, como que quiza aparece y se
 *  rompe y se cae"): el cartel con el numero que se tenia entra (o ya esta) en ROJO, tiembla y se raja desde el numero
 *  durante RACHA_RAJA s; despues ESTALLA en pedazos que saltan, giran, caen con gravedad y se apagan. */
const RACHA_SOSTEN = 1.3, RACHA_RAJA = 0.4, PEDAZO_VIDA = 1.1, PEDAZO_G = 300;
const RACHA_UI = { n: 0, pulso: 0, t: 0, pos: 0, queda: 0, perdida: 0, raja: -1, grietas: null, pedazos: [] };
const rebote = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const ROJO_ROTO = '#ea3a2e';

/** El cartel entero en (x, y): la placa con la punta cortada, los filetes, RACHA y el xN. `roto`: en rojo. */
function cartelRacha(c, x, y, pulso, temblor) {
  ctx.fillStyle = 'rgba(6,10,12,0.82)';
  // (6/12, el autor: "saca la palabra racha y la inclinacion"): un rectangulo derecho con el numero solo
  ctx.fillRect(x, y, c.w, c.h);
  ctx.fillStyle = c.col; ctx.fillRect(x, y, c.w, 1); ctx.fillRect(x, y + c.h - 1, c.w, 1);
  if (c.oro || c.roto) { ctx.save(); ctx.globalAlpha *= (c.roto ? 0.22 : 0.18 + 0.25 * pulso); ctx.fillRect(x, y + 1, c.w, c.h - 2); ctx.restore(); }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const k = 1 + pulso * 0.45;
  ctx.save();
  ctx.translate(x + 7 + c.tw / 2 + temblor, y + c.h / 2 + 1); ctx.scale(k, k);
  ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#06140a'; ctx.fillText(c.xN, 1.5, 1.5);
  ctx.fillStyle = c.col; ctx.fillText(c.xN, 0, 0);
  ctx.restore();
}
/** Las medidas y colores del cartel para el numero `n`. */
function medidaRacha(n, roto) {
  const xN = 'x' + n, oro = !roto && n > AROS.VERDES;
  ctx.font = 'bold 20px monospace';
  const tw = Math.round(ctx.measureText(xN).width);
  return { xN, tw, w: tw + 14, h: 24, oro, roto, col: roto ? ROJO_ROTO : oro ? ARO_DORADO.tubo : RADAR_VERDE.cerca };
}
/** LAS GRIETAS: rayos desde el numero hasta afuera del cartel, con un quiebre cada uno; tambien son los cortes de los
 *  pedazos (cada pedazo = la cuña entre dos rayos). */
function grietasRacha(c) {
  const n = 7, a0 = Math.random() * Math.PI * 2, rayos = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + (i + (Math.random() - 0.5) * 0.5) / n * Math.PI * 2, q = a + (Math.random() - 0.5) * 0.7;
    const r1 = 5 + Math.random() * 6;
    rayos.push({ a, p1: [Math.cos(a) * r1, Math.sin(a) * r1], p2: [Math.cos(q) * 70, Math.sin(q) * 70] });
  }
  return { cx: 7 + c.tw / 2 + (Math.random() - 0.5) * 4, cy: 12 + (Math.random() - 0.5) * 4, rayos };
}
/** El estado del cartel (la regresion: que no pase de una corrida a otra). */
export const rachaUI = () => RACHA_UI;
/** Una corrida nueva: sin cartel ni pedazos de la anterior (game.js reset). */
export function resetRacha() { Object.assign(RACHA_UI, { n: 0, pulso: 0, t: 0, pos: 0, queda: 0, perdida: 0, raja: -1, grietas: null }); RACHA_UI.pedazos.length = 0; }
function drawRachaAros(a) {
  const R = RACHA_UI, now = performance.now() / 1000, dt = Math.min(0.1, Math.max(0, now - (R.t || now))); R.t = now;
  const racha = a.racha || 0;
  if (racha > R.n) { R.pulso = 1; R.queda = RACHA_SOSTEN; R.raja = -1; }
  else if (racha < R.n && R.n > 0) { R.perdida = R.n; R.raja = 0; R.queda = 1e9; R.pulso = 0.5; R.grietas = null; }
  R.n = racha;
  R.pulso = Math.max(0, R.pulso - dt * 3.5);
  // LOS PEDAZOS de un cartel que ya estallo
  for (let i = R.pedazos.length - 1; i >= 0; i--) {
    const p = R.pedazos[i];
    p.t += dt; p.vy += PEDAZO_G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    if (p.t >= PEDAZO_VIDA || p.y > H + 40) { R.pedazos.splice(i, 1); continue; }
    const c = p.c, al = Math.max(0, 1 - Math.pow(p.t / PEDAZO_VIDA, 2));
    ctx.save();
    ctx.globalAlpha = al;
    ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.translate(-p.ox, -p.oy);
    ctx.beginPath(); ctx.moveTo(p.poli[0][0], p.poli[0][1]); for (const q of p.poli.slice(1)) ctx.lineTo(q[0], q[1]); ctx.closePath();
    ctx.clip();
    cartelRacha(c, p.x0, p.y0, 0, 0);
    ctx.strokeStyle = '#ffd0c8'; ctx.lineWidth = 0.8; ctx.stroke();   // el filo del corte
    ctx.restore();
  }
  // SE RAJA: entra (o sigue) en rojo y tiembla; al cumplir RACHA_RAJA, estalla
  const roto = R.raja >= 0;
  if (roto) R.raja += dt;
  // (6/12, el autor: "la racha quiza esta bueno que quede mientras este activa para recordarlo"): desde x2 no se va — solo
  // se rompe al errar; el x1 entra, golpea y sale
  const entra = roto || R.queda > 0 || racha >= 2;
  R.queda = Math.max(0, R.queda - dt);
  R.pos = entra ? Math.min(1, R.pos + dt * (roto ? 7 : 5)) : Math.max(0, R.pos - dt * 3.2);
  if (R.pos <= 0) return;
  const c = medidaRacha(roto ? R.perdida : racha, roto), y = 46;
  const u = entra ? rebote(R.pos) : R.pos * R.pos;
  const x = -c.w - 4 + u * (c.w + 4);
  if (roto && R.raja >= RACHA_RAJA && R.pos >= 1) { estallarRacha(c, x, y); return; }
  const f = roto ? Math.min(1, R.raja / RACHA_RAJA) : 0;
  const sx = roto ? puntoUI(azarUI(11) * (1 + 3 * f) * fuerzaUI()) : 0, sy = roto ? puntoUI(azarUI(12) * 1.5 * f * fuerzaUI()) : 0;
  ctx.save();
  cartelRacha(c, x + sx, y + sy, R.pulso, 0);
  if (roto) {   // las grietas crecen desde el numero
    if (!R.grietas) R.grietas = grietasRacha(c);
    const g = R.grietas, L = Math.min(1, f * 1.6);
    ctx.beginPath(); ctx.moveTo(x + sx, y + sy); ctx.lineTo(x + sx + c.w, y + sy); ctx.lineTo(x + sx + c.w, y + sy + c.h); ctx.lineTo(x + sx, y + sy + c.h); ctx.closePath(); ctx.clip();
    ctx.strokeStyle = '#fff0e8'; ctx.lineWidth = 1; ctx.globalAlpha = 0.9;
    ctx.beginPath();
    for (const r of g.rayos) {
      const ox = x + sx + g.cx, oy = y + sy + g.cy;
      ctx.moveTo(ox, oy); ctx.lineTo(ox + r.p1[0], oy + r.p1[1]);
      ctx.lineTo(ox + r.p1[0] + (r.p2[0] - r.p1[0]) * L * 0.5, oy + r.p1[1] + (r.p2[1] - r.p1[1]) * L * 0.5);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
}
/** EL ESTALLIDO: cada cuña entre dos grietas es un pedazo que salta hacia afuera del centro, gira y cae. */
function estallarRacha(c, x, y) {
  const R = RACHA_UI, g = R.grietas || grietasRacha(c), n = g.rayos.length;
  const ox = x + g.cx, oy = y + g.cy;
  for (let i = 0; i < n; i++) {
    const r1 = g.rayos[i], r2 = g.rayos[(i + 1) % n];
    const poli = [[ox, oy], [ox + r1.p1[0], oy + r1.p1[1]], [ox + r1.p2[0], oy + r1.p2[1]], [ox + r2.p2[0], oy + r2.p2[1]], [ox + r2.p1[0], oy + r2.p1[1]]];
    // el centro del pedazo (lo que queda adentro del cartel, aprox.): el medio de la cuña recortada al cartel
    let am = (r1.a + r2.a) / 2; if (r2.a < r1.a) am += Math.PI;
    const px = Math.max(x + 2, Math.min(x + c.w, ox + Math.cos(am) * 10)), py = Math.max(y + 2, Math.min(y + c.h - 2, oy + Math.sin(am) * 8));
    const v = 25 + Math.random() * 35;
    R.pedazos.push({ poli, c, x0: x, y0: y, ox: px, oy: py, x: px, y: py, vx: Math.cos(am) * v + 10, vy: Math.sin(am) * v - 45 - Math.random() * 30,
      rot: 0, vr: (Math.random() - 0.5) * 7, t: 0 });
  }
  R.raja = -1; R.queda = 0; R.pos = 0; R.grietas = null;
}

// colores de la bandera argentina, para el conteo del despegue
const CELESTE = '#75aadb', BLANCO = '#f2f7fb';

/** LA CORTA FINAL (PLAN_MISION_CINCO_FASES §4): las cuatro medidas, en pantalla.
 *
 *  SIN ESTO EL ATERRIZAJE NO SE PUEDE JUGAR, y no es una figura: velocidad, regimen de descenso y
 *  tren son tres numeros que el jugador no tiene de donde sacar mirando el mundo — el avion se ve
 *  igual bajando a 4 que a 12. La barra de altura si es leible sola (es la distancia al piso), y
 *  por eso no esta: lo que se dibuja es lo que NO se puede ver.
 *
 *  Cada medida se pinta VERDE cuando esta en su ventana y AMBAR cuando no, que es la unica forma
 *  de ensenar las ventanas sin un tutorial: se aprenden mirandolas cambiar de color mientras
 *  corregis. */
export function drawLanding(d) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0a0e11aa'; ctx.fillRect(0, 17, W, 15);
  ctx.fillStyle = P.ink; ctx.font = '7px monospace';
  ctx.fillText(T('land_call'), W / 2, 27);

  // las tres cifras, en una fila. Se usa `tabular` a mano (monospace) para que no bailen.
  const fila = [
    { r: T('land_hud_spd'), v: Math.round(d.spd), ok: d.spdOk },
    { r: T('land_hud_vy'), v: dec(d.vy), ok: d.vyOk },
    { r: T('land_hud_gear'), v: d.gear >= 0.999 ? T('land_hud_si') : d.gear > 0 ? '· ·' : T('land_hud_no'), ok: d.gearOk },
  ];
  const x0 = W / 2 - 54;
  fila.forEach((f, i) => {
    const x = x0 + i * 54;
    ctx.fillStyle = '#0a0e11aa'; ctx.fillRect(x - 24, H - 34, 48, 18);
    ctx.font = '5px monospace'; ctx.fillStyle = P.dim;
    ctx.fillText(f.r, x, H - 27);
    ctx.font = 'bold 8px monospace'; ctx.fillStyle = f.ok ? P.foam : P.warn;
    ctx.fillText(String(f.v), x, H - 19);
  });

  // EL AVISO DEL TREN, y no es un adorno: [T] es una tecla que no se usa en NINGUN otro momento
  // del juego, asi que sin decirlo aca la tercera de las cuatro medidas seria indescubrible — el
  // jugador perderia chapa por no saber que existe un boton. Se muestra solo mientras el tren esta
  // arriba, y parpadea si ya estas bajo: a esa altura ya es tarde y tiene que picar.
  if (d.gear < 0.999) {
    const tarde = d.alt < 6;
    ctx.font = '6px monospace';
    ctx.fillStyle = tarde ? (Math.sin(run.t * 9) > 0 ? P.warn : P.dim) : P.dim;
    ctx.fillText(T('land_gear_hint'), W / 2, H - 40);
  }

  // LA ALTURA, como barra vertical al costado: es la unica de las cuatro que es una CUENTA
  // REGRESIVA — las otras tres son estados, esta se acaba.
  const hh = 40, hx = W - 14, hy = H - 62;
  ctx.fillStyle = '#0a0e11aa'; ctx.fillRect(hx - 3, hy, 8, hh);
  const f01 = Math.max(0, Math.min(1, d.alt / 16));
  ctx.fillStyle = P.crest; ctx.fillRect(hx - 2, hy + hh - f01 * hh, 6, Math.max(1, f01 * hh));
}

/** `dsp` = el `despegue` de la mision ({ desde, rumbo }), o null fuera de una mision — ahi queda el
 *  cartel generico de siempre. Un rumbo vacio no se escribe: la placa se achica a un renglon. */
const DSP_DURA = 4, DSP_FUNDE = 0.8;   // el renglon del despegue jugable: cuanto se lee y cuanto tarda en irse
let dspT0 = 0, dspUlt = -9;
/** EL ROTULO DEL DESPEGUE DEL LIBRO DE VUELO (21/11, el autor: "poner ubicacion y hora y dia en alguna zona clara de
 *  la pantalla para ubicar al jugador en tiempo y espacio. Efecto de tipeo. Todo esto mientras despega"). Arriba a la
 *  izquierda, donde no hay tablero todavia: cada renglon se TIPEA despues del anterior, con su cursor, y al tomar el
 *  control se va (`sale` 0→1). `rot` = { lineas: [lugar, zona, fecha, hora], t: segundos desde que empezo }. */
export const ROTULO_CPS = 26, ROTULO_PAUSA = 0.25;
/** Los renglones del rotulo (21/11, el autor: "arriba a la izquierda: FECHA, HORA, LUGAR — sin fondo, letra amarilla"). */
export function lineasRotulo(fecha, hora, lugar) {
  // (21/11, el autor: "literalmente el lugar, sin el texto LUGAR"): los datos solos, sin rotulos
  // (la fecha y el lugar vienen en castellano de la mision: tx() los pasa al idioma activo ANTES de las mayusculas)
  return [fecha && String(tx(fecha)).toUpperCase(), hora && hora + T('rotHs'), lugar && String(tx(lugar)).toUpperCase()].filter(Boolean);
}
const ROT_K = 0.44;   // el rotulo, a esta escala desde su esquina
/** LO QUE ENTRA AL DESPEGAR (17/12): la columna de la izquierda y la placa AMENAZA de los modos sueltos. `k` 0 en la pista,
 *  sube a 1 en ENTRA_IZQ s desde que el avion es tuyo. */
const ENTRA_IZQ = 0.5, ENTRA_IZQ_PX = 140;   // (PX: lo que se corre afuera, mas que la placa mas ancha de la columna)
const entraIzq = { k: 1, t: 0 };
/** RUMBO A MALVINAS de los modos sueltos: lo anota drawTakeoff; despegado, lo termina de escribir drawAvisoMedio. */
const rumboSuelto = { t: 0, lineas: null, sale: 0, visto: -9 };
function entraPanel(enPista) {
  const now = performance.now() / 1000, dt = Math.min(0.1, Math.max(0, now - entraIzq.t));
  entraIzq.t = now;
  entraIzq.k = enPista ? 0 : Math.min(1, entraIzq.k + dt / ENTRA_IZQ);
  return 1 - Math.pow(1 - entraIzq.k, 3);
}
export function drawRotuloDespegue(rot, sale = 0, y0 = 8, x0 = 10) {
  if (!rot || sale >= 1) return;
  ctx.save();
  ctx.globalAlpha = 1 - sale;
  ctx.textAlign = 'left';
  // (23/11, el autor: "con sombra negra y mucho mas chico, 3 veces mas chico"): todo a un tercio desde la esquina
  // (23/11, despues: "letra un poco mas grande, y sin sombra, que haga contraste con el fondo… fondo negro con
  // opacidad al 80%"): un poco mas grande, sin sombra y con su placa negra al 80% por renglon
  ctx.translate(x0, y0 + (globalThis.__rotDy || 0)); ctx.scale(ROT_K, ROT_K);   // (__rotDy: solo las capturas de prueba, cuya ventana corta arriba)
  let t = rot.t, y = 10;
  const x = 0, a0 = ctx.globalAlpha;
  // LA LETRA DE LAS DESCRIPCIONES DEL MENU PRINCIPAL (23/11, el autor: "la parte que explica donde estoy, con hora y
  // demas, con la misma fuente y efecto que los textos debajo de cada opcion del menu"): FONTS.fila en cuerpo 10, un pixel
  // de aire entre letras y el cursor en bloque del acento (render/menus.js drawModeSelect); en amarillo
  ctx.font = filaFont(10); ctx.letterSpacing = '1px';
  for (let i = 0; i < rot.lineas.length; i++) {
    const txt = rot.lineas[i];
    const n = Math.max(0, Math.min(txt.length, Math.floor(t * ROTULO_CPS)));
    t -= txt.length / ROTULO_CPS + ROTULO_PAUSA;
    if (n <= 0) break;
    const vis = txt.slice(0, n), w = ctx.measureText(vis).width;
    // el amarillo de RASANTE sobre su placa negra al 80% (sin sombra: la placa da el contraste)
    ctx.globalAlpha = a0; ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(x - 4, y - 10, w + (n < txt.length ? 10 : 8), 13);
    ctx.fillStyle = '#f2cf4a';
    ctx.fillText(vis, x, y);
    // el cursor: en el renglon que se esta escribiendo, y titilando en el ultimo cuando ya termino
    const escribiendo = n < txt.length, ultimo = i === rot.lineas.length - 1;
    if (escribiendo ? Math.sin(performance.now() / 70) > -0.3 : ultimo && Math.sin(rot.t * 8) > 0) { ctx.globalAlpha = a0 * 0.8; px(x + w + 1, y - 7, 4, 8, '#f2cf4a'); } // (21/12, el autor: "el indicador de tipeo tecla del color de cada texto")
    y += 14;
    if (escribiendo) break;
  }
  ctx.letterSpacing = '0px';
  ctx.restore();
}
export function drawTakeoff(toT, dsp, auto = 0, suelto = false, sinCuenta, rot = null, saleCarrera = null) {
  // EL LIBRO DE VUELO no tiene cuenta ni cabecera: despega solo y se tipea el rotulo (drawRotuloDespegue)
  if (rot) { drawRotuloDespegue(rot); return; }
  ctx.textAlign = 'center';
  // los modos sueltos no salen de una base real ni van a un blanco dicho (18/10, el autor: "eso es mentira,
  // quitarlo"): un rumbo generico y nada mas
  const enAuto = auto && toT >= 3;
  // TODO DESPEGUE, ARRIBA A LA IZQUIERDA (21/11, el autor: "la parte de despegue, en el lateral izquierdo superior:
  // FECHA, HORA, LUGAR — sin fondo, letra amarilla"): el mismo rotulo tipeado del libro de vuelo, con lo que la
  // mision sepa (la campaña trae fecha; el tutorial y el modo de siempre, solo el lugar). Ya no hay franja al medio.
  if (!enAuto) {
    const ahora = performance.now() / 1000;
    if (ahora - dspUlt > 0.5) dspT0 = ahora;   // un despegue nuevo (no se dibujo hace rato): arranca de cero
    dspUlt = ahora;
    const t = ahora - dspT0;
    // en el DESPEGUE JUGABLE se lee unos segundos y se va (19/11, "que no quede siempre")
    // (21/11: en la carrera jugable lo decide game.js —se va al cerrarse la primera pausa de dialogo—)
    const sale = saleCarrera != null ? saleCarrera : sinCuenta ? Math.max(0, Math.min(1, (t - DSP_DURA) / DSP_FUNDE)) : 0;
    const lugar = dsp ? dsp.desde : T('takeoffTitle').replace(/^[^·]*·\s*/, '');
    const lineas = suelto ? [T('takeoffSuelto')] : lineasRotulo(dsp && dsp.fecha, dsp && dsp.hora, lugar);
    // (17/12, el autor via DEMO) EN LOS MODOS SUELTOS, en la pista va en el lugar de la placa del radar —la columna todavia no
    // esta— y alineado a su borde (la placa asoma 4 px de letra a la izquierda del texto); al despegar lo sube drawHUD (drawRumbo)
    if (suelto) Object.assign(rumboSuelto, { t, lineas, sale, visto: ahora });
    if (suelto && enFilaA()) { if (sale < 1) letrasAviso(lineas[0], Math.floor(t * ROTULO_CPS), '#f2cf4a', t * ROTULO_CPS < lineas[0].length || Math.sin(t * 8) > 0, RUMBO_K); }
    else drawRotuloDespegue({ t, lineas }, sale, suelto ? MARGEN : 8, suelto ? MARGEN + 4 * ROT_K : 10);
  }
  // EL PILOTO AUTOMATICO de los modos sueltos (`auto` segundos despues de la carrera, game.js): la misma
  // cuenta con la bandera, pero ahora dice cuando el avion pasa a ser tuyo. Arriba de todo, chico y
  // titilando, PILOTO AUTOMATICO; el rumbo se va (18/10, el autor: "tomas el control mas arriba")
  if (enAuto) {
    const u = (toT - 3) * 3 / auto, cn = 3 - Math.floor(u);
    if (Math.sin(toT * 9) > -0.2) {
      ctx.fillStyle = '#0a0e11aa'; ctx.fillRect(W / 2 - 34, 3, 68, 9);
      ctx.fillStyle = '#9fd8a8'; ctx.font = '6px monospace';
      ctx.fillText(T('takeoffAuto'), W / 2, 9);
    }
    ctx.fillStyle = '#0a0e11aa'; ctx.fillRect(0, 17, W, 13);
    ctx.fillStyle = P.ink; ctx.font = 'bold 7px monospace';
    ctx.fillText(T('takeoffControl'), W / 2, 26);
    if (cn >= 1) cuentaBandera(String(cn), u % 1, 62);
    return;
  }
  if (sinCuenta) return;   // (el DESPEGUE JUGABLE no tiene cuenta: despegas cuando das gas, 18/11)
  const cn = 3 - Math.floor(toT);
  if (cn >= 1) cuentaBandera(String(cn), toT % 1, 68);
}
/** El numero de la cuenta, con la bandera argentina adentro (celeste / blanco / celeste) y sombra: cae sobre
 *  el sol del amanecer y sin esto no se lee. `frac` lo achica a lo largo del segundo; `y` = la base. */
function cuentaBandera(num, frac, y) {
  const fs = Math.round(30 - frac * 10);
  ctx.font = 'bold ' + fs + 'px monospace';
  ctx.fillStyle = '#0a0e11aa';
  ctx.fillText(num, W / 2 + 1, y + 1);
  // LAS FRANJAS SOBRE LA CIFRA DE VERDAD (21/12, el autor via DEMO: "Los numeros de conteo antes de arrancar la mision estan
  // saliendo recortados arriba"): con el alto fijo (0,75 del cuerpo) la cifra en negrita asomaba por arriba y ahi solo se veia la
  // sombra. Se mide la caja del dibujo y las tres franjas se reparten sobre ella
  const m = ctx.measureText(num), asc = m.actualBoundingBoxAscent || fs * 0.75, desc = m.actualBoundingBoxDescent || 0;
  const top = y - asc - 0.5, hgt = asc + desc + 1;
  const bands = [[0, 1 / 3, CELESTE], [1 / 3, 2 / 3, BLANCO], [2 / 3, 1, CELESTE]];
  for (const [a, b, col] of bands) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, top + hgt * a, W, hgt * (b - a) + 0.5);   // +0.5: sin costura entre franjas
    ctx.clip();
    ctx.fillStyle = col;
    ctx.fillText(num, W / 2, y);
    ctx.restore();
  }
}

// EL MARGEN DE ROCE — la escala de abajo de la SALUD, el agua (ver relojSalud).
//
// Tocar el agua no mata al instante: hay un reloj de gracia (`scrapeLimit`: 0,85 s lento, 0,18 s a
// fondo, y con turbo poco mas de la mitad). Rozando se llena; afuera se vacia despacio, a un tercio
// de la velocidad — rozar dos veces seguidas es peor que una. Esto devuelve lo que QUEDA de ese
// reloj: 1 entero, 0 te estrellas.
//
// Era una de las tres partes de ESTADO (el peor de cañon, nafta y roce), el unico de los tres que no
// estaba en otro instrumento. ESTADO se fue (playtest 10/9): el cañon y la nafta tienen sus barras,
// y el roce paso a ser la barra temporal de SALUD, y despues su aguja amarilla (11/9).
function margenRoce() {
  const lim = scrapeLimit(run.spd, run.boost);
  return lim > 0 ? 1 - Math.max(0, Math.min(1, run.scrapeT / lim)) : 1;
}

/** LA AGUJA AMARILLA de SALUD: el ESCUDO con chapa, el margen de roce sin ella (ver relojSalud). */
const amarilla = () => dmgShown() ? Math.max(0, Math.min(1, run.escudo)) : margenRoce();

/** EL RELOJ DE LA SALUD: un reloj de DOS agujas, como uno de horas y minutos (playtest 11/9, idea de
 *  Matias). Es el cuadrado hermano del cañon, a su izquierda, y reemplaza a las dos barras.
 *
 *  Hay dos cosas que te bajan del cielo, y una vuelve y la otra no:
 *    ARRIBA, LA CHAPA (aguja BLANCA, corta y gruesa: la de las horas). Los GOLPES que te dan: la
 *              integridad. Baja de a saltos y NO VUELVE. Las marcas largas en 25/50/75 son los
 *              ESCALONES de averia (core/damage.js): bajo la del medio te quedas sin turbo, bajo la
 *              primera —donde empieza lo rojo— sin piruetas.
 *    ABAJO, EL ESCUDO (aguja AMARILLA, larga y fina: el minutero). El escudo recuperable
 *              (core/damage.js, ESCUDO): TODO el daño —balas y roce— le pega primero, y lo que no
 *              para pasa a la chapa. Se va rapido y VUELVE solo. En ESCUADRON, sin chapa detras, es
 *              el margen de roce de siempre (`margenRoce`): vacio, te estrellas.
 *
 *  LAS DOS ESCALAS VAN AL REVES UNA DE LA OTRA pero con la misma regla que todos los relojes: vacia a
 *  la izquierda, llena a la derecha. Asi, con el avion sano, las dos agujas se juntan en las tres —
 *  una sola raya— y lo que se abre es la tijera: la blanca sube cuando te pegan, la amarilla baja
 *  cuando rozas. La de abajo lleva su icono en la esquina: el escudo — o la ola en ESCUADRON, donde la
 *  amarilla es solo el agua. La de arriba ya no (22/12): el rotulo de abajo dice SALUD.
 *
 *  SIN NUMERO, a diferencia de sus hermanos: las dos escalas se comen el cuadrado entero y no queda
 *  esquina donde quepa un «100%» sin pisar una marca. La chapa se lee por escalon (las marcas
 *  largas), que es lo que decide; el porcentaje exacto no cambia nada que hacer.
 *
 *  EN ESCUADRON NO HAY CHAPA: un golpe te baja (la vida es el escuadron, arriba a la izquierda). Ahi
 *  el reloj lleva solo la escala de abajo — una aguja de chapa siempre entera seria una mentira. */
function relojSalud(x, y, bru) { if (SU) { SU.salud = pasoSalud(); placaSu(x); return; } return alTablero(x, y, () => { relojSaludFila(x, y); if (bru) brujulaChica(x, y, bru); }, 13); }
// EL GOLPE (17/12, el autor via DEMO): con cada golpe que saca vida (core/fx.js danoAlReloj, el mismo que larga las chispas
// en la chapa) el reloj se prende en rojo —borde y agujas— medio segundo, y la aguja de la chapa BAJA hasta el valor nuevo
// en vez de saltar (`saludVis`, que persigue a la integridad cuando baja; cuando sube —reparado, otra salida— salta).
// LA RESTA DEL ESCUDO de la corrida (23/12, el autor: "el escudo quedan quitalo, de ultima pongamoslo en el indicador de escudo y la resta en
// rojo"): cuando el poder RASANTE gasta uno, adentro de la SALUD sale "−1" en rojo y despues los que quedan. Segundos de cada cosa.
const RESTA_ESCUDO = { MENOS: 0.9, QUEDAN: 1.5 };
/** { txt, rojo } de lo que se muestra ahora, o null. */
function restaEscudo() {
  const t = run.rasGolpeTipo === 'escudo' ? run.t - run.rasGolpeT : -1, n = run.rasEscudos | 0;
  if (!(t >= 0 && t < RESTA_ESCUDO.MENOS + RESTA_ESCUDO.QUEDAN)) return null;
  return t < RESTA_ESCUDO.MENOS ? { txt: '−1', rojo: true } : { txt: String(Math.min(99, n)), rojo: n <= 0 };
}
const GOLPE_SALUD = { T: 0.55, BAJA: 9 };   // s del rojo; que tan rapido baja la aguja (por s, exponencial: ~0,35 s)
let saludVis = null, saludUlt = 0;
/** Lo que marca la SALUD este cuadro: { total 0..1 (null si no corre), golpe, temp }. Mueve la aguja: se llama UNA vez por cuadro. */
function pasoSalud() {
  const totalReal = conSalud() ? Math.max(0, Math.min(1, run.integ / 100)) : null;   // (13/12: tambien en ESCUADRON)
  const ahoraG = performance.now(), dtG = saludUlt ? Math.min(0.1, (ahoraG - saludUlt) / 1000) : 0;
  saludUlt = ahoraG;
  if (totalReal === null || saludVis === null || totalReal >= saludVis) saludVis = totalReal;
  else { saludVis += (totalReal - saludVis) * Math.min(1, dtG * GOLPE_SALUD.BAJA); if (saludVis - totalReal < 0.002) saludVis = totalReal; }
  const total = saludVis;
  const golpe = saludGolpe.t0 >= 0 && ahoraG - saludGolpe.t0 < GOLPE_SALUD.T * 1000;
  const temp = amarilla();
  return { total, golpe, temp, resta: restaEscudo() };
}
function relojSaludFila(x, y) {
  plate(x, y, CUADRO, CUADRO);
  const cx = x + 13, cy = y + 13, r = 10;
  const { total, golpe, temp, resta } = pasoSalud();
  const rozando = run.scrapeVib > 0.6;
  const arriba = f => Math.PI + Math.PI * f;              // 180 → 360, por arriba
  const abajo = f => Math.PI - Math.PI * f;               // 180 → 0, por abajo
  // LA ESQUINA DE ABAJO A LA IZQUIERDA ES DEL ICONO: la escala no entra ahi, con un pixel de aire. Sin esto
  // el escudo se pegaba a las marcas rojas. (La de arriba era de la cruz; sin ella, 22/12, la escala va entera.)
  const libre = (qx, qy) => !(qx - x <= 7 && qy - y >= 19);
  // una marca RADIAL fina (ver `marcaFina`), si su centro cae fuera de la esquina del icono
  const marca = (a, r0, r1, grosor, col) => {
    const rm = (r0 + r1) / 2;
    if (libre(Math.round(cx + Math.cos(a) * rm), Math.round(cy + Math.sin(a) * rm))) marcaFina(cx, cy, a, r0, r1, grosor, col);
  };
  // LA CHAPA SE MARCA EN HORAS Y EL ESCUDO EN SEGUNDOS (playtest 11/9). Arriba, CUATRO BLOQUES
  // gruesos, uno por escalon de averia, PRENDIDOS hasta donde llega la chapa: "cuantos tramos me
  // quedan" se lee sin buscar la aguja, que queda para el detalle. El primero es rojo —ahi ya no hay
  // piruetas— y el hueco entre bloques es el escalon. Abajo, una escala FINA y apretada, como la de
  // los segundos: es la que se mueve rapido y va y vuelve. La diferencia de trazo es lo que separa
  // las dos escalas de un vistazo, antes que el color.
  // (9/10: los bloques son una banda continua en pixeles reales, y las dos agujas tienen punta — el
  // mismo trazo que el resto de los relojes, ver `reloj`)
  if (total !== null) {
    for (let k = 0; k <= 120; k++) {
      const f = k / 120;
      if (Math.abs(f - 0.25) < 0.03 || Math.abs(f - 0.5) < 0.03 || Math.abs(f - 0.75) < 0.03) continue;
      marca(arriba(f), r - 1.4, r + 0.4, 2, f > total + 1e-6 ? '#2e3c45' : f < 0.25 ? P.warn : P.foam);
    }
  }
  // el rojo del escudo es el mismo umbral en que la aguja empieza a parpadear; largas cada cuarto
  for (let i = 0; i <= 24; i++) {
    const larga = i % 6 === 0;
    marca(abajo(i / 24), larga ? r - 1.4 : r - 0.6, r + 0.5, larga ? 2 : 1, i / 24 <= 0.35 ? P.warn : larga ? ESCALA_LARGA : ESCALA_COL);
  }
  // EL MINUTERO: amarillo siempre —es su nombre—, rojo y parpadeando cuando queda poco o mientras se
  // esta rozando, que es cuando hay que mirarlo
  agujaSimple(cx, cy, abajo(temp), r - 2,
    golpe ? '#ff5340' : temp < 0.35 || rozando ? (Math.sin(run.t * 16) > 0 ? P.warn : '#7d2f1e') : P.accent);
  // LA DE LAS HORAS, encima: con el avion sano tapa la base del minutero y le deja la punta afuera.
  // Corta y GORDA: es la que se lee de lejos.
  if (total !== null) {
    const col = golpe ? '#ff5340' : total <= 0.25 ? (Math.sin(run.t * 10) > 0 ? '#ff5340' : P.warn) : P.foam;
    aguja(cx, cy, arriba(total), r - 4, { o: AGUJA_BORDE, h: col, g: col, x: P.ink }, 1.3);
  }
  // SIN CRUZ (22/12, el autor: "teniendo el texto debajo, el icono de la cruz arriba es innecesario y confuso, quitarlo"): era de
  // cuando el reloj no tenia el rotulo SALUD. Queda el icono de abajo a la izquierda, que la escala le deja libre (ver `libre`).
  if (resta) { ctx.save(); ctx.textAlign = 'center'; ctx.font = uiFont(NUMEROS.fam, 6, ''); ctx.fillStyle = resta.rojo ? '#ff5340' : P.accent; ctx.fillText(resta.txt, cx, cy + 7.4); ctx.restore(); }
  if (total !== null) iconoEn(x + 3, y + 22, 'escudo', resta && resta.rojo ? '#ff5340' : P.accent);
  else iconoEn(x + 3.5, y + 22.5, 'ola', P.accent);
  // CRITICO: la chapa en el ultimo escalon, el escudo en su rojo, o rozando ahora mismo
  if (golpe) bordePlaca(x, y, CUADRO, CUADRO, '#ff5340');   // (17/12: el golpe, fijo, sin titilar)
  else if ((total !== null && total <= 0.25) || temp < 0.35 || rozando) bordeCritico(x, y, CUADRO, CUADRO);
  escarcha('salud', x, y, run.hielo || 0);
}

// ---------- KIT DE PIXEL ART DEL HUD ----------
// Todo instrumento comparte el mismo lenguaje: PLACA oscura con borde de 1px y esquinas
// marcadas, relleno con BISEL (fila superior mas clara) y muescas de escala. Antes cada barra
// era un rectangulo translucido distinto — se leia como debug, no como instrumento.

/** Placa de instrumento: fondo oscuro + borde fino + esquinas remarcadas. */
// LAS PLACAS DE ESTE CUADRO: cada instrumento que se dibuja anota su caja. Las usa EL TABLERO DE NOCHE
// (render/noche.js) para teñir de ambar EXACTAMENTE los instrumentos — antes eran tres rectangulos
// grandes (la banda de los relojes, la de arriba y la cara) que oscurecian tambien el mundo entre reloj y
// reloj: "un velo desprolijo arriba" (el autor, 4/10). Se vacia al empezar cada drawHUD.
const placas = [];
/** Las cajas de los instrumentos del ultimo drawHUD (y la de la cara), en la grilla de DISEÑO. */
export function placasHud() {
  if (!cajaPiloto) return placas;
  const cp = cajaPiloto.panel || { x: cajaPiloto.x, y: cajaPiloto.y, w: cajaPiloto.lado, h: cajaPiloto.alto };
  if (cajaPiloto.panel) return placas.concat([cp]);   // (en la cabina la cara va en su ventana, achicada: enPanel)
  // (30/11: la cara ya puede venir en `placas` —su placa la registra—; no se cuenta dos veces)
  return placas.some(c => c.x === cp.x && c.y === cp.y && c.w === cp.w && c.h === cp.h) ? placas : placas.concat([cp]);
}
// EL TABLERO DEL SUPER ETENDARD (22/12, render/tablero_su.js): con este avion y afuera de la cabina, cada reloj de la fila no se
// dibuja: deja aca lo que iba a mostrar, y al final drawTableroSu lo pinta todo. `SU` vive solo mientras corre drawHUD; `suFila` dice
// si el ultimo cuadro fue asi (las zonas del foco y las luces se piden despues). Los demas aviones no pasan por nada de esto.
let SU = null, suFila = false;
let exoFila = false;                 // (23/12) volas el EXOCET: la fila es la del misil (render/tablero_exocet.js), lo haya lanzado el avion que sea
let skyFila = false;                 // (22/12) el avion de este cuadro es un Skyhawk: horizonte blanco y negro, lamparitas rojas de noche
export const pideOjo = new Set();   // (25/12) los relojes en alarma O con una falla (por su x): en la concentracion quedan nitidos (render/foco_piloto.js)
const enAlarma = new Set();          // …y los relojes en alarma de este cuadro (por su x): de noche quedan a plena luz
const enSu = () => suFila && !enCabina();
const ZONA_EXO = { salud: 'misil', nafta: 'misil', vel: 'vel', alt: 'alt', horizonte: 'busca', brujula: 'busca', blanco: 'blanco' };
const zonaSu = id => { if (exoFila) { const c = ZONA_EXO[id]; return c ? { ...cajasExo(prestaSu())[c], tercio: true } : null; }
  const xp = X_MACH, L = SU_TERCIO, z = (x, w) => ({ x, y: CUADROS_Y, w, h: CUADRO, tercio: true }), o = x => ({ x, y: CUADROS_Y, w: CUADRO, h: CUADRO, redondo: true });
  return id === 'vel' ? z(xp, L) : id === 'horizonte' || id === 'brujula' ? { ...z(xp + L, SU_ANCHO - 2 * L), grande: true } : id === 'alt' ? z(xp + SU_ANCHO - L, L)
    : id === 'salud' ? o(X_SALUD) : id === 'nafta' ? o(X_NAFTA) : id === 'gas' ? o(xVuelo(3)) : id === 'canon' ? o(X_CANON) : id === 'radarP' && cajaRadarP ? o(X_CHANCHA) : null; };
const prestaSu = () => ({ kmTxt: kmTxtBru, kmCaja: c => anota('brujula', c.x, c.y, c.w, c.h), y: CUADROS_Y, rackW: RACK_W, X: { salud: X_SALUD, nafta: X_NAFTA, pantalla: X_MACH, gas: xVuelo(3), radar: X_CHANCHA, canon: X_CANON, rack: X_RACK },
  horno: hornoHud, lampara, escarcha, copo: iconoHielo, humo: humoReloj, atasco: atascoEstante, cartucho: (cx, cy) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(0.86, 0.86); cartuchoPieza(0, 0, hornoHud); ctx.restore(); }, tanquesCarga, estante: datosEstante, borde: bordeAviso, rojo: P.warn, suelta: SUELTA_COL,
  enFoco: id => (focoK.get(id) || 0) > 0 || sinEtiqueta.includes(id) });
const tinteNoche = n => skyFila ? TINTE_SKY : n.tablero;
/** LA LUZ DE NOCHE DEL TABLERO, despues de dibujar el HUD (game.js): el ambar de siempre o, en los Skyhawk, la lamparita de cada reloj. */
export function luzDeNoche(n) { if (!n) return; lamparasDeNoche(n); cieloDeNoche(); lampDalNoche(); }
/** (el modo daltonico) la lamparita prendida del altimetro es una luz: la noche no la apaga. */
function lampDalNoche() {
  const x = xVuelo(2); if (DAL.on && avisoDal && !suFila && !enCabina() && placas.some(c => c.x === x && c.y === CUADROS_Y)) lampDal(x, CUADROS_Y, CUADRO, avisoDal, hornoHud);
}
/** (UNA SOLA IMAGEN) De noche la claridad del cielo cae sobre las placas y el marco del piloto DESPUES de las lamparas, mas baja que en la
 *  chapa. No toca lo que asoma en las esquinas (la luz de la Chancha, el escudo, la brujula chica) ni los relojes en alarma. */
const CIELO_PLACA = 0.6;
const esRelojFila = c => c.y === CUADROS_Y && c.w === CUADRO && c.h === CUADRO && c.x >= X_SALUD - 1;
/** `f` dibuja sobre el reloj `c` sin tocar lo que asoma de su boca: la luz de la Chancha, el escudo, la brujula chica. */
function sinLoQueAsoma(c, f) {
  const b = cajaBrujula, asoma = c.x === X_NAFTA && donde.chancha && donde.chancha[0] === CH_NAFTA.x ? () => ctx.arc(CH_NAFTA.x, CH_NAFTA.y, CH_NAFTA.r + 1.4, 0, Math.PI * 2)
    : c.x === X_SALUD ? () => { ctx.rect(c.x + 0.5, c.y + 19.6, 5.8, 5.2); if (b && b.w < CUADRO) { ctx.moveTo(b.x + b.w, b.y + b.h / 2); ctx.arc(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, 0, Math.PI * 2); } } : null;
  if (!asoma) { f(); return; }
  ctx.save(); ctx.beginPath(); ctx.rect(c.x - 1, c.y - 1, c.w + 2, c.h + 2); ctx.moveTo(CH_NAFTA.x + CH_NAFTA.r + 1.4, CH_NAFTA.y); asoma(); ctx.clip('evenodd'); f(); ctx.restore();
}
function cieloDeNoche() {
  for (const c of placas) {
    if (c.w === PILOTO.lado && c.h === PILOTO.alto) tinteMetal(c.x, c.y, c.w, c.h, () => { ctx.roundRect(c.x, c.y, c.w, c.h, RADIO_MARCO); ctx.rect(c.x + 2, c.y + 2, PILOTO.cara, PILOTO.cara); ctx.roundRect(c.x + 1, c.y + PILOTO.cara + 2, PILOTO.lado - 2, 4.6, 1.3); }, CIELO_PLACA);
    if (enSu() || !esRelojFila(c) || enAlarma.has(c.x)) continue;
    sinLoQueAsoma(c, () => tinteMetal(c.x, c.y, c.w, c.h, () => { ctx.rect(c.x, c.y, c.w, c.h); caminoBoca(c.x, c.y, formaDe.get(c.x + ',' + c.y) || 'redondo'); }, CIELO_PLACA));
  }
}
function lamparasDeNoche(n) {
  const q = placasLuz(true); if (!skyFila) { tableroNoche(n, q); return; }
  tableroNoche({ tablero: TINTE_SKY }, q.filter(c => !esRelojFila(c) && !c.cartel));   // (los carteles de alarma, sin apagar)
  for (const c of q) if (esRelojFila(c)) lamparaSkyhawk(c.x, c.y, CUADRO, formaDe.get(c.x + ',' + c.y) || 'redondo', enAlarma.has(c.x), hornoHud,
    c.x === X_SALUD ? [[4, 22]] : c.x === X_NAFTA ? [[5, 4]] : []);
}
/** Las cajas que toma la LUZ (la noche en ambar, el reflejo de UNA SOLA IMAGEN): las de placasHud. El tablero negro se tiñe solo de
 *  noche (tablero_su.js), asi que ahi no va; el reflejo si, en sus vidrios —redondos los relojes—. */
export function placasLuz(noche) {
  const q = noche ? placasHud().filter(c => !c.propia) : placasHud(); if (!enSu()) return q;   // (22/12: la chapa de arriba trae su luz de noche)
  const o = x => ({ x: x - 0.2, y: CUADROS_Y - 0.2, w: CUADRO + 0.4, h: CUADRO + 0.4, redondo: true });
  if (exoFila) return q.filter(c => !(c.y >= CUADROS_Y - 1 && c.x >= X_SALUD - 1)).concat(noche ? [] : Object.values(cajasExo(prestaSu())));
  return q.filter(c => !(c.y >= CUADROS_Y - 1 && c.x >= X_SALUD - 1)).concat(noche ? [] : [X_SALUD, X_NAFTA, xVuelo(3), X_CANON, X_CHANCHA].map(o).concat([{ x: X_MACH, y: CUADROS_Y, w: SU_ANCHO, h: CUADRO }]));
}
// LAS CAJAS DEL HUD CON SU ZONA (17/12, el autor via DEMO: "en todos los modos, en todos los aviones y con todas las variantes…
// hacer tests acordes"): cada placa anota en que zona esta (`zonaId`, la pone drawHUD con enZona) y lo que no es placa —las
// lenguetas, las pestañas— se anota con `anota`. tools/hud_matriz.mjs las cruza: dos zonas distintas no se pisan nunca.
// `hudForzar` (solo tests): claves que pisan el snapshot `h` y la corrida antes de dibujar.
let zonaId = null;
const cajasZ = [];
export const hudForzar = { h: null, run: null };
globalThis.__hudForzar = hudForzar; globalThis.__hudCartel = cartel; globalThis.__cajasHud = () => cajasHud(); globalThis.__squadPaso = () => squadPaso(); globalThis.__balizasTapadas = () => balizasTapadas();   // (las capturas en Electron: tools/hud_matriz_fotos.js)
function enZona(id, f) { const z0 = zonaId; zonaId = id; try { return f(); } finally { zonaId = z0; } }
function anota(id, x, y, w, h) { if (!enTablero) cajasZ.push({ id, x: x + placaDx, y, w, h }); }
const placaSu = x => placas.push({ x, y: CUADROS_Y, w: CUADRO, h: CUADRO, id: zonaId });
/** Todas las cajas del cuadro, con su zona: las placas (la cara sin zona propia: 'piloto') y lo anotado. */
export function cajasHud() {
  return placasHud().map(c => ({ ...c, id: c.cartel ? 'cartel' : (c.id || 'piloto') })).concat(cajasZ);
}
/** (tests) las balizas del cuadro, y cuantas placas habia al dibujarlas (`desde`): las que vienen despues las taparian. */
const balizasZ = [];
export const balizasTapadas = () => balizasZ.filter(b => placas.slice(b.desde).some(p => Math.min(p.x + p.w, b.x + b.w) - Math.max(p.x, b.x) > 0.5 && Math.min(p.y + p.h, b.y + b.h) - Math.max(p.y, b.y) > 0.5));
/** (tests) el paso de las filas de la escuadrilla y el de diseño: si difieren, la columna se apreto */
let hudN = 0;
/** Cuantas veces se dibujo el HUD (la matriz: un cuadro sin HUD —el relevo— no tiene cajas propias que mirar). */
export const hudDibujado = () => hudN;
export function squadPaso() { return { paso: sqPaso, lleno: SQ_VPASO }; }
let placaDx = 0, placaK = null;   // (17/12) lo que se corre lo que entra deslizando (drawHUD, ENTRA_IZQ): `placas` anota donde se ve
// EL TABLERO DE CHAPA (19/12, docs/proyecto/ANALISIS_UI_PARECE_IA.md): las piezas horneadas en Blender (tools/blender/
// hornear_tablero.py → assets/ui/tablero/), a la grilla nativa (1,5 px por unidad de diseño). La caja de cada reloj tiene su boca:
// REDONDA o de ARCO (medio punto arriba, recta abajo: los de media escala, con el icono y el numero al pie).
const PIEZAS = {};
function pieza(n) {
  if (typeof Image === 'undefined') return null;
  let im = PIEZAS[n];
  if (!im) { im = PIEZAS[n] = new Image(); im.src = '../assets/ui/tablero/' + n + '.png'; }
  return im.complete && im.naturalWidth ? im : null;
}
// (21/12, el autor: "la chapa del fondo… que quede alineado el renglon negro con el limite de los indicadores"): Y 2 → 1, la franja de
// remaches termina justo donde empiezan las cajas (con 2 se veia una linea clara de chapa entre las dos)
const CHAPA = { Y: 1, ALTO: 36, LABIO: 4 };   // la visera asoma 1 unidad arriba de la fila
/** LA CHAPA DE ABAJO, de borde a borde, detras de la fila (fuera de la cabina, que tiene su tablero). */
function chapaFila() {
  const im = pieza('chapa');
  if (!im) return;
  // la fila esta mas abajo que el alto de la pieza: se saca una franja lisa del medio y el labio de abajo queda en el borde
  const y = CUADROS_Y - CHAPA.Y, k = im.naturalHeight / CHAPA.ALTO, sube = H - y - CHAPA.LABIO, L = CHAPA.LABIO;
  ctx.drawImage(im, 0, 0, im.naturalWidth, sube * k, 0, y, W, sube);
  ctx.drawImage(im, 0, (CHAPA.ALTO - L) * k, im.naturalWidth, L * k, 0, H - L, W, L);
  { const c = hornoHud('chapa', W, H - y, chapaGastada); if (c) ctx.drawImage(c, 0, y, W, H - y); }
  // de noche, apagada: solo los relojes tienen luz (tableroNoche tiñe las cajas, no la chapa)
  if (esNoche(cfg.sky)) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = skyFila ? CHAPA_SKY : '#5a4a3c'; ctx.fillRect(0, CUADROS_Y - CHAPA.Y, W, CHAPA.ALTO); ctx.restore(); }
  tinteMetal(0, y, W, H - y); filoMetal(y, esNoche(cfg.sky) ? 1.5 : 1);   // (UNA SOLA IMAGEN: el color del cielo)
}
/** La boca de la caja de un reloj, como camino: para prender su labio (bordePlaca). */
function boca(x, y, forma) { ctx.beginPath(); caminoBoca(x, y, forma); }
function caminoBoca(x, y, forma) {
  const r = 11.9, cx = x + CUADRO / 2, cy = y + CUADRO / 2; ctx.moveTo(cx + (forma === 'redondo' ? r : -r), cy);
  if (forma === 'redondo') ctx.arc(cx, cy, r, 0, Math.PI * 2);
  else { ctx.arc(cx, cy, r, Math.PI, 0); ctx.lineTo(cx + r, cy + r); ctx.lineTo(cx - r, cy + r); ctx.closePath(); }
}
let estanteHecho = false;
const formaDe = new Map();   // (x,y de la caja → su boca, la que dibujo `plate`)
/** Una chapita suelta (los paneles de arriba, los carteles): fondo negro mate y el canto de metal, con luz arriba. */
function chapita(x, y, w, h) {
  ctx.fillStyle = METAL_UI.FONDO; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = METAL_UI.CANTO; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y, 1, h);
  ctx.fillStyle = METAL_UI.SOMBRA; ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x + w - 1, y, 1, h);
  ctx.fillStyle = METAL_UI.LUZ; ctx.fillRect(x, y, w, FINO);
}
/** La sombra que tira una caja sobre el tablero (render/caja_reloj.js). */
function sombraCaja(x, y, w, h, r = 0) { const m = 3, c = hornoHud('sombra:' + w + 'x' + h + ':' + r, w + 2 * m, h + 2 * m, (g, k) => dibSombra(g, k, m, w, h, r)); if (c) ctx.drawImage(c, x - m, y - m, w + 2 * m, h + 2 * m); }
/** El vidrio de cada reloj de la fila, encima de su aguja y sus numeros (lo que asoma de la boca queda afuera). */
function vidriosFila() {
  for (const c of placas) if (esRelojFila(c)) {
    const f = formaDe.get(c.x + ',' + c.y) || 'redondo', v = hornoHud('vidrio:' + f, CUADRO, CUADRO, g => dibVidrio(g, CUADRO, f)); if (v) sinLoQueAsoma(c, () => ctx.drawImage(v, c.x, c.y, CUADRO, CUADRO));
  }
}
const METAL_UI = { FONDO: '#111415e0', CANTO: '#59636a', SOMBRA: '#343c41', LUZ: '#8e969a' };
function plate(x, y, w, h, forma, metal) {
  if (enTablero) return;            // en el tablero de la cabina el reloj va hundido, sin chapa (ver alTablero)
  // (17/12: la columna de la escuadrilla se dibuja achicada —SQ_K—: el tablero de noche tiene que ver su placa achicada)
  placas.push(placaK ? { x: placaK.ax + (x - placaK.ax) * placaK.k, y: placaK.ay + (y - placaK.ay) * placaK.k, w: w * placaK.k, h: h * placaK.k, id: zonaId } : { x: x + placaDx, y, w, h, id: zonaId })
  const reloj = w === CUADRO && h === CUADRO, f = forma || 'redondo';
  if (forma === 'nada') return;     // (su pieza ya la dibujo quien llama: el estante)
  const im = reloj ? pieza('reloj_' + f) : forma ? pieza(forma) : null;
  if (reloj) formaDe.set(x + ',' + y, f);
  if (im) sombraCaja(x, y, w, h, forma === 'cara' ? RADIO_MARCO : 0);
  if (im && forma === 'cara') {   // (21/12, el autor: "la parte del piloto tambien, borde y remaches, y quiza redondear los bordes")
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, RADIO_MARCO); ctx.clip(); ctx.drawImage(im, x, y, w, h); ctx.restore();
    const c = hornoHud('cara:' + w + 'x' + h, w, h, (g, k) => marcoGastado(g, k, w, h, 77, REMACHES_CARA(w, h))); if (c) ctx.drawImage(c, x, y, w, h);
    if (!esNoche(cfg.sky)) tinteMetal(x, y, w, h, () => ctx.roundRect(x, y, w, h, RADIO_MARCO));
    return;
  }
  if (im) ctx.drawImage(im, x, y, w, h); else chapita(x, y, w, h);
  if (reloj && im) { const c = hornoHud('placa:' + f + ':' + Math.round(x) + (metal || ''), CUADRO, CUADRO, (g, k) => placaGastada(g, k, f, Math.round(x), metal && CANON_METAL.pal[metal])); if (c) ctx.drawImage(c, x, y, CUADRO, CUADRO); }
  // el color del cielo, solo en el metal de la placa: la boca queda afuera
  if (reloj && im && !esNoche(cfg.sky)) { ctx.save(); if (metal) ctx.globalAlpha *= TINTE_BAÑO; tinteMetal(x, y, w, h, () => { ctx.rect(x, y, w, h); caminoBoca(x, y, f); }); ctx.restore(); }   // (de noche, despues de las lamparas: cieloDeNoche)
}

// ---------- EL PANEL GASTADO (21/12, el autor via DEMO: "metele tornillos con mas detalles y sombra a los bordes de los
// indicadores", "la chapa del fondo tambien", "mas panel de avion con detalles, suciedad, etc") ----------
// Encima de las piezas horneadas (assets/ui/tablero): tornillos con cabeza, ranura y su hueco; el bisel de cada placa (luz
// arriba a la izquierda, sombra abajo a la derecha) y la mugre de un tablero usado — tierra en las esquinas y alrededor de
// los tornillos, pintura saltada en los cantos, rayones, alguna mancha de aceite. Fijo (semilla por lugar, nada por cuadro) y
// apagado: la cara de los relojes no se toca (la mugre va recortada afuera de la boca). Se hornea UNA vez por tamaño de
// pantalla en un lienzo aparte (nunca se lee el canvas del juego) y despues es un drawImage.
const HORNO_HUD = new Map();
function hornoHud(clave, w, h, dib) {
  if (typeof document === 'undefined' || !ctx.getTransform) return null;
  let k; try { k = ctx.getTransform().a; } catch { return null; }
  if (!(k > 0)) return null;
  const key = clave + '@' + k.toFixed(3);
  if (HORNO_HUD.has(key)) return HORNO_HUD.get(key);
  let c = null;
  try {
    c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * k)); c.height = Math.max(1, Math.ceil(h * k));
    const g = c.getContext('2d');
    if (!g || !g.createRadialGradient || !g.arc) c = null; else { g.scale(k, k); dib(g, k); }
  } catch { c = null; }
  HORNO_HUD.set(key, c);
  return c;
}
const azarHud = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
/** Un tornillo de cabeza redonda: hundido en su hueco, con brillo arriba a la izquierda, ranura (o cruz) girada como quedo. */
function tornillo(g, k, cx, cy, r, ang, cruz, met) {
  const px1 = 1 / k, [c0, c1, c2] = met ? [met.h, met.g, met.o] : ['#b6bec2', '#737d83', '#353c41'];
  let gr = g.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 2.6);   // la tierra que junta alrededor
  gr.addColorStop(0, 'rgba(30,24,15,0.38)'); gr.addColorStop(1, 'rgba(30,24,15,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r * 2.6, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(6,8,9,0.9)'; g.beginPath(); g.arc(cx + 0.15, cy + 0.2, r + 0.35, 0, Math.PI * 2); g.fill();   // el hueco
  gr = g.createRadialGradient(cx - r * 0.4, cy - r * 0.45, r * 0.1, cx, cy, r);
  gr.addColorStop(0, c0); gr.addColorStop(0.55, c1); gr.addColorStop(1, c2);
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  const L = r * 0.8, ranura = a => {
    const ux = Math.cos(a) * L, uy = Math.sin(a) * L, nx = -Math.sin(a) * px1 * 0.8, ny = Math.cos(a) * px1 * 0.8;
    g.strokeStyle = '#121618'; g.lineWidth = Math.max(0.28, 1.1 * px1); g.beginPath(); g.moveTo(cx - ux, cy - uy); g.lineTo(cx + ux, cy + uy); g.stroke();
    g.strokeStyle = 'rgba(225,232,236,0.3)'; g.lineWidth = 0.6 * px1; g.beginPath(); g.moveTo(cx - ux + nx, cy - uy + ny); g.lineTo(cx + ux + nx, cy + uy + ny); g.stroke();
  };
  ranura(ang); if (cruz) ranura(ang + Math.PI / 2);
  g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 0.8 * px1; g.beginPath(); g.arc(cx, cy, r - 0.5 * px1, Math.PI * 1.05, Math.PI * 1.6); g.stroke();
}
/** Rayones, pintura saltada y manchas dentro de (x, y, w, h), con su semilla. */
function desgaste(g, k, rnd, x, y, w, h, n) {
  for (let i = 0; i < n.manchas; i++) {   // aceite y tierra, ovalos apagados
    const cx = x + rnd() * w, cy = y + rnd() * h, rx = 1.5 + rnd() * 4, gr = g.createRadialGradient(cx, cy, 0, cx, cy, rx);
    gr.addColorStop(0, `rgba(22,17,10,${n.fuerza * (0.12 + rnd() * 0.14)})`); gr.addColorStop(1, 'rgba(22,17,10,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, rx, rx * (0.5 + rnd() * 0.5), rnd() * 3, 0, Math.PI * 2); g.fill();
  }
  g.lineCap = 'round';
  for (let i = 0; i < n.rayones; i++) {   // rayones finos, claros (el metal debajo)
    const x0 = x + rnd() * w, y0 = y + rnd() * h, a = rnd() * Math.PI, l = 1.2 + rnd() * 3.5;
    g.strokeStyle = `rgba(205,212,216,${n.fuerza * (0.1 + rnd() * 0.12)})`; g.lineWidth = 0.7 / k;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(a) * l, y0 + Math.sin(a) * l * 0.4); g.stroke();
  }
}
/** La placa de un reloj (26 x 26): bisel, esquinas sucias, cantos saltados, rayones y los cuatro tornillos de verdad. */
function placaGastada(g, k, forma, sem, met) {
  const L = CUADRO, rnd = azarHud(sem * 131 + 17), c = L / 2, rb = 11.9;
  const boca0 = () => { if (forma === 'redondo') g.arc(c, c, rb, 0, Math.PI * 2); else { g.moveTo(c - rb, c); g.arc(c, c, rb, Math.PI, 0); g.lineTo(c + rb, c + rb); g.lineTo(c - rb, c + rb); g.closePath(); } };
  g.save(); g.beginPath(); g.rect(0, 0, L, L); boca0(); g.clip('evenodd');
  if (met) baño(g, L, met);
  dibCanto(g, L, met);
  // la tierra en las esquinas
  for (const [ex, ey] of [[0, 0], [L, 0], [0, L], [L, L]]) {
    const gr = g.createRadialGradient(ex, ey, 0, ex, ey, 6.5);
    gr.addColorStop(0, `rgba(30,24,15,${0.3 + rnd() * 0.15})`); gr.addColorStop(1, 'rgba(30,24,15,0)');
    g.fillStyle = gr; g.fillRect(ex - 7, ey - 7, 14, 14);
  }
  // la pintura saltada en los cantos: puntitos del metal claro
  for (let i = 0; i < 4; i++) {
    const lado = (rnd() * 4) | 0, u = 3 + rnd() * (L - 6), w = (1 + rnd() * 1.5) / k * 1.4, hh = (1 + rnd()) / k;
    const [qx, qy] = [[u, 0.2], [L - 0.2 - hh, u], [u, L - 0.2 - hh], [0.2, u]][lado];
    g.fillStyle = `rgba(165,172,176,${0.25 + rnd() * 0.2})`; g.fillRect(qx, qy, lado % 2 ? hh : w, lado % 2 ? w : hh);
  }
  desgaste(g, k, rnd, 0, 0, L, L, { manchas: 2, rayones: 3, fuerza: 1.1 });
  g.restore();
  dibBoca(g, k, L, forma, met);
  // los cuatro tornillos, cada uno con la ranura como quedo; alguno de cruz
  // (21/12, el autor: "quiza en estos casos no hace falta poner remaches" / "en los qe no son circulares" / "en la parte de arriba quiza
  // si pero no en esta"): en las placas de boca REDONDA las esquinas quedan libres y van los cuatro; en las de ARCO la cara baja
  // hasta las esquinas de abajo (icono y numero): ahi solo los dos de arriba
  const esq = forma === 'redondo' ? [[2.3, 2.3], [L - 2.3, 2.3], [2.3, L - 2.3], [L - 2.3, L - 2.3]] : [[2.3, 2.3], [L - 2.3, 2.3]];
  // (la SALUD, redonda, lleva la chapa abajo a la izquierda: ahi no va tornillo; en las otras tres si — la de arriba a la
  // izquierda volvio el 22/12, al irse la cruz —. El autor 21/12: "ACA PODES ponerle tornillo abajo a lderecha")
  // …y la NAFTA lleva la gota de la Chancha arriba a la izquierda: ahi solo el de arriba a la derecha ("aca uno arriba a la derecha")
  const esSalud = sem === Math.round(X_SALUD), izqLibre = sem !== Math.round(X_NAFTA);
  for (const [tx, ty] of esq) { const a = rnd() * Math.PI, cruz = rnd() < 0.3; if (tx > L / 2 || (esSalud ? ty < L / 2 : izqLibre)) tornillo(g, k, tx, ty, 1.25, a, cruz, met); }
}
/** UN MARCO (la cara del piloto, el estante): esquinas redondeadas, bisel, mugre en las esquinas, cantos saltados y una fila
 *  de remaches chicos en `rem` ([x, y] en unidades). Recortado al rectangulo redondeado de RADIO_MARCO. */
const RADIO_MARCO = 2.5;
function remache(g, x, y) {
  g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.arc(x + 0.12, y + 0.14, 0.55, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(150,158,163,0.85)'; g.beginPath(); g.arc(x, y, 0.42, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(235,240,242,0.7)'; g.beginPath(); g.arc(x - 0.14, y - 0.14, 0.18, 0, Math.PI * 2); g.fill();
}
function marcoGastado(g, k, w, h, sem, rem) {
  const rnd = azarHud(sem), p1 = 1 / k;
  g.save(); g.beginPath(); g.roundRect(0, 0, w, h, RADIO_MARCO); g.clip();
  for (const [ex, ey] of [[0, 0], [w, 0], [0, h], [w, h]]) {   // la tierra en las esquinas
    const gr = g.createRadialGradient(ex, ey, 0, ex, ey, 5.5);
    gr.addColorStop(0, `rgba(30,24,15,${0.3 + rnd() * 0.15})`); gr.addColorStop(1, 'rgba(30,24,15,0)');
    g.fillStyle = gr; g.fillRect(ex - 6, ey - 6, 12, 12);
  }
  for (let i = 0; i < 4; i++) {   // la pintura saltada en los cantos
    const lado = (rnd() * 4) | 0, u = 3 + rnd() * ((lado % 2 ? h : w) - 6), l = (1 + rnd() * 1.5) * p1 * 1.4, hh = (1 + rnd()) * p1;
    const [qx, qy] = [[u, 0.2], [w - 0.2 - hh, u], [u, h - 0.2 - hh], [0.2, u]][lado];
    g.fillStyle = `rgba(165,172,176,${0.25 + rnd() * 0.2})`; g.fillRect(qx, qy, lado % 2 ? hh : l, lado % 2 ? l : hh);
  }
  g.restore();
  // el bisel: el contorno oscuro y la luz del lado de arriba a la izquierda
  g.lineWidth = p1; g.strokeStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.roundRect(p1 / 2, p1 / 2, w - p1, h - p1, RADIO_MARCO); g.stroke();
  g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(0, h); g.closePath(); g.clip();
  g.strokeStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.roundRect(1.5 * p1, 1.5 * p1, w - 3 * p1, h - 3 * p1, RADIO_MARCO - p1); g.stroke();
  g.restore();
  for (const [rx, ry] of rem) remache(g, rx, ry);
}
/** La cara del piloto: el marco tiene 2 de ancho alrededor de la foto; los remaches van por el medio del marco (arriba y a
 *  los costados de la foto) y en las dos puntas de abajo, en la franja del apellido. */
const REMACHES_CARA = (w, h) => [[w * 0.25, 1], [w * 0.5, 1], [w * 0.75, 1], [1, 8], [1, 16], [w - 1, 8], [w - 1, 16], [2.2, h - 2.2], [w - 2.2, h - 2.2]];
function estanteGastado(g, k, altoSec, hueco) {
  const ventana = (x, y, w, h) => {   // la sombra de adentro de una ventana hundida
    const a = g.createLinearGradient(0, y, 0, y + 2.2); a.addColorStop(0, 'rgba(0,0,0,0.42)'); a.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = a; g.fillRect(x, y, w, 2.2);
    const b = g.createLinearGradient(x, 0, x + 1.6, 0); b.addColorStop(0, 'rgba(0,0,0,0.3)'); b.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = b; g.fillRect(x, y, 1.6, h);
    g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x, y + h - 1 / k, w, 1 / k);
  };
  ventana(1.5, 1.5, RACK_W - 3, altoSec - 3);
  ventana(1.5, altoSec + hueco + 1.2, RACK_W - 3, CUADRO - altoSec - hueco - 2.4);
  const yh = altoSec + hueco / 2;
  marcoGastado(g, k, RACK_W, CUADRO, 91, [[3, yh], [RACK_W / 2, yh], [RACK_W - 3, yh]]);
}
/** LA CHAPA DE ATRAS: el canto de arriba con su luz y su sombra, una fila de remaches, las juntas entre paneles, tornillos en
 *  algunos huecos entre relojes y en las puntas, y la mugre. `h` = desde el borde de arriba de la chapa hasta abajo. */
function chapaGastada(g, k) {
  const rnd = azarHud(4242), h = H - (CUADROS_Y - CHAPA.Y);
  // el canto de arriba: un filo de luz y la sombra que tira hacia abajo
  g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(0, 0, W, 1 / k);
  const sb = g.createLinearGradient(0, 1 / k, 0, 2.4); sb.addColorStop(0, 'rgba(0,0,0,0.3)'); sb.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sb; g.fillRect(0, 1 / k, W, 2.4);
  // la mugre de abajo (donde apoya la mano) y las manchas
  const sd = g.createLinearGradient(0, h - 9, 0, h); sd.addColorStop(0, 'rgba(26,20,12,0)'); sd.addColorStop(1, 'rgba(26,20,12,0.22)');
  g.fillStyle = sd; g.fillRect(0, h - 9, W, 9);
  desgaste(g, k, rnd, 0, 0, W, h, { manchas: 30, rayones: 45, fuerza: 1.5 });
  // los huecos entre relojes (el de la cara y el del estante incluidos): una junta, con un remache arriba (21/12: sin tornillos
  // en el medio ni remache abajo — quedaban pegados a los numeros de los relojes de al lado)
  for (let i = 0; i <= 9; i++) {
    const gx = COL(i) - AIRE / 2;
    {
      g.fillStyle = 'rgba(0,0,0,0.38)'; g.fillRect(gx - 0.5 / k, CHAPA.Y, 1 / k, CUADRO);
      g.fillStyle = 'rgba(255,255,255,0.09)'; g.fillRect(gx + 0.5 / k, CHAPA.Y, 1 / k, CUADRO);
      for (const ry of [CHAPA.Y + 3]) {   // el remache sobre la junta
        g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.arc(gx + 0.1, ry + 0.1, 0.5, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(200,208,212,0.5)'; g.beginPath(); g.arc(gx - 0.12, ry - 0.12, 0.26, 0, Math.PI * 2); g.fill();
      }
    }
  }
  // la fila de remaches del canto de arriba
  for (let x = 3.5; x < W - 2; x += 6.5) {
    g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.arc(x + 0.08, 1.15, 0.42, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(205,212,216,0.42)'; g.beginPath(); g.arc(x - 0.1, 1.0, 0.2, 0, Math.PI * 2); g.fill();
  }
  // las puntas: un tornillo en cada esquina de la chapa, en el margen
  for (const tx of [MARGEN / 2, W - MARGEN / 2]) for (const ty of [CHAPA.Y + 3.5, h - 5]) tornillo(g, k, tx, ty, 1.05, rnd() * Math.PI, rnd() < 0.3);
}

// EL CUENTAKILOMETROS SUELTO. Queda para el unico modo que no tiene NI objetivo NI record contra
// que medirse (PERSECUCION): ahi no hay cinta posible y el kilometraje vuelve a ser lo que era, un
// contador abierto arriba a la izquierda. Con objetivo o en POR LA PATRIA el numero vive adentro de
// la cinta (ver `cinta`), que es donde significa algo.
//
// Lo que lo hace instrumento y no marcador: el entero grande en ambar, la DECIMA chica y apagada
// adentro de su ventanita —el tambor de decimas de un odometro, que es la parte que se ve girar—
// y la unidad al costado. A 100 m/s la decima cambia una vez por segundo: es el unico numero del
// HUD que se mueve solo y sin que hagas nada, y de ahi le viene el peso.
const ODO_DEC = '#a2762f';   // el ambar del acento, apagado: misma familia, otro plano

/** EL PUNTAJE, en una placa como la del odometro (CICLO DE MUERTE: la cinta de arriba es del blanco). */
// LOS PUNTOS QUE SUMAN Y RESTAN, AL LADO DEL NUMERO (23/11, el autor: "que aparezcan desde abajo y se sumen hacia arriba
// en verde cuando suman, y se resten desde ahi partiendo desde el numero hacia abajo con el - y desaparezcan"). Cada salto
// del puntaje de mas de PTS_MIN (lo que va sumando el vuelo solo es de a poco: no cuenta) sale como un numerito: el que
// SUMA nace abajo y sube hasta el numero, verde, y se funde en el; el que RESTA sale del numero hacia abajo, rojo, y se
// apaga. Lo dibuja quien dibuja el puntaje (`ptsEn`: la placa de puntos o la cinta de POR LA PATRIA).
const PTS_MIN = 40, PTS_DUR = 1100, PTS_BAJA = 14;
const ptsFlot = [];
let ptsAntes = null;
// (6/12) con su MOTIVO si lo trae ("+100 · 12 KM": core/fx.js puntosArriba.motivos); `der`: el texto termina en x (DESTREZA:
// a la izquierda de la placa de arriba a la derecha, sin tapar sus renglones)
// LOS PUNTOS QUE VUELAN (11/12, el autor: "que aparezca cerca del elemento y vaya hacia el coso de puntajes"): el "+N"
// nace donde paso la cosa (core/fx.js puntosArriba.vuelan, en px del mundo), salta un poco ahi y despues se va acelerando
// en arco hasta el numero del marcador; recien al llegar el numero sube (ptsMostrado) y sale el "+N · motivo" de al lado.
const VUELA = { NACE: 260, VIAJE: 620, ARCO: 26, GRANDE: 3.5, CHICO: 1.75 };   // (17/12, el autor via DEMO: la mitad — eran 7 y 3,5)
/** EL DAÑO QUE VUELA A LA SALUD (12/12, core/fx.js danoVuela): el mismo salto y el mismo arco que los puntos, en rojo y con
 *  "-N", hasta el centro del reloj de SALUD (tx, ty). No mueve ni agranda nada del tablero: vuela por encima. */
const DANO_BAJO = 7;   // px de grilla debajo del centro del avion donde nace
const DANO_ROJO = '#ff4a3a';   // (17/12) la regla de lo que vuela: AMARILLO = puntaje ganado (el de los PTS, P.accent — el autor: "amarillo, como el puntaje"), rojo = daño (o puntaje perdido)
function danoVuelan(tx, ty) {
  const ahora = performance.now(), L = danoVuela;
  if (!L.length) return;
  ctx.save(); ctx.textAlign = 'center';
  for (let i = L.length - 1; i >= 0; i--) {
    const v = L[i], e = ahora - v.t0;
    if (e >= VUELA.NACE + VUELA.VIAJE || !(S.state === 'play' || S.state === 'takeoff')) { L.splice(i, 1); continue; }
    const x0 = v.x / U, y0 = v.y / U;
    let x, y, sz, a = 1;
    if (e < VUELA.NACE) {
      const k = e / VUELA.NACE, rebote = 1 + 0.35 * Math.sin(Math.min(1, k * 1.6) * Math.PI);
      // (12/12, el autor via DEMO: nace JUSTO DEBAJO del avion y de ahi vuela al reloj)
      x = x0; y = y0 + DANO_BAJO + 2 * k; sz = VUELA.GRANDE * Math.min(1, 0.4 + k * 1.6) * (k < 0.6 ? rebote : 1);
    } else {
      const k = (e - VUELA.NACE) / VUELA.VIAJE, q = k * k;
      const xa = x0, ya = y0 + DANO_BAJO + 2, cx = (xa + tx) / 2, cy = ty - 2;   // (baja y despues cruza: el reloj esta abajo a la izquierda)
      x = (1 - q) * (1 - q) * xa + 2 * (1 - q) * q * cx + q * q * tx;
      y = (1 - q) * (1 - q) * ya + 2 * (1 - q) * q * cy + q * q * ty;
      sz = VUELA.GRANDE + (VUELA.CHICO - VUELA.GRANDE) * q; a = k > 0.85 ? 0.4 + 0.6 * (1 - k) / 0.15 : 1;
    }
    ctx.globalAlpha = a; ctx.font = `bold ${sz.toFixed(2)}px monospace`;
    const txt = String(v.n);   // (17/12, el autor via DEMO: sin el "-": el ROJO que vuela a la SALUD ya es daño)
    ctx.fillStyle = '#0a0e11'; ctx.fillText(txt, x + 0.5, y + 0.5);
    ctx.fillStyle = DANO_ROJO; ctx.fillText(txt, x, y);
    // (15/12) LA CAUSA, encima del numero y del mismo color: nace junto al avion y viaja con el
    if (v.mot) {
      ctx.font = `bold ${(sz * 0.62).toFixed(2)}px monospace`;
      ctx.fillStyle = '#0a0e11'; ctx.fillText(v.mot, x + 0.5, y - sz * 0.95 + 0.5);
      ctx.fillStyle = DANO_ROJO; ctx.fillText(v.mot, x, y - sz * 0.95);   // (17/12: el mismo rojo que el numero)
    }
  }
  ctx.restore();
}
const llegaron = [];   // los motivos de los que aterrizaron este cuadro
/** El puntaje que muestra el marcador: el real menos lo que todavia esta en el aire. */
export function ptsMostrado() {
  const L = puntosArriba.vuelan, fin = performance.now() - VUELA.NACE - VUELA.VIAJE;
  for (let i = L.length - 1; i >= 0; i--) if (L[i].t0 < fin) { if (L[i].mot) llegaron.push(L[i].mot); L.splice(i, 1); }   // (si nadie los dibujo, igual aterrizan)
  let enAire = 0; for (const v of L) enAire += v.n;
  return Math.max(0, run.score - enAire);
}
function ptsVuelan(tx, ty) {
  const ahora = performance.now(), L = puntosArriba.vuelan;
  ctx.save(); ctx.textAlign = 'center';
  for (let i = L.length - 1; i >= 0; i--) {
    const v = L[i], e = ahora - v.t0;
    if (e >= VUELA.NACE + VUELA.VIAJE || !(S.state === 'play' || S.state === 'takeoff')) { if (v.mot) llegaron.push(v.mot); L.splice(i, 1); continue; }
    const x0 = v.x / U, y0 = v.y / U;   // del mundo a la grilla del HUD
    let x, y, sz, a = 1;
    if (e < VUELA.NACE) {               // EL SALTO: aparece grande junto a la cosa y sube un poquito
      const k = e / VUELA.NACE, rebote = 1 + 0.35 * Math.sin(Math.min(1, k * 1.6) * Math.PI);
      x = x0; y = y0 - 4 * k; sz = VUELA.GRANDE * Math.min(1, 0.4 + k * 1.6) * (k < 0.6 ? rebote : 1);
    } else {                            // EL VIAJE: acelera en arco hasta el numero y se achica
      const k = (e - VUELA.NACE) / VUELA.VIAJE, q = k * k;
      const xa = x0, ya = y0 - 4, cx = (xa + tx) / 2, cy = Math.min(ya, ty) - VUELA.ARCO;
      x = (1 - q) * (1 - q) * xa + 2 * (1 - q) * q * cx + q * q * tx;
      y = (1 - q) * (1 - q) * ya + 2 * (1 - q) * q * cy + q * q * ty;
      sz = VUELA.GRANDE + (VUELA.CHICO - VUELA.GRANDE) * q; a = k > 0.85 ? 0.4 + 0.6 * (1 - k) / 0.15 : 1;
    }
    ctx.globalAlpha = a; ctx.font = `bold ${sz.toFixed(2)}px monospace`;
    // (17/12, el autor via DEMO: sin el "+"; lo VERDE que vuela al puntaje es ganancia, lo ROJO es daño — ningun puntaje en
    // naranja o blanco: el color que pide quien llama ya no cuenta)
    const txt = v.n.toLocaleString('es-AR');
    ctx.fillStyle = '#0a0e11'; ctx.fillText(txt, x + 0.5, y + 0.5);
    ctx.fillStyle = P.accent; ctx.fillText(txt, x, y);
    if (v.mot && e < VUELA.NACE + VUELA.VIAJE * 0.4) {   // el motivo, chiquito abajo, mientras arranca
      ctx.font = 'bold 3px monospace'; ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = '#0a0e11'; ctx.fillText(v.mot, x + 0.5, y + sz * 0.7 + 0.5);
      ctx.fillStyle = P.accent; ctx.fillText(v.mot, x, y + sz * 0.7);
    }
  }
  ctx.restore();
}
function ptsEn(x, y, w, der, lugar) {   // (22/12) `lugar` {x, y}: en la chapa de arriba el numerito cuelga debajo, con su fondo: al lado del numero ya no hay negro libre
  ptsVuelan(der ? x - 6 : x + w / 2, y - 3);
  const ahora = performance.now(), mostr = ptsMostrado(), d = mostr - (ptsAntes ?? mostr);
  ptsAntes = mostr;
  const mot = puntosArriba.motivos.splice(0).concat(llegaron.splice(0)).join(' · ');
  if (Math.abs(d) >= PTS_MIN) ptsFlot.push({ n: Math.round(d), t0: ahora, mot, fila: ptsFlot.filter(f => ahora - f.t0 < PTS_DUR * 0.6).length });   // (fila: dos juntos no se pisan)
  // (7/12, el autor: "los +120 de los puntajes achicarlos a la mitad de tamaño"): 7 px → 3,5
  ctx.save(); ctx.textAlign = der ? 'right' : 'center'; ctx.font = 'bold 3.5px monospace';
  const tx = lugar ? lugar.x : der ? x : x + w / 2, yb = lugar ? lugar.y : y, baja = lugar ? 5 : PTS_BAJA;
  for (let i = ptsFlot.length - 1; i >= 0; i--) {
    const f = ptsFlot[i], e = (ahora - f.t0) / PTS_DUR;
    if (e >= 1) { ptsFlot.splice(i, 1); continue; }
    const suma = f.n > 0, k = 1 - (1 - e) * (1 - e);   // (frena al llegar)
    const yy = (suma ? yb + baja - k * baja : yb + k * baja) + (f.fila || 0) * (lugar ? 6.5 : 4.5);
    ctx.globalAlpha = suma ? (e < 0.75 ? 1 : (1 - e) / 0.25) : 1 - e;
    const txt = Math.abs(f.n).toLocaleString('es-AR') + (f.mot ? ' · ' + f.mot : '');   // (17/12: sin signo — lo dice el color)
    if (lugar) { const tw = ctx.measureText(txt).width; fondoLengueta(tx - tw - 2, yy - 4.1, tw + 4.5, 5.8, suma ? P.accent : DANO_ROJO, true); }
    ctx.fillStyle = '#0a0e11'; ctx.fillText(txt, tx + 0.5, yy + 0.5);
    ctx.fillStyle = suma ? P.accent : DANO_ROJO; ctx.fillText(txt, tx, yy);
  }
  ctx.restore();
}
function drawPuntos(x, y) {
  const pts = String(Math.floor(ptsMostrado()));
  ctx.font = 'bold 9px monospace';
  const w = Math.max(46, ctx.measureText(pts).width + 24);
  plate(x, y, w, 12);
  ctx.textAlign = 'left'; ctx.fillStyle = P.accent; ctx.fillText(pts, x + 4, y + 9);
  ptsEn(x + 4, y + 9, ctx.measureText(pts).width);
  ctx.font = F_ROT; ctx.fillStyle = P.dim; ctx.textAlign = 'right';
  ctx.fillText(T('hud_pts'), x + w - 3, y + 9);
  // EL MULTIPLICADOR DEL TURBO (9/12, el autor: "el puntaje y un multiplicador al lado mientras estas en turbo"): con la
  // poscombustion prendida, x1,5 en naranja pegado a la caja, latiendo (data/tuning.js TURBO_K)
  if (run.boost && S.state === 'play') {
    const txt = 'x' + String(TURBO_K).replace('.', ','), lat = 0.75 + 0.25 * Math.sin(run.t * 10);
    ctx.font = 'bold 9px monospace'; const tw = ctx.measureText(txt).width + 8;
    plate(x + w + 2, y, tw, 12);
    ctx.globalAlpha = lat; ctx.textAlign = 'center'; ctx.fillStyle = '#ff9a3a'; ctx.fillText(txt, x + w + 2 + tw / 2, y + 9);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
}
/** INFORMANDO UBICACION (26/11, el autor: "subiendo, mientras lanzo radar y se llena el porcentaje, que se represente con
 *  un indicador grande que diga INFORMANDO UBICACION y se rellene tipo torta… arma algo"): arriba al centro, una torta que
 *  se llena (azul; verde al completarse) con la antena emitiendo adentro, y abajo el rotulo y el porcentaje. Sin radar
 *  prendido, la torta quieta y PRENDE EL RADAR titilando. `inf` = { p 0..1, on }. */
function drawInforme(inf) {
  const cx = Math.round(W / 2), cy = 30, R = 14, t = performance.now() / 1000;   // (arriba: mas abajo pisaba el avion)
  // (26/11, el autor: "no hace falta el porcentaje… en el final un icono de radar azul, y toda la barra y el texto azul")
  const p = Math.max(0, Math.min(1, inf.p)), lleno = p >= 1, col = '#5ab4ff';
  ctx.save();
  // el fondo y la torta
  ctx.fillStyle = 'rgba(8, 14, 20, 0.82)'; ctx.beginPath(); ctx.arc(cx, cy, R + 3, 0, Math.PI * 2); ctx.fill();
  if (p > 0) {
    ctx.fillStyle = col; ctx.globalAlpha = lleno ? 0.85 : 0.55;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R + 2.5, 0, Math.PI * 2); ctx.stroke();
  // las marcas de cuarto
  for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + i * Math.PI / 2; px(Math.round(cx + Math.cos(a) * (R + 2.5)) - 1, Math.round(cy + Math.sin(a) * (R + 2.5)) - 1, 2, 2, col); }
  // AL TERMINAR, EL RADAR: la pantallita con su barrido, en blanco sobre el azul lleno
  if (lleno) {
    ctx.strokeStyle = '#e8f4ff'; ctx.lineWidth = 1;
    for (const k of [1, 0.6]) { ctx.beginPath(); ctx.arc(cx, cy, 9 * k, 0, Math.PI * 2); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(cx - 9, cy); ctx.lineTo(cx + 9, cy); ctx.moveTo(cx, cy - 9); ctx.lineTo(cx, cy + 9); ctx.stroke();
    const a = t * 4; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9); ctx.stroke();
  }
  // LA ANTENA: el mastil, la punta y las ondas que salen (laten mientras emite)
  ctx.strokeStyle = '#e8f4ff'; ctx.fillStyle = '#e8f4ff'; ctx.lineWidth = 1.2;
  if (!lleno) {
  ctx.beginPath(); ctx.moveTo(cx, cy + 9); ctx.lineTo(cx, cy - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 5, cy + 9); ctx.lineTo(cx, cy + 3); ctx.lineTo(cx + 5, cy + 9); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy - 3, 1.6, 0, Math.PI * 2); ctx.fill();
  for (let k = 1; k <= 3; k++) {
    const fase = inf.on ? ((t * 1.6 + k / 3) % 1) : 0.4;
    ctx.globalAlpha = inf.on ? 0.25 + 0.75 * (1 - fase) : 0.25;
    const r = 3 + k * 3.2;
    ctx.beginPath(); ctx.arc(cx, cy - 3, r, -Math.PI * 0.85, -Math.PI * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy - 3, r, -Math.PI * 0.4, -Math.PI * 0.15); ctx.stroke();
  }
  }
  ctx.globalAlpha = 1;
  // EL ROTULO y el porcentaje (o PRENDE EL RADAR)
  // (en monospace: la letra de los avisos no tiene la Ó)
  const r1 = T(lleno ? 'busq_informado' : 'busq_informa_grande');
  const r2 = !inf.on && !lleno ? T('busq_prende_radar') : '';
  ctx.font = 'bold 6px monospace';
  const lw = Math.ceil(Math.max(ctx.measureText(r1).width, ctx.measureText(r2).width)) + 8;
  ctx.fillStyle = 'rgba(8, 14, 20, 0.82)'; ctx.fillRect(Math.round(cx - lw / 2), cy + R + 5, lw, r2 ? 17 : 10);
  ctx.textAlign = 'center'; ctx.fillStyle = col;
  ctx.fillText(r1, cx, cy + R + 12);
  if (!inf.on && !lleno) { if (Math.sin(t * 8) > -0.3) { ctx.fillStyle = P.warn; ctx.fillText(r2, cx, cy + R + 19); } }

  ctx.textAlign = 'left';
  ctx.restore();
}
/** Un contador de la mision ({ rot, n, de }): el rotulo apagado y la cuenta, en verde al completarse. */
function drawContador(x, y, c) {
  const num = c.n + '/' + c.de;
  ctx.font = 'bold 9px monospace'; const nw = ctx.measureText(num).width;
  ctx.font = F_ROT; const rw = ctx.measureText(c.rot).width;
  const w = Math.max(46, Math.ceil(4 + rw + 6 + nw + 4));
  plate(x, y, w, 12);
  // (centrado VERTICAL en la placa de 12 — 26/11, el autor)
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left'; ctx.font = F_ROT; ctx.fillStyle = P.dim; ctx.fillText(c.rot, x + 4, y + 6.5);
  ctx.font = 'bold 9px monospace'; ctx.fillStyle = c.n >= c.de ? '#7fe07a' : P.accent; ctx.textAlign = 'right';
  ctx.fillText(num, x + w - 4, y + 6.5); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
}
/** LOS COLORES DE LA AMENAZA (modos sueltos, 18/10): verde al arrancar, ambar, rojo al final. */
const OLEADA_COL = ['#7fc8a0', '#c9c25a', P.accent, '#e0703c', P.warn];
// ---------- LA CHAPA DE ARRIBA (22/12/2026, el autor, entre dos muestras: "La A, sobria") ----------
// Lo mismo que antes, en los mismos lugares y del mismo tamaño, con el material de los relojes de abajo: chapa gastada con ventanas negras en los
// Skyhawk y los demas, panel negro con tubo verde en el Super Etendard. Las piezas estan en render/barra_alta.js; aca, que dice cada instrumento.
// Cada parte se apaga sola y vuelve el dibujo de antes, que quedo entero: BARRA (radar, ruta y PTS), MISILES y ESCUADRILLA (la columna y sus
// lenguetas). En la cabina sigue el de antes.
const CHAPA_A = { BARRA: true, MISILES: true, ESCUADRILLA: true, AMENAZA: true };
const conChapa = parte => CHAPA_A[parte] && !enCabina();
let avionA = null;   // el avion de este cuadro (la silueta de la ruta y de la columna)
function prestaAlta(av) {
  if (enCabina()) return;
  avionA = av; const su = av === 'supere'; if (su) kitSu.prestar(prestaSu());
  alta.prestar({ su, sky: esSkyhawk(av), avion: av, tornillo, remache, desgaste, azar: azarHud, icono: iconoEn });
}
/** Anota la caja como lo hace `plate`; `propia`: tiene su luz de noche, el tablero de noche no la tiñe (placasLuz). */
const cajaA = (x, y, w, h) => placas.push({ x: x + placaDx, y, w, h, id: zonaId, propia: true });

/** EL RADAR Y LAS ALARMAS. Los mismos estados que drawAlerta: FUERA DE RADAR, ZONA RADAR (verde, o azul la nuestra), DETECTANDO, que late con su
 *  marco, y las cuatro alarmas rojas con el reloj del escondite abajo. */
function radarA(x, y, n, prog, fuera, propio, bandera) {
  if (propio && fuera) fuera = false; else propio = false;
  const dt = alertaKT < 0 || run.t < alertaKT ? 0 : Math.min(0.1, run.t - alertaKT); alertaKT = run.t;
  alertaK = n > 0 ? Math.min(1, alertaK + dt / RADAR_ENTRA) : Math.max(0, alertaK - dt / RADAR_ENTRA);
  const visto = !(prog > 0), det = !fuera && !propio && run.detection > 0.001, lat = Math.sin(run.t * 14) > 0, azul = propio || bandera === 'arg';
  const w = anchoEsqA(), h = ALERTA_H, su = alta.esSu(), VF = kitSu.VF, kA = 1 - alertaK;
  cajaIzq.der = x + w; cajaIzq.abajo = y + h; cajaZona = { x, y, w, h }; cajaA(x + RADAR_W - 1, y, w - RADAR_W + 1, h); cajaA(x, y, RADAR_W, h);   // (las mismas dos cajas que en la cabina)
  const txt = T(det ? 'hud_detectando' : fuera ? 'hud_fuera_radar' : 'hud_zona_radar'), bw = bandera && !fuera && !det ? BANDERA_W + 2 : 0;
  const prende = n > 0 ? !visto || Math.floor(run.t * 8) % 2 === 0 : fuera ? false : det ? lat : true;   // la lampara del costado
  // el reloj del escondite y el titileo del ultimo cuarto (ver balizasAlerta)
  const resta = 1 - prog, u = Math.max(0, Math.min(1, (BARRA_POCO - resta) / BARRA_POCO)), ciclos = CUARTO_S * (TITILA_HZ[0] * u + (TITILA_HZ[1] - TITILA_HZ[0]) * u * u / 2);
  const titila = resta <= BARRA_POCO && ciclos % 1 >= 0.5, baja = resta <= BARRA_POCO ? titila : Math.floor(run.t * 4) % 2 === 1;
  const modo = i => i > n ? 'off' : i > alertaDe && run.t - alertaT < ALERTA_NUEVA_S ? (Math.floor(run.t * 12) % 2 === 0 ? 'golpe' : 'on') : i === n && !visto && baja ? 'baja' : 'on';
  const contacto = n > 0 && (visto ? Math.floor(run.t * 8) % 2 === 0 : Math.floor(run.t * 2.5) % 2 === 0) && !(run.chapitasOnda > 0);
  // la barra roja, y con el PODER RASANTE su neon y sus rayos
  const reloj = (bx, by, bl, alto, col, surco) => {
    ctx.fillStyle = surco; ctx.fillRect(bx, by, bl, alto); if (!titila) { ctx.fillStyle = col; ctx.fillRect(bx, by, bl * resta, alto); }
    if (!run.alarmaRas) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = AB_NEON; ctx.globalAlpha *= 0.7 + 0.25 * Math.sin(run.t * 23); ctx.lineWidth = 0.7; ctx.strokeRect(bx - 1, y + 1.6, bl + 2, h - 3.2); ctx.restore();
    rayosZona(bx, by - 2, bl, 4, bl * resta);
  };
  const alarmaZ = (cx, ancho) => { if (alertaK >= 1) balizasZ.push({ x: cx - ancho / 2, y: y + 3.5, w: ancho, h: 6, desde: placas.length }); };
  if (su) {
    const c = n > 0 ? VF.roja : azul ? VF.azul : fuera ? VF.md : det ? VF.luz : VF.cl, tw = w - 15, cx = x + 9.5, cy = y + 7.5, ax = x + 16, aw = tw - 17.5;
    alta.negro('radar', x, y, w, h, [[1.5, 1.2, tw, h - 2.4]]);
    const aro = fuera && !n ? VF.os : c === VF.roja ? VF.cl : c, rayo = azul && !n ? VF.azul : VF.cl;
    alta.pantallaRadar(cx, cy, 4.4, { aro, lejos: aro, cerca: rayo, punta: rayo }, fuera && !n ? null : run.t * RADAR_GIRO);
    if (contacto) alta.punto(cx + 2, cy - 2, 0.9, VF.roja, visto ? 1 : 0);
    if (kA > 0) {
      ctx.save(); ctx.globalAlpha *= kA; if (bw) banderita(ax + 1.5, y + 4.5, bandera);
      alta.letraLuz(txt, kitSu.fT(8.2), det && !lat ? VF.md : c, ax + (aw + bw) / 2, y + 10.1, aw - bw - 2, fuera ? 0 : 0.7);
      if (det && lat) alta.marcoLuz(ax - 0.4, y + 2.6, aw + 0.4, h - 5.2, VF.luz, 0.8, 0.6, 1); ctx.restore();
    }
    if (alertaK > 0) {
      ctx.save(); ctx.globalAlpha *= alertaK; const p = aw / 4;
      for (let i = 1; i <= EST_MAX; i++) {
        const m = modo(i), on = m === 'on' || m === 'golpe', bx = ax + (i - 1) * p + 0.5;
        alta.pega('alarmaSu:' + m + p.toFixed(2), bx, y + 3, p - 1, 6.6, 2, (g, k) => {
          g.save(); g.fillStyle = on ? (m === 'golpe' ? '#ffe6dc' : VF.roja) : m === 'baja' ? '#6b1d12' : VF.off; if (on) alta.brillo(g, k, VF.roja, 1); g.fillRect(0, 0, p - 1, 6.6); g.restore();
          g.font = kitSu.fT(6.4); g.textAlign = 'center'; g.fillStyle = on ? '#200400' : '#1d4a28'; g.fillText('!', (p - 1) / 2, 5.6);
        });
        alarmaZ(bx + (p - 1) / 2, p - 1);
      }
      reloj(ax + 0.5, y + 10.7, aw - 1, 1.2, VF.roja, VF.off); ctx.restore();
    }
    alta.tuboVidrio(x + 1.5, y + 1.2, tw, h - 2.4); alta.tubito(x + w - 8.6, y + 1.8, 3.4, 11.4, prende ? (n > 0 ? '#ff4a2a' : azul ? '#62c8ff' : '#7dff6a') : null);
    chapitasRadar(x + 5, y + 3); ctx.textAlign = 'left'; return;
  }
  const xt = x + 17.5, wt = w - 28.5, cx = x + 10.3, cy = y + 7.5, apagado = fuera && !n;
  alta.chapa('radar', x, y, w, h, [[4.4, 1.6, 11.8, 11.8, 'o'], [17.5, 1.8, wt, 11.4], [w - 9.2, 1.3, 4.4, 12.4, 1.4]], alta.orejas(w, h), 3);
  const nuestro = propio || (bandera === 'arg' && !n), V = nuestro ? RADAR_AZUL : apagado ? { ...RADAR_GRIS, aro: alta.pintado('#56646b'), lejos: alta.pintado('#3f4a50') } : n > 0 || (det && lat) ? RADAR_VERDE : RADAR_OPACO;
  alta.pantallaRadar(cx, cy, 4.9, V, apagado ? null : run.t * RADAR_GIRO, apagado ? '' : nuestro ? 'rgba(40,90,150,0.25)' : 'rgba(40,130,60,0.22)');
  if (contacto) alta.punto(cx + 2.1, cy - 2.1, 0.95, visto ? '#ff4a32' : '#8a2618', visto ? 1 : 0);
  alta.luz(x + 4.4, y + 1.6, 11.8, 11.8, 0.3, 1.1, true);
  if (kA > 0) {
    ctx.save(); ctx.globalAlpha *= kA; if (bw) banderita(xt + 2.5, y + 4.5, bandera);
    ctx.font = avisoFont(9); ctx.textAlign = 'center'; ctx.fillStyle = det ? (lat ? RADAR_VERDE.punta : RADAR_VERDE.cerca) : fuera ? alta.pintado('#d5dedd') : azul ? '#6fb6ff' : '#6fe07d'; ctx.fillText(txt, xt + (wt + bw) / 2, y + 10);
    if (det && lat) alta.marcoLuz(xt + 0.3, y + 2.1, wt - 0.6, 10.8, RADAR_VERDE.punta, 0.8, 0.7, 1.1);   // (parpadea al mismo latido que la palabra, como el borde de antes)
    ctx.restore();
  }
  if (alertaK > 0) {
    ctx.save(); ctx.globalAlpha *= alertaK; const p = (wt - 4) / 4;
    for (let i = 1; i <= EST_MAX; i++) {
      const m = modo(i), fx = xt + 2 + p * (i - 0.5); alta.foco(fx, y + 6.4, 2.9, m === 'golpe' ? '#fff1e8' : m === 'on' ? '#ff3b26' : null, m === 'baja' ? '#8a2618' : '#3a1a16'); alarmaZ(fx, 5.8);
    }
    reloj(xt + 2, y + 11, wt - 4, 1.1, '#ff3b26', '#2a3236'); ctx.restore();
  }
  // (23/12, el autor: "la luz de abajo esta desalineada con las de arriba… usaria otro estilo de luz, algo tipo tubito o fusible", "vertical"): del alto de la ventana
  alta.tubito(x + w - 8.7, y + 1.8, 3.4, 11.4, prende ? (n > 0 ? '#ff3b26' : azul ? '#5ab4ff' : '#58e06a') : null);
  alta.luz(xt, y + 1.8, wt, 11.4, 0.1); chapitasRadar(x + 5, y + 3); ctx.textAlign = 'left';
}

/** LA RUTA (y en POR LA PATRIA, los km). Lo mismo que `cinta`: la via con las zonas del radar y de busqueda, el puerto, el buque o la bandera, el
 *  avion que volas con sus km encima y, en su ventana, el nombre corto y el total. */
function rutaA(o) {
  const su = alta.esSu(), VF = kitSu.VF, lugar = lugarMedioA(), py = MARGEN, hP = FILA_A, letra = s => (su ? kitSu.fT(s * 1.12) : s + 'px monospace');
  const tinta = su ? VF.luz : alta.pintado('#fff1e8'), gris = su ? VF.md : alta.pintado('#aeb9bd'), rojo = su ? VF.roja : P.warn, ambar = su ? VF.amb : P.accent;
  if (o.b == null) {
    ctx.font = letra(5.4); const an = ctx.measureText(o.a).width, aw = Math.max(an, ctx.measureText(o.justa || '').width); ctx.font = letra(4); const uw = o.uni ? ctx.measureText(o.uni).width + 2 : 0;
    const w = Math.ceil(aw + uw + 26), x = Math.round(W / 2 - w / 2), kx = x + 18.5; cajaA(x, py, w, hP);
    if (su) alta.negro('km', x, py, w, hP, [[1.5, 1.2, w - 3, hP - 2.4]]); else alta.chapa('km', x, py, w, hP, [[4.4, 1.8, w - 8.8, 11.4]], alta.orejas(w, hP), 9);
    alta.avion(x + 11.5, py + 7.5, 9, su ? VF.cl : tinta); ctx.textAlign = 'left';
    ctx.font = letra(5.4); ctx.fillStyle = su ? VF.cl : P.accent; ctx.fillText(o.a, kx + aw - an, py + 9.4); if (o.uni) { ctx.font = letra(4); ctx.fillStyle = gris; ctx.fillText(o.uni, kx + aw + 2, py + 9.4); }
    if (su) alta.tuboVidrio(x + 1.5, py + 1.2, w - 3, hP - 2.4); else alta.luz(x + 4.4, py + 1.8, w - 8.8, 11.4, 0.15);
    ctx.font = F_ROT; cajaCinta = { x, w, y2: py + hP, h: hP }; return;
  }
  const bx0 = lugar.x, ancho = lugar.w, corto = o.nombre ? nombreCorto(o.nombre) : null;
  ctx.font = letra(4.67); const totW = o.b ? Math.ceil(ctx.measureText(o.b).width) : 0; ctx.font = letra(4); const uniW = o.uni ? ctx.measureText(o.uni).width + 1.5 : 0;
  const puntaW = Math.max(corto ? Math.max(18, ctx.measureText(corto).width) : 0, o.b ? totW + uniW : 0), rotW = o.rot ? ctx.measureText(o.rot).width + 4 : 0;
  const m0 = su ? 1.5 : 4.4, vB = o.b ? puntaW + 5 : 0, xA = bx0 + m0, xB = bx0 + ancho - m0 - vB, vA = xB - (vB ? (su ? 0.6 : 1.8) : 0) - xA;   // las dos ventanas: la via (A) y el blanco (B)
  cajaA(bx0, py, ancho, hP);
  if (su) alta.negro('ruta' + vB.toFixed(1), bx0, py, ancho, hP, [[m0, 1.2, vA, hP - 2.4], ...(vB ? [[xB - bx0, 1.2, vB, hP - 2.4]] : [])]);
  else alta.chapa('ruta' + vB.toFixed(1), bx0, py, ancho, hP, [[m0, 1.8, vA, 11.4], ...(vB ? [[xB - bx0, 1.8, vB, 11.4]] : [])], alta.orejas(ancho, hP), 5);
  const verde = !!o.solta && titilaSuelta(), x0 = Math.round(xA + 5.5 + rotW + (o.desde ? 3 : 0)), x1 = Math.round(xA + vA - 7), L = x1 - x0, y = py + 9, pm = x0 + L * o.prog, ahora = performance.now();
  const fr = f => x0 + L * Math.max(0, Math.min(1, f)), zonas = !o.busca ? [] : o.busca.zonas || (o.busca.f0 != null ? [o.busca] : []);
  ctx.save(); ctx.beginPath(); ctx.rect(xA + 0.4, py + 1.8, vA - 0.8, 11.6); ctx.clip();
  if (o.rot) { ctx.font = letra(4); ctx.textAlign = 'left'; ctx.fillStyle = gris; ctx.fillText(o.rot, xA + 2, py + 9); }
  // la escala pintada y la via punteada
  alta.pega('via:' + L, x0, py, L, hP, 1, g => {
    g.fillStyle = su ? VF.md : alta.pintado('#cfd8d8'); for (let i = 0; i <= 20; i++) { const a = i % 10 === 0 ? 1.5 : i % 5 === 0 ? 1.2 : 0.75; g.fillRect(L * i / 20 - 0.17, 13.1 - a, 0.34, a); }
    g.fillStyle = su ? VF.md : alta.pintado('#6f7c82'); for (let d = 0; d < L; d += 2.4) g.fillRect(d, 9.2, 1.2, 0.6);
  });
  // LA ZONA DE RADAR, verde: donde la cruza una azul (la de buscar) le deja el lugar y la abraza con su filete
  if (o.zonaRadar) {
    const zr = o.zonaRadar; let a = fr(zr.f0); if (zr.retenido) a = Math.max(a, pm + 7);
    if (x1 - a > 1) {
      ctx.globalAlpha = zr.on ? 0.36 + 0.14 * Math.sin(ahora / 260) : 0.25; ctx.fillStyle = RADAR_VERDE.cerca; let q = a;
      for (const [z0, z1] of zonas.map(z => [fr(z.f0), fr(z.f1)]).sort((p, r) => p[0] - r[0])) { if (z1 <= q || z0 >= x1) continue; if (z0 > q) ctx.fillRect(q, y - 2.4, z0 - q, 4.8); q = Math.max(q, z1); }
      if (q < x1) ctx.fillRect(q, y - 2.4, x1 - q, 4.8);
      ctx.globalAlpha = zr.on ? 0.95 : 0.7; ctx.fillStyle = '#58e06a'; ctx.fillRect(a, y - 2.8, x1 - a, 0.4); ctx.fillRect(a, y + 2.4, x1 - a, 0.4); ctx.fillRect(a, y - 2.8, 0.7, 5.6); ctx.globalAlpha = 1;
    }
  }
  for (const z of zonas) {
    const a = fr(z.f0), b = fr(z.f1), vacia = z.estado === 'vacia', col = vacia ? '#6b777d' : z.estado === 'mancha' ? '#7fe07a' : '#5ab4ff';
    ctx.globalAlpha = z.on ? 0.45 + 0.25 * Math.sin(ahora / 140) : vacia ? 0.26 : 0.4; ctx.fillStyle = col; ctx.fillRect(a, y - 2.4, b - a, 4.8);
    ctx.globalAlpha = 1; ctx.fillRect(a, y - 2.4, 0.5, 4.8); ctx.fillRect(b - 0.5, y - 2.4, 0.5, 4.8);
    if (o.busca.zonas) { const m = (a + b) / 2; if (vacia) { ctx.fillStyle = '#8a979d'; ctx.fillRect(m - 2, y, 4, 0.8); } else pregunta(m - 1, y - 2, z.estado === 'mancha' ? '#d8ffd0' : '#d8ecff'); }
  }
  ctx.fillStyle = ambar; ctx.fillRect(x0, y, L * o.prog, 1);
  if (o.barrido) barridoEn(x0, L, y, o.prog, o.barrido);
  if (o.cortes) for (const c of o.cortes) if (c > 0 && c < 1) { ctx.fillStyle = gris; ctx.fillRect(fr(c) - 0.25, y - 1.2, 0.5, 3.2); }
  ctx.fillStyle = verde ? SUELTA_COL : ambar; ctx.fillRect(pm - 0.25, y + 2, 0.5, 2.6);   // (la marca del avion sobre la escala)
  if (o.chancha != null && o.chancha > 0 && o.chancha < 1) gotaEn(x0 + L * o.chancha, y - 0.5, '#7fe08d', 1);
  // LAS PUNTAS: con zoom, el corte desde donde se mide (destella al cambiar); el buque que quedo atras (el escape); o el puerto
  if (o.zoom) {
    if (o.zoom !== zoomVisto) { zoomVisto = o.zoom; zoomT = ahora; }
    const fl = Math.max(0, 1 - (ahora - zoomT) / 700); ctx.fillStyle = fl > 0 && Math.floor(fl * 7) % 2 ? P.accent : gris;
    ctx.fillRect(x0, y - 2, 0.7, 5); ctx.fillRect(x0 - 2.4, y + 0.2, 1, 0.7); ctx.fillRect(x0 - 1.6, y - 0.6, 0.8, 0.7); ctx.fillRect(x0 - 1.6, y + 1, 0.8, 0.7);
  } else { zoomVisto = 0; if (o.desde) alta.iconoA(x0, y, o.desde, '#6b777d'); else alta.iconoA(x0 - 1, y, 'puerto', su ? VF.cl : alta.pintado('#c7d6d2'), gris); }
  if (o.meta === 'buque') alta.iconoA(x1, y, o.buque || 'buque_t42', o.barrido && o.barrido.eco ? '#d8ecff' : rojo);
  else if (o.busca && o.busca.pregunta) pregunta(x1 - 1, y - 2, o.metaCol || rojo); else alta.iconoA(x1 + 1.5, y, 'bandera', o.metaCol || rojo);
  if (o.boost) { ctx.fillStyle = tinta; ctx.globalAlpha = 0.7; for (let i = 1; i <= 3; i++) ctx.fillRect(pm - 3 - i * 3, y + 0.2, 1.8, 0.6); ctx.globalAlpha = 1; }
  alta.avion(pm, y + 0.4, 8.6, verde ? SUELTA_COL : tinta, { sombra: true, giro: o.flip > 0 ? 1 - 2 * o.flip : 1 });
  if (o.a) {   // los km hechos, sobre el avion
    ctx.font = letra(3.67); ctx.textAlign = 'left'; const uw = o.b || !o.uni ? 0 : ctx.measureText(o.uni).width + 1.5, wn = ctx.measureText(o.a).width, xN = kmSigue(aPixel(Math.max(xA + 1.5, Math.min(xA + vA - 1.5 - wn - uw, pm - wn / 2))), o.flip > 0);
    ctx.fillStyle = ambar; ctx.fillText(o.a, xN, py + 5.6); if (uw) { ctx.fillStyle = gris; ctx.fillText(o.uni, xN + wn + 1.5, py + 5.6); }
  }
  ctx.restore();
  if (vB) {
    const cx = xB + vB / 2, c = o.metaCol || rojo, yt = corto ? py + 11.9 : py + 9.3, z = cx - (totW + uniW) / 2; ctx.textAlign = 'left';
    if (corto) { ctx.font = letra(4); ctx.fillStyle = o.solta ? (verde ? SUELTA_COL : '#46b557') : c; ctx.fillText(corto, cx - ctx.measureText(corto).width / 2, py + 6.8); }
    ctx.font = letra(4.67); ctx.fillStyle = c; ctx.fillText(o.b, z, yt); if (o.uni) { ctx.font = letra(4); ctx.fillStyle = o.uniCol || gris; ctx.fillText(o.uni, z + totW + 1.5, yt); }
  }
  if (su) { alta.tuboVidrio(xA, py + 1.2, vA, hP - 2.4); if (vB) alta.tuboVidrio(xB, py + 1.2, vB, hP - 2.4); }
  else { alta.luz(xA, py + 1.8, vA, 11.4, 0.5, 0.9); if (vB) alta.luz(xB, py + 1.8, vB, 11.4, 0.85, 0.8); }
  if (verde) alta.marcoLuz(xA - 0.2, py + 1.6, vA + 0.4, 11.8, SUELTA_COL);
  ctx.font = F_ROT; cajaCinta = { x: bx0, w: ancho, y2: py + hP, h: hP };
}

/** LOS PUNTOS: un contador de tambor que gira hasta el numero (nunca mas de medio segundo); en el Super Etendard, siete segmentos. */
let tamborV = null, tamborT = 0;
function puntosA(baja = 0) {   // (`baja`: cuanto se corre el "+N" si cuelga otra chapa abajo)
  const w = anchoEsqA(), x = W - MARGEN - w, y = MARGEN, h = FILA_A, meta = Math.floor(ptsMostrado()), ahora = performance.now(); cajaA(x, y, w, h); marcaPanelDer(y + h);
  if (tamborV == null || meta < tamborV) tamborV = meta;
  const dt = Math.min(0.1, (ahora - tamborT) / 1000); tamborT = ahora; tamborV = Math.min(meta, tamborV + Math.max(dt * 6, (meta - tamborV) * Math.min(1, dt * 7)));
  const v = Math.floor(tamborV), n = Math.max(6, String(meta).length), turbo = run.boost && S.state === 'play', tx = 'x' + String(TURBO_K).replace('.', ','), lat = 0.75 + 0.25 * Math.sin(run.t * 10);
  if (alta.esSu()) {
    const VF = kitSu.VF; alta.negro('pts', x, y, w, h, [[1.5, 1.2, w - 3, h - 2.4]]);
    ctx.font = kitSu.fT(5.4); ctx.textAlign = 'right'; ctx.fillStyle = VF.md; ctx.fillText(T('hud_pts'), x + w - 5, y + 11.2); const xn = x + w - 7 - ctx.measureText(T('hud_pts')).width;
    ctx.textAlign = 'left'; const nw = kitSu.seg7(String(v), xn, y + 3.7, 7.6, VF.cl, n);
    if (turbo) { ctx.save(); ctx.globalAlpha *= lat; kitSu.testigo(x + 4, y + 4, 11, 7, VF.amb, true); ctx.font = kitSu.fT(5.6); ctx.textAlign = 'center'; ctx.fillStyle = '#1a0f00'; ctx.fillText(tx, x + 9.5, y + 9.5); ctx.restore(); }
    else { ctx.save(); ctx.globalAlpha *= 0.3; kitSu.testigo(x + 4, y + 4, 11, 7, VF.md, false); ctx.font = kitSu.fT(5.6); ctx.textAlign = 'center'; ctx.fillStyle = VF.md; ctx.fillText(tx, x + 9.5, y + 9.5); ctx.restore(); }   // (23/12: apagado, se adivina que es)
    alta.tuboVidrio(x + 1.5, y + 1.2, w - 3, h - 2.4); ctx.textAlign = 'left'; ptsEn(xn - nw, y + 10.5, nw, true, { x: x + w - AMEN_W - 5, y: y + h + 6.2 + baja }); return;
  }
  const dw = Math.min(7, (w - 36) / n), dh = 10.2, xd = x + w - 16.5 - n * dw, yd = y + 7.5 - dh / 2;
  alta.chapa('pts' + n, x, y, w, h, [[xd - x - 0.6, yd - y - 0.3, n * dw + 1.2, dh + 0.6, 0.6], [5, 4, 12.5, 7, 0.6]], alta.orejas(w, h), 7);
  const nor = alta.tiraDigitos('n', dw, dh, P.accent, NUMEROS.fam), cero = alta.tiraDigitos('c', dw, dh, alta.pintado('#4d575c'), NUMEROS.fam);
  let gira = tamborV % 1, p10 = 1;
  for (let i = 0; i < n; i++) {   // (de derecha a izquierda: cada rueda arrastra a la siguiente al pasar del 9 al 0)
    const d = Math.floor(v / p10) % 10, im = i > 0 && v < p10 && !(gira > 0) ? cero : nor;
    if (im) { const k = im.height / (dh * 11); ctx.drawImage(im, 0, (d + gira) * dh * k, im.width, dh * k, xd + (n - 1 - i) * dw, yd, dw, dh); }
    gira = d === 9 ? gira : 0; p10 *= 10;
  }
  alta.sombraTambor(xd, yd, dw, dh, n); alta.luz(xd, yd, n * dw, dh, 0.9, 0.9);
  ctx.save(); if (turbo) ctx.globalAlpha *= lat; alta.vidrio(x + 5.3, y + 4.3, 11.9, 6.4, turbo ? '#ff9a3a' : null); ctx.font = 'bold 6px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = turbo ? '#241000' : alta.pintado('#4d575c'); ctx.fillText(tx, x + 11.2, y + 9.7); ctx.restore();   // (23/12, el autor: "parece un agujero": apagado queda el x1,5 grabado en el vidrio)
  ctx.font = 'bold 5px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = alta.deNoche() ? alta.pintado('#c9d0d0') : '#eef0e8'; ctx.fillText(T('hud_pts'), x + w - 9.7, y + 9.4); ctx.textAlign = 'left';
  const nw = String(v).length * dw; ptsEn(xd + n * dw - nw, y + 10.5, nw, true, { x: x + w - AMEN_W - 5, y: y + h + 6.2 + baja });
}

/** UNA FILA DE MISIL que te engancha: su silueta (con el fogonazo al salir), el nombre y la carga. El color dice CUAL es, el mismo de su zona
 *  alrededor del buque: SEA CAT naranja, SEA WOLF celeste; el SEA DART, ambar mientras carga y rojo cuando te tiene. `viva` = te tiene. */
let anchoMisF = '', anchoMisW = 0;
function misilA(id, x, y, w, nombre, carga, sale, lat, viva, por, titila) {
  const su = alta.esSu(), VF = kitSu.VF, h = MIS_H, u = Math.max(0, Math.min(1, carga)), ROJO = su ? VF.roja : '#ff3b26', AMBAR = su ? VF.amb : '#ffb02e', on = !viva || lat; cajaA(x, y, w, h);
  const col = nombre === 'SEA WOLF' ? (su ? VF.azul : '#6ad0ff') : nombre === 'SEA CAT' ? (su ? VF.amb : '#ff9238') : viva ? ROJO : AMBAR, fuente = su ? kitSu.fT(6.6) : avisoFont(6.2);
  ctx.font = fuente; if (anchoMisF !== fuente || !anchoMisW) { anchoMisF = fuente; anchoMisW = Math.ceil(Math.max(...Object.keys(alta.MISILES).map(q => ctx.measureText(q).width))); }
  const w1 = 17 + anchoMisW, x2 = 2 + w1 + (su ? 0.6 : 1.5), w2 = w - x2 - 2, hv = h - 2.6;
  if (su) alta.negro('misil', x, y, w, h, [[1.2, 0.9, w1 + 0.8, h - 1.8], [x2, 0.9, w - x2 - 1.2, h - 1.8]]); else alta.chapa('misil' + w1, x, y, w, h, [[2, 1.3, w1, hv, 0.6], [x2, 1.3, w2, hv, 0.6]], [], 21);
  const cx = x + 9.1, cy = y + h / 2; ctx.save(); ctx.globalAlpha *= on ? (viva || id === 'radar' ? 1 : 0.7) : 0.45;
  alta.misil(cx, cy, 10.8, nombre, col);
  if (su && on) alta.letraLuz(nombre, fuente, col, x + 16.8, y + 6.7, anchoMisW, 0.7, true); else { ctx.font = fuente; ctx.textAlign = 'left'; ctx.fillStyle = col; ctx.fillText(nombre, x + 16.8, y + (su ? 6.7 : 6.65)); }
  ctx.restore();
  if (sale && lat) alta.pega('fogonazo', cx + 5.5, cy - 0.55, 1.6, 1.1, 1.5, (g, k) => { g.fillStyle = '#ffd27a'; alta.brillo(g, k, '#ff8a2a', 1); g.beginPath(); g.moveTo(0, 0); g.lineTo(1.6, 0.55); g.lineTo(0, 1.1); g.fill(); });
  // la carga: una regla que se llena; en el Super Etendard, diez casilleros
  const bx = x + x2 + 1.2, bw = w2 - 2.4 - (por > 1 ? 9 : 0), by = y + 2.9;
  if (su) {
    const p = bw / 10, bh = h - 5; alta.pega('casillas:' + bw.toFixed(1), bx, by - 0.4, bw, bh, 0, g => { g.fillStyle = '#143a1c'; for (let i = 0; i < 10; i++) g.fillRect(i * p, 0, p - 0.6, bh); });
    alta.barraLuz(bx, by - 0.4, bw, bh, u, col, 10);
  } else {
    alta.pega('regla:' + bw.toFixed(1), bx, by, bw, 4, 0, g => { g.fillStyle = '#23282b'; g.fillRect(0, 0, bw, 1.9); g.fillStyle = alta.pintado('#e8e4d8'); for (let i = 0; i <= 4; i++) g.fillRect((bw - 0.33) * i / 4, 2.4, 0.33, i % 2 ? 0.8 : 1.3); });
    alta.barraLuz(bx, by, bw, 1.9, u, col);
  }
  if (id === 'radar') ecoChapitas(bx, y + 2, bw);
  if (por > 1) { ctx.font = su ? kitSu.fT(6) : uiFont(NUMEROS.fam, 5.4, ''); ctx.textAlign = 'right'; ctx.fillStyle = titila ? '#8a3a26' : ROJO; ctx.fillText('x' + por, x + w - 3, y + 6.5); }
  if (su) { alta.tuboVidrio(x + 1.2, y + 0.9, w1 + 0.8, h - 1.8); alta.tuboVidrio(x + x2, y + 0.9, w - x2 - 1.2, h - 1.8); } else alta.luz(x + 2, y + 1.3, w1, hv, 0.2, 0.8);
  ctx.textAlign = 'left';
}

/** LA COLUMNA DE LA ESCUADRILLA: las mismas filas y los mismos estados que squadPips (1 arriba … N abajo), con la silueta del avion que volas. En los
 *  tableros de chapa es la repisa de SECUNDARIA (22/12, el autor: "el estilo de este no encaja con el resto de la UI creo"): lo de cada renglon va
 *  pintado y el estado lo da su lamparita. En el Super Etendard, el tubo verde. */
function columnaA() {
  cajaSquad(); const manda = alMando(run), vivos = filaOk(run) ? run.orden : filaDeVidas(run.squad, run.lives), n = avionesEnPlaca(), su = alta.esSu(), VF = kitSu.VF, K = SQ_K, X = MARGEN, Wc = SQ_W * K, R = SQ_VPASO * K;
  const ind = indicativoDe(manda), y0 = SQ_TOP_A + SQ_IND_H * K, yF = y0 + K, alto = n * R + 2 * K, yA = ind ? SQ_TOP_A : y0, H0 = y0 + alto - yA, xf = X + 1.1, wf = Wc - 2.2;
  cajaA(X, yA, Wc, H0);
  const dibujaInd = (g, cy, col) => { const f = INDICATIVOS[ind], a = f[0].length * 0.66, b = f.length * 0.66; alta.pintaAlisado(g, f, Wc / 2 - a / 2, cy - b / 2, a, b, col); };
  if (su) alta.negro('columna' + n + ind, X, yA, Wc, H0, [[0, y0 - yA - 0.2, Wc, alto + 0.2]], g => { if (ind) dibujaInd(g, (y0 - yA) / 2 + 0.1, VF.amb); });
  else {
    alta.repisa('columna' + n + !!ind, X, yA, Wc, H0, [...Array(n).keys()].slice(ind ? 0 : 1).map(i => yF - yA + i * R), 13);
    if (ind) alta.pega('indicativo' + ind, X, yA, Wc, y0 - yA + 1, 0, g => { dibujaInd(g, (y0 - yA) / 2 + 0.75, alta.pintado(LUZ.amb)); saltar(g, 2, 1, Wc - 4, 5.6, 34, 41); });
  }
  if (run.peruHud) filasPeruA(yA);
  const fallas = run.fallasAlerta || [], luces = [], filaCy = i => yF + R * (i + 0.5);
  if (!su) for (let i = 0; i < n; i++) if (i !== manda) alta.luz(xf, filaCy(i) - R / 2, wf, R, 0.05, 0.6);   // (de noche, antes que la pintura: el rojo ensuciaba el verde)
  for (let i = 0; i < n; i++) {
    const cy = filaCy(i), suya = (run.enBase || []).find(b => b.n === i), pend = fallas.some(q => q.n === i && run.t < q.t), base = pend ? null : suya, down = !vivos.includes(i) && !pend && !suya, vuela = i === manda && !down;
    const rojo = fallas.some(q => q.n === i && run.t >= q.t && run.t - q.t < FALLA_ALERTA.BEAT + FALLA_ALERTA.TAG1);
    const est = down ? 'caido' : rojo ? 'falla' : base ? (base.cola ? 'cola' : 'taller') : sqVistas.has(i) ? 'falla' : vuela ? 'vuela' : 'activo', E = SQ_EST[est], late = est === 'taller' ? parpadeo(1 - base.t / BASE_T) : 1;
    if (su) {
      if (!vuela && i < n - 1) { ctx.fillStyle = 'rgba(63,181,69,0.25)'; ctx.fillRect(xf + 0.6, cy + R / 2 - 0.1, wf - 1.2, 0.2); }
      renglonTubo(i, cy, VF[E.tubo] || E.tubo, down, late, vuela, xf, wf, R, false, E.signo);
    } else renglonPintado(i, cy, E, down, late, vuela, xf, wf, R);
    if (vuela) alta.flecha(X - 0.3, cy, SQ_EST.vuela.luz);   // la flecha, desde afuera
    luces[i] = E.luz;
    boomPip(i, xf + SQ_P.AVION, cy);
  }
  if (su) alta.tuboVidrio(X, y0 - 0.2, Wc, alto + 0.2);
  // las etiquetas, como en squadPips: la letra, del color de la luz de su renglon
  let ult = -Infinity;
  for (let i = 0; i < n; i++) { if (!tagActiva(i)) continue; const cy = Math.max(filaCy(i), ult + TAG_PASO); ult = cy; tagFalla(i, cy, X, Wc, false); tagDerribado(i, cy, X, Wc, false); tagAviso(i, cy, X, Wc, false, luces[i]); }
}
/** LOS ESTADOS DE UN RENGLON (22/12, el autor): "el seleccionado podria ser el azul, el actual" y "la flecha azul tmb"; "activos VERDES", "con fallas
 *  en rojo", "en cola amarillos", "si esta en reparacion el martillo lo quitamos y ponemos la luz en amarillo titilando", "si esta muerto qeda
 *  apagado" y "lo pintado se pone del color de la luz". `luz`, la lamparita; `pinta`, el numero y el avion; `tubo`, el Super Etendard. El que vuela con
 *  fallas: su luz va en rojo, y el renglon y la flecha siguen en azul. */
const SQ_EST = {
  vuela: { luz: '#62c8ff', pinta: '#8fd2ff', tubo: '#a8e4ff' }, activo: { luz: '#7dff8a', pinta: '#8fb765', tubo: 'cl' }, falla: { luz: '#ff4a2a', pinta: '#d9563c', tubo: 'roja', signo: 'falla' },
  cola: { luz: '#ffd23c', pinta: '#e9b93f', tubo: '#ffd23c', signo: 'cola' }, taller: { luz: '#ffd23c', pinta: '#e9b93f', tubo: '#ffd23c', signo: 'cola' },
  caido: { luz: null, pinta: '#696f72', tubo: '#2c6a3a' },
};
/** Un renglon: el centro del numero, del avion y de la lamparita desde el borde del hueco; `L`, el largo del avion; `NEGRO`, la silueta del caido. */
const SQ_P = { NUM: 1.7, AVION: 5.6, LUZ: 9.6, L: 5.2, NEGRO: '#3f4446' };
/** LOS QUE YA AVISARON SU FALLA quedan en rojo hasta que se arreglen (el que vuela, siempre: sus relojes ya la muestran). Antes del aviso estan
 *  verdes: al tomar el mando los fallados se descubren de a uno, con su chapa que cruje. */
const sqVistas = new Set(); let sqT = 0;
function anotaFallas() {   // (una vez por cuadro, se dibuje la columna como se dibuje)
  if (run.t < sqT) sqVistas.clear(); sqT = run.t;
  for (let i = avionesEnPlaca() - 1; i >= 0; i--) {
    if (!Object.values((run.fallasFlota || [])[i] || {}).some(g => g > 0)) sqVistas.delete(i);
    else if (i === alMando(run) || (run.fallasAlerta || []).some(q => q.n === i && run.t >= q.t)) sqVistas.add(i);
  }
}
/** LA LUZ DEL TALLER (el autor: "parpadeo lento, y a medida qe va llegando a terminarse parpadea mas rapido hasta qe se transforma en verde"): `u`, cuanto
 *  va de la reparacion. De un parpadeo cada dos segundos a tres por segundo —mas rapido se lee como una alarma—; la fase sale de `u`, sin saltos. */
const PARPADEO = { DE: 0.5, A: 3, CURVA: 2 };
function parpadeo(u) {
  const { DE, A, CURVA: c } = PARPADEO, v = Math.max(0, Math.min(1, u)), fase = BASE_T * (DE * v + (A - DE) * Math.pow(v, c + 1) / (c + 1));
  return Math.max(0, Math.min(1, 1 + 2.6 * Math.cos(fase * Math.PI * 2)));
}
/** UN RENGLON DE LA REPISA: el numero y el avion en pintura gastada, y su lamparita. El que vuela, con la luz de la suya sobre la chapa. */
function renglonPintado(i, cy, { luz, pinta, signo }, down, late, vuela, xf, wf, R, peru) {
  const P_ = SQ_P, xs = xf + P_.AVION, lx = xf + P_.LUZ, col = alta.pintado(pinta, 0.35);   // (de noche la alumbra su propia lamparita: apenas se tiñe)
  if (vuela) alta.bañoLuz(xf, cy - R / 2, wf, R, lx, SQ_EST.vuela.luz);
  if (peru) alta.banderaPeru(xf + P_.NUM, cy, down); else alta.numeroPintado(i + 1, xf + P_.NUM, cy, col, uiFont(NUMEROS.fam, 5, ''));
  alta.avion(xs, cy, peru ? 4.7 : P_.L, down ? alta.pintado(P_.NEGRO) : col, { alto: 4.5, gasta: 0.3, cual: peru && 'mirage' });
  if (down) tacha(xs - 0.2, cy, col);
  if (late < 1) alta.lamparita(lx, cy, null);
  if (late > 0) { ctx.save(); ctx.globalAlpha *= late; alta.lamparita(lx, cy, luz); ctx.restore(); }
  if (DAL.on) signoFila(lx, cy, signo);
}
/** …y en el tubo del Super Etendard, todo encendido. */
function renglonTubo(i, cy, col, down, late, vuela, xf, wf, R, peru, signo) {
  const P_ = SQ_P, xs = xf + P_.AVION, lx = xf + P_.LUZ;
  if (vuela) alta.bañoLuz(xf, cy - R / 2, wf, R, lx, SQ_EST.vuela.luz);
  if (peru) alta.banderaPeru(xf + P_.NUM, cy, down); else { ctx.font = kitSu.fT(5.4); ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.fillText(String(i + 1), xf + P_.NUM, cy + 1.75); ctx.textAlign = 'left'; }
  alta.avion(xs, cy, peru ? 4.9 : 5.6, col, { alto: 4.5, hueco: down, cual: peru && 'mirage' });
  if (down) { tacha(xs, cy, col); return; }
  if (late > 0) { ctx.save(); ctx.globalAlpha *= late; alta.punto(lx, cy, 0.85, col, 0.8); ctx.restore(); }
  if (DAL.on) signoFila(lx, cy, signo);
}
/** LOS DOS DEL PERU, arriba de la columna y en la misma repisa: la banderita en vez del numero, la luz segun la salud del avion (verde, amarilla, roja
 *  que titila; apagada, el que cayo) y al pie la barra del tiempo que les queda. `yPie`: el canto de arriba de lo que tiene abajo. */
function filasPeruA(yPie) {
  const h = run.peruHud, K = SQ_K, X = MARGEN, Wc = SQ_W * K, R = SQ_VPASO * K, H = 2 * R + 2 * K + 1.3, y = yPie - 1 - H, xf = X + 1.1, wf = Wc - 2.2, su = alta.esSu(), VF = kitSu.VF;
  cajaA(X, y, Wc, H);
  if (su) alta.negro('peru', X, y, Wc, H, [[0, 0, Wc, H]]); else alta.repisa('peru', X, y, Wc, H, [K + R], 29);
  h.mir.forEach((m, k) => {
    const cy = y + K + R * (k + 0.5), est = !m.vivo ? 'caido' : m.hp > 0.6 ? 'activo' : m.hp > 0.3 ? 'cola' : 'falla', late = est === 'falla' && Math.sin(run.t * 8) < -0.2 ? 0 : 1;
    const E = m.vivo && m.golpe && Math.sin(run.t * 40) > 0 ? { ...SQ_EST[est], pinta: '#ffffff', tubo: '#ffffff' } : SQ_EST[est];
    if (su) renglonTubo(k, cy, VF[E.tubo] || E.tubo, !m.vivo, late, false, xf, wf, R, true, E.signo); else renglonPintado(k, cy, E, !m.vivo, late, false, xf, wf, R, true);
  });
  const by = y + 2 * (R + K) - 0.25; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(xf + 1.2, by, wf - 2.4, 0.7); alta.barraLuz(xf + 1.2, by, wf - 2.4, 0.7, h.queda, LUZ.azul);
  if (su) alta.tuboVidrio(X, y, Wc, H);
}
function tacha(x, y, col) { ctx.strokeStyle = col; ctx.lineWidth = 0.45; ctx.beginPath(); ctx.moveTo(x - 1.5, y - 1.4); ctx.lineTo(x + 1.5, y + 1.4); ctx.moveTo(x + 1.5, y - 1.4); ctx.lineTo(x - 1.5, y + 1.4); ctx.stroke(); }
/** LA ETIQUETA DE UN RENGLON (22/12, el autor: "quizas este quedo medio colgado el estilo ?"): CON FALLAS, EN REPARACION, EN COLA y los demas
 *  avisos de un avion salen de ATRAS de la columna en una chapita de la misma familia —el mismo canto, su tornillo y la ventana negra hundida; en
 *  el Super Etendard, el bisel negro y el tubo verde— con la letra encendida del color del aviso. La chapa se desliza y recien al llegar se prende
 *  la letra, asi nunca se ve cortada. Ocupa lo mismo que la lengueta de antes. `borde`: donde empieza; `e`: 0..1 cuanto salio. */
function etiquetaA(txt, cy, borde, tw, e, col, apaga, fondo) {
  const su = alta.esSu(), c0 = MARGEN + SQ_W * SQ_K, x0 = c0 - 1.8, h = 5.8, w = borde + 1 + tw - x0, vx = borde + 0.9 - x0, vw = tw - (su ? 0.8 : 2.6), dx = -(1 - e) * TAG_DESLIZA, yt = cy - h / 2;
  const vent = [vx, 0.9, vw, h - 1.8, 0.5];
  ctx.save(); ctx.beginPath(); ctx.rect(c0, yt - 2, W, h + 4); ctx.clip();
  if (su) alta.negro('etiqueta' + vx.toFixed(1), x0 + dx, yt, w, h, [vent]); else alta.chapa('etiqueta' + vx.toFixed(1), x0 + dx, yt, w, h, [vent], [[w - 1.3, h / 2, 0.7]], 31);
  if (fondo) alta.pega('etFondo' + vw.toFixed(1) + fondo, x0 + dx + vx, yt + 0.9, vw, h - 1.8, 0, g => { g.fillStyle = fondo; g.beginPath(); g.roundRect(0, 0, vw, h - 1.8, 0.5); g.fill(); });
  alta.pega('etSombra', c0, yt, 2, h, 0, g => { const l = g.createLinearGradient(0, 0, 2, 0); l.addColorStop(0, 'rgba(0,0,0,0.6)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, 0, 2, h); });   // la sombra de la columna
  if (!su) alta.luz(x0 + dx + vx, yt + 0.9, vw, h - 1.8, 0.1, 0.5);
  ctx.restore();
  const prende = Math.max(0, (e - 0.6) / 0.4); if (!(prende > 0)) return;
  ctx.save(); ctx.globalAlpha *= prende * (apaga ? 0.35 : 1);
  alta.pega('etLetra' + txt + col + su, x0 + vx, yt, vw, h, 1.5, (g, k) => {
    let f = su ? 5 : 3.8; const pon = () => { g.font = su ? kitSu.fT(f) : labelFont(f); g.letterSpacing = su ? '0px' : '0.2px'; return g.measureText(txt).width; };
    while (pon() > vw - (su ? 2.4 : 0.8) && f > 2.6) f -= 0.1;
    g.textAlign = 'center'; g.fillStyle = col; alta.brillo(g, k, col, su ? 0.4 : 0.6); g.fillText(txt, vw / 2, h / 2 + f * (su ? 0.31 : 0.36));
  });
  if (su) alta.tuboVidrio(x0 + vx, yt + 0.9, vw, h - 1.8);
  ctx.restore();
}
/** EL FONDO DE UNA LENGUETA, con su canto del color del aviso: una chapita con la ventana negra y su luz; en la cabina, el de antes. */
function fondoLengueta(x, y, w, h, col, der, fondo = '#0a0e11ee') {
  if (!conChapa('ESCUADRILLA')) { ctx.fillStyle = fondo; ctx.fillRect(x, y, w, h); ctx.fillStyle = col; ctx.fillRect(der ? x + w - 1 : x, y, 1, h); return; }
  alta.lengueta(x, y, w, h, col, fondo === '#0a0e11ee' ? null : fondo);
}

// ---------- LA FILA DE ARRIBA, A (18/12, ronda 2, el autor via DEMO) ----------
// Una sola linea, pegada a los bordes y del mismo alto: RADAR / ALARMAS | RUTA | PTS. Las dos esquinas miden lo mismo
// y no cambian de ancho (el radar, lo que pide su texto mas largo con la bandera); la ruta llena lo que queda en el medio.
const FILA_A = 15;   // (= ALERTA_H)
const enFilaA = () => !enCabina();   // (19/12, el autor via DEMO: aprobada para todos los modos; la cabina tiene su tablero)
const anchoEsqA = () => anchoColumna(true);
const lugarMedioA = () => { const w = anchoEsqA(); return { x: MARGEN + w + AIRE, w: W - 2 * (MARGEN + w + AIRE) }; };
/** LOS PTS, en la esquina de arriba a la derecha; el multiplicador del turbo, adentro. */
function drawPuntosA() {
  if (conChapa('BARRA')) { puntosA(); return; }
  const w = anchoEsqA(), x = W - MARGEN - w, y = MARGEN, pts = String(Math.floor(ptsMostrado()));
  plate(x, y, w, FILA_A); marcaPanelDer(y + FILA_A);
  ctx.font = F_ROT; ctx.textAlign = 'right'; ctx.fillStyle = P.dim; ctx.fillText(T('hud_pts'), x + w - 4, y + 10.5);
  const xn = x + w - 4 - ctx.measureText(T('hud_pts')).width - 3;
  ctx.font = 'bold 9px monospace'; ctx.fillStyle = P.accent; ctx.fillText(pts, xn, y + 10.5);
  const nw = ctx.measureText(pts).width;
  ctx.textAlign = 'left'; ptsEn(xn - nw, y + 10.5, nw, true);
  if (run.boost && S.state === 'play') {
    ctx.save(); ctx.globalAlpha = 0.75 + 0.25 * Math.sin(run.t * 10); ctx.font = 'bold 7px monospace'; ctx.fillStyle = '#ff9a3a';
    ctx.fillText('x' + String(TURBO_K).replace('.', ','), x + 4, y + 10); ctx.restore();
  }
}
/** LA AMENAZA, solo las rayitas: cinco, que se prenden de a media con cada nivel (OLEADA.km) y no se apagan. Laten al subir. */
const AMEN_W = 31, AMEN_H = 8;
function drawAmenazaA(y0, o) {
  // (21/12) arriba del aviso MÁS ENEMIGOS, o volviendo de ahi a su lugar (ver avisoMedio.barra)
  const B = avisoMedio.barra, ahora = performance.now() / 1000, x0 = W - MARGEN - AMEN_W;
  if (B && B.fin == null && ahora - B.visto > 0.1) B.fin = B.visto;   // (el aviso quedo esperando: vuelve)
  const u = !B ? 1 : B.fin == null ? 0 : Math.min(1, (ahora - B.fin) / BARRA_VUELTA), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  if (B && u >= 1) avisoMedio.barra = null;
  const x = B ? Math.round(B.x + (x0 - B.x) * e) : x0, y = B ? Math.round(B.y + (y0 - B.y) * e) : y0;
  const v = run.amenazaSube ? performance.now() / 1000 - run.amenazaSube.t : Infinity;
  // (21/12, el autor via DEMO: "El cuadradito deberia ser rojo"): el rojo de MÁS ENEMIGOS en todos los niveles —antes OLEADA_COL, verde →
  // amarillo → naranja → rojo segun el nivel—; el titileo blanco al subir queda
  const col = v < 1.5 && Math.sin(v * 16) > 0 ? '#ffffff' : AMENAZA.SUBE, lit = o.max ? 5 : Math.round((1 + (o.n - 1) * 0.4) * 2) / 2;   // (el nivel 1 ya prende una; el tope, las cinco)
  if (x === x0 && y === y0) marcaPanelDer(y + AMEN_H);
  if (conChapa('AMENAZA')) { alta.amenaza(x, y, AMEN_W, AMEN_H, lit, col); return; }
  plate(x, y, AMEN_W, AMEN_H);
  for (let i = 0; i < 5; i++) { const k = Math.max(0, Math.min(1, lit - i)); px(x + 6 + i * 4, y + 2.5, 3, 3, '#2a3238'); if (k > 0) px(x + 6 + i * 4, y + 2.5, k < 1 ? 1.5 : 3, 3, col); }
}
/** LOS MISILES QUE TE ESTAN ENGANCHANDO, debajo del radar: dos lugares FIJOS —SEA DART, y SEA CAT / SEA WOLF— que entran del
 *  borde izquierdo mientras cargan y se van; ninguno corre a nadie. El misil, el nombre y la carga. */
const MIS_H = 9;
const misilesAbajoA = () => MARGEN + FILA_A + 2 * (2 + MIS_H);
function drawMisilesA(visto, sw) {
  const reloj = t0 => (t0 < 0 || run.t < t0 ? 0 : Math.min(0.1, run.t - t0));
  const dr = reloj(radarT), ds = reloj(swT); radarT = run.t; swT = run.t;
  const dart = salioMisil(), lat = Math.sin(run.t * 16) > 0;
  // CUANTOS POR OLEADA (19/12, el autor via DEMO: el cuadro del x4 tapaba la cuarta alarma): el xN vive en la fila del SEA DART,
  // al final de la barra. Queda mientras salga mas de uno; al subir titila OLA_VER s y, si la fila no estaba, la trae
  const ola = olaAhora(), subio = ola.n > 1 && ola.t >= 0 && ola.t < OLA_VER;
  radarK = run.detection > 0.001 || dart || subio ? Math.min(1, radarK + dr / RADAR_ENTRA) : Math.max(0, radarK - dr / RADAR_ENTRA);
  swK = sw && sw.dentro ? Math.min(1, swK + ds / RADAR_ENTRA) : Math.max(0, swK - ds / RADAR_ENTRA);
  const una = (id, n, k, nombre, carga, sale, colN, colB, llama, por = 0) => {
    if (k <= 0) return;
    enZona(id, () => enPanel('avisos', MARGEN, MARGEN + FILA_A + 2 + n * (MIS_H + 2), Math.min(84, anchoEsqA()), MIS_H, () => {
      const w = Math.min(84, anchoEsqA()), x = MARGEN - Math.round((w + MARGEN) * Math.pow(1 - k, 3)), y = MARGEN + FILA_A + 2 + n * (MIS_H + 2);
      if (conChapa('MISILES')) { misilA(id, x, y, w, nombre, carga, sale, lat, id === 'radar' ? visto || dart : viva, por, subio && Math.floor(ola.t * 6) % 2); return; }
      plate(x, y, w, MIS_H);
      iconoEn(x + 3 + (MSL_ICO_W - 1) / 2, y + 4, 'misil', sale && lat ? '#ffffff' : colN, sale && lat ? llama : colN);
      ctx.font = avisoFont(6.5); ctx.textAlign = 'left'; ctx.fillStyle = colN; ctx.fillText(nombre, x + 15, y + 6.8);
      const bx = x + 15 + Math.ceil(Math.max(...['SEA DART', 'SEA CAT', 'SEA WOLF'].map(q => ctx.measureText(q).width))) + 3, bw = x + w - 3 - bx - (por > 1 ? 11 : 0);
      px(bx, y + 3, bw, 3, BAL_APAGADA); px(bx, y + 3, Math.round(bw * Math.max(0, Math.min(1, carga))), 3, colB);
      if (id === 'radar') ecoChapitas(bx, y + 2, bw);
      if (por > 1) { ctx.font = 'bold 6px monospace'; ctx.textAlign = 'right'; ctx.fillStyle = subio && Math.floor(ola.t * 6) % 2 ? '#8a3a26' : P.warn; ctx.fillText('x' + por, x + w - 3, y + 6.6); ctx.textAlign = 'left'; }
    }, n ? [0.5, 1] : [0, 0.5]));
  };
  const fase = sw ? sw.fase : 'fuera', viva = fase === 'fija' || fase === 'salva', C = colDefensa(sw && sw.tipo);
  una('radar', 0, radarK, 'SEA DART', dart ? 1 : run.detection, dart, visto || dart ? (lat ? P.warn : '#b04630') : P.dim, P.warn, P.accent, ola.n);
  una('seawolf', 1, swK, (sw && sw.nombre) || 'SEA WOLF', fase === 'fija' ? sw.u : fase === 'salva' ? 1 : fase === 'recarga' ? 1 - sw.u : 0, fase === 'salva',
    viva && lat ? C.punta : C.cerca, viva ? C.punta : C.lejos, C.escape);
}
/** TE DETECTÓ EL RADAR (19/12, el autor via DEMO: "deberia estar cerca de las alarmas… no a la derecha"): los carteles con
 *  `pestana: 'alarmas'` no van a la pila — salen del borde izquierdo, como los misiles, en un lugar FIJO debajo de los dos de
 *  ellos (el hueco que queda hasta los Mirage del Peru y el halcon). La letra se achica si hace falta: el ancho no cambia. */
const AVISO_ALA_H = 13;
function drawAvisoAlarmas(x, y, w) {
  for (const { c, k } of cartelesAhora(performance.now() / 1000)) {
    if (c.pestana !== 'alarmas' || k <= 0) continue;
    const m = medAviso(c, 0.78, w); m.h = AVISO_ALA_H; m.fija = true;   // (23/12: la misma caja de los demas avisos, a la medida de la columna)
    dibAviso(c, m, x - (w + x) * (1 - k), y);
    return;
  }
}
/** EL MENSAJE DEL MEDIO (RUMBO A MALVINAS, ZONA LIBRE DE RADAR, MAS ENEMIGOS): flota arriba del horizonte, se escribe, queda un
 *  momento y se BORRA letra por letra, como con la tecla de borrar. De a uno: si llegan juntos, esperan. Si el avion pasa
 *  por ahi atras, se aclara. */
const AVISO = { Y: 44, CPS: 26, BORRA: 34, QUEDA: 1.5, ESPERA: 5 };
/** MÁS ENEMIGOS / AMENAZA MÁXIMA (21/12, el autor via DEMO: "el mas enemigos debe ser rojo mas fuerte y glow"): antes #ff7a5a (salmon); ahora
 *  el rojo de la caja de la muerte y su resplandor (MUERTE_GLOW), un poco mas en la MÁXIMA. El contorno oscuro de siempre lo deja leer sobre todo. */
const AMENAZA = { SUBE: '#ff3b24', TOPE: '#ff2a14', GLOW: 8, GLOW_TOPE: 12 };
const avisoMedio = { antes: 0, cola: [], vistos: new WeakSet(), amenaza: 0, rumbo: -9, barra: null };
/** LA BARRA DE AMENAZA VIENE AL AVISO (21/12, el autor via DEMO: "cuando aparece MAS ENEMIGOS la barrita que suma enemigos que esta a la
 *  derecha se pone por encima centrado del texto mas enemigos, y cuando se va el texto la barrita se mueve hacia la derecha a su ubicacion,
 *  para que el usuario entienda eso"): mientras se ve el aviso, drawAmenazaA la dibuja centrada arriba del texto (`barra`: donde y hasta
 *  cuando); al irse el aviso vuelve a su lugar en BARRA_VUELTA s, con aceleracion y frenada. Una sola barra: la del lugar no se dibuja. */
const BARRA_VUELTA = 0.6, BARRA_AIRE = 3;
/** `k`: la escala (RUMBO A MALVINAS va a la mitad, RUMBO_K; los demas, enteros), alrededor del mismo centro. */
const RUMBO_K = 0.5;   // (19/12, el autor via DEMO: "RUMBO A MALVINAS mas chico, a la mitad")
function letrasAviso(txt, n, col, cursor, k = 1, glow = 0) {
  if (n <= 0 && !cursor) return;
  ctx.save();
  ctx.font = filaFont(10 * k); ctx.letterSpacing = k + 'px'; ctx.textAlign = 'left';
  const w = ctx.measureText(txt).width, x = Math.round((W - w) / 2), vis = txt.slice(0, n), vw = ctx.measureText(vis).width;
  const y = Math.round(AVISO.Y - 3 * (1 - k));
  anota('aviso', x, y - 8 * k, w, 10 * k);
  const b = cajaAvionHud();
  if (b && b.x1 > x && b.x0 < x + w && b.y0 < y + 2 * k && b.y1 > y - 8 * k) ctx.globalAlpha = 0.3;
  ctx.lineJoin = 'round'; ctx.lineWidth = 2 * k; ctx.strokeStyle = '#0a0e11cc'; ctx.strokeText(vis, x, y);
  // el resplandor: dos pasadas con sombra roja (una sola casi no se veia sobre el cielo claro)
  if (glow) { ctx.save(); ctx.shadowColor = MUERTE_GLOW; ctx.shadowBlur = glow * (ctx.getTransform().a || 1); ctx.fillStyle = col; ctx.fillText(vis, x, y); ctx.fillText(vis, x, y); ctx.restore(); }
  ctx.fillStyle = col; ctx.fillText(vis, x, y);
  if (cursor) px(Math.round(x + vw) + 1, y - 7 * k, 4 * k, 8 * k, col); // (21/12, el autor: "el indicador de tipeo tecla del color de cada texto")
  ctx.restore();
}
function drawAvisoMedio(enPista) {
  const A = avisoMedio, now = performance.now() / 1000, pon = (txt, col, listo, libre, k = 1, glow = 0, amenaza = false) => A.cola.push({ txt, col, llega: now, t0: -1, listo, libre, k, glow, amenaza });
  if (run.t < 0.2 || enPista) { A.cola.length = 0; A.barra = null; }
  // el rumbo que dejo escrito la pista (drawTakeoff)
  if (!enPista && rumboSuelto.lineas && now - rumboSuelto.visto < 1 && rumboSuelto.sale < 1 && A.rumbo !== rumboSuelto.visto) { A.rumbo = rumboSuelto.visto; pon(rumboSuelto.lineas[0], '#f2cf4a', true, false, RUMBO_K); }
  for (const { c } of cartelesAhora(now)) if (c.pestana === 'radar' && !A.vistos.has(c)) { A.vistos.add(c); pon(c.txt, c.col || P.accent, false, true); letreros.quita('radar'); }
  const s = run.amenazaSube;
  if (s && s.t !== A.amenaza) { A.amenaza = s.t; if (now - s.t < 1) pon(T(s.max ? 'hud_oleadaTope' : 'hud_oleadaSube'), s.max ? AMENAZA.TOPE : AMENAZA.SUBE, false, false, 1, s.max ? AMENAZA.GLOW_TOPE : AMENAZA.GLOW, true); }
  // (19/12) UNO SOLO POR VEZ con los carteles del centro (core/letrero.js): si hay uno, el mensaje espera; y la ZONA DE RADAR y la
  // ZONA LIBRE se contradicen: la que llega ultima se lleva a la otra
  const centro = letreros.ahora();
  if (centro && centro.id === 'radar') A.cola = A.cola.filter(q => !q.libre);
  while (A.cola.length && A.cola[0].t0 < 0 && now - A.cola[0].llega > AVISO.ESPERA) A.cola.shift();
  const q = A.cola[0];
  if (!q) return;
  // UN CARTEL ANCHO de la derecha que llega hasta aca: el mensaje espera (y si ya estaba, se guarda hasta que se vaya)
  ctx.font = filaFont(10 * q.k); ctx.letterSpacing = q.k + 'px';
  const der = (W + ctx.measureText(q.txt).width) / 2 + 6; ctx.letterSpacing = '0px';
  if (pilaIzq < der || centro) { if (q.t0 >= 0) q.t0 += now - A.antes; A.antes = now; return; }
  A.antes = now;
  if (q.t0 < 0) q.t0 = now;
  const L = q.txt.length, sube = q.listo ? 0 : L / AVISO.CPS, t = now - q.t0, baja = t - sube - AVISO.QUEDA;
  if (baja > L / AVISO.BORRA) { A.cola.shift(); if (q.amenaza && A.barra && A.barra.fin == null) A.barra.fin = now; return; }
  if (q.amenaza) {
    ctx.font = filaFont(10 * q.k);
    const top = Math.round(AVISO.Y - 3 * (1 - q.k)) - Math.ceil(ctx.measureText('M').actualBoundingBoxAscent || 7);
    A.barra = { x: Math.round(W / 2 - AMEN_W / 2), y: top - BARRA_AIRE - AMEN_H, visto: now, fin: null };
  }
  letrasAviso(q.txt, baja > 0 ? L - Math.floor(baja * AVISO.BORRA) : q.listo ? L : Math.min(L, Math.floor(t * AVISO.CPS)), q.col, t < sube || baja > 0 || Math.sin(now * 8) > 0, q.k, q.glow);
}
function drawOdo(x, y) {
  const km = Math.max(0, run.dist) / 1000;
  const ent = String(Math.floor(km)), decimo = Math.floor((km - Math.floor(km)) * 10);
  plate(x, y, 46, 12);
  const ly = y + 9;
  ctx.textAlign = 'left';
  ctx.font = 'bold 9px monospace'; ctx.fillStyle = P.accent;
  ctx.fillText(ent, x + 4, ly);
  const wEnt = ctx.measureText(ent).width;
  // la ventanita del tambor: un recuadro apenas mas oscuro que la placa, del alto del digito
  px(x + 3 + wEnt, y + 2, 10, 8, '#141b20');
  ctx.font = '7px monospace'; ctx.fillStyle = ODO_DEC;
  ctx.fillText(dec(0.1)[1] + decimo, x + 4 + wEnt, ly);
  ctx.font = F_ROT; ctx.fillStyle = P.dim; ctx.textAlign = 'right';
  ctx.fillText('km', x + 43, ly);   // simbolo de unidad: es el mismo en los dos idiomas
}

// EL RITMO DEL TABLERO. Un instrumento mide INSTR de alto (rotulo + barra, ver bar()) y entre uno y
// otro va AIRE. Fueron el paso de las FILAS de placas de abajo hasta que las barras pasaron a
// relojes (10 y 11/9); AIRE sigue siendo el hueco entre cuadrados.
//
// Estuvo en 14 —o sea sin aire— porque 14 era justo lo que teselaba, y teselar era exactamente el
// problema: las placas se TOCABAN y cada columna se leia como un bloque oscuro partido en franjas
// en vez de como tres instrumentos separados (playtest 29/8, «estado y cañón están muy cerca»).
// Tres pixeles alcanzan: a esta escala un pixel es un pixel, y la placa ya trae su propio borde.
const AIRE = 3, INSTR = 14;
// …y el MARGEN contra el borde del cuadro, que es el mismo para las cuatro esquinas. Estaba en 3
// arriba a la izquierda, 4 abajo, 6 arriba a la derecha y 2 en el gas: cuatro numeros distintos
// para la misma decision. Como `bar()` dibuja su placa en x-2, una barra que empieza en
// MARGEN + 2 apoya su placa exactamente en el margen.
const MARGEN = 4;
// LA TIPOGRAFIA DEL TABLERO, en dos tamaños y no en uno. El ROTULO dice como se llama el
// instrumento —se lee una vez y despues ya lo sabes de memoria— y el VALOR es lo que se mira todo
// el tiempo. Estaban los dos en 6 px y el resultado era un tablero que gritaba los nombres tan
// fuerte como los numeros (playtest 29/8: «mas chicos los textos»). Con el rotulo en 5 el ojo va
// solo a lo que cambia. En la grilla de diseño 5 px caen en 15 reales (U 1.5 x SC 2 = 3 exacto),
// asi que no hay medio pixel: el tipo sigue siendo duro.
const F_ROT = '5px monospace', F_VAL = '6px monospace';
// (21/12, el autor: "texto nombre de piloto achicar la mitad o 1/3 si no es legible"): el apellido abajo de la cara
// (23/12, el autor: "hagamos qe el nombre este pintado con pintura gastada tambien y un poco mas grande"): la pintura del MK17
// (render/nombres.js), entre los dos remaches. Un apellido que no entra se achica; si ni asi, puntos suspensivos.
// (23/12, el autor: "centralo verticalmente al nombre"): Y_PILOTO es el MEDIO entre la barrita y el borde de abajo, contado desde abajo
const Y_PILOTO = 3.25, L_PILOTO = 3.3, L_PILOTO_MIN = 2.5, MAYUSCULA = 0.83;   // MAYUSCULA: el alto de la letra, en cuerpos
function nombrePiloto(txt, x, y) {
  const max = PILOTO.lado - 7, mide = (t, l) => { ctx.font = `bold ${l.toFixed(2)}px monospace`; return ctx.measureText(t).width; };
  const l = Math.max(L_PILOTO_MIN, Math.min(L_PILOTO, L_PILOTO * max / mide(txt, L_PILOTO)));
  let t = txt; while (t.length > 2 && mide(t, l) > max + 0.05) t = t.replace(/…$/, '').slice(0, -1).trimEnd() + '…';
  textoPintado(t, x + PILOTO.lado / 2, y + PILOTO.alto - Y_PILOTO + l * MAYUSCULA / 2, max + 0.1, P.acento, hornoHud, l / 2.7);
  ctx.textAlign = 'left';
}
// LOS COLORES DE LAS ZONAS DE GASTO (PLAN_NAFTA_ALCANCE §3.6): ambar el que mas quema —el acento del
// juego, abajo, donde vive el rasante—, gris el medio, y frio el crucero alto, que es el barato.
// `rasante` es el AHORRO RASANTE (systems/nafta.js zona): no tenia color y la aguja salia sin uno
const GASTO_COL = { mayor: '#e8a33d', medio: '#8a9ba1', menor: '#6fabd8', rasante: '#7fe07a' };

/** LA ZONA DE GASTO EN EL CUADRADO DE LA NAFTA (27/9): dos flechas rojas para arriba si gasta de
 *  mas, un guion si gasta normal, dos verdes para abajo si ahorra (gasto menor o el ahorro del
 *  rasante). CHIQUITAS (27/9: "mucho mas chico"): cada flecha es 3 x 2 pixeles y las dos, con un
 *  pixel de aire, ocupan 3 x 5. `x, y` es la esquina de arriba a la izquierda. */
function flechasGasto(x, y, zona) {
  if (SU) { SU.gasto = zona; return; }
  if (zona === 'medio') { px(x, y + 2, 3, 1, '#8a9ba1'); return; }   // el guion, a media altura
  const sube = zona === 'mayor', col = sube ? '#e2493a' : '#7fe07a';
  for (const dy of [0, 3]) {   // un pixel de aire entre las dos: pegadas se leian como una X
    // la punta (1 pixel) y la base (los dos costados): ^ para arriba, v para abajo
    px(x + 1, y + dy + (sube ? 0 : 1), 1, 1, col);
    px(x, y + dy + (sube ? 1 : 0), 1, 1, col); px(x + 2, y + dy + (sube ? 1 : 0), 1, 1, col);
  }
}

// LA VOZ CUELGA DE LA CINTA (playtest 10/9). El toast de radio y el panel ya no viven abajo, sobre
// el tablero: van DEBAJO DEL OBJETIVO y con SU MISMO ANCHO, porque lo que dice la radio es casi
// siempre sobre esa ruta —el buque, la costa, el que viene— y leerlo pegado al instrumento que lo
// explica es leerlo una vez sola.
//
// Para que "el mismo ancho" sea verdad en TODA mision, la cinta tiene un ANCHO MINIMO: el que
// necesita un renglon de radio (`VOZ_COLS` caracteres en cuerpo 5) mas el marco del toast. Con un
// buque de nombre largo la cinta ya es mas ancha y no pasa nada; con un objetivo de DISTANCIA (sin
// nombre, ~100 px) estira la linea de la ruta hasta ese minimo.
//
// El marco vive ACA y no en screens.js porque es parte de la cuenta del ancho de la cinta, y la
// cinta es de este archivo: si el toast engordara su busto sin que la cinta lo supiera, el
// renglon dejaria de entrar sin que nadie tocara el texto.
export const VOZ = { pad: 4, cara: 16, gap: 4, fila: 6, aire: AIRE, margen: MARGEN };
export function vozMin() {
  ctx.font = F_ROT;
  return Math.ceil(ctx.measureText('0'.repeat(VOZ_COLS)).width) + VOZ.pad * 2 + VOZ.cara + VOZ.gap;
}
// la caja que la cinta ocupo ESTE cuadro. Se borra al empezar cada HUD: una caja vieja, de un
// cuadro que ya paso, colgaria la radio de una cinta que no esta.
let cajaCinta = null;
const RADAR_FALLA_COL = '#ff7a3a';   // la falla del radar propio (el naranja del cartel que reemplaza)
let cajaBrujula = null, xBrujula = null;   // (xBrujula: el lugar de la fila de la brujula GRANDE este cuadro, o null)   // donde se dibujo la BRUJULA CHICA este cuadro (zonaHud 'brujula')
let cajaRadarP = null;   // donde se dibujo el reloj del RADAR PROPIO (zonaHud 'radarP': sus carteles salen de ahi)
let cajaZona = null;   // el ultimo lugar donde se dibujo ZONA RADAR / FUERA DE RADAR (zonaHud 'radar')
export const cintaCaja = () => cajaCinta;
// LA COLUMNA DERECHA, de arriba abajo, y las dos medidas juntas porque son la misma decision: los
// primeros 12 px de esa esquina NO son del canvas (ahi vive el boton de sonido, que es HTML — ver
// index.html), y debajo va el reloj del rasante cuando esta encendido. El gas vivio abajo de el,
// como corredera vertical, hasta el 11/9: ahora es un reloj de la fila de abajo.
const RELOJ_Y = 15;                  // la placa del reloj del rasante: 15..25

// LOS CUADRADOS DE ABAJO, ORDENADOS COMO LA CABINA DEL A-4 (playtest 11/9). Tres grupos, como en
// un tablero de verdad, con mas aire entre grupos que adentro de cada uno. Y el criterio no es por
// tema sino POR CUANTO SE MUEVE CADA AGUJA (pedido del autor), que es lo que decide cada cuanto hay
// que mirarlo:
//   IZQUIERDA  EL AVION Y EL QUE LO VUELA: SALUD, NAFTA y MACH, debajo de la cara del piloto. Son
//              los que casi no se mueven —se miran cada tanto, o cuando su borde titila— y SALUD va
//              en la esquina, pegada a la cara: ese rincon entero dice "yo y mi avion".
//   CENTRO     LO QUE VARIA RAPIDO: VELOCIDAD, el horizonte, ALTITUD y GAS. Es lo que se vigila
//              todo el tiempo, y por eso va adelante, en la "T" de toda cabina.
//   DERECHA    LO QUE SE CARGA: la CHANCHA, el CAÑON y el estante de MISILES. Se gastan y se
//              recuperan solos — se miran cuando los vas a usar.
// LA CARA DEL PILOTO no es un instrumento y ya no esta en la fila: va arriba de la esquina izquierda
// y de ahi sale su voz (ver drawPiloto y, en render/screens.js, drawVozPropia).
// (17/12, el autor via DEMO: "subir un poco todos los indicadores de abajo y debajo de cada uno un rotulo de ayuda que diga
// que es"): la fila sube ETQ_H y debajo de cada reloj va su nombre (etiquetasFila), el de los focos del tutorial
const ETQ_H = 4;
const CUADRO = 26, CUADROS_Y = H - MARGEN - CUADRO - ETQ_H + 4;   // (+4, 19 y 20/12, el autor: "hay demasiado espacio abajo", "bajalo un poco")
/** El x del cuadrado `i` de la fila, contando desde el margen izquierdo. Los cuatro de la izquierda
 *  salian de cuentas sueltas y el piloto y la nafta quedaron pisandose un pixel. */
// (19/11, el autor: "correr todos los cuadrados y dejar al piloto al mismo nivel inferior que el resto"): LA CARA
// BAJO A LA FILA, en la esquina, y los cuadrados empiezan despues de ella. Arriba de cada caja queda el lugar
// para los carteles que salen de atras (drawAvisosCaja). PIL_W = PILOTO.lado (que se declara mas abajo).
const PIL_W = 26;
const COL = i => MARGEN + PIL_W + AIRE + i * (CUADRO + AIRE);
// LOS RELOJES DEL VUELO (ver drawHUD): hasta donde llega cada escala, y el ancho del estante de
// misiles que les hizo lugar.
const SALTO_COL = '#ffd479';        // LA SUELTA: la altura que hay que saltar para pasar el buque
const SUELTA_COL = '#e8a33d';        // LA SUELTA: "es el momento de soltar" — (27/11) el amarillo de la mira, ya no verde
// LA CARGA DE LA CHANCHA en el reloj de nafta (ver drawHUD): desde cuanto, hasta cuanto, cuando se solto
let cargaDesde = null, cargaHasta = 0, cargaFinT = 0;
const CARGA_FUNDE = 1.6;   // s: lo que tarda en apagarse el verde al desconectarse
const hexRgb = c => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const alfaCol = (c, a) => 'rgba(' + hexRgb(c).join(',') + ',' + a.toFixed(3) + ')';
const mezclaCol = (a, b, t) => {
  if (a[0] !== '#' || b[0] !== '#') return t > 0.5 ? b : a;
  const A = hexRgb(a), B = hexRgb(b);
  return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')';
};
/** El titileo de "SOLTA AHORA": todo lo que se prende en verde lo hace con este mismo reloj, asi
 *  la cinta, el altimetro y el estante laten juntos y se leen como UNA señal. */
const titilaSuelta = () => Math.floor(performance.now() / 160) % 2 === 0;   // reloj de pared: late igual en camara lenta
const VEL_TOPE = 1400;              // km/h: pasa Mach 1 (1200) con aire; la postcombustion la clava
// El Mach arranca en 0,2 y no en 0,4: el crucero anda por 0,26 a 0,5, y con la escala en 0,4 la
// aguja pasaba media mision clavada en cero, que en un tablero se lee como un instrumento roto.
const MACH_DE = 0.2, MACH_A = 1.4;
// EL ESTANTE (8/10, el autor: "los dos tanques en un mismo slot con un 2, luego el misil, y debajo
// el espacio para las chapitas"): tres filas —el par de ala, el centro, las chapitas— y en cada una
// el icono con CUANTOS lleva al costado. 1 de aire, el icono de 10, 1, el numero de 3, 1 de aire.
// (17/12, el autor via DEMO: "dibujar la configuracion entera en el cuadro, que puede ser mas ancho"): 16 → 22, entran tres parados
// (22 y no mas: con la fila pareja —ver X_CARGA— nueve cuadros, el estante y diez huecos de AIRE llenan los 320 justos)
const RACK_W = 22;
const FLECHA_W = 8;          // la flecha de lo elegido, con su numero adentro (4/12; a la mitad el mismo dia): va en el aire antes del estante
const BOMBA_W = 10;          // la bomba del estante: 10x5, al lado su numero
// LOS DOS MAXIMOS DEL AVION, en km/h: sin turbo y con turbo, con la racha y el tiempo de vuelo al
// tope y sin viento en contra. Son las dos marcas de la escala de velocidad (ver drawHUD). Salen de
// `speedTarget`, la misma cuenta con la que vuela: si algun dia cambia la fisica, las marcas la
// siguen solas. La postcombustion pasa el segundo tope — por eso la escala llega mas lejos que el.
const TOPE = [false, true].map(b => speedTarget({ t: 1e5, rasLevel: 4, mult: 10, windF: 1, boost: b, afterTier: 0 }) * KMH_U);
// DONDE VA CADA UNO (ver el orden de los grupos arriba). El grupo del vuelo se centra en el hueco
// entre los otros dos: aire igual a los dos lados, que se ve mejor que el horizonte clavado en el
// medio exacto de la pantalla (queda a siete pixeles).
const X_SALUD = COL(0), X_NAFTA = COL(1), X_MACH = COL(2);      // el grupo lento, bajo la cara
// (17/12, el autor via DEMO: "BRUJULA y POTENCIA muy juntos, TEMPERATURA y VELOCIDAD tambien — emparejar"): LA FILA PAREJA.
// Los tres grupos eran tres cuentas (el lento pegado a la cara, el de la carga al borde y el del vuelo centrado en el
// hueco) y los huecos entre grupos salian de 1 a 6 px. Ahora todo va en COL, con AIRE entre cada uno: termina justo en
// el margen derecho (MARGEN + PIL_W + 10 * AIRE + 9 * CUADRO + RACK_W = W - MARGEN)
const X_CARGA = COL(7);  // el grupo que se carga
// lo que SALIO colgado en la salida, por icono (lo lleva drawEstante para dibujar los lugares vacios; 17/12)
const CARGA_TOT = new Map(); let cargaT = 0;
let tempX = 0;   // donde quedo el termometro en el ultimo cuadro (lo lee el foco de las lecciones)
const X_CHANCHA = COL(7), X_CANON = COL(8), X_RACK = COL(9);
// (corrido 6 a la izquierda, 15/10, el autor: "corre un poco los elementos del medio a la izquierda" — para que
// el radar propio entre en el hueco de la derecha, entre el vuelo y lo que se carga)
// (19/11: centrado en el hueco, sin el corrimiento del radar propio — el radar subio arriba del grupo de la derecha)
// (23/11, el autor: "la idea era que ese sector —pegado a la altura— sea el RADAR, no por encima de los indicadores"):
// VELOCIDAD, horizonte, ALTITUD con el RADAR pegado a su costado (una barra angosta: un reloj entero no entra en
// los 320 de la fila) y GAS
// (la barra vertical del radar pegada a la ALTITUD se fue el 23/11 —el autor: "la barra vertical de radar no tiene
// sentido"—: el radar se lee en el altimetro, en la escala verde del techo para arriba)
const X_VUELO = COL(3);   // (17/12: la fila pareja)
const FIN_VUELO = X_VUELO + 4 * CUADRO + 3 * AIRE;
const xVuelo = i => X_VUELO + i * (CUADRO + AIRE);   // VELOCIDAD, horizonte, ALTITUD, GAS

/** LO MAS ALTO QUE PINTA EL TABLERO DE VUELO: el canto de los cuadrados. Fue el de la fila de placas
 *  de SALUD, cuatro pixeles mas arriba, hasta que SALUD paso a ser un cuadrado.
 *
 *  Se EXPORTA para que la banda de la voz (render/screens.js) no tenga que copiar el numero. Lo
 *  copiaba, y la copia se pudrio: decia 110 porque la escribio la epoca en que RASANTE y MOMENTUM
 *  eran la cuarta y la quinta barra de la pila de la izquierda. Desde entonces se mudaron dos
 *  veces y el toast siguio esquivando un instrumento que ya no estaba ahi. Con esto, el dia que
 *  las filas se muevan otra vez, la banda se mueve con ellas. */
export const HUD_TECHO = CUADROS_Y;
/** …y a la DERECHA, arriba del rotulo SECUNDARIA del estante (16/12: la caja de radio de la derecha se lo comia). */
export const HUD_TECHO_DER = CUADROS_Y - 13;

/** LAS ZONAS DEL HUD, POR NOMBRE, en la grilla de DISEÑO. Es lo que el FOCO de las lecciones deja
 *  sin velo (M1_CAMBIOS 8), y sale de las MISMAS constantes con que se dibuja cada instrumento: si
 *  un reloj se muda, su foco se muda con el. `ruta` depende del cuadro (el ancho de la cinta sale
 *  de su contenido), asi que vale la del ultimo `drawHUD`. Devuelve null si el nombre no existe. */
const Z_RELOJ = { salud: X_SALUD, nafta: X_NAFTA, mach: X_MACH, vel: xVuelo(0), horizonte: xVuelo(1),
  alt: xVuelo(2), gas: xVuelo(3), chancha: X_CHANCHA, canon: X_CANON };
// EN CABINA cada reloj vive en su hueco del tablero (alTablero): su zona es ESE hueco, no el cuadro de la fila —si
// no, los bordes rojos de los avisos y sus lengüetas caian en cualquier lado del tablero (20/11, el autor: "dentro
// de la cabina algunas cosas se superponen, los bordes rojos a veces se superponen")
const ANCLA_DE = { salud: 'salud', nafta: 'nafta', mach: 'mach', vel: 'velocidad', horizonte: 'adi', alt: 'altitud', gas: 'gas',
  chancha: 'chancha', canon: 'canon', rack: 'rack' };
// LA CHANCHA ES UN ICONO (21/11): su zona es el circulo de arriba de la nafta; la fila es de la temperatura
const CHANCHA_ICONO = true;
export function zonaHud(id) {
  if (enSu()) { const z = zonaSu(id); if (z || (exoFila && id !== 'ruta' && id !== 'radar')) return z; }   // (22/12) el tablero negro: los tercios de su pantalla
  if (CHANCHA_ICONO && id === 'chancha' && !enCabina()) return { x: X_NAFTA - 1, y: CUADROS_Y - 1, w: 12, h: 12, redondo: true };
  if (id === 'temp' && !enCabina()) return { x: tempX, y: CUADROS_Y, w: CUADRO, h: CUADRO };
  const an = enCabina() && ANCLA_DE[id] ? CABINA_ANCLAS[ANCLA_DE[id]] : null;
  if (an) return an.length === 4 ? { x: an[0] / U, y: an[1] / U, w: (an[2] - an[0]) / U, h: (an[3] - an[1]) / U }
    : { x: (an[0] - an[2]) / U, y: (an[1] - an[2]) / U, w: 2 * an[2] / U, h: 2 * an[2] / U, redondo: true };
  if (id in Z_RELOJ) return { x: Z_RELOJ[id], y: CUADROS_Y, w: CUADRO, h: CUADRO };
  if (id === 'temp') return { x: X_MACH, y: CUADROS_Y, w: CUADRO, h: CUADRO };   // el termometro (drawTemperatura), en la fila
  if (id === 'brujula') return cajaBrujula;   // la brujula chica, en la esquina de la SALUD (6/12)
  if (id === 'rack') return { x: X_RACK, y: CUADROS_Y, w: RACK_W, h: CUADRO };
  if (id === 'ruta') return cajaCinta ? { x: cajaCinta.x, y: MARGEN, w: cajaCinta.w, h: cajaCinta.h } : null;
  if (id === 'radar') return cajaZona;
  if (id === 'radarP') return cajaRadarP;   // (21/11, el autor: "no se explican que el indicador es la zona de radar")
  return null;
}

/** EL FOCO DEL PASO (29/11, el autor: "cuando el tutorial habla de un indicador o se prueba algo que requiere mirarlo,
 *  resaltarlo constantemente: bajar la opacidad del resto de los indicadores del tablero y dejar los usados al 100% y un
 *  poco mas grandes, mientras dure ese paso"). Va DESPUES de drawHUD, con el ctx en la grilla de diseño: oscurece las
 *  placas de este cuadro (placasHud) que no son del foco y vuelve a pintar las del foco agrandadas, copiando el canvas.
 *  `ids` son nombres de zonaHud; `t` (s) hace latir el borde. Sin ids, no hace nada. */
const FOCO_GRANDE = 1.16, FOCO_VELO = 'rgba(4, 7, 9, 0.62)';
const FOCO_TODOS = ['salud', 'nafta', 'mach', 'vel', 'horizonte', 'alt', 'gas', 'chancha', 'canon', 'rack', 'temp'];
// (30/11, el autor: "agrandar y achicar indicadores tiene que tener una transicion, no se deben agrandar de repente… lo
// mismo cuando se achican, vuelven a su estado inicial transicionando"): cada zona tiene su `k` 0..1 que sube y baja en
// FOCO_TRANS s, y el velo del resto entra y sale igual. Una zona que deja el foco se achica de a poco y se va velando
// mientras tanto. Y LOS CARTELES DE ARRIBA (la consigna) no se velan nunca: son lo que hay que hacer
const FOCO_TRANS = 0.35;
/** Las cajas del tablero de este cuadro, para sacarlo de foco (render/foco_piloto.js): sin carteles ni la cara del piloto. */
export function cajasUI() {
  const cp = cajaPiloto && (cajaPiloto.panel || { x: cajaPiloto.x, y: cajaPiloto.y });
  return (enCabina() ? FOCO_TODOS.map(zonaHud).filter(Boolean) : placasLuz()).filter(c => !c.cartel && !(cp && c.x === cp.x && c.y === cp.y));
}
const focoK = new Map();   // id -> k
let focoVel = 0, focoT = -1;
const suave = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
export function focoPaso(ids, t = 0) {
  ids = ids || [];
  const dt = focoT < 0 ? 0 : Math.max(0, Math.min(0.1, t - focoT)); focoT = t;
  const paso = dt / FOCO_TRANS;
  for (const id of ids) if (!focoK.has(id)) focoK.set(id, 0);
  for (const [id, k] of focoK) {
    const nk = ids.includes(id) ? Math.min(1, k + paso) : Math.max(0, k - paso);
    if (nk <= 0 && !ids.includes(id)) focoK.delete(id); else focoK.set(id, nk);
  }
  focoVel = ids.length ? Math.min(1, focoVel + paso) : Math.max(0, focoVel - paso);
  // (1/12, el autor: "se pisa la UI… es el zoom que no aplico a la palabra"): el ESTANTE agranda tambien su rotulo de arriba
  // (TANQUES / BRP…, que es mas ancho que el estante): si no, la caja crece para arriba y lo tapa
  // …Y TODA CAJA SUMA LOS CARTELES QUE LE SALEN DE ATRAS (1/12, "mismo problema" con CHANCHA EN CAMINO sobre la nafta): la
  // lengueta que asoma (avisos de drawAvisosCaja, su alto `hh`) entra en el zoom. El icono de la Chancha vive en la esquina
  // de la nafta y sus carteles salen de la nafta: el suyo suma los de la nafta
  const zFoco = id => {
    let z = zonaHud(id); if (!z) return null;
    if (id === 'rack' && !enCabina()) z = { x: z.x - 9, y: z.y - 8, w: z.w + 9, h: z.h + 8 };
    const base = id === 'chancha' ? 'nafta' : id, zb = zonaHud(base);
    let alto = 0;
    for (const k in avisos) { const a = avisos[k]; if ((a.base || k) === base && a.hh) alto += a.hh; }
    if (!alto || !zb) return z;
    const x0 = Math.min(z.x, zb.x), y0 = Math.min(z.y, zb.y - alto), x1 = Math.max(z.x + z.w, zb.x + zb.w), y1 = Math.max(z.y + z.h, zb.y);
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };
  const act0 = [...focoK].map(([id, k]) => ({ z: zFoco(id), e: suave(k), id })).filter(a => a.z);
  // (3/12, el autor, con la captura de la nafta y CHANCHA EN CAMINO: "zoom horrible en tutorial"): dos zonas que se pisan
  // —la Chancha vive en la esquina de la nafta— se agrandaban cada una por su lado: dos marcos cruzados y una copia
  // agrandada encima de la otra, con el cartel cortado. Las que se tocan se juntan en UNA caja (la que las abarca), con un
  // pixel de aire, y se agranda una sola vez
  const act = [];
  for (const a of act0) {
    let z = { x: a.z.x - 1, y: a.z.y - 1, w: a.z.w + 2, h: a.z.h + 2 }, e = a.e, ids = [a.id];
    for (let i = act.length - 1; i >= 0; i--) {
      const b = act[i].z;
      if (z.x < b.x + b.w && b.x < z.x + z.w && z.y < b.y + b.h && b.y < z.y + z.h) {
        const x0 = Math.min(z.x, b.x), y0 = Math.min(z.y, b.y);
        z = { x: x0, y: y0, w: Math.max(z.x + z.w, b.x + b.w) - x0, h: Math.max(z.y + z.h, b.y + b.h) - y0 };
        e = Math.max(e, act[i].e); ids = ids.concat(act[i].ids); act.splice(i, 1);
      }
    }
    act.push({ z, e, id: a.id, ids });
  }
  const ev = suave(focoVel);
  if (!act.length && ev <= 0) return;
  const toca = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const delFoco = c => act.some(a => toca(c, a.z) > 0.4 * c.w * c.h);
  const idsAct = act.flatMap(a => a.ids);
  // EN CABINA los relojes no tienen placa (van hundidos en el tablero): ahi el resto son sus huecos
  const resto = (enCabina() ? FOCO_TODOS.filter(id => !idsAct.includes(id)).map(zonaHud).filter(Boolean) : placasHud().flatMap(c => c.tercios || [c])).filter(c => !c.cartel && !delFoco(c));
  const velo = (c, al) => {
    if (al <= 0) return;
    ctx.globalAlpha = al;
    if (c.redondo) { ctx.beginPath(); ctx.arc(c.x + c.w / 2, c.y + c.h / 2, c.w / 2 + 0.5, 0, Math.PI * 2); ctx.fill(); }
    else ctx.fillRect(c.x, c.y, c.w, c.h);
  };
  ctx.save();
  ctx.fillStyle = FOCO_VELO;
  for (const c of resto) velo(c, ev);
  // los del foco, un poco mas grandes: la misma imagen del cuadro, agrandada desde su borde de afuera (los de abajo crecen
  // para arriba, los de arriba para abajo: nunca se salen de la pantalla). El que esta entrando o saliendo, a medias
  const m = ctx.getTransform();
  for (const { z, e } of act) {
    ctx.fillStyle = FOCO_VELO; velo(z, ev * (1 - e));
    if (e <= 0.01) continue;
    const g = 1 + (FOCO_GRANDE - 1) * e;
    const sx = m.a * z.x + m.e, sy = m.d * z.y + m.f, sw = m.a * z.w, sh = m.d * z.h;
    const dw = sw * g, dh = sh * g, abajo = z.y > H / 2;
    const dx = sx - (dw - sw) / 2, dy = abajo ? sy - (dh - sh) : sy;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    try { ctx.drawImage(ctx.canvas, sx, sy, sw, sh, dx, dy, dw, dh); } catch (err) { }
    ctx.globalAlpha = (0.55 + 0.45 * Math.sin(t * 5)) * e; ctx.strokeStyle = P.accent; ctx.lineWidth = m.a * 0.7;
    ctx.strokeRect(dx, dy, dw, dh);
    ctx.restore();
  }
  ctx.restore();
}

/** Barra con marco, bisel y muescas cada 25%. El relleno pierde el ultimo pixel del marco.
 *
 *  LA PLACA INCLUYE EL ROTULO. Antes cubria solo la barra y el nombre quedaba escrito directo
 *  sobre el mundo: en las esquinas de abajo eso funciona —el mar y la tierra son oscuros— pero
 *  RASANTE y MOMENTUM se mudaron arriba a la derecha, contra el cielo del amanecer, y ahi el gris
 *  del rotulo desaparecia. Un instrumento que solo se lee sobre fondo oscuro no es un instrumento.
 *  Los 14 px de alto ademas TESELAN con el paso de 14 con que se apilan las barras: se tocan y no
 *  se pisan. */
function bar(x, y, w, val, c, label) {
  plate(x - 2, y - 9, w + 4, INSTR);
  const fw = Math.round(w * Math.max(0, Math.min(1, val)));
  px(x, y, fw, 3, c);
  if (fw > 1) { ctx.globalAlpha = 0.4; px(x, y, fw, 1, '#f2f7fb'); ctx.globalAlpha = 1; }   // bisel
  ctx.fillStyle = '#0a0e11';                                  // muescas de escala
  for (let i = 1; i < 4; i++) ctx.fillRect(x + Math.round(w * i / 4), y, 1, 3);
  ctx.fillStyle = P.dim; ctx.font = F_ROT; ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 4);
}

/** ¿SE DIBUJA ESTE INSTRUMENTO? `algo` es si el instrumento tiene algo que decir AHORA MISMO.
 *
 *  Con el TABLERO COMPLETO (el default) contesta que si a todo y el HUD es el de siempre: esta
 *  funcion no hace nada, ni siquiera lee el argumento en la practica.
 *
 *  Con el TABLERO POR DEMANDA (PLAN_UI D) un instrumento SANO no se dibuja. La idea es que la
 *  aparicion pase a ser el dato: si algo esta en pantalla, es porque hay algo que hacer. En reposo
 *  quedan las cuatro cosas que se miran igual —velocidad y altura, el gas, la ruta y el escuadron—
 *  mas los dos rieles, que ocupan dos pixeles y no le sacan lugar a nadie.
 *
 *  LO QUE NO SE OCULTA NUNCA, y no es olvido: el ADI (la pregunta "¿donde esta el suelo?" es
 *  accionable siempre, sobre todo rolado), la velocidad y la altura (los dos numeros que deciden
 *  todo el vuelo), el gas (es lo unico que se OPERA y no se lee) y la ruta.
 *
 *  Y NO HAY HISTERESIS a proposito, porque no hace falta: la nafta, la integridad y los misiles
 *  solo bajan, y el medidor de la chancha solo sube, asi que cada umbral se cruza UNA vez. El unico
 *  que va y viene es el calor del cañon, y por eso su umbral esta en 0,05 y no en 0 — abajo de ahi
 *  la barra ya no muestra nada y el instrumento se apaga una sola vez, al final del enfriado. */
function pide(algo, id) { return cfg.hudAuto !== 'auto' || algo || (!!id && focoIds.includes(id)); }
// LO QUE UNA LECCION ESTA ENFOCANDO (llega por snapshot en `h.foco`). Un reloj que el HUD automatico
// esconde —el cañon frio, la nafta llena— se dibuja igual si lo estan explicando: enfocar un hueco
// vacio seria mostrarle al jugador donde NO hay nada.
let focoIds = [];

/** UN RIEL: la barra de un poder de racha, pegada a un borde y creciendo de abajo hacia arriba.
 *
 *  Sin rotulo, sin placa y sin numero, a proposito. Un riel no se LEE: se vigila de reojo, que es
 *  un trabajo distinto — a la periferia le llegan el movimiento y el contraste, no el texto. El
 *  rotulo de 5 px que tenian estas dos barras arriba a la derecha era tinta gastada en algo que
 *  nadie miraba de frente, y el numero tampoco se leia nunca.
 *
 *  A cambio, el recorrido pasa de 44 px a la ALTURA ENTERA de la pantalla. La misma cantidad de
 *  informacion, ocho veces mas larga y en el unico lugar donde no compite con nada: el margen del
 *  HUD es 4, asi que de x 0 a 3 (y de 316 a 319) no se dibuja nada mas en todo el juego. */
// LOS DOS PODERES, ARRIBA DE LA CARA (playtest 12/9). RASANTE y MOMENTUM son las dos cosas que el
// JUGADOR puede hacer —no del avion: del que lo vuela—, asi que viven pegados a su cara y no en los
// bordes de la pantalla, que es donde estuvieron desde el 10/9 y donde hubo que preguntar dos veces
// que eran. Cada uno tiene SU COLOR y con eso alcanza: NARANJA el momentum, CELESTE DE MAR el
// rasante (pedido del autor), que es de lo que trata cada poder.
//
// Lo que dice la barra cambia con el estado, como cuando eran rieles: apagada es CUANTO FALTA para
// tenerlo, encendida es CUANTO QUEDA. Llena parpadea LENTO ("ya lo podes usar", el mismo idioma que
// la Chancha verde) y encendida parpadea RAPIDO (se esta gastando).
// Cada poder va con DOS TONOS SUYOS, y el parpadeo alterna entre ellos. Con blanco los dos
// terminaban blancos cuando estaban llenos, que es justo cuando mas importa saber CUAL se lleno.
// Cada poder con TRES tonos suyos: el de la barra, el claro de la ola y el OSCURO del borde cuando
// esta llena (12/9). El borde propio es lo que hace que "cargado" se vea de reojo sin mirar adentro.
const RAS_COL = '#57b6e0', RAS_CLARO = '#bfe8fb', RAS_OSCURO = '#2d6f8f';   // celeste de mar
// …Y EL CUARTO ROTULO DE LA NAFTA, que no es una zona sino un premio: volar bajo SOSTENIENDO el
// rasante te cobra el vuelo normal (RAS_GASTO_F). Va en el AZUL del rasante —un color por idea:
// azul es el rasante (pedido del autor, 15/9)— porque lo que se lee es "esto te lo esta dando el
// rasante". Se asigna ACA y no con los otros tres de GASTO_COL, mas arriba: RAS_COL es un const
// que todavia no existe en esa linea, y leerlo ahi tira el modulo entero al cargar.
GASTO_COL.rasante = RAS_COL;
// EL MOMENTUM ES AMARILLO (15/9). Era el naranja del acento, y el acento se usa en todo el
// tablero para cosas que NO son poderes —el reloj de la ventana, el del escondite, la nafta, los
// avisos—. Con los dos poderes teniendo color propio (el rasante azul, este amarillo), el naranja
// queda libre para significar una sola cosa: tiempo y avisos. Un color por idea.
const MOM_COL = '#e8cf3d', MOM_CLARO = '#fff0a0', MOM_OSCURO = '#8a7a1f';
// EL NOMBRE VA ADENTRO (pedido del autor, 12/9): la barra mide 7 de alto para que entre el rotulo de
// 5, y el rotulo se dibuja DOS VECES con recorte — oscuro sobre lo lleno y claro sobre lo vacio—,
// que es como se lee una barra con texto adentro sin que el texto pelee con el relleno.
// La barra vive ADENTRO DE UNA PLACA, la misma de todo el tablero (`plate`): mismo borde y mismas
// esquinas que el cuadro del piloto, que es con quien comparte la esquina (pedido del autor, 12/9).
const PODER_H = 7, PODER_W = CUADRO - 2;   // el relleno, adentro de la placa de 26
// LISTO ES UNA OLA, NO UN PARPADEO (pedido del autor, 12/9): una cresta clara que cruza la barra de
// izquierda a derecha y va PRENDIENDO LAS LETRAS a su paso. Un parpadeo apaga y prende todo a la
// vez —y encima es el idioma de la alarma—; la ola dice "cargado y en marcha" sin gritar, y de paso
// lee para donde va: hacia adelante.
const ONDA_W = 8, ONDA_S = 1.5;      // ancho de la cresta y segundos que tarda en cruzar
const GLIFO = 3;                     // lo que mide una letra del rotulo (5 px monospace)
const RAS_BAR = 2.6, RAS_PIE = 0.9, RAS_FINA = 1.1;   // (22/12) el alto del medidor de la racha, de su reloj y de la barra de la carga
const RACHA_W = AGU.BARRA;                  // los px utiles de la barra de racha (27/11: 24 → 20, para no pisar el avion; 4/12: 44, la
                                     // misma barra y los mismos casilleros que el demo del tutorial — render/pulsoRas.js —; 4/12 despues, el autor: "es muy
                                     // grande, la mitad de tamaño, sacrifica pixeles o calidad": 22, y todo el cartelito a la mitad)
// EL TITILEO DEL TOQUE ERRADO: cuanto dura y a que ritmo. 0,4 s a ~9,5 Hz son unos cuatro
// parpadeos —se ve sin dudas— y termina antes del cruce siguiente, que a la velocidad de la meseta
// llega a los 0,24 s… asi que a veces se pisan: es a proposito, el que erro tiene que ver que la
// aguja sigue viniendo mientras todavia le parpadea el error.
const AGU_ERR_T = 0.4, AGU_ERR_HZ = 60;
// EL CARTELITO DE «LISTO» (12/9). Cuando un poder termina de cargarse, la palabra sale de ATRAS
// de su barra hacia la derecha, se queda 3 segundos y se vuelve a meter por donde salio. Antes era
// un popup en el centro de la pantalla —«! MOMENTUM LISTO — [4] !»—: avisaba lejos de la cosa de la
// que hablaba, y tapaba el mar justo arriba del avion. Es la misma entrada que la palabra RADAR.
//
// El reloj sale de `run.t` (el HUD no recibe dt) y cada poder lleva el suyo, porque los dos
// cartelitos se dibujan en el mismo cuadro y un reloj compartido le daria dt 0 al segundo.
const LISTO_S = 3, LISTO_ENTRA = 0.22;
// EL AVISO usa la MISMA lengueta que LISTO, con otra palabra y otro color. Es deliberado: el
// jugador ya aprendio que de atras de esa barra sale lo que esa barra tiene para decir, y un
// cartel nuevo en otro lado seria una segunda cosa que aprender para el mismo poder.
const AVISO_S = 1.6;
const listos = [{ k: 0, q: 0, lleno: false, t: -1 }, { k: 0, q: 0, lleno: false, t: -1 }];
/** `aviso` (opcional) = { t0, txt, col }: mientras dura, PISA al LISTO — misma entrada, otra
 *  palabra, otro color. `t0` es un instante de `run.t`; negativo = nunca paso. */
function tabListo(i, y, h, lleno, col, aviso) {
  const L = listos[i];
  const dt = L.t < 0 || run.t < L.t ? 0 : Math.min(0.1, run.t - L.t);
  L.t = run.t;
  // EL AVISO MANDA mientras esta vivo, y por eso se resuelve ANTES que el flanco de `lleno`: si
  // no, la rama de abajo le apagaria la cola justo cuando el poder se gasta.
  const resta = aviso && aviso.t0 >= 0 ? AVISO_S - (run.t - aviso.t0) : -1;
  const avisando = resta > 0;
  if (avisando) L.q = Math.max(L.q, resta);
  else {
    if (lleno && !L.lleno) L.q = LISTO_S;    // EL FLANCO: se acaba de llenar, y solo entonces
    if (!lleno) L.q = 0;                     // se gasto: el cartel se va con el poder
  }
  L.lleno = lleno;
  L.q = Math.max(0, L.q - dt);
  L.k = L.q > 0 ? Math.min(1, L.k + dt / LISTO_ENTRA) : Math.max(0, L.k - dt / LISTO_ENTRA);
  if (L.k <= 0) return;
  const txt = avisando ? aviso.txt : T('poder_listo');
  ctx.font = 'bold 5px monospace'; ctx.textAlign = 'left';
  // EL ANCHO SALE DEL TEXTO y no de una constante: el aviso es mas largo que LISTO, y con el ancho
  // fijo la palabra salia cortada por el propio recorte de la lengueta.
  const tw = Math.round(ctx.measureText(txt).width) + 4;
  const e = 1 - Math.pow(1 - L.k, 3);        // sale rapido y frena al llegar, como el radar
  // (en cabina la barra esta contra el borde DERECHO: la lengueta sale para la izquierda)
  const der = enCabina();
  const dx = Math.round((der ? 1 : -1) * (1 - e) * tw);
  const xt = der ? PIL_X() : MARGEN + CUADRO;   // el borde de la barra: de ahi sale
  // el recorte empieza EN el borde de la barra, asi que la placa del cartel entra sin su columna
  // izquierda: se lee como una lengueta de la barra y no como una caja aparte.
  ctx.save(); ctx.beginPath(); ctx.rect(der ? xt - tw - 2 : xt, y - 2, tw + 2, h + 4); ctx.clip();
  const x0 = der ? xt - tw + dx : xt - 1 + dx;
  plate(x0, y, tw + 1, h);
  ctx.font = 'bold 5px monospace'; ctx.textAlign = 'left';
  ctx.fillStyle = avisando ? aviso.col : col;
  ctx.fillText(txt, x0 + 3, y + h - 3);
  ctx.restore();
}

/** LA PUNTA QUE SE QUEMA. Unas chispas en el borde del relleno, mientras el poder se GASTA: es lo
 *  que convierte una barra que baja en algo que se consume. Dos colores —uno blanco y el del poder—
 *  porque con uno solo se lee como un borde mal dibujado y no como fuego.
 *
 *  SIN ESTADO A PROPOSITO. La posicion de cada chispa sale de `run.t` y de un hash de su indice, no
 *  de una lista que haya que crear, avanzar y limpiar. A esta escala —cinco pixeles que viven un
 *  tercio de segundo— un sistema de particulas de verdad seria toda la maquinaria para nada, y
 *  ademas habria que acordarse de vaciarlo en cada reset. */
function chispas(x, y, h, c1, c2) {
  for (let i = 0; i < 5; i++) {
    const s = run.t * 3.4 + i * 0.41;
    const vida = s - Math.floor(s);                       // 0..1: nace en el borde y se apaga
    const n = Math.sin((i * 12.9898 + Math.floor(s) * 78.233) * 437.585);
    const r = n - Math.floor(n);
    ctx.globalAlpha = Math.max(0, 1 - vida) * 0.9;
    px(Math.round(x + vida * 3 - 1), Math.round(y + r * h - vida * 2), 1, 1, i % 2 ? c1 : c2);
  }
  ctx.globalAlpha = 1;
}

/** LA BARRA DE CONCENTRACION, al lado del avion. Es `barraPoder` en chico: el rotulo va ADENTRO y
 *  se dibuja en DOS PASADAS con recorte —oscuro sobre lo lleno, apagado sobre lo vacio— asi las
 *  letras se van prendiendo a medida que el relleno las alcanza. Eso es lo que hace que una barra
 *  con una palabra adentro se lea sin leerla: lo que importa es hasta donde llego el color.
 *
 *  Sin placa ni borde: pegada al avion, una placa seria una mancha (la misma razon por la que la
 *  palabra PERFECTO perdio su recuadro). */
function barraConc(x0, y0, w, h, frac, col, rot) {
  px(x0, y0, w, h, '#2e3c45');
  const fw = Math.round(w * Math.max(0, Math.min(1, frac)));
  if (fw > 0) px(x0, y0, fw, h, col);
  if (fw > 1) { ctx.globalAlpha = 0.4; px(x0, y0, fw, 1, '#f2f7fb'); ctx.globalAlpha = 1; }
  // EN NEGRITA, igual que la palabra suelta: pegada al avion y a 5 px, la normal se deshilacha
  // sobre el mar. Las de `barraPoder` siguen finas — esas viven sobre una placa que las sostiene.
  // El monospace no cambia de avance al engrosar, asi que el paso y el centrado no se mueven.
  ctx.font = 'bold ' + F_ROT; ctx.textAlign = 'left';
  const ty = y0 + h - 1, n = rot.length;
  const paso = Math.max(3, Math.min(4, Math.floor((w - 2 - GLIFO) / Math.max(1, n - 1))));
  const rx = x0 + Math.floor((w - (GLIFO + paso * (n - 1))) / 2);
  const pasada = (cx, cw, color) => {
    if (cw <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(cx, y0, cw, h); ctx.clip();
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) ctx.fillText(rot[i], rx + i * paso, ty);
    ctx.restore();
  };
  pasada(x0, fw, '#0a1015');
  pasada(x0 + fw, w - fw, '#8a9ba1');
}

// ---- LO QUE CUESTA USAR (modos sueltos): el -N sube y se apaga arriba de lo que se uso, en su color ----
const COSTO_DE = { momentum: { col: '#e8cf3d' }, chancha: { col: '#e8a34a' }, radar: { col: '#5ab4ff' }, chapitas: { col: '#c8d4dc' } };
const COSTO_DUR = 1600;   // ms
const donde = { momentum: null, chancha: null, radar: null, chapitas: null };   // el centro de cada uno, lo anota el que lo dibuja
function drawCostos() {
  const l = run.costos;
  if (!l || !l.length) return;
  const ahora = performance.now();
  for (let i = l.length - 1; i >= 0; i--) {
    const c = l[i], e = (ahora - c.t0) / COSTO_DUR;
    if (e >= 1) { l.splice(i, 1); continue; }
    const p = donde[c.accion] || [W / 2, CUADROS_Y];
    ctx.globalAlpha = e < 0.7 ? 1 : (1 - e) / 0.3;
    ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center';
    ctx.fillStyle = '#0a0e11'; ctx.fillText('-' + c.n, p[0] + 1, p[1] - 3 - e * 10 + 1);
    ctx.fillStyle = (COSTO_DE[c.accion] || {}).col || P.warn; ctx.fillText('-' + c.n, p[0], p[1] - 3 - e * 10);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
}
function barraPoder(px0, py0, val, col, claro, oscuro, on, lista, rot) {
  const c = on ? (Math.sin(run.t * 14) > 0 ? claro : col) : col;
  plate(px0, py0, CUADRO, PODER_H + 2);
  const x = px0 + 1, y = py0 + 1;
  px(x, y, PODER_W, PODER_H, '#2e3c45');
  const fw = Math.round(PODER_W * Math.max(0, Math.min(1, val)));
  if (fw > 0) px(x, y, fw, PODER_H, c);
  if (fw > 1) { ctx.globalAlpha = 0.4; px(x, y, fw, 1, '#f2f7fb'); ctx.globalAlpha = 1; }   // bisel
  // LA PUNTA SE QUEMA MIENTRAS SE GASTA, igual que la del rasante y por el mismo motivo: una barra
  // que baja sola se lee como que se descarga, una que se quema se lee como que la estas usando.
  if (on && fw > 0) chispas(x + fw, y, PODER_H, '#ffffff', MOM_COL);
  // LA OLA, solo cuando esta lista y todavia no se uso: cruza el relleno de punta a punta
  const onda = lista && !on ? x - ONDA_W + ((run.t % ONDA_S) / ONDA_S) * (PODER_W + ONDA_W * 2) : null;
  if (onda !== null) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, fw, PODER_H); ctx.clip();
    px(onda, y, ONDA_W, PODER_H, claro);
    ctx.restore();
  }
  // EL ROTULO, en tres pasadas con recorte: oscuro sobre lo lleno, claro sobre lo vacio, y BLANCO
  // adentro de la ola — que es lo que hace que las letras se prendan cuando la cresta les pasa.
  // LAS LETRAS, UNA POR UNA Y CON PASO ENTERO (pedido del autor): el espacio entre letras es
  // SIEMPRE EL MISMO. Repartirlas en celdas de ancho fraccionario daba huecos de 1 px desparejos
  // —el redondeo de cada letra caia distinto—, que es justo lo que se ve feo a esta escala. El paso
  // es el mas grande que entra en la barra, y el bloque va centrado.
  ctx.font = F_ROT; ctx.textAlign = 'left';
  const ty = y + PODER_H - 2, n = rot.length;
  const paso = Math.max(3, Math.min(4, Math.floor((PODER_W - 2 - GLIFO) / Math.max(1, n - 1))));
  const anchoRot = GLIFO + paso * (n - 1), rx = x + Math.floor((PODER_W - anchoRot) / 2);
  const pasada = (x0, w0, col2) => {
    if (w0 <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y, w0, PODER_H); ctx.clip();
    ctx.fillStyle = col2;
    for (let i = 0; i < n; i++) ctx.fillText(rot[i], rx + i * paso, ty);
    ctx.restore();
  };
  pasada(x, fw, '#0a1015');
  pasada(x + fw, PODER_W - fw, '#8a9ba1');
  if (onda !== null) pasada(Math.max(x, onda), Math.min(x + fw, onda + ONDA_W) - Math.max(x, onda), '#ffffff');
  // LLENA: el borde de la placa se pone del color del poder, oscurecido
  if (lista) bordePlaca(px0, py0, CUADRO, PODER_H + 2, oscuro);
}

// ---------- HORIZONTE ARTIFICIAL (ADI) ----------
// El instrumento que contesta las dos preguntas que un avion rolado deja abiertas: DONDE ESTA EL
// SUELO y PARA DONDE QUEDA ARRIBA. Funciona como el de verdad: el simbolito del avion esta CLAVADO
// en el centro (arriba del avion es siempre el tope del instrumento) y lo que gira es la BOLA.
//
// Se dibuja SIEMPRE, no solo con el horizonte giratorio prendido: con HORIZONTE FIJO el mundo no
// se inclina nunca, asi que esto pasa a ser el unico lugar donde mirar como venis. El angulo sale
// de attitude() (core/horizon.js) — el alabeo REAL del avion, el mismo numero con el que gira el
// mundo durante una pirueta.
//
// VA EN EL CENTRO DE LA "T" (11/9): en toda cabina el horizonte esta adelante del piloto, con la
// velocidad a su izquierda y la altitud a su derecha. Fue la esquina de abajo a la izquierda desde
// que existe, cuando los instrumentos se juntaban en las esquinas para dejar limpio el centro; desde
// que el tablero es una fila entera, el centro de la fila es el lugar del instrumento principal.
// CUADRADO CON EL RESTO: su placa es la misma de 26 de todos los relojes.
const ADI = { cx: xVuelo(1) + 13, cy: CUADROS_Y + 13, r: 10 };
// LA BOLA EN PIXELES REALES (9/10, el autor: "los indicadores estan perfectos, falta mejorar este"): se
// pinta como los relojes y las balas — un tercio del pixel de diseño, sin antialias —, asi el borde es
// redondo y no un serrucho. Cielo y tierra van en TRES BANDAS cada uno (mas claros contra el horizonte,
// como la bola de verdad que refleja la luz de la cabina), con la ESCALERA de cabeceo, la escala de
// ALABEO fija arriba con el indice que gira con la bola, y el avioncito con borde, como la aguja.
const ADI_SKY = ['#5b93b8', '#3c6c8e', '#2d5574'], ADI_GND = ['#86603a', '#6b4a2a', '#53391f'];
const ADI_LINE = '#f2f7fb', ADI_ARO = '#0a0e11', ADI_ESCALA = '#8c9ca4';
const ADI_ALABEO = [-60, -30, -20, -10, 10, 20, 30, 60].map(g => g * Math.PI / 180);   // las marcas de arriba

// (24/12, OPTIMIZACION_24-12) cuanto hay de cada pixel de la bola a su centro: no cambia nunca, y rehacerlo dejaba ~90 KB de basura por cuadro
let adiGrilla = null;
function grillaAdi(ox, oy, i0, i1, j0, j1) {
  const g = adiGrilla; if (g && g.ox === ox && g.oy === oy && g.i0 === i0 && g.i1 === i1 && g.j0 === j0 && g.j1 === j1) return g;
  const n = i1 - i0, dx = new Float64Array(n), dy = new Float64Array(j1 - j0), rr = new Float64Array(n * (j1 - j0));
  for (let i = i0; i < i1; i++) dx[i - i0] = (i + 0.5) * FINO - ox;
  for (let j = j0; j < j1; j++) { dy[j - j0] = (j + 0.5) * FINO - oy; for (let i = 0; i < n; i++) rr[(j - j0) * n + i] = Math.hypot(dx[i], dy[j - j0]); }
  return (adiGrilla = { ox, oy, i0, i1, j0, j1, n, dx, dy, rr });
}

function drawADI() {
  if (SU) return;   // (el horizonte va en la pantalla)
  const { cx, cy, r } = ADI, ByN = skyFila ? BOLA_SKY : null, SKY = ByN ? ByN.cielo : ADI_SKY, GND = ByN ? ByN.tierra : ADI_GND;   // (22/12: los Skyhawk, blanco y negro)
  plate(cx - 13, cy - 13, CUADRO, CUADRO);
  const a = -attitude();                    // la bola gira al REVES que el avion, como la de verdad
  const sa = Math.sin(a), ca = Math.cos(a);
  // CABECEO: trepar baja el horizonte (el avion queda por encima), picar lo sube. 5 px = medio
  // radio a cabeceo pleno — suficiente para leerlo sin que el suelo se vaya de la bola.
  const po = Math.max(-1, Math.min(1, plane.pitch)) * 5;
  // (21/12, el autor: "puede ser qe la pelota este descentrada, qe haya mas negro del lado izquierdo qe el derecho ?"): SI — la bola
  // iba en cx + 0,5 (el centro del pixel de la bola vieja) y la boca de la pieza (assets/ui/tablero/reloj_redondo.png, 39 px, boca
  // de 2 a 36) esta centrada en el medio del cuadro: medio punto de mas de negro a la izquierda y arriba. Ahora, en el centro
  const ox = cx, oy = cy, R = r + 0.5;
  const i0 = Math.floor((ox - R) / FINO), i1 = Math.ceil((ox + R) / FINO);
  const j0 = Math.floor((oy - R) / FINO), j1 = Math.ceil((oy + R) / FINO);
  const { n: gN, dx: gX, dy: gY, rr: gR } = grillaAdi(ox, oy, i0, i1, j0, j1);
  for (let j = j0; j < j1; j++) {
    let tramo = null, desde = i0;
    for (let i = i0; i <= i1; i++) {
      let col = null;
      if (i < i1) {
        const dx = gX[i - i0], dy = gY[j - j0], rr = gR[(j - j0) * gN + i - i0];
        if (rr <= R) {
          const d = -dx * sa + dy * ca - po;      // distancia con signo al horizonte (+ = tierra)
          const t = dx * ca + dy * sa;            // a lo largo del horizonte
          if (rr > R - FINO) col = ADI_ARO;       // el canto de la bola
          else if (ByN && d > 0.45 && rr > R - FINO * 2) col = ByN.canto;   // (Skyhawk: el filo de la pelota, del lado negro)
          else if (Math.abs(d) < 0.45) col = ADI_LINE;
          // LA ESCALERA: a 2,5 y 5 del horizonte, de los dos lados; las largas a 5
          else if ((Math.abs(Math.abs(d) - 2.5) < FINO * 0.55 && Math.abs(t) < 1.8)
            || (Math.abs(Math.abs(d) - 5) < FINO * 0.55 && Math.abs(t) < 3.2)) col = ByN ? ByN.escala[d < 0 ? 0 : 1] : d < 0 ? '#c9dceb' : '#d8c3a5';
          else {
            const k = Math.abs(d) < 2 ? 0 : Math.abs(d) < 6 ? 1 : 2;   // tres bandas: claro contra el horizonte
            col = d > 0 ? GND[k] : SKY[k];
          }
          // EL INDICE DE ALABEO: un triangulito blanco en el "arriba" de la bola, que gira con ella
          const ua = dx * sa - dy * ca, ub = dx * ca + dy * sa;   // ua: hacia el cielo de la bola
          if (ua > R - 3.2 && ua < R - 1.2 && Math.abs(ub) < (ua - (R - 3.2)) * 0.55) col = ByN && d < 0 ? ByN.escala[0] : ADI_LINE;
        }
      }
      if (col !== tramo) {
        if (tramo) { ctx.fillStyle = tramo; ctx.fillRect(desde * FINO, j * FINO, (i - desde) * FINO, FINO); }
        tramo = col; desde = i;
      }
    }
  }
  if (!enTablero) { const b = hornoHud('bola', 2 * R, 2 * R, (g, k) => dibBola(g, k, R)); if (b) ctx.drawImage(b, ox - R, oy - R, 2 * R, 2 * R); }   // (22/12: redonda, y hundida en su aro)
  // LA ESCALA DE ALABEO, fija sobre el canto: 10, 20, 30 y 60 a cada lado, finas (las de 30 y 60 mas
  // largas); el cero es la muesca naranja, que no llega al borde de la placa
  for (const g of ADI_ALABEO) {
    const larga = Math.abs(g) > 0.5;
    marcaFina(ox, oy, -Math.PI / 2 + g, R + 0.3, R + (larga ? 1.6 : 1), 1, ADI_ESCALA);
  }
  marcaFina(ox, oy, -Math.PI / 2, R + 0.3, R + 1.6, 3, P.accent);   // la muesca de las 12: donde queda ARRIBA
  // EL AVIONCITO, fijo: las dos alas y el punto del centro, en naranja con borde — como la aguja —.
  // Es la referencia contra la que se lee la bola: si esta sobre el marron, venis con la trompa abajo.
  avioncitoAdi(ox, oy);
}
/** El simbolo del avion del horizonte: alas con su caida a los costados y el centro, con borde. */
// (22/12, el autor: "esto amarillo hacerlo menos redondo y gordo y mas recto y plano como el resto del indicador"): cuatro barras rectas del
// grueso de la linea del horizonte y un cuadradito, de un solo color — antes, trazos gordos de punta redonda con sombra y filo de luz
const AVIONCITO = [[2.6, -0.33, 4.8, 0.66], [2.6, -0.33, 0.66, 1.9], [-7.4, -0.33, 4.8, 0.66], [-3.26, -0.33, 0.66, 1.9], [-0.5, -0.5, 1, 1]];   // x, y, ancho, alto desde el centro
function avioncitoAdi(ox, oy) {
  if (!enTablero) { ctx.fillStyle = 'rgba(0,0,0,0.4)'; for (const [x, y, w, h] of AVIONCITO) ctx.fillRect(ox + x + 0.2, oy + y + 0.6, w + FINO, h + FINO); }   // (su sombra en la bola)
  ctx.fillStyle = AGUJA_BORDE; for (const [x, y, w, h] of AVIONCITO) ctx.fillRect(ox + x - FINO, oy + y - FINO, w + 2 * FINO, h + 2 * FINO);
  ctx.fillStyle = P.accent; for (const [x, y, w, h] of AVIONCITO) ctx.fillRect(ox + x, oy + y, w, h);
}

// ---------- EL RELOJ: un cuadrado con aguja, hermano del horizonte ----------
// La misma caja de 26 y el mismo lenguaje: arco de escala arriba, aguja desde el eje, icono abajo a
// la izquierda y el numero abajo a la derecha. Analogico para leer de un vistazo (donde apunta) y
// con numero para decidir (cuanto exactamente).
//
// El arco barre media vuelta, de 180 a 360 grados: vacio a la izquierda, lleno a la derecha, y el
// medio arriba. La mitad de abajo queda libre a proposito — ahi viven el icono y el numero.
// EL BORDE QUE TITILA (playtest 11/9): cuando la aguja de un reloj entra en su valor CRITICO —el
// mismo que ya marcaba su zona roja—, el borde de la placa se prende en rojo y titila. La aguja ya
// se ponia roja, pero una aguja de ocho pixeles se ve si la estas mirando; un borde entero que
// parpadea se ve DE REOJO, que es como se mira un tablero mientras se vuela. Todos titilan EN FASE
// (el mismo reloj): dos alarmas a la vez se leen como una alarma, no como un arbolito.
// (21/12: el reloj de fase es el de bordesAvisos, 140 ms — ver bordeCritico)
// EL VERDE DE "LISTA" (playtest 12/9): cuando la Chancha llega al 100% deja el ambar y se pone
// VERDE —aguja, numero, icono y borde—, y en vez de TITILAR (que es el idioma del peligro, ver
// bordeCritico) PARPADEA LENTO: dos tonos del mismo verde, ciclo de casi tres segundos, que es lo
// que hace una luz de "listo" en un tablero de verdad.
const LISTO_HZ = 2.2, LISTO = ['#7fe08d', '#3b7d47'];
const verdeListo = () => LISTO[Math.sin(run.t * LISTO_HZ) > 0 ? 0 : 1];

// EL VIDRIO ROTO (playtest 11/9): un reloj que ya no puede decir lo que decia se dibuja RAJADO. Hoy
// lo usa la velocidad cuando la averia le saco el turbo para siempre — la marca naranja del tope con
// turbo desaparece, y el vidrio partido dice por que.
//
// ES UN IMPACTO, NO UNA RAYA. La primera version eran lineas largas y derechas que cruzaban el
// centro, y a 26 px se leian como OTRA AGUJA. Ahora hay un punto de impacto arriba a la izquierda
// —arriba a la izquierda, lejos del eje y del numero, y sin llegar al recorrido de la aguja— con
// astillas cortas y quebradas alrededor, mas dos esquirlas que las cierran en triangulo, que es como
// se rompe un vidrio de verdad. Van en un gris APAGADO: mas claras competian con la aguja. Son
// SIEMPRE LAS MISMAS (un vidrio roto no titila) y llevan su sombra, para leerse sobre la escala.
const IMPACTO = [7, 7];
// LAS PUNTAS SALTADAS (pedido del autor): con el vidrio roto la placa deja de ser un cuadrado. No
// alcanza con comerle pixeles al borde —la silueta seguia siendo un rectangulo perfecto—, asi que
// el reloj roto se dibuja con OTRA placa: la de arriba a la izquierda (la del impacto) y la de
// abajo a la derecha entran en diagonal, como dos esquirlas que se cayeron.
// Los escalones van DESPAREJOS a proposito: en diagonal perfecta la punta se lee como un bisel de
// fabrica y no como algo que se rompio.
const MELLAS = [[7, 0, 3, 1], [0, 8, 1, 4], [13, 0, 2, 1], [0, 15, 1, 2]];
const RAJAS = [
  [[7, 7], [6, 4], [8, 2]],
  [[7, 7], [4, 8], [2, 7]],
  [[7, 7], [7, 10], [9, 12]],
  [[7, 7], [11, 6], [15, 7]],
  [[11, 6], [10, 10], [7, 10]],
  [[6, 4], [10, 4], [11, 6]],
];
function vidrioRoto(x, y) {
  for (const raja of RAJAS) {
    for (let i = 1; i < raja.length; i++) {
      const [ax, ay] = raja[i - 1], [bx, by] = raja[i];
      // EN PIXELES REALES (18/11, el autor: "el reloj roto se ve feo, tiene otra resolucion"): las rajas iban en la
      // grilla de diseño —un pixel = tres reales— al lado de agujas y marcas en pixeles reales. Ahora son la misma
      // tinta fina: la sombra un pixel real abajo, el filo claro encima.
      lineaFina(x + ax, y + ay + FINO * 2, x + bx, y + by + FINO * 2, '#0a0e11', 2);
      lineaFina(x + ax, y + ay, x + bx, y + by, '#6f838c', 1);
    }
  }
  // el agujero del impacto, tambien fino: el hueco oscuro y un brillo de vidrio en el borde
  const ix = x + IMPACTO[0], iy = y + IMPACTO[1];
  ctx.fillStyle = '#0a0e11'; ctx.fillRect(ix - 4 * FINO, iy - 4 * FINO, 7 * FINO, 7 * FINO);
  ctx.fillStyle = '#8fa3ac'; ctx.fillRect(ix - 2 * FINO, iy - 4 * FINO, 3 * FINO, FINO); ctx.fillRect(ix - 4 * FINO, iy - 2 * FINO, FINO, 3 * FINO);
  // …Y EL MARCO SE ROMPE CON EL (pedido del autor): del lado del impacto le faltan pedazos y la
  // esquina esta saltada. Un vidrio partido adentro de un marco intacto se lee como una calcomania;
  // asi el que se rompio es el instrumento. Las mellas se pintan del oscuro de la placa, o sea que
  // no tapan nada: se COMEN el borde.
  for (const [dx, dy, w, h] of MELLAS) px(x + dx, y + dy, w, h, '#0a0e11');
}
/** EL CARTEL DEL PASILLO (core/cartel.js, 28/9): los avisos —ENTRANDO EN RADAR, TANQUES FUERA…— en
 *  una caja con el estilo de la cinta del objetivo, centrada debajo de ella. Baja desde ATRAS de la
 *  cinta (se dibuja antes, asi que la cinta la tapa mientras entra y sale), se queda y vuelve. El
 *  borde va en el color del aviso: rojo es peligro, ambar es informacion. */
const CARTEL_Y = 13;   // cuanto baja: justo debajo de la cinta (11 de alto) con aire
// LA PLACA DEL RADAR, arriba a la izquierda (la anota drawAlerta cada cuadro). 16/11, el autor: "se pisan
// los UI" — un cartel ancho (ARRANCASTE CON N CON FALLAS + su linea) le comia el borde: si no entra al lado,
// baja hasta debajo de ella.
const cajaIzq = { der: 0, abajo: 0 };
// EN CABINA LOS CARTELES VAN ABAJO, sobre la consola (20/11: el parabrisas ya esta bastante tapado): la pila se
// apoya en el borde de abajo y crece hacia arriba
let islasHud = false;   // LAS ISLAS: sin cinta; los carteles arrancan arriba, bajan al entrar y se van por la derecha
// EN CABINA, LA RADIO VA DEBAJO DE TODO (21/11): la caja de la voz del otro (render/screens.js) anota aca cuanto alto
// ocupa abajo, y la pila de carteles se apoya ARRIBA de ella (un cuadro de atraso: la radio se dibuja despues)
export const pisoCabina = { alto: 0 };
/** EL LUGAR FIJO DE LAS INDICACIONES (13/12, el autor via DEMO: "la idea es que todos los carteles de indicaciones se manejen
 *  en el mismo espacio"): arriba a la derecha, debajo de la cinta del objetivo. Ahi va la voz del tutorial (render/screens.js
 *  cajaVN `der` y la radio del tutorial) y, debajo de ella, la pila de carteles — todos, en el tutorial y fuera de el. En
 *  diseño (320 × 180). `slotDer`: hasta donde llego la caja de la voz (la anota screens.js, un cuadro de atraso). */
export const VOZ_DER = { ANCHO: 172, MARGEN: 4, Y: 21 };   // (Y: debajo de la cinta, con aire)
export const slotDer = { abajo: 0, t: 0, cx: null, w: 0 };
/** EL TAMAÑO DE LOS DIALOGOS (16/12, el autor via DEMO: "achicar el texto de los dialogos un ~20 %, y las cajas con el"): la caja de
 *  la pausa (cajaVN), la radio en vuelo y la de la cabina se dibujan a esta escala, todo junto —letra, retrato, margenes—, desde su
 *  esquina de apoyo (render/screens.js escalaDesde) */
/** EL MARCO DE LA VOZ (23/12: en un solo lugar): la caja del dialogo, el pie con sus teclas y la consigna del tutorial llevan el
 *  mismo — fondo oscuro y filo de chapa. */
export const VOZ_MARCO = { fondo: '#0a0e11', fondoA: 0.95, borde: '#59636a', luz: '#1c262e' };
export function marcoVoz(x, y, w, h) {
  if (LOOK.una) { marcoPixel(x, y, w, h, VOZ_MARCO); return; }   // (UNA SOLA IMAGEN)
  ctx.fillStyle = UI.chapaSombra; ctx.fillRect(x, y, w, h); ctx.fillStyle = UI.chapaLuz; ctx.fillRect(x, y, w, 0.67);
  ctx.fillStyle = UI.negro; ctx.fillRect(x + 1.67, y + 1.67, w - 3.33, h - 3.33);
}
export const DLG_K = 0.8;   // (cx: el centro de la ultima caja; queda aunque la voz se vaya)
/** Hasta donde llega lo FIJO de arriba a la derecha (el panel de DESTREZA, drawPanelAros; la placa AMENAZA, drawOleada):
 *  la pila de carteles arranca debajo. Un cuadro de atraso; si en el mismo cuadro anotan dos, manda el mas bajo. */
const panelDer = { abajo: 0, t: 0 };
function marcaPanelDer(abajo) {
  const now = performance.now();
  panelDer.abajo = now - panelDer.t < 4 ? Math.max(panelDer.abajo, abajo) : abajo; panelDer.t = now;
}
const vozEnSlot = () => performance.now() - slotDer.t < 120;
/** UN ENGRANAJE chico (radio ~4), centrado en (cx, cy): seis dientes, la rueda y el agujero. Para los carteles de fallas. */
function engranaje(cx, cy, col) {
  ctx.save();
  ctx.translate(cx + 0.5, cy + 0.5); ctx.rotate(performance.now() / 1400);
  ctx.fillStyle = col;
  for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); ctx.fillRect(-0.9, -4.3, 1.8, 2); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(0, 0, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawCartel() {
  // LA PILA (8/10): el primero va arriba, debajo de la cinta, y cada uno se apoya debajo del anterior.
  // La altura de cada lugar se SUAVIZA (c.y): cuando entra uno nuevo, los demas bajan, no saltan.
  let techo = islasHud ? MARGEN : MARGEN + CARTEL_Y;
  // A LA ALTURA DE FUERA DE RADAR (22/11, el autor: "los mensajes del estilo ARRANCASTE CON FALLAS mas arriba, a esta
  // misma altura de fuera de radar y con ese mismo ancho y alto"): el primero arranca donde esta esa placa
  // …PERO NUNCA ENCIMA DE LA CINTA (27/11, el autor: "se esta tapando esto en el tutorial"): sin la escuadrilla la placa
  // sube a la fila de la cinta, y el cartel quedaba debajo de ella
  if (enPlacaRadar()) techo = Math.max(cajaZona.y, MARGEN + CARTEL_Y);
  // (13/12) EN EL LUGAR FIJO de arriba a la derecha (VOZ_DER), y debajo de la voz del tutorial si esta hablando
  if (!enCabina()) techo = vozEnSlot() ? Math.round(slotDer.abajo) + 3 : VOZ_DER.Y;
  // (16/12, el autor via DEMO: "DESPEGANDO sale detras del cuadro de MEJOR" en VIENTOS · DESTREZA): el panel de DESTREZA
  // (drawPanelAros) vive en la misma esquina; con el a la vista, la pila arranca debajo de el
  if (!enCabina() && performance.now() - panelDer.t < 120) techo = Math.max(techo, Math.round(panelDer.abajo) + 3);
  let lista = cartelesAhora(performance.now() / 1000).filter(a => !a.c.pestana);   // (las pestañas salen de su placa: drawPestanaRadar)
  // (16/12, el autor via DEMO: "lo que hay que hacer, centrado DEBAJO del cuadro de dialogo"): la consigna del tutorial va primera
  // en la pila, pegada a la caja de la voz; los demas carteles, debajo de ella
  if (!enCabina() && lista.some(a => a.c.id === 'tut')) lista = [...lista.filter(a => a.c.id === 'tut'), ...lista.filter(a => a.c.id !== 'tut')];
  if (enCabina()) {
    let alto = 0;
    for (const a of lista) if (a.k > 0) alto += (vaEnChapa(a.c) ? medChapa(a.c).h + 2 : a.c.id !== 'tut' ? medAviso(a.c, 1, 0, 104).h + 2 : (a.c.glifos && a.c.glifos.length) || a.c.okF != null || a.c.espera ? FILA_H + (a.c.sub ? CUENTA_H : 0) + 2 : (a.c.sub ? 12 + (a.c.alerta ? 8 : 4) + 2 : 12) + 2) * a.k;
    techo = H - 3 - pisoCabina.alto - alto;
  } else pilaX = null;   // (13/12: la pila ya no va al centro — no hay avion que esquivar)
  const techoIni = techo;
  pilaW = 0; pilaIzq = W;
  const pila = () => {
  for (const a of lista) {
    if (a.k <= 0) continue;
    const h = drawUnCartel(a, techo);   // (devuelve lo que ocupo, contando si tuvo que bajar)
    techo += (h + 2) * a.k;
  }
  };
  if (!enCabina()) pila();
  else if (lista.some(a => a.k > 0)) {   // en la cabina: en la ventana de la radio, y si alguien esta hablando, en la de los avisos
    const alto = Math.max(15, H - 3 - pisoCabina.alto - techoIni), an = alto > 20 ? 124 : 108;
    enPanel(pisoCabina.alto > 0 ? 'avisos' : 'radio', W / 2 - an / 2, techoIni, an, alto + 1, pila);
  }
  pilaAlto = techo - techoIni;
}
/** CON LA CAMARA BAJA, LA PILA LE DEJA LUGAR AL AVION (11/12, el autor: "desde la camara de abajo los indicadores de
 *  arriba tapan el avion; quiza debamos moverlos hacia abajo si la camara esta a esa altura, y si sube, cambiarlo o
 *  moverlos"). Con la camara abajo —el paneo de mirar arriba, la del poder RASANTE— el avion se proyecta pegado al
 *  horizonte, justo debajo de la cinta, donde cae la pila. Si la pila (lo que midio el cuadro anterior) llega a la caja
 *  del avion, se corre a SU DERECHA, a la misma altura: se sigue leyendo arriba, donde el ojo la busca, y abajo-derecha
 *  esta la caja de radio. Si al costado no entra, se apoya DEBAJO del avion; si tampoco, se queda. Cuando la camara sube
 *  y el avion baja en pantalla, vuelve al centro. Cada cartel suaviza su lugar (`c.x`, `c.y`): se desliza, no salta.
 *  La caja es lo OPACO del cuadro que dibujo plane.js en ESTE cuadro (la hoja trae aire alrededor), pasado de pixeles de
 *  pantalla a la grilla del HUD. Fuera de la cabina; en la cabina la pila ya va abajo. */
let pilaIzq = 999;   // el canto izquierdo de la pila de carteles (drawAvisoMedio: el mensaje del medio le cede el lugar)
let pilaAlto = 0, pilaW = 0, pilaCorrida = false, pilaX = null;
const PILA_MEDIO_W = 58;   // media pila: el cartel mas ancho (la barra de avance) mide ~110
// LO OPACO DE CADA CUADRO DE LA HOJA, medido una vez (en un lienzo aparte: nunca se lee el del juego)
const opacos = new WeakMap();
let lienzoOpaco = null;
function opacoDe(img, sx, sy, sw, sh) {
  let m = opacos.get(img);
  if (!m) opacos.set(img, m = new Map());
  const k = sx + ',' + sy + ',' + sw + ',' + sh;
  if (m.has(k)) return m.get(k);
  let r = null;
  try {
    const w = Math.max(1, Math.round(sw)), h = Math.max(1, Math.round(sh));
    if (!lienzoOpaco) lienzoOpaco = document.createElement('canvas');
    lienzoOpaco.width = w; lienzoOpaco.height = h;
    const g = lienzoOpaco.getContext('2d', { willReadFrequently: true });
    g.clearRect(0, 0, w, h); dibujaHoja(g, img, sx, sy, sw, sh, 0, 0, w, h);   // (21/12: la hoja gigante, desde su bitmap — render/cuadro.js)
    const d = g.getImageData(0, 0, w, h).data;
    let l = w, t = h, rr = -1, bb = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) {
      if (x < l) l = x; if (x > rr) rr = x; if (y < t) t = y; if (y > bb) bb = y;
    }
    r = rr < 0 ? null : { l: l / w, t: t / h, r: (rr + 1) / w, b: (bb + 1) / h };
  } catch (e) { r = { l: 0.1, t: 0.1, r: 0.9, b: 0.9 }; }
  m.set(k, r);
  return r;
}
export function cajaAvionHud() {
  const s = siluetaAvion();
  if (!s || !s.t || performance.now() - s.t > 60) return null;
  const o = s.caja || (s.img && s.img.naturalWidth * s.img.naturalHeight > 3e6 && cajaNueva(s.img, s.sx, s.sy, s.sw, s.sh)) || opacoDe(s.img, s.sx, s.sy, s.sw, s.sh);   // (`caja`: la pieza `aviones` ya la midio)
  if (!o) return null;
  const inv = ctx.getTransform().invertSelf();
  const ax = s.dx + s.dw * o.l, bx = s.dx + s.dw * o.r, ay = s.dy + s.dh * o.t, by = s.dy + s.dh * o.b;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [qx, qy] of [[ax, ay], [bx, ay], [ax, by], [bx, by]]) {
    const p = inv.transformPoint(s.m.transformPoint(new DOMPoint(qx, qy)));
    x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
  }
  return { x0, y0, x1, y1 };
}
function esquivaAvion(techo, lista) {
  pilaX = null;
  if (!lista.some(a => a.k > 0)) { pilaCorrida = false; return techo; }
  const b = cajaAvionHud();
  const medio = Math.max(PILA_MEDIO_W, pilaW / 2 + 2);
  if (!b || b.x1 < W / 2 - medio || b.x0 > W / 2 + medio) { pilaCorrida = false; return techo; }
  const alto = Math.max(pilaAlto, 14);
  // (histeresis: se corre si la pila toca el avion, vuelve recien cuando queda aire de sobra — sin ir y venir en el borde)
  pilaCorrida = b.y0 < techo + alto + (pilaCorrida ? 10 : 3);
  if (!pilaCorrida) return techo;
  const x = Math.ceil(b.x1) + 12;   // (con aire para las flechas de la alerta)
  if (x + Math.max(pilaW, 40) <= W - MARGEN) { pilaX = x; return techo; }   // al costado, a la misma altura
  const abajo = Math.ceil(b.y1) + 4;
  return abajo + alto > CUADROS_Y - 4 ? techo : abajo;                       // debajo; si no entra, se queda
}
// ---------- EL AVISO, UNA SOLA CAJA (23/12/2026, el autor, sobre el boceto: "ordenemos los avisos… pueden aparecer desde la derecha e irse") --------
// La chapa oscura de siempre, una barra del color de su tono, el signo, el titulo con la letra del logo y una linea chica. Entra corriendo desde
// el borde derecho y se va por ahi. Que tono lleva y cuales no salen: data/avisos.js. La consigna del tutorial (`tut`) sigue con su linea propia.
const AV = { T: 6.4, S: 4.7, FT: 7.2, FS: 5.4, BARRA: 2, SIGNO: 10, PAD: 5, MIN: 94, MAX: 150 };
const SIGNO = { dato: '¡', propio: '¡', cuidado: '!', peligro: '!!' };
/** Un texto en uno o dos renglones que entren en `max` (`mide` = su ancho); si ni asi entra, se achica. Devuelve { l, k, w }. */
function enRenglones(txt, max, mide) {
  const w = mide(txt); if (w <= max) return { l: [txt], k: 1, w };
  const pal = txt.split(' '); let m = { l: [txt], w };
  for (let i = 1; i < pal.length; i++) { const l = [pal.slice(0, i).join(' '), pal.slice(i).join(' ')], q = Math.max(mide(l[0]), mide(l[1])); if (q < m.w) m = { l, w: q }; }
  const k = Math.min(1, max / m.w); return { l: m.l, k, w: m.w * k };
}
/** Que dice y cuanto mide. `z` = la escala; `ancho` = fijo (el de las alarmas), si no se abraza al texto. */
function medAviso(c, z = 1, ancho = 0, tope = AV.MAX) {
  const v = avisoDe(c.txt, c.sub, c.col, c.alerta), gl = c.glifos && c.glifos.length ? c.glifos : null, wS = gl ? glifos.medir(gl, GLIFO_H) + 5 : AV.SIGNO * z;
  const aire = (AV.BARRA + AV.PAD) * z + wS, max = (ancho || tope) - aire - AV.PAD * z;   // (con el mismo aire a la derecha)
  const t = enRenglones(v.tit, max, s => anchoTitulo(s, AV.T * z)); ctx.font = menuFont(AV.S * z);
  const s = v.sub ? enRenglones(v.sub, max, q => ctx.measureText(q).width) : null;
  const h = (12 + (t.l.length - 1) * AV.FT + (s ? 5 + (s.l.length - 1) * AV.FS : 0) + (c.prog != null ? 4.5 : 0)) * z;
  return { v, gl, wS, t, s, z, aire, w: ancho || Math.max(enCabina() ? 0 : AV.MIN, Math.ceil(Math.max(t.w, s ? s.w : 0) + aire + AV.PAD)), h: Math.max(h, gl ? GLIFO_H + 5 : 0) };
}
function dibAviso(c, m, x, y) {
  const { v, z, w, h, t, s } = m, col = TONOS[v.tono] || TONOS.dato, n0 = placas.length, late = v.tono === 'peligro' ? 0.5 + 0.5 * Math.sin(performance.now() / 110) : 0, a0 = ctx.globalAlpha;
  plate(x, y, w, h); if (placas.length > n0 && !m.fija) placas[n0].cartel = true;
  if (late) { ctx.globalAlpha = a0 * 0.16 * late; ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.globalAlpha = a0; }   // (el peligro late: la caja no se mueve)
  ctx.fillStyle = col; ctx.fillRect(x + FINO, y + FINO, AV.BARRA * z, h - 2 * FINO);
  const cx = x + (AV.BARRA + AV.PAD / 2) * z + m.wS / 2 - (m.gl ? 0 : z), ty = y + 8.4 * z, tx1 = x + m.aire;
  if (c.okF != null) {
    ctx.save(); ctx.translate(cx, y + h / 2); ctx.strokeStyle = CUENTA_VERDE; ctx.lineWidth = 1.5; ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-2.8, 0.2); ctx.lineTo(-0.8, 2.2); ctx.lineTo(2.9, -2); ctx.stroke(); ctx.restore();
  } else if (m.gl) glifos.dibujar(m.gl, cx - (m.wS - 5) / 2, y + (h - GLIFO_H) / 2, GLIFO_H, performance.now() / 1000);
  else if (c.ico === 'engranaje') engranaje(cx, y + h / 2, col);
  else tituloLogo(SIGNO[v.tono] || '¡', cx, y + h / 2 + 3 * z, 8.4 * z, col, 'center');
  t.l.forEach((l, i) => tituloLogo(l, tx1, ty + i * AV.FT * z, AV.T * z * t.k, col));
  if (s) { ctx.font = menuFont(AV.S * z * s.k); ctx.textAlign = 'left'; ctx.fillStyle = TONOS.dato; s.l.forEach((l, i) => ctx.fillText(l, tx1, ty + ((t.l.length - 1) * AV.FT + AV.FS + i * AV.FS) * z)); }
  if (c.prog != null) { const bw = w - m.aire - 4, by = y + h - 4.6; ctx.fillStyle = '#2a3236'; ctx.fillRect(tx1, by, bw, 1.8); ctx.fillStyle = col; ctx.fillRect(tx1, by, bw * Math.max(0, Math.min(1, c.prog)), 1.8); }
}
/** (25/12) de que chapa es el avion: la del Super Etendard, metalica y azul; la del A-4Q de la Armada, blanca; las demas, la verde de siempre. */
const PINTA_AVION = { supere: 'azul', a4q: 'blanca' }; let pintaAvion = 'verde';
const vaEnChapa = c => c.chapa || (c.id !== 'tut' && !(c.glifos && c.glifos.length) && c.okF == null && c.prog == null);
const medChapa = (c, v = avisoDe(c.txt, c.sub, c.col, c.alerta)) => chapaRota.medir(v.tit, v.sub, c.chapa ? {} : { max: enCabina() ? 104 : 128, sig: v.tono === 'peligro' ? '!!' : v.tono === 'cuidado' ? '!' : '' });
/** LOS AVISOS, PINTADOS EN UNA CHAPA DEL AVION (25/12, los de estado); los de fallas, en LA CHAPA ROTA (24/12, render/chapa_rota.js). Entra y se va como los demas; en la cabina se funde en su ventana. */
function drawAvisoChapa({ c, k }, techo) {
  const v = avisoDe(c.txt, c.sub, c.col, c.alerta), cab = enCabina(), m = medChapa(c, v), x = cab ? W / 2 - m.w / 2 : W - VOZ_DER.MARGEN - m.w;
  if (c.y == null) c.y = techo; c.y += (techo - c.y) * 0.25;
  pilaW = Math.max(pilaW, m.w); pilaIzq = Math.min(pilaIzq, x);
  const px = cab ? x : x + (1 - k) * (m.w + VOZ_DER.MARGEN + 6), y = Math.abs(techo - c.y) < 0.2 ? techo : c.y, n0 = placas.length;
  plate(px, y, m.w, m.h, 'nada'); if (placas.length > n0) placas[n0].cartel = placas[n0].propia = true;   // (`propia`: la hoja ya trae su luz de noche)
  ctx.save(); if (cab) ctx.globalAlpha *= Math.max(0, Math.min(1, k)); chapaRota.dibujar(v.tit, v.sub, px, y, m, { pinta: pintaAvion, tono: c.chapa ? 'cuidado' : v.tono, oxido: c.chapa ? 1 : chapaRota.oxidoDe(v.tit), late: v.tono === 'peligro' ? 0.5 + 0.5 * Math.sin(performance.now() / 110) : 0 });
  ctx.restore(); return m.h;
}
/** Uno de la pila; devuelve lo que ocupo de alto. En la cabina no corre: se funde, adentro de su ventana. */
function drawAviso({ c, k }, techo) {
  const cab = enCabina(), m = medAviso(c, 1, 0, cab ? 104 : AV.MAX), x = cab ? W / 2 - m.w / 2 : W - VOZ_DER.MARGEN - m.w;
  if (c.y == null) c.y = techo; c.y += (techo - c.y) * 0.25;
  pilaW = Math.max(pilaW, m.w); pilaIzq = Math.min(pilaIzq, x);
  ctx.save(); if (cab) ctx.globalAlpha *= Math.max(0, Math.min(1, k));
  dibAviso(c, m, cab ? x : x + (1 - k) * (m.w + VOZ_DER.MARGEN + 2), Math.abs(techo - c.y) < 0.2 ? techo : c.y);
  ctx.restore(); return m.h;
}
/** Los carteles toman la medida de la placa del radar: en el pasillo, fuera de la cabina, con la placa ya dibujada. */
const enPlacaRadar = () => !islasHud && !enCabina() && !!cajaZona;
function drawUnCartel(a, techo) {
  if (vaEnChapa(a.c)) return drawAvisoChapa(a, techo);
  if (a.c.id !== 'tut') return drawAviso(a, techo);
  // la letra de los avisos no tiene raya (—): quedaba un hueco en «EN RADAR — AL AGUA»
  // …y SIN SIGNOS (28/9, el autor): la caja ya dice que es un aviso — los "! … !" y "¡…!" y los
  // "~ … ~" de cuando eran textos sueltos sobraban adentro.
  // (CON TILDES desde el 19/12: la letra de los avisos las trae vacias, y ahora las dibuja render/ctx.js encima de la vocal)
  const limpio = t => t && String(t)
    .replace(/[!¡~]/g, '').replace(/\s*—\s*/g, ' - ').replace(/\s+/g, ' ').trim();
  // (el de ALERTA conserva los signos de la segunda linea — 8/10, el autor: "exclamaciones en ESCAPA YA")
  const conSignos = t => t && limpio(String(t).replace(/¡/g, '\u0001').replace(/!/g, '\u0002')).replace(/\u0001/g, '¡').replace(/\u0002/g, '!');
  const { k } = a, c = { ...a.c, txt: a.c.alerta ? conSignos(a.c.txt) : limpio(a.c.txt), sub: a.c.alerta ? conSignos(a.c.sub) : limpio(a.c.sub) }, col = c.col || P.ink;
  ctx.font = avisoFont(8);
  let w1 = ctx.measureText(c.txt).width;
  // LA LINEA BLANCA VA CHICA (4/10, el autor): en 6 px competia con el titulo. 4 px la deja de nota.
  // (el de ALERTA lleva la segunda linea en la letra de los avisos, como el titulo: es una orden)
  const SUB_PX = c.alerta ? 8 : 4, fSub = c.alerta ? avisoFont(7) : `${SUB_PX}px monospace`;
  ctx.font = fSub;
  const w2 = c.sub ? ctx.measureText(c.sub).width : 0;
  // LOS MANDOS DIBUJADOS (21/11, el tutorial: render/glifos.js) en una fila propia, abajo
  // …Y COMPACTO (21/11, "ahorremos espacio, las veces mas chicas"): con mandos, la segunda linea es UNA fila — el
  // mando y, a su derecha, la cuenta en chiquito
  // …Y EN UNA SOLA FILA, A LA IZQUIERDA DEL TEXTO (21/11, el autor: "el icono o el stick va del lado izquierdo del texto
  // que me indica que tengo que hacer, se pone VERDE y despues es un CHECK cuando cumplo"): [mando] TEXTO cuenta
  const gl = a.c.glifos && a.c.glifos.length ? a.c.glifos : null;
  const fila = !!gl || c.okF != null || !!c.espera || !enCabina();   // (23/12: la consigna sin mandos, tambien en la linea fina)
  // LA CONSIGNA DEL TUTORIAL, UNA LINEA FINA (16/12, el autor via DEMO: "las cajas son muy grandes y el espacio esta mal
  // distribuido"; "UNA linea fina, en secciones, nada de bloque gordo"): [mando + lo que hace] | cuenta. El mando va pegado a su
  // accion —con `partes`, cada mando con su palabra: [R3] +60 % + [L] DESPEGA—, la cuenta en la MISMA linea, mas chica y en otro
  // color, separada por una rayita; cumplida, los mandos se tiñen de verde y la ultima seccion es el check
  const fuera = fila && a.c.id === 'tut' && !enCabina();
  const L_PX = 6.5, L_CTA = 5.5, L_SEP = 3, L_MAS = 8, L_DIV = 9, L_PAD = 5, L_CHK = 9;
  const L_H = GLIFO_H + 4;
  let segs = null, wCta = 0, wChk = 0;
  if (fuera) {
    segs = a.c.partes && a.c.partes.length ? a.c.partes.map(p0 => ({ gl: p0.gl, txt: p0.txt != null ? limpio(p0.txt) : c.txt, der: !!p0.der, hecha: !!p0.hecha })) : [{ gl, txt: c.txt, der: !!(gl && gl.some(g0 => g0.gestoR)) }];   // (`der`: el stick derecho va a la derecha de su palabra)
    for (const s0 of segs) { s0.wg = s0.gl ? glifos.medir(s0.gl, GLIFO_H) : c.espera ? 8 : 0; ctx.font = avisoFont(L_PX); s0.wt = ctx.measureText(s0.txt).width; }
    // (16/12, el autor via DEMO: "la flecha del stick se mezcla con el borde"): se probo el mando suelto afuera y no gusto; va
    // ADENTRO, con aire —la caja mas alta (L_ALTO) y un poco mas de margen a su izquierda (L_PAD_G)— para que la flecha no toque
    segs[0].fuera = false;
    w1 = segs.reduce((t0, s0) => t0 + (s0.fuera ? 0 : s0.wg + (s0.wg ? L_SEP : 0)) + s0.wt, 0) + L_MAS * (segs.length - 1);
    if (c.sub) { ctx.font = avisoFont(L_CTA); wCta = ctx.measureText(c.sub).width; }
    if (c.okF != null) wChk = L_CHK;
    // (si no entra en el ancho del dialogo, la accion —no la cuenta— va en dos renglones, cortada en el espacio mas parejo)
    const extra = L_PAD * 2 + (wCta ? L_DIV + wCta : 0) + (wChk ? L_DIV + wChk : 0), maxTut = Math.round(slotDer.w || VOZ_DER.ANCHO);
    if (segs.length === 1 && extra + w1 > maxTut) {
      const s0 = segs[0], pal = s0.txt.split(' '); let mejor = null;
      ctx.font = avisoFont(L_PX);
      for (let i = 1; i < pal.length; i++) {
        const l = [pal.slice(0, i).join(' '), pal.slice(i).join(' ')], m = Math.max(ctx.measureText(l[0]).width, ctx.measureText(l[1]).width);
        if (!mejor || m < mejor.m) mejor = { l, m };
      }
      if (mejor) { s0.lineas = mejor.l; w1 += mejor.m - s0.wt; s0.wt = mejor.m; }
    }
  }
  // (16/12, el autor via DEMO: "SUBÍ HASTA UNOS 30 METROS" con demasiado relleno): el aire extra es SOLO para las flechas que
  // asoman del stick —arriba/abajo suma alto, a la izquierda suma margen—; sin flechas la caja abraza su contenido
  const flechas = d0 => segs && segs.some(s0 => s0.gl && s0.gl.some(g0 => g0.k === 'stick' && (g0.gestoR ? d0 !== 'l' : (g0.dirs || []).some(d1 => d0 === 'l' ? d1 === 'l' : d1 === 'u' || d1 === 'd'))));
  const L_ALTO = (segs && segs[0].lineas ? L_H + 7 : L_H) + (flechas('v') ? 4 : 0);
  const L_PAD_G = segs && segs[0].wg && !segs[0].der && flechas('l') ? 2 : 0;
  const L_AFUERA = segs && segs[0].fuera ? segs[0].wg + 4 : 0;   // (lo que ocupa el mando suelto, a la izquierda)
  const wIco = gl ? glifos.medir(gl, GLIFO_H) : c.okF != null || c.espera ? 8 : 0;
  const wCuenta = fila && c.sub && !fuera ? (ctx.font = avisoFont(CUENTA_PX), ctx.measureText(c.sub).width) : 0;
  const w3 = fila ? Math.max((fuera ? 0 : wIco + 5) + w1, wCuenta) : 0;
  const wIcoC = !fila && a.c.ico ? 11 : 0;   // el icono a la izquierda del titulo (`o.ico`)
  let w = Math.round(fuera ? L_PAD * 2 + L_PAD_G + w1 + (wCta ? L_DIV + wCta : 0) + (wChk ? L_DIV + wChk : 0) : Math.max(fila ? 0 : w1 + wIcoC, fila ? 0 : w2, w3) + (c.alerta ? 20 : 12)), h = fuera ? L_ALTO : fila ? FILA_H + (c.sub ? CUENTA_H : 0) : c.sub ? 12 + SUB_PX + 2 : 12;
  // LA BARRA DE AVANCE (`o.prog` 0..1, 26/11: "el porcentaje del radar tiene que ser mas claro… hoy es un texto larguisimo"):
  // una barra que se llena abajo, adentro de la caja
  if (c.prog != null) { h += 6; w = Math.max(w, 110); }
  // (la medida de FUERA DE RADAR: al menos su ancho y su alto; el texto se centra adentro con `bajaTxt`)
  let bajaTxt = 0;
  if (enPlacaRadar() && !fuera) { const h0 = h; w = Math.max(w, cajaZona.w); h = Math.max(h, cajaZona.h); bajaTxt = Math.round((h - h0) / 2); }
  // el lugar en la pila, suavizado (lo guarda el propio cartel del store: es estado de dibujo, nada mas)
  // (LAS ISLAS, fuera de la cabina — 21/11, el autor: "que aparezcan como aparece radar pero de derecha a izquierda,
  // que se puedan stackear… que queden 3 segs y se vayan hacia la derecha": entra CORRIENDO desde la derecha y se va
  // por la derecha; la pila los pone uno debajo del otro, sin pisarse)
  const corre = islasHud && !enCabina(), dx = corre ? Math.round((1 - k) * (W / 2 + w)) : 0;
  // (13/12) alineado a la derecha, en el lugar fijo de las indicaciones (VOZ_DER); en la cabina, al centro como antes
  let x = enCabina() ? Math.round(W / 2 - w / 2) + dx : W - VOZ_DER.MARGEN - w + dx;
  // (16/12) LA CONSIGNA DEL TUTORIAL, centrada con la caja de la voz (slotDer.cx: la ultima que hablo; antes de la primera, la de
  // la pausa, VOZ_DER) — sin salirse por la derecha
  if (a.c.id === 'tut' && !enCabina()) x = Math.min(W - VOZ_DER.MARGEN - w, Math.round((slotDer.cx ?? W - VOZ_DER.MARGEN - VOZ_DER.ANCHO / 2) - (w - L_AFUERA) / 2));   // (centrado el conjunto: mando suelto + caja)
  const techo0 = techo;
  // (corrida al costado del avion — esquivaAvion —, el x se suaviza como la altura)
  if (pilaX != null && !enCabina()) x = Math.min(Math.max(x, pilaX), W - MARGEN - w);
  if (a.c.x == null || corre) a.c.x = x;
  a.c.x += (x - a.c.x) * 0.25;
  x = Math.round(a.c.x);
  pilaW = Math.max(pilaW, w); pilaIzq = Math.min(pilaIzq, x);
  const cx = x + w / 2;   // el centro del texto (antes, siempre la mitad de la pantalla)
  if (a.c.y == null) a.c.y = techo;
  a.c.y += (techo - a.c.y) * 0.25;
  // ENTRA Y SALE FUNDIDO, en su lugar (16/11): antes subia por detras de la placa de km y puntos y la pisaba
  const y = Math.round(a.c.y);
  ctx.save();
  ctx.globalAlpha = corre ? 1 : Math.max(0, Math.min(1, k));
  { const n0 = placas.length; plate(x, y, w, h); if (placas.length > n0) placas[n0].cartel = true; if (fuera) marcoVoz(x, y, w, h); }   // (30/11: la consigna no se vela en el foco)
  // LA ALERTA (8/10): la caja late en su color, el borde va doble, y dos flechas a los costados
  // apuntan a la caja titilando — lo que antes hacia el rotulo grande, adentro del cuadrado de arriba
  const late = c.alerta ? 0.5 + 0.5 * Math.sin(performance.now() / 70) : 0;
  if (c.alerta) {
    ctx.globalAlpha = 0.14 + 0.16 * late; ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.globalAlpha = Math.max(0, Math.min(1, k));
    bordePlaca(x - 1, y - 1, w + 2, h + 2, col);
    if (late > 0.35) {
      const my = Math.round(y + h / 2);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = col;
        ctx.fillRect(x - 4 - i, my - i, 1, 2 * i + 1);          // ▶ a la izquierda, apuntando a la caja
        ctx.fillRect(x + w + 3 + i, my - i, 1, 2 * i + 1);      // ◀ a la derecha
      }
    }
  }
  // (23/12, el autor: "esos carteles hay que mejorarlos") la consigna lleva el marco del dialogo y su color en un canto a la izquierda
  if (fuera) { ctx.fillStyle = col; ctx.fillRect(x + 1.2, y + 1.7, 1.3, h - 3.4); } else bordePlaca(x, y, w, h, col);
  if (c.espera && c.okF == null) loaderBorde(x, y, w, h, col);
  if (c.prog != null) {
    const bw = w - 8, p = Math.max(0, Math.min(1, c.prog));
    ctx.fillStyle = '#16222e'; ctx.fillRect(x + 4, y + h - 6, bw, 3);
    ctx.fillStyle = p >= 1 ? '#7fe07a' : '#5ab4ff'; ctx.fillRect(x + 4, y + h - 6, Math.round(bw * p), 3);
  }
  ctx.textAlign = 'center';
  ctx.font = avisoFont(8); ctx.fillStyle = col;
  if (!fila) {
    conApertura(c.txt, cx + wIcoC / 2, c.sub ? y + 9 + bajaTxt : y + (c.prog != null ? h - 6 : h) / 2 + capMedia(avisoFont(8)), 8);   // (21/12: un renglon solo, centrado por las mayusculas)
    if (a.c.ico === 'engranaje') engranaje(Math.round(cx + wIcoC / 2 - w1 / 2 - 6.5), y + 6 + bajaTxt, '#ff4a32');   // (23/11: en rojo)
  }
  if (c.sub && !fila) {
    ctx.font = fSub; ctx.fillStyle = c.subCol || P.foam;
    conApertura(c.sub, cx, y + 11 + bajaTxt + SUB_PX - (c.alerta ? 1 : 0), SUB_PX);
  }
  if (fuera) {
    // UNA LINEA: [mando] accion (+ [mando] accion) | cuenta | check
    const ok = c.okF, ss = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    const verdeK = ok == null ? 0 : ss((1 - ok) / 0.3), checkK = ok == null ? 0 : ss((0.8 - ok) / 0.3);
    const a0 = ctx.globalAlpha, gy = y + Math.round((h - GLIFO_H) / 2), ty = y + h / 2 + capMedia(avisoFont(L_PX)), tAhora = performance.now() / 1000;
    let px1 = x + L_PAD + L_PAD_G;
    ctx.textAlign = 'left';
    const division = () => { px1 += Math.floor(L_DIV / 2); ctx.globalAlpha = a0 * 0.45; ctx.fillStyle = col; ctx.fillRect(px1, y + 3, 1, h - 6); ctx.globalAlpha = a0; px1 += Math.ceil(L_DIV / 2); };
    segs.forEach((s0, i) => {
      if (i) { ctx.font = avisoFont(L_PX); ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.fillText('+', px1 + L_MAS / 2, ty); ctx.textAlign = 'left'; px1 += L_MAS; }
      const glifo = gx1 => {
        // LA PARTE YA HECHA (16/12, el autor via DEMO): en el lugar del mando, el check verde — sin gesto —, y su palabra en verde
        if (s0.hecha) {
          const gcx = gx1 + s0.wg / 2, gcy = y + h / 2;
          ctx.save(); ctx.translate(gcx, gcy); ctx.strokeStyle = CUENTA_VERDE; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath(); ctx.moveTo(-3.2, 0.2); ctx.lineTo(-1, 2.5); ctx.lineTo(3.3, -2.3); ctx.stroke(); ctx.restore();
        } else if (s0.gl) {
          glifos.dibujar(s0.gl, gx1, gy, GLIFO_H, tAhora);
          if (verdeK > 0) { ctx.globalAlpha = a0 * verdeK; ctx.filter = 'brightness(0.9) sepia(1) hue-rotate(50deg) saturate(5)';
            glifos.dibujar(s0.gl, gx1, gy, GLIFO_H, tAhora); ctx.filter = 'none'; ctx.globalAlpha = a0; }
        } else if (c.espera && ok == null) relojito(gx1 + 4, y + h / 2, col);
      };
      const texto = () => {
        ctx.font = avisoFont(L_PX); ctx.fillStyle = s0.hecha ? CUENTA_VERDE : c.txtCol || col; ctx.textAlign = 'center';
        if (s0.lineas) { conApertura(s0.lineas[0], px1 + s0.wt / 2, ty - 3.5, L_PX); conApertura(s0.lineas[1], px1 + s0.wt / 2, ty + 3.5, L_PX); }
        else conApertura(s0.txt, px1 + s0.wt / 2, ty, L_PX);
        ctx.textAlign = 'left';
        px1 += s0.wt;
      };
      if (s0.der) { texto(); if (s0.wg) px1 += L_SEP; glifo(px1); px1 += s0.wg; }
      else { glifo(px1); if (s0.wg) px1 += s0.wg + L_SEP; texto(); }
    });
    if (wCta) {
      division();
      ctx.font = avisoFont(L_CTA);
      const m = /^(\d+)( \/ )(\d+)(.*)$/.exec(c.sub), hecha = ok != null;
      const trozos = m ? [[m[1], hecha ? CUENTA_VERDE : P.ink], [m[2], hecha ? CUENTA_VERDE : P.dim], [m[3] + m[4], CUENTA_VERDE]] : [[c.sub, P.ink]];
      for (const [tt, cc] of trozos) { ctx.fillStyle = cc; ctx.fillText(tt, px1, ty - 0.5); px1 += ctx.measureText(tt).width; }
    }
    if (wChk) {
      division();
      const gcx = px1 + L_CHK / 2, gcy = y + h / 2, e = 0.5 + 0.5 * checkK;
      ctx.save(); ctx.globalAlpha = a0 * checkK; ctx.translate(gcx, gcy); ctx.scale(e, e);
      ctx.strokeStyle = CUENTA_VERDE; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-3.2, 0.2); ctx.lineTo(-1, 2.5); ctx.lineTo(3.3, -2.3); ctx.stroke(); ctx.restore();
    }
  }
  if (fila && !fuera) {
    const gx = Math.round(cx - (wIco + 5 + w1) / 2), gy = y + Math.round((FILA_H - GLIFO_H) / 2);   // (el renglon de arriba; la cuenta va abajo)

    // CUMPLIDA, EN TRES TIEMPOS Y FUNDIDOS (`okF` 1→0): el mando se tiñe de verde, despues se achica y se apaga
    // mientras el CHECK crece en su lugar. Sin cortes: cada tramo arranca donde termino el anterior
    const ok = c.okF, ss = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    const verdeK = ok == null ? 0 : ss((1 - ok) / 0.3);          // 0→1 en el primer 30 %
    const checkK = ok == null ? 0 : ss((0.62 - ok) / 0.3);       // 0→1 entre el 38 % y el 68 %
    const a0 = ctx.globalAlpha, gw0 = gl ? wIco : 8, gcx = gx + gw0 / 2, gcy = gy + GLIFO_H / 2;
    if (gl && checkK < 1) {
      const esc = 1 - 0.35 * checkK;
      ctx.save(); ctx.translate(gcx, gcy); ctx.scale(esc, esc); ctx.translate(-gcx, -gcy);
      ctx.globalAlpha = a0 * (1 - checkK) * (1 - verdeK);
      glifos.dibujar(gl, gx, gy, GLIFO_H, performance.now() / 1000);
      if (verdeK > 0) {
        ctx.globalAlpha = a0 * (1 - checkK) * verdeK;
        ctx.filter = 'brightness(0.9) sepia(1) hue-rotate(50deg) saturate(5)';
        glifos.dibujar(gl, gx, gy, GLIFO_H, performance.now() / 1000);
        ctx.filter = 'none';
      }
      ctx.restore();
    }
    if (c.espera && ok == null) relojito(gcx, gcy, col);
    else if (checkK > 0 || !gl) {
      // EL CHECK, dibujado a mano (el palito corto y el largo), creciendo desde el centro del mando
      const k = gl ? checkK : 1, esc = 0.5 + 0.5 * k;
      ctx.save(); ctx.globalAlpha = a0 * k;
      ctx.translate(gcx, gcy); ctx.scale(esc, esc);
      ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-3.2, 0.2); ctx.lineTo(-1, 2.5); ctx.lineTo(3.3, -2.3); ctx.stroke();
      ctx.restore();
    }
    const tx = gx + wIco + 5;
    ctx.textAlign = 'center'; ctx.font = avisoFont(8); ctx.fillStyle = c.txtCol || col;   // (`txtCol`: el texto en otro color que la caja, 30/11)
    conApertura(c.txt, tx + w1 / 2, y + Math.round(FILA_H / 2) + 3, 8);
    ctx.textAlign = 'left';
    if (c.sub) {
      ctx.font = avisoFont(CUENTA_PX);
      const m = /^(\d+)( \/ )(\d+)(.*)$/.exec(c.sub), hecha = c.okF != null;
      const partes = m ? [[m[1], hecha ? CUENTA_VERDE : P.ink], [m[2], hecha ? CUENTA_VERDE : P.ink], [m[3] + m[4], CUENTA_VERDE]] : [[c.sub, P.ink]];
      const tot = partes.reduce((s0, p0) => s0 + ctx.measureText(p0[0]).width, 0);
      let px0 = cx - tot / 2; const py = y + FILA_H + CUENTA_H - 3;
      ctx.textAlign = 'left';
      for (const [tt, cc] of partes) { ctx.fillStyle = cc; ctx.fillText(tt, px0, py); px0 += ctx.measureText(tt).width; }
    }
  }
  ctx.textAlign = 'left';
  ctx.restore();
  return h + (techo - techo0);
}

/** Escribe `t` centrado en `cx`. LA LETRA DE LOS AVISOS NO TRAE "¡" (8/10): si el texto la lleva,
 *  se escribe el resto y la apertura se dibuja como un "!" dado vuelta, girado alrededor del centro
 *  de las mayusculas para que quede a su altura. Usa la fuente y el color ya puestos. */
function conApertura(t, cx, y, px0) {
  if (t[0] !== '¡') { ctx.fillText(t, cx, y); return; }
  const resto = t.slice(1), wr = ctx.measureText(resto).width, wb = ctx.measureText('!').width;
  ctx.fillText(resto, cx + wb / 2, y);
  const capH = ctx.measureText('E').actualBoundingBoxAscent || px0 * 0.7;
  ctx.save(); ctx.translate(cx - wr / 2 + wb / 2 - 0.5, y - capH / 2); ctx.rotate(Math.PI);
  ctx.textAlign = 'center'; ctx.fillText('!', 0, capH / 2); ctx.restore();
}

function bordePlaca(x, y, w, h, col) {
  // en el tablero de la cabina el reloj es REDONDO: el aviso es un aro, no un cuadro
  if (enTablero) {
    ctx.strokeStyle = col; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x + w / 2, y + tableroCy, 12, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1;
    return;
  }
  // la caja de un reloj no se enmarca: se prende el LABIO de su boca, como un bisel con luz adentro
  const f = w === CUADRO && h === CUADRO && formaDe.get(x + ',' + y);
  if (f) {
    ctx.save(); ctx.strokeStyle = col;
    boca(x, y, f); ctx.lineWidth = 2 * FINO * 1.5; ctx.stroke();
    ctx.globalAlpha *= 0.28; ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore();
    return;
  }
  ctx.fillStyle = col;
  ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1);
  ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
}
// LA ALARMA PRENDE EL MARCO DE AFUERA (21/12, el autor: "aveces se pone rojo el otro borde qe no es"): eran DOS bordes rojos
// titilando cada uno con su reloj — el labio de la boca (esto, con run.t a CRIT_HZ) y el marco de la caja del cartel
// (bordesAvisos, performance.now cada 140 ms) — y segun el cuadro se veia uno u otro. Ahora la alarma de todos los relojes es
// el MARCO DE LA PLACA y titila con el mismo reloj que el del cartel: con cartel o sin el, es un solo borde. (bordePlaca, el de
// los estados que no son alarma —turbo, carga, hielo—, sigue prendiendo el labio)
function bordeCritico(x, y, w, h) {
  enAlarma.add(x); pideOjo.add(x);
  if (Math.floor(performance.now() / 140) % 2) return;
  if (enTablero) { bordePlaca(x, y, w, h, P.warn); return; }   // (en la cabina, el aro: el mismo que dibuja bordesAvisos)
  ctx.save(); ctx.strokeStyle = P.warn; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); ctx.restore();
}

/** Una linea en PIXELES REALES (FINO) de `grosor` pixeles: la tinta de las rajas del vidrio roto, la misma
 *  resolucion que las agujas y las marcas de la escala. */
function lineaFina(x0, y0, x1, y1, col, grosor) {
  const g = grosor || 1, n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / FINO));
  ctx.fillStyle = col;
  for (let i = 0; i <= n; i++) {
    const fx = Math.round((x0 + (x1 - x0) * i / n) / FINO) * FINO, fy = Math.round((y0 + (y1 - y0) * i / n) / FINO) * FINO;
    ctx.fillRect(fx, fy, g * FINO, g * FINO);
  }
}
function pxLinea(x0, y0, x1, y1, col) {
  const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 1, 1, col);
}

// ---------- LOS RELOJES: MARCAS FINAS Y AGUJA CON PUNTA (9/10) ----------
// El autor, con el reloj del cañon atornillado: "mejoremos TODOS los indicadores visualmente como
// mejoraste la metralleta, solo que simples, para que puedan tener mejoras similares en un futuro".
// Asi que hay UN reloj con dos terminaciones:
//   SIMPLE (todos)   la escala en marcas RADIALES —largas cada cuarto, cortas entre medio— en vez de
//                    puntitos, y la aguja con PUNTA: ancha al pie, afinada al final, con borde oscuro
//                    para despegarse de la escala y el eje encima. En el color de siempre de cada uno.
//   METAL (`metal`)  la mejora: marco de dos pixeles con bisel, OCHO TUERCAS, y escala y aguja en
//                    'plata' u 'oro' (paletas en data/iconos.js, CANON_METAL). Hoy la usa el cañon
//                    segun su metralla; cualquier reloj puede llevarla pasandole `metal`.
// Lo fino va en PIXELES REALES (FINO, un tercio del de diseño): redondeadas al pixel de diseño, las
// trece marcas de un arco de radio 10 salian con escalones de uno y de dos — "los puntitos estan
// medio chuecos" (el autor, 9/10). Todo gira sobre el MISMO centro exacto, escala y aguja.

/** Un pixel REAL en la grilla de diseño (un tercio). */
const FINO = 1 / (U * SC_BASE);   // (21/12: fijo en un tercio de unidad — con la nitidez alta solo cambia el filo, no el tamaño)
const ESCALA_COL = '#8a908c', ESCALA_LARGA = '#e6e3d6';   // las marcas del reloj simple: cortas y largas
const AGUJA_BORDE = '#0a0e11';                            // el borde de la aguja simple: el fondo de la placa

/** Pinta un dibujo de CANON_METAL con su esquina en (x, y), que tiene que caer en la grilla real.
 *  Junta los pixeles seguidos del mismo color en un solo rectangulo: son pocos por fila. */
function pintaFino(x, y, filas, pal) {
  for (let j = 0; j < filas.length; j++) {
    const f = filas[j];
    for (let i = 0; i < f.length;) {
      const c = f[i]; let k = i + 1;
      while (k < f.length && f[k] === c) k++;
      if (c !== '.') { ctx.fillStyle = pal[c]; ctx.fillRect(x + i * FINO, y + j * FINO, (k - i) * FINO, FINO); }
      i = k;
    }
  }
}
/** Un trazo RADIAL de `grosor` pixeles reales, de r0 a r1 del centro: las marcas de la escala. */
// (21/12, el autor via DEMO: "las barritas o marcas indicadoras de los indicadores… no son iguales, unificar. Creo qe lo mejor es las
// qe estan mas blurreadas"): un TRAZO suavizado, como las de los relojes de arco (POTENCIA, TEMPERATURA, COMBUSTIBLE: 0,5 la chica y
// 0,8 la larga, punta recta) — antes era una escalera de cuadraditos de pixel real, dura. `grosor` en pixeles finos, como antes
const GROSOR_MARCA = { 1: 0.5, 2: 0.8 };
function marcaFina(cx, cy, a, r0, r1, grosor, col, g = ctx) {
  const c = Math.cos(a), sn = Math.sin(a);
  g.save(); g.strokeStyle = col; g.lineCap = 'butt'; g.lineWidth = GROSOR_MARCA[grosor] || grosor * FINO;
  g.beginPath(); g.moveTo(cx + c * r0, cy + sn * r0); g.lineTo(cx + c * r1, cy + sn * r1); g.stroke(); g.restore();
}
/** LA AGUJA CON PUNTA: ancha al pie (`gordo` de medio ancho) y afinada hasta `largo`, con una cola corta atras, borde y el eje
 *  encima. `pal` = { o: borde, h: la cara con luz, g: la otra cara, x: el perno }; la simple pasa el mismo color en las dos caras.
 *  (22/12, el autor: "hay una diferencia de nitidez entre las agujas del superetendard y las del skyhawk lo qe hace qe parezcan juegos
 *  distintos"): un TRAZO liso, como las del Super Etendard — antes se armaba de a cuadraditos de pixel real, con escalones. La misma forma. */
const AGUJA_FORMA = [0, 0.2, 0.4, 0.6, 0.8, 0.92, 1];   // donde se toma el ancho, del eje a la punta
/** La aguja acostada, sin girar (el eje en 0,0). */
function trazaAguja(g, largo, w, O, L, G) {
  const cola = -largo * 0.3, ancho = f => Math.max(0.1, w * Math.pow(1 - f, 0.75));   // (la punta no llega a cero: se veria deshilachada)
  const media = s => { g.beginPath(); g.moveTo(cola, 0); g.lineTo(cola, s * w * 0.7); g.lineTo(0, s * w * 0.7); for (const f of AGUJA_FORMA) g.lineTo(largo * f, s * ancho(f)); g.lineTo(largo, 0); g.closePath(); };
  g.lineJoin = 'round'; g.strokeStyle = O; g.lineWidth = 2 * FINO;
  for (const s of [-1, 1]) { media(s); g.stroke(); }
  for (const [s, col] of [[-1, L], [1, G]]) { g.fillStyle = col; media(s); g.fill(); }
  if (L === G) { g.strokeStyle = L; g.lineWidth = 0.1; g.beginPath(); g.moveTo(cola, 0); g.lineTo(largo, 0); g.stroke(); }   // (la junta de las dos mitades)
}
/** El eje, que no gira: su luz viene siempre de arriba a la izquierda, y su aro oscuro va encima de la aguja. */
function trazaEje(g, r, O, L, G, X) {
  const disco = (q, col, a0 = 0, a1 = Math.PI * 2) => { g.fillStyle = col; g.beginPath(); g.arc(0, 0, q, a0, a1); g.fill(); };
  disco(r + FINO, O); disco(r, L); if (L !== G) disco(r, G, -Math.PI / 4, Math.PI * 0.75); disco(0.45, X);
}
// (se probo hornearla una vez y girar la imagen: pierde el filo, sobre todo con NITIDEZ BAJA. Va a trazo en cada cuadro)
function aguja(cx, cy, a, largo, pal, gordo) {
  const { o: O, h: L, g: G, x: X } = pal;
  if (!enTablero) { ctx.save(); ctx.globalAlpha *= SOMBRA_AGUJA.A; ctx.translate(cx + SOMBRA_AGUJA.X, cy + SOMBRA_AGUJA.Y); ctx.rotate(a); trazaAguja(ctx, largo, gordo * (run.aguAncho || 1), '#000', '#000', '#000'); ctx.restore(); }   // (su sombra en la cara: render/caja_reloj.js)
  ctx.save(); ctx.translate(cx, cy);
  ctx.save(); ctx.rotate(a); trazaAguja(ctx, largo, gordo * (run.aguAncho || 1), O, L, G); ctx.restore();
  trazaEje(ctx, gordo + 0.05, O, L, G, X); ctx.restore();
}
/** La aguja SIMPLE de un color (con su borde oscuro y el eje), sobre el centro (cx, cy). */
const agujaSimple = (cx, cy, a, largo, col) => aguja(cx, cy, a, largo, { o: AGUJA_BORDE, h: col, g: col, x: P.ink }, 0.8);

/** LA LETRA DE LOS NUMEROS de los relojes (12/10). Se muta, no se reasigna: la sonda __fuenteNum
 *  (game.js) la cambia en vivo para comparar las candidatas (FONT_PANEL en render/ctx.js). */
export const NUMEROS = { fam: 'CCSuperHuman' };   // elegida por el autor el 12/10 entre la tanda del panel

/** `o` = { val 0..1, col, ico, icoCol, zona: [desde, hasta] en rojo, zonas: [[desde, hasta, col]]
 *  (varias y de cualquier color; manda sobre `zona`), marcas: [[f, col]] marcas LARGAS, fin: icono
 *  al final de la escala (o null), txt: el numero al pie, txtCol, uni: la unidad, chica y apagada,
 *  en el renglon de ARRIBA del numero, critico: el borde titila en rojo
 *  (ver bordeCritico), borde: color del borde de la placa, fijo y sin titilar (hoy: el turbo),
 *  roto: el vidrio va rajado (ver vidrioRoto), metal: 'plata' | 'oro' la terminacion de metal (ver
 *  arriba), tiembla: radianes que se le suman a la aguja este cuadro, aguja: false no la dibuja }
 *  `ico` puede ser una FUNCION (x, y, pal) que dibuja su propio icono — la de las balas del cañon. */
// LOS RELOJES AL TABLERO (PRIMERA PERSONA, F3 — docs/sistemas/PLAN_PRIMERA_PERSONA.md). En cabina
// cada reloj de la fila de abajo se dibuja con su MISMO codigo y sus mismos valores, pero llevado a su
// lugar del tablero horneado (data/cabina_anclas.js): un traslado y una escala, nada mas. El que no
// tiene lugar en el tablero (la Chancha, el rack) se queda en la fila. `cy` es donde cae el centro de
// la esfera dentro del cuadro de 26 (16 en los relojes, 13 en el horizonte).
let idDeX = null, enTablero = false, tableroCy = 16;
const RACK_ACHICA = 0.74;
function alTablero(x, y, fn, cy = 16) {
  if (!idDeX) idDeX = { [X_SALUD]: 'salud', [X_NAFTA]: 'nafta', [X_MACH]: 'mach', [xVuelo(0)]: 'velocidad',
    [xVuelo(1)]: 'adi', [xVuelo(2)]: 'altitud', [xVuelo(3)]: 'gas', [X_CANON]: 'canon',
    [X_CHANCHA]: 'chancha', [X_RACK]: 'rack' };
  // (ya adentro de un reloj llevado al tablero —el del cañon llama a `reloj`— no se lleva dos veces)
  const a = !enTablero && enCabina() && y === CUADROS_Y ? CABINA_ANCLAS[idDeX[x]] : null;
  if (!a) return fn();
  ctx.save();
  if (a.length === 4) {                          // EL ESTANTE: en su recuadro hundido, SIN deformar
    // (21/11, el autor: "mas chico, que entre en el espacio negro"): la flechita de la elegida y los numeros se
    // salian del recuadro hundido; con RACK_ACHICA entra todo con un poco de aire
    const k = Math.min((a[2] - a[0]) / U / RACK_W, (a[3] - a[1]) / U / CUADRO) * RACK_ACHICA;
    ctx.translate((a[0] + a[2]) / 2 / U, (a[1] + a[3]) / 2 / U);
    ctx.scale(k, k);
    ctx.translate(-(x + RACK_W / 2), -(y + CUADRO / 2));
  } else {
    ctx.translate(a[0] / U, a[1] / U);
    const k = (a[2] / U) / 12.5;                 // la esfera (r 10 + el aro) adentro del hueco del bisel
    ctx.scale(k, k);
    ctx.translate(-(x + 13), -(y + cy));
  }
  enTablero = true; tableroCy = cy;
  const r = fn();
  if (skyFila && a.length !== 4 && esNoche(cfg.sky) && !enAlarma.has(x)) lamparaCabina(x, x + 13, y + cy, CUADRO, hornoHud);
  enTablero = false;
  ctx.restore();
  return r;
}

let avisoDal = null;   // (el modo daltonico) lo que dice el marco del altimetro, para su lamparita
function reloj(x, y, o) { if (SU) { SU[x === xVuelo(0) ? 'vel' : 'alt'] = o; return; } return alTablero(x, y, () => relojFila(x, y, o)); }
// ---- LAS FALLAS EN LOS RELOJES (PLAN_FALLAS, modos sueltos; data/fallas.js) ----
/** El grado de la falla `id` del avion que vuela (0 sano). Solo hay fallas en los modos sueltos. */
let altLag = 0;   // el altimetro que ATRASA (falla media): la altura que muestra
const falFlota = id => (run.fallasFlota ? ((run.fallasFlota[alMando(run)] || {})[id] || 0) : 0);
// (26/11) …y lo que quema un RAYO CERCA por unos segundos (systems/tormenta.js rayoCerca): el altimetro atrasa o muere
const falHud = id => id === 'altimetro' ? Math.max(falFlota(id), vientoAltoEst.altiFalla || 0) : falFlota(id);
/** Lo que la falla le hace a las OPCIONES de un reloj: LEVE la aguja tiembla, MEDIA ademas el vidrio
 *  partido y saltos, TOTAL la aguja caida y sin numero. */
function conFalla(o, g) {
  if (!g) return o;
  const t = run.t;
  if (g === 1) return { ...o, tiembla: (o.tiembla || 0) + (Math.sin(t * 41) * 0.08 + Math.sin(t * 17) * 0.05) * fuerzaUI() };
  if (g === 2) return { ...o, roto: true, tiembla: (o.tiembla || 0) + (Math.sin(t * 2.3) > 0.5 ? Math.sin(t * 53) * 0.3 * fuerzaUI() : 0.06) };
  return { ...o, val: -0.04, col: '#4e5a62', txt: '', roto: true, borde: null, critico: false, franjas: undefined, zonas: undefined, marcas: undefined, icoCol: '#4e5a62' };
}
/** Y ENCIMA DEL RELOJ: el bisel ambar que late (LEVE/MEDIA) o el velo con NO FUNCIONA (TOTAL). */
function marcaFalla(x, y, g) {
  if (!g) return;
  if (SU) { SU.falla[x === X_CANON ? 'canon' : 'alt'] = g; return; }
  pideOjo.add(x);
  if (g >= 3) enAlarma.add(x);   // (NO FUNCIONA se lee tambien de noche)
  alTablero(x, y, () => {
    if (g >= 3) {
      ctx.globalAlpha = 0.55; px(x + 1, y + 1, CUADRO - 2, CUADRO - 2, '#0b0f12'); ctx.globalAlpha = 1;
      ctx.font = 'bold 4px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#e0503a';
      ctx.fillText(T('fallaNo'), x + CUADRO / 2, y + CUADRO - 9); ctx.fillText(T('fallaFunciona'), x + CUADRO / 2, y + CUADRO - 4);
      ctx.textAlign = 'left';
      bordePlaca(x, y, CUADRO, CUADRO, '#8a2a1e');
    } else bordePlaca(x, y, CUADRO, CUADRO, Math.sin(run.t * 6) > 0 ? '#d08a2e' : '#7a5120');
  });
}
const RADAR_BANDA_A = 0.72;   // la banda verde del radar, un poco transparente (23/11)
/** LA ESCALA DE UN RELOJ: las marcas (en el color de su zona), las marcas largas y las franjas de adentro. */
function escalaReloj(cx, cy, r, ang, zonas, met, o, R0, radarHasta, g = ctx) {
  for (let i = 0; i <= 12; i++) {
    const f = i / 12, larga = i % 3 === 0;
    const z = zonas.find(([d, h]) => f >= d && f <= h);
    if (DAL.on && z && z[2] === P.warn) continue;   // (van los dientes)
    const col = z ? z[2] : larga ? (met ? met.h : ESCALA_LARGA) : (met ? met.s : ESCALA_COL);
    marcaFina(cx, cy, ang(f), larga ? r - 1.6 : r - 0.7, r + 0.6, larga ? 2 : 1, col, g);
  }
  if (DAL.on) for (const z of zonas) if (z[2] === P.warn) dientes(g, cx, cy, r, ang, z[0], z[1]);
  // LAS MARCAS LARGAS: un punto de la escala que importa por si solo (Mach 1, el techo del radar).
  // Cruzan el aro para afuera y para adentro: se ven aunque caigan entre dos marcas comunes.
  for (const [f, col] of o.marcas || []) marcaFina(cx, cy, ang(f), r - 2.6, r + 1.2, 2, col, g);
  // LAS FRANJAS (ver el comentario en relojFila): una banda continua por dentro de la escala
  for (let k = 0; k <= 96; k++) {
    const f = k / 96, z = (o.franjas || []).find(([d, h]) => f >= d && f <= h);
    if (!z || (R0 && f >= R0.desde && f <= radarHasta)) continue;   // (donde esta la banda del radar, va ella)
    g.globalAlpha = z[3] === false ? 0.35 : typeof z[3] === 'number' ? z[3] : 1;   // (un numero: su alfa)
    marcaFina(cx, cy, ang(f), r - 4.3, r - 2.9, 2, z[2], g);
  }
  g.globalAlpha = 1;
}
// EL LIENZO DE LAS ESCALAS (P4): una por reloj y por estado (la clave lleva todo lo que la cambia). Se pega al pixel del
// buffer, sin escalar: por eso solo vale con la escala exacta del tablero (U·SC, sin giro), un corrimiento entero, el
// alfa en 1 y fuera de la cabina (alla el reloj va llevado y escalado a su hueco).
const ESCALAS = new Map(), ESC_MARGEN = 2;
let escalaApagada = false;   // (sonda para comparar: window.__sinEscala)
if (typeof window !== 'undefined') window.__sinEscala = v => { escalaApagada = !!v; ESCALAS.clear(); return escalaApagada; };
function escalaGuardable() {
  if (escalaApagada || enTablero || ctx.globalAlpha !== 1 || ctx.globalCompositeOperation !== 'source-over') return false;
  const m = ctx.getTransform(), K = U * SC;
  return m.a === K && m.d === K && m.b === 0 && m.c === 0 && Number.isInteger(m.e) && Number.isInteger(m.f);
}
function escalaGuardada(clave, x, y, pinta) {
  const K = U * SC, m = ctx.getTransform();
  const X = x * K, Y = y * K;
  if (!Number.isInteger(X) || !Number.isInteger(Y)) return false;
  let c = ESCALAS.get(clave);
  if (!c) {
    if (ESCALAS.size > 80) ESCALAS.clear();
    c = document.createElement('canvas');
    c.width = (CUADRO + ESC_MARGEN * 2) * K; c.height = (CUADRO + ESC_MARGEN * 2) * K;
    const g = c.getContext('2d');
    g.setTransform(K, 0, 0, K, (ESC_MARGEN - x) * K, (ESC_MARGEN - y) * K);
    pinta(g);   // el MISMO codigo de siempre, sobre el lienzo
    ESCALAS.set(clave, c);
  }
  const bx = m.e + X - ESC_MARGEN * K, by = m.f + Y - ESC_MARGEN * K;
  // (sonda `__escalaComparar`: la misma escala pintada directo y pegada, sobre el MISMO fondo, pixel por pixel)
  const cmp = escalaCmp && ctx.getImageData(bx, by, c.width, c.height);
  if (cmp) {
    pinta(ctx); const A = ctx.getImageData(bx, by, c.width, c.height).data; ctx.putImageData(cmp, bx, by);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, bx, by); ctx.restore();
    const B = ctx.getImageData(bx, by, c.width, c.height).data;
    escalaCmp.relojes++; let d = 0;
    for (let i = 0; i < A.length; i++) { const q = Math.abs(A[i] - B[i]); if (q) { d++; if (q > escalaCmp.max) escalaCmp.max = q; } }
    escalaCmp.valores += d; if (d) escalaCmp.distintos++;
    return true;
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(c, bx, by);
  ctx.restore();
  return true;
}
let escalaCmp = null;
if (typeof window !== 'undefined') window.__escalaComparar = on => { if (on) { escalaCmp = { relojes: 0, distintos: 0, valores: 0, max: 0 }; return 'ok'; } const r = JSON.stringify(escalaCmp); escalaCmp = null; return r; };
function relojFila(x, y, o) {
  plate(x, y, CUADRO, CUADRO, 'arco', o.metal);
  // (21/12, el autor: "hay indicadores qe tienen esta forma son mas panzones, levantalos un poco con la aguja… qe haya mas aire entre
  // la aguja y la fila de valores de abajo"): el eje sube de 16 a 14,5; la VELOCIDAD queda como estaba ("estos qedan como estan")
  const cx = x + 13, cy = y + (o.cy ?? 14.5), r = 10;
  const ang = f => Math.PI + Math.PI * Math.max(0, Math.min(1, f));
  const met = o.metal ? CANON_METAL.pal[o.metal] : null;
  if (met && enTablero) bordePlaca(x, y, CUADRO, CUADRO, met.g);   // (sin chapa: el aro; con chapa, la de metal la pone `plate`)
  // LA ESCALA: trece marcas radiales, largas cada cuarto. Las de la zona van en su color — el peligro
  // es parte del dial, no un aviso
  const zonas = o.zonas || (o.zona ? [[o.zona[0], o.zona[1], P.warn]] : []);
  // LA ZONA DEL RADAR, EN LA MISMA ESCALA (23/11, el autor: "quiero meter eso verde… en el mismo espacio que la de
  // abajo… algo asi" — con el arco de la nafta): era un arco punteado por fuera del dial; ahora es una BANDA verde
  // continua sobre el aro de la escala, del techo del radar para arriba, como la de la nafta. Se levanta con el escaneo
  // (`crece`) y, adentro del radar (`on`), titila. Va antes que las rayitas: la escala se sigue leyendo encima
  // (23/11, despues: "meté la barra verde donde estaría la barra azul abajo, y un poquito transparente"): la banda va
  // por DENTRO, en el carril de las franjas de gasto (que ahi se corren), y a media transparencia (RADAR_BANDA_A)
  const R0 = o.radar || null, rb = r - 3.6;
  let radarHasta = -1;
  if (R0) {
    const hasta = R0.desde + (1 - R0.desde) * Math.max(0, Math.min(1, R0.crece));
    radarHasta = hasta;
    if (hasta > R0.desde) {
      // RADIOACTIVA (23/11, el autor: "hacela mas radioactiva"): verde NEON que brilla —un halo ancho y suave por debajo
      // que respira—, el nucleo con un parpadeo nervioso de tubo, y chispitas claras que corren por la banda hacia
      // arriba. Adentro del radar todo late mas rapido y mas fuerte.
      const a0 = ang(R0.desde), a1 = ang(hasta), t = run.t, on = R0.on;
      const resp = 0.5 + 0.5 * Math.sin(t * (on ? 9 : 3.2));
      const tubo = Math.sin(t * 37) * Math.sin(t * 23) > 0.82 ? 0.55 : 1;   // el titileo cortito, de vez en cuando
      ctx.save(); ctx.lineCap = 'butt';
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = DAL.on ? DAL_COL.radarHalo : RADAR_NEON_HALO;
      ctx.globalAlpha = RADAR_BANDA_A * ((on ? 0.32 : 0.18) + resp * (on ? 0.3 : 0.14));
      ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(cx, cy, rb, a0, a1); ctx.stroke();
      ctx.globalAlpha = RADAR_BANDA_A * (on ? 0.5 : 0.3) * tubo;
      ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(cx, cy, rb, a0, a1); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = RADAR_BANDA_A * tubo;
      ctx.strokeStyle = on && Math.sin(t * 14) > 0 ? (DAL.on ? DAL_COL.radarClaro : RADAR_NEON_CLARO) : DAL.on ? DAL_COL.radar : RADAR_NEON;
      ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx, cy, rb, a0, a1); ctx.stroke();
      // las chispitas que corren hacia arriba por la banda
      ctx.globalAlpha = RADAR_BANDA_A; ctx.strokeStyle = DAL.on ? DAL_COL.radarClaro : RADAR_NEON_CLARO; ctx.lineWidth = 1.4;
      const n = 3, v = on ? 0.9 : 0.35;
      for (let k = 0; k < n; k++) {
        const u = ((t * v + k / n) % 1 + 1) % 1, f = R0.desde + (hasta - R0.desde) * u, a = ang(f);
        ctx.beginPath(); ctx.arc(cx, cy, rb, a, Math.min(a1, a + 0.07)); ctx.stroke();
      }
      ctx.restore();
    }
  }
  // LAS RAFAGAS (13/12, el autor: el viento de r5 "insoportable"): una franja RAYADA y tenue por fuera de la escala, sobre
  // las alturas donde sopla (core/rafagas.js: al ras calma; desde `desde` entra y a `lleno` sopla entera), que se aclara
  // y corre mientras una rafaga esta pegando (`act`). Se lee de reojo: "baja a las olas y se calma"
  if (o.rafaga) rafagaArco(cx, cy, r + 1.6, ang, o.rafaga);
  // LA ESCALA SE PINTA UNA VEZ (28/11, PLAN_OPTIMIZACION P4): las marcas, las marcas largas y las franjas no cambian de
  // un cuadro al otro (son ~110 marquitas por reloj); se dibujan en un lienzo aparte la primera vez y despues se pega
  // ese lienzo. Solo cuando se puede pegar al pixel exacto (ver `escalaGuardada`); si no, como siempre.
  const claveEscala = escalaGuardable() ? JSON.stringify([x, y, DAL.on, o.metal || '', zonas, o.marcas || 0, o.franjas || 0,
    R0 ? [R0.desde, radarHasta] : 0]) : null;
  if (!claveEscala || !escalaGuardada(claveEscala, x, y, g => escalaReloj(cx, cy, r, ang, zonas, met, o, R0, radarHasta, g))) {
    escalaReloj(cx, cy, r, ang, zonas, met, o, R0, radarHasta);
  }
  // (la franja del radar ya no va por fuera: es el color de la escala, arriba)
  // LAS FRANJAS: un arco POR DENTRO de la escala, para zonas que no son peligro sino regimen (las
  // tres zonas de gasto del altimetro). Van adentro para no pisar las marcas de la escala, que en el
  // altimetro ya dicen agua y banda del x10.
  // ERAN 37 PUNTITOS DE UN PIXEL y no se leian (26/9, el autor: "no se si ya se marca, pero deberia
  // quedar claro"). Es una banda CONTINUA, y la zona en la que estas va prendida y las otras a media
  // luz (el 4to elemento, `on`: false la apaga; sin el, prendida): lo que el ojo tiene que encontrar
  // de reojo es DONDE ESTOY, no el mapa entero.
  // LO IMPRESO EN LA CARA va ANTES que la aguja, asi la aguja le pasa por encima: la unidad, el icono
  // del final de la escala, el del instrumento y el numero.
  // LA UNIDAD VA PEGADA AL NUMERO (18/11, el autor: "que sea parte del 25"): chica, en la misma linea de
  // base, a la derecha de los digitos — se dibuja junto con el numero, mas abajo. Antes iba suelta arriba,
  // impresa en la cara, y se leia como otra cosa.
  if (o.fin) icono(x + CUADRO - 8, y + 9, 6, o.fin, o.finCol || P.warn);   // su '+' es calado (data/iconos.js)
  if (typeof o.ico === 'function') o.ico(x, y, met);
  else if (o.ico && LUZ_PLANA[o.ico]) luzPlana(x + 2, y + CUADRO - 9, o.ico, o.icoCol || P.dim);
  else if (o.ico) icono(x + 2, y + CUADRO - 9, 7, o.ico, o.icoCol || P.dim);
  if (o.txt) {
    // EL NUMERO EN NUMEROS.fam (CC SuperHuman, autor 12/10; antes Kirana); monospace hasta que carga.
    // Kirana era ANCHA: "100%" a 7 px pisaba el icono; va a 5,5 y se achica hasta entrar a la derecha del icono
    // con un pixel de aire ("mas chicos los numeros, se pisan", 12/10).
    let fs = 5.5, uniW = 0;
    if (o.uni) { ctx.font = UNI_FONT; uniW = ctx.measureText(o.uni).width + 0.5; }
    ctx.font = uiFont(NUMEROS.fam, fs, '');
    const ancho = ctx.measureText(o.txt).width, LUGAR = CUADRO - (typeof o.ico === 'function' ? 16 : o.uni ? 13 : 14) - uniW;   // las balas son mas largas
    if (ancho > LUGAR) { fs = Math.max(3.5, fs * LUGAR / ancho); ctx.font = uiFont(NUMEROS.fam, fs, ''); }
    ctx.textAlign = 'right'; ctx.fillStyle = o.txtCol || P.dim;
    ctx.fillText(o.txt, x + CUADRO - 3 - uniW, y + CUADRO - 4);
    if (o.uni) {
      ctx.font = UNI_FONT; ctx.fillStyle = UNI_COL;
      ctx.fillText(o.uni, x + CUADRO - 3, y + CUADRO - 4);
    }
    ctx.textAlign = 'left';
  }
  // LA POSCOMBUSTION EN LA VELOCIDAD (30/11, el autor: "el turbo esta dentro del indicador del gas… conviene ponerlo en la
  // velocidad y marcar la aguja de velocidad con unos rayos azules"): su arco por dentro de la escala (`o.ab` = la carga)
  if (o.ab != null) abArco(cx, cy, r - 5.2, ang, Math.max(0, Math.min(1, o.ab)));
  if (o.aguja !== false) {
    const a = ang(o.val) + (o.tiembla || 0);
    if (met) aguja(cx, cy, a, 8.5, met, 1.15); else agujaSimple(cx, cy, a, 8, o.col);
    if (o.rayos) rayosAguja(cx, cy, a, 8.5);
  }
  if (o.roto) vidrioRoto(x, y);
  if (o.rayos) placaElectrica(x, y);
  if (o.borde) bordePlaca(x, y, CUADRO, CUADRO, o.borde);   // el fijo primero: el critico manda
  if (o.critico) bordeCritico(x, y, CUADRO, CUADRO);
}

const RAFAGA_COL = '#d6e6ef', RAFAGA_A = { BASE: 0.16, ACT: 0.6 }, RAFAGA_N = 22;
function rafagaArco(cx, cy, rr, ang, R) {
  const act = Math.max(0, Math.min(1, R.act || 0)), corre = act > 0.05 ? (run.t * (1 + 3 * act)) % 1 : 0;
  ctx.save(); ctx.strokeStyle = RAFAGA_COL; ctx.lineWidth = 0.8; ctx.lineCap = 'butt';
  for (let i = 0; i < RAFAGA_N; i++) {
    const f = R.desde + (1 - R.desde) * ((i + corre) / RAFAGA_N);
    if (f > 1) continue;
    // entra de a poco: de `desde` a `lleno` sube de nada a entera
    const k = Math.max(0, Math.min(1, (f - R.desde) / Math.max(0.001, R.lleno - R.desde)));
    ctx.globalAlpha = k * (RAFAGA_A.BASE + RAFAGA_A.ACT * act);
    // el rayado: cada rayita cruzada, de adentro hacia afuera y corrida hacia arriba de la escala
    const a0 = ang(f), a1 = a0 + 0.09;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a0) * (rr - 1), cy + Math.sin(a0) * (rr - 1));
    ctx.lineTo(cx + Math.cos(a1) * (rr + 1), cy + Math.sin(a1) * (rr + 1)); ctx.stroke();
  }
  ctx.restore();
}

// ---------- LA BRUJULA (las islas) ----------
// LA TEMPERATURA EXTERIOR (20/11, el autor: "otro indicador de temperatura exterior, perilla, grados centigrados, y
// un icono que indique frio, templado y calor… prevencion de engelamiento"). LAS ISLAS: arriba de la brujula; en la
// CABINA, en el relojito de arriba del panelito izquierdo (hornear_cabina.py `tablero_izq`, (-0,352; -0,262) r 0,030
// sobre el tablero), proyectado con la camara del juego como las anclas (F 135, HOR 96): su ancla es `temp`.
// La escala va de -20 a +30 °C; la franja celeste es la del HIELO (+1 para abajo: con humedad, se junta). El icono:
// un termometro azul con un copo (frio, hasta +2), verde (templado, hasta +15) o rojo con sol (calor). Con hielo
// juntandose el borde va celeste, y critico cuando ya hay mucho.
const T_MIN = -20, T_MAX = 30;
// LA ESCARCHA (21/11, el autor: "congelamos el indicador de hielo cuando las alas estan congeladas, y el borde de la
// vida tambien; y cuando se derriten se convierten en agua y se van"): cristales que crecen desde el borde de la caja
// hacia adentro a medida que se junta hielo (`nivel` 0..1, run.hielo), y un velo celeste encima. Cada cristal tiene su
// umbral: al bajar el hielo, el que se apaga suelta una GOTA que resbala por la caja y se va.
const ESC_N = 26, ESC_CRIS = [], escPrev = {}, escGotas = {};
{ let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < ESC_N; i++) {
    // un punto del perimetro (0..4 = arriba, derecha, abajo, izquierda), su umbral y su largo
    const lado = i % 4, u = 0.08 + rnd() * 0.84;
    ESC_CRIS.push({ lado, u, umbral: 0.12 + rnd() * 0.8, largo: 1 + Math.floor(rnd() * 3), rama: rnd() < 0.5 ? -1 : 1 });
  }
}
function escarcha(id, x, y, nivel) {
  const W0 = CUADRO, ahora = performance.now() / 1000;
  const prev = escPrev[id] ?? nivel; escPrev[id] = nivel;
  const gotas = escGotas[id] || (escGotas[id] = []);
  const pos = c => c.lado === 0 ? [x + 1 + c.u * (W0 - 3), y + 1, 0, 1] : c.lado === 1 ? [x + W0 - 2, y + 1 + c.u * (W0 - 3), -1, 0]
    : c.lado === 2 ? [x + 1 + c.u * (W0 - 3), y + W0 - 2, 0, -1] : [x + 1, y + 1 + c.u * (W0 - 3), 1, 0];
  // SE DERRITE: cada cristal que cruzo su umbral para abajo larga una gota
  if (nivel < prev) for (const c of ESC_CRIS) if (prev >= c.umbral && nivel < c.umbral) {
    const [cx, cy] = pos(c);
    gotas.push({ x: Math.round(cx), y: cy, t0: ahora, v: 6 + (c.u * 10) % 6 });
  }
  ctx.save();
  if (nivel > 0.02) {
    // el vidrio empañado de frio — (23/11, el autor: "los indicadores congelados hacerlos mucho mejor, no se entiende que
    // estan congelados"): mas blanco, escarcha que crece desde las esquinas, borde de hielo doble y el COPO
    // (…y "que me permita ver el valor": el velo apenas, y la escarcha solo en las esquinas — la aguja y el numero se leen)
    // (21/12, el autor: "mejora un poco mas el efecto hielo sobre el control"; despues: "estaba bien qe sea todo el borde", "en todos
    // los indicadores… si un efecto los afecta tiene qe afectar todo el borde con tornillos todo", "ademas es raro parecen hojas"):
    // la helada toma la CAJA ENTERA — chapa, tornillos y vidrio —: se empaña de afuera para adentro (el centro, la aguja y el
    // numero quedan limpios), le crecen AGUJAS de hielo rectas desde los bordes (cristales, no hojas) y el borde entero se escarcha
    const k = Math.min(1, nivel);
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, W0, W0, RADIO_MARCO); ctx.clip();
    const cxv = x + W0 / 2, cyv = y + W0 / 2, gv = ctx.createRadialGradient(cxv, cyv, 5 + 3 * (1 - k), cxv, cyv, 18);
    gv.addColorStop(0, 'rgba(210,240,255,0)'); gv.addColorStop(1, 'rgba(225,246,255,' + (0.3 + 0.45 * k).toFixed(3) + ')');
    ctx.fillStyle = gv; ctx.fillRect(x, y, W0, W0);
    let sem = 0; for (const ch of id) sem = (sem * 31 + ch.charCodeAt(0)) % 9973;
    const rnd = () => { sem = (sem * 9301 + 49297) % 233280; return sem / 233280; };
    ctx.strokeStyle = 'rgba(240,250,255,0.9)'; ctx.lineCap = 'round'; ctx.lineWidth = 0.35; ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      // de un borde (0 arriba, 1 der, 2 abajo, 3 izq) hacia adentro, torcida un poco; a veces se parte en dos, en angulo cerrado
      const lado = i % 4, u = 0.08 + rnd() * 0.84, umbral = rnd() * 0.55, largo0 = 2 + rnd() * 4.5, tuerce = (rnd() - 0.5) * 0.9, parte = rnd();
      if (k < umbral) continue;
      const largo = largo0 * Math.min(1, (k - umbral) / 0.35);
      const [ax, ay, ad] = lado === 0 ? [x + u * W0, y, Math.PI / 2] : lado === 1 ? [x + W0, y + u * W0, Math.PI] : lado === 2 ? [x + u * W0, y + W0, -Math.PI / 2] : [x, y + u * W0, 0];
      const d = ad + tuerce, ex = ax + Math.cos(d) * largo, ey = ay + Math.sin(d) * largo;
      ctx.moveTo(ax, ay); ctx.lineTo(ex, ey);
      if (parte > 0.45) { const mx = ax + (ex - ax) * 0.5, my = ay + (ey - ay) * 0.5, d2 = d + (parte > 0.72 ? 0.5 : -0.5); ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(d2) * largo * 0.45, my + Math.sin(d2) * largo * 0.45); }
    }
    ctx.stroke();
    ctx.restore();
    // el borde de la caja entera, escarchado y con brillo
    ctx.save(); ctx.globalAlpha = Math.min(1, 0.45 + k); ctx.shadowColor = '#bfe8ff'; ctx.shadowBlur = 3 * (ctx.getTransform().a || 1);
    ctx.strokeStyle = '#cdeeff'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.roundRect(x + 0.45, y + 0.45, W0 - 0.9, W0 - 0.9, RADIO_MARCO); ctx.stroke(); ctx.restore();
    // (el copo del medio se saco el mismo 23/11; va el ICONO, chico, arriba a la derecha)
    if (nivel > 0.15 && !suFila) iconoHielo(x + W0 - 1 - COPO_PLACA, y + 1);
  }
  // LAS GOTAS: resbalan para abajo, se estiran, y al llegar al borde de abajo se van
  for (let i = gotas.length - 1; i >= 0; i--) {
    const g = gotas[i], dt = ahora - g.t0, gy = g.y + g.v * dt + 9 * dt * dt;
    if (gy > y + W0 - 1 || dt > 2.5) { gotas.splice(i, 1); continue; }
    const a = Math.min(1, (y + W0 - 1 - gy) / 4);
    ctx.globalAlpha = 0.85 * a; ctx.fillStyle = '#7fc8ff';
    ctx.fillRect(g.x, Math.round(gy) - 1, 1, 2);                       // la gota
    ctx.globalAlpha = 0.35 * a; ctx.fillRect(g.x, Math.round(g.y), 1, Math.max(0, Math.round(gy - g.y) - 1));   // el rastro mojado
  }
  ctx.restore();
}
// (21/11, el autor: "los valores no hacen falta tal como los pusiste: una escala logica de hielo, con el 0 en el
// medio"): de -20 a +20, el 0 arriba de todo (marca larga y su numero, el unico), la franja del hielo en amarillo
const TA_MIN = -20, TA_MAX = 20;
// EL ARCO DE LOS RELOJES ANCHOS (temperatura y gas): el eje, alto, para que el numero caiga en la linea de los demas
const ARCO_CY = CUADRO - 8;
// EL GAS EN ARCO (23/11, el autor: "converti al gas en esto, similar al hielo… y en la barra de relleno de abajo, en vez de
// gris como el de temperatura, pone la barra ahi adentro"): el mismo arco ancho que la temperatura. La aguja es la palanca;
// en GAS MODO SUAVE la franja de adentro del arco es el SOSTEN —se llena con el gas a fondo y se vacia sola—, en el acento
// y titilando en rojo cuando queda poco. Sin SUAVE, la franja es solo el surco
const SOSTEN_COL = '#f2d04a';
/** SIN SOSTEN, BAJANDO (23/11, el autor: "si llega hasta el fin ahi empieza a bajar, se indica el indicador de altura"):
 *  una flechita amarilla que titila arriba a la derecha del altimetro, mientras el avion se asienta solo. */
function flechaBaja(x, y) {
  if (SU) { SU.baja = true; return; }
  if (Math.sin(run.t * 9) < -0.3) return;
  const cx = x + CUADRO - 6, cy = y + 6;
  ctx.fillStyle = SOSTEN_COL;
  ctx.fillRect(cx - 0.5, cy - 3, 1.5, 3.5);
  ctx.beginPath(); ctx.moveTo(cx - 2.5, cy); ctx.lineTo(cx + 3, cy); ctx.lineTo(cx + 0.25, cy + 3); ctx.closePath(); ctx.fill();
}
// el verde de la banda del radar en el altimetro, el mismo de la nafta (23/11: "algo asi")
const RADAR_NEON = '#7fa650', RADAR_NEON_CLARO = '#d3e0a4', RADAR_NEON_HALO = '#3c5a26';   // (19/12: pintura verde, no neon)
const NAFTA_COL = '#7fa650', NAFTA_ALFA = 0.8;
/** LA NAFTA EN ARCO (23/11): la franja de adentro es la nafta que queda (verde; con poca, roja titilando), la aguja la
 *  marca a la misma altura, la carga de la Chancha en el verde claro de la suelta y el BINGO como marca. */
/** Donde termina cada tanque sobre la escala (0..1 de la capacidad de ahora): el interno abajo, los externos arriba. */
function cortesTanques() {
  const t = run.tanque; if (!t || !t.tanques.length) return null;
  const cap = TANQUE_INTERNO_KM + t.tanques.length * TANQUE_EXTRA_KM, c = [];
  for (let i = 0; i < t.tanques.length; i++) c.push((TANQUE_INTERNO_KM + i * TANQUE_EXTRA_KM) / cap);
  return c;
}
// LAS UNIDADES, TODAS IGUALES (30/11, el autor: "ponela igual que km/h, clara, mas finita, y demas: todas las unidades
// iguales, lo mismo con el indicador de grados"): el numero en NUMEROS.fam y la unidad al lado, chica, finita y apagada
// —la letra del km/h de la velocidad—. La usan la nafta (L), el gas (%), la temperatura (°C); la velocidad (km/h), la
// altura (m) y el cañon (%) pasan por el `uni` del reloj comun, que dibuja lo mismo.
const UNI_FONT = '3px monospace', UNI_COL = '#6d8088';
function numUni(txt, uni, x, y, size, col) {
  ctx.font = UNI_FONT; const uw = ctx.measureText(uni).width + 0.5;
  ctx.textAlign = 'right'; ctx.font = uiFont(NUMEROS.fam, size, ''); ctx.fillStyle = col;
  ctx.fillText(txt, x - uw, y);
  ctx.font = UNI_FONT; ctx.fillStyle = UNI_COL; ctx.fillText(uni, x, y);
  ctx.textAlign = 'left';
}
function naftaArco(x, y, o) {
  if (SU) { SU.nafta = o; placaSu(x); return; }
  plate(x, y, CUADRO, CUADRO, 'arco');
  const cx = x + CUADRO / 2, cy = y + ARCO_CY, R = 10.8;
  const A0 = Math.PI * 1.13, A1 = Math.PI * 1.87;
  const ang = v => A0 + (A1 - A0) * Math.max(0, Math.min(1, v));
  const v = Math.max(0, Math.min(1, o.val));
  ctx.save();
  ctx.lineWidth = 1.8; ctx.lineCap = 'butt';
  ctx.strokeStyle = '#1e2a31'; ctx.beginPath(); ctx.arc(cx, cy, R - 1.7, A0, A1); ctx.stroke();
  if (v > 0) {
    // (23/11, el autor: "sacale opacidad a la gasolina"): el verde a media luz; el aviso de reserva, entero
    const avisa = o.bajo && !o.cargando;
    ctx.globalAlpha = avisa ? 1 : NAFTA_ALFA;
    // (5/12: EL EXOCET PILOTABLE — la nafta del misil va en rojo, entera)
    if (run.exoPil) ctx.globalAlpha = 1;
    ctx.strokeStyle = run.exoPil ? '#ff3a2a' : avisa ? (Math.sin(run.t * 10) > 0 ? P.warn : '#7d2f1e') : NAFTA_COL;
    ctx.beginPath(); ctx.arc(cx, cy, R - 1.7, A0, ang(v)); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // LOS TANQUES (29/11, el autor: "dibujar sobre la barra verde los sectores de los tanques adicionales y el resto el
  // interno"): un corte oscuro donde termina el interno y entre cada externo. Los externos se vacian primero (y a la par),
  // asi que la franja baja por sus sectores antes de entrar al del interno
  if (o.cortes) {
    ctx.strokeStyle = '#0d1418'; ctx.lineWidth = 0.7;
    for (const f of o.cortes) { const a = ang(f);
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (R - 2.9), cy + Math.sin(a) * (R - 2.9)); ctx.lineTo(cx + Math.cos(a) * (R - 0.5), cy + Math.sin(a) * (R - 0.5)); ctx.stroke(); }
  }
  // lo que entro de la Chancha, encima y mas claro
  if (o.carga && o.carga[1] > o.carga[0]) {
    ctx.globalAlpha = o.carga[2]; ctx.strokeStyle = SUELTA_COL;
    ctx.beginPath(); ctx.arc(cx, cy, R - 1.7, ang(o.carga[0]), ang(o.carga[1])); ctx.stroke(); ctx.globalAlpha = 1;
  }
  if (DAL.on) dientes(ctx, cx, cy, R, ang, 0, Math.min(1, o.bingo ?? 0.25));
  // las marcas cada cuarto (el cuarto de abajo en rojo: la reserva), y el BINGO con ruta
  for (let k = 0; k <= 4; k++) {
    const a = ang(k / 4), r0 = k === 4 ? R - 3.2 : R - 1.2;
    ctx.strokeStyle = k === 1 ? P.warn : k === 4 ? '#e8eef0' : '#6d7d85'; ctx.lineWidth = k === 4 ? 0.8 : 0.5;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.stroke();
  }
  if (o.bingo != null) {
    const a = ang(o.bingo); ctx.strokeStyle = P.warn; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (R - 3.6), cy + Math.sin(a) * (R - 3.6)); ctx.lineTo(cx + Math.cos(a) * (R + 0.5), cy + Math.sin(a) * (R + 0.5)); ctx.stroke();
  }
  ctx.restore();
  luzPlana(x + 2, y + CUADRO - 9, 'nafta', P.dim);
  // LOS TANQUES QUE CUELGAN (4/12, el autor: "en el indicador de nafta debe haber la cantidad de tanques que tenga dibujados
  // en blanco arriba a la derecha, uno al lado del otro. Si los largue o no los tengo, desaparecen"): uno por externo
  // (run.tanque.tanques: soltarlos los saca), arriba a la derecha (la Chancha se mudo a la izquierda)
  // (21/12, el autor via DEMO: "cambiar estos dos tanques por dos luces verdes en el centro"): una LUZ por tanque de afuera, las del
  // estante (lampara), centradas arriba; el que se solto o se vacio queda con la luz APAGADA —no desaparece: se sigue contando—
  const nT = Math.max(tanquesCarga(), o.tanquesN || 0);
  if (nT > 0) {
    const PASO = nT > 2 ? 3.4 : 4.4, lx0 = x + CUADRO / 2 - (nT - 1) * PASO / 2;
    for (let i = 0; i < nT; i++) lampara(lx0 + i * PASO, y + 3.6, LUZ.verde, i < (o.tanquesN || 0));
  }
  // el numero, CHICO (23/11: "el 100 % mas chico para quitarle tanto ruido")
  // (30/11, el autor: "la L de litros no es tan clara"): la L como el km/h (numUni)
  numUni(o.txt, o.uni || '', x + CUADRO - 3, y + CUADRO - 4, 3.8, o.bajo ? P.warn : P.dim);
  // la aguja: LA NAFTA, a la altura de la franja
  ctx.save();
  const a = ang(v);
  // (21/12, el autor: "La de nafta me parece qe esta bien igual, hagamosla distinta" / "Similar pero mas larga y fina"): la unica
  // que no es la de la velocidad — un trazo con el eje gris, ahora hasta las marcas y mas fino
  // (21/12, despues: "la aguja de nafta usar el mismo estilo de las demas agujas pero mas punteaguda y larga como la de gas"):
  // la de la velocidad, con borde y eje, pero mas angosta (0,62) y hasta las marcas
  aguja(cx, cy, a, R + 0.4, { o: AGUJA_BORDE, h: o.colAguja, g: o.colAguja, x: P.ink }, 0.62);
  ctx.restore();
  if (o.cargando) bordePlaca(x, y, CUADRO, CUADRO, SUELTA_COL);
  else if (o.bajo) bordeCritico(x, y, CUADRO, CUADRO);
}
// LA POSCOMBUSTION EN EL RELOJ DEL GAS (28/11, el autor: "una aguja de POST COMBUSTION mas chica… color azul, similar al
// radioactivo pero azul, barra mas chica y por debajo de la de gas"): un arco por dentro del del gas, neon azul que respira,
// y su aguja corta. Carga sin turbo, se gasta con el (flight.js, AB_CARGA)
// (19/12 habia pasado al azul de la pintura, '#6f9fc0' / '#2b4a63' / '#d5e2e8'; 21/12, el autor: "SIENTO QE EL azul del indicador de
// velocidad con turbo poscombustion perdio el color azul electrico, volve a ponerlo"): el azul ELECTRICO otra vez
const AB_NEON = '#3fa9ff', AB_HALO = '#1f6dff', AB_CLARO = '#cdeeff';
function abArco(cx, cy, r, ang, carga) {
  const t = run.t, usa = !!run.boost, vacio = !!run.abVacio;
  ctx.save(); ctx.lineCap = 'butt';
  // (12/12) por debajo de la zona GAS_ZONAS.TURBO_ZONA en el REGULADOR no hay turbo: el arco queda, apagado
  const kA = cfg.vert === 'reg' && !usa && !turboEn(run.throttle) ? 0.3 : 1;
  ctx.globalAlpha = kA;
  ctx.strokeStyle = '#1a2630'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r, ang(0), ang(1)); ctx.stroke();
  if (carga > 0.005) {
    const a0 = ang(0), a1 = ang(carga), resp = 0.5 + 0.5 * Math.sin(t * (usa ? 10 : 3.2));
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = AB_HALO; ctx.globalAlpha = ((usa ? 0.35 : 0.2) + resp * (usa ? 0.3 : 0.15)) * kA;
    ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = (1) * kA;
    ctx.strokeStyle = usa && Math.sin(t * 14) > 0 ? AB_CLARO : AB_NEON;
    ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
  }
  // la aguja corta: azul; vacia (esperando para volver a prender), titila apagada
  const a = ang(carga);
  ctx.globalAlpha = (1) * kA; ctx.lineCap = 'round'; ctx.lineWidth = 0.7;
  ctx.strokeStyle = vacio ? (Math.sin(t * 10) > 0 ? AB_NEON : '#2a4a66') : AB_CLARO;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (r + 0.6), cy + Math.sin(a) * (r + 0.6)); ctx.stroke();
  ctx.restore();
}
// LOS RAYOS DE LA POSCOMBUSTION sobre la aguja de la velocidad (30/11): chispas azules en zigzag que salen de la aguja,
// distintas cada pocos cuadros, como electricidad
function rayosAguja(cx, cy, a, L) {
  const t = run.t, q = Math.floor(t * 18), rnd = k => { const v = Math.sin(q * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = AB_HALO; ctx.globalAlpha = 0.45 + 0.25 * Math.sin(t * 30); ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + ux * L, cy + uy * L); ctx.stroke();
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.lineWidth = 0.45;
  for (let i = 0; i < 3; i++) {
    const d0 = L * (0.35 + 0.6 * rnd(i)), lado = rnd(i + 7) > 0.5 ? 1 : -1, largo = 1.6 + 1.6 * rnd(i + 3);
    let x = cx + ux * d0, y = cy + uy * d0;
    ctx.strokeStyle = rnd(i + 11) > 0.4 ? AB_NEON : AB_CLARO;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let j = 1; j <= 3; j++) {
      const f = largo * j / 3, z = (rnd(i * 5 + j) - 0.5) * 1.2;
      ctx.lineTo(x + nx * lado * f + ux * z, y + ny * lado * f + uy * z);
    }
    ctx.stroke();
  }
  ctx.restore();
}
/** LA PLACA ENTERA ELECTRIZADA (21/12, el autor: "llena todo el indicador con los bordes tambien de efecto electricidad azul"):
 *  con turbo, todo el reloj de la velocidad se llena del azul electrico que respira, el labio de la boca prendido, y por el
 *  borde corren arcos quebrados azules y blancos (los de rayosAguja), distintos cada pocos cuadros. En la cabina, el aro. */
function placaElectrica(x, y) {
  const t = run.t, q = Math.floor(t * 18), rnd = k => { const v = Math.sin(q * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const L = CUADRO, resp = 0.5 + 0.5 * Math.sin(t * 10), cx = x + L / 2, cy = enTablero ? y + tableroCy : y + L / 2, R = 12.5;
  // el borde como recorrido: punto y normal hacia afuera a la distancia u (el cuadro de la placa, o el aro en la cabina)
  const per = enTablero ? 2 * Math.PI * R : 4 * L;
  const borde = u => {
    u = ((u % per) + per) % per;
    if (enTablero) { const a = u / R; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R, Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a)]; }
    const lado = Math.floor(u / L), d = u - lado * L;
    return [[x + d, y, 0, -1, 1, 0], [x + L, y + d, 1, 0, 0, 1], [x + L - d, y + L, 0, 1, -1, 0], [x, y + L - d, -1, 0, 0, -1]][lado];
  };
  const forma = () => { ctx.beginPath(); if (enTablero) ctx.arc(cx, cy, R, 0, Math.PI * 2); else ctx.rect(x + 0.5, y + 0.5, L - 1, L - 1); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // todo el reloj, lleno de azul que respira (sumado: la aguja y los numeros se siguen leyendo, encendidos)
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, L * 0.75);
  g.addColorStop(0, 'rgba(63, 169, 255, 0.12)'); g.addColorStop(1, 'rgba(31, 109, 255, 0.5)');
  ctx.globalAlpha = 0.55 + 0.35 * resp; ctx.fillStyle = g; forma(); ctx.fill();
  ctx.strokeStyle = AB_HALO; ctx.globalAlpha = 0.5 + 0.3 * resp; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 23); ctx.strokeStyle = Math.sin(t * 14) > 0 ? AB_CLARO : AB_NEON; ctx.lineWidth = 0.6; forma(); ctx.stroke();
  // el labio de la boca, prendido
  const f = !enTablero && formaDe.get(x + ',' + y);
  if (f) { boca(x, y, f); ctx.strokeStyle = AB_NEON; ctx.globalAlpha = 0.6 + 0.3 * resp; ctx.lineWidth = 0.8; ctx.stroke(); }
  // los arcos que corren por el borde y saltan para afuera y para adentro
  ctx.globalAlpha = 1; ctx.lineWidth = 0.5;
  for (let i = 0; i < 7; i++) {
    const u0 = per * rnd(i), largo = 4 + 7 * rnd(i + 3);
    ctx.strokeStyle = rnd(i + 11) > 0.45 ? AB_NEON : '#ffffff';
    ctx.beginPath();
    for (let j = 0; j <= 5; j++) {
      const [bx, by, nx, ny] = borde(u0 + largo * j / 5), z = j && j < 5 ? (rnd(i * 7 + j) - 0.5) * 3.2 : 0;
      j ? ctx.lineTo(bx + nx * z, by + ny * z) : ctx.moveTo(bx, by);
    }
    ctx.stroke();
  }
  ctx.restore();
}
/** RAYOS AZULES Y BLANCOS sobre una zona (x, y, w, h): el halo de la poscombustion y arcos quebrados que saltan, distintos
 *  cada pocos cuadros (los de rayosAguja). `hasta` = el ancho que todavia esta vivo (la barra que se vacia). */
function rayosZona(x, y, w, h, hasta = w) {
  const t = run.t, q = Math.floor(t * 18), rnd = k => { const v = Math.sin(q * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const vivo = Math.max(2, Math.min(w, hasta));
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.18 + 0.12 * Math.sin(t * 30); ctx.fillStyle = AB_HALO; ctx.fillRect(x - 1, y - 1, vivo + 2, h + 2);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.lineWidth = 0.45;
  for (let i = 0; i < 4; i++) {
    const x0 = x + vivo * rnd(i), y0 = y + h * rnd(i + 5), largo = 3 + 5 * rnd(i + 9), dir = rnd(i + 13) > 0.5 ? 1 : -1;
    ctx.strokeStyle = rnd(i + 17) > 0.45 ? AB_NEON : '#ffffff';
    ctx.beginPath(); ctx.moveTo(x0, y0);
    for (let j = 1; j <= 4; j++) ctx.lineTo(x0 + dir * largo * j / 4, y0 + (rnd(i * 7 + j) - 0.5) * 3);
    ctx.stroke();
  }
  // la punta que se quema, en blanco azulado
  ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.6 + 0.4 * rnd(31); ctx.fillRect(x + vivo - 1, y + h - 2, 1, 2);
  ctx.restore();
}
// LA SOBRECARGA DEL GAS (3/12, el autor: "cuando el avion empiece a subir en el gas, hay que marcar el indicador con
// sobrecarga… la barra y el indicador entero temblar, una parte de la barra mas roja como si estuviese calentando, que
// salga humo del indicador y el 100% tambien rojo, y que tiemble"). `run.gasSube` lo pone flight.js (GAS_TOPE); aca se
// sigue con su propio reloj para entrar con la rampa del trepe y apagarse de a poco al soltar.
let sobreV = 0, sobreT = null;
function sobrecargaGas() {
  const dt = sobreT == null ? 0 : Math.max(0, Math.min(0.1, run.t - sobreT)); sobreT = run.t;
  // (REGULADOR, 7/12): la del recalentamiento — desde AVISO, creciendo hasta el corte (run.regCalor, systems/flight.js)
  const cal = cfg.vert === 'reg' && !run.regCorte ? ((run.regCalor || 0) - REGULADOR.AVISO) / (1 - REGULADOR.AVISO) : 0;
  const meta = run.gasSube ? Math.min(1, Math.max(0.35, ((run.gasTopeT || 0) - GAS_TOPE.S) / GAS_TOPE.RAMPA))
    : cal > 0 ? Math.min(1, Math.max(0.35, cal)) : 0;
  sobreV += (meta - sobreV) * Math.min(1, dt * (meta > sobreV ? 8 : 2.5));
  if (sobreV < 0.01) sobreV = 0;
  return sobreV;
}
/** LA BOMBA ATASCADA EN EL ESTANTE (3/12): humo que sube de la bomba —siempre un hilo, una bocanada en cada intento— y,
 *  en el intento, el METAL ROTO: esquirlas de chapa que saltan y caen, con un par de chispas. `golpe` 1..0 desde el intento. */
function atascoEstante(cx, yc, golpe) {
  const t = run.t;
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const p = ((t * (0.55 + 0.5 * golpe) + i / 9) % 1 + 1) % 1;
    const r = (1.2 + p * 3.6) * (1 + 0.6 * golpe);
    ctx.globalAlpha = (0.28 + 0.45 * golpe) * (1 - p) * (p < 0.08 ? p / 0.08 : 1);
    ctx.fillStyle = p < 0.35 ? '#2a2623' : p < 0.7 ? '#4d4945' : '#77736e';
    ctx.beginPath(); ctx.arc(cx + Math.sin(i * 2.3 + t * 1.7) * 1.4 + p * 5, yc - 2 - p * 15, r, 0, 6.2832); ctx.fill();
  }
  if (golpe > 0) {
    const u = 1 - golpe;
    for (let i = 0; i < 7; i++) {
      const a = -2.6 + i * 0.85, v = 7 + (i % 3) * 3;
      const x = cx + Math.cos(a) * v * u * 1.4, y = yc + Math.sin(a) * v * u + 22 * u * u;
      ctx.globalAlpha = Math.min(1, golpe * 1.6);
      ctx.fillStyle = i % 2 ? '#b9c1c5' : '#7d8790';
      ctx.fillRect(Math.round(x), Math.round(y), i % 3 ? 1 : 2, 1);
    }
    if (golpe > 0.6) {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (golpe - 0.6) * 2.5;
      for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.5; ctx.fillStyle = i % 2 ? '#ffb347' : '#fff0c0'; ctx.fillRect(Math.round(cx + Math.cos(a) * 5 * u * 2), Math.round(yc + Math.sin(a) * 4 * u * 2), 1, 1); }
    }
  }
  ctx.restore();
}
/** El HUMO que sale del reloj recalentado (3/12, el autor: "tiene que ser MAS REAL y mas exagerado el recalentamiento"):
 *  BOCANADAS de degrade —densas al medio, nada en el borde, sin circulos— que nacen chicas y oscuras en el borde de arriba,
 *  suben, se abren, se aclaran y se las lleva el viento; abajo, el resplandor del calor que late. `k` 0..1 la sobrecarga. */
function humoReloj(x, y, k) {
  const t = run.t, cx = x + CUADRO / 2;
  ctx.save();
  // el CALOR: un resplandor naranja-rojo que se suma a la luz alrededor del reloj, latiendo
  const lat = 0.7 + 0.3 * Math.sin(t * 9) + 0.15 * Math.sin(t * 23);
  ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(cx, y + CUADRO * 0.55, 2, cx, y + CUADRO * 0.55, CUADRO * 0.95);
  gl.addColorStop(0, `rgba(255,90,30,${0.32 * k * lat})`); gl.addColorStop(0.6, `rgba(220,40,10,${0.14 * k * lat})`); gl.addColorStop(1, 'rgba(200,30,0,0)');
  ctx.fillStyle = gl; ctx.fillRect(x - CUADRO * 0.5, y - CUADRO * 0.45, CUADRO * 2, CUADRO * 2);
  // chispas que saltan del borde de arriba
  for (let i = 0; i < 6; i++) {
    const p = ((t * 1.8 + i / 6 + i * 0.37) % 1 + 1) % 1, sem = Math.floor(t * 1.8 + i / 6 + i * 0.37) * 13 + i;
    const r1 = Math.sin(sem * 12.9898) * 43758.5453, rx = r1 - Math.floor(r1);
    ctx.globalAlpha = k * (1 - p) * 0.9; ctx.fillStyle = p < 0.35 ? '#ffe6a0' : '#ff7a2a';
    ctx.fillRect(x + CUADRO * (0.2 + 0.6 * rx) + (rx - 0.5) * 8 * p, y + 3 - p * 9 - p * p * -4, 1, 1);
  }
  ctx.globalCompositeOperation = 'source-over';
  // el HUMO
  const N = 14, vida = 1.6, viento = Math.sin(t * 0.7) * 2 + 3;
  for (let i = 0; i < N; i++) {
    const fase = t + i * vida / N, f = (fase % vida) / vida;              // 0 nace … 1 se disuelve
    const sem = Math.floor(fase / vida) * 7 + i, r1 = Math.sin(sem * 12.9898) * 43758.5453, rx = r1 - Math.floor(r1);
    const r2v = Math.sin(sem * 78.233) * 43758.5453, ry = r2v - Math.floor(r2v);
    const px0 = x + CUADRO * (0.15 + 0.7 * rx) + viento * f * f * 3 + Math.sin(t * 2.3 + i) * 1.2 * f;
    const py0 = y + 3 - f * (16 + 8 * ry);
    const r = (1.6 + f * 7.5) * (0.8 + 0.4 * ry) * (0.6 + 0.4 * k);
    const a = k * 0.7 * Math.pow(1 - f, 1.3) * Math.min(1, f * 7);
    // oscuro recien salido (aceite quemado), gris claro al abrirse
    const c = f < 0.3 ? '38,34,32' : f < 0.6 ? '78,76,74' : '128,128,126';
    const g = ctx.createRadialGradient(px0, py0, 0, px0, py0, r);
    g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.5, `rgba(${c},${a * 0.5})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.fillRect(px0 - r, py0 - r, r * 2, r * 2);
  }
  ctx.restore();
}
// LA AGUJA DEL GAS CON INERCIA (7/12, el autor: "el movimiento de la aguja debe ser mas real como en un juego de aviones…
// demasiado rapida la reaccion"): un resorte amortiguado, no la palanca cruda — arranca lenta, llega y se pasa apenas
const AGUJA_GAS = { K: 26, AMORT: 8.5 };   // (rigidez 1/s², amortiguacion 1/s: ~0,5 s en llegar, un sobrepaso chiquito)
const agujaGas = { v: null, vel: 0, t: 0 };
function agujaGasPaso(gas) {
  const dt = Math.max(0, Math.min(0.05, run.t - agujaGas.t)); agujaGas.t = run.t;
  if (agujaGas.v == null || dt === 0 && run.t < 0.05) { agujaGas.v = gas; agujaGas.vel = 0; return gas; }
  agujaGas.vel += ((gas - agujaGas.v) * AGUJA_GAS.K - agujaGas.vel * AGUJA_GAS.AMORT) * dt;
  agujaGas.v += agujaGas.vel * dt;
  return agujaGas.v;
}
// LB APRETADO = EL GAS EN MANO (7/12, el autor: "una luz a la izquierda que se prende en amarillo… la aguja tambien en amarillo
// brillante, y el borde de todo el indicador brilla parpadea lentamente, numeros e icono"; al soltar vuelve a como esta)
const GAS_LB = { COL: '#ffe23a', APAGA: '#8a7a1e', HZ: 0.9 };
function gasArco(x, y, gas, sosten, suave, sinNafta, ab = null) {
  const g0 = gas; gas = agujaGasPaso(gas);
  if (sosten === g0) sosten = gas;   // (REGULADOR: la franja es la palanca, llena hasta la aguja)
  const sobre = sobrecargaGas();
  if (SU) { SU.gas = { gas, sosten, suave, sinNafta, sobre }; placaSu(x); return; }
  if (sobre > 0) {
    // el reloj entero tiembla (cada pocos cuadros un salto nuevo, no un zumbido parejo)
    const q = Math.floor(run.t * 30), j = n => { const v = Math.sin(q * 12.9898 + n * 78.233) * 43758.5453; return (v - Math.floor(v)) - 0.5; };
    const fz = 2.4 * sobre * fuerzaUI();
    ctx.save(); ctx.translate(puntoUI(j(1) * fz), puntoUI(j(2) * fz));
    gasArcoBase(x, y, gas, sosten, suave, sinNafta, ab, sobre, j);
    ctx.restore();
    humoReloj(x, y, sobre);
    return;
  }
  gasArcoBase(x, y, gas, sosten, suave, sinNafta, ab, 0, null);
  if (cfg.vert === 'reg' && run.regCorte) motorCortado(x, y);
}
/** EL MOTOR RECALENTADO (9/12, el autor: "debe estar en rojo titilando con humo saliendo y debe haber un claro cooldown que
 *  indique cuanto tiempo le falta para enfriar"): la placa titila en rojo, sale humo, y adentro la cuenta en segundos con
 *  una barra que se vacia hasta que rearma (REGULADOR.REARMA; con la palanca en 0 enfria a 1/ENFRIA_S por segundo) */
function motorCortado(x, y) {
  const R = REGULADOR, falta = Math.max(0, ((run.regCalor || 0) - R.REARMA) * R.ENFRIA_S), fr = Math.min(1, falta / ((1 - R.REARMA) * R.ENFRIA_S));
  const on = Math.floor(run.t * 4) % 2 === 0;
  ctx.save();
  ctx.globalAlpha = on ? 0.55 : 0.3; px(x + 1, y + 1, CUADRO - 2, CUADRO - 2, '#8a1508');
  ctx.globalAlpha = 1; if (on) bordePlaca(x, y, CUADRO, CUADRO, '#ff2a1a');
  ctx.restore();
  humoReloj(x, y, 1);
  // EL HUMO SALE DE LA CARA DEL RELOJ: el de humoReloj sube por encima de la placa, donde lo tapa el cartel del aviso
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const f = ((run.t * 0.8 + i / 9) % 1), sem = Math.sin((Math.floor(run.t * 0.8 + i / 9) * 9 + i) * 12.9898) * 43758.5453, rx = sem - Math.floor(sem);
    const sx = x + CUADRO * (0.3 + 0.4 * rx) + Math.sin(run.t * 2 + i) * 2 * f, sy = y + CUADRO * 0.62 - f * CUADRO * 0.75;
    const r = 2 + f * 6, a = 0.75 * Math.pow(1 - f, 1.2) * Math.min(1, f * 6), c = f < 0.35 ? '70,64,60' : '170,168,165';
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
    g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
  }
  ctx.restore();
  // la cuenta: los segundos que faltan, grandes, y la barra que se vacia
  numUni(String(Math.ceil(falta)), 's', x + CUADRO / 2 + 4, y + CUADRO / 2 + 2, 7, '#ffffff');
  px(x + 3, y + CUADRO - 4, CUADRO - 6, 1.5, '#3a0c06');
  px(x + 3, y + CUADRO - 4, Math.max(1, Math.round((CUADRO - 6) * fr)), 1.5, on ? '#ff3b2a' : '#ffb02a');
}
function gasArcoBase(x, y, gas, sosten, suave, sinNafta, ab, sobre, j) {
  plate(x, y, CUADRO, CUADRO, 'arco');
  const cx = x + CUADRO / 2, cy = y + ARCO_CY - 1.5, R = 10.8;   // (21/12: "levantalos un poco… mas aire" — 1,5 mas arriba que la nafta)
  const A0 = Math.PI * 1.13, A1 = Math.PI * 1.87;
  const ang = v => A0 + (A1 - A0) * Math.max(0, Math.min(1, v));
  ctx.save();
  // la franja: el surco, y encima lo que queda de sostén
  ctx.lineWidth = 1.8; ctx.lineCap = 'butt';
  ctx.strokeStyle = '#1e2a31'; ctx.beginPath(); ctx.arc(cx, cy, R - 1.7, A0, A1); ctx.stroke();
  // LAS SECCIONES DE LA POTENCIA (9/12, el autor: "marquemos la potencia con 3 marcas… para saber en que seccion tiene que
  // estar la aguja para que mi avion levante vuelo, que seria el gas normal, y quiza conviene cambiar el color de la barra"):
  // en el REGULADOR, tres tramos — ROJO hasta la perdida (no sostiene), AMARILLO hasta la del despegue, VERDE de ahi al 100
  // (levanta y vuela normal) —, el surco tenue de cada color y la barra llena del color del tramo donde esta la aguja
  // LAS 4 ZONAS (12/12, pedido del autor via DEMO: el reloj mostraba 3 tramos y el gas tiene 4): desde las MUESCAS (core/muescas.js, GAS_ZONAS)
  // los tramos son las cuatro zonas reales de la palanca — 1 AZUL (lenta, recarga el turbo), 2 VERDE, 3 AMARILLO (la que ya
  // levanta: DESPEGUE.GAS_MIN_REG cae adentro) y 4 ROJO (casi el maximo, el turbo, recalienta) —, cortadas en 25/50/75
  const NZ = GAS_ZONAS.MUESCAS, ZONA_COL = ['#6f9fc0', '#7fa650', '#d4ad33', '#c8452f'];
  const secc = cfg.vert === 'reg' ? Array.from({ length: NZ - 1 }, (_, k) => (k + 1) / NZ) : null;
  const colSecc = v => ZONA_COL[Math.max(0, Math.min(NZ - 1, Math.ceil(v * NZ - 1e-6) - 1))];
  if (secc) {
    ctx.globalAlpha = 0.32;
    for (let k = 0; k < NZ; k++) { ctx.strokeStyle = ZONA_COL[k]; ctx.beginPath(); ctx.arc(cx, cy, R - 1.7, ang(k / NZ), ang((k + 1) / NZ)); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  if (secc && sosten > 0) {
    ctx.strokeStyle = colSecc(sosten); ctx.beginPath(); ctx.arc(cx, cy, R - 1.7, A0, ang(sosten)); ctx.stroke();
  } else if (suave && sosten > 0) {
    const poco = sosten < 0.25;
    // (23/11: en AMARILLO mientras se descarga; lo ultimo titila en rojo)
    ctx.strokeStyle = poco ? (Math.sin(run.t * 14) > 0 ? P.warn : '#7d2f1e') : SOSTEN_COL;
    ctx.beginPath(); ctx.arc(cx, cy, R - 1.7, A0, ang(sosten)); ctx.stroke();
  }
  // LA SOBRECARGA: el ultimo tramo de la franja se pone al rojo, del naranja al rojo vivo, latiendo
  if (sobre > 0) {
    const lat = 0.75 + 0.25 * Math.sin(run.t * 22);
    ctx.globalAlpha = sobre * lat;
    ctx.strokeStyle = '#ffb02a'; ctx.beginPath(); ctx.arc(cx, cy, R - 1.7, ang(0.4), ang(0.6)); ctx.stroke();
    ctx.strokeStyle = '#ff6a1a'; ctx.beginPath(); ctx.arc(cx, cy, R - 1.7, ang(0.6), ang(0.78)); ctx.stroke();
    ctx.strokeStyle = '#ff2a1a'; ctx.beginPath(); ctx.arc(cx, cy, R - 1.7, ang(0.78), A1); ctx.stroke();
    // el ultimo tramo al rojo BLANCO, y un halo grueso que late
    ctx.strokeStyle = '#fff0c8'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(cx, cy, R - 1.7, ang(0.9), A1); ctx.stroke();
    ctx.strokeStyle = '#ff2a1a'; ctx.globalAlpha = sobre * lat * 0.45; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.arc(cx, cy, R - 1.7, ang(0.7), A1); ctx.stroke();
    ctx.globalAlpha = 1; ctx.lineWidth = 1.8;
  }
  // las marcas cada cuarto; el 100 largo (en el REGULADOR, las de las zonas —25, 50, 75— y el 100, largas y blancas)
  const marcas = secc ? [...secc, 1] : [0, 0.25, 0.5, 0.75, 1];
  for (const v of marcas) {
    const largo = secc || v === 1, a = ang(v), r0 = largo ? R - 3.2 : R - 1.2;
    ctx.strokeStyle = largo ? '#e8eef0' : '#6d7d85'; ctx.lineWidth = largo ? 0.8 : 0.5;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.stroke();
  }
  ctx.restore();
  if (ab != null) abArco(cx, cy, R - 4.6, ang, Math.max(0, Math.min(1, ab)));   // (28/11; desde el 30/11 va en la VELOCIDAD)
  // el icono abajo a la izquierda y el porcentaje en la linea de los demas
  const lb = !!inp.auxGas;
  luzPlana(x + 2, y + CUADRO - 9, 'gas', P.dim);
  // LA LUZ DEL R3 (21/12, el autor: "tiene qe estar apagada y cuando se enciende es cuando aprete R3", "debe ser parte del indicador y
  // del tablero esa luz, como estan en las armas secundarias pero un poco mas grande"): la lampara del selector, adentro de la cara negra arriba al medio (21/12: "centrada y arriba qe tiene mas espacio"),
  // izquierda, en el REGULADOR (el unico modo donde el R3 hace algo); antes titilaban el icono, el numero y el borde
  if (cfg.vert === 'reg') { ctx.save(); boca(x, y, 'arco'); ctx.clip(); ctx.translate(x + CUADRO / 2, y + 3.4); ctx.scale(1.3, 1.3); lampara(0, 0, GAS_LB.COL, lb); ctx.restore(); }
  // (en sobrecarga el numero va en ROJO y tiembla aparte, mas que el reloj)
  const nx = sobre > 0 ? puntoUI(j(3) * 1.6 * sobre * fuerzaUI()) : 0, ny = sobre > 0 ? puntoUI(j(4) * 1.6 * sobre * fuerzaUI()) : 0;
  numUni(String(Math.round(Math.max(0, Math.min(1, gas)) * 100)), '%', x + CUADRO - 3 + nx, y + CUADRO - 4 + ny, 5.5, sinNafta ? P.warn : sobre > 0.2 ? '#ff3b2a' : P.dim);
  // la aguja: la palanca, blanca; a fondo, en el acento; sin nafta titila
  // (3/12, el autor: "usa la misma tecnica que tiene la metralleta con los bordes y demas"): en SOBRECARGA, como el cañon
  // recalentado — la aguja titila en rojo y el borde de la placa titila (bordeCritico)
  if (sobre > 0.2) bordeCritico(x, y, CUADRO, CUADRO);

  ctx.save();
  const a = ang(gas);
  // (21/12, el autor: "las agujas no son consistentes, copiemos la de velocidad en todos lados"): la aguja de los relojes redondos
  agujaSimple(cx, cy, a, R - 0.8, sinNafta ? (Math.sin(run.t * 10) > 0 ? P.warn : P.dim) : sobre > 0.2 ? (Math.sin(run.t * 12) > 0 ? P.warn : '#7d2f1e') : lb ? GAS_LB.COL : gas >= 0.95 ? P.accent : '#e8eef0');
  ctx.restore();
}
function termoArco(x, y, t, f0, col) {
  const f = c => (c - TA_MIN) / (TA_MAX - TA_MIN);
  plate(x, y, CUADRO, CUADRO, 'arco');
  // (23/11, el autor: "dale altura, que el renglon de abajo quede a la misma linea que el resto de los indicadores"):
  // el eje sube (ARCO_CY) y el numero va en la base de los demas relojes (y + CUADRO - 4)
  const cx = x + CUADRO / 2, cy = y + ARCO_CY, R = 10.8;
  const A0 = Math.PI * 1.13, A1 = Math.PI * 1.87;                  // de abajo-izquierda a abajo-derecha, por arriba
  const ang = v => A0 + (A1 - A0) * Math.max(0, Math.min(1, v));
  ctx.save();
  // la franja amarilla del HIELO: de -12 a +2 °C (pegada al 0, del lado frio)
  ctx.strokeStyle = '#e8c23d'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(cx, cy, R - 1.6, ang(f(-12)), ang(f(2))); ctx.stroke();
  // las marcas cada 5 °C; el 0 largo y con su numero; frio en celeste, calor en naranja
  for (let c = TA_MIN; c <= TA_MAX; c += 5) {
    const a = ang(f(c)), cero = c === 0, r0 = cero ? R - 3.2 : c % 10 === 0 ? R - 2 : R - 1.2;
    ctx.strokeStyle = cero ? '#e8eef0' : c < 0 ? '#7fc8ff' : '#ff9a6a'; ctx.lineWidth = cero ? 0.8 : 0.5;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.stroke();
  }
  ctx.font = '3px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#e8eef0';
  ctx.fillText('0', cx, cy - R - 1.2);
  // el valor en su color abajo a la derecha, con el °C al lado como el km/h (30/11: antes el °C iba suelto a la izquierda)
  numUni(String(Math.round(t.c)), '°C', x + CUADRO - 3, y + CUADRO - 4, 5.5, col);
  // la aguja: blanca, desde el eje de abajo; en la franja del hielo, celeste
  const a = ang(f(t.c)), hielo = t.c <= 2;
  agujaSimple(cx, cy, a, R - 0.8, hielo ? '#9fdcff' : '#e8eef0');   // (21/12: la de la velocidad, como todas)
  ctx.restore();
  // el borde celeste con hielo juntandose, critico cuando ya hay mucho (como antes)
  if (t.hielo > 0.25) bordePlaca(x, y, CUADRO, CUADRO, '#9fdcff');
  if (t.hielo > 0.6) bordeCritico(x, y, CUADRO, CUADRO);
}
function drawTemperatura(x, y, t) {
  const f = c => (c - T_MIN) / (T_MAX - T_MIN), estado = t.c <= 2 ? 'frio' : t.c <= 15 ? 'templado' : 'calor';
  const col = { frio: '#7fc8ff', templado: '#9fd27a', calor: '#ff7a4a' }[estado];
  const ico = (ix, iy) => {
    const bx = ix + 4, by = iy + CUADRO - 9;
    // el termometro: el tubo y la bola, con el mercurio del color del estado
    px(bx, by, 2, 6, '#2b3a42'); px(bx - 1, by + 5, 4, 3, '#2b3a42');
    px(bx + 0.5, by + 2.5 - (estado === 'calor' ? 2 : estado === 'templado' ? 1 : 0), 1, 3.5 + (estado === 'calor' ? 2 : estado === 'templado' ? 1 : 0), col);
    px(bx - 0.5, by + 5.5, 3, 2, col);
    if (estado === 'frio') { ctx.strokeStyle = col; ctx.lineWidth = 0.6; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; ctx.beginPath(); ctx.moveTo(bx + 6 - Math.cos(a) * 2, by + 2 - Math.sin(a) * 2); ctx.lineTo(bx + 6 + Math.cos(a) * 2, by + 2 + Math.sin(a) * 2); ctx.stroke(); } }
    else if (estado === 'calor') { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(bx + 6, by + 2, 1.3, 0, Math.PI * 2); ctx.fill(); }
  };
  // OTRO ESTILO DE RELOJ (21/11, el autor, con la foto de un "CARB. TEMP": "la temperatura puede ser de este estilo,
  // asi variamos indicadores"): un arco ANCHO Y BAJO de lado a lado, la aguja desde abajo al medio, la franja del
  // HIELO en amarillo (como "keep needle out of yellow arc"), las marcas -20 … 30 y °C debajo del arco
  void ico;
  const fn = () => { termoArco(x, y, t, f, col); escarcha('temp', x, y, t.hielo || 0); };
  if (!enCabina() || enTablero) return fn();
  // EN CABINA, a su relojito (el mismo traslado y escala que `alTablero`)
  ctx.save();
  const an = CABINA_ANCLAS.temp;
  if (!an) { ctx.restore(); return; }   // (el Super Etendard no lo lleva)
  ctx.translate(an[0] / U, an[1] / U);
  const k = (an[2] / U) / 12.5; ctx.scale(k, k);
  ctx.translate(-(x + 13), -(y + 16));
  enTablero = true; fn(); enTablero = false;
  ctx.restore();
}

/** DONDE CAE DE VERDAD EL CENTRO DE UNA LETRA (21/12): se la escribe una vez en un lienzo aparte (nunca se lee el del juego), con
 *  textAlign center y textBaseline middle, y se miden sus pixeles. Devuelve cuanto se corre su dibujo del punto pedido, en
 *  unidades. Las metricas de la fuente no alcanzaban: segun la letra y la resolucion corrian la N, la E, la S y la O. */
const centroCache = new Map();
function centroLetra(l, font) {
  const clave = font + '|' + l;
  let c = centroCache.get(clave);
  if (c) return c;
  const K = 16, N = 160, cv2 = document.createElement('canvas'); cv2.width = cv2.height = N;
  const g = cv2.getContext('2d', { willReadFrequently: true });
  g.scale(K, K); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(l, N / K / 2, N / K / 2);
  const d = g.getImageData(0, 0, N, N).data;
  let x0 = N, x1 = -1, y0 = N, y1 = -1;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (d[(j * N + i) * 4 + 3] > 100) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  c = x1 < 0 ? [0, 0] : [((x0 + x1 + 1) / 2 - N / 2) / K, ((y0 + y1 + 1) / 2 - N / 2) / K];
  centroCache.set(clave, c);
  return c;
}
/** LOS KM AL OBJETIVO (25/12): en la ventanita que sale del canto de arriba de la placa (render/ventana_km.js), ya no sobre las letras. */
const kmTxtBru = m => (m >= 99950 ? String(Math.round(m / 1000)) : dec(m / 1000));
function kmBrujula(cx, y, b) {
  if (b.obj == null || b.dist == null) return;
  const cab = enTablero;
  if (cab) { ctx.save(); ctx.translate(cx - 1, y + 0.3); ctx.scale(0.88, 0.88); ctx.translate(-cx, -y); }   // (entre el altimetro y el horizonte)
  if (!cab) { const q = cajaKm(cx, y); anota('brujula', q.x, q.y, q.w, q.h); }
  ventanaKm(cx, y, { tono: 'placa', suelto: cab, horno: hornoHud, tinte: cab ? null : tinteMetal, noche: !cab && esNoche(cfg.sky) ? (skyFila ? TINTE_SKY : nocheDe(cfg.sky).tablero) : null, cielo: CIELO_PLACA, numero: (x0, x1, base) => {
    const c = b.rojo ? '#ff3b2a' : P.accent, t = kmTxtBru(b.dist); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.font = uiFont(NUMEROS.fam, 3.6, ''); const wu = ctx.measureText('km').width; ctx.font = uiFont(NUMEROS.fam, 5, ''); const wt = ctx.measureText(t).width, x = (x0 + x1 - wt - wu - 0.8) / 2;
    ctx.fillStyle = c; ctx.fillText(t, x, base); ctx.font = uiFont(NUMEROS.fam, 3.6, ''); ctx.globalAlpha *= 0.75; ctx.fillText('km', x + wt + 0.8, base); ctx.globalAlpha /= 0.75;
  } });
  if (cab) ctx.restore();
}
function drawBrujula(x, y, b) {
  if (SU) { SU.bru = b; return; }
  alTablero(x, y, () => {
    plate(x, y, CUADRO, CUADRO);
    // (21/12, el autor: "creo qe esta igual de descentrado qe estaba el indicador de horizonte"): cy 12 → 13, el centro de la boca
    const cx = x + 13, cy = y + 13, r = 9;
    const angDe = rumbo => -Math.PI / 2 + rumbo - b.rumbo;   // arriba = el morro
    // EL CENTRO (21/12, el autor: "con un punto en medio de la brujula qe sea parte del tablero esta bien"): el eje, como el de las agujas
    ctx.fillStyle = AGUJA_BORDE; ctx.beginPath(); ctx.arc(cx, cy, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8d969b'; ctx.beginPath(); ctx.arc(cx, cy, 0.85, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(cx - 0.3, cy - 0.3, 0.3, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 12; i++) {
      const larga = i % 3 === 0;
      marcaFina(cx, cy, angDe(i * Math.PI / 6), larga ? r - 1.6 : r - 0.7, r + 0.6, larga ? 2 : 1, larga ? ESCALA_LARGA : ESCALA_COL);
    }
    ctx.font = 'bold 4px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [['N', 0], ['E', Math.PI / 2], ['S', Math.PI], [T('brujula_oeste'), Math.PI * 1.5]].forEach(([l, a]) => {
      const t = angDe(a);
      ctx.fillStyle = l === 'N' ? P.accent : P.dim;
      // (21/12, el autor: "no esta centrada la brujula"): centrada por el DIBUJO de la letra, no por su caja — segun la fuente y la
      // resolucion, el centro de la caja corria las letras contra el eje del medio
      const [dx, dy] = centroLetra(l, ctx.font), lx = cx + Math.cos(t) * (r - 4.2), ly = cy + Math.sin(t) * (r - 4.2);
      ctx.fillText(l, lx - dx, ly - dy);
    });
    // EL MORRO, FIJO (21/12, el autor: "qe no sea un renglon, qe sea una puntita de flecha… similar al del horizonte"): el triangulito
    // blanco que apunta al centro, con su borde, arriba de la escala
    ctx.save(); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 1.7, y + 1.6); ctx.lineTo(cx + 1.7, y + 1.6); ctx.lineTo(cx, y + 4); ctx.closePath();
    ctx.strokeStyle = AGUJA_BORDE; ctx.lineWidth = 0.7; ctx.stroke(); ctx.fillStyle = P.foam; ctx.fill(); ctx.restore();
    if (b.obj !== null) {
      const t = angDe(b.obj), tx = cx + Math.cos(t) * (r + 0.5), ty = cy + Math.sin(t) * (r + 0.5);
      const oc = b.rojo ? '#ff3b2a' : P.accent;   // (23/11: el blanco del Exocet ubicado, en ROJO)
      ctx.fillStyle = oc; if (DAL.on && b.rojo) rombo(ctx, tx, ty, t, 5.4, 2); ctx.beginPath(); if (!(DAL.on && b.rojo)) {
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - Math.cos(t - 0.5) * 4, ty - Math.sin(t - 0.5) * 4);
      ctx.lineTo(tx - Math.cos(t + 0.5) * 4, ty - Math.sin(t + 0.5) * 4);
      ctx.closePath(); ctx.fill(); }
    }
    kmBrujula(cx, y, b);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    if (b.titila && Math.sin(performance.now() / 90) > 0) bordePlaca(x, y, CUADRO, CUADRO, P.accent);
  });
}

// LA BRUJULA CHICA (6/12, el autor: "movamos la brujula en la esquina entre la imagen del jugador y la vida… y la achicamos
// dentro de esa zona nomas… circular dentro del espacio derecho superior de la vida… total todos los aviones tienen vida y
// brujula… mas chico"): afuera de la cabina la brujula vive en la esquina de arriba a la derecha del reloj de SALUD, que la
// escala deja libre (el arco es r 10,4 desde el centro; el disco queda a mas de 11). Su lugar en la fila es del RADAR.
// Arriba = el morro: la marca del NORTE gira, y la flecha del objetivo (si hay) apunta desde el centro.
// (6/12, despues: "Mas grande la brujula, cuadrada si no, y con los indicadores claros"): el lugar libre es el triangulo
// curvo entre la esquina y el arco de la salud (las marcas llegan a r 10,4 del centro). Lo mas grande que entra es un
// CIRCULO de r 3,25 apoyado en la esquina, sobre el borde de la placa (a 10,54 del centro: no toca el arco); un cuadrado
// ahi da 5,5 de lado, menos que este diametro de 6,5. N en letra clara y la aguja del objetivo gruesa, con borde oscuro.
const BRU_CHICA = { r: 3.25 };
function brujulaChica(x, y, b) {
  const r = BRU_CHICA.r, cx = x + CUADRO - r, cy = y + r;
  cajaBrujula = { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r };
  const titila = b.titila && Math.sin(performance.now() / 90) > 0;
  ctx.fillStyle = '#081014'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = titila ? P.accent : ESCALA_LARGA; ctx.lineWidth = 0.6;
  ctx.beginPath(); ctx.arc(cx, cy, r - 0.3, 0, Math.PI * 2); ctx.stroke();
  const angDe = rumbo => -Math.PI / 2 + rumbo - b.rumbo;   // arriba = el morro
  // la rayita fija del morro, arriba
  ctx.fillStyle = P.foam; ctx.fillRect(cx - 0.3, cy - r, 0.6, 0.9);
  // EL OBJETIVO: una aguja gruesa del centro al aro, con borde oscuro para que se lea sobre cualquier cosa
  if (b.obj !== null && b.obj !== undefined) {
    // (una aguja y no una flecha: a este tamaño la punta se empasta en dos pixeles; la aguja de un pixel se lee de lejos)
    const t = angDe(b.obj), c = Math.cos(t), s = Math.sin(t), L = r - 0.35, col = b.rojo ? '#ff3b2a' : P.accent;
    const aguja = () => { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + c * L, cy + s * L); ctx.stroke(); };
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1.8; aguja();
    ctx.strokeStyle = col; ctx.lineWidth = 1.05; aguja();
    ctx.lineCap = 'butt';
    if (DAL.on && b.rojo) { ctx.fillStyle = col; rombo(ctx, cx + c * r, cy + s * r, t, 2.6, 1.15); }
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, 0.75, 0, Math.PI * 2); ctx.fill();
  }
  // EL NORTE: la letra, clara, adentro del aro (encima de la aguja: siempre se lee)
  const n = angDe(0);
  ctx.font = 'bold 2.6px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 0.8; ctx.strokeStyle = '#000'; ctx.strokeText('N', cx + Math.cos(n) * (r - 1.45), cy + Math.sin(n) * (r - 1.45) + 0.1);
  ctx.fillStyle = '#ffffff'; ctx.fillText('N', cx + Math.cos(n) * (r - 1.45), cy + Math.sin(n) * (r - 1.45) + 0.1);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.lineWidth = 1;
}

// ---------- EL CAÑON (9/10) ----------
// Uno por METRALLA (data/upgrades.js): la COMUN es el reloj simple; la de PLATA y la de ORO llevan la
// terminacion de metal. Las tres llevan, en vez del icono, tres balas finas y largas con borde ("las
// balas mas finas y largas, dorado, borde dorado"; y despues, "las balas y los iconos mejoralos en los
// indicadores base"): en la comun van en el gris apagado de los iconos, con su luz y su sombra.
/** Las tres balas, donde va el icono de los otros relojes: en el metal del reloj o, sin metal, en gris. */
function balas(x, y, met) {
  const pal = met || CANON_METAL.pal.comun, c = hornoHud('balas:' + pal.g, 9, 7, g => { for (let i = 0; i < 3; i++) dibTiro(g, 0.17, 1.08 + i * 2.33, 8.6, 1.84, pal); });
  if (c) ctx.drawImage(c, x + 2.67, y + 16.67, 9, 7);
}
// (3/12, el autor: "migra el humo a los indicadores que recalientan, como las balas"): el cañon caliente echa el mismo
// humo que el gas en sobrecarga — poco desde la zona roja, todo trabado
function relojCanon(x, y, metralla) {
  if (SU) { SU.canon = metralla; placaSu(x); return; }
  return alTablero(x, y, () => {
    relojCanonFila(x, y, metralla);
    const k = run.overheat ? 1 : run.heat > 0.75 ? 0.25 + 0.5 * (run.heat - 0.75) / 0.25 : 0;
    if (k > 0) humoReloj(x, y, k);
  });
}
/** EL HERCULES NO TIENE CAÑON (18/12): su lugar en la fila queda, vacio y en gris, como el 0 de las chafitas en SECUNDARIA. */
const CANON_VACIO = '#4e5a62';
const relojCanonVacio = (x, y) => reloj(x, y, { val: 0, aguja: false, ico: (bx, by) => balas(bx, by, tonos(CANON_VACIO)), col: CANON_VACIO, txt: '—', txtCol: CANON_VACIO });
function relojCanonFila(x, y, metralla) {
  const met = METRALLAS[metralla] || METRALLAS[1];
  // MIENTRAS CALIENTA (autor, 9/10: "que la aguja tiemble"): el segundo en que los caños de la de ORO
  // giran sin tirar todavia (`calienta` en METRALLAS, run.giro), la aguja salta contra el tope —cada vez
  // mas, a medida que el giro sube—, como un instrumento sobre una maquina que arranca
  const calentando = met.calienta > 0 && run.giro > 0 && run.giro < met.calienta;
  reloj(x, y, {
    val: run.heat, zona: [0.75, 1], critico: run.overheat || run.heat > 0.75,
    metal: metralla >= 3 ? 'oro' : metralla >= 2 ? 'plata' : null,
    ico: balas,
    tiembla: calentando ? 0.13 * (0.35 + 0.65 * run.giro / met.calienta) * (azarUI(13) + 0.5) * fuerzaUI() : 0,
    // la aguja de la COMUN es BLANCA (autor, 9/10), y roja en la zona donde se traba
    col: run.overheat ? (Math.sin(run.t * 12) > 0 ? P.warn : '#7d2f1e') : run.heat > 0.75 ? P.warn : P.foam,
    txt: String(Math.round(run.heat * 100)), uni: '%', txtCol: run.overheat ? P.warn : P.dim });
}

// ---------- EL CUADRO DEL PILOTO (playtest 10/9) ----------
// La cara del que vuela, al lado del horizonte y del mismo alto que su placa. Es INMERSION: no
// dice nada que el tablero no diga, pero lo dice con la cara de alguien — y un instante antes de
// que el jugador lo lea en un numero. Los gestos y sus umbrales viven en data/gestos.js.
//
// Y ES DE DONDE SALE LA VOZ DE MI AVION. Si la linea de radio la dice el piloto que vuela, el
// toast no baja de la cinta: sube de esta cara (ver drawRadioVN). Arriba habla la radio de los
// otros; aca abajo, pegado a mis instrumentos, hablo yo.
// `alto` (27/9, autor): la caja crece hacia abajo para llevar el NOMBRE DEL PILOTO bajo la cara —
// arriba, en la placa del escuadron, va el nombre pintado del avion—. El ancho sigue siendo `lado`.
const PILOTO = { lado: 26, cara: 22, alto: 35 };   // (23/11: +3 para la barrita del MOMENTUM entre la cara y el nombre)
/** El canto de arriba de la cara: apoyada en el piso de la fila, como los cuadrados (19/11). */
const PIL_Y = () => CUADROS_Y + CUADRO - PILOTO.alto;
// EN CABINA, LA CARA Y LOS PODERES VAN A LA DERECHA (21/11, el autor: "mover esto a la derecha y por encima de toda
// la cabina"): a la izquierda los tapaba el brazo del acelerador. A la derecha esta la consola, sin manos.
const PIL_X = () => (enCabina() ? W - MARGEN - PILOTO.lado : MARGEN);
let gesto = 'neutro', gestoT = 0, ultPts = 0, sonrisaT = 0, ultT = -1, precargada = null;
// EL GOLPE, con reloj PROPIO. `run.hurtT` parecia servir ("fogonazo rojo en el HUD") pero nada en el
// juego lo baja ni lo lee: damage.js lo pone en 0,6 y queda ahi para siempre. Apoyarse en el dejaba
// la cara roja y preocupada el resto de la mision despues del primer impacto (se vio en captura).
// El golpe se detecta aca, cuando la chapa BAJA de un cuadro al otro.
const GOLPE_T = 0.6;
let golpeT = 0, ultInteg = 100, ultEscudo = 1;
let cajaPiloto = null;
/** El cuadro del piloto ESTE cuadro (o null si no hay cara que mostrar). Lo lee el toast. */
export const pilotoCaja = () => cajaPiloto;
/** El mismo criterio de nombre en todos lados: sin tildes y en mayusculas (PICHÓN = PICHON). */
export const sinTilde = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

/** Que cara le toca AHORA, por lo mismo que lo dice el tablero. De mas a menos urgente. */
// (18/12) EL MAREO DE LA RACHA (systems/moves.js lleva la cuenta en run): bloqueado, o con MAREO.CARA o mas piruetas seguidas
const pilotoMareado = () => run.t < (run.mareoBloq ?? -99)
  || ((run.mareoN || 0) >= MAREO.CARA && (!!run.mv || run.t - (run.mareoFin ?? -99) <= MAREO.RESET));
let piruCaraT = -9, euforiaT = 0, mareadoT = 0;   // la ultima pirueta vista (run.pirueta.t) y lo que queda de cada cara
function gestoDeseado(caras) {
  const p = run.pirueta;
  // (18/12: el MAREO ya no sale de dos piruetas juntas — lo da la racha, `pilotoMareado`: cada pirueta cerrada festeja)
  if (p && p.t !== piruCaraT) { euforiaT = EUFORIA_T; piruCaraT = p.t; }
  if (golpeT > 0) return 'golpe';
  // (23/12) tirando, apuntando, con turbo o esquivando: SERIO (data/gestos.js enAccion). Una pirueta tambien, en los que no tienen su cara
  if (enAccion(run) || (run.mv && !caras.pirueta)) return 'serio';
  if (dmgShown() && run.integ <= 30) return 'roto';
  // LA PANZA bajo 50 %: volar a un metro con el margen de roce casi agotado dejaba la cara neutra
  // hasta el cuadro en que el avion ya tocaba el agua (se vio en la captura a 1,2 m).
  //
  // Es la panza y NO ESTADO entero, a proposito. ESTADO es el minimo de cañon, nafta y panza, y con
  // la nafta por debajo de la mitad queda naranja el resto de la mision: mirando ESTADO, la cara se
  // quedaba preocupada para siempre (la sonda lo mostro: seguia preocupada 2,5 s despues de soltar el
  // turbo). La nafta ya tiene su propio umbral, abajo, en 25 %.
  if (run.scrapeVib > 0.6 || run.detection > 0.3 || amarilla() < 0.5
      || (cfg.fuelOn && run.fuel < 25)) return 'preocupado';
  if (caras.pirueta && run.mv) return 'pirueta';
  if (caras.mareado && (mareadoT > 0 || pilotoMareado())) return 'mareado';   // (18/12: el MAREO de la racha, systems/moves.js)
  if (caras.euforia && euforiaT > 0) return 'euforia';
  if (sonrisaT > 0) return 'sonrisa';
  if (run.overheat || run.heat > 0.5 || run.rasLevel > 0) return 'ceno';
  return 'neutro';
}

/** Las caras de un piloto, gesto por gesto: las del elenco salen de su nombre (CARA_PILOTO, base +
 *  '_' + gesto); en los modos sueltos, del avion (data/pilotos_avion.js), que game.js manda resuelto
 *  en `delAvion`. null = sin cara. */
function carasDe(nombre, delAvion) {
  if (delAvion) return delAvion.caras;
  const gen = carasGeneral(nombre);   // los pilotos generales del libro de vuelo (data/pilotos_generales.js)
  if (gen) return gen;
  const base = CARA_PILOTO[sinTilde(nombre)];
  if (!base) return null;
  const c = Object.fromEntries(GESTOS.concat(GESTOS_EXTRA[base] || []).map(g => [g, base + '_' + g]));
  if (SERIO_PROPIO[base]) c.serio = SERIO_PROPIO[base];
  return c;
}

/** Dibuja la cara y devuelve el x donde sigue el tablero (sin cara: el mismo x, no queda hueco). */
// LOS CARTELES DE CAJA (19/11, el autor: "los cuadraditos tienen que largar un texto que aparezca desde atras, con
// el mismo mensaje que muestra arriba — BAJA ALTURA en rojo, con la aguja titilando y los bordes de la caja tambien";
// "cuando recalienta, desde abajo de la cosa del cañon aparece SOBRECALENTADO"; "la VIDA puede informar igual:
// ONDA EXPANSIVA me daño, los pajaros"). Una lengueta con el texto que SUBE desde atras del canto de la caja, se
// queda y vuelve a bajar. Los sostenidos (calor, altura) viven mientras dure la causa; los de un golpe, AVISO_T.
// LA ALTURA BAJA (7/12): hasta ROJO m el altimetro entero en rojo fijo; hasta TITILA m, rojo titilando (LATE rad/s)
const ALT_BAJA = { ROJO: 3, TITILA: 5, LATE: 9 };   // (7/12: "altura minima con rojo 3 metros para abajo inclusive")
const AVISO_T = 1.8, AVISO_SUBE = 0.18;
const SEC_FIJA_COL = '#5ab4ff';   // la flechita del secundario cuando esta FIJO
export const CH_AVISO_VERDE = '#5fd35f';
const avisos = {};          // id de caja → { txt, col, t (s de vida), hasta (s; Infinity = sostenido), on }
const avisoReloj = () => performance.now() / 1000;
/** Un cartel de un golpe sobre la caja `id` (zonaHud). Pisa al anterior de esa caja. */
let chRecarga = false;
/** La Chancha llamada OTRA VEZ estando en curso: el cartel verde sale de nuevo (EN CAMINO o RECARGANDO), sin radio. */
export function chanchaReaviso() { delete avisos['nafta~ch']; const c = chSnap(); chRecarga = !!c && c.fase !== 'eta'; }
export function avisoCaja(id, txt, col = P.warn, dur = AVISO_T, base) {
  avisos[id] = { txt, col, t0: avisoReloj(), hasta: dur, sost: false, ...(base ? { base, nivel: 1 } : {}) };
}
/** FALLA, desde el reloj de lo que fallo (23/12, el autor: "un aviso desde SALUD o desde donde falle: FALLA"): la lengueta de siempre de ese reloj, en
 *  el rojo de CON FALLAS. `sistema`: el de data/fallas.js; sin un reloj a la vista, sale de SALUD. Que fallo exactamente lo dice el aviso. */
const FALLA_RELOJ = { reabast: 'nafta', bombas: 'rack', canon: 'canon', altimetro: 'alt' };
export function avisoFalla(sistema) {
  const z = FALLA_RELOJ[sistema], base = z && zonaHud(z) ? z : 'salud';
  avisoCaja(base + '~fa', T('falla_reloj'), FALLA_ROJO, 3, base);
}
// LA PILA DE SALUD (19/11, el autor: "que salgan de ultima 2, una arriba de la otra"): un golpe nuevo con el
// anterior todavia arriba lo EMPUJA un piso (queda en `id~1`, encima) y el nuevo sale de atras de la caja.
// El tercero pisa al de arriba: se ven siempre los dos ultimos.
function avisoApilado(id, txt, col = P.warn, dur = AVISO_T) {
  const a = avisos[id];
  if (a && avisoVivo(id)) avisos[id + '~1'] = { ...a, base: id, nivel: 1 };
  avisoCaja(id, txt, col, dur);
}
/** Un cartel SOSTENIDO: aparece mientras `on`, y baja al apagarse. Se llama cada cuadro. */
// `enVivo` (29/11, la cuenta de la Chancha): el texto cambia solo (un numero que baja) sin que el cartel vuelva a entrar
function avisoSostenido(id, on, txt, col = P.warn, base, enVivo = false) {
  const a = avisos[id];
  if (on && enVivo && a && a.sost && a.txt !== txt) { a.txt = txt; return; }
  if (on) { if (!a || !a.sost || a.txt !== txt) avisos[id] = { txt, col, t0: avisoReloj(), hasta: Infinity, sost: true, ...(base ? { base, nivel: 1 } : {}) }; }
  else if (a && a.sost) { a.sost = false; a.hasta = avisoReloj() - a.t0; }
}
/** ¿Esta caja tiene un cartel ARRIBA ahora? (para titilar su borde) */
const avisoVivo = id => { const a = avisos[id]; return !!a && avisoReloj() - a.t0 < a.hasta; };
let abNiegaVisto = 0;   // (16/12) el ultimo turbo sin carga que ya salio de atras del velocimetro
let rayoVisto = 0;   // el ultimo `rayoN` (core/vientoAlto.js) que ya salio de atras del altimetro
function drawAvisosCaja() {
  // LA SALUD DEL EXOCET (24/12): sale de atras de la ultima caja de la derecha y titila mas rapido cuanto menos le queda
  const exoQ = EXO_PIL.VIDA - (run.exoGolpes | 0);
  avisoSostenido('exo~sal', !!run.exoPil && exoQ < EXO_PIL.VIDA, T('foco_salud') + ' ' + Math.round(exoQ / EXO_PIL.VIDA * 100) + '%', FALLA_ROJO, exoFila ? 'blanco' : 'rack', true);
  if (!run.exoPil) delete avisos['exo~sal'];   // (se fue el misil: no se queda sobre el tablero del avion)
  if (exoFila) { for (const id in avisos) if (id !== 'exo~sal') delete avisos[id]; pintaAvisos(); return; }   // (los avisos del avion no son del misil)
  // los que mira el tablero solo: el CAÑON trabado, el ROCE del agua (el mismo ¡PELIGRO! BAJA ALTURA de arriba)
  avisoSostenido('canon', !!run.overheat && !run.sinCanon, T(run.trabado ? 'bar_trabado' : 'bar_overheat'));   // (13/12: trabado por rafagas cortas o falla ≠ recalentado)
  avisoSostenido('alt', run.scrapeVib > 0.6 || (S.state === 'play' && Math.round(plane.y) <= ALT_BAJA.TITILA), T('altBaja'));   // (7/12: ALTURA BAJA)
  avisoSostenido('gas', !!run.gasSeco, T('gas_seco'));   // (27/11: pedis gas con el tanque vacio)
  // SIN PREPARAR (12/12; 17/12, el autor via DEMO: "como las lenguetas de los relojes, del ancho del cuadro de SECUNDARIA,
  // subiendo desde abajo"): soltaste sin la mira — sale de atras del estante y tapa el nombre de la bomba mientras dura
  avisoSostenido('rack', run.sinPrep > 0, T('estanteSinPrep'));
  // EL MOTOR RECALENTADO del REGULADOR (7/12): sale de abajo de la caja del gas mientras este cortado, como el CAÑON TRABADO
  avisoSostenido('gas~calor', cfg.vert === 'reg' && !!run.regCorte, T('regCorte'), P.warn, 'gas');
  //   // (27/11: pedis gas con el tanque vacio)
  // EL RADAR PROPIO (26/11, el autor: "el efecto de radar prendido ponerlo desde abajo en el cuadrado de radar, que salga
  // desde atras como nafta y chancha, y se mantenga; el fallo del radar representarlo tambien en el indicador"): prendido,
  // RADAR PRENDIDO en azul sostenido; cortado solo, FALLO EL RADAR en naranja hasta que recargue entero
  if (radarP.tiene) avisoSostenido('radarP', radarP.on || radarP.fallo, radarP.fallo && !radarP.on ? T('radar_falla') : T('radar_on'),
    radarP.fallo && !radarP.on ? RADAR_FALLA_COL : '#5ab4ff');
  // EL VIENTO (26/11, systems/vientoAlto.js): sale de atras del ALTIMETRO, que es donde se lee la altura que lo causa.
  // La correntada en naranja mientras te hunde; arriba de VIENTO_ALTO.AVISO, VIENTO FUERTE; el viento en contra de un
  // tramo (`viento: true`) dice lo suyo — antes era un cartel titilando arriba al centro
  { const va = vientoAltoEst, corr = va.avisa > 0;   // (23/12: sale AVISA s antes de que empuje)
    avisoSostenido('alt~v', corr || va.k >= VIENTO_ALTO.AVISO || run.windF < 0.97,
      corr ? T('vaCorr') : va.k >= VIENTO_ALTO.AVISO ? T('vaFuerte') : T('vaFrente'), corr ? P.warn : P.crest, 'alt'); }
  // EL RAYO CERCA (26/11): DESCARGA sale de atras del altimetro, en el blanco azulado del rayo (el radar dice lo suyo en su reloj)
  // POSCOMBUSTION SIN CARGA (16/12): apretaste el turbo con la barra vacia (systems/flight.js run.abNiega) — de atras del velocimetro
  if (run.abNiega && run.abNiega !== abNiegaVisto) { abNiegaVisto = run.abNiega; avisoCaja('vel', T(run.abNiegaK === 'nafta' ? 'ab_sinNafta' : run.abNiegaK === 'rota' ? 'ab_rota' : run.abNiegaK === 'potencia' ? 'ab_potencia' : 'ab_sinCarga'), run.abNiegaK === 'potencia' ? P.accent : P.warn, 1.4); }
  if ((vientoAltoEst.rayoN | 0) !== rayoVisto) { rayoVisto = vientoAltoEst.rayoN | 0; if (rayoVisto) avisoCaja('alt~r', vientoAltoEst.altiFalla ? T('vaRayoAlti') : T('vaRayo'), '#cfe0ff', 2.4, 'alt'); }
  // (15/12, el autor via DEMO: la causa del golpe ya no sale de atras de la caja: nace junto al avion y vuela con el "-N" —
  // danoVuelan— al reloj de SALUD)
  pintaAvisos();
}
function pintaAvisos() {
  const ahora = avisoReloj();
  for (const id in avisos) {
    const a = avisos[id], z = zonaHud(a.base || id);
    const vida = ahora - a.t0, resto = a.hasta - vida;
    if (resto < -AVISO_SUBE || !z) { delete avisos[id]; continue; }
    // sube en AVISO_SUBE, se queda, y baja en AVISO_SUBE al final
    const u = Math.max(0, Math.min(1, Math.min(vida, resto + AVISO_SUBE) / AVISO_SUBE));
    const e = 1 - Math.pow(1 - u, 3);
    // (19/11, el autor: "tiene que entrar en el ancho total del cuadrado"): la lengueta mide lo que la caja, y el
    // texto se achica hasta entrar
    // texto en DOS RENGLONES si no entra en uno ("BAJA" / "ALTURA"), y la letra se achica si aun asi no entra
    const w = z.w;
    // (19/11, el autor: "mas chico, como el texto de ALTURA en el tutorial, igual"): la misma letra que los rotulos
    let fs = 4; ctx.font = labelFont(fs);   // (23/12: sin la negrita inventada, que empastaba)
    let filas = [a.txt];
    if (ctx.measureText(a.txt).width > w - 3 && a.txt.includes(' ')) {
      const p = a.txt.split(' '), m = Math.ceil(p.length / 2);
      filas = [p.slice(0, m).join(' '), p.slice(m).join(' ')];
    }
    const ancho = () => Math.max(...filas.map(f => ctx.measureText(f).width));
    while (fs > 2.5 && ancho() > w - 3) { fs -= 0.25; ctx.font = labelFont(fs); }
    const LH = 4.5, hh = filas.length * LH + 1, x = z.x;
    a.hh = e * (hh + 1);   // lo que asoma ahora (el de arriba sube con el)
    // el de ARRIBA de la pila sale de atras del de abajo (su alto, si sigue vivo)
    const abajo = a.nivel ? avisos[a.base] : null;
    let y0 = z.y - (abajo && abajo.hh ? abajo.hh : 0);
    // (FALLA sube arriba de todo lo que ese reloj ya este diciendo: no lo tapa)
    if (id.endsWith('~fa')) for (const o in avisos) if (o !== id && avisos[o].base === a.base && avisos[o].hh) y0 -= avisos[o].hh;
    const y = Math.round(y0 - e * (hh + 1));
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, y0); ctx.clip();           // sale DE ATRAS del canto de la caja
    ctx.fillStyle = '#0a0e11ee'; ctx.fillRect(x, y, w, hh + 2);
    if (id.endsWith('~fa') && y0 - y > 1) anota('fallaReloj', x, y, w, y0 - y);   // (la matriz del HUD: que no pise a nadie)
    // (sin borde: 19/11, el autor: "quitemosle borde, dejemos la letra en rojo")
    ctx.fillStyle = a.col; ctx.textAlign = 'center';
    if (id === 'exo~sal') {   // (el golpe la prende entera medio segundo; con uno solo, late entera)
      const q = Math.max(1, Math.min(4, EXO_PIL.VIDA - (run.exoGolpes | 0))), on = (ahora * EXO_ALARMA.LATE[q]) % 1 < 0.55, pega = run.t - run.exoGolpeT < 0.45;
      if (pega || (q === 1 && on)) { ctx.fillStyle = a.col; ctx.fillRect(x, y, w, hh + 2); a.tinta = '#170503'; } else { a.tinta = null; if (!on) ctx.globalAlpha *= 0.3; }
      ctx.fillStyle = a.tinta || a.col;
    }
    // MAS NEGRITA (21/11, el autor: "los textos chicos como BAJA ALTURA deben ser mas negrita"): la letra de los rotulos
    // no trae un peso bold de verdad, asi que se le pasa un trazo fino del mismo color por encima
    ctx.strokeStyle = a.tinta || a.col; ctx.lineWidth = 0.32; ctx.lineJoin = 'round';
    filas.forEach((f, i) => { ctx.fillText(f, x + w / 2, y + 5 + i * LH, w - 2); });   // (19/12: OtflagSans ya es gruesa, sin trazo encima)
    ctx.restore();
  }
}
/** LA PIRUETA HECHA (4/12, el autor: "las piruetas aparecen con texto verde abajo tapados por la UI, horrible. Debe aparecer
 *  un cartel como los avisos de MOMENTUM cuando estaba activo —encima del piloto— que diga la pirueta que hicieron, con un
 *  icono de avion enganchado"): una placa que SALE DE ATRAS de la del nombre del avion (arriba de la cara), con el avioncito
 *  dando la vuelta en su casillero a la izquierda y el nombre; si esquivo algo, ESQUIVADO abajo. Lo pone systems/moves.js
 *  (`run.pirueta`) al terminar la maniobra. */
const PIRU_T = 2.2, PIRU_SUBE = 0.18, PIRU_ALTO = 16;   // (PIRU_ALTO: lo mas que sube la placa —15 con ESQUIVADO, + 1—; la escuadrilla va arriba)
function drawPirueta() {
  const p = run.pirueta; if (!p) return;
  const vida = run.t - p.t, resto = PIRU_T - vida;
  if (vida < 0 || resto < -PIRU_SUBE) return;
  const u = Math.max(0, Math.min(1, Math.min(vida, resto + PIRU_SUBE) / PIRU_SUBE)), e = 1 - Math.pow(1 - u, 3);
  ctx.save();
  ctx.font = labelFont(4);
  const t2 = p.salvo ? T('esquivo') : null;
  const tw = Math.max(ctx.measureText(p.txt).width, t2 ? ctx.measureText(t2).width : 0);
  const IC = 10, hh = t2 ? 15 : 10, w = Math.max(PILOTO.lado, Math.ceil(tw) + IC + 6);
  const pA = !enCabina();   // (A: al lado de la cara, sale de atras de la fila de relojes)
  const x = enCabina() ? PIL_X() + PILOTO.lado - w : pA ? PIL_X() + PILOTO.lado + AIRE : PIL_X();
  const yb = pA ? CUADROS_Y - 1 : PIL_Y() - 8;              // el canto de arriba de la placa del nombre del avion
  const y = Math.round(yb - e * (hh + 1));
  ctx.beginPath(); ctx.rect(0, 0, W, yb); ctx.clip();      // sale DE ATRAS de la placa
  plate(x, y, w, hh);
  // EL AVIONCITO, ENGANCHADO a la izquierda en su casillero: visto de arriba, dando la vuelta
  const ix = x + 1, iy = y + Math.round((hh - IC) / 2);
  ctx.fillStyle = '#0a0e11'; ctx.fillRect(ix + 1, iy + 1, IC - 2, IC - 2);
  ctx.strokeStyle = P.accent; ctx.lineWidth = 0.5; ctx.strokeRect(ix + 1.25, iy + 1.25, IC - 2.5, IC - 2.5); ctx.lineWidth = 1;
  ctx.save(); ctx.translate(ix + IC / 2, iy + IC / 2); ctx.rotate(Math.min(1, vida / 0.6) * Math.PI * 2);
  ctx.fillStyle = P.accent;
  ctx.fillRect(-0.5, -3, 1, 6);                  // el fuselaje
  ctx.beginPath(); ctx.moveTo(0, -1.5); ctx.lineTo(3, 1); ctx.lineTo(-3, 1); ctx.closePath(); ctx.fill();   // las alas
  ctx.fillRect(-1.5, 2.2, 3, 0.8);               // la cola
  ctx.restore();
  // el nombre (y ESQUIVADO abajo, en verde)
  ctx.textAlign = 'left'; ctx.fillStyle = P.accent; ctx.strokeStyle = P.accent; ctx.lineWidth = 0.3;
  const tx0 = ix + IC + 2;
  ctx.fillText(p.txt, tx0, y + 6.5);
  if (t2) { ctx.fillStyle = ctx.strokeStyle = '#7dff9a'; ctx.fillText(t2, tx0, y + 12); }
  ctx.restore();
}

/** EL BORDE QUE TITILA de una caja con cartel (despues de la fila: va encima del marco). En el tablero del Super Etendard, los aros del
 *  combustible y del radar los pide el tablero ANTES de lo que lleva el reloj en las esquinas (22/12, el autor: "la linea roja esta encima
 *  de la gota"): la gota, su +1, las luces de los tanques y la del "!" quedan enteras, arriba del aro. */
const BORDE_DEL_SU = ['nafta', 'radarP'];
function bordesAvisos() {
  if (skyFila) for (const id in avisos) if (avisoVivo(id) && !avisos[id].nivel) { const z = zonaHud(id); if (z) enAlarma.add(z.x); }
  for (const id in avisos) if (!enSu() || !BORDE_DEL_SU.includes(id)) bordeAviso(id);
}
function bordeAviso(id) {
  if (Math.floor(performance.now() / 140) % 2 || !avisos[id] || !avisoVivo(id) || avisos[id].nivel) return;
  const z = zonaHud(id); if (!z) return;
  ctx.strokeStyle = avisos[id].col; ctx.lineWidth = 1;
  // (en el tablero de la cabina el reloj es redondo: el borde es un aro)
  if (z.redondo) { ctx.beginPath(); ctx.arc(z.x + z.w / 2, z.y + z.h / 2, z.w / 2, 0, Math.PI * 2); ctx.stroke(); }
  else if (z.tercio) { ctx.beginPath(); ctx.roundRect(z.x + 0.9, z.y + 1.9, z.w - 1.8, z.h - 3.8, 1.8); ctx.stroke(); }   // (la pantalla del Super Etendard: solo su tercio)
  else ctx.strokeRect(z.x + 0.5, z.y + 0.5, z.w - 1, z.h - 1);
}

/** LOS TESTIGOS PLANOS (21/12, el autor: "podemos cambiar esto a un icono plano estilo LUZ de auto viejo?", "todos los qe son
 *  similares, salvo el de las balas"): combustible, velocidad (y su turbo), altura y gas como las luces del tablero de un auto
 *  viejo — una silueta plana de un solo color, sin luz ni sombra, con un halo chico de lampara. (x, y) la esquina del cuadro de
 *  7 x 7 donde iba el icono de pixeles. */
const LUZ_PLANA = { nafta: 1, vel: 1, turbo: 1, alt: 1, gas: 1 };
// (21/12, despues: "ICONOS la mitad de chicos y encendidos con amarillo o con el color qe caracterice al indicador en ese momento"):
// a 0,55 contra la esquina de abajo a la izquierda, PRENDIDOS — en su color de alarma si lo traen, si no en el de su indicador
const LUZ_COL = { nafta: '#8fcf5a', vel: '#62c8ff', turbo: '#9fe8ff', alt: '#ffb43a', gas: '#ffd23a' };
function luzPlana(x, y, nombre, col) {
  if (!col || col === P.dim) col = LUZ_COL[nombre];
  ctx.save();
  // (21/12: "alinealo con los litros, a la misma altura y alineado con el resto de contenido del lado izquierdo"): el pie del icono en
  // la linea de base del numero (y + CUADRO - 4) y su borde izquierdo donde empieza la escala (x + 2,5 de la caja)
  ctx.translate(x + 0.5, y + 5); ctx.scale(0.55, 0.55); ctx.translate(-x, -(y + 7));
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.shadowColor = col; ctx.shadowBlur = 2 * (ctx.getTransform().a || 1);
  const R = (rx, ry, w, h, r) => { ctx.beginPath(); ctx.roundRect(x + rx, y + ry, w, h, r); ctx.fill(); };
  if (nombre === 'nafta') {   // el surtidor: el cuerpo con su ventanita, la manguera y el pico
    R(0.3, 0.5, 4.2, 6.5, 0.6); R(-0.2, 6.3, 5.2, 0.9, 0.3);
    ctx.shadowBlur = 0; ctx.fillStyle = '#0b0f12'; R(1, 1.3, 2.8, 1.9, 0.3); ctx.fillStyle = col;   // (la ventanita, del negro de la cara)
    ctx.lineWidth = 0.75; ctx.beginPath(); ctx.moveTo(x + 4.5, y + 3.6); ctx.lineTo(x + 5.6, y + 3.6); ctx.lineTo(x + 5.6, y + 1.6); ctx.lineTo(x + 6.6, y + 0.8); ctx.stroke();
  } else if (nombre === 'vel' || nombre === 'turbo') {   // las flechas hacia adelante (el turbo con una mas)
    ctx.lineWidth = 1.15; const n = nombre === 'turbo' ? 3 : 2, paso = nombre === 'turbo' ? 2.1 : 2.8, x0 = nombre === 'turbo' ? 0.6 : 1.4;
    ctx.beginPath(); for (let k = 0; k < n; k++) { const ax = x + x0 + k * paso; ctx.moveTo(ax, y + 1.2); ctx.lineTo(ax + 2.1, y + 3.6); ctx.lineTo(ax, y + 6); } ctx.stroke();
  } else if (nombre === 'alt') {   // la flecha que sube sobre el agua
    ctx.beginPath(); ctx.moveTo(x + 3.5, y); ctx.lineTo(x + 6.3, y + 2.8); ctx.lineTo(x + 4.5, y + 2.8); ctx.lineTo(x + 4.5, y + 4.6); ctx.lineTo(x + 2.5, y + 4.6); ctx.lineTo(x + 2.5, y + 2.8); ctx.lineTo(x + 0.7, y + 2.8); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x, y + 6.3);
    for (let k = 0; k <= 14; k++) ctx.lineTo(x + k * 0.5, y + 6.3 + Math.sin(k * 0.5 * 1.8) * 0.55); ctx.stroke();
  } else if (nombre === 'gas') {   // la palanca: la base, la ranura y el pomo
    R(0.2, 5.5, 6.6, 1.5, 0.4);
    ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x + 3.5, y + 5.6); ctx.lineTo(x + 3.5, y + 2.4); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + 3.5, y + 1.6, 1.7, 1.3, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
/** LA FOTO DEL PILOTO (21/12, el autor: "la foto redondeala tambien los bordes de arriba"): las esquinas de arriba
 *  redondeadas, como el marco; las de abajo quedan rectas contra la barrita. */
function fotoPiloto(im, x, y) {
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, PILOTO.cara, PILOTO.cara, [2.2, 2.2, 0, 0]); ctx.clip();
  ctx.drawImage(im, x, y, PILOTO.cara, PILOTO.cara); ctx.restore();
}
/** LA BARRITA DEL MOMENTUM (23/11): 2 px de alto, sin texto, del ancho de la cara, entre la cara y el nombre. Vacia en
 *  gris; cargando en amarillo; LLENA late en claro; GASTANDOSE titila y le saltan chispas a la punta. */
function barritaMomentum(x, y, w) {
  if (cfg.poderes === false && !cfg.momentum) { donde.momentum = null; return; }   // (1/12: `cfg.momentum`, el momentum solo)
  // (27/11: DOS CARGAS — la barrita se parte al medio; cada mitad es una carga, y "llena" es tener al menos una)
  const v = Math.max(0, Math.min(1, tempoMeter() / 2)), on = tempoActive(), llena = tempoMeter() >= 1 && !on;
  // EL TUBO (21/12, el autor: "el contenedor de la barra de concentracion no parece un contenedor"): un canal hundido en la
  // chapa — el borde oscuro alrededor, el fondo apagado, la sombra de arriba adentro y el filo de luz abajo afuera
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.roundRect(x - 1, y - 1, w + 2, 4.6, 1.3); ctx.fill();
  ctx.fillStyle = '#05080a'; ctx.beginPath(); ctx.roundRect(x - 1, y - 1, w + 2, 4, 1.3); ctx.fill();
  ctx.restore();
  px(x, y, w, 2, '#1d272e');
  const fw = Math.round(w * v);
  // LA ELECTRICIDAD (23/11, el autor: "darle efecto como la radioactiva del radar, pero esta seria como electricidad"):
  // la carga es una CORRIENTE — el amarillo con pulsos claros que corren hacia la punta, granos que chisporrotean y, de
  // a ratos, un ARCO quebrado que salta por encima de lo cargado. Llena, los arcos saltan seguido; gastandose, mas
  for (let i = 0; i < fw; i++) {
    const fase = ((i / 6 - run.t * (on ? 5 : 2.4)) % 1 + 1) % 1, pulso = fase < 0.25;
    const ruido = Math.sin(i * 12.9898 + Math.floor(run.t * 24) * 78.233) * 43758.5453 % 1;
    const col = pulso || Math.abs(ruido) > (llena || on ? 0.82 : 0.93) ? MOM_CLARO : (Math.abs(ruido) < 0.12 ? MOM_OSCURO : MOM_COL);
    px(x + i, y, 1, 2, col);
  }
  if (fw > 2) {
    const cada = on ? 0.09 : llena ? 0.16 : 0.45, tick = Math.floor(run.t / cada);
    if ((tick * 7) % 3 !== 0) {   // (no siempre: chisporrotea)
      const azar = k => Math.abs(Math.sin(tick * 91.7 + k * 13.1) * 9341.3) % 1;
      const a = Math.floor(azar(1) * (fw - 2)), largo = Math.min(fw - a, 3 + Math.floor(azar(2) * 8));
      ctx.save(); ctx.globalAlpha = 0.9; ctx.strokeStyle = azar(3) > 0.5 ? '#ffffff' : '#bfe8ff'; ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.moveTo(x + a, y + 1);
      for (let k = 1; k <= largo; k++) ctx.lineTo(x + a + k, y + 1 + (azar(10 + k) - 0.5) * 3.2);
      ctx.stroke(); ctx.restore();
    }
  }
  if (on && fw > 0) chispas(x + fw, y, 2, '#ffffff', MOM_COL);
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x, y, w, 0.5);   // la sombra del borde de arriba, adentro
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x, y + 0.5, w, 0.35); ctx.restore();   // el vidrio del tubo
  px(x + Math.round(w / 2), y - 1, 1, 4, '#05080a');   // la division entre las dos cargas
  donde.momentum = [x + w / 2, y];
}
/** EL ICONO DEL HIELO (23/11, el autor: "en los 3 indicadores, pero BIEN HECHO el icono de hielo y arriba a la derecha"):
 *  un copo en pixel art — el centro blanco, los brazos celestes con sus puntas, sobre una placa oscura. (25/11, el autor:
 *  "mas chico el icono"): de 7 x 7 sobre 9 x 9 paso a 5 x 5 sobre 7 x 7. (x, y) es la esquina de arriba a la izquierda. */
const COPO_PIX = ['x.x.x', '.xxx.', 'xxoxx', '.xxx.', 'x.x.x'], COPO_N = COPO_PIX.length, COPO_PLACA = COPO_N + 2;
function iconoHielo(x, y) {
  // (21/12, el autor: "este icono para representar el hielo no se entiende, mejoralo o quitalo"): de pixeles sueltos en un cuadrado
  // a un COPO DE VERDAD en trazo — seis brazos con sus ramitas en V — sobre una ficha redonda con el aro celeste
  const r = COPO_PLACA / 2, cx = x + r, cy = y + r, L = r - 1.25;
  ctx.save(); ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(8,18,28,0.88)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5fa8d8'; ctx.lineWidth = 0.45; ctx.beginPath(); ctx.arc(cx, cy, r - 0.25, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#e4f6ff'; ctx.lineWidth = 0.5; ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 3, c = Math.cos(a), sn = Math.sin(a);
    ctx.moveTo(cx, cy); ctx.lineTo(cx + c * L, cy + sn * L);
    const bx = cx + c * L * 0.58, by = cy + sn * L * 0.58, rb = L * 0.42;   // la ramita en V
    for (const d of [-0.75, 0.75]) { ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + d) * rb, by + Math.sin(a + d) * rb); }
  }
  ctx.stroke(); ctx.restore();
}
/** EL COPO: tres rayas cruzadas con puntitas, radio `r`, centrado en (cx, cy). */
function copo(cx, cy, r, col) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI / 3, dx = Math.cos(a) * r, dy = Math.sin(a) * r;
    ctx.beginPath(); ctx.moveTo(cx - dx, cy - dy); ctx.lineTo(cx + dx, cy + dy); ctx.stroke();
  }
  ctx.restore();
}
/** La cara del piloto con el hielo del avion: velo, escarcha en las esquinas, borde de hielo y el copo. */
function pilotoHelado(x, y, lado, nivel) {
  if (nivel <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = Math.min(0.22, nivel * 0.3); ctx.fillStyle = '#cfeeff'; ctx.fillRect(x, y, lado, lado);
  ctx.globalAlpha = 1;
  esquinasHielo(x, y, lado, nivel * 0.6);
  ctx.globalAlpha = Math.min(1, nivel * 1.6); ctx.strokeStyle = '#bfe8ff'; ctx.lineWidth = 1; ctx.strokeRect(x - 0.5, y - 0.5, lado + 1, lado + 1);
  ctx.globalAlpha = 1;
  // el copo BIEN chiquito, en la esquina (23/11: "el del piloto hacerlo bien chiquito a un costado")
  if (nivel > 0.15) iconoHielo(x + lado - COPO_PLACA, y);
  ctx.restore();
}
/** Manchas de escarcha que CRECEN desde las cuatro esquinas (triangulos tramados), del tamaño que dice `nivel`. */
function esquinasHielo(x, y, lado, nivel) {
  const L = Math.round(Math.min(lado * 0.45, 2 + nivel * lado * 0.5));
  for (let i = 0; i < L; i++) for (let j = 0; j < L - i; j++) {
    if (((i * 7 + j * 3) % 5) === 0 && i + j > L * 0.55) continue;   // el filo, deshilachado
    ctx.fillStyle = (i + j) % 3 === 0 ? '#ffffff' : '#d6f1ff';
    ctx.globalAlpha = Math.min(0.95, 0.35 + nivel) * (1 - (i + j) / (L + 1) * 0.6);
    ctx.fillRect(x + i, y + j, 1, 1); ctx.fillRect(x + lado - 1 - i, y + j, 1, 1);
    ctx.fillRect(x + i, y + lado - 1 - j, 1, 1); ctx.fillRect(x + lado - 1 - i, y + lado - 1 - j, 1, 1);
  }
  ctx.globalAlpha = 1;
}
/** EYECCION LISTA (23/11, rehecha el 9/12 — el autor: "el retrato tiene que parecer una alarma general del piloto: un
 *  cartel arriba que diga EYECCION LISTA titilando en amarillo y negro, el borde titilando igual y un velo rojo titilando
 *  sobre el personaje"): la cruceta ◄ la arma (game.js `eyeccionPad`) por 5 s y ▲ eyecta. Arriba del retrato (encima de la
 *  placa del avion) el cartel de franjas de peligro con la cruceta ▲ dibujada y la barrita de lo que queda. */
function eyeccionPreparada(x, y) {
  const u = run.eyecArma || 0;
  if (u <= 0) return;
  const on = Math.floor(performance.now() / 170) % 2 === 0;   // (reloj de pared: titila igual con el mundo lento)
  const AM = '#ffd21a', NE = '#0b0b08';
  ctx.save();
  // el velo rojo sobre la cara, a golpes
  ctx.globalAlpha = on ? 0.5 : 0.22; px(x + 2, y + 2, PILOTO.cara, PILOTO.cara, '#ff1e12'); ctx.globalAlpha = 1;
  // el borde: amarillo y negro, alternando con el titileo
  ctx.lineWidth = 1;
  ctx.strokeStyle = on ? AM : NE; ctx.strokeRect(x + 0.5, y + 0.5, PILOTO.lado - 1, PILOTO.alto - 1);
  // EL CARTEL (9/12, el autor: "que salga del nombre del avion la palabra eyeccion nomas", "el ancho total del cuadro igual
  // que el del avion"): la placa del avion (y - 8, el ancho del retrato) se vuelve EYECCION en franjas, y el borde de afuera
  // abraza retrato y placa juntos
  const by = y - 8, h = 7, w = PILOTO.lado;
  ctx.strokeStyle = on ? NE : AM; ctx.strokeRect(x - 0.5, by - 0.5, w + 1, PILOTO.alto + 8 + 1);
  ctx.fillStyle = on ? AM : NE; ctx.fillRect(x, by, w, h);
  ctx.save(); ctx.beginPath(); ctx.rect(x, by, 2, h); ctx.rect(x + w - 2, by, 2, h); ctx.clip();
  ctx.fillStyle = on ? NE : AM;
  for (let k = -h; k < w + h; k += 3) { ctx.beginPath(); ctx.moveTo(x + k, by + h); ctx.lineTo(x + k + 1.5, by + h); ctx.lineTo(x + k + 1.5 + h, by); ctx.lineTo(x + k + h, by); ctx.fill(); }
  ctx.restore();
  ctx.font = '3.6px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = on ? NE : AM;
  ctx.fillText(T('eyecCorto'), x + w / 2, by + 5, w - 5);
  // lo que queda de los 5 s, la ultima linea de la placa
  ctx.fillStyle = '#ff3a24'; ctx.fillRect(x, by + h - 0.6, w * u, 0.6);
  ctx.restore();
}
// EL APELLIDO DEL NUMERAL (23/11, el autor: "ponerle arriba del piloto un apellido random argentino"): los genericos
// (PATRIA 1, PILOTO) sortean uno de data/apellidos.js por corrida, distinto para cada numeral; los que tienen nombre
// propio (TERO, ESTEBAN…) llevan el suyo
/** LA SOBRECARGA DEL MOMENTUM X2 sobre la cara del piloto: velo ambar que parpadea, borde que late y rayos del marco. */
const RAYOS_PILOTO = crearChispazos({ max: 4, cada: 0.08, cadaGrande: 0.55, semilla: 23 });
function pilotoSobrecarga(x, y, hondo = 1) {   // (`hondo` 0..1: cuanto de la maxima llego, 25/12)
  const L = PILOTO.lado, A = PILOTO.cara + 4, r = Math.random();
  ctx.save();
  ctx.globalAlpha = (r < 0.15 ? 0.45 : 0.16 + 0.1 * Math.random()) * hondo;
  px(x + 2, y + 2, PILOTO.cara, PILOTO.cara, '#ffd24a');
  ctx.globalAlpha = (0.6 + 0.4 * Math.random()) * hondo;
  ctx.strokeStyle = '#fff08a'; ctx.lineWidth = 0.6; ctx.strokeRect(x + 0.5, y + 0.5, L - 1, A - 1);
  ctx.globalAlpha = 1;
  if (hondo < 0.6) { ctx.restore(); return; }   // (los rayos, cuando ya casi llego)
  // LOS RAYOS DEL MARCO (19/12: los mismos del cartel, render/chispazo.js): trepan de un lado al otro o se escapan para afuera
  const t = performance.now() / 1000, marco = f => {   // el punto a `f` vueltas del marco, y su normal
    const d = ((f % 1) + 1) % 1 * 2 * (L + A);
    return d < L ? [d, 0, 0, -1] : d < L + A ? [L, d - L, 1, 0] : d < 2 * L + A ? [2 * L + A - d, A, 0, 1] : [0, 2 * (L + A) - d, -1, 0];
  };
  const vivos = RAYOS_PILOTO.paso(t, (azar, grande) => {
    const f = azar(), p = marco(f), salta = grande || azar() < 0.5;
    const q = salta ? marco(f + (azar() < 0.5 ? -1 : 1) * (grande ? 0.24 : 0.13 + 0.1 * azar())) : null, r = 5 + azar() * 4, a = Math.atan2(p[3], p[2]) + (azar() - 0.5);
    return { x0: p[0], y0: p[1], x1: q ? q[0] : p[0] + Math.cos(a) * r, y1: q ? q[1] : p[1] + Math.sin(a) * r, abre: 0.2, salta };
  });
  ctx.translate(x, y);
  for (const r of vivos) { const k = golpeLuz(r, t); if (k > 0) { ctx.globalAlpha = k * 0.8; ctx.drawImage(manchaLuz(), r.x0 - 5, r.y0 - 5, 10, 10); } }
  ctx.globalAlpha = 1;
  drawChispazos(vivos, t, 0.75, 1);
  ctx.restore();
}
function drawPiloto(charlaVoz, delAvion, avionNombre) {
  // APARTE DEL TABLERO (11/9): arriba de la esquina izquierda, y no en la fila. La cara no es un
  // instrumento, y a su derecha tiene que quedar lugar para lo que dice (drawVozPropia, en screens).
  const x = PIL_X(), y = PIL_Y();
  const nombre = pilotName(alMando(run));
  const caras = carasDe(nombre, delAvion);
  if (!caras) return x;
  // el reloj del cuadro sale de `run.t`: el HUD no recibe dt, y una corrida nueva (run.t que
  // vuelve para atras) arranca la cara de cero en vez de heredar la sonrisa de la anterior
  const nueva = ultT < 0 || run.t < ultT;
  const dt = nueva ? 0 : Math.min(0.1, run.t - ultT);
  if (nueva) { gesto = 'neutro'; gestoT = 0; sonrisaT = 0; euforiaT = 0; mareadoT = 0; piruCaraT = -9; ultPts = run.score; golpeT = 0; ultInteg = run.integ; ultEscudo = run.escudo; resortearApellidos(); }
  // un golpe es la chapa que BAJA; que suba (avion nuevo del relevo, o una sonda) no es golpe
  // …o cuando el ESCUDO pega un salto: una bala que para entera no toca la chapa, pero es un golpe.
  // El roce lo gasta de a poco (a fondo y con turbo, ~0,17 por cuadro) y no cuenta como golpe.
  if (run.integ < ultInteg || run.escudo < ultEscudo - 0.3) golpeT = GOLPE_T;
  ultInteg = run.integ; ultEscudo = run.escudo;
  golpeT = Math.max(0, golpeT - dt);
  ultT = run.t;
  if (run.score - ultPts >= SONRISA_PTS) sonrisaT = SONRISA_T;
  ultPts = run.score;
  sonrisaT = Math.max(0, sonrisaT - dt); euforiaT = Math.max(0, euforiaT - dt); mareadoT = Math.max(0, mareadoT - dt);
  const quiere = gestoDeseado(caras);
  if (quiere !== gesto && (GESTOS_ORDEN.indexOf(quiere) < GESTOS_ORDEN.indexOf(gesto) || gestoT >= GESTO_SOSTEN)) { gesto = quiere; gestoT = 0; }
  gestoT += dt;
  // las cinco caras del que vuela se piden juntas la primera vez: si no, el primer gesto de cada
  // una tardaria un cuadro en cargar y se veria la neutra en el momento justo del susto
  if (precargada !== caras.neutro) { precargada = caras.neutro; for (const g of Object.keys(caras)) retrato(caras[g]); }

  plate(x, y, PILOTO.lado, PILOTO.alto, 'cara');
  // el sacudon tambien lo sufre el piloto: medio pixel (render/temblor.js)
  const sobre = (run.tempoVisual || 0) === 2 && (run.tempoRel || 1) > 1;   // (30/11: la sobrecarga del MOMENTUM X2 la sacude)
  const j = run.shake > 2 || sobre ? puntoUI(azarUI(14) * 2 * fuerzaUI() * (run.shake > 2 ? 1 : run.tempoHondo ?? 1)) : 0;
  const quien = caraGesto(caras, gesto), cara = quien && retrato(quien) ? quien : caras.neutro;
  const im = retrato(cara);
  if (im) fotoPiloto(im, x + 2 + j, y + 2);
  else silueta(x + 2, y + 2, PILOTO.cara);
  // el impacto: el mismo fogonazo rojo que ya usa el HUD, sobre la cara
  if (golpeT > 0) { ctx.globalAlpha = Math.min(0.45, golpeT * 0.75); px(x + 2, y + 2, PILOTO.cara, PILOTO.cara, '#ff3a24'); ctx.globalAlpha = 1; }
  // EL AVION CONGELADO SE VE EN EL PILOTO (23/11, el autor: "el estado del avion podemos marcarlo en el piloto"): la cara
  // se escarcha con el hielo de las alas y lleva el copo en la esquina
  if (!exoFila) pilotoHelado(x + 2, y + 2, PILOTO.cara, run.hielo || 0);
  // MOMENTUM X2 (30/11, el autor: "y el avatar del jugador con ese efecto similar de sobrecarga de energia"): la cara
  // tiembla, se tiñe de ambar a golpes y le saltan rayos del marco
  if ((run.tempoVisual || 0) === 2 && (run.tempoRel || 1) > 1) pilotoSobrecarga(x, y, run.tempoHondo ?? 1);
  barritaMomentum(x + 2, y + 2 + PILOTO.cara + 1, PILOTO.cara);
  // CUANDO HABLA, el marco se prende: la linea sale de aca y el ojo tiene que saber de donde
  // …POR CUALQUIERA DE LAS DOS VOCES: la radio y la charla. Antes miraba solo la radio, asi que en
  // mis lineas de charla la cara quedaba apagada mientras mi propia caja hablaba al lado (11/9).
  const habla = (radioVisible() && radio.personaje && sinTilde(radio.personaje) === sinTilde(nombre))
    || (charlaVoz && sinTilde(charlaVoz) === sinTilde(nombre));
  // ARRIBA, EL AVION (23/11, el autor: "inverti: pone el nombre donde esta el avion y donde esta hoy el nombre el avion,
  // y un iconito de avion a la izquierda"): en su placa chica, con el avioncito del tablero del escuadron; ABAJO, en la
  // caja, el APELLIDO del que vuela. Si no entran en el ancho, se aprietan (no se cortan)
  const ape = apellidoDe(nombre), avion = avionNombre || '';
  ctx.font = '3.6px monospace'; ctx.textAlign = 'left';
  if (avion) {
    // (23/11, despues: "quitemos el icono ese de avion"): solo el nombre del avion
    // (23/11, el autor: "que ocupe el ancho de la cuadricula del personaje"): la placa del MISMO ancho que la cara, el
    // modelo centrado (apretado si no entra)
    plate(x, y - 8, PILOTO.lado, 7);
    ctx.textAlign = 'center'; ctx.fillStyle = P.dim; ctx.fillText(avion, x + PILOTO.lado / 2, y - 3, PILOTO.lado - 3);
    ctx.textAlign = 'left';
  }
  // (13/12, el autor via DEMO: "el nombre abajo de la cara en amarillo"): en el ambar del que vuela — era el rotulo de la
  // escuadrilla, que ya no lo lleva
  nombrePiloto(ape, x, y);
  if (habla) { ctx.strokeStyle = P.acento; ctx.strokeRect(x + 0.5, y + 0.5, PILOTO.lado - 1, PILOTO.alto - 1); }
  eyeccionPreparada(x, y);   // (9/12: al final, para que la alarma tape el marco de la voz y quede arriba de la placa del avion)
  // `cara` es la que se esta viendo AHORA (con su gesto): si mi linea tiene que ir arriba porque
  // abajo hay una charla, el toast usa ESTA y no el retrato de radio — ver drawRadioVN
  cajaPiloto = { x, y, techo: avion ? y - 8 : y, lado: PILOTO.lado, alto: PILOTO.alto, nombre, cara, gesto };   // (techo: la placa del avion, 16/12)
  return x + PILOTO.lado + AIRE;
}


/** LA TARJETA DE UN PILOTO con su esquina de arriba a la izquierda en (x, y): la misma caja que la del
 *  que vuela (drawPiloto) — su cara y su nombre —, pero de CUALQUIER piloto y sin gestos. La usa el
 *  relevo (game.js): la tarjeta del que entra llega desde la izquierda a SU LUGAR DEL HUD y se queda
 *  ahi, asi que cuando vuelve el HUD la de drawPiloto la reemplaza sin salto (pedido del autor, 4/10).
 *  Devuelve false si ese piloto no tiene retrato. */
export function tarjetaPiloto(nombre, x, y, delAvion) {
  const caras = carasDe(nombre, delAvion);
  if (!caras) return false;
  x = Math.round(x);
  plate(x, y, PILOTO.lado, PILOTO.alto, 'cara');
  const im = retrato(caras.neutro);
  if (im) fotoPiloto(im, x + 2, y + 2);
  else silueta(x + 2, y + 2, PILOTO.cara);
  nombrePiloto(apellidoDe(nombre), x, y);   // (13/12: en ambar, como la de drawPiloto; 17/12: HALCÓN N no — su apellido)
  return true;
}
export const TARJETA_LADO = PILOTO.lado;
/** Donde va la tarjeta del piloto en el HUD (la misma cuenta que drawPiloto). */
export const tarjetaLugar = () => ({ x: PIL_X(), y: PIL_Y() });

// TABLERO DEL ESCUADRON: un avion por vida — los caidos quedan TACHADOS, no desaparecen.
// Que el avion siga ahi, oscuro y cruzado, es lo que hace que una vida menos sea un companero
// menos y no un numero menos. Al lado, el indicativo del piloto al mando.
// Lo comparte el HUD de vuelo y la sobreimpresion del relevo (render/squad.js).
//
// UN RENGLON Y SIN ROTULO (playtest 11/9). Los aviones son el MISMO dibujo que avanza por la ruta
// de la cinta, uno detras del otro con la nariz hacia el blanco: una formacion en fila, que se
// cuenta de un vistazo. El rotulo ESCUADRON se fue — seis aviones en fila ya dicen que son un
// escuadron — y con el, el segundo renglon: la placa baja de 17 a 11, la misma altura que la cinta.
// El nombre va despues de un hueco del doble del que hay entre aviones, para que no se lea como un
// avion mas con letras (que era el motivo de los dos renglones, playtest 29/8).
export const SQUAD_H = 11;
const SQ_PASO = 9;           // el avion mide 7, y entre uno y otro van 2
// UNA SOLA VIDA, AUNQUE DESPEGUE EL ESCUADRON ENTERO (pedido del autor, 18/9). En una mision donde no
// se puede morir (`sinMuerte`, hoy el tutorial) los otros cuatro vuelan, pero no son vidas: no hay
// relevo que los ponga a los mandos. El tablero muestra a Tero solo. Llega por snapshot (`h.unaVida`).
let soloTero = false;
const avionesEnPlaca = () => (soloTero ? 1 : run.squad);

/** EL ANCHO DE LA PLACA DEL ESCUADRON. Sale aparte porque el panel de NIVEL DE ALERTA se dibuja
 *  justo debajo y tiene que medir LO MISMO — y dos copias de esta cuenta es el bug que este repo
 *  ya se comio dos veces. El ancho depende del texto, asi que hay que medirlo, no adivinarlo.
 *
 *  Vale aunque no haya placa (`run.squad <= 1`): el panel de alerta igual necesita un ancho, y que
 *  sea el que la placa TENDRIA es lo que mantiene la columna alineada cuando el escuadron aparece.
 *
 *  Y ES EL ANCHO DE LA COLUMNA, no solo del escuadron: nunca menos de lo que necesitan el radar y
 *  las cuatro balizas. Con dos aviones y un indicativo corto ("PUMA") la placa sola mide 40, y las
 *  balizas se salian por el costado. Crece la columna entera, y las dos placas siguen iguales. */
/** LO QUE DICE LA PLACA DEL ESCUADRON (autor, 27/9): el NOMBRE PINTADO del avion que vuela
 *  (GAMBETA, ESPOLA…); el piloto va en su caja, bajo la cara. Fuera de campaña no hay chapa con
 *  nombre y queda el indicativo de siempre. */
const nombrePlaca = i => planeName(i) || apellidoDe(pilotName(i));

export function anchoSquad() {
  const nombre = nombrePlaca(alMando(run));
  ctx.font = F_VAL;
  const wFila = Math.max(2, avionesEnPlaca()) * SQ_PASO + 3 + ctx.measureText(nombre).width;
  return Math.max(ALERTA_MIN_W, Math.round(wFila) + 6);
}

// EL RELOJ DEL TALLER (16/11, el autor: "avion gris atras, tuerca completamente naranja sin opacidad, circulo
// con opacidad al 50%"): encima del avion, un circulo naranja a media luz que se llena en sentido horario de 0
// a `f` (1 = listo), y el engranaje naranja macizo al medio.
/** LA CHANCHA EN LAS ISLAS: su silueta con un aro que se llena (como el relojito del taller), el aro en `col`, y lo
 *  que falta al costado. Arriba de la nafta; en cabina, en el relojito de la Chancha del tablero. */
// FUERA DE LA CABINA, UNA GOTITA ADENTRO DE LA NAFTA (21/11, el autor: "achicarlo mas… ponerlo dentro del contador
// de combustible arriba a la derecha como un circulo con gotita gris que pasa a verde cuando se puede pedir")
// (4/12, el autor: "corre el indicador de chancha a la izquierda y a la derecha pone los tanques"): arriba a la IZQUIERDA
const CH_NAFTA = { x: X_NAFTA + 5, y: CUADROS_Y + 5, r: 3.1 };   // (7/12: 3,5 → 3,1, "achicarlo un poco mas")
// …y mientras CUENTA LA LLEGADA (29/11), un poco mas grande para que entren dos cifras: el mismo centro de la esquina
// (1/12, el autor: "es muy grande: los numeros mas chicos como el texto de KM y el circulo un poco mas chico, para no tapar el
// indicador con las barritas"): aro de 4 (era 4,75) y la cifra en la letra del km de la brujula, mas chica
// (7/12, el autor: "El circulo de la chancha cuando tiene numeros es mas grande que el que no tiene, mantener el mismo
// diametro siempre"): el MISMO aro; lo que se achica es la cifra
const CH_NAFTA_CUENTA = CH_NAFTA;
// LISTA PARA LLAMAR (7/12, el autor: "si la gota esta lista para llamar tiene que estar en verde parpadeante de a poco como
// luz de nafta en ese verde brillante"): toda la gota late suave entre BAJO y 1, a HZ ciclos por segundo
// LISTA PARA LLAMAR (12/12, el autor via DEMO: brillante y verde, con un latido lento que dice "disponible"): antes el latido
// bajaba el alfa al 25 % y la mitad del tiempo la gota se veia verde OSCURO, apagada. Ahora la gota y el aro quedan siempre
// en verde brillante a pleno, y lo que late —despacio, HZ— es un halo verde alrededor y un toque de blanco en el aro.
// Mismo lugar y mismo tamaño (rasante-ui-fija): el halo no pasa de HALO px del aro.
const CH_LISTA = { COL: '#6dff6d', CLARO: '#d8ffd8', HZ: 0.5, HALO: 1.6 };
/** El latido de la LISTA, 0..1 (lento, suave: seno elevado). */
const chLate = () => 0.5 + 0.5 * Math.sin(run.t * Math.PI * 2 * CH_LISTA.HZ);
/** El halo que late alrededor del aro de radio R en (cx, cy). */
function chHalo(cx, cy, R) {
  const u = chLate(), g = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R + CH_LISTA.HALO + 0.5);
  g.addColorStop(0, 'rgba(109,255,109,0)'); g.addColorStop(0.7, `rgba(109,255,109,${0.08 + 0.62 * u})`); g.addColorStop(1, 'rgba(109,255,109,0)');
  ctx.save(); ctx.globalAlpha = 1; ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, R + CH_LISTA.HALO + 0.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
/** La gotita de nafta (punta arriba, panza abajo) centrada en (cx, cy), a escala `e`. */
function gotaEn(cx, cy, col, e = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(e, e);
  ctx.fillStyle = '#0a0e11'; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(0, 0.2, 2.9, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1; ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(0, -2.2);
  ctx.quadraticCurveTo(1.6, -0.1, 1.3, 0.8);
  ctx.arc(0, 0.6, 1.3, 0.15, Math.PI - 0.15);
  ctx.quadraticCurveTo(-1.6, -0.1, 0, -2.2);
  ctx.fill(); ctx.restore();
}
function chanchaGota(f, col, lista, num) {
  const { x: cx, y: cy, r: R } = num != null ? CH_NAFTA_CUENTA : CH_NAFTA;
  if (lista) { col = CH_LISTA.COL; chHalo(cx, cy, R); }
  ctx.save();
  ctx.globalAlpha = 1; lampCh(cx, cy, R, lista ? CH_LISTA.COL : null, hornoHud);   // (25/12: la misma lamparita del altimetro, render/daltonico.js)
  ctx.globalAlpha = lista ? 1 : 0.4; ctx.lineWidth = 0.75; ctx.strokeStyle = col;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, Math.min(1, f))); ctx.stroke();
  if (lista) {   // el toque de blanco que late en el aro
    ctx.globalAlpha = 0.7 * chLate(); ctx.strokeStyle = CH_LISTA.CLARO; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
  }
  // LOS SEGUNDOS QUE FALTAN (29/11), adentro del aro, en lugar de la gotita
  if (num != null) {
    ctx.globalAlpha = 1; ctx.font = uiFont(NUMEROS.fam, num >= 10 ? 3 : 3.4, ''); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = col; ctx.fillText(String(num), cx, cy + 0.5);   // (7/12: del color del aro — verde mientras viene)
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.restore(); return;
  }
  // la gotita: punta arriba y panza abajo (a la escala del aro: se dibujo para R 3,5)
  ctx.translate(cx, cy); ctx.scale(R / 3.5, R / 3.5); ctx.translate(-cx, -cy);
  ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(cx, cy - 2.2);
  ctx.quadraticCurveTo(cx + 1.6, cy - 0.1, cx + 1.3, cy + 0.8);
  ctx.arc(cx, cy + 0.6, 1.3, 0.15, Math.PI - 0.15);
  ctx.quadraticCurveTo(cx - 1.6, cy - 0.1, cx, cy - 2.2);
  ctx.fill();
  ctx.restore();
}
/** (16/12, CH_MODO) LAS LLAMADAS EXTRA DEL CICLO (`on` = cuantas): "+N" arriba a la derecha del aro; usadas todas, un "+1" apagado. */
function chExtra(cx, cy, R, on) {
  ctx.save(); ctx.font = uiFont(NUMEROS.fam, 3, ''); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.globalAlpha = on > 0 ? 1 : 0.3; ctx.fillStyle = on > 0 ? CH_AVISO_VERDE : P.dim;
  ctx.fillText('+' + Math.max(1, on), cx + R + 1, cy - R + 0.5); ctx.restore();
}
function chanchaIcono(f, col, txt, lista, num, extra) {
  if (SU) { SU.ch = { f, col, lista, num, extra }; return; }
  const an = enCabina() ? CABINA_ANCLAS.chancha : null;
  if (!an) { chanchaGota(f, col, lista, num); if (extra != null) chExtra(CH_NAFTA.x, CH_NAFTA.y, CH_NAFTA.r, extra); return; }
  const cx = an[0] / U, cy = an[1] / U, R = an[2] / U;
  if (extra != null) chExtra(cx, cy, R, extra);
  if (lista) { col = CH_LISTA.COL; chHalo(cx, cy, R); }   // (12/12: el mismo verde brillante y el mismo latido lento que afuera)
  ctx.save();
  if (!an) { ctx.globalAlpha = 0.75; ctx.fillStyle = '#0a0e11'; ctx.beginPath(); ctx.arc(cx, cy, R + 1.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 0.45; ctx.lineWidth = 1; ctx.strokeStyle = col;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, Math.min(1, f))); ctx.stroke();
  ctx.globalAlpha = 1;
  iconoEn(cx, cy, 'chancha', col);
  if (txt) { ctx.font = uiFont(NUMEROS.fam, 4.5, ''); ctx.textAlign = 'left'; ctx.fillStyle = col; ctx.fillText(txt, cx + R + 2.5, cy + 2); }
  ctx.restore();
}

function relojTaller(cx, cy, f, col, sinRueda) {
  const R = 4, NAR = col || P.accent;
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.beginPath(); ctx.arc(cx, cy, R - 0.25, 0, Math.PI * 2); ctx.lineWidth = 0.5; ctx.strokeStyle = NAR; ctx.stroke();
  if (f > 0) {
    // (16/11, el autor: "a medida que se va llenando el naranja es mas fuerte, pero sigue siendo transparente")
    ctx.globalAlpha = 0.2 + 0.45 * Math.min(1, f);
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, f));
    ctx.closePath(); ctx.fillStyle = NAR; ctx.fill();
    ctx.globalAlpha = 0.5;
  }
  // COMO UN RELOJITO (16/11, el autor): las cuatro horas marcadas y la aguja donde va el llenado
  for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2; ctx.beginPath(); ctx.moveTo(cx + Math.sin(a) * (R - 1.1), cy - Math.cos(a) * (R - 1.1)); ctx.lineTo(cx + Math.sin(a) * R, cy - Math.cos(a) * R); ctx.lineWidth = 0.5; ctx.strokeStyle = NAR; ctx.stroke(); }
  ctx.globalAlpha = 1;
  const ag = Math.PI * 2 * Math.min(1, f);
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(ag) * (R - 0.4), cy - Math.cos(ag) * (R - 0.4));
  ctx.lineWidth = 0.6; ctx.strokeStyle = NAR; ctx.stroke();
  if (sinRueda) { ctx.restore(); return; }   // (19/12: mientras se repara, en vez del engranaje golpea el martillito)
  ctx.beginPath();
  // EL ENGRANAJE (16/11, el autor: "cambiemos la tuerca por un engranaje"): ocho dientes
  for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16, r = (i >> 1) % 2 ? 1.25 : 1.95; ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  ctx.closePath(); ctx.fillStyle = NAR; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, 0.6, 0, Math.PI * 2); ctx.fillStyle = '#0d1318'; ctx.fill();
  ctx.restore();
}

/** EL MARTILLITO DEL TALLER (19/12, el autor via DEMO: "un martillito moviendose tipo martillo sobre el avion, un poco mas afuera
 *  de la caja, para indicar que se esta reparando"): la mano queda afuera de la columna, del lado de la pantalla, y la cabeza cae
 *  sobre el avion: sube despacio, pega de golpe, chispa, y descansa. Va con run.t (en pausa se queda quieto); todos a la
 *  vez: a destiempo, los de dos filas vecinas se cruzaban. `borde`: el canto de la columna; `s`: 1 si la pantalla esta a la derecha, -1 si a la izquierda. */
const MART = { CICLO: 0.95, SUBE: 0.5, ARRIBA: 0.58, PEGA: 0.66, CHISPA: 0.8, ALZA: 1.45, MANO: 2, LARGO: 4, LUGAR: 4 };   // (19/12, el autor via DEMO: "el martillo es muy grande": la mitad)
const enTaller = i => { const b = (run.enBase || []).find(q => q.n === i), a = (run.fallasAlerta || []).find(q => q.n === i);
  return !!b && !b.cola && !(a && run.t - a.t < FALLA_ALERTA.BEAT + FALLA_ALERTA.TAG1); };
function martillo(borde, cy, s) {
  const v = run.t / MART.CICLO, u = v - Math.floor(v), M = MART;
  const alza = u < M.SUBE ? (u / M.SUBE) * (u / M.SUBE) * (3 - 2 * u / M.SUBE) : u < M.ARRIBA ? 1 : u < M.PEGA ? 1 - Math.pow((u - M.ARRIBA) / (M.PEGA - M.ARRIBA), 2) : 0;
  const largo = M.LARGO, mano = M.MANO + (s < 0 ? 1.5 : 0);   // (en la cabina el numero esta de este lado: golpea el canto de la fila, sin taparlo)
  const dibuja = t => {
    ctx.save();
    ctx.translate(borde + s * mano, cy + 0.5); ctx.scale(-s, 1); ctx.rotate(-alza * M.ALZA);
    ctx.fillStyle = '#0a0e11'; ctx.fillRect(-0.4, -0.75, largo, 1.5); ctx.fillRect(largo - 1.25, -1.75, 2.5, 3.25);
    ctx.fillStyle = t('#b5793c'); ctx.fillRect(0, -0.35, largo - 0.8, 0.7);
    ctx.fillStyle = t('#dfe7ea'); ctx.fillRect(largo - 0.85, -1.35, 1.7, 2.45);
    ctx.fillStyle = t('#8fa0a8'); ctx.fillRect(largo - 0.85, 0.5, 1.7, 0.6);
    ctx.restore();
    if (u < M.PEGA || u >= M.CHISPA) return;
    const q = (u - M.PEGA) / (M.CHISPA - M.PEGA), x = borde + s * (mano - largo), y = cy + 1.6;
    ctx.save(); ctx.globalAlpha *= 1 - q * 0.7; ctx.fillStyle = t(q < 0.4 ? '#fff3b0' : P.accent);
    for (const [dx, dy] of [[-1, -0.35], [-0.65, 0.5], [0.65, 0.5], [1, -0.35]]) { const r = 1 + 1.2 * q; ctx.fillRect(x + dx * r - 0.3, y + dy * r - 0.3, 0.6, 0.6); }
    ctx.restore();
  };
  // DE NOCHE el tablero tiñe de ambar la PLACA (render/noche.js tableroNoche) y no lo que asoma: esa parte sale ya teñida, o el
  // martillo quedaba mitad blanco, mitad ambar
  const noche = nocheDe(cfg.sky);
  if (!noche || !noche.tablero) dibuja(c => c);
  else {
    const n = tinteNoche(noche).match(/\d+/g).map(Number), tine = c => `rgb(${[1, 3, 5].map((k, i) => Math.round(parseInt(c.slice(k, k + 2), 16) * n[i] / 255)).join(',')})`;
    if (conChapa('ESCUADRILLA')) dibuja(tine);   // (22/12: su chapa trae su propia luz de noche: teñido entero)
    else for (const afuera of [true, false]) {
      ctx.save(); ctx.beginPath(); ctx.rect((s > 0) === afuera ? borde : borde - 40, cy - 30, 40, 60); ctx.clip();
      dibuja(afuera ? tine : c => c); ctx.restore();
    }
  }
  anota('squad', s > 0 ? borde : borde - M.LUGAR, cy - 4, M.LUGAR, 7);
}
let martLugar = 0, martT = -1;   // (cuanto se corren las lenguetas para dejarle lugar: 0..1, con su reloj)

/** LAS LENGUETAS DE LA FALLA (13/12, el autor via DEMO: "en vez del aviso de escuadrilla con fallas, un tag chico por avion
 *  que sale de costado de SU icono"): game.js arma `run.fallasAlerta` ({ n, t }) y suena la chapa en `t`; desde ahi, la fila
 *  del avion `n` saca de atras de la placa CON FALLAS (FALLA_ALERTA.TAG1 s), que se esconde, y enseguida EN REPARACION
 *  (TAG2 s). Salen hacia la pantalla (del lado contrario al borde) y entran y salen en SALE s. */
const FALLA_ROJO = '#ff4a32';
// LAS LENGUETAS YA NO SALEN DE ATRAS DE LA PLACA (16/12, via DEMO, el control de solapes del LIBRO: "ON FALLAS", "LLAS"): el
// recorte de la placa dejaba el texto cortado mientras salia y entraba. Ahora quedan siempre enteras: aparecen y se deslizan
// TAG_DESLIZA px desde la placa
const TAG_DESLIZA = 5;
function tagFalla(n, cy, x, w, der) {
  const a = (run.fallasAlerta || []).find(q => q.n === n);
  if (!a) return;
  const F = FALLA_ALERTA, v = run.t - a.t;
  // (13/12, el autor via DEMO): CON FALLAS en letra ROJA sobre el negro, TITILANDO, mientras el engranaje esta rojo
  // (BEAT 0: sale con el); despues EN REPARACION en ambar, con el engranaje ya ambar
  const tramos = [[F.BEAT, F.TAG1, T('sq_conFallas'), FALLA_ROJO, true],
    [F.BEAT + F.TAG1 + F.SALE, F.TAG2, T((run.enBase || []).some(b => b.n === n && b.cola) ? 'sq_enCola' : 'sq_enReparacion'), P.accent, false]].slice(0, a.solo ? 1 : 2);   // (19/12: `solo`, el que espera en la fila — data/tuning.js duraFallaAlerta)
  for (const [t0, dura, txt, col, titila] of tramos) {
    const vida = v - t0, resto = dura - vida;
    if (vida < 0 || resto < -F.SALE) continue;
    const u = Math.max(0, Math.min(1, Math.min(vida, resto + F.SALE) / F.SALE)), e = 1 - Math.pow(1 - u, 3);
    ctx.save();
    ctx.font = labelFont(3.8); ctx.letterSpacing = '0.2px';   // (19/12: OtflagSans ya es gruesa; con el contorno encima las letras se pegaban)
    const tw = Math.ceil(ctx.measureText(txt).width) + 4, hh = 6;
    const borde = der ? x : x + w;                       // el canto de la placa del lado de la pantalla
    const xt = der ? Math.round(borde - tw - 1 + (1 - e) * TAG_DESLIZA) : Math.round(borde + 1 - (1 - e) * TAG_DESLIZA);
    const yt = Math.round(cy + 0.5 - hh / 2);
    ctx.globalAlpha *= e;   // (16/12: entra deslizando y apareciendo, sin recorte — ver TAG_DESLIZA)
    if (e >= 1) anota('tag', xt, yt, tw, hh);
    if (conChapa('ESCUADRILLA')) { etiquetaA(txt, cy, borde, tw, e, titila ? SQ_EST.falla.luz : SQ_EST.cola.luz, titila && Math.sin(vida * 14) < -0.35); ctx.restore(); continue; }
    fondoLengueta(xt, yt, tw, hh, col, der);
    if (titila && Math.sin(vida * 14) < -0.35) ctx.globalAlpha *= 0.35;   // (19/12: la letra baja y vuelve, no se va — con varias filas a la vez, la placa vacia parecia una caja rota)
    ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 0.32; ctx.lineJoin = 'round';
    ctx.fillText(txt, xt + tw / 2, yt + hh - 1.4);
    ctx.restore();
  }
}

/** LAS LENGUETAS DE AVISO DE UN AVION (17/12, el autor via DEMO: "todo cartel de un avion de la escuadrilla sale de SU fila"):
 *  `run.tagsAvion` ({ n, txt, col, t } reloj de pared, los arma game.js tagAvion) — VUELVE A LA BASE, VOLVIO A LA
 *  ESCUADRILLA, sus fallas, la esquirla, ULTIMO AVION… La misma lengueta que CON FALLAS (tagFalla), del lado de la pantalla,
 *  TAG_AVISO.DURA s (lo que duraba el cartel). Mientras esa fila tiene CON FALLAS / EN REPARACION o DERRIBADO a la vista, espera
 *  afuera (no se pisan): esas ya dicen lo suyo. */
const TAG_AVISO = { DURA: 2.7, SALE: 0.2 };
/** (`luz`: la del renglon, para las chapitas; una advertencia va siempre en el rojo de las fallas.) */
function tagAviso(n, cy, x, w, der, luz) {
  const lista = run.tagsAvion;
  if (!lista || !lista.length) return;
  const ahora = performance.now() / 1000;
  for (let i = lista.length - 1; i >= 0; i--) if (ahora - lista[i].t > TAG_AVISO.DURA + TAG_AVISO.SALE) lista.splice(i, 1);
  const a = lista.find(q => q.n === n);
  if (!a) return;
  const fa = (run.fallasAlerta || []).find(q => q.n === n);
  if (fa && run.t - fa.t < duraFallaAlerta(fa)) return;
  const dt0 = run.derribadoTag;
  if (dt0 && dt0.n === n && ahora - dt0.t < DERRIBADO_TAG.DURA + DERRIBADO_TAG.SALE) return;
  const vida = ahora - a.t, resto = TAG_AVISO.DURA - vida;
  const u = Math.max(0, Math.min(1, Math.min(vida, resto + TAG_AVISO.SALE) / TAG_AVISO.SALE)), e = 1 - Math.pow(1 - u, 3);
  const txt = String(a.txt).toUpperCase();
  ctx.save();
  ctx.font = labelFont(3.8); ctx.letterSpacing = '0.2px';   // (19/12: OtflagSans ya es gruesa; con el contorno encima las letras se pegaban)
  const tw = Math.ceil(ctx.measureText(txt).width) + 4, hh = 6;
  const borde = der ? x : x + w;
  const xt = der ? Math.round(borde - tw - 1 + (1 - e) * TAG_DESLIZA) : Math.round(borde + 1 - (1 - e) * TAG_DESLIZA);
  const yt = Math.round(cy + 0.5 - hh / 2);
  ctx.globalAlpha *= e;
  if (e >= 1) anota('tag', xt, yt, tw, hh);
  if (conChapa('ESCUADRILLA')) { etiquetaA(txt, cy, borde, tw, e, a.col === P.warn ? SQ_EST.falla.luz : luz || a.col, false); ctx.restore(); return; }
  fondoLengueta(xt, yt, tw, hh, a.col, der);
  ctx.textAlign = 'center'; ctx.fillStyle = a.col; ctx.strokeStyle = a.col; ctx.lineWidth = 0.32; ctx.lineJoin = 'round';
  ctx.fillText(txt, xt + tw / 2, yt + hh - 1.4);
  ctx.restore();
}

/** LA MARCA DEL DERRIBADO (19/12, el autor via DEMO: "la palabra BAJA no se lee… algo que los marque como eliminados pero que se
 *  entienda, quiza un icono"): reemplaza la plaquita BAJA. La palabra —DERRIBADO— la dice una vez la lengueta (tagDerribado); lo
 *  que queda en la fila es el dibujo. `u` es cuanto va de la explosion del icono (boomPip): aparece mientras se apaga el fuego. */
// (19/12, el autor via DEMO: "la calavera es muy grande dejarla gris con opacidad baja"): mas chica que los aviones, en el mismo
// gris apagado que su numero — un avion perdido no es algo para mirar
const CAIDO = { GRIS: '#8b979d', ALFA: 0.5 };
const CALAVERA = ['.#####.', '#..#..#', '###.###', '.#####.', '.#.#.#.'];
function marcaCaido(x, cy, u) {
  const n = Math.max(0, Math.min(1, (u - 0.35) / 0.4)), y = Math.round(cy - 2.5);
  if (n <= 0) return;
  ctx.save(); ctx.globalAlpha *= n * CAIDO.ALFA;
  bitmap(x + 9, y, CALAVERA, CAIDO.GRIS);
  ctx.restore();
}

/** HALCÓN X DERRIBADO (16/12, el autor via DEMO: "en el panel de la escuadrilla, como el mensaje de reparacion pero con otra
 *  combinacion de colores"): la misma lengueta que CON FALLAS / EN REPARACION (tagFalla), del lado de la pantalla y saliendo
 *  de atras de la placa, pero en BLANCO sobre ROJO OSCURO con el canto rojo. `run.derribadoTag` ({ n, t, nombre }, reloj de
 *  pared) lo arma systems/squad.js startRelevo junto con la explosion del icono. */
const DERRIBADO_TAG = { DURA: 3.2, SALE: 0.2, FONDO: '#4a0f0bf0', LETRA: '#fff3ee' };
function tagDerribado(n, cy, x, w, der) {
  const a = run.derribadoTag;
  if (!a || a.n !== n) return;
  const D = DERRIBADO_TAG, vida = performance.now() / 1000 - a.t, resto = D.DURA - vida;
  if (vida < 0 || resto < -D.SALE) return;
  const u = Math.max(0, Math.min(1, Math.min(vida, resto + D.SALE) / D.SALE)), e = 1 - Math.pow(1 - u, 3);
  const txt = T('sq_derribado', { c: a.nombre || '' });
  ctx.save();
  ctx.font = labelFont(3.8); ctx.letterSpacing = '0.2px';   // (19/12: OtflagSans ya es gruesa; con el contorno encima las letras se pegaban)
  const tw = Math.ceil(ctx.measureText(txt).width) + 4, hh = 6;
  const borde = der ? x : x + w;
  const xt = der ? Math.round(borde - tw - 1 + (1 - e) * TAG_DESLIZA) : Math.round(borde + 1 - (1 - e) * TAG_DESLIZA);
  const yt = Math.round(cy + 0.5 - hh / 2);
  ctx.globalAlpha *= e;
  if (e >= 1) anota('tag', xt, yt, tw, hh);
  if (conChapa('ESCUADRILLA')) { etiquetaA(txt, cy, borde, tw, e, D.LETRA, false, D.FONDO); ctx.restore(); return; }
  fondoLengueta(xt, yt, tw, hh, MUERTE_ROJO, der, D.FONDO);
  ctx.textAlign = 'center'; ctx.fillStyle = D.LETRA; ctx.strokeStyle = D.LETRA; ctx.lineWidth = 0.32; ctx.lineJoin = 'round';
  ctx.fillText(txt, xt + tw / 2, yt + hh - 1.4);
  ctx.restore();
}

/** EL CAIDO EXPLOTA EN LA PLACA (6/12): `run.pipBoom` ({ n, t } en reloj de pared, lo arma systems/squad.js startRelevo
 *  con su sonido). Un destello blanco, una bola de fuego que se abre y se apaga en humo, y esquirlas que saltan y caen. */
export const PIP_BOOM = 1.1;
function boomPip(n, cx, cy) {
  const b = run.pipBoom;
  if (!b || b.n !== n) return;
  const u = (performance.now() / 1000 - b.t) / PIP_BOOM;
  if (u < 0 || u > 1) return;
  ctx.save();
  if (u < 0.12) { ctx.globalAlpha = 1 - u / 0.12; ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - 4, cy - 4, 9, 9); }
  const r = 1.5 + 4.5 * Math.sqrt(u);
  ctx.globalAlpha = Math.max(0, 1 - u * 1.2);
  ctx.fillStyle = u < 0.3 ? '#ffe08a' : u < 0.55 ? '#ff8a2a' : '#5b5550';
  ctx.beginPath(); ctx.arc(cx + 0.5, cy + 0.5 - u * 2, r, 0, Math.PI * 2); ctx.fill();
  if (u < 0.5) { ctx.fillStyle = '#ff4a1a'; ctx.beginPath(); ctx.arc(cx + 0.5, cy + 0.5 - u * 2, r * 0.55, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = Math.max(0, 1 - u * 1.3); ctx.fillStyle = u < 0.35 ? '#ffd27a' : '#ff6a2a';
  for (let k = 0; k < 8; k++) {
    const ang = k * 0.785 + n * 0.5, d = 2 + u * 11;
    ctx.fillRect(Math.round(cx + 0.5 + Math.cos(ang) * d), Math.round(cy + 0.5 + Math.sin(ang) * d * 0.7 + u * u * 6), 1, 1);
  }
  ctx.restore();
}

/** LA COLUMNA DEL ESCUADRON (13/12, el autor via DEMO: "la lista de aviones VERTICAL a la izquierda, apilada arriba de la cara
 *  del piloto; que no la tape ningun cartel que suba de abajo; el avion actual con una flechita desde afuera"). Despues, el
 *  mismo dia ("no hace falta tan ancha; sacale el nombre de arriba, ya esta abajo de la cara; el que vuela siempre ABAJO,
 *  pegado a la cara, y los demas para arriba; los perdidos al final"): del ancho del avioncito, sin rotulo, de abajo para
 *  arriba — el que vuela, los que esperan en el orden de la fila, los del taller y arriba de todo los caidos. Su pie queda
 *  arriba de la placa del modelo y de lo que sube de atras de ella (drawPirueta, hasta 16 de alto), asi que nada de abajo la
 *  pisa. En cabina la cara va a la derecha y la columna con ella, contra su borde derecho. */
/** EL INDICATIVO DE LA ESCUADRILLA, DIBUJADO (17/12, el autor via DEMO: "sacar los nombres largos — HALCÓN 2 … — de las filas y
 *  las lenguetas; arriba de la columna un iconito con el dibujo del indicativo, y en cada fila solo su NUMERO"). Los indicativos
 *  del juego: HALCON (los modos sueltos, core/squad.js callsign), CAUQUEN (la campaña: Condor la llama "Escuadrilla CAUQUEN", y
 *  es el de los numerales sin nombre, systems/squad.js pilotName), y en el libro ZONDA (los A-4C del Invincible), PERRO y GATO
 *  (los Dagger del r4) y LIBRA (el Learjet guia). Las salidas del libro con matricula (3-A-202, C-225…) no tienen: sin icono.
 *  9 × 7, '#' lleno. */
const INDICATIVOS = {
  halcon: ['#.......#', '##.....##', '.##.#.##.', '..#####..', '...###...', '....#....', '...#.#...'],
  cauquen: ['......##.', '.....####', '.....##..', '.#####...', '#######..', '.#####...', '..#..#...'],
  zonda: ['.######..', '.......#.', '#######..', '.........', '.#######.', '........#', '..#####..'],
  perro: ['.......##', '#......##', '.#######.', '.#######.', '.##...##.', '.#.....#.', '.#.....#.'],
  gato: ['.#.#.....', '.###....#', '.###....#', '..######.', '..######.', '..#....#.', '..#....#.'],
  libra: ['....#....', '#########', '#...#...#', '#...#...#', '##..#..##', '....#....', '..#####..'],
};
function indicativoDe(i) {
  const ch = String(planeName(i) || ''), pil = String(pilotName(i) || '');
  for (const [k, re] of [['zonda', /^ZONDA\b/], ['perro', /^PERRO\b/], ['gato', /^GATO\b/], ['libra', /^LIBRA\b/]]) if (re.test(ch)) return k;
  if (/^HALCÓN \d+$/.test(pil)) return 'halcon';
  if (/^CAUQUÉN \d+$/.test(pil) || (rosterActive() && !planeName(i))) return 'cauquen';
  return null;
}
function bitmap(x, y, filas, col) {
  filas.forEach((f, r) => { for (let c = 0; c < f.length; c++) if (f[c] === '#') px(x + c, y + r, 1, 1, col); });
}
// LOS NUMEROS DE LAS FILAS, en pixeles de 3 × 5 (a este tamaño una letra de verdad se empasta)
const DIG3 = ['####.##.##.####', '.#.##..#..#.###', '###..#####..###', '###..#.##..####', '#.##.####..#..#', '####..###..####',
  '####..####.####', '###..#..#.#..#.', '####.#####.####', '####.####..####'];
const NUM_ALFA = 0.75;
const DIG_ALTO = [[0], [1, 2], [3], [4, 5], [6]];   // fila del 3×5 -> filas del de 7
function numeroEn(cx, cy, n, col) {
  const d = DIG3[n % 10], x0 = Math.round(cx - 1.5), y0 = Math.round(cy - 3.5);
  // (17/12, el autor: "muy grandes, tapan el avion… del lado izquierdo, mas chicos, que no tapen el avion"): al costado
  // izquierdo del avion, en su color y a media luz; la columna se ensancho (SQ_NUM) para que no lo pise
  ctx.save(); ctx.globalAlpha *= NUM_ALFA;
  // 7 de alto, del alto del avion: el digito de 3×5 con la fila de arriba y la de abajo del medio dobladas
  for (let k = 0; k < 15; k++) if (d[k] === '#') { const f = (k / 3) | 0; for (const y of DIG_ALTO[f]) px(x0 + (k % 3), y0 + y, 1, 1, col); }
  ctx.restore();
}
// (17/12, el autor via DEMO: "agrandá hasta que el alto del texto sea el mismo que el del avion" y "los numeros pegados al borde"):
// el avion es de pixeles de 5 de alto, como los numeros (AVION_FILA, 9 × 5, delta con la nariz a la derecha); la fila es: 2 de
// aire, el numero (3), 2, el avion (9), 2
// (17/12, el autor via DEMO: "o achicamos CON FALLAS o agrandamos cada avion para que tengan el mismo alto"): las lenguetas
// quedan como estan (6 de alto en pantalla) y cada fila crece a 9 de la columna —a SQ_K, 6 en pantalla, el alto de una
// lengueta—; el avion y el numero, a 7 de alto. La fila: 2 de aire, el numero (3), 2, el avion (11), 2
const SQ_AZUL = '#5ab4ff';
/** EL QUE SE REPARA POR FALLAS (20/12, el autor via DEMO: "con fallas los aviones pueden ser de color rojo oscuro mientras se reparan ?";
 *  despues: "no se nota el tiempo qe tarda"): el avion y su numero en ROJO OSCURO —averiado, no el rojo de peligro (P.warn)— y lo reparado
 *  le vuelve AZUL desde la cola hacia la nariz, al ritmo del taller (BASE_T): lleno = listo. `TALLER_RELOJ`: el relojito encima, o no. */
const TALLER_ROJO = '#8a2c26';
const TALLER_RELOJ = false;
const AVION_FILA = ['....##.....', '##..###....', '##.#####...', '###########', '##.#####...', '##..###....', '....##.....'];
const SQ_NUM = 7, SQ_VPASO = 9, SQ_W = 20;   // (17/12: SQ_NUM, la franja del numero a la izquierda del avion)   // (8: el reloj del taller de uno no pisa al de al lado; 13/12: 13 de ancho, por el Skyhawk)
/** EN LA CABINA la columna se apoya arriba de la placa de la pirueta, al costado del piloto; si no entra hasta el techo de la
 *  pantalla, las filas se aprietan (SQ_VPASO_MIN). */
const SQ_VPASO_MIN = 7, SQ_IND_H = 10;
/** LA ESCUADRILLA, EN EL BORDE IZQUIERDO Y FIJA (18/12, aprobada por el autor el 19/12 via DEMO): debajo de la pila del radar, a
 *  paso lleno. Lo mas bajo de la pila en el peor caso (el radar y los dos lugares de misiles) termina en 41; los Mirage del Peru,
 *  justo ARRIBA del halcon, en 55. Abajo, con 8 aviones, apoya sobre la placa del nombre (129): 70 + 56 = 126. (La cabina tiene
 *  su tablero: ahi sigue al costado del piloto.) */
const SQ_TOP_A = 70;
const anchoContador = c => { ctx.font = 'bold 9px monospace'; const nw = ctx.measureText(c.n + '/' + c.de).width; ctx.font = F_ROT; return Math.max(46, Math.ceil(4 + ctx.measureText(c.rot).width + 6 + nw + 4)); };   // B: debajo de lo mas bajo de la derecha (puntos 17–26 + AMENAZA 28–37 en el CICLO) y su aire
let sqPaso = SQ_VPASO;
/** LA COLUMNA, A LA MITAD (17/12, el autor via DEMO: "EXTREMADAMENTE GRANDE — hacelo LA MITAD MAS CHICO TODO", salvo las
 *  lenguetas de estado, que quedan como estaban): se dibuja igual que antes pero con la escala SQ_K, anclada al pie izquierdo
 *  de la columna. Cada unidad de diseño son 3 px del buffer: con 2/3 cada pixel cae en 2 px enteros (nitido); con 1/2, en 1,5. */
const SQ_K = 2 / 3;
function cajaSquad() {
  if (!enCabina()) {
    sqPaso = SQ_VPASO;
    const n = avionesEnPlaca(), ax = MARGEN, ay = SQ_TOP_A, y = ay + SQ_IND_H;
    return { ax, ay, x: ax, y, w: SQ_W, h: n * sqPaso + 2, k: SQ_K };
  }
  // (17/12, el autor via DEMO: "las piruetas tapan mis aviones… hay que subir mas la escuadrilla, que no tapen"): el pie de la
  // columna va arriba de lo mas alto que sube la placa de la pirueta (drawPirueta, PIRU_ALTO), no pegado a la del avion
  const n = avionesEnPlaca(), pie = PIL_Y() - 8 - PIRU_ALTO - 2, k = SQ_K;
  // (19/12: en la cabina la columna va a la DERECHA: su techo es el de la pantalla, no lo que baja la columna de las alarmas, que esta
  // del otro lado — con las placas de afuera apretaba las filas)
  const lugar = (pie - (MARGEN + ALERTA_H + AIRE)) / k - SQ_IND_H - 2;   // lo que queda para las filas (en unidades de la columna)
  sqPaso = Math.max(SQ_VPASO_MIN, Math.min(SQ_VPASO, Math.floor((lugar - (run.peruHud ? 3 : 0)) / (n + (run.peruHud ? 2 : 0)))));   // (17/12: y las dos filas del PERU)
  const h = n * sqPaso + 2;
  const ax = enCabina() ? PIL_X() + PILOTO.lado : PIL_X();   // el canto de la columna pegado al costado de la pantalla
  return { ax, ay: pie, x: enCabina() ? ax - SQ_W : ax, y: pie - h, w: SQ_W, h, k };
}
// (17/12) la columna se anota SIEMPRE en su zona, la llame quien la llame (render/squad.js la dibuja en el relevo)
export function drawSquadPips() {
  if (!enCabina()) return enZona('squad', squadPips);
  const c = cajaSquad();
  return enZona('squad', () => enPanel('squad', c.ax - c.w * c.k, c.ay - (c.h + 10) * c.k, (c.w + 5) * c.k, (c.h + 10) * c.k, squadPips, null, false));
}
function squadPips() {
  anotaFallas();
  if (conChapa('ESCUADRILLA')) { if (avionA) prestaAlta(avionA); columnaA(); return; }   // (el relevo la dibuja sin pasar por drawHUD)
  // QUIEN VUELA Y QUIEN CAYO SALEN DE LA FILA (core/squad.js), no de la cuenta de vidas
  const manda = alMando(run);
  const vivos = filaOk(run) ? run.orden : filaDeVidas(run.squad, run.lives);
  const { ax, ay, x, y, w, h, k: K } = cajaSquad(), der = enCabina();
  const n = avionesEnPlaca();
  const enBase = i => (run.enBase || []).some(b => b.n === i);
  // EL ORDEN ES FIJO (17/12, el autor via DEMO: "al despegar las filas se reordenan — no tiene sentido"): 1 arriba … N abajo,
  // desde la pista y toda la salida. Reparar, caer o el relevo no mueven filas: se mueve la flecha del que vuela
  const orden = [...Array(n).keys()].reverse();
  const cx = x + 12.5, xNum = x + 3.5;   // el centro del avion y el del numero
  ctx.save(); ctx.translate(ax, ay); ctx.scale(K, K); ctx.translate(-ax, -ay); placaK = { ax, ay, k: K };
  plate(x, y, w, h);
  orden.forEach((i, k) => {
    const pend = (run.fallasAlerta || []).some(q => q.n === i && run.t < q.t);   // se va al taller pero su golpe no sono todavia
    const cy = y + h - 1 - sqPaso / 2 - k * sqPaso, down = !vivos.includes(i) && !pend && !enBase(i);
    const base = pend ? null : (run.enBase || []).find(b => b.n === i);
    // CUATRO ESTADOS (19/12, el autor via DEMO: "disponible, actual, reparacion o reparando, y derribado"): DISPONIBLE azul, ACTUAL ambar con
    // la flecha, REPARANDO claro con el reloj y el martillito (en cola: el reloj vacio, sin martillito), DERRIBADO la calavera gris. Un avion
    // con fallas que espera en la fila se ve disponible
    const repara = base && !base.cola, fRep = repara ? Math.max(0, Math.min(1, 1 - base.t / BASE_T)) : 0;
    const colAv = repara ? TALLER_ROJO : base ? P.foam : down ? CAIDO.GRIS : i === manda ? P.accent : SQ_AZUL;
    if (!down) bitmap(x + 7, Math.round(cy - 3.5), AVION_FILA, colAv);
    // lo ya reparado, en azul: columnas del dibujo desde la cola (izquierda) hasta donde va el taller
    if (repara && fRep > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x + 7, cy - 4, Math.round(AVION_FILA[0].length * fRep), 8); ctx.clip(); bitmap(x + 7, Math.round(cy - 3.5), AVION_FILA, SQ_AZUL); ctx.restore(); }
    // EL NUMERO NO SE VA NUNCA (17/12, el autor via DEMO): el estado le cambia el color, no lo esconde
    ctx.save(); if (down) ctx.globalAlpha *= CAIDO.ALFA / NUM_ALFA;   // (el del caido, tan apagado como su calavera)
    numeroEn(xNum, cy, i + 1, colAv); ctx.restore();
    if (down && !(run.fallasAlerta || []).some(q => q.n === i)) marcaCaido(x, cy, (run.pipBoom && run.pipBoom.n === i) ? (performance.now() / 1000 - run.pipBoom.t) / PIP_BOOM : 9);
    // EL QUE VUELA, CON UNA FLECHA DESDE AFUERA, la punta contra la placa
    if (i === manda) {
      const xp = der ? x + w : x - 1, s = der ? 1 : -1;
      for (let c = 0; c < 4; c++) px(xp + c * s, cy - c, 1, 1 + 2 * c, P.accent);
    }
    if (base && (base.cola || TALLER_RELOJ)) relojTaller(cx, cy, base.cola ? 0 : fRep, null, true);
    boomPip(i, cx, cy);
  });
  // EL INDICATIVO, arriba de la columna (17/12): una plaquita del ancho de la columna con su dibujo
  const ind = indicativoDe(manda);
  if (ind) { plate(x, y - 10, w, 9); bitmap(Math.round(x + w / 2 - 4.5), y - 9, INDICATIVOS[ind], P.acento); }
  filasPeru(x, ind ? y - 10 : y, w);
  ctx.restore(); placaK = null;
  // LAS LENGUETAS, A SU TAMAÑO DE SIEMPRE, desde la fila achicada (el canto de la placa y la altura, llevados a la pantalla)
  const xs = ax + (x - ax) * K, ws = w * K;
  // las filas ahora son mas bajas que una lengueta (6): dos vecinas con lengueta a la vez se correrian una sobre la otra —
  // de arriba para abajo, cada una baja lo justo para no pisar a la de arriba (TAG_PASO)
  // EL MARTILLITO de cada avion que se esta reparando, y las lenguetas corridas hacia la pantalla lo que el ocupa
  const s = der ? -1 : 1, hayMart = orden.some(enTaller), dtM = martT < 0 || run.t < martT ? 1 : run.t - martT; martT = run.t;
  martLugar = Math.max(0, Math.min(1, martLugar + (hayMart ? dtM : -dtM) / FALLA_ALERTA.SALE));
  orden.forEach((i, k) => { if (enTaller(i)) martillo(der ? xs : xs + ws, ay + (y + h - 1 - sqPaso / 2 - k * sqPaso - ay) * K, s); });
  const xt = xs + s * Math.round(MART.LUGAR * martLugar);
  let ult = -Infinity;
  orden.map((i, k) => [i, k]).reverse().forEach(([i, k]) => {   // (de arriba —el 1— para abajo)
    const cy0 = ay + (y + h - 1 - sqPaso / 2 - k * sqPaso - ay) * K;
    if (!tagActiva(i)) return;
    const cy = Math.max(cy0, ult + TAG_PASO); ult = cy;
    tagFalla(i, cy, xt, ws, der); tagDerribado(i, cy, xt, ws, der); tagAviso(i, cy, xt, ws, der);
  });
}
const TAG_PASO = 6;   // (17/12: el alto de una lengueta y de una fila: vecinas, quedan pegadas y cada una en su fila)
/** LOS MIRAGE DEL PERU EN LA COLUMNA (17/12, el autor via DEMO: "mostrar los dos Mirage, su salud y el tiempo de defensa que
 *  queda"): dos filas mas, en su propia placa ARRIBA de la columna (y de su indicativo), con la gramatica de las filas — el
 *  avioncito, de color segun su salud (celeste sano, ambar tocado, rojo parpadeando grave, la calavera gris caido) — y en
 *  vez del numero la banderita del Peru. El tiempo que queda es el reloj de anillo del taller, celeste, que se vacia.
 *  `yPie`: donde apoya (el canto de arriba de la columna). En unidades de la columna (ya escalada). */
const PERU_COL = '#9fd8ff';
const PERU_BANDERA = ['#.#', '#.#', '#.#', '#.#', '#.#', '#.#', '#.#'];   // (7 de alto, como AVION_FILA)
function filasPeru(x, yPie, w) {
  const h = run.peruHud;
  if (!h) return;
  const alto = 2 * sqPaso + 2, y = yPie - 1 - alto;
  plate(x, y, w, alto);
  h.mir.forEach((m, k) => {
    const cy = y + 1 + sqPaso / 2 + k * sqPaso;
    const col = !m.vivo ? '#3a4750' : m.golpe && Math.sin(run.t * 40) > 0 ? '#ffffff' : m.hp > 0.6 ? PERU_COL : m.hp > 0.3 ? '#e0a83a'
      : (Math.sin(run.t * 8) > -0.2 ? '#e0503a' : '#7a2c22');
    if (m.vivo) bitmap(x + 7, Math.round(cy - 3.5), AVION_FILA, col);
    // la banderita: rojo-blanco-rojo, a la izquierda como el numero
    ctx.save(); if (!m.vivo) ctx.globalAlpha *= CAIDO.ALFA;
    bitmap(x + 2, Math.round(cy - 3.5), PERU_BANDERA, m.vivo ? '#d03030' : CAIDO.GRIS); ctx.restore();
    if (m.vivo) for (let r = 0; r < 7; r++) px(x + 3, Math.round(cy - 3.5) + r, 1, 1, '#f0f0f0');
    if (m.vivo) relojTaller(x + 12.5, cy, h.queda, PERU_COL);
    else marcaCaido(x, cy, 9);
  });
}
/** Sin escuadrilla (un solo avion) la columna no se dibuja: los Mirage van solos, en su lugar. */
export function drawPeruSolo() {
  if (!run.peruHud) return;
  if (conChapa('ESCUADRILLA')) { if (avionA) prestaAlta(avionA); filasPeruA(SQ_TOP_A + (SQ_IND_H + avionesEnPlaca() * SQ_VPASO + 2) * SQ_K); return; }
  const { ax, ay, x, y, w, h, k: K } = cajaSquad();
  ctx.save(); ctx.translate(ax, ay); ctx.scale(K, K); ctx.translate(-ax, -ay); placaK = { ax, ay, k: K };   // (18/12: la caja anotada, a escala)
  filasPeru(x, y + h, w);
  ctx.restore(); placaK = null;
}
/** ¿Esta fila tiene una lengueta a la vista? (las mismas ventanas que tagFalla / tagDerribado / tagAviso) */
function tagActiva(n) {
  const a = (run.fallasAlerta || []).find(q => q.n === n);
  if (a && run.t - a.t >= 0 && run.t - a.t < duraFallaAlerta(a)) return true;
  const ahora = performance.now() / 1000, d = run.derribadoTag;
  if (d && d.n === n && ahora - d.t >= 0 && ahora - d.t < DERRIBADO_TAG.DURA + DERRIBADO_TAG.SALE) return true;
  return (run.tagsAvion || []).some(q => q.n === n && ahora - q.t < TAG_AVISO.DURA + TAG_AVISO.SALE);
}

/** NIVEL DE ALERTA — cuantos te estan buscando (PLAN_ESTRELLAS_BUSQUEDA §7).
 *
 *  VIVE DEBAJO DEL ESCUADRON Y CON SU MISMO ANCHO, por pedido del autor, y la ubicacion dice algo:
 *  la esquina de arriba a la izquierda es QUIEN VUELA — cuantos quedan y quien manda. Cuantos te
 *  buscan es la otra mitad de la misma pregunta, y leerlas juntas es leer la corrida.
 *
 *  SIN UNA PALABRA (playtest 11/9): un RADAR y cuatro BALIZAS. Los numeros de antes pedian leer un
 *  rotulo para saber que contaban; una baliza encendida dice "alarma" antes de que el ojo llegue a
 *  pensarlo. Y se portan como las estrellas de GTA, que es la analogia de la que nacio el item:
 *    · las que no tenes estan APAGADAS pero a la vista: se ve cuantas pueden venir todavia (con
 *      alguna encendida; con todas apagadas se esconden detras del radar, ver drawAlerta);
 *    · la que acabas de ganar DESTELLA un rato, con rayos: el flanco se ve, no solo se oye;
 *    · mientras estas ESCONDIDO parpadea la de arriba —la que el reloj esta descontando y se va a
 *      apagar—, cada vez mas rapido al final; las de abajo quedan quietas, siguen ganadas;
 *    · todas quietas quiere decir que te estan viendo.
 *  El radar dice lo mismo desde el otro lado: con tu contacto parpadeando rapido y encendido, te
 *  tienen; con el eco lento y apagado, te buscan donde estabas.
 *
 *  Y DEBAJO CORRE EL RELOJ DEL ESCONDITE, que es lo que vuelve la mecanica jugable: si sostener el
 *  rasante veinte segundos baja un nivel, el jugador tiene que VER esos veinte segundos correr. El
 *  parpadeo dice QUE esta pasando; el reloj, CUANTO falta. Sin el, esconderse es fe. */
export const ALERTA_H = 15;

// EL RADAR: una pantalla redonda de 9x9 con su barrido. El aro va por tramos de fila,
// [fila, desde, hasta], porque a este tamaño un circulo calculado sale chanfleado y se lee cuadrado.
const RADAR_ARO = [[0, 3, 5], [1, 1, 2], [1, 6, 7], [2, 1, 1], [2, 7, 7], [3, 0, 0], [3, 8, 8],
  [4, 0, 0], [4, 8, 8], [5, 0, 0], [5, 8, 8], [6, 1, 1], [6, 7, 7], [7, 1, 2], [7, 6, 7], [8, 3, 5]];
const RADAR_GIRO = 4.2;   // rad/s del barrido: una vuelta cada segundo y medio
// EL BARRIDO ES EL ESTADO, NO UN ADORNO (pedido del autor, 25/9/2026). Antes giraba SIEMPRE, y una
// antena dando vueltas donde no hay antena no significa nada. Ahora el icono dice de una sola
// mirada si hay sistema o no, y lo dice de las dos maneras a la vez —color y movimiento—:
//   FUERA del horizonte     gris (RADAR_GRIS) y QUIETO: no hay radar. Una pantalla apagada.
//   DENTRO de la zona       verde apagado (OPACO) y GIRANDO: esta activo, buscando — todavia no a vos.
//   TE ESTAN BUSCANDO       verde vivo (VERDE) y girando, con tu contacto encendido.
// Los tonos viven en data/palette.js, compartidos con la red de radar en el aire (render/world.js).
// LAS ONDITAS: el pulso que sale del centro, en tres radios, por tramos de fila como el aro. El
// cuarto paso del ciclo no dibuja nada — la onda llega al aro y se pierde en el. Se van con el
// barrido cuando el radar no existe: son la misma idea contada dos veces.
const RADAR_ONDAS = [
  [[3, 3, 5], [4, 3, 3], [4, 5, 5], [5, 3, 5]],
  [[2, 3, 5], [3, 2, 2], [3, 6, 6], [4, 2, 2], [4, 6, 6], [5, 2, 2], [5, 6, 6], [6, 3, 5]],
  [[1, 3, 5], [2, 2, 2], [2, 6, 6], [3, 1, 1], [3, 7, 7], [4, 1, 1], [4, 7, 7], [5, 1, 1], [5, 7, 7], [6, 2, 2], [6, 6, 6], [7, 3, 5]],
];

function radarAlerta(x, y, visto, activo, fuera, fuerte, azul) {
  // `fuerte` es el medio latido encendido del anuncio de entrada (ver drawAlerta): la pantalla
  // pega el mismo salto a verde vivo que el rotulo, en fase con el. Se pasa el BOOLEANO y no el
  // reloj para que el latido sea UNO solo — dos senos calculados por separado se despegan.
  const V = azul ? RADAR_AZUL : fuera ? RADAR_GRIS : activo || fuerte ? RADAR_VERDE : RADAR_OPACO;
  const cx = x + 4, cy = y + 4;
  for (const [f, a, b] of RADAR_ARO) px(x + a, y + f, b - a + 1, 1, V.aro);
  if (fuera) {
    // LA PANTALLA APAGADA: una cruz quieta en lugar del barrido. Sin esto el aro solo se lee como
    // un circulito, y lo que tiene que leerse es "esto es un radar, y no esta prendido".
    px(x + 1, cy, 7, 1, V.lejos); px(cx, y + 1, 1, 7, V.lejos);
  } else {
    const onda = RADAR_ONDAS[Math.floor(run.t * 3.2) % (RADAR_ONDAS.length + 1)];
    if (onda) for (const [f, a, b] of onda) px(x + a, y + f, b - a + 1, 1, V.onda);
    const ang = run.t * RADAR_GIRO;
    const rayo = (d, r0, col) => {
      for (let r = r0; r <= 3; r++) px(cx + Math.round(Math.cos(ang + d) * r), cy + Math.round(Math.sin(ang + d) * r), 1, 1, col);
    };
    // la estela primero y la punta despues: donde caen en el mismo pixel, gana la punta
    rayo(-0.9, 2, V.lejos); rayo(-0.45, 2, V.cerca); rayo(0, 1, V.punta);
  }
  px(cx, cy, 1, 1, V.eje);
  // EL CONTACTO SOS VOS, y es ROJO (pedido del autor, 26/9/2026): "cuando tiene alarma meter un
  // puntito rojo parpadeante dentro del radar mientras el radar se mantiene en verde girando". Era
  // verde blanquecino, o sea del color de la pantalla, y se leia como parte del barrido en vez de
  // como lo que es — una cosa ajena adentro del radar. Rojo sobre verde es la unica combinacion de
  // este HUD que no se puede confundir con nada, y es el mismo rojo de la barra de abajo.
  //
  // PARPADEA SIEMPRE, pero no igual. Mientras te ven, rapido y encendido: te tienen. Escondido,
  // lento y apagado: es el eco viejo de donde te vieron por ultima vez. A nivel cero no hay
  // contacto — nadie te busca, no hay eco que marcar— y la pantalla queda verde girando sola.
  const on = visto ? Math.floor(run.t * 8) % 2 === 0 : Math.floor(run.t * 2.5) % 2 === 0;
  // CON LAS CHAPITAS EN EL AIRE el contacto no esta: se lo comio la mancha (ver chapitasRadar)
  if (activo && on && !(run.chapitasOnda > 0)) px(x + 6, y + 2, 1, 1, visto ? P.warn : '#7d2f1e');
}

// EL RADAR PROPIO EN EL TABLERO (15/10): la MISMA pantallita del radar de arriba a la izquierda —el
// mismo aro, el mismo barrido—, en AZUL y con TU AVION en el medio, porque este radar es tuyo y no
// el que te busca. APAGADO: gris, quieto, sin barrido (el efecto de pantalla apagada). PRENDIDO: titila
// y el barrido gira POR ENCIMA de la silueta, como gira el verde. Se prende a mano, con [Y].
// Con el blanco marcado, su eco titila arriba (hacia adelante). La carga es la rayita de abajo.
const RADAR_AZUL = { aro: '#3a7fc4', onda: '#24548a', lejos: '#1d4470', cerca: '#3f8fe0', punta: '#a8d8ff', eje: '#6fb6ff' };
const RADAR_AZUL_BAJO = { aro: '#2c6299', onda: '#1c406a', lejos: '#173658', cerca: '#2f6cab', punta: '#7fb6e6', eje: '#4f8fcc' };
function radarPropio(x, y) {
  plate(x, y, RADAR_W, ALERTA_H);
  const on = radarP.on, late = Math.floor(performance.now() / 250) % 2 === 0;
  const V = !on ? RADAR_GRIS : late ? RADAR_AZUL : RADAR_AZUL_BAJO;
  const ox = x + 3, oy = y + 3, cx = ox + 4, cy = oy + 4;
  for (const [f, a, b] of RADAR_ARO) px(ox + a, oy + f, b - a + 1, 1, V.aro);
  // TU AVION, visto desde arriba y apuntando hacia adelante: la nariz, las alas y la cola
  const av = !on ? '#46545e' : late ? '#d8ecff' : '#9cc4ea';
  px(cx, cy - 2, 1, 1, av); px(cx, cy - 1, 1, 3, av); px(cx - 2, cy, 5, 1, av); px(cx - 1, cy + 2, 3, 1, av);
  if (on) {
    // EL BARRIDO, ENCIMA del avion
    const ang = performance.now() / 1000 * RADAR_GIRO * 1.6;
    const rayo = (d, r0, col) => {
      for (let r = r0; r <= 3; r++) px(cx + Math.round(Math.cos(ang + d) * r), cy + Math.round(Math.sin(ang + d) * r), 1, 1, col);
    };
    rayo(-0.9, 1, V.lejos); rayo(-0.45, 1, V.cerca); rayo(0, 1, V.punta);
  }
  // EL ECO del blanco: arriba, titilando mientras dure la marca
  if (radarP.marcaT > 0 && Math.floor(performance.now() / 180) % 2 === 0) px(cx + 1, oy + 1, 1, 1, '#ffffff');
  // LA CARGA: una rayita en el canto de abajo de la placa
  const bw = RADAR_W - 4;
  px(x + 2, y + ALERTA_H - 2, bw, 1, '#1b2329');
  px(x + 2, y + ALERTA_H - 2, Math.round(bw * radarP.carga), 1, radarP.carga < 0.15 ? P.warn : on ? '#6fb6ff' : '#46545e');
  // prendido, el borde titila con la pantalla (y en rojo si se esta quedando sin carga)
  if (on && late) bordePlaca(x, y, RADAR_W, ALERTA_H, radarP.carga < 0.25 ? P.warn : '#5ab4ff');
}

/** EL RADAR PROPIO COMO RELOJ DE LA FILA (23/11): la pantalla redonda del radar —tres anillos, la cruz, el barrido que
 *  gira con su estela— en AZUL, con el avioncito de la placa del piloto en el medio; apagado, gris y quieto. El eco del
 *  blanco titila arriba, la carga es la rayita de abajo, y prendido el borde late (rojo si se queda sin carga). */
function radarReloj(x, y) {
  if (SU) { SU.radar = true; placaSu(x); return; }
  alTablero(x, y, () => {
    plate(x, y, CUADRO, CUADRO);
    const on = radarP.on, late = Math.floor(performance.now() / 250) % 2 === 0;
    const V = !on ? RADAR_GRIS : late ? RADAR_AZUL : RADAR_AZUL_BAJO;
    // (23/11, el autor: "descentrado el avion y el circulo, y sobra espacio"): el centro es el del CUADRO en los dos ejes
    // y la pantalla llena la placa (el anillo de la carga queda a ~1 px del borde). Antes R 7 y el centro medio px arriba.
    const cx = x + CUADRO / 2, cy = y + CUADRO / 2, R = 9.4;
    ctx.save();
    ctx.fillStyle = on ? 'rgba(10, 26, 46, 0.9)' : 'rgba(14, 18, 22, 0.9)';
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = V.aro; ctx.lineWidth = 0.7;
    for (const k of [1, 0.66, 0.33]) { ctx.globalAlpha = k === 1 ? 1 : 0.55; ctx.beginPath(); ctx.arc(cx, cy, R * k, 0, Math.PI * 2); ctx.stroke(); }
    ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke();
    ctx.globalAlpha = 1;
    if (on) {
      const ang = performance.now() / 1000 * RADAR_GIRO * 1.6;
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = V.cerca; ctx.globalAlpha = 0.35 * (1 - i / 10);
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R - 0.5, ang - (i + 1) * 0.08, ang - i * 0.08); ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 1; ctx.strokeStyle = V.punta; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * (R - 0.5), cy + Math.sin(ang) * (R - 0.5)); ctx.stroke();
    }
    ctx.restore();
    // LA FALLA (26/11): la pantalla cruzada y el aro en naranja, titilando, hasta que recargue entero (`radarP.fallo`)
    const falla = radarP.fallo && !on;
    if (falla && late) {
      ctx.save(); ctx.strokeStyle = RADAR_FALLA_COL; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
      const d = R * 0.62; ctx.beginPath(); ctx.moveTo(cx - d, cy - d); ctx.lineTo(cx + d, cy + d); ctx.moveTo(cx + d, cy - d); ctx.lineTo(cx - d, cy + d); ctx.stroke();
      ctx.restore();
    }
    // el avioncito: el mismo icono que la placa del avion, arriba del piloto
    // (iconoEn redondea la esquina a pixel entero: con 7×5 su centro cae medio pixel corrido — se lo devuelve al centro)
    { const ox = cx - (Math.round(cx - 3) + 3.5), oy = cy - (Math.round(cy - 2) + 2.5);
      ctx.save(); ctx.translate(ox, oy); iconoEn(cx, cy, 'avion', falla ? RADAR_FALLA_COL : !on ? '#5d6a70' : late ? '#d8ecff' : '#9cc4ea'); ctx.restore(); }
    // el eco del blanco, arriba, titilando mientras dure la marca. EL BLANCO DEL EXOCET YA UBICADO (23/11, el autor: "debe
    // marcar ahi el objetivo en rojo"): un punto ROJO que late y se queda, prendido o apagado el radar
    if (run.soloExocet && run.exoUbicado) {
      const lat = 0.6 + 0.4 * Math.sin(performance.now() / 160);
      ctx.save(); ctx.globalAlpha = lat; ctx.fillStyle = '#ff3b2a'; ctx.beginPath(); ctx.arc(cx, cy - R + 2.6, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = lat * 0.5; ctx.strokeStyle = '#ff3b2a'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.arc(cx, cy - R + 2.6, 2.6, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    } else if (radarP.marcaT > 0 && Math.floor(performance.now() / 180) % 2 === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - 0.6, cy - R + 1.5, 1.2, 1.2); }
    // LA CARGA, EN UN ANILLO QUE SE LLENA (azul desde el 23/11) alrededor de la pantalla (23/11, el autor: "que se haga efecto de carga
    // con verde, tipo el de la trayectoria de la bomba que lleva el circulo, lo mismo pero en verde"): el aro oscuro de
    // fondo, los gajos llenos desde arriba en sentido horario y la punta mas clara; sin carga, en rojo
    // (23/11: "poner radar azul" — el anillo de la carga en el azul del radar propio, no en verde)
    const SEG = 20, lleno = radarP.carga * SEG, Ra = R + 1.8;
    ctx.save(); ctx.lineWidth = 1.1; ctx.lineCap = 'butt';
    for (let k = 0; k < SEG; k++) {
      const a0 = -Math.PI / 2 + k / SEG * Math.PI * 2 + 0.04, a1 = -Math.PI / 2 + (k + 1) / SEG * Math.PI * 2 - 0.04;
      const f = Math.max(0, Math.min(1, lleno - k));
      ctx.strokeStyle = '#16222e'; ctx.beginPath(); ctx.arc(cx, cy, Ra, a0, a1); ctx.stroke();
      if (f <= 0) continue;
      const punta = k === Math.floor(lleno - 0.001);
      ctx.strokeStyle = falla ? RADAR_FALLA_COL : radarP.carga < 0.15 ? P.warn : !on ? RADAR_AZUL_BAJO.cerca : punta ? RADAR_AZUL.punta : RADAR_AZUL.cerca;
      ctx.beginPath(); ctx.arc(cx, cy, Ra, a0, a0 + (a1 - a0) * f); ctx.stroke();
    }
    ctx.restore();
    if (on && late) bordePlaca(x, y, CUADRO, CUADRO, radarP.carga < 0.25 ? P.warn : '#5ab4ff');
  });
}

// LA MANCHA DE LAS CHAPITAS EN EL RADAR (el autor, 8/10: "en el radar se genera una onda grande
// alrededor del avion, lo que confunde y pareciera que exploto, cuando en realidad esta debajo").
// Desde el contacto —donde estabas— sale un estallido de eco: un destello blanco que llena la
// pantalla, y anillos que crecen MAS ALLA del aro del radar y se apagan. Es lo que veia el operador:
// un blanco que de golpe se vuelve una nube enorme y despues nada. `run.chapitasOnda` va de 1 (recien
// soltadas) a 0 (CHAPITAS.VIDA despues); la escribe systems/chapitas.js.
function chapitasRadar(x, y) {
  const o = run.chapitasOnda || 0;
  if (!(o > 0)) return;
  const cx = x + 6.5, cy = y + 2.5, u = 1 - o;
  ctx.save();
  // el destello: los primeros instantes la pantalla entera se lava
  if (u < 0.12) { ctx.globalAlpha = (0.12 - u) / 0.12 * 0.8; ctx.fillStyle = '#eaf6ff'; ctx.fillRect(x, y, 9, 9); }
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const r = 1 + (u * 3 + i * 0.33) % 1 * 14;          // tres anillos en tanda, de 1 a 15 px
    ctx.globalAlpha = o * (1 - r / 15) * 0.9;
    ctx.strokeStyle = Math.floor(run.t * 14 + i) % 2 ? '#d8eefc' : RADAR_VERDE.punta;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283); ctx.stroke();
  }
  // la nube misma: granos de eco que titilan alrededor de donde estabas
  ctx.globalAlpha = o;
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4 + run.t * 0.7, d = 1 + (i * 7 % 5) * (0.6 + u * 1.6);
    if ((Math.floor(run.t * 18) + i) % 3) px(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d), 1, 1, '#f4fbff');
  }
  ctx.restore();
}


// LA BALIZA: 7x7, una cupula de cinco filas sobre su pie de dos. Tan alta como ancha a proposito:
// con cuatro filas salia un bombin, y lo que la hace BALIZA es la cupula parada. El brillo que la
// cruza es lo que la vuelve GIRATORIA y no un foco: una luz fija es una luz, una que gira es alarma.
const BAL_W = 7;
// EL GRIS DE LO APAGADO: la cupula de una baliza que no tenes y el surco de la barra del
// escondite. Es UNO a proposito (pedido del autor, 11/9): lo que se desconto y lo que no hay
// son la misma cosa — alarma que no suena — y tienen que verse igual.
const BAL_APAGADA = '#3a4750';
const ALERTA_NUEVA_S = 1.6;   // cuanto destella la baliza que se acaba de ganar
const BARRA_POCO = 0.25;      // desde cuanto le queda a la barra del escondite empieza a parpadear
const TITILA_HZ = [4, 12];    // ese parpadeo: al empezar el ultimo cuarto, y justo al apagarse
const CUARTO_S = EST_PERDER_S * BARRA_POCO;   // lo que dura ese cuarto (ver drawAlerta)
// lo minimo que entra: margen, radar, aire, las cuatro con un pixel entre cada una, margen
const ALERTA_MIN_W = 3 + 9 + 3 + BAL_W + (EST_MAX - 1) * (BAL_W + 1) + 3;
const RADAR_W = 3 + 9 + 3;   // la placa del radar solo: margen, radar, margen

function baliza(x, y, modo) {
  const off = modo === 'off';
  const flash = modo === 'nueva' && Math.floor(run.t * 12) % 2 === 0;
  const cup = off ? BAL_APAGADA : flash ? '#fff1e8' : modo === 'baja' ? '#7d2f1e' : P.warn;
  px(x + 2, y, 3, 1, cup);
  px(x + 1, y + 1, 5, 4, cup);
  px(x, y + 5, BAL_W, 1, off ? '#2e3c45' : P.dim);
  px(x + 1, y + 6, 5, 1, off ? '#232e35' : '#55676f');
  if (modo === 'on' || modo === 'nueva') {
    const g = Math.floor(run.t * 10) % 4;               // 3 pasos de brillo y uno escondido detras
    if (g < 3 && !flash) px(x + 2 + g, y + 1, 1, 3, '#ff9a7a');
  }
  if (flash) {                                          // los rayos: la alarma que se acaba de encender
    const r = '#ff8a66';
    px(x + 3, y - 2, 1, 1, r); px(x, y - 1, 1, 1, r); px(x + 6, y - 1, 1, 1, r);
    px(x - 1, y + 2, 1, 1, r); px(x + BAL_W, y + 2, 1, 1, r);
  }
}

// EL FLANCO DE SUBIDA, para el destello. Se mira en el dibujo y no en el sistema porque es un efecto
// de pantalla, no un dato del vuelo — y se mira CADA cuadro, no solo cuando el panel se dibuja: con
// el nivel en cero el panel no esta, y si el flanco se mirara adentro, el 0→1 no se veria nunca.
let alertaN = 0, alertaDe = 0, alertaT = -9;
let alertaK = 0, alertaKT = -1;   // la entrada de las balizas (0 escondidas .. 1 afuera) y su reloj

function vigilaAlerta(n) {
  if (run.t < alertaT) alertaT = -9;                    // corrida nueva: el reloj del vuelo volvio a 0
  if (n > alertaN) { alertaDe = alertaN; alertaT = run.t; }
  alertaN = n;
}

/** Una bandera de 9x6: la argentina celeste-blanca-celeste con el sol; la de ellos, la de INGLATERRA (21/11, el autor:
 *  "la bandera es INGLATERRA, no esa" — la cruz roja de San Jorge sobre blanco, no la Union Jack).
 *  REDIBUJADA (29/11, el autor: "la banderita argentina esta horrible"): era de 8x5 con `px`, que redondea al pixel del
 *  mundo — las franjas salian de 2-1-2, el sol de 2x2 corrido medio pixel y el blanco del sol se comia la franja. Ahora
 *  tres franjas IGUALES de 2 (celeste, blanco, celeste), el sol redondo en el centro exacto, con su aro dorado mas
 *  oscuro, y un marco fino oscuro que la despega de la placa. Al pixel del buffer (medio pixel de mundo). */
function banderita(x, y, b) {
  x = Math.round(x); y = Math.round(y);
  const BW = BANDERA_W, BH = 6;
  ctx.save();
  ctx.fillStyle = '#05080b'; ctx.fillRect(x - 0.5, y - 0.5, BW + 1, BH + 1);   // el marco
  if (b === 'arg') {
    ctx.fillStyle = '#74acdf'; ctx.fillRect(x, y, BW, 2); ctx.fillRect(x, y + 4, BW, 2);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y + 2, BW, 2);
    // EL SOL DE MAYO, en el centro de la franja blanca: el disco dorado y su aro
    ctx.fillStyle = '#f6b40e'; ctx.beginPath(); ctx.arc(x + BW / 2, y + 3, 1.15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b8800a'; ctx.lineWidth = 0.5; ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, BW, BH);
    ctx.fillStyle = '#ce1124'; ctx.fillRect(x, y + 2.5, BW, 1); ctx.fillRect(x + (BW - 1) / 2, y, 1, BH);
  }
  ctx.restore();
}
const BANDERA_W = 9;
/** EL ANCHO DE LA COLUMNA DE ARRIBA A LA IZQUIERDA (13/12, el autor via DEMO: "FUERA DE RADAR mas chico y mas arriba, la
 *  mitad de ancho"): antes la medida la daba la placa del escuadron —con ocho aviones, casi el centro de la pantalla—; desde
 *  que el escuadron bajo a la columna del piloto, la da lo que dice el panel de radar, con su minimo de las balizas. La
 *  misma cuenta que drawAlerta con `w` = ALERTA_MIN_W. */
function anchoColumna(bandera) {
  ctx.font = avisoFont(9);
  const wz = Math.max(ALERTA_MIN_W - RADAR_W + 1, ...['hud_detectando', 'hud_fuera_radar', 'hud_zona_radar']
    .map(k => Math.ceil(ctx.measureText(T(k)).width) + 10 + (bandera ? BANDERA_W + 2 : 0)));
  return RADAR_W - 1 + wz;
}
export function drawAlerta(x, y, w, n, prog, fuera, propio, bandera) {
  if (conChapa('BARRA')) { radarA(x, y, n, prog, fuera, propio, bandera); return; }
  // EN LA ZONA DE NUESTRO RADAR (islas, 21/11): no es FUERA DE RADAR sino ZONA RADAR en azul, el radar girando
  if (propio && fuera) fuera = false; else propio = false;
  // LAS ALARMAS ENTRAN Y SALEN (pedido del autor, 11/9 a la noche), como la placa del RADAR: a
  // nivel cero queda SOLO EL RADAR, gris, y las balizas salen de atras de el con la primera alarma
  // y se vuelven a esconder cuando se apagan todas. Cuatro balizas apagadas eran un tablero de nada
  // ocupando la columna; el radar solo alcanza para decir que el sistema esta ahi.
  const dt = alertaKT < 0 || run.t < alertaKT ? 0 : Math.min(0.1, run.t - alertaKT);
  alertaKT = run.t;
  alertaK = n > 0 ? Math.min(1, alertaK + dt / RADAR_ENTRA) : Math.max(0, alertaK - dt / RADAR_ENTRA);
  // EL RELOJ EN CERO ES QUE TE VEN: el escondite solo corre bajo el techo, y asomarse mas que la
  // gracia lo vuelve a cero. Es el mismo dato que ya llegaba; no hizo falta pedirle otro al sistema.
  // DURANTE LA GRACIA (hasta EST_GRACIA_S asomado) el panel sigue diciendo "te buscan" aunque el
  // aviso de radar ya este cargando, y es a proposito: un bob no te delata, y el panel cuenta el
  // mismo reloj que decide eso. Lo que te esta viendo AHORA lo dice la barra del radar, abajo.
  const visto = !(prog > 0);
  // DETECTANDO NO ES UN RELOJ, ES UN ESTADO (pedido del autor, 26/9/2026). Primero lo puse como un
  // anuncio de 3,5 s al cruzar el horizonte, y estaba mal: un cartel con temporizador dice "paso
  // algo hace un rato" y lo que hace falta es que diga QUE ESTA PASANDO AHORA. Ahora sale mientras
  // el radar TIENE CARGA SOBRE VOS — o sea, desde que asomas la nariz arriba del techo y hasta que
  // la carga se drena sola al volver abajo—, que es exactamente lo que mide la barra de abajo.
  // Leen el MISMO numero (`run.detection`), asi que el cartel y la barra no se pueden contradecir.
  //
  // Y SE ACABA SOLO CON LA PRIMERA ALARMA, sin una linea que lo diga: cuando la barra se llena
  // salta la oleada, se enciende una baliza, y las balizas entran por arriba del rotulo (`alertaK`).
  // De ahi en mas el panel cuenta la alarma, que es la noticia mas grande.
  const detectando = !fuera && !propio && run.detection > 0.001;
  const latido = Math.sin(run.t * 14) > 0;
  // DONDE ESTAS PARADO, AL LADO DEL ICONO (pedido del autor, 25/9/2026): "el cartel de fuera de
  // radar debe estar dentro del box del radar". Antes era una placa propia un renglon mas abajo, y
  // se leia como otro instrumento; es la MISMA noticia que el color del icono, asi que va en el
  // mismo renglon y se lee de una sola pasada: icono gris + FUERA DE RADAR, icono verde apagado +
  // ZONA RADAR.
  //
  // Y COMPARTE LUGAR CON LAS BALIZAS a proposito. Es el espacio que las alarmas usan cuando hay
  // alarma: una vez que te estan buscando, en que parte del mapa esta el horizonte de radar dejo
  // de ser la pregunta. Por eso se va con la misma cortina con la que ellas entran (`alertaK`) y
  // no hay un cuadro en que se pisen.
  // LA PLACA SE ESTIRA HASTA QUE ENTRE EL TEXTO (15/10, el autor: "este texto se ve chico" — no entraba:
  // tomaba el ancho del indicativo, y FUERA DE RADAR le comia la letra de cada punta). El borde verde de
  // la zona usa este MISMO ancho (`wTot`), o la placa asomaba por fuera del marco.
  ctx.font = avisoFont(9);
  const wz = Math.max(w - RADAR_W + 1, ...['hud_detectando', 'hud_fuera_radar', 'hud_zona_radar']
    .map(k => Math.ceil(ctx.measureText(T(k)).width) + 10 + (bandera ? BANDERA_W + 2 : 0)));
  const wTot = RADAR_W - 1 + wz;
  cajaIzq.der = x + wTot; cajaIzq.abajo = y + ALERTA_H;   // (los carteles no la pisan: drawCartel)
  cajaZona = { x, y, w: wTot, h: ALERTA_H };   // (la zona del foco 'radar' del tutorial, 21/11)
  if (alertaK < 1) {
    plate(x + RADAR_W - 1, y, wz, ALERTA_H);
    // TRES COSAS QUE PUEDE DECIR, y las tres son el mismo dato en tres momentos:
    //   FUERA DE RADAR   gris tranquilo: no hay sistema. Es informacion, no alarma.
    //   DETECTANDO...    asomado sobre el techo, con la barra cargando: verde fuerte y
    //                    parpadeando, icono incluido. Te estan barriendo AHORA.
    //   ZONA RADAR       blanco, quieto: el estado de fondo. EL VERDE OPACO ES DEL ICONO, NO DE LA
    //                    LETRA (pedido del autor, 25/9) — escrito en #26502e no se leia sobre la
    //                    placa. El instrumento pinta, el rotulo se lee.
    ctx.save();
    ctx.globalAlpha = 1 - alertaK;
    ctx.font = avisoFont(9); ctx.textAlign = 'center';
    // el parpadeo es de BRILLO y no de apagado: un rotulo que desaparece medio cuadro se lee como
    // un error de dibujo. Es el mismo latido de la palabra RADAR de la barra de abajo — y EL
    // MISMO que el del icono, que late con el (pedido del autor, 26/9): el cartel y la pantalla
    // son una sola noticia, y contarla en dos tiempos la parte en dos.
    // ZONA RADAR EN VERDE BRILLANTE, el del radar (pedido del autor, 26/9). Era blanco para que se
    // leyera; ahora se lee Y dice de que instrumento es. Fijo, sin latir: el que late es DETECTANDO.
    // (la de NUESTRA zona tambien en verde: 21/11, el autor: "la palabra zona radar dejamos verde" — el azul queda en el icono)
    // LA BANDERA DE LA ZONA (islas, 21/11, el autor: "la zona radar en isla puede mostrar la bandera de cada bando
    // ademas de los colores"): chiquita, a la izquierda del rotulo — y el rotulo se corre para dejarle lugar
    // (ANTES del color del rotulo: la bandera deja puesto el suyo y el texto salia dorado o rojo)
    const bw = bandera && !fuera && !detectando ? BANDERA_W + 2 : 0;
    if (bw) banderita(x + RADAR_W + 3, y + Math.round((ALERTA_H - 6) / 2), bandera);
    // EL RADAR ARGENTINO EN AZUL (29/11, el autor: "el texto ZONA RADAR en azul cuando es radar argentino; hoy sale en
    // verde"): la del 21/11 ("la palabra zona radar dejamos verde") queda para el radar enemigo; en la nuestra el
    // rotulo va en el azul del radar propio, el mismo del borde de la caja
    const nuestra = propio || bandera === 'arg';
    ctx.fillStyle = detectando ? (latido ? RADAR_VERDE.punta : RADAR_VERDE.cerca)
      : fuera ? P.foam : nuestra ? RADAR_AZUL.eje : RADAR_VERDE.eje;
    // CENTRADO DE VERDAD (21/12, el autor via DEMO: "fuera de radar esta mas abajo, centralo verticalmente"): la mayuscula al medio de la
    // placa —antes la linea de base iba en 11 de 15 y la letra quedaba un punto baja; ahora en 10—; igual para los tres estados
    // (medido en captura: la mayuscula de avisoFont(9) ocupa 5 puntos —measureText da mas, el cuadro de la fuente— y la placa 13 por dentro)
    ctx.fillText(T(detectando ? 'hud_detectando' : fuera ? 'hud_fuera_radar' : 'hud_zona_radar'),
      x + RADAR_W - 1 + Math.round((wz + bw) / 2), y + 10);
    ctx.restore();
    ctx.textAlign = 'left';
  }
  if (alertaK > 0) {
    // (8/10, el autor: "achica el ancho de las alarmas, que tengan el espacio suficiente")
    // (y SIEMPRE ese ancho, 15/10: con `min(w, …)` un indicativo corto —ESPOLA— la achicaba y cortaba la cuarta)
    const wa = wTot;
    // entra rapido y frena al llegar, recortada al canto del radar: sale DE ATRAS de el
    const e = 1 - Math.pow(1 - alertaK, 3), dx = Math.round(-(1 - e) * (wa - RADAR_W + 1));
    ctx.save(); ctx.beginPath(); ctx.rect(x + RADAR_W - 1, y - 3, W, ALERTA_H + 6); ctx.clip();
    balizasAlerta(x, y, wa, n, prog, dx, visto);
    ctx.restore();
  }
  // EL RADAR, ENCIMA y quieto: es lo unico que queda cuando no suena nada
  plate(x, y, RADAR_W, ALERTA_H);
  radarAlerta(x + 3, y + 3, visto, n > 0, fuera, detectando && latido, propio);
  chapitasRadar(x + 3, y + 3);
  // …Y EL BORDE DE LA CAJA EN VERDE mientras estas en la zona (pedido del autor, 26/9: "y los bordes
  // de la caja"), el mismo verde del rotulo: la caja entera dice "aca el radar existe". Se va con
  // el rotulo cuando entran las balizas —con alarma, el marco verde alrededor del rojo se leeria
  // como "todo en orden".
  // Y PARPADEA CON DETECTANDO (26/9), al MISMO latido que el rotulo: prendido en el brillo alto,
  // apagado en el bajo. En la zona a secas queda fijo — lo que parpadea es lo que esta pasando.
  if (!fuera && alertaK < 1 && (!detectando || latido)) {
    ctx.save(); ctx.globalAlpha = 1 - alertaK;
    bordePlaca(x, y, wTot, ALERTA_H, propio || (bandera === 'arg' && !detectando) ? RADAR_AZUL.eje : detectando ? RADAR_VERDE.punta : RADAR_VERDE.eje);   // (29/11: la nuestra, azul entera)
    ctx.restore();
  }
}

/** EL xN DE LA OLEADA vive en la fila del SEA DART (drawMisilesA), afuera y en la cabina: al subir titila OLA_VER s. */
const OLA_VER = 2.4;
let olaPrev = 0, olaT = -9;
/** CUANTOS SEA DART SALEN POR OLEADA (la cuenta de systems/flight.js) y los segundos desde que subio. */
function olaAhora() {
  const ola = run.radarWave > 0 ? Math.min(cfg.oleadaMax || Infinity, 1 + Math.floor((run.radarWave - 1) / 3)) : 0;
  if (ola < olaPrev) olaPrev = ola;                 // corrida nueva
  if (ola > olaPrev) { olaPrev = ola; if (ola > 1) olaT = run.t; }
  return { n: ola, t: run.t - olaT };
}
/** La seccion de las BALIZAS del panel, corrida `dx` por la entrada (ver drawAlerta). */
function balizasAlerta(x, y, w, n, prog, dx, visto) {
  plate(x + RADAR_W - 1 + dx, y, w - RADAR_W + 1, ALERTA_H);
  // las cuatro, repartidas en lo que deja el radar y centradas ahi: la placa mide lo que mide el
  // escuadron, que depende del nombre del piloto, asi que el paso se acomoda y no la placa
  const x0 = x + 15 + dx, libre = w - 18;
  const paso = BAL_W + 3;   // (8/10: angostas)
  // (8/10: corridas a la IZQUIERDA, para dejar a la derecha el cuadrado rojo de la oleada)
  const bx0 = x0;
  // EL PARPADEO DEL FINAL, UNO SOLO PARA LA BARRA Y LAS BALIZAS. En el ultimo cuarto del reloj del
  // escondite —cinco segundos de veinte— la barra titila, y ACELERA HASTA APAGARSE (pedido del autor,
  // 11/9): de TITILA_HZ[0] a TITILA_HZ[1]. La fase se INTEGRA sobre lo que va del cuarto (u, de 0 a
  // 1) en vez de hacer floor(t * f): con una frecuencia que cambia, eso salta de fase cada cuadro y
  // el parpadeo tartamudea. Y como avanza con la barra y no con el reloj de pared, si la gracia
  // congela la barra, el parpadeo se congela con ella: el reloj esta en pausa y se ve en pausa.
  const resta = 1 - prog;
  const u = Math.max(0, Math.min(1, (BARRA_POCO - resta) / BARRA_POCO));
  const ciclos = CUARTO_S * (TITILA_HZ[0] * u + (TITILA_HZ[1] - TITILA_HZ[0]) * u * u / 2);
  const titila = resta <= BARRA_POCO && ciclos % 1 >= 0.5;
  // ESCONDIDO PARPADEA SOLO LA ULTIMA (pedido del autor, 11/9): la de arriba, que es la que el reloj
  // esta descontando y la que se va a apagar. Las de abajo quedan quietas —siguen ganadas— y asi el
  // ojo va a la unica que esta en juego. A 2 Hz mientras hay tiempo; en el ultimo cuarto, AL RITMO
  // DE LA BARRA y en fase con ella: cuando la barra se apaga, se apaga ella. Leen del mismo
  // `titila`, asi que no se pueden desincronizar.
  const parpadeo = resta <= BARRA_POCO ? titila : Math.floor(run.t * 4) % 2 === 1;
  for (let i = 1; i <= EST_MAX; i++) {
    const modo = i > n ? 'off'
      : i > alertaDe && run.t - alertaT < ALERTA_NUEVA_S ? 'nueva'
        : i === n && !visto && parpadeo ? 'baja' : 'on';
    baliza(bx0 + (i - 1) * paso, y + 5, modo);
    if (!dx) balizasZ.push({ x: bx0 + (i - 1) * paso, y: y + 5, w: BAL_W, h: ALERTA_H - 8, desde: placas.length });
  }
  // EL RELOJ DEL ESCONDITE, ROJO Y DESCONTANDO (pedido del autor, 11/9): arranca LLENO apenas se
  // enciende una baliza y baja mientras estas escondido; cuando se vacia, se apaga una y el
  // siguiente arranca lleno otra vez. Asomarse mas que la gracia lo vuelve a llenar. Lleno que se
  // vacia se lee como "lo que le queda a la alarma"; la version anterior, una raya que crecia, se
  // leia como algo cargandose — o sea, como si te estuvieran encontrando, que es al reves.
  // El surco detras es lo que ya se desconto, en el gris de la baliza apagada: sin el, una raya
  // corta no dice de cuanto.
  if (n > 0) {
    const bw = w - RADAR_W - 1, by = y + ALERTA_H - 2;   // debajo de las balizas: es de ellas
    px(x + RADAR_W + dx, by, bw, 1, BAL_APAGADA);
    // CUANDO QUEDA POCO, PARPADEA (el `titila` de arriba, el mismo de las balizas): el ultimo cuarto
    // es cuando aguantar un poco mas paga, y un parpadeo se ve de reojo, sin mirar la esquina.
    // Parpadea apagandose, no cambiando de rojo: lo que titila es lo que le queda a la alarma.
    if (!titila) px(x + RADAR_W + dx, by, Math.max(1, Math.round(bw * resta)), 1, P.warn);
    // (16/12, el autor) CON EL PODER RASANTE la alarma se vacia mas rapido, y se ve como todo lo del poder: el neon azul
    // que respira alrededor de las balizas y los rayos saltando sobre lo que queda de la barra roja, que se achican con
    // ella (`run.alarmaRas`, lo prende la logica)
    if (run.alarmaRas) {
      // (`run.alarmaK`, 0,5…2,5: cuanto mas rapido se vacia, mas prende)
      const t = run.t, x0 = x + RADAR_W + dx, ik = Math.max(0.35, Math.min(1, ((run.alarmaK || 1) - 0.5) / 2));
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = (0.3 + 0.2 * Math.sin(t * 9)) * (0.5 + 0.5 * ik); ctx.strokeStyle = AB_HALO; ctx.lineWidth = 2.2; ctx.strokeRect(x0 - 0.5, y - 0.5, bw + 1, ALERTA_H + 1);
      ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 23); ctx.strokeStyle = AB_NEON; ctx.lineWidth = 0.7; ctx.strokeRect(x0 + 0.3, y + 0.3, bw - 0.6, ALERTA_H - 0.6);
      // la barra con halo azul encima del rojo
      ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 17); ctx.fillStyle = AB_NEON; ctx.fillRect(x0, by - 1, Math.max(1, bw * resta), 3);
      ctx.restore();
      rayosZona(x0, by - 3, bw, 5, bw * resta);
      if (ik > 0.5) rayosZona(x0 + 1, y + 1, bw - 2, ALERTA_H - 5);
    }
  }
}

/** LA CARGA DEL RADAR (`run.detection`, playtest 11/9). Cuanto le falta al radar enemigo para
 *  fijarte: se llena en 1,4 s volando arriba del techo de radar y se vacia en 0,9 s abajo. Llena,
 *  sale una tanda de misiles (y con fases, una baliza); despues rearranca desde la MARCA DE ACENTO,
 *  que se corre con cada tanda — por eso las tandas se van acercando.
 *
 *  Era un "! RADAR !" parpadeando en el centro, con esta barra abajo. Ahora es una PLACA QUE ENTRA
 *  DESDE LA IZQUIERDA cuando el radar te empieza a cargar y se vuelve a ir cuando la barra se vacia,
 *  pegada al panel de alerta: todo lo que dice quien te busca vive en esa columna. La palabra va en
 *  la letra de los avisos (`avisoFont`), roja y titilando mientras te estan viendo, apagada mientras
 *  la barra baja. Devuelve el `y` donde sigue la columna. */
function ecoChapitas(bx, y, bw) {
  const o = run.chapitasOnda || 0;
  if (!(o > 0)) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, o * 1.4);
  for (let i = 0; i < bw; i += 2) if ((i * 7 + Math.floor(run.t * 24)) % 5 < 2)
    px(bx + i, y + ((i * 3 + Math.floor(run.t * 18)) % 5), 1, 1, i % 4 ? '#c9d6dd' : '#ffffff');
  ctx.restore();
}
const RADAR_ENTRA = 0.22;
let radarK = 0, radarT = -1;

/** El reloj de entrada de la placa del SEA CAT / SEA WOLF (drawMisilesA). */
let swK = 0, swT = -1;

/** ¿ACABA DE SALIR UNA OLEADA? La barra NUNCA se ve llena: `run.detection >= 1` dispara la tanda y
 *  en el mismo cuadro la baja al residual (systems/flight.js), asi que preguntarle a la barra si
 *  llego al final no sirve — el cuadro que se dibuja ya la tiene abajo. Lo que si queda es la
 *  CUENTA de oleadas: cuando cambia, el radar acaba de llegar al final. El HUD se acuerda del
 *  numero anterior y prende el misil 1,2 s, igual que la lengueta LISTO lleva su propio reloj. */
const MSL_ON_S = 1.2;
let mslOn = 0, mslWave = -1, mslT = -1;
function salioMisil() {
  const dt = mslT < 0 || run.t < mslT ? 0 : Math.min(0.1, run.t - mslT);
  mslT = run.t;
  if (mslWave < 0) mslWave = run.radarWave;               // primer cuadro: adoptar, no anunciar
  if (run.radarWave !== mslWave) { mslWave = run.radarWave; if (run.radarWave > 0) mslOn = MSL_ON_S; }
  mslOn = Math.max(0, mslOn - dt);
  return mslOn > 0;
}

/** EL MISIL QUE VIENE, 10x5, de la tabla de iconos (`misil`): ojiva a la izquierda, o sea hacia
 *  vos. Apagado es la misma silueta en el gris de la placa —el pip vacio de siempre— y encendido
 *  titila en blanco con la llama en acento, porque encendido significa que ya salio.
 *
 *  TITILA ENTRE LLENO Y APAGADO, no entre lleno y nada: borrandolo del todo dejaba un agujero en
 *  el final de la escala la mitad de los cuadros, y el hueco se lee como que la marca no esta. */
const MSL_ICO_W = 10;

// LOS NUMEROS DEL ESTANTE: de pixel, porque la fuente de 5 px no se lee a este tamaño. Del 0 al 4: lo
// mas que cuelga de un pilon, o las chapitas al tope (CHAPITAS.CARGAS_MAX). FINOS desde el 9/10, como
// los iconos que acompañan: trazo de dos pixeles reales y esquinas redondeadas, 7x15 reales (5 de alto,
// como antes). Los de 3x5 de diseño quedaban gordos al lado de la bomba y el tanque nuevos.
const DIG = {
  0: ['.#####.', '#######', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '#######', '.#####.'],
  1: ['..###..', '.####..', '##.##..', '...##..', '...##..', '...##..', '...##..', '...##..', '...##..', '...##..', '...##..', '...##..', '...##..', '#######', '#######'],
  2: ['.#####.', '#######', '##...##', '.....##', '.....##', '....###', '...###.', '..###..', '.###...', '###....', '##.....', '##.....', '##.....', '#######', '#######'],
  3: ['######.', '#######', '.....##', '.....##', '.....##', '.....##', '.######', '.######', '.....##', '.....##', '.....##', '.....##', '.....##', '#######', '######.'],
  4: ['##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '#######', '#######', '.....##', '.....##', '.....##', '.....##', '.....##', '.....##', '.....##'],
};
function digito(x, y, n, col, esc = 1) {
  // MAS DE 4 (la bodega del Hercules bombardero, 16/10: hasta 12): la tabla de pixeles llega a 4, asi
  // que el numero va en la letra chica del estante
  if ((n | 0) > 4) {
    ctx.font = 'bold 5px monospace'; ctx.textAlign = 'left'; ctx.fillStyle = col;
    ctx.fillText(String(n | 0), x, y + 5);
    return;
  }
  const d = DIG[Math.max(0, Math.min(4, n | 0))];
  ctx.fillStyle = col;
  const P_ = FINO * esc, x0 = x + P_;                     // 7 de 9: centrado en la celda de 3
  for (let j = 0; j < d.length; j++) {
    const f = d[j];
    for (let i = 0; i < f.length;) {
      let k = i + 1;
      while (k < f.length && f[k] === f[i]) k++;
      if (f[i] === '#') ctx.fillRect(x0 + i * P_, y + j * P_, (k - i) * P_, P_);
      i = k;
    }
  }
}

/** EL ESTANTE: LO QUE CUELGA DEL AVION, tres filas (8/10).
 *    arriba   EL PAR DE ALA: tanques o bombas, con su 2 (las bombas de ala salen de a una: 2, 1).
 *             Soltados, la silueta queda en gris: el hueco dice que falta ESO.
 *    medio    EL CENTRO: en LA SUELTA la bomba del buque (enmarcada en rojo, apagada lejos del buque,
 *             la cruz si se trabo); en las demas, las bombas de la tecla de bomba, con cuantas quedan.
 *    abajo    LAS CHAPITAS, con su 2. Un avion sin chapitas deja la fila VACIA.
 *  Cuando es el momento de soltar (la suelta), lo que se puede soltar titila en verde. */
// (4/12, el autor: "el color verde de esos dos tanques que sea mas oscuro"): era #8d9a78
const TANQUE_VERDE = '#5c6a48';
// ---------- EL SELECTOR CON LUCES (21/12, el autor: "AL estante de bomba y demas le falta alma… deberia estar integrado con la
// chapa del avion", "un listado de 3 elementos iconos chicos como si fuese un tablero real de avion y la luz amarilla supongamos
// o verde es el qe indica QUE esta seleccionado", "Es mas generico, y las chafitas igual, icono de chafitas… y luz azul siempre
// prendida") ----------
// Grabado en la chapa misma (sin caja): arriba el nombre de lo cargado, y tres renglones —TANQUES, BOMBA (o el Exocet), CHAFITAS—
// con su LAMPARA a la izquierda, el icono chico y la cantidad. La lampara de lo elegido se prende en ambar (verde cuando es el
// momento de soltar, azul si esta fijo, roja y titilando si se trabo); las otras quedan apagadas, un vidrio oscuro. Sin elegir
// ('nada') no hay ninguna prendida. La de las chafitas, en azul, prendida mientras quede alguna (es el apoyo: sale con su tecla).
const LAMP_K = 0.72, SEL_FH = RENGLON.FH, SEL_Y0 = RENGLON.Y0;   // (21/12, el autor: "el alto mas chico, no hace falta q sea tan grande")
const LUZ = { amb: '#ffb43a', verde: '#7dff8a', azul: '#62c8ff', roja: '#ff4a2a' };
function lampara(cx, cy, col, on) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(LAMP_K, LAMP_K); ctx.translate(-cx, -cy);   // (21/12: "la luz… mas chico")
  ctx.fillStyle = '#05070a'; ctx.beginPath(); ctx.arc(cx, cy, 1.75, 0, Math.PI * 2); ctx.fill();          // el bisel hundido
  ctx.strokeStyle = 'rgba(200,208,212,0.45)'; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.arc(cx, cy, 1.75, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  if (on) {
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 4.2); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.45; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, 1.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(cx - 0.4, cy - 0.4, 0.45, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#1d2226'; ctx.beginPath(); ctx.arc(cx, cy, 1.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.arc(cx - 0.45, cy - 0.45, 0.4, 0, Math.PI * 2); ctx.fill();   // el reflejo del vidrio
  }
  ctx.restore();
}
/** QUE HAY COLGADO Y QUE ESTA ELEGIDO (sel: 0 tanques, 1 bomba o misil, -1 nada), para el que dibuje el arma secundaria. */
function datosEstante(h) {
  const r = h.rack, c = cargaDe(cfg.carga);
  const nTanq = run.tanque ? (run.tanque.pilones || []).length : (c.ala === 'tanque' ? 2 : 0) + (c.centro === 'tanque' ? 1 : 0);
  const hayTanq = c.ala === 'tanque' || c.centro === 'tanque';
  const exo = !!c.exocet && (run.soloExocet || run.secundaria === 'exocet');
  const nBomba = exo ? (run.exoGastado ? 0 : 1) : r ? r.centroN : run.sinBombas ? 0 : run.msl;
  const hayBomba = exo || !run.sinBombas || !!r;
  const nCh = run.chapitas | 0, hayCh = (run.chapitasMax | 0) > 0 || nCh > 0;
  const atasc = !!(r && r.centroN > 0 && r.trabada);
  const sel = run.secundaria === 'tanque' ? 0 : run.secundaria === 'bomba' || run.secundaria === 'exocet' ? 1 : -1;
  const nomBomba = b => b === 'exocet' ? 'EXOCET' : b === 'mk17' ? 'MK17' : b === 'snakeye' ? 'MK82' : b === 'brp' ? 'BRP' : T('estanteBomba');
  return { nTanq, hayTanq, exo, nBomba, hayBomba, nCh, hayCh, atasc, sel, nom: exo ? 'EXOCET' : nomBomba((r && r.bomba) || h.bombaId),
    verde: !!(r && h.sueltaYa && titilaSuelta()), humo: h.humosBengala ?? null };
}
const PIEZA_K = 0.8;
let bombaCual = 'mk17';   // la bomba de la mision, para su dibujo (tambien en la rueda)
function estanteLuces(h) {
  const r = h.rack, c = cargaDe(cfg.carga), x = X_RACK, y = CUADROS_Y, w = RACK_W;
  const verde = !!(r && h.sueltaYa && titilaSuelta());
  plate(x, y, w, CUADRO, 'nada');   // (la cuenta de placas del HUD: el lugar existe)
  // QUE HAY
  const { nTanq, hayTanq, exo, nBomba, hayBomba, nCh, hayCh, atasc, sel, nom } = datosEstante(h);
  const colSel = atasc && sel === 1 ? (Math.sin(run.t * 14) > 0 ? LUZ.roja : '#5a1a10') : verde ? LUZ.verde : run.secFija ? LUZ.azul : LUZ.amb;
  // LA CHAPA, las ventanitas y el mando, segun el avion (23/12: render/selector_sec.js)
  const mando = mandoDe(h.avionKey), [vx, vw, vc] = ventana(mando);
  fondoSelector(mando, x, y, w, CUADRO, sel, colSel, hornoHud, remache);
  // EL NOMBRE de lo elegido, arriba, en la pintura gastada de los nombres (22/12, el autor: "y esta letra tambien hacer como pintura gastada")
  const rot = sel === 0 ? T('estanteTanques') : sel === 1 ? nom : '';
  if (rot) textoPintado(rot, x + w / 2, y + 4.3, w - 4, colSel, hornoHud, 3.5 / 2.7);
  if (!exo) bombaCual = (h.rack && h.rack.bomba) || h.bombaId || 'mk17';
  // LOS TRES RENGLONES
  // (21/12, el autor: "el numero amarilo y al inicio, del lado izquierdo… y mas chico", "fijate qe la imagen de la bomba NO PISE la
  // linea de abajo"): lampara, numero chico en ambar, y el icono achicado hasta entrar entre las dos rayas
  const fila = (i, ico, n, hay, on, col, colIco) => {
    const cy = y + SEL_Y0 + i * SEL_FH + SEL_FH / 2;
    lampara(x + 2.6, cy, col, on);
    if (hay && n > 4) { ctx.font = 'bold 2.6px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = P.acento; ctx.fillText(String(n | 0), x + 5.55, cy + 0.9, 2.2); ctx.textAlign = 'left'; }   // (23/12: el 12 del Hercules se salia del renglon)
    else if (hay && n > 0) digito(x + 4.7, cy - 15 * FINO * 0.4 / 2, n, P.acento, 0.4);   // (21/12, el autor: "el 0 no hace falta nunca, es vacio no cero")
    ctx.save(); ctx.beginPath(); ctx.rect(x + vx, cy - SEL_FH / 2 + 0.6, vw, SEL_FH - 1.2); ctx.clip();
    const icx = x + vc;
    // (21/12, el autor: "Si el espacio esta vacio dejar el espacio vacio con alguna representacion de espacio vacio no el misil gris"):
    // sin nada colgado (o sin ese pilon), el PILON PELADO —la barra con sus dos ganchos abiertos—, nada con forma de arma
    if (!(n > 0) || !hay) {
      ctx.globalAlpha = hay ? 0.85 : 0.4; ctx.save(); ctx.translate(icx, cy); ctx.scale(PIEZA_K, PIEZA_K); pilonVacio(0, 0); ctx.restore();
      ctx.restore();
      // (21/12, el autor: "y si esta seleccionado qe diga palabra VACIO sobre el espacio ese")
      if (hay && on && ico !== 'chapitas') {
        ctx.font = 'bold 2.8px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = P.acento;   // ("letra vacio en amarillo")
        ctx.fillText(T('estanteVacio'), icx, cy + 1.5, vw - 1); ctx.textAlign = 'left';
      }
      return;
    }
    // (23/12, el autor: "estos elementos visualmente se pueden mejorar un poco. ?"): las piezas de render/estante_piezas.js, con la luz del tablero
    ctx.globalAlpha = on ? 1 : 0.72;
    ctx.translate(icx, cy); ctx.scale(PIEZA_K, PIEZA_K);   // (que entre en la ventanita: render/selector_sec.js)
    if (ico === 'chapitas') cartuchoPieza(0, 0, hornoHud);
    else if (ico === 'tanque') tanquePieza(0, 0, nivelTanques(), on, plane.bank, run.t, hornoHud);
    else if (ico === 'bomba') bombaPieza(bombaCual, 0, 0, hornoHud);
    else iconoEn(-0.5, -0.5, ico, colIco, undefined, !on);
    ctx.restore();
  };
  fila(0, 'tanque', nTanq, hayTanq, sel === 0, colSel, hayTanq && nTanq > 0 ? TANQUE_VERDE : '#5a6268');
  fila(1, exo ? 'exocet' : 'bomba', nBomba, hayBomba, sel === 1, colSel, nBomba > 0 ? (verde ? SUELTA_COL : '#e6e9ea') : '#5a6268');
  fila(2, 'chapitas', nCh, hayCh, nCh > 0, LUZ.azul, '#7fc6d8');   // (la azul, prendida solo si quedan — 22/12, el autor: "si no hay chaff la luz debe estar apagada")
  frenteSelector(mando, x, y, sel, hornoHud);
  // la recarga de la bomba (las islas): una rayita bajo su renglon
  if (run.bombaRecarga > 0) { px(x + 5.6, y + 18.4, 11.4, 0.6, '#2a3036'); px(x + 5.6, y + 18.4, Math.max(0.6, 11.4 * run.bombaRecarga), 0.6, P.warn); }
  if (atasc) atascoEstante(x + 11.3, y + 15.5, Math.max(0, 1 - (run.t - (run.atascoT ?? -9)) / 0.9));
  // el rotulo de este lugar, abajo como los otros
  // (21/12, el autor: "letra mas chica abajo qe dice secundaria, y letra blanca igual que el resto de los indicadores"): la de etiquetasFila
  // (22/12) …que ahora es pintura gastada: render/nombres.js
  nombrePintado(T('estanteSec'), x + w / 2, y + CUADRO + 3.4, w + 6, skyFila ? 'sky' : 'gris', esNoche(cfg.sky), hornoHud);
  ctx.textAlign = 'left';
}
/** EL PILON PELADO (21/12): la barra con sus dos ganchos abiertos — el lugar vacio, en el selector y en la rueda. */
/** El horneado para una pieza girada 90 grados (la rueda): hornoHud lee la escala del eje x, y girada da cero. */
const hornoGirado = (...a) => { ctx.save(); ctx.rotate(-Math.PI / 2); const c = hornoHud(...a); ctx.restore(); return c; };
function pilonVacio(icx, cy) { pilonPieza(icx, cy, hornoHud); }
/** Cuantos tanques de afuera trae la carga al salir (los soltados se siguen contando: su luz queda apagada). */
function tanquesCarga() {
  const c = cargaDe(cfg.carga);
  return (c.ala === 'tanque' ? 2 : 0) + (c.babor === 'tanque' ? 1 : 0) + (c.centro === 'tanque' ? 1 : 0);
}
/** Cuanto les queda a los tanques de afuera, 0..1 (el promedio de los que siguen colgados). */
function nivelTanques() {
  const t = run.tanque && run.tanque.tanques;
  if (!t || !t.length) return 1;
  return Math.max(0, Math.min(1, t.reduce((a, b) => a + b, 0) / (t.length * TANQUE_EXTRA_KM)));
}
function drawEstante(h) {
  if (SU) { placas.push({ x: X_RACK, y: CUADROS_Y, w: RACK_W, h: CUADRO, id: zonaId }); return; }
  const r = h.rack, verde = !!(r && h.sueltaYa && titilaSuelta());
  const c = cargaDe(cfg.carga);
  const hayAla = !!(r ? r.ala : c.ala);
  // LAS BENGALAS DE HUMO (EL RESCATE DEL BELGRANO, 26/11): en la busqueda el estante del Neptune —que no lleva armas— muestra
  // las que quedan, en verde, en la fila del medio (la de la bomba: se tiran igual)
  if (h.humosBengala != null) {
    plate(X_RACK, CUADROS_Y, RACK_W, CUADRO);
    const cx = X_RACK + 1 + (BOMBA_W - 1) / 2, xd = X_RACK + 1 + BOMBA_W + 1, yc = CUADROS_Y + 13, n = h.humosBengala;
    px(X_RACK - 3, yc - 2, 1, 5, P.accent); px(X_RACK - 2, yc - 1, 1, 3, P.accent); px(X_RACK - 1, yc, 1, 1, P.accent);
    iconoEn(cx, yc, 'bomba', n > 0 ? '#5ab4ff' : '#2e3c45', undefined, true);
    digito(xd, yc - 2, n, n > 0 ? '#5ab4ff' : '#2e3c45');
    ctx.font = 'bold 5px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = P.dim;
    ctx.fillText(T('estanteHumo'), X_RACK + RACK_W / 2, CUADROS_Y - 2); ctx.textAlign = 'left';
    return;
  }
  if (!enTablero) { estanteLuces(h); return; }
  // (18/12, el autor via DEMO: "RESPETÁ LA UI EN AMBOS MODOS"): el estante va SIEMPRE, con sus dos cajas — sin armas queda
  // vacio, pero la fila del tablero no cambia de forma (antes, sin armas no habia estante: 17/10)
  // (27/11, el autor: "las chafitas separarlas un poco de las otras dos armas, un espaciado fisicamente real"): DOS placas
  // —arriba tanques y bomba, 16 px; abajo las chafitas, 8 px— con 2 px de aire entre las dos
  // (…"con el rectangulo mas chico, mismo ancho, mas alargado; y hacer mas grandes las bombas"): la de arriba crece a 18 y sus
  // iconos van x1,3; la de las chafitas queda una franja de 6, con el icono x0,7
  const DIG_CHICO = 0.6;   // el digito de las chafitas: 3 px de alto en una cajita de 4 adentro
  const ALTO_SEC = 18, HUECO = 2, conCh = true, GRANDE = 1.1, CHICO = 0.5;   // (27/11: 1,3 se salia del cuadro; las chafitas 0,7 → 0,5, "mas chicas")
  // (21/12, el autor: "esta parte falta mejorar"): como la cara del piloto — esquinas redondeadas, bisel, mugre y remaches (en
  // el hueco oscuro entre las dos cajas), y las dos ventanas hundidas (su sombra adentro, arriba y a la izquierda)
  { const im = !enTablero && pieza('estante');
    if (im) {
      sombraCaja(X_RACK, CUADROS_Y, RACK_W, CUADRO, RADIO_MARCO);
      ctx.save(); ctx.beginPath(); ctx.roundRect(X_RACK, CUADROS_Y, RACK_W, CUADRO, RADIO_MARCO); ctx.clip(); ctx.drawImage(im, X_RACK, CUADROS_Y, RACK_W, CUADRO); ctx.restore();
      const c = hornoHud('estante', RACK_W, CUADRO, (g, k) => estanteGastado(g, k, ALTO_SEC, HUECO)); if (c) ctx.drawImage(c, X_RACK, CUADROS_Y, RACK_W, CUADRO);
    }
    estanteHecho = !!im; }
  plate(X_RACK, CUADROS_Y, RACK_W, conCh ? ALTO_SEC : CUADRO, estanteHecho ? 'nada' : undefined);
  if (conCh) plate(X_RACK, CUADROS_Y + ALTO_SEC + HUECO, RACK_W, CUADRO - ALTO_SEC - HUECO, estanteHecho ? 'nada' : undefined);
  const cx = X_RACK + 1 + (BOMBA_W - 1) / 2, xd = X_RACK + 1 + BOMBA_W + 1;
  const VACIO = '#2e3c45';
  // DOS SECCIONES CON BORDE PROPIO (27/11, el autor: "visualmente separar lo switcheable con bordes diferentes en una
  // seccion separada de las chafitas"): arriba lo que se elige y se suelta (tanques / bomba), con borde ambar; abajo las
  // chafitas, en su propia cajita con borde celeste
  const marco = (y0, hh, col) => {
    px(X_RACK, y0, RACK_W, 1, col); px(X_RACK, y0 + hh - 1, RACK_W, 1, col);
    px(X_RACK, y0, 1, hh, col); px(X_RACK + RACK_W - 1, y0, 1, hh, col);
  };
  const marcoChapa = (y0, hh) => {
    const x1 = X_RACK + RACK_W - 1, y1 = y0 + hh - 1;
    px(X_RACK, y0, RACK_W, 1, '#c9d1d6'); px(X_RACK, y0, 1, hh, '#aab3b9');        // la luz
    px(X_RACK, y1, RACK_W, 1, '#4a5258'); px(x1, y0, 1, hh, '#5e676d');            // la sombra
    px(X_RACK + 1, y0 + 1, RACK_W - 2, 1, '#7d878e'); px(X_RACK + 1, y0 + 1, 1, hh - 2, '#7d878e');   // el bisel de adentro
    // los remaches: la cabeza clara con su sombrita, sobre el marco (no pisan los iconos ni los digitos)
    const remache = (x, y) => { px(x, y, 1, 1, '#eef3f6'); px(x + 1, y, 1, 1, '#3a4146'); };
    for (const y of [y0, y1]) { remache(X_RACK, y); remache(x1 - 1, y); }   // (al medio de los costados no: lo pisa el cuadro de la bomba)
    for (const x of [X_RACK + Math.round(RACK_W / 2) - 1]) { remache(x, y0); remache(x, y1); }
  };
  // (sobre el borde de la placa, para no pisar los digitos: el estante mide 16 px)
  // LA INDIA DEL DAGGER (4/12, el autor: "si tenemos activa la configuracion India deberiamos tener la cuadricula donde
  // estan las bombas con un borde y estilo diferente. Por ahora pongamos borde metalico con remaches"): la seccion de arriba
  // con un marco de chapa —luz arriba y a la izquierda, sombra abajo y a la derecha— y remaches en las esquinas y al medio
  if (c.ext === 'bomba') marcoChapa(CUADROS_Y, conCh ? ALTO_SEC : CUADRO);
  else marco(CUADROS_Y, conCh ? ALTO_SEC : CUADRO, '#a8742e');
  if (conCh) marco(CUADROS_Y + ALTO_SEC + HUECO, CUADRO - ALTO_SEC - HUECO, '#4f9db3');
  // EL SECUNDARIO ELEGIDO (9/10, [Z] suelta lo elegido; 1/2/3 o la ruedita lo cambian): su fila lleva
  // una flechita naranja afuera, a la izquierda, y su numero en naranja. Fila por fila es el mismo orden
  // que las teclas: arriba los tanques (1), al medio la bomba (2), abajo las chafitas (3).
  // (las chafitas no se eligen: son APOYO — la flecha solo señala tanques o bomba, 18/11)
  const yElegida = { tanque: CUADROS_Y + 5, bomba: CUADROS_Y + 13, exocet: CUADROS_Y + 13 }[run.secundaria];
  // FIJO (23/11, el autor: "la flechita cuando esta LOCKEADA en azul"): un solo secundario para elegir
  const colFlecha = run.secFija ? SEC_FIJA_COL : P.accent;
  // SOLO LO ELEGIDO, GRANDE Y PARADO (9/12, el autor: "darle prioridad y visibilidad SOLO al arma seleccionada para soltar…
  // mas grande y vertical"): de las dos filas de arriba se dibuja una sola —la elegida (sin eleccion, la del medio)—, al
  // centro de la placa, con la trompa para arriba y x1,5; la flecha con su numero queda a la izquierda, a su altura
  // (17/12: arriba del cuadro va el NOMBRE de lo elegido, en NOMBRE_H; los iconos se centran en lo que queda)
  const NOMBRE_H = 4.5;
  const hTop = conCh ? ALTO_SEC : CUADRO, solo = yElegida ?? CUADROS_Y + 13, yMid = CUADROS_Y + NOMBRE_H + (hTop - NOMBRE_H) / 2;
  // MAS GRANDE (13/12, el autor via DEMO: "la bomba mas grande dentro de su cuadro"): x2,1 con el estante entero; con las
  // chafitas abajo el cuadro es mas bajo y la bomba crece hasta lo que entra (el icono mide 10 de largo)
  // (17/12, el autor via DEMO: "no esta centrada en el cuadro"): la trompa tocaba el borde de arriba. Ahora el largo del icono
  // (29 pixeles finos) deja un pixel y medio de aire arriba y abajo adentro del borde
  const VERT = Math.min(2.1, (hTop - NOMBRE_H - 3) / (29 * FINO));
  // (27/11, el autor: "que no sobresalga del cuadrado, y las bombas diseñalas mejor con sombras o algo mas claro"): el icono
  // un pelo mas adentro, recortado a la placa, con su sombra dura abajo a la derecha y un punto mas de luz
  const cxI = cx + 0.5;
  // CENTRADA (4/12, el autor: "centralo… ves la bomba centrada?"): en las filas grandes (tanques, bomba) el icono va al
  // medio del estante y su numero afuera, a la derecha del cuadro; antes iba corrido a la izquierda con la cola contra el borde
  /** EL LUGAR VACIO (17/12), en el espacio del icono parado (la trompa a la derecha del dibujo = arriba en pantalla): el
   *  pilon arriba —una barra con dos ganchos— y el contorno punteado del icono que colgaba (29 x 15 finos). */
  const lugarVacio = (x, y, ico) => {
    const Lg = 29 * FINO, An = (ico === 'tanque' ? 11 : 13) * FINO;
    // (18/12, el autor via DEMO: "el vacio se lee como una bomba gris"): sin el contorno de lo que colgaba — solo el pilon
    // pelado con sus ganchos (y VACIO abajo): nada con forma de bomba
    ctx.save(); ctx.globalAlpha = 0.9;
    const x0 = x - Lg / 2 + 0.5, y0 = y - An / 2 + 0.5;
    // el pilon: parado, el -y del dibujo es la IZQUIERDA de pantalla — la barra corre a lo largo del cuerpo, a su costado
    const xa = x0 + Lg * 0.3, xb = x0 + Lg * 0.7, yp = y0 - FINO * 2.5;
    ctx.fillStyle = '#7a8389'; ctx.fillRect(xa - FINO * 2, yp - FINO * 2.5, xb - xa + FINO * 4, FINO * 2.5);
    ctx.strokeStyle = '#a3abb0'; ctx.lineWidth = FINO;
    for (const xg of [xa, xb]) { ctx.beginPath(); ctx.moveTo(xg, yp); ctx.lineTo(xg, yp + FINO * 2); ctx.lineTo(xg + FINO * 1.5, yp + FINO * 2); ctx.stroke(); }
    ctx.restore();
  };
  const fila = (yy, ico, n, col, mono, colDig, k = GRANDE) => {
    const grande = k !== CHICO;
    if (grande && yy !== solo) return;   // (9/12: solo la elegida)
    if (grande) yy = yMid;
    const cxI = grande ? X_RACK + RACK_W / 2 : cx + 0.5;
    ctx.save();
    if (grande) { ctx.beginPath(); ctx.rect(X_RACK + 1, CUADROS_Y + 1, RACK_W - 2, hTop - 2); ctx.clip(); }
    else { ctx.beginPath(); ctx.rect(X_RACK + 1, yy - 6, BOMBA_W + 1, 12); ctx.clip(); }
    // parada: la trompa (que en el icono mira a la derecha) para arriba
    // CENTRADA DE VERDAD (13/12, el autor via DEMO: "la bomba se ve corrida a la derecha"): el icono fino (15 de alto) cae
    // medio pixel fino abajo de su centro —su grilla se redondea a FINO—, y parada esa media fila es hacia la DERECHA; mas la
    // sombra, que corria x1,7 con la escala. Se corre media fila fina para atras (el CUERPO queda al medio, medido en
    // pantalla) y la sombra queda a 0,7 de pantalla. Lo mismo para las bombas, el Exocet y los tanques.
    const somb = grande ? 0.7 / VERT : 0.7;
    // (17/12) CENTRADA DE VERDAD, LA SEGUNDA: iconoEn pone el centro de un icono fino de lados impares medio pixel de
    // DISEÑO abajo y a la derecha de (cx, cy) —no medio fino—; parado, eso lo corria arriba y a la derecha. Se corre ese medio
    // pixel entero para atras en los dos ejes y el icono cae al medio del cuadro, en x y en y
    if (grande) { ctx.translate(cxI, yy); ctx.rotate(-Math.PI / 2); ctx.scale(VERT, VERT); ctx.translate(-cxI, -yy); ctx.translate(-0.5, -0.5); }
    else { ctx.translate(cxI, yy); ctx.scale(k, k); ctx.translate(-cxI, -yy); }
    // LA CARGA ENTERA (17/12, el autor via DEMO: "no una bomba y un 3: dibujar la configuracion, las 3 como van colgadas"):
    // con 2 o 3 en la fila elegida van todas, paradas una al lado de la otra —la del medio un pixel mas arriba, como en
    // el soporte triple—, achicadas hasta entrar; con 1 (o mas de 3, el Hercules) una sola y su numero en la chapita
    // VACIO (17/12, el autor via DEMO: "usada, se ve una bomba gris y parece otra bomba"): lo que ya se solto no se dibuja
    // mas como silueta. Cada lugar vacio es el PILON con sus dos ganchos, el contorno PUNTEADO de lo que colgaba y, si no
    // queda nada, VACIO abajo. Con la carga de 2 o 3 se cuenta contra lo que SALIO (CARGA_TOT, el maximo de la salida):
    // 3 bombas, solte una = dos bombas y un lugar vacio
    if (grande) { if (run.t < cargaT) CARGA_TOT.clear(); cargaT = run.t; CARGA_TOT.set(ico, Math.max(CARGA_TOT.get(ico) || 0, n | 0)); }
    const tot = grande ? Math.min(3, Math.max(CARGA_TOT.get(ico) || 0, n | 0)) : 0;
    const varias = grande && tot >= 2 && tot <= 3, cant = varias ? tot : 1;
    const kV = varias ? Math.min(1, ((RACK_W - 3) / cant) / (15 * FINO * VERT) * 0.92) : 1;
    for (let iv = 0; iv < cant; iv++) {
    const dxV = varias ? (iv - (cant - 1) / 2) * ((RACK_W - 3) / cant) : 0, dyV = varias && cant === 3 && iv === 1 ? -1 : 0;
    // (en el icono parado: un corrimiento de pantalla (dx, dy) es (-dy, dx) del dibujo / VERT; se achica sobre su centro)
    if (varias) { ctx.save(); const cX = cxI + 0.5, cY = yy + 0.5; ctx.translate(-dyV / VERT, dxV / VERT); ctx.translate(cX, cY); ctx.scale(kV, kV); ctx.translate(-cX, -cY); }
    // la sombra: el mismo icono en negro, corrido 0,7 abajo a la derecha
    // (17/12: parada, el corrimiento (+x, +y) del icono caia a la DERECHA y ARRIBA de la bomba —un filo negro que la hacia ver
    // corrida—; en el icono parado la sombra va a (-x, +y) del dibujo, que en pantalla es abajo a la derecha)
    const vacio = grande && (varias ? iv >= (n | 0) : !(n > 0));
    if (vacio) lugarVacio(cxI, yy, ico);
    else {
    ctx.globalAlpha = 0.8; iconoEn(grande ? cxI - somb : cxI + somb, yy + somb, ico, '#000000', undefined, true); ctx.globalAlpha = 1;
    iconoEn(cxI, yy, ico, col, undefined, mono);
    // …y un punto mas de luz encima (suma: aclara sin cambiar el dibujo)
    if (!mono) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.22; iconoEn(cxI, yy, ico, col, undefined, mono); }
    }
    if (varias) ctx.restore();
    }
    ctx.restore();
    if (grande && !(n > 0)) {   // (17/12) nada colgado: VACIO, abajo del cuadro adentro
      // (sobre una franja oscura: con tres lugares vacios el punteado llega hasta abajo)
      ctx.globalAlpha = 0.85; px(X_RACK + 1, CUADROS_Y + hTop - 5.4, RACK_W - 2, 4.2, '#0d1013'); ctx.globalAlpha = 1;
      ctx.font = 'bold 3px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#e0674c';
      ctx.fillText(T('estanteVacio'), X_RACK + RACK_W / 2, CUADROS_Y + hTop - 2.2, RACK_W - 2);
    }
    const elegida = grande && yElegida !== undefined;
    // (27/11, el autor: "el numero 2 de las chafitas debe ser mas chico y entrar bien en el espacio que dispone"): en la
    // cajita de abajo (la fila CHICA) el digito va mas chico y centrado en su alto — entero se salia por el borde de abajo
    const chico = k === CHICO, escD = chico ? DIG_CHICO : 1, hD = 15 * FINO * escD;
    // EL NUMERO VA EN LA FLECHA (4/12, el autor: "pongamos el numero dentro de la flecha seleccionable y hagamos la flecha
    // mas grande"): las filas grandes solo lo muestran en la elegida, en oscuro sobre la flecha; las chafitas, al lado
    if (n === null) return;
    if (chico) digito(xd, yy - hD / 2, n, colDig || (n > 0 ? P.foam : VACIO), escD);
    // (…"numero mas chico y en negrita"): a 3/4, centrado en el cuerpo de la flecha, y pintado dos veces corrido un pixel
    // fino a la derecha para engordar el trazo
    else if (elegida && !varias && n > 0) {   // (17/12: con 2 o 3 dibujadas la cuenta ya se ve; con 0 dice VACIO)
      // LA CANTIDAD EN UNA CHAPITA (13/12, el autor via DEMO: "el 1 es la cantidad? ponelo en un cuadradito abajo de la
      // bomba, encima del dibujo, y saca la flecha"): una placa del color de la flecha (ambar, azul si esta fija) con
      // borde oscuro, abajo a la derecha, pisando la cola; el numero en blanco con su sombra, como iba en la flecha
      const e = 0.6, P_ = FINO * e, mas = (n | 0) > 4, bw = mas ? 8 : 4, bh = 4;
      const bx = X_RACK + RACK_W - 2 - bw, by = CUADROS_Y + hTop - 2 - bh;   // (en la esquina de abajo: pisa la aleta, no el cuerpo)
      px(bx - 1, by - 1, bw + 2, bh + 2, '#1a1206'); px(bx, by, bw, bh, colFlecha);
      ctx.globalAlpha = 0.3; px(bx, by, bw, 1, '#ffffff'); ctx.globalAlpha = 1;   // la luz de arriba
      const xF = mas ? bx + 0.5 : bx + bw / 2 - 4.5 * P_, yF = mas ? by + 0.5 : by + bh / 2 - 7.5 * P_;
      // (13/12, el autor: "el 1 en negro"): negro y engordado un pixel fino, sin sombra
      digito(xF, yF, n, '#0a0d0f', e); digito(xF + P_, yF, n, '#0a0d0f', e);
    }
  };
  // LA FLECHA: un cartelito de 4 x 5 con la punta de 3 columnas, en el aire entre el cañon y el estante
  if (yElegida !== undefined) {
    // EL VELO (4/12, el autor: "velo en el rectangulo seleccionado de color naranja con opacidad baja"): la fila elegida,
    // adentro del estante, tenida del color de la flecha (abajo de los iconos)
    { ctx.globalAlpha = 0.18; px(X_RACK + 1, CUADROS_Y + 1, RACK_W - 2, hTop - 2, colFlecha); ctx.globalAlpha = 1; }
    // (13/12: la flecha de afuera se fue — la cantidad va en su chapita, adentro; el lugar de la flecha queda vacio, igual)
  }
  // ARRIBA: el par de ala
  const ya = CUADROS_Y + 5, ala = r ? r.ala : c.ala;
  if (ala === 'tanque') {
    const cuelga = !run.tanque || (run.tanque.pilones || []).includes('ala');
    // LA INDIA del Dagger (12/10): en la suelta el medio son las del buque, asi que el tanque del centro
    // se cuenta aca arriba con los del ala — los tres tanques en una fila
    const n = r && c.ext && c.centro === 'tanque' ? (run.tanque ? (run.tanque.pilones || []).length : 3) : cuelga ? 2 : 0;
    fila(ya, 'tanque', n, n > 0 ? TANQUE_VERDE : VACIO);
    // (27/11, el autor: "a los tanques de gasolina agregarle el icono de gotita de nafta que tiene el indicador de la Chancha")
    // (17/12: con dos tanques dibujados, la gota va entre los dos, arriba; si no, en la esquina de arriba a la izquierda)
    if (n > 0 && ya === solo) gotaEn(n === 2 ? X_RACK + RACK_W / 2 : X_RACK + 3, CUADROS_Y + NOMBRE_H + 3, '#7fe08d', 0.75);   // (17/12: debajo del nombre)
  } else if (ala === 'bomba') {
    const n = r ? r.alaN : 2;
    fila(ya, 'bomba', n, n > 0 ? (verde ? SUELTA_COL : null) : VACIO, !(n > 0) || verde);
  }
  // EL MEDIO: el centro
  const yc = CUADROS_Y + 13;
  if (r) {
    const on = r.centroN > 0, atasc = on && r.trabada;
    // ATASCADA (3/12, el autor: "tiene que hacer algun efecto en el selector de bomba: temblar, como humo y metal roto"):
    // tiembla siempre un poco y fuerte en cada intento (`run.atascoT`, game.js), y echa humo y esquirlas (atascoEstante)
    const golpe = atasc ? Math.max(0, 1 - (run.t - (run.atascoT ?? -9)) / 0.9) : 0;
    if (atasc) { const a = (0.35 + 1.6 * golpe) * fuerzaUI(); ctx.save(); ctx.translate(puntoUI(Math.sin(run.t * 61) * a), puntoUI(Math.sin(run.t * 47 + 1) * a * 0.6)); }
    // (4/12, el autor: "quiza el borde deberia ser igual que la flecha"): el cuadro de la bomba del buque va del color de la
    // flecha (ambar, o azul si esta fija); verde cuando se puede soltar y rojo solo si se atasco
    if (yc === solo) bordePlaca(X_RACK, CUADROS_Y, RACK_W, hTop, on && !r.bloqueada && verde && !atasc ? SUELTA_COL : atasc ? P.warn : colFlecha);
    fila(yc, 'bomba', r.centroN, !on ? VACIO : atasc ? '#7d6a5e' : verde ? SUELTA_COL : r.bloqueada ? '#6b7680' : null,
      !on || verde || r.bloqueada || atasc);
    // TRABADA (autor, 8/10): la del buque no salio — una cruz roja encima, y queda (3/12: fija; titila mas fuerte al intentar)
    if (atasc) {
      ctx.fillStyle = golpe > 0 && Math.sin(run.t * 40) > 0 ? '#ffd2a0' : '#e8321e';
      const xX = X_RACK + RACK_W / 2, yX = yc === solo ? yMid : yc;
      for (let i = -3; i <= 3; i++) { ctx.fillRect(xX + i, yX + i, 1, 1); ctx.fillRect(xX + i, yX - i, 1, 1); }
      ctx.restore();
      atascoEstante(xX, yX, golpe);
    }
  } else if (c.centro === 'tanque') {
    const cuelga = !run.tanque || (run.tanque.pilones || []).includes('centro');
    fila(yc, 'tanque', cuelga ? 1 : 0, cuelga ? TANQUE_VERDE : VACIO);
  } else {
    // las bombas de la tecla de bomba (MSL_MAX, se recargan): cargada blanca con la punta amarilla,
    // sin ninguna la misma silueta en el gris de la placa
    // EL EXOCET (23/11): en el centro, con su dibujo; uno, y cero cuando ya salio
    if (c.exocet && (run.soloExocet || run.secundaria === 'exocet')) { const n = run.exoGastado ? 0 : 1; fila(yc, 'exocet', n, n > 0 ? null : VACIO, !(n > 0)); }
    else if (!run.sinBombas && !run.soloExocet) {
      fila(yc, 'bomba', run.msl, run.msl > 0 ? null : VACIO, !(run.msl > 0));
      // EL CASTEO DE LA BOMBA (29/11: en las islas recarga de a una en ~40 s, systems/flight.js `run.bombaRecarga`): una
      // rayita al pie de la fila que se llena
      if (run.bombaRecarga > 0 && yc === solo) { px(X_RACK + 1, CUADROS_Y + hTop - 3, RACK_W - 2, 1, '#2a3036'); px(X_RACK + 1, CUADROS_Y + hTop - 3, Math.max(1, Math.round((RACK_W - 2) * run.bombaRecarga)), 1, P.warn); }
    }
  }
  // LO ELEGIDO, ARRIBA (27/11, el autor: "arriba donde dice BRP podria decir lo que seleccionaste, MK17 o TANQUES… de a
  // uno"): un solo rotulo —antes iba siempre el nombre de la bomba, aunque estuvieras en los tanques—
  {
    const nomBomba = b => b === 'exocet' ? 'EXOCET' : b === 'mk17' ? 'MK17' : b === 'snakeye' ? 'MK82' : b === 'brp' ? 'BRP' : T('estanteBomba');
    const rot = run.secundaria === 'nada' ? '' : run.secundaria === 'tanque' && hayAla ? T('estanteTanques') : run.secundaria === 'exocet' ? 'EXOCET' : nomBomba((r && r.bomba) || h.bombaId);
    // (8/12, el autor: "cambiemos las bombas de la derecha, demosle protagonismo y texto a ARMA SECUNDARIA"): arriba del
    // nombre, SECUNDARIA en chico; el nombre de lo elegido un punto mas grande
    // (17/12, el autor via DEMO: "SECUNDARIA abajo del cuadro, un poco mas chico, en NARANJA, alineado a la derecha"): es el
    // rotulo de ayuda de este lugar (como los de etiquetasFila), en el renglon de los otros; arriba queda solo el nombre
    // (…y "centrado bajo su cuadro, como los otros", el mismo dia)
    ctx.font = 'bold 3.5px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = P.accent;
    ctx.fillText(T('estanteSec'), X_RACK + RACK_W / 2, CUADROS_Y + CUADRO + 3.4, RACK_W + 6);
    // EL NOMBRE, ADENTRO DEL CUADRO (17/12, el autor via DEMO: "el MK17 adentro del cuadrado o abajo, no flotando arriba"):
    // arriba, centrado, en una franja propia (los iconos bajan — ver NOMBRE_H en `fila`)
    ctx.font = 'bold 3.5px monospace'; ctx.fillStyle = yElegida !== undefined ? colFlecha : P.dim;
    ctx.fillText(rot, X_RACK + RACK_W / 2, CUADROS_Y + 4.2, RACK_W - 2);   // (al borde derecho: TANQUES es mas ancho que el estante)
    ctx.textAlign = 'left';
  }
  // SIN PREPARAR (12/12): desde el 17/12 es una LENGUETA que sube de atras del estante, como las de los otros relojes
  // (drawAvisosCaja, 'rack')
  // ABAJO: las chapitas (vacio si el avion no trae)
  // …SEPARADAS: son el ELEMENTO DE APOYO, no un secundario (18/11). Una raya punteada las aparta del estante y van
  // en celeste, con el digito en celeste tambien: se leen como otra cosa, que sale con su propia tecla.
  const yb = CUADROS_Y + ALTO_SEC + HUECO + 3;
  // (18/12, el autor via DEMO: "¿y los chaffs?" — en POR LA PATRIA se arranca sin chafitas hasta comprar la carta, y la caja
  // desaparecia): la caja queda siempre; sin chafitas, su 0 en gris
  {
    const n = run.chapitas | 0, APOYO = '#7fc6d8';
    fila(yb, 'chapitas', n, n > 0 ? APOYO : VACIO, !(n > 0) || Math.floor(run.t * 3) % 4 !== 0, n > 0 ? APOYO : VACIO, CHICO);
  }
}

export function drawHUD(h) {
  if (hudForzar.h) h = { ...h, ...hudForzar.h };
  if (hudForzar.run) Object.assign(run, typeof hudForzar.run === 'function' ? hudForzar.run(run) : hudForzar.run);   // (una funcion: lo que depende del reloj)
  cajasZ.length = 0; balizasZ.length = 0; zonaId = null; hudN++;
  focoIds = h.foco || [];
  soloTero = !!h.unaVida; prestaAlta(h.avionKey);
  cajaCinta = null;   // ver cintaCaja: una caja de otro cuadro no cuenta
  placas.length = 0; cajaBrujula = null;  // ver placasHud: las de este cuadro
  cajaPiloto = null;  // idem: la cara de la que sale mi voz es la de ESTE cuadro
      const { gameMode, objectiveDist, objectiveShip } = h;
  // EL PODER RASANTE llega POR SNAPSHOT y no por import, a diferencia de sus dos hermanos: el
  // lint de capas prohibe que `render` importe de `systems`, y las dos violaciones que ya existen
  // (tempo y chancha) estan en la lista de trinquete, que solo puede achicarse. La convencion 4
  // dice justamente esto — el dibujo LEE lo que el orquestador le pasa, no va a buscarlo.
  const ras = h.ras || { on: false, meter: 0, resta: 0, dur: 12 };
  // ---- LA ESQUINA DE LA CORRIDA (arriba a la izquierda) ----------------------------------------
  // QUIEN VUELA, Y NADA MAS. Todo lo que decia COMO VA LA CORRIDA se fue de esta esquina a la
  // cinta de arriba al centro, que es el renglon que significa exactamente eso (ver `cinta`).
  //
  // EL PUNTAJE ya no vive suelto aca. En los modos con objetivo directamente no esta: un contador
  // de arcade corriendo arriba a la izquierda no cambia nada de lo que haces en los proximos diez
  // segundos, y los puntos se cobran cuando la corrida termina, con una pantalla entera para
  // decirse. En POR LA PATRIA si esta —ahi el puntaje ES el juego— pero adentro de la cinta, junto
  // al kilometraje y al record, porque los tres contestan la misma pregunta.
  // ARRANCA EN EL MISMO MARGEN QUE LA CINTA Y LA PLACA DEL BLANCO (8/10, el autor: "esto tiene que estar
  // alineado"): en 3 la placa del escuadron quedaba un pixel mas arriba que el resto de la fila.
  const xIz = MARGEN, filaA = enFilaA();
  const derA = [];   // (A: odometro / puntos / contador van a la derecha, debajo de AMENAZA)
  let ty = MARGEN;
  // vidas del escuadron. Con 1 avion no se dibuja: seria un tablero de nada
  // (13/12, el autor via DEMO: "la escuadrilla vertical a la izquierda, arriba de la cara del piloto"): ya no ocupa esta
  // esquina — drawSquadPips la pone en la columna del piloto, y FUERA DE RADAR sube a su lugar
  // (17/12: la escuadrilla se dibuja DESPUES de la columna de la izquierda —mas abajo—, para saber hasta donde llego)
  // …Y JUSTO DEBAJO, EL NIVEL DE ALERTA. A NIVEL CERO TAMBIEN, por pedido del autor (11/9): que el
  // instrumento este ahi antes de que pase nada es lo que le enseña al jugador que existe —y que se
  // puede encender—. Primero eran las cuatro balizas apagadas y el radar; desde la noche del 11/9
  // es SOLO EL RADAR, gris, y las balizas entran con la primera alarma (ver drawAlerta).
  // PERO SOLO DONDE PUEDE SUBIR (`h.busqueda`, ver game.js). En una mision sin el sistema seria un
  // tablero de nada, y el HUD de este juego no muestra instrumentos que nunca van a contar algo
  // (misma regla que la Chancha sin combustible).
  vigilaAlerta(h.estrellas | 0);
  // EN LA PISTA NO ESTA (17/12, el autor via DEMO: "antes de despegar no aportan nada"): en los modos sueltos la columna
  // —ZONA RADAR, la carga, los PTS— y la placa AMENAZA no se dibujan en la pista; al despegar entran deslizando desde su borde
  if (filaA) drawAvisoMedio(h.enPista);
  const eIzq = entraPanel(h.suelto && h.enPista), dxIzq = eIzq < 1 ? -Math.round((1 - eIzq) * ENTRA_IZQ_PX) : 0;
  if (dxIzq) { ctx.save(); ctx.translate(dxIzq, 0); placaDx = dxIzq; }
  // …O SI ESTAS FUERA DEL HORIZONTE DE RADAR (PLAN_NAFTA_ALCANCE N2): el panel es el que lo dice
  // desde el 25/9, asi que en una mision con ruta tiene que estar aunque no haya sistema de busqueda.
  if (h.estrellas > 0 || h.busqueda || h.fueraRadar) {
    enZona('alerta', () => enPanel('zona', xIz, ty, anchoEsqA(), ALERTA_H, () => drawAlerta(xIz, ty, anchoEsqA(), h.estrellas | 0, h.escondite, !!h.fueraRadar, !!h.radarPropio, h.radarBandera || null)));
    ty += ALERTA_H + AIRE;
  }
  // …Y DEBAJO, LA CARGA DEL RADAR con su arma (el Sea Dart), que entra y sale sola (ver drawMisilesA). (23/11, el autor:
  // "el indicador de radar con el arma dejarlo como estaba antes… estaba perfecto": vuelve aca, en todas las vistas)
  const teVe = !h.sinRadar && plane.y > (h.radarAlt === undefined ? RADAR_ALT : h.radarAlt);
  // (19/12, el autor via DEMO: "Sí, igualalas"): LAS MISMAS PLACAS AFUERA Y EN LA CABINA — alarmas, SEA DART, SEA CAT / SEA WOLF y el
  // aviso, del mismo tamaño y en los mismos lugares. En la cabina lo que sigue (odometro, PTS, contador) va debajo del aviso
  drawMisilesA(teVe, h.seawolf); ty = misilesAbajoA() + (filaA ? 0 : AVISO_ALA_H + 1 + AIRE);
  // PERSECUCION no tiene objetivo NI record: la cinta no tiene contra que medir, asi que el
  // kilometraje se queda aca como contador abierto — la forma que le toca cuando no hay meta.
  if (objectiveDist <= 0 && gameMode !== 'survival') { if (filaA) derA.push(['odo', 46, (x, y) => drawOdo(x, y)]); else { enZona('odo', () => drawOdo(xIz, ty)); ty += 12 + AIRE; } }
  // EL PUNTAJE EN EL CICLO (16/10: "los puntos en ambos modos siempre se muestran"). En POR LA PATRIA
  // ya esta en la cinta de arriba; en el ciclo la cinta es del blanco, asi que va su placa aca.
  // (y en LAS ISLAS, que no tienen cinta: el sobrevuelo junta puntos — 23/11)
  if (h.brujula && !(gameMode === 'cycle' && h.suelto)) { if (!filaA) { enZona('pts', () => enPanel('pts', xIz, ty, 46, 12, () => drawPuntos(xIz, ty))); ty += 12 + AIRE; } }
  // EL CONTADOR DE LA MISION (26/11, el autor: "arriba un contador separado del mensaje principal: una cosa es la accion que
  // se solicita y otra el contador general de la mision activa"): BALSAS 1/2 en su placa, debajo de los puntos
  if (h.contador) { if (filaA) derA.push(['contador', anchoContador(h.contador), (x, y) => drawContador(x, y, h.contador)]); else { enZona('contador', () => drawContador(xIz, ty, h.contador)); ty += 12 + AIRE; } }
  enZona('avisoAlarmas', () => enPanel('radio', xIz, misilesAbajoA() + 1, Math.min(84, anchoEsqA()), AVISO_ALA_H, () => drawAvisoAlarmas(xIz, misilesAbajoA() + 1, Math.min(84, anchoEsqA()))));
  if (dxIzq) { ctx.restore(); placaDx = 0; }
  if (run.squad > 1) enZona('squad', drawSquadPips); else enZona('squad', drawPeruSolo);   // (17/12: los Mirage del PERU, con o sin escuadrilla)
  if (h.informe) enZona('informe', () => drawInforme(h.informe));
  // EL ATAJO DEL TALLER (18/10): con aviones con fallas, la tecla que los manda a todos a reparar
  // (4/12, el autor: "esto no debe aparecer… debe ser parte de opciones"): el atajo del taller ya no se anuncia en vuelo; esta en
  // PAUSA / OPCIONES → CONTROLES → ESCUADRILLA (data/controles.js 'Taller')
  // LA CINTA: contra el buque si hay objetivo, contra tu record si es POR LA PATRIA.
  //
  // EL RECORD ES DE POR LA PATRIA Y DE NINGUN OTRO MODO. `rasante_frontal_best` es UN numero
  // global: mientras lo escribia cualquier modo, una corrida de CICLO o del ARENA podia inflar el
  // maximo que se veia en otro lado. Y en los modos con objetivo la corrida ni siquiera es
  // comparable — termina cuando llegas al buque, no cuando te matan, o sea que el puntaje lo decide
  // la distancia y no como volaste. POR LA PATRIA es el unico donde una corrida es una corrida:
  // infinita, sin objetivo, y se acaba cuando te caes.
  // EL CARTEL (core/cartel.js) va ANTES de la cinta: baja desde atras de ella y vuelve a esconderse ahi
  // LAS ISLAS (21/11, el autor: "en ISLA o ARENA este indicador pierde sentido: quitarlo y usar ese espacio para los
  // toasts de mensajes, apareciendo desde arriba hacia abajo y luego se van por la derecha"): sin la cinta de km
  islasHud = !!h.brujula;
  enZona('cartel', drawCartel);
  zonaId = 'cinta';
  // (21/11, el autor: "dentro de la cabina la barra de arriba molesta; en el tutorial, una vez que la explica, que
  // desaparezca"): `sinCinta` la saca (game.js: en cabina, y en el tutorial fuera de su explicacion)
  // VIENTOS · DESTREZA (4/12): en vez de los km a un objetivo que no existe, los aros pasados y los puntos
  if (h.aros) drawArosBar(h.aros);
  else if (islasHud || h.sinCinta) { /* sin cinta */ }
  else if (objectiveDist > 0) drawObjectiveBar(objectiveDist, objectiveShip, h.goalKind, h.vuelta, h.sueltaYa, h.ruta, h.chanchaFr, h.busca, h.zonaRadar, h.escape, h.barrido);
  else if (gameMode === 'survival') drawCorridaBar();
  zonaId = null;
  // LA AMENAZA de los modos sueltos (cuanto aprieta el mundo ahora, data/modos_sueltos.js OLEADA): chica,
  // arriba a la derecha — en el CICLO, debajo del filo derecho de la cinta, que ahi llega hasta el borde
  if (filaA) {
    // (A, ronda 2) la esquina derecha: los PTS en la fila, y debajo, pegadas al borde, las rayitas de AMENAZA y los contadores
    let yR = MARGEN;
    // (19/12, el autor via DEMO: en el TUTORIAL, sin PTS; lo de abajo no sube: las esquinas no se corren)
    if (!h.aros) { if (!h.tutorial) enZona('pts', drawPuntosA); yR += FILA_A + 2; }
    if (h.suelto && h.oleada && !h.enPista) { enZona('amenaza', () => drawAmenazaA(yR, h.oleada)); yR += AMEN_H + 2; }
    for (const [id, w, f] of derA) { enZona(id, () => f(W - MARGEN - Math.ceil(w), yR)); marcaPanelDer(yR + 12); yR += 12 + AIRE; }
  }

  // EL CONTADOR DE MISION SE FUE (playtest 29/8). «MISION 3/14» arriba del todo era lo unico del
  // HUD que hablaba del MENU y no del vuelo: en que numero de la campaña estas no cambia nada de lo
  // que haces en los proximos diez segundos, y lo dice el briefing antes de despegar. Encima ocupaba
  // el renglon mas visible de la pantalla, que ahora se lo queda la ruta.


  // AVISO DE ROCE "! SUBI !" — es un ESTADO persistente (estás rozando la superficie), no un
  // evento, asi que vive en el HUD fijo arriba del velocimetro y parpadea como el resto de los
  // ---------- AVISOS DE ALTURA, pegados al altimetro ----------
  // El aviso de RADAR estaba arriba de todo y el de ROCE flotaba suelto, pero los dos hablan de
  // LO MISMO que el altimetro: estas demasiado alto (te ven) o demasiado bajo (te matas). Estar
  // lejos del numero que los causa obligaba a barrer la pantalla. Ahora comparten una sola fila,
  // justo encima de la velocidad y la altura.
  //
  // EL RADAR YA NO AVISA ACA (11/9): su carga es una placa que entra desde la izquierda, pegada al
  // panel de alerta (ver drawMisilesA). En el centro queda solo el roce, que es muerte en segundos.
  const scraping = run.scrapeVib > 0.6;
  // LOS AVISOS SE APOYAN ARRIBA DE LOS RELOJES (11/9), o arriba de la caja de charla si hay una
  // (`h.charlaTecho`, lo mide game.js): desde que velocidad y altura pasaron a relojes, el centro de
  // la fila de abajo esta ocupado, y un "¡SUBI!" tapado por la charla es un aviso que no existe.
  // De abajo hacia arriba: el aviso de roce (piso-8) y la niebla.
  const piso = h.charlaTecho == null ? CUADROS_Y : h.charlaTecho;
  const warnY = piso - 8;
  // (el PELIGRO del roce ya no va aca: es un cartel SOSTENIDO arriba, que parpadea — 8/10, game.js)
  void scraping; void warnY;

  // (NIEBLA: aca iba una barra que se vaciaba — cuanto faltaba para salir del banco. Se fue el
  // 29/9 por pedido del autor: no hace falta mostrar cuanto tarda en irse, el jugador se da cuenta
  // cuando se va. Del banco avisa el cartel BANCO DE NIEBLA al entrar, y la vista que se corta.)

  // (VELOCIDAD y ALTURA eran texto aca, abajo al centro, hasta el 11/9: ahora son relojes — ver
  // EL CENTRO, mas abajo. Sus colores de aviso se fueron con ellos, a las agujas.)
  ctx.textAlign = 'center';

  // --- aviso de la banda superior ---
  // Arranca DEBAJO de la barra de objetivo cuando esta existe (ocupa y=14..30); si no hay mision,
  // sube y queda compacto. Antes esta banda tenia dos filas (radar y viento); el radar se mudo
  // abajo junto al altimetro, asi que el viento sube a la fila que quedo libre — si no, quedaba
  // un hueco flotando en el medio de la pantalla.
  // …y la cinta cierra en y=15, no en 31: el aviso sube con ella en vez de dejar un hueco.
  const topBase = (objectiveDist > 0 || gameMode === 'survival') ? 24 : 20;

  // (el VIENTO EN CONTRA titilaba aca, arriba al centro: desde el 26/11 sale de atras del altimetro — drawAvisosCaja)
  void topBase;

  // LA RACHA junto al avión, en DOS TIEMPOS (12/9). Ya no se escriben multiplicadores: el x5 /
  // x10 / x25 que crecia de tamaño al lado del avion era un numero que nadie leia volando a ras
  // del agua, y competia con el avion justo cuando hay que mirarlo. Queda una PALABRA y una
  // BARRA, del mismo ancho, que se leen como un solo cartelito, y que dicen dos cosas distintas
  // segun en cual de los dos tiempos estes (ver core/aguante.js):
  //
  //   PERFECTO, en naranja  — la altura es la buena y la barra CARGA. Cuatro segundos.
  //   RASANTE, en azul      — el estado ya esta puesto y la barra es el PULSO: sector azul,
  //                           indicador que va y viene, y un toque de gas adentro por pasada.
  //
  // El puntaje sigue multiplicando en flight.js (`run.multShow`): lo que se fue es el numero.
  // SALE DONDE PERFECTO CARGA (PERF_ALT), y no donde paga el x10: desde que los dos techos se
  // separaron, `run.mult === 10` dejaba a la franja de 4,5 a 6 cargando en secreto.
  // (6/12, el autor: en la pista "aparecio RASANTE PERFECTO… y queda congelado": quieto en el suelo esta debajo de
  // PERF_ALT, pero ahi no se carga nada) — `h.enPista`, la carrera del despegue
  // (17/12, el autor via DEMO: la veda de 1200 m sigue, pero adentro el cartelito NO aparece — `run.vedaRas`, systems/flight.js)
  // LA RACHA ROTA (25/12): el cartelito se queda hasta que terminan de caer los pedazos, aunque el poder ya se haya ido
  const roto = run.rjRoto && run.t >= run.rjRoto.t && run.t - run.rjRoto.t < RAS_JUEGO.ROTO.MARCA ? run.rjRoto : null;
  if (cfg.poderes !== false && !run.exoPil && !h.enPista && (roto || !(run.vedaRas && !ras.on && !run.aguante) && (run.aguante || plane.y <= PERF_ALT || ras.on))) {   // (5/12: el Exocet no tiene RASANTE)   // sin poderes, ni el cartel
    // proj() devuelve coordenadas de MUNDO (grilla 480x270) y el HUD razona en la de DISEÑO
    // (320x180): hay que dividir por U. Es el unico punto del HUD anclado al mundo.
    const pw = proj(plane.x, plane.y, PZ);
    // (EN CABINA no va pegado al avion —el avion es la camara y caia en el parabrisas—: abajo a la derecha, en la
    // consola, al lado de los carteles — 20/11)
    const s = enCabina() ? { x: W / 2 + 58, y: H - 4 } : { x: pw.x / U, y: pw.y / U };
    // TRES RENGLONES, de arriba a abajo: la palabra, la barra del pulso y —solo en RASANTE— el
    // temporizador de la ventana. Todo el cartelito subio 2 px para hacerle lugar al tercero.
    // (27/11, el autor: "que la barra rasante al lado del avion no pase por encima del mismo… corramos un poco mas lejos la
    // barra flotante, para que no pise la animacion del avion"): mas afuera, y mas todavia con el poder puesto (el avion crece)
    const bx = s.x + (ras.on || roto ? 44 : 32), by = s.y - 7;
    const enEstado = run.aguante === 1;
    // EL DESTELLO DEL ACIERTO: la palabra y el sector se van al claro por un pestañeo. Es el
    // unico "si" que da el estado, y tiene que caber en el tiempo que queda hasta el proximo.
    const golpe = enEstado && run.t - run.aguGolpe < 0.12;
    // EL TOQUE ERRADO TITILA EL INDICADOR EN NARANJA. Va en el INDICADOR y no en el sector porque
    // el error fue donde estaba LA AGUJA, no donde estaba el azul: el cartel tiene que aparecer
    // en la cosa que el jugador miro mal. Y naranja y no rojo porque lo que se quemo es el reloj
    // de abajo, que es naranja — el color dice QUE se perdio, no solo que algo salio mal.
    // Titila (no se queda prendido) por la misma razon que el destello del acierto es un
    // pestaneo: el proximo cruce llega en ~0,33 s y un aviso sostenido taparia el siguiente.
    const errado = enEstado && run.t - run.aguErr < AGU_ERR_T && Math.sin(run.t * AGU_ERR_HZ) > 0;
    // LETRA POR LETRA sobre el ancho de la barra, con PASO ENTERO y el bloque centrado — el mismo
    // criterio que los rotulos de barraPoder, y por la misma razon: con paso fraccionario el
    // redondeo de cada letra cae distinto y RASANTE (7 letras en 24 px) salia "R AS AN TE".
    // Se pierde medio pixel de ancho a cada lado y se gana que el espaciado sea siempre igual.
    // EL RENGLON DE ARRIBA CUENTA (13/9). Antes decia siempre RASANTE; ahora, apenas empezas a
    // acertar, pasa a ser el contador — x1, x2, x3… — porque el nombre del estado ya lo dijo el
    // cuadro en que entraste y lo que importa desde ahi es cuanto llevas. La palabra RASANTE se
    // mudo ABAJO, donde es el tanque de concentracion.
    // TRES MODOS, Y SE EXCLUYEN (15/9):
    //   · cargando PERFECTO  → la palabra suelta y su barrita de carga
    //   · en la racha        → hasta el 4to acierto la palabra suelta; del 4to en adelante se
    //                          convierte en BARRA y empieza a llenarse, vacia, igual que la que
    //                          estaba abajo de MOMENTUM
    //   · en el flow         → la misma barra, vaciandose
    // Lo que NO puede pasar es lo que se veia antes: decir PERFECTO con el poder puesto, y dibujar
    // la barrita naranja de carga encima. Son estados distintos y ahora el `else if` lo garantiza.
    // EL MINIJUEGO (25/12, RAS_JUEGO; core/ras_letras.js): con el poder puesto las letras son la vida y la aguja sigue. Lo mismo que la racha, con SU estado:
    // congelada, la palabra va en hielo y abajo corre lo que le queda; al borde, la ultima letra titila
    const rj = ras.on && !roto ? run.rj : null, enFlow = ras.on && !rj && !roto;
    // LA BARRA SE MUDO ARRIBA DE MOMENTUM (pedido del autor, 23/9: "que deje de estar al lado del
    // avion"). Aca quedan la PALABRA y el PULSO; lo que se llena y se gasta —la concentracion y el
    // flow— va en su barra del tablero, con la forma que tenia antes del 13/9 (ver barraPoder mas
    // abajo). En el flow el cartelito de aca no dibuja nada.
    // (27/11, el autor: "el RASANTE llenarlo en el mismo lugar encima de la barra azul, quitarlo del nombre de TERO, y que
    // cuando se vaya gastando este en el mismo lugar en el costado"): la PALABRA es la carga — en la racha se prende una
    // letra por acierto (las apagadas en el surco) y en el flow se van apagando de atras para adelante, con la barrita
    // que se vacia debajo. Ya no hay barra al lado del piloto
    {
      const pal = T(enEstado || enFlow ? 'mult_rasante' : 'mult_perfect');
      const nL = 7;   // (22/12: las del logo, en los dos idiomas)
      const prendidas = enEstado ? Math.min(nL, Math.round(nL * Math.min(1, concSeg(run.aguN) / AGU.CONC_MIN))) : nL;
      // SIN FONDO: el recuadro oscuro detras de la palabra era una mancha pegada al avion. La
      // palabra va en NEGRITA, que es lo que la sostiene sobre el mar a 5 px.
      // (27/11, el autor: "el texto RASANTE que se va gastando, achicarlo, y migrar los efectos de consumo de barra que tenia
      // el poder encima de la imagen del piloto"): en el flow la palabra va mas chica y la barrita trae lo de barraPoder —
      // el titileo del color, el bisel claro y las chispas de la punta que se quema
      // (27/11: "la palabra rasante debe tener el mismo ancho que la barra"): de punta a punta de la barra, siempre
      // (4/12, el autor: "y el R A S A N T E tambien"): en la racha y en el flow, los casilleros del demo (render/pulsoRas.js)
      // (22/12, el autor: "Quizas puede ser el logo rasante? y cuando se completa se le pone la barrita de abajo y las 3 estrellas con
      // las malvinas"): las letras del logo; en la racha se prende una por acierto y, con el poder puesto, el logo entero — la linea es
      // la barra que se gasta y las estrellas y las islas brillan en fila, en oro ("no usar rayos azules porque ya son del turbo")
      // (22/12: "sin letras… por cada acierto aparece la R con la fuente del logo", "cuando este completo la barra de abajo se va y se
      // reemplaza por el logo"; en la carga, "RASANTE arriba, barra en medio mas finita, y abajo PERFECTO con misma fuente mas chica"):
      // las letras no se mueven de lugar entre un estado y otro; lo que cambia es lo de abajo
      const yL = by - 4.3 - RACHA_W * 0.124;
      if (roto) logoRoto(bx, yL, RACHA_W, run.t - roto.t, RAS_JUEGO.ROTO.AVISA, RAS_JUEGO.ROTO.CAE, roto.erro ? '#ff3b24' : '#8d979c', roto.erro ? '#ffb09c' : '#d5dcdf');
      else if (rj) {
        const peligro = rj.hielo <= 0 && rj.n <= RAS_JUEGO.BORDE, tit = peligro && Math.sin(run.t * (9 + 4 * (RAS_JUEGO.BORDE - rj.n))) < 0;
        logoLetras(bx, yL, RACHA_W, rj.n - (tit ? 0.65 : 0), rj.t - rj.tOk < 0.12, rj.hielo > 0 ? run.t : null, rj.hielo > 0);
      } else if (enFlow) {
        const fr = Math.max(0, Math.min(1, ras.dur > 0 ? ras.resta / ras.dur : 0));
        logoLetras(bx, yL, RACHA_W, nL * fr, false, run.t);   // ("destellos brillosos de a partes como si estuviese hecho de oro el logo")
        logoPie(bx, yL, RACHA_W, fr, run.t, ras.dur - ras.resta);
      } else if (enEstado) logoLetras(bx, yL, RACHA_W, prendidas, golpe);
      else { logoLetras(bx, yL, RACHA_W); palabraLogo(pal, bx + RACHA_W / 2, by - 0.07, 2.2, RACHA_W); }   // (22/12: PERFECTO de punta a punta, y tan lejos de la barra como RASANTE)
    }
    // EL GOLPE DEL TOQUE (3/12, run.rasLuz de systems/flight.js): e va de 0 a 1 en RAS_LUZ_S; al errar, la barra TIEMBLA
    const RAS_LUZ_S = 0.4, rl = run.rasLuz && !enFlow && !roto ? run.rasLuz : null, rlE = rl ? (run.t - rl.t) / RAS_LUZ_S : 1;
    const rlVivo = rlE >= 0 && rlE < 1, rlJx = rlVivo && !rl.ok ? puntoUI(azarUI(15) * 4 * (1 - rlE) * fuerzaUI()) : 0;
    ctx.save(); ctx.translate(rlJx, rlVivo && !rl.ok ? puntoUI(azarUI(16) * 2 * (1 - rlE) * fuerzaUI()) : 0);
    if (roto) {
      // DONDE ERRO: la barra tiembla, la aguja queda clavada en rojo con su cruz y la zona donde habia que tocar titila
      const u = run.t - roto.t, K = RAS_JUEGO.ROTO, a = Math.min(1, (K.MARCA - u) / 0.35), ax = bx + posAguja(roto.f) * RACHA_W, tm = Math.max(0, 1 - u / 0.4);
      ctx.save(); ctx.globalAlpha *= a; ctx.translate(Math.sin(u * 85) * 2.2 * tm, Math.sin(u * 61) * 1.1 * tm);
      barraCaja(bx, by - 1, RACHA_W, RAS_BAR, undefined, undefined, 0, true, RAS_PIE);
      if (u > 0.5 || Math.floor(u * 14) % 2 === 0) sectorZona(bx, by - 1, RACHA_W, RAS_BAR, roto.sec, roto.w, ORO);
      if (roto.erro) {
        agujaToque(ax, by - 1, RAS_BAR, '#ff3b24');
        const cy = by - 1 + RAS_BAR / 2, r = 3.4 + 3 * Math.max(0, 1 - u / 0.14);
        for (const [c, g] of [['#07090a', 2.6], ['#ff3b24', 1.3]]) { ctx.strokeStyle = c; ctx.lineWidth = g; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax - r, cy - r); ctx.lineTo(ax + r, cy + r); ctx.moveTo(ax + r, cy - r); ctx.lineTo(ax - r, cy + r); ctx.stroke(); }
      }
      // (25/12, el autor: "la palabra erraste no hace falta… mientras le dejes por unos segundos el lugar donde apreto": la aguja clavada y la zona, solas)
      ctx.restore();
    } else if (rj) {
      const w = anchoSector(rj.ac) * (run.aguAncho || 1), hielo = rj.hielo > 0, ok = rj.t - rj.tOk < 0.12, mal = rj.t - rj.tMal < AGU_ERR_T && Math.sin(rj.t * AGU_ERR_HZ) > 0;
      const vy = barraCaja(bx, by - 1, RACHA_W, RAS_BAR, undefined, undefined, 0, true, RAS_PIE), cw = w * RAS_JUEGO.CENTRO;
      sectorZona(bx, by - 1, RACHA_W, RAS_BAR, rj.sec, w, ok ? '#ffffff' : hielo ? '#8fd3f2' : ORO);
      if (!hielo) sectorZona(bx, by - 1, RACHA_W, RAS_BAR, rj.sec + (w - cw) / 2, cw, '#fff3c4', '#ffffff');   // el centro: tres seguidos congelan
      agujaToque(bx + posAguja(rj.f) * RACHA_W, by - 1, RAS_BAR, mal ? P.accent : rj.t - rj.tVuelta < 0.25 ? '#8fd3f2' : '#ffffff');   // (celeste: acaba de cambiar de sentido)
      const fr = Math.max(0, Math.min(1, hielo ? rj.hielo / (rj.hieloMax || 1) : rj.apaga / apagaRas(rj.t)));
      alta.barraLuz(bx, vy, RACHA_W, RAS_PIE, Math.max(0.04, fr), hielo ? '#8fd3f2' : P.accent);
      // LOS CENTROS SEGUIDOS que hacen falta para congelarla (25/12: se veian como puntos sueltos): un casillero por cada uno, se llenan de hielo
      if (!hielo) for (let i = 0, N = RAS_JUEGO.CADENA + rj.hielos; i < N; i++) { const y = by + RAS_BAR - 1.4 - i * 2.4; px(bx + RACHA_W + 2, y, 2.4, 1.9, '#07090a'); px(bx + RACHA_W + 2.4, y + 0.4, 1.6, 1.1, i < rj.centro ? '#bfeaff' : '#3a4a52'); }
    } else if (enFlow) {
      // EN EL FLOW NO HAY NADA MAS QUE LA BARRA: ni pulso, ni ventana, ni carga. La racha se
      // termino —o es barra o es poder— y el cartel se simplifica igual que se te simplifica la
      // cabeza. Ese vaciarse del cartelito ES el aviso de en que estado estas.
    } else if (!enEstado) {
      // LA CARGA: sin carril, solo lo cargado — 4 s de PERFECTO y se abre el estado.
      barraCaja(bx, by - 2.7, RACHA_W, RAS_FINA, P.accent, '#ffe0a0', Math.min(1, run.streak / AGU.CARGA), false);
    } else {
      // EL PULSO. Barra BLANCA con un solo sector AZUL, y un indicador de 1 px que va de punta a
      // punta. Hay que darle un toque de gas mientras pasa por el azul; el sector se corre en
      // cada acierto y se va cerrando, y el indicador acelera. La barra dice las tres cosas que
      // el jugador necesita —donde, cuando y cuanto margen— sin un solo numero.
      const w = anchoSector(run.aguN) * (run.aguAncho || 1);   // (25/12: con la carta que la ensancha se dibujaba mas angosta de lo que valia)
      // SURCO OSCURO Y SECTOR AZUL. El carril era BLANCO y el sector azul encima, y con la barra de
      // concentracion —tambien azul— justo arriba, el cartelito se leia al reves: lo encendido
      // parecia ser el carril y lo apagado el sector. Ahora el azul es SIEMPRE el poder y lo que
      // hay que acertar, el gris es lo vacio, y lo unico que se sale de esa regla es el reloj de
      // abajo, que es naranja porque mide TIEMPO y no poder.
      // (22/12, el autor: "que el espacio azul sea amarillo y listo"): la zona, en el dorado del logo
      // (4/12, el autor: "la aguja del toque azul debe ser igual en el juego… ambas barras deben ser las mismas"): la caja,
      // las marcas, el sector y la aguja con cabeza y punto del demo del tutorial (render/pulsoRas.js), a 5 de alto
      const vy = barraCaja(bx, by - 1, RACHA_W, RAS_BAR, undefined, undefined, 0, true, RAS_PIE);
      sectorZona(bx, by - 1, RACHA_W, RAS_BAR, run.aguSec, w, golpe ? '#ffffff' : ORO);
      // el indicador pasa a CLARO: sobre el surco oscuro, el negro de antes desaparecia. Sobresale
      // 1 px arriba y abajo para leerse como una aguja que cruza y no como un pedazo de la barra.
      agujaToque(bx + posAguja(run.aguF) * RACHA_W, by - 1, RAS_BAR, errado ? P.accent : '#ffffff');
      // EL TEMPORIZADOR DE LA VENTANA, debajo del pulso. Es lo que el estado se sostiene SOLO —el
      // avion va clavado como un crucero mientras le quede— y acertar el azul lo vuelve a llenar.
      // Se VACIA en vez de crecer, que es el mismo idioma que el reloj del escondite: lo que se
      // vacia se lee como "lo que te queda", y lo que crece se leeria como algo cargandose.
      // El surco detras es lo gastado: sin el, una raya corta no dice de cuanto era.
      // VA EN NARANJA Y DE 1 PX: naranja porque es un RELOJ y en este tablero los relojes son del
      // acento (la carga de PERFECTO, la Chancha, el cañon), y azul ya lo dice todo lo que es el
      // rasante — con las dos barras azules el ojo las leia como una sola cosa partida. Fina para
      // que sea el renglon MAS liviano de los tres: el pulso es lo que hay que mirar.
      // EL RELOJ VA ABAJO DE TODO. Lo tuve arriba media hora por un malentendido mio y se leia
      // mal: la ventana es lo que se te ESTA ACABANDO, y lo que se acaba se mira al pie.
      const fr = Math.max(0, Math.min(1, run.aguVen / ventanaAgu(run.aguN)));
      // CUANDO QUEDA POCO, PARPADEA APAGANDOSE (el mismo criterio que las balizas): un cambio de
      // color seria un dato nuevo que aprender; el titileo se ve de reojo, sin mirar el cartel.
      if (fr > 0.28 || Math.sin(run.t * 9) > 0) alta.barraLuz(bx, vy, RACHA_W, RAS_PIE, Math.max(0.04, fr), P.accent);
    }
    ctx.restore();
    // ACERTAR O ERRAR, SOBRE LA BARRA (3/12, el autor: "la zona azul deberia parpadear o tirar particulas alrededor, y si
    // clickeas en el error, particulas negras y temblar la barra, aguja roja, y en acierto aguja amarilla"):
    //   ACIERTO: la zona azul PARPADEA (azul ↔ blanco) y larga chispas azules y blancas alrededor; la aguja, amarilla
    //   ERROR:   la barra tiembla (arriba, el translate), salen particulas NEGRAS de donde paso la aguja; la aguja, roja
    // (25/12, el autor: "mas particulas… algo mas parecido a dorado. O chispas"): CHISPAS — trazos que salen rapido de donde estaba la aguja, se curvan y se
    // enfrian de blanco a oro y a naranja; en el centro, mas; al congelar, un estallido. Errar: pocas y rojas
    const gl = run.rasLuz; if (gl && gl.f != null && run.t >= gl.t) chispasRas(bx + posAguja(gl.f) * RACHA_W, by - 1 + RAS_BAR / 2, run.t - gl.t, gl.ok ? gl.n || 1 : 0, gl.t);
    if (rlVivo && rl.ok && rl.w > 0 && Math.floor(rlE * 8) % 2 === 0) { ctx.save(); ctx.globalAlpha *= 0.55 * (1 - rlE); ctx.fillStyle = '#ffffff'; ctx.fillRect(bx + RACHA_W * rl.sec, by - 1, RACHA_W * rl.w, RAS_BAR); ctx.restore(); }   // el parpadeo de la zona que tocaste
  }
  rasAlPuntaje();
  // borde encendido según la racha
  if (run.rasLevel > 0) {
    ctx.globalAlpha = 0.05 * run.rasLevel + Math.max(0, Math.sin(run.t * 6)) * 0.04 * run.rasLevel;
    px(0, 0, W, 3, P.accent); px(0, H - 3, W, 3, P.accent);
    px(0, 0, 3, H, P.accent); px(W - 3, 0, 3, H, P.accent);
    ctx.globalAlpha = 1;
  }

  // horizonte artificial, en el centro del grupo del vuelo (ver ADI)
  exoFila = !!(h.exo && run.exoPil) && upgrade('aviones') && !enCabina();
  suFila = (h.avionKey === 'supere' || exoFila) && !enCabina();
  skyFila = esSkyhawk(h.avionKey); pintaAvion = PINTA_AVION[h.avionKey] || 'verde'; enAlarma.clear(); pideOjo.clear();
  SU = suFila ? { falla: {}, h } : null;
  if (exoFila) drawPanelExo(prestaSu());   // (23/12) el misil por dentro
  else if (SU) drawPanelSu(prestaSu());   // (22/12) el Super Etendard: panel negro
  else if (!enCabina()) chapaFila();   // (19/12) la chapa, antes que nada de la fila
  alTablero(xVuelo(1), CUADROS_Y, drawADI, 13);

  // LA FILA de cuadrados de abajo, en los tres grupos de la cabina (ver CUADRO / X_* arriba).

  // LOS CARTELES QUE SALEN DE ATRAS DE CADA CAJA (antes de la fila: quedan detras y asoman por arriba)
  drawAvisosCaja();
  // LA CARA DEL PILOTO, en la esquina de la fila (ver drawPiloto).
  enZona('piloto', () => enPanel('piloto', PIL_X(), PIL_Y() - 8, PILOTO.lado, PILOTO.alto + 8, () => drawPiloto(h.charlaVoz, h.pilotoAvion, h.exo && run.exoPil && upgrade('aviones') ? 'EXOCET' : h.avionNombre), null, false));
  enZona('pirueta', () => enPanel('piloto', PIL_X(), PIL_Y() - 8, PILOTO.lado, PILOTO.alto + 8, drawPirueta, null, false));
  zonaId = 'fila';   // (lo que sigue es la fila del tablero: la mira filaFija)

  // ---- LA NAFTA (izquierda, al lado de SALUD) y LA CHANCHA (derecha, con lo que se carga) ------
  // La chancha solo con COMBUSTIBLE: SI — un reloj que nunca se va a poder usar es ruido ocupando
  // un cuadrado. La nafta queda al lado de SALUD: son los dos que dicen si volves o no.
  const xNafta = X_NAFTA, xCha = X_CHANCHA;
  // CON RUTA (PLAN_NAFTA_ALCANCE N3) el reloj cuenta KM y no %, la aguja toma el color de la zona de
  // gasto en la que volas, y la marca larga es el BINGO: cuando la aguja la cruza hacia abajo, lo que
  // queda ya no alcanza para terminar la mision ni volando perfecto. Ese es el critico, no el 25%.
  const nf = h.nafta;
  // (28/11, el autor, el Sheffield con el tanque lleno: "qué es esto, por qué está en rojo y lleno"): con la Chancha
  // TODAVIA POR USAR el bingo no manda — la salida esta pensada para cargar en el camino y el viaje entero no entra en
  // un tanque—: ahi el critico es el 25 % de siempre, y la marca del bingo aparece cuando la Chancha ya paso
  const chPend = !!nf && cfg.fuelOn && h.chanchaViva !== false && !chGastada();
  const bajo = run.exoPil ? false : nf && !chPend ? nf.km < nf.bingo : run.fuel < 25;   // (el Exocet: su nafta roja no avisa)
  // …Y MIENTRAS LA CHANCHA PASA NAFTA (pedido del autor 24/9): borde y aguja en verde. Es el mismo
  // verde de la caja de conexion, asi que los dos lugares dicen lo mismo a la vez.
  const chS = chSnap(), cargando = !!chS && !!chS.cargando;
  // LO QUE ENTRO (15/10, el autor: "marcar la diferencia entre lo que estaba y lo que llenaste, y una vez
  // desconectado ese verde se desvanece"): al empezar a cargar se anota la nafta que habia; mientras
  // carga, una FRANJA verde va de esa marca a la de ahora. Al soltarse, el verde (borde, aguja y franja)
  // se apaga en CARGA_FUNDE segundos y el reloj vuelve a ser el de siempre.
  const ahoraC = performance.now() / 1000;
  if (cargando) { if (cargaDesde === null) cargaDesde = run.fuel; cargaHasta = run.fuel; cargaFinT = ahoraC; }
  const verdeC = cargaDesde === null ? 0 : cargando ? 1 : Math.max(0, 1 - (ahoraC - cargaFinT) / CARGA_FUNDE);
  if (!cargando && cargaDesde !== null && verdeC <= 0) cargaDesde = null;
  // LA ZONA DE GASTO va ADENTRO del cuadrado, como flechas (27/9, el autor): dos rojas para arriba
  // = mayor gasto, un guion = normal, dos verdes para abajo = ahorro. Antes era el NOMBRE de la zona
  // escrito arriba del reloj ("GASTO MEDIO"): una palabra mas que leer en el tablero.
  if (pide(run.fuel < 60 || (nf && !chPend && nf.km < nf.bingo * 1.3) || verdeC > 0, 'nafta')) {
    const colAguja = bajo ? (Math.sin(run.t * 10) > 0 ? P.warn : P.dim) : nf && h.zonaGasto ? GASTO_COL[h.zonaGasto] : P.foam;
    // (23/11, el autor: "la nafta: una barra verde que indique la nafta, tal como hicimos con el gas, y que la aguja
    // represente eso literal; el 100 % mas chico para quitarle ruido"): el mismo arco ancho que el gas (naftaArco)
    alTablero(xNafta, CUADROS_Y, () => naftaArco(xNafta, CUADROS_Y, {
      val: run.fuel / 100, bajo, cargando, cortes: cortesTanques(), tanquesN: run.tanque ? run.tanque.tanques.length : 0,
      bingo: nf && !chPend ? Math.min(1, nf.bingo / nf.cap) : null,
      carga: verdeC > 0 ? [cargaDesde / 100, Math.max(cargaDesde, cargaHasta) / 100, verdeC] : null,
      colAguja: verdeC > 0 ? mezclaCol(colAguja, SUELTA_COL, verdeC) : colAguja,
      // EN LITROS (29/11, el autor: "el reloj de nafta dice 2136km, prefiero litros"): con o sin ruta, lo que queda en
      // litros de ESTE avion (core/nafta.js litrosQuedan); la cuenta y el bingo siguen en km por dentro
      txt: run.exoPil ? String(Math.round(run.fuel)) : String(Math.round(litrosQuedan(run.tanque, h.avionKey, run.fuel) / 10) * 10), uni: run.exoPil ? '%' : 'L' }));
    if (nf && h.zonaGasto) flechasGasto(xNafta + CUADRO - 7 - (run.tanque ? run.tanque.tanques.length : 0) * 3.4, CUADROS_Y + 3, h.zonaGasto);   // (4/12: a la izquierda de los tanques)
  }
  // NAFTA BAJA (19/11, el autor): la caja de la nafta larga su cartel mientras estes bajo el critico (25%, o el
  // BINGO con ruta) y la Chancha no este cargando. Se dibuja con los demas en drawAvisosCaja (al cuadro siguiente).
  avisoSostenido('nafta', bajo && !cargando, T('bar_fuelLow'));
  // CHANCHA EN CAMINO (23/11, el autor: "el feedback de la chancha no queda claro, debe ser el mismo espacio de NAFTA BAJA
  // pero encima, en verde"): mientras viene, sostenido arriba de la caja de la nafta (y arriba de NAFTA BAJA si esta).
  // Los NO (CHANCHA YA USADA, NO LISTA…) salen en rojo en el mismo lugar (game.js `avisoCh`)
  // (29/11, el autor: "cuando la llamas tarda y no se sabe cuanto"): el cartel lleva los SEGUNDOS que faltan; la que
  // espera (`espera`, aparece cuando trepas) no tiene reloj y queda sin numero
  // (7/12, el autor: "si la llame y esta viniendo… que diga CHANCHA EN CAMINO (que aparezca devuelta el cartel)… si ya
  // cargo… CHANCHA RECARGANDO COMBUSTIBLE. Sin dialogo"): llamarla de nuevo con ella en curso (game.js pedirChancha →
  // `chanchaReaviso`) vuelve a sacar el cartel; con ella ya en la cita dice RECARGANDO y queda mientras este
  { const c = chSnap(), viene = !!c && c.fase === 'eta';
    if (!c || c.fase !== 'cita') chRecarga = false;
    avisoSostenido('nafta~ch', viene || chRecarga, T(viene ? 'chAv_viene' : 'chAv_recarga'), CH_AVISO_VERDE, 'nafta', true); }   // (4/12, el autor: "el contador de CHANCHA EN CAMINO debe estar solo en el indicador de la chancha, no en el texto verde")
  // LAS ISLAS (19/11, el autor: "donde esta mi indicador de chancha para poder llamarla?"): ahi no hay barra
  // que llenar —se pide cada tanto, gratis—, asi que el reloj mide la ESPERA: `h.chIslas` (0..1, 1 = se puede)
  const ch = chSnap(), cv = h.chIslas != null ? h.chIslas : chMeter(), gastada = h.chIslas != null ? false : chGastada();
  // …y solo si la mision la TIENE (`h.chanchaViva`, por snapshot): una mision con `chancha: false`
  // no puede pedirla, y un reloj lleno y en verde ahi es un boton que miente.
  const gCh = falHud('reabast');
  if (cfg.fuelOn && (h.chanchaViva !== false || gCh >= 3) && pide(cv >= 1 || gastada || !!ch || !!h.chIdaLista || gCh > 0 || h.chIslas != null || !!h.chCupo)) {
    // EL FINAL DE LA ESCALA ES LA EMERGENCIA: cuando la aguja llega al icono, la Chancha se puede
    // pedir. Con una cita en curso el numero cuenta lo que importa — cuanto falta para que llegue,
    // cuanto dura la ventana, o cuanto tanque va entrando.
    const enCita = !!ch && (ch.fase === 'eta' || ch.conn || ch.win > 0);
    // LISTA: cargada al tope, sin gastar y sin cita en curso. Todo el reloj se pone verde (ver
    // verdeListo): es la unica luz del tablero que dice "esto ya lo podes usar".
    const lista = (cv >= 1 || !!h.chIdaLista) && !gastada && !enCita, verde = verdeListo();
    // ENGANCHADO, EL RELOJ ES DE ELLA (pedido del autor 24/9): la aguja y el numero pasan a ser su
    // RESERVA, que baja mientras te pasa nafta. Antes mostraba TU tanque, y un numero de la Chancha
    // que subia no se entendia.
    const suReserva = !!ch && ch.conn;
    // LAS ISLAS (20/11, el autor: "la Chancha no hace falta que sea un indicador asi, puede ser solo un icono que va
    // cargando como cuando esta en reparacion el avion, y en otro lado"): la silueta con su aro que se llena, arriba de
    // la nafta (en cabina, en su relojito del tablero)
    // (21/11: EN TODOS LADOS — el lugar de la fila es de la TEMPERATURA)
    if (CHANCHA_ICONO) {
      // LA CUENTA DE LA LLEGADA (29/11, el autor: "la Chancha tarda y no se sabe cuanto"): mientras viene, el aro avanza
      // de la llamada a la llegada (`etaTot`, systems/chancha.js) y adentro van los SEGUNDOS que faltan, en vez de la gotita
      const cuenta = enCita && ch.fase === 'eta' && !ch.espera && ch.etaTot > 0;
      // (16/12, CH_MODO) EL CUPO POR MODO: en el CICLO las que quedan del tramo (1/2), en PATRIA la espera (m:ss, el aro se llena)
      const cupo = !enCita ? h.chCupo : null, esp = cupo && cupo.espera > 0 ? cupo : null;
      // (16/12) en el CICLO: el aro se llena hacia el buque en que viene sola, y adentro los buques que faltan
      const cic = cupo && cupo.faltan != null ? cupo : null;
      const f = suReserva ? ch.reserva : cuenta ? 1 - ch.eta / ch.etaTot : enCita ? 1 : esp ? 1 - esp.espera / esp.tot
        // (17/12, el autor via DEMO: "ese numero no tiene nada que ver con el icono"): en el CICLO el aro dice solo el ESTADO —
        // lleno con la llamada extra en mano, vacio sin ella—; cuando viene sola lo dice la barra del objetivo (drawBarraCh)
        : cic ? (cic.extra > 0 ? 1 : 0) : gastada ? 0 : h.chIdaLista ? 1 : cv;
      const txt = enCita ? (ch.fase === 'eta' ? (ch.espera ? '' : Math.ceil(ch.eta) + 's') : ch.conn ? Math.round(ch.reserva * 100) + '%' : '')
        : esp ? Math.floor(esp.espera / 60) + ':' + String(esp.espera % 60).padStart(2, '0') : cic ? ''
        : lista ? '' : h.chIslas != null ? h.chIslasS + 's' : Math.round(cv * 100) + '%';
      // (7/12, el autor: "si chancha en camino se muestra en verde, el contador con la barra que carga DEBE ESTAR EN VERDE. y
      // la gota en general tambien mismo verde y si esta cargando dejamos en gris"): en curso, el verde del cartel EN CAMINO;
      // enganchada pasando nafta, gris
      chanchaIcono(f, lista ? verde : enCita ? (ch.conn ? P.dim : CH_AVISO_VERDE) : P.dim, txt, lista,
        cuenta ? Math.max(0, Math.ceil(ch.eta)) : null, h.chCupo && h.chCupo.faltan != null ? h.chCupo.extra : null);
      donde.chancha = enCabina() ? [X_NAFTA + CUADRO / 2, CUADROS_Y - 11] : [CH_NAFTA.x, CH_NAFTA.y];
    } else
    reloj(xCha, CUADROS_Y, conFalla({
      // la de la IDA planificada no depende de la barra: aguja al tope y LISTA, aunque la barra este baja
      val: suReserva ? ch.reserva : gastada ? 0 : h.chIdaLista ? 1 : cv, ico: 'chancha', fin: 'emergencia',
      critico: !!ch && ch.fase === 'cita' && ch.win < 8,     // la ventana de la cita se esta cerrando
      icoCol: lista ? verde : P.dim,
      borde: lista ? verde : null,
      finCol: lista ? verde : P.warn,
      // LA AGUJA SE QUEDA BLANCA (pedido del autor, 12/9): el verde lo dicen el borde, el icono y el
      // numero. Teñirla tambien era pintar de verde el unico trazo que se lee como MEDIDA.
      col: gastada ? P.dim : lista ? P.foam : P.crest,
      txt: enCita ? (ch.fase === 'eta' ? (ch.espera ? '--' : Math.ceil(ch.eta) + 's')
        : ch.conn ? Math.round(ch.reserva * 100) + '%' : ch.espera ? '--' : Math.ceil(Math.max(0, ch.win)) + 's')
        : h.chIdaLista || (h.chIslas != null && cv >= 1) ? T('ch_lista') : h.chIslas != null ? h.chIslasS + 's' : Math.round(cv * 100) + '%',
      txtCol: lista ? verde : ch && ch.conn ? P.accent : ch && ch.fase === 'cita' && ch.win < 8 ? P.warn : P.dim }, gCh));
    if (!CHANCHA_ICONO) marcaFalla(xCha, CUADROS_Y, gCh);
  }

  // ---- EL RADAR PROPIO (15/10, data/radar_propio.js): solo en los aviones que lo llevan ------------
  // (el autor: "no es un cuadrado asi: un cuadrado como el radar de arriba a la izquierda, pero azul y con
  // la silueta del avion en el medio, arriba de las armas a la derecha")
  // (…y despues: "o ponelo entre medio de los elementos de abajo, en esos espacios": en el hueco entre el
  // grupo del vuelo y el de lo que se carga, centrado en la fila)
  // (19/11: arriba del grupo de la derecha — el hueco de la fila se lo llevo la cara del piloto)
  // (23/11, el autor: "el poder de radar debe estar como item, esta demasiado colgado en el aire, y que tenga formita
  // de radar"): EN LA FILA, en el hueco que dejo la Chancha (ahora icono arriba de la nafta), como un reloj mas —
  // redondo, con su barrido y el avioncito de la placa del piloto—. Si ese hueco esta tomado (el termometro en la
  // cabina o con la brujula), vuelve arriba del grupo de la derecha, como antes.
  // (el hueco se ocupa cuando el termometro va ahi: en la cabina o con brujula; sin termometro —Super Etendard— queda libre)
  // (26/11, el autor: "la UI en islas tiene el radar encima de otro indicador, pongamos tal cual esta en pasillo;
  // respetemos la consistencia de la UI"): afuera de la cabina la fila es SIEMPRE la del pasillo — temperatura en el
  // lugar del mach, radar en el de la Chancha—; la brujula (islas y POR LA PATRIA) sube arriba de la temperatura
  // (27/11, el autor: "la brujula tiene que estar SIEMPRE, en todos los aviones y en todos los modos"): la BRUJULA tiene su
  // lugar fijo en la fila —el hueco de la Chancha, entre el gas y el cañon— y el RADAR PROPIO, si el avion lo lleva, sube
  // arriba del grupo de la derecha
  // (28/11, el autor, con la captura del Super Etendard en el Sheffield: "40 veces dije lo mismo"): sin termometro
  // —el Super Etendard— la fila quedaba con un HUECO en el lugar del termometro y el radar colgado arriba.
  // EL RADAR, SIEMPRE EN EL MISMO LUGAR (29/11, el autor: "el radar queda en un lado con el Neptune y en otro con el Super
  // Etendard… en el Neptune esta desalineado con el resto de la UI", y su regla del 27/11: "UI fija, misma fila en todos
  // los aviones y modos"): el lugar dependia del avion —el del termometro si no lo tenia, el de la brujula si no habia
  // brujula, si no arriba del grupo de la derecha, fuera de la fila—. Ahora tiene SU lugar fijo en la fila, para todos
  // los aviones, en las islas y en el pasillo: pegado a la izquierda del grupo de lo que se carga (el radar tambien se
  // carga y se gasta), en el hueco entre el GAS y la brujula. Misma y, mismo cuadro y mismo aire que los demas.
  // (30/11, el autor, captura del Super Etendard: "BUG, el radar esta encimado… hay un espacio vacio ahi"): el lugar de
  // al lado del GAS no existe —la fila son 320 y el radar ahi pisaba al GAS—. Va EN EL HUECO DEL TERMOMETRO (al lado de
  // la nafta), que sin termometro queda vacio. Si el avion lleva termometro (el hueco esta tomado), arriba de la brujula.
  // (tools/regresion.mjs "la fila del tablero" lo vigila en el pre-commit, y npm run tablero en Electron con LAS ISLAS)
  // (6/12, el autor, captura del Neptune en la mancha de aceite: el radar seguia flotando arriba de la brujula con termometro):
  // LA BRUJULA SE ACHICA A LA ESQUINA DE LA SALUD (brujulaChica) Y EL RADAR TOMA SU LUGAR en la fila, en todos los aviones
  // y modos afuera de la cabina. Nada arriba de la fila (tools/regresion.mjs 'ningun indicador arriba de otro').
  const X_RADAR = X_CHANCHA;
  const radarEnFila = !enCabina();
  // (25/11, el autor: "el icono del radar en ISLAS de cualquier avion debe ser el mismo de pasillo, mismo tamaño y todo"):
  // con el hueco tomado (las islas: brujula y termometro) va EL MISMO RELOJ, arriba del grupo de la derecha. La placa
  // chica queda solo para la cabina.
  const radarArriba = !radarEnFila && !enCabina();
  const yRadarArriba = CUADROS_Y - AIRE - CUADRO;
  cajaRadarP = !radarP.tiene ? null : radarEnFila ? { x: X_RADAR, y: CUADROS_Y, w: CUADRO, h: CUADRO }
    : radarArriba ? { x: X_CARGA, y: yRadarArriba, w: CUADRO, h: CUADRO } : { x: X_CARGA, y: CUADROS_Y - AIRE - ALERTA_H, w: RADAR_W, h: ALERTA_H };
  if (radarP.tiene) {
    if (radarEnFila) radarReloj(X_RADAR, CUADROS_Y);
    else if (radarArriba) radarReloj(X_CARGA, yRadarArriba);
    else if (CABINA_ANCLAS.radar) { enTablero = true; enPanel('radar', X_CARGA, CUADROS_Y, CUADRO, CUADRO, () => radarReloj(X_CARGA, CUADROS_Y), null, false); enTablero = false; }
    else radarPropio(X_CARGA, CUADROS_Y - AIRE - ALERTA_H);
  }
  donde.radar = radarEnFila ? [X_RADAR + CUADRO / 2, CUADROS_Y] : radarArriba ? [X_CARGA + CUADRO / 2, yRadarArriba]
    : [X_CARGA + Math.round(RADAR_W / 2), CUADROS_Y - AIRE - ALERTA_H];
  donde.chancha = [X_CHANCHA + CUADRO / 2, CUADROS_Y];
  donde.chapitas = [X_RACK + RACK_W / 2, CUADROS_Y];

  // ---- SALUD (izquierda, bajo la cara) y el CAÑON (derecha, con lo que se carga) ----------------
  // SALUD en la esquina, pegada a la cara del piloto (pedido del autor). El cañon no se gasta: se
  // RECARGA solo enfriandose, asi que es de los que se cargan.
  // SALUD (ver relojSalud): se pide si la chapa no esta entera o si la amarilla bajo. El umbral es
  // 0,97 y no 1 por el mismo motivo que el 0,05 del cañon: sube y baja sola volando rasante.
  const xSalud = X_SALUD;
  // (6/12: la brujula, chica, en la SALUD — solo en los aviones con RADAR PROPIO, que se lleva su lugar de la fila. El
  // autor: "dejemos la version chica en los aviones donde no tienen espacio y en el resto… donde estaba, en version
  // indicador grande")
  // (6/12, el autor, con el Neptune: "NEPTUNE CON RADAR TIENE ESPACIO"): la chica SOLO si la fila no tiene un lugar libre.
  // La grande va en su lugar (entre gas y cañon); si ahi esta el radar, en el primer lugar que este avion deja libre en
  // este cuadro: el del termometro (sin termometro: el Super Etendard) o el del cañon (sin cañon: el Neptune)
  xBrujula = enCabina() ? null : !radarP.tiene ? X_CHANCHA : !h.temp ? X_MACH : run.sinCanon ? X_CANON : null;
  const bruChica = enCabina() || xBrujula !== null ? null : (h.brujula || h.brujulaPasillo || null);
  if (pide((conSalud() && run.integ < 100) || amarilla() < 0.97 || !!bruChica, 'salud')) relojSalud(xSalud, CUADROS_Y, bruChica);
  if (!SU) danoVuelan(xSalud + 13, CUADROS_Y + 13);   // (12/12) los "-N" del daño, al reloj de SALUD
  const gCa = falHud('canon');
  if (!run.sinCanon && pide(run.heat > 0.05 || run.overheat || gCa > 0, 'canon')) {   // (sin cañon no hay reloj: 17/10)
    // EL CAÑON no tiene municion que contar —dispara hasta recalentarse y se traba hasta enfriar—,
    // asi que el reloj marca TEMPERATURA, con la zona roja donde se traba. Uno por METRALLA: el
    // simple de siempre, o el atornillado de plata o de oro (ver relojCanon).
    relojCanon(X_CANON, CUADROS_Y, run.metralla);
    if (gCa >= 2 && !SU) alTablero(X_CANON, CUADROS_Y, () => vidrioRoto(X_CANON, CUADROS_Y));
    marcaFalla(X_CANON, CUADROS_Y, gCa);
  } else if (run.nuncaCanon && xBrujula !== X_CANON) relojCanonVacio(X_CANON, CUADROS_Y);   // (18/12) la fila es la misma en todos

  // ---- EL CENTRO: LOS CUATRO DEL VUELO (playtest 11/9) -----------------------------------------
  // VELOCIDAD, MACH, ALTITUD y GAS, en relojes como los del resto de la fila. Pedido del autor con
  // fotos de la cabina del A-4 Skyhawk, que era toda analogica: la idea es que el jugador mire abajo
  // y sienta lo mismo que nuestros pilotos — un tablero lleno de agujas. El numero sigue al pie de
  // cada uno: la aguja dice "mas o menos cuanto" de reojo, y el numero "cuanto" cuando hay tiempo.
  //
  // Arman la "T" con el horizonte (ver ADI y xVuelo): VELOCIDAD, horizonte, ALTITUD y GAS — las
  // cuatro agujas que no paran de moverse. El MACH se fue a la derecha: sale de la misma velocidad y
  // cambia despacio, asi que no necesita estar adelante.
  const xRack = X_RACK;
  // VELOCIDAD, en km/h. La aguja toma el color de lo que la esta empujando —turbo o racha en acento,
  // postcombustion en rojo, viento en contra en cresta—, que eran las etiquetas del numero de antes.
  //
  // DOS TOPES EN LA ESCALA (11/9): EL MAXIMO DEL AVION sin turbo (marca BLANCA) y con turbo (marca
  // NARANJA, bastante mas a la derecha). No son "hasta donde llego ahora" —eso ya lo dice la aguja—
  // sino hasta donde puede llegar: son dos numeros fijos (ver TOPE), la misma cuenta con la que vuela
  // el avion llevada al limite. Lo unico que los mueve es la AVERIA, que baja los dos a la vez.
  // La marca de Mach 1 se fue de aca: el Mach tiene su propio reloj, con la suya.
  //
  // Y CON TURBO CAMBIAN LA AGUJA Y EL ICONO, los dos juntos: la aguja es BLANCA y se pone naranja
  // solo con turbo (antes tambien se teñia con la racha y con el viento, y entonces el naranja no
  // queria decir nada), y el icono pasa de dos flechas finas en gris a las mismas dos GRUESAS en
  // acento. Y EL BORDE DE LA PLACA se prende en acento, FIJO: sin titilar, porque el turbo no es una
  // alarma — el titileo es el idioma del peligro (ver bordeCritico) y prestarselo lo gastaria.
  const kmh = run.spd * KMH_U, mach = machNow(run.spd);
  // (30/11, el autor: "los valores de velocidad y todo bajo el efecto azul de la poscombustion"): con turbo, AZUL
  const colVel = run.boost ? AB_NEON : P.foam;
  const ef = effects(run.integ, cfg.dmgMode);
  // (REGULADOR, 7/12, el autor: "esta marca es el tope del turbo, deberia variar segun el gas"): las dos marcas siguen a la palanca
  // (12/12) con la misma cuenta que el vuelo (core/muescas.js velMuesca, GAS_ZONAS.VEL)
  const regV = cfg.vert === 'reg', regK = regV ? velMuesca(run.throttle) : 1;
  const tope = b => TOPE[b ? 1 : 0] * ef.spd * regK / VEL_TOPE;
  const marcasVel = [[tope(false), P.foam]];
  // EL TURBO EN LAS DOS ULTIMAS ZONAS (12/12, el autor: "el turbo debe ser posible lanzar en las ultimas dos zonas"): en el
  // REGULADOR, con la palanca en 50 o menos
  // la marca y la franja del turbo no estan — ahi no hay turbo (y el arco azul se apaga, abArco)
  const turboAca = ef.turbo && (!regV || turboEn(run.throttle));
  if (turboAca) marcasVel.push([tope(true), AB_NEON]);
  // …Y LA FRANJA DE ENTREMEDIO EN ACENTO, como la del cono en el Machmetro: ese tramo de la escala
  // es el que SOLO se alcanza con turbo. La zona dice "esto te lo da el turbo" sin una palabra.
  const zonasVel = turboAca ? [[tope(false), tope(true), AB_NEON]] : [];
  // SIN TURBO PARA SIEMPRE (la averia paso el escalon del medio): el vidrio se raja y la marca
  // naranja no esta. El avion no vuelve a llegar ahi en toda la corrida.
  reloj(xVuelo(0), CUADROS_Y, { cy: 16, val: kmh / VEL_TOPE, ico: run.boost ? 'turbo' : 'vel',
    icoCol: run.boost ? AB_NEON : P.dim, col: colVel, marcas: marcasVel, zonas: zonasVel,
    roto: dmgShown() && !ef.turbo, borde: run.boost ? AB_NEON : null,
    txt: String(Math.round(kmh)), uni: 'km/h', txtCol: run.boost ? AB_NEON : P.dim,
    ab: run.abCarga ?? 1, rayos: !!run.boost });
  // MACH, aparte, como en el A-4. Lo que esta en acento es el regimen del cono (core/mach.js) y la
  // marca larga, otra vez, Mach 1.
  const fM = m => (m - MACH_DE) / (MACH_A - MACH_DE);
  // (21/11, el autor: "el reloj de mach en la cabina, pero en tercera persona un reloj mucho mas chico DENTRO de la
  // velocidad, en un extremo de arriba, que indique los mach mas a nivel general: 0 1 2 3 4"): afuera de la cabina
  // el machimetro grande se va y queda el chiquito, en la esquina de arriba a la derecha del velocimetro
  // (23/11, el autor: "la aguja extra en velocidad esta al pedo"): sin el mach chico en tercera persona
  const bru = h.brujula || h.brujulaPasillo;   // (la de las islas, o la de relleno de POR LA PATRIA)
  if (enCabina() && !bru) reloj(X_MACH, CUADROS_Y, { val: fM(mach), ico: 'mach', col: mach >= M_CONO ? P.accent : P.foam,
    zonas: [[fM(M_CONO), 1, P.accent]], marcas: [[fM(1), P.foam]],
    txt: mach.toFixed(2), txtCol: mach >= M_CONO ? P.accent : P.dim });
  // ALTITUD, en metros y con la escala ESTIRADA ABAJO (raiz cuadrada): el juego entero pasa en los
  // primeros veinte metros, y con una escala lineal el rasante eran dos marcas. Rojo el agua, acento
  // la franja del rasante (x10), y la marca larga roja es el techo del radar DE LA FASE (llega en `h`).
  // La aguja se pone roja y parpadea con cualquiera de los dos peligros de altura: te ven, o rozas.
  // …Y HASTA ARRIBA DE TODO (16/11, el autor: "que el altimetro tambien marque hasta arriba"): el carril
  // (hasta FLY_TOP) se queda con las tres cuartas partes del dial, con su raiz de siempre, y LO ALTO
  // (ALTO.TECHO) entra en el ultimo cuarto. La marca blanca es la capa de nubes.
  const fA = a => a <= FLY_TOP ? 0.75 * Math.sqrt(Math.max(0, a / FLY_TOP))
    : 0.75 + 0.25 * Math.sqrt(Math.min(1, (a - FLY_TOP) / (ALTO.TECHO - FLY_TOP)));
  const techo = h.radarAlt === undefined ? RADAR_ALT : h.radarAlt;
  // (sin radar, arriba del techo no te ve nadie: la aguja no se pone roja por altura, solo por rozar)
  const rozando = run.scrapeVib > 0.6;
  // LA ZONA DEL RADAR (23/11, el autor: "que el indicador de altura tenga una barra por encima de los indicadores, que
  // arranca en el valor de altura que representa al radar… verde radar, mas oscuro con lineas mas claras pasando por
  // adentro; la aguja cuando pasa por esa zona se pone verde parpadeante, como el borde y toda la barra… una onda
  // radioactiva"). Con radar: la franja del techo para arriba, que se levanta con la barra del escaneo; adentro (te
  // ven), aguja, borde, numero y franja en verde titilando. Rozar sigue siendo rojo: es otro peligro.
  const radarOn = !h.sinRadar && !h.fueraRadar, enRadar = radarOn && plane.y > techo && !rozando;
  const latido = Math.sin(run.t * 14) > 0;
  // …Y EN LA SUELTA (data/blanco.js), LA ALTURA DE SOLTAR en verde: la franja del dial, la marca
  // larga donde la bomba empieza a armarse, y la aguja verde mientras estes adentro. Era una regla
  // aparte a la derecha de la pantalla y no se entendia (playtest 23/9): la altura ya tiene reloj.
  const sa = h.sueltaAlt, enSuelta = !!sa && plane.y >= sa[0] && plane.y <= sa[1];
  // LAS TRES ZONAS DE GASTO (PLAN_NAFTA_ALCANCE §3.6, solo con ruta): la franja interior del dial,
  // en su color. Mayor gasto abajo, menor arriba de todo. En el reloj de nafta la zona son flechas
  // (flechasGasto), sin texto.
  const zg = h.zonaGasto;
  // la zona por ALTURA, no la de la nafta: con el rasante la nafta ahorra (flechas verdes), pero la
  // franja que se prende es la de donde estas parado
  const zAqui = ZONAS_GASTO.find(z => plane.y >= z.desde).id;
  const franjas = zg ? ZONAS_GASTO.map((z, i) =>
    [fA(Math.max(0, z.desde)), i ? fA(ZONAS_GASTO[i - 1].desde) : 1, GASTO_COL[z.id], z.id === zAqui]) : null;
  // LOS DIVISORES DE LA NAFTA (26/9, el autor: "quiza con el divisor verde de pegarle al barco se
  // entiende"). La marca larga es lo que el ojo ya aprendio a leer como "aca empieza algo": la usan
  // el techo del radar y la altura de soltar. Dos, en los dos bordes que cambian la plata:
  //   · donde EMPIEZA EL AHORRO (gasto menor, la cita con la Chancha), en su azul
  //   · donde TERMINA EL GASTO MAYOR, en su naranja
  // Van ANTES que la del radar en la lista: si coinciden (el borde de abajo es RADAR_ALT a
  // proposito) manda el rojo del radar, que es el que te mata.
  const divNafta = zg ? [[fA(ZONAS_GASTO[0].desde), GASTO_COL.menor], [fA(ZONAS_GASTO[1].desde), GASTO_COL.mayor]] : [];
  // EL ALTIMETRO FALLADO (PLAN_FALLAS): leve tiembla, media ATRASA (la aguja sigue a la altura con medio
  // segundo de retraso), TOTAL muerto — se vuela a ojo, sin la banda de soltar
  const gAl = falHud('altimetro');
  altLag += (plane.y - altLag) * Math.min(1, (gAl === 2 ? 2 : 60) / 60);
  const altVista = gAl === 2 ? altLag : plane.y;
  // LA ALTURA BAJA (7/12, el autor: "La altura debe estar en rojo completamente si estoy en 0 o 1, luego parpadear cuando
  // estoy por debajo de los 5; a partir de los 6 ya esta normal, y marcar con un mensaje que sea ALTURA BAJA")
  const altR = Math.round(altVista), altRojo = altR <= ALT_BAJA.ROJO, altTit = !altRojo && altR <= ALT_BAJA.TITILA;
  const altEnRojo = altRojo || (altTit && Math.sin(run.t * ALT_BAJA.LATE) > 0);
  reloj(xVuelo(2), CUADROS_Y, conFalla({ val: fA(altVista), ico: 'alt', critico: rozando && !altRojo && !altTit, franjas,
    ...(altRojo || altTit ? { icoCol: altEnRojo ? P.warn : undefined } : {}),
    rafaga: run.rafagas ? { desde: fA(run.rafagas.desde), lleno: fA(run.rafagas.lleno), act: run.rafagas.act } : null,
    radar: radarOn ? { desde: fA(techo), crece: h.radarScan == null ? 1 : h.radarScan, on: enRadar } : null,
    col: altRojo || altTit ? (altEnRojo ? P.warn : P.foam) : rozando ? (Math.sin(run.t * 30) > 0 ? P.warn : '#7d2f1e') : enRadar ? (DAL.on ? DAL_COL.radarClaro : latido ? RADAR_VERDE.punta : RADAR_VERDE.onda) : enSuelta ? SUELTA_COL : plane.y <= BANDA_ALT ? P.accent : P.foam,
    zonas: [[0, fA(1.2), P.warn], [fA(1.2) + 0.01, fA(BANDA_ALT), P.accent]].concat(sa ? [[fA(sa[0]), fA(sa[1]), SUELTA_COL]] : []),
    // sin marca de techo FUERA DE RADAR: no hay techo (PLAN_NAFTA_ALCANCE N2)
    marcas: divNafta.concat(h.fueraRadar || h.sinRadar ? [] : [[fA(techo), RADAR_VERDE.eje]]).concat(sa ? [[fA(sa[0]), SUELTA_COL]] : [])
      // EL SALTO: la altura del buque debajo de tu linea, en amarillo, desde que soltas hasta el cruce
      .concat(h.saltoAlt != null ? [[fA(h.saltoAlt), SALTO_COL]] : []).concat([[fA(ALTO.NUBES), P.foam]])
      // EL TECHO DE PERFECTO (21/11, el autor: "marcar el limite final de perfecto"): con los poderes, la marca larga
      // en el acento donde PERFECTO deja de cargar — abajo de esa raya se carga el RASANTE
      .concat(cfg.poderes !== false ? [[fA(PERF_ALT), P.accent]] : []),
    // …y EL BORDE DE LA PLACA en verde, FIJO mientras estes en altura de soltar (se lee de reojo sin
    // buscar la aguja, como el borde del turbo en el velocimetro) y TITILANDO cuando ademas es el
    // momento de soltar: el mismo latido que la cinta y el estante.
    borde: altRojo || altTit ? (altEnRojo ? P.warn : null) : h.sueltaYa ? (titilaSuelta() ? SUELTA_COL : null) : enRadar ? (DAL.on ? DAL_COL.radar : latido ? RADAR_VERDE.punta : RADAR_VERDE.lejos) : enSuelta ? SUELTA_COL : null,
    txt: String(Math.round(altVista)), uni: 'm', txtCol: altRojo || altTit ? (altEnRojo ? P.warn : P.dim) : rozando ? P.warn : enRadar ? (DAL.on ? DAL_COL.radarClaro : RADAR_VERDE.punta) : P.dim }, gAl));
  avisoDal = gAl >= 3 ? null : altRojo || altTit ? 'mal' : h.sueltaYa ? (titilaSuelta() ? 'suelta' : null) : enRadar ? 'radar' : enSuelta ? 'suelta' : null;
  // LA ALTURA TRABADA (LAS ISLAS desde arriba, autor 19/11: "marcar locked o un candado en el marcador de
  // altura"): desde la vista cenital la altura queda clavada, y el reloj lo dice con un CANDADO en la punta
  // de arriba a la derecha y el borde fijo en el color del candado
  if (SU) Object.assign(SU.alt, { est: altRojo || altTit || rozando ? 'mal' : enRadar ? 'radar' : enSuelta ? 'suelta' : plane.y <= BANDA_ALT ? 'bajo' : '', aviso: h.sueltaYa ? (titilaSuelta() ? 'suelta' : '') : enRadar ? 'radar' : enSuelta ? 'suelta' : '',
    marcasSu: [[fA(ALTO.NUBES), '', 'nube']].concat(cfg.poderes !== false ? [[fA(PERF_ALT), P.accent]] : []).concat(h.saltoAlt != null ? [[fA(h.saltoAlt), SALTO_COL]] : []) }), SU.fija = !!h.altFija;
  else if (h.altFija) alTablero(xVuelo(2), CUADROS_Y, () => {
    const x = xVuelo(2) + CUADRO - 8, y = CUADROS_Y + 2, c = P.accent;
    px(x + 1, y, 3, 1, c); px(x + 1, y + 1, 1, 2, c); px(x + 3, y + 1, 1, 2, c);   // el arco
    px(x, y + 3, 5, 3, c); px(x + 2, y + 4, 1, 1, '#0b0f12');                    // el cuerpo y el ojo de la llave
    bordePlaca(xVuelo(2), CUADROS_Y, CUADRO, CUADRO, c);
  });
  // LA BRUJULA (LAS ISLAS, autor 19/11: "poner la brujula como control adicional, que en pasillo practicamente no
  // se usa, es relleno, pero aca si"): solo cuando viene `h.brujula` (islas.js `brujula`), en el hueco entre el
  // vuelo y lo que se carga (no: en el del MACH, ver abajo). La rosa GIRA (arriba es hacia donde va el morro, la rayita fija), N en acento, y el
  // OBJETIVO es un triangulo naranja en el borde con su distancia abajo.
  // (VA EN EL LUGAR DEL MACH: el hueco de al lado del gas es el de la Chancha, que en las islas tambien va)
  // …Y EN POR LA PATRIA TAMBIEN (23/11, el autor: "aunque no sirva tanto, para rellenar y que el usuario se acostumbre a
  // todos los controles, exactamente en el mismo lugar que isla"): `h.brujulaPasillo`, sin objetivo
  // (26/11, el autor: "estoy harto de que la UI de pasillo difiera de la isla… no puede haber 2 indicadores uno arriba del
  // otro"): la regla del PASILLO — la brujula va en el lugar del termometro solo si el avion no lo tiene; nunca apilada.
  // Con termometro, el rumbo al objetivo lo da la marca en pantalla (game.js, con su flecha al costado si quedo atras)
  if (bru && enCabina()) drawBrujula(X_MACH, CUADROS_Y, bru);
  // (afuera de la cabina: GRANDE en el lugar libre de la fila —xBrujula—; si la fila esta llena, chica en la SALUD — 6/12)
  else if (bru && xBrujula !== null) { drawBrujula(xBrujula, CUADROS_Y, bru); cajaBrujula = SU ? zonaSu('brujula') : { x: xBrujula, y: CUADROS_Y, w: CUADRO, h: CUADRO, grande: true }; }
  // (21/11, el autor: "no pongas arriba el coso, metelo todo en horizontal"): en la fila, en el lugar que era el
  // reloj de la Chancha (que paso a ser el icono de arriba de la nafta)
  // (21/11, el autor: "el indicador de temperatura del lado izquierdo: nafta, temperatura, velocidad, nivel"): en
  // tercera persona va donde estaba el machimetro grande (el mach chico vive en el velocimetro); con la brujula de las
  // islas en ese lugar, y en la cabina, se queda donde estaba
  tempX = !enCabina() ? X_MACH : X_CHANCHA;
  if (h.temp) drawTemperatura(tempX, CUADROS_Y, h.temp);
  marcaFalla(xVuelo(2), CUADROS_Y, gAl);
  if (((cfg.vert === 'planeo' || cfg.vert === 'planeo_m') && (run.sosten ?? 1) <= 0 || cfg.vert === 'reg' && run.regPerdida) && plane.vy < -0.3) flechaBaja(xVuelo(2), CUADROS_Y);
  // GAS: la palanca, leida como las RPM de un tablero de verdad. Era la corredera vertical del borde
  // derecho; sin nafta, la aguja parpadea (el reloj de nafta, a la izquierda, dice por que).
  // (SIN BORDE CRITICO, por pedido del autor: el gas se opera, no avisa. Sin nafta avisa la nafta.)
  const suaveG = cfg.vert === 'planeo' || cfg.vert === 'planeo_m';
  // (REGULADOR, 7/12, el autor: "la barra de gas debe estar llena hasta donde esta la aguja"): la franja ES la palanca
  const regG = cfg.vert === 'reg';
  alTablero(xVuelo(3), CUADROS_Y, () => gasArco(xVuelo(3), CUADROS_Y, run.throttle, regG ? run.throttle : run.sosten ?? 1, suaveG || regG, run.fuel <= 0, null));

  // ---- EL PODER DEL JUGADOR, arriba de su cara (ver barraPoder) ---------------------------------
  // QUEDO UNO SOLO (13/9). La barra del RASANTE se fue entera, y con ella su lengueta LISTO y su
  // reloj de la esquina. No es orden: es que no tenian nada que mostrar. El poder dejo de cargarse
  // con tiempo en la banda —afuera de la racha marcaria cero siempre— y sus segundos ahora los
  // cuenta la PALABRA que sale al lado del avion, que se llena con los aciertos y se vacia al
  // usarse. El reloj de la esquina decia lo mismo, pero lejos de donde estas mirando.
  //
  // LO QUE SE PIERDE, y es a proposito: la barra tambien hacia de propaganda. Estaba siempre en
  // pantalla y le enseñaba al que volaba alto que abajo habia algo esperandolo. Ahora eso solo se
  // descubre bajando — que es el juego.
  const tv = tempoMeter();
  const altoPod = PODER_H + 2;                                   // la placa de la barra
  const yPod = PIL_Y() - AIRE - altoPod;   // pegada a la cara, con el mismo aire
  // …y en una mision SIN PODERES no esta: una barra que no se puede usar es un boton que miente
  if (cfg.poderes !== false) {
    // (23/11, el autor: "la barra de momentum: quitarle el texto, hacerla mas chica y ponerla entre el nombre y la cara
    // del piloto para ahorrar espacio"): la dibuja drawPiloto (barritaMomentum); aca queda solo la del RASANTE, que
    // toma el lugar que era de la placa del MOMENTUM
    void tv;
    // …Y ARRIBA, LA DEL RASANTE (volvio, 23/9). La MISMA forma que tenia antes del 13/9 —la placa,
    // el nombre adentro, el celeste de mar— y la FUNCION de ahora: aparece recien cuando la racha
    // empieza a juntar concentracion (4to acierto) y se llena; con el flow puesto se va GASTANDO; y
    // cuando se termina, DESAPARECE. No hay lengueta LISTO: el flow no se lanza, te agarra.
    const llenando = false;   // (27/11: la carga y el gasto del RASANTE van en la palabra, al lado del avion)
    if (llenando) {
      const fr = ras.on
        ? (ras.dur > 0 ? ras.resta / ras.dur : 0)
        : Math.max(0, Math.min(1, (concSeg(run.aguN) - AGU.CONC_GATE) / (AGU.CONC_MIN - AGU.CONC_GATE)));
      barraPoder(PIL_X(), yPod, fr, RAS_COL, RAS_CLARO, RAS_OSCURO, ras.on, false, T('bar_rasante'));
    }
  }

  // municion de misiles: cada pip es el MISIL en miniatura (cuerpo blanco, ojiva gris, llama),
  // el mismo que se ve volar — no un rectangulo generico. Vacio = solo el contorno.
  // LOS MISILES, EN UN ESTANTE ANGOSTO (playtest 11/9): del alto de los cuadrados, al lado de SALUD,
  // uno arriba del otro y sin rotulo —cada pip ES un misil—. La placa de 64 que tenian estaba casi
  // vacia, y los cuatro relojes del vuelo necesitaban ese lugar.
  // LA SUELTA: el estante muestra LA CARGA, pilon por pilon (arriba y abajo el par de ala, al medio
  // el centro). La del centro es LA DEL BUQUE: va enmarcada en rojo —el color del blanco— y, lejos
  // del buque, apagada (bloqueada). Las de ala pueden ser bombas o tanques. Cuando es el momento de
  // soltar, lo que se puede soltar titila en verde con el mismo latido que la cinta y el altimetro.
  alTablero(X_RACK, CUADROS_Y, () => drawEstante(h));
  drawCostos();   // los -N de lo que se uso, arriba de cada uno
  // el LANZADOR fallado: el bisel del estante (ambar que late) o, TOTAL, en rojo y con la cruz
  // (sin estante —un avion sin armas, como el Neptune— no hay lanzador que pueda fallar: el bisel naranja quedaba solo)
  { const gB = run.sinBombas && h.humosBengala == null ? 0 : falHud('bombas');
    if (SU) SU.falla.bombas = gB;
    else if (gB) alTablero(X_RACK, CUADROS_Y, () => {
      bordePlaca(X_RACK, CUADROS_Y, RACK_W, CUADRO, gB >= 3 ? '#8a2a1e' : Math.sin(run.t * 6) > 0 ? '#d08a2e' : '#7a5120');
      if (gB >= 3) { ctx.fillStyle = '#e0503a'; const cx = X_RACK + RACK_W / 2, cy = CUADROS_Y + 13;
        for (let i = -4; i <= 4; i++) { ctx.fillRect(cx + i, cy + i, 1, 1); ctx.fillRect(cx + i, cy - i, 1, 1); } }
    }); }

  // (LA PALANCA DE GAS del borde derecho se fue al reloj de GAS, en el centro de la fila: 11/9.)
  if (exoFila) {   // (23/12) el tablero del misil: de lo que junto la fila usa la velocidad y la altura
    const d = SU, B = cajasExo(prestaSu()); SU = null; for (const c of Object.values(B)) placas.push({ ...c, id: zonaId });
    drawTableroExo(d, h.exo, prestaSu()); danoVuelan(B.misil.x + B.misil.w / 2, CUADROS_Y + 13);
  }
  if (SU) {   // (22/12) ya junto todo: ahora se dibuja, y lo que vuela al reloj de SALUD va encima
    const x = X_MACH, y = CUADROS_Y; placas.push({ x, y, w: SU_ANCHO, h: CUADRO, id: zonaId, tercios: ['vel', 'horizonte', 'alt'].map(zonaSu) });
    SU.vel.abApaga = regV && !run.boost && !turboEn(run.throttle);
    const d = SU; SU = null; drawTableroSu(d, prestaSu()); danoVuelan(xSalud + 13, y + 13);
  }
  if (!enCabina() && !suFila) vidriosFila();
  bordesAvisos();   // el borde de la caja con cartel titila (19/11)
  if (DAL.on && !suFila) alTablero(xVuelo(2), CUADROS_Y, () => lampDal(xVuelo(2), CUADROS_Y, CUADRO, avisoDal, hornoHud));   // (encima del marco)
  if (!enCabina() && !suFila) etiquetasFila(h);   // (17/12) el nombre de cada reloj, debajo
  // EN CABINA, LAS MANOS VAN DELANTE DE LOS RELOJES (21/11): la palanca tapaba el reloj de abajo al medio al reves
  // (el HUD va escalado a su grilla de diseño: las manos se dibujan en la del mundo, como la cabina)
  if (enCabina()) { ctx.save(); ctx.scale(1 / U, 1 / U); ctx.globalAlpha = 1; drawManos(); ctx.restore(); }
  zonaId = null;
}


/** LOS ROTULOS DE AYUDA DE LA FILA (17/12): debajo de cada reloj, su nombre —los de los focos del tutorial (foco_*), los
 *  mismos en ES/EN—. Cada lugar dice lo que hay en el ESTE cuadro (la brujula grande, el radar o el termometro toman lugares
 *  de otros segun el avion) y solo si se dibujo su placa. El de la carga (SECUNDARIA) lo pone el estante, en naranja. */
let sinEtiqueta = [];
/** Los relojes que una leccion esta marcando (game.js, lecFoco): su nombre ya va en la placa del marco. */
export function etiquetasSin(ids) { sinEtiqueta = ids || []; }
function etiquetasFila(h) {
  const hay = x => placas.some(c => Math.abs(c.x - x) < 0.5 && Math.abs(c.y - CUADROS_Y) < 0.5);
  const quien = (x, def) => cajaBrujula && cajaBrujula.grande && cajaBrujula.x === x ? 'foco_brujula'
    : cajaRadarP && cajaRadarP.x === x && cajaRadarP.y === CUADROS_Y ? 'rse_radar'
      : h.temp && tempX === x ? 'foco_temp' : def;
  const lugares = [[X_SALUD, 'foco_salud'], [X_NAFTA, 'foco_nafta'], [X_MACH, 'foco_mach'], [xVuelo(0), 'foco_vel'],
    [xVuelo(1), 'foco_horizonte'], [xVuelo(2), 'foco_alt'], [xVuelo(3), 'foco_gas'], [X_CHANCHA, null], [X_CANON, 'foco_canon']];
  ctx.save();
  const y = CUADROS_Y + CUADRO + 3.4, panel = skyFila ? 'sky' : 'gris', noche = esNoche(cfg.sky);   // pintados en la chapa (render/nombres.js)
  for (const [x, def] of lugares) {
    const id = quien(x, def);
    // (20/12) el reloj EN FOCO (el del tutorial o el de una leccion) ya lleva su nombre en la placa de arriba, y su marco tachaba el de abajo
    const enFoco = id && id.startsWith('foco_') && ((focoK.get(id.slice(5)) || 0) > 0 || sinEtiqueta.includes(id.slice(5)));
    if (id && hay(x) && !enFoco) nombrePintado(T(id), x + CUADRO / 2, y, CUADRO, panel, noche, hornoHud);
  }
  ctx.restore();
}

// LA ESPERA (28/11, el autor: "el cartel de AHORA ESPERA deberia tener un icono de relojito y un efecto loader en el borde
// y en el relojito"): un tramo brillante que da la vuelta al borde de la caja, y un reloj con las agujas girando
function loaderBorde(x, y, w, h, col) {
  const per = 2 * (w + h), t = performance.now() / 1000, largo = Math.max(18, per * 0.18);
  const p0 = (t * per / 1.6) % per;
  const punto = d => { d = ((d % per) + per) % per;
    if (d < w) return [x + d, y]; d -= w; if (d < h) return [x + w, y + d]; d -= h; if (d < w) return [x + w - d, y + h]; d -= w; return [x, y + h - d]; };
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < largo; i++) {
    const [px1, py1] = punto(p0 - i);
    ctx.globalAlpha = (1 - i / largo) * 0.95; ctx.fillRect(Math.round(px1) - 1, Math.round(py1) - 1, 2, 2);
  }
  ctx.restore();
}
function relojito(cx, cy, col) {
  const t = performance.now() / 1000;
  ctx.save(); ctx.translate(cx, cy);
  ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.stroke();
  // el arco de carga sobre el aro, girando
  ctx.globalAlpha *= 0.55; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 4, t * 4, t * 4 + 1.6); ctx.stroke();
  ctx.globalAlpha /= 0.55; ctx.lineWidth = 1;
  const ag = (a, r) => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r); ctx.stroke(); };
  ag(t * 3, 3); ag(t * 0.25, 2);
  ctx.restore();
}

// LA RUEDA DEL SECUNDARIO (8/12, el autor: "si mantenemos apretada la flecha ARRIBA de arma secundaria, mostramos un selector
// circular con el icono del stick derecho en el medio, que si lo muevo manteniendo la flecha arriba puedo seleccionar el arma
// secundaria"): en el medio de la pantalla, ARMA SECUNDARIA, el stick derecho dibujado (su capuchon sigue al stick de verdad)
// y alrededor las opciones del avion, desde arriba en el sentido del reloj; la señalada en ambar, mas grande y con su nombre
// (9/12, el autor: "sacar los elementos de los cuadrados, meterlos dentro de secciones en el circulo, numero debajo, texto
// arriba; el NADA deberia decir VACIO con algun icono correspondiente"): el disco partido en porciones, una por opcion; en cada
// una el nombre arriba, el icono y la cantidad abajo. La señalada se llena de ambar. VACIO es el pilon sin nada colgado
/** VACIO: el pilon del ala sin carga — el soporte con sus dos ganchos y, abajo, el contorno punteado de lo que no esta. */
function iconoVacio(x, y, col) {
  ctx.save();
  px(x - 6, y - 4, 12, 1, col);                      // el pilon
  px(x - 3, y - 3, 1, 2, col); px(x + 2, y - 3, 1, 2, col);   // los ganchos
  ctx.globalAlpha = 0.75;
  for (let k = -6; k <= 5; k += 2) { px(x + k, y - 1, 1, 1, col); px(x + k, y + 4, 1, 1, col); }   // el hueco punteado
  px(x - 7, y + 1, 1, 1, col); px(x - 7, y + 3, 1, 1, col); px(x + 6, y + 1, 1, 1, col); px(x + 6, y + 3, 1, 1, col);
  ctx.restore();
}
/** LA BOMBA NO SALE (25/12, el autor: "cada vez que vos queres tirar la bomba, te aparece el selector… ¡pam! bomba atascada… y se va"): el selector de armas se abre
 *  solo en la bomba, con ella torcida en su soporte y la cruz encima. `t`: s desde que apretaste. No cambia el arma ni frena nada. */
export const TRABA_S = 0.95;
/** (a un tamaño fijo: con el del cuadro, que tiembla, hornearia una por cuadro) */
const hornoTraba = (clave, w, h, dib) => { ctx.save(); ctx.setTransform(14, 0, 0, 14, 0, 0); const c = hornoHud('traba:' + clave, w, h, dib); ctx.restore(); return c; };
export function drawTrabada(t) {
  if (!(t >= 0 && t < TRABA_S)) return;
  const cx = Math.round(W / 2), cy = Math.round(H / 2) - 4, R = 33, u = fuerzaUI();
  const entra = Math.min(1, t / 0.07), sale = Math.min(1, (TRABA_S - t) / 0.18), k = 1 + 0.35 * (1 - entra) * (1 - entra), g = Math.max(0, 1 - t / 0.4);
  ctx.save(); ctx.globalAlpha = entra * sale;
  ctx.translate(cx + Math.sin(t * 95) * 2.6 * g * u, cy + Math.sin(t * 71 + 1) * 1.6 * g * u); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(8,12,16,0.82)'; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = MUERTE_ROJO; ctx.lineWidth = 1.6; ctx.stroke();
  // el soporte, la bomba torcida que no suelta y la cruz
  ctx.fillStyle = '#5e676d'; ctx.fillRect(-11, -25, 22, 2.5); ctx.fillRect(-7, -23, 2, 7); ctx.fillRect(5, -23, 2, 7);
  ctx.save(); ctx.translate(0, -7); ctx.rotate(0.16 + Math.sin(t * 60) * 0.1 * g); ctx.scale(3.3, 3.3); bombaPieza(bombaCual, 0, 0, hornoTraba); ctx.restore();
  ctx.lineCap = 'round';
  for (const [c, w] of [['#14181c', 5], [MUERTE_ROJO, 2.8]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-7, -14); ctx.lineTo(7, 0); ctx.moveTo(7, -14); ctx.lineTo(-7, 0); ctx.stroke(); }
  // la palabra, en su placa: mas ancha que el disco, se lee de reojo
  const tx = T('bl_trabada'); ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
  const w = Math.ceil(ctx.measureText(tx).width) + 12;
  ctx.fillStyle = MUERTE_ROJO; ctx.fillRect(-w / 2, 10, w, 15); ctx.fillStyle = '#fff'; ctx.fillText(tx, 0, 21.5);
  ctx.textAlign = 'left'; ctx.restore();
}
export function drawRuedaSec(r) {
  if (!r || !r.ops || !r.ops.length) return;
  const cx = Math.round(W / 2), cy = Math.round(H / 2) - 4, n = r.ops.length, R = RUEDA.R, HUB = RUEDA.HUB;
  const paso = 2 * Math.PI / n, col = r.fija ? SEC_FIJA_COL : P.accent;
  ctx.save();
  // el disco de fondo, para que se lea arriba del mar y del cielo
  ctx.fillStyle = RUEDA.FONDO; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
  // LAS PORCIONES: la señalada llena de ambar, con su borde
  r.ops.forEach((o, i) => {
    if (o.k !== r.sel) return;
    const a = -Math.PI / 2 + i * paso;
    ctx.beginPath(); ctx.arc(cx, cy, R, a - paso / 2, a + paso / 2); ctx.arc(cx, cy, HUB, a + paso / 2, a - paso / 2, true); ctx.closePath();
    ctx.fillStyle = 'rgba(232,163,61,0.26)'; ctx.fill();
    if (n === 1) { ctx.beginPath(); ctx.arc(cx, cy, HUB, 0, Math.PI * 2); }   // (una sola: sin la raya que cierra la porcion)
    ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.stroke();
  });
  // las rayas entre porciones y el aro
  ctx.strokeStyle = 'rgba(232,163,61,0.35)'; ctx.lineWidth = 1;
  if (n > 1) r.ops.forEach((o, i) => {
    const b = -Math.PI / 2 + i * paso - paso / 2;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(b) * HUB, cy + Math.sin(b) * HUB); ctx.lineTo(cx + Math.cos(b) * R, cy + Math.sin(b) * R); ctx.stroke();
  });
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  // EL STICK DERECHO en el medio: la base, el capuchon corrido hacia donde lo empujas y la R
  ctx.fillStyle = '#1c242b'; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5e676d'; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.stroke();
  const kx = cx + Math.max(-1, Math.min(1, r.x)) * 3.5, ky = cy + Math.max(-1, Math.min(1, r.y)) * 3.5;
  ctx.fillStyle = '#aab3b9'; ctx.beginPath(); ctx.arc(kx, ky, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e6ecef'; ctx.beginPath(); ctx.arc(kx - 1, ky - 1, 3, 0, Math.PI * 2); ctx.fill();
  ctx.font = 'bold 5px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#1c242b'; ctx.fillText('R', kx, ky + 2);
  // EL TITULO, arriba del disco
  { ctx.font = 'bold 6px monospace'; const t = T('ruedaTitulo'), tw = Math.ceil(ctx.measureText(t).width) + 8, ty = cy - R - 4;
    ctx.fillStyle = 'rgba(8,12,16,0.85)'; ctx.fillRect(Math.round(cx - tw / 2), ty - 7, tw, 10);
    px(Math.round(cx - tw / 2), ty + 2, tw, 1, P.accent);
    ctx.fillStyle = P.accent; ctx.fillText(t, cx, ty); }
  // EN CADA PORCION: el nombre, el dibujo y lo que hace, un bloque centrado que entra entero en ella (20/12, core/rueda_texto.js)
  r.ops.forEach((o, i) => {
    const b = bloqueRueda(n, i, o), x = cx + b.x, yi = cy + b.yIco, sel = o.k === r.sel, vacio = o.n === 0;
    const letra = (t, tx, ty, f, neg) => { ctx.font = (neg ? 'bold ' : '') + f + 'px monospace'; ctx.fillText(t, tx, ty + f * 0.36); };   // (ty = el medio de las mayusculas)
    ctx.textAlign = 'center'; ctx.fillStyle = o.traba ? MUERTE_ROJO : sel ? col : '#aab3b9';
    letra(o.nombre, x, cy + b.yNom, RUEDA.F_NOM, sel);
    // (21/12, el autor: "usar el mismo dibujo para el selector circular"): la lampara del selector del tablero, a la izquierda del nombre
    if (o.k !== 'nada') { ctx.font = 'bold ' + RUEDA.F_NOM + 'px monospace'; const nw = ctx.measureText(o.nombre).width; ctx.save(); ctx.translate(x - nw / 2 - 3.2, cy + b.yNom); ctx.scale(1.4, 1.4); lampara(0, 0, col, sel); ctx.restore(); ctx.fillStyle = sel ? col : '#aab3b9'; }
    // QUE HACE (13/12, el autor): en chico debajo del dibujo ("achica la letra a mas de la mitad", y despues "un poco mas grande": 2,4)
    b.lineas.forEach(l => letra(l.t, x, cy + l.y, RUEDA.F_DESC));
    if (o.k === 'nada') iconoVacio(Math.round(x), Math.round(yi), sel ? '#ffffff' : '#8a949b');
    else {
      // (13/12, el autor: "las bombas pueden estar verticales y optimizar espacio"): parado, la nariz abajo
      // …con los dibujos del selector del tablero (21/12): el tanque en corte con su nivel, y vacio el pilon pelado
      ctx.save(); ctx.translate(x, yi); ctx.rotate(Math.PI / 2); ctx.scale(1.02, 1.02);
      if (vacio) { ctx.globalAlpha = 0.85; pilonPieza(0, 0, hornoGirado); }
      else if (o.k === 'tanque') tanquePieza(0, 0, nivelTanques(), sel, plane.bank, run.t, hornoGirado);
      else if (o.k === 'bomba') { bombaPieza(bombaCual, 0, 0, hornoGirado); if (o.traba) { ctx.strokeStyle = MUERTE_ROJO; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(6, 6); ctx.moveTo(6, -6); ctx.lineTo(-6, 6); ctx.stroke(); } }
      else iconoEn(-0.5, -0.5, o.k, null, undefined, false);
      ctx.restore();
    }
    // LA CANTIDAD, EN EL BORDE DE ADENTRO de su porcion, pegada al stick (13/12, el autor: "el indicador de cantidad ponelo
    // en la zona del borde interior")
    if (o.n != null && !vacio) { ctx.fillStyle = P.acento; letra(String(o.n), cx + b.cant.x, cy + b.cant.y, 5, true); }   // (amarilla, y sin el 0: "es vacio no cero")
  });
  ctx.textAlign = 'left';
  ctx.restore();
}

/** UN AVISO SUELTO CON LA CARA DE LOS CARTELES (8/12, el autor: "el texto 'Te alcanzo un Sidewinder' esta sin fondo, todo rojo,
 *  feo; tiene que estar acorde a la UI nueva"): la placa, el borde en su color y la letra de los avisos. Para lo
 *  que se dibuja fuera de la pila de carteles (la causa del derribo en el relevo, render/squad.js). */
/** LA CAUSA DE LA MUERTE, ARRIBA A LA DERECHA Y EN ROJO (16/12, el autor via DEMO: "corto y simple: CHOQUE CON HELICÓPTERO,
 *  MISIL, AL AGUA" — solo al perder un avion; los golpes que no matan siguen junto al avion). La dibujan el relevo
 *  (render/squad.js drawRelevo) y el derribado (game.js, estado 'dead'). `alfa` para que entre y se vaya. */
export const MUERTE_ROJO = '#ff4a32';
/** LA CAJA DE LA MUERTE EN DOS PARTES (17/12, el autor via DEMO): arriba una linea chica que entra deslizando de izquierda a
 *  derecha ("TE ELIMINÓ UN"), y debajo la caja roja con lo que te bajo en grande ("SIDEWINDER"). Si el piloto salto, abajo una
 *  linea verde (`eyecto`). `t` son los segundos desde la muerte (game.js `cajaM`); `alfa` la saca. Arriba a la derecha. */
// (21/12, el autor via DEMO: "el CHOCASTE y todas las acciones similares un poco mas abajo xq chocan con el texto del relevo"): Y 104 → 112,
// que la linea chica de arriba quede debajo de la linea del relevo ("Próximo piloto toma el mando…") con un respiro; sigue arriba de los relojes
const CM = { DESLIZA: 0.22, CAJA: 0.16, CAJA_T: 0.2, EYEC_T: 0.2, Y: 112, H: 22, BORDE: 5 };
/** EL ESTILO DE CARTEL DE PELIGRO (21/12, el autor via DEMO: "Me gustaria mejorar / renovar el estilo de esa caja… meter el texto adentro y
 *  que los bordes sean mas finos pero en vez de amarillo rojo y con glow"): la franja oscura con el texto, arriba y abajo una tira fina de
 *  rayas diagonales rojas y oscuras entre dos hilos rojos, y un resplandor rojo alrededor (lo unico blando: las rayas van al pixel).
 *  Alto CM.H = hilo 1 + rayas 3 + hilo 1 + franja 12 + hilo 1 + rayas 3 + hilo 1. El texto, blanco calido: sobre la franja negra y entre el
 *  rojo es lo que mas se lee (el rojo sobre rojo se perdia). */
export const MUERTE_GLOW = 'rgba(255, 50, 30, 0.85)';
/** MEDIA ALTURA DE LAS MAYUSCULAS de una letra (21/12, el autor via DEMO: "centra verticalmente"): para centrar un renglon en una caja
 *  por el DIBUJO de las mayusculas — la linea de base va en el medio + esto —, no por la caja de la fuente; mide la H, asi la tilde
 *  de la Á no lo empuja. */
const capCache = new Map();
function capMedia(font) {
  // por los PIXELES de la H en un lienzo aparte (nunca el del juego): las metricas de la stencil no coinciden con lo que dibuja.
  // Se guarda solo con las letras ya cargadas — antes, la medida de la de reemplazo quedaria pegada
  let v = capCache.get(font);
  if (v != null) return v;
  const K = 16, N = 200, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.scale(K, K); g.font = font; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.fillText('H', 2, N / K * 0.7);
  const d = g.getImageData(0, 0, N, N).data;
  let y0 = N, y1 = -1;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (d[(j * N + i) * 4 + 3] > 100) { if (j < y0) y0 = j; if (j > y1) y1 = j; }
  v = y1 < 0 ? 2 : N * 0.7 / 1 / K * 1 - ((y0 + y1 + 1) / 2) / K;
  if (document.fonts && document.fonts.status === 'loaded') capCache.set(font, v);
  return v;
}
// (17/12, el autor via DEMO: "arriba a la derecha no se ve"): entra de la DERECHA hacia la izquierda y se queda en el CENTRO,
// un poco abajo, arriba de la fila de relojes (sin taparlos ni al avion que cae). La linea chica, la caja y la verde, juntas
/** DONDE QUEDO LA CAJA (21/12): el relevo (render/letrero.js) la esquiva, como a las placas — su linea "Próximo piloto…" la pisaba. */
export const cajaMuerteHud = { t: 0, x0: 0, x1: 0, y0: 0, y1: 0 };
export function cartelMuerte(causa, t = 9, alfa = 1, eyecto = false, arma = null) {
  const m = cajaMuerte(causa, arma);
  if (!m || alfa <= 0) return;
  const sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const entra = e => (1 - e) * (W / 2 + 60);   // de afuera por la derecha
  // (23/12, el autor: "este cartel podemos mejorarlo ?"): UNA pieza, la chapa con su vidrio de alarma (render/cartel_muerte.js). Entra de un tiron y el
  // vidrio parpadea antes de quedar prendido
  const cx = W / 2, arr = m.arr ? T(m.arr) : '', gran = T(m.gran), fA = avisoFont(4.8), fG = avisoFont(12);
  ctx.save();
  ctx.textAlign = 'center'; ctx.globalAlpha = alfa;
  ctx.font = fA; const aa = arr ? ctx.measureText(arr).width : 0; ctx.font = fG;
  const w = Math.round(anchoCartel(ctx.measureText(gran).width, aa)), h = altoCartel(arr), e = sm(t / CM.DESLIZA), y0 = CM.Y - (arr ? 9 : 3), x = Math.round(cx - w / 2 + entra(e)), y = y0;
  const tl = t - CM.CAJA - CM.CAJA_T, luz = tl <= 0 ? 0 : tl < 0.07 ? 1 : tl < 0.13 ? 0.15 : Math.min(1, 0.6 + (tl - 0.13) * 4);
  dibujaCartel(x, y, w, arr, gran, fA, fG, luz, aa);
  if (e >= 1) Object.assign(cajaMuerteHud, { t: performance.now(), x0: x - 2, x1: x + w + 2, y0: y - 2, y1: y + h + 2 + (eyecto ? 10 : 0) });
  if (eyecto) {
    if (typeof eyecto !== 'number') eyecto = t;
    const e = sm(eyecto / CM.EYEC_T);
    ctx.font = avisoFont(6); ctx.globalAlpha = alfa;
    const tx = Math.round(cx + entra(e)), ty = y0 + h + 7;
    ctx.fillStyle = '#0a0e11'; ctx.fillText(T('muerte_eyecto'), tx + 0.5, ty + 0.5);
    ctx.fillStyle = '#7fe07a'; ctx.fillText(T('muerte_eyecto'), tx, ty);
  }
  ctx.restore();
}
export function cajaAviso(txt, col, cx, y, alfa = 1) {
  const t = String(txt).toUpperCase().replace(/[!¡~]/g, '').trim();
  ctx.save();
  ctx.globalAlpha = alfa;
  ctx.font = avisoFont(8);
  const w = Math.round(ctx.measureText(t).width + 16), h = 12, x = Math.round(cx - w / 2);
  plate(x, y, w, h); bordePlaca(x, y, w, h, col);
  ctx.globalAlpha = alfa * 0.14; ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.globalAlpha = alfa;
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(t, cx, y + 9);
  ctx.restore();
}

// ---------- LAS CHISPAS DE RASANTE (25/12) ----------
const CHISPA = { N: [9, 20, 34, 52], VIDA: 0.62, VEL: 62, CAE: 46, ROCE: 3.2 }, CHISPA_COL = [[255, 255, 246], [255, 226, 120], [255, 166, 44], [214, 72, 18]];
function colorChispa(e, mal) { if (mal) return e < 0.35 ? '#ff8a6a' : '#b3261a'; const k = Math.min(2.999, e * 3), i = k | 0, f = k - i, a = CHISPA_COL[i], b = CHISPA_COL[i + 1]; return `rgb(${a.map((v, q) => Math.round(v + (b[q] - v) * f)).join()})`; }
/** `s` segundos desde el toque; `n` 0 error · 1 acierto · 2 centro · 3 congela. Puro: cada una sale de su numero, no guarda nada. */
function chispasRas(x, y, s, n, semilla) {
  if (s > CHISPA.VIDA * 1.35) return;
  ctx.save(); ctx.lineCap = 'round'; const a0 = ctx.globalAlpha;
  const az = i => { const v = Math.sin(i * 127.1 + semilla * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < CHISPA.N[n]; i++) {
    const r1 = az(i), r2 = az(i + 71), r3 = az(i + 143), vida = CHISPA.VIDA * (0.55 + 0.8 * r2), e = s / vida; if (e >= 1) continue;
    const ang = -Math.PI / 2 + (r1 - 0.5) * (n ? 4.6 : 5.6), v = CHISPA.VEL * (n ? 0.7 + 0.18 * n : 0.5) * (0.35 + 0.9 * r3), K = CHISPA.ROCE;
    const donde = t => { const d = (1 - Math.exp(-K * t)) / K; return [x + Math.cos(ang) * v * d, y + Math.sin(ang) * v * d * 0.85 + CHISPA.CAE * t * t * (0.6 + 0.8 * r2)]; };
    const [x1, y1] = donde(s), [x0, y0] = donde(Math.max(0, s - 0.045 - 0.03 * r3));
    ctx.globalAlpha = a0 * (e < 0.6 ? 1 : (1 - e) / 0.4); ctx.strokeStyle = colorChispa(e, !n); ctx.lineWidth = (i % 4 ? 0.55 : 0.95) * (1 - 0.5 * e);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  ctx.restore();
}
// LO GANADO SUBE AL PUNTAJE (25/12, el autor: "convertirse los aciertos en puntajes y irse para arriba a la parte de puntajes"): ya esta cobrado, esto lo muestra
const SUBE_S = 1.15;
function rasAlPuntaje() {
  const F = run.rjFin; if (!F) return;
  const s = run.t - F.t; if (!(s >= 0 && s < SUBE_S) || !(F.pts > 0)) { if (s < 0 || s >= SUBE_S) run.rjFin = null; return; }
  const p = proj(plane.x, plane.y, PZ), x0 = p.x / U + 44 + RACHA_W / 2, y0 = p.y / U - 16, e = Math.max(0, (s - 0.3) / (SUBE_S - 0.3)), k = e * e * (3 - 2 * e), x1 = W * 0.9, y1 = 13;
  ctx.save(); ctx.globalAlpha *= Math.min(1, s / 0.12) * (e > 0.85 ? (1 - e) / 0.15 : 1);
  palabraLogo('+' + F.pts, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 8, 6 - 2.4 * k, 0, '#ffd24a', '#fff3c4');
  ctx.restore();
}
