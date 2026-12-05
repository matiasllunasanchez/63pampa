// EL EXOCET PILOTABLE (5/12): el misil del Super Etendard dibujado con su hoja horneada en Blender
// (tools/blender/hojas.py `exocet_cola`: 9 alabeos x 3 cabeceos, 84 x 84, como la del avion) y la marca roja de la
// zona del buque a la que hay que embocarle. Lo usa game.js mientras `exoPil` esta activo, en lugar de drawPlane.
import { ctx, px, PZ, menuFont } from './ctx.js';
import { plane } from '../core/state.js';
import { run } from '../core/run.js';
import { proj } from '../core/fx.js';
import { drawShadow, PLANE_SCALE } from './plane.js';
import { blanco } from '../core/blanco.js';
import { BL } from '../data/blanco.js';
import { SHEET_FW, SHEET_FH, SHEET_NF } from '../data/planes.js';

const TOBERA_Y = [-5, -4, -2];   // (por fila de cabeceo, en px de la hoja desde el centro del cuadro: la boca de la tobera)
const hoja = new Image();
let hojaOk = false;
hoja.onload = () => { hojaOk = true; };
hoja.src = '../assets/planes/exocet/sheet.png';

/** El misil en la posicion del avion. Sin la hoja cargada, una silueta minima. */
export function drawExocet(camScale) {
  drawShadow(plane.x, plane.y, PZ, 0.45);
  const s = proj(plane.x, plane.y, PZ);
  const bank = Math.max(-1, Math.min(1, plane.bank || 0)), pitch = plane.pitch || 0;
  const col = Math.round((1 - bank) / 2 * (SHEET_NF - 1));
  const row = pitch > 0.25 ? 0 : pitch < -0.25 ? 2 : 1;
  const sc = PLANE_SCALE * (camScale || 1);
  const w = SHEET_FW * sc, h = SHEET_FH * sc;
  ctx.save();
  if (hojaOk) ctx.drawImage(hoja, col * SHEET_FW, row * SHEET_FH, SHEET_FW, SHEET_FH, s.x - w / 2, s.y - h / 2, w, h);
  else { px(s.x - 1.5, s.y - 6, 3, 10, '#d8d8d0'); px(s.x - 6, s.y + 1, 12, 1, '#a8a8a0'); }
  // LA LLAMA del motor cohete, ENCIMA y en la boca de la tobera (la hoja la hornea a TOBERA_Y px del centro del cuadro):
  // el nucleo casi blanco y el halo naranja que late — de atras es lo que mas se ve
  const fl = 0.75 + 0.25 * Math.sin(run.t * 47) * Math.sin(run.t * 13), r = 2.4 * sc * (run.boost ? 1.35 : 1);
  const fx = s.x, fy = s.y + TOBERA_Y[row] * sc;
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
