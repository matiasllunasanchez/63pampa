// INPUT: el unico lugar que escucha teclado, mouse y tactil, y traduce todo a estado.
//
// El juego NO lee el DOM en ningun otro lado: lee estos objetos. Eso es lo que permite que el
// vuelo, el momentum y el HUD razonen sobre "el jugador esta girando / disparando" sin saber si
// vino de una flecha, un arrastre tactil o un stick.
//
// LO QUE EXPONE (estado, identidad estable — se muta, no se reasigna):
//   inp      controles de vuelo: l/r/u/d + fire/turbo/msl
//   mouse    la MIRA en PC (x,y en pantalla; `on` = mira LIBRE: se suelta al mover el mouse y vuelve
//            sola a fija tras MIRA_QUIETA quieto; con CAPS LOCK activa queda libre siempre)
//   pointer  arrastre de vuelo tactil en `pointer.steer` (null o {x,y})
//   flags    pulsos de un frame: `anyPress` (hubo tecla/tap fresco) y `startReq` (pidieron jugar)
//
// LO QUE NO SABE: que hacen las cosas. Navegar el menu, confirmar el modo, cambiar el mapa,
// hacer un tonel, lanzar un misil, ciclar la camara — todo eso son ACCIONES del juego que se
// reciben como callbacks en initInput(). Asi el modulo de input no depende del motor: le avisa
// "el jugador confirmo" y el motor decide que significa. El estado de menu/camara vive en game.js.

import { poner } from './guardado.js';   // (24/12) en OPCIONES, al disco recien con GUARDAR
import { S, cfg } from './state.js';
import { STICK_FONDO, MIRA_MANDA, REGULADOR, MANDO_NUEVO } from '../data/tuning.js';
import { run } from './run.js';
import { limiteFps } from './limite_fps.js';
import { crearToqueStick } from './toque_stick.js';
import { crearToqueGas, crearPareja, crearTocaOMantiene } from './mandos.js';
import { getLang, setCtrlAparato, setCtrlMio } from './i18n.js';
import { mio, asigna, crearTraductor, crearGrabador, textoMio, RAS } from './mando_mio.js';
import { tec, asignaTec, traduceTec, textoTec } from './tec_mio.js';
import { W, H } from '../render/ctx.js';
import { audio } from '../systems/audio.js';

// `brake` es el FRENO del mundo 3D —arena y pasada— (L2 en el mando, [G] en el teclado). Campo
// propio y no `sink` para que frenar no mueva el paneo de la camara, que en 3D tambien mira.
// (7/12, MODO REGULADOR — cfg.vert 'reg', data/tuning.js REGULADOR): gasUp / gasDn suben y bajan la palanca del gas
export const inp = { l: 0, r: 0, u: 0, d: 0, rise: 0, sink: 0, brake: 0, mant: 0, gasUp: 0, gasDn: 0, gasAx: 0, gasRueda: 0, auxGas: 0, fire: false, turbo: false, msl: false, tanq: false,
  // LA MIRA DE LA BOMBA (27/9): mantener [F] o el clic derecho apunta; con ella puesta, ESPACIO
  // (el cañon) tira la bomba en vez de disparar. Ver flight.js.
  apunta: false,
  // …y si la puso la MANO QUE MIRA (↓, o el stick der. abajo): arma el DESCENSO (core/mirada.js, 19/12). El clic derecho y LT, no
  miraBaja: false,
  // GIRO LIBRE del horizonte (eje X del stick DERECHO). Teclado: rollL/rollR (0 o 1). Joystick:
  // rollAx, analogico -1..1 → el mando rola mas rapido cuanto mas lo empujas.
  rollL: 0, rollR: 0, rollAx: 0,
  // PANEO DE CAMARA (eje Y del stick DERECHO): camU = mirar arriba, camD = mirar abajo.
  // camAx es la version analogica del mando (+1 = stick abajo = mirar abajo). Lo consume
  // systems/flight.js sumandolo al `camLift` de la camara.
  camU: 0, camD: 0, camAx: 0,
  // EL TOQUE DEL RASANTE (2/12, feedback de Mario: "definitivamente cambiar el boton de rasante"): R1 (RB) acierta la
  // aguja — antes era SUBIR, que ademas te subia. Lo lee systems/aguante.js por flanco
  ras: false,
  // …y cuantos toques van (25/12): apretar y soltar entre dos cuadros dejaba `ras` en false y el toque se perdia sin aviso
  rasN: 0,
  // EL STICK IZQUIERDO AL FONDO (2/12, data/tuning.js STICK_FONDO): 0 hasta DESDE, y de ahi a ±1 en el tope. +Y = arriba
  fondoX: 0, fondoY: 0,
  // (3/12) el stick izquierdo de costado, analogico (-1..1): lo usa CONTROL MIRA para mover la mira de a poco o rapido
  stickX: 0,
  // (23/12) el stick izquierdo del mando esta corrido para arriba / abajo pero SIN llegar a ser un toque de pirueta
  // (core/toque_stick.js): vuela, y las piruetas de game.js que cuentan toques de `u` / `d` no lo cuentan. Con el teclado, siempre 0
  flojoU: 0, flojoD: 0 };
export const mouse = { x: W / 2, y: H * 0.4, on: false };
// EL PUNTERO DE LOS MENUS (13/11): donde esta el mouse, SIEMPRE — `mouse` es la mira, que se suelta y se apaga
// sola; para un hover de menu hace falta la posicion cruda. `t` = cuando se movio por ultima vez (ms).
export const puntero = { x: -1, y: -1, t: -1e9 };
export const pointer = { steer: null };   // arrastre de vuelo tactil (null fuera de arrastre)
// `backReq`: pidieron VOLVER a la linea anterior del dialogo. Es un pulso aparte de `anyPress` y
// no un caso del mapeo de teclas porque la misma flecha izquierda, en vuelo, mueve el avion — el
// que decide que significa es quien lee el pulso, y solo el modo historia lo mira.
export const flags = { anyPress: false, startReq: false, backReq: false, zTanq: false };
// LA EYECCION FUERA DEL VUELO (5/12, el arrastre de game.js): en el 'relevo' y el 'dead' las teclas no llegan al vuelo (el
// 'dead' las usa para REINTENTAR SI / NO), asi que las parejas de la eyeccion —←+→ o Q+E— se siguen aparte, en cualquier estado
const EYEC_TECLAS = new Set(['ArrowLeft', 'ArrowRight', 'KeyQ', 'KeyE']);
const eyecTec = new Set();
// LA POTENCIA CON EL TECLADO (24/12, CONTROLES_ANALISIS.md): [R] la sube y [F] la baja, con el indice y sin soltar WASD (eran SHIFT izq +
// ↑ ↓: las dos manos para una sola cosa, y ↓ es tambien la mira). De corrido, sin escalones (el autor, 12/12: que pueda quedar en 74 o 76). Con la mano en el mouse, ademas la RUEDITA. `inp.gasRueda`: la fraccion de palanca que se pidio de una.
const gasTec = { u: false, d: false };
const GAS_TECLA = { KeyR: 'u', KeyF: 'd' };
const GAS_ESTADOS = new Set(['play', 'takeoff', 'landing']);
function gasTeclado() {
  const on = nuevo();
  inp.gasUp = on && gasTec.u ? 1 : 0; inp.gasDn = on && gasTec.d ? 1 : 0;
  inp.auxGas = (inp.gasUp || inp.gasDn) && S.state === 'play' ? 1 : 0;
}
// EL GATILLO (24/12): apretado con la mira puesta SUELTA EL ARMA SECUNDARIA; sin la mira es el cañon. Lo que es se decide AL APRETAR y no
// cambia hasta soltar: sacar la mira con el gatillo apretado no arranca a tirar. Uno por dedo: `tec` (ESPACIO), `raton` (clic izquierdo)
const gat = { tec: null, raton: null, freno: null };
let ratonPrev = 0;   // los botones del mouse que estaban apretados (ver `ratonBotones`)
const eyecPar = () => (eyecTec.has('ArrowLeft') && eyecTec.has('ArrowRight')) || (eyecTec.has('KeyQ') && eyecTec.has('KeyE'));
// (6/12, el gas trabado): al perder el foco con una tecla apretada (Alt-Tab, el overlay) el keyup no llega y quedaba pegada
addEventListener('blur', () => { gasTec.u = gasTec.d = false; gat.tec = gat.raton = gat.freno = null; ratonPrev = 0; flags.qTanq = false; eyecTec.clear(); flags.tecEyect = false;
  for (const k of ['l', 'r', 'u', 'd', 'mant', 'gasUp', 'gasDn', 'gasAx', 'gasRueda', 'auxGas', 'turbo', 'fire', 'msl', 'tanq', 'brake', 'apunta', 'miraBaja']) if (k in inp) inp[k] = typeof inp[k] === 'boolean' ? false : 0; });
// LA RUEDITA del secundario: cuanto desplazamiento es un paso, y cuanto esperar entre pasos (ms)
const RUEDA_PASO = 40, RUEDA_ESPERA = 160;
// …y en el REGULADOR la ruedita es LA POTENCIA (22/12; sola, sin SHIFT, desde el 24/12): adelante sube, atras baja. MUESCA es lo que mueve una muesca entera
// (100 px); la primera despues de una pausa mueve al menos MINIMO (en Mac una muesca lenta manda 4 px); TOPE, lo que se junta
const RUEDA_GAS = { MUESCA: 0.05, MINIMO: 0.025, PAUSA_MS: 120, TOPE: 0.25 };
// en Mac, con el desplazamiento «natural», la ruedita llega dada vuelta (electron/main.js lo averigua)
const RUEDA_SIGNO = typeof window !== 'undefined' && window.RASANTE_SCROLL_NATURAL ? 1 : -1;
// LA MIRA SE SUELTA SOLA (9/10, pedido del autor): mover el mouse la despega del avion y, si queda
// QUIETO MIRA_QUIETA ms, vuelve sola a la posicion fija (render/plane.js la desliza de vuelta).
// MIRA_SUELTA (px de diseño) es lo que hay que moverlo para soltarla: sin umbral, el temblor del
// panel tactil o el pointermove que llega al recuperar el foco la soltaban sin querer.
// (21/11: con MIRA MOVIL tambien vuelve — ver miraActiva)
const MIRA_QUIETA = 5000, MIRA_SUELTA = 4;
const miraAncla = { x: 0, y: 0 };   // donde estaba el mouse la ultima vez que reinicio el reloj de MIRA_QUIETA

// QUE FAMILIA DE MANDO HAY ENCHUFADA. No cambia NINGUN binding —el mapeo estandar de la Gamepad API
// pone A/✕ en 0, B/◯ en 1, X/□ en 2 e Y/△ en 3, o sea en la MISMA posicion fisica— sino los
// NOMBRES que muestra la pantalla CONTROLES. Un mando de Xbox ya se juega entero; lo unico que
// estaba mal era leer "◯" cuando el boton dice "B".
//   'xbox'  Xbox / XInput / cualquier cosa que Steam presente como mando de Xbox
//   'ps'    PlayStation y el resto (default: es la nomenclatura con la que se escribio el juego)
// Se muta, no se reasigna (regla de los stores del repo).
// `conectado`: si hay un mando ahora. Lo leen las LECCIONES para mostrar el boton y no la tecla.
let fijoIni = null;
// (2/12, el autor: "si conectas un joystick en el medio de la partida te sigue mostrando teclado"): elegir en el switch de
// CONTROLES lo dejaba FIJO para siempre y ya no se detectaba nada. Clave nueva: todos vuelven a AUTOMATICO, y OPCIONES →
// MANDO (game.js) lo elige a la vista: AUTOMATICO / TECLADO / JOYSTICK
let ratonIni = null, confIni = null, confTecIni = null;
try { fijoIni = localStorage.getItem('rasante_mando2'); ratonIni = localStorage.getItem('rasante_raton'); confIni = localStorage.getItem('rasante_mando_conf'); confTecIni = localStorage.getItem('rasante_tec_conf'); } catch (e) { /* sin almacenamiento: queda en automatico */ }
/** LA CONFIGURACION DEL JOYSTICK DE QUIEN NUNCA ELIGIO (24/12, el autor: "La 2, la de hoy"): a nadie le cambian los botones solos. */
export const CONF_FABRICA = 'clasica';
export const padInfo = { kind: 'ps', id: '', conectado: false, hotas: false, uso: null, fijo: fijoIni === 'pad' || fijoIni === 'teclado' ? fijoIni : null,
  conf: confIni === 'nueva' || confIni === 'clasica' || confIni === 'mia' ? confIni : CONF_FABRICA,   // la configuracion del joystick (ver CONFS)
  confTec: confTecIni === 'mia' ? 'mia' : 'nueva',   // …y la del teclado (CONFS_TEC)
  raton: ratonIni === 'si' ? true : ratonIni === 'no' ? false : null };   // null: solo, segun lo que se mueva; false: SOLO TECLADO, el mouse no vuela
/** CON QUE SE JUEGA AHORA. Dos aparatos a la vez (un stick con deriva y el teclado, un golpe al mouse) hacian titilar los carteles: el que se
 *  esta usando no se cambia hasta USO_MS despues de su ultimo toque (24/12). `t`: performance.now(). */
export const USO_MS = 300;
let usoT = -1e9;
export function usa(que, t = performance.now()) {
  if (padInfo.uso && padInfo.uso !== que && t - usoT < USO_MS) return false;
  padInfo.uso = que; usoT = t; return true;
}
/** ¿Se le muestran al jugador los mandos del JOYSTICK? (21/11, el autor: "que se asuma si se esta usando el joystick
 *  o el teclado"): manda EL ULTIMO QUE SE TOCO —una tecla pasa a teclado, un boton o un stick del mando pasa a
 *  joystick—. Antes de tocar nada, si hay mando conectado se asume el mando. */
export const padActivo = () => padInfo.fijo ? padInfo.fijo === 'pad' : padInfo.conectado && padInfo.uso !== 'teclado';
/** EL SWITCH de CONTROLES (21/11, el autor: "un selector grande TECLADO ↔ JOYSTICK, y que cambie todo"): lo elegido
 *  manda en TODO el juego (carteles, tutorial, pausa, controles) y queda guardado; deja de adivinar por el ultimo toque. */
// (24/12, el autor: "El teclado deberia ser SOLO TECLADO o mano izquierda teclado mano derecha mouse"; "Sino deshabilitamos el mouse?"): TRES
// posiciones. En SOLO TECLADO el mouse no vuela ni dispara; con MOUSE se prende al moverlo
export const ratonActivo = () => !padActivo() && (padInfo.raton == null ? !!cfg.aim : padInfo.raton);
export const mandoPos = () => padActivo() ? 2 : ratonActivo() ? 1 : 0;
export function mandoCambiar(dir = 1) {
  const n = (mandoPos() + (dir < 0 ? 2 : 1)) % 3;
  if (n < 2) {
    padInfo.raton = n === 1; if (!padInfo.raton) cfg.aim = false;
    poner('rasante_raton', padInfo.raton ? 'si' : 'no');
  }
  setMandoModo(n === 2 ? 'pad' : 'teclado');
}
/** ¿El joystick usa la distribucion del 24/12? El HOTAS, siempre. */
export const mandoNuevo = () => padInfo.hotas || (MANDO_NUEVO && padInfo.conf !== 'clasica');
/** El JOYSTICK con la distribucion nueva (el HOTAS tiene la suya: ahi el gatillo tambien suelta). */
const joyNuevo = () => mandoNuevo() && !padInfo.hotas;
// LAS DOS CONFIGURACIONES DEL JOYSTICK (24/12, el autor: "Podemos meter 2 configuraciones por defecto del joystick, la que esta hoy, la nueva, y una
// custom del usuario?"; "Armá las dos"): se eligen en CONTROLES y en OPCIONES, y quedan guardadas. Los DIBUJOS son los mismos en las dos
export const mandoPixel = () => MANDO_NUEVO || padInfo.hotas;
export const CONFS = ['nueva', 'clasica', 'mia'];
/** ¿Los botones son los propios? (core/mando_mio.js) Parte de la nueva: lo que no se cambia es como ella. */
export const mandoMio = () => MANDO_NUEVO && !padInfo.hotas && padInfo.conf === 'mia' && cfg.vert === 'reg';
/** Un texto que nombra botones de vuelo, con los propios (las `ctrl…P` ya salen asi de T). */
export const mioTexto = t => mandoMio() ? textoMio(t) : t;
export const confElegible = () => MANDO_NUEVO && !padInfo.hotas;
export function setMandoConf(v) {
  padInfo.conf = CONFS.includes(v) ? v : CONF_FABRICA;
  poner('rasante_mando_conf', padInfo.conf);
}
export const mandoConfCambiar = (dir = 1) => setMandoConf(CONFS[(CONFS.indexOf(padInfo.conf) + (dir < 0 ? CONFS.length - 1 : 1)) % CONFS.length]);
// LA DEL TECLADO (24/12, el autor: "hagamoslo con teclado tambien"): la 1 o la PERSONALIZADA (core/tec_mio.js), con la mano derecha en las flechas o en el mouse
export const CONFS_TEC = ['nueva', 'mia'];
export const tecMia = () => padInfo.confTec === 'mia' && cfg.vert === 'reg';
export const confTecElegible = () => cfg.vert === 'reg';
export function tecConfCambiar(dir = 1) {
  padInfo.confTec = CONFS_TEC[(CONFS_TEC.indexOf(padInfo.confTec) + (dir < 0 ? CONFS_TEC.length - 1 : 1)) % CONFS_TEC.length];
  poner('rasante_tec_conf', padInfo.confTec);
}
setCtrlMio((s, k) => k.endsWith('K') ? (tecMia() && k !== 'ctrlInvK' ? textoTec(s) : s) : mandoMio() ? textoMio(s, k) : s);
setCtrlAparato(k => padActivo() || /P$/.test(k) ? (padInfo.hotas ? 'Nue' : joyNuevo() ? 'Joy' : '') : ratonActivo() ? 'Mou' : '');
/** OPCIONES → MANDO (2/12): 'auto' (el ultimo que se toco) · 'teclado' · 'pad'. Se guarda. */
export function setMandoModo(m) {
  padInfo.fijo = m === 'pad' || m === 'teclado' ? m : null;
  poner('rasante_mando2', padInfo.fijo || 'auto');
}
export const mandoModo = () => padInfo.fijo || 'auto';
const XBOX_RE = /xbox|xinput|x-?box|045e|microsoft/i;

// EL HOTAS (9/12, el autor: "sumar una configuracion basica de HOTAS"; "no quiero que me muestre el control HOTAS si no lo
// tengo conectado"): el Thrustmaster T.Flight Hotas X se reconoce SOLO por su nombre (vendor 044f, producto b108) y no hay
// opcion que prender: enchufado, el juego lo usa y CONTROLES lo dibuja; sin el, no aparece en ningun lado.
// No trae el mapeo `standard`: aca se TRADUCE a un mando estandar virtual y el resto de pollGamepad no se entera.
// Sus ejes salen de su descriptor HID (medido el 9/12 en la Mac del autor): X, Y (el stick), Z, Rz, Slider y el hat;
// Chromium los pone en axes[usage - 0x30] → 0 X · 1 Y · 2 Z · 5 Rz · 6 Slider · 9 hat.
// SIN VERIFICAR EN VIVO: que Z sea la palanca (y que adelante de -1) y cual de Rz / Slider es el twist y cual el rocker
// (por eso el rolido toma el que mas se mueva). Los botones son los del manual: 1 gatillo · 2 L1 · 3 R3 · 4 L3 · 5 □ ·
// 6 ✕ · 7 ○ · 8 △ · 9 R2 · 10 L2 · 11 SE · 12 ST (la foto del autor confirma L1 = 2 y L3 = 4).
const HOTAS_RE = /t\.?\s?flight\s?hotas|044f.{0,24}b108/i;
const HB = { GATILLO: 0, L1: 1, R3: 2, L3: 3, CUAD: 4, CRUZ: 5, CIRC: 6, TRI: 7, R2: 8, L2: 9, SE: 10, ST: 11 };
/** Lo que el HOTAS tiene apretado/movido ahora mismo (render/mando.js prende cada rotulo mientras se usa). */
export const hotasVivo = { btn: [], gas: 0, roll: 0, x: 0, y: 0, hat: -1 };
const esHotas = g => !!g && HOTAS_RE.test(g.id || '');
/** el hat (0..7 desde arriba en sentido horario; -1 suelto): Chromium lo da como un eje que fuera de [-1, 1] es "suelto" */
function hotasHat(v) { if (v == null || Math.abs(v) > 1.05) return -1; return Math.round((v + 1) * 3.5) & 7; }
const JUEGO_ST = ['play', 'takeoff', 'momentum', 'arena', 'pasada', 'pulso', 'landing'];
const seHotas = crearTocaOMantiene(0.5);
let eyecArmada = null;   // (la presta initInput: game.js sabe si la eyeccion esta preparada)
// `vuela`: en vuelo de verdad (ni pausa ni dialogo ni charla) — ahi el hat mueve la mira; afuera es la cruceta de los menus
function hotasComoPad(g, vuela) {
  const b = i => !!(g.buttons[i] && g.buttons[i].pressed);
  const juego = vuela, reg = regulador();
  const h = hotasHat(g.axes.length > 9 ? g.axes[9] : g.axes[g.axes.length - 1]);
  const hu = h === 7 || h === 0 || h === 1, hr = h >= 1 && h <= 3, hd = h >= 3 && h <= 5, hl = h >= 5 && h <= 7;
  const p = new Array(18).fill(false);
  p[0] = b(HB.CRUZ) || (juego && !reg && b(HB.GATILLO));   // ✕ = A (acertar rasante / aceptar); sin REGULADOR el gatillo es la A
  p[1] = juego ? b(HB.R2) : b(HB.CIRC);           // en vuelo R2 = chafitas (◯); en los menus ○ vuelve
  p[3] = b(HB.TRI);                               // △ = radar
  p[5] = b(HB.R3);                                // R3 del stick = concentracion (RB)
  p[6] = b(HB.L3);                                // L3 del stick = mira de la bomba (LT)
  p[9] = b(HB.ST);                                // ST = pausa (START)
  if (juego && reg) {
    // (24/12) el pulgar SOSTIENE la mira (L3) y el INDICE suelta con el gatillo: antes la mira y la suelta (L1) eran del mismo pulgar.
    // L1 sigue soltando, para el que ya lo tenia aprendido (17: no es un boton del mando estandar)
    p[7] = b(HB.GATILLO); p[17] = b(HB.L1);
    p[4] = b(HB.CIRC);                            // ○ = poscombustion (LB)
    p[2] = b(HB.CUAD);                            // □ = freno (y el tren al aterrizar)
    // SE: un toque llama al Hercules —no tenia boton—; mantenido medio segundo, lo de la cruceta ◄ (preparar la eyeccion, a la base)
    const se = seHotas(b(HB.SE), performance.now() / 1000);
    p[8] = se.toque; p[14] = se.mantiene;
  } else { p[2] = b(HB.L1); p[7] = juego && b(HB.CIRC); p[10] = juego && b(HB.CUAD); }
  // EL HAT MUEVE LA MIRA (9/12, el autor: "es complicado apuntar en diagonal, deberia poderse manejar la mira un poco con el
  // stick de arriba"; "elegi vos" donde va lo que hacia): en vuelo el hat ya no es la cruceta (lo lee pollGamepad como
  // `hatX`/`hatY`); lo de la cruceta pasa a ✕ (▲ eyectar, con la eyeccion preparada), L2 (la rueda del secundario:
  // mantenido, el hat señala) y SE. En los menus y la pausa el hat sigue siendo la cruceta
  if (juego) { p[12] = S.state === 'play' && b(HB.CRUZ) && !!(eyecArmada && eyecArmada()); p[reg ? 15 : 13] = b(HB.L2); if (!reg) p[14] = b(HB.SE); }
  else { p[12] = hu; p[13] = hd; p[14] = hl; p[15] = hr; p[8] = b(HB.SE); }
  const tw = g.axes[5] || 0, rk = g.axes[6] || 0;
  const roll = Math.abs(tw) >= Math.abs(rk) ? tw : rk;
  // palanca adelante (-1) = 100 %. (9/12, el autor: "el gas en 99 % nunca pasa a 100"): el eje no llega justo a la punta —
  // los ultimos 3 % de cada lado cuentan como tope
  const gas = Math.max(0, Math.min(1, ((1 - (g.axes[2] || 0)) / 2 - 0.03) / 0.94));
  hotasVivo.btn = g.buttons.map(x => !!x.pressed); hotasVivo.gas = gas; hotasVivo.roll = roll;
  hotasVivo.x = g.axes[0] || 0; hotasVivo.y = g.axes[1] || 0; hotasVivo.hat = h;
  return { id: g.id, index: g.index, mapping: 'hotas', connected: true,
    // (9/12, el autor: "con HOTAS invertido siempre el eje Y"): en vuelo, tirar el stick hacia atras SUBE, como en un avion —
    // pase lo que pase con OPCIONES → EJE Y (se compensa aca para que el invY de abajo no lo vuelva a dar vuelta). En los
    // menus no: ahi arriba es arriba
    buttons: p.map(x => ({ pressed: x, value: x ? 1 : 0 })), axes: [g.axes[0] || 0, (juego && !cfg.invY ? -1 : 1) * (g.axes[1] || 0), roll, 0] };
}
/** la palanca del HOTAS como `gasAx` (REGULADOR): empuja `run.throttle` hacia donde esta la palanca (≈ 1/8 s);
 *  frenando no empuja (el freno baja el gas solo y despues lo devuelve, systems/flight.js) */
function hotasGasAx() {
  if (inp.brake || run.regCorte) return 0;
  const d = hotasVivo.gas - (run.throttle || 0);
  return Math.abs(d) < 0.005 && hotasVivo.gas > 0 && hotasVivo.gas < 1 ? 0 : d * REGULADOR.BARRE_S * 8;   // (en las puntas empuja hasta el tope)
}
function readPadKind(gp) {
  const id = (gp && gp.id) || '';
  if (id === padInfo.id) return;              // solo se recalcula cuando cambia el mando
  padInfo.id = id;
  padInfo.kind = XBOX_RE.test(id) ? 'xbox' : 'ps';
}

// mapeo de las teclas de vuelo a los ejes de `inp`
const KEYMAP = {
  // W/A/S/D SON EL STICK IZQUIERDO, SIEMPRE. Es la mano que vuela y nunca cambia de trabajo:
  // W gas · S picada · A/D esquivar. Que no dependa de ninguna configuracion es el punto.
  KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd',
  // R/F: la CAMARA. En MODO CAMARA (cfg.devcam) la mueven libre por el mapa; en vuelo normal
  // panean un poco arriba/abajo, igual que el stick derecho vertical. Subir la camara y mirar
  // hacia abajo son la MISMA cosa (entra mas mundo por debajo), por eso `rise` cuenta como 'D'.
  // (22/11: ya no en vuelo — R/F son botones del teclado-joystick; la camara libre del MODO CAMARA las sigue
  // leyendo, ver `KEYMAP_LIBRE`)
};
// (24/12) VOLANDO CON EL REGULADOR ESTO CAMBIO: la mano izquierda es UNA sola, con la derecha en las flechas o en el mouse —Q E rolan · R F
// potencia · SHIFT poscombustion · ESPACIO gatillo (con la mira, suelta) · Z freno · X concentracion · C chafitas · V toque del rasante ·
// G radar · T a la base (Y, todos) · 1 2 arma · 3 Hercules—. Ver `nuevo`, `teclasNuevas` y docs/sistemas/CONTROLES_ANALISIS.md. Lo que sigue
// cuenta como era, y sigue asi en los otros GAS MODO.
// EL TECLADO ES UN JOYSTICK (22/11, el autor: "la mano izquierda sobre WASD y la derecha sobre las flechitas, para
// generar lo mismo que los sticks; todo el resto alrededor de estas teclas"). Con la MIRA FIJA las dos manos estan
// en el teclado y cada tecla es un boton del mando:
//   MANO IZQUIERDA  W A S D stick izq · Q LB (secundario) · SHIFT izq LT (mantener altura) · ESPACIO A (cañon)
//                   E Y (momentum) · R B (chafitas) · F X (radar) · 1 2 3 la cruceta, de respaldo
//   MANO DERECHA    ← → rolar · ↑ mirar arriba · ↓ mantenida la MIRA DE LA BOMBA (el stick der. abajo) ·
//                   SHIFT der R3 (con la mira, tira la bomba) · CTRL der RB (cañon) · ENTER RT (poscombustion) ·
//                   NUMPAD 8 4 6 2 la cruceta (▲ secundario · ► Chancha · ▼ camara/relevo · ◄ freno; en el mando la camara es SELECT)
// Con la MIRA MOVIL (la mano derecha en el mouse) Q/E vuelven a rolar y R/F a panear, como antes.
// LA CONFIGURACION CON MOUSE (23/11, el autor: "los de teclado deberian poder jugar con la mano derecha en el teclado o en
// el mouse, y la mano izquierda siempre en la misma posicion"): con la mano en el mouse SOLO Q y E cambian —ROLAN—; el
// secundario pasa al clic de la ruedita, el momentum a X y la poscombustion a CTRL izq. R (chafitas) y F (radar) quedan.
// Se elige SOLO: mover el mouse o hacer clic en vuelo la prende, tocar las flechas vuelve a la del teclado (`autoMouse`).
const KEYMAP_LIBRE = { KeyQ: 'rollL', KeyE: 'rollR' };

// LAS FLECHAS TIENEN DOS VIDAS, y cual esta activa la decide la MIRA (cfg.aim):
//
//   MIRA FIJA  → las dos manos estan en el teclado. WASD es el stick izquierdo y las FLECHAS son
//                el DERECHO: ←/→ rolan, ↑/↓ panean la camara. El mando entero, sin mando.
//   MIRA MOVIL → esa mano se fue al MOUSE a apuntar, y el stick derecho pasa a ser el mouse. Las
//                flechas quedan sin dueño, asi que vuelven a volar como siempre (el que jugaba con
//                flechas sigue jugando igual). Lo del stick derecho que el mouse no cubre —rolar y
//                panear— queda en Q/E y R/F, al alcance de la mano que quedo en el teclado.
//
// Es la razon por la que esto no es una opcion aparte: la mira ya dice cuantas manos hay libres.
const ARROW_FLY = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' };
const ARROW_STICK = { ArrowLeft: 'rollL', ArrowRight: 'rollR', ArrowUp: 'camU', ArrowDown: 'camD' };
// …y en vuelo ↓ no panea: es la MIRA DE LA BOMBA, como el stick der. abajo del mando (ver el keydown)
const flechaMira = c => c === 'ArrowDown' && !cfg.aim && S.state === 'play';
const libre = () => cfg.aim || cfg.devcam;   // la mano derecha en el mouse (o la camara libre): Q E R F, las de siempre
// EL MODO REGULADOR (7/12; 22/12): SHIFT izq + ↑ ↓ (o + la ruedita) mueven el gas, ver gasTeclado; TAB no hace nada (el secundario queda en [Z])
const regulador = () => cfg.vert === 'reg';
/** LA DISTRIBUCION DEL 24/12 (docs/sistemas/CONTROLES_ANALISIS.md): volando con el REGULADOR. Los otros GAS MODO, el 3D y la camara libre de
 *  DEV siguen con las teclas de antes. */
const nuevo = () => regulador() && !cfg.devcam && GAS_ESTADOS.has(S.state);
const devcamLibre = () => !!cfg.devcam;   // la camara libre de DEV: R/F suben y bajan la camara (no chafitas ni radar)
const KEYMAP_DEVCAM = { KeyR: 'rise', KeyF: 'sink', KeyQ: 'rollL', KeyE: 'rollR' };
// EJE Y UNIFICADO (cfg.invY). Se da vuelta ACA, donde la tecla y el stick se traducen a `inp`, y
// NO en cada modo. Es la diferencia entre "todos los modos usan el mismo eje" y "cada modo se
// acuerda de invertirlo": el pasillo, el arena, la pasada y la barcaza leen todos `inp.u`, asi que
// por construccion no pueden decir cosas distintas. Antes el arena y la pasada se lo invertian
// solas con `cfg.arenaInv` y el pasillo no — y eso era exactamente el bug.
// …PERO NO EN EL PULSO. Ahi no se vuela: se TECLEA lo que la cinta muestra, y lo que muestra es
// una flecha absoluta. Con el eje invertido, el glifo ↑ pasaba a pedir la tecla de abajo — o sea
// que la prueba mostraba una cosa y aceptaba otra, y como un error pierde la mision, invertir el
// eje volvia el climax injugable. Una preferencia de VUELO no puede cambiar que tecla dice una
// pantalla que te esta pidiendo esa tecla.
const vyField0 = f => cfg.invY && S.state !== 'pulso' && (f === 'u' || f === 'd') ? (f === 'u' ? 'd' : 'u') : f;
// EJE X (6/12, cfg.invX): lo mismo de costado — izquierda/derecha y el rolido, teclado y stick a la vez; tampoco en el pulso
const INV_X = { l: 'r', r: 'l', rollL: 'rollR', rollR: 'rollL' };
const vyField = f => { const g = vyField0(f); return cfg.invX && S.state !== 'pulso' && INV_X[g] ? INV_X[g] : g; };
const keyField = c => flechaMira(c) ? undefined : vyField(KEYMAP[c] !== undefined ? KEYMAP[c]
  : (libre() || nuevo()) && (cfg.devcam ? KEYMAP_DEVCAM : KEYMAP_LIBRE)[c] !== undefined ? (cfg.devcam ? KEYMAP_DEVCAM : KEYMAP_LIBRE)[c] : (cfg.aim ? ARROW_FLY : ARROW_STICK)[c]);
// ALT / OPTION + IZQUIERDA o DERECHA = ROLAR EN EL LUGAR (autor, 8/10: "manteniendo alguna tecla puedo
// hacer el giro sobre el eje de ROLL sin moverme para los costados — ALT u OPTION en mac"). Con ALT
// apretado, lo que iba a esquivar ('l'/'r', de las flechas o de A/D) pasa a ser el giro libre
// ('rollL'/'rollR', el mismo de Q/E: solo rola el dibujo del avion, ver core/horizon.js stepHorizon).
const ALT_ROLL = { l: 'rollL', r: 'rollR' };
// (3/12, el autor: "las combinaciones con teclado agarran atajos de la pc que minimizan o altabean la pantalla"): ALT ya no
// rola — Q/E y ← → ya lo hacen — y nada del vuelo usa CTRL (Ctrl+flechas en Mac cambia de escritorio, ALT/CTRL+ESC/TAB en
// Windows): el cañon queda en ESPACIO y la poscombustion en SHIFT der / C
const conAlt = kf => kf;

// TOKENS DEL DETECTOR DE COMBOS. Minusculas = stick IZQUIERDO (volar), mayusculas = stick DERECHO.
// La distincion es lo que permite que una secuencia diga con QUE mano se hace: los rolidos piden
// mayusculas y los zigzag minusculas (ver la tabla de `combo` en game.js).
const TAPTOK = { l: 'l', r: 'r', u: 'u', d: 'd', rollL: 'L', rollR: 'R', camU: 'U', camD: 'D',
  rise: 'D', sink: 'U' };
const isConfirm = c => c === 'Enter' || c === 'Space' || c === 'KeyX' || c === 'KeyK';
const isBack = c => c === 'Escape' || c === 'Backspace';
const isFire = c => (c === 'KeyX' && !cfg.aim && !nuevo()) || c === 'KeyK' || c === 'Space';   // (X con mouse es el momentum; CTRL der ya no: ver conAlt)
// (22/11: SHIFT izq paso a ser LT —mantener altura—. 23/11, el autor: "en teclado la poscombustion tiene que ser SHIFT
// derecho y lanzar la bomba ENTER": SHIFT der es el RT en vuelo, y ENTER el R3)
// (24/12: SHIFT izq, el meñique que ya esta ahi; el derecho queda de respaldo y [C] pasa a las chafitas)
const isTurbo = c => nuevo() ? c === 'ShiftLeft' || c === 'ShiftRight' : c === 'KeyC' || (c === 'ShiftRight' && S.state === 'play');
const esR3 = c => c === 'Enter' || c === 'NumpadEnter';
const FLECHA_TOK = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' };
const isLeft = c => c === 'ArrowLeft' || c === 'KeyA';
const isRight = c => c === 'ArrowRight' || c === 'KeyD';
const isUp = c => c === 'ArrowUp' || c === 'KeyW';
const isDown = c => c === 'ArrowDown' || c === 'KeyS';

/** Instala todos los listeners. `cv` es el canvas; `a` es el objeto de acciones (callbacks). */
export function initInput(cv, a) {
  eyecArmada = a.eyecArmada || null;
  // COMBOS DE PIRUETAS: secuencias de toques direccionales (l/r/u/d) encadenados. El detector es
  // UNO solo para teclado y joystick: guarda los ultimos toques FRESCOS en un buffer y le pasa la
  // secuencia a game.js, que decide que maniobra es — aca no se sabe de maniobras.
  //
  // COINCIDENCIA POR SUFIJO MAS LARGO. Hay secuencias de 3 y 4 toques (el buffer aguanta 5), y las
  // largas TERMINAN en tramos que podrian ser otra secuencia. Se prueba de la mas larga a la mas
  // corta, asi la mas especifica gana; sin esto la corta dispararia antes y las largas serian
  // inalcanzables.
  //
  // El requisito que hace que esto funcione es de DISEÑO, no de codigo: ningun prefijo de una
  // secuencia larga puede ser, el mismo, un combo. Si '↓←' disparara algo, el circulo que empieza
  // con '↓←' nunca llegaria al cuarto toque. Ver la tabla en game.js.
  //
  // Dispara AL INSTANTE en cuanto hay coincidencia: esperar a ver si viene otro toque agregaria
  // latencia a TODAS las maniobras, y son de esquive — 100 ms es la diferencia entre pasar y chocar.
  const taps = [];
  const COMBO_WIN = 0.28, COMBO_MAX = 5;
  function dirTap(d) {
    // EL PULSO DELETREA LOS MISMOS TOQUES. No dispara piruetas: las escribe contra reloj, con el
    // mismo vocabulario y otro consumidor. Se despacha ACA —y no en cada fuente de entrada— para
    // que el teclado y el joystick no puedan divergir: cuando esto vivia en el `keydown`, la
    // prueba se jugaba con teclas y con el mando no se podia jugar en absoluto.
    if (S.state === 'pulso') { a.pulsoTap(d); return; }
    const now = performance.now() / 1000;
    // un hueco largo CORTA la secuencia: lo de antes ya no es parte de este combo
    if (taps.length && now - taps[taps.length - 1].t > COMBO_WIN) taps.length = 0;
    taps.push({ d, t: now });
    if (taps.length > COMBO_MAX) taps.shift();
    // (tambien en el ARENA: sus controles son los del pasillo, y la MEDIA VUELTA sale con el combo
    // del SPLIT-S — ver `combo` en game.js)
    if (S.state !== 'play' && S.state !== 'arena') return;
    for (let n = taps.length; n >= 2; n--) {
      if (a.combo(taps.slice(-n).map(x => x.d).join(''))) { taps.length = 0; return; }
    }
  }
  let steerPtr = null;                   // el puntero que esta arrastrando el vuelo
  const zonePtr = new Map();             // punteros tactiles → zona ('fire' / 'turbo')

  function canvasPos(e) {
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
  }

  /** EL SECUNDARIO ELEGIDO (Q sin mouse, el clic de la ruedita con mouse): tanques mantenidos, chafitas al toque, la bomba. */
  function secundarioAbajo(repeat) {
    const sec = S.state === 'play' ? a.secundaria() : 'bomba';
    if (sec === 'tanque') { inp.tanq = true; flags.qTanq = true; }
    else if (sec === 'chafitas') { if (!repeat) a.chapitas(); }
    else inp.msl = true;
    if (!repeat) flags.anyPress = true;
    if (!repeat && S.state === 'pulso') a.pulsoTap('Z');
  }
  function secundarioArriba() { inp.msl = false; if (flags.qTanq) { flags.qTanq = false; inp.tanq = false; } }
  /** El gatillo `q` (ver `gat`). `rep`: es la repeticion de una tecla sostenida, que nunca suelta un arma. */
  function gatilloAbajo(q, rep = false) {
    if (!gat[q]) {
      const mira = S.state === 'play' && !!inp.apunta;
      if (mira && rep) return;
      gat[q] = mira ? 'sec' : 'canon';
      if (mira) secundarioAbajo(false);
    }
    if (gat[q] === 'canon') inp.fire = true;
  }
  function gatilloArriba(q) {
    const era = gat[q]; gat[q] = null;
    if (era === 'sec') secundarioArriba();
    else if (gat.tec !== 'canon' && gat.raton !== 'canon') inp.fire = false;
  }
  /** LOS BOTONES DEL MOUSE, UNO POR UNO (24/12): con un boton ya apretado el navegador NO manda pointerdown para el segundo —llega como un
   *  pointermove con `buttons` cambiado (W3C Pointer Events, «chorded buttons»)—, asi que clic derecho + clic izquierdo no soltaba nada.
   *  `vale`: si lo recien apretado cuenta (en un menu o un dialogo no; soltar cuenta siempre). */
  function ratonBotones(botones, vale) {
    const antes = ratonPrev; ratonPrev = botones;
    const cambio = bit => (botones & bit) === (antes & bit) ? 0 : botones & bit ? 1 : -1, izq = cambio(1), der = cambio(2), med = cambio(4);
    if (der > 0 && vale) { if (S.state === 'play') inp.apunta = true; else a.launchMissile(); }
    if (izq > 0 && vale) gatilloAbajo('raton');
    // el clic de la ruedita ELIGE el arma que sigue; en los otros GAS MODO la suelta, como antes
    if (med > 0 && vale) { if (nuevo()) a.secundariaPaso(1); else secundarioAbajo(false); }
    if (izq < 0) gatilloArriba('raton');
    if (der < 0 && !inp.miraBaja) inp.apunta = false;
    if (med < 0 && !nuevo()) secundarioArriba();
  }
  /** ¿Lo que se aprieta con el mouse es del vuelo? (con la pausa, un dialogo o una charla abiertos, el clic es de ellos) */
  const ratonVale = () => padInfo.raton !== false && (S.state === 'play' || S.state === 'momentum' || S.state === 'arena') && !(a.isPaused && a.isPaused()) && !(a.isDlgPausa && a.isDlgPausa()) && !(a.isCharla && a.isCharla());
  /** CON O SIN MOUSE, SOLO (23/11): `on` la prende (se movio el mouse o hubo clic en vuelo), `false` la apaga (flechas). */
  function autoMouse(on) {
    if (on && padInfo.raton === false) return;   // (24/12: SOLO TECLADO)
    if (S.state !== 'play' && S.state !== 'arena' && S.state !== 'pasada' && S.state !== 'momentum') return;
    if (!!cfg.aim === on) return;
    cfg.aim = on; if (!on) mouse.on = false;
    if (a.aimChanged) a.aimChanged(cfg.aim);
  }
  // EL TECLADO PERSONALIZADO (24/12, core/tec_mio.js): volando, cada tecla llega como la de la CONFIGURACION 1. Lo que se apreto se suelta con el mismo
  // nombre aunque en el medio se abra la pausa. En los menus, la pausa y los dialogos las teclas son las de siempre.
  const tecAbajo = new Map(); addEventListener('blur', () => tecAbajo.clear());
  const comoTecla = (e, code) => code === e.code ? e : { code, repeat: e.repeat, shiftKey: e.shiftKey, preventDefault: () => e.preventDefault(), getModifierState: e.getModifierState ? k => e.getModifierState(k) : undefined };
  function teclaPropia(e) {
    if (e.repeat && tecAbajo.has(e.code)) return comoTecla(e, tecAbajo.get(e.code));
    if (!tecMia() || !nuevo() || (a.isPaused && a.isPaused()) || (a.isDlgPausa && a.isDlgPausa()) || (a.isCharla && a.isCharla())) return e;
    const c = traduceTec(e.code); tecAbajo.set(e.code, c); return comoTecla(e, c);
  }
  addEventListener('keydown', e0 => {
    if (tec.graba) {   // CONTROLES: la tecla que se aprieta es para la accion elegida
      e0.preventDefault(); if (e0.repeat) return;
      usa('teclado');
      if (e0.code === 'Escape') { tec.graba = false; a.mioGrabado(tec.sel, null); return; }
      const r = asignaTec(tec.sel, e0.code); if (r === false) { tec.aviso = { fija: true, t: performance.now() }; return; }
      tec.graba = false; a.mioGrabado(tec.sel, [e0.code], r); return;
    }
    const e = teclaPropia(e0);
    if (EYEC_TECLAS.has(e.code)) { eyecTec.add(e.code); flags.tecEyect = eyecPar(); }   // (la eyeccion en cualquier estado, 5/12)
    if (/^Arrow/.test(e.code) && !e.repeat) autoMouse(false);   // (23/11: tocar las flechas vuelve a la configuracion de teclado)
    usa('teclado');
    audio();
    readCaps(e);                                                          // CAPS LOCK gobierna la mira
    // PAUSA DE DIALOGO: CUALQUIER TECLA FRESCA ACEPTA. Es el idioma que el juego ya habla en el
    // modo DIALOGOS del selector, y sobre todo no existe la tecla equivocada — o sea que no hay
    // forma de quedar trabado buscando cual era. Elegir una sola obligaria a ENTER (Space, X y K
    // son tambien el gatillo) y eso es una tecla nueva que habria que enseñar.
    //
    // `e.repeat` afuera: se entra a la congelada con el gatillo SOSTENIDO, y sus repeticiones no
    // pueden aceptar una linea que todavia no se leyo. La gracia de 0,6 s la pone game.js.
    // Va antes de la pausa y del ESC a proposito: con un dialogo abierto, ninguna tecla tiene que
    // poder abrir el menu encima.
    // …SALVO ESC (18/11, el autor: "START tiene que poner pausa"): abre la pausa ENCIMA del dialogo, que queda
    // esperando. Con la pausa abierta, las teclas son de la pausa (abajo), no del dialogo.
    if (a.isDlgPausa && a.isDlgPausa() && !a.isPaused()) {
      if (e.code === 'Escape') { if (!e.repeat) a.pauseToggle(); e.preventDefault(); return; }
      // (29/11, el autor: "avanzar con X y volver atras con B"): en la lamina del tutorial, BORRAR o ← vuelven al paso anterior
      if ((e.code === 'Backspace' || e.code === 'ArrowLeft') && a.dlgPuedeVolver && a.dlgPuedeVolver()) { if (!e.repeat) a.dlgVolver(); e.preventDefault(); return; }
      if (!e.repeat) a.dlgAceptar();
      e.preventDefault(); return;
    }
    // …Y LA CHARLA EN VUELO, que tambien frena el mundo (4/10): cualquier tecla completa el tipeo y
    // la siguiente pasa de linea. Mismo criterio de `e.repeat` y misma razon de ir antes del ESC.
    if (a.isCharla && a.isCharla()) {
      if (!e.repeat) a.charlaTecla();
      e.preventDefault(); return;
    }
    // PAUSA: mientras esta abierta se come TODO el teclado (navegar/confirmar/volver) — asi las
    // flechas no alimentan el vuelo ni el detector de combos con el juego congelado.
    if (a.isPaused()) {
      // EL MAPA DE LAS ISLAS: las flechas se SOSTIENEN (el cursor corre), Q/E saltan de punto, I va ahi, SUPR borra
      if (a.mapaAbierto && a.mapaAbierto()) {
        if (e.code === 'KeyQ' || e.code === 'KeyE') { if (!e.repeat) a.mapaPunto(e.code === 'KeyQ' ? -1 : 1); e.preventDefault(); return; }
        // (25/12, el autor: "tambien probemos con flechas del teclado y cruceta del joystick"): LAS FLECHAS pasan de lugar en lugar; W A S D, el stick y el mouse mueven el cursor
        if (/^Arrow/.test(e.code)) { if (!e.repeat) a.mapaPunto(isUp(e.code) || isLeft(e.code) ? -1 : 1); e.preventDefault(); return; }
        if (e.code === 'KeyI') { if (!e.repeat) a.mapaSaltar(); e.preventDefault(); return; }
        if (e.code === 'Delete') { if (!e.repeat) a.mapaBorrar(); e.preventDefault(); return; }
        if (e.repeat && (isUp(e.code) || isDown(e.code) || isLeft(e.code) || isRight(e.code))) {
          if (isUp(e.code)) a.pauseNav(-1); else if (isDown(e.code)) a.pauseNav(1); else if (isLeft(e.code)) a.pauseLado(-1); else a.pauseLado(1);
          e.preventDefault(); return;
        }
      }
      if (e.repeat) { e.preventDefault(); return; }
      if (isUp(e.code)) a.pauseNav(-1);
      else if (isDown(e.code)) a.pauseNav(1);
      else if (isLeft(e.code)) a.pauseLado(-1);     // (VER CARTAS: pasar de carta)
      else if (isRight(e.code)) a.pauseLado(1);
      else if (isConfirm(e.code)) a.pauseConfirm();
      else if (isBack(e.code)) a.pauseBack();
      e.preventDefault(); return;
    }
    // ESC en pleno juego = PAUSA (en MODO CAMARA no: ahi Escape ya significa salir, ver abajo)
    // La lista tiene que coincidir con PAUSABLE() de game.js y con `inGame` de mas abajo (Start del
    // mando): si un modo esta en una y no en la otra, se pausa con el joystick y no con ESC. Le
    // pasaba a la PASADA.
    if (!e.repeat && isBack(e.code) && !cfg.devcam
      && (S.state === 'play' || S.state === 'takeoff' || S.state === 'momentum'
        || S.state === 'arena' || S.state === 'pasada' || S.state === 'pulso')) {
      a.pauseToggle(); e.preventDefault(); return;
    }
    if (S.state === 'title') { a.startTitle(); e.preventDefault(); return; }   // PORTADA: cualquier tecla
    if (S.state === 'options') {                                          // OPCIONES: lista de ajustes
      if (isUp(e.code)) { a.optNav(-1); e.preventDefault(); return; }
      if (isDown(e.code)) { a.optNav(1); e.preventDefault(); return; }
      if (isLeft(e.code)) { a.optChange(-1); e.preventDefault(); return; }
      if (isRight(e.code)) { a.optChange(1); e.preventDefault(); return; }
      // ENTER dejo de significar SALIR: hay filas que ABREN una sub-pantalla (MEJORAS DEL PICHON).
      // Si no abre nada, optConfirm() sale igual que antes, asi que no cambia el habito.
      if (isConfirm(e.code)) { a.optConfirm(); e.preventDefault(); return; }
      // ESC: si estan abiertos los CONTROLES (17/11) los cierra; si no, sale
      if (isBack(e.code)) { if (!(a.optBack && a.optBack())) a.escToMenu(); e.preventDefault(); return; }
      return;
    }
    // MEJORAS DEL PICHON: la sub-pantalla de OPCIONES con todo lo que toca al avion. ENTER acá
    // ALTERNA la fila (es un interruptor, no una confirmacion) y ESC es la unica salida — que es
    // lo que dice el pie de la pantalla.
    if (S.state === 'mejoras') {
      if (isUp(e.code)) { a.mejNav(-1); e.preventDefault(); return; }
      if (isDown(e.code)) { a.mejNav(1); e.preventDefault(); return; }
      if (isLeft(e.code)) { a.mejChange(-1); e.preventDefault(); return; }
      if (isRight(e.code) || isConfirm(e.code)) { a.mejChange(1); e.preventDefault(); return; }
      if (isBack(e.code)) { a.mejBack(); e.preventDefault(); return; }
      return;
    }
    // EL RANKING (30/11): arriba/abajo pasa de fila (pestañas, mision, avion), izq/der cambia la de la fila; Q / E, a MIS DATOS (21/12); ESC vuelve
    if (S.state === 'ranking') {
      if (isUp(e.code)) { a.rankNav(0, -1); e.preventDefault(); return; }
      if (isDown(e.code)) { a.rankNav(0, 1); e.preventDefault(); return; }
      if (isLeft(e.code)) { a.rankNav(-1, 0); e.preventDefault(); return; }
      if (isRight(e.code)) { a.rankNav(1, 0); e.preventDefault(); return; }
      if (e.code === 'KeyQ' || e.code === 'KeyE' || e.code === 'Tab') { if (!e.repeat) a.estadVista(); e.preventDefault(); return; }
      if (isBack(e.code)) { if (!e.repeat) a.estadBack(); e.preventDefault(); return; }
      return;
    }
    // LAS ESTADISTICAS (21/12): arriba / abajo o izquierda / derecha, la pestaña; Q / E, al RANKING; volver, al menu
    if (S.state === 'estadisticas') {
      if (isUp(e.code) || isLeft(e.code)) { a.estadNav(-1); e.preventDefault(); return; }
      if (isDown(e.code) || isRight(e.code)) { a.estadNav(1); e.preventDefault(); return; }
      if (e.code === 'KeyQ' || e.code === 'KeyE' || e.code === 'Tab') { if (!e.repeat) a.estadVista(); e.preventDefault(); return; }
      if (isBack(e.code)) { if (!e.repeat) a.estadBack(); e.preventDefault(); return; }
      return;
    }
    // AGRADECIMIENTOS (13/12): solo se vuelve (ESC / ENTER)
    if (S.state === 'gracias') {
      if (isBack(e.code) || isConfirm(e.code)) { if (!e.repeat) a.graciasBack(); e.preventDefault(); }
      return;
    }
    // EL ALBUM (22/11): las flechas recorren la grilla; ESC vuelve al menu de modos
    if (S.state === 'album') {
      if (isUp(e.code)) { a.albumNav(0, -1); e.preventDefault(); return; }
      if (isDown(e.code)) { a.albumNav(0, 1); e.preventDefault(); return; }
      if (isLeft(e.code)) { a.albumNav(-1, 0); e.preventDefault(); return; }
      if (isRight(e.code)) { a.albumNav(1, 0); e.preventDefault(); return; }
      // las SECCIONES (temas, cartas, aviones, buques, misiones): Q / E, como saltar de punto en el mapa
      if (e.code === 'KeyQ' || e.code === 'KeyE') { if (!e.repeat) a.albumCat(e.code === 'KeyQ' ? -1 : 1); e.preventDefault(); return; }
      if (isConfirm(e.code)) { if (!e.repeat) a.albumOk(); e.preventDefault(); return; }   // (19/12: ampliar / cerrar la estampita)
      if (isBack(e.code)) { a.albumBack(); e.preventDefault(); return; }
      return;
    }
    if (S.state === 'modeselect') {                                       // CAMPAÑA / CICLO / SUPERVIVENCIA
      if (isUp(e.code) || isLeft(e.code)) { a.modeNav(-1); e.preventDefault(); return; }
      if (isDown(e.code) || isRight(e.code)) { a.modeNav(1); e.preventDefault(); return; }
      if (isConfirm(e.code)) { a.confirm(); e.preventDefault(); return; }
      if (isBack(e.code) && a.modeBack) { a.modeBack(); e.preventDefault(); return; }   // (cierra el aviso de tutorial, 28/11)
      return;
    }
    // REINTENTAR SI / NO (23/11): el pie del DERRIBADO y la pantalla tras ganar. Las flechas cambian, ENTER elige,
    // ESC es NO (vuelve de donde se vino). Cualquier otra tecla ya no reintenta sola.
    if (S.state === 'dead' || S.state === 'reintentar') {
      if (isLeft(e.code) || isRight(e.code) || isUp(e.code) || isDown(e.code)) { if (!e.repeat) a.retryNav(); e.preventDefault(); return; }
      if (isConfirm(e.code)) { if (!e.repeat) a.retryConfirm(); e.preventDefault(); return; }
      if (isBack(e.code)) { if (!e.repeat) a.retryNo(); e.preventDefault(); return; }
      return;
    }
    // seleccion de avion. El menu de mapa [M] ya no existe: toda la configuracion vive en
    // OPCIONES, que se alcanza desde el menu de modos y por lo tanto tambien desde la campaña.
    if (S.state === 'menu') {
      if (isBack(e.code)) { a.escToMenu(); e.preventDefault(); return; }
      if (isLeft(e.code)) { a.planeNav(-1); e.preventDefault(); return; }
      if (isRight(e.code)) { a.planeNav(1); e.preventDefault(); return; }
      // arriba/abajo: el texto de la FICHA del avion (16/10)
      if (isUp(e.code)) { if (a.fichaNav) a.fichaNav(-1); e.preventDefault(); return; }
      if (isDown(e.code)) { if (a.fichaNav) a.fichaNav(1); e.preventDefault(); return; }
      if (isConfirm(e.code)) { flags.startReq = true; e.preventDefault(); return; }
    }
    // LA DIFICULTAD (POR LA PATRIA y CICLO, 16/10): su pantalla, despues del avion
    if (S.state === 'dificultad') {
      if (isBack(e.code)) { a.escToMenu(); e.preventDefault(); return; }
      if (isUp(e.code)) { a.difNav(-1); e.preventDefault(); return; }
      if (isDown(e.code)) { a.difNav(1); e.preventDefault(); return; }
      if (isConfirm(e.code)) { flags.startReq = true; e.preventDefault(); return; }
      return;
    }
    if (S.state === 'story') {                                           // HISTORIA: Esc vuelve al menu
      if (isBack(e.code)) { a.escToMenu(); e.preventDefault(); return; }
    }
    // LA TARJETA DE MISION CON TEXTO LARGO (29/11, el autor: "si el texto no entra, scroll hacia abajo"): ↑ ↓ corren el
    // texto un renglon (con la repeticion de la tecla sostenida) en vez de avanzar; sin nada que correr, siguen como siempre
    if ((S.state === 'story' || S.state === 'epilogue') && (e.code === 'ArrowUp' || e.code === 'ArrowDown') && a.tarjScroll
      && a.tarjScroll(e.code === 'ArrowUp' ? -11 : 11)) { e.preventDefault(); return; }
    if (S.state === 'campmenu') {                                        // submenu de HISTORIA
      if (isUp(e.code)) { a.campNav(-1); e.preventDefault(); return; }
      if (isDown(e.code)) { a.campNav(1); e.preventDefault(); return; }
      if (isLeft(e.code) || isRight(e.code)) { if (a.campLado) a.campLado(isLeft(e.code) ? -1 : 1); e.preventDefault(); return; }   // (el libro: POR FECHAS / POR MISIONES)
      if (isConfirm(e.code)) { a.campConfirm(); e.preventDefault(); return; }
      if (isBack(e.code)) { a.escToMenu(); e.preventDefault(); return; }
      return;
    }
    if (S.state === 'libroavion') {                                      // LIBRO DE VUELO: elegir el avion
      if (isUp(e.code)) { a.libroAvNav(-1); e.preventDefault(); return; }
      if (isDown(e.code)) { a.libroAvNav(1); e.preventDefault(); return; }
      // ← →: los iconos del avion marcado (23/11)
      if (isLeft(e.code)) { a.libroCapNav(-1); e.preventDefault(); return; }
      if (isRight(e.code)) { a.libroCapNav(1); e.preventDefault(); return; }
      if (isConfirm(e.code)) { a.libroAvConfirm(); e.preventDefault(); return; }
      if (isBack(e.code)) { a.escToMenu(); e.preventDefault(); return; }
      return;
    }
    if (S.state === 'quickmenu') {                                       // submenu de JUEGO RAPIDO
      if (isUp(e.code)) { a.quickNav(-1); e.preventDefault(); return; }
      if (isDown(e.code)) { a.quickNav(1); e.preventDefault(); return; }
      if (isConfirm(e.code)) { a.quickConfirm(); e.preventDefault(); return; }
      if (isBack(e.code)) { a.escToMenu(); e.preventDefault(); return; }
      return;
    }
    if (S.state === 'pruebas') {                                         // catalogo del MODO PRUEBAS
      if (isUp(e.code)) { a.prbNav(-1); e.preventDefault(); return; }
      if (isDown(e.code)) { a.prbNav(1); e.preventDefault(); return; }
      if (isConfirm(e.code)) { a.prbConfirm(); e.preventDefault(); return; }
      if (isBack(e.code)) { a.escToMenu(); e.preventDefault(); return; }
      return;
    }
    if (S.state === 'cines') {                                           // catalogo de CINEMATICAS
      if (isUp(e.code)) { a.cinNav(-1); e.preventDefault(); return; }
      if (isDown(e.code)) { a.cinNav(1); e.preventDefault(); return; }
      if (isConfirm(e.code)) { a.cinConfirm(); e.preventDefault(); return; }
      if (isBack(e.code)) { a.escToMenu(); e.preventDefault(); return; }
      return;
    }
    if (S.state === 'maniobras') {                                       // catalogo de MANIOBRAS
      if (isUp(e.code)) { a.mvNav(-1); e.preventDefault(); return; }
      if (isDown(e.code)) { a.mvNav(1); e.preventDefault(); return; }
      if (isConfirm(e.code)) { a.mvConfirm(); e.preventDefault(); return; }
      if (isBack(e.code)) { a.escToMenu(); e.preventDefault(); return; }
      return;
    }
    if (S.state === 'mvvars') {                                          // sus tres presentaciones
      if (isUp(e.code)) { a.mvVarNav(-1); e.preventDefault(); return; }
      if (isDown(e.code)) { a.mvVarNav(1); e.preventDefault(); return; }
      if (isConfirm(e.code)) { a.mvVarConfirm(); e.preventDefault(); return; }
      // ESC vuelve UN nivel (a la lista de maniobras), no al menu principal: es un submenu.
      if (isBack(e.code)) { a.mvBack(); e.preventDefault(); return; }
      return;
    }
    if (S.state === 'misiones') {                                        // SELECTOR DE MISIONES
      if (isUp(e.code)) { a.misNav(-1); e.preventDefault(); return; }
      if (isDown(e.code)) { a.misNav(1); e.preventDefault(); return; }
      if (isConfirm(e.code)) { a.misConfirm(); e.preventDefault(); return; }
      // [H]: con guion o sin guion. Es una tecla y no una fila porque no se ELIGE — decide como
      // arranca lo que elijas (PLAN_MISIONES_FASES S1).
      if (e.code === 'KeyH' && !e.repeat) { a.misToggleHist(); e.preventDefault(); return; }
      if (isBack(e.code)) { a.escToMenu(); e.preventDefault(); return; }
      return;
    }
    if (S.state === 'saves') {                                           // partidas guardadas (cargar)
      if (isUp(e.code)) { a.savesNav(-1); e.preventDefault(); return; }
      if (isDown(e.code)) { a.savesNav(1); e.preventDefault(); return; }
      if (isConfirm(e.code)) { a.savesConfirm(); e.preventDefault(); return; }
      if (isBack(e.code)) { a.savesBack(); e.preventDefault(); return; }
      return;
    }
    if (S.state === 'carga') {                                           // EL HANGAR: elegir la carga (N7)
      if (isUp(e.code) || isLeft(e.code)) { a.cargaNav(-1); e.preventDefault(); return; }
      if (isDown(e.code) || isRight(e.code)) { a.cargaNav(1); e.preventDefault(); return; }
      if (isConfirm(e.code)) { a.cargaConfirm(); e.preventDefault(); return; }
      return;
    }
    // VOLVER A LA BASE [R] (PLAN_FALLAS, modos sueltos): el que vuela se retira y vuelve reparado mas tarde
    // …y con SHIFT, todos los que tienen fallas (los de la fila, y el que vuela si queda alguien sano)
    // (23/12: donde no hay base —tutorial, campaña— la R sigue de largo y larga las chafitas, como dice su cartel «R ó H»)
    if (!nuevo() && e.code === 'KeyR' && !e.repeat && S.state === 'play' && a.aLaBase && (!a.hayBase || a.hayBase())) { (e.shiftKey && a.aLaBaseTodos ? a.aLaBaseTodos : a.aLaBase)(); e.preventDefault(); return; }
    if (S.state === 'banco') {                                           // EL BANCO SUELTO: elegir UNA carta
      // las cartas van en fila: izquierda / derecha pasan de carta; arriba / abajo leen (con la tecla
      // apretada sigue bajando: el repeat del teclado)
      if (isLeft(e.code)) { a.bancoNav(-1); e.preventDefault(); return; }
      if (isRight(e.code)) { a.bancoNav(1); e.preventDefault(); return; }
      if (isDown(e.code)) { a.bancoLeer(1); e.preventDefault(); return; }
      if (isUp(e.code)) { a.bancoLeer(-1); e.preventDefault(); return; }
      if (isConfirm(e.code)) { a.bancoConfirm(); e.preventDefault(); return; }
      // (la TIENDA del sobrevuelo: ESC despega — 23/11)
      if (isBack(e.code) && a.bancoSalir) { a.bancoSalir(); e.preventDefault(); return; }
      e.preventDefault(); return;
    }
    if (S.state === 'upgrade') {                                         // EL BANCO DEL PICHON: elegir UNA mejora
      if (isUp(e.code) || isLeft(e.code)) { a.upgNav(-1); e.preventDefault(); return; }
      if (isDown(e.code) || isRight(e.code)) { a.upgNav(1); e.preventDefault(); return; }
      if (isConfirm(e.code)) { a.upgConfirm(); e.preventDefault(); return; }
      return;                                                            // sin ESC: la mejora se elige si o si
    }
    // MODO CAMARA: la partida no termina nunca sola (avion inmortal) — se sale con ESCAPE.
    // Solo en ese modo: en el PASILLO normal Escape sigue sin hacer nada durante el vuelo.
    if (S.state === 'play' && cfg.devcam && isBack(e.code)) { a.escToMenu(); e.preventDefault(); return; }
    // EL EXOCET SE CARGA CON LAS FLECHAS (25/11, el autor: "bloqueemos el stick, que sea con las flechas"): en esa
    // prueba solo cuentan ← → ↑ ↓ y el remate (ENTER / Z / TAB). WASD y lo demas no mandan nada.
    if (S.state === 'pulso' && a.pulsoSoloFlechas && a.pulsoSoloFlechas()) {
      const fl = FLECHA_TOK[e.code];
      if (!e.repeat && fl) a.pulsoTap(fl);
      else if (!e.repeat && (e.code === 'KeyZ' || e.code === 'Tab' || esR3(e.code))) a.pulsoTap('Z');
      if (fl || e.code === 'Tab') e.preventDefault();
      return;
    }
    // PIRUETAS: cada toque fresco alimenta el detector de combos (ver dirTap). Sale del CAMPO que
    // la tecla escribe, no de la tecla: asi A/D dan 'l'/'r' o 'L'/'R' segun en que vida esten.
    // ALT solo no hace nada (y no le deja el foco al menu de la ventana)
    if (e.code === 'AltLeft' || e.code === 'AltRight') { e.preventDefault(); return; }
    const kf0 = keyField(e.code), kf = conAlt(kf0);
    // ALT apretado o soltado CON la tecla sostenida: la repeticion trae el otro campo, y el que quedo
    // escrito se apaga — si no, el avion seguiria corriendose (o rolando) solo
    if (kf !== kf0) inp[kf0] = 0;
    if (!e.repeat && TAPTOK[kf] && (S.state === 'play' || S.state === 'pulso' || S.state === 'arena')) dirTap(TAPTOK[kf]);
    // anyPress solo con pulsaciones FRESCAS (!e.repeat): el auto-repeat de una tecla sostenida no
    // debe saltear pantallas (historia, derribado, transiciones). inp si se re-setea siempre.
    // VOLVER ATRAS en el dialogo: flecha izquierda o Backspace. Se marca ANTES de anyPress para
    // que el mismo evento no cuente como "avanzar" — si contara las dos cosas, retroceder y
    // avanzar se cancelarian y la tecla no haria nada.
    if (!e.repeat && (e.code === 'ArrowLeft' || e.code === 'Backspace')) flags.backReq = true;
    if (kf !== undefined) { inp[kf] = 1; if (!e.repeat) flags.anyPress = true; e.preventDefault(); }
    if (isFire(e.code)) { gatilloAbajo('tec', e.repeat); if (!e.repeat) flags.anyPress = true; e.preventDefault(); }
    if (isTurbo(e.code)) { inp.turbo = true; if (!e.repeat) flags.anyPress = true; }
    if (e.code === 'KeyV' && !e.repeat && !nuevo()) a.cycleCamera();     // la camara
    if (e.code === 'F9' && !e.repeat && a.cabinaOculta) { a.cabinaOculta(); e.preventDefault(); return; }   // (22/12) OCULTA a proposito: no va en CONTROLES ni en ningun texto
    if (e.code === 'F10' && !e.repeat && a.arribaOculta) { a.arribaOculta(); e.preventDefault(); return; }   // (24/12) idem: la vista de arriba de LAS ISLAS
    // EL ZOOM DE LA VISTA DE ARRIBA de las islas (19/11): [+] acerca, [-] aleja (fuera de ahi no hace nada)
    if ((e.code === 'Equal' || e.code === 'NumpadAdd') && !e.repeat && a.zoomCam) a.zoomCam(-1);
    if ((e.code === 'Minus' || e.code === 'NumpadSubtract') && !e.repeat && a.zoomCam) a.zoomCam(1);
    // EL 3D VUELA CON LOS CONTROLES DEL PASILLO (pedido del autor, 30/9). [R] ya no es la media
    // vuelta del arena: es mirar, como en el pasillo (la media vuelta sale con el combo del SPLIT-S,
    // ↑↓↓, en game.js). Y [G] ya no es el reparto de energia (que paso al boton del poder del modo,
    // [3] / cruceta ↑, el de la Chancha): es EL FRENO del arena y la pasada, que antes vivia en [F]
    // — y [F] en el pasillo es la mira de la bomba. El pasillo no tiene freno: la tecla ahi no hace nada.
    if (e.code === 'KeyG' && !nuevo()) inp.brake = 1;
    // EL TREN [T] — solo lo escucha la aproximacion final (§4 del plan de las cinco fases). La
    // tecla estaba libre y es la inicial de TREN, que en un juego en español es la mnemotecnia
    // buena; el resto del vuelo la accion se ignora sola.
    if (e.code === 'KeyT' && !e.repeat) { if (nuevo() && S.state === 'play') { if (a.aLaBase && (!a.hayBase || a.hayBase())) a.aLaBase(); } else a.gearToggle(); }
    // EL RADAR PROPIO [Y] (15/10): la tecla estaba libre; R ya es la camara. Solo lo usan los aviones con radar.
    if (e.code === 'KeyY' && !e.repeat && a.radarToggle && !nuevo()) a.radarToggle();
    // [Z] / TAB = EL SECUNDARIO ELEGIDO (9/10, el autor: "1 tanque, 2 bomba, 3 chafitas", y la ruedita):
    // en el pasillo suelta lo que este elegido. Los TANQUES se portan como la [B] (mantener apunta,
    // soltar tira), la BOMBA como siempre y las CHAFITAS salen al apretar. Fuera del pasillo (arena,
    // pulso, pasada) [Z] es la bomba de siempre. `zTanq` recuerda que esta [Z] es la de los tanques,
    // para soltarlos al levantarla aunque mientras tanto se haya cambiado de secundario.
    if (e.code === 'Tab' && regulador()) e.preventDefault();
    else if (e.code === 'KeyZ' && nuevo()) teclaFreno(e.repeat);
    else if (e.code === 'KeyZ' || e.code === 'Tab') {
      const sec = S.state === 'play' ? a.secundaria() : 'bomba';
      if (sec === 'tanque') { inp.tanq = true; flags.zTanq = true; }
      else if (sec === 'chafitas') { if (!e.repeat) a.chapitas(); }
      else inp.msl = true;
      if (!e.repeat) flags.anyPress = true; e.preventDefault();
    }
    // EL REMATE ES LA ACCION DE SOLTAR, no una tecla concreta: cualquier entrada de MISIL lo manda
    // (Z, TAB, y en el mando L1/□). El glifo dice 'Z' con teclado y el boton cuando hay mando.
    // (y ENTER, 23/11: con la mano derecha en el teclado es el gatillo de la bomba — y con el que se lanza el Exocet)
    if (!e.repeat && S.state === 'pulso' && (e.code === 'KeyZ' || e.code === 'Tab' || esR3(e.code))) a.pulsoTap('Z');
    // ---- EL TECLADO-JOYSTICK (22/11, ver KEYMAP_LIBRE arriba) ----
    if (nuevo()) teclasNuevas(e);
    else if (!libre()) {
      // Q = LB: el secundario elegido, igual que [Z]
      if (e.code === 'KeyQ') { secundarioAbajo(e.repeat); e.preventDefault(); }
      if (!e.repeat && e.code === 'KeyE') a.tempoToggle();                              // Y: momentum
    } else if (!e.repeat && e.code === 'KeyX') a.tempoToggle();                         // CON MOUSE: X es el momentum
    if (!nuevo() && !devcamLibre() && !e.repeat && e.code === 'KeyR' && S.state === 'play') a.chapitas();   // B: chafitas (con o sin mouse)
    if (!nuevo() && !devcamLibre() && !e.repeat && e.code === 'KeyF' && a.radarToggle) a.radarToggle();     // X: radar (con o sin mouse)
    if (e.code === 'ShiftLeft' && !regulador()) inp.mant = 1;   // LT: mantener la altura (en el REGULADOR es la poscombustion, isTurbo)
    if (flechaMira(e.code)) { inp.apunta = true; inp.miraBaja = true; e.preventDefault(); if (!e.repeat) dirTap('D'); }   // ↓ mantenida: la mira de la bomba (y su toque, para las piruetas)
    // ENTER = R3: con la mira puesta tira la bomba (el gatillo); sin mira, el secundario como [Z]
    if (esR3(e.code) && S.state === 'play' && !e.repeat) {   // (solo el primer toque: las repeticiones del ENTER que cerro un dialogo no tiran nada)
      // (27/11, el autor: "el R3 no lanza la bomba, lanza el arma secundaria: estoy seleccionando los tanques y no lanza
      // nada"): sin mira, ENTER/R3 suelta EL SECUNDARIO ELEGIDO, igual que [Z] — bomba, tanques o chafitas
      if (nuevo()) secundarioAbajo(false);
      else if (inp.apunta) { inp.fire = true; flags.r3Fire = true; }
      else {
        const sec = a.secundaria();
        if (sec === 'tanque') { inp.tanq = true; flags.r3Tanq = true; }
        else if (sec === 'chafitas') a.chapitas();
        else inp.msl = true;
      }
      if (!e.repeat) flags.anyPress = true;
    }
    // LA CRUCETA EN EL NUMPAD (y 1 2 3 de respaldo, mas abajo): ▲ rota el secundario, ► la Chancha, ▼ camara o relevo,
    // ◄ el freno de las piruetas
    if (!e.repeat && e.code === 'Numpad8') { if (S.state === 'play') a.secundariaPaso(-1); else a.modePower(); }
    if (!e.repeat && e.code === 'Numpad6') a.modePower();
    if (!e.repeat && e.code === 'Numpad2') { if (S.state === 'play' && cfg.cambioPiloto) a.cambioPiloto(); else a.cycleCamera(); }
    if (e.code === 'Numpad4' && S.state === 'play') inp.brake = 1;
    if (e.code === 'Enter' && !e.repeat) flags.anyPress = true;
    // MUSICA: [N] = pista anterior, [M] = siguiente (el motor lo ignora fuera de modo). Eran el 1 y el
    // 2 hasta el 9/10: los numeros pasaron a elegir el SECUNDARIO en vuelo.
    // (21/11, el autor: "M en teclado tiene que ser MAPA, abre el mapa directamente en pausa; la musica a otra tecla"):
    // [N] pasa a la pista siguiente y [M] abre (o cierra) el MAPA de la pausa
    if (!e.repeat && e.code === 'KeyN') a.trackNext();
    if (!e.repeat && e.code === 'KeyM' && a.mapaTecla) a.mapaTecla();
    // EL SECUNDARIO, en el pasillo: 1 los TANQUES, 2 la BOMBA (las chafitas son APOYO y salen con [H], 18/11)
    const nSec = /^Digit([12])$/.exec(e.code);   // (el numpad es la cruceta: 22/11)
    if (!e.repeat && nSec && S.state === 'play') a.elegirSecundaria(+nSec[1]);
    if (!e.repeat && e.code === 'Digit4') a.tempoToggle();   // MOMENTUM: camara lenta (pasillo)
    if (!e.repeat && e.code === 'KeyP') a.cambioPiloto();   // CAMBIO DE PILOTO (solo con la mecanica prendida: lo decide game.js)
    // 25/9: el 6 al 0 pasaron a ser el PACK DE SEÑALES, y los poderes se corrieron un lugar —
    // RASANTE del 6 al 5, la CHANCHA del 5 al 3, y SOLTAR TANQUES del 3 a la [B].
    // LA CHANCHA, el reabastecedor: la [J] desde el 9/10 (el 3 elige las chafitas). En el ARENA el 3
    // sigue siendo su poder del modo —el reparto de energia, que pasa por la misma accion—.
    if (!e.repeat && e.code === 'KeyJ') a.chanchaCall();
    if (!e.repeat && e.code === 'Digit3') a.chanchaCall();   // (22/11: el 3 es la cruceta ► de respaldo, tambien en vuelo)
    if (e.code === 'KeyB') inp.tanq = true;   // SOLTAR TANQUES: mantener apunta, soltar tira (game.js, 27/9)
    // LAS CHAPITAS [H] (8/10, systems/chapitas.js): el chaff. Al lado de la [G] —el freno, la cobra—
    // porque el chaff iba EN EL FRENO AERODINAMICO; tecla propia porque soltarlo no es frenar a fondo.
    if (e.code === 'KeyH' && !e.repeat && S.state === 'play') a.chapitas();
    // (2/12, el autor) el 5 = EL TOQUE DEL RASANTE, como R1/RB en el mando: acertar la aguja en el azul (systems/aguante.js).
    // Antes cortaba el poder; ahora eso queda solo en el mando (L3)
    if (e.code === 'Digit5' && S.state === 'play') { inp.ras = true; if (!e.repeat) inp.rasN++; }
    // EL PACK DE SEÑALES (data/senales.js): 6, 7, 8, 9 y 0
    if (!e.repeat) { const m = /^Digit([06789])$/.exec(e.code); if (m) a.senal(m[1]); }
  });
  /** [Z] = EL FRENO; con la mira puesta, suelta lo elegido (como □ / X en el mando). Lo que es se decide al apretar. */
  function teclaFreno(rep) {
    if (!gat.freno) {
      const mira = S.state === 'play' && !!inp.apunta;
      if (mira && rep) return;
      gat.freno = mira ? 'sec' : 'freno';
      if (mira) secundarioAbajo(false);
    }
    if (gat.freno === 'freno') inp.brake = 1;
  }
  /** LO DEMAS DE LA MANO IZQUIERDA (24/12), igual con la derecha en las flechas o en el mouse. Q E rolan (KEYMAP_LIBRE), ESPACIO es el
   *  gatillo y SHIFT la poscombustion; aca va el resto. */
  function teclasNuevas(e) {
    const c = e.code;
    if (GAS_TECLA[c]) { gasTec[GAS_TECLA[c]] = true; gasTeclado(); if (!e.repeat) flags.anyPress = true; e.preventDefault(); }
    if (e.repeat) return;
    if (c === 'KeyX') a.tempoToggle();
    if (c === 'KeyC' && S.state === 'play') a.chapitas();
    if (c === 'KeyG' && a.radarToggle) a.radarToggle();
    if (c === 'KeyV' && S.state === 'play') { inp.ras = true; inp.rasN++; }
    if (c === 'KeyY' && S.state === 'play' && a.aLaBaseTodos && (!a.hayBase || a.hayBase())) a.aLaBaseTodos();   // ([T], el que vuela: arriba, con el tren)
  }
  addEventListener('keyup', e0 => {
    const era = tecAbajo.get(e0.code), e = era === undefined ? e0 : comoTecla(e0, era); tecAbajo.delete(e0.code);
    if (eyecTec.delete(e.code)) flags.tecEyect = eyecPar();
    if (GAS_TECLA[e.code] && gasTec[GAS_TECLA[e.code]]) { gasTec[GAS_TECLA[e.code]] = false; gasTeclado(); }
    readCaps(e);
    // (la ruedita no tiene keyup: su suelta va en el pointerup)
    if (KEYMAP[e.code] !== undefined) inp[vyField(KEYMAP[e.code])] = 0;
    // las FLECHAS se sueltan en SUS DOS VIDAS. Si la mira cambia con la tecla apretada, el keyup
    // llegaria con la otra vida activa y el campo viejo quedaria clavado en 1 — el avion doblando solo.
    if (ARROW_FLY[e.code]) { inp[ARROW_FLY[e.code]] = 0; inp[ARROW_STICK[e.code]] = 0; inp[vyField(ARROW_FLY[e.code])] = 0; inp[vyField(ARROW_STICK[e.code])] = 0; }   // (24/12: y con el EJE X invertido, el campo que escribio de verdad)
    // …y A/D tambien sueltan su giro de ALT
    if (e.code === 'KeyA') inp.rollL = 0;
    if (e.code === 'KeyD') inp.rollR = 0;
    // LOS VERTICALES SE SUELTAN LOS DOS, por la misma razon que las flechas: si el eje se invierte
    // (△) con la tecla apretada, el keydown escribio un campo y el keyup limpiaria el otro.
    if (KEYMAP[e.code] === 'u' || KEYMAP[e.code] === 'd') { inp.u = 0; inp.d = 0; }
    if (e.code === 'Space' || e.code === 'KeyK' || (e.code === 'KeyX' && !nuevo())) gatilloArriba('tec');   // (soltar la concentracion, [X], no corta el cañon)
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || (e.code === 'KeyC' && !nuevo())) inp.turbo = false;
    if (e.code === 'KeyZ' && gat.freno) { if (gat.freno === 'sec') secundarioArriba(); else inp.brake = 0; gat.freno = null; }
    if (e.code === 'KeyZ' || e.code === 'Tab') { inp.msl = false; if (flags.zTanq) { flags.zTanq = false; inp.tanq = false; } }
    if (e.code === 'KeyB') inp.tanq = false;
    if (e.code === 'Digit5' || e.code === 'KeyV') inp.ras = false;
    if (e.code === 'KeyG' || e.code === 'Numpad4') inp.brake = 0;
    // EL RADAR SE SOSTIENE (23/11, el autor: "que el radar sea activable mientras se presiona la tecla, si se suelta se
    // desactiva"): soltar F / Y lo apaga
    if ((e.code === 'KeyG' || (!nuevo() && (e.code === 'KeyF' || e.code === 'KeyY'))) && a.radarSoltar) a.radarSoltar();
    if (e.code === 'ArrowDown') { inp.apunta = !!(ratonPrev & 2); inp.miraBaja = false; }
    if (e.code === 'ShiftLeft') inp.mant = 0;
    if (e.code === 'KeyQ' && !nuevo()) secundarioArriba();
    if (KEYMAP_LIBRE[e.code]) { inp[KEYMAP_LIBRE[e.code]] = 0; inp[vyField(KEYMAP_LIBRE[e.code])] = 0; }   // (con mouse Q/E rolan: se sueltan)
    if (e.code === 'KeyR') inp.rise = 0; if (e.code === 'KeyF') inp.sink = 0;      // (la camara libre de DEV)
    if (esR3(e.code)) { secundarioArriba(); if (flags.r3Fire) { flags.r3Fire = false; inp.fire = false; } if (flags.r3Tanq) { flags.r3Tanq = false; inp.tanq = false; } }
  });

  // tactil: arrastre a la izquierda = volar; derecha arriba = fuego; derecha abajo = turbo
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); cv.focus(); audio(); flags.anyPress = true;
    if (e.pointerType === 'mouse' && !ratonVale()) ratonPrev = e.buttons || 0;   // (el clic del menu no puede llegar al vuelo como un disparo)
    const p = canvasPos(e);
    if (S.state === 'title') { a.startTitle(); return; }                 // PORTADA: cualquier tap
    // EL MAPA DE LAS ISLAS (pausa): click izquierdo = marcar el objetivo; derecho o RUEDITA = ir ahi (teletransporte)
    if (a.mapaAbierto && a.mapaAbierto()) { a.mapaClick(p.x, p.y, e.button); return; }
    // se pasa la Y CRUDA: la fila la resuelve game.js con la geometria real del menu
    if (S.state === 'modeselect') { a.modeSelect(p.y, p.x); return; }
    if (S.state === 'dead' || S.state === 'reintentar') { a.retryPuntero(p.x, p.y, true); return; }   // (REINTENTAR SI / NO)
    if (S.state === 'album') { a.albumToque(p.x, p.y, true); return; }   // (el ALBUM: la figurita o la pestaña)
    if (S.state === 'estadisticas') { a.estadToque(p.x, p.y, true); return; }   // (las ESTADISTICAS: la pestaña)
    if (S.state === 'ranking') { a.rankToque(p.x, p.y); return; }        // (…y su RANKING: la pestaña, la mision o el avion)
    if (S.state === 'gracias') { a.graciasBack(); return; }              // (AGRADECIMIENTOS: un clic vuelve)
    if (a.cartasPuntero && a.cartasPuntero(p.x, p.y, true)) return;      // (22/12) las CARTAS: VER CARTAS, el banco y la tienda
    if (a.optPuntero && a.optPuntero(p.x, p.y, true)) return;            // (8/12) OPCIONES (y las de la pausa)
    if (S.state === 'menu') {
      if (p.x < W * 0.28) a.planeNav(-1);
      else if (p.x > W * 0.72) a.planeNav(1);
      else flags.startReq = true;
      return;
    }
    // PC (mouse): click izq = canon sostenido, click der = misil — en juego y momentum
    if (e.pointerType === 'mouse' && (S.state === 'play' || S.state === 'momentum' || S.state === 'arena')) {
      // en el PASILLO el derecho es LA MIRA: mantenido apunta, y con el puesto el izquierdo suelta (`ratonBotones`)
      autoMouse(true); ratonBotones(e.buttons || [1, 4, 2][e.button] || 0, ratonVale());
      return;
    }
    if (p.x < W * 0.62) { steerPtr = e.pointerId; pointer.steer = p; }
    else {
      const z = p.y < H / 2 ? 'fire' : 'turbo';
      zonePtr.set(e.pointerId, z); inp[z] = true;
    }
  });
  // EL MOUSE SE ESCONDE SI NO SE USA (2/12, el autor: "ocultar el mouse si no se esta usando dentro del juego"): MOUSE_OCULTO_S
  // segundos quieto —o una tecla— y desaparece; moverlo lo trae. Una clase en el body (styles.css `.sin-mouse`)
  { const MOUSE_OCULTO_S = 2; let reloj = 0;
    const esconder = () => document.body && document.body.classList.add('sin-mouse');
    document.addEventListener('mousemove', () => { document.body.classList.remove('sin-mouse'); clearTimeout(reloj); reloj = setTimeout(esconder, MOUSE_OCULTO_S * 1000); });
    document.addEventListener('keydown', () => { clearTimeout(reloj); esconder(); });
    reloj = setTimeout(esconder, MOUSE_OCULTO_S * 1000); }
  // (2/12) el MOUSE tambien cuenta como "teclado" para la deteccion automatica: un click (no el movimiento, que tiembla)
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') usa('teclado'); });
  cv.addEventListener('pointermove', e => {
    // OJO: NO se llama a readCaps aca. Los eventos de puntero no traen el estado de CAPS LOCK, asi
    // que preguntarselo daba siempre "apagada" y la mira se daba vuelta en cada movimiento del
    // mouse. Ver el comentario de readCaps.
    // Con la mira FIJA, mouse.x/y se queda donde la solto: es el ancla contra la que se mide
    // MIRA_SUELTA, asi un movimiento lento (muchos eventos chicos) tambien la suelta.
    if (e.pointerType === 'mouse') {
      if ((e.buttons || 0) !== ratonPrev) ratonBotones(e.buttons || 0, ratonVale());
      const p = canvasPos(e);
      puntero.x = p.x; puntero.y = p.y; puntero.t = performance.now();
      if (a.mapaAbierto && a.mapaAbierto()) a.mapaHover(p.x, p.y);
      if (S.state === 'album') a.albumToque(p.x, p.y, false);   // (el ALBUM: pasar por encima la marca y la da por vista)
      if (a.cartasPuntero) a.cartasPuntero(p.x, p.y, false);               // (22/12) las CARTAS: en VER CARTAS, pasar por encima la elige
      if (a.optPuntero) a.optPuntero(p.x, p.y, false);                     // (8/12) OPCIONES: pasar por encima marca la fila
      if (S.state === 'dead' || S.state === 'reintentar') a.retryPuntero(p.x, p.y, false);   // (REINTENTAR: pasar por encima marca)
      if (mouse.on || Math.hypot(p.x - mouse.x, p.y - mouse.y) >= MIRA_SUELTA) {
        // (21/11, el autor: "la mira del mouse no vuelve al centro despues de no tocarlo X segundos"): con la mira
        // suelta, CUALQUIER pointermove reiniciaba el reloj — y el temblor del panel tactil o de un mouse apoyado
        // larga eventos de medio pixel sin parar, asi que nunca volvia. Ahora el reloj se reinicia solo si se movio
        // de verdad (MIRA_SUELTA desde la ultima vez que conto)
        if (!mouse.on || Math.hypot(p.x - miraAncla.x, p.y - miraAncla.y) >= MIRA_SUELTA) { miraAncla.x = p.x; miraAncla.y = p.y; miraActiva(); }
        autoMouse(true);   // (23/11: mover el mouse en vuelo pasa a la configuracion con mouse)
        mouse.x = p.x; mouse.y = p.y; mouse.on = true;
      }
    }
    if (e.pointerId === steerPtr) pointer.steer = canvasPos(e);
  });
  // LA RUEDITA pasa de un SECUNDARIO al siguiente (9/10). Un TOQUE por muesca: el panel tactil larga
  // decenas de eventos chicos por gesto, asi que se junta el desplazamiento hasta RUEDA_PASO y despues
  // se espera RUEDA_ESPERA ms antes de aceptar otro.
  let rueda = 0, ruedaT = 0;
  cv.addEventListener('wheel', e => {
    if (a.ctrlRueda && a.ctrlRueda(e.deltaY)) { e.preventDefault(); return; }
    if (a.optRueda && a.optRueda(e.deltaY)) { e.preventDefault(); return; }
    if (S.state !== 'play') return;
    e.preventDefault();
    if (padInfo.raton === false) return;
    const ahora = performance.now();
    if (nuevo()) {   // LA RUEDITA ES LA POTENCIA (24/12; antes con SHIFT, que ahora es la poscombustion)
      if (a.isPaused() || (a.isDlgPausa && a.isDlgPausa())) return;
      const dy = e.deltaY || e.deltaX;   // (con SHIFT apretado puede llegar de costado)
      if (!dy) return;
      const pide = Math.min(1, Math.abs(dy) * (e.deltaMode === 1 ? 33 : 1) / 100) * RUEDA_GAS.MUESCA;
      const paso = ahora - ruedaT > RUEDA_GAS.PAUSA_MS ? Math.max(RUEDA_GAS.MINIMO, pide) : pide;
      ruedaT = ahora;
      inp.gasRueda = Math.max(-RUEDA_GAS.TOPE, Math.min(RUEDA_GAS.TOPE, inp.gasRueda + Math.sign(dy) * RUEDA_SIGNO * paso));
      return;
    }
    rueda += e.deltaY;
    if (Math.abs(rueda) >= RUEDA_PASO && ahora - ruedaT > RUEDA_ESPERA) {
      a.secundariaPaso(rueda > 0 ? 1 : -1); rueda = 0; ruedaT = ahora;
    }
  }, { passive: false });
  cv.addEventListener('contextmenu', e => e.preventDefault());          // click derecho = misil, sin menu
  function ptrEnd(e) {
    if (e.pointerId === steerPtr) { steerPtr = null; pointer.steer = null; }
    if (e.pointerType === 'mouse') ratonBotones(e.type === 'pointercancel' ? 0 : e.buttons || 0, false);
    const z = zonePtr.get(e.pointerId);
    if (z) { zonePtr.delete(e.pointerId); if (![...zonePtr.values()].includes(z)) inp[z] = false; }
  }
  cv.addEventListener('pointerup', ptrEnd);
  cv.addEventListener('pointercancel', ptrEnd);

  // ---------- JOYSTICK (USB / Bluetooth, Gamepad API mapeo estandar, botones estilo PlayStation) ----------
  // Se puede JUGAR entero con el joystick. Mapeo (botones estilo PlayStation; ✕=0 ◯=1 □=2 △=3):
  //   Stick izq izq/der          esquivar
  //   Stick izq VERTICAL         throttle: ARRIBA sube (gas) · ABAJO baja (picada)
  //   Stick der HORIZONTAL       GIRO LIBRE del horizonte (= [Q]/[E]); analogico
  //   Stick der VERTICAL         PANEO DE CAMARA arriba/abajo (= [R]/[F]); analogico
  //   R1 (5)                     METRALLETA        L1 (4)             MISIL
  //   gatillo (7)                turbo             △ Triangle (3)     invertir el EJE Y (todo el juego)
  //   ✕ Cross (0)                metralleta tambien (y OK / avanzar en menus)
  //   □ Square (2)               misil tambien     ◯ Circle (1)       atras (volver)
  //   L2 (6)                     freno (arena y pasada)
  //   cruceta ↑ (12)             el poder del recurso: energia (arena) · LA CHANCHA (pasillo)
  //   SELECT (8)                 MOMENTUM (camara lenta, pasillo)
  //   cruceta ↓ (13)             camara: cabina ↔ tercera persona (= [V])
  //   R3 (11)                    la bomba (con la mira)   cruceta ←/→   esquivar (y navegar menus)
  //
  // EN LA PASADA el mando NO cambia de significado, y es a proposito: L1/□ —el boton del misil—
  // SUELTA LA RISTRA DE BOMBAS. Es el mismo campo (`inp.msl`) que lee el pasillo para el misil, asi
  // que "el otro indice tira lo pesado" vale en los tres modos y no hay una mano nueva que aprender.
  //
  // R1/L1 son las ARMAS porque es donde estan en cualquier juego de vuelo: el indice dispara y el
  // otro indice suelta el misil, sin soltar los pulgares de los sticks. ✕ y □ quedan como alias —
  // ✕ ya era el boton de OK, sacarle el cañon obligaria a re-aprender la mano entera.
  //
  // Con mando la MIRA es SIEMPRE FIJA: no hay con que moverla, y es a proposito. Fija/movil se
  // elige en OPCIONES (cfg.aim) y en teclado lo alterna CAPS LOCK.
  //
  // El vuelo se ESCRIBE en `inp` solo mientras el pad lo pisa (setPad limpia al soltar), asi
  // convive con el teclado sin pisarlo. La navegacion de menus y las acciones (tonel, camara,
  // pista) van por FLANCO (una pulsacion = una accion), igual que el teclado.
  const axDz = () => cfg.zonaMuerta || 0.35;  // zona muerta de los sticks (vuelo/menus) — OPCIONES → ZONA MUERTA (6/12)
  const padHeld = { l: 0, r: 0, u: 0, d: 0, fire: false, turbo: false, msl: false, rollAx: 0, camAx: 0, rbMira: false, rbCancel: false, rbPulso: 0, ruedaT: null, ruedaAbre: false };
  const RUEDA_ABRE_MS = 160;   // la rueda del secundario: soltar antes de esto es un toque, y no elige nada (25/12; antes rotaba uno)
  const rPrev = { L: 0, R: 0, U: 0, D: 0 };    // stick DERECHO: flanco de cada direccion (EL PULSO)
  let derSuelto = true;   // (24/12) falso desde que se aprieta R3 en REGULADOR hasta que, ya sin R3, el stick der. vuelve al centro
  const toqueIzq = crearToqueStick(), toqueDer = crearToqueStick();   // los toques de combo de cada stick (23/12, core/toque_stick.js)
  const toqueCruz = crearToqueGas(), pareja = crearPareja(); let rolX = null, rolRT = null;   // (24/12: que es cada boton, decidido al apretarlo)
  const traduce = crearTraductor(), graba = crearGrabador(); let mioPrev = null;
  let btnPrev = [];                            // estado previo de botones (flanco)
  let padLast = performance.now();             // para el dt del movimiento fluido de la mira
  let capsPrev = null;
  // EL RELOJ DE MIRA_QUIETA (ver pointermove). DISPARAR TAMBIEN LA SOSTIENE (18/10, el autor: "si se
  // dispara se mantiene; apenas deja de disparar y se deja de mover, se cuentan 5 segundos y vuelve"):
  // mientras la mira esta suelta, un vistazo cada 100 ms — con el gatillo apretado (teclado, mouse o
  // mando: todos terminan en `inp.fire`) el reloj vuelve a cero; quieta Y sin disparar MIRA_QUIETA, vuelve.
  let miraUlt = 0, miraVigia = 0;
  function miraActiva() {
    miraUlt = performance.now();
    if (miraVigia) return;
    miraVigia = setInterval(() => {
      if (inp.fire) miraUlt = performance.now();
      // (21/11, el autor: "la mira sigue sin volver al centro cuando se deja de mover unos 5 s"): vuelve TAMBIEN con la
      // mira MOVIL (CAPS LOCK / OPCIONES) — antes ahi no volvia nunca, y CAPS prendido sin querer la dejaba suelta
      if (!mouse.on) { clearInterval(miraVigia); miraVigia = 0; return; }
      if (performance.now() - miraUlt >= MIRA_QUIETA) { mouse.on = false; clearInterval(miraVigia); miraVigia = 0; }
    }, 100);
  }
  const nav = { u: false, d: false, l: false, r: false };   // navegacion previa (cruceta+stick)

  // CAPS LOCK gobierna la mira: activa = MOVIL (la mueve el mouse), inactiva = FIJA.
  //
  // DOS REGLAS, Y LAS DOS SON CICATRICES:
  //
  // 1. SOLO SE LEE DE EVENTOS DE TECLADO. Los de puntero NO traen el modificador — medido: con
  //    CAPS activa, keydown reporta true y pointermove reporta false. Leyendolo de los dos, cada
  //    vez que la fuente alternaba parecia un cambio de CAPS: moviendo el mouse mientras volas
  //    (que es todo el tiempo) la mira se daba vuelta en CADA evento y el cartel salia sin parar.
  //
  // 2. SE APLICA EL ESTADO, NO UN TOGGLE. Antes esto invertia cfg.aim en cada flanco, asi que el
  //    valor podia quedar al reves del que dice la luz de la tecla y ya no habia forma de saber
  //    que iba a hacer la proxima pulsacion. Ahora CAPS *es* el modo: prendida movil, apagada
  //    fija. Es auto-corrector — no puede desincronizarse.
  //
  // Que se aplique solo cuando CAMBIA es lo que deja convivir a OPCIONES: entre cambios de CAPS,
  // el valor lo manda la fila de OPCIONES, y las dos vias escriben el mismo cfg.aim.
  function readCaps(e) {
    if (!e.getModifierState) return;
    const now = e.getModifierState('CapsLock');
    const want = now ? 1 : 0;
    // apagar CAPS la devuelve a fija YA; prendida, la suelta el proximo movimiento del mouse.
    // (Antes se apagaba en CADA tecla con la mira fija — ahora eso mataria la mira suelta por mouse.)
    if (capsPrev !== null && now !== capsPrev && cfg.aim !== want) { cfg.aim = want; if (!want) mouse.on = false; a.aimChanged(cfg.aim); }
    capsPrev = now;
  }

  // escribe un control de vuelo del pad en `inp`, y lo LIMPIA al soltar — sin pisar al teclado
  function setPad(f, v) { if (f === 'ras' && v && !padHeld[f]) inp.rasN++; if (v || padHeld[f]) inp[f] = v; padHeld[f] = v; }
  let padSec = null;   // el secundario que tomo L1 al apretarse (ver abajo)
  const ejesPrev = [];   // que ejes pasaban la mitad en el cuadro anterior
  let padUlt = null;   // el index del ultimo mando tocado (HOTAS + joystick a la vez)

  // CON EL LIMITE DE FPS (22/12, core/limite_fps.js) el mando se lee una vez por cuadro JUGADO: un toque que dura una sola lectura
  // caeria en un cuadro salteado y se perderia. Lo que se aprieta en el medio queda anotado y entra en la lectura que sigue.
  let jugadoAntes = -1; const enElMedio = [];
  function pollGamepad() {
    if (limiteFps.activo() && limiteFps.jugados() === jugadoAntes) {
      for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g && g.connected) g.buttons.forEach((b, i) => { if (b.pressed) (enElMedio[g.index] || (enElMedio[g.index] = {}))[i] = true; });
      requestAnimationFrame(pollGamepad); return;
    }
    jugadoAntes = limiteFps.jugados();
    const medio = enElMedio.splice(0);
    const pads = navigator.getGamepads ? [...navigator.getGamepads()] : [];
    // SE PREFIERE EL DE MAPEO ESTANDAR. Todos los indices de abajo (0=✕/A, 5=R1/RB, 12-15 cruceta,
    // ejes 0-3) son los del mapeo `standard`; un mando que reporte `mapping: ''` los tiene en otro
    // orden y volaria cualquier cosa. Si hay dos conectados —pasa con un adaptador o un mando
    // fantasma— el estandar gana. Si NO hay ninguno estandar se usa el que haya: es mejor que nada,
    // y el jugador lo va a notar enseguida.
    const conectados = pads.filter(g => g && g.connected);
    // (9/12, HOTAS) con el HOTAS Y un mando enchufados manda EL ULTIMO QUE SE TOCO (en el HOTAS solo cuentan botones y
    // stick: la palanca queda fuera del centro todo el tiempo)
    for (const g of conectados) if (g.buttons.some(x => x.pressed) || [0, 1].some(i => Math.abs(g.axes[i] || 0) > 0.5)) padUlt = g.index;
    const crudo = conectados.find(g => g.index === padUlt) || conectados.find(esHotas)
      || conectados.find(g => g.mapping === 'standard') || conectados[0];
    padInfo.hotas = esHotas(crudo);
    const gp = padInfo.hotas ? hotasComoPad(crudo, JUEGO_ST.includes(S.state) && !(a.isPaused && a.isPaused())
      && !(a.isDlgPausa && a.isDlgPausa()) && !(a.isCharla && a.isCharla())) : crudo;
    padInfo.conectado = !!gp;
    if (!gp) { inp.flojoU = inp.flojoD = 0; btnPrev = []; padLast = performance.now(); requestAnimationFrame(pollGamepad); return; }
    readPadKind(gp);
    const now = performance.now();
    const dt = Math.min(0.05, (now - padLast) / 1000);   // para el movimiento fluido de la mira
    padLast = now;

    const anotado = (!padInfo.hotas && medio[gp.index]) || {};   // (el HOTAS va traducido: sus botones tienen otros numeros)
    const pressed = gp.buttons.map((b, i) => b.pressed || !!anotado[i]);
    // EL ARRANQUE DEL FICHIN (render/arranque.js) se queda con el mando mientras corre: el boton que
    // dice "continuar" no puede llegar tambien a la portada. Se anota como ya visto, asi soltarlo
    // despues no es un flanco nuevo.
    if (a.bloqueado && a.bloqueado()) { btnPrev = pressed; requestAnimationFrame(pollGamepad); return; }
    // MI CONFIGURACION (24/12): grabando un boton en CONTROLES, el mando es solo para eso; volando, lo apretado se traduce (core/mando_mio.js)
    if (mio.graba) {
      const r = graba.lee(pressed); if (r) { mio.graba = false; mio.vivos = []; if (a.mioGrabado) a.mioGrabado(mio.sel, r === 'fijo' ? null : r, r === 'fijo' ? null : asigna(mio.sel, r)); }
      btnPrev = pressed; requestAnimationFrame(pollGamepad); return;
    }
    if (!mio.graba) graba.empieza();
    const propio = mandoMio() && nuevo() && !(a.isPaused && a.isPaused()) && !(a.isDlgPausa && a.isDlgPausa()) && !(a.isCharla && a.isCharla());
    if (!propio) traduce.limpia();
    const act = propio ? traduce.lee(pressed, now / 1000) : pressed, actPrev = propio ? mioPrev || act : btnPrev;   // (al volver de la pausa, lo ya apretado no es un toque)
    if (propio) act[9] = pressed[9];
    mioPrev = propio ? act : null;
    const down = i => act[i];
    // L1+R1: la eyeccion. (24/12) VOLANDO tienen que ser de verdad una pareja (core/mandos.js crearPareja): LB se mantiene (la poscombustion) y
    // RB se toca (la concentracion), y no puede eyectar por usar las dos. Fuera del vuelo —el arrastre, 5/12— alcanza con las dos
    const juntos = pareja(!!pressed[4], !!pressed[5], now / 1000);
    flags.padEyectTodo = S.state === 'play' && nuevo() && mandoNuevo() ? juntos : !!(pressed[4] && pressed[5]);
    const hit = i => act[i] && !actPrev[i];                 // flanco de subida
    const ax = i => { const v = gp.axes[i] || 0; return Math.abs(v) < axDz() ? 0 : v; };
    // (16/12) lo que tiene apretado el jugador en el stick derecho, para que el glifo de la consigna lo muestre (render/glifos.js gestoR)
    padInfo.r3 = !!pressed[11]; padInfo.ry = ax(3); padInfo.rx = ax(2);
    // primera pulsacion del pad: DESBLOQUEA el audio (el navegador no lo hace con el gamepad, solo
    // con teclado/mouse/tactil → sin esto, jugando SOLO con joystick no sonaba la metralla ni la musica)
    if (pressed.some((p, i) => p && !btnPrev[i])) audio();
    // el ultimo mando tocado decide que glifos se muestran (padActivo)
    // (24/12: un eje cuenta cuando CRUZA la mitad, no mientras se queda ahi: un stick con deriva, o la palanca del HOTAS, no le ganan al teclado)
    let mueve = false; for (let i = 0; i < gp.axes.length; i++) { const on = Math.abs(gp.axes[i]) > 0.5; if (on && !ejesPrev[i]) mueve = true; ejesPrev[i] = on; }
    if (mueve || pressed.some(p => p)) usa('pad');
    // ✕ ACEPTA, ◯ VUELVE (18/11, el autor: "en los menues y demas, aceptar tiene que ser la X de PlayStation, y
    // atras o NO el circulo"). Las pantallas que avanzan con "cualquier tecla" (historia, derribo, recuento,
    // victoria) solo avanzan con ✕ o START; ◯ es VOLVER — en un dialogo, la linea anterior (como la flecha
    // izquierda del teclado). En vuelo ◯ son las chafitas: ahi no pide volver.
    if (hit(0) || hit(9)) flags.anyPress = true;
    if (hit(1) && S.state !== 'play') flags.backReq = true;

    // musica (en cualquier pantalla)… salvo L3 EN VUELO, que es SOLTAR TANQUES (PLAN_NAFTA_ALCANCE N5,
    // ver abajo): el mando no tiene un boton libre, y en pleno vuelo soltar es la decision que
    // importa. Afuera del vuelo L3 sigue siendo la pista anterior.
    // R3 HACE LO MISMO CON EL CAMBIO DE PILOTO (26/9): en vuelo y con la mecanica prendida, cambia de
    // piloto —el mando sigue sin botones libres, y es la misma familia: el clic del stick en vuelo es
    // una decision de vuelo—; afuera, o con la mecanica apagada, la pista siguiente como siempre.
    // (21/11, el autor: "el R3 no tiene que cambiar de musica, el R3 tira la bomba"): L3 y R3 ya NO cambian la pista en
    // ninguna pantalla —fuera de 'play' (la pausa, el despegue, las islas) se colaba—. La pista se cambia en la pausa.
    // (en vuelo R3 es LA BOMBA desde el 18/11 —ver el stick derecho— y el cambio de piloto paso a la cruceta ▼)

    // QUE ESTADOS SON "JUGAR". Cada climax nuevo tiene que entrar aca o el mando deja de volar al
    // llegar: el `else` de abajo SUELTA todos los ejes (es la rama de menus). La PASADA se agrego
    // por eso — se entra sin corte desde el pasillo y el joystick se quedaba muerto en el aire.
    // EL PULSO ESTA EN LA LISTA aunque no se vuele: es la rama donde el mando LEE los sticks, y la
    // prueba se teclea con ellos. Estando afuera caia en el `else` (menus), que suelta todos los
    // ejes — con lo cual el unico climax que no se podia jugar con joystick era justo el que ES
    // teclear. Que escriba `inp.u` de paso no molesta a nadie: en `pulso` no hay vuelo que leerlo.
    // LA APROXIMACION FINAL tambien (18/11): estaba afuera, y con el mando el aterrizaje no se podia volar —
    // los ejes se soltaban y el avion bajaba solo, sin gas ni tren.
    const inGame = S.state === 'play' || S.state === 'takeoff' || S.state === 'momentum'
      || S.state === 'arena' || S.state === 'pasada' || S.state === 'pulso' || S.state === 'landing';
    // PAUSA con el mando: Start (9) la abre en juego; abierta, la cruceta/stick navegan,
    // ✕ confirma, ◯ vuelve y Start reanuda. El vuelo se SUELTA (setPad 0) para que al reanudar
    // no quede un eje clavado del frame anterior.
    // PAUSA DE DIALOGO con el mando: ✕ / ◯ / Start aceptan, y el vuelo se SUELTA igual que en la
    // pausa — si no, al reanudar queda un eje clavado del cuadro en que se congelo.
    if (inGame && a.isDlgPausa && a.isDlgPausa() && !a.isPaused()) {
      for (const f of ['l', 'r', 'u', 'd', 'fire', 'turbo', 'msl', 'brake', 'mant', 'gasAx', 'gasUp', 'gasDn', 'rollAx', 'camAx', 'apunta', 'miraBaja']) setPad(f, 0);
      // ✕ acepta la linea; START PAUSA (18/11) — antes la aceptaba, y en el tutorial (casi todo dialogo) START
      // no pausaba nunca. ◯ no acepta: es volver.
      if (hit(0)) a.dlgAceptar();
      // (29/11) la lamina del tutorial: ◯ / B vuelve al paso anterior, y el ▢ / X tambien avanza
      if (a.dlgPuedeVolver && a.dlgPuedeVolver()) { if (hit(1)) a.dlgVolver(); else if (hit(2)) a.dlgAceptar(); }
      if (hit(9)) a.pauseToggle();
      btnPrev = pressed;
      requestAnimationFrame(pollGamepad);
      return;
    }
    // la CHARLA EN VUELO con el mando: los mismos botones completan y pasan de linea
    if (inGame && a.isCharla && a.isCharla()) {
      for (const f of ['l', 'r', 'u', 'd', 'fire', 'turbo', 'msl', 'brake', 'mant', 'gasAx', 'gasUp', 'gasDn', 'rollAx', 'camAx', 'apunta', 'miraBaja']) setPad(f, 0);
      if (hit(0) || hit(1) || hit(9)) a.charlaTecla();
      btnPrev = pressed;
      requestAnimationFrame(pollGamepad);
      return;
    }
    if (inGame && a.isPaused()) {
      for (const f of ['l', 'r', 'u', 'd', 'fire', 'turbo', 'msl', 'brake', 'mant', 'gasAx', 'gasUp', 'gasDn', 'rollAx', 'camAx', 'apunta', 'miraBaja']) setPad(f, 0);
      // EL MAPA DE LAS ISLAS con el mando: el stick mueve el cursor de corrido, ✕ marca,
      // △ va ahi, ▢ borra la marca, L1/R1 y la cruceta (25/12) saltan de punto
      if (a.mapaAbierto && a.mapaAbierto()) {
        const sx = ax(0), sy = ax(1), z = 0.18, vel = 0.35 / 60;
        const fx = Math.abs(sx) > z ? sx * Math.abs(sx) : 0, fy = Math.abs(sy) > z ? sy * Math.abs(sy) : 0;
        if (fx || fy) a.mapaStick(fx * vel * 0.6, fy * vel);
        const nu = down(12), nd = down(13), nl = down(14), nr = down(15);
        if ((nu && !nav.u) || (nl && !nav.l)) a.mapaPunto(-1);
        if ((nd && !nav.d) || (nr && !nav.r)) a.mapaPunto(1);
        if (hit(0)) a.pauseConfirm();
        if (hit(1)) a.pauseBack();
        if (hit(2)) a.mapaBorrar();
        if (hit(3)) a.mapaSaltar();
        if (hit(4)) a.mapaPunto(-1);
        if (hit(5)) a.mapaPunto(1);
        if (hit(9)) a.pauseToggle();
        nav.u = nu; nav.d = nd; nav.l = nl; nav.r = nr;
        btnPrev = pressed;
        requestAnimationFrame(pollGamepad);
        return;
      }
      const nu = down(12) || ax(1) < -0.5, nd = down(13) || ax(1) > 0.5;
      const nl = down(14) || ax(0) < -0.5, nr = down(15) || ax(0) > 0.5;
      if (nu && !nav.u) a.pauseNav(-1);
      if (nd && !nav.d) a.pauseNav(1);
      if (nl && !nav.l) a.pauseLado(-1);
      if (nr && !nav.r) a.pauseLado(1);
      if (hit(0)) a.pauseConfirm();
      if (hit(1)) a.pauseBack();
      if (hit(9)) a.pauseToggle();
      nav.u = nu; nav.d = nd; nav.l = nl; nav.r = nr;
      btnPrev = pressed;
      requestAnimationFrame(pollGamepad);
      return;
    }
    if (inGame && hit(9) && !cfg.devcam) a.pauseToggle();
    if (inGame) {
      const sgX = cfg.invX && S.state !== 'pulso' ? -1 : 1;   // EJE X invertido (6/12)
      const lx = ax(0) * sgX, ly = ax(1);
      // COMBOS con el pad: el FLANCO de cada direccion (stick cruzando la zona muerta, o la
      // cruceta) cuenta como un toque — doble flick del stick = doble tap. Mismo detector.
      // LA CRUCETA IZQ/DER EN EL PASILLO ELIGE EL SECUNDARIO (9/10, como 1/2/3 y la ruedita del
      // teclado): un toque, uno al lado. Ahi deja de esquivar —el stick sigue haciendolo—; en el
      // pulso y en los menus sigue como siempre.
      const enPasillo = S.state === 'play';
      const cl = down(14), cr = down(15);
      if (enPasillo) {
        // (18/11: ◄ queda libre y ► es la Chancha; el secundario rota con ▲ — ver abajo)
        if (cr && !padHeld.secR && !(nuevo() && mandoNuevo())) a.modePower();
      }
      padHeld.secL = cl; padHeld.secR = cr;
      // LA CRUCETA YA NO VUELA (18/11, el autor: "las flechas no tienen que replicar el stick izquierdo — liberar esos
      // botones de direccion"): para moverse esta el stick; la cruceta queda para acciones (arriba: el secundario,
      // la Chancha y la camara). Fuera del pasillo ◄ ► no hacen nada: libres para lo que venga.
      const dl = lx < 0 ? 1 : 0, dr = lx > 0 ? 1 : 0;
      const du = (cfg.invY ? ly > 0 : ly < 0) ? 1 : 0, dd = (cfg.invY ? ly < 0 : ly > 0) ? 1 : 0;
      // (en la carga del Exocet el stick no cuenta: la CRUCETA, como las flechas del teclado — 25/11)
      const soloCruz = S.state === 'pulso' && a.pulsoSoloFlechas && a.pulsoSoloFlechas();
      const teclea = (S.state === 'play' || S.state === 'pulso') && !soloCruz;   // los dos consumen TOQUES
      if (soloCruz) {
        const cz = { u: down(12), d: down(13), l: down(14), r: down(15) };
        for (const k in cz) { if (cz[k] && !padHeld['cz' + k]) a.pulsoTap(k); padHeld['cz' + k] = cz[k]; }
      } else for (const k of ['u', 'd', 'l', 'r']) padHeld['cz' + k] = 1;   // al entrar, una cruceta ya apretada no cuenta
      // (23/12) el toque ya no es el cruce de la zona muerta: hay que ir afuera y volver (core/toque_stick.js). EL PULSO no hace
      // piruetas, se teclea contra reloj: ahi sigue como siempre
      const tq = toqueIzq.lee((gp.axes[0] || 0) * sgX, (gp.axes[1] || 0) * (cfg.invY ? -1 : 1), axDz());
      if (teclea && S.state === 'pulso') {
        if (dl && !padHeld.l) dirTap('l');
        if (dr && !padHeld.r) dirTap('r');
        if (du && !padHeld.u) dirTap('u');
        if (dd && !padHeld.d) dirTap('d');
      } else if (teclea) for (const k of tq) dirTap(k);
      setPad('flojoU', du && !toqueIzq.fuera.u ? 1 : 0);
      setPad('flojoD', dd && !toqueIzq.fuera.d ? 1 : 0);
      // EL FONDO DEL STICK (2/12): hasta STICK_FONDO.DESDE todo igual que siempre; de ahi al tope, un extra (systems/flight.js)
      const fondo = v => Math.sign(v) * Math.max(0, Math.min(1, (Math.abs(v) - STICK_FONDO.DESDE) / (1 - STICK_FONDO.DESDE)));
      setPad('fondoX', S.state === 'play' ? fondo(lx) : 0);
      setPad('fondoY', S.state === 'play' ? fondo(cfg.invY ? ly : -ly) : 0);
      // (9/12, HOTAS) el hat corre la mira mientras se lo mantiene (systems/flight.js, junto al fondo del stick)
      { const h = padInfo.hotas && S.state === 'play' ? hotasVivo.hat : -1;
        setPad('hatX', h < 0 ? 0 : h >= 1 && h <= 3 ? 1 : h >= 5 && h <= 7 ? -1 : 0);
        setPad('hatY', h < 0 ? 0 : h === 7 || h === 0 || h === 1 ? 1 : h >= 3 && h <= 5 ? -1 : 0); }
      // (3/12, el autor: "poner el stick levemente a la izquierda debe ir moviendo de a poco la mira") el stickX no pasa por la
      // zona muerta de AX_DZ (0,35: un toque leve daba 0 y despues saltaba): la suya es MIRA_MANDA.DZ y se reescala desde ahi
      { const v = (gp.axes[0] || 0) * sgX, a = Math.abs(v);
        setPad('stickX', S.state === 'play' && a > MIRA_MANDA.DZ ? Math.sign(v) * (a - MIRA_MANDA.DZ) / (1 - MIRA_MANDA.DZ) : 0); }
      setPad('l', lx < 0 ? 1 : 0);                              // stick izq = esquivar (la cruceta no)
      setPad('r', lx > 0 ? 1 : 0);
      // STICK IZQUIERDO, EJE VERTICAL: ARRIBA SUBE, lo mismo que la W del teclado. `ly < 0` es el
      // stick arriba en el mapeo estandar, y va a 'u' — el mismo campo que escribe la W, asi que
      // las dos entradas no pueden divergir por construccion.
      // Con el stick centrado NO hay gas → el avion cae (mecanica central del juego).
      // cfg.invY lo da vuelta para quien lo prefiera (o para un mando que reporte al reves) — y da
      // vuelta el teclado CON EL, porque es un solo eje: △ lo alterna en vivo y la fila EJE Y lo guarda.
      // △ NO INVIERTE NADA: `throttleInvert` es una funcion vacia en game.js. El comentario que
      // habia aca decia que invertia el eje "y lo GUARDA", y era falso — dos cosas falsas, porque
      // ademas el eje ya no se guarda. Se deja la llamada por si el gancho vuelve a usarse.
      // △ EN VUELO = EL PODER RASANTE, como la [5] (18/11): el boton no hacia nada (throttleInvert esta vacio) y
      // el rasante era de las ultimas acciones solo de teclado. El eje Y se invierte en OPCIONES.
      // (19/11, el autor: "el momentum NO PUEDE ser select" — y △ no hacia nada: RASANTE ya no se lanza a mano, lo
      // dispara la racha, y la tecla solo lo corta). △ = MOMENTUM; el corte de RASANTE pasa a SELECT.
      // (23/11, el autor: "el cañon del trigger de arriba, momentum"): MOMENTUM paso a R1 (RB) y △ (Y) quedo para el RADAR,
      // que dejo libre a □ (X) — ahora SOLTAR SECUNDARIA, como L1 (ver `l1` mas abajo)
      // (28/11, el autor: "cambiar el momentum al L1, o LB, y dejar el RB sin uso por ahora"): MOMENTUM = L1 (LB); R1 (RB)
      // no hace nada en vuelo (solo la eyeccion L1+R1)
      // EL MODO REGULADOR (7/12, el autor: "LT poner ACTIVAR CONCENTRACION"; despues: "que el regulador se maneje con el ARRIBA
      // y ABAJO del stick derecho…"; y al final, 7/12: "volvamos a la configuracion original con el gas en el LT pero la mecanica
      // del regulador: mantener LT y stick derecho arriba o abajo; la bomba RB mantenes y lanzas cuando soltas; cancelar la mira
      // es LT y RB; LT como boton auxiliar; R3 freno"): LT es el AUXILIAR — con el stick der. vertical sube y baja la palanca
      // (`gasAx`, systems/flight.js) y —PARA PROBARLO— eso es tambien el toque del rasante —; RB la bomba (ver `rbMira`
      // abajo); R3 el freno; LB el momentum como siempre. L1+R1 sigue siendo la eyeccion
      // (7/12, despues: "mover el disparo a LT y cambiar el gas a LB"): el AUXILIAR es LB y LT dispara
      // (8/12, el autor: "R3 GAS: arriba sube gas, abajo baja gas, solo SI ESTA R3 mantenido"; "quitamos el gas del lado
      // izquierdo dejando LB libre por ahora"): EL AUXILIAR ES EL R3 — PARA PROBARLO —; el R3 ya no dispara y el LB queda libre
      const reg = regulador(), joy = nuevo() && joyNuevo(), aux = reg && down(11) && !joy;   // (24/12, `joy`: R3 es el selector de armas)
      // LA DISTRIBUCION DEL 24/12 (docs/sistemas/CONTROLES_ANALISIS.md), volando con el REGULADOR:
      // EL JOYSTICK, SEGUNDA VUELTA (24/12, el autor: "la X y el cuadrado son de las teclas mas usadas… X disparo y cuadrado lanzamiento de
      // bomba"; "el freno pertenece al L3"; "ese R3 podria ser el selector de arma secundaria"; la potencia "solo con arriba y abajo" de la
      // cruceta; "cambio de piloto en la flecha derecha"): UN BOTON, UNA COSA — A y RT el cañon, X la bomba (con LT), L3 el freno, R3 + stick
      // der. la rueda. Lo de abajo queda para el HOTAS:
      //   LT la mira · RT el gatillo (cañon; con LT, suelta) · LB poscombustion · RB concentracion · X freno (con LT, suelta) · B chafitas ·
      //   A el toque del rasante · Y radar · cruceta ▲ ▼ potencia, ► el arma, ◄ preparar la eyeccion · SELECT el Hercules
      const nv = nuevo() && mandoNuevo(), enJuego = S.state === 'play', arma = !!(a.eyecArmada && a.eyecArmada());
      const mirando = nv && enJuego && down(6) && !aux && !padHeld.rbCancel;
      if (!down(7)) rolRT = null; else if (!rolRT) rolRT = mirando && !joy ? 'sec' : 'canon';
      if (!down(2)) rolX = null; else if (!rolX) rolX = mirando || joy ? 'sec' : 'freno';
      { const r = toqueCruz.lee(nv && down(12) && !(enJuego && arma), nv && down(13), run.throttle || 0, now / 1000);
        setPad('gasUp', r.sube ? 1 : 0); setPad('gasDn', r.baja ? 1 : 0); if (r.salto) inp.gasRueda = r.salto; }
      // CON R3, EL STICK DER. ES SOLO LA POTENCIA (24/12, el autor: "mientras presionas R3 el eje qe funciona en R es solo arriba y abajo, y no los
      // laterales"): el costado no rola ni pide maniobras, y en diagonal cuenta lo vertical. El HOTAS y EL PULSO, como estaban
      const soloVert = aux && !padInfo.hotas && S.state !== 'pulso';
      // (REGULADOR, 7/12, el autor: "concentracion en X; el disparo en R3 y tambien en LB; el freno al L3"): la concentracion
      // es □ / X; LB y R3 disparan como ✕; L3 frena, y el rasante del L3 pasa a LT + L3
      // (9/12, el autor: "invertir y poner CONCENTRACION en RB y bomba en LB"): RB activa la concentracion; LB es la mira
      // (en REGULADOR) o el toque del rasante (fuera de el) — lo que antes era de RB
      if (hit(5) && (reg || !down(4))) { if (S.state === 'play') a.tempoToggle(); }   // (8/12, el autor: "LB lo dejamos con activar concentracion": en REGULADOR tambien; y "que quede vacia la X por ahora": □ / X no hace nada en vuelo)   // (con R1 apretado, L1 es la eyeccion)
      // (2/12) el toque del rasante fue R1 (RB), despues R3 + stick der.; desde el 9/12 es ▲ o ✕ (abajo)
      // EL TOQUE DEL RASANTE EN EL MANDO (9/12, el autor: "que sea con flechita de cruceta arriba (siempre qe no este con
      // eyeccion preparada) o sino con el boton A"; "en el modo de carga de vuelo perfecto no se dispara con A… dejando
      // solo el disparo en el trigger"): mientras corre la carga (systems/aguante.js `activo`) ▲ o ✕ aciertan la aguja, y ✕
      // deja de disparar (el cañon queda en LT, ver 'fire'). ▲ con la eyeccion preparada sigue siendo EYECTAR
      const enAgu = S.state === 'play' && !!(a.aguActivo && a.aguActivo());
      setPad('ras', enAgu && ((propio ? down(RAS) : down(0)) || (!nv && down(12) && !arma)));   // (24/12: ▲ es la potencia; el toque queda en ✕ / A)
      if (hit(3) && S.state === 'play' && a.radarToggle) a.radarToggle();
      // (y se SOSTIENE: soltar △ / Y lo apaga — 23/11)
      if (!down(3) && padHeld.radar && a.radarSoltar) a.radarSoltar();
      padHeld.radar = down(3);
      // (◯ ya no es la media vuelta del arena: el 3D vuela con los controles del pasillo, y la media
      // vuelta sale con el combo del SPLIT-S, ↑↓↓ — con los sticks, igual que en el teclado)
      // CRUCETA ARRIBA = EL PODER DEL RECURSO DEL MODO: reparto de energia en el arena, LA CHANCHA
      // en el pasillo. Quien decide cual es game.js (`modePower`) — aca no se sabe de modos.
      // SQUADRONS_UPDATE §6 daba la cruceta por ocupada ("es esquive"), pero eso vale para 14/15.
      // ▲ EN EL PASILLO = ROTAR EL SECUNDARIO HACIA ARRIBA (18/11, el autor: "si apretas arriba vas para arriba"): el
      // estante va tanques · bomba · chafitas, y ▲ sube uno, dando la vuelta. ▼ queda como estaba. En el 3D ▲ sigue
      // siendo el poder del modo (el reparto de energia).
      // LA RUEDA DEL SECUNDARIO (8/12, el autor: "si mantenemos apretada la flecha ARRIBA de arma secundaria, mostramos un
      // selector circular con el icono del stick derecho en el medio, que si lo muevo manteniendo la flecha arriba puedo
      // seleccionar el arma secundaria"): ▲ mantenido (o ▲ + mover el stick der.) abre la rueda (game.js `ruedaSec`), el
      // stick der. señala y al soltar ▲ queda lo señalado. Un toque corto de ▲ sigue rotando como antes
      // (9/12, el autor: "cruceta ABAJO = SELECCIONAR ARMA SECUNDARIA: abre la rueda, el stick der. en el medio elige y al
      // soltar ▼ queda"): LA RUEDA PASO DE ▲ A ▼. ▲ es ahora EYECTAR (con la eyeccion preparada con ◄, ver abajo)
      if (enPasillo) {
        const bR = joy ? 11 : nv ? 15 : 13;   // (24/12: la rueda pasa a ►; ▲ ▼ son la potencia)
        if (hit(bR)) { padHeld.ruedaT = performance.now(); padHeld.ruedaAbre = false; }
        if (down(bR) && padHeld.ruedaT != null) {
          const rx0 = ax(2), ry0 = ax(3);
          // (25/12, el autor: "el R3 debe permitir abrir el circulo de selector unicamente; que permita presionarlo y soltarlo rapido y
          // switchear de arma confunde"): se abre apenas se aprieta, y un toque corto la cierra SIN cambiar nada. El HOTAS no tiene
          // stick derecho: señala con el hat (la mira se queda quieta mientras tanto)
          const hx = padInfo.hotas ? inp.hatX : 0, hy = padInfo.hotas ? -inp.hatY : 0;
          if (padInfo.hotas) { setPad('hatX', 0); setPad('hatY', 0); }
          if (performance.now() - padHeld.ruedaT > RUEDA_ABRE_MS) padHeld.ruedaAbre = true;
          if (a.ruedaSec) a.ruedaSec(true, padInfo.hotas ? hx : rx0, padInfo.hotas ? hy : ry0);
        } else if (padHeld.ruedaT != null) {
          if (a.ruedaSec) a.ruedaSec(false, 0, 0, !padHeld.ruedaAbre);
          padHeld.ruedaT = null; padHeld.ruedaAbre = false;
        }
        // ► EL CAMBIO DE PILOTO (24/12): solo si el pulgar no viene de otra flecha (de la potencia a ► hay un milimetro)
        if (joy && hit(15) && !down(12) && !down(13) && !down(14)) a.cambioPiloto();
      } else if (padHeld.ruedaT != null) { if (a.ruedaSec) a.ruedaSec(false, 0, 0, true); padHeld.ruedaT = null; padHeld.ruedaAbre = false; }
      // ▲ = EYECTAR (9/12, el autor: "cruceta IZQUIERDA = PREPARAR EYECCION, ARRIBA = EYECTAR"): solo con la eyeccion
      // preparada (game.js `eyectarPad` devuelve false si no lo estaba); fuera del pasillo sigue siendo el poder del modo
      if (hit(12)) { const ya = S.state === 'play' && a.eyectarPad && a.eyectarPad(); if (!ya && !enPasillo) a.modePower(); }
      // SELECT / BACK / VIEW = LA CAMARA (lo mismo que [V]; 23/11, el autor: "cambiar camara ponerlo en el SELECT del
      // joystick"). En el ARENA y en la PASADA conmuta CABINA ↔ TERCERA PERSONA en vivo.
      if (hit(8)) { if (nv && enJuego) a.modePower(); else a.cycleCamera(); }   // (24/12: el Hercules; la camara tiene una sola vista en vuelo)
      // (CRUCETA ABAJO fue EL CAMBIO DE PILOTO del 18/11 al 9/12: ▼ paso a ser la rueda del secundario y el cambio de piloto
      // quedo sin boton en el mando — en el teclado sigue en NUM 2 / P)
      // L3 = CORTAR RASANTE (el clic del stick que vuela: la salida de emergencia queda bajo el pulgar)
      if (hit(10) && S.state === 'play' && (!reg || aux)) a.rasanteToggle();   // (REGULADOR: R3 + L3; L3 solo es el freno)
      // L3 (CLIC DEL STICK IZQUIERDO) = SOLTAR TANQUES (PLAN_NAFTA_ALCANCE N5), solo en vuelo. L3 era
      // la pista anterior en todas las pantallas (arriba): en 'play' cede, porque el mando no tiene
      // otro boton libre y es la mano que vuela — soltar es una decision de vuelo.
      // (19/11, el autor: "no entiendo por que L3 lanzo algo si no estaba seleccionado… cualquier arma secundaria se
      // lanza igual que una bomba"): L3 YA NO SUELTA LOS TANQUES. Todo secundario sale de la misma forma: se elige
      // con ▲ y se lanza con R3 (o L1), sea bomba, tanques o chafitas.
      // ◯ = LAS CHAPITAS en vuelo (8/10). Era el unico boton sin dueño en 'play' (en los menus y la
      // pausa sigue siendo volver: esas pantallas lo leen antes y no llegan aca).
      // EL FRENO DE LAS PIRUETAS (23/11, el autor: "hoy es poscombustion y B, deberia ser MANTENER ALTURA y el sentido
      // libre del stick derecho, hacia arriba"): L2 (LT, mantener altura) + stick der. ▲ — ▲ solo paneaba la camara.
      // (antes, 21/11: R2 + ◯; ◯ vuelve a ser solo las chafitas y R2 solo la poscombustion)
      // (REGULADOR, 7/12): el stick der. vertical es el gas — el freno de las piruetas queda sin boton en el mando (falta lugar)
      const frenoCombo = !reg && S.state === 'play' && down(6) && ax(3) < -0.5;
      if (hit(1) && S.state === 'play') a.chapitas();
      // □ (X) EN EL PASILLO = EL RADAR PROPIO, como la [Y] (18/11: L2 paso a ser el gas; □ repetia el secundario de L1)
      // □ (X) = EL TREN en la aproximacion final, como la [T] (18/11): ahi no hay secundario que soltar, y ✕ es
      // el gas, que en el aterrizaje hace falta.
      if (hit(2) && S.state === 'landing') a.gearToggle();
      // EL GAS TAMBIEN EN L2 (LT), SOSTENIDO (18/11, el autor: "el arriba es medio incomodo para ir manteniendo… deberia
      // estar en algun gatillo de atras"): el stick arriba sigue andando; el gatillo izquierdo es el acelerador.
      // (22/11, el autor: "el gas del gatillo izquierdo lo quitamos"): el gas vuelve a ser solo el stick arriba
      setPad('u', du);                                         // potencia (gas / subir) — stick arriba
      // …y L2 (LT) MANTENIDO = MANTENER LA ALTURA (22/11, el autor: "el gas de la izquierda nomas para mantenerlo en
      // vuelo"; "el juego se volvio bastante complejo"): mientras se aprieta, el avion se queda donde esta
      // (systems/flight.js vertLibre). En ESTABLE no cambia nada: soltar ya clava la altura.
      setPad('mant', !reg && down(6) ? 1 : 0);
      // (arriba sube; analogico: a medias, despacio. Con la rueda del secundario abierta, solo si el vertical MANDA)
      { const gy = ax(3), gx = Math.abs(gp.axes[2] || 0);
        setPad('gasAx', padInfo.hotas ? (reg && S.state !== 'pulso' ? hotasGasAx() : 0)   // (HOTAS: la palanca ES la potencia)
          : aux && S.state !== 'pulso' && (Math.abs(gy) > gx || (soloVert && !padHeld.ruedaAbre)) ? -gy : 0); }
      // (7/12, el autor: "cuando apretas LB el indicador de gas debe prenderse mientras esta apretado"): render/hud.js gasArco
      setPad('auxGas', (aux || padHeld.gasUp || padHeld.gasDn) && S.state === 'play' ? 1 : 0);
      setPad('d', dd);                                         // picada (bajar)
      // LA BOMBA CON EL STICK DERECHO (18/11, el autor: "el arriba del stick derecho, la mira de la bomba; y R3 el
      // lanzamiento"): stick der. ▲ = la mira (como mantener [F]: se ve la caida) y R3 = tirarla. Con la mira puesta
      // R3 es el gatillo (sale en el acto, como ESPACIO con [F]); sin mira, R3 es mantener-y-soltar, como la [Z].
      // (21/11, el autor: "con el stick hacia ABAJO manteniendo, y R3 para lanzarla"): la mira es el stick der. ▼ sostenido
      // (REGULADOR, 7/12): RB MANTENIDO es la mira y al SOLTARLO sale la bomba (un pulso de gatillo con la mira puesta);
      // LT + RB cancela la mira y soltar ya no tira. R3 es el freno, no la bomba
      // (y con TANQUES o CHAFITAS elegidos, RB los suelta por el camino del secundario — mantener apunta, soltar tira — : lo
      // elegido se toma al apretar)
      // (9/12, el autor: "RB queda SOLO MIRA: muestra donde va a caer el arma secundaria; A sigue siendo DISPARAR; □ / X
      // SOLTAR ARMA SECUNDARIA"): RB mantenido apunta CUALQUIER secundario (bomba o tanques), ya no lanza nada, y mientras
      // apunta A no tira la bomba. Lo suelta □ (ver `l1`): con la mira puesta sale en el acto, donde marca
      if (reg && S.state === 'play') {
        // (9/12, el autor: "invertir, pasar los disparos a LB y la mira de bomba a LT"): la mira es LT mantenido; R3 + LT la cancela
        if (down(6) && aux) padHeld.rbCancel = true;
        // (8/12, el autor: "el RB es la mira y la bomba se tira con R3 unicamente si tenes RB seleccionado"): soltar RB ya
        // no tira — con RB mantenido, R3 (gatillo con la mira puesta) suelta la bomba
        if (!down(6)) padHeld.rbCancel = false;
        padHeld.rbMira = down(6) && !padHeld.rbCancel;
      } else { padHeld.rbMira = false; padHeld.rbCancel = false; }
      const miraStick = S.state === 'play' && (reg ? padHeld.rbMira : ax(3) > 0.5), r3 = !reg && down(11) && S.state === 'play';   // (REGULADOR: R3 es el freno)
      setPad('apunta', miraStick); setPad('miraBaja', miraStick && !reg);
      setPad('fire', nv ? (down(0) && !(enAgu && (!propio || down(RAS))) && !padHeld.rbMira) || (enJuego && rolRT === 'canon' && !(joy && padHeld.rbMira))
        : !(reg && padHeld.rbMira) && ((down(0) && !enAgu) || (reg && S.state === 'play' && down(4)) || (r3 && miraStick)));   // ✕ (A) = metralleta (R3 con la mira = la bomba)
      setPad('turbo', down(nv ? 4 : 7));                       // turbo (24/12: LB; en los otros modos, el gatillo)
      // L1 (□ tambien) = EL SECUNDARIO ELEGIDO en el pasillo, como [Z]: la bomba, los TANQUES (mantener
      // apunta, soltar tira) o las CHAFITAS (al apretar). Lo elegido se TOMA al apretar y se sostiene
      // hasta soltar: cambiar con la cruceta a mitad de una mira no tira nada solo. Fuera del pasillo,
      // la bomba de siempre.
      // (□ ya no repite a L1: en el pasillo es el radar, en el aterrizaje el tren; en el Pulso sigue rematando)
      // (27/11, el autor: "LB no tiene que lanzar bomba, quitemos eso"): en el pasillo el secundario sale SOLO con □ / X (y
      // R3); L1 queda para la eyeccion (L1+R1) y el Pulso. Fuera del pasillo (arena, pasada) L1 sigue siendo el misil
      const l1 = nv ? enJuego && (rolRT === 'sec' || rolX === 'sec' || (padInfo.hotas && !!pressed[17])) : S.state === 'play' ? down(2) : down(4);   // (REGULADOR tambien, 9/12: □ / X estaba vacia y es SOLTAR ARMA SECUNDARIA)
      flags.padEyect = nv ? juntos : down(4) && down(5);   // L1+R1 juntos = EYECCION (LAS ISLAS sin nafta: game.js `islasSeco`)
      // (27/11, el autor: "el R3 lanza el arma secundaria: con los tanques elegidos no lanza nada"): R3 sin la mira entra
      // por el MISMO camino que □ — lo elegido se toma al apretar —, asi suelta bomba, tanques o chafitas
      // (8/12, el autor: "A ... con RB ... va a ser LANZAMIENTO DE ARMA SECUNDARIA"): en REGULADOR, RB mantenido apunta y A
      // LANZA lo elegido — la bomba sale por el gatillo con la mira; tanques y chafitas, con RB + A por este camino
      // (9/12: RB + A ya no lanza — el que suelta es □)
      const suelta = l1 || (r3 && !miraStick);
      if (suelta && !padHeld.l1) padSec = S.state === 'play' ? a.secundaria() : 'bomba';
      setPad('msl', suelta && (padSec === 'bomba' || padSec === 'exocet'));
      setPad('tanq', suelta && padSec === 'tanque');
      if (suelta && !padHeld.l1 && padSec === 'chafitas') a.chapitas();
      padHeld.l1 = suelta;
      if (!suelta) padSec = null;
      // ...y en el PULSO ese mismo boton es EL REMATE, igual que la Z del teclado. Por FLANCO:
      // sostenerlo tiene que valer una sola suelta, como una tecla que no repite.
      if (S.state === 'pulso' && (hit(4) || hit(2))) a.pulsoTap('Z');
      // ◯ (B) = EL FRENO en el 3D (lo leen ARENA y PASADA; 18/11: L2 paso a ser el gas). En el pasillo ◯ son las chafitas.
      // (la cruceta ◄ fue el freno del pasillo hasta el 23/11: el freno es LT + stick derecho arriba y ◄ paso a la EYECCION)
      // (REGULADOR, 7/12, el autor: "el freno es el R3"): R3 mantenido
      setPad('brake', S.state === 'arena' || S.state === 'pasada' ? (down(1) ? 1 : 0) : joy ? (down(10) && enPasillo ? 1 : 0) : nv ? (rolX === 'freno' && enPasillo ? 1 : 0) : enPasillo && (frenoCombo || (reg && down(10))) ? 1 : 0);
      // CRUCETA ◄ = PREPARAR EYECCION / EYECTAR (23/11, el autor: "para eyectar, debe ser presionar dos veces la flecha
      // izquierda"): el primer toque la arma, el segundo te saca del avion (game.js `eyeccionPad`)
      // (9/12, el autor: "IZQUIERDA = PREPARAR EYECCION, ARRIBA = EYECTAR; preparar dura un rato y apretar de nuevo la
      // cancela"): ◄ arma o desarma (game.js `eyeccionPad`) y ▲ eyecta (arriba)
      if (hit(14) && S.state === 'play') a.eyeccionPad();
      // (3/12, el autor: "SHIFT+R con joystick no tiene sentido, buscar otra combinacion con los botones que no se usan"):
      // ◄ de la cruceta solo eyecta en LAS ISLAS; en POR LA PATRIA y el CICLO estaba libre → manda a la base a TODOS los
      // que tienen fallas (lo de SHIFT+R; game.js no hace nada si no hay fallas o no es un modo suelto)
      if (hit(14) && S.state === 'play' && a.aLaBaseTodos) a.aLaBaseTodos();

      // ---- STICK DERECHO ----
      // X = GIRO LIBRE DEL HORIZONTE (lo que en teclado son [Q]/[E]).
      // Y = PANEO DE CAMARA arriba/abajo (lo que en teclado son [R]/[F]).
      //
      // Antes este stick movia la MIRA, con R1 alternando fija/libre. Se saco: con el mando la
      // mira es SIEMPRE FIJA. Apuntar con stick nunca compitio con el mouse, y a cambio dejaba el
      // unico par de ejes analogicos libres del mando ocupado en algo que el juego ya resuelve solo.
      //
      // Son ANALOGICOS: el eje entra tal cual (-1..1) en vez de recortado a ±1, asi el mando rola
      // y panea mas rapido cuanto mas lo empujas — algo que el teclado no puede dar.
      const rueda = padHeld.ruedaT != null;   // (con la rueda del secundario abierta el stick der. elige: no rola ni panea)
      // (24/12) al soltar R3 con el stick todavia afuera no rola ni pide nada: espera a que vuelva al centro
      if (soloVert || (joy && rueda)) derSuelto = false; else if (!ax(2) && !ax(3)) derSuelto = true;
      const quieto = !derSuelto && S.state !== 'pulso';
      const rx = rueda || quieto ? 0 : ax(2), ry = rueda || (joy && quieto) ? 0 : ax(3);
      setPad('rollAx', rx * sgX);   // (EJE X invertido: el rolido tambien, como Q/E — 6/12)
      setPad('camAx', miraStick || frenoCombo || aux ? 0 : ry);   // (REGULADOR: con LT el vertical es el gas)   // (abajo del todo es la mira de la bomba; con LT, arriba es el freno: no mueven la camara)
      // Y ADEMAS DAN TOQUES: cada ida afuera es un tap en MAYUSCULA para el detector de combos, con la
      // misma regla que el izquierdo (en EL PULSO, cada cruce de la zona muerta). Es lo que hace que las maniobras que ROLAN se pidan con la mano que rola.
      if (teclea) {   // (REGULADOR: con LT el vertical es el gas, no pide piruetas)
        const rNow = { L: rx < 0 ? 1 : 0, R: rx > 0 ? 1 : 0, U: ry < 0 && !aux ? 1 : 0, D: ry > 0 && !aux ? 1 : 0 };
        const tqD = toqueDer.lee(rx, aux || quieto ? 0 : ry, axDz());
        if (S.state !== 'pulso') for (const k of tqD) dirTap(k.toUpperCase());
        for (const k in rNow) { if (rNow[k] && !rPrev[k] && S.state === 'pulso') dirTap(k); rPrev[k] = rNow[k]; }
      }
    } else {
      for (const f of ['l', 'r', 'u', 'd', 'fire', 'turbo', 'msl', 'tanq', 'brake', 'mant', 'gasAx', 'gasUp', 'gasDn', 'rollAx', 'camAx', 'apunta', 'miraBaja', 'ras', 'fondoX', 'fondoY', 'stickX', 'auxGas', 'hatX', 'hatY', 'flojoU', 'flojoD']) setPad(f, 0);   // soltar el vuelo
      padHeld.l1 = false; padSec = null;
      rPrev.L = rPrev.R = rPrev.U = rPrev.D = 0; toqueIzq.limpia(); toqueDer.limpia();   // volver a jugar con el stick sostenido = un toque nuevo
      // navegacion de menus por FLANCO (cruceta o stick)
      const nu = down(12) || ax(1) < -0.5, nd = down(13) || ax(1) > 0.5;
      const nl = down(14) || ax(0) < -0.5, nr = down(15) || ax(0) > 0.5;
      const confirm = hit(0) || hit(9);                        // A / Start
      // (29/11) la tarjeta de mision con texto largo: la cruceta ▲ ▼ o cualquiera de los dos sticks la corren de corrido
      if ((S.state === 'story' || S.state === 'epilogue') && a.tarjScroll) {
        const v = (down(13) ? 1 : 0) - (down(12) ? 1 : 0) || ax(1) || ax(3);
        if (v) a.tarjScroll(v * dt * 110);
      }
      if (S.state === 'title') {
        if (confirm) a.startTitle();
      } else if (S.state === 'modeselect') {
        if ((nu && !nav.u) || (nl && !nav.l)) a.modeNav(-1);
        if ((nd && !nav.d) || (nr && !nav.r)) a.modeNav(1);
        if (confirm) a.confirm();
        if (hit(1) && a.modeBack) a.modeBack();
      } else if (S.state === 'campmenu') {
        if (nu && !nav.u) a.campNav(-1);
        if (nd && !nav.d) a.campNav(1);
        if (((nl && !nav.l) || (nr && !nav.r)) && a.campLado) a.campLado(nl && !nav.l ? -1 : 1);   // (el libro: POR FECHAS / POR MISIONES)
        if (confirm) a.campConfirm();
        if (hit(1)) a.escToMenu();                             // B = volver al selector de modos
      } else if (S.state === 'dead' || S.state === 'reintentar') {   // REINTENTAR SI / NO (23/11): ✕ elige, ◯ es NO
        if ((nu && !nav.u) || (nd && !nav.d) || (nl && !nav.l) || (nr && !nav.r)) a.retryNav();
        if (confirm) a.retryConfirm();
        if (hit(1)) a.retryNo();
      } else if (S.state === 'libroavion') {
        if (nu && !nav.u) a.libroAvNav(-1);
        if (nd && !nav.d) a.libroAvNav(1);
        if (nl && !nav.l) a.libroCapNav(-1);   // (◄ ►: los iconos del avion, 23/11)
        if (nr && !nav.r) a.libroCapNav(1);
        if (confirm) a.libroAvConfirm();
        if (hit(1)) a.escToMenu();                             // B = volver al libro
      } else if (S.state === 'quickmenu') {
        if (nu && !nav.u) a.quickNav(-1);
        if (nd && !nav.d) a.quickNav(1);
        if (confirm) a.quickConfirm();
        if (hit(1)) a.escToMenu();                             // B = volver al selector de modos
      } else if (S.state === 'pruebas') {
        if (nu && !nav.u) a.prbNav(-1);
        if (nd && !nav.d) a.prbNav(1);
        if (confirm) a.prbConfirm();
        if (hit(1)) a.escToMenu();                             // B = volver al selector de modos
      } else if (S.state === 'cines') {
        if (nu && !nav.u) a.cinNav(-1);
        if (nd && !nav.d) a.cinNav(1);
        if (confirm) a.cinConfirm();
        if (hit(1)) a.escToMenu();                             // B = volver al selector de modos
      } else if (S.state === 'maniobras') {
        if (nu && !nav.u) a.mvNav(-1);
        if (nd && !nav.d) a.mvNav(1);
        if (confirm) a.mvConfirm();
        if (hit(1)) a.escToMenu();                             // B = volver al selector de modos
      } else if (S.state === 'mvvars') {
        if (nu && !nav.u) a.mvVarNav(-1);
        if (nd && !nav.d) a.mvVarNav(1);
        if (confirm) a.mvVarConfirm();
        if (hit(1)) a.mvBack();                                // B = volver a la lista de maniobras
      } else if (S.state === 'misiones') {
        if (nu && !nav.u) a.misNav(-1);
        if (nd && !nav.d) a.misNav(1);
        if (confirm) a.misConfirm();
        if (hit(2)) a.misToggleHist();                         // X (cuadrado) = el toggle de [H]
        if (hit(1)) a.escToMenu();                             // B = volver al selector de modos
      } else if (S.state === 'saves') {
        if (nu && !nav.u) a.savesNav(-1);
        if (nd && !nav.d) a.savesNav(1);
        if (confirm) a.savesConfirm();
        if (hit(1)) a.savesBack();
      } else if (S.state === 'carga') {
        if ((nu && !nav.u) || (nl && !nav.l)) a.cargaNav(-1);
        if ((nd && !nav.d) || (nr && !nav.r)) a.cargaNav(1);
        if (confirm) a.cargaConfirm();
      } else if (S.state === 'banco') {
        if (nl && !nav.l) a.bancoNav(-1);
        if (nr && !nav.r) a.bancoNav(1);
        // arriba / abajo leen; mantenido, sigue bajando (un paso cada ~0,12 s)
        if (nd || nu) {
          const ahora = performance.now();
          if ((nd && !nav.d) || (nu && !nav.u) || ahora - (nav.leerT || 0) > 120) { a.bancoLeer(nd ? 1 : -1); nav.leerT = ahora; }
        }
        if (confirm) a.bancoConfirm();
        if (hit(1) && a.bancoSalir) a.bancoSalir();   // (◯ / B: salir de la TIENDA del sobrevuelo)
      } else if (S.state === 'upgrade') {
        if ((nu && !nav.u) || (nl && !nav.l)) a.upgNav(-1);
        if ((nd && !nav.d) || (nr && !nav.r)) a.upgNav(1);
        if (confirm) a.upgConfirm();
      } else if (S.state === 'dificultad') {                  // la dificultad (16/10)
        if (nu && !nav.u) a.difNav(-1);
        if (nd && !nav.d) a.difNav(1);
        if (confirm) flags.startReq = true;
        if (hit(1)) a.escToMenu();
      } else if (S.state === 'menu') {
        if (nu && !nav.u && a.fichaNav) a.fichaNav(-1);   // la ficha (16/10)
        if (nd && !nav.d && a.fichaNav) a.fichaNav(1);
        if (nl && !nav.l) a.planeNav(-1);
        if (nr && !nav.r) a.planeNav(1);
        if (confirm) flags.startReq = true;
        if (hit(1)) a.escToMenu();                             // B = volver
      } else if (S.state === 'options') {
        // OPCIONES es la UNICA pantalla de configuracion desde que [M] dejo de existir, asi que
        // sin esto el joystick no podia tocar nada: arriba/abajo elige fila, izq/der cambia.
        if (nu && !nav.u) a.optNav(-1);
        if (nd && !nav.d) a.optNav(1);
        if (nl && !nav.l) a.optChange(-1);
        if (nr && !nav.r) a.optChange(1);
        if (confirm) a.optConfirm();                           // puede ABRIR una sub-pantalla
        if (hit(1) && !(a.optBack && a.optBack())) a.escToMenu();   // B = volver (o cerrar CONTROLES)
      } else if (S.state === 'gracias') {
        if (hit(1) || confirm) a.graciasBack();                // B (o A) = volver
      } else if (S.state === 'estadisticas') {                // (21/12) la pestaña; B = volver
        if ((nu && !nav.u) || (nl && !nav.l)) a.estadNav(-1);
        if ((nd && !nav.d) || (nr && !nav.r)) a.estadNav(1);
        if (hit(4) || hit(5)) a.estadVista();                  // L1 / R1: MIS DATOS o RANKING
        if (hit(1)) a.estadBack();
      } else if (S.state === 'ranking') {
        if (nu && !nav.u) a.rankNav(0, -1);
        if (nd && !nav.d) a.rankNav(0, 1);
        if (nl && !nav.l) a.rankNav(-1, 0);
        if (nr && !nav.r) a.rankNav(1, 0);
        if (hit(4) || hit(5)) a.estadVista();                  // L1 / R1: MIS DATOS o RANKING
        if (hit(1)) a.estadBack();                             // B = volver
      } else if (S.state === 'album') {
        if (nu && !nav.u) a.albumNav(0, -1);
        if (nd && !nav.d) a.albumNav(0, 1);
        if (nl && !nav.l) a.albumNav(-1, 0);
        if (nr && !nav.r) a.albumNav(1, 0);
        if (hit(4)) a.albumCat(-1);                            // L1 / R1: la seccion
        if (hit(5)) a.albumCat(1);
        if (confirm) a.albumOk();                              // A: ampliar / cerrar la estampita (19/12)
        else if (hit(1)) a.albumBack();                        // B = volver (o cerrar la ampliada)
      } else if (S.state === 'mejoras') {
        if (nu && !nav.u) a.mejNav(-1);
        if (nd && !nav.d) a.mejNav(1);
        if (nl && !nav.l) a.mejChange(-1);
        if ((nr && !nav.r) || confirm) a.mejChange(1);
        if (hit(1)) a.mejBack();                               // B = volver a OPCIONES
      }
      // el resto de pantallas (historia, derribado, recuento, victoria) avanzan con anyPress
      nav.u = nu; nav.d = nd; nav.l = nl; nav.r = nr;
    }
    btnPrev = pressed;
    requestAnimationFrame(pollGamepad);
  }
  requestAnimationFrame(pollGamepad);
}


/** LOS NOMBRES DE LOS BOTONES segun el mando (la tabla de CONTROLES esta en nomenclatura PlayStation): con uno de Xbox
 *  (`padInfo.kind`, detectado por el nombre del mando) se traducen al vuelo. Lo usan game.js y las hojas del libro. */
// (9/12, el autor: "porqe dice R2 el tutorial y no RT?"): los nombres de hombros se traducen en los DOS sentidos —
// en Xbox L1/R1/L2/R2 pasan a LB/RB/LT/RT, y en PlayStation LB/RB/LT/RT pasan a L1/R1/L2/R2—, asi la tabla de CONTROLES
// puede escribir cualquiera de los dos
// (9/12) con el HOTAS los carteles nombran SUS botones: cada boton del mando estandar → el del HOTAS que hace lo mismo
// (ver `hotasComoPad`; los textos estan escritos para el REGULADOR, el default). Una sola pasada, asi □ → L1 y L3 → □ no se pisan
// (24/12: el gatillo es el RT, la mira L3, ○ la poscombustion y □ el freno, como en el mando; SE un toque = Hercules)
const HOTAS_TXT = { LB: '○', L1: '○', RB: 'R3', R1: 'R3', LT: 'L3', L2: 'L3', RT: 'GATILLO', R2: 'GATILLO', L3: '—', R3: 'PALANCA',
  '◯': 'R2', SELECT: 'SE', START: 'ST', cruceta: 'hat', 'd-pad': 'hat' };
const HOTAS_CRUZ = { '▲': 'PALANCA', '▼': 'PALANCA', '◄': 'SE', '►': 'L2' };
const HOTAS_TXT_EN = { GATILLO: 'TRIGGER', PALANCA: 'THROTTLE' };
/** Lo mismo para una linea del teclado: con la mano derecha en el mouse, ↓ es el clic derecho y ESPACIO el izquierdo. */
export function tecTexto(t) {
  if (!ratonActivo()) return t;
  return getLang() === 'en' ? t.replace(/\b(hold(?:ing)?) ↓/gi, '$1 right click').replace(/\bwith SPACE\b/g, 'with left click')
    : t.replace('↓ apretada y, sin soltarla', 'el clic derecho apretado y, sin soltarlo').replace(/(mantené|soltar) ↓/g, '$1 el clic derecho').replace(/con ESPACIO/g, 'con el clic izquierdo');
}
export function padTexto(t) {
  // (24/12) con que se suelta la bomba apuntando: □, o el gatillo en el HOTAS
  t = String(t).replace(/\{suelta\}/g, regulador() && padInfo.hotas ? 'RT' : '□');
  // (24/12: DE UNA PASADA, la cruceta tambien — con dos, «cruceta ►» → L2 → L3)
  if (padInfo.hotas) return String(t).replace(/(?:cruceta|d-pad) ?([▲▼◄►])|\b(?:LB|L1|RB|R1|LT|L2|RT|R2|L3|R3|SELECT|START)\b|◯|cruceta|d-pad/g, (m, d) => {
    const r = d ? HOTAS_CRUZ[d] : HOTAS_TXT[m]; return getLang() === 'en' && HOTAS_TXT_EN[r] || r; });
  if (padInfo.kind !== 'xbox') return String(t)
    .replace(/\bLB\b/g, 'L1').replace(/\bRB\b/g, 'R1').replace(/\bLT\b/g, 'L2').replace(/\bRT\b/g, 'R2');
  return String(t)
    .replace(/✕/g, 'A').replace(/◯/g, 'B').replace(/□/g, 'X').replace(/△/g, 'Y')
    .replace(/\bL1\b/g, 'LB').replace(/\bR1\b/g, 'RB').replace(/\bL2\b/g, 'LT').replace(/\bR2\b/g, 'RT')
    .replace(/gatillo|trigger/gi, 'RT');
}
