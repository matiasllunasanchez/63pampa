// LAS PIEZAS DE LOS AROS DE DESTREZA (23/12/2026, el autor: "mejora visualmente los aros, tanto de disparo como de atravesar y combinado").
// Lo que ya estaba decidido no cambia: el que se atraviesa es la moneda de un peso (canto plateado, Sol de Mayo, velo amarillo), el que se rompe
// a tiros es una mira roja, el combinado es mitad y mitad, y los multiplicadores llevan las Malvinas. Lo nuevo es de que estan hechos: antes eran
// trazos planos; ahora son piezas con volumen, horneadas UNA vez por tipo y tamaño y estampadas despues (mas barato que redibujar el sol y sus 32
// rayos por aro y por cuadro). Dos capas: `canto` (el aro solo: es lo que sigue entero cuando la lona estalla) y `medio` (el velo y el dibujo).
import { ARO_COL, ARO_DORADO } from '../data/vientos.js';

const TAMS = [[160, 0.125], [64, 0.15], [26, 0.2]];   // [radio horneado, grosor del canto sobre el radio]: de lejos, mas grueso para que se lea
const MARGEN = 1.36;                                  // la mira asoma del aro
const TAU = Math.PI * 2, hechas = new Map();

/** El tubo: `paleta` de oscuro a claro, con perfil redondo y la luz de arriba. */
function tubo(g, R, w, p) {
  const r0 = R - w / 2, r1 = R + w / 2, anillo = () => { g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); };
  g.lineWidth = w + Math.max(1.5, w * 0.24); g.strokeStyle = 'rgba(6,7,9,0.88)'; anillo();
  const q = g.createRadialGradient(0, 0, r0, 0, 0, r1);
  for (const [t, c] of [[0, p[0]], [0.18, p[1]], [0.45, p[3]], [0.6, p[4]], [0.8, p[2]], [1, p[0]]]) q.addColorStop(t, c);
  g.lineWidth = w; g.strokeStyle = q; anillo();
  // la luz: arriba clara, abajo en sombra
  const l = g.createLinearGradient(0, -r1, 0, r1);
  l.addColorStop(0, 'rgba(255,255,255,0.42)'); l.addColorStop(0.32, 'rgba(255,255,255,0.06)'); l.addColorStop(0.62, 'rgba(0,0,0,0.12)'); l.addColorStop(1, 'rgba(0,0,0,0.52)');
  g.strokeStyle = l; anillo();
}
const PLATA = ['#30363f', '#7d858f', '#a3abb5', '#dfe4ea', '#ffffff'], ROJO = ['#3a0805', '#9c1d15', '#c72a20', '#f2503f', '#ffab98'], ORO = ['#4a3000', '#a8741a', '#d79a24', '#ffcf4a', '#fff0b4'];

function cantoPasa(g, R, w, fino) {
  tubo(g, R, w, PLATA);
  if (!fino) return;
  // EL ESTRIADO del canto y, por adentro, la grafila de puntitos: lo que hace moneda a una moneda
  g.strokeStyle = 'rgba(28,32,39,0.5)'; g.lineWidth = R * 0.008;
  g.beginPath(); for (let i = 0; i < 120; i++) { const a = i / 120 * TAU, c = Math.cos(a), s = Math.sin(a); g.moveTo(c * (R + w * 0.2), s * (R + w * 0.2)); g.lineTo(c * (R + w * 0.47), s * (R + w * 0.47)); } g.stroke();
  const rg = R - w * 0.5 - R * 0.04;
  for (const [c, d, k] of [['rgba(60,36,6,0.75)', R * 0.006, 0.0125], ['#f3c766', 0, 0.0105]]) { g.fillStyle = c; for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; g.beginPath(); g.arc(Math.cos(a) * rg, Math.sin(a) * rg + d, R * k, 0, TAU); g.fill(); } }
}
function cantoTiro(g, R, w, fino) {
  // LAS CUATRO MARCAS, que cruzan el aro: van debajo del tubo, en punta hacia el centro
  const marca = (an, col, e, i0, i1) => { g.save(); g.rotate(an); g.fillStyle = col; g.beginPath(); g.moveTo(R * i0, 0); g.lineTo(R * (i0 + 0.09), -e); g.lineTo(R * i1, -e); g.lineTo(R * i1, e); g.lineTo(R * (i0 + 0.09), e); g.closePath(); g.fill(); g.restore(); };
  const e = w * (fino ? 0.27 : 0.34);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; marca(a, 'rgba(6,4,4,0.85)', e + R * 0.014, 0.52, 1.3); marca(a, ROJO[3], e, 0.545, 1.285); marca(a, ROJO[4], e * 0.34, 0.6, 1.27); }
  tubo(g, R, w, ROJO);
  if (!fino) return;
  // el filete claro de adentro y la graduacion, como en un colimador
  const ri = R - w * 0.5 - R * 0.035;
  g.strokeStyle = 'rgba(255,214,204,0.85)'; g.lineWidth = R * 0.01; g.beginPath(); g.arc(0, 0, ri, 0, TAU); g.stroke();
  g.beginPath(); for (let i = 0; i < 48; i++) { if (i % 12 === 0) continue; const a = i / 48 * TAU, L = i % 4 === 0 ? 0.075 : 0.035, c = Math.cos(a), s = Math.sin(a); g.moveTo(c * ri, s * ri); g.lineTo(c * (ri - R * L), s * (ri - R * L)); } g.stroke();
}
/** El velo: casi nada en el centro —se ve lo que viene atras— y mas cargado contra el canto. */
function velo(g, R, rgb, a0, a1) {
  const q = g.createRadialGradient(0, 0, 0, 0, 0, R);
  q.addColorStop(0, `rgba(${rgb},${a0})`); q.addColorStop(0.62, `rgba(${rgb},${(a0 * 1.5).toFixed(3)})`); q.addColorStop(0.93, `rgba(${rgb},${a1})`); q.addColorStop(1, `rgba(${rgb},${a1})`);
  g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
}
/** Las Malvinas del multiplicador, con su sombra y su canto claro. */
function islas(g, R, img) {
  if (!img) return;
  const sc = Math.min(R * 1.05 / img.width, R * 0.8 / img.height), w = img.width * sc, h = img.height * sc, x = -w / 2, y = -R * 0.22 - h / 2;
  g.save(); g.shadowColor = 'rgba(10,6,0,0.8)'; g.shadowBlur = R * 0.03; g.shadowOffsetY = R * 0.02; g.drawImage(img, x, y, w, h); g.restore();
}
function medioDe(g, R, tipo, mult, o, fino) {
  if (tipo === 'tiro') {
    velo(g, R, '255,74,58', 0.07, 0.3);
    if (mult) { islas(g, R, o.tiro); return; }
    const r = Math.max(1.4, R * (fino ? 0.04 : 0.075));
    g.fillStyle = 'rgba(6,4,4,0.8)'; g.beginPath(); g.arc(0, 0, r * 1.45, 0, TAU); g.fill(); g.fillStyle = '#ff5a48'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.fillStyle = '#ffd3c8'; g.beginPath(); g.arc(-r * 0.25, -r * 0.3, r * 0.4, 0, TAU); g.fill();
    if (fino) { g.strokeStyle = 'rgba(255,120,104,0.75)'; g.lineWidth = R * 0.012; g.beginPath(); g.arc(0, 0, R * 0.17, 0, TAU); g.stroke(); }
    return;
  }
  velo(g, R, '255,216,74', 0.13, 0.4);
  if (mult) { islas(g, R, o.pasa); return; }
  g.save(); if (fino) { g.shadowColor = 'rgba(40,20,0,0.65)'; g.shadowBlur = R * 0.03; g.shadowOffsetY = R * 0.02; } o.sol(0, 0, R * 0.31, 1, g); g.restore();
}
/** LA UNION del combinado: la plata y el rojo se encuentran en dos grampas, arriba y abajo. */
function grampas(g, R, w) {
  for (const s of [-1, 1]) {
    const a = w * 0.62, h = w * 1.3, y = s * R - h / 2;
    g.fillStyle = 'rgba(6,7,9,0.9)'; g.fillRect(-a - R * 0.012, y - R * 0.012, a * 2 + R * 0.024, h + R * 0.024);
    const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, ORO[4]); q.addColorStop(0.35, ORO[3]); q.addColorStop(1, ORO[1]);
    g.fillStyle = q; g.fillRect(-a, y, a * 2, h); g.fillStyle = 'rgba(40,24,0,0.8)'; g.beginPath(); g.arc(0, y + h / 2, w * 0.17, 0, TAU); g.fill();
  }
}
function mitad(g, R, izq, pinta) { g.save(); g.beginPath(); g.rect(izq ? -2 * R : 0, -2 * R, 2 * R, 4 * R); g.clip(); pinta(); g.restore(); }

function hornear(capa, tipo, mult, i, o) {
  const [R, kw] = TAMS[i], w = R * kw, L = Math.ceil(R * MARGEN * 2), c = document.createElement('canvas'), fino = i < 2;
  c.width = c.height = L; const g = c.getContext('2d'); g.translate(L / 2, L / 2); g.lineCap = 'butt';
  const una = t => { if (capa === 'medio') medioDe(g, R, t, mult, o, fino); else (t === 'tiro' ? cantoTiro : cantoPasa)(g, R, w, fino); };
  if (tipo === 'ambos') {
    mitad(g, R, true, () => una('pasa')); mitad(g, R, false, () => una('tiro'));
    if (capa === 'canto') grampas(g, R, w);
  } else una(tipo);
  if (capa === 'canto' && mult) { g.strokeStyle = 'rgba(40,24,0,0.8)'; g.lineWidth = R * 0.05; g.beginPath(); g.arc(0, 0, R + w * 0.62, 0, TAU); g.stroke(); g.strokeStyle = ARO_DORADO.tubo; g.lineWidth = R * 0.028; g.beginPath(); g.arc(0, 0, R + w * 0.62, 0, TAU); g.stroke(); }
  return c;
}
/** La estampa de `capa` para un aro de `px` pixeles de lienzo de radio. `o`: { sol, pasa, tiro } — quien dibuja el sol y las islas teñidas. */
function pieza(capa, tipo, mult, px, o) {
  let i = TAMS.length - 1; while (i > 0 && px > TAMS[i][0] * 1.15) i--;
  // (las islas se cargan solas: hasta que estan, la pieza sin ellas no se guarda)
  const k = capa + tipo + (mult ? 'm' : '') + i; let c = hechas.get(k);
  if (!c) { c = hornear(capa, tipo, mult, i, o); if (capa === 'canto' || !mult || (o.pasa && o.tiro)) hechas.set(k, c); }
  return c;
}
/** ESTAMPA una capa del aro centrada en (cx, cy) con radios rx, ry. */
export function estampaAro(g, capa, tipo, mult, cx, cy, rx, ry, a, escala, o) {
  const c = pieza(capa, tipo, mult, Math.max(rx, ry) * escala, o), w = rx * MARGEN, h = ry * MARGEN, s = g.imageSmoothingEnabled;
  g.globalAlpha = a; g.imageSmoothingEnabled = true; g.drawImage(c, cx - w, cy - h, w * 2, h * 2); g.imageSmoothingEnabled = s;
}
/** EL ESPESOR: la cara de adentro, del fondo (bx, by, con su escala k) hasta el frente. Es lo que dice, al acercarse, si vas a pasar por el medio. */
export function espesorAro(g, tipo, cx, cy, rx, ry, bx, by, k, ancho, a) {
  const N = Math.max(2, Math.min(10, Math.ceil((Math.hypot(cx - bx, cy - by) + (1 - k) * rx) / (ancho * 0.6)))), tono = { pasa: ['#2b3038', '#5d6570'], tiro: ['#2d0705', '#8a1c14'] };
  const lado = t => { for (let i = 0; i < N; i++) { const f = i / N, q = k + (1 - k) * f; g.globalAlpha = a; g.strokeStyle = tono[t][i === N - 1 ? 1 : 0]; g.lineWidth = ancho * q; g.beginPath(); g.ellipse(bx + (cx - bx) * f, by + (cy - by) * f, rx * q, ry * q, 0, 0, TAU); g.stroke(); } };
  if (tipo !== 'ambos') { lado(tipo === 'tiro' ? 'tiro' : 'pasa'); return; }
  for (const izq of [true, false]) { g.save(); g.beginPath(); g.rect(izq ? cx - 9999 : cx, cy - 9999, 9999, 19998); g.clip(); lado(izq ? 'pasa' : 'tiro'); g.restore(); }
}
/** EL HALO de cuando venis derecho a el: un anillo de luz de su color, que respira. */
export function haloAro(g, tipo, cx, cy, rx, ry, a) {
  const pone = (col, clip) => {
    g.save(); g.globalCompositeOperation = 'lighter'; if (clip) { g.beginPath(); g.rect(clip < 0 ? cx - 9999 : cx, cy - 9999, 9999, 19998); g.clip(); }
    const n = parseInt(col.slice(1), 16), c = `${n >> 16},${n >> 8 & 255},${n & 255}`, q = g.createRadialGradient(0, 0, 0.72, 0, 0, 1.34);
    q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(0.32, `rgba(${c},0.28)`); q.addColorStop(0.45, `rgba(${c},0.55)`); q.addColorStop(0.62, `rgba(${c},0.22)`); q.addColorStop(1, `rgba(${c},0)`);
    g.translate(cx, cy); g.scale(rx, ry); g.globalAlpha = a; g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1.34, 0, TAU); g.fill(); g.restore();
  };
  if (tipo === 'ambos') { pone(ARO_COL.pasa.velo, -1); pone(ARO_COL.tiro.velo, 1); } else pone(ARO_COL[tipo === 'tiro' ? 'tiro' : 'pasa'].velo);
}
