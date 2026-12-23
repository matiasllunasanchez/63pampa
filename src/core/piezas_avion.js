// EL AVION QUE SE DESARMA EN SUS PARTES (23/12, UPGRADE). La fisica, una sola para todos; por donde se corta cada avion y cuanto pesa cada pedazo, en
// data/piezas_avion.js; el dibujo, en render/piezas_avion.js, que avisa aca cuando la malla de un avion ya esta lista (`LISTAS`).
// Cada pedazo sale de SU lugar del avion, con la velocidad que traia ese lugar (el ala de afuera, si venia rolando, sale mas rapido) y despues:
//   · las chapas (ala, deriva) empujan contra el aire de cara: planean, se hamacan y van de costado; los tubos caen en arco
//   · contra el piso rebotan, resbalan y quedan apoyados en su lado chato; en el agua pican, frenan de golpe y se hunden, cada uno a su ritmo
import { CORTES, FAMILIA, PIEZAS_AV, G_PIEZAS } from '../data/piezas_avion.js';
import { PLANES } from '../data/planes.js';
import { obstacles } from './world.js';
import { run } from './run.js';
import { upgrade } from './upgrade.js';

export const LISTAS = new Map();   // clave → (pieza → su centro, en metros)
/** Unidades de mundo por metro del avion (la pone el dibujo: la misma medida que la hoja). */
export const MEDIDA = { u: 0.3 };
/** La clave de la malla del avion que venias volando, o null (sin UPGRADE, o sin partes propias: como siempre). */
export function claveDe(look) {
  const pl = look && PLANES[look.sel], m = pl && /planes\/([a-z0-9-]+)\/sheet\.png/.exec(pl.sheet || ''), k = m && FAMILIA[m[1]];
  return upgrade('aviones') && k && LISTAS.has(k) ? k : null;
}
export const rotMat = (cab, gui, rol) => { const [ca, sa, cg, sg, cr, sr] = [Math.cos(cab), Math.sin(cab), Math.cos(gui), Math.sin(gui), Math.cos(rol), Math.sin(rol)], A = [cr, -sr, 0, ca * sr, ca * cr, -sa, sa * sr, sa * cr, ca];
  return [cg * A[0] - sg * A[6], cg * A[1] - sg * A[7], cg * A[2] - sg * A[8], A[3], A[4], A[5], sg * A[0] + cg * A[6], sg * A[1] + cg * A[7], sg * A[2] + cg * A[8]]; };
const az = (a, b) => a + Math.random() * (b - a);
/** Gira la pose `R` lo que dice `w` (rad/s, en los ejes de la pantalla: derecha, arriba, hacia la camara). */
function gira(R, w, dt) {
  const m = Math.hypot(...w), a = m * dt; if (a < 1e-5) return; const [x, y, z] = w.map(v => v / m), c = Math.cos(a), s = Math.sin(a), t = 1 - c;
  const Q = [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
  const N = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) N.push(Q[i * 3] * R[j] + Q[i * 3 + 1] * R[j + 3] + Q[i * 3 + 2] * R[j + 6]);
  for (let i = 0; i < 9; i++) R[i] = N[i];
  // (derecha: si no, al rato la pieza se deforma)
  const n = (a, b, c) => { const m = Math.hypot(R[a], R[b], R[c]) || 1; R[a] /= m; R[b] /= m; R[c] /= m; }; n(0, 1, 2);
  const d = R[0] * R[3] + R[1] * R[4] + R[2] * R[5]; for (let i = 0; i < 3; i++) R[3 + i] -= d * R[i]; n(3, 4, 5);
  R[6] = R[1] * R[5] - R[2] * R[4]; R[7] = R[2] * R[3] - R[0] * R[5]; R[8] = R[0] * R[4] - R[1] * R[3];
}
/** Larga una pieza. `o`: de donde sale { x, y, wz, vx, vy, vw, R, w }; `q`: que pieza; `e`: el empujon { x, y, z } en unidades por segundo. */
export function sueltaPieza(k, look, o, q, e, extra) {
  q = { ...q, sem: 1 + (Math.random() * 900 | 0) }; const T = PIEZAS_AV[q.p.replace(/[DI]$/, '')], c = LISTAS.get(k)(q); if (!c) return null; const R = o.R.slice(), u = MEDIDA.u, d = [0, 1, 2].map(i => (R[i * 3] * c[0] + R[i * 3 + 1] * c[1] + R[i * 3 + 2] * c[2]) * u), w = o.w || [0, 0, 0];
  // (en la pantalla la z viene hacia la camara; en el mundo va hacia adelante)
  const p = { type: 'chunk', done: true, chunkT: 0, mundo: true, pieza3d: true, k, q, look, c0: c, R,
    x: o.x + d[0], y: Math.max(0.3, o.y + d[1]), wz: o.wz - d[2], z: o.wz - d[2] - run.dist,
    vx: (o.vx || 0) + (w[1] * d[2] - w[2] * d[1]) * 0.8 + e.x, vy: (o.vy || 0) + (w[2] * d[0] - w[0] * d[2]) * 0.8 + e.y, vz: (o.vw || 0) + e.z,
    w: [w[0] * 0.5 + az(-1, 1) * T.gira * 0.7, w[1] * 0.5 + az(-1, 1) * T.gira * 0.45, w[2] * 0.7 + az(-1, 1) * T.gira],
    fuego: T.fuego * az(0.8, 1.2), humoT: 0, toques: 0, spin: 0, vspin: 0, size: 1, hot: false, grav: 0, ph: Math.random() * 6, parte: null, vida: 9, ...extra };
  obstacles.push(p); return p;
}
/** EL AVION ENTERO EN PARTES, al reventar. `o` como arriba; `roto`: lo que ya habia perdido. Devuelve false si este avion no tiene partes: que siga lo de siempre. */
export function desarma(look, o, roto, fuerza = 1, sin = []) {
  const k = claveDe(look); if (!k) return false; const C = CORTES[k], r = roto || {}, F = fuerza;
  for (const l of [1, -1]) { const corte = l > 0 ? r.der : r.izq, b = corte ? corte * C.span : 9, p = l > 0 ? 'alaD' : 'alaI'; if (b - C.xa < 0.5) continue;
    sueltaPieza(k, look, o, { p, a: C.xa, b }, vec(o.R, [l * az(9, 14) * F, az(4, 9) * F, 0], az(-7, 1))); }
  if (!r.cola) sueltaPieza(k, look, o, { p: 'deriva' }, vec(o.R, [az(-4, 4) * F, az(9, 14) * F, 0], az(-9, -3)));
  sueltaPieza(k, look, o, { p: 'morro', punta: !!r.trompa }, vec(o.R, [az(-3, 3) * F, az(1, 6) * F, 0], az(6, 11) * F));
  sueltaPieza(k, look, o, { p: 'cola' }, vec(o.R, [az(-5, 5) * F, az(3, 8) * F, 0], az(-7, -2)));
  if (!sin.includes('centro')) sueltaPieza(k, look, o, { p: 'centro' }, vec(o.R, [az(-2, 2), az(2, 6) * F, 0], az(-2, 3)));
  return true;
}
const vec = (R, v, ade) => ({ x: R[0] * v[0] + R[1] * v[1], y: Math.abs(R[3] * v[0] + R[4] * v[1]) * 0.6 + (R[3] * v[0] + R[4] * v[1]) * 0.4, z: ade });

/** UN CUADRO de una pieza. `piso(x, wz)` → [alto del suelo, es tierra]; `golpe(o, tierra, fuerza)`: lo que levanta al tocar. */
export function pasoPieza(o, dt, piso, golpe) {
  o.chunkT += dt; const n = o.q.p.replace(/[DI]$/, ''), T = PIEZAS_AV[n], R = o.R, [suelo, tierra] = piso(o.x, o.wz), chapa = n === 'ala' || n === 'deriva', radio = chapa ? 0.18 : 0.42;
  if (o.hundida) {                                                   // en el agua: sin velocidad casi, y para abajo
    const f = Math.max(0, 1 - dt * 2.6); o.vx *= f; o.vz *= f; o.vy += (-T.hunde - o.vy) * Math.min(1, dt * 3); o.w = o.w.map(v => v * Math.max(0, 1 - dt * 2.2)); apoya(o, chapa, dt, 1.4);
    o.x += o.vx * dt; o.y += o.vy * dt; o.wz += o.vz * dt; o.z = o.wz - run.dist; gira(R, o.w, dt); if (o.y < -2.4) o.chunkT = o.vida + 1; return;
  }
  if (!o.quieta) {
    // EL AIRE. La cara de la chapa: su normal, en pantalla. Lo que va de frente a esa cara frena mucho; lo que va de canto, casi nada
    const N = n === 'deriva' ? [R[0], R[3], R[6]] : [R[1], R[4], R[7]], v = [o.vx, o.vy, -o.vz * 0.12], c = v[0] * N[0] + v[1] * N[1] + v[2] * N[2], q = T.plano * c * dt * Math.min(1.6, 0.35 + Math.abs(c) * 0.06);
    o.vx -= N[0] * q; o.vy -= N[1] * q; o.vz += N[2] * q * 0.12; const f = 1 - T.aire * dt; o.vx *= f; o.vz *= f; o.vy -= G_PIEZAS * dt;
    // y la hamaca: el aire la da vuelta hacia el lado que le pega
    if (chapa) { const h = c * 0.09 * dt; o.w[0] += (N[2] * v[1] - N[1] * v[2]) * h; o.w[2] += (N[1] * v[0] - N[0] * v[1]) * h; const m = Math.hypot(...o.w); if (m > 11) o.w = o.w.map(x => x * 11 / m); }
    o.x += o.vx * dt; o.y += o.vy * dt; o.wz += o.vz * dt; gira(R, o.w, dt);
  }
  o.z = o.wz - run.dist;
  if (o.y > suelo + radio || o.vy > 0 || o.quieta) return;
  const v = -o.vy, h = Math.hypot(o.vx, o.vz); o.y = suelo + radio; o.toques++;
  if (v > 3.5) golpe(o, tierra, Math.min(1.6, v / 14 + h / 90));
  if (!tierra) {   // EL AGUA: rapido y rasante, pica como una piedra (una o dos veces); si no, se la traga
    if (h > 34 && o.toques < (chapa ? 3 : 2) && v < 22) { o.vy = v * 0.42 + 2; o.vx *= 0.7; o.vz *= 0.72; o.w = o.w.map(x => x * 0.8 + az(-2, 2)); } else { o.hundida = true; o.vy = -v * 0.15; o.vx *= 0.35; o.vz *= 0.4; o.fuego = Math.min(o.fuego, o.chunkT + 0.3); }
    return; }
  if (v > 3) { o.vy = v * T.rebote; const f = 1 - 0.16 * T.roce; o.vx *= f; o.vz *= f; const k = Math.min(1, h / 40); o.w = [o.w[0] * 0.5 - k * 4 * (chapa ? 0.6 : 1), o.w[1] * 0.6 + az(-2, 2), o.w[2] * 0.6 + az(-2, 2)]; return; }
  // resbalando: frena, y se acomoda sobre su lado chato
  o.vy = 0; const f = Math.max(0, 1 - T.roce * dt * 0.9 - 9 * dt / Math.max(1, h)); o.vx *= f; o.vz *= f; o.w = o.w.map(x => x * Math.max(0, 1 - dt * 5)); apoya(o, chapa, dt, 9);
  if (h > 12 && Math.random() < dt * 14) golpe(o, tierra, 0.35);
  if (h < 1 && Math.hypot(...o.w) < 0.25) o.quieta = true;
}
/** Lo que la acuesta: la chapa, sobre su cara; el tubo, a lo largo. */
function apoya(o, chapa, dt, f) {
  const R = o.R; if (chapa) { const d = o.q.p === 'deriva' ? 0 : 1, N = [R[d], R[3 + d], R[6 + d]], s = N[1] < 0 ? -1 : 1; o.w[0] += -N[2] * s * f * dt; o.w[2] += N[0] * s * f * dt; }
  else { const e = [R[2], R[5], R[8]]; o.w[0] += e[1] * e[2] * f * dt; o.w[2] -= e[1] * e[0] * f * dt; }
}
