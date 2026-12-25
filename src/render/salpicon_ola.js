// EL SALPICON DE LA OLA EN LA PANTALLA (23/12/2026, el autor, de las olas: "y si pasas cerca que te salpique pantalla y demas"). Antes eran dos manchas
// borrosas y grises, siempre iguales, y solo rozando la cresta (render/salitre.js `salpicar`, que queda para sin UPGRADE). Ahora es agua, y depende de
// CUANTO TE ACERQUES: de lejos, unas gotas y el rocio que pasa; mas cerca, gotas gordas que corren con su cola; rozando, la lamina de agua que
// revienta contra el vidrio y se va deshaciendo hacia afuera. Del lado de la ola; una marejada entera, de los dos.
//
// SIGUE SIENDO DECORADO (16/12): el centro queda limpio, dura menos de un segundo y no toca nada del juego. El sonido lo pone game.js con lo que
// devuelve `tomaSalpicon` (render no importa systems).
import { ctx, W, H, SC, PZ } from './ctx.js';
import { obstacles } from '../core/world.js';
import { plane, S as S1 } from '../core/state.js';
import { TONOS } from './salpicadura.js';
import { clima } from './climas_nuevos.js';
import { upgrade } from '../core/upgrade.js';
import { pintaGota } from './lluvia_nueva.js';
import { tamanoGota, juntaGotas, tiembla } from './gotas_vidrio.js';
import { saltaOla, preparaCruce } from './cruce.js';

// (25/12, el autor: "la ola se deberia generar sobre la ola misma y sobre el avion"): el agua salta de la CRESTA y le pasa por encima al avion
// (render/cruce.js `saltaOla`); al vidrio llegan TARDE s despues unas pocas gotas, en los bordes. LAMINA en 9 = nunca (era 0.45)
const S = { TARDE: 0.2, POCAS: 0.35, LEJOS: 9, LADOS: [0, 5, 10, 16], MINIMO: 0.08, LAMINA: 9, VAR: 3, LIMPIO: [0.27, 0.27, 0.45] };   // LEJOS: a cuantos metros de la cresta deja de salpicar
const TAU = Math.PI * 2, AN = 132, AL = 84, G = Math.max(1, SC / 2);                          // la lamina horneada: px del mundo y puntos por px
const azar = (a, b) => a + Math.random() * (b - a);
const afuera = (x, y) => Math.hypot((x - W / 2) / (W * S.LIMPIO[0]), (y - H * S.LIMPIO[2]) / (H * S.LIMPIO[1]));
let clave = '', falta = 0, sonido = 0, ult = 0;
const hojas = [], laminas = [], gotas = [], rayas = [];

const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mz = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const sv = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** UNA LAMINA, horneada: el agua pego en (`ORX`, centro) y se abre en lenguas curvas, finas en el cuello y gordas en la punta, mas largas hacia afuera (la
 *  derecha), con gotas sueltas. `rota` = la misma un instante despues: los cuellos se cortaron y cada lengua quedo hecha gotas. Va de a FILAS por cuadro
 *  (generador): entera son ~20 ms, y serian cuadros perdidos justo cuando viene la ola. */
const ORX = 46, FILAS = 14;
function* hornea(n) {
  const v = n >> 1, rota = n & 1; let s = v * 977 + 13; const h = () => { s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5 | 0; return ((s ^ (s >>> 13)) >>> 0) / 4294967296; };
  const D = [], cy = AL / 2, bola = (x, y, r) => D.push([x, y, x, y, r, r]), N = 9;
  if (!rota) for (let i = 0; i < 6; i++) bola(ORX + (h() - 0.4) * 26, cy + (h() - 0.5) * 24, 7 + 6 * h());
  for (let i = 0; i < N; i++) {
    const a = (i + 0.7 * h()) / N * TAU, L = (15 + 15 * h()) + (22 + 26 * h()) * Math.max(0, Math.cos(a)), gira = (h() - 0.5) * 0.7, r = 2 + 3.6 * h(), pt = (q, g) => [ORX + Math.cos(a + g) * q, cy + Math.sin(a + g) * q * 0.68];
    const [mx, my] = pt(L * 0.55, 0), [fx, fy] = pt(L, gira);
    if (!rota) { D.push([ORX, cy, mx, my, 9 + 4 * h(), 1.4 + r * 0.4], [mx, my, fx, fy, 1.4 + r * 0.4, r * 0.85]); bola(fx, fy, r); }
    else { bola(...pt(L * 1.06, gira), r * 0.95); if (h() < 0.8) bola(...pt(L * (0.6 + 0.15 * h()), gira * 0.4), r * (0.35 + 0.4 * h())); if (h() < 0.6) bola(...pt(L * (0.3 + 0.15 * h()), 0), 1 + 2.4 * h()); }
    if (h() < 0.75) bola(...pt(L + r + 4 + 10 * h(), gira * 1.3), 0.6 + 1.5 * h() ** 2);
  }
  const w = Math.round(AN * G), al = Math.round(AL * G), campo = new Float32Array(w * al), K = 5;
  for (let y = 0; y < al; y++) { for (let x = 0; x < w; x++) {
    // los bordes ondulan: el agua no tiene lineas rectas
    const X0 = (x + 0.5) / G, Y0 = (y + 0.5) / G, X = X0 + Math.sin(Y0 * 0.19 + v * 2) * 1.6, Y = Y0 + Math.sin(X0 * 0.16 + v) * 1.8; let m = -99;
    for (const d of D) { const dx = d[2] - d[0], dy = d[3] - d[1], l2 = dx * dx + dy * dy, t = l2 ? Math.max(0, Math.min(1, ((X - d[0]) * dx + (Y - d[1]) * dy) / l2)) : 0, e = d[4] + (d[5] - d[4]) * t - Math.hypot(X - d[0] - dx * t, Y - d[1] - dy * t);
      const q = Math.max(0, K - Math.abs(e - m)) / K; m = Math.max(e, m) + q * q * K * 0.25; }                                                      // (union redonda: donde dos se tocan, se funden)
    campo[y * w + x] = m; } if (y % FILAS === FILAS - 1) yield null; }
  const c = clima(), cielo = mz([...c.ref.slice(6, 9)].map(q => q * 255), [255, 255, 255], 0.35), mar = [...c.cuerpo].map(q => Math.min(255, q * 520)), luz = mz(rgb(TONOS[0]), [255, 255, 255], 0.35);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = al; const g = cv.getContext('2d'), im = g.createImageData(w, al), F = (x, y) => campo[Math.max(0, Math.min(al - 1, y)) * w + Math.max(0, Math.min(w - 1, x))];
  for (let y = 0; y < al; y++) { for (let x = 0; x < w; x++) {
    const e = campo[y * w + x]; if (e <= 0) continue;
    // como las gotas del vidrio (render/lluvia_nueva.js): una lente, con el canto oscuro arriba, la luz juntada abajo y un brillo
    const nx = F(x + 1, y) - F(x - 1, y), ny = F(x, y + 1) - F(x, y - 1), n = Math.hypot(nx, ny) || 1, up = ny / n, iz = nx / n, canto = 1 - sv(0, 1.9, e), hondo = sv(1.5, 7, e);
    let k = mz(cielo, mar, 0.25 + 0.35 * hondo), a = 0.34 - 0.2 * hondo + 0.22 * canto;
    if (up > 0) { k = mz(k, [10, 18, 24], canto * up * 0.5); a += 0.18 * canto * up; } else { k = mz(k, luz, canto * -up * 0.95); a += 0.5 * canto * -up; }
    const br = sv(0.72, 0.95, up * 0.8 + iz * 0.6) * sv(0.7, 1.4, e) * (1 - sv(1.6, 2.6, e)); k = mz(k, [255, 255, 255], br); a += br * 0.75;
    const i = (y * w + x) * 4; im.data[i] = k[0]; im.data[i + 1] = k[1]; im.data[i + 2] = k[2]; im.data[i + 3] = 255 * Math.min(0.95, a) * Math.min(1, e * 1.6);
  } if (y % (FILAS * 4) === FILAS * 4 - 1) yield null; }
  g.putImageData(im, 0, 0); hojas[n] = cv;
}
// se hornean de a pedacitos apenas hay una ola en camino (nace a ~300 m): ninguna espera cuando llega
let horno = null;
function prepara() {
  const k = TONOS.join(); if (k !== clave) { clave = k; falta = S.VAR * 2; }                  // (cambio la luz: se rehacen, y mientras tanto quedan las de antes)
  if (!horno && falta > 0) horno = hornea(--falta);
  if (horno && horno.next().done) horno = null;
}

/** EN EL DESPEGUE (24/12): las laminas quedan hechas antes de llegar al mar, de a pedacitos igual que en vuelo. Los mismos colores: si la luz cambia, se rehacen solas. */
export function preparaSalpicon() { if (upgrade('lluvia')) prepara(); }

/** Cuanto se acerca la ola `o` de ese lado, 0..1: 1 = la cresta te roza. Arriba de la cresta cuenta la altura; en la brecha, lo lejos que quede la pared. */
function cerca(o, lado, bulto) {
  let m = 0;
  for (const l of S.LADOS) { const h = bulto(o, plane.x + lado * l, 0); if (h < 0.6) continue; m = Math.max(m, 1 - Math.hypot(Math.max(0, plane.y - h - 1), Math.max(0, l - 3)) / S.LEJOS); }
  return Math.min(1, m);
}
function salpica(lado, c) {
  if (c >= S.LAMINA) for (let i = c > 0.8 ? 2 : 1; i > 0; i--) {
    const y = H * azar(0.36, 0.7), x = W / 2 + lado * W * azar(0.37, 0.45);
    laminas.push({ x, y, an: Math.atan2(y - H * 0.5, (x - W / 2) * 1.2), v: Math.random() * S.VAR | 0, e: (0.55 + 0.6 * c) * azar(0.85, 1.1), t: -0.05 * (i - 1), d: 0.42 + 0.3 * c, da: lado });   // (`da`: a la izquierda va espejada, asi el brillo queda siempre arriba)
  }
  for (let i = Math.round((3 + 17 * c * c) * S.POCAS); i > 0; i--) {
    const a = azar(-0.95, 0.75), q = azar(1.05, 1.6), x = W / 2 + lado * Math.cos(a) * q * W * S.LIMPIO[0], y = H * S.LIMPIO[2] + Math.sin(a) * q * H * S.LIMPIO[1];
    gotas.push({ x, y, r: Math.min(5.5, tamanoGota(1, 1.5 + 1.3 * c)), co: azar(0.4, 1.5), v: azar(10, 60 + 120 * c), ac: azar(60, 260), t: -S.TARDE - Math.random() * 0.12, d: azar(0.45, 0.95), k: Math.random() * 3 | 0 });
  }
  for (let i = Math.round((8 + 30 * c) * S.POCAS); i > 0; i--) rayas.push({ a: lado > 0 ? azar(-0.9, 0.9) : Math.PI + azar(-0.9, 0.9), q: azar(1, 1.5), v: azar(1.6, 3.4), t: -S.TARDE - Math.random() * 0.16, d: azar(0.16, 0.34), l: azar(0.05, 0.16), k: Math.random() < 0.4 ? 0 : 1 });
}

/** Lo fuerte del ultimo salpicon (0 = ninguno), una sola vez: el que lo pide lo hace sonar. */
export function tomaSalpicon() { const s = sonido; sonido = 0; return s; }
export function salpiconSeco() { laminas.length = gotas.length = rayas.length = 0; sonido = 0; ult = 0; }
/** Mira si una ola esta cruzando al avion y dibuja lo que haya en el vidrio. `bulto(o, x, dz)` = la altura de la ola (render/salitre.js). */
export function drawSalpiconOla(luz, bulto) {
  let hay = false;
  for (const o of obstacles) {
    if (o.type !== 'ola') continue; hay = true;
    const antes = o.salpDz, dz = o.z - PZ; o.salpDz = dz;
    if (o.salpico || !(Math.abs(dz) <= 2 || (antes > 0 && dz < 0))) continue;   // (la cresta cruza entre dos cuadros: se mira el cruce)
    o.salpico = true; const rompe = o.breakT ? 1.2 : 1, i = Math.min(1, cerca(o, -1, bulto) * rompe), d = Math.min(1, cerca(o, 1, bulto) * rompe);
    for (const [lado, c] of [[-1, i], [1, d]]) if (c > S.MINIMO) {
      salpica(lado, c); let l0 = 0, q0 = 1e9;   // (el punto de la cresta mas cerca del avion, de ese lado)
      for (const l of [0, 1.5, 3, 5, 7.5, 10]) { const h = bulto(o, plane.x + lado * l, 0), q = Math.hypot(plane.y - h, l * 0.8); if (h > 0.6 && q < q0) { q0 = q; l0 = l; } }
      if (q0 < 1e9 && S1.state === 'play') saltaOla(lado, c, plane.x + lado * Math.max(0.6, l0), bulto(o, plane.x + lado * l0, 0));
    }
    sonido = Math.max(sonido, i, d);
  }
  if (hay) { prepara(); preparaCruce(); }
  const ya = performance.now() / 1000, dt = ult ? Math.min(0.05, ya - ult) : 0; ult = ya;
  if (!laminas.length && !gotas.length && !rayas.length) return;
  const cx = W / 2, cy = H * 0.5, sm = ctx.imageSmoothingEnabled; luz = Math.max(0.75, luz);
  ctx.save();
  // EL ROCIO que pasa: rayitas que salen del centro hacia afuera, y ya no estan. En TANDAS por brillo y color (una sola pasada cada una: de a
  // una eran ~70 trazos por cuadro)
  if (rayas.length) {
    const T = Array.from({ length: 6 }, () => new Path2D()), rx = W * S.LIMPIO[0], ry = H * S.LIMPIO[1];
    for (let i = rayas.length - 1; i >= 0; i--) {
      const r = rayas[i]; r.t += dt; if (r.t < 0) continue; if (r.t > r.d) { rayas.splice(i, 1); continue; }
      const q = r.q + r.v * r.t, q2 = q + r.l * (1 + q), c = Math.cos(r.a), s = Math.sin(r.a), b = Math.min(2, Math.sin(Math.PI * r.t / r.d) * 3 | 0), P = T[r.k * 3 + b];
      P.moveTo(cx + c * q * rx, cy + s * q * ry); P.lineTo(cx + c * q2 * rx, cy + s * q2 * ry);
    }
    ctx.lineCap = 'butt'; ctx.lineWidth = 0.6;
    T.forEach((P, n) => { ctx.globalAlpha = luz * 0.7 * ((n % 3) + 0.6) / 2.6; ctx.strokeStyle = TONOS[n / 3 | 0]; ctx.stroke(P); });
  }
  // LA LAMINA: pega y se abre en un instante, se estira hacia afuera y se rompe en hebras
  ctx.imageSmoothingEnabled = false;
  for (let i = laminas.length - 1; i >= 0; i--) {
    const l = laminas[i]; l.t += dt; if (l.t < 0) continue; const u = l.t / l.d; if (u >= 1) { laminas.splice(i, 1); continue; }
    const A = hojas[l.v * 2], B = hojas[l.v * 2 + 1]; if (!A || !B) continue;
    const ab = l.e * (0.45 + 0.55 * Math.min(1, l.t / 0.07)), la = ab * (1 + 0.35 * u), an = ab * (1 + 0.1 * u), sale = 34 * u * u, rot = sv(0.22, 0.42, u);
    ctx.save(); ctx.translate(l.x + Math.cos(l.an) * sale, l.y + Math.sin(l.an) * sale + 6 * u * u); ctx.rotate(l.an); ctx.scale(la, an * l.da);
    if (rot < 1) { ctx.globalAlpha = luz * (1 - rot); ctx.drawImage(A, -ORX, -AL / 2, AN, AL); }
    if (rot > 0) { ctx.globalAlpha = luz * rot * (1 - sv(0.6, 1, u)); ctx.drawImage(B, -ORX, -AL / 2, AN, AL); }
    ctx.restore();
  }
  // LAS GOTAS: pegan, y el aire las barre hacia los bordes con la cola cada vez mas larga
  ctx.imageSmoothingEnabled = true; juntaGotas(gotas);
  for (let i = gotas.length - 1; i >= 0; i--) {
    const g = gotas[i]; g.t += dt; if (g.t < 0) continue; const u = g.t / g.d, a = Math.atan2(g.y - cy, g.x - cx); g.v += g.ac * dt; g.x += Math.cos(a) * g.v * dt; g.y += Math.sin(a) * g.v * dt;
    if (u >= 1 || g.x < -12 || g.x > W + 12 || g.y < -12 || g.y > H + 12) { gotas.splice(i, 1); continue; }
    pintaGota(g.x, g.y, g.r * tiembla(g, dt) * (g.t < 0.08 ? 1.6 - 0.6 * g.t / 0.08 : 1 - 0.3 * u), a, Math.min(g.r * 14, g.v * 0.13) * g.co, luz * Math.min(1, (1 - u) * 2.2) * sv(0.9, 1.1, afuera(g.x, g.y)), g.k);
  }
  ctx.imageSmoothingEnabled = sm; ctx.globalAlpha = 1; ctx.restore();
}
