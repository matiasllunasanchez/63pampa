// LAS MARCAS SOBRE EL MUNDO (22/12/2026, el autor: "la forma de mostrar el nombre del barco y como se marcan los lugares donde se pueda disparar, o
// tambien los enemigos cuando se marcan con el radar del setendard, mejorarlo"). Una sola letra y un solo corchete para todo lo que se escribe
// ENCIMA del mundo; que es cada cosa lo dice el color. Todo con filo oscuro: se lee sobre el sol, la espuma y la noche.
import { ctx, W, SC } from './ctx.js';

const q = v => Math.max(1, Math.round(v * SC)) / SC, al = v => Math.round(v * SC) / SC;
const FONDO = '#070c10', HUESO = '#ece7d6', letra = z => `bold ${z}px monospace`;
/** Cuanto ocupa la etiqueta de `txt` con letra `z`: [ancho, alto]. */
export function medida(txt, z = 4) { ctx.font = letra(z); return [ctx.measureText(txt).width + z * 1.9, z * 1.65]; }

/** LA ETIQUETA: el nombre en hueso sobre una tira oscura, con el color de la marca al costado. `y` es su borde de abajo. `pie`: hasta donde baja el hilo que
 *  la une con lo que nombra. Nunca se sale de la pantalla. */
export function etiqueta(txt, cx, y, col, { z = 4, alfa = 1, pie = null, fuerte = false } = {}) {
  if (alfa <= 0.01) return; const [w, h] = medida(txt, z), x = al(Math.max(2, Math.min(W - w - 2, cx - w / 2))), t = al(y - h), a0 = ctx.globalAlpha, f = q(0.25), g = q(z * 0.2);
  ctx.globalAlpha = a0 * alfa * 0.62; ctx.fillStyle = FONDO; ctx.fillRect(x, t, w, h);
  if (pie != null && pie > y + 1) { const X = al(cx), Y = al(pie); ctx.fillRect(X - f * 1.5, t + h, f * 3, Y - t - h); ctx.globalAlpha = a0 * alfa * 0.9; ctx.fillStyle = col; ctx.fillRect(X - f / 2, t + h, f, Y - t - h); ctx.fillRect(X - f * 1.5, Y - f * 1.5, f * 3, f * 3); }
  ctx.globalAlpha = a0 * alfa; ctx.fillStyle = col; ctx.fillRect(x, t, g, h);
  ctx.font = letra(z); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = fuerte ? col : HUESO; ctx.fillText(txt, x + g + z * 0.8, t + h * 0.54);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = a0;
}

/** EL CORCHETE: cuatro esquinas finas. `g` grosor; `halo` (0..1) las enciende. */
export function corchete(l, t, r, b, col, { g = 0.5, alfa = 1, halo = 0, largo = null } = {}) {
  l = al(l); t = al(t); r = al(r); b = al(b); const a = al(Math.max(1.75, largo == null ? Math.min(9, Math.min(r - l, b - t) * 0.3) : largo)), G = q(g), f = 1 / SC, a0 = ctx.globalAlpha;
  const pinta = o => { for (const sx of [0, 1]) for (const sy of [0, 1]) {
    ctx.fillRect((sx ? r - a : l) - o, (sy ? b - G : t) - o, a + o * 2, G + o * 2); ctx.fillRect((sx ? r - G : l) - o, (sy ? b - a : t) - o, G + o * 2, a + o * 2); } };
  if (halo > 0) { ctx.fillStyle = col; ctx.globalAlpha = a0 * alfa * halo * 0.16; pinta(1.5); pinta(0.75); }
  else { ctx.fillStyle = FONDO; ctx.globalAlpha = a0 * alfa * 0.5; pinta(f); }
  ctx.fillStyle = col; ctx.globalAlpha = a0 * alfa; pinta(0); ctx.globalAlpha = a0;
}
