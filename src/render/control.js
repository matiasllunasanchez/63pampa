// EL COMPONENTE DE CONTROLES (24/12, el autor: "Los controles se muestran en mensajes separados"; "deberian estar atados a algun componente
// generico que cambie segun el control detectado, teclado, mouse, joystick, hotas, en cualquier momento"; "Todo tiene que estar unificado").
// Entra una ACCION y sale su mando DIBUJADO, el del aparato y la configuracion de AHORA. No sabe quien lo usa: quien lo llama nunca elige K / P,
// ni traduce, ni escribe un boton. Hay que pedirlo CADA CUADRO (nada de guardarlo al empezar un paso): sin cambios es una consulta a la tabla.
//   control('Gun') · control('PAUSA')          los dibujos (render/glifos.js), o null si la accion no existe. SON DE LA TABLA: no modificarlos
//   controles(['Mant', '+', 'Boost'])          varios: con '+' van juntos, sin el son alternativas
//   dibujaControl('Gun', x, y, alto, t, op)    lo dibuja (`op.max` lo achica hasta entrar) y devuelve el ancho
import * as glifos from './glifos.js';
import { T, getLang } from '../core/i18n.js';
import { padInfo, padActivo, ratonActivo, padTexto } from '../core/input.js';
import { cfg } from '../core/state.js';
import { mio } from '../core/mando_mio.js';
import { tec } from '../core/tec_mio.js';

/** Las que no son una fila de CONTROLES. `de`: la fila de donde salen; `corto`: sin el «mantener»; `fijo`: [joystick, teclado], no se reasignan; `pad`: lo del
 *  joystick, si no es lo de la fila. */
const APARTE = { PAUSA: { de: 'Pause' }, RASANTE: { de: 'Rasante' }, MIRA: { de: 'MiraB', corto: true }, BOMBA: { de: 'Bomba', corto: true }, VOLVER: { fijo: ['◯', '←'] },
  EYECTAR: { de: 'Eyecta', corto: true, pad: 'LB + RB' },   // (la forma directa: ▲ en la cruceta sola no eyecta, hay que armarla antes con ◄)
  ACEPTAR: { fijo: ['✕', 'ENTER'] } };
const MANTENER = /\s*\(?\b(?:mantener|mantenida|hold|held)\b\)?\s*/gi;

function texto(ac) {
  const x = APARTE[ac] || {}, pad = padActivo(); if (x.fijo) return pad ? padTexto(x.fijo[0]) : x.fijo[1];
  if (pad && x.pad) return padTexto(x.pad);
  const k = 'ctrl' + (x.de || ac) + (pad ? 'P' : 'K'), s = T(k); if (!s || s === k) return null;
  const r = pad ? padTexto(s) : s;   // (los botones propios ya vienen puestos de T)
  return x.corto ? r.replace(MANTENER, ' ').trim() : r;
}
/** «mantener ← + → (o Q + E)»: lo del parentesis es OTRA FORMA, no una tecla que se llama «(o». */
function dibujos(s, pad) {
  const m = !pad && /^(.*?)\s*\((?:o|or)\s+([^)]+)\)$/.exec(s);
  return m ? [...glifos.glifosDe(m[1], pad), { k: 'sep' }, ...glifos.glifosDe(m[2], pad)] : glifos.glifosDe(s, pad);
}

// LA TABLA vale mientras no cambie el aparato, la configuracion, los botones propios ni el idioma
const TABLA = new Map(), ult = {};
function alDia() {
  const p = padActivo(), r = ratonActivo(), l = getLang(), g = cfg.vert;
  if (ult.p === p && ult.r === r && ult.l === l && ult.g === g && ult.k === padInfo.kind && ult.h === padInfo.hotas && ult.c === padInfo.conf && ult.v === mio.v && ult.d === padInfo.confTec && ult.w === tec.v) return;
  ult.p = p; ult.r = r; ult.l = l; ult.g = g; ult.k = padInfo.kind; ult.h = padInfo.hotas; ult.c = padInfo.conf; ult.v = mio.v; ult.d = padInfo.confTec; ult.w = tec.v; TABLA.clear();
}
const deTabla = (k, f) => { alDia(); let v = TABLA.get(k); if (v === undefined) TABLA.set(k, v = f()); return v; };

export const control = ac => deTabla(ac, () => { const s = texto(ac); return s == null ? null : dibujos(s, padActivo()); });
const junta = (lista, vivo) => lista.flatMap((ac, i) => ac === '+' ? [{ k: 'txt', t: '+' }]
  : [...(i && lista[i - 1] !== '+' ? [{ k: 'sep' }] : []), ...(ac === vivo ? prendido(control(ac) || []) : control(ac) || [])]);
/** `vivo`: la accion de la lista que se esta apretando, encendida. */
export const controles = (lista, vivo = null) => vivo && lista.includes(vivo) ? junta(lista, vivo) : deTabla(lista.join(' '), () => junta(lista));

/** EL STICK QUE SE HUNDE Y SE MUEVE, EN VIVO (16/12): el gesto «stick der ▲ + R3» es UN dibujo que muestra lo que esta apretado (0 nada, 1 el R3,
 *  2 el R3 y hacia donde va), sin el R3 suelto al lado. `dir`: hacia donde se pide, si no es la de la accion. */
export function enVivo(gl, dir) {
  const i = gl ? gl.findIndex(g => g.k === 'stick' && g.lado === 'R' && g.mantiene && g.clic) : -1; if (i < 0) return gl;
  const d = dir || (gl[i].dirs || [])[0] || 'u', ry = padInfo.ry || 0, rx = padInfo.rx || 0, est = padInfo.r3 ? ((d === 'd' ? ry > 0.3 : d === 'r' ? rx > 0.3 : d === 'l' ? rx < -0.3 : ry < -0.3) ? 2 : 1) : 0;
  return gl.filter((g, j) => !(j === i + 1 && g.k === 'hombro')).map((g, j) => j === i ? { ...g, dirs: [d], gestoR: true, est } : g);
}
/** Prende los dibujos (no las palabras ni las barritas): lo que se esta apretando. */
export const prendido = gl => gl.map(g => g.k === 'sep' || g.k === 'txt' ? g : { ...g, vivo: true });
export const medirControl = (ac, alto) => { const gl = control(ac); return gl ? glifos.medir(gl, alto) : 0; };
export function dibujaControl(ac, x, y, alto, t = 0, { max = 0, col, vivo = null } = {}) {
  let gl = control(ac); if (!gl) return 0;
  if (vivo) gl = vivo(gl);
  const w0 = glifos.medir(gl, alto), h = max && w0 > max ? alto * max / w0 : alto;
  glifos.dibujar(gl, x, y + (alto - h) / 2, h, t, col); return w0 * h / alto;
}
