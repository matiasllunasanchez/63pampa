// LAS BANDERAS (22/12/2026, el autor: "poner banderas inglesas, o argentinas segun corresponda"), con UPGRADE. En pixel fino, flameando y con la luz del
// clima. Quien lleva cual:
//   · en tierra, lo de ellos (el mastil del campamento, el puesto): la del REINO UNIDO (22/12, el autor: "me parece que tiene que ser la de Reino Unido"), que es
//     la de las fotos del 82 y la que ya tenia el mastil sin UPGRADE. La de Inglaterra (21/11) queda en la placa del radar y en los mastiles de las islas.
//   · en el mar, sus buques de guerra y la lancha: la WHITE ENSIGN (la cruz de San Jorge con la Union Jack en la esquina), la de la Royal Navy y sus
//     embarcaciones. Navegando va en el palo de atras y no en la popa. Los auxiliares (GALAHAD, TRISTRAM) y el CONVEYOR no eran de la Royal Navy: sin
//     bandera hasta saber cual llevaban.
//   · lo nuestro (la trinchera, la base del despegue): la ARGENTINA con el sol, que en el 82 era la de uso oficial y militar.
//   · lo civil (casas, faro, pesqueros): ninguna, porque nadie dice de quien es.
// No chocan: el paño es dibujo, lo que se esquiva sigue siendo el mastil de siempre.
//
// LA TELA (el autor, el mismo dia: "mejor calidad de banderas, por favor, y con luces y sombras"): cada paño se arma al pixel fino en un lienzo chico, 24
// veces por segundo. El pliegue es un angulo que corre de la driza a la punta (`TH`): con el se acorta la tela, y con el la prende el sol que tiene atras,
// que la atraviesa donde esta de frente y no donde se dobla. Costuras, vaina, ruedo, el sol de mayo y la punta comida por el viento, segun el tamaño.
// La sombra del mastil y del paño se cuenta punto por punto en el piso, asi que flamea con el.
import { run } from '../core/run.js';
import { upgrade } from '../core/upgrade.js';
import { clima } from './climas_nuevos.js';
import { ctx, pxFino, HOR } from './ctx.js';
import { solAhora } from './mar_nuevo.js';

const TIERRA_ELLOS = 'reino', H = v => Math.round(v * 2) / 2, lim = (v, a, b) => (v < a ? a : v > b ? b : v);   // (H: al pixel fino, medio pixel del mundo)
const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// blanco, rojo, azul, celeste, oro, oro oscuro, lona (la vaina), palo, caño
const COL = [[238, 238, 234], [204, 22, 42], [22, 40, 104], [104, 166, 222], [248, 186, 34], [158, 92, 20], [206, 198, 176], [112, 84, 56], [206, 208, 206]], NC = COL.length, NT = 10;
// Cada paño: el color de cada pixel, (i, j) = (de la driza a la punta, de arriba abajo) en uno de `n` x `m`. `tira`: el ancho mas cercano a `w` que queda al centro justo
const tira = (n, w) => { const p = n & 1; return Math.max(p || 2, p + 2 * Math.round((w - p) / 2)); };
/** LA DEL REINO UNIDO, en treintavos del alto: la cruz roja, 6, con su filo blanco de 2; las aspas, 6 en total: 3 de blanco, 2 de rojo y 1 de blanco. Del lado
 *  del mastil el blanco ancho va ARRIBA del rojo, y en la punta abajo: al reves es la bandera dada vuelta. De chica, a mano: tiene que leerse azul. */
function union(i, j, n, m) {
  if (m < 3) return 2;
  const x = i + .5 - n / 2, y = j + .5 - m / 2, ax = Math.abs(x), ay = Math.abs(y);
  if (m < 7) { const ci = n >> 1, cj = m >> 1; return i === ci || j === cj ? 1 : Math.abs(i - ci) === 1 || m > 4 && Math.min(i, n - 1 - i) === Math.min(j, m - 1 - j) ? 0 : 2; }
  const B = Math.max(1, Math.round(m / 15)), rx = tira(n, m / 5) / 2, ry = tira(m, m / 5) / 2;
  if (ax < rx || ay < ry) return 1; if (ax < rx + B || ay < ry + B) return 0;
  const p = n / m, a = (x * y > 0 ? x - y * p : -(x + y * p)) / Math.hypot(p, 1) * (x < 0 ? 1 : -1);   // cuanto queda del lado del blanco ancho
  if (m < 14) return Math.abs(a) < Math.max(.56, m / 15) ? 0 : 2;
  const rojo = Math.max(1, m / 15); return a > Math.max(1.15, m / 10) || a < -rojo - Math.max(.8, m / 30) ? 2 : a < 0 && a > -rojo ? 1 : 0;
}
/** LA DE LA MARINA REAL: blanca, la cruz roja de 2/15 del alto, y en la esquina del mastil la del Reino Unido. */
function naval(i, j, n, m) { const w = m * 2 / 15, a = tira(n, w), b = tira(m, w), nc = (n - a) / 2, mc = (m - b) / 2; return i >= nc && i < nc + a || j >= mc && j < mc + b ? 1 : i < nc && j < mc ? (mc < 5 ? 2 : union(i, j, nc, mc)) : 0; }
// EL SOL DE MAYO segun lo que mide la franja: a mano hasta 11 pixeles, y de ahi para arriba con su canto, sus rayos y la cara
const SOLES = { 3: ['o'], 4: ['oo', 'oo'], 5: ['.o.', 'ooo', '.o.'], 6: ['.oo.', 'oooo', 'oooo', '.oo.'], 7: ['..o..', '.ooo.', 'ooooo', '.ooo.', '..o..'], 8: ['o..oo..o', '..oooo..', '.oooooo.', 'oooooooo', 'oooooooo', '.oooooo.', '..oooo..', 'o..oo..o'],
  9: ['o...o...o', '.o..o..o.', '...ooo...', '..ooooo..', 'ooooooooo', '..ooooo..', '...ooo...', '.o..o..o.', 'o...o...o'] };
function sol(i, j, s) {   // (i, j: desde el centro, en pixeles; s: el alto de la franja) → 4 oro, 5 oro oscuro, -1 nada
  if (s < 10) { const M = SOLES[s]; if (!M) return -1; const a = Math.floor(i + M[0].length / 2), b = Math.floor(j + M.length / 2); return M[b] && M[b][a] === 'o' ? 4 : -1; }
  const d = Math.hypot(i, j), r = s * .255, R1 = s * .485; if (d > R1) return -1;
  if (d <= r) { if (r > 3 && d > r - .85) return 5; if (r < 3.6) return 4; const x = Math.abs(i) / r, y = j / r, p = .5 / r; if (Math.abs(x - .36) < p + .05 && Math.abs(y + .18) < p + .02) return 5; if (x < .22 + p && Math.abs(y - .46) < p + .02) return 5; if (r > 6 && x < p + .02 && y > -.2 && y < .16) return 5; return 4; }
  const a = Math.atan2(j, i) / 6.2831853 * 32, e = Math.round(a), largo = e % 2 ? R1 * .84 : R1, q = Math.abs(a - e) / 32 * 6.2831853 * d, f = (d - r) / Math.max(1, largo - r); if (f > 1 || e % 2 && s < 26 || e % 4 && s < 15) return -1;
  const g = e % 2 ? .34 + .2 * Math.sin(f * 7) : .62 - .42 * f; return q < Math.max(.42, g * s * .042) ? (e % 2 && s > 34 ? 5 : 4) : -1;
}
const PANO = {
  argentina: { prop: 1.6, tres: true, c: (i, j, n, m) => { const S = m / 3; if (j < S || j >= 2 * S) return 3; const q = sol(i + .5 - n / 2, j + .5 - m / 2, S); return q < 0 ? 0 : q; } },
  reino: { prop: 5 / 3, c: union },
  naval: { prop: 2, c: naval },
};
// EL DIBUJO de un paño a `n` x `m` pixeles: el color de cada uno, cuanto lo oscurece o aclara lo cosido y lo gastado, y lo que el viento le comio a la punta
const HECHAS = new Map();
function tela(cual, n, m, rota) {
  const id = cual + n + 'x' + m + (rota ? 'r' : ''); let r = HECHAS.get(id); if (r) return r;
  const f = PANO[cual].c, c = new Uint8Array(n * m), s = new Float32Array(n * m), come = new Float32Array(m), S = m / 3, vaina = m > 26 ? 2 : m > 13 ? 1 : 0;
  for (let j = 0; j < m; j++) { come[j] = rota && m > 9 ? (h1(j >> 1, m) * .5 + h1(j, m + 7) * .5) ** 2 * .055 * n : 0;
    for (let i = 0; i < n; i++) { const p = j * n + i; c[p] = i < vaina ? 6 : f(i - vaina, j, n - vaina, m);
      let k = 0; if (j === 0) k += .5; if (j === m - 1) k -= 1; if (m > 20 && i === n - 1) k -= .6;                             // el ruedo
      if (m > 26 && (j === 1 || j === m - 2 || i === n - 3)) k -= .35;                                                         // la costura del ruedo
      if (m > 22 && PANO[cual].tres && (j === S || j === 2 * S)) k -= .7;                                                      // donde se cosen las franjas
      if (m > 18) { const h = h1(i >> 2, (j >> 1) + 5), q = h1((i + j) >> 3, (j >> 3) + 31); k -= (h > .93 ? .5 : 0) + (rota && q > .84 ? .5 : 0); }   // el uso
      s[p] = k; } }
  r = { c, s, come }; if (HECHAS.size > 120) HECHAS.clear(); HECHAS.set(id, r); return r;
}
// LA LUZ: diez tonos por color, del pliegue hundido a la tela que el sol atraviesa, con la bruma de la distancia. En numeros (para el paño) y en texto
const TONOS = new Map();
function tonos(z) {
  const C = clima(), b = Math.round(lim((z - 60) / 600, 0, .34) * 24), id = (C.mezcla < 1 ? C.antes + '>' + C.nombre + Math.round(C.mezcla * 8) : C.nombre) + b;
  let r = TONOS.get(id); if (r) return r;
  const n = new Uint8ClampedArray(NT * NC * 3), t = [], tope = Math.min(.96, 1.02 / Math.max(...C.elL)), lS = C.elS[0] * .3 + C.elS[1] * .59 + C.elS[2] * .11;   // (de noche y con tormenta la luz viene alta para compensar el velo: un paño blanco quedaba encendido)
  for (let q = 0; q < NT; q++) { const u = q / (NT - 1), vivo = C.astro ? Math.max(0, u - .72) / .28 : 0;
    for (let c = 0; c < NC; c++) { const p = (q * NC + c) * 3; for (let i = 0; i < 3; i++) { const so = (C.elS[i] * .72 + lS * .28) * .86, k = COL[c][i] * (so + (C.elL[i] - so) * u) * tope, v = k + (C.elF[i] * 255 - k) * .13 * vivo; n[p + i] = v + (C.b2[i] * 255 - v) * b / 24; } t.push('rgb(' + n[p] + ',' + n[p + 1] + ',' + n[p + 2] + ')'); } }
  r = { n, t }; if (TONOS.size > 120) TONOS.clear(); TONOS.set(id, r); return r;
}
const L = (T, q, c) => T.t[q * NC + c];
// EL FLAMEO: el angulo del pliegue en (u, v), y lo que sube o baja la tela (`n`: cuantas ondas entran). Con temporal va tirante: mas arrugas, y mas rapidas
const aire = () => (clima().nombre === 'storm' ? { v: 15, a: .92, cae: .25, n: 1.55 } : { v: 7.2, a: 1, cae: 1, n: 1 });
// (el angulo: dos ondas que corren, mas las arrugas de la esquina de arriba, de donde tira la driza)
const AB = u => .20 + .54 * u, TH = (A, w, u, v) => A.a * (AB(u) * (Math.sin(w - 8.4 * A.n * u + 1.3 * v) + .44 * Math.sin(1.7 * w - 15 * A.n * u - 2.1 * v + 1.3)) + .34 * Math.exp(-3.4 * u) * Math.sin(13 * v + 17 * u - .5 * w));
const SUBE = (A, w, u) => A.a / A.n * (.10 * Math.sin(w - 8.4 * A.n * u + 1) * (.12 + .88 * u) + .035 * Math.sin(1.7 * w - 15 * A.n * u + .4) * u) + A.cae * .10 * u * u;   // en altos del paño, para abajo
const HOJAS = new Map();
/** EL PAÑO: `x`, `y` = donde se agarra al mastil, arriba; `alto` en px del mundo; `lado` = para donde vuela (+1 derecha); `fase` = la suya; `rota` = de campaña. */
export function pano(cual, x, y, alto, z, lado = 1, fase = 0, rota = false) {
  const P = PANO[cual], g = .5 * Math.max(1, Math.ceil(alto / 33)), fil = alto / g, m = P.tres ? Math.max(3, Math.round(fil / 3) * 3) : fil < 14 ? Math.max(3, 1 + 2 * Math.round((fil - 1) / 2)) : Math.round(fil);   // (de muy cerca el pixel crece: nunca mas de 66 renglones)
  let n = Math.max(4, Math.round(m * P.prop)); const vaina = m > 26 ? 2 : m > 13 ? 1 : 0; if (P.tres && m > 8 && (n - vaina) % 2 !== (m / 3 === 7 ? 1 : (m / 3) % 2)) n++; if (!P.tres && (n - vaina) % 2 !== m % 2) n++;   // (el sol y la cruz, al centro justo)
  const cuadro = Math.floor(run.t * 24), id = cual + fase; let h = HOJAS.get(id); const pad = Math.ceil(m * .34) + 1;
  if (!h) { if (HOJAS.size > 14) HOJAS.delete(HOJAS.keys().next().value); const c = document.createElement('canvas'); h = { c, x: c.getContext('2d', { willReadFrequently: true }), k: '' }; } else HOJAS.delete(id); HOJAS.set(id, h);
  const clave = n + '|' + m + '|' + cuadro + '|' + lado + clima().nombre + Math.round((solAhora.x - x) / 24) + '|' + Math.round(z / 25);
  if (h.k !== clave) { h.k = clave; const W = n + 2, A = m + pad * 2; if (h.c.width !== W || h.c.height !== A) { h.c.width = W; h.c.height = A; h.d = h.x.createImageData(W, A); } arma(h, tela(cual, n, m, rota), n, m, pad, W, A, tonos(z).n, cuadro / 24, lado, fase, x, y); h.x.putImageData(h.d, 0, 0); }
  ctx.imageSmoothingEnabled = false; ctx.drawImage(h.c, lado > 0 ? H(x) : H(x) - h.c.width * g, H(y) - pad * g, h.c.width * g, h.c.height * g);
}
function arma(h, T, n, m, pad, W, A, N, t, lado, fase, x, y) {
  const d = h.d.data, F = aire(), w = t * F.v + fase, C = clima(), sol = C.astro ? solAhora.f : 0; d.fill(0);
  let lx = (solAhora.x - x) / 135 * lado, ly = (HOR - solAhora.y) / 135; const q = Math.hypot(lx, ly, 1), lz = 1 / q; lx /= q;   // el sol, adelante: hacia donde queda, visto desde el paño
  const cerca = sol * .16 * Math.exp(-((solAhora.x - x) ** 2 + (solAhora.y - y) ** 2) / 5200), dir = lx < 0 ? -1 : 1;
  let X = 0, u = 0; const du = .5 / n, R = new Float32Array(m * 6);   // (las cuentas de cada renglon, una vez: adentro no queda ningun seno)
  for (let j = 0; j < m; j++) { const v = (j + .5) / m; [1.3, 2.1, 13].forEach((k, i) => { R[j * 6 + i * 2] = Math.cos(k * v); R[j * 6 + i * 2 + 1] = Math.sin(k * v); }); }
  for (let i = 0; i < W; i++) {
    while (X < i + .5 && u < 1) { X += Math.cos(TH(F, w, u, .5)) * .5; u += du; } if (u >= 1) break;
    const sube = SUBE(F, w, u) * m, est = 1 + .05 * Math.sin(w - 8.4 * F.n * u + 2.4) * u, alto = Math.max(2, Math.round(m * est)), r0 = Math.round(pad + sube + (m - alto) / 2), ci = Math.min(n - 1, u * n | 0), xx = lado > 0 ? i : W - 1 - i;
    const f1 = w - 8.4 * F.n * u, f2 = 1.7 * w - 15 * F.n * u + 1.3, f3 = 17 * u - .5 * w, a1 = F.a * AB(u), a2 = a1 * .44, a3 = F.a * .34 * Math.exp(-3.4 * u), s1 = Math.sin(f1) * a1, c1 = Math.cos(f1) * a1, s2 = Math.sin(f2) * a2, c2 = Math.cos(f2) * a2, s3 = Math.sin(f3) * a3, c3 = Math.cos(f3) * a3;
    for (let j = 0; j < alto; j++) { const v = (j + .5) / alto, cj = Math.min(m - 1, v * m | 0), p = cj * n + ci, r = r0 + j; if (r < 0 || r >= A || ci >= n - T.come[cj]) continue;
      const t6 = cj * 6, a = s1 * R[t6] + c1 * R[t6 + 1] + s2 * R[t6 + 2] - c2 * R[t6 + 3] + s3 * R[t6 + 4] + c3 * R[t6 + 5], sn = a * (1 - a * a * (.16667 - a * a * .00833)), cs = Math.sqrt(Math.max(.05, 1 - sn * sn)), pasa = Math.abs(sn * lx + cs * lz);
      const s = sol > .05 ? .02 + .78 * pasa * pasa + .36 * sn * dir + (.5 - v) * .08 + cerca : .05 + .44 * cs + .78 * sn + (.5 - v) * .14;
      const e = lim(Math.round(s * (NT - 1) + T.s[p]), 0, NT - 1), o = (e * NC + T.c[p]) * 3, k = (r * W + xx) * 4; d[k] = N[o]; d[k + 1] = N[o + 1]; d[k + 2] = N[o + 2]; d[k + 3] = 255; }
  }
}
/** LA SOMBRA EN EL PISO del mastil y de su paño: el sol esta adelante, asi que cae hacia nosotros. Todo en metros menos `x`, `y` (el pie, en pantalla).
 *  Cada renglon del suelo corresponde a un alto: ahi va el ancho del mastil y, entre `abajo` y `arriba`, el del paño, que ondea igual. */
function sombra(x, y, k, { alto, ancho, arriba, tela: H0, largo, lado = 1, fase = 0 }) {
  const C = clima(), z = 135 / k, hc = (y - HOR) / k, f = C.astro ? solAhora.f : 0; if (hc < .6 || z < 3 || k < .5) return;
  const lS = C.elS[0] * .3 + C.elS[1] * .59 + C.elS[2] * .11, col = 'rgb(' + C.elS.map(v => Math.round((v * .45 + lS * .55) * 225)) + ')', a0 = ctx.globalAlpha;
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col;
  ctx.globalAlpha = a0 * .55; const r = Math.max(1, .55 * k); ctx.fillRect(H(x - r), H(y - .12 * k), H(r * 2), Math.max(.5, H(.24 * k)));   // el pie, siempre
  if (f > .05) {
    const lz = Math.min(z * .42, alto * (1.55 + 1.5 * (1 - C.dia))) / alto, dx = (solAhora.x - 240) / 135 * lz, xm = (x - 240) / k, y1 = Math.min(300, HOR + hc * 135 / (z - alto * lz)), A = aire(), w = Math.floor(run.t * 24) / 24 * A.v + fase; ctx.globalAlpha = a0 * (.58 + .32 * f);
    for (let yr = H(y); yr < y1; yr += .5) { const zr = hc * 135 / (yr + .25 - HOR), h = (z - zr) / lz, e = 135 / zr; if (h < 0 || h > alto) continue;
      const xs = 240 + (xm - dx * h) * e, an = Math.max(.5, ancho * e); ctx.fillRect(H(xs - an / 2), yr, H(an), .5);
      const v0 = (arriba - h) / H0; if (v0 < -.3 || v0 > 1.3) continue; const L0 = largo * e * .88, N = Math.min(400, Math.ceil(L0 * 2)); let de = -1;
      for (let i = 0; i <= N; i++) { const u = (i + .5) / N, v = v0 - SUBE(A, w, u), borde = Math.min(v, 1 - v, (1 - u) * 1.6), si = i < N && borde > 0 && (borde > .14 || h1(i >> 2, yr | 0) > .42); if (si && de < 0) de = i; else if (!si && de >= 0) { const a = lado > 0 ? xs + de * .5 : xs - i * .5; ctx.fillRect(H(a), yr, (i - de) * .5, .5); de = -1; } } }
  }
  ctx.restore();
}
/** UN MASTIL: redondo, con el lado del sol prendido y el otro en sombra. `c` = de que es (8 caño pintado, 7 palo). Con `driza`, la soga y la perilla dorada. */
function mastil(x, y, alto, ancho, z, k, c, driza) {
  const T = tonos(z), w = Math.max(.5, H(ancho)), x0 = H(x - w / 2), y0 = H(y - alto), h = y - y0, der = clima().astro ? solAhora.x >= x : true, n = Math.round(w * 2);
  for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : .5, t = der ? u : 1 - u; pxFino(x0 + i * .5, y0, .5, h, L(T, n === 1 ? 6 : t > .86 ? 9 : t > .5 ? 6 : t > .2 ? 4 : 2, c)); }
  if (!driza) return;
  if (k > 1.2) { const r = Math.max(.5, H(.16 * k)); pxFino(x0 - (r > .5 ? .5 : 0), y0 - r * 2, w + (r > .5 ? 1 : 0), r * 2, L(T, 6, 4)); pxFino(der ? x0 + w - .5 : x0, y0 - r * 2, .5, Math.max(.5, r), L(T, 9, 4)); if (r > .5) pxFino(x0 - .5, y0 - .5, w + 1, .5, L(T, 3, 5)); }
  if (k > 3) { const d = H(w + .10 * k), N = 8; for (let i = 0; i < N; i++) pxFino(x0 + d + H(Math.sin(i / N * 3.14) * .05 * k), y0 + h * i / N * .92, .5, h / N * .92 + .5, L(T, 3, 6)); pxFino(x0 - .5, y - 1.25 * k, w + 1, Math.max(.5, H(.10 * k)), L(T, 1, 8)); }   // la driza y la cornamusa donde se ata
}
/** EL PIE: un dado de cemento y la ronda de piedras pintadas a la cal. `atras`: las que quedan del otro lado del mastil. */
function piedras(x, y, k, z, atras) {
  const T = tonos(z); if (k < 1.6) return;
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .35, s = Math.sin(a); if (s < 0 !== atras) continue; const px = H(x + Math.cos(a) * 1.25 * k), py = H(y + s * .32 * k), r = Math.max(.5, H((.15 + .05 * h1(i, 3)) * k)), al = Math.max(.5, H(r * .9)); pxFino(px - r, py - al, r * 2, al, L(T, 4, 0)); pxFino(px - r + (r > .5 ? .5 : 0), py - al, r * 2 - (r > .5 ? 1 : 0), .5, L(T, 8, 0)); pxFino(px - r, py - .5, r * 2, .5, L(T, 1, 6)); }
  if (!atras) { const w = H(.34 * k), h = H(.26 * k); pxFino(H(x) - w, y - h, w * 2, h, L(T, 3, 6)); pxFino(H(x) - w, y - h, w * 2, .5, L(T, 7, 6)); }
}
function plantada(cual, x, y, k, alto, ancho, H0, fase, rota) {
  const z = 135 / k, P = PANO[cual]; sombra(x, y, k, { alto, ancho, arriba: alto - .3, tela: H0, largo: H0 * P.prop, fase });
  piedras(x, y, k, z, true); mastil(x, y, alto * k, ancho * k, z, k, 8, true); piedras(x, y, k, z, false); pano(cual, x + ancho * .5 * k, y - (alto - .3) * k, H0 * k, z, 1, fase, rota);
}
/** LA BANDERA DE UN CAMPAMENTO (render/world.js `flag`): el mismo mastil de siempre, que se esquiva. */
export const banderaDeCampo = (o, base, k) => plantada(o.bando === 'arg' ? 'argentina' : TIERRA_ELLOS, base.x, base.y, k, o.h, .34, 3.2, o.ph || 0, true);
/** LA NUESTRA, en la base del despegue: el mastil grande al costado de la pista. */
export const banderaDeBase = (x, y, k) => plantada('argentina', x, y, k, 12, .30, 3.6, .5, false);
/** LA DE UN PUESTO: un mastil corto en la punta del techo. `x`, `y`: donde apoya; `k`: px por metro. */
export function banderaDeTecho(x, y, k, fase) { const z = 135 / k; if (z > 300) return; mastil(x, y, 3.1 * k, .12 * k, z, k, 8, false); pano(TIERRA_ELLOS, x + .06 * k, y - 3 * k, 1.5 * k, z, 1, fase, true); }
/** LA NUESTRA, en la trinchera: un palo clavado atras de las bolsas. */
export function banderaDeTrinchera(x, y, k, fase) { const z = 135 / k; sombra(x, y, k, { alto: 3.7, ancho: .10, arriba: 3.6, tela: 1.35, largo: 2.16, fase }); mastil(x, y, 3.7 * k, .11 * k, z, k, 7, false); pano('argentina', x + .05 * k, y - 3.6 * k, 1.35 * k, z, 1, fase, true); }
/** LA DE SUS BUQUES. `x`, `y`: arriba del palo; `alto`: el del paño, en px; `lado`: para donde vuela (hacia la popa). */
export function banderaNaval(x, y, alto, z, lado, fase) { if (alto < .9) return; const T = tonos(z), n = Math.max(1, Math.round(alto * .7)); for (let i = 0; i < n; i++) pxFino(x + lado * i * .5, y - i * .5 + n * .25, .5, .5, L(T, 2, 8)); pano('naval', x + lado * .5, y, alto, z, lado, fase); }   // (el pico: la percha oblicua de donde cuelga)
/** EL BUQUE BLANCO (render/world.js `drawCascoDelBuque`): donde esta el palo de atras en la hoja de cada clase —en partes de la eslora, desde el medio, y del
 *  alto sobre el agua— y solo si es un HMS: los otros no eran de la Royal Navy. La proa mira a la izquierda. */
const PALO = { t42: [.165, .176], t21: [-.153, .325], cv: [.096, .290] };
export function banderaDelBlanco(nombre, clase, cx, aguaY, len, cabeceo) {
  const p = PALO[clase]; if (!p || !upgrade('elementos') || !nombre.startsWith('HMS ') || len < 60) return;
  const x = cx + p[0] * len, y = aguaY - p[1] * len + cabeceo * p[0] * len, alto = Math.max(1.5, len * .026);
  pxFino(x - .25, y - .5, .5, alto + 1, L(tonos(80), 1, 8)); banderaNaval(x, y, alto, 80, 1, 0);
}
