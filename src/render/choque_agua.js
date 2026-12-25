// EL AGUA DEL AVION REVIENTA CONTRA LO QUE CRUZA (22/12, el autor: "efecto de salpicadura que pegue contra el barco o lo que sea").
// La rociada y los dos brazos de la estela (render/salpicadura.js, render/mar_nuevo.js) chocan contra el casco: un penacho por donde pega,
// gotas que rebotan y agua que chorrea por la chapa. SOLO DIBUJO: no empuja, no daña y no cambia ningun choque.
//
// El cruce dura una decima de segundo, asi que el efecto tiene dos partes: lo pegado al casco (`golpes`, se va con el barco) y las gotas
// (`gotas`, llevan parte de tu velocidad: quedan en el aire delante de la camara medio segundo mas).
import { ctx, SC, PZ } from './ctx.js';
import { proj } from '../core/fx.js';
import { run } from '../core/run.js';
import { plane, S } from '../core/state.js';
import { obstacles, wake } from '../core/world.js';
import { partesFragata, proa } from '../core/fragata.js';
import { agua, correEstela } from './mar_nuevo.js';
import { TONOS } from './salpicadura.js';
import { clima } from './climas_nuevos.js';
import { SHEETS } from './enemies.js';
import { hitbox } from '../core/hitbox.js';
import { upgrade } from '../core/upgrade.js';

const G = 26, ANTES = 20, MAX_GOLPES = 14, MAX_GOTAS = 260;   // ANTES: a cuantas u por delante ya le pega el agua que empujas
const TERRESTRE = new Set(['bldg', 'depot', 'tent', 'aa', 'aatruck', 'radar', 'manpad', 'tower', 'tree']), BAJO = new Set(['landrover', 'tractor', 'corral', 'bote', 'tambores', 'galpon_costa', 'casco_hundido']);
const MACIZO = { lcu: [4, 3.4], mast: [3.2, 1.7] };           // [medio ancho, alto del costado] de lo que apoya en el agua
/** Los cuatro tonos de lo que salta, de la luz a la sombra: el agua, o la turba y el pasto de este clima. */
let deQue = null, tonosT = null;
function tonos(tierra) { if (!tierra) return TONOS; const R = clima().rampa; if (deQue !== R) { deQue = R; const c = (m, i) => { const q = (m * 8 + i) * 3; return '#' + [0, 1, 2].map(j => Math.max(0, Math.min(255, Math.round(R[q + j] * 235))).toString(16).padStart(2, '0')).join(''); }; tonosT = [c(2, 6), c(4, 4), c(2, 5), c(2, 3)]; } return tonosT; }
const golpes = [], gotas = [];
let t0 = -1, sale = null;
/** Lo llama la rociada del avion (render/plane.js): cuanta agua esta levantando ahora. */
export const levanta = (fuerza, seco) => { sale = { fuerza, seco, t: run.t }; };
export const pega = () => upgrade('elementos');
/** ¿Es algo contra lo que revienta el agua? */
export const macizo = o => !!o && (o.real || !!MACIZO[o.type] || o.type === 'cliff' || TERRESTRE.has(o.type) || (o.type === 'campo' && BAJO.has(o.hoja)));
/** Las caras de `o`: [{ x, hw, alto }] a la altura del agua. */
function caras(o) {
  // (la proa del Tipo 21 vuela sobre el agua: en la flotacion el casco termina antes)
  if (o.real) return partesFragata(o).slice(0, 6).map((q, i) => i === 5 ? { x: q.x - proa(o) * 2.4, hw: q.hw - 2.4, alto: q.hh * 2 } : { x: q.x, hw: q.hw, alto: q.hh * 2 });
  if (o.type === 'cliff') return [{ x: o.x, hw: o.hw || 6, alto: o.h || 12 }];
  if (o.type === 'campo') return [{ x: o.x, hw: SHEETS[o.hoja].wu * (o.esc || 1) / 2, alto: 1.6 }];
  if (TERRESTRE.has(o.type)) { const h = hitbox(o); return [{ x: o.x, hw: Math.min(h.hw, 1.2 + h.hw * .8), alto: o.h || h.hh * 2 }]; }
  const [hw, alto] = MACIZO[o.type]; return [{ x: o.x, hw, alto }];
}
/** Por donde pasa el eje de la estela a la profundidad `z` (la que quedo en el agua, no donde esta el avion ahora). */
function eje(z) { let m = null, d = 2.5; for (const w of wake) { const q = Math.abs(w.z - z); if (q < d) { d = q; m = w; } } return (m ? m.x : plane.x) + correEstela(z); }
const r = Math.random;
/** Un cuadro. Lo llama game.js una vez, antes de dibujar el mundo. Devuelve con cuanta fuerza pego algo NUEVO (0 = nada): el ruido y la sacudida los pone game.js. */
export function pasoChoque() {
  const dt = Math.max(0, Math.min(0.05, run.t - t0)); if (run.t < t0) golpes.length = gotas.length = 0; t0 = run.t;
  if (!pega()) { golpes.length = gotas.length = 0; return 0; }
  for (const g of golpes) g.t += dt;
  for (let i = golpes.length - 1; i >= 0; i--) if (golpes[i].t > golpes[i].vida || golpes[i].o.z <= 2 || !obstacles.includes(golpes[i].o)) golpes.splice(i, 1);
  for (const p of gotas) { p.t += dt; p.vy -= G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
  for (let i = gotas.length - 1; i >= 0; i--) if (gotas[i].t > gotas[i].vida || gotas[i].y < 0 || gotas[i].z < 2.2) gotas.splice(i, 1);
  const f = sale && run.t - sale.t < 0.1 ? sale.fuerza : 0; if (f < 0.08 || S.state !== 'play' || dt <= 0) return 0;
  let suena = 0;
  for (const o of obstacles) {
    if (!macizo(o) || o.z > PZ + ANTES || o.z < 3.2) continue;
    if (o.aguaT !== undefined && run.t - o.aguaT < 0.035) continue;
    const atras = Math.max(0, PZ - o.z), ab = o.z > PZ ? 1.7 + (o.z - PZ) * 0.10 : 1.5 + atras * agua.abre, x0 = o.z > PZ ? plane.x : eje(o.z), cs = caras(o); let dio = false;
    for (const sg of [-1, 1]) { const x = x0 + sg * (ab + r() * 0.9), c = cs.find(q => Math.abs(x - q.x) < q.hw + 0.5); if (!c) continue;
      const fz = f * (o.z > PZ ? 1 - (o.z - PZ) / ANTES * 0.6 : 1), sube = (2.6 + 4.2 * fz) * Math.max(0.6, Math.min(1.35, agua.alto / 1.6)) * (0.75 + 0.5 * r()); dio = true;
      if (golpes.length < MAX_GOLPES) golpes.push({ o, seco: sale.seco, dx: Math.max(c.x - c.hw, Math.min(c.x + c.hw, x)) - o.x, x: x + r(), alto: sube, casco: c.alto, sg, t: 0, vida: (sale.seco ? 1.1 : 0.8) + r() * 0.3, sem: (r() * 1e5) | 0 });
      for (let i = 0, n = Math.round(6 + 9 * fz); i < n && gotas.length < MAX_GOTAS; i++) gotas.push({ seco: sale.seco, x: x + (r() - 0.5) * 1.6, y: 0.3 + r() * sube * 0.7, z: o.z + (o.z > PZ ? -0.3 : 0.5), vx: sg * (1 + r() * 9) + (r() - 0.5) * 5,
        vy: (4 + r() * 11) * (0.55 + 0.6 * fz), vz: -run.spd * (o.z > PZ ? 1.02 + r() * 0.25 : 0.06 + r() * 0.24), t: 0, vida: 0.45 + r() * 0.5, g: r(), sem: (r() * 1e5) | 0 }); }
    if (dio) { o.aguaT = run.t; if (!o.aguaS) { o.aguaS = true; suena = sale.seco ? 0 : f; } }
  }
  return suena;
}
const Q = v => Math.round(v * SC) / SC;
/** Lo pegado al casco de `o`: el penacho contra la chapa y el agua que chorrea. DE ESTE LADO (se llama justo despues de dibujar a `o`) mientras lo
 *  tenes adelante. Apenas lo cruzaste, el avion y su agua quedan DEL OTRO LADO (22/12, el autor: "deberia estar detras del buque"): `atras`, se llama
 *  antes de dibujarlo y el casco la tapa. */
export function dibujaGolpes(o, atras) {
  const lado = Math.max(0, Math.min(1, (o.z - PZ + 1.2) / 1.2)), A = atras ? 1 - lado : lado; if (A <= 0) return;
  for (const g of golpes) { if (g.o !== o) continue;
    const b = proj(o.x + g.dx, (o.gy || 0) + (o.type === 'cliff' && !g.seco ? 0.9 : 0.15), o.z + (atras ? 0.4 : -0.05)); if (!(b.k > 0)) continue;
    const k = b.k, w0 = Math.max(0.5, Math.min(1.5, k * 0.05)), H = g.alto * (g.seco ? 0.8 : 1), cs = Math.min(H * 0.8, g.casco), h = i => { const s = Math.sin(g.sem + i * 78.233) * 43758.5453; return s - Math.floor(s); };
    // 1. LA CHAPA MOJADA: donde pego, manchas que trepan de golpe y despues se escurren en hilos hasta el agua
    const TONOS = tonos(g.seco), T = g.t * (g.seco ? 1.35 : 1.9), sube = Math.min(1, g.t / 0.07), u = Math.max(0, (g.t - 0.14) / (g.vida - 0.14));
    if (!atras && !g.seco) for (let i = 0; i < 22; i++) { const a = h(i), e = h(i + 50), dx = (a + h(i + 90) - 1) * 2.6 + g.sg * 0.5, top = cs * (0.25 + 0.75 * e) * (1 - Math.min(1, dx * dx / 9)) * sube, baja = top * Math.min(1, u * (0.7 + a)), y1 = top - baja, L = Math.min(y1, (0.25 + 0.55 * a) * (1 + u));
      if (y1 < 0.05) continue; ctx.globalAlpha = A * (0.30 + 0.35 * e) * (1 - u); ctx.fillStyle = TONOS[e > 0.6 ? 1 : 2]; ctx.fillRect(Q(b.x + dx * k), Q(b.y - y1 * k), w0, Q(L * k)); }
    // 2. EL ABANICO: racimos que salen de la linea del agua, se abren a lo largo del casco y caen. Cada racimo, varias gotas que se van separando
    for (let i = 0, n = 44; i < n; i++) { const a = h(i + 200), e = h(i + 300), q = h(i + 400), tt = T - q * 0.10; if (tt <= 0) continue;
      const vy = Math.sqrt(2 * G * H * (0.08 + 0.92 * e)), vx = ((a * 2 - 1) * 5.2 + g.sg * 2.4) * (0.45 + 0.8 * (1 - e));
      for (let j = 0; j < 4; j++) { const c = h(i * 4 + j + 900), d = h(i * 4 + j + 1300), y = vy * (0.80 + 0.26 * c) * tt - G * tt * tt / 2; if (y < -0.05) continue;
        const x = b.x + ((a - 0.5) * 1.8 + (vx + (d - 0.5) * 2.6) * tt) * k, w = Math.max(0.5, w0 * (j ? 0.45 + 0.5 * d : 0.8 + 0.6 * q)), alta = y / Math.max(0.5, H);
        ctx.globalAlpha = A * Math.min(1, (g.vida - g.t) * 4) * (j ? 0.75 : 0.95); ctx.fillStyle = TONOS[alta + d * 0.5 > 0.62 ? 0 : d > 0.3 ? 1 : 2]; ctx.fillRect(Q(x), Q(b.y - y * k), w * (d > 0.7 ? 1.6 : 1), w); } }
    // la niebla: grano minimo que queda flotando contra la chapa
    for (let i = 0, n = 40; i < n; i++) { const a = h(i + 1700), e = h(i + 1800), dx = (a + h(i + 1900) - 1) * (1.8 + 4 * Math.min(1, T)), y = H * 0.75 * e * Math.min(1, T * 2.6) * (1 - dx * dx / 40);
      if (y <= 0) continue; ctx.globalAlpha = A * 0.5 * (1 - g.t / g.vida); ctx.fillStyle = TONOS[e > 0.5 ? 1 : 2]; ctx.fillRect(Q(b.x + dx * k), Q(b.y - y * k), Math.max(0.5, w0 * 0.5), Math.max(0.5, w0 * 0.5)); }
    // LA POLVAREDA (tierra): nube baja que se abre contra la pared y queda flotando; el agua cae, el polvo no
    if (g.seco) for (let i = 0; i < 80; i++) { const a = h(i + 2100), e = h(i + 2200), q = h(i + 2300), u1 = 1 - Math.exp(-g.t * 5), dx = (a * 2 - 1) * (0.8 + 4.4 * u1) + g.sg * 1.2 * u1, y = H * (0.10 + 0.62 * e) * u1 * (1 - dx * dx / 48), s = Math.max(0.5, Math.min(3, k * (0.07 + 0.12 * q)));
      if (y <= 0) continue; ctx.globalAlpha = A * 0.55 * (1 - g.t / g.vida) * (0.5 + q); ctx.fillStyle = TONOS[e > 0.6 ? 0 : a > 0.5 ? 1 : 3]; ctx.fillRect(Q(b.x + dx * k - s / 2), Q(b.y - y * k), Q(s * 1.5), Q(s)); }
    // 3. EL HERVIDERO al pie: espuma baja y despareja, no una bola
    for (let i = 0, n = 34; i < n; i++) { const a = h(i + 600), e = h(i + 700 + Math.floor(g.t * 18)), dx = (a * 2 - 1) * (1.2 + 3.2 * Math.min(1, g.t * 3)); ctx.globalAlpha = A * 0.85 * (1 - g.t / g.vida); ctx.fillStyle = TONOS[e > 0.6 ? 0 : e > 0.25 ? 1 : 2];
      ctx.fillRect(Q(b.x + dx * k), Q(b.y - e * 0.38 * (1 - dx * dx / 22) * k), w0 * (1 + e), Math.max(0.5, w0 * 0.8)); }
  }
  ctx.globalAlpha = 1;
}
/** Las gotas sueltas con `z` entre `z0` y `z1`. */
export function dibujaGotas(z0, z1) {
  for (const p of gotas) { if (p.z < z0 || p.z >= z1) continue; const TONOS = tonos(p.seco), s = proj(p.x, p.y, p.z), u = p.t / p.vida, w = Math.max(0.5, Math.min(2, s.k * 0.055 * (0.5 + p.g)));
    ctx.globalAlpha = Math.min(1, (1 - u) * 1.6); ctx.fillStyle = TONOS[p.g > 0.6 ? 0 : p.g > 0.25 ? 1 : 2];
    const sube = p.vy > 0 ? 1 : -1, L = Math.min(3, Math.abs(p.vy) * s.k * 0.008); ctx.fillRect(Q(s.x), Q(s.y), w, w);
    if (L > 0.6) { ctx.globalAlpha *= 0.55; ctx.fillRect(Q(s.x - p.vx * s.k * 0.004), Q(s.y + sube * w), Math.max(0.5, w * 0.6), Q(L)); } }
  ctx.globalAlpha = 1;
}
/** Todo lo que quedo entre el avion y la camara, de lejos a cerca: cada barco que ya cruzaste tapa la sombra, la estela y las gotas de atras. */
export function dibujaCerca(dibujaObstaculo) {
  let z = PZ; for (const o of obstacles.filter(yaPaso).sort((a, b) => b.z - a.z)) { dibujaGotas(o.z, z); dibujaGolpes(o, true); dibujaObstaculo(o); dibujaGolpes(o); z = o.z; }
  // (y lo que quedo de este lado de un buque ya cruzado no se dibuja: esa agua cayo del otro)
  if (z === PZ) dibujaGotas(0, z);
}
export const yaPaso = o => pega() && macizo(o) && o.z > 3 && o.z < PZ - 0.5;
export const cuantas = () => [golpes.length, gotas.length];
