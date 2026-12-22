// EL LIBRO DE VUELO EN PAPEL (18/12, el autor via DEMO: el mock aprobado): la lista de salidas a la izquierda y, a la derecha,
// una hoja rayada con el plano de las islas a lapiz y las notas a mano de la salida marcada (data/libro_mapa.js).
//
// La hoja se dibuja en la grilla del mock (960 x 540): `ctx.scale(0.5)` sobre la nativa de los menus. La lista, en la nativa.
import { nombreMenu, enMayus } from '../data/nombres_menu.js';   // (21/12) el nombre de la salida en mayuscula y minuscula
import { ctx, W as NW, H as NH, panel, planoFont, uiFont, lapiz as aLapiz } from './ctx.js';
import { UI } from '../data/palette.js';
import { hojaPegada, cintaAncha } from './papel.js';
import { tituloLogo, anchoTitulo, entra, maquina, altoFila, renglonesChicos, filaMaquina, rotuloParte, letraPestania } from './estilo.js';
import { T, tx, fechaMin } from '../core/i18n.js';
import { LIBRO_VUELO } from '../data/libro_vuelo.js';
import { LIBRO_MAPA, CORTE, PUNTOS, BASES, CREDITO_COSTA, JUAN, TRAZOS, NOMBRES, DESEMBARCO } from '../data/libro_mapa.js';
import { COSTA } from '../data/libro_costa.js';
import * as glifos from './glifos.js';
import { padActivo, padTexto } from '../core/input.js';

const PAPEL = '#e9dfc8', RENGLON = '#c9bc9e', GRAFITO = '#2a2622', ROJO = '#a3321f';
// LA HOJA y el plano adentro (px del mock), en sus dos tamaños: al lado de la LISTA, y entera con JUAN hablando debajo
// (`k`: el aumento del plano; `v0`: desde que altura del recorte se ve — mas grande, sobra mar arriba y abajo. MW x MH: la ventana)
const hojaDe = (px, py, pw, ph, mw, nx, ny, nw, giro, k = mw / CORTE.w, v0 = CORTE.y, mh = CORTE.h * k) => ({ PX: px, PY: py, PW: pw, PH: ph, MX: px + 18, MY: py + 16, MW: mw, MH: mh, K: k, E: k * CORTE.w / 496, v0, nx, ny, nw, giro });
const G_LISTA = hojaDe(404, 30, 532, 480, 496, 422, 336, 496, -0.012), G_JUAN = hojaDe(40, 14, 880, 340, 545, 622, 62, 290, 0, 1.8, 55, 308);
let G = G_LISTA;
const L = ([u, v]) => [G.MX + (u - CORTE.x) * G.K, G.MY + (v - G.v0) * G.K];

// LA COSTA, DE UN TRAZO (22/12, el autor: "qe se dibuje el contorno de las islas y luego las lineas y un texto"): el lapiz recorre cada
// contorno (data/libro_costa.js), mas lento en las curvas. `COSTO`: lo que lleva gastado al llegar a cada punto; entre contornos, el salto
const GIRO = 1.1, SALTO = 9;   // px de la lamina que "cuestan" un giro de un radian y levantar el lapiz
const TRAZO_COSTA = (() => {
  let c = 0;
  return COSTA.map(({ id, p }) => {
    const pts = [], costo = [], ritmo = id === 'islote' ? 0.5 : 1;   // (los islotes, al pasar: el tiempo es de las dos islas)
    for (let i = 0; i < p.length; i += 2) pts.push([p[i] / 100, p[i + 1] / 100]);
    pts.forEach((q, i) => {
      if (i) {
        const a = pts[i - 1], d = [q[0] - a[0], q[1] - a[1]], z = i > 1 ? pts[i - 2] : a, e = [a[0] - z[0], a[1] - z[1]];
        c += ritmo * (Math.hypot(d[0], d[1]) + (i > 1 ? GIRO * Math.min(1.2, Math.abs(Math.atan2(e[0] * d[1] - e[1] * d[0], e[0] * d[0] + e[1] * d[1]))) : 0));
      }
      costo.push(c);
    });
    c += SALTO;
    return { pts, costo };
  });
})();
const COSTO_COSTA = TRAZO_COSTA[TRAZO_COSTA.length - 1].costo.at(-1);
/** Dibuja la costa hasta `k` (0..1) y devuelve donde quedo la punta (null si esta entera). */
function costa(k) {
  const q = k * COSTO_COSTA; let punta = null;
  ctx.save(); ctx.globalAlpha = 0.85; ctx.strokeStyle = GRAFITO; ctx.lineWidth = 1.55 * G.K; ctx.lineJoin = ctx.lineCap = 'round';
  ctx.beginPath();
  for (const { pts, costo } of TRAZO_COSTA) {
    if (costo[0] >= q) { if (k < 1 && punta) { const s = Math.max(0, 1 - (costo[0] - q) / SALTO), b = L(pts[0]); punta = [punta[0] + (b[0] - punta[0]) * s, punta[1] + (b[1] - punta[1]) * s]; } break; }
    ctx.moveTo(...L(pts[0])); punta = L(pts[0]);
    for (let i = 1; i < pts.length; i++) {
      const f = Math.min(1, (q - costo[i - 1]) / (costo[i] - costo[i - 1] || 1)), a = pts[i - 1], b = pts[i];
      punta = L([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); ctx.lineTo(punta[0], punta[1]);
      if (f < 1) break;
    }
  }
  ctx.stroke(); ctx.restore();
  return k < 1 ? punta || L(TRAZO_COSTA[0].pts[0]) : null;
}
/** Texto a mano; con `max`, se achica hasta entrar. */
function mano(s, x, y, px, col = GRAFITO, al = 'left', max = 0) {
  ctx.font = planoFont(px);
  while (max && px > 10 && ctx.measureText(s).width > max) { px -= 0.5; ctx.font = planoFont(px); }
  ctx.textAlign = al; aLapiz(s, x, y, col === GRAFITO ? null : col, s.length);   // (20/12) JUAN ESCRIBE A LAPIZ (ctx.js lapiz)
}
// el temblor del lapiz: fijo por punto, no baila
const tiembla = (i, k) => Math.sin(i * 12.9898 + k * 78.233) * 1.1;
function curva(a, b, c, n = 40) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    return [0, 1].map(e => u * u * a[e] + 2 * u * t * c[e] + t * t * b[e] + tiembla(i, e + 1));
  });
}
function linea(pts, col, w, dash) {
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []);
  ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.setLineDash([]);
}
const largo = pts => pts.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
/** El pedazo `k` (0..1, por largo) de una polilinea. */
function hasta(pts, k) {
  if (k >= 1) return pts;
  let q = largo(pts) * k; const out = [pts[0]];
  for (let i = 1; i < pts.length && q > 0; i++) {
    const [a, b] = [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), f = Math.min(1, q / d);
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); q -= d;
  }
  return out;
}
/** EL LAPIZ de Juan, con la punta en (x, y). */
function lapiz([x, y]) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.95);
  ctx.fillStyle = '#d8b98a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, -5); ctx.lineTo(13, 5); ctx.fill();
  ctx.fillStyle = GRAFITO; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(5, -2); ctx.lineTo(5, 2); ctx.fill();
  ctx.fillStyle = '#c98a1e'; ctx.fillRect(13, -5, 62, 10); ctx.fillStyle = '#e8a33d'; ctx.fillRect(13, -2, 62, 4);
  ctx.fillStyle = '#9aa3a8'; ctx.fillRect(75, -5, 7, 10); ctx.fillStyle = '#c4766b'; ctx.fillRect(82, -5, 9, 10);
  ctx.restore();
}
function flecha(a, b, col) {
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(b[0], b[1]);
  for (const g of [-0.45, 0.45]) ctx.lineTo(b[0] - 13 * Math.cos(an + g), b[1] - 13 * Math.sin(an + g));
  ctx.fill();
}
/** Donde termina la ruta de cada tipo de salida. */
function destino(m) {
  if (m.lugar) return L(PUNTOS[m.lugar]);
  if (m.z === 'duda') return [(L(PUNTOS.estrecho)[0] + L(PUNTOS.stanley)[0]) / 2, L(PUNTOS.estrecho)[1] + 6];
  if (m.z === 'rumbo') return [G.MX + G.MW - 6, G.MY + G.MH * 0.72];
  return [G.MX + 86 * G.K, G.MY + G.MH - 4];   // (fuera: hacia el sur)
}
function ruta(m) {
  const base = BASES[m.base], b = destino(m);
  if (m.hercules) {   // …por el sur, con la cita del Hercules
    const h = L(PUNTOS.hercules), a = [G.MX, h[1] + 3];
    return [a, ...curva(h, b, [(h[0] + b[0]) / 2, Math.max(h[1], b[1]) + 34 * G.K])];
  }
  const a = [G.MX + 4, Math.min(G.MY + G.MH - 10, L([CORTE.x, base.y])[1])];
  return curva(a, b, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + (m.z === 'fuera' ? 0 : 40)]);
}
function circulo(x, y, rx, ry, dash, k = 1) {
  ctx.strokeStyle = ROJO; ctx.lineWidth = 2; ctx.setLineDash(dash || []);
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, -1.2, -1.2 + Math.PI * 2 * k); ctx.stroke(); ctx.setLineDash([]);
}
/** Lo escrito hasta `k` (0..1). */
const van = (s, k) => (k >= 1 ? s : s.slice(0, Math.ceil(s.length * k)));
/** EL BLANCO: el dibujo, la raya que lleva al texto y, cuando llega, lo escrito. Devuelve la punta del lapiz. */
function blanco(m, [x, y], k) {
  if (k <= 0) return null;
  const { MX, MW } = G, d = Math.min(1, k / 0.4), ry = Math.max(0, Math.min(1, (k - 0.4) / 0.2)), e = Math.max(0, (k - 0.6) / 0.4), entero = tx(m.donde), donde = van(entero, e);
  let en = [x, y];
  const raya = (x0, x1) => { if (ry > 0) { const h = hasta([[x0, y], [x1, y]], ry); linea(h, ROJO, 1, [2, 4]); en = h[h.length - 1]; } };
  const pon = (px, X, Y, max) => { mano(donde, X, Y, px, ROJO, 'left', max); if (e > 0) en = [X + ctx.measureText(donde).width, Y]; };
  if (m.z === 'punto') {
    circulo(x, y, 9, 9, null, d);
    if (d >= 1) { linea([[x - 14, y], [x + 14, y]], ROJO, 2.4); linea([[x, y - 14], [x, y + 14]], ROJO, 2.4); }
    pon(15, x + 20, y + 5, MX + MW - x - 22);
  } else if (m.z === 'zona') {
    circulo(x, y, 24 * G.E, 24 * G.E, [5, 4], d);
    ctx.font = planoFont(15); const xt = MX + MW - 4 - ctx.measureText(entero).width;
    raya(x + 24 * G.E + 2, xt - 8);
    pon(15, xt, y + 5);
  } else if (m.z === 'duda') {
    circulo(x, y, 62 * G.E, 26 * G.E, [5, 4], d);
    if (d >= 1) mano('?', x, y + 12, 36, ROJO, 'center');
    ctx.font = planoFont(15); const xt = MX + MW - 4 - ctx.measureText(entero).width;
    raya(x + 62 * G.E + 2, xt - 8);
    pon(15, xt, y + 5);
  } else if (m.z === 'rumbo') {
    ctx.save(); ctx.globalAlpha = d; ctx.fillStyle = '#a3321f22'; ctx.beginPath(); ctx.moveTo(x - 70, y); ctx.lineTo(x + 4, y - 46); ctx.lineTo(x + 4, y + 46); ctx.closePath(); ctx.fill(); ctx.restore();
    if (d >= 1) mano('?', x - 22, y - 8, 34, ROJO, 'center');
    ctx.font = planoFont(14); pon(14, x - 4 - ctx.measureText(entero).width, y - 54);
  } else {
    linea(hasta([[x + 24, y - 24], [x + 24, y - 8]], d), ROJO, 2); if (d >= 1) flecha([x + 24, y - 24], [x + 24, y], ROJO);
    pon(15, x + 36, y - 8);
  }
  return k < 1 ? en : null;
}
/** LOS NOMBRES DEL MAPA: a lapiz clarito, con un halo del color del papel para que la costa no los tape. */
const LUGAR = '#75694f', ISLA = '#4f4229';
function claro(s, x, y, px, col, al, halo = 0.6, k = 1) {
  const sem = s.length + 7;
  ctx.save(); ctx.font = planoFont(px); ctx.textAlign = 'left'; if (al === 'center') x -= ctx.measureText(s).width / 2;   // (a medio escribir, no se corre)
  s = van(s, k); const fin = [x + ctx.measureText(s).width, y];
  // (20/12) sin el RESPLANDOR de papel que lo despegaba como un calco: el que dibuja el plano corta la costa donde escribe (un
  // hueco nitido, sin desenfoque) y la tinta va EN el papel
  ctx.save(); ctx.globalAlpha = halo; ctx.strokeStyle = PAPEL; ctx.lineJoin = 'round'; ctx.lineWidth = halo > 0.6 ? 3.5 : 2.5; ctx.strokeText(s, x, y); ctx.restore();
  aLapiz(s, x, y, col, sem); ctx.restore();   // (20/12) a lapiz, como todo lo de Juan
  return fin;
}
/** De a uno (22/12): la raya sale del lugar hacia el rotulo y, cuando llega, se escribe el nombre. `des`: el DESEMBARCO, si va con ellos.
 *  Devuelve donde quedo la punta del lapiz. */
function nombres(m, k, des = false) {
  if (k <= 0) return null;
  const LETRA = 7, todos = Object.keys(NOMBRES).map(id => {
    const q = { ...NOMBRES[id], ...(m && m.nombres && m.nombres[id]) }, [x, y] = L(q.en), p = q.punto && L(PUNTOS[q.punto]);
    // (la raya sale de abajo del rotulo si lo que nombra esta mas abajo — la GRAN MALVINA, 20/12 —, y de arriba si no)
    const r = q.raya && (typeof q.raya === 'string' ? L(PUNTOS[q.raya]) : L(q.raya));
    const raya = r && [r, [x + (q.al === 'left' ? -3 : 0), q.al === 'left' ? y - 4 : r[1] > y ? y + 3 : y - 13]];
    return { q, x, y, p, raya, lr: raya ? largo(raya) : 0, lt: q.n.length * LETRA };
  });
  const lDes = 260; let quedan = k * (todos.reduce((a, o) => a + o.lr + o.lt, 0) + (des ? lDes : 0)), punta = null;
  for (const { q, x, y, p, raya, lr, lt } of todos) {
    if (quedan <= 0) return punta;
    if (raya) { const h = hasta(raya, Math.min(1, quedan / lr)); linea(h, LUGAR, 1, [2, 4]); punta = h[h.length - 1]; }
    if (p) { ctx.fillStyle = LUGAR; ctx.beginPath(); ctx.arc(p[0], p[1], 2.6, 0, Math.PI * 2); ctx.fill(); }
    const e = Math.min(1, (quedan - lr) / lt);
    if (e > 0) punta = claro(q.n, x, y, q.isla ? (G === G_JUAN ? 17 : 15) : 13, q.isla ? ISLA : LUGAR, q.al || 'center', q.isla ? 0.9 : 0.6, e);
    quedan -= lr + lt;
  }
  if (des && quedan > 0) punta = desembarco(Math.min(1, quedan / lDes));
  return k < 1 ? punta : null;
}
/** LA FRASE, chiquita y en Malvinas Sans, en el mar de arriba a la izquierda del plano (19/12, pedido del autor). Solo mayusculas:
 *  la familia no trae tildes ni Ñ. Se escribe mientras sale la costa. */
const FRASE = ['LAS', 'MALVINAS', 'SON', 'ARGENTINAS'];
function frase(k) {
  let quedan = Math.ceil(k * FRASE.join('').length);
  ctx.save(); ctx.font = uiFont('MalvinasSans', 11, ''); ctx.textAlign = 'left'; ctx.fillStyle = LUGAR;
  // CENTRADA (20/12, el autor: "esto centrado text-align-center"): cada renglon sobre el centro del bloque, que sigue arrancando en el
  // mismo lugar. Mientras se escribe, el renglon arranca donde va a quedar entero (no se corre a medida que crece)
  const anchos = FRASE.map(t => ctx.measureText(t).width), cx = G.MX + 4 + Math.max(...anchos) / 2;
  FRASE.forEach((s, i) => { if (quedan > 0) ctx.fillText(s.slice(0, quedan), cx - anchos[i] / 2, G.MY + 12 + i * 12); quedan -= s.length; });
  ctx.restore();
}
/** EL DESEMBARCO en San Carlos: se escribe con el trazo `marca` si Juan lo nombra; si no, sale con los nombres. */
const avDes = (m, av) => av((m.intro || []).some(l => (l.ver || []).includes('marca')) && !m.marca ? 'marca' : 'nombres');
function desembarco(k) {
  if (k <= 0) return null;
  const [x, y] = L(PUNTOS[DESEMBARCO.lugar]), xt = G.MX + G.MW - 4, yt = G.MY + (G === G_JUAN ? 22 : 50), sub = tx(DESEMBARCO.sub);
  linea([[x - 4, y - 4], [x + 4, y + 4]], GRAFITO, 1.6); linea([[x - 4, y + 4], [x + 4, y - 4]], GRAFITO, 1.6);
  ctx.font = planoFont(13); const w = ctx.measureText(sub).width;
  const h = hasta([[x + 6, y - 6], [xt - w - 6, yt + 6]], Math.min(1, k * 2)); linea(h, LUGAR, 1, [2, 4]);
  const e = Math.max(0, k * 2 - 1), n = DESEMBARCO.n.length / (DESEMBARCO.n.length + sub.length), s1 = van(DESEMBARCO.n, Math.min(1, e / n)), s2 = van(sub, Math.max(0, (e - n) / (1 - n)));
  if (k >= 1) { mano(DESEMBARCO.n, xt - w, yt, 14, LUGAR); mano(sub, xt - w, yt + 15, 13, LUGAR); return null; }
  if (e <= 0) return h[h.length - 1];
  mano(s1, xt - w, yt, 14, LUGAR); let fin = [xt - w + ctx.measureText(s1).width, yt];
  if (s2) { mano(s2, xt - w, yt + 15, 13, LUGAR); fin = [xt - w + ctx.measureText(s2).width, yt + 15]; }
  return fin;
}
/** UN LUGAR CON NOMBRE (`marca` de data/libro_mapa.js): una crucecita y una raya hasta su rotulo, en el margen. */
function marca(q, k) {
  if (k <= 0) return null;
  const [x, y] = L(PUNTOS[q.lugar]), xt = G.MX + G.MW - 4, yt = y + 24;
  linea([[x - 4, y - 4], [x + 4, y + 4]], GRAFITO, 2); linea([[x - 4, y + 4], [x + 4, y - 4]], GRAFITO, 2);
  ctx.font = planoFont(15); const w = ctx.measureText(q.n).width;
  const h = hasta([[x + 8, y + (yt > y ? 4 : -4)], [xt - w - 8, yt - 5]], Math.min(1, k * 2)), s = van(q.n, Math.max(0, k * 2 - 1)); linea(h, GRAFITO, 1, [2, 4]);
  mano(s, xt - w, yt, 15);
  return k >= 1 ? null : k > 0.5 ? [xt - w + ctx.measureText(s).width, yt] : h[h.length - 1];
}
/** Parte un renglon a mano al ancho `max`. */
function partir(s, px, max) {
  ctx.font = planoFont(px); const out = []; let l = '';
  for (const p of s.split(' ')) { const t = l ? l + ' ' + p : p; if (l && ctx.measureText(t).width > max) { out.push(l); l = '   ' + p; } else l = t; }
  return [...out, l];
}
/** LA HOJA. `fila`: la marcada de la lista — una salida, un DIA con varias, una que viene, o null (ATRAS). `av(trazo)`: cuanto
 *  va dibujado de cada TRAZO (0..1); en la lista, todo. */
function hoja(fila, textOf, dia, av = () => 1) {
  const { PX, PY, PW, PH, MX, MY, MW, MH } = G;
  let punta = null;   // donde esta el lapiz ahora, si algo se esta dibujando
  const vivo = k => k > 0 && k < 1;
  ctx.save(); ctx.scale(0.5, 0.5);
  ctx.translate(PX + PW / 2, PY + PH / 2); ctx.rotate(G.giro); ctx.translate(-(PX + PW / 2), -(PY + PH / 2));
  ctx.fillStyle = '#00000066'; ctx.fillRect(PX + 6, PY + 8, PW, PH);
  ctx.fillStyle = PAPEL; ctx.fillRect(PX, PY, PW, PH);
  for (let y = PY + 40; y < PY + PH; y += 26) linea([[PX + 10, y], [PX + PW - 10, y]], RENGLON, 1);
  // PEGADA (21/12, el autor: "Sí, en las dos"): dos cintas en puntas opuestas, debajo de lo escrito
  cintaAncha(PX + PW - 7, PY + 7, 0.82, 2, { largo: 28, ancho: 8.5 }); cintaAncha(PX + 7, PY + PH - 7, 0.7, 2, { largo: 24, ancho: 7.5 });
  const kc = av('costa'), kn = av('nombres');
  if (kc > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(MX, PY + 4, MW, PH - 8); ctx.clip();
    punta = costa(kc); ctx.restore();
  }
  frase(kc);
  // LAS NOTAS: [texto, cuerpo, color, trazo]
  const ren = [], s = fila && fila.id === 'libro' ? LIBRO_VUELO[fila.k] : null, m = s && LIBRO_MAPA[s.id];
  if (m) {
    ctx.save(); ctx.beginPath(); ctx.rect(MX - 2, MY - 2, MW + 4, MH + 4); ctx.clip();
    const conNombres = m.desembarco && avDes(m, q => q) === 'nombres';
    punta = nombres(m, kn, conNombres) || punta;
    if (m.desembarco && !conNombres) punta = desembarco(av('marca')) || punta;
    const pts = ruta(m), fin = pts[pts.length - 1], yb = pts[0][1] - (m.hercules ? 26 : m.lugar ? 24 : 10);
    const fh = m.hercules ? largo(pts.slice(0, 2)) / largo(pts) : 0, kh = m.hercules ? av('hercules') : 1, kr = av('ruta');
    const k = fh * Math.min(1, kh * 1.6) + (1 - fh) * kr, kb = av('base');
    if (k > 0) {
      const q = hasta(pts, k); linea(q, GRAFITO, 2.2, [10, 7]);
      if (vivo(kr) || (m.hercules && vivo(kh))) punta = q[q.length - 1];
      if (!m.lugar && k >= 1) flecha(pts[pts.length - 4], fin, GRAFITO);
    }
    if (kb > 0) {
      linea([[MX + 20, yb - 5], [MX + 6, yb - 5]], GRAFITO, 1.8); flecha([MX + 16, yb - 5], [MX + 2, yb - 5], GRAFITO);
      mano(van(BASES[m.base].n + (m.baseDuda ? ' ?' : ''), kb), MX + 26, yb, 17);
    }
    if (m.hercules && kh > 0.6) {
      const [cx, cy] = L(PUNTOS.hercules);
      linea([[cx - 7, cy - 7], [cx + 7, cy + 7]], GRAFITO, 2); linea([[cx - 7, cy + 7], [cx + 7, cy - 7]], GRAFITO, 2);
      mano(van('Hércules', (kh - 0.6) / 0.4), cx + 12, cy - 10, 14);
    }
    if (m.marca) punta = marca(m.marca, av('marca')) || punta;
    punta = blanco(m, destino(m), av('blanco')) || punta;
    ctx.restore();
    ren.push([enMayus(nombreMenu(tx(s.name))), 21, ROJO, 'fecha'], [fechaMin(tx(s.fecha)) + ' · ' + s.hora + ' · ' + T('libroHora_' + s.horaQue), 16, GRAFITO, 'fecha'], ...m.notas.map(n => [tx(n), 16, GRAFITO, 'notas']));
    if (fila.disabled) ren.push([T('libroProximamente'), 16, ROJO, 'notas']);
  } else if (fila && fila.id === 'dia') {
    nombres(null, kn); ren.push([enMayus(fechaMin(tx(fila.fecha))), 21, ROJO], ...dia.map(n => [n, 16]));
  } else if (fila && fila.id === 'proxima') {
    nombres(null, kn);
    const t = textOf({ ...fila, porMision: true });
    ren.push([enMayus(nombreMenu(t.name)), 21, ROJO], [t.desc, 16], [T('libroProximamente'), 16]);
  }
  const todos = ren.flatMap(([t, px, col, tr]) => partir(t, px, G.nw).map(r => [r, px, col, tr]));
  let y = G.ny;
  todos.forEach(([t, px, col, tr], i) => {
    // cada trazo se escribe renglon por renglon
    const suyos = todos.filter(r => r[3] === tr), j = suyos.indexOf(todos[i]), k = tr ? Math.max(0, Math.min(1, av(tr) * suyos.length - j)) : 1;
    if (k > 0) mano(van(t, k), G.nx, y, px, col);
    if (vivo(k)) punta = [G.nx + ctx.measureText(van(t, k)).width, y];
    y += px + 6;
  });
  mano(tx(CREDITO_COSTA), PX + PW - 14, PY + PH - 9, 11, '#7d735f', 'right');
  if (punta) lapiz(punta);
  ctx.restore();
}

// ---------- LA COLUMNA DE LA IZQUIERDA ----------
// EN SU HOJA, A MAQUINA (22/12, el autor: "a medida que nos vamos metiendo en la historia van apareciendo papeles, máquinas de escribir y
// JUAN quizás"; y a pasar la lista a papel: "Sí, seguí"): todo lo escrito a la izquierda va en un papel, los nombres incluidos, y lo
// elegido lleva la insignia de los menus (render/estilo.js) en vez de la tira. HOJA_L: el papel; la del plano se apoya encima
const X = 21, XR = 191, HOJA_L = { x: 5, y: 7, w: 194, fin: NH - 6 }, Y_FIN = NH - 17;
function orden(cual, y) {
  let x = X; ctx.font = letraPestania();
  const pon = (t, col) => { ctx.fillStyle = col; ctx.fillText(t, x, y); x += ctx.measureText(t).width; };
  const op = (id, t) => pon(t, cual === id ? UI.sello : UI.tintaBaja);
  pon('<  ', UI.sello); op('fechas', enMayus(T('libroOrdenFechas'))); pon('  ·  ', UI.tintaBaja); op('misiones', enMayus(T('libroOrdenMisiones'))); pon('  >', UI.sello);
}
function siguen(y, dir) {
  ctx.fillStyle = UI.sello; ctx.beginPath();
  ctx.moveTo(XR - 7, y - 4 * dir); ctx.lineTo(XR, y - 4 * dir); ctx.lineTo(XR - 3.5, y); ctx.fill();
}
function lista(w, textOf) {
  const { rows, sel } = w, esDia = w.vista === 'dia', y0 = esDia ? 66 : 63;
  // (22/12) la letra es la de todos los menus: el renglon que no entra se parte en dos y la fila crece, en vez de achicarse
  const parten = p => rows.map(r => (r.head || r.back ? [] : renglonesChicos(textOf(r).desc, XR - X, p)));
  let chicos = parten(false); if (chicos.some(l => l.length > 1)) chicos = parten(true);
  const alto = i => { const r = rows[i]; return r.head ? 15 : r.back ? 19 : r.disabled && i !== sel ? 11 : altoFila(chicos[i].length); };
  // la ventana: arranca lo mas arriba que deja ver la marcada entera y la que sigue
  let i0 = 0;
  const hasta = b => { let h = 0; for (let k = i0; k <= b; k++) h += alto(k); return h; };
  while (i0 < sel && y0 + hasta(Math.min(rows.length - 1, sel + 1)) > Y_FIN) i0++;
  // LA HOJA mide lo que mide la lista (con una de las que vienen abierta, asi no cambia al mover el cursor) y no pasa de la pantalla
  const todo = rows.reduce((h, r, i) => h + (r.head ? 15 : r.back ? 19 : r.disabled ? 11 : altoFila(chicos[i].length)), 0) + Math.max(0, ...rows.map((r, i) => (r.disabled ? altoFila(chicos[i].length) - 11 : 0)));
  hojaPegada(HOJA_L.x, HOJA_L.y, HOJA_L.w, Math.min(HOJA_L.fin, y0 + todo) - HOJA_L.y, { dobla: false, cintas: [], id: 'libro|lista' });
  const tit = enMayus(T('campSecLibro'));
  tituloLogo(tit, X, 32, Math.min(15, 15 * (XR - X) / anchoTitulo(tit, 15)), UI.sello);
  if (esDia) entra(tx(w.diaFecha || ''), X, 47, maquina, 10, XR - X, UI.tinta); else orden(w.orden, 46);
  let y = y0, i = i0;
  for (; i < rows.length && y + alto(i) <= Y_FIN + 8; i++) {
    const r = rows[i], on = i === sel;
    ctx.textAlign = 'left';
    if (r.head) { rotuloParte(enMayus(T(r.head)), X, y + 3, XR - X); y += alto(i); continue; }
    if (r.back) y += 3;
    const t = textOf(r), col = on ? UI.sello : r.disabled ? UI.tintaBaja : r.back ? '#8a4a38' : UI.tinta;
    filaMaquina({ x: X, y, ancho: XR - X, nombre: enMayus(t.name), lineas: on || !r.disabled ? chicos[i] : [], on, col });
    y += alto(i) - (r.back ? 3 : 0);
  }
  if (i0 > 0) siguen(y0 - 10, -1);
  if (i < rows.length) siguen(NH - 11, 1);
}
// ---------- JUAN ----------
/** Los trazos de la linea `li` (la ultima suma los que no nombro ninguna) y cuanto tardan. */
function trazosDe(lineas, li) {
  const ver = lineas[li].ver || [];
  if (li < lineas.length - 1) return ver;
  const dichos = lineas.flatMap(l => l.ver || []);
  return [...ver, ...Object.keys(TRAZOS).filter(t => !dichos.includes(t))];
}
/** Cuanto tarda el lapiz en la linea `li`, en la salida `m`. */
export function tardaLinea(m, li) {
  return trazosDe(m.intro, li).filter(t => (t !== 'hercules' || m.hercules) && (t !== 'marca' || m.marca || m.desembarco)).reduce((a, t) => a + TRAZOS[t], 0);
}
/** Cuanto va dibujado de `trazo` a los `t` segundos de la linea `li`. */
function avance(m, li, t, trazo) {
  for (let i = 0; i < li; i++) if (trazosDe(m.intro, i).includes(trazo)) return 1;
  let t0 = 0;
  for (const q of trazosDe(m.intro, li)) {
    if ((q === 'hercules' && !m.hercules) || (q === 'marca' && !m.marca && !m.desembarco)) continue;
    if (q === trazo) return Math.max(0, Math.min(1, (t - t0) / TRAZOS[q]));
    t0 += TRAZOS[q];
  }
  return 0;
}
/** LO QUE SE PUEDE APRETAR, en el pie de la caja (grilla de DISEÑO, como la caja): anterior, saltar y siguiente. */
export function pieJuan(caja, li, listo) {
  const pad = padActivo(), g = (p, k) => glifos.glifosDe(pad ? padTexto(p) : k, pad), LADO = 8, y = caja.by + caja.bh - 4 - LADO;
  ctx.font = '5px monospace'; ctx.fillStyle = UI.sello; ctx.textAlign = 'left';
  const pon = (gl, txt, x) => { glifos.dibujar(gl, x, y, LADO, 0, UI.sello); const xt = x + glifos.medir(gl, LADO, UI.sello) + 3; ctx.font = '5px monospace'; ctx.fillStyle = UI.sello; ctx.textAlign = 'left'; ctx.fillText(txt, xt, y + LADO - 1.5); };   // (medir deja puesta su letra)
  const mide = (gl, txt) => { const a = glifos.medir(gl, LADO, UI.sello); ctx.font = '5px monospace'; return a + 3 + ctx.measureText(txt).width; };
  ctx.globalAlpha = 0.5;
  pon(g('◯', '←'), T('backPrompt'), caja.bx + 39);   // (al pie del texto: abajo de la cara va el nombre)
  const gs = g('cruceta ▼', '↓'); pon(gs, T('libroSaltar'), caja.bx + (caja.bw - mide(gs, T('libroSaltar'))) / 2);
  const gn = g('✕', '→');
  ctx.globalAlpha = listo ? 1 : 0.35; pon(gn, T('nextPrompt'), caja.bx + caja.bw - 4 - mide(gn, T('nextPrompt')));
  ctx.globalAlpha = 1;
}

/** `w`: lo de drawCampMenu, con `dia` (los nombres de las salidas del dia marcado) e `intro` (JUAN hablando: { m, li, t }, o null). */
export function drawLibroPapel(w, textOf) {
  panel();
  if (w.intro) {
    const { m, li, t } = w.intro;
    G = G_JUAN; hoja(w.rows[w.sel], textOf, [], q => avance(m, li, t, q)); G = G_LISTA;
  } else {
    ctx.textAlign = 'left';
    lista(w, textOf); hoja(w.rows[w.sel], textOf, w.dia || []);
  }
  ctx.textAlign = 'left';
}
