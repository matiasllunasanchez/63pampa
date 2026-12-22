// EL LIBRO DE VUELO EN PAPEL (18/12, el autor via DEMO: el mock aprobado): la lista de salidas a la izquierda y, a la derecha,
// una hoja rayada con el plano de las islas a lapiz y las notas a mano de la salida marcada (data/libro_mapa.js).
//
// La hoja se dibuja en la grilla del mock (960 x 540): `ctx.scale(0.5)` sobre la nativa de los menus. La lista, en la nativa.
import { nombreMenu } from '../data/nombres_menu.js';   // (21/12) el nombre de la salida en mayuscula y minuscula
import { ctx, W as NW, H as NH, panel, menuFont, labelFont, filaFont, planoFont, uiFont, tinta, lapiz as aLapiz, fuenteCruda } from './ctx.js';
import { P, UI } from '../data/palette.js';
import { cinta } from './papel.js';
import { T, tx, fechaMin } from '../core/i18n.js';
import { LIBRO_VUELO } from '../data/libro_vuelo.js';
import { LIBRO_MAPA, CORTE, PUNTOS, BASES, CREDITO_COSTA, JUAN, TRAZOS, NOMBRES, DESEMBARCO } from '../data/libro_mapa.js';
import * as glifos from './glifos.js';
import { padActivo, padTexto } from '../core/input.js';

const PAPEL = '#e9dfc8', RENGLON = '#c9bc9e', GRAFITO = '#2a2622', ROJO = '#a3321f';
// LA HOJA y el plano adentro (px del mock), en sus dos tamaños: al lado de la LISTA, y entera con JUAN hablando debajo
// (`k`: el aumento del plano; `v0`: desde que altura del recorte se ve — mas grande, sobra mar arriba y abajo. MW x MH: la ventana)
const hojaDe = (px, py, pw, ph, mw, nx, ny, nw, giro, k = mw / CORTE.w, v0 = CORTE.y, mh = CORTE.h * k) => ({ PX: px, PY: py, PW: pw, PH: ph, MX: px + 18, MY: py + 16, MW: mw, MH: mh, K: k, E: k * CORTE.w / 496, v0, nx, ny, nw, giro });
const G_LISTA = hojaDe(404, 30, 532, 480, 496, 422, 336, 496, -0.012), G_JUAN = hojaDe(40, 14, 880, 340, 545, 622, 62, 290, 0, 1.8, 55, 308);
let G = G_LISTA;
const L = ([u, v]) => [G.MX + (u - CORTE.x) * G.K, G.MY + (v - G.v0) * G.K];

let costaImg = null;
function costa() {
  if (!costaImg) { costaImg = new Image(); costaImg.src = '../assets/libro/plano_costa.png'; }
  return costaImg.complete && costaImg.naturalWidth ? costaImg : null;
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
/** EL BLANCO: la primera mitad es el dibujo; la segunda, lo que lleva escrito. */
function blanco(m, [x, y], k) {
  if (k <= 0) return;
  const { MX, MW } = G, d = Math.min(1, k * 2), e = Math.max(0, k * 2 - 1), entero = tx(m.donde), donde = van(entero, e);
  if (m.z === 'punto') {
    circulo(x, y, 9, 9, null, d);
    if (d >= 1) { linea([[x - 14, y], [x + 14, y]], ROJO, 2.4); linea([[x, y - 14], [x, y + 14]], ROJO, 2.4); }
    mano(donde, x + 20, y + 5, 15, ROJO, 'left', MX + MW - x - 22);
  } else if (m.z === 'zona') {
    circulo(x, y, 24 * G.E, 24 * G.E, [5, 4], d);
    ctx.font = planoFont(15); const xt = MX + MW - 4 - ctx.measureText(entero).width;
    if (e > 0) linea([[x + 24 * G.E + 2, y], [xt - 8, y]], ROJO, 1, [2, 4]);   // (la raya que lleva al texto)
    mano(donde, xt, y + 5, 15, ROJO);
  } else if (m.z === 'duda') {
    circulo(x, y, 62 * G.E, 26 * G.E, [5, 4], d);
    if (d >= 1) mano('?', x, y + 12, 36, ROJO, 'center');
    ctx.font = planoFont(15); const xt = MX + MW - 4 - ctx.measureText(entero).width;
    if (e > 0) linea([[x + 62 * G.E + 2, y], [xt - 8, y]], ROJO, 1, [2, 4]);
    mano(donde, xt, y + 5, 15, ROJO);
  } else if (m.z === 'rumbo') {
    ctx.save(); ctx.globalAlpha = d; ctx.fillStyle = '#a3321f22'; ctx.beginPath(); ctx.moveTo(x - 70, y); ctx.lineTo(x + 4, y - 46); ctx.lineTo(x + 4, y + 46); ctx.closePath(); ctx.fill(); ctx.restore();
    if (d >= 1) mano('?', x - 22, y - 8, 34, ROJO, 'center');
    ctx.font = planoFont(14); mano(donde, x - 4 - ctx.measureText(entero).width, y - 54, 14, ROJO);
  } else {
    linea(hasta([[x + 24, y - 24], [x + 24, y - 8]], d), ROJO, 2); if (d >= 1) flecha([x + 24, y - 24], [x + 24, y], ROJO);
    mano(donde, x + 36, y - 8, 15, ROJO);
  }
}
/** LOS NOMBRES DEL MAPA: a lapiz clarito, con un halo del color del papel para que la costa no los tape. */
const LUGAR = '#75694f', ISLA = '#4f4229';
function claro(s, x, y, px, col, al, halo = 0.6) {
  ctx.save(); ctx.font = planoFont(px); ctx.textAlign = al;
  // (20/12) sin el RESPLANDOR de papel que lo despegaba como un calco: el que dibuja el plano corta la costa donde escribe (un
  // hueco nitido, sin desenfoque) y la tinta va EN el papel
  ctx.save(); ctx.globalAlpha = halo; ctx.strokeStyle = PAPEL; ctx.lineJoin = 'round'; ctx.lineWidth = halo > 0.6 ? 3.5 : 2.5; ctx.strokeText(s, x, y); ctx.restore();
  aLapiz(s, x, y, col, s.length + 7); ctx.restore();   // (20/12) a lapiz, como todo lo de Juan
}
function nombres(m, k) {
  for (const id of Object.keys(NOMBRES)) {
    const q = { ...NOMBRES[id], ...(m && m.nombres && m.nombres[id]) }, [x, y] = L(q.en), p = q.punto && L(PUNTOS[q.punto]);
    if (k * G.MW < x - G.MX) continue;   // (salen con la costa, a medida que pasa el lapiz)
    // (la raya sale de abajo del rotulo si lo que nombra esta mas abajo — la GRAN MALVINA, 20/12 —, y de arriba si no)
    if (q.raya) { const r = typeof q.raya === 'string' ? L(PUNTOS[q.raya]) : L(q.raya); linea([[x + (q.al === 'left' ? -3 : 0), q.al === 'left' ? y - 4 : r[1] > y ? y + 3 : y - 13], r], LUGAR, 1, [2, 4]); }
    if (p) { ctx.fillStyle = LUGAR; ctx.beginPath(); ctx.arc(p[0], p[1], 2.6, 0, Math.PI * 2); ctx.fill(); }
    claro(q.n, x, y, q.isla ? (G === G_JUAN ? 17 : 15) : 13, q.isla ? ISLA : LUGAR, q.al || 'center', q.isla ? 0.9 : 0.6);
  }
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
/** EL DESEMBARCO en San Carlos: se escribe con el trazo `marca` si Juan lo nombra; si no, sale con la costa. */
const avDes = (m, av) => av((m.intro || []).some(l => (l.ver || []).includes('marca')) && !m.marca ? 'marca' : 'costa');
function desembarco(k) {
  if (k <= 0) return;
  const [x, y] = L(PUNTOS[DESEMBARCO.lugar]), xt = G.MX + G.MW - 4, yt = G.MY + (G === G_JUAN ? 22 : 50), sub = tx(DESEMBARCO.sub);
  linea([[x - 4, y - 4], [x + 4, y + 4]], GRAFITO, 1.6); linea([[x - 4, y + 4], [x + 4, y - 4]], GRAFITO, 1.6);
  ctx.font = planoFont(13); const w = ctx.measureText(sub).width;
  linea(hasta([[x + 6, y - 6], [xt - w - 6, yt + 6]], Math.min(1, k * 2)), LUGAR, 1, [2, 4]);
  const e = Math.max(0, k * 2 - 1);
  mano(van(DESEMBARCO.n, e), xt - w, yt, 14, LUGAR); mano(van(sub, e), xt - w, yt + 15, 13, LUGAR);
}
/** UN LUGAR CON NOMBRE (`marca` de data/libro_mapa.js): una crucecita y una raya hasta su rotulo, en el margen. */
function marca(q, k) {
  if (k <= 0) return;
  const [x, y] = L(PUNTOS[q.lugar]), xt = G.MX + G.MW - 4, yt = y + 24;
  linea([[x - 4, y - 4], [x + 4, y + 4]], GRAFITO, 2); linea([[x - 4, y + 4], [x + 4, y - 4]], GRAFITO, 2);
  ctx.font = planoFont(15); const w = ctx.measureText(q.n).width;
  linea(hasta([[x + 8, y + (yt > y ? 4 : -4)], [xt - w - 8, yt - 5]], Math.min(1, k * 2)), GRAFITO, 1, [2, 4]);
  mano(van(q.n, Math.max(0, k * 2 - 1)), xt - w, yt, 15);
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
  const im = costa(), kc = av('costa');
  if (im && kc > 0) {
    const [ix, iy] = L([CORTE.x, CORTE.y]);
    ctx.save(); ctx.beginPath(); ctx.rect(MX, PY + 4, MW * kc, PH - 8); ctx.clip();
    ctx.globalAlpha = 0.85; ctx.drawImage(im, ix, iy, CORTE.w * G.K, CORTE.h * G.K); ctx.restore();
    if (vivo(kc)) punta = [MX + MW * kc, MY + MH * (0.45 + 0.3 * Math.sin(kc * 26))];
  }
  if (im) frase(kc);
  // LAS NOTAS: [texto, cuerpo, color, trazo]
  const ren = [], s = fila && fila.id === 'libro' ? LIBRO_VUELO[fila.k] : null, m = s && LIBRO_MAPA[s.id];
  if (m) {
    ctx.save(); ctx.beginPath(); ctx.rect(MX - 2, MY - 2, MW + 4, MH + 4); ctx.clip();
    nombres(m, kc);
    if (m.desembarco) desembarco(avDes(m, av));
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
    if (m.marca) marca(m.marca, av('marca'));
    blanco(m, destino(m), av('blanco'));
    if (vivo(av('blanco'))) punta = destino(m);
    ctx.restore();
    ren.push([nombreMenu(tx(s.name)), 21, ROJO, 'fecha'], [fechaMin(tx(s.fecha)) + ' · ' + s.hora + ' · ' + T('libroHora_' + s.horaQue), 16, GRAFITO, 'fecha'], ...m.notas.map(n => [tx(n), 16, GRAFITO, 'notas']));
    if (fila.disabled) ren.push([T('libroProximamente'), 16, ROJO, 'notas']);
  } else if (fila && fila.id === 'dia') {
    nombres(null, kc); ren.push([fechaMin(tx(fila.fecha)), 21, ROJO], ...dia.map(n => [n, 16]));
  } else if (fila && fila.id === 'proxima') {
    nombres(null, kc);
    const t = textOf({ ...fila, porMision: true });
    ren.push([nombreMenu(t.name), 21, ROJO], [t.desc, 16], [T('libroProximamente'), 16]);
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
const X = 15, XR = 192, Y_FIN = NH - 10;
/** Escribe `s` en `max` px, achicando la letra si hace falta. */
function entra(s, x, y, fuente, px, max, tin = null) {
  ctx.font = fuente(px);
  while (px > 5 && ctx.measureText(s).width > max) { px -= 0.25; ctx.font = fuente(px); }
  if (tin) tinta(s, x, y, tin, s.length); else ctx.fillText(s, x, y);
}
/** LA MAQUINA DE ESCRIBIR de las cintas (20/12, el autor: "estas deberian ir iguales, la de libro de vuelo con maquina de escribir"). */
const maquina = px => fuenteCruda('SpecialElite', px);
function orden(cual, y) {
  let x = X; ctx.font = labelFont(9);
  const pon = (t, col, a) => { ctx.fillStyle = col; ctx.globalAlpha = a; ctx.fillText(t, x, y); x += ctx.measureText(t).width; };
  const op = (id, t) => pon(t, cual === id ? P.acento : P.dim, cual === id ? 1 : 0.6);
  pon('<  ', P.acento, 0.7); op('fechas', T('libroOrdenFechas')); pon('  ·  ', P.dim, 0.5); op('misiones', T('libroOrdenMisiones')); pon('  >', P.acento, 0.7);
  ctx.globalAlpha = 1;
}
function siguen(y, dir) {
  ctx.fillStyle = P.acento; ctx.globalAlpha = 0.85; ctx.beginPath();
  ctx.moveTo(XR - 7, y - 4 * dir); ctx.lineTo(XR, y - 4 * dir); ctx.lineTo(XR - 3.5, y); ctx.fill(); ctx.globalAlpha = 1;
}
function lista(w, textOf) {
  const { rows, sel } = w;
  let y0 = 60;
  if (w.vista === 'dia') { ctx.fillStyle = P.body; entra(tx(w.diaFecha || ''), X, y0, labelFont, 11, XR - X); y0 += 18; }
  else orden(w.orden, 38);
  const alto = i => { const r = rows[i]; return r.head ? 15 : r.back ? 16 : r.disabled ? (i === sel ? 21 : 11) : 24; };
  // la ventana: arranca lo mas arriba que deja ver la marcada entera y la que sigue
  let i0 = 0;
  const hasta = b => { let h = 0; for (let k = i0; k <= b; k++) h += alto(k); return h; };
  while (i0 < sel && y0 + hasta(Math.min(rows.length - 1, sel + 1)) > Y_FIN) i0++;
  let y = y0, i = i0;
  for (; i < rows.length && y + alto(i) <= Y_FIN + 8; i++) {
    const r = rows[i], on = i === sel;
    ctx.textAlign = 'left';
    if (r.head) { ctx.fillStyle = P.dim; ctx.font = labelFont(9); ctx.fillText(T(r.head), X, y + 3); y += alto(i); continue; }
    const t = textOf(r), col = r.disabled ? (on ? UI.tintaBaja : '#7c878c') : r.back ? (on ? UI.sello : '#b08a7e') : on ? UI.tinta : P.ink;
    const dos = t.desc && !r.back && (on || !r.disabled);
    if (on) {
      cinta(X - 7, y - (dos ? 8.2 : 10), XR - X + 13, dos ? 19.6 : 14, 3);   // (21/12) el libro, mas adentro: la RECORTADA
    }
    ctx.fillStyle = col; entra(t.name, X, y, menuFont, r.disabled ? 6.5 : 8, XR - X);
    // la linea chica: en la cinta marcada, a maquina y en tinta (como las cintas de los menus); en las otras, sobre el fondo oscuro,
    // la letra de siempre (como en los menus)
    if (dos) { ctx.fillStyle = on ? UI.tinta : P.dim; if (on) entra(t.desc, X, y + 8, maquina, 7.5, XR - X, UI.tinta); else entra(t.desc, X, y + 8, filaFont, 6.5, XR - X); }
    y += alto(i);
  }
  if (i0 > 0) siguen(y0 - 12, -1);
  if (i < rows.length) siguen(NH - 5, 1);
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
    ctx.textAlign = 'left'; ctx.fillStyle = P.acento; ctx.font = menuFont(12); ctx.fillText(T('campSecLibro'), X, 24);
    lista(w, textOf); hoja(w.rows[w.sel], textOf, w.dia || []);
  }
  ctx.textAlign = 'left';
}
