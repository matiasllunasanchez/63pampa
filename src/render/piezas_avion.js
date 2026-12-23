// LAS PARTES DEL AVION, EN 3D (23/12, UPGRADE). SOLO DIBUJO; como caen, en core/piezas_avion.js.
// No hay hojas: se corta en vivo la malla que el juego ya trae para LAS ISLAS (assets/mallas/<clave>.js), con una linea de chapa rasgada, y se la
// dibuja pixel por pixel al tamaño del pixel del mar. Por eso cada avion se rompe en SUS partes, se ven de cualquier lado —el canto, la panza, las
// cuadernas de adentro— y toman la luz del clima igual que el avion entero (la misma cuenta que render/aviones_nuevos.js `copia`).
import { ctx, PZ, SC } from './ctx.js';
import { proj } from '../core/fx.js';
import { run } from '../core/run.js';
import { plane } from '../core/state.js';
import { CORTES, FAMILIA } from '../data/piezas_avion.js';
import { LISTAS, MEDIDA, rotMat, claveDe } from '../core/piezas_avion.js';
import { PLANES, SHEET_FW } from '../data/planes.js';
import { PLANE_SCALE } from './plane.js';
import { luzAhora } from './aviones_nuevos.js';
import { fuegoPegado } from './explosion_nueva.js';
import { skinOf } from '../data/skins.js';
import { luz } from './brillo.js';

const PIX = 0.5, N = 200, lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function ruido(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h1(i, j) * (1 - a) + h1(i + 1, j) * a) * (1 - b) + (h1(i, j + 1) * (1 - a) + h1(i + 1, j + 1) * a) * b; }
/** Cuanto se corre la rotura en ese punto (metros): lenguas grandes y dientes chicos. */
const rasga = (a, b, s) => (ruido(a * 1.6 + s, b * 1.6 + 3) - 0.5) * 0.7 + (ruido(a * 6 + 9, b * 6 + s) - 0.5) * 0.3;

// ---------------- LA MALLA ----------------
// los metros por pixel de la hoja base: el horno ve 9,47 unidades de ancho a la distancia del avion, a 0,61 unidades por metro
// (en una funcion: al cargarse este archivo, plane.js todavia no termino de armarse)
export const PX_METRO = () => SHEET_FW * PLANE_SCALE * 0.61 / 9.47;
const MALLAS = new Map(), PEDIDA = new Set();
const clavePlano = pl => { const m = pl && /planes\/([a-z0-9-]+)\/sheet\.png/.exec(pl.sheet || ''); return m && FAMILIA[m[1]]; };
/** Pide la malla del avion elegido (game.js, al elegirlo). Con ella lista, core/piezas_avion.js ya puede romperlo en partes. */
export function preparaPiezas(pl) {
  const k = clavePlano(pl); if (!k || !CORTES[k] || MALLAS.has(k)) return;
  const M = window.__MALLAS && window.__MALLAS[k]; if (M) { MALLAS.set(k, arma(M)); MEDIDA.u = PX_METRO() / proj(0, 0, PZ).k; LISTAS.set(k, q => medio(MALLAS.get(k), q, CORTES[k])); return; }
  if (PEDIDA.has(k) || !document.head) return; PEDIDA.add(k); const s = document.createElement('script'); s.src = '../assets/mallas/' + k + '.js'; document.head.appendChild(s);
}
/** Las normales, suaves donde la chapa es curva y duras en las aristas. */
function arma(m) {
  const n = m.tris, P = new Float32Array(m.pos), C = new Uint8Array(n * 3), F = new Float32Array(n * 3), Q = new Float32Array(n * 9), en = new Map();
  for (let t = 0; t < n; t++) { const o = t * 9, ax = P[o + 3] - P[o], ay = P[o + 4] - P[o + 1], az = P[o + 5] - P[o + 2], bx = P[o + 6] - P[o], by = P[o + 7] - P[o + 1], bz = P[o + 8] - P[o + 2];
    F[t * 3] = ay * bz - az * by; F[t * 3 + 1] = az * bx - ax * bz; F[t * 3 + 2] = ax * by - ay * bx; for (let c = 0; c < 3; c++) C[t * 3 + c] = Math.round(m.col[t * 3 + c] * 255);
    for (let v = 0; v < 3; v++) { const k = [0, 1, 2].map(i => Math.round(P[o + v * 3 + i] * 200)).join(); let l = en.get(k); if (!l) en.set(k, l = []); l.push(t); } }
  const L = t => Math.hypot(F[t * 3], F[t * 3 + 1], F[t * 3 + 2]) || 1;
  for (let t = 0; t < n; t++) for (let v = 0; v < 3; v++) { const o = t * 9 + v * 3, k = [0, 1, 2].map(i => Math.round(P[o + i] * 200)).join(); let x = 0, y = 0, z = 0;
    for (const u of en.get(k)) { if ((F[t * 3] * F[u * 3] + F[t * 3 + 1] * F[u * 3 + 1] + F[t * 3 + 2] * F[u * 3 + 2]) / L(t) / L(u) < 0.6) continue; x += F[u * 3]; y += F[u * 3 + 1]; z += F[u * 3 + 2]; }
    const l = Math.hypot(x, y, z) || 1; Q[o] = x / l; Q[o + 1] = y / l; Q[o + 2] = z / l; }
  return { n, P, C, Q };
}

// ---------------- LOS CORTES ----------------
/** Cuanto falta para el borde de la rotura, en metros (> 0: esto es de la pieza). `q` = que pieza; `C` = por donde se corta este avion. */
function adentro(q, C, x, y, z) {
  const s = q.sem || 1, a = Math.abs(x), der = Math.min(y - C.yd - 0.35 * rasga(z, 1, s), z - C.zd - 0.5 * rasga(y, 2, s));
  switch (q.p) {
    case 'alaD': case 'alaI': { const l = q.p === 'alaD' ? x : -x; return Math.min(l - q.a - 0.3 - rasga(z, y, s), q.b - l + rasga(z, y, s + 5), z - C.za + 0.6, -der); }
    case 'deriva': return der;
    case 'morro': return Math.min(C.zm - z + rasga(x * 1.3, y * 1.3, s), q.punta ? z + 4.7 - 0.6 * rasga(x * 2, y * 2, s) : 9);
    case 'punta': return 0.6 * rasga(x * 2, y * 2, s) - z - 5.6 + 0.9;   // (la trompa, de la antena para adelante: lo que pierde de un golpe)
    case 'cola': return Math.min(z - C.zc + rasga(x * 1.3, y * 1.3, s), C.xa - a, -der);
    case 'centro': return Math.min(z - C.zm - rasga(x * 1.3, y * 1.3, s), C.zc - z - rasga(x * 1.3, y * 1.3, s), a > C.xa - 0.4 ? C.xa - a + rasga(z, y, s) : 9, -der);
    default: { let d = 9; if (q.izq) d = Math.min(d, x + q.izq * C.span - rasga(z, y, s)); if (q.der) d = Math.min(d, q.der * C.span - x + rasga(z, y, s)); if (q.cola) d = Math.min(d, -der); if (q.trompa) d = Math.min(d, z + 4.7 - 0.6 * rasga(x * 2, y * 2, s)); return d; }
  }
}
/** Los triangulos de la pieza: [t, ¿hay que mirar pixel por pixel?]. Se hace una vez por pieza. */
function elige(M, q, C) {
  const L = []; for (let t = 0; t < M.n; t++) { let lo = 1e9, hi = -1e9, r = 0; const o = t * 9, P = M.P, mx = (P[o] + P[o + 3] + P[o + 6]) / 3, my = (P[o + 1] + P[o + 4] + P[o + 7]) / 3, mz = (P[o + 2] + P[o + 5] + P[o + 8]) / 3;
    for (let v = 0; v < 3; v++) { r = Math.max(r, Math.hypot(P[o + v * 3] - mx, P[o + v * 3 + 1] - my, P[o + v * 3 + 2] - mz)); }
    const d = adentro(q, C, mx, my, mz); lo = d - r - 0.7; hi = d + r + 0.7; if (hi < 0) continue; L.push(t, lo > 0 ? 0 : 1); }
  return L;
}

/** El centro de la pieza, en metros: sobre el gira. */
function medio(M, q, C) {
  let x = 0, y = 0, z = 0, s = 0; const P = M.P; for (let t = 0; t < M.n; t++) { const o = t * 9, mx = (P[o] + P[o + 3] + P[o + 6]) / 3, my = (P[o + 1] + P[o + 4] + P[o + 7]) / 3, mz = (P[o + 2] + P[o + 5] + P[o + 8]) / 3; if (adentro(q, C, mx, my, mz) < 0) continue;
    const ax = P[o + 3] - P[o], ay = P[o + 4] - P[o + 1], az = P[o + 5] - P[o + 2], bx = P[o + 6] - P[o], by = P[o + 7] - P[o + 1], bz = P[o + 8] - P[o + 2], w = Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx); x += mx * w; y += my * w; z += mz * w; s += w; }
  return s ? [x / s, y / s, z / s] : null;
}

// ---------------- EL DIBUJO ----------------
const MM = N * 2, zb = new Float32Array(MM * MM), qt = new Int16Array(MM * MM), qv = new Float32Array(MM * MM * 2), qm = new Uint8Array(MM * MM), XY = new Float32Array(9), cache = new WeakMap();
const LIENZOS = []; let tic = 0, IMG = null;   // (los lienzos se reusan: el que nadie mira hace mas de 60 dibujos)
function lienzo(g) { let l = LIENZOS.find(l => l.de === g) || LIENZOS.find(l => tic - l.de.tic > 60); if (!l) { const cv = document.createElement('canvas'); cv.width = cv.height = N; LIENZOS.push(l = { cv, x: cv.getContext('2d'), de: g }); } if (l.de !== g) { l.de.a = null; l.de = g; } return l; }
 export const medidaPz = { n: 0, ms: 0, cupo: 2 };   // (`cupo`: cuantos dibujos nuevos por cuadro, como mucho)
let cuadro = NaN, hechos = 0;
// EN PASOS CHICOS A PROPOSITO (23/12): era una sola funcion con los dos bucles adentro, y cuando el motor descartaba su version compilada en plena vuelta
// terminaba el dibujo interpretado: 300 a 460 ms de tiron al chocar el ultimo avion (CPU a un cuarto), contra 13 cuando salia bien. Partida, la vuelta
// siguiente ya entra compilada. La cuenta es la misma, numero por numero.
const CAJA = [0, 0, 0, 0];   // (lo que ocupa la pieza: x y x y)
/** Un punto de la malla, a la pantalla. */
function pasa(P, i, j, R, c, f0, m) { const D = 20.5, x = P[i] - c[0], y = P[i + 1] - c[1], z = P[i + 2] - c[2], Z = R[6] * x + R[7] * y + R[8] * z, f = D / (D - Z); XY[j] = m + (R[0] * x + R[1] * y + R[2] * z) * f0 * f; XY[j + 1] = m - (R[3] * x + R[4] * y + R[5] * z) * f0 * f; XY[j + 2] = f; }
/** Un triangulo, punto por punto: en cada uno queda el que esta mas cerca. */
function triangulo(P, t, mix, q, C, MM) {
  const o = t * 9;
  const ax = XY[0], ay = XY[1], bx = XY[3], by = XY[4], cx = XY[6], cy = XY[7], ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(ar) < 1e-4) return;
  const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(MM - 1, Math.floor(Math.max(ax, bx, cx) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(MM - 1, Math.floor(Math.max(ay, by, cy) - 0.5)); if (x1 < x0 || y1 < y0) return;
  const I = 1 / ar, za = XY[2], zB = XY[5], zc = XY[8];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5, Y = y + 0.5, v = ((X - ax) * (cy - ay) - (Y - ay) * (cx - ax)) * I, w = ((bx - ax) * (Y - ay) - (by - ay) * (X - ax)) * I, u = 1 - v - w; if (u < 0 || v < 0 || w < 0) continue;
    const z = u * za + v * zB + w * zc, k = y * MM + x; if (z <= zb[k]) continue;
    if (mix && adentro(q, C, u * P[o] + v * P[o + 3] + w * P[o + 6], u * P[o + 1] + v * P[o + 4] + w * P[o + 7], u * P[o + 2] + v * P[o + 5] + w * P[o + 8]) < 0) continue;
    zb[k] = z; qm[k] = mix; qt[k] = t; qv[k * 2] = v; qv[k * 2 + 1] = w; if (x < CAJA[0]) CAJA[0] = x; if (x > CAJA[2]) CAJA[2] = x; if (y < CAJA[1]) CAJA[1] = y; if (y > CAJA[3]) CAJA[3] = y; }
}
/** Un renglon del dibujo: el color, el tizne y la luz del clima. */
function renglon(d, j, i0, i1, SS, MM, M, q, C, R, K, quema, sem) {
  const P = M.P, Qn = M.Q, { sol, a: ag } = K, Ls = K.s, Ll = K.l;
  for (let i = i0; i <= i1; i++) { let n = 0, r = 0, g = 0, b = 0, nx = 0, ny = 0, nz = 0, br = 0;
    for (let y = j * SS; y < j * SS + SS; y++) for (let x = i * SS; x < i * SS + SS; x++) { const k = y * MM + x; if (zb[k] < 0) continue; n++;
      const t = qt[k], o = t * 9, v = qv[k * 2], w = qv[k * 2 + 1], u = 1 - v - w, X = u * P[o] + v * P[o + 3] + w * P[o + 6], Y = u * P[o + 1] + v * P[o + 4] + w * P[o + 7], Z = u * P[o + 2] + v * P[o + 5] + w * P[o + 8];
      let a = u * Qn[o] + v * Qn[o + 3] + w * Qn[o + 6], e = u * Qn[o + 1] + v * Qn[o + 4] + w * Qn[o + 7], h = u * Qn[o + 2] + v * Qn[o + 5] + w * Qn[o + 8], vx = R[0] * a + R[1] * e + R[2] * h, vy = R[3] * a + R[4] * e + R[5] * h, vz = R[6] * a + R[7] * e + R[8] * h; const den = vz < -0.12; if (den) { vx = -vx; vy = -vy; vz = -vz; } nx += vx; ny += vy; nz += vz; if (n > 1) continue;   // (el color, una vez por pixel; las normales, en los cuatro puntos)
      let cr = M.C[t * 3], cg = M.C[t * 3 + 1], cb = M.C[t * 3 + 2];
      const falta = qm[k] ? adentro(q, C, X, Y, Z) : 9;
      if (den) { // LO DE ADENTRO: las cuadernas cada medio metro y los largueros, en el verde del anticorrosivo, con el tizne
        const cu = Math.abs((Z * 2) % 1) < 0.24 || Math.abs((Math.atan2(Y, X) * 2.6) % 1) < 0.16, z = cu ? 1 : 0.34; cr = 112 * z; cg = 118 * z; cb = 84 * z; const so = 0.35 + 0.3 * ruido(X * 3 + sem, Z * 2); cr *= 1 - so; cg *= 1 - so; cb *= 1 - so; }
      // EL TIZNE: negro contra la rotura, y a manchas donde ardio
      const bo = falta < 0.34 ? lim(1 - falta / 0.34, 0, 1) * (0.6 + 0.4 * ruido(X * 5, Z * 5 + sem)) : 0, ma = lim((ruido(X * 0.9 + sem, Z * 0.7 + Y) - (0.72 - quema * 0.55)) * 4, 0, 1) * 0.8, ti = Math.max(bo * 0.92, ma); cr += (24 - cr) * ti; cg += (21 - cg) * ti; cb += (20 - cb) * ti;
      if (falta < 0.07 && ruido(X * 4 + sem, Z * 4 + Y * 4) > 0.5) br++; else if (falta < 0.13 && falta > 0.07) { cr += 46; cg += 46; cb += 46; }   // (el filo pelado, y alguna brasa)
      r = cr; g = cg; b = cb; }
    if (n < SS) continue; const o = (j * N + i) * 4, m_ = Math.hypot(nx, ny, nz) || 1; nx /= m_; ny /= m_; nz /= m_; d[o + 3] = 255;
    let t = 0.36 + 0.40 * ny + 0.46 * Math.max(0, nx * sol[0] + ny * sol[1] + nz * sol[2]) + 0.06 * nz; t = Math.round(lim(t, 0, 1) * 6) / 6; const reb = ny < -0.15 ? Math.min(0.34, (-ny - 0.15) * 0.5) : 0;
    let z = r * (Ls[0] + (Ll[0] - Ls[0]) * t); d[o] = z + (ag[0] * 255 - z) * reb; z = g * (Ls[1] + (Ll[1] - Ls[1]) * t); d[o + 1] = z + (ag[1] * 255 - z) * reb; z = b * (Ls[2] + (Ll[2] - Ls[2]) * t); d[o + 2] = z + (ag[2] * 255 - z) * reb;
    if (br && q.vivo) { d[o] = 255; d[o + 1] = 132 + 60 * h1(i, j); d[o + 2] = 44; } }
}
/** El filo de luz de arriba y la sombra de abajo, en un renglon. */
function filo(d, j, i0, i1, F) {
  for (let i = i0; i <= i1; i++) { const o = (j * N + i) * 4; if (!d[o + 3]) continue; if (!d[o - N * 4 + 3]) for (let e = 0; e < 3; e++) d[o + e] += (F[e] * 255 - d[o + e]) * F[3] * 0.7; else if (!d[o + N * 4 + 3]) for (let e = 0; e < 3; e++) d[o + e] *= 0.6; }
}
/** Arma una pieza en un lienzo: `R` la pose, `kk` pixeles por metro, `c` el punto que va al medio. */
function arte(M, L, q, C, R, kk, c, K, quema, sem, g0) {
  const SS = kk > 14 ? 1 : 2, MM = N * SS, P = M.P, m = MM / 2, f0 = kk * SS; CAJA[0] = CAJA[1] = MM; CAJA[2] = CAJA[3] = 0; zb.fill(-1, 0, MM * MM);
  for (let e = 0; e < L.length; e += 2) { const t = L[e], o = t * 9; pasa(P, o, 0, R, c, f0, m); pasa(P, o + 3, 3, R, c, f0, m); pasa(P, o + 6, 6, R, c, f0, m); triangulo(P, t, L[e + 1], q, C, MM); }
  const [lx, ly, hx, hy] = CAJA; if (hx < lx) return null; if (!IMG) IMG = new ImageData(N, N); const d = IMG.data; d.fill(0);
  const i0 = Math.max(1, lx / SS | 0), i1 = Math.min(N - 2, hx / SS | 0), j0 = Math.max(1, ly / SS | 0), j1 = Math.min(N - 2, hy / SS | 0);
  for (let j = j0; j <= j1; j++) renglon(d, j, i0, i1, SS, MM, M, q, C, R, K, quema, sem);
  for (let j = j0; j <= j1; j++) filo(d, j, i0, i1, K.f);
  const w = i1 - i0 + 1, h = j1 - j0 + 1; const l = lienzo(g0); l.x.clearRect(0, 0, w + 1, h + 1); l.x.putImageData(IMG, -i0, -j0, i0, j0, w, h); return [l.cv, i0 - N / 2, j0 - N / 2, w, h];
}
/** La inclinacion con que la camara ve algo segun donde esta: abajo del horizonte se le ve el lomo; a un costado, el flanco. */
function visto(R, s) {
  const F = proj(plane.x, plane.y, 900), foco = proj(0, 0, 100).k * 100, a = 0.10 + Math.atan2(s.y - F.y, foco) * 0.8, b = Math.atan2(F.x - s.x, foco) * 0.8, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const A = [R[0] * cb + R[6] * sb, R[1] * cb + R[7] * sb, R[2] * cb + R[8] * sb, R[3], R[4], R[5], -R[0] * sb + R[6] * cb, -R[1] * sb + R[7] * cb, -R[2] * sb + R[8] * cb];
  return [A[0], A[1], A[2], A[3] * ca - A[6] * sa, A[4] * ca - A[7] * sa, A[5] * ca - A[8] * sa, A[3] * sa + A[6] * ca, A[4] * sa + A[7] * ca, A[5] * sa + A[8] * ca];
}
const TOPE = 19;   // pixeles por metro como mucho: lo que pasa pegado a la camara no tapa la pantalla
function pinta(o, k, q, R, c, quema, alfa, sem) {
  const M = MALLAS.get(k), s = proj(o.x, o.y, o.z), C = CORTES[k]; if (!M || s.k <= 0) return null; const t0 = performance.now();
  let g = cache.get(o); if (!g || g.v !== (q.v || 0)) cache.set(o, g = { v: q.v || 0, L: elige(M, q, C) });
  const e = Math.min(TOPE, s.k * MEDIDA.u / PIX), por = ++tic - (g.tic || tic); g.tic = tic;
  // LA POSE NO SE REHACE EN CADA CUADRO: uno o dos dibujos nuevos por cuadro entre todas (`por` = cuantas hay a la vista); las demas se corren con su ultima pose
  g.n = (g.n || 0) + 1; if (cuadro !== run.dist) { cuadro = run.dist; hechos = 0; }
  if (hechos < medidaPz.cupo && (!g.a || g.n >= (q.p ? Math.max(3, Math.ceil(por / 1.5)) : 3))) { hechos++; g.n = g.a ? 0 : -(tic % 3); g.kk = Math.min(e, q.p ? 19 : 11); g.a = arte(M, g.L, q, C, visto(R, s), g.kk, c, luzAhora()[0], quema, sem, g); medidaPz.n++; medidaPz.ms += performance.now() - t0; }
  const a = g.a, kk = g.kk; if (!a) return s;
  const u = PIX * e / kk, sm = ctx.imageSmoothingEnabled, a0 = ctx.globalAlpha; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = a0 * alfa;
  if (o.hundida || o.hunde) { const y = proj(o.x, 0, o.z).y; ctx.beginPath(); ctx.rect(s.x - 400, y - 800, 800, 800); ctx.clip(); }
  ctx.drawImage(a[0], 0, 0, a[3], a[4], Math.round(s.x / PIX) * PIX + a[1] * u, Math.round(s.y / PIX) * PIX + a[2] * u, a[3] * u, a[4] * u); ctx.restore(); ctx.imageSmoothingEnabled = sm; return s;
}
/** Una pieza suelta. */
export function drawPieza(o) {
  if (o.z < 2.5) return; const arde = o.chunkT < o.fuego && !o.hundida, al = Math.min(1, (o.vida - o.chunkT) / 0.6, (o.z - 2.5) / 3); if (al <= 0) return; o.q.vivo = o.chunkT < 3.5 && !o.hundida;
  const s = pinta(o, o.k, o.q, o.R, o.c0, arde || o.fuego ? 0.55 : 0.2, al, o.q.sem); if (!s || !arde) return;
  const f = Math.min(4, s.k / proj(0, 0, PZ).k), l = /^ala/.test(o.q.p) ? (o.q.p === 'alaD' ? -1 : 1) * 1.9 * MEDIDA.u * s.k : 0, X = s.x + o.R[0] * l, Y = s.y - o.R[3] * l;   // (en el ala, el fuego va en el corte)
  fuegoPegado(X, Y - 1.2 * f, (l ? 1.3 : o.q.p === 'centro' ? 4 : 2.6) * f, o.chunkT, o.q.sem); luz(ctx, X, Y, (l ? 9 : 16) * f, [255, 140, 60], 0.5);
}
/** El avion que cae entero, con lo que ya perdio (`o.roto`). Devuelve false si este avion no tiene partes: que siga el dibujo de siempre. */
export function drawCasco(o) {
  const k = claveDe(o.look); if (!k || (!o.arrastre && o.fin)) return false; if (o.z < 2.5) return true;
  const r = o.roto || {}, q = o.casco3d || (o.casco3d = { sem: 7 }); if (q.v !== (o.rotoV || 0) + (o.fin ? 100 : 0)) { q.v = (o.rotoV || 0) + (o.fin ? 100 : 0); q.p = o.fin ? 'centro' : ''; q.izq = r.izq; q.der = r.der; q.cola = r.cola; q.trompa = r.trompa; }
  q.vivo = !o.fin; const R = rotMat(o.cab != null ? o.cab : lim(o.vy * 0.04, -0.75, 0.4), o.gui || 0, -o.roll); pinta(o, k, q, R, [0, 0.1, -0.2], o.fin ? 0.95 : 0.3 + Math.min(0.4, o.t * 0.2), 1, 7); return true;
}
