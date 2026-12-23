// LA LLUVIA NUEVA (22/12/2026, el autor: "Mejora la calidad de la lluvia… si voy muy rapido de frente la llvuia debe pasar de caer hacia abajo ahacia
// el frente y las gotas ya irian desde el centro haacia afuera"). Va con UPGRADE; apagado, render/rain.js como siempre.
//
// Las gotas viven en metros, en tres cajas de profundidad delante del ojo, y se mueven con la suma de lo que CAEN y lo que el avion AVANZA. La
// perspectiva hace el resto: lento, todas caen; rapido, salen de un punto cada vez mas cerca del horizonte y se abren hacia los bordes. Ese mismo
// punto (`flujo`) manda en el agua del vidrio, asi las dos van siempre para el mismo lado.
import { ctx, W, H, HOR, F, SC } from './ctx.js';
import { theme } from './theme.js';
import { run } from '../core/run.js';
import { cfg, plane } from '../core/state.js';
import { KMH_U } from '../data/tuning.js';
import { mez } from './paredes.js';
import { juntaGotas, tiembla } from './gotas_vidrio.js';
import { gotasEnElMar, cortinas } from './lluvia_mar.js';

const TAU = Math.PI * 2, CAE = 9.5, EXPO = 1 / 13;       // caida (m/s) y cuanto dura abierta la "camara": el largo de la raya
// cada caja: z cerca y lejos (m), gotas en TORMENTA, grosor, alfa de la raya entera y de su cabeza
const CAJAS = [{ a: 26, b: 62, n: 300, g: 0.5, t: 0.17, c: 0.18 }, { a: 10, b: 26, n: 170, g: 0.75, t: 0.20, c: 0.28 }, { a: 3.4, b: 10, n: 60, g: 1.1, t: 0.17, c: 0.32 }];
const CUANTA = [0, 0.3, 0.62, 1];
for (const c of CAJAS) { c.x = c.b * W / 2 / F * 1.1; c.y = c.b * H / 2 / F * 1.25; c.gotas = []; }
const V = { x: 0, y: CAE, z: 0 };
export const flujo = { cx: W / 2, cy: -1e4, rap: 0, hay: 0 };
/** Cuanto viene de frente, segun la velocidad (km/h): poco hasta el crucero, casi todo a fondo. */
export const deFrente = kmh => Math.min(75, 9 * (kmh / 400) ** 2);
const azar = (c, p) => { p.x = (Math.random() * 2 - 1) * c.x; p.y = (Math.random() * 2 - 1) * c.y; p.z = c.a + Math.random() * (c.b - c.a); return p; };

export function stepLluvia(dt, llueve, ang, rapida) {
  const n = CUANTA[llueve] || 0, cae = CAE * (rapida ? 1.5 : 1), fr = deFrente((run.spd || 0) * KMH_U) * (run.boost ? 1.25 : 1);
  V.z += (fr - V.z) * Math.min(1, dt * 3); V.x = -Math.sin(ang) * cae; V.y = Math.cos(ang) * cae;
  const z = Math.max(0.05, V.z); flujo.cx = W / 2 - F * V.x / z; flujo.cy = HOR - F * V.y / z; flujo.rap = Math.min(1, V.z / 50);
  for (const c of CAJAS) {
    const m = Math.round(c.n * n), g = c.gotas; while (g.length > m) g.pop(); while (g.length < m) g.push(azar(c, {}));
    const dz = V.z * dt, L = c.b - c.a;
    for (const p of g) {
      p.x += V.x * dt; p.y += V.y * dt; p.z -= dz;
      if (p.z < c.a) { azar(c, p); p.z = c.b - ((c.a - p.z) % L) - Math.random() * dz; }
      if (p.y > c.y) { p.y -= 2 * c.y; p.x = (Math.random() * 2 - 1) * c.x; } else if (p.y < -c.y) p.y += 2 * c.y;
      if (p.x > c.x) p.x -= 2 * c.x; else if (p.x < -c.x) p.x += 2 * c.x;
    }
  }
}
export function drawLluvia(noche) {
  flujo.hay = CUANTA[cfg.rain] || 0; if (!flujo.hay) return;
  const col = mez(theme.sky.skyMid, '#ffffff', noche ? 0.8 : 0.62), luz = noche ? 1.5 : 1, oy = HOR + (H / 2 - HOR) * 0.35;
  const ya = performance.now() / 1000; cortinas(flujo.hay, col, Math.atan2(-V.x, V.y), Math.min(0.05, ya - (drawLluvia.t || ya))); drawLluvia.t = ya; gotasEnElMar(flujo.hay, col, luz);
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round';
  for (const c of CAJAS) {
    const cola = new Path2D(), cab = new Path2D(), pun = new Path2D();
    for (const p of c.gotas) {
      const k = F / p.z, x = W / 2 + p.x * k, y = oy + p.y * k; if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
      const z2 = p.z + V.z * EXPO, k2 = F / z2; let dx = W / 2 + (p.x - V.x * EXPO) * k2 - x, dy = oy + (p.y - V.y * EXPO) * k2 - y;
      const l = Math.hypot(dx, dy); if (l > 74) { dx *= 74 / l; dy *= 74 / l; }
      // recien nacida al fondo de su caja entra corta, y cerca del punto de fuga es un punto: no hay chispas en el centro
      const e = Math.min(1, (c.b - p.z) / ((c.b - c.a) * 0.18)); if (V.z > 8 && l < 1.1) continue; dx *= e; dy *= e;
      cola.moveTo(x, y); cola.lineTo(x + dx, y + dy); cab.moveTo(x, y); cab.lineTo(x + dx * 0.4, y + dy * 0.4); pun.moveTo(x, y); pun.lineTo(x + dx * 0.12, y + dy * 0.12);
    }
    // (23/12: la raya se afina para atras y termina en la gota, con su luz)
    ctx.lineWidth = c.g * 0.6; ctx.globalAlpha = c.t * luz * 1.5; ctx.stroke(cola); ctx.lineWidth = c.g * 0.9; ctx.globalAlpha = c.c * luz * 1.35; ctx.stroke(cab);
    ctx.lineWidth = c.g * 1.25; ctx.globalAlpha = Math.min(0.9, c.c * luz * 1.7); ctx.stroke(pun);
  }
  ctx.restore();
}

// ------------------------------------------------------------------------------------------------ EL AGUA EN EL VIDRIO
// "cuando llueve esta bueno qe se moje la pantalla con agua cayendo hacia abajo en el sentido qe cae la lluvia". La gota pega, se queda, junta agua y
// corre a tirones dejando un hilo y perlas chicas; rapido, el aire la barre del centro hacia los bordes. Sigue siendo decorado (16/12): el centro, limpio.
const OVALO = [0.36, 0.33, 0.45], RAD = [0.9, 1.4, 2, 2.8, 3.8, 5], VAR = 3;
let hojas = null, claveH = '';
const hex = h => { const v = parseInt(h.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
/** UNA GOTA ES UNA LENTE: adentro se ve el mundo dado vuelta, el mar arriba y el cielo abajo, con el borde oscuro y un brillo. */
function hornea() {
  const cielo = hex(mez(theme.sky.skyMid, '#ffffff', 0.45)), mar = hex(mez(theme.sky.skyMid, '#0a141c', 0.72)), clave = cielo + '|' + mar;
  if (clave === claveH) return; claveH = clave;
  const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = f(x + 0.5, y + 0.5); if (!q) continue; const i = (y * w + x) * 4; im.data[i] = q[0]; im.data[i + 1] = q[1]; im.data[i + 2] = q[2]; im.data[i + 3] = 255 * q[3]; }
    g.putImageData(im, 0, 0); return c; };
  const mz = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), sv = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  hojas = { gota: RAD.map((r, j) => Array.from({ length: VAR }, (_, v) => { const R = r * SC, m = Math.ceil(R * 1.35) + 1, w = 2 * m;
    return lienzo(w, w, (X, Y) => { const x = (X - m) / R, y = (Y - m) / R * 0.92, an = Math.atan2(y, x), bo = 1 + 0.07 * Math.sin(2 * an + v * 2.1 + j) + 0.05 * Math.sin(3 * an + v * 4 + j * 1.3), d = Math.hypot(x, y) / bo;
      if (d > 1.02) return null; const filo = 1 - sv(0.9, 1.02, d); let c = mz(mar, cielo, sv(-0.75, 0.25, y + 0.12 * Math.sin(x * 3 + v))), a = 0.5;
      const an2 = sv(0.62, 0.98, d); c = mz(c, [8, 16, 22], an2 * (y < 0.1 ? 0.55 : 0.12)); a += an2 * 0.25;
      const cau = Math.exp(-(((x - 0.12) / 0.42) ** 2 + ((y - 0.62) / 0.2) ** 2)); c = mz(c, [255, 255, 255], cau * 0.7); a += cau * 0.3;      // la luz que junta abajo
      const br = Math.exp(-(((x + 0.36) / 0.17) ** 2 + ((y + 0.42) / 0.13) ** 2) * 1.4); c = mz(c, [255, 255, 255], Math.min(1, br * 1.5)); a = Math.min(1, a + br);
      return [...c, a * filo]; }); })),
    hilo: lienzo(96, 16, (X, Y) => { const u = X / 96, an = 0.35 + 0.65 * u, y = (Y - 8) / 8 / an; if (Math.abs(y) > 1) return null; const b = Math.abs(y);
      const c = b > 0.6 ? (y < 0 ? mz(mar, [8, 16, 22], 0.4) : mz(cielo, [255, 255, 255], 0.5)) : mz(mar, cielo, 0.6); return [...c, (b > 0.6 ? 0.6 : 0.26) * u * u * (1 - sv(0.85, 1, b))]; }) };
}
/** Una gota de radio `r` en (x, y) que va hacia `ang` con `cola` de largo. */
export function pintaGota(x, y, r, ang, cola, alfa, v = 0) {
  hornea(); if (alfa < 0.02) return; let j = 0; while (j < RAD.length - 1 && RAD[j] < r) j++;
  const sp = hojas.gota[j][v % VAR], e = r / RAD[j], w = sp.width / SC * e;
  if (cola > 0.6) { ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.rotate(ang); const q = r * 1.5; ctx.drawImage(hojas.hilo, -cola - r * 0.2, -q / 2, cola + r * 0.2, q); ctx.restore(); }
  ctx.globalAlpha = alfa; ctx.drawImage(sp, x - w / 2, y - w / 2, w, w);
}
const gotas = [], perlas = []; let ult = 0;
export function vidrioSecoLluvia() { gotas.length = perlas.length = 0; ult = 0; flujo.hay = 0; }
const afuera = (x, y) => Math.hypot((x - W / 2) / (W * OVALO[0]), (y - H * OVALO[2]) / (H * OVALO[1]));
export function drawVidrioLluvia(luz = 1) {
  const n = flujo.hay, R = flujo.rap, sil = !!run.siliconado; flujo.hay = 0;       // (lo prende drawLluvia: si no llueve en este cuadro, el vidrio se seca)
  const ya = performance.now() / 1000, dt = ult ? Math.min(0.05, ya - ult) : 0; ult = ya;
  luz = Math.max(luz, 0.8); if (!n && !gotas.length && !perlas.length) return;
  const tope = 22 + 56 * n;
  for (let i = Math.floor((9 + 34 * n) * (1 + 1.6 * R) * dt * (n > 0) + Math.random()); i > 0 && n && gotas.length < tope; i--) {
    const x = Math.random() * W, y = Math.random() * H * 0.86; if (afuera(x, y) < 1.05) continue;
    const q = Math.random(), r = (1 + 3.3 * q ** 3) * (sil ? 0.7 : 1);
    gotas.push({ x, y, r, v: 0, t: 0, s: (sil ? 0.15 : 0.3 + Math.random() * 2.4) * (1 - 0.85 * R), f: Math.random() * 9, k: Math.random() * 3 | 0, c: 0, d: 0, a: 1 });
  }
  ctx.save(); const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  for (let i = perlas.length - 1; i >= 0; i--) { const p = perlas[i]; p.t += dt * (1 + 2 * R); if (p.t > p.l) { perlas.splice(i, 1); continue; } pintaGota(p.x, p.y, p.r * (1 - 0.4 * p.t / p.l), 0, 0, luz * p.a * (1 - (p.t / p.l) ** 2), p.k); }
  juntaGotas(gotas);   // (23/12: las que se tocan se hacen una — render/gotas_vidrio.js)
  for (let i = gotas.length - 1; i >= 0; i--) {
    const g = gotas[i]; g.t += dt; const ox = g.x - flujo.cx, oy = g.y - flujo.cy, L = Math.hypot(ox, oy) || 1;
    let an = Math.atan2(oy, ox);
    if (g.t > g.s) { an += Math.sin(g.t * 2.3 + g.f) * 0.42 * (1 - R);                       // serpentea; barrida por el aire, no
      const tira = 0.35 + 0.65 * Math.max(0, Math.sin(g.t * 3.1 + g.f * 2)), obj = (16 + 20 * g.r) * (R > 0.5 ? 1 : tira) * (1 + 7 * R) * (sil ? 1.8 : 1);
      g.v += (obj - g.v) * Math.min(1, dt * 5); const paso = g.v * dt; g.x += Math.cos(an) * paso; g.y += Math.sin(an) * paso; g.d += paso; g.r = Math.max(0.6, g.r - 0.012 * paso);
      if (!sil && g.d > 5 + g.f && perlas.length < 70) { g.d = 0; perlas.push({ x: g.x - Math.cos(an) * g.r, y: g.y - Math.sin(an) * g.r, r: g.r * (0.28 + Math.random() * 0.2), t: 0, l: 0.9 + Math.random(), a: g.a, k: g.k }); }
    } else g.r += dt * 0.12;
    if (!n) g.a -= dt * 0.8; g.ang = g.ang == null ? an : g.ang + Math.atan2(Math.sin(an - g.ang), Math.cos(an - g.ang)) * Math.min(1, dt * 8);
    g.c = Math.min(g.r * (7 + 9 * R), g.v * (0.32 + 0.1 * R));
    const u = Math.max(0, Math.min(1, (afuera(g.x, g.y) - 0.92) / 0.22)), pega = g.t < 0.09 ? 1.7 - 0.7 * g.t / 0.09 : 1;      // al pegar se aplasta un instante
    if (g.a <= 0 || u <= 0 || g.x < -12 || g.x > W + 12 || g.y < -12 || g.y > H + 12) { gotas.splice(i, 1); continue; }
    pintaGota(g.x, g.y, g.r * pega * tiembla(g, dt), g.ang, g.c, luz * g.a * u * (pega > 1 ? 0.55 : 0.92), g.k);
  }
  ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm; ctx.restore();
}
