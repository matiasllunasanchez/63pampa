// EL CHAFF, NUEVO (23/12, el autor: "mejora visualmente los chafs, el efecto chaf"). SOLO DIBUJO: donde esta cada tubo, cada tira y la bengala lo dice
// systems/chapitas.js, y cuanto duran, CHAPITAS en data/tuning.js. Las reglas del autor (8/10) siguen: los brillos son BLANCOS, las tiras se tienen que
// ver, el halo de la bengala no pasa del 25% y la bengala es "marron con fuego y humo saliendo".
//
//   1. SALE: el fogonazo del cartucho y los tubos girando, cada uno con su hilo de humo.
//   2. REVIENTA: cada tubo a su tiempo, con un chispazo y su nubecita.
//   3. LA NUBE: cintas de aluminio que se tumban. La cara que mira al sol se enciende, la otra toma el color del aire, y cuando una agarra la luz de lleno
//      destella en cruz. Atras, el polvillo fino que titila, y una bruma plateada muy leve.
//   4. LA BENGALA: fuego vivo, chispas que caen, su hilo de humo, y su luz en las cintas que tiene cerca y en el agua.
//
// Entra por game.js `drawChapitas` con la pieza `elementos` de UPGRADE.
import { ctx } from './ctx.js';
import { run } from '../core/run.js';
import { proj } from '../core/fx.js';
import { CHAPITAS } from '../data/tuning.js';
import { luz } from './brillo.js';
import { luzNoche } from './noche.js';
import { luzAhora } from './aviones_nuevos.js';
import * as chafita from './chafita.js';
import { PIX, lim, h1, red, copo, fuego, reflejo } from './humo_pixel.js';

const cerca = z => lim((z - 3) / 5, 0, 1), hx = c => `rgb(${c.map(v => Math.round(lim(v, 0, 255))).join(',')})`;
/** Una raya de pixeles finos, sin suavizar. */
function raya(x, y, L, a, g) { const c = Math.cos(a), s = Math.sin(a), n = Math.max(1, Math.round(L / PIX)); for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * PIX; ctx.fillRect(red(x + c * u), red(y + s * u), g, g); } }
/** El destello en cruz: el centro blanco y cuatro puntas que se afinan. */
function cruz(x, y, r, a) {
  ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; const X = red(x), Y = red(y), n = Math.max(1, Math.round(r / PIX)); ctx.fillRect(X - PIX, Y - PIX, PIX * 3, PIX * 3);
  ctx.fillStyle = '#e4eeff'; for (let i = 2; i <= n; i++) { ctx.globalAlpha = a * (1 - (i - 1) / n) * .9; const d = i * PIX; ctx.fillRect(X + d, Y, PIX, PIX); ctx.fillRect(X - d, Y, PIX, PIX); ctx.fillRect(X, Y + d, PIX, PIX); ctx.fillRect(X, Y - d, PIX, PIX); }
}
export function chapitasNuevas(nubes) {
  if (!nubes.length) return; const [K, kid] = luzAhora(), so = K.sol, ml = Math.max(...K.l), fz = lim(ml * .9, .45, 1), sm = ctx.imageSmoothingEnabled, B = CHAPITAS.BENGALA, AB = CHAPITAS.TUBO_ABRE;
  // la cinta en cinco tonos: de la sombra (el color del aire) al blanco
  const os = K.s.map(v => 40 + 120 * v / Math.max(...K.s) * fz), cl = K.l.map(v => 250 * (.78 + .22 * v / ml) * fz), TON = [0, .3, .55, .8, 1].map(t => os.map((v, i) => v + (cl[i] - v) * t)), CAL = TON.map(c => hx([c[0] * .5 + 150, c[1] * .5 + 84, c[2] * .5 + 30])), FRI = TON.map(hx);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  for (const n of nubes) { const t = n.t, a0 = Math.min(1, n.vida); if (a0 <= 0) continue; if (n.sem === undefined) n.sem = (Math.random() * 1e6) | 0;
    const tv = Math.min(t, AB), sale = CHAPITAS.TUBO_SALE * CHAPITAS.NUBE * tv * (1 - tv / (2 * AB + .3)), tubo = q => ({ x: n.x + q.vx * sale, y: n.y + q.vy * sale, z: n.z + q.vz * sale }), c0 = proj(n.x, n.y, Math.max(3, n.z)), cz = cerca(n.z);
    // 1. EL FOGONAZO del cartucho
    if (t < .12 && n.z > 3) { const u = t / .12, r = c0.k * (.20 + u * .5); for (let i = 0; i < 7; i++) copo(c0.x + Math.cos(i * .9) * r * .7, c0.y + Math.sin(i * .9) * r * .5, r * .6, i + n.sem, u < .5 ? 3 : 2, 'gris', (1 - u) * cz, K, kid); fuego([c0.x / PIX, c0.y / PIX, Math.min(26, r * (.95 - u * .5) / PIX), u * .7], n.sem % 7); luz(ctx, c0.x, c0.y, r * 4, [255, 214, 160], (1 - u) * .5); }
    if (t < AB) { n.tubos.forEach((q, j) => { const p = tubo(q); if (p.z < 3) return; const s = proj(p.x, p.y, p.z), an = q.a + q.w * t, ca = Math.abs(Math.cos(an * 2 + j)), L = Math.max(2.5, s.k * CHAPITAS.TUBO_M * 1.5);
        for (let i = 1; i < 5; i++) { const f = 1 - i * .16, h = proj(n.x + (p.x - n.x) * f, n.y + (p.y - n.y) * f, n.z + (p.z - n.z) * f); copo(h.x, h.y, Math.max(.5, s.k * .035 * i), j + i, i < 2 ? 1 : 0, 'gris', .5 * (1 - i / 5) * cerca(p.z), K, kid); }
        ctx.globalAlpha = cerca(p.z); if (!chafita.dibujar(Math.abs(Math.sin(q.a * 1.3 + q.w * .6 * t)), an, s.x, s.y, L)) { ctx.fillStyle = FRI[ca > .6 ? 4 : 2]; raya(s.x, s.y, L, an, 1); }
        if (ca > .75) cruz(s.x, s.y, 1.5 + L * .5, (ca - .75) * 4 * cerca(p.z)); }); ctx.globalAlpha = 1; continue; }
    const te = t - AB, abre = (.35 + te * 1.6) * CHAPITAS.NUBE, bg = n.bengala, hay = bg && bg.z >= 3 && bg.z < 9999, lat = .8 + .2 * Math.sin(run.t * 31), bs = hay ? proj(bg.x, bg.y, bg.z) : null;
    // LA BRUMA PLATEADA: bien leve, que las cintas manden
    if (n.z > 3) for (let i = 0; i < 9; i++) { const a = i * 2.4 + n.sem, d = abre * (.25 + .6 * h1(n.sem, i)), p = proj(n.x + Math.cos(a) * d, n.y + Math.sin(a) * d * .6 - te * .3, Math.max(3, n.z + (h1(n.sem + 1, i) - .5) * abre)); copo(p.x, p.y, Math.min(16, p.k * abre * .34), i, 0, 'plata', .15 * a0 * cz * lim(1.6 - te * .55, 0, 1), K, kid); }
    // 2. LOS TUBOS QUE REVIENTAN, cada uno a su tiempo
    if (te < .5) n.tubos.forEach((q, j) => { const e = te - h1(n.sem + 2, j) * .22; if (e < 0 || e > .26) return; const p = tubo(q); if (p.z < 3) return; const s = proj(p.x, p.y, p.z), u = e / .26, r = s.k * (.10 + .26 * Math.sqrt(u)); copo(s.x, s.y, r, j, u < .2 ? 3 : u < .4 ? 1 : 0, 'gris', (1 - u) * .8 * cerca(p.z), K, kid); if (u < .4) cruz(s.x, s.y, Math.max(2, s.k * .28) * (1 - u), (1 - u / .4) * cerca(p.z)); });
    // 3. EL POLVILLO: motas de un pixel que titilan en todo el volumen
    for (let i = 0; i < 260; i++) { const r = h1(n.sem + 7, i), z = n.z + (h1(n.sem + 3, i) - .5) * 2.8 * abre; if (z < 3) continue; const ti = Math.sin(run.t * (7 + r * 13) + i * 2.1); if (ti < .15) continue; const p = proj(n.x + (h1(n.sem + 4, i) - .5) * 3 * abre, n.y + (h1(n.sem + 5, i) - .5) * 2 * abre - te * te * (.4 + r * .8), z); ctx.globalAlpha = a0 * cerca(z) * (ti - .15) * .9; ctx.fillStyle = ti > .85 ? '#ffffff' : FRI[ti > .5 ? 4 : 3]; ctx.fillRect(red(p.x), red(p.y), PIX, PIX); }
    // EL HUMO DE LA BENGALA, detras de todo lo que brilla
    n.humos = n.humos || []; if (bg && t - (n.humoUlt === undefined ? -9 : n.humoUlt) >= B.HUMO_CADA * .6 && n.vida > .5) { n.humoUlt = t; n.humos.push({ x: bg.x, y: bg.y + .05, dz: bg.z - n.z, t, f: n.humos.length }); } n.humos = n.humos.filter(h => t - h.t < B.HUMO_VIDA);
    for (const h of n.humos) { const z = n.z + h.dz; if (z < 3) continue; const e = t - h.t, u = e / B.HUMO_VIDA, s = proj(h.x + Math.sin(e * 3 + h.f) * .06 * e, h.y + .1 + e * 1.1, z); copo(s.x, s.y, s.k * (.05 + u * .22), h.f, e < .10 ? 3 : e < .22 ? 1 : 0, 'gris', .72 * (1 - u) * a0 * cerca(z), K, kid); }
    // LAS CINTAS: cada una de las del sistema con dos hermanas al lado
    const cr = []; n.tiras.forEach((q, i) => { const c = tubo(n.tubos[q.tubo]); for (let h = 0; h < 3; h++) { const w = i * 3 + h, dx = q.dx + (h ? (h1(n.sem + 8, w) - .5) * 1.1 : 0), dy = q.dy + (h ? (h1(n.sem + 9, w) - .5) * .9 : 0), z = c.z + (q.dz + (h ? (h1(n.sem + 6, w) - .5) : 0)) * abre; if (z < 3) continue;
        const s = proj(c.x + dx * abre + Math.sin(te * 5 + w) * .05, c.y + dy * abre - q.cae * te * te * (h ? .8 : 1), z), an = q.a + q.w * te * (h ? .8 + h * .3 : 1) + h * 2.1, tu = q.a * 1.7 + w + te * (5 + Math.abs(q.w)), L = lim(s.k * (.11 + .10 * h1(4, w)), 1, 6), pe = Math.abs(Math.cos(tu * .7)), a = a0 * cerca(z);
        // la normal de la cinta, tumbandose: cuanto mira al sol
        const nx = Math.cos(an + 1.57) * Math.sin(tu), ny = Math.sin(an + 1.57) * Math.sin(tu), nz = Math.cos(tu), li = Math.abs(nx * so[0] - ny * so[1] + nz * so[2]) / (Math.hypot(...so) || 1), db = bs && hay ? Math.hypot(s.x - bs.x, s.y - bs.y) / (s.k * 1.1) : 9, to = Math.min(4, li * 5 | 0);
        ctx.globalAlpha = a; ctx.fillStyle = (db < 1 && h1(w, 2) > db ? CAL : FRI)[to]; const g = s.k > 13 ? 1 : PIX; raya(s.x, s.y, L * (.35 + .65 * pe), an, g);
        if (g > PIX && L > 3) { ctx.fillStyle = FRI[Math.max(0, to - 2)]; raya(s.x + Math.sin(an) * PIX, s.y + PIX * 1.5, L * .6 * pe, an + .15, PIX); }     // el doblez, en sombra
        if (li > .93) cr.push(s.x, s.y, Math.min(5, 1.5 + s.k * .16), (li - .93) / .07 * a * lim(fz * 1.2, 0, 1)); } });
    for (let i = 0; i < cr.length; i += 4) cruz(cr[i], cr[i + 1], cr[i + 2], cr[i + 3]);
    // 4. LA BENGALA
    if (hay) { const s = bs, k = a0 * cerca(bg.z), al = s.k * B.ALTO, D = []; ctx.globalAlpha = k;
      ctx.fillStyle = '#5a3a24'; const w = Math.max(1, red(al * .24)), h = Math.max(1.5, red(al * .62)); ctx.fillRect(red(s.x - w / 2), red(s.y - h), w, h); ctx.fillStyle = '#93643e'; ctx.fillRect(red(s.x - w / 2), red(s.y - h), Math.max(PIX, red(w * .35)), h); ctx.fillStyle = '#2c1c14'; ctx.fillRect(red(s.x - w / 2), red(s.y - h), w, PIX);
      for (let i = 0; i <= 5; i++) { const u = i / 5; D.push((s.x + Math.sin(run.t * 21 + u * 5) * al * .10 * u) / PIX, (s.y + al * (.02 + u * .75)) / PIX, Math.min(20, Math.max(1.5, al * (.20 + .10 * Math.sin(u * 2.4) - .18 * u * u) * lat / PIX * 1.2)), u); } fuego(D, n.sem % 9);
      for (let i = 0; i < 16; i++) { const f = run.t * 2.3 + i / 16, p = f % 1, q = Math.floor(f) * 17 + i, x = s.x + (h1(q, 1) - .5) * al * 2.4 * p, y = s.y + al * (.2 + p * .9 + p * p * 1.8); ctx.globalAlpha = k * (1 - p); ctx.fillStyle = p < .3 ? '#fff6cf' : p < .65 ? '#ffb14a' : '#e0561e'; ctx.fillRect(red(x), red(y), PIX * (p < .3 && s.k > 9 ? 2 : 1), PIX * (p < .3 && s.k > 9 ? 2 : 1)); }
      ctx.globalAlpha = 1; const R = Math.max(5, s.k * B.LUZ) * lat; luz(ctx, s.x, s.y + al * .2, R * 1.6, [255, 170, 90], B.LUZ_A * k); luzNoche(ctx, s.x, s.y, R * 1.8, [255, 170, 90], B.NOCHE_A * k); reflejo(bg.x, bg.y, bg.z, 1.4, .6 * k * lat, ['#ff9a3c', '#ffe0a0'], n.sem % 97); }
    if (n.z > 3) reflejo(n.x, n.y, n.z, abre * 1.2, .34 * a0 * fz * cz, ['#dfe8f4', '#ffffff'], (n.sem % 89) + 3);
    ctx.globalAlpha = 1; }
  ctx.restore(); ctx.imageSmoothingEnabled = sm;
}
