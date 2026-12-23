// LA FAUNA — el dibujo (systems/fauna.js decide; aca solo se pinta). Las hojas horneadas (tools/blender/modelos_fauna.py):
//   EN EL AGUA  `ballena`, `orca`, `delfin`, `tonina` — recortadas en la linea del agua: lo de abajo no se ve, y donde el
//               cuerpo corta el agua queda un filo de espuma
//   EN TIERRA   `pinguino`, `lobo`, `elefante`, `oveja`, `caballo` — paradas en el suelo
//   EN EL AIRE  `albatros`
// Va mezclada con los obstaculos por profundidad (render/world.js dibujarObstaculo).
import { agrandaLejos } from '../core/avistaje.js';
import { ctx, px } from './ctx.js';
import { proj } from '../core/fx.js';
import { run } from '../core/run.js';
import { P } from '../data/palette.js';
import * as enemyArt from './enemies.js';
import { FAUNA } from '../data/fauna.js';
import { elementoNuevo, aguaDelBicho, soploFino } from './elementos_nuevos.js';   // (22/12, UPGRADE)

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
  // (6/12) el caballo: 0-7 el galope (el ritmo crece con la velocidad), 8 parado, 9 pastando; la fila es el pelaje
  if (o.sp === 'caballo') return o.hace === 'galopa' ? ciclo(o, 0.22 * (o.vel || 10), 8) : o.hace === 'pasta' ? 9 : 8;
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
  const g = agrandaLejos(o.z);   // (LO LEJANO SE LEE: core/avistaje.js, la misma cuenta que usa la estampita)
  if (o.modo === 'tierra') {
    const s = proj(o.x, o.y, o.z);
    enemyArt.drawFrame(ctx, o.sp, cuadroTierra(o), o.fila, s.x, { bottomY: s.y }, s.k * g, o.flip, false);
    return;
  }
  if (o.modo === 'vuela') {
    const s = proj(o.x, o.y, o.z);
    enemyArt.drawFrame(ctx, o.sp, cuadroAire(o), o.fila, s.x, { centerY: s.y }, s.k * g, o.vx > 0.2, false);
    return;
  }
  // (el agua queda donde esta; el cuerpo, agrandado, se mide desde ella)
  const agua = proj(o.x, 0, o.z).y, k = proj(o.x, o.y, o.z).k * g, s = { x: proj(o.x, o.y, o.z).x, y: agua - o.y * k, k };
  if (o.sp === 'ballena' && (o.modo === 'nada' || o.t0 == null)) soplo(o, s.x, agua, k);
  // nada asoma: no hay que dibujar (el centro tan hondo que ni la punta pasa el agua)
  if (o.y + (MEDIO[o.sp] || 1) < -0.05) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(-2000, -2000, 6000, agua + 2000); ctx.clip();
  enemyArt.drawFrame(ctx, o.sp, cuadro(o), o.fila, s.x, { centerY: s.y }, k, o.vx > 0.2 || (Math.abs(o.vx) <= 0.2 && o.ph > 3.14), false);
  ctx.restore();
  // EL FILO DE ESPUMA donde el cuerpo corta el agua
  const ancho = (GRANDE[o.sp] ? (o.modo === 'nada' || o.t0 == null ? (o.sp === 'orca' ? 3.5 : 5.5) : 2.2) : 1.2) * k;
  if (elementoNuevo(o.sp)) { aguaDelBicho(ctx, s.x, agua, ancho, k, o.vx < 0 ? -1 : 1, o.modo === 'nada' ? .5 : .8, (o.ph * 1000) | 0); return; }
  ctx.globalAlpha = 0.55;
  px(s.x - ancho / 2, agua - Math.max(1, 0.25 * k), ancho, Math.max(1, 0.35 * k), P.foam);
  ctx.globalAlpha = 1;
}

/** EL SOPLO (5/12, data/fauna.js SOPLO): la ballena que nada larga cada tanto un chorro blanco — sube de golpe, se abre
 *  arriba en una nube y el viento lo deshace. Es lo que se ve de lejos, antes que el lomo: por eso tiene un alto minimo
 *  en pantalla. El ritmo sale de la ballena misma (`cic`, `ph`), sin sorteos. */
function soplo(o, x, agua, k) {
  const S = FAUNA.SOPLO, per = S.CADA[0] + (S.CADA[1] - S.CADA[0]) * Math.min(1, Math.max(0, (o.cic - 0.85) / 0.35));
  const t = ((run.t + o.ph * 3.1) % per + per) % per;
  if (t > S.DUR) return;
  const u = t / S.DUR, sube = 1 - Math.pow(1 - Math.min(1, u / 0.22), 3), apaga = u < 0.5 ? 1 : 1 - (u - 0.5) / 0.5;
  const H = Math.max(S.MIN_PX, S.ALTO * k) * sube, R = Math.max(1.5, S.ANCHO * k * (0.6 + 0.8 * u));
  const vx = x + (o.vx > 0.2 ? 1 : -1) * 0.9 * k;            // el espiraculo, un poco adelante del centro
  const deriva = u * u * 0.8 * R;                            // el viento lo lleva para atras
  if (elementoNuevo('ballena')) { soploFino(ctx, vx, agua - 0.5, H, R, u, k, 0.8, (o.ph * 1000) | 0); return; }
  ctx.save();
  for (let i = 0; i < 4; i++) {                              // la nube de arriba: tres o cuatro bocanadas que se abren
    const f = 0.55 + i * 0.15, cx = vx + deriva * f + (i % 2 ? -0.35 : 0.35) * R, cy = agua - H * f;
    const r = R * (0.55 + 0.25 * i / 3) * (0.5 + 0.5 * sube), g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, 'rgba(240,246,245,' + (0.75 * apaga).toFixed(3) + ')'); g.addColorStop(1, 'rgba(240,246,245,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  // el chorro: una columna finita que se abre en V hacia arriba
  ctx.globalAlpha = 0.8 * apaga * (u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4);
  const n = Math.max(2, Math.round(H));
  for (let j = 0; j < n; j++) {
    const v = j / n, w = Math.max(1, (0.15 + 0.5 * v) * R);
    px(vx + deriva * v - w / 2, agua - j - 1, w, 1, v > 0.7 ? '#e8f1ef' : '#f6fbfa');
  }
  ctx.restore();
}
