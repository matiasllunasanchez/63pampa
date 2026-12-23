// EL SELECTOR DE SECUNDARIA (23/12/2026, el autor: "el selector de arma secundaria se puede mejorar un poco tambien / y variar segun avion"). Era una
// chapa plana, la misma en todos. Ahora cada renglon es una VENTANITA hundida con su vidrio, que se enciende por atras del color de su lampara cuando
// es lo elegido, y al lado va el MANDO con que ese avion elige: palancas, una perilla, palancas con tapa o teclas que se hunden. Lo que se lee no
// cambio: el nombre arriba, la lampara, cuantos quedan y el dibujo (render/hud.js estanteLuces, que pone los iconos).
//
// QUE LLEVA CADA AVION ES DISEÑO NUESTRO: no se encontro documentacion de esos paneles (23/12). El Super Etendard tiene el suyo (tablero_su.js).
//
// Una sola luz, de arriba a la izquierda, como los relojes (caja_reloj.js). Todo horneado: por cuadro son unos diez drawImage.
import { ctx } from './ctx.js';

const TAU = Math.PI * 2, FH = 5.6, Y0 = 6.5, R = 2.5;                 // el alto de un renglon, donde empieza el primero y el radio de la chapa
export const RENGLON = { FH, Y0, LAMP: 2.6, NUM: 4.7 };
const MANDO = { sky: 'palanca', a4c: 'perilla', a4q: 'tapa', dagger: 'tecla', mirage: 'tecla' };
const CHAPA = { palanca: ['#3a332d', '#25201c'], perilla: ['#343a33', '#20251f'], tapa: ['#323a42', '#1e242a'], tecla: ['#2f3436', '#1b1f21'] };
export const mandoDe = av => MANDO[av] || 'palanca';
/** La ventanita de un renglon, desde la esquina de la caja: [x, ancho, el centro del dibujo]. Las teclas ocupan todo; los otros dejan lugar al mando. */
export const ventana = m => (m === 'tecla' ? [6.9, 13.6, 13.7] : [6.9, 10.2, 12]);
const XM = 19.3, ALTO = FH - 0.8;
let horno = null;
const pega = (clave, x, y, w, h, m, dib) => { const c = horno('sec:' + clave, w + 2 * m, h + 2 * m, (g, k) => { g.translate(m, m); dib(g, k); }); if (c) ctx.drawImage(c, x - m, y - m, w + 2 * m, h + 2 * m); };
const lin = (g, x0, y0, x1, y1, cs) => { const d = g.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => d.addColorStop(i / (cs.length - 1), c)); return d; };
const caja = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const disco = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const yVent = i => Y0 + i * FH + 0.4;

/** Un hueco: el canto oscuro arriba y claro abajo, el fondo y la sombra corta que tira el borde. */
function hueco(g, x, y, w, h, r, fondo, k) {
  g.lineWidth = 0.55; g.strokeStyle = lin(g, x, y, x + w, y + h, ['rgba(0,0,0,0.8)', 'rgba(0,0,0,0.4)', 'rgba(255,255,255,0.3)']); caja(g, x, y, w, h, r); g.stroke();
  g.fillStyle = fondo; caja(g, x, y, w, h, r); g.fill();
  g.save(); caja(g, x, y, w, h, r); g.clip();
  g.fillStyle = lin(g, 0, y, 0, y + 1.7, ['rgba(0,0,0,0.6)', 'rgba(0,0,0,0)']); g.fillRect(x, y, w, 1.7); g.fillStyle = lin(g, x, 0, x + 1.2, 0, ['rgba(0,0,0,0.42)', 'rgba(0,0,0,0)']); g.fillRect(x, y, 1.2, h);
  g.restore();
}
function chapa(g, k, w, C, m, remache) {
  const [a, b] = CHAPA[m], [vx, vw] = ventana(m), p = 1 / k;
  hueco(g, 0.3, 0.3, w - 0.6, C - 0.6, R, lin(g, 0, 0, w * 0.6, C, [a, b]), k);
  if (m !== 'tecla') for (let i = 0; i < 3; i++) hueco(g, vx, yVent(i), vw, ALTO, 0.8, '#0c0e0f', k);
  // lo grabado alrededor del mando
  g.lineWidth = p * 1.5; g.lineCap = 'butt';
  const raya = (x0, y0, x1, y1) => { for (const [d, c] of [[p, 'rgba(255,255,255,0.12)'], [0, 'rgba(0,0,0,0.6)']]) { g.strokeStyle = c; g.beginPath(); g.moveTo(x0, y0 + d); g.lineTo(x1, y1 + d); g.stroke(); } };
  if (m === 'perilla') for (const s of [-1, 1]) raya(XM - 1.9, Y0 + FH + s * 1.75, XM - 2.1, Y0 + FH + s * FH / 2);
  if (m === 'palanca' || m === 'tapa') raya(XM - 1.4, Y0 + FH, XM + 1.4, Y0 + FH);
  if (m !== 'tecla') raya(XM - 1.4, Y0 + 2 * FH, XM + 1.4, Y0 + 2 * FH);
  for (const [x, y] of [[1.7, 1.7], [w - 1.7, 1.7], [1.7, C - 1.7], [w - 1.7, C - 1.7]]) remache(g, x, y);
}
function luzVentana(g, w, h, col) {   // la lamparita de atras: mas fuerte al medio, y el filo de la ventana apenas prendido
  g.save(); caja(g, 0, 0, w, h, 0.8); g.clip(); g.translate(w / 2, h / 2); g.scale(1, h / w);
  const d = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.62); d.addColorStop(0, col + 'b8'); d.addColorStop(0.55, col + '6c'); d.addColorStop(1, col + '26'); g.fillStyle = d; g.fillRect(-w, -w, 2 * w, 2 * w); g.restore();
  g.strokeStyle = col + '80'; g.lineWidth = 0.3; caja(g, 0.15, 0.15, w - 0.3, h - 0.3, 0.7); g.stroke();
}
function vidrio(g, w, h) {   // el reflejo, en diagonal
  g.save(); caja(g, 0, 0, w, h, 0.8); g.clip(); g.fillStyle = 'rgba(225,238,245,0.09)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.62, 0); g.lineTo(w * 0.4, h); g.lineTo(0, h); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(0.8, 0.25, w - 1.6, 0.22); g.restore();
}
/** La tecla del Dagger: un acrilico que sobresale; la elegida, hundida y prendida. */
function tecla(g, w, h, col) {
  g.fillStyle = '#07090a'; caja(g, -0.35, -0.3, w + 0.7, h + 0.6, 1.1); g.fill();
  if (col) { hueco(g, 0.2, 0.2, w - 0.4, h - 0.4, 0.8, '#15110a'); g.translate(0.2, 0.2); luzVentana(g, w - 0.4, h - 0.4, col); return; }
  g.fillStyle = 'rgba(0,0,0,0.5)'; caja(g, 0.25, 0.45, w, h, 0.9); g.fill();
  g.fillStyle = lin(g, 0, 0, w * 0.3, h, ['#59636a', '#3a4247', '#262c30']); caja(g, 0, 0, w, h - 0.15, 0.9); g.fill();
  g.fillStyle = lin(g, 0, 0.6, 0, h - 0.8, ['#23292d', '#2f363a']); caja(g, 0.6, 0.55, w - 1.2, h - 1.3, 0.6); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(0.9, 0.08, w - 1.8, 0.2);
}
/** Una palanca de acero en su tuerca; `p` = -1 abajo … 1 arriba (de frente, es un circulo). */
function palanca(g, p) {
  disco(g, 0.2, 0.3, 1.5, 'rgba(0,0,0,0.5)'); g.fillStyle = lin(g, -1.4, -1.4, 1.4, 1.4, ['#c3cacd', '#6c757a', '#33393d']); g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i * TAU / 6) * 1.45, Math.sin(i * TAU / 6) * 1.45); g.closePath(); g.fill();
  disco(g, 0, 0, 0.95, '#0a0c0d');
  const y = -p * 1.95, trazo = (dx, dy, c, a, b) => { g.fillStyle = c; g.beginPath(); g.moveTo(dx - a, dy); g.lineTo(dx - b, dy + y); g.arc(dx, dy + y, b, y > 0 ? Math.PI : -Math.PI, 0, y > 0); g.lineTo(dx + a, dy); g.arc(dx, dy, a, 0, Math.PI, y <= 0 ? false : true); g.fill(); };
  trazo(0.4, 0.5, 'rgba(0,0,0,0.45)', 0.42, 0.72); trazo(0, 0, lin(g, -0.7, 0, 0.7, 0, ['#f0f3f4', '#aab2b6', '#525a5f']), 0.42, 0.7);
  disco(g, -0.2, y - 0.2, 0.24, 'rgba(255,255,255,0.9)');
}
/** La tapa roja de seguridad: cerrada tapa la palanca; `a` = 1 levantada, se la ve de canto. */
function tapa(g, a) {
  const h = 4.3 - 3.2 * a, y = -2.25;
  g.fillStyle = 'rgba(0,0,0,0.45)'; caja(g, -1.25, y + 0.35, 3.1, h + 0.1, 0.5); g.fill();
  g.fillStyle = lin(g, -1.5, y, 1.5, y + h, ['#e4604a', '#b5311f', '#6f170f']); caja(g, -1.5, y, 3, h, 0.5); g.fill();
  if (a < 0.6) { g.fillStyle = 'rgba(0,0,0,0.28)'; caja(g, -0.75, y + 0.9, 1.5, h - 1.5, 0.4); g.fill(); g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(-0.75, y + h - 0.75, 1.5, 0.18); }
  g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(-1.1, y + 0.12, 2.2, 0.2);
  g.fillStyle = '#8b9499'; g.fillRect(-1.75, y - 0.1, 0.45, 0.8); g.fillRect(1.3, y - 0.1, 0.45, 0.8);      // la bisagra
}
function perilla(g) {
  disco(g, 0.35, 0.55, 2.15, 'rgba(0,0,0,0.5)'); disco(g, 0, 0, 2.1, lin(g, -1.6, -1.6, 1.6, 1.6, ['#8b959a', '#4b5358', '#1d2124']));
  g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 0.22; for (let i = 0; i < 16; i++) { const a = i * TAU / 16; g.beginPath(); g.moveTo(Math.cos(a) * 1.75, Math.sin(a) * 1.75); g.lineTo(Math.cos(a) * 2.1, Math.sin(a) * 2.1); g.stroke(); }
  disco(g, 0, 0, 1.6, lin(g, -1.2, -1.2, 1.2, 1.2, ['#4a5257', '#282d31']));
}
function aguja(g) {   // la barra de agarre, apuntando a la izquierda, con su raya blanca
  g.fillStyle = 'rgba(0,0,0,0.5)'; caja(g, -1.85, -0.35, 3.6, 1.15, 0.5); g.fill(); g.fillStyle = lin(g, 0, -0.6, 0, 0.6, ['#aab4b9', '#6d777c', '#3b4246']); caja(g, -2.25, -0.6, 4, 1.2, 0.5); g.fill();
  g.fillStyle = '#14171a'; caja(g, -2.1, -0.36, 2.3, 0.72, 0.2); g.fill(); g.fillStyle = '#fffdf2'; caja(g, -2.05, -0.24, 2.1, 0.48, 0.15); g.fill();
}
function boton(g) {   // las chafitas no se eligen, se tiran: un pulsador
  disco(g, 0, 0, 1.5, lin(g, -1, -1, 1, 1, ['#15181a', '#3c4347', '#7d878c'])); disco(g, 0.15, 0.25, 1.15, 'rgba(0,0,0,0.6)'); disco(g, 0, 0, 1.08, lin(g, -0.8, -0.8, 0.8, 0.8, ['#7ea9bd', '#3d6175', '#1f3543'])); disco(g, -0.35, -0.38, 0.26, 'rgba(255,255,255,0.65)');
}

// el mando se mueve: una palanca tarda un instante en subir
const pos = [0, 0], giro = { a: Math.PI }; let ult = 0, cual = '';
function mueve(m, sel) {
  const t = performance.now() / 1000, dt = Math.min(0.1, t - ult), f = cual === m && t - ult < 0.5 ? 1 - Math.exp(-dt * 22) : 1; ult = t; cual = m;
  for (let i = 0; i < 2; i++) pos[i] += ((sel === i ? 1 : 0) - pos[i]) * f;
  giro.a += ((sel === 0 ? Math.PI + 0.66 : sel === 1 ? Math.PI - 0.66 : 0) - giro.a) * f;
}

/** Lo de atras de los iconos. `sel` = el renglon elegido (-1 ninguno), `col` = el color de su lampara. */
export function fondoSelector(m, x, y, w, C, sel, col, hornoHud, remache) {
  horno = hornoHud; pega('chapa:' + m, x, y, w, C, 0, (g, k) => chapa(g, k, w, C, m, remache));
  const [vx, vw] = ventana(m);
  for (let i = 0; i < 3; i++) {
    const on = i === sel, yy = y + yVent(i);
    if (m === 'tecla') pega('tecla' + (on ? col : ''), x + vx, yy, vw, ALTO, 1, g => tecla(g, vw, ALTO, on ? col : null));
    else if (on) pega('luz' + col, x + vx, yy, vw, ALTO, 0, g => luzVentana(g, vw, ALTO, col));
  }
}
/** Lo de adelante: los vidrios y los mandos. */
export function frenteSelector(m, x, y, sel, hornoHud) {
  horno = hornoHud; const [vx, vw] = ventana(m);
  for (let i = 0; i < 3; i++) pega('vidrio' + m, x + vx, y + yVent(i), vw, ALTO, 0, g => vidrio(g, vw, ALTO));
  if (m === 'tecla') return;
  mueve(m, sel);
  if (m === 'perilla') {
    const cy = y + Y0 + FH; pega('perilla', x + XM - 2.6, cy - 2.6, 5.2, 5.2, 0, g => { g.translate(2.6, 2.6); perilla(g); });
    ctx.save(); ctx.translate(x + XM, cy); ctx.rotate(giro.a - Math.PI); pega('aguja', -2.6, -2.6, 5.2, 5.2, 0, g => { g.translate(2.6, 2.6); aguja(g); }); ctx.restore();
  } else for (let i = 0; i < 2; i++) {
    const q = Math.round(pos[i] * 6) / 6, cy = y + Y0 + (i + 0.5) * FH;
    pega('palanca' + q, x + XM - 3, cy - 3.2, 6, 6.4, 0, g => { g.translate(3, 3.4); g.scale(0.86, 0.86); palanca(g, q * 2 - 1); });
    if (m === 'tapa') pega('tapa' + q, x + XM - 3, cy - 3.2, 6, 6.4, 0, g => { g.translate(3, 3.2); tapa(g, q); });
  }
  pega('boton', x + XM - 2, y + Y0 + 2.5 * FH - 2, 4, 4, 0, g => { g.translate(2, 2); boton(g); });
}
