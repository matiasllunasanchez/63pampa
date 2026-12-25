// LA MUNICION NUEVA (23/12, UPGRADE, pieza `fuego`; el autor: "mejoremos las bombas y sus lanzamientos, la forma de representar la caida… SEA CAT, SEA
// WOLF, ETC… y las bombas qe caen desde arriba"). SOLO DIBUJO. La hoja (assets/ammo/fina.png, tools/blender/municion_fina.py) trae el color y la
// normal de cada punto, sin luz: aca se la ilumina una vez por clima —el sol, el cielo y el filo del contraluz—, como al resto de lo nuevo.
import { upgrade } from '../core/upgrade.js';
import { run } from '../core/run.js';
import { proj } from '../core/fx.js';
import { zVista } from '../core/blanco.js';
import { esTierraEn } from '../core/geografia.js';
import { ctx, SC, PZ } from './ctx.js';
import { clima } from './climas_nuevos.js';
import { copo } from './explosion_nueva.js';
import { halo, TUYA } from './fuego_nuevo.js';
import { luzNoche } from './noche.js';

const F = 96, NV = 10, FILAS = ['mk17', 'brp', 'tanque', 'paracaidas', 'seacat', 'seawolf', 'seadart', 'misil'], MEDIO = [1.40, 1.40, 2.2, 1.25, .80, 1.02, 2.36, 1.16], AN = F * NV, AL = F * FILAS.length;   // MEDIO: medio cuadro, en metros
const hoja = new Image(); hoja.src = '../assets/ammo/fina.png';
let datos = null, lista = null, clave = '', deQue = null;
export const medida = { pintadas: 0, dibujos: 0 };
// (23/12: se leia y se pintaba entera, los 80 cuadros, con el primer misil y en cada paso de un cambio de clima: 20 ms. Se lee al cargar, y se pinta el cuadro que se dibuja)
function lee() { if (datos) return true; if (!hoja.complete || !hoja.naturalWidth) return false; const c = document.createElement('canvas'); c.width = AN; c.height = AL * 2; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(hoja, 0, 0); datos = g.getImageData(0, 0, AN, AL * 2).data; return true; }
hoja.onload = () => { if (upgrade('fuego')) lee(); };
const hechas = new Uint8Array(NV * FILAS.length); let luz = null;
/** La hoja con la luz de este clima. Cada cuadro (96 px) se pinta la primera vez que hace falta, y de nuevo si cambio el cielo. */
function pinta() {
  const C = clima(), key = C.nombre + (C.mezcla < 1 ? (C.mezcla * 4 | 0) : ''); if (key === clave) return lista;
  if (!lee()) return null;
  const c = document.createElement('canvas'); c.width = AN; c.height = AL; luz = { g: c.getContext('2d'), S: [...C.elS], L: [...C.elL], E: [...C.elF], con: C.astro ? 1 : 0 }; hechas.fill(0);
  clave = key; lista = c; medida.pintadas++; return c;
}
function pintaCuadro(col, fila) {
  const { g, S, L, E, con } = luz, im = g.createImageData(F, F), D = im.data, n = AN * AL * 4;
  for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) {
    const i = ((fila * F + y) * AN + col * F + x) * 4, d = (y * F + x) * 4, a = datos[i + 3]; if (a < 40) continue;
    const nx = datos[n + i] / 127.5 - 1, ny = datos[n + i + 1] / 127.5 - 1, nz = datos[n + i + 2] / 127.5 - 1;
    // el cielo de arriba, el sol alto que roza el lomo, y el filo: lo que casi no te mira agarra el contraluz
    const cie = 0.62 + 0.38 * ny, sol = Math.max(0, ny * 0.86 + nx * 0.22 + 0.10) * (0.55 + 0.25 * con), filo = Math.max(0, 1 - Math.abs(nz)) ** 2.2 * (0.35 + 0.65 * Math.max(0, ny + 0.45)) * E[3] * (con ? 0.95 : 0.35);
    const q = v => Math.round(v * 14) / 14, k1 = q(cie), k2 = q(sol), k3 = q(Math.min(1, filo));   // en escalones, como el resto del dibujo fino
    for (let j = 0; j < 3; j++) { const v = datos[i + j] * (S[j] * k1 * 1.05 + L[j] * k2) + 4; D[d + j] = v + (255 * E[j] - v) * k3 * 0.8; }
    D[d + 3] = a;
  }
  g.putImageData(im, col * F, fila * F); hechas[fila * NV + col] = 1;
}
export function municionNueva() { if (!upgrade('fuego')) return false; deQue = pinta(); return !!deQue; }
/** Un cuadro: `fila` por nombre, `v` 0..1 (0 = de punta, 1 = de costado), centrado en (x, y), a `e` pixeles por metro, girado `giro`. */
export function pieza(fila, v, x, y, e, giro = 0, alfa = 1, ex = 1, ey = 1) {
  const f = FILAS.indexOf(fila), c = Math.max(0, Math.min(NV - 1, Math.round(v * (NV - 1)))), m = MEDIO[f] * e; if (!deQue || m < 0.6) return; medida.dibujos++; if (!hechas[f * NV + c]) pintaCuadro(c, f);
  ctx.save(); ctx.globalAlpha *= alfa; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.translate(Math.round(x * SC) / SC, Math.round(y * SC) / SC); if (giro) ctx.rotate(giro); if (ex !== 1 || ey !== 1) ctx.scale(ex, ey);
  ctx.drawImage(deQue, c * F, f * F, F, F, -m, -m, m * 2, m * 2); ctx.restore();
}
/** LA SOMBRA en el piso: blanda, chata, y mas chica y oscura cuanto mas cerca de tocar. */
let manchon = null;
export function sombra(x, y, r, a, chato = 0.24) {
  if (!manchon) { manchon = document.createElement('canvas'); manchon.width = manchon.height = 48; const g = manchon.getContext('2d'), q = g.createRadialGradient(24, 24, 0, 24, 24, 24); q.addColorStop(0, 'rgba(6,10,14,1)'); q.addColorStop(.45, 'rgba(6,10,14,.72)'); q.addColorStop(1, 'rgba(6,10,14,0)'); g.fillStyle = q; g.fillRect(0, 0, 48, 48); }
  const al = ctx.globalAlpha; ctx.globalAlpha = a; ctx.imageSmoothingEnabled = true; ctx.drawImage(manchon, x - r, y - r * chato, r * 2, r * 2 * chato); ctx.globalAlpha = al;
}

// ---------------- LO QUE SOLTAS VOS ----------------
const NACE_T = 0.42;
/** LA BOMBA (o el tanque) que cae. `mk17`: la de 500 kg; si no, la BRP, que abre su paracaidas a los `abre` s. `suelo` = la altura de la superficie. */
export function bombaCae(pm, { mk17 = false, tanque = false, frena = false, abre = 0.35, infla = 0.4, suelo = 1 } = {}) {
  if (!municionNueva()) return false;
  const s = proj(pm.x, pm.y, pm.z), k = s.k, t = pm.t || 0, alto = Math.max(0, pm.y - suelo), sh = proj(pm.x, suelo, pm.z);
  sombra(sh.x, sh.y, Math.max(2.2, k * (1.5 + alto * 0.05)), Math.max(0.16, 0.62 - alto * 0.022));
  // POR DONDE VINO: el camino queda dibujado un instante, como un hilo de aire que se deshace
  const h = pm._cam || (pm._cam = []), wz = run.dist + pm.z; if (!h.length || t - h[h.length - 1].t > 0.03) { h.push({ x: pm.x, y: pm.y, wz, t }); if (h.length > 16) h.shift(); }
  if (!pm._nace) pm._nace = { x: pm.x, y: pm.y + 0.4, wz, s: 1 + (Math.abs(pm.x * 911 + pm.y * 577) | 0) };
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#f2f4f2';
  for (let i = 1; i < h.length; i++) { const a = h[i - 1], b = h[i], za = a.wz - run.dist, zb = b.wz - run.dist, u = 1 - (t - b.t) / 0.5; if (u <= 0 || za < 3 || zb < 3) continue; const p = proj(a.x, a.y, za), q = proj(b.x, b.y, zb); ctx.globalAlpha = (pm.cine ? 0.6 : 0.34) * u; ctx.lineWidth = Math.max(0.5, Math.min(2.2, q.k * 0.10 * (1.6 - u))); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
  ctx.restore();
  // LA SUELTA: el cartucho del pilon la empuja — dos bocanadas que quedan donde estaba colgada
  if (t < NACE_T) { const o = pm._nace, z = o.wz - run.dist; if (z > 3) { const p = proj(o.x, o.y, z), u = t / NACE_T; for (let i = 0; i < 3; i++) copo(p.x + (i - 1) * p.k * (0.5 + u * 0.9), p.y - u * p.k * 0.3, p.k * (0.7 + 1.3 * u), 1, o.s + i, 0.5 * (1 - u), false); if (t < 0.07) halo(p.x, p.y, p.k * 1.3, TUYA.rgb, 0.8 * (1 - t / 0.07)); } }
  // CUANTO SE TUMBO: sale mirando para adelante y se va clavando de nariz; recien suelta cabecea un poco y se asienta
  const rel = Math.max(5, pm.vz - run.spd), v0 = Math.atan2(Math.abs(Math.min(0, pm.vy)), Math.max(14, rel * 0.12)) / (Math.PI / 2), bambolea = Math.exp(-t * 2.2);
  const conPara = frena && t > abre, u = conPara ? Math.min(1, (t - abre) / infla) : 0, inf = 1 - (1 - u) * (1 - u);
  let v = Math.max(0.12, Math.min(1, v0 + Math.sin(t * 11) * 0.07 * bambolea)); if (conPara) v = Math.max(v, 0.62 * inf);
  const giro = Math.sin(t * 8.5) * 0.16 * bambolea + (tanque ? Math.sin(t * 3 + pm.x) * 0.5 * Math.min(1, t) : 0);
  // el tamaño es el de antes (legible de lejos): la hoja vieja tenia 2,95 m por cuadro
  const e = Math.max(6, k * 3.6) * (pm.cine || 1) * (tanque ? 1.0 : mk17 ? 1.15 : frena ? 0.95 : 1.05) / 2.95, x = s.x, y = s.y;
  pieza(tanque ? 'tanque' : mk17 || !frena ? 'mk17' : 'brp', v, x, y, e, giro);
  if (conPara) {   // EL PARACAIDAS: se infla de golpe, rebota y tironea de la cola; la tela tapa cuando se lo ve de atras
    const a = v * Math.PI / 2, rebota = 1 + 0.16 * Math.sin(u * Math.PI * 2.4) * (1 - u), ep = e * (0.25 + 0.75 * inf) * rebota, bamb = Math.sin(t * 5.2) * 0.10;
    pieza('paracaidas', v, x + Math.sin(bamb) * e * 2, y - Math.sin(a) * (1.15 * e + 1.45 * ep), ep, bamb, 1, 1, 0.55 + 0.45 * inf);
  }
  return true;
}

// ---------------- LO QUE CAE DE ARRIBA ----------------
/** LA BOMBA QUE TE TIRAN (obstaculo `bomb`): la sombra que se cierra donde va a caer, el silbido de aire detras y el cuerpo clavandose. */
export function bombaDeArriba(o, k) {
  if (!municionNueva()) return false;
  const sh = proj(o.x, o.gy || 0, o.z), s = proj(o.x, o.y, o.z), c = Math.max(0, 1 - o.y / 70), agua = !esTierraEn(o.x, run.dist + o.z);
  sombra(sh.x, sh.y, (1.8 + c * 2.0) * k * 1.25, 0.24 + c * 0.5);
  // DONDE VA A CAER: un aro que se cierra sobre la sombra a medida que baja
  ctx.save(); ctx.lineWidth = Math.max(0.6, k * 0.10); ctx.strokeStyle = agua ? '#f6e9cf' : '#f0c98a'; ctx.globalAlpha = 0.25 + 0.55 * c; ctx.beginPath(); ctx.ellipse(sh.x, sh.y, (2.4 + 7 * (1 - c)) * k, (2.4 + 7 * (1 - c)) * k * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
  const L = (7 + c * 8) * k, g = ctx.createLinearGradient(0, s.y - L, 0, s.y); g.addColorStop(0, 'rgba(240,242,240,0)'); g.addColorStop(1, 'rgba(240,242,240,.42)'); ctx.globalAlpha = 1; ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(s.x, s.y - L); ctx.lineTo(s.x + k * 0.36, s.y); ctx.lineTo(s.x - k * 0.36, s.y); ctx.fill(); ctx.restore();
  pieza('mk17', 0.92, s.x, s.y, k * 1.12, Math.sin(run.t * 6 + (o.ph || 0)) * 0.09); return true;
}

// ---------------- LO QUE VIENE HACIA VOS ----------------
const CLASE = {
  seacat: { largo: 1.48, e: 1.35, raya: 'rgb(232,206,172)', humo: [0.45, 2.0], llama: [255, 140, 60], alma: '#ffe9b0' },   // lento y con humo pardo; las bengalas de la cola, con las que lo guiaba el operador
  seawolf: { largo: 1.9, e: 1.35, raya: 'rgb(238,248,252)', humo: [0.32, 1.35], llama: [190, 226, 255], alma: '#fffbe8' },   // rapido: un hilo blanco y derecho
  seadart: { largo: 4.4, e: 1.45, humo: [0.6, 2.6], llama: [255, 170, 80], alma: '#fff2c8' },
  misil: { largo: 2.2, e: 3.2, humo: [0.32, 1.5], llama: [255, 160, 76], alma: '#fff2c8' },
};
/** LA ESTELA: el humo que dejo por donde paso. Finito al salir del motor, se abre y se aclara; cerca del misil todavia trae luz. `pts` = de lo mas viejo a lo mas nuevo, en pantalla. */
function estela(pts, D, sem) {
  let tot = 0; const l = [0]; for (let i = 1; i < pts.length; i++) l.push(tot += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)); if (tot < 1) return;
  // el alma: una raya clara y continua, que es lo que se lee de lejos
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [col, w, a] of [['rgb(14,18,22)', 3.4, 0.30], [D.raya || 'rgb(240,242,240)', 1.7, 0.85]]) for (let i = 1; i < pts.length; i++) { const u = l[i] / tot; ctx.globalAlpha = a * (0.25 + 0.75 * u); ctx.strokeStyle = col; ctx.lineWidth = Math.max(0.5, Math.min(w, w * (0.45 + pts[i].k * 0.12))); ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke(); }
  ctx.restore();
  const n = Math.min(30, 4 + tot / 2.4 | 0); let j = 1;
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, d = u * tot; while (j < pts.length - 1 && l[j] < d) j++; const a = pts[j - 1], b = pts[j], f = (d - l[j - 1]) / Math.max(1e-3, l[j] - l[j - 1]), x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, k = a.k + (b.k - a.k) * f, w = Math.max(1.1, k * (D.humo[0] + D.humo[1] * (1 - u))), q = (sem * 7 + i * 13) | 0;
    copo(x + Math.sin(q) * w * 0.25, y + Math.cos(q * 1.7) * w * 0.2, w, 1, q & 1023, 0.34 + 0.5 * u, false); }
}
/** UN MISIL que viene de frente. `q`: seacat, seawolf, seadart o misil. `tr`: su camino en el mundo (o null). (vx, vy, vz) = hacia donde va. */
export function misilNuevo(m, q, { vx = 0, vy = 0, vz = -100, tr = null, comprime = false, tope = 3 } = {}) {
  if (!municionNueva()) return false;
  const D = CLASE[q], P = (x, y, z) => proj(x, y, comprime ? zVista(z) : z), s = P(m.x, m.y, m.z), k = s.k, sem = 1 + (Math.abs(((m.id || 0) * 37 + (m._sem || (m._sem = 1 + (Math.abs(m.x * 331 + m.z * 17) | 0)))) | 0)), n = Math.hypot(vx, vy, vz) || 1, U = [vx / n, vy / n, vz / n];
  luzNoche(ctx, s.x, s.y, 8 + k * 2.2, D.llama, 0.8);
  // el que no trae su camino anotado lo guarda aca (solo para el humo)
  if (!tr) { tr = m._cam || (m._cam = []); const wz = run.dist + m.z, ul = tr[tr.length - 1]; if (!ul || ul.wz - wz > 4) { tr.push({ x: m.x, y: m.y, wz }); if (tr.length > 22) tr.shift(); } }
  const pts = []; for (const p of tr) { const z = p.wz !== undefined ? p.wz - run.dist : p.z; if (z > Math.max(3, m.z)) pts.push(P(p.x, p.y, z)); } pts.push(s); estela(pts, D, sem);
  // para donde apunta: el eje entre la cola y la nariz, y el angulo con la mirada (de lo que se estira en pantalla)
  const l = D.largo / 2, a = P(m.x + U[0] * l, m.y + U[1] * l, Math.max(3, m.z + U[2] * l)), b = P(m.x - U[0] * l, m.y - U[1] * l, m.z - U[2] * l), dx = a.x - b.x, dy = a.y - b.y, L = Math.hypot(dx, dy), v = Math.asin(Math.min(1, L / Math.max(0.01, D.largo * k))) / (Math.PI / 2);
  const e = Math.max(k * D.e, tope / 0.8 / MEDIO[FILAS.indexOf(q)]), giro = (L > 0.4 ? Math.atan2(dy, dx) + Math.PI / 2 : 0) + (q === 'seacat' ? run.t * 1.6 : 0) * (v < 0.25 ? 1 : 0) + (q === 'misil' ? run.t * 1.5 + sem : 0) * (v < 0.25 ? 1 : 0);
  // EL MOTOR, detras: el resplandor y la llama que asoman alrededor del cuerpo, temblando
  const late = 0.8 + 0.2 * Math.sin(run.t * 47 + sem) * Math.cos(run.t * 31), r = Math.max(3, k * 0.66) * late, cx = s.x - (dx ? dx / (L || 1) : 0) * Math.min(L * 0.5, k), cy = s.y - (dy ? dy / (L || 1) : 0) * Math.min(L * 0.5, k);
  halo(cx, cy, r * 2.5, D.llama, 0.95); halo(cx, cy, r * 1.25, [255, 236, 190], 0.9);
  if (k * D.e * MEDIO[FILAS.indexOf(q)] > 1.6) pieza(q, v, s.x, s.y, e, giro);
  // las BENGALAS del Sea Cat en la cola (de lejos, el punto que lo delata)
  if (q === 'seacat') for (const g of [0.785, 3.927]) { const w = giro + g, d = 0.15 * e; halo(cx + Math.cos(w) * d, cy + Math.sin(w) * d, Math.max(1.4, k * 0.3) * late, [255, 90, 50], 0.95); }
  if (k < 2.2) { ctx.fillStyle = D.alma; ctx.globalAlpha = 1; const w = Math.max(1, k * 0.42); ctx.beginPath(); ctx.arc(s.x, s.y, w * 0.6, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1; return true;
}
/** EL SEA DART PRENDIENDOSE: el fogonazo del motor y la nube del lanzamiento que se arma. `u` 0..1. */
export function enciende(m, u) {
  if (!municionNueva()) return false; const s = proj(m.x, m.y, m.z), r = Math.max(4, s.k * 2.4) * (0.4 + 0.6 * u), sem = 1 + (Math.abs(m.z * 13 + m.x * 7) | 0);
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + sem, d = r * (0.2 + 0.65 * u) * (0.4 + 0.6 * ((i * 7) % 9) / 9); copo(s.x + Math.cos(a) * d, s.y + Math.abs(Math.sin(a)) * d * 0.5 - r * 0.1, r * (0.55 + 0.5 * u), 1, sem + i, 0.55, false); }
  halo(s.x, s.y, r * (0.8 + 0.25 * Math.sin(run.t * 43)), [255, 190, 96], 1); halo(s.x, s.y, r * 0.4, [255, 246, 214], 1); return true;
}
/** EL SEA SLUG que pica: su estela y su cuerpo, girado con su velocidad. */
export function slugNuevo(o, k) {
  if (!municionNueva()) return false; const sh = proj(o.gx != null ? o.gx : o.x, 0, o.z), c = Math.max(0, 1 - o.y / 70), D = CLASE.seadart; sombra(sh.x, sh.y, (2.4 + c * 2.4) * k, 0.22 + c * 0.42);
  const pts = (o.tr || []).map(p => proj(p.x, p.y, o.z)), n = proj(o.x, o.y, o.z), b = proj(o.x - (o.vx || 0) * 0.14, o.y + o.vy * 0.14, o.z); pts.push(n); estela(pts, { humo: [0.8, 2.8] }, 5);
  const an = Math.atan2(n.y - b.y, n.x - b.x), e = Math.max(k, 1.4) * 1.05, qx = n.x - Math.cos(an) * 2.2 * e, qy = n.y - Math.sin(an) * 2.2 * e, late = 0.85 + 0.15 * Math.sin(run.t * 51); luzNoche(ctx, qx, qy, 10 + k * 3, D.llama, 0.9);
  halo(qx, qy, k * 2.1 * late, D.llama, 1); halo(qx - Math.cos(an) * k * 0.5, qy - Math.sin(an) * k * 0.5, k * 0.95 * late, [255, 240, 200], 1); pieza('seadart', 1, n.x, n.y, e, an + Math.PI / 2); return true;
}
