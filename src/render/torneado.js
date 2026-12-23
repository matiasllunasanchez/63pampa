// EL TORNO (22/12, UPGRADE): dibuja en pocos pixeles un cuerpo torneado con sus dos alas, en cualquier tamaño, rumbo y momento del aletazo.
// Las medidas estan en data/aves.js. Es solo cuenta (no toca la pantalla: se prueba en Node) y lo que devuelve se guarda en
// render/vida_nueva.js: no se dibuja dos veces la misma pose.
//
// Se calcula en grueso (`ss` muestras por pixel) y se promedia, con el borde duro. Un ala de canto mide menos de un pixel y desapareceria:
// por eso el borde de ataque se marca siempre, aunque la cuenta diga que no llega a taparlo.
export const POSES = 8, PLANEO = 8;   // ocho momentos del aletazo, y el ala quieta

let ZB = new Float32Array(0), MU = new Float32Array(0);   // los borradores: se reusan
const interp = (T, s, k) => { let i = 1; while (i < T.length - 1 && s > T[i][0]) i++; const a = T[i - 1], b = T[i], u = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))); return a[k] + (b[k] - a[k]) * u; };

/** Las dos alas como listas de estaciones ya dobladas: { s, del: [x,y,z], tras: [x,y,z] } del lado derecho. */
function ala(E, pose) {
  const quieta = pose === PLANEO || !E.bate; let a1, a2, fl = 0;
  if (quieta) [a1, a2] = E.planea || [.1, -.2];
  else { const p = pose / POSES * Math.PI * 2, [A, Bm, apoyo, rec] = E.bate, sube = Math.max(0, -Math.sin(p));   // de 0 a pi baja; de pi a 2 pi sube, con la mano recogida
    a1 = apoyo + A * Math.cos(p); a2 = Bm * Math.sin(p) * (sube ? 1.35 : 1); fl = rec * sube; }
  const s0 = E.ala[0][0], w = E.muneca, zw = interp(E.ala, w, 1) * .5 + interp(E.ala, w, 2) * .5, st = [];
  const xw = s0 + (w - s0) * Math.cos(a1), yw = (w - s0) * Math.sin(a1), c = Math.cos(a1 + a2), q = Math.sin(a1 + a2), cf = Math.cos(fl), sf = Math.sin(fl);
  const pto = (s, z) => { if (s <= w) return [s0 + (s - s0) * Math.cos(a1), (s - s0) * Math.sin(a1), z]; const d = s - w, h = z - zw, d2 = d * cf + h * sf; return [xw + d2 * c, yw + d2 * q, zw - d * sf + h * cf]; };
  const N = 9; for (let i = 0; i <= N; i++) { const s = s0 + (1 - s0) * i / N; st.push({ s, del: pto(s, interp(E.ala, s, 1)), tras: pto(s, interp(E.ala, s, 2)) }); }
  return st;
}

/** `n`: pixeles de punta a punta con el ala abierta. rumbo: 0 se aleja, 90° va a la derecha. cabeceo > 0: se la ve desde arriba. banqueo: el ladeo.
 *  luz: { s, l, f, a, haz, hazC, osc } (sombra, luz, filo y rebote de render/climas_nuevos.js, y cuanto aire). Devuelve { w, h, x, y, im, fi }: las
 *  dos imagenes RGBA (el dibujo y su borde de arriba) y donde cae el centro del cuerpo. */
export function tornea(E, n, pose, rumbo, cabeceo, banqueo, luz) {
  const cp = Math.cos(rumbo), sp = Math.sin(rumbo), ct = Math.cos(cabeceo), st = Math.sin(cabeceo), cb = Math.cos(banqueo), sb = Math.sin(banqueo), e = n / 2;
  const ve = p => { const x = p[0] * cb - p[1] * sb, y = p[0] * sb + p[1] * cb, X = x * cp + p[2] * sp, Z = x * sp - p[2] * cp; return [X * e, -(y * ct - Z * st) * e, (y * st + Z * ct) * e]; };
  const T = [];   // triangulos: tres puntos vistos, sus (s, c), la luz de cada punto y el color
  const tri = (a, b, c, uv, t, col) => T.push([a, b, c, uv, t, col]);
  // el cuerpo, de ocho caras
  const L = 8, an = Array.from({ length: L + 1 }, (_, i) => i / L * Math.PI * 2 + .39), C = E.cuerpo;
  for (let i = 0; i < C.length - 1; i++) { const A = C[i], D = C[i + 1];
    for (let j = 0; j < L; j++) { const q = [[A, an[j]], [A, an[j + 1]], [D, an[j]], [D, an[j + 1]]].map(([S, a]) => [ve([Math.cos(a) * S[1], Math.sin(a) * S[1] + S[2], S[0]]), .5 + .5 * Math.sin(a) * cb]);
      const abajo = Math.sin((an[j] + an[j + 1]) / 2) < -.15, col = E.panza && abajo && D[0] < .5 ? E.panza : D[3];
      tri(q[0][0], q[1][0], q[2][0], null, [q[0][1], q[1][1], q[2][1]], col); tri(q[1][0], q[2][0], q[3][0], null, [q[1][1], q[2][1], q[3][1]], col); } }
  const chapa = (a, b, c, col) => tri(ve(a), ve(b), ve(c), null, [.62, .62, .62], col);
  if (E.cola) { const [z0, z1, m] = E.cola, y = C[C.length - 1][2]; chapa([-.02, y, z0], [.02, y, z0], [m, y, z1], E.cCola); chapa([-.02, y, z0], [-m, y, z1], [m, y, z1], E.cCola); }
  if (E.deriva) { const [z0, z1, alto] = E.deriva; chapa([0, .05, z0], [0, .05, z1 + .06], [0, alto, z1 - .06], E.cCola); chapa([0, .05, z0], [0, alto, z1 - .06], [0, alto, z1 + .08], E.cCola); }
  // las alas: tiras de la raiz a la punta. La cara que se ve (la de arriba o la de abajo) sale de para donde mira
  const est = ala(E, pose), lineas = [];
  for (const m of [1, -1]) { const fl = p => [p[0] * m, p[1], p[2]]; lineas.push(est.map(q => ve(fl(q.del))));
    for (let i = 0; i < est.length - 1; i++) { const a = est[i], b = est[i + 1], A = ve(fl(a.del)), B = ve(fl(a.tras)), D = ve(fl(b.del)), F = ve(fl(b.tras));
      const nx = -(b.del[1] - a.del[1]) * m, ny = Math.abs(b.del[0] - a.del[0]) + 1e-6, nn = Math.hypot(nx, ny), arriba = (nx * sb + ny * cb) / nn;   // la normal de la cara de arriba, en el mundo
      const cara = ((D[0] - A[0]) * (B[1] - A[1]) - (D[1] - A[1]) * (B[0] - A[0])) * m > 0 ? 1 : 0, t = cara ? .5 + .5 * arriba : Math.max(.10, .42 - .42 * arriba), col = cara ? E.arriba : E.abajo;
      tri(A, B, D, [a.s, 0, a.s, 1, b.s, 0], [t, t, t], col); tri(B, D, F, [a.s, 1, b.s, 0, b.s, 1], [t, t, t], col); } }
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const t of T) for (let i = 0; i < 3; i++) { const p = t[i]; if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  const X0 = Math.floor(x0) - 1, Y0 = Math.floor(y0) - 2, w = Math.ceil(x1) + 2 - X0, h = Math.ceil(y1) + 2 - Y0, ss = n < 26 ? 4 : n < 64 ? 3 : 2, ww = w * ss, hh = h * ss;
  const nn_ = ww * hh; if (ZB.length < nn_) { ZB = new Float32Array(nn_ * 2); MU = new Float32Array(nn_ * 8); } const zb = ZB, mu = MU; zb.fill(-1e9, 0, nn_);
  for (const [a, b, c, uv, t, col] of T) {
    const ax = (a[0] - X0) * ss, ay = (a[1] - Y0) * ss, bx = (b[0] - X0) * ss, by = (b[1] - Y0) * ss, cx = (c[0] - X0) * ss, cy = (c[1] - Y0) * ss, D = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(D) < 1e-6) continue;
    const i0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), i1 = Math.min(ww - 1, Math.ceil(Math.max(ax, bx, cx))), j0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), j1 = Math.min(hh - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = i + .5, Y = j + .5, v = ((X - ax) * (cy - ay) - (Y - ay) * (cx - ax)) / D, u = ((bx - ax) * (Y - ay) - (by - ay) * (X - ax)) / D, k = 1 - u - v; if (u < -1e-4 || v < -1e-4 || k < -1e-4) continue;
      const z = a[2] * k + b[2] * v + c[2] * u, q = j * ww + i; if (z <= zb[q]) continue; zb[q] = z;
      const c3 = uv ? col(uv[0] * k + uv[2] * v + uv[4] * u, uv[1] * k + uv[3] * v + uv[5] * u) : col, o = q * 4; mu[o] = c3[0]; mu[o + 1] = c3[1]; mu[o + 2] = c3[2]; mu[o + 3] = t[0] * k + t[1] * v + t[2] * u; } }
  // al pixel, con el borde duro
  const P = new Float32Array(w * h * 4), hay = new Uint8Array(w * h), min = ss * ss * .34;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let R = 0, G = 0, B = 0, t = 0, N = 0; for (let b = 0; b < ss; b++) for (let a = 0; a < ss; a++) { const q = (j * ss + b) * ww + i * ss + a; if (zb[q] < -1e8) continue; const o = q * 4; R += mu[o]; G += mu[o + 1]; B += mu[o + 2]; t += mu[o + 3]; N++; }
    if (N < min) continue; const o = (j * w + i) * 4; P[o] = R / N; P[o + 1] = G / N; P[o + 2] = B / N; P[o + 3] = t / N; hay[j * w + i] = 1; }
  if (n < 70 && !E.fijo) for (const l of lineas) for (let i = 0; i < l.length - 1; i++) { const a = l[i], b = l[i + 1], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 2)), s = E.ala[0][0] + (1 - E.ala[0][0]) * i / (l.length - 1), col = E.arriba(s, .1);
    for (let k = 0; k <= m; k++) { const X = Math.floor(a[0] + (b[0] - a[0]) * k / m - X0), Y = Math.floor(a[1] + (b[1] - a[1]) * k / m - Y0), q = Y * w + X; if (X < 0 || Y < 0 || X >= w || Y >= h || hay[q]) continue; hay[q] = 1; P.set([col[0], col[1], col[2], .5], q * 4); } }
  const im = new Uint8ClampedArray(w * h * 4), fi = new Uint8ClampedArray(w * h * 4), { s: Ls, l: Ll, f: F, a: ag, haz, hazC, osc, pleno } = luz;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = j * w + i; if (!hay[q]) continue; const o = q * 4, ar = !hay[q - w], ab = !hay[q + w], t = Math.round(P[o + 3] * 6) / 6, l = P[o] * .3 + P[o + 1] * .59 + P[o + 2] * .11, filo = ar ? F[3] * (ab ? .10 : l < 90 && !pleno ? Math.min(.80, .30 + n / 130) : .80) : 0;   // (el borde de arriba toma el sol; en lo oscuro y chico, menos: si no, el pajaro negro salia claro. Sin sol a la vista —`pleno`—, entero: es lo que lo separa del fondo)
    for (let m = 0; m < 3; m++) { let z = (P[o + m] * .88 + l * .12) * osc; z *= Ls[m] + (Ll[m] - Ls[m]) * t; if (t < .34) z += (ag[m] * 255 - z) * .22; z += (F[m] * 255 - z) * filo; z += (hazC[m] * 255 - z) * haz; im[o + m] = z; fi[o + m] = 255; }
    im[o + 3] = 255; fi[o + 3] = ar ? 255 : 0; }
  return { w, h, x: -X0, y: -Y0, im, fi };
}
