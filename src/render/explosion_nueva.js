// LAS EXPLOSIONES NUEVAS (23/12, el autor: "quiero mejorar muchisimo las explosiones a nivel general de todo lo que explote", "y las
// explosiones de los aviones en movimiento tambien"). SOLO DIBUJO: cuando, donde y cuanto dañan es de siempre (core/fx.js, collision.js).
//
//   1. LA BOLA. Fuego simulado en Blender (tools/blender/explosion_*.py) y fotografiado sin color: cuanto sol le llega, cuanto cielo, cuanto
//      calor y cuanto cuerpo. Aca se pinta: el fuego con su propia luz y el humo con la del clima (render/climas_nuevos.js).
//   2. LO QUE SALE. Pedazos que vuelan con su cola de humo, y chispas. Todo es funcion de (edad, semilla): nada que guardar por cuadro.
//   3. LO QUE ALUMBRA. El fogonazo y el resplandor en el agua o el suelo de abajo.
//   4. EN MOVIMIENTO. Lo que venia volando sigue de largo: la bola avanza y deja en el aire, atras, el fuego y el humo que ya largo.
import { upgrade } from '../core/upgrade.js';
import { run } from '../core/run.js';
import { cfg } from '../core/state.js';
import { proj, explodeAt, estallidoAvion, onda } from '../core/fx.js';
import { obstacles } from '../core/world.js';
import { HOJAS } from '../core/hojas_explosion.js';
import { esTierraEn, alturaSuelo } from '../core/geografia.js';
import { ONDA_R, ONDA_T } from '../data/despiece.js';
import { EXPLO, EXPLO_W, EXPLO_H, EXPLO_PX } from '../data/explosiones.js';
import { ctx, SC, PZ } from './ctx.js';
import { clima, enLasIslas } from './climas_nuevos.js';
import { luz } from './brillo.js';
import { corre } from '../core/cruce.js';

const hoja = new Image();
hoja.src = '../assets/world/explosions/fina.png';
// a cuantos segundos va cada cuadro: rapido el fuego, despacio el humo
export const T = [0, .035, .07, .105, .145, .19, .235, .285, .34, .40, .47, .55, .65, .78, .95, 1.16, 1.42, 1.75, 2.15, 2.6];
const N = T.length, HUMO0 = 13;
export const medida = { ms: 0, dibujos: 0, listo: false };

// ---------------- LA PINTURA: la hoja con la luz de este cielo ----------------
let datos = null, lista = null, haciendo = null, brasa = null;   // lo crudo · la que se dibuja · la que se esta pintando (de a franjas)
const RAMPA = [[0, 26, 8, 6], [.13, 88, 18, 8], [.28, 190, 48, 12], [.45, 250, 108, 22], [.64, 255, 178, 58], [.84, 255, 234, 150], [1, 255, 253, 232]];
const FUEGO = new Uint8Array(17 * 3);
for (let i = 0; i <= 16; i++) { const t = i / 16; let j = 1; while (j < RAMPA.length - 1 && RAMPA[j][0] < t) j++; const a = RAMPA[j - 1], b = RAMPA[j], u = (t - a[0]) / (b[0] - a[0]); for (let c = 0; c < 3; c++) FUEGO[i * 3 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * u; }
const hay = () => hoja.complete && hoja.naturalWidth > 0;
function crudo() {   // (un lienzo aparte: el del juego no se lee nunca)
  const c = document.createElement('canvas'); c.width = EXPLO_W; c.height = EXPLO_H * 2;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(hoja, 0, 0);
  datos = { luz: g.getImageData(0, 0, EXPLO_W, EXPLO_H).data, cuerpo: g.getImageData(0, EXPLO_H, EXPLO_W, EXPLO_H).data };
}
const clave = q => q.nombre + (enLasIslas() ? '3' : '');
function empieza(q) {
  const c = document.createElement('canvas'); c.width = EXPLO_W; c.height = EXPLO_H;
  // (de noche y con tormenta la luz viene subida para aguantar el velo azul del pasillo, render/noche.js; en LAS ISLAS no hay velo: humo blanco)
  const baja = (v, tope) => { const m = Math.max(...v); return enLasIslas() && m > tope ? v.map(x => x * tope / m) : v; }, S = baja([...q.elS], 0.6), L = baja([...q.elL], q.sol ? 1.05 : 0.72);
  // el hollin: oscuro, tibio al sol y con el color del cielo en la sombra. En 24 escalones por luz, como el resto del dibujo fino
  const sol = [0, 1, 2].map(i => 124 * L[i] * [1, .95, .90][i]), cie = [0, 1, 2].map(i => 62 * S[i] * [.96, .98, 1.06][i]), base = [0, 1, 2].map(i => 10 + 11 * S[i]);
  return { nombre: clave(q), c, g: c.getContext('2d'), y: 0, sol, cie, base };
}
function franja(h, filas) {
  const y1 = Math.min(EXPLO_H, h.y + filas), im = h.g.createImageData(EXPLO_W, y1 - h.y), D = im.data, A = datos.luz, B = datos.cuerpo, { sol, cie, base } = h;
  for (let i = h.y * EXPLO_W * 4, j = 0; j < D.length; i += 4, j += 4) {
    const al = B[i]; if (al < 48) continue;
    const l = Math.round(A[i] / 11) / 23.2, c = Math.round(A[i + 1] / 11) / 23.2, k = A[i + 2], f = Math.min(16, Math.round(k / 15)) * 3, m = k < 14 ? 0 : k > 52 ? 1 : (k - 14) / 38, b = 0.80 + l * 0.34;   // (b: el lobulo que mira al sol, mas claro)
    for (let q = 0; q < 3; q++) D[j + q] = (base[q] + sol[q] * l + cie[q] * c) * (1 - m) + FUEGO[f + q] * b * m;
    D[j + 3] = al > 118 ? 255 : al > 78 ? 190 : 105;   // (el borde, en dos pasos: nitido, sin aureola)
  }
  h.g.putImageData(im, 0, h.y); h.y = y1;
  if (y1 >= EXPLO_H) { lista = h; haciendo = null; medida.listo = true; HOJAS.version++; }
}
/** Una vez por cuadro. Cambia el clima: se pinta de a franjas, y mientras tanto sigue la anterior. `todo` = de una (menu, arranque). */
export function preparaExplosiones(todo = false) {
  if (!upgrade('explosiones') || !hay()) return;
  if (!datos) crudo();
  const q = clima();
  if ((!lista || lista.nombre !== clave(q)) && (!haciendo || haciendo.nombre !== clave(q))) haciendo = empieza(q);
  if (!haciendo) return;
  const t0 = performance.now();
  do franja(haciendo, 24); while (haciendo && (todo || performance.now() - t0 < 1.5));
}
export const explosionNueva = () => upgrade('explosiones') && !!lista;

// ---------------- LO MISMO, PARA LAS ISLAS ----------------
HOJAS.T = T;
HOJAS.cuadro = (fam, i) => {   // el cuadro entero, cuadrado: el centro de la figura cae siempre en el mismo lugar
  if (!explosionNueva()) return null;
  const [sx, sy, w, h, ox, oy] = EXPLO[fam].f[i], c = document.createElement('canvas'), M = EXPLO_PX; c.width = c.height = M;
  c.getContext('2d').drawImage(lista.c, sx, sy, w, h, ox + M / 2, oy + (fam.startsWith('suelo') ? M : M / 2), w, h); return c;
};
HOJAS.copo = n => {   // una bocanada gris, con su luz: se tiñe con el color que le toque
  if (!datos) return null;
  const fam = AIRE[n % AIRE.length], [sx, sy, w, h] = EXPLO[fam].f[HUMO0 + (n % 5)], L = Math.max(w, h), c = document.createElement('canvas'); c.width = c.height = L;
  const g = c.getContext('2d'), im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((sy + y) * EXPLO_W + sx + x) * 4, j = (y * w + x) * 4, v = Math.min(255, 70 + datos.luz[i] * .62 + datos.luz[i + 1] * .42), al = datos.cuerpo[i]; im.data[j] = im.data[j + 1] = im.data[j + 2] = v; im.data[j + 3] = al > 100 ? 255 : al > 48 ? 130 : 0; }
  g.putImageData(im, (L - w) >> 1, (L - h) >> 1); return c;
};

// ---------------- LAS PIEZAS ----------------
const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const semDe = o => o.semX || (o.semX = 1 + ((Math.abs(Math.sin((o.x || 0) * 12.9 + (o.y || 0) * 78.2 + (o.ph || 0) * 3.7 + (run.dist || 0) * 0.31)) * 1e6) | 0));
const cerca = z => Math.max(0, Math.min(1, (z - 3) / 9));
const AIRE = Object.keys(EXPLO).filter(k => k.startsWith('aire')), SUELO = Object.keys(EXPLO).filter(k => k.startsWith('suelo'));
HOJAS.aire = AIRE; HOJAS.suelo = SUELO;
const enQue = t => { let i = 0; while (i < N - 1 && T[i + 1] <= t) i++; return i; };

/** Un cuadro de la hoja en pantalla. (x, y) = el centro (o el pie, en las de suelo); `e` = pixeles del mundo por pixel de la hoja. */
function cuadro(fam, i, x, y, e, alfa, espejo) {
  const [sx, sy, w, h, ox, oy] = EXPLO[fam].f[i];
  if (w < 2 || alfa <= 0.01) return;
  medida.dibujos++; ctx.globalAlpha = Math.min(1, alfa); ctx.imageSmoothingEnabled = e * SC < 0.8 || e * SC > 8;
  const W = w * e, H = h * e, X = x + (espejo ? -(ox + w) : ox) * e, Y = y + oy * e;
  if (!espejo) { ctx.drawImage(lista.c, sx, sy, w, h, X, Y, W, H); return; }
  ctx.save(); ctx.translate(X + W, Y); ctx.scale(-1, 1); ctx.drawImage(lista.c, sx, sy, w, h, 0, 0, W, H); ctx.restore();
}
/** LA BOLA en la edad `t`. Ya enfriada, un cuadro se funde con el que sigue. */
function bola(fam, t, x, y, e, alfa, espejo) {
  const i = enQue(t); cuadro(fam, i, x, y, e, alfa, espejo);
  if (i >= HUMO0 - 1 && i < N - 1) cuadro(fam, i + 1, x, y, e, alfa * (t - T[i]) / (T[i + 1] - T[i]), espejo);
}
/** UN COPO de humo (o de fuego recien largado) de `d` de ancho: las mismas bolas, chicas. */
export function copo(x, y, d, edad, sem, alfa, fuego) {
  if (!lista || d < 0.4 || alfa <= 0.02) return false; sem = Math.abs(sem | 0);   // (una semilla negativa no tiene bola que le toque)
  const fam = AIRE[sem % AIRE.length], i = fuego && edad < 0.22 ? 5 + Math.floor(edad / 0.22 * 7) : HUMO0 + 1 + sem % 4;
  cuadro(fam, i, x, y, d / (EXPLO_PX * 0.72), alfa, (sem >> 2) & 1); return true;
}
// EL FOGONAZO, un disco de puntos: se arma una vez
function fogon(x, y, r, a) {
  if (!brasa) { brasa = document.createElement('canvas'); brasa.width = brasa.height = 64; const g = brasa.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    q.addColorStop(0, 'rgba(255,250,226,1)'); q.addColorStop(.3, 'rgba(255,214,130,.75)'); q.addColorStop(.62, 'rgba(255,130,44,.24)'); q.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
  ctx.globalAlpha = Math.min(1, a); ctx.imageSmoothingEnabled = true; ctx.drawImage(brasa, x - r, y - r, r * 2, r * 2);
}
/** LO QUE ALUMBRA ABAJO: en el agua, rayitas de luz sobre las olas; en el suelo, una mancha. */
function resplandor(o, D, f) {
  if (f <= 0.02 || o.y > D * 1.6) return;
  const wz = run.dist + o.z, tierra = esTierraEn(o.x, wz), g = proj(o.x, tierra ? alturaSuelo(o.x, wz) : 0, o.z), R = D * 0.95 * g.k, a = f * (1 - Math.max(0, o.y) / (D * 1.6));
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (tierra) { ctx.translate(g.x, g.y); ctx.scale(1, 0.2); fogon(0, 0, R, a * 0.55); ctx.restore(); return; }
  const n = Math.min(46, 8 + Math.round(R * 0.5)), tic = Math.floor(run.t * 11), s = semDe(o);
  for (let i = 0; i < n; i++) {
    const u = h1(s, i) * 2 - 1, v = Math.pow(h1(s + 1, i), 1.4), w = Math.max(1, R * 0.16 * (1 - Math.abs(u) * 0.6) * h1(s + tic, i));
    ctx.globalAlpha = Math.max(0, a * (1 - Math.abs(u)) * (1 - v * 0.7) * 0.8); ctx.fillStyle = i % 3 ? '#ff8a30' : '#ffd27a';
    ctx.fillRect(Math.round((g.x + u * R * (0.35 + v * 0.65) - w / 2) * SC) / SC, Math.round((g.y + v * R * 0.42) * SC) / SC, w, Math.max(0.5, Math.min(1.5, g.k * 0.12)));
  }
  ctx.restore();
}
const VC = [0, 0, 0];
/** Donde esta a los `t` s algo que salio a `v` y se frena con el aire (`r`), con su peso `g`. */
const tiro = (vx, vy, t, r, g) => { const q = (1 - Math.exp(-r * t)) / r; VC[0] = vx * q; VC[1] = vy * q - g * (t - q) / r; return VC; };
/** LOS PEDAZOS CON SU COLA DE HUMO. */
function colas(s, x, y, D, k, t, n, alfa, sube) {
  for (let i = 0; i < n; i++) {
    const a = (i + h1(s, i) * 0.7) / n * 6.283, v = D * (0.95 + h1(s + 2, i) * 0.95), vx = Math.cos(a) * v, vy = sube ? Math.abs(Math.sin(a)) * v * 1.05 + D * 0.35 : Math.sin(a) * v + D * 0.18, dura = 0.55 + h1(s + 3, i) * 0.55, tk = Math.min(t, dura), m = 9;
    for (let j = 1; j <= m; j++) {
      const tj = tk * j / m, edad = t - tj, vida = 0.5 + 0.55 * j / m; if (edad >= vida) continue;
      tiro(vx, vy, tj, 1.5, D * 0.9);
      const u = edad / vida, d = D * (0.05 + 0.13 * Math.sqrt(u)) * (0.55 + 0.45 * j / m);
      if (sube && VC[1] < -D * 0.05) continue;
      copo(x + VC[0] * k, y - (VC[1] + edad * D * 0.05) * k, d * k, edad * 1.6, s + i * 7 + j, alfa * (1 - u * u), true);
    }
    if (t < dura) { tiro(vx, vy, t, 1.5, D * 0.9); const q = Math.max(0.5, Math.min(2.5, D * 0.035 * k)); astillaViva(x + VC[0] * k, y - VC[1] * k, q, t * 9 + vx, alfa); }
  }
}
/** LA POLLERA: al pie, polvo o rocio que corre por el piso. Apoya la explosion y tapa el corte de la base. */
function pollera(o, sem, D, k, t, alfa) {
  const wz = run.dist + o.z, tierra = esTierraEn(o.x, wz), q = 1 - Math.exp(-t * 3), n = 12, b = proj(o.x, o.y, o.z), P = clima().tonos;
  if (tierra) { for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, d = Math.min(90 / k, D * (.07 + .10 * q) * (.6 + h1(sem, i) * .8)); copo(b.x + u * D * (.26 + .30 * q) * k, b.y - d * .16 * k, d * k, .5 + t * .6, sem + i, alfa * .8 * Math.max(0, 1 - t / 1.5), false); } return; }
  const vive = Math.max(0, 1 - t / 1.1); if (vive <= 0) return;
  for (let i = 0; i < 90; i++) {   // en el agua: gotas que saltan en corona
    const u = h1(sem + 20, i) * 2 - 1, v = .4 + h1(sem + 21, i), x = b.x + u * D * (.25 + .5 * q * v) * k, y = b.y + (1 - Math.abs(u)) * D * .04 * k - D * k * Math.max(0, (.16 + .2 * h1(sem + 22, i)) * (1 - Math.abs(u) * .6) * 4 * Math.min(1, t * 1.5) * (1 - Math.min(1, t * 1.05))), g = i % 5 ? 0.5 : 1;
    ctx.globalAlpha = alfa * vive; ctx.fillStyle = P[i % 4 === 0 ? 0 : i % 3 ? 1 : 2]; ctx.fillRect(Math.round(x * SC) / SC, Math.round(y * SC) / SC, g, g);
  }
}
/** LAS CHISPAS: rayitas que salen rapido, frenan y caen. */
function chispas(s, x, y, D, k, t, n, alfa) {
  for (let i = 0; i < n; i++) {
    const vida = 0.35 + h1(s + 5, i) * 0.75; if (t >= vida) continue;
    const a = h1(s + 6, i) * 6.283, v = D * (1.6 + h1(s + 7, i) * 2.6), vx = Math.cos(a) * v, vy = Math.sin(a) * v + D * 0.5, u = t / vida;
    ctx.globalAlpha = alfa * (1 - u * u); ctx.fillStyle = u < 0.3 ? '#fff3c4' : u < 0.65 ? '#ffb64a' : '#d8501c';
    tiro(vx, vy, t, 3.2, D * 1.5); const x1 = x + VC[0] * k, y1 = y - VC[1] * k; tiro(vx, vy, Math.max(0, t - 0.03), 3.2, D * 1.5);
    ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = Math.max(0.5, Math.min(1, D * 0.012 * k)); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x + VC[0] * k, y - VC[1] * k); ctx.stroke();
  }
}

// ---------------- LAS EXPLOSIONES ----------------
/** LA EXPLOSION ENTERA de `o` {x, y, z} en la edad `t`. `D` = ancho en unidades del mundo. `suelo`: nace del piso y se levanta.
 *  `v` {x, y, z} = u/s que traia: lo que venia volando sigue y deja atras lo que ya se prendio. Devuelve false si no se puede. */
export function explota(o, t, D, { suelo = false, v = null, frena = 1.1, colas: nC = 6, chispas: nCh = 26, alfa = 1, luzK = 1, lento = 1 } = {}) {
  if (!explosionNueva()) return false;
  t /= lento;   // (la grande va mas despacio)
  const t0 = performance.now(), dura = T[N - 1] + 0.5; if (t >= dura) return true;
  const s = proj(o.x, o.y, o.z); if (!(s.k > 0)) return true;
  const sem = semDe(o), fam = suelo ? SUELO[sem % SUELO.length] : AIRE[sem % AIRE.length], esp = (sem >> 3) & 1, k = s.k;
  const f0 = lento > 1.2 ? 2.3 : 1.25, fin = t < f0 ? 1 : Math.max(0, 1 - (t - f0) / (dura - f0)), S = D * k, SM = Math.min(S, 900), tapa = S < 150 ? 1 : S < 250 ? 1 - (S - 150) / 400 : 0.75 * Math.pow(250 / S, 1.2), a = alfa * fin * cerca(o.z) * tapa, e = SM / (EXPLO_PX * (suelo ? 0.80 : 0.74));   // (pegada a la camara no tapa el pasillo: se transparenta. 25/12: ya no tiene tope de tamaño a los 250 px, que la dejaba igual al alejarte)
  const fl = t < 0.09 ? 1 : Math.pow(Math.max(0, 1 - (t - 0.09) / 0.75), 1.6);
  ctx.save();
  resplandor(o, D, fl * alfa);
  if (nC && D * k > 9) colas(sem, s.x, s.y - (suelo ? D * 0.1 * k : 0), D, k, t, nC, a, suelo);
  if (v) {
    // EN MOVIMIENTO: atras, bolas mas chicas que nacieron por el camino y ahi quedaron. La de adelante es la que sigue
    for (let j = 5; j >= 1; j--) {
      const tj = j * 0.075, ed = t - tj; if (ed < 0) continue;
      // el que nacio en tj quedo donde estaba la bola en ese momento, y desde ahi frena enseguida
      const q = r => (1 - Math.exp(-r * ed)) / r, va = Math.exp(-frena * tj), dd = va * (q(frena) - q(5)), z = o.z - v.z * dd; if (z < 2.5) continue;
      const p = proj(o.x - v.x * dd + (h1(sem, j) - .5) * D * .16, o.y - v.y * dd + (h1(sem + 1, j) - .5) * D * .16, z);
      const dj = D * (0.62 - j * 0.045);
      bola(AIRE[(sem + j) % AIRE.length], ed * 1.2, p.x, p.y, dj * p.k / (EXPLO_PX * 0.74), a * cerca(z), (sem + j) & 1);
    }
  }
  bola(fam, t, s.x, s.y, e, a, esp);
  if (suelo && D * k > 12) pollera(o, sem, D, k, t, a);
  if (suelo && S > 12 && t > 0.1) for (let i = 0; i < 7; i++) { const u = (i / 6 - 0.5) * 2, R = SM, d = R * (0.13 + h1(sem + 5, i) * 0.09) * Math.min(1, t * 3); copo(s.x + u * R * 0.21, s.y - d * 0.24, d, 0.6 + t * 0.5, sem + i * 3, a * 0.95, false); }   // el pie, tapado por el polvo o el vapor que levanta
  chispas(sem, s.x, s.y - (suelo ? D * 0.15 * k : 0), D, k, t, nCh, alfa * cerca(o.z));
  if (t < 0.13) { ctx.globalCompositeOperation = 'lighter'; fogon(s.x, s.y - (suelo ? D * 0.15 * k : 0), D * k * (0.55 + t * 3.4), alfa * (1 - t / 0.13)); }
  ctx.restore(); ctx.globalAlpha = 1;
  luz(ctx, s.x, s.y, D * k * 1.15, [255, 150, 60], fl * luzK * alfa);
  medida.ms += performance.now() - t0;
  return true;
}
/** Lo mismo en coordenadas de PANTALLA (el tiro a camara lenta, render/pulso.js): `p` = 0..1 de su vida, `r` = radio. */
export function explotaEnPantalla(x, y, r, p, sem) {
  if (!explosionNueva()) return false;
  sem = Math.abs(sem | 0); const t = p * 1.15, D = r * 2.1;
  ctx.save(); colas(sem, x, y, D, 1, t, 5, 1 - p * p, false); bola(AIRE[sem % AIRE.length], t, x, y, D / (EXPLO_PX * 0.74), Math.min(1, (1 - p) * 4), sem & 1); chispas(sem, x, y, D, 1, t, 18, 1);
  if (t < 0.13) { ctx.globalCompositeOperation = 'lighter'; fogon(x, y, D * (0.5 + t * 3), 1 - t / 0.13); }
  ctx.restore(); ctx.globalAlpha = 1; return true;
}
/** LA ONDA: un filo de aire que se va enseguida y, abajo, la corona de espuma o de polvo que corre. */
export function ondaNueva(o) {
  if (!explosionNueva()) return false;
  const f = Math.min(1, o.ondaT / ONDA_T), q = 1 - (1 - f) * (1 - f), wz = run.dist + o.z, tierra = esTierraEn(o.x, wz), s = proj(o.x, o.y, o.z), g = proj(o.x, tierra ? alturaSuelo(o.x, wz) : 0, o.z), R = ONDA_R * q, c = clima(), sem = semDe(o);
  ctx.save();
  if (f < 0.4) { ctx.globalAlpha = (1 - f / 0.4) * 0.35 * cerca(o.z); ctx.strokeStyle = '#ffeccb'; ctx.lineWidth = Math.max(0.5, Math.min(1.5, s.k * 0.25)); ctx.beginPath(); ctx.arc(s.x, s.y, R * 1.25 * s.k, 0, 6.2832); ctx.stroke(); }
  if (o.y < 16) {
    const n = Math.min(90, 26 + Math.round(R * g.k * 0.6)), al = (1 - f) * cerca(o.z), P = tierra ? ['#a8967a', '#7d6f5c'] : c.tonos;
    for (let i = 0; i < n; i++) { const a = (i + h1(sem, i) * 0.8) / n * 6.283, r = R * (0.9 + h1(sem + 1, i) * 0.2), p = proj(o.x + Math.cos(a) * r, 0, Math.max(3, o.z + Math.sin(a) * r)), al2 = (0.3 + h1(sem + 2, i) * 1.5) * (1 - f) * p.k, w = Math.max(0.5, p.k * 0.35);
      ctx.globalAlpha = al * 0.85; ctx.fillStyle = P[i % 2]; ctx.fillRect(p.x, p.y + g.y - proj(o.x, 0, o.z).y - al2, w, Math.max(0.5, al2)); }
  }
  ctx.restore(); ctx.globalAlpha = 1; return true;
}
/** LA COLUMNA que queda: copos que suben, se abren y se van con el viento. `t` = su edad, `max` = lo que dura. */
export function columnaHumo(o, t, max) {
  if (!explosionNueva()) return false;
  const wz = run.dist + o.z, y0 = esTierraEn(o.x, wz) ? alturaSuelo(o.x, wz) : 0, sem = semDe(o), cada = 0.17, vida = 3, n1 = Math.floor(t / cada), n0 = Math.max(0, Math.ceil((t - vida) / cada)), cer = cerca(o.z); if (cer <= 0) return true;
  ctx.save();
  for (let i = n0; i <= n1; i++) {
    const nace = i * cada; if (nace > max - 0.6) break;
    const ed = t - nace, u = ed / vida, fuerza = 1 - 0.55 * nace / max, y = y0 + 0.6 + (ed * 5.2 - ed * ed * 0.55) * (0.8 + h1(sem, i) * 0.4), x = o.x + (h1(sem + 1, i) - .5) * 1.4 + ed * ed * 0.5 * (sem & 1 ? 1 : -1) + Math.sin(i * 1.3 + ed) * 0.35, p = proj(x, y, o.z);
    copo(p.x + (corre(o, x) - x) * p.k, p.y, (1.5 + 5.2 * Math.sqrt(u)) * fuerza * p.k, ed * 0.8, sem + i, 0.92 * (1 - u * u) * Math.min(1, (max - t) / 0.8 + 0.15) * cer, i % 3 !== 0);
  }
  ctx.restore(); ctx.globalAlpha = 1; return true;
}
/** EL FUEGO PEGADO a un pedazo encendido (coordenadas de pantalla, `r` = radio). */
export function fuegoPegado(x, y, r, t, sem, alfa = 1) {
  if (!explosionNueva()) return false;
  sem |= 0; const i = 4 + Math.floor(t * 18 + sem) % 4;
  cuadro(AIRE[Math.abs(sem) % AIRE.length], i, x, y, r * 2.2 / (EXPLO_PX * 0.6), alfa, Math.floor(t * 9) & 1); ctx.globalAlpha = 1; return true;
}
if (typeof window !== 'undefined') window.__explo = () => ({ ...medida, clima: lista && lista.nombre, listo: !!lista });

// ---------------- QUIEN ES CADA UNA ----------------
const alPiso = o => { const wz = run.dist + o.z; return esTierraEn(o.x, wz) ? alturaSuelo(o.x, wz) : 0; };
/** La bola de frente (render/blast.js): blancos, misiles, secundarias. Pegada al piso o al agua, nace de ahi y se levanta. */
export function explotaBola(o, D) {
  if (!explosionNueva()) return false;
  const y = alPiso(o), bajo = o.y - y < D * 0.24, chica = D < 13;
  D *= bajo ? 1.05 : 0.95;
  return explota(bajo ? { ...o, y, semX: semDe(o) } : o, o.boomT, D, { suelo: bajo, colas: chica ? 3 : 7, chispas: chica ? 12 : 34 });
}
/** El hongo de la bomba (render/boom.js): la misma, mas grande y mas lenta. `dura` es lo que dura su zona de daño. */
export const explotaHongo = (o, alto, dura) => explota({ ...o, y: alPiso(o), semX: semDe(o) }, o.boomT, alto * 1.05, { suelo: true, lento: dura / 3.1, colas: 8, chispas: 40 });
/** El choque de tu avion: la bola que sigue con los restos, y las chicas que revientan escalonadas. */
export function explotaPix(o) {
  if (!explosionNueva()) return false;
  if (o.boomT < 0) return true;
  const g = o.scale > 1; return explota(o, o.boomT, (g ? 10.5 : 9) * o.scale, { v: g && o.vz > 3 ? { x: 0, y: 0, z: o.vz * Math.exp(1.3 * Math.min(2, o.boomT)) } : null, frena: 1.3, colas: g ? 4 : 0, chispas: g ? 24 : 8, luzK: g ? 1 : 0.4 });
}
/** El avion que revienta en el aire, con la velocidad que traia. */
export function explotaAvion(o) {
  if (!explosionNueva()) return false;
  const s = proj(o.x, o.y, o.z);
  // (de lejos, 20 px como minimo para que se vea; ese minimo solo baja: si la camara se aleja la bola se achica con lo demas — 25/12)
  if (s.k > 0) o.dMin = Math.min(o.dMin || 1e9, 20 / s.k);
  const D = Math.max(13 * (o.esc || 1), o.dMin || 0);
  return explota(o, o.chunkT, D, { v: o.vz0 > 3 ? { x: 0, y: 0, z: o.vz0 } : null, frena: 0.25, colas: 5, chispas: 34 });
}
/** Sonda: `__explota('grande', x, y, z)`. Tipos: grande, chica, bomba, avion, choque, columna. Sirve tambien con UPGRADE apagado. */
if (typeof window !== 'undefined') window.__explota = (q = 'grande', x = 0, y = 4, z = 60, v = 60) => {
  if (q === 'avion') { explodeAt(x, y, z, true, true, true); estallidoAvion(x, y, z, { vz: v }); }
  else if (q === 'bomba') obstacles.push({ type: 'boom', x, y: 0, z, boomT: 0, done: true });
  else if (q === 'choque') { estallidoAvion(x, y, z, { vz: v * 0.5 }); obstacles.push({ type: 'airboom', pix: true, x, y, z, boomT: 0, scale: 1.25, done: true, vz: v * 0.45, vy2: 0, ph: 2 }); }
  else if (q === 'columna') obstacles.push({ type: 'humo', done: true, x, y: 0, z, humoT: 0, humoMax: 7 });
  else { explodeAt(x, y, z, q === 'grande', false, true); if (q === 'grande') onda(x, y, z); }
  return obstacles.length;
};
/** LA ESQUIRLA: una chapita de cuatro puntas que tumba; de canto es una linea y de cara agarra la luz. */
export function esquirlaFina(x, y, r, o) {
  r = Math.min(3.2, Math.max(0.6, r)); const a = o.vida - o.chunkT, sn = Math.sin(o.spin), an = o.spin * 0.35, c = Math.cos(an), s = Math.sin(an), h = Math.max(0.22, Math.abs(sn)) * r * 0.6, L = clima().elL;
  ctx.globalAlpha = Math.min(1, a / 0.5, Math.max(0, (o.z - 6) / 14));
  const v = sn > 0.72 ? 150 : sn > 0 ? 62 : 26; ctx.fillStyle = `rgb(${Math.min(255, v * L[0]) | 0},${Math.min(255, v * L[1]) | 0},${Math.min(255, v * L[2]) | 0})`;
  ctx.beginPath(); ctx.moveTo(x + c * r, y + s * r); ctx.lineTo(x - s * h, y + c * h); ctx.lineTo(x - c * r * 0.7, y - s * r * 0.7); ctx.lineTo(x + s * h * 0.8, y - c * h * 0.8); ctx.fill(); ctx.globalAlpha = 1;
}
/** UN PEDAZO SIN PIEZA (render/world.js): antes, un rectangulo. Ya viene corrido y girado: se dibuja en el cero. */
export function pedazoFino(r, o) {
  if (!explosionNueva()) return false;
  r = Math.min(r, 14) * 0.62; const s = semDe(o) | 0, L = clima(), n = 6, cara = Math.abs(Math.sin(o.spin * 0.8 + (o.ph || 0))) * 0.6 + 0.3, C = parseInt((o.c || '#3a4038').slice(1), 16), f = m => { const v = [C >> 16 & 255, C >> 8 & 255, C & 255]; return `rgb(${v.map((q, i) => Math.min(255, q * m[i]) | 0)})`; };
  const pts = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + h1(s, i) * 0.7, d = r * (0.5 + h1(s + 3, i) * 0.5); pts.push([Math.cos(a) * d, Math.sin(a) * d * cara]); }
  const traza = dy => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + dy) : ctx.moveTo(x, y + dy))); ctx.closePath(); ctx.fill(); };
  ctx.fillStyle = f(L.elS.map(q => q * 0.75)); traza(Math.max(0.4, r * 0.12)); ctx.fillStyle = f(L.elL); traza(0);
  if (o.hot && Math.sin(o.spin * 3) > 0) { ctx.fillStyle = '#ff9a3c'; ctx.fillRect(pts[0][0] * 0.6, pts[0][1] * 0.6, Math.max(0.5, r * 0.14), Math.max(0.5, r * 0.14)); }
  return true;
}
/** La cabeza de un pedazo encendido: una esquirla dentada que gira, oscura por fuera y viva por dentro (23/12: era un cuadradito claro). */
function astillaViva(x, y, q, giro, alfa) {
  const s = 1 + (Math.abs(giro * 0.01) | 0);
  for (const [col, m, a] of [['#7a2c12', 0.95, alfa], ['#ff9b3a', 0.62, alfa], ['#fff0b8', 0.3, alfa]]) { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 5; i++) { const g = giro + i * 1.2566, d = q * m * (0.55 + 0.6 * h1(s, i)); ctx.lineTo(x + Math.cos(g) * d, y + Math.sin(g) * d * 0.8); } ctx.closePath(); ctx.fill(); }
}
/** UNA PARTICULA SUELTA gorda (game.js `pintaPart`): el humo es un copo, el fuego una llamita y el polvo un puñado de granos. */
export function particulaFina(p) {
  if (!explosionNueva() || !(p.r > 0.6) || p.c[0] !== '#' || p.c.length !== 7) return false;
  const v = parseInt(p.c.slice(1), 16), r = v >> 16, g = v >> 8 & 255, b = v & 255, al = ctx.globalAlpha, s = p.semX || (p.semX = 1 + (Math.random() * 9999 | 0)), d = Math.min(26, p.r * 2.2);
  const gris = Math.max(r, g, b) - Math.min(r, g, b) < 26 && Math.max(r, g, b) < 225; if (p.r <= 1.1 && !gris) return false;
  if (r - b > 90) { copo(p.x, p.y, d, 0.04 + Math.max(0, 0.4 - p.life) * 0.4, s, al, true); return true; }
  if (gris) { const os = Math.max(r, g, b) < 120; copo(p.x, p.y, d * (os ? 1.15 : 1.5), 1, s, al * (os ? 0.85 : 0.45), false); return true; }   // (el humo claro tambien: en granos eran cuadraditos sueltos)
  ctx.globalAlpha = al; ctx.fillStyle = p.c;
  for (let i = 0, n = Math.min(9, 3 + (p.r * 1.4 | 0)); i < n; i++) { const a = h1(s, i) * 6.283, q = Math.sqrt(h1(s + 9, i)) * p.r * 0.9, w = i < 2 ? 1 : 0.5; ctx.fillRect(Math.round((p.x + Math.cos(a) * q) * SC) / SC, Math.round((p.y + Math.sin(a) * q) * SC) / SC, w, w); }
  return true;
}
