// EL SEA WOLF — el dibujo (la logica es systems/seawolf.js; las perillas, data/tuning.js SW_*).
//
// Tres piezas, las tres en CELESTE HIELO (SEAWOLF_COL) para que no se confundan con el verde del
// radar, que es el Sea Dart:
//   · LA ZONA: una cupula sobre el buque, con el mismo lenguaje que la red del radar (arcos, un
//     barrido que late). Se ve venir de lejos y se enciende al entrar.
//   · EL ENGANCHE: mientras el buque te fija, una linea del buque a tu avion que titila. Es el
//     segundo de aviso: cuando deja de titilar, salen los misiles.
//   · EL MISIL: blanco y fino, con escape celeste y una estela recta y larga — el Sea Dart es
//     oscuro, con escape naranja y humo gris.
// El render no importa sistemas: todo llega por parametro (`sw` es `seawolf.snapshot()`).
import { ctx } from './ctx.js';
import { proj } from '../core/fx.js';
import { luzNoche } from './noche.js';
import { run } from '../core/run.js';
import { zVista } from '../core/blanco.js';
import { BL } from '../data/blanco.js';
import { colDefensa } from '../data/palette.js';
import { SW_ALTO } from '../data/tuning.js';
import { DEFENSAS } from '../data/defensas.js';
import { misilNuevo } from './municion_nueva.js';
import { terrenoTapa } from '../core/geografia.js';

const RX = 62, H = 46;            // la cupula: medio ancho y alto (unidades de mundo)
const ARCO_STEP = 70;             // separacion entre arcos
const SWEEP = 1.8;                // segundos que tarda el barrido en ir del buque al borde
const CERCA = 30;                 // lo que esta a menos de esto de la camara no se dibuja
const TAPA_K = 0.18;              // (17/12) lo tapado por una loma se dibuja a esta fraccion del brillo
const TAPA_N = 12;                // muestras de la recta lanzador → punto (las del dibujo; la logica usa mas)

/** TRAZA una linea de puntos {x, y, z, s} en dos pasadas: lo que el lanzador VE a la altura del avion a `alpha`, lo que
 *  una loma le TAPA a alpha·TAPA_K — "la zona cortada detras de la loma" (17/12, el autor via DEMO). `tapa(p)` lo decide. */
function trazar(pts, alpha, tapa) {
  for (const p of pts) p.t = tapa(p);
  for (const oculto of [false, true]) {
    ctx.globalAlpha = Math.max(0, alpha * (oculto ? TAPA_K : 1));
    ctx.beginPath();
    let va = false;
    for (let i = 0; i + 1 < pts.length; i++) {
      const p = pts[i], q = pts[i + 1];
      // el tramo p→q es TAPADO si alguna punta lo esta (asi las dos pasadas se tocan, sin hueco); `q.corte`: no se une
      if (q.corte || (p.t || q.t) !== oculto) { va = false; continue; }
      if (!va) ctx.moveTo(p.s.x, p.s.y);
      ctx.lineTo(q.s.x, q.s.y); va = true;
    }
    ctx.stroke();
  }
}

/** LA ZONA. `pz` = profundidad del avion. Se ve desde 1,6 veces su alcance y se enciende adentro. */
export function drawZonaSW(sw, pz, py) {
  if (!sw || !sw.on) return;
  const SW_ALCANCE = sw.alcance, SEAWOLF_COL = colDefensa(sw.tipo);
  const dist = sw.bz - pz;
  if (dist <= 0 || dist > SW_ALCANCE * 1.6) return;
  const vis = Math.min(1, (SW_ALCANCE * 1.6 - dist) / (SW_ALCANCE * 0.5));
  const dentro = sw.dentro;
  const pulso = dentro ? 0.6 + 0.4 * Math.abs(Math.sin(run.t * 5)) : 0.7;
  const col = dentro ? SEAWOLF_COL.punta : SEAWOLF_COL.cerca;
  const P3 = (x, y, z) => proj(x, y, zVista(z));
  // (17/12) ¿una loma le tapa al lanzador este punto de la zona, a TU altura (`py`)? Sin `py` no se tapa nada
  const oy = sw.oy === undefined ? SW_ALTO : sw.oy, wb = run.dist + sw.bz;
  const tapa = py === undefined ? () => false : p => terrenoTapa(sw.ox, oy, wb, p.x, py, run.dist + p.z, TAPA_N);
  ctx.save();
  ctx.lineWidth = 1; ctx.strokeStyle = col;
  // el BORDE sobre el agua: la mitad de adelante de la elipse — "de aca en adelante, te tiran"
  ctx.setLineDash([5, 3]);
  // (lo que queda pegado a la camara no se dibuja: a esa escala el borde es un trazo enorme que
  // cruza la pantalla y se lee como un recuadro, no como el limite de algo que esta alla adelante)
  const borde = [];
  for (let k = 0; k <= 32; k++) {
    const a = -Math.PI / 2 + Math.PI * k / 32;
    const z = sw.bz - SW_ALCANCE * Math.cos(a), x = BL.X + RX * Math.sin(a);
    if (z <= pz + CERCA) { if (borde.length) borde[borde.length - 1].corte2 = true; continue; }
    borde.push({ x, z, s: P3(x, 0.5, z), corte: borde.length > 0 && borde[borde.length - 1].corte2 });
  }
  trazar(borde, 0.75 * vis * pulso, tapa);
  ctx.setLineDash([]);
  // LOS ARCOS: cortes de la cupula a profundidad constante, anclados al buque (se mueven con el)
  const barrido = sw.bz - ((run.t / SWEEP) % 1) * SW_ALCANCE;
  for (let d = ARCO_STEP; d < SW_ALCANCE; d += ARCO_STEP) arco(SW_ALCANCE, sw.bz - d, sw.bz, pz, P3, (0.22 + 0.1 * (1 - d / SW_ALCANCE)) * vis * pulso, tapa);
  // EL BARRIDO: un arco que sale del buque hacia el borde, mas brillante — el radar de seguimiento
  arco(SW_ALCANCE, barrido, sw.bz, pz, P3, 0.65 * vis * pulso, tapa);
  // la COSTURA de arriba: el lomo de la cupula, del borde al buque
  ctx.globalAlpha = 0.35 * vis * pulso;
  ctx.beginPath();
  let ini = false;
  for (let k = 0; k <= 20; k++) {
    const z = sw.bz - SW_ALCANCE * (1 - k / 20);
    if (z <= pz + CERCA) continue;
    const f = Math.sqrt(Math.max(0, 1 - ((sw.bz - z) / SW_ALCANCE) ** 2));
    const s = P3(BL.X, H * f, z);
    ini ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); ini = true;
  }
  ctx.stroke();
  ctx.restore();
}

/** Un arco de la cupula a la profundidad `z` (semi-elipse, del agua al agua). */
function arco(SW_ALCANCE, z, bz, pz, P3, alpha, tapa) {
  if (z <= pz + CERCA || z >= bz) return;
  const f = Math.sqrt(Math.max(0, 1 - ((bz - z) / SW_ALCANCE) ** 2));
  if (f < 0.05) return;
  const pts = [];
  for (let k = 0; k <= 16; k++) {
    const a = Math.PI * k / 16, x = BL.X + RX * f * Math.cos(a);
    pts.push({ x, z, s: P3(x, H * f * Math.sin(a), z) });
  }
  trazar(pts, alpha, tapa || (() => false));
}

/** EL ENGANCHE: del buque a tu avion, mientras te fija (titila) y durante la salva (fija). */
export function drawEngancheSW(sw, plane, pz) {
  if (!sw || !sw.dentro || (sw.fase !== 'fija' && sw.fase !== 'salva')) return;
  if (sw.fase === 'fija' && Math.sin(run.t * 22) < 0) return;
  // (desde el LANZADOR que tira — su lugar del casco, o la escolta de costado: `ox`)
  const a = proj(sw.ox === undefined ? BL.X : sw.ox, SW_ALTO, zVista(sw.bz)), b = proj(plane.x, plane.y, pz);
  ctx.save();
  ctx.strokeStyle = colDefensa(sw.tipo).punta; ctx.lineWidth = 1;
  ctx.globalAlpha = sw.fase === 'salva' ? 0.9 : 0.55;
  ctx.setLineDash(sw.fase === 'salva' ? [] : [4, 3]);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.restore();
}

/** EL MISIL Sea Wolf, de frente: fino y blanco, escape celeste, y SU ESTELA ENTERA — la raya del
 *  camino que hizo desde el buque (m.tr, que junta systems/collision.js). Es lo que deja leerlo
 *  venir y elegir el momento del quiebre. Se dibuja a la profundidad COMPRIMIDA del buque (zVista):
 *  si no, a lo lejos no salia del casco sino de un punto mas cerca. */
export function drawMisilSW(m) {
  if (misilNuevo(m, m.def === 'cat' ? 'seacat' : 'seawolf', { vx: m.vx || 0, vy: m.vy || 0, vz: -(DEFENSAS[m.def] || DEFENSAS.wolf).vel, tr: m.tr && m.tr.length ? m.tr : null, comprime: true })) return;   // (23/12, UPGRADE)
  // EL SEA CAT es mas gordo y lento, con estela de HUMO naranja oscuro; el Sea Wolf, fino y blanco
  const cat = m.def === 'cat', SEAWOLF_COL = colDefensa(m.def);
  const P3 = (x, y, z) => proj(x, y, zVista(z));
  const s = P3(m.x, m.y, m.z), k = s.k;
  luzNoche(ctx, s.x, s.y, 8 + k * 2, cat ? [255, 150, 80] : [230, 235, 255], 0.75);   // de noche, el motor ilumina
  ctx.save();
  const tr = (m.tr || []).filter(p => p.z > 3);
  if (tr.length) {
    ctx.lineCap = 'round';
    for (const [col, w, al] of cat ? [['#2a1a10', 4, 0.3], ['#d8b89a', 2, 0.6]] : [['#0d1216', 3, 0.35], ['#e9f6fb', 1.2, 0.75]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.globalAlpha = al;
      ctx.beginPath();
      tr.forEach((p, i) => { const q = P3(p.x, p.y, p.z); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); });
      ctx.lineTo(s.x, s.y); ctx.stroke();
    }
  }
  // EL MISIL (11/12, el autor: "ese cuadrado amarillo es un misil de seacat o seawolf o algo asi, mejoralo por favor
  // porque se ve horrible de cerca"). Eran tres cuadrados — corona, cuerpo y escape — que de cerca crecian a placas.
  // Ahora es el misil: el CUERPO entre la cola y la nariz proyectadas (viene hacia vos, asi que casi siempre se ve de
  // punta y corto), la ojiva oscura, las ALAS EN CRUZ que giran despacio, y el MOTOR encendido en la cola. De lejos,
  // un punto redondo con su fogonazo (como el Sidewinder de render/aim9.js), con un piso de tamaño para verlo salir.
  const fl = 0.75 + Math.sin(run.t * 34 + m.z) * 0.25;
  const D = DEFENSAS[m.def] || DEFENSAS.wolf;
  const LARGO = cat ? 1.5 : 1.9, DIAM = cat ? 0.22 : 0.18, ALA = cat ? 0.36 : 0.22;   // m (Sea Cat ~1,5 m; Sea Wolf ~1,9 m)
  const ax = m.vx || 0, ay = m.vy || 0, az = -D.vel, an = Math.hypot(ax, ay, az) || 1;
  const ux = ax / an, uy = ay / an, uz = az / an;      // hacia donde apunta la nariz
  const nar = P3(m.x + ux * LARGO / 2, m.y + uy * LARGO / 2, m.z + uz * LARGO / 2);
  const col = P3(m.x - ux * LARGO / 2, m.y - uy * LARGO / 2, m.z - uz * LARGO / 2);
  const grosor = DIAM * k;
  const dot = (x, y, r, c, a) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, Math.max(0.6, r), 0, 6.2832); ctx.fill(); };
  const motor = (x, y, r) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,246,214,0.95)'); g.addColorStop(0.35, cat ? 'rgba(255,170,80,0.7)' : 'rgba(255,214,150,0.65)');
    g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  if (grosor < 2.2) {
    // DE LEJOS: humo, fogonazo, cuerpo, brillo — redondos
    // (con piso de tamaño: tiene que verse venir desde que sale del buque — el quiebre se juega mirandolo)
    dot(s.x, s.y, Math.max(3, 1.1 * k), cat ? '#b9aa98' : '#c9d0d3', 0.3);
    dot(s.x, s.y, Math.max(2, 0.7 * k) * fl, SEAWOLF_COL.escape, 0.8);
    dot(s.x, s.y, Math.max(1, 0.35 * k), cat ? '#4a4540' : '#dfe6ea', 1);
    dot(s.x, s.y, Math.max(0.5, 0.17 * k), '#fff6d8', 1);
    ctx.restore(); ctx.globalAlpha = 1;
    return;
  }
  // DE CERCA: la cola (el motor) va detras del cuerpo — viene de frente
  motor(col.x, col.y, Math.max(3, grosor * 2.6) * fl);
  const cuerpo = cat ? '#b8b4a6' : '#e8edf0', sombra = cat ? '#6f6a5e' : '#9aa4aa', ojiva = cat ? '#3a3a36' : '#5a6268';
  ctx.lineCap = 'round';
  // las ALAS EN CRUZ, a media eslora, girando despacio (el Sea Cat rola: lo guiaba un operador)
  const rol = run.t * (cat ? 2.2 : 1.4) + m.id, mx = (nar.x + col.x) / 2, my = (nar.y + col.y) / 2, sp = ALA * k;
  ctx.strokeStyle = sombra; ctx.lineWidth = Math.max(1, grosor * 0.35); ctx.globalAlpha = 1;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) { const a = rol + i * Math.PI / 2; ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(a) * sp, my + Math.sin(a) * sp); }
  ctx.stroke();
  // el CUERPO: un caño de la cola a la nariz, con su lado en sombra y su filo de luz
  ctx.strokeStyle = sombra; ctx.lineWidth = grosor;
  ctx.beginPath(); ctx.moveTo(col.x, col.y); ctx.lineTo(nar.x, nar.y); ctx.stroke();
  ctx.strokeStyle = cuerpo; ctx.lineWidth = grosor * 0.6;
  ctx.beginPath(); ctx.moveTo(col.x - grosor * 0.12, col.y - grosor * 0.12); ctx.lineTo(nar.x - grosor * 0.12, nar.y - grosor * 0.12); ctx.stroke();
  // las aletas de cola, mas chicas, en la misma cruz
  ctx.strokeStyle = sombra; ctx.lineWidth = Math.max(1, grosor * 0.3);
  ctx.beginPath();
  for (let i = 0; i < 4; i++) { const a = rol + Math.PI / 4 + i * Math.PI / 2; ctx.moveTo(col.x, col.y); ctx.lineTo(col.x + Math.cos(a) * sp * 0.6, col.y + Math.sin(a) * sp * 0.6); }
  ctx.stroke();
  // la OJIVA, oscura, y un brillo
  dot(nar.x, nar.y, grosor * 0.55, ojiva, 1);
  dot(nar.x - grosor * 0.2, nar.y - grosor * 0.2, grosor * 0.18, '#ffffff', 0.7);
  ctx.restore(); ctx.globalAlpha = 1;
}

/** EL HUMO DE CADA DISPARO (28/9): una bocanada blanca en la cubierta, del lado por donde salio el
 *  misil, que sube, se abre y se apaga. Con tiro continuo el buque queda envuelto en su propio humo,
 *  que es como se veia una fragata defendiendose. Va con el buque, a su profundidad comprimida. */
export function drawHumoSW(sw) {
  if (!sw || !sw.humos || !sw.humos.length || !(sw.bzb > 3)) return;
  ctx.save();
  for (const h of sw.humos) {
    const u = Math.max(0, Math.min(1, h.u));
    // A LA ESCALA DEL BUQUE, no del mundo: de lejos el casco mide pocas decenas de pixeles, y una
    // bocanada de tamaño real ahi era una mota. El humo se mide en largos de buque en pantalla.
    // Sale de DONDE salio el misil (PLAN_DEFENSAS_BUQUE): `dx`/`dz` desde el centro del buque — su
    // lanzador en la eslora, o la escolta de costado.
    const base = proj(BL.X + h.dx, SW_ALTO, zVista(sw.bzb + (h.dz || 0))), L = Math.max(24, BL.LEN * base.k);
    for (let j = 0; j < 5; j++) {
      // cinco copos por bocanada, cada uno con su deriva: el viento la tira hacia un costado
      const dx = Math.sin(h.s * 3.1 + j * 1.7) * L * (0.02 + u * 0.08) + u * L * 0.1;
      const dy = -(u * L * 0.32 + j * L * 0.015);
      const r = Math.max(3, L * (0.06 + u * 0.16) * (1 - j * 0.1));
      const s = { x: base.x + dx, y: base.y + dy };
      ctx.globalAlpha = (1 - u) * (u < 0.08 ? u / 0.08 : 1) * 0.6;
      // (11/12: copos REDONDOS — eran cuadrados, y de cerca la bocanada se leia como cajas apiladas)
      ctx.fillStyle = j === 0 && u < 0.25 ? '#fff6e0' : j % 2 ? '#c9ced1' : '#e4e8ea';
      ctx.beginPath(); ctx.arc(s.x, s.y, r / 2, 0, 6.2832); ctx.fill();
    }
  }
  ctx.restore();
}
