// LA EYECCION NUEVA (23/12, UPGRADE, pieza `fuego`; el autor: "mejora la parte visual de la eyeccion, el piloto eyectandose con el paracaidas y todo…
// pero qe tenga sombras, reflejos y todo lo qe corresponda"). SOLO DIBUJO: cuando sale, por donde va y cuanto dura los sigue diciendo core/fx.js.
//   1. EL COHETE       el asiento sale con el piloto, volcandose; vuela la cabina y queda el humo por donde subio
//   2. SE ABRE         se separa del asiento, la tela sale en tira, se llena de a poco y da el tiron
//   3. BAJA            se hamaca, la tela respira y deja pasar el sol; el bolso de supervivencia cuelga abajo
//   4. TOCA            queda flotando con el chaleco inflado (o de pie, en tierra) y la tela se desarma atras
// La hoja (tools/blender/eyeccion_fina.py) no trae color ni luz: la normal, el material y los rincones de cada punto. Aca se pinta segun el bando y se
// ilumina con el clima al armar cada copia, ya girada: asi la luz no gira con el paracaidas.
import { upgrade } from '../core/upgrade.js';
import { run } from '../core/run.js';
import { proj } from '../core/fx.js';
import { esTierraEn, alturaSuelo } from '../core/geografia.js';
import { EYEC_ASIENTO_T as ASI } from '../data/despiece.js';
import { PUNTOS } from '../data/eyeccion_puntos.js';
import { ctx } from './ctx.js';
import { clima } from './climas_nuevos.js';
import { solAhora } from './mar_nuevo.js';
import { ilumina, fuego } from './luz_elementos.js';
import { aguaDelBicho } from './elementos_nuevos.js';
import { copo } from './explosion_nueva.js';
import { halo, TUYA } from './fuego_nuevo.js';
import { sombra } from './municion_nueva.js';

const PM = 36, TW = 216, TH = 150, PW = 108, PH = 137, ANCHO = TW * 8;
const RESPIRA = 6, CAE = 10, AGUA = 7, RODILLA = 9, PARADO = 10, SENTADO = 11, VACIO = 16, BOLSO = 28, CABINA = 29;   // los cuadros (la tela y las figuras se cuentan aparte)
const CADERA = [...Array(7).fill(.05), .25, .25, .35, .25, ...Array(17).fill(.30), 0, 0, 0, 0];   // a que altura mira cada cuadro de la figura, m sobre la cadera
const M_POR_U = 1.13;            // un metro del modelo, en unidades del mundo: la tela mide lo mismo que la de siempre
const HAMACA = .15, ABRE = .62;  // rad que se hamaca · s que tarda en llenarse
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// la pintura: traje, pantalon, chaleco, casco, visor, mascara, piel, negro, gajo, gajo, chapa, chapa, manija, cincha, bolso
const COMUN = ['#8a9094', '#a3a9a9', '#e8c42a', '#5a5846', '#5d6640'];
const PINTURA = [['#6a7050', '#747c58', '#dc8a26', '#ece9df', '#20282c', '#4c514e', '#c0936a', '#282723', '#e0602a', '#efe9da', ...COMUN], ['#6c7668', '#78836f', '#4a5640', '#a6aba2', '#20282c', '#4a4f4c', '#c79a78', '#282723', '#74805c', '#d6cca8', ...COMUN]].map(p => p.map(hex));
const TELA = i => i === 9 || i === 10, LUSTRE = { 4: .5, 5: .9, 11: .30, 12: .34 };

const hoja = new Image(); hoja.src = '../assets/world/enemies/eyectado_up.png';
let datos = null; const CACHE = new Map(), TOPE = 160;
export const medida = { armadas: 0, ms: 0, peor: 0 };
export function eyeccionNueva() {
  if (!upgrade('fuego')) return false; if (datos) return true; if (!hoja.complete || !hoja.naturalWidth) return false;
  const c = document.createElement('canvas'); c.width = hoja.naturalWidth; c.height = hoja.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(hoja, 0, 0);
  datos = g.getImageData(0, 0, c.width, c.height).data; return true;
}
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.src = 'eyectado'; return [c, c.getContext('2d')]; };   // (`src`: por ese nombre lo cuenta tools/fixture_eyeccion.js)
const lim = v => (v < 0 ? 0 : v > 255 ? 255 : v), esc = (v, n) => Math.round(v * n) / n;

/** La copia de un cuadro, girada `a` y a `n` octavos de octava por debajo de 36 px por metro, con la luz de ahora. El giro es alrededor de (ax, ay), en px
 *  de la celda. Devuelve lo que pide `ilumina` mas `ox`, `oy`: donde cayo ese punto en la copia, y `q`: sus pixeles por metro. */
function copia(tela, idx, a, flip, n, bando, ax, ay) {
  const C = clima(), ka = Math.round(a / .035), id = (tela ? 't' : 'p') + idx + '|' + ka + (flip ? 'f' : '') + '|' + n + '|' + bando + '|' + C.nombre + (C.mezcla < 1 ? (C.mezcla * 6 | 0) : '');
  let r = CACHE.get(id); if (r) { CACHE.delete(id); CACHE.set(id, r); return r; }
  const t0 = performance.now(); a = ka * .035; const cw = tela ? TW : PW, ch = tela ? TH : PH, X0 = tela ? idx % 8 * TW : idx % 16 * PW, Y0 = tela ? (idx >> 3) * TH : TH * 2 + (idx >> 4) * PH;
  const f = 2 ** (-n / 8), q = PM * f, co = Math.cos(a), si = Math.sin(a), pts = [[0, 0], [cw, 0], [0, ch], [cw, ch]].map(([x, y]) => { const u = (flip ? ax - x : x - ax) * f, v = (y - ay) * f; return [u * co - v * si, u * si + v * co]; });
  const x0 = Math.floor(Math.min(...pts.map(p => p[0]))) - 1, y0 = Math.floor(Math.min(...pts.map(p => p[1]))) - 1, w = Math.ceil(Math.max(...pts.map(p => p[0]))) + 1 - x0, h = Math.ceil(Math.max(...pts.map(p => p[1]))) + 1 - y0;
  const [c, x] = lienzo(w, h), [c2, x2] = lienzo(w, h), D = x.createImageData(w, h), d = D.data, E = x2.createImageData(w, h), que = new Uint8Array(w * h), nor = new Float32Array(w * h * 3), lista = [], N = f > .8 ? 1 : f > .4 ? 2 : 3, voto = new Uint8Array(16);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let hay = 0, sx = 0, sy = 0, so = 0; voto.fill(0);
    for (let b = 0; b < N; b++) for (let e = 0; e < N; e++) { const u = i + x0 + (e + .5) / N, v = j + y0 + (b + .5) / N; let px = (u * co + v * si) / f, py = (v * co - u * si) / f; px = Math.floor(ax + (flip ? -px : px)); py = Math.floor(ay + py);
      if (px < 0 || py < 0 || px >= cw || py >= ch) continue; const p = ((Y0 + py) * ANCHO + X0 + px) * 4; if (datos[p + 3] < 128) continue; hay++; voto[datos[p + 2] >> 4]++; const nx = (datos[p] / 127.5 - 1) * (flip ? -1 : 1), ny = datos[p + 1] / 127.5 - 1; sx += nx * co + ny * si; sy += ny * co - nx * si; so += (datos[p + 2] & 15) / 15; }
    if (hay < N * N * .42) continue; const p = j * w + i; let m = 1; for (let e = 2; e < 16; e++) if (voto[e] > voto[m]) m = e; que[p] = m; nor[p * 3] = sx / hay; nor[p * 3 + 1] = sy / hay; nor[p * 3 + 2] = so / hay; }
  // LA LUZ. El sol va siempre adelante: el costado que se ve esta a contraluz, el lomo se enciende y la tela lo deja pasar
  const S = C.elS, L = C.elL, F = C.elF, A = C.elA, sol = C.astro ? C.sol : 0; let ya = h, yb = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = j * w + i, m = que[p]; if (!m) continue; if (j < ya) ya = j; if (j > yb) yb = j;
    const nx = nor[p * 3], ny = nor[p * 3 + 1], oc = nor[p * 3 + 2], nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), col = PINTURA[bando][m - 1], z = p * 4, tl = TELA(m), arriba = j === 0 || !que[p - w], hondo = tl && oc < .47;
    let t = .30 + .30 * ny + .42 * Math.max(0, ny * .80 + nz * (.10 + .30 * C.dia) + .06) * (.6 + .4 * (sol || C.dia)); t *= tl ? .62 + .38 * Math.min(1, oc * 1.25) : .40 + .60 * oc; if (hondo) t = .16 + .20 * oc;
    t = esc(Math.max(0, Math.min(1, t)), 9);
    // A TRAVES DE LA TELA: el costado de alla la recibe de lleno (es el adentro que se ve por la boca); el de aca, ya filtrada por las dos caras
    const pasa = tl && sol ? esc(sol * (hondo ? .62 : .20 + .20 * nz * (1 - Math.max(0, ny))), 10) : 0, reb = ny < -.1 ? Math.min(.30, (-ny - .1) * .45) : 0;
    const lus = LUSTRE[m] ? Math.max(0, ny * .74 + nz * .60 + nx * (flip ? -.2 : .2)) ** (m === 5 ? 60 : 34) * LUSTRE[m] : 0, filo = arriba && m !== 8 ? F[3] * (sol || !C.astro ? .80 : .5) * (tl ? .8 : m === 4 ? .62 : .34) : 0;
    for (let e = 0; e < 3; e++) { let v = col[e] * (S[e] + (L[e] - S[e]) * t); v += (col[e] * (.35 + .65 * col[e] / 255) * L[e] * 1.18 - v) * pasa; v += (A[e] * 255 - v) * reb; v += (255 * Math.min(1, F[e] * 1.05) - v) * Math.min(1, Math.max(esc(lus, 4), filo)); d[z + e] = lim(v); }
    d[z + 3] = 255; if (arriba) { E.data[z] = E.data[z + 1] = E.data[z + 2] = E.data[z + 3] = 255; lista.push(i, j); } }
  x.putImageData(D, 0, 0); x2.putImageData(E, 0, 0); r = { im: c, filo: c2, lista, w, h, y0: Math.min(ya, yb), y1: yb, ox: -x0, oy: -y0, q };
  CACHE.set(id, r); if (CACHE.size > TOPE) CACHE.delete(CACHE.keys().next().value); const ms = performance.now() - t0; medida.armadas++; medida.ms += ms; if (ms > medida.peor) medida.peor = ms; return r;
}
const paso = e => Math.max(0, Math.min(34, Math.round(-8 * Math.log2(Math.max(1e-3, e * 2 / PM)))));   // un pixel de la copia = medio del lienzo, como el mar
/** Un cuadro con ese punto (ax, ay de la celda) en (x, y), a `e` px por metro. Le suma la luz que se mueve: el sol, sus destellos, los rayos y los fuegos. */
function pone(tela, idx, x, y, e, a, flip, bando, ax, ay, k, luz = 1) {
  const r = copia(tela, idx, a, flip, paso(e), bando, ax, ay), g = e / r.q, izq = -r.ox * g, top = y - r.oy * g, W = r.w * g, H = r.h * g;
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(x, 0); ctx.drawImage(r.im, izq, top, W, H); if (luz) ilumina(ctx, tela ? 'paracaidas' : 'eyectado', r, izq, top, W, H, x, false, k, clima()); ctx.restore();
  return { r, izq: x + izq, top, W, H };
}
const figura = (idx, x, y, e, a, flip, bando, k, luz) => pone(false, idx, x, y, e, a, flip, bando, PW / 2, PH / 2 + CADERA[idx] * PM, k, luz);
const pt = (r, x, y, w = .5, h = .5) => r.rect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, w, h);
/** Una linea de pixeles finos. */
function hilo(x0, y0, x1, y1, comba = 0) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2)); for (let i = 0; i <= n; i++) { const u = i / n; pt(ctx, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + comba * 4 * u * (1 - u)); } }
const rgb = c => `rgb(${c.map(v => Math.round(lim(v))).join(',')})`;
function cuerdas(P, x, y, e, a, hombros, comba, k) {
  const C = clima(), co = Math.cos(a), si = Math.sin(a), g = e / PM, [ax, ay] = P[28], al = ctx.globalAlpha, cada = k < 3 ? 4 : 2;
  for (const atras of [true, false]) { ctx.beginPath(); ctx.globalAlpha = al * (atras ? .45 : .85) * Math.min(1, .35 + k / 9); ctx.fillStyle = rgb([0, 1, 2].map(i => 220 * (C.elS[i] + (C.elL[i] - C.elS[i]) * (atras ? .35 : .75))));
    for (let i = 0; i < 28; i += cada) { if (i < 14 !== atras) continue; const u = (P[i][0] - ax) * g, v = (P[i][1] - ay) * g, h = hombros[u > 0 ? 1 : 0]; hilo(x + u * co - v * si, y + u * si + v * co, h[0], h[1], comba * (.6 + (i * 7 % 5) * .2)); }
    ctx.fill(); }
  ctx.globalAlpha = al;
}
/** EL REFLEJO en el agua: la copia dada vuelta, en rayas que el mar corre de costado y apaga. `yr`: donde cae, en pantalla, el punto (ox, oy) de la copia. */
function reflejo(q, x, yr, y, a) {
  const { r, W, H } = q, al = ctx.globalAlpha, g = H / r.h, t = run.t * 5, n = Math.ceil(r.h / 2); ctx.imageSmoothingEnabled = false;
  // (en manchitas que se juntan y se separan, no en renglones enteros: parecian una persiana)
  const P = 9, m = Math.ceil(r.w / P);
  for (let i = r.y0 >> 1; i < n; i++) { const Y = yr + (r.oy - i * 2) * g, corre = Math.sin(i * .9 + t) * 1.6; if (Y < y) continue;
    for (let j = 0; j < m; j++) { const v = Math.sin(i * 1.7 + j * .9 + t) + Math.sin(i * .77 - j * 1.6 - t * .7) + Math.sin(j * 2.3 + i * .31 + t * .4) * .6; if (v < .1) continue; ctx.globalAlpha = al * a * Math.min(1, .45 + v * .5);
      const w = Math.min(P, r.w - j * P); ctx.drawImage(r.im, j * P, i * 2, w, 1, q.izq + j * P * g + corre, Y, w * W / r.w, Math.max(.5, g)); } }
  ctx.globalAlpha = al;
}

/** EL HUMO del cohete: queda en el mundo, por donde paso el asiento, y se abre. */
function estela(o, t, x, y, z) {
  const h = o._hum || (o._hum = []), wz = run.dist + z, u = h[h.length - 1], al = ctx.globalAlpha, L = u ? Math.hypot(u.x - x, u.y - y, (u.wz - wz) * .6) : 1;
  if (t < .42 && L > .4) { const n = u ? Math.min(5, Math.ceil(L / .5)) : 1; for (let i = 1; i <= n; i++) { const v = i / n, m = (a, b) => (u ? a + (b - a) * v : b); h.push({ x: m(u && u.x, x), y: m(u && u.y, y), wz: m(u && u.wz, wz), t: m(u && u.t, t), s: h.length * 37 + 5 }); } }
  for (const p of h) { const e = t - p.t, zz = p.wz - run.dist, v = 1 - e / 1.5; if (v <= 0 || zz < 4) continue; const s = proj(p.x, p.y + e * .5, zz); copo(s.x, s.y, s.k * (.62 + 1.7 * e), e, p.s, al * .5 * v * Math.min(1, (zz - 4) / 6), e < .07); }
  ctx.globalAlpha = al;
}
/** LA CABINA que salta antes que el asiento: se va para atras, dando vueltas. */
function cabina(o, t, s, e, k, bando) {
  if (!o.arg || t > .95) return; const l = (o.vx || 0) > 0 ? -1 : 1, al = ctx.globalAlpha; ctx.globalAlpha = al * Math.min(1, 4 * (.95 - t));
  figura(CABINA + Math.floor(t * 9) % 3, s.x + l * e * (.4 + 5.2 * t), s.y - e * (1.0 + 4.2 * t - 6.5 * t * t), e * 1.05, l * t * 7, false, bando, k); ctx.globalAlpha = al;
}

/** El que se eyecta (`o.paraca`: core/fx.js). false = se dibuja como siempre. Con la transformacion de la pantalla, no la del pedazo. */
export function dibujaEyectado(o) {
  if (!eyeccionNueva()) return false;
  const s = proj(o.x, o.y, o.z), k = Math.min(s.k, 80 / 5.8), e = k * M_POR_U, t = o.chunkT || 0, bando = o.arg ? 0 : 1, al = ctx.globalAlpha, fase = (o.ph || 0) + o.x, wz = run.dist + o.z;
  if (s.k < 1e-3) return true; const tierra = esTierraEn(o.x, wz), suelo = tierra ? alturaSuelo(o.x, wz) : 0, alto = Math.max(0, o.y - suelo), pie = proj(o.x, suelo, o.z), C = clima(), sol = C.astro ? solAhora.f : 0, toco = o.toco !== undefined;
  // LA SOMBRA: con el sol adelante cae hacia aca, mas lejos cuanto mas alto esta
  const inf = t < ASI ? .28 : Math.min(1, .28 + (t - ASI) / ABRE), zs = Math.max(5, o.z - (sol > .05 ? alto * .55 : 0)), sm = toco || zs > o.z ? pie : proj(o.x, suelo, zs);
  if (alto < 26) sombra(sm.x, sm.y, (toco ? .7 : 2.1 * inf) * sm.k * M_POR_U, al * (tierra ? .62 : .46) * (1 - alto / 26) * (.55 + .45 * Math.max(sol, C.dia)));
  if (t < ASI) {   // 1. EN EL ASIENTO
    estela(o, t, o.x, o.y - .9, o.z); const quemado = Math.max(0, 1 - t / .34), i = Math.min(4, Math.floor(t / ASI * 5)), lado = (o.vx || 0) > 0 ? 1 : -1, a = lado * .10 * Math.sin(t * 9);
    const q = figura(SENTADO + i, s.x, s.y, e, a, lado < 0, bando, k), vu = i * .244, bx = s.x - lado * e * .25 * (1 - vu * .3), by = s.y + e * (.35 + .1 * vu);
    if (quemado > 0) { const L = e * (2.6 * quemado + .3) * (.82 + .18 * Math.sin(t * 95)), an = e * .17; halo(bx, by + L * .3, e * 2.6 * quemado, TUYA.rgb, .75 * quemado * al);
      for (const [c, w, l] of [['#ff7a22', 1, 1], ['#ffc04a', .68, .72], ['#fff6d2', .36, .46]]) { ctx.beginPath(); for (let v = 0; v < L * l; v += .5) { const m = Math.max(.5, an * w * (1 - (v / (L * l)) ** 1.6) * 2 * (.85 + .3 * Math.abs(Math.sin(v * 1.9 + t * 80)))); pt(ctx, bx - m / 2, by + v, m); } ctx.fillStyle = c; ctx.fill(); }
      ctx.save(); ctx.translate(s.x, 0); fuego(ctx, q.r, q.izq - s.x, q.top, q.W, q.H, s.x, false, bx, by, e * 1.9, al * quemado); ctx.restore(); }
    cabina(o, t, s, e, k, bando); ctx.globalAlpha = al; return true;
  }
  estela(o, t, o.x, o.y, o.z);
  const T = t - ASI, u = Math.min(1, T / ABRE), g = e / PM, desde = Math.min(1, u * 1.4);
  if (!toco) {
    // 2 y 3. LA TELA: se llena, da el tiron y respira. Todo el conjunto se hamaca desde arriba; el piloto llega un poco despues
    const am = HAMACA * Math.min(1, T / 1.2) * (1 + .9 * Math.exp(-T * .9)), a = am * Math.sin(run.t * 1.55 + fase), ap = am * 1.25 * Math.sin(run.t * 1.55 + fase - .38), tiron = o.arg ? Math.max(0, Math.sin(Math.min(1, Math.max(0, T - ABRE * .7) / .45) * Math.PI)) : 0;
    const idx = u < 1 ? Math.min(5, Math.floor(u * 6)) : RESPIRA + Math.floor(run.t * 3.4 + fase * 2 + 64) % 4, P = PUNTOS[idx], et = e * (1 + .05 * tiron), px = s.x, py = s.y + tiron * e * .16;
    const cx = px + Math.sin(ap) * e * 1.12, cy = py - Math.cos(ap) * e * 1.12, gira = Math.sin(run.t * .42 + fase) * 6 * Math.min(1, T / 2.5), v = Math.min(6, Math.round(Math.abs(gira))), fl = gira < 0;
    const hombros = [-1, 1].map(l => [cx + l * e * .20 * Math.cos(v * .26), cy]);
    if (alto > 1.2 && T > .3) { const L = e * 1.75 * Math.min(1, (T - .3) / .5), aa = ap * 1.5, bx = px - Math.sin(aa) * L, by = py + e * .5 + Math.cos(aa) * L; ctx.beginPath(); hilo(px, py + e * .05, bx, by); ctx.fillStyle = rgb(C.elL.map(c => c * 120)); ctx.globalAlpha = al * .8; ctx.fill(); ctx.globalAlpha = al; figura(BOLSO, bx, by, e, aa, false, bando, k, 0); }
    const qt = pone(true, idx, cx, cy, et, a, false, bando, ...P[28], k); cuerdas(P, cx, cy, et, a, hombros, 0, k); const qp = figura(v, px, py, e, ap, fl, bando, k);
    if (!tierra && alto < 16) { const f = .34 * (1 - alto / 16) * (.6 + .4 * (1 - C.dia)); reflejo(qp, px, pie.y + (pie.y - py), pie.y, f); reflejo(qt, cx, pie.y + (pie.y - cy), pie.y, f * .9 * desde); }
    cabina(o, t, s, e, k, bando); ctx.globalAlpha = al; return true;
  }
  // 4. TOCO: la tela cae atras y se desarma; las cuerdas se aflojan
  const E = t - o.toco, c = Math.min(1, E / 1.35), idx = CAE + Math.min(5, Math.floor(c * 6)), P = PUNTOS[idx], sube = Math.sin(run.t * 2.1 + fase) * (tierra ? 0 : .05), y0 = pie.y - sube * e, flota = tierra ? 0 : .30;
  const idp = tierra ? (E < .8 ? RODILLA : PARADO) : AGUA + (Math.floor(run.t * 1.3 + fase + 64) % 3 === 0 ? 1 : 0), hy = tierra ? y0 - e * (E < .8 ? .52 : .96) : y0 + e * flota;
  const yt = y0 + e * .95 * c * c, qt = pone(true, idx, s.x, yt, e, 0, false, bando, ...P[28], k); if (!tierra) reflejo(qt, s.x, yt - e * .25 * c, y0 - e * .2, .22);
  ctx.save(); ctx.beginPath(); ctx.rect(s.x - e * 6, y0 - e * 9, e * 12, e * 9.15); ctx.clip();   // (lo que cuelga flojo no se ve por debajo del agua)
  cuerdas(P, s.x, yt, e, 0, [-1, 1].map(l => [s.x + l * e * .16, hy - e * .45]), e * .30 * c, k); ctx.restore();
  ctx.save(); if (!tierra) { ctx.beginPath(); ctx.rect(s.x - e * 2, y0 - e * 4, e * 4, e * 4); ctx.clip(); } const qp = figura(idp, s.x, hy, e, 0, false, bando, k); ctx.restore();
  if (!tierra) { reflejo(qp, s.x, y0 - (hy - y0), y0, .42); aguaDelBicho(ctx, s.x, y0, e * 1.15, k, 1, E < .8 ? 1 : .3, 11);
    if (E < .7) { const v = E / .7; ctx.beginPath(); for (let i = 0; i < 26; i++) { const h = Math.abs(Math.sin(i * 91.7 + fase)), m = (i / 25 - .5) * 2; pt(ctx, s.x + m * e * (.4 + 1.3 * v), y0 - e * (1.5 + h) * (1 - m * m * .6) * 4 * v * (1 - v) * h, h > .6 ? 1 : .5, h > .6 ? 1 : .5); } ctx.fillStyle = C.tonos[0]; ctx.globalAlpha = al * (1 - v * .7); ctx.fill(); } }
  ctx.globalAlpha = al; return true;
}
/** EL ASIENTO VACIO que cae aparte, dando tumbos (core/fx.js `asientoSolo`). */
export function dibujaAsiento(o) {
  if (!eyeccionNueva()) return false; const s = proj(o.x, o.y, o.z), k = Math.min(s.k, 80 / 5.8); if (s.k < 1e-3) return true;
  const e = k * M_POR_U, n = ((Math.floor(o.spin / (Math.PI / 6)) + 2) % 12 + 12) % 12, al = ctx.globalAlpha, sh = proj(o.x, 0, o.z); if (o.y < 14) sombra(sh.x, sh.y, sh.k * .8, al * .40 * (1 - o.y / 14));
  figura(VACIO + n, s.x, s.y, e, 0, (o.vx || 0) < 0, 0, k); ctx.globalAlpha = al; return true;
}
