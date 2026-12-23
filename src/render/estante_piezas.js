// LO QUE CUELGA, EN EL CUADRO DE SECUNDARIA Y EN LA RUEDA (23/12, el autor: "estos elementos visualmente se pueden mejorar un poco. ?"): las
// mismas bombas y el mismo tanque que caen de verdad (render/municion_nueva.js, tools/blender/municion_fina.py) —su silueta, su verde, su franja
// amarilla—, de costado, con la luz de arriba a la izquierda como todo el tablero. Miden 11,4 x 4 y van horneadas; solo el liquido se mueve.
import { ctx } from './ctx.js';
import { saltar } from './nombres.js';

const L = 11.4, R = 1.85, M = 1.2;
/** Medio alto (0..1) a lo largo, de la cola (0) a la nariz (1). */
const CUERPO = {
  mk17: u => u < 0.13 ? 0 : u < 0.22 ? 0.72 + 0.28 * (u - 0.13) / 0.09 : u < 0.72 ? 1 : Math.sqrt(Math.max(0, 1 - ((u - 0.72) / 0.26) ** 2)),
  brp: u => u < 0.1 ? 0.72 : u < 0.74 ? 0.8 : 0.8 * Math.pow(Math.max(0, 1 - (u - 0.74) / 0.24), 0.62),
  snakeye: u => u < 0.1 ? 0.5 : u < 0.3 ? 0.5 + 0.3 * (u - 0.1) / 0.2 : u < 0.58 ? 0.8 : 0.8 * Math.sqrt(Math.max(0, 1 - ((u - 0.58) / 0.4) ** 2)),
  tanque: u => u < 0.58 ? 0.12 + 0.88 * Math.sin(Math.PI / 2 * u / 0.58) : Math.pow(Math.max(0, 1 - ((u - 0.58) / 0.42) ** 2), 0.62),
};
const PINTURA = { mk17: ['#a9b077', '#727a47', '#33391f'], brp: ['#8c9a63', '#5c6a3c', '#283019'], snakeye: ['#97a377', '#66724a', '#2d3420'], tanque: ['#e6eae6', '#9ea7a6', '#444d50'] };
function silueta(g, f, ins = 0) {
  g.beginPath(); const N = 40;
  for (let i = 0; i <= N; i++) g.lineTo((i / N - 0.5) * L, -Math.max(0, f(i / N) * R - ins));
  for (let i = N; i >= 0; i--) g.lineTo((i / N - 0.5) * L, Math.max(0, f(i / N) * R - ins));
  g.closePath();
}
const tono = (g, [a, b, c], r = R) => { const d = g.createLinearGradient(0, -r, 0, r); d.addColorStop(0, b); d.addColorStop(0.24, a); d.addColorStop(0.5, b); d.addColorStop(1, c); return d; };
const X0 = -L / 2, en = u => X0 + u * L;
/** LAS ALETAS DE LA COLA, detras del cuerpo. */
function cola(g, q, P) {
  g.fillStyle = tono(g, P);
  if (q === 'mk17') { g.fillRect(en(0.1), -0.9, 0.8, 1.8); g.beginPath(); g.roundRect(en(0), -R, L * 0.14, 2 * R, 0.25); g.fill(); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(en(0.125), -R, 0.22, 2 * R); }
  else { const a = q === 'tanque' ? 0.17 : q === 'snakeye' ? 0.32 : 0.19, h = q === 'tanque' ? 1.75 : R;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(en(0), s * h); g.lineTo(en(a * 0.62), s * h); g.lineTo(en(a), s * 0.7); g.lineTo(en(0), s * 0.3); g.closePath(); g.fillStyle = s < 0 ? P[0] : P[2]; g.fill(); }
    g.fillStyle = P[1]; g.fillRect(en(0), -0.22, L * a, 0.44); }
}
/** Las franjas, recortadas al cuerpo y con su sombra abajo. */
function franja(g, u, an, col) { g.fillStyle = col; g.fillRect(en(u), -R, an, 2 * R); const s = g.createLinearGradient(0, -R, 0, R); s.addColorStop(0.35, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,0.6)'); g.fillStyle = s; g.fillRect(en(u), -R, an, 2 * R); }
function borde(g, f, dibCola) {   // la sombra que tira sobre el fondo: el mismo bulto, corrido
  g.save(); g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 2.5; g.shadowOffsetX = 2; g.shadowOffsetY = 3; g.fillStyle = '#0a0d0f'; silueta(g, f, -0.22); g.fill(); g.restore();
}
function dibuja(g, q) {
  const P = PINTURA[q], f = CUERPO[q];
  borde(g, f); cola(g, q, P);
  g.save(); silueta(g, f); g.fillStyle = tono(g, P); g.fill(); g.clip();
  if (q === 'mk17') { franja(g, 0.74, 0.75, '#ffc93a'); franja(g, 0.85, 0.3, '#c8442c'); }
  if (q === 'brp') { franja(g, 0.2, 0.28, '#c9cdb0'); franja(g, 0.7, 0.6, '#ffc93a'); }
  if (q === 'snakeye') { franja(g, 0.31, 0.25, '#20261a'); franja(g, 0.76, 0.6, '#ffc93a'); }
  if (q === 'tanque') for (const u of [0.36, 0.6]) { g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(en(u), -R, 0.18, 2 * R); }
  g.fillStyle = 'rgba(255,255,240,0.5)'; g.fillRect(en(q === 'mk17' ? 0.2 : 0.3), -R * 0.62, L * 0.4, 0.22);   // el brillo del lomo
  g.restore();
  if (q !== 'tanque') { g.fillStyle = '#d5dad2'; g.beginPath(); g.roundRect(en(0.955), -0.38, 0.75, 0.76, 0.2); g.fill();   // la espoleta
    g.fillStyle = '#20262a'; for (const u of [0.42, 0.56]) g.fillRect(en(u), -R * f(u) - 0.32, 0.5, 0.42); }                  // las dos orejas de colgar
  saltar(g, en(0.2), -R, L * 0.5, 2 * R, 4, q.length * 131 + 7);
}
function pega(horno, clave, dib, x, y) {
  const w = L + 2 * M, h = 2 * R + 2 * M, c = horno('pieza:' + clave, w, h, (g, k) => { g.translate(w / 2, h / 2); dib(g, k); }); if (!c) return false;
  ctx.drawImage(c, x - w / 2, y - h / 2, w, h); return true;
}
export function bombaPieza(cual, x, y, horno) { const q = CUERPO[cual] && cual !== 'tanque' ? cual : 'mk17'; return pega(horno, q, g => dibuja(g, q), x, y); }

/** EL TANQUE: la chapa de verdad, y en el medio la mirilla a lo largo, negra, con el combustible (21/12, el autor: "negro lleno de combustible…
 *  y qe se note qe es liquido"): se mece con el alabeo. `nivel` 0..1. */
const MIRA = { x0: en(0.17), x1: en(0.88), ins: 0.52 };
export function tanquePieza(x, y, nivel, on, alabeo, t, horno) {
  if (!pega(horno, 'tanque', g => {
    dibuja(g, 'tanque'); g.fillStyle = '#5d666a'; g.fillRect(en(0.42), -R - 0.35, 2.2, 0.5);   // el pilon
    g.save(); g.beginPath(); g.rect(MIRA.x0 - 0.14, -R, MIRA.x1 - MIRA.x0 + 0.28, 2 * R); g.clip(); silueta(g, CUERPO.tanque, MIRA.ins - 0.14); g.fillStyle = '#23292b'; g.fill(); silueta(g, CUERPO.tanque, MIRA.ins); g.fillStyle = '#040506'; g.fill(); g.restore();
  }, x, y)) return false;
  ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.rect(MIRA.x0, -R, MIRA.x1 - MIRA.x0, 2 * R); ctx.clip(); silueta(ctx, CUERPO.tanque, MIRA.ins); ctx.clip();
  const h = R - MIRA.ins, top = h - nivel * 2 * h * 0.92, inc = Math.max(-0.9, Math.min(0.9, -(alabeo || 0) * 0.5)), yS = u => top + inc * u / L + Math.sin(u * 1.7 + t * 5) * 0.16;
  if (nivel > 0.01) {
    ctx.beginPath(); ctx.moveTo(X0, R); for (let u = X0; u <= -X0 + 0.01; u += 0.5) ctx.lineTo(u, yS(u)); ctx.lineTo(-X0, R); ctx.closePath();
    const g = ctx.createLinearGradient(0, top, 0, h); g.addColorStop(0, on ? '#93b06a' : '#75895a'); g.addColorStop(1, on ? '#45592f' : '#374527'); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(228,246,184,0.9)'; ctx.lineWidth = 0.26; ctx.beginPath(); for (let u = X0; u <= -X0 + 0.01; u += 0.5) ctx.lineTo(u, yS(u)); ctx.stroke();
    ctx.fillStyle = 'rgba(220,240,180,0.65)'; for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1; ctx.beginPath(); ctx.arc(-2.4 + k * 2.3 + Math.sin(t * 3 + k) * 0.2, h - 0.2 - u * (h - top), 0.2, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(X0 + 3.4, -h * 0.72, L * 0.42, 0.24);   // el reflejo del vidrio
  ctx.restore(); return true;
}

/** EL CARTUCHO DE CHAFITAS: el tubo de aluminio con sus dos tapas, y por la ventana las tiras, cada una con su luz. */
export const cartuchoPieza = (x, y, horno) => pega(horno, 'chafitas', g => {
  const l = 10.6, r = 1.8, x0 = -l / 2, caja = (a, b, rr, q) => { g.beginPath(); g.roundRect(a, -rr, b - a, 2 * rr, q); };
  g.save(); g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 2.5; g.shadowOffsetX = 2; g.shadowOffsetY = 3; g.fillStyle = '#0a0d0f'; caja(x0 - 0.2, -x0 + 0.2, r + 0.2, 0.7); g.fill(); g.restore();
  g.fillStyle = tono(g, ['#f2f6f7', '#9ba6ab', '#363f44'], r); caja(x0, -x0, r, 0.55); g.fill();
  const v0 = x0 + 1.75, v1 = -x0 - 1.75, vr = r - 0.42;
  g.fillStyle = '#080c0f'; g.fillRect(v0, -vr, v1 - v0, 2 * vr); g.save(); g.beginPath(); g.rect(v0, -vr, v1 - v0, 2 * vr); g.clip();
  const T = ['#ffffff', '#a9cfdd', '#5f8797', '#dceef4', '#7fc6d8'];
  for (let i = 0; i < 9; i++) { g.save(); g.translate(v0 + 0.1 + i * 0.87, 0); g.rotate(0.46 + ((i * 5) % 3 - 1) * 0.07); g.fillStyle = 'rgba(0,0,0,0.7)'; g.fillRect(0.24, -1.7, 0.16, 3.4); g.fillStyle = T[(i * 3) % 5]; g.fillRect(-0.24, -1.7, 0.5, 3.4); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(-0.24, -1.7, 0.13, 3.4); g.restore(); }
  const s = g.createLinearGradient(0, -vr, 0, vr); s.addColorStop(0, 'rgba(0,0,0,0.6)'); s.addColorStop(0.35, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,0.45)'); g.fillStyle = s; g.fillRect(v0, -vr, v1 - v0, 2 * vr);
  g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(v0, -vr * 0.62, v1 - v0, 0.22); g.restore();
  g.fillStyle = 'rgba(0,0,0,0.5)'; for (const u of [x0 + 0.75, v0 - 0.3, v1 + 0.12, -x0 - 0.95]) g.fillRect(u, -r, 0.2, 2 * r);
}, x, y);

/** EL LUGAR VACIO: el soporte del pilon con sus dos ganchos abiertos. */
export const pilonPieza = (x, y, horno) => pega(horno, 'pilon', g => {
  g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(-3.9, -1.15, 8, 1.3); g.fillStyle = tono(g, ['#aab4b9', '#6c767b', '#343c40'], 1.6); g.beginPath(); g.roundRect(-4.1, -1.6, 8.2, 1.25, 0.35); g.fill();
  g.fillStyle = '#1c2225'; for (const u of [-3.2, 0, 3.2]) { g.beginPath(); g.arc(u, -1, 0.22, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = '#929ca1'; g.lineWidth = 0.42; g.lineCap = 'round'; for (const u of [-1.9, 1.9]) { g.beginPath(); g.moveTo(u, -0.35); g.lineTo(u, 0.5); g.arc(u + 0.5, 0.5, 0.5, Math.PI, Math.PI * 0.25, true); g.stroke(); }
}, x, y);
