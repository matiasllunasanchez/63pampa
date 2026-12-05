// LA FAUNA — el dibujo (systems/fauna.js decide; aca solo se pinta). Las hojas horneadas (tools/blender/modelos_fauna.py):
//   EN EL AGUA  `ballena`, `orca`, `delfin`, `tonina` — recortadas en la linea del agua: lo de abajo no se ve, y donde el
//               cuerpo corta el agua queda un filo de espuma
//   EN TIERRA   `pinguino`, `lobo`, `elefante`, `oveja` — paradas en el suelo
//   EN EL AIRE  `albatros`
// Va mezclada con los obstaculos por profundidad (render/world.js dibujarObstaculo).
import { ctx, px } from './ctx.js';
import { proj } from '../core/fx.js';
import { run } from '../core/run.js';
import { P } from '../data/palette.js';
import * as enemyArt from './enemies.js';

const GRANDE = { ballena: 1, orca: 1 };
const MEDIO = { ballena: 3.5, orca: 2.2, delfin: 1.1, tonina: 1.1 };
// (animada, 4/12 — las columnas de cada hoja, tools/blender/hojas.py): NADO 0-7, SALTO 8-17, COLA ARRIBA 18-23
const NADO = 8, SALTO = 8, SALTO_N = 10, COLA = 18, COLA_N = 6;
// los ciclos por segundo del nado (la ballena lenta, el delfin rapido)
const RITMO = { ballena: 0.4, orca: 0.55, delfin: 1.5, tonina: 1.7 };
const ciclo = (o, hz, n) => Math.floor((((run.t * hz * o.cic + o.ph / 6.283) % 1) + 1) % 1 * n);
const tramo = (u, base, n) => base + Math.min(n - 1, Math.max(0, Math.floor(u * n)));
/** ida y vuelta: 0,1,2,3,2,1,0… (la respiracion, el tironeo al pastar) */
function vaiven(o, hz, n) { const k = ciclo(o, hz, 2 * n - 2); return k < n ? k : 2 * n - 2 - k; }

function cuadro(o) {
  const nadando = o.modo === 'nada' || o.t0 == null;
  if (GRANDE[o.sp]) {
    if (nadando) return ciclo(o, RITMO[o.sp], NADO);
    if (o.modo === 'cola') return tramo(o.u, COLA, COLA_N);
    return tramo(o.u, SALTO, SALTO_N);
  }
  if (nadando) {
    // EL DELFIN QUE NADA DE RELLENO salta en arcos: mientras asoma (la mitad alta de su vaiven) hace el arco entero
    const p = ((run.t * 2.4 + o.ph) % 6.283 + 6.283) % 6.283;
    if (o.modo === 'nada' && p < Math.PI) return tramo(p / Math.PI, SALTO, SALTO_N);
    return ciclo(o, RITMO[o.sp], NADO);
  }
  return tramo(o.u, SALTO, SALTO_N);
}

/** LO DE TIERRA, por lo que esta haciendo (systems/fauna.js HACE). */
function cuadroTierra(o) {
  if (o.sp === 'pinguino') return o.hace === 'camina' ? ciclo(o, 2.6, 6) : 6 + (Math.sin(run.t * 0.7 + o.ph) > 0.5 ? 1 : 0);
  if (o.sp === 'oveja') return o.hace === 'camina' ? ciclo(o, 1.8, 4) : o.hace === 'pasta' ? 4 + vaiven(o, 0.9, 3) : 7;
  // el lobo y el elefante respiran (0-3); incorporados, la otra mitad
  return (o.hace === 'arriba' ? 4 : 0) + vaiven(o, 0.25, 4);
}

/** EL ALBATROS planea; cada tanto unos aletazos de verdad, y se ladea al doblar. */
function cuadroAire(o) {
  const a = Math.sin(run.t * 0.5 + o.ph);
  if (a > 0.6) return ciclo(o, 1.6, 8);
  return a < -0.6 ? (o.vx > 0 ? 9 : 10) : 8;
}

export function dibujarFauna(o) {
  if (!enemyArt.ready(o.sp)) return;
  if (o.modo === 'tierra') {
    const s = proj(o.x, o.y, o.z);
    enemyArt.drawFrame(ctx, o.sp, cuadroTierra(o), o.fila, s.x, { bottomY: s.y }, s.k, o.flip, false);
    return;
  }
  if (o.modo === 'vuela') {
    const s = proj(o.x, o.y, o.z);
    enemyArt.drawFrame(ctx, o.sp, cuadroAire(o), o.fila, s.x, { centerY: s.y }, s.k, o.vx > 0.2, false);
    return;
  }
  const s = proj(o.x, o.y, o.z), agua = proj(o.x, 0, o.z).y, k = s.k;
  // nada asoma: no hay que dibujar (el centro tan hondo que ni la punta pasa el agua)
  if (o.y + (MEDIO[o.sp] || 1) < -0.05) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(-2000, -2000, 6000, agua + 2000); ctx.clip();
  enemyArt.drawFrame(ctx, o.sp, cuadro(o), o.fila, s.x, { centerY: s.y }, k, o.vx > 0.2 || (Math.abs(o.vx) <= 0.2 && o.ph > 3.14), false);
  ctx.restore();
  // EL FILO DE ESPUMA donde el cuerpo corta el agua
  const ancho = (GRANDE[o.sp] ? (o.modo === 'nada' || o.t0 == null ? (o.sp === 'orca' ? 3.5 : 5.5) : 2.2) : 1.2) * k;
  ctx.globalAlpha = 0.55;
  px(s.x - ancho / 2, agua - Math.max(1, 0.25 * k), ancho, Math.max(1, 0.35 * k), P.foam);
  ctx.globalAlpha = 1;
}
