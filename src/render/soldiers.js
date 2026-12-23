// LOS SOLDADOS — la hoja horneada de la infanteria de tierra (PLAN_HORNEADO B7).
//
// DE DONDE VIENE. Hasta esta etapa los soldados eran el UNICO habitante del juego generado por IA
// (`englishsoldatv2.png`, una lamina de ~128 px por fila con las animaciones rotuladas en verde), y
// por lo tanto el unico iluminado por otro sol que el resto del mundo. Ahora sale del horno
// (`tools/bake_soldiers.html` + `tools/models/soldiers.js`, `npm run soldados`) con los mismos tres
// focos que los enemigos, los aviones y la municion.
//
// ============================ EL ANCLAJE ES LA CELDA ============================
// Esto es lo que mas cambio, y no es un detalle de implementacion. La lamina vieja traia cada pose
// en un rectangulo distinto —seis frames de carrera de 55 a 68 px de ancho y un cuerpo a tierra de
// 113x92—, asi que este archivo guardaba TRECE numeros medidos a mano sobre el alfa, con la nota
// "si se cambia la hoja hay que volver a medirlas". Trece numeros que ninguna prueba custodiaba y
// que dependian de que alguien se acordara.
//
// La hoja horneada no los necesita: todas las poses salen de la MISMA camara, asi que la celda es
// una ventana fija al mundo —`WU` unidades de lado— con el suelo siempre en la misma fila. Dibujar
// es una sola cuenta: la celda entera, escalada por `k`, apoyada por su linea de suelo. El soldado
// corriendo y el tendido comparten el piso por construccion, no porque dos cajas coincidan.
//
// LOS DOS NUMEROS DE ABAJO SON EL CONTRATO con tools/bake_soldiers.html, que los declara igual.
// Hay una prueba en `npm run unit` que los compara: si el horneador cambia el encuadre y esto no,
// el soldado flota o se entierra y no hay error de runtime que lo delate.
import { HORNO_VIEJO } from '../data/horno.js';
import { run } from '../core/run.js';
import { elementoNuevo, dibujaElemento } from './elementos_nuevos.js';
const SRC = '../assets/world/soldats/soldados.png';

export const sheet = new Image();
// EL HORNO DE BLENDER (fase 6, 4/10/2026): la de three.js quedo en soldats/three/ (`?horno=three`)
sheet.src = HORNO_VIEJO ? SRC.replace('/soldats/', '/soldats/three/') : SRC;
/** ¿La hoja esta lista? Se PREGUNTA a la imagen en vez de guardar un flag en un `export let`:
 *  un flag depende de que nadie pise `onload` y de que el bundler propague la referencia viva.
 *  Las dos cosas ya fallaron una vez. `complete && naturalWidth` no depende de ninguna. */
export const isReady = () => sheet.complete && sheet.naturalWidth > 0;

export const FW = 24, FH = 24;      // lado de la celda, en pixeles de DISEÑO (los de la hoja vieja)
/** LA HOJA DE BLENDER VA AL DOBLE (9/10): 48 px de celda con el MISMO encuadre, asi que FW/FH/SUELO
 *  siguen valiendo en la grilla de diseño y solo el recorte se multiplica. La de three.js, a 1.
 *  (27/11, el autor: "mejorar los soldados argentinos visualmente"): a 96 px —x4—, porque en la base del despegue la
 *  camara los agarra cerca y la de 48 se estiraba al doble, borrosa. */
export const RES_BLENDER = 4;
const RES = HORNO_VIEJO ? 1 : RES_BLENDER;
export const WU = 2.9;              // lo que mide esa celda en unidades de MUNDO
export const SUELO = 20;            // fila del piso dentro de la celda
export const PASOS = 6;             // columnas del ciclo de carrera; la 6 es el cuerpo a tierra
export const COL_TIERRA = PASOS;
/** LAS POSES QUIETAS (27/11, solo en la hoja de Blender): 7 DE GUARDIA (parado, el FAL al pecho) y 8 RODILLA EN TIERRA
 *  (apuntando afuera). La de three.js no las tiene: ahi caen al cuerpo a tierra. */
export const COL_GUARDIA = PASOS + 1, COL_RODILLA = PASOS + 2;
const COLS = HORNO_VIEJO ? PASOS + 1 : PASOS + 3;   // (la de three.js no tiene las quietas)
/** Filas: 0 = guarnicion (mochila chica) · 1 = desembarco (bergen). La UNICA diferencia entre las
 *  dos es la silueta de la espalda, y alcanza: a 12 px no se lee otra cosa. */
export const FILA_BERGEN = 1;
/** Fila 2 = EL CONSCRIPTO ARGENTINO (4/10/2026): casco M1, verde oliva liso, flaco y mas petiso —
 *  pibes de 18 años. Son PROPIOS: no se los ataca. Estan en la base, al costado de la pista del
 *  despegue (render/world.js, drawBaseVeg): tendidos en sus posiciones y alguno corriendo. */
export const FILA_ARGENTINO = 2;

// SUAVIZADO al achicar. La celda viene a 24 px y en juego el soldado mide 8-20: es una reduccion
// de 1.2x-3x. Con nearest-neighbour se caen filas enteras y el soldado TITILA al cambiar de frame
// (cada frame pierde pixeles distintos). Con suavizado la silueta queda estable, que a este tamaño
// importa mas que la nitidez — no hay detalle que preservar.
export const SMOOTH = true;

// Los frames se hornean mirando a la IZQUIERDA, que es hacia donde huyen SIEMPRE (`dir: -1` en
// systems/spawn.js: con direccion al azar algunos corrian hacia la camara y se leia como si
// cargaran contra el avion). Asi que el caso normal NO espeja nada — al reves de la lamina vieja,
// que venia mirando a la derecha y se espejaba en todos los cuadros de todas las partidas.
const flipIf = (ctx, x, dir) => { if (dir > 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); } };

// LA INFANTERIA DE UPGRADE (22/12, el autor: "Y los soldados tambien", "de ambos bandos"): la hoja fina de tools/blender/modelos_infanteria.py con
// la luz del clima, como el resto de los elementos. La MISMA celda (24 de diseño, WU de lado, el piso en SUELO): mismo lugar y mismo tamaño.
// Columnas: 0-7 la carrera · 8 cuerpo a tierra · 9 y 10 de guardia · 11 rodilla en tierra · 12 y 13 saluda.
const FINA = { fw: FW, fh: FH, box: { x0: 0, x1: FW - 1, y0: 0, y1: 18.6 }, wu: WU };   // (vista desde arriba: el piso cae un poco mas alto en la celda)
const F_PASOS = 8, F_TIERRA = 8, F_GUARDIA = 9, F_RODILLA = 11, F_SALUDA = 12;
/** Lo que avanza el conscripto en un ciclo de piernas de la hoja fina: el pie que pisa queda quieto. La de siempre, 2,6 (render/world.js). */
const ZANCADA = 2.6 / 1.75;
function fina(ctx, col, fila, x, y, k, dir) { dibujaElemento(ctx, 'soldados', FINA, col, fila, x, { bottomY: y }, Math.max(k, 5 / WU), dir > 0); }
const paso = ph => ((Math.floor(ph * F_PASOS / PASOS) % F_PASOS) + F_PASOS) % F_PASOS;

/** LA CUENTA UNICA: pinta la celda (col, fila) apoyada por su linea de suelo en (x, y). */
function celda(ctx, col, fila, x, y, k, dir) {
  const s = Math.max(5, k * WU);
  ctx.save();
  ctx.imageSmoothingEnabled = SMOOTH;
  flipIf(ctx, x, dir);
  ctx.drawImage(sheet, col * FW * RES, fila * FH * RES, FW * RES, FH * RES,
    Math.round(x - s / 2), Math.round(y - s * (SUELO + 1) / FH), Math.round(s), Math.round(s));
  ctx.restore();
}

/** Soldado corriendo, de perfil hacia donde indica `dir`. `ph` es la fase del ciclo. */
export function drawRunBack(ctx, x, y, k, ph, dir, bergen) {
  if (elementoNuevo('soldados')) return fina(ctx, paso(ph * 1.2), bergen ? FILA_BERGEN : 0, x, y, k, dir);
  const col = ((ph | 0) % PASOS + PASOS) % PASOS;
  celda(ctx, col, bergen ? FILA_BERGEN : 0, x, y, k, dir);
}

/** Soldado cuerpo a tierra. */
export function drawProne(ctx, x, y, k, dir, bergen) {
  if (elementoNuevo('soldados')) return fina(ctx, F_TIERRA, bergen ? FILA_BERGEN : 0, x, y, k, dir);
  celda(ctx, COL_TIERRA, bergen ? FILA_BERGEN : 0, x, y, k, dir);
}

/** EL CONSCRIPTO ARGENTINO (fila 2): corriendo (fase `ph`) o quieto en una pose: `tendido` true (o 'tierra') cuerpo a
 *  tierra, 'guardia' parado con el FAL, 'rodilla' rodilla en tierra apuntando. `sem` (0..1): cual es, para que no hagan todos lo mismo. */
export function drawArgentino(ctx, x, y, k, ph, dir, tendido, sem = 0) {
  if (elementoNuevo('soldados')) {
    if (!tendido) return fina(ctx, paso(ph * ZANCADA), FILA_ARGENTINO, x, y, k, dir);
    if (tendido !== 'guardia') return fina(ctx, tendido === 'rodilla' ? F_RODILLA : F_TIERRA, FILA_ARGENTINO, x, y, k, dir);
    if (sem > .55) return fina(ctx, F_SALUDA + (Math.floor(run.t * 4.5 + sem * 9) & 1), FILA_ARGENTINO, x, y, k, -dir);   // saluda al que sale, de cara a la pista
    return fina(ctx, F_GUARDIA + (Math.floor(run.t * .31 + sem * 40) % 3 === 0 ? 1 : 0), FILA_ARGENTINO, x, y, k, dir);   // cada tanto mira para el otro lado
  }
  const quieta = tendido === 'guardia' ? COL_GUARDIA : tendido === 'rodilla' ? COL_RODILLA : tendido ? COL_TIERRA : -1;
  const col = quieta >= COLS ? COL_TIERRA : quieta >= 0 ? quieta : ((ph | 0) % PASOS + PASOS) % PASOS;
  celda(ctx, col, FILA_ARGENTINO, x, y, k, dir);
}
