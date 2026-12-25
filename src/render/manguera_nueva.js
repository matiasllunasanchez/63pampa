// LA MANGUERA, LA CANASTA Y LAS HELICES DE LA CHANCHA (23/12, UPGRADE). SOLO DIBUJO: la cita, la caja y los tiempos son los de systems/chancha.js, que no
// se tocan. Todo sale en un mismo lienzo al pixel del mar (0,5) y con la luz del clima (la cuenta de render/aviones_nuevos.js `copia`): antes eran trazos
// de canvas, mas finos que el avion y del mismo color de dia y de noche.
//   la manguera  un caño naranja que cuelga, ondea con el viento y, al enganchar, manda una onda de la canasta al ala
//   la canasta   un embudo en 3D (varillas y tela) que se hamaca suelto; enganchando va a la punta de la lanza del avion y se queda firme
//   el enganche  la lanza entrando y el rocio de combustible: un golpe al conectar, otro mas grande al soltar
import { ctx, PZ, W, H } from './ctx.js';
import { proj } from '../core/fx.js';
import { run } from '../core/run.js';
import { plane } from '../core/state.js';
import { luzAhora } from './aviones_nuevos.js';

const PIX = 0.5, AN = W / PIX, AL = H / PIX, lim = (v, a, b) => (v < a ? a : v > b ? b : v), suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const NARANJA = [238, 128, 40], BLANCO = [240, 234, 220], GLOBO = [255, 190, 104], TELA = [214, 204, 180], FIERRO = [150, 158, 160], OSCURO = [44, 47, 44];
// la punta de la lanza respecto del centro del avion, en unidades del mundo: adelante de la trompa y a la derecha, como en el A-4
const LANZA = { x: 0.24, y: 0.16, z: 3.7 }, RADIO = 0.8, LARGO = 1.15;

// ---------------- EL LIENZO ----------------
let cv = null, cx = null, im = null, D = null, zb = null, K = null, X0 = 0, Y0 = 0, X1 = -1, Y1 = -1;
function abre() {
  if (!cv) { cv = document.createElement('canvas'); cv.width = AN; cv.height = AL; cx = cv.getContext('2d'); im = new ImageData(AN, AL); D = im.data; zb = new Float32Array(AN * AL); }
  K = luzAhora()[0]; X0 = AN; Y0 = AL; X1 = Y1 = -1;
}
/** Un pixel, con su profundidad (1/z: mas grande, mas cerca). */
function punto(x, y, z, r, g, b, a) {
  if (x < 1 || y < 1 || x >= AN - 1 || y >= AL - 1) return; const k = y * AN + x; if (z < zb[k]) return; zb[k] = z; const o = k * 4; D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 3] = a;
  if (x < X0) X0 = x; if (x > X1) X1 = x; if (y < Y0) Y0 = y; if (y > Y1) Y1 = y;
}
const L = [0, 0, 0];
/** La luz del clima sobre un color: `n` = para donde mira (x derecha, y arriba, z hacia la camara). */
function luz(c, nx, ny, nz, k = 1) {
  const s = K.sol; let t = 0.36 + 0.40 * ny + 0.46 * Math.max(0, nx * s[0] + ny * s[1] + nz * s[2]) + 0.06 * nz; t = Math.round(lim(t, 0, 1) * 6) / 6;
  const reb = ny < -0.15 ? Math.min(0.34, (-ny - 0.15) * 0.5) : 0; for (let i = 0; i < 3; i++) { const z = c[i] * k * (K.s[i] + (K.l[i] - K.s[i]) * t); L[i] = z + (K.a[i] * 255 - z) * reb; }
}
/** Suelta el lienzo en el juego. `filo`: un borde oscuro alrededor, para que no se pierda contra un cielo claro. */
function cierra(filo) {
  if (X1 < X0) return; const x0 = X0 - 1, y0 = Y0 - 1, w = X1 - X0 + 3, h = Y1 - Y0 + 3;
  if (filo) for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const k = y * AN + x, o = k * 4; if (D[o + 3]) continue;
    if (zb[k - 1] > 0 && x > 0 || zb[k + 1] > 0 || y > 0 && zb[k - AN] > 0 || zb[k + AN] > 0) { D[o] = 26; D[o + 1] = 24; D[o + 2] = 26; D[o + 3] = 150; } }
  cx.putImageData(im, 0, 0, x0, y0, w, h); const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, x0, y0, w, h, x0 * PIX, y0 * PIX, w * PIX, h * PIX); ctx.imageSmoothingEnabled = sm;
  for (let y = y0; y < y0 + h; y++) { const k = y * AN + x0; D.fill(0, k * 4, (k + w) * 4); zb.fill(0, k, k + w); }
  cx.clearRect(x0, y0, w, h);
}

// ---------------- LAS HELICES ----------------
/** Cuatro palas por motor, con el barrido de atras de cada una. `P` = [{x, y, r}] en pantalla. Van detras del avion. */
export function helices(P) {
  abre();
  P.forEach((p, i) => { const s = i < 2 ? 1 : -1, giro = run.t * 7 + i * 0.7, X = p.x / PIX, Y = p.y / PIX, R = p.r / PIX, ry = R * 0.9;
    for (let y = Math.floor(Y - ry); y <= Y + ry; y++) for (let x = Math.floor(X - R); x <= X + R; x++) { const u = (x + 0.5 - X) / R, v = (y + 0.5 - Y) / ry, q = Math.hypot(u, v); if (q > 1) continue;
      if (q < 0.15) { luz(OSCURO, u * 4, -v * 4, 0.6); punto(x, y, 2, L[0], L[1], L[2], 255); continue; }
      const a = ((((s * Math.atan2(v, u) - giro) / (Math.PI / 2)) % 1) + 1) % 1, at = 1 - a, pala = at < 0.12 + 0.05 / q ? 1 : Math.max(0, 1 - at * 1.7) * 0.42;   // (`at`: cuanto hace que paso la pala por ahi)
      luz(OSCURO, 0, 0.5, 0.6, 1.25); punto(x, y, 1, L[0], L[1], L[2], pala === 1 ? 215 : Math.round((20 + 150 * pala) / 14) * 14); } });
  cierra(false);
}

// ---------------- LA CITA ----------------
const E = { t: -9, k: { 1: 0, [-1]: 0 }, off: { 1: [0, 0, 0], [-1]: [0, 0, 0] }, tocoT: { 1: -9, [-1]: -9 }, soltoT: { 1: -9, [-1]: -9 }, toco: { 1: false, [-1]: false }, golpe: { 1: 0, [-1]: 0 }, gotas: [], goteo: 0, vx: 0, vy: 0 };
let sem = 1; const az = () => { sem = (Math.imul(sem, 16807) >>> 0) % 2147483647 || 1; return sem / 2147483647; };
function rocio(c, n, f) { for (let i = 0; i < n && E.gotas.length < 60; i++) { const a = az() * 6.283, v = (0.6 + az() * 2.2) * f; E.gotas.push({ x: c.x, y: c.y, z: c.z, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 0.4 * f, vz: -(1.5 + az() * 4) * f, t: 0, d: 0.3 + az() * 0.55 * f, r: 0.05 + az() * 0.15 * f, gota: az() < 0.45 }); } }
/** Lleva la cuenta del enganche. `c` = la foto de systems/chancha.js. */
function paso(c, co) {
  let dt = run.t - E.t; if (dt < 0 || dt > 0.5) { for (const l of [1, -1]) { E.k[l] = 0; E.toco[l] = false; E.tocoT[l] = E.soltoT[l] = -9; E.golpe[l] = 0; } E.gotas.length = 0; dt = 0; } E.t = run.t;
  // la canasta va a la lanza en la segunda mitad del enganche; suelta, vuelve sola. Cada una lleva su cuenta: soltarse de una no mueve la otra
  for (const l of [1, -1]) { const q = c.conn && l === c.lado ? suave((c.enganche - 0.45) / 0.5) : co && co.lado === l ? suave((co.k - 0.7) / 0.3) : 0; E.k[l] = q > E.k[l] ? q : E.k[l] + (q - E.k[l]) * Math.min(1, dt * 5);
    // (cada manguera con su enganche: la tuya y la del companero sacuden, gotean y sueltan igual)
    const con = c.conn && (l === c.lado || !!(co && co.lado === l));
    if (!E.toco[l] && con && E.k[l] > 0.96) { E.toco[l] = true; E.tocoT[l] = run.t; E.golpe[l] = 1; } else if (E.toco[l] && !con) { E.toco[l] = false; E.soltoT[l] = run.t; E.golpe[l] = 2; } }
  for (const g of E.gotas) { g.t += dt; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; g.vy -= 1.2 * dt; } E.gotas = E.gotas.filter(g => g.t < g.d && g.z > 2); return dt;
}
/** Como se hamaca una canasta suelta (metros del mundo) — y el latigazo de cuando la sueltan. */
function vaiven(l, k) { const t = run.t + l * 3.1, s = run.t - E.soltoT[l], g = s < 2.5 ? Math.exp(-s * 1.7) * Math.sin(s * 9) * 0.7 : 0, m = 1 - k;
  return [(Math.sin(t * 1.7) * 0.17 + Math.sin(t * 3.9 + 1) * 0.07 + g * 0.5) * m, (Math.sin(t * 2.3 + 2) * 0.13 + Math.sin(t * 4.7) * 0.05 + g) * m, (Math.cos(t * 1.7) * 0.2 + Math.cos(t * 3.9 + 1) * 0.14 + g * 0.4) * m, (Math.cos(t * 2.3 + 2) * 0.18 + g * 0.5) * m]; }

/** El caño, de la boca del ala `o` (pantalla, a la profundidad `oz`) al acople `b` (mundo). */
function cano(o, oz, b, l, k, flujo) {
  const B = proj(b.x, b.y, b.z), kO = proj(0, 0, oz).k, dy = Math.abs(B.y - o.y), N = Math.max(24, Math.ceil(Math.hypot(B.x - o.x, B.y - o.y) / PIX * 0.9)), t = run.t + l * 2, dT = run.t - E.tocoT[l], onda = E.toco[l] && k > 0.5 && dT < 1.6;
  let ax = 0, ay = 0; for (let i = 0; i <= N; i++) { const u = i / N, e = 1 / oz + (1 / b.z - 1 / oz) * u, kk = kO + (B.k - kO) * u, li = Math.sin(u * Math.PI);
    // cuelga, ondea con el viento (mas cuanto mas suelta) y la onda del enganche, que sube de la canasta al ala
    let dyy = li * dy * (0.25 + 0.08 * k) + li * kk * (Math.sin(u * 7 - t * 4.2) * 0.17 + Math.sin(u * 13 - t * 7) * 0.05) * (1 - 0.65 * k), dxx = li * kk * Math.sin(u * 6 - t * 3.1 + 1) * 0.15 * (1 - 0.65 * k);
    if (onda) { const q = (u - (1 - dT * 1.15)) / 0.11; dyy += -Math.exp(-q * q) * li * kk * 1.1 * Math.exp(-dT * 0.9); }
    const X = (o.x + (B.x - o.x) * u + dxx) / PIX, Y = (o.y + (B.y - o.y) * u + dyy) / PIX; if (!i) { ax = X; ay = Y - 1; }
    let tx = X - ax, ty = Y - ay; const n = Math.hypot(tx, ty) || 1; tx /= n; ty /= n; ax = X; ay = Y;
    let r = Math.max(1.05, kk * 0.115 / PIX), c = (u > 0.80 && u < 0.835) || (u > 0.885 && u < 0.92) ? BLANCO : NARANJA, g = 0;
    if (flujo !== null) for (let j = 0; j < 4; j++) { const q = (u - (flujo * 0.85 + j / 4) % 1) / 0.03; if (q > -3 && q < 3) g = Math.max(g, Math.exp(-q * q) * Math.min(1, u / 0.08, (1 - u) / 0.06)); }
    r *= 1 + g * 1.05; if (g > 0.35) c = GLOBO;
    for (let y = Math.floor(Y - r); y <= Y + r; y++) for (let x = Math.floor(X - r); x <= X + r; x++) { const px = x + 0.5 - X, py = y + 0.5 - Y; if (px * px + py * py > r * r) continue; const v = lim((-px * ty + py * tx) / r, -1, 1), w = Math.sqrt(1 - v * v);
      luz(c, -ty * v, -tx * v, w, g > 0.35 ? 1.08 : 1); punto(x, y, e, L[0], L[1], L[2], 255); } }
}

const NS = 28, ANI = [[0, 0.17], [0.35, 0.40], [0.62, 0.62], [0.86, 0.77], [1, 0.80]];   // el perfil del embudo: [a lo largo, radio]
/** La canasta: `b` el centro de la boca (mundo), `ix`/`iy` cuanto se inclina, `vivo` el aro naranja de enganchada. */
function embudo(b, ix, iy, vivo) {
  const n = Math.hypot(ix, iy, 1), A = [ix / n, iy / n, 1 / n], U = [A[2], 0, -A[0]], un = Math.hypot(U[0], U[2]); U[0] /= un; U[2] /= un; const V = [A[1] * U[2] - A[2] * U[1], A[2] * U[0] - A[0] * U[2], A[0] * U[1] - A[1] * U[0]];
  // un punto del embudo: `f` a lo largo (0 el acople, adelante; 1 la boca, hacia vos)
  const P = (f, r, a) => { const c = Math.cos(a) * r, s = Math.sin(a) * r, l = (f - 1) * LARGO, x = U[0] * c + V[0] * s + A[0] * l, y = U[1] * c + V[1] * s + A[1] * l, z = U[2] * c + V[2] * s + A[2] * l, p = proj(b.x + x, b.y + y, b.z - z); return [p.x / PIX, p.y / PIX, 1 / (b.z - z)]; };
  const tri = (p, q, r, F) => { const ar = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); if (Math.abs(ar) < 0.02) return; const y0 = Math.floor(Math.min(p[1], q[1], r[1])), y1 = Math.ceil(Math.max(p[1], q[1], r[1])), x0 = Math.floor(Math.min(p[0], q[0], r[0])), x1 = Math.ceil(Math.max(p[0], q[0], r[0]));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5, Y = y + 0.5, v = ((X - p[0]) * (r[1] - p[1]) - (Y - p[1]) * (r[0] - p[0])) / ar, w = ((q[0] - p[0]) * (Y - p[1]) - (q[1] - p[1]) * (X - p[0])) / ar, u = 1 - v - w; if (u < -0.001 || v < -0.001 || w < -0.001) continue; F(x, y, u * p[2] + v * q[2] + w * r[2], u, v, w); } };
  for (let i = 0; i < NS; i++) { const a0 = i / NS * Math.PI * 2, a1 = (i + 1) / NS * Math.PI * 2;
    for (let j = 0; j < ANI.length - 1; j++) { const [f0, r0] = ANI[j], [f1, r1] = ANI[j + 1], p = P(f0, r0, a0), q = P(f0, r0, a1), r = P(f1, r1, a0), s = P(f1, r1, a1);
      const pinta = (x, y, z, f, a) => { const varilla = Math.abs((a / Math.PI * 7) % 1 - 0.5) < 0.17, c = Math.cos(a), e = Math.sin(a), pen = 0.55; if (f < 0.60 && !varilla) return;   // (entre varillas se ve lo de atras)
        // se ve la cara de adentro: mira hacia el eje y hacia vos
        const nx = -(U[0] * c + V[0] * e) * 0.8 + A[0] * pen, ny = -(U[1] * c + V[1] * e) * 0.8 + A[1] * pen, nz = Math.abs(-(U[2] * c + V[2] * e) * 0.8 + A[2] * pen);
        const col = f > 0.90 ? (vivo ? [255, 150, 48] : BLANCO) : f < 0.60 ? FIERRO : TELA; if (f > 0.90) { luz(col, nx, Math.max(0.35, ny), nz, 1.25); for (let q = 0; q < 3; q++) L[q] = Math.max(L[q], col[q] * 0.82); } else luz(col, nx, ny, nz, f < 0.60 ? 0.8 : (varilla ? 0.78 : 0.98) * (0.7 + 0.3 * f)); punto(x, y, z, L[0], L[1], L[2], 255); };
      tri(p, q, r, (x, y, z, u, v, w) => pinta(x, y, z, f0 * (u + v) + f1 * w, a0 + (a1 - a0) * v)); tri(q, s, r, (x, y, z, u, v, w) => pinta(x, y, z, f0 * u + f1 * (v + w), a0 + (a1 - a0) * (u + v))); }
    // el acople, al fondo
    const c0 = P(0.02, 0, 0); tri(c0, P(0.02, 0.2, a0), P(0.02, 0.2, a1), (x, y, z, u) => { luz(u > 0.45 ? [24, 24, 26] : NARANJA, 0, 0.3, 0.8); punto(x, y, z, L[0], L[1], L[2], 255); }); }
}
/** La lanza del avion: de la punta, metida en el acople, hacia la trompa (que la tapa). */
function lanza(p, x, y, z) {
  const a = proj(p.x, p.y, p.z), b = proj(x + 0.1, y - 0.05, z + 1.4), N = 40; for (let i = 0; i <= N; i++) { const u = i / N, r = Math.max(1, (a.k + (b.k - a.k) * u) * 0.055 / PIX), X = (a.x + (b.x - a.x) * u) / PIX, Y = (a.y + (b.y - a.y) * u) / PIX;
    for (let yy = Math.floor(Y - r); yy <= Y + r; yy++) for (let xx = Math.floor(X - r); xx <= X + r; xx++) { const dx = (xx + 0.5 - X) / r, dy = (yy + 0.5 - Y) / r; if (dx * dx + dy * dy > 1) continue; luz(u < 0.16 ? [70, 72, 74] : FIERRO, dx, -dy, 0.5); punto(xx, yy, 9, L[0], L[1], L[2], 255); } }
}
/** La X que, mas adelante (`z2`), cae en la MISMA columna de la pantalla que (`x`, `z`): el avion se dibuja siempre de atras, asi
 *  que lo que tiene en la trompa va sobre su eje aunque este lejos del centro (el companero: la canasta se le corria a un costado). */
const alEje = (x, z, z2) => { const X = proj(x, 0, z).x, a = proj(0, 0, z2), b = proj(1, 0, z2); return (X - a.x) / (b.x - a.x); };
/** Donde va la canasta de un avion en (`x`,`y`,`z`): la boca y el acople sobre su eje (`sx` es lo que se inclina para eso). */
const enTrompa = (x, y, z) => { const zb = z + LANZA.z - LARGO * 0.75, a = alEje(x + LANZA.x, z, zb); return { x: a, y: y + LANZA.y, z: z + LANZA.z, sx: (alEje(x + LANZA.x, z, zb + LARGO) - a) / LARGO, lx: alEje(x + LANZA.x, z, z + LANZA.z) }; };
/** Todo junto. `oD`/`oI` las bocas de los dos caños (pantalla); `co` el compañero que carga en la otra (`compaCarga`), o null. */
export function dibujaCita(c, oD, oI, co) {
  const dt = paso(c, co), k = E.k[c.lado], kc = E.k[-c.lado], acs = {}; abre();
  const una = (x, y, l, k1, punta, flujo) => { const [vx, vy, ix, iy] = vaiven(l, k1), h = E.toco[l] && k1 > 0.5 ? Math.exp(-(run.t - E.tocoT[l]) * 3.2) * 0.45 : 0;   // (el empujoncito al entrar)
    if (punta) E.off[l] = [punta.x - x, punta.y - y, punta.z + h - LARGO * 0.75 - c.bz, punta.sx]; const f = E.off[l];   // (suelta: se queda donde la dejaron y vuelve a su lugar, no sigue al avion)
    const m = { x: x + vx + f[0] * k1, y: y + vy + f[1] * k1, z: c.bz + f[2] * k1 }, tx = ix * 0.9 - (f[3] || 0) * k1, ty = iy * 0.9 - 0.10 * (1 - k1), n = Math.hypot(tx, ty, 1), ac = { x: m.x - tx / n * LARGO, y: m.y - ty / n * LARGO, z: m.z + LARGO / n };
    cano(l > 0 ? oD : oI, c.z, ac, l, k1, flujo); embudo(m, tx, ty, k1 > 0.9); acs[l] = ac; };
  const pt = enTrompa(plane.x, plane.y, PZ); una(c.bx, c.by, c.lado, k, c.conn ? pt : null, c.cargando ? c.t : null);
  una(c.ox, c.by, -c.lado, kc, co && co.va && co.lado !== c.lado ? enTrompa(co.x, co.y, co.z) : null, E.toco[-c.lado] ? c.t + 0.4 : null);
  if (k > 0.05 && c.conn) lanza({ x: pt.lx, y: pt.y, z: pt.z }, plane.x, plane.y, PZ);
  // EL ROCIO: al conectar, al soltar (mas) y un hilito mientras pasa
  E.goteo += dt; const gotea = E.goteo > 0.16; if (gotea) E.goteo = 0;
  for (const l of [1, -1]) { const g = E.golpe[l]; if (g) { rocio(acs[l], g > 1 ? 34 : 16, g > 1 ? 1.25 : 0.9); E.golpe[l] = 0; } if (gotea && E.toco[l] && (l !== c.lado || c.cargando)) rocio(acs[l], 1, 0.5); }
  cierra(true);
  // (niebla que se abre y se va, y gotas sueltas que brillan: sin filo)
  if (!E.gotas.length) return; abre(); for (const g of E.gotas) { const p = proj(g.x, g.y, g.z), u = g.t / g.d, r = g.gota ? 0.8 : Math.max(1, g.r * (1 + u * 3) * p.k / PIX), X = p.x / PIX, Y = p.y / PIX, al = g.gota ? 230 * (1 - u * u) : Math.round((1 - u) * 5) * 24;
    if (al > 8) for (let y = Math.floor(Y - r); y <= Y + r; y++) for (let x = Math.floor(X - r); x <= X + r; x++) { const dx = (x + 0.5 - X) / r, dy = (y + 0.5 - Y) / r; if (dx * dx + dy * dy > 1) continue; luz([236, 240, 244], dx, Math.max(0, -dy), 0.5, 1.1); punto(x, y, g.gota ? 11 : 10, L[0], L[1], L[2], al); } }
  cierra(false);
}
