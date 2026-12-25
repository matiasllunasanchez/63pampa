// EL SONIDO DE LAS PIRUETAS (24/12/2026, a prueba; que suena con cada una: data/piruetas_son.js).
//
// Mira la maniobra en curso cuadro a cuadro: al arrancar una (o al pasar de una a otra, como la COBRA que sale en MORTAL) toca la suya y apaga la
// que sonaba. UNA SOLA A LA VEZ. La pausa, el silencio y cortar todo ya los resuelve systems/audio.js, como con cualquier otro sonido.
import { sfxOne, sfxStop, cargarSones } from './audio.js';
import { PIRUETA_SON, SONES, TONEL_DOBLE, CRUCE } from '../data/piruetas_son.js';

let id = null, tAnt = 0, son = null, ultTonel = -99, hasta = -99;

/** El segundo del archivo donde entra, para que el golpe caiga en su lugar de la maniobra. */
export const entrada = (s, dur) => Math.max(s.desde, s.pico - Math.min(s.max, s.en * dur));
/** El de una maniobra. `ahora`: el reloj del vuelo (s), para el tonel doble. */
export function cual(m, ahora) {
  if (m.id !== 'tonel') return PIRUETA_SON[m.id] || null;
  const doble = ahora >= ultTonel && ahora - ultTonel < TONEL_DOBLE.s; ultTonel = ahora;
  return doble ? TONEL_DOBLE.son : PIRUETA_SON.tonel;
}
/** ¿Esta maniobra trae su sonido? (si no, la rafaga de aire de siempre) */
export const tieneSon = mv => !!PIRUETA_SON[mv];
/** Todos cargados antes de volar, asi el primero no llega tarde. */
export const preparar = () => cargarSones(Object.values(SONES).map(s => s.k));
const callar = s => { if (son) sfxStop(SONES[son].k, s); son = null; };

/** Un cuadro. `m`: la maniobra { id, t, dur } o null; `ahora`: el reloj del vuelo; `vuela`: false al morir o en un menu; `quieto`: en pausa. */
export function paso(m, ahora, { vuela = true, quieto = false } = {}) {
  if (quieto) return;
  if (!vuela) { if (son) callar(0.1); id = null; hasta = -99; return; }
  if (!m) {
    if (id) { const c = son && SONES[son].cola; if (c) callar(c); else son = null; hasta = ahora + 1.2; }
    id = null; return;
  }
  if (m.id !== id || m.t < tAnt - 0.05) {
    callar(CRUCE);
    const c = cual(m, ahora);
    if (c && sfxOne(SONES[c].k, undefined, false, 1, entrada(SONES[c], m.dur))) son = c;
    id = m.id;
  }
  tAnt = m.t;
}
/** Hay una maniobra con sonido, o recien termino: el swoosh de la camara no se suma. */
export const ocupado = ahora => (!!id && tieneSon(id)) || (ahora < hasta && hasta - ahora <= 1.2);
/** (sonda) */
export const estado = () => ({ id, son });
