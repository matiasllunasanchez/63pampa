// EL AGUA CON EL PODER RASANTE (23/12, UPGRADE, pieza `mar`; el autor: "no esta tan bien hecho el efecto de agua saliendo por los costados en
// rasante, tiene que estar alineado y en el sentido que esta la camara… deberia estar saliendo un monton de agua… esta yendo SUPER CERCA").
// SOLO DIBUJO.
//
// Con el poder el avion se dibuja a 45 grados y al doble; la rociada de siempre (render/salpicadura.js) sale en la perspectiva de la vista de
// atras y a esa escala, asi que caia derecho y era poca. Esta usa los EJES DE ESE DIBUJO, apoyados en el agua debajo del avion:
//   · ATRAS: para donde se va la estela (sale de la camara, a medias con el largo del avion en la hoja);
//   · COSTADO: el ala de este lado viene hacia la camara (derecha y abajo), la otra se va (izquierda y arriba).
// Cada cortina nace a lo largo del casco, sube, se abre un poco y cae atras. Va ANTES del avion: el agua nunca lo tapa.
import { ctx, PZ, SC } from './ctx.js';
import { proj } from '../core/fx.js';
import { run } from '../core/run.js';
import { agua } from './mar_nuevo.js';
import { TONOS } from './salpicadura.js';

export const RAS_AGUA = { LLENA: 3, NADA: 7.5, N: 1150, LARGO: 125, ALTO: 30, ABRE: 0.17, HOJA: [-0.95, 0.3], COSTADO: [0.86, 0.36], CASCO: 34, MEDIO: 11, BRUMA: 60, PUNTA: 7, CERCA: 1.25 };   // CERCA: cuanto mas lleva el lado que da a la camara (contra el mar oscuro se perdia)
const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
let nubes = null, tonoN = '';
// la bruma: una nube blanda del color de la espuma de este clima
function nube() {
  if (nubes && tonoN === TONOS[1]) return nubes; tonoN = TONOS[1];
  nubes = document.createElement('canvas'); nubes.width = nubes.height = 32; const g = nubes.getContext('2d');
  for (let i = 0; i < 260; i++) { const a = h1(i, 1) * 6.283, d = 15 * Math.pow(h1(i, 2), 0.8); g.globalAlpha = 0.75 * (1 - d / 15) + 0.06; g.fillStyle = TONOS[i % 4 ? (i & 1) : 2]; g.fillRect(16 + Math.cos(a) * d, 16 + Math.sin(a) * d, 1.5, 1.5); }
  return nubes;
}
/** `x`, `zP`: el avion; `alto`: sobre el agua (m); `u`: tamaño del dibujo (1 = el del poder); `giro`: el ala, en pantalla (rad). */
export function rociadaRas(x, zP, alto, { u = 1, turbo = 1, giro = 0, fuerza = 1, puntas = null, base = null } = {}) {
  const C = RAS_AGUA, f0 = Math.max(0, Math.min(1, (C.NADA - alto) / (C.NADA - C.LLENA))) * fuerza; if (f0 <= 0.03) return;
  const T = run.t, G = proj(x, 0, zP), A = proj(x, 0, Math.max(5, zP - 5)); let wx = A.x - G.x, wy = A.y - G.y; const wl = Math.hypot(wx, wy) || 1;
  let ax = wx / wl + C.HOJA[0], ay = wy / wl + C.HOJA[1]; const al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al;
  const [sx, sy] = C.COSTADO, kL = Math.max(0.5, Math.min(1.5, agua.largo / 10.5)), kA = Math.max(0.6, Math.min(1.4, agua.alto / 1.6)) * turbo;
  const L0 = C.LARGO * u * kL; ctx.save(); ctx.lineCap = 'butt';
  // donde quedan las puntas del ala sobre el agua, en los ejes del mar: la cortina del ala que baja se corre hacia ella
  const m = puntas && base ? ctx.getTransform().invertSelf().multiplySelf(base) : null, PT = m ? puntas.map(p => m.transformPoint(new DOMPoint(p[0], p[1]))) : [];
  const baja = PT.length ? (PT[0].y > PT[1].y ? PT[0] : PT[1]) : null, inc = Math.min(1, Math.abs(Math.sin(giro)) * 1.6);
  for (const lado of [-1, 1]) {
    // (la punta de abajo casi roza: ese lado levanta mas. 23/12: la de abajo es SIEMPRE la que da a la camara, para los dos lados que se incline;
    // inclinado a la izquierda se tomaba la otra, y de este lado quedaba una rayita)
    const f = f0 * (lado > 0 ? C.CERCA + (1.45 - C.CERCA) * inc : 1 - 0.25 * inc), L = C.LARGO * u * kL, H = C.ALTO * u * kA * (0.45 + 0.55 * f) * (lado < 0 ? 0.85 : 1) * (1 - 0.3 * inc);
    const corre = baja && lado > 0 ? inc * (baja.x < G.x ? 1 : 0.55) : 0, ox = G.x + (corre ? (baja.x - G.x) * corre : 0), oy = G.y + (corre ? (baja.y - G.y) * corre : 0);
    // un punto de la cortina: `c` = donde del casco nacio (0 cola, 1 trompa), `e` = su edad 0..1, `r`,`q` = su azar
    const donde = (c, e, r, q) => {
      const at = L * e * (0.7 + 0.5 * q) - C.CASCO * u * (c - 0.35), ab = (C.MEDIO * (0.55 + 0.6 * r) + L * C.ABRE * e * (0.55 + 0.9 * r)) * u * lado, cerca = 1 + 0.45 * e;
      const h = 4 * e * (1 - e) * H * (0.3 + 0.95 * q) * (1.15 - 0.5 * r);
      return [ox + (ax * at + sx * ab) * cerca, oy + (ay * at + sy * ab) * cerca - h * cerca];
    };
    // LA BRUMA del cuerpo de la cortina
    const nb = nube(); ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < C.BRUMA; i++) { const s = i * 5 + (lado > 0 ? 900 : 0), v = T * (2.2 + 0.6 * h1(s, 1)) + h1(s, 2), e = v - Math.floor(v), n = Math.floor(v), [px, py] = donde(h1(s, n + 3), e * 0.9, h1(s, n + 4), 0.35 + 0.4 * h1(s, n + 5)), d = (9 + 19 * e) * u;
      ctx.globalAlpha = Math.min(1, f) * (lado > 0 ? 0.85 : 0.6) * Math.min(1, e * 6) * (1 - e); ctx.drawImage(nb, px - d / 2, py - d * 0.36, d, d * 0.72); }
    // LAS GOTAS, cada una una rayita en el sentido en que va: por tono, de la sombra a la luz
    const N = Math.round(C.N * f * (0.75 + 0.25 * kL) * (0.8 + 0.2 * turbo));
    for (let tono = 2; tono >= 0; tono--) for (let viejo = 1; viejo >= 0; viejo--) {
      ctx.strokeStyle = TONOS[lado > 0 ? tono >> 1 : tono]; ctx.globalAlpha = viejo ? (lado > 0 ? 0.68 : 0.5) : 0.92; ctx.lineWidth = Math.max(1 / SC, (tono ? 0.42 : 0.6) * Math.sqrt(u)); ctx.beginPath();
      for (let i = tono; i < N; i += 3) { const s = i * 3 + (lado > 0 ? 5000 : 0), v = T * (2 + 1.1 * h1(s, 1)) + h1(s, 2), e = v - Math.floor(v); if ((e > 0.6) !== !!viejo) continue; const n = Math.floor(v);
        if (h1(s, n + 9) < (e - 0.55) * 1.7) continue;                          // atras se va raleando
        const c = h1(s, n + 3), r = h1(s, n + 4), q = h1(s, n + 5), [x1, y1] = donde(c, e, r, q), [x0, y0] = donde(c, Math.max(0, e - 0.009 - 0.009 * q), r, q);
        ctx.moveTo(x0, y0); ctx.lineTo(x1 + 0.3, y1); }
      ctx.stroke(); }
  }
  // EL AGUA HERVIDA debajo de la panza, en el eje
  for (let i = 0, n = Math.round(90 * f0); i < n; i++) { const v = T * 3 + h1(i, 1), e = v - Math.floor(v), k = Math.floor(v), at = (e * 80 - 24) * u, ab = (h1(i, k) + h1(i + 70, k) - 1) * (10 + 10 * e) * u;
    ctx.globalAlpha = 0.8 * f0 * (1 - e); ctx.fillStyle = TONOS[i % 3]; const w = (i % 4 ? 0.5 : 1); ctx.fillRect(G.x + ax * at + sx * ab, G.y + ay * at + sy * ab - h1(i, k + 2) * 2, w * 2, w); }
  // LA PUNTA DEL ALA que toca (el autor: "el ala tambien si toca el agua, misma linea al mismo sentido pero mas fina"): un surco fino hacia atras,
  // con sus gotas. Toca si la punta dibujada queda a menos de PUNTA pixeles del agua que tiene abajo
  if (m) {
    for (let j = 0; j < 2; j++) { const P = PT[j], t = (P.x - G.x) / sx, wy2 = G.y + sy * t, roce = Math.max(0, Math.min(1, (C.PUNTA * u - (wy2 - P.y)) / (3 * u))) * Math.min(1, f0 * 1.5); if (roce < 0.03) continue;
      const y0 = Math.max(P.y, Math.min(wy2, P.y + 3 * u)), Lp = L0 * 1.15;
      for (const [w0, w1, tono, al2] of [[0.7, 4.2, 1, 0.3], [0.5, 1.7, 0, 0.8]]) for (let q = 0; q < 6; q++) { const a = q / 6, b = (q + 1) / 6, wa = (w0 + (w1 - w0) * a) * u / 2, wb = (w0 + (w1 - w0) * b) * u / 2;   // el surco: se ensancha y se deshace
        ctx.globalAlpha = roce * al2 * (1 - a) * (1 - a * 0.5); ctx.fillStyle = TONOS[tono]; ctx.beginPath(); ctx.moveTo(P.x + ax * Lp * a, y0 + ay * Lp * a - wa); ctx.lineTo(P.x + ax * Lp * b, y0 + ay * Lp * b - wb); ctx.lineTo(P.x + ax * Lp * b, y0 + ay * Lp * b + wb); ctx.lineTo(P.x + ax * Lp * a, y0 + ay * Lp * a + wa); ctx.fill(); }
      for (let i = 0, n = Math.round(150 * roce); i < n; i++) { const s = i + j * 700, v = T * (2.4 + h1(s, 1)) + h1(s, 2), e = v - Math.floor(v), k = Math.floor(v), q = h1(s, k + 3), r = h1(s, k + 4) - 0.5, at = Lp * e * (0.6 + 0.5 * q);
        ctx.globalAlpha = roce * (1 - e) * 0.95; ctx.fillStyle = TONOS[i % 3]; const w = i % 5 ? 0.5 : 1; ctx.fillRect(P.x + ax * at + r * (1 + 5 * e) * u, y0 + ay * at - 4 * e * (1 - e) * 11 * q * u * turbo + r * 2 * e, w * 1.7, w); } } }
  ctx.restore(); ctx.globalAlpha = 1;
}
