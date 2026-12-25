// LAS SALPICADURAS DEL MAR NUEVO (22/12, Matias: "al cambiar el mar las particulas y demas efectos de salpicadura deben mejorar
// y estar acorde"). SOLO DIBUJO y solo con el mar nuevo prendido (`mojado()`): no mueve, no crea ni borra nada del juego.
//
// TRES REGLAS para que el agua que salta sea la misma agua de abajo:
//   1. LA LUZ. El sol esta adelante y bajo: la gota se ve a contraluz. Arriba y del lado del sol, crema calida; abajo y en
//      el centro, gris del mar. Nunca el blanco frio de antes (P.foam, PAL_AGUA), que era la luz del mediodia.
//   2. EL GRANO. Medio pixel del mundo —el del mar nuevo— a uno y medio las gordas. Nada de barras ni cuadrados: una masa de
//      agua son muchas gotas juntas, y el borde se deshace solo.
//   3. LO QUE VUELA VA ACA; LO QUE FLOTA (estela, anillos de espuma) VA EN EL MAR (render/mar_nuevo.js), con su perspectiva.
import { upgrade } from '../core/upgrade.js';
import { ctx, W, SC, PZ, F } from './ctx.js';
import { MAR, agua, correEstela } from './mar_nuevo.js';
import { proj } from '../core/fx.js';
import { run } from '../core/run.js';
import { clima } from './climas_nuevos.js';

export const aguaNueva = () => upgrade('mar') && MAR.va;
// de la mas iluminada a la sombra
export const TONOS = ['#fff0d0', '#ecd2ad', '#b8a898', '#77797f'];
/** Una vez por cuadro (render/world.js): la espuma que vuela, con la luz del clima. */
export const tonosDelClima = () => { const t = clima().tonos; for (let i = 0; i < 4; i++) TONOS[i] = t[i]; };
const TINTE = { '#f4fbff': 0, '#f2f7fb': 0, '#ffffff': 0, '#e8f4f0': 0, '#cfe3df': 1, '#d6e8e4': 1, '#dff1f7': 1, '#7fa3a0': 2, '#9dbcb8': 2, '#aed2cc': 2 };
/** El color de un agua de siempre, con la luz de este mar. Lo que no es agua vuelve igual. */
export const tinte = c => { const i = aguaNueva() ? TINTE[c] : undefined; return i === undefined ? c : TONOS[i]; };
export const esAgua = c => TINTE[c] !== undefined;

const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const Q = v => Math.round(v * SC) / SC;
const grano = (x, y, w, h) => ctx.fillRect(Q(x), Q(y), Math.max(0.5, Q(w)), Math.max(0.5, Q(h)));
const ladoSol = x => (MAR.sol ? MAR.sol.x : W / 2) >= x ? 1 : -1;

// EL AGUA QUE SALTA SE INCLINA CON EL AGUA: el mar se dibuja con el giro del mundo; el avion y las gotas sueltas, derechos. Con
// la estela pintada en el mar eso daba dos V cruzadas. Todo lo de este archivo que sale del avion usa la matriz con que se
// pinto el mar en este cuadro
export function conElMar(dibuja) { if (!MAR.M) return dibuja(); ctx.save(); ctx.setTransform(MAR.M); dibuja(); ctx.restore(); }
/** UNA GOTA SUELTA (las `parts` de agua, game.js): una rayita en el sentido en que va; la gorda se parte en varias. */
export function gota(p) {
  const i = TINTE[p.c], v = Math.hypot(p.vx, p.vy) || 1, r = Math.min(1.1, Math.max(0.5, p.r * 0.7)), L = Math.min(3.2, v * 0.016), ux = p.vx / v, uy = p.vy / v;
  ctx.fillStyle = TONOS[Math.min(3, i + (p.life < 0.12 ? 1 : 0))];
  if (p.r <= 1.6) { grano(p.x, p.y, r, r); if (L > 1) grano(p.x - ux * L * 0.5, p.y - uy * L * 0.5, 0.5, 0.5); return; }
  const n = Math.min(9, 3 + Math.round(p.r * 1.1)), s = Math.round(p.r * 977), d = p.r * 1.1;
  for (let j = 0; j < n; j++) { const a = h1(s, j) * 6.283, q = Math.sqrt(h1(s + 9, j)) * d;
    if (j === (n >> 1)) ctx.fillStyle = TONOS[Math.min(3, i + 1)];
    grano(p.x + Math.cos(a) * q - ux * j * 0.3, p.y + Math.sin(a) * q * 0.8 - uy * j * 0.3, j < 2 ? 1 : 0.5, j < 2 ? 1 : 0.5); }
}

/** EL PENACHO: la columna de la bomba, el pique y la espuma de la rompiente. Mismo alto, ancho y tiempos que drawColumna.
 *  Cada gota sube de golpe hasta SU techo y cae; las del medio llegan mas alto. `b` = base proyectada. */
export function penacho(b, c, alto, { ancho = 2.6, subeT = 0.25, caeT = 0.8, denso = 1 } = {}) {
  const k = b.k, t = c.t; if (k <= 0 || t < 0 || t > c.vida) return;
  const H = alto * k, R = Math.max(0.8, ancho * k), sem = Math.floor(h1(Math.round(c.x * 131), Math.round(c.vida * 100)) * 1e6), sol = ladoSol(b.x);
  const N = Math.min(420, Math.round((16 + Math.sqrt(H * R) * 9) * denso)), g = Math.max(0.5, Math.min(1.75, k * 0.16));
  const fin = Math.max(0, Math.min(1, (c.vida - t) / caeT));
  // EL CUERPO: hebras de agua de un pixel que suben juntas y se abren arriba, como un surtidor. El techo sale de un ruido
  // SUAVE a lo ancho (uno por hebra eran agujas de cristal) y el ultimo tercio de cada hebra ya son gotas: no hay filo. Al
  // caer se cortan de abajo hacia arriba y quedan huecos
  const paso = R > 26 ? 1.5 : R > 7 ? 1 : 0.5, cae = 1 - fin, M = Math.ceil(R / paso), qb = 1 - Math.min(1, t / subeT), sb = 1 - qb * qb, hierve = Math.floor(t * 24);
  const suave = v => { const n = Math.floor(v), f = v - n, w = f * f * (3 - 2 * f); return h1(sem + 13, n) * (1 - w) + h1(sem + 13, n + 1) * w; };
  // EL PIE (23/12, UPGRADE): la columna nace de una boca redonda y no de un corte recto, y alrededor hierve la espuma que se abre
  const pieN = upgrade('fuego') && R > 2, hondo = u => pieN ? Math.sqrt(Math.max(0, 1 - u * u)) * R * 0.2 : 0;
  if (pieN) {
    const abre = 1 + 1.1 * (1 - Math.exp(-t * 2.4)), nE = Math.min(260, 30 + R * 7) | 0, va = Math.min(1, t / 0.05) * Math.min(1, (c.vida - t) / Math.max(0.2, c.vida * 0.6));
    for (let j = 0; j < nE; j++) { const an = h1(sem + 31, j) * 6.2832, e = h1(sem + 32, j), d = R * abre * (0.72 + 0.42 * e * e), w = Math.max(0.5, Math.min(3, R * 0.13)) * (0.5 + h1(sem + 33, j)); ctx.globalAlpha = va * (0.95 - 0.55 * e); ctx.fillStyle = TONOS[e < 0.35 ? 1 : 2]; grano(b.x + Math.cos(an) * d - w / 2, b.y + Math.sin(an) * d * 0.22, w, 0.5 + (w > 1.2 ? 0.5 : 0)); }
  }
  for (let i = -M; i <= M; i++) {
    const u = i * paso / R, a = h1(sem + 11, i), e = h1(sem + 12, i); if (cae > 0.1 && a < cae * 1.15) continue;
    const techo = Math.sqrt(Math.max(0, 1 - 0.92 * u * u)) * (0.62 + 0.34 * suave(u * 2.6 + 50) + 0.06 * a), y = techo * sb * (1 - 0.8 * cae * cae) * H; if (y < 0.6) continue;
    const luz = u * sol * 0.9 + (suave(u * 5 + 90) - 0.5) * 0.8 + (a - 0.5) * 0.25, base = luz > 0.3 ? 1 : luz > -0.3 ? 2 : 3, pie = cae * y * 0.5 * e, TR = y > 24 ? 6 : 4;
    ctx.globalAlpha = Math.min(1, 0.25 + fin * 1.1) * 0.95;
    const xh = h => b.x + i * paso * (0.7 + 0.5 * h * h) * (1 + 0.12 * Math.sin(h * 5 + sem));
    for (let q = 0; q < TR; q++) { const h0 = q / TR * 0.68, h1b = (q + 1) / TR * 0.68; if (y * h1b < pie) continue;    // macizo hasta el 68 %
      ctx.fillStyle = TONOS[Math.max(0, Math.min(3, base + (q === 0 && e > 0.4 ? 1 : 0) - (q >= TR - 2 && luz > -0.1 ? 1 : 0)))]; grano(xh(h0 + 0.05), b.y - y * h1b, paso, y * (h1b - h0) + 0.5 + (q ? 0 : hondo(u))); }
    ctx.fillStyle = TONOS[Math.max(0, base - 1)];                                                                      // la punta: gotas cada vez mas ralas
    for (let h = 0.68, n = 0; h < 1.12; h += Math.max(0.045, paso * 0.9 / y), n++) if (h1(sem + i * 7 + hierve, n) > (h - 0.6) * 1.9) grano(xh(h) + (h1(i, n) - 0.5) * paso * 2 * h, b.y - y * h, paso, paso);
  }
  for (let tono = 3; tono >= 0; tono--) {
    ctx.fillStyle = TONOS[tono];
    for (let j = tono; j < N; j += 4) {
      const a = h1(sem, j * 3), e = h1(sem, j * 3 + 1), m = h1(sem, j * 3 + 2);
      // el tono manda el lugar: la luz del lado del sol y arriba, la sombra del otro lado y al pie
      const u = Math.max(-1, Math.min(1, (a * 2 - 1) * 0.8 + sol * (0.32 - tono * 0.22)));
      const techo = (1 - 0.62 * u * u) * (0.25 + 0.75 * Math.pow(e, 0.6)) * (tono === 3 ? 0.7 : 1);
      const ts = subeT * (0.55 + 0.9 * techo), t0 = m * subeT * 0.5, tt = t - t0; if (tt <= 0) continue;
      let y; if (tt < ts) { const q = 1 - tt / ts; y = techo * (1 - q * q); }
      else { const T = Math.max(0.1, c.vida - t0 - ts) * (0.55 + 0.45 * techo), q = (tt - ts) / T; if (q >= 1) continue; y = techo * (1 - q * q); }
      const abre = 0.55 + 0.65 * y + Math.min(1, tt * 0.9) * 0.7, sube = tt < ts;
      const x = u * R * abre + (m - 0.5) * R * 0.25;
      ctx.globalAlpha = Math.min(1, (tono === 3 ? 0.7 : 0.95) * Math.min(1, 0.25 + fin * 1.3));
      const w = g * (0.6 + 0.8 * m) * (1 - 0.35 * y);
      grano(b.x + x, b.y - y * H - (sube ? w * 1.6 : w), w, sube ? w * 2.2 : w * 1.2);
    }
  }
  // la niebla que queda: granos finos y ralos, mas ancha que la columna
  const nb = Math.min(60, 8 + R * 2.2) * Math.min(1, t / subeT) | 0; ctx.fillStyle = TONOS[2]; ctx.globalAlpha = 0.45 * Math.min(1, fin * 1.5);
  for (let j = 0; j < nb; j++) { const a = h1(sem + 5, j) * 2 - 1, e = h1(sem + 6, j); grano(b.x + a * R * (1.3 + t * 1.3), b.y - e * H * 0.55 * (1 - t / c.vida * 0.6), 0.5, 0.5); }
  ctx.globalAlpha = 1;
}

/** LA ROCIADA: el agua que levanta el avion a ras. Dos cortinas que nacen a los costados del casco, siguen la V de la
 *  estela y caen; con `cortina` (la banda que mas paga) se suma la de las puntas de ala, mas alta y mas clara: sigue siendo
 *  la señal de que estas adentro. */
export function rociada(x, zP, churn, cortina, { turbo = 1, corte = 0, punta = 5, inclina = 0 } = {}) {
  const T = run.t, eje = proj(x, 0, zP), kL = Math.max(0.4, Math.min(1.5, agua.largo / 10.5)), kA = Math.max(0.45, Math.min(1.5, agua.alto / 1.6));   // (con la velocidad: ver AGUA_VEL)
  for (const sg of [-1, 1]) for (let capa = 0; capa < 2; capa++) {
    const fz = capa ? cortina : churn; if (fz <= 0.02) continue;
    const n = Math.round((capa ? 34 : 46) * agua.cant * (0.6 + 0.4 * kL) * (0.35 + 0.65 * fz)), largo = (capa ? 6.5 : 8.5) * kL, alt = (capa ? 1.05 : 1.3) * kA * (0.4 + 0.6 * fz);
    for (let tono = 2; tono >= 0; tono--) { ctx.fillStyle = TONOS[tono];
      for (let j = tono; j < n; j += 3) {
        const s = j * 2 + capa * 500 + (sg > 0 ? 250 : 0), vuelta = T * (2.6 + h1(s, 1)) + h1(s, 2), ed = vuelta - Math.floor(vuelta), f = Math.floor(vuelta);
        const r = h1(s, f * 2 + 3), q = h1(s, f * 2 + 4), z = zP + 0.6 - ed * largo; if (z < 3) continue;
        const fuera = capa ? punta * (0.62 + 0.3 * r) + ed * 2.2 * (0.5 + q) : (1.3 + r * 0.7 + ed * largo * agua.abre * (0.8 + 0.4 * q));
        const h = 4 * ed * (1 - ed) * alt * (0.35 + q) + 0.04, p = proj(x + sg * fuera + correEstela(z, x, zP), h, z);
        const g = Math.max(capa ? 0.75 : 0.5, Math.min(1.5, p.k * 0.05 * (0.6 + r)));
        ctx.globalAlpha = Math.min(1, fz * 1.4) * (1 - ed * ed) * (capa ? 0.95 : 0.8);
        grano(p.x, p.y + (p.x - eje.x) * corte + inclina, g, g * 0.8);
      } }
  }
  // el agua hervida justo debajo: granos, no una lengua maciza
  ctx.globalAlpha = 0.85 * churn;
  for (let j = 0, n = Math.round(26 * turbo); j < n; j++) { const f = Math.floor(T * 20 + j * 0.37); ctx.fillStyle = TONOS[j % 3];
    const a = h1(j, f) + h1(j + 90, f) - 1, dx = a * 9 * turbo; grano(eje.x + dx, eje.y - 1.5 + h1(j, f + 1) * 2.5 + dx * corte, j % 4 ? 0.5 : 1, 0.5); }
  ctx.globalAlpha = 1;
}

/** Un manojo de granos en un punto (el chorro del derrape, el roce de la panza): en vez de un cuadrado de `w` pixeles. */
export function manojo(x, y, w, s, tono) {
  const n = Math.max(1, Math.min(6, Math.round(w * 1.3)));
  ctx.fillStyle = TONOS[tono];
  for (let j = 0; j < n; j++) { const a = h1(s, j) * 6.283, q = Math.sqrt(h1(s + 3, j)) * w * 0.75; grano(x + Math.cos(a) * q, y + Math.sin(a) * q, j ? 0.5 : Math.min(1.25, w * 0.5), j ? 0.5 : Math.min(1, w * 0.45)); }
}
