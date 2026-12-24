// LOS BOTONES EN PIXEL ART (24/12, el autor, por los sticks amarillos de CONTROLES: "podemos usar ESOS BOTONES en el tutorial y demas, en los controles
// tambien? Sticks con cabeza amarilla y movimientos y todo acorde? Mismos botones segun lo que sea"). Un solo juego para todo —tutorial,
// cartas, HUD, CONTROLES—, con el pixel del dibujo de los mandos (tools/blender/hotas/): 2/3 de unidad. Cada pieza se pinta UNA vez en su lienzo
// y despues se copia. Quien elige cual y como se mueve es render/glifos.js.
import { ctx } from './ctx.js';

export const PX = 2 / 3;
const BORDE = '#07090c', TINTA = '#14100a', AMA = ['#fff0a0', '#ffd23f', '#d99a1c'];
const LETRA3 = { L: '100 100 100 100 111', R: '110 101 110 101 101', A: '010 101 111 101 101', B: '110 101 110 101 110', X: '101 101 010 101 101', Y: '101 101 010 010 010',
  T: '111 010 010 010 010', S: '011 100 010 001 110', E: '111 100 110 100 111', 1: '010 110 010 010 111', 2: '110 001 010 100 111', 3: '110 001 010 001 110' };
const LETRA5 = { L: '11000 11000 11000 11000 11000 11111 11111', R: '11110 11011 11011 11110 11110 11011 11011', A: '01110 11011 11011 11111 11011 11011 11011', B: '11110 11011 11011 11110 11011 11011 11110',
  X: '11011 11011 01110 00100 01110 11011 11011', Y: '11011 11011 11011 01110 00100 00100 00100' };
const SIMB5 = { '△': '00100 00100 01010 01010 11111', '○': '01110 10001 10001 10001 01110', '□': '11111 10001 10001 10001 11111', '✕': '10001 01010 00100 01010 10001' };
const SIMB7 = { '△': '0001000 0001000 0010100 0010100 0100010 0100010 1111111', '○': '0011100 0100010 1000001 1000001 1000001 0100010 0011100', '□': '1111111 1000001 1000001 1000001 1000001 1000001 1111111', '✕': '1000001 0100010 0010100 0001000 0010100 0100010 1000001' };
const IGUAL = { '◯': '○', '▢': '□' };
// [luz, cara, sombra, letra]
const XBOX = { Y: ['#ffe58a', '#f2c230', '#b07f12', '#3a2606'], B: ['#ff8f80', '#e23b30', '#96201a', '#3d0806'], X: ['#8fc0ff', '#3f8fe8', '#1f55a0', '#06183d'], A: ['#93e09c', '#4cb95a', '#24733a', '#06280f'] };
const PS = { '△': '#4fd6a6', '○': '#ff6a5a', '□': '#f08fd0', '✕': '#7fb4ff' };

const HECHOS = new Map();
/** El lienzo `clave` de w x h pixeles; `f(p)` lo pinta la primera vez con p(x, y, color, ancho, alto). */
function pieza(clave, w, h, f) {
  let c = HECHOS.get(clave);
  if (!c) {
    c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    f((x, y, col, a = 1, b = 1) => { g.fillStyle = col; g.fillRect(x, y, a, b); }); HECHOS.set(clave, c);
  }
  return c;
}
/** La copia con su esquina en (x, y), en unidades del diseño. */
export function poner(c, x, y) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, x, y, c.width * PX, c.height * PX); ctx.restore(); }
export const enPx = u => Math.round(u / PX);

function escribe(p, dibujos, x, y, col) { for (const d of dibujos) { const f = d.split(' '); f.forEach((r, j) => [...r].forEach((v, i) => { if (v === '1') p(x + i, y + j, col); })); x += f[0].length + 1; } }
const letras = (t, grande) => { const L = grande ? LETRA5 : LETRA3, l = [...t].map(c => L[c]); return l.every(Boolean) ? l : null; };
const anchoL = l => l.reduce((a, d) => a + d.split(' ')[0].length + 1, -1), altoL = l => l[0].split(' ').length;
function disco(p, n, col) {   // col(h, d): h de -1 (arriba) a 1, d del centro (0) al borde (1); null = nada
  const c = n / 2, r = n / 2 + (n % 2 ? -0.1 : 0.15);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy); if (d <= r) { const k = col(dy / r, d, r); if (k) p(x, y, k); } }
}
const centrada = (p, n, l, col) => l && escribe(p, l, Math.floor((n - anchoL(l)) / 2), Math.floor((n - altoL(l)) / 2), col);

/** La cabeza del stick: amarilla, con su letra; `on`: apretada (mas clara y con el filo blanco). */
export const cabeza = (n, t, on) => pieza(`cab${n}${t}${on}`, n, n, p => {
  disco(p, n, (h, d, r) => d > r - 1 ? BORDE : d > r - 2.2 ? (on ? '#ffffff' : h < -0.3 ? AMA[0] : h > 0.4 ? AMA[2] : AMA[1]) : on ? '#ffe680' : h < -0.45 ? '#f0b92c' : AMA[1]);
  centrada(p, n, letras(t, t.length === 1 && n >= 13) || letras(t), TINTA);
});
/** El pozo donde se mueve. */
export const pozo = (n, on) => pieza(`pozo${n}${on}`, n, n, p => disco(p, n, (h, d, r) => d > r - 1 ? BORDE : d > r - 2.1 ? (on ? AMA[1] : h < 0 ? '#9aa4af' : '#6b7380') : h < -0.3 ? '#0b0d11' : '#1b1f25'));
/** Los botones redondos: los de Xbox de su color con la letra, los de PlayStation (y los del HOTAS) negros con el simbolo de color; sin nada, gris. */
export const cara = (n, t0, on) => { const t = IGUAL[t0] || t0; return pieza(`cara${n}${t}${on}`, n, n, p => {
  const x = XBOX[t], c = x || ['#6b7380', '#22262e', '#101318'];
  disco(p, n, (h, d, r) => d > r - 1 ? (on ? '#ffffff' : BORDE) : d > r - 2.1 ? (on ? AMA[1] : x ? (h < -0.3 ? c[0] : h > 0.4 ? c[2] : c[1]) : h < 0.2 ? '#8b95a0' : '#545b67') : on && x ? c[0] : c[1]);
  if (x) centrada(p, n, letras(t, n >= 17), c[3]); else if (PS[t]) centrada(p, n, [(n >= 17 ? SIMB7 : SIMB5)[t]], on ? '#ffffff' : PS[t]);
}); };
/** La cruceta con el brazo `dir` prendido. */
export const cruceta = (n, dir, on) => pieza(`cruz${n}${dir}${on}`, n, n, p => {
  const b = Math.round(n / 3) + ((n - Math.round(n / 3)) % 2), a = (n - b) / 2, [u, v] = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }[dir];
  p(a, 0, BORDE, b, n); p(0, a, BORDE, n, b);
  p(a + 1, 1, '#4b525d', b - 2, n - 2); p(1, a + 1, '#4b525d', n - 2, b - 2); p(a + 1, 1, '#8b95a0', b - 2, 1); p(1, a + 1, '#8b95a0', a, 1); p(a + b - 1, a + 1, '#8b95a0', a, 1);
  const x0 = u < 0 ? 1 : u > 0 ? a + b - 1 : a + 1, y0 = v < 0 ? 1 : v > 0 ? a + b - 1 : a + 1, w = u ? a : b - 2, h = v ? a : b - 2;
  p(x0, y0, on ? '#ffffff' : AMA[1], w, h); p(x0, y0 + h - 1, on ? AMA[1] : AMA[2], w, 1);
});
/** Una caja con esquinas comidas: el borde, la luz de arriba, la cara y la sombra de abajo (`canto` pixeles). */
function caja(p, x, y, w, h, luz, cara_, sombra, canto = 1, borde = BORDE) {
  p(x + 1, y, borde, w - 2, h); p(x, y + 1, borde, w, h - 2);
  p(x + 1, y + 1, cara_, w - 2, h - 2); p(x + 1, y + 1, luz, w - 2, 1); p(x + 1, y + h - 1 - canto, sombra, w - 2, canto);
}
/** La tecla: clara como las que se usan en el teclado de CONTROLES; apretada, amarilla y hundida un pixel. */
export const tecla = (w, h, on) => pieza(`tec${w}x${h}${on}`, w, h, p => on ? caja(p, 0, 1, w, h - 1, AMA[0], AMA[1], AMA[2], 1) : caja(p, 0, 0, w, h, '#ffffff', '#dfe5ea', '#7d858f', h > 11 ? 2 : 1));
/** Los de arriba: el gatillo (LT, L2…) alto y redondeado hacia su lado; el otro (LB, R1…), bajo y ancho. Lo demas (START, SE…), una pastilla. */
const FORMA = /^([LR])([BT12])$/;
export const anchoHombro = (t, n) => { const l = FORMA.test(t) && letras(t); return l ? anchoL(l) + (n >= 17 ? 12 : 8) : null; };
export const hombro = (w, n, t, on) => pieza(`hom${w}x${n}${t}${on}`, w, n, p => {
  const m = FORMA.exec(t), c = on ? AMA : ['#a9b2bc', '#4b525d', '#262a32'], gat = m && /[T2]/.test(m[2]), y0 = gat ? 0 : m ? Math.round(n * 0.1) : 1, y1 = gat ? n : n - y0, r = gat ? Math.round(n * 0.42) : 2;
  for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) {
    // la esquina de afuera es redonda (gatillo mas que bomper); las otras, comidas
    const dentro = (a, b) => { const kk = m && m[1] === 'R' ? w - 1 - a : a, bb = b - y0, H = y1 - y0; if (a < 0 || b < y0 || a >= w || b >= y1) return false; const e = (i, j, R) => i >= R || j >= R || Math.hypot(R - i - 0.5, R - j - 0.5) <= R; return e(kk, bb, r + 1) && e(w - 1 - kk, bb, 2) && e(kk, H - 1 - bb, 2) && e(w - 1 - kk, H - 1 - bb, 2); };
    if (!dentro(x, y)) continue;
    const orilla = !dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1) || !dentro(x, y + 1);
    p(x, y, orilla ? BORDE : !dentro(x, y - 2) ? c[0] : y >= y1 - 2 ? c[2] : c[1]);
  }
  const l = m && letras(t); if (l) escribe(p, l, Math.floor((w - anchoL(l)) / 2), y0 + Math.ceil((y1 - y0 - 5) / 2), on ? TINTA : '#ffffff');
});
/** El mouse, con lo que se toca en amarillo: 'izq' · 'der' · 'med' (el clic de la ruedita) · 'rueda' (girarla: con sus flechitas). */
export const anchoRaton = (n, b) => Math.round(n * 0.72) + (Math.round(n * 0.72) % 2 ? 0 : 1) + (b === 'rueda' ? 5 : 0);
export const raton = (n, b, on) => { const W = anchoRaton(n, b), w = W - (b === 'rueda' ? 5 : 0); return pieza(`rat${n}${b}${on}`, W, n, p => {
  const r = w / 2, c = (w - 1) / 2, corte = Math.round(n * 0.46), ama = on ? '#ff8a1c' : AMA[1];   // (apretado, naranja: en blanco se perdia contra el cuerpo claro)
  const dentro = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= n) return false; const yy = y < r ? r - y - 0.5 : y > n - r ? y + 0.5 - (n - r) : 0; return Math.hypot(x + 0.5 - r, yy) <= r + 0.1; };
  for (let y = 0; y < n; y++) for (let x = 0; x < w; x++) if (dentro(x, y)) {
    const orilla = !dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1) || !dentro(x, y + 1), arriba = y < corte;
    p(x, y, orilla ? BORDE : y === corte || (arriba && x === c) ? '#30363f' : arriba && ((b === 'izq' && x < c) || (b === 'der' && x > c)) ? ama : y > n * 0.75 ? '#8f99a4' : '#c6ced5');
  }
  const q = n > 15 ? 1 : 0, y0 = Math.max(2, Math.round(n * 0.16)), h = Math.max(3, corte - y0 - 1), rueda = b === 'med' || b === 'rueda';
  p(c - 1 - q, y0 - 1, '#30363f', 3 + 2 * q, h + 2); p(c - q, y0, rueda ? ama : '#8f99a4', 1 + 2 * q, h);
  if (b === 'rueda') { const m = n >> 1; p(w + 3, m - 4, AMA[1]); p(w + 2, m - 3, AMA[1], 3, 1); p(w + 2, m + 2, AMA[1], 3, 1); p(w + 3, m + 3, AMA[1]); }
}); };
/** La punta de una flecha: `n` pixeles de base (impar). */
export const flecha = (d, n, col) => { const m = (n + 1) / 2, v = d === 'u' || d === 'd'; return pieza(`fle${d}${n}${col}`, v ? n : m, v ? m : n, p => { for (let i = 0; i < m; i++) { const k = d === 'u' || d === 'l' ? m - 1 - i : i; if (v) p(k, i, col, n - 2 * k, 1); else p(i, k, col, 1, n - 2 * k); } }); };
/** EL STICK DEL HOTAS, de costado: la base y la palanca con la empuñadura amarilla, inclinada `ix` (-1..1) y empujada `iy`; `gira`: es el TWIST (se
 *  prende el aro de la base, no la empuñadura). */
export const stickHotas = (n, ix, iy, gira, on) => pieza(`hst${n}${ix}${iy}${gira}${on}`, n, n, p => {
  const c = n >> 1, bh = Math.max(3, Math.round(n * 0.24)), yb = n - bh, w = Math.max(3, Math.round(n * 0.3)) | 1, hh = Math.round(n * 0.5), dx = Math.round(ix * n * 0.22), y0 = Math.max(0, Math.round(iy * n * 0.12)) + (iy < 0 ? 0 : 1);
  caja(p, 1, yb, n - 2, bh, gira ? AMA[0] : '#8b95a0', gira ? AMA[1] : '#4b525d', gira ? AMA[2] : '#262a32');
  for (let y = y0 + hh; y < yb + 1; y++) { const k = Math.round(dx * (yb - y) / Math.max(1, yb - y0 - hh / 2)); p(c + k - 1, y, BORDE, 4, 1); p(c + k, y, '#8b95a0', 2, 1); }
  const g = gira ? ['#a9b2bc', '#6b7380', '#363c46'] : on ? ['#ffffff', '#ffe680', AMA[1]] : AMA; caja(p, c + dx - (w >> 1), y0, w, hh, g[0], g[1], g[2], 2);
});
