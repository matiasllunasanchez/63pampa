// EL MANDO DIBUJADO (21/11, el autor: "antes de arrancar, mostrar el joystick para indicar cual es todo. O teclado").
//
// Una lamina en el diseño 320x180: el joystick (o el teclado) dibujado en el medio, y cada boton con una raya hasta
// su rotulo — lo que hace. Sale en la primera pausa de la etapa 1 del tutorial (data/tutorial.js `mando`) encima del
// velo, y el dialogo de abajo la presenta. Los NOMBRES salen de la tabla `ctrl*` (data/strings.js), la misma de
// CONTROLES: si un boton cambia de lugar alla, el rotulo de aca lo sigue.
//
// No sabe si hay un joystick enchufado: se lo dicen (`pad`).
import { AGU } from '../core/aguante.js';
import { cfg } from '../core/state.js';
import { reglaSuelta, miraSuelta } from './blanco.js';
import { buqueA } from './barra_alta.js';
import { ICONO_BUQUE } from '../data/iconos.js';
import { ctx, DW as W, DH as H } from './ctx.js';
import { P } from '../data/palette.js';
import { T, getLang } from '../core/i18n.js';
import { marcoVoz } from './hud.js';
import { PERF_ALT } from '../data/tuning.js';
import { mio, bMio, nombreCombo } from '../core/mando_mio.js';
import { tec, bTec, nombreTec } from '../core/tec_mio.js';
import { padInfo, hotasVivo, mandoNuevo, mandoPixel, mandoMio, tecMia, padTexto, ratonActivo } from '../core/input.js';
// (8/12, revision de Steam: en ingles la barra decia ESPACIO) el rotulo de la tecla en el idioma activo
const rotuloTecla = t => (t === 'ESPACIO' && getLang() === 'en' ? 'SPACE' : t);
import * as glifos from './glifos.js';
import { dibujaControl, prendido } from './control.js';
import { barraCaja, sectorZona, agujaToque, logoLetras, logoPie, ORO } from './pulsoRas.js';

const BORDE = '#7f9099', TINTA = '#1c2226';

// EL JOYSTICK DE XBOX (22/11, el autor, con una lamina de referencia: "quiero que la imagen del joystick sea similar a
// esta, usemos uno de xbox"): el mando claro en el medio, chico, y alrededor CADA BOTON DIBUJADO EN GRANDE con su
// rotulo al lado — gatillos y bombers arriba, los cuatro botones de colores a la derecha, los sticks con sus flechas,
// la cruceta abajo. Sin rayas: el dibujo del boton ya dice cual es. Las acciones son las de siempre (tabla `ctrl*`).
//   k: 'gat' gatillo · 'bum' bomper · 'cara' boton de color · 'stick' · 'cruz' cruceta · 'menu' START
const PAD = [
  { k: 'gat', t: 'LT', x: 30, y: 40, ac: ['Mant'] },
  { k: 'bum', t: 'LB', x: 30, y: 51, ac: ['MiraB'] },   // (9/12: LB es la mira; el toque del rasante paso a ✕ y ▲)   // (9/12: LB y RB invertidos)   // (28/11: LB = momentum)
  { k: 'stick', t: 'L', x: 30, y: 66, dirs: 'udlr', ac: ['Fly', 'Gas', 'Dive'], l3: true },
  { k: 'cruz', x: 30, y: 92, ac: ['Secund', 'Chancha', 'Eyecta', 'Rasante'] },
  { k: 'menu', t: 'START', x: 160, y: 40, ac: ['Pause'], centro: true },
  { k: 'gat', t: 'RT', x: 232, y: 40, ac: ['Boost'] },
  { k: 'bum', t: 'RB', x: 232, y: 51, ac: ['Tempo'] },   // (2/12: RB = el toque del rasante)
  { k: 'cara', t: 'Y', c: '#f2c230', x: 232, y: 62, ac: ['Radar'] },
  { k: 'cara', t: 'B', c: '#e8463a', x: 232, y: 71, ac: ['Chapitas'] },
  { k: 'cara', t: 'X', c: '#3a8ee8', x: 232, y: 80, ac: ['Msl'] },
  { k: 'cara', t: 'A', c: '#4cc35a', x: 232, y: 89, ac: ['Gun', 'Rasante'] },   // (9/12, el autor: "marcar la A como disparar cañon / acertar rasante")
  { k: 'stick', t: 'R', x: 232, y: 103, dirs: 'udlr', ac: ['Roll', 'MiraB'], r3: true },
];
// EL REGULADOR en el dibujo chico (9/12): LT la mira, LB el cañon
const PAD_REG = () => mandoNuevo() ? { LT: ['MiraB'], LB: ['Boost'], RT: ['Gun'] } : { LT: ['MiraB'], LB: ['Gun'] };   // (24/12)
// una imagen y si ya cargo (en los tests no hay Image)
const imagen = src => { const m = typeof Image !== 'undefined' ? new Image() : null, o = { m, ok: false }; if (m) { m.onload = () => { o.ok = true; }; m.src = src; } return o; };
const IMG_HOTAS = imagen('../assets/ui/hotas.png'), IMG_TECLADO = imagen('../assets/ui/teclado.png');
const CLARO = '#dfe4e6', SOMBRA = '#a9b2b6', LINEA = '#1c2226';

// EL TECLADO: las teclas que importan, en su lugar aproximado de un teclado comun (columna, fila), y su accion
const TECLAS = [
  // (24/12, docs/sistemas/CONTROLES_ANALISIS.md) LA MANO IZQUIERDA ES UNA SOLA, con la derecha en las flechas o en el mouse: core/input.js
  // `teclasNuevas`. Es la distribucion del REGULADOR, el unico GAS MODO que ofrece la app
  { t: 'ESC', c: 0, f: 0, ac: 'Pause' }, { t: '1', c: 1, f: 0, ac: 'Secund' }, { t: '2', c: 2, f: 0, ac: 'Secund' }, { t: '3', c: 3, f: 0, ac: 'Chancha' },
  { t: 'Q', c: 1, f: 1, ac: 'Roll' }, { t: 'W', c: 2, f: 1, ac: 'Gas' }, { t: 'E', c: 3, f: 1, ac: 'Roll' }, { t: 'R', c: 4, f: 1, ac: 'Mant' }, { t: 'T', c: 5, f: 1, ac: 'Taller' },
  { t: 'A', c: 1.3, f: 2, ac: 'Fly' }, { t: 'S', c: 2.3, f: 2, ac: 'Dive' }, { t: 'D', c: 3.3, f: 2, ac: 'Fly' }, { t: 'F', c: 4.3, f: 2, ac: 'MantBaja' }, { t: 'G', c: 5.3, f: 2, ac: 'Radar' },
  { t: 'SHIFT', c: 0, f: 3, w: 1.8, ac: 'Boost' }, { t: 'Z', c: 1.8, f: 3, ac: 'Brake' }, { t: 'X', c: 2.8, f: 3, ac: 'Tempo' }, { t: 'C', c: 3.8, f: 3, ac: 'Chapitas' }, { t: 'V', c: 4.8, f: 3, ac: 'Rasante' },
  { t: 'ESPACIO', c: 2.6, f: 4, w: 4.2, ac: 'Gun' },
  // la mano derecha: las flechas son el stick derecho
  { t: '↑', c: 11, f: 3, ac: 'Pan' }, { t: '←', c: 10, f: 4, ac: 'Roll' }, { t: '↓', c: 11, f: 4, ac: 'MiraB' }, { t: '→', c: 12, f: 4, ac: 'Roll' },
];
// el color de cada familia de accion (vuelo, armas, el resto), igual en el teclado y en su leyenda
const FAMILIA = { GunMira: 1, GasEyecta: 0, MantBaja: 0, FrenoTren: 0, GunRas: 1, Fly: 0, Gas: 0, RegAux: 0, GasSube: 0, GasBaja: 0, Dive: 0, Direccion: 0, Mant: 0, Brake: 0, Roll: 0, Pan: 0, Boost: 0, Gun: 1, Msl: 1, MslMira: 1, MiraB: 1, TiraB: 1, MiraSec: 1, RbSec: 1, Secund: 1, Chapitas: 1 };
const COLORES = [P.acento, '#ff6a5a', '#6fe3ff'];
const colorDe = ac => COLORES[FAMILIA[ac] ?? 2];

function redondo(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}

/** La lamina entera. `pad` = joystick (si no, teclado); `t` = reloj (s) para el latido; `a` = alfa de entrada (0..1).
 *  `completo`: el TECLADO ENTERO, con las teclas que se usan resaltadas y el resto en gris (CONTROLES › DISPOSICION). */
export function drawMando({ pad, t = 0, a = 1, completo = false, edita = false }) {
  editando = !!edita; B = edita || (pad ? bMio : bTec);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.textBaseline = 'middle';
  // el titulo
  // (4/12, el autor: "'todo esto está en pausa → controles' quitar y poner ENCIMA del titulo, literal, en letra mas
  // grande y amarillo: PAUSA > CONTROLES"): arriba del titulo, donde se busca primero. En CONTROLES › DISPOSICION
  // (`completo`) no va: ahi ya estas
  ctx.textAlign = 'center';
  if (!completo) { ctx.font = 'bold 8px monospace'; ctx.fillStyle = '#ffd23f'; ctx.fillText(T('mandoNota'), W / 2, 13); }
  ctx.font = 'bold 7px monospace'; ctx.fillStyle = P.acento;
  if (!edita) ctx.fillText(T(pad ? (padInfo.hotas ? 'mandoTituloHotas' : 'mandoTituloPad') : ratonActivo() ? 'mandoTituloRaton' : 'mandoTituloKb'), W / 2, 24);
  // en el TUTORIAL la caja de voz queda fija arriba a la derecha y abajo esta el tablero: la lamina baja a la franja del medio (el HOTAS, que es el
  // mas alto, ademas se achica)
  if (!completo) { const k = pad && padInfo.hotas ? 0.84 : 1; ctx.translate(W / 2 * (1 - k), k < 1 ? 27.5 : pad ? 19 : 24); ctx.scale(k, k); }
  if (pad && padInfo.hotas) dibujarHotas(); else if (pad) dibujarPad(t); else if (completo) dibujarTecladoCompleto(); else dibujarTeclado(t);
  ctx.restore();
}

// EL HOTAS (9/12, el autor: "me gustaria indicar cual es cual"; "no quiero que me muestre el control HOTAS si no lo tengo
// conectado"): con el T.Flight Hotas X enchufado (core/input.js `padInfo.hotas`), la lamina del joystick pasa a ser esta: la
// palanca a la IZQUIERDA (la mano izquierda) y el stick a la DERECHA, cada boton con lo que hace. Lo que se esta
// apretando o moviendo AHORA se prende en amarillo: sirve para encontrar cada boton en el aparato.
const HV = hotasVivo, HBt = i => !!HV.btn[i];
// (24/12, el autor: "Diseña con blender en estilo pixelart un HOTAS como el que te pase, para poner en los controles y
// reemplazalo"): assets/ui/hotas.png sale de tools/blender/hotas/. Es una plancha: 5 posiciones de la palanca, 9 del stick y el
// recuadro con el otro lado de la palanca, donde estan los botones que de frente no se ven. Medidas en pixeles del dibujo (168).
const HI = { lado: 168, corte: 78, cab: 56, rec: 92, e: 2 / 3, x: 126, y: 32, rx: 90, ry: 27 };   // e: unidades de diseño por pixel
const hFoto = (x, y) => [HI.x + (x + 4) / 784 * 112, HI.y + (y + 24) / 784 * 112];                 // un punto de la foto de geo.py
const hRec = (x, y) => [HI.rx + ((x * 0.87 - 388) / 846.7 + 0.5) * HI.rec * HI.e, HI.ry + ((y * 0.87 - 368) / 846.7 + 0.5) * HI.rec * HI.e];
// cada fila: [nombre, accion(es), ¿se esta usando?, el punto del aparato, {y, pct, recta: la linea sin codo, cana: a que altura del stick esta, para seguirlo cuando se inclina}]
const HOTAS_IZQ = [   // la palanca (mano izquierda), en el orden en que estan los botones para que las lineas no se crucen
  ['R2', ['Chapitas'], () => HBt(8), hRec(452, 325)],
  ['□', ['Brake'], () => HBt(4), hRec(140, 290)], ['✕', ['EyectaRas'], () => HBt(5), hRec(190, 392)],
  ['○', ['Boost'], () => HBt(6), hRec(222, 500), { recta: true }], ['△', ['Radar'], () => HBt(7), hRec(122, 625)],
  ['L2', ['Secund'], () => HBt(9), hRec(446, 482)], ['hotasRocker', ['Roll'], () => Math.abs(HV.roll) > 0.35, hRec(600, 545)],
  ['hotasPalanca', ['Mant'], () => false, hFoto(40, 400), { pct: true }],
];
const HOTAS_DER = [   // el stick (mano derecha), y abajo los dos botones de la base
  ['HAT', ['HatMira'], () => HV.hat >= 0, hFoto(437, 53), { cana: 53 }],   // (9/12: el hat corre la mira)
  ['L3', ['MiraB'], () => HBt(3), hFoto(511, 53), { cana: 53 }], ['R3', ['Tempo'], () => HBt(2), hFoto(529, 76), { cana: 76 }],
  ['L1', ['Msl'], () => HBt(1), hFoto(486, 88), { cana: 88 }], ['hotasGatillo', ['GunMira'], () => HBt(0), hFoto(424, 116), { cana: 116 }],
  ['hotasStick', ['Direccion'], () => Math.hypot(HV.x, HV.y) > 0.35, hFoto(515, 250), { cana: 250 }],
  ['hotasTwist', ['Roll'], () => Math.abs(HV.roll) > 0.35, hFoto(545, 348), { cana: 348 }],
  ['ST', ['Pause'], () => HBt(11), hFoto(434, 546), { y: 124 }],
  ['SE', ['Chancha', 'EyectaPrep'], () => HBt(10), hFoto(386, 562), { y: 134.5 }],   // (24/12: un toque el Hercules, mantenido prepara la eyeccion)
];
function dibujarHotas() {
  // el aparato, con la palanca y el stick donde estan los de verdad
  const ej = v => v > 0.35 ? 1 : v < -0.35 ? -1 : 0, ix = ej(HV.x), iy = -ej(HV.y);   // iy: 1 = empujado hacia adelante
  if (IMG_HOTAS.ok) {
    const L = HI.lado, a = L - HI.cab, p = Math.max(0, Math.min(4, Math.round(HV.gas * 4))), s = (iy + 1) * 3 + ix + 1;
    ctx.save(); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(IMG_HOTAS.m, p * HI.corte, 0, HI.corte, L, HI.x, HI.y, HI.corte * HI.e, L * HI.e);
    ctx.drawImage(IMG_HOTAS.m, 5 * HI.corte + s * a, 0, a, L, HI.x + HI.cab * HI.e, HI.y, a * HI.e, L * HI.e);
    ctx.drawImage(IMG_HOTAS.m, 5 * HI.corte + 9 * a, 0, HI.rec, HI.rec, HI.rx, HI.ry, HI.rec * HI.e, HI.rec * HI.e);
    ctx.restore();
  }
  // adonde queda un punto del stick a esa altura cuando se inclina (los 5 grados y el angulo de camara de geo.py)
  const corrido = ([x, y], h) => { const k = (420 - h) / 0.857 * 0.0872 * 112 / 784; return [x + k * (ix * 0.866 - iy * 0.5), y - k * (ix * 0.257 + iy * 0.446)]; };
  const fila = (lista, x, al) => lista.forEach(([n, acs, vivo, punto, o = {}], k) => {
    const y = o.y ?? 40 + k * 10.5, prendido = vivo(), color = prendido ? '#ffd23f' : colorDe(acs[0]);
    const nom = n.startsWith('hotas') ? T(n) : n, der = al === 'right';
    let txt = acs.map(ac => T('ctrl' + ac)).join(' / ');
    if (o.pct) txt += '  ' + Math.round(HV.gas * 100) + ' %';
    if (IMG_HOTAS.ok) {   // la linea: derecha desde el texto y despues en diagonal hasta el boton
      const [px, py] = o.cana ? corrido(punto, o.cana) : punto, x0 = x + (der ? 1.5 : -2.5), sg = der ? 1 : -1;
      const largo = Math.abs(px - x0), codo = o.recta ? x0 : x0 + sg * Math.max(0, largo - Math.abs(py - y));
      for (const [c, w] of [['rgba(5,6,8,0.85)', 1.3], [color, prendido ? 0.8 : 0.45]]) {
        ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(codo, y); ctx.lineTo(px, py); ctx.stroke();
      }
      const r = prendido ? 1.7 : 0.75;
      ctx.fillStyle = '#050608'; ctx.fillRect(px - r - 0.4, py - r - 0.4, 2 * r + 0.8, 2 * r + 0.8);
      ctx.fillStyle = color; ctx.fillRect(px - r, py - r, 2 * r, 2 * r);
    }
    const gl = [{ ...botonDe(nom), vivo: prendido }], wN = glifos.medir(gl, ALTO_B) + 2.6;
    ctx.font = FUENTE_P + 'px monospace';
    const wT = ctx.measureText(txt).width, x0 = der ? x - wN - wT : x;
    glifos.dibujar(gl, x0, y - ALTO_B / 2, ALTO_B); ctx.textAlign = 'left';
    ctx.font = FUENTE_P + 'px monospace';
    placa(txt, x0 + wN, y, 'left');
    ctx.fillStyle = color; ctx.fillText(txt, x0 + wN, y);
  });
  fila(HOTAS_IZQ, 90, 'right');
  fila(HOTAS_DER, 242, 'left');
}

// EL TECLADO ENTERO (22/11, el autor: "en CONTROLES, una pestaña DISPOSICION con el joystick del tutorial; y muestra
// TECLADO y JOYSTICK, resaltando en el teclado las teclas que participan, el resto solo grises"). La distribucion es
// la de un teclado de verdad (bloque principal, flechas y numpad); que tecla hace que sale de TECLAS, la misma lista de
// la lamina del tutorial, asi no hay dos versiones de los controles.
const COMPLETO = (() => {
  const k = [], fila = (f, c0, ts, w = 1) => ts.forEach((t, i) => k.push({ id: t, t, c: c0 + i * w, f, w }));
  k.push({ id: 'ESC', t: 'ESC', c: 0, f: 0 }); fila(0, 1.5, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']);
  k.push({ id: 'TAB', t: 'TAB', c: 0, f: 1, w: 1.5 }); fila(1, 1.5, ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P']);
  k.push({ id: 'ENTER', t: 'ENTER', c: 11.5, f: 1, w: 1.6 });
  k.push({ id: 'CAPS', t: 'CAPS', c: 0, f: 2, w: 1.8 }); fila(2, 1.8, ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ']);
  k.push({ id: 'LSHIFT', t: 'SHIFT', c: 0, f: 3, w: 2.3 }); fila(3, 2.3, ['Z', 'X', 'C', 'V', 'B', 'N', 'M']);
  k.push({ id: 'RSHIFT', t: 'SHIFT', c: 9.3, f: 3, w: 3.8 });
  k.push({ id: 'LCTRL', t: 'CTRL', c: 0, f: 4, w: 1.5 }, { id: 'LALT', t: 'ALT', c: 1.5, f: 4, w: 1.3 },
    { id: 'SPACE', t: 'ESPACIO', c: 2.8, f: 4, w: 6.4 }, { id: 'RALT', t: 'ALT', c: 9.2, f: 4, w: 1.3 }, { id: 'RCTRL', t: 'CTRL', c: 10.5, f: 4, w: 1.6 });
  k.push({ id: 'UP', t: '↑', c: 14.6, f: 3 }, { id: 'LEFT', t: '←', c: 13.6, f: 4 }, { id: 'DOWN', t: '↓', c: 14.6, f: 4 }, { id: 'RIGHT', t: '→', c: 15.6, f: 4 });
  [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3']].forEach((r, i) => r.forEach((t, j) => k.push({ id: 'N' + t, t, c: 17.4 + j, f: 1 + i })));
  k.push({ id: 'N0', t: '0', c: 17.4, f: 4, w: 2 });
  return k;
})();
const FLECHA_ID = { '↑': 'UP', '←': 'LEFT', '↓': 'DOWN', '→': 'RIGHT' };
/** La tecla de TECLAS → su id en el teclado entero (SHIFT y CTRL por lado, los numeros del numpad aparte). */
const idDe = k => k.t === 'SHIFT' ? (k.c < 5 ? 'LSHIFT' : 'RSHIFT') : k.t === 'CTRL' ? (k.c < 5 ? 'LCTRL' : 'RCTRL')
  : k.t === 'ESPACIO' ? 'SPACE' : FLECHA_ID[k.t] || (/^\d$/.test(k.t) && k.c >= 13 ? 'N' + k.t : k.t);
// LAS TECLAS HORNEADAS (24/12, tools/blender/hotas/): el teclado entero dos veces, apagado arriba y prendido abajo; cada tecla se copia de
// donde esta. El paso es de 13 pixeles del dibujo, de 2/3 de unidad cada uno; las letras las escribe el juego.
const TE = { e: 2 / 3, paso: 13, x: 8, y: 7, w: 280, h: 80 }, KT = TE.paso * TE.e, CABE = new Map(COMPLETO.map(k => [k.id, k]));
/** Una tecla prendida en (x, y); `w`: su ancho en el dibujo si no es el de siempre (se copian las dos puntas). */
function teclaPrendida(id, x, y, w) {
  const k = CABE.get(id), a = Math.round(k.c * TE.paso), n = Math.round((k.c + (k.w || 1)) * TE.paso) - a, m = Math.min(n, Math.round((w || n * TE.e) / TE.e)), i = m >> 1;
  const trozo = (sx, d, l) => ctx.drawImage(IMG_TECLADO.m, sx, TE.h + TE.y + k.f * TE.paso, l, TE.paso, x + d * TE.e, y, l * TE.e, KT);
  ctx.save(); ctx.imageSmoothingEnabled = false; trozo(TE.x + a, 0, i); trozo(TE.x + a + n - (m - i), i, m - i); ctx.restore();
  return m * TE.e;
}
/** Lo escrito en la tecla y la raya del color de su familia, en el canto de adelante. */
function rotuloEn(t, x, y, w, ac, px) {
  if (ac) { ctx.fillStyle = colorDe(ac); ctx.fillRect(x + 1.34, y + 9 * TE.e, w - 3.35, 2 * TE.e); }
  ctx.textAlign = 'center'; ctx.font = `bold ${px}px monospace`; ctx.fillStyle = ac ? TINTA : '#66727a'; ctx.fillText(rotuloTecla(t), x + w / 2 - 0.33, y + 3.6);
}
// EL MOUSE (24/12, el autor: "El teclado deberia ser SOLO TECLADO o mano izquierda teclado mano derecha mouse"): dos laminas; en la del mouse, el
// teclado va sin las flechas ni el numpad y al lado el mouse (assets/ui/raton.png, 56 x 80 px, tambien de tools/blender/hotas/)
const IMG_RATON = imagen('../assets/ui/raton.png');
const conPalabras = t => t.replace(/CLIC_(IZQ|DER|RUEDA)/g, (m, l) => T('mando' + m));
const DEL_RATON = [   // [que se toca, que hace, el punto del dibujo, el alto del rotulo]
  [[{ k: 'raton', b: 'izq' }], 'Gun', [17, 24], 0], [[{ k: 'raton', b: 'rueda' }], 'Mant', [27, 26], 10], [[{ k: 'raton', b: 'med' }], 'Secund', [28, 30], 20],
  [[{ k: 'raton', b: 'der' }], 'MiraB', [40, 32], 30], [[{ k: 'raton', b: 'der' }, { k: 'txt', t: '+' }, { k: 'raton', b: 'izq' }], 'Msl', null, 40]];
function dibujarRaton(x, y) {
  if (IMG_RATON.ok) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(IMG_RATON.m, x, y, 56 * TE.e, 80 * TE.e); ctx.restore(); }
}
/** Las teclas que se usan, segun donde esta la mano derecha. */
const teclasDe = raton => (raton ? TECLAS.filter(k => !FLECHA_ID[k.t]) : TECLAS);
// EL TECLADO PERSONALIZADO (24/12, core/tec_mio.js): la accion → la fila de CONTROLES de la que toma el color y el nombre
const FILA_TEC = { Izq: 'Fly', Der: 'Fly', RolIzq: 'Roll', RolDer: 'Roll', Tanque: 'Secund', Bomba: 'Secund', TallerT: 'Taller' };
const idTecla = c => c === 'Space' ? 'SPACE' : c === 'ShiftLeft' ? 'LSHIFT' : c === 'ShiftRight' ? 'RSHIFT' : c === 'Tab' ? 'TAB' : c.replace('Numpad', 'N').replace(/^Key|^Digit/, '');
/** La lista de acciones de la pantalla PERSONALIZADA: cada una con su tecla; el cursor (game.js mioNav) anda por aca. */
function listaTec(yl) {
  const ids = Object.keys(tec.mapa), cols = 4, cw = 74, xl = (W - cols * cw) / 2 + 2, alto = 7.9, filas = Math.ceil(ids.length / cols);
  ids.forEach((ac, i) => {
    const x = xl + Math.floor(i / filas) * cw, y = yl + (i % filas) * alto, gl = glifos.glifosDe(nombreTec(tec.mapa[ac][0]), false), wN = 19, txt = (bTec.distinta(ac) ? '● ' : '') + T('tec_' + ac);
    ctx.textAlign = 'left'; ctx.font = 'bold 4.5px monospace'; const w = Math.min(cw - wN - 4, ctx.measureText(txt).width), on = elegida(ac, x + wN, y, w);
    glifos.dibujar(gl, x + wN - 2.5 - glifos.medir(gl, 6.6), y - 3.3, 6.6); ctx.textAlign = 'left'; ctx.font = 'bold 4.5px monospace';
    ctx.fillStyle = on ? TINTA : colorDe(FILA_TEC[ac] || ac); ctx.fillText(txt, x + wN, y, cw - wN - 4); itemsMio.push({ ac, x, y });
  });
}
function dibujarTecladoCompleto() {
  const raton = ratonActivo() && !editando;   // (armandola va el teclado entero: la mano derecha no se cambia)
  const K = KT, todo = raton ? 13.1 : 20.4, ancho = todo * K, x0 = raton ? 24 : Math.round((W - ancho) / 2 * 1.5) / 1.5, y0 = 38, png = IMG_TECLADO.ok;
  const usa = new Map();
  const suyo = editando || tecMia(), marca = editando ? idTecla((tec.mapa[tec.sel] || [''])[0]) : ''; if (editando) itemsMio.length = 0;
  if (suyo) for (const ac in tec.mapa) usa.set(idTecla(tec.mapa[ac][0]), FILA_TEC[ac] || ac);
  for (const k of teclasDe(raton)) if (!usa.has(idDe(k)) && (!suyo || FLECHA_ID[k.t] || k.t === 'ESC')) usa.set(idDe(k), k.ac);
  if (png) {   // (con el mouse: el bloque principal y el borde derecho del marco)
    const borde = 7, corte = Math.round(TE.x + todo * TE.paso), trozo = (sx, d, l) => ctx.drawImage(IMG_TECLADO.m, sx, 0, l, TE.h, x0 + (d - TE.x) * TE.e, y0 - TE.y * TE.e, l * TE.e, TE.h * TE.e);
    ctx.save(); ctx.imageSmoothingEnabled = false; if (raton) { trozo(0, 0, corte); trozo(TE.w - borde, corte, borde); } else trozo(0, 0, TE.w); ctx.restore();
  }
  else { ctx.fillStyle = '#151b1f'; ctx.strokeStyle = BORDE; ctx.lineWidth = 0.6; redondo(x0 - 3, y0 - 3, ancho + 6, K * 5 + 5, 3); ctx.fill(); ctx.stroke(); }
  for (const k of COMPLETO) {
    if (k.c >= todo) continue;
    const ac = usa.get(k.id), x = x0 + k.c * K, y = y0 + k.f * K, w = (k.w || 1) * K - 1.6;
    if (png) { const xs = x0 + Math.round(k.c * TE.paso) * TE.e, ws = ac ? teclaPrendida(k.id, xs, y) : (k.w || 1) * K; rotuloEn(k.t, xs, y, ws, ac, k.t.length > 2 ? 2.9 : 4); if (k.id === marca) { ctx.strokeStyle = P.acento; ctx.lineWidth = 1.2; ctx.strokeRect(xs - 0.3, y - 0.3, ws, K - 0.4); } continue; }
    ctx.fillStyle = ac ? '#5b666c' : '#1d2428'; redondo(x, y + 1, w, K - 2.6, 1.4); ctx.fill();
    ctx.fillStyle = ac ? '#d9dfe2' : '#2b3439'; redondo(x, y, w, K - 3.4, 1.4); ctx.fill();
    if (ac) { ctx.fillStyle = colorDe(ac); ctx.fillRect(x + 1, y + K - 5.4, w - 2, 1.1); }
    ctx.textAlign = 'center'; ctx.font = `bold ${k.t.length > 2 ? 2.9 : 4}px monospace`; ctx.fillStyle = ac ? TINTA : '#56636a';
    ctx.fillText(rotuloTecla(k.t), x + w / 2, y + (K - 3.4) / 2);
  }
  if (editando) { listaTec(y0 + K * 5 + 9.5); botonesMio(); return; }
  // LA LEYENDA, abajo: cada accion con su color y sus teclas (la tabla de CONTROLES)
  const vistos = [...new Set(teclasDe(raton).map(k => k.ac))], cols = 4, xl = raton ? 24 : x0, cw = (W - 2 * xl) / cols, yl = y0 + K * 5 + 9;
  ctx.textAlign = 'left';
  vistos.forEach((ac, i) => {
    const x = xl + (i % cols) * cw, y = yl + Math.floor(i / cols) * 10;
    ctx.fillStyle = colorDe(ac); ctx.fillRect(x, y - 1.5, 3, 3);
    ctx.font = 'bold 4px monospace'; ctx.fillText(T('ctrl' + ac), x + 5, y, cw - 7);
    ctx.font = '3.4px monospace'; ctx.fillStyle = P.dim; ctx.fillText(conPalabras(T('ctrl' + ac + 'K')), x + 5, y + 4.2, cw - 7);
  });
  if (!raton) return;
  const xm = 166, ym = 34, xt = 219, yt = 40;
  dibujarRaton(xm, ym);
  for (const [gl, ac, punto, dy] of DEL_RATON) {
    const y = yt + dy, col = colorDe(ac), w = glifos.medir(gl, 9);
    if (punto) {
      const px = xm + punto[0] * TE.e, py = ym + punto[1] * TE.e, codo = Math.max(px, xt - 3 - Math.abs(py - y));
      for (const [c, l] of [['rgba(5,6,8,0.85)', 1.3], [col, 0.45]]) { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(xt - 2, y); ctx.lineTo(codo, y); ctx.lineTo(px, py); ctx.stroke(); }
      ctx.fillStyle = '#050608'; ctx.fillRect(px - 1.15, py - 1.15, 2.3, 2.3); ctx.fillStyle = col; ctx.fillRect(px - 0.75, py - 0.75, 1.5, 1.5);
    }
    glifos.dibujar(gl, xt, y - 4.5, 9); ctx.textAlign = 'left'; ctx.font = 'bold 4px monospace'; ctx.fillStyle = col; ctx.fillText(T('ctrl' + ac), xt + w + 3, y, W - 6 - xt - w);
  }
  ctx.textAlign = 'left'; ctx.font = '3.6px monospace'; ctx.fillStyle = '#c9d2d6'; ctx.fillText(T('mandoRaton'), xl, yl + Math.ceil(vistos.length / cols) * 10 + 2, W - 2 * xl);
}

function flechita(x, y, d, col) {
  const [ux, uy] = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }[d], sx = -uy, sy = ux;
  ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(x + ux * 1.8, y + uy * 1.8); ctx.lineTo(x + sx * 1.4, y + sy * 1.4); ctx.lineTo(x - sx * 1.4, y - sy * 1.4);
  ctx.closePath(); ctx.fill();
}

/** EL MANDO del medio: cuerpo claro con las dos manijas, y sus botones en chiquito (los de color, en color). */
function cuerpoXbox(cx, cy) {
  ctx.lineWidth = 0.8; ctx.strokeStyle = LINEA;
  // los gatillos y bompers, asomando por arriba
  ctx.fillStyle = SOMBRA;
  for (const s of [-1, 1]) { redondo(cx + s * 24 - 7, cy - 21, 14, 6, 2.5); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#8c969b';
  for (const s of [-1, 1]) { redondo(cx + s * 22 - 8, cy - 17, 16, 4, 1.8); ctx.fill(); ctx.stroke(); }
  // el cuerpo: la panza y las dos manijas
  ctx.fillStyle = CLARO;
  ctx.beginPath(); ctx.ellipse(cx - 22, cy + 10, 11, 17, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx + 22, cy + 10, 11, 17, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  redondo(cx - 33, cy - 15, 66, 24, 10); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx - 22, cy + 10, 10.2, 16.2, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 22, cy + 10, 10.2, 16.2, -0.4, 0, Math.PI * 2); ctx.fill();
  redondo(cx - 32.2, cy - 14.2, 64.4, 22.4, 9.4); ctx.fill();
  // la luz del boton del medio y BACK / START
  ctx.fillStyle = '#f4f7f8'; ctx.beginPath(); ctx.arc(cx, cy - 8, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = SOMBRA; ctx.lineWidth = 0.5; ctx.stroke();
  ctx.fillStyle = SOMBRA;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * 7, cy - 2, 1.5, 0, Math.PI * 2); ctx.fill(); }
  // los sticks (izquierdo arriba, derecho abajo, como el de Xbox) y la cruceta
  const stick = (x, y) => {
    ctx.fillStyle = '#3a4246'; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#20272a'; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
  };
  stick(cx - 20, cy - 5); stick(cx + 9, cy + 6);
  ctx.fillStyle = '#3a4246'; ctx.fillRect(cx - 11, cy + 1, 3, 9); ctx.fillRect(cx - 14, cy + 4, 9, 3);
  // los cuatro de color
  for (const [dx, dy, c] of [[0, -4, '#f2c230'], [4, 0, '#e8463a'], [-4, 0, '#3a8ee8'], [0, 4, '#4cc35a']]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx + 21 + dx, cy - 5 + dy, 1.9, 0, Math.PI * 2); ctx.fill();
  }
}

/** UN BOTON EN GRANDE (el de la columna, con su rotulo al lado). Devuelve donde arranca el texto. */
function botonGrande(b, t) {
  const { x, y } = b;
  ctx.lineWidth = 0.7; ctx.strokeStyle = LINEA;
  if (b.k === 'gat') {
    // el gatillo: una pala de costado, clara, con su nombre abajo
    ctx.fillStyle = CLARO; ctx.beginPath();
    ctx.moveTo(x - 4, y + 4); ctx.lineTo(x - 4, y + 1); ctx.quadraticCurveTo(x - 2, y - 4, x + 1, y - 5);
    ctx.lineTo(x + 3, y - 5); ctx.lineTo(x + 4, y + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    etiqueta(b.t, x + 0.5, y + 1.8, 2.8, '#5b666c');
    return x + 8;
  }
  if (b.k === 'bum') {
    ctx.fillStyle = CLARO; redondo(x - 6, y - 2.5, 12, 5, 2); ctx.fill(); ctx.stroke();
    etiqueta(b.t, x + 1.5, y + 0.2, 2.8, '#5b666c');
    return x + 9;
  }
  if (b.k === 'cara') {
    ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    etiqueta(b.t, x, y + 0.3, 4.2, '#ffffff');
    return x + 7;
  }
  if (b.k === 'menu') {
    ctx.fillStyle = CLARO; redondo(x - 4, y - 2.5, 8, 5, 2.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = LINEA; for (let i = -1; i <= 1; i++) ctx.fillRect(x - 1.6, y - 0.25 + i * 1.2, 3.2, 0.5);
    return x + 7;
  }
  if (b.k === 'stick') {
    // la perilla con sus cuatro flechas rojas, y el hongo que va y viene
    ctx.fillStyle = '#3a4246'; ctx.beginPath(); ctx.arc(x, y, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (const d of b.dirs) {
      const [ux, uy] = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }[d];
      flechita(x + ux * 6.6, y + uy * 6.6, d, '#e8463a');
    }
    const fase = Math.floor(t * 1.1) % 4, dd = 'urdl'[fase], k = Math.min(1, (t * 1.1 % 1) * 3) * 1.4;
    const [ox, oy] = { u: [0, -k], d: [0, k], l: [-k, 0], r: [k, 0] }[dd];
    ctx.fillStyle = '#5b666c'; ctx.beginPath(); ctx.arc(x + ox, y + oy, 3.4, 0, Math.PI * 2); ctx.fill();
    etiqueta(b.t, x + ox, y + oy + 0.2, 3.6, '#c9d1d5');
    return x + 10;
  }
  // la cruceta: cuatro brazos, el de arriba encendido
  ctx.fillStyle = '#3a4246';
  ctx.fillRect(x - 1.6, y - 5, 3.2, 10); ctx.fillRect(x - 5, y - 1.6, 10, 3.2);
  ctx.strokeRect(x - 1.6, y - 5, 3.2, 10); ctx.strokeRect(x - 5, y - 1.6, 10, 3.2);
  ctx.fillStyle = '#3a4246'; ctx.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
  ctx.fillStyle = '#f4f7f8';
  const brazo = 'urdl'[Math.floor(t * 1.1) % 4];
  const [bx, by] = { u: [0, -3.3], d: [0, 3.3], l: [-3.3, 0], r: [3.3, 0] }[brazo];
  ctx.fillRect(x + bx - 1.1, y + by - 1.1, 2.2, 2.2);
  return x + 8;
}

// LOS JOYSTICKS (24/12, el autor, despues del HOTAS: "Y si con el mismo estilo hacemos un joystick y un teclado?"): el de Xbox y el de
// PlayStation, horneados con tools/blender/hotas/. Con uno de PlayStation enchufado sale ese, con SUS nombres; si no, el de Xbox. (Antes, 22/11, era el
// PNG assets/ui/mando_xbox.png.) Sin la imagen cargada, queda el dibujo de arriba.
const IMG_XBOX = imagen('../assets/ui/mando_xbox_px.png'), IMG_PS = imagen('../assets/ui/mando_ps_px.png');
const MI = { x: 104, y: 37, e: 2 / 3 };   // 168 x 124 pixeles del dibujo, de 2/3 de unidad cada uno
// donde esta cada boton, en pixeles del dibujo (los escribe tools/blender/hotas/mandos.py), y la fila de su rotulo
const EN_XBOX = { LT: [40.3, 34.0, 44], LB: [36.5, 41.3, 53.5], L: [35.7, 73.5, 72], '✚▲': [60.7, 86.8, 88], '✚◄': [54.4, 92.5, 97.5], '✚▼': [60.7, 98.2, 107], '✚►': [66.9, 92.5, 121],
  BACK: [68.7, 70.5, 33], START: [99.3, 70.5, 33], RT: [127.7, 34.0, 44], RB: [131.5, 41.3, 53.5], X: [121, 70.3, 62.8], Y: [132.3, 59.9, 72.2], B: [143.7, 70.4, 81.7], A: [132.3, 81, 91.2], R: [106.3, 94.7, 103] };
const EN_PS = { LT: [40.3, 33.1, 44], LB: [36.5, 40.4, 53.5], L: [60.7, 88.9, 97.5], '✚▲': [35.3, 61.6, 66], '✚◄': [28.6, 67.7, 75.5], '✚▼': [35.3, 73.8, 85], '✚►': [42.1, 67.7, 121],
  BACK: [54.3, 54.8, 33], START: [113.7, 54.8, 33], RT: [127.7, 33.1, 44], RB: [131.5, 40.4, 53.5], X: [121.7, 67.8, 62.8], Y: [132.7, 57.8, 71.6], B: [143.7, 68, 81.7], A: [132.7, 78.2, 91.2], R: [107.3, 88.9, 103] };
const NOM_PS = { LT: 'L2', LB: 'L1', RT: 'R2', RB: 'R1', Y: '△', B: '○', X: '□', A: '✕', BACK: 'SHARE', START: 'OPTIONS' };
// `al`: de que lado va el texto — 'izq' / 'der' (las columnas), 'arrI' / 'arrD' (arriba, hacia afuera del medio), 'aba' (abajo)
const PUNTAS = [
  { n: 'LT', al: 'izq', ac: ['Mant'] },                       // LT: mantener la altura (22/11)
  { n: 'LB', al: 'izq', ac: [] },   // (9/12: la concentracion paso a RB)
  // (23/11, el autor: "reduzcamos el ESQUIVAR y todo el resto solo por DIRECCION DE VUELO"): un renglon
  { n: 'L', al: 'izq', ac: ['Direccion'], l3: true },
  { n: '✚▲', al: 'izq', ac: ['EyectaRas'] },   // (9/12: + el toque del rasante, en UN renglon; eyectar, con la eyeccion preparada)
  { n: '✚◄', al: 'izq', ac: ['EyectaPrep'] },        // (9/12: preparar / cancelar la eyeccion)
  { n: '✚▼', al: 'izq', ac: ['Secund'] },                    // (9/12: la rueda del secundario)
  { n: '✚►', al: 'aba', ac: ['Chancha'] },
  { n: 'BACK', al: 'arrI', ac: [] },                // (22/12: sin uso, hay una sola camara)
  { n: 'START', al: 'arrD', ac: ['Pause'] },
  { n: 'RT', al: 'der', ac: ['Boost'] },
  { n: 'RB', al: 'der', ac: ['Tempo'] },
  { n: 'X', al: 'der', ac: ['Msl'], baja: true },                      // (23/11: soltar secundaria) (`baja`: la linea llega desde arriba, para no cruzar la Y)
  { n: 'Y', al: 'der', ac: ['Especial'] },                 // (23/11: el radar; el autor: "la Y seria ACTIVAR ESPECIAL (si tiene)")
  { n: 'B', al: 'der', ac: ['Chapitas'] },
  { n: 'A', al: 'der', ac: ['GunRas'] },           // (9/12, el autor: "marcar la A como disparar cañon / acertar rasante")
  { n: 'R', al: 'der', ac: ['Roll', 'Brake', 'MiraB'], r3: true, flechas: true },
];
// EL MODO REGULADOR (7/12, core/input.js): LT es el auxiliar (con el stick der. vertical, el gas), RB mantener-y-soltar la
// bomba (LT + RB cancela), R3 el freno; LB la concentracion como siempre
const PUNTAS_REG = { LT: ['MiraSec'], LB: ['Boost'],   // (9/12, el autor: "pasar los disparos a LB y la mira de bomba a LT")
  RB: ['Tempo'], R: ['Roll', 'Pan'],
  // (24/12, docs/sistemas/CONTROLES_ANALISIS.md) A y RT el cañon, X la bomba, L3 el freno, R3 la rueda de armas; la potencia en la cruceta ▲ ▼
  RT: ['Gun'], X: ['MslMira'], A: ['GunRas'], '✚▲': ['GasEyecta'], '✚▼': ['MantBaja'], '✚►': ['Cambio'], BACK: ['Chancha'] };   // (9/12, el autor: "CONCENTRACION en RB y bomba en LB")   // (9/12: RB solo mira; X suelta el secundario)   // (8/12: el gas paso al R3; LB libre)   // (R3: el freno — mandoR3Freno)
// …y con la configuracion CLASICA: LB el cañon, X suelta, L3 el freno, R3 + stick der. la potencia, la rueda en ▼
const PUNTAS_REG_V = { LT: ['MiraSec'], LB: ['Gun'],   // (9/12, el autor: "pasar los disparos a LB y la mira de bomba a LT")
  RB: ['Tempo'], R: ['Roll', 'Pan'] };   // (9/12, el autor: "CONCENTRACION en RB y bomba en LB")   // (9/12: RB solo mira; X suelta el secundario)   // (8/12: el gas paso al R3; LB libre)   // (R3: el freno — mandoR3Freno)
const acPunta = p => cfg.vert === 'reg' && (mandoNuevo() ? PUNTAS_REG : PUNTAS_REG_V)[p.n] || p.ac;
const FUENTE_P = 3.8, RENGLON = 4.4, ALTO_B = 7, FUENTE_L = FUENTE_P, RENGLON_L = RENGLON;
/** El boton de un rotulo con el dibujo de siempre (render/botones.js): 'LT', '△', 'L' (el stick), '✚▲' (la cruceta), 'GATILLO'… */
const botonDe = n => (n === 'L' || n === 'R' ? { k: 'stick', lado: n, dirs: [] } : n[0] === '✚' ? { k: 'cruceta', dir: { '▲': 'u', '▼': 'd', '◄': 'l', '►': 'r' }[n[1]] }
  : /^[✕○□△ABXY]$/.test(n) ? { k: 'cara', t: n } : { k: 'hombro', t: n });
/** El rotulo del boton: los sticks dicen STICK L / STICK R (con su clic, L3 / R3, en su renglon), la cruceta su flecha. */
const stickNom = n => (n === 'L' || n === 'R' ? T('mandoStick') + ' ' + n : n[0] === '✚' ? T('mandoCruz') + ' ' + n.slice(1) : n);

function placa(txt, x, y, al) {
  const w = ctx.measureText(txt).width, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x;
  ctx.save(); ctx.fillStyle = 'rgba(8,12,15,0.82)'; redondo(x0 - 1.2, y - 2.4, w + 2.4, 4.8, 1.4); ctx.fill(); ctx.restore();
}

// LAS FLECHITAS DEL STICK DERECHO (23/11, el autor: "rolar tiene izquierda y derecha, trayecto de bomba flechita hacia
// abajo"): en la lamina, la direccion del stick antes de la accion
// (y el ▲: EL FRENO, con LT — 23/11, el autor: "si llamas hacia arriba tiene que estar dentro del mismo bloque donde
// estan todos los sentidos y el R3")
const FLECHA_PAD = { Roll: '◄ ► ', Brake: '▲ ', MiraB: '▼ ', GasSube: '▲ ▼ ', Pan: '▲ ▼ ' };
const TXT_PAD = { Brake: 'mandoFrenoLT', GasSube: 'ctrlMant' };   // (REGULADOR: ▲ ▼ GAS)
// (el icono del stick, `letraStick`, vive en render/glifos.js: lo usan tambien las piruetas, las cartas y el HUD)
// MI CONFIGURACION (24/12, core/mando_mio.js): los rotulos salen de lo que eligio el jugador, cada accion en SU boton (el ultimo de la combinacion, con
// los otros adelante). `itemsMio`: donde quedo cada una, para moverse entre ellas en CONTROLES (game.js mioNav)
const IDX = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, BACK: 8, START: 9, L: 10, R: 11, '✚▲': 12, '✚▼': 13, '✚◄': 14, '✚►': 15 };
const DIBUJA_MIO = { Gun: 'Gun', Gun2: 'Gun', Mant: 'GasEyecta', MiraB: 'MiraSec' };
let editando = false, B = bMio;   // `B`: el borrador que se dibuja (el joystick o el teclado)
export const itemsMio = [];
function lineasMio(p) {
  const i = IDX[p.n], m = mio.mapa, out = [], stick = p.n === 'L' || p.n === 'R';
  // (lo que no se puede cambiar, en la pantalla PERSONALIZADA va apagado y lo dice)
  const fijo = editando ? ' · ' + T('mioFijo') : '';
  if (p.n === 'START') return [[T('ctrlPause') + fijo, editando ? P.dim : colorDe('Pause')]];
  if (stick) for (const ac of acPunta(p)) out.push([(p.flechas ? FLECHA_PAD[ac] || '' : '') + T('ctrl' + ac) + fijo, editando ? P.dim : colorDe(ac)]);
  for (const ac in m) {
    const c = m[ac]; if (c[c.length - 1] !== i) continue;
    const antes = c.slice(0, -1).map(k => padTexto(nombreCombo([k])).replace(/^(cruceta|d-pad) /i, '') + ' + ').join('');
    const d = DIBUJA_MIO[ac] || (ac === 'Msl' && !c.some(k => m.MiraB.includes(k)) ? 'MslMira' : ac);
    out.push([(bMio.distinta(ac) ? '● ' : '') + antes + (stick && ac === 'Secund' && c.length === 1 && p.n === 'R' ? T('mandoR3Arma') : (stick ? p.n + '3: ' : '') + T('ctrl' + d) + (ac === 'Secund' ? ' + STICK R' : '')), colorDe(d), ac]);
  }
  return out;
}
function dibujarPadPng(ps) {
  const suyo = mandoMio(); if (suyo) itemsMio.length = 0;
  // en la pantalla PERSONALIZADA la letra es mas grande: 26 px en 1080p, el minimo de las guias de accesibilidad de Xbox para jugar lejos (XAG 101)
  const FUENTE_P = editando ? 4.8 : FUENTE_L, RENGLON = editando ? 5.7 : RENGLON_L;
  const e = MI.e, EN = ps ? EN_PS : EN_XBOX;
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage((ps ? IMG_PS : IMG_XBOX).m, MI.x, MI.y, 168 * e, 124 * e); ctx.restore();
  const filas = PUNTAS.map(p => {
    const [bx, by, yf] = EN[p.n], y = yf + 7;
    if (suyo) { const l = lineasMio(p); if (!l.length) l.push([T('mandoSinUso'), P.dim]); return { p, y: y - (l.length > 1 && p.n !== 'L' && p.n !== 'R' ? (l.length - 1) * RENGLON / 2 : 0), lineas: l, x: MI.x + bx * e, yb: MI.y + by * e }; }
    const lineas = acPunta(p).map(ac => [(p.flechas ? FLECHA_PAD[ac] || '' : '') + T(p.flechas && TXT_PAD[ac] || 'ctrl' + ac), colorDe(ac)]);
    if (p.r3) lineas.push(cfg.vert === 'reg' ? mandoNuevo() ? [T('mandoR3Arma'), colorDe('Secund')] : [T('mandoR3Gas'), colorDe('RegAux')] : [T('mandoR3'), colorDe('TiraB')]);
    if (p.l3) lineas.push(cfg.vert === 'reg' ? ['L3: ' + T('ctrlBrake').toUpperCase(), colorDe('Brake')] : [T('mandoL3'), colorDe('Rasante')]);
    if (!lineas.length) lineas.push([T('mandoSinUso'), P.dim]);
    return { p, y, lineas, x: MI.x + bx * e, yb: MI.y + by * e };
  });
  // con mas renglones en un boton, las filas de su columna se corren para no pisarse
  if (suyo) for (const al of ['izq', 'der']) {
    const c = filas.filter(f => f.p.al === al).sort((a, b) => a.y - b.y), fin = f => f.y + (f.lineas.length - 1) * RENGLON, D = Math.max(RENGLON * 1.35, 6.6);
    for (let i = 1; i < c.length; i++) c[i].y = Math.max(c[i].y, fin(c[i - 1]) + D);
    let tope = al === 'izq' ? 119 : 126; for (let i = c.length - 1; i >= 0; i--) { c[i].y = Math.min(c[i].y, tope - (c[i].lineas.length - 1) * RENGLON); tope = c[i].y - D; }
  }
  // LAS LINEAS, de cada texto a su boton; los textos van despues, encima
  for (const { p, x, yb, y, lineas } of filas) {
    const pts = [];
    if (p.al === 'izq' || p.al === 'der') {
      const sg = p.al === 'izq' ? 1 : -1, x0 = p.al === 'izq' ? 95.5 : 223.5;
      pts.push([x0, y], [p.baja ? x : x0 + sg * Math.max(0, Math.abs(x - x0) - Math.abs(yb - y)), y]);
    } else pts.push([x, y + (p.al === 'aba' ? -3 : 3)]);
    const [ax, ay] = pts[pts.length - 1], d = Math.hypot(x - ax, yb - ay), cara = 'YBXA'.includes(p.n), q = cara || p.n === 'L' || p.n === 'R' ? Math.max(0, 1 - (cara ? 3.6 : 6) / d) : 1;   // (en los cuatro de colores la linea llega al borde: la letra se ve)
    pts.push([ax + (x - ax) * q, ay + (yb - ay) * q]);
    for (const [col, w] of [['rgba(5,6,8,0.85)', 1.3], [lineas[0][1], 0.45]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([a, b], k) => (k ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke();
    }
    if (!cara && p.n !== 'L' && p.n !== 'R') { ctx.fillStyle = '#050608'; ctx.fillRect(x - 1.15, yb - 1.15, 2.3, 2.3); ctx.fillStyle = lineas[0][1]; ctx.fillRect(x - 0.75, yb - 0.75, 1.5, 1.5); }
  }
  // (LA L Y LA R encima de cada stick — 1/12, el autor — vienen en el dibujo desde el 24/12: tools/blender/hotas/pintar_mandos.py)
  ctx.textAlign = 'left';
  for (const { p, x, y: y0, lineas } of filas) {
    // EL NOMBRE DEL BOTON (27/11, el autor: "agregar sobre la imagen del joystick cual es el RB, cual el LT, cual el stick
    // R y demas"): adelante del primer renglon, en una pastilla clara —como esta grabado en el mando—, y despues lo que hace
    const gl = [botonDe(ps && NOM_PS[p.n] || p.n)], wN = glifos.medir(gl, ALTO_B) + 2.6;
    lineas.forEach(([txt, col, ac], k) => {
      const y = y0 + k * RENGLON; ctx.font = (k ? '' : 'bold ') + FUENTE_P + 'px monospace';
      const w = wN + ctx.measureText(txt).width, x0 = p.al === 'izq' ? 94 - w : p.al === 'der' ? 226 : p.al === 'arrI' ? 157 - w : p.al === 'arrD' ? 164 : x - 3;
      if (!k) {
        glifos.dibujar(gl, x0, y - ALTO_B / 2, ALTO_B); ctx.textAlign = 'left';
      }
      if (suyo && ac) { itemsMio.push({ ac, x: x0 + wN + (w - wN) / 2, y }); if (elegida(ac, x0 + wN, y, w - wN)) col = TINTA; else placa(txt, x0 + wN, y, 'left'); } else placa(txt, x0 + wN, y, 'left');
      ctx.fillStyle = col; ctx.fillText(txt, x0 + wN, y);
    });
  }
  if (suyo) pieMio(ps);
}
/** La accion con el cursor encima: su renglon entero encendido (y latiendo mientras se graba). */
function elegida(ac, x, y, w) {
  if (!editando || B.m.sel !== ac) return false;
  ctx.save(); if (B.m.graba) ctx.globalAlpha *= 0.85 + 0.15 * Math.sin(performance.now() / 160); ctx.fillStyle = P.acento; ctx.fillRect(x - 1.5, y - 2.75, w + 3, 5.5); ctx.restore(); return true;
}
/** Abajo a la izquierda lo que quedo SIN BOTON; en la pantalla PERSONALIZADA, los botones GUARDAR / CANCELAR / RESTAURAR, y lo que se esta apretando,
 *  marcado en el dibujo. */
function pieMio(ps) {
  const EN = ps ? EN_PS : EN_XBOX; ctx.font = 'bold ' + (editando ? 4.8 : FUENTE_P) + 'px monospace'; ctx.textAlign = 'left';
  Object.keys(mio.mapa).filter(a => !mio.mapa[a].length).forEach((a, k) => {
    const txt = T('mioSinBoton') + ': ' + T('mio_' + a), w = ctx.measureText(txt).width, x0 = 94 - w, y = 130 - k * 5.8, on = elegida(a, x0, y, w);
    itemsMio.push({ ac: a, x: x0 + w / 2, y }); if (!on) placa(txt, x0, y, 'left'); ctx.fillStyle = on ? TINTA : '#ff6a5a'; ctx.fillText(txt, x0, y); });
  if (!editando) return;
  botonesMio();
  // el boton que se esta apretando; y sin grabar, donde esta hoy la accion elegida
  const marca = mio.graba ? mio.vivos : mio.mapa[mio.sel] || [];
  for (const n in IDX) if (marca.includes(IDX[n])) { const [bx, by] = EN[n]; ctx.strokeStyle = P.acento; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(MI.x + bx * MI.e, MI.y + by * MI.e, 5, 0, 7); ctx.stroke(); }
}
/** GUARDAR y CANCELAR juntos (cierran la pantalla); aparte, los que corrigen el borrador. Con una accion sin boton, GUARDAR va apagado. */
function botonesMio() {
  const m = B.m, faltan = B.faltan().length > 0, n = B.cuantas(), BOT = [['guardar', 62], ['cancelar', 54], ['deshacer', 54, 18], ['reinicia', 88]], y = 143, h = 11, late = 0.85 + 0.15 * Math.sin(performance.now() / 160); let x = W / 2 - (62 + 54 + 54 + 88 + 18 + 12) / 2;
  ctx.textAlign = 'center'; ctx.font = 'bold 5.4px monospace';
  for (const [id, w, aire] of BOT) {
    if (aire) x += aire - 6;
    const on = m.sel === id, vivo = id === 'guardar' ? B.cambio() && !faltan : id !== 'deshacer' || B.hayPasos(), a0 = ctx.globalAlpha; if (m.graba) ctx.globalAlpha *= 0.35;
    ctx.save(); if (on) ctx.globalAlpha *= late; ctx.fillStyle = on ? P.acento : 'rgba(14,20,24,0.92)'; ctx.fillRect(x, y - h / 2, w, h); ctx.restore();
    ctx.strokeStyle = on || (id === 'guardar' && vivo) ? P.acento : '#4a565c'; ctx.lineWidth = 0.8; ctx.strokeRect(x, y - h / 2, w, h);
    ctx.fillStyle = on ? TINTA : !vivo ? P.dim : id === 'guardar' ? P.acento : P.body; ctx.fillText(T('mioBot_' + id) + (id === 'guardar' && n ? ' (' + n + ')' : ''), x + w / 2, y + 0.3); ctx.globalAlpha = a0;
    if (vivo || on || id === 'guardar') itemsMio.push({ ac: id, x: x + w / 2, y }); x += w + 6;
  }
}

// EL JOYSTICK CON LA DISTRIBUCION DE SIEMPRE (data/tuning.js MANDO_NUEVO en false): se va entero cuando el autor apruebe la nueva
// EL MANDO DEL AUTOR (22/11): su PNG del joystick de Xbox (assets/ui/mando_xbox.png, 1280x720, sin texto) con una
// RAYA por boton que sale hasta un borde; el texto va FLOTANDO en la punta de cada raya. Las puntas se midieron en la
// imagen (pixeles del PNG). `dx`/`dy` corren el texto. `al`: hacia donde crece el texto desde la punta — 'izq' (termina en la punta), 'der'
// (arranca en la punta), 'arr' (centrado, arriba), 'aba' (centrado, abajo); `dy` corre el bloque. Sin la imagen
// cargada, queda el dibujo de arriba.
const IMG_VIEJO = imagen('../assets/ui/mando_xbox.png');
const MIV = { s: 0.095, y: 37 };   // escala del PNG en la lamina (320x180) y su borde de arriba; se centra a lo ancho
const PUNTAS_V = [
  { n: 'LT', px: 122, py: 72, al: 'izq', ac: ['Mant'] },                       // LT: mantener la altura (22/11)
  { n: 'LB', px: 53, py: 163, al: 'izq', ac: [] },   // (9/12: la concentracion paso a RB)                     // LB (28/11: momentum)
  // (23/11, el autor: "reduzcamos el ESQUIVAR y todo el resto solo por DIRECCION DE VUELO"): un renglon
  // (23/11, el autor: "el texto de los botones se esta superponiendo, el de las direcciones y cortar rasante"): el bloque
  // de dos renglones del stick sube y los de la cruceta bajan, para que las placas no se pisen
  { n: 'L', px: 68, py: 374, al: 'izq', ac: ['Direccion'], l3: true, dy: -2.6 },   // stick izquierdo
  { n: '✚▲', px: 25, py: 446, al: 'izq', ac: ['EyectaRas'], dy: 0.8 },   // (9/12: + el toque del rasante, en UN renglon)            // cruceta ▲ (9/12: eyectar, con la eyeccion preparada)
  { n: '✚◄', px: 25, py: 485, al: 'izq', ac: ['EyectaPrep'], dy: 1.9 },        // cruceta ◄ (9/12: preparar / cancelar la eyeccion)
  { n: 'BACK', px: 527, py: 45, al: 'arr', ac: [], dx: -14 },                // BACK / SELECT (22/12: sin uso, hay una sola camara)
  { n: 'START', px: 733, py: 45, al: 'arr', ac: ['Pause'], dx: 6 },                      // START
  { n: 'RT', px: 1138, py: 76, al: 'der', ac: ['Boost'] },                     // RT
  { n: 'RB', px: 1186, py: 158, al: 'der', ac: ['Tempo'] },                          // RB (28/11: sin uso por ahora)
  { n: 'Y', px: 1176, py: 237, al: 'der', ac: ['Especial'] },                 // Y (23/11: el radar; el autor: "la Y seria ACTIVAR ESPECIAL (si tiene)")
  { n: 'B', px: 1250, py: 295, al: 'der', ac: ['Chapitas'] },                 // B
  { n: 'X', px: 1253, py: 355, al: 'der', ac: ['Msl'] },                      // X (23/11: soltar secundaria)
  { n: 'A', px: 1186, py: 415, al: 'der', ac: ['GunRas'] },           // A (9/12, el autor: "marcar la A como disparar cañon / acertar rasante")
  { n: '✚▼', px: 492, py: 668, al: 'izq', ac: ['Secund'] },                    // cruceta ▼ (9/12: la rueda del secundario)
  { n: '✚►', px: 545, py: 625, al: 'der', ac: ['Chancha'], dx: -1.8, dy: 4.6 },          // cruceta ►
  { n: 'R', px: 776, py: 680, al: 'der', ac: ['Roll', 'Brake', 'MiraB'], r3: true, flechas: true, dy: -19, dx: 4.5 },   // (1/12: dx, para no tapar la R del stick)   // stick derecho
];
// EL MODO REGULADOR (7/12, core/input.js): LT es el auxiliar (con el stick der. vertical, el gas), RB mantener-y-soltar la
// bomba (LT + RB cancela), R3 el freno; LB la concentracion como siempre
const acPuntaV = p => cfg.vert === 'reg' && PUNTAS_REG_V[p.n] || p.ac;
const DY_REG_V = { LB: -2.2 };   // (el RB de dos renglones sube un poco para no tocar la Y)
function dibujarPadViejo() {
  const s = MIV.s, w = 1280 * s, ox = (W - w) / 2, oy = MIV.y;
  ctx.drawImage(IMG_VIEJO.m, ox, oy, w, 720 * s);
  // LA L Y LA R ENCIMA DE CADA STICK (1/12, el autor, con el icono: "esto debe estar en el joystick dibujado, en cada stick
  // encima, este y el R"): el circulo oscuro con su aro claro y la letra blanca, sobre la cabeza del stick
  for (const [n, sx, sy] of [['L', 343, 358], ['R', 765, 493]]) glifos.letraStick(n, ox + sx * s, oy + sy * s, 3.6);
  for (const p of PUNTAS_V) {
    const x = ox + p.px * s, y = oy + p.py * s;
    const lineas = acPuntaV(p).map(ac => [(p.flechas ? FLECHA_PAD[ac] || '' : '') + T(p.flechas && TXT_PAD[ac] || 'ctrl' + ac), colorDe(ac)]);
    if (p.r3) lineas.push(cfg.vert === 'reg' ? [T('mandoR3Gas'), colorDe('RegAux')] : [T('mandoR3'), colorDe('TiraB')]);
    if (p.l3) lineas.push(cfg.vert === 'reg' ? [T('mandoL3Freno'), colorDe('Brake')] : [T('mandoL3'), colorDe('Rasante')]);
    if (!lineas.length) lineas.push([T('mandoSinUso'), P.dim]);
    const al = p.al === 'izq' ? 'right' : p.al === 'der' ? 'left' : 'center';
    const tx = (p.al === 'izq' ? x - 1.8 : p.al === 'der' ? x + 1.8 : x) + (p.dx || 0);
    const y0 = (p.al === 'arr' ? y - 3 - (lineas.length - 1) * RENGLON : p.al === 'aba' ? y + 3 : y) + (p.dy || 0) + (cfg.vert === 'reg' && DY_REG_V[p.n] || 0);
    // EL NOMBRE DEL BOTON (27/11, el autor: "agregar sobre la imagen del joystick cual es el RB, cual el LT, cual el stick
    // R y demas"): adelante del primer renglon, en una pastilla clara —como esta grabado en el mando—, y despues lo que hace
    lineas.forEach(([txt, col], k) => {
      const y = y0 + k * RENGLON;
      ctx.font = (k ? '' : 'bold ') + FUENTE_P + 'px monospace';
      const wT = ctx.measureText(txt).width;
      const nom = k === 0 && p.n ? stickNom(p.n) : null;
      ctx.font = 'bold ' + FUENTE_P + 'px monospace';
      const wN = nom ? ctx.measureText(nom).width + 2.4 + 1.6 : 0;
      const ancho = wN + wT, x0 = al === 'right' ? tx - ancho : al === 'center' ? tx - ancho / 2 : tx;
      ctx.textAlign = 'left';
      if (nom) {
        ctx.save(); ctx.fillStyle = '#dfe4e6'; redondo(x0 - 1.2, y - 2.4, wN - 1.6 + 1.2, 4.8, 1.4); ctx.fill(); ctx.restore();
        ctx.fillStyle = TINTA; ctx.fillText(nom, x0 + 0, y);
      }
      ctx.font = (k ? '' : 'bold ') + FUENTE_P + 'px monospace';
      placa(txt, x0 + wN, y, 'left');
      ctx.fillStyle = col; ctx.fillText(txt, x0 + wN, y);
    });
  }
}

function dibujarPad(t) {
  if (!mandoPixel() && IMG_VIEJO.ok) { dibujarPadViejo(); return; }
  const ps = padInfo.conectado && padInfo.kind === 'ps';
  if (mandoPixel() && (ps ? IMG_PS : IMG_XBOX).ok) { dibujarPadPng(ps); return; }
  cuerpoXbox(160, 82);
  for (const b of PAD) {
    const xt = botonGrande(b, t);
    const ac = cfg.vert === 'reg' && PAD_REG()[b.t] && b.k !== 'cara' && b.k !== 'stick' ? PAD_REG()[b.t] : b.ac;
    const lineas = ac.map(ac => T('ctrl' + ac));
    if (b.r3) lineas.push(T('mandoR3'));
    if (b.l3) lineas.push(T('mandoL3'));
    ctx.textAlign = b.centro ? 'left' : 'left';
    lineas.forEach((txt, k) => {
      ctx.font = (k ? '' : 'bold ') + '4.5px monospace';
      ctx.fillStyle = colorDe(ac[Math.min(k, ac.length - 1)]);
      ctx.fillText(txt, xt, b.y + (lineas.length > 1 ? (k - 0.5) * 5.2 - (lineas.length - 2) * 1.5 : 0));
    });
  }
}

function etiqueta(txt, x, y, px, col = TINTA) {
  ctx.textAlign = 'center'; ctx.font = `bold ${px}px monospace`; ctx.fillStyle = col; ctx.fillText(txt, x, y);
}

function dibujarTeclado(t) {
  const raton = ratonActivo(), png = IMG_TECLADO.ok, K = png ? KT : 9, x0 = 10, y0 = 42;
  // el fondo: las dos manos, cada una en su tabla
  ctx.fillStyle = '#151b1f'; ctx.strokeStyle = BORDE; ctx.lineWidth = 0.6;
  redondo(x0 - 3, y0 - 3, K * 7 + 6, K * 5 + 6, 3); ctx.fill(); ctx.stroke();
  if (raton) dibujarRaton(x0 + K * 10 - 4, y0 - 4);
  else { redondo(x0 + K * 10 - 3, y0 + K * 3 - 3, K * 3 + 5, K * 2 + 6, 3); ctx.fill(); ctx.stroke(); }
  const vistos = new Set();
  for (const k of teclasDe(raton)) {
    const x = x0 + k.c * K, y = y0 + k.f * K, w = (k.w || 1) * K - 2, col = colorDe(k.ac);
    vistos.add(k.ac);
    if (png) { rotuloEn(k.t, x, y, teclaPrendida(idDe(k), x, y, (k.w || 1) * K), k.ac, k.t.length > 2 ? 3 : 4.2); continue; }
    ctx.fillStyle = '#5b666c'; redondo(x, y + 1, w, K - 3, 1.6); ctx.fill();
    ctx.fillStyle = '#d9dfe2'; redondo(x, y, w, K - 4, 1.6); ctx.fill();
    ctx.fillStyle = col; ctx.fillRect(x + 1, y + K - 6, w - 2, 1.2);   // la raya de su familia
    ctx.textAlign = 'center'; ctx.font = `bold ${k.t.length > 2 ? 3.2 : 4.5}px monospace`; ctx.fillStyle = TINTA;
    ctx.fillText(rotuloTecla(k.t), x + w / 2, y + (K - 4) / 2);
  }
  if (raton) vistos.add('MiraB').add('Msl');
  // LA LEYENDA, a la derecha: cada accion con sus teclas (la misma tabla de CONTROLES)
  const xl = x0 + K * 16.4 + 4;
  ctx.textAlign = 'left';
  // (en dos columnas: en una sola, la lista bajaba hasta la caja del dialogo)
  // QUE ENTRE EN SU COLUMNA (4/12, el autor: los nombres largos se pisaban con la columna de al lado y la tercera se
  // salia de la pantalla): cada texto achica la letra hasta entrar (no menos de 3 px) y si igual no entra, se corta con «…»
  const COL = Math.floor((W - 3 - xl) / 3), ANCHO_TXT = COL - 7;
  const entra = (txt, px, negrita) => {
    let f = px, t = String(txt);
    const fuente = () => { ctx.font = `${negrita ? 'bold ' : ''}${f}px monospace`; };
    fuente();
    while (ctx.measureText(t).width > ANCHO_TXT && f > 3) { f = Math.max(3, +(f - 0.2).toFixed(1)); fuente(); }
    if (ctx.measureText(t).width > ANCHO_TXT) { while (t.length > 1 && ctx.measureText(t + '…').width > ANCHO_TXT) t = t.slice(0, -1); t = t.trimEnd() + '…'; }
    return t;
  };
  [...vistos].forEach((ac, i) => {
    const x = xl + Math.floor(i / 7) * COL, y = y0 - 4 + (i % 7) * 9;   // (tres columnas de siete: 22/11)
    ctx.fillStyle = colorDe(ac); ctx.fillRect(x, y - 1.5, 3, 3);
    ctx.fillText(entra(T('ctrl' + ac), 4, true), x + 5, y);
    const teclas = entra(conPalabras(T('ctrl' + ac + 'K')), 3.6, false); ctx.fillStyle = P.dim; ctx.fillText(teclas, x + 5, y + 4);
  });
}

// ---------------------------------------------------------------------------------------------
// LA BARRITA DEL RASANTE, EN GRANDE (21/11, el autor: "cuando explican rasante estaria bueno que MUESTREN la barrita").
// Mientras Pichon y el Turco la explican, la lamina dibuja el cartelito que sale al lado del avion, cuatro veces mas
// grande y con cada parte rotulada: PERFECTO cargando, despues RASANTE con su surco, el sector azul, la aguja que va y
// viene y el reloj naranja de abajo. Es un dibujo: no lee el estado del juego, se anima solo con `t`.
// `oy`: cuanto se corre hacia abajo (la caja del dialogo cuelga del techo cuando el foco esta en el tablero)
export function drawDemoRasante({ t = 0, a = 1, y0 = 24, pad = true, foco = 0, atras = null, toque = null }) {
  // (27/11, el autor: "mejora esta forma de mostrarlo, tiene que ser mas intuitivo y no pisarse"): TRES PASOS en fila,
  // numerados y con flechas, en una franja de 56 de alto que game.js ubica entre la caja del dialogo y el tablero (`y0`).
  // (…"en este momento debe hacer foco en el paso 1, el resto con baja opacidad; cuando habla el Turco desbloquear la parte
  // 2"): `foco` es la linea que se esta diciendo — su paso al 100 %, los otros apagados. 0 = todos
  ctx.save();
  ctx.textBaseline = 'middle';
  const CW = 78, GAP = 10, x1 = (W - (CW * 3 + GAP * 2)) / 2 - 17, xs = [x1, x1 + CW + GAP, x1 + 2 * (CW + GAP)];
  // (23/12, el autor: "esos carteles hay que mejorarlos un poco") una caja con el marco del dialogo, y el paso del que se habla sobre
  // un fondo mas claro con su filo de color
  ctx.globalAlpha = a; marcoVoz(4, y0, W - 8, 54);
  if (foco) { ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(xs[foco - 1] - 4, y0 + 2, CW + 8, 50); ctx.fillStyle = foco === 1 ? P.acento : ORO; ctx.fillRect(xs[foco - 1] - 4, y0 + 2, CW + 8, 1); }
  const yT = y0 + 9, yB = y0 + 22, yC = y0 + 32;
  const alfa = k => a * (foco && foco !== k ? 0.4 : 1);
  // los relojes de cada paso, independientes: el que esta en foco anima su parte desde cero
  const CARGA = AGU.CARGA, t1 = t % (CARGA + 1.2), lleno1 = Math.min(1, t1 / CARGA);
  // (30/11, el autor: "la velocidad del gas en azul debe ser mas lenta"): ida y vuelta en 2,5 s (era 1,25)
  const f = (t * 0.4) % 1, pos = f < 0.5 ? f * 2 : 2 - f * 2;
  const sec0 = 0.55, secW = 0.3, enAzul = pos >= sec0 && pos <= sec0 + secW;
  const letras = Math.min(7, Math.floor((t % 11) / 1.25 + 0.35));
  const titulo = (k, txt, col) => {
    ctx.globalAlpha = alfa(k); ctx.textAlign = 'left'; ctx.font = 'bold 6px monospace'; ctx.fillStyle = col;
    ctx.fillText(k + ' · ' + txt, xs[k - 1], yT);
  };
  const nota = (k, txt, col = '#c9d3d7', dy = 0) => {
    ctx.globalAlpha = alfa(k); ctx.textAlign = 'left'; ctx.font = '4.2px monospace'; ctx.fillStyle = col;
    String(txt).split('\n').forEach((l, i) => ctx.fillText(l, xs[k - 1], yC + dy + i * 5.2));
  };
  // LA BARRA CON PERSONALIDAD: caja oscura con filo claro, riel con marcas cada decimo y el relleno con su brillo arriba
  const barra = barraCaja;   // (4/12: render/pulsoRas.js, la misma del juego)

  // las flechas entre pasos
  ctx.globalAlpha = a; ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#5d6a71';
  ctx.fillText('►', xs[1] - GAP / 2, yB); ctx.fillText('►', xs[2] - GAP / 2, yB);
  // 1 · VOLÁ PERFECTO: la barra naranja, con PERFECTO arriba ("la barra naranja debe decir PERFECTO arriba")
  titulo(1, T('demoRas1'), P.acento);
  ctx.globalAlpha = alfa(1);
  // (27/11, el autor: "innecesario repetirlo, deja uno — el que se lee mejor"): el titulo ya dice RASANTE PERFECTO;
  // el rotulo chico RASANTE/PERFECTO de arriba de la barra se saco
  barra(xs[0], yB - 1.2, CW, 3.4, P.acento, '#ffe0a0', foco === 1 || !foco ? lleno1 : 1);
  nota(1, T('demoRas1n', { n: CARGA, m: getLang() === 'es' ? String(PERF_ALT).replace('.', ',') : PERF_ALT }));   // (4/12: los metros, los del techo de PERFECTO)
  // 2 · GAS EN EL AZUL: la barra azul con su sector y LA AGUJA (no una rayita: un fiel con cabeza)
  titulo(2, T('demoRas2'), ORO);
  ctx.globalAlpha = alfa(2);
  barra(xs[1], yB - 4, CW, 8, undefined, undefined, 0, true);
  const late = 0.75 + 0.25 * Math.sin(t * 8);
  ctx.globalAlpha = alfa(2) * (enAzul ? 1 : late); sectorZona(xs[1], yB - 4, CW, 8, sec0, secW);
  ctx.globalAlpha = alfa(2);
  agujaToque(xs[1] + Math.round(pos * (CW - 1)) + 0.5, yB - 4, 8, enAzul ? P.acento : '#ffffff');
  // EL TOQUE (2/12, el autor: el boton del rasante deja de ser SUBIR): R1/RB en el mando, el 5 en el teclado — el glifo real
  // (`toque`, armado por game.js con la tabla de CONTROLES), que se ilumina con la aguja en el azul
  {
    // (4/12, el autor: "¡AHORA! no hace falta, hay que iluminar el RB y ponerlo bien abajo de la zona azul clickeandose"):
    // el boton cuelga centrado bajo el sector azul; con la aguja adentro se prende con un halo y se hunde un punto
    const sx = xs[1] + CW * (sec0 + secW / 2), h = 8, sy = yB + 8.5 + h / 2 + (enAzul ? 1 : 0);
    if (toque) {
      const wg = glifos.medir(toque, h);
      if (enAzul) {
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, wg * 0.9);
        g.addColorStop(0, 'rgba(255,190,90,0.55)'); g.addColorStop(1, 'rgba(255,190,90,0)');
        ctx.fillStyle = g; ctx.fillRect(sx - wg, sy - wg, wg * 2, wg * 2);
      }
      glifos.dibujar(toque, sx - wg / 2, sy - h / 2, h, t, enAzul ? P.acento : '#8a969c');
    }
  }
  nota(2, T('demoRas2n'), '#c9d3d7', 8);   // (4/12: abajo del boton que cuelga bajo el azul — el texto nuevo es mas largo y lo pisaba)
  // 3 · LA PALABRA: una letra por acierto
  titulo(3, T('demoRas3'), ORO);
  ctx.globalAlpha = alfa(3);
  const nL = foco === 3 || !foco ? letras : 0;
  logoLetras(xs[2], yB - 8, CW, nL, false, nL >= 7 ? t : null); if (nL >= 7) logoPie(xs[2], yB - 8, CW, 1, t, (t % 11) - 8.3125);   // (22/12: el logo; completo, con su pie)
  nota(3, nL >= 7 ? T('demoRas3ok') : T('demoRas3n'), nL >= 7 ? ORO : '#c9d3d7', 4);   // (22/12: 4 mas abajo, por el pie del logo)
  // ATRAS (29/11, el autor: "volver atras con B, para poder ver el paso anterior"): desde el paso 2, abajo a la derecha,
  // el boton que vuelve (`atras` = los glifos de render/glifos.js, ya armados por game.js) y la flecha hacia atras
  if (atras) {
    ctx.globalAlpha = a; const h = 7, wg = glifos.medir(atras, h), xr = W - 8;
    ctx.textAlign = 'right'; ctx.font = 'bold 5px monospace'; ctx.fillStyle = '#c9d3d7';
    ctx.fillText('◄ ' + T('demoAtras'), xr - wg - 2, y0 + 45);
    glifos.dibujar(atras, xr - wg, y0 + 45 - h / 2, h, t);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------------------------
// LA BOMBA, EN GRANDE (27/11, el autor: "nunca muestra el stick que necesitas para lanzar la bomba, es con el RIGHT STICK…
// tiene que ser SUPER CLARO"): mientras explican la suelta, tres pasos en fila — 1 APUNTÁ (el stick derecho que baja y se
// queda abajo, o la ↓ mantenida), 2 SOLTÁ (el clic del stick, R3, o ENTER) y 3 CUÁNDO (el nombre del casco en amarillo).
// Es un dibujo animado con `t`; `pad` elige el mando o el teclado.
/** El alto del panel de la lamina de la bomba (4/12: cinco renglones de nota; game.js lo pinta con este alto). */
export const BOMBA_ALTO = 84;   // (25/12, el autor: "mas espacio para esa seccion")
const BUQUE_LAMINA = ICONO_BUQUE.log;   // el casco de practica es de esta clase (data/ships.js)
// …y el mismo buque con su mira, para la tecla «⛴» (render/glifos.js)
glifos.prestarBuque((cx, cy, h) => {
  const a0 = ctx.globalAlpha; buqueA(cx, cy + h * 0.32, BUQUE_LAMINA, P.warn, h * 1.9);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(h / 22, h / 22); miraSuelta(0, 0, a0); ctx.restore(); ctx.globalAlpha = a0;
});
export function drawDemoBomba({ t = 0, a = 1, y0 = 34 }) {
  // (27/11, el autor: "separarlo en partes… secuencialo con opacidad: parte 1 color, parte 2 color, parte 3 color, y el resto
  // sin movimiento y opacidad baja, para llamar la atencion en orden. Y el joystick debe ser claro, con la R adentro y el
  // fondo del circulo gris claro, que parezca un stick"): 1 APUNTÁ → 2 MOMENTO EXACTO → 3 SOLTÁ, de a uno, 2,6 s cada uno
  ctx.save();
  ctx.textBaseline = 'middle';
  const CW = 94, GAP = 9, x1 = (W - (CW * 3 + GAP * 2)) / 2, xs = [x1, x1 + CW + GAP, x1 + 2 * (CW + GAP)];
  const yT = y0 + 7, yB = y0 + 24, yC = y0 + 41;
  const PASO = 2.6, foco = 1 + Math.floor(t / PASO) % 3, tl = t % PASO;   // el paso en foco y su reloj
  const alfa = k => a * (k === foco ? 1 : 0.22);
  const AMA = P.acento;
  // (4/12, el autor: los textos nuevos, mas largos): el titulo achica la letra hasta entrar en su columna y la nota se corta
  // sola por palabras al ancho de la columna (hasta cinco renglones: BOMBA_ALTO)
  const titulo = (k, txt) => {
    ctx.globalAlpha = alfa(k); ctx.textAlign = 'left'; ctx.fillStyle = k === foco ? P.acento : '#8a969c';
    const s = k + ' · ' + txt; let f = 6; ctx.font = `bold ${f}px monospace`;
    while (ctx.measureText(s).width > CW - 2 && f > 4) { f -= 0.2; ctx.font = `bold ${f}px monospace`; }
    ctx.fillText(s, xs[k - 1], yT);
  };
  const nota = (k, txt) => {
    ctx.globalAlpha = alfa(k); ctx.textAlign = 'left'; ctx.font = '5.2px monospace'; ctx.fillStyle = '#c9d3d7';
    const filas = [];
    for (const parrafo of String(txt).split('\n')) {
      let fila = '';
      for (const p of parrafo.split(' ')) {
        const prueba = fila ? fila + ' ' + p : p;
        if (fila && ctx.measureText(prueba).width > CW) { filas.push(fila); fila = p; } else fila = prueba;
      }
      filas.push(fila);
    }
    filas.forEach((l, i) => ctx.fillText(l, xs[k - 1], yC + i * 6.6));
  };
  ctx.globalAlpha = a; ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#5d6a71';
  ctx.fillText('►', xs[1] - GAP / 2, yB); ctx.fillText('►', xs[2] - GAP / 2, yB);
  // 1 · APUNTÁ: el stick R abajo y sostenido (solo se mueve en su turno)
  titulo(1, T('demoBomba1'));
  ctx.globalAlpha = alfa(1);
  // (24/12) el mando lo dibuja render/control.js, para cualquier aparato; los textos de la lamina no nombran botones
  const w1 = dibujaControl('MIRA', xs[0] + 4, yB - 6.5, 13, t, { max: CW - 38, vivo: foco === 1 && tl > 0.3 ? prendido : null });
  ctx.textAlign = 'left'; ctx.font = 'bold 6px monospace'; ctx.fillStyle = AMA; ctx.fillText(T('demoBombaMant'), xs[0] + 10 + w1, yB + 1);
  nota(1, T('demoBomba1n'));
  // 2 · MOMENTO EXACTO: LO MISMO QUE SE VE EN EL JUEGO (23/12, el autor: "hay que usar el indicador que esta hoy para la bomba, actualmente
  // esta el viejo"; "la misma silueta del barco de arriba"): la regla con sus flechas que se cierran y la mira verde, llamando a las
  // funciones de render/blanco.js, sobre la silueta de la barra de la ruta (render/barra_alta.js). Achicado para entrar en la columna
  titulo(2, T('demoBomba2'));
  const E2 = 0.5, bxS = xs[1] + CW / 2, byS = yB + 1.5, cierra = foco === 2 ? Math.min(1, tl / 1.3) : 1, armado = cierra >= 1, a2 = alfa(2);
  ctx.globalAlpha = a2; buqueA(bxS, byS + 3.5, BUQUE_LAMINA, P.warn, 26);
  ctx.save(); ctx.translate(bxS, byS); ctx.scale(E2, E2);
  reglaSuelta(0, 0, armado, 260 * (1 - cierra), cierra > 0.6, a2);
  if (armado) miraSuelta(0, 0, a2);
  ctx.restore(); ctx.globalAlpha = a2;
  nota(2, T('demoBomba2n'));
  // 3 · SOLTÁ: el clic del stick (R3) o ENTER
  titulo(3, T('demoBomba3'));
  ctx.globalAlpha = alfa(3);
  const clic = foco === 3 && tl > 0.5 && tl < 1.4;
  dibujaControl('BOMBA', xs[2] + 2, yB - 6.5, 13, t, { max: CW - 4, vivo: clic ? prendido : null });   // (la mira sigue apretada: van los dos)
  nota(3, T('demoBomba3n'));
  ctx.restore();
}

/** AL ARMAR LA ETAPA DE LA BOMBA (24/12): la lamina dibujada una vez, invisible, asi las letras se buscan en la carga y no cuando aparece (medido: un cuadro
 *  de 24 a 33 ms). `escala` = los px de buffer por unidad de la lamina, para que sean las mismas letras. */
export function calientaDemoBomba({ escala, pad, padTxt }) { ctx.save(); ctx.setTransform(escala, 0, 0, escala, 0, 0); drawDemoBomba({ t: 0, a: 0, y0: 100, pad, padTxt }); ctx.restore(); }

/** Una palabra chica y fina ESTIRADA letra por letra al ancho `ancho`, centrada en (cx, y) — el RASANTE de arriba de
 *  PERFECTO (27/11). */
export function rotuloEstirado(txt, cx, y, ancho, fuente, col) {
  ctx.save(); ctx.font = fuente; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const n = txt.length, paso = n > 1 ? ancho / (n - 1) : 0, x0 = cx - ancho / 2;
  for (let i = 0; i < n; i++) ctx.fillText(txt[i], n > 1 ? x0 + i * paso : cx, y);
  ctx.restore();
}
