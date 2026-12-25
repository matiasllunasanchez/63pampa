// EL TECLADO PERSONALIZADO (24/12, el autor: "no PODES salir de configuracion de joystick (hagamoslo con teclado tambien) si no tenes todas las
// acciones asignadas"): lo mismo que core/mando_mio.js, con las teclas. Cada accion tiene UNA tecla, y darle a una la de otra las INTERCAMBIA: no
// hay forma de que quede una sin tecla. En vuelo, la tecla apretada se traduce a la de la CONFIGURACION 1 y core/input.js no se entera. Las flechas y
// el mouse (la mano derecha), ENTER, ESC, M y N son fijos. No escucha nada: se prueba en Node.
import { getLang } from './i18n.js';
import { crearBorrador } from './mando_mio.js';

/** accion → la tecla de la configuracion 1 que la hace (`e.code`: la posicion, no la letra). */
export const ACC_TEC = { Izq: 'KeyA', Der: 'KeyD', Gas: 'KeyW', Dive: 'KeyS', RolIzq: 'KeyQ', RolDer: 'KeyE', Mant: 'KeyR', MantBaja: 'KeyF', Boost: 'ShiftLeft', Brake: 'KeyZ',
  Gun: 'Space', Tanque: 'Digit1', Bomba: 'Digit2', Chapitas: 'KeyC', Rasante: 'KeyV', Tempo: 'KeyX', Radar: 'KeyG', Chancha: 'Digit3', Cambio: 'KeyP', Taller: 'KeyT', TallerT: 'KeyY' };
const IDS = Object.keys(ACC_TEC), DE = Object.fromEntries(IDS.map(a => [ACC_TEC[a], a])), CLAVE = 'rasante_tec_mio';
export const teclaVale = c => /^(?:Key[A-LO-Z]|Digit\d|Numpad\d|Space|Shift(?:Left|Right)|Tab)$/.test(c);
const deFabrica = () => Object.fromEntries(IDS.map(a => [a, [ACC_TEC[a]]]));

/** La misma forma que `mio`: `mapa` accion → [tecla]. */
export const tec = { mapa: deFabrica(), sel: 'Gun', graba: false, vivos: [], aviso: null, v: 0 };
try {   // lo guardado vale entero o no vale: todas las acciones, sin repetir tecla
  const g = JSON.parse(localStorage.getItem(CLAVE)), l = g && IDS.map(a => g[a] && g[a][0]);
  if (l && l.every(teclaVale) && new Set(l).size === l.length) IDS.forEach((a, i) => { tec.mapa[a] = [l[i]]; });
} catch (e) { /* de fabrica */ }
export const bTec = crearBorrador(tec, 'Gun', deFabrica, () => { try { localStorage.setItem(CLAVE, JSON.stringify(tec.mapa)); } catch (e) { /* vale por esta sesion */ } });

/** Le da a `ac` esa tecla; la que la tenia se queda con la que `ac` deja. Devuelve la otra (null si no era de nadie; false si es una tecla fija). */
export function asignaTec(ac, code) {
  if (!teclaVale(code)) return false;
  const m = tec.mapa, antes = m[ac]; if (antes[0] === code) return null;
  const otra = IDS.find(a => a !== ac && m[a][0] === code) || null;
  bTec.anota(); tec.v++; m[ac] = [code]; if (otra) m[otra] = antes;
  return otra;
}
/** La tecla apretada → la de la configuracion 1. '' = la original de una accion que ahora esta en otra: no hace nada. */
export function traduceTec(code) {
  const a = IDS.find(x => tec.mapa[x][0] === code);
  return a ? ACC_TEC[a] : DE[code] ? '' : code;
}

// ---- LOS TEXTOS: las `ctrl…K` nombran las teclas de la configuracion 1 ----
export function nombreTec(code) {
  const en = getLang() === 'en';
  return code === 'Space' ? (en ? 'SPACE' : 'ESPACIO') : code === 'ShiftLeft' ? (en ? 'L SHIFT' : 'SHIFT izq') : code === 'ShiftRight' ? (en ? 'R SHIFT' : 'SHIFT der') : code === 'Tab' ? 'TAB'
    : code.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'NUM ');
}
const codeDe = n => /^(?:ESPACIO|SPACE)$/.test(n) ? 'Space' : /^(?:SHIFT izq|L SHIFT)$/.test(n) ? 'ShiftLeft' : /^(?:SHIFT der|R SHIFT)$/.test(n) ? 'ShiftRight' : /^NUM/.test(n) ? 'Numpad' + n.slice(4) : /^\d$/.test(n) ? 'Digit' + n : 'Key' + n;
/** El nombre de una tecla de la configuracion 1 → el de la propia. */
export const teclaMia = n => { const a = DE[codeDe(n)]; return a ? nombreTec(tec.mapa[a][0]) : n; };
export const textoTec = s => String(s).replace(/\b(?:SHIFT izq|SHIFT der|L SHIFT|R SHIFT|NUM \d|ESPACIO|SPACE|[A-Z]|\d)\b/g, teclaMia);
