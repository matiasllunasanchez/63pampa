// EL ESCAPE — las trazadoras de popa (PLAN_VUELTA_REAL V2). Vienen DESDE ATRAS: nacen entre la
// camara y el avion y se van hacia el horizonte, asi que se ven entrar por abajo de la pantalla y
// pasar al lado tuyo. Cada una es una raya corta de fuego que se afina hacia la cola (trazadora(), abajo).
import { ctx } from './ctx.js';
import { proj } from '../core/fx.js';
import { escape, tiroEn } from '../core/escape.js';
import { ESC, CAP } from '../data/blanco.js';
import * as enemyArt from './enemies.js';
import { poseHarrier, finHarrier } from './aviones_nuevos.js';
import { plane } from '../core/state.js';
import { fuegoNuevo, trazadora as rayaNueva, SUYA } from './fuego_nuevo.js';

// LA TRAZADORA DE POPA, REHECHA (12/12: al autor las balas del buque cuando queda DETRAS le parecian muy falsas; las
// de frente, mas o menos bien). Era un palo: la cola medía el 45 % de la profundidad (a 200 m, 90 m de
// raya), el ancho fijo de 1,5 a 4 px en las dos puntas —una pastilla que flotaba—, sin halo, y pintada encima de todo
// (del avion y de las olas) aunque ya te hubiera pasado. Ahora es la misma bala que la de frente vista de atras: una
// raya de fuego CORTA (lo que recorre en ~1/20 s) que se afina y se apaga hacia la cola, el ancho segun la
// profundidad de cada punta, la punta blanca con halo de cerca, mas tenue cuanto mas se aleja (se va achicando a un
// punto contra el horizonte) y entra con un fundido. La que ya te paso va en la pasada del mundo (game.js), con su
// profundidad y tapada por olas e islas; la que todavia viene, despues del avion.
const COLA_Z = 0.06;   // la cola: lo que recorre en este tiempo (s), con TIRO_V
const COLA_PX = 9;     // …y nunca mas larga que esto en pantalla (x la raiz de la escala: de cerca un poco mas)
function trazadora(tr, pz) {
  const zc = tr.z, zt = Math.max(ESC.Z0 * 0.8, zc - Math.max(4, ESC.TIRO_V * COLA_Z));
  const a = proj(...xy(tiroEn(tr, zc, ESC.DIST, pz, ESC.G)), zc), b = proj(...xy(tiroEn(tr, zt, ESC.DIST, pz, ESC.G)), zt);
  // (de cerca la cola en z se proyecta enorme —una aguja que cruza media pantalla—: la de frente nunca pasa de unos
  // pocos pixeles, asi que esta tampoco: tope en pantalla)
  { const L = Math.hypot(a.x - b.x, a.y - b.y), M = COLA_PX * Math.max(1, Math.sqrt(a.k)); if (L > M) { b.x = a.x + (b.x - a.x) * M / L; b.y = a.y + (b.y - a.y) * M / L; } }
  const nace = Math.min(1, (zc - ESC.Z0) / 6), lejos = Math.max(0.35, Math.min(1, 1.6 - zc / (ESC.Z_MAX * 0.6)));
  const al = nace * lejos;
  if (al <= 0.02) return;
  if (fuegoNuevo()) { rayaNueva(a, b, SUYA, { g: 1.1, al, sem: Math.round((tr.x || 0) * 53 + (tr.tx || 0) * 17) }); return; }
  // la raya, en tres pasadas como la de frente: el resplandor, el cuerpo naranja y el nucleo; cada una se afina
  // y se apaga hacia la cola (un gradiente a lo largo)
  const capa = (rgb, wa, wb, alfa) => {
    const g = ctx.createLinearGradient(b.x, b.y, a.x, a.y);
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${alfa * al})`);
    const dx = a.x - b.x, dy = a.y - b.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(a.x + nx * wa, a.y + ny * wa); ctx.lineTo(b.x + nx * wb, b.y + ny * wb);
    ctx.lineTo(b.x - nx * wb, b.y - ny * wb); ctx.lineTo(a.x - nx * wa, a.y - ny * wa); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(a.x, a.y, wa, 0, 6.2832); ctx.fillStyle = `rgba(${rgb},${alfa * al})`; ctx.fill();
  };
  const wA = k => Math.max(0.5, 0.17 * k), wB = Math.min(wA(a.k), wA(b.k)) * 0.35;
  capa('232,132,42', Math.max(0.8, 0.34 * a.k), wB * 1.6, 0.4);
  capa('255,179,71', Math.max(0.6, 0.2 * a.k), wB, 0.7);
  capa('255,243,207', Math.max(0.4, 0.08 * a.k), wB * 0.4, 1);
  if (a.k > 3) {   // de cerca, el halo caliente alrededor de la punta
    const r = 0.45 * a.k, g = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, r);
    g.addColorStop(0, `rgba(255,240,190,${0.7 * al})`); g.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = g; ctx.fillRect(a.x - r, a.y - r, r * 2, r * 2);
  }
}
/** Las que todavia no te pasaron (mas cerca que el avion): van despues del sprite. */
export function drawTirosPopa(pz) {
  if (!escape.on || !escape.tiros.length) return;
  for (const tr of escape.tiros) if (tr.z >= ESC.Z0 && tr.z < pz) trazadora(tr, pz);
}
/** Las que ya te pasaron, a la pasada del mundo de lejos a cerca (game.js `capasMundo`). `tapa(sx, sy, z)` dice si una
 *  ola, una isla o una ladera la tapa (render/oclusion.js techoCol). */
export function capasTirosPopa(pz, capas, tapa) {
  if (!escape.on || !escape.tiros.length) return;
  for (const tr of escape.tiros) {
    if (tr.z < pz) continue;
    capas.push({ z: tr.z, f: () => {
      const p = tiroEn(tr, tr.z, ESC.DIST, pz, ESC.G), s = proj(p.x, p.y, tr.z);
      if (!tapa || !tapa(s.x, s.y, tr.z)) trazadora(tr, pz);
    } });
  }
}
const xy = p => [p.x, p.y];

/** LA CAP (V5): dos Sea Harrier cruzando el pasillo de lado a lado, lejos y adelante. Chicos a
 *  proposito: es una patrulla que pasa, no un duelo — el duelo es LA COLA, si te ven. */
export function drawCap(c) {
  const f = c.t / CAP.T;
  for (let i = 0; i < 2; i++) {
    const x = -c.lado * CAP.ANCHO * (1 - 2 * f) + plane.x - c.lado * i * 6;
    const s = proj(x, CAP.Y + i * 1.5, CAP.Z + i * 8);
    // UPGRADE: cruza de costado, con la trompa hacia donde va (la hoja de siempre lo muestra de frente)
    const po = poseHarrier(-c.lado * 90, 0, 0);
    if (po) { enemyArt.drawFrame(ctx, 'harrier_cola', 12, 4, s.x, { centerY: s.y }, s.k, po.espejo, false, 0); finHarrier(); }
    else if (enemyArt.ready('harrier')) enemyArt.drawFrame(ctx, 'harrier', 0, (enemyArt.SHEETS.harrier.rows || 1) >= 5 ? 2 : 0, s.x, { centerY: s.y }, s.k, c.lado > 0, false, 0.25);
    else { ctx.fillStyle = '#2b2f33'; ctx.fillRect(s.x - 2, s.y - 1, 4, 2); }
  }
}
