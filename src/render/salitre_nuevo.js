// LA COSTRA DE SAL, MAS FINA (23/12, el autor: "el efecto salitre si crees qe se puede mejorar un poco, bienvenido, creo qe estaba bien igualmetne"):
// tapa lo mismo, en los mismos lugares y con los mismos colores (render/salitre.js, SALITRE). Cambia de cerca: el doble de resolucion, relieve con
// su luz de arriba a la izquierda, el frente que avanza en agujas, como escarcha, y las marcas secas del agua que corrio para afuera. Va con UPGRADE.
//
// Se arma UNA vez y de a renglones (FILAS por cuadro), y cada escalon de sal se pinta igual, en el lienzo de atras: nunca un cuadro largo.
import { ctx, W, H } from './ctx.js';
import { SALITRE } from '../data/tuning.js';

const E = 2, AW = W * E, AH = H * E, N = AW * AH, NIV = 64, FILAS = 6, PINTA = 90;
let um = null, col = null, enc = null, img = null, fila = 0, frente = null, atras = null, hecho = -1, pide = -1, va = 0;

function armaFila(y, ruido, hash) {
  const cy = H * 0.46, Y = y / E;
  for (let x = 0; x < AW; x++) {
    const i = y * AW + x, X = x / E, nx = (X - W / 2) / (W / 2), ny = (Y - cy) / (Y < cy ? cy : H - cy), r = Math.min(1.2, Math.sqrt(nx * nx * 0.8 + ny * ny) / 1.18);
    // el RELIEVE de la costra: tres granos sumados; la luz, de arriba a la izquierda, sale de compararlo con el vecino
    const al = (u, v) => ruido(u, v, 9, 151) * 0.5 + ruido(u, v, 3.6, 163) * 0.32 + ruido(u, v, 1.5, 173) * 0.18, h0 = al(X, Y), luz = (h0 - al(X - 0.8, Y - 0.8)) * 1.25;
    // las AGUJAS: hilos finos de sal que se adelantan al frente, como escarcha
    const aguja = Math.max(0, 1 - Math.abs(ruido(X, Y, 7, 181) * 2 - 1) * 7) * 0.6 + Math.max(0, 1 - Math.abs(ruido(X, Y, 3.4, 191) * 2 - 1) * 5) * 0.4;
    // lo que chorreo y se seco: hilos que van para afuera, solo cerca de los bordes
    const hilo = r > 0.55 ? Math.max(0, ruido(Math.atan2(ny, nx) * 60 + 400, r * 14, 1.6, 131) - 0.7) * Math.min(1, (r - 0.55) * 4) : 0;
    const n1 = ruido(X, Y, 46, 11) * 0.65 + ruido(X, Y, 17, 23) * 0.35, n2 = ruido(X, Y, 5, 37); um[i] = (1 - r) + (n1 - 0.5) * 2 * SALITRE.RUIDO + (n2 - 0.5) * 0.05 + (0.5 - h0) * 0.09 - aguja * 0.045 - hilo * 0.3;
    const gr = ruido(X, Y, 2, 51), mancha = ruido(X, Y, 28, 67); let R = 206 + gr * 30, G = 202 + gr * 28, B = 188 + gr * 24;
    if (mancha > 0.58) { const k = Math.min(1, (mancha - 0.58) * 3.2) * 0.55, m = ruido(X, Y, 60, 79) > 0.5 ? [132, 116, 82] : [112, 124, 88]; R += (m[0] - R) * k; G += (m[1] - G) * k; B += (m[2] - B) * k; }
    // cada tanto un cristal agarra la luz de lleno
    let l = 0.95 + Math.max(-0.13, Math.min(0.13, luz * 0.75)) + (h0 - 0.5) * 0.12; if (hash(x * 7 + 3, y * 13 + 5) < 0.011) l = 1.3;
    col[i * 3] = R * l; col[i * 3 + 1] = G * l; col[i * 3 + 2] = B * l; enc[i] = (0.78 + 0.22 * gr) * (0.86 + 0.28 * h0) * (aguja > 0.35 ? -1 : 1);   // (negativo: es aguja)
  }
}
function pintaFilas(nivel) {
  const sal = nivel / NIV, s = sal * 1.18 - 0.06, op = SALITRE.OPACO[0] + (SALITRE.OPACO[1] - SALITRE.OPACO[0]) * sal, d = img.data, y1 = Math.min(AH, va + PINTA);
  for (let i = va * AW, n = y1 * AW; i < n; i++) {
    const a = Math.max(0, Math.min(1, (s - um[i]) / SALITRE.BORDE)), j = enc[i] < 0, q = i * 4;
    if (!(a > 0)) { d[q + 3] = 0; continue; }
    d[q] = col[i * 3]; d[q + 1] = col[i * 3 + 1]; d[q + 2] = col[i * 3 + 2];
    d[q + 3] = 255 * a * op * Math.abs(enc[i]) * (a < 1 ? (j ? 0.95 : 0.4) : 1);   // el frente: primero las agujas, despues la costra llena
  }
  va = y1; if (va < AH) return;
  atras.getContext('2d').putImageData(img, 0, 0); [frente, atras] = [atras, frente]; hecho = nivel; va = 0; pide = -1;
}
/** La costra con `sal` 0..1. False mientras se arma: sigue la de siempre. */
export function costraNueva(sal, ruido, hash) {
  if (!um) { um = new Float32Array(N); col = new Uint8ClampedArray(N * 3); enc = new Float32Array(N); const l = () => { const c = document.createElement('canvas'); c.width = AW; c.height = AH; return c; }; frente = l(); atras = l(); img = atras.getContext('2d').createImageData(AW, AH); }
  if (fila < AH) { for (let k = 0; k < FILAS && fila < AH; k++) armaFila(fila++, ruido, hash); return false; }
  const nivel = Math.max(1, Math.round(Math.min(sal, SALITRE.TAPA) * NIV));
  if (pide < 0 && nivel !== hecho) { pide = nivel; va = 0; } if (pide >= 0) pintaFilas(pide);
  if (hecho < 0) return false;
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(frente, 0, 0, W, H); ctx.imageSmoothingEnabled = sm; return true;
}
