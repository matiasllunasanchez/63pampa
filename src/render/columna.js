// LA COLUMNA DE AGUA (o de tierra), el dibujo compartido (28/11). Nacio en render/artilleria.js para la salva del 4,5" y
// la usan tambien la BOMBA que cae al agua o al suelo, el PIQUE de una trazadora y la ROMPIENTE de la ola
// (core/fx.js las siembra como obstaculos `salpica`, render/world.js las dibuja). Datos por parametro, sin sistemas.
import { ctx, px } from './ctx.js';
import { columnaNueva } from './fuego_nuevo.js';
import { rocio as nube } from './rocio.js';   // (11/12: la salpicadura en puntos)

// LA COLUMNA, REHECHA (28/11, el autor: "el chorro de agua que explota de abajo hacia arriba, mejoralo visualmente"): era un
// rectangulo blanco con una falda y cuatro puntos. Ahora es un PENACHO: sube de golpe (ease-out), con el borde que hierve
// renglon a renglon, la cara iluminada a la izquierda y la sombra a la derecha, una CORONA que se abre en hongo, gotas
// que salen despedidas y caen con gravedad, el anillo de espuma que se abre en el agua y, al derrumbarse, la cortina
// que baja y una bruma que queda. Mismo alto y mismo ancho que el golpe (C45 alto 13, r 3,2): lo que se ve es lo que pega.
// LAS PALETAS: el agua (blanca) y la TIERRA (los terrones y el polvo que levanta la bomba en el suelo)
export const PAL_AGUA = { luz: '#f6fbfa', cuerpo: '#d9e6e4', medio: '#bcd2cf', sombra: '#94b1ad', hondo: '#76938f', espuma: '#e9f2f0', velo: [236, 244, 242] };
export const PAL_TIERRA = { luz: '#a08a68', cuerpo: '#7d6a4f', medio: '#66553f', sombra: '#4c3f2f', hondo: '#3a3024', espuma: '#8a7a62', velo: [150, 134, 110] };
const sube = u => 1 - (1 - u) * (1 - u) * (1 - u);
const hash = v => { const x = Math.sin(v * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** ruido suave de una dimension (valor interpolado): el borde hierve sin serrucho */
const ruido = (x, sem) => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return hash(i + sem) * (1 - s) + hash(i + 1 + sem) * s; };
function velo(x, y, rx, ry, a, c) {
  if (a <= 0.01 || rx < 1 || ry < 1) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx), rgb = c.join(',');
  g.addColorStop(0, 'rgba(' + rgb + ',0.9)'); g.addColorStop(0.55, 'rgba(' + rgb + ',0.45)'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
/** UNA COLUMNA en pantalla. `b` = la base proyectada ({x, y, k}); `c` = { t, vida, x } (edad, vida y una semilla);
 *  `alto` y `ancho` en unidades del mundo (el medio ancho de la base); `pal` la paleta; `gotasN` cuantas gotas despide;
 *  `subeT` lo que tarda en subir. Dibuja con `ctx` / `px` de render/ctx.js. */
export function drawColumna(b, c, alto, { ancho = 2.6, pal = PAL_AGUA, gotasN = 34, subeT = 0.25, caeT = 0.8, rocio = 0.65 } = {}) {
  const k = b.k;
  if (k <= 0) return;
  if (columnaNueva(b, c, alto, pal === PAL_TIERRA, { ancho, subeT, caeT })) return;   // (23/12, UPGRADE)
  const t = Math.max(0, c.t), sem = hash(c.x * 13.37 + c.vida) * 100;
  if (c.t < 0) return;
  const COL_LUZ = pal.luz, COL_CUERPO = pal.cuerpo, COL_MEDIO = pal.medio, COL_SOMBRA = pal.sombra, COL_HONDO = pal.hondo, COL_ESPUMA = pal.espuma;
  const u = sube(Math.min(1, t / subeT));                              // la subida: de golpe y frenando
  const fin = Math.max(0, Math.min(1, (c.vida - c.t) / caeT));         // el derrumbe: los ultimos `caeT` s
  const cae = 1 - fin;
  const H = alto * k * u * (1 - 0.6 * cae * cae);                       // la cortina baja al derrumbarse
  const R = Math.max(1, ancho * k);                                     // el medio ancho de la base
  // LA BRUMA de atras: un velo suave que crece con la columna y queda al derrumbarse
  velo(b.x, b.y - H * 0.55, R * (2.2 + cae * 1.8), Math.max(2, H * 0.55 + cae * R), (0.18 + 0.22 * cae) * (0.3 + 0.7 * u) * Math.min(1, fin * 2 + 0.2), pal.velo);
  // EL ANILLO DE ESPUMA en el agua: se abre con el tiempo y se apaga
  {
    const ra = R * (1.3 + Math.min(2, t * 1.6)), alfa = Math.max(0, 0.8 - t * 0.3) * (0.4 + 0.6 * fin), ry = Math.max(1, ra * 0.2);
    for (let i = -ra; i <= ra; i += 1) {
      const e = Math.sqrt(Math.max(0, 1 - (i / ra) * (i / ra)));
      if (ruido(i * 0.5, sem + 3) < 0.3) continue;                       // la espuma tiene huecos
      ctx.globalAlpha = alfa * (0.45 + 0.55 * e);
      px(Math.round(b.x + i), Math.round(b.y - ry * e * 0.6), 1, e > 0.6 ? 2 : 1, e > 0.45 ? COL_ESPUMA : COL_SOMBRA);
    }
  }
  // EL ROCIO DE LA BASE (11/12, el autor: "mejorar el agua y sus salpicaduras"): una nube de puntos de un pixel que sale del
  // anillo hacia afuera y arriba mientras la columna sube; con el derrumbe se abre y se apaga
  {
    const ab = Math.max(0, 1 - t * 0.9) * (0.35 + 0.65 * fin);
    if (ab > 0.02) nube(ctx, b.x, b.y - 1, R * (1.6 + Math.min(2.4, t * 2.2)), Math.max(1.5, R * 0.45), Math.min(40, 10 + R * 2.5), (sem * 997) | 0, COL_ESPUMA, ab * 0.85, R * 0.9 * u);
  }
  // EL CUERPO, renglon a renglon de abajo hacia arriba
  const filas = Math.max(1, Math.round(H));
  const paso = Math.max(3, filas / 6);                                  // el tamaño de los bultos del borde
  for (let r = 0; r < filas; r++) {
    const f = r / Math.max(1, filas - 1);                               // 0 la base, 1 la punta
    // la silueta: angosta en el agua, se abre hacia arriba en un penacho, con la punta redondeada
    let w = R * (0.7 + 0.75 * Math.pow(f, 0.9));
    if (f > 0.85) w *= Math.sqrt(Math.max(0, 1 - ((f - 0.85) / 0.15) ** 2)) * 0.7 + 0.3;
    // el borde: bultos suaves que suben con el agua (el ruido corre con el tiempo hacia abajo = el agua sube)
    const amp = 0.12 + 0.3 * f;
    const ni = (ruido((r - t * 60) / paso, sem) - 0.5) * 2 * amp, nd = (ruido((r - t * 55) / paso, sem + 17) - 0.5) * 2 * amp;
    const xi = Math.round(b.x - w * (1 + ni)), xd = Math.round(b.x + w * (1 + nd));
    const y = Math.round(b.y - r - 1), ancho = Math.max(1, xd - xi);
    // al derrumbarse se deshace desde abajo y queda translucida
    const a0 = (0.95 - 0.3 * f) * Math.max(0, Math.min(1, fin * 1.4 - (1 - f) * cae * 0.5));
    if (a0 <= 0.02) continue;
    ctx.globalAlpha = a0;
    // LA PUNTA SE DESHACE EN ROCIO: arriba del 65 % el renglon se pinta de a puntos, cada vez mas ralo
    if (f > rocio) {
      const p = 1 - (f - rocio) / (1 - rocio) * 0.85, fr = Math.floor(t * 18);
      for (let x = xi; x < xd; x++) {
        if (hash(x * 0.37 + r * 1.31 + fr * 0.7 + sem) > p) continue;
        const lado = (x - xi) / ancho;
        px(x, y, 1, 1, lado < 0.32 ? COL_LUZ : lado > 0.8 ? COL_SOMBRA : COL_CUERPO);
      }
      continue;
    }
    px(xi, y, ancho, 1, COL_CUERPO);
    // el modelado: luz a la izquierda, medio tono y sombra a la derecha, el pie mas hondo
    const luz = Math.max(1, Math.round(ancho * 0.3)), med = Math.max(1, Math.round(ancho * 0.18)), som = Math.max(1, Math.round(ancho * 0.16));
    px(xi, y, luz, 1, COL_LUZ);
    px(xd - som - med, y, med, 1, COL_MEDIO);
    px(xd - som, y, som, 1, f < 0.2 ? COL_HONDO : COL_SOMBRA);
    // vetas: hilos que suben adentro de la columna
    if (ancho > 4 && ruido(r * 0.15 - t * 6, sem + 40) > 0.62) {
      ctx.globalAlpha = a0 * 0.7; px(xi + Math.floor(ruido(r * 0.05, sem + 9) * ancho * 0.6) + 1, y, 1, 1, COL_LUZ);
    }
  }
  // LAS GOTAS: la corona que se abre arriba y cae por los costados, con gravedad (unidades del mundo, por k)
  const top = b.y - H;
  for (let j = 0; j < gotasN; j++) {
    const hj = hash(j * 9.7 + sem), hk = hash(j * 4.3 + sem * 1.7), hl = hash(j * 2.9 + sem * 0.3);
    const t0 = 0.1 + hl * 0.25;                                         // salen mientras la columna llega arriba
    const tt = t - t0;
    if (tt <= 0) continue;
    const vx = (hj - 0.5) * 2 * (3 + hk * 9), vy = 4 + hk * 10, g = 20;
    const y0 = b.y - alto * k * (0.65 + hl * 0.35);                    // de la parte alta, no solo de la punta
    const dx = vx * tt * k * 0.45, dy = (vy * tt - g * tt * tt * 0.5) * k * 0.45;
    const yy = y0 - dy;
    if (yy > b.y) continue;                                             // ya volvio al agua
    const al = Math.max(0, 1 - tt / 1.8);
    if (al <= 0) continue;
    // (11/12): las gotas ya no son cuadrados del tamaño de k —de cerca eran ladrillos—: un pixel, o uno y medio las gordas
    const rr = hk > 0.75 && k > 2 ? 1.5 : 1;
    ctx.globalAlpha = 0.9 * al;
    px(Math.round(b.x + dx), Math.round(yy), rr, rr, hk > 0.45 ? COL_LUZ : COL_MEDIO);
  }
  // LA CORONA SE DESHACE EN ROCIO (11/12): arriba, una nube de puntos que se abre con el tiempo y queda flotando al derrumbarse
  {
    const ac = Math.min(1, u * 1.5) * Math.max(0, Math.min(1, fin * 1.6)) * (0.55 + 0.45 * cae);
    if (ac > 0.02 && H > 2) nube(ctx, b.x, top + R * 0.3, R * (1.2 + t * 1.4), Math.max(1.5, R * (0.6 + t * 0.6)), Math.min(50, 14 + R * 3), ((sem + 7) * 991) | 0, COL_LUZ, ac * 0.8, R * 0.6 * t);
  }
}

