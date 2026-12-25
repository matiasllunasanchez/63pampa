// EL SIDEWINDER, EN 3D (23/12, el autor: "mejora visualmente ... los misiles que vienen detras (sidewinder) el efecto, la estela, el fuego, la forma,
// los reflejos, las sombras, todo"). SOLO DIBUJO: su vuelo sigue en core/aim9.js y el que lo mueve en systems/collision.js.
//
//   1. EL MISIL. Un AIM-9L: tubo blanco fino, cabeza buscadora con su domo de vidrio, las cuatro aletas en punta adelante (doble delta) y las cuatro
//      alas anchas atras, la banda amarilla de la carga y la marron del motor. Se dibuja en vivo, en el angulo que vuela, con la luz del clima. El tubo
//      va mas gordo que el real (a escala seria un hilo de un pixel).
//   2. EL FUEGO, por la tobera. En la ZONA donde quebrar lo pierde late el doble de rapido y es mas grande: es el aviso, y no se toca.
//   3. LA ESTELA. El camino que hizo (`m.tr`), en copos de humo rojizo con una brasa adentro mientras es joven.
//   4. ABAJO: su sombra en el agua o el campo, y el reflejo del fuego en las olas. Y le alumbra la cola al avion cuando se le pega.
//
// Entra por render/aim9.js `drawAim9` con la pieza `elementos` de UPGRADE; apagada, se dibuja como antes.
import { ctx, W, HOR, F, PZ } from './ctx.js';
import { run } from '../core/run.js';
import { plane } from '../core/state.js';
import { proj } from '../core/fx.js';
import { velAire } from '../core/aim9.js';
import { AIM9 } from '../data/tuning.js';
import { luz } from './brillo.js';
import { luzNoche } from './noche.js';
import { luzAhora } from './aviones_nuevos.js';
import { explota, explosionNueva } from './explosion_nueva.js';
import { T } from '../core/i18n.js';
import { PIX, lim, lienzo, h1, red, copo, fuego, piso, reflejo } from './humo_pixel.js';

// EL TAMAÑO DE CERCA (25/12, el autor: "los siento demasiado grandes"): el real mide 2,9 m, ~1,4 unidades contra los aviones; iba a 2,2 (LARGO)
const CERCA = .7;
const N = 200, SS = 2, M = N * SS, LARGO = 2.2, RAD = .088;
// ---------------- EL MODELO: el eje es z, de la cola (0) a la nariz (LARGO). Vertice = x, y, z, normal, parte, s (0 nariz .. 1 cola), dato ----------------
const CUERPO = 0, ALETA = 1, ALA = 2, BOCA = 3, V = [], TRI = [];
const vert = (x, y, z, nx, ny, nz, p, s, g) => { V.push(x, y, z, nx, ny, nz, p, s, g); return V.length / 9 - 1; };
(function arma() {
  const L = 14, tubo = (p, parte) => { let ant = null; for (let i = 0; i < p.length; i++) { const [s, r] = p[i], a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dz = -(b[0] - a[0]) * LARGO, dr = b[1] - a[1], m = Math.hypot(dz, dr) || 1, fila = [];
    for (let j = 0; j <= L; j++) { const g = j / L * 6.28319, c = Math.cos(g), q = Math.sin(g); fila.push(vert(c * r, q * r, (1 - s) * LARGO, c * Math.abs(dz) / m, q * Math.abs(dz) / m, dr / m, parte, s, g)); }
    if (ant) for (let j = 0; j < L; j++) TRI.push(ant[j], ant[j + 1], fila[j], ant[j + 1], fila[j + 1], fila[j]); ant = fila; } };
  tubo([[0, .004], [.008, RAD * .42], [.022, RAD * .66], [.045, RAD * .80], [.09, RAD], [.3, RAD], [.5, RAD], [.7, RAD], [.9, RAD], [.985, RAD], [1, RAD * .86]], CUERPO);
  tubo([[1, RAD * .86], [1.0005, 0]], BOCA);
  const placa = (p, g, parte) => { const c = Math.cos(g), q = Math.sin(g), e = .013; for (const l of [1, -1]) { const v = p.map(([s, h]) => vert(c * h - q * l * e, q * h + c * l * e, (1 - s) * LARGO, -q * l, c * l, 0, parte, s, h)); for (let i = 2; i < v.length; i++) TRI.push(v[0], v[i - 1], v[i]); }
    for (let i = 1; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], v = [[a, 1], [b, 1], [b, -1], [a, -1]].map(([o, l]) => vert(c * o[1] - q * l * e, q * o[1] + c * l * e, (1 - o[0]) * LARGO, c, q, 0, parte, o[0], o[1] + 5)); TRI.push(v[0], v[1], v[2], v[0], v[2], v[3]); } };
  for (let k = 0; k < 4; k++) { const g = Math.PI / 4 + k * Math.PI / 2;
    placa([[.115, RAD * .9], [.165, .150], [.222, .340], [.236, .340], [.236, RAD * .9]], g, ALETA);      // doble delta
    placa([[.790, RAD * .9], [.868, .415], [.985, .415], [.985, RAD * .9]], g, ALA); }
})();
const NV = V.length / 9, NT = TRI.length / 3, XY = new Float32Array(NV * 3), NN = new Float32Array(NV * 3);
const COL = [0, 0, 0];
function pinta(p, s, g) {
  let r = 233, v = 233, b = 227;
  if (p === CUERPO) {
    if (s < .040) { r = 74; v = 88; b = 104; }                                        // el domo de vidrio
    else if (s < .100) { r = 150; v = 154; b = 156; }                                 // la cabeza buscadora, de metal
    else if (s > .262 && s < .290) { r = 226; v = 176; b = 44; }                      // la carga: banda amarilla
    else if (s > .470 && s < .498) { r = 128; v = 84; b = 50; }                       // el motor: banda marron
    else if (Math.abs(s - .245) < .006 || Math.abs(s - .400) < .006) { r = 140; v = 142; b = 142; }
    if (s > .90) { const t = lim((s - .90) / .10, 0, 1) * .55; r += (84 - r) * t; v += (72 - v) * t; b += (64 - b) * t; }
  } else if (p === ALETA) { r = 196; v = 200; b = 200; } else if (p === ALA) { r = 222; v = 223; b = 217; if (s > .962) { r = 150; v = 142; b = 132; } if (g > .38 && g < 4 && s > .93) { r = 96; v = 96; b = 96; } }   // (la ruedita del aleron en la punta)
  COL[0] = r; COL[1] = v; COL[2] = b;
}
const zb = new Float32Array(M * M).fill(-1), qp = new Uint8Array(M * M), qs = new Float32Array(M * M), qg = new Float32Array(M * M), qn = new Float32Array(M * M * 3);
let L1 = null, IMG = null, sucio = [0, 0, M - 1, M - 1];
/** El eje del misil y sus dos costados, en el mundo. */
function ejes(m) {
  const v = velAire(m, run.spd), n = Math.hypot(v.x, v.y, v.z) || 1, A = [v.x / n, v.y / n, v.z / n], h = Math.hypot(A[0], A[2]) || 1, U = [A[2] / h, 0, -A[0] / h], Q = [A[1] * U[2] - A[2] * U[1], A[2] * U[0] - A[0] * U[2], A[0] * U[1] - A[1] * U[0]];
  const ro = Math.sin(run.t * 2.1 + (m.seed || 0)) * .16 - A[0] * 1.2, c = Math.cos(ro), s = Math.sin(ro);     // se inclina hacia donde dobla
  return [A, U.map((u, i) => u * c + Q[i] * s), Q.map((q, i) => q * c - U[i] * s)];
}
/** Un punto del modelo en pantalla, relativo al centro del misil: [x, y, escala]. */
const punto = (E, s, esc, x, y, z) => { z -= LARGO / 2; const [A, U, Q] = E, dx = (U[0] * x + Q[0] * y + A[0] * z) * esc, dy = (U[1] * x + Q[1] * y + A[1] * z) * esc, dz = (U[2] * x + Q[2] * y + A[2] * z) * esc, f = F / Math.max(1.2, F / s.k + dz), cx = (s.x - W / 2) / s.k, cy = (HOR - s.y) / s.k; return [W / 2 + (cx + dx) * f - s.x, HOR - (cy + dy) * f - s.y, f]; };
function modela(E, s, esc, K, rojo) {
  for (let y = sucio[1]; y <= sucio[3]; y++) zb.fill(-1, y * M + sucio[0], y * M + sucio[2] + 1);
  const [A, U, Q] = E, q2 = SS / PIX; let lx = M, ly = M, hx = 0, hy = 0;
  for (let i = 0; i < NV; i++) { const o = i * 9, p = punto(E, s, esc, V[o], V[o + 1], V[o + 2]), a = V[o + 3], b = V[o + 4], c = V[o + 5]; XY[i * 3] = M / 2 + p[0] * q2; XY[i * 3 + 1] = M / 2 + p[1] * q2; XY[i * 3 + 2] = p[2];
    for (let m = 0; m < 3; m++) NN[i * 3 + m] = (U[m] * a + Q[m] * b + A[m] * c) * (m === 2 ? -1 : 1); }
  for (let t = 0; t < NT; t++) { const a = TRI[t * 3], b = TRI[t * 3 + 1], c = TRI[t * 3 + 2], ax = XY[a * 3], ay = XY[a * 3 + 1], bx = XY[b * 3], by = XY[b * 3 + 1], cx = XY[c * 3], cy = XY[c * 3 + 1], ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(ar) < 1e-4) continue;
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - .5)), x1 = Math.min(M - 1, Math.floor(Math.max(ax, bx, cx) - .5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - .5)), y1 = Math.min(M - 1, Math.floor(Math.max(ay, by, cy) - .5)); if (x1 < x0 || y1 < y0) continue;
    lx = Math.min(lx, x0); hx = Math.max(hx, x1); ly = Math.min(ly, y0); hy = Math.max(hy, y1); const I = 1 / ar, oa = a * 9, ob = b * 9, oc = c * 9, P = V[oa + 6];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + .5, Y = y + .5, v = ((X - ax) * (cy - ay) - (Y - ay) * (cx - ax)) * I, w = ((bx - ax) * (Y - ay) - (by - ay) * (X - ax)) * I, u = 1 - v - w; if (u < 0 || v < 0 || w < 0) continue;
      const z = u * XY[a * 3 + 2] + v * XY[b * 3 + 2] + w * XY[c * 3 + 2], q = y * M + x; if (z <= zb[q]) continue; zb[q] = z; qp[q] = P; qs[q] = u * V[oa + 7] + v * V[ob + 7] + w * V[oc + 7]; qg[q] = u * V[oa + 8] + v * V[ob + 8] + w * V[oc + 8];
      for (let m = 0; m < 3; m++) qn[q * 3 + m] = u * NN[a * 3 + m] + v * NN[b * 3 + m] + w * NN[c * 3 + m]; } }
  if (!L1) { L1 = lienzo(N, N); IMG = L1[1].createImageData(N, N); }
  const d = IMG.data; d.fill(0); const { sol, f: Fi, a: ag } = K, tope = Math.min(1, 1.18 / K.l[1]), i0 = Math.max(1, (lx / SS | 0) - 1), i1 = Math.min(N - 2, (hx / SS | 0) + 1), j0 = Math.max(1, (ly / SS | 0) - 1), j1 = Math.min(N - 2, (hy / SS | 0) + 1), at = Math.max(0, -A[2] * -1);
  const hl = Math.hypot(sol[0], sol[1], sol[2] + 1), hv = [sol[0] / hl, sol[1] / hl, (sol[2] + 1) / hl];
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { let n = 0, r = 0, v = 0, b = 0, nx = 0, ny = 0, nz = 0, bo = 0, co = 0, pl = 0;
    for (let y = j * SS; y < j * SS + SS; y++) for (let x = i * SS; x < i * SS + SS; x++) { const q = y * M + x; if (zb[q] < 0) continue; n++; pinta(qp[q], qs[q], qg[q]); r += COL[0]; v += COL[1]; b += COL[2]; nx += qn[q * 3]; ny += qn[q * 3 + 1]; nz += qn[q * 3 + 2]; if (qp[q] === BOCA) bo++; if (qp[q] !== CUERPO) pl++; co += qs[q]; }
    if (n < (pl ? 1 : 2)) continue; const o = (j * N + i) * 4; d[o + 3] = 255; if (bo * 2 >= n) { d[o] = 255; d[o + 1] = 206; d[o + 2] = 120; continue; }
    const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m; r /= n; v /= n; b /= n; co /= n; if (pl && nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    let t = .34 + .38 * ny + .50 * Math.max(0, nx * sol[0] + ny * sol[1] + nz * sol[2]) + .08 * nz; t = Math.round(lim(t, 0, 1) * 6) / 6;
    const l = r * .3 + v * .59 + b * .11, g = l * tope * (K.s[1] + (K.l[1] - K.s[1]) * t), doma = g > 165 ? (165 + 85 * (1 - Math.exp((165 - g) / 85))) / g : 1, reb = ny < -.15 ? Math.min(.38, (-ny - .15) * .55) : 0;
    const fu = Math.max(0, nz) * lim((co - .45) / .5, 0, 1) * .34 * at, br = Math.pow(Math.max(0, nx * hv[0] + ny * hv[1] + nz * hv[2]), 26) * (co < .10 ? .95 : pl ? .35 : .7) * Math.min(1, K.l[1]);   // el fuego en la cola, y el brillo del sol en el tubo y el domo
    const c = [r, v, b], fc = [255, 150, 70]; for (let e = 0; e < 3; e++) { let z = c[e] * tope * (K.s[e] + (K.l[e] - K.s[e]) * t) * doma; z += (ag[e] * 255 - z) * reb; z += (fc[e] - z) * fu; z += (255 - z) * br; d[o + e] = z; }
    { const L = d[o] * .3 + d[o + 1] * .59 + d[o + 2] * .11, w = .55 * (1 - fu), up = 1.14; for (let e = 0; e < 3; e++) d[o + e] = Math.min(255, (d[o + e] + (L - d[o + e]) * w) * up); } }   // (el misil es BLANCO: que el atardecer no lo tiña entero)
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const o = (j * N + i) * 4; if (d[o + 3] !== 255) continue; if (!d[o - N * 4 + 3]) for (let m = 0; m < 3; m++) d[o + m] += (Fi[m] * 255 - d[o + m]) * Fi[3] * .7; else if (!d[o + N * 4 + 3]) for (let m = 0; m < 3; m++) d[o + m] *= .60; }
  // EL BORDE: oscuro, para que lo blanco se despegue del humo; el que viene de frente, rojo y latiendo (la amenaza se dice en el color)
  const bc = rojo > 0 ? [255, 72, 40, 50 + 130 * rojo] : [30, 22, 26, 150]; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const o = (j * N + i) * 4; if (d[o + 3]) continue; if (d[o - 1] === 255 || d[o + 7] === 255 || d[o - N * 4 + 3] === 255 || d[o + N * 4 + 3] === 255) { d[o] = bc[0]; d[o + 1] = bc[1]; d[o + 2] = bc[2]; d[o + 3] = Math.min(254, bc[3]); } }
  L1[1].putImageData(IMG, 0, 0); sucio = hx >= lx ? [lx, ly, hx, hy] : [0, 0, 0, 0];
}

// ---------------- LA ESTELA ----------------
let serie = 0;
/** Donde estaba el misil hace `e` segundos, en pantalla (25/12, el autor: el humo se queda en el aire; "si bajo, no debe bajar conmigo"). */
function dondeEstaba(m, e, s) { const tr = m.tr; if (tr) for (let i = tr.length - 1; i >= 0; i--) if (tr[i].e >= e) return tr[i].z > 2.3 ? proj(tr[i].x, tr[i].y, tr[i].z) : s; return s; }
function estela(m, fin, s, K, kid) {
  const tr = m.tr; if (!tr || !tr.length) return; const fr = m.modo === 'frente', V0 = AIM9.ESTELA_VIDA; let ae = 0, ax = fin[0], ay = fin[1], ar = 1.2, n = 0, az = m.z, ult = false; const px = [m.x, m.y];
  for (let i = tr.length - 1; i >= 0 && n < 190 && !ult; i--) { let p = tr[i]; if (p.n === undefined) p.n = serie++;
    // el que ya paso al lado de la camara: hasta donde se alcanza a ver
    if (p.z < 2.3) { if (az <= 2.4) break; const f = (az - 2.3) / (az - p.z); p = { x: px[0] + (p.x - px[0]) * f, y: px[1] + (p.y - px[1]) * f, z: 2.3, e: p.e, n: p.n }; ult = true; } az = p.z; px[0] = p.x; px[1] = p.y;
    const u = lim(p.e / V0, 0, 1), g = h1(p.n, 3), q = proj(p.x + (g - .5) * p.e * 1.3, p.y + (h1(p.n, 5) - .35) * p.e * .9, p.z), r = Math.min(11, Math.max(fr ? 1.9 - u * .6 : .9, (.115 + p.e * .8) * (.8 + .4 * g) * q.k)), al = lim((p.z - 1.9) / 2.6, .12, 1) * Math.pow(1 - u, .8) * (fr ? .95 : .86);
    const dist = Math.hypot(q.x - ax, q.y - ay), pasos = Math.min(34, Math.max(1, Math.ceil(dist / Math.max(1, Math.min(r, ar) * .62)))), e0 = ae, tz = fr ? 3 : 1;
    for (let j = 1; j <= pasos; j++, n++) { const f = j / pasos, x = ax + (q.x - ax) * f, y = ay + (q.y - ay) * f, R = ar + (r - ar) * f, ed = e0 + (p.e - e0) * f, cal = ed < .010 * tz ? 3 : ed < .022 * tz ? 2 : ed < .038 * tz ? 1 : 0, g2 = h1(p.n + j * 7, 21);
      // un cuerpo fino y seguido, y bocanadas sueltas alrededor: el borde queda roto
      copo(x + (g2 - .5) * R * .9, y + (h1(p.n, j + 9) - .5) * R * .9, R * (.50 + .42 * g2), p.n + j, cal, 'rojo', al * .62, K, kid); if (j % 2) copo(x + (h1(p.n, j + 31) - .5) * R * 2.1, y + (h1(p.n, j + 47) - .5) * R * 1.5, R * (.24 + .3 * g2), p.n + j + 2, Math.max(0, cal - 1), 'rojo', al * .40, K, kid);
      const w = ed / (.075 * tz); if (w < 1) { const b = Math.max(PIX, R * .5 * (1 - w)); ctx.globalAlpha = al * (1 - w); ctx.fillStyle = w < .25 ? '#ffd27a' : w < .55 ? '#ff7a34' : '#d8381e'; ctx.fillRect(red(x - b / 2), red(y - b / 2), Math.max(PIX, red(b)), Math.max(PIX, red(b))); ctx.globalAlpha = 1; } }
    ax = q.x; ay = q.y; ar = r; ae = p.e; }
}
// ---------------- LA SOMBRA ----------------
function sombra(m, E, esc) {
  const P = piso(m.x, m.z); if (!P) return; const h = m.y - P.y; if (h < 0 || h > 30) return; const [A] = E, L = LARGO / 2 * esc, za = Math.max(2.4, m.z - A[2] * L), zb2 = Math.max(2.4, m.z + A[2] * L), a = proj(m.x - A[0] * L, P.y, za), b = proj(m.x + A[0] * L, P.y, zb2), al = .46 * (1 - h / 30), n = Math.max(3, Math.min(60, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / PIX)));
  ctx.fillStyle = P.agua ? '#0a1420' : '#120f0a';
  for (let i = 0; i <= n; i++) { const u = i / n, k = a.k + (b.k - a.k) * u, w = Math.max(1, k * esc * (u < .2 ? .74 : u > .74 && u < .88 ? .50 : .17)) * (1 + h * .03), x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u, on = P.agua ? Math.sin(y * 1.9 + run.t * 9) * Math.min(1.5, k * .06) : 0; ctx.globalAlpha = al * (n < 8 ? .6 : 1); ctx.fillRect(red(x + on - w / 2), red(y), Math.max(PIX, red(w)), PIX); }
  ctx.globalAlpha = 1;
}

/** El estallido de los misiles que se dieron entre ellos. */
function estallido(m) {
  const t = m.te, n = Math.max(2, m.lider || 2), D = [[0, 0, 0, 0, 11], [.12, 1.6, -.7, .4, 9], [.22, -1.3, .9, -.3, 7], [.3, .4, 1.4, .2, 6]].slice(0, n);
  for (const [t0, x, y, z, d] of D) if (t >= t0) explota(m['b' + t0] || (m['b' + t0] = { x: m.x + x, y: m.y + y, z: m.z + z }), t - t0, d, { colas: t0 ? 0 : 7, chispas: t0 ? 8 : 34 });
  for (const [t0, x, y, z] of D) { const o = m['b' + t0]; if (o) { o.x = m.x + x; o.y = m.y + y; o.z = m.z + z; } }
  reflejo(m.x, m.y, m.z, 5, Math.max(0, 1 - t * 1.6), undefined, 3);
}

/** El Sidewinder, entero. false: no se puede (y va el de antes). */
export function aim9Nuevo(m) {
  if (m.fase === 'estallido') { if (!explosionNueva()) return false; estallido(m); return true; }
  const s = proj(m.x, m.y, m.z), k = s.k; if (!(k > 0)) return true;
  const [K, kid] = luzAhora(), fr = m.modo === 'frente', E = ejes(m), sm = ctx.imageSmoothingEnabled, sd = m.seed || 0, aviso = fr && m.aviso > 0;
  // DE LEJOS se agranda para que se lo vea venir, y el tamaño igual crece con la cercania (3/12, el autor: "de lejos tiene el mismo tamaño mientras se acerca")
  const pi = 1 - .62 * lim((m.z - 20) / 210, 0, 1), esc = Math.max(CERCA, (fr ? 5 * pi : 2.1) / (.415 * k));
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1;
  const zona = m.modo === 'cola' && m.zona && m.fase === 'guia', la = .80 + .20 * Math.sin(run.t * (zona ? 44 : 22) + sd), po = (zona ? 1.4 : 1) * la * (m.fase === 'perdido' && m.t > 3 ? .6 : 1), cola = punto(E, s, esc, 0, 0, 0), kc = cola[2] * esc, cx = s.x + cola[0], cy = s.y + cola[1];
  sombra(m, E, esc); reflejo(m.x, m.y, m.z, 1.5, .75 * po, undefined, (sd * 100) | 0);
  estela(m, [cx, cy], s, K, kid);
  if (fr) { // DE PUNTA la estela queda escondida atras: el humo que lo envuelve, en copos que se abren, y el fuego del motor alrededor
    const ar = aviso ? Math.min(1, .35 + (1 - m.aviso / 1.5) * .65) : 1, R = Math.max(10 * pi, 1.1 * k) * ar;
    for (let i = 0; i < 12; i++) { const p = ((run.t * .9 + i / 12 + sd) % 1 + 1) % 1, a = sd * 7 + i * 2.39996, d = R * (.10 + .80 * p), o = dondeEstaba(m, p / .9, s); copo(o.x + Math.cos(a) * d, o.y + Math.sin(a) * d * .8, R * (.22 + .30 * p), i, p < .16 ? 2 : p < .34 ? 1 : 0, 'rojo', .82 * Math.pow(1 - p, 1.2) * Math.min(1, p * 8), K, kid); }
    const rf = Math.max(4.2 * pi, .50 * k) * la / PIX; fuego([s.x / PIX, s.y / PIX, rf, .05, s.x / PIX, s.y / PIX, rf * 1.35, .55], sd); }
  if (aviso && (!run.misilRotulo || run.misilRotulo === m)) run.misilRotulo = m; if (fr && !aviso && run.misilRotulo === m) run.misilRotulo = true;
  // el chorro: si la cola mira para aca va encima del misil; si no, detras
  const D = [], at = E[0][2] > 0, q0 = punto(E, s, esc, 0, 0, -.02), lg = 1.25 * po; for (let i = 0; i <= 7; i++) { const u = i / 7, p = punto(E, s, esc, .02 * Math.sin(run.t * 40 + u * 7) * u, .02 * Math.cos(run.t * 35 + u * 7) * u, -.02 - u * lg), r = p[2] * esc * (.085 + .06 * Math.sin(Math.min(1, u * 1.7) * 1.57) - .09 * u * u) * (.8 + .3 * po); D.push((s.x + p[0]) / PIX, (s.y + p[1]) / PIX, Math.min(26, Math.max(1.3, r / PIX)), u); }
  if (!fr && !at) fuego(D, sd);
  modela(E, s, esc, K, fr ? .5 + .5 * Math.sin(run.t * 16 + sd) : 0); ctx.drawImage(L1[0], red(s.x) - N / 2 * PIX, red(s.y) - N / 2 * PIX, N * PIX, N * PIX);
  if (!fr && at) fuego(D, sd);
  // LAS CHISPAS que escupe el motor
  if (!fr) for (let i = 0; i < 9; i++) { const p = ((run.t * 3.1 + i / 9 + sd) % 1 + 1) % 1, a = i * 2.4 + Math.floor(run.t * 3.1 + i / 9 + sd) * 1.7, q = punto(E, s, esc, Math.cos(a) * .30 * p, Math.sin(a) * .30 * p - p * p * .2, -.1 - p * 2.1); ctx.globalAlpha = 1 - p; ctx.fillStyle = p < .35 ? '#fff0b8' : p < .7 ? '#ffa03c' : '#d8441c'; const w = q[2] * esc > 22 ? 1 : PIX; ctx.fillRect(red(s.x + q[0]), red(s.y + q[1]), w, w); }
  ctx.globalAlpha = 1;
  luz(ctx, cx, cy, (9 + kc * 1.1) * po, [255, 132, 60], fr ? .55 : .62); luzNoche(ctx, s.x, s.y, 10 + k * 2.2, [255, 120, 60], .8);
  // LE ALUMBRA LA COLA AL AVION cuando se le pega
  if (m.modo === 'cola' && m.fase === 'guia') { const d = Math.hypot(m.x - plane.x, m.y - plane.y) + Math.abs(m.z - PZ) * .5, a = lim(1 - d / 7, 0, 1); if (a > 0) { const p = proj(plane.x, plane.y, PZ); luz(ctx, p.x, p.y, 26, [255, 126, 60], a * .42 * la); } }
  if (aviso && run.misilRotulo === m && run.enTutorial) { const y = s.y - 11 * pi; ctx.font = 'bold 6px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#0b1013'; ctx.fillText(T('misilAviso'), s.x + .5, y + .5); ctx.fillStyle = '#ff5b3a'; ctx.fillText(T('misilAviso'), s.x, y); }
  ctx.restore(); ctx.imageSmoothingEnabled = sm; return true;
}
