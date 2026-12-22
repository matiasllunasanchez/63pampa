// LAS PIEZAS SUELTAS DE LA TIERRA NUEVA (22/12, el autor: "qe haya particulas y tierra similar al agua pero tierra al pasar al ras,
// qe vuelen tambien pedazos de arbustos"). SOLO DIBUJO: no chocan, no pegan y no tocan el azar del juego (tienen su propio sorteo).
//   PIEDRAS al pie del acantilado y en la orilla: rompen la linea recta donde la roca se mete en el agua.
//   LO QUE VUELA a ras: terrones, pedazos de arbusto y briznas que el avion arranca y quedan ATRAS de el: nunca tapan lo que viene.
import { PZ } from './ctx.js';
import { plane } from '../core/state.js';
import { run } from '../core/run.js';
import { alturaSuelo, esTierraEn, sueloEn, playaCerca, orillaS, ladoEn } from '../core/geografia.js';
import { paredH, paredCara } from '../core/zigzag.js';

export const PIEZAS = { max: 700, vivas: [], t: -1 };
const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
let sorteo = 1; const az = () => h1(sorteo++, 7919);
// que vuela, cada cuanto (por segundo a fondo), tamaño en m, cuanto salta (m/s), cuanto cae
const CLASES = [{ t: 2, n: 210, s: [0.09, 0.40], v: [3, 10], g: 17 }, { t: 3, n: 90, s: [0.42, 1.05], v: [4, 9.5], g: 8 }, { t: 4, n: 120, s: [0.26, 0.6], v: [2, 7], g: 6 }];
const deuda = [0, 0, 0];
/** Un cuadro de lo que vuela. `alt` = altura sobre el suelo; `fuerza` 0..1 segun la altura. */
export function pasoPiezas(dv, bendW, fuerza) {
  const L = PIEZAS.vivas, dt = PIEZAS.t < 0 ? 0 : Math.max(0, Math.min(0.05, run.t - PIEZAS.t)); if (run.t < PIEZAS.t - 0.5) L.length = 0; PIEZAS.t = run.t;
  const spd = run.spd || 0, wz = dv + PZ, arena = !!playaCerca(wz) || (sueloEn(wz) === 'coast' && Math.abs(plane.x) < 400 && orillaS(wz) - ladoEn(wz) * plane.x < 7);
  if (fuerza > 0.03) CLASES.forEach((c, k) => {
    if (arena && c.t !== 2) return;
    deuda[k] += c.n * dt * fuerza * Math.min(1.25, spd / 150);
    while (deuda[k] >= 1) { deuda[k]--; if (L.length > 320) continue;
      const lado = az() < 0.5 ? -1 : 1, a = az(), x = plane.x + lado * (0.3 + a * 2.6), z = PZ - 0.6 - az() * 1.6, y = alturaSuelo(x, dv + z), q = az();
      L.push({ x, y: y + 0.1, z, vx: lado * (1.2 + a * 5.5), vy: c.v[0] + (c.v[1] - c.v[0]) * az() * (0.5 + 0.5 * fuerza), arr: 0.80 + 0.14 * az(), s: c.s[0] + (c.s[1] - c.s[0]) * q * q, g: c.g, t: c.t, r: az() * 6.28, vr: (az() - 0.5) * 22, sem: Math.floor(az() * 4000) + (arena ? 8192 : 0), v: 1.1, bote: 0 }); } });
  for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.v -= dt; p.arr *= Math.exp(-dt * 0.55); p.vy -= p.g * dt; p.vx *= Math.exp(-dt * 1.2);
    p.x += p.vx * dt; p.y += p.vy * dt; p.z -= spd * (1 - p.arr) * dt; p.r += p.vr * dt;
    if (p.z > 1 && p.vy < 0) { const s = alturaSuelo(p.x, dv + p.z); if (p.y < s) { if (p.bote++ || p.t !== 2) p.v = 0; p.y = s; p.vy *= -0.35; } }
    if (p.v <= 0 || p.z < 1.6 || !esTierraEn(p.x, dv + p.z)) { L[i] = L[L.length - 1]; L.pop(); } }
}
/** Llena `a` (8 numeros por pieza: x, y, z, zigzag, tamaño, semilla, clase, giro) y devuelve cuantas. */
export function llenaPiezas(a, max, dv, bendW) {
  let n = 0; const pon = (x, y, z, s, sem, t, r) => { if (n < max) a.set([x, y, z, bendW(z), s, sem, t, r], n++ * 8); };
  for (const p of PIEZAS.vivas) pon(p.x, p.y, p.z, p.s, p.sem, p.t, p.r);
  // las piedras, clavadas en el mundo: una cada tantos metros de cada lado
  const P = 1.8; for (let i = Math.ceil((dv + 1.8) / P); i * P < dv + 330 && n < max; i++) { const w = i * P, z = w - dv, su = sueloEn(w);
    if (z > 150 && i % 2) continue;
    for (const l of [-1, 1]) { const h = paredH(w, l); if (h < 1.5) continue; const q = h1(i, 311 + l), e = h1(i, 733 + l); if (q > 0.7 || h1(i >> 3, 55 + l) < 0.35) continue;
      const s = 0.8 + 1.9 * e * e + 0.6 * q, x = l * (paredCara(w, l, 0.8) - s * (0.18 + 0.25 * h1(i, 97 + l))), tierra = esTierraEn(l * (Math.abs(x) - s), w);
      pon(x, (tierra ? alturaSuelo(x, w) : 0.72) - s * 0.16, z, s, i * 7 + l, tierra ? 1 : 0, 0); }
    if (su === 'coast' && h1(i, 1201) < 0.42) { const l = ladoEn(w), u = -3.5 + 6 * h1(i, 1301), s = 0.25 + 0.75 * h1(i, 1409) ** 3, x = (orillaS(w) - u) * l; pon(x, u > 0 ? alturaSuelo(x, w) - s * 0.2 : 0.7 - s * 0.1, z, s, i * 7 + 3, u > 1 ? 1 : 0, 0); } }
  return n;
}
