// LO QUE SE ABRE AL PASAR (25/12/2026). UN SOLO EFECTO, TRES VARIANTES:
//   EL AGUA    la columna del cañon o de la bomba se parte en dos ("como Moises, bien epicamente para el costado"): dos paredes que se abren
//   EL HUMO    y el polvo y las nubes: un surco con los bordes que se enrulan y se cierran despacio ("hoy se siente plano")
//   LA OLA     lo que salta nace en la CRESTA, donde el avion la toca, y le pasa por encima; al vidrio llegan despues unas gotas
// SOLO DIBUJO: no daña ni empuja (eso lo decide game.js con lo que devuelven systems/artilleria.js y `pasoCruce`). Vive en unidades del mundo y
// en el reloj del juego (con la concentracion se ve en camara lenta). Lo que se levanta lleva parte de TU velocidad: queda un instante delante del ojo.
import { ctx, W, H, SC, PZ, F } from './ctx.js';
import { proj } from '../core/fx.js';
import { run } from '../core/run.js';
import { plane, S } from '../core/state.js';
import { obstacles } from '../core/world.js';
import { blanco } from '../core/blanco.js';
import { esTierraEn } from '../core/geografia.js';
import { ALTO } from '../data/tuning.js';
import { TONOS } from './salpicadura.js';
import { copo } from './explosion_nueva.js';
import { ruido } from './humo_pixel.js';
import { HOJAS } from '../core/hojas_explosion.js';
import { polvo } from './fuego_nuevo.js';
import { enLasIslas } from './climas_nuevos.js';
import { partirVidrio, preparaBaldazo } from './baldazo.js';
import { abre, ANCHO } from '../core/cruce.js';

const G = 22, MAX_HEBRAS = 320, MAX_RULOS = 26, TAU = Math.PI * 2;
const PARED = { VIDA: 0.85, LEJOS: 3, CERCA: 2.6, VIENE: 5 };
const AMBOS = [-1, 1], IZQ = [-1], DER = [1], paredes = [], hebras = [], rulos = [];
let t0 = -1, sale = 0;
const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const Q = v => Math.round(v * SC) / SC, azar = (a, b) => a + Math.random() * (b - a), c1 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const suave = (sem, v) => { const n = Math.floor(v), f = v - n, w = f * f * (3 - 2 * f); return h1(sem, n) * (1 - w) + h1(sem, n + 1) * w; };
const hebra = (x, y, z, vx, vy, vz, espera, vida, w) => { if (hebras.length < MAX_HEBRAS) hebras.push({ x, y, z, vx, vy, vz, t: -espera, vida, w, tono: Math.random() * 3 | 0 }); };

/** EL AGUA PARTIDA: el avion entro en una columna de `alto` m, en `x`. `vidrio` = llena la pantalla un instante. Devuelve si era agua. */
export function partirAgua(x, alto, vidrio = true) {
  if (esTierraEn(x, run.dist + PZ)) { surco('turba', 1.7); return false; }   // (sobre la tierra la salva levanta polvo, no agua)
  preparaCruce(true); if (paredes.length > 2) paredes.shift();
  paredes.push({ x: plane.x, y: plane.y, y0: 0, alto: Math.max(4, alto), lados: AMBOS, off0: 1.1, ancho: ANCHO, cerca: PARED.CERCA, vida: PARED.VIDA, t: 0, sem: Math.random() * 1e5 | 0 });
  for (const sg of [-1, 1]) for (let i = 0; i < 46; i++) { const q = Math.random();
    hebra(plane.x + sg * azar(0.3, 1.6), azar(0.2, alto * 0.95), PZ + azar(-3, 2), sg * azar(5, 17) * (1 - q * 0.5), azar(2, 13), azar(-9, -2), Math.random() * 0.14, azar(0.45, 0.95), azar(0.7, 1.6)); }
  if (vidrio) partirVidrio();
  return true;
}
/** LA OLA TE ROZA de `lado` (-1/1), con fuerza `c` 0..1: revienta en la cresta (`xc`, `yc`), salta por encima del ala y chorrea por la panza. */
export function saltaOla(lado, c, xc, yc) {
  // (la cortina que salta de la cresta, mas alta que el avion, y se abre hacia afuera)
  if (c > 0.35) { preparaCruce(true); if (paredes.length > 3) paredes.shift();
    paredes.push({ x: plane.x, y0: yc - 0.3, alto: (plane.y - yc + 2.6) * (0.55 + 0.55 * c), lados: lado < 0 ? IZQ : DER, off0: Math.max(1.4, Math.abs(xc - plane.x)), ancho: 4.5, cerca: 7, vida: 0.48, t: 0, sem: Math.random() * 1e5 | 0 }); }
  const n = Math.round(30 + 70 * c), alto = Math.max(0.6, plane.y - yc);
  for (let i = 0; i < n; i++) { const q = Math.random(), sube = Math.sqrt(2 * G * (alto + azar(0.4, 2.6) * (0.4 + c)));   // (lo justo para pasar el ala)
    hebra(xc + azar(-2.6, 3.4) * lado, yc + azar(-0.4, 0.2), PZ + azar(-0.6, 1.6), -lado * azar(-2.5, 9) * (0.5 + 0.5 * c), sube * (0.55 + 0.5 * q), azar(-6, -1.5), Math.random() * 0.10, azar(0.4, 0.8), azar(0.8, 1.9)); }
  // y lo que ya esta en el avion: corre por el ala y la panza hacia atras y se suelta en el borde
  for (let i = Math.round(10 + 34 * c); i > 0; i--) hebra(plane.x + lado * azar(0.4, 5), plane.y - azar(0.1, 0.7), PZ + azar(-0.8, 0.4), lado * azar(0, 5), azar(0, 5) * c, azar(-9, -4), azar(0.06, 0.22), azar(0.25, 0.55), azar(0.5, 1.1));
}
/** UN RULO de cada lado del surco. `que`: 'humo' | 'negro' | 'turba' | 'nube'; `r` = tamaño en m. */
function rulo(que, r, fz, espera = 0) {
  for (const sg of [-1, 1]) { if (rulos.length >= MAX_RULOS) rulos.shift();
    rulos.push({ que, sg, x: plane.x + sg * 2, y: plane.y + azar(-0.5, 0.7), z: PZ - 0.6, r, fz, t: -espera, vida: que === 'nube' ? 0.7 : azar(0.95, 1.3), v: azar(6, 9), sem: Math.random() * 1e5 | 0 }); }
}
/** EL SURCO en lo que se acaba de cruzar: varios rulos en fila, que se van quedando atras. */
export function surco(que, r, fz = 1) { for (let i = 0; i < 6; i++) rulo(que, r * (0.85 + 0.07 * i), fz, i * 0.045); }

// QUE TAN ANCHO Y ALTO es cada cosa que se puede cruzar, y de que es
function nubeDe(o) {
  if (o.type === 'humo') return o.humoT > 0.5 && o.humoT < o.humoMax - 0.4 ? { hw: 3.6, alto: Math.min(15, 2 + o.humoT * 4), que: 'humo', r: 2.1 } : null;
  if (o.type === 'boom') return o.boomT > 0.25 && o.boomT < 4 ? { hw: 6 * (o.escala || 1), alto: 22 * (o.escala || 1), que: 'humo', r: 2.2 } : null;
  if (o.type === 'airboom') { const R = 6.5 * (o.scale || 1); return !o.pix && o.boomT > 0.2 && o.boomT < 1.4 && Math.abs(o.y - plane.y) < R ? { hw: R, alto: 1e3, que: 'humo', r: 1.2 + (o.scale || 1) * 0.5 } : null; }
  if (o.type === 'salpica' && o.boomT < o.dur * 0.85) return o.tierra ? { hw: o.ancho * 1.3, alto: o.alto + o.y, que: 'turba', r: 1.9 } : { hw: o.ancho, alto: (o.alto + o.y) * Math.min(1, o.boomT / o.subeT) * (1 - 0.8 * (1 - Math.min(1, (o.dur - o.boomT) / o.caeT)) ** 2), que: 'agua', r: 1 };
  return null;
}
let nubeD = 0;
export function cruceSeco() { paredes.length = hebras.length = rulos.length = 0; }
/** Un cuadro, antes de dibujar el mundo. Devuelve cuanta AGUA partiste recien (0 = nada, 1 = la columna de una bomba): el ruido y la sacudida los pone game.js. */
export function pasoCruce() {
  const dt = Math.max(0, Math.min(0.05, run.t - t0)); if (run.t < t0) cruceSeco(); t0 = run.t; sale = 0;
  if (dt <= 0) return 0;
  for (const l of [paredes, hebras, rulos]) for (const p of l) p.t += dt;
  for (const p of hebras) if (p.t > 0) { p.vy -= G * dt; p.vx *= 1 - 0.9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
  for (const p of rulos) if (p.t > 0) p.z -= 6.5 * dt;
  for (let i = hebras.length - 1; i >= 0; i--) { const p = hebras[i]; if (p.t > p.vida || p.y < 0 || p.z < 2.2) hebras.splice(i, 1); }
  for (let i = paredes.length - 1; i >= 0; i--) if (paredes[i].t > paredes[i].vida) paredes.splice(i, 1);
  for (let i = rulos.length - 1; i >= 0; i--) if (rulos[i].t > rulos[i].vida) rulos.splice(i, 1);
  if (S.state === 'relevo') cruceSeco();   // (la camara vuelve para atras: lo que iba delante del ojo no viaja con ella)
  if (S.state !== 'play' || enLasIslas()) return 0;
  for (const o of obstacles) {
    if (o.type !== 'humo' && o.type !== 'boom' && o.type !== 'airboom' && o.type !== 'salpica') continue;
    if (o.type === 'salpica' && o.alto >= 10 && !o.tierra && o.z > PZ) preparaCruce();
    const antes = o.cruzZ; o.cruzZ = o.z; if (o.surco || !(antes > PZ && o.z <= PZ)) continue;
    const n = nubeDe(o); if (!n || Math.abs(plane.x - o.x) > n.hw || plane.y > n.alto) continue;
    o.surco = { x: plane.x, t: run.t };
    if (n.que !== 'agua') surco(n.que, n.r); else if (o.alto >= 10) { if (partirAgua(o.x, n.alto)) sale = 1; }
  }
  // EL HUMO DEL BUQUE QUE ARDE: se lo cruza al pasarle por encima
  const zb = blanco.z, ab = pasoCruce.zb; pasoCruce.zb = blanco.on ? zb : undefined;
  if (blanco.on && ab > PZ && zb <= PZ && plane.y < blanco.base + 24 && blanco.marcas.some(m => run.t - m.t > 0.6 && Math.abs(m.x - plane.x) < 8)) surco('negro', 2.3);
  // LAS NUBES: mientras estas adentro, el surco sigue
  if (Math.abs(plane.y - ALTO.NUBES) < ALTO.ESPESOR && (nubeD -= dt) <= 0) { nubeD = 0.13; rulo('nube', azar(1.3, 2), 0.7); }
  return sale;
}

const grano = (x, y, w, h) => ctx.fillRect(Q(x), Q(y), Math.max(0.5, Q(w)), Math.max(0.5, Q(h)));
// LA LAMINA DE AGUA de las paredes, horneada con la luz del clima: vetas que suben, espuma al pie y arriba, y la cresta deshecha en gotas. Dos: entera y
// rota (cayendo). Va de a FILAS por cuadro mientras la columna viene, para no hacer un tiron en el cuadro del golpe.
const TW = 400, TH = 200, FILAS = 14; let telas = [], clave = '', horno = null;
function* hornea(k) {
  const col = TONOS.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))), hechas = [];
  const vuelta = (x, y, px, sem) => { const f = x / TW, a = ruido(x / px + sem, y), b = ruido((x - TW) / px + sem, y); return a * (1 - f) + b * f; };   // (cierra de un borde al otro)
  for (let rota = 0; rota < 2; rota++) { const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH; const g = cv.getContext('2d'), I = g.createImageData(TW, TH), d = I.data;
    for (let y = 0; y < TH; y++) { const v = 1 - (y + 0.5) / TH;                                       // 0 al pie, 1 arriba
      for (let x = 0; x < TW; x++) {
        const tuerce = (vuelta(x, v * 3, 30, 7) - 0.5) * 16, xx = (x + tuerce * v + TW) % TW, veta = vuelta(xx, v * 1.7, 8, 31) * 0.36 + vuelta(xx, v * 3.2, 2.7, 63) * 0.40 + vuelta(xx, v * 8, 1.3, 95) * 0.24;
        const techo = 0.60 + 0.26 * vuelta(x, 1.5, 34, 11) + 0.14 * vuelta(x, 4.5, 9, 17), sobre = v - techo;   // la cresta: baja y alta, nunca una linea
        let n = veta; const punto = h1(x * 3 + rota * 991, y * 7);
        if (sobre > 0 && (punto > 0.34 - sobre * 1.5 || h1((x >> 1) + 5, y >> 1) > 0.6)) continue;           // gotas cada vez mas ralas
        if (sobre > -0.12 && punto < (sobre + 0.12) * 3.2 && sobre <= 0) continue;
        if (rota && veta < 0.46 + 0.10 * v + (punto - 0.5) * 0.12) continue; if (!rota && veta < 0.27 && punto < 0.5) continue;
        const espuma = c1(1 - v / 0.10) * 0.45 + c1((sobre + 0.22) / 0.22) * 0.34, l = (n - 0.5) * 2.6 + 0.46 + espuma + (((x + y) & 1) - 0.5) * 0.08;
        const c = col[l > 0.86 ? 0 : l > 0.56 ? 1 : l > 0.24 ? 2 : 3], o = (y * TW + x) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = l > 0.86 ? 250 : l > 0.56 ? 215 : l > 0.24 ? 165 : 120; }
      if (y % FILAS === FILAS - 1) yield; }
    g.putImageData(I, 0, 0); hechas.push(cv); }
  telas = hechas; clave = k;
}
/** Viene una columna: la lamina y el vidrio se arman antes. `ya` = terminarla ahora. */
export function preparaCruce(ya) {
  preparaBaldazo(); const k = TONOS.join(); if (k === clave) return; if (!horno || horno.k !== k) { horno = hornea(k); horno.k = k; }
  do { if (horno.next().done) { horno = null; return; } } while (ya);
}
/** LA PARED de un lado: la lamina en columnas, de adelante hacia el ojo; se abre y se vuelca hacia afuera. */
function pared(p, sg, z0, z1) {
  if (!telas.length) return;
  const t = p.t, ab = abre(t), off = p.off0 + ab * p.ancho, sube = 1 - Math.pow(1 - c1(t / 0.13), 3), cae = c1((t - p.vida * 0.35) / (p.vida * 0.65)), alto = p.alto * (p.y0 ? 0.2 + 0.95 * sube : 0.75 + 0.5 * sube) * (1 - 0.8 * cae * cae), rota = c1(cae * 2.2);
  const zf = Math.min(z1, PZ + PARED.LEJOS - PARED.VIENE * t * 0.5), zn = Math.max(z0, p.cerca - 2 * t); if (zf <= zn) return;
  const zc = p.cerca - 2 * t;
  // (volcada hacia afuera: una sola inclinacion para toda la pared, asi cada columna es un dibujo solo)
  const dk = 1.5 / off, m = sg * (0.8 + 3.4 * ab) * Math.min(1, p.alto / 13) / alto; ctx.save(); ctx.transform(1, 0, -m, 1, 0, 0);
  for (let k = F / zf; k < F / zn; k += dk) {
    const z = F / k, b = proj(p.x + sg * off, p.y0 * (1 - cae * cae), z); if (b.x < -40 || b.x > W + 40) { if (off * k > W) break; continue; }
    const h = alto * (z > PZ ? 1 - (z - PZ) / 5 : p.y0 ? c1((z - zc) / 5) : 1) * k; if (h < 1) continue;
    const al = c1((z - zc) / 4) * (1 - cae * 0.75) * 0.95, u = (((z + PARED.VIENE * t) * 20 + p.sem + (sg > 0 ? 200 : 0)) % TW + TW) % TW | 0, x = Q(b.x + m * b.y), y = Q(b.y - h);
    for (const q of [0, 1]) { const a = al * (q ? rota : 1 - rota); if (a < 0.03) continue; ctx.globalAlpha = a; ctx.drawImage(telas[q], u, 0, 1, TH, x, y, 2, h); }
  }
  ctx.restore();
}
// el vapor de la nube: las mismas bocanadas, casi blancas (las del humo parecian un motor prendido fuego)
let vapores = { v: -1 };
function vapor(i) {
  if (vapores.v !== HOJAS.version) vapores = { v: HOJAS.version }; if (vapores[i] !== undefined) return vapores[i];
  const b = HOJAS.copo && HOJAS.copo(i); if (!b) return null;
  const c = document.createElement('canvas'); c.width = c.height = b.width; const g = c.getContext('2d'); g.drawImage(b, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(244,248,253,0.78)'; g.fillRect(0, 0, c.width, c.height); return vapores[i] = c;
}
/** Un rulo: copos en espiral que gira hacia afuera, crece, y al final vuelve un poco (el surco se cierra). */
function unRulo(r) {
  if (r.t <= 0) return; const u = r.t / r.vida, sale = r.v * 0.42 * (1 - Math.exp(-r.t * 5)) * (1 - 0.35 * u * u), R = r.r * (0.5 + 0.8 * Math.sqrt(u)), s = proj(r.x + r.sg * sale, r.y + 0.5 * u, r.z); if (!(s.k > 0) || r.z < 2.6) return;
  const n = 7, a = r.fz * c1(r.t / 0.07) * Math.pow(1 - u, 0.8) * c1((r.z - 2.6) / 3), tinta = r.que === 'negro' || r.que === 'turba' ? r.que : null;
  for (let i = n - 1; i >= 0; i--) { const q = i / (n - 1), an = r.sg * (-0.4 + q * 4.4 - r.t * 3.6) + (r.sg < 0 ? Math.PI : 0), rr = R * (1 - q * 0.72), x = s.x + Math.cos(an) * rr * s.k, y = s.y + Math.sin(an) * rr * 0.8 * s.k, d = R * (1.25 - q * 0.55) * s.k, al = a * (0.6 + 0.4 * q);
    const c = tinta ? polvo(tinta, (r.sem + i) % 5) : r.que === 'nube' ? vapor((r.sem + i) % 5) : null; if (!c && r.que === 'nube') continue;
    if (c) { ctx.globalAlpha = al; ctx.drawImage(c, x - d / 2, y - d / 2, d, d); } else copo(x, y, d, 1 + r.t, r.sem + i, al, false); }
}
/** Lo que esta entre `z0` y `z1`: lo de mas alla del avion va antes que el, y lo demas despues. */
export function dibujaCruce(z0, z1) {
  if (!paredes.length && !hebras.length && !rulos.length) return;
  ctx.save(); const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  for (const r of rulos) if (r.z >= z0 && r.z < z1) unRulo(r);
  ctx.imageSmoothingEnabled = false;
  for (const p of paredes) for (const sg of p.lados) pared(p, sg, z0, z1);
  // LAS HEBRAS: agua en el aire, con la cola por donde vino
  for (const p of hebras) { if (p.t <= 0 || p.z < z0 || p.z >= z1) continue;
    const u = p.t / p.vida, n = p.w > 1 ? 4 : 3; ctx.globalAlpha = c1((1 - u) * 2.2) * c1((p.z - 2.2) / 2.5) * 0.95;
    for (let j = 0; j < n; j++) { const a = j * 0.02; if (a > p.t) break; const s = proj(p.x - p.vx * a, p.y - (p.vy + G * a * 0.5) * a, p.z - p.vz * a), g = Math.max(0.5, Math.min(2, s.k * 0.085 * p.w * (1 - j * 0.2)));
      if (s.y > H + 4) break; ctx.fillStyle = TONOS[Math.min(3, p.tono + (j > 1 ? 1 : 0))]; grano(s.x - g / 2, s.y - g / 2, g, g); } }
  ctx.imageSmoothingEnabled = sm; ctx.globalAlpha = 1; ctx.restore();
}
if (typeof window !== 'undefined') window.__cruce = { partirAgua, saltaOla, surco, n: () => [paredes.length, hebras.length, rulos.length] };   // (sonda)
