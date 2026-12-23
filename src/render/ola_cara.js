// LA CARA DE LA OLA, UNA COLUMNA (11/12; los numeros y el por que: data/ola_cara.js). La llama render/world.js `crestas`
// por cada columna de cada ola que se dibuja: (sx, sy) es el filo en pantalla, `alto` cuanto mide la cara hasta el mar,
// `g` el grosor de la espuma del filo, `rompe` lo que la rompiente ya derramo. Todo en px del mundo y con pxFino: nada de
// leer el lienzo. Los colores se arman una vez por tema (cambian con el cielo y el agua, no por cuadro).
import { pxFino } from './ctx.js';
import { theme } from './theme.js';
import { upgrade } from '../core/upgrade.js';
import { clima } from './climas_nuevos.js';
import { MAR } from './mar_nuevo.js';
import { OLA_CARA as C } from '../data/ola_cara.js';

const rgb = c => [1, 3, 5].map(i => parseInt(String(c).slice(i, i + 2), 16) || 0);
const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mezcla = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
function hash(a, b) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

let llave = '', PAL = null;
// CON EL MAR NUEVO (22/12): la cara con el agua y el cielo del clima. Arriba la ola es fina y deja pasar la luz de atras; abajo, el hondo
let llaveN = null, PALN = null;
function paletaNueva() {
  const c = clima(); if (c === llaveN) return PALN; llaveN = c;
  const v = (...t) => hex([0, 1, 2].map(i => 255 * Math.min(1, t.reduce((a, [q, k, o = 0]) => a + q[o + i] * k, 0))));
  const tono = f => { const u = Math.min(1, f / 0.75), w = u * u * (3 - 2 * u);   // 0 = el labio, 1 = el pie
    return v([c.cuerpo, 1.75 * (1 - w) + 0.75 * w], [c.hondo, 0.55 * w], [c.ref, 0.30 * (1 - w) ** 2, 3], [c.ref, 0.10 * (1 - w), 0]); };
  let a = 0; const franjas = C.FRANJAS.map(f => { const m = (a + f.hasta) / 2; a = f.hasta; return tono(m); });
  return PALN = { franjas, raya: v([c.cuerpo, 1.5], [c.ref, 0.28, 3]), filo: v([c.ref, 0.75, 0], [c.brillo, 0.35]), espuma: c.tonos[0] };
}
function paleta() {
  if (upgrade('elementos') && MAR.va) return paletaNueva();
  const w = theme.water, s = theme.sky, k = [w.base0, w.base2, w.mid, w.deep, s.sunGlow, s.horizon].join();
  if (k === llave && PAL) return PAL;
  llave = k;
  const mid = rgb(w.mid || '#2c5a5c'), deep = rgb(w.deep || '#10262a'), luz = mezcla(rgb(s.horizon || '#c48a4c'), rgb(s.sunGlow || '#e0a252'), 0.5);
  const rampa = [rgb(w.base0 || '#122123'), rgb(w.base2 || '#203438'), deep, mid];
  const enRampa = u => { const x = Math.max(0, Math.min(0.999, u)) * 3, i = Math.floor(x); return mezcla(rampa[i], rampa[i + 1], x - i); };
  // la luz del cielo pesa segun lo SATURADA que sea: el naranja del atardecer tiñe el labio, el celeste palido del dia
  // casi no (lo lavaba a blanco)
  const sat = (Math.max(...luz) - Math.min(...luz)) / Math.max(1, Math.max(...luz));
  const peso = Math.min(1, 0.25 + 1.2 * sat);
  const franjas = C.FRANJAS.map(f => hex(mezcla(enRampa(f.tono), luz, f.cielo * peso)));
  PAL = {
    franjas,
    raya: hex(mezcla(mezcla(mid, [235, 245, 245], 0.35), luz, 0.15)),   // la rayita: el agua media aclarada
    filo: hex(mezcla(luz, [255, 250, 230], 0.45)),                       // el filo de luz del labio
    espuma: w.spark || '#eef6f4',
  };
  return PAL;
}

/** El tono de la cara a la fraccion `f` del alto (0 = el labio, 1 = el pie): lo usa tambien el mar de puntos (world.js) para
 *  pintar la ola que se levanta con los mismos colores que la cara de `crestas`. */
export function tonoCara(f) {
  const P = paleta();
  for (let i = 0; i < C.FRANJAS.length; i++) if (f <= C.FRANJAS[i].hasta) return P.franjas[i];
  return P.franjas[P.franjas.length - 1];
}

/** LO QUE HAY DETRAS DE LA CARA, con el agua nueva (23/12/2026, el autor, de la ola: "esta bien que se vea detras? quiza si pero blurreado no?"). Por
 *  encima del horizonte (`yH`) la cara va OPACA, con sus mismas franjas: tapa las sierras. De ahi para abajo se va soltando en FUNDE px, asi lo de
 *  atras aparece de a poco y difuso. Antes eran dos tonos lisos del mar viejo cortados en la linea del horizonte, y parecia otra ola atras. */
const FUNDE = 18, PASOS = 6;
export function fondoCara(ctx, sx, sy, ancho, alto, yH, a) {
  const P = paleta(), pie = sy + alto; let y0 = sy;
  ctx.globalAlpha = a;
  for (let i = 0; i < C.FRANJAS.length && y0 < yH; i++) { const y1 = Math.min(yH, sy + alto * C.FRANJAS[i].hasta); if (y1 > y0) { pxFino(sx, y0, ancho, y1 - y0 + 0.5, P.franjas[i]); y0 = y1; } }
  for (let j = 0; j < PASOS && y0 < pie; j++) { const y1 = Math.min(pie, y0 + FUNDE / PASOS); ctx.globalAlpha = a * (1 - (j + 0.5) / PASOS); pxFino(sx, y0, ancho, y1 - y0, tonoCara((y0 - sy) / alto)); y0 = y1; }
}

/** El cuerpo de la cara: las franjas, las rayitas y las lineas de espuma. `a` = alfa del cuerpo; `col` = columna estable
 *  (la del mundo, para que nada titile al moverse); `t` = reloj del run. */
export function caraOla(ctx, sx, sy, ancho, alto, a, col, sem, t) {
  const P = paleta();
  let y0 = sy;
  ctx.globalAlpha = a;
  for (let i = 0; i < C.FRANJAS.length; i++) {
    const y1 = sy + alto * C.FRANJAS[i].hasta;
    if (y1 > y0) pxFino(sx, y0, ancho, y1 - y0 + 0.5, P.franjas[i]);
    y0 = y1;
  }
  if (alto < 3) return;
  // LAS RAYITAS de viento: filas que se aprietan hacia el labio (la cara se ve de canto arriba), cada una corrida
  const filas = Math.min(C.RAYAS_MAX, Math.floor(alto / C.RAYAS_PX));
  const grupo = Math.floor(col / C.RAYA_LARGO);
  for (let r = 1; r <= filas; r++) {
    const f = Math.pow(r / (filas + 1), 1.35);
    if (hash(grupo + r * 3, sem + r * 17) > C.RAYA_P) continue;
    ctx.globalAlpha = a * C.RAYA_A * (0.45 + 0.55 * (1 - f));
    pxFino(sx, sy + alto * f, ancho, 0.5, P.raya);
  }
  // LAS LINEAS DE ESPUMA verticales, punteadas, corriendo hacia abajo
  if (hash(col, sem + 911) < C.LINEA_P) {
    const hasta = alto * C.LINEA_HASTA, corre = (t * C.LINEA_VEL) % C.LINEA_PASO;
    for (let d = corre; d < hasta; d += C.LINEA_PASO) {
      if (hash(col + Math.floor((d - corre) / C.LINEA_PASO), sem) < 0.2) continue;   // la linea se corta
      ctx.globalAlpha = a * C.LINEA_A * (1 - d / hasta);
      pxFino(sx + ancho * 0.25, sy + 1 + d, 0.5, 0.5, P.espuma);
    }
  }
  // LOS DESTELLOS de cuatro puntas, sueltos en la mitad de arriba
  const tq = Math.floor(t * 4);
  if (hash(col * 7 + tq, sem + 313) < C.DESTELLO_P) {
    const yy = sy + alto * (0.12 + 0.35 * hash(col, tq)), cx = sx + ancho / 2;
    ctx.globalAlpha = a * C.DESTELLO_A;
    pxFino(cx - 0.25, yy - 1.5, 0.5, 3, P.espuma); pxFino(cx - 1.5, yy - 0.25, 3, 0.5, P.espuma);
  }
}

/** El labio: el filo de luz bajo la espuma, el rocio que se vuela y (si rompe) la espuma agujereada. `af` = alfa del filo. */
export function labioOla(ctx, sx, sy, ancho, g, rompe, af, col, sem, t, kAlto) {
  const P = paleta();
  // EL FILO DE LUZ: una raya finita justo debajo de la espuma
  ctx.globalAlpha = af * C.FILO_A;
  pxFino(sx, sy + 0.5, ancho, 0.5, P.filo);
  // LA ESPUMA ROTA: la parte que la rompiente derrama hacia abajo, con huecos que crecen hacia el pie
  if (rompe > 0.5) {
    const tq = Math.floor(t * 8);
    for (let j = 0; j < rompe; j += 0.5) {
      const f = j / rompe;
      if (hash(col * 13 + Math.round(j * 2), sem + tq) < C.ROTA_HUECOS + C.ROTA_ABAJO * f) continue;
      ctx.globalAlpha = af * (1 - 0.5 * f);
      pxFino(sx, sy + j, ancho, 0.5, P.espuma);
    }
  }
  // EL ROCIO: de muchas columnas salen varios puntos que suben, se abren y se apagan, cada uno con su fase
  if (hash(col, sem + 77) < C.ROCIO_P) {
    const tope = Math.min(C.ROCIO_TOPE, kAlto * C.ROCIO_ALTO);
    for (let i = 0; i < C.ROCIO_N; i++) {
      const fase = (t / (C.ROCIO_T * (0.7 + 0.6 * hash(col, sem + 90 + i))) + hash(col, sem + 78 + i)) % 1;
      const sube = tope * fase * (0.5 + 0.5 * hash(col + i, sem + 81));
      ctx.globalAlpha = af * C.ROCIO_A * (1 - fase) * (1 - fase * 0.3);
      pxFino(sx + ancho * hash(col, sem + 79 + i) + (hash(col, sem + 85 + i) - 0.5) * 2 * fase, sy - g - sube - 0.5, 0.5, 0.5, P.espuma);
    }
  }
}
