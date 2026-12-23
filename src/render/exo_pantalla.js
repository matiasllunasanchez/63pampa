// LA PANTALLA DEL EXOCET (23/12/2026, el autor: "acorde a estar en la parte interna digital de configuracion de un exocet";
// "debe representar lo que puede medir o sentir el misil… indicadores exclusivos del misil"). UN tubo de fosforo con los sensores
// DEL MISIL, no los del avion. 'A' llena el cuadro; 'B' va en un tablero negro abajo y el avion sigue volando arriba. Aca no hay
// reglas: solo se dibuja la foto de systems/pulso.js.
//
// QUE ES CIERTO: el AM39 llevaba un radar propio en la punta, que miraba 16 grados a cada lado; una plataforma inercial; un
// radioaltimetro para ir al ras (~10 m, y ~3 al final); y un cohete de combustible solido (globalsecurity.org, exocet.htm).
// QUE ES DEL JUEGO: cargarlo con flechas, este dibujo y que el buscador ya vea ecos antes de lanzar (se prendia cerca del blanco).
// NO se encontro que sintiera radares enemigos: por eso no hay ninguno. Los ecos son barcos, sin nombre.
import { ctx, W, H, SC } from './ctx.js';
import { T } from '../core/i18n.js';
import { padInfo } from '../core/input.js';
import { conUI, fuerzaUI } from './temblor.js';
import { kitSu } from './tablero_su.js';
import { dibSombra, dibHundido } from './caja_reloj.js';
const { VF, fT, brasa } = kitSu, TAU = Math.PI * 2;
const lim = u => Math.max(0, Math.min(1, u)), suave = u => { u = lim(u); return u * u * (3 - 2 * u); }, sale = u => 1 - (1 - lim(u)) ** 3;

// donde va cada cosa, en pixeles de mundo (480 x 270). `tubo` = x, y, ancho, alto, radio; `busca` y `mar` = las dos ventanas del misil
const FORMA = {
  A: { tubo: [5, 4, 470, 262, 16], tit: [22, 26, 11.5], info: [22, 39, 9], fallas: [458, 25], busca: [22, 63, 212, 72], mar: [22, 152, 212, 37], rot: 8, filas: [256, 65, 22], ancho: 78, misil: [258, 143, 196], nombres: 176,
    tecla: [240, 220, 36], prox: [54, 24], cruz: [62, 223, 13], palabra: [128, 100, 18], lanza: [348, 221, 25], barra: 96, velo: 0 },
  B: { tubo: [10, 143, 460, 121, 11], tit: [24, 158.5, 9.4], info: [146, 158.5, 8.4], fallas: [414, 158], busca: [22, 175, 96, 80], mar: [124, 175, 66, 80], rot: 6.6, filas: null, cols: [204, 233, 72], ancho: 58, misil: [443, 252, 94, 1],
    tecla: [226, 190, 32], prox: [44, 21], cruz: [396, 191, 11], palabra: [106, 215, 14], lanza: [318, 190, 21], barra: 60, velo: 0.12, tablero: 134 },
};

// ---- lo quieto, horneado una vez por tamaño -----------------------------------------------------------------------------
const HORNO = new Map();
function horno(clave, dib) {
  const k = SC, id = clave + k; let c = HORNO.get(id); if (c) return c;
  c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
  const g = c.getContext('2d'); g.scale(k, k); dib(g, k); if (HORNO.size > 8) HORNO.clear(); HORNO.set(id, c); return c;
}
const boca = (g, [x, y, w, h, r], d = 0) => { g.moveTo(x + r, y + d); g.roundRect(x + d, y + d, w - 2 * d, h - 2 * d, Math.max(1, r - d)); };
function fondo(g, k, F, v) {
  const [x, y, w, h] = F.tubo; let n = 7; const az = () => (n = (n * 16807) % 2147483647) / 2147483647;
  // el tablero negro, con su canto de arriba y sus tornillos (el mismo del avion)
  const y0 = F.tablero || 0, l = g.createLinearGradient(0, y0, 0, H); l.addColorStop(0, '#1b1f21'); l.addColorStop(0.25, '#131617'); l.addColorStop(1, '#0a0c0d');
  g.fillStyle = l; g.fillRect(0, y0, W, H - y0);
  for (let i = 0; i < 2600; i++) { g.fillStyle = az() < 0.5 ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.13)'; g.fillRect(az() * W, y0 + az() * (H - y0), 0.6, 0.6); }
  if (y0) { g.fillStyle = '#7f8a8d'; g.fillRect(0, y0, W, 0.6); g.fillStyle = '#3b4346'; g.fillRect(0, y0 + 0.6, W, 0.9); }
  for (const [a, b] of [[5, y0 + 6], [W - 5, y0 + 6], [5, H - 5], [W - 5, H - 5]]) { g.fillStyle = '#23292b'; g.beginPath(); g.arc(a, b, 1.6, 0, TAU); g.fill(); g.strokeStyle = '#4a5457'; g.lineWidth = 0.35; g.stroke(); g.strokeStyle = '#07090a'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(a - 1, b - 0.6); g.lineTo(a + 1, b + 0.6); g.stroke(); }
  // el tubo: canto, pared, vidrio hundido
  g.save(); g.translate(x - 6, y - 6); dibSombra(g, k, 6, w, h, F.tubo[4]); g.restore();
  const m = g.createLinearGradient(x, y, x + w * 0.4, y + h); m.addColorStop(0, '#59636680'); m.addColorStop(0.3, '#23292b'); m.addColorStop(1, '#4b5558');
  g.fillStyle = '#14181a'; g.beginPath(); boca(g, F.tubo); g.fill(); g.fillStyle = m; g.fill();
  g.fillStyle = '#050706'; g.beginPath(); boca(g, F.tubo, 2.2); g.fill();
  g.save(); g.beginPath(); boca(g, F.tubo, 3.4); g.clip(); g.fillStyle = VF.fondo; g.fillRect(x, y, w, h);
  const q = g.createRadialGradient(x + w / 2, y + h / 2, 4, x + w / 2, y + h / 2, w * 0.6); q.addColorStop(0, 'rgba(38,112,52,0.36)'); q.addColorStop(0.7, 'rgba(14,52,24,0.2)'); q.addColorStop(1, 'rgba(0,6,2,0.6)'); g.fillStyle = q; g.fillRect(x, y, w, h);
  g.restore(); dibHundido(g, k, W, c => boca(c, F.tubo, 3.4));
}
function reja(g, F) {   // lo que el tubo muestra siempre: las dos ventanas y las divisiones
  g.save(); g.beginPath(); boca(g, F.tubo, 3.4); g.clip();
  for (const [x, y, w, h] of [F.busca, F.mar]) { g.fillStyle = 'rgba(60,170,75,0.09)'; g.fillRect(x, y, w, h); g.strokeStyle = VF.md; g.lineWidth = 0.8; g.strokeRect(x, y, w, h); }
  const [x, y, w, h] = F.busca; g.strokeStyle = VF.os; g.lineWidth = 0.55; g.beginPath(); for (let i = 1; i < 4; i++) { g.moveTo(x, y + h * i / 4); g.lineTo(x + w, y + h * i / 4); } for (let i = 1; i < 4; i++) { g.moveTo(x + w * i / 4, y); g.lineTo(x + w * i / 4, y + h); } g.stroke();
  g.strokeStyle = VF.md; g.lineWidth = 0.7; g.beginPath(); for (let i = 1; i < 16; i++) { const d = i % 4 ? 2 : 3.6; g.moveTo(x + w * i / 16, y + h); g.lineTo(x + w * i / 16, y + h - d); } g.stroke();
  const m = F.mar; g.beginPath(); for (let i = 1; i < 8; i++) { g.moveTo(m[0], m[1] + m[3] * i / 8); g.lineTo(m[0] + (i % 2 ? 2 : 3.6), m[1] + m[3] * i / 8); } g.stroke();
  g.fillStyle = VF.os; if (F.filas) { g.fillRect(20, 45, W - 40, 0.6); g.fillRect(20, 194, W - 40, 0.6); g.fillRect(245, 51, 0.6, 138); } else { g.fillRect(20, 162, 400, 0.5); g.fillRect(196, 166, 0.5, 90); g.fillRect(424, 150, 0.5, 107); }
  g.restore();
}
function vidrio(g, F) {
  const [x, y, w, h] = F.tubo; g.beginPath(); boca(g, F.tubo, 3.4); g.clip();
  g.fillStyle = 'rgba(0,0,0,0.17)'; for (let j = y; j < y + h; j += 1) g.fillRect(x, j, w, 0.5);
  const v = g.createLinearGradient(0, y, 0, y + h * 0.4); v.addColorStop(0, 'rgba(225,255,235,0.1)'); v.addColorStop(1, 'rgba(225,255,235,0)'); g.fillStyle = v; g.beginPath(); g.ellipse(x + w * 0.4, y, w * 0.6, h * 0.3, 0, 0, TAU); g.fill();
  const o = g.createRadialGradient(x + w / 2, y + h / 2, h * 0.5, x + w / 2, y + h / 2, w * 0.62); o.addColorStop(0, 'rgba(0,0,0,0)'); o.addColorStop(1, 'rgba(0,0,0,0.42)'); g.fillStyle = o; g.fillRect(x, y, w, h);
}

// ---- los trazos ---------------------------------------------------------------------------------------------------------
const letra = (s, x, y, z, col, al = 'left') => { const w = s.length * z * 0.8 + 4, a = al === 'center' ? w / 2 : 3;
  brasa('exo' + s + z + col + al, x, y, al === 'right' ? w : a, z + 2, al === 'left' ? w : a, z * 0.4 + 2, () => { const g = kitSu.lienzo(); g.font = fT(z); g.textAlign = al; g.fillStyle = col; g.shadowColor = col; g.shadowBlur = SC * 1.3; g.fillText(s, 0, 0); g.shadowBlur = 0; }); };
const trazo = (col, a, dib) => { ctx.strokeStyle = col; for (const [w, k] of [[a * 4, 0.16], [a * 2.2, 0.3], [a, 1]]) { ctx.lineWidth = w; const o = ctx.globalAlpha; ctx.globalAlpha = o * k; ctx.beginPath(); dib(); ctx.stroke(); ctx.globalAlpha = o; } };
const bloque = (x, y, w, h, col, luz = 0) => { ctx.fillStyle = col; if (luz) { const o = ctx.globalAlpha; ctx.globalAlpha = o * luz * 0.2; ctx.fillRect(x - 2, y - 2, w + 4, h + 4); ctx.globalAlpha = o * luz * 0.3; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); ctx.globalAlpha = o; } ctx.fillRect(x, y, w, h); };
const GIRO = { u: 0, r: 1, d: 2, l: 3 };
/** Una flecha gorda, dibujada: se lee igual en cualquier nitidez. `z` = su alto. */
function flecha(x, y, z, dir, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(dir * Math.PI / 2); ctx.fillStyle = col; const h = z / 2, c = z * 0.13, a = z * 0.4;
  ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(a, -h + a); ctx.lineTo(c, -h + a); ctx.lineTo(c, h); ctx.lineTo(-c, h); ctx.lineTo(-c, -h + a); ctx.lineTo(-a, -h + a); ctx.closePath(); ctx.fill(); ctx.restore();
}
const glifo = (tok, x, y, z, col) => { if (GIRO[tok] != null) { flecha(x, y, z * 0.62, GIRO[tok], col); return; }
  const s = !padInfo.id ? 'ENTER' : padInfo.kind === 'xbox' ? 'LB' : 'L1', f = z * (s.length > 2 ? 0.42 : 0.56); ctx.font = fT(f); ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.fillText(s, x, y + f * 0.33); };

// ---- las partes ---------------------------------------------------------------------------------------------------------
/** Cuanto va cargado el item `i`, de 0 a su cantidad de teclas, con la ultima entrando de a poco. */
const arranque = (Q, i) => { let n = 0; for (let b = 0; b < i; b++) n += Q.bars[b].toks.length; return n; };
function carga(Q, idx, i) { const a = arranque(Q, i), L = Q.bars[i].toks.length, n = Math.max(0, Math.min(L, idx - a)), u = n > 0 && Q.okIdx === idx - 1 && Q.okIdx >= a && Q.okIdx < a + L; return u ? n - 1 + sale(Q.okT / 0.32) : n; }
/** EL BUSCADOR DEL MISIL: su radar mira adelante, 16 grados a cada lado. El ancho es el rumbo y el alto, la distancia. */
function buscador(Q, F, f, listo) {
  const [x, y, w, h] = F.busca, t = Q.t, k = Q.lanza ? Q.lanza.k : 0.5, z = h / 76, ex = x + w * 0.69, ey = y + h * (0.6 - 0.42 * k), s = Math.sin(t * 2.1), d = Math.cos(t * 2.1) > 0 ? -1 : 1, sx = x + w * (0.5 + 0.5 * s);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (!listo) for (let i = 0; i < 12; i++) { ctx.globalAlpha = 0.24 * (1 - i / 12); ctx.fillStyle = VF.cl; ctx.fillRect(sx + d * i * w * 0.011 - w * 0.006, y, w * 0.012, h); } ctx.globalAlpha = 1;
  // los otros barcos: ecos chicos, que se prenden cuando el barrido los pasa
  const luz = px => 0.35 + 0.65 * Math.exp(-Math.abs(px - sx) / (w * 0.16));
  for (const [a, b] of [[0.24, -0.1], [0.5, 0.16]]) { ctx.globalAlpha = listo ? 0.3 : luz(x + w * a) * 0.8; ctx.fillStyle = VF.cl; ctx.fillRect(x + w * a - 2.4 * z, ey + h * b - 1.1 * z, 4.8 * z, 2.2 * z); } ctx.globalAlpha = 1;
  // DISTANCIA: la raya sube hasta el eco grande. RUMBO: la otra se corre hasta cruzarlo, y deja de temblar cuando la inercial queda fija
  const yy = y + h - (y + h - ey) * f[0], xx = x + w * 0.05 + (ex - x - w * 0.05) * f[1] + (1 - f[1]) * (Math.sin(t * 2.7) + Math.sin(t * 4.3)) * w * 0.012;
  ctx.fillStyle = 'rgba(125,255,106,0.09)'; ctx.fillRect(x, yy, w, y + h - yy);
  if (f[0] > 0 || idx0(Q)) trazo(f[0] >= 1 ? VF.md : VF.cl, f[0] >= 1 ? 0.8 : 1.3, () => { ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); });
  if (f[0] >= 1) trazo(f[1] >= 1 ? VF.md : VF.cl, f[1] >= 1 ? 0.8 : 1.3, () => { ctx.moveTo(xx, y); ctx.lineTo(xx, y + h); });
  if (listo) { ctx.strokeStyle = VF.luz; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -t * 34; ctx.beginPath(); ctx.moveTo(x + w / 2, y + h); ctx.lineTo(ex, ey + 8 * z); ctx.stroke(); ctx.setLineDash([]); }
  const fijo = f[0] >= 1 && f[1] >= 1; ctx.globalAlpha = fijo ? 1 : luz(ex); bloque(ex - 6 * z, ey - 1.8 * z, 12 * z, 3.6 * z, VF.luz, 1); ctx.globalAlpha = 1;
  if (fijo) { const m = 9.5 * z + (Q.bi === 2 && Q.ti === 0 ? 14 * (1 - sale(Q.okT / 0.35)) : 0), q = 4 * z; trazo(VF.luz, 1.1, () => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.moveTo(ex + a * m, ey + b * (m - q)); ctx.lineTo(ex + a * m, ey + b * m); ctx.lineTo(ex + a * (m - q), ey + b * m); } }); }
  ctx.restore(); letra(T('exo_sens_busc'), x, y - 3.4, F.rot, fijo ? VF.cl : VF.md);
}
const idx0 = Q => Q.bi === 0;
/** ALTURA: el radioaltimetro. El mar corre abajo, y el misil baja hasta quedar al ras. */
function perfil(Q, F, f, listo) {
  const [x, y, w, h] = F.mar, t = Q.t, mar = px => y + h * 0.84 + (Math.sin(px * 0.13 + t * 3.1) * 1.5 + Math.sin(px * 0.061 + t * 1.9) * 1.7) * h / 40, L = Math.min(w * 0.42, h * 1.05), mx = x + w * 0.5, my = y + h * (0.19 + 0.33 * f[2]);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.beginPath(); ctx.moveTo(x, y + h); for (let q = 0; q <= w; q += 2) ctx.lineTo(x + q, mar(x + q)); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fillStyle = 'rgba(63,181,69,0.28)'; ctx.fill();
  trazo(VF.cl, 0.9, () => { for (let q = 0; q <= w; q += 2) (q ? ctx.lineTo(x + q, mar(x + q)) : ctx.moveTo(x, mar(x))); });
  // la medida: el haz baja al agua y vuelve
  const ym = mar(mx), act = Q.bi >= 2; ctx.globalAlpha = act ? 1 : 0.45; ctx.strokeStyle = act ? VF.luz : VF.md; ctx.lineWidth = 1; ctx.setLineDash([2, 2]); ctx.lineDashOffset = -t * 14; ctx.beginPath(); ctx.moveTo(mx, my + 3); ctx.lineTo(mx, ym); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = ctx.strokeStyle; ctx.fillRect(mx - 5, ym - 0.6, 10, 1.2);
  ctx.translate(mx - L / 2, my); camMisil(ctx, 0, 0, L); ctx.fillStyle = f[2] >= 1 || act ? VF.cl : VF.md; ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
  letra(T('exo_sens_alt'), x, y - 3.4, F.rot, f[2] >= 1 ? VF.cl : VF.md);
}
function camMisil(g, x, y, L) {   // el AM39 de costado: ojiva, cuerpo, alas al medio y aletas atras (5,2 m de largo por 0,35: a escala)
  const r = L * 0.037, X = u => x + L * u; g.beginPath(); g.moveTo(X(1), y); g.quadraticCurveTo(X(0.94), y - r, X(0.87), y - r);
  g.lineTo(X(0.64), y - r); g.lineTo(X(0.52), y - r * 3); g.lineTo(X(0.42), y - r * 3); g.lineTo(X(0.42), y - r); g.lineTo(X(0.12), y - r); g.lineTo(X(0.05), y - r * 2.5); g.lineTo(X(0), y - r * 2.5);
  g.lineTo(X(0), y + r * 2.5); g.lineTo(X(0.05), y + r * 2.5); g.lineTo(X(0.12), y + r); g.lineTo(X(0.42), y + r); g.lineTo(X(0.42), y + r * 3); g.lineTo(X(0.52), y + r * 3); g.lineTo(X(0.64), y + r); g.lineTo(X(0.87), y + r); g.quadraticCurveTo(X(0.94), y + r, X(1), y); g.closePath();
}
// EL MISIL POR DENTRO: cada parte se prende con lo que cargas. (Que lleva las cuatro es cierto; el lugar de cada una, un esquema)
const PARTES = [[0, 0.36, 'exo_sens_motor', -1], [0.36, 0.56, 'exo_sens_alt', 2], [0.56, 0.78, 'exo_sens_iner', 1], [0.78, 1, 'exo_sens_busc', 0]];
function misil(Q, F, f, listo) {
  const [x, y, L, parado] = F.misil, late = listo && Math.sin(Q.t * 9) > 0; ctx.save(); ctx.translate(x, y); if (parado) ctx.rotate(-Math.PI / 2);
  for (const [a, b, , i] of PARTES) { const u = i < 0 ? (listo ? 1 : 0) : f[i]; if (u <= 0) continue; ctx.save(); ctx.beginPath(); ctx.rect(L * a, -L, L * (b - a) * u, L * 2); ctx.clip(); camMisil(ctx, 0, 0, L); ctx.fillStyle = i < 0 ? (late ? VF.amb : '#ffd68a') : u < 1 ? VF.luz : VF.cl; ctx.fill(); ctx.restore(); }
  ctx.strokeStyle = VF.cl; for (const [w, k] of [[3.2, 0.14], [1.8, 0.26], [0.8, 0.9]]) { ctx.lineWidth = w; ctx.globalAlpha = k; camMisil(ctx, 0, 0, L); ctx.stroke(); } ctx.globalAlpha = 1;
  ctx.fillStyle = VF.fondo; for (const [a] of PARTES.slice(1)) ctx.fillRect(L * a - 0.6, -L * 0.034, 1.2, L * 0.068);
  ctx.restore();
  if (F.nombres) for (const [a, b, n, i] of PARTES) { const on = i < 0 ? listo : f[i] >= 1, cx = x + L * (a + b) / 2; ctx.fillStyle = on ? VF.cl : VF.os; ctx.fillRect(cx - 0.4, y + L * (a === 0.36 ? 0.125 : 0.1), 0.8, F.nombres - 7 - y - L * (a === 0.36 ? 0.125 : 0.1)); letra(T(n), cx + (i === 0 ? 5 : 0), F.nombres, 6.8, on ? (i < 0 ? VF.amb : VF.luz) : VF.md, 'center'); }
}
function items(Q, F, its, c, act) {
  its.forEach((it, i) => {
    const n = it.n, on = i === act, ok = c[i] >= n - 1e-6 && act !== i, col = ok || on ? VF.cl : VF.md, w = (F.ancho - (n - 1) * 2) / n;
    const celda = (x, y, h) => { for (let k = 0; k < n; k++) { const u = lim(c[i] - k), a = x + k * (w + 2); ctx.fillStyle = VF.off; ctx.fillRect(a, y, w, h); ctx.strokeStyle = on ? VF.md : VF.os; ctx.lineWidth = 0.5; ctx.strokeRect(a, y, w, h); if (u > 0) bloque(a, y, w * u, h, ok ? VF.cl : VF.luz, 0.8); } };
    if (F.filas) { const [x, y0, p] = F.filas, y = y0 + i * p; if (on) { ctx.fillStyle = 'rgba(125,255,106,0.1)'; ctx.fillRect(x - 5, y - 12, 210, 18); bloque(x - 5, y - 12, 1.6, 18, VF.luz, 1); }
      letra(it.label, x + 2, y, 10.5, col); celda(x + 72, y - 8.2, 9.4); if (ok) letra('✓ ' + T(it.key === 'rumbo' ? 'exo_listo' : 'exo_lista'), x + 157, y, 9, VF.luz); }
    else { const [x0, y, p] = F.cols, x = x0 + i * p; if (on) { ctx.fillStyle = 'rgba(125,255,106,0.1)'; ctx.fillRect(x - 3, y - 10, p - 5, 28); bloque(x - 3, y + 17, p - 5, 1.2, VF.luz, 0.8); }
      letra(it.label, x + 1, y, 8.6, col); celda(x + 1, y + 5, 9); if (ok) letra('✓', x + p - 12, y, 8.6, VF.luz, 'right'); }
  });
}
/** Desde donde lanzaste y cuanto pide: lejos es mas largo. */
function info(Q) {
  const l = Q.lanza; if (!l) return ''; const n = arranque(Q, 3), km = l.km < 10 ? l.km.toFixed(1) : Math.round(l.km);
  return T('exo_dist', { km }) + ' · ' + T(l.k > 0.66 ? 'exo_lejos' : l.k > 0.33 ? 'exo_medio' : 'exo_cerca', { n });
}
function cruceta(Q, F, tok) {
  const [x, y, L] = F.cruz, h = Q.cruzT != null && Q.cruzT < 0.16;
  for (const [k, dx, dy] of [['u', 0, -1], ['d', 0, 1], ['l', -1, 0], ['r', 1, 0]]) {
    const ap = h && Q.cruzTok && Q.cruzTok.toLowerCase() === k, va = tok === k, cx = x + dx * L, cy = y + dy * L, m = L / 2 - 0.7, col = ap ? (Q.cruzOk ? VF.luz : VF.roja) : va ? VF.cl : null;
    if (col) bloque(cx - m, cy - m, 2 * m, 2 * m, col, 0.8); else { ctx.strokeStyle = VF.os; ctx.lineWidth = 0.7; ctx.strokeRect(cx - m, cy - m, 2 * m, 2 * m); }
    flecha(cx, cy, L * 0.56, GIRO[k], col ? VF.fondo : VF.md);
  }
}
function teclas(Q, F, toks, idx, listo) {
  const [x, y, Z] = F.tecla, [paso, chica] = F.prox, malo = Q.errIdx === idx && (Q.fase !== 'prueba' || Q.errT < 0.4), tope = F.cruz[0] > x ? F.cruz[0] - F.cruz[2] * 2 - 6 : W - 18;
  // las que vienen: solo el contorno. La primera de cada item lleva su nombre
  for (let i = idx; i < toks.length; i++) {
    const d = i - Q.ci; if (i === idx && !(d > 0.5)) continue; const cx = x + (Z - chica) * 0.5 + d * paso, r = chica / 2, an = toks[i].tok === 'Z' ? r * 1.6 : r; if (cx + an > tope) break;
    ctx.globalAlpha = Math.max(0.5, 1 - d * 0.13); ctx.strokeStyle = VF.md; ctx.lineWidth = 1; ctx.fillStyle = VF.off; ctx.fillRect(cx - an, y - r, an * 2, chica); ctx.strokeRect(cx - an, y - r, an * 2, chica); glifo(toks[i].tok, cx, y, chica, VF.cl); ctx.globalAlpha = 1;
    if (toks[i].primero && F.filas) letra(toks[i].label, cx, y - r - 4, 7, VF.md, 'center');
  }
  // la que toca: un bloque lleno, lo mas claro de toda la pantalla
  const k = lim(1 - Q.hb / Math.max(0.05, Q.hbPer || 0.95)), llega = lim(1 - (idx - Q.ci)), z = Z * (0.72 + 0.28 * llega), an = toks[idx] && toks[idx].tok === 'Z' ? z * 1.55 : z, X = x + (idx - Q.ci) * paso + (an - z) * (F.filas ? 0 : 0.28);
  if (toks[idx]) {
    const q = malo ? Q.errT / 0.4 : 0, tx = malo ? (Math.sin(q * 97) + Math.sin(q * 53)) * 2.2 * (1 - lim(q)) * fuerzaUI() : 0, col = malo ? VF.roja : listo && Math.sin(Q.t * 9) > 0.2 ? '#ffffff' : '#e6ffdc';
    ctx.globalAlpha = 0.1 + 0.16 * k; bloque(X + tx - an / 2 - 5, y - z / 2 - 5, an + 10, z + 10, malo ? VF.roja : VF.cl); ctx.globalAlpha = 1; bloque(X + tx - an / 2, y - z / 2, an, z, col, 1);
    glifo(toks[idx].tok, X + tx, y, z, malo ? '#ffffff' : '#031006');
  }
  // la acertada se va para la izquierda, apagandose
  if (Q.okIdx >= 0 && Q.okT < 0.22 && toks[Q.okIdx]) { const u = Q.okT / 0.22; ctx.globalAlpha = 1 - u; ctx.strokeStyle = VF.luz; ctx.lineWidth = 1.4; const r = Z / 2 * (1 + u * 0.35); ctx.strokeRect(x - r, y - r, 2 * r, 2 * r); ctx.globalAlpha = 1; }
  // el tiempo de esta tecla
  const fr = Q.fase === 'prueba' && Q.beatMax ? lim(1 - Q.beatT / Q.beatMax) : 0, bw = F.barra, bx = (F.filas ? x : X) - bw / 2, by = y + Z / 2 + 7; ctx.fillStyle = VF.off; ctx.fillRect(bx, by, bw, 4); ctx.strokeStyle = VF.os; ctx.lineWidth = 0.5; ctx.strokeRect(bx, by, bw, 4);
  if (fr > 0) bloque(bx, by, bw * fr, 4, fr < 0.3 ? VF.roja : VF.amb, 0.6);
}

/** La pantalla entera. `iT` = segundos desde que empezo la entrada (Infinity si ya paso); `I` = EXO_INTRO; `v` = 'A' | 'B'. */
export function drawExoPantalla(Q, its, toks, iT, I, v = 'B') {
  const F = FORMA[v] || FORMA.B, llega = suave(iT / I.FADE), u = lim((iT - I.FADE) / I.LLENA), rojo = Q.fase === 'rojo' ? lim(Q.errT / 0.95) : 0;
  const idx = arranque(Q, Math.min(Q.bi, Q.bars.length)) + Q.ti;
  if (F.velo) { ctx.globalAlpha = llega * F.velo; ctx.fillStyle = '#04070a'; ctx.fillRect(0, 0, W, H); }
  const baja = F.tablero ? (1 - llega) * (H - F.tablero + 4) : 0; ctx.globalAlpha = F.tablero ? 1 : llega;
  ctx.drawImage(horno('fondo' + v, (g, k) => fondo(g, k, F, v)), 0, baja, W, H); ctx.globalAlpha = 1;
  if (llega < 1) { if (F.tablero) ctx.drawImage(horno('vidrio' + v, g => vidrio(g, F)), 0, baja, W, H); return; }
  // EL TUBO SE PRENDE: una raya que se abre. Y si se pierde, se cierra igual
  const [x, y, w, h] = F.tubo, cierra = rojo > 0.45 ? 1 - suave((rojo - 0.45) / 0.4) : 1, abre = Math.max(0.012, suave(u / 0.3) * cierra), cy = y + h / 2;
  ctx.save(); ctx.beginPath(); ctx.rect(x, cy - h / 2 * abre, w, h * abre); ctx.clip(); ctx.beginPath(); boca(ctx, F.tubo, 3.4); ctx.clip();
  ctx.drawImage(horno('reja' + v, g => reja(g, F)), 0, 0, W, H);
  const c = [0, 1, 2].map(i => carga(Q, idx, i)), f = c.map((v, i) => v / Q.bars[i].toks.length), listo = Q.bi >= 3, act = Q.bi, err = Q.errIdx >= 0 && Q.errT < 0.3 && Q.fase === 'prueba' ? 1 - Q.errT / 0.3 : rojo ? 1 - rojo : 0;
  conUI(() => {
    ctx.save(); if (err) ctx.translate(Math.sin(Q.errT * 190) * 3 * err * fuerzaUI(), 0);
    const [tx, ty, tz] = F.tit; letra(T('exo_titulo'), tx, ty, tz, VF.luz); letra(info(Q), ...F.info, iT < Q.intro && Math.sin(Q.t * 8) > 0 ? VF.luz : Q.lanza && Q.lanza.k > 0.66 ? VF.amb : VF.cl);   // (lejos, en ambar: pide mas)
    const [fx, fy] = F.fallas, qd = Math.max(0, Q.perdon - Q.errs); for (let i = 0; i < Q.perdon; i++) { const a = fx - (Q.perdon - i) * 9; if (i < qd) bloque(a, fy - 6, 6, 6, VF.roja, 0.6); else { ctx.strokeStyle = '#6b2119'; ctx.lineWidth = 0.7; ctx.strokeRect(a, fy - 6, 6, 6); } } letra(T('pulso_fallas'), fx - Q.perdon * 9 - 4, fy, 7, VF.md, 'right');
    if (u > 0.3) buscador(Q, F, f, listo); if (u > 0.42) perfil(Q, F, f, listo);
    if (u > 0.5) { items(Q, F, its, c, act); misil(Q, F, f, listo); }
    if (u > 0.7) { cruceta(Q, F, toks[idx] && toks[idx].tok); teclas(Q, F, toks, idx, listo); }
    if (listo) { const [px, py, pz] = F.lanza; cartel(T('exo_lanzar'), px, py, pz, Math.sin(Q.t * 9) > 0 ? VF.luz : VF.cl, 1); }
    if (Q.intro > 0 && iT < Infinity) { const i = Math.floor((iT - I.FADE - I.LLENA) / I.CUENTA); if (i >= 0 && i < 3) { const q = (iT - I.FADE - I.LLENA) / I.CUENTA - i; cartel(T(['exo_prep', 'exo_listos', 'exo_ya'][i]), F.palabra[0], F.palabra[1], F.palabra[2], i < 2 ? VF.cl : VF.luz, i < 2 ? 1 : 1 - lim((q - 0.5) / 0.5)); } }
    ctx.restore();
  });
  if (err) { ctx.globalAlpha = 0.2 * err; ctx.fillStyle = VF.roja; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1; }
  if (abre < 0.9) { ctx.globalAlpha = 1 - abre; bloque(x, cy - h / 2 * abre, w, 1.4, VF.luz, 1); bloque(x, cy + h / 2 * abre - 1.4, w, 1.4, VF.luz, 1); ctx.globalAlpha = 1; }
  ctx.restore();
  ctx.drawImage(horno('vidrio' + v, g => vidrio(g, F)), 0, 0, W, H);
}
/** Una palabra grande en video inverso: negra sobre fosforo. */
function cartel(s, x, y, z, col, a) { ctx.font = fT(z); const w = ctx.measureText(s).width + z * 0.7; ctx.globalAlpha = a; bloque(x - w / 2, y - z * 0.62, w, z * 1.24, col, 1); ctx.textAlign = 'center'; ctx.fillStyle = '#031006'; ctx.fillText(s, x, y + z * 0.34); ctx.globalAlpha = 1; }
