// EL TEMBLOR DE LA UI (22/12, el autor via DEMO: "reducir a la mitad las vibraciones de la UI"). Todo lo que tiembla en el
// tablero, los carteles y las cajas de voz pasa por aca: UN numero (TEMBLOR_UI) y la fila OPCIONES → TEMBLOR, que lo
// multiplica (NO = quieto del todo). La sacudida de la CAMARA (game.js) no: es del mundo y queda como estaba.
//   · se mueve en fracciones de pixel (al punto del lienzo, asi la letra no se borronea), no de a pixeles enteros
//   · un valor nuevo cada 1/30 s y no por cuadro: por cuadro, a 60 o 120 Hz, era un zumbido
//   · sale del reloj de la corrida (run.t): en pausa se queda quieto
import { ctx, SC, U } from './ctx.js';
import { cfg } from '../core/state.js';
import { run } from '../core/run.js';

export const TEMBLOR_UI = 0.5;
const HZ = 30;

/** Cuanto tiembla la UI: el numero de la casa por OPCIONES → TEMBLOR (Si 1, Suave 0.5, No 0). */
export const fuerzaUI = () => TEMBLOR_UI * cfg.temblor;
/** Azar de -0.5 a 0.5, el mismo durante 1/30 s. `k` separa a cada uno de los que tiemblan. */
export function azarUI(k, t = run.t) {
  const v = Math.sin(Math.floor(t * HZ) * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v) - 0.5;
}
const al = (v, p) => Math.round(v * p) / p || 0;
/** `v` al punto del lienzo: `puntoUI` en la grilla de diseño (320 × 180), `puntoMundo` en la del mundo (480 × 270). */
export const puntoUI = v => al(v, SC * U);
export const puntoMundo = v => al(v, SC);

/** LO QUE HEREDA DE LA CAMARA. El tablero, los carteles y las cajas de voz se dibujan adentro del corrimiento del mundo: con
 *  cada golpe se movian enteros con el, de a pixeles enteros. `sigueCamara` recibe ese corrimiento (sx, sy) y saca cuanto le
 *  toca a la UI (x, y); `conUI` dibuja `fn` corrida solo eso. `on`: se esta dibujando ahi adentro — los marcos en pixel de
 *  render/unaImagen.js se apoyan en la grilla corrida, si no el marco saltaba de a un pixel y el texto no. */
export const UI_CORRE = { x: 0, y: 0, dx: 0, dy: 0, on: false };
export function sigueCamara(sx, sy) {
  const eje = k => puntoMundo(Math.round(azarUI(k) * run.shake * cfg.temblor) * TEMBLOR_UI);
  UI_CORRE.x = eje(1); UI_CORRE.y = eje(2);
  UI_CORRE.dx = UI_CORRE.x - sx; UI_CORRE.dy = UI_CORRE.y - sy; UI_CORRE.on = false;
}
export function conUI(fn) {
  const antes = UI_CORRE.on;
  if (antes) return fn();
  ctx.save(); ctx.translate(UI_CORRE.dx, UI_CORRE.dy); UI_CORRE.on = true;
  try { return fn(); } finally { UI_CORRE.on = antes; ctx.restore(); }
}
