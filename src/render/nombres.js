// LOS NOMBRES DE LOS RELOJES (22/12/2026, el autor via DEMO: "quiza estos textos podemos unirlos mas a la UI… algo relativamente mas
// sutil"; entre cuatro muestras eligio la "Pintura gastada"): SALUD, COMBUSTIBLE, HORIZONTE… van pintados con plantilla sobre la
// chapa, un poco mas chicos, en un hueso apagado y con la pintura saltada. Los usan la fila de siempre (render/hud.js) y el tablero
// del Super Etendard (render/tablero_su.js), para que sea un solo sistema. La misma pintura lleva el nombre del arma elegida ("y esta
// letra tambien hacer como pintura gastada", el autor) y la columna de la escuadrilla.
//
// Va HORNEADO: cada nombre se pinta una vez y despues se pega. Las saltaduras salen del texto (siempre las mismas: no titilan) y se
// miden en unidades de diseño, no en pixeles: con NITIDEZ BAJA se afinan con la letra en vez de comersela.
import { ctx } from './ctx.js';
/** La pintura de cada tablero, de dia y de noche (con la luz de la noche ya puesta). */
const PINTURA = { gris: ['#d3cdb9', '#a57b45'], sky: ['#d3cdb9', '#aba39d'], su: ['#b9bfbb', '#a57b45'] };
const LETRA = 'bold 2.7px monospace', ALTO = 5, PIE = 3.7, GRANO = 1 / 6;   // PIE: del borde de la hoja al renglon; GRANO: la saltadura mas chica
const azar = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
/** El hueso de la pintura de un tablero, de dia o de noche. */
export const huesoDe = (panel, noche) => PINTURA[panel][noche ? 1 : 0];
/** LA PINTURA SALTADA: `n` mordidas en lo ya pintado dentro de (x, y, w, h). Para el horno, no por cuadro. */
export function saltar(g, x, y, w, h, n, semilla) {
  g.save(); g.globalCompositeOperation = 'destination-out'; const r = azar(semilla);
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.45})`; g.fillRect(x + r() * w, y + r() * h, (1 + r() * 3) * GRANO, (1 + r() * 1.4) * GRANO); }
  g.restore();
}
/** `txt` centrado en `cx` y apoyado en `y`, sin pasar de `max`, de `col` y con la letra `z` veces la de los nombres. `horno`: el de hud.js (hornoHud). */
export function textoPintado(txt, cx, y, max, col, horno, z = 1) {
  const letra = z === 1 ? LETRA : `bold ${(2.7 * z).toFixed(2)}px monospace`;
  ctx.font = letra; const an = Math.min(max, ctx.measureText(txt).width), w = Math.ceil(an) + 4;
  // (el ancho va en la clave: cuando termina de cargar la letra cambia, y se vuelve a pintar)
  const c = horno(`nombre:${txt}:${col}:${an.toFixed(2)}`, w, ALTO * z, g => {
    g.font = letra; g.textAlign = 'center'; g.fillStyle = col; g.fillText(txt, w / 2, PIE * z, max);
    saltar(g, 2, 0.8 * z, an, 3 * z, an * 2.6 * z * z, txt.length * 977 + txt.charCodeAt(0) * 31 + txt.charCodeAt(1));
  });
  if (!c) { ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.fillText(txt, cx, y, max); return; }   // (sin horno: liso)
  const k = ctx.getTransform().a, al = v => Math.round(v * k) / k;
  ctx.drawImage(c, al(cx - w / 2), al(y - PIE * z), c.width / k, c.height / k);
}
export const nombrePintado = (txt, cx, y, max, panel, noche, horno) => textoPintado(txt, cx, y, max, huesoDe(panel, noche), horno);
