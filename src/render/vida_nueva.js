// LO QUE VIVE EN EL FONDO, EN FINO (22/12, UPGRADE; el autor: "mejora los pajaros y las cosas del fondo"): las bandadas de lejos, la que se
// te cruza, el avion alto con su estela y los barcos del horizonte. SOLO DIBUJO: quien vuela, por donde y cuando lo deciden los de siempre
// (render/cielo_vida.js, systems/spawn.js), y la caja de choque de la bandada es la misma.
//
// Cada pajaro sale del torno (render/torneado.js, medidas en data/aves.js) en el pixel fino del mundo nuevo, con la luz del clima, y se guarda.
import { upgrade } from '../core/upgrade.js';
import { ctx, HOR } from './ctx.js';
import { cfg, cam } from '../core/state.js';
import { run } from '../core/run.js';
import { clima } from './climas_nuevos.js';
import { solAhora } from './mar_nuevo.js';
import { tornea, POSES, PLANEO } from './torneado.js';
import { AVES } from '../data/aves.js';
import { SHEETS } from './enemies.js';

export const vidaNueva = () => upgrade('elementos');
const CACHE = new Map(), TOPE = 700;
const nombreClima = C => (C.mezcla < 1 ? C.antes + '>' + C.nombre + Math.round(C.mezcla * 6) : C.nombre);
function guarda(id, hace) {
  let r = CACHE.get(id); if (r) { CACHE.delete(id); CACHE.set(id, r); return r; }
  r = hace(); CACHE.set(id, r); if (CACHE.size > TOPE) CACHE.delete(CACHE.keys().next().value); return r;
}
const lienzo = (w, h, D) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (D) { const x = c.getContext('2d'), I = x.createImageData(w, h); I.data.set(D); x.putImageData(I, 0, 0); } return c; };
/** Un ave (o el reactor) de `n` pixeles finos de punta a punta. `haz`: cuanto aire hay en el medio; `osc`: a contraluz del cielo, mas oscura. */
function figura(sp, n, pose, rumbo, cabeceo, banqueo, haz, osc) {
  const C = clima(), g = v => Math.round(v * 8) / 8; n = n < 26 ? Math.round(n) : n < 60 ? Math.round(n / 3) * 3 : n < 96 ? Math.round(n / 8) * 8 : 104;
  rumbo = g(rumbo); banqueo = g(banqueo); haz = g(haz);
  return guarda([sp, n, pose, rumbo, cabeceo, banqueo, haz, osc, nombreClima(C)].join(), () => {
    const r = tornea(AVES[sp], n, pose, rumbo, cabeceo, banqueo, { s: C.elS, l: C.elL, f: C.elF, a: C.elA, haz, hazC: C.sierra.hz.map(v => v / 255), osc, pleno: !C.dia ? false : !C.astro || C.elF[3] > .97 });
    return { n, w: r.w, h: r.h, x: r.x, y: r.y, im: lienzo(r.w, r.h, r.im), fi: null, borde: r.fi }; });
}
const SOL_R = 78;   // a que distancia del sol (px) se encienden los bordes
/** La pone con el centro del cuerpo en (X, Y), clavada en la grilla fina. `e`: solo lo muy grande se estira. */
function pone(r, X, Y, e = .5) {
  const x = Math.round((X - r.x * e) * 2) / 2, y = Math.round((Y - r.y * e) * 2) / 2, w = r.w * e, h = r.h * e; ctx.imageSmoothingEnabled = false; ctx.drawImage(r.im, x, y, w, h);
  if (solAhora.f > .05) { const d = Math.hypot(X - solAhora.x, Y - solAhora.y) / SOL_R; if (d < 1.6) { const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * solAhora.f * .9 * Math.exp(-d * d * 1.6); if (!pone.t || pone.k !== nombreClima(clima())) { pone.k = nombreClima(clima()); pone.t = new Map(); }
    let f = pone.t.get(r); if (!f) { const F = clima().elF; f = lienzo(r.w, r.h); const q = f.getContext('2d'); q.drawImage(r.fi || (r.fi = lienzo(r.w, r.h, r.borde)), 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = `rgb(${F.slice(0, 3).map(v => Math.round(255 * (v + (1 - v) * .4))).join()})`; q.fillRect(0, 0, r.w, r.h); if (pone.t.size > 300) pone.t.clear(); pone.t.set(r, f); }
    ctx.drawImage(f, x, y, w, h); ctx.globalAlpha = a0; } }
}

// ---------------- LAS BANDADAS DE LEJOS ----------------
const enTierra = () => cfg.terrain === 'land';
/** `b`: la bandada de render/cielo_vida.js; `bx`: donde esta en pantalla. La especie sale de un numero suyo (sin sorteos nuevos). */
export function bandadaLejos(b, bx) {
  const q = (b.ph[0] * 7.31) % 1, cerca = b.esc > 1, dir = b.vx > 0 ? 1 : -1, t = run.t, haz = cerca ? .12 : .34, osc = cerca ? .62 : .55;
  const sp = enTierra() ? (q < .7 ? 'cauquen' : 'gaviota') : q < .46 ? 'gaviota' : q < .72 ? 'cormoran' : q < .86 ? 'petrel' : 'albatros';
  const solo = sp === 'petrel' || sp === 'albatros', n0 = (cerca ? 19 : 11) * (solo ? 1.25 : 1), sep = cerca ? 9 : 5.5, n = solo ? 1 + (b.n > 5) : b.n;
  for (let i = 0; i < n; i++) { const f = b.ph[i], n1 = n0 * (.9 + .2 * ((f * 3.7) % 1)); let x, y, pose, banqueo = 0, rumbo = .95;
    if (solo) {   // planean solos, haciendo eses contra el viento: suben ladeados y bajan
      const u = t * .42 + f * 5 + i * 2.1; x = bx - dir * i * 26; y = b.y + Math.sin(u) * (cerca ? 9 : 6); banqueo = Math.cos(u) * .62; rumbo = 1.0 + .35 * Math.sin(u * .5); const g = (t * .16 + f) % 1; pose = g < .16 ? Math.floor(((t * b.ale) % 1) * POSES) : PLANEO; }
    else if (sp === 'cormoran') { x = bx - dir * i * sep * 1.5; y = b.y + Math.sin(t * .9 - i * .7) * sep * .22; pose = Math.floor(((t * b.ale * 1.35 + i * .13) % 1) * POSES); }   // en fila, corridos
    else if (sp === 'cauquen') { const lado = i % 2 ? 1 : -1, fila = (i + 1) >> 1; x = bx - dir * fila * sep * 1.25; y = b.y + lado * fila * sep * .42 + Math.sin(t * .8 + f * 4) * .8; pose = Math.floor(((t * b.ale * 1.1 + fila * .16) % 1) * POSES); }   // en V: el aletazo corre por la fila
    else { x = bx + b.dx[i] * 1.7 + Math.sin(t * .37 + f * 9) * sep * .5; y = b.y + b.dy[i] * 1.7 + Math.sin(t * .6 + f * 7) * sep * .3; banqueo = Math.sin(t * .37 + f * 9 + 1.5) * .3;
      const planea = Math.sin(t * .55 + f * 6 + b.ale) < .1; pose = planea ? PLANEO : Math.floor(((t * b.ale + f) % 1) * POSES); }   // sueltas: aletean un rato y planean
    if (x > -20 && x < 500) pone(figura(sp, n1, pose, dir * rumbo, -.22, banqueo, haz, osc), x, y); }
}

// ---------------- LA BANDADA QUE SE TE CRUZA ----------------
/** El obstaculo `birds` (seis aves; el lugar de cada una y lo que hacen al ser baleadas, como siempre). `s`: donde cae, con su escala. */
export function bandadaCerca(o, s, k) {
  const tierra = enTierra(), sp = o.white ? (tierra ? 'cauquen' : 'gaviota') : tierra ? 'cauquena' : 'cormoran', t = run.t, planea = !!AVES[sp].planea;
  const vx = o.bvx || 0, vz = o.bvz || 0, r0 = vx || vz ? Math.atan2(vx, Math.abs(vz) + 3) : (o.ph % 1 - .5) * .8, cab = o.y > cam.y + 1 ? -.24 : .24;
  const kp = Math.max(k, 2.3);   // de lejos se abren: seis puntos encimados eran una mancha
  for (let i = 5; i >= 0; i--) { const atras = i > 2, sc = (atras ? .72 : 1) * (.85 + ((i * 37) % 5) * .06), d = o.disp ? o.disp.aves[i] : null, e = o.disp ? t - o.disp.t0 : 0;
    const ox = d ? (d.muere ? d.dx * 1.5 * e : d.dx * 9 * e) : 0, oy = d ? (d.muere ? 6 * e * e : -d.dy * 6 * e) : 0;
    const x = s.x + (((i % 3) - 1) * 2.2 + (atras ? 1.1 : 0)) * kp + ox * k, y = s.y + ((atras ? 1.4 : 0) - (i % 3 === 1 ? .9 : 0) + Math.sin(t * 1.7 + i * 2.1) * .3) * kp + oy * k;
    const n = Math.max(9, 2 * 2.7 * k * sc), w = (t * (d ? 3.5 : 1.75) + (o.ph + i * 1.3) / 6.283) % 1;
    const quieta = planea && !d && Math.sin(t * .9 + i * 2.3 + o.ph) > .25, pose = quieta ? PLANEO : Math.floor((w + 1) % 1 * POSES);
    const r = figura(sp, n, pose, Math.max(-1.2, Math.min(1.2, r0 + (i % 3 - 1) * .14 + (d ? d.dx * .8 : 0))), cab, quieta ? Math.sin(t * .8 + i) * .25 : 0, 0, 1), esc = Math.max(.5, n / r.n * .5);
    if (d && d.muere) { ctx.save(); ctx.translate(x, y); ctx.rotate(e * d.gira); pone(r, 0, 0, n > 104 ? esc : .5); ctx.restore(); } else pone(r, x, y, n > 104 ? esc : .5); }
}

// ---------------- EL AVION ALTO ----------------
let est = null;
/** La estela: dos hilos que arrancan un poco atras, se juntan, se abren y se deshacen en copos. `l`: el largo en px finos. */
function estela(l, C) {
  const id = Math.round(l) + nombreClima(C); if (est && est.id === id) return est.c; const h = 9, D = new Uint8ClampedArray(l * h * 4), F = C.elF, z = C.sierra.hz;
  const h1 = (a, b) => { let v = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; }, ru = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h1(i, s) * (1 - u) + h1(i + 1, s) * u; };
  for (let i = 0; i < l; i++) { const u = i / l, ab = .5 + 2.6 * u, sep = 1.3 * Math.max(0, 1 - u * 3.2), tapa = (1 - u) ** 1.3 * (u < .25 ? 1 : .45 + .75 * ru(i / 5, 3)), cy = 4 + (ru(i / 23, 7) - .5) * 2.2 * u;
    for (let j = 0; j < h; j++) { const d = Math.min(Math.abs(j - cy - sep), Math.abs(j - cy + sep)), a = Math.max(0, 1 - d / (ab * (.7 + .6 * ru(i / 4 + j * 9, 11)))) * tapa; if (a < .10) continue;
      const arriba = j < cy + .3, m = [0, 1, 2].map(q => 255 * (arriba ? F[q] * .85 + .15 : F[q] * .5 + z[q] / 255 * .4)), o = (j * l + i) * 4; D[o] = m[0]; D[o + 1] = m[1]; D[o + 2] = m[2]; D[o + 3] = Math.min(1, Math.round(a * 5) / 5 * .8) * 255; } }
  est = { id, c: lienzo(l, h, D) }; return est.c;
}
export function avionAlto(x, y, dir, conEstela, largo) {
  const C = clima(); if (conEstela) { const l = Math.max(20, Math.round(largo * 2)), c = estela(l, C), X = Math.round((x - dir * 6.5) * 2) / 2, Y = Math.round(y * 2) / 2; ctx.save(); ctx.translate(X, Y - 2); ctx.scale(-dir, 1); ctx.drawImage(c, 0, 0, l / 2, 4.5); ctx.restore(); }
  pone(figura('reactor', 23, PLANEO, dir * 1.35, -.45, 0, .25, .8), x, y);
}

// ---------------- LOS BARCOS DEL HORIZONTE ----------------
/** El barco `k` (la hoja de la aproximacion, de costado) achicado a `n` pixeles finos de eslora, con el aire de lejos encima. */
function barco(k, n) {
  const s = SHEETS[k], C = clima(); if (!s || !s.img.complete || !s.img.naturalWidth) return null;
  return guarda(['barco', k, n, nombreClima(C)].join(), () => { const b = s.box, sw = b.x1 - b.x0 + 1, sh = b.y1 - b.y0 + 1, h = Math.max(4, Math.round(n * sh / sw)), t = document.createElement('canvas'); t.width = sw; t.height = sh;
    const q = t.getContext('2d', { willReadFrequently: true }); q.drawImage(s.img, s.fw + b.x0, b.y0, sw, sh, 0, 0, sw, sh); const S = q.getImageData(0, 0, sw, sh).data, D = new Uint8ClampedArray(n * h * 4), fi = new Uint8ClampedArray(n * h * 4), hay = new Uint8Array(n * h), F = C.elF, hz = C.sierra.hz;
    for (let j = 0; j < h; j++) for (let i = 0; i < n; i++) { let R = 0, G = 0, B = 0, N = 0, T = 0; for (let y = Math.floor(j * sh / h); y < (j + 1) * sh / h; y++) for (let x = Math.floor(i * sw / n); x < (i + 1) * sw / n; x++) { const o = (y * sw + x) * 4; T++; if (S[o + 3] < 90) continue; R += S[o]; G += S[o + 1]; B += S[o + 2]; N++; }
      if (N < T * .3) continue; const o = (j * n + i) * 4, u = j / h; hay[j * n + i] = 1; const v = [R / N, G / N, B / N], l = v[0] * .3 + v[1] * .59 + v[2] * .11, ar = !j || !hay[(j - 1) * n + i], tt = Math.round(Math.min(1, l / 150) * 5) / 5;
      for (let m = 0; m < 3; m++) { let z = (v[m] * .6 + l * .4) * (C.elS[m] + (C.elL[m] - C.elS[m]) * tt * .8) * .68; z += (F[m] * 255 - z) * (ar ? F[3] * .60 : 0); z += (hz[m] - z) * (.06 + .14 * u); D[o + m] = z; fi[o + m] = 255; } D[o + 3] = 255; fi[o + 3] = ar ? 255 : 0; }
    return { n, w: n, h, x: 0, y: h, im: lienzo(n, h, D), fi: lienzo(n, h, fi) }; });
}
const FLOTA = [['buque_log', 60], ['buque_t42', 52], ['buque_t21', 38]];
/** El barco `i` de la flota del desembarco, con la popa en `x`. Lo llama render/world.js antes del agua, que le tapa el pie. */
export function barcoLejos(i, x) { const r = barco(...FLOTA[i]); if (r) pone(r, x, HOR + 1); return !!r; }
