// EL BUQUE HERIDO (23/12, el autor: "la explosion es super pedorra, y tiene 4 o 5 fuegitos el portaaviones a lo lejos super trucho" y "si le
// disparo con balas, que se vaya destruyendo de a poco"). SOLO DIBUJO, con UPGRADE (la pieza `explosiones`):
//   EL INCENDIO   una sola masa de fuego en el boquete, que se corre por la cubierta y larga una columna negra volcada por el viento
//   LAS OTRAS     las municiones que siguen reventando adentro, encima del impacto
//   PERFORADO     la bomba que no estallo: polvo, chapas y un hilo de humo, sin fuego (el agujero es de la malla: buques_nuevos.js)
//   LOS BALAZOS   `blanco.balazos` (core/blanco.js): agujeros, humo, un fuego chico y chapas que saltan, cada vez mas en donde mas le pegas
// Todo es funcion de (edad, semilla): nada se guarda por cuadro. El tizne y la luz en la chapa los pone la malla (render/buques_nuevos.js).
import { ctx, SC } from './ctx.js';
import { run } from '../core/run.js';
import { blanco, zVista } from '../core/blanco.js';
import { BL } from '../data/blanco.js';
import { luz } from './brillo.js';
import { copo, explota, fuegoPegado } from './explosion_nueva.js';
import { polvo } from './fuego_nuevo.js';
import { llama } from './fuego.js';
import { proj } from '../core/fx.js';
import { drawColumna } from './columna.js';
import { piezasDe, pose, pasa } from '../core/piezas_buque.js';

const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const c1 = v => (v < 0 ? 0 : v > 1 ? 1 : v), fino = v => Math.round(v * SC) / SC;

/** LO QUE REVIENTA PEGADO AL CASCO se dibuja a la distancia a la que se DIBUJA el casco. De lejos el buque va comprimido (core/blanco.js zVista) y
 *  la explosion no iba: el Exocet, que pega a 1700, salia al 45 % de su tamaño. Devuelve el mismo objeto visto desde ahi, o el objeto tal cual. */
const APURA = 0.06, DESPEJA = { airboom: 1, boom: 1, salpica: 1, humo: 1 };
const EN_CASCO = { airboom: 1, boom: 1, sec: 1, humo: 1, salpica: 1, onda: 1 };
//
// (25/12, el autor: "si yo me estoy alejando, la explosion deberia ser mas chica… es como que la esta arrastrando hacia atras"). DOS COSAS:
//   ANCLADA   lo que nacio en el casco se queda en el casco (`dz`), aunque el relevo corra la camara y no a la explosion
//   SU RELOJ  la edad se ACUMULA (`e`): antes salia de la distancia, y al retroceder y pasar los 200 m la bola ya despejada volvia entera y enorme
const ancla = o => { if (!o.__c) Object.defineProperty(o, '__c', { value: { dz: null, de: null, e: 0, t: 0, fin: false }, enumerable: false }); return o.__c; };
/** Suma `d` s al reloj `c.e`: de cerca (`rapido`), pasado APURA, corre 5 veces mas; si no, a `ritmo`. */
export function correReloj(c, t, rapido, ritmo = 1) {
  let d = t - c.t; c.t = t; if (d < 0) { c.e = 0; c.fin = false; d = t; }
  if (rapido) { const a = Math.min(d, Math.max(0, APURA - c.e)); c.e += a + (d - a) * 5; } else c.e += d * ritmo;
  return c.e;
}
export function vistoEnElCasco(o) {
  if (!EN_CASCO[o.type] || !blanco.on) return o;
  const c = ancla(o);
  if (c.dz === null && Math.abs(o.z - blanco.z) <= 6 && Math.abs(o.x - BL.X) <= BL.LEN * 0.7) { c.dz = o.z - blanco.z; c.de = blanco.nombre; }
  if (c.dz === null || c.de !== blanco.nombre || Math.abs(o.z - blanco.z) > 400) return o;
  const z = blanco.z + c.dz, cerca = z <= 200 && z > 14 && blanco.tipo === 'buque' && !!DESPEJA[o.type];
  if (!o.__v) Object.defineProperty(o, '__v', { value: Object.create(o), enumerable: false });
  const v = o.__v; delete v.humoT; delete v.humoMax; v.type = o.type; v.x = o.x; v.y = o.y; v.z = zVista(z);
  if (o.type === 'humo') {   // (el humo del buque, de cerca, lo pone el incendio: la columna de lejos se va FUNDIENDO de 200 a 110, no se corta — 25/12)
    if (cerca) { const f = (z - 110) / 90; if (f <= 0) return null; v.humoT = o.humoT; v.humoMax = Math.min(o.humoMax, o.humoT + 0.12 + 0.68 * f); }
    return v;
  }
  // (24/12) DE CERCA, SOBRE EL BUQUE, EL ESTALLIDO CORRE A LA VELOCIDAD DE SIEMPRE aunque el mundo vaya lento, y se despeja: con la camara lenta la
  // bola, el chorro y el humo duraban hasta el cruce y no dejaban ver si la bomba abrio paso. Lo que ya se despejo no vuelve
  if (DESPEJA[o.type]) {
    const e = correReloj(c, o.boomT || 0, cerca, o.type === 'boom' && o.escala > 1 ? 2 : 1);
    if (cerca && e > APURA + ((o.scale > 2 ? 0.52 : 0.4) - APURA) * 5) c.fin = true;
    if (c.fin) return null;
    v.boomT = e;
  } else v.boomT = o.boomT;
  return v;
}

/** DE CERCA NO HAY TOPE DE TAMAÑO, HAY TRANSPARENCIA (25/12): con un tope en pixeles el fuego quedaba igual mientras el buque se achicaba. Pasado
 *  `tope` sigue creciendo con el casco (hasta `max`) y se va aclarando, asi tampoco tapa la pasada. */
export const claro = (d, tope, p = 1.3) => d > tope ? Math.pow(tope / d, p) : 1;
const crece = (d, max = 200) => Math.min(max, d), pasados = new WeakSet();
const copoC = (x, y, d, tope, edad, sem, a, fuego) => copo(x, y, crece(d, tope * 4), edad, sem, a * claro(d, tope), fuego);

/** Una bocanada NEGRA de `d` de ancho (el combustible y la pintura del buque); si la hoja no esta, la gris. */
function negro(x, y, d, sem, a) { const c = polvo('negro', Math.abs(sem) % 5); if (!c) { copo(x, y, d, 1, sem, a, false); return; } if (a < 0.02 || d < 0.4) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(c, x - d / 2, y - d / 2, d, d); }

const VIDA = 9, CADA = 0.12, OTRAS = [0.8, 1.5, 2.7, 4.4, 6.6, 9.4, 12.8];
/** EL INCENDIO de una bomba o un misil. `P(x, y)` = punto del casco en pantalla · `alto(x)` = lo macizo en esa columna · `G` = tamaño. */
export function incendio(m, n, P, alto, alfa) {
  const t = run.t - m.t; if (t < 0) return;
  const E = Math.sqrt(BL.LEN / 80), G = (m.exo ? 1.6 : m.avion ? 0.8 : 1) * E,   // (el Invincible mide 360 u; un destructor, 80)
     sem = 101 + n * 37, s = P(m.x, m.y), k = s.k, R = G * (3 + 9 * c1(t / 7));
  // (encima del buque el humo no puede tapar la pasada: menos copos, con techo, y mas finos)
  // SI AHI SE ABRIO PASO, el fuego queda en los bordes: por el medio tiene que verse el otro lado
  const ab = blanco.huecos.find(h => h.k === 3 && Math.hypot(h.x - m.x, h.y - m.y) < h.r + 1), lado = (v, x) => ab ? ab.x + (v < 0 ? -1 : 1) * ab.r * (1.08 + 0.35 * Math.abs(v)) : x;
  const cerca = c1((k - 2.2) / 4), techo = 46 - 16 * cerca;
  ctx.save(); ctx.imageSmoothingEnabled = true;
  // la columna: de la mas vieja (arriba) a la que recien sale
  const i1 = Math.floor(t / CADA), i0 = Math.max(0, Math.ceil((t - VIDA) / CADA));
  for (let i = i0; i <= i1; i++) {
    const nace = i * CADA, ed = t - nace, u = ed / VIDA, Rn = G * (3 + 9 * c1(nace / 7)), a = h1(sem, i), xb = lado(a - 0.62, m.x + (a + h1(sem + 1, i) - 1) * Rn * 0.6), h = alto(xb); if (h < 0) continue;
    const abajo = !ab && h1(sem + 2, i) < 0.4, y0 = abajo ? m.y + h1(sem + 3, i) * 3 : blanco.base + h * (0.8 + 0.25 * h1(sem + 3, i));
    const x = xb + (ed * 1.1 + ed * ed * 0.42) * E, y = y0 + (ed * 9.5 - ed * ed * 0.42) * (0.8 + 0.4 * h1(sem + 4, i)) * (m.exo ? 1.25 * E : 0.8), p = P(xb, y);
    const d0 = G * (3.2 + 12 * Math.sqrt(u)) * (0.8 + 0.5 * h1(sem + 5, i)) * k, d = crece(d0);
    const al = alfa * claro(d0, techo) * (1 - u * u) * (0.95 - 0.45 * cerca) * c1(ed / 0.12 + 0.3), X = p.x + (x - xb) * k;
    if (ed < 1.1 && h1(sem + 6, i) < 0.8) copo(X, p.y, d, ed * 0.2, sem + i, al, true); else negro(X, p.y, d * 1.15, sem + i, al);
  }
  // el fuego: lenguas que se pisan, mas altas en el medio
  const nf = m.exo ? 9 : 5, TOPE = 30;
  for (let i = 0; i < nf; i++) {
    const v = nf > 1 ? (i / (nf - 1) - 0.5) * 2 : 0, xb = lado(v, m.x + v * R * 0.5 + (h1(sem + 9, i) - 0.5) * 1.5), h = alto(xb); if (h < 0) continue;
    const vivo = ab ? c1(t * 1.5) * (0.55 + 0.45 * Math.abs(v)) : c1(t * 1.5 - Math.abs(v) * 3.5), lat = 0.78 + 0.22 * Math.sin(run.t * (9 + 5 * h1(sem, i)) + i * 2.1), r = G * (3.4 - 1.5 * Math.abs(v)) * vivo * lat; if (r < 0.1) continue;
    const enBoca = !ab && i % 2 === 0 && Math.abs(v) < 0.6, p = P(xb, enBoca ? m.y + r * 0.5 : blanco.base + h * 0.92 + r * 0.45);
    fuegoPegado(p.x, p.y, crece(r * k, 120), run.t * 0.8 + i * 0.37, sem + i * 5, alfa * claro(r * k, TOPE, 0.8));
  }
  // la luz: en el humo y en el agua de abajo
  const lat = 0.8 + 0.2 * Math.sin(run.t * 13 + n), fz = c1(t * 2) * lat * alfa, ag = P(m.x, blanco.base);
  ctx.restore(); const rl = R * 1.7 * k + 4; luz(ctx, s.x, s.y - 2 * k, crece(rl, 240), [255, 132, 48], (ab ? 0.2 : 0.5) * fz * (1 - 0.4 * cerca) * claro(rl, 90, 0.8));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const nr = Math.min(40, 8 + Math.round(R * k)), tic = Math.floor(run.t * 10);
  for (let i = 0; i < nr; i++) { const v = h1(sem + 20, i) * 2 - 1, f = h1(sem + 21, i), w = Math.max(1, R * k * 0.22 * h1(sem + tic, i));
    ctx.globalAlpha = 0.55 * fz * (1 - Math.abs(v)) * (1 - f * 0.8); ctx.fillStyle = i % 3 ? '#e0702a' : '#ffc46a'; ctx.fillRect(fino(ag.x + v * R * k * 1.1 - w / 2), fino(ag.y + 0.5 + f * Math.min(26, R * k * 0.7)), w, Math.max(0.5, Math.min(1, k * 0.15))); }
  ctx.restore(); ctx.globalAlpha = 1;
  // EL GOLPE del Exocet, de lejos: la bola que se levanta por encima de los palos (de cerca ya esta el hongo de systems/blanco.js; si ya lo tuviste cerca no reaparece al alejarte)
  if (k >= 2.6) pasados.add(m);
  if (m.exo && k < 2.6 && !pasados.has(m)) explota({ x: m.x, y: blanco.base, z: zVista(blanco.z), semX: sem * 3 }, t, 112 * E, { suelo: true, lento: 1.6, colas: 11, chispas: 46, alfa: alfa * c1((2.6 - k) / 0.6) * c1((4.4 - t) / 1.8) });
  for (let j = 0; j < (m.exo ? OTRAS.length : 3); j++) { const e = t - OTRAS[j]; if (e < 0 || e > 3) continue; const x = lado(h1(sem + 30, j) - 0.5, m.x + (h1(sem + 30, j) - 0.5) * R * 0.9), h = Math.max(4, alto(x)), p = P(x, blanco.base);
    explota({ x, y: blanco.base + h * (0.7 + 0.5 * h1(sem + 31, j)), z: zVista(blanco.z), semX: sem * 7 + j * 131 }, e, (9 + 9 * h1(sem + 32, j)) * E * (m.exo ? 1.15 : 0.8), { colas: 5, chispas: 20, alfa: alfa * (p.k > 0 ? 1 - 0.4 * cerca : 0) }); }
}

/** LA QUE NO ESTALLO: sin fuego. El polvo y la pintura que saltan del golpe, las chapas que vuelan y un hilo de humo palido que sale del agujero. */
export function perforado(P, alfa) {
  ctx.save();
  for (const b of blanco.huecos) { const t = run.t - b.t; if (b.k > 1 || t < 0 || t > 34) continue;   // (25/12: el hilo de humo dura toda la pasada; antes se cortaba a los 4,6 s)
    const s = P(b.x, b.y), k = s.k, sem = 401 + Math.round(b.t * 60) % 997, agua = P(b.x, blanco.base).y;
    if (t < 1.8) for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283 + h1(sem, i), v = (3 + 5 * h1(sem + 1, i)) * (1 - Math.exp(-t * 4)), u = t / 1.8;
      copoC(s.x + Math.cos(an) * v * k, s.y - (Math.sin(an) * v * 0.7 + 1.6 * t) * k, (2 + 5 * Math.sqrt(u)) * k, 34, 1, sem + i, alfa * 0.7 * (1 - u) * (1 - u), false); }
    for (let i = 0; i < 16 && t < 2; i++) { const vx = (h1(sem + 2, i) - 0.5) * 30, vy = 5 + 15 * h1(sem + 3, i), x = s.x + vx * t * k, y = s.y - (vy * t - 11 * t * t) * k; if (y > agua + 1) continue;
      const w = Math.max(1 / SC, (0.3 + 0.9 * h1(sem + 4, i) ** 2) * k * 0.6), gi = Math.abs(Math.cos(t * (7 + 9 * h1(sem + 5, i)) + i)); ctx.globalAlpha = alfa; ctx.fillStyle = i % 3 ? '#3a4146' : '#98a1a6'; ctx.fillRect(fino(x - w / 2), fino(y - w * gi / 2), w, Math.max(1 / SC, w * gi)); }
    const vida = 2.4, cada = 0.22, i1 = Math.floor(Math.min(t, 30) / cada), i0 = Math.max(0, Math.ceil((t - vida) / cada));
    for (let i = i0; i <= i1; i++) { const ed = t - i * cada, u = ed / vida; if (u > 1) continue; copoC(s.x + ((h1(sem, i) - 0.5) * b.r + ed * ed * 0.5) * k, s.y - (b.r * 0.4 + ed * 3.6) * k, (0.9 + 2.6 * Math.sqrt(u)) * k, 16, 1, sem + i, alfa * 0.42 * (1 - u) * c1(ed / 0.2), false); }
  }
  ctx.restore(); ctx.globalAlpha = 1;
}

const negroC = (x, y, d, e, s, a) => negro(x, y, d, s, a);
/** LOS BALAZOS: `b` = { x, y, d (0..1), t (el ultimo), t0, tS (cuando salto la chapa), hoyos: [x, y, ...] }. */
export function balazos(P, alfa, z) {
  const L = blanco.balazos; if (!L.length) return;
  let arden = 0; ctx.save();
  for (const b of L) {
    const s = P(b.x, b.y), k = s.k, sem = b.s;
    // los agujeros, con el labio de la chapa doblada arriba
    const g = Math.max(1.5 / SC, 0.32 * k), brasa = c1(1 - (run.t - b.t) / 1.4);
    for (let i = 0; i < b.hoyos.length; i += 2) { const p = P(b.hoyos[i], b.hoyos[i + 1]), q = g * (0.8 + 0.6 * h1(sem, i)); ctx.globalAlpha = alfa;
      if (k > 1.6) { ctx.fillStyle = '#9a9384'; ctx.fillRect(fino(p.x - q * 0.7), fino(p.y - q * 0.85), q * 1.4, Math.max(1 / SC, q * 0.3)); }
      ctx.fillStyle = brasa > 0.35 && i / 2 === (b.n - 1) % (b.hoyos.length / 2) ? '#ff9a3c' : '#0c0d0f'; ctx.fillRect(fino(p.x - q / 2), fino(p.y - q / 2), q, q); }
    // el humo: hilo gris, despues negro
    const f = c1((b.d - 0.12) / 0.7); if (f > 0 && arden < 7) { arden++; const te = run.t - b.t0, vida = 2.2 + 2 * f, cada = 0.30 - 0.12 * f, i1 = Math.floor(te / cada), i0 = Math.max(0, Math.ceil((te - vida) / cada));
      for (let i = i0; i <= i1; i++) { const ed = te - i * cada, u = ed / vida, d0 = (0.9 + 3.6 * f * Math.sqrt(u) + 1.4 * u) * k, d = crece(d0, 80); (f < 0.2 ? copo : negroC)(s.x + ((h1(sem, i) - 0.5) * 1.2 + ed * 1.0 + ed * ed * 0.4) * k, s.y - (ed * 5 - ed * ed * 0.4) * k, d, ed * 0.3, sem + i, alfa * (1 - u * u) * (0.5 + 0.42 * f) * c1(ed / 0.15) * claro(d0, 20), false); }
      const q = c1((b.d - 0.42) / 0.45); if (q > 0) { for (let i = 0; i < 4; i++) { const v = (i - 1.5) / 1.5, r = (1.6 + 2.6 * q) * (1.15 - 0.5 * Math.abs(v)) * (0.85 + 0.15 * Math.sin(run.t * (11 + i * 2) + i * 2 + sem)); ctx.globalAlpha = alfa * claro(r * k * 1.35, 34, 0.8);
          llama(s.x + (v * 1.5 * q + 0.2) * k, s.y + 0.4 * k, Math.max(2.5, crece(r * k * 1.35, 120)), run.t + i * 0.13, sem + i); }
        luz(ctx, s.x, s.y, crece(4.5 * k * q + 2, 140), [255, 140, 52], 0.38 * q * alfa * claro(4.5 * k * q + 2, 46, 0.8) * (0.85 + 0.15 * Math.sin(run.t * 17 + sem))); } }
    // la chapa que salta, una vez por zona: tumba, cae y larga humo
    const tp = run.t - b.tS; if (b.tS > 0 && tp < 1.6) for (let i = 0; i < 11; i++) {
      const vx = (h1(sem + 1, i) - 0.5) * 26, vy = 9 + 13 * h1(sem + 2, i), pos = q => [s.x + vx * q * k, s.y - (vy * q - 11 * q * q) * k], [x, y] = pos(tp); if (y > P(b.x, blanco.base).y + 1) continue;
      for (let j = 1; j < 5; j++) { const q = tp - j * 0.05; if (q < 0) break; const [hx, hy] = pos(q); copo(hx, hy, Math.min(7, (0.5 + 0.35 * j) * k), 1, sem + i + j, alfa * 0.45 * (1 - j / 5) * (1 - tp / 1.6), false); }
      const w = Math.max(1 / SC, (0.25 + 0.6 * h1(sem + 3, i) ** 2) * k * 0.6), gi = Math.abs(Math.cos(tp * (7 + 9 * h1(sem + 4, i)) + i)); ctx.globalAlpha = alfa; ctx.fillStyle = i % 4 ? '#23282c' : '#747c81'; ctx.fillRect(fino(x - w / 2), fino(y - w * gi / 2), w, Math.max(1 / SC, w * gi)); if (i % 3 === 0 && tp < 0.7) { ctx.fillStyle = '#ffb24a'; ctx.fillRect(fino(x - w / 2), fino(y), Math.max(1 / SC, w * 0.35), Math.max(1 / SC, w * 0.2)); } }
  }
  ctx.restore(); ctx.globalAlpha = 1;
}

/** LAS PIEZAS QUE SE SUELTAN (24/12): la malla dibuja la pieza; aca, el humo que deja en el aire, el golpe contra la cubierta, el chorro del mar cuando
 *  cae y el humo del pie que quedo. `z`: a la que se dibuja el buque. */
export function pedazos(z, alfa) {
  const D = piezasDe(blanco.nombre, blanco.clase), e = BL.LEN / D.E, B = 7, P = p => proj(BL.X + p[0] * e, blanco.base + p[1] * e, Math.max(20, z + (p[2] + B) * e)); ctx.save();
  for (const r of blanco.rotas) { const q = D.piezas[r.i], t = run.t - r.t, L = q.tope - q.corte, sem = 700 + r.s % 991, k = P([q.x, q.corte, q.z]).k * e; if (t < 0) continue;
    const vuela = r.modo === 'vuela' || r.modo === 'mar';
    if (vuela && t < r.agua + 1) for (let j = 9; j >= 1; j--) { const a = t - j * 0.07; if (a < 0.05 || a > r.agua) continue; const p = pose(r, q, a); if (!p) continue; const s = P(pasa(p, q.x, q.corte + L * 0.35, q.z)), u = j / 9; copoC(s.x, s.y, (1.2 + 3.4 * u) * k, 20, a, sem + j, alfa * 0.6 * (1 - u) * (1 - 0.6 * t / (r.agua + 1)), false); }
    if (vuela && r.agua > 0 && t > r.agua && t < r.agua + 1.9) drawColumna(P([r.ax, 0, r.az]), { t: t - r.agua, vida: 1.8, x: r.ax + sem }, Math.min(15, 4 + L * 0.7) * e, { ancho: Math.min(3, 1 + q.ancho * 0.25) * e, gotasN: 20, subeT: 0.15, caeT: 0.7 });
    if (r.modo === 'cae' && t > 1.1 && t < 2.6) for (let i = 0; i < 7; i++) { const u = (t - 1.1) / 1.5, f = i / 6, s = P([q.x + r.dir * Math.sin(r.th) * L * f, q.corte + Math.cos(r.th) * L * f + u * 2, q.z]); copoC(s.x + (h1(sem, i) - 0.5) * 4 * u * k, s.y, (1.5 + 5 * Math.sqrt(u)) * k, 22, 1, sem + i, alfa * 0.6 * (1 - u) * (1 - u), false); }
    // el pie: un hilo negro mientras arde
    if (r.modo !== 'dobla' && q.tipo !== 'nave' && q.tipo !== 'carga' && q.tipo !== 'bote') { const vida = 2.6, cada = 0.26, tt = Math.min(t, 16), i1 = Math.floor(tt / cada), i0 = Math.max(0, Math.ceil((t - vida) / cada)); for (let i = i0; i <= i1; i++) { const ed = t - i * cada, u = ed / vida; if (u > 1) continue; const s = P([q.x + ed * 1.2 + ed * ed * 0.5, q.corte + ed * 5.5, q.z]); const d = (1.2 + 4 * Math.sqrt(u)) * k; negro(s.x, s.y, crece(d, 80), sem + i, alfa * 0.5 * (1 - u) * claro(d, 20)); } }
  }
  ctx.restore(); ctx.globalAlpha = 1;
}
