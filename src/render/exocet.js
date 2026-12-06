// EL EXOCET PILOTABLE (5/12): el misil del Super Etendard dibujado con su hoja horneada en Blender
// (tools/blender/hojas.py `exocet_tonel`: la vuelta entera cada 10° x 9 cabeceos, 84 x 84, como la hoja 8 del avion) y la marca roja de la
// zona del buque a la que hay que embocarle. Lo usa game.js mientras `exoPil` esta activo, en lugar de drawPlane.
import { ctx, px, PZ, menuFont } from './ctx.js';
import { plane } from '../core/state.js';
import { run } from '../core/run.js';
import { proj } from '../core/fx.js';
import { hzSprite } from '../core/horizon.js';
import { drawShadow, PLANE_SCALE } from './plane.js';
import { blanco } from '../core/blanco.js';
import { BL } from '../data/blanco.js';
import { SHEET_FW, SHEET_FH } from '../data/planes.js';

const TOBERA_Y = [-5, -4, -2];   // (por fila de cabeceo de sheet.png, en px de la hoja desde el centro del cuadro: la boca de la tobera)
const hoja = new Image();
let hojaOk = false;
hoja.onload = () => { hojaOk = true; };
hoja.src = '../assets/planes/exocet/sheet.png';
// EL TONEL (5/12, el autor: "el rol del misil se ve HORRIBLE, deberia verse desde atras, tiene que tener los mismos movimientos
// que el avion, si lo rolas gira como si fuese un papel"): la vuelta entera sobre su eje horneada en Blender
// (tools/blender/hojas.py `exocet_tonel`) — 36 rolidos (cada 10°, columna c = c x 10° en sentido horario) x 9 cabeceos
// (fila 0 = trompa arriba, 4 = nivelado, 8 = trompa abajo). Se elige el cuadro del angulo: la pantalla no gira.
const TONEL_COLS = 36, TONEL_FILAS = 9;
const tonel = new Image();
let tonelOk = false;
tonel.onload = () => { tonelOk = true; };
tonel.src = '../assets/planes/exocet/tonel.png';

/** El misil en la posicion del avion. Sin la hoja cargada, una silueta minima.
 *  EL ROLIDO (5/12): los mismos giros que drawPlane — el alabeo (bank ±1 = ±60°), el tonel y las piruetas que rolan
 *  (`mvRoll`, `mvGiro`), el giro libre de Q/E (`freeRoll`) y el horizonte — sumados en un angulo que se persigue con
 *  suavizado (rola de corrido aunque el bank cambie de golpe) y se dibuja con el cuadro horneado de ese angulo. */
let rolSuave = null, cabSuave = null;
// LA ESTELA (5/12, el autor: "el exocet en primera persona DEBE tener una estela"): bocanadas que salen de la tobera y se
// quedan donde el misil paso (x, y del mundo), arrimandose a la camara mas despacio que el mundo real —a la velocidad del
// misil pasarian en un parpadeo— y abriendose y apagandose con la edad. Se curva con cada maniobra. Estado de DIBUJO.
const ESTELA = [], EST = { CADA: 0.016, VIDA: 1.3, ACERCA: 7, R0: 0.5, ABRE: 2.2 };
let estUlt = -9;
function estela(sc) {
  const t = run.t;
  if (t < estUlt || t - estUlt > 0.3) ESTELA.length = 0;   // (otro vuelo, o volvio de una pausa larga)
  if (t - estUlt >= EST.CADA) {
    ESTELA.push({ x: plane.x, y: plane.y, t, s: 0.75 + Math.random() * 0.5, dx: (Math.random() - 0.5) * 0.7, dy: Math.random() * 0.5 });
    estUlt = t;
  }
  while (ESTELA.length && t - ESTELA[0].t > EST.VIDA) ESTELA.shift();
  for (let i = 0; i < ESTELA.length; i++) {
    const e = ESTELA[i], edad = t - e.t, a = 1 - edad / EST.VIDA;
    const q = proj(e.x + e.dx * edad * 3, e.y - 0.35 + e.dy * edad * 2, PZ - edad * EST.ACERCA);
    if (q.k <= 0) continue;
    const r = Math.max(0.8, (EST.R0 + edad * EST.ABRE) * e.s * q.k * 0.5 * (sc || 1));
    const g = Math.round(240 - 80 * (1 - a));               // de blanco a gris sucio
    ctx.globalAlpha = 0.42 * a * a + 0.05;
    ctx.fillStyle = `rgb(${g},${g + 2},${g + 4})`;
    ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, 6.283); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
export function drawExocet(camScale, dz = 0) {
  // `dz`: el traspaso del SE al misil (game.js exoTraspasoDz) — se dibuja mas adelante mientras la camara lo alcanza
  drawShadow(plane.x, plane.y, PZ + dz, 0.45);
  if (!dz) estela(camScale);
  const s = proj(plane.x, plane.y, PZ + dz);
  const bank = Math.max(-1, Math.min(1, plane.bank || 0)), pitch = plane.pitch || 0;
  const sc = PLANE_SCALE * (camScale || 1) * (dz ? proj(0, 0, PZ + dz).k / proj(0, 0, PZ).k : 1);
  const w = SHEET_FW * sc, h = SHEET_FH * sc;
  const meta = bank * Math.PI / 3 + (run.mvRoll || 0) + (run.mvGiro || 0) + (run.freeRoll || 0) + hzSprite();
  // (la diferencia, por el camino corto: al terminar el tonel el angulo pasa de 2π a 0 y no tiene que desenrollarse)
  const dif = rolSuave == null ? 0 : Math.atan2(Math.sin(meta - rolSuave), Math.cos(meta - rolSuave));
  rolSuave = rolSuave == null || run.mv === 'tonel' ? meta : rolSuave + dif * 0.35;
  // EL CABECEO: de la fila 4 (nivelado) a la 0 / la 8 con la trompa arriba / abajo (pitch ±0.5 = los extremos), suavizado
  const cabMeta = Math.max(-1, Math.min(1, pitch / 0.5));
  cabSuave = cabSuave == null ? cabMeta : cabSuave + (cabMeta - cabSuave) * 0.25;
  ctx.save();
  ctx.translate(s.x, s.y);
  let fy;
  if (tonelOk) {
    const col = ((Math.round(rolSuave * 180 / Math.PI / 10) % TONEL_COLS) + TONEL_COLS) % TONEL_COLS;
    const fila = Math.round((1 - cabSuave) / 2 * (TONEL_FILAS - 1));
    ctx.drawImage(tonel, col * SHEET_FW, fila * SHEET_FH, SHEET_FW, SHEET_FH, -w / 2, -h / 2, w, h);
    // (la tobera esta sobre el eje del rolido: no se mueve con el giro; entre las tres filas de sheet.png, interpolada)
    const k = fila / (TONEL_FILAS - 1) * 2, i = Math.min(1, Math.floor(k));
    fy = (TOBERA_Y[i] + (TOBERA_Y[i + 1] - TOBERA_Y[i]) * (k - i)) * sc;
  } else {
    // (sin la hoja del tonel, la de antes girada en pantalla)
    const row = pitch > 0.25 ? 0 : pitch < -0.25 ? 2 : 1;
    ctx.rotate(rolSuave);
    if (hojaOk) ctx.drawImage(hoja, 4 * SHEET_FW, row * SHEET_FH, SHEET_FW, SHEET_FH, -w / 2, -h / 2, w, h);
    else { px(-1.5, -6, 3, 10, '#d8d8d0'); px(-6, 1, 12, 1, '#a8a8a0'); }
    fy = TOBERA_Y[row] * sc;
  }
  // LA LLAMA del motor cohete, ENCIMA y en la boca de la tobera (la hoja la hornea a TOBERA_Y px del centro del cuadro):
  // el nucleo casi blanco y el halo naranja que late — de atras es lo que mas se ve
  const fl = 0.75 + 0.25 * Math.sin(run.t * 47) * Math.sin(run.t * 13), r = 2.4 * sc * (run.boost ? 1.35 : 1);
  const fx = 0;
  ctx.globalAlpha = 0.35 * fl; px(fx - r * 2.2, fy - r * 2.2, r * 4.4, r * 4.4, '#ff7a2a');
  ctx.globalAlpha = 0.8; px(fx - r * 1.3, fy - r * 1.3, r * 2.6, r * 2.6, '#ffb347');
  ctx.globalAlpha = 1; px(fx - r * 0.7 * fl, fy - r * 0.7 * fl, r * 1.4 * fl, r * 1.4 * fl, '#fff4c8');
  ctx.restore();
}

/** LA ZONA: el recuadro rojo sobre el tramo del casco elegido, con su nombre. `zona` es el indice de cuarto (0 = proa). */
export function drawZonaExo(zona, nombre) {
  if (!blanco.on || zona == null || blanco.z <= PZ) return;
  const x0 = BL.X - BL.LEN / 2 + zona * BL.LEN / 4, x1 = x0 + BL.LEN / 4;
  const a = proj(x0, blanco.base, blanco.z), b = proj(x1, blanco.base + 14, blanco.z);
  if (a.k <= 0) return;
  const l = Math.min(a.x, b.x), r = Math.max(a.x, b.x), t = Math.min(a.y, b.y), bt = Math.max(a.y, b.y);
  const on = Math.sin(run.t * 9) > -0.3;
  ctx.save();
  ctx.globalAlpha = on ? 0.95 : 0.45;
  ctx.strokeStyle = '#ff3a2a'; ctx.lineWidth = 1;
  ctx.strokeRect(Math.round(l) + 0.5, Math.round(t) + 0.5, Math.max(2, Math.round(r - l)), Math.max(2, Math.round(bt - t)));
  ctx.fillStyle = '#ff3a2a'; ctx.font = menuFont(7); ctx.textAlign = 'center';
  ctx.fillText(nombre, (l + r) / 2, t - 3);
  ctx.restore();
}
