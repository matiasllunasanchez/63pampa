// EL PULSO DEL RASANTE, UN SOLO DIBUJO (4/12, el autor: "la aguja del toque azul debe ser igual en el juego… ambas barras
// deben ser las mismas, y el R A S A N T E tambien"): la barra con su caja, marcas y sector azul, la aguja con cabeza y
// punto, y la palabra en casilleros. Lo usan el demo del tutorial (render/mando.js) y el cartelito al lado del avion
// (render/hud.js); cambian solo el tamaño. Todo en la grilla de DISEÑO.
import { ctx } from './ctx.js';

export const RAS_AZUL = '#5ab4ff', RAS_AZUL_CLARO = '#bfe2ff', SURCO = '#2e3c45';

/** La caja oscura con filo claro, el riel, lo `lleno` (0..1) en `col` con su brillo arriba y las marcas cada decimo. */
export function barraCaja(x, y, w, h, col = RAS_AZUL, claro = RAS_AZUL_CLARO, lleno = 0, marcas = true) {
  ctx.fillStyle = '#081014'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.strokeStyle = '#3d5560'; ctx.lineWidth = 0.6; ctx.strokeRect(x - 0.7, y - 0.7, w + 1.4, h + 1.4); ctx.lineWidth = 1;
  ctx.fillStyle = '#1a262d'; ctx.fillRect(x, y, w, h);
  if (lleno) { ctx.fillStyle = col; ctx.fillRect(x, y, w * lleno, h); ctx.fillStyle = claro; ctx.globalAlpha *= 0.6; ctx.fillRect(x, y, w * lleno, 1); ctx.globalAlpha /= 0.6; }
  if (marcas) { ctx.fillStyle = '#2c3d46'; for (let k = 1; k < 10; k++) ctx.fillRect(x + Math.round(w * k / 10), y + h - Math.min(1.5, h * 0.3), 0.6, Math.min(1.5, h * 0.3)); }
}

/** El sector azul (de `sec0` a `sec0 + secW`, en fraccion del ancho) con su filo claro arriba. */
export function sectorAzul(x, y, w, h, sec0, secW, col = RAS_AZUL, claro = RAS_AZUL_CLARO) {
  ctx.fillStyle = col; ctx.fillRect(x + w * sec0, y, w * secW, h);
  ctx.fillStyle = claro; ctx.fillRect(x + w * sec0, y, w * secW, Math.min(1, h * 0.2));
}

/** LA AGUJA: el fiel con borde oscuro, la cabeza (triangulo) arriba y el punto abajo. `ax` el centro, la barra de `y` a
 *  `y + h`; el tamaño sale del alto de la barra (8 = el del demo). */
export function agujaToque(ax, y, h, col = '#ffffff', dx = 0) {
  const k = h / 8, y0 = y - 3 * k, y1 = y + h + 2 * k;
  ax += dx;
  ctx.strokeStyle = '#081014'; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.moveTo(ax, y0); ctx.lineTo(ax, y1); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 0.9 * k; ctx.beginPath(); ctx.moveTo(ax, y0); ctx.lineTo(ax, y1); ctx.stroke(); ctx.lineWidth = 1;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ax - 3 * k, y - 6 * k); ctx.lineTo(ax + 3 * k, y - 6 * k); ctx.lineTo(ax, y - 2 * k); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(ax, y1 + 0.5 * k, 1.2 * k, 0, Math.PI * 2); ctx.fill();
}

/** LA PALABRA EN CASILLEROS: una letra por casillero, las primeras `nL` prendidas en `on`. */
export function casilleros(x, y, w, h, pal, nL, on = RAS_AZUL, onClaro = RAS_AZUL_CLARO) {
  const n = pal.length, lw = w / n;
  ctx.save();
  ctx.font = 'bold ' + Math.max(3, Math.round(h * 0.7)) + 'px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < n; i++) {
    const prendida = i < nL, bx = x + lw * i + 0.5;
    ctx.fillStyle = prendida ? on : '#111a1f'; ctx.fillRect(bx, y, lw - 1, h);
    ctx.strokeStyle = prendida ? onClaro : SURCO; ctx.lineWidth = 0.6; ctx.strokeRect(bx + 0.3, y + 0.3, lw - 1.6, h - 0.6); ctx.lineWidth = 1;
    ctx.fillStyle = prendida ? '#07131c' : '#3d4d56'; ctx.fillText(pal[i], bx + (lw - 1) / 2, y + h / 2 + 0.5);
  }
  ctx.restore();
}
