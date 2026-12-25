// EL EXOCET QUE VOLAS, EN 3D (23/12, el autor: "DEBE verse bien de todos lados", "fuego y estela blanca larga humo").
// SOLO DIBUJO. No usa hojas: el AM39 es un modelo chico (un cuerpo torneado, cuatro alas, cuatro timones) que se dibuja en vivo, pixel por pixel, al
// tamaño del pixel del mar. Asi sale en CUALQUIER angulo, sin saltar de un cuadro horneado al vecino, y con la misma luz del clima que los aviones.
//
//   1. EL MISIL. Medidas del AM39: 4,69 m de largo, 0,35 de diametro, 1,1 de envergadura. Blanco entero, como en las fotos: trompa larga, canaletas a lo
//      largo, las juntas, AM39 en negro, las marcas rojas y la cola tiznada.
//   2. EL FUEGO. Un chorro casi blanco con borde naranja, que sale de la tobera por el eje del misil y viene hacia la camara.
//   3. LA ESTELA. Humo blanco, grumoso y continuo, que queda por donde paso el misil y se pierde al pie de la pantalla.
//
// Entra por render/exocet.js `drawExocet` con la pieza `aviones` de UPGRADE; apagada, se dibuja como antes.
import { ctx, PZ } from './ctx.js';
import { run } from '../core/run.js';
import { plane } from '../core/state.js';
import { proj } from '../core/fx.js';
import { luz } from './brillo.js';
import { luzAhora } from './aviones_nuevos.js';
import { golpes, quema, corte, diente, herida, humoHerida, golpeYFuego } from './exocet_dano.js';   // (24/12) lo que le hacen los golpes

const PIX = .5;                                      // un pixel del mar, en unidades del mundo
const N = 200, SS = 2, M = N * SS;                   // el lienzo del misil y las muestras por pixel
const OJO = 15.6, ESC = 12.3;                        // la camara de la hoja `exocet_vuelo`: distancia, y pixeles por unidad en la tobera
const LARGO = 25.8, RAD = .957;
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
function ruido(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h1(i, j) * (1 - a) + h1(i + 1, j) * a) * (1 - b) + (h1(i, j + 1) * (1 - a) + h1(i + 1, j + 1) * a) * b; }

// ---------------- EL MODELO: la tobera en el origen, la trompa hacia -z. Vertice = x, y, z, normal, parte, s (0 trompa .. 1 cola), angulo ----------------
const CUERPO = 0, ALA = 1, TIMON = 2, CANAL = 3, ARO = 4, BOCA = 5;
const V = [], T = [], ALETA = []; let aleta = 0;   // (ALETA: cual de las cuatro es, por vertice)
const vert = (x, y, z, nx, ny, nz, parte, s, g) => { ALETA.push(aleta); V.push(x, y, z, nx, ny, nz, parte, s, g); return V.length / 9 - 1; };
(function arma() {
  const L = 24, perfil = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12; perfil.push([.205 * u, RAD * Math.pow(1 - Math.pow(1 - u, 2.1), .74)]); }
  for (const s of [.30, .40, .50, .60, .70, .80, .90, .975]) perfil.push([s, RAD]);
  perfil.push([1, RAD * .93]);
  const tubo = (p, parte, dir) => { let ant = null;
    for (let i = 0; i < p.length; i++) { const [s, r, z = -(1 - s) * LARGO] = p[i], a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dz = (b[2] ?? -(1 - b[0]) * LARGO) - (a[2] ?? -(1 - a[0]) * LARGO), dr = b[1] - a[1], m = Math.hypot(dz, dr) || 1, fila = [];
      for (let j = 0; j <= L; j++) { const g = j / L * Math.PI * 2, c = Math.cos(g), q = Math.sin(g); fila.push(vert(c * r, q * r, z, c * dz / m * dir, q * dz / m * dir, -dr / m * dir, parte, s, g)); }
      if (ant) for (let j = 0; j < L; j++) T.push(ant[j], ant[j + 1], fila[j], ant[j + 1], fila[j + 1], fila[j]);
      ant = fila; } };
  tubo(perfil, CUERPO, 1);
  tubo([[1, RAD * .93, 0], [1, RAD * .70, .04]], ARO, 1);
  tubo([[1, RAD * .70, .04], [1, RAD * .60, -.5], [1, RAD * .02, -.9]], BOCA, -1);
  // una placa: las cuatro puntas [s, alto], con su espesor, girada `g` alrededor del cuerpo
  const placa = (p, g, e0, e1, parte) => { const c = Math.cos(g), q = Math.sin(g), P = (s, h, l, e) => [c * h - q * l * e, q * h + c * l * e, -(1 - s) * LARGO], E = [e0, e1, e1, e0];
    for (const l of [1, -1]) { const v = p.map(([s, h], i) => vert(...P(s, h, l, E[i]), -q * l, c * l, 0, parte, s, h)); T.push(v[0], v[1], v[2], v[0], v[2], v[3]); }
    for (let i = 0; i < 4; i++) { const k = (i + 1) % 4, a = p[i], b = p[k], ds = (b[0] - a[0]) * LARGO, dh = b[1] - a[1], m = Math.hypot(ds, dh) || 1, nh = ds / m, nz = -dh / m, n = [c * nh, q * nh, nz];
      const v = [[a, 1, E[i]], [b, 1, E[k]], [b, -1, E[k]], [a, -1, E[i]]].map(([o, l, e]) => vert(...P(o[0], o[1], l, e), ...n, parte, o[0], o[1] + 10)); T.push(v[0], v[1], v[2], v[0], v[2], v[3]); } };
  for (let k = 0; k < 4; k++) { const g = Math.PI / 4 + k * Math.PI / 2; aleta = k;
    placa([[.585, RAD * .95], [.672, RAD + 2.05], [.735, RAD + 2.05], [.765, RAD * .95]], g, .12, .075, ALA);
    placa([[.900, RAD * .92], [.957, RAD + 1.18], [.992, RAD + 1.18], [.985, RAD * .92]], g, .10, .07, TIMON);
    // LAS CANALETAS, entre las alas
    const a = k * Math.PI / 2; for (const [s0, s1] of [[.27, .565], [.79, .93]]) placa([[s0, RAD * .9], [s0 + .006, RAD * 1.10], [s1 - .006, RAD * 1.10], [s1, RAD * .9]], a, .17, .15, CANAL);
  }
})();
const NV = V.length / 9, NT = T.length / 3, G3 = new Float32Array(V), TR = new Uint16Array(T), XY = new Float32Array(NV * 3), NN = new Float32Array(NV * 3);

/** El color sin luz de un punto. `n` = los golpes que lleva; `roto` = que tan cerca esta del borde arrancado de un ala (0..255). */
const COL = [0, 0, 0];
function pinta(parte, s, g, n, roto) {
  let r = 230, v = 229, b = 221;                                     // el blanco del AM39
  if (parte === CUERPO) {
    const a = ((g / Math.PI * 180) % 360 + 360) % 360, a90 = a % 90;
    if (Math.abs(s - .205) < .0035 || Math.abs(s - .455) < .0035 || Math.abs(s - .575) < .004 || Math.abs(s - .785) < .0035) { r = 122; v = 124; b = 122; }          // las juntas
    else if (s > .470 && s < .500 && a90 > 38 && a90 < 60) { r = 196; v = 44; b = 38; }                                                                          // las marcas rojas
    else if (s > .520 && s < .556 && a90 > 30 && a90 < 62 && ((a90 / 5 | 0) + (s * 160 | 0)) % 3 !== 0) { r = 52; v = 54; b = 56; }                                   // AM39
    else if (s < .012) { r = 150; v = 146; b = 136; }
    if (s > .91) { const t = lim((s - .91) / .09, 0, 1) * (.18 + .42 * ruido(s * 46, g * 5)); r += (92 - r) * t; v += (80 - v) * t; b += (70 - b) * t; }                               // el tizne
  } else if (parte === ALA) { r = 214; v = 215; b = 208; if (g < 9 && g > RAD + 1.72) { r = 196; v = 52; b = 44; } else if (s > .752) { r = 176; v = 178; b = 174; } }  // (la punta roja: se lee cuanto esta rolado)
  else if (parte === TIMON) { r = 190; v = 190; b = 182; if (s > .972) { r = 128; v = 118; b = 106; } }
  else if (parte === CANAL) { r = 205; v = 205; b = 197; }
  else if (parte === ARO) { r = 86; v = 78; b = 70; }
  COL[0] = r; COL[1] = v; COL[2] = b;
  if (n && (parte === CUERPO || parte === CANAL)) quema(COL, s, parte === CANAL ? Math.PI / 2 : g, n);
  else if (roto) { const t = roto / 255; COL[0] += (30 - r) * t; COL[1] += (27 - v) * t; COL[2] += (25 - b) * t; }
}

const zb = new Float32Array(M * M), qp = new Uint8Array(M * M), qs = new Float32Array(M * M), qg = new Float32Array(M * M), qn = new Float32Array(M * M * 3), qr = new Uint8Array(M * M);
let L1 = null, IMG = null, clave = '', sucio = [0, 0, M - 1, M - 1];   // `sucio`: lo que ocupo la pose anterior; se limpia solo eso
/** Un punto del misil, en pixeles del lienzo. `R` = la matriz de la pose. */
const punto = (R, x, y, z, k = 1) => { const X = R[0] * x + R[1] * y + R[2] * z, Y = R[3] * x + R[4] * y + R[5] * z, Z = R[6] * x + R[7] * y + R[8] * z, f = ESC * k * OJO / Math.max(1.5, OJO - Z); return [X * f, -Y * f, f / ESC]; };
function matriz(cab, gui, rol) {
  const [ca, sa, cg, sg, cr, sr] = [Math.cos(cab), Math.sin(cab), Math.cos(gui), Math.sin(gui), Math.cos(rol), Math.sin(rol)];
  // guiñada (la trompa a la derecha con `gui` > 0), cabeceo (arriba con `cab` > 0) y rolido
  const A = [cr, -sr, 0, ca * sr, ca * cr, -sa, sa * sr, sa * cr, ca];
  return [cg * A[0] - sg * A[6], cg * A[1] - sg * A[7], cg * A[2] - sg * A[8], A[3], A[4], A[5], sg * A[0] + cg * A[6], sg * A[1] + cg * A[7], sg * A[2] + cg * A[8]];
}
/** Arma el misil en su lienzo, con la luz `K`. */
function modela(R, K, kk, golpeado = 0) {
  for (let y = sucio[1]; y <= sucio[3]; y++) zb.fill(-1e9, y * M + sucio[0], y * M + sucio[2] + 1);
  const mid = M / 2, f0 = ESC * SS * kk;
  for (let i = 0; i < NV; i++) { const o = i * 9, x = G3[o], y = G3[o + 1], z = G3[o + 2], nx = G3[o + 3], ny = G3[o + 4], nz = G3[o + 5];
    const Z = R[6] * x + R[7] * y + R[8] * z, f = f0 * OJO / (OJO - Z);
    XY[i * 3] = mid + (R[0] * x + R[1] * y + R[2] * z) * f; XY[i * 3 + 1] = mid - (R[3] * x + R[4] * y + R[5] * z) * f; XY[i * 3 + 2] = 1 / (OJO - Z);
    NN[i * 3] = R[0] * nx + R[1] * ny + R[2] * nz; NN[i * 3 + 1] = R[3] * nx + R[4] * ny + R[5] * nz; NN[i * 3 + 2] = R[6] * nx + R[7] * ny + R[8] * nz; }
  let lx = M, ly = M, hx = 0, hy = 0;
  for (let t = 0; t < NT; t++) { const a = TR[t * 3], b = TR[t * 3 + 1], c = TR[t * 3 + 2], ax = XY[a * 3], ay = XY[a * 3 + 1], bx = XY[b * 3], by = XY[b * 3 + 1], cx = XY[c * 3], cy = XY[c * 3 + 1], ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(ar) < 1e-4) continue;
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - .5)), x1 = Math.min(M - 1, Math.floor(Math.max(ax, bx, cx) - .5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - .5)), y1 = Math.min(M - 1, Math.floor(Math.max(ay, by, cy) - .5));
    if (x1 < x0 || y1 < y0) continue; lx = Math.min(lx, x0); hx = Math.max(hx, x1); ly = Math.min(ly, y0); hy = Math.max(hy, y1);
    const za = XY[a * 3 + 2], zB = XY[b * 3 + 2], zc = XY[c * 3 + 2], oa = a * 9, ob = b * 9, oc = c * 9, P = G3[oa + 6], I = 1 / ar, falta = golpeado && (P === ALA || P === TIMON) ? corte(P === TIMON, ALETA[a], golpeado) : 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + .5, Y = y + .5, v = ((X - ax) * (cy - ay) - (Y - ay) * (cx - ax)) * I, w = ((bx - ax) * (Y - ay) - (by - ay) * (X - ax)) * I, u = 1 - v - w; if (u < 0 || v < 0 || w < 0) continue;
      const z = u * za + v * zB + w * zc, q = y * M + x; if (z <= zb[q]) continue;
      const pu = u * za / z, pv = v * zB / z, pw = w * zc / z; let roto = 0;
      if (falta) { let alto = pu * G3[oa + 8] + pv * G3[ob + 8] + pw * G3[oc + 8]; if (alto > 9) alto -= 10; const queda = falta + diente(pu * G3[oa + 7] + pv * G3[ob + 7] + pw * G3[oc + 7]) - alto; if (queda < 0) continue; roto = 255 * lim(1 - queda / .55, 0, 1); }   // (el pedazo que se llevo el golpe)
      zb[q] = z; qp[q] = P; qr[q] = roto; qs[q] = pu * G3[oa + 7] + pv * G3[ob + 7] + pw * G3[oc + 7]; qg[q] = pu * G3[oa + 8] + pv * G3[ob + 8] + pw * G3[oc + 8];
      qn[q * 3] = u * NN[a * 3] + v * NN[b * 3] + w * NN[c * 3]; qn[q * 3 + 1] = u * NN[a * 3 + 1] + v * NN[b * 3 + 1] + w * NN[c * 3 + 1]; qn[q * 3 + 2] = u * NN[a * 3 + 2] + v * NN[b * 3 + 2] + w * NN[c * 3 + 2]; } }
  // al pixel del mar, con el borde duro, y la luz (la misma cuenta que los aviones: render/aviones_nuevos.js `copia`)
  if (!L1) { L1 = lienzo(N, N); IMG = L1[1].createImageData(N, N); }
  const d = IMG.data, [sx, sy, sX, sY] = sucio.map(v => v / SS | 0); for (let y = sy; y <= sY; y++) d.fill(0, (y * N + sx) * 4, (y * N + sX + 1) * 4);
  const { sol, f: F, a: ag } = K, tope = Math.min(1, 1.18 / K.l[1]), Ls = K.s.map(v => v * tope), Ll = K.l.map(v => v * tope);   // (con tormenta y de noche la luz de los aviones es mas fuerte, para chapa oscura: el blanco se quemaba)
  const i0 = Math.max(1, lx / SS | 0), i1 = Math.min(N - 2, hx / SS | 0), j0 = Math.max(1, ly / SS | 0), j1 = Math.min(N - 2, hy / SS | 0);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { let n = 0, r = 0, v = 0, b = 0, nx = 0, ny = 0, nz = 0, boca = 0, cola = 0;
    for (let y = j * SS; y < j * SS + SS; y++) for (let x = i * SS; x < i * SS + SS; x++) { const q = y * M + x; if (zb[q] < 0) continue; n++; pinta(qp[q], qs[q], qg[q], golpeado, qr[q]); r += COL[0]; v += COL[1]; b += COL[2]; nx += qn[q * 3]; ny += qn[q * 3 + 1]; nz += qn[q * 3 + 2]; if (qp[q] === BOCA) boca++; cola += qs[q]; }
    if (n < 2) continue; const o = (j * N + i) * 4; d[o + 3] = 255;
    if (boca * 2 >= n) { d[o] = 255; d[o + 1] = 196; d[o + 2] = 104; d[o + 3] = 254; continue; }
    const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m; r /= n; v /= n; b /= n; cola /= n;
    let t = .36 + .40 * ny + .46 * Math.max(0, nx * sol[0] + ny * sol[1] + nz * sol[2]) + .06 * nz; t = Math.round(lim(t, 0, 1) * 6) / 6;
    const l = r * .3 + v * .59 + b * .11, g = l * (Ls[1] + (Ll[1] - Ls[1]) * t), doma = g > 165 ? (165 + 85 * (1 - Math.exp((165 - g) / 85))) / g : 1, reb = ny < -.15 ? Math.min(.34, (-ny - .15) * .5) : 0;
    // el fuego alumbra lo que mira para atras
    const f = Math.max(0, nz) * lim((cola - .45) / .5, 0, 1) * .20; let z;
    { const w = .62; r += (l - r) * w; v += (l - v) * w; b += (l * 1.02 - b) * w * .5; }      // (la pintura es blanca: que no se tiña entera de naranja)
    z = r * (Ls[0] + (Ll[0] - Ls[0]) * t) * doma; z += (ag[0] * 255 - z) * reb; d[o] = lim(z + (255 - z) * f, 0, 255);
    z = v * (Ls[1] + (Ll[1] - Ls[1]) * t) * doma; z += (ag[1] * 255 - z) * reb; d[o + 1] = lim(z + (158 - z) * f, 0, 255);
    z = b * (Ls[2] + (Ll[2] - Ls[2]) * t) * doma; z += (ag[2] * 255 - z) * reb; d[o + 2] = lim(z + (78 - z) * f, 0, 255); }
  // EL FILO: encendido arriba, oscuro abajo
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const o = (j * N + i) * 4; if (d[o + 3] !== 255) continue; const ar = !d[o - N * 4 + 3], ab = !d[o + N * 4 + 3];
    if (ar) for (let m = 0; m < 3; m++) d[o + m] += (F[m] * 255 - d[o + m]) * F[3] * .8; else if (ab) for (let m = 0; m < 3; m++) d[o + m] *= .58; }
  const ax = Math.min(sx, i0), ay = Math.min(sy, j0); L1[1].putImageData(IMG, 0, 0, ax, ay, Math.max(sX, i1) - ax + 1, Math.max(sY, j1) - ay + 1);
  sucio = hx >= lx ? [lx, ly, hx, hy] : [0, 0, 0, 0];
}

// ---------------- EL FUEGO ----------------
const FW = 150, FH = 170; let LF = null, IF = null;
const LLAMA = [[0, 120, 24, 12, 0], [.12, 206, 58, 20, 150], [.28, 248, 112, 30, 215], [.46, 255, 170, 62, 240], [.64, 255, 218, 124, 252], [.80, 255, 244, 206, 255], [1.01, 255, 253, 244, 255]];
/** El chorro, de la boca hacia la camara. Devuelve donde termina, en pixeles desde la tobera. */
function fuego(R, kk) {
  if (!LF) { LF = lienzo(FW, FH); IF = LF[1].createImageData(FW, FH); }
  const t = run.t, largo = (run.boost ? 9 : 7.4) * (.94 + .06 * Math.sin(t * 41)), D = [], n = 13;
  for (let i = 0; i <= n; i++) { const u = i / n, [x, y, k] = punto(R, .10 * Math.sin(t * 33 + u * 9) * u, .10 * Math.cos(t * 29 + u * 8) * u, u * largo, kk);
    D.push(x, y, Math.max(1.6, ESC * kk * k * (.40 + .34 * Math.sin(Math.min(1, u * 1.5) * 1.57) - .44 * u * u)), u); }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < D.length; i += 4) { x0 = Math.min(x0, D[i] - D[i + 2]); x1 = Math.max(x1, D[i] + D[i + 2]); y0 = Math.min(y0, D[i + 1] - D[i + 2]); y1 = Math.max(y1, D[i + 1] + D[i + 2]); }
  x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; const w = Math.min(FW, Math.ceil(x1) - x0 + 2), h = Math.min(FH, Math.ceil(y1) - y0 + 2), d = IF.data; d.fill(0);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = i + x0, Y = j + y0; let m = 0, mu = 0;
    for (let q = 0; q < D.length; q += 4) { const a = X - D[q], b = Y - D[q + 1], e = 1 - (a * a + b * b) / (D[q + 2] * D[q + 2]); if (e <= 0) continue; const c = Math.sqrt(e) * (1.18 - .72 * D[q + 3]); if (c > m) { m = c; mu = D[q + 3]; } }
    if (!m) continue; const r = ruido(X * .27 + 40, Y * .20 - t * 34 + 90) * .62 + ruido(X * .55, Y * .42 - t * 52) * .38;
    m = m * (.80 + .42 * r) - (.10 + .34 * mu) * (1 - r) + ((i + j) & 1 ? .015 : -.015); if (m < .10) continue; m = Math.min(1, m);
    let k = LLAMA.length - 1; while (k && LLAMA[k][0] > m) k--; const c = LLAMA[k], o = (j * FW + i) * 4; d[o] = c[1]; d[o + 1] = c[2]; d[o + 2] = c[3]; d[o + 3] = c[4]; }
  LF[1].putImageData(IF, 0, 0); ctx.drawImage(LF[0], 0, 0, w, h, x0 * PIX, y0 * PIX, w * PIX, h * PIX);
  return [D[D.length - 4], D[D.length - 3]];
}

// ---------------- LA ESTELA ----------------
const RADIOS = [2, 3, 4, 5, 6, 7, 9, 11, 13, 16, 19, 23, 28, 34, 41, 50, 60], COPOS = new Map(); let copoK = '';
/** Un copo de humo de radio `r` (pixeles): bultos con su luz arriba y su sombra abajo, en escalones. `cal`: 0 blanco .. 3 encendido por el fuego. */
function copo(ir, va, cal, K, kid) {
  kid = kid.replace(/^.*>|\d$/g, '');            // (mientras el clima cambia no se rehacen todos en cada paso)
  if (kid !== copoK) { copoK = kid; COPOS.clear(); }
  const id = ir * 100 + va * 10 + cal; let c = COPOS.get(id); if (c) return c;
  const r = RADIOS[ir], n = r * 2 + 3, [cv, x] = lienzo(n, n), I = x.createImageData(n, n), d = I.data, B = [[0, 0, .66]];
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + h1(va, i) * .8, q = .34 + .20 * h1(va + 9, i); B.push([Math.cos(a) * q, Math.sin(a) * q, .34 + .16 * h1(va + 5, i)]); }
  const lu = [0, 1, 2].map(m => 255 * (.90 + .10 * Math.min(1, K.l[m] / Math.max(...K.l)))), mx = Math.max(...K.s), so = [0, 1, 2].map(m => (136 + 40 * K.s[m] / mx) * (K.oro > .5 || !K.oro ? 1 : .92)), ro = [255, 150, 62];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = (i - r - 1) / r, Y = (j - r - 1) / r; let z = -9, nx = 0, ny = 0;
    for (const [a, b, q] of B) { const e = q * q - (X - a) ** 2 - (Y - b) ** 2; if (e <= 0) continue; const h = Math.sqrt(e) + q * .35; if (h > z) { z = h; nx = (X - a) / q; ny = -(Y - b) / q; } }
    if (z < 0) continue; const bo = Math.hypot(X, Y); if (bo > .80 && h1(i * 7 + va, j * 3) < (bo - .80) * 3.2) continue;
    let t = .60 + (h1(va, 77) - .5) * .34 + .44 * ny + .14 * nx * Math.sign(K.sol[0] || 1) - .16 * Y; t = lim(Math.round((t + ((i + j) & 1 ? .04 : -.04)) * 4) / 4, 0, 1);
    const o = (j * n + i) * 4, ca = cal / 3 * (.80 - .35 * t); for (let m = 0; m < 3; m++) { const v = (so[m] + (lu[m] - so[m]) * t); d[o + m] = v + (ro[m] - v) * ca; } d[o + 3] = 255; }
  x.putImageData(I, 0, 0); COPOS.set(id, cv); return cv;
}
const E = { CADA: 1 / 75, VIDA: 1.9, Z_FIN: 2.0, R0: .26, ABRE: .34, R_MAX: 15 }, P = []; let ult = -9, serie = 0;
function camino() {
  const t = run.t; if (t < ult || t - ult > .3) { P.length = 0; ult = t; }
  const a = P[P.length - 1]; let nace = a ? a.t + E.CADA : t;
  for (; nace <= t; nace += E.CADA) { const f = a && t > a.t ? (nace - a.t) / (t - a.t) : 1; P.push({ x: a ? a.x + (plane.x - a.x) * f : plane.x, y: a ? a.y + (plane.y - a.y) * f : plane.y, t: nace, n: serie++ }); }
  ult = t; while (P.length && t - P[0].t > E.VIDA) P.shift();
}
/** El humo, del mas lejano (la boca) al mas cercano. `fin` = donde termina el fuego; `s` = el misil, en pantalla. */
function estela(s, fin, sc, K, kid, pz) {
  const t = run.t, a0 = ctx.globalAlpha, F0 = proj(plane.x, plane.y, pz - .9); let ax = null, ay = 0, ar = 0;
  for (let i = P.length - 1; i >= 0; i--) { const e = P[i], ed = t - e.t, u = ed / E.VIDA, z = pz - (pz - E.Z_FIN) * Math.pow(u, .9), g = h1(e.n, 3), q = proj(e.x + (g - .5) * ed * .9, e.y + (h1(e.n, 5) - .4) * ed * .55, z); if (q.k <= 0) continue;
    // arranca donde termina el fuego y se va arrimando al camino que hizo el misil
    if (e.ox === undefined) { e.ox = s.x + fin[0] * PIX * sc - F0.x; e.oy = s.y + fin[1] * PIX * sc - F0.y; }   // (25/12: de donde salio, fijo: antes seguia la cola del misil de AHORA y bajaba con vos)
    const p = Math.exp(-ed * 5), x = q.x + e.ox * p, y = q.y + e.oy * p;
    const r = Math.min(E.R_MAX, (E.R0 + ed * E.ABRE) * (.82 + .36 * g) * q.k * .5) * sc; if (r < .8) continue;
    // si quedo lejos del anterior (un viraje cerrado), los del medio
    const dist = ax === null ? 0 : Math.hypot(x - ax, y - ay), m = Math.min(9, Math.max(1, Math.ceil(dist / Math.max(1, Math.min(r, ar) * .55))));
    const al = Math.min(1, ed / .05) * lim((1 - u) / .70, 0, 1) ** 1.3 * .92; if (al < .02) { ax = x; ay = y; ar = r; continue; }
    let ir = 0; while (ir < RADIOS.length - 1 && RADIOS[ir] * PIX < r) ir++; const cal = ed < .05 ? 3 : ed < .10 ? 2 : ed < .16 ? 1 : 0, w = (RADIOS[ir] * 2 + 3) * PIX;
    for (let j = 1; j <= m; j++) { const f = j / m, X = ax === null ? x : ax + (x - ax) * f, Y = ax === null ? y : ay + (y - ay) * f; ctx.globalAlpha = a0 * al; ctx.drawImage(copo(ir, (e.n + j) % 5, cal, K, kid), Math.round((X - w / 2) / PIX) * PIX, Math.round((Y - w / 2) / PIX) * PIX, w, w); }
    ax = x; ay = y; ar = r; }
  ctx.globalAlpha = a0;
}

/** El misil, su fuego y su humo. `s` = donde esta en pantalla; `cab`, `gui` = hacia donde va (-1 .. 1); `rol` en radianes; `sc` = la escala; `pz` = a que profundidad esta (al salir del avion, mas adelante: la estela nace con el lanzamiento). */
export function exocetNuevo(s, cab, gui, rol, sc, pz = PZ) {
  const [K, kid] = luzAhora(), G = Math.PI / 180, F = proj(plane.x, plane.y, 900), foco = proj(0, 0, 100).k * 100;
  // LA PERSPECTIVA: el misil apunta al horizonte, no a la camara. Abajo en la pantalla se le ve el lomo; corrido a un costado, el flanco
  const va = Math.atan2(s.y - F.y, foco) / G, vg = Math.atan2(F.x - s.x, foco) / G, paso = .75;
  const c = Math.round(lim(4 + lim(va, -20, 24) * .8 + cab * (cab > 0 ? 17 : 34), -34, 38) / paso) * paso, g = Math.round(lim(lim(vg, -30, 30) * .8 + gui * 24, -46, 46) / paso) * paso, r = Math.round(rol / G / 2.5) * 2.5;
  const R = matriz(c * G, g * G, -r * G), esc = lim(sc / .85, .2, 3), k2 = kid + '|' + c + '|' + g + '|' + ((r % 360) + 360) % 360 + '|' + golpes();
  if (k2 !== clave) { clave = k2; modela(R, K, 1, golpes()); }
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  // el humo va PRIMERO: al bajar queda entre la camara y el misil, y lo escondia. Y el fuego sale por encima de donde nace
  const [fx, fy] = punto(R, 0, 0, 6.4); camino(); estela(s, [fx, fy], esc, K, kid, pz);
  const en = i => { const [x, y] = punto(R, ...herida(i)); return [s.x + x * PIX * esc, s.y + y * PIX * esc]; };
  humoHerida(P, en(golpes()), proj(plane.x, plane.y, pz), esc, pz);
  ctx.save(); ctx.translate(Math.round(s.x / PIX) * PIX, Math.round(s.y / PIX) * PIX); ctx.scale(esc, esc);
  ctx.drawImage(L1[0], -N / 2 * PIX, -N / 2 * PIX, N * PIX, N * PIX);
  const fin = fuego(R, 1); ctx.restore();
  luz(ctx, s.x + fin[0] * .2 * esc, s.y + fin[1] * .2 * esc, 30 * esc, [255, 150, 70], .8);
  golpeYFuego(en, esc);
  ctx.imageSmoothingEnabled = sm;
}
